/* صفحة المعلم في القسم التجريبي: تدير الغرفة وتشغّل اللعبة وتجمع تقرير الأجهزة */
(function () {
  "use strict";
  var L = window.LAB, st = L.store, esc = L.esc, $ = function (i) { return document.getElementById(i); };
  L.teacher = true;
  var room = "", key = "", off = -1, seq = Date.now(), lastOut = "", fails = 0, timer = 0, ses = 0;
  var P = window.S.players, cur = null, box = {}, started = false;
  var DEF = "ما عاصمة المملكة العربية السعودية؟ | الرياض | جدة | الدمام | أبها\nكم ناتج 7 × 8؟ | 56 | 54 | 64 | 49\nما أقرب كوكب إلى الشمس؟ | عطارد | الزهرة | الأرض | المريخ\nما أكبر كوكب في المجموعة الشمسية؟ | المشتري | زحل | الأرض | المريخ\nكم عدد أيام الأسبوع؟ | 7 | 5 | 6 | 8\nبم يتنفس السمك؟ | الخياشيم | الرئتين | الزعانف | الجلد فقط\nما ضد كلمة «سريع»؟ | بطيء | قوي | بعيد | خفيف\nما ناتج 125 + 275؟ | 400 | 390 | 410 | 300\nما جمع كلمة «كتاب»؟ | كتب | كاتبون | مكاتب | كتابات\nما الغاز الذي تنتجه النباتات في البناء الضوئي؟ | الأكسجين | النيتروجين | الهيدروجين | الهيليوم";

  function bar(t) { $("bar").hidden = !t; if (t) $("bar").textContent = t; }
  function count() { var n = 0; for (var i in P) if (!P[i].off) n++; return n; }

  /* ---------- الغرفة ---------- */
  function create() {
    var s = ++ses; clearTimeout(timer);
    L.post({ op: "new" }, function (c, d) {
      if (s !== ses) return;
      if (c !== 200) { bar(d && d.e === "nowrite" ? "المجلد lab/api/data لا يقبل الكتابة. اجعل صلاحيته 755 أو 775." : "تعذّر فتح الغرفة… نعيد المحاولة. تأكد من رفع lab/api/lab.php"); timer = setTimeout(create, 3000); return; }
      bar(""); st.set("sessionStorage", "host", d.r + ":" + d.k); use(d.r, d.k);
    });
  }
  function use(r, k) {
    room = r; key = k; off = -1; lastOut = ""; for (var i in P) delete P[i];
    var u = location.href.replace(/[?#].*$/, "").replace(/[^\/]*$/, "") + "?r=" + r, q = qrcode(0, "M");
    q.addData(u); q.make();
    $("code").textContent = r; $("url").textContent = u; $("qr").innerHTML = q.createSvgTag({ scalable: true, margin: 1 });
    list(); sync(++ses);
  }
  function out() {
    var nm = {}, v = null, i;
    for (i in P) nm[i] = P[i].ban ? 0 : P[i].name;
    if (cur && cur.rc._) try { v = cur.rc._.snap(); } catch (e) {}
    return { h: { o: cur ? cur.o : 0, g: cur ? cur.g : "", iv: cur ? Math.max(L.games[cur.g].iv, count() * 18) : 1300, d3: $("d3").checked ? 1 : 0 }, nm: nm, to: box, v: v ? JSON.stringify(v) : null };
  }
  function sync(s) {
    if (s !== ses) return;
    var b = { op: "t", r: room, k: key, off: off }, o = out(), j = JSON.stringify(o);
    if (j !== lastOut) { o.s = ++seq; b.out = o; }
    L.post(b, function (c, d) {
      if (s !== ses) return;
      if (c === 404 || c === 403) { if (cur) stop(); return create(); }
      if (c !== 200) { if (++fails > 1) bar("انقطع اتصال شاشة المعلم… نعيد المحاولة"); timer = setTimeout(function () { sync(s); }, Math.min(3000, 600 * fails)); return; }
      fails = 0; bar(""); lastOut = j; off = d.off; d.ev.forEach(event);
      var t = Date.now(), ch = false;
      for (var i in P) { var f = t - P[i].at > 12000; if (f !== P[i].off) { P[i].off = f; ch = true; } }
      if (ch || d.ev.some(function (x) { return x.m && x.m.d; })) list();
      timer = setTimeout(function () { sync(s); }, cur ? 250 : 800);
    });
  }
  /* أسماء فريدة: الألعاب تميّز الطلاب بالاسم (14 حرفًا كحد أقصى) */
  function unique(n, id) {
    var b = String(n).trim().slice(0, 14).trim() || "طالب", r = b, k = 1, used = function (x) { for (var i in P) if (i !== id && P[i].name === x) return true; return false; };
    while (used(r)) r = b.slice(0, 11).trim() + " " + ++k;
    return r;
  }
  function event(x) {
    var m = x.m, p = P[x.i];
    if (!m || typeof m !== "object") return;
    if (!p) {
      if (typeof m.n !== "string") return;
      p = P[x.i] = { id: x.i, raw: m.n, name: "", off: false, b: "", q: 0, d: {}, at: 0 };
      p.name = unique(m.n, x.i);
      if (cur && started) cur.rc.lq.push(p.name);
      list();
    } else if (!cur && typeof m.n === "string" && m.n !== p.raw) { p.raw = m.n; p.name = unique(m.n, x.i); p.ban = false; list(); }
    if (p.ban) { return; }
    p.at = Date.now(); p.off = false;
    if (m.d && typeof m.d === "object") p.d = m.d;
    if (m.b !== p.b) { p.b = m.b; p.q = 0; }
    if (Array.isArray(m.e)) m.e.forEach(function (e) {
      if (!Array.isArray(e) || !(e[0] > p.q)) return;
      p.q = e[0];
      if (cur && cur.rc.gh) try { cur.rc.gh(p.name, +e[2], String(e[1])); } catch (er) {}
    });
  }

  /* ---------- الأسئلة ---------- */
  function parse() {
    return $("qs").value.split(/\r?\n/).map(function (l) { return l.split("|").map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 5); }).filter(function (a) { return a.length > 2; });
  }
  $("qs").value = st.get("localStorage", "qs") || DEF;
  $("qs").oninput = function () { st.set("localStorage", "qs", $("qs").value); $("qn").textContent = parse().length; };
  $("qn").textContent = parse().length;

  /* ---------- اللعبة ---------- */
  function stop() { var c = cur; cur = null; started = false; box = {}; document.body.style.overflow = ""; if (c && c.rc._) try { c.rc._.close(); } catch (e) {} list(); }
  function play(g) {
    var qs = parse(), er = $("err"); er.textContent = "";
    if (!qs.length) { er.textContent = "أضف سؤالًا واحدًا على الأقل بالصيغة المذكورة أسفل الصفحة."; return; }
    if (L.games[g].g3 && !L.webgl()) { er.textContent = "جهاز المعلم لا يدعم 3D. افتح هذه الصفحة من جهاز آخر لتشغيل هذه اللعبة."; return; }
    er.textContent = "جارٍ التحميل…";
    L.load(g, function (e) {
      if (e) { er.textContent = e; return; }
      if (cur) return;
      er.textContent = "";
      var rc = window.RC3D = L.rc({
        ok: function (id) { return !!P[id] && !P[id].ban; },
        go: function () { started = true; rc.lq.length = 0; }, fin: function () { started = false; rc.lq.length = 0; },
        take: function (o) { var a = rc.lq.splice(0); a.forEach(function (n) { o.add(n); }); return { ok: a, re: a.length > 0 }; },
        to: function (id, m) { var b = box[id] || (box[id] = []); b.push([++seq, JSON.stringify(m.view)]); if (b.length > 5) b.shift(); },
        off: function () { if (cur && cur.rc === rc) { cur = null; stop(); } }
      });
      box = {}; started = false; cur = { g: g, o: Date.now(), rc: rc };
      document.body.style.overflow = "hidden";
      try { window[g + "Open"](qs, [], Math.max(5, Math.min(60, +$("sec").value || 15))); } catch (x) { er.textContent = "تعذّر فتح اللعبة: " + x.message; stop(); }
    });
  }
  Object.keys(L.games).forEach(function (g) {
    var d = L.games[g], e = document.createElement("div"); e.className = "gm";
    e.innerHTML = "<b>" + d.i + " " + esc(d.t) + '</b><span class="mut">' + esc(d.d) + "</span><button>افتح للطلاب</button>";
    e.querySelector("button").onclick = function () { play(g); }; $("gms").appendChild(e);
  });

  /* ---------- تقرير الأجهزة ---------- */
  function rate(p) {
    var d = p.d || {}, s = (d.st || {}).kba_3d;
    if (!d.u) return "…";
    if (!d.gl) return "🔴 بلا 3D";
    if (s && s[0] < 12) return "🔴 ضعيف لـ3D";
    if (s && s[0] < 25) return "🟡 3D مقبول";
    if (d.ms > 1500) return "🟡 الشبكة بطيئة";
    return s ? "🟢 ممتاز" : "🟢 جاهز";
  }
  function speed(p) {
    var s = (p.d || {}).st || {}, n = { kba_3d: "3D", kba_simple: "بسيط", chr_2d: "الكراسي" };
    return Object.keys(n).filter(function (k) { return s[k]; }).map(function (k) { return n[k] + ": " + (+s[k][0] || 0); }).join(" · ") || "—";
  }
  function rows() { return Object.keys(P).filter(function (i) { return !P[i].ban; }).map(function (i) { return P[i]; }); }
  function errOf(p) { var e = (p.d || {}).er; return Array.isArray(e) ? e.join(" / ") : ""; }
  function list() {
    var a = rows(); $("cnt").textContent = count();
    $("devs").innerHTML = a.length ? "<table><tr><th>الطالب</th><th>الحالة</th><th>الجهاز</th><th>زمن الاستجابة</th><th>الإطارات/ث</th><th>أخطاء</th><th></th></tr>" + a.map(function (p) {
      return '<tr class="' + (p.off ? "off" : "") + '"><td>' + esc(p.name) + "</td><td>" + (p.off ? "⚪ غير متصل" : rate(p)) + '</td><td dir="ltr">' + esc(p.d.u || "") + "</td><td>" + (p.d.ms ? (+p.d.ms || 0) + " مللي" : "") + "</td><td>" + esc(speed(p)) + "</td><td>" + esc(errOf(p) || "—") + '</td><td><button data-x="' + esc(p.id) + '" aria-label="إخراج ' + esc(p.name) + '">إخراج</button></td></tr>';
    }).join("") + "</table>" : '<p class="mut">لم يدخل أحد بعد. اطلب من الطلاب مسح الرمز أو فتح الرابط.</p>';
  }
  $("devs").onclick = function (e) { var i = e.target.getAttribute("data-x"); if (i && P[i]) { P[i].ban = true; P[i].off = true; list(); } };
  $("copy").onclick = function () {
    var t = "تقرير تجربة الألعاب\n" + rows().map(function (p) { return [p.name, rate(p), p.d.u || "", p.d.w || "", (p.d.ms || "?") + "ms", speed(p), errOf(p)].filter(Boolean).join(" | "); }).join("\n");
    function ok() { $("copied").textContent = "تم النسخ"; setTimeout(function () { $("copied").textContent = ""; }, 2500); }
    function old() { var x = document.createElement("textarea"); x.value = t; document.body.appendChild(x); x.select(); document.execCommand("copy"); document.body.removeChild(x); ok(); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, old); else old();
  };
  $("newr").onclick = function () { if (!count() || confirm("سيخرج الطلاب الحاليون ويظهر رمز جديد. هل تتابع؟")) create(); };

  var h = st.get("sessionStorage", "host").split(":");
  list(); if (h.length === 2 && h[0]) use(h[0], h[1]); else create();
})();
