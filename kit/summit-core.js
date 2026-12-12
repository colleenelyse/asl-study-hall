/* asl.cool — Summit or Sea Floor (2026-12-11, Colleen's idea): a coordinate-plane climbing game.
   Each turn three signs offer a move. Solve a sign's problem to find the coordinate it leads to, then decide:
   go there or not. Good moves climb one ledge (or two, on a shortcut); detours collect crystals or treasure;
   the ridge route has harder signs worth double; daylight (or air) runs out; storms push you to camp.
   Content comes from a "pack" (geometry/summit-pack.js today; Algebra 1 later): pack.make(P, T, opts).
   window.SUMMIT.mount(el, { pack, key, backHref, backText }) */
(function () {
  var U = 40;
  function f(n) { return n < 0 ? '−' + (-n) : '' + n; }
  function pt(a) { return '(' + f(a[0]) + ', ' + f(a[1]) + ')'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------------- maps ---------------- */
  function mountain() {
    return { id: 'mountain', theme: 'mountain', name: 'Mountain Summit', blurb: 'Climb from the beach to the snowy summit. Quadrants II and I.',
      view: [-12, 13, -3, 11], hours: 16,
      region: [[-11, 0], [-8, 2], [-5, 4], [-2, 6], [1, 8], [4, 10], [6, 8.2], [8, 5.5], [10, 2.5], [12, 0]],
      nodes: { S: [-9, 0], F: [-6, 2], R1: [-5, 4], R2: [-2, 6], R3: [1, 8], T: [4, 10], E1: [-3, 2], E2: [0, 3], E3: [3, 4], E4: [6, 5], E5: [4, 6], E6: [1, 7], E7: [3, 8], G1: [9, 3], G2: [-3, 0], G3: [5, 7] },
      up: [['S', 'F'], ['F', 'R1', 1], ['R1', 'R2', 1], ['R2', 'R3', 1], ['R3', 'T', 1], ['F', 'E1'], ['E1', 'E2'], ['E2', 'E3'], ['E3', 'E4'], ['E4', 'E5'], ['E5', 'E6'], ['E6', 'E7'], ['E7', 'T'], ['E6', 'R3']],
      detours: [['E1', 'G2'], ['E4', 'G1'], ['E5', 'G3']],
      start: 'S', goal: 'T', camps: ['S', 'E3', 'R2'],
      hazards: [{ x: [-1, 1], y: [4, 5], name: 'crevasse' }, { x: [5, 7], y: [2, 3], name: 'rockfall zone' }],
      labels: [{ at: [-9.6, 5.6], text: 'Ridge route', sub: '★ harder signs, double points' }, { at: [8.6, 9.6], text: 'Switchback trail', sub: 'more ledges, regular signs' }]
    };
  }
  function trench() {
    var m = mountain(), neg = function (p) { return [p[0] === 0 ? 0 : -p[0], p[1] === 0 ? 0 : -p[1]]; };
    m.id = 'trench'; m.theme = 'sea'; m.name = 'Ocean Trench'; m.blurb = 'Dive from the boat to the deepest point. Quadrants IV and III.';
    m.view = [-13, 12, -11, 3];
    m.region = m.region.map(neg);
    Object.keys(m.nodes).forEach(function (k) { m.nodes[k] = neg(m.nodes[k]); });
    m.nodes.G2 = [2, -1];
    m.hazards = [{ x: [-1, 1], y: [-5, -4], name: 'hot vents' }, { x: [-7, -5], y: [-3, -2], name: 'jellyfish swarm' }];
    m.labels = [{ at: [9.6, -5.4], text: 'Wall route', sub: '★ harder signs, double points' }, { at: [-8.6, -9.2], text: 'Guide line', sub: 'more stops, regular signs' }];
    return m;
  }
  var MAPS = { mountain: mountain, trench: trench };
  var THEME = {
    mountain: { goal: 'the summit', hours: 'Daylight', unit: 'hour', units: 'hours', gem: 'crystal', gems: 'crystals', ledge: 'ledge', ledges: 'ledges', camp: 'camp', who: 'climber',
      landmarks: ['the ranger hut', 'the weather station', 'the old cabin', 'the radio tower', 'the lookout tower', 'the trailhead sign', 'the picnic shelter', 'the snow fence'],
      sky: 'That spot is in the sky, with nothing to stand on.', below: 'That spot is underwater. You are climbing, not diving.',
      cliff: 'That spot is on a sheer cliff face with no ledge to stand on.',
      stormName: 'A storm', stormLose: 'The storm caught you on the open mountain. You waited it out and lost 2 hours.', stormSafe: 'You rode out the storm safe and warm in camp. +10 points.',
      win: 'You reached the summit!', out: 'The sun set before you reached the summit.' },
    sea: { goal: 'the bottom of the trench', hours: 'Air', unit: 'tank', units: 'tanks', gem: 'treasure chest', gems: 'treasure chests', ledge: 'anchor point', ledges: 'anchor points', camp: 'air station', who: 'diver',
      landmarks: ['the shipwreck', 'the sonar buoy', 'the coral arch', 'the research boat', 'the old anchor', 'the lighthouse', 'the kelp forest', 'the sea cave'],
      sky: 'That spot is above the water. Divers stay below sea level.', below: 'That spot is inside solid rock, outside the trench.',
      cliff: 'That spot is in open water with no guide line. The current would sweep you away.',
      stormName: 'A strong current', stormLose: 'The current caught you away from an air station. You held on and used 2 extra tanks.', stormSafe: 'You rode out the current at the air station. +10 points.',
      win: 'You reached the bottom of the trench!', out: 'You ran out of air and had to head back up.' }
  };
  function prep(m) {
    m.upOf = {}; m.downOf = {}; m.detOf = {}; m.parent = {}; m.hard = {};
    Object.keys(m.nodes).forEach(function (k) { m.upOf[k] = []; m.downOf[k] = []; m.detOf[k] = []; });
    m.up.forEach(function (e) { m.upOf[e[0]].push(e[1]); m.downOf[e[1]].push(e[0]); if (e[2]) m.hard[e[0] + '>' + e[1]] = 1; });
    m.detours.forEach(function (e) { m.detOf[e[0]].push(e[1]); m.parent[e[1]] = e[0]; });
    m.dist = {}; m.dist[m.goal] = 0;
    var q = [m.goal];
    while (q.length) { var n = q.shift(); m.downOf[n].forEach(function (d) { if (m.dist[d] == null) { m.dist[d] = m.dist[n] + 1; q.push(d); } }); }
    Object.keys(m.parent).forEach(function (g) { m.dist[g] = m.dist[m.parent[g]] + 1; });
    return m;
  }
  function nodeAt(m, p) { for (var k in m.nodes) if (same(m.nodes[k], p)) return k; return null; }
  function inHaz(m, p) { for (var i = 0; i < m.hazards.length; i++) { var h = m.hazards[i]; if (p[0] >= h.x[0] && p[0] <= h.x[1] && p[1] >= h.y[0] && p[1] <= h.y[1]) return h; } return null; }
  function onEdge(poly, p) {
    for (var i = 0; i < poly.length; i++) { var a = poly[i], b = poly[(i + 1) % poly.length];
      var cr = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      if (Math.abs(cr) < 1e-6 && p[0] >= Math.min(a[0], b[0]) - 1e-6 && p[0] <= Math.max(a[0], b[0]) + 1e-6 && p[1] >= Math.min(a[1], b[1]) - 1e-6 && p[1] <= Math.max(a[1], b[1]) + 1e-6) return true; }
    return false;
  }
  function inside(poly, p) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  /* what kind of spot is p on this map? */
  function spot(m, p) {
    var n = nodeAt(m, p); if (n) return { kind: 'node', node: n };
    var h = inHaz(m, p); if (h) return { kind: 'hazard', haz: h };
    if (inside(m.region, p) || onEdge(m.region, p)) return { kind: 'cliff' };
    return { kind: p[1] > 0 || (m.theme === 'mountain' && p[1] >= 0) ? (m.theme === 'mountain' ? 'sky' : 'sky') : 'below' };
  }

  /* ---------------- styles ---------------- */
  function css() {
    if (document.getElementById('smtcss')) return;
    var s = document.createElement('style'); s.id = 'smtcss';
    s.textContent = [
      '.smt-grid{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(290px,1fr);gap:16px;align-items:start}',
      '@media (max-width:900px){.smt-grid{grid-template-columns:minmax(0,1fr)}}',
      '@media (min-width:901px){.smt-grid>.smt-map{position:sticky;top:8px}}',
      '.smt-map{background:#0d1530;border:1px solid var(--k-line,#333);border-radius:14px;overflow:hidden;position:relative}',
      '.smt-map svg{display:block;width:100%;height:auto}',
      '.smt-me{transition:transform .7s ease}',
      '.smt-stat{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:0 0 12px;font-weight:600}',
      '.smt-stat .smt-sun{letter-spacing:1px}',
      '.smt-bar{flex:1 1 140px;max-width:220px;height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}',
      '.smt-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd166,#ff9f43);border-radius:6px}',
      '.smt-sea .smt-bar i{background:linear-gradient(90deg,#7dd3fc,#38bdf8)}',
      '.smt-signs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 12px}',
      '.smt-sign{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;text-align:center;padding:8px 6px;border-radius:12px;border:2px solid var(--k-line,#444);background:var(--k-surface2,#1d2340);color:inherit;font:inherit;cursor:pointer}',
      '.smt-sign:hover{border-color:var(--k-accent)}',
      '.smt-sign.on{border-color:var(--k-accent);background:var(--k-accent-soft)}',
      '.smt-sign .smt-l{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#10142a}',
      '.smt-sign small{display:block;color:var(--k-mute,#aab);font-weight:600;font-size:.86rem;line-height:1.25}',
      '.smt-q{font-size:1.12rem;font-weight:600;line-height:1.45;margin:6px 0 10px}',
      '.smt-ch{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}',
      '.smt-ch button{font:inherit;font-size:1.15rem;font-weight:700;padding:12px;border-radius:12px;border:2px solid var(--k-line,#444);background:var(--k-surface2,#1d2340);color:inherit;cursor:pointer}',
      '.smt-ch button:hover:not([disabled]){border-color:var(--k-accent)}',
      '.smt-ch button.ok{border-color:var(--k-good);background:var(--k-good-bg)}',
      '.smt-ch button.no{border-color:var(--k-bad);background:var(--k-bad-bg)}',
      '.smt-ch button[disabled]{cursor:default}',
      '.smt-fb{border-radius:12px;padding:10px 12px;margin:0 0 10px;line-height:1.5}',
      '.smt-fb.good{background:var(--k-good-bg);border:1px solid var(--k-good)}',
      '.smt-fb.bad{background:var(--k-bad-bg);border:1px solid var(--k-bad)}',
      '.smt-fb.note{background:rgba(255,209,102,.13);border:1px solid #ffd166}',
      '.smt-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.smt-maps{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin:8px 0 16px}',
      '.smt-mapc{text-align:left;font:inherit;color:inherit;padding:0;border-radius:14px;border:2px solid var(--k-line,#444);background:var(--k-surface2,#1d2340);cursor:pointer;overflow:hidden}',
      '.smt-mapc.on{border-color:var(--k-accent);box-shadow:0 0 0 2px var(--k-accent-soft)}',
      '.smt-mapc span{display:block;padding:10px 12px}',
      '.smt-mapc svg{display:block;width:100%;height:auto}',
      '.smt-types{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 16px}',
      '.smt-types label{display:flex;gap:6px;align-items:center;padding:8px 12px;border-radius:999px;border:1px solid var(--k-line,#444);cursor:pointer}',
      '.smt-how{margin:4px 0 14px;padding-left:20px;line-height:1.6}',
      '.smt-big{font-size:1.25rem;font-weight:700;margin:0 0 6px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- drawing ---------------- */
  var COL = ['#5eead4', '#c4b5fd', '#f9a8d4'];
  function draw(m, st, mini, win) {
    var v = m.view, W = (v[1] - v[0]) * U, H = (v[3] - v[2]) * U, sea = m.theme === 'sea', w = win || v;
    function X(x) { return ((x - v[0]) * U).toFixed(1); }
    function Y(y) { return ((v[3] - y) * U).toFixed(1); }
    function P(p) { return X(p[0]) + ',' + Y(p[1]); }
    var poly = m.region.map(P).join(' '), id = 'smt' + m.id + (mini ? 'm' : '');
    var wx0 = +X(w[0]), wx1 = +X(w[1]), wy0 = +Y(w[3]), wy1 = +Y(w[2]);
    var o = '<svg viewBox="' + wx0 + ' ' + wy0 + ' ' + (wx1 - wx0) + ' ' + (wy1 - wy0) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(mini ? m.name + ' map' : desc(m, st)) + '">';
    o += '<defs><linearGradient id="' + id + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (sea ? '#7fb6e6' : '#2a3f7a') + '"/><stop offset="1" stop-color="' + (sea ? '#cfe7f7' : '#f0a77a') + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7fbf"/><stop offset="1" stop-color="' + (sea ? '#06142e' : '#0c3a66') + '"/></linearGradient>' +
      '<clipPath id="' + id + 'clip"><polygon points="' + poly + '"/></clipPath></defs>';
    // sky and water / rock
    o += '<rect x="0" y="0" width="' + W + '" height="' + Y(0) + '" fill="url(#' + id + 'sky)"/>';
    if (!sea) {
      o += '<circle cx="' + X(-9.8) + '" cy="' + Y(9.6) + '" r="24" fill="#ffd98a" opacity=".85"/>';
      o += '<rect x="0" y="' + Y(0) + '" width="' + W + '" height="' + (H - Y(0)) + '" fill="url(#' + id + 'sea)"/>';
      o += '<polygon points="' + poly + '" fill="#5d7b4c"/>';
      o += '<g clip-path="url(#' + id + 'clip)"><polygon points="' + P([-13, 0]) + ' ' + P([4, 11]) + ' ' + P([13, 0]) + '" fill="#6f6355" opacity=".55"/>' +
        '<rect x="0" y="0" width="' + W + '" height="' + Y(7.6) + '" fill="#f4f7fb"/><rect x="0" y="' + Y(7.6) + '" width="' + W + '" height="10" fill="#dfe7f1"/>';
      [[-10, .3], [-7.5, .4], [-4.6, .5], [-1.5, .4], [2, .5], [5, .4], [8, .3], [10.6, .2]].forEach(function (t) { o += '<polygon points="' + X(t[0] - .35) + ',' + Y(t[1]) + ' ' + X(t[0]) + ',' + Y(t[1] + 1.1) + ' ' + X(t[0] + .35) + ',' + Y(t[1]) + '" fill="#2f5a36"/>'; });
      o += '</g><polygon points="' + poly + '" fill="none" stroke="#2b3a22" stroke-width="2"/>';
    } else {
      o += '<rect x="0" y="' + Y(0) + '" width="' + W + '" height="' + (H - Y(0)) + '" fill="#4d3b30"/>';
      for (var r = 0; r < 14; r++) o += '<path d="M' + (r * 71 % W) + ' ' + (+Y(0) + 30 + (r * 53) % (H - Y(0) - 30)) + ' l40 -8 l30 10" stroke="#6b5444" stroke-width="3" fill="none"/>';
      o += '<polygon points="' + poly + '" fill="url(#' + id + 'sea)" stroke="#2a1d16" stroke-width="3"/>';
      o += '<path d="M0 ' + Y(0) + ' q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#e0f2ff" stroke-width="2" fill="none" opacity=".7"/>';
      o += '<path d="M' + X(8.2) + ' ' + Y(0.05) + ' L' + X(10.2) + ' ' + Y(0.05) + ' L' + X(9.8) + ' ' + Y(-0.5) + ' L' + X(8.6) + ' ' + Y(-0.5) + 'Z" fill="#e8eef5" stroke="#334" stroke-width="2"/><line x1="' + X(9.2) + '" y1="' + Y(0.05) + '" x2="' + X(9.2) + '" y2="' + Y(1.6) + '" stroke="#334" stroke-width="3"/><polygon points="' + X(9.25) + ',' + Y(1.5) + ' ' + X(10.1) + ',' + Y(0.9) + ' ' + X(9.25) + ',' + Y(0.5) + '" fill="#fff"/>';
    }
    // grid
    var g = '';
    for (var x = v[0]; x <= v[1]; x++) g += '<line x1="' + X(x) + '" y1="0" x2="' + X(x) + '" y2="' + H + '"/>';
    for (var y = v[2]; y <= v[3]; y++) g += '<line x1="0" y1="' + Y(y) + '" x2="' + W + '" y2="' + Y(y) + '"/>';
    o += '<g stroke="#ffffff" stroke-opacity=".22" stroke-width="1">' + g + '</g>';
    o += '<line x1="0" y1="' + Y(0) + '" x2="' + W + '" y2="' + Y(0) + '" stroke="#fff" stroke-width="2.5"/><line x1="' + X(0) + '" y1="0" x2="' + X(0) + '" y2="' + H + '" stroke="#fff" stroke-width="2.5"/>';
    if (!mini) {
      var lab = '<g font-size="12" font-weight="700" fill="#fff" stroke="#0b1020" stroke-width="3" paint-order="stroke" font-family="system-ui,sans-serif">';
      var xAx = 0 > w[2] && 0 < w[3], yAx = 0 > w[0] && 0 < w[1];
      var ly = xAx ? +Y(0) + 15 : wy1 - 6, lx = yAx ? +X(0) - 5 : wx0 + 22;
      for (x = Math.ceil(w[0]) + 1; x < w[1]; x++) if (x || !yAx) lab += '<text x="' + X(x) + '" y="' + ly + '" text-anchor="middle">' + f(x) + '</text>';
      for (y = Math.ceil(w[2]) + 1; y < w[3]; y++) if (y || !xAx) lab += '<text x="' + lx + '" y="' + (+Y(y) + 4) + '" text-anchor="end">' + f(y) + '</text>';
      if (xAx && yAx) lab += '<text x="' + (+X(0) - 5) + '" y="' + (+Y(0) + 15) + '" text-anchor="end">0</text>';
      if (xAx) lab += '<text x="' + (wx1 - 8) + '" y="' + (+Y(0) - 7) + '" text-anchor="end" font-size="15" font-style="italic">x</text><text x="' + (wx0 + 10) + '" y="' + (+Y(0) - 7) + '" font-size="12" font-weight="600">sea level (y = 0)</text>';
      if (yAx) lab += '<text x="' + (+X(0) + 8) + '" y="' + (wy0 + 16) + '" font-size="15" font-style="italic">y</text>';
      o += lab + '</g>';
      // quadrant names in the corners of what is showing, so even a sliver says which quadrant it is
      var qd = '<g font-size="13" font-weight="700" fill="#fff" opacity=".7" stroke="#0b1020" stroke-width="3" paint-order="stroke" font-family="system-ui,sans-serif">';
      var qw = function (a, b) { return Math.max(0, Math.min(b, w[1]) - Math.max(a, w[0])); }, qh = function (a, b) { return Math.max(0, Math.min(b, w[3]) - Math.max(a, w[2])); };
      if (qw(0, 99) >= 2 && qh(0, 99) >= 1.5) qd += '<text x="' + (wx1 - 8) + '" y="' + (wy0 + 18) + '" text-anchor="end">Quadrant I</text>';
      if (qw(-99, 0) >= 2 && qh(0, 99) >= 1.5) qd += '<text x="' + (wx0 + 8) + '" y="' + (wy0 + 18) + '">Quadrant II</text>';
      if (qw(-99, 0) >= 2 && qh(-99, 0) >= 1.5) qd += '<text x="' + (wx0 + 8) + '" y="' + (wy1 - 8) + '">Quadrant III</text>';
      if (qw(0, 99) >= 2 && qh(-99, 0) >= 1.5) qd += '<text x="' + (wx1 - 8) + '" y="' + (wy1 - 8) + '" text-anchor="end">Quadrant IV</text>';
      o += qd + '</g>';
    }
    // hazards
    m.hazards.forEach(function (h) {
      var x0 = X(h.x[0] - .45), y0 = Y(h.y[1] + .45), w = (h.x[1] - h.x[0] + .9) * U, hh = (h.y[1] - h.y[0] + .9) * U;
      o += '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + hh + '" rx="10" fill="#e0466e" fill-opacity=".38" stroke="#ff7a9a" stroke-width="2" stroke-dasharray="6 4"/>';
      if (!mini) o += '<text x="' + (+x0 + w / 2) + '" y="' + (+y0 + hh / 2 + 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" stroke="#3a0d1a" stroke-width="3" paint-order="stroke" font-family="system-ui,sans-serif">⚠ ' + esc(h.name) + '</text>';
    });
    // trails
    m.up.forEach(function (e) { var a = m.nodes[e[0]], b = m.nodes[e[1]]; o += '<line x1="' + X(a[0]) + '" y1="' + Y(a[1]) + '" x2="' + X(b[0]) + '" y2="' + Y(b[1]) + '" stroke="' + (e[2] ? '#ffb347' : '#fff3cf') + '" stroke-width="' + (e[2] ? 4 : 3) + '" stroke-dasharray="' + (e[2] ? '2 7' : '8 6') + '" stroke-linecap="round" opacity=".95"/>'; });
    m.detours.forEach(function (e) { var a = m.nodes[e[0]], b = m.nodes[e[1]]; o += '<line x1="' + X(a[0]) + '" y1="' + Y(a[1]) + '" x2="' + X(b[0]) + '" y2="' + Y(b[1]) + '" stroke="#bfe6ff" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/>'; });
    if (!mini && !win) m.labels.forEach(function (l) { o += '<g font-family="system-ui,sans-serif" text-anchor="middle" fill="#fff" stroke="#0b1020" stroke-width="3" paint-order="stroke"><text x="' + X(l.at[0]) + '" y="' + Y(l.at[1]) + '" font-size="14" font-weight="800">' + esc(l.text) + '</text><text x="' + X(l.at[0]) + '" y="' + (+Y(l.at[1]) + 15) + '" font-size="11.5" font-weight="600">' + esc(l.sub) + '</text></g>'; });
    // ledges, camps, goal, gems
    Object.keys(m.nodes).forEach(function (k) {
      var p = m.nodes[k], cx = +X(p[0]), cy = +Y(p[1]);
      if (m.parent[k]) {
        if (st && st.coll[k]) { o += '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#fff" opacity=".5"/>'; return; }
        o += sea ? '<g transform="translate(' + cx + ',' + cy + ')"><rect x="-10" y="-8" width="20" height="14" rx="3" fill="#c98a2b" stroke="#5a3a0d" stroke-width="2"/><rect x="-10" y="-8" width="20" height="5" fill="#e8b04a" stroke="#5a3a0d" stroke-width="2"/><circle r="2" cy="0" fill="#ffe08a"/></g>'
          : '<polygon points="' + cx + ',' + (cy - 12) + ' ' + (cx + 8) + ',' + cy + ' ' + cx + ',' + (cy + 10) + ' ' + (cx - 8) + ',' + cy + '" fill="#c4a2ff" stroke="#4b2a8c" stroke-width="2"/>';
        return;
      }
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="5.5" fill="#fff" stroke="#1b2235" stroke-width="2"/>';
      if (m.camps.indexOf(k) >= 0 && k !== m.start) o += sea ? '<g transform="translate(' + (cx + 6) + ',' + (cy - 20) + ')"><rect width="12" height="16" rx="5" fill="#ffd166" stroke="#5a3a0d" stroke-width="1.5"/><rect x="3" y="-4" width="6" height="5" fill="#8a96a8"/></g>'
        : '<polygon points="' + (cx + 4) + ',' + (cy - 2) + ' ' + (cx + 14) + ',' + (cy - 20) + ' ' + (cx + 24) + ',' + (cy - 2) + '" fill="#ff8c42" stroke="#5a2a0d" stroke-width="1.5"/>';
      if (k === m.goal) o += sea ? '<g transform="translate(' + cx + ',' + cy + ')"><circle r="13" fill="none" stroke="#ffd166" stroke-width="3"/><text y="-18" text-anchor="middle" font-size="18">⚓</text></g>'
        : '<g transform="translate(' + cx + ',' + cy + ')"><line x1="0" y1="0" x2="0" y2="-30" stroke="#222" stroke-width="3"/><polygon points="0,-30 20,-24 0,-18" fill="#e0466e"/></g>';
    });
    if (!mini && st) o += dyn(m, st, X, Y);
    return o + '</svg>';
  }
  function dyn(m, st, X, Y) {
    var o = '', me = m.nodes[st.node], sea = m.theme === 'sea';
    (st.offers || []).forEach(function (q, i) {
      if (!q.solved) return;
      o += '<line x1="' + X(me[0]) + '" y1="' + Y(me[1]) + '" x2="' + X(q.T[0]) + '" y2="' + Y(q.T[1]) + '" stroke="' + COL[i] + '" stroke-width="2.5" stroke-dasharray="5 5"/>' +
        '<g font-family="system-ui,sans-serif"><circle cx="' + X(q.T[0]) + '" cy="' + Y(q.T[1]) + '" r="12" fill="' + COL[i] + '" stroke="#10142a" stroke-width="2.5"/><text x="' + X(q.T[0]) + '" y="' + (+Y(q.T[1]) + 5) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#10142a">' + 'ABC'.charAt(i) + '</text>' +
        '<text x="' + (+X(q.T[0]) + 16) + '" y="' + (+Y(q.T[1]) - 10) + '" font-size="13" font-weight="800" fill="#fff" stroke="#0b1020" stroke-width="3" paint-order="stroke">' + pt(q.T) + '</text></g>';
    });
    var body = sea ? '<ellipse cx="0" cy="-12" rx="7" ry="11" fill="#2bb3c0" stroke="#0b1020" stroke-width="2"/><circle cx="0" cy="-27" r="7.5" fill="#ffd166" stroke="#0b1020" stroke-width="2"/><rect x="-5" y="-30" width="10" height="5" rx="2" fill="#bde8ff" stroke="#0b1020" stroke-width="1.5"/><circle cx="10" cy="-38" r="3" fill="none" stroke="#e0f2ff" stroke-width="1.5"/><circle cx="14" cy="-46" r="2" fill="none" stroke="#e0f2ff" stroke-width="1.5"/>'
      : '<path d="M-7 0 L-5 -14 L5 -14 L7 0 Z" fill="#ff7a45" stroke="#0b1020" stroke-width="2"/><circle cx="0" cy="-21" r="7.5" fill="#ffd9b0" stroke="#0b1020" stroke-width="2"/><path d="M-8 -24 Q0 -34 8 -24 Z" fill="#e0466e" stroke="#0b1020" stroke-width="1.5"/><rect x="5" y="-14" width="6" height="10" rx="2" fill="#5b6cff" stroke="#0b1020" stroke-width="1.5"/>';
    o += '<g class="smt-me" style="transform:translate(' + X(me[0]) + 'px,' + Y(me[1]) + 'px)">' + body + '</g>';
    return o;
  }
  function desc(m, st) {
    if (!st) return m.name;
    var t = THEME[m.theme];
    return m.name + ' on a coordinate plane. You are at ' + pt(m.nodes[st.node]) + '. ' + t.goal.charAt(0).toUpperCase() + t.goal.slice(1) + ' is at ' + pt(m.nodes[m.goal]) + ', ' + m.dist[st.node] + ' ' + t.ledges + ' away. Hazards: ' + m.hazards.map(function (h) { return h.name + ' from x = ' + f(h.x[0]) + ' to ' + f(h.x[1]) + ', y = ' + f(h.y[0]) + ' to ' + f(h.y[1]); }).join('; ') + '.';
  }

  /* ---------------- game ---------------- */
  function mount(el, cfg) {
    css();
    var pack = cfg.pack, KEY = cfg.key || 'aslcool-summit-v1', store = {};
    try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
    store.best = store.best || {};
    if (!store.types) store.types = pack.types.map(function (t) { return t.id; });
    function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
    var M = null, st = null, sel = 'mountain';

    function startScreen() {
      var g = store.game, h = '<p class="lead">Every turn, three signs offer you a move. Solve a sign to find the coordinate it leads to, then decide: is that a good place to go?</p>' +
        '<ul class="smt-how"><li><b>Good moves</b> take you one ' + 'ledge closer to the goal. Some signs are <b>shortcuts</b> that skip a ledge.</li><li><b>Watch out</b> for spots in the sky, on a sheer cliff, or in a hazard. Going there wastes time or slides you back to camp.</li>' +
        '<li><b>Detours</b> lead to crystals or treasure for bonus points, but they cost time. The <b>ridge route</b> has harder ★ signs worth double.</li><li>Time runs out, and storms come. Reach a camp before a storm hits.</li></ul>';
      if (g && !g.done && MAPS[g.map]) h += '<div class="smt-fb note"><b>You have a game in progress</b> on the ' + esc(prep(MAPS[g.map]()).name) + ' map (' + g.pts + ' points). <span class="smt-row" style="margin-top:8px"><button class="k-btn k-primary" type="button" data-a="resume">Continue my climb</button></span></div>';
      h += '<h3 class="sec">Choose a map</h3><div class="smt-maps">' + Object.keys(MAPS).map(function (k) { var m = prep(MAPS[k]()); return '<button type="button" class="smt-mapc' + (k === sel ? ' on' : '') + '" data-map="' + k + '" aria-pressed="' + (k === sel) + '">' + draw(m, null, true) + '<span><b>' + esc(m.name) + '</b><br><small>' + esc(m.blurb) + (store.best[k] != null ? ' Best: ' + store.best[k] + ' points.' : '') + '</small></span></button>'; }).join('') + '</div>';
      h += '<h3 class="sec">Kinds of problems on the signs</h3><div class="smt-types">' + pack.types.map(function (t) { return '<label><input type="checkbox" data-type="' + t.id + '"' + (store.types.indexOf(t.id) >= 0 ? ' checked' : '') + '> ' + esc(t.name) + ' <small>(' + t.lesson + ')</small></label>'; }).join('') + '</div>';
      h += '<p class="smt-err" role="alert" style="color:var(--k-bad-ink)"></p><div class="smt-row"><button class="k-btn k-primary" type="button" data-a="start">' + (g && !g.done ? 'Start a new game' : 'Start') + '</button></div>';
      el.innerHTML = h;
    }
    function newGame() {
      M = prep(MAPS[sel]());
      st = { map: sel, node: M.start, hours: M.hours, pts: 0, coll: {}, lastCamp: M.start, offers: [], sel: -1, msg: null, turn: 0, stormIn: 0, stats: { right: 0, total: 0, good: 0, bad: 0 }, done: null, log: [] };
      offers(); store.game = st; save(); render(); top();
    }
    function resume() { st = store.game; sel = st.map; M = prep(MAPS[st.map]()); render(); top(); }
    function top() { var r = el.getBoundingClientRect(); if ((r.top < 0 || r.top > 140) && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); }

    function offers() {
      var C = st.node, P = M.nodes[C], good = [], bad = [], used = {}, t = THEME[M.theme];
      used[P.join()] = 1;
      function add(list, T, o) { if (used[T.join()]) return false; used[T.join()] = 1; o.T = T; list.push(o); return true; }
      var ups = shuffle(M.upOf[C].slice());
      if (M.parent[C]) add(good, M.nodes[M.parent[C]], { kind: 'return' });
      if (ups.length) add(good, M.nodes[ups[0]], { kind: 'up', hard: !!M.hard[C + '>' + ups[0]] });
      var extra = [];
      ups.slice(1).forEach(function (u) { extra.push({ T: M.nodes[u], kind: 'up', hard: !!M.hard[C + '>' + u] }); });
      M.detOf[C].forEach(function (g) { if (!st.coll[g]) extra.push({ T: M.nodes[g], kind: 'detour' }); });
      ups.forEach(function (u) { M.upOf[u].forEach(function (w) { if (Math.random() < 0.2) extra.push({ T: M.nodes[w], kind: 'short', hard: true }); }); });
      shuffle(extra);
      if (extra.length && (Math.random() < 0.75 || !good.length)) add(good, extra[0].T, extra[0]);
      if (!good.length && extra[1]) add(good, extra[1].T, extra[1]);
      // traps near you
      var pool = { sky: [], cliff: [], haz: [], down: [], far: [] };
      for (var dx = -4; dx <= 4; dx++) for (var dy = -3; dy <= 4; dy++) {
        var p = [P[0] + dx, P[1] + dy];
        if ((!dx && !dy) || p[0] <= M.view[0] || p[0] >= M.view[1] || p[1] <= M.view[2] || p[1] >= M.view[3] || p[1] === 0) continue;
        var s = spot(M, p);
        if (s.kind === 'node') { if (M.downOf[C].indexOf(s.node) >= 0) pool.down.push(p); else if (M.upOf[C].indexOf(s.node) < 0 && M.detOf[C].indexOf(s.node) < 0 && s.node !== M.parent[C] && !M.upOf[C].some(function (u) { return M.upOf[u].indexOf(s.node) >= 0; })) pool.far.push(p); }
        else if (s.kind === 'hazard') pool.haz.push(p);
        else if (s.kind === 'cliff') { if (!onEdge(M.region, p)) pool.cliff.push(p); }
        else if (!onEdge(M.region, p)) pool.sky.push(p);
      }
      M.hazards.forEach(function (h) { for (var x = h.x[0]; x <= h.x[1]; x++) for (var y = h.y[0]; y <= h.y[1]; y++) if (Math.abs(x - P[0]) <= 6 && Math.abs(y - P[1]) <= 6) pool.haz.push([x, y]); });
      var cats = shuffle(['sky', 'cliff', 'haz', 'down', 'far', 'sky', 'cliff', 'haz']);
      var need = 3 - good.length, hardish = good.some(function (g) { return g.hard; });
      for (var i = 0; i < cats.length && bad.length < need; i++) { var L = pool[cats[i]]; if (L.length) add(bad, pick(L), { kind: 'trap', trap: cats[i], hard: hardish && Math.random() < 0.6 }); }
      while (good.length + bad.length < 3) { var any = [].concat(pool.sky, pool.cliff, pool.haz); if (!any.length) break; add(bad, pick(any), { kind: 'trap', trap: 'sky', hard: false }); }
      var lm = shuffle(t.landmarks.slice());
      st.offers = shuffle(good.concat(bad)).map(function (o, j) {
        o.q = pack.make(P, o.T, { types: store.types, hard: !!o.hard, landmark: lm[j] });
        o.solved = false; o.right = null; o.pick = -1; return o;
      });
      st.sel = -1;
    }

    function answer(i, k) {
      var o = st.offers[i]; if (o.solved) return;
      o.solved = true; o.pick = k; o.right = !!o.q.choices[k].ok;
      st.stats.total++; if (o.right) { st.stats.right++; st.pts += o.hard ? 20 : 10; }
      save(); render();
    }
    function tick() {
      st.hours = Math.max(0, st.hours - 1); st.turn++;
      var t = THEME[M.theme], note = '';
      if (st.stormIn > 0) {
        st.stormIn--;
        if (!st.stormIn) { if (M.camps.indexOf(st.node) >= 0) { st.pts += 10; note = t.stormSafe; } else { st.hours = Math.max(0, st.hours - 2); note = t.stormLose; } }
        else note = t.stormName + ' hits in 1 ' + t.unit + '! Get to a ' + t.camp + ' now.';
      } else if (st.turn % 5 === 0 && st.hours > 3 && st.node !== M.goal) { st.stormIn = 2; note = t.stormName + ' is coming in 2 ' + t.units + '. Get to a ' + t.camp + ' (' + (M.theme === 'sea' ? 'yellow tank' : 'orange tent') + ') or lose 2 ' + t.units + '.'; }
      return note;
    }
    function go(i) {
      var o = st.offers[i], C = st.node, T = o.T, s = spot(M, T), t = THEME[M.theme], ok = false, txt = '';
      var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
      if (s.kind === 'node') {
        var n = s.node;
        if (M.upOf[C].indexOf(n) >= 0) { ok = true; st.node = n; st.pts += 5; txt = 'Good move! ' + pt(T) + ' is the next ' + t.ledge + ' toward ' + t.goal + '.' + (M.hard[C + '>' + n] ? ' You are on the ★ harder route: double points for its signs.' : ''); }
        else if (M.upOf[C].some(function (u) { return M.upOf[u].indexOf(n) >= 0; })) { ok = true; st.node = n; st.pts += 10; txt = 'Shortcut! ' + pt(T) + ' skips a ' + t.ledge + '. +10 points.'; }
        else if (M.detOf[C].indexOf(n) >= 0) { ok = true; st.node = n; if (!st.coll[n]) { st.coll[n] = 1; st.pts += 25; txt = 'Detour! You found a ' + t.gem + ' at ' + pt(T) + '. +25 points. Head back to the trail next.'; } else txt = 'You already collected this ' + t.gem + '.'; }
        else if (M.parent[C] === n) { ok = true; st.node = n; txt = 'Back on the trail at ' + pt(T) + '.'; }
        else if (M.downOf[C].indexOf(n) >= 0) { st.node = n; txt = pt(T) + ' is a ' + t.ledge + ', but it is a step BACK, farther from ' + t.goal + '. You lost ground.'; }
        else txt = pt(T) + ' is a ' + t.ledge + ', but it is too far away to reach in one move. You stayed put.';
      } else if (s.kind === 'hazard') { st.node = st.lastCamp; txt = pt(T) + ' is in the ' + s.haz.name + '! You slid back to the ' + t.camp + ' at ' + pt(M.nodes[st.lastCamp]) + '.'; }
      else if (s.kind === 'cliff') txt = pt(T) + ': ' + t.cliff + ' You stayed put.';
      else txt = pt(T) + ': ' + (s.kind === 'sky' ? t.sky : t.below) + ' You stayed put.';
      if (ok) st.stats.good++; else st.stats.bad++;
      if (M.camps.indexOf(st.node) >= 0) st.lastCamp = st.node;
      st.log.push({ T: T, ok: ok });
      var note = tick();
      st.msg = { ok: ok, text: txt, note: note };
      end() || offers();
      save(); render();
    }
    function wait() {
      var t = THEME[M.theme], note = tick();
      st.msg = { ok: null, text: 'You waited for new signs. That used 1 ' + t.unit + '.', note: note };
      end() || offers(); save(); render();
    }
    function end() {
      if (st.node === M.goal) { st.done = 'win'; st.bonus = 50 + 5 * st.hours; st.pts += st.bonus; }
      else if (st.hours <= 0) st.done = 'out';
      if (st.done) { st.offers = []; if (store.best[st.map] == null || st.pts > store.best[st.map]) { store.best[st.map] = st.pts; st.newBest = true; } return true; }
      return false;
    }

    function render() {
      var t = THEME[M.theme], h = '';
      if (st.done) return endScreen();
      var sun = '';
      h += '<div class="smt-stat ' + (M.theme === 'sea' ? 'smt-sea' : '') + '"><span>' + (M.theme === 'sea' ? '🫧' : '☀️') + ' ' + t.hours + ': ' + st.hours + ' ' + (st.hours === 1 ? t.unit : t.units) + ' left</span><span class="smt-bar" aria-hidden="true"><i style="width:' + Math.round(100 * st.hours / M.hours) + '%"></i></span>' +
        '<span>⭐ ' + st.pts + ' points</span><span>' + (M.theme === 'sea' ? '🧰' : '💎') + ' ' + Object.keys(st.coll).length + ' of ' + M.detours.length + ' ' + t.gems + '</span><span>🧗 ' + M.dist[st.node] + ' ' + (M.dist[st.node] === 1 ? t.ledge : t.ledges) + ' to go</span></div>';
      h += '<div class="smt-grid"><div class="smt-map">' + draw(M, st, false, phoneWin()) + '</div><div class="smt-side">';
      h += '<div role="status" aria-live="polite">';
      if (st.msg) h += '<div class="smt-fb ' + (st.msg.ok === true ? 'good' : st.msg.ok === false ? 'bad' : 'note') + '">' + esc(st.msg.text) + '</div>';
      if (st.msg && st.msg.note) h += '<div class="smt-fb note">' + (/\+10/.test(st.msg.note) ? '⛺ ' : '⛈️ ') + esc(st.msg.note) + '</div>';
      else if (st.stormIn) h += '<div class="smt-fb note">⛈️ ' + esc(t.stormName) + ' hits in ' + st.stormIn + ' ' + (st.stormIn === 1 ? t.unit : t.units) + '.</div>';
      h += '</div>';
      h += '<p style="margin:0 0 8px;font-weight:700">You are at ' + pt(M.nodes[st.node]) + '. Pick a sign to solve.' + (st.offers.some(function (o) { return o.hard; }) ? ' ★ signs are harder and worth double.' : '') + '</p><div class="smt-signs">';
      st.offers.forEach(function (o, i) {
        h += '<button type="button" class="smt-sign' + (st.sel === i ? ' on' : '') + '" data-sign="' + i + '" aria-pressed="' + (st.sel === i) + '"><span class="smt-l" style="background:' + COL[i] + '">' + 'ABC'.charAt(i) + '</span><span><b>Sign ' + 'ABC'.charAt(i) + (o.hard ? ' ★' : '') + '</b><small>' + (o.solved ? 'Leads to ' + pt(o.T) : o.hard ? 'Harder, double points' : 'Not solved yet') + '</small></span></button>';
      });
      h += '</div>';
      if (st.sel >= 0) {
        var o = st.offers[st.sel], q = o.q, L = 'ABC'.charAt(st.sel);
        h += '<div class="card" style="margin:0 0 10px"><div class="smt-row" style="justify-content:space-between"><div class="label" style="margin:0">Sign ' + L + (o.hard ? ' ★ harder' : '') + '</div>' +
          '<button class="k-spk" type="button" data-say="' + esc(q.text.replace(/−/g, 'negative ')) + '" aria-label="Read the sign aloud">🔊 <span>Read Aloud</span></button></div><p class="smt-q">' + esc(q.text) + '</p><p style="margin:0 0 6px;font-weight:600">Which point does it lead to?</p><div class="smt-ch" role="group" aria-label="Choose the point">' + q.choices.map(function (c, k) {
            var cls = o.solved ? (c.ok ? ' class="ok"' : k === o.pick ? ' class="no"' : '') : '';
            return '<button type="button" data-ch="' + k + '"' + cls + (o.solved ? ' disabled' : '') + '>' + pt(c.p) + '</button>';
          }).join('') + '</div>';
        if (o.solved) {
          h += '<div class="smt-fb ' + (o.right ? 'good' : 'bad') + '">' + (o.right ? '<b>Right! +' + (o.hard ? 20 : 10) + ' points.</b> ' : '<b>Not quite.</b> ' + esc(q.choices[o.pick].why) + ' ') + esc(q.why) + '</div>' +
            '<p style="margin:0 0 8px">Sign ' + L + ' leads to <b>' + pt(o.T) + '</b> (look for ' + L + ' on the map). Is that a good place to go?</p>' +
            '<div class="smt-row"><button class="k-btn k-primary" type="button" data-go="' + st.sel + '">Go to ' + pt(o.T) + '</button><button class="k-btn k-secondary" type="button" data-a="close">Check another sign</button></div>';
        }
        h += '</div>';
      }
      h += '<div class="smt-row" style="margin-top:6px"><button class="k-btn k-tertiary" type="button" data-a="wait">None of these: new signs (1 ' + t.unit + ')</button><button class="k-btn k-tertiary" type="button" data-a="menu">Maps and settings</button></div>';
      h += '</div></div>';
      el.innerHTML = h;
      if (st.sel >= 0) {
        var b = el.querySelector(st.offers[st.sel].solved ? '[data-go]' : '[data-ch]'), card = el.querySelector('.smt-side .card');
        if (card && card.scrollIntoView) (st.offers[st.sel].solved ? b.parentNode : card).scrollIntoView({ block: 'nearest' });
        if (b && cfg.focus !== false) b.focus({ preventScroll: true });
      }
    }
    function phoneWin() {
      if ((el.clientWidth || 999) >= 640) return null;
      var p = M.nodes[st.node], v = M.view, W2 = 12, H2 = 10;
      var x0 = Math.round(p[0] - W2 / 2), y0 = Math.round(p[1] - H2 / 2 + 1);
      if (x0 > -2 && x0 <= 0) x0 = -2; if (x0 + W2 >= 0 && x0 + W2 < 2) x0 = 2 - W2;   // an axis right at the edge is confusing: show a sliver past it
      if (y0 > -2 && y0 <= 0) y0 = -2; if (y0 + H2 >= 0 && y0 + H2 < 2) y0 = 2 - H2;
      x0 = Math.max(v[0], Math.min(v[1] - W2, x0)); y0 = Math.max(v[2], Math.min(v[3] - H2, y0));
      return [x0, x0 + W2, y0, y0 + H2];
    }
    function endScreen() {
      var t = THEME[M.theme], s = st.stats, acc = s.total ? Math.round(100 * s.right / s.total) : 0, g = Object.keys(st.coll).length;
      var stars = (st.done === 'win' ? 1 : 0) + (acc >= 80 ? 1 : 0) + (g >= 2 ? 1 : 0);
      var h = '<div class="card"><p class="smt-big">' + (st.done === 'win' ? (M.theme === 'sea' ? '⚓ ' : '🏔️ ') : (M.theme === 'sea' ? '🫧 ' : '🌙 ')) + esc(st.done === 'win' ? t.win : t.out) + '</p>' +
        (st.done === 'out' ? '<p>You ended at ' + pt(M.nodes[st.node]) + ', ' + M.dist[st.node] + ' ' + t.ledges + ' from ' + t.goal + '.</p>' : '') +
        '<p style="font-size:1.6rem;margin:6px 0" aria-label="' + stars + ' of 3 stars">' + '★★★'.slice(0, stars) + '<span style="opacity:.3">' + '★★★'.slice(stars) + '</span></p>' +
        '<ul class="smt-how"><li><b>' + st.pts + ' points</b>' + (st.newBest ? ' (your best on this map!)' : '') + '</li><li>Signs solved right: ' + s.right + ' of ' + s.total + ' (' + acc + '%)</li><li>Good moves: ' + s.good + ' · Wasted moves: ' + s.bad + '</li><li>' + cap(t.gems) + ': ' + g + ' of ' + M.detours.length + '</li>' + (st.bonus ? '<li>Finish bonus: ' + st.bonus + ' (50 + 5 for each ' + t.unit + ' left)</li>' : '') + '</ul>' +
        '<p class="mute">Stars: one for reaching the goal, one for 80% of signs right, one for 2 or more ' + t.gems + '.</p>' +
        '<div class="smt-row"><button class="k-btn k-primary" type="button" data-a="again">Play this map again</button><button class="k-btn k-secondary" type="button" data-a="other">Try the ' + (st.map === 'mountain' ? 'Ocean Trench' : 'Mountain Summit') + '</button><button class="k-btn k-tertiary" type="button" data-a="menu">Maps and settings</button></div></div>' +
        '<div class="smt-map" style="margin-top:12px">' + draw(M, st) + '</div>';
      el.innerHTML = h;
      store.game = null; save();
    }
    function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }

    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      if (b.hasAttribute('data-map')) { sel = b.getAttribute('data-map'); startScreen(); return; }
      if (b.hasAttribute('data-sign')) { st.sel = +b.getAttribute('data-sign'); save(); render(); return; }
      if (b.hasAttribute('data-ch')) { answer(st.sel, +b.getAttribute('data-ch')); return; }
      if (b.hasAttribute('data-go')) { go(+b.getAttribute('data-go')); top(); return; }
      var a = b.getAttribute('data-a');
      if (a === 'start') {
        var ty = [].map.call(el.querySelectorAll('[data-type]:checked'), function (c) { return c.getAttribute('data-type'); });
        if (!ty.length) { el.querySelector('.smt-err').textContent = 'Pick at least one kind of problem first.'; return; }
        store.types = ty; save(); newGame();
      }
      else if (a === 'resume') resume();
      else if (a === 'close') { st.sel = -1; save(); render(); }
      else if (a === 'wait') wait();
      else if (a === 'menu') { if (st && !st.done) store.game = st; save(); startScreen(); }
      else if (a === 'again') newGame();
      else if (a === 'other') { sel = st.map === 'mountain' ? 'trench' : 'mountain'; newGame(); }
    });
    el.addEventListener('change', function (e) { if (e.target.hasAttribute('data-type')) { var er = el.querySelector('.smt-err'); if (er) er.textContent = ''; } });
    if (store.game && !store.game.done && MAPS[store.game.map] && cfg.resume) resume(); else startScreen();
    return { _st: function () { return st; }, _map: function () { return M; } };
  }
  window.SUMMIT = { mount: mount, maps: MAPS, prep: prep, spot: spot, nodeAt: nodeAt, inside: inside, onEdge: onEdge };
})();
