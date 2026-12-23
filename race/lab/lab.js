/* مشترك بين إطار المعلم وإطار الطالب في قسم «ألعاب 3D المباشرة» */
(function () {
  "use strict";
  var VER = "2";
  var LAB = window.LAB = { ver: VER };

  /* ===== سجل الألعاب. f الملف، iv زمن التحديث، pts موضع النقاط في اللقطة، set إعدادات اللعبة ===== */
  LAB.games = {
    obstacle: { t: "سباق العقبات 3D", i: "🏃", d: "يركض الطالب ويتفادى العقبات ثواني محددة، ثم يجيب سؤاله ليكمل. الصحيحة ركضة جديدة، والخطأ يوقفه 3 ثوانٍ. الأسرع وصولًا يفوز.", f: "games/obstacle-v4.js", g3: 1, iv: 450, pts: 1, min: 2,
      set: { t: "مدة الركض بعد كل إجابة", o: [[3, "3 ثوانٍ"], [5, "5 ثوانٍ"], [8, "8 ثوانٍ"], [10, "10 ثوانٍ"], [15, "15 ثانية"]], v: 5 } },
    kba: { t: "مغامرة الكيبورد 3D", i: "⌨️", d: "يركض الطالب ويقفز بين المنصات فوق الحمم، ويفتح 10 بوابات بالإجابات الصحيحة. أول من يصل يفوز.", f: "games/kba-v3.js", g3: 1, iv: 500, pts: 7, min: 1,
      set: { t: "مدة السباق", o: [[300, "5 دقائق"], [480, "8 دقائق"], [720, "12 دقيقة"]], v: 480 } },
    chr: { t: "الكراسي الموسيقية", i: "🪑", d: "تعمل الموسيقى ثم تتوقف ويظهر سؤال للجميع. أسرع من يجيب صحيحًا يحجز كرسيًا، ومن يبقى بلا كرسي يخرج.", f: "games/chr-v3.js", g3: 0, iv: 400, pts: 2, min: 2,
      set: { t: "يخرج طالب لكل", o: [[2, "2 من المتسابقين"], [3, "3 متسابقين"], [4, "4 متسابقين"], [6, "6 متسابقين"], [10, "10 متسابقين"]], v: 4 } },
    sparktag: { t: "لمسة الفلاش والشرارة 3D", i: "⚡", d: "سؤال للجميع: الصحيح يسرّع عدّاءك، والأسرع يكسب أكثر. وإذا كانت الشرارة معك وأجبت صحيحًا تختار زميلًا تلمسه وتكسب 5 نقاط.", f: "games/sparktag-v2.js", g3: 1, iv: 450, pts: 3, min: 2 }
  };

  /* ترتيب اللاعبين في لقطة اللعبة بقاعدة الفوز نفسها: الوصول أو البقاء أولًا، ثم المسافة أو النقاط */
  LAB.order = function (g, p) {
    var k = { obstacle: [6, 5], kba: [8, 10], chr: [-1, 2], sparktag: [-2, 3] }[g];
    return p.slice().sort(function (a, b) { return (k[0] > 0 ? (a[k[0]] || 999) - (b[k[0]] || 999) : k[0] === -1 ? b[1] - a[1] : 0) || (b[k[1]] || 0) - (a[k[1]] || 0); });
  };

  LAB.store = {
    get: function (s, k) { try { return window[s].getItem("lab_" + k) || ""; } catch (e) { return ""; } },
    set: function (s, k, v) { try { window[s].setItem("lab_" + k, v); } catch (e) {} }
  };
  LAB.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  LAB.digits = function (s) {
    return String(s).replace(/[٠-٩۰-۹]/g, function (c) { var n = c.charCodeAt(0); return n - (n > 1775 ? 1776 : 1632); }).replace(/\D/g, "");
  };
  LAB.now = function () { return window.performance && performance.now ? performance.now() : Date.now(); };

  LAB.post = function (body, cb) {
    var x = new XMLHttpRequest(), done = false;
    function end(code, d) { if (!done) { done = true; cb(code, d); } }
    try { x.open("POST", "api/lab.php", true); } catch (e) { return end(0, null); }
    x.timeout = 9000;
    x.setRequestHeader("Content-Type", "application/json");
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var d = null; try { d = JSON.parse(x.responseText); } catch (e) {}
      end(d ? x.status : 0, d);
    };
    x.ontimeout = x.onerror = function () { end(0, null); };
    x.send(JSON.stringify(body));
  };

  function script(src, cb) {
    var s = document.createElement("script"); s.src = src + "?v=" + VER;
    s.onload = function () { cb(true); };
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); cb(false); };
    document.head.appendChild(s);
  }
  /* تحميل ملفات اللعبة مرة واحدة، مع إعادة المحاولة عند ضعف الشبكة */
  LAB.load = function (g, cb) {
    var list = [], tries = 0;
    if (LAB.games[g].g3 && !(window.THREE && window.THREE.WebGLRenderer)) list.push("games/three.min.js");
    if (typeof window[g + "Open"] !== "function") list.push(LAB.games[g].f);
    (function next() {
      if (!list.length) return cb(typeof window[g + "Open"] === "function" ? "" : "المتصفح لا يفهم ملف اللعبة (قديم)");
      script(list[0], function (ok) {
        if (ok) { list.shift(); tries = 0; return next(); }
        if (++tries > 3) return cb("تعذّر تحميل " + list[0]);
        setTimeout(next, 1500);
      });
    })();
  };

  LAB.webgl = function () {
    try {
      var c = document.createElement("canvas"), g = c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!g) return false;
      var x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext();
      return true;
    } catch (e) { return false; }
  };

  /* ===== الواجهة التي تتوقعها الألعاب ===== */
  LAB.rc = function (o) {
    var no = function () {}, r = {
      v: false, gh: null, pre: null, lq: [], quiet: false, __oqo: null,
      isBot: function () { return false; }, ok: function () { return true; }, myName: function () { return ""; },
      reg: function (id, el, snap, apply, close, resize) { r._ = { el: el, snap: snap, apply: apply, close: close, resize: resize }; },
      go: no, take: function () { return { ok: [], re: false }; }, bc: no, bcq: no, to: no, show: no, off: no, fin: no,
      rev: no, ask: no, timer: no, cull: no, late: no, waitAll: no, live: function () { return true; }
    };
    for (var k in o) r[k] = o[k];
    return r;
  };
  window.NETC = { send: function () {} };
  window.RCW = { win: function () {}, h: function () { return ""; } };
  window.RCTH = {};
  window.rcRec = window.rcAnsReset = window.rcAns = function () {};
  window.uid = "";
  window.S = { players: {} };

  /* ===== القراءة الصوتية: محرك الأداة نفسه (صوت الجهاز، وإلا صوت الموقع) مع احترام زر الكتم ===== */
  LAB.read = true;
  window.stopSay = function () { try { parent.RCS.stop(); } catch (e) {} };
  window.sayList = function (list) {
    try {
      if (!LAB.read || (!LAB.teacher && parent.Store.get("rc_mute") === "1")) return;
      parent.RCS.say(list.join(". "), 0.9);
    } catch (e) {}
  };

  /* ===== أصوات الكراسي الموسيقية: تُولَّد هنا بدل ملفات صوت ===== */
  var SR = 11025;
  function wav(sec, fn) {
    var n = Math.floor(sec * SR), a = new Float32Array(n), i, out = [], mx = 0.01;
    function note(f, at, d, v, kind, f2) {
      var s = Math.floor(at * SR), m = Math.min(n - s, Math.floor(d * SR)), ph = 0;
      for (var j = 0; j < m; j++) {
        var u = j / m, w;
        ph += (f2 ? f + (f2 - f) * u : f) / SR;
        var p = ph % 1;
        w = kind === "n" ? Math.random() * 2 - 1 : kind === "t" ? 4 * Math.abs(p - 0.5) - 1 : kind === "q" ? (p < 0.5 ? 0.6 : -0.6) : Math.sin(ph * 6.2832);
        a[s + j] += w * v * Math.min(1, j / 60) * Math.pow(1 - u, 1.6);
      }
    }
    fn(note);
    for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(a[i]));
    function le(v, b) { var s = ""; while (b--) { s += String.fromCharCode(v & 255); v >>= 8; } return s; }
    out.push("RIFF" + le(36 + n, 4) + "WAVEfmt " + le(16, 4) + le(1, 2) + le(1, 2) + le(SR, 4) + le(SR, 4) + le(1, 2) + le(8, 2) + "data" + le(n, 4));
    for (i = 0; i < n; i++) out.push(String.fromCharCode(Math.round(128 + a[i] / Math.max(1, mx) * 120)));
    return btoa(out.join(""));
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  window.rcSnd = function () {
    var teacher = !!LAB.teacher, o = {
      pick: wav(0.12, function (n) { n(660, 0, 0.12, 0.5, "t"); }),
      cd: wav(0.15, function (n) { n(880, 0, 0.14, 0.4, "q"); }),
      wrong: wav(0.45, function (n) { n(230, 0, 0.4, 0.6, "q", 120); }),
      win: wav(0.7, function (n) { [72, 76, 79, 84].forEach(function (m, i) { n(hz(m), i * 0.09, 0.35, 0.5, "t"); }); }),
      lose: wav(0.9, function (n) { [67, 64, 60].forEach(function (m, i) { n(hz(m), i * 0.2, 0.45, 0.5, "t"); }); }),
      pop: wav(0.2, function (n) { n(300, 0, 0.15, 0.5, "s", 900); }),
      applause: wav(1.6, function (n) { for (var i = 0; i < 90; i++) n(1, Math.random() * 1.45, 0.05, 0.5, "n"); })
    };
    if (teacher) {
      o.stopm = wav(0.5, function (n) { n(700, 0, 0.45, 0.7, "q", 90); n(1, 0, 0.12, 0.6, "n"); });
      o.seat = wav(0.35, function (n) { n(hz(79), 0, 0.15, 0.5, "t"); n(hz(84), 0.1, 0.25, 0.5, "t"); });
      o.music = wav(14.4, function (n) {
        var b = 0.45, ch = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
        var mel = [0, 1, 2, 1, 2, 2, 1, -1];
        ch.forEach(function (c, bar) {
          for (var e = 0; e < 8; e++) {
            var at = (bar * 4 + e / 2) * b, k = mel[(e + (bar % 2) * 3) % 8];
            if (k >= 0) n(hz(c[k] + 12), at, 0.3, 0.32, "t");
            if (e % 2 === 0) n(hz(c[e % 4 ? 2 : 0] - 24), at, 0.32, 0.42, "t");
            else c.forEach(function (m) { n(hz(m), at, 0.12, 0.1, "q"); });
            n(1, at, 0.04, 0.13, "n");
          }
        });
      });
    }
    return o;
  };
})();
