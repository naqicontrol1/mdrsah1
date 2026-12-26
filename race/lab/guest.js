/* صفحة الطالب: يفتح إطار اللعبة تلقائيًا حين يفتح المعلم القسم، ويغلقه حين يعود المعلم للأداة (ES5) */
(function () {
  var fr = null, key = "";
  function off() { if (fr && fr.parentNode) fr.parentNode.removeChild(fr); fr = null; key = ""; window.rcLabOn = 0; }
  /* s: حالة الطالب في الأداة */
  window.rcLab = function (s, id) {
    if (s.kicked || !s.room || s.view === "vJoin") { if (fr) off(); return; }
    if (!s.pub || !s.me) return;
    window.RC_D3 = s.pub.d3;
    var l = s.pub.lab; if (!l || !/^\d{4}$/.test(l.r)) { if (fr) off(); return; }
    var k = s.room + l.r + s.me.n; if (k === key) return;
    off(); key = k; window.rcLabOn = 1;
    fr = document.createElement("iframe"); fr.title = "اللعبة"; fr.setAttribute("allow", "autoplay; fullscreen");
    fr.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;border:0;z-index:99998;background:#eef3f8";
    fr.src = "lab/index.html?v=6#r=" + l.r + "&id=" + id + "&n=" + encodeURIComponent(s.me.n);
    document.body.appendChild(fr);
  };
  window.rcLabOff = off;
})();
