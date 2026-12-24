/* ألعاب 3D الإضافية: الهدف الذهبي، أصداء الأفق، River Raid (سباقات فردية بإيقاع كل طالب) وملعب الأبطال (فريقان).
   بصيغة ES5 لتعمل على الأجهزة القديمة. تُسجَّل في قائمة الألعاب كما يفعل parkour.js، وتعرضها snake3d.js بالعرض الثلاثي الأبعاد.
   اللعبة نفسها (أسئلتها ونقاطها وتحكم المعلم) تعمل بالمحرك الموجود، فيبقى «العرض البسيط» متاحًا دائمًا. */
(function () {
  if (!window.GAMES || !window.CONTEST || !window.FN) return;
  var esc = KO.esc, COL = KO.AVC, OPC = KO.OPC, LT = KO.LT;
  var Base = FN.Lava.prototype;
  var SVG = {"obst": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><rect width=\"160\" height=\"90\" fill=\"#4fb3ff\"/><path d=\"M55 22h50l45 68H10z\" fill=\"#ff7ab8\"/><path d=\"M45 38h70l9 13H36z\" fill=\"#ffe14a\"/><path d=\"M55 22h50l2 4H52z\" fill=\"#fff\"/><rect x=\"30\" y=\"58\" width=\"100\" height=\"6\" rx=\"3\" fill=\"#e5484d\"/><circle cx=\"58\" cy=\"44\" r=\"7\" fill=\"#8b3fc4\"/><circle cx=\"104\" cy=\"45\" r=\"7\" fill=\"#ff7a1a\"/><circle cx=\"80\" cy=\"58\" r=\"7\" fill=\"#f1c19a\"/><rect x=\"72\" y=\"65\" width=\"16\" height=\"14\" rx=\"5\" fill=\"#1e66f5\"/><text x=\"80\" y=\"16\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">سباق العقبات 3D</text></svg>", "pp": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><defs><linearGradient id=\"g\" x2=\"0\" y2=\"1\"><stop stop-color=\"#f6d28f\"/><stop offset=\"1\" stop-color=\"#b9772f\"/></linearGradient></defs><rect width=\"160\" height=\"90\" fill=\"url(#g)\"/><path d=\"M20 90V38a22 22 0 0144 0v52zM96 90V38a22 22 0 0144 0v52z\" fill=\"#5a3a1a\" opacity=\".55\"/><path d=\"M0 70h160v20H0z\" fill=\"#8a5a2a\"/><path d=\"M20 60h50v6H20zM90 50h50v6H90z\" fill=\"#d9a45c\"/><g transform=\"translate(52 38)\"><circle cx=\"0\" cy=\"-8\" r=\"5\" fill=\"#f1c19a\"/><path d=\"M-5 -3h10v14h-10z\" fill=\"#2a4a8a\"/><path d=\"M-9 4l-9 8M9 4l12 -6\" stroke=\"#2a4a8a\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M-3 11l-4 10M3 11l5 8\" stroke=\"#3a2a1a\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M12 -8l12 -10\" stroke=\"#e8f0ff\" stroke-width=\"2\"/></g><path d=\"M100 20l4 -8 4 8 4 -8 4 8z\" fill=\"#ffd23f\"/><text x=\"80\" y=\"84\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">أمير فارس 3D</text></svg>", "goldgoal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><defs><linearGradient id=\"a\" x2=\"0\" y2=\"1\"><stop stop-color=\"#1f6fe8\"/><stop offset=\"1\" stop-color=\"#bfe9ff\"/></linearGradient></defs><rect width=\"160\" height=\"90\" fill=\"url(#a)\"/><path d=\"M36 90L66 24h28l30 66z\" fill=\"#2fa84f\"/><path d=\"M50 90L70 24M110 90L90 24\" stroke=\"#3cc25e\" stroke-width=\"7\"/><path d=\"M36 90L66 24M124 90L94 24\" stroke=\"#fff\" stroke-width=\"2.5\"/><rect x=\"62\" y=\"12\" width=\"36\" height=\"14\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.5\"/><path d=\"M64 14h32M64 18h32M64 22h32M68 12v14M74 12v14M80 12v14M86 12v14M92 12v14\" stroke=\"#ffffff80\"/><path d=\"M56 70l3-8h3l3 8zM98 56l2-6h2l2 6z\" fill=\"#ff7a1a\"/><circle cx=\"80\" cy=\"64\" r=\"7\" fill=\"#fff\" stroke=\"#14213d\" stroke-width=\"1.5\"/><path d=\"M80 60l3 2.5-1 3.5h-4l-1-3.5z\" fill=\"#14213d\"/><circle cx=\"84\" cy=\"34\" r=\"4\" fill=\"#ffd23f\"/><text x=\"80\" y=\"9\" font-size=\"9\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">الهدف الذهبي ⚽</text></svg>", "adv": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><defs><linearGradient id=\"a\" x2=\"0\" y2=\"1\"><stop stop-color=\"#0b0618\"/><stop offset=\"1\" stop-color=\"#3b2a7a\"/></linearGradient><radialGradient id=\"n\"><stop stop-color=\"#f0abfc\"/><stop offset=\"1\" stop-color=\"#a855f7\" stop-opacity=\"0\"/></radialGradient></defs><rect width=\"160\" height=\"90\" fill=\"url(#a)\"/><circle cx=\"120\" cy=\"26\" r=\"26\" fill=\"url(#n)\"/><circle cx=\"20\" cy=\"12\" r=\"1\" fill=\"#fff\"/><circle cx=\"50\" cy=\"8\" r=\"1\" fill=\"#fff\"/><circle cx=\"90\" cy=\"16\" r=\"1\" fill=\"#fff\"/><path d=\"M0 90L40 60h80l40 30z\" fill=\"#4a3d6b\"/><path d=\"M40 60h80\" stroke=\"#2dd4bf\" stroke-width=\"2\"/><g transform=\"translate(62 50)\"><circle cx=\"0\" cy=\"-8\" r=\"5\" fill=\"#f6c9a0\"/><rect x=\"-5\" y=\"-3\" width=\"10\" height=\"14\" rx=\"3\" fill=\"#c8d0dc\"/><path d=\"M-5-3h10v4h-10z\" fill=\"#14b8a6\"/><path d=\"M6 2l18-14\" stroke=\"#99f6e4\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"-7\" cy=\"4\" r=\"5\" fill=\"#c8d0dc\" stroke=\"#14b8a6\" stroke-width=\"2\"/></g><g transform=\"translate(112 52)\"><path d=\"M-7 12L0-6 7 12z\" fill=\"#1b1030\"/><circle cx=\"0\" cy=\"-9\" r=\"4\" fill=\"#c9b8a6\"/><circle cx=\"-8\" cy=\"0\" r=\"4\" fill=\"#d946ef\"/></g><text x=\"80\" y=\"84\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fde68a\" font-family=\"Tajawal,sans-serif\">أصداء الأفق ⚔️</text></svg>", "ftb": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><rect width=\"160\" height=\"90\" fill=\"#1f8f3a\"/><g fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"><rect x=\"10\" y=\"8\" width=\"140\" height=\"74\"/><path d=\"M80 8v74\"/><circle cx=\"80\" cy=\"45\" r=\"14\"/></g><g stroke=\"#fff\" stroke-width=\"2\"><circle cx=\"40\" cy=\"30\" r=\"7\" fill=\"#e11d48\"/><circle cx=\"40\" cy=\"60\" r=\"7\" fill=\"#e11d48\"/><circle cx=\"110\" cy=\"45\" r=\"7\" fill=\"#2563eb\"/></g><text x=\"80\" y=\"26\" font-size=\"12\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">ملعب الأبطال 3D</text></svg>", "rr": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 160 90\"><rect width=\"160\" height=\"90\" fill=\"#2f7d3a\"/><path d=\"M52 0h56l30 90H22z\" fill=\"#2c8fd6\"/><path d=\"M52 0L22 90M108 0l30 90\" stroke=\"#bfe9ff\" stroke-width=\"2\" fill=\"none\"/><rect x=\"40\" y=\"14\" width=\"80\" height=\"9\" fill=\"#8a8f98\"/><rect x=\"40\" y=\"12\" width=\"80\" height=\"3\" fill=\"#c9ced6\"/><path d=\"M80 44l9 26-9-5-9 5z\" fill=\"#ffd23f\" stroke=\"#fff\" stroke-width=\"1.5\"/><path d=\"M80 48v14\" stroke=\"#e08a00\" stroke-width=\"2\"/><rect x=\"100\" y=\"56\" width=\"14\" height=\"7\" rx=\"2\" fill=\"#2d3340\"/><rect x=\"48\" y=\"40\" width=\"12\" height=\"9\" rx=\"2\" fill=\"#e11d48\"/><text x=\"48\" y=\"48\" font-size=\"7\" font-weight=\"900\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">F</text><circle cx=\"66\" cy=\"28\" r=\"5\" fill=\"#ff8a1f\" opacity=\".9\"/><text x=\"80\" y=\"84\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\" font-family=\"Tajawal,sans-serif\">RIVER RAID 3D</text></svg>"};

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

  /* ---------- رسم المصغّرات (من رسوم اللعبة نفسها) ---------- */
  function thumbOf(D) {
    return function (c, w, h) {
      c.fillStyle = D.bg; c.fillRect(0, 0, w, h);
      if (D.tOk) { c.drawImage(D.img, 0, 0, w, h); return; }
      /* كل لوحة تنتظر الصورة تُحفظ هنا، لأن لوحة المعلم ترسم كل لعبة على لوحة مختلفة */
      (D.waiting = D.waiting || []).push([c, w, h]);
      if (!D.img) {
        D.img = new Image();
        D.img.onload = function () {
          D.tOk = 1;
          var q = D.waiting || []; D.waiting = null;
          q.forEach(function (a) { try { a[0].drawImage(D.img, 0, 0, a[1], a[2]); } catch (e) {} });
        };
        D.img.src = D.src || "data:image/svg+xml;charset=utf-8," + encodeURIComponent(D.svg);
      }
    };
  }
  /* طائرة بسيطة (River Raid) بدل الجري، موضع (x,y) أسفل الجسم */
  function jet(c, x, y, s, col, air, t) {
    var w = s * 0.9;
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(x, y + 2, w * 0.5, 0, 6.2832); c.fill();
    c.fillStyle = col; c.beginPath();
    c.moveTo(x, y - s * 1.5); c.lineTo(x + w * 0.9, y - s * 0.25); c.lineTo(x + w * 0.3, y - s * 0.35);
    c.lineTo(x + w * 0.3, y); c.lineTo(x - w * 0.3, y); c.lineTo(x - w * 0.3, y - s * 0.35);
    c.lineTo(x - w * 0.9, y - s * 0.25); c.closePath(); c.fill();
    c.fillStyle = "#cfefff"; c.beginPath(); c.arc(x, y - s * 0.85, w * 0.16, 0, 6.2832); c.fill();
    c.fillStyle = "#ff9a1f"; c.beginPath(); c.moveTo(x - w * 0.15, y); c.lineTo(x, y + s * (0.3 + 0.15 * Math.sin(t * 20))); c.lineTo(x + w * 0.15, y); c.fill();
  }

  /* ---------- سباق فردي بإيقاع كل طالب: كل إجابة صحيحة خطوة، والسريعة خطوتان ---------- */
  function makeRace(D) {

  (function arcCss() {
    if (document.getElementById("arc3dCss")) return;
    var st = document.createElement("style"); st.id = "arc3dCss";
    st.textContent =
      ".arc3d{position:fixed!important;left:0!important;right:0!important;top:0!important;bottom:0!important;max-width:none!important;margin:0!important;padding:0!important;z-index:2147481500!important;pointer-events:none!important;background:none!important;min-height:0!important}" +
      ".arc3d .pt-ar{position:absolute!important;left:0;top:0;width:100%!important;height:2px!important;opacity:0;overflow:hidden}" + ".arc3d .ko-tbar{display:none!important}" +
      ".arc3d .ko-main{position:absolute!important;left:0;right:0;top:0;bottom:0;display:flex!important;flex-direction:column!important;justify-content:space-between!important;padding:10px!important;pointer-events:none;background:none!important;box-shadow:none!important}" +
      ".arc3d .ko-q{pointer-events:auto;background:#0b1330d9;border-radius:16px;padding:8px 14px;max-width:820px;width:100%;margin:0 auto;text-align:center}" +
      ".arc3d .ko-qt{font-size:clamp(18px,3.2vw,34px);font-weight:900;color:#fff;line-height:1.35}" +
      ".arc3d .ko-lab{font-size:clamp(13px,1.9vw,18px);color:#ffd23f;font-weight:900}" +
      ".arc3d .ko-ops{pointer-events:auto;display:grid!important;grid-template-columns:1fr 1fr;gap:8px;max-width:820px;width:100%;margin:0 auto}" +
      ".arc3d .ko-op{padding:10px 12px;font-size:clamp(15px,2.4vw,26px);border-radius:14px;opacity:.94;box-shadow:0 4px 14px #0009}" +
      ".arc3d .ko-msg,.arc3d .ko-ban,.arc3d .xt-card{pointer-events:auto;background:#0b1330d9;border-radius:16px;padding:10px 16px;margin:0 auto;color:#fff;text-align:center}" +
      ".arc3d .ko-ban{margin-top:30vh}" +
      ".arc3d .ko-bar{pointer-events:auto;background:#0b1330cc;border-radius:12px;padding:4px 10px;margin:0 auto;font-weight:900;font-size:14px;color:#fff;max-width:820px;width:100%}";
    document.head.appendChild(st);
  })();

    var ID = D.id, WORLDS = D.worlds, NW = WORLDS.length;
  var fig = D.plane ? jet : runner;
  var Base = FN.Lava.prototype;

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

  /* ---------- المحرك (على جهاز المعلم) ---------- */
  function Engine(o) {
    FN.Lava.call(this, o);
    if (!o.state && o.cfg) { var dd = Math.max(30, Math.min(7200, +o.cfg.dur || 0)); if (dd) { this.S.tot = dd; this.S.left = dd; } var gg = Math.max(5, Math.min(300, +o.cfg.goal || 0)); if (o.cfg.goal) this.S.goal = gg; }
    this.S.g = ID;
  }
  inherit(Engine, Base);
  Engine.prototype.step = function () {};
  Engine.prototype.onOk = function (i, p, fast) {
    var S = this.S, jump = fast ? 2 : 1;
    p.h = Math.min(this.goal || S.goal, p.h + jump);
    p.ok = (p.ok | 0) + 1;
    if (p.h >= S.goal && !p.fin) {
      p.fin = ++S.fc;
      this.evt("f", i, p.fin);
      this.sfx("win");
      this.say(p.n + D.arrive);
      if (S.fc >= Math.min(3, S.P.length) && !S.endAt) S.endAt = S.pt + 4;
    }
    return jump;
  };
  Engine.prototype.onBad = function (i, p) { p.burn++; };
  /* وقت اللعب: بعد كل إجابة يلعب الطالب بنفسه cfg.play ثانية ثم يصله السؤال التالي */
  Engine.prototype.answer = function (i, qid, o) {
    var S = this.S, p = S.P[i], had = p && p.q && qid === p.q.id && !p.fin && S.ph === "run" && !this.paused;
    var okBefore = p ? p.ok | 0 : 0;
    Base.answer.call(this, i, qid, o);
    var play = clamp(+(this.cfg && this.cfg.play) || 0, 0, 60);
    /* المكافأة: اللعب يُمنح فقط لمن أجاب صحيحًا، ومدته التي يحددها المعلم */
    if (had && play > 0 && p && !p.q && !p.fin && (p.ok | 0) > okBefore) { p.wait = Math.max(p.wait, play + 1.2); p.pw = 1; p.pb = 0; p.pwAt = now(); }
  };
  Engine.prototype.give = function (p) { p.pw = 0; Base.give.call(this, p); };
  Engine.prototype.input = function (i, e, o, n) {
    if (e === "p") {
      var S = this.S, p = S.P[i];
      if (p && p.pw && !p.pb && !p.q && !p.fin && S.ph === "run" && !this.paused && (+o === 1 || +o === 2)) {
        p.pb = 1;
        this.onOk(i, p, +o > 1);
        this.ch(true);
      }
      return;
    }
    return Base.input.call(this, i, e, o, n);
  };
  Engine.prototype.rank = function () {
    var S = this.S, a = [], i;
    for (i = 0; i < S.P.length; i++) a.push(i);
    a.sort(function (x, y) {
      var p = S.P[x], q = S.P[y];
      return (p.fin || 999) - (q.fin || 999) || q.h - p.h || p.burn - q.burn;
    });
    return a;
  };
  Engine.prototype.kx = function (p, k) { k.h = p.h; k.fin = p.fin; };
  Engine.prototype.winSay = function (n) { return D.win + n; };
  Engine.prototype.info = function () {
    var S = this.S;
    return S.ph === "champ" ? "البطل" : D.unit + " " + S.goal + " • " + clock(S.left);
  };
  Engine.prototype.rows = function () {
    var S = this.S, r = this.rank(), out = [], n, p;
    for (n = 0; n < r.length; n++) {
      p = S.P[r[n]];
      out.push({ n: p.n, st: p.q ? 3 : 0, pts: p.h, ic: p.fin ? "🏁" : p.q ? "❓" : "🏃" });
    }
    return out;
  };
  Engine.prototype.snap = function () {
    var S = this.S, P = [], i, p;
    for (i = 0; i < S.P.length; i++) {
      p = S.P[i];
      P.push([p.n, p.h, p.fin, p.q ? 1 : 0, p.burn | 0, p.ok | 0, p.pw && !p.q && !p.fin ? 1 : 0, p.pb ? 1 : 0, p.pwAt ? Math.round(p.pwAt / 100) : 0]);
    }
    return {
      g: "parkour", x: ID, pace: 1, r: S.r, ph: S.ph, pt: Math.round(10 * S.pt) / 10, left: Math.max(0, Math.round(S.left)),
      tot: S.tot, goal: S.goal, ev: S.ev, cn: S.cn, fin: S.fin, ps: this.paused ? 1 : 0, pl: clamp(+(this.cfg && this.cfg.play) || 0, 0, 60), P: P
    };
  };

  var STEER = window.RC_STEER = window.RC_STEER || { x: 0, on: 0 };
  /* ---------- الرسم ---------- */
  function circle(c, x, y, r, f) {
    c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = f; c.fill();
  }
  function line(c, x1, y1, x2, y2) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  /* (x,y) موضع القدمين */
  function runner(c, x, y, s, col, air, t) {
    var sw = air ? 0.55 : Math.sin(t * 3) * 0.08;
    c.lineCap = "round";
    c.strokeStyle = "#23264a"; c.lineWidth = Math.max(2, s * 0.17);
    line(c, x - s * 0.12, y - s * 0.45, x - s * (0.18 + sw * 0.6), y - (air ? s * 0.18 : 0));
    line(c, x + s * 0.12, y - s * 0.45, x + s * (0.18 + sw * 0.6), y - (air ? s * 0.08 : 0));
    c.strokeStyle = col; c.lineWidth = s * 0.46;
    line(c, x, y - s * 0.86, x, y - s * 0.56);
    c.lineWidth = Math.max(2, s * 0.13);
    line(c, x - s * 0.2, y - s * 0.82, x - s * 0.46, y - s * (air ? 1.15 : 0.55));
    line(c, x + s * 0.2, y - s * 0.82, x + s * 0.46, y - s * (air ? 1.15 : 0.55));
    circle(c, x, y - s * 1.28, s * 0.32, "#f6c9a0");
    c.fillStyle = col; c.beginPath(); c.arc(x, y - s * 1.33, s * 0.33, 3.1416, 6.2832); c.fill();
    circle(c, x + s * 0.05, y - s * 1.24, s * 0.045, "#14213d");
    circle(c, x + s * 0.2, y - s * 1.24, s * 0.045, "#14213d");
  }
  function lift(k) { return [0, 1, 2, 1, 0, 2][k % 6]; }
  function gate(c, x, y, s) {
    c.strokeStyle = "#ffc400"; c.lineWidth = s * 0.22; c.lineCap = "butt";
    c.beginPath(); c.moveTo(x - s * 0.8, y); c.lineTo(x - s * 0.8, y - s * 1.6);
    c.arc(x, y - s * 1.6, s * 0.8, 3.1416, 6.2832); c.lineTo(x + s * 0.8, y); c.stroke();
    c.fillStyle = "#fff3a0"; c.font = Math.round(s * 0.7) + "px Tahoma,Arial";
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(D.gate, x, y - s * 2.35);
  }
  /* مشهد الطالب: الكاميرا تتبع لاعبه */
  function scene(c, w, h, s, disp, me, t) {
    var goal = s.goal, md = me >= 0 ? disp[me] : 0, i, k;
    var W = WORLDS[Math.min(NW - 1, Math.floor(NW * md / goal))];
    var gap = clamp(w / 4.2, 74, 150), cam = md * gap - w * 0.3;
    var base = h * 0.74, step = h * 0.07, sz = clamp(h * 0.17, 20, 42);
    function px(v) { return v * gap - cam; }
    function py(v) {
      var a = Math.floor(v), f = v - a;
      return base - (lift(a) * (1 - f) + lift(a + 1) * f) * step;
    }
    c.fillStyle = W.sky; c.fillRect(0, 0, w, h);
    for (i = 0; i < 7; i++) {
      var hx = ((i * 190 - cam * 0.3) % 1330 + 1330) % 1330 - 190;
      circle(c, hx, h * 0.98, h * (0.3 + 0.07 * (i % 3)), W.far);
    }
    if (W.stars) for (i = 0; i < 30; i++) circle(c, (i * 97) % w, (i * 53) % (h * 0.6), 1.4, "#fff");
    c.fillStyle = W.water; c.beginPath(); c.moveTo(0, h);
    for (i = 0; i <= w + 14; i += 14) c.lineTo(i, h * 0.9 + 3 * Math.sin((i + cam) * 0.05 + t * 3));
    c.lineTo(w, h); c.closePath(); c.fill();
    var first = Math.max(0, Math.floor(cam / gap) - 1), last = Math.min(goal, Math.ceil((cam + w) / gap) + 1);
    for (k = first; k <= last; k++) {
      var x = px(k), y = py(k), pw = gap * 0.68;
      c.fillStyle = W.side; c.fillRect(x - pw / 2 + 3, y, pw - 6, h - y);
      c.fillStyle = k === goal ? "#ffc400" : W.top; c.fillRect(x - pw / 2, y, pw, Math.max(8, h * 0.05));
      c.fillStyle = "rgba(255,255,255,.85)"; c.font = "bold 11px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(k ? String(k) : "البداية", x, y + h * 0.11);
      if (k === goal) gate(c, x, y, sz);
    }
    var order = [], shown = 0;
    for (i = 0; i < s.P.length; i++) if (i !== me) order.push(i);
    if (me >= 0) order.push(me);
    var near = {};
    for (i = 0; i < order.length; i++) {
      var id = order[i], d = disp[id], mine = id === me;
      var X = px(d) + (mine ? STEER.on ? STEER.x * w * 0.16 : 0 : ((id % 5) - 2) * gap * 0.1);
      if (X < -sz || X > w + sz) continue;
      var slot = Math.round(d);
      near[slot] = (near[slot] || 0) + 1;
      if (!mine && (near[slot] > 3 || ++shown > 14)) continue;
      var f = d - Math.floor(d), air = f > 0.02 && f < 0.98;
      var Y = py(d) - (air ? Math.sin(f * 3.1416) * h * 0.2 : 0);
      var S = mine ? sz : sz * 0.7;
      c.globalAlpha = mine ? 1 : 0.6;
      fig(c, X, Y, S, COL[id % COL.length], air, t + id);
      c.globalAlpha = 1;
      c.font = "bold " + (mine ? 14 : 10) + "px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = mine ? "#ffd23f" : "#fff"; c.strokeStyle = "rgba(0,0,0,.6)"; c.lineWidth = 3;
      var name = mine ? "أنت" : String(s.P[id][0]).slice(0, 8), ny = Y - S * 1.9 - (mine ? 0 : (near[slot] - 1) * 11);
      if (mine || (near[slot] <= 2 && Math.abs(d - md) > 0.5)) { c.strokeText(name, X, ny); c.fillText(name, X, ny); }
    }
    c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(8, 8, w - 16, 8);
    c.fillStyle = "#ffd23f"; c.fillRect(8, 8, (w - 16) * clamp(md / goal, 0, 1), 8);
    c.fillStyle = "#fff"; c.font = "bold 12px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "top";
    c.strokeStyle = "rgba(0,0,0,.6)"; c.lineWidth = 3;
    c.strokeText(D.stage + " " + W.n, w / 2, 20); c.fillText(D.stage + " " + W.n, w / 2, 20);
  }
  /* مشهد المعلم: مسار لكل طالب، الأول على اليمين من الأعلى، والسباق من اليمين إلى اليسار */
  function board(c, w, h, s, disp, t) {
    var n = s.P.length, cols = n > 24 ? 3 : n > 10 ? 2 : 1, rows = Math.max(1, Math.ceil(n / cols));
    var cw = w / cols, rh = Math.min(72, h / rows), order = [], i;
    for (i = 0; i < n; i++) order.push(i);
    order.sort(function (a, b) {
      return (s.P[a][2] || 999) - (s.P[b][2] || 999) || s.P[b][1] - s.P[a][1] || a - b;
    });
    c.fillStyle = "#16294f"; c.fillRect(0, 0, w, h);
    for (i = 0; i < n; i++) {
      var id = order[i], p = s.P[id];
      var x0 = w - (Math.floor(i / rows) + 1) * cw + 4, y0 = (i % rows) * rh + 2, lw = cw - 8, lh = rh - 4;
      var nameW = Math.min(100, lw * 0.3), tl = x0 + 26, tr = x0 + lw - nameW - 8, seg = (tr - tl) / NW, k;
      for (k = 0; k < NW; k++) {
        c.fillStyle = WORLDS[k].sky; c.fillRect(tr - (k + 1) * seg, y0, seg + 0.5, lh);
        c.fillStyle = WORLDS[k].top; c.fillRect(tr - (k + 1) * seg, y0 + lh * 0.82, seg + 0.5, lh * 0.18);
      }
      /* فواصل بين المنصات */
      for (k = 1; k < s.goal; k++) {
        c.fillStyle = "#1c5f9e"; c.fillRect(tr - (tr - tl) * k / s.goal - 1.5, y0 + lh * 0.82, 3, lh * 0.18);
      }
      c.fillStyle = "#ffc400"; c.fillRect(x0, y0, 26, lh);
      c.font = Math.round(clamp(lh * 0.5, 9, 18)) + "px Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = "#14213d"; c.fillText(p[2] ? ["🥇", "🥈", "🥉"][p[2] - 1] || "🏁" : "🏆", x0 + 13, y0 + lh / 2);
      var frac = clamp(disp[id] / s.goal, 0, 1), f = disp[id] - Math.floor(disp[id]), air = f > 0.02 && f < 0.98;
      var sz = clamp(lh * 0.55, 8, 30), X = tr - sz * 0.5 - frac * (tr - tl - sz);
      var Y = y0 + lh * 0.84 - (air ? Math.sin(f * 3.1416) * lh * 0.18 : 0);
      fig(c, X, Y, sz, COL[id % COL.length], air, t + id);
      c.fillStyle = "#fff"; c.font = "bold " + Math.round(clamp(lh * 0.42, 10, 17)) + "px Tahoma,Arial";
      c.textAlign = "right"; c.textBaseline = "middle";
      c.fillText(String(p[0]).slice(0, 12), x0 + lw - 2, y0 + lh * 0.34, nameW);
      c.fillStyle = "#ffd23f"; c.fillText(p[1] + "/" + s.goal, x0 + lw - 2, y0 + lh * 0.74, nameW);
    }
  }

  /* ---------- الواجهة (المعلم والطالب) ---------- */
  function View(host, o) {
    this.disp = [];
    this.run = null;
    FN.View.call(this, host, o);
    if (o.role !== "t" && this.box) { this.box.style.maxWidth = "680px"; this.box.style.margin = "0 auto"; }
  }
  inherit(View, FN.View.prototype);
  View.prototype.render = function (res) {
    var s = this.s, k = this.k, T = this.o.role === "t", me = this.myI(), p = me >= 0 ? s.P[me] : null, html = "", i;
    this.cv = null;
    if (s.ph === "champ") {
      this.box.innerHTML = '<div class="ko-main">' + (s.cn >= 0 ? KO.champHtml({ P: s.P, cn: s.cn, fin: s.fin }) : "") +
        (p ? '<p class="xt-c">' + D.reached + " " + p[1] + " من " + s.goal + "</p>" : "") + "</div>";
      this.sf("champ");
      this.fx.conf(60);
      return;
    }
    if (s.ph === "intro") {
      this.box.innerHTML = '<div class="ko-main"><div class="ko-ban"><div class="ko-rbn ko-big">' + D.icon + " " + D.name + '</div>' +
        "<p>" + D.intro + "</p></div></div>";
      return;
    }
    if (T) {
      this.box.innerHTML = '<div class="xt-th"><b class="xt-tm" data-tm></b><span>' + D.teach + '</span></div>' +
        '<div class="xt-tg"><canvas></canvas></div>' + (s.ps ? '<div class="ko-pause">إيقاف مؤقت</div>' : "");
    } else {
      if (res && res[0] === 1) {
        html = '<div class="xt-card"><div class="ko-rbn ko-big">' + (res[2] > 1 ? D.fast : D.ok) + "</div></div>";
      } else if (res && res[0] === 2) {
        html = '<div class="xt-card rk-bad"><div class="ko-rbn">إجابة خاطئة</div><p>تابع بعد <b data-cd>3</b></p></div>';
      } else if (k && k.fin) {
        html = '<div class="xt-card"><div class="ko-rbn ko-big">🏁 ' + D.done + ' المركز ' + k.fin + "</div></div>";
      } else if (k && k.id) {
        var sent = this.sent["a" + k.id], ops = "";
        for (i = 0; i < k.o.length; i++) {
          ops += '<button type="button" class="ko-op" data-k="' + i + '" style="background:' + OPC[i % 4] + '"' + (sent ? " disabled" : "") +
            "><span>" + LT[i] + "</span><em>" + esc(k.o[i]) + "</em></button>";
        }
        html = '<div class="ko-q"><div class="ko-tbar"><i data-tb></i></div><div class="ko-qc"><div class="ko-lab">أجب ' + D.verb + ' <b data-tl></b></div>' +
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
  /* الطالب: المشهد 3D يملأ الشاشة كلها والسؤال يطفو فوقه في الأطراف، والوسط يبقى مكشوفًا للعب */
  View.prototype.fullOn = function () {
    var on = this.o.role !== "t" && !!(window.RC_MODE3D && window.RC_MODE3D()) && !!window.THREE;
    this.box.classList.toggle("arc3d", !!on);
    window.RC_FULL = on ? 1 : 0;
  };
  View.prototype.paint = function (dt) {
    var s = this.s, cv = this.cv, i, d, to;
    if (!cv || !s) return;
    for (i = 0; i < s.P.length; i++) {
      to = s.P[i][1];
      d = this.disp[i];
      if (d == null || this.run !== s.r || to < d) d = to;
      else d = Math.min(to, d + dt * 2.2);
      this.disp[i] = d;
    }
    this.run = s.r;
    var box = cv.parentNode, w = box.clientWidth, h = box.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (!w || !h) return;
    if (w !== this.cw || h !== this.ch) {
      this.cw = w; this.ch = h;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var c = cv.getContext("2d"), t = now() % 1e6 / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.o.role === "t") board(c, w, h, s, this.disp, t);
    else scene(c, w, h, s, this.disp, this.myI(), t);
  };
  /* وضع اللعب: شاشة كاملة، الطالب يتحكم بلاعبه (تحريك + زر فعل) ويجمع النجوم ويتفادى العوائق.
     نجوم كافية = خطوة، أكثر = خطوتان */
  /* ===== العرض الثلاثي الأبعاد لشاشة اللعب (نفس منطق اللعب، يُرسم بـ THREE) ===== */
  function mk3d(canvas, A, id) {
    var T = THREE, i, R = new T.WebGLRenderer({ canvas: canvas, antialias: false });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    var sc = new T.Scene(), bg = parseInt(A.bg[0].slice(1), 16), HW = 5;
    sc.background = new T.Color(bg); sc.fog = new T.Fog(bg, 16, 46);
    sc.add(new T.AmbientLight(0xffffff, 0.8));
    var dl = new T.DirectionalLight(0xffffff, 0.8); dl.position.set(3, 8, 5); sc.add(dl);
    var cam = new T.PerspectiveCamera(58, 1, 0.1, 80);
    var M = function (c, o) { return new T.MeshLambertMaterial(o ? { color: c, emissive: o } : { color: c }); };
    var ground = new T.Mesh(new T.PlaneGeometry(HW * 2 + 6, 130), M(parseInt(A.bg[1].slice(1), 16)));
    ground.rotation.x = -Math.PI / 2; ground.position.z = -45; sc.add(ground);
    var sideC = A.side === "#ffffff" ? 0xe8e8e8 : parseInt(A.side.slice(1), 16);
    [-1, 1].forEach(function (sx) {
      var wl = new T.Mesh(new T.BoxGeometry(2, 2.4, 130), M(sideC)); wl.position.set(sx * (HW + 2.2), 1.2, -45); sc.add(wl);
    });
    var strips = [];
    for (i = 0; i < 14; i++) {
      var st = new T.Mesh(new T.BoxGeometry(0.25, 0.03, 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
      st.position.y = 0.02; sc.add(st); strips.push(st);
    }
    var pm = new T.Group(), body;
    if (id === "riverraid") {
      body = new T.Mesh(new T.ConeGeometry(0.45, 2, 8), M(0xffd23f)); body.rotation.x = -Math.PI / 2; pm.add(body);
      var wg = new T.Mesh(new T.BoxGeometry(2.4, 0.08, 0.7), M(0xe5484d)); wg.position.z = 0.4; pm.add(wg);
    } else if (id === "goldgoal") {
      body = new T.Mesh(new T.SphereGeometry(0.6, 14, 12), M(0xffffff)); body.position.y = 0.3; pm.add(body);
      var pt = new T.Mesh(new T.SphereGeometry(0.62, 6, 5), new T.MeshBasicMaterial({ color: 0x14213d, wireframe: true })); pt.position.y = 0.3; pm.add(pt);
    } else {
      var c1 = id === "adv" ? 0x2dd4bf : 0x2a4a8a;
      body = new T.Mesh(new T.CylinderGeometry(0.4, 0.5, 1.3, 10), M(c1)); body.position.y = 0.7; pm.add(body);
      var hd = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), M(id === "adv" ? 0xc8d0dc : 0xf1c19a)); hd.position.y = 1.65; pm.add(hd);
      var sw = new T.Mesh(new T.BoxGeometry(0.12, 0.12, 1.5), M(0xe8f0ff, 0x667799)); sw.position.set(0.6, 1.0, -0.7); pm.add(sw);
      if (id === "adv") { var shd = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.1, 10), M(0x14b8a6)); shd.rotation.z = Math.PI / 2; shd.position.set(-0.6, 0.9, 0); pm.add(shd); }
    }
    sc.add(pm);
    var geo = { st: new T.OctahedronGeometry(0.5), fo: new T.BoxGeometry(1.2, 1.2, 1.2), fo2: new T.ConeGeometry(0.7, 1.4, 6), sh: new T.CylinderGeometry(0.12, 0.12, 1, 6) };
    var mats = { st: new T.MeshBasicMaterial({ color: id === "riverraid" ? 0x3df08a : 0xffd23f }), fo: M(0xd83a3a, 0x330000), fo2: M(0x8a2be2, 0x220033), sh: new T.MeshBasicMaterial({ color: 0xfff4a0 }) };
    var pool = {}, seen = {}, uid = 0;
    function mesh(o, kind) {
      if (!o.id) o.id = ++uid;
      var m = pool[o.id];
      if (!m) {
        m = pool[o.id] = new T.Mesh(kind === "fo" && (o.id % 2) ? geo.fo2 : geo[kind], kind === "fo" && (o.id % 2) ? mats.fo2 : mats[kind]);
        if (kind === "sh") m.rotation.x = Math.PI / 2;
        sc.add(m);
      }
      seen[o.id] = 1;
      return m;
    }
    return {
      size: function (w, h) { R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
      draw: function (G, py, t, scroll) {
        var k, o, m, zf = function (y) { return -(1 - y / py) * 38; }, px = (G.x - 0.5) * 2 * HW;
        seen = {};
        for (k = 0; k < G.st.length; k++) { o = G.st[k]; m = mesh(o, "st"); m.position.set((o.x - 0.5) * 2 * HW, 0.8, zf(o.y)); m.rotation.y = t * 3; }
        for (k = 0; k < G.fo.length; k++) { o = G.fo[k]; m = mesh(o, "fo"); m.position.set((o.x - 0.5) * 2 * HW, 0.7, zf(o.y)); m.rotation.y = t; }
        for (k = 0; k < G.sh.length; k++) { o = G.sh[k]; m = mesh(o, "sh"); m.position.set((o.x - 0.5) * 2 * HW, 0.9, zf(o.y)); }
        for (k in pool) if (!seen[k]) { sc.remove(pool[k]); delete pool[k]; }
        var pv = px - pm.position.x;
        pm.position.set(px, id === "riverraid" ? 1.1 + Math.sin(t * 4) * 0.1 : 0.05, 0);
        pm.rotation.z = -pv * 0.6; pm.rotation.y = G.hit > 0 ? Math.sin(t * 80) * 0.4 : 0;
        pm.visible = G.inv <= 0 || Math.floor(t * 14) % 2 === 0;
        for (k = 0; k < strips.length; k++) strips[k].position.set(0, 0.02, ((k * 4.3 + scroll * 0.06) % 60) - 52);
        cam.position.set(px * 0.35, 7, 12); cam.lookAt(px * 0.2, 0.3, -8);
        R.render(sc, cam);
      },
      dispose: function () { try { R.dispose(); R.forceContextLoss && R.forceContextLoss(); } catch (e) {} }
    };
  }
  var ARC = {
    riverraid: { pl: "✈️", foe: ["🚢", "🚁", "💣"], star: "⛽", act: "🚀", lab: "أطلق", bg: ["#2a9be8", "#0c4a8a"], side: "#2f7d3a", hint: "حرّك طائرتك والتقط الوقود وأطلق على الأعداء" },
    prince: { pl: "🤺", foe: ["🔥", "🗡️", "🪤"], star: "💎", act: "⚔️", lab: "اضرب", bg: ["#e6b567", "#7a4a1c"], side: "#5a3a1a", hint: "حرّك الأمير والتقط الجواهر واضرب الفخاخ" },
    quest: { pl: "🦸", foe: ["🪵", "🪨", "🌵"], star: "⭐", act: "⚔️", lab: "اضرب", bg: ["#6ec6ff", "#5fbf4a"], side: "#b5763a", hint: "حرّك بطلك واجمع النجوم وتفادَ العقبات", act3: "🦘", lab3: "اقفز", hint3: "اضغط في أي مكان لتقفز فوق العقبات" },
    carrace: { pl: "🏎️", foe: ["🔴", "🟣", "🟠"], star: "⭐", act: "💥", lab: "أطلق", bg: ["#454a5a", "#2b2f3b"], side: "#ef4444", hint: "قُد سيارتك وتفادَ الكرات والتقط النجوم" },
    icy: { pl: "🧗", foe: ["🪨", "🧊", "❄️"], star: "⭐", act: "⛏️", lab: "اكسر", bg: ["#dff2ff", "#8fc4ea"], side: "#5fa8dd", hint: "اصعد وتفادَ العقبات والتقط النجوم" },
    obst: { pl: "🏃", foe: ["🔴", "🟣", "🟠"], star: "⭐", act: "👊", lab: "ادفع", bg: ["#ff7ab8", "#4fb3ff"], side: "#ffe14a", hint: "اركض وتفادَ الكرات والتقط النجوم" },
    goldgoal: { pl: "⚽", foe: ["🧱", "🚧", "👟"], star: "🏅", act: "🦵", lab: "اركل", bg: ["#3cbf5e", "#1c7a36"], side: "#ffffff", hint: "راوغ بالكرة والتقط الميداليات واركل المدافعين" },
    adv: { pl: "🛡️", foe: ["👾", "☄️", "💀"], star: "✨", act: "⚔️", lab: "اضرب", bg: ["#3b2a7a", "#0b0618"], side: "#2dd4bf", hint: "حرّك فارسك والتقط البلورات واضرب الوحوش" }
    ,
    blocks: { pl: "🧩", foe: ["🟥", "🟦", "🟨"], star: "⭐", act: "💥", lab: "فجّر", bg: ["#6ab8ff", "#1a3f8a"], side: "#1e66f5", hint: "حرّك القطعة والتقط النجوم وفجّر البلوكات" },
    chest: { pl: "🧳", foe: ["🕸️", "🪨", "🦂"], star: "🪙", act: "🗝️", lab: "افتح", bg: ["#3b3a5c", "#1a1a2e"], side: "#f0a500", hint: "اجمع العملات والمفاتيح وتجنّب العقبات" },
    carball: { pl: "🚗", foe: ["🧱", "🛢️", "🚧"], star: "🏅", act: "💨", lab: "دفع", bg: ["#4aa3ff", "#1c3f6e"], side: "#2c7be5", hint: "حرّك السيارة وادفع الكرة نحو المرمى" },
    climb: { pl: "🧗", foe: ["🪨", "❄️", "🌨️"], star: "🧊", act: "🪓", lab: "اقطع", bg: ["#a8dcff", "#2c6fb0"], side: "#6b5a3a", hint: "تسلّق واجمع الجليد وتجنّب الصخور" },
    ludo: { pl: "🎲", foe: ["🌀", "⛔", "🔻"], star: "⭐", act: "🎯", lab: "ارمِ", bg: ["#ff8fc0", "#6a1a3a"], side: "#e0507a", hint: "تقدّم على اللوحة والتقط النجوم وتجنّب العوائق" }
  };
  View.prototype.playStop = function (hide) {
    if (this.pl && hide) this.pl.style.display = "none";
    this.pOn = 0; this.pSent = 0; STEER.on = 0; STEER.x = 0;
    if (this.m3) { this.m3.dispose(); this.m3 = null; }
    if (this.c3 && this.c3.parentNode) this.c3.parentNode.removeChild(this.c3);
    this.c3 = null;
    var c2 = this.pl && this.pl.querySelector("[data-c2]"); if (c2) c2.style.visibility = "visible";
  };
  View.prototype.arcR = function (A, pl) {
    if (this.m3) { this.m3.dispose(); this.m3 = null; }
    if (this.c3 && this.c3.parentNode) this.c3.parentNode.removeChild(this.c3);
    this.c3 = null;
    var c2 = pl.querySelector("[data-c2]"), col = pl.querySelector("[data-col]");
    c2.style.visibility = "visible";
    pl.style.background = "#050819"; window.RC_PLAYING = 0; this.pw = 0;
    try {
      var ok3 = window.THREE && window.RC_MODE3D && window.RC_MODE3D();
      var wid = ID === "riverraid" ? "rr" : ID === "prince" ? "pp" : ID === "obst" ? "ob" : ID === "quest" ? "qs" : ID === "carrace" ? "ca" : ID === "icy" ? "ic" : "";
      if (ok3 && wid && window.RC_WORLD && window.RC_WORLD.id === wid) {
        /* نفس مشهد اللعبة الحقيقي بالتحكم الكامل */
        window.RC_PLAYING = 1; this.pw = 1; pl.style.background = "transparent";
        window.RC_WORLD.begin();
        c2.style.visibility = "hidden";
        this.m3 = { size: function () {}, draw: function (G, py, t) { window.RC_WORLD.draw(G, py, t); }, dispose: function () { try { window.RC_WORLD.end(); } catch (e) {} window.RC_PLAYING = 0; } };
      } else if (ok3) {
        var c3 = document.createElement("canvas");
        c3.style.cssText = "width:100%;height:100%;display:block;position:absolute;left:0;top:0";
        col.insertBefore(c3, col.firstChild);
        this.c3 = c3; this.m3 = mk3d(c3, A, ID);
        c2.style.visibility = "hidden";
      }
    } catch (e) { this.m3 = null; }
  };
  View.prototype.play = function (dt) {
    if (ID === "goldgoal" || ID === "adv") return; /* هاتان اللعبتان تلعبان مكافأتهما داخل مشهدهما الأصلي */
    var s = this.s, me = this.myI(), p = me >= 0 && s ? s.P[me] : null;
    var on = !!(p && p[6] && s.ph === "run" && !s.ps && this.o.role !== "t" && !(this.k && this.k.id));
    var pl = this.pl, self = this, A = ARC[ID] || ARC.prince;
    if (!on) { if (pl && this.pOn) this.playStop(1); return; }
    if (!pl) {
      pl = this.pl = document.createElement("div");
      pl.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#050819;touch-action:none;user-select:none;-webkit-user-select:none;direction:ltr;display:none";
      pl.innerHTML = '<div data-col style="position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%)">' +
        '<canvas data-c2 style="width:100%;height:100%;display:block;position:absolute;left:0;top:0"></canvas>' +
        '<div data-hd style="position:absolute;top:0;left:0;right:0;padding:58px 10px 8px;display:flex;justify-content:space-between;align-items:center;color:#fff;font:900 16px Tahoma,Arial;text-shadow:0 1px 3px #000;direction:rtl;pointer-events:none"><span data-sc style="direction:ltr;unicode-bidi:isolate"></span><span data-tm style="direction:ltr;unicode-bidi:isolate"></span></div>' +
        '<div data-ms style="position:absolute;top:92px;left:0;right:0;text-align:center;color:#ffe27a;font:900 15px Tahoma,Arial;text-shadow:0 1px 3px #000;direction:rtl;pointer-events:none"></div>' +
        '<div style="position:absolute;left:10px;bottom:14px;display:flex;gap:10px"><button data-l style="width:78px;height:78px;border-radius:50%;border:3px solid #fff;background:rgba(20,33,61,.72);color:#fff;font-size:34px">◀</button><button data-r style="width:78px;height:78px;border-radius:50%;border:3px solid #fff;background:rgba(20,33,61,.72);color:#fff;font-size:34px">▶</button></div>' +
        '<button data-a style="position:absolute;right:12px;bottom:14px;width:96px;height:96px;border-radius:50%;border:3px solid #fff;background:#e5484d;color:#fff;font:900 15px Tahoma,Arial;line-height:1.1;box-shadow:0 4px 14px #0008"></button></div>';
      document.body.appendChild(pl);
      var inp = this.inp = { l: 0, r: 0, tx: null, act: 0 };
      var hold = function (sel, k) {
        var el = pl.querySelector(sel);
        var on = function (e) { inp[k] = 1; inp.tx = null; if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
        var off = function (e) { inp[k] = 0; if (e.cancelable) e.preventDefault(); e.stopPropagation(); };
        el.addEventListener("touchstart", on, false); el.addEventListener("touchend", off, false); el.addEventListener("touchcancel", off, false);
        el.addEventListener("mousedown", on, false); el.addEventListener("mouseup", off, false); el.addEventListener("mouseleave", off, false);
      };
      hold("[data-l]", "l"); hold("[data-r]", "r"); hold("[data-a]", "act");
      var col = pl.querySelector("[data-col]");
      var mv = function (e) {
        if (e.target && e.target.tagName === "BUTTON") return;
        var r = col.getBoundingClientRect(), t = e.touches && e.touches[0] ? e.touches[0] : e;
        inp.tx = clamp((t.clientX - r.left) / r.width, 0.06, 0.94);
        if (e.cancelable) e.preventDefault();
      };
      col.addEventListener("touchstart", mv, false); col.addEventListener("touchmove", mv, false);
      col.addEventListener("mousedown", function (e) { self.drag = 1; mv(e); }, false);
      col.addEventListener("mousemove", function (e) { if (self.drag) mv(e); }, false);
      window.addEventListener("mouseup", function () { self.drag = 0; }, false);
      window.addEventListener("keydown", function (e) {
        if (!self.pOn) return;
        var k = e.keyCode;
        if (k === 37 || k === 65) { inp.l = 1; inp.tx = null; }
        if (k === 39 || k === 68) { inp.r = 1; inp.tx = null; }
        if (k === 32 || k === 13 || k === 38) { inp.act = 1; e.preventDefault(); }
      }, false);
      window.addEventListener("keyup", function (e) {
        var k = e.keyCode;
        if (k === 37 || k === 65) inp.l = 0;
        if (k === 39 || k === 68) inp.r = 0;
        if (k === 32 || k === 13 || k === 38) inp.act = 0;
      }, false);
      pl.querySelector("[data-a]").innerHTML = '<span style="font-size:32px">' + A.act + "</span><br>" + A.lab;
      pl.addEventListener("touchstart", function (e) { if (A.act3 && self.pw && e.target.tagName !== "BUTTON") inp.act = 1; }, false);
      pl.addEventListener("touchend", function () { if (A.act3) inp.act = 0; }, false);
    }
    if (!this.pOn) {
      this.pOn = 1; this.pSent = 0; this.pT = 0; this.m3 = null;
      this.arcR(A, pl);
      this.g = { x: 0.5, sh: [], fo: [], st: [], got: 0, hit: 0, inv: 0, cd: 0, spawn: 0.3, sspawn: 0.2, scroll: 0, fx: [] };
      if (A.act3) pl.querySelector("[data-a]").innerHTML = '<span style="font-size:32px">' + (this.pw ? A.act3 : A.act) + "</span><br>" + (this.pw ? A.lab3 : A.lab);
      this.sf("pick");
    }
    var G = this.g; window.RC_G = G; var inp = this.inp, total = Math.max(2, s.pl || 6), end = Math.max(1.5, total - 1);
    this.pT += dt;
    var playing = this.pT < end;
    pl.style.display = "block";
    var col = pl.querySelector("[data-col]"), vw = window.innerWidth, vh = window.innerHeight;
    col.style.width = "100%";
    var cv = pl.querySelector("canvas[data-c2]"), w = col.clientWidth, h = col.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var c = cv.getContext("2d"), i, o, u = w * 0.09, py = h * 0.78;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var need1 = Math.max(2, Math.round(total * 0.3)), need2 = Math.max(4, Math.round(total * 0.7));
    var diff = 1 + this.pT / total * 0.7;
    if (playing) {
      /* تحريك */
      if (inp.tx != null) G.x += (inp.tx - G.x) * Math.min(1, dt * 14);
      else G.x = clamp(G.x + ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * dt * 0.95, 0.06, 0.94);
      G.cd -= dt;
      if (inp.act && G.cd <= 0) { G.cd = 0.28; G.sh.push({ x: G.x, y: py - u }); this.sf("pop"); }
      G.spawn -= dt; G.sspawn -= dt;
      if (G.spawn <= 0) { G.spawn = (0.75 + Math.random() * 0.45) / diff; G.fo.push({ x: 0.1 + Math.random() * 0.8, y: -u, v: h * (0.28 + Math.random() * 0.1) * diff, e: A.foe[Math.floor(Math.random() * A.foe.length)] }); }
      if (G.sspawn <= 0) { G.sspawn = (0.5 + Math.random() * 0.4); G.st.push({ x: 0.1 + Math.random() * 0.8, y: -u, v: h * 0.3 }); }
      G.inv -= dt; G.scroll += dt * h * 0.3 * diff;
      for (i = G.sh.length - 1; i >= 0; i--) { G.sh[i].y -= dt * h * 1.1; if (G.sh[i].y < -u) G.sh.splice(i, 1); }
      for (i = G.fo.length - 1; i >= 0; i--) {
        o = G.fo[i]; o.y += o.v * dt;
        var dead = 0, j;
        for (j = G.sh.length - 1; j >= 0; j--) if (Math.abs(G.sh[j].x - o.x) * w < u * 0.9 && Math.abs(G.sh[j].y - o.y) < u * 0.9) { G.sh.splice(j, 1); dead = 1; break; }
        if (dead) { G.fx.push({ x: o.x * w, y: o.y, t: 0, e: "💥" }); G.fo.splice(i, 1); continue; }
        if (G.inv <= 0 && Math.abs(o.x - G.x) * w < u * 0.75 && Math.abs(o.y - py) < u * 0.8) {
          G.inv = 1.1; G.got = Math.max(0, G.got - 1); G.hit = 0.4; G.fx.push({ x: o.x * w, y: o.y, t: 0, e: "💥" }); G.fo.splice(i, 1);
          try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
          continue;
        }
        if (o.y > h + u) G.fo.splice(i, 1);
      }
      for (i = G.st.length - 1; i >= 0; i--) {
        o = G.st[i]; o.y += o.v * dt;
        if (Math.abs(o.x - G.x) * w < u * 0.85 && Math.abs(o.y - py) < u * 0.9) { G.got++; G.fx.push({ x: o.x * w, y: o.y, t: 0, e: "+1" }); G.st.splice(i, 1); this.sf("win"); continue; }
        if (o.y > h + u) G.st.splice(i, 1);
      }
    }
    G.hit -= dt;
    var tier = G.got >= need2 ? 2 : G.got >= need1 ? 1 : 0;
    if (!playing && !this.pSent) { this.pSent = 1; if (tier) this.o.send("p", tier, 0); this.sf(tier ? "win" : "wrong"); }
    /* رسم */
    if (this.m3) {
      this.m3.size(w, h);
      this.m3.draw(G, py, this.pT, G.scroll);
      c.clearRect(0, 0, w, h);
    } else {
    var gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, A.bg[0]); gr.addColorStop(1, A.bg[1]);
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = A.side; c.globalAlpha = 0.22; c.fillRect(0, 0, w * 0.05, h); c.fillRect(w * 0.95, 0, w * 0.05, h);
    c.globalAlpha = 0.12; c.fillStyle = "#fff";
    for (i = 0; i < 12; i++) c.fillRect(w * 0.5 - 2, ((i * h / 6 + G.scroll) % (h + 40)) - 40, 4, 24);
    c.globalAlpha = 1; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = Math.round(u * 1.1) + "px Tahoma,Arial";
    for (i = 0; i < G.st.length; i++) c.fillText(A.star, G.st[i].x * w, G.st[i].y);
    for (i = 0; i < G.fo.length; i++) c.fillText(G.fo[i].e, G.fo[i].x * w, G.fo[i].y);
    c.font = Math.round(u * 0.8) + "px Tahoma,Arial";
    for (i = 0; i < G.sh.length; i++) c.fillText(A.act, G.sh[i].x * w, G.sh[i].y);
    c.font = Math.round(u * 1.5) + "px Tahoma,Arial";
    if (G.inv <= 0 || Math.floor(this.pT * 14) % 2) c.fillText(A.pl, G.x * w + (G.hit > 0 ? Math.sin(this.pT * 90) * 4 : 0), py);
    c.font = "bold " + Math.round(u * 0.7) + "px Tahoma,Arial"; c.fillStyle = "#fff";
    for (i = G.fx.length - 1; i >= 0; i--) { o = G.fx[i]; o.t += dt; if (o.t > 0.6) { G.fx.splice(i, 1); continue; } c.globalAlpha = 1 - o.t / 0.6; c.fillText(o.e, o.x, o.y - o.t * 40); }
    c.globalAlpha = 1;
    }
    pl.querySelector("[data-sc]").innerHTML = A.star + " " + G.got + " / " + need1 + (tier ? " ✅" : "");
    pl.querySelector("[data-tm]").innerHTML = "⏱ " + Math.max(0, Math.ceil(end - this.pT)) + "s";
    pl.querySelector("[data-ms]").innerHTML = playing ? (this.pT < 2.5 ? (this.pw && A.hint3) || A.hint : "") : (tier ? "🎉 أحسنت! حصلت على " + (tier > 1 ? "خطوتين" : "خطوة") + " إضافية" : "حاول مرة أخرى في الجولة القادمة — استعد للسؤال");
    pl.querySelector("[data-l]").style.display = pl.querySelector("[data-r]").style.display = pl.querySelector("[data-a]").style.display = playing ? "block" : "none";
  };
  View.prototype.destroy = function () {
    window.RC_FULL = 0;
    if (this.pl && this.pl.parentNode) this.pl.parentNode.removeChild(this.pl);
    this.pl = null; STEER.on = 0; STEER.x = 0;
    FN.View.prototype.destroy.call(this);
  };
  View.prototype.loop = function () {
    var v = this, beep = -1;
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
        var ahead = 1, i;
        for (i = 0; i < s.P.length; i++) if (i !== me && s.P[i][1] > s.P[me][1]) ahead++;
        var info = D.unit + " " + s.P[me][1] + "/" + s.goal + " • مركزك " + ahead;
        if (ht.innerHTML !== info) ht.innerHTML = info;
      }
      var cd = v.box.querySelector("[data-cd]");
      if (cd) {
        var c = String(Math.max(1, Math.ceil(3 - (T - v.resAt) / 1000)));
        if (cd.innerHTML !== c) cd.innerHTML = c;
      }
      if (k && k.id && v.o.role !== "t") {
        var q = Math.max(0, (k.l || k.tt) - (T - v.kat) / 1000);
        var tb = v.box.querySelector("[data-tb]"), tl = v.box.querySelector("[data-tl]");
        if (tb) tb.style.width = Math.round(100 * clamp(q / (k.tt || 20), 0, 1)) + "%";
        if (tl && tl.innerHTML !== String(Math.ceil(q))) {
          tl.innerHTML = Math.ceil(q);
          if (q <= 5 && q > 0 && Math.ceil(q) !== beep) { beep = Math.ceil(q); v.sf("tick"); }
        }
      }
      try { v.play(dt); } catch (e) {}
      try { v.paint(dt); } catch (e) {}
    })();
  };


    var at = 0, i;
    for (i = 0; i < GAMES.length; i++) if (GAMES[i].id === "parkour" || (!at && GAMES[i].id === "lava")) at = i + 1;
    GAMES.splice(at || GAMES.length, 0, { id: ID, name: D.name, d: "k" });
    var engine = CONTEST.engine, view = CONTEST.view, thumb = CONTEST.thumb;
    CONTEST.engine = function (g, o) { return g === ID ? new Engine(o) : engine(g, o); };
    CONTEST.view = function (g, host, o) {
      if (g === ID) { FN.css(); return new View(host, o); }
      var cur = view(g, host, o);
      if (g !== "parkour" || !cur) return cur;
      /* صفحة الطالب القديمة تطلب parkour: نبدّل للعرض الخاص عند وصول x */
      var w = {}, k;
      for (k in cur) if (typeof cur[k] === "function") (function (k) {
        w[k] = function () { return cur[k] ? cur[k].apply(cur, arguments) : undefined; };
      })(k);
      w.set = function (s) {
        if (s && s.x === ID && !w.sw) {
          w.sw = 1;
          try { cur.destroy && cur.destroy(); FN.css(); cur = new View(host, o); } catch (e) {}
        }
        return cur.set.apply(cur, arguments);
      };
      Object.defineProperty ? Object.defineProperty(w, "s", { get: function () { return cur.s; } }) : 0;
      Object.defineProperty ? Object.defineProperty(w, "cv", { get: function () { return cur.cv; } }) : 0;
      Object.defineProperty ? Object.defineProperty(w, "dead", { get: function () { return cur.dead; } }) : 0;
      return w;
    };
    var th = thumbOf(D);
    CONTEST.thumb = function (g, c, w, h) {
      if (g !== ID) return thumb(g, c, w, h);
      th(c, w, h);
    };
  }

  makeRace({
    id: "quest", name: "مغامرة الأبطال 3D", icon: "🦸", gate: "🏰", bg: "#3f7fd0", src: "lab/thumb/quest.jpg", plane: 0,
    unit: "خطوة", stage: "المنطقة", verb: "لينطلق", ok: "🦸 انطلق!", fast: "⚡ انطلاقة سريعة!", done: "وصلت إلى القلعة!",
    arrive: " وصل إلى القلعة!", win: "انتهت المغامرة. ألف مبروك ", reached: "وصلت إلى الخطوة",
    teach: "كل بطل يعبر التلال والحفر بإجاباته حتى القلعة",
    intro: "كل إجابة صحيحة خطوة، والسريعة خطوتان.<br>بعدها تلعب ثواني: اضغط لتقفز فوق العقبات وتكسب خطوات إضافية.<br>الخطأ يوقفك 3 ثوانٍ، وأول من يصل يفوز.",
    worlds: [
      { n: "التلال الخضراء", sky: "#8fd3ff", far: "#7ccf7a", top: "#5fbf4a", side: "#b5763a", water: "#3d82cf" },
      { n: "وادي المغامرة", sky: "#ffd9a0", far: "#d99a5a", top: "#e6b04a", side: "#8a5a32", water: "#3d82cf" },
      { n: "طريق القلعة", sky: "#cfd8ff", far: "#8fa8d8", top: "#7cc6a0", side: "#5a6a9a", water: "#3d82cf" }
    ]
  });
  makeRace({
    id: "carrace", name: "سباق السيارات 3D", icon: "🏎️", gate: "🏁", bg: "#c81e3a", src: "lab/thumb/carrace.jpg", plane: 0,
    unit: "خطوة", stage: "المرحلة", verb: "لتنطلق", ok: "🏎️ انطلق!", fast: "⚡ انطلاقة سريعة!", done: "وصلت خط النهاية!",
    arrive: " وصل خط النهاية!", win: "انتهى السباق. ألف مبروك ", reached: "وصلت إلى الخطوة",
    teach: "كل طالب يقود سيارته بإجاباته حتى خط النهاية",
    intro: "كل إجابة صحيحة خطوة، والسريعة خطوتان.<br>بعدها تقود سيارتك ثواني: التقط النجوم وتفادَ الكرات لتكسب خطوات إضافية.<br>الخطأ يوقفك 3 ثوانٍ، وأول من يصل يفوز.",
    worlds: [
      { n: "بداية الحلبة", sky: "#4fb0ff", far: "#7ccf7a", top: "#454a5a", side: "#ef4444", water: "#3d82cf" },
      { n: "منتصف الحلبة", sky: "#a6e3ff", far: "#ffd98a", top: "#545a6c", side: "#ffd23f", water: "#3d82cf" },
      { n: "خط النهاية", sky: "#ffe8b8", far: "#9b8cff", top: "#454a5a", side: "#ffffff", water: "#3d82cf" }
    ]
  });
  makeRace({
    id: "icy", name: "تسلّق الجبل الجليدي 3D", icon: "🧗", gate: "🚩", bg: "#5fa8dd", src: "lab/thumb/icy.jpg", plane: 0,
    unit: "خطوة", stage: "المعسكر", verb: "لتصعد", ok: "🧗 اصعد!", fast: "⚡ صعود سريع!", done: "وصلت القمة!",
    arrive: " وصل القمة!", win: "انتهى التسلّق. ألف مبروك ", reached: "وصلت إلى الخطوة",
    teach: "كل طالب يتسلّق الجبل بإجاباته حتى القمة",
    intro: "كل إجابة صحيحة خطوة، والسريعة خطوتان.<br>بعدها تلعب ثواني: التقط النجوم وتفادَ الكرات واصعد السلالم لتكسب خطوات إضافية.<br>الخطأ يوقفك 3 ثوانٍ، وأول من يصل القمة يفوز.",
    worlds: [
      { n: "سفح الجبل", sky: "#8fd3ff", far: "#cfe8ff", top: "#eef6fb", side: "#8fd3ff", water: "#3d82cf" },
      { n: "الجروف الجليدية", sky: "#bfe0ff", far: "#a8c8e8", top: "#dff2ff", side: "#5fa8dd", water: "#3d82cf" },
      { n: "القمة", sky: "#dfe8ff", far: "#8fa8d8", top: "#ffffff", side: "#6f7d92", water: "#3d82cf" }
    ]
  });
  makeRace({
    id: "obst", name: "سباق العقبات 3D", icon: "🏃", gate: "🏁", bg: "#e0468c", svg: SVG.obst, plane: 0,
    unit: "خطوة", stage: "المرحلة", verb: "لتركض", ok: "🏃 انطلق!", fast: "⚡ انطلاقة سريعة!", done: "وصلت خط النهاية!",
    arrive: " وصل خط النهاية!", win: "انتهى السباق. ألف مبروك ", reached: "وصلت إلى الخطوة",
    teach: "كل طالب يركض بإجاباته ويتخطى العقبات حتى خط النهاية",
    intro: "كل إجابة صحيحة خطوة، والسريعة خطوتان.<br>بعدها تلعب ثواني: التقط النجوم وتفادَ الكرات لتكسب خطوات إضافية.<br>الخطأ يوقفك 3 ثوانٍ، وأول من يصل يفوز.",
    worlds: [
      { n: "بداية المضمار", sky: "#8fd3ff", far: "#7ccf7a", top: "#ff7ab8", side: "#c94f8c", water: "#3d82cf" },
      { n: "ساحة الكرات", sky: "#bfe9ff", far: "#ffd98a", top: "#ffe14a", side: "#c9a21f", water: "#3d82cf" },
      { n: "خط النهاية", sky: "#ffd6ea", far: "#9b8cff", top: "#3cc25e", side: "#2f8f4a", water: "#3d82cf" }
    ]
  });
  makeRace({
    id: "goldgoal", name: "الهدف الذهبي 3D", icon: "⚽", gate: "🥅", bg: "#2fa84f", svg: SVG.goldgoal, plane: 0,
    unit: "تمريرة", stage: "الشوط", verb: "لتمرّر الكرة", ok: "⚽ تمريرة!", fast: "⚡ تمريرة سريعة!", done: "سجّلت الهدف الذهبي!",
    arrive: " سجّل الهدف الذهبي!", win: "انتهى السباق. ألف مبروك ", reached: "وصلت إلى التمريرة",
    teach: "كل طالب يمرّر الكرة بإجاباته حتى يسجّل الهدف الذهبي",
    intro: "كل إجابة صحيحة تمرّر الكرة خطوة، والسريعة خطوتين.<br>الخطأ يوقفك 3 ثوانٍ.<br>أول من يصل إلى المرمى يسجّل الهدف الذهبي ويفوز.",
    worlds: [
      { n: "الملعب", sky: "#8fd3ff", far: "#7ccf7a", top: "#3cc25e", side: "#2f8f4a", water: "#1f7a3a" },
      { n: "نصف الملعب", sky: "#6fc0f5", far: "#5fbf6a", top: "#2fa84f", side: "#26803c", water: "#1f7a3a" },
      { n: "منطقة الجزاء", sky: "#ffe8b8", far: "#6fd07a", top: "#4fd06a", side: "#2f8f4a", water: "#1f7a3a" }
    ]
  });
  makeRace({
    id: "adv", name: "أصداء الأفق 3D", icon: "⚔️", gate: "👾", bg: "#2a1a5e", svg: SVG.adv, plane: 0,
    unit: "خطوة", stage: "المرحلة", verb: "لتتقدم", ok: "⚔️ تقدّم!", fast: "⚡ تقدّم سريع!", done: "هزمت زيروكس!",
    arrive: " هزم زيروكس!", win: "انتهت المغامرة. ألف مبروك ", reached: "وصلت إلى الخطوة",
    teach: "كل طالب يتقدم بإجاباته عبر أربع مراحل حتى يهزم زيروكس",
    intro: "مغامرة من أربع مراحل: السراديب، الجروف الجليدية، معركة الوحوش، ثم قلب السديم.<br>كل إجابة صحيحة خطوة، والسريعة خطوتان، والخطأ يوقفك 3 ثوانٍ.<br>أول من يهزم زيروكس يفوز.",
    worlds: [
      { n: "السراديب", sky: "#3a2f5c", far: "#54478a", top: "#9b8cff", side: "#4b3f99", water: "#1a1238", stars: 1 },
      { n: "الجروف الجليدية", sky: "#bfe8ff", far: "#e6f6ff", top: "#ffffff", side: "#8fc3e0", water: "#4aa3d8" },
      { n: "معركة الوحوش", sky: "#5a2a2a", far: "#8a3a3a", top: "#c0502f", side: "#6b2a1a", water: "#ff6a1f" },
      { n: "قلب السديم", sky: "#14083a", far: "#3b2a7a", top: "#c084fc", side: "#4a3d6b", water: "#0b0618", stars: 1 }
    ]
  });
  makeRace({
    id: "prince", name: "أمير فارس 3D", icon: "🗡️", gate: "👑", bg: "#c98a43", svg: SVG.pp, plane: 0,
    unit: "قفزة", stage: "القسم", verb: "لتقفز", ok: "🗡️ قفزة!", fast: "⚡ قفزة مزدوجة!", done: "فتحت بوابة القصر!",
    arrive: " فتح بوابة القصر!", win: "انتهت المغامرة. ألف مبروك ", reached: "قفزت",
    teach: "كل طالب يقفز ويجري على جدران القصر بإجاباته حتى يفتح البوابة الذهبية",
    intro: "أمير يجري في قصر قديم: كل إجابة صحيحة قفزة، والسريعة قفزتان، وأحيانًا يجري على الجدران.<br>الخطأ يوقفك 3 ثوانٍ وتصيبك الفخاخ.<br>أول من يفتح البوابة الذهبية يفوز.",
    worlds: [
      { n: "ممرات القصر", sky: "#f3c98a", far: "#d9a45c", top: "#e8c27a", side: "#a8743a", water: "#5a3a1a" },
      { n: "الأسطح والأبراج", sky: "#ff9f6b", far: "#c9703f", top: "#e0a060", side: "#8a5230", water: "#3a2216" },
      { n: "قاعة العرش", sky: "#3a2a5a", far: "#5a4380", top: "#ffd23f", side: "#6a4a2a", water: "#140a22", stars: 1 }
    ]
  });
  makeRace({
    id: "riverraid", name: "RIVER RAID 3D", icon: "✈️", gate: "🌉", bg: "#2c8fd6", svg: SVG.rr, plane: 1,
    unit: "جسر", stage: "الجسر", verb: "لتحلّق", ok: "✈️ تقدّم!", fast: "⚡ اندفاع!", done: "دمّرت الجسر الأخير!",
    arrive: " دمّر الجسر الأخير!", win: "انتهت المهمة. ألف مبروك ", reached: "قطعت",
    teach: "كل طالب يحلّق بإجاباته فوق النهر حتى يدمّر الجسر الأخير",
    intro: "حلّق فوق النهر: كل إجابة صحيحة تقدّمك، والسريعة تدفعك أبعد، وتُسقط ما أمامك من أعداء.<br>الخطأ يصيب طائرتك فتتوقف 3 ثوانٍ.<br>أول من يدمّر الجسر الأخير يفوز.",
    worlds: [
      { n: "النهر", sky: "#8fd3ff", far: "#6fbf6a", top: "#5cb947", side: "#8a5a32", water: "#2f8fe0" },
      { n: "الوادي", sky: "#ffd59a", far: "#c9a46a", top: "#d9b25c", side: "#8a5a32", water: "#2f8fe0" },
      { n: "الجسور", sky: "#9ab0c8", far: "#7a8aa0", top: "#9aa3ad", side: "#59606b", water: "#2a6fb0" }
    ]
  });

  function tileSvg(c1, c2, e) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/><text x="80" y="62" font-size="46" text-anchor="middle">' + e + '</text></svg>';
  }

  makeRace({
    id: "blocks3", name: "تفجير البلوكات 3D", icon: "🧩", gate: "💥", bg: "#1e66f5", svg: tileSvg("#6ab8ff", "#1a3f8a", "🧩"), plane: 0,
    unit: "صف", stage: "المرحلة", verb: "لتفجّر الصفوف", ok: "💥 انفجار!", fast: "⚡ انفجار مزدوج!", done: "فجّرت آخر الصفوف!",
    arrive: " فجّر آخر الصفوف!", win: "انتهت اللعبة. ألف مبروك ", reached: "فجّرت",
    teach: "كل طالب يفجّر البلوكات بإجاباته حتى يصل إلى آخر المراحل",
    intro: "كل إجابة صحيحة تفجّر صفًّا، والسريعة تفجّر صفين.<br>الخطأ يوقفك 3 ثوانٍ.<br>أول من يصل إلى آخر المراحل يفوز.",
    worlds: [
      { n: "لوحة الألوان", sky: "#6ab8ff", far: "#4a8fe0", top: "#ffd23f", side: "#c9a010", water: "#1a3f8a" },
      { n: "الأعمدة", sky: "#c0a2ff", far: "#8f6fe0", top: "#ff6fb1", side: "#b0457a", water: "#2a1a5a", stars: 1 }
    ]
  });
  makeRace({
    id: "chest", name: "الصندوق الذهبي 3D", icon: "🎁", gate: "🗝️", bg: "#f0a500", svg: tileSvg("#ffd23f", "#b07a00", "🎁"), plane: 0,
    unit: "مفتاح", stage: "القفل", verb: "لتفتح القفل", ok: "🗝️ مفتاح!", fast: "⚡ مفتاح ذهبي!", done: "فتحت الصندوق الذهبي!",
    arrive: " فتح الصندوق الذهبي!", win: "انتهت المغامرة. ألف مبروك ", reached: "فتحت",
    teach: "كل طالب يجمع المفاتيح بإجاباته حتى يفتح الصندوق الذهبي",
    intro: "كل إجابة صحيحة تضيف مفتاحًا، والسريعة مفتاحين.<br>الخطأ يوقفك 3 ثوانٍ.<br>أول من يفتح الصندوق يفوز.",
    worlds: [
      { n: "الكهف", sky: "#3b3a5c", far: "#5a567f", top: "#b08a3a", side: "#6b4e1f", water: "#1a1a2e", stars: 1 },
      { n: "المعبد", sky: "#ffe0a0", far: "#d9a45c", top: "#e8c27a", side: "#a8743a", water: "#5a3a1a" }
    ]
  });
  makeRace({
    id: "carball", name: "كرة السيارات 3D", icon: "🚗", gate: "🥅", bg: "#2c7be5", svg: tileSvg("#4aa3ff", "#1c3f6e", "🚗"), plane: 0,
    unit: "دفعة", stage: "الشوط", verb: "لتدفع الكرة", ok: "🚗 دفعة!", fast: "💨 دفعة قوية!", done: "سجّلت الهدف!",
    arrive: " سجّل الهدف!", win: "انتهت المباراة. ألف مبروك ", reached: "دفعت",
    teach: "كل طالب يدفع الكرة بسيارته بإجاباته حتى يسجّل الهدف",
    intro: "كل إجابة صحيحة تدفع الكرة خطوة، والسريعة خطوتان.<br>الخطأ يوقفك 3 ثوانٍ.<br>أول من يسجّل يفوز.",
    worlds: [
      { n: "ملعب الأسفلت", sky: "#9fd8ff", far: "#7aa9d6", top: "#4b5563", side: "#2f3640", water: "#1f2937" },
      { n: "الساحة الكبرى", sky: "#ffb37a", far: "#e0884f", top: "#3cbf5e", side: "#2f8f4a", water: "#1c5a2c", stars: 1 }
    ]
  });
  makeRace({
    id: "climb", name: "تسلّق الجبل 3D", icon: "🏔️", gate: "🚩", bg: "#7fb8e8", svg: tileSvg("#a8dcff", "#2c6fb0", "🏔️"), plane: 0,
    unit: "خطوة", stage: "الارتفاع", verb: "لتتسلّق", ok: "🧗 تسلّق!", fast: "⚡ تسلّق سريع!", done: "وصلت إلى القمة!",
    arrive: " وصل إلى القمة!", win: "انتهى التسلّق. ألف مبروك ", reached: "تسلّقت",
    teach: "كل طالب يتسلّق الجبل بإجاباته حتى يصل إلى القمة",
    intro: "كل إجابة صحيحة تقدّمك خطوة، والسريعة خطوتان.<br>الخطأ يوقفك 3 ثوانٍ بسبب الانزلاق.<br>أول من يصل إلى القمة يفوز.",
    worlds: [
      { n: "سفح الجبل", sky: "#a8dcff", far: "#6fa37a", top: "#8ad36a", side: "#6b5a3a", water: "#2c6fb0" },
      { n: "الثلوج", sky: "#dff3ff", far: "#c6e6f7", top: "#ffffff", side: "#9fc8e0", water: "#4aa3d8" },
      { n: "القمة", sky: "#2a3a6e", far: "#4a5a8e", top: "#f5f8ff", side: "#8a9ab8", water: "#1a2440", stars: 1 }
    ]
  });
  makeRace({
    id: "ludo3", name: "لودو ستار 3D", icon: "🎲", gate: "🏁", bg: "#e0507a", svg: tileSvg("#ff8fc0", "#6a1a3a", "🎲"), plane: 0,
    unit: "خطوة", stage: "الدورة", verb: "لتتقدّم", ok: "🎲 تقدّم!", fast: "⚡ قفزة نجمية!", done: "وصلت إلى النجمة!",
    arrive: " وصل إلى النجمة!", win: "انتهى السباق. ألف مبروك ", reached: "تقدّمت",
    teach: "كل طالب يتقدّم على لوحة لودو بإجاباته حتى يصل إلى النجمة",
    intro: "كل إجابة صحيحة تقدّمك، والسريعة تقفز خطوتين.<br>الخطأ يوقفك 3 ثوانٍ.<br>أول من يصل إلى النجمة يفوز.",
    worlds: [
      { n: "الساحة الملوّنة", sky: "#ffe0f0", far: "#f0a0c8", top: "#ff6fb1", side: "#b0457a", water: "#6a1a3a" },
      { n: "الدائرة الكبرى", sky: "#d0f0ff", far: "#90c8f0", top: "#27c8ff", side: "#1a7fb0", water: "#0a3a5a", stars: 1 }
    ]
  });

  /* ---------- ملعب الأبطال: فريقان بمحرك حرب القلاع (كل إجابة صحيحة تسديدة على مرمى الخصم) ---------- */
  (function () {
    var ID = "ftb", D = { bg: "#1f8f3a", svg: SVG.ftb };
    function Engine(o) {
      FN.Castle.call(this, o);
      this.S.g = "castle";
    }
    inherit(Engine, FN.Castle.prototype);
    Engine.prototype.snap = function () {
      var r = FN.Castle.prototype.snap.call(this);
      r.fb = 1;
      return r;
    };
    Engine.prototype.winSay = function (n) {
      var w = this.S.wt;
      return (w < 0 ? "تعادل الفريقان" : "فاز الفريق " + (w ? "الأزرق" : "الأحمر")) + ". وأفضل مسدّد " + n;
    };
    var at = 0, i;
    for (i = 0; i < GAMES.length; i++) if (GAMES[i].id === "castle") at = i + 1;
    GAMES.splice(at || GAMES.length, 0, { id: ID, name: "ملعب الأبطال 3D (فريقان)", d: "k" });
    var engine = CONTEST.engine, view = CONTEST.view, thumb = CONTEST.thumb, th = thumbOf(D);
    CONTEST.engine = function (g, o) { return g === ID ? new Engine(o) : engine(g, o); };
    CONTEST.view = function (g, host, o) { return view(g === ID ? "castle" : g, host, o); };
    CONTEST.thumb = function (g, c, w, h) { if (g !== ID) return thumb(g, c, w, h); th(c, w, h); };
  })();
})();
