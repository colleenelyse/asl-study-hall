/* asl.cool/chem: Coulomb’s Law (Chem Accel 2.2 and 4.2). Force = k·q₁·q₂ / d²: bigger charges pull harder, more distance pulls less.
   Three kinds: inside an atom (the nucleus pulling on the outer ring), ion pairs (stronger pull → higher melting point),
   and what happens to the force when the charges or the distance change. Same pictures as everywhere else:
   the ring atoms (C.valencePic) and ions as balls, red + and blue −. */
(function () {
  'use strict';
  var C = window.Chem;
  var LAW = '<div class="final eqbig">F = k · q₁ · q₂ / d²</div><p class="labnote">Bigger charges (q) → stronger pull. Farther apart (d) → much weaker pull.</p>';
  /* ---------- an ion pair, drawn ---------- */
  var CAT = { Na: [1, 102], K: [1, 138], Mg: [2, 72], Ca: [2, 100], Sr: [2, 118], Ba: [2, 135] };
  var AN = { F: [-1, 133], Cl: [-1, 181], Br: [-1, 196], I: [-1, 220], O: [-2, 140] };
  var MP = { NaF: 993, NaCl: 801, NaBr: 747, NaI: 661, KF: 858, KCl: 770, KBr: 734, KI: 681, MgO: 2852, CaO: 2613, SrO: 2531, BaO: 1923 };
  function force(f) { var c = CAT[f[0]], a = AN[f[1]]; return c[0] * -a[0] / Math.pow(c[1] + a[1], 2); }
  function pairPic(f, rel) {
    var c = CAT[f[0]], a = AN[f[1]], s = 0.32, rc = c[1] * s, ra = a[1] * s, W = 230, H = 120, cx = W / 2 - (ra - rc) / 2 - rc, ax = cx + rc + ra, cy = 56;
    var th = 2 + 10 * rel;
    function ion(x, r, sym, q, col) {
      return '<circle cx="' + x.toFixed(1) + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="' + col + '" fill-opacity=".85" stroke="rgba(0,0,0,.35)"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + sym + '<tspan font-size="11" dy="-7">' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−') + '</tspan></text>';
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + f.join('') + ' ion pair">' +
      ion(cx, rc, f[0], c[0], '#dc2626') + ion(ax, ra, f[1], a[0], '#2563eb') +
      '<line x1="' + cx.toFixed(1) + '" y1="' + (cy + 44) + '" x2="' + ax.toFixed(1) + '" y2="' + (cy + 44) + '" stroke="#f5c537" stroke-width="' + th.toFixed(1) + '" stroke-linecap="round" opacity=".9"/>' +
      '<text x="' + ((cx + ax) / 2).toFixed(1) + '" y="' + (H - 2) + '" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">pull (thicker = stronger)</text>' +
      '<line x1="' + cx.toFixed(1) + '" y1="' + cy + '" x2="' + ax.toFixed(1) + '" y2="' + cy + '" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".7"/></svg>';
  }
  function F(f) { return C.fmt(f.join('')); }
  function qTxt(f) { var c = CAT[f[0]][0], a = -AN[f[1]][0]; return c + ' × ' + a + ' = ' + c * a; }
  /* ---------- ion pairs ---------- */
  var PAIRS = [];
  (function () {
    var L = Object.keys(MP).map(function (k) { var m = k.match(/^([A-Z][a-z]?)([A-Z][a-z]?)$/); return [m[1], m[2]]; });
    L.forEach(function (x, i) { L.forEach(function (y, j) {
      if (j <= i) return;
      var sameQ = CAT[x[0]][0] === CAT[y[0]][0];
      if (sameQ && x[0] !== y[0] && x[1] !== y[1]) return;                 /* same charges: change only one ion */
      if (sameQ && ((x[1] === 'I' && y[1] === 'I'))) return;                /* NaI and KI break the pattern */
      PAIRS.push([x, y]);
    }); });
  })();
  /* the melting race: heat both crystals together. Ions shake harder as it warms; each crystal falls apart when the
     thermometer passes its real melting point, so the weaker pull lets go first. */
  function meltPic(win, lose) {
    var W = 362, H = 196, D = 8, ty0 = 168, ty1 = 26, list = [lose, win];
    var mps = list.map(function (f) { return MP[f.join('')]; }), T0 = Math.max(25, Math.round((Math.min.apply(null, mps) - 260) / 50) * 50), Tm = Math.max.apply(null, mps) + 150;
    function yOf(T) { return ty0 - (T - T0) / (Tm - T0) * (ty0 - ty1); }
    var lo = Math.min.apply(null, mps), hi = Math.max.apply(null, mps);
    /* time, not temperature, is split evenly: 2.2 s up to the first melting point, 2.2 s between the two, 1.1 s after, so even close melting points melt clearly apart */
    function tOf(T) { return T <= lo ? (T - T0) / (lo - T0) * 2.2 : T <= hi ? 2.2 + (T - lo) / (hi - lo) * 2.2 : 4.4 + (T - hi) / (Tm - hi) * 1.1; }
    function k(t) { return (t / D).toFixed(3); }
    var h = '<rect x="14" y="' + (ty1 - 6) + '" width="14" height="' + (ty0 - ty1 + 10) + '" rx="7" fill="#1e2142" stroke="#a4aaca"/><circle cx="21" cy="' + (ty0 + 10) + '" r="10" fill="#ef4444" stroke="#a4aaca"/>' +
      '<rect x="17.5" width="7" fill="#ef4444" y="' + ty0 + '" height="4"><animate attributeName="y" values="' + [ty0, ty0, yOf(lo), yOf(hi), ty1, ty1, ty0].map(function (v) { return v.toFixed(1); }).join(';') + '" keyTimes="' + [0, 0.4, 2.6, 4.8, 5.9, D - 0.4, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<animate attributeName="height" values="' + [ty0, ty0, yOf(lo), yOf(hi), ty1, ty1, ty0].map(function (v) { return (ty0 - v + 4).toFixed(1); }).join(';') + '" keyTimes="' + [0, 0.4, 2.6, 4.8, 5.9, D - 0.4, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></rect>' +
      '<text x="35" y="' + (ty0 + 14) + '" font-size="10" fill="#a4aaca" font-family="system-ui,sans-serif">start ' + T0 + ' °C</text>';
    var ly = mps.map(yOf); if (Math.abs(ly[0] - ly[1]) < 24) { var m = (ly[0] + ly[1]) / 2; ly = [m + 12, m - 12]; }
    list.forEach(function (f, i) {
      var y = yOf(mps[i]), col = i ? '#f5c537' : '#e6e8f5';
      h += '<line x1="12" x2="34" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + col + '" stroke-width="2"/><polyline points="34,' + y.toFixed(1) + ' 40,' + ly[i].toFixed(1) + ' 44,' + ly[i].toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="1"/>' +
        '<text x="46" y="' + (ly[i] - 1).toFixed(1) + '" font-size="11" font-weight="800" fill="' + col + '" font-family="system-ui,sans-serif">' + F(f) + '</text>' +
        '<text x="46" y="' + (ly[i] + 10).toFixed(1) + '" font-size="10" fill="' + col + '" font-family="system-ui,sans-serif">melts ' + mps[i] + ' °C</text>';
    });
    list.forEach(function (f, i) {
      var cx = i ? 296 : 178, tm = 0.4 + tOf(mps[i]), n = 0;
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        var cat = (r + c) % 2 === 0, gx = cx - 33 + c * 22, gy = 96 + r * 22, lx = cx - 42 + (n % 6) * 16.8 + Math.random() * 3, lyy = (n < 6 ? 158 : 140) + Math.random() * 6;
        var vals = [], kts = [];
        for (var t = 0; t <= D + 0.001; t += 0.2) {
          var tt = Math.min(t, D), px, py;
          if (tt < tm) { var a = 0.4 + 3.2 * Math.pow(Math.max(0, tt - 0.4) / Math.max(0.1, tm - 0.4), 2); px = gx + (Math.random() * 2 - 1) * a; py = gy + (Math.random() * 2 - 1) * a; }
          else if (tt < D - 0.4) { var s = Math.min(1, (tt - tm) / 0.6); px = gx + (lx - gx) * s + (Math.random() * 2 - 1) * 4; py = gy + (lyy - gy) * s + (Math.random() * 2 - 1) * 3; }
          else { px = gx; py = gy; }
          vals.push((px - gx).toFixed(1) + ' ' + (py - gy).toFixed(1)); kts.push(tt);
        }
        kts[kts.length - 1] = D;
        h += '<g><animateTransform attributeName="transform" type="translate" values="' + vals.join(';') + '" keyTimes="' + kts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
          '<circle cx="' + gx + '" cy="' + gy + '" r="' + (cat ? 8 : 10.5) + '" fill="' + (cat ? '#dc2626' : '#2563eb') + '" stroke="#fff" stroke-width="1"/></g>';
        n++;
      }
      h += '<text x="' + cx + '" y="' + (H - 4) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + F(f) + '</text>' +
        '<text x="' + cx + '" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;' + k(tm) + ';' + k(tm + 0.2) + ';' + k(D - 0.4) + ';1" dur="' + D + 's" repeatCount="indefinite"/>melted at ' + mps[i] + ' °C</text>';
    });
    h += '<text x="230" y="20" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">heat both: the weaker pull lets go first</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Melting race between ' + win.join('') + ' and ' + lose.join('') + '">' + h + '</svg></div>';
  }
  function pairProb(A, B) {
    if (!A) { var p = C.pick(PAIRS); A = p[0]; B = p[1]; if (Math.random() < 0.5) { var t = A; A = B; B = t; } }
    var fa = force(A), fb = force(B), mx = Math.max(fa, fb), win = fa > fb ? A : B, lose = win === A ? B : A;
    var qa = CAT[A[0]][0] * -AN[A[1]][0], qb = CAT[B[0]][0] * -AN[B[1]][0], qWin = qa === qb ? 'Same' : qa > qb ? F(A) : F(B);
    var da = CAT[A[0]][1] + AN[A[1]][1], db = CAT[B[0]][1] + AN[B[1]][1], closer = da < db ? F(A) : F(B);
    var odd = A[0] === B[0] ? [A[1], B[1]] : [A[0], B[0]];
    var steps = [
      { type: 'choice', label: 'Charges:', q: 'Multiply the two charges in each compound. Which one is bigger?', cols: 3,
        opts: C.opts(qWin, [F(A), F(B), 'Same'].filter(function (x) { return x !== qWin; }).map(function (x) { return { h: x, fb: F(A) + ': ' + qTxt(A) + '. ' + F(B) + ': ' + qTxt(B) + '.' }; })),
        hint: 'Use the size of each charge, without the sign. ' + F(A) + ' is ' + A[0] + '<sup>' + C.chargeTxt(CAT[A[0]][0]) + '</sup> and ' + A[1] + '<sup>' + C.chargeTxt(AN[A[1]][0]) + '</sup>. Do the same for ' + F(B) + '.',
        why: F(A) + ': ' + qTxt(A) + '. ' + F(B) + ': ' + qTxt(B) + '. → <b>' + (qWin === 'Same' ? 'the same' : qWin + ' has bigger charges') + '</b>.' }
    ];
    if (qa === qb) steps.push(
      { type: 'choice', label: 'Distance:', q: 'Which compound has its ions <b>closer together</b> (smaller ions)?', cols: 2,
        opts: C.opts(closer, [{ h: closer === F(A) ? F(B) : F(A), fb: 'Look at the different ion: ' + odd[0] + ' or ' + odd[1] + '. Ions get bigger going DOWN a group (more rings), so the one higher on the table is smaller.' }]),
        hint: 'Find the ion that is different (' + odd.join(' or ') + '). Going <b>down</b> a group adds a ring, so the ion gets bigger and the distance d gets bigger.',
        why: 'The ions in ' + closer + ' are smaller, so they sit <b>closer together</b> (smaller d).' });
    steps.push(
      { type: 'choice', label: 'Stronger pull:', q: 'So which compound has the <b>stronger</b> pull between its ions, and the higher melting point?', cols: 2,
        opts: C.opts(F(win), [{ h: F(lose), fb: qa !== qb ? 'Charges matter most: they multiply. A 2 × 2 = 4 pull beats a 1 × 1 = 1 pull even if the ions are a bit bigger.' : 'The charges are the same, so the distance decides. Closer ions pull harder.' }]),
        hint: 'Charges first: a bigger q₁ × q₂ wins. If the charges are the same, the closer (smaller) ions win.',
        why: (qa !== qb ? 'Bigger charges win: ' : 'Same charges, so the closer ions win: ') + '<b>' + F(win) + '</b>. Real melting points: ' + F(win) + ' ' + MP[win.join('')] + ' °C, ' + F(lose) + ' ' + MP[lose.join('')] + ' °C. More pull → more energy to pull the ions apart.' + meltPic(win, lose) });
    return { intro: '<p class="given-line">Which has the stronger attraction between its ions: <b>' + F(A) + '</b> or <b>' + F(B) + '</b>?</p>' +
      '<div class="art center valrow"><figure>' + pairPic(A, fa / mx) + '<figcaption>' + F(A) + '</figcaption></figure><figure>' + pairPic(B, fb / mx) + '<figcaption>' + F(B) + '</figcaption></figure></div>',
      steps: steps, done: '<div class="final">' + F(win) + ' pulls harder → higher melting point</div>' + meltPic(win, lose) + LAW };
  }
  /* ---------- inside the atom ---------- */
  var GROUPS = [['Li', 'Na', 'K'], ['Be', 'Mg', 'Ca'], ['F', 'Cl', 'Br'], ['O', 'S']]; /* not N vs P: white P is more reactive */
  var IE_DIP = { BBe: 1, BeB: 1, NO: 1, ON: 1, AlMg: 1, MgAl: 1, PS: 1, SP: 1 }; /* real ionization energies break the trend here */
  var ROWS = [['Li', 'Be', 'B', 'C', 'N', 'O', 'F'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl']];
  function ringsOf(s) { var e = C.ptBy[s]; return e.per; }
  function atomProb(a, b) {
    if (!a) {
      if (Math.random() < 0.5) { var g = C.pick(GROUPS), i = Math.floor(Math.random() * (g.length - 1)); a = g[i]; b = g[i + 1 + Math.floor(Math.random() * (g.length - 1 - i))]; }
      else { var r = C.pick(ROWS), j = Math.floor(Math.random() * 5); a = r[j]; b = r[j + 1 + Math.floor(Math.random() * (6 - j))]; }
      if (Math.random() < 0.5) { var t = a; a = b; b = t; }
      if (IE_DIP[a + b]) return atomProb();
    }
    var ea = C.ptBy[a], eb = C.ptBy[b], sameGroup = ea.g === eb.g, pics = '<div class="art center valrow"><figure>' + C.valencePic(a, 150) + '<figcaption>' + ea.n + ' (' + ea.z + ' protons)</figcaption></figure><figure>' + C.valencePic(b, 150) + '<figcaption>' + eb.n + ' (' + eb.z + ' protons)</figcaption></figure></div>';
    var steps;
    if (sameGroup) {
      var far = ea.per > eb.per ? a : b, near = far === a ? b : a, metal = ea.g <= 2;
      steps = [
        { type: 'choice', label: 'Distance:', q: 'Count the rings. Whose outer (yellow) ring is <b>farther</b> from the nucleus?', cols: 2,
          opts: C.opts(far, [{ h: near, fb: 'Count the rings on each. More rings → the outer ring is farther out.' }]),
          hint: 'Same group = same number on the outer ring. But each row down adds a whole ring, so the outer ring sits farther out.',
          why: far + ' has ' + ringsOf(far) + ' rings, ' + near + ' has ' + ringsOf(near) + '. <b>' + far + '</b>’s outer electrons are farther away (bigger d), with more inner rings shielding them.' },
        { type: 'choice', label: 'Pull:', q: 'Bigger d means weaker pull. Which nucleus pulls <b>harder</b> on its outer electrons?', cols: 2,
          opts: C.opts(near, [{ h: far, fb: 'F = k·q₁·q₂/d²: when d gets bigger, the force drops fast. The closer outer ring feels more pull.' }]),
          hint: 'In F = k·q₁·q₂/d², d is on the bottom and squared. More distance → much less force.',
          why: near + '’s outer electrons are closer, so its nucleus holds them <b>more tightly</b>.' },
        { type: 'choice', label: 'So:', q: metal ? 'Metals react by <b>losing</b> electrons. Which one is <b>more reactive</b>?' : 'Nonmetals react by <b>gaining</b> electrons. Which one is <b>more reactive</b>?', cols: 2,
          opts: C.opts(metal ? far : near, [{ h: metal ? near : far, fb: metal ? 'A loose (weakly held) electron is easy to lose. Which one holds its outer electron less tightly?' : 'To grab an electron, the nucleus has to pull it in. Which one pulls harder?' }]),
          hint: metal ? 'Losing is easy when the pull is weak.' : 'Gaining is easy when the pull is strong.',
          why: metal ? 'Weaker pull → easier to lose → <b>' + far + '</b> is more reactive. That’s why metals get MORE reactive going down.' : 'Stronger pull → easier to grab an electron → <b>' + near + '</b> is more reactive. That’s why nonmetals get MORE reactive going up.' }
      ];
    } else {
      var more = ea.z > eb.z ? a : b, less = more === a ? b : a;
      steps = [
        { type: 'choice', label: 'Charge:', q: 'Same row, so the same number of rings. Which nucleus has <b>more protons</b> (a bigger + charge)?', cols: 2,
          opts: C.opts(more, [{ h: less, fb: 'Use the atomic numbers: ' + a + ' is ' + ea.z + ', ' + b + ' is ' + eb.z + '.' }]),
          hint: 'The atomic number = the number of protons. Going right across a row adds protons.', why: '<b>' + more + '</b> has ' + C.ptBy[more].z + ' protons, ' + less + ' has ' + C.ptBy[less].z + '.' },
        { type: 'choice', label: 'Size:', q: 'More + charge pulling on a ring the same distance out. Which atom is <b>smaller</b>?', cols: 2,
          opts: C.opts(more, [{ h: less, fb: 'A bigger q pulls the rings in tighter. Same number of rings, more pull → smaller.' }]),
          hint: 'In F = k·q₁·q₂/d², a bigger q makes a bigger force. More pull draws the electrons in closer.',
          why: 'More protons pull the rings in: <b>' + more + '</b> is smaller. Atoms shrink going right across a row.' },
        { type: 'choice', label: 'Hold:', q: 'Which one has the <b>higher ionization energy</b> (it is harder to take an electron away)?', cols: 2,
          opts: C.opts(more, [{ h: less, fb: 'Stronger pull and closer electrons → harder to remove one.' }]),
          hint: 'A tightly held electron takes more energy to remove.', why: 'More pull, closer electrons → <b>' + more + '</b> holds on harder: higher ionization energy.' }
      ];
    }
    return { intro: '<p class="given-line">Use Coulomb’s Law to compare <b>' + ea.n + '</b> and <b>' + eb.n + '</b>.</p>' + pics, steps: steps, done: LAW };
  }
  /* ---------- change the charges or the distance ---------- */
  function fac(x) { return x >= 1 ? '×' + C.fmtNum(x) + ' (stronger)' : '÷' + C.fmtNum(1 / x) + ' (weaker)'; }
  function facPlain(x) { return x === 1 ? 'no change' : x > 1 ? '×' + C.fmtNum(x) : '÷' + C.fmtNum(1 / x); }
  /* the change, acted out: charges grow, then the distance changes, and the yellow pull bar gets thicker or thinner (7 s loop) */
  function lawPic(a, b, d) {
    var W = 300, H = 158, cy = 62, D = 7, D0 = 100, x0 = W / 2, F2 = a * b / (d * d);
    function kfs(pairs) { return 'values="' + pairs.map(function (q) { return q[1]; }).join(';') + '" keyTimes="' + pairs.map(function (q) { return (q[0] / D).toFixed(3); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"'; }
    function rad(q) { return 14 + 4 * (q - 1); }
    function bw(f) { return Math.max(1.5, Math.min(24, 6 * Math.pow(f, 0.5))).toFixed(1); }
    var T = [0, 1.4, 2.2, 3.4, 4.2, 6.3, 7];
    function sw(v1, v2, v3) { return [[T[0], v1], [T[1], v1], [T[2], v2], [T[3], v2], [T[4], v3], [T[5], v3], [T[6], v1]]; }
    function lab(q, sgn) { return (q > 1 ? q : '') + sgn; }
    function ion(side, q, col, sgn) {
      var xs = side * D0 / 2, xe = side * D0 * d / 2, h = '<g><animateTransform attributeName="transform" type="translate" ' + kfs(sw((x0 + xs) + ' 0', (x0 + xs) + ' 0', (x0 + xe) + ' 0')) + '/>' +
        '<circle cx="0" cy="' + cy + '" r="14" fill="' + col + '" fill-opacity=".9" stroke="#fff" stroke-width="1.5"><animate attributeName="r" ' + kfs(sw(14, rad(q), rad(q))) + '/></circle>';
      [[1, 1], [q, 2]].forEach(function (v, i) {
        if (i === 1 && q === 1) return;
        var on = i === 0 ? (q === 1 ? [1, 1, 1] : [1, 0, 0]) : [0, 1, 1];
        h += '<text x="0" y="' + (cy + 5) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="system-ui,sans-serif" opacity="' + on[0] + '"><animate attributeName="opacity" ' + kfs(sw(on[0], on[1], on[2])) + '/>' + lab(v[0], sgn) + '</text>';
      });
      return h + '</g>';
    }
    var by = cy + 42, bar = '<line y1="' + by + '" y2="' + by + '" stroke="#f5c537" stroke-linecap="round" opacity=".95" x1="' + (x0 - D0 / 2) + '" x2="' + (x0 + D0 / 2) + '" stroke-width="' + bw(1) + '">' +
      '<animate attributeName="x1" ' + kfs(sw(x0 - D0 / 2, x0 - D0 / 2, x0 - D0 * d / 2)) + '/><animate attributeName="x2" ' + kfs(sw(x0 + D0 / 2, x0 + D0 / 2, x0 + D0 * d / 2)) + '/>' +
      '<animate attributeName="stroke-width" ' + kfs(sw(bw(1), bw(a * b), bw(F2))) + '/></line>';
    var caps = [['start: force ×1', [1, 0, 0]], [(a * b === 1 ? 'same charges: still ×1' : 'charges ×' + a + ' × ' + b + ' → force ×' + a * b), [0, 1, 0]],
      [(d === 1 ? 'same distance' : 'distance ' + facPlain(d) + ' → force ' + facPlain(1 / (d * d))) + ' → total ' + (F2 === 1 ? 'the same' : facPlain(F2)), [0, 0, 1]]];
    var cap = caps.map(function (c) { return '<text x="' + x0 + '" y="' + (H - 6) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="' + c[1][0] + '"><animate attributeName="opacity" ' + kfs(sw(c[1][0], c[1][1], c[1][2])) + '/>' + c[0] + '</text>'; }).join('');
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="The charges change, then the distance; the pull bar shows the force">' +
      '<text x="' + x0 + '" y="16" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">yellow bar = the pull (thicker = stronger)</text>' +
      bar + ion(-1, a, '#dc2626', '+') + ion(1, b, '#2563eb', '−') + cap + '</svg></div>';
  }
  function calcProb(a, b, d) {
    if (a == null) { do { a = C.pick([1, 2, 3]); b = C.pick([1, 1, 2]); d = C.pick([0.5, 1, 2, 2]); } while (a * b === 1 && d === 1); }
    var qF = a * b, dF = 1 / (d * d), tot = qF * dF, dTxt = d === 1 ? 'stays the same' : d < 1 ? 'is cut in half' : 'is ' + (d === 2 ? 'doubled' : 'tripled');
    var chTxt = [a > 1 ? 'one charge is made ' + (a === 2 ? 'twice' : 'three times') + ' as big' : '', b > 1 ? (a > 1 ? 'the other' : 'one charge') + ' is doubled' : ''].filter(Boolean).join(' and ') || 'the charges stay the same';
    var all = [tot, qF, 1 / tot, d === 1 ? 2 * tot : qF / d, tot * 2].filter(function (x, i, arr) { return arr.indexOf(x) === i; });
    var steps = [
      { type: 'choice', label: 'Charges:', q: 'First the charges: ' + chTxt + '. The force changes by…', cols: 3,
        opts: C.opts(facPlain(qF), [1, 2, 3, 4, 6].filter(function (x) { return x !== qF; }).slice(0, 3).map(function (x) { return { h: facPlain(x), fb: 'q₁ and q₂ multiply. Multiply the changes together.' }; })),
        hint: 'The charges are on top and they multiply, so the force changes by the same amount: ×' + a + ' × ' + b + '.', why: '×' + a + ' × ' + b + ' = <b>' + facPlain(qF) + '</b>.' },
      d === 1 ? null : { type: 'choice', label: 'Distance:', q: 'Now the distance ' + dTxt + '. The force changes by…', cols: 3,
        opts: C.opts(facPlain(dF), [d, 1 / d, d * d, 1].filter(function (x) { return x !== dF; }).map(function (x) { return { h: facPlain(x), fb: 'd is on the bottom AND squared. Double the distance → 2² = 4 → the force is ÷4.' }; })),
        hint: 'd² is on the bottom. Square the change, then flip it: distance ×2 → force ÷4. Distance ÷2 → force ×4.',
        why: d === 1 ? 'Same distance: <b>no change</b>.' : 'Distance ' + facPlain(d) + ' → square it: ' + facPlain(d * d) + ' → flip it (it’s on the bottom): <b>' + facPlain(dF) + '</b>.' },
      { type: 'choice', label: 'Together:', q: 'Put them together. The new force is…', cols: 2,
        opts: C.opts(tot === 1 ? 'the same' : fac(tot), all.filter(function (x) { return x !== tot; }).map(function (x) { return { h: x === 1 ? 'the same' : fac(x), fb: 'Multiply the two changes: ' + facPlain(qF) + ' and ' + facPlain(dF) + '.' }; })),
        hint: 'Multiply the charge change by the distance change.', why: facPlain(qF) + ' and ' + facPlain(dF) + ' → <b>' + (tot === 1 ? 'the same force' : fac(tot)) + '</b>.' + lawPic(a, b, d) }
    ].filter(Boolean);
    return { intro: '<p class="given-line">Two charged particles attract. Then <b>' + chTxt + '</b>, and the distance between them <b>' + dTxt + '</b>. What happens to the force?</p>' + LAW, steps: steps,
      done: '<div class="final">' + (tot === 1 ? 'Same force' : 'Force ' + fac(tot)) + '</div>' + lawPic(a, b, d) };
  }
  var MODE_KEY = 'aslcool-chem-coulomb', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (x) {}
  var exN = 0, EX = [function () { return atomProb('Na', 'K'); }, function () { return pairProb(['Na', 'Cl'], ['Mg', 'O']); }, function () { return calcProb(1, 1, 2); }, function () { return atomProb('Na', 'Cl'); }];
  C.ACT_COULOMB = {
    id: 'coulomb', title: 'Coulomb’s Law', icon: '🧲', unit: [4, 7], accel: true,
    blurb: 'Bigger charges pull harder, farther apart pulls less. Use it to explain trends, reactivity and melting points.',
    top: '<div class="chips" id="coMode">' + [['mix', 'Mixed'], ['atom', 'Inside the atom'], ['pair', 'Ion pairs'], ['calc', 'Change q or d']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['atom', 'pair', 'calc']) : mode; return m === 'pair' ? pairProb() : m === 'calc' ? calcProb() : atomProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#coMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (y) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_COULOMB.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: Coulomb’s Law</summary>' + LAW + '<ul>' +
      '<li><b>q</b> = the charges. They multiply: 2 × 2 = 4 pulls four times as hard as 1 × 1.</li>' +
      '<li><b>d</b> = the distance. It is squared and on the bottom: twice as far → ¼ the pull.</li>' +
      '<li>Down a group: more rings → bigger d → weaker pull → bigger atoms, lower ionization energy, more reactive metals, less reactive nonmetals.</li>' +
      '<li>Across a row: more protons, same rings → stronger pull → smaller atoms, higher ionization energy.</li>' +
      '<li>Ionic compounds: bigger charges and smaller ions → stronger pull → higher melting point.</li></ul></details>'
  };
})();
