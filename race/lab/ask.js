/* «سؤال واحد للجميع»: يربط ألعاب هذا النوع بغرفة القسم. المعلم ينشر السؤال، والطلاب يجيبون من أجهزتهم.
   إذا زاد الطلاب عن مقاعد اللعبة وُزّعوا على المقاعد، وتُحسب إجابة أغلبية المقعد. (ES5 للأجهزة القديمة) */
(function () {
  "use strict";
  var L = window.LAB, esc = L.esc, COL = ["#1668b8", "#b85a00", "#1c7a43", "#7a35ad"];
  var TEAM = ["الصقور", "النمور", "الفرسان", "النجوم", "الأبطال", "الرعد", "البرق", "الأسود"];
  function clean(t) { return String(t).replace(/§\d+§/g, ""); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* الفائز في لوحة نهاية اللعبة */
  window.RCW = {
    ok: function () {}, bad: function () {}, win: function () {},
    h: function (a) { a = (a || []).filter(Boolean); return a.length ? '<div class="rcw">🏆 ' + (a.length > 1 ? "الفائزون: " : "الفائز: ") + esc(a.join(" و ")) + "</div>" : ""; }
  };

  /* ===== المعلم ===== */
  /* c: {g,info,rc,names,left(name)→غير متصل,bot(name),imgs,sec,read,own(name,obj),recs(rows)} */
  L.askHost = function (c) {
    var rc = c.rc, info = c.info, S = null, cur = null, seat = {}, mem = {}, votes = {}, done = {}, right = {}, wrong = {}, robots = {}, wait = [], tried = 0, lastLeft = -1, still = 0, t0 = 0, timer = 0, order = [], turn = "", rolled = 0;
    var el = function () { return rc._ && rc._.el; };
    function sit(n, s) { seat[n] = s; (mem[s] = mem[s] || []).push(n); if (!has(right, n)) { right[n] = 0; wrong[n] = 0; } }
    function tell(s) { (mem[s] || []).forEach(function (n) { c.own(n, { s: s, m: mem[s].length > 1 || s !== n ? mem[s] : 0 }); }); }
    function small() { var b = "", k = 1e9; order.forEach(function (s) { var x = (mem[s] || []).length; if (x < k) { k = x; b = s; } }); return b; }

    /* توزيع المقاعد قبل فتح اللعبة */
    var ns = c.names.slice(), cap = info.cap || 999, who;
    if (ns.length <= cap) { who = ns.slice(); ns.forEach(function (n) { sit(n, n); }); }
    else if (cap <= 8) {
      who = TEAM.slice(0, cap);
      ns.map(function (n) { return [Math.random(), n]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x, i) { sit(x[1], who[i % cap]); });
    } else { who = ns.slice(0, cap); who.forEach(function (n) { sit(n, n); }); ns.slice(cap).forEach(function (n, i) { sit(n, who[i % cap]); }); }
    if (info.sz) {
      var full = info.sz.filter(function (k) { return k >= who.length; })[0] || info.sz[info.sz.length - 1], k = 0, r;
      while (who.length < full) { r = "روبوت " + ++k; robots[r] = 1; who.push(r); }
    }
    order = who.slice(); order.forEach(function (s) { if (mem[s]) tell(s); });

    function live(s) { return (mem[s] || []).filter(function (n) { return !c.off(n); }); }
    function snap() { try { return rc._ && rc._.snap(); } catch (e) { return null; } }
    function submit(s) {
      var v = votes[s] || {}, n = {}, best = -1, k;
      (mem[s] || []).forEach(function (x) { if (has(v, x)) n[v[x].k] = (n[v[x].k] || 0) + 1; });
      for (k in n) if (best < 0 || n[k] > n[best] || (n[k] === n[best] && first(v, +k) < first(v, best))) best = +k;
      if (best < 0) return;
      done[s] = 1; try { rc.gh && rc.gh(s, best, cur.id); } catch (e) {}
    }
    function first(v, k) { var m = 1e15; for (var n in v) if (v[n].k === k) m = Math.min(m, v[n].t); return m; }
    function next() {
      var e = el(); if (!e) return;
      var b = e.querySelector('[data-c="next"]'), i, a;
      if (!b) { a = e.querySelectorAll("button"); for (i = 0; i < a.length; i++) if (/التالي/.test(a[i].textContent)) { b = a[i]; break; } }
      if (b) b.click();
    }
    /* كل ثلث ثانية: يرسل إجابة المقعد عند اكتمال أصوات أعضائه أو قرب نهاية الوقت، ويكشف الحل حين يجيب الجميع */
    timer = setInterval(function () {
      if (turn && cur && cur.ph && !S.over) { var rb = dice(); if (rb) { if (!rolled) rolled = Date.now(); else if (Date.now() - rolled > (robots[turn] && !live(turn).length ? 1500 : 6000)) rb.click(); } else rolled = 0; }
      if (!S || !cur || cur.fin || cur.ph || S.over) return;
      var e = el(); if (!e || !document.body.contains(e)) return;
      still = S.left === lastLeft ? still + 1 : 0; lastLeft = S.left;
      var nb = X.parentNode === document.body && e.querySelector('[data-c="next"]'); if (nb && nb.parentNode) { X.className = "in"; nb.parentNode.insertBefore(X, nb.parentNode.firstChild); }
      if (S.paused || still > 2) return;
      var all = true, any = false;
      order.forEach(function (s) {
        if (turn && s !== turn) return;
        var on = live(s), v = votes[s] || {}, full;
        if (robots[s] && !(mem[s] || []).length) return;
        if (!on.length && !done[s]) { if (S.left < 1.2) submit(s); return; }
        full = on.every(function (n) { return has(v, n); }); any = any || on.length > 0;
        if (!done[s] && (full || S.left < 1.2)) submit(s);
        if (!done[s] && !full) all = false;
      });
      if (all && any && !S.shown) { if (!tried) tried = Date.now(); else if (Date.now() - tried > 1300) { tried = Date.now() + 1500; next(); } } else tried = 0;
    }, 300);

    function dice() { var e = el(), b = e && e.querySelector('[data-c="roll"]'); return b && b.getClientRects().length ? b : null; }
    function robot(q) {
      var go = function (f, ok) { var id = q.id, w = 1800 + Math.random() * Math.max(1500, Math.min(7000, S.left * 650)); setTimeout(function () { if (cur && cur.id === id && !cur.ph) f(Math.random() < ok ? q.ok : Math.floor(Math.random() * q.o.length)); }, w); };
      c.names.concat(wait).forEach(function (n) { if (c.bot(n) && seat[n] && (!turn || seat[n] === turn)) go(function (k) { vote(n, k, q.id); }, 0.7); });
      order.forEach(function (s) { if ((!turn || s === turn) && robots[s] && !(mem[s] || []).length) go(function (k) { try { rc.gh(s, k, q.id); } catch (e) {} }, 0.5); });
    }
    function vote(n, k, id) {
      var s = seat[n]; if (!s) return;
      if (id === "roll") { if (turn && s === turn && dice()) dice().click(); return; }
      if (turn && s !== turn) return;
      if (!cur || id !== cur.id) { if (/^b[np]/.test(id) && rc.gh) try { rc.gh(s, k, id); } catch (e) {} return; }
      if (cur.ph || !(k >= 0 && k < cur.o.length)) return;
      var v = votes[s] = votes[s] || {}; if (has(v, n) || done[s]) return;
      v[n] = { k: k, t: Date.now() };
    }

    /* زر إغلاق واحد في كل الألعاب، وبعد انتهاء اللعبة ينقل المعلم إلى النتائج */
    var X = document.createElement("button"), xt = 0; X.type = "button"; X.id = "askX"; X.textContent = "✖ إغلاق اللعبة"; document.body.appendChild(X);
    X.onclick = function (e) { e.stopPropagation(); if (!(cur && cur.fin) && Date.now() - xt > 5000) { xt = Date.now(); X.textContent = "اضغط مرة أخرى للتأكيد"; setTimeout(function () { X.textContent = cur && cur.fin ? "📋 النتائج" : "✖ إغلاق اللعبة"; }, 5000); return; } c.exit(); };

    var h = {
      who: who, vote: vote,
      /* بعض الألعاب تفتح على شاشة أسماء: الأسماء جاهزة، فتبدأ مباشرة */
      start: function () { var e = el(), a, i; if (!e || S) return; a = e.querySelectorAll('[data-go],[data-c="go"],[data-c="start"]'); for (i = 0; i < a.length; i++) if (a[i].getClientRects().length) { a[i].click(); return; } },
      over: {
        ask: function (s, sec, pl) {
          turn = info.turn ? String(pl[0].name) : ""; rolled = 0;
          if (cur && cur.fin) X.textContent = "✖ إغلاق اللعبة";
          S = s; votes = {}; done = {}; tried = 0; lastLeft = -1; still = 0;
          if (c.read) S.left += 6;
          S.qid = "a" + (++L.askN) + "_" + Date.now().toString(36);
          var m = /§(\d+)§/.exec(S.item.q);
          cur = { id: S.qid, q: clean(S.item.q).trim(), img: m ? c.imgs[+m[1]] : "", o: S.opts.map(String), ph: 0, ok: S.opts.indexOf(S.item.a) }; t0 = S.left;
          wait.slice().forEach(function (n) { if (order.indexOf(n) >= 0) return; });
          robot(cur);
        },
        rev: function (s) {
          if (!cur || cur.ph || (s && s.qid !== cur.id)) return;
          cur.ph = 1; order.forEach(function (st) { var v = votes[st] || {}; (mem[st] || []).forEach(function (n) { if (has(v, n)) { if (v[n].k === cur.ok) right[n]++; else wrong[n]++; } }); });
        },
        fin: function () { h.over.rev(); cur = { fin: 1 }; X.textContent = "📋 النتائج"; X.className = ""; document.body.appendChild(X); wait = []; rc.lq.length = 0; c.fin(); },
        /* المتأخرون: مقعد جديد إن وُجد، وإلا انضموا لأصغر مقعد */
        take: function (o) {
          var a = rc.lq.splice(0), ok = [];
          a.forEach(function (n) { if (seat[n]) return; if (order.length < cap && o.add(n)) { ok.push(n); order.push(n); sit(n, n); tell(n); } else { var s = small(); sit(n, s); tell(s); } });
          wait = []; return { ok: ok, re: ok.length > 0 };
        },
        myName: function () { return ""; }
      },
      join: function (n) {
        if (seat[n]) return tell(seat[n]);
        if (!info.sz && !info.team && order.length < cap) { wait.push(n); rc.lq.push(n); c.own(n, { w: 1 }); return; }
        var s = order.filter(function (x) { return robots[x] && !(mem[x] || []).length; })[0] || small(); sit(n, s); tell(s);
      },
      top: function () { var a = snap(); return a && a.p ? L.order(c.g, a.p).filter(function (x) { return !robots[x[0]] || (mem[x[0]] || []).length; }) : []; },
      /* ما يراه الطلاب: بلا موضع الإجابة الصحيحة قبل كشفها */
      pub: function () {
        if (!cur) return 0;
        if (cur.fin) return { fin: 1, top: h.top().slice(0, 40).map(function (x) { return [x[0], x[info.pts] || 0]; }) };
        var n = 0, all = 0, r = { id: cur.id, q: cur.q, o: cur.o, ph: cur.ph };
        if (cur.img) r.img = cur.img;
        order.forEach(function (s) { if (!turn || s === turn) live(s).forEach(function (x) { all++; if (votes[s] && has(votes[s], x)) n++; }); });
        if (cur.ph) r.ok = cur.ok; else { r.t = Math.max(0, Math.ceil(S.left / 4) * 4); if (S.paused || still > 2) r.pz = 1; }
        r.n = [n, all]; if (turn) { r.tn = turn; if (cur.ph && dice()) r.r = 1; } return r;
      },
      rows: function (P) {
        var pts = {}, pos = {}, a = snap(), rows = [];
        (P || []).forEach(function (p) { pts[p.name] = p.pts || p.gems || 0; });
        if (a && a.p) L.order(c.g, a.p).forEach(function (x, i) { pos[x[0]] = i; if (!has(pts, x[0])) pts[x[0]] = x[info.pts] || 0; });
        for (var n in seat) rows.push({ n: n, p: pts[seat[n]] || 0, ok: right[n], no: wrong[n], t: seat[n] === n ? "" : seat[n], z: has(pos, seat[n]) ? pos[seat[n]] : 99 });
        rows.sort(function (x, y) { return x.z - y.z || y.ok - x.ok; });
        return rows;
      },
      again: function () { for (var n in right) right[n] = wrong[n] = 0; },
      stop: function () { clearInterval(timer); S = cur = null; if (X.parentNode) X.parentNode.removeChild(X); }
    };
    return h;
  };
  L.askN = 0;

  /* رمز الصورة داخل نص السؤال يصبح صورة في لوحة المعلم، ويُحذف مما يُرسم داخل المشهد */
  L.askImages = function (imgs) {
    if (!L._img) {
      var F = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype, f = F && F.fillText;
      if (f) F.fillText = function (t) { if (typeof t === "string" && t.indexOf("§") >= 0) arguments[0] = clean(t); return f.apply(this, arguments); };
      var walk = function (n) {
        if (n.nodeType === 3) {
          var m = /§(\d+)§/.exec(n.data); if (!m || !n.parentNode || /^(STYLE|SCRIPT|TEXTAREA)$/.test(n.parentNode.nodeName)) return;
          var i = document.createElement("img"); i.className = "labq"; i.alt = ""; i.src = L._img[+m[1]]; n.parentNode.insertBefore(i, n); n.data = clean(n.data);
        } else if (n.nodeType === 1) { var a = [].slice.call(n.childNodes); a.forEach(walk); }
      };
      new MutationObserver(function (r) { r.forEach(function (x) { if (x.type === "characterData") walk(x.target); else [].forEach.call(x.addedNodes, walk); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    L._img = imgs;
  };

  /* ===== الطالب: السؤال أعلى الشاشة والخيارات أسفلها والمشهد بينهما ===== */
  L.askUI = function (name, send, simple, info) {
    var d = document.createElement("div"), id = "", mine = -1, end = 0, tot = 1, v = null, me = null, closed = false, rows = [], said = 0;
    d.id = "q3d"; d.dir = "rtl"; d.className = (simple ? "sm " : "") + "done";
    d.innerHTML = '<div id="q3t"></div><div></div><div></div><div id="q3m" role="status"></div><button id="q3s" type="button">🔊 اسمع</button><div id="q3w" hidden></div>' + (simple ? '<div id="q3b"></div>' : "");
    document.body.appendChild(d); document.body.classList.add("ask");
    var T = d.children[0], Q = d.children[1], O = d.children[2], M = d.children[3], V = d.children[4], W = d.children[5], B = simple ? d.children[6] : null;
    var last = "";
    function msg(h) { if (h !== last) { last = h; M.innerHTML = h; } }
    function read() { if (v && v.q !== undefined) window.sayList([v.q].concat(v.o)); }
    V.onclick = function () { window.stopSay(); read(); };
    O.onclick = function (e) {
      var b = e.target; while (b && b !== O && b.nodeName !== "BUTTON") b = b.parentNode;
      if (!b || b === O || mine >= 0 || !v || v.ph || (v.tn && v.tn !== seat())) return;
      mine = +b.getAttribute("data-k"); window.stopSay(); b.className = "pk"; send(id, mine);
      setTimeout(function () { if (v && v.id === id && !v.ph) d.className = (simple ? "sm " : "") + "done"; }, 350); draw();
    };
    M.onclick = function (e) { if (e.target.id === "q3r") { e.target.disabled = true; send("roll", 1); } };
    function seat() { return me && me.s ? me.s : name; }
    function board() {
      if (!B || !rows.length) return; var s = seat(), i = -1, h = "";
      rows.forEach(function (x, k) { if (x[0] === s) i = k; });
      rows.forEach(function (x, k) { if (k < 3 || k === i) h += '<div class="' + (k === i ? "me" : "") + '"><span>' + (k + 1) + ". " + esc(x[0]) + "</span><span>" + (x[1] || 0) + "</span></div>"; });
      if (B.innerHTML !== h) B.innerHTML = h;
    }
    function draw() {
      if (closed) return;
      var left = Math.max(0, Math.ceil((end - L.now()) / 1000)), n = v && v.n;
      W.hidden = !(me && me.m); if (me && me.m) { var w = (TEAM.indexOf(me.s) >= 0 ? "فريقك: " : "تلعب مع: ") + me.s + (me.m.length > 1 ? " (" + me.m.length + " طلاب)" : ""); if (W.textContent !== w) W.textContent = w; }
      if (B) board();
      if (me && me.w && !(v && v.fin)) return msg("<span>⏳ ستدخل اللعبة مع السؤال القادم</span>");
      if (!v) return msg("<span>⏳ استعد… السؤال الأول قادم</span>");
      if (v.note) return msg('<span class="g">' + esc(v.note) + "</span>");
      if (v.fin) {
        var s = seat(), i = -1; (v.top || []).forEach(function (x, k) { if (x[0] === s) i = k; });
        return msg('<span class="g">🏁 انتهت اللعبة!' + (i >= 0 ? "<small>" + (i === 0 ? "🥇 المركز الأول، أحسنت!" : "مركزك " + (i + 1) + " من " + v.top.length) + "</small>" : "") + "</span>");
      }
      T.textContent = v.pz ? "⏸ إيقاف مؤقت" : "⏱️ " + left;
      if (v.tn) {
        var my = v.tn === seat();
        if (v.ph && v.r) return msg(my ? '<span class="g">🎉 إجابة صحيحة!<br><button type="button" id="q3r">🎲 ارمِ النرد</button></span>' : "<span>🎲 " + esc(v.tn) + " يرمي النرد…</span>");
        if (!my) return msg(v.ph ? "<span>الصحيحة: " + esc(v.o[v.ok]) + "</span>" : "<span>⏳ الدور الآن: " + esc(v.tn) + "<small>فكّر في الحل معه</small></span>");
      }
      if (v.ph) return msg(mine < 0 ? '<span class="b">⏰ لم تُجب<small>الصحيحة: ' + esc(v.o[v.ok]) + "</small></span>" : mine === v.ok ? '<span class="g">🎉 إجابة صحيحة!</span>' : '<span class="b">❌ إجابة خاطئة<small>الصحيحة: ' + esc(v.o[v.ok]) + "</small></span>");
      msg(mine < 0 ? "" : "<span>✅ أُرسلت إجابتك<small>" + (n && n[1] > 1 ? "أجاب " + n[0] + " من " + n[1] + " · " : "") + "⏱️ " + left + "</small></span>");
    }
    var tm = setInterval(draw, 250); draw();
    return {
      el: d, seat: seat,
      show: function (c, m) {
        me = m || null;
        if (!c) { v = null; id = ""; d.className = (simple ? "sm " : "") + "done"; return draw(); }
        v = c;
        if (c.fin || c.note) { d.className = (simple ? "sm " : "") + "done"; window.stopSay(); return draw(); }
        if (me && me.w) { id = ""; d.className = (simple ? "sm " : "") + "done"; return draw(); }
        var now = L.now();
        if (c.id !== id) {
          id = c.id; mine = -1; last = ""; M.innerHTML = ""; tot = c.t || 20; end = now + tot * 1000;
          Q.innerHTML = (c.img ? '<img alt="" src="' + esc(c.img) + '">' : "") + "<span>" + esc(c.q) + "</span>"; Q.scrollTop = 0;
          O.innerHTML = c.o.map(function (o, k) { return '<button type="button" data-k="' + k + '" style="background:' + COL[k % 4] + '">' + esc(o) + "</button>"; }).join("");
          d.className = (simple ? "sm" : "") + (c.ph ? " done" : "") + (c.tn && c.tn !== seat() ? " tw" : "");
          if (!c.ph && said !== id && !(c.tn && c.tn !== seat())) { said = id; read(); }
        }
        if (!c.ph && c.t !== undefined) { var l = (end - now) / 1000; if (l > c.t + 1 || l < c.t - 5 || c.pz) end = now + Math.max(0, c.pz ? c.t : l > c.t ? c.t : c.t - 2) * 1000; }
        if (c.ph) { var b = O.children, i; for (i = 0; i < b.length; i++) { b[i].disabled = true; b[i].className = i === c.ok ? "ok" : "no"; } if (d.className.indexOf("done") < 0) d.className += " done"; window.stopSay(); }
        draw();
      },
      rank: function (r) { rows = r; },
      close: function () { closed = true; clearInterval(tm); if (d.parentNode) d.parentNode.removeChild(d); document.body.classList.remove("ask"); }
    };
  };

  /* فتح اللعبة عند الطالب: تُبنى مع أول لقطة فيها أسماء، ويُعاد بناؤها إذا تغيّر اللاعبون */
  L.askView = function (g, name, send) {
    var info = L.games[g], ui = L.askUI(name, send, false, info), r = null, key = "", nm = name, bad = 0;
    function shut() { var x = r; r = null; if (x && x._) try { x._.close(); } catch (e) {} }
    return {
      apply: function (a, c, me) {
        if (!a) { ui.show(c, me); return; }
        if (!a.p) return;
        nm = me && me.s ? me.s : name;
        var k = nm + "|" + (info.re ? a.p.map(function (x) { return x[0]; }).join("|") : "");
        if (r && key !== k) shut();
        if (!r) {
          key = k; r = window.RC3D = L.rc(window.LABKIT); r.v = true; r.gh = null; r.lq = []; r.hs = null; r.inst = null; r.mid = false; r.quiet = true;
          r.myName = function () { return nm; }; r.off = r.ask = r.rev = r.fin = r.timer = r.auto = function () {};
          window[info.w]([], a.p.map(function (x) { return x[0]; }), 10);
          if (!r._) { r = null; throw new Error("لم تفتح اللعبة"); }
          document.body.appendChild(ui.el);
        }
        ui.show(c, me); if (r._) r._.apply(a);
      },
      close: function () { shut(); ui.close(); }
    };
  };
  L.askSimple = function (g, name, send) {
    var ui = L.askUI(name, send, true, L.games[g]), pts = L.games[g].pts;
    return { apply: function (a, c, me) { if (a && a.p) ui.rank(L.order(g, a.p).map(function (x) { return [x[0], x[pts]]; })); ui.show(c, me); }, close: ui.close };
  };
})();
