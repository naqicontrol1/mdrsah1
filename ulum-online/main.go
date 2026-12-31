// Classroom link: serves the app to this computer and relays short messages
// between the teacher's screen and the students' devices on the same network.
// Nothing is written to disk and nothing is sent to the internet.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"time"
)

const maxStudents = 80

var idRe = regexp.MustCompile(`^[a-z0-9]{8,24}$`)

type hub struct {
	sync.Mutex
	teacher  map[chan []byte]bool
	students map[string]chan []byte
	room     map[string][]byte // last message of each kind to everyone
	last     map[string][]byte // last private message to each student
}

func push(c chan []byte, m []byte) {
	select {
	case c <- m:
	default:
	}
}
func (h *hub) toTeacher(v any) {
	b, _ := json.Marshal(v)
	for c := range h.teacher {
		push(c, b)
	}
}

func loopback(r *http.Request) bool {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return false
	}
	ip := net.ParseIP(host)
	if ip == nil || !ip.IsLoopback() {
		return false
	}
	hn := r.Host
	if h, _, e := net.SplitHostPort(r.Host); e == nil {
		hn = h
	}
	if hn != "localhost" && hn != "127.0.0.1" {
		return false
	}
	if o := r.Header.Get("Origin"); o != "" {
		u, e := url.Parse(o)
		if e != nil || u.Host != r.Host {
			return false
		}
	}
	return true
}

func stream(w http.ResponseWriter, r *http.Request, c chan []byte, first ...[]byte) {
	fl, ok := w.(http.Flusher)
	if !ok {
		return
	}
	w.Header().Set("Content-Type", "text/event-stream; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store, no-transform")
	w.Header().Set("X-Accel-Buffering", "no")
	fmt.Fprint(w, "retry: 1500\n\n")
	for _, m := range first {
		if m != nil {
			fmt.Fprintf(w, "data: %s\n\n", m)
		}
	}
	fl.Flush()
	t := time.NewTicker(10 * time.Second)
	defer t.Stop()
	for {
		select {
		case <-r.Context().Done():
			return
		case m, ok := <-c:
			if !ok {
				return
			}
			if _, e := fmt.Fprintf(w, "data: %s\n\n", m); e != nil {
				return
			}
			fl.Flush()
		case <-t.C:
			if _, e := fmt.Fprint(w, "data: {\"t\":\"p\"}\n\n"); e != nil {
				return
			}
			fl.Flush()
		}
	}
}

// addresses students can type, best first
func addrs() []string {
	var out []string
	seen := map[string]bool{}
	add := func(ip net.IP) {
		if v := ip.To4(); v != nil && !v.IsLoopback() && !v.IsLinkLocalUnicast() && v.IsPrivate() && !seen[v.String()] {
			seen[v.String()] = true
			out = append(out, v.String())
		}
	}
	// asks the system which network card it would use; no packet is sent
	if c, e := net.Dial("udp4", "192.0.2.1:9"); e == nil {
		add(c.LocalAddr().(*net.UDPAddr).IP)
		c.Close()
	}
	ifs, _ := net.Interfaces()
	for _, i := range ifs {
		if i.Flags&net.FlagUp == 0 {
			continue
		}
		as, _ := i.Addrs()
		for _, a := range as {
			if n, ok := a.(*net.IPNet); ok {
				add(n.IP)
			}
		}
	}
	return out
}

// online mode: one teacher password, and a private link code derived from it
type gate struct {
	pass, cookie, code string
	mu                 sync.Mutex
	fails              int
	reset              time.Time
}

func mac(key, what string) string {
	m := hmac.New(sha256.New, []byte(key))
	m.Write([]byte(what))
	return hex.EncodeToString(m.Sum(nil))
}
func same(a, b string) bool { return subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1 }
func has(r *http.Request, name, want string) bool {
	c, e := r.Cookie(name)
	return e == nil && same(c.Value, want)
}
func sameOrigin(r *http.Request) bool {
	o := r.Header.Get("Origin")
	if o == "" {
		return true
	}
	u, e := url.Parse(o)
	return e == nil && u.Host == r.Host
}

