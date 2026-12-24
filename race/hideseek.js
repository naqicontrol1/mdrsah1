/* الغميضة والمطاردة 3D: المحرك، ومرحلة لعب الطالب، والعرض ثنائي الأبعاد (يعمل على كل الأجهزة).
   المشهد 3D في hideseek3d-game.js يُرسم فوق هذا العرض عبر snake3d.js. ES5 للأجهزة القديمة. */
(function () {
  if (!window.GAMES || !window.CONTEST || !window.FN) return;
  var ID = "hideseek", esc = KO.esc, COL = KO.AVC, OPC = KO.OPC, LT = KO.LT;
  var Base = FN.Lava.prototype;
  var TAU = Math.PI * 2;

  function inherit(C, P) {
    var F = function () {};
    F.prototype = P;
    C.prototype = new F();
    C.prototype.constructor = C;
  }
  function raf(f) {
    return (window.requestAnimationFrame || window.webkitRequestAnimationFrame || function (g) { return setTimeout(g, 33); })(f);
  }
  function now() { return new Date().getTime(); }
  function clock(s) {
    s = Math.max(0, Math.ceil(s));
    var r = s % 60;
    return Math.floor(s / 60) + ":" + (r < 10 ? "0" : "") + r;
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(ax, az, bx, bz) { var x = ax - bx, z = az - bz; return Math.sqrt(x * x + z * z); }

  /* ---------- الساحة (مشتركة بين المحرك و2D و3D) ---------- */
  var HALF = 15;
  var MAP = {
    H: HALF,
    /* عوائق صلبة: س، ع، نصف القطر، النوع */
    solid: [[-8, -8, 1.7, "house"], [8.5, -7.5, 1.3, "tree"], [-9, 6.5, 1.3, "tree"], [8, 8, 1.5, "crate"], [0, -11, 1.3, "crate"], [0.5, 1, 1.6, "well"], [-3.5, 11.5, 1.2, "tree"], [12.5, 0.5, 1.2, "crate"], [-13, -1, 1.2, "crate"]],
    /* شجيرات يختبئ فيها اللاعب */
    bush: [[-4.5, -4], [5, -3], [-5, 3.5], [5.5, 4.2], [-12, -12], [12, -12], [-12.5, 11.5], [12.5, 12.5], [4, 12], [-1.5, 6.8]]
  };
  function free(x, z) {
    var i, o;
    for (i = 0; i < MAP.solid.length; i++) { o = MAP.solid[i]; if (dist(x, z, o[0], o[1]) < o[2] + 0.6) return false; }
    return true;
  }
  function spot() {
    var x, z, n = 0;
    do { x = (Math.random() * 2 - 1) * (HALF - 1.5); z = (Math.random() * 2 - 1) * (HALF - 1.5); } while (!free(x, z) && ++n < 30);
    return [x, z];
  }
  function push(o) {
    var i, b, d, r;
    o.x = clamp(o.x, 0.6 - HALF, HALF - 0.6); o.z = clamp(o.z, 0.6 - HALF, HALF - 0.6);
    for (i = 0; i < MAP.solid.length; i++) {
      b = MAP.solid[i]; r = b[2] + 0.45; d = dist(o.x, o.z, b[0], b[1]);
      if (d < r) { if (d < 0.01) { o.x += 0.1; d = 0.1; } o.x = b[0] + (o.x - b[0]) / d * r; o.z = b[1] + (o.z - b[1]) / d * r; }
    }
  }
  function bushAt(x, z) { for (var i = 0; i < MAP.bush.length; i++) if (dist(x, z, MAP.bush[i][0], MAP.bush[i][1]) < 1.3) return i; return -1; }

  /* ---------- المحرك (على جهاز المعلم) ---------- */
  function Engine(o) {
    FN.Lava.call(this, o);
    var S = this.S;
    S.g = ID;
    if (o.state) return;
    if (o.cfg) {
      var dd = Math.max(30, Math.min(7200, +o.cfg.dur || 0));
      if (dd) S.tot = S.left = dd;
    }
    this.setup();
  }
  inherit(Engine, Base);

  /* باحث واحد لكل 10 لاعبين تقريبًا (4 كحد أقصى)، يُختارون عشوائيًا */
  Engine.prototype.setup = function () {
    var P = this.S.P, n = P.length, nh = Math.max(1, Math.min(4, Math.round(n / 10))), i, j, a, r;
    for (i = 0; i < n; i++) {
      a = i / Math.max(1, n) * TAU; r = n > 20 && i % 2 ? 6 : 10.5;
      P[i].role = "h"; P[i].pts = 0; P[i].x = Math.cos(a) * r; P[i].z = Math.sin(a) * r; push(P[i]);
      P[i].safe = 0; P[i].tags = 0; P[i].pw = 0; P[i].pb = 0; P[i].mv = 4 + Math.random() * 5;
    }
    for (j = 0; j < nh && n > 1; j++) {
      do { i = Math.floor(Math.random() * n); } while (P[i].role === "s");
      P[i].role = "s"; a = j / nh * TAU; P[i].x = 3.4 * Math.cos(a); P[i].z = 3.4 + Math.sin(a);
    }
  };
  Engine.prototype.playSec = function () { return clamp(+(this.cfg && this.cfg.play) || 0, 0, 60); };

  Engine.prototype.step = function (dt) {
    var P = this.S.P, i, p, q;
    for (i = 0; i < P.length; i++) {
      p = P[i];
      if (p.safe > 0) p.safe -= dt;
      if (p.bot && (p.mv -= dt) <= 0) { p.mv = 5 + Math.random() * 5; q = spot(); p.x = q[0]; p.z = q[1]; }
    }
  };
  Engine.prototype.tag = function (i, t) {
    var P = this.S.P, p = P[i], q = P[t];
    if (!q || t === i || p.role !== "s" || q.role !== "h" || q.safe > 0) return false;
    p.role = "h"; q.role = "s"; p.tags++; p.pts += 10; p.safe = 6;
    this.evt("t", i, t); this.sfx("win"); this.say(p.n + " أمسك " + q.n);
    return true;
  };
  /* إجابة صحيحة: نقاط، ثم يلعب الطالب بنفسه. بلا وقت لعب (أو لاعب تجريبي): الباحث يمسك الأقرب والمختبئ يهرب */
  Engine.prototype.onOk = function (i, p, fast) {
    var P = this.S.P, best = -1, bd = 99, j, d, q;
    p.pts += fast ? 15 : 10;
    if (this.playSec() && !p.bot) return fast ? 2 : 1;
    if (p.role === "s") {
      for (j = 0; j < P.length; j++) {
        if (j === i || P[j].role === "s" || P[j].safe > 0 || P[j].pw) continue;
        d = dist(P[j].x, P[j].z, p.x, p.z);
        if (d < bd) { bd = d; best = j; }
      }
      if (best >= 0) { p.x = P[best].x + 0.8; p.z = P[best].z; push(p); this.tag(i, best); }
    } else {
      q = Math.random() < 0.4 ? MAP.bush[Math.floor(Math.random() * MAP.bush.length)] : spot();
      p.x = q[0]; p.z = q[1]; if (bushAt(p.x, p.z) >= 0) p.safe = 10;
    }
    return fast ? 2 : 1;
  };
  Engine.prototype.onBad = function () {};
  Engine.prototype.answer = function (i, qid, o) {
    var S = this.S, p = S.P[i], ok0 = p ? p.ok | 0 : 0, pl = this.playSec();
    if (p && p.q && qid === p.q.id && S.ph === "run" && !this.paused && +o === p.q.a && pl && !p.bot) { p.pw = 1; p.pb = 0; }
    Base.answer.call(this, i, qid, o);
    if (p && p.pw && !p.q && (p.ok | 0) > ok0) p.wait = Math.max(p.wait, pl + 2.4);
    else if (p && p.q) p.pw = 0;
  };
  Engine.prototype.give = function (p) { p.pw = 0; Base.give.call(this, p); };
  /* نتيجة لعب الطالب: c عدد الجواهر، ht من أمسكه + 1، hx/hz موضعه الأخير */
  Engine.prototype.input = function (i, e, o, n, m) {
    if (e !== "p") return Base.input.call(this, i, e, o, n);
    var S = this.S, p = S.P[i], g;
    if (!p || !p.pw || p.pb || p.q || S.ph !== "run" || this.paused || !m) return;
    p.pb = 1; g = clamp(Math.floor(+o || 0), 0, 5);
    if (isFinite(m.hx) && isFinite(m.hz)) { p.x = +m.hx; p.z = +m.hz; push(p); }
    p.pts += g * 2;
    if (p.role === "s") { if (+m.ht > 0) this.tag(i, Math.floor(+m.ht) - 1); }
    else if (bushAt(p.x, p.z) >= 0) { p.pts += 5; p.safe = 20; }
    p.wait = Math.min(p.wait, 1.6);
    this.ch(true);
  };
  Engine.prototype.rank = function () {
    var S = this.S, out = [], i;
    for (i = 0; i < S.P.length; i++) out.push(i);
    out.sort(function (a, b) { return (S.P[b].pts || 0) - (S.P[a].pts || 0) || (S.P[b].ok || 0) - (S.P[a].ok || 0) || (a - b); });
    return out;
  };
  Engine.prototype.over = function () { return false; };
  Engine.prototype.kx = function (p, k) { k.role = p.role; k.pts = p.pts; };
  Engine.prototype.winSay = function (n) { return "انتهت الغميضة. ألف مبروك " + n; };
  Engine.prototype.info = function () { return this.S.ph === "champ" ? "النتيجة" : "الغميضة • " + clock(this.S.left); };
  Engine.prototype.rows = function () {
    var S = this.S, r = this.rank(), out = [], n, p;
    for (n = 0; n < r.length; n++) {
      p = S.P[r[n]];
      out.push({ n: p.n, st: p.q ? 3 : 0, pts: p.pts || 0, ic: p.role === "s" ? "🔍" : p.safe > 0 ? "🌿" : "🫣" });
    }
    return out;
  };
  /* P: الاسم، س×10، ع×10، باحث؟، النقاط، مختبئ آمن؟، يلعب الآن؟، سؤال مفتوح؟ */
  Engine.prototype.snap = function () {
    var S = this.S, P = [], i, p;
    for (i = 0; i < S.P.length; i++) {
      p = S.P[i];
      P.push([p.n, Math.round(p.x * 10), Math.round(p.z * 10), p.role === "s" ? 1 : 0, p.pts || 0, p.safe > 0 ? 1 : 0, p.pw && !p.pb && !p.q ? 1 : 0, p.q ? 1 : 0]);
    }
    return {
      g: ID, pace: 1, r: S.r, ph: S.ph, pt: Math.round(10 * S.pt) / 10, left: Math.max(0, Math.round(S.left)),
      tot: S.tot, goal: S.goal, ev: S.ev, cn: S.cn, fin: S.fin, ps: this.paused ? 1 : 0, pl: this.playSec(), P: P
    };
  };

  /* ---------- مرحلة اللعب على جهاز الطالب ---------- */
  function newPlay(s, me) {
    var p = s.P[me], G = { on: 1, t: 0, x: p[1] / 10, z: p[2] / 10, dx: 0, dz: 1, sk: p[3], gems: [], got: 0, bots: [], hide: 0, hit: 0, tgt: -1, fx: [], mv: 0 }, i, q, a = [];
    for (i = 0; i < s.P.length; i++) {
      q = s.P[i]; if (i === me || (p[3] ? q[3] || q[5] : !q[3])) continue;
      a.push({ i: i, n: q[0], x: q[1] / 10, z: q[2] / 10, dx: 0, dz: 1, st: 0, w: 0, tx: 0, tz: 0 });
    }
    a.sort(function (m, n) { return dist(m.x, m.z, G.x, G.z) - dist(n.x, n.z, G.x, G.z); });
    G.bots = a.slice(0, p[3] ? 8 : 3);
    /* لا يبدأ الباحث ملاصقًا للمختبئ */
    if (!p[3]) G.bots.forEach(function (b) { if (dist(b.x, b.z, G.x, G.z) < 6) { b.x = G.x > 0 ? G.x - 9 : G.x + 9; b.z = clamp(-G.z, -12, 12); push(b); } b.st = 0.8; });
    for (i = 0; i < 9; i++) { q = spot(); G.gems.push({ x: q[0], z: q[1] }); }
    return G;
  }
  function walk(o, vx, vz, sp, dt) {
    var l = Math.sqrt(vx * vx + vz * vz); if (l < 0.01) return;
    o.dx = vx / l; o.dz = vz / l; o.x += o.dx * sp * dt; o.z += o.dz * sp * dt; push(o);
  }
  function stepPlay(G, inp, dt, sf) {
    var l = Math.sqrt(inp.x * inp.x + inp.z * inp.z), i, b, d;
    G.t += dt; G.mv = l > 0.15 ? 1 : 0; if (G.hit > 0) G.hit -= dt;
    if (G.mv) walk(G, inp.x, inp.z, 5.4 * Math.min(1, l) * (G.hit > 0.6 ? 0.4 : 1), dt);
    G.hide = !G.sk && bushAt(G.x, G.z) >= 0 ? 1 : 0;
    for (i = G.gems.length - 1; i >= 0; i--) if (dist(G.gems[i].x, G.gems[i].z, G.x, G.z) < 0.95) { G.fx.push({ x: G.x, z: G.z, t: 0, e: "+2" }); G.gems.splice(i, 1); G.got = Math.min(5, G.got + 1); sf("pop"); }
    for (i = 0; i < G.bots.length; i++) {
      b = G.bots[i]; d = dist(b.x, b.z, G.x, G.z); b.mv = 0;
      if (b.st > 0) { b.st -= dt; continue; }
      if (G.sk) { /* المختبئون يهربون */
        if (d < 1.05) { G.tgt = b.i; G.tn = b.n; G.done = 1; sf("win"); return; }
        b.mv = 1;
        if (d < 5.5) walk(b, b.x - G.x + (Math.abs(b.x) > 13 ? -b.x * 0.5 : 0), b.z - G.z + (Math.abs(b.z) > 13 ? -b.z * 0.5 : 0), 3.7, dt);
        else b.mv = wander(b, 1.6, dt);
      } else { /* الباحثون يطاردون، ويضيعون من يدخل الشجيرة */
        b.mv = 1;
        if (G.hide || d > 13) b.mv = wander(b, 2.2, dt);
        else {
          walk(b, G.x - b.x, G.z - b.z, 3.5, dt);
          if (d < 0.95) { b.st = 2.2; G.hit = 1; if (G.got) G.got--; G.fx.push({ x: G.x, z: G.z, t: 0, e: "💥" }); sf("wrong"); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
        }
      }
    }
    for (i = G.fx.length - 1; i >= 0; i--) if ((G.fx[i].t += dt) > 0.8) G.fx.splice(i, 1);
  }
  function wander(b, sp, dt) {
    var q;
    if ((b.w -= dt) <= 0 || dist(b.x, b.z, b.tx, b.tz) < 0.6) { q = spot(); b.tx = q[0]; b.tz = q[1]; b.w = 3 + Math.random() * 3; }
    walk(b, b.tx - b.x, b.tz - b.z, sp, dt); return 1;
  }

  /* ---------- الرسم ثنائي الأبعاد: الساحة من أعلى ---------- */
  function disc(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function field(c, w, h, cx, cz, k, front) {
    var X = function (x) { return w / 2 + (x - cx) * k; }, Y = function (z) { return h / 2 + (z - cz) * k; }, i, o, r;
    if (!front) {
      c.fillStyle = "#3f8f3a"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#6cc24a"; c.fillRect(X(-HALF), Y(-HALF), 2 * HALF * k, 2 * HALF * k);
      c.strokeStyle = "#f4e3b0"; c.lineWidth = 4; c.strokeRect(X(-HALF), Y(-HALF), 2 * HALF * k, 2 * HALF * k);
      for (i = 0; i < MAP.solid.length; i++) {
        o = MAP.solid[i]; r = o[2] * k;
        if (o[3] === "tree") { disc(c, X(o[0]), Y(o[1]), r, "#2f7d32"); disc(c, X(o[0]) - r * 0.2, Y(o[1]) - r * 0.2, r * 0.6, "#43a047"); }
        else if (o[3] === "well") { disc(c, X(o[0]), Y(o[1]), r, "#9aa0ae"); disc(c, X(o[0]), Y(o[1]), r * 0.65, "#3d82cf"); }
        else { c.fillStyle = o[3] === "house" ? "#e07a5f" : "#b9803f"; c.fillRect(X(o[0]) - r * 0.85, Y(o[1]) - r * 0.85, r * 1.7, r * 1.7); c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 2; c.strokeRect(X(o[0]) - r * 0.85, Y(o[1]) - r * 0.85, r * 1.7, r * 1.7); }
      }
    }
    c.globalAlpha = front ? 0.55 : 1;
    for (i = 0; i < MAP.bush.length; i++) { o = MAP.bush[i]; disc(c, X(o[0]), Y(o[1]), 1.35 * k, "#1f6b2a"); disc(c, X(o[0]) + 0.3 * k, Y(o[1]) - 0.3 * k, 0.7 * k, "#2f8f3c"); }
    c.globalAlpha = 1;
    return [X, Y];
  }
  function man(c, x, y, r, col, seek, name, me) {
    if (seek) disc(c, x, y, r + 5, "rgba(255,50,50,.9)");
    if (me) disc(c, x, y, r + (seek ? 2 : 4), "#ffd23f");
    disc(c, x, y, r, col); disc(c, x, y - r * 0.15, r * 0.55, "#f6c9a0");
    if (!name) return;
    c.font = "bold " + Math.round(clamp(r * 1.1, 11, 16)) + "px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle";
    c.strokeStyle = "rgba(0,0,0,.65)"; c.lineWidth = 3; c.fillStyle = me ? "#ffd23f" : "#fff";
    c.strokeText(name, x, y - r - 11); c.fillText(name, x, y - r - 11);
  }
  function arena(c, w, h, s, me, pos) {
    var k = Math.min(w, h) / (2 * HALF + 1.5), f = field(c, w, h, 0, 0, k), i, p, q, big = s.P.length <= 24;
    for (i = 0; i < s.P.length; i++) {
      p = s.P[i]; q = pos && pos[i] || [p[1] / 10, p[2] / 10];
      man(c, f[0](q[0]), f[1](q[1]), clamp(k * 0.62, 6, 14), COL[i % COL.length], p[3], i === me ? "أنت" : big || p[3] ? String(p[0]).slice(0, 9) : "", i === me);
    }
  }
  function drawPlay(c, w, h, G, s, me) {
    var k = Math.max(w, h) / 24, f, i, o;
    var cx = clamp(G.x, -HALF + Math.min(HALF, w / 2 / k) - 1, HALF - Math.min(HALF, w / 2 / k) + 1), cz = clamp(G.z, -HALF + Math.min(HALF, h / 2 / k) - 1, HALF - Math.min(HALF, h / 2 / k) + 4);
    f = field(c, w, h, cx, cz, k);
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = Math.round(k) + "px Tahoma,Arial"; c.fillStyle = "#fff";
    for (i = 0; i < G.gems.length; i++) c.fillText("💎", f[0](G.gems[i].x), f[1](G.gems[i].z));
    for (i = 0; i < G.bots.length; i++) { o = G.bots[i]; man(c, f[0](o.x), f[1](o.z), k * 0.6, COL[o.i % COL.length], !G.sk, String(o.n).slice(0, 9)); if (o.st > 0 && !G.sk) c.fillText("💫", f[0](o.x), f[1](o.z)); }
    man(c, f[0](G.x), f[1](G.z), k * 0.6, COL[me % COL.length], G.sk, "أنت", 1);
    field(c, w, h, cx, cz, k, 1);
    c.fillStyle = "#fff"; c.font = "bold " + Math.round(k * 0.9) + "px Tahoma,Arial";
    for (i = 0; i < G.fx.length; i++) c.fillText(G.fx[i].e, f[0](G.fx[i].x), f[1](G.fx[i].z) - 20 - G.fx[i].t * 40);
  }

  /* ---------- الواجهة (المعلم والطالب) ---------- */
  function View(host, o) {
    this.run = null;
    this.pos = [];
    FN.View.call(this, host, o);
    if (o.role !== "t") { this.box.style.maxWidth = "680px"; this.box.style.margin = "0 auto"; }
  }
  inherit(View, FN.View.prototype);

  View.prototype.render = function (res) {
    var s = this.s, k = this.k, T = this.o.role === "t", me = this.myI(), p = me >= 0 ? s.P[me] : null, html = "", i;
    this.cv = null;
    if (s.ph === "champ") {
      this.box.innerHTML = '<div class="ko-main">' + (s.cn >= 0 ? KO.champHtml({ P: s.P, cn: s.cn, fin: s.fin }) : "") + "</div>";
      this.sf("champ");
      this.fx.conf(60);
      return;
    }
    if (s.ph === "intro") {
      this.box.innerHTML = '<div class="ko-main"><div class="ko-ban"><div class="ko-rbn ko-big">🔍 الغميضة والمطاردة</div>' +
        "<p>أجب صحيحًا لتلعب بنفسك ثوانيَ في الساحة.<br>🔍 <b>الباحث</b> (الحلقة الحمراء): أمسك زميلًا فيأخذ دورك وتكسب 10 نقاط.<br>🫣 <b>المختبئ</b>: اجمع الجواهر واهرب، وادخل شجيرة قبل انتهاء الوقت.<br>الأكثر نقاطًا يفوز.</p></div></div>";
      return;
    }
    if (T) {
      this.box.innerHTML = '<div class="xt-th"><b class="xt-tm" data-tm></b><span>🔍 الباحثون بالحلقة الحمراء • 🌿 من في الشجيرة لا يُمسك</span></div>' +
        '<div class="xt-tg"><canvas></canvas></div>' + (s.ps ? '<div class="ko-pause">إيقاف مؤقت</div>' : "");
    } else {
      if (res && res[0] === 1) {
        html = '<div class="xt-card"><div class="ko-rbn ko-big">' + (res[2] > 1 ? "⚡ إجابة سريعة +15" : "✅ إجابة صحيحة +10") + "</div></div>";
      } else if (res && res[0] === 2) {
        html = '<div class="xt-card rk-bad"><div class="ko-rbn">إجابة خاطئة</div><p>تابع بعد <b data-cd>3</b></p></div>';
      } else if (k && k.id) {
        var sent = this.sent["a" + k.id], ops = "";
        for (i = 0; i < k.o.length; i++) {
          ops += '<button type="button" class="ko-op" data-k="' + i + '" style="background:' + OPC[i % 4] + '"' + (sent ? " disabled" : "") +
            "><span>" + LT[i] + "</span><em>" + esc(k.o[i]) + "</em></button>";
        }
        html = '<div class="ko-q"><div class="ko-tbar"><i data-tb></i></div><div class="ko-qc"><div class="ko-lab">أجب <b data-tl></b></div>' +
          '<div class="ko-qt">' + esc(k.t) + '</div></div><div class="ko-ops">' + ops + "</div>" +
          (sent ? '<div class="ko-msg">جارٍ التحقق…</div>' : "") + "</div>";
      } else {
        html = '<div class="ko-ban pt-sm"><div class="ko-msg">استعد… سؤالك التالي قادم</div></div>';
      }
      this.box.innerHTML = '<div class="ko-bar"><b>' + esc(p ? p[0] : "") + '</b><span data-ht></span><span class="xt-tm" data-tm></span></div>' +
        '<div class="ko-main pt-main">' + html + '<div class="pt-ar fn-ar' + (k && k.id ? " fn-sm" : "") + '"><canvas></canvas></div></div>' +
        (s.ps ? '<div class="ko-pause">إيقاف مؤقت</div>' : "");
    }
    this.cv = this.box.getElementsByTagName("canvas")[0];
    this.cw = this.ch = 0;
    if (this.cv) this.paint(0);
    this.fullOn();
  };
  /* 3D عند الطالب يملأ الشاشة والسؤال يطفو فوقه (تنسيق arc3d من d3games.js) */
  View.prototype.fullOn = function () {
    var on = this.o.role !== "t" && !!(window.RC_MODE3D && window.RC_MODE3D()) && !!window.HS_3D && this.s.ph !== "champ";
    if (this.box.className.indexOf("arc3d") >= 0 !== on) this.box.className = on ? "ko-st arc3d" : "ko-st";
    window.RC_FULL = on ? 1 : 0;
  };
  /* إدخال: سحب بالإصبع في أي مكان، أو الأسهم */
  View.prototype.pad = function () {
    var v = this, d = this.pl, inp = this.inp = { x: 0, z: 0, k: {}, ox: 0, oy: 0, on: 0 }, kn;
    if (d) return;
    d = this.pl = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;touch-action:none;user-select:none;-webkit-user-select:none;display:none;direction:rtl;font:900 17px Tajawal,Tahoma,Arial;color:#fff";
    d.innerHTML = '<canvas style="position:absolute;left:0;top:0;width:100%;height:100%"></canvas>' +
      '<div style="position:absolute;top:0;left:0;right:0;padding:10px 12px;background:rgba(11,19,48,.8);display:flex;justify-content:space-between;pointer-events:none"><span data-a></span><span data-b></span><span data-c dir="ltr"></span></div>' +
      '<div data-m style="position:absolute;top:54px;left:0;right:0;text-align:center;padding:0 10px;text-shadow:0 2px 4px #000,0 0 3px #000;pointer-events:none"></div>' +
      '<div data-j style="position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid rgba(255,255,255,.75);background:rgba(20,33,61,.3);pointer-events:none"><i data-n style="position:absolute;left:34px;top:34px;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.85)"></i></div>';
    document.body.appendChild(d);
    kn = d.querySelector("[data-n]"); var jb = d.querySelector("[data-j]");
    this.jc = function (x, y) { jb.style.left = x + "px"; jb.style.top = y + "px"; };
    function pt(e) { return e.touches && e.touches[0] ? e.touches[0] : e; }
    function dn(e) { var p = pt(e); v.inp.on = 1; v.inp.ox = p.clientX; v.inp.oy = p.clientY; v.jc(p.clientX, p.clientY); if (e.cancelable) e.preventDefault(); }
    function mv(e) {
      if (!v.inp.on) return; var p = pt(e), x = p.clientX - v.inp.ox, y = p.clientY - v.inp.oy, l = Math.sqrt(x * x + y * y), m = l > 46 ? 46 / l : 1;
      v.inp.x = x * m / 46; v.inp.z = y * m / 46; kn.style.left = 34 + x * m + "px"; kn.style.top = 34 + y * m + "px"; if (e.cancelable) e.preventDefault();
    }
    function up() { v.inp.on = 0; v.inp.x = v.inp.z = 0; kn.style.left = kn.style.top = "34px"; }
    d.addEventListener("touchstart", dn, false); d.addEventListener("touchmove", mv, false); d.addEventListener("touchend", up, false); d.addEventListener("touchcancel", up, false);
    d.addEventListener("mousedown", dn, false); d.addEventListener("mousemove", mv, false); window.addEventListener("mouseup", up, false);
    var K = { 37: "l", 65: "l", 39: "r", 68: "r", 38: "u", 87: "u", 40: "d", 83: "d" };
    this.kd = function (e) { if (K[e.keyCode] && window.HS_G) { v.inp.k[K[e.keyCode]] = 1; e.preventDefault(); } };
    this.ku = function (e) { if (K[e.keyCode]) v.inp.k[K[e.keyCode]] = 0; };
    window.addEventListener("keydown", this.kd, false); window.addEventListener("keyup", this.ku, false);
  };
  View.prototype.stop = function () { if (this.G) { this.G = null; window.HS_G = null; window.RC_PLAYING = 0; this.box.style.visibility = ""; } if (this.pl) this.pl.style.display = "none"; };
  View.prototype.play = function (dt) {
    var s = this.s, me = this.myI(), p = me >= 0 ? s.P[me] : null, G, d, c, w, h, k, x, z, v = this, end;
    if (this.o.role === "t" || !p || !p[6] || s.ph !== "run" || (this.k && this.k.id)) { this.stop(); this.over = 0; return; }
    if (s.ps || this.over) return;
    G = this.G;
    if (!G) {
      this.pad(); G = this.G = window.HS_G = newPlay(s, me); G.me = me;
      this.pl.style.display = "block"; this.jc(window.innerWidth / 2, window.innerHeight - 90); this.sf("pick"); this.box.style.visibility = "hidden";
    }
    k = this.inp.k; x = this.inp.x + (k.r ? 1 : 0) - (k.l ? 1 : 0); z = this.inp.z + (k.d ? 1 : 0) - (k.u ? 1 : 0);
    end = Math.max(3, s.pl);
    if (!G.done) stepPlay(G, { x: x, z: z }, dt, function (n) { v.sf(n); });
    if (!G.done && G.t >= end) G.done = 1;
    if (G.done && !G.sent) {
      G.sent = 1; G.te = 0; G.mv = 0;
      this.o.send("p", G.got, null, { hx: Math.round(G.x * 10) / 10, hz: Math.round(G.z * 10) / 10, ht: G.tgt + 1 });
    }
    if (G.done) { G.te += dt; if (G.te > 1.5) { this.stop(); this.over = 1; return; } }
    d = this.pl; w = d.clientWidth; h = d.clientHeight; var cv = d.firstChild; c = cv.getContext("2d");
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    window.RC_PLAYING = window.HS_3D ? 1 : 0;
    if (window.HS_3D) c.clearRect(0, 0, w, h); else drawPlay(c, w, h, G, s, me);
    d.querySelector("[data-a]").innerHTML = G.sk ? "🔍 أنت الباحث" : G.hide ? "🌿 مختبئ" : "🫣 أنت المختبئ";
    d.querySelector("[data-b]").innerHTML = "💎 " + G.got;
    d.querySelector("[data-c]").innerHTML = "⏱ " + Math.max(0, Math.ceil(end - G.t));
    d.querySelector("[data-m]").innerHTML = G.done ? (G.tgt >= 0 ? "🎉 أمسكت " + esc(G.tn) + "! +10" : G.hide ? "🌿 اختبأت جيدًا! +5" : "انتهى الوقت") :
      G.t < 1.2 ? "✅ إجابة صحيحة! العب الآن" : G.sk ? "اسحب بإصبعك للحركة وأمسك زميلًا!" : end - G.t < 4 ? "🌿 ادخل شجيرة الآن!" : G.t < 3.5 ? "اسحب بإصبعك للحركة: اجمع الجواهر واهرب!" : "";
  };
  View.prototype.destroy = function () {
    this.stop(); window.RC_FULL = 0;
    if (this.pl) { if (this.pl.parentNode) this.pl.parentNode.removeChild(this.pl); window.removeEventListener("keydown", this.kd); window.removeEventListener("keyup", this.ku); this.pl = null; }
    FN.View.prototype.destroy.call(this);
  };
  View.prototype.paint = function (dt) {
    var s = this.s, cv = this.cv, me = this.myI(), c, w, h, i, q, p, a;
    if (!s) return;
    for (i = 0; i < s.P.length; i++) {
      p = s.P[i]; q = this.pos[i]; a = Math.min(1, dt * 4);
      if (!q || this.run !== s.r) this.pos[i] = [p[1] / 10, p[2] / 10]; else { q[0] += (p[1] / 10 - q[0]) * a; q[1] += (p[2] / 10 - q[1]) * a; }
    }
    this.run = s.r;
    if (!cv || (window.HS_3D && this.o.role !== "t")) return;
    w = cv.clientWidth || 300; h = cv.clientHeight || 200;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    c = cv.getContext("2d");
    if (c) arena(c, w, h, s, me, this.pos);
  };
  View.prototype.loop = function () {
    var v = this;
    (function frame() {
      if (v.dead) return;
      raf(frame);
      var T = now(), s = v.s, k = v.k;
      if (T - v.lt < 33 || !s || !v.h.offsetWidth) return;
      var dt = Math.min(0.1, (T - v.lt) / 1000);
      v.lt = T;
      v.upd();
      var tm = v.box.querySelector("[data-tm]"), left = Math.max(0, s.left - v.el());
      if (tm) {
        var txt = clock(left);
        if (tm.innerHTML !== txt) tm.innerHTML = txt;
      }
      var me = v.myI(), ht = v.box.querySelector("[data-ht]");
      if (ht && me >= 0) {
        var ah = 1, j, tx;
        for (j = 0; j < s.P.length; j++) if (s.P[j][4] > s.P[me][4]) ah++;
        tx = (s.P[me][3] ? "🔍 باحث" : s.P[me][5] ? "🌿 مختبئ" : "🫣 مختبئ") + " • " + s.P[me][4] + " نقطة • مركزك " + ah;
        if (ht.innerHTML !== tx) ht.innerHTML = tx;
      }
      if (v.f3 !== !!window.HS_3D) { v.f3 = !!window.HS_3D; v.fullOn(); }
      var cd = v.box.querySelector("[data-cd]");
      if (cd) {
        var c = String(Math.max(1, Math.ceil(3 - (T - v.resAt) / 1000)));
        if (cd.innerHTML !== c) cd.innerHTML = c;
      }
      if (k && k.id && v.o.role !== "t") {
        var q = Math.max(0, (k.l || k.tt) - (T - v.kat) / 1000);
        var tb = v.box.querySelector("[data-tb]"), tl = v.box.querySelector("[data-tl]");
        if (tb) tb.style.width = Math.round(100 * Math.max(0, Math.min(1, q / (k.tt || 20)))) + "%";
        if (tl && tl.innerHTML !== String(Math.ceil(q))) tl.innerHTML = Math.ceil(q);
      }
      try { v.paint(dt); v.play(dt); } catch (e) { v.stop(); }
    })();
  };

  /* ---------- التسجيل في قائمة الألعاب ---------- */
  window.HS_MAP = MAP;
  var at = 0, i;
  for (i = 0; i < GAMES.length; i++) if (GAMES[i].id === "parkour") at = i + 1;
  GAMES.splice(at || GAMES.length, 0, { id: ID, name: "الغميضة والمطاردة 3D", d: "k" });
  var engine = CONTEST.engine, view = CONTEST.view, thumb = CONTEST.thumb;
  CONTEST.engine = function (g, o) { return g === ID ? new Engine(o) : engine(g, o); };
  CONTEST.view = function (g, host, o) {
    if (g !== ID) return view(g, host, o);
    FN.css();
    return new View(host, o);
  };
  CONTEST.thumb = function (g, c, w, h) {
    if (g !== ID) return thumb(g, c, w, h);
    var k = Math.max(w, h) / 24, f = field(c, w, h, -2, -1, k);
    man(c, f[0](-1.5), f[1](-2), k * 0.9, COL[0], 1); man(c, f[0](2.6), f[1](-5), k * 0.9, COL[1], 0); man(c, f[0](-7), f[1](-1), k * 0.9, COL[2], 0);
    c.font = "bold " + Math.round(k * 1.9) + "px Tahoma,Arial"; c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("💎", f[0](4), f[1](1.6));
  };
})();
