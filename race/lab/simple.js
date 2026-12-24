/* العرض البسيط لمغامرة الكيبورد: نفس السباق والبوابات والأسئلة، بلا رسوم ثلاثية الأبعاد (ES5 للأجهزة القديمة) */
(function () {
  "use strict";
  var PATH = [[0,0,0,7],[0,0,12.5,2.5],[-3,0,20,2],[2.5,0,27,2],[-2,0.5,34,2],[0,0.5,45,6],[0,0.5,57,6],[3,1,68,2],[0,1.5,75,2],[-3.5,1.5,82,2],[1,2,89,2],[0,2,97,3],[0,2,109,6],[0,2,121,6],[0,2.5,132,2],[0,2.5,138.5,2],[0,2.5,145,2],[0,2.5,156,6],[0,2.5,168,6],[0,2.5,178.5,2],[-3,3,185.5,2],[-3,3,195,5],[2.5,3,205,2],[0,3.5,211.5,2],[0,3.5,218.5,2.5],[0,3.5,230,6],[0,3.5,242,6],[0,3.5,257.5,7],[0,3.5,274,7],[0,3.5,290,6],[0,3.5,302,6],[0,3.5,313,2],[0,3.5,326,8],[0,3.5,344,6],[0,3.5,356,6],[-3,3.8,365.1,1.8],[0,4.1,370,1.8],[3,4.4,374.9,1.8],[0,4.7,379.8,1.8],[-3,5,384.7,1.8],[0,5.3,391.1,3],[0,5.3,403.1,6],[0,5.3,415.1,6],[0,5.9,424.1,1.5],[0,6.5,427.1,1.5],[0,7.1,431.6,1.5],[0,7.7,434.6,1.5],[0,8.3,439.1,1.5],[0,8.3,446.6,6],[0,8.3,458.6,6],[0,8.3,469.6,2.5],[0,8.8,477.1,2],[0,8.8,484.1,2.5],[3,9.8,491.1,2],[0,9.8,502.1,6],[0,9.8,514.1,6],[0,9.8,530.1,7],[0,9.8,546.1,6],[0,9.8,565.1,13]];
  var GZ = [50.4,114.4,161.4,235.4,295.4,349.4,408.5,452,507.5,551.5], FIN = 561.1, NG = 10, RUN = 11;
  /* يحوّل المسافة على المسار إلى موضع يراه المعلم وبقية الطلاب في المشهد ثلاثي الأبعاد */
  function at(z) {
    for (var i = 0; i < PATH.length; i++) {
      var a = PATH[i], b = PATH[i + 1];
      if (z <= a[2] + a[3] || !b) return [a[0], a[1] + 0.05, 0];
      var z0 = a[2] + a[3], z1 = b[2] - b[3];
      if (z < z1) { var u = (z - z0) / (z1 - z0); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 1.2, 1]; }
    }
    return [0, 0, 0];
  }
  window.labSimple = window.labSimple || {};
  window.labPath = { at: at, GZ: GZ, FIN: FIN, NG: NG };
  window.labSimple.kba = function (name, send) {
    var esc = window.LAB.esc, el = document.createElement("div"), closed = false;
    var st = { ph: "set", r: null, gate: 0, z: -1, mode: "", q: null, fin: 0, t: 0, end: 0, left: 0, at: 0, rank: 0, tot: 0, top: null, pts: 0 };
    el.id = "smp"; el.dir = "rtl";
    el.innerHTML = '<div class="sh"><span data-g></span><span data-t></span><span data-r></span></div>' +
      '<div class="trk"><div class="ln"></div><div data-o></div><div class="me" data-m>🏃</div></div><div class="bd" data-b></div>';
    document.body.appendChild(el);
    function $(s) { return el.querySelector(s); }
    var i, h = "";
    for (i = 0; i < NG; i++) h += '<i class="gt" data-gt="' + i + '" style="right:' + (GZ[i] / FIN * 100).toFixed(1) + '%">🔒</i>';
    $(".trk").insertAdjacentHTML("beforeend", h + '<i class="gt" style="right:100%">🏁</i>');
    var html = "";
    function body(x) { if (x !== html) { html = x; $("[data-b]").innerHTML = x; } }
    function draw() {
      if (closed) return;
      var left = Math.max(0, st.left - (window.LAB.now() - st.at) / 1000);
      $("[data-g]").innerHTML = "🔓 " + st.gate + " / " + NG;
      $("[data-t]").innerHTML = st.ph === "run" ? "⏱️ " + Math.floor(left / 60) + ":" + ("0" + Math.floor(left % 60)).slice(-2) : "";
      $("[data-r]").innerHTML = "🏅 " + (st.rank || "-") + "/" + (st.tot || "-") + " · ⭐ " + st.pts;
      $("[data-m]").style.right = Math.max(0, Math.min(100, st.z / FIN * 100)) + "%";
      for (var k = 0; k < NG; k++) $('[data-gt="' + k + '"]').innerHTML = k < st.gate ? "🔓" : "🔒";
      if (st.ph === "end") {
        var m = ["🥇", "🥈", "🥉"], s = "";
        (st.top || []).slice(0, 3).forEach(function (x, j) { s += "<div>" + m[j] + " " + esc(x[0]) + " — " + x[1] + "</div>"; });
        return body('<div class="big">🏆 انتهى السباق!</div>' + s);
      }
      if (st.ph === "set") return body('<div class="big">⏳</div>انتظر المعلم ليبدأ السباق');
      if (st.ph === "cd") return body('<div class="big">استعد… ' + Math.max(1, Math.ceil(st.cd)) + "</div>");
      if (st.fin) return body('<div class="big">🏁 وصلت!</div>انتظر بقية زملائك');
      if (st.mode === "wait") return body('<div class="big">🔒</div>جارٍ تجهيز السؤال…');
      if (st.mode === "q") {
        $("[data-ql]") && ($("[data-ql]").innerHTML = "⏱️ " + Math.max(0, Math.ceil(st.q.sec - (window.LAB.now() - st.q.t0) / 1000)));
        return;
      }
      if (st.mode === "ok") return body('<div class="big ok">✅ صحيح! فُتحت البوابة</div>');
      if (st.mode === "no") return body('<div class="big no">❌ خطأ</div>سؤال جديد بعد ' + Math.max(1, Math.ceil(3 - st.t)));
      body('<div>اركض إلى البوابة ' + (st.gate < NG ? st.gate + 1 : "الأخيرة 🏁") + '</div><button class="run" data-run>👟 اضغط بسرعة لتركض أسرع!</button>');
    }
    function showQ() {
      var c = ["#1e88e5", "#c96a00", "#8b3fc4", "#15803d"];
      html = "q" + st.q.id;
      $("[data-b]").innerHTML = '<div class="qh">🔒 البوابة ' + (st.q.g + 1) + ' <b data-ql></b></div><div class="qq">' +
        (st.q.img ? '<img src="' + esc(st.q.img) + '" alt="">' : "") + esc(st.q.txt) + '</div><div class="os">' +
        st.q.opts.map(function (x, k) { return '<button data-k="' + k + '" style="background:' + c[k % 4] + '">' + esc(x) + "</button>"; }).join("") + "</div>";
    }
    function reply(k) {
      if (!st.q || st.q.sent) return;
      st.q.sent = 1; send("kba" + st.q.id, k);
      [].forEach.call(el.querySelectorAll("[data-k]"), function (b) { b.disabled = true; if (+b.getAttribute("data-k") === k) b.style.outline = "5px solid #fff"; });
    }
    function hit(e) {
      var b = e.target;
      while (b && b !== el && !(b.getAttribute && (b.getAttribute("data-k") !== null || b.getAttribute("data-run") !== null))) b = b.parentNode;
      if (!b || b === el) return;
      if (b.getAttribute("data-run") !== null) st.boost = Math.min(0.9, (st.boost || 0) + 0.22);
      else reply(+b.getAttribute("data-k"));
    }
    el.addEventListener("click", hit);
    var last = window.LAB.now(), sent = 0;
    function goal() { return st.gate < NG ? GZ[st.gate] - 2.5 : FIN + 0.5; }
    var iv = setInterval(function () {
      var n = window.LAB.now(), dt = Math.min(0.4, (n - last) / 1000); last = n;
      if (st.ph === "run" && !st.fin) {
        st.t += dt;
        if (!st.mode) {
          var from = st.gate ? GZ[st.gate - 1] + 3 : -1, g = goal();
          st.boost = Math.max(0, (st.boost || 0) - dt * 0.7);
          st.z = Math.min(g, Math.max(st.z, from) + (g - from) / RUN * (1 + st.boost) * dt);
          if (st.z >= g) {
            if (st.gate >= NG) { st.fin = 1; send("kbf", 0); }
            else { st.mode = "wait"; st.t = 0; send("kbg" + st.gate, 0); }
          }
        } else if (st.mode === "wait" && st.t > 5) { st.t = 0; send("kbg" + st.gate, 0); }
        else if (st.mode === "ok" && st.t > 1.1) st.mode = "";
        else if (st.mode === "no" && st.t > 3) { st.mode = "wait"; st.t = 0; send("kbg" + st.gate, 0); }
        else if (st.mode === "q") {
          if (!st.q.sent && n - st.q.t0 > st.q.sec * 1000) reply(-1);
          if (n - st.q.t0 > (st.q.sec + 7) * 1000) { st.mode = "wait"; st.t = 0; send("kbg" + st.gate, 0); }
        }
        if (n - sent > 300) {
          sent = n; var p = at(st.z);
          send("kbp|" + p[0].toFixed(1) + "|" + p[1].toFixed(1) + "|" + st.z.toFixed(1) + "|0|" + ((st.mode ? 4 : 1) | (p[2] ? 2 : 0) | (st.fin ? 8 : 0)) + "|0", 0);
        }
      }
      draw();
    }, 100);
    function apply(d) {
      if (closed || !d || d.g !== "kba") return;
      if (d.qz) {
        if (st.mode !== "wait" || d.qz.g !== st.gate) return;
        st.q = d.qz; st.q.t0 = window.LAB.now(); st.mode = "q"; showQ(); try { sayList([st.q.txt].concat(st.q.opts)); } catch (e) {} return;
      }
      if (d.rs) {
        var R = d.rs;
        if (R.sync || R.free) { st.gate = Math.max(st.gate, R.gate + 1); st.mode = "ok"; st.t = 0; return; }
        if (!st.q || st.q.id !== R.id) return;
        st.q = null; st.t = 0; st.mode = R.good ? "ok" : "no";
        if (R.good && R.gate >= 0) st.gate = Math.max(st.gate, R.gate + 1);
        return;
      }
      st.ph = d.ph; st.left = d.left || 0; st.at = window.LAB.now(); st.cd = d.cd || 0; st.top = d.top;
      if (d.ph === "set" || !d.p) return;
      var mine = null;
      d.p.forEach(function (q) { if (q[0] === name) mine = q; });
      if (d.r !== st.r) {
        st.r = d.r; st.mode = ""; st.q = null; st.gate = mine ? mine[6] : 0; st.fin = mine && mine[8] ? 1 : 0;
        st.z = st.fin ? FIN : st.gate ? GZ[st.gate - 1] + 3 : -1;
      }
      var a = d.p.slice().sort(function (x, y) { return (x[8] || 999) - (y[8] || 999) || (y[10] || 0) - (x[10] || 0); });
      st.tot = a.length; a.forEach(function (q, k) { if (q[0] === name) { st.rank = k + 1; st.pts = q[7] || 0; } });
    }
    return { apply: apply, close: function () { closed = true; clearInterval(iv); if (el.parentNode) el.parentNode.removeChild(el); } };
  };
})();