// a wrong guess costs time, and after 12 in ten minutes nobody can try for a while
func (g *gate) try(p string) bool {
	g.mu.Lock()
	defer g.mu.Unlock()
	if time.Now().After(g.reset) {
		g.fails, g.reset = 0, time.Now().Add(10*time.Minute)
	}
	if g.fails >= 12 {
		return false
	}
	if same(mac("cmp", p), mac("cmp", g.pass)) {
		return true
	}
	g.fails++
	time.Sleep(400 * time.Millisecond)
	return false
}

const pageTop = `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>مستكشف العلوم</title><style>body{margin:0;min-height:100vh;background:#CFE4E6;color:#1F4B57;font:700 22px/1.7 Tahoma,Arial,sans-serif;text-align:center;padding:14vh 16px 0;box-sizing:border-box}input,button{font:inherit;border-radius:16px;padding:10px 18px;margin:6px;border:3px solid #1F4B57}button{background:#C9764A;color:#fff;border-color:#C9764A}</style>`

func sendFile(w http.ResponseWriter, r *http.Request, files fs.FS, name string, born time.Time) {
	b, e := fs.ReadFile(files, name)
	if e != nil {
		http.NotFound(w, r)
		return
	}
	http.ServeContent(w, r, name, born, bytes.NewReader(b))
}

