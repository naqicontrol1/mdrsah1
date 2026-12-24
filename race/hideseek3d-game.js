/* مشهد الغميضة والمطاردة 3D: يرسم فقط. الحالة من hideseek.js (اللقطة + HS_G أثناء لعب الطالب). بلا ظلال ثقيلة. */
(function () {
  window.hsOpen = function () {
    var T = window.THREE, RC = window.RC3D, M = window.HS_MAP, H = M.H, student = !document.getElementById("games");
    if (document.getElementById("hs3d")) return;
    var el = document.createElement("div"); el.id = "hs3d";
    /* snake3d.js يكتب style الإطار كل ربع ثانية، فالثابت هنا في ورقة أنماط */
    if (!document.getElementById("hsCss")) { var st = document.createElement("style"); st.id = "hsCss"; st.textContent = "#hs3d{position:fixed;z-index:9000;overflow:hidden;background:#9fdcff}"; document.head.appendChild(st); }
    var R = new T.WebGLRenderer({ antialias: false }); /* الخطأ هنا يعيد snake3d.js إلى العرض البسيط */
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    R.domElement.style.cssText = "display:block;width:100%;height:100%"; el.appendChild(R.domElement); document.body.appendChild(el);
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 140), W = 0, HH = 0, raf = 0, dead = false, last = 0, d = null, me = -1, P = [], G0 = null, gems = [];
    sc.background = new T.Color(0x9fdcff); sc.fog = new T.Fog(0x9fdcff, 45, 100);
    sc.add(new T.HemisphereLight(0xffffff, 0x5a8a4a, 0.95)); var sun = new T.DirectionalLight(0xffffff, 0.6); sun.position.set(6, 14, 8); sc.add(sun);
    var mats = {}; function mat(c) { return mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c })); }
    function add(g, m, x, y, z, p) { var o = new T.Mesh(g, m); o.position.set(x, y, z); (p || sc).add(o); return o; }
    var g1 = add(new T.PlaneGeometry(160, 160), mat(0x4f9d45), 0, -0.02, 0); g1.rotation.x = -Math.PI / 2;
    var tile = document.createElement("canvas"); tile.width = tile.height = 64; var tc = tile.getContext("2d"); tc.fillStyle = "#74c953"; tc.fillRect(0, 0, 64, 64); tc.fillStyle = "#69bd4a"; tc.fillRect(0, 0, 32, 32); tc.fillRect(32, 32, 32, 32);
    var tt = new T.CanvasTexture(tile); tt.wrapS = tt.wrapT = T.RepeatWrapping; tt.repeat.set(8, 8);
    var g2 = add(new T.PlaneGeometry(2 * H, 2 * H), new T.MeshLambertMaterial({ map: tt }), 0, 0, 0); g2.rotation.x = -Math.PI / 2;
    var box = new T.BoxGeometry(1, 1, 1), sph = new T.SphereGeometry(1, 12, 9), cyl = new T.CylinderGeometry(1, 1, 1, 12), cone = new T.ConeGeometry(1, 1, 8), i;
    function B(w, h, l, c, x, y, z, p) { var o = add(box, mat(c), x, y, z, p); o.scale.set(w, h, l); return o; }
    /* السور */
    [[0, -H, 1], [0, H, 1], [-H, 0, 0], [H, 0, 0]].forEach(function (f) { B(f[2] ? 2 * H + 0.4 : 0.25, 0.25, f[2] ? 0.25 : 2 * H + 0.4, 0xf4e3b0, f[0], 0.75, f[1]); });
    var post = new T.InstancedMesh(box, mat(0xd9c188), 64), m4 = new T.Matrix4(); for (i = 0; i < 64; i++) { var t = (i % 16) / 16 * 2 * H - H, sd = i >> 4; m4.makeScale(0.35, 1.1, 0.35); m4.setPosition(sd === 0 ? t : sd === 1 ? -t : sd === 2 ? -H : H, 0.55, sd === 0 ? -H : sd === 1 ? H : sd === 2 ? -t : t); post.setMatrixAt(i, m4); } sc.add(post);
    M.solid.forEach(function (o) {
      var x = o[0], z = o[1], r = o[2], a;
      if (o[3] === "tree") { a = add(cyl, mat(0x8a5a32), x, 1.1, z); a.scale.set(0.38, 2.2, 0.38); a = add(sph, mat(0x3c9a43), x, 3, z); a.scale.set(1.7, 1.5, 1.7); a = add(sph, mat(0x57b84f), x + 0.3, 3.9, z - 0.2); a.scale.set(1.1, 1, 1.1); }
      else if (o[3] === "house") { B(2.6, 2, 2.6, 0xf2d3a0, x, 1, z); a = add(new T.ConeGeometry(2.3, 1.5, 4), mat(0xd9534f), x, 2.75, z); a.rotation.y = Math.PI / 4; B(0.7, 1.2, 0.1, 0x7a4a2a, x, 0.6, z + 1.32); B(0.5, 0.5, 0.1, 0x7fd0ff, x + 0.85, 1.2, z + 1.32); }
      else if (o[3] === "well") { a = add(cyl, mat(0xa9afbd), x, 0.45, z); a.scale.set(r, 0.9, r); a = add(cyl, mat(0x3d82cf), x, 0.92, z); a.scale.set(r * 0.72, 0.03, r * 0.72); B(0.15, 2, 0.15, 0x8a5a32, x - 1.2, 1.4, z); B(0.15, 2, 0.15, 0x8a5a32, x + 1.2, 1.4, z); a = add(new T.ConeGeometry(1.9, 0.9, 4), mat(0xc0502f), x, 2.7, z); a.rotation.y = Math.PI / 4; }
      else { B(1.3, 1.3, 1.3, 0xc98a4a, x - 0.35, 0.65, z); B(1, 1, 1, 0xb5763a, x + 0.75, 0.5, z + 0.35).rotation.y = 0.4; B(0.9, 0.9, 0.9, 0xd9a05a, x - 0.2, 1.75, z).rotation.y = 0.3; }
    });
    var bmat = new T.MeshLambertMaterial({ color: 0x2f8f3c, transparent: true, opacity: 0.86 }), bmat2 = new T.MeshLambertMaterial({ color: 0x43a84d, transparent: true, opacity: 0.86 });
    M.bush.forEach(function (b) { [[0, 0.6, 0, 1.05], [0.7, 0.45, 0.4, 0.75], [-0.7, 0.45, 0.3, 0.8], [0.1, 0.5, -0.75, 0.75]].forEach(function (q, j) { var o = add(sph, j % 2 ? bmat2 : bmat, b[0] + q[0], q[1], b[1] + q[2]); o.scale.set(q[3], q[3] * 0.85, q[3]); }); });
    /* اللاعبون */
    var body = new T.CylinderGeometry(0.3, 0.4, 0.8, 10), leg = new T.CylinderGeometry(0.11, 0.11, 0.5, 6), blob = new T.CircleGeometry(0.55, 16), ringG = new T.RingGeometry(0.7, 0.95, 24);
    var shade = new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }), red = new T.MeshBasicMaterial({ color: 0xff2d2d, side: T.DoubleSide }), gold = new T.MeshBasicMaterial({ color: 0xffd23f, side: T.DoubleSide });
    var SK = [0xf6c9a0, 0xe0a878, 0xc68642, 0x9a6238], HR = [0x2b1b12, 0x5a3416, 0x1b1b1b, 0x8a5a2a];
    function tag(n, mine) {
      var c = document.createElement("canvas"), x = c.getContext("2d"), f = "900 34px Tajawal,Tahoma,Arial"; x.font = f; c.width = Math.min(320, Math.ceil(x.measureText(n).width) + 32); c.height = 50;
      x.font = f; x.fillStyle = mine ? "#ffd23f" : "rgba(11,19,48,.82)"; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, c.width, 50, 18); else x.rect(0, 0, c.width, 50); x.fill();
      x.fillStyle = mine ? "#14213d" : "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl"; x.fillText(n, c.width / 2, 26);
      var tx = new T.CanvasTexture(c); tx.minFilter = T.LinearFilter; var s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); s.scale.set(c.width / 50 * 0.62, 0.62, 1); s.position.y = 2.65; s.renderOrder = 9; return s;
    }
    function flat(g, m, y, p) { var o = add(g, m, 0, y, 0, p); o.rotation.x = -Math.PI / 2; return o; }
    function kid(i, n) {
      var g = new T.Group(), col = parseInt(String(KO.AVC[i % KO.AVC.length]).slice(1), 16) || 0x2f7de1, a;
      add(body, mat(col), 0, 0.92, 0, g); a = add(sph, mat(SK[i % 4]), 0, 1.65, 0, g); a.scale.set(0.36, 0.36, 0.36);
      a = add(sph, mat(HR[i % 4]), 0, 1.76, -0.06, g); a.scale.set(0.38, 0.3, 0.38);
      a = add(sph, mat(0x111111), -0.13, 1.66, 0.33, g); a.scale.set(0.05, 0.06, 0.04); a = add(sph, mat(0x111111), 0.13, 1.66, 0.33, g); a.scale.set(0.05, 0.06, 0.04);
      var k = { g: g, x: 0, z: 0, L: add(leg, mat(0x2a3560), -0.15, 0.27, 0, g), R: add(leg, mat(0x2a3560), 0.15, 0.27, 0, g), aL: add(leg, mat(col), -0.42, 1, 0, g), aR: add(leg, mat(col), 0.42, 1, 0, g), ry: 0, w: 0, n: n };
      flat(blob, shade, 0.02, g); k.me = flat(ringG, gold, 0.03, g); k.me.visible = i === me; k.sk = flat(ringG, red, 0.04, g); k.sk.scale.set(1.35, 1.35, 1);
      /* عدسة الباحث */
      k.lens = new T.Group(); a = new T.Mesh(new T.TorusGeometry(0.24, 0.06, 6, 14), mat(0xffd23f)); a.position.y = 0.35; k.lens.add(a); a = add(leg, mat(0x7a4a2a), 0, 0, 0, k.lens); a.scale.set(0.5, 0.7, 0.5); k.lens.position.set(0.55, 1.15, 0.2); g.add(k.lens);
      k.tag = tag(i === me ? "أنت" : String(n).slice(0, 14), i === me); g.add(k.tag); sc.add(g); return k;
    }
    function wipe() { P.forEach(function (k) { sc.remove(k.g); k.tag.material.map.dispose(); k.tag.material.dispose(); }); P = []; }
    var gemG = new T.OctahedronGeometry(0.42), gemM = new T.MeshLambertMaterial({ color: 0x35c9ff, emissive: 0x1177aa });
    function pose(k, x, z, dx, dz, mv, t, dt) {
      k.g.position.set(x, 0, z);
      if (mv) { var a = Math.atan2(dx, dz), f = a - k.ry; f = Math.atan2(Math.sin(f), Math.cos(f)); k.ry += f * Math.min(1, dt * 10); }
      k.g.rotation.y = k.ry; k.w += ((mv ? 1 : 0) - k.w) * Math.min(1, dt * 10);
      var s = Math.sin(t * 12 + x) * 0.75 * k.w; k.L.rotation.x = s; k.R.rotation.x = -s; k.aL.rotation.x = -s; k.aR.rotation.x = s; k.g.position.y = Math.abs(s) * 0.09;
    }
    var cp = new T.Vector3(0, 26, 24), cl = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3();
    function loop(n) {
      if (dead) return; raf = requestAnimationFrame(loop);
      var dt = Math.min(0.1, (n - last) / 1000), t = n / 1000, G = window.HS_G, i, k, p, q, dx, dz, l, w = el.clientWidth, h = el.clientHeight; last = n;
      if (!d || !w || !h || el.style.display === "none") return;
      if (w !== W || h !== HH) { W = w; HH = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      var by = {}; if (G) G.bots.forEach(function (b) { by[b.i] = b; });
      for (i = 0; i < P.length; i++) {
        k = P[i]; p = d.P[i]; q = G && i === G.me ? G : by[i];
        if (q) { k.x = q.x; k.z = q.z; pose(k, q.x, q.z, q.dx, q.dz, q.mv, t, dt); }
        else { dx = p[1] / 10 - k.x; dz = p[2] / 10 - k.z; l = Math.sqrt(dx * dx + dz * dz); if (l > 0.08) { var st = Math.min(l, Math.max(4.5, l * 1.4) * dt); k.x += dx / l * st; k.z += dz / l * st; } pose(k, k.x, k.z, dx, dz, l > 0.15, t, dt); }
        k.sk.visible = k.lens.visible = !!p[3]; k.g.visible = !(G && i !== G.me && !q);
        if (q && q !== G && q.st > 0 && !G.sk) k.g.rotation.y += Math.sin(t * 20) * 0.3;
        if (G && i === G.me && G.hit > 0) k.g.rotation.z = Math.sin(t * 40) * 0.25; else k.g.rotation.z = 0;
      }
      if (G !== G0) { G0 = G; }
      var ng = G ? G.gems.length : 0; while (gems.length < ng) gems.push(add(gemG, gemM, 0, 0.8, 0)); while (gems.length > ng) sc.remove(gems.pop());
      for (i = 0; i < ng; i++) { gems[i].position.set(G.gems[i].x, 0.85 + Math.sin(t * 3 + i) * 0.12, G.gems[i].z); gems[i].rotation.y = t * 2 + i; }
      var asp = w / h, m = student && P[me];
      if (m) { var z = (G ? 9.5 : 7.5) * (asp < 1 ? 1.25 : 1); v1.set(m.x, z * (G ? 1.05 : 0.8), m.z + z); v2.set(m.x, asp < 1 && !G ? 1.6 : 0.6, m.z - 1); }
      else { var f = Math.max(24, 27 / Math.min(1.5, asp)); v1.set(0, f * 0.85, f * 0.82); v2.set(0, 0, 0.8); }
      cp.lerp(v1, Math.min(1, dt * 5)); cl.lerp(v2, Math.min(1, dt * 5)); cam.position.copy(cp); cam.lookAt(cl);
      R.render(sc, cam);
    }
    function apply(s) {
      var n = RC.myName(), mi = -1, i; for (i = 0; i < s.P.length; i++) if (n && String(s.P[i][0]).trim().slice(0, 14).trim() === n) mi = i;
      if (P.length !== s.P.length || mi !== me || P.some(function (k, j) { return k.n !== s.P[j][0]; })) { wipe(); me = mi; P = s.P.map(function (p, j) { var k = kid(j, p[0]); k.x = p[1] / 10; k.z = p[2] / 10; return k; }); }
      d = s;
    }
    function close() {
      if (dead) return; dead = true; window.HS_3D = 0; cancelAnimationFrame(raf); wipe();
      try { R.dispose(); R.forceContextLoss(); } catch (e) {}
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    RC.reg("hs3d", el, function () { return null; }, apply, close);
    window.HS_3D = 1; raf = requestAnimationFrame(function (n) { last = n; loop(n); });
  };
})();
