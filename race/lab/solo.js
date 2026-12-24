/* «كل طالب على جهازه»: يقود الطالب لعبته بنفسه على جهازه ويجيب أثناءها، ويرى المعلم تقدّم الجميع. (ES5 للأجهزة القديمة) */
(function () {
  "use strict";
  var L = window.LAB, esc = L.esc, COL = ["#e53935", "#1e88e5", "#43a047", "#8e24aa", "#fb8c00", "#00a5a5", "#d81b60", "#5e35b1", "#7cb342", "#f4b400"];
  function strip(t) { return String(t).replace(/§\d+§/g, ""); }
  function sorted(p) { return p.slice().sort(function (a, b) { return (a[2] || 999) - (b[2] || 999) || b[1] - a[1]; }); }
  /* صف اللاعب في اللقطة: [الاسم، النقاط، ترتيب الوصول، البلاطات، موقوف، رمز الموضع، المسافة، الجانب] */

  /* ===== المعلم ===== */
  L.soloHost = function (c) {
    var info = c.info, skin = c.g, bridge = skin === "bridge", dur = info.dur || c.min * 60, go = Date.now() + 5000, ph = "run", rows = {}, ack = {}, fins = 0, born = Date.now(), timer = 0, botT = 0, n = 0, over = 0;
    var P = {}, game = { status: bridge ? "bridge" : "truck", type: bridge ? "bridge" : "truck", skin: skin, gid: 1, go: go, questions: c.qs };
    function add(name) { if (!rows[name]) { rows[name] = { n: name, v: 0, f: 0, b: 0, k: 0, ok: 0, no: 0, g: 0, d: 0, x: 0 }; P[name] = { id: name, name: name, t: n, color: COL[n++ % COL.length], sc: 0 }; } return rows[name]; }
    c.names.forEach(add);
    function left() { return Math.max(0, dur - Math.max(0, (Date.now() - go) / 1000)); }
    function win(r) { if (!r.f) { r.f = ++fins; } }
    function set(r, v) { r.v = Math.max(r.v, Math.min(1e6, Math.max(0, Math.round(+v || 0)))); var p = P[r.n]; p.sc = r.v; p.bs = r.v; p.bb = r.b; p.blk = r.k; }
    function snap() { var a = []; for (var k in rows) { var r = rows[k]; a.push(info.kp ? [r.n, r.v, r.f, r.b, r.k, r.g, r.d, r.x] : bridge ? [r.n, r.v, r.f, r.b, r.k] : [r.n, r.v, r.f]); } return a; }
    var bar = document.createElement("div"); bar.id = "soBar"; bar.dir = "rtl";
    bar.innerHTML = '<b data-t></b><button type="button" data-e>🏁 إنهاء الآن</button><button type="button" data-m>🔇 كتم المشهد</button><button type="button" data-x>✖ إغلاق</button>'; document.body.appendChild(bar);
    var $ = function (s) { return bar.querySelector(s); }, xt = 0, mute = false;
    $("[data-e]").onclick = function () { end(); };
    $("[data-m]").onclick = function () { mute = !mute; window.LABSOLO.mute(mute); this.textContent = mute ? "🔊 تشغيل صوت المشهد" : "🔇 كتم المشهد"; };
    $("[data-x]").onclick = function () { var b = this; if (ph === "run" && Date.now() - xt > 5000) { xt = Date.now(); b.textContent = "اضغط مرة أخرى للتأكيد"; setTimeout(function () { b.textContent = ph === "run" ? "✖ إغلاق" : "📋 النتائج"; }, 4000); return; } c.exit(); };
    function end() {
      if (ph !== "run") return; ph = "end"; over = Date.now();
      var s = sorted(snap()); game.status = "finished"; game.winner = s[0] && (s[0][1] || s[0][2]) ? s[0][0] : "لا يوجد فائز";
      $("[data-e]").hidden = true; $("[data-x]").textContent = "📋 النتائج"; $("[data-t]").textContent = "🏁 انتهت اللعبة";
      if (bridge) window.LABSOLO.finish();
      else {
        var d = document.createElement("div"); d.id = "soWin"; d.dir = "rtl";
        d.innerHTML = "<h2>🏆 " + esc(game.winner) + "</h2>" + s.slice(0, 5).map(function (x, i) { return "<div><span>" + (["🥇", "🥈", "🥉"][i] || i + 1 + ".") + " " + esc(x[0]) + (x[2] ? " 🏁" : "") + "</span><b>" + x[1] + "</b></div>"; }).join(""); document.body.appendChild(d);
      }
      c.done(s.map(function (x) { var r = rows[x[0]]; return { n: r.n, p: r.v, ok: r.ok, no: r.no, t: r.f ? "وصل " + r.f : "" }; }));
    }
    timer = setInterval(function () {
      if (ph !== "run") return;
      var l = left(), w = (go - Date.now()) / 1000; $("[data-t]").textContent = w > 0 ? "استعدوا… " + Math.ceil(w) : "⏱️ " + Math.floor(l / 60) + ":" + ("0" + Math.floor(l % 60)).slice(-2);
      /* الطلاب التجريبيون */
      if (w <= 0 && Date.now() - botT > 3000) { botT = Date.now(); for (var k in rows) if (c.bot(k) && !rows[k].f && Math.random() < 0.7) { var r = rows[k], ok = Math.random() < 0.72; if (ok) { r.ok++; r.b = Math.min(18, r.b + 2 + (Math.random() < 0.4 ? 1 : 0)); r.k = 0; set(r, r.v + (info.sp || 80) * (0.7 + Math.random() * 0.6)); if (info.kp) { r.g = info.kp; r.d += 40 + Math.random() * 30; r.x = Math.random() * 4 - 2; } } else { r.no++; r.k = 1; set(r, r.v); } if ((info.sf && r.ok >= info.sf) || (bridge && r.b >= 18) || (info.goal && r.v >= info.goal)) win(r); } }
      var all = true, any = false; for (var j in rows) if (!c.off(j)) { any = true; if (!rows[j].f) all = false; }
      if (l <= 0 || (any && all) || (bridge && fins && Object.keys(rows).length > 1)) { if (!over) over = Date.now(); if (Date.now() - over > (l <= 0 ? 2500 : 1500)) end(); }
    }, 300);
    return {
      open: function () { return window.LABSOLO.open({ host: 1, game: game, players: P }); },
      join: add, top: function () { return sorted(snap()); },
      vote: function (name, k, qid) {
        var r = rows[name]; if (!r) return;
        if (qid === "sg") { ack[name] = 1; return; }
        if (qid === "sn") { ack[name] = 0; return; }
        if (ph !== "run") { if (Date.now() - over > 2500) return; }
        var a = qid.split("|");
        if (a[0] === "so") { r.ok = Math.max(r.ok, +a[2] || 0); r.no = Math.max(r.no, +a[3] || 0); if (bridge) { r.b = Math.min(18, Math.max(r.b, +a[4] || 0)); r.k = +a[5] ? 1 : 0; } else if (info.kp) { r.g = a[4] === "k" ? "k" : "r"; r.d = +a[5] || 0; r.x = +a[6] || 0; } set(r, a[1]); if (info.goal && r.v >= info.goal) win(r); }
        if (a[0] === "sf") { set(r, a[1]); if (bridge) { r.b = 18; set(r, a[1]); } win(r); }
      },
      snap: function () { return { ph: ph, p: snap() }; },
      pub: function () {
        var need = false, l = left(), w = (go - Date.now()) / 1000; for (var k in rows) if (!ack[k] && !c.bot(k)) need = true;
        var o = { ph: ph, l: Math.ceil(l / 5) * 5, r: born }; if (w > 0) o.w = Math.ceil(w); if (need && ph === "run") o.q = c.qs.slice(0, skin === "capsule" ? 12 : 40); return o;
      },
      close: function () { clearInterval(timer); window.LABSOLO.close(); [bar, document.getElementById("soWin")].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); }); }
    };
  };

  /* ===== الطالب ===== */
  L.soloView = function (g, name, send, simple) {
    var info = L.games[g], ui = L.askUI(name, function (id, k) { reply(k); }, true, info), qs = null, on = false, r = 0, ok = 0, no = 0, v = 0, fin = 0, end = 0, tile = 0, blk = 0, kp = ["", 0, 0], tm = 0, qi = 0, cur = null, wait = 0, box = null, P = {}, mt = "", closed = false, game = null, base = 0, asked = 0;
    ui.el.classList.add("so");
    /* يحفظ التقدّم إذا بدّل الطالب بين العرضين أو تحوّل جهازه للعرض البسيط أثناء اللعب */
    function push() { L.soKeep = { g: g, r: r, v: v, ok: ok, no: no, tile: tile, blk: blk, fin: fin }; send(g === "bridge" ? ["so", v, ok, no, tile, blk].join("|") : ["so", v, ok, no].concat(info.kp ? kp : []).join("|"), 0); }
    function done() { if (fin) return; fin = 1; push(); send("sf|" + v, 0); }
    function muted() { try { return parent.Store.get("rc_mute") === "1"; } catch (e) { return false; } }
    function img(q) { var m = /§(\d+)§/.exec(q); return m && box ? box[+m[1]] : ""; }
    /* العرض البسيط: الأسئلة نفسها بلا رسوم */
    function ask() { if (closed || !on || !simple || fin) return; if (qi % qs.length === 0) qs = qs.slice().sort(function () { return Math.random() - 0.5; }); var q = qs[qi++ % qs.length], o = q.slice(1, 5).sort(function () { return Math.random() - 0.5; }); cur = { id: "s" + qi, q: strip(q[0]).trim() || "انظر إلى الصورة", img: img(q[0]), o: o, ph: 0, t: 60, a: o.indexOf(q[1]), t0: L.now() }; ui.show(cur, null); }
    function reply(k) {
      if (!cur || cur.ph) return; var good = k === cur.a, s = (L.now() - cur.t0) / 1000, fast = s < 5;
      if (good) { ok++; v += Math.round((info.sp || 80) * (fast ? 1.25 : 1)); tile = Math.min(18, tile + (fast ? 3 : 2)); blk = 0; } else { no++; blk = 1; }
      setTimeout(function () { if (closed || !cur) return; var c = {}; for (var x in cur) c[x] = cur[x]; c.ph = 1; c.ok = cur.a; cur = c; ui.show(c, null); push(); if ((info.sf && ok >= info.sf) || (g === "capsule" && ok >= qs.length) || (g === "bridge" && tile >= 18) || (info.goal && v >= info.goal)) { done(); setTimeout(function () { cur = null; if (!closed) ui.show({ id: "f", note: "🏁 وصلت! انتظر بقية زملائك" }, null); }, 1500); } else setTimeout(ask, good ? 1400 : 3000); }, 380);
    }
    function start(o) {
      on = true; end = 0; send("sg", 0); var w = Math.max(0, +o.w || 0) * 1000;
      if (fin) { ui.show({ id: "f", note: "🏁 وصلت! انتظر بقية زملائك" }, null); return; }
      if (simple) { ui.show(0, null); setTimeout(ask, w); return; }
      ui.el.style.display = "none"; document.body.classList.add("solo");
      P[name] = P[name] || { id: name, name: name, t: 0, color: COL[0] }; P[name].bb = tile; P[name].bs = v; P[name].blk = blk;
      game = { status: g === "bridge" ? "bridge" : "truck", type: g === "bridge" ? "bridge" : "truck", skin: g, gid: 1, go: Date.now() + w, questions: qs, voice: "on" };
      var yes = window.LABSOLO.open({ game: game, players: P, uid: name, hooks: {
        send: function (m) { if (m.t === "kp") kp = [m.g, m.d, m.x]; else if (m.t === "br") { tile = m.b; blk = m.k; v = m.s; } else v = Math.max(v, base + Math.round(+m.v || 0)); push(); if (m.fin || (info.goal && v >= info.goal) || (g === "capsule" && ok >= qs.length)) done(); },
        mark: function (y) { if (y) ok++; else no++; }
      } });
      if (!yes) throw new Error("لم تفتح اللعبة");
      if (w > 0) { var c = document.createElement("div"); c.id = "soCd"; document.body.appendChild(c); var f = function () { var l = Math.ceil((game.go - Date.now()) / 1000); if (closed || !game || l <= 0) { if (c.parentNode) c.parentNode.removeChild(c); return; } c.textContent = l; setTimeout(f, 200); }; f(); }
      window.LABSOLO.mute(muted());
      tm = setInterval(function () { var m = muted(); if (m !== mt) { mt = m; window.LABSOLO.mute(m); } }, 1000);
    }
    function stop() { clearInterval(tm); if (!simple && window.LABSOLO) window.LABSOLO.close(); window.stopSay(); document.body.classList.remove("solo"); ui.el.style.display = ""; }
    return {
      apply: function (a, c, me, imgs) {
        if (!a || !c) return;
        if (imgs) { box = imgs; if (!simple) L.askImages(imgs); }
        if (c.r !== r) { if (on) stop(); on = false; r = c.r; ok = no = v = fin = tile = blk = qi = 0; cur = null; end = 0; var o = L.soKeep; if (o && o.g === g && o.r === r) { v = o.v; ok = o.ok; no = o.no; tile = o.tile; blk = o.blk; fin = o.fin; } base = g === "bridge" ? 0 : v; }
        if (c.q && !qs) qs = c.q;
        a.p.forEach(function (x, i) { var p = P[x[0]] || (P[x[0]] = { id: x[0], name: x[0], t: i, color: COL[i % COL.length] }); p.t = i; p.color = COL[i % COL.length]; if (x[0] === name && on) return; p.sc = x[1]; p.bs = x[1]; p.bb = x[3] || 0; p.blk = x[4] || 0; });
        if (info.kp && !simple) { var k = {}; a.p.forEach(function (x) { if (x[5]) k[x[0]] = [x[5], x[6], x[7]]; }); if (on) window.LABSOLO.pos(k); }
        ui.rank(sorted(a.p).map(function (x) { return [x[0], x[1]]; }));
        if (c.ph === "end") { if (!end) { end = 1; if (on) stop(); on = false; cur = null; ui.show({ fin: 1, top: sorted(a.p).map(function (x) { return [x[0], x[1]]; }) }, null); } return; }
        if (!on && !end && qs) start(c); else if (!qs) { ui.show(0, null); if (L.now() - asked > 3000) { asked = L.now(); send("sn", 0); } }
      },
      close: function () { closed = true; stop(); ui.close(); var c = document.getElementById("soCd"); if (c) c.parentNode.removeChild(c); }
    };
  };
})();