/* ===== العرض البسيط لسباق العقبات ولمسة الفلاش ===== */
(function () {
  "use strict";
  var OBS = [["d",12.3,-10.4],["d",12.9,-1.6],["d",13,-14],["d",13.1,-2.8],["d",13.3,-5.8],["d",13.7,11],["d",13.7,-4.9],["d",13.7,6.6],["d",14,4.5],["s",18],["r",24],["g",32,-11.3],["g",32,0],["g",32,11.3],["w",39,[-11.2,-2.1]],["d",46.1,9.1],["d",46.4,-9.9],["d",47,6.8],["d",47,-13],["d",47,-2.2],["d",47.3,-2.5],["d",47.6,-0.2],["d",47.7,-2.8],["d",47.7,-12.6],["s",52],["r",60],["g",68,-11.3],["g",68,0],["g",68,11.3],["w",76,[2.1,7.6,12.2]],["d",83.1,10.3],["d",83.1,-9.3],["d",83.8,-14.1],["d",84,-13.5],["d",84.1,12.7],["d",84.2,-3],["d",84.5,-11.6],["d",84.5,-1.3],["d",84.6,10.1],["s",89],["r",96],["g",103,-11.3],["g",103,0],["g",103,11.3],["w",111,[-6.9,3.4]],["d",118,-9],["d",118.5,14.4],["d",118.8,-5.8],["d",119,-9.6],["d",119.1,10.2],["d",119.1,-5.1],["d",119.5,2.1],["d",119.9,-14.1],["d",119.9,-11.7],["s",125],["r",133],["g",139,-11.3],["g",139,0],["g",139,11.3],["w",146,[-2.6,6.2]],["d",154.1,-12],["d",154.2,-8.2],["d",154.6,-6.2],["d",154.6,13.5],["d",154.8,8.6],["d",154.9,-6.2],["d",155,4.4],["d",155.1,-3.2],["d",155.6,-14.2],["s",162],["r",168],["g",175,-11.3],["g",175,0],["g",175,11.3],["w",182,[-1.5,1.4]],["d",189.2,-4.9],["d",189.3,13.7],["d",189.4,-13.3],["d",189.5,4.6],["d",189.9,7.9],["d",190.5,-8.6],["d",190.7,-6.1],["d",190.8,12.6],["d",190.9,-2.4],["s",195],["r",202],["g",208,-11.3],["g",208,0],["g",208,11.3],["w",215,[-3.7,-1.2,10.9]],["d",221.6,6.4],["d",221.7,-12.8],["d",221.9,6.9],["d",222,9.1],["d",222.3,4.5],["d",222.3,0.8],["d",222.5,1.5],["d",222.6,-2.9],["d",222.7,2.3],["s",227],["r",235],["g",241,-11.3],["g",241,0],["g",241,11.3],["w",247,[-12,12]]];
  var LEN = 260, XL = 15.7, SPD = 9, COL = ["#1e88e5", "#c96a00", "#8b3fc4", "#15803d"], esc = window.LAB.esc, now = window.LAB.now;
  function shell(html) { var e = document.createElement("div"); e.id = "smp"; e.dir = "rtl"; e.innerHTML = html; document.body.appendChild(e); return e; }
  function opts(o) { return '<div class="os">' + o.map(function (x, k) { return '<button data-k="' + k + '" style="background:' + COL[k % 4] + '">' + esc(x) + "</button>"; }).join("") + "</div>"; }
  function up(e, stop, a) { while (e && e !== stop) { if (e.getAttribute && e.getAttribute(a) !== null) return e; e = e.parentNode; } return null; }
  function medals(a, me) {
    var m = ["🥇", "🥈", "🥉"], i, s = "", k = -1;
    for (i = 0; i < a.length; i++) { if (i < 3) s += "<div>" + m[i] + " " + esc(a[i][0]) + " — " + a[i][1] + "</div>"; if (a[i][0] === me) k = i; }
    return s + (k >= 0 ? "<div>ترتيبك " + (k + 1) + " من " + a.length + "</div>" : "");
  }

  window.labSimple.obstacle = function (name, send) {
    var el = shell('<div class="sh"><span data-p></span><span data-r></span></div><canvas data-c></canvas><div class="kb"><button data-d="1">◀</button><button data-d="0">⬆ قفز</button><button data-d="-1">▶</button></div><div class="pn" data-b hidden></div>');
    function $(a) { return el.querySelector("[data-" + a + "]"); }
    var cv = $("c"), cx = cv.getContext("2d"), pn = $("b"), W = 0, H = 0, closed = false, raf = 0, last = now(), sent = 0;
    var me = { d: null, x: 0, jy: 0, vy: 0, stb: 0, bst: 0, dl: 0, rn: 0, go: 0, oi: 0, fin: 0 }, dir = 0, all = [], live = false, t0 = 0, q = null, res = 0, hold = 0, over = false, mode = "", idx = -1, lz = -1.5, r = null;
    function show(h) { if (mode !== h) { mode = h; pn.hidden = !h; if (h) pn.innerHTML = h; } }
    function size() { H = cv.height = Math.max(180, Math.min(520, el.clientHeight - 170)); W = cv.width = Math.min(el.clientWidth - 20, Math.max(300, Math.round(H * 1.1))); }
    size(); window.addEventListener("resize", size);
    function step(dt) {
      me.x = Math.max(-XL, Math.min(XL, me.x + dir * 11 * dt));
      me.jy += me.vy * dt; me.vy -= 24 * dt; if (me.jy <= 0) { me.jy = 0; me.vy = 0; }
      if (!live || me.d === null || me.dl <= 0 || now() < me.go || me.fin) return;
      var z0 = lz + me.d, z1, o, dx, bad;
      me.dl -= dt;
      if (me.stb > 0) me.stb -= dt; else me.d = Math.min(LEN, me.d + SPD * (me.bst > 0 ? 1.6 : 1) * dt);
      me.bst = Math.max(0, me.bst - dt); z1 = lz + me.d;
      while (me.oi < OBS.length && OBS[me.oi][1] <= z1) {
        o = OBS[me.oi++]; if (o[1] <= z0 - 1e-6) continue;
        dx = Math.abs(me.x - (typeof o[2] === "number" ? o[2] : 0));
        bad = o[0] === "d" ? dx < 1.45 && me.jy < 0.7 : o[0] === "s" ? me.jy < 0.9 : o[0] === "w" ? me.jy < 1.1 && !o[2].some(function (g) { return Math.abs(g - me.x) < 1.5; }) : false;
        if (bad) me.stb = 0.9; else if (o[0] === "g" && dx < 1.8) me.bst = 1.3;
      }
      if (me.d >= LEN) me.dl = 0;
    }
    function paint() {
      var s = W / 35, base = H - 46, X = function (x) { return W / 2 - x * s; }, z = lz + (me.d || 0), Y = function (v) { return base - (v - z) * s; }, i, o, y;
      cx.fillStyle = "#2f6fb5"; cx.fillRect(0, 0, W, H);
      cx.fillStyle = "#3d82cf"; for (i = Math.floor(z / 6) * 6 - 6; Y(i) > -60; i += 12) cx.fillRect(0, Y(i + 6), W, 6 * s);
      cx.fillStyle = "#fff"; if (Y(LEN) > -20) cx.fillRect(0, Y(LEN) - 8, W, 10);
      for (i = 0; i < OBS.length; i++) {
        o = OBS[i]; y = Y(o[1]); if (y < -20 || y > H + 20) continue;
        if (o[0] === "d") { cx.fillStyle = "#ff5d9e"; cx.beginPath(); cx.arc(X(o[2]), y, 1.1 * s, 0, 7); cx.fill(); }
        else if (o[0] === "s") { cx.fillStyle = "#ffd23f"; cx.fillRect(0, y - 4, W, 8); }
        else if (o[0] === "w") { cx.fillStyle = "#8a3b12"; cx.fillRect(0, y - 6, W, 12); cx.fillStyle = "#7df0a5"; o[2].forEach(function (g) { cx.fillRect(X(g) - 1.6 * s, y - 6, 3.2 * s, 12); }); }
        else if (o[0] === "g") { cx.strokeStyle = "#ffd23f"; cx.lineWidth = 4; cx.beginPath(); cx.arc(X(o[2]), y, 1.6 * s, 0, 7); cx.stroke(); }
      }
      cx.textAlign = "center"; cx.font = "bold 13px Tahoma,sans-serif";
      all.forEach(function (p, k) { if (k === idx) return; y = Y(p[1] / 10 + lz); if (y < -10 || y > H + 10) return; cx.fillStyle = "#13294b"; cx.beginPath(); cx.arc(X(p[2] / 10), y, 7, 0, 7); cx.fill(); });
      y = base - me.jy * 14; cx.font = Math.round(30 + me.jy * 8) + "px serif"; cx.fillText(me.stb > 0 ? "💫" : "🏃", X(me.x), y + 10);
      $("p").innerHTML = t0 > 0 ? "استعد… " + Math.ceil(t0) : "🏁 " + Math.round((me.d || 0) / LEN * 100) + "%";
      $("r").innerHTML = me.dl > 0 && now() >= me.go ? "⏱️ " + Math.ceil(me.dl) : "";
    }
    function loop() {
      if (closed) return; raf = requestAnimationFrame(loop);
      var n = now(), dt = Math.min(0.1, (n - last) / 1000); last = n;
      step(dt); if (W) paint();
      if (n - sent > 200 && me.rn && !me.fin) { sent = n; send("fy|" + me.rn + "|" + me.d.toFixed(1) + "|" + me.x.toFixed(1) + "|" + ((me.jy > 0.3 ? 1 : 0) | (me.stb > 0 ? 2 : 0) | (me.bst > 0 ? 4 : 0) | (me.dl > 0 ? 0 : 8)), 0); }
      if (hold && n > hold) { hold = 0; if (!q) show(""); else ask(); }
    }
    function ask() { show('<div class="qh">❓ أجب لتكمل السباق <b data-l></b></div><div class="qq">' + (q[4] ? '<img src="' + esc(q[4]) + '" alt="">' : "") + esc(q[1]) + "</div>" + opts(q[2])); if (q.said !== 1) { q.said = 1; try { sayList([q[1]].concat(q[2])); } catch (e) {} } }
    function press(e) {
      var b = up(e.target, el, "data-d"); if (!b) return;
      e.preventDefault(); var d = +b.getAttribute("data-d");
      if (d) dir = d; else if (me.jy <= 0) me.vy = 8.6;
    }
    function rel() { dir = 0; }
    var K = { ArrowLeft: 1, ArrowRight: -1 };
    function kd(e) { if (K[e.key]) dir = K[e.key]; else if ((e.key === " " || e.key === "ArrowUp") && me.jy <= 0) { e.preventDefault(); me.vy = 8.6; } }
    el.addEventListener("touchstart", press, false); el.addEventListener("mousedown", press, false);
    document.addEventListener("touchend", rel, false); document.addEventListener("mouseup", rel, false); document.addEventListener("keydown", kd, false); document.addEventListener("keyup", rel, false);
    el.addEventListener("click", function (e) {
      var b = up(e.target, el, "data-k"); if (!b || !q || q.sent) return;
      q.sent = 1; try { stopSay(); } catch (x) {}
      [].forEach.call(pn.querySelectorAll("button"), function (y) { y.disabled = true; }); b.style.outline = "5px solid #fff"; send("oq" + q[0], +b.getAttribute("data-k"));
    }, false);
    loop();
    return {
      apply: function (d) {
        if (!d || !d.p) return;
        if (r !== d.r) { r = d.r; me.d = null; me.rn = 0; me.fin = 0; me.dl = 0; res = 0; q = null; over = false; show(""); }
        idx = -1; d.p.forEach(function (p, i) { if (p[0] === name) idx = i; });
        lz = -Math.floor(Math.max(0, idx) / Math.min(12, d.p.length)) * 1.8 - 1.5;
        live = !d.pz && !d.over;
        if (d.over && !over) { over = true; q = null; hold = 0; show('<div class="big">🏆 انتهى السباق!</div>' + medals(window.LAB.order("obstacle", d.p).map(function (p) { return [p[0], p[1]]; }), name)); }
      },
      show: function (m) {
        var o = m.oq, w = null; if (over || o.r !== r) return;
        t0 = o.t0; all = o.s; o.s.forEach(function (x) { if (x[0] === idx) w = x; });
        if (!w) return;
        if (me.d === null) { me.d = w[1] / 10; me.x = w[2] / 10; me.oi = 0; }
        if (w[6]) { if (!me.fin) { me.fin = w[6]; q = null; hold = 0; show('<div class="big">🏁 وصلت! المركز ' + w[6] + '</div>⭐ ' + w[7] + " نقطة — انتظر بقية زملائك"); } return; }
        if (w[8] && w[8] !== me.rn && !(o.t0 > 0)) { me.go = now() + (me.rn ? 900 : 0); me.rn = w[8]; me.dl = w[9]; }
        if (w[5] && w[5][1] !== res) { res = w[5][1]; hold = now() + (w[5][0] === 1 ? 900 : 3000); show(w[5][0] === 1 ? '<div class="big ok">✅ صحيح +' + w[5][2] + "</div>انطلق!" : '<div class="big no">❌ خطأ</div>سؤال جديد بعد قليل'); q = null; }
        if (w[4]) { if (!q || q[0] !== w[4][0]) { q = w[4]; if (!hold) ask(); } var l = $("l"); if (l) l.innerHTML = "⏱️ " + w[4][3]; }
        else if (q) { q = null; if (!hold) show(""); }
      },
      close: function () { closed = true; cancelAnimationFrame(raf); window.removeEventListener("resize", size); document.removeEventListener("touchend", rel); document.removeEventListener("mouseup", rel); document.removeEventListener("keydown", kd); document.removeEventListener("keyup", rel); el.parentNode.removeChild(el); }
    };
  };

  window.labSimple.sparktag = function (name, send) {
    var el = shell('<div class="sh"><span data-n></span><span data-s></span></div><div class="fl" data-f></div><div data-b></div>'), key = "", pick = -1, pc = false, id = 0, d = null;
    function $(a) { return el.querySelector("[data-" + a + "]"); }
    function draw() {
      if (!d) return;
      var me = -1; d.p.forEach(function (p, i) { if (p[0] === name) me = i; });
      var ch = null, sl; d.ch.forEach(function (c) { if (c && c.i === me) ch = c; });
      $("s").innerHTML = me >= 0 ? "⭐ " + d.p[me][3] : ""; $("n").innerHTML = d.q && d.ph === "q" ? "⏱️ " + Math.max(0, Math.ceil(d.tl)) + " · سؤال " + (d.n + 1) + " من " + d.of : "";
      $("f").innerHTML = d.ph === "end" ? "" : d.h.indexOf(me) >= 0 ? "⚡ الشرارة معك! أجب صحيحًا لتلمس زميلًا" : "⚡ الشرارة مع " + d.h.map(function (i) { return d.p[i] ? esc(d.p[i][0]) : ""; }).join(" و ");
      var k = [d.ph, id, pick, pc, !!ch, d.msg].join("|"); if (k === key) return; key = k;
      var b = $("b");
      if (d.ph === "end") { b.innerHTML = '<div class="big">🏁 انتهت اللعبة</div>' + medals(window.LAB.order("sparktag", d.p).map(function (p) { return [p[0], p[3]]; }), name); return; }
      if (!d.q) { b.innerHTML = '<div class="big">⚡ استعدوا…</div>'; return; }
      if (ch && !pc) { b.innerHTML = '<div class="big">⚡ من تلمس؟</div><div class="os">' + ch.c.map(function (i, j) { return '<button data-t="' + j + '" style="background:#0b7fc9">' + esc(d.p[i] ? d.p[i][0] : "") + "</button>"; }).join("") + "</div>"; return; }
      b.innerHTML = '<div class="qq">' + (d.q.img ? '<img src="' + esc(d.q.img) + '" alt="">' : "") + esc(d.q.t) + "</div>" + opts(d.q.o) + '<div class="fl">' + esc(d.ph === "res" ? d.msg : "") + "</div>";
      [].forEach.call(b.querySelectorAll("[data-k]"), function (x, i) {
        if (d.ph === "res" || pick >= 0 || (me >= 0 && d.p[me][6])) x.disabled = true;
        if (d.ph === "res") x.style.background = i === d.q.ci ? "#15803d" : "#55637f";
        if (i === pick) x.style.outline = "5px solid #ffd23f"; x.style.opacity = 1;
      });
    }
    el.addEventListener("click", function (e) {
      var b = up(e.target, el, "data-k"), t = up(e.target, el, "data-t");
      if (t) { pc = true; send("st" + id, +t.getAttribute("data-t")); }
      else if (b && !b.disabled && pick < 0) { pick = +b.getAttribute("data-k"); try { stopSay(); } catch (x) {} send("sp" + id, pick); }
      draw();
    }, false);
    return {
      apply: function (x) { d = x; if (x.q && x.q.id !== id) { id = x.q.id; pick = -1; pc = false; if (x.ph === "q") try { sayList([x.q.t].concat(x.q.o)); } catch (e) {} } draw(); },
      close: function () { el.parentNode.removeChild(el); }
    };
  };
})();

