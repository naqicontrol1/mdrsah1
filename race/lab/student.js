/* إطار الطالب: يفتحه lab/guest.js داخل صفحة الطالب ويمرّر له الاسم والمعرّف (ES5 للأجهزة القديمة) */
(function () {
  "use strict";
  var L = window.LAB, st = L.store, $ = function (i) { return document.getElementById(i); };
  function rnd() { return Math.random().toString(36).slice(2, 10) + "00"; }
  var H = {}; location.hash.slice(1).split("&").forEach(function (x) { var i = x.indexOf("="); if (i > 0) H[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1)); });
  if (!H.r || !H.id || window.parent === window) { location.replace("../index.html"); return; }
  var id = H.id;
  window.uid = id;
  var boot = rnd(), room = H.r, raw = H.n || "طالب", mine = "", seq = 0, q = [], pos = null, posK = 0, lastS = -1, lastTo = null, hbT = -1e6, busy = false, again = false, timer = 0, fails = 0, iv = 1200, joined = false, on = false;
  var cur = null, view = null, h3 = 1, gl = L.webgl(), prefSimple = false, slow = false, errs = [], stat = {}, ms = 0, pre = {}, said = 0;

  window.onerror = function (m) { if (errs.length < 3 && errs.indexOf(String(m)) < 0) errs.push(String(m).slice(0, 90)); };

  /* ---------- الاتصال ---------- */
  function bar(t) { $("bar").hidden = !t; if (t) $("bar").textContent = t; }
  function kick() { if (busy) { again = true; return; } clearTimeout(timer); poll(); }
  function send(qid, k) {
    if (/^((kbp|fy|bbs|so)\||bp\d)/.test(qid) || (qid === "fx" && k < 1e9 && !(k & 1 && cur && cur.g === "heroes"))) { pos = qid; posK = k; return; }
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
          shut(); $("msg").textContent = "انتظر المعلم…";
        }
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
    if (d.nm && d.nm !== mine) { mine = d.nm; $("who").textContent = mine; if (cur) shut(); }
    if (!mine) return;
    joined = true; if (d.h.pre && !cur && !pre[d.h.pre] && mode(d.h.pre) !== "simple") { pre[d.h.pre] = 1; L.load(d.h.pre, function () {}); }
    iv = d.h.iv || 1200; h3 = d.h.d3; lastS = d.s;
    var to = d.to || [], fresh = [];
    if (lastTo === null) { lastTo = 0; to.forEach(function (x) { lastTo = Math.max(lastTo, x[0]); }); }
    else to.forEach(function (x) { if (x[0] > lastTo) { lastTo = x[0]; fresh.push(x[1]); } });
    if (d.v !== undefined) {
      view = d.v ? JSON.parse(d.v) : null;
      if (view && view.c && d.me) view.me = JSON.parse(d.me);
      if (view && view.b && d.me) { var w = JSON.parse(d.me); view.b.s = view.b.s.map(function (x) { return x[0] === w[0] ? w : x; }); }
    }
    if ((cur ? cur.o : 0) !== (d.h.o || 0)) { shut(); if (d.h.o) start(d.h.g, d.h.o); }
    else if (cur && cur.ap) {
      var want = mode(cur.g); if (want !== cur.mode) return start(cur.g, cur.o);
      if (d.v !== undefined) feed(view);
      fresh.forEach(function (v) { feed(JSON.parse(v)); });
    }
  }
  function one(f) { try { f(); } catch (e) { window.onerror(e && e.message); } }
  function feed(v) {
    if (!v || !cur || !cur.ap) return;
    if (cur.ask) return one(function () { cur.ap(v.a, v.c, v.me, v.c && v.c.im); });
    if (!("a" in v)) return one(function () { cur.ap(v); if (cur.mode === "3d" && v.qz) sayList([v.qz.txt].concat(v.qz.opts)); });
    if (v.a) one(function () { cur.ap(v.a); });
    if (v.b && cur.sh) one(function () { cur.sh({ t: "q3d", oq: v.b }); });
    var a = v.a, own = a && a.p && a.p[a.cur] && a.p[a.cur][0] === mine;
    /* القنبلة والصناديق: يُقرأ السؤال عند صاحب الدور فقط */
    var q = a && a.ph === "q" && (cur.g === "chr" || ((cur.g === "bmb" || cur.g === "cwh") && own)) ? a.q : null;
    if (q && q.id !== said) { said = q.id; sayList([q.txt].concat(q.opts)); }
  }
  /* ---------- تشغيل اللعبة ---------- */
  function mode(g) { return !L.games[g].g3 ? "2d" : gl && h3 && !prefSimple && !slow ? "3d" : "simple"; }
  function shut() {
    var c = cur; cur = null; $("sw").hidden = true; $("page").hidden = false;
    $("msg").textContent = "ستبدأ اللعبة بعد قليل…";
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
    if (L.games[c.g].solo) { var z = L.soloView(c.g, mine, send, false); c.ask = 1; c.ap = z.apply; c.close = z.close; ready(c); return ""; }
    if (L.games[c.g].ask) { var k = L.askView(c.g, mine, send); c.ask = 1; c.ap = k.apply; c.close = k.close; ready(c); return ""; }
    var r = window.RC3D = L.rc({ v: true, myName: function () { return mine; } }), al = window.alert, er = "";
    window.alert = function (t) { er = String(t); };
    try { window[c.g + "Open"]([], [], 20); } catch (e) { er = (e && e.message) || "خطأ"; }
    window.alert = al;
    if (!r._) return er || "لم تفتح اللعبة";
    c.close = r._.close;
    if (er) { try { c.close(); } catch (e) {} c.close = null; return er; }
    c.ap = r._.apply; c.sh = function (m) { r.show(m); }; ready(c); return "";
  }
  function simple(c) {
    if (L.games[c.g].solo) { var z = L.soloView(c.g, mine, send, true); c.ask = 1; c.ap = z.apply; c.close = z.close; return ready(c); }
    if (L.games[c.g].ask) { var k = L.askSimple(c.g, mine, send); c.ask = 1; c.ap = k.apply; c.close = k.close; return ready(c); }
    var s = window.labSimple[c.g](mine, send); c.ap = s.apply; c.sh = s.show; c.close = s.close; ready(c);
  }
  function ready(c) {
    $("page").hidden = true; c.t = L.now(); fr = 0; frT = c.t; low = 0;
    if (L.games[c.g].g3 && gl && h3) { $("sw").hidden = false; $("sw").className = c.mode === "3d" ? "sw" : "sw low"; $("sw").textContent = c.mode === "3d" ? "عرض بسيط" : "عرض 3D"; }
    feed(view);
  }
  $("sw").onclick = function () { if (!cur) return; prefSimple = cur.mode === "3d"; forced = !prefSimple; slow = false; start(cur.g, cur.o); };

  /* ---------- قياس السرعة: أقل من 12 إطارًا لمدة 6 ثوانٍ يحوّل للعرض البسيط ---------- */
  var forced = false, fr = 0, frT = L.now(), fps = 0, low = 0;
  if (window.requestAnimationFrame) (function f() { fr++; requestAnimationFrame(f); })();
  setInterval(function () {
    var n = L.now(), v = Math.round(fr * 1000 / (n - frT)); fr = 0; frT = n;
    if (document.hidden || !cur || !cur.ap || n - cur.t < 5000) return;
    fps = v;
    var k = cur.g + "_" + cur.mode, s = stat[k] || (stat[k] = [0, 0]);
    s[0] = Math.round((s[0] * s[1] + v) / (s[1] + 1)); s[1]++;
    low = v < 12 ? low + 1 : 0;
    if (cur.mode === "3d" && low >= 3 && !forced) { slow = true; start(cur.g, cur.o); }
  }, 2000);
  document.addEventListener("visibilitychange", function () { fr = 0; frT = L.now(); low = 0; if (!document.hidden && on && !busy) kick(); });

  $("dev").textContent = gl ? "" : "جهازك لا يدعم 3D، وستلعب بالعرض البسيط.";
  document.addEventListener("click", function () { stopSayOnce(); }, true);
  function stopSayOnce() { if (cur && !cur.ask && cur.g !== "obstacle" && cur.g !== "sparktag") window.stopSay(); }
  $("who").textContent = raw; on = true; hbT = -1e6; iv = 500; poll();
})();
