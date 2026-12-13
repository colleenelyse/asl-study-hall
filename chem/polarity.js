/* asl.cool/chem: Bond Polarity (Chem Prep Unit 3.1). Look up electronegativity, find the difference, name the bond
   (nonpolar covalent / polar covalent / ionic) and say which atom pulls the electrons closer. Cutoffs: under 0.5 nonpolar,
   0.5 to 1.7 polar, over 1.7 ionic. Bonds close to a cutoff are left out, so a class chart with slightly different
   cutoffs (or one-decimal values) still gives the same answer. */
(function () {
  'use strict';
  var C = window.Chem;
  var BONDS = [
    ['H', 'H'], ['Cl', 'Cl'], ['O', 'O'], ['N', 'N'], ['F', 'F'], ['Br', 'Br'], ['I', 'I'], ['C', 'H'], ['C', 'S'], ['P', 'H'], ['S', 'H'], ['C', 'C'],
    ['O', 'H'], ['N', 'H'], ['C', 'O'], ['C', 'Cl'], ['H', 'Cl'], ['C', 'F'], ['H', 'Br'], ['S', 'O'], ['P', 'Cl'], ['P', 'O'], ['N', 'F'], ['S', 'F'],
    ['Na', 'Cl'], ['K', 'F'], ['Mg', 'O'], ['Li', 'F'], ['Ca', 'Cl'], ['Na', 'F'], ['K', 'Br'], ['Ca', 'O'], ['Li', 'Cl'], ['Ba', 'O'], ['Mg', 'Cl'], ['K', 'Cl']
  ];
  function en(s) { return C.ptBy[s].en; }
  function diff(b) { return Math.abs(en(b[0]) - en(b[1])); }
  function kind(d) { return d < 0.5 ? 'non' : d <= 1.7 ? 'polar' : 'ionic'; }
  var NAME = { non: 'Nonpolar covalent', polar: 'Polar covalent', ionic: 'Ionic' };
  /* keep only bonds well inside a band */
  BONDS = BONDS.filter(function (b) { var d = diff(b); return !((d > 0.4 && d < 0.6) || (d > 1.5 && d < 2.0)); });
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function pic(b) {
    var a = b[0], c = b[1], d = diff(b), k = kind(d), W = 300, H = 150, cy = 70, x1 = 105, x2 = 195;
    var neg = en(a) >= en(c) ? a : c, toRight = neg === c;
    var shift = k === 'non' ? 0 : k === 'polar' ? 22 : 40, cx = (x1 + x2) / 2 + (toRight ? shift : -shift);
    var h = '';
    if (k === 'ionic') {
      h += C.ball(a, x1 - 12, cy, 30, true) + C.ball(c, x2 + 12, cy, 30, true);
      var pa = en(a) < en(c) ? '+' : '−', pc = pa === '+' ? '−' : '+';
      h += '<text x="' + (x1 + 18) + '" y="' + (cy - 26) + '" font-size="20" font-weight="900" fill="' + (pa === '+' ? '#f2668b' : '#4ab0f5') + '">' + pa + '</text>';
      h += '<text x="' + (x2 + 42) + '" y="' + (cy - 26) + '" font-size="20" font-weight="900" fill="' + (pc === '+' ? '#f2668b' : '#4ab0f5') + '">' + pc + '</text>';
      h += '<text x="150" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="#a4aaca" font-family="system-ui,sans-serif">The electron moves all the way over: two ions.</text>';
      /* the electron hops from the weaker atom to the stronger one, again and again */
      var from = toRight ? x1 + 14 : x2 - 14, to = toRight ? x2 - 10 : x1 + 10;
      h += '<circle r="6" cy="' + (cy - 4) + '" fill="#60a5fa" stroke="#fff" stroke-width="1.8"><animate attributeName="cx" values="' + from + ';' + from + ';' + to + ';' + to + '" keyTimes="0;.25;.55;1" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;1;1;0" keyTimes="0;.25;.55;.92;1" dur="3s" repeatCount="indefinite"/></circle>';
    } else {
      h += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (68 - shift / 3) + '" ry="34" fill="rgba(166,133,242,.28)" stroke="rgba(166,133,242,.6)" stroke-dasharray="4 4"/>';
      h += C.ball(a, x1, cy, 26, true) + C.ball(c, x2, cy, 26, true);
      /* the shared pair in a tug-of-war: it hangs out where the pull is stronger */
      var amp = k === 'non' ? 26 : 16, pc = cx + (toRight ? 1 : -1) * (k === 'non' ? 0 : 14);
      [[-1, 0], [1, 0.8]].forEach(function (e) {
        var y0 = cy + e[0] * 5;
        h += '<circle r="5" cy="' + y0 + '" cx="' + pc + '" fill="#60a5fa" stroke="#fff" stroke-width="1.8"><animate attributeName="cx" values="' + (pc - amp) + ';' + (pc + amp) + ';' + (pc - amp) + '" dur="1.8s" begin="' + e[1] + 's" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" keyTimes="0;.5;1"/></circle>';
      });
      if (k === 'polar') {
        var lx = toRight ? x1 : x2, rx = toRight ? x2 : x1;
        h += '<text x="' + lx + '" y="' + (cy - 38) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#f2668b" font-family="system-ui,sans-serif">δ+</text>';
        h += '<text x="' + rx + '" y="' + (cy - 38) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#4ab0f5" font-family="system-ui,sans-serif">δ−</text>';
        /* dipole arrow: crossed tail at δ+, head at δ− */
        var ay = cy + 50, s = toRight ? 1 : -1, t0 = lx - 10 * s, t1 = rx + 4 * s;
        h += '<line x1="' + t0 + '" y1="' + ay + '" x2="' + t1 + '" y2="' + ay + '" stroke="#f5c537" stroke-width="3"/>' +
          '<line x1="' + (t0 + 12 * s) + '" y1="' + (ay - 8) + '" x2="' + (t0 + 12 * s) + '" y2="' + (ay + 8) + '" stroke="#f5c537" stroke-width="3"/>' +
          '<path d="M' + (t1 + 6 * s) + ' ' + ay + ' L' + (t1 - 8 * s) + ' ' + (ay - 7) + ' L' + (t1 - 8 * s) + ' ' + (ay + 7) + 'Z" fill="#f5c537"/>';
      } else {
        h += '<text x="150" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="#a4aaca" font-family="system-ui,sans-serif">Shared evenly: no δ+ or δ−.</text>';
      }
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:100%;height:auto" role="img" aria-label="' + a + '–' + c + ' bond: ' + NAME[k] + '">' + h + '</svg>';
  }
  function look(s) { return 'Open the 🧪 Periodic Table, pick <b>Electronegativity</b>, and tap ' + s + '. It is <b>' + en(s).toFixed(2) + '</b>.'; }
  function bondProb(b) {
    if (!b) { b = C.pick(BONDS).slice(); if (Math.random() < 0.5) b.reverse(); }
    var a = b[0], c = b[1], same = a === c, d = diff(b), k = kind(d), neg = en(a) >= en(c) ? a : c, pos = neg === a ? c : a;
    var steps = [
      { type: 'num', label: 'Electronegativity of ' + a + ':', q: 'Look up the <b>electronegativity</b> of <b>' + C.ptBy[a].n + ' (' + a + ')</b>.', ans: en(a), tol: 0.06, hint: look(a), why: a + ' = <b>' + en(a).toFixed(2) + '</b>' }
    ];
    if (!same) steps.push({ type: 'num', label: 'Electronegativity of ' + c + ':', q: 'Now look up <b>' + C.ptBy[c].n + ' (' + c + ')</b>.', ans: en(c), tol: 0.06, hint: look(c), why: c + ' = <b>' + en(c).toFixed(2) + '</b>' });
    steps.push({ type: 'num', label: 'Difference:', q: same ? 'Both atoms are ' + a + '. What is the <b>difference</b> in electronegativity?' : 'Subtract: <b>bigger − smaller</b>. What is the difference?', ans: d, tol: 0.11,
      hint: same ? 'Same atom, same number. What is a number minus itself?' : 'Big minus small: ' + Math.max(en(a), en(c)).toFixed(2) + ' − ' + Math.min(en(a), en(c)).toFixed(2) + '.',
      fb: function (v) { return v < 0 ? 'Always subtract the smaller one from the bigger one, so the difference is never negative.' : ''; },
      why: same ? '0. The same atom pulls the same amount.' : Math.max(en(a), en(c)).toFixed(2) + ' − ' + Math.min(en(a), en(c)).toFixed(2) + ' = <b>' + f2(d) + '</b>' });
    steps.push({ type: 'choice', label: 'Bond type:', q: 'A difference of <b>' + f2(d) + '</b> means the bond is…', cols: 3,
      opts: C.opts(NAME[k], ['non', 'polar', 'ionic'].filter(function (x) { return x !== k; }).map(function (x) {
        return { h: NAME[x], fb: 'Use the cutoffs: under 0.5 = nonpolar covalent, 0.5 to 1.7 = polar covalent, over 1.7 = ionic.' }; })),
      hint: 'Under 0.5: nonpolar covalent (shared evenly). 0.5 to 1.7: polar covalent (shared unevenly). Over 1.7: ionic (electrons transferred).',
      why: k === 'non' ? 'Under 0.5: the electrons are shared (about) <b>evenly</b>.' : k === 'polar' ? 'Between 0.5 and 1.7: the electrons are shared, but <b>unevenly</b>.' : 'Over 1.7: one atom takes the electron. That makes <b>ions</b>.' });
    if (k === 'polar') steps.push({ type: 'choice', label: 'Partial charges:', q: 'Which atom gets the <b>δ−</b> (partial negative) end?', cols: 2,
      opts: C.opts(neg, [{ h: pos, fb: 'The atom with the HIGHER electronegativity pulls the shared electrons closer. Electrons are negative.' }]),
      hint: 'Higher electronegativity = pulls the shared electrons closer = δ−.',
      why: neg + ' has the higher electronegativity, so the shared electrons spend more time near it: ' + neg + ' is <b>δ−</b> and ' + pos + ' is <b>δ+</b>. The dipole arrow points toward ' + neg + '.' });
    if (k === 'ionic') steps.push({ type: 'choice', label: 'Which ion?', q: 'Which atom becomes the <b>negative</b> ion?', cols: 2,
      opts: C.opts(neg, [{ h: pos, fb: 'The atom with the HIGHER electronegativity takes the electron. Gaining an electron makes it negative.' }]),
      hint: 'Higher electronegativity = takes the electron = negative ion. (It is usually the nonmetal.)',
      why: neg + ' takes the electron and becomes negative. ' + pos + ' loses it and becomes positive.' });
    return {
      intro: '<p class="given-line">What kind of bond is <b>' + a + '–' + c + '</b>?</p>',
      steps: steps,
      done: '<div class="art center">' + pic(b) + '</div><div class="final">' + a + '–' + c + ': ' + NAME[k] + ' (difference ' + f2(d) + ')</div>'
    };
  }
  function compareProb(pair) {
    if (!pair) {
      var tries = 0;
      do { pair = C.shuffle(BONDS.filter(function (b) { return b[0] !== b[1]; })).slice(0, 2); tries++; }
      while (tries < 50 && (Math.abs(diff(pair[0]) - diff(pair[1])) < 0.3 || kind(diff(pair[0])) === 'ionic' && kind(diff(pair[1])) === 'ionic'));
    }
    var lab = function (b) { return b[0] + '–' + b[1]; };
    var more = diff(pair[0]) > diff(pair[1]) ? pair[0] : pair[1], less = more === pair[0] ? pair[1] : pair[0];
    return {
      intro: '<p class="given-line">Which bond is <b>more polar</b>: <b>' + lab(pair[0]) + '</b> or <b>' + lab(pair[1]) + '</b>?</p>',
      steps: [
        { type: 'num', label: lab(pair[0]) + ' difference:', q: 'Find the electronegativity <b>difference</b> for <b>' + lab(pair[0]) + '</b>.', ans: diff(pair[0]), tol: 0.11,
          hint: pair[0][0] + ' = ' + en(pair[0][0]).toFixed(2) + ', ' + pair[0][1] + ' = ' + en(pair[0][1]).toFixed(2) + '. Big minus small.', why: '<b>' + f2(diff(pair[0])) + '</b>' },
        { type: 'num', label: lab(pair[1]) + ' difference:', q: 'Now <b>' + lab(pair[1]) + '</b>.', ans: diff(pair[1]), tol: 0.11,
          hint: pair[1][0] + ' = ' + en(pair[1][0]).toFixed(2) + ', ' + pair[1][1] + ' = ' + en(pair[1][1]).toFixed(2) + '. Big minus small.', why: '<b>' + f2(diff(pair[1])) + '</b>' },
        { type: 'choice', label: 'More polar:', q: 'Which bond is <b>more polar</b>?', cols: 2,
          opts: C.opts(lab(more), [{ h: lab(less), fb: 'The bigger the difference, the more unevenly the electrons are shared.' }]),
          hint: 'Bigger difference = more polar.', why: lab(more) + ' has the bigger difference (' + f2(diff(more)) + ' vs. ' + f2(diff(less)) + '), so it is more polar.' }
      ],
      done: '<div class="art center">' + pic(more) + pic(less) + '</div><div class="final">' + lab(more) + ' is more polar.</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-polarity', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  /* ---------- Accel 3.3: the whole molecule, from its shape and symmetry ---------- */
  var MOLP = ['CH4', 'NH3', 'H2O', 'CO2', 'CCl4', 'PCl3', 'CH2O', 'SiH4', 'OF2', 'CS2', 'SCl2', 'CHCl3'];
  /* adding the pulls, acted out tip to tail: each polar bond's pull (length = its electronegativity difference, color =
     the outer atom) is laid down starting where the last one ended. Back at the start = they cancel (nonpolar);
     a gap left over = the net pull (polar). Uses the real 3D directions, seen at a slant. 8 s loop. */
  function dir3(shape, i) {
    var R = function (a, Y) { var r = Math.sqrt(1 - Y * Y), X = r * Math.cos(a * Math.PI / 180), Z = r * Math.sin(a * Math.PI / 180); return [X + 0.25 * Z, Y + 0.45 * Z]; };
    var A = function (a) { return [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; };
    if (shape === 'Linear') return A([0, 180][i]);
    if (shape === 'Bent') return A([38, 142][i]);
    if (shape === 'Trigonal planar') return A([-90, 30, 150][i]);
    if (shape === 'Trigonal pyramidal') return R([210, -30, 90][i], 1 / 3);
    return i === 0 ? [0, -1] : R([210, -30, 90][i - 1], 1 / 3);
  }
  function sumPic(m, shape) {
    var W = 220, H = 210, D = 8, vs = [], cen = en(m[2]);
    m[3].forEach(function (o, i) {
      var d = Math.abs(en(o[0]) - cen); if (d < 0.5) return;
      var u = dir3(shape, i), s = en(o[0]) > cen ? 1 : -1, L = 34 * d;
      vs.push({ x: u[0] * L * s, y: u[1] * L * s, c: C.col(o[0]), lab: m[2] + '–' + o[0] });
    });
    if (!vs.length) return '';
    var px = [0], py = [0]; vs.forEach(function (v, i) { px.push(px[i] + v.x); py.push(py[i] + v.y); });
    var bw0 = Math.max.apply(null, px) - Math.min.apply(null, px), bh0 = Math.max.apply(null, py) - Math.min.apply(null, py), mx = Math.max.apply(null, vs.map(function (v) { return Math.hypot(v.x, v.y); }));
    var sc = Math.min(72 / mx, 170 / Math.max(1, bw0), 130 / Math.max(1, bh0));
    vs.forEach(function (v) { v.x *= sc; v.y *= sc; }); px = [0]; py = [0]; vs.forEach(function (v, i) { px.push(px[i] + v.x); py.push(py[i] + v.y); });
    var x0 = Math.min.apply(null, px), x1 = Math.max.apply(null, px), y0 = Math.min.apply(null, py), y1 = Math.max.apply(null, py);
    var ox = W / 2 - (x0 + x1) / 2, oy = 112 - (y0 + y1) / 2, net = Math.hypot(px[vs.length], py[vs.length]), polar = net > 12;
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function head(x, y, ux, uy, col, sz) { return '<polygon points="' + x.toFixed(1) + ',' + y.toFixed(1) + ' ' + (x - ux * sz - uy * sz * 0.6).toFixed(1) + ',' + (y - uy * sz + ux * sz * 0.6).toFixed(1) + ' ' + (x - ux * sz + uy * sz * 0.6).toFixed(1) + ',' + (y - uy * sz - ux * sz * 0.6).toFixed(1) + '" fill="' + col + '"/>'; }
    var h = '<circle cx="' + (ox).toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="4" fill="#eef0fa"/><text x="' + (ox - 8).toFixed(1) + '" y="' + (oy - 8).toFixed(1) + '" text-anchor="end" font-size="10" fill="#a4aaca" font-family="system-ui,sans-serif">start</text>';
    vs.forEach(function (v, i) {
      var nud = shape === 'Linear' && i === 1 ? 9 : 0, t0 = 0.5 + i * 0.95, ax = ox + px[i], ay = oy + py[i] + nud, bx = ox + px[i + 1], by = oy + py[i + 1] + nud, l = Math.hypot(v.x, v.y), ux = v.x / l, uy = v.y / l;
      h += '<g opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, t0, t0 + 0.05, D - 0.4, D - 0.3, D]) +
        '<line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" stroke="' + v.c + '" stroke-width="4" stroke-linecap="round">' +
        an('x2', [ax, ax, bx - ux * 8, bx - ux * 8].map(function (q) { return q.toFixed(1); }), [0, t0, t0 + 0.6, D]) + an('y2', [ay, ay, by - uy * 8, by - uy * 8].map(function (q) { return q.toFixed(1); }), [0, t0, t0 + 0.6, D]) + '</line>' +
        '<g opacity="0">' + an('opacity', [0, 0, 1, 1], [0, t0 + 0.55, t0 + 0.6, D]) + head(bx, by, ux, uy, v.c, 10) + '</g></g>';
    });
    var tN = 0.5 + vs.length * 0.95 + 0.2, ex = ox + px[vs.length], ey = oy + py[vs.length];
    if (polar) {
      var nx = (ex - ox) / net, ny = (ey - oy) / net;
      h += '<g opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tN, tN + 0.3, D - 0.4, D - 0.3, D]) + '<line x1="' + ox.toFixed(1) + '" y1="' + oy.toFixed(1) + '" x2="' + (ex - nx * 12).toFixed(1) + '" y2="' + (ey - ny * 12).toFixed(1) + '" stroke="#f2668b" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 0"/>' + head(ex, ey, nx, ny, '#f2668b', 15) + '</g>';
    } else {
      h += '<circle cx="' + ox.toFixed(1) + '" cy="' + oy.toFixed(1) + '" r="11" fill="none" stroke="#f5c537" stroke-width="3" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tN, tN + 0.3, D - 0.4, D - 0.3, D]) + '</circle>';
    }
    h += '<text x="' + W / 2 + '" y="18" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">Add the pulls, tip to tail</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 6) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (polar ? '#f2668b' : '#f5c537') + '" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tN, tN + 0.3, D - 0.4, D - 0.3, D]) + (polar ? 'A pull is left over → polar' : 'Back to the start → they cancel') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Adding the bond pulls tip to tail">' + h + '</svg>';
  }
  function molProb(f) {
    f = f || C.pick(MOLP);
    var L = C.LEWIS, m = L.MOLS.filter(function (x) { return x[0] === f; })[0], shape = L.shapeOf(m[3].length, m[4]);
    var bonds = m[3].map(function (o) { return Math.abs(en(m[2]) - en(o[0])); }), np = bonds.filter(function (d) { return d >= 0.5; }).length;
    var bondAns = np === 0 ? 'All nonpolar' : np === bonds.length ? 'All polar' : 'Some polar, some not';
    var same = m[3].every(function (o) { return o[0] === m[3][0][0]; }), sym = same && m[4] === 0, polar = np > 0 && !sym;
    var outers = m[3].map(function (o) { return o[0]; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var diffs = outers.map(function (o) { return m[2] + '–' + o + ': ' + f2(Math.abs(en(m[2]) - en(o))); }).join(', ');
    var steps = [
      { type: 'choice', label: 'Bonds:', q: 'First the bonds. Find each electronegativity difference. Are the bonds polar (0.5 or more)?', cols: 3,
        opts: C.opts(bondAns, ['All polar', 'All nonpolar', 'Some polar, some not'].filter(function (x) { return x !== bondAns; }).map(function (x) { return { h: x, fb: 'Subtract the electronegativities for each kind of bond: ' + outers.map(function (o) { return m[2] + '–' + o; }).join(' and ') + '. Under 0.5 is nonpolar.' }; })),
        hint: 'Use the 🧪 Periodic Table with Electronegativity on. For each bond: bigger − smaller. 0.5 or more → polar.', why: diffs + ' → <b>' + bondAns.toLowerCase() + '</b>.' },
      { type: 'choice', label: 'Symmetry:', q: 'Now the shape. Is it <b>symmetric</b>? (All outer atoms the same, AND no lone pairs on ' + m[2] + '.)', cols: 2, art: L.model(m, shape),
        opts: C.opts(sym ? 'Yes, symmetric' : 'No, lopsided', [{ h: sym ? 'No, lopsided' : 'Yes, symmetric', fb: sym ? 'Every outer atom is ' + m[3][0][0] + ' and ' + m[2] + ' has no lone pairs: it looks the same from every side.' : (m[4] ? m[2] + ' has a lone pair' + (m[4] > 1 ? 's' : '') + ' pushing on one side.' : 'The outer atoms are not all the same.') }]),
        hint: 'Two things break symmetry: a lone pair on the center (the yellow puff), or different outer atoms.',
        why: sym ? 'Same outer atoms, no lone pairs: <b>symmetric</b> (' + shape.toLowerCase() + ').' : (m[4] ? 'The lone pair' + (m[4] > 1 ? 's' : '') + ' on ' + m[2] + ' make' + (m[4] > 1 ? '' : 's') + ' it <b>lopsided</b> (' + shape.toLowerCase() + ').' : 'Different outer atoms (' + outers.join(', ') + '): <b>lopsided</b>.') },
      { type: 'choice', label: 'Cancel?', q: np ? 'The pink arrows are the bond pulls (each points to the δ− end). Do they <b>cancel out</b>?' : 'There are no pulls to show. What does that mean?', cols: 1, art: L.model(m, shape, true),
        opts: np ? C.opts(sym ? 'Yes: equal pulls in opposite directions cancel' : 'No: they add up to a pull toward one side', [{ h: sym ? 'No: they add up to a pull toward one side' : 'Yes: equal pulls in opposite directions cancel', fb: 'Picture a tug-of-war. Equal teams pulling from evenly spaced sides go nowhere. A lopsided shape leaves a pull left over.' }])
          : C.opts('Nothing to cancel: no bond pulls at all', [{ h: 'The pulls add up to one side', fb: 'With no polar bonds, there are no pulls.' }]),
        hint: 'Tug-of-war: in a symmetric shape, equal pulls from every side cancel. In a lopsided shape (lone pairs, or different atoms), there is a pull left over.',
        why: np === 0 ? 'No polar bonds → no pulls.' : sym ? 'Same pulls, evenly spaced → they <b>cancel</b>.' : 'The shape is lopsided, so the pulls <b>add up</b> toward one side.' },
      { type: 'choice', label: 'Molecule:', q: 'So is <b>' + C.fmt(m[0]) + '</b> a polar or nonpolar molecule?', cols: 2,
        opts: C.opts(polar ? 'Polar' : 'Nonpolar', [{ h: polar ? 'Nonpolar' : 'Polar', fb: 'Polar molecule = polar bonds AND pulls that don’t cancel.' }]),
        hint: 'Polar molecule needs BOTH: polar bonds, and a lopsided shape so the pulls don’t cancel.',
        why: polar ? 'Polar bonds + lopsided shape → <b>polar</b>.' : np === 0 ? 'No polar bonds → <b>nonpolar</b>.' : 'Polar bonds, but they cancel → <b>nonpolar</b>. (Polar bonds don’t always make a polar molecule!)' }
    ];
    return { intro: '<p class="given-line">Is <b>' + C.fmt(m[0]) + '</b> (' + m[1] + ') a polar or nonpolar molecule? Its shape is <b>' + shape.toLowerCase() + '</b>.</p>', steps: steps,
      done: '<div class="final">' + C.fmt(m[0]) + ': ' + (polar ? 'polar' : 'nonpolar') + ' molecule</div><div class="art center">' + L.model(m, shape, true) + '</div>' + (np ? '<div class="art center">' + sumPic(m, shape) + '</div>' : '') };
  }
  var exN = 0, EX = [function () { return bondProb(['H', 'Cl']); }, function () { return bondProb(['Na', 'Cl']); }, function () { return bondProb(['C', 'H']); }, function () { return compareProb([['O', 'H'], ['N', 'H']]); }];
  var EXM = ['CO2', 'H2O', 'CHCl3', 'CCl4'], exM = 0;
  C.ACT_POLARITY = {
    id: 'polarity', title: 'Bond Polarity', icon: '🌓', unit: [6],
    accelMake: function () { return C.tw(molProb(), 'mol'); },
    blurb: 'Use electronegativity to decide if a bond is nonpolar, polar or ionic, and which end is δ−.',
    top: '<div class="chips" id="poMode">' + [['mix', 'Mixed'], ['bond', 'Name the bond'], ['compare', 'Which is more polar?'], ['mol', '⚡ Whole molecule']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return mode === 'mol' ? molProb(EXM[exM++ % EXM.length]) : EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['bond', 'bond', 'compare']) : mode; return C.tw(m === 'mol' ? molProb() : m === 'compare' ? compareProb() : bondProb(), m === 'mix' ? 'bond' : m); },
    mount: function (stage) {
      var b = stage.querySelector('#poMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_POLARITY.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: bond polarity</summary><ul>' +
      '<li><b>Electronegativity</b>: how hard an atom pulls on shared electrons. Highest at the top right (fluorine, 3.98).</li>' +
      '<li><b>Difference</b> = bigger − smaller.</li>' +
      '<li>Under <b>0.5</b>: <b>nonpolar covalent</b> (shared evenly). <b>0.5 to 1.7</b>: <b>polar covalent</b> (shared unevenly). Over <b>1.7</b>: <b>ionic</b> (electron moves over). Your teacher’s chart may use slightly different cutoffs. Go with your teacher.</li>' +
      '<li>In a polar bond, the atom with higher electronegativity is <b>δ−</b>; the other is <b>δ+</b>. The dipole arrow (+→) points to δ−.</li>' +
      '<li><b>Whole molecule</b>: a lone pair on the central atom, or different outside atoms, makes it lopsided → <b>polar</b>. Same outside atoms and no lone pairs → the pulls cancel → nonpolar. (Watch out: H₂S and PH₃ have almost nonpolar bonds, but the lone pairs on the center still make them slightly polar.) If every bond is nonpolar and the shape is balanced, it is nonpolar. (Practice that in Lewis Structures, or with ⚡ Whole molecule here: the pull arrows show when they cancel.)</li></ul></details>'
  };
})();
