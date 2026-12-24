/* «سباقات سريعة وبسيطة»: 13 سباقًا بسؤال واحد للجميع، تعمل على محرك السباق الأصلي للمنصة.
   كل إجابة صحيحة خطوة، وأول من يصل إلى النهاية يفوز. الرسوم في quick-scenes.js، وعند تعذّرها تُرسم حلبة «سباق السيارات». (ES5) */
(function () {
  "use strict";
  if (!window.GAMES || !window.G2) return;
  /* n عدد الخطوات، f السريعة خطوتان، bad أثر الخطأ (-1 يرجع خطوة، 0 يعود للبداية)، s خطوات الإجابة، d3 مشهد ثلاثي الأبعاد */
  var R = {
    race: { t: "السباق السريع", n: 10, f: 1 }, highway: { t: "سباق الطرق السريعة", n: 10, f: 1 }, rally: { t: "سباق الصحراء", n: 10, f: 1 },
    boat: { t: "القوارب نحو الكأس", n: 10, f: 1 }, balloon: { t: "المناطيد إلى جزيرة الكنز", n: 10, f: 1 }, hurdles: { t: "قفز الحواجز", n: 8, f: 1 },
    ninja: { t: "تحدي النينجا", n: 10, bad: -1, d3: 1 }, keys: { t: "مغامرة الكيبورد", n: 14, s: 2, bad: -2, d3: 1 }, pipes: { t: "سباق الأنابيب", n: 10, d3: 1 },
    glass: { t: "البلاط الزجاجي", n: 11, f: 1 }, goal: { t: "تحدي الأهداف", n: 5, d3: 1 }, hoops: { t: "تحدي السلة", n: 5, d3: 1 }, juggle: { t: "تدقيق الكرة", n: 10, bad: 0, d3: 1 }
  }, ids = [], k, at = 0, i;
  for (k in R) ids.push(k);
  for (i = 0; i < GAMES.length; i++) if (GAMES[i].id === "tree") at = i + 1;
  for (i = 0; i < ids.length; i++) GAMES.splice(at + i, 0, { id: "q_" + ids[i], name: R[ids[i]].t, d: "h" });
  function key(g) { g = String(g || ""); return g.indexOf("q_") === 0 && R[g.slice(2)] ? g.slice(2) : ""; }

  /* قواعد الخطوات، تستدعيها صفحة المعلم عند كشف كل إجابة */
  window.QK = {
    on: function (L) { return !!key(L.set.game); },
    step: function (L, p, ok, ans) {
      var k = key(L.set.game); if (!k) return;
      var r = R[k], v = p.v || 0;
      if (ok) v += r.f && ans.t <= L.dur * 350 ? 2 : r.s || 1;
      else { if (ans) p.w = (p.w || 0) + 1; if (ans && r.bad !== undefined) v = r.bad ? v + r.bad : 0; }
      p.v = Math.max(0, Math.min(r.n, v));
    },
    row: function (L, p, a) { var k = key(L.set.game); if (k) { a[2] = Math.round((p.v || 0) / R[k].n * Math.max(1, L.qs.length) * 1000) / 1000; a[5] = p.w || 0; } return a; },
    /* هل بقيت أسئلة؟ ينتهي السباق حين يصل أحد إلى النهاية */
    more: function (L) {
      var k = key(L.set.game), id;
      if (k) for (id in L.players) if ((L.players[id].v || 0) >= R[k].n) return false;
      return L.qi + 1 < L.qs.length;
    },
    sort: function (L, a, b) { return key(L.set.game) ? (b.p0.v || 0) - (a.p0.v || 0) : 0; },
    tag: function (L, p) { var k = key(L.set.game); return k ? " · " + (p.v || 0) + " من " + R[k].n : ""; }
  };

  /* المصغّرات */
  function thumb(k, c, w, h) {
    var im = new Image(); c.fillStyle = "#8fc7f0"; c.fillRect(0, 0, w, h);
    im.onload = function () { try { c.drawImage(im, 0, 0, w, h); } catch (e) {} }; im.src = "lab/thumb/q_" + k + ".jpg";
  }
  var loading = {}, gl = null, slow = {}, cost = [], st = { k: "", r: 0, m: {}, top: 0 };
  function load(u) { if (loading[u]) return; loading[u] = 1; var s = document.createElement("script"); s.src = u; s.onerror = function () { setTimeout(function () { loading[u] = 0; }, 5000); }; document.head.appendChild(s); }
  function webgl() { if (gl === null) try { var c = document.createElement("canvas").getContext("webgl"), x = c && c.getExtension("WEBGL_lose_context"); gl = !!c; if (x) x.loseContext(); } catch (e) { gl = false; } return gl; }
  function hex(c) { return /^#[0-9a-f]{6}$/i.test(c) ? c : "#2f7de1"; }
  var old = G2.draw;
  G2.draw = function (g, c, w, h, list, n, t) {
    var k = key(g); if (!k) return old.apply(this, arguments);
    if (c.canvas && c.canvas.id.indexOf("th_") === 0) return thumb(k, c, w, h);
    var r = R[k], self = this, simple = function () { list.forEach(function (x) { if (x.v !== undefined) x.f = (x.v || 0) / r.n; }); old.call(self, "cars", c, w, h, list, n, t, null); };
    if (slow[k] || (r.d3 && k !== "ninja" && k !== "goal" && !webgl())) return simple();
    if (r.d3 && !window.THREE && webgl()) load("three.min.js");
    if (!window.QSCENE) load("quick-scenes.js?v=1");
    if (!window.QSCENE || (r.d3 && webgl() && !window.THREE)) return simple();
    var i, x, v, a, any = 0, win = "", cars = [];
    if (st.k !== k) st = { k: k, r: st.r + 1, m: {}, top: 0 };
    for (i = 0; i < list.length; i++) { x = list[i]; v = x.v !== undefined ? x.v || 0 : Math.round((x.tgt !== undefined ? x.tgt : x.f || 0) * r.n); x._v = Math.max(0, Math.min(r.n, v)); if (x._v) any = 1; if (x._v >= r.n && (!win || x.rk === 1)) win = x.n; }
    /* جولة جديدة: عاد الجميع إلى البداية */
    if (any) { st.top = 1; st.z = 0; } else if (st.top && k !== "juggle") { st.z = (st.z || 0) + 1; if (st.z > 40) st = { k: k, r: st.r + 1, m: {}, top: 0 }; }
    for (i = 0; i < list.length; i++) {
      x = list[i]; a = st.m[x.n] || (st.m[x.n] = { id: x.n + "#" + st.r, pos: x._v, mv: 0, bm: 0, last: 0, from: x._v, w: x.w || 0, t: i });
      v = x._v;
      if (v > a.pos) { a.from = a.pos; a.last = v - a.pos; a.mv++; } else if (v < a.pos || (x.w || 0) > a.w) { a.from = a.pos; a.last = -1; a.bm++; }
      a.w = x.w || 0; a.pos = v; a.name = String(x.n).replace(/\s*\(تجريبي\)/, ""); a.color = hex(x.c); a.me = x.me; cars.push(a);
    }
    if (k !== "race") cars.sort(function (p, q) { return (q.me ? 1 : 0) - (p.me ? 1 : 0); });
    var me = ""; for (i = 0; i < cars.length; i++) if (cars[i].me) me = cars[i].id;
    var t0 = Date.now();
    try { window.QSCENE(k, c, w, h, { cars: cars, uid: me, fin: !!win, win: win }); } catch (e) { if (window.console) console.warn("quick", k, e); slow[k] = 1; return simple(); }
    /* جهاز ضعيف: إذا طال رسم الإطار يعود العرض البسيط */
    cost.push(Date.now() - t0); if (cost.length >= 40) { cost.sort(function (p, q) { return p - q; }); if (cost[20] > (window.RC_SLOW || 90)) slow[k] = 1; cost = []; }
  };

  /* قسم مستقل في قائمة المعلم */
  var games = document.getElementById("games");
  function section() {
    if (games.querySelector(".gquick")) return;
    var first = games.querySelector('[data-g="q_race"]'); if (!first) return;
    var h = document.createElement("h3"); h.className = "gquick"; h.style.cssText = "grid-column:1/-1;width:100%;margin:12px 0 0"; h.textContent = "⚡ سباقات سريعة وبسيطة";
    games.appendChild(h);
    ids.forEach(function (k) { var e = games.querySelector('[data-g="q_' + k + '"]'); if (e) games.appendChild(e.parentNode); });
  }
  if (games) { section(); new MutationObserver(section).observe(games, { childList: true }); }
})();
