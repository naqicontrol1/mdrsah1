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
        st.q = d.qz; st.q.t0 = window.LAB.now(); st.mode = "q"; showQ(); return;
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
