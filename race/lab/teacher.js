/* إطار المعلم في «ألعاب 3D المباشرة»: تجهيز الطلاب، تشغيل اللعبة، النتائج وتقرير الأجهزة */
(function () {
  "use strict";
  var L = window.LAB, st = L.store, esc = L.esc, $ = function (i) { return document.getElementById(i); }, host = null;
  try { host = window.parent !== window && parent.RCLAB; } catch (e) {}
  if (!host || !host.data) { location.replace("../teacher.html"); return; }
  L.teacher = true;
  var D = host.data, G = D.g, info = L.games[G], room = "", key = "", off = -1, seq = Date.now(), lastOut = "", fails = 0, timer = 0, ses = 0;
  var P = window.S.players, cur = null, box = {}, own = {}, oq = 0, started = false, gone = false, results = [], topT = 0;
  D.t = info.i + " " + info.t; L.read = D.read && G !== "obstacle" && !info.oq;
  var ans = {}; D.qs.forEach(function (q) { ans[q.a[0]] = String(q.a[1]); });
  var qs = D.qs.map(function (q) { var a = q.a.slice(); a.img = q.img; return a; });
  /* الألعاب تعرض 14 حرفًا كحد أقصى: نقص الاسم الطويل عند آخر كلمة كاملة */
  var nk = function (n) { n = String(n).trim(); if (n.length > 14) { var c = n.slice(0, 15).lastIndexOf(" "); n = n.slice(0, c > 3 ? c : 14).trim(); } return n; };
  function bar(t) { $("bar").hidden = !t; if (t) $("bar").textContent = t; }
  function each(f) { for (var i in P) f(P[i], i); }
  function count() { var n = 0; each(function (p) { if (!p.off) n++; }); return n; }
  function names() { var a = []; each(function (p) { if (!p.off) a.push(p.name); }); return a; }
  function idOf(n) { var r = null; each(function (p, i) { if (p.name === n) r = i; }); return r; }

  /* ---------- الغرفة ---------- */
  function create() {
    var s = ++ses; clearTimeout(timer);
    L.post({ op: "new" }, function (c, d) {
      if (s !== ses || gone) return;
      if (c !== 200) { bar(d && d.e === "nowrite" ? "المجلد lab/api/data لا يقبل الكتابة. اجعل صلاحيته 755 أو 775." : (L.fb ? "تعذّر الاتصال بقاعدة Firebase… نعيد المحاولة" : "تعذّر الاتصال… نعيد المحاولة. موقعك لا يشغّل PHP؟ أضف رابط Firebase من صفحة setup.html")); timer = setTimeout(create, 3000); return; }
      bar(""); st.set("sessionStorage", "host", d.r + ":" + d.k); use(d.r, d.k);
    });
  }
  function use(r, k) { room = r; key = k; off = -1; lastOut = ""; each(function (p, i) { if (!p.bot) delete P[i]; }); host.room(r); list(); sync(++ses); }
  function snap() { try { return cur && cur.rc._ ? cur.rc._.snap() : null; } catch (e) { return null; }}
  function out() {
    var nm = {}, a = snap();
    each(function (p, i) { if (!p.bot) nm[i] = p.name; });
    return { h: { o: cur ? cur.o : 0, g: cur ? G : "", pre: G, iv: cur ? Math.max(info.iv, count() * 18) : 900, d3: $("d3").checked ? 1 : 0 }, nm: nm, to: box, me: own, v: cur ? JSON.stringify(cur.ask ? { a: a, c: cur.ask.pub() } : { a: a, b: oq }) : null };
  }
  function sync(s) {
    if (s !== ses || gone) return;
    var b = { op: "t", r: room, k: key, off: off }, o = out(), j = JSON.stringify(o);
    if (j !== lastOut) { o.s = ++seq; b.out = o; }
    L.post(b, function (c, d) {
      if (s !== ses || gone) return;
      if (c === 404 || c === 403) { if (cur) stop(); return create(); }
      if (c !== 200) { if (++fails > 1) bar("انقطع اتصال شاشة المعلم… نعيد المحاولة"); timer = setTimeout(function () { sync(s); }, Math.min(3000, 600 * fails)); return; }
      fails = 0; bar(""); lastOut = j; off = d.off; d.ev.forEach(event);
      var t = Date.now(), ch = false;
      each(function (p) { var f = !p.bot && t - p.at > 12000; if (f !== p.off) { p.off = f; ch = true; } });
      if (ch || d.ev.some(function (x) { return x.m && x.m.d; })) list();
      timer = setTimeout(function () { sync(s); }, cur ? 250 : 600);
    });
  }
  function unique(n, id) {
    var b = nk(n) || "طالب", r = b, k = 1, used = function (x) { var u = false; each(function (p, i) { if (i !== id && p.name === x) u = true; }); return u; };
    while (used(r)) r = b.slice(0, 11).trim() + " " + ++k;
    return r;
  }
  function add(id, n, bot) { var p = P[id] = { id: id, name: "", off: false, b: "", q: 0, d: {}, at: Date.now(), bot: bot }; p.name = unique(n, id); return p; }
  function event(x) {
    var m = x.m, p = P[x.i];
    if (!m || typeof m !== "object") return;
    if (!p) {
      if (typeof m.n !== "string") return;
      p = add(x.i, m.n, false); if (cur && cur.ask) cur.ask.join(p.name); else if (cur && started) cur.rc.lq.push(p.name); list();
    }
    p.at = Date.now(); p.off = false;
    if (m.d && typeof m.d === "object") p.d = m.d;
    if (m.b !== p.b) { p.b = m.b; p.q = 0; }
    if (Array.isArray(m.e)) m.e.forEach(function (e) {
      if (!Array.isArray(e) || !(e[0] > p.q)) return;
      p.q = e[0]; gh(p.name, +e[2], String(e[1]));
    });
  }
  function gh(n, k, qid) { if (cur && cur.ask) return cur.ask.vote(n, k, qid); if (cur && cur.rc.gh) try { cur.rc.gh(n, k, qid); } catch (e) {} }

  /* ---------- الطلاب التجريبيون ---------- */
  var plan = {}, runs = {};
  function botAns(n, id, qid, q, opts, idx) {
    if (plan[n] === id) return; plan[n] = id;
    var k = opts.findIndex(function (o) { return String(o) === ans[q]; }), c = cur;
    if (k < 0 || Math.random() > 0.75) k = Math.floor(Math.random() * opts.length);
    setTimeout(function () { if (cur === c) gh(n, k, qid); }, 1800 + Math.random() * 5000);
  }
  setInterval(function () {
    if (!cur) return;
    var a = snap(); if (!a) return;
    each(function (p) {
      if (!p.bot) return;
      if (G === "sparktag" && a.ph === "q" && a.q) botAns(p.name, a.q.id, "sp" + a.q.id, a.q.t, a.q.o);
      if (G === "chr" && a.ph === "q" && a.q) botAns(p.name, a.q.id, "chA" + a.q.id, a.q.txt, a.q.opts);
      if (G === "bmb" && a.ph === "q" && a.q && a.p[a.cur] && a.p[a.cur][0] === p.name) botAns(p.name, a.q.id, "bmA" + a.q.id, a.q.txt, a.q.opts);
      if (G === "cwh" && a.p[a.cur] && a.p[a.cur][0] === p.name) {
        if (a.ph === "q" && a.q) botAns(p.name, a.q.id, "cwA" + a.q.id, a.q.txt, a.q.opts);
        if (a.ph === "pick" && a.pt > 2) { var fr = []; a.ux.forEach(function (u, i) { if (!u) fr.push(i); }); gh(p.name, fr[Math.floor(Math.random() * fr.length)], "cwB"); }
        if (a.ph === "wheel" && !a.sp && a.pt > 2.5) gh(p.name, 0, "cwS");
      }
      if (G === "bbk" && a.ph === "run") {
        var k = runs[p.name]; if (!k || k.r !== a.r) k = runs[p.name] = { r: a.r, s: 0, l: 0, t: 0 };
        if (Date.now() > k.t) { k.t = Date.now() + 2500 + Math.random() * 5000; k.s += Math.floor(5 + Math.random() * 45); k.l++; for (var h = "", j = 0; j < 64; j++) h += Math.random() < 0.35 ? j % 8 : "."; gh(p.name, 0, "bbs|" + k.s + "|" + k.s + "|" + k.l + "|1|" + h); }
      }
      if (G === "kba" && a.ph === "run" && !a.ps) {
        var w = window.labPath, r = runs[p.name]; if (!r || r.r !== a.r) r = runs[p.name] = { r: a.r, g: 0, z: -1, w: 0, s: 5 + Math.random() * 2.5 };
        if (r.fin) return;
        var end = r.g < w.NG ? w.GZ[r.g] - 2.5 : w.FIN + 0.5;
        if (r.z < end) { r.z = Math.min(end, r.z + r.s * 0.3); r.w = 0; }
        else if (r.g >= w.NG) { r.fin = 1; gh(p.name, 0, "kbf"); }
        else if (!r.w || Date.now() - r.w > 12000) { r.w = Date.now(); gh(p.name, 0, "kbg" + r.g); }
        var q = w.at(r.z); gh(p.name, 0, "kbp|" + q[0].toFixed(1) + "|" + q[1].toFixed(1) + "|" + r.z.toFixed(1) + "|0|" + ((r.w ? 4 : 1) | (q[2] ? 2 : 0)) + "|0");
      }
    });
    if (Date.now() - topT > 2000 && a.p) { topT = Date.now(); host.top((cur.ask ? cur.ask.top() : L.order(G, a.p.filter(function (x) { return x.length > info.pts; }))).map(function (x) { return [x[0], x[info.pts]]; }).slice(0, 8)); }
  }, 300);
  function toBot(n, v) {
    if (v.qz) botAns(n, v.qz.id, "kba" + v.qz.id, v.qz.txt, v.qz.opts);
    var r = runs[n]; if (v.rs && r) { if (v.rs.good && v.rs.gate >= 0) { r.g = v.rs.gate + 1; r.z += 5.5; r.w = 0; } else r.w = Date.now() - 9000; }
  }

  /* ---------- اللعبة ---------- */
  function clear() { if (cur && cur.ask) cur.ask.stop(); cur = null; started = false; box = {}; own = {}; oq = 0; plan = {}; runs = {}; document.body.style.overflow = ""; $("go").disabled = false; }
  function stop() { var c = cur; clear(); host.top([]); if (c && c.rc._) try { c.rc._.close(); } catch (e) {} list(); }
  function play() {
    var er = $("err"), n = names(), v = +$("set").value; er.textContent = "";
    if (n.length < info.min) { er.textContent = "تحتاج اللعبة " + (info.min > 1 ? "طالبين على الأقل" : "طالبًا واحدًا على الأقل") + ". انتظر دخولهم، أو أضف طلابًا تجريبيين من الأداة."; return; }
    if (info.g3 && !L.webgl()) { er.textContent = "جهازك لا يدعم 3D، فلا يمكن تشغيل هذه اللعبة منه."; return; }
    $("go").disabled = true; er.textContent = "جارٍ التحميل…";
    L.load(G, function (e) {
      if (gone || cur) return;
      if (e) { er.textContent = e; $("go").disabled = false; return; }
      er.textContent = ""; n = names();
      if (info.ask) return askPlay(n, er);
      if (info.solo) return soloPlay(n, er, v);
      var rc = window.RC3D = L.rc({
        isBot: function (x) { var i = idOf(x); return !!i && P[i].bot; },
        go: function () { started = true; rc.lq.length = 0; plan = {}; }, fin: function () { started = false; rc.lq.length = 0; },
        take: function (o) { var a = rc.lq.splice(0); a.forEach(function (x) { o.add(x); }); return { ok: a, re: a.length > 0 }; },
        to: function (id, m) {
          if (P[id] && P[id].bot) { setTimeout(function () { toBot(P[id].name, m.view); }, 0); return; }
          var b = box[id] || (box[id] = []); b.push([++seq, JSON.stringify(m.view)]); if (b.length > 5) b.shift();
        },
        /* الأسئلة الفردية: كل طالب يصله سؤاله فقط، والبقية مواضع فقط */
        bcq: function (m) {
          own = {}; var o = m.oq, c = info.oq || { q: 4, r: 5 }, s = o.s.map(function (x) {
            var nm = m.nm[x[0]], i = idOf(nm);
            if (i && P[i].bot) { if (x[c.q]) botAns(nm, x[c.q][0], "oq" + x[c.q][0], x[c.q][1], x[c.q][2]); }
            else if (i) own[i] = JSON.stringify(x);
            var y = x.slice(); y[c.q] = x[c.q] ? 1 : 0; y[c.r] = 0; return y;
          });
          oq = {}; for (var k in o) oq[k] = o[k]; oq.t0 = +o.t0.toFixed(2); oq.s = s;
        },
        off: function () { if (cur && cur.rc === rc) { clear(); host.top([]); list(); } }
      });
      box = {}; own = {}; oq = 0; started = false; plan = {}; runs = {}; window.LABBON = v;
      cur = { o: Date.now(), rc: rc }; document.body.style.overflow = "hidden";
      try {
        window[G + "Open"](qs, G === "obstacle" || G === "sparktag" || info.oq ? n : [], D.sec);
        if (G === "kba") { var b = document.querySelector('#kba [data-d="' + v + '"]'); if (b) b.click(); document.querySelector('#kba [data-c="go"]').click(); }
        if (G === "bbk") { document.querySelector('#bbk [data-d="' + v + '"]').click(); document.querySelector('#bbk [data-c="go"]').click(); }
        if (G === "bmb") { document.querySelector("#bmb [data-f]").value = v; document.querySelector("#bmb [data-k]").value = 1; }
        if (G === "bmb" || G === "cwh") { var el = document.getElementById(G); el.querySelector('[data-c="open"]').click(); el.querySelector('[data-c="go"]').click(); }
        if (G === "chr") { document.querySelector("#chr [data-d]").value = v; document.querySelector('#chr [data-c="open"]').click(); document.querySelector('#chr [data-c="go"]').click(); }
      } catch (x) { er.textContent = "تعذّر فتح اللعبة: " + x.message; stop(); }
      if (cur && !cur.rc._) clear();
    });
  }
  /* سؤال واحد للجميع: الأسئلة تُنشر من لعبة المعلم وتُجمع الإجابات من الأجهزة (lab/ask.js) */
  function askPlay(n, er) {
    var rc = window.RC3D = L.rc(window.LABKIT), imgs = [], k, list = qs.map(function (a) { var b = a.slice(); if (a.img) { imgs.push(a.img); b[0] = "§" + (imgs.length - 1) + "§" + b[0]; } return b; });
    L.askImages(imgs); rc.lq = []; rc.mid = false; rc.inst = null; rc.gh = null;
    box = {}; own = {}; oq = 0; plan = {}; runs = {};
    var a = L.askHost({ g: G, info: info, rc: rc, names: n, imgs: imgs, read: D.read,
      off: function (x) { var i = idOf(x); return !i || P[i].off; }, bot: function (x) { var i = idOf(x); return !!i && !!P[i].bot; },
      own: function (x, o) { var i = idOf(x); if (i && !P[i].bot) own[i] = JSON.stringify(o); }, fin: function () { started = false; }, exit: function () { stop(); } });
    for (k in a.over) rc[k] = a.over[k];
    rc.off = function () { if (rc.mid) return; if (cur && cur.rc === rc) { clear(); host.top([]); list(); } };
    window.rcAnsReset = function () { if (!rc.mid) a.again(); };
    cur = { o: Date.now(), rc: rc, ask: a }; started = true; document.body.style.overflow = "hidden";
    try { window[info.w](list, a.who, D.sec); a.start(); } catch (x) { er.textContent = "تعذّر فتح اللعبة: " + x.message; stop(); }
    if (cur && !cur.rc._) clear();
  }
  /* كل طالب على جهازه: يصل الطلاب بنك الأسئلة، ويرجع من كل جهاز نقاطه وتقدّمه (lab/solo.js) */
  function soloPlay(n, er, v) {
    var rc = window.RC3D = L.rc({}), imgs = [], list = qs.slice().sort(function () { return Math.random() - 0.5; }).map(function (a) { var b = a.slice(); if (a.img) { imgs.push(a.img); b[0] = "§" + (imgs.length - 1) + "§" + b[0]; } return b; });
    box = {}; own = {}; oq = 0; plan = {}; runs = {};
    var a = L.soloHost({ g: G, info: info, names: n, qs: list, min: v || 3,
      off: function (x) { var i = idOf(x); return !i || P[i].off; }, bot: function (x) { var i = idOf(x); return !!i && !!P[i].bot; },
      done: function (r) { started = false; showRes(r); }, exit: function () { stop(); } });
    a.imgs = imgs; rc._ = { snap: a.snap, close: a.close };
    cur = { o: Date.now(), rc: rc, ask: { vote: a.vote, join: a.join, top: a.top, pub: function () { var c = a.pub(); if (c.q && imgs.length) c.im = imgs; return c; }, stop: function () {} } }; started = true; document.body.style.overflow = "hidden";
    try { if (!a.open()) throw new Error("لم يفتح المشهد"); } catch (x) { stop(); er.textContent = "تعذّر فتح اللعبة: " + x.message; }
  }
  window.rcRec = function (a) { showRes(cur && cur.ask ? cur.ask.rows(a) : a.map(function (p) { return { n: p.name, p: p.pts || 0, ok: p.n || 0, no: p.miss || 0 }; })); };
  function showRes(rows) {
    results = rows;
    $("resC").hidden = false;
    $("res").innerHTML = "<table><tr><th>#</th><th>الطالب</th><th>النقاط</th><th>صحيحة</th></tr>" + results.map(function (r, i) { return "<tr><td>" + (i + 1) + "</td><td>" + esc(r.n + (r.t ? " (" + r.t + ")" : "")) + "</td><td>" + r.p + "</td><td>" + Math.round(r.ok) + "</td></tr>"; }).join("") + "</table>";
  }
  $("csv").onclick = function () {
    var c = function (x) { x = String(x); if (/^[=+\-@]/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
    var t = "\ufeff" + [["الترتيب", "الطالب", "النقاط", "صحيحة"]].concat(results.map(function (r, i) { return [i + 1, r.n, r.p, Math.round(r.ok)]; })).map(function (r) { return r.map(c).join(","); }).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv;charset=utf-8" })); a.download = "نتائج " + info.t + ".csv"; document.body.appendChild(a); a.click(); a.parentNode.removeChild(a);
  };

  /* ---------- الأجهزة ---------- */
  function rate(p) {
    if (p.bot) return "🤖 تجريبي";
    var d = p.d || {}, s = (d.st || {})[G + "_3d"];
    if (p.off) return "⚪ غير متصل";
    if (!d.u) return "…";
    if (info.g3 && !d.gl) return "🟡 عرض بسيط";
    if (s && s[0] < 12) return "🟡 ضعيف لـ3D";
    if (d.ms > 1500) return "🟡 شبكة بطيئة";
    return s && s[0] >= 25 ? "🟢 ممتاز" : "🟢 جاهز";
  }
  function speed(p) { var s = (p.d || {}).st || {}, n = { "3d": "3D", simple: "بسيط", "2d": "2D" }, a = []; for (var k in s) { var i = k.lastIndexOf("_"); a.push(((L.games[k.slice(0, i)] || {}).i || "") + (n[k.slice(i + 1)] || "") + " " + (+s[k][0] || 0)); } return a.join(" · ") || "—"; }
  function errOf(p) { var e = (p.d || {}).er; return Array.isArray(e) ? e.join(" / ") : ""; }
  function list() {
    $("cnt").textContent = count(); $("all").textContent = Math.max(host.count(), count());
    var h = ""; each(function (p) { h += '<tr class="' + (p.off ? "off" : "") + '"><td>' + esc(p.name) + "</td><td>" + rate(p) + '</td><td dir="ltr">' + esc(p.d.u || "") + "</td><td>" + (p.d.ms ? (+p.d.ms || 0) + " مللي" : "") + "</td></tr>"; });
    $("devs").innerHTML = h ? "<table>" + h + "</table>" : '<p class="mut">تُفتح اللعبة عند الطلاب تلقائيًا خلال ثوانٍ.</p>';
  }
  $("copy").onclick = function () {
    var t = "تقرير الأجهزة — " + info.t; each(function (p) { if (!p.bot) t += "\n" + [p.name, rate(p), p.d.u || "", p.d.w || "", (p.d.ms || "?") + "ms", "إطارات: " + speed(p), errOf(p)].filter(Boolean).join(" | "); });
    function ok() { $("copied").textContent = "تم النسخ"; setTimeout(function () { $("copied").textContent = ""; }, 2500); }
    function old() { var x = document.createElement("textarea"); x.value = t; document.body.appendChild(x); x.select(); document.execCommand("copy"); document.body.removeChild(x); ok(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, old); else old();
  };

  /* ---------- الصفحة ---------- */
  $("ttl").textContent = D.t; $("how").textContent = info.d; $("code").textContent = D.code;
  $("info").textContent = "الأسئلة: " + qs.length + " · وقت السؤال: " + D.sec + " ثانية (من إعدادات الأداة)" + (D.skip ? " · استُبعد " + D.skip + " سؤال خياراته صور" : "");
  if (info.set) { $("setL").hidden = false; $("setT").textContent = info.set.t; $("set").innerHTML = info.set.o.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === info.set.v ? " selected" : "") + ">" + o[1] + "</option>"; }).join(""); }
  if (L.fb) { $("d3").checked = parent.RCD3 ? parent.RCD3.get() !== 0 : true; $("d3").onchange = function () { if (parent.RCD3) parent.RCD3.set($("d3").checked ? 1 : 0); }; }
  else {
  var x3 = new XMLHttpRequest(); x3.open("GET", "../api/d3.php?t=" + Date.now()); x3.onload = function () { if (x3.status === 200) $("d3").checked = x3.responseText.trim() !== "0"; }; x3.send();
  $("d3").onchange = function () { var x = new XMLHttpRequest(); x.open("POST", "../api/d3.php"); x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded"); x.send("v=" + ($("d3").checked ? 1 : 0)); };
  }
  $("go").onclick = play;
  $("back").onclick = function () { gone = true; ses++; clearTimeout(timer); stopSay(); host.close(); };
  D.bots.forEach(function (n, i) { add("pbot" + i + "xxxx", n, true); });
  var h = st.get("sessionStorage", "host").split(":");
  list(); if (h.length === 2 && h[0]) use(h[0], h[1]); else create();
})();
