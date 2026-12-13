/* asl.cool/chem: Predict the Products (Chem Prep Unit 5.2). Our own problems only (never a typed-in reaction).
   Single replacement: check the activity series, then build the new compound from the charges.
   Double replacement: swap partners, then use the solubility rules to find the solid (precipitate), or no reaction. */
(function () {
  'use strict';
  var C = window.Chem;
  function chg(s) { return C.ION[s]; }
  function ionTxt(s) { return C.fmt(s) + '<sup>' + C.chargeTxt(chg(s)) + '</sup>'; }
  function nm(s) { return C.POLY[s] || C.NAMES[s] || s; }
  /* the free element as it is written: H2, Cl2, Cu */
  function elem(s) { return C.DIATOMIC.indexOf(s) >= 0 ? s + '2' : s; }
  function formOpts(cat, an, fbExtra) {
    var right = C.compound(cat, an), n = C.counts(cat, an);
    var w = [C.formulaOf(cat, 1, an, 1), C.formulaOf(cat, n[1], an, n[0]), C.formulaOf(cat, 1, an, 2), C.formulaOf(cat, 2, an, 1), C.formulaOf(cat, 2, an, 3)]
      .filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; }).slice(0, 3);
    var fb = 'Check the charges: ' + ionTxt(cat) + ' and ' + ionTxt(an) + '. The total charge has to be zero.' + (fbExtra || '');
    return C.opts(C.fmt(right), w.map(function (x) { return { h: C.fmt(x), fb: fb }; }));
  }
  function chargeWhy(cat, an) {
    var n = C.counts(cat, an), p = chg(cat), q = -chg(an);
    return ionTxt(cat) + ' and ' + ionTxt(an) + ': ' + (n[0] > 1 ? n[0] + ' × (+' + p + ')' : '+' + p) + ' and ' + (n[1] > 1 ? n[1] + ' × (−' + q + ')' : '−' + q) + ' make zero, so <b>' + C.fmt(C.compound(cat, an)) + '</b>.';
  }
  /* ---------- the activity series, drawn ---------- */
  function series(list, a, b, label) {
    return '<div class="series"><div class="series-cap">' + label + '</div><div class="series-row">' + list.map(function (s) {
      return '<span class="schip' + (s === a ? ' sa' : s === b ? ' sb' : '') + '">' + s + '</span>';
    }).join('') + '</div><div class="series-ends"><span>← more active</span><span>less active →</span></div></div>';
  }
  /* single replacement, acted out in a beaker: a strip of metal A stands in a solution of B ions.
     If A is more active, A atoms leave the strip as ions and B ions land on it as metal (or H⁺ becomes H₂ bubbles).
     If not, the B ions bump the strip and bounce off. The negative ions just wander (spectators). */
  var MCOL = { Mg: '#cbd5e1', Al: '#e2e8f0', Zn: '#94a3b8', Cu: '#c87533', Ag: '#f1f5f9', Fe: '#8a8079', Pb: '#7b8798' };
  function srPic(A, B, an, goes) {
    var W = 300, H = 252, D = 9, wy = 54, by = 196, strip = [136, 164], sideL = [62, 124], sideR = [176, 238];
    var qa = chg(A), qb = chg(B), g = (function f(a, b) { return b ? f(b, a % b) : a; })(qa, qb), nB = qa / g, nA = qb / g;
    while (nB < 2) { nB *= 2; nA *= 2; }
    var hyd = B === 'H';
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function R(a) { return a[0] + Math.random() * (a[1] - a[0]); }
    function side(i) { return i % 2 ? sideR : sideL; }
    function walk(pts, t0, t1, sd) { var x = pts[pts.length - 1][1], y = pts[pts.length - 1][2]; for (var t = t0 + 0.55; t < t1 - 0.05; t += 0.55) { x = Math.max(sd[0], Math.min(sd[1], x + (Math.random() * 2 - 1) * 22)); y = Math.max(wy + 14, Math.min(by - 12, y + (Math.random() * 2 - 1) * 18)); pts.push([t, x, y]); } return pts; }
    function mover(pts, inner, extra) {
      if (pts[0][0] > 0) pts.unshift([0, pts[0][1], pts[0][2]]);
      if (pts[pts.length - 1][0] < D) pts.push([D, pts[pts.length - 1][1], pts[pts.length - 1][2]]);
      return '<g transform="translate(' + pts[0][1].toFixed(1) + ' ' + pts[0][2].toFixed(1) + ')"><animateTransform attributeName="transform" type="translate" values="' + pts.map(function (p) { return p[1].toFixed(1) + ' ' + p[2].toFixed(1); }).join(';') +
        '" keyTimes="' + pts.map(function (p) { return k(p[0]); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + (extra || '') + inner + '</g>';
    }
    function ball(sym, r, fill, txt, swap) {
      var t = '<circle r="' + r + '" fill="' + fill + '" stroke="#fff" stroke-width="1">' + (swap ? '<animate attributeName="fill" values="' + fill + ';' + fill + ';' + swap[1] + ';' + swap[1] + '" keyTimes="0;' + k(swap[0]) + ';' + k(swap[0] + 0.15) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' : '') + '</circle>';
      return t + '<text y="3.8" text-anchor="middle" font-size="' + (sym.length > 2 ? 7.5 : 10.5) + '" font-weight="900" fill="' + txt + '" font-family="system-ui,sans-serif">' + (swap && swap[2] ? '<animate attributeName="fill" values="' + txt + ';' + txt + ';' + swap[2] + ';' + swap[2] + '" keyTimes="0;' + k(swap[0]) + ';' + k(swap[0] + 0.15) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' : '') + String(sym).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); }) + '</text>';
    }
    var spots = []; [66, 88, 110, 132, 154, 176].forEach(function (y) { spots.push([strip[0] - 3, y], [strip[1] + 3, y]); });
    var h = '<rect x="' + (sideL[0] - 12) + '" y="' + wy + '" width="' + (sideR[1] - sideL[0] + 24) + '" height="' + (by - wy) + '" fill="rgba(56,189,248,.16)"/>' +
      '<path d="M50 30 V' + (by + 6) + ' Q50 ' + (by + 12) + ' 56 ' + (by + 12) + ' H244 Q250 ' + (by + 12) + ' 250 ' + (by + 6) + ' V30" fill="none" stroke="#a4aaca" stroke-width="2.5"/>' +
      '<rect x="' + strip[0] + '" y="16" width="' + (strip[1] - strip[0]) + '" height="' + (by - 16 - 6) + '" rx="3" fill="' + MCOL[A] + '" stroke="rgba(0,0,0,.35)"/>' +
      '<text x="150" y="12" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + A + ' strip</text>';
    var layer = '', sp = 0;
    /* spectators */
    for (var i = 0; i < 4; i++) { var sd = side(i), p0 = [[0, R(sd), R([wy + 20, by - 20])]]; layer += mover(walk(p0, 0, D, sd), ball(an, 10.5, '#2563eb', '#fff')); }
    var tEnd = 1.6 + nB * 0.8 + 1.2;
    /* B ions */
    for (i = 0; i < nB; i++) {
      var sdB = side(i + 1), s0 = [[0, R(sdB), R([wy + 20, by - 20])]], ta = 1.4 + i * 0.8, spot = spots[sp++ % spots.length];
      if (sdB === sideL) spot = [strip[0] - 11, spot[1]]; else spot = [strip[1] + 11, spot[1]];
      walk(s0, 0, ta, sdB);
      if (goes && !hyd) {
        s0.push([ta + 0.7, spot[0], spot[1]]);
        layer += mover(s0, ball(B, hyd ? 8 : 11, '#dc2626', '#fff', [ta + 0.7, MCOL[B] || '#cbd5e1', '#1e293b']));
      } else if (goes && hyd) {
        s0.push([ta + 0.7, spot[0], spot[1]]);
        layer += mover(s0, ball('H', 8, '#dc2626', '#fff'), '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;' + k(ta + 0.75) + ';' + k(ta + 0.85) + ';1" dur="' + D + 's" repeatCount="indefinite"/>');
        if (i % 2 === 1) {
          var bt = ta + 0.8, bx = spot[0];
          layer += '<circle r="8" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="1.5" cx="' + bx + '" cy="' + spot[1] + '" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(bt) + ';' + k(bt + 0.05) + ';' + k(bt + 1.2) + ';' + k(bt + 1.4) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
            '<animate attributeName="cy" values="' + spot[1] + ';' + spot[1] + ';' + (wy - 4) + ';' + (wy - 4) + '" keyTimes="0;' + k(bt) + ';' + k(bt + 1.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></circle>' +
            '<text x="' + (bx + (bx < 150 ? -12 : 12)) + '" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="system-ui,sans-serif" opacity="0">H₂<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(bt) + ';' + k(bt + 0.05) + ';' + k(bt + 1.2) + ';' + k(bt + 1.4) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
            '<animate attributeName="y" values="' + (spot[1] + 3) + ';' + (spot[1] + 3) + ';' + (wy - 1) + ';' + (wy - 1) + '" keyTimes="0;' + k(bt) + ';' + k(bt + 1.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></text>';
        }
      } else {
        var near = [sdB === sideL ? strip[0] - 12 : strip[1] + 12, spot[1]];
        s0.push([ta + 0.6, near[0], near[1]], [ta + 1.1, sdB === sideL ? near[0] - 34 : near[0] + 34, near[1] + (Math.random() * 2 - 1) * 14]);
        walk(s0, ta + 1.1, D, sdB);
        layer += mover(s0, ball(B, hyd ? 8 : 11, '#dc2626', '#fff'));
      }
    }
    /* A atoms leaving the strip */
    if (goes) for (i = 0; i < nA; i++) {
      var sdA = side(i), tl = 1.7 + i * (nB * 0.8 / nA), sa = spots[sp++ % spots.length];
      var a0 = [[0, sdA === sideL ? strip[0] + 7 : strip[1] - 7, sa[1]], [tl, sdA === sideL ? strip[0] + 7 : strip[1] - 7, sa[1]], [tl + 0.7, sdA === sideL ? strip[0] - 36 : strip[1] + 36, sa[1] + (Math.random() * 2 - 1) * 16]];
      walk(a0, tl + 0.7, D, sdA);
      layer += mover(a0, ball(A, 11, MCOL[A], '#1e293b', [tl + 0.2, '#dc2626', '#fff']));
    }
    h += '<g><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;' + k(D - 0.6) + ';' + k(D - 0.25) + ';' + k(D - 0.02) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + layer + '</g>';
    var l1, l2;
    if (!goes) { l1 = B + ' ions bump the ' + A + ' strip and bounce off.'; l2 = A + ' is less active: no reaction'; }
    else if (hyd) { l1 = A + ' atoms leave the strip as ' + A + ' ions (red).'; l2 = 'H⁺ ions grab electrons and bubble off as H₂ gas'; }
    else { l1 = A + ' atoms leave the strip as ' + A + ' ions (red).'; l2 = B + ' ions land on the strip as ' + B + ' metal'; }
    h += '<text x="' + W / 2 + '" y="' + (H - 20) + '" text-anchor="middle" font-size="11.5" fill="#cfd3ea" font-family="system-ui,sans-serif">' + l1 + '</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 3) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + l2 + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + A + ' strip in a solution of ' + B + ' ions">' + h + '</svg></div>' +
      '<p class="labnote center">Red = + ions in the water. Blue = ' + C.fmt(an) + ' ions: they just watch (spectators).</p>';
  }
  /* ---------- single replacement ---------- */
  var FREE = ['Mg', 'Al', 'Zn', 'Cu', 'Ag'];
  var SALTS = [];
  ['Zn', 'Cu', 'Ag', 'Mg', 'Al', 'Fe', 'Pb', 'H'].forEach(function (c) {
    ['Cl', 'NO3', 'SO4'].forEach(function (a) {
      if (c === 'H' && a === 'NO3') return;
      if (C.soluble(c, a) || c === 'H') SALTS.push([c, a]);
    });
  });
  function srMetal(A, salt) {
    if (!A) {
      var t = 0;
      var want = Math.random() < 0.65, S0 = C.METAL_SERIES;     /* about 2 in 3 react */
      do { A = C.pick(FREE); salt = C.pick(SALTS); t++; }
      while (t < 300 && (salt[0] === A || (salt[0] === 'Fe' && (A === 'Cu' || A === 'Ag')) || !C.soluble(A, salt[1]) || (S0.indexOf(A) < S0.indexOf(salt[0])) !== want));
    }
    var B = salt[0], an = salt[1], S = C.METAL_SERIES, goes = S.indexOf(A) < S.indexOf(B);
    var comp = C.compound(B, an), newComp = C.compound(A, an), out = elem(B);
    var eq = goes ? A + ' + ' + comp + ' -> ' + newComp + ' + ' + out : null;
    var steps = [
      { type: 'choice', label: 'Type:', q: 'An <b>element by itself</b> plus a <b>compound</b>. What type of reaction would this be?', cols: 2,
        opts: C.opts('Single replacement', [{ h: 'Double replacement', fb: 'Double replacement is two compounds. Here one reactant is an element alone.' }, { h: 'Synthesis', fb: 'Synthesis makes one product. An element plus a compound is the single replacement pattern.' }]),
        hint: 'Element + compound → single replacement (A + BC → AC + B).', why: 'Element + compound: <b>single replacement</b>. ' + A + ' tries to take the place of ' + B + '.' },
      { type: 'choice', label: 'Activity series:', q: 'Can <b>' + A + '</b> kick out <b>' + (B === 'H' ? 'H (hydrogen)' : B) + '</b>?', cols: 1, art: series(S, A, B, 'Activity series of metals'),
        opts: C.opts(goes ? 'Yes: ' + A + ' is higher (more active), so it reacts' : 'No: ' + A + ' is lower (less active): no reaction',
          [{ h: goes ? 'No: ' + A + ' is lower (less active): no reaction' : 'Yes: ' + A + ' is higher (more active), so it reacts', fb: 'Find both on the list. The one farther LEFT is more active. A metal can only replace one that is less active.' }]),
        hint: 'A metal can only replace a metal (or H) that is <b>lower</b> on the activity series. Find both on the list.',
        why: (goes ? A + ' is more active than ' + B + ', so it takes ' + B + '’s place.' : A + ' is less active than ' + B + ', so nothing happens: <b>no reaction</b>.') + srPic(A, B, an, goes) }
    ];
    if (goes) {
      steps.push({ type: 'choice', label: 'New compound:', q: A + ' takes the place of ' + B + ' and joins <b>' + nm(an) + '</b> (' + ionTxt(an) + '). ' + A + ' makes the ion ' + ionTxt(A) + '. What is the new compound?', cols: 2,
        opts: formOpts(A, an, ' Don’t copy the old numbers: the charges are different now.'),
        hint: 'Use the charges, not the old formula. ' + ionTxt(A) + ' with ' + ionTxt(an) + ': cross the numbers so the total is zero.', why: chargeWhy(A, an) });
      var outW = [B === 'H' ? 'H' : B + '2', A].map(function (x) { return { h: C.fmt(x), fb: x === A ? A + ' went INTO the compound. What came out of it?' : (B === 'H' ? 'Hydrogen by itself is diatomic: it travels in pairs.' : 'Metals by themselves are written as one atom.') }; });
      steps.push({ type: 'choice', label: 'Other product:', q: 'What comes out by itself?', cols: 3, opts: C.opts(C.fmt(out), outW),
        hint: B === 'H' ? 'The H gets kicked out. Hydrogen alone is H₂ (it is one of the 7 diatomic elements).' : 'The metal that got kicked out is left by itself. A metal alone is just its symbol.',
        why: B === 'H' ? 'Hydrogen comes out as <b>H₂</b> gas (it is diatomic).' : '<b>' + B + '</b> comes out as the plain metal.' });
    }
    return {
      intro: '<p class="given-line">Predict the products:</p><div class="final eqbig">' + A + ' + ' + C.fmt(comp) + ' → ?</div>',
      steps: steps,
      done: goes ? '<div class="final eqbig">' + C.eqHtml(eq) + '</div>' + C.eqStrip(eq) + '<p class="labnote">Balanced with the smallest whole numbers. Practice that part in ⚖️ Balance It!</p>' + srPic(A, B, an, goes)
        : '<div class="final eqbig">' + A + ' + ' + C.fmt(comp) + ' → no reaction</div>' + srPic(A, B, an, goes)
    };
  }
  /* halogen single replacement in a beaker: X₂ molecules drop into a solution of M⁺ and Y⁻ ions. If X is more active,
     each X₂ takes the electrons from two Y⁻: X₂ splits into two X⁻ ions and the two Y atoms pair up as Y₂, which tints the
     water (Br₂ orange-brown, I₂ purple-brown, the color a lab sees). If not, nothing changes. */
  var HCOL = { F: '#fde68a', Cl: '#a3e635', Br: '#c2410c', I: '#7e22ce' }, HTINT = { F: 'rgba(253,230,138,.22)', Cl: 'rgba(163,230,53,.22)', Br: 'rgba(194,65,12,.28)', I: 'rgba(126,34,206,.3)' };
  function halPic(X, M, Y, goes) {
    var W = 300, H = 250, D = 10, wy = 54, by = 196, box = [62, 238], r = 10;
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function R(a, b) { return a + Math.random() * (b - a); }
    function walk(pts, t1, mg) { mg = mg || 0; var x = pts[pts.length - 1][1], y = pts[pts.length - 1][2]; for (var t = pts[pts.length - 1][0] + 0.55; t < t1 - 0.05; t += 0.55) { x = Math.max(box[0] + mg, Math.min(box[1] - mg, x + (Math.random() * 2 - 1) * 24)); y = Math.max(wy + 14, Math.min(by - 12, y + (Math.random() * 2 - 1) * 18)); pts.push([t, x, y]); } return pts; }
    function mover(pts, inner) {
      if (pts[pts.length - 1][0] < D) pts.push([D, pts[pts.length - 1][1], pts[pts.length - 1][2]]);
      return '<g transform="translate(' + pts[0][1].toFixed(1) + ' ' + pts[0][2].toFixed(1) + ')"><animateTransform attributeName="transform" type="translate" values="' + pts.map(function (p) { return p[1].toFixed(1) + ' ' + p[2].toFixed(1); }).join(';') +
        '" keyTimes="' + pts.map(function (p) { return k(p[0]); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + inner + '</g>';
    }
    function sw(attr, a, b, t) { return '<animate attributeName="' + attr + '" values="' + a + ';' + a + ';' + b + ';' + b + '" keyTimes="0;' + k(t) + ';' + k(t + 0.15) + ';1" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function ball(sym, fill, txt, ch) {
      return '<circle r="' + r + '" fill="' + fill + '" stroke="#fff" stroke-width="1">' + (ch ? sw('fill', fill, ch[1], ch[0]) : '') + '</circle><text y="3.8" text-anchor="middle" font-size="10" font-weight="900" fill="' + txt + '" font-family="system-ui,sans-serif">' + (ch && ch[2] ? sw('fill', txt, ch[2], ch[0]) : '') + sym + '</text>';
    }
    function shift(pts, dx) { return pts.map(function (p) { return [p[0], p[1] + dx, p[2]]; }); }
    var layer = '', i;
    for (i = 0; i < 4; i++) layer += mover(walk([[0, R(box[0], box[1]), R(wy + 20, by - 20)]], D), ball(M, '#dc2626', '#fff'));
    var meets = [], mol = [];
    for (i = 0; i < 2; i++) {
      var t0 = 1.2 + i * 0.5, tm = 3 + i * 1.8, P = [i ? R(170, 200) : R(100, 130), R(wy + 50, by - 50)];
      var c = [[0, i ? 190 : 110, 28], [t0, i ? 190 : 110, 28], [t0 + 0.8, i ? 185 : 115, wy + 24]];
      walk(c, goes ? tm - 0.7 : D, 10);
      if (goes) c.push([tm, P[0], P[1]]);
      meets.push({ P: P, t: tm }); mol.push(c);
    }
    var ys = [];
    for (i = 0; i < 4; i++) {
      var y0 = [[0, R(box[0], box[1]), R(wy + 20, by - 20)]], m = meets[i >> 1];
      if (!goes) { layer += mover(walk(y0, D), ball(Y, '#2563eb', '#fff')); continue; }
      walk(y0, m.t - 0.7); y0.push([m.t, m.P[0] + (i % 2 ? 9 : -9), m.P[1] + 20]);
      ys.push(y0);
    }
    for (i = 0; i < 2; i++) {
      var cpath = mol[i], mt = meets[i];
      if (!goes) { layer += mover(shift(cpath, -9), ball(X, HCOL[X], '#1e293b')) + mover(shift(cpath, 9), ball(X, HCOL[X], '#1e293b')); continue; }
      /* the X atoms split off as X⁻ ions */
      [-1, 1].forEach(function (s) {
        var p = shift(cpath, 9 * s); p.push([mt.t + 0.6, mt.P[0] + 40 * s, mt.P[1] - 24]); walk(p, D);
        layer += mover(p, ball(X, HCOL[X], '#1e293b', [mt.t + 0.1, '#2563eb', '#fff']));
      });
      /* the two Y atoms join as Y₂ and drift together */
      var cen = [[mt.t, mt.P[0], mt.P[1] + 20], [mt.t + 0.6, mt.P[0], mt.P[1] + 34]]; walk(cen, D, 10);
      [ys[2 * i], ys[2 * i + 1]].forEach(function (yp, j) {
        var s = j ? 9 : -9, full = yp.concat(shift(cen, s).slice(1));
        layer += mover(full, ball(Y, '#2563eb', '#fff', [mt.t + 0.1, HCOL[Y], Y === 'I' || Y === 'Br' ? '#fff' : '#1e293b']));
      });
    }
    var water = '<rect x="56" y="' + wy + '" width="188" height="' + (by - wy) + '" fill="rgba(56,189,248,.16)">' + (goes ? '<animate attributeName="fill" values="rgba(56,189,248,.16);rgba(56,189,248,.16);' + HTINT[Y] + ';' + HTINT[Y] + ';rgba(56,189,248,.16)" keyTimes="0;' + k(3.4) + ';' + k(6.4) + ';' + k(D - 0.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' : '') + '</rect>';
    var h = water + '<path d="M50 30 V' + (by + 6) + ' Q50 ' + (by + 12) + ' 56 ' + (by + 12) + ' H244 Q250 ' + (by + 12) + ' 250 ' + (by + 6) + ' V30" fill="none" stroke="#a4aaca" stroke-width="2.5"/>' +
      '<text x="150" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">add ' + X + '₂ to ' + C.compound(M, Y).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); }) + '(aq)</text>' +
      '<g><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;' + k(D - 0.6) + ';' + k(D - 0.25) + ';' + k(D - 0.02) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + layer + '</g>';
    var l1 = goes ? 'Each ' + X + '₂ takes electrons from two ' + Y + '⁻ → 2 ' + X + '⁻ ions' : X + '₂ is less active than ' + Y + ': it can’t take ' + Y + '’s electrons.';
    var l2 = goes ? (Y === 'Br' ? 'Br atoms pair up: Br₂ turns it orange-brown' : Y === 'I' ? 'I atoms pair up: I₂ turns it purple-brown' : 'The ' + Y + ' atoms pair up as ' + Y + '₂') : 'Nothing changes: no reaction';
    h += '<text x="150" y="' + (H - 20) + '" text-anchor="middle" font-size="11.5" fill="#cfd3ea" font-family="system-ui,sans-serif">' + l1 + '</text>' +
      '<text x="150" y="' + (H - 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + l2 + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + X + '2 added to ' + C.compound(M, Y) + '">' + h + '</svg></div>' +
      '<p class="labnote center">Red = ' + M + '⁺ ions: they just watch (spectators). Blue = − ions. ' + X + ' and ' + Y + ' atoms in their element colors.</p>';
  }
  function srHalogen(X, salt) {
    var H = C.HALOGEN_SERIES;
    if (!X) { var want2 = Math.random() < 0.65, Y; do { X = C.pick(H); Y = C.pick(H); } while (Y === X || (H.indexOf(X) < H.indexOf(Y)) !== want2); salt = [C.pick(['Na', 'K']), Y]; }
    var M = salt[0], Y2 = salt[1], goes = H.indexOf(X) < H.indexOf(Y2), comp = C.compound(M, Y2), newComp = C.compound(M, X);
    var eq = goes ? X + '2 + ' + comp + ' -> ' + newComp + ' + ' + Y2 + '2' : null;
    var steps = [
      { type: 'choice', label: 'Who swaps?', q: C.fmt(X + '2') + ' is a <b>nonmetal</b>. Which part of ' + C.fmt(comp) + ' could it replace?', cols: 2,
        opts: C.opts(nm(Y2).charAt(0).toUpperCase() + nm(Y2).slice(1) + ' (' + Y2 + ')', [{ h: nm(M).charAt(0).toUpperCase() + nm(M).slice(1) + ' (' + M + ')', fb: 'Like replaces like: a nonmetal replaces the nonmetal (the negative part).' }]),
        hint: 'Like replaces like. A metal replaces a metal; a halogen replaces a halogen.', why: 'A halogen replaces the other <b>halogen</b>.' },
      { type: 'choice', label: 'Activity series:', q: 'Can <b>' + X + '</b> replace <b>' + Y2 + '</b>?', cols: 1, art: series(H, X, Y2, 'Halogens (top of group 17 is most active)'),
        opts: C.opts(goes ? 'Yes: ' + X + ' is more active' : 'No: ' + X + ' is less active: no reaction', [{ h: goes ? 'No: ' + X + ' is less active: no reaction' : 'Yes: ' + X + ' is more active', fb: 'Halogens get LESS active going down the group: F > Cl > Br > I.' }]),
        hint: 'F > Cl > Br > I. A halogen only replaces one below it.', why: (goes ? X + ' is above ' + Y2 + ', so it reacts.' : X + ' is below ' + Y2 + ': <b>no reaction</b>.') + halPic(X, M, Y2, goes) }
    ];
    if (goes) {
      steps.push({ type: 'choice', label: 'New compound:', q: ionTxt(M) + ' now joins ' + ionTxt(X) + '. What is the new compound?', cols: 2, opts: formOpts(M, X), hint: 'Same charges as before, just a different halogen.', why: chargeWhy(M, X) });
      steps.push({ type: 'choice', label: 'Other product:', q: 'What comes out by itself?', cols: 3,
        opts: C.opts(C.fmt(Y2 + '2'), [{ h: Y2, fb: 'Halogens alone are diatomic: they travel in pairs.' }, { h: C.fmt(X + '2'), fb: X + ' went INTO the compound.' }]),
        hint: 'The halogen that got kicked out is alone. Halogens alone come in pairs.', why: '<b>' + C.fmt(Y2 + '2') + '</b> (diatomic).' });
    }
    return {
      intro: '<p class="given-line">Predict the products:</p><div class="final eqbig">' + C.fmt(X + '2') + ' + ' + C.fmt(comp) + ' → ?</div>',
      steps: steps,
      done: (goes ? '<div class="final eqbig">' + C.eqHtml(eq) + '</div>' + C.eqStrip(eq) : '<div class="final eqbig">' + C.fmt(X + '2') + ' + ' + C.fmt(comp) + ' → no reaction</div>') + halPic(X, M, Y2, goes)
    };
  }
  /* ---------- double replacement ---------- */
  var CATS = ['Na', 'K', 'Ag', 'Ba', 'Ca', 'Pb', 'Cu', 'Mg', 'Zn', 'Fe', 'Al'], ANS = ['Cl', 'NO3', 'SO4', 'CO3', 'OH', 'PO4', 'I', 'Br'];
  function solTxt(c, a) { return C.soluble(c, a) ? 'dissolves (aq)' : 'solid (s)'; }
  var RULES = '<div class="solrules"><b>Solubility rules</b><ul><li>Na⁺, K⁺, NH₄⁺ and NO₃⁻ compounds: <b>always dissolve</b>.</li><li>Cl⁻, Br⁻, I⁻: dissolve, <b>except</b> with Ag⁺ and Pb²⁺.</li><li>SO₄²⁻: dissolve, <b>except</b> with Ba²⁺, Pb²⁺, Ca²⁺, Ag⁺.</li><li>OH⁻, CO₃²⁻, PO₄³⁻: <b>solid</b>, except with Na⁺, K⁺, NH₄⁺ (and Ba(OH)₂ dissolves).</li></ul></div>';
  /* double replacement, acted out: two clear solutions side by side, the wall lifts, the ions mix. Ions that make an
     insoluble pair stick together and sink as a solid (precipitate); the rest keep wandering (spectators).
     Ion counts come from the balanced equation. Skipped when that is more than 24 ions. */
  function drPic(c1, a1, c2, a2) {
    var e; try { e = C.parseEquation(C.compound(c1, a1) + ' + ' + C.compound(c2, a2) + ' -> ' + C.compound(c1, a2) + ' + ' + C.compound(c2, a1)); } catch (x) { return ''; }
    var co = e.answer, n1 = C.counts(c1, a1), n2 = C.counts(c2, a2), np1 = C.counts(c1, a2), np2 = C.counts(c2, a1);
    var tot = co[0] * (n1[0] + n1[1]) + co[1] * (n2[0] + n2[1]); if (tot > 24) return '';
    var s1 = C.soluble(c1, a2), s2 = C.soluble(c2, a1);
    var W = 320, H = 262, D = 10, wy = 46, by = 204, xl = 36, xr = 284, mid = (xl + xr) / 2, r = tot > 16 ? 8.5 : 10;
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function R(a, b) { return a + Math.random() * (b - a); }
    function sub(sym) { return String(sym).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'.charAt(+d); }); }
    function walk(pts, t1, box) { var x = pts[pts.length - 1][1], y = pts[pts.length - 1][2], t0 = pts[pts.length - 1][0]; for (var t = t0 + 0.5; t < t1 - 0.05; t += 0.5) { x = Math.max(box[0], Math.min(box[1], x + (Math.random() * 2 - 1) * 26)); y = Math.max(wy + r + 4, Math.min(by - r - 4, y + (Math.random() * 2 - 1) * 20)); pts.push([t, x, y]); } return pts; }
    function mover(pts, inner) {
      if (pts[pts.length - 1][0] < D) pts.push([D, pts[pts.length - 1][1], pts[pts.length - 1][2]]);
      return '<g transform="translate(' + pts[0][1].toFixed(1) + ' ' + pts[0][2].toFixed(1) + ')"><animateTransform attributeName="transform" type="translate" values="' + pts.map(function (p) { return p[1].toFixed(1) + ' ' + p[2].toFixed(1); }).join(';') +
        '" keyTimes="' + pts.map(function (p) { return k(p[0]); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + inner + '</g>';
    }
    function ball(sym, pos) { return '<circle r="' + r + '" fill="' + (pos ? '#dc2626' : '#2563eb') + '" stroke="#fff" stroke-width="1"/><text y="3.6" text-anchor="middle" font-size="' + (sym.length > 2 ? r * 0.7 : r * 1.02).toFixed(1) + '" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + sub(sym) + '</text>'; }
    var L = [xl + r + 4, mid - r - 6], Rr = [mid + r + 6, xr - r - 4], ALL = [xl + r + 4, xr - r - 4];
    /* every ion: [symbol, positive?, start side box, which solid (or null)] */
    var ions = [];
    function addSide(c, a, n, co0, box) { for (var u = 0; u < co0; u++) { for (var i = 0; i < n[0]; i++) ions.push({ s: c, p: 1, box: box }); for (i = 0; i < n[1]; i++) ions.push({ s: a, p: 0, box: box }); } }
    addSide(c1, a1, n1, co[0], L); addSide(c2, a2, n2, co[1], Rr);
    var solids = [], tS = 4.2;
    [[!s1, c1, a2, np1, co[2]], [!s2, c2, a1, np2, co[3]]].forEach(function (q) {
      if (!q[0]) return;
      for (var u = 0; u < q[4]; u++) {
        var unit = { ions: [], t: tS }; tS += 0.9;
        [[q[1], q[3][0]], [q[2], q[3][1]]].forEach(function (pair) { for (var i = 0; i < pair[1]; i++) { var ion = ions.filter(function (z) { return z.s === pair[0] && !z.unit; })[0]; if (ion) { ion.unit = unit; unit.ions.push(ion); } } });
        solids.push(unit);
      }
    });
    /* pile spots on the bottom, left to right */
    var px = xl + 14;
    solids.forEach(function (u) { var w = Math.ceil(u.ions.length / 2) * r * 1.8; u.bx = px + w / 2; px += w + 6; if (px > xr - 10) px = xl + 14; });
    var h = '<rect x="' + xl + '" y="' + wy + '" width="' + (xr - xl) + '" height="' + (by - wy) + '" fill="rgba(56,189,248,.16)"/>' +
      '<path d="M' + (xl - 6) + ' 26 V' + (by + 6) + ' Q' + (xl - 6) + ' ' + (by + 12) + ' ' + xl + ' ' + (by + 12) + ' H' + xr + ' Q' + (xr + 6) + ' ' + (by + 12) + ' ' + (xr + 6) + ' ' + (by + 6) + ' V26" fill="none" stroke="#a4aaca" stroke-width="2.5"/>' +
      '<rect x="' + (mid - 2.5) + '" width="5" height="' + (by - 30) + '" y="30" fill="#a4aaca" rx="2"><animate attributeName="y" values="30;30;-' + (by) + ';-' + by + ';30" keyTimes="0;' + k(1.8) + ';' + k(2.4) + ';' + k(D - 0.05) + ';1" dur="' + D + 's" repeatCount="indefinite"/></rect>' +
      '<text x="' + ((xl + mid) / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + sub(C.compound(c1, a1)) + '(aq)</text>' +
      '<text x="' + ((mid + xr) / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + sub(C.compound(c2, a2)) + '(aq)</text>';
    var layer = '';
    ions.forEach(function (z) {
      var pts = [[0, R(z.box[0], z.box[1]), R(wy + 16, by - 16)]];
      walk(pts, 2.2, z.box);
      if (!z.unit) { walk(pts, D, ALL); }
      else {
        var u = z.unit, i = u.ions.indexOf(z), cols = Math.ceil(u.ions.length / 2), ox = (i % cols - (cols - 1) / 2) * r * 1.8, oy = (Math.floor(i / cols) - 0.5) * r * 1.8;
        if (u.ions.length === 2) { ox = (i - 0.5) * r * 1.9; oy = 0; }
        if (!u.mx) { u.mx = R(xl + 50, xr - 50); u.my = R(wy + 40, wy + 80); }
        walk(pts, u.t, ALL);
        pts.push([u.t + 0.6, u.mx + ox, u.my + oy], [u.t + 0.9, u.mx + ox, u.my + oy], [u.t + 2.1, u.bx + ox, by - r * (u.ions.length > 2 ? 2 : 1) - 3 + oy]);
      }
      layer += mover(pts, ball(z.s, z.p));
    });
    h += '<g><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;' + k(D - 0.6) + ';' + k(D - 0.25) + ';' + k(D - 0.02) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + layer + '</g>';
    var solidNames = [[!s1, c1, a2], [!s2, c2, a1]].filter(function (q) { return q[0]; }).map(function (q) { return sub(C.compound(q[1], q[2])); });
    var spect = []; if (s1) spect.push(c1, a2); if (s2) spect.push(c2, a1);
    var l1, l2;
    if (!solidNames.length) { l1 = 'Nothing sticks together: every ion stays dissolved.'; l2 = 'No solid forms → no reaction'; }
    else { l1 = (spect.length ? sub(spect.join(' and ')) + ' just wander (spectators).' : 'Every ion ends up in a solid.'); l2 = solidNames.length > 1 ? solidNames.join(' and ') + ' both sink (precipitates)' : solidNames[0] + ' sticks together and sinks (precipitate)'; }
    if (solidNames.length) h += '<text x="' + mid + '" y="' + (by + 28) + '" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;' + k(6.4) + ';' + k(6.6) + ';' + k(D - 0.6) + ';1" dur="' + D + 's" repeatCount="indefinite"/>↑ solid on the bottom</text>';
    h += '<text x="' + mid + '" y="' + (H - 18) + '" text-anchor="middle" font-size="11.5" fill="#cfd3ea" font-family="system-ui,sans-serif">' + l1 + '</text>' +
      '<text x="' + mid + '" y="' + (H - 3) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + l2 + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Mixing ' + C.compound(c1, a1) + ' and ' + C.compound(c2, a2) + '">' + h + '</svg></div>';
  }
  /* compounds that don't really exist: Cu²⁺ and Fe³⁺ turn I⁻ into I₂; Al and Fe(III) carbonates break down in water; silver hydroxide becomes Ag₂O */
  var DR_NO = { 'Cu I': 1, 'Fe I': 1, 'Al CO3': 1, 'Fe CO3': 1, 'Ag OH': 1 };
  function dr(r1, r2) {
    if (!r1) {
      var t = 0;
      do {
        r1 = [C.pick(CATS), C.pick(ANS)]; r2 = [C.pick(CATS), C.pick(ANS)]; t++;
      } while (t < 400 && (r1[0] === r2[0] || r1[1] === r2[1] || !C.soluble(r1[0], r1[1]) || !C.soluble(r2[0], r2[1]) ||
        (C.soluble(r1[0], r2[1]) && C.soluble(r2[0], r1[1]) && Math.random() < 0.85) || DR_NO[r1[0] + ' ' + r2[1]] || DR_NO[r2[0] + ' ' + r1[1]] || DR_NO[r1.join(' ')] || DR_NO[r2.join(' ')]));
    }
    var c1 = r1[0], a1 = r1[1], c2 = r2[0], a2 = r2[1];
    var p1 = C.compound(c1, a2), p2 = C.compound(c2, a1), s1 = C.soluble(c1, a2), s2 = C.soluble(c2, a1), none = s1 && s2;
    var ansTxt = none ? 'Neither: no reaction' : !s1 && !s2 ? 'Both' : !s1 ? C.fmt(p1) + ' only' : C.fmt(p2) + ' only';
    var reac = C.fmt(C.compound(c1, a1)) + ' + ' + C.fmt(C.compound(c2, a2));
    var eq = C.compound(c1, a1) + ' + ' + C.compound(c2, a2) + ' -> ' + p1 + ' + ' + p2;
    var steps = [
      { type: 'choice', label: 'Swap partners (1):', q: 'Two compounds: <b>double replacement</b>. The positive ions swap partners. ' + ionTxt(c1) + ' now joins ' + ionTxt(a2) + '. What is that compound?', cols: 2,
        opts: formOpts(c1, a2), hint: 'Use the charges: ' + ionTxt(c1) + ' and ' + ionTxt(a2) + '. Cross the numbers so the total is zero.', why: chargeWhy(c1, a2) },
      { type: 'choice', label: 'Swap partners (2):', q: 'And ' + ionTxt(c2) + ' joins ' + ionTxt(a1) + '. What is that compound?', cols: 2,
        opts: formOpts(c2, a1), hint: 'Use the charges: ' + ionTxt(c2) + ' and ' + ionTxt(a1) + '.', why: chargeWhy(c2, a1) },
      { type: 'choice', label: 'Solid?', q: 'Use the solubility rules. Which product is a <b>solid</b> (a precipitate)?', cols: 2, art: RULES,
        opts: C.opts(ansTxt, [C.fmt(p1) + ' only', C.fmt(p2) + ' only', 'Both', 'Neither: no reaction'].filter(function (x) { return x !== ansTxt; }).map(function (x) {
          return { h: x, fb: 'Check each product on the rules. ' + C.fmt(p1) + ': ' + solTxt(c1, a2) + '? ' + C.fmt(p2) + ': ' + solTxt(c2, a1) + '?' }; })),
        hint: 'Check each product separately. Look at its negative ion first, then the exceptions.',
        why: C.fmt(p1) + ' ' + solTxt(c1, a2) + '. ' + C.fmt(p2) + ' ' + solTxt(c2, a1) + '.' + (none ? ' Nothing forms a solid, so all the ions just stay dissolved: <b>no reaction</b>.' : ' A solid forms, so the reaction happens.') + drPic(c1, a1, c2, a2) }
    ];
    var st = function (c, a) { return C.soluble(c, a) ? '(aq)' : '(s)'; };
    return {
      intro: '<p class="given-line">Predict the products:</p><div class="final eqbig">' + reac + ' → ?</div><p class="labnote">Both reactants are dissolved in water (aq).</p>',
      steps: steps,
      done: none ? '<div class="final eqbig">' + reac + ' → no reaction</div><p class="labnote">If you mixed them, every ion would stay dissolved. Nothing new forms.</p>' + drPic(c1, a1, c2, a2)
        : '<div class="final eqbig">' + C.eqHtml(eq) + '</div>' + C.eqStrip(eq) + '<p class="labnote">' + C.fmt(p1) + ' ' + st(c1, a2) + ', ' + C.fmt(p2) + ' ' + st(c2, a1) + '. Balanced with the smallest whole numbers.</p>' + drPic(c1, a1, c2, a2)
    };
  }
  /* ---------- Accel 5.2: synthesis, decomposition, combustion (with states) ---------- */
  var SYN_M = ['Na', 'K', 'Li', 'Mg', 'Ca', 'Al', 'Ba', 'Zn'], SYN_X = ['Cl', 'Br', 'I', 'O', 'S', 'N', 'F'];
  function stE(s) { return ['Br'].indexOf(s) >= 0 ? '(l)' : ['I', 'S'].indexOf(s) >= 0 || SYN_M.indexOf(s) >= 0 ? '(s)' : '(g)'; }
  function withStates(str, st) {
    var e = C.parseEquation(str), l = [], r = [];
    e.comps.forEach(function (c, i) { var n = e.answer[i]; (c.side ? r : l).push((n > 1 ? n + ' ' : '') + C.fmt(c.f) + '<small>' + st[i] + '</small>'); });
    return l.join(' + ') + ' → ' + r.join(' + ');
  }
  var STATE_HINT = 'At room temperature: metals are (s). Ionic compounds (metal + nonmetal) are (s). Br₂ is the only liquid nonmetal (l). I₂ and S are (s). H₂, N₂, O₂, F₂, Cl₂ are gases (g).';
  function stateStep(str, st, why) {
    var bad1 = st.map(function (x) { return x === '(s)' ? '(aq)' : x; }), bad2 = st.map(function (x, i) { return i === st.length - 1 ? (x === '(g)' ? '(l)' : '(g)') : x; }), bad3 = st.map(function (x) { return x === '(g)' ? '(s)' : x === '(s)' ? '(g)' : x; });
    return { type: 'choice', label: 'States:', q: 'Add the <b>states</b>. Which is right?', cols: 1,
      opts: C.opts(withStates(str, st), [bad1, bad2, bad3].map(function (b) { return { h: withStates(str, b), fb: STATE_HINT }; })),
      hint: STATE_HINT, why: why };
  }
  /* the same atoms, rearranged (Balance It’s animation from balance.js) */
  function rearr(str) { try { var P = C.parseEquation(str), r = C.rearrange && C.rearrange(P, P.answer); return r ? '<div class="art center">' + r + '</div>' : ''; } catch (x) { return ''; } }
  /* these don't form that way: Na, K, Zn nitrides are unstable; burning K makes KO₂, not K₂O */
  var SYN_NO = { 'Na N': 1, 'K N': 1, 'Zn N': 1, 'K O': 1 };
  function synth(M, X) {
    if (!M) { do { M = C.pick(SYN_M); X = C.pick(SYN_X); } while (SYN_NO[M + ' ' + X]); }
    var comp = C.compound(M, X), xs = elem(X), str = M + ' + ' + xs + ' -> ' + comp, st = [stE(M), stE(X), '(s)'];
    var steps = [
      { type: 'choice', label: 'Type:', q: 'Two <b>elements</b> go in. What type of reaction is this?', cols: 3,
        opts: C.opts('Synthesis', [{ h: 'Decomposition', fb: 'Decomposition starts with ONE compound and breaks it apart. Here two elements join.' }, { h: 'Single replacement', fb: 'Single replacement needs a compound to swap into. Here both reactants are elements.' }]),
        hint: 'Element + element → one compound: <b>synthesis</b> (A + B → AB).', why: 'Two elements join into one compound: <b>synthesis</b>.' },
      { type: 'choice', label: 'Nonmetal alone:', q: 'How is <b>' + nm(X) + '</b> written by itself?', cols: 3,
        opts: C.opts(C.fmt(xs), [X, X + '2', X + '3'].filter(function (x) { return x !== xs; }).map(function (x) { return { h: C.fmt(x), fb: 'Seven elements travel in pairs: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂. Everything else is one atom.' }; })),
        hint: 'The 7 diatomic elements come in pairs: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂. Any other element alone is just its symbol.',
        why: C.DIATOMIC.indexOf(X) >= 0 ? nm(X) + ' is one of the 7 diatomic elements: <b>' + C.fmt(xs) + '</b>.' : 'Sulfur is not diatomic: just <b>S</b>.' },
      { type: 'choice', label: 'Product:', q: M + ' makes ' + ionTxt(M) + ' and ' + nm(X) + ' makes ' + ionTxt(X) + '. What compound forms?', cols: 2,
        opts: formOpts(M, X, ' Don’t copy the 2 from ' + C.fmt(xs) + ': build it from the charges.'), hint: 'Use the charges: ' + ionTxt(M) + ' and ' + ionTxt(X) + '. Cross the numbers so the total is zero.', why: chargeWhy(M, X) },
      stateStep(str, st, M + ' is a metal (s). ' + C.fmt(xs) + ' is ' + st[1] + '. ' + C.fmt(comp) + ' is ionic, so it is a solid (s).')
    ];
    return { intro: '<p class="given-line">Predict the product and write the equation with states:</p><div class="final eqbig">' + M + ' + ' + C.fmt(xs) + ' → ?</div>', steps: steps,
      done: '<div class="final eqbig">' + withStates(str, st) + '</div>' + rearr(str) + '<p class="labnote">Balanced with the smallest whole numbers. Practice that part in ⚖️ Balance It!</p>' };
  }
  var CARB = ['Ca', 'Mg', 'Ba', 'Zn', 'Cu', 'Pb'];
  function decomp(M, X) {
    if (!M) { if (Math.random() < 0.3) { M = C.pick(CARB); X = 'CO3'; } else { M = C.pick(SYN_M); X = C.pick(SYN_X); } }
    var comp = C.compound(M, X), carb = X === 'CO3', typeStep = { type: 'choice', label: 'Type:', q: 'Only <b>one compound</b> goes in. What type of reaction is this?', cols: 3,
      opts: C.opts('Decomposition', [{ h: 'Synthesis', fb: 'Synthesis puts things together into ONE product. Here one compound breaks apart.' }, { h: 'Combustion', fb: 'Combustion needs O₂ and a fuel. Here one compound is heated and breaks apart.' }]),
      hint: 'One compound → two or more simpler things: <b>decomposition</b> (AB → A + B).', why: 'One compound breaks apart: <b>decomposition</b>.' };
    var str, st, steps;
    if (carb) {
      var ox = C.compound(M, 'O');
      str = comp + ' -> ' + ox + ' + CO2'; st = ['(s)', '(s)', '(g)'];
      steps = [typeStep,
        { type: 'choice', label: 'Products:', q: 'A metal <b>carbonate</b> (' + C.fmt(comp) + ') is heated. What does it break into?', cols: 1,
          opts: C.opts(C.fmt(ox) + ' + CO₂', [M + ' + C + O₂', M + ' + CO₃', C.fmt(ox) + ' + CO'].map(function (x) { return { h: C.fmt(x), fb: 'A carbonate gives off carbon dioxide gas and leaves the metal oxide behind.' }; })),
          hint: 'Metal carbonate → metal oxide + carbon dioxide. CO₃ = CO₂ + O: the extra O stays with the metal.', why: 'CO₃²⁻ splits into CO₂ (a gas that leaves) and O²⁻, which stays with ' + M + ': <b>' + C.fmt(ox) + ' + CO₂</b>.' },
        stateStep(str, st, 'The carbonate and the oxide are ionic solids (s). CO₂ is a gas (g).')];
    } else {
      var xs = elem(X);
      str = comp + ' -> ' + M + ' + ' + xs; st = ['(s)', stE(M), stE(X)];
      var n = C.counts(M, X);
      steps = [typeStep,
        { type: 'choice', label: 'Products:', q: 'A compound of two elements breaks back into its <b>elements</b>. What are the products?', cols: 2,
          opts: (function () {
            var fe = function (a) { return a.split(' + ').map(C.fmt).join(' + '); }, right = M + ' + ' + xs;
            var w = [M + ' + ' + X, (n[0] > 1 ? M + n[0] : M) + ' + ' + X + (n[1] > 1 ? n[1] : ''), M + '2 + ' + xs, M + ' + ' + X + '2'].filter(function (a) { return a !== right; });
            return C.opts(fe(right), w.map(function (a) { return { h: fe(a), fb: 'Write each element the way it exists by itself: metals as one atom, and the 7 diatomic elements in pairs. Don’t copy the small numbers from the compound.' }; }).slice(0, 3));
          })(),
          hint: 'Each element is written the way it is found alone. Metal: just the symbol. H, N, O, F, Cl, Br, I: in pairs (diatomic). The small numbers in the compound do NOT come along.',
          why: M + ' alone is <b>' + M + '</b>. ' + nm(X) + ' alone is <b>' + C.fmt(xs) + '</b>.' },
        stateStep(str, st, C.fmt(comp) + ' is ionic (s). ' + M + ' is a metal (s). ' + C.fmt(xs) + ' is ' + st[2] + '.')];
    }
    return { intro: '<p class="given-line">Predict the products and write the equation with states:</p><div class="final eqbig">' + C.fmt(comp) + ' → ?</div><p class="labnote">It is heated (or electricity runs through it).</p>', steps: steps,
      done: '<div class="final eqbig">' + withStates(str, st) + '</div>' + rearr(str) + '<p class="labnote">Balanced with the smallest whole numbers.</p>' };
  }
  var FUELS = [['CH4', 'methane', '(g)'], ['C2H6', 'ethane', '(g)'], ['C3H8', 'propane', '(g)'], ['C4H10', 'butane', '(g)'], ['C2H4', 'ethene', '(g)'], ['C2H2', 'acetylene', '(g)'],
    ['C2H6O', 'ethanol', '(l)'], ['CH4O', 'methanol', '(l)'], ['C6H12O6', 'glucose', '(s)'], ['C8H18', 'octane', '(l)'], ['C5H12', 'pentane', '(l)'], ['C3H6', 'propene', '(g)']];
  function comb(f) {
    f = f || C.pick(FUELS);
    var p = C.parseFormula(f[0]).atoms, x = p.C || 0, y = p.H || 0, z = p.O || 0, w = y / 2, oR = 2 * x + w, o2 = (oR - z) / 2, half = o2 % 1 !== 0;
    var str = f[0] + ' + O2 -> CO2 + H2O', st = [f[2], '(g)', '(g)', '(g)'], F = C.fmt(f[0]);
    var steps = [
      { type: 'choice', label: 'Type:', q: 'A fuel made of C and H' + (z ? ' (and O)' : '') + ' reacts with <b>O₂</b>. What type of reaction is this?', cols: 3,
        opts: C.opts('Combustion', [{ h: 'Synthesis', fb: 'Synthesis makes ONE product. Burning a fuel makes two.' }, { h: 'Single replacement', fb: 'Look at the pattern: a C-and-H fuel plus O₂ is burning.' }]),
        hint: 'Fuel (C and H) + O₂ → <b>combustion</b> (burning).', why: 'A hydrocarbon fuel + O₂: <b>combustion</b>.' },
      { type: 'choice', label: 'Products:', q: 'What are the products of complete combustion?', cols: 2,
        opts: C.opts('CO₂ + H₂O', ['CO₂ + H₂', 'C + H₂O', 'CO + H₂'].map(function (h) { return { h: h, fb: 'Every C joins O to make carbon dioxide, and every H joins O to make water.' }; })),
        hint: 'Burning always makes the same two things: carbon dioxide and water.', why: 'Complete combustion always makes <b>CO₂ + H₂O</b>.' },
      { type: 'num', label: 'CO₂:', q: 'Balance it, starting with <b>1</b> ' + F + '. How many <b>CO₂</b>?', ans: x, hint: 'Balance C first. Each CO₂ holds 1 C, and ' + F + ' has ' + x + ' C.', why: x + ' C → <b>' + x + ' CO₂</b>.' },
      { type: 'num', label: 'H₂O:', q: 'How many <b>H₂O</b>?', ans: w, fb: function (v) { return v === y ? 'Each H₂O holds 2 H. Divide by 2.' : ''; }, hint: 'Balance H next. ' + F + ' has ' + y + ' H, and each H₂O holds 2.', why: y + ' H ÷ 2 = <b>' + w + ' H₂O</b>.' },
      { type: 'num', label: 'O on the right:', q: 'Count the <b>O atoms</b> on the right now: ' + x + ' CO₂ + ' + w + ' H₂O.', ans: oR, hint: 'Each CO₂ has 2 O, each H₂O has 1 O: ' + x + ' × 2 + ' + w + ' × 1.', why: x + ' × 2 + ' + w + ' = <b>' + oR + '</b> O atoms.' },
      { type: 'num', label: 'O₂:', q: 'How many <b>O₂</b> on the left? ' + (z ? '(' + F + ' already brings ' + z + ' O.) ' : '') + 'A half is OK for now.', ans: o2, tol: 0.001,
        fb: function (v) { return v === oR ? 'O₂ comes in pairs. Divide by 2.' : ''; },
        hint: (z ? 'Take away the ' + z + ' O the fuel already has (' + oR + ' − ' + z + ' = ' + (oR - z) + '). Then d' : 'D') + 'ivide by 2, because each O₂ is 2 O atoms.',
        why: (z ? oR + ' − ' + z + ' = ' + (oR - z) + '. ' : '') + (oR - z) + ' ÷ 2 = <b>' + C.fmtNum(o2) + ' O₂</b>.' }
    ];
    if (half) steps.push({ type: 'choice', label: 'Whole numbers:', q: 'You can’t have half a molecule. Multiply everything by <b>2</b>. Which is the balanced equation?', cols: 1,
      opts: (function () {
        var L = function (a, b, c, d) { var k = function (n, f) { return (n !== 1 ? C.fmtNum(n) + ' ' : '') + C.fmt(f); }; return k(a, f[0]) + ' + ' + k(b, 'O2') + ' → ' + k(c, 'CO2') + ' + ' + k(d, 'H2O'); };
        return C.opts(L(2, 2 * o2, 2 * x, 2 * w), [L(1, o2, x, w), L(2, 2 * o2, x, w), L(2, o2 + 1, 2 * x, 2 * w)].map(function (h) { return { h: h, fb: 'Multiply EVERY coefficient by 2, including the 1 in front of the fuel.' }; }));
      })(),
      hint: 'Double all four numbers: 1 → 2, ' + x + ' → ' + 2 * x + ', ' + C.fmtNum(o2) + ' → ' + 2 * o2 + ', ' + w + ' → ' + 2 * w + '.', why: '×2: <b>' + C.eqHtml(str) + '</b>.' });
    return { intro: '<p class="given-line">Complete combustion of <b>' + f[1] + '</b>. Predict the products, balance, and add states:</p><div class="final eqbig">' + F + ' + O₂ → ?</div>', steps: steps,
      done: '<div class="final eqbig">' + withStates(str, st) + '</div>' + C.eqStrip(str) + rearr(str) + '<p class="labnote">The water comes off as steam (g) because burning is hot.</p>' };
  }
  var MODE_KEY = 'aslcool-chem-predict', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return srMetal('Zn', ['Cu', 'SO4']); }, function () { return srMetal('Cu', ['Zn', 'Cl']); }, function () { return srHalogen('Cl', ['K', 'Br']); }, function () { return dr(['Ag', 'NO3'], ['Na', 'Cl']); }, function () { return dr(['K', 'NO3'], ['Na', 'Cl']); }];
  var EXA = [function () { return synth('Al', 'O'); }, function () { return decomp('Ca', 'CO3'); }, function () { return comb(FUELS[2]); }, function () { return comb(FUELS[1]); }], exA = 0;
  C.ACT_PREDICT = {
    id: 'predict', title: 'Predict the Products', icon: '🔮', unit: [8],
    accelMake: function () { return C.pick([synth, decomp, comb, dr, srMetal])(); },
    blurb: 'Single replacement with the activity series, double replacement with the solubility rules. Or no reaction! Accel (⚡): synthesis, decomposition and combustion, with states.',
    top: '<div class="chips" id="prMode">' + [['mix', 'Mixed'], ['sr', 'Single replacement'], ['dr', 'Double replacement'], ['syn', '⚡ Synthesis'], ['dec', '⚡ Decomposition'], ['comb', '⚡ Combustion'], ['all', '⚡ All five']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return ['syn', 'dec', 'comb', 'all'].indexOf(mode) >= 0 ? EXA[exA++ % EXA.length]() : EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['sr', 'dr']) : mode === 'all' ? C.pick(['sr', 'dr', 'syn', 'dec', 'comb']) : mode; return C.tw(m === 'syn' ? synth() : m === 'dec' ? decomp() : m === 'comb' ? comb() : m === 'dr' ? dr() : Math.random() < 0.25 ? srHalogen() : srMetal(), m); },
    mount: function (stage) {
      var b = stage.querySelector('#prMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_PREDICT.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: predicting products</summary><ul>' +
      '<li><b>Single replacement</b> (A + BC → AC + B): the element alone only replaces one that is <b>less active</b>. Metals: ' + C.METAL_SERIES.join(' &gt; ') + '. Halogens: F &gt; Cl &gt; Br &gt; I.</li>' +
      '<li><b>Double replacement</b> (AB + CD → AD + CB): the positive ions swap partners. It only happens if a <b>solid</b> (precipitate), water or a gas forms. Otherwise: no reaction.</li>' +
      '<li>⚡ <b>Synthesis</b> (A + B → AB): two elements make an ionic compound. <b>Decomposition</b> (AB → A + B): a compound breaks into its elements; a metal carbonate → metal oxide + CO₂. <b>Combustion</b>: fuel + O₂ → CO₂ + H₂O. Balance C, then H, then O last.</li>' +
      '<li>States: metals and ionic compounds (s), Br₂ (l), I₂ and S (s), H₂ N₂ O₂ F₂ Cl₂ (g), dissolved in water (aq).</li>' +
      '<li>Always build new formulas from the <b>charges</b>, never by copying the old numbers.</li>' +
      '<li>Elements alone that come in pairs: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.</li></ul>' + RULES + '</details>'
  };
})();