func handler(files fs.FS, port int, g *gate) http.Handler {
	born := time.Now()
	h := &hub{teacher: map[chan []byte]bool{}, students: map[string]chan []byte{}, room: map[string][]byte{}, last: map[string][]byte{}}
	teacherOnly := func(f http.HandlerFunc) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			ok := false
			if g == nil {
				ok = loopback(r)
			} else {
				ok = has(r, "ulum_t", g.cookie) && sameOrigin(r)
			}
			if !ok {
				http.Error(w, "teacher only", http.StatusForbidden)
				return
			}
			f(w, r)
		}
	}
	// online, students need the private link before they can reach anything
	studentOnly := func(f http.HandlerFunc) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			if g != nil && !(sameOrigin(r) && (has(r, "ulum_s", g.code) || has(r, "ulum_t", g.cookie))) {
				http.Error(w, "link needed", http.StatusForbidden)
				return
			}
			f(w, r)
		}
	}
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Robots-Tag", "noindex, nofollow")
		p := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")
		if g != nil {
			if p == "" || p == "index.html" {
				http.Redirect(w, r, "/s", http.StatusFound)
				return
			}
			if !has(r, "ulum_s", g.code) && !has(r, "ulum_t", g.cookie) {
				http.Error(w, "link needed", http.StatusForbidden)
				return
			}
		} else if p == "" || p == "index.html" {
			if !loopback(r) {
				http.Redirect(w, r, "/s", http.StatusFound)
				return
			}
			p = "index.html"
		}
		if g != nil && (strings.HasPrefix(p, "snd/") || strings.HasPrefix(p, "img/") || strings.HasPrefix(p, "pages/") || strings.HasPrefix(p, "fonts/")) {
			w.Header().Set("Cache-Control", "private, max-age=604800")
		} else {
			w.Header().Set("Cache-Control", "no-cache")
		}
		sendFile(w, r, files, p, born)
	})
	mux.HandleFunc("/s", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-cache")
		if g == nil {
			sendFile(w, r, files, "student.html", born)
			return
		}
		if c := r.URL.Query().Get("c"); same(c, g.code) {
			http.SetCookie(w, &http.Cookie{Name: "ulum_s", Value: g.code, Path: "/", MaxAge: 90 * 86400, HttpOnly: true, Secure: secure(r), SameSite: http.SameSiteLaxMode})
		} else if !has(r, "ulum_s", g.code) && !has(r, "ulum_t", g.cookie) {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.WriteHeader(http.StatusForbidden)
			io.WriteString(w, pageTop+`<h1>الرابط ناقص</h1><p>اطلب رابط الحصة كاملاً من معلمك.</p>`)
			return
		}
		sendFile(w, r, files, "room.html", born)
	})
	if g != nil {
		mux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, "ok") })
		mux.HandleFunc("/teacher", func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Cache-Control", "no-store")
			w.Header().Set("X-Frame-Options", "DENY")
			w.Header().Set("X-Robots-Tag", "noindex, nofollow")
			msg := ""
			if r.Method == http.MethodPost {
				r.Body = http.MaxBytesReader(w, r.Body, 4096)
				if sameOrigin(r) && g.try(r.FormValue("p")) {
					http.SetCookie(w, &http.Cookie{Name: "ulum_t", Value: g.cookie, Path: "/", MaxAge: 30 * 86400, HttpOnly: true, Secure: secure(r), SameSite: http.SameSiteStrictMode})
					http.Redirect(w, r, "/teacher", http.StatusSeeOther)
					return
				}
				msg = "<p>كلمة السر غير صحيحة. لو تكررت المحاولة انتظر عشر دقائق.</p>"
			}
			if has(r, "ulum_t", g.cookie) {
				sendFile(w, r, files, "index.html", born)
				return
			}
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, pageTop+`<h1>دخول المعلم</h1>`+msg+`<form method="post"><input type="password" name="p" autocomplete="current-password" autofocus aria-label="كلمة السر" placeholder="كلمة السر"><br><button>دخول</button></form>`)
		})
	}
	mux.HandleFunc("/t/info", teacherOnly(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		if g != nil {
			json.NewEncoder(w).Encode(map[string]any{"ulum": 1, "online": 1, "code": g.code})
			return
		}
		json.NewEncoder(w).Encode(map[string]any{"ulum": 1, "ips": addrs(), "port": port})
	}))
	mux.HandleFunc("/t/ev", teacherOnly(func(w http.ResponseWriter, r *http.Request) {
		c := make(chan []byte, 256)
		var first [][]byte
		h.Lock()
		h.teacher[c] = true
		for id := range h.students {
			b, _ := json.Marshal(map[string]any{"from": id, "ev": "on"})
			first = append(first, b)
		}
		h.Unlock()
		defer func() { h.Lock(); delete(h.teacher, c); h.Unlock() }()
		stream(w, r, c, first...)
	}))
	mux.HandleFunc("/t/send", teacherOnly(func(w http.ResponseWriter, r *http.Request) {
		// the custom header makes browsers refuse this call from any other site
		if r.Method != http.MethodPost || r.Header.Get("X-Ulum") != "1" {
			http.Error(w, "no", http.StatusBadRequest)
			return
		}
		var m struct {
			To  string          `json:"to"`
			Msg json.RawMessage `json:"msg"`
		}
		if json.NewDecoder(io.LimitReader(r.Body, 2<<20)).Decode(&m) != nil || len(m.Msg) == 0 {
			http.Error(w, "bad", http.StatusBadRequest)
			return
		}
		h.Lock()
		if m.To == "*" {
			var k struct {
				T string `json:"t"`
			}
			json.Unmarshal(m.Msg, &k)
			switch k.T {
			case "at": // a new step makes older details stale
				for _, x := range []string{"st", "qr", "ink", "clip"} {
					delete(h.room, x)
				}
				h.room["at"] = m.Msg
			case "room", "st", "ink":
				h.room[k.T] = m.Msg
			}
			for _, c := range h.students {
				push(c, m.Msg)
			}
		} else if idRe.MatchString(m.To) {
			if c, ok := h.students[m.To]; ok {
				h.last[m.To] = m.Msg
				push(c, m.Msg)
			}
		}
		h.Unlock()
		w.WriteHeader(http.StatusNoContent)
	}))
	mux.HandleFunc("/s/ev", studentOnly(func(w http.ResponseWriter, r *http.Request) {
		id := r.URL.Query().Get("id")
		if !idRe.MatchString(id) {
			http.Error(w, "bad", http.StatusBadRequest)
			return
		}
		c := make(chan []byte, 64)
		h.Lock()
		if old, ok := h.students[id]; ok {
			close(old)
		} else if len(h.students) >= maxStudents {
			h.Unlock()
			http.Error(w, "full", http.StatusServiceUnavailable)
			return
		}
		h.students[id] = c
		first := [][]byte{h.room["room"], h.room["at"], h.room["st"], h.room["ink"], h.last[id]}
		h.toTeacher(map[string]any{"from": id, "ev": "on"})
		h.Unlock()
		defer func() {
			h.Lock()
			if h.students[id] == c {
				delete(h.students, id)
				h.toTeacher(map[string]any{"from": id, "ev": "off"})
			}
			h.Unlock()
		}()
		stream(w, r, c, first...)
	}))
	mux.HandleFunc("/s/up", studentOnly(func(w http.ResponseWriter, r *http.Request) {
		id := r.URL.Query().Get("id")
		b, e := io.ReadAll(io.LimitReader(r.Body, 2049))
		if r.Method != http.MethodPost || !idRe.MatchString(id) || e != nil || len(b) > 2048 || !json.Valid(b) {
			http.Error(w, "bad", http.StatusBadRequest)
			return
		}
		h.Lock()
		_, ok := h.students[id]
		n := len(h.teacher)
		if ok {
			h.toTeacher(map[string]any{"from": id, "msg": json.RawMessage(b)})
		}
		h.Unlock()
		if !ok || n == 0 {
			http.Error(w, "not connected", http.StatusConflict)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}))
	return mux
}

