/* لمسة الفلاش والشرارة 3D — نسخة المعلم والطالب.
   المعلم يدير السؤال والنقاط، وجهاز الطالب يعرض المشهد نفسه ويجيب، وحامل الشرارة يختار من يلمسه. */
(function () {
  "use strict";
  var ID = "sparktag", TAU = Math.PI * 2, R0 = 7, LANE_GAP = 1.4;
  var COLS = ["#ff5d8f", "#4fa8ff", "#4cc94a", "#ffb020", "#a56bff", "#2dd4bf", "#ff7a45", "#f0d040"];
  var SKIN = ["#f1c27d", "#c68642", "#8d5524", "#ffdbac"], OPC = ["#1e66f5", "#c96a00", "#8b3fc4", "#15803d"];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mix(a) { var b = a.slice(); for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  function diff(a, b) { var d = (a - b) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; }

  window.sparktagOpen = function (list, who, sec) {
    var T = window.THREE, RC = window.RC3D, V = !!RC.v;
    if (!T) { alert("تعذّر تحميل مكتبة الرسوم ثلاثية الأبعاد"); return; }
    if (document.getElementById(ID)) return;
    var bank = (list || []).filter(function (a) { return a && a.length > 2; }).map(function (a) { return { q: a[0], a: a[1], w: a.slice(2, 5), img: a.img }; });
    var names = (who || []).slice(0, 40);
    if (!V && names.length < 2) { alert("تحتاج اللعبة طالبين على الأقل"); return; }
    if (!V && !bank.length) { alert("لا توجد أسئلة"); return; }
    var ME = V ? RC.myName() : null, SECQ = Math.min(60, Math.max(5, +sec || 15));

    var el = document.createElement("div");
    el.id = ID; el.dir = "rtl";
    el.innerHTML = "<style>#sparktag{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9000;background:#9fdcff;font:800 16px Tajawal,Tahoma,sans-serif;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:#fff}" +
      "#sparktag>div{position:absolute}#sparktag .cv{top:0;right:0;bottom:0;left:0}#sparktag .lb{top:0;left:0;pointer-events:none}" +
      "#sparktag .q{background:#0b1330e6;border-radius:16px;padding:8px 14px;text-align:center}#sparktag .q small{font-size:14px;opacity:.9}#sparktag .q img{display:block;max-width:100%;max-height:16vh;margin:4px auto}#sparktag .q b{display:block;font-size:clamp(17px,4.4vw,26px);line-height:1.4}" +
      "#sparktag .rs{text-align:center;pointer-events:none;font-size:clamp(16px,4vw,24px);text-shadow:0 2px 6px #000,0 0 2px #000}" +
      "#sparktag .op{display:grid;gap:8px}#sparktag .op button{color:#fff;border:3px solid #ffffffb0;border-radius:14px;padding:10px 6px;font:inherit;font-size:clamp(16px,4vw,21px);min-height:56px;cursor:pointer;margin:0}#sparktag .op button:disabled{cursor:default;opacity:1}" +
      "#sparktag .ct{left:0;right:0;text-align:center}#sparktag .ct button{font:inherit;margin:2px;padding:8px 14px;border:0;border-radius:10px;background:#0b1330;color:#fff;cursor:pointer}" +
      "#sparktag .bd{background:#0b1330ee;border-radius:12px;padding:8px 14px;font-size:15px;line-height:1.8;overflow:auto;min-width:170px}</style>" +
      '<div class="cv"></div><div class="lb"></div><div class="q"></div><div class="rs"></div><div class="op"></div>' +
      '<div class="ct"' + (V ? ' style="display:none"' : "") + '><button data-c="next">⏭️ التالي</button><button data-c="pause">⏸️ إيقاف</button><button data-c="board">🏆 المتصدرون</button><button data-c="again">🔁 من جديد</button><button data-c="close">✖ إغلاق</button></div><div class="bd" style="display:none"></div>';
    document.body.appendChild(el);
    function $(c) { return el.querySelector("." + c); }
    var qEl = $("q"), resEl = $("rs"), opsEl = $("op"), ctl = $("ct"), boardEl = $("bd"), lbl = $("lb");

    /* ---------- المشهد ---------- */
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: false }); } catch (e) { el.parentNode.removeChild(el); alert("تعذّر تشغيل الرسوم ثلاثية الأبعاد على هذا الجهاز"); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, V ? 1.25 : 1.5));
    $("cv").appendChild(renderer.domElement);
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(46, 1, 0.1, 120), W = 0, H = 0;
    scene.background = new T.Color(0x9fdcff); scene.fog = new T.Fog(0x9fdcff, 55, 110);
    function css(e, o) { for (var k in o) e.style[k] = o[k]; }
    function fit() {
      W = el.clientWidth || window.innerWidth; H = el.clientHeight || window.innerHeight;
      var land = W > H, low = V ? 10 : 58;
      camera.aspect = W / H;
      if (!V) { var far = Math.max(22, 25 / (0.85 * camera.aspect * (land ? 0.62 : 0.95))); camera.position.set(0, far * 0.7, far * 0.72); camera.lookAt(0, 0, 0); }
      renderer.setSize(W, H);
      if (land) camera.setViewOffset(W, H, W * 0.17, -H * 0.03, W, H); else camera.setViewOffset(W, H, 0, H * 0.06, W, H);
      /* الأفقي: لوحة السؤال على اليمين والمضمار على اليسار. العمودي: السؤال فوق والخيارات تحت */
      css(qEl, land ? { top: "8px", right: "8px", left: "64%" } : { top: "58px", right: "8px", left: "8px" });
      css(resEl, land ? { top: "auto", bottom: low + 2 + "px", right: "36%", left: "8px" } : { top: "auto", bottom: low + 152 + "px", right: "8px", left: "8px" });
      css(opsEl, land ? { bottom: low + "px", right: "8px", left: "64%", gridTemplateColumns: "1fr" } : { bottom: low + "px", right: "8px", left: "8px", gridTemplateColumns: "1fr 1fr" });
      css(ctl, { bottom: "6px" });
      css(boardEl, { top: land ? "8px" : "150px", left: "8px", maxHeight: "60%" });
      camera.updateProjectionMatrix();
    }
    scene.add(new T.HemisphereLight(0xffffff, 0x4a8a3a, 0.95));
    var sun = new T.DirectionalLight(0xffffff, 0.7); sun.position.set(6, 12, 8); scene.add(sun);
    var ground = new T.Mesh(new T.CircleGeometry(24, 40), new T.MeshLambertMaterial({ color: 0x5cb947 }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    [0xffd23f, 0xffffff, 0xff6fb1].forEach(function (c, l) {
      var g = new T.Mesh(new T.RingGeometry(R0 + l * LANE_GAP - 0.5, R0 + l * LANE_GAP + 0.5, 64), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
      g.rotation.x = -Math.PI / 2; g.position.y = 0.01; scene.add(g);
    });
    var geoSeat = new T.BoxGeometry(2.2, 1.4, 1.2);
    for (var s = 0; s < 16; s++) {
      var a0 = s / 16 * TAU, seat = new T.Mesh(geoSeat, new T.MeshLambertMaterial({ color: COLS[s % 8] }));
      seat.position.set(Math.cos(a0) * 15.5, 0.7, Math.sin(a0) * 15.5); seat.rotation.y = -a0; scene.add(seat);
    }
    var geoBody = new T.CylinderGeometry(0.34, 0.4, 0.9, 10), geoHead = new T.SphereGeometry(0.34, 12, 10), geoLeg = new T.CylinderGeometry(0.1, 0.1, 0.55, 6), geoArm = new T.CylinderGeometry(0.08, 0.08, 0.5, 6);
    var matPants = new T.MeshLambertMaterial({ color: 0x2c3e6b }), geoSpark = new T.SphereGeometry(0.3, 12, 10), matSpark = new T.MeshBasicMaterial({ color: 0x37b8ff });
    var players = [], holders = [], slotTr = [], sparks = [];
    function mk(nm) {
      var i = players.length, g = new T.Group(), sh = new T.MeshLambertMaterial({ color: COLS[i % 8] });
      function part(geo, m, x, y) { var o = new T.Mesh(geo, m); o.position.set(x, y, 0); g.add(o); return o; }
      part(geoBody, sh, 0, 0.95); part(geoHead, new T.MeshLambertMaterial({ color: SKIN[i % 4] }), 0, 1.7);
      if (ME && nm === ME) { var r = new T.Mesh(new T.RingGeometry(0.55, 0.8, 24), new T.MeshBasicMaterial({ color: 0xff2d2d, side: T.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.y = 0.04; g.add(r); }
      scene.add(g);
      var d = document.createElement("div");
      d.style.cssText = "position:absolute;left:0;top:0;white-space:nowrap;font:800 14px Tajawal,Tahoma,sans-serif;background:" + (ME && nm === ME ? "#c21d1d" : "#0b1330cc") + ";border-radius:10px;padding:2px 8px;opacity:0";
      d.textContent = ME && nm === ME ? "أنت" : nm; lbl.appendChild(d);
      var p = { nm: nm, g: g, lab: d, legL: part(geoLeg, matPants, -0.16, 0.42), legR: part(geoLeg, matPants, 0.16, 0.42), armL: part(geoArm, sh, -0.45, 1.05), armR: part(geoArm, sh, 0.45, 1.05),
        a: 0, lane: i % 3, boost: 0, slow: 0, pts: 0, touches: 0, n: 0, miss: 0, answered: false, ans: -1, part: false };
      players.push(p); return p;
    }
    function wipe() { players.forEach(function (p) { scene.remove(p.g); lbl.removeChild(p.lab); }); players = []; }
    function sparkN(n) {
      while (sparks.length < n) { var m = new T.Mesh(geoSpark, matSpark); scene.add(m); sparks.push(m); }
      while (sparks.length > n) scene.remove(sparks.pop());
    }

    /* ---------- الحالة ---------- */
    var run = Date.now(), order = [], qIdx = 0, qSeq = 0, cur = null, phase = "idle", tl = 0, resT = 0, nAns = [], choice = [], msg = "", total = 0;
    var paused = false, closed = false, raf = 0, last = performance.now(), idleT = 1.5, shown = "", picked = -1, pickedCh = false;
    var iMe = function () { for (var i = 0; i < players.length; i++) if (players[i].nm === ME) return i; return -1; };
    function hold(i) { return holders.indexOf(i) >= 0; }
    function startAll() {
      run = Date.now(); order = mix(bank.map(function (_, i) { return i; })); qIdx = 0; cur = null; phase = "idle"; idleT = 1.5; choice = []; msg = ""; total = 0; shown = "";
      players.forEach(function (p, i) { p.a = i / players.length * TAU; p.pts = p.touches = p.n = p.miss = 0; p.part = false; });
      var n = players.length <= 20 ? 1 : 2; holders = []; slotTr = [];
      for (var h = 0; h < n; h++) { holders.push(Math.floor(h * players.length / n)); slotTr.push(null); }
      sparkN(n); boardEl.style.display = "none"; RC.go(); draw();
    }
    function startQ() {
      var it = bank[order[qIdx % bank.length]];
      cur = { id: ++qSeq, it: it, opts: mix([it.a].concat(it.w)) }; cur.ci = cur.opts.indexOf(it.a);
      players.forEach(function (p) { p.answered = false; p.ans = -1; });
      nAns = []; choice = []; msg = ""; tl = SECQ; phase = "q"; draw();
      try { sayList([it.q]); } catch (e) {}
    }
    function onAnswer(nm, k, qid) {
      if (V || paused || !cur) return null;
      var i = -1; players.forEach(function (p, j) { if (p.nm === String(nm).trim()) i = j; });
      if (i < 0) return null;
      k = +k;
      if (qid.slice(0, 2) === "st") { choice.forEach(function (c, sl) { if (c && c.i === i && qid === "st" + cur.id && c.c[k] >= 0) pass(sl, c.c[k]); }); return null; }
      var p = players[i];
      if (phase !== "q" || qid !== "sp" + cur.id || p.answered || !(k >= 0 && k < cur.opts.length)) return null;
      p.answered = p.part = true; p.ans = k; nAns.push(p);
      if (nAns.length >= players.length) endQ(); else draw();
      return null;
    }
    function pass(sl, to) {
      var c = choice[sl]; choice[sl] = null;
      if (hold(to)) return;
      slotTr[sl] = { from: c.i, to: to, t: 0 }; players[c.i].touches++; players[c.i].pts += 5; total++;
      msg = "⚡ " + players[c.i].nm + " لمس " + players[to].nm + " (+5)"; draw();
    }
    function endQ() {
      if (phase !== "q") return;
      phase = "res"; resT = 3;
      var ok = nAns.filter(function (p) { return p.ans === cur.ci; });
      players.forEach(function (p) { if (p.ans !== cur.ci) { p.slow = 1; p.miss++; } });
      ok.forEach(function (p, i) { p.pts += i ? 10 : 15; p.n++; p.boost = 1; });
      msg = ok.length ? "🚀 الأسرع: " + ok[0].nm : "";
      holders.forEach(function (h, sl) {
        var hp = players[h]; choice[sl] = null;
        if (hp.ans !== cur.ci || slotTr[sl]) return;
        var c = players.map(function (p, i) { return { i: i, d: Math.abs(diff(p.a, hp.a)) }; }).filter(function (x) { return !hold(x.i); }).sort(function (x, y) { return x.d - y.d; }).slice(0, 4).map(function (x) { return x.i; });
        if (!c.length) return;
        choice[sl] = { i: h, c: c, t: RC.isBot(hp.nm) ? 1 : 4.5 }; resT = Math.max(resT, RC.isBot(hp.nm) ? 3 : 6.5);
      });
      draw(); if (boardEl.style.display !== "none") board();
    }
    function nextQ() { if (++qIdx >= bank.length) finish(); else startQ(); }
    function rank() { return players.slice().sort(function (x, y) { return y.pts - x.pts; }); }
    function finish() {
      phase = "end"; choice = []; draw(); board(); boardEl.style.display = "block"; RC.fin();
      try { rcRec(rank().map(function (p) { return { name: p.nm, pts: p.pts, n: p.n, miss: p.miss }; })); } catch (e) {}
    }
    function board() {
      boardEl.innerHTML = "<b>🏆 المتصدرون</b><br>" + rank().map(function (p, i) { return (i + 1) + ". " + esc(p.nm) + " — " + p.pts; }).join("<br>") + "<br>⚡ اللمسات: " + total;
    }

    /* ---------- الواجهة ---------- */
    function draw() {
      if (closed) return;
      var me = iMe(), p = players[me], key = [phase, cur && cur.id, picked, pickedCh, p && p.answered, JSON.stringify(choice), W > H].join("|");
      var head = cur ? "⏱️ " + (phase === "q" ? Math.max(0, Math.ceil(tl)) : 0) + " ث · سؤال " + (qIdx + 1) + " من " + (V ? cur.of : bank.length) + (V ? (p ? " · ⭐ " + p.pts : "") : " · أجاب " + nAns.length + " من " + players.length) : "";
      resEl.textContent = phase === "res" ? msg : V && phase === "q" && hold(me) ? "⚡ الشرارة معك! أجب صحيحًا لتلمس زميلًا" : "";
      if (key !== shown) {
        shown = key;
        if (phase === "idle" || !cur) { qEl.innerHTML = "<b>⚡ استعدوا…</b>"; opsEl.innerHTML = ""; return; }
        if (phase === "end") {
          var r = rank(), k = r.indexOf(p);
          qEl.innerHTML = "<b>🏁 انتهت اللعبة</b><b>" + r.slice(0, 3).map(function (x, i) { return ["🥇", "🥈", "🥉"][i] + " " + esc(x.nm) + " (" + x.pts + ")"; }).join("<br>") + "</b>" + (k >= 0 ? "ترتيبك " + (k + 1) + " من " + r.length : "");
          opsEl.innerHTML = ""; return;
        }
        qEl.innerHTML = "<small></small><b>" + (cur.it.img ? '<img src="' + esc(cur.it.img) + '" alt="">' : "") + esc(cur.it.q) + "</b>";
        var mine = V && phase === "res" ? choice.filter(function (c) { return c && c.i === me; })[0] : null;
        if (mine && !pickedCh) {
          opsEl.innerHTML = mine.c.map(function (i, j) { return '<button data-t="' + j + '" style="background:#0b7fc9">⚡ المس ' + esc(players[i] ? players[i].nm : "") + "</button>"; }).join("");
          return;
        }
        opsEl.innerHTML = cur.opts.map(function (o, i) {
          var res = phase === "res", bg = res ? (i === cur.ci ? "#15803d" : "#55637f") : OPC[i], sel = V && picked === i;
          return "<button data-k=\"" + i + '"' + (!V || res || picked >= 0 || (p && p.answered) ? " disabled" : "") + ' style="background:' + bg + (sel ? ";outline:5px solid #ffd23f" : "") + (picked >= 0 && !sel && !res ? ";opacity:.55" : "") + '">' + (res && i === cur.ci ? "✅ " : res && sel ? "❌ " : "") + esc(o) + "</button>";
        }).join("");
      }
      var sm = qEl.querySelector("small"); if (sm) sm.textContent = head;
    }
    opsEl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!V || !b || b.disabled || !cur) return;
      if (b.hasAttribute("data-t")) { pickedCh = true; NETC.send({ t: "a3d", qid: "st" + cur.id, k: +b.getAttribute("data-t") }); }
      else { picked = +b.getAttribute("data-k"); try { stopSay(); } catch (x) {} NETC.send({ t: "a3d", qid: "sp" + cur.id, k: picked }); }
      draw();
    });

    /* ---------- الحركة ---------- */
    function update(dt) {
      if (!V) {
        if (RC.lq.length) RC.take({ add: function (n) { if (!players.some(function (p) { return p.nm === n; })) mk(n).a = Math.random() * TAU; return true; } });
        if (phase === "idle") { idleT -= dt; if (idleT <= 0) startQ(); }
        else if (phase === "q") { tl -= dt; if (tl <= 0) endQ(); }
        else if (phase === "res") {
          choice.forEach(function (c, sl) { if (c && (c.t -= dt) <= 0) pass(sl, c.c[Math.floor(Math.random() * c.c.length)]); });
          resT -= dt; if (resT <= 0) nextQ();
        }
      } else if (phase === "q") tl -= dt;
      var t = performance.now() / 1000;
      players.forEach(function (p, i) {
        var sp = phase === "end" ? 0 : 0.5;
        if (p.slow > 0) { p.slow -= dt; sp *= 0.35; }
        if (p.boost > 0) { p.boost -= dt; sp += 1.6; }
        p.a = (p.a + sp * dt) % TAU;
        if (p.ad) { var c = p.ad * Math.min(1, dt * 3); p.a += c; p.ad -= c; }
        var r = R0 + p.lane * LANE_GAP;
        p.g.position.set(Math.cos(p.a) * r, 0, Math.sin(p.a) * r); p.g.rotation.y = -p.a;
        var sw = phase === "end" ? 0 : Math.sin(t * 9 + i) * (p.slow > 0 ? 0.25 : 0.6);
        p.legL.rotation.x = p.armR.rotation.x = sw; p.legR.rotation.x = p.armL.rotation.x = -sw;
      });
      holders.forEach(function (h, sl) {
        var tr = slotTr[sl], sp = sparks[sl]; if (!sp || !players[h]) return;
        if (tr && players[tr.from] && players[tr.to]) {
          tr.t += dt;
          var k = Math.min(1, tr.t / 1.1), e = k * k * (3 - 2 * k), A = players[tr.from].g.position, B = players[tr.to].g.position;
          sp.position.set(A.x + (B.x - A.x) * e, 2.6 + Math.sin(k * Math.PI) * 1.6, A.z + (B.z - A.z) * e);
          if (k >= 1) { holders[sl] = tr.to; slotTr[sl] = null; }
        } else { var P = players[h].g.position; sp.position.set(P.x, 2.6 + Math.sin(t * 6) * 0.12, P.z); }
      });
    }
    /* كاميرا الطالب تتبع عدّاءه، فيبقى ظاهرًا دائمًا */
    var camA = null;
    function follow(dt) {
      if (!V) return;
      var p = players[iMe()], a = p ? p.a : 0.5 * Math.PI, d = W > H ? 21 : 24;
      camA = camA === null ? a : camA + diff(a, camA) * Math.min(1, dt * 4);
      camera.position.set(Math.cos(camA) * d, d * 0.62, Math.sin(camA) * d); camera.lookAt(Math.cos(camA) * 3, 0, Math.sin(camA) * 3);
    }
    var vec = new T.Vector3();
    function labels() {
      var vis = [], me = iMe();
      players.map(function (_, i) { return i; }).sort(function (x, y) { return (y === me) - (x === me) || hold(y) - hold(x); }).forEach(function (i) {
        var p = players[i]; vec.copy(p.g.position); vec.y += 2.2; vec.project(camera);
        var x = (vec.x * 0.5 + 0.5) * W, y = (-vec.y * 0.5 + 0.5) * H, w = p.w || (p.w = p.lab.offsetWidth) || 60;
        var ok = !vis.some(function (q) { return Math.abs(q.x - x) < (q.w + w) / 2 && Math.abs(q.y - y) < 20; });
        if (ok) vis.push({ x: x, y: y, w: w });
        p.lab.style.opacity = ok ? "1" : "0"; p.lab.style.transform = "translate(" + (x - w / 2) + "px," + (y - 20) + "px)";
      });
    }
    function loop(now) {
      if (closed) return;
      var dt = Math.min(0.25, (now - last) / 1000); last = now;
      if (!paused) update(dt);
      follow(dt); draw(); renderer.render(scene, camera); labels();
      raf = requestAnimationFrame(loop);
    }

    /* ---------- الشبكة ---------- */
    function snap() {
      return { g: ID, r: run, ph: phase, ps: paused ? 1 : 0, tl: +tl.toFixed(1), h: holders, tr: slotTr.map(function (t) { return t ? [t.from, t.to] : 0; }), msg: msg, n: qIdx, of: bank.length,
        q: cur ? { id: cur.id, t: cur.it.q, img: cur.it.img || 0, o: cur.opts, ci: phase === "res" ? cur.ci : -1 } : 0,
        ch: choice.map(function (c) { return c ? { i: c.i, c: c.c } : 0; }),
        p: players.map(function (p) { return [p.nm, +p.a.toFixed(2), p.lane, p.pts, +Math.max(0, p.boost).toFixed(1), +Math.max(0, p.slow).toFixed(1), p.answered ? 1 : 0]; }) };
    }
    function apply(d) {
      if (!V || !d || d.g !== ID) return;
      if (d.p.length < players.length || players.some(function (p, i) { return d.p[i][0] !== p.nm; })) wipe();
      d.p.forEach(function (x, i) {
        var fresh = !players[i], p = players[i] || mk(x[0]);
        if (fresh) p.a = x[1]; else { p.ad = diff(x[1], p.a); if (Math.abs(p.ad) > 1.2) { p.a = x[1]; p.ad = 0; } }
        p.lane = x[2]; p.pts = x[3]; p.boost = x[4]; p.slow = x[5]; p.answered = !!x[6];
      });
      sparkN(d.h.length);
      d.h.forEach(function (h, i) { var t = d.tr[i]; if (t) { if (!slotTr[i]) slotTr[i] = { from: t[0], to: t[1], t: 0 }; if (holders[i] == null) holders[i] = h; } else if (!slotTr[i]) holders[i] = h; });
      holders.length = d.h.length;
      if (!d.q) cur = null;
      else {
        if (!cur || cur.id !== d.q.id || run !== d.r) { picked = -1; pickedCh = false; cur = { id: d.q.id, it: { q: d.q.t, img: d.q.img }, opts: d.q.o }; if (d.ph === "q") try { sayList([d.q.t].concat(d.q.o)); } catch (e) {} }
        cur.ci = d.q.ci; cur.of = d.of;
      }
      run = d.r; phase = d.ph; paused = !!d.ps; tl = d.tl; qIdx = d.n; msg = d.msg; choice = d.ch; draw();
    }
    ctl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-c]"); if (!b) return;
      var c = b.getAttribute("data-c");
      if (c === "next") { if (phase === "q") endQ(); else if (phase === "res") nextQ(); }
      else if (c === "pause") { paused = !paused; b.textContent = paused ? "▶️ متابعة" : "⏸️ إيقاف"; }
      else if (c === "board") { boardEl.style.display = boardEl.style.display === "none" ? "block" : "none"; board(); }
      else if (c === "again") startAll();
      else close();
    });
    window.addEventListener("resize", fit);
    function close() {
      if (closed) return;
      closed = true; cancelAnimationFrame(raf); window.removeEventListener("resize", fit);
      try { stopSay(); } catch (e) {}
      try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) {}
      if (el.parentNode) el.parentNode.removeChild(el);
      RC.gh = null; RC.off();
    }
    RC.gh = onAnswer;
    RC.reg(ID, el, snap, apply, close, fit);
    fit();
    if (!V) { names.forEach(mk); startAll(); }
    draw(); raf = requestAnimationFrame(function (n) { last = n; loop(n); });
  };
})();
