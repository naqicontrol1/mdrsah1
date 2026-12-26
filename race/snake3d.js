/* قسم ألعاب 3D (سلم الثعبان، البرج، الشجرة). للحذف: أزل سطر snake3d.js من teacher.html و index.html */
(function () {
  if (!window.PACE || !PACE.View) return;
  var view = null, apply = null, shut = null, box = null, btn = null, loading = 0, round = null;
  var lastSeen = 0, zero = 0, off = false, gl = null, frames = 0, since = 0, kind = "", race = null, names = "", top = 0, best = [];
  var FILES = { prince: ["prince3d-game.js?v=2", "princeOpen"], snake: ["snake3d-game.js?v=2", "snkOpen"], tower: ["tower3d-game.js", "towerOpen"], tree: ["tree3d-game.js", "treeOpen"],
    goldgoal: ["goldgoal3d-game.js?v=1", "goldgoalOpen"], adv: ["adv3d-game.js?v=1", "advOpen"], riverraid: ["riverraid3d-game.js?v=2", "rrOpen"], ftb: ["ftb3d-game.js?v=1", "ftbOpen"], obst: ["obstacle3d-game.js?v=1", "obstRaceOpen"], hideseek: ["hideseek3d-game.js?v=1", "hsOpen"], quest: ["quest3d-game.js?v=1", "questRaceOpen"],
    fall: ["pg3d-game.js?v=1", "flOpen"], hex: ["pg3d-game.js?v=1", "hxOpen"], rlg: ["rlg3d-game.js?v=1", "rlgRaceOpen"],
    carrace: ["carrace3d-game.js?v=1", "carraceRaceOpen"], icy: ["icy3d-game.js?v=1", "icyRaceOpen"], snl: ["snl3d-game.js?v=1", "snlRaceOpen"] };
  /* ألعاب يأخذ مشهدها لقطة المحرك كما هي */
  var RAW = { hideseek: 1, fall: 1, hex: 1, rlg: 1, snl: 1 };
  /* ألعاب فردية بإيقاع كل طالب: حالتها في view.s.P = [الاسم، الخطوات، الترتيب، سؤال مفتوح، أخطاء، إجابات صحيحة] */
  var PACEK = { prince: 1, goldgoal: 1, adv: 1, riverraid: 1, obst: 1, quest: 1, carrace: 1, icy: 1 };
  var TILES = ["snake", "tower", "tree", "goldgoal", "adv", "riverraid", "prince", "ftb", "obst", "quest", "hideseek", "fall", "hex", "rlg", "carrace", "icy", "snl"];
  if (window.G2) {
    var oldDraw = G2.draw;
    G2.draw = function (g, ctx, w, h, list) {
      var c = ctx && ctx.canvas;
      if ((g === "tower" || g === "tree") && c && c.id.indexOf("th_") !== 0) race = { g: g, cv: c, list: list };
      else if (race && race.cv === c) race = null;
      return oldDraw.apply(this, arguments);
    };
  }
  var oldSet = PACE.View.prototype.set;
  PACE.View.prototype.set = function () { view = this; return oldSet.apply(this, arguments); };
  if (window.FN && FN.View && FN.View.prototype.set) {
    var oldFnSet = FN.View.prototype.set;
    FN.View.prototype.set = function () { view = this; return oldFnSet.apply(this, arguments); };
  }
  function webgl() {
    if (gl === null) {
      try {
        var c = document.createElement("canvas").getContext("webgl");
        gl = !!c;
        var lose = c && c.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
      } catch (e) { gl = false; }
    }
    return gl;
  }
  function student() { return !document.getElementById("games"); }
  window.RC_MODE3D = function () { return student() && classOn && !off && webgl(); };
  function myName() {
    if (!student()) return "";
    if (kind === "tower" || kind === "tree") return "أنت";
    if (!view) return "";
    var x = view.s.P[view.myI()];
    return x ? String(x[0]).trim().slice(0, 14).trim() : "";
  }
  function load(list) {
    if (!list.length) return;
    var s = document.createElement("script");
    s.src = list[0];
    s.onload = function () { load(list.slice(1)); };
    s.onerror = function () { off = true; };
    document.head.appendChild(s);
  }
  function close() {
    fbStop();
    try { if (shut) shut(); } catch (e) {}
    shut = apply = box = round = null;
    since = 0;
  }
  function open() {
    window.RC3D = {
      v: true, myName: myName, off: function () {}, show: function () {}, timer: function () {},
      fin: function () {}, bc: function () {}, to: function () {}, ask: function () {}, rev: function () {}, quiet: function () {}, gh: function () {},
      reg: function (id, el, snap, fn, closeFn) { box = el; apply = fn; shut = closeFn; }
    };
    window[FILES[kind][1]]([["-", "-", "-"]], [], 20);
  }
  function feed(s) {
    apply({
      r: s.r, ph: 0, over: s.ph === "end", pz: s.ps ? 1 : 0, tf: 100,
      p: s.P.map(function (x) {
        return [x[0], x[3] || 0, 0, 0, 0, x[1], x[2] || 0, 0, 1, 0, x[1], x[4] || 0, x[1]];
      })
    });
    if (s.ph !== "intro" && RC3D.__oqo) RC3D.show({ oq: { r: s.r, t0: 0, tf: 100, s: s.P.map(function (x, i) {
      return [i, x[1], 4, 0, 0, x[2] || 0, x[3] || 0, 0, x[4] || 0, x[5] || 0];
    }) } });
  }
  /* جهاز ضعيف: أقل من 12 إطارًا في الثانية يعيد العرض البسيط تلقائيًا */
  (function tick() {
    frames++;
    requestAnimationFrame(tick);
  })();
  function slow() {
    var t = Date.now();
    if (!since || document.hidden) { since = t + 3000; frames = 0; return false; }
    if (t < since) { frames = 0; return false; }
    if (t - since < 5000) return false;
    var fps = frames * 1000 / (t - since);
    since = t; frames = 0;
    return fps < 12;
  }
  function feedRace(list) {
    var raw = list.map(function (x) { return Math.max(0, Math.min(10, Math.floor((x.f || 0) * 10 + 0.05))); });
    var n = list.map(function (x) { return x.n; }).join("|");
    var all0 = !raw.some(Boolean);
    zero = all0 && top ? zero || Date.now() : 0;
    if (n !== names || (zero && Date.now() - zero > 2000)) {
      if (names) { close(); open(); box.classList.add("r3d"); }
      names = n; round++; top = 0; zero = 0; best = [];
    }
    var lv = raw.map(function (v, i) { best[i] = Math.max(best[i] || 0, v); if (v) top = 1; return best[i]; });
    apply({ r: round, ph: 0, over: false, pz: 0, tf: 10, p: list.map(function (x, i) {
      return [x.n, lv[i] * 10, 0, lv[i], 0, lv[i] * 100, 0, 0, 1, 0, lv[i]];
    }) });
  }

  /* ===== الألعاب الفردية (الهدف الذهبي، أصداء الأفق، RIVER RAID): تُترجم خطوات المنصة إلى مسافة على المضمار ===== */
  var moved = {};
  function feedPace(s) {
    var goal = s.goal || 40, T = Date.now(), n = s.P.length, cols = Math.min(12, n);
    var gap = Math.min(2.6, 30 / Math.max(1, cols - 1));
    if (moved.r !== s.r) moved = { r: s.r };
    /* مكافأة الإجابة الصحيحة: مرحلة اللعب داخل المشهد الأصلي (goldgoal وadv) لمن أجاب صحيحًا، لمدة المعلم */
    var bon = s.g === "goldgoal" || s.g === "adv", dur = (s.pl || 10), run = [], bid = 0, bt = 0, i;
    if (bon) for (i = 0; i < n; i++) {
      var x0 = s.P[i];
      if (x0[6] && !x0[7] && x0[8] && (T / 100 - x0[8]) < dur * 10) { run.push(i); bid = bid || x0[8]; bt = Math.max(bt, (T / 100 - x0[8]) / 10); }
    }
    apply({
      r: s.r, ph: bon && run.length ? 2 : 0, over: s.ph === "champ", pz: s.ps ? 1 : 0, bd: dur, bid: bid, bt: Math.min(dur, bt), run: run, tf: 100,
      p: s.P.map(function (x, i) {
        var h = Math.min(goal, x[1] || 0), d10 = x[2] ? 2600 : Math.round(h / goal * 2600), m = moved[i];
        if (!m || m.d !== d10) moved[i] = m = { d: d10, t: m ? T : 0 };
        var lane = i % cols, lx = Math.round((lane - (cols - 1) / 2) * gap * 10);
        return [x[0], (x[5] || 0) * 10, 0, x[5] || 0, x[4] || 0, d10, x[2] || 0, x[3] ? 1 : 0, T - m.t < 1100 && !x[2] ? 1 : 0, 0, lx, 0];
      })
    });
  }

  /* ===== ملعب الأبطال: مباراة تُخرجها اللعبة من تسديدات الفريقين في حرب القلاع (كل إجابة صحيحة تسديدة) ===== */
  var FW = 100, FH = 60, TN = ["النسور", "الصقور"], SPOTS = [[26, 30], [38, 15], [38, 45], [56, 30]], GOALS = 6;
  var fb = null, fbTimer = 0;
  function fbStart() {
    fbStop();
    fbTimer = setInterval(function () { try { fbTick(); } catch (e) {} }, 100);
  }
  function fbStop() { if (fbTimer) clearInterval(fbTimer); fbTimer = 0; fb = null; }
  function fbFeed(s) { if (!fb) fbStart(); fbTick(); }
  function fbName(x) { return String(x).trim().slice(0, 14).trim(); }
  function fbInit(s) {
    var u = Math.max(1, s.max / GOALS), per = [[], []], i, t, k;
    fb = { r: s.r, seen: {}, q: [], act: null, dealt: [s.max - s.hp[1], s.max - s.hp[0]], unit: u, ball: [FW / 2, FH / 2], clock: 0, last: Date.now(), fd: [], fid: 0, pl: [], gcel: 0, gname: "", gt: 0, ph: "run", gk: [0, 0] };
    fb.shown = [Math.floor(fb.dealt[0] / u + 1e-6), Math.floor(fb.dealt[1] / u + 1e-6)];
    for (i = 0; i < (s.sh || []).length; i++) fb.seen[s.sh[i][0] + "|" + s.sh[i][2]] = 1;
    for (i = 0; i < s.P.length; i++) per[s.P[i][1]].push(i);
    for (t = 0; t < 2; t++) {
      fb.pl.push({ n: "🧤 حارس " + TN[t], t: t, gk: 1, x: t ? FW - 4 : 4, y: FH / 2, bx: t ? FW - 4 : 4, by: FH / 2 });
      for (k = 0; k < 4; k++) {
        var idx = per[t][k], sp = SPOTS[k];
        fb.pl.push({ n: idx != null ? fbName(s.P[idx][0]) : "🤖 " + TN[t] + " " + (k + 1), t: t, gk: 0, hu: idx != null ? 1 : 0, idx: idx, k: k, bx: t ? FW - sp[0] : sp[0], by: sp[1], x: t ? FW - sp[0] : sp[0], y: sp[1] });
      }
    }
  }
  function fbShooter(sh, s) {
    var tm = s.P[sh[0]] ? s.P[sh[0]][1] : 0, i, any = null;
    for (i = 0; i < fb.pl.length; i++) {
      var p = fb.pl[i];
      if (p.t === tm && !p.gk) { if (p.idx === sh[0]) return p; if (!any || p.rot < any.rot || any.rot == null) any = any && any.rot <= (p.rot || 0) ? any : p; }
    }
    return any || fb.pl[1];
  }
  function lerp(a, b, u) { return a + (b - a) * Math.max(0, Math.min(1, u)); }
  function fbTick() {
    var v = view, s = v && v.s;
    if (kind !== "ftb" || !apply || !s || s.g !== "castle" || !s.fb) return;
    var T = Date.now(), dt = Math.min(0.25, (T - (fb ? fb.last : T)) / 1000);
    if (!fb || fb.r !== s.r) fbInit(s);
    fb.last = T;
    if (s.ps) dt = 0;
    dt *= 1 + Math.min(2, fb.q.length * 0.6);
    fb.clock += dt;
    var i, a, sh;
    if (s.ph === "run") {
      for (i = 0; i < (s.sh || []).length; i++) {
        sh = s.sh[i];
        if (!fb.seen[sh[0] + "|" + sh[2]]) { fb.seen[sh[0] + "|" + sh[2]] = 1; if (fb.q.length < 4) fb.q.push(sh); else { var ot = s.P[sh[0]][1]; fb.dealt[ot] += sh[1]; fb.shown[ot] = Math.floor(fb.dealt[ot] / fb.unit + 1e-6); } }
      }
    }
    var end = s.ph === "champ", cx = FW / 2, cy = FH / 2;
    if (end) { fb.q = []; fb.act = null; fb.ph = "end"; fb.shown = [Math.floor((s.max - s.hp[1]) / fb.unit + 1e-6), Math.floor((s.max - s.hp[0]) / fb.unit + 1e-6)]; }
    else if (!fb.act && fb.q.length && s.ph === "run") {
      sh = fb.q.shift();
      var tm = s.P[sh[0]][1], dir = tm ? -1 : 1, who = fbShooter(sh, s), g0 = Math.floor(fb.dealt[tm] / fb.unit + 1e-6);
      fb.dealt[tm] += sh[1];
      var goal = Math.floor(fb.dealt[tm] / fb.unit + 1e-6) > g0, side = (fb.fid % 2 ? -1 : 1);
      who.rot = (who.rot || 0) + 1;
      fb.act = { sh: sh, tm: tm, dir: dir, who: who, goal: goal, side: side, t: 0, sx: cx + dir * (10 + who.k * 3), sy: who.by, kind: sh[3] };
    }
    a = fb.act;
    var bx = cx, by = cy, wob = fb.clock, T1 = 0.7, T2 = 0.55, T3 = a && a.goal ? 2.2 : 0.8;
    for (i = 0; i < fb.pl.length; i++) { var q = fb.pl[i]; q.x = q.bx + (q.gk ? 0 : Math.sin(wob * 0.9 + i) * 0.9); q.y = q.by + (q.gk ? Math.sin(wob + i) * 2 : Math.cos(wob * 0.8 + i * 1.3) * 0.9); }
    if (a) {
      a.t += dt;
      var gx = a.dir > 0 ? FW - 1.5 : 1.5, gy = cy + a.side * 4, kp = null;
      for (i = 0; i < fb.pl.length; i++) if (fb.pl[i].gk && fb.pl[i].t !== a.tm) kp = fb.pl[i];
      if (a.t < T1) {
        var u = a.t / T1;
        bx = lerp(cx, a.sx, u); by = lerp(cy, a.sy, u);
        a.who.x = lerp(a.who.bx, a.sx - a.dir * 1.2, u); a.who.y = lerp(a.who.by, a.sy, u);
      } else {
        var w = (a.t - T1) / T2, ww = Math.min(1, w);
        a.who.x = a.sx - a.dir * 1.2; a.who.y = a.sy;
        bx = lerp(a.sx, gx, ww); by = lerp(a.sy, a.goal ? gy : cy + a.side * 2.5, ww) - Math.sin(ww * Math.PI) * 0;
        if (kp) { kp.x = kp.bx; kp.y = lerp(kp.by, a.goal ? cy - a.side * 5 : cy + a.side * 2.5, Math.min(1, ww * 1.3)); }
        if (w >= 1) {
          if (a.goal) {
            if (!a.done) {
              a.done = 1; fb.shown[a.tm]++; fb.ph = "goal"; fb.gname = a.who.n; fb.gt = a.tm; fb.gcel = T3;
              fb.fd.push([++fb.fid, "⚽ هدف لفريق " + TN[a.tm] + " — " + a.who.n]);
            }
            bx = gx; by = gy;
          } else {
            var rb = Math.min(1, (a.t - T1 - T2) / 0.8);
            bx = lerp(gx, cx, rb); by = lerp(cy + a.side * 2.5, cy, rb);
            if (kp) { kp.y = lerp(kp.y, kp.by, rb); }
          }
          if (a.t >= T1 + T2 + T3) { if (fb.ph === "goal") fb.ph = "run"; fb.act = null; fb.fid++; }
        }
      }
    }
    fb.ball = [bx, by];
    var left = Math.max(0, s.left || 0);
    var d = {
      g: "ftb", r: s.r, ph: s.ph === "intro" ? "set" : fb.ph, left: left, sc: fb.shown.slice(), hold: 0, gn: fb.gname, gt: fb.gt, b: [+bx.toFixed(1), +by.toFixed(1), -1], fd: fb.fd.slice(-4),
      p: fb.pl.map(function (p) { return [p.n, +p.x.toFixed(1), +p.y.toFixed(1), p.t, (p.hu ? 1 : 0) | (p.gk ? 16 : 0), p.t ? -1 : 1]; })
    };
    if (end) {
      var top = [], k;
      for (k = 0; k < s.P.length; k++) top.push([fbName(s.P[k][0]), Math.round(s.P[k][2] / fb.unit * 10) / 10 || 0, s.P[k][1]]);
      top.sort(function (x, y) { return y[1] - x[1]; });
      d.top = top.slice(0, 3);
    }
    apply(d);
  }

  /* مفتاح الفصل: المعلم يغيّره، وجوالات الطلاب تقرؤه كل 4 ثوانٍ */
  var classOn = true, asked = 0, allBtn = null;
  function flag(v) {
    /* مع Firebase تُنشر قيمة المفتاح داخل حالة الغرفة بلا ملف PHP */
    if (window.RC && RC.fb) {
      if (window.RCD3) { if (v == null) classOn = RCD3.get() !== 0; else RCD3.set(+v); }
      else classOn = window.RC_D3 !== 0;
      return;
    }
    var x = new XMLHttpRequest();
    x.open(v == null ? "GET" : "POST", "api/d3.php?t=" + Date.now());
    x.onload = function () { if (x.status === 200) classOn = x.responseText.trim() !== "0"; };
    if (v == null) return x.send();
    x.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    x.send("v=" + v);
  }
  function classButton(show) {
    if (!allBtn) {
      allBtn = document.createElement("button");
      allBtn.style.cssText = "position:fixed;z-index:9002;bottom:10px;left:70px;padding:8px 16px;border-radius:99px;border:2px solid #fff;color:#fff;font:bold 15px sans-serif;cursor:pointer";
      allBtn.onclick = function () { classOn = !classOn; flag(classOn ? 1 : 0); };
      document.body.appendChild(allBtn);
    }
    allBtn.style.display = show ? "block" : "none";
    allBtn.style.background = classOn ? "#15803d" : "#b91c1c";
    allBtn.textContent = classOn ? "3D للطلاب: يعمل (اضغط للإيقاف)" : "3D للطلاب: متوقف (اضغط للتشغيل)";
  }
  function toggle() {
    if (!btn) {
      btn = document.createElement("button");
      btn.style.cssText = "position:fixed;z-index:9001;padding:4px 12px;border-radius:99px;border:2px solid #fff;background:#14213d;color:#fff;font:bold 13px sans-serif";
      btn.onclick = function () { off = !off; if (off) close(); };
      document.body.appendChild(btn);
    }
    return btn;
  }
  function step() {
    var v = view, s = v && v.s, cv = null, g = "";
    var seen = function (c) { return c && document.body.contains(c) && c.offsetWidth > 0 && c.offsetHeight > 0; };
    var vk = !v || v.dead || !s || !s.P || !s.P.length ? "" : s.g === "snake" ? "snake" : s.g === "castle" && s.fb ? "ftb" : RAW[s.g] ? (s.ph === "champ" ? "" : s.g) : PACEK[s.x] ? s.x : PACEK[s.g] ? s.g : "";
    if (vk && seen(v.cv)) { g = vk; cv = v.cv; }
    else if (race && race.list.length && seen(race.cv)) { g = race.g; cv = race.cv; }
    if (!g && kind && kind !== "snake" && kind !== "ftb" && !RAW[kind] && !PACEK[kind] && shut && Date.now() - lastSeen < 30000) {
      box.style.display = "none"; if (btn) btn.style.display = "none"; since = 0; return;
    }
    if (g) lastSeen = Date.now();
    if (g && g !== kind) { close(); kind = g; loading = 0; }
    if (g && Date.now() - asked > 4000) { asked = Date.now(); flag(); }
    if (!student()) classButton(!!g);
    if (g && student() && !classOn) { close(); if (btn) btn.style.display = "none"; return; }
    if (!g || !webgl()) { close(); if (btn) btn.style.display = "none"; return; }
    var r = cv.getBoundingClientRect(), b = toggle();
    b.style.display = student() ? "none" : "block";
    b.style.left = r.left + 6 + "px";
    b.style.top = r.top + 6 + "px";
    b.textContent = off ? "عرض 3D" : "العرض البسيط";
    if (off) return;
    if (!window.THREE || !window[FILES[g][1]]) {
      window.RCGame = window.RCGame || { register: function () {} };
      if (!loading) { loading = 1; load((window.THREE ? [] : ["three.min.js"]).concat(FILES[g][0])); }
      return;
    }
    if (g === "snake" || PACEK[g] || g === "ftb" || RAW[g]) {
      if (shut && round !== s.r) close();
      if (!shut) { open(); round = s.r; if (g === "ftb") fbStart(); }
    } else if (!shut) { open(); round = 0; names = ""; top = 0; }
    box.classList.add("r3d");
    if (RAW[g]) apply(s); else if (g === "snake") feed(s); else if (PACEK[g]) feedPace(s); else if (g === "ftb") fbFeed(s); else feedRace(race.list);
    box.style.cssText = window.RC_PLAYING || window.RC_FULL ? "left:0;top:0;width:100vw;height:100vh;right:auto;bottom:auto;padding:0;overflow:hidden;pointer-events:none;z-index:2147481000" : "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px;right:auto;bottom:auto;padding:0;overflow:hidden;pointer-events:none";
  }
  setInterval(function () {
    try { step(); } catch (e) { off = true; close(); }
  }, 250);
  var css = document.createElement("style");
  css.textContent = ["header", "aside", ".ctl", ".card", ".set", ".end", ".sb"].map(function (x) { return "body .r3d " + x; }).join(",") +
    "{display:none!important}body #hbar{display:block!important}";
  document.head.appendChild(css);

  /* قسم «ألعاب 3D» في قائمة المعلم */
  var games = document.getElementById("games");
  function section() {
    if (games.querySelector(".g3d")) return;
    var tiles = TILES.map(function (id) { return games.querySelector('[data-g="' + id + '"]'); });
    if (!tiles[0]) return;
    var h = document.createElement("h3");
    h.className = "g3d";
    h.textContent = "ألعاب 3D";
    h.style.cssText = "grid-column:1/-1;width:100%;margin:12px 0 0";
    games.appendChild(h);
    tiles.forEach(function (t) { if (t) games.appendChild(t.parentNode); });
  }
  if (games) { section(); new MutationObserver(section).observe(games, { childList: true }); }
})();
