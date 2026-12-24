/* ملعب السيارات 3D: كرة قدم بالسيارات بين فريقين. الإجابة الصحيحة تعطي الطالب ثواني يقود فيها سيارته على جهازه ويسجل لفريقه.
   المشهد الأصلي 3D في rlg3d-game.js، وهنا المحرك والعرض ثنائي الأبعاد. */
(function () {
  if (!window.PG || !PG.define) return;
  var clamp = PG.clamp, disc = PG.disc, esc = KO.esc, TC = ["#ff8a1f", "#3d8bff"], TN = ["البرتقالي", "الأزرق"], TI = ["🟠", "🔵"], HW = 42, GZ = 65, GX = 13, BR = 3;
  /* مساعدة التصويب: تميل الكرة بعد لمسة الطالب نحو الزاوية البعيدة عن الحارس. d المسافة إلى خط المرمى */
  function aim(x, d, vx, vz, kx) {
    var sp = Math.max(36, Math.sqrt(vx * vx + vz * vz)), tx = (Math.abs(kx) < 2 ? x > 0 : kx < 0) ? 9.8 : -9.8, l = Math.sqrt((tx - x) * (tx - x) + (d + 1) * (d + 1)), k = vz > 0 ? 0.6 + Math.random() * 0.32 : 0.4, ax = vx / sp * (1 - k) + (tx - x) / l * k, az = vz / sp * (1 - k) + (d + 1) / l * k, m = Math.sqrt(ax * ax + az * az) || 1;
    return [ax / m * sp, az / m * sp];
  }
  window.RLG_AIM = aim;
  function place(G) { G.x = 0; G.z = 6; G.vx = G.vz = 0; G.yaw = 0; G.b = { x: Math.random() * 16 - 8, z: 28, vx: 0, vz: 0 }; G.gt = 0; G.kt = 0; }
  function newPlay(s, me) { var G = { tm: s.P[me][1], got: 0, boost: 60, k: { x: 0 }, inp: null, pads: [[-26, 10], [26, 10], [0, 45], [-26, 45], [26, 45]], pt: [0, 0, 0, 0, 0], kx: 0 }; place(G); return G; }
  /* محاكاة العرض البسيط: الملعب من أعلى، والهجوم دائمًا إلى الأعلى */
  function stepPlay(G, inp, dt, sf, gl) {
    G.inp = inp; if (gl) return;
    if (G.gt > 0) { if ((G.gt -= dt) <= 0) place(G); return; }
    /* كرة جديدة كل 6 ثوانٍ إن لم يسجل، حتى لا يضيع وقته خلف كرة بعيدة */
    if ((G.kt += dt) > 6) place(G);
    var l = Math.sqrt(inp.x * inp.x + inp.z * inp.z), nit = inp.b.n && G.boost > 0, sp = nit ? 52 : 34, i, d, b = G.b, nx, nz, vn;
    if (nit) G.boost = Math.max(0, G.boost - 30 * dt);
    if (l > 0.15) { G.yaw = Math.atan2(inp.x, -inp.z); G.vx += (Math.sin(G.yaw) * sp - G.vx) * Math.min(1, dt * 4); G.vz += (Math.cos(G.yaw) * sp - G.vz) * Math.min(1, dt * 4); } else { G.vx *= 1 - Math.min(1, dt * 3); G.vz *= 1 - Math.min(1, dt * 3); }
    G.x = clamp(G.x + G.vx * dt, 2 - HW, HW - 2); G.z = clamp(G.z + G.vz * dt, -30, GZ - 2);
    for (i = 0; i < 5; i++) { if (G.pt[i] > 0) G.pt[i] -= dt; else if (Math.abs(G.x - G.pads[i][0]) < 4 && Math.abs(G.z - G.pads[i][1]) < 4) { G.pt[i] = 6; G.boost = Math.min(100, G.boost + 50); sf("pop"); } }
    G.kx += clamp(clamp(b.x * 0.6, -5, 5) - G.kx, -2 * dt, 2 * dt);
    b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= 1 - 0.35 * dt; b.vz *= 1 - 0.35 * dt;
    function hit(cx, cz, vx, vz, r) { d = Math.sqrt((b.x - cx) * (b.x - cx) + (b.z - cz) * (b.z - cz)); if (d >= BR + r || d < 0.01) return; nx = (b.x - cx) / d; nz = (b.z - cz) / d; b.x = cx + nx * (BR + r); b.z = cz + nz * (BR + r); vn = (b.vx - vx) * nx + (b.vz - vz) * nz; if (vn < 0) { b.vx -= nx * vn * 1.7; b.vz -= nz * vn * 1.7; sf("pop"); if (r === 2.4) { var a = aim(b.x, GZ - b.z, b.vx, b.vz, G.kx); b.vx = a[0]; b.vz = a[1]; } } }
    hit(G.x, G.z, G.vx, G.vz, 2.4); hit(G.kx, GZ - 5, 0, 0, 2.6);
    d = Math.sqrt(b.vx * b.vx + b.vz * b.vz); if (d > 75) { b.vx *= 75 / d; b.vz *= 75 / d; }
    if (Math.abs(b.x) > HW - BR) { b.x = (b.x > 0 ? 1 : -1) * (HW - BR); b.vx *= -0.75; }
    if (b.z < -28) { b.z = -28; b.vz = Math.abs(b.vz) * 0.8; }
    if (b.z > GZ - BR) { if (Math.abs(b.x) < GX - 1.5) { if (b.z > GZ + 1) { G.got = Math.min(3, G.got + 1); G.gt = 1.3; sf("win"); } } else { b.z = GZ - BR; b.vz *= -0.75; } }
  }
  function car(c, x, y, r, yaw, col, name, me) {
    c.save(); c.translate(x, y); c.rotate(yaw); if (me) { c.fillStyle = "#ffd23f"; c.fillRect(-r * 0.72, -r * 1.2, r * 1.44, r * 2.4); }
    c.fillStyle = "#111827"; c.fillRect(-r * 0.68, -r * 0.8, r * 1.36, r * 0.4); c.fillRect(-r * 0.68, r * 0.4, r * 1.36, r * 0.4);
    c.fillStyle = col; c.fillRect(-r * 0.55, -r * 1.08, r * 1.1, r * 2.16); c.fillStyle = "#0b1330"; c.fillRect(-r * 0.4, -r * 0.45, r * 0.8, r * 0.8); c.restore();
    if (name) PG.label(c, name, x, y - r * 1.6, clamp(r, 11, 15), me ? "#ffd23f" : "#fff");
  }
  function grass(c, x, y, w, h, n) { for (var i = 0; i < n; i++) { c.fillStyle = i % 2 ? "#1f8a45" : "#249a4e"; c.fillRect(x, y + i * h / n, w, h / n + 1); } }
  function drawPlay(c, w, h, G) {
    var k = w / 84, cz = clamp(G.z + 14, -30 + h / 2 / k, Math.max(GZ + 12 - h / 2 / k, -30 + h / 2 / k)), X = function (x) { return w / 2 + x * k; }, Y = function (z) { return h / 2 - (z - cz) * k; }, i;
    c.fillStyle = "#0b1a3d"; c.fillRect(0, 0, w, h); grass(c, X(-HW), Y(GZ), 84 * k, (GZ + 30) * k, 10);
    c.fillStyle = TC[1 - G.tm]; c.globalAlpha = 0.5; c.fillRect(X(-GX), Y(GZ + 10), 2 * GX * k, 10 * k); c.globalAlpha = 1; c.strokeStyle = "#fff"; c.lineWidth = 3; c.strokeRect(X(-GX), Y(GZ + 10), 2 * GX * k, 10 * k); c.strokeRect(X(-HW), Y(GZ), 84 * k, (GZ + 30) * k); c.strokeRect(X(-22), Y(GZ), 44 * k, 20 * k);
    for (i = 0; i < 5; i++) disc(c, X(G.pads[i][0]), Y(G.pads[i][1]), 3 * k, G.pt[i] > 0 ? "#3a4a3a" : "#ffd23f");
    car(c, X(G.kx), Y(GZ - 5), 3.4 * k, Math.PI / 2, TC[1 - G.tm], "الحارس"); car(c, X(G.x), Y(G.z), 3.6 * k, G.yaw, TC[G.tm], "أنت", 1);
    disc(c, X(G.b.x), Y(G.b.z), BR * k, "#fff"); disc(c, X(G.b.x), Y(G.b.z), BR * k * 0.4, "#333");
    if (G.gt > 0) PG.label(c, "⚽ هدف!", w / 2, h * 0.4, 44, "#ffd23f");
  }
  function arena(c, w, h, s, me, dt) {
    var A = this.A || (this.A = { t: 0, q: [], last: -1, r: 0, g: null }), i, p, e, pad = 24, W = w - pad * 2, H = h - 46, X = function (x) { return w / 2 + x * W / 2; }, Y = function (z) { return 34 + H / 2 + z * H / 2; }, n = [0, 0], bx, bz, pos = {}, k, big = s.P.length <= 20;
    A.t += dt; if (A.r !== s.r) { A.r = s.r; A.last = -1; A.q = []; }
    for (i = 0; i < s.ev.length; i++) { e = s.ev[i]; if (e[0] === "g" && e[3] > A.last) { A.last = e[3]; A.q.push(e); } }
    if (!A.g && A.q.length) { A.g = A.q.shift(); A.gt = 0; }
    c.fillStyle = "#0b1a3d"; c.fillRect(0, 0, w, h); c.save(); c.translate(0, 34); grass(c, pad, 0, W, H, 8); c.restore();
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3; c.strokeRect(pad, 34, W, H); c.beginPath(); c.moveTo(w / 2, 34); c.lineTo(w / 2, 34 + H); c.stroke(); c.beginPath(); c.arc(w / 2, 34 + H / 2, H * 0.16, 0, 6.3); c.stroke();
    c.fillStyle = TC[0]; c.fillRect(w - pad, Y(-0.3), pad, H * 0.3); c.fillStyle = TC[1]; c.fillRect(0, Y(-0.3), pad, H * 0.3);
    PG.label(c, TI[0] + " " + TN[0] + " " + s.sc[0] + "  -  " + s.sc[1] + " " + TN[1] + " " + TI[1], w / 2, 17, 18, "#fff");
    bx = Math.sin(A.t * 0.7) * 0.45; bz = Math.sin(A.t * 1.1) * 0.5;
    for (i = 0; i < s.P.length; i++) { p = s.P[i]; k = n[p[1]]++; pos[i] = [(p[1] ? -1 : 1) * (0.2 + (k % 5) * 0.16) + Math.sin(A.t * 0.6 + i) * 0.05, -0.78 + ((k * 0.37) % 1.56) + Math.cos(A.t * 0.5 + i * 2) * 0.05]; }
    if (A.g && s.P[A.g[1]]) { A.gt += dt; p = s.P[A.g[1]]; e = clamp(A.gt / 0.8, 0, 1); i = pos[A.g[1]]; bx = i[0] + ((p[1] ? 1 : -1) - i[0]) * e; bz = i[1] * (1 - e); if (A.gt > 0.8) PG.label(c, "⚽ هدف! " + p[0], w / 2, 34 + H * 0.25, 30, "#ffd23f"); if (A.gt > 2) A.g = null; } else A.g = null;
    for (i = 0; i < s.P.length; i++) { p = s.P[i]; car(c, X(pos[i][0]), Y(pos[i][1]), clamp(w * 0.02, 8, 15), p[1] ? Math.PI / 2 : -Math.PI / 2, TC[p[1]], i === me ? "أنت" : big ? String(p[0]).slice(0, 9) : "", i === me); }
    disc(c, X(bx), Y(bz), clamp(w * 0.014, 6, 11), "#fff");
  }
  PG.define({
    id: "rlg", name: "ملعب السيارات 3D", short: "المباراة", icon: "🏎️", gl: "RLG_3D", gv: "RLG_G", minPlay: 15, img: "lab/thumb/rlg.jpg",
    ask: "أجب لتقود سيارتك وتسجل", teach: "",
    intro: "كرة قدم بالسيارات: 🟠 البرتقالي ضد 🔵 الأزرق.<br>أجب صحيحًا لتقود سيارتك ثواني وتدفع الكرة إلى مرمى الخصم.<br>كل هدف يُحسب لفريقك. الفريق الأكثر أهدافًا يفوز.",
    btn: [["n", "🔥<br>نيترو", "#e2610a"], ["j", "⬆️<br>قفز", "#2b7fd6"]], keys: { 32: "j", 16: "n" },
    newPlay: newPlay, stepPlay: stepPlay, drawPlay: drawPlay, arena: arena,
    result: function (G) { return [G.got, {}]; },
    hud: function (G, left) { return [TI[G.tm] + " " + TN[G.tm], "⚽ " + G.got + " &nbsp; 🔥 " + Math.round(G.boost), G.done ? (G.got ? "🎉 سجلت " + (G.got > 2 ? "3 أهداف" : G.got > 1 ? "هدفين" : "هدفًا") + " لفريقك!" : "انتهى الوقت") : G.t < 3.5 ? "اسحب للقيادة وادفع الكرة إلى المرمى!" : ""]; },
    E: {
      setup: function () { var S = this.S; S.sc = [0, 0]; S.wt = -1; PG.mix(S.P.map(function (p, i) { return i; })).forEach(function (j, k) { var p = S.P[j]; p.tm = k % 2; p.pts = 0; p.gl = 0; p.pw = 0; p.pb = 0; }); },
      score: function (i, p, g) { if (g <= 0) return; this.S.sc[p.tm] += g; p.gl += g; p.pts += 20 * g; this.evt("g", i, g); this.sfx("win"); this.say("هدف! " + p.n); },
      onOk: function (i, p, fast) { p.pts += fast ? 15 : 10; if ((!this.playSec() || p.bot) && Math.random() < (fast ? 0.6 : 0.4)) this.score(i, p, 1); return fast ? 2 : 1; },
      played: function (i, p, o) { this.score(i, p, clamp(o, 0, 3)); },
      rank: function () {
        var S = this.S, w = S.wt = S.sc[0] === S.sc[1] ? -1 : S.sc[0] > S.sc[1] ? 0 : 1, out = S.P.map(function (p, i) { return i; });
        out.sort(function (a, b) { return (w < 0 ? 0 : (S.P[a].tm === w ? 0 : 1) - (S.P[b].tm === w ? 0 : 1)) || S.P[b].pts - S.P[a].pts || a - b; }); return out;
      },
      winSay: function (n) { var w = this.S.wt; return (w < 0 ? "انتهت المباراة بالتعادل" : "فاز الفريق " + TN[w]) + ". ألف مبروك " + n; },
      icon: function (p) { return TI[p.tm]; },
      row: function (p) { return [p.n, p.tm, p.pts, p.gl, this.playing(p), p.q ? 1 : 0]; },
      more: function (s) { s.sc = this.S.sc; s.wt = this.S.wt; }
    },
    V: {
      isPlay: function (p) { return p[4]; },
      head: function () { var s = this.s; return '<b style="color:#ffb26b">🟠 ' + TN[0] + " " + s.sc[0] + '</b> - <b style="color:#8ebcff">' + s.sc[1] + " " + TN[1] + " 🔵</b>"; },
      status: function (p) { return TI[p[1]] + " " + this.s.sc[p[1]] + " - " + this.s.sc[1 - p[1]] + " " + TI[1 - p[1]] + " • أهدافك " + p[3] + " • " + p[2] + " نقطة"; },
      champTop: function () { var s = this.s, p = this.me(); return '<div class="ko-ban"><div class="ko-rbn ko-big" style="background:' + (s.wt < 0 ? "#888" : TC[s.wt]) + ';color:#fff">' + (s.wt < 0 ? "تعادل!" : "فاز الفريق " + TN[s.wt] + " 🏆") + "</div><p>🟠 " + s.sc[0] + " - " + s.sc[1] + " 🔵" + (p && s.wt >= 0 ? " — " + (p[1] === s.wt ? "مبروك لفريقك!" : "حظًا أوفر لفريقك") : "") + "</p></div>"; }
    }
  });
})();
