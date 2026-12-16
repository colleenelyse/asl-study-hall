/* Biology Study Lab: Animated Processes (Units 2 to 3). Everything is drawn in code (SVG), no image files.
   A small keyframe engine: each process is a list of stages; every shape has a state at each stage and the pictures glide between them.
   Controls: Play/Pause, Back/Next stage, a slider, stage buttons, speed. Untimed. Plain-words description for every stage. */
(function () {
  'use strict';
  var PINK = '#ff8fb1', BLUE = '#7fb7ff', COLB = { A: '#3ecf8e', T: '#f2668b', C: '#4ab0f5', G: '#f5c537', U: '#f5923a' };
  var CELLF = '#3a3f63', CELLS = '#8d96c4', NUCF = '#4b4f7d';

  /* ---------- engine ---------- */
  function build(P) {
    // forward-fill every entity's state through the stages
    var K = P.stages.length, ST = {};
    P.ents.forEach(function (e) {
      var cur = {}, k, p;
      for (p in e.init) cur[p] = e.init[p];
      ST[e.id] = [];
      for (k = 0; k < K; k++) {
        var o = P.stages[k].s && P.stages[k].s[e.id];
        if (o) for (p in o) cur[p] = o[p];
        ST[e.id].push(JSON.parse(JSON.stringify(cur)));
      }
    });
    P.K = K; P.ST = ST; return P;
  }
  function ease(f) { return f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; }
  function at(P, id, u) {
    var arr = P.ST[id], i = Math.min(P.K - 2, Math.max(0, Math.floor(u))), f = ease(Math.min(1, Math.max(0, u - i))), a = arr[i], b = arr[i + 1], r = {}, p;
    if (u >= P.K - 1) { f = 1; i = P.K - 2; a = arr[i]; b = arr[i + 1]; }
    for (p in a) r[p] = (typeof a[p] === 'number' && typeof b[p] === 'number') ? a[p] + (b[p] - a[p]) * f : (f < 0.5 ? a[p] : b[p]);
    return r;
  }
  function n(x) { return Math.round(x * 10) / 10; }
  function chrPath(s, L) {
    var pts = [], k, y, x, h = L / 2;
    for (k = 0; k <= 8; k++) { y = -h + L * k / 8; x = -s.b * 0.9 * Math.abs(y) + (s.wig || 0) * 3 * Math.sin(y * 0.7); pts.push([x, y]); }
    return pts;
  }
  function poly(pts, col, sw, op) { return '<polyline points="' + pts.map(function (p) { return n(p[0]) + ',' + n(p[1]); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + op + '"/>'; }
  function frame(P, u) {
    var S = {}, out = '', cells = [], ids = P.ents;
    ids.forEach(function (e) { S[e.id] = at(P, e.id, u); });
    var order = ['cell', 'nuc', 'link', 'chr', 'bead', 'dot', 'text'];
    ids.filter(function (e) { return e.type === 'cell'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<ellipse cx="' + n(s.cx) + '" cy="' + n(s.cy) + '" rx="' + n(s.rx) + '" ry="' + n(s.ry) + '" fill="none" stroke="' + CELLS + '" stroke-width="4" opacity="' + n(s.op) + '"/>'; });
    ids.filter(function (e) { return e.type === 'cell'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<ellipse cx="' + n(s.cx) + '" cy="' + n(s.cy) + '" rx="' + n(s.rx) + '" ry="' + n(s.ry) + '" fill="' + CELLF + '" opacity="' + n(s.op) + '"/>'; });
    ids.filter(function (e) { return e.type === 'nuc'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<ellipse cx="' + n(s.cx) + '" cy="' + n(s.cy) + '" rx="' + n(s.rx) + '" ry="' + n(s.ry) + '" fill="' + NUCF + '" stroke="#b9c0e8" stroke-width="1.5" stroke-dasharray="' + (s.op < 0.9 ? '4 3' : '0') + '" opacity="' + n(s.op) + '"/>'; });
    ids.filter(function (e) { return e.type === 'arc'; }).forEach(function (e) {
      var s = S[e.id], p = function (a, r) { return [e.cx + r * Math.sin(a * Math.PI / 180), e.cy - r * Math.cos(a * Math.PI / 180)]; }, A = p(e.a0, e.r), B = p(e.a1, e.r), m = p((e.a0 + e.a1) / 2, e.r + 22);
      out += '<path d="M' + n(A[0]) + ' ' + n(A[1]) + ' A' + e.r + ' ' + e.r + ' 0 ' + ((e.a1 - e.a0) > 180 ? 1 : 0) + ' 1 ' + n(B[0]) + ' ' + n(B[1]) + '" fill="none" stroke="' + e.col + '" stroke-width="16" opacity="' + n(s.op) + '"/><text x="' + n(m[0]) + '" y="' + n(m[1] + 4) + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + e.col + '">' + e.lab + '</text>';
    });
    ids.filter(function (e) { return e.type === 'ribo'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<ellipse cx="' + n(s.x) + '" cy="190" rx="80" ry="48" fill="#c9a7ff" fill-opacity="0.28" stroke="#c9a7ff" stroke-width="2" opacity="' + n(s.op) + '"/><text x="' + n(s.x) + '" y="231" text-anchor="middle" font-size="10" fill="#e6d6ff" opacity="' + n(s.op) + '">ribosome</text>'; });
    ids.filter(function (e) { return e.type === 'link'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) { var a = S[e.a], b = S[e.b]; out += '<line x1="' + n(a.x) + '" y1="' + n(a.y) + '" x2="' + n(b.x) + '" y2="' + n(b.y) + '" stroke="' + (e.col || '#b9c0e8') + '" stroke-width="' + (e.sw || 1.2) + '" opacity="' + n(s.op * (e.mx || 0.6)) + '"/>'; } });
    ids.filter(function (e) { return e.type === 'rect'; }).forEach(function (e) {
      var s = S[e.id]; if (s.op < 0.01) return; var h = s.hl || 0, a = e.base, b = e.hi || e.base, c = [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * h); });
      out += '<g opacity="' + n(s.op) + '"><rect x="' + n(s.x) + '" y="' + n(s.y) + '" width="' + n(s.w) + '" height="' + n(s.h) + '" rx="' + (e.rx == null ? 8 : e.rx) + '" fill="rgb(' + c.join(',') + ')" stroke="' + (e.line || '#8d96c4') + '" stroke-width="' + (e.lw == null ? 2 : e.lw) + '"/>' + (e.lab ? '<text x="' + n(s.x + s.w / 2) + '" y="' + n(e.top ? s.y + 15 : s.y + s.h / 2 + 4) + '" text-anchor="middle" font-size="' + (e.fs || 11) + '" font-weight="700" fill="#f2f6ff">' + e.lab + '</text>' : '') + '</g>';
    });
    ids.filter(function (e) { return e.type === 'pdot'; }).forEach(function (e) {
      var s = S[e.id], pos = ((s.pos - e.lag) % 1 + 1) % 1, d = pos * e.total, i = 0;
      while (i < e.cum.length - 2 && e.cum[i + 1] < d) i++;
      var f = (d - e.cum[i]) / Math.max(0.0001, e.cum[i + 1] - e.cum[i]), a = e.pts[i], b = e.pts[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, m = s.mix || 0;
      var col = 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(e.c0[k] + (e.c1[k] - e.c0[k]) * m); }).join(',') + ')';
      out += '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="7" fill="' + col + '" stroke="#12142a" stroke-width="1.5"/>';
    });
    ids.filter(function (e) { return e.type === 'chr'; }).forEach(function (e) {
      var s = S[e.id]; if (s.op < 0.01) return;
      var pts = chrPath(s, e.L), c = s.cut == null ? 1 : s.cut, k1 = [], k2 = [], i, t;
      if (c >= 0.999) { k1 = pts; } else { for (i = 0; i < pts.length; i++) { t = i / 8; if (t <= c) k1.push(pts[i]); if (t >= c) k2.push(pts[i]); } }
      out += '<g transform="translate(' + n(s.x) + ' ' + n(s.y) + ') rotate(' + n(s.rot) + ')">' + poly(k1, e.col, s.sw, s.op) + (k2.length ? poly(k2, e.col2, s.sw, s.op) : '') + '<circle r="' + n(Math.max(1.5, s.sw * 0.55)) + '" fill="#fff" opacity="' + n(s.op * 0.85) + '"/></g>';
    });
    ids.filter(function (e) { return e.type === 'bead'; }).forEach(function (e) {
      var s = S[e.id]; if (s.op < 0.01) return;
      out += '<g opacity="' + n(s.op) + '"><circle cx="' + n(s.x) + '" cy="' + n(s.y) + '" r="' + (e.r || 11) + '" fill="' + COLB[e.ch] + '" stroke="' + (s.ring > 0.5 ? '#fff' : '#12142a') + '" stroke-width="' + (s.ring > 0.5 ? 3 : 1.5) + '"/><text x="' + n(s.x) + '" y="' + n(s.y + ((e.r || 11) > 9 ? 4.5 : 3.5)) + '" text-anchor="middle" font-size="' + ((e.r || 11) > 9 ? 13 : 10) + '" font-weight="800" fill="#12142a">' + e.ch + '</text></g>';
    });
    ids.filter(function (e) { return e.type === 'trna'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<g opacity="' + n(s.op) + '"><line x1="' + n(s.x) + '" y1="' + n(s.y - 11) + '" x2="' + n(s.x) + '" y2="' + n(s.y - 18) + '" stroke="#7fe0d0" stroke-width="3"/><rect x="' + n(s.x - 18) + '" y="' + n(s.y - 11) + '" width="36" height="22" rx="7" fill="#2f6f6f" stroke="#7fe0d0" stroke-width="2"/><text x="' + n(s.x) + '" y="' + n(s.y + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#e8fffb">' + e.anti + '</text></g>'; });
    ids.filter(function (e) { return e.type === 'aa'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<g opacity="' + n(s.op) + '"><circle cx="' + n(s.x) + '" cy="' + n(s.y) + '" r="12" fill="' + e.col + '" stroke="#12142a" stroke-width="1.5"/><text x="' + n(s.x) + '" y="' + n(s.y + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="800" fill="#12142a">' + e.lab + '</text></g>'; });
    ids.filter(function (e) { return e.type === 'dot'; }).forEach(function (e) { var s = S[e.id], wx = e.wob ? e.wob * Math.sin(u * 28 + e.ph) : 0, wy = e.wob ? e.wob * Math.cos(u * 23 + e.ph * 1.7) : 0; if (s.op > 0.01) out += '<circle cx="' + n(s.x + wx) + '" cy="' + n(s.y + wy) + '" r="' + (e.r || 4) + '" fill="' + (e.col || '#ffd36e') + '" opacity="' + n(s.op) + '"/>'; });
    ids.filter(function (e) { return e.type === 'text'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<text x="' + n(s.x) + '" y="' + n(s.y) + '" text-anchor="' + (e.anchor || 'middle') + '" font-size="' + (e.size || 13) + '" font-weight="700" fill="' + (e.col || '#e8f0f6') + '" opacity="' + n(s.op) + '">' + e.txt + '</text>'; });
    return out;
  }

  /* ---------- mitosis (2n = 4) ---------- */
  function mitosis() {
    var ents = [], st = [{}, {}, {}, {}, {}, {}], i;
    function S(k, id, o) { var q = st[k][id] || (st[k][id] = {}), p; for (p in o) q[p] = o[p]; }
    // cells: one cell that becomes two
    ents.push({ id: 'c1', type: 'cell', init: { cx: 200, cy: 130, rx: 98, ry: 80, op: 1 } });
    ents.push({ id: 'c2', type: 'cell', init: { cx: 200, cy: 130, rx: 98, ry: 80, op: 1 } });
    S(3, 'c1', { cx: 180, rx: 104 }); S(3, 'c2', { cx: 220, rx: 104 });
    S(4, 'c1', { cx: 145, rx: 72, ry: 78 }); S(4, 'c2', { cx: 255, rx: 72, ry: 78 });
    S(5, 'c1', { cx: 115, rx: 62, ry: 72 }); S(5, 'c2', { cx: 285, rx: 62, ry: 72 });
    ents.push({ id: 'n0', type: 'nuc', init: { cx: 200, cy: 130, rx: 54, ry: 46, op: 1 } });
    S(1, 'n0', { op: 0.35 }); S(2, 'n0', { op: 0 });
    ents.push({ id: 'nL', type: 'nuc', init: { cx: 128, cy: 130, rx: 30, ry: 36, op: 0 } }); ents.push({ id: 'nR', type: 'nuc', init: { cx: 272, cy: 130, rx: 30, ry: 36, op: 0 } });
    S(4, 'nL', { op: 0.6, cx: 128 }); S(4, 'nR', { op: 0.6, cx: 272 }); S(5, 'nL', { op: 1, cx: 115, ry: 40 }); S(5, 'nR', { op: 1, cx: 285, ry: 40 });
    // centrosomes
    ents.push({ id: 'pL', type: 'dot', r: 5, init: { x: 190, y: 82, op: 1 } }); ents.push({ id: 'pR', type: 'dot', r: 5, init: { x: 210, y: 178, op: 1 } });
    S(1, 'pL', { x: 112, y: 130 }); S(1, 'pR', { x: 288, y: 130 }); S(3, 'pL', { x: 84, y: 130 }); S(3, 'pR', { x: 316, y: 130 }); S(4, 'pL', { op: 0.5, x: 84 }); S(4, 'pR', { op: 0.5, x: 316 }); S(5, 'pL', { op: 0 }); S(5, 'pR', { op: 0 });
    // chromosomes: A pink, A blue (long), B pink, B blue (short); a goes left, b goes right
    var chr = [['A1', PINK, 44], ['A2', BLUE, 44], ['B1', PINK, 28], ['B2', BLUE, 28]];
    var y2 = [58, 102, 146, 180], x0 = [[178, 116], [214, 124], [186, 150], [220, 146]], x1 = [[166, 104], [232, 110], [178, 152], [226, 150]], rr = [20, 70, 120, 200];
    chr.forEach(function (c, j) {
      ['a', 'b'].forEach(function (w, wi) {
        var id = c[0] + w, side = wi ? 1 : -1, sg = wi ? 16 : 164;
        ents.push({ id: id, type: 'chr', L: c[2], col: c[1], init: { x: x0[j][0] + wi * 3, y: x0[j][1] + wi * 2, rot: rr[j] + wi * 25, b: 0, sw: 1.8, wig: 1, op: 0.55 } });
        S(1, id, { x: x1[j][0] + wi * 2, y: x1[j][1] + wi, rot: sg, sw: 5, wig: 0, op: 1 });
        S(2, id, { x: 200 + wi * 0, y: y2[j], rot: sg });
        S(3, id, { x: 200 + side * 62, y: y2[j], rot: wi ? 0 : 180, b: 1 });
        S(4, id, { x: 200 + side * 78, y: 130 + (y2[j] - 130) * 0.62, b: 0.6, sw: 3.6, wig: 0.3, op: 0.85 });
        S(5, id, { x: 200 + side * 86, y: 130 + (y2[j] - 130) * 0.5, b: 0.3, sw: 2.2, wig: 0.8, op: 0.55 });
      });
      // fibers
      ents.push({ id: 'fL' + j, type: 'link', a: 'pL', b: c[0] + 'a', init: { op: 0 } }); ents.push({ id: 'fR' + j, type: 'link', a: 'pR', b: c[0] + 'b', init: { op: 0 } });
      S(2, 'fL' + j, { op: 1 }); S(2, 'fR' + j, { op: 1 }); S(3, 'fL' + j, { op: 1 }); S(3, 'fR' + j, { op: 1 }); S(4, 'fL' + j, { op: 0 }); S(4, 'fR' + j, { op: 0 });
    });
    var stages = [
      { name: 'Interphase', desc: 'The cell grows and copies its DNA. The chromosomes are long, thin threads inside the nucleus, so they are hard to see. After copying, each chromosome is made of two identical sister chromatids.', alt: 'A round cell with a nucleus in the middle. Thin tangled threads fill the nucleus. Two small dots, the centrosomes, sit beside the nucleus.', chr: '4 chromosomes, each already copied (2 chromatids)', cells: '1 cell' },
      { name: 'Prophase', desc: 'The threads coil up and become thick, visible X shapes. The nuclear membrane starts to break down. The centrosomes move to opposite ends of the cell and the spindle begins to form.', alt: 'The nucleus is fading. Four thick X-shaped chromosomes are scattered in the middle. The two dots have moved to the left and right ends of the cell.', chr: '4 chromosomes (X shapes)', cells: '1 cell' },
      { name: 'Metaphase', desc: 'The chromosomes line up in a single row across the middle of the cell. Spindle fibers from each end attach to the center of each chromosome.', alt: 'Four X-shaped chromosomes stacked in a vertical line down the middle. Thin fibers run from the left dot and the right dot to each chromosome.', chr: '4 chromosomes (X shapes)', cells: '1 cell' },
      { name: 'Anaphase', desc: 'The sister chromatids are pulled apart. Each chromatid is now its own chromosome, and the spindle drags them to opposite ends. The cell stretches out.', alt: 'A stretched cell. Four V-shaped chromosomes have moved to the left side and four to the right side. The points of the Vs lead toward the ends.', chr: '8 chromosomes for a moment (4 going each way)', cells: '1 cell, stretching' },
      { name: 'Telophase', desc: 'The chromosomes reach the ends and loosen back into threads. A new nuclear membrane forms around each group. The cell pinches in the middle.', alt: 'A cell pinched in the middle like a peanut. At each end, a group of four chromosomes sits inside a new nucleus.', chr: '4 chromosomes in each new nucleus', cells: '1 cell, pinching in two' },
      { name: 'Cytokinesis', desc: 'The cytoplasm splits and there are two separate daughter cells. Each has the same DNA as the original cell: 4 chromosomes. Mitosis makes identical copies.', alt: 'Two separate round cells side by side. Each has its own nucleus with four faint threads inside.', chr: '4 chromosomes in each cell', cells: '2 identical cells' }
    ];
    stages.forEach(function (s, k) { s.s = st[k]; });
    return { id: 'mitosis', title: 'Mitosis', blurb: 'One body cell becomes two identical cells. Used for growth and repair. This cell has 4 chromosomes (2 pink, 2 blue; long and short pairs).', ents: ents, stages: stages, note: 'Pink and blue show chromosomes from each parent. The pictures are a simple model with 4 chromosomes.' };
  }

  /* ---------- meiosis (2n = 4) ---------- */
  function meiosis() {
    var ents = [], st = [], i, K = 9;
    for (i = 0; i < K; i++) st.push({});
    function S(k, id, o) { var q = st[k][id] || (st[k][id] = {}), p; for (p in o) q[p] = o[p]; }
    // cells: c1,c3 start together (left after division I), c2,c4 right
    var C0 = { cx: 200, cy: 130, rx: 100, ry: 82, op: 1 };
    ['c1', 'c2', 'c3', 'c4'].forEach(function (id) { ents.push({ id: id, type: 'cell', init: JSON.parse(JSON.stringify(C0)) }); });
    S(3, 'c1', { cx: 185, rx: 104 }); S(3, 'c3', { cx: 185, rx: 104 }); S(3, 'c2', { cx: 215, rx: 104 }); S(3, 'c4', { cx: 215, rx: 104 });
    ['c1', 'c3'].forEach(function (id) { S(4, id, { cx: 108, rx: 90, ry: 82 }); S(5, id, { cx: 108 }); S(6, id, { cx: 108 }); S(7, id, { cx: 108, ry: 100 }); });
    ['c2', 'c4'].forEach(function (id) { S(4, id, { cx: 292, rx: 90, ry: 82 }); S(5, id, { cx: 292 }); S(6, id, { cx: 292 }); S(7, id, { cx: 292, ry: 100 }); });
    S(8, 'c1', { cx: 108, cy: 72, rx: 60, ry: 52 }); S(8, 'c3', { cx: 108, cy: 188, rx: 60, ry: 52 }); S(8, 'c2', { cx: 292, cy: 72, rx: 60, ry: 52 }); S(8, 'c4', { cx: 292, cy: 188, rx: 60, ry: 52 });
    ents.push({ id: 'n0', type: 'nuc', init: { cx: 200, cy: 130, rx: 56, ry: 46, op: 1 } }); S(1, 'n0', { op: 0.3 }); S(2, 'n0', { op: 0 });
    // poles: I (left/right), II (four)
    ents.push({ id: 'pL', type: 'dot', r: 5, init: { x: 190, y: 82, op: 1 } }); ents.push({ id: 'pR', type: 'dot', r: 5, init: { x: 210, y: 178, op: 1 } });
    S(1, 'pL', { x: 100, y: 130 }); S(1, 'pR', { x: 300, y: 130 }); S(3, 'pL', { x: 82, y: 130 }); S(3, 'pR', { x: 318, y: 130 }); S(4, 'pL', { op: 0 }); S(4, 'pR', { op: 0 });
    var pl = [['tL', 108, 58], ['bL', 108, 202], ['tR', 292, 58], ['bR', 292, 202]];
    pl.forEach(function (p) { ents.push({ id: p[0], type: 'dot', r: 5, init: { x: p[1], y: p[2], op: 0 } }); S(5, p[0], { op: 1 }); S(6, p[0], { op: 1 }); S(7, p[0], { op: 1 }); S(8, p[0], { op: 0 }); });
    // chromosomes. a goes up in division II, b goes down. tips: A1b and A2a swap tips (crossing over)
    var chr = [['A1', PINK, 44, 'L', 100], ['A2', BLUE, 44, 'R', 100], ['B1', PINK, 28, 'R', 160], ['B2', BLUE, 28, 'L', 160]];
    // synapsis positions (prophase I): A pair at left, B pair below
    var x0 = { A1: [150, 100], A2: [250, 110], B1: [160, 168], B2: [240, 160] };
    var rots = { A1: 20, A2: 80, B1: 130, B2: 200 };
    var pos1 = { A1: [185, 100], A2: [215, 100], B1: [185, 162], B2: [215, 162] };       // prophase I: pairs together
    var pos2 = { A1: [186, 100], A2: [214, 100], B1: [214, 162], B2: [186, 162] };       // metaphase I: pairs straddle the middle (B flipped)
    var pos3x = { A1: 140, A2: 260, B1: 260, B2: 140 };                                   // anaphase I
    var pos4 = { A1: [100, 96], A2: [300, 96], B1: [300, 160], B2: [108, 160] };          // each daughter gets one of each pair
    var pos6 = { A1: [80, 130], A2: [278, 130], B1: [326, 130], B2: [130, 130] };         // metaphase II plates (horizontal)
    var topx = { A1: 80, A2: 278, B1: 326, B2: 130 };
    chr.forEach(function (c, j) {
      var key = c[0], tipCol = null;
      ['a', 'b'].forEach(function (w, wi) {
        var id = key + w, sg = wi ? 16 : -16, up = !wi, o = wi * 3;
        var ent = { id: id, type: 'chr', L: c[2], col: c[1], col2: key === 'A1' ? BLUE : (key === 'A2' ? PINK : c[1]), init: { x: x0[key][0] + o, y: x0[key][1] + o, rot: rots[key] + wi * 25, b: 0, sw: 1.8, wig: 1, op: 0.55, cut: 1 } };
        ents.push(ent);
        S(1, id, { x: pos1[key][0] , y: pos1[key][1], rot: sg, sw: 5, wig: 0, op: 1 });
        S(2, id, { x: pos2[key][0] , y: pos2[key][1], rot: sg });
        S(3, id, { x: pos3x[key] , y: pos2[key][1], rot: sg });
        S(4, id, { x: pos4[key][0] , y: pos4[key][1], rot: sg });
        S(5, id, { x: pos4[key][0] + 0, y: pos4[key][1] + (j % 2 ? 4 : -4), rot: sg });
        S(6, id, { x: pos6[key][0], y: pos6[key][1] + (wi ? 4 : -4), rot: up ? -106 : 106 });
        S(7, id, { x: pos6[key][0], y: up ? 82 : 178, rot: up ? -90 : 90, b: 1 });
        S(8, id, { x: topx[key] + (key === 'A1' || key === 'B2' ? 0 : 0), y: up ? 74 : 186, rot: up ? -90 : 90, b: 0.5, sw: 3.6 });
      });
    });
    // crossing over: A1b and A2a swap tips during prophase I
    S(0, 'A1b', { cut: 1 }); S(1, 'A1b', { cut: 0.62 }); S(0, 'A2a', { cut: 1 }); S(1, 'A2a', { cut: 0.62 });
    // spindle fibers: division I (to each chromosome via its a chromatid), division II (to each a/b)
    chr.forEach(function (c, j) {
      var k = c[0], left = (k === 'A1' || k === 'B2');
      ents.push({ id: 'f1' + k, type: 'link', a: left ? 'pL' : 'pR', b: k + 'a', init: { op: 0 } }); S(2, 'f1' + k, { op: 1 }); S(3, 'f1' + k, { op: 1 }); S(4, 'f1' + k, { op: 0 });
    });
    // division II: chromosomes ending in left cell: A1, B2; right cell: A2, B1
    var cellOf = { A1: 'L', B2: 'L', A2: 'R', B1: 'R' };
    chr.forEach(function (c) {
      var k = c[0], s = cellOf[k];
      ents.push({ id: 'ft' + k, type: 'link', a: 't' + s, b: k + 'a', init: { op: 0 } }); ents.push({ id: 'fb' + k, type: 'link', a: 'b' + s, b: k + 'b', init: { op: 0 } });
      S(6, 'ft' + k, { op: 1 }); S(7, 'ft' + k, { op: 1 }); S(8, 'ft' + k, { op: 0 }); S(6, 'fb' + k, { op: 1 }); S(7, 'fb' + k, { op: 1 }); S(8, 'fb' + k, { op: 0 });
    });
    var stages = [
      { name: 'Interphase', desc: 'The cell copies its DNA once. Each chromosome now has two identical sister chromatids. This cell has 4 chromosomes: two long and two short, each kind coming as a pink and a blue.', alt: 'A round cell with a nucleus. Thin tangled threads, some pink and some blue, fill the nucleus.', chr: '4 chromosomes, each copied', cells: '1 cell (diploid)' },
      { name: 'Prophase I', desc: 'Matching (homologous) chromosomes find each other and pair up. While they are together, they swap pieces. This is crossing over, and it makes new combinations of DNA. Watch the colored tips trade places.', alt: 'The nucleus is fading. A long pink X and a long blue X lie side by side, and a short pink X and a short blue X lie side by side. One chromatid from each long chromosome has traded its tip color with the other.', chr: '2 pairs of matching chromosomes (4 chromosomes)', cells: '1 cell' },
      { name: 'Metaphase I', desc: 'The pairs line up at the middle, one chromosome on each side of the line. Which side each one faces is random. This is independent assortment, another way meiosis mixes DNA.', alt: 'Two pairs of X-shaped chromosomes line up across the middle. In the long pair the pink one is on the left. In the short pair the blue one is on the left. Fibers from each end attach.', chr: '2 pairs at the middle', cells: '1 cell' },
      { name: 'Anaphase I', desc: 'The matching chromosomes are pulled apart to opposite ends. The sister chromatids stay together, so the X shapes stay X shaped. This is the step that cuts the chromosome number in half.', alt: 'The cell stretches. Two X-shaped chromosomes, one long pink and one short blue, move left. Two X-shaped chromosomes, one long blue and one short pink, move right.', chr: '2 X-shaped chromosomes going each way', cells: '1 cell, stretching' },
      { name: 'Telophase I and cytokinesis', desc: 'The cell divides in two. Each new cell has only 2 chromosomes, one from each pair, and they are still copied (X shaped). The cells are now haploid, and they are not identical to each other.', alt: 'Two cells side by side. The left cell holds a long pink X and a short blue X. The right cell holds a long blue X and a short pink X.', chr: '2 chromosomes in each cell (still X shaped)', cells: '2 cells (haploid)' },
      { name: 'Prophase II', desc: 'There is no DNA copying between the two divisions. In each cell new spindles start to form, this time turned a quarter turn so they run top to bottom.', alt: 'The two cells each now have a dot at the top and a dot at the bottom. Each cell still holds two X-shaped chromosomes.', chr: '2 X-shaped chromosomes in each cell', cells: '2 cells' },
      { name: 'Metaphase II', desc: 'In each cell the chromosomes line up in a single row across the middle. Fibers from the top and bottom attach to every chromatid.', alt: 'In each cell two X-shaped chromosomes lie in a horizontal row across the middle, with fibers from the top dot and the bottom dot.', chr: '2 chromosomes in a row in each cell', cells: '2 cells' },
      { name: 'Anaphase II', desc: 'Now the sister chromatids separate, like in mitosis. Each chromatid is pulled toward the top or bottom and counts as its own chromosome.', alt: 'In each cell the X shapes have split into V-shaped chromatids. Two move up toward the top dot and two move down toward the bottom dot.', chr: '4 chromosomes in each cell for a moment', cells: '2 cells, stretching' },
      { name: 'Telophase II and cytokinesis', desc: 'Both cells divide. The result is 4 cells. Each has 2 chromosomes, half of the original number, and each is different from the others because of crossing over and independent assortment. These become gametes (sperm or eggs) in animals.', alt: 'Four small separate cells. Each holds one long chromosome and one short chromosome. The colors differ from cell to cell.', chr: '2 chromosomes in each cell', cells: '4 different haploid cells' }
    ];
    stages.forEach(function (s, k) { s.s = st[k]; });
    return { id: 'meiosis', title: 'Meiosis', blurb: 'One cell divides twice to make four cells with half the chromosomes. Used to make sex cells. Same model cell: 4 chromosomes (2 pink, 2 blue).', ents: ents, stages: stages, note: 'Pink and blue show chromosomes from each parent. Only one crossing over is shown to keep the picture clear.' };
  }

  /* ---------- DNA replication ---------- */
  function replication() {
    var seq = 'ATGCGTAC', comp = { A: 'T', T: 'A', C: 'G', G: 'C' }, ents = [], st = [{}, {}, {}, {}], i;
    function S(k, id, o) { var q = st[k][id] || (st[k][id] = {}), p; for (p in o) q[p] = o[p]; }
    var X = function (i) { return 50 + i * 43; };
    for (i = 0; i < 8; i++) {
      var ch = seq[i], cc = comp[ch];
      ents.push({ id: 'tt' + i, type: 'bead', ch: ch, init: { x: X(i), y: 112, op: 1, ring: 1 } });          // top template (old)
      ents.push({ id: 'tb' + i, type: 'bead', ch: cc, init: { x: X(i), y: 148, op: 1, ring: 1 } });          // bottom template (old)
      ents.push({ id: 'nt' + i, type: 'bead', ch: cc, init: { x: X(i) + (i % 2 ? 18 : -18), y: 18, op: 0, ring: 0 } });   // new partner for the top template
      ents.push({ id: 'nb' + i, type: 'bead', ch: ch, init: { x: X(i) + (i % 2 ? -18 : 18), y: 242, op: 0, ring: 0 } }); // new partner for the bottom template
      ents.push({ id: 'r' + i, type: 'link', a: 'tt' + i, b: 'tb' + i, init: { op: 1 }, sw: 3, col: '#e8f0f6', mx: 0.55 });
      ents.push({ id: 'rt' + i, type: 'link', a: 'tt' + i, b: 'nt' + i, init: { op: 0 }, sw: 3, col: '#e8f0f6', mx: 0.55 });
      ents.push({ id: 'rb' + i, type: 'link', a: 'tb' + i, b: 'nb' + i, init: { op: 0 }, sw: 3, col: '#e8f0f6', mx: 0.55 });
      // stage 1: unzip from the left; pairs 0-3 open, 4 half open
      var open = i < 4 ? 1 : (i === 4 ? 0.5 : 0);
      S(1, 'tt' + i, { y: 112 - 38 * open }); S(1, 'tb' + i, { y: 148 + 38 * open }); S(1, 'r' + i, { op: open > 0.9 ? 0 : (open > 0 ? 0.3 : 1) });
      S(2, 'tt' + i, { y: 74 }); S(2, 'tb' + i, { y: 186 }); S(2, 'r' + i, { op: 0 });
      S(2, 'nt' + i, { x: X(i), y: 104, op: 1 }); S(2, 'nb' + i, { x: X(i), y: 156, op: 1 }); S(2, 'rt' + i, { op: 1 }); S(2, 'rb' + i, { op: 1 });
      S(3, 'tt' + i, { y: 60 }); S(3, 'nt' + i, { y: 92 }); S(3, 'tb' + i, { y: 200 }); S(3, 'nb' + i, { y: 168 });
      if (i < 7) {
        [['tt', 'tt'], ['tb', 'tb'], ['nt', 'nt'], ['nb', 'nb']].forEach(function (p) {
          ents.push({ id: 'bb' + p[0] + i, type: 'link', a: p[0] + i, b: p[0] + (i + 1), init: { op: p[0] === 'tt' || p[0] === 'tb' ? 1 : 0 }, sw: 5, col: '#8d96c4', mx: 0.55 });
        });
        S(2, 'bbnt' + i, { op: 1 }); S(2, 'bbnb' + i, { op: 1 });
      }
    }
    ents.push({ id: 'h', type: 'text', txt: 'helicase', size: 13, col: '#ffd36e', init: { x: 233, y: 22, op: 0 } }); S(1, 'h', { op: 1 }); S(2, 'h', { op: 0 });
    ents.push({ id: 'pol', type: 'text', txt: 'DNA polymerase adds the new bases', size: 13, col: '#ffd36e', init: { x: 200, y: 22, op: 0 } }); S(2, 'pol', { op: 1 }); S(3, 'pol', { op: 0 });
    ents.push({ id: 'lg', type: 'text', txt: 'White ring = old strand. No ring = new strand.', size: 12, col: '#e8f0f6', init: { x: 200, y: 255, op: 0.9 } });
    var stages = [
      { name: 'Original DNA', desc: 'One double helix: two strands held together by pairs of bases. A always pairs with T, and C always pairs with G. The white rings mark the original (old) strands.', alt: 'A ladder of eight pairs of colored beads: A with T, T with A, G with C, C with G, and so on. All are ringed in white.', chr: '1 DNA molecule', cells: 'Before the cell divides' },
      { name: 'Unzipping', desc: 'An enzyme called helicase breaks the bonds between the pairs and unzips the double helix, starting at one point and moving along. Each old strand is now a template.', alt: 'The ladder is coming apart from the left. On the left the top strand has moved up and the bottom strand has moved down, with a gap between them.', chr: '1 molecule, opening', cells: 'Replication fork' },
      { name: 'New bases pair up', desc: 'DNA polymerase adds new bases to each template, following the pairing rules: A with T, C with G. Each new strand is built to match the old strand across from it.', alt: 'Both old strands are now separate. A new unringed bead pairs up with each bead of each old strand, always T opposite A and G opposite C.', chr: '2 molecules forming', cells: 'New strands built' },
      { name: 'Two identical molecules', desc: 'There are now two DNA molecules with exactly the same base order. Each one is half old (ringed) and half new. This is called semiconservative replication.', alt: 'Two separate ladders, one above the other. In each, the outer strand has white rings (old) and the inner strand has none (new). The base order is the same in both.', chr: '2 identical molecules', cells: 'Ready for cell division' }
    ];
    stages.forEach(function (s, k) { s.s = st[k]; });
    return { id: 'replication', title: 'DNA replication', blurb: 'How one DNA molecule becomes two identical ones before a cell divides.', ents: ents, stages: stages, note: 'Simplified. Real replication builds the new strands in one direction at a time and has more enzymes. Only eight base pairs are shown.' };
  }

  /* ---------- protein synthesis: transcription then translation ---------- */
  function protein() {
    var ents = [], st = [], K = 8, i, k;
    for (k = 0; k < K; k++) st.push({});
    function S(k, id, o) { var q = st[k][id] || (st[k][id] = {}), p; for (p in o) q[p] = o[p]; }
    var X = function (i) { return 22 + 24 * i; }, CX = function (c) { return X(3 * c + 1); };
    var code = 'ATGGCTAAACGGTAA', tmpl = 'TACCGATTTGCCATT', mrna = 'AUGGCUAAACGGUAA';
    ents.push({ id: 'cell', type: 'cell', init: { cx: 200, cy: 128, rx: 196, ry: 122, op: 1 } });
    ents.push({ id: 'nuc', type: 'nuc', init: { cx: 200, cy: 72, rx: 190, ry: 60, op: 1 } });
    ents.push({ id: 'tNuc', type: 'text', txt: 'Nucleus', size: 11, col: '#9aa5d8', init: { x: 200, y: 24, op: 1 } });
    ents.push({ id: 'tCyt', type: 'text', txt: 'Cytoplasm', size: 11, col: '#9aa5d8', anchor: 'end', init: { x: 390, y: 247, op: 1 } });
    var labs = [[1, 'RNA polymerase builds the mRNA'], [2, 'mRNA leaves through the nuclear pore'], [3, 'Start codon AUG: first amino acid is Met'], [4, 'A bond joins the amino acids'], [5, 'The chain gets longer'], [6, 'UAA is a stop codon'], [7, 'Finished protein released']];
    labs.forEach(function (l) { ents.push({ id: 'lab' + l[0], type: 'text', txt: l[1], size: 12, col: '#ffd36e', init: { x: 200, y: l[0] === 1 ? 134 : (l[0] === 2 ? 165 : 108), op: 0 } }); S(l[0], 'lab' + l[0], { op: 1 }); if (l[0] < 7) S(l[0] + 1, 'lab' + l[0], { op: 0 }); });
    for (i = 0; i < 15; i++) {
      ents.push({ id: 'dc' + i, type: 'bead', r: 8, ch: code[i], init: { x: X(i), y: 50, op: 1, ring: 0 } });
      ents.push({ id: 'dt' + i, type: 'bead', r: 8, ch: tmpl[i], init: { x: X(i), y: 78, op: 1, ring: 0 } });
      ents.push({ id: 'm' + i, type: 'bead', r: 8, ch: mrna[i], init: { x: X(i), y: 108, op: 0, ring: 0 } });
      ents.push({ id: 'dr' + i, type: 'link', a: 'dc' + i, b: 'dt' + i, sw: 3, col: '#e8f0f6', mx: 0.55, init: { op: 1 } });
      ents.push({ id: 'mr' + i, type: 'link', a: 'dt' + i, b: 'm' + i, sw: 3, col: '#e8f0f6', mx: 0.55, init: { op: 0 } });
      S(1, 'dc' + i, { y: 36 }); S(1, 'dt' + i, { y: 72 }); S(2, 'dc' + i, { y: 50 }); S(2, 'dt' + i, { y: 78 });
      S(1, 'dr' + i, { op: 0 }); S(2, 'dr' + i, { op: 1 });
      S(1, 'm' + i, { op: 1 }); S(2, 'm' + i, { y: 200 });
      S(1, 'mr' + i, { op: 1 }); S(2, 'mr' + i, { op: 0 });
      if (i < 14) {
        ['dc', 'dt', 'm'].forEach(function (p) { ents.push({ id: 'b' + p + i, type: 'link', a: p + i, b: p + (i + 1), sw: 4, col: '#8d96c4', mx: 0.55, init: { op: p === 'm' ? 0 : 1 } }); });
        S(1, 'bm' + i, { op: 1 });
      }
    }
    // ribosome + tRNAs + amino acids
    ents.push({ id: 'ribo', type: 'ribo', init: { x: (CX(0) + CX(1)) / 2, op: 0 } });
    var rx = [(CX(0) + CX(1)) / 2, (CX(1) + CX(2)) / 2, (CX(2) + CX(3)) / 2, (CX(3) + CX(4)) / 2];
    S(3, 'ribo', { x: rx[0], op: 1 }); S(4, 'ribo', { x: rx[1] }); S(5, 'ribo', { x: rx[2] }); S(6, 'ribo', { x: rx[3] }); S(7, 'ribo', { op: 0 });
    var aas = [['Met', '#ffb84d', 'UAC'], ['Ala', '#8ee08e', 'CGA'], ['Lys', '#9ad0ff', 'UUU'], ['Arg', '#e6a1ff', 'GCC']];
    aas.forEach(function (a, c) {
      var arrive = c === 0 ? 3 : c + 2, leave = c + 4;
      ents.push({ id: 'aa' + c, type: 'aa', lab: a[0], col: a[1], init: { x: CX(c), y: 90, op: 0 } });
      ents.push({ id: 'tr' + c, type: 'trna', anti: a[2], init: { x: CX(c), y: 112, op: 0 } });
      S(arrive, 'aa' + c, { y: 140, op: 1 }); S(arrive, 'tr' + c, { y: 168, op: 1 });
      if (c === 0) { S(3, 'aa0', { y: 140, op: 1 }); }
      S(leave, 'tr' + c, { y: 112, op: 0 });
    });
    // chain links (peptide bonds)
    for (i = 0; i < 3; i++) { ents.push({ id: 'ch' + i, type: 'link', a: 'aa' + i, b: 'aa' + (i + 1), sw: 5, col: '#ffffff', mx: 1, init: { op: 0 } }); S(i + 4, 'ch' + i, { op: 1 }); }
    // finished protein floats free and folds a little
    var fold = [[150, 156], [180, 140], [212, 156], [242, 140]];
    for (i = 0; i < 4; i++) S(7, 'aa' + i, { x: fold[i][0], y: fold[i][1] });
    var stages = [
      { name: 'The gene (DNA)', desc: 'A gene is a stretch of DNA in the nucleus. The DNA cannot leave the nucleus, so the cell copies the gene into a message made of RNA. This gene is 15 bases long, which is five groups of three.', alt: 'Inside the nucleus there are two rows of colored beads joined in pairs: the top row reads A T G G C T A A A C G G T A A and the bottom row is its matching partner strand.', chr: 'Template strand: TAC CGA TTT GCC ATT', cells: 'Where: nucleus' },
      { name: 'Transcription', desc: 'The enzyme RNA polymerase opens the gene and builds a strand of mRNA that matches one DNA strand, the template. The pairing rules are the same, except RNA uses U (uracil) instead of T. So A in the template pairs with U in the mRNA.', alt: 'The two DNA strands have moved apart. A new row of beads, the mRNA, sits under the lower DNA strand: A U G G C U A A A C G G U A A. Each bead matches the DNA bead above it.', chr: 'mRNA: AUG GCU AAA CGG UAA', cells: 'Where: nucleus' },
      { name: 'mRNA leaves the nucleus', desc: 'The DNA zips back up. The mRNA is a small, portable copy of the gene. It leaves the nucleus through a pore and travels into the cytoplasm.', alt: 'The DNA rows are joined again inside the nucleus. The row of mRNA beads has moved down into the cytoplasm below the nucleus.', chr: 'mRNA is a copy of the gene', cells: 'Where: nucleus to cytoplasm' },
      { name: 'Translation begins', desc: 'A ribosome grabs the mRNA and reads it three bases at a time. Each group of three is a codon. The first codon, AUG, is the start codon. A tRNA with the matching anticodon UAC brings the amino acid Met. A second tRNA arrives for the next codon, GCU: its amino acid is Ala.', alt: 'A purple oval, the ribosome, sits over the first six bases of the mRNA. Two small tRNA molecules sit in it, labeled UAC and CGA, each holding an amino acid circle, Met and Ala.', chr: 'Codon AUG = Met, codon GCU = Ala', cells: 'Where: ribosome in the cytoplasm' },
      { name: 'Joining amino acids', desc: 'The ribosome joins Met and Ala with a bond and slides one codon along. The first tRNA lets go and leaves. The next codon, AAA, is matched by a tRNA with anticodon UUU, which brings Lys.', alt: 'The ribosome has moved one codon to the right. Met and Ala are now joined by a white bond. The first tRNA is gone and a new tRNA labeled UUU holding Lys has arrived.', chr: 'Codon AAA = Lys', cells: 'Where: ribosome' },
      { name: 'The chain grows', desc: 'The same steps repeat. Each new amino acid is added to the end of the chain. The next codon, CGG, brings Arg on a tRNA with anticodon GCC. The order of the codons decides the order of the amino acids.', alt: 'The ribosome has moved another codon. Met, Ala and Lys are joined in a chain. A tRNA labeled GCC holding Arg has arrived.', chr: 'Codon CGG = Arg', cells: 'Where: ribosome' },
      { name: 'Stop codon', desc: 'The ribosome reaches the codon UAA. It is a stop codon, and no tRNA matches it. Instead the ribosome gets the signal that the protein is finished. The chain is now Met, Ala, Lys, Arg.', alt: 'The ribosome sits over the last two codons. Four amino acids Met, Ala, Lys and Arg are joined in a chain. No tRNA is at the last codon, UAA.', chr: 'Codon UAA = stop', cells: 'Where: ribosome' },
      { name: 'Protein released', desc: 'The chain of amino acids is released and folds into its 3D shape. That makes a protein. Real proteins are hundreds of amino acids long. The same mRNA can be read again by another ribosome.', alt: 'The ribosome has gone. The four amino acids, Met, Ala, Lys and Arg, float together as a short folded chain above the mRNA.', chr: 'Protein: Met-Ala-Lys-Arg', cells: 'Where: cytoplasm' }
    ];
    stages.forEach(function (s, k) { s.s = st[k]; });
    return { id: 'protein', title: 'Protein synthesis', blurb: 'How a gene in DNA becomes a protein: transcription in the nucleus, then translation at a ribosome.', ents: ents, stages: stages, note: 'Simplified: a 5-codon gene, and the whole gene is shown open at once. Real genes are thousands of bases long, and real ribosomes hold more than two tRNAs.' };
  }

  /* ---------- more processes ---------- */
  var seed = 7;
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function setS(st) { return function (k, id, o) { var q = st[k][id] || (st[k][id] = {}), p; for (p in o) q[p] = o[p]; }; }
  function mk(n) { var a = [], i; for (i = 0; i < n; i++) a.push({}); return a; }
  function finish(stages, st) { stages.forEach(function (s, k) { s.s = st[k]; }); return stages; }

  function cellcycle() {
    var st = mk(5), S = setS(st), ents = [], cx = 100, cy = 132, r = 66;
    var arcs = [['G1', 0, 138, '#4ab0f5'], ['S', 142, 238, '#f5c537'], ['G2', 242, 318, '#3ecf8e'], ['M', 322, 358, '#f2668b']];
    arcs.forEach(function (a, i) { ents.push({ id: 'arc' + i, type: 'arc', cx: cx, cy: cy, r: r, a0: a[1], a1: a[2], col: a[3], lab: a[0], init: { op: i === 0 ? 1 : 0.3 } }); for (var k = 0; k < 5; k++) S(k, 'arc' + i, { op: (k === i || (i === 3 && k === 4)) ? 1 : 0.3 }); });
    function pt(a) { return [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)]; }
    var ang = [70, 190, 280, 338, 352];
    ents.push({ id: 'mk', type: 'dot', r: 7, col: '#ffffff', init: { x: pt(70)[0], y: pt(70)[1], op: 1 } });
    ang.forEach(function (a, k) { S(k, 'mk', { x: pt(a)[0], y: pt(a)[1] }); });
    ents.push({ id: 'c1', type: 'cell', init: { cx: 290, cy: 132, rx: 50, ry: 42, op: 1 } }); ents.push({ id: 'c2', type: 'cell', init: { cx: 290, cy: 132, rx: 50, ry: 42, op: 1 } });
    S(1, 'c1', { rx: 56, ry: 47 }); S(1, 'c2', { rx: 56, ry: 47 }); S(2, 'c1', { rx: 70, ry: 58 }); S(2, 'c2', { rx: 70, ry: 58 }); S(3, 'c1', { rx: 72, ry: 58 }); S(3, 'c2', { rx: 72, ry: 58 });
    S(4, 'c1', { cx: 240, rx: 46, ry: 42 }); S(4, 'c2', { cx: 340, rx: 46, ry: 42 });
    ents.push({ id: 'n1', type: 'nuc', init: { cx: 290, cy: 132, rx: 26, ry: 22, op: 1 } }); ents.push({ id: 'n2', type: 'nuc', init: { cx: 290, cy: 132, rx: 26, ry: 22, op: 0 } });
    S(1, 'n1', { rx: 30, ry: 25 }); S(2, 'n1', { rx: 40, ry: 33 }); S(3, 'n1', { op: 0.2 }); S(4, 'n1', { cx: 240, rx: 26, ry: 22, op: 1 }); S(4, 'n2', { cx: 340, op: 1 });
    var chr = [['A', PINK, 34, 276, 118, 281, 124], ['B', BLUE, 22, 300, 144, 304, 148]];
    chr.forEach(function (c, j) {
      ['a', 'b'].forEach(function (w, wi) {
        var id = c[0] + w, ya = j ? 150 : 112;
        ents.push({ id: id, type: 'chr', L: c[2], col: c[1], init: { x: wi ? c[5] : c[3], y: wi ? c[6] : c[4], rot: j ? 30 : 100, b: 0, sw: 2, wig: 1, op: wi ? 0 : 0.8 } });
        S(1, id, { op: 0.8, sw: 2.4 }); S(2, id, { sw: 3, wig: 0.5 });
        S(3, id, { x: 290, y: ya, rot: wi ? 16 : -16, sw: 5, wig: 0 });
        S(4, id, { x: wi ? 340 : 240, y: j ? 144 : 120, rot: 0, sw: 2.2, wig: 0.8 });
      });
    });
    var stages = [
      { name: 'G1 phase', desc: 'The cell grows, makes proteins and does its normal job. Each chromosome is a single DNA molecule. A cell that never divides, like many nerve cells, stays out of the cycle after this phase.', alt: 'A cycle ring with four colored parts. The blue part G1 is bright and a white marker sits on it. At the right is a small round cell with a nucleus and two thin chromosomes, one long and one short.', chr: '2 chromosomes, 1 DNA copy each', cells: '1 small cell' },
      { name: 'S phase (DNA is copied)', desc: 'S stands for synthesis. The cell copies all of its DNA. After this, each chromosome has two identical sister chromatids.', alt: 'The yellow S part of the ring is bright. In the cell, each of the two chromosomes now has a second copy next to it.', chr: '2 chromosomes, now 2 chromatids each', cells: '1 cell, a little bigger' },
      { name: 'G2 phase', desc: 'The cell keeps growing and checks the copied DNA for mistakes. It makes the structures it needs for dividing.', alt: 'The green G2 part of the ring is bright. The cell is larger, with a larger nucleus and the doubled chromosomes inside.', chr: '2 chromosomes, 2 chromatids each', cells: '1 large cell' },
      { name: 'M phase: mitosis', desc: 'The nucleus divides. Chromosomes condense into X shapes, line up in the middle, and the sister chromatids are pulled apart (prophase, metaphase, anaphase, telophase). See the Mitosis animation for each step.', alt: 'The red M part of the ring is bright. In the cell the nuclear membrane has faded and two X-shaped chromosomes lie in a line in the middle.', chr: '2 X-shaped chromosomes, lined up', cells: '1 cell, dividing its nucleus' },
      { name: 'Cytokinesis, then back to G1', desc: 'The cytoplasm splits and there are two daughter cells. Each has the same DNA as the original and starts G1 again. The cycle repeats, and that is how an organism grows and repairs itself.', alt: 'Two small separate cells, each with its own nucleus and two thin chromosomes. The marker is at the end of the ring, ready to go around again.', chr: '2 chromosomes in each new cell', cells: '2 identical cells' }
    ];
    finish(stages, st);
    return { id: 'cycle', title: 'Cell cycle', blurb: 'The repeating life of a dividing cell. The ring shows the phases and the white dot shows where the cell is. Interphase is G1, S and G2; the M part is mitosis and cytokinesis.', ents: ents, stages: stages, note: 'The sizes of the ring parts are only a rough guide to how long each phase takes. Cells vary a lot.' };
  }

  function diffusion() {
    var st = mk(4), S = setS(st), ents = [], i;
    seed = 11;
    ents.push({ id: 'box', type: 'rect', base: [31, 37, 71], line: '#8d96c4', rx: 10, init: { x: 20, y: 30, w: 360, h: 190, op: 1, hl: 0 } });
    // membrane with three pores
    [[30, 40], [90, 20], [130, 20], [190, 20]].forEach(function () { });
    var segs = [[30, 58], [78, 52], [136, 52], [194, 26]];
    segs.forEach(function (sg, k) { ents.push({ id: 'mem' + k, type: 'rect', base: [232, 240, 246], line: 'none', lw: 0, rx: 1, init: { x: 198, y: sg[0], w: 4, h: sg[1], op: 1, hl: 0 } }); });
    ents.push({ id: 'tL', type: 'text', txt: 'Side A', size: 12, col: '#9aa5d8', init: { x: 110, y: 22, op: 1 } }); ents.push({ id: 'tR', type: 'text', txt: 'Side B', size: 12, col: '#9aa5d8', init: { x: 290, y: 22, op: 1 } });
    ents.push({ id: 'tM', type: 'text', txt: 'membrane with pores', size: 11, col: '#e8f0f6', init: { x: 200, y: 240, op: 0.9 } });
    function L() { return [30 + rnd() * 160, 42 + rnd() * 168]; } function R() { return [210 + rnd() * 160, 42 + rnd() * 168]; }
    for (i = 0; i < 24; i++) {
      var s0 = L(), e1 = i < 12 ? R() : L(), e2 = (i === 0 || i === 1) ? L() : ((i === 12 || i === 13) ? R() : (i < 12 ? R() : L()));
      ents.push({ id: 'p' + i, type: 'dot', r: 5, col: '#ffb84d', wob: 2.4, ph: i * 1.3, init: { x: s0[0], y: s0[1], op: 1 } });
      S(1, 'p' + i, { x: i < 12 ? 150 + rnd() * 100 : e1[0], y: i < 12 ? 50 + rnd() * 150 : e1[1] });
      S(2, 'p' + i, { x: e1[0], y: e1[1] }); S(3, 'p' + i, { x: e2[0], y: e2[1] });
    }
    var stages = [
      { name: 'High concentration on one side', desc: 'Dye particles are all on Side A. Side B has none. A difference in concentration from one place to another is called a concentration gradient. The membrane has pores big enough for the particles to pass.', alt: 'A box split by a membrane with gaps. Twenty-four orange dots are all on the left side. The right side is empty.', chr: 'Side A: 24 particles. Side B: 0', cells: 'Particles move randomly' },
      { name: 'Particles spread out', desc: 'Particles are always moving in random directions. Because there are more of them on Side A, more cross to Side B than come back. The net movement is from high concentration to low concentration. This is diffusion, and it needs no energy from the cell.', alt: 'Orange dots are crossing through the gaps in the membrane from the left side to the right side.', chr: 'Net movement: A to B', cells: 'Passive: no energy used' },
      { name: 'Equilibrium', desc: 'Now the particles are spread evenly: 12 on each side. The concentration is the same everywhere, so there is no net movement.', alt: 'Twelve orange dots are on each side of the membrane, spread out evenly.', chr: 'Side A: 12. Side B: 12', cells: 'Evenly spread' },
      { name: 'Still moving', desc: 'The particles do not stop. They keep crossing in both directions, but the same number cross each way, so the counts stay 12 and 12. Equilibrium is a balance, not a standstill.', alt: 'Some dots have swapped sides, but there are still twelve on each side.', chr: 'Still 12 and 12', cells: 'No net change' }
    ];
    finish(stages, st);
    return { id: 'diffusion', title: 'Diffusion', blurb: 'How particles spread from where there are many to where there are few.', ents: ents, stages: stages, note: 'A model with 24 particles. Real cells have trillions, and the real pores are channels and gaps in the membrane.' };
  }

  function osmosis() {
    var st = mk(4), S = setS(st), ents = [], i;
    seed = 5;
    ents.push({ id: 'wL', type: 'rect', base: [52, 100, 170], line: 'none', lw: 0, rx: 0, init: { x: 24, y: 110, w: 174, h: 106, op: 0.55, hl: 0 } });
    ents.push({ id: 'wR', type: 'rect', base: [52, 100, 170], line: 'none', lw: 0, rx: 0, init: { x: 202, y: 110, w: 174, h: 106, op: 0.55, hl: 0 } });
    S(2, 'wL', { y: 94, h: 122 }); S(2, 'wR', { y: 126, h: 90 }); S(3, 'wL', { y: 94, h: 122 }); S(3, 'wR', { y: 126, h: 90 });
    ents.push({ id: 'box', type: 'rect', base: [18, 20, 40], line: '#8d96c4', rx: 6, fill0: 1, init: { x: 20, y: 40, w: 360, h: 180, op: 0.0, hl: 0 } });
    ents.push({ id: 'frameL', type: 'link', a: 'fa', b: 'fb', init: { op: 0 } });
    ents.push({ id: 'fa', type: 'dot', r: 0.1, init: { x: 20, y: 40, op: 0 } }); ents.push({ id: 'fb', type: 'dot', r: 0.1, init: { x: 20, y: 220, op: 0 } });
    // membrane: thin pores
    var segs = [[40, 30], [76, 30], [112, 30], [148, 30], [184, 36]];
    segs.forEach(function (sg, k) { ents.push({ id: 'mem' + k, type: 'rect', base: [232, 240, 246], line: 'none', lw: 0, rx: 1, init: { x: 198, y: sg[0], w: 4, h: sg[1], op: 1, hl: 0 } }); });
    ents.push({ id: 'tL', type: 'text', txt: 'Side A: water + solute', size: 12, col: '#e8f0f6', init: { x: 110, y: 28, op: 1 } }); ents.push({ id: 'tR', type: 'text', txt: 'Side B: pure water', size: 12, col: '#e8f0f6', init: { x: 290, y: 28, op: 1 } });
    ents.push({ id: 'tM', type: 'text', txt: 'membrane: water passes, solute cannot', size: 11, col: '#e8f0f6', init: { x: 200, y: 240, op: 0.9 } });
    function L() { return [34 + rnd() * 150, 124 + rnd() * 84]; } function R() { return [214 + rnd() * 150, 140 + rnd() * 68]; }
    for (i = 0; i < 8; i++) { var s = L(), e = L(); ents.push({ id: 'sol' + i, type: 'dot', r: 8, col: '#f5923a', wob: 2, ph: i * 2.1, init: { x: s[0], y: s[1], op: 1 } }); S(1, 'sol' + i, { x: e[0], y: e[1] }); S(2, 'sol' + i, { y: e[1] - 6 }); S(3, 'sol' + i, { x: L()[0], y: e[1] - 6 }); }
    for (i = 0; i < 16; i++) { var a = L(), b = L(); ents.push({ id: 'wa' + i, type: 'dot', r: 3.5, col: '#9ad0ff', wob: 2, ph: i * 1.1, init: { x: a[0], y: a[1], op: 1 } }); S(1, 'wa' + i, { x: b[0], y: b[1] }); S(2, 'wa' + i, { y: b[1] - 6 }); }
    for (i = 0; i < 24; i++) {
      var c = R(), d = i < 8 ? L() : R(), d2 = i < 8 ? L() : R(); if (i < 8) d[1] = Math.min(d[1], 200); if (i < 8) d2[1] = Math.min(d2[1], 200);
      ents.push({ id: 'wb' + i, type: 'dot', r: 3.5, col: '#9ad0ff', wob: 2, ph: i * 1.9, init: { x: c[0], y: c[1], op: 1 } });
      S(1, 'wb' + i, { x: c[0] + 4, y: c[1] }); S(2, 'wb' + i, { x: d[0], y: d[1] - (i < 8 ? 8 : -6) }); S(3, 'wb' + i, { x: d2[0], y: d2[1] - (i < 8 ? 8 : -6) });
    }
    var stages = [
      { name: 'Water on both sides, solute on one', desc: 'Side A holds water with dissolved solute particles (big orange dots). Side B is pure water. The membrane is selectively permeable: water molecules are small enough to pass, but the solute is too big.', alt: 'A container split by a membrane. The left side has small blue water dots and eight large orange solute dots. The right side has only small blue water dots. Both water levels are the same.', chr: 'Solute: only on Side A', cells: 'Water levels equal' },
      { name: 'Everything moves randomly', desc: 'All the particles are moving. The solute stays on Side A because it cannot cross. Water molecules can cross in both directions. Side A has a lower concentration of free water, since solute takes up space, and Side B has a higher concentration of water.', alt: 'The dots jiggle around. The orange solute dots stay on the left. Blue water dots are near the membrane on both sides.', chr: 'Solute cannot cross', cells: 'Water can cross both ways' },
      { name: 'Osmosis: water moves toward the solute', desc: 'More water molecules cross from Side B into Side A than from A into B. This net movement of water across a selectively permeable membrane, toward the side with more solute, is called osmosis. The water level on Side A rises.', alt: 'Several blue water dots have moved from the right side to the left side. The left water level is now higher than the right.', chr: 'Net water movement: B to A', cells: 'Level A goes up, B goes down' },
      { name: 'Water keeps moving both ways', desc: 'The water moves in both directions all the time. In a real cell, the cell swells if water moves in and shrinks if water moves out. That is why cells need the right balance of water and solute around them.', alt: 'The left level stays higher than the right. Water dots continue to move around on both sides, and the orange solute is still only on the left.', chr: 'Solute still stays on Side A', cells: 'Real cells swell or shrink' }
    ];
    finish(stages, st);
    // remove helper entities that would draw nothing visible
    ents = ents.filter(function (e) { return e.id !== 'box' && e.id !== 'frameL' && e.id !== 'fa' && e.id !== 'fb'; });
    return { id: 'osmosis', title: 'Osmosis', blurb: 'How water moves across a membrane that only some particles can cross.', ents: ents, stages: stages, note: 'A model. Real osmosis is explained by water concentration, and the level difference is just one way to see it.' };
  }

  function heart() {
    var st = mk(7), S = setS(st), ents = [], i;
    var P = [[200, 236], [130, 236], [90, 236], [90, 105], [165, 105], [165, 160], [115, 160], [115, 28], [160, 28], [200, 28], [240, 28], [285, 28], [285, 105], [235, 105], [235, 160], [310, 160], [310, 236], [200, 236]];
    var cum = [0], tot = 0;
    for (i = 1; i < P.length; i++) { tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); cum.push(tot); }
    function pos(idx) { return cum[idx] / tot; }
    var stagePos = [0, pos(4), pos(5), pos(9), pos(13), pos(14), 1], mix = [0, 0, 0, 1, 1, 1, 0], active = [['body'], ['ra'], ['rv'], ['lungs'], ['la'], ['lv'], ['body']];
    var boxes = [['lungs', 150, 8, 100, 40, 'Lungs'], ['ra', 130, 78, 70, 54, 'Right atrium'], ['la', 200, 78, 70, 54, 'Left atrium'], ['rv', 130, 132, 70, 58, 'Right ventricle'], ['lv', 200, 132, 70, 58, 'Left ventricle'], ['body', 140, 212, 120, 42, 'Body']];
    boxes.forEach(function (b) { ents.push({ id: b[0], type: 'rect', top: 1, lab: b[5], fs: b[0] === 'lungs' || b[0] === 'body' ? 12 : 9.5, base: [58, 63, 99], hi: [74, 123, 216], rx: 8, init: { x: b[1], y: b[2], w: b[3], h: b[4], op: 1, hl: 0 } }); for (var k = 0; k < 7; k++) S(k, b[0], { hl: active[k].indexOf(b[0]) >= 0 ? 1 : 0 }); });
    ents.push({ id: 'tVC', type: 'text', txt: 'vena cava', size: 10, col: '#9aa5d8', init: { x: 48, y: 150, op: 1 } });
    ents.push({ id: 'tPA', type: 'text', txt: 'pulmonary artery', size: 10, col: '#9aa5d8', init: { x: 56, y: 70, op: 1 } });
    ents.push({ id: 'tPV', type: 'text', txt: 'pulmonary veins', size: 10, col: '#9aa5d8', init: { x: 344, y: 70, op: 1 } });
    ents.push({ id: 'tAo', type: 'text', txt: 'aorta', size: 10, col: '#9aa5d8', init: { x: 352, y: 200, op: 1 } });
    for (i = 0; i < 6; i++) {
      ents.push({ id: 'rb' + i, type: 'pdot', pts: P, cum: cum, total: tot, lag: i * 0.007, c0: [74, 123, 216], c1: [229, 72, 77], init: { pos: 0, mix: 0 } });
      for (var k = 0; k < 7; k++) S(k, 'rb' + i, { pos: stagePos[k], mix: mix[k] });
    }
    // path guide
    for (i = 0; i < P.length - 1; i++) { ents.push({ id: 'g' + i, type: 'link', a: 'ga' + i, b: 'ga' + (i + 1), sw: 8, col: '#3a3f63', mx: 1, init: { op: 0.6 } }); }
    for (i = 0; i < P.length; i++) ents.push({ id: 'ga' + i, type: 'dot', r: 0.1, init: { x: P[i][0], y: P[i][1], op: 0 } });
    // draw guide before boxes: reorder so links draw first (engine draws links before rect? rect is drawn earlier), keep as is
    var stages = [
      { name: 'Blood in the body', desc: 'Body cells use oxygen, so the blood coming back from the body is low in oxygen (shown blue). This blood is collecting in the large veins, ready to return to the heart.', alt: 'A diagram of the heart with four chambers, the lungs above and the body below. Six blue blood cells are at the body.', chr: 'Blood: low in oxygen', cells: 'Where: body' },
      { name: 'Right atrium', desc: 'Blood returns to the heart through the vena cava and fills the right atrium, the upper right chamber.', alt: 'The blue blood cells have traveled up the left side vessel and are in the right atrium, which is lit up.', chr: 'Blood: low in oxygen', cells: 'Where: right atrium' },
      { name: 'Right ventricle', desc: 'The right atrium squeezes and pushes the blood through a valve into the right ventricle, the lower right chamber.', alt: 'The blue blood cells are now in the right ventricle, which is lit up.', chr: 'Blood: low in oxygen', cells: 'Where: right ventricle' },
      { name: 'To the lungs', desc: 'The right ventricle pumps the blood through the pulmonary artery to the lungs. In the lungs, the blood picks up oxygen and drops off carbon dioxide, so it turns red.', alt: 'The blood cells have traveled along the vessel on the left up to the lungs and turned red.', chr: 'Blood: now high in oxygen', cells: 'Where: lungs' },
      { name: 'Left atrium', desc: 'The oxygen-rich blood returns from the lungs through the pulmonary veins into the left atrium, the upper left chamber.', alt: 'The red blood cells have come down the right side vessel into the left atrium, which is lit up.', chr: 'Blood: high in oxygen', cells: 'Where: left atrium' },
      { name: 'Left ventricle', desc: 'The blood passes through a valve into the left ventricle. This chamber has the thickest muscle wall because it pumps blood to the whole body.', alt: 'The red blood cells are now in the left ventricle, which is lit up.', chr: 'Blood: high in oxygen', cells: 'Where: left ventricle' },
      { name: 'Out to the body', desc: 'The left ventricle pumps the blood into the aorta, the largest artery. It travels to every part of the body. Cells use up the oxygen, the blood turns blue again, and the loop starts over.', alt: 'The blood cells have gone out through the aorta on the right to the body at the bottom and have turned blue again.', chr: 'Blood: oxygen delivered', cells: 'Where: body' }
    ];
    finish(stages, st);
    return { id: 'heart', title: 'Blood flow', blurb: 'The path of blood through the heart and body. Blue means low in oxygen and red means high in oxygen. Right and left are the person’s right and left, so the right side of the heart is on your left.', ents: ents, stages: stages, note: 'A flow diagram, not a realistic drawing. Real hearts have valves between every chamber and the blood vessels do not look like this.' };
  }


  /* ---------- negative feedback loops (blood glucose, body temperature) ---------- */
  function loopProc(sp) {
    var st = mk(7), S = setS(st), ents = [], i;
    var B = [['stim', 145, 6, 110, 46, 'Stimulus'], ['sens', 268, 58, 126, 46, 'Sensor'], ['ctrl', 268, 140, 126, 46, 'Control center'], ['eff', 145, 206, 110, 46, 'Effector'], ['resp', 6, 100, 120, 46, 'Response']];
    var cen = { stim: [200, 29], sens: [331, 81], ctrl: [331, 163], eff: [200, 229], resp: [66, 123] };
    var P = [[138, 29], [331, 52], [331, 194], [262, 229], [66, 94], [66, 29], [138, 29]], cum = [0], tot = 0;
    for (i = 1; i < P.length; i++) { tot += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); cum.push(tot); }
    function pos(k) { return cum[k] / tot; }
    var act = sp.act || [['stim'], ['sens'], ['ctrl'], ['ctrl', 'eff'], ['eff'], ['resp'], ['stim']], ppos = sp.pp ? sp.pp(pos) : [0, pos(1), pos(2), pos(3), pos(3), pos(4), 1];
    var lvl = sp.lvl || [78, 78, 78, 78, 98, 128, 130];
    for (i = 0; i < P.length - 1; i++) ents.push({ id: 'g' + i, type: 'link', a: 'ga' + i, b: 'ga' + (i + 1), sw: 7, col: '#3a3f63', init: { op: 0.7 } });
    for (i = 0; i < P.length; i++) ents.push({ id: 'ga' + i, type: 'dot', r: 0.1, init: { x: P[i][0], y: P[i][1], op: 0 } });
    B.forEach(function (b) {
      ents.push({ id: b[0], type: 'rect', top: 1, lab: b[5], fs: 11, base: [58, 63, 99], hi: [74, 123, 216], rx: 8, init: { x: b[1], y: b[2], w: b[3], h: b[4], op: 1, hl: 0 } });
      for (var k = 0; k < 7; k++) S(k, b[0], { hl: act[k].indexOf(b[0]) >= 0 ? 1 : 0 });
      ents.push({ id: 'd' + b[0], type: 'text', txt: sp.detail[b[0]], size: 9, col: '#dbeaf2', init: { x: b[1] + b[3] / 2, y: b[2] + 36, op: 1 } });
    });
    ents.push({ id: 'trk', type: 'rect', base: [31, 37, 71], rx: 6, init: { x: 186, y: 66, w: 28, h: 130, op: 1, hl: 0 } });
    ents.push({ id: 'band', type: 'rect', base: [47, 125, 79], line: '#8ce9b4', lw: 1, rx: 3, init: { x: 186, y: 116, w: 28, h: 30, op: 1, hl: 0 } });
    ents.push({ id: 'tLv', type: 'text', txt: sp.level, size: 9, col: '#9aa5d8', init: { x: 200, y: 62, op: 1 } });
    ents.push({ id: 'tSp', type: 'text', txt: 'set range', size: 9, col: '#8ce9b4', anchor: 'start', init: { x: 218, y: 134, op: 1 } });
    ents.push({ id: 'lv', type: 'dot', r: 8, col: '#ffd166', init: { x: 200, y: lvl[0], op: 1 } });
    for (var k2 = 0; k2 < 7; k2++) S(k2, 'lv', { y: lvl[k2] });
    for (i = 0; i < 3; i++) {
      ents.push({ id: 'sg' + i, type: 'pdot', pts: P, cum: cum, total: tot, lag: i * 0.012, c0: [255, 209, 102], c1: [255, 209, 102], init: { pos: 0, mix: 0 } });
      for (var k3 = 0; k3 < 7; k3++) S(k3, 'sg' + i, { pos: ppos[k3], mix: 0 });
    }
    if (sp.xmark) { ents.push({ id: 'xmk', type: 'text', txt: '\u2715', size: 26, col: '#ff6b81', init: { x: sp.xmark[0], y: sp.xmark[1], op: 0 } }); sp.xmark[2].forEach(function (k) { S(k, 'xmk', { op: 1 }); }); }
    var stages = sp.stages.map(function (t, k) { return { name: t[0], desc: t[1], alt: t[2], chr: t[3], cells: 'Loop step ' + (k + 1) + ' of 7' }; });
    finish(stages, st);
    return { id: sp.id, title: sp.title, blurb: sp.blurb, ents: ents, stages: stages, note: 'A simple model of a negative feedback loop. The yellow dots show the signal moving around the loop, and the yellow ball in the middle shows the level being regulated.' };
  }
  function glucoseLoop() {
    return loopProc({ id: 'glucose', title: 'Blood glucose loop', level: 'blood glucose', blurb: 'How the body keeps blood glucose in a steady range after a meal. Watch the signal go around the loop and the glucose level come back down.',
      detail: { stim: 'Blood glucose rises', sens: 'Beta cells detect it', ctrl: 'Releases insulin', eff: 'Cells take up glucose', resp: 'Glucose falls' },
      stages: [
        ['Something changes', 'After a meal, sugar from the food is absorbed and the level of glucose in the blood rises above its usual range. This change is the stimulus.', 'The yellow ball at the top of the gauge in the middle is above the green set range. The Stimulus box is lit up.', 'Blood glucose: high'],
        ['The sensor detects it', 'Beta cells in the pancreas sense that the blood glucose is too high. They are the sensors in this loop.', 'The signal dots have moved to the Sensor box on the right, which is lit up. The ball is still high.', 'Blood glucose: still high'],
        ['The control center responds', 'The same beta cells also act as the control center. They respond by releasing a hormone called insulin.', 'The dots are at the Control center box on the lower right, which is lit up.', 'Insulin is released'],
        ['A signal is sent', 'Insulin travels through the bloodstream to cells around the body. The blood carries the message from the control center to the effectors.', 'The dots are moving from the lower right box toward the Effector box at the bottom.', 'Insulin travels in the blood'],
        ['The effector acts', 'Insulin-responsive cells, such as muscle and liver cells, take glucose in from the blood and store it. These cells are the effectors. The ball starts to drop.', 'The Effector box at the bottom is lit up and the yellow ball has moved down a little.', 'Glucose is taken up and stored'],
        ['The level comes back', 'As cells take up glucose, the level in the blood falls back toward its usual range. This is the response.', 'The Response box on the left is lit up and the yellow ball is now inside the green set range.', 'Blood glucose: back in range'],
        ['The loop turns itself down', 'Now that the change has been reduced, the beta cells release less insulin. A response that cancels out the original change is called negative feedback. It keeps the level near a set range, which is homeostasis.', 'The dots have returned to the Stimulus box at the top. The ball rests in the green range.', 'Negative feedback: homeostasis']
      ] });
  }

  function brokenLoop() {
    return loopProc({ id: 'glucose-broken', title: 'Glucose loop: when it breaks', level: 'blood glucose', blurb: 'The same blood glucose loop, but one link does not work. Watch what happens when the control center cannot release enough insulin. This is a simplified model for practice, not medical information.',
      detail: { stim: 'Blood glucose rises', sens: 'Beta cells detect it', ctrl: 'Too little insulin', eff: 'Cells barely respond', resp: 'Glucose stays high' },
      act: [['stim'], ['sens'], ['ctrl'], ['ctrl'], [], [], ['stim', 'sens']],
      pp: function (pos) { return [0, pos(1), pos(2), pos(2) + 0.45 * (pos(3) - pos(2)), pos(2) + 0.45 * (pos(3) - pos(2)), pos(2) + 0.45 * (pos(3) - pos(2)), pos(1)]; },
      lvl: [78, 78, 78, 77, 76, 75, 75],
      xmark: [297, 218, [3, 4, 5, 6]],
      stages: [
        ['Something changes', 'The loop starts the same way. After a meal, blood glucose rises above its usual range.', 'The yellow ball is above the green set range and the Stimulus box is lit up.', 'Blood glucose: high'],
        ['The sensor detects it', 'The beta cells still sense that blood glucose is high. So far this step works.', 'The signal dots are at the Sensor box, which is lit up.', 'Sensor: working'],
        ['The control center responds weakly', 'Here is the problem. The control center cannot release enough insulin. In your Cell and Homeostasis study guide, this is a break between the control center and the effector.', 'The Control center box is lit up and says too little insulin.', 'Control center: not enough insulin'],
        ['The signal fades', 'With too little insulin, the message barely reaches the effector. The dots stop part of the way, and a red cross marks the broken link.', 'The dots have stopped partway between the Control center and the Effector. A red cross marks the gap.', 'Link broken: control center to effector'],
        ['The effector barely acts', 'The cells that should take up glucose get a weak signal, so they take up very little. The Effector box stays dim and the glucose level does not drop.', 'The Effector box is not lit up. The yellow ball is still above the green range.', 'Glucose is not taken up'],
        ['No response', 'Because the effector does not do its job, there is no response that lowers the blood glucose. The level stays high.', 'The Response box is not lit up and the ball is still high above the green set range.', 'Blood glucose: stays high'],
        ['The loop cannot finish', 'The sensor keeps detecting high glucose, but the loop cannot bring the level down. Negative feedback only works when every step works. A problem at one link can keep the level out of its range, so homeostasis is not kept.', 'The dots go back to the Sensor and the Stimulus. The ball is still high. The red cross is still on the broken link.', 'Homeostasis is not kept']
      ] });
  }
  function tempLoop() {
    return loopProc({ id: 'temp', title: 'Body temperature loop', level: 'body temperature', blurb: 'How the body cools itself when it gets too warm. This one goes with the Accel course, but it shows the same loop idea.',
      detail: { stim: 'Core temp rises', sens: 'Thermoreceptors', ctrl: 'Hypothalamus', eff: 'Sweat, wider vessels', resp: 'Heat loss rises' },
      stages: [
        ['Something changes', 'On a hot day or during exercise, the body gains heat and the core temperature rises above its usual range. This change is the stimulus.', 'The yellow ball at the top of the gauge is above the green set range. The Stimulus box is lit up.', 'Temperature: high'],
        ['The sensor detects it', 'Thermoreceptors, which are temperature sensors in the skin and brain, detect the change.', 'The signal dots have moved to the Sensor box on the right, which is lit up.', 'Temperature: still high'],
        ['The control center responds', 'The hypothalamus in the brain acts as the control center. It starts the responses that lose heat.', 'The dots are at the Control center box on the lower right, which is lit up.', 'Hypothalamus coordinates'],
        ['A signal is sent', 'Nerve signals travel from the brain out to the skin and the sweat glands.', 'The dots are moving from the lower right box toward the Effector box at the bottom.', 'Nerve signals travel'],
        ['The effector acts', 'Sweat glands make more sweat and blood vessels in the skin widen. These are the effectors. The ball starts to drop.', 'The Effector box at the bottom is lit up and the yellow ball has moved down a little.', 'Sweating, wider skin vessels'],
        ['The level comes back', 'More heat leaves the body, so the temperature falls back toward its usual range. This is the response.', 'The Response box on the left is lit up and the yellow ball is now inside the green set range.', 'Temperature: back in range'],
        ['The loop turns itself down', 'As the temperature returns to normal, the signals fade. A response that cancels out the original change is negative feedback. It keeps the temperature near a set range, which is homeostasis.', 'The dots have returned to the Stimulus box at the top. The ball rests in the green range.', 'Negative feedback: homeostasis']
      ] });
  }

  var PROCS = null;
  function procs() { if (!PROCS) PROCS = [build(mitosis()), build(meiosis()), build(replication()), build(protein()), build(cellcycle()), build(diffusion()), build(osmosis()), build(heart()), build(glucoseLoop()), build(brokenLoop()), build(tempLoop())]; return PROCS; }

  /* ---------- page ---------- */
  var cur = { p: 0, u: 0, play: false, speed: 1, raf: 0, last: 0, snapT: 0, done: {} };
  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, P = procs()[cur.p], reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    cancelAnimationFrame(cur.raf); cur.play = false;
    function stageIndex() { return Math.min(P.K - 1, Math.round(cur.u)); }
    setMain(ctx.pageHead('Learn', 'Animated Processes', 'Watch how cells divide, how DNA is copied, how a gene becomes a protein, how substances and blood move, and how feedback loops keep the body in balance. Press Play, or step through one stage at a time. Untimed, and every stage has a description.') +
      '<div class="tabs" role="tablist">' + procs().map(function (q, i) { return '<button role="tab" class="' + (i === cur.p ? 'active' : '') + '" aria-selected="' + (i === cur.p) + '" data-p="' + i + '">' + esc(q.title) + '</button>'; }).join('') + '</div>' +
      '<section class="card"><p class="small muted">' + esc(P.blurb) + '</p>' +
      '<svg id="an-svg" viewBox="0 0 400 260" role="img" aria-labelledby="an-alt" style="width:100%;max-width:640px;height:auto;display:block;margin:0 auto;background:#12142a;border-radius:12px"></svg>' +
      '<p id="an-alt" class="sr-only"></p>' +
      '<div class="row" style="gap:8px;margin:12px 0;flex-wrap:wrap;justify-content:center"><button id="an-restart" aria-label="Back to the start">⏮ Start</button><button id="an-prev">◀ Back</button><button id="an-play" class="primary" style="min-width:110px">▶ Play</button><button id="an-next">Next ▶</button><label class="small" for="an-speed">Speed</label><select id="an-speed"><option value="0.5">Slow</option><option value="1" selected>Normal</option><option value="2">Fast</option></select></div>' +
      '<label class="small muted" for="an-range">Position in the process</label><input id="an-range" type="range" min="0" max="' + (P.K - 1) + '" step="0.01" value="0" style="width:100%">' +
      '<div class="row" id="an-chips" style="gap:6px;flex-wrap:wrap;margin:10px 0">' + P.stages.map(function (s, i) { return '<button class="chip" data-s="' + i + '">' + (i + 1) + '. ' + esc(s.name) + '</button>'; }).join('') + '</div>' +
      '<div id="an-info" aria-live="polite"></div></section>' +
      '<p class="small muted">' + esc(P.note) + ' Pictures are not to scale.</p>');
    var svg = document.getElementById('an-svg'), range = document.getElementById('an-range'), lastStage = -1;
    function draw() {
      svg.innerHTML = frame(P, cur.u);
      range.value = cur.u;
      var k = stageIndex(), s = P.stages[k];
      range.setAttribute('aria-valuetext', 'Stage ' + (k + 1) + ' of ' + P.K + ': ' + s.name);
      Array.prototype.forEach.call(document.querySelectorAll('#an-chips .chip'), function (b, i) { b.classList.toggle('active', i === k); b.setAttribute('aria-pressed', i === k); });
      if (k !== lastStage) {
        lastStage = k;
        document.getElementById('an-alt').textContent = s.alt;
        document.getElementById('an-info').innerHTML = '<h2 style="margin:6px 0">Stage ' + (k + 1) + ' of ' + P.K + ': ' + esc(s.name) + '</h2><p>' + esc(s.desc) + '</p><div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">🧬 ' + esc(s.chr) + '</span><span class="chip">⬭ ' + esc(s.cells) + '</span></div>';
        ctx.announce.textContent = 'Stage ' + (k + 1) + ': ' + s.name;
      }
      if (cur.u >= P.K - 1 && !cur.done[P.id]) { cur.done[P.id] = 1; ctx.complete('animate'); }
    }
    function setPlay(on) {
      cur.play = on; document.getElementById('an-play').textContent = on ? '⏸ Pause' : '▶ Play'; cancelAnimationFrame(cur.raf);
      if (!on) return;
      if (cur.u >= P.K - 1) cur.u = 0;
      cur.last = performance.now(); cur.snapT = 0;
      (function tick(now) {
        if (!cur.play) return;
        var dt = (now - cur.last) / 1000; cur.last = now;
        if (reduced) { cur.snapT += dt * cur.speed; if (cur.snapT > 2.5) { cur.snapT = 0; cur.u = Math.min(P.K - 1, Math.round(cur.u) + 1); } }
        else cur.u = Math.min(P.K - 1, cur.u + dt * cur.speed * 0.5);
        draw();
        if (cur.u >= P.K - 1) { setPlay(false); return; }
        cur.raf = requestAnimationFrame(tick);
      })(performance.now());
    }
    function goStage(k) { setPlay(false); cur.u = Math.max(0, Math.min(P.K - 1, k)); draw(); }
    document.getElementById('an-play').onclick = function () { setPlay(!cur.play); };
    document.getElementById('an-next').onclick = function () { goStage(Math.floor(cur.u + 0.001) + 1); };
    document.getElementById('an-prev').onclick = function () { goStage(Math.ceil(cur.u - 0.001) - 1); };
    document.getElementById('an-restart').onclick = function () { goStage(0); };
    document.getElementById('an-speed').onchange = function (e) { cur.speed = +e.target.value; };
    range.oninput = function () { setPlay(false); cur.u = +range.value; draw(); };
    Array.prototype.forEach.call(document.querySelectorAll('#an-chips .chip'), function (b) { b.onclick = function () { goStage(+b.getAttribute('data-s')); }; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-p]'), function (b) { b.onclick = function () { cur.p = +b.getAttribute('data-p'); cur.u = 0; render(ctx); }; });
    if (reduced) document.getElementById('an-info').insertAdjacentHTML('beforebegin', '<p class="small muted">Reduced motion is on: Play moves one stage at a time.</p>');
    draw();
  }
  window.Animate = { render: render, stop: function () { cur.play = false; cancelAnimationFrame(cur.raf); }, _t: { procs: procs, frame: frame, cur: cur } };
})();
