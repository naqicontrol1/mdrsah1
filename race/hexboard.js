/* تحدي الحروف 3D: فريقان، ولوحة خلايا سداسية. صاحب الدور يختار حرفًا، ثم يجيب الجميع، وأسرع إجابة صحيحة تكسب الخلية لفريقها. */
(function () {
  if (!window.PG || !PG.define) return;
  var clamp = PG.clamp, esc = KO.esc, AB = "أبتثجحخدذرزسشصضطظعغفقكلمنهوي", TC = ["#1e88e5", "#fb8c00"], TN = ["الصقور", "النجوم"], TI = ["🦅", "⭐"], SQ = Math.sqrt(3);
  function letter(t) {
    t = String(t).replace(/\{img:[^}]*\}/g, "").replace(/[\u064B-\u0652\u0640]/g, "").trim().replace(/^ال(?=\S{2})/, "").replace(/^[إآاٱ]/, "أ");
    return AB.indexOf(t.charAt(0)) >= 0 ? t.charAt(0) : "";
  }
  /* مواضع الخلايا: صفوف متداخلة */
  function layout(n) {
    var c = n <= 12 ? 4 : n <= 20 ? 5 : 6, out = [], i = 0, r = 0, k, x, rows = [];
    while (i < n) { k = Math.min(n - i, r % 2 ? c - 1 : c); rows.push(k); i += k; r++; }
    for (r = 0; r < rows.length; r++) for (x = 0; x < rows[r]; x++) out.push([-(x - (rows[r] - 1) / 2) * SQ, (r - (rows.length - 1) / 2) * 1.5]);
    out.w = c * SQ; out.h = (rows.length - 1) * 1.5 + 2; return out;
  }
  window.HX_MAP = { layout: layout, TC: TC };
  var fly = {};
  function arena(c, w, h, s, me, dt) {
    var L = layout(s.c.length), top = 34, k = Math.min((w - 12) / L.w, (h - top - 8) / L.h), cy = top + (h - top) / 2, i, o, g = c.createLinearGradient(0, 0, 0, h), t = PG.now() / 1000, r;
    g.addColorStop(0, "#1a1650"); g.addColorStop(1, "#0b1a3d"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    PG.label(c, TI[0] + " " + TN[0] + " " + s.sc[0], w * 0.78, 18, 17, "#8ecbff"); PG.label(c, TI[1] + " " + TN[1] + " " + s.sc[1], w * 0.22, 18, 17, "#ffc37a");
    for (i = 0; i < s.c.length; i++) {
      o = s.o.charAt(i); r = k * (i === s.sel && s.hp !== "pick" ? 0.96 + 0.05 * Math.sin(t * 7) : 0.92);
      PG.hexPath(c, w / 2 + L[i][0] * k, cy + L[i][1] * k, r);
      c.fillStyle = i === s.sel && s.hp !== "pick" ? "#ffd23f" : o === "-" ? "#f1f5ff" : TC[+o]; c.fill(); c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,.35)"; c.stroke();
      c.fillStyle = o === "-" || (i === s.sel && s.hp !== "pick") ? "#14213d" : "#fff"; c.font = "900 " + Math.round(k * 0.85) + "px Tajawal,Tahoma,Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s.c.charAt(i), w / 2 + L[i][0] * k, cy + L[i][1] * k);
    }
    this.hit = [L, w / 2, cy, k];
  }
  function pickAt(v, x, y) {
    if (v.gl() && window.HX_PICK) return window.HX_PICK(x, y);
    var b = v.cv && v.cv.getBoundingClientRect(), H = v.hit, i, d, best = -1, bd = 1; if (!b || !H) return -1;
    for (i = 0; i < H[0].length; i++) { d = Math.sqrt(Math.pow(b.left + H[1] + H[0][i][0] * H[3] - x, 2) + Math.pow(b.top + H[2] + H[0][i][1] * H[3] - y, 2)) / H[3]; if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function turn(s) { return '<b style="color:' + (s.tm ? "#ffc37a" : "#8ecbff") + '">' + TI[s.tm] + " " + esc(s.P[s.cur] ? s.P[s.cur][0] : "") + "</b>"; }

  PG.define({
    id: "hex", name: "تحدي الحروف 3D", short: "الحروف", icon: "🔤", gl: "HX_3D", gv: "HX_G", img: "lab/thumb/hex.jpg",
    ask: "الأسرع يكسب الخلية لفريقه", teach: "",
    intro: "فريقان: 🦅 الصقور و⭐ النجوم. صاحب الدور يختار حرفًا من اللوحة، ثم يظهر السؤال للجميع.<br>أسرع إجابة صحيحة تكسب الخلية لفريقها. الفريق صاحب الخلايا الأكثر يفوز.",
    arena: arena,
    E: {
      setup: function () {
        var S = this.S, n, L = [], i, l, by = this.by = {}, self = this;
        PG.mix(S.P.map(function (p, i) { return i; })).forEach(function (j, k) { var p = S.P[j]; p.tm = k % 2; p.pts = 0; p.got = 0; p.tn = 0; });
        this.qs.forEach(function (x, i) { l = letter(x.o[x.a]); if (l) (by[l] = by[l] || []).push(i); });
        n = clamp(Math.round(S.tot / 17), 9, 28);
        for (l in by) L.push(l);
        L = PG.mix(L).slice(0, n); l = PG.mix(AB.split("")); for (i = 0; L.length < n; i++) if (L.indexOf(l[i]) < 0) L.push(l[i]);
        L.sort(function (a, b) { return AB.indexOf(a) - AB.indexOf(b); });
        S.c = L.join(""); S.o = L.map(function () { return "-"; }).join(""); S.sc = [0, 0]; S.used = []; S.sel = -1; S.win = -1; S.wt = -1; S.tm = Math.random() < 0.5 ? 0 : 1; S.hp = ""; S.cur = -1;
      },
      give: function () {},
      playSec: function () { return 0; },
      next: function () {
        var S = this.S, t = 1 - S.tm, best = -1, i, p;
        S.P.forEach(function (p) { p.q = null; p.res = 0; });
        for (var k = 0; k < 2 && best < 0; k++, t = 1 - t) for (i = 0; i < S.P.length; i++) { p = S.P[i]; if (p.tm === t && (best < 0 || p.tn < S.P[best].tn)) best = i; }
        p = S.P[best]; p.tn++; S.tm = p.tm; S.cur = best; S.hp = "pick"; S.tl = 10; S.bt = 2 + Math.random() * 2; S.sel = -1; S.win = -1; S.an = "";
        this.say("دور " + p.n + "، اختر حرفًا"); this.ch(true);
      },
      all: function () { for (var i = 0; i < this.S.P.length; i++) this.onMe(this.S.P[i].id, this.kOf(this.S.P[i])); },
      pick: function (c) {
        var S = this.S, by = this.by, i, a, q, o, f, l, self = this;
        if (S.hp !== "pick" || S.o.charAt(c) !== "-") return;
        if (!by) { by = this.by = {}; this.qs.forEach(function (x, i) { l = letter(x.o[x.a]); if (l) (by[l] = by[l] || []).push(i); }); }
        /* سؤال يبدأ جوابه بالحرف إن وُجد، وإلا سؤال لم يُستخدم من بقية الأسئلة */
        f = function (x) { return S.used.indexOf(x) < 0; };
        a = (by[S.c.charAt(c)] || []).filter(f);
        if (!a.length) { a = []; for (i = 0; i < this.qs.length; i++) if (f(i) && S.c.indexOf(letter(this.qs[i].o[this.qs[i].a]) || "#") < 0) a.push(i); }
        if (!a.length) for (i = 0; i < this.qs.length; i++) if (f(i)) a.push(i);
        if (!a.length) { S.used = []; for (i = 0; i < this.qs.length; i++) a.push(i); }
        i = a[Math.floor(Math.random() * a.length)]; S.used.push(i); q = this.qs[i];
        o = PG.mix(q.o.map(function (x, j) { return j; }));
        S.q = { t: q.q, o: o.map(function (j) { return q.o[j]; }), a: o.indexOf(q.a) }; l = ++this.qn;
        S.sel = c; S.hp = "ask"; S.tl = this.sec - 0.3;
        S.P.forEach(function (p) { p.res = 0; p.q = { id: l, t: S.q.t, o: S.q.o, a: S.q.a }; p.qT = 0; p.bt = 3 + 7 * Math.random(); });
        this.all(); this.sfx("pick"); this.ch(true);
      },
      step: function (dt) {
        var S = this.S, i, open = 0, fr = [];
        if (!S.hp) return this.next();
        S.tl -= dt;
        if (S.hp === "pick") {
          S.bt -= dt;
          if (S.tl <= 0 || (S.P[S.cur].bot && S.bt <= 0)) { for (i = 0; i < S.o.length; i++) if (S.o.charAt(i) === "-") fr.push(i); this.pick(fr[Math.floor(Math.random() * fr.length)]); }
        } else if (S.hp === "ask") {
          for (i = 0; i < S.P.length; i++) if (S.P[i].q) open++;
          if (S.tl <= 0 || !open) {
            S.P.forEach(function (p) { p.q = null; }); S.hp = "show"; S.tl = 3.5; S.an = S.q.o[S.q.a];
            if (S.win >= 0) { S.o = S.o.slice(0, S.sel) + S.P[S.win].tm + S.o.slice(S.sel + 1); S.sc[S.P[S.win].tm]++; S.P[S.win].got++; this.sfx("win"); this.say("الخلية لفريق " + TN[S.P[S.win].tm]); }
            this.ch(true);
          }
        } else if (S.tl <= 0) { if (S.o.indexOf("-") < 0) this.finish(); else this.next(); }
      },
      /* بعد أول إجابة صحيحة مهلة ثانيتين للبقية، ولا تضيع إجابة وصلت متأخرة قليلًا */
      onOk: function (i, p) { var S = this.S; if (S.win < 0) { S.win = i; S.tl = Math.min(S.tl, 2); p.pts += 20; return 2; } p.pts += 5; return 1; },
      input: function (i, e, o, n) { var S = this.S; if (e === "a") return this.answer(i, n, o); if (e === "c" && i === S.cur && S.ph === "run" && !this.paused) this.pick(Math.floor(+o)); },
      rank: function () {
        var S = this.S, w = S.wt = S.sc[0] === S.sc[1] ? -1 : S.sc[0] > S.sc[1] ? 0 : 1, out = S.P.map(function (p, i) { return i; });
        out.sort(function (a, b) { return (w < 0 ? 0 : (S.P[a].tm === w ? 0 : 1) - (S.P[b].tm === w ? 0 : 1)) || S.P[b].pts - S.P[a].pts || a - b; }); return out;
      },
      winSay: function (n) { var w = this.S.wt; return (w < 0 ? "انتهى التحدي بالتعادل" : "فاز فريق " + TN[w]) + ". ألف مبروك " + n; },
      icon: function (p) { return TI[p.tm]; },
      row: function (p) { return [p.n, p.tm, p.pts, p.got, p.q ? 1 : 0]; },
      more: function (s) { var S = this.S; s.c = S.c; s.o = S.o; s.sc = S.sc; s.hp = S.hp; s.cur = S.cur; s.tm = S.tm; s.sel = S.sel; s.win = S.hp === "show" ? S.win : -1; s.an = S.hp === "show" ? S.an : ""; s.tl = Math.max(0, Math.round((S.tl || 0) * 10) / 10); s.wt = S.wt; if (S.hp === "ask") { s.q = [S.q.t, S.q.o]; s.qi = this.qn; } }
    },
    V: {
      key2: function () { var s = this.s; return s.hp + s.cur + "/" + s.sel + "/" + s.o; },
      tleft: function () { return Math.max(0, Math.ceil(this.s.tl - (this.s.ps ? 0 : (PG.now() - this.at) / 1000))); },
      head: function () {
        var s = this.s, sc = '<b style="color:#8ecbff">🦅 ' + s.sc[0] + '</b> : <b style="color:#ffc37a">' + s.sc[1] + " ⭐</b>";
        if (s.hp === "pick") return sc + " • دور " + turn(s) + " يختار حرفًا " + this.tleft();
        if (s.hp === "ask") return sc + " • حرف " + s.c.charAt(s.sel) + ": " + esc(s.q[0]);
        if (s.hp === "show") return sc + " • الإجابة: " + esc(s.an) + (s.win >= 0 ? " — كسبها " + esc(s.P[s.win][0]) : " — لم يكسبها أحد");
        return sc;
      },
      okHtml: function (res) { return '<div class="ko-rbn ko-big">' + (res[2] > 1 ? "⚡ كنت الأسرع! الخلية لفريقك +20" : "✅ إجابة صحيحة +5") + "</div>"; },
      badHtml: function () { return '<div class="ko-rbn">إجابة خاطئة</div>'; },
      body: function (res) {
        var s = this.s, k = this.k;
        if (s.hp === "ask" && k && k.id === s.qi) return this.question(k, "حرف " + s.c.charAt(s.sel) + ": " + this.ask());
        if (res && s.hp !== "pick") return '<div class="xt-card' + (res[0] === 2 ? " rk-bad" : "") + '">' + (res[0] === 1 ? this.okHtml(res) : this.badHtml()) + "</div>";
        return this.idle();
      },
      idle: function () {
        var s = this.s, me = this.myI(), t = "";
        if (s.hp === "pick") t = s.cur === me ? "👆 دورك! اضغط على حرف" : "دور " + turn(s) + " يختار حرفًا";
        else if (s.hp === "show") t = "الإجابة: <b>" + esc(s.an) + "</b><br>" + (s.win >= 0 ? TI[s.P[s.win][1]] + " كسبها " + esc(s.P[s.win][0]) : "لم يكسبها أحد");
        else t = "انتظر بقية زملائك…";
        return '<div class="hx-msg"><div class="ko-msg">' + t + "</div></div>";
      },
      after: function () {
        var v = this, d, x0, y0;
        if (!document.getElementById("hxCss")) { d = document.createElement("style"); d.id = "hxCss"; d.textContent = ".hx-msg .ko-msg{font-size:clamp(18px,4.500vw,26px);font-weight:900}.arc3d .hx-msg{margin-top:44px}.hx-tap{position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:auto;z-index:5}"; document.head.appendChild(d); }
        if (this.o.role === "t" || this.s.hp !== "pick" || this.s.cur !== this.myI()) return;
        d = document.createElement("div"); d.className = "hx-tap"; this.box.appendChild(d); this.sf("seat");
        d.onclick = function (e) { var i = pickAt(v, e.clientX, e.clientY); if (i >= 0 && v.s.o.charAt(i) === "-" && v.s.hp === "pick") { v.sf("pick"); v.o.send("c", i, null); if (d.parentNode) d.parentNode.removeChild(d); } };
      },
      champTop: function () { var s = this.s, p = this.me(); return '<div class="ko-ban"><div class="ko-rbn ko-big" style="background:' + (s.wt < 0 ? "#888" : TC[s.wt]) + ';color:#fff">' + (s.wt < 0 ? "تعادل!" : "فاز فريق " + TN[s.wt] + " " + TI[s.wt]) + "</div><p>🦅 " + s.sc[0] + " : " + s.sc[1] + " ⭐" + (p && s.wt >= 0 ? " — " + (p[1] === s.wt ? "مبروك لفريقك!" : "حظًا أوفر لفريقك") : "") + "</p></div>"; },
      status: function (p) { return TI[p[1]] + " " + TN[p[1]] + " • " + this.s.sc[p[1]] + " خلية • " + p[2] + " نقطة"; }
    }
  });
})();
