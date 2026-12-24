/* تحدي سلم الثعبان 3D: كل طالب بإيقاعه. الإجابة الصحيحة تعطيه رمية نرد، والسلم يرفعه والثعبان ينزله. المشهد 3D في snl3d-game.js */
(function () {
  if (!window.PG || !PG.define) return;
  var UP = { 4: 25, 13: 46, 33: 52, 42: 63, 50: 69, 62: 81, 74: 92 }, DOWN = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 }, COL = KO.AVC, esc = KO.esc;
  window.SNL_MAP = { UP: UP, DOWN: DOWN };
  function land(n) { n = Math.min(100, n); return UP[n] || DOWN[n] || n; }
  function xy(n) { var i = n - 1, r = Math.floor(i / 10), c = r % 2 ? 9 - i % 10 : i % 10; return [c + 0.5, 9.5 - r]; }
  /* النرد يميل قليلًا لمصلحة المتأخر حتى يصل الجميع في زمن الحصة */
  function dice(pos, k) { var exp = Math.min(100, 100 * k / 9), help = Math.min(1, Math.max(0.3, 0.3 + (exp - pos) / 15)), d = 1 + Math.floor(Math.random() * 6), m, x; if (Math.random() < help) { m = 1; for (x = 2; x <= 6; x++) if (land(pos + x) >= land(pos + m)) m = x; d = m; } return d; }
  var FC = ["#ff6b5e", "#ffb02e", "#ffd93d", "#57c84d", "#3da9fc", "#9b6dff"];
  function board(c, X, Y, k) {
    var n, p, q, i, t, a, L, dx, dy;
    for (n = 1; n <= 100; n++) { p = xy(n); c.fillStyle = FC[(n + Math.floor((n - 1) / 10)) % 6]; c.fillRect(X + (p[0] - 0.5) * k + 1, Y + (p[1] - 0.5) * k + 1, k - 2, k - 2); if (k > 16) { c.fillStyle = "#fff"; c.font = "bold " + Math.round(k * 0.32) + "px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(n, X + (p[0] - 0.24) * k, Y + (p[1] - 0.28) * k); } }
    c.lineCap = "round";
    for (a in UP) {
      p = xy(+a); q = xy(UP[a]); dx = q[0] - p[0]; dy = q[1] - p[1]; L = Math.sqrt(dx * dx + dy * dy); c.strokeStyle = "#7a4a21"; c.lineWidth = Math.max(2, k * 0.09);
      for (i = -1; i <= 1; i += 2) { c.beginPath(); c.moveTo(X + (p[0] - dy / L * 0.2 * i) * k, Y + (p[1] + dx / L * 0.2 * i) * k); c.lineTo(X + (q[0] - dy / L * 0.2 * i) * k, Y + (q[1] + dx / L * 0.2 * i) * k); c.stroke(); }
      for (t = 0.4; t < L; t += 0.45) { c.beginPath(); c.moveTo(X + (p[0] + dx * t / L - dy / L * 0.2) * k, Y + (p[1] + dy * t / L + dx / L * 0.2) * k); c.lineTo(X + (p[0] + dx * t / L + dy / L * 0.2) * k, Y + (p[1] + dy * t / L - dx / L * 0.2) * k); c.stroke(); }
    }
    n = 0;
    for (a in DOWN) {
      p = xy(+a); q = xy(DOWN[a]); dx = q[0] - p[0]; dy = q[1] - p[1]; L = Math.sqrt(dx * dx + dy * dy); c.strokeStyle = ["#1f8a3a", "#c2255c", "#6b2f8a", "#c8641a"][n++ % 4]; c.lineWidth = k * 0.22; c.beginPath();
      for (i = 0; i <= 20; i++) { t = i / 20; var w = Math.sin(t * Math.PI * 3) * 0.35; c[i ? "lineTo" : "moveTo"](X + (p[0] + dx * t - dy / L * w) * k, Y + (p[1] + dy * t + dx / L * w) * k); }
      c.stroke(); PG.disc(c, X + p[0] * k, Y + p[1] * k, k * 0.24, c.strokeStyle); PG.disc(c, X + (p[0] - 0.08) * k, Y + p[1] * k, k * 0.05, "#fff"); PG.disc(c, X + (p[0] + 0.08) * k, Y + p[1] * k, k * 0.05, "#fff");
    }
  }
  function path(p) { var a = [], i, to = Math.min(100, p[6] + p[7]); for (i = p[6]; i <= to; i++) a.push(i); if (land(to) !== to) a.push(land(to)); return a; }
  function arena(c, w, h, s, me, dt) {
    var k = Math.min(w, h) / 10.3, X = (w - 10 * k) / 2, Y = (h - 10 * k) / 2, A = this.A || (this.A = {}), i, p, a, u, q, r, big = s.P.length <= 16;
    if (this.Ar !== s.r) { this.Ar = s.r; A = this.A = {}; }
    c.fillStyle = "#14532d"; c.fillRect(0, 0, w, h); board(c, X, Y, k);
    for (i = 0; i < s.P.length; i++) {
      p = s.P[i]; a = A[i]; if (!a) a = A[i] = { mv: p[5], pt: [p[1]], u: 0 };
      if (p[5] !== a.mv) { a.mv = p[5]; a.pt = path(p); a.u = 0; }
      if (a.pt.length > 1) { a.u += dt / 0.25; if (a.u >= 1) { a.u = 0; a.pt.shift(); } } else if (a.pt[0] !== p[1]) a.pt = [p[1]];
      r = xy(a.pt[0]); q = a.pt.length > 1 ? xy(a.pt[1]) : r; u = a.pt.length > 1 ? a.u : 0;
      var x = X + (r[0] + (q[0] - r[0]) * u + (i % 3 - 1) * 0.2) * k, y = Y + (r[1] + (q[1] - r[1]) * u + (Math.floor(i / 3) % 3 - 1) * 0.18) * k;
      if (i === me) PG.disc(c, x, y, k * 0.36, "#ffd23f"); PG.disc(c, x, y, k * 0.27, "#fff"); PG.disc(c, x, y, k * 0.22, COL[i % COL.length]);
      if (i === me || big) PG.label(c, i === me ? "أنت" : String(p[0]).slice(0, 9), x, y - k * 0.5, PG.clamp(k * 0.32, 10, 15), i === me ? "#ffd23f" : "#fff");
    }
  }
  function cube(c, x, y, r, v) { c.save(); c.translate(x, y); c.rotate(Math.sin(PG.now() / 200) * 0.15); c.fillStyle = "#fff"; c.strokeStyle = "#ffd23f"; c.lineWidth = 5; c.beginPath(); c.rect(-r, -r, 2 * r, 2 * r); c.fill(); c.stroke(); var D = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v], i; for (i = 0; i < D.length; i++) PG.disc(c, (D[i] % 3 - 1) * r * 0.55, (Math.floor(D[i] / 3) - 1) * r * 0.55, r * 0.17, "#e53935"); c.restore(); }

  PG.define({
    id: "snl", name: "تحدي سلم الثعبان 3D", short: "السلم والثعبان", icon: "🎲", gl: "SNL_3D", gv: "SNL_G", minPlay: 6, img: "lab/thumb/snl.jpg",
    ask: "أجب لترمي النرد", teach: "كل إجابة صحيحة رمية نرد: السلم يرفع، والثعبان يُنزل. أول من يصل المربع 100 يفوز",
    intro: "كل إجابة صحيحة ترمي بها النرد وتتقدم.<br>🪜 السلم يرفعك، و🐍 الثعبان يُنزلك، والخطأ يوقفك 3 ثوانٍ.<br>أول من يصل المربع 100 يفوز.",
    noJoy: 1, btn: [["r", "🎲<br>ارمِ", "#e53935"]], keys: { 32: "r", 13: "r" },
    newPlay: function () { return { tap: 0 }; },
    stepPlay: function (G, inp, dt, sf) { if (G.t > 0.35 && (inp.b.r || inp.on)) { G.tap = 1; G.done = 1; sf("pick"); } },
    result: function () { return [1, {}]; }, arena: arena,
    drawPlay: function (c, w, h, G, s, me) { this.pv = this.pv || {}; arena.call(this.pv, c, w, h * 0.72, s, me, 0.03); c.fillStyle = "#0b1330"; c.fillRect(0, h * 0.72, w, h * 0.28); cube(c, w / 2, h * 0.86, 44, 1 + Math.floor(PG.now() / 110) % 6); },
    hud: function (G) { return ["🎲 رميتك", "", G.done ? "🎲 النرد يدور…" : "✅ إجابة صحيحة! اضغط لترمي النرد"]; },
    E: {
      setup: function () { this.S.P.forEach(function (p) { p.sq = 1; p.pts = 0; p.mv = 0; p.from = 1; p.d = 0; p.fin = 0; p.pw = 0; p.pb = 0; }); },
      roll: function (i, p) {
        var S = this.S, d = dice(p.sq, p.mv + 1), to = Math.min(100, p.sq + d), e = land(to);
        p.from = p.sq; p.d = d; p.mv++; p.sq = e; p.xw = 2.2 + 0.3 * d + (e !== to ? 1.2 : 0);
        if (e > to) { p.pts += 5; this.evt("u", i, e); } else if (e < to) this.evt("d", i, e);
        if (e >= 100 && !p.fin) { p.fin = ++S.fc; p.pts += [30, 20, 10][p.fin - 1] || 5; this.sfx("win"); this.say(p.n + " وصل المربع 100"); if (S.fc >= Math.min(3, S.P.length) && !S.endAt) S.endAt = S.pt + 7; }
      },
      onOk: function (i, p, fast) { p.pts += fast ? 15 : 10; if (!this.playSec() || p.bot) this.roll(i, p); return fast ? 2 : 1; },
      played: function (i, p) { this.roll(i, p); },
      /* من لم يضغط النرد يُرمى له تلقائيًا */
      give: function (p) { if (p.pw && !p.pb) { p.pb = 1; this.roll(this.S.P.indexOf(p), p); p.wait = p.xw; p.xw = 0; this.ch(true); return; } p.pw = 0; if (!p.fin) FN.Lava.prototype.give.call(this, p); },
      over: function () { return false; },
      rank: function () { var P = this.S.P, o = P.map(function (p, i) { return i; }); o.sort(function (a, b) { return (P[a].fin || 999) - (P[b].fin || 999) || P[b].sq - P[a].sq || P[b].pts - P[a].pts || a - b; }); return o; },
      winSay: function (n) { return "انتهى تحدي سلم الثعبان. ألف مبروك " + n; },
      icon: function (p) { return p.fin ? "🏁" : "🎲"; },
      rows: function () { var S = this.S; return this.rank().map(function (i) { var p = S.P[i]; return { n: p.n, st: p.q ? 3 : 0, pts: p.sq, ic: p.fin ? "🏁" : "🎲" }; }); },
      row: function (p) { return [p.n, p.sq, p.pts, this.playing(p), p.q ? 1 : 0, p.mv, p.from, p.d, p.fin]; }
    },
    V: {
      isPlay: function (p) { return p[3]; },
      idle: function () { var p = this.me(), t = "استعد… سؤالك التالي قادم"; if (p && p[8]) t = "🏁 وصلت المربع 100! المركز " + p[8]; else if (p && p[7]) { var to = Math.min(100, p[6] + p[7]); t = "🎲 " + p[7] + " — المربع " + p[1] + (UP[to] ? " 🪜 صعدت السلم!" : DOWN[to] ? " 🐍 نزلت مع الثعبان" : ""); } return '<div class="ko-ban pt-sm"><div class="ko-msg">' + t + "</div></div>"; },
      key2: function () { var p = this.me(); return p ? p[5] + "." + p[8] : ""; },
      status: function (p) { var a = 1, i, P = this.s.P; for (i = 0; i < P.length; i++) if ((P[i][8] || 999) < (p[8] || 999) || (!p[8] && !P[i][8] && P[i][1] > p[1])) a++; return "🎲 المربع " + p[1] + " من 100 • مركزك " + a; }
    }
  });
})();
