/* asl.cool/chem: Electron Configurations (Chem Accel 1.4 and 2.1). Atoms H to Kr (not Cr or Cu, the two exceptions),
   noble gas shorthand, and ions of the main-group elements. Pictures: the fill-order ladder, an orbital box diagram
   (each box has 2 dotted spots, the same electron balls as the Bohr rings), the Bohr rings and an s/p/d block table. */
(function () {
  'use strict';
  var C = window.Chem;
  var ORDER = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6]];
  var NOBLE = [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr'], [54, 'Xe']];
  function byZ(z) { return C.PT[z - 1]; }
  function config(n) { var out = []; for (var i = 0; i < ORDER.length && n > 0; i++) { var k = Math.min(n, ORDER[i][1]); out.push([ORDER[i][0], k]); n -= k; } return out; }
  function txt(cfg) { return cfg.map(function (p) { return p[0] + '<sup>' + p[1] + '</sup>'; }).join(' '); }
  function shells(cfg) { var s = []; cfg.forEach(function (p) { var n = +p[0].charAt(0); s[n - 1] = (s[n - 1] || 0) + p[1]; }); for (var i = 0; i < s.length; i++) s[i] = s[i] || 0; return s; }
  function core(n) { var c = null; NOBLE.forEach(function (g) { if (g[0] < n) c = g; }); return c; }
  function shortTxt(n, coreAt) {
    var c = coreAt || core(n); if (!c) return txt(config(n));
    return '[' + c[1] + '] ' + txt(config(n).slice(config(c[0]).length));
  }
  function valence(n) { var s = shells(config(n)); return s[s.length - 1]; }
  /* ---------- pictures ---------- */
  var COLORS = { s: '#f2668b', p: '#3ecf8e', d: '#a685f2' };
  function ladder(upto) {
    return '<div class="ecl">' + ORDER.map(function (o, i) {
      var t = o[0].charAt(1), on = upto != null && i <= upto;
      return '<span class="ecl-c' + (on ? ' on' : '') + '" style="--bc:' + COLORS[t] + '"><b>' + o[0] + '</b><small>holds ' + o[1] + '</small></span>' + (i < ORDER.length - 1 ? '<span class="ecl-a">→</span>' : '');
    }).join('') + '</div>';
  }
  /* orbital boxes: s = 1 box, p = 3, d = 5. Each box has 2 spots. Fill one per box first, then pair (Hund’s rule). */
  function boxes(n) {
    var cfg = config(n), maxN = shells(cfg).length, bw = 34, rowH = 46, h = '', y = 8, W = 0;
    /* the electrons drop in one at a time, in filling order: lowest energy first; in each sublevel one ↑ per box
       before any box gets a ↓ (Hund's rule). Then it holds and starts over. */
    var step = Math.min(0.3, 5 / n), D = (0.4 + n * step + 2.6).toFixed(2), start = {}, g0 = 0;
    cfg.forEach(function (p) { start[p[0]] = g0; g0 += p[1]; });
    function drop(order) {
      var t = 0.4 + order * step, a = (t / D).toFixed(4), b = ((t + 0.18) / D).toFixed(4), T = 'dur="' + D + 's" repeatCount="indefinite"';
      return '<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;' + a + ';' + b + ';1" ' + T + '/><animateTransform attributeName="transform" type="translate" values="0 -14;0 -14;0 0;0 0" keyTimes="0;' + a + ';' + b + ';1" ' + T + '/>';
    }
    cfg.slice().reverse().forEach(function (p) {
      var t = p[0].charAt(1), nb = { s: 1, p: 3, d: 5 }[t], cnt = p[1], outer = +p[0].charAt(0) === maxN && t !== 'd';
      var x0 = 52;
      h += '<text x="6" y="' + (y + 24) + '" font-size="16" font-weight="800" fill="' + COLORS[t] + '" font-family="system-ui,sans-serif">' + p[0] + '</text>';
      for (var b = 0; b < nb; b++) {
        var x = x0 + b * (bw + 6);
        h += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + (rowH - 14) + '" rx="7" fill="rgba(18,20,42,.6)" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="' + (outer ? 2.2 : 1.2) + '"/>';
        [0, 1].forEach(function (k) {
          var filled = k === 0 ? b < cnt : b < cnt - nb, cx = x + 10 + k * 14, cy = y + (rowH - 14) / 2;
          var empty = '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="none" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="1.2" stroke-dasharray="2 1.6"/>';
          h += filled ? empty + '<g opacity="0"><circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#2563eb" stroke="rgba(0,0,0,.3)"/><text x="' + cx + '" y="' + (cy + 3) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + (k ? '↓' : '↑') + '</text>' + drop(start[p[0]] + (k ? nb + b : b)) + '</g>'
            : empty;
        });
        W = Math.max(W, x + bw + 6);
      }
      y += rowH;
    });
    return '<svg class="ecbox" viewBox="0 0 ' + Math.max(W, 120) + ' ' + (y - 4) + '" width="' + Math.max(W, 120) + '" style="max-width:100%;height:auto" role="img" aria-label="Orbital boxes">' +
      '<text x="' + (Math.max(W, 120) - 4) + '" y="12" text-anchor="end" font-size="10" fill="#a4aaca" font-family="system-ui,sans-serif">↑ higher energy</text>' + h + '</svg>';
  }
  function rings(z, n, label) { if (z > 36) { if (n !== z) return ''; var vp = C.valencePic(byZ(z).s, 170); return vp || ''; } return C.bohr(z, Math.round(parseFloat(byZ(z).m)) - z, shells(config(n)), 170, label, { outer: true }); }
  /* periods 1–5 colored by block, with the element outlined */
  function blocks(sym) {
    var cw = 20, h = '';
    C.PT.forEach(function (e) {
      if (!e.g || e.per > 5) return;
      var b = e.g <= 2 || e.s === 'He' ? 's' : e.g >= 13 ? 'p' : 'd', on = e.s === sym, x = (e.g - 1) * cw, y = (e.per - 1) * cw;
      h += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cw - 2) + '" height="' + (cw - 2) + '" rx="3" fill="' + COLORS[b] + '" fill-opacity="' + (on ? 1 : 0.35) + '"' + (on ? ' stroke="#f5c537" stroke-width="3"' : '') + '/>' +
        '<text x="' + (x + cw / 2) + '" y="' + (y + cw / 2 + 4) + '" text-anchor="middle" font-size="9" font-weight="800" fill="' + (on ? '#140b2e' : '#e6e8f5') + '" font-family="system-ui,sans-serif">' + e.s + '</text>';
    });
    var lab = '<text x="' + cw + '" y="' + (5 * cw + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + COLORS.s + '" font-family="system-ui,sans-serif">s</text>' +
      '<text x="' + (7.5 * cw) + '" y="' + (5 * cw + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + COLORS.d + '" font-family="system-ui,sans-serif">d (row − 1)</text>' +
      '<text x="' + (15 * cw) + '" y="' + (5 * cw + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + COLORS.p + '" font-family="system-ui,sans-serif">p</text>';
    for (var p = 1; p <= 5; p++) lab += '<text x="-5" y="' + ((p - 1) * cw + cw / 2 + 4) + '" text-anchor="end" font-size="9" fill="#a4aaca" font-family="system-ui,sans-serif">' + p + '</text>';
    return '<svg viewBox="-14 -2 ' + (18 * cw + 16) + ' ' + (5 * cw + 20) + '" width="' + (18 * cw + 16) * 1.3 + '" style="max-width:100%;height:auto" role="img" aria-label="Periodic table blocks">' + h + lab + '</svg>';
  }
  /* ---------- atoms ---------- */
  var ATOMS = []; for (var z = 1; z <= 54; z++) if ([24, 29, 41, 42, 44, 45, 46, 47].indexOf(z) < 0) ATOMS.push(z);      /* not the exceptions (Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag) */
  function atomProb(z) {
    var e = byZ(z), cfg = config(z), last = cfg[cfg.length - 1], t = last[0].charAt(1), isD = t === 'd';
    var subs = ORDER.map(function (o) { return o[0]; }), li = subs.indexOf(last[0]);
    var subW = [subs[li - 1], subs[li + 1], isD ? e.per + 'd' : t === 'p' ? last[0].charAt(0) + 'd' : (+last[0].charAt(0) + 1) + 's', isD ? (e.per - 1) + 'p' : null].filter(Boolean)
      .map(function (s) { return { h: s, fb: 'Find ' + e.s + ' on the colored table. Its color is the letter (s, p or d). Its row is the number' + (isD ? ', but for the d block it is the row minus 1' : '') + '.' }; });
    var wrongCfg = [txt(config(z - 1)), txt(config(z + 1))].filter(Boolean);
    if (z > 20) wrongCfg.push(txt(cfg.filter(function (p) { return p[0] !== '4s'; }).map(function (p) { return p[0] === '3d' ? ['3d', p[1] + 2] : p; })));
    else if (z > 4) wrongCfg.push(txt(cfg.map(function (p, i) { return i === cfg.length - 1 ? [p[0], p[1] + 1] : p; })));
    var steps = [
      { type: 'num', label: 'Electrons:', q: 'How many <b>electrons</b> does a neutral <b>' + e.n + '</b> atom have?', ans: z,
        fb: function (x) { return Math.abs(x - parseFloat(e.m)) < 1.5 ? 'That’s the mass. Use the atomic number (the whole number in the box).' : ''; },
        hint: 'A neutral atom has the same number of electrons as protons. That is the <b>atomic number</b>: the whole number on the periodic table.',
        why: 'Atomic number ' + z + ' → ' + z + ' protons → <b>' + z + ' electrons</b>.' },
      { type: 'choice', label: 'Last sublevel:', q: 'Which <b>sublevel</b> does the last electron go into? Use the colored table.', art: blocks(e.s), cols: 4,
        opts: C.opts(last[0], subW),
        hint: 'The color tells the letter: pink = s, green = p, purple = d. The row tells the number. For the purple d block, use the row <b>minus 1</b>.',
        why: e.s + ' is in row ' + e.per + ', in the ' + t + ' block' + (isD ? ' (d uses row − 1 = ' + (e.per - 1) + ')' : '') + ' → <b>' + last[0] + '</b>.' },
      { type: 'choice', label: 'Configuration:', q: 'Fill the sublevels in order until you have used <b>' + z + '</b> electrons. Which configuration is right?', art: ladder(li), cols: 1,
        opts: C.opts(txt(cfg), wrongCfg.map(function (w) { return { h: w, fb: 'Add up the small numbers: they must total ' + z + '. Fill in the order on the ladder (4s comes before 3d), and don’t go over what each sublevel holds.' }; })),
        hint: 'Go along the ladder: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p. Put in the most each one holds (s 2, p 6, d 10) until you reach ' + z + '. The last one gets whatever is left.',
        why: cfg.map(function (p) { return p[1]; }).join(' + ') + ' = ' + z + ' → <b>' + txt(cfg) + '</b>.<div class="art center">' + boxes(z) + '</div>' }
    ];
    if (!isD && z > 2) steps.push({ type: 'num', label: 'Valence electrons:', q: 'How many <b>valence electrons</b>? Add the electrons in the <b>highest</b> number (the outer ring).', art: rings(z, z, e.s), ans: valence(z),
      fb: function (x) { return x === last[1] ? 'That’s only the last sublevel. Add every sublevel with the number ' + shells(cfg).length + '.' : ''; },
      hint: 'Find the biggest first number in the configuration (' + shells(cfg).length + '). Add up the electrons in every sublevel with that number. That is the yellow outer ring.',
      why: 'Level ' + shells(cfg).length + ': ' + cfg.filter(function (p) { return +p[0].charAt(0) === shells(cfg).length; }).map(function (p) { return p[0] + '<sup>' + p[1] + '</sup>'; }).join(' + ') + ' → <b>' + valence(z) + '</b>.' });
    var c = core(z);
    if (c) {
      var other = NOBLE.filter(function (g) { return g[0] !== c[0]; })[0];
      var restT = txt(config(z).slice(config(c[0]).length)), sw = ['[' + other[1] + '] ' + restT].concat([config(z).slice(config(c[0]).length)].map(function (rest) { return '[' + c[1] + '] ' + txt(rest.slice(1).length ? rest.slice(1) : rest.map(function (p) { return [p[0], p[1] + 1]; })); }));
      steps.push({ type: 'choice', label: 'Noble gas shorthand:', q: 'Write the <b>noble gas shorthand</b>.', cols: 1,
        opts: C.opts(shortTxt(z), sw.map(function (w) { return { h: w, fb: 'Use the noble gas at the end of the row <b>above</b> ' + e.s + ' (' + c[1] + ', ' + c[0] + ' electrons). Then write everything that comes after it.' }; })),
        hint: 'Go up one row and find the noble gas at its end (' + c[1] + '). Put it in [brackets]: it stands for the first ' + c[0] + ' electrons. Then write the rest of the configuration.',
        why: '[' + c[1] + '] covers ' + txt(config(c[0])) + ' (' + c[0] + ' electrons). What’s left: <b>' + shortTxt(z) + '</b>.' });
    }
    return { intro: '<p class="given-line">Write the electron configuration for <b>' + e.n + ' (' + e.s + ')</b>.</p>', steps: steps,
      done: '<div class="final">' + e.s + ': ' + txt(cfg) + (c ? '<br><small>' + shortTxt(z) + '</small>' : '') + '</div><div class="art center valrow"><figure>' + boxes(z) + '<figcaption>Orbital boxes</figcaption></figure>' + (rings(z, z, e.s) ? '<figure>' + rings(z, z, e.s) + '<figcaption>' + (z > 36 ? 'The outer ring' : 'The same electrons on rings') + '</figcaption></figure>' : '') + '</div>' };
  }
  /* ---------- ions ---------- */
  var IONS = ['Li', 'Na', 'K', 'Rb', 'Be', 'Mg', 'Ca', 'Sr', 'Al', 'N', 'O', 'S', 'F', 'Cl', 'Br', 'I', 'P', 'Se'];
  var ICH = { Rb: 1, Sr: 2, I: -1, Li: 1, Na: 1, K: 1, Be: 2, Mg: 2, Ca: 2, Al: 3, N: -3, P: -3, O: -2, S: -2, Se: -2, F: -1, Cl: -1, Br: -1 };
  function ionProb(sym) {
    var e = C.ptBy[sym], q = ICH[sym], n = e.z - q, lab = sym + '<sup>' + C.chargeTxt(q) + '</sup>', gas = NOBLE.filter(function (g) { return g[0] === n; })[0];
    var steps = [
      { type: 'num', label: 'Electrons:', q: 'How many electrons does <b>' + lab + '</b> have? (' + sym + ' has ' + e.z + ' as an atom.)', ans: n, art: rings(e.z, e.z, sym + ' atom'),
        fb: function (x) { return x === e.z + q ? (q > 0 ? 'A + ion has LOST electrons, so subtract.' : 'A − ion has GAINED electrons, so add.') : x === e.z ? 'That’s the neutral atom. The charge changes it.' : ''; },
        hint: q > 0 ? 'A <b>+</b> charge means it <b>lost</b> electrons. Take ' + q + ' away from ' + e.z + '.' : 'A <b>−</b> charge means it <b>gained</b> electrons. Add ' + (-q) + ' to ' + e.z + '.',
        why: e.z + (q > 0 ? ' − ' + q : ' + ' + (-q)) + ' = <b>' + n + '</b> electrons.' },
      { type: 'choice', label: 'Configuration:', q: 'Write the configuration for <b>' + n + '</b> electrons.', art: ladder(null), cols: 1,
        opts: C.opts(txt(config(n)), [txt(config(e.z)), txt(config(e.z + q)), txt(config(n + 1))].map(function (w) { return { h: w, fb: 'The ion has ' + n + ' electrons, not ' + e.z + '. Fill the ladder until the small numbers add to ' + n + '.' }; })),
        hint: 'Same ladder as an atom, but stop at ' + n + ' electrons.', why: '<b>' + txt(config(n)) + '</b>' + (q > 0 ? ': the outer ' + q + ' electron' + (q > 1 ? 's are' : ' is') + ' gone.' : ': the outer level is now full.') },
      { type: 'choice', label: 'Same as:', q: 'Which <b>noble gas</b> has this exact configuration?', art: e.z > 36 ? '' : '<div class="valrow"><figure>' + rings(e.z, e.z, sym + ' atom') + '<figcaption>' + sym + ' atom</figcaption></figure><figure>' + rings(e.z, n, lab.replace(/<\/?sup>/g, '')) + '<figcaption>' + lab + ' ion</figcaption></figure></div>', cols: 4,
        opts: C.opts(gas[1], NOBLE.filter(function (g) { return g !== gas; }).map(function (g) { return { h: g[1], fb: g[1] + ' has ' + g[0] + ' electrons. The ion has ' + n + '.' }; })),
        hint: 'He has 2, Ne has 10, Ar has 18, Kr has 36, Xe has 54 electrons. Which one has ' + n + '?',
        why: gas[1] + ' also has ' + n + ' electrons. ' + lab + ' is <b>isoelectronic</b> with ' + gas[1] + ' (same electrons). That full outer ring is why ' + sym + ' makes this ion.' }
    ];
    return { intro: '<p class="given-line">Write the electron configuration for the ion <b>' + lab + '</b>.</p>', steps: steps,
      done: '<div class="final">' + lab + ': ' + txt(config(n)) + ' <small>(same as ' + gas[1] + ')</small></div>' };
  }
  /* ---------- break down one sublevel: 4p² ---------- */
  function breakProb(sub, k) {
    if (!sub) { var o = C.pick(ORDER); sub = o[0]; k = 1 + Math.floor(Math.random() * o[1]); }
    var lvl = +sub.charAt(0), t = sub.charAt(1), cap = { s: 2, p: 6, d: 10 }[t], nb = cap / 2;
    var bx = function (fill) {
      var h = '', bw = 40;
      for (var b = 0; b < nb; b++) {
        var x = 10 + b * (bw + 8);
        h += '<rect x="' + x + '" y="8" width="' + bw + '" height="36" rx="8" fill="rgba(18,20,42,.6)" stroke="' + COLORS[t] + '" stroke-width="2"/>';
        [0, 1].forEach(function (s) { var on = fill && (s === 0 ? b < k : b < k - nb), cx = x + 12 + s * 16; h += on ? '<circle cx="' + cx + '" cy="26" r="7" fill="#2563eb"/><text x="' + cx + '" y="30" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + (s ? '↓' : '↑') + '</text>' : '<circle cx="' + cx + '" cy="26" r="7" fill="none" stroke="#7d84b0" stroke-dasharray="2 1.6"/>'; });
      }
      return '<svg viewBox="0 0 ' + (20 + nb * 48) + ' 52" width="' + (20 + nb * 48) * 1.2 + '" style="max-width:100%;height:auto" role="img" aria-label="' + sub + ' boxes">' + h + '</svg>';
    };
    var big = '<div class="final eqbig"><span style="color:' + COLORS[t] + '">' + sub + '</span><sup>' + k + '</sup></div>';
    return { intro: '<p class="given-line">Break this down:</p>' + big + '<p class="labnote">The big number = energy level (ring). The letter = sublevel. The small raised number = electrons in it.</p>', steps: [
      { type: 'num', label: 'Energy level:', q: 'What <b>energy level</b> is it in?', ans: lvl, fb: function (v) { return v === k ? 'That’s the electrons (the small raised number). The level is the big number in front.' : ''; }, hint: 'The big number in front is the energy level (which ring).', why: 'The big number: <b>level ' + lvl + '</b>.' },
      { type: 'choice', label: 'Sublevel:', q: 'What <b>sublevel</b> is it?', cols: 3, opts: C.opts(t, ['s', 'p', 'd'].filter(function (x) { return x !== t; }).map(function (x) { return { h: x, fb: 'The sublevel is the letter.' }; })), hint: 'The letter is the sublevel.', why: 'The letter: <b>' + t + '</b>.' },
      { type: 'num', label: 'Electrons:', q: 'How many <b>electrons</b> are in it?', ans: k, art: bx(true), hint: 'The small raised number counts the electrons. Count the blue balls.', why: '<b>' + k + '</b> electron' + (k > 1 ? 's' : '') + '.' },
      { type: 'num', label: 'Room for more:', q: 'A ' + t + ' sublevel holds <b>' + cap + '</b>. How many more electrons could fit?', ans: cap - k, art: bx(true), hint: t + ' has ' + nb + ' box' + (nb > 1 ? 'es' : '') + ' × 2 = ' + cap + '. Count the dotted spots: ' + cap + ' − ' + k + '.', why: cap + ' − ' + k + ' = <b>' + (cap - k) + '</b> empty spot' + (cap - k === 1 ? '' : 's') + '.' }
    ], done: big + '<div class="art center">' + bx(true) + '</div><p class="labnote">Level ' + lvl + ', ' + t + ' sublevel, ' + k + ' of ' + cap + ' spots filled.</p>' };
  }
  /* ---------- which ion has this configuration? ---------- */
  var IDE = { N: 'nitride', P: 'phosphide', O: 'oxide', S: 'sulfide', Se: 'selenide', F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide' };
  function whichProb(sym) {
    sym = sym || C.pick(IONS);
    var e = C.ptBy[sym], q = ICH[sym], n = e.z - q, cfg = config(n), lab = sym + '<sup>' + C.chargeTxt(q) + '</sup>';
    var nm = q > 0 ? e.n.toLowerCase() + ' ion' : IDE[sym];
    var near = C.PT.filter(function (x) { return Math.abs(x.z - e.z) <= 2 && x.z !== e.z && x.z > 0; }).map(function (x) { return x.s; });
    return { intro: '<p class="given-line">An ion with a <b>' + C.chargeTxt(q) + '</b> charge has this configuration. Which ion is it?</p><div class="final">' + txt(cfg) + '</div>', steps: [
      { type: 'num', label: 'Electrons:', q: 'Add up the small numbers. How many <b>electrons</b> does the ion have?', ans: n, hint: 'Add every small raised number: ' + cfg.map(function (p) { return p[1]; }).join(' + ') + '.', why: cfg.map(function (p) { return p[1]; }).join(' + ') + ' = <b>' + n + '</b>.' },
      { type: 'num', label: 'Protons:', q: 'The charge is ' + C.chargeTxt(q) + '. How many <b>protons</b> (the atom’s electrons) does it have?', ans: e.z,
        fb: function (v) { return v === n - q ? (q > 0 ? 'A + ion LOST electrons, so the atom had MORE. Add.' : 'A − ion GAINED electrons, so the atom had FEWER. Subtract.') : ''; },
        hint: q > 0 ? 'A ' + C.chargeTxt(q) + ' ion lost ' + q + '. Put them back: ' + n + ' + ' + q + '.' : 'A ' + C.chargeTxt(q) + ' ion gained ' + (-q) + '. Take them off: ' + n + ' − ' + (-q) + '.',
        why: n + (q > 0 ? ' + ' + q : ' − ' + (-q)) + ' = <b>' + e.z + '</b> protons.' },
      { type: 'choice', label: 'Element:', q: 'Which element has atomic number ' + e.z + '?', cols: 4, opts: C.opts(sym, near.slice(0, 3).map(function (s) { return { h: s, fb: 'Find atomic number ' + e.z + ' on the periodic table.' }; })),
        hint: 'Look for ' + e.z + ' on the 🧪 Periodic Table.', why: 'Atomic number ' + e.z + ' = <b>' + e.n + '</b>.' },
      { type: 'choice', label: 'Name:', q: 'What is the ion’s <b>symbol and name</b>?', cols: 2,
        opts: C.opts(lab + ' ' + nm, [sym + '<sup>' + C.chargeTxt(-q) + '</sup> ' + nm, lab + ' ' + (q > 0 ? e.n.toLowerCase() + 'ide' : e.n.toLowerCase() + ' ion')].map(function (h) { return { h: h, fb: 'Positive ions keep the element name + “ion.” Negative ions change the ending to <b>-ide</b>.' }; })),
        hint: 'Positive ions: the element name + “ion” (calcium ion). Negative ions: change the ending to -ide (sulfide).', why: '<b>' + lab + ', ' + nm + '</b>.' }
    ], done: '<div class="final">' + lab + ' (' + nm + ')</div>' };
  }
  /* ---------- flame tests and light (Accel 1.4 flame test lab) ---------- */
  var FLAME = [['Li', 'crimson red', '#e0203f', 'red'], ['Na', 'bright yellow-orange', '#ffb31a', 'yellow'], ['K', 'lilac (light purple)', '#c58cff', 'violet'], ['Ca', 'orange-red', '#ff5a1f', 'orange'],
    ['Sr', 'deep red', '#d4002a', 'red'], ['Ba', 'pale green', '#9be36b', 'green'], ['Cu', 'blue-green', '#19c4b0', 'blue-green']];
  var RAINBOW = ['red', 'orange', 'yellow', 'green', 'blue-green', 'blue', 'violet'];
  function flame(col) {
    return '<svg viewBox="0 0 120 170" width="110" role="img" aria-label="flame"><defs><radialGradient id="fg' + col.slice(1) + '" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="' + col + '"/><stop offset="1" stop-color="' + col + '" stop-opacity=".15"/></radialGradient></defs>' +
      '<path d="M60 8 C70 40 100 62 98 105 C96 140 78 160 60 160 C42 160 24 140 22 105 C20 70 52 50 60 8 Z" fill="url(#fg' + col.slice(1) + ')"><animate attributeName="d" dur="1.1s" repeatCount="indefinite" values="M60 8 C70 40 100 62 98 105 C96 140 78 160 60 160 C42 160 24 140 22 105 C20 70 52 50 60 8 Z;M56 14 C72 44 98 64 97 106 C95 140 78 160 60 160 C42 160 25 140 23 106 C22 72 48 50 56 14 Z;M64 12 C68 42 101 60 99 104 C97 140 78 160 60 160 C42 160 23 140 21 104 C19 68 56 48 64 12 Z;M60 8 C70 40 100 62 98 105 C96 140 78 160 60 160 C42 160 24 140 22 105 C20 70 52 50 60 8 Z"/></path><rect x="45" y="158" width="30" height="10" rx="3" fill="#8a94b8"/></svg>';
  }
  function flameProb(f) {
    f = f || C.pick(FLAME); var e = C.ptBy[f[0]];
    return { _walk: 'flame', intro: '<p class="given-line">A salt is held in a flame and the flame turns <b>' + f[1] + '</b>.</p><div class="art center">' + flame(f[2]) + '</div>', steps: [
      { type: 'choice', label: 'Metal:', q: 'Which metal is in the salt?', cols: 4, opts: C.opts(f[0], C.shuffle(FLAME.filter(function (x) { return x !== f && x[3] !== f[3]; })).slice(0, 3).map(function (x) { return { h: x[0], fb: x[0] + ' burns ' + x[1] + '.' }; })),
        hint: 'Li crimson red, Na yellow-orange, K lilac, Ca orange-red, Sr deep red, Ba pale green, Cu blue-green.', why: '<b>' + e.n + '</b> gives a ' + f[1] + ' flame. The metal ion makes the color, not the other part of the salt.' }
    ], done: '<div class="final">' + e.n + ' (' + f[0] + '): ' + f[1] + '</div>' };
  }

  /* the whole flame-test story, moving: heat in → the outer electron jumps out a ring → falls back → a packet of
     light in the flame's color flies out. Loops every 5 s (SMIL, no script). */
  function glowCycle(e, sh, f) {
    var cx = 100, cy = 112, n = sh.length, R = [], i, k, h = '', T = 'dur="5s" repeatCount="indefinite"';
    for (i = 0; i < n; i++) R.push(20 + i * 14);
    var rOut = R[n - 1], rEx = rOut + 24;
    h += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#dc2626"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">' + e.s + '</text>';
    for (i = 0; i < n; i++) {
      h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R[i] + '" fill="none" stroke="#5d6390" stroke-width="1.5"/>';
      var cnt = i === n - 1 ? sh[i] - 1 : sh[i];
      for (k = 0; k < cnt; k++) { var a = (k / Math.max(cnt, 1)) * 6.283 + 1.2 + i; h += '<circle cx="' + (cx + Math.cos(a) * R[i]).toFixed(1) + '" cy="' + (cy + Math.sin(a) * R[i]).toFixed(1) + '" r="3" fill="#60a5fa"/>'; }
    }
    h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rEx + '" fill="none" stroke="#5d6390" stroke-width="1.5" stroke-dasharray="3 4"/>';
    var ang = -0.8, gx = (cx + Math.cos(ang) * rOut).toFixed(1), gy = (cy + Math.sin(ang) * rOut).toFixed(1), ex = (cx + Math.cos(ang) * rEx).toFixed(1), ey = (cy + Math.sin(ang) * rEx).toFixed(1);
    var kt = 'keyTimes="0;.18;.32;.58;.66;1"';
    h += '<circle r="5" fill="#f5c537" stroke="#fff" stroke-width="1.5"><animate attributeName="cx" values="' + [gx, gx, ex, ex, gx, gx].join(';') + '" ' + kt + ' ' + T + '/><animate attributeName="cy" values="' + [gy, gy, ey, ey, gy, gy].join(';') + '" ' + kt + ' ' + T + '/></circle>';
    // heat coming in from the flame below
    h += '<text x="' + cx + '" y="216" text-anchor="middle" font-size="18" opacity="0">🔥<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.06;.3;.36;1" ' + T + '/></text>';
    // the light packet: a little wave in the flame color flying away
    var wave = 'M0 0 q4 -6 8 0 t8 0 t8 0 t8 0';
    h += '<g opacity="0"><path d="' + wave + '" fill="none" stroke="' + f[2] + '" stroke-width="3" stroke-linecap="round"/>' +
      '<animateTransform attributeName="transform" type="translate" values="' + gx + ' ' + gy + ';' + gx + ' ' + gy + ';' + (+gx + 52) + ' ' + (+gy - 40) + ';' + (+gx + 52) + ' ' + (+gy - 40) + '" keyTimes="0;.64;.92;1" ' + T + '/>' +
      '<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.63;.66;.88;.95" ' + T + '/></g>';
    var lab = function (txt, a, b, col) { return '<text x="10" y="18" font-size="12" font-weight="800" fill="' + col + '" opacity="0">' + txt + '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + a + ';' + (a + 0.03) + ';' + (b - 0.03) + ';' + b + ';1" ' + T + '/></text>'; };
    h += lab('1. Heat goes in', 0.02, 0.2, '#f5c537') + lab('2. It jumps out a level (excited)', 0.2, 0.6, '#f5c537') + lab('3. It falls back and gives off light', 0.6, 0.98, f[2] === '#ffffff' ? '#eef0fa' : f[2]);
    return '<figure style="margin:0"><svg viewBox="0 0 250 222" width="250" height="222" style="max-width:100%" role="img" aria-label="an electron jumping up and falling back to give off light">' + h + '</svg><figcaption>' + e.n + ': absorb → jump → fall → light</figcaption></figure>';
  }
  function glowProb(sym) {
    sym = sym || C.pick(['Li', 'Na', 'K']); var e = C.ptBy[sym], sh = C.shellsOf(e.z), ex = sh.slice(); ex[ex.length - 1]--; ex.push(1);
    var nN = Math.round(parseFloat(e.m)) - e.z, f = FLAME.filter(function (x) { return x[0] === sym; })[0];
    var pic = function (s, lab) { return '<figure>' + C.bohr(e.z, nN, s, 150, sym, { outer: true }) + '<figcaption>' + lab + '</figcaption></figure>'; };
    return { _walk: 'flame', intro: '<p class="given-line">Why does <b>' + e.n + '</b> make a ' + f[1] + ' flame? Follow its outer electron.</p><div class="art center valrow">' + pic(sh, 'Ground state (normal)') + '</div>', steps: [
      { type: 'choice', label: 'Heat:', q: 'The flame gives the outer electron energy. Where does it go?', cols: 1, art: '<div class="valrow">' + pic(ex, 'Excited state') + '</div>',
        opts: C.opts('It jumps out to a higher ring (energy level)', [{ h: 'It leaves the atom for good', fb: 'It only absorbs a little energy: enough to jump up, not to escape.' }, { h: 'It falls into the nucleus', fb: 'Energy moves it AWAY from the nucleus.' }]),
        hint: 'Absorbing energy moves an electron to a higher energy level, farther out.', why: 'It absorbs energy and jumps to a <b>higher energy level</b>: the <b>excited state</b>.' },
      { type: 'choice', label: 'Falling back:', q: 'The excited state is unstable, so the electron falls back. What comes out?', cols: 1, art: '<div class="valrow">' + pic(sh, 'Back to ground state') + '<figure>' + flame(f[2]) + '<figcaption>Light given off</figcaption></figure></div>',
        opts: C.opts('Light, with exactly the energy of the jump', [{ h: 'A proton', fb: 'The nucleus doesn’t change in a flame test.' }, { h: 'Nothing: the energy disappears', fb: 'Energy can’t disappear. It leaves as something you can see.' }]),
        hint: 'Energy can’t vanish. The electron gives back the same energy it took in.', why: 'It gives the energy back as <b>light</b>. The size of the drop decides the color.' },
      { type: 'choice', label: 'Its own color:', q: 'Why does each element give its own color?', cols: 1,
        opts: C.opts('Each element has different energy levels, so different-sized drops', [{ h: 'Each flame is a different temperature', fb: 'Same burner, different colors. The difference is inside the atoms.' }, { h: 'The salts are different colors', fb: 'Most of these salts are white. The color comes from the electrons.' }]),
        hint: 'Different numbers of protons and electrons → different energy levels.', why: 'Every element has its own set of energy levels, so its drops (and colors) are its own, like a fingerprint.' }
    ], done: '<div class="art center">' + glowCycle(e, sh, f) + '</div><div class="final">Absorb energy → jump up → fall back → give off light</div>' };
  }
  function colorProb() {
    var p = C.shuffle(FLAME.filter(function (x, i, a) { return a.findIndex(function (y) { return y[3] === x[3]; }) === i; })).slice(0, 2), a = p[0], b = p[1];
    var hi = RAINBOW.indexOf(a[3]) > RAINBOW.indexOf(b[3]) ? a : b, lo = hi === a ? b : a;
    return { _walk: 'flame', intro: '<p class="given-line">' + C.ptBy[a[0]].n + ' makes a <b>' + a[1] + '</b> flame. ' + C.ptBy[b[0]].n + ' makes a <b>' + b[1] + '</b> flame. Whose electrons make the <b>bigger drop</b>?</p><div class="art center valrow"><figure>' + flame(a[2]) + '<figcaption>' + a[0] + '</figcaption></figure><figure>' + flame(b[2]) + '<figcaption>' + b[0] + '</figcaption></figure></div>' +
      '<div class="rainbow">' + RAINBOW.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div><p class="labnote" style="text-align:center">less energy ← → more energy</p>', steps: [
      { type: 'choice', label: 'More energy:', q: 'Which color of light carries <b>more energy</b>?', cols: 2, opts: C.opts(hi[3], [{ h: lo[3], fb: 'Red is the lowest energy. Violet is the highest. Find both on the rainbow.' }]),
        hint: 'Red → orange → yellow → green → blue → violet: energy goes UP.', why: hi[3] + ' is farther toward violet → <b>more energy</b>.' },
      { type: 'choice', label: 'Bigger drop:', q: 'So whose electrons fall the bigger distance?', cols: 2, opts: C.opts(hi[0], [{ h: lo[0], fb: 'More energy in the light means a bigger drop.' }]),
        hint: 'Bigger drop → more energy → bluer light.', why: 'More energetic light = bigger drop: <b>' + hi[0] + '</b>.' }
    ], done: '<div class="final">' + hi[0] + ' (' + hi[3] + ') has the bigger drop</div>' };
  }
  var MODE_KEY = 'aslcool-chem-econfig', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (x) {}
  var exN = 0, EX = [function () { return atomProb(15); }, function () { return atomProb(26); }, function () { return ionProb('Mg'); }, function () { return ionProb('Cl'); }, function () { return breakProb('4p', 2); }, function () { return whichProb('P'); }];
  C.ACT_ECONFIG = {
    id: 'econfig', title: 'Electron Configurations', icon: '🪜', unit: [4], accel: true,
    blurb: 'Fill 1s, 2s, 2p … in order, read it off the table, write the noble gas shorthand, do ions, and see why flames glow colors.',
    top: '<div class="chips" id="ecMode">' + [['mix', 'Mixed'], ['atom', 'Atoms'], ['ion', 'Ions'], ['break', 'Break it down'], ['which', 'Which ion?'], ['flame', 'Flame tests']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return mode === 'flame' ? [function () { return glowProb('Na'); }, function () { return flameProb(FLAME[5]); }, colorProb][exN++ % 3]() : EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['atom', 'atom', 'atom', 'ion', 'ion', 'break', 'which']) : mode; return m === 'ion' ? ionProb(C.pick(IONS)) : m === 'break' ? breakProb() : m === 'which' ? whichProb() : m === 'flame' ? C.pick([flameProb, flameProb, glowProb, colorProb])() : atomProb(C.pick(ATOMS)); },
    mount: function (stage) {
      var b = stage.querySelector('#ecMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (y) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_ECONFIG.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: electron configurations</summary>' + ladder(null) + '<ul>' +
      '<li>s holds 2, p holds 6, d holds 10. Fill in the ladder order. <b>4s fills before 3d.</b></li>' +
      '<li>The small numbers add up to the number of electrons.</li>' +
      '<li>On the table: groups 1–2 are the s block, 13–18 the p block, 3–12 the d block (number = row − 1).</li>' +
      '<li>Orbital boxes: s has 1 box, p 3, d 5. Each box holds 2. Put one in each box before you pair them up.</li>' +
      '<li>Noble gas shorthand: the noble gas from the row above in [brackets], then the rest.</li>' +
      '<li>Ions: + means electrons lost, − means electrons gained. Main-group ions end up like a noble gas.</li></ul></details>'
  };
})();
