/* صفحة الطالب في القسم التجريبي (ES5 حتى تفتح على الأجهزة القديمة) */
(function () {
  "use strict";
  var L = window.LAB, st = L.store, $ = function (i) { return document.getElementById(i); };
  function rnd() { return Math.random().toString(36).slice(2, 10) + "00"; }
  var id = st.get("sessionStorage", "id"); if (!id) { id = "p" + rnd().slice(0, 9); st.set("sessionStorage", "id", id); }
  window.uid = id;
  var boot = rnd(), room = "", raw = "", mine = "", seq = 0, q = [], pos = null, posK = 0, lastS = -1, lastTo = null, hbT = -1e6, busy = false, again = false, timer = 0, fails = 0, iv = 1200, joined = false, on = false;
  var cur = null, view = null, h3 = 1, gl = L.webgl(), prefSimple = false, slow = false, errs = [], stat = {}, ms = 0;

  window.onerror = function (m) { if (errs.length < 3 && errs.indexOf(String(m)) < 0) errs.push(String(m).slice(0, 90)); };

  /* ---------- الاتصال ---------- */
  function bar(t) { $("bar").hidden = !t; if (t) $("bar").textContent = t; }
  function kick() { if (busy) { again = true; return; } clearTimeout(timer); poll(); }
  function send(qid, k) {
    if (qid.slice(0, 4) === "kbp|") { pos = qid; posK = k; return; }
    q.push([++seq, qid, k]); kick();
  }
  window.NETC.send = function (m) { if (m && m.t === "a3d") send(String(m.qid), +m.k); };
  function ua() {
    var u = navigator.userAgent, o = (u.match(/Android [\d.]+/) || [])[0], b = (u.match(/(EdgA?|OPR|SamsungBrowser|CriOS|FxiOS|Firefox|Chrome|Version)\/(\d+)/) || []), m;
    if (!o && (m = u.match(/(iPhone|iPad).*? OS (\d+)/))) o = m[1] + " iOS " + m[2];
    if (!o && (m = u.match(/Windows NT [\d.]+/))) o = "Windows";
    if (!o) o = /CrOS/.test(u) ? "Chromebook" : /Mac OS/.test(u) ? (navigator.maxTouchPoints > 1 ? "iPad" : "Mac") : /Linux/.test(u) ? "Linux" : "جهاز";
    return o + " · " + (b[1] === "Version" ? "Safari" : (b[1] || "?")) + " " + (b[2] || "");
  }
  function poll() {
    if (!on) return;
    busy = true; again = false;
    var n = L.now(), sent = q.slice(0, 20), b = { op: "s", r: room, id: id, s: lastS };
    if (pos) sent = sent.concat([[++seq, pos, posK]]);
    pos = null;
    if (sent.length || n - hbT > 3000) {
      b.m = { n: raw, b: boot, e: sent };
      if (n - hbT > 3000) b.m.d = { u: ua(), gl: gl ? 1 : 0, ms: Math.round(ms), f: fps, st: stat, w: innerWidth + "×" + innerHeight, er: errs, g: cur ? cur.g : "", md: cur ? cur.mode : "" };
    }
    L.post(b, function (code, d) {
      busy = false;
      if (!on) return;
      var dt = L.now() - n;
      if (code !== 200) {
        fails++;
        if (code === 404) {
          if (!joined) return leave("الرمز غير صحيح. انظر إلى شاشة المعلم.");
          return leave("انتهت هذه الغرفة. اطلب من المعلم الرمز الجديد.");
        }
        if (!joined && fails > 2) return leave("تعذّر الاتصال بالموقع. تأكد من الإنترنت ثم حاول مرة أخرى.");
        if (fails > 1) bar("انقطع الاتصال… نعيد المحاولة تلقائيًا");
        timer = setTimeout(poll, Math.min(4000, 700 * fails));
        return;
      }
      fails = 0; if (b.m && b.m.d) hbT = n;
      ms = ms ? ms * 0.8 + dt * 0.2 : dt;
      var top = sent.length ? sent[sent.length - 1][0] : 0;
      q = q.filter(function (x) { return x[0] > top; });
      take(d);
      if (on) { if (again || q.length) poll(); else timer = setTimeout(poll, iv); }
    });
  }
  function take(d) {
    bar(d.wait || d.age > 12 ? "شاشة المعلم متوقفة أو في الخلفية…" : "");
    if (d.wait) return;
    if (d.nm === 0) return leave("أخرجك المعلم من الغرفة.");
    if (d.nm && d.nm !== mine) { mine = d.nm; $("who").textContent = mine; if (cur) shut(); }
    if (!mine) return;
    if (!joined) { joined = true; $("form").hidden = true; $("wait").hidden = false; }
    iv = d.h.iv || 1200; h3 = d.h.d3; lastS = d.s;
    var to = d.to || [], fresh = [];
    if (lastTo === null) { lastTo = 0; to.forEach(function (x) { lastTo = Math.max(lastTo, x[0]); }); }
    else to.forEach(function (x) { if (x[0] > lastTo) { lastTo = x[0]; fresh.push(x[1]); } });
    if (d.v !== undefined) view = d.v ? JSON.parse(d.v) : null;
    if ((cur ? cur.o : 0) !== (d.h.o || 0)) { shut(); if (d.h.o) start(d.h.g, d.h.o); }
    else if (cur && cur.ap) {
      var want = mode(cur.g); if (want !== cur.mode) return start(cur.g, cur.o);
      if (d.v !== undefined) feed(view);
      fresh.forEach(function (v) { feed(JSON.parse(v)); });
    }
  }
  function feed(v) { if (v && cur && cur.ap) try { cur.ap(v); } catch (e) { window.onerror(e && e.message); } }
  function leave(t) {
    on = false; clearTimeout(timer); shut(); bar(""); joined = false; mine = "";
    $("form").hidden = false; $("wait").hidden = true; $("join").disabled = false; $("err").textContent = t || "";
  }

  /* ---------- تشغيل اللعبة ---------- */
  function mode(g) { return !L.games[g].g3 ? "2d" : gl && h3 && !prefSimple && !slow ? "3d" : "simple"; }
  function shut() {
    var c = cur; cur = null; $("sw").hidden = true; $("page").hidden = false;
    $("msg").textContent = "انتظر المعلم ليبدأ اللعبة";
    if (c && c.close) try { c.close(); } catch (e) {}
  }
  function start(g, o) {
    shut();
    if (!L.games[g]) return;
    var c = cur = { g: g, o: o, mode: mode(g), ap: null, close: null };
    hbT = -1e6;
    if (c.mode === "simple") return simple(c);
    $("msg").textContent = "جارٍ تحميل اللعبة…";
    L.load(g, function (er) {
      if (cur !== c) return;
      if (!er) er = open(c);
      if (er) {
        window.onerror(er);
        if (L.games[g].g3) { slow = true; c.mode = "simple"; return simple(c); }
        $("msg").textContent = "لم تعمل اللعبة على هذا الجهاز: " + er;
        c.mode = "fail";
      }
    });
  }
  function open(c) {
    var r = window.RC3D = L.rc({ v: true, myName: function () { return mine; } }), al = window.alert, er = "";
    window.alert = function (t) { er = String(t); };
    try { window[c.g + "Open"]([], [], 20); } catch (e) { er = (e && e.message) || "خطأ"; }
    window.alert = al;
    if (!r._) return er || "لم تفتح اللعبة";
    c.close = r._.close;
    if (er) { try { c.close(); } catch (e) {} c.close = null; return er; }
    c.ap = r._.apply; ready(c); return "";
  }
  function simple(c) {
    var s = window.labSimple[c.g](mine, send); c.ap = s.apply; c.close = s.close; ready(c);
  }
  function ready(c) {
    $("page").hidden = true; c.t = L.now(); fr = 0; frT = c.t; low = 0;
    if (L.games[c.g].g3 && gl && h3) { $("sw").hidden = false; $("sw").className = c.mode === "3d" ? "sw" : "sw low"; $("sw").textContent = c.mode === "3d" ? "عرض بسيط" : "عرض 3D"; }
    feed(view);
  }
  $("sw").onclick = function () { if (!cur) return; prefSimple = cur.mode === "3d"; slow = false; start(cur.g, cur.o); };

  /* ---------- قياس السرعة: أقل من 12 إطارًا لمدة 6 ثوانٍ يحوّل للعرض البسيط ---------- */
  var fr = 0, frT = L.now(), fps = 0, low = 0;
  if (window.requestAnimationFrame) (function f() { fr++; requestAnimationFrame(f); })();
  setInterval(function () {
    var n = L.now(), v = Math.round(fr * 1000 / (n - frT)); fr = 0; frT = n;
    if (document.hidden || !cur || !cur.ap || n - cur.t < 5000) return;
    fps = v;
    var k = cur.g + "_" + cur.mode, s = stat[k] || (stat[k] = [0, 0]);
    s[0] = Math.round((s[0] * s[1] + v) / (s[1] + 1)); s[1]++;
    low = v < 12 ? low + 1 : 0;
    if (cur.mode === "3d" && low >= 3) { slow = true; start(cur.g, cur.o); }
  }, 2000);
  document.addEventListener("visibilitychange", function () { fr = 0; frT = L.now(); low = 0; if (!document.hidden && on && !busy) kick(); });

  /* ---------- الدخول ---------- */
  var m = location.search.match(/[?&]r=(\d{4})/);
  $("code").value = m ? m[1] : st.get("sessionStorage", "room");
  $("name").value = st.get("localStorage", "name");
  $("dev").textContent = gl ? "جهازك يدعم الألعاب ثلاثية الأبعاد." : "جهازك لا يدعم 3D، وستلعب بالعرض البسيط.";
  function join() {
    var c = L.digits($("code").value), n = $("name").value.replace(/\s+/g, " ").trim().slice(0, 14).trim();
    if (c.length !== 4) { $("err").textContent = "اكتب رمز الغرفة: 4 أرقام."; return; }
    if (!n) { $("err").textContent = "اكتب اسمك."; return; }
    $("err").textContent = ""; $("join").disabled = true;
    room = c; raw = n; st.set("sessionStorage", "room", c); st.set("sessionStorage", "in", c); st.set("localStorage", "name", n);
    on = true; fails = 0; hbT = -1e6; lastS = -1; lastTo = null; iv = 500; kick();
  }
  hbT = -1e6;
  $("join").onclick = function () { hbT = -1e6; join(); };
  $("name").onkeydown = $("code").onkeydown = function (e) { if (e.keyCode === 13) $("join").onclick(); };
  /* تحديث الصفحة يعيد الطالب إلى مكانه */
  if ($("code").value && st.get("sessionStorage", "in") === $("code").value && $("name").value) join();
})();
