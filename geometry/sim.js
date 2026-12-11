/* asl.cool/geometry — shared engine for the hands-on simulators (2026-12-11).
   GEO.sim.make(def) returns a lab object { u, lesson, name, blurb, render(el) } for GEO.labs.
   Points can be dragged (mouse or touch) or moved with the arrow keys (Shift = bigger steps).
   Every simulator gets the same "Show" panel of switches, remembered per simulator in this browser.
   Plain ES5, no backticks, no slash-star inside strings. Coordinates are math-style (y goes UP). */
(function (root) {
  var GEO = root.GEO = root.GEO || {};
  var KEY = 'aslcool-geometry-sim-v1';
  var COL = { a: '#4fd1c5', b: '#f5c537', c: '#f2668b', d: '#a685f2', e: '#4ab0f5', f: '#3ecf8e', ink: '#eef0fa', mute: '#a4aaca', grid: '#2c3058', axis: '#7a809f' };
  var HC = { a: '#00ffd5', b: '#ffe14d', c: '#ff5c8a', d: '#c9a6ff', e: '#5cc8ff', f: '#4dff9a', ink: '#ffffff', mute: '#e0e0e0', grid: '#555b88', axis: '#d0d4ee' };
  var uid = 0;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(all) { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {} }
  var M = GEO.m = {
    d: function (a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); },
    mid: function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; },
    sub: function (a, b) { return [a[0] - b[0], a[1] - b[1]]; },
    add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; },
    mul: function (a, k) { return [a[0] * k, a[1] * k]; },
    unit: function (v) { var l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; },
    rad: function (d) { return d * Math.PI / 180; }, deg: function (r) { return r * 180 / Math.PI; },
    dir: function (a, b) { return Math.atan2(b[1] - a[1], b[0] - a[0]); },
    /* the angle at v between rays v->a and v->b, 0..180 */
    ang: function (a, v, b) { var x = Math.abs(M.dir(v, a) - M.dir(v, b)); x = x > Math.PI ? 2 * Math.PI - x : x; return x * 180 / Math.PI; },
    polar: function (c, r, deg) { return [c[0] + r * Math.cos(deg * Math.PI / 180), c[1] + r * Math.sin(deg * Math.PI / 180)]; },
    /* where lines p1p2 and p3p4 cross (null if parallel) */
    meet: function (p1, p2, p3, p4) { var d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]); if (Math.abs(d) < 1e-9) return null; var t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / d; return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]; },
    /* foot of the perpendicular from p to line ab */
    foot: function (p, a, b) { var d = M.sub(b, a), t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1); return [a[0] + t * d[0], a[1] + t * d[1]]; },
    /* reflect p over line ab */
    refl: function (p, a, b) { var f = M.foot(p, a, b); return [2 * f[0] - p[0], 2 * f[1] - p[1]]; },
    area: function (pts) { var s = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  };

  /* common switches; a simulator lists the ones it uses in def.show, plus its own in def.opts */
  var COMMON = {
    meas: ['Measurements', true, 'Angle sizes and lengths'],
    labels: ['Labels', true, 'Point names'],
    grid: ['Grid', true, 'Background grid'],
    coords: ['Coordinates', false, 'The (x, y) of each point'],
    marks: ['Marks', true, 'Angle arcs, tick marks, and arrows'],
    formula: ['Formula', true, 'The rule behind the numbers'],
    snap: ['Snap', true, 'Points jump to whole numbers or whole degrees'],
    trace: ['Trace', false, 'Leave a trail where points have been'],
    estimate: ['Hide the numbers', false, 'Estimate first, then tap Reveal']
  };

  GEO.sim = {
    COL: COL, esc: esc,
    make: function (def) {
      return { u: def.u, lesson: def.lesson, name: def.name, blurb: def.blurb, sim: true, render: function (el) { mount(el, def); } };
    }
  };

  function mount(el, def) {
    var id = 'sim' + (++uid), all = load(), mine = all[def.id] || {};
    var show = (def.show || ['meas', 'labels', 'grid', 'marks', 'snap']).slice();
    var opts = {}, list = [];
    show.forEach(function (k) { var c = COMMON[k], dv = def.defaults && k in def.defaults ? def.defaults[k] : c[1]; list.push({ k: k, label: c[0], on: dv, tip: c[2] }); });
    (def.opts || []).forEach(function (o) { list.push(o); });
    list.forEach(function (o) { opts[o.k] = mine.o && o.k in mine.o ? mine.o[o.k] : o.on; });
    var round = mine.round != null ? mine.round : (def.round != null ? def.round : 0);
    var big = !!mine.big, hc = !!mine.hc, speak = !!mine.speak, reveal = false;
    var V = typeof def.view === 'function' ? [-6, 6, -4, 4] : def.view; // [x0, x1, y0, y1]
    var P = {}, trail = {}, chIdx = -1, chDone = {}, predicted = !def.predict || mine.pred === false;
    function reset(rand) { var src = rand && def.random ? def.random() : def.points, k; for (k in P) delete P[k]; for (k in src) P[k] = src[k].slice(); trail = {}; if (def.init) def.init(S, rand); }
    function persist() { all = load(); all[def.id] = { o: opts, round: round, big: big, hc: hc, speak: speak, pred: mine.pred }; save(all); }

    var S = {
      P: P, opts: opts, M: M,
      get C() { return hc ? HC : COL; },
      fmt: function (v, unit) { var f = Math.pow(10, round); var s = String(Math.round(v * f) / f); if (round && s.indexOf('.') < 0) s += '.' + '0000'.slice(0, round); return s.replace('-', '−') + (unit || ''); },
      deg: function (v) { return S.fmt(v, '°'); },
      len: function (v) { return S.fmt(v) + (def.unit ? ' ' + def.unit : ''); },
      hidden: function () { return opts.estimate && !reveal; },
      num: function (s) { return S.hidden() ? '?' : s; },
      state: {}
    };

    var optsHtml = list.map(function (o) { return '<label class="sw" title="' + esc(o.tip || '') + '"><input type="checkbox" data-o="' + o.k + '"' + (opts[o.k] ? ' checked' : '') + '><span>' + esc(o.label) + '</span></label>'; }).join('');
    el.innerHTML = '<div class="sim' + (big ? ' big' : '') + (hc ? ' hc' : '') + '" id="' + id + '">' +
      (def.predict ? '<div class="predict" id="' + id + 'pr"></div>' : '') +
      '<div class="simgrid"><div class="simfig"><div class="simtools">' +
      '<button class="k-btn k-tertiary" type="button" data-a="reset">↺ Reset</button>' + (def.random ? '<button class="k-btn k-tertiary" type="button" data-a="rand">🎲 New Figure</button>' : '') +
      '<button class="k-btn k-tertiary" type="button" data-a="big" aria-pressed="' + big + '">⛶ Big View</button><button class="k-btn k-tertiary" type="button" data-a="png">⬇ Save Picture</button></div>' +
      '<div class="svgwrap" id="' + id + 'f"></div><p class="simhelp">Drag the dots, or tap a dot and use the arrow keys (hold Shift for bigger steps).</p></div>' +
      '<div class="simside"><div class="simout" id="' + id + 'o" aria-live="polite"></div>' +
      '<div class="estbar" id="' + id + 'e" hidden><button class="k-btn k-primary" type="button" data-a="reveal">Reveal the Numbers</button></div>' +
      (def.challenges ? '<div class="chal" id="' + id + 'c"></div>' : '') +
      '<details class="showp" open><summary>Show</summary><div class="sws">' + optsHtml + '</div>' +
      '<div class="sws2"><label>Round to <select data-r="1"><option value="0">whole numbers</option><option value="1">tenths</option><option value="2">hundredths</option></select></label>' +
      '<label class="sw"><input type="checkbox" data-x="hc"' + (hc ? ' checked' : '') + '><span>High contrast</span></label>' +
      '<label class="sw"><input type="checkbox" data-x="speak"' + (speak ? ' checked' : '') + '><span>Read changes aloud</span></label>' +
      (def.predict ? '<label class="sw"><input type="checkbox" data-x="pred"' + (mine.pred !== false ? ' checked' : '') + '><span>Predict first</span></label>' : '') +
      '</div></details></div></div></div>';
    var root = document.getElementById(id), figEl = document.getElementById(id + 'f'), outEl = document.getElementById(id + 'o');
    root.querySelector('[data-r]').value = String(round);

    /* ---------- drawing helpers (world units -> svg) ---------- */
    var W, H, sc, svg = '', focusPt = null, dragging = null, sayTimer = null, lastSaid = '';
    function px(p) { return [(p[0] - V[0]) * sc, (V[3] - p[1]) * sc]; }
    function f1(v) { return Math.round(v * 10) / 10; }
    function at(p) { var q = px(p); return f1(q[0]) + ',' + f1(q[1]); }
    S.color = function (c) { return S.C[c] || c || S.C.ink; };
    S.seg = function (a, b, c, o) { o = o || {}; var A = px(a), B = px(b); svg += '<line x1="' + f1(A[0]) + '" y1="' + f1(A[1]) + '" x2="' + f1(B[0]) + '" y2="' + f1(B[1]) + '" stroke="' + S.color(c) + '" stroke-width="' + (o.w || 3) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round" opacity="' + (o.op || 1) + '"/>'; };
    /* a full line through a and b, clipped to the view */
    S.line = function (a, b, c, o) { var d = M.unit(M.sub(b, a)), k = (V[1] - V[0] + V[3] - V[2]) * 2; S.seg(M.add(a, M.mul(d, -k)), M.add(a, M.mul(d, k)), c, o); };
    S.ray = function (a, b, c, o) { var d = M.unit(M.sub(b, a)), k = (V[1] - V[0] + V[3] - V[2]) * 2; S.seg(a, M.add(a, M.mul(d, k)), c, o); };
    S.poly = function (pts, c, o) { o = o || {}; svg += '<polygon points="' + pts.map(at).join(' ') + '" fill="' + (o.fill ? S.color(o.fill) : 'none') + '" fill-opacity="' + (o.fop || 0.15) + '" stroke="' + S.color(c) + '" stroke-width="' + (o.w || 3) + '" stroke-linejoin="round"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>'; };
    S.circle = function (cn, r, c, o) { o = o || {}; var C = px(cn); svg += '<circle cx="' + f1(C[0]) + '" cy="' + f1(C[1]) + '" r="' + f1(r * sc) + '" fill="' + (o.fill ? S.color(o.fill) : 'none') + '" fill-opacity="' + (o.fop || 0.12) + '" stroke="' + S.color(c) + '" stroke-width="' + (o.w || 2.5) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>'; };
    S.dot = function (p, c, r) { var A = px(p); svg += '<circle cx="' + f1(A[0]) + '" cy="' + f1(A[1]) + '" r="' + (r || 5) + '" fill="' + S.color(c) + '"/>'; };
    S.text = function (p, s, c, o) { o = o || {}; var A = px(p); svg += '<text x="' + f1(A[0] + (o.dx || 0)) + '" y="' + f1(A[1] + (o.dy || 0)) + '" fill="' + S.color(c || 'ink') + '" font-size="' + (o.size || 17) + '" font-weight="' + (o.bold === false ? 400 : 700) + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="middle" paint-order="stroke" stroke="#141631" stroke-width="4">' + esc(s) + '</text>'; };
    /* label a point, pushed away from `away` (a point or the centroid) */
    S.name = function (n, away) { if (!opts.labels) return; if (typeof n === 'string' && !P[n]) return; var p = P[n] || n, a = away || [p[0], p[1] - 1], d = M.unit(M.sub(p, a)); if (!d[0] && !d[1]) d = [0, 1]; S.text(M.add(p, M.mul(d, 22 / sc)), typeof n === 'string' ? n : '', 'ink'); };
    /* angle arc at v from ray v->a to ray v->b (the smaller angle); label shown when Measurements is on */
    S.arc = function (a, v, b, c, label, o) {
      o = o || {}; var r = (o.r || 30) / sc, a1 = M.dir(v, a), a2 = M.dir(v, b), d = a2 - a1;
      while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      var size = Math.abs(d) * 180 / Math.PI;
      if (opts.marks !== false) {
        if (Math.abs(size - 90) < 0.5 && o.right !== false) { var u1 = M.unit(M.sub(a, v)), u2 = M.unit(M.sub(b, v)), k = 16 / sc; svg += '<polyline points="' + [M.add(v, M.mul(u1, k)), M.add(M.add(v, M.mul(u1, k)), M.mul(u2, k)), M.add(v, M.mul(u2, k))].map(at).join(' ') + '" fill="none" stroke="' + S.color(c) + '" stroke-width="2.5"/>'; }
        else { var n = o.n || 1; for (var i = 0; i < n; i++) { var rr = r + i * 6 / sc, P1 = px(M.polar(v, rr, a1 * 180 / Math.PI)), P2 = px(M.polar(v, rr, (a1 + d) * 180 / Math.PI)); svg += '<path d="M' + f1(P1[0]) + ' ' + f1(P1[1]) + ' A' + f1(rr * sc) + ' ' + f1(rr * sc) + ' 0 0 ' + (d > 0 ? 0 : 1) + ' ' + f1(P2[0]) + ' ' + f1(P2[1]) + '" fill="' + (o.fill ? S.color(c) : 'none') + '" fill-opacity=".22" stroke="' + S.color(c) + '" stroke-width="3"/>'; } }
      }
      if (label !== false && (opts.meas || o.always)) { var mid = (a1 + d / 2) * 180 / Math.PI, lp = M.polar(v, r + (o.lr || 22) / sc, mid); S.text(lp, label != null ? label : S.num(S.deg(size)), c, { size: 16 }); }
      return size;
    };
    /* equal-length tick marks on segment ab */
    S.ticks = function (a, b, n, c) { if (!opts.marks) return; var m = M.mid(a, b), d = M.unit(M.sub(b, a)), nn = [-d[1], d[0]], k = 8 / sc; for (var i = 0; i < n; i++) { var o = M.add(m, M.mul(d, (i - (n - 1) / 2) * 6 / sc)); S.seg(M.add(o, M.mul(nn, k)), M.add(o, M.mul(nn, -k)), c || 'ink', { w: 2.5 }); } };
    /* parallel arrows on segment ab */
    S.arrows = function (a, b, n, c) { if (!opts.marks) return; var m = M.mid(a, b), d = M.unit(M.sub(b, a)), nn = [-d[1], d[0]], k = 9 / sc; for (var i = 0; i < n; i++) { var t = M.add(m, M.mul(d, (i - (n - 1) / 2) * 9 / sc)); svg += '<polyline points="' + [M.add(M.add(t, M.mul(d, -k)), M.mul(nn, k)), t, M.add(M.add(t, M.mul(d, -k)), M.mul(nn, -k))].map(at).join(' ') + '" fill="none" stroke="' + S.color(c || 'ink') + '" stroke-width="2.5" stroke-linejoin="round"/>'; } };
    /* length label beside segment ab, on the side away from `away` */
    S.seglen = function (a, b, s, c, away) { if (!opts.meas) return; var m = M.mid(a, b), d = M.unit(M.sub(b, a)), nn = [-d[1], d[0]]; if (away && ((m[0] - away[0]) * nn[0] + (m[1] - away[1]) * nn[1]) < 0) nn = M.mul(nn, -1); S.text(M.add(m, M.mul(nn, 18 / sc)), s != null ? s : S.num(S.len(M.d(a, b))), c || 'mute', { size: 15 }); };
    S.raw = function (s) { svg += s; };
    S.px = px; S.sc = function () { return sc; };

    function gridSvg() {
      var s = '', C = S.C;
      if (opts.grid !== false && show.indexOf('grid') >= 0 || def.alwaysGrid) {
        for (var x = Math.ceil(V[0]); x <= V[1]; x++) { var X = px([x, 0])[0]; s += '<line x1="' + f1(X) + '" y1="0" x2="' + f1(X) + '" y2="' + H + '" stroke="' + (x === 0 && def.axes ? C.axis : C.grid) + '" stroke-width="' + (x === 0 && def.axes ? 2 : 1) + '"/>'; }
        for (var y = Math.ceil(V[2]); y <= V[3]; y++) { var Y = px([0, y])[1]; s += '<line x1="0" y1="' + f1(Y) + '" x2="' + W + '" y2="' + f1(Y) + '" stroke="' + (y === 0 && def.axes ? C.axis : C.grid) + '" stroke-width="' + (y === 0 && def.axes ? 2 : 1) + '"/>'; }
        if (def.axes && opts.coords) { for (x = Math.ceil(V[0]); x <= V[1]; x++) if (x && x % 2 === 0 && x > V[0] + 0.6 && x < V[1] - 0.6) s += '<text x="' + f1(px([x, 0])[0]) + '" y="' + f1(px([0, 0])[1] + 14) + '" fill="' + C.mute + '" font-size="11" text-anchor="middle">' + String(x).replace('-', '−') + '</text>'; for (y = Math.ceil(V[2]); y <= V[3]; y++) if (y && y % 2 === 0 && y > V[2] + 0.4 && y < V[3] - 0.4) s += '<text x="' + f1(px([0, 0])[0] - 6) + '" y="' + f1(px([0, y])[1] + 4) + '" fill="' + C.mute + '" font-size="11" text-anchor="end">' + String(y).replace('-', '−') + '</text>'; }
      }
      return s;
    }

    function draw(why) {
      V = typeof def.view === 'function' ? def.view(S) : def.view;
      var box = figEl.clientWidth || 600, maxH = big ? Math.max(360, window.innerHeight - 160) : Math.min(480, Math.max(300, window.innerHeight * 0.58));
      sc = Math.min(box / (V[1] - V[0]), maxH / (V[3] - V[2])); W = Math.round((V[1] - V[0]) * sc); H = Math.round((V[3] - V[2]) * sc);
      svg = '';
      if (opts.trace) for (var k in trail) trail[k].forEach(function (p) { var A = px(p); svg += '<circle cx="' + f1(A[0]) + '" cy="' + f1(A[1]) + '" r="2.5" fill="' + S.C.mute + '" opacity=".5"/>'; });
      var info = def.draw(S) || {};
      var handles = '';
      (def.handles ? def.handles(S) : Object.keys(P)).forEach(function (n) {
        var A = px(P[n]), lab = (def.handleName ? def.handleName(n) : 'Point ' + n) + (def.axes ? ' at (' + S.fmt(P[n][0]) + ', ' + S.fmt(P[n][1]) + ')' : '');
        handles += '<g class="hd' + (focusPt === n ? ' on' : '') + '" data-pt="' + n + '" tabindex="0" role="slider" aria-label="' + esc(lab) + '" aria-valuetext="' + esc(lab) + '"><circle cx="' + f1(A[0]) + '" cy="' + f1(A[1]) + '" r="22" fill="transparent"/><circle class="hdr" cx="' + f1(A[0]) + '" cy="' + f1(A[1]) + '" r="9" fill="' + S.C.b + '" stroke="#141631" stroke-width="3"/></g>';
        if (opts.coords && def.axes) S.text(M.add(P[n], [0, -26 / sc]), '(' + S.fmt(P[n][0]) + ', ' + S.fmt(P[n][1]) + ')', 'mute', { size: 13, bold: false });
      });
      var bg = hc ? '#000' : '#141631';
      figEl.innerHTML = '<svg class="simsvg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(info.alt || def.name) + '" style="touch-action:none;max-width:100%;height:auto"><rect width="' + W + '" height="' + H + '" fill="' + bg + '"/>' + gridSvg() + svg + handles + '</svg>';
      var side = def.side ? def.side(S) : '';
      outEl.innerHTML = side;
      root.querySelectorAll('[data-o]').forEach(function (cb) { cb.checked = !!opts[cb.dataset.o]; });
      var est = document.getElementById(id + 'e'); est.hidden = !(opts.estimate && !reveal);
      if (def.challenges) drawChallenge();
      if (why && speak && info.say) { clearTimeout(sayTimer); sayTimer = setTimeout(function () { if (info.say !== lastSaid && root.isConnected) { lastSaid = info.say; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(info.say); u.rate = 1; speechSynthesis.speak(u); } catch (e) {} } }, 700); }
      if (focusPt) { var g = figEl.querySelector('[data-pt="' + focusPt + '"]'); if (g && document.activeElement !== g && why === 'key') g.focus(); }
    }
    S.redraw = function () { draw(); };

    /* ---------- challenges ---------- */
    function drawChallenge() {
      var box = document.getElementById(id + 'c'), L = def.challenges;
      if (chIdx < 0) { box.innerHTML = '<div class="label">Challenges</div><p class="mute">' + L.length + ' challenges. Try them after you explore.</p><button class="k-btn k-secondary" type="button" data-a="ch">Start the Challenges</button>'; return; }
      if (chIdx >= L.length) { box.innerHTML = '<div class="label">Challenges</div><p><b>🎉 You finished all ' + L.length + ' challenges.</b></p><button class="k-btn k-tertiary" type="button" data-a="ch0">Do Them Again</button>'; return; }
      var c = L[chIdx], ok = c.check(S);
      if (ok) chDone[chIdx] = true;
      box.innerHTML = '<div class="label">Challenge ' + (chIdx + 1) + ' of ' + L.length + '</div><p class="chq">' + c.text + '</p>' +
        (ok ? '<p class="chok">✓ Got it! ' + (c.why || '') + '</p><button class="k-btn k-primary" type="button" data-a="chn">Next Challenge</button>'
          : '<p class="mute">' + (c.hint ? '<b>Hint:</b> ' + c.hint : 'Move the dots until it works.') + '</p><button class="k-btn k-tertiary" type="button" data-a="chs">Skip</button>');
    }

    /* ---------- predict first ---------- */
    function drawPredict() {
      var box = document.getElementById(id + 'pr'); if (!box) return;
      if (predicted || mine.pred === false) { box.hidden = true; return; }
      var q = def.predict; box.hidden = false;
      box.innerHTML = '<div class="label">Predict First</div><p><b>' + q.q + '</b></p><div class="chips">' + q.c.map(function (c, i) { return '<button class="k-btn k-secondary" type="button" data-pi="' + i + '">' + c + '</button>'; }).join('') + '</div><div id="' + id + 'pf"></div>';
    }

    /* ---------- events ---------- */
    function snapPt(n, p) {
      var m = 0.45, q = [Math.max(V[0] + m, Math.min(V[1] - m, p[0])), Math.max(V[2] + m, Math.min(V[3] - m, p[1]))];
      if (def.move) return def.move(S, n, q, opts.snap);
      if (opts.snap) { q = [Math.round(q[0]), Math.round(q[1])]; if (q[0] < V[0] + m) q[0]++; if (q[0] > V[1] - m) q[0]--; if (q[1] < V[2] + m) q[1]++; if (q[1] > V[3] - m) q[1]--; }
      return q;
    }
    function setPt(n, p, why) {
      var q = snapPt(n, p); if (!q) return;
      if (opts.trace) { (trail[n] = trail[n] || []).push(P[n].slice()); if (trail[n].length > 400) trail[n].shift(); }
      P[n][0] = q[0]; P[n][1] = q[1]; draw(why);
    }
    function toWorld(e) { var s = figEl.querySelector('svg'), r = s.getBoundingClientRect(); var x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height); return [V[0] + x / sc, V[3] - y / sc]; }
    figEl.addEventListener('pointerdown', function (e) {
      var g = e.target.closest('[data-pt]'), n;
      if (g) n = g.dataset.pt;
      else { // grab the nearest point within reach
        var w = toWorld(e), best = 1e9; for (var k in P) { var d = M.d(w, P[k]) * sc; if (d < best && d < 34 && (!def.handles || def.handles(S).indexOf(k) >= 0)) { best = d; n = k; } }
      }
      if (!n) return;
      e.preventDefault(); dragging = n; focusPt = n; try { figEl.setPointerCapture(e.pointerId); } catch (x) {}
      var off = M.sub(P[n], toWorld(e)); dragging = { n: n, off: Math.hypot(off[0], off[1]) * sc < 24 ? off : [0, 0] };
    });
    figEl.addEventListener('pointermove', function (e) { if (!dragging) return; e.preventDefault(); setPt(dragging.n, M.add(toWorld(e), dragging.off), 'drag'); });
    function end() { if (dragging) { dragging = null; draw('drop'); } }
    figEl.addEventListener('pointerup', end); figEl.addEventListener('pointercancel', end);
    figEl.addEventListener('keydown', function (e) {
      var g = e.target.closest('[data-pt]'); if (!g) return;
      var n = g.dataset.pt, st = (opts.snap ? 1 : 0.1) * (e.shiftKey ? 5 : 1), d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key];
      if (!d) return; e.preventDefault(); focusPt = n;
      if (def.keyMove) { var q = def.keyMove(S, n, d, e.shiftKey); if (q) { if (opts.trace) { (trail[n] = trail[n] || []).push(P[n].slice()); } P[n][0] = q[0]; P[n][1] = q[1]; draw('key'); } return; }
      setPt(n, M.add(P[n], d), 'key');
    });
    figEl.addEventListener('focusin', function (e) { var g = e.target.closest('[data-pt]'); if (g) { focusPt = g.dataset.pt; g.classList.add('on'); } });
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.o) { opts[t.dataset.o] = t.checked; if (t.dataset.o === 'estimate') reveal = false; persist(); draw(); }
      else if (t.dataset.r) { round = +t.value; persist(); draw(); }
      else if (t.dataset.x === 'hc') { hc = t.checked; root.classList.toggle('hc', hc); persist(); draw(); }
      else if (t.dataset.x === 'speak') { speak = t.checked; persist(); if (!speak) try { speechSynthesis.cancel(); } catch (x) {} }
      else if (t.dataset.x === 'pred') { mine.pred = t.checked; persist(); if (!t.checked) { predicted = true; drawPredict(); } }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a],[data-pi]'); if (!b) return;
      var a = b.dataset.a;
      if (b.dataset.pi != null) { var q = def.predict, i = +b.dataset.pi, right = i === q.a; root.querySelectorAll('[data-pi]').forEach(function (x) { x.disabled = true; }); document.getElementById(id + 'pf').innerHTML = '<p class="' + (right ? 'chok' : 'chno') + '">' + (right ? '✓ Good prediction. ' : 'Not quite. ') + q.why + '</p><button class="k-btn k-primary" type="button" data-a="explore">Start Exploring</button>'; return; }
      if (a === 'explore') { predicted = true; drawPredict(); return; }
      if (a === 'reset') { reset(false); if (chIdx >= 0 && def.challenges && def.challenges[chIdx] && def.challenges[chIdx].setup) def.challenges[chIdx].setup(S); draw(); }
      else if (a === 'rand') { reset(true); draw(); }
      else if (a === 'reveal') { reveal = true; draw(); }
      else if (a === 'big') { big = !big; root.classList.toggle('big', big); b.setAttribute('aria-pressed', big); persist(); draw(); if (big) root.scrollIntoView({ block: 'start' }); }
      else if (a === 'png') savePng();
      else if (a === 'ch' || a === 'ch0') { chIdx = 0; chDone = {}; if (def.challenges[0].setup) def.challenges[0].setup(S); draw(); }
      else if (a === 'chn' || a === 'chs') { chIdx++; if (def.challenges[chIdx] && def.challenges[chIdx].setup) def.challenges[chIdx].setup(S); draw(); var nb = root.querySelector('[data-a="chn"],[data-a="chs"],[data-a="ch0"]'); if (nb) nb.focus(); }
      else if (def.action && def.action(S, a)) draw();
    });
    function savePng() {
      var s = figEl.querySelector('svg'); if (!s) return;
      var img = new Image(), url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
      img.onload = function () { var c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; var x = c.getContext('2d'); x.scale(2, 2); x.drawImage(img, 0, 0); var a = document.createElement('a'); a.download = (def.id || 'geometry') + '.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); };
      img.src = url;
    }
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (root.isConnected) draw(); }, 150); });
    S.reset = reset;
    reset(false); drawPredict(); draw();
  }
})(window);
