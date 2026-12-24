/* مشاهد 3D للعبتي البلاط السداسي وتحدي الحروف: ترسم فقط. الحالة من fall.js و hexboard.js. بلا ظلال ثقيلة. */
(function () {
  function stage(id, sky, flag) {
    var T = window.THREE, el = document.createElement("div"), o = { T: T, el: el, dead: false, d: null, me: -1, student: !document.getElementById("games"), mats: {} };
    el.id = id;
    /* snake3d.js يكتب style الإطار كل ربع ثانية، فالثابت هنا في ورقة أنماط */
    if (!document.getElementById(id + "Css")) { var st = document.createElement("style"); st.id = id + "Css"; st.textContent = "#" + id + "{position:fixed;z-index:9000;overflow:hidden}"; document.head.appendChild(st); }
    var R = o.R = new T.WebGLRenderer({ antialias: !o.student });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); R.domElement.style.cssText = "display:block;width:100%;height:100%"; el.appendChild(R.domElement); document.body.appendChild(el);
    var sc = o.sc = new T.Scene(), cam = o.cam = new T.PerspectiveCamera(50, 1, 0.1, 200);
    var c = document.createElement("canvas"), x = c.getContext("2d"), g; c.width = 4; c.height = 128; g = x.createLinearGradient(0, 0, 0, 128); sky.forEach(function (k, i) { g.addColorStop(i / (sky.length - 1), k); }); x.fillStyle = g; x.fillRect(0, 0, 4, 128); sc.background = new T.CanvasTexture(c);
    sc.add(new T.HemisphereLight(0xffffff, 0x6a6aa0, 0.62)); var sun = new T.DirectionalLight(0xffffff, 0.5); sun.position.set(6, 16, 9); sc.add(sun);
    o.mat = function (k) { return o.mats[k] || (o.mats[k] = new T.MeshLambertMaterial({ color: k })); };
    o.add = function (ge, m, px, py, pz, p) { var a = new T.Mesh(ge, m); a.position.set(px, py, pz); (p || sc).add(a); return a; };
    o.text = function (t, px, col, bg) {
      var c = document.createElement("canvas"), x = c.getContext("2d"), f = "900 " + px + "px Tajawal,Tahoma,Arial"; x.font = f; c.width = Math.min(360, Math.ceil(x.measureText(t).width) + px); c.height = Math.ceil(px * 1.5); x.font = f;
      if (bg) { x.fillStyle = bg; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, c.width, c.height, c.height * 0.36); else x.rect(0, 0, c.width, c.height); x.fill(); }
      x.fillStyle = col; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl"; x.fillText(t, c.width / 2, c.height * 0.53);
      var tx = new T.CanvasTexture(c); tx.minFilter = T.LinearFilter; tx.asp = c.width / c.height; return tx;
    };
    o.sprite = function (t, col, bg, h) { var tx = o.text(t, 34, col, bg), s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); s.scale.set(h * tx.asp, h, 1); s.renderOrder = 9; return s; };
    o.free = function (s) { if (s.parent) s.parent.remove(s); s.material.map.dispose(); s.material.dispose(); };
    var W = 0, H = 0, raf = 0, last = 0, fail = 0, cp = null, cl = new T.Vector3();
    o.look = function (px, py, pz, lx, ly, lz, k) {
      if (!cp) { cp = new T.Vector3(px, py, pz); cl.set(lx, ly, lz); }
      cp.x += (px - cp.x) * k; cp.y += (py - cp.y) * k; cp.z += (pz - cp.z) * k; cl.x += (lx - cl.x) * k; cl.y += (ly - cl.y) * k; cl.z += (lz - cl.z) * k;
      cam.position.copy(cp); cam.lookAt(cl);
    };
    o.run = function (frame, apply, clean) {
      function loop(n) {
        if (o.dead) return; raf = requestAnimationFrame(loop);
        var w = el.clientWidth, h = el.clientHeight, dt = Math.min(0.1, Math.max(0, n - last) / 1000); last = n;
        if (!o.d || !w || !h || el.style.display === "none") return;
        if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
        frame(dt, n / 1000, w / h); R.render(sc, cam);
      }
      RC3D.reg(id, el, function () { return null; }, function (s) {
        var n = RC3D.myName(), i; o.me = -1;
        for (i = 0; i < s.P.length; i++) if (n && String(s.P[i][0]).trim().slice(0, 14).trim() === n) o.me = i;
        apply(s); o.d = s;
      }, function () {
        if (o.dead) return; o.dead = true; window[flag] = 0; cancelAnimationFrame(raf); if (clean) clean();
        try { R.dispose(); R.forceContextLoss(); } catch (e) {} if (el.parentNode) el.parentNode.removeChild(el);
      });
      window[flag] = 1; raf = requestAnimationFrame(function (n) { last = n; loop(n); });
    };
    return o;
  }
  /* طفل كرتوني خفيف */
  function kids(o) {
    var T = o.T, body = new T.CylinderGeometry(0.3, 0.4, 0.8, 10), leg = new T.CylinderGeometry(0.11, 0.11, 0.5, 6), sph = new T.SphereGeometry(1, 12, 9), ring = new T.RingGeometry(0.62, 0.85, 24);
    var gold = new T.MeshBasicMaterial({ color: 0xffd23f, side: T.DoubleSide }), SK = [0xf6c9a0, 0xe0a878, 0xc68642, 0x9a6238], HR = [0x2b1b12, 0x5a3416, 0x1b1b1b, 0x8a5a2a];
    return {
      make: function (i, n, me) {
        var g = new T.Group(), col = parseInt(String(KO.AVC[i % KO.AVC.length]).slice(1), 16) || 0x2f7de1, a, k = { g: g, n: n, me: me, ry: 0, w: 0, x: 0, y: 0, z: 0 };
        o.add(body, o.mat(col), 0, 0.92, 0, g); a = o.add(sph, o.mat(SK[i % 4]), 0, 1.65, 0, g); a.scale.set(0.36, 0.36, 0.36); a = o.add(sph, o.mat(HR[i % 4]), 0, 1.76, -0.06, g); a.scale.set(0.38, 0.3, 0.38);
        [-0.13, 0.13].forEach(function (x) { a = o.add(sph, o.mat(0x111111), x, 1.66, 0.33, g); a.scale.set(0.05, 0.06, 0.04); });
        k.L = o.add(leg, o.mat(0x2a3560), -0.15, 0.27, 0, g); k.R = o.add(leg, o.mat(0x2a3560), 0.15, 0.27, 0, g); k.aL = o.add(leg, o.mat(col), -0.42, 1, 0, g); k.aR = o.add(leg, o.mat(col), 0.42, 1, 0, g);
        if (me) { a = o.add(ring, gold, 0, 0.04, 0, g); a.rotation.x = -Math.PI / 2; }
        k.tag = o.sprite(me ? "أنت" : String(n).slice(0, 14), me ? "#14213d" : "#fff", me ? "#ffd23f" : "rgba(11,19,48,.82)", 0.62); k.tag.position.y = 2.6; g.add(k.tag); o.sc.add(g); return k;
      },
      pose: function (k, x, y, z, dx, dz, mv, t, dt, up) {
        var a, f, s; k.g.position.set(x, y, z);
        if (mv) { a = Math.atan2(dx, dz); f = a - k.ry; f = Math.atan2(Math.sin(f), Math.cos(f)); k.ry += f * Math.min(1, dt * 10); }
        k.g.rotation.y = k.ry; k.w += ((mv ? 1 : 0) - k.w) * Math.min(1, dt * 10); s = Math.sin(t * 12 + x) * 0.75 * k.w; k.L.rotation.x = s; k.R.rotation.x = -s; k.aL.rotation.x = up ? 2.8 : -s; k.aR.rotation.x = up ? 2.8 : s;
      }
    };
  }

  /* ===== البلاط السداسي ===== */
  window.flOpen = function () {
    if (document.getElementById("fl3d")) return;
    var o = stage("fl3d", ["#140c3a", "#3b2a8c", "#7c5cd6", "#1e3a8a"], "FL_3D"), T = o.T, M = window.FL_MAP, n = M.T.length, K = kids(o), P = [], GAP = 6.5, m4 = new T.Matrix4(), i, L, lay = [], stars = [], tl = new Float32Array(n * 3);
    var hexG = new T.CylinderGeometry(M.R * 0.95, M.R * 0.86, 0.5, 6), cw = new T.Color(1, 1, 1), cr = new T.Color(0xff5555), cc = new T.Color();
    for (L = 0; L < 3; L++) {
      var im = new T.InstancedMesh(hexG, new T.MeshLambertMaterial({ color: 0xffffff }), n); im.frustumCulled = false; lay.push(im); o.sc.add(im);
      for (i = 0; i < n; i++) { cc.set(M.LC[L]).multiplyScalar(0.86 + (i % 3) * 0.09); im.setColorAt(i, cc); }
    }
    var wat = o.add(new T.CircleGeometry(60, 32), new T.MeshLambertMaterial({ color: 0x1d4ed8 }), 0, -3 * GAP + 1, 0); wat.rotation.x = -Math.PI / 2;
    var starG = new T.OctahedronGeometry(0.45), starM = new T.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x8a6500 }), y0 = function (l) { return -l * GAP; };
    function tiles(G, t) {
      for (L = 0; L < 3; L++) {
        for (i = 0; i < n; i++) {
          var dy = 0, s = G && L === G.lv ? G.tile[i] : 0, j = L * n + i;
          if (s < 0) { tl[j] = Math.min(14, tl[j] + 0.35); dy = -tl[j]; } else { tl[j] = 0; if (s > 0) dy = Math.sin(t * 45 + i) * 0.07 - (1 - Math.min(1, s)) * 0.15; }
          m4.makeScale(dy <= -13 ? 0.001 : 1, 1, dy <= -13 ? 0.001 : 1); m4.setPosition(M.T[i][0], y0(L) - 0.27 + dy, M.T[i][1]); lay[L].setMatrixAt(i, m4);
          if (G && L === G.lv) { cc.set(M.LC[L]).multiplyScalar(0.86 + (i % 3) * 0.09); if (s) cc.lerp(cr, 0.8); lay[L].setColorAt(i, cc); }
        }
        lay[L].instanceMatrix.needsUpdate = true; if (G && L === G.lv && lay[L].instanceColor) lay[L].instanceColor.needsUpdate = true;
      }
    }
    function recolor() { for (L = 0; L < 3; L++) { for (i = 0; i < n; i++) { cc.set(M.LC[L]).multiplyScalar(0.86 + (i % 3) * 0.09); lay[L].setColorAt(i, cc); } lay[L].instanceColor.needsUpdate = true; } }
    var had = null; tiles(null, 0);
    o.run(function (dt, t, asp) {
      var G = window.FL_G, by = {}, k, p, q, h, m, j, y;
      if (G) { tiles(G, t); had = G; G.bots.forEach(function (b) { by[b.i] = b; }); } else if (had) { had = null; tiles(null, t); recolor(); }
      for (j = 0; j < P.length; j++) {
        k = P[j]; p = o.d.P[j]; q = G && j === G.me ? G : by[j]; k.g.visible = !(G && !q);
        if (q) { k.x = q.x; k.z = q.z; k.y = y0(G.lv) + q.y; K.pose(k, q.x, k.y, q.z, q.dx, q.dz, q.mv, t, dt, q.vy); continue; }
        h = M.home(j, P.length); y = p[1] === 3 ? -3 * GAP + 0.1 + Math.sin(t * 2 + j) * 0.12 : y0(p[1]);
        k.x += (h[0] - k.x) * Math.min(1, dt * 5); k.z += (h[1] - k.z) * Math.min(1, dt * 5); k.y += Math.max(-13 * dt, Math.min(9 * dt, y - k.y));
        K.pose(k, k.x, k.y, k.z, 0, 1, Math.abs(y - k.y) > 0.3, t, dt, k.y > y + 0.5 || p[1] === 3);
      }
      while (stars.length < (G ? G.st.length : 0)) stars.push(o.add(starG, starM, 0, 0, 0)); while (stars.length > (G ? G.st.length : 0)) o.sc.remove(stars.pop());
      for (j = 0; j < stars.length; j++) { stars[j].position.set(G.st[j].x, y0(G.lv) + 1 + Math.sin(t * 3 + j) * 0.12, G.st[j].z); stars[j].rotation.y = t * 2; }
      m = o.student && P[o.me];
      if (m) { h = (G ? 9 : 7) * (asp < 1 ? 1.3 : 1); o.look(m.x * 0.8, m.y + h * (G ? 1.1 : 0.75), m.z * 0.8 + h, m.x * 0.8, m.y + (asp < 1 && !G ? 1.5 : 0), m.z * 0.8 - 1, Math.min(1, dt * 5)); }
      else { h = Math.max(1, 1.5 / asp); o.look(Math.sin(t * 0.1) * 6, 3 + 5 * h, 27 * h, 0, -GAP * 1.35, 0, Math.min(1, dt * 3)); }
    }, function (s) {
      if (P.length === s.P.length && P.every(function (k, j) { return k.n === s.P[j][0] && k.me === (j === o.me); })) return;
      P.forEach(function (k) { o.free(k.tag); o.sc.remove(k.g); });
      P = s.P.map(function (p, j) { var k = K.make(j, p[0], j === o.me), h = M.home(j, s.P.length); k.x = h[0]; k.z = h[1]; k.y = p[1] === 3 ? -3 * GAP : y0(p[1]); return k; });
    });
  };

  /* ===== تحدي الحروف ===== */
  window.hxOpen = function () {
    if (document.getElementById("hx3d")) return;
    var o = stage("hx3d", ["#1a1650", "#2b3f9a", "#0b1a3d"], "HX_3D"), T = o.T, key = "", C = [], L = null, cv = o.R.domElement, ray = new T.Raycaster(), v2 = new T.Vector2(), sig = "", who = null;
    var hexG = new T.CylinderGeometry(0.94, 0.94, 0.55, 6), face = new T.CircleGeometry(0.72, 24), base = o.add(new T.CylinderGeometry(1, 1.06, 0.5, 6), o.mat(0x16255c), 0, -0.6, 0), COLS = [0x1e88e5, 0xfb8c00];
    var bits = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.16, 0.04), new T.MeshBasicMaterial({ color: 0xffffff }), 60), B = [], m4 = new T.Matrix4(), i, ct = new T.Color(); bits.frustumCulled = false; o.sc.add(bits);
    for (i = 0; i < 60; i++) { B.push({ y: -99, x: 0, z: 0, vx: 0, vy: 0, vz: 0 }); bits.setColorAt(i, ct.setHSL(i / 60, 0.9, 0.6)); }
    function build(s) {
      C.forEach(function (c) { o.sc.remove(c.g); c.f.material.map.dispose(); c.f.material.dispose(); c.m.material.dispose(); }); L = window.HX_MAP.layout(s.c.length);
      C = L.map(function (p, i) {
        var g = new T.Group(), m = o.add(hexG, new T.MeshLambertMaterial({ color: 0xeef3ff }), 0, 0, 0, g), f, tx = o.text(s.c.charAt(i), 90, "#ffffff"); m.userData.i = i;
        f = new T.Mesh(new T.PlaneGeometry(1.35 * tx.asp, 1.35), new T.MeshBasicMaterial({ map: tx, transparent: true, color: 0x14213d })); f.rotation.x = -Math.PI / 2; f.position.y = 0.285; g.add(f);
        g.position.set(p[0], 0, p[1]); o.sc.add(g); return { g: g, m: m, f: f, o: "-", sp: 0 };
      });
      base.scale.set(L.w * 0.66, 1, L.h * 0.62);
    }
    window.HX_PICK = function (x, y) {
      var r = cv.getBoundingClientRect(), h; v2.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); ray.setFromCamera(v2, o.cam);
      h = ray.intersectObjects(C.map(function (c) { return c.m; })); return h.length ? h[0].object.userData.i : -1;
    };
    o.run(function (dt, t, asp) {
      var s = o.d, i, c, sel, y, d, my = s.hp === "pick" && s.cur === o.me, tan = Math.tan(o.cam.fov * Math.PI / 360);
      for (i = 0; i < C.length; i++) {
        c = C[i]; sel = i === s.sel && s.hp !== "pick"; if (c.sp > 0) c.sp = Math.max(0, c.sp - dt * 1.4);
        y = sel ? 0.55 + Math.sin(t * 5) * 0.08 : my && c.o === "-" ? 0.12 + Math.sin(t * 4 + i) * 0.1 : 0;
        c.g.position.y += (y + Math.sin(c.sp * Math.PI) * 1.6 - c.g.position.y) * Math.min(1, dt * 9); c.g.rotation.x = c.sp * Math.PI * 2;
        c.m.material.color.setHex(sel ? 0xffd23f : c.o === "-" ? 0xeef3ff : COLS[+c.o]); c.f.material.color.setHex(sel || c.o === "-" ? 0x14213d : 0xffffff);
      }
      for (i = 0; i < 60; i++) { c = B[i]; if (c.y > -5) { c.vy -= 9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; } m4.makeRotationY(t * 5 + i); m4.setPosition(c.x, c.y, c.z); bits.setMatrixAt(i, m4); } bits.instanceMatrix.needsUpdate = true;
      /* الجوال: اللوحة كاملة، وتنزل أسفل البطاقة أثناء السؤال */
      d = Math.max((L.h + 1.6) / 2 / tan * (o.student && asp < 1 ? 1 : 0.86), (L.w + 0.7) / 2 / tan / asp); sel = o.student && asp < 1 && s.hp === "ask" ? -L.h * 0.55 : 0;
      o.look(0, d * 0.92, d * 0.42 + sel, 0, 0, sel + 0.25, Math.min(1, dt * 4));
    }, function (s) {
      if (s.c && key !== s.r + s.c) { key = s.r + s.c; build(s); sig = ""; }
      if (!C.length || sig === s.o) return;
      for (var i = 0; i < C.length; i++) if (C[i].o !== s.o.charAt(i)) {
        C[i].o = s.o.charAt(i); if (sig) { C[i].sp = 1; B.forEach(function (b) { b.x = L[i][0]; b.z = L[i][1]; b.y = 0.6; b.vx = Math.random() * 6 - 3; b.vz = Math.random() * 6 - 3; b.vy = 3 + Math.random() * 4; }); }
      }
      sig = s.o;
    }, function () { window.HX_PICK = null; });
  };
})();
