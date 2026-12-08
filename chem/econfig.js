/* asl.cool/chem: Electron Configurations (Chem Accel 1.4 and 2.1). Atoms H to Kr (not Cr or Cu, the two exceptions),
   noble gas shorthand, and ions of the main-group elements. Pictures: the fill-order ladder, an orbital box diagram
   (each box has 2 dotted spots, the same electron balls as the Bohr rings), the Bohr rings and an s/p/d block table. */
(function () {
  'use strict';
  var C = window.Chem;
  var ORDER = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]];
  var NOBLE = [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr']];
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
    cfg.slice().reverse().forEach(function (p) {
      var t = p[0].charAt(1), nb = { s: 1, p: 3, d: 5 }[t], cnt = p[1], outer = +p[0].charAt(0) === maxN && t !== 'd';
      var x0 = 52;
      h += '<text x="6" y="' + (y + 24) + '" font-size="16" font-weight="800" fill="' + COLORS[t] + '" font-family="system-ui,sans-serif">' + p[0] + '</text>';
      for (var b = 0; b < nb; b++) {
        var x = x0 + b * (bw + 6);
        h += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + (rowH - 14) + '" rx="7" fill="rgba(18,20,42,.6)" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="' + (outer ? 2.2 : 1.2) + '"/>';
        [0, 1].forEach(function (k) {
          var filled = k === 0 ? b < cnt : b < cnt - nb, cx = x + 10 + k * 14, cy = y + (rowH - 14) / 2;
          h += filled ? '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#2563eb" stroke="rgba(0,0,0,.3)"/><text x="' + cx + '" y="' + (cy + 3) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + (k ? '↓' : '↑') + '</text>'
            : '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="none" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="1.2" stroke-dasharray="2 1.6"/>';
        });
        W = Math.max(W, x + bw + 6);
      }
      y += rowH;
    });
    return '<svg class="ecbox" viewBox="0 0 ' + Math.max(W, 120) + ' ' + (y - 4) + '" width="' + Math.max(W, 120) + '" style="max-width:100%;height:auto" role="img" aria-label="Orbital boxes">' +
      '<text x="' + (Math.max(W, 120) - 4) + '" y="12" text-anchor="end" font-size="10" fill="#a4aaca" font-family="system-ui,sans-serif">↑ higher energy</text>' + h + '</svg>';
  }
  function rings(z, n, label) { return C.bohr(z, Math.round(parseFloat(byZ(z).m)) - z, shells(config(n)), 170, label, { outer: true }); }
  /* periods 1–4 colored by block, with the element outlined */
  function blocks(sym) {
    var cw = 20, h = '';
    C.PT.forEach(function (e) {
      if (!e.g || e.per > 4) return;
      var b = e.g <= 2 || e.s === 'He' ? 's' : e.g >= 13 ? 'p' : 'd', on = e.s === sym, x = (e.g - 1) * cw, y = (e.per - 1) * cw;
      h += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cw - 2) + '" height="' + (cw - 2) + '" rx="3" fill="' + COLORS[b] + '" fill-opacity="' + (on ? 1 : 0.35) + '"' + (on ? ' stroke="#f5c537" stroke-width="3"' : '') + '/>' +
        '<text x="' + (x + cw / 2) + '" y="' + (y + cw / 2 + 4) + '" text-anchor="middle" font-size="9" font-weight="800" fill="' + (on ? '#140b2e' : '#e6e8f5') + '" font-family="system-ui,sans-serif">' + e.s + '</text>';
    });
    var lab = '<text x="' + cw + '" y="' + (4 * cw + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + COLORS.s + '" font-family="system-ui,sans-serif">s</text>' +
      '<text x="' + (7.5 * cw) + '" y="' + (4 * cw + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + COLORS.d + '" font-family="system-ui,sans-serif">d (row − 1)</text>' +
      '<text x="' + (15 * cw) + '" y="' + (4 * cw + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + COLORS.p + '" font-family="system-ui,sans-serif">p</text>';
    for (var p = 1; p <= 4; p++) lab += '<text x="-5" y="' + ((p - 1) * cw + cw / 2 + 4) + '" text-anchor="end" font-size="9" fill="#a4aaca" font-family="system-ui,sans-serif">' + p + '</text>';
    return '<svg viewBox="-14 -2 ' + (18 * cw + 16) + ' ' + (4 * cw + 20) + '" width="' + (18 * cw + 16) * 1.3 + '" style="max-width:100%;height:auto" role="img" aria-label="Periodic table blocks">' + h + lab + '</svg>';
  }
  /* ---------- atoms ---------- */
  var ATOMS = []; for (var z = 1; z <= 36; z++) if (z !== 24 && z !== 29) ATOMS.push(z);
  function atomProb(z) {
    var e = byZ(z), cfg = config(z), last = cfg[cfg.length - 1], t = last[0].charAt(1), isD = t === 'd';
    var subs = ORDER.map(function (o) { return o[0]; }), li = subs.indexOf(last[0]);
    var subW = [subs[li - 1], subs[li + 1], isD ? '4d' : t === 'p' ? last[0].charAt(0) + 'd' : (+last[0].charAt(0) + 1) + 's', isD ? '3p' : null].filter(Boolean)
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
      var other = NOBLE.filter(function (g) { return g[0] !== c[0] && g[0] < 36; })[0];
      var restT = txt(config(z).slice(config(c[0]).length)), sw = ['[' + other[1] + '] ' + restT].concat([config(z).slice(config(c[0]).length)].map(function (rest) { return '[' + c[1] + '] ' + txt(rest.slice(1).length ? rest.slice(1) : rest.map(function (p) { return [p[0], p[1] + 1]; })); }));
      steps.push({ type: 'choice', label: 'Noble gas shorthand:', q: 'Write the <b>noble gas shorthand</b>.', cols: 1,
        opts: C.opts(shortTxt(z), sw.map(function (w) { return { h: w, fb: 'Use the noble gas at the end of the row <b>above</b> ' + e.s + ' (' + c[1] + ', ' + c[0] + ' electrons). Then write everything that comes after it.' }; })),
        hint: 'Go up one row and find the noble gas at its end (' + c[1] + '). Put it in [brackets]: it stands for the first ' + c[0] + ' electrons. Then write the rest of the configuration.',
        why: '[' + c[1] + '] covers ' + txt(config(c[0])) + ' (' + c[0] + ' electrons). What’s left: <b>' + shortTxt(z) + '</b>.' });
    }
    return { intro: '<p class="given-line">Write the electron configuration for <b>' + e.n + ' (' + e.s + ')</b>.</p>', steps: steps,
      done: '<div class="final">' + e.s + ': ' + txt(cfg) + (c ? '<br><small>' + shortTxt(z) + '</small>' : '') + '</div><div class="art center valrow"><figure>' + boxes(z) + '<figcaption>Orbital boxes</figcaption></figure><figure>' + rings(z, z, e.s) + '<figcaption>The same electrons on rings</figcaption></figure></div>' };
  }
  /* ---------- ions ---------- */
  var IONS = ['Li', 'Na', 'K', 'Be', 'Mg', 'Ca', 'Al', 'N', 'O', 'S', 'F', 'Cl', 'Br', 'P', 'Se'];
  var ICH = { Li: 1, Na: 1, K: 1, Be: 2, Mg: 2, Ca: 2, Al: 3, N: -3, P: -3, O: -2, S: -2, Se: -2, F: -1, Cl: -1, Br: -1 };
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
      { type: 'choice', label: 'Same as:', q: 'Which <b>noble gas</b> has this exact configuration?', art: '<div class="valrow"><figure>' + rings(e.z, e.z, sym + ' atom') + '<figcaption>' + sym + ' atom</figcaption></figure><figure>' + rings(e.z, n, lab.replace(/<\/?sup>/g, '')) + '<figcaption>' + lab + ' ion</figcaption></figure></div>', cols: 4,
        opts: C.opts(gas[1], NOBLE.filter(function (g) { return g !== gas; }).map(function (g) { return { h: g[1], fb: g[1] + ' has ' + g[0] + ' electrons. The ion has ' + n + '.' }; })),
        hint: 'He has 2, Ne has 10, Ar has 18, Kr has 36 electrons. Which one has ' + n + '?',
        why: gas[1] + ' also has ' + n + ' electrons. ' + lab + ' is <b>isoelectronic</b> with ' + gas[1] + ' (same electrons). That full outer ring is why ' + sym + ' makes this ion.' }
    ];
    return { intro: '<p class="given-line">Write the electron configuration for the ion <b>' + lab + '</b>.</p>', steps: steps,
      done: '<div class="final">' + lab + ': ' + txt(config(n)) + ' <small>(same as ' + gas[1] + ')</small></div>' };
  }
  var MODE_KEY = 'aslcool-chem-econfig', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (x) {}
  var exN = 0, EX = [function () { return atomProb(15); }, function () { return atomProb(26); }, function () { return ionProb('Mg'); }, function () { return ionProb('Cl'); }];
  C.ACT_ECONFIG = {
    id: 'econfig', title: 'Electron Configurations', icon: '🪜', unit: [2], accel: true,
    blurb: 'Fill 1s, 2s, 2p … in order, read it off the table, write the noble gas shorthand, and do ions too.',
    top: '<div class="chips" id="ecMode">' + [['mix', 'Mixed'], ['atom', 'Atoms'], ['ion', 'Ions']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['atom', 'atom', 'ion']) : mode; return m === 'ion' ? ionProb(C.pick(IONS)) : atomProb(C.pick(ATOMS)); },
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
