/* ربط قسم «ألعاب 3D المباشرة» بصفحة المعلم: يفتح إطار اللعبة ويضع رمزه في حالة الغرفة ليفتح عند الطلاب */
(function () {
  "use strict";
  var fr = null, st = null, tm = 0;
  function H() { return window.rcHost; }
  /* مفتاح «3D للطلاب» حين يعمل الموقع بلا PHP */
  window.RCD3 = {
    get: function () { try { return localStorage.getItem("rc_d3") === "0" ? 0 : 1; } catch (e) { return RCD3.v === 0 ? 0 : 1; } },
    set: function (v) { RCD3.v = v; try { localStorage.setItem("rc_d3", v ? "1" : "0"); } catch (e) {} H().push(); }
  };
  window.RCLAB = {
    data: null,
    /* يُضاف إلى ما تنشره الأداة للطلاب وشاشة العرض، ولا يوجد إلا أثناء فتح القسم */
    pub: function () { return st || undefined; },
    room: function (r) { st = { r: r, t: RCLAB.data.t, top: [] }; H().push(); },
    top: function (a) { if (st) st.top = a; },
    count: function () { return H().L.order.length; },
    close: function () {
      clearInterval(tm); st = null; H().push();
      if (fr) { fr.parentNode.removeChild(fr); fr = null; }
      document.documentElement.style.overflow = "";
    }
  };
  function img(t) { var m = /\{img:([a-z0-9_]{1,40})\}/.exec(t); return m ? location.href.replace(/[?#].*$/, "").replace(/[^\/]*$/, "") + "bank/img/" + m[1] + ".jpg" : ""; }
  function open(g) {
    if (fr || !H()) return;
    var q = H().parse(), out = [], skip = 0, L = H().L, bots = [];
    if (!q.length) { alert("أضف الأسئلة أولًا، أو ولّدها من «بنك الأسئلة»."); return; }
    q.forEach(function (x) {
      if (x.o.some(function (o) { return /\{img:/.test(o); })) { skip++; return; }
      var a = [String(x.q).replace(/\{img:[a-z0-9_]+\}/g, " ").replace(/\s+/g, " ").trim() || "انظر إلى الصورة", x.o[x.a]];
      x.o.forEach(function (o, i) { if (i !== x.a) a.push(o); });
      out.push({ a: a.slice(0, 5), img: img(x.q) });
    });
    if (!out.length) { alert("كل الأسئلة خياراتها صور، وهذه الألعاب تحتاج خيارات مكتوبة."); return; }
    L.order.forEach(function (i) { if (L.players[i] && L.players[i].bot) bots.push(L.players[i].n.replace(/\s*\(تجريبي\)/, "")); });
    RCLAB.data = { g: g, t: "", qs: out, skip: skip, bots: bots, code: L.room, sec: +document.getElementById("sec").value || 20, read: document.getElementById("read").checked };
    fr = document.createElement("iframe"); fr.src = "lab/teacher.html?v=6"; fr.title = "ألعاب 3D المباشرة"; fr.allow = "autoplay; fullscreen";
    fr.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;border:0;z-index:99998;background:#eef3f8";
    document.documentElement.style.overflow = "hidden"; document.body.appendChild(fr);
    tm = setInterval(function () { if (st) H().push(); }, 4000);
  }
  document.getElementById("lab3d").addEventListener("click", function (e) {
    var b = e.target; while (b && b !== this && !(b.getAttribute && b.getAttribute("data-lab"))) b = b.parentNode;
    if (b && b !== this) open(b.getAttribute("data-lab"));
  }, false);
})();
