/* asl.cool/chem: Nuclear Chemistry (Chem Prep Unit 3, this year's order: band of stability, types of decay (alpha, beta,
   gamma), fission & fusion, half-life). Our own problems only. Every done screen moves:
   band  = the dot slides toward the band (beta: one neutron becomes a proton; alpha: −2 protons −2 neutrons)
   decay = the nucleus throws out its particle; what stops alpha, beta and gamma
   fission/fusion = a neutron splits a big nucleus / two small nuclei crash and join
   half-life = candies "decay" (flip to blank) half at a time, like the M&M lab. */
(function () {
  'use strict';
  var C = window.Chem;
  var TX = ' font-family="system-ui,sans-serif"';
  var RED = '#dc2626', GRAY = '#94a3b8', BLUE = '#2563eb';
  function el(z) { var e = C.PT[z - 1]; return { s: e.s, n: e.n.toLowerCase() }; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function zt(z) { return z < 0 ? '−' + (-z) : String(z); }
  function iso(sym, A, Z) { return '<span class="iso"><span class="iso-n"><span>' + A + '</span><span>' + zt(Z) + '</span></span><span class="iso-s">' + sym + '</span></span>'; }
  var P = { a: iso('He', 4, 2), b: iso('e', 0, -1), g: iso('γ', 0, 0), n: iso('n', 1, 0), p: iso('H', 1, 1) };
  var PN = { a: 'alpha particle', b: 'beta particle', g: 'gamma ray', n: 'neutron', p: 'proton' };
  /* SMIL: values at times (seconds) over a loop of D seconds */
  function an(attr, vals, ts, D) {
    if (ts[0] !== 0) { ts = [0].concat(ts); vals = [vals[0]].concat(vals); }
    if (ts[ts.length - 1] !== D) { ts = ts.concat([D]); vals = vals.concat([vals[vals.length - 1]]); }
    return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(function (t) { return (t / D).toFixed(4); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>';
  }
  function svg(W, H, inner, label, dw) { return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(dw || W) + '" style="max-width:100%;height:auto" role="img" aria-label="' + label + '">' + inner + '</svg>'; }
  /* a nucleus: p protons and n neutrons packed in a sunflower */
  function nucleus(cx, cy, p, n, r) {
    var tot = p + n, out = '', list = [], i; r = r || 6;
    for (i = 0; i < tot; i++) list.push(i < p);
    list = C.shuffle(list);
    for (i = 0; i < tot; i++) { var a = i * 2.39996, d = r * 0.95 * Math.sqrt(i + 0.5); out += '<circle cx="' + (cx + Math.cos(a) * d).toFixed(1) + '" cy="' + (cy + Math.sin(a) * d).toFixed(1) + '" r="' + r + '" fill="' + (list[i] ? RED : GRAY) + '" stroke="#141833" stroke-width="1"/>'; }
    return out;
  }
  function nucR(tot, r) { return (r || 6) * 0.95 * Math.sqrt(tot) + (r || 6); }

  /* ================= band of stability ================= */
  function center(Z) { var d = Math.max(0, Z - 20); return Z + 0.45 * d + 0.004 * d * d; }
  function wid(Z) { return 1.5 + 0.06 * Z; }
  /* real STABLE isotopes (protons,neutrons) that sit inside the drawn band: the "stable" examples come only from here */
  var STABLE = '6,6 7,7 8,8 9,10 10,10 11,12 12,12 13,14 14,14 15,16 16,16 17,18 19,20 20,20 24,28 25,30 26,30 27,32 28,30 29,34 30,34 31,38 33,42 35,44 37,48 38,50 39,50 40,50 41,52 42,56 44,58 45,58 46,60 47,60 48,66 50,70 51,70 53,74 54,78 55,78 56,82 57,82 58,82 60,82 62,90 63,90 64,94 65,94 66,98 67,98 68,98 69,100 70,104 71,104 72,108 73,108 74,110 75,110 76,116 77,116 78,117 79,118 80,122';
  var sx = function (Z) { return 46 + Z * 2.9; }, sy = function (N) { return 262 - N * 1.52; };
  function chart(Z, N, mode) {
    var h = '', i, up = [], lo = [];
    for (i = 1; i <= 83; i++) { up.push(sx(i).toFixed(1) + ',' + sy(center(i) + wid(i)).toFixed(1)); lo.unshift(sx(i).toFixed(1) + ',' + sy(Math.max(0, center(i) - wid(i))).toFixed(1)); }
    h += '<rect x="46" y="18" width="' + (sx(96) - 46) + '" height="' + (sy(0) - 18) + '" fill="#151833"/>';
    for (i = 0; i <= 90; i += 10) h += '<line x1="' + sx(i) + '" y1="18" x2="' + sx(i) + '" y2="' + sy(0) + '" stroke="#2a3060"/><text x="' + sx(i) + '" y="' + (sy(0) + 13) + '" text-anchor="middle" font-size="9" fill="#a4aaca"' + TX + '>' + i + '</text>';
    for (i = 0; i <= 160; i += 20) h += '<line x1="46" y1="' + sy(i) + '" x2="' + sx(96) + '" y2="' + sy(i) + '" stroke="#2a3060"/><text x="42" y="' + (sy(i) + 3) + '" text-anchor="end" font-size="9" fill="#a4aaca"' + TX + '>' + i + '</text>';
    h += '<polygon points="' + up.concat(lo).join(' ') + '" fill="#22c55e" opacity=".4" stroke="#22c55e" stroke-width="1.5"/>' +
      '<line x1="' + sx(0) + '" y1="' + sy(0) + '" x2="' + sx(96) + '" y2="' + sy(96) + '" stroke="#f5c537" stroke-dasharray="4 4" stroke-width="1.5"/><text x="' + (sx(70) + 4) + '" y="' + (sy(70) + 14) + '" font-size="9" fill="#f5c537"' + TX + '>1 : 1 line</text>' +
      '<line x1="' + sx(83) + '" y1="18" x2="' + sx(83) + '" y2="' + sy(0) + '" stroke="#f87171" stroke-dasharray="3 3" stroke-width="1.5"/><text x="' + (sx(83) - 3) + '" y="30" text-anchor="end" font-size="9" font-weight="800" fill="#f87171"' + TX + '>83</text>' +
      '<text x="' + sx(30) + '" y="' + sy(center(30) + 17) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#86efac"' + TX + '>band of stability</text>' +
      '<text x="' + ((46 + sx(96)) / 2) + '" y="' + (sy(0) + 27) + '" text-anchor="middle" font-size="10.5" fill="#a4aaca"' + TX + '>Protons (Z) →</text>' +
      '<text transform="translate(13 ' + (sy(80)) + ') rotate(-90)" text-anchor="middle" font-size="10.5" fill="#a4aaca"' + TX + '>Neutrons (N) →</text>';
    if (Z != null) {
      h += '<line x1="' + sx(Z) + '" y1="' + sy(N) + '" x2="' + sx(Z) + '" y2="' + sy(0) + '" stroke="#eef0fa" stroke-dasharray="2 3" opacity=".6"/><line x1="46" y1="' + sy(N) + '" x2="' + sx(Z) + '" y2="' + sy(N) + '" stroke="#eef0fa" stroke-dasharray="2 3" opacity=".6"/>';
      if (mode) h += mode; else h += '<circle cx="' + sx(Z) + '" cy="' + sy(N) + '" r="6" fill="#fff" stroke="#141833" stroke-width="2"/>';
    }
    return svg(sx(96) + 8, sy(0) + 34, h, 'band of stability chart', (sx(96) + 8) * 1.35);
  }
  function bandMove(Z, N, cs) {
    var path = [[Z, N]], z = Z, n = N, lab, col = '#fff', i;
    if (cs === 'above') { for (i = 0; i < 6 && n > center(z) + wid(z) * 0.4; i++) { z += 1; n -= 1; path.push([z, n]); } lab = 'β beta decay: 1 neutron → 1 proton'; col = '#60a5fa'; }
    else if (cs === 'big') { for (i = 0; i < 5 && z > 82; i++) { z -= 2; n -= 2; path.push([z, n]); } lab = 'α alpha decay: −2 protons, −2 neutrons'; col = '#fbbf24'; }
    else if (cs === 'below') { for (i = 0; i < 6 && n < center(z) - wid(z) * 0.4; i++) { z -= 1; n += 1; path.push([z, n]); } lab = 'decays toward the band'; col = '#f472b6'; }
    else lab = 'in the band: stable, it stays put';
    var steps = path.length - 1, D = 1.2 + steps * 0.9 + 2.2, ts = [0, 1.2], xs = [sx(Z), sx(Z)], ys = [sy(N), sy(N)], h = '';
    for (i = 1; i <= steps; i++) { ts.push(1.2 + i * 0.9); xs.push(sx(path[i][0])); ys.push(sy(path[i][1])); h += '<line x1="' + sx(path[i - 1][0]).toFixed(1) + '" y1="' + sy(path[i - 1][1]).toFixed(1) + '" x2="' + sx(path[i][0]).toFixed(1) + '" y2="' + sy(path[i][1]).toFixed(1) + '" stroke="' + col + '" stroke-width="2.5" opacity="0">' + an('opacity', [0, 0, 1], [0, 1.2 + i * 0.9, 1.2 + i * 0.9 + 0.01], D) + '</line>'; }
    h += '<circle cx="' + sx(Z) + '" cy="' + sy(N) + '" r="6" fill="#fff" stroke="#141833" stroke-width="2">' + (steps ? an('cx', xs.map(function (v) { return v.toFixed(1); }), ts, D) + an('cy', ys.map(function (v) { return v.toFixed(1); }), ts, D) : an('r', [6, 9, 6], [0, D / 2, D], D)) + '</circle>' +
      '<text x="' + (sx(96) - 4) + '" y="' + (sy(0) - 8) + '" text-anchor="end" font-size="11" font-weight="800" fill="' + col + '"' + TX + '>' + lab + '</text>';
    return h;
  }
  function bandProb(cs) {
    cs = cs || C.pick(['in', 'above', 'above', 'below', 'big']);
    var Z, N;
    if (cs === 'big') { Z = ri(84, 94); N = Math.round(center(Z)) + ri(-2, 2); }
    else {
      if (cs === 'in') { var st = C.pick(STABLE.split(' ')).split(','); Z = +st[0]; N = +st[1]; }
      else {
        Z = cs === 'below' ? ri(24, 80) : ri(6, 80); /* below: small atoms that far below the band don't exist */
        var c = center(Z), w = wid(Z);
        N = cs === 'above' ? Math.round(c + w + Math.max(4, 0.16 * Z)) + ri(0, 3) : Math.round(c - w - Math.max(2, 0.16 * Z - 2)) - ri(0, 2);
      }
    }
    var e = el(Z), A = Z + N, nm = e.n + '-' + A;
    var where = { in: 'Inside the green band', above: 'Above the band: too many neutrons', below: 'Below the band: too few neutrons', big: 'Past 83 protons' };
    var whereFb = { in: 'Is the dot on the green part?', above: 'Look up: is the dot higher than the band? Higher = more neutrons.', below: 'Look down: is the dot lower than the band? Lower = fewer neutrons.', big: 'Look at the red 83 line. Is the dot to the right of it?' };
    var steps = [
      { type: 'num', label: 'Protons:', q: 'How many <b>protons</b> does ' + nm + ' have? (The atomic number on the periodic table.)', ans: Z, hint: 'Find ' + e.n + ' (' + e.s + ') on the periodic table. Its atomic number = the number of protons.', why: e.s + ' is element <b>' + Z + '</b>: ' + Z + ' protons.' },
      { type: 'num', label: 'Neutrons:', q: 'How many <b>neutrons</b>? (Neutrons = mass number − protons)', ans: N, hint: A + ' − ' + Z + '.', fb: function (v) { return v === A ? 'That is the mass number (protons + neutrons). Subtract the protons.' : ''; }, why: A + ' − ' + Z + ' = <b>' + N + ' neutrons</b>' },
      { type: 'choice', label: 'On the chart:', q: 'Here is (' + Z + ' protons, ' + N + ' neutrons) on the chart. Where is it?', cols: 1, art: '<div class="art center">' + chart(Z, N) + '</div>',
        opts: C.opts(where[cs], Object.keys(where).filter(function (k) { return k !== cs; }).map(function (k) { return { h: where[k], fb: whereFb[k] }; })),
        hint: 'Find ' + Z + ' on the bottom (protons) and ' + N + ' on the side (neutrons). Is the dot on the green band, above it, below it, or past the red 83 line?', why: '<b>' + where[cs] + '</b>.' },
      { type: 'choice', label: 'Stable?', q: 'So is ' + nm + ' stable or unstable (radioactive)?', cols: 1,
        opts: C.opts(cs === 'in' ? 'Stable: it is inside the band' : 'Unstable (radioactive): it is outside the band', [
          { h: cs === 'in' ? 'Unstable (radioactive): it is outside the band' : 'Stable: it is inside the band', fb: 'Inside the band = stable. Anywhere else = unstable.' },
          { h: cs === 'big' ? 'Stable: everything with fewer than 83 protons is stable' : 'Stable: the protons and neutrons are exactly equal', fb: cs === 'big' ? 'It has MORE than 83 protons. Past 83, every nucleus is unstable.' : 'Equal is only “right” for small atoms. Big atoms need more neutrons than protons.' }]),
        hint: 'Inside the green band → stable. Above, below, or past 83 protons → unstable (it will decay).', why: cs === 'in' ? 'Inside the band: <b>stable</b>.' : '<b>Unstable</b>: it will decay until it gets into the band.' }];
    if (cs === 'above' || cs === 'big') steps.push({ type: 'choice', label: 'It decays by:', q: cs === 'above' ? 'It has too many neutrons. Which decay fixes that?' : 'It is too big (over 83 protons). Which decay makes it smaller fastest?', cols: 1,
      opts: C.opts(cs === 'above' ? 'Beta decay: a neutron turns into a proton' : 'Alpha decay: it throws out 2 protons and 2 neutrons', [
        { h: cs === 'above' ? 'Alpha decay: it throws out 2 protons and 2 neutrons' : 'Beta decay: a neutron turns into a proton', fb: cs === 'above' ? 'The problem is too many NEUTRONS. Beta turns one neutron into a proton.' : 'Beta does not make the nucleus smaller: the mass number stays the same.' },
        { h: 'Gamma decay: only energy comes out', fb: 'Gamma rays have no mass and no charge, so the protons and neutrons do not change.' }]),
      hint: 'Too many neutrons → beta (n → p). Too big → alpha (loses 2 p and 2 n).', why: cs === 'above' ? '<b>Beta decay</b>: each one turns a neutron into a proton.' : '<b>Alpha decay</b>: each one takes away 2 protons and 2 neutrons.' });
    return {
      intro: '<p class="given-line">Use the band of stability. Is <b>' + nm + '</b> stable?</p><div class="art center">' + chart() + '</div>',
      steps: steps,
      done: '<div class="art center">' + chart(Z, N, bandMove(Z, N, cs)) + '</div><div class="final">' + nm + ': ' + (cs === 'in' ? 'stable' : 'unstable') + '</div><p class="labnote">Inside the band = stable. Small atoms like a 1 : 1 ratio; bigger atoms need more neutrons. Past 83 protons, nothing is stable.</p>'
    };
  }

  /* ================= decay ================= */
  var ALPHA = [['U', 92, 238], ['Ra', 88, 226], ['Po', 84, 210], ['Pu', 94, 239], ['Th', 90, 232], ['Rn', 86, 222], ['Am', 95, 241], ['Po', 84, 218]];
  var BETA = [['C', 6, 14], ['Co', 27, 60], ['Sr', 38, 90], ['I', 53, 131], ['Cs', 55, 137], ['H', 1, 3], ['P', 15, 32], ['K', 19, 40], ['Th', 90, 234]];
  function decayPic(par, t, prod) {
    var W = 340, H = 170, D = 5, cx = 90, cy = 85, h = '', sm = Math.min(18, par[1] > 20 ? 18 : par[2]), sp = Math.min(sm, Math.max(1, Math.round(sm * par[1] / par[2])));
    h += nucleus(cx, cy, sp, sm - sp, 6);
    if (t === 'a') {
      var g = '<g>' + nucleus(0, 0, 2, 2, 5) + an('opacity', [0, 0, 1, 1, 0], [0, 1, 1.05, 4.2, 4.6], D) + '<animateTransform attributeName="transform" type="translate" values="' + cx + ' ' + cy + ';' + cx + ' ' + cy + ';' + (cx + 170) + ' ' + (cy - 30) + ';' + (cx + 170) + ' ' + (cy - 30) + '" keyTimes="0;' + (1 / D).toFixed(3) + ';' + (2.6 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></g>';
      h += g + '<text x="' + (cx + 170) + '" y="' + (cy - 52) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#fbbf24"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 2.6, 2.7, 4.2, 4.6], D) + 'α: 2 protons + 2 neutrons</text>';
    } else if (t === 'b') {
      h += '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="' + GRAY + '" stroke="#fff" stroke-width="1.5">' + an('fill', [GRAY, GRAY, RED, RED, GRAY], [0, 0.9, 1, 4.4, 4.6], D) + '</circle>' +
        '<g opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 1, 1.05, 4.2, 4.6], D) + '<circle r="5" fill="' + BLUE + '"/><text y="3.5" text-anchor="middle" font-size="10" font-weight="900" fill="#fff"' + TX + '>−</text><animateTransform attributeName="transform" type="translate" values="' + cx + ' ' + cy + ';' + cx + ' ' + cy + ';' + (cx + 200) + ' ' + (cy - 40) + ';' + (cx + 200) + ' ' + (cy - 40) + '" keyTimes="0;' + (1 / D).toFixed(3) + ';' + (2 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></g>' +
        '<text x="' + (cx + 160) + '" y="' + (cy - 62) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#60a5fa"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 2, 2.1, 4.2, 4.6], D) + 'β: a fast electron</text>' +
        '<text x="' + cx + '" y="' + (cy + 62) + '" text-anchor="middle" font-size="11" fill="#eef0fa"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 1.2, 1.3, 4.2, 4.6], D) + 'a neutron became a proton</text>';
    } else {
      h += '<path d="M' + (cx + 30) + ' ' + cy + ' q6 -10 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#a78bfa" stroke-width="3" fill="none" opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 1, 1.05, 4.2, 4.6], D) + '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;110 0;110 0" keyTimes="0;' + (1 / D).toFixed(3) + ';' + (2.4 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></path>' +
        '<text x="' + (cx + 180) + '" y="' + (cy - 26) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#a78bfa"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 2.2, 2.3, 4.2, 4.6], D) + 'γ: pure energy</text>';
    }
    if (prod) h += '<text x="' + cx + '" y="' + (cy - 44) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#eef0fa"' + TX + '>' + prod[0] + an('opacity', [1, 1, 0, 0, 1], [0, 1, 1.05, D - 0.3, D], D) + '</text><text x="' + cx + '" y="' + (cy - 44) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#f5c537"' + TX + ' opacity="0">' + prod[1] + an('opacity', [0, 0, 1, 1, 0], [0, 1, 1.05, D - 0.3, D], D) + '</text>';
    h += '<text x="' + cx + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="#a4aaca"' + TX + '>red = proton · gray = neutron</text>';
    return svg(W, H, h, 'nucleus giving off ' + PN[t], W * 1.3);
  }
  /* what stops each kind of radiation */
  function shieldPic(hi) {
    var W = 340, H = 190, D = 5, h = '', rows = [['a', 'α', '#fbbf24', 120], ['b', 'β', '#60a5fa', 190], ['g', 'γ', '#a78bfa', 262]];
    [['paper', 110, '#f1f5f9', 6], ['aluminum', 180, '#cbd5e1', 12], ['lead', 252, '#64748b', 26]].forEach(function (w) {
      h += '<rect x="' + w[1] + '" y="22" width="' + w[3] + '" height="132" rx="2" fill="' + w[2] + '"/><text x="' + (w[1] + w[3] / 2) + '" y="170" text-anchor="middle" font-size="10.5" font-weight="700" fill="#eef0fa"' + TX + '>' + w[0] + '</text>';
    });
    rows.forEach(function (r, i) {
      var y = 46 + i * 44, on = !hi || hi === r[0], stop = r[3] - (r[0] === 'g' ? -30 : 4);
      h += '<text x="22" y="' + (y + 4) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + r[2] + '" opacity="' + (on ? 1 : 0.35) + '"' + TX + '>' + r[1] + '</text>';
      for (var d = 0; d < 3; d++) {
        var b = d * 0.5;
        h += '<circle cy="' + y + '" r="' + (r[0] === 'a' ? 6 : 4) + '" fill="' + r[2] + '" opacity="0" cx="38">' + an('cx', [38, 38, stop, stop], [0, b, b + 2.2, D], D) + an('opacity', [0, 0, on ? 1 : 0.35, on ? 1 : 0.35, 0, 0], [0, b, b + 0.05, b + 2.2, b + 2.4, D], D) + '</circle>';
      }
    });
    h += '<text x="300" y="14" text-anchor="middle" font-size="9.5" fill="#a4aaca"' + TX + '>(γ gets weaker)</text>';
    return svg(W, H, h, 'what stops alpha, beta and gamma', W * 1.25);
  }
  var PROPS = {
    a: { what: 'A helium nucleus: 2 protons + 2 neutrons', ch: '+2', mass: 'Big: 4 amu', stop: 'A sheet of paper (or skin)' },
    b: { what: 'A fast electron from the nucleus', ch: '−1', mass: 'Tiny: almost 0 amu', stop: 'Aluminum foil or thick plastic' },
    g: { what: 'Pure energy (a wave), no particle', ch: '0', mass: 'None: 0 amu', stop: 'Thick lead or concrete' }
  };
  function decayProb(kind) {
    kind = kind || C.pick(['prod', 'prod', 'which', 'props']);
    if (kind === 'props') {
      var t = C.pick(['a', 'b', 'g']), nm = { a: 'alpha (α)', b: 'beta (β)', g: 'gamma (γ)' }, others = ['a', 'b', 'g'].filter(function (x) { return x !== t; });
      var ask = C.pick([['what', 'What is it?'], ['stop', 'What does it take to stop it?'], ['ch', 'What is its charge?']]);
      var ask2 = ask[0] === 'stop' ? ['what', 'What is it?'] : ['stop', 'What does it take to stop it?'];
      function stp(a) { return { type: 'choice', label: a[1], q: '<b>' + nm[t] + '</b> radiation. ' + a[1], cols: 1, opts: C.opts(PROPS[t][a[0]], others.map(function (o) { return { h: PROPS[o][a[0]], fb: 'That is ' + nm[o] + '.' }; })), hint: 'α = big helium nucleus (+2), stopped by paper. β = electron (−1), stopped by aluminum. γ = energy (0), needs lead or concrete.', why: '<b>' + PROPS[t][a[0]] + '</b>' }; }
      return { intro: '<p class="given-line">Know your radiation: <b>' + nm[t] + '</b>, written ' + P[t] + '.</p>', steps: [stp(ask), stp(ask2)],
        done: '<div class="art center">' + shieldPic(t) + '</div><div class="final">' + nm[t] + ': ' + PROPS[t].what + '</div><p class="labnote">The bigger the particle, the easier it is to stop: α by paper, β by aluminum, γ only by lead or concrete.</p>' };
    }
    var t2 = C.pick(['a', 'b']), par = C.pick(t2 === 'a' ? ALPHA : BETA), pe = el(par[1]), A2 = t2 === 'a' ? par[2] - 4 : par[2], Z2 = t2 === 'a' ? par[1] - 2 : par[1] + 1, de = el(Z2);
    var eq = '<span style="font-size:24px">' + iso(pe.s, par[2], par[1]) + ' → ' + (kind === 'prod' ? '<b style="color:#f5c537">?</b> + ' + P[t2] : iso(de.s, A2, Z2) + ' + <b style="color:#f5c537">?</b>') + '</span>';
    var full = '<span style="font-size:24px">' + iso(pe.s, par[2], par[1]) + ' → ' + iso(de.s, A2, Z2) + ' + ' + P[t2] + '</span>';
    var steps;
    if (kind === 'prod') {
      steps = [
        { type: 'choice', label: 'Particle:', q: 'It goes through <b>' + (t2 === 'a' ? 'alpha' : 'beta') + ' decay</b>. Which particle comes out?', cols: 4,
          opts: C.opts(P[t2], ['a', 'b', 'g', 'n'].filter(function (x) { return x !== t2; }).map(function (x) { return { h: P[x], fb: 'That is a ' + PN[x] + '.' }; })),
          hint: 'Alpha = a helium nucleus ⁴₂He. Beta = an electron ⁰₋₁e.', why: P[t2] + ' (' + PN[t2] + ')' },
        { type: 'num', label: 'Top number:', q: 'Top numbers (mass) must balance: ' + par[2] + ' = ? + ' + (t2 === 'a' ? 4 : 0) + '. What is the new mass number?', ans: A2, hint: par[2] + ' − ' + (t2 === 'a' ? 4 : 0) + '.', why: '<b>' + A2 + '</b>' + (t2 === 'b' ? ' (beta does not change the mass)' : '') },
        { type: 'num', label: 'Bottom number:', q: 'Bottom numbers (protons) must balance: ' + par[1] + ' = ? + (' + (t2 === 'a' ? 2 : '−1') + '). What is the new atomic number?', ans: Z2, hint: t2 === 'a' ? par[1] + ' − 2.' : par[1] + ' − (−1) = ' + par[1] + ' + 1. Minus a negative is plus!', fb: function (v) { return t2 === 'b' && v === par[1] - 1 ? 'Careful: ' + par[1] + ' = ? + (−1), so ? = ' + par[1] + ' + 1.' : ''; }, why: '<b>' + Z2 + '</b>' },
        { type: 'choice', label: 'New element:', q: 'Atomic number ' + Z2 + ' is which element?', cols: 4,
          opts: C.opts(de.s, [Z2 - 1, Z2 + 1, par[1], Z2 + 2].filter(function (z, i, a) { return z > 0 && z !== Z2 && a.indexOf(z) === i; }).slice(0, 3).map(function (z) { return { h: el(z).s, fb: el(z).s + ' is element ' + z + '.' }; })),
          hint: 'The atomic number decides the element. Find ' + Z2 + ' on the periodic table.', why: '<b>' + de.s + '</b> (' + de.n + ')' }];
    } else {
      var dA = par[2] - A2, dZ = par[1] - Z2;
      steps = [
        { type: 'num', label: 'Missing top:', q: 'Top numbers balance: ' + par[2] + ' = ' + A2 + ' + ?', ans: dA, hint: par[2] + ' − ' + A2 + '.', why: '<b>' + dA + '</b>' },
        { type: 'num', label: 'Missing bottom:', q: 'Bottom numbers balance: ' + par[1] + ' = ' + Z2 + ' + ?', ans: dZ, hint: par[1] + ' − ' + Z2 + (dZ < 0 ? '. It can be negative! Type −1 as -1.' : '.'), why: '<b>' + zt(dZ) + '</b>' },
        { type: 'choice', label: 'Particle:', q: 'Top ' + dA + ', bottom ' + zt(dZ) + '. Which particle is it?', cols: 4,
          opts: C.opts(P[t2], ['a', 'b', 'g', 'n'].filter(function (x) { return x !== t2; }).map(function (x) { return { h: P[x], fb: 'That is a ' + PN[x] + ': its numbers do not match.' }; })),
          hint: 'Match the numbers: ⁴₂He is alpha, ⁰₋₁e is beta, ⁰₀γ is gamma, ¹₀n is a neutron.', why: P[t2] + ': <b>' + (t2 === 'a' ? 'alpha decay' : 'beta decay') + '</b>' }];
    }
    return {
      intro: '<p class="given-line">' + (kind === 'prod' ? pe.n.charAt(0).toUpperCase() + pe.n.slice(1) + '-' + par[2] + ' goes through ' + (t2 === 'a' ? 'alpha' : 'beta') + ' decay. Complete the equation.' : 'Find the missing particle.') + '</p><div class="center" style="margin:10px 0">' + eq + '</div>',
      steps: steps,
      done: '<div class="art center">' + decayPic(par, t2, [pe.s + '-' + par[2], de.s + '-' + A2]) + '</div><div class="center" style="margin:6px 0">' + full + '</div><div class="final">' + (t2 === 'a' ? 'Alpha' : 'Beta') + ' decay: ' + pe.s + '-' + par[2] + ' → ' + de.s + '-' + A2 + '</div>' +
        '<p class="labnote">' + (t2 === 'a' ? 'Alpha: mass number − 4, atomic number − 2.' : 'Beta: mass number stays the same, atomic number + 1 (a neutron became a proton).') + ' The top numbers and the bottom numbers each add up the same on both sides.</p>'
    };
  }

  /* ================= fission & fusion ================= */
  var FF = [
    ['A uranium-235 nucleus absorbs a neutron and splits into barium and krypton.', 1],
    ['In the sun, hydrogen nuclei join together to make helium.', 0],
    ['A nuclear power plant makes electricity by splitting uranium atoms.', 1],
    ['Two small nuclei crash together at millions of degrees and become one bigger nucleus.', 0],
    ['A plutonium-239 nucleus breaks into two medium-sized nuclei and gives off neutrons.', 1],
    ['Stars make their light and heat this way.', 0],
    ['Each split gives off neutrons that split more nuclei: a chain reaction.', 1],
    ['Hydrogen-2 and hydrogen-3 combine to form helium-4 and a neutron.', 0]];
  var FISS = [[['U', 92, 235], ['Ba', 56, 141], ['Kr', 36, 92]], [['U', 92, 235], ['Xe', 54, 140], ['Sr', 38, 94]], [['U', 92, 235], ['Te', 52, 137], ['Zr', 40, 97]], [['U', 92, 235], ['Ba', 56, 144], ['Kr', 36, 89]], [['Pu', 94, 239], ['Xe', 54, 134], ['Zr', 40, 103]]];
  var FUS = [[['H', 1, 2], ['H', 1, 3], ['He', 2, 4], 'n', 1], [['H', 1, 2], ['H', 1, 2], ['He', 2, 3], 'n', 1], [['He', 2, 3], ['He', 2, 3], ['He', 2, 4], 'p', 2]];
  function ffPic(fis) {
    var W = 340, H = 170, D = 5.5, h = '', cy = 85, i;
    if (fis) {
      h += '<g>' + nucleus(0, 0, 9, 13, 5) + '<animateTransform attributeName="transform" type="translate" values="150 85;150 85;152 85;148 85;150 85;150 85" keyTimes="0;' + (1.3 / D).toFixed(3) + ';' + (1.5 / D).toFixed(3) + ';' + (1.7 / D).toFixed(3) + ';' + (1.9 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + an('opacity', [1, 1, 0, 0, 1], [0, 1.9, 2, D - 0.2, D], D) + '</g>';
      h += '<circle r="5" fill="' + GRAY + '" stroke="#fff" stroke-width="1.5" cy="85">' + an('cx', [10, 10, 125, 125], [0, 0.2, 1.3, D], D) + an('opacity', [1, 1, 0, 0, 1], [0, 1.3, 1.35, D - 0.2, D], D) + '</circle>';
      [[-1, 230, 50], [1, 240, 125]].forEach(function (s) {
        h += '<g opacity="0">' + nucleus(0, 0, 4, 6, 5) + an('opacity', [0, 0, 1, 1, 0], [0, 1.95, 2, D - 0.4, D - 0.2], D) + '<animateTransform attributeName="transform" type="translate" values="150 85;150 85;' + s[1] + ' ' + s[2] + ';' + s[1] + ' ' + s[2] + '" keyTimes="0;' + (2 / D).toFixed(3) + ';' + (3.2 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/></g>';
      });
      for (i = 0; i < 3; i++) { var ex = [325, 320, 300][i], ey = [85, 20, 150][i]; h += '<circle r="4.5" fill="' + GRAY + '" stroke="#fff" stroke-width="1.5" opacity="0">' + an('cx', [150, 150, ex, ex], [0, 2, 3.3, D], D) + an('cy', [85, 85, ey, ey], [0, 2, 3.3, D], D) + an('opacity', [0, 0, 1, 1, 0], [0, 1.95, 2, D - 0.4, D - 0.2], D) + '</circle>'; }
      h += '<text x="40" y="70" text-anchor="middle" font-size="11" fill="#eef0fa"' + TX + '>neutron' + an('opacity', [1, 1, 0, 0, 1], [0, 0.8, 1, D - 0.2, D], D) + '</text><text x="150" y="160" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 2, 2.1, D - 0.4, D - 0.2], D) + 'SPLIT! Energy + more neutrons</text>';
    } else {
      [[40, 1], [260, -1]].forEach(function (s, j) {
        h += '<g>' + nucleus(0, 0, 1, j ? 2 : 1, 6) + '<animateTransform attributeName="transform" type="translate" values="' + s[0] + ' 85;' + s[0] + ' 85;' + (150 - s[1] * 8) + ' 85;' + (150 - s[1] * 8) + ' 85" keyTimes="0;' + (0.3 / D).toFixed(3) + ';' + (1.8 / D).toFixed(3) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + an('opacity', [1, 1, 0, 0, 1], [0, 1.8, 1.85, D - 0.2, D], D) + '</g>';
      });
      h += '<circle cx="150" cy="85" r="10" fill="#fde047" opacity="0">' + an('r', [10, 10, 60, 60], [0, 1.8, 2.4, D], D) + an('opacity', [0, 0, 0.9, 0, 0], [0, 1.8, 1.9, 2.5, D], D) + '</circle>';
      h += '<g opacity="0">' + nucleus(150, 85, 2, 2, 6) + an('opacity', [0, 0, 1, 1, 0], [0, 1.9, 2, D - 0.4, D - 0.2], D) + '</g>';
      h += '<circle r="5" fill="' + GRAY + '" stroke="#fff" stroke-width="1.5" opacity="0">' + an('cx', [150, 150, 300, 300], [0, 2, 3.2, D], D) + an('cy', [85, 85, 30, 30], [0, 2, 3.2, D], D) + an('opacity', [0, 0, 1, 1, 0], [0, 1.95, 2, D - 0.4, D - 0.2], D) + '</circle>';
      h += '<text x="150" y="160" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 2, 2.1, D - 0.4, D - 0.2], D) + 'JOIN! A bigger nucleus + energy</text>';
    }
    return svg(W, H, h, fis ? 'fission: a neutron splits a big nucleus' : 'fusion: two small nuclei join', W * 1.3);
  }
  function ffProb(kind) {
    kind = kind || C.pick(['which', 'which', 'fis', 'fus']);
    if (kind === 'which') {
      var x = C.pick(FF), fis = x[1] === 1;
      return {
        intro: '<p class="given-line">' + x[0] + '</p>',
        steps: [
          { type: 'choice', label: 'Fission or fusion?', q: 'Is this fission or fusion?', cols: 1, opts: C.opts(fis ? 'Fission: splitting apart' : 'Fusion: joining together', [{ h: fis ? 'Fusion: joining together' : 'Fission: splitting apart', fb: fis ? 'Something heavy is breaking into pieces. That is fission.' : 'Small things are joining into one. That is fusion (FUSE = join).' }]),
            hint: '<b>Fission</b> = a big nucleus splits (power plants). <b>Fusion</b> = small nuclei fuse together (the sun).', why: fis ? '<b>Fission</b>: split apart.' : '<b>Fusion</b>: fuse together.' },
          { type: 'choice', label: 'Where:', q: 'Where does ' + (fis ? 'fission' : 'fusion') + ' happen?', cols: 1, opts: C.opts(fis ? 'Nuclear power plants (and atomic bombs)' : 'The sun and other stars', [{ h: fis ? 'The sun and other stars' : 'Nuclear power plants today', fb: fis ? 'Stars use fusion. Power plants split atoms.' : 'Power plants split atoms (fission). Stars join them.' }]),
            hint: 'Power plants split uranium. The sun joins hydrogen.', why: fis ? 'Power plants use <b>fission</b>.' : 'Stars run on <b>fusion</b>.' },
          { type: 'choice', label: 'Energy:', q: 'What happens to energy?', cols: 1, opts: C.opts('It gives off a HUGE amount of energy', [{ h: 'It takes in energy and gets cold', fb: 'Both fission and fusion give off enormous energy. That is why they power plants and stars.' }, { h: 'No energy change', fb: 'Both release huge amounts of energy.' }]),
            hint: 'Both fission and fusion release enormous energy: a tiny bit of mass turns into energy.', why: 'Both give off <b>huge</b> energy.' }],
        done: '<div class="art center">' + ffPic(fis) + '</div><div class="final">' + (fis ? 'Fission: a big nucleus splits' : 'Fusion: small nuclei join') + '</div><p class="labnote">Fission = split (power plants). Fusion = fuse (the sun). Both give off huge energy.</p>'
      };
    }
    if (kind === 'fis') {
      var f = C.pick(FISS), L = f[0][2] + 1, R = f[1][2] + f[2][2], nn = L - R;
      var eqQ = '<span style="font-size:22px">' + iso(f[0][0], f[0][2], f[0][1]) + ' + ' + P.n + ' → ' + iso(f[1][0], f[1][2], f[1][1]) + ' + ' + iso(f[2][0], f[2][2], f[2][1]) + ' + <b style="color:#f5c537">?</b> ' + P.n + '</span>';
      return {
        intro: '<p class="given-line">Fission: how many neutrons come out?</p><div class="center" style="margin:10px 0">' + eqQ + '</div>',
        steps: [
          { type: 'num', label: 'Left top:', q: 'Add the top numbers on the LEFT: ' + f[0][2] + ' + 1', ans: L, hint: 'The neutron counts as 1.', why: '<b>' + L + '</b>' },
          { type: 'num', label: 'Right top:', q: 'Add the top numbers of the two new nuclei: ' + f[1][2] + ' + ' + f[2][2], ans: R, hint: 'Just add them.', why: '<b>' + R + '</b>' },
          { type: 'num', label: 'Neutrons:', q: 'Each neutron has a top number of 1. How many neutrons make up the difference?', ans: nn, hint: L + ' − ' + R + '.', why: '<b>' + nn + ' neutrons</b>. Check the bottoms: ' + f[0][1] + ' + 0 = ' + f[1][1] + ' + ' + f[2][1] + ' ✓' }],
        done: '<div class="art center">' + ffPic(1) + '</div><div class="final">' + nn + ' neutrons</div><p class="labnote">The extra neutrons hit more nuclei and split them: a chain reaction.</p>'
      };
    }
    var u = C.pick(FUS), tA = u[0][2] + u[1][2] - u[2][2], tZ = u[0][1] + u[1][1] - u[2][1], part = u[3], cnt = u[4];
    var eqF = '<span style="font-size:22px">' + iso(u[0][0], u[0][2], u[0][1]) + ' + ' + iso(u[1][0], u[1][2], u[1][1]) + ' → ' + iso(u[2][0], u[2][2], u[2][1]) + ' + <b style="color:#f5c537">?</b></span>';
    return {
      intro: '<p class="given-line">Fusion: what else comes out?</p><div class="center" style="margin:10px 0">' + eqF + '</div>',
      steps: [
        { type: 'num', label: 'Missing top:', q: 'Top numbers: ' + u[0][2] + ' + ' + u[1][2] + ' = ' + u[2][2] + ' + ?', ans: tA, hint: (u[0][2] + u[1][2]) + ' − ' + u[2][2] + '.', why: '<b>' + tA + '</b>' },
        { type: 'num', label: 'Missing bottom:', q: 'Bottom numbers: ' + u[0][1] + ' + ' + u[1][1] + ' = ' + u[2][1] + ' + ?', ans: tZ, hint: (u[0][1] + u[1][1]) + ' − ' + u[2][1] + '.', why: '<b>' + tZ + '</b>' },
        { type: 'choice', label: 'It is:', q: 'Top ' + tA + ', bottom ' + tZ + '. What comes out?', cols: 2,
          opts: C.opts(cnt > 1 ? 'two protons: 2 ' + P[part] : 'a neutron: ' + P[part], [{ h: 'an alpha particle: ' + P.a, fb: 'Alpha would be top 4, bottom 2.' }, { h: cnt > 1 ? 'a neutron: ' + P.n : 'a proton: ' + P.p, fb: 'Check the bottom number: it counts protons.' }, { h: 'a beta particle: ' + P.b, fb: 'Beta would be top 0, bottom −1.' }]),
          hint: 'A neutron is ¹₀n (top 1, bottom 0). A proton is ¹₁H (top 1, bottom 1).', why: cnt > 1 ? '<b>2 protons</b> (2 ¹₁H)' : '<b>a neutron</b> ¹₀n' }],
      done: '<div class="art center">' + ffPic(0) + '</div><div class="final">' + (cnt > 1 ? '2 protons' : 'a neutron') + '</div><p class="labnote">Fusion joins small nuclei. It powers the sun.</p>'
    };
  }

  /* ================= half-life ================= */
  var MM = ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a16207'];
  function candyPic(n, m0, unit, hl, tu) {
    var W = 330, H = 230, per = 1.5, D = 1 + n * per + 2.5, h = '', order = C.shuffle(Array.apply(null, Array(64)).map(function (_, i) { return i; })), gone = {}, left = 64, i;
    for (var s = 1; s <= n; s++) { var k = left / 2; for (i = 64 - left; i < 64 - left + k; i++) gone[order[i]] = s; left -= k; }
    for (i = 0; i < 64; i++) {
      var x = 22 + (i % 8) * 22, y = 26 + Math.floor(i / 8) * 22, c = MM[i % MM.length], g = gone[i], t = g ? 1 + g * per - 0.3 : 0;
      h += '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + c + '">' + (g ? an('fill', [c, c, '#475569', '#475569'], [0, t, t + 0.3, D], D) : '') + '</circle>' +
        '<text x="' + x + '" y="' + (y + 3.5) + '" text-anchor="middle" font-size="9" font-weight="900" fill="#fff"' + TX + '>m' + (g ? an('opacity', [1, 1, 0, 0], [0, t, t + 0.1, D], D) : '') + '</text>';
    }
    h += '<text x="98" y="210" text-anchor="middle" font-size="10" fill="#a4aaca"' + TX + '>m side up = not decayed yet</text>';
    /* the graph */
    var gx = 200, gy = 20, gw = 120, gh = 160, pts = [];
    for (i = 0; i <= n; i++) pts.push([gx + i * gw / Math.max(n, 1), gy + gh - gh / Math.pow(2, i)]);
    h += '<line x1="' + gx + '" y1="' + gy + '" x2="' + gx + '" y2="' + (gy + gh) + '" stroke="#a4aaca"/><line x1="' + gx + '" y1="' + (gy + gh) + '" x2="' + (gx + gw) + '" y2="' + (gy + gh) + '" stroke="#a4aaca"/>' +
      '<text x="' + (gx + gw / 2) + '" y="' + (gy + gh + 14) + '" text-anchor="middle" font-size="9.5" fill="#a4aaca"' + TX + '>half-lives →</text>';
    for (i = 0; i <= n; i++) {
      var tt = i ? 1 + i * per : 0;
      if (i) h += '<line x1="' + pts[i - 1][0].toFixed(1) + '" y1="' + pts[i - 1][1].toFixed(1) + '" x2="' + pts[i][0].toFixed(1) + '" y2="' + pts[i][1].toFixed(1) + '" stroke="#f5c537" stroke-width="2.5" opacity="0">' + an('opacity', [0, 0, 1, 1], [0, tt, tt + 0.05, D], D) + '</line>';
      h += '<circle cx="' + pts[i][0].toFixed(1) + '" cy="' + pts[i][1].toFixed(1) + '" r="3.5" fill="#f5c537" opacity="' + (i ? 0 : 1) + '">' + (i ? an('opacity', [0, 0, 1, 1], [0, tt, tt + 0.05, D], D) : '') + '</circle>';
      var amt = Math.round(m0 / Math.pow(2, i) * 1000) / 1000, tEnd = i < n ? 1 + (i + 1) * per : D;
      h += '<text x="' + (gx + gw) + '" y="12" text-anchor="end" font-size="11" font-weight="800" fill="#f5c537"' + TX + ' opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tt, tt + 0.05, tEnd - 0.05, tEnd, D], D) + (i * hl) + ' ' + tu + ': ' + amt + ' ' + unit + '</text>';
    }
    return svg(W, H, h, 'half-life candies', W * 1.3);
  }
  var TU = [['years', [5, 8, 10, 12, 20, 25, 30, 50, 100, 1600, 5730]], ['days', [2, 3, 4, 5, 8, 14, 15, 30]], ['hours', [2, 3, 4, 6, 8, 12, 15]], ['minutes', [2, 5, 10, 20, 30]], ['seconds', [5, 10, 20, 30, 45]]];
  function f3(v) { return String(Math.round(v * 1000) / 1000); }
  function halfProb(kind) {
    kind = kind || C.pick(['left', 'left', 'pct', 'time', 'hl']);
    var tu = C.pick(TU), hl = C.pick(tu[1]), n = ri(2, 5), m0 = C.pick([16, 32, 40, 48, 64, 80, 100, 120, 160, 200, 240, 320, 400, 500, 800]), left = m0 / Math.pow(2, n), t = n * hl, steps, intro, fin;
    var chain = Array.apply(null, Array(n + 1)).map(function (_, i) { return f3(m0 / Math.pow(2, i)); }).join(' → ');
    if (kind === 'pct') {
      var pc = 100 / Math.pow(2, n);
      intro = 'What percent of a radioactive sample is left after <b>' + n + ' half-lives</b>?';
      steps = [{ type: 'num', label: 'Percent left:', q: 'Start at 100% and cut it in half ' + n + ' times.', unit: '%', ans: pc, tol: 0.01, hint: 'Halve ' + n + ' times: 100 → 50 → 25 → …', fb: function (v) { return Math.abs(v - 100 / n) < 0.1 ? 'Not divide by ' + n + ': cut in HALF ' + n + ' times.' : ''; }, why: Array.apply(null, Array(n + 1)).map(function (_, i) { return f3(100 / Math.pow(2, i)) + '%'; }).join(' → ') + ': <b>' + f3(pc) + '%</b>' }];
      fin = f3(pc) + '% left'; m0 = 100;
      return { intro: '<p class="given-line">' + intro + '</p>', steps: steps, done: '<div class="art center">' + candyPic(n, 100, '%', 1, 'half-lives') + '</div><div class="final">' + fin + '</div><p class="labnote">Each half-life, half of what is LEFT decays.</p>' };
    }
    var cnt = { type: 'num', label: 'Half-lives:', q: 'How many half-lives is that? (time ÷ half-life)', ans: n, hint: t + ' ÷ ' + hl + '.', why: t + ' ÷ ' + hl + ' = <b>' + n + ' half-lives</b>' };
    if (kind === 'left') {
      intro = 'A <b>' + m0 + ' g</b> sample has a half-life of <b>' + hl + ' ' + tu[0] + '</b>. How much is left after <b>' + t + ' ' + tu[0] + '</b>?';
      steps = [cnt, { type: 'num', label: 'Amount left:', q: 'Cut ' + m0 + ' g in half ' + n + ' times.', unit: 'g', ans: left, tol: Math.max(0.01, left * 0.005), hint: 'Halve it ' + n + ' times: ' + m0 + ' → ' + f3(m0 / 2) + ' → …', fb: function (v) { return Math.abs(v - m0 / n) < 0.01 ? 'Not ÷ ' + n + ': halve it ' + n + ' times.' : Math.abs(v - m0 / Math.pow(2, n - 1)) < 0.01 ? 'One more half to go.' : ''; }, why: chain + ' g: <b>' + f3(left) + ' g</b>' }];
      fin = f3(left) + ' g left';
    } else if (kind === 'time') {
      intro = 'A sample starts at <b>' + m0 + ' g</b>. Its half-life is <b>' + hl + ' ' + tu[0] + '</b>. How long until only <b>' + f3(left) + ' g</b> is left?';
      steps = [{ type: 'num', label: 'Half-lives:', q: 'How many times do you halve ' + m0 + ' g to reach ' + f3(left) + ' g?', ans: n, hint: 'Count the halvings: ' + m0 + ' → ' + f3(m0 / 2) + ' → …', why: chain + ' g: <b>' + n + ' half-lives</b>' },
        { type: 'num', label: 'Time:', q: 'Time = number of half-lives × half-life = ' + n + ' × ' + hl, unit: tu[0], ans: t, hint: 'Multiply.', why: '<b>' + t + ' ' + tu[0] + '</b>' }];
      fin = t + ' ' + tu[0];
    } else {
      intro = 'A <b>' + m0 + ' g</b> sample decays to <b>' + f3(left) + ' g</b> in <b>' + t + ' ' + tu[0] + '</b>. What is its half-life?';
      steps = [{ type: 'num', label: 'Half-lives:', q: 'How many times was ' + m0 + ' g cut in half to reach ' + f3(left) + ' g?', ans: n, hint: 'Count: ' + m0 + ' → ' + f3(m0 / 2) + ' → …', why: chain + ' g: <b>' + n + ' half-lives</b>' },
        { type: 'num', label: 'Half-life:', q: 'Half-life = total time ÷ number of half-lives = ' + t + ' ÷ ' + n, unit: tu[0], ans: hl, hint: 'Divide.', why: '<b>' + hl + ' ' + tu[0] + '</b>' }];
      fin = 'Half-life = ' + hl + ' ' + tu[0];
    }
    return { intro: '<p class="given-line">' + intro + '</p>', steps: steps,
      done: '<div class="art center">' + candyPic(n, m0, 'g', hl, tu[0]) + '</div><div class="final">' + fin + '</div><p class="labnote">Each half-life, half of what is LEFT decays, like flipping candies in the M&amp;M lab.</p>' };
  }

  var MODE_KEY = 'aslcool-chem-nuclear', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return bandProb('above'); }, function () { return decayProb('prod'); }, function () { return ffProb('fis'); }, function () { return halfProb('left'); }];
  function pick(m) { return m === 'band' ? bandProb() : m === 'decay' ? decayProb() : m === 'ff' ? ffProb() : halfProb(); }
  C.ACT_NUCLEAR = {
    id: 'nuclear', title: 'Nuclear Chemistry', icon: '☢️', unit: [3],
    blurb: 'The band of stability, alpha, beta and gamma decay equations, fission and fusion, and half-life.',
    top: '<div class="chips" id="nuMode">' + [['mix', 'Mixed'], ['band', 'Band of stability'], ['decay', 'Decay: α β γ'], ['ff', 'Fission & fusion'], ['half', 'Half-life']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { return pick(C.noteMode(mode === 'mix' ? C.pick(['band', 'decay', 'decay', 'ff', 'half', 'half']) : mode)); },
    mount: function (stage) {
      var b = stage.querySelector('#nuMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_NUCLEAR.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: nuclear chemistry</summary><ul>' +
      '<li><b>Band of stability:</b> inside the band = stable. Above = too many neutrons (beta decay). Below = too few neutrons. Past 83 protons = always unstable (alpha decay).</li>' +
      '<li><b>Alpha</b> ⁴₂He: mass − 4, atomic number − 2; stopped by paper. <b>Beta</b> ⁰₋₁e: mass same, atomic number + 1; stopped by aluminum. <b>Gamma</b> ⁰₀γ: energy only; needs lead or concrete.</li>' +
      '<li>In every nuclear equation the top numbers add up the same on both sides, and so do the bottom numbers.</li>' +
      '<li><b>Fission</b> = a big nucleus splits (power plants). <b>Fusion</b> = small nuclei join (the sun). Both release huge energy.</li>' +
      '<li><b>Half-life:</b> number of half-lives = time ÷ half-life. Halve the amount that many times.</li></ul></details>'
  };
  C._nu = { bandProb: bandProb, decayProb: decayProb, ffProb: ffProb, halfProb: halfProb, chart: chart, center: center, wid: wid };
})();
