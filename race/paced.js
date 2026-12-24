/* أساس مشترك لألعاب: البلاط السداسي، تحدي الحروف، ملعب السيارات.
   المحرك والأسئلة من محرك المنصة (FN.Lava)، والعرض ثنائي الأبعاد يعمل على كل الأجهزة، ومشهد 3D يُرسم فوقه عبر snake3d.js. ES5. */
(function () {
  if (!window.GAMES || !window.CONTEST || !window.FN) return;
  var esc = KO.esc, OPC = KO.OPC, LT = KO.LT, Base = FN.Lava.prototype;
  var PG = window.PG = {};

  function inherit(C, P) { var F = function () {}; F.prototype = P; C.prototype = new F(); C.prototype.constructor = C; }
  function raf(f) { return (window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (g) { return setTimeout(g, 33); })(f); }
  function now() { return new Date().getTime(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clock(s) { s = Math.max(0, Math.ceil(s)); var r = s % 60; return Math.floor(s / 60) + ":" + (r < 10 ? "0" : "") + r; }
  function mix(a) { var i, j, t; a = a.slice(); for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  PG.clamp = clamp; PG.clock = clock; PG.mix = mix; PG.now = now;
  PG.disc = function (c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  PG.hexPath = function (c, x, y, r) { c.beginPath(); for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; c[i ? "lineTo" : "moveTo"](x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); };
  PG.label = function (c, t, x, y, px, col) {
    c.font = "bold " + Math.round(px) + "px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,.65)"; c.fillStyle = col || "#fff"; c.strokeText(t, x, y); c.fillText(t, x, y);
  };
  /* لوحة بحجم الشاشة الفعلي حتى يبقى النص حادًا */
  function fit(cv) {
    var w = cv.clientWidth || 300, h = cv.clientHeight || 200, d = Math.min(window.devicePixelRatio || 1, 1.5), c = cv.getContext("2d");
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h];
  }

  /* D: تعريف اللعبة. D.E دوال المحرك، D.V دوال العرض، والباقي نصوص وأسماء */
  PG.define = function (D) {
    function Engine(o) {
      FN.Lava.call(this, o);
      if (o.state) return;
      var S = this.S, dd = o.cfg ? clamp(+o.cfg.dur || 0, 30, 7200) : 0;
      S.g = D.id; if (+(o.cfg && o.cfg.dur)) S.tot = S.left = dd;
      this.setup();
    }
    inherit(Engine, Base);
    var EP = Engine.prototype, k;
    EP.setup = function () {};
    EP.step = function () {};
    EP.playSec = function () { var v = clamp(+(this.cfg && this.cfg.play) || 0, 0, 60); return v ? Math.max(D.minPlay || 0, v) : 0; };
    EP.onBad = function () {};
    EP.answer = function (i, qid, o) {
      var S = this.S, p = S.P[i], ok0 = p ? p.ok | 0 : 0, pl = this.playSec();
      if (p && p.q && qid === p.q.id && S.ph === "run" && !this.paused && +o === p.q.a && pl && !p.bot && this.canPlay(p)) { p.pw = 1; p.pb = 0; }
      Base.answer.call(this, i, qid, o);
      if (p && p.pw && !p.q && (p.ok | 0) > ok0) p.wait = Math.max(p.wait, pl + 3);
      else if (p && p.q) p.pw = 0;
      if (p && p.xw) { p.wait = p.xw; p.xw = 0; }
    };
    EP.canPlay = function () { return true; };
    EP.give = function (p) { p.pw = 0; Base.give.call(this, p); };
    EP.input = function (i, e, o, n, m) {
      if (e !== "p") return Base.input.call(this, i, e, o, n);
      var S = this.S, p = S.P[i];
      if (!p || !p.pw || p.pb || p.q || S.ph !== "run" || this.paused) return;
      p.pb = 1; p.wait = Math.min(p.wait, 1.6); this.played(i, p, Math.floor(+o || 0), m || {});
      if (p.xw) { p.wait = p.xw; p.xw = 0; } this.ch(true);
    };
    EP.rank = function () {
      var P = this.S.P, out = [], i;
      for (i = 0; i < P.length; i++) out.push(i);
      out.sort(function (a, b) { return (P[b].pts || 0) - (P[a].pts || 0) || (P[b].ok || 0) - (P[a].ok || 0) || a - b; });
      return out;
    };
    EP.over = function () { return false; };
    EP.kx = function (p, r) { r.pts = p.pts; };
    EP.info = function () { return this.S.ph === "champ" ? "النتيجة" : D.short + " • " + clock(this.S.left); };
    EP.icon = function () { return D.icon; };
    EP.rows = function () {
      var S = this.S, r = this.rank(), out = [], n, p;
      for (n = 0; n < r.length; n++) { p = S.P[r[n]]; out.push({ n: p.n, st: p.q ? 3 : 0, pts: p.pts || 0, ic: this.icon(p) }); }
      return out;
    };
    EP.playing = function (p) { return p.pw && !p.pb && !p.q ? 1 : 0; };
    EP.snap = function () {
      var S = this.S, P = [], i, s;
      for (i = 0; i < S.P.length; i++) P.push(this.row(S.P[i], i));
      s = { g: D.id, pace: 1, r: S.r, ph: S.ph, pt: Math.round(10 * S.pt) / 10, left: Math.max(0, Math.round(S.left)), tot: S.tot, ev: S.ev, cn: S.cn, fin: S.fin, ps: this.paused ? 1 : 0, pl: this.playSec(), P: P };
      this.more(s); return s;
    };
    EP.more = function () {};
    for (k in D.E) EP[k] = D.E[k];

    /* ---------- الواجهة ---------- */
    function View(host, o) {
      this.run = null; this.D = D;
      FN.View.call(this, host, o);
      if (o.role !== "t") { this.box.style.maxWidth = "680px"; this.box.style.margin = "0 auto"; }
    }
    inherit(View, FN.View.prototype);
    var VP = View.prototype;
    VP.gl = function () { return !!window[D.gl]; };
    VP.me = function () { var i = this.myI(); return i >= 0 ? this.s.P[i] : null; };
    VP.okHtml = function (res) { return '<div class="ko-rbn ko-big">' + (res[2] > 1 ? "⚡ إجابة سريعة +15" : "✅ إجابة صحيحة +10") + "</div>"; };
    VP.badHtml = function () { return '<div class="ko-rbn">إجابة خاطئة</div><p>تابع بعد <b data-cd>3</b></p>'; };
    VP.idle = function () { return '<div class="ko-ban pt-sm"><div class="ko-msg">استعد… سؤالك التالي قادم</div></div>'; };
    VP.champTop = function () { return ""; };
    VP.key2 = function () { return ""; };
    VP.upd = function () {
      var s = this.s, k = this.k, res, key, t = this.o.role === "t";
      if (!s) return;
      res = this.res && now() - this.resAt < (this.res[0] === 2 ? 2600 : 1300) ? this.res : null;
      key = s.ph + "|" + s.r + "|" + s.ps + "|" + this.key2();
      if (!t) key += "|" + (k && k.id ? k.id : "-") + "|" + (res ? res[1] : "");
      if (key !== this.key) { this.key = key; this.render(res); }
    };
    VP.question = function (k, lab) {
      var sent = this.sent["a" + k.id], ops = "", i;
      for (i = 0; i < k.o.length; i++) ops += '<button type="button" class="ko-op" data-k="' + i + '" style="background:' + OPC[i % 4] + '"' + (sent ? " disabled" : "") + "><span>" + LT[i] + "</span><em>" + esc(k.o[i]) + "</em></button>";
      return '<div class="ko-q"><div class="ko-tbar"><i data-tb></i></div><div class="ko-qc"><div class="ko-lab">' + lab + ' <b data-tl></b></div><div class="ko-qt">' + esc(k.t) + '</div></div><div class="ko-ops">' + ops + "</div>" + (sent ? '<div class="ko-msg">تم الإرسال…</div>' : "") + "</div>";
    };
    VP.ask = function () { return D.ask || "أجب"; };
    VP.body = function (res) {
      var k = this.k;
      if (res && res[0] === 1) return '<div class="xt-card">' + this.okHtml(res) + "</div>";
      if (res && res[0] === 2) return '<div class="xt-card rk-bad">' + this.badHtml(res) + "</div>";
      return k && k.id ? this.question(k, this.ask()) : this.idle();
    };
    VP.head = function () { return D.teach; };
    VP.render = function (res) {
      var s = this.s, T = this.o.role === "t", p = this.me(), ps = s.ps ? '<div class="ko-pause">إيقاف مؤقت</div>' : "";
      this.cv = null;
      if (s.ph === "champ") {
        this.stop(); this.box.className = "ko-st"; window.RC_FULL = 0;
        this.box.innerHTML = '<div class="ko-main">' + this.champTop() + (s.cn >= 0 ? KO.champHtml({ P: s.P, cn: s.cn, fin: s.fin }) : "") + "</div>";
        this.sf("champ"); this.fx.conf(60); return;
      }
      if (s.ph === "intro") { this.box.innerHTML = '<div class="ko-main"><div class="ko-ban"><div class="ko-rbn ko-big">' + D.icon + " " + D.name + "</div><p>" + D.intro + "</p></div></div>"; return; }
      if (T) this.box.innerHTML = '<div class="xt-th"><b class="xt-tm" data-tm></b><span data-hd>' + this.head() + '</span></div><div class="xt-tg"><canvas></canvas></div>' + ps;
      else this.box.innerHTML = '<div class="ko-bar"><b>' + esc(p ? p[0] : "") + '</b><span data-ht></span><span class="xt-tm" data-tm></span></div><div class="ko-main pt-main">' + this.body(res) + '<div class="pt-ar fn-ar' + (this.k && this.k.id ? " fn-sm" : "") + '"><canvas></canvas></div></div>' + ps;
      this.cv = this.box.getElementsByTagName("canvas")[0];
      this.fullOn(); this.after(); this.paint2(0);
    };
    VP.after = function () {};
    /* 3D عند الطالب يملأ الشاشة والسؤال يطفو فوقه (تنسيق arc3d من d3games.js) */
    VP.fullOn = function () {
      var on = this.o.role !== "t" && !!(window.RC_MODE3D && window.RC_MODE3D()) && this.gl() && this.s.ph === "run";
      if (this.box.className.indexOf("arc3d") >= 0 !== on) this.box.className = on ? "ko-st arc3d" : "ko-st";
      window.RC_FULL = on ? 1 : 0;
    };
    /* إدخال اللعب: سحب بالإصبع في أي مكان، أو الأسهم، وأزرار اللعبة إن وُجدت (D.btn = [[المفتاح، النص، اللون]]) */
    VP.pad = function () {
      var v = this, d = this.pl, B = D.btn || [], h = "", i, kn, jb;
      this.inp = { x: 0, z: 0, k: {}, ox: 0, oy: 0, on: 0, b: {} };
      if (d) return;
      d = this.pl = document.createElement("div");
      d.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;touch-action:none;user-select:none;-webkit-user-select:none;display:none;direction:rtl;font:900 17px Tajawal,Tahoma,Arial;color:#fff";
      for (i = 0; i < B.length; i++) h += '<button type="button" data-b="' + B[i][0] + '" style="position:absolute;right:14px;bottom:' + (18 + i * 102) + "px;width:88px;height:88px;border-radius:50%;border:3px solid #fff;padding:0;margin:0;background:" + B[i][2] + ';color:#fff;font:900 15px Tajawal,Tahoma,Arial;line-height:1.25;touch-action:none">' + B[i][1] + "</button>";
      d.innerHTML = '<canvas style="position:absolute;left:0;top:0;width:100%;height:100%"></canvas>' +
        '<div style="position:absolute;top:0;left:0;right:0;padding:10px 12px;background:rgba(11,19,48,.8);display:flex;justify-content:space-between;pointer-events:none"><span data-a></span><span data-bb></span><span data-c dir="ltr"></span></div>' +
        '<div data-m style="position:absolute;top:54px;left:0;right:0;text-align:center;padding:0 10px;text-shadow:0 2px 4px #000,0 0 3px #000;pointer-events:none"></div>' +
        '<div data-j style="position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid rgba(255,255,255,.75);background:rgba(20,33,61,.3);pointer-events:none"><i data-n style="position:absolute;left:34px;top:34px;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.85)"></i></div>' + h;
      document.body.appendChild(d);
      kn = d.querySelector("[data-n]"); jb = d.querySelector("[data-j]"); if (D.noJoy) jb.style.display = "none";
      this.jc = function (x, y) { jb.style.left = x + "px"; jb.style.top = y + "px"; };
      /* لكل إصبع دوره: عصا الحركة تتبع إصبعها وحده، والأزرار تعمل بإصبع ثانٍ */
      function mvTo(cx, cy) {
        var x = cx - v.inp.ox, y = cy - v.inp.oy, l = Math.sqrt(x * x + y * y), m = l > 46 ? 46 / l : 1;
        v.inp.x = x * m / 46; v.inp.z = y * m / 46; kn.style.left = 34 + x * m + "px"; kn.style.top = 34 + y * m + "px";
      }
      function dn(cx, cy, id) { v.inp.on = 1; v.inp.id = id; v.inp.ox = cx; v.inp.oy = cy; v.jc(cx, cy); }
      function up() { v.inp.on = 0; v.inp.x = v.inp.z = 0; kn.style.left = kn.style.top = "34px"; }
      function btn(e) { var t = e.target; while (t && t !== d) { if (t.getAttribute && t.getAttribute("data-b")) return t.getAttribute("data-b"); t = t.parentNode; } return ""; }
      function each(e, f) { for (var j = 0; j < e.changedTouches.length; j++) f(e.changedTouches[j]); if (e.cancelable) e.preventDefault(); }
      d.addEventListener("touchstart", function (e) { var b = btn(e); if (b) { v.inp.b[b] = 1; v.inp.b[b + "n"] = (v.inp.b[b + "n"] || 0) + 1; if (e.cancelable) e.preventDefault(); return; } each(e, function (t) { if (!v.inp.on) dn(t.clientX, t.clientY, t.identifier); }); }, false);
      d.addEventListener("touchmove", function (e) { each(e, function (t) { if (v.inp.on && t.identifier === v.inp.id) mvTo(t.clientX, t.clientY); }); }, false);
      var end = function (e) { var b = btn(e); if (b) { v.inp.b[b] = 0; return; } each(e, function (t) { if (t.identifier === v.inp.id) up(); }); };
      d.addEventListener("touchend", end, false); d.addEventListener("touchcancel", end, false);
      d.addEventListener("mousedown", function (e) { var b = btn(e); if (b) { v.inp.b[b] = 1; v.inp.b[b + "n"] = (v.inp.b[b + "n"] || 0) + 1; } else dn(e.clientX, e.clientY, "m"); e.preventDefault(); }, false);
      d.addEventListener("mousemove", function (e) { if (v.inp.on) mvTo(e.clientX, e.clientY); }, false);
      this.mu = function () { if (!v.inp) return; up(); for (var j = 0; j < B.length; j++) v.inp.b[B[j][0]] = 0; };
      window.addEventListener("mouseup", this.mu, false);
      var K = { 37: "l", 65: "l", 39: "r", 68: "r", 38: "u", 87: "u", 40: "d", 83: "d" }, KB = D.keys || {};
      this.kd = function (e) {
        var c = e.keyCode; if (!v.G) return;
        if (K[c]) { v.inp.k[K[c]] = 1; e.preventDefault(); }
        if (KB[c]) { if (!e.repeat) { v.inp.b[KB[c]] = 1; v.inp.b[KB[c] + "n"] = (v.inp.b[KB[c] + "n"] || 0) + 1; } e.preventDefault(); }
      };
      this.ku = function (e) { var c = e.keyCode; if (K[c]) v.inp.k[K[c]] = 0; if (KB[c]) v.inp.b[KB[c]] = 0; };
      window.addEventListener("keydown", this.kd, false); window.addEventListener("keyup", this.ku, false);
    };
    VP.stop = function () {
      if (this.G) { this.G = null; window[D.gv] = null; window.RC_PLAYING = 0; this.box.style.visibility = ""; }
      if (this.pl) this.pl.style.display = "none";
    };
    VP.isPlay = function () { return false; };
    VP.play = function (dt) {
      var s = this.s, me = this.myI(), p = this.me(), G, d, a, h, k, v = this, end, gl;
      if (this.o.role === "t" || !p || !D.newPlay || !this.isPlay(p) || s.ph !== "run" || (this.k && this.k.id)) { this.stop(); this.overP = 0; return; }
      if (s.ps || this.overP) return;
      G = this.G; end = Math.max(3, s.pl);
      if (!G) {
        this.pad(); G = this.G = D.newPlay(s, me, end); G.me = me; G.t = 0; window[D.gv] = G;
        this.pl.style.display = "block"; this.jc(D.btn ? window.innerWidth * 0.26 : window.innerWidth / 2, window.innerHeight - 90);
        this.sf("pick"); this.box.style.visibility = "hidden";
      }
      gl = this.gl(); k = this.inp.k;
      if (!G.done) {
        G.t += dt;
        D.stepPlay(G, { x: clamp(this.inp.x + (k.r ? 1 : 0) - (k.l ? 1 : 0), -1, 1), z: clamp(this.inp.z + (k.d ? 1 : 0) - (k.u ? 1 : 0), -1, 1), b: this.inp.b, on: this.inp.on }, dt, function (n) { v.sf(n); }, gl);
        if (G.t >= end) G.done = 1;
      }
      if (G.done && !G.sent) { G.sent = 1; G.te = 0; a = D.result(G); this.o.send("p", a[0], null, a[1]); }
      if (G.done && (G.te += dt) > 1.5) { this.stop(); this.overP = 1; return; }
      d = this.pl; window.RC_PLAYING = gl ? 1 : 0;
      a = fit(d.firstChild); a[0].clearRect(0, 0, a[1], a[2]);
      if (!gl) D.drawPlay(a[0], a[1], a[2], G, s, me);
      h = D.hud(G, Math.max(0, end - G.t), s);
      d.querySelector("[data-a]").innerHTML = h[0]; d.querySelector("[data-bb]").innerHTML = h[1];
      d.querySelector("[data-c]").innerHTML = "⏱ " + Math.max(0, Math.ceil(end - G.t)); d.querySelector("[data-m]").innerHTML = h[2];
    };
    VP.destroy = function () {
      this.stop(); window.RC_FULL = 0;
      if (this.pl) {
        if (this.pl.parentNode) this.pl.parentNode.removeChild(this.pl);
        window.removeEventListener("keydown", this.kd); window.removeEventListener("keyup", this.ku); window.removeEventListener("mouseup", this.mu); this.pl = null;
      }
      FN.View.prototype.destroy.call(this);
    };
    VP.paint2 = function (dt) {
      if (!this.s || !this.cv) return;
      if (this.gl() && this.o.role !== "t") return;
      var a = fit(this.cv); D.arena.call(this, a[0], a[1], a[2], this.s, this.myI(), dt);
    };
    VP.status = function () { return ""; };
    VP.setT = function (sel, t) { var e = this.box.querySelector(sel); if (e && e.innerHTML !== t) e.innerHTML = t; };
    VP.left = function () { return Math.max(0, this.s.left - this.el()); };
    VP.loop = function () {
      var v = this;
      (function frame() {
        if (v.dead) return;
        raf(frame);
        var T = now(), s = v.s, k = v.k;
        if (T - v.lt < 30 || !s || !v.h.offsetWidth) return;
        var dt = Math.min(0.1, (T - v.lt) / 1000), me, q, tb;
        v.lt = T; v.upd();
        v.setT("[data-tm]", clock(v.left()));
        me = v.me(); if (me) v.setT("[data-ht]", v.status(me));
        if (v.o.role === "t") v.setT("[data-hd]", v.head());
        if (v.f3 !== v.gl()) { v.f3 = v.gl(); v.fullOn(); }
        v.setT("[data-cd]", String(Math.max(1, Math.ceil(3 - (T - v.resAt) / 1000))));
        if (k && k.id && v.o.role !== "t") {
          q = Math.max(0, (k.l || k.tt) - (T - v.kat) / 1000); tb = v.box.querySelector("[data-tb]");
          if (tb) tb.style.width = Math.round(100 * clamp(q / (k.tt || 20), 0, 1)) + "%";
          v.setT("[data-tl]", String(Math.ceil(q)));
        }
        try { v.paint2(dt); v.play(dt); if (v.more) v.more(dt); } catch (e) { v.stop(); if (window.console) console.error(e); }
      })();
    };
    for (k in D.V) VP[k] = D.V[k];

    /* ---------- التسجيل في قائمة الألعاب ---------- */
    var at = 0, i, engine = CONTEST.engine, view = CONTEST.view, thumb = CONTEST.thumb, img = null, wait = [];
    for (i = 0; i < GAMES.length; i++) if (GAMES[i].id === "parkour") at = i + 1;
    GAMES.splice(at || GAMES.length, 0, { id: D.id, name: D.name, d: "k" });
    CONTEST.engine = function (g, o) { return g === D.id ? new Engine(o) : engine(g, o); };
    CONTEST.view = function (g, host, o) { if (g !== D.id) return view(g, host, o); FN.css(); return new View(host, o); };
    CONTEST.thumb = function (g, c, w, h) {
      if (g !== D.id) return thumb(g, c, w, h);
      c.fillStyle = "#14213d"; c.fillRect(0, 0, w, h);
      if (img && !wait) return void c.drawImage(img, 0, 0, w, h);
      wait.push([c, w, h]);
      if (!img) {
        img = new Image();
        img.onload = function () { var q = wait; wait = null; for (var j = 0; j < q.length; j++) try { q[j][0].drawImage(img, 0, 0, q[j][1], q[j][2]); } catch (e) {} };
        img.src = D.img;
      }
    };
  };
})();
