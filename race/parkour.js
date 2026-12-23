/* باركور المراحل (2D خفيفة) — لعبة إضافية بصيغة ES5 لتعمل على الأجهزة القديمة.
   تعتمد على محرك الألعاب الفردية الموجود (FN.Lava / FN.View) وتُسجَّل في قائمة الألعاب. */
(function () {
  if (!window.GAMES || !window.CONTEST || !window.FN) return;
  var ID = "parkour", esc = KO.esc, COL = KO.AVC, OPC = KO.OPC, LT = KO.LT;
  var Base = FN.Lava.prototype;
  var WORLDS = [
    { n: "الغابة", sky: "#8fd3ff", far: "#bfe8a8", top: "#5cb947", side: "#8a5a32", water: "#2f8fe0" },
    { n: "الصحراء", sky: "#ffd59a", far: "#efb86a", top: "#f2c75c", side: "#b5702f", water: "#ff6a1f" },
    { n: "الفضاء", sky: "#1b1f4e", far: "#343a80", top: "#9b8cff", side: "#4b3f99", water: "#0b0d26" }
  ];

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
    if (p.h >= S.goal && !p.fin) {
      p.fin = ++S.fc;
      this.evt("f", i, p.fin);
      this.sfx("win");
      this.say(p.n + " وصل إلى البوابة الذهبية!");
      if (S.fc >= Math.min(3, S.P.length) && !S.endAt) S.endAt = S.pt + 4;
    }
    return jump;
  };
  Engine.prototype.onBad = function (i, p) { p.burn++; };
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
  Engine.prototype.winSay = function (n) { return "انتهى الباركور. ألف مبروك " + n; };
  Engine.prototype.info = function () {
    var S = this.S;
    return S.ph === "champ" ? "البطل" : "المنصات " + S.goal + " • " + clock(S.left);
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
      P.push([p.n, p.h, p.fin, p.q ? 1 : 0]);
    }
    return {
      g: ID, pace: 1, r: S.r, ph: S.ph, pt: Math.round(10 * S.pt) / 10, left: Math.max(0, Math.round(S.left)),
      tot: S.tot, goal: S.goal, ev: S.ev, cn: S.cn, fin: S.fin, ps: this.paused ? 1 : 0, P: P
    };
  };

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
    c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("🏆", x, y - s * 2.35);
  }
  /* مشهد الطالب: الكاميرا تتبع لاعبه */
  function scene(c, w, h, s, disp, me, t) {
    var goal = s.goal, md = me >= 0 ? disp[me] : 0, i, k;
    var W = WORLDS[Math.min(2, Math.floor(3 * md / goal))];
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
    if (W === WORLDS[2]) for (i = 0; i < 30; i++) circle(c, (i * 97) % w, (i * 53) % (h * 0.6), 1.4, "#fff");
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
      var X = px(d) + (mine ? 0 : ((id % 5) - 2) * gap * 0.1);
      if (X < -sz || X > w + sz) continue;
      var slot = Math.round(d);
      near[slot] = (near[slot] || 0) + 1;
      if (!mine && (near[slot] > 3 || ++shown > 14)) continue;
      var f = d - Math.floor(d), air = f > 0.02 && f < 0.98;
      var Y = py(d) - (air ? Math.sin(f * 3.1416) * h * 0.2 : 0);
      var S = mine ? sz : sz * 0.7;
      c.globalAlpha = mine ? 1 : 0.6;
      runner(c, X, Y, S, COL[id % COL.length], air, t + id);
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
    c.strokeText("مرحلة " + W.n, w / 2, 20); c.fillText("مرحلة " + W.n, w / 2, 20);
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
      var nameW = Math.min(100, lw * 0.3), tl = x0 + 26, tr = x0 + lw - nameW - 8, seg = (tr - tl) / 3, k;
      for (k = 0; k < 3; k++) {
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
      runner(c, X, Y, sz, COL[id % COL.length], air, t + id);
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
  }
  inherit(View, FN.View.prototype);
  View.prototype.render = function (res) {
    var s = this.s, k = this.k, T = this.o.role === "t", me = this.myI(), p = me >= 0 ? s.P[me] : null, html = "", i;
    this.cv = null;
    if (s.ph === "champ") {
      this.box.innerHTML = '<div class="ko-main">' + (s.cn >= 0 ? KO.champHtml({ P: s.P, cn: s.cn, fin: s.fin }) : "") +
        (p ? '<p class="xt-c">وصلت إلى المنصة ' + p[1] + " من " + s.goal + "</p>" : "") + "</div>";
      this.sf("champ");
      this.fx.conf(60);
      return;
    }
    if (s.ph === "intro") {
      this.box.innerHTML = '<div class="ko-main"><div class="ko-ban"><div class="ko-rbn ko-big">🏃 باركور المراحل</div>' +
        "<p>كل إجابة صحيحة تقفز بك إلى المنصة التالية، والسريعة تقفز منصتين.<br>" +
        "الخطأ يوقفك 3 ثوانٍ.<br>ثلاث مراحل: الغابة ثم الصحراء ثم الفضاء، وأول من يصل البوابة الذهبية يفوز.</p></div></div>";
      return;
    }
    if (T) {
      this.box.innerHTML = '<div class="xt-th"><b class="xt-tm" data-tm></b><span>كل طالب يقفز بإجاباته حتى البوابة الذهبية</span></div>' +
        '<div class="xt-tg"><canvas></canvas></div>' + (s.ps ? '<div class="ko-pause">إيقاف مؤقت</div>' : "");
    } else {
      if (res && res[0] === 1) {
        html = '<div class="xt-card"><div class="ko-rbn ko-big">' + (res[2] > 1 ? "⚡ قفزة مزدوجة!" : "⬆️ قفزة!") + "</div></div>";
      } else if (res && res[0] === 2) {
        html = '<div class="xt-card rk-bad"><div class="ko-rbn">إجابة خاطئة</div><p>تابع بعد <b data-cd>3</b></p></div>';
      } else if (k && k.fin) {
        html = '<div class="xt-card"><div class="ko-rbn ko-big">🏁 وصلت البوابة! المركز ' + k.fin + "</div></div>";
      } else if (k && k.id) {
        var sent = this.sent["a" + k.id], ops = "";
        for (i = 0; i < k.o.length; i++) {
          ops += '<button type="button" class="ko-op" data-k="' + i + '" style="background:' + OPC[i % 4] + '"' + (sent ? " disabled" : "") +
            "><span>" + LT[i] + "</span><em>" + esc(k.o[i]) + "</em></button>";
        }
        html = '<div class="ko-q"><div class="ko-tbar"><i data-tb></i></div><div class="ko-qc"><div class="ko-lab">أجب لتقفز <b data-tl></b></div>' +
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
        var info = "منصة " + s.P[me][1] + "/" + s.goal + " • مركزك " + ahead;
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
      try { v.paint(dt); } catch (e) {}
    })();
  };

  /* ---------- التسجيل في قائمة الألعاب ---------- */
  var at = 0, i;
  for (i = 0; i < GAMES.length; i++) if (GAMES[i].id === "lava") at = i + 1;
  GAMES.splice(at || GAMES.length, 0, { id: ID, name: "باركور المراحل", d: "k" });
  var engine = CONTEST.engine, view = CONTEST.view, thumb = CONTEST.thumb;
  CONTEST.engine = function (g, o) { return g === ID ? new Engine(o) : engine(g, o); };
  CONTEST.view = function (g, host, o) {
    if (g !== ID) return view(g, host, o);
    FN.css();
    return new View(host, o);
  };
  CONTEST.thumb = function (g, c, w, h) {
    if (g !== ID) return thumb(g, c, w, h);
    scene(c, w, h, { goal: 20, P: [["أنت"], ["نورة"], ["خالد"]] }, [1.5, 2, 0], 0, 1);
  };
})();
