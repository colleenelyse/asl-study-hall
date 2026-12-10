/* asl.cool/chem: Trend Ranker (Chem Prep Unit 2: periodic trends). Rank 3 elements in the same period or group by
   atomic radius, electronegativity or ionization energy. Elements are chosen so the textbook trend matches real data
   (no B/Al or N/O exceptions). */
(function () {
  'use strict';
  var C = window.Chem;
  var GROUPS = { 1: ['Li', 'Na', 'K', 'Cs'], 2: ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], 15: ['N', 'P', 'As', 'Sb'], 16: ['O', 'S', 'Se', 'Te'], 17: ['F', 'Cl', 'Br', 'I'] };
  var PERIODS = { 2: ['Li', 'Be', 'C', 'N', 'F'], 3: ['Na', 'Mg', 'Si', 'P', 'Cl'], 4: ['K', 'Ca', 'Ge', 'As', 'Br'] };
  var TR = {
    rad: { n: 'atomic radius', short: 'size', across: -1, down: 1,
      whyAcross: 'Moving right, each atom has <b>more protons</b> but the <b>same number of rings</b>. The stronger pull draws the electrons in, so atoms get <b>smaller</b>.',
      whyDown: 'Moving down, each atom has <b>one more ring</b> of electrons, so atoms get <b>bigger</b>.' },
    en: { n: 'electronegativity', short: 'pull on shared electrons', across: 1, down: -1,
      whyAcross: 'Moving right, <b>more protons</b> and smaller atoms pull harder on shared electrons, so electronegativity <b>goes up</b>.',
      whyDown: 'Moving down, the outer electrons are <b>farther from the nucleus</b> and blocked by inner rings, so the pull is weaker: electronegativity <b>goes down</b>.' },
    ie: { n: 'ionization energy', short: 'energy to remove an electron', across: 1, down: -1,
      whyAcross: 'Moving right, <b>more protons</b> hold the electrons tighter, so it takes <b>more energy</b> to pull one off.',
      whyDown: 'Moving down, the outer electron is <b>farther away</b> and easier to pull off, so ionization energy <b>goes down</b>.' }
  };
  var REACT = {
    metal: { down: [['Li', 'Na', 'K', 'Cs'], ['Be', 'Mg', 'Ca', 'Sr', 'Ba']], across: [['Na', 'Mg', 'Al'], ['K', 'Ca']] },
    nonmetal: { down: [['F', 'Cl', 'Br', 'I'], ['O', 'S', 'Se']], across: [['N', 'O', 'F'], ['S', 'Cl'], ['Se', 'Br']] } /* not P vs S: white P is the more reactive one */
  };
  function el(s) { return C.ptBy[s]; }
  function mini(list) {
    var cw = 17, chh = 17, h = '';
    C.PT.forEach(function (e) {
      if (!e.g || e.per > 6) return;
      var on = list.indexOf(e.s) >= 0, x = (e.g - 1) * cw, y = (e.per - 1) * chh;
      h += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cw - 2) + '" height="' + (chh - 2) + '" rx="2" fill="' + (on ? '#f5c537' : '#2a2f57') + '"/>' +
        (on ? '<text x="' + (x + cw / 2) + '" y="' + (y + chh / 2 + 4) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#1c1400" font-family="system-ui,sans-serif">' + e.s + '</text>' : '');
    });
    return '<svg viewBox="0 0 ' + 18 * cw + ' ' + 6 * chh + '" width="' + 18 * cw * 1.5 + '" height="' + 6 * chh * 1.5 + '" style="max-width:100%;height:auto" role="img" aria-label="Where these elements are on the periodic table">' + h + '</svg>';
  }
  /* the trend, acted out. Across a row: the atoms start the same size, then the bigger nucleus pulls the same rings in.
     Down a column: the rings appear one by one, so lower atoms end up bigger. Sizes from real atomic radii (pm). */
  var RAD = { Li: 152, Be: 112, C: 77, N: 75, O: 73, F: 71, Na: 186, Mg: 160, Al: 143, Si: 118, P: 110, S: 103, Cl: 99, K: 227, Ca: 197, Ge: 122, As: 120, Se: 117, Br: 114,
    Sr: 215, Sb: 140, Te: 143, I: 133, Cs: 265, Ba: 222 };
  function sizePic(pick, how, line1, line2) {
    var list = pick.slice().sort(function (a, b) { return how === 'down' ? el(a).per - el(b).per : el(a).g - el(b).g; });
    var n = list.length, cw = 112, W = cw * n, cy = 58, H = 160, D = 6, mx = Math.max.apply(null, list.map(function (x) { return RAD[x] || 150; })), sc = 46 / mx;
    function k(t) { return (t / D).toFixed(3); }
    function an(attr, vals, kts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + kts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var r0 = (RAD[list[0]] || 150) * sc, h = '';
    list.forEach(function (sym, i) {
      var e = el(sym), cx = cw * i + cw / 2, rings = e.per, R = (RAD[sym] || 150) * sc, v = e.g <= 2 ? e.g : e.g - 10, nr = 8.5;
      for (var j = 1; j <= rings; j++) {
        var out = j === rings, rEnd = nr + (R - nr) * j / rings, rStart = nr + (r0 - nr) * j / rings, ring;
        if (how === 'down') {
          var t = 0.6 + 0.5 * (j - 1);
          ring = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rEnd.toFixed(1) + '" fill="none" stroke="' + (out ? '#f5c537' : '#94a3b8') + '" stroke-width="' + (out ? 2.2 : 1) + '" stroke-dasharray="3 3" opacity="0">' +
            an('opacity', [0, 0, 1, 1, 0, 0], [0, t, t + 0.3, 5.3, 5.7, D]) + an('r', [0, 0, rEnd.toFixed(1), rEnd.toFixed(1)], [0, t, t + 0.3, D]) + '</circle>';
        } else {
          ring = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rStart.toFixed(1) + '" fill="none" stroke="' + (out ? '#f5c537' : '#94a3b8') + '" stroke-width="' + (out ? 2.2 : 1) + '" stroke-dasharray="3 3">' +
            an('r', [rStart.toFixed(1), rStart.toFixed(1), rEnd.toFixed(1), rEnd.toFixed(1), rStart.toFixed(1)], [0, 1.2, 2.8, 5.4, D]) + '</circle>';
        }
        h += ring;
      }
      for (var q = 0; q < v; q++) {
        var a = -Math.PI / 2 + 2 * Math.PI * q / v, ca = Math.cos(a), sa = Math.sin(a), xs, ys, op;
        if (how === 'down') {
          var td = 0.6 + 0.5 * (rings - 1) + 0.3;
          h += '<circle r="3.6" fill="#2563eb" stroke="#fff" stroke-width="1" cx="' + (cx + ca * R).toFixed(1) + '" cy="' + (cy + sa * R).toFixed(1) + '" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, td, td + 0.2, 5.3, 5.7, D]) + '</circle>';
        } else {
          var kt0 = [0, 1.2, 2.8, 5.4, D];
          h += '<circle r="3.6" fill="#2563eb" stroke="#fff" stroke-width="1" cx="' + (cx + ca * r0).toFixed(1) + '" cy="' + (cy + sa * r0).toFixed(1) + '">' +
            an('cx', [cx + ca * r0, cx + ca * r0, cx + ca * R, cx + ca * R, cx + ca * r0].map(function (z) { return z.toFixed(1); }), kt0) +
            an('cy', [cy + sa * r0, cy + sa * r0, cy + sa * R, cy + sa * R, cy + sa * r0].map(function (z) { return z.toFixed(1); }), kt0) + '</circle>';
        }
      }
      if (how !== 'down') [0, 1, 2, 3].forEach(function (d) {
        var a = Math.PI / 4 + d * Math.PI / 2, px = cx + Math.cos(a) * (r0 + 6), py = cy + Math.sin(a) * (r0 + 6), rot = a * 180 / Math.PI + 180;
        h += '<path d="M0 -4 L7 0 L0 4z" fill="#f5c537" transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' + rot.toFixed(0) + ')" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, 0.9, 1.2, 2.8, 3.2, D]) + '</path>';
      });
      h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + nr + '" fill="#dc2626" stroke="#fff" stroke-width="1"/><text x="' + cx + '" y="' + (cy + 3.5) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + e.z + '+</text>' +
        '<text x="' + cx + '" y="' + (cy + 66) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + sym + '</text>';
    });
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + (how === 'down' ? 'Each row down adds a ring' : 'More protons pull the rings in') + '">' + h +
      '<text x="' + W / 2 + '" y="' + (H - 20) + '" text-anchor="middle" font-size="11.5" fill="#a4aaca" font-family="system-ui,sans-serif">' + line1 + '</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + line2 + '</text></svg></div>';
  }
  function trendLines(tk, how) {
    var l1 = how === 'down' ? 'each row down adds a ring (red = protons in the nucleus)' : 'same rings, more protons (red) pull them in';
    var l2 = { rad: how === 'down' ? '→ bigger atoms' : '→ smaller atoms', en: how === 'down' ? '→ weaker pull on shared electrons' : '→ stronger pull on shared electrons',
      ie: how === 'down' ? '→ outer electron easier to pull off' : '→ electrons held tighter, harder to pull off' }[tk];
    return [l1, l2];
  }
  function prob(tk, how, set) {
    var t = TR[tk], pick;
    if (!set) {
      if (how === 'down') { var g = C.pick(Object.keys(GROUPS)); pick = C.shuffle(GROUPS[g]).slice(0, 3); }
      else { var p = C.pick(Object.keys(PERIODS).filter(function (k) { return tk !== 'rad' || k !== '4'; })); pick = C.shuffle(PERIODS[p]).slice(0, 3); }
    } else pick = set.slice();
    var dir = how === 'down' ? t.down : t.across;
    var pos = function (s) { return how === 'down' ? el(s).per : el(s).g; };
    var order = pick.slice().sort(function (a, b) { return (pos(a) - pos(b)) * dir; });     /* smallest first */
    var e0 = el(pick[0]);
    var where = how === 'down' ? 'group ' + e0.g + ' (the same column)' : 'period ' + e0.per + ' (the same row)';
    var upDown = dir > 0 ? 'gets bigger' : 'gets smaller';
    var nameOf = function (s) { return el(s).n + ' (' + s + ')'; };
    return {
      intro: '<p class="given-line">Rank these from <b>smallest</b> to <b>largest ' + t.n + '</b>: ' + C.shuffle(pick).map(function (s) { return '<b>' + s + '</b>'; }).join(', ') + '</p><div class="art center">' + mini(pick) + '</div>',
      steps: [
        { type: 'choice', label: 'Where are they?', q: 'Look at where they are on the table. Are they in the same <b>period</b> (row) or the same <b>group</b> (column)?', cols: 2,
          opts: C.opts(how === 'down' ? 'Same group (column)' : 'Same period (row)', [{ h: how === 'down' ? 'Same period (row)' : 'Same group (column)', fb: 'Periods go across (rows). Groups go up and down (columns).' }]),
          hint: 'Periods are rows (left to right). Groups are columns (top to bottom).', why: 'They are all in ' + where + '.' },
        { type: 'choice', label: 'The trend:', q: 'Moving ' + (how === 'down' ? '<b>down</b> a group' : '<b>right</b> across a period') + ', ' + t.n + '…', cols: 2,
          opts: C.opts(upDown, [{ h: dir > 0 ? 'gets smaller' : 'gets bigger', fb: tk === 'rad' ? (how === 'down' ? 'Each row down adds a new ring of electrons.' : 'More protons pull the same rings in tighter.') : (how === 'down' ? 'Lower atoms are bigger, with electrons farther from the nucleus.' : 'More protons means a stronger pull.') }]),
          hint: 'Atomic radius gets bigger going down and to the LEFT. Electronegativity and ionization energy are the opposite: bigger going up and to the RIGHT (toward fluorine).',
          why: (how === 'down' ? t.whyDown : t.whyAcross) + sizePic(pick, how, trendLines(tk, how)[0], trendLines(tk, how)[1]) },
        { type: 'custom', label: 'Your ranking:', q: 'Tap them in order, from <b>smallest</b> ' + t.n + ' to <b>largest</b>.', show: order.join(' &lt; '),
          render: function (box, ok, bad) { ranker(box, pick, order, ok, bad); },
          hint: (how === 'down' ? 'Down the column the ' + t.n + ' ' + upDown + '. So the ' + (dir > 0 ? 'top' : 'bottom') + ' one is smallest.' : 'Left to right the ' + t.n + ' ' + upDown + '. So the ' + (dir > 0 ? 'leftmost' : 'rightmost') + ' one is smallest.'),
          why: order.map(nameOf).join(' &lt; ') }
      ],
      done: '<div class="final">' + t.n.charAt(0).toUpperCase() + t.n.slice(1) + ': ' + order.join(' &lt; ') + '</div>'
    };
  }
  function reactProb(how, set) {
    var pick;
    if (set) pick = set.slice();
    else {
      var kind0 = C.pick(['metal', 'nonmetal']), list = C.pick(REACT[kind0][how]);
      pick = C.shuffle(list).slice(0, Math.min(3, list.length));
    }
    var e0 = el(pick[0]), metal = ['Li', 'Na', 'K', 'Cs', 'Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Al'].indexOf(pick[0]) >= 0;
    /* metals: more reactive down and to the left. nonmetals: more reactive up and to the right. */
    var key = function (s) { var e = el(s); return how === 'down' ? (metal ? e.per : -e.per) : (metal ? -e.g : e.g); };
    var order = pick.slice().sort(function (a, b) { return key(a) - key(b); });   /* least reactive first */
    var where = how === 'down' ? 'group ' + e0.g + ' (the same column)' : 'period ' + e0.per + ' (the same row)';
    var trendRight = metal ? (how === 'down' ? 'more reactive' : 'less reactive') : (how === 'down' ? 'less reactive' : 'more reactive');
    var trendWrong = trendRight === 'more reactive' ? 'less reactive' : 'more reactive';
    var why = metal
      ? (how === 'down' ? 'Metals react by <b>losing</b> electrons. Going down, there are more rings, so more <b>shielding</b> and the outer electron is <b>farther</b> from the nucleus. The <b>nuclear pull</b> on it is weaker, so it comes off more easily: <b>more reactive</b>.'
        : 'Metals react by <b>losing</b> electrons. Going right, there are <b>more protons</b> but the same rings, so the <b>nuclear pull</b> is stronger and the electrons are harder to lose: <b>less reactive</b>.')
      : (how === 'down' ? 'Nonmetals react by <b>gaining</b> electrons. Going down, more rings mean more <b>shielding</b> and the new electron lands <b>farther</b> from the nucleus. The <b>nuclear pull</b> is weaker, so it is harder to grab one: <b>less reactive</b>.'
        : 'Nonmetals react by <b>gaining</b> electrons. Going right, <b>more protons</b> and the same rings give a stronger <b>nuclear pull</b>, so they grab electrons more easily: <b>more reactive</b>.');
    var nameOf = function (s) { return el(s).n + ' (' + s + ')'; };
    return {
      intro: '<p class="given-line">Rank these from <b>least</b> to <b>most reactive</b>: ' + C.shuffle(pick).map(function (s) { return '<b>' + s + '</b>'; }).join(', ') + '</p><div class="art center">' + mini(pick) + '</div>',
      steps: [
        { type: 'choice', label: 'Where are they?', q: 'Are they in the same <b>period</b> (row) or the same <b>group</b> (column)?', cols: 2,
          opts: C.opts(how === 'down' ? 'Same group (column)' : 'Same period (row)', [{ h: how === 'down' ? 'Same period (row)' : 'Same group (column)', fb: 'Periods go across (rows). Groups go up and down (columns).' }]),
          hint: 'Periods are rows (left to right). Groups are columns (top to bottom).', why: 'They are all in ' + where + '.' },
        { type: 'choice', label: 'Metal or nonmetal?', q: 'Are these <b>metals</b> or <b>nonmetals</b>? (It changes which way the trend goes.)', cols: 2,
          opts: C.opts(metal ? 'Metals' : 'Nonmetals', [{ h: metal ? 'Nonmetals' : 'Metals', fb: 'Find the staircase on the periodic table. Metals are on the left of it, nonmetals on the right.' }]),
          hint: 'Metals are on the left side of the staircase. Nonmetals are on the right side.',
          why: metal ? 'They are metals. Metals react by <b>losing</b> electrons.' : 'They are nonmetals. Nonmetals react by <b>gaining</b> electrons.' },
        { type: 'choice', label: 'The trend:', q: 'For ' + (metal ? 'metals' : 'nonmetals') + ', moving ' + (how === 'down' ? '<b>down</b> a group' : '<b>right</b> across a period') + ', the atoms get…', cols: 2,
          opts: C.opts(trendRight, [{ h: trendWrong, fb: metal ? 'Metals want to LOSE electrons. Which way does the nuclear pull get weaker?' : 'Nonmetals want to GAIN electrons. Which way does the nuclear pull get stronger?' }]),
          hint: 'Metals: most reactive at the bottom LEFT (francium, cesium). Nonmetals: most reactive at the top RIGHT (fluorine).',
          why: why + sizePic(pick, how, how === 'down' ? 'each row down adds a ring: outer electrons farther away' : 'same rings, more protons (red) pull harder',
            metal ? (how === 'down' ? '→ easier to LOSE an electron: more reactive' : '→ harder to lose an electron: less reactive') : (how === 'down' ? '→ harder to GRAB an electron: less reactive' : '→ grabs electrons more easily: more reactive')) },
        { type: 'custom', label: 'Your ranking:', q: 'Tap them in order, from <b>least</b> reactive to <b>most</b> reactive.', show: order.join(' &lt; '),
          render: function (box, ok, bad) { ranker(box, pick, order, ok, bad, 'least', 'most'); },
          hint: 'The ' + (trendRight === 'more reactive' ? (how === 'down' ? 'bottom' : 'rightmost') : (how === 'down' ? 'top' : 'leftmost')) + ' one is the most reactive.',
          why: order.map(nameOf).join(' &lt; ') }
      ],
      done: '<div class="final">Reactivity: ' + order.join(' &lt; ') + '</div>'
    };
  }
  function ranker(box, pick, order, ok, bad, lo, hi) {
    var chosen = []; lo = lo || 'smallest'; hi = hi || 'largest';
    function draw() {
      box.innerHTML = '<div class="rankrow">' + pick.map(function (_, i) { return '<span class="rankslot' + (chosen[i] ? ' on' : '') + '">' + (chosen[i] || (i === 0 ? lo : i === pick.length - 1 ? hi : '')) + '</span>' + (i < pick.length - 1 ? '<span class="lt2">&lt;</span>' : ''); }).join('') + '</div>' +
        '<div class="choices c3">' + pick.map(function (s) { return '<button class="choice" data-s="' + s + '"' + (chosen.indexOf(s) >= 0 ? ' disabled' : '') + '><b>' + s + '</b><br><small>' + C.ptBy[s].n + '</small></button>'; }).join('') + '</div>' +
        '<div class="actions left"><button class="btn small" data-undo>↺ Start over</button></div>';
      box.querySelectorAll('[data-s]').forEach(function (b) {
        b.onclick = function () {
          chosen.push(b.dataset.s); draw();
          if (chosen.length === pick.length) {
            if (chosen.join() === order.join()) ok();
            else { var c = chosen.join(' < '); chosen = []; draw(); bad('You put ' + c + '. Not quite. Use the trend from the last step and try again.'); }
          }
        };
      });
      box.querySelector('[data-undo]').onclick = function () { chosen = []; draw(); };
    }
    draw();
  }
  /* ---------- Accel 2.3: the best replacement (same family, one step more or less reactive) ---------- */
  var FAMS = [['Li', 'Na', 'K', 'Rb', 'Cs'], ['Be', 'Mg', 'Ca', 'Sr', 'Ba'], ['F', 'Cl', 'Br', 'I'], ['O', 'S', 'Se']]; /* no Te: it is a metalloid */
  function famCol(fam, a, ans, show) {
    return '<div class="famcol">' + fam.map(function (s) { return '<span class="famchip' + (s === a ? ' fa' : show && s === ans ? ' fb' : '') + '"><b>' + s + '</b><small>' + C.ptBy[s].n + '</small></span>'; }).join('') + '</div>';
  }
  function replProb(fam, i, more) {
    if (!fam) { fam = C.pick(FAMS); more = Math.random() < 0.5; do { i = Math.floor(Math.random() * fam.length); } while (!fam[i + ((fam === FAMS[0] || fam === FAMS[1]) === more ? 1 : -1)]); }
    var a = fam[i], metal = C.ptBy[a].g <= 2, dir = metal === more ? 1 : -1, ans = fam[i + dir], word = more ? 'more' : 'less';
    var row = C.PT.filter(function (x) { return x.per === C.ptBy[a].per && x.g && Math.abs(x.g - C.ptBy[a].g) === 1; }).map(function (x) { return x.s; });
    return { intro: '<p class="given-line">Find the best replacement: an element in the same family that is <b>' + word + ' reactive than ' + C.ptBy[a].n + ' (' + a + ')</b>.</p>', steps: [
      { type: 'choice', label: 'Metal?', q: 'Is ' + a + ' a metal or a nonmetal?', cols: 2, opts: C.opts(metal ? 'Metal' : 'Nonmetal', [{ h: metal ? 'Nonmetal' : 'Metal', fb: 'Groups 1 and 2 are metals. Groups 16 and 17 are nonmetals.' }]),
        hint: 'Left side (groups 1–2) = metals. Right side (groups 16–17) = nonmetals.', why: a + ' is in group ' + C.ptBy[a].g + ' → <b>' + (metal ? 'metal' : 'nonmetal') + '</b>.' },
      { type: 'choice', label: 'Which way?', q: 'Which way in the family gets <b>more</b> reactive for a ' + (metal ? 'metal' : 'nonmetal') + '?', cols: 2, art: famCol(fam, a),
        opts: C.opts(metal ? 'Down' : 'Up', [{ h: metal ? 'Up' : 'Down', fb: metal ? 'Metals LOSE electrons. Lower down, the outer electron is farther away and easier to lose.' : 'Nonmetals GAIN electrons. Higher up, the nucleus is closer and pulls new electrons in harder.' }]),
        hint: 'Metals lose electrons: easiest at the bottom (far from the nucleus). Nonmetals gain electrons: easiest at the top (strong pull).',
        why: metal ? 'Metals get more reactive going <b>down</b>.' : 'Nonmetals get more reactive going <b>up</b>.' },
      { type: 'choice', label: 'Replacement:', q: 'So which element is <b>' + word + '</b> reactive than ' + a + '? (Stay in the same family, one step.)', cols: 4, art: famCol(fam, a),
        opts: C.opts(ans, [fam[i - dir]].concat(row).filter(Boolean).map(function (s) { return { h: s, fb: s === fam[i - dir] ? 'That way is ' + (more ? 'LESS' : 'MORE') + ' reactive.' : 'A replacement has to be in the same family (column), so it acts alike.' }; })),
        hint: (more ? 'More' : 'Less') + ' reactive → go ' + ((dir === 1) ? 'down' : 'up') + ' one in the same column.', why: 'One ' + (dir === 1 ? 'down' : 'up') + ' from ' + a + ': <b>' + ans + '</b> (' + C.ptBy[ans].n + ').' }
    ], done: '<div class="final">' + word.charAt(0).toUpperCase() + word.slice(1) + ' reactive than ' + a + ': ' + ans + '</div>' + famCol(fam, a, ans, true) };
  }
  var MODE_KEY = 'aslcool-chem-trends', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return prob('rad', 'across', ['Na', 'P', 'Cl']); }, function () { return prob('en', 'down', ['F', 'Cl', 'I']); }, function () { return prob('ie', 'across', ['Li', 'C', 'F']); }, function () { return reactProb('down', ['Li', 'Na', 'K']); }, function () { return reactProb('down', ['F', 'Cl', 'Br']); }];
  C.ACT_TRENDS = {
    id: 'trends', title: 'Trend Ranker', icon: '📈', unit: [4], blurb: 'Rank elements by atomic radius, electronegativity, ionization energy or reactivity, and say why.',
    accelMake: function () { return replProb(); },
    top: '<div class="chips" id="trMode">' + [['mix', 'Mixed'], ['rad', 'Atomic radius'], ['en', 'Electronegativity'], ['ie', 'Ionization energy'], ['react', 'Reactivity'], ['repl', '⚡ Best replacement']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return mode === 'repl' ? replProb(FAMS[2], 2, true) : EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { var tk = C.noteMode(mode === 'mix' ? C.pick(['rad', 'rad', 'en', 'ie', 'react', 'react']) : mode), how = C.pick(['down', 'across']); return tk === 'repl' ? replProb() : tk === 'react' ? reactProb(how) : prob(tk, how); },
    mount: function (stage) {
      var b = stage.querySelector('#trMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_TRENDS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: periodic trends</summary><ul>' +
      '<li><b>Atomic radius</b> (size): bigger going <b>down</b> (more rings) and to the <b>left</b> (fewer protons pulling). Biggest: bottom left (Cs, Fr).</li>' +
      '<li><b>Electronegativity</b> (pull on shared electrons): bigger going <b>up</b> and to the <b>right</b>. Fluorine is the highest. Noble gases are left out.</li>' +
      '<li><b>Ionization energy</b> (energy to pull off an electron): bigger going <b>up</b> and to the <b>right</b>. Noble gases are highest.</li>' +
      '<li><b>Reactivity</b>: <b>metals</b> (lose electrons) are most reactive at the bottom <b>left</b>. <b>Nonmetals</b> (gain electrons) are most reactive at the top <b>right</b> (fluorine). Noble gases barely react.</li>' +
      '<li><b>Shielding</b>: inner rings of electrons block the outer electrons from the nucleus. More rings, more shielding. <b>Nuclear pull</b>: how hard the protons pull on the outer electrons.</li>' +
      '<li>Why? Across a row: more protons, same rings → stronger pull. Down a column: more rings → electrons farther away and shielded.</li>' +
      '<li>Tip: open the 🧪 Periodic Table and pick Electronegativity to see the pattern in color.</li></ul></details>'
  };
})();
