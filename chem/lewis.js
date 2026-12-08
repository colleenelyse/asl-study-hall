/* asl.cool/chem: Lewis Structures & Shapes (Chem Prep Unit 3: Lewis dot structures, VSEPR shapes, polarity).
   The usual method one step at a time; the Lewis structure is drawn once the bonds are known, and a ball-and-stick
   shape at the end. Only molecules with one central atom that follows the octet rule. */
(function () {
  'use strict';
  var C = window.Chem;
  var VAL = { H: 1, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7 };
  /* formula, name, center, outer atoms [symbol, bond order], lone pairs on the center */
  var MOLS = [
    ['CH4', 'methane', 'C', [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0], ['NH3', 'ammonia', 'N', [['H', 1], ['H', 1], ['H', 1]], 1],
    ['H2O', 'water', 'O', [['H', 1], ['H', 1]], 2], ['CO2', 'carbon dioxide', 'C', [['O', 2], ['O', 2]], 0],
    ['CCl4', 'carbon tetrachloride', 'C', [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0], ['PCl3', 'phosphorus trichloride', 'P', [['Cl', 1], ['Cl', 1], ['Cl', 1]], 1],
    ['H2S', 'hydrogen sulfide', 'S', [['H', 1], ['H', 1]], 2], ['HCN', 'hydrogen cyanide', 'C', [['H', 1], ['N', 3]], 0],
    ['CH2O', 'formaldehyde', 'C', [['O', 2], ['H', 1], ['H', 1]], 0], ['SiH4', 'silane', 'Si', [['H', 1], ['H', 1], ['H', 1], ['H', 1]], 0],
    ['PH3', 'phosphine', 'P', [['H', 1], ['H', 1], ['H', 1]], 1], ['OF2', 'oxygen difluoride', 'O', [['F', 1], ['F', 1]], 2],
    ['CS2', 'carbon disulfide', 'C', [['S', 2], ['S', 2]], 0], ['NCl3', 'nitrogen trichloride', 'N', [['Cl', 1], ['Cl', 1], ['Cl', 1]], 1],
    ['SCl2', 'sulfur dichloride', 'S', [['Cl', 1], ['Cl', 1]], 2], ['CHCl3', 'chloroform', 'C', [['H', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], 0]
  ];
  var SHAPES = ['Linear', 'Bent', 'Trigonal planar', 'Trigonal pyramidal', 'Tetrahedral'];
  var ANGLE = { Linear: '180°', Bent: 'about 105°', 'Trigonal planar': '120°', 'Trigonal pyramidal': 'about 107°', Tetrahedral: '109.5°' };
  function shapeOf(n, lp) { return n + lp === 2 ? 'Linear' : n + lp === 3 ? 'Trigonal planar' : lp === 0 ? 'Tetrahedral' : lp === 1 ? 'Trigonal pyramidal' : 'Bent'; }
  function info(m) {
    var p = C.parseFormula(m[0]), total = 0, parts = [];
    p.order.forEach(function (e) { total += VAL[e] * p.atoms[e]; parts.push(p.atoms[e] + ' ' + e + ' × ' + VAL[e]); });
    var outer = m[3], n = outer.length, outerLP = 0;
    outer.forEach(function (o) { if (o[0] !== 'H') outerLP += 6; });
    var left = total - 2 * n - outerLP, around = 2 * n + left, maxBo = Math.max.apply(null, outer.map(function (o) { return o[1]; }));
    var same = outer.every(function (o) { return o[0] === outer[0][0]; }), polar = m[4] > 0 || !same;
    return { p: p, total: total, parts: parts, n: n, outerLP: outerLP, left: left, around: around, maxBo: maxBo, shape: shapeOf(n, m[4]), polar: polar, same: same };
  }
  /* the Lewis structure: center in the middle, outer atoms right, left, below, above; dots for lone pairs */
  function lewis(m) {
    var W = 260, H = 200, cx = W / 2, cy = H / 2, L = 66, out = [], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var n = m[3].length, used = n === 3 ? [0, 1, 2] : n === 2 ? [0, 1] : [0, 1, 2, 3];
    function txt(x, y, s) { return '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" font-size="24" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + s + '</text>'; }
    function pair(x, y, d) { var px = -d[1] * 5, py = d[0] * 5; return '<circle cx="' + (x + px) + '" cy="' + (y + py) + '" r="3.2" fill="#f5c537"/><circle cx="' + (x - px) + '" cy="' + (y - py) + '" r="3.2" fill="#f5c537"/>'; }
    m[3].forEach(function (o, i) {
      var d = dirs[used[i]], x = cx + d[0] * L, y = cy + d[1] * L, k = o[1];
      for (var j = 0; j < k; j++) {
        var off = (j - (k - 1) / 2) * 7, ox = -d[1] * off, oy = d[0] * off;
        out.push('<line x1="' + (cx + d[0] * 16 + ox) + '" y1="' + (cy + d[1] * 16 + oy) + '" x2="' + (x - d[0] * 16 + ox) + '" y2="' + (y - d[1] * 16 + oy) + '" stroke="#a685f2" stroke-width="3" stroke-linecap="round"/>');
      }
      out.push(txt(x, y, o[0]));
      if (o[0] !== 'H') {
        var lp = (8 - 2 * k) / 2, sides = [d, [-d[1], d[0]], [d[1], -d[0]]];
        for (var q = 0; q < lp; q++) { var s = sides[q]; out.push(pair(x + s[0] * 19, y + s[1] * 19, s)); }
      }
    });
    var free = [0, 1, 2, 3].filter(function (i) { return used.indexOf(i) < 0; });
    if (n === 2 && m[4] === 2) free = [2, 3];
    for (var q2 = 0; q2 < m[4]; q2++) { var d2 = dirs[free[q2]]; out.push(pair(cx + d2[0] * 19, cy + d2[1] * 19, d2)); }
    out.push(txt(cx, cy, m[2]));
    return '<svg class="lewis" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Lewis structure of ' + m[0] + '">' + out.join('') + '</svg>';
  }
  /* ball-and-stick picture of the shape */
  function model(m, shape, arrows) {
    var W = 240, H = 200, cx = 120, cy = 100, L = 62, pts, lobes = [];
    var D = function (a, s) { return [cx + Math.cos(a * Math.PI / 180) * L * (s || 1), cy + Math.sin(a * Math.PI / 180) * L * (s || 1)]; };
    if (shape === 'Linear') pts = [D(0), D(180)];
    else if (shape === 'Bent') { pts = [D(38), D(142)]; cy -= 0; lobes = [D(-45, 0.62), D(-135, 0.62)]; }
    else if (shape === 'Trigonal planar') pts = [D(-90), D(30), D(150)];
    else if (shape === 'Trigonal pyramidal') { pts = [D(140, 0.95), D(40, 0.95), [cx, cy + L * 0.75]]; lobes = [D(-90, 0.6)]; }
    else pts = [D(-90), D(150, 0.95), D(30, 0.95), [cx + 8, cy + L * 0.8]];
    var outer = m[3].map(function (o) { return o[0]; }), h = '';
    lobes.forEach(function (p) { h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="15" ry="22" fill="rgba(245,197,55,.25)" stroke="#f5c537" stroke-dasharray="3 3" transform="rotate(' + (Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI + 90) + ' ' + p[0] + ' ' + p[1] + ')"/>'; });
    pts.forEach(function (p) { h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>'; });
    var arr = '';
    if (arrows) m[3].forEach(function (o, i) {
      var a = C.ptBy[m[2]].en, b = C.ptBy[o[0]].en; if (Math.abs(a - b) < 0.5) return;
      var p0 = [cx, cy], p1 = pts[i], dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.sqrt(dx * dx + dy * dy), ux = dx / len, uy = dy / len, nx = -uy * 15, ny = ux * 15;
      var from = b > a ? 0.3 : 0.85, to = b > a ? 0.85 : 0.3, x1 = cx + dx * from + nx, y1 = cy + dy * from + ny, x2 = cx + dx * to + nx, y2 = cy + dy * to + ny, sx = (x2 - x1) / len / Math.abs(to - from), sy = (y2 - y1) / len / Math.abs(to - from);
      arr += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (x2 - sx * 7).toFixed(1) + '" y2="' + (y2 - sy * 7).toFixed(1) + '" stroke="#f2668b" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' ' + (x2 - sx * 11 - sy * 6).toFixed(1) + ',' + (y2 - sy * 11 + sx * 6).toFixed(1) + ' ' + (x2 - sx * 11 + sy * 6).toFixed(1) + ',' + (y2 - sy * 11 - sx * 6).toFixed(1) + '" fill="#f2668b"/>' +
        '<line x1="' + (x1 - sy * 6 + sx * 4).toFixed(1) + '" y1="' + (y1 + sx * 6 + sy * 4).toFixed(1) + '" x2="' + (x1 + sy * 6 + sx * 4).toFixed(1) + '" y2="' + (y1 - sx * 6 + sy * 4).toFixed(1) + '" stroke="#f2668b" stroke-width="3" stroke-linecap="round"/>';
    });
    if (arrows) {
      var same = m[3].every(function (o) { return o[0] === m[3][0][0]; }), sx0 = 0, sy0 = 0;
      m[3].forEach(function (o, i) { var a = C.ptBy[m[2]].en, b = C.ptBy[o[0]].en; if (Math.abs(a - b) < 0.5) return; var k = b > a ? 1 : -1, dx = pts[i][0] - cx, dy = pts[i][1] - cy, l = Math.sqrt(dx * dx + dy * dy); sx0 += k * dx / l; sy0 += k * dy / l; });
      var mag = Math.sqrt(sx0 * sx0 + sy0 * sy0);
      if (!(same && m[4] === 0) && mag > 0.3) {
        var ux0 = sx0 / mag, uy0 = sy0 / mag, bx = W - 34, by = 46, ax0 = bx - ux0 * 24, ay0 = by - uy0 * 24, ax1 = bx + ux0 * 24, ay1 = by + uy0 * 24;
        arr += '<line x1="' + ax0.toFixed(1) + '" y1="' + ay0.toFixed(1) + '" x2="' + (ax1 - ux0 * 10).toFixed(1) + '" y2="' + (ay1 - uy0 * 10).toFixed(1) + '" stroke="#f2668b" stroke-width="7" stroke-linecap="round"/>' +
          '<polygon points="' + ax1.toFixed(1) + ',' + ay1.toFixed(1) + ' ' + (ax1 - ux0 * 16 - uy0 * 10).toFixed(1) + ',' + (ay1 - uy0 * 16 + ux0 * 10).toFixed(1) + ' ' + (ax1 - ux0 * 16 + uy0 * 10).toFixed(1) + ',' + (ay1 - uy0 * 16 - ux0 * 10).toFixed(1) + '" fill="#f2668b"/>' +
          '<text x="' + bx + '" y="' + (by + 42) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f2668b" font-family="system-ui,sans-serif">net pull</text>';
      }
    }
    var order = pts.map(function (p, i) { return i; }).sort(function (a, b) { return pts[a][1] - pts[b][1]; });
    var front = shape === 'Tetrahedral' ? 3 : shape === 'Trigonal pyramidal' ? 2 : -1;
    order.forEach(function (i) { if (i !== front) h += C.ball(outer[i], pts[i][0], pts[i][1], outer[i] === 'H' ? 13 : 18, true); });
    h += C.ball(m[2], cx, cy, 22, true);
    if (front >= 0) h += C.ball(outer[front], pts[front][0], pts[front][1], outer[front] === 'H' ? 15 : 20, true);
    h += arr;
    return '<svg class="lewis" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + shape + ' shape">' + h + '</svg>';
  }
  var uid = 0;
  function prob(m) {
    var I = info(m), id = 'lw' + (++uid), lpWord = function (k) { return k + ' lone pair' + (k === 1 ? '' : 's'); };
    var elems = I.p.order, outerNames = m[3].map(function (o) { return o[0]; });
    var needWhy = I.around === 8 ? 'The center has ' + I.n + ' bonds × 2 = ' + 2 * I.n + (I.left ? ' + ' + I.left + ' leftover = 8' : ' = 8') + '. Done: <b>all single bonds</b>.'
      : 'The center has only ' + I.around + ' electrons. Move lone pairs from the outer atom' + (I.maxBo === 3 ? '' : 's') + ' in to share: ' + m[3].filter(function (o) { return o[1] > 1; }).map(function (o) { return (o[1] === 2 ? 'a double bond to ' : 'a triple bond to ') + o[0]; }).join(' and ') + '. Now everyone has 8.';
    var bondAns = I.around === 8 ? 'Yes, it already has 8 (all single bonds)' : I.maxBo === 3 ? 'No: make a triple bond' : 'No: make double bonds';
    return {
      intro: '<p class="given-line">Draw the Lewis structure of <b>' + C.fmt(m[0]) + '</b> (' + m[1] + ') and find its shape.</p><div class="art center" id="' + id + '"></div>',
      steps: [
        { type: 'num', label: 'Valence electrons:', q: 'Add up the <b>valence electrons</b> of every atom in ' + C.fmt(m[0]) + '. (Count the electrons on each yellow outer ring, then multiply by how many of that atom.)', art: '<div class="valrow">' + elems.map(function (e) { return '<figure>' + C.valencePic(e, 136) + '<figcaption>' + I.p.atoms[e] + ' × ' + e + ' (' + VAL[e] + ' each)</figcaption></figure>'; }).join('') + '</div>', ans: I.total,
          fb: function (v) { return v === elems.reduce(function (a, e) { return a + VAL[e]; }, 0) ? 'Remember to count EVERY atom. ' + C.fmt(m[0]) + ' has more than one of some atoms.' : 'Use the group number: H 1, C and Si 4, N and P 5, O and S 6, F and Cl 7.'; },
          hint: 'Valence electrons: H 1, C 4, N 5, O 6, F 7 (same group = same number). Multiply by how many of each atom.', why: I.parts.join(' + ').replace(/ × /g, '×') + ' = <b>' + I.total + '</b>' },
        { type: 'choice', label: 'Central atom:', q: 'Which atom goes in the <b>middle</b>?', cols: Math.min(elems.length, 3),
          opts: C.opts(m[2], elems.filter(function (e) { return e !== m[2]; }).map(function (e) { return { h: e, fb: e === 'H' ? 'Hydrogen only makes one bond, so it is never in the middle.' : 'The center is usually the atom there is only one of, and the one that can make the most bonds.' }; })),
          hint: 'H is never in the middle. The central atom is usually the one there is just one of (and it is often C).', why: m[2] + ' goes in the middle with ' + outerNames.join(', ') + ' around it.' },
        { type: 'num', label: 'Left for the center:', q: 'Connect each outer atom to ' + m[2] + ' with a single bond (2 electrons each). Then give each outer atom a full shell (8, but only 2 for H). How many electrons are <b>left over</b>?', ans: I.left,
          fb: function (v) { return 'Start with ' + I.total + '. Subtract 2 for each of the ' + I.n + ' bonds, then 6 more for each outer atom that isn’t H.'; },
          hint: I.total + ' − ' + 2 * I.n + ' (bonds)' + (I.outerLP ? ' − ' + I.outerLP + ' (lone pairs on the outer atoms)' : '') + ' = ?', why: I.total + ' − ' + 2 * I.n + (I.outerLP ? ' − ' + I.outerLP : '') + ' = <b>' + I.left + '</b>' + (I.left ? ', which go on ' + m[2] + ' as ' + lpWord(I.left / 2) + '.' : '. Nothing is left for the center.') },
        { type: 'choice', label: 'Full shell?', q: 'Count the electrons around ' + m[2] + ' (each bond counts 2). Does it have 8?', cols: 1,
          opts: C.opts(bondAns, ['Yes, it already has 8 (all single bonds)', 'No: make double bonds', 'No: make a triple bond'].filter(function (x) { return x !== bondAns; }).map(function (x) { return { h: x, fb: 'Count: ' + I.n + ' bonds × 2' + (I.left ? ' + ' + I.left : '') + ' = ' + I.around + '. Each double bond adds 2 more; a triple adds 4.' }; })),
          hint: 'Count: ' + I.n + ' bonds × 2' + (I.left ? ' + ' + I.left + ' leftover' : '') + '. If it is short of 8, turn outer lone pairs into double (or triple) bonds.',
          why: needWhy, after: function () { var el = document.getElementById(id); if (el) el.innerHTML = lewis(m) + '<div class="tsub" style="align-self:center">Yellow dots = lone pairs<br>Purple lines = bonds (2 electrons each)</div>'; } },
        { type: 'num', label: 'Lone pairs on ' + m[2] + ':', q: 'Look at the Lewis structure. How many <b>lone pairs</b> are on the central atom (' + m[2] + ')?', ans: m[4],
          hint: 'Count only the dot pairs right next to ' + m[2] + ', not the ones on the outer atoms.', why: m[2] + ' has ' + lpWord(m[4]) + '.' },
        { type: 'num', label: 'Electron groups:', q: 'How many <b>electron groups</b> are around ' + m[2] + '? (Each bonded atom counts as 1, even with a double or triple bond. Each lone pair counts as 1.)', ans: I.n + m[4],
          fb: function (v) { return v === I.n + m[4] + (I.maxBo - 1) ? 'A double or triple bond still counts as ONE group.' : 'Count the atoms attached to ' + m[2] + ', then add its lone pairs.'; },
          hint: I.n + ' bonded atoms + ' + lpWord(m[4]) + ' = ?', why: I.n + ' bonded atom' + (I.n > 1 ? 's' : '') + ' + ' + lpWord(m[4]) + ' = <b>' + (I.n + m[4]) + ' groups</b>.' },
        { type: 'choice', label: 'Shape:', q: 'Electron groups push as far apart as they can. What is the <b>shape</b>?', cols: 2,
          opts: C.opts(I.shape, SHAPES.filter(function (s) { return s !== I.shape; }).map(function (s) { return { h: s, fb: s === 'Tetrahedral' && m[4] ? 'Lone pairs push, but you can’t see them. Name the shape by the ATOMS only.' : 'Use the chart: groups and lone pairs.' }; })),
          hint: '2 groups → linear. 3 groups → trigonal planar. 4 groups: 0 lone pairs → tetrahedral, 1 → trigonal pyramidal, 2 → bent.',
          why: (I.n + m[4]) + ' groups with ' + lpWord(m[4]) + ' → <b>' + I.shape.toLowerCase() + '</b> (' + ANGLE[I.shape] + ').', after: function () { var el = document.getElementById(id); if (el) el.innerHTML += '<div>' + model(m, I.shape) + '</div>'; } },
        { type: 'choice', label: 'Polarity:', q: 'Is the molecule <b>polar</b> or <b>nonpolar</b>?', cols: 2,
          opts: C.opts(I.polar ? 'Polar' : 'Nonpolar', [{ h: I.polar ? 'Nonpolar' : 'Polar', fb: I.polar ? 'Is it perfectly balanced? Look for lone pairs on the center, or different outer atoms.' : 'Every pull is the same and evenly spaced, so the pulls cancel.' }]),
          hint: 'Nonpolar: no lone pairs on the center AND all outer atoms the same (the pulls cancel). Otherwise, polar.',
          why: I.polar ? (m[4] ? 'The lone pair' + (m[4] > 1 ? 's' : '') + ' on ' + m[2] + ' make' + (m[4] > 1 ? '' : 's') + ' it lopsided, so the pulls don’t cancel → <b>polar</b>.' : 'The outer atoms are different (' + outerNames.join(', ') + '), so the pulls don’t cancel → <b>polar</b>.') : 'All outer atoms are the same and evenly spread, so the pulls cancel → <b>nonpolar</b>.' }
      ],
      done: '<div class="final">' + C.fmt(m[0]) + ': ' + I.shape.toLowerCase() + ', ' + (I.polar ? 'polar' : 'nonpolar') + '</div>'
    };
  }
  C.LEWIS = { MOLS: MOLS, model: model, shapeOf: shapeOf };
  var exN = 0, EX = ['H2O', 'CO2', 'NH3', 'CH4'];
  C.ACT_LEWIS = {
    id: 'lewis', title: 'Lewis Structures & Shapes', icon: '🔗', unit: [3], blurb: 'Count electrons, draw the Lewis structure, then find the shape and polarity.',
    example: function () { var f = EX[exN++ % EX.length]; return prob(MOLS.filter(function (m) { return m[0] === f; })[0]); },
    make: function () { return prob(C.pick(MOLS)); },
    ref: '<details class="card help"><summary>Cheat sheet: Lewis structures and shapes</summary><ol>' +
      '<li>Add up the valence electrons (H 1, C 4, N 5, O 6, F and Cl 7).</li><li>Put the central atom in the middle (never H).</li>' +
      '<li>Single bonds to each outer atom, then fill outer atoms to 8 (H gets 2). Leftovers go on the center.</li>' +
      '<li>Center short of 8? Turn outer lone pairs into double or triple bonds.</li></ol>' +
      '<table class="dtab"><tr><th>Groups</th><th>Lone pairs on center</th><th>Shape</th><th>Angle</th></tr>' +
      '<tr><td>2</td><td>0</td><td>Linear</td><td>180°</td></tr><tr><td>3</td><td>0</td><td>Trigonal planar</td><td>120°</td></tr>' +
      '<tr><td>4</td><td>0</td><td>Tetrahedral</td><td>109.5°</td></tr><tr><td>4</td><td>1</td><td>Trigonal pyramidal</td><td>≈107°</td></tr><tr><td>4</td><td>2</td><td>Bent</td><td>≈105°</td></tr></table>' +
      '<p>Polar or nonpolar: lone pairs on the center, or different outer atoms → <b>polar</b>. Same outer atoms, evenly spread, no lone pairs on the center → <b>nonpolar</b>.</p></details>'
  };
})();