/* ===== العرض البسيط للمتاهة والجزيرة والميدان ولودو: لاعبه يتحرك وحده في المشهد، والطالب يجيب عن أسئلته ===== */
(function () {
  "use strict";
  var L = window.LAB, esc = L.esc, now = L.now, COL = ["#1e88e5", "#c96a00", "#8b3fc4", "#15803d"];
  function own(g) {
    var o = L.games[g].oq;
    return function (name, send) {
      var el = document.createElement("div"), html = "", r = null, idx = -1, q = null, res = null, hold = 0, over = false, top = "", w = null, t0 = 0, iv;
      el.id = "smp"; el.dir = "rtl"; el.innerHTML = '<div class="sh"><span data-p></span><span data-r></span></div><div data-b></div>'; document.body.appendChild(el);
      function $(a) { return el.querySelector("[data-" + a + "]"); }
      function body(h) { if (h !== html) { html = h; $("b").innerHTML = h; } }
      function draw() {
        if (over) return;
        $("p").textContent = w ? o.t(w) : ""; $("r").textContent = w ? "⭐ " + (w[o.p] || 0) : "";
        if (res && now() < hold) return body('<div class="big ' + (res[0] === 1 ? "ok" : "no") + '">' + (res[0] === 1 ? "✅ صحيح +" + res[2] : "❌ خطأ") + "</div>" + (res[0] === 1 ? o.ok : "سؤال جديد بعد قليل"));
        if (o.f && w && w[o.f]) return body('<div class="big">🏁 وصلت! المركز ' + w[o.f] + "</div>" + top);
        if (q) {
          body('<div class="qh">❓ ' + o.a + ' <b data-l></b></div><div class="qq">' + (q[4] ? '<img src="' + esc(q[4]) + '" alt="">' : "") + esc(q[1]) + '</div><div class="os">' + q[2].map(function (x, k) { return '<button data-k="' + k + '"' + (q.sent ? " disabled" : "") + ' style="background:' + COL[k % 4] + '">' + esc(x) + "</button>"; }).join("") + "</div>");
          var l = $("l"); if (l) l.textContent = "⏱️ " + q[3]; return;
        }
        body('<div class="big">' + (t0 > 0 ? "استعد… " + Math.ceil(t0) : L.games[g].i + " " + o.w) + "</div>" + top);
      }
      el.addEventListener("click", function (e) {
        var b = e.target; while (b && b !== el && !(b.getAttribute && b.getAttribute("data-k") !== null)) b = b.parentNode;
        if (!b || b === el || !q || q.sent) return;
        q.sent = 1; b.style.outline = "5px solid #fff"; [].forEach.call(el.querySelectorAll("[data-k]"), function (x) { x.disabled = true; }); try { stopSay(); } catch (x) {} send("oq" + q[0], +b.getAttribute("data-k")); html = "";
      }, false);
      iv = setInterval(draw, 200);
      return {
        apply: function (d) {
          if (!d || !d.p) return;
          if (r !== d.r) { r = d.r; q = res = w = null; over = false; html = ""; }
          idx = -1; d.p.forEach(function (p, i) { if (p[0] === name) idx = i; });
          var a = L.order(g, d.p), k = a.map(function (p) { return p[0]; }).indexOf(name);
          top = a.slice(0, 3).map(function (p, i) { return "<div>" + ["🥇", "🥈", "🥉"][i] + " " + esc(p[0]) + "</div>"; }).join("") + (k >= 0 ? "<div>ترتيبك " + (k + 1) + " من " + a.length + "</div>" : "");
          if (d.over && !over) { over = true; q = null; body('<div class="big">🏆 انتهت الجولة!</div>' + top); }
        },
        show: function (m) {
          var s = m.oq, v = null; if (!s || s.r !== r || over) return;
          t0 = s.t0; s.s.forEach(function (x) { if (x[0] === idx) v = x; }); if (!v) return; w = v;
          if (v[o.r] && (!res || v[o.r][1] !== res[1])) { res = v[o.r]; hold = now() + (res[0] === 1 ? 1000 : 3000); }
          if (v[o.q]) { if (!q || q[0] !== v[o.q][0]) { q = v[o.q]; try { sayList([q[1]].concat(q[2])); } catch (e) {} } else q[3] = v[o.q][3]; } else q = null;
          draw();
        },
        close: function () { clearInterval(iv); if (el.parentNode) el.parentNode.removeChild(el); }
      };
    };
  }
  ["maze", "isle", "heroes", "ludo"].forEach(function (g) { window.labSimple[g] = own(g); });
})();
