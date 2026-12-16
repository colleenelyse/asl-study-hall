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
    ids.filter(function (e) { return e.type === 'ribo'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<ellipse cx="' + n(s.x) + '" cy="190" rx="80" ry="48" fill="#c9a7ff" fill-opacity="0.28" stroke="#c9a7ff" stroke-width="2" opacity="' + n(s.op) + '"/><text x="' + n(s.x) + '" y="231" text-anchor="middle" font-size="10" fill="#e6d6ff" opacity="' + n(s.op) + '">ribosome</text>'; });
    ids.filter(function (e) { return e.type === 'link'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) { var a = S[e.a], b = S[e.b]; out += '<line x1="' + n(a.x) + '" y1="' + n(a.y) + '" x2="' + n(b.x) + '" y2="' + n(b.y) + '" stroke="' + (e.col || '#b9c0e8') + '" stroke-width="' + (e.sw || 1.2) + '" opacity="' + n(s.op * (e.mx || 0.6)) + '"/>'; } });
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
    ids.filter(function (e) { return e.type === 'dot'; }).forEach(function (e) { var s = S[e.id]; if (s.op > 0.01) out += '<circle cx="' + n(s.x) + '" cy="' + n(s.y) + '" r="' + (e.r || 4) + '" fill="' + (e.col || '#ffd36e') + '" opacity="' + n(s.op) + '"/>'; });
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

  var PROCS = null;
  function procs() { if (!PROCS) PROCS = [build(mitosis()), build(meiosis()), build(replication()), build(protein())]; return PROCS; }

  /* ---------- page ---------- */
  var cur = { p: 0, u: 0, play: false, speed: 1, raf: 0, last: 0, snapT: 0, done: {} };
  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, P = procs()[cur.p], reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    cancelAnimationFrame(cur.raf); cur.play = false;
    function stageIndex() { return Math.min(P.K - 1, Math.round(cur.u)); }
    setMain(ctx.pageHead('Learn', 'Animated Processes', 'Watch how cells divide, how DNA is copied and how a gene becomes a protein. Press Play, or step through one stage at a time. Untimed, and every stage has a description.') +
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
