/* ألعاب 3D المباشرة عبر Firebase مباشرة (للمواقع التي لا تشغّل PHP مثل GitHub Pages).
   يستقبل طلبات lab/api/lab.php نفسها ويرد بالشكل نفسه. كل لعبة لها غرفة مستقلة برمز من 4 أرقام داخل lite. (ES5) */
(function () {
  "use strict";
  var L = window.LAB, F = "";
  try { F = String((window.RC || parent.RC || {}).fb || "").replace(/\s+/g, "").replace(/\/+$/, ""); } catch (e) {}
  if (!F) return;
  function req(m, p, body, cb) {
    var x = new XMLHttpRequest(), done = false, w = m !== "GET";
    function end(c, t) { if (!done) { done = true; cb(c, t); } }
    try { x.open(w ? "POST" : "GET", F + "/lite/" + p + ".json" + (w ? "?x-http-method-override=" + m + "&print=silent" : ""), true); } catch (e) { return end(0); }
    x.timeout = 9000; x.ontimeout = x.onerror = function () { end(0); };
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      if (x.status < 200 || x.status >= 300) return end(x.status || 0);
      if (w) return end(200, null);
      var d; try { d = JSON.parse(x.responseText); } catch (e) { return end(0); }
      end(200, d);
    };
    if (w) { try { x.setRequestHeader("Content-Type", "text/plain;charset=UTF-8"); } catch (e) {} x.send(body === null ? "null" : JSON.stringify(body)); } else x.send();
  }
  function js(t) { try { return JSON.parse(t); } catch (e) { return null; } }

  /* ===== المعلم ===== */
  var room = "", es = null, tree = {}, seen = {}, evs = [], first = true, live = false, sent = {}, beat = 0, bn = 0, pollT = 0, ses = 0;
  function got(i, a) {
    var m = a && js(a.m), s = seen[i]; if (!m) return;
    if (!s || s.b !== m.b) s = seen[i] = { b: m.b, q: 0, t: "" };
    if (s.t === a.m) return; s.t = a.m;
    var e = (m.e || []).filter(function (x) { return x[0] > s.q; }); if (e.length) s.q = e[e.length - 1][0];
    if (first) e = [];   /* ما أُرسل قبل فتح الصفحة لا يُعاد */
    m.e = e; evs.push({ i: i, m: m });
  }
  function all(d) { d = d || {}; for (var i in d) got(i, d[i]); first = false; }
  function pollAns(s) { if (s !== ses || live) return; req("GET", room + "/ans", 0, function (c, d) { if (s !== ses || live) return; if (c === 200) all(d); pollT = setTimeout(function () { pollAns(s); }, 450); }); }
  function listen(r) {
    if (r === room) return;
    var s = ++ses; room = r; seen = {}; evs = []; first = true; live = false; sent = {}; clearTimeout(pollT); if (es) es.close(); es = null;
    if (!window.EventSource) return pollAns(s);
    var last = L.now(); es = new EventSource(F + "/lite/" + r + "/ans.json");
    function on(ev) {
      if (s !== ses) return; live = true; last = L.now(); var x = js(ev.data); if (!x) return;
      var k = String(x.path || "/").split("/").filter(Boolean), o;
      if (!k.length) return all(x.data);
      if (k.length === 1) return got(k[0], x.data);
      if (k[1] === "m") { o = { m: x.data }; got(k[0], o); }
    }
    es.addEventListener("put", on); es.addEventListener("patch", on); es.addEventListener("keep-alive", function () { last = L.now(); });
    /* إن تعطّل البث المباشر يعود للسؤال المتكرر */
    setTimeout(function () { if (s === ses && !live) pollAns(s); }, 4000);
    var iv = setInterval(function () { if (s !== ses) return clearInterval(iv); if (L.now() - last > 50000 || (es && es.readyState === 2)) { clearInterval(iv); try { es.close(); } catch (e) {} es = null; live = false; pollAns(s); } }, 3000);
  }
  function create(cb, n) {
    var r = String(1000 + Math.floor(Math.random() * 9000));
    req("GET", r + "/host", 0, function (c, d) {
      if (c !== 200) return cb(c, null);
      if (d && Date.now() - (+d.at || 0) < 432e5) return n > 20 ? cb(503, { e: "full" }) : create(cb, n + 1);
      var k = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      req("PUT", r, { host: { s: "lab", k: k, at: Date.now() } }, function (c2) { cb(c2, c2 === 200 ? { ok: 1, r: r, k: k } : null); });
    });
  }
  function T(b, cb) {
    listen(b.r);
    var up = {}, n = 0, o = b.out, i, t, now = Date.now(), put = {}, ids = {};
    if (o) {
      for (i in o.nm) {
        t = JSON.stringify({ nm: o.nm[i], to: o.to[i], me: o.me[i] }); ids[i] = 1;
        if (sent[i] === undefined || sent[i].t !== t) { put[i] = { t: t, n: ((sent[i] || {}).n || Math.floor(now / 1000) % 100000) + 1 }; up["me/" + i] = t; }
      }
      var x = {}; for (i in ids) x[i] = (put[i] || sent[i]).n;
      up.pub = { s: o.s, h: JSON.stringify(o.h), x: x, b: ++bn }; if (o.v) up.pub.v = o.v; n = 1; beat = now;
    } else if (now - beat > 4000) { beat = now; up["pub/b"] = ++bn; n = 1; }
    if (now - (T.at || 0) > 25000) { T.at = now; up["host/at"] = now; n = 1; }
    function fin() { var e = evs; evs = []; cb(200, { ok: 1, off: 0, ev: e }); }
    if (!n) return fin();
    req("PATCH", b.r, up, function (c) { if (c !== 200) { beat = 0; return cb(c === 401 ? 0 : c === 404 ? 0 : c, null); } for (i in put) sent[i] = put[i]; fin(); });
  }

  /* ===== الطالب ===== */
  var log = [], lastD = null, mine = null, mineN = -1, bs = "", bt = 0;
  function S(b, cb) {
    var left = 2, bad = false, pub = null;
    function end() {
      if (--left) return; if (bad) return cb(0, null);
      if (!pub) return cb(200, { ok: 1, wait: 1 });
      var k = pub.s + ":" + pub.b, n = L.now(), v = (pub.x || {})[b.id];
      if (k !== bs) { bs = k; bt = n; }
      function out() {
        var r = { ok: 1, s: pub.s, h: js(pub.h) || {}, age: (n - bt) / 1000 };
        if (mine && v !== undefined) { if (mine.nm) r.nm = mine.nm; if (mine.to) r.to = mine.to; }
        if (b.s !== pub.s) { r.v = pub.v === undefined ? null : pub.v; if (mine && mine.me) r.me = mine.me; }
        cb(200, r);
      }
      if (v === undefined || v === mineN) return out();
      req("GET", b.r + "/me/" + b.id, 0, function (c, d) { if (c !== 200) return cb(0, null); mine = js(d); mineN = v; out(); });
    }
    if (b.m) {
      if (b.m.d) lastD = b.m.d;
      var top = log.length ? log[log.length - 1][0] : 0;
      b.m.e.forEach(function (e) { if (e[0] > top) log.push(e); });
      /* الرسائل الموضعية (الأحدث يكفي) لا تتراكم في السجل */
      var keep = {}, i; for (i = log.length - 1; i >= 0; i--) if (/^((kbp|fy|bbs|so)\||bp\d)/.test(log[i][1])) { if (keep.p) log.splice(i, 1); keep.p = 1; }
      log = log.slice(-24);
      req("PUT", b.r + "/ans/" + b.id, { c: 0, m: JSON.stringify({ n: b.m.n, b: b.m.b, d: lastD, e: log, t: Date.now() }) }, function (c) { if (c !== 200) bad = true; end(); });
    } else left = 1;
    req("GET", b.r + "/pub", 0, function (c, d) { if (c !== 200) bad = true; pub = d; end(); });
  }
  L.fb = F;
  L.post = function (b, cb) { if (b.op === "new") create(cb, 0); else if (b.op === "t") T(b, cb); else S(b, cb); };
})();
