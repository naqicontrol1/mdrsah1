/* النجاة على البلاط السداسي 3D: المحرك ومرحلة اللعب والعرض ثنائي الأبعاد. المشهد 3D في pg3d-game.js */
(function () {
  if (!window.PG || !PG.define) return;
  var COL = KO.AVC, clamp = PG.clamp, disc = PG.disc, SQ = Math.sqrt(3), R = 1.15, N = 5, T = [], KEY = {}, q, r;
  for (r = -N; r <= N; r++) for (q = -N; q <= N; q++) if (Math.abs(q + r) <= N) { KEY[q + "," + r] = T.length; T.push([SQ * R * (q + r / 2), 1.5 * R * r]); }
  /* أي بلاطة تحت النقطة؟ */
  function at(x, z) {
    var fr = z / (1.5 * R), fq = x / (SQ * R) - fr / 2, fs = -fq - fr, a = Math.round(fq), b = Math.round(fr), c = Math.round(fs), da = Math.abs(a - fq), db = Math.abs(b - fr), dc = Math.abs(c - fs), i;
    if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
    i = KEY[a + "," + b]; return i == null ? -1 : i;
  }
  /* موضع ثابت لكل لاعب على طبقته */
  function home(i, n) { var a = i * 2.399963, d = 1.2 + 6.6 * Math.sqrt((i + 0.5) / Math.max(n, 6)); return [Math.cos(a) * d, Math.sin(a) * d]; }
  window.FL_MAP = { T: T, R: R, N: N, home: home, LC: ["#22c1c3", "#8b5cf6", "#f59e0b"] };
  var NM = ["العليا", "الوسطى", "السفلى"], LC = window.FL_MAP.LC;

  function newPlay(s, me) {
    var p = s.P[me], G = { x: 0, z: 0, dx: 0, dz: 1, mv: 0, t: 0, lv: p[1], got: 0, y: 0, vy: 0, fell: 0, tile: [], st: [], bots: [], fx: [], nf: 1.5 }, i, a;
    for (i = 0; i < T.length; i++) G.tile.push(0);
    for (i = 0; i < s.P.length && G.bots.length < 3; i++) if (i !== me && s.P[i][1] === p[1]) { a = G.bots.length * 2.1 + 1; G.bots.push({ i: i, x: Math.cos(a) * 5, z: Math.sin(a) * 5, dx: 0, dz: 1, mv: 1, y: 0, vy: 0, w: 0, a: a }); }
    for (i = 0; i < 4; i++) star(G);
    return G;
  }
  function star(G) { for (var n = 0; n < 40; n++) { var i = Math.floor(Math.random() * T.length); if (!G.tile[i] && Math.abs(T[i][0] - G.x) + Math.abs(T[i][1] - G.z) > 2.5) { G.st.push({ i: i, x: T[i][0], z: T[i][1] }); return; } } }
  function drop(o, dt) { o.vy -= 22 * dt; o.y += o.vy * dt; o.x += o.dx * 2 * dt; o.z += o.dz * 2 * dt; }
  function walk(G, o, x, z, sp, dt) {
    var l = Math.sqrt(x * x + z * z), i;
    o.mv = l > 0.15 ? 1 : 0;
    if (o.mv) { o.dx = x / l; o.dz = z / l; o.x += o.dx * sp * Math.min(1, l) * dt; o.z += o.dz * sp * Math.min(1, l) * dt; }
    i = at(o.x, o.z);
    if (i < 0 || G.tile[i] < 0) { o.vy = -0.1; return -1; }
    if (!G.tile[i] && G.t > 0.8) G.tile[i] = 0.8;
    return i;
  }
  function stepPlay(G, inp, dt, sf) {
    var i, b, ang, best, k, d, n;
    for (i = 0; i < G.tile.length; i++) if (G.tile[i] > 0) { G.tile[i] -= dt; if (G.tile[i] <= 0) G.tile[i] = -1; }
    /* تتساقط بلاطات عشوائية أسرع كلما مرّ الوقت */
    if ((G.nf -= dt) <= 0) { G.nf = Math.max(0.18, 0.7 - G.t * 0.03); i = Math.floor(Math.random() * T.length); if (!G.tile[i]) G.tile[i] = 1.1; }
    for (i = G.st.length - 1; i >= 0; i--) {
      k = G.st[i];
      if (G.tile[k.i] < 0) { G.st.splice(i, 1); star(G); }
      else if (!G.fell && Math.abs(k.x - G.x) < 0.95 && Math.abs(k.z - G.z) < 0.95) { G.st.splice(i, 1); G.got = Math.min(5, G.got + 1); G.fx.push({ x: G.x, z: G.z, t: 0, e: "+2" }); sf("pop"); star(G); }
    }
    for (i = 0; i < G.bots.length; i++) {
      b = G.bots[i]; if (b.vy) { if (b.y > -20) drop(b, dt); continue; }
      if ((b.w -= dt) <= 0) {
        b.w = 0.25; best = -9;
        for (n = 0; n < 8; n++) { ang = b.a + (n - 3.5) * 0.7; k = at(b.x + Math.cos(ang) * 2, b.z + Math.sin(ang) * 2); d = (k < 0 || G.tile[k] < 0 ? -5 : G.tile[k] > 0 ? -1 : 1) + Math.random() - Math.abs(n - 3.5) * 0.1; if (d > best) { best = d; q = ang; } }
        b.a = q;
      }
      walk(G, b, Math.cos(b.a), Math.sin(b.a), 3.4, dt);
    }
    for (i = G.fx.length - 1; i >= 0; i--) if ((G.fx[i].t += dt) > 0.8) G.fx.splice(i, 1);
    if (G.fell) { drop(G, dt); if (G.y < -9) G.done = 1; return; }
    if (walk(G, G, inp.x, inp.z, 5, dt) < 0) { G.fell = 1; sf("wrong"); try { navigator.vibrate && navigator.vibrate(80); } catch (e) {} }
  }
  function man(c, x, y, r, i, name, me) {
    if (me) disc(c, x, y, r + 3, "#ffd23f");
    disc(c, x, y, r, COL[i % COL.length]); disc(c, x, y - r * 0.15, r * 0.55, "#f6c9a0");
    if (name) PG.label(c, name, x, y - r - 9, clamp(r * 1.1, 11, 15), me ? "#ffd23f" : "#fff");
  }
  function sky(c, w, h) { var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1b1147"); g.addColorStop(0.75, "#3b2a8c"); g.addColorStop(1, "#0ea5e9"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  function drawPlay(c, w, h, G, s, me) {
    var k = Math.min(w / 17, h / 19), X = function (x) { return w / 2 + (x - clamp(G.x, -4, 4)) * k; }, Y = function (z) { return h / 2 + (z - clamp(G.z, -4, 4)) * k; }, i, o;
    sky(c, w, h);
    for (i = 0; i < T.length; i++) {
      if (G.tile[i] < 0) continue;
      o = G.tile[i] > 0 ? Math.sin(G.t * 50) * 2 : 0;
      PG.hexPath(c, X(T[i][0]) + o, Y(T[i][1]), R * k * 0.95); c.fillStyle = G.tile[i] > 0 ? "#ff5d5d" : LC[G.lv]; c.fill();
    }
    for (i = 0; i < G.st.length; i++) PG.label(c, "⭐", X(G.st[i].x), Y(G.st[i].z), k);
    for (i = 0; i < G.bots.length; i++) if (!G.bots[i].vy) man(c, X(G.bots[i].x), Y(G.bots[i].z), k * 0.55, G.bots[i].i, String(s.P[G.bots[i].i][0]).slice(0, 9));
    man(c, X(G.x), Y(G.z), Math.max(2, k * 0.6 * (1 + G.y / 9)), me, "أنت", 1);
    for (i = 0; i < G.fx.length; i++) PG.label(c, G.fx[i].e, X(G.fx[i].x), Y(G.fx[i].z) - 20 - G.fx[i].t * 40, k * 0.8);
  }
  function arena(c, w, h, s, me, dt) {
    var L, i, p, o, rx = w * 0.43, ry = Math.min(h * 0.11, w * 0.16), y, big = s.P.length <= 24, dv = this.disp2 || (this.disp2 = []);
    sky(c, w, h); c.fillStyle = "#0284c7"; c.fillRect(0, h * 0.86, w, h);
    for (L = 2; L >= 0; L--) {
      y = h * (0.2 + L * 0.25); c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse ? c.ellipse(w / 2, y + 12, rx, ry, 0, 0, 6.3) : c.rect(w / 2 - rx, y - ry / 2, 2 * rx, ry); c.fill();
      c.fillStyle = LC[L]; c.beginPath(); c.ellipse ? c.ellipse(w / 2, y, rx, ry, 0, 0, 6.3) : c.rect(w / 2 - rx, y - ry / 2, 2 * rx, ry); c.fill();
    }
    for (i = 0; i < s.P.length; i++) {
      p = s.P[i]; o = home(i, s.P.length); dv[i] = dv[i] == null ? p[1] : dv[i] + (p[1] - dv[i]) * Math.min(1, dt * 4);
      man(c, w / 2 + o[0] / 9 * rx, h * (0.2 + dv[i] * 0.25 - (p[1] === 3 ? 0.03 : 0)) + o[1] / 9 * ry - 8, clamp(w * 0.022, 7, 14), i, i === me ? "أنت" : big ? String(p[0]).slice(0, 9) : "", i === me);
    }
  }

  PG.define({
    id: "fall", name: "النجاة على البلاط السداسي 3D", short: "النجاة", icon: "🔷", gl: "FL_3D", gv: "FL_G", minPlay: 8, img: "lab/thumb/fall.jpg",
    ask: "أجب لتبقى على البلاط", teach: "ثلاث طبقات فوق الماء: الخطأ يُسقط الطالب طبقة، والنجاة في اللعب ترفعه",
    intro: "تبدأ على الطبقة العليا. الخطأ يُسقطك طبقة، وبعد السفلى الماء.<br>الصحيح نقاط ثم تلعب بنفسك: اركض فالبلاط يتساقط تحتك، واجمع النجوم.<br>من ينجو حتى نهاية الوقت يصعد طبقة. الأكثر نقاطًا يفوز.",
    newPlay: newPlay, stepPlay: stepPlay, drawPlay: drawPlay, arena: arena,
    result: function (G) { return [G.got, { sv: G.fell ? 0 : 1 }]; },
    hud: function (G, left) {
      return ["🔷 الطبقة " + NM[G.lv], "⭐ " + G.got, G.done || G.fell ? (G.fell ? "💦 سقطت! نجومك محفوظة" : "🎉 نجوت! +5" + (G.lv ? " وصعدت طبقة" : "")) : G.t < 1.2 ? "✅ إجابة صحيحة! العب الآن" : G.t < 4 ? "اسحب بإصبعك واركض، فالبلاط يتساقط!" : left < 4 ? "اصمد!" : ""];
    },
    E: {
      setup: function () { this.S.P.forEach(function (p) { p.lv = 0; p.pts = 0; p.pw = 0; p.pb = 0; }); },
      canPlay: function (p) { return p.lv < 3; },
      onOk: function (i, p, fast) {
        if (p.lv === 3) { p.lv = 2; p.pts += 5; this.evt("u", i, 2); return "r"; }
        p.pts += fast ? 15 : 10;
        if (!this.playSec() || p.bot) { p.pts += Math.floor(Math.random() * 4) * 2; if (p.lv && Math.random() < 0.5) p.lv--; }
        return fast ? 2 : 1;
      },
      onBad: function (i, p) { if (p.lv < 3) { p.lv++; this.evt("d", i, p.lv); if (p.lv === 3) { this.sfx("boom"); this.say(p.n + " سقط في الماء"); } } },
      played: function (i, p, o, m) { p.pts += clamp(o, 0, 5) * 2; if (+m.sv) { p.pts += 5; if (p.lv > 0 && p.lv < 3) p.lv--; } },
      winSay: function (n) { return "انتهت لعبة النجاة. ألف مبروك " + n; },
      icon: function (p) { return p.lv === 3 ? "💦" : ["🟦", "🟪", "🟧"][p.lv]; },
      row: function (p) { return [p.n, p.lv, p.pts, this.playing(p), p.q ? 1 : 0]; }
    },
    V: {
      isPlay: function (p) { return p[3]; },
      okHtml: function (res) { return res[2] === "r" ? '<div class="ko-rbn ko-big">🛟 خرجت من الماء! +5</div>' : '<div class="ko-rbn ko-big">' + (res[2] > 1 ? "⚡ إجابة سريعة +15" : "✅ إجابة صحيحة +10") + "</div>"; },
      badHtml: function () { var p = this.me(); return '<div class="ko-rbn">' + (p && p[1] === 3 ? "💦 أنت في الماء. إجابة صحيحة تُخرجك" : "إجابة خاطئة: سقطت طبقة") + '</div><p>تابع بعد <b data-cd>3</b></p>'; },
      ask: function () { var p = this.me(); return p && p[1] === 3 ? "🛟 أجب صحيحًا لتخرج من الماء" : "أجب لتبقى على البلاط"; },
      status: function (p) { var a = 1, i; for (i = 0; i < this.s.P.length; i++) if (this.s.P[i][2] > p[2]) a++; return (p[1] === 3 ? "💦 في الماء" : "🔷 الطبقة " + NM[p[1]]) + " • " + p[2] + " نقطة • مركزك " + a; }
    }
  });
})();
