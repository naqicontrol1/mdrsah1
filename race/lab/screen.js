/* شاشة العرض: أثناء ألعاب القسم تعرض اسم اللعبة والترتيب المباشر والرمز */
window.rcLabScreen = function (e, room) {
  var d = document.getElementById("labScr"), l = e && e.lab;
  if (!l) { if (d) d.style.display = "none"; return; }
  if (!d) { d = document.createElement("div"); d.id = "labScr"; d.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;z-index:50;background:#13294b;color:#fff;text-align:center;padding:5vh 4vw;overflow:auto;font:800 clamp(20px,3vw,40px)/1.6 Tajawal,Tahoma,sans-serif"; document.body.appendChild(d); }
  var m = ["🥇", "🥈", "🥉"], s = "";
  (l.top || []).forEach(function (x, i) { s += "<div>" + (m[i] || i + 1 + ".") + " " + KO.esc(x[0]) + " — " + (+x[1] || 0) + "</div>"; });
  d.innerHTML = '<div style="font-size:1.4em">🎮 ' + KO.esc(l.t || "") + "</div>" + (s || "<div>استعدوا…</div>") + '<div style="font-size:.7em;opacity:.85;margin-top:3vh">للدخول: ' + KO.esc(room) + "</div>";
  d.style.display = "block";
};