func secure(r *http.Request) bool {
	return r.TLS != nil || r.Header.Get("X-Forwarded-Proto") == "https"
}

// online: PORT and TEACHER_PASSWORD come from the host, files come from app.zip
func serveOnline(pass string) {
	if len([]rune(pass)) < 8 {
		log("TEACHER_PASSWORD must have at least 8 characters.")
		os.Exit(1)
	}
	var files fs.FS
	z, e := zip.OpenReader("app.zip")
	if e == nil {
		files, e = fs.Sub(z, "app")
	} else {
		files, e = os.DirFS("app"), nil
	}
	if _, x := fs.Stat(files, "room.html"); e != nil || x != nil {
		log("app.zip was not found next to main.go.")
		os.Exit(1)
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "10000"
	}
	g := &gate{pass: pass, cookie: mac(pass, "teacher"), code: mac(pass, "students")[:12]}
	srv := &http.Server{Addr: ":" + port, Handler: handler(files, 0, g), ReadHeaderTimeout: 10 * time.Second}
	log("Class server is ready on port " + port)
	log(srv.ListenAndServe().Error())
	os.Exit(1)
}
func log(s string) { fmt.Println(s) }

func open(u string) {
	switch runtime.GOOS {
	case "windows":
		exec.Command("rundll32", "url.dll,FileProtocolHandler", u).Start()
	case "darwin":
		exec.Command("open", u).Start()
	default:
		exec.Command("xdg-open", u).Start()
	}
}
func fail(s string) {
	fmt.Println(s)
	fmt.Println("Press Enter to close.")
	fmt.Scanln()
	os.Exit(1)
}

func main() {
	if p, ok := os.LookupEnv("TEACHER_PASSWORD"); ok {
		serveOnline(p)
	}
	exe, _ := os.Executable()
	dir := filepath.Join(filepath.Dir(exe), "app")
	quiet := false
	for _, a := range os.Args[1:] {
		if a == "-quiet" {
			quiet = true
		} else if strings.HasPrefix(a, "-dir=") {
			dir = a[5:]
		}
	}
	if _, e := os.Stat(filepath.Join(dir, "student.html")); e != nil {
		fail("The 'app' folder was not found next to this program. Unzip the whole file first, then run it again.")
	}
	var ln net.Listener
	port := 0
	for _, p := range []int{8080, 8090, 8181, 8765} {
		if l, e := net.Listen("tcp", fmt.Sprintf(":%d", p)); e == nil {
			ln, port = l, p
			break
		}
	}
	if ln == nil {
		fail("Could not start. Close other copies of this program and try again.")
	}
	u := fmt.Sprintf("http://localhost:%d/", port)
	fmt.Println("\n  Class is running. Keep this window open during the lesson.")
	fmt.Println("\n  Teacher screen :", u)
	for _, ip := range addrs() {
		fmt.Printf("  Students       : http://%s:%d/s\n", ip, port)
	}
	fmt.Println("\n  Close this window to end the class.")
	if !quiet {
		go func() { time.Sleep(400 * time.Millisecond); open(u) }()
	}
	srv := &http.Server{Handler: handler(os.DirFS(dir), port, nil), ReadHeaderTimeout: 10 * time.Second}
	fail(srv.Serve(ln).Error())
}
