/* asl.cool/aphg labs, part 2 (2026-12-10): Von Thünen, bid-rent, gravity model, central place, and Weber.
   Each lab draws its SVG from the model's math, so moving a slider really changes the picture.
   HG.labs[id] = { name, unit, icon, blurb, render(el) }; HG.ui (made by app.js) is used only inside render. */
(function () {
  HG.labs = HG.labs || {}; HG.labOrder = HG.labOrder || [];
  var C = HG.C || { pink: '#f2668b', yel: '#f5c537', grn: '#3ecf8e', pur: '#a685f2', blu: '#4ab0f5', org: '#ff9f43', red: '#ff6b6b', teal: '#5ee0e0',
    txt: '#d6d9f2', mut: '#8b91b8', mut2: '#aab0d6', ink: '#0f1126', card: '#1b1e3a', card2: '#262b52', line: '#3a4174', white: '#ffffff' };

  /* ---------- styles (all prefixed lb-) ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.lb-lay{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-areas:"a c" "b d";gap:14px 18px;align-items:start}' +
    '.lb-a{grid-area:a;min-width:0}.lb-b{grid-area:b;min-width:0}.lb-c{grid-area:c;min-width:0}.lb-d{grid-area:d;min-width:0}' +
    '@media (max-width:820px){.lb-lay{grid-template-columns:minmax(0,1fr);grid-template-areas:"a" "c" "b" "d"}}' +
    '.lb-lay .gwrap{margin:0 auto;max-width:520px}' +
    '.lb-sl{margin:6px 0 2px}.lb-sl .lb-l{display:flex;justify-content:space-between;gap:8px;font-size:14.5px;font-weight:700}.lb-sl .lb-l b{color:var(--yellow);white-space:nowrap}' +
    '.lb-sl input{width:100%;margin:6px 0;accent-color:var(--lc,var(--purple));height:26px}' +
    '.lb-box{background:var(--card2);border:1px solid var(--line);border-left:5px solid var(--lc,var(--purple));border-radius:10px;padding:8px 12px;margin:8px 0}' +
    '.lb-box h4{margin:0 0 2px;font-size:16px}' +
    '.lb-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}' +
    '.lb-chip{border:2px solid var(--line);background:var(--card2);border-radius:999px;padding:6px 12px;font-size:14px;font-weight:700}' +
    '.lb-chip.on{border-color:var(--lc,var(--yellow));background:color-mix(in srgb,var(--lc,#f5c537) 22%,#1b1e3a)}' +
    '.lb-tog.on{border-color:var(--green);background:rgba(62,207,142,.18);color:#c8ffe4}' +
    '.lb-pad{display:inline-grid;grid-template-columns:repeat(3,46px);grid-auto-rows:42px;gap:4px;vertical-align:middle}' +
    '.lb-pad button{border:2px solid var(--line);background:var(--card2);border-radius:9px;font-size:18px;font-weight:800;padding:0}' +
    '.lb-pad button:active{border-color:var(--purple)}' +
    '@media (max-width:440px){.lb-pad{grid-template-columns:repeat(3,38px);grid-auto-rows:38px}.lb-padrow{gap:10px}.lb-padrow .btn{padding:8px 10px}}' +
    '.lb-padrow{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:8px 0}' +
    '.lb-drag{touch-action:none;cursor:grab}' +
    '.lb-map{position:relative;user-select:none;-webkit-user-select:none}' +
    '.lb-read{background:#0f1126;border:2px solid var(--blue);border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:15.5px;line-height:1.45}' +
    '.lb-read ul{margin:4px 0 4px;padding-left:20px}.lb-read li{margin:3px 0}.lb-read b{color:#fff}' +
    '.lb-sw{display:inline-block;width:13px;height:13px;border-radius:3px;background:var(--lc);vertical-align:-1px;margin-right:5px;border:1px solid rgba(255,255,255,.35)}' +
    '.lb-notice{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:6px 12px 8px}' +
    '.lb-notice h3{margin:6px 0 4px;font-size:17px}.lb-notice ul{margin:4px 0 6px;padding-left:20px}.lb-notice li{margin:5px 0;font-size:15px}' +
    '.lb-chtop{display:flex;justify-content:space-between;color:var(--mute);font-weight:700;font-size:14px}' +
    '.lb-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.lb-two .small{text-align:center;font-weight:800;margin-bottom:3px}' +
    'table.lb-t{border-collapse:collapse;width:100%;font-size:14px;margin:6px 0}table.lb-t th,table.lb-t td{border-bottom:1px solid var(--line);padding:4px 5px;text-align:left}' +
    'table.lb-t th{color:var(--mute);font-size:12.5px;font-weight:800}table.lb-t td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    'table.lb-t tr.top td{color:#ffe49a;font-weight:800}' +
    '.lb-hint{font-size:13.5px;color:var(--mute);margin:6px 0}' +
    '.lb-q table.dt{font-size:14.5px}';
  document.head.appendChild(css);

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function say(h, l) { return HG.ui.sayBtn(h, l); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(n) { return Math.round(n).toLocaleString('en-US'); }
  function money(n) { return (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US'); }
  function mix(hex, a) {
    function p(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
    var x = p(hex), y = p('#0f1126');
    return 'rgb(' + Math.round(x[0] * a + y[0] * (1 - a)) + ',' + Math.round(x[1] * a + y[1] * (1 - a)) + ',' + Math.round(x[2] * a + y[2] * (1 - a)) + ')';
  }
  var uid = 0;

  /* ---------- SVG kit ---------- */
  function S(w, h, label, inner) {
    return '<svg class="graph" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif"><rect width="' + w + '" height="' + h + '" rx="12" fill="' + C.ink + '"/>' + inner + '</svg>';
  }
  function T(x, y, s, o) {
    o = o || {};
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" fill="' + (o.c || C.txt) + '" font-size="' + (o.s || 13) + '" font-weight="' + (o.w || 700) + '" text-anchor="' + (o.a || 'middle') + '"' +
      (o.halo ? ' stroke="' + C.ink + '" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"' : '') + (o.rot ? ' transform="rotate(' + o.rot + ' ' + r1(x) + ' ' + r1(y) + ')"' : '') + '>' + esc(s) + '</text>';
  }
  function Ln(x1, y1, x2, y2, c, w, ex) { return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + c + '" stroke-width="' + (w || 1.5) + '" stroke-linecap="round"' + (ex || '') + '/>'; }
  function Ci(cx, cy, r, f, ex) { return '<circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + r1(Math.max(0, r)) + '" fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }
  function Rc(x, y, w, h, f, ex) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(Math.max(0, w)) + '" height="' + r1(Math.max(0, h)) + '" fill="' + (f || 'none') + '"' + (ex || '') + '/>'; }
  function pts(p) { return p.map(function (q) { return r1(q[0]) + ',' + r1(q[1]); }).join(' '); }
  function PL(p, c, w, ex) { return '<polyline points="' + pts(p) + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" stroke-linejoin="round" stroke-linecap="round"' + (ex || '') + '/>'; }
  function PG(p, f, ex) { return '<polygon points="' + pts(p) + '" fill="' + f + '"' + (ex || '') + '/>'; }
  function hex(cx, cy, R, rot) { var o = []; for (var k = 0; k < 6; k++) { var a = (rot + 60 * k) * Math.PI / 180; o.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); } return o; }
  function star(cx, cy, R, f) { var o = []; for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * 0.45 : R; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return PG(o, f, ' stroke="' + C.ink + '" stroke-width="1.5"'); }

  /* ---------- UI pieces ---------- */
  function slider(k, label, min, max, step, val, shown, color) {
    return '<div class="lb-sl"' + (color ? ' style="--lc:' + color + '"' : '') + '><div class="lb-l"><span>' + label + '</span><b data-show="' + k + '">' + shown + '</b></div>' +
      '<input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + esc(label) + '"></div>';
  }
  function notice(items) {
    return '<div class="lb-notice"><h3>👀 What to notice</h3><ul>' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + say('What to notice. ' + items.join(' '), 'Read it to me') + '</div>';
  }
  function pad() { return '<div class="lb-pad" role="group" aria-label="Move"><span></span><button type="button" data-mv="0,-1" aria-label="Move up">↑</button><span></span><button type="button" data-mv="-1,0" aria-label="Move left">←</button><span></span><button type="button" data-mv="1,0" aria-label="Move right">→</button><span></span><button type="button" data-mv="0,1" aria-label="Move down">↓</button><span></span></div>'; }
  function legendHTML(items) { return '<div class="legend">' + items.map(function (x) { return '<span style="--c:' + x[0] + '">' + x[1] + '</span>'; }).join('') + '</div>'; }
  function after2(a, b, la, lb) { return '<div class="lb-two"><div><div class="small">' + (la || 'Before') + '</div>' + a + '</div><div><div class="small">' + (lb || 'After') + '</div>' + b + '</div></div>'; }

  /* map pointer handling: drag things marked data-drag, or tap (tap a thing, tap a spot) */
  function svgXY(wrap, e) {
    var s = wrap.querySelector('svg'); if (!s) return { x: 0, y: 0 };
    var r = s.getBoundingClientRect(), vb = s.viewBox.baseVal;
    return { x: (e.clientX - r.left) * vb.width / r.width, y: (e.clientY - r.top) * vb.height / r.height };
  }
  function pointerMap(wrap, h) {
    var st = null;
    wrap.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      var t = e.target.closest ? e.target.closest('[data-drag]') : null;
      st = { x: e.clientX, y: e.clientY, id: t ? t.getAttribute('data-drag') : null, moved: false };
      if (st.id) { try { wrap.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); if (h.grab) h.grab(st.id); }
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!st || !st.id) return;
      if (!st.moved && Math.abs(e.clientX - st.x) + Math.abs(e.clientY - st.y) < 6) return;
      st.moved = true; h.move(st.id, svgXY(wrap, e));
    });
    wrap.addEventListener('pointerup', function (e) { if (!st) return; var s0 = st; st = null; if (!s0.moved) h.tap(svgXY(wrap, e), s0.id); });
    wrap.addEventListener('pointercancel', function () { st = null; });
  }

  /* Explore / Challenge shell */
  function shell(el, id, explore, makeQs) {
    el.innerHTML = '<div class="lb-root"><div class="modebar"><button class="mode on" type="button" data-m="x">🧪 Explore</button><button class="mode" type="button" data-m="c">🎯 Challenge</button></div><div class="lb-body"></div></div>';
    var body = el.querySelector('.lb-body'), btns = el.querySelectorAll('.modebar .mode');
    function setMode(m) {
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', btns[i].getAttribute('data-m') === m);
      if (m === 'x') explore(body); else challenge(body, id, makeQs, function () { setMode('x'); });
    }
    for (var i = 0; i < btns.length; i++) btns[i].onclick = function () { setMode(this.getAttribute('data-m')); };
    setMode('x');
  }
  function challenge(body, id, makeQs, back) {
    var qs = makeQs(), i = 0, score = 0, N = qs.length;
    function top() { if (body.getBoundingClientRect().top < 0) body.scrollIntoView({ block: 'start' }); }
    function show() {
      var q = qs[i];
      body.innerHTML = '<div class="lb-chtop"><span>Question ' + (i + 1) + ' of ' + N + '</span><span>Score: ' + score + '</span></div><div class="bar"><i style="width:' + Math.round(i / N * 100) + '%"></i></div>' +
        (q.pic ? '<div class="gwrap small-g">' + q.pic + '</div>' : '') + '<div class="lb-q"></div><div class="lb-after"></div><div class="actions lb-next"></div>';
      HG.ui.mc(body.querySelector('.lb-q'), { q: q.q, c: q.c, w: q.w }, function (ok) {
        HG.ui.tally('lab-' + id, ok); if (ok) score++;
        if (q.after) body.querySelector('.lb-after').innerHTML = q.after;
        var nx = body.querySelector('.lb-next');
        nx.innerHTML = '<button class="btn primary" type="button">' + (i + 1 < N ? 'Next question →' : 'See my score') + '</button>';
        nx.firstChild.onclick = function () { i++; if (i < N) show(); else end(); top(); };
      });
    }
    function end() {
      var msg = score === N ? 'Perfect! You can predict how this model changes.' : score >= N - 2 ? 'Nice work. Read the explanations for the ones you missed.' : 'Go back to Explore, move the sliders, and try again.';
      body.innerHTML = '<div class="score"><div class="small">Challenge score</div><div class="big">' + score + ' / ' + N + '</div><p>' + msg + ' ' + say(score + ' out of ' + N + '. ' + msg) + '</p></div>' +
        '<div class="actions" style="justify-content:center"><button class="btn primary" type="button" id="lbagain">🔁 New challenge</button><button class="btn" type="button" id="lbback">🧪 Back to the lab</button></div>';
      body.querySelector('#lbagain').onclick = function () { challenge(body, id, makeQs, back); };
      body.querySelector('#lbback').onclick = back;
    }
    show();
  }
  /* build one MC item: right answer first */
  function Q(q, c, w, extra) {
    c = c.map(function (x) { return String(x).replace(/\.$/, ''); });
    w = w.map(function (x) { return String(x).replace(/^Right\. /, ''); });
    var o = { q: q, c: c, w: w }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function round(pool, n) { return shuffle(pool).slice(0, n); }

  /* =====================================================================
     1. VON THÜNEN LAB  (rent = price − production cost − transport cost × distance)
     ===================================================================== */
  var VT = [
    { n: 'Market gardening and dairy', sh: 'Dairy and gardens', c: C.pink, cost: 40, p: 140, t: 8, p0: 60, p1: 220, t0: 1, t1: 14 },
    { n: 'Forest', sh: 'Forest', c: C.grn, cost: 20, p: 90, t: 3.6, p0: 25, p1: 160, t0: 0.5, t1: 7 },
    { n: 'Grains and field crops', sh: 'Grains', c: C.yel, cost: 15, p: 60, t: 1.5, p0: 20, p1: 120, t0: 0.2, t1: 4 },
    { n: 'Ranching', sh: 'Ranching', c: C.org, cost: 8, p: 30, t: 0.5, p0: 10, p1: 60, t0: 0.1, t1: 1.5 }
  ];
  var VT_D = 50, VT_RIVER = 0.35, VT_WILD = '#1d2140';
  function vtClassic() { return { p: VT.map(function (u) { return u.p; }), t: VT.map(function (u) { return u.t; }), river: false, sel: 0 }; }
  function vtRent(s, k, d) { return s.p[k] - VT[k].cost - s.t[k] * d; }
  function vtWinner(s, d) { var best = -1, bv = 0; for (var k = 0; k < 4; k++) { var v = vtRent(s, k, d); if (v > bv + 1e-9) { bv = v; best = k; } } return best; }
  function vtSegs(s) {
    var segs = [], cur = null, n = VT_D * 20;
    for (var i = 0; i <= n; i++) {
      var d = i / 20, w = vtWinner(s, d);
      if (!cur || cur.k !== w) { if (cur) cur.d1 = d; cur = { k: w, d0: d, d1: VT_D }; segs.push(cur); }
    }
    return segs;
  }
  function vtMap(s, label) {
    var W = 360, H = 360, cx = 180, cy = 180, sc = 168 / VT_D, out = '', id = 'lbvt' + (++uid), i;
    var segs = vtSegs(s).filter(function (g) { return g.k >= 0; });
    out += '<clipPath id="' + id + '"><rect x="6" y="6" width="348" height="348" rx="10"/></clipPath><g clip-path="url(#' + id + ')">' + Rc(6, 6, 348, 348, VT_WILD);
    for (i = segs.length - 1; i >= 0; i--) {
      var D = segs[i].d1 * sc, f = mix(VT[segs[i].k].c, 0.62);
      out += Ci(cx, cy, D, f);
      if (s.river) out += PG([[cx - D / VT_RIVER, cy], [cx, cy - D], [cx + D / VT_RIVER, cy], [cx, cy + D]], f);
    }
    if (s.river) out += '<path d="M6 ' + (cy + 6) + ' C 90 ' + (cy - 4) + ', 140 ' + (cy + 4) + ', 180 ' + cy + ' S 290 ' + (cy - 5) + ', 354 ' + (cy + 4) + '" fill="none" stroke="' + C.blu + '" stroke-width="6" stroke-linecap="round"/>' + T(300, cy - 12, 'River', { s: 16, c: '#cfe9ff', halo: true });
    out += '</g>';
    for (i = 0; i < segs.length; i++) {
      var rm = (segs[i].d0 + segs[i].d1) / 2 * sc;
      if ((segs[i].d1 - segs[i].d0) * sc >= 16 && rm > 34) out += Ci(cx + rm * 0.5, cy - rm * 0.866, 10, VT[segs[i].k].c, ' stroke="' + C.ink + '" stroke-width="2"') + T(cx + rm * 0.5, cy - rm * 0.866 + 4.5, String(segs[i].k + 1), { s: 14.5, w: 900, c: C.ink });
    }
    out += Ci(cx, cy, 7, C.white, ' stroke="' + C.ink + '" stroke-width="2"') + T(cx, cy + 26, 'Market', { s: 16, c: '#fff', halo: true });
    out += Ln(20, 336, 20 + 10 * sc, 336, '#fff', 3) + T(20, 326, '10 miles', { s: 14, a: 'start', c: '#fff', halo: true });
    return S(W, H, label || 'Von Thünen rings drawn from the rent lines', out);
  }
  function vtGraph(s) {
    var W = 420, H = 250, x0 = 50, x1 = 404, yT = 36, yB = 196, VM = 100, out = '', k, i;
    for (k = 0; k < 4; k++) VM = Math.max(VM, Math.ceil((s.p[k] - VT[k].cost) / 50) * 50);
    function X(d) { return x0 + d * (x1 - x0) / VT_D; } function Y(v) { return yB - v * (yB - yT) / VM; }
    for (i = 0; i <= VM; i += 50) out += Ln(x0, Y(i), x1, Y(i), C.line, 1) + T(x0 - 6, Y(i) + 4, '$' + i, { s: 14, a: 'end', w: 600, c: C.mut2 });
    for (i = 0; i <= VT_D; i += 10) out += T(X(i), yB + 16, String(i), { s: 14, w: 600, c: C.mut2 });
    out += Ln(x0, yB, x1, yB, C.mut, 1.5) + Ln(x0, yT - 6, x0, yB, C.mut, 1.5);
    out += T(x0 - 40, 15, 'Rent a farmer can pay ($ per acre)', { s: 14.5, a: 'start', c: C.mut2 });
    out += T(x1, yB + 36, 'Miles from the market →', { s: 14.5, a: 'end', c: C.mut2 });
    for (k = 0; k < 4; k++) {
      var a = s.p[k] - VT[k].cost; if (a <= 0) continue;
      var dz = Math.min(VT_D, a / s.t[k]);
      out += Ln(X(0), Y(a), X(dz), Y(vtRent(s, k, dz)), VT[k].c, 1.4, ' stroke-dasharray="5 5" opacity="0.75"');
    }
    var segs = vtSegs(s);
    for (i = 0; i < segs.length; i++) {
      var g = segs[i]; if (g.k < 0) continue;
      var a0 = vtRent(s, g.k, g.d0), a1 = vtRent(s, g.k, g.d1);
      out += PG([[X(g.d0), Y(0)], [X(g.d0), Y(a0)], [X(g.d1), Y(Math.max(0, a1))], [X(g.d1), Y(0)]], VT[g.k].c, ' fill-opacity="0.22"');
      out += Ln(X(g.d0), Y(a0), X(g.d1), Y(Math.max(0, a1)), VT[g.k].c, 4);
      if (i > 0) out += Ln(X(g.d0), Y(0), X(g.d0), Y(a0), '#fff', 1, ' stroke-dasharray="2 4" opacity="0.6"');
    }
    return S(W, H, 'Rent lines for the four land uses, falling with distance from the market', out);
  }
  function vtRead(s) {
    var segs = vtSegs(s), used = {}, items = [], txt = [], i;
    for (i = 0; i < segs.length; i++) {
      var g = segs[i];
      if (g.k < 0) { items.push('<li><span class="lb-sw" style="--lc:' + VT_WILD + '"></span>Past <b>' + r1(g.d0) + ' miles</b>: no farm can pay rent, so the land stays wilderness.</li>'); txt.push('Past ' + r1(g.d0) + ' miles, no farm can pay rent.'); continue; }
      used[g.k] = 1;
      items.push('<li><span class="lb-sw" style="--lc:' + VT[g.k].c + '"></span><b>' + VT[g.k].n + '</b>: ' + r1(g.d0) + ' to ' + r1(g.d1) + ' miles</li>');
      txt.push(VT[g.k].n + ' from ' + r1(g.d0) + ' to ' + r1(g.d1) + ' miles.');
    }
    var miss = []; for (i = 0; i < 4; i++) if (!used[i]) miss.push(VT[i].n);
    var order = segs.filter(function (g) { return g.k >= 0; }).map(function (g) { return g.k; }).join(',');
    var note = order === '0,1,2,3' ? 'This is Von Thünen’s classic order: dairy and gardens, forest, grains, then ranching.' : 'The order is no longer Von Thünen’s classic one. Check which rent line is on top at each distance.';
    if (miss.length) note += ' ' + miss.join(' and ') + (miss.length > 1 ? ' never pay' : ' never pays') + ' the most rent anywhere, so ' + (miss.length > 1 ? 'they have' : 'it has') + ' no ring.';
    if (s.river) note += ' Along the river, shipping costs about a third as much, so each ring reaches about 3 times as far in that direction.';
    var html = '<b>The rings (from the market out)</b><ul>' + items.join('') + '</ul>' + note + ' ' + say('The rings. ' + txt.join(' ') + ' ' + note);
    return html;
  }

  HG.labs.vonthunen = {
    name: 'Von Thünen lab', unit: 5, icon: '🌾',
    blurb: 'Change crop prices and shipping costs, add a river, and watch the rings move.',
    render: function (el) {
      var s = vtClassic();
      function explore(body) {
        body.innerHTML = '<div class="lb-lay"><div class="lb-a"><div class="gwrap" id="vtmap"></div><div id="vtleg"></div></div>' +
          '<div class="lb-c"><div class="lb-hint">Rent = price − production cost − (transport cost × miles). The use that can pay the most rent at each distance wins that land. ' + say('Rent equals price minus production cost minus transport cost times miles. The use that can pay the most rent at each distance wins that land.') + '</div>' +
          '<div class="lb-chips" id="vtch"></div><div id="vtsl"></div>' +
          '<div class="actions"><button class="btn lb-tog" type="button" id="vtriv">🚢 Navigable river: off</button><button class="btn" type="button" id="vtrst">↺ Classic model</button></div></div>' +
          '<div class="lb-b"><div class="gwrap" id="vtgr"></div></div><div class="lb-d"><div class="lb-read" id="vtrd"></div>' +
          notice(['Each rent line starts at price minus production cost and slopes down by the transport cost per mile. Spoils-fast or heavy goods have the <b>steepest</b> lines.',
            'Where two lines cross, the land use changes. That crossing is a ring boundary on the map.',
            'Raise a price and that line moves up, so its ring grows. Raise a transport cost and its line gets steeper, so its ring shrinks toward the market.',
            'A navigable river (or a highway) makes shipping cheaper in one direction, so the rings stretch into bands along it.',
            'The model assumes a flat, uniform plain, one market, and that farmers want the most profit. Real places break these assumptions.']) + '</div></div>';
        function chips() {
          body.querySelector('#vtch').innerHTML = VT.map(function (u, k) { return '<button type="button" class="lb-chip' + (k === s.sel ? ' on' : '') + '" style="--lc:' + u.c + '" data-u="' + k + '">' + (k + 1) + '. ' + u.sh + '</button>'; }).join('');
          var u = VT[s.sel];
          body.querySelector('#vtsl').innerHTML = '<div class="lb-box" style="--lc:' + u.c + '"><h4>' + u.n + '</h4><div class="small">Costs $' + u.cost + ' per acre to grow (fixed).</div>' +
            slider('p', 'Market price', u.p0, u.p1, 1, s.p[s.sel], '$' + s.p[s.sel], u.c) + slider('t', 'Transport cost per mile', u.t0, u.t1, 0.1, s.t[s.sel], '$' + s.t[s.sel].toFixed(1) + ' per mile', u.c) + '</div>';
          body.querySelectorAll('[data-u]').forEach(function (b) { b.onclick = function () { s.sel = +b.getAttribute('data-u'); chips(); }; });
          body.querySelectorAll('input[data-k]').forEach(function (inp) {
            inp.oninput = function () {
              var k = inp.getAttribute('data-k'), v = +inp.value;
              if (k === 'p') { s.p[s.sel] = v; body.querySelector('[data-show="p"]').textContent = '$' + v; }
              else { s.t[s.sel] = v; body.querySelector('[data-show="t"]').textContent = '$' + v.toFixed(1) + ' per mile'; }
              draw();
            };
          });
        }
        function draw() {
          body.querySelector('#vtmap').innerHTML = vtMap(s);
          body.querySelector('#vtleg').innerHTML = legendHTML(VT.map(function (u, k) { return [u.c, (k + 1) + '. ' + u.sh]; }).concat([[VT_WILD, 'Wilderness']]));
          body.querySelector('#vtgr').innerHTML = vtGraph(s);
          body.querySelector('#vtrd').innerHTML = vtRead(s);
          var rb = body.querySelector('#vtriv'); rb.classList.toggle('on', s.river); rb.textContent = '🚢 Navigable river: ' + (s.river ? 'on' : 'off');
        }
        body.querySelector('#vtriv').onclick = function () { s.river = !s.river; draw(); };
        body.querySelector('#vtrst').onclick = function () { var sel = s.sel; s = vtClassic(); s.sel = sel; chips(); draw(); };
        chips(); draw();
      }
      shell(el, 'vonthunen', explore, vtQuestions);
    }
  };
  HG.labOrder.push('vonthunen');

  function vtSum(s) { return '<div class="small" style="text-align:left;margin-top:4px">' + vtSegs(s).map(function (g) { return g.k < 0 ? 'Wilderness past ' + Math.round(g.d0) + ' mi' : VT[g.k].sh + ' ' + Math.round(g.d0) + '–' + Math.round(g.d1) + ' mi'; }).join('<br>') + '</div>'; }
  function vtAfter(s) { var c = vtClassic(); return after2(vtMap(c, 'Classic Von Thünen rings') + vtSum(c), vtMap(s) + vtSum(s)); }
  function vtMod(f) { var s = vtClassic(); f(s); return s; }
  function vtQuestions() {
    var base = vtMap(vtClassic(), 'Classic Von Thünen rings');
    var pool = [
      Q('Refrigerated trucks make milk much cheaper to ship. In the Von Thünen model, what happens to the dairy ring?',
        ['It spreads farther from the market, because a lower transport cost makes the dairy rent line flatter.', 'It shrinks toward the market, because cheaper shipping lowers the price of milk.', 'Nothing changes, because the rings depend only on crop prices.', 'Dairy jumps to the outermost ring, past ranching.'],
        ['Right. A lower transport cost per mile means dairy farms far out still earn rent, so the dairy line stays on top for more miles and the ring spreads outward. Today milk really does come from much farther away.',
          'Shipping cost is not the price of milk. Cheaper shipping lowers the farmer’s costs, which raises the rent dairy can pay at a distance, so the ring grows.',
          'Transport cost is half of the model: rent = price − production cost − transport cost × distance. Change it and the line’s slope changes.',
          'The dairy line gets flatter, but it still starts high and must cross the other lines in order. The ring grows outward; it does not leap past ranching.'],
        { after: vtAfter(vtMod(function (s) { s.t[0] = 6.5; })) }),
      Q('Today wood is needed far less for fuel, so the price of wood near cities falls. What happens to the forest ring?',
        ['It shrinks or disappears, and the dairy and grain rings take over its land.', 'It moves to the outside, past ranching, because wood is cheap.', 'It grows, because cheaper wood sells faster.', 'It stays the same, because the forest is always the second ring.'],
        ['Right. A lower price drops the forest rent line, so other uses outbid it. That is why the forest ring is the part of the model that fits modern places least.',
          'A lower price pulls the whole line down; it does not change the line’s slope, so forest does not jump outward. It simply gets outbid.',
          'A lower price means lower rent, and the use with lower rent loses land. The ring shrinks.',
          'Forest is second only because, in 1826, wood was heavy and in high demand. When that changes, its place in the model changes too.'],
        { after: vtAfter(vtMod(function (s) { s.p[1] = 55; })) }),
      Q('A new highway runs out of the city toward the east. How do the rings change?',
        ['They stretch out along the highway into bands, because shipping along it costs less.', 'They all shrink toward the city.', 'They turn into hexagons around the highway.', 'Nothing changes, because the model only uses straight-line distance.'],
        ['Right. Lower transport cost along a route lets each use earn rent farther out in that direction, so the rings bend into bands along the highway (the lab shows this with the river button).',
          'Cheaper transportation lets farms reach the market from farther away, so rings stretch outward along the route, not inward.',
          'Hexagons belong to Christaller’s central place theory, not Von Thünen.',
          'Von Thünen used travel cost, not just miles. He even showed a river stretching the rings; a highway works the same way.'],
        { after: after2(base, vtMap(vtMod(function (s) { s.river = true; }), 'Rings stretched along a cheap shipping route'), 'Before', 'After (cheap route east–west)') }),
      Q('The city grows, so more people want food and prices for every farm product rise. What happens to the rings?',
        ['Every ring moves outward, and farming reaches farther into the wilderness.', 'Every ring moves inward toward the market.', 'Only the dairy ring changes.', 'The rings switch order, with ranching closest to the city.'],
        ['Right. Higher prices raise every rent line, so each crossing point moves out and farming pays at greater distances. (The city itself also spreads onto the innermost farmland.)',
          'Higher prices mean higher rent at every distance, so rings push out, not in.',
          'Every product’s price rose, so every line moves up and every ring shifts.',
          'Raising all lines by a similar amount keeps them crossing in the same order; the steep lines still win near the market.'],
        { after: vtAfter(vtMod(function (s) { s.p = [160, 105, 72, 38]; })) }),
      Q('In the model, why is ranching the outermost ring?',
        ['It needs lots of cheap land, and animals can be walked or shipped to market at a low cost per mile.', 'Ranchers can pay the highest rent.', 'Meat spoils faster than milk.', 'Ranching is the newest kind of farming.'],
        ['Right. Ranching has the flattest rent line: low rent near the city, but it still earns a little far away where no one else can.',
          'Ranching pays the lowest rent per acre, so it is outbid near the city and ends up where land is cheapest.',
          'Fresh milk and vegetables spoil the fastest, which is why they are closest to the market.',
          'The rings come from rent and transport cost, not from when a type of farming began.']),
      Q('Which assumption is part of Von Thünen’s model?',
        ['A flat, uniform plain with one market city, where farmers try to earn the most profit.', 'Many cities of different sizes spread across the region.', 'Mountains and rivers decide where each crop grows.', 'The government assigns each farmer a crop.'],
        ['Right. Von Thünen (1826) imagined an “isolated state”: flat land, the same soil everywhere, one market, and farmers who act to maximize profit.',
          'Many cities of different sizes is Christaller’s central place theory. Von Thünen used one market.',
          'He assumed the land was the same everywhere, so only distance (transport cost) mattered.',
          'In the model farmers choose freely; land use comes from the rent each use can pay.'])
    ];
    pool = round(pool, 4);
    pool.push(vtGenRent(), vtGenWinner());
    return shuffle(pool);
  }
  function vtGenRent() {
    var p = rint(5, 14) * 10, c = rint(2, 6) * 5, t = pick([1, 1.5, 2, 2.5, 3]), d = rint(2, 8) * 5;
    while (p - c - t * d < 5) d -= 5;
    var right = p - c - t * d, opts = [right, p - c, p - t * d, p - c + t * d];
    var u = {}; opts.forEach(function (o) { u[o] = 1; });
    if (Object.keys(u).length < 4) return vtGenRent();
    return Q('A wheat farm is <b>' + d + ' miles</b> from the market. Wheat sells for <b>$' + p + '</b> per acre of harvest, costs <b>$' + c + '</b> per acre to grow, and costs <b>$' + t + ' per mile</b> to ship. Using Von Thünen’s idea, how much rent can the farmer pay per acre?',
      ['$' + right, '$' + (p - c), '$' + (p - t * d), '$' + (p - c + t * d)],
      ['Right. Rent = $' + p + ' − $' + c + ' − ($' + t + ' × ' + d + ') = $' + right + '.',
        'That forgets the shipping. Subtract $' + t + ' × ' + d + ' = $' + (t * d) + ' too: the right answer is $' + right + '.',
        'That forgets the production cost of $' + c + '. Rent = price − production cost − transport cost × distance = $' + right + '.',
        'Transport cost is subtracted, not added: farther from the market means LESS rent. The right answer is $' + right + '.']);
  }
  function vtGenWinner() {
    for (var tries = 0; tries < 200; tries++) {
      var s = vtClassic(), k;
      for (k = 0; k < 4; k++) { s.p[k] = Math.round(VT[k].p * (0.8 + Math.random() * 0.45)); s.t[k] = r1(VT[k].t * (0.7 + Math.random() * 0.6)); }
      var d = rint(1, 9) * 4, rents = [0, 1, 2, 3].map(function (k) { return vtRent(s, k, d); });
      var order = [0, 1, 2, 3].sort(function (a, b) { return rents[b] - rents[a]; });
      if (rents[order[0]] < 8 || rents[order[0]] - rents[order[1]] < 6) continue;
      var w = order[0], ch = [w].concat([0, 1, 2, 3].filter(function (x) { return x !== w; }));
      var list = [0, 1, 2, 3].map(function (x) { return VT[x].sh + ' $' + Math.max(0, Math.round(rents[x])); }).join(', ');
      return Q('Look at these rent lines (prices and shipping costs have changed from the classic model). Which land use wins the land <b>' + d + ' miles</b> from the market?',
        ch.map(function (x) { return VT[x].n; }),
        ch.map(function (x, i) {
          return i === 0 ? 'Right. At ' + d + ' miles the rents are about: ' + list + ' ($0 means that use cannot pay any rent there). ' + VT[w].n + ' can pay the most, so it outbids the others.' :
            VT[x].n + ' can pay only about $' + Math.max(0, Math.round(rents[x])) + ' there' + (rents[x] <= 0 ? ' (nothing at all)' : '') + '. The highest line at ' + d + ' miles belongs to ' + VT[w].n + ' (about $' + Math.round(rents[w]) + ').';
        }), { pic: vtGraph(s).replace('</svg>', Ln(50 + d * 354 / VT_D, 20, 50 + d * 354 / VT_D, 196, '#fff', 1.5, ' stroke-dasharray="4 3"') + T(50 + d * 354 / VT_D, 44, d + ' mi', { s: 14, c: '#fff', halo: true }) + '</svg>') });
    }
    return vtGenRent();
  }

  /* =====================================================================
     2. BID-RENT LAB
     ===================================================================== */
  var BR = [
    { n: 'Commercial', c: C.pink, a: 100, s: 30, s0: 10, s1: 60, st: 62, bt: 50 },
    { n: 'Industrial', c: C.org, a: 65, s: 12, s0: 4, s1: 30, st: 0, bt: 30 },
    { n: 'Residential', c: C.yel, a: 40, s: 5, s0: 1.5, s1: 15, st: 34, bt: 12 },
    { n: 'Farmland and open land', c: C.grn, a: 8, s: 0.3 }
  ];
  var BR_D = 10;
  function brClassic() { return { s: [30, 12, 5], node: 'none', at: 6 }; }
  /* a new node acts like a small second center: each use can bid (peak at the node − its own steepness × miles from the node) */
  function brVal(st, k, x, y) {
    var r = Math.sqrt(x * x + y * y), sl = k < 3 ? st.s[k] : BR[3].s, v = BR[k].a - sl * r, i;
    if (k < 3 && st.node === 'station' && BR[k].st) v = Math.max(v, BR[k].st - sl * Math.sqrt((x - st.at) * (x - st.at) + y * y));
    if (k < 3 && st.node === 'beltway') {
      for (i = 0; i < 4; i++) { var ax = st.at * Math.cos(i * Math.PI / 2), ay = st.at * Math.sin(i * Math.PI / 2); v = Math.max(v, BR[k].bt - sl * Math.sqrt((x - ax) * (x - ax) + (y - ay) * (y - ay))); }
      if (k === 1) v = Math.max(v, 24 - 24 * Math.abs(r - st.at));
    }
    return v;
  }
  function brWin(st, x, y) { var best = 3, bv = -1e9; for (var k = 0; k < 4; k++) { var v = brVal(st, k, x, y); if (v > bv) { bv = v; best = k; } } return [best, bv]; }
  function brMap(st) {
    var W = 340, N = 80, cs = W / N, ppm = W / (2 * BR_D), out = '', row, col;
    var cols = BR.map(function (u) { return mix(u.c, 0.62); });
    out += '<clipPath id="lbbr' + (++uid) + '"><rect width="340" height="340" rx="12"/></clipPath><g clip-path="url(#lbbr' + uid + ')">';
    for (row = 0; row < N; row++) {
      var y = BR_D - (row + 0.5) / N * 2 * BR_D, run = -1, start = 0;
      for (col = 0; col <= N; col++) {
        var k = col < N ? brWin(st, (col + 0.5) / N * 2 * BR_D - BR_D, y)[0] : -2;
        if (k !== run) { if (run >= 0) out += Rc(start * cs, row * cs, (col - start) * cs + 0.6, cs + 0.6, cols[run]); run = k; start = col; }
      }
    }
    out += '</g>';
    var cx = W / 2, cy = W / 2;
    out += Ln(cx, cy, W - 4, cy, '#fff', 1.2, ' stroke-dasharray="3 5" opacity="0.7"');
    if (st.node === 'beltway') {
      out += Ci(cx, cy, st.at * ppm, 'none', ' stroke="#dfe3ff" stroke-width="5" opacity="0.85"');
      for (var i = 0; i < 4; i++) { var ix = cx + st.at * ppm * Math.cos(i * Math.PI / 2), iy = cy + st.at * ppm * Math.sin(i * Math.PI / 2); out += Ln(cx, cy, ix + (ix - cx) * 0.5, iy + (iy - cy) * 0.5, '#dfe3ff', 2, ' opacity="0.5"') + Ci(ix, iy, 6, '#fff', ' stroke="' + C.ink + '" stroke-width="2"'); }
      out += T(cx + st.at * ppm * 0.707, cy - st.at * ppm * 0.707 - 8, 'Beltway', { s: 13, c: '#fff', halo: true });
    }
    if (st.node === 'station') {
      var sx = cx + st.at * ppm;
      out += Ln(cx, cy, sx, cy, C.blu, 3, ' stroke-dasharray="7 4"') + Rc(sx - 8, cy - 8, 16, 16, C.blu, ' rx="4" stroke="#fff" stroke-width="2"') + T(sx, cy - 14, 'Station', { s: 13, c: '#fff', halo: true });
    }
    out += Ci(cx, cy, 6, '#fff', ' stroke="' + C.ink + '" stroke-width="2"') + T(cx, cy + 24, 'CBD', { s: 16, c: '#fff', halo: true });
    out += Ln(14, 326, 14 + 2 * ppm, 326, '#fff', 3) + T(14, 316, '2 miles', { s: 14, a: 'start', c: '#fff', halo: true });
    return S(W, W, 'Map of the city showing which land use outbids the others at each place', out);
  }
  function brProfile(st) { var o = []; for (var i = 0; i <= BR_D * 20; i++) { var d = i / 20, w = brWin(st, d, 0); o.push({ d: d, k: w[0], v: w[1] }); } return o; }
  function brGraph(st) {
    var W = 420, H = 282, x0 = 44, x1 = 404, yT = 40, yB = 170, VM = 150, out = '', k, i;
    function X(d) { return x0 + d * (x1 - x0) / BR_D; } function Y(v) { return yB - clamp(v, 0, VM) * (yB - yT) / VM; }
    for (i = 0; i <= 150; i += 50) out += Ln(x0, Y(i), x1, Y(i), C.line, 1) + T(x0 - 6, Y(i) + 4, '$' + i, { s: 14, a: 'end', w: 600, c: C.mut2 });
    out += Ln(x0, yB, x1, yB, C.mut, 1.5) + Ln(x0, yT - 6, x0, yB, C.mut, 1.5);
    out += T(x0 - 34, 15, 'Rent each use will pay (heading east)', { s: 14.5, a: 'start', c: C.mut2 });
    for (i = 0; i <= BR_D; i += 2) out += T(X(i), yB + 15, String(i), { s: 14, w: 600, c: C.mut2 });
    for (k = 0; k < 4; k++) {
      var line = []; for (i = 0; i <= BR_D * 10; i++) { var v = brVal(st, k, i / 10, 0); line.push([X(i / 10), Y(v)]); }
      out += PL(line, BR[k].c, 1.4, ' stroke-dasharray="5 5" opacity="0.75"');
    }
    var pr = brProfile(st), seg = [], cur = -1;
    function flush() { if (seg.length > 1) out += PL(seg, BR[cur].c, 4); }
    for (i = 0; i < pr.length; i++) { if (pr[i].k !== cur) { flush(); seg = seg.length ? [seg[seg.length - 1]] : []; cur = pr[i].k; } seg.push([X(pr[i].d), Y(pr[i].v)]); }
    flush();
    /* skyline: building height grows with land value (density) */
    var g0 = 246;
    for (i = 0; i < pr.length; i += 5) {
      var p = pr[i], hgt = p.k === 3 ? 2 : 4 + 40 * clamp(p.v, 0, 150) / 150;
      out += Rc(X(p.d) - 5.5, g0 - hgt, 11, hgt, BR[p.k].c, ' fill-opacity="0.85"');
    }
    for (i = 0; i < pr.length - 1; i++) out += Rc(X(pr[i].d), g0, X(pr[i + 1].d) - X(pr[i].d) + 0.5, 8, mix(BR[pr[i].k].c, 0.7));
    out += T(x0, g0 + 24, 'CBD', { s: 14.5, a: 'start', c: C.pink }) + T(x1, g0 + 24, 'Miles from the CBD →', { s: 14.5, a: 'end', c: C.mut2 });
    out += T(x1, 58, 'Buildings below: taller = denser', { s: 13.5, a: 'end', w: 600, c: C.mut2 });
    return S(W, H, 'Bid-rent lines along a line heading east from the CBD, with buildings showing density', out);
  }
  function brRead(st) {
    var pr = brProfile(st), zones = [], i;
    for (i = 0; i < pr.length; i++) { var z = zones[zones.length - 1]; if (!z || z.k !== pr[i].k) zones.push({ k: pr[i].k, d0: pr[i].d, d1: pr[i].d }); else z.d1 = pr[i].d; }
    zones = zones.filter(function (z) { return z.d1 - z.d0 >= 0.1; });
    var li = zones.map(function (z) { return '<li><span class="lb-sw" style="--lc:' + BR[z.k].c + '"></span>' + r1(z.d0) + ' to ' + r1(z.d1) + ' miles: <b>' + BR[z.k].n + '</b></li>'; }).join('');
    var txt = zones.map(function (z) { return r1(z.d0) + ' to ' + r1(z.d1) + ' miles, ' + BR[z.k].n + '.'; }).join(' ');
    var note = 'Land value at the CBD: <b>$' + Math.round(pr[0].v) + '</b>. ';
    if (st.node === 'station') { var at = pr[Math.round(st.at * 20)]; note += 'Next to the new station: <b>$' + Math.round(at.v) + '</b>, a second peak. Stores and apartments crowd around transit stops (transit-oriented development), so density rises there too.'; }
    else if (st.node === 'beltway') { var bt = pr[Math.round(st.at * 20)]; note += 'At the beltway interchange: <b>$' + Math.round(bt.v) + '</b>. Offices, malls, and warehouses cluster where highways meet: an <b>edge city</b> (like Tysons, Virginia, outside Washington, D.C.). This is the galactic (peripheral) model.'; }
    else note += 'Land is worth the most at the CBD because it is the easiest place for the most people to reach. High land cost pushes builders to build up, so density is highest there.';
    return '<b>Heading east from the CBD</b><ul>' + li + '</ul>' + note + ' ' + say('Heading east from the CBD. ' + txt + ' ' + note);
  }

  HG.labs.bidrent = {
    name: 'Bid-rent lab', unit: 6, icon: '🏙️',
    blurb: 'Make each bid-rent line steeper or flatter, add a transit station or a beltway, and see who wins the land.',
    render: function (el) {
      var st = brClassic();
      function explore(body) {
        body.innerHTML = '<div class="lb-lay"><div class="lb-a"><div class="gwrap" id="brmap" style="max-width:420px"></div>' + legendHTML(BR.map(function (u) { return [u.c, u.n]; })) + '</div>' +
          '<div class="lb-c"><div class="lb-hint">Each use bids for land. The line that is highest at a distance wins that land. Steeper line = that use cares more about being central. ' + say('Each use bids for land. The line that is highest at a distance wins that land. A steeper line means that use cares more about being central.') + '</div>' +
          BR.slice(0, 3).map(function (u, k) { return '<div class="lb-box" style="--lc:' + u.c + '"><h4>' + u.n + '</h4>' + slider('s' + k, 'Value lost per mile (steepness)', u.s0, u.s1, 0.5, st.s[k], '$' + st.s[k] + ' per mile', u.c) + '</div>'; }).join('') +
          '<div class="small" style="margin-top:8px;font-weight:700">Add a new node:</div><div class="lb-chips" id="brnode"></div><div id="brat"></div>' +
          '<div class="actions"><button class="btn" type="button" id="brrst">↺ Reset</button></div></div>' +
          '<div class="lb-b"><div class="gwrap" id="brgr"></div></div><div class="lb-d"><div class="lb-read" id="brrd"></div>' +
          notice(['Commercial has the steepest line: stores and offices need the most customers and workers, so they pay the most for the center.',
            'Residential has the flattest line: homes can be farther out, where land is cheaper and lots are bigger.',
            'Flatten the residential line (cheaper commuting, more cars) and homes spread farther out: suburbs and sprawl.',
            'A transit station or a beltway interchange makes a second peak in land value. That is how edge cities and transit-oriented development grow.',
            'Where land costs the most, people build up: skyscrapers in the CBD and apartments near stations mean higher density.']) + '</div></div>';
        function nodes() {
          body.querySelector('#brnode').innerHTML = [['none', 'None'], ['station', '🚉 Transit station'], ['beltway', '🛣️ Beltway interchanges']].map(function (n) { return '<button type="button" class="lb-chip' + (st.node === n[0] ? ' on' : '') + '" data-n="' + n[0] + '">' + n[1] + '</button>'; }).join('');
          body.querySelector('#brat').innerHTML = st.node === 'none' ? '' : slider('at', st.node === 'station' ? 'Station: miles east of the CBD' : 'Beltway: miles from the CBD', 2, 9, 0.5, st.at, st.at + ' miles', C.blu);
          body.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { st.node = b.getAttribute('data-n'); nodes(); draw(); }; });
          wire();
        }
        function wire() {
          body.querySelectorAll('input[data-k]').forEach(function (inp) {
            inp.oninput = function () {
              var k = inp.getAttribute('data-k'), v = +inp.value;
              if (k === 'at') { st.at = v; body.querySelector('[data-show="at"]').textContent = v + ' miles'; }
              else { st.s[+k.charAt(1)] = v; body.querySelector('[data-show="' + k + '"]').textContent = '$' + v + ' per mile'; }
              draw();
            };
          });
        }
        function draw() { body.querySelector('#brmap').innerHTML = brMap(st); body.querySelector('#brgr').innerHTML = brGraph(st); body.querySelector('#brrd').innerHTML = brRead(st); }
        body.querySelector('#brrst').onclick = function () { st = brClassic(); explore(body); };
        nodes(); draw();
      }
      shell(el, 'bidrent', explore, brQuestions);
    }
  };
  HG.labOrder.push('bidrent');

  function brQuestions() {
    var stn = brClassic(); stn.node = 'station'; stn.at = 7;
    var pool = [
      Q('In bid-rent theory, why does commercial land use win the land at the center of the city (the CBD)?',
        ['The CBD is the most accessible place, so stores and offices reach the most customers and workers there and can pay the most.', 'Commercial users need the most space, so they want the biggest lots.', 'Factories pollute, so cities ban everything else from the center.', 'Land at the center is the cheapest.'],
        ['Right. Accessibility is the key. Businesses earn more where the most people can reach them, so they bid the highest rent for central land, and their line is the steepest.',
          'Stores use small lots and build up. The uses that need the most space (homes with yards, farms) end up farther out where land is cheap.',
          'Bid-rent is about who can pay the most, not about rules. Industry usually bids for the middle zone near rail and highways.',
          'It is the opposite: land at the center is the most expensive, which is why only the highest bidders get it.']),
      Q('A new light-rail station opens 7 miles from the CBD. What does bid-rent theory predict near the station?',
        ['Land values rise near the station, and denser shops and apartments are built there.', 'Land values fall near the station because of the noise.', 'Nothing changes, because only distance from the CBD matters.', 'Farms move next to the station.'],
        ['Right. The station makes that land easy to reach, so commercial and residential users bid more for it. That makes a second peak in land value and higher density (transit-oriented development).',
          'Accessibility usually raises land value; people and businesses want to be near transit.',
          'Bid-rent is really about accessibility. A new transit stop makes a place more accessible, so values change.',
          'Farms have the lowest bids, so they are outbid wherever land value goes up.'],
        { after: '<div class="gwrap small-g" style="margin-top:10px">' + brGraph(stn) + '</div>' }),
      Q('Where do edge cities usually grow?',
        ['Near beltway and highway interchanges on the edge of a metro area.', 'In the oldest part of the CBD.', 'Far from any roads, where land is cheapest.', 'Only inside squatter settlements.'],
        ['Right. Interchanges are easy to reach by car, so offices, malls, and hotels cluster there. Tysons, Virginia, outside Washington, D.C., is a classic edge city.',
          'Edge cities are new centers away from the old downtown; that is the point of the term.',
          'Businesses need accessibility, so edge cities grow where highways meet, not where there are no roads.',
          'Squatter settlements are informal housing on the edges of many cities in less developed countries, not office and shopping centers.']),
      Q('Why does the CBD usually have the tallest buildings and the highest density?',
        ['Land there costs so much that builders build up to get more floor space from each expensive piece of land.', 'Zoning always bans tall buildings in suburbs.', 'More people want to live there than anywhere else.', 'The ground is firmer at the center of every city.'],
        ['Right. High land value pushes builders to use land intensively. Going up spreads the land cost over many floors.',
          'Some places limit heights, but the main reason in the model is land cost, which is highest at the center.',
          'Most CBD land goes to offices and stores, not homes; residential uses are outbid there.',
          'Geology matters a little for skyscrapers, but it does not explain the pattern in city after city. Land value does.']),
      Q('Cars and new highways make commuting cheaper and faster. What happens to the residential bid-rent line, and to the city?',
        ['It gets flatter, so homes spread farther out: suburbs grow (sprawl).', 'It gets steeper, so everyone moves to the CBD.', 'It disappears, because people no longer need homes.', 'It moves above the commercial line at the center.'],
        ['Right. When distance costs less, being far from the center hurts less, so families can bid for bigger, cheaper lots farther out. That is suburbanization.',
          'A steeper line would mean distance costs MORE. Cheaper commuting does the opposite.',
          'People still need homes; they just choose different places for them.',
          'Commercial users still value the center the most, so they keep the highest bid there.']),
      Q('In many Latin American cities, wealthy families live near the center and the poorest live in squatter settlements on the edge. What does this show about bid-rent theory?',
        ['It fits US cities better; in other regions, history, the spine, and informal housing change the pattern.', 'It proves the theory is always exactly right.', 'It shows that land is cheapest at the center there.', 'It shows that commercial uses always lose the CBD.'],
        ['Right. Bid-rent theory explains a lot, but it is a model. The Griffin-Ford model shows an elite spine near the center and peripheral squatter settlements, which is a different pattern.',
          'A model that does not match a real place is showing a limitation, not proof.',
          'Central land is still valuable there; the wealthy can afford it, and the poor settle where land is unclaimed.',
          'Commercial uses still hold the CBD in Latin American cities; the difference is where the rich and poor live.'])
    ];
    pool = round(pool, 4);
    pool.push(brGen(), brGen());
    return shuffle(pool);
  }
  function brGen() {
    for (var tries = 0; tries < 300; tries++) {
      var L = [[rint(18, 24) * 5, rint(20, 40)], [rint(11, 15) * 5, rint(8, 16)], [rint(6, 9) * 5, rint(3, 7)]];
      var d = pick([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6]);
      var v = L.map(function (x) { return x[0] - x[1] * d; }), names = ['Commercial', 'Industrial', 'Residential'];
      var o = [0, 1, 2].sort(function (a, b) { return v[b] - v[a]; });
      var farm = v[o[0]] < 5;
      if (!farm && v[o[0]] - v[o[1]] < 4) continue;
      var tab = '<table class="dt"><tr><th>Use</th><th>Bid at the CBD</th><th>Drops per mile</th></tr>' + L.map(function (x, i) { return '<tr><td>' + names[i] + '</td><td>$' + x[0] + '</td><td>$' + x[1] + '</td></tr>'; }).join('') + '</table>';
      function bf(x) { return x <= 0 ? '$0' : '$' + x; }
      var bids = names.map(function (n, i) { return n + ' ' + bf(v[i]); }).join(', ') + ' (a bid of $0 means that use cannot pay anything there)';
      var win = farm ? 3 : o[0], all = ['Commercial', 'Industrial', 'Residential', 'Farmland (no urban use pays enough)'];
      var ch = [win].concat([0, 1, 2, 3].filter(function (x) { return x !== win; }));
      return Q('Use the table of bid-rent lines. Which use wins the land <b>' + d + ' miles</b> from the CBD?' + tab,
        ch.map(function (x) { return all[x]; }),
        ch.map(function (x, i) {
          if (i === 0) return 'Right. Bid = value at the CBD − drop per mile × ' + d + '. The bids are ' + bids + '. ' + (farm ? 'All of them are about $0 or less, so the land stays farmland.' : names[win] + ' bids the most.');
          if (x === 3) return 'At least one urban use still bids more than farmland there. The bids are ' + bids + '.';
          return names[x] + ' bids only ' + bf(v[x]) + ' there, which is not the highest. The bids are ' + bids + '.';
        }));
    }
    return brGen();
  }

  /* =====================================================================
     3. GRAVITY MODEL LAB  (interaction = P1 × P2 ÷ d²)
     ===================================================================== */
  var GV_COL = [C.blu, C.pink, C.grn, C.yel], GV_MI = 2.5; /* miles per map unit */
  function gvClassic() { return { n: 4, sel: 0, c: [{ x: 95, y: 90, p: 8 }, { x: 315, y: 70, p: 3 }, { x: 265, y: 230, p: 5 }, { x: 110, y: 240, p: 1.5 }] }; }
  function gvPairs(st) {
    var o = [];
    for (var i = 0; i < st.n; i++) for (var j = i + 1; j < st.n; j++) {
      var a = st.c[i], b = st.c[j], mi = Math.max(60, Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) * GV_MI), d = Math.round(mi / 10) / 10;
      o.push({ i: i, j: j, mi: Math.round(mi / 10) * 10, d: d, I: a.p * b.p / (d * d) });
    }
    return o.sort(function (x, y) { return y.I - x.I; });
  }
  function gvName(i) { return 'City ' + 'ABCD'.charAt(i); }
  function gvMap(st, o) {
    o = o || {};
    var W = 400, H = 300, out = '', i, pr = gvPairs(st), mx = pr.length ? pr[0].I : 1;
    for (i = 0; i <= W; i += 50) out += Ln(i, 0, i, H, '#1e2347', 1);
    for (i = 0; i <= H; i += 50) out += Ln(0, i, W, i, '#1e2347', 1);
    if (!o.noLines) for (i = pr.length - 1; i >= 0; i--) {
      var p = pr[i], a = st.c[p.i], b = st.c[p.j], f = p.I / mx;
      out += Ln(a.x, a.y, b.x, b.y, i === 0 ? C.yel : '#c9ceef', 1.5 + 12 * f, ' opacity="' + r1(0.3 + 0.65 * f) + '"');
    }
    if (!o.noLines && pr.length) { var t = pr[0], A = st.c[t.i], B = st.c[t.j]; out += T((A.x + B.x) / 2, (A.y + B.y) / 2 - 10, 'Most: ' + r1(t.I), { s: 13, c: '#ffe49a', halo: true }); }
    for (i = 0; i < st.n; i++) {
      var c = st.c[i], r = 9 + 4 * Math.sqrt(c.p);
      if (!o.noDrag && i === st.sel) out += Ci(c.x, c.y, r + 6, 'none', ' stroke="#fff" stroke-width="2" stroke-dasharray="4 3"');
      out += '<g' + (o.noDrag ? '' : ' class="lb-drag" data-drag="' + i + '"') + '>' + Ci(c.x, c.y, r + 8, 'transparent') + Ci(c.x, c.y, r, GV_COL[i], ' fill-opacity="0.85" stroke="' + C.ink + '" stroke-width="2"') + T(c.x, c.y + 5, 'ABCD'.charAt(i), { s: 14, w: 900, c: C.ink }) + '</g>';
      out += T(c.x, c.y + r + 15, c.p + ' million', { s: 14.5, c: '#fff', halo: true });
    }
    out += Ln(12, 24, 12 + 200 / GV_MI, 24, '#fff', 3) + T(12, 16, '200 miles', { s: 14, a: 'start', c: '#fff', halo: true });
    return S(W, H, 'Map of cities with lines whose thickness shows how much they interact', out);
  }
  function gvDecay(st) {
    var pr = gvPairs(st); if (!pr.length) return '';
    var t = pr[0], PP = st.c[t.i].p * st.c[t.j].p, W = 420, H = 230, x0 = 46, x1 = 404, yT = 30, yB = 180, out = '', i;
    var dmax = t.d * 3, ymax = 2.2 * t.I, step = Math.max(1, Math.round(dmax / 4)), stepMi = step * 100;
    function X(d) { return x0 + d * (x1 - x0) / dmax; } function Y(v) { return yB - clamp(v, 0, ymax) * (yB - yT) / ymax; }
    out += Ln(x0, yB, x1, yB, C.mut, 1.5) + Ln(x0, yT - 6, x0, yB, C.mut, 1.5);
    for (i = 0; i <= dmax + 1e-9; i += step) out += T(X(i), yB + 15, String(i * 100), { s: 14, w: 600, c: C.mut2 });
    out += T(x0 - 30, 18, 'Interaction of ' + gvName(t.i) + ' and ' + gvName(t.j) + ' if they moved apart', { s: 14.5, a: 'start', c: C.mut2 });
    out += T(x1, yB + 36, 'Distance (miles) →', { s: 14.5, a: 'end', c: C.mut2 });
    var line = [], d0 = Math.sqrt(PP / ymax);
    for (i = 0; i <= 200; i++) { var d = d0 + (dmax - d0) * i / 200; line.push([X(d), Y(PP / (d * d))]); }
    out += PL(line, C.yel, 3);
    function dot(d, lab, anc) { var v = PP / (d * d); return Ln(X(d), yB, X(d), Y(v), '#fff', 1, ' stroke-dasharray="3 4" opacity="0.6"') + Ci(X(d), Y(v), 6, '#fff', ' stroke="' + C.ink + '" stroke-width="2"') + T(X(d) + (anc === 'end' ? -9 : 9), Y(v) - 14, lab, { s: 14.5, a: anc || 'start', c: '#fff', halo: true }); }
    out += dot(t.d, 'Now: ' + r1(t.I), 'start');
    out += dot(t.d * 2, 'Twice as far: ' + r1(t.I / 4) + ' (÷ 4)', 'end');
    return S(W, H, 'Distance decay curve: interaction falls with the square of distance', out);
  }
  function gvRead(st) {
    var pr = gvPairs(st);
    var rows = pr.map(function (p, k) {
      var a = st.c[p.i], b = st.c[p.j];
      return '<tr' + (k === 0 ? ' class="top"' : '') + '><td style="white-space:nowrap">' + 'ABCD'.charAt(p.i) + '–' + 'ABCD'.charAt(p.j) + '</td><td class="n">' + a.p + ' × ' + b.p + '</td><td class="n">' + p.mi + ' mi</td><td class="n">' + r1(p.I) + '</td></tr>';
    }).join('');
    var t = pr[0], txt = 'The strongest pair is ' + gvName(t.i) + ' and ' + gvName(t.j) + ', with an interaction of ' + r1(t.I) + '.';
    return '<b>Interaction = P₁ × P₂ ÷ d²</b><table class="lb-t"><tr><th>Pair</th><th>People (millions)</th><th>Distance</th><th>Interaction</th></tr>' + rows + '</table>' +
      '<div class="small">Populations in millions; d in hundreds of miles (420 miles → 4.2), so the numbers stay small.</div>' + txt + ' ' + say(txt + ' ' + pr.map(function (p) { return gvName(p.i) + ' and ' + gvName(p.j) + ': ' + r1(p.I) + '.'; }).join(' '));
  }

  HG.labs.gravity = {
    name: 'Gravity model lab', unit: 6, icon: '🧲',
    blurb: 'Move cities and change their populations. Bigger and closer cities interact more.',
    render: function (el) {
      var st = gvClassic();
      function explore(body) {
        body.innerHTML = '<div class="lb-lay"><div class="lb-a"><div class="gwrap lb-map" id="gvmap"></div><div class="lb-hint">Drag a city, or tap a city and then tap where it should go. Thicker line = more interaction (trips, calls, trade, migration). ' + say('Drag a city, or tap a city and then tap where it should go. A thicker line means more interaction: trips, calls, trade, and migration.') + '</div></div>' +
          '<div class="lb-c"><div class="lb-chips"><span class="small" style="align-self:center;font-weight:700">Cities:</span><button type="button" class="lb-chip" data-n="3">3</button><button type="button" class="lb-chip" data-n="4">4</button><button type="button" class="btn" id="gvrst" style="margin-left:auto;padding:5px 12px">↺ Reset</button></div>' +
          '<div id="gvsl"></div><div class="lb-padrow"><div><div class="small" style="font-weight:700">Move <span id="gvsn"></span>:</div><div class="lb-chips" id="gvpick"></div></div>' + pad() + '</div></div>' +
          '<div class="lb-b"><div class="gwrap" id="gvdc"></div></div><div class="lb-d"><div class="lb-read" id="gvrd"></div>' +
          notice(['Double one city’s population and its interactions double. Double both and the interaction is 4 times as big.',
            'Double the distance and the interaction drops to one fourth, because distance is squared. That is distance decay.',
            'A big city far away can interact less than a smaller city close by.',
            'Planners use the gravity model to predict traffic, migration, and where shoppers will go.',
            'Limits: borders, different languages, and history can cut interaction, while cheap flights and the internet (time-space compression) make distance matter less than the model says.']) + '</div></div>';
        var wrap = body.querySelector('#gvmap');
        function sliders() {
          var h = '';
          for (var i = 0; i < st.n; i++) h += slider('p' + i, gvName(i) + ' population', 0.5, 10, 0.5, st.c[i].p, st.c[i].p + ' million', GV_COL[i]);
          body.querySelector('#gvsl').innerHTML = h;
          body.querySelectorAll('[data-n]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-n') === st.n); });
          body.querySelectorAll('input[data-k]').forEach(function (inp) {
            inp.oninput = function () { var i = +inp.getAttribute('data-k').charAt(1); st.c[i].p = +inp.value; body.querySelector('[data-show="p' + i + '"]').textContent = st.c[i].p + ' million'; draw(); };
          });
        }
        function draw() {
          if (st.sel >= st.n) st.sel = 0;
          wrap.innerHTML = gvMap(st); body.querySelector('#gvdc').innerHTML = gvDecay(st); body.querySelector('#gvrd').innerHTML = gvRead(st);
          body.querySelector('#gvsn').textContent = gvName(st.sel);
          body.querySelector('#gvpick').innerHTML = st.c.slice(0, st.n).map(function (c, i) { return '<button type="button" class="lb-chip' + (i === st.sel ? ' on' : '') + '" style="--lc:' + GV_COL[i] + '" data-pk="' + i + '">' + 'ABCD'.charAt(i) + '</button>'; }).join('');
          body.querySelectorAll('[data-pk]').forEach(function (b) { b.onclick = function () { st.sel = +b.getAttribute('data-pk'); draw(); }; });
        }
        function place(i, p) { st.c[i].x = clamp(p.x, 22, 378); st.c[i].y = clamp(p.y, 22, 262); draw(); }
        pointerMap(wrap, {
          grab: function (id) { st.sel = +id; },
          move: function (id, p) { place(+id, p); },
          tap: function (p, id) { if (id != null) { st.sel = +id; draw(); } else place(st.sel, p); }
        });
        body.querySelectorAll('[data-mv]').forEach(function (b) { b.onclick = function () { var m = b.getAttribute('data-mv').split(','); var c = st.c[st.sel]; place(st.sel, { x: c.x + 15 * m[0], y: c.y + 15 * m[1] }); }; });
        body.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { st.n = +b.getAttribute('data-n'); sliders(); draw(); }; });
        body.querySelector('#gvrst').onclick = function () { st = gvClassic(); sliders(); draw(); };
        sliders(); draw();
      }
      shell(el, 'gravity', explore, gvQuestions);
    }
  };
  HG.labOrder.push('gravity');

  function gvQuestions() {
    var pool = [
      Q('Two cities are the same size and the same distance apart as two other cities. But the first pair is split by an international border, with different languages on each side. What does that show about the gravity model?',
        ['It is a limitation: borders and language barriers cut interaction below what the model predicts.', 'The model is exact everywhere, so both pairs interact the same.', 'The border pair will interact more, because borders add trade.', 'Only population matters, so the border makes no difference.'],
        ['Right. The gravity model only uses population and distance. Real barriers (borders, tariffs, visas, different languages) reduce interaction, so the model overestimates it.',
          'Models simplify. When real places differ from the prediction, that shows the model’s limits.',
          'A border usually adds barriers (customs, visas, tariffs), so it lowers interaction.',
          'The formula uses only population and distance, but real interaction also depends on barriers like borders and language.']),
      Q('How do the internet and cheap flights affect the gravity model’s predictions?',
        ['They weaken distance decay, so faraway places interact more than the model predicts (time-space compression).', 'They make distance matter even more.', 'They make population stop mattering.', 'They have no effect, because the model is about roads.'],
        ['Right. Time-space compression means distance is less of a barrier than it used to be, which is a limitation of a model built on distance squared.',
          'New technology shrinks the effect of distance; it does not increase it.',
          'Big places still create more interaction, even online.',
          'The model is about any interaction: trips, calls, trade, migration, and messages. Technology changes how much distance holds them back.']),
      Q('Why is distance <b>squared</b> in the gravity model?',
        ['Interaction falls off quickly as places get farther apart: twice as far means only one fourth as much.', 'So the answer is always a whole number.', 'Because bigger cities are always farther apart.', 'Because distance matters less than population.'],
        ['Right. Squaring distance makes interaction drop fast with distance. That is the idea of distance decay.',
          'The square has nothing to do with whole numbers; it shows how strongly distance holds back interaction.',
          'City size and spacing are separate; the formula treats them separately.',
          'Squaring makes distance matter MORE, not less.']),
      Q('Which question could a planner answer with the gravity model?',
        ['Which nearby city will send the most shoppers to a new mall?', 'What religion most people in a city follow.', 'How old the buildings downtown are.', 'Which language family a city’s language belongs to.'],
        ['Right. The gravity model predicts flows between places (shoppers, traffic, migrants, phone calls) from population and distance.',
          'Religion is a cultural trait; the gravity model predicts interaction, not beliefs.',
          'Building age is about urban history, not the interaction between places.',
          'Language families come from language history; the gravity model predicts flows between places.'])
    ];
    pool = round(pool, 3);
    pool.push(gvGenPair(), gvGenScale(), gvGenScale());
    return shuffle(pool);
  }
  function gvGenPair() {
    for (var tries = 0; tries < 400; tries++) {
      var st = { n: 4, sel: 0, c: [] }, ok = true, i, j;
      for (i = 0; i < 4; i++) {
        var c = { x: rint(40, 360), y: rint(40, 240), p: pick([1, 2, 3, 4, 5, 6, 8, 10]) };
        for (j = 0; j < i; j++) if (Math.abs(c.x - st.c[j].x) + Math.abs(c.y - st.c[j].y) < 90) ok = false;
        st.c.push(c);
      }
      if (!ok) continue;
      var pr = gvPairs(st);
      if (pr[0].I < pr[1].I * 1.25) continue;
      var tab = '<table class="dt"><tr><th>Pair</th><th>Populations (millions)</th><th>Distance</th></tr>' + pr.slice().sort(function (a, b) { return a.i - b.i || a.j - b.j; }).map(function (p) { return '<tr><td>' + 'ABCD'.charAt(p.i) + '–' + 'ABCD'.charAt(p.j) + '</td><td>' + st.c[p.i].p + ' and ' + st.c[p.j].p + '</td><td>' + p.mi + ' miles</td></tr>'; }).join('') + '</table>';
      var others = shuffle(pr.slice(1)).slice(0, 3), ch = [pr[0]].concat(others);
      function lab(p) { return gvName(p.i) + ' and ' + gvName(p.j); }
      function calc(p) { return st.c[p.i].p + ' × ' + st.c[p.j].p + ' ÷ ' + p.d + '² ≈ ' + r1(p.I); }
      return Q('Use the gravity model (P₁ × P₂ ÷ d², with d in hundreds of miles). Which pair of cities should interact the most?' + tab,
        ch.map(lab),
        ch.map(function (p, k) { return k === 0 ? 'Right. ' + calc(p) + ', the highest of all the pairs.' : lab(p) + ': ' + calc(p) + '. That is less than ' + lab(pr[0]) + ' (' + calc(pr[0]) + ').'; }),
        { pic: gvMap(st, { noLines: true, noDrag: true }) });
    }
  }
  function gvGenScale() {
    var X = 36 * rint(1, 8), v = pick([
      ['the distance between them doubles', X / 4, 'Distance is squared: 2² = 4, so the interaction is divided by 4.'],
      ['the distance between them is cut in half', X * 4, 'Distance is squared: half the distance means (½)² = ¼ in the bottom of the fraction, so interaction is 4 times as big.'],
      ['the population of one city doubles', X * 2, 'Population is not squared, so doubling one city doubles the interaction.'],
      ['the distance between them triples', X / 9, 'Distance is squared: 3² = 9, so the interaction is divided by 9.'],
      ['both cities double in population', X * 4, 'Each city doubles: 2 × 2 = 4 times the interaction.']]);
    var cand = [X / 9, X / 4, X / 2, X * 2, X * 4, X * 8].filter(function (n) { return n !== v[1]; });
    var wrong = shuffle(cand).slice(0, 3);
    function why(n) {
      if (n === X / 2 || n === X * 2) return n === v[1] ? '' : 'That treats the change as if it were not squared (or squares the wrong thing). ' + v[2];
      return 'That is not what the formula gives. ' + v[2];
    }
    return Q('Two cities have an interaction score of <b>' + X + '</b> in the gravity model. If ' + v[0] + ' (everything else stays the same), what is the new score?',
      [String(r1(v[1]))].concat(wrong.map(function (n) { return String(r1(n)); })),
      ['Right. ' + v[2] + ' ' + X + ' → ' + r1(v[1]) + '.'].concat(wrong.map(why)));
  }

  /* =====================================================================
     4. CENTRAL PLACE LAB (Christaller: threshold and range)
     ===================================================================== */
  var CP_PX = 66, CP_MI = 6, CP_W = 400, CP_H = 340;
  var CP_AREA = [
    { pop: 1500, r: 3.5, who: 'villages, towns, and cities', short: 'Every place' },
    { pop: 13500, r: 6, who: 'towns and cities', short: 'Towns and cities' },
    { pop: 130500, r: 10.4, who: 'cities only', short: 'Cities only' }
  ];
  var CP_BIZ = [['⛽', 'Gas station', 1000, 5], ['🛒', 'Grocery store', 4000, 8], ['👟', 'Shoe store', 25000, 15], ['🏥', 'Hospital', 60000, 25], ['🏟️', 'Pro sports team', 1500000, 80]];
  var CP_LV = [{ n: 'Village', pop: 1000, r: 6, c: C.yel }, { n: 'Town', pop: 10000, r: 9.5, c: C.grn }, { n: 'City', pop: 100000, r: 14, c: C.pink }];
  function cpPlaces() {
    var o = [], cx = CP_W / 2, cy = CP_H / 2;
    for (var i = -12; i <= 12; i++) for (var j = -8; j <= 8; j++) {
      var x = cx + (i + j / 2) * CP_PX, y = cy + j * CP_PX * Math.sqrt(3) / 2;
      if (x < -80 || x > CP_W + 80 || y < -80 || y > CP_H + 80) continue;
      var lvl = (((i % 3) + 3) % 3 === 0 && ((j % 3) + 3) % 3 === 0) ? 2 : ((((i + 2 * j) % 3) + 3) % 3 === 0 ? 1 : 0);
      o.push({ x: x, y: y, l: lvl, vis: x > 8 && x < CP_W - 8 && y > 8 && y < CP_H - 8 });
    }
    return o;
  }
  var CP_PL = null;
  function cpLevel(th) { for (var k = 0; k < 3; k++) if (CP_AREA[k].pop >= th) return k; return 3; }
  function cpMap(st, o) {
    o = o || {};
    var P = CP_PL || (CP_PL = cpPlaces()), out = '', id = 'lbcp' + (++uid), lv = cpLevel(st.th), h, ppm = CP_PX / CP_MI;
    out += '<clipPath id="' + id + '"><rect width="' + CP_W + '" height="' + CP_H + '" rx="12"/></clipPath><g clip-path="url(#' + id + ')">';
    var base = '', mk = '';
    for (h = 0; h < P.length; h++) {
      base += '<polygon points="' + pts(hex(P[h].x, P[h].y, CP_PX / Math.sqrt(3), 30)) + '"/>';
      if (lv < 3 && P[h].l >= lv) {
        var hx = lv === 0 ? hex(P[h].x, P[h].y, CP_PX / Math.sqrt(3), 30) : lv === 1 ? hex(P[h].x, P[h].y, CP_PX, 0) : hex(P[h].x, P[h].y, CP_PX * Math.sqrt(3), 30);
        mk += '<polygon points="' + pts(hx) + '"/>';
      }
    }
    out += '<g fill="#161a36" stroke="#2c3262" stroke-width="1">' + base + '</g>';
    if (lv < 3) out += '<g fill="' + mix(CP_LV[lv].c, 0.16) + '" stroke="' + CP_LV[lv].c + '" stroke-width="2.2" stroke-linejoin="round">' + mk + '</g>';
    if (!o.noRange && st.rg) out += Ci(CP_W / 2, CP_H / 2, st.rg * ppm, 'none', ' stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity="0.85"');
    for (h = 0; h < P.length; h++) {
      var p = P[h], L = CP_LV[p.l], on = lv < 3 && p.l >= lv;
      out += Ci(p.x, p.y, L.r, L.c, ' stroke="' + C.ink + '" stroke-width="1.5"' + (lv < 3 && !on ? ' opacity="0.45"' : ''));
      if (on && !o.noIcon) out += T(p.x, p.y - L.r - 3, st.icon || '★', { s: p.l === 0 ? 14 : 17, w: 400 });
    }
    out += '</g>';
    if (!o.noRange && st.rg && st.rg * ppm < CP_H / 2 - 6) out += T(CP_W / 2, CP_H / 2 - st.rg * ppm - 5, 'range ' + st.rg + ' mi', { s: 14, c: '#fff', halo: true });
    out += Ln(12, CP_H - 12, 12 + CP_PX, CP_H - 12, '#fff', 3) + T(12, CP_H - 20, CP_MI + ' miles', { s: 14, a: 'start', c: '#fff', halo: true });
    return S(CP_W, CP_H, 'Hexagon landscape of villages, towns, and cities, with the market areas of the places that can support the business', out);
  }
  function cpRead(st) {
    var lv = cpLevel(st.th), P = CP_PL || (CP_PL = cpPlaces()), cnt = [0, 0, 0];
    P.forEach(function (p) { if (p.vis) cnt[p.l]++; });
    var name = st.name || 'This business', txt, html;
    function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
    var hier = 'On this map: <b>' + pl(cnt[2], 'city', 'cities') + '</b>, <b>' + pl(cnt[1], 'town', 'towns') + '</b>, and <b>' + pl(cnt[0], 'village', 'villages') + '</b>. Few high-order places, many low-order places: the urban hierarchy.';
    if (lv === 3) {
      txt = name + ' needs ' + num(st.th) + ' customers, but even a city’s whole market area here has only about ' + num(CP_AREA[2].pop) + ' people. No place on this map can support it. People here travel to a much bigger city outside the region (this is why only large metro areas have pro sports teams).';
    } else {
      var A = CP_AREA[lv], lower = lv > 0 ? ' A ' + CP_LV[lv - 1].n.toLowerCase() + '’s market area has only about ' + num(CP_AREA[lv - 1].pop) + ' people, which is below the threshold.' : '';
      txt = name + ' needs ' + num(st.th) + ' customers (threshold). It can open in <b>' + A.who + '</b>, whose market areas each hold about ' + num(A.pop) + ' people.' + lower;
      txt += st.rg >= A.r ? ' Its range (' + st.rg + ' miles) reaches the edge of each market area (about ' + A.r + ' miles), so everyone is served.' :
        ' But its range is only ' + st.rg + ' miles, and the edge of each market area is about ' + A.r + ' miles away. People out there won’t travel that far, so there are gaps; the business would need more stores than the threshold allows.';
    }
    html = '<b>' + (st.icon ? st.icon + ' ' : '') + esc(name) + '</b> · threshold ' + num(st.th) + ' people · range ' + st.rg + ' miles<br>' + txt + '<br><span class="small">' + hier + '</span> ';
    return html + say(txt.replace(/<[^>]+>/g, '') + ' ' + hier.replace(/<[^>]+>/g, ''));
  }
  function thFromIdx(i) { var v = 500 * Math.pow(4000, i / 100), m = Math.pow(10, Math.floor(Math.log(v) / Math.LN10) - 1); return Math.round(v / m) * m; }
  function idxFromTh(t) { return Math.round(Math.log(t / 500) / Math.log(4000) * 100); }

  HG.labs.centralplace = {
    name: 'Central place lab', unit: 6, icon: '🏪',
    blurb: 'Pick a business and see which villages, towns, and cities can support it, using threshold and range.',
    render: function (el) {
      var st = { b: 1, th: 4000, rg: 8, icon: '🛒', name: 'Grocery store' };
      function explore(body) {
        body.innerHTML = '<div class="lb-lay"><div class="lb-a"><div class="gwrap" id="cpmap"></div>' + legendHTML(CP_LV.map(function (l) { return [l.c, l.n + ' (' + num(l.pop) + ' people)']; })) + '</div>' +
          '<div class="lb-c"><div class="lb-hint"><b>Threshold</b> = how many customers a business needs to stay open (people). <b>Range</b> = how far customers will travel for it (distance). ' + say('Threshold is how many customers a business needs to stay open. Range is how far customers will travel for it.') + '</div>' +
          '<div class="lb-chips" id="cpch"></div>' +
          '<div class="lb-box" style="--lc:' + C.pur + '"><h4>Make your own business</h4>' + slider('th', 'Threshold (customers needed)', 0, 100, 1, idxFromTh(st.th), num(st.th), C.pur) + slider('rg', 'Range (miles people will travel)', 1, 100, 1, st.rg, st.rg + ' miles', C.pur) + '</div></div>' +
          '<div class="lb-b"><div class="lb-read" id="cprd"></div></div><div class="lb-d">' +
          notice(['Low-order goods (gas, groceries) have a low threshold and a short range, so they are in almost every place.',
            'High-order goods (a hospital, a big shoe store, a pro team) need many customers and people travel far for them, so only a few big places have them.',
            'Each bigger place also has all the lower-order businesses. Cities have gas stations too.',
            'Christaller used hexagons so market areas cover the land with no gaps and no overlaps.',
            'The model assumes flat land, even population, and people buying from the nearest place. Highways, online shopping, and uneven land change the pattern.']) + '</div></div>';
        function chips() {
          body.querySelector('#cpch').innerHTML = CP_BIZ.map(function (b, i) { return '<button type="button" class="lb-chip' + (i === st.b ? ' on' : '') + '" data-b="' + i + '">' + b[0] + ' ' + b[1] + '</button>'; }).join('');
          body.querySelectorAll('[data-b]').forEach(function (b) {
            b.onclick = function () {
              var z = CP_BIZ[+b.getAttribute('data-b')]; st.b = +b.getAttribute('data-b'); st.icon = z[0]; st.name = z[1]; st.th = z[2]; st.rg = z[3];
              body.querySelector('input[data-k="th"]').value = idxFromTh(st.th); body.querySelector('input[data-k="rg"]').value = Math.min(100, st.rg);
              body.querySelector('[data-show="th"]').textContent = num(st.th); body.querySelector('[data-show="rg"]').textContent = st.rg + ' miles';
              chips(); draw();
            };
          });
        }
        body.querySelectorAll('input[data-k]').forEach(function (inp) {
          inp.oninput = function () {
            if (inp.getAttribute('data-k') === 'th') { st.th = thFromIdx(+inp.value); body.querySelector('[data-show="th"]').textContent = num(st.th); }
            else { st.rg = +inp.value; body.querySelector('[data-show="rg"]').textContent = st.rg + ' miles'; }
            st.b = -1; st.icon = '★'; st.name = 'Your business'; chips(); draw();
          };
        });
        function draw() { body.querySelector('#cpmap').innerHTML = cpMap(st); body.querySelector('#cprd').innerHTML = cpRead(st); }
        chips(); draw();
      }
      shell(el, 'centralplace', explore, cpQuestions);
    }
  };
  HG.labOrder.push('centralplace');

  function cpQuestions() {
    var pool = [
      Q('What is a business’s <b>threshold</b>?',
        ['The minimum number of customers it needs to stay in business.', 'The farthest distance people will travel to buy from it.', 'The number of stores it has in a region.', 'The size of the building it needs.'],
        ['Right. Threshold = people. A hospital needs many more customers than a gas station.',
          'That is the range (distance), not the threshold (people).',
          'The number of stores depends on threshold and range, but it is not the definition of either.',
          'Building size is not part of Christaller’s idea; threshold is about customers.']),
      Q('Compared with a gas station, a hospital has',
        ['a higher threshold and a longer range.', 'a lower threshold and a shorter range.', 'a higher threshold but a shorter range.', 'the same threshold, because everyone needs both.'],
        ['Right. A hospital is a high-order service: it needs many people to support it, and people will travel far to reach one.',
          'That describes a low-order good, like the gas station itself.',
          'People travel much farther for a hospital than for gas, so its range is longer.',
          'People buy gas often and close to home; a hospital needs a much bigger population to stay open.']),
      Q('Why does a region have many villages but only a few cities?',
        ['Low-order goods need few customers, so many small places can support them, while high-order goods need a big market area, so only a few large places have them.', 'Cities are only built on rivers.', 'Villages always grow into cities over time.', 'Governments limit how many cities a country can have.'],
        ['Right. That is the urban hierarchy: few high-order places with large market areas, and many low-order places with small ones.',
          'Rivers help some cities grow, but they do not explain the regular pattern of many small and few large places.',
          'Many villages stay small for centuries; the pattern comes from threshold and range.',
          'Central place theory explains the pattern with markets, not laws.']),
      Q('Why did Christaller draw market areas as hexagons?',
        ['Hexagons cover the land with no gaps and no overlaps, while still being close to circles.', 'Real towns are shaped like hexagons.', 'Circles are too hard to draw on a map.', 'Hexagons show where the rivers are.'],
        ['Right. Circles (the range) would leave gaps or overlap. Hexagons are the closest shape to a circle that fits together perfectly.',
          'Hexagons are a model; real market areas have messy shapes.',
          'It is about coverage, not drawing: circles leave gaps.',
          'The model assumes flat land with no rivers.']),
      Q('A new highway lets rural families drive to the city in half the time. What does central place theory predict for small-town stores?',
        ['They lose customers, because the range of shopping trips grows and people drive past them to the bigger place.', 'They gain customers, because they are closer to the highway.', 'Nothing changes, because threshold never changes.', 'Every village will get a hospital.'],
        ['Right. When travel is easier, people will go farther (range grows), so higher-order places pull customers away from small towns. Some small-town stores fall below their threshold and close.',
          'Being on the highway helps a little, but people tend to drive past small stores to a city with more choices.',
          'The threshold of a store may not change, but the number of customers it actually gets does.',
          'A hospital still needs a huge threshold; a highway does not give each village enough people.'])
    ];
    pool = round(pool, 3);
    var a = cpGen(-1), b = cpGen(a.lv), c = cpGen(-1, [a.lv, b.lv]);
    pool.push(a.q, b.q, c.q);
    return shuffle(pool);
  }
  function cpGen(avoid, avoid2) {
    var lv, tries = 0;
    do { lv = rint(0, 3); tries++; } while ((lv === avoid || (avoid2 && avoid2.indexOf(lv) >= 0)) && tries < 50);
    var lo = lv === 0 ? 300 : CP_AREA[lv - 1].pop + 500, hi = lv === 3 ? 900000 : CP_AREA[lv].pop - 200;
    var th = Math.round((lo + Math.random() * (hi - lo)) / 100) * 100;
    if (lv === 3) th = pick([200000, 400000, 750000, 1000000]);
    var biz = lv === 0 ? pick(['coffee stand', 'convenience store', 'barber shop']) : lv === 1 ? pick(['pharmacy', 'hardware store', 'dentist']) : lv === 2 ? pick(['furniture store', 'department store', 'eye surgery center']) : pick(['major league baseball team', 'international airport', 'giant theme park']);
    var tab = '<table class="dt"><tr><th>Market area of</th><th>People in it</th></tr>' + CP_AREA.map(function (A, i) { return '<tr><td>' + ['each village', 'each town', 'each city'][i] + '</td><td>' + num(A.pop) + '</td></tr>'; }).join('') + '</table>';
    var opts = ['Villages, towns, and cities', 'Only towns and cities', 'Only cities', 'No place on this map'];
    var ch = [lv].concat([0, 1, 2, 3].filter(function (x) { return x !== lv; }));
    var why = function (x) {
      if (x === lv) return 'Right. The threshold is ' + num(th) + ' people. ' + (lv === 3 ? 'Even a city’s market area (' + num(CP_AREA[2].pop) + ') is too small.' : 'The smallest market area that is big enough belongs to ' + CP_AREA[lv].who + ' (' + num(CP_AREA[lv].pop) + ' people)' + (lv > 0 ? ', and the next smaller one (' + num(CP_AREA[lv - 1].pop) + ') is too small.' : '.'));
      if (x < lv) return 'Those market areas hold only about ' + num(CP_AREA[x].pop) + ' people, below the threshold of ' + num(th) + '.';
      return 'A smaller place already has enough customers (' + num(CP_AREA[lv].pop) + ' people in its market area), so the business does not have to wait for a bigger place.';
    };
    return { lv: lv, q: Q((/^[aeiou]/.test(biz) ? 'An' : 'A') + ' <b>' + biz + '</b> has a threshold of <b>' + num(th) + ' people</b> (assume its range is long enough). Which places on this landscape can support one?' + tab,
      ch.map(function (x) { return opts[x]; }), ch.map(why), { pic: cpMap({ th: 1e12, rg: 0 }, { noRange: true, noIcon: true }) }) };
  }

  /* =====================================================================
     5. WEBER LEAST-COST LAB
     ===================================================================== */
  var WB = { A: [60, 255], B: [340, 255], M: [200, 50], L: [365, 130], G: [80, 135] }, WB_RATE = 0.1;
  var WB_PRE = [
    { n: 'Steel (classic)', a: 'Iron ore', b: 'Coal', m: 'Steel', wa: 2, wb: 2, wm: 1, kind: 'Two heavy inputs and a lighter product: the factory is pulled between the two raw materials, close to the bottom of the triangle.' },
    { n: 'Copper smelting', a: 'Copper ore', b: 'Fuel', m: 'Copper', wa: 8, wb: 1, wm: 1, kind: 'Weight-losing: tons of ore become a little copper, so the smelter goes near the mine.' },
    { n: 'Lumber mill', a: 'Logs', b: 'Fuel', m: 'Lumber', wa: 3, wb: 0.5, wm: 1, kind: 'Weight-losing: bark, sawdust, and scraps are cut away, so the mill goes near the forest.' },
    { n: 'Soft drinks', a: 'Syrup', b: 'Cans', m: 'Soft drinks', wa: 0.2, wb: 0.2, wm: 1, kind: 'Weight-gaining: water (found almost everywhere) is added, so the bottling plant goes near the market.' },
    { n: 'Beer', a: 'Grain and hops', b: 'Bottles', m: 'Beer', wa: 0.4, wb: 0.3, wm: 1, kind: 'Weight-gaining: water is added, so breweries are often near the market.' }
  ];
  function wbState(i) { var p = WB_PRE[i]; return { pre: i, a: p.a, b: p.b, m: p.m, wa: p.wa, wb: p.wb, wm: p.wm, f: [200, 185], lab: 0, agg: 0, show: false, heat: false }; }
  function dist(p, q) { return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1])); }
  function wbT(s, p) { return WB_RATE * (s.wa * dist(p, WB.A) + s.wb * dist(p, WB.B) + s.wm * dist(p, WB.M)); }
  function wbSave(s, p) { return (dist(p, WB.L) < 3 ? s.lab : 0) + (dist(p, WB.G) < 3 ? s.agg : 0); }
  function wbOpt(s) {
    var best = null, bv = 1e9, x, y;
    for (x = 10; x <= 390; x += 5) for (y = 10; y <= 310; y += 5) { var v = wbT(s, [x, y]); if (v < bv) { bv = v; best = [x, y]; } }
    var step = 4;
    while (step > 0.05) {
      var moved = false, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
      for (var k = 0; k < 8; k++) { var q = [best[0] + dirs[k][0] * step, best[1] + dirs[k][1] * step], qv = wbT(s, q); if (qv < bv - 1e-9) { bv = qv; best = q; moved = true; } }
      if (!moved) step /= 2;
    }
    [WB.A, WB.B, WB.M].forEach(function (v) { var vv = wbT(s, v); if (vv <= bv + 1e-9) { bv = vv; best = v.slice(); } });
    return { p: best, T: bv };
  }
  function wbBest(s) {
    var o = wbOpt(s), c = [{ id: 'opt', n: 'the least-transport-cost spot', p: o.p, T: o.T, sv: 0 }];
    if (s.lab > 0) c.push({ id: 'L', n: 'the cheap-labor site', p: WB.L, T: wbT(s, WB.L), sv: s.lab });
    if (s.agg > 0) c.push({ id: 'G', n: 'the industrial cluster', p: WB.G, T: wbT(s, WB.G), sv: s.agg });
    c.forEach(function (x) { x.tot = x.T - x.sv; });
    c.sort(function (a, b) { return a.tot - b.tot; });
    return { opt: o, list: c, best: c[0] };
  }
  function wbMap(s, o) {
    o = o || {};
    var W = 400, H = 320, out = '', i, j;
    if (s.heat) {
      var vals = [], mn = 1e9, mx = -1e9;
      for (i = 0; i < 20; i++) for (j = 0; j < 16; j++) { var v = wbT(s, [i * 20 + 10, j * 20 + 10]); vals.push(v); mn = Math.min(mn, v); mx = Math.max(mx, v); }
      for (i = 0; i < 20; i++) for (j = 0; j < 16; j++) {
        var f = (vals[i * 16 + j] - mn) / (mx - mn || 1), col = f < 0.5 ? 'rgb(' + Math.round(62 + 383 * f) + ',' + Math.round(207 - 10 * f) + ',' + Math.round(142 - 180 * f) + ')' : 'rgb(242,' + Math.round(197 - 190 * (f - 0.5)) + ',' + Math.round(55 + 80 * (f - 0.5)) + ')';
        out += Rc(i * 20, j * 20, 20.5, 20.5, col, ' opacity="0.28"');
      }
    }
    out += PG([WB.A, WB.B, WB.M], 'none', ' stroke="' + C.mut + '" stroke-width="1.5" stroke-dasharray="6 5"');
    if (!o.noSites) {
      out += Ci(WB.L[0], WB.L[1], 13, mix(C.pur, 0.5), ' stroke="' + C.pur + '" stroke-width="2"' + (s.lab ? '' : ' opacity="0.45"')) + T(WB.L[0], WB.L[1] + 5, 'L', { s: 13, w: 900, c: '#fff' }) + T(WB.L[0] - 18, WB.L[1] - 20, 'Cheap labor', { s: 15, c: '#e2d6ff', halo: true });
      out += Ci(WB.G[0], WB.G[1], 13, mix(C.teal, 0.45), ' stroke="' + C.teal + '" stroke-width="2"' + (s.agg ? '' : ' opacity="0.45"')) + T(WB.G[0], WB.G[1] + 5, 'G', { s: 13, w: 900, c: '#fff' }) + T(WB.G[0] + 10, WB.G[1] - 20, 'Industrial cluster', { s: 15, c: '#c9fbfb', halo: true });
    }
    var V = [[WB.A, s.wa, C.org], [WB.B, s.wb, C.org], [WB.M, s.wm, C.blu]];
    if (!o.noFactory) for (i = 0; i < 3; i++) if (V[i][1] > 0) out += Ln(s.f[0], s.f[1], V[i][0][0], V[i][0][1], V[i][2], 1 + Math.min(11, V[i][1] * 1.6), ' opacity="0.8"');
    for (i = 0; i < 3; i++) out += Ci(V[i][0][0], V[i][0][1], 11, V[i][2], ' stroke="' + C.ink + '" stroke-width="2"');
    var wl = o.weights ? function (w) { return ' (' + w + ' t)'; } : function () { return ''; };
    out += T(WB.A[0] + 6, WB.A[1] + 30, s.a + wl(s.wa), { s: 16, c: '#fff', halo: true }) + T(WB.A[0] + 6, WB.A[1] + 48, 'raw material', { s: 14, w: 500, c: C.mut2 });
    out += T(WB.B[0] - 6, WB.B[1] + 30, s.b + wl(s.wb), { s: 16, c: '#fff', halo: true }) + T(WB.B[0] - 6, WB.B[1] + 48, 'raw material', { s: 14, w: 500, c: C.mut2 });
    out += T(WB.M[0], WB.M[1] - 20, 'Market: ' + s.m + wl(s.wm), { s: 16, c: '#fff', halo: true });
    if (s.show) {
      var b = wbBest(s);
      out += star(b.opt.p[0], b.opt.p[1], 13, '#fff');
      out += T(b.opt.p[0], b.opt.p[1] + 26, 'least transport', { s: 14, c: '#fff', halo: true });
      if (b.best.id !== 'opt') out += Ci(b.best.p[0], b.best.p[1], 20, 'none', ' stroke="#fff" stroke-width="3" stroke-dasharray="5 4"');
    }
    if (!o.noFactory) out += '<g class="lb-drag" data-drag="f">' + Ci(s.f[0], s.f[1], 22, 'transparent') + Rc(s.f[0] - 11, s.f[1] - 11, 22, 22, C.yel, ' rx="4" stroke="' + C.ink + '" stroke-width="2"') + T(s.f[0], s.f[1] + 5, 'F', { s: 13, w: 900, c: C.ink }) + '</g>';
    if (!o.noFactory) out += Ln(150, 310, 250, 310, '#fff', 3) + T(200, 301, '100 miles', { s: 14, c: '#fff', halo: true });
    return S(W, H, 'Weber least-cost triangle: two raw material sources, a market, and a factory you can move', out);
  }
  function wbRead(s) {
    var f = s.f, rows = [[s.a, s.wa, dist(f, WB.A)], [s.b, s.wb, dist(f, WB.B)], [s.m + ' (to market)', s.wm, dist(f, WB.M)]];
    var T0 = wbT(s, f), sv = wbSave(s, f);
    var tb = '<table class="lb-t"><tr><th>Ship</th><th>Tons</th><th>Miles</th><th>Cost</th></tr>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="n">' + r[1] + '</td><td class="n">' + Math.round(r[2]) + '</td><td class="n">' + money(WB_RATE * r[1] * r[2]) + '</td></tr>'; }).join('') +
      '<tr class="top"><td colspan="3">Transport cost per ton of ' + s.m.toLowerCase() + '</td><td class="n">' + money(T0) + '</td></tr>' +
      (sv ? '<tr><td colspan="3">Savings at this site (' + (dist(f, WB.L) < 3 ? 'cheap labor' : 'agglomeration') + ')</td><td class="n">−' + money(sv) + '</td></tr><tr class="top"><td colspan="3">Total cost</td><td class="n">' + money(T0 - sv) + '</td></tr>' : '') + '</table>';
    var txt = 'Your factory’s transport cost is ' + money(T0) + ' per ton' + (sv ? ', minus ' + money(sv) + ' in savings, for a total of ' + money(T0 - sv) : '') + '.';
    var more = '';
    if (s.show) {
      var b = wbBest(s), o = b.opt;
      more = ' The cheapest spot for transport alone (the white star) costs ' + money(o.T) + '.';
      b.list.forEach(function (c) { if (c.id !== 'opt') more += ' At ' + c.n + ': ' + money(c.T) + ' transport − ' + money(c.sv) + ' savings = ' + money(c.tot) + '.'; });
      more += ' <b>Best choice: ' + b.best.n + '</b>' + (b.best.id === 'opt' ? '.' : ', because its savings (' + money(b.best.sv) + ') are bigger than the extra transport cost (' + money(b.best.T - o.T) + ').');
      if (b.best.id === 'opt' && b.list.length > 1) more += ' The savings elsewhere are smaller than the extra shipping it would take to get there.';
    }
    return '<b>Cost at your factory (F)</b>' + tb + '<div class="small">$' + WB_RATE.toFixed(2) + ' per ton per mile. Cost = tons × miles × rate.</div>' + txt + more + ' ' + say(txt + ' ' + more.replace(/<[^>]+>/g, ''));
  }

  HG.labs.weber = {
    name: 'Weber location lab', unit: 7, icon: '🏭',
    blurb: 'Move the factory to find the lowest shipping cost. Then add cheap labor and an industrial cluster.',
    render: function (el) {
      var s = wbState(0);
      function explore(body) {
        body.innerHTML = '<div class="lb-lay"><div class="lb-a"><div class="gwrap lb-map" id="wbmap"></div><div class="lb-hint">Drag the factory (F), or tap anywhere on the map to move it there. Line thickness = tons shipped on that leg. ' + say('Drag the factory, or tap anywhere on the map to move it there. Line thickness shows the tons shipped on that leg.') + '</div>' +
          '<div class="lb-padrow">' + pad() + '<div class="actions" style="margin:0;flex-direction:column;align-items:stretch"><button class="btn primary" type="button" id="wbfind">🎯 Cheapest spot</button><button class="btn lb-tog" type="button" id="wbheat">🗺️ Cost map</button></div></div></div>' +
          '<div class="lb-c"><div class="lb-chips" id="wbpre"></div><div class="lb-hint" id="wbkind"></div>' +
          '<div class="lb-box" style="--lc:' + C.org + '"><h4>Tons shipped per ton of product</h4><div id="wbw"></div></div>' +
          '<div class="lb-box" style="--lc:' + C.pur + '"><h4>Other costs</h4>' + slider('lab', 'Labor savings at site L (per ton)', 0, 60, 1, s.lab, money(s.lab), C.pur) + slider('agg', 'Agglomeration savings at site G (per ton)', 0, 40, 1, s.agg, money(s.agg), C.teal) + '</div></div>' +
          '<div class="lb-b"><div class="lb-read" id="wbrd"></div></div><div class="lb-d">' +
          notice(['Each load pulls the factory toward itself. Heavier loads pull harder.',
            'If one load weighs at least as much as the other two together, the cheapest spot is right at that point.',
            'Weight-losing industries (copper, lumber) locate near the raw materials. Weight-gaining industries (soft drinks, beer) locate near the market.',
            'Weber’s rule for labor: move to a cheap-labor site only if the wage savings are bigger than the extra shipping cost.',
            'Agglomeration: factories cluster to share suppliers, skilled workers, and services, which lowers costs.',
            'Limitation today: cheap container shipping, government incentives, and skilled workers often matter more than in Weber’s time (1909).']) + '</div></div>';
        var wrap = body.querySelector('#wbmap');
        function presets() {
          body.querySelector('#wbpre').innerHTML = WB_PRE.map(function (p, i) { return '<button type="button" class="lb-chip' + (i === s.pre ? ' on' : '') + '" data-p="' + i + '">' + p.n + '</button>'; }).join('');
          body.querySelector('#wbkind').innerHTML = s.pre >= 0 ? WB_PRE[s.pre].kind + ' ' + say(WB_PRE[s.pre].kind) : 'Your own weights.';
          body.querySelector('#wbw').innerHTML = slider('wa', s.a, 0, 10, 0.1, s.wa, s.wa + ' t', C.org) + slider('wb', s.b, 0, 10, 0.1, s.wb, s.wb + ' t', C.org) + slider('wm', s.m + ' (product)', 0, 10, 0.1, s.wm, s.wm + ' t', C.blu);
          body.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { var keep = { f: s.f, lab: s.lab, agg: s.agg, heat: s.heat }; s = wbState(+b.getAttribute('data-p')); for (var k in keep) s[k] = keep[k]; presets(); draw(); }; });
          wire();
        }
        function wire() {
          body.querySelectorAll('input[data-k]').forEach(function (inp) {
            inp.oninput = function () {
              var k = inp.getAttribute('data-k'), v = +inp.value; s[k] = v;
              body.querySelector('[data-show="' + k + '"]').textContent = (k === 'lab' || k === 'agg') ? money(v) : v + ' t';
              if (k === 'wa' || k === 'wb' || k === 'wm') { if (s.pre >= 0) { s.pre = -1; body.querySelectorAll('[data-p]').forEach(function (b) { b.classList.remove('on'); }); body.querySelector('#wbkind').textContent = 'Your own weights.'; } }
              draw();
            };
          });
        }
        function draw() {
          wrap.innerHTML = wbMap(s); body.querySelector('#wbrd').innerHTML = wbRead(s);
          var hb = body.querySelector('#wbheat'); hb.classList.toggle('on', s.heat); hb.textContent = '🗺️ Cost map: ' + (s.heat ? 'on' : 'off');
          body.querySelector('#wbfind').textContent = s.show ? '🙈 Hide answer' : '🎯 Cheapest spot';
        }
        function place(p) {
          var q = [clamp(p.x, 12, 388), clamp(p.y, 12, 308)];
          if (dist(q, WB.L) < 18) q = WB.L.slice(); else if (dist(q, WB.G) < 18) q = WB.G.slice();
          s.f = q; draw();
        }
        pointerMap(wrap, { move: function (id, p) { place(p); }, tap: function (p) { place(p); } });
        body.querySelectorAll('[data-mv]').forEach(function (b) { b.onclick = function () { var m = b.getAttribute('data-mv').split(','); place({ x: s.f[0] + 10 * m[0], y: s.f[1] + 10 * m[1] }); }; });
        body.querySelector('#wbfind').onclick = function () { s.show = !s.show; draw(); };
        body.querySelector('#wbheat').onclick = function () { s.heat = !s.heat; draw(); };
        presets(); draw();
      }
      shell(el, 'weber', explore, wbQuestions);
    }
  };
  HG.labOrder.push('weber');

  function wbQuestions() {
    var pool = [
      Q('According to Weber, why are soft-drink bottling plants usually built near their markets?',
        ['Water is added at the plant, so the product weighs more than the inputs (weight-gaining). Shipping the heavy product a short way saves money.', 'Syrup is the heaviest input, so the plant follows the syrup.', 'Soft drinks spoil within a day.', 'Labor is always cheapest in big cities.'],
        ['Right. A weight-gaining (bulk-gaining) industry adds weight during production, so it locates near the market to keep the heavy part of the trip short.',
          'Syrup and cans are light. The heavy part is the finished drink, which is mostly water.',
          'Spoilage is not the reason; canned drinks last a long time. Weight is the reason.',
          'Wages are often higher in big cities. Weber puts bottlers near the market because of transport cost.']),
      Q('A copper smelter turns tons of ore into a much smaller amount of pure copper. Where does Weber say it should go?',
        ['Near the copper mine, because the product weighs far less than the ore (weight-losing).', 'Near the market, because copper is valuable.', 'Halfway between the mine and the market.', 'Wherever wages are highest.'],
        ['Right. Shipping waste rock is expensive, so a weight-losing (bulk-reducing) industry processes the ore near the mine and ships the lighter product.',
          'Value is not the issue in Weber’s model; weight and distance are. Shipping tons of ore to the market would cost much more.',
          'When one load is much heavier than everything else, the cheapest spot is at that load’s source, not halfway.',
          'Weber looks for the LOWEST costs, including labor.']),
      Q('What is <b>agglomeration</b>, and why does it matter to Weber?',
        ['Firms clustering together to share suppliers, skilled workers, and services, which lowers each firm’s costs.', 'A factory moving to the cheapest labor in the world.', 'A country taxing imports.', 'Workers leaving cities for farms.'],
        ['Right. Clusters like Silicon Valley (tech) or Detroit (cars, in the 1900s) show agglomeration: being near similar firms cuts costs, which can pull a factory away from the least-transport spot.',
          'That is a labor-cost decision. Agglomeration is about clustering with other firms.',
          'Taxes on imports are tariffs, not agglomeration.',
          'That describes counterurbanization, not agglomeration.']),
      Q('Which is a limitation of Weber’s least-cost theory today?',
        ['Cheap container shipping, government incentives, and skilled workers often matter more than the cost of moving raw materials.', 'It ignores transportation completely.', 'It only works for farms.', 'It leaves out the cost of shipping the finished product to the market.'],
        ['Right. Weber wrote in 1909, when shipping raw materials was the biggest cost. Now transport is cheaper and other factors often decide.',
          'Transportation is the center of Weber’s model.',
          'Weber’s model is about industry (factories), not farms; Von Thünen is the farm model.',
          'Weber counts the trip to the market too. That is exactly why weight-gaining industries locate near the market.'])
    ];
    pool = round(pool, 3);
    var g1 = wbGenWhere(null), g2 = wbGenWhere(g1.k);
    pool.push(g1.q, g2.q, wbGenLabor());
    return shuffle(pool);
  }
  function wbGenWhere(avoid) {
    var ks = ['A', 'B', 'M', 'mid'].filter(function (k) { return k !== avoid; }), k = pick(ks), s = wbState(0);
    s.a = 'Material 1'; s.b = 'Material 2'; s.m = 'Product';
    function w() { return r1(0.5 + Math.random() * 1.5); }
    if (k === 'mid') { s.wa = r1(1 + Math.random() * 0.6); s.wb = r1(1 + Math.random() * 0.6); s.wm = r1(1 + Math.random() * 0.6); }
    else {
      var o1 = w(), o2 = w(), big = r1(o1 + o2 + 0.5 + Math.random() * 2);
      if (k === 'A') { s.wa = big; s.wb = o1; s.wm = o2; } else if (k === 'B') { s.wb = big; s.wa = o1; s.wm = o2; } else { s.wm = big; s.wa = o1; s.wb = o2; }
    }
    var lab = { A: 'At the Material 1 source', B: 'At the Material 2 source', M: 'At the market', mid: 'Inside the triangle, between all three' };
    var heavy = { A: 'Material 1 (' + s.wa + ' tons)', B: 'Material 2 (' + s.wb + ' tons)', M: 'the finished product (' + s.wm + ' tons)' };
    var others = { A: s.wb + s.wm, B: s.wa + s.wm, M: s.wa + s.wb };
    var ch = [k].concat(['A', 'B', 'M', 'mid'].filter(function (x) { return x !== k; }));
    function tn(n) { return n + (n === 1 ? ' ton' : ' tons'); }
    return { k: k, q: Q('To make 1 ton of product, a factory ships <b>' + tn(s.wa) + '</b> of Material 1, <b>' + tn(s.wb) + '</b> of Material 2, and <b>' + tn(s.wm) + '</b> of finished product to the market. Shipping costs the same per ton-mile for everything. Where is the least-cost location?',
      ch.map(function (x) { return lab[x]; }),
      ch.map(function (x, i) {
        if (i === 0) return k === 'mid' ? 'Right. No load weighs as much as the other two together, so each one pulls the factory part of the way. The cheapest point is inside the triangle.' :
          'Right. ' + heavy[k].charAt(0).toUpperCase() + heavy[k].slice(1) + ' weighs at least as much as the other two loads together (' + r1(others[k]) + ' tons), so moving away from it always costs more than it saves.';
        if (x === 'mid') return 'One load (' + heavy[k] + ') outweighs the other two together, so it pulls the factory all the way to its own location.';
        return k === 'mid' ? 'That load (' + heavy[x] + ') is not heavier than the other two together, so it cannot pull the factory all the way to itself.' : 'The heaviest pull is ' + heavy[k] + ', not this one, so the factory should not sit here.';
      }), { pic: wbMap(s, { noFactory: true, noSites: true, weights: true }) }) };
  }
  function wbGenLabor() {
    var E = rint(3, 9) * 5, S2 = E + pick([-15, -10, -5, 5, 10, 15]), move = S2 > E;
    if (S2 <= 0) S2 = E + 10, move = true;
    return Q('A company’s least-transport-cost site costs <b>$' + rint(8, 15) * 10 + '</b> per ton in shipping. A cheap-labor site would add <b>$' + E + '</b> per ton in extra shipping but save <b>$' + S2 + '</b> per ton in wages. What does Weber predict?',
      move ? ['Move to the cheap-labor site: it saves $' + (S2 - E) + ' per ton overall.', 'Stay: Weber says transportation cost always decides.', 'Stay: any extra shipping cost is too much.', 'Build halfway between the two sites.']
        : ['Stay at the least-transport site: the extra shipping ($' + E + ') is more than the wage savings ($' + S2 + ').', 'Move: cheaper labor always wins.', 'Move: any savings on wages is worth it.', 'Build halfway between the two sites.'],
      move ? ['Right. Weber compares totals: $' + S2 + ' saved − $' + E + ' extra shipping = $' + (S2 - E) + ' saved per ton.', 'Weber included labor. A site wins when its savings are bigger than the extra transport cost, as they are here.', 'Compare totals, not single costs: the wage savings more than cover the extra shipping.', 'Halfway gets no labor savings (those are only at the labor site) and still adds shipping cost.']
        : ['Right. Weber compares totals: moving would save $' + S2 + ' but add $' + E + ', a loss of $' + (E - S2) + ' per ton.', 'Cheap labor wins only when its savings beat the extra transport cost. Here they don’t.', 'The savings ($' + S2 + ') are smaller than the extra shipping ($' + E + '), so moving loses money.', 'Halfway gets no labor savings (those are only at the labor site) and still adds shipping cost.']);
  }
})();
