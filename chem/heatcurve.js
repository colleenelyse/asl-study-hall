/* asl.cool/chem: Heating Curve Math (Chem Prep Unit 2.2, this year's order: "phase changes; heating curves: single-step and
   multi-step calculations"). Calories, like the class: Q = m·c·ΔT on the sloped parts (c_s, c_L, c_g) and Q = m·H on the
   flat parts (H_fus melting, H_vap boiling). Substance data are standard values (water, ethyl alcohol, carbon tetrachloride,
   bromine) in cal. Our own problems only. Done screen: a dot rides the curve and each step's Q stacks into a bar, so the
   huge boiling step stands out. */
(function () {
  'use strict';
  var C = window.Chem;
  var SUBS = {
    water: { n: 'water', s: 'ice', l: 'liquid water', g: 'steam', mp: 0, bp: 100, cs: 0.50, cl: 1.00, cg: 0.50, hf: 80, hv: 540 },
    eth: { n: 'ethyl alcohol', s: 'solid ethyl alcohol', l: 'liquid ethyl alcohol', g: 'ethyl alcohol gas', mp: -114, bp: 78, cs: 0.23, cl: 0.58, cg: 0.40, hf: 25, hv: 204 },
    ccl4: { n: 'carbon tetrachloride', s: 'solid carbon tetrachloride', l: 'liquid carbon tetrachloride', g: 'carbon tetrachloride gas', mp: -24, bp: 77, cs: 0.20, cl: 0.20, cg: 0.10, hf: 4.1, hv: 46 },
    br: { n: 'bromine', s: 'solid bromine', l: 'liquid bromine', g: 'bromine gas', mp: -7.2, bp: 59, cs: 0.08, cl: 0.11, cg: 0.055, hf: 16, hv: 44 }
  };
  var CN = { cs: 'c<sub>s</sub>', cl: 'c<sub>L</sub>', cg: 'c<sub>g</sub>', hf: 'H<sub>fus</sub>', hv: 'H<sub>vap</sub>' };
  var CU = { cs: 'cal/g·°C', cl: 'cal/g·°C', cg: 'cal/g·°C', hf: 'cal/g', hv: 'cal/g' };
  var CW = { cs: 'solid', cl: 'liquid', cg: 'gas', hf: 'melting / freezing', hv: 'boiling / condensing' };
  var COL = ['#f472b6', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa'];
  function f2(v) { return (Math.round(v * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function cv(s, k) { return k === 'cs' || k === 'cl' || k === 'cg' ? s[k].toFixed(s[k] < 0.1 ? 3 : 2) : String(s[k]); }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function tol(v) { return Math.max(0.05, Math.abs(v) * 0.01); }
  function dataBox(s) {
    return '<div class="labnote" style="display:inline-block;text-align:left;border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:4px auto">' +
      '<b>Data for ' + s.n + '</b><br>melting point ' + s.mp + ' °C · boiling point ' + s.bp + ' °C<br>' +
      ['cs', 'cl', 'cg'].map(function (k) { return CN[k] + ' = ' + cv(s, k) + ' ' + CU[k]; }).join(' · ') + '<br>' +
      ['hf', 'hv'].map(function (k) { return CN[k] + ' = ' + s[k] + ' ' + CU[k]; }).join(' · ') + '</div>';
  }
  /* the trip along the curve, heating: pieces in order */
  function plan(s, m, a, b) {
    var out = [], cur = { ph: a.ph, T: a.T };
    function warm(ph, T2) { var k = 'c' + (ph === 'l' ? 'l' : ph), dT = T2 - cur.T; if (dT > 1e-9) out.push({ kind: 'warm', ph: ph, k: k, T1: cur.T, T2: T2, dT: dT, Q: m * s[k] * dT }); cur.T = T2; }
    if (cur.ph === 's') { if (b.ph === 's') { warm('s', b.T); return out; } warm('s', s.mp); out.push({ kind: 'melt', k: 'hf', T1: s.mp, T2: s.mp, Q: m * s.hf }); cur = { ph: 'l', T: s.mp }; }
    if (cur.ph === 'l') { if (b.ph === 'l') { warm('l', b.T); return out; } warm('l', s.bp); out.push({ kind: 'boil', k: 'hv', T1: s.bp, T2: s.bp, Q: m * s.hv }); cur = { ph: 'g', T: s.bp }; }
    warm('g', b.T);
    return out;
  }
  function pdesc(s, p) {
    var nm = { s: s.s, l: s.l, g: s.g };
    if (p.kind === 'melt') return 'melt the ' + s.s + ' at ' + s.mp + ' °C (flat part)';
    if (p.kind === 'boil') return 'boil the ' + s.l + ' at ' + s.bp + ' °C (flat part)';
    return 'warm the ' + nm[p.ph] + ' from ' + p.T1 + ' °C to ' + p.T2 + ' °C (sloped part)';
  }
  function plug(m, s, p) { return p.kind === 'warm' ? 'Q = m × ' + CN[p.k] + ' × ΔT = ' + m + ' × ' + cv(s, p.k) + ' × ' + f2(p.dT) : 'Q = m × ' + CN[p.k] + ' = ' + m + ' × ' + s[p.k]; }

  /* ---------- the heating curve picture ---------- */
  function curvePic(s, pieces, a, b, anim, rev, nums) {
    var Tlo = Math.min(a.T, s.mp) - 15, Thi = Math.max(b.T, s.bp) + 15, W = anim ? 420 : 330, H = 212;
    var y = function (T) { return 170 - (T - Tlo) / (Thi - Tlo) * 150; };
    function xOf(ph, T) { return ph === 's' ? 40 + (T - Tlo) / (s.mp - Tlo) * 45 : ph === 'l' ? 145 + (T - s.mp) / (s.bp - s.mp) * 55 : 275 + (T - s.bp) / (Thi - s.bp) * 35; }
    var T = ' font-family="system-ui,sans-serif"';
    var h = '<line x1="34" y1="12" x2="34" y2="172" stroke="#a4aaca" stroke-width="2"/><line x1="34" y1="172" x2="316" y2="172" stroke="#a4aaca" stroke-width="2"/>' +
      '<text transform="translate(11 92) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca"' + T + '>Temperature (°C)</text><text x="175" y="206" text-anchor="middle" font-size="11" fill="#a4aaca"' + T + '>Heat added →</text>';
    [s.mp, s.bp].forEach(function (t) { h += '<line x1="34" y1="' + y(t) + '" x2="316" y2="' + y(t) + '" stroke="#4a5380" stroke-dasharray="2 4"/><text x="31" y="' + (y(t) + 4) + '" text-anchor="end" font-size="9" fill="#a4aaca"' + T + '>' + t + '</text>'; });
    var full = [[40, y(Tlo)], [85, y(s.mp)], [145, y(s.mp)], [200, y(s.bp)], [275, y(s.bp)], [310, y(Thi)]];
    h += '<polyline points="' + full.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="#5d6390" stroke-width="3" stroke-linejoin="round"/>';
    [['solid', 62, 186], ['melting', 115, 186], ['liquid', 172, 186], ['boiling', 237, 186], ['gas', 294, 186]].forEach(function (l) { h += '<text x="' + l[1] + '" y="' + l[2] + '" text-anchor="middle" font-size="9" fill="#8a94b8"' + T + '>' + l[0] + '</text>'; });
    var segs = pieces.map(function (p) {
      if (p.kind === 'melt') return [85, y(s.mp), 145, y(s.mp)];
      if (p.kind === 'boil') return [200, y(s.bp), 275, y(s.bp)];
      return [xOf(p.ph, p.T1), y(p.T1), xOf(p.ph, p.T2), y(p.T2)];
    });
    var tot = pieces.reduce(function (z, p) { return z + p.Q; }, 0), n = pieces.length, D = 1.2 + n * 1.8 + 2.2;
    function k(t) { return (Math.min(D, Math.max(0, t)) / D).toFixed(3); }
    segs.forEach(function (g, i) {
      var len = Math.hypot(g[2] - g[0], g[3] - g[1]).toFixed(1), t0 = 1.2 + i * 1.8, t1 = t0 + 1.5;
      h += '<line x1="' + g[0].toFixed(1) + '" y1="' + g[1].toFixed(1) + '" x2="' + g[2].toFixed(1) + '" y2="' + g[3].toFixed(1) + '" stroke="' + (nums || anim || n < 2 ? COL[i] : '#f5c537') + '" stroke-width="6" stroke-linecap="round"' +
        (anim ? ' stroke-dasharray="' + len + ' ' + len + '" stroke-dashoffset="' + len + '"><animate attributeName="stroke-dashoffset" values="' + len + ';' + len + ';0;0" keyTimes="0;' + k(t0) + ';' + k(t1) + ';1" dur="' + D + 's" repeatCount="indefinite"/></line>' : '/>') +
        (n < 2 || !(nums || anim) ? '' : '<circle cx="' + ((g[0] + g[2]) / 2).toFixed(1) + '" cy="' + ((g[1] + g[3]) / 2).toFixed(1) + '" r="7" fill="' + COL[i] + '" stroke="#141833" stroke-width="1.5"/><text x="' + ((g[0] + g[2]) / 2).toFixed(1) + '" y="' + ((g[1] + g[3]) / 2 + 3.5).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#141833"' + T + '>' + (i + 1) + '</text>');
      if (anim) h += '<circle r="6" fill="#fff" stroke="#141833" stroke-width="1.5" opacity="0" cx="' + g[0].toFixed(1) + '" cy="' + g[1].toFixed(1) + '">' +
        '<animate attributeName="cx" values="' + g[0].toFixed(1) + ';' + g[0].toFixed(1) + ';' + g[2].toFixed(1) + ';' + g[2].toFixed(1) + '" keyTimes="0;' + k(t0) + ';' + k(t1) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="cy" values="' + g[1].toFixed(1) + ';' + g[1].toFixed(1) + ';' + g[3].toFixed(1) + ';' + g[3].toFixed(1) + '" keyTimes="0;' + k(t0) + ';' + k(t1) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(t0 - 0.01) + ';' + k(t0) + ';' + k(t1) + ';' + k(t1 + 0.01) + ';1" dur="' + D + 's" repeatCount="indefinite"/></circle>';
    });
    var p0 = segs[0], pN = segs[n - 1], sx = rev ? pN[2] : p0[0], sy = rev ? pN[3] : p0[1], ex = rev ? p0[0] : pN[2], ey = rev ? p0[1] : pN[3], sT = rev ? b.T : a.T, eT = rev ? a.T : b.T;
    h += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="5" fill="#22c55e"/><text x="' + (sx < 200 ? sx + 7 : sx - 7).toFixed(1) + '" y="' + Math.max(24, Math.min(168, sy >= ey ? sy + 21 : sy - 13)).toFixed(1) + '" text-anchor="' + (sx < 200 ? 'start' : 'end') + '" font-size="10" font-weight="800" fill="#22c55e"' + T + '>start ' + sT + ' °C</text>' +
      '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="5" fill="#ef4444"/><text x="' + (ex > 120 ? Math.min(ex - 4, 300) : ex + 7).toFixed(1) + '" y="' + Math.max(24, Math.min(168, sy >= ey ? ey - 13 : ey + 21)).toFixed(1) + '" text-anchor="' + (ex > 120 ? 'end' : 'start') + '" font-size="10" font-weight="800" fill="#ef4444"' + T + '>end ' + eT + ' °C</text>';
    if (anim) {
      /* stacked energy bar: each step's Q grows while the dot rides that part */
      var bx = 340, bw = 30, top = 22, bh = 148, acc = 0;
      h += '<rect x="' + bx + '" y="' + top + '" width="' + bw + '" height="' + bh + '" fill="#1e2142" stroke="#5d6390" rx="3"/><text x="' + (bx + bw / 2) + '" y="' + (top + bh + 14) + '" text-anchor="middle" font-size="10" fill="#a4aaca"' + T + '>energy</text>';
      pieces.forEach(function (p, i) {
        var hh = p.Q / tot * bh, y1 = top + bh - acc - hh, y0 = top + bh - acc, t0 = 1.2 + i * 1.8, t1 = t0 + 1.5; acc += hh;
        h += '<rect x="' + bx + '" width="' + bw + '" fill="' + COL[i] + '" y="' + y0.toFixed(1) + '" height="0"><animate attributeName="y" values="' + y0.toFixed(1) + ';' + y0.toFixed(1) + ';' + y1.toFixed(1) + ';' + y1.toFixed(1) + '" keyTimes="0;' + k(t0) + ';' + k(t1) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="height" values="0;0;' + hh.toFixed(1) + ';' + hh.toFixed(1) + '" keyTimes="0;' + k(t0) + ';' + k(t1) + ';1" dur="' + D + 's" repeatCount="indefinite"/></rect>';
        var tEnd = i === n - 1 ? D : 1.2 + (i + 1) * 1.8 + 1.5, run = pieces.slice(0, i + 1).reduce(function (z, q) { return z + q.Q; }, 0);
        h += '<text x="175" y="14" text-anchor="middle" font-size="12" font-weight="800" fill="' + (i === n - 1 ? '#f5c537' : '#eef0fa') + '"' + T + ' opacity="0">' + (i === n - 1 ? 'Total: ' : 'So far: ') + f2(run) + ' cal' +
          '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(t1) + ';' + k(t1 + 0.01) + ';' + k(tEnd - 0.01) + ';' + k(tEnd) + ';1" dur="' + D + 's" repeatCount="indefinite"/></text>';
      });
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="heating curve of ' + s.n + '">' + h + '</svg>';
  }
  function sumLine(pieces) {
    var tot = pieces.reduce(function (z, p) { return z + p.Q; }, 0);
    return '<p class="labnote center">' + pieces.map(function (p, i) { return '<b style="color:' + COL[i] + '">Q<sub>' + (i + 1) + '</sub> ' + f2(p.Q) + '</b>'; }).join(' + ') + ' = <b style="color:#f5c537">' + f2(tot) + ' cal</b></p>';
  }

  /* ---------- one step ---------- */
  function oneProb(kind, sk) {
    var s = SUBS[sk || C.pick(['water', 'water', 'eth', 'ccl4', 'br'])], m = s.n === 'water' ? C.pick([5, 10, 15, 20, 25, 30, 40, 50]) : ri(3, 40);
    kind = kind || C.pick(['ws', 'melt', 'wl', 'wl', 'boil', 'wg']);
    var cool = Math.random() < 0.25, mpI = Math.floor(s.mp), bpI = Math.floor(s.bp), a, b, p;
    if (kind === 'ws') { var t2 = mpI - C.pick([0, 0, 2, 5]); a = { ph: 's', T: t2 - C.pick([5, 10, 15, 20, 25, 30]) }; b = { ph: 's', T: t2 }; }
    else if (kind === 'wl') { var lo = Math.ceil(s.mp) + 1; a = { ph: 'l', T: ri(lo, bpI - 12) }; b = { ph: 'l', T: ri(a.T + 5, bpI) }; }
    else if (kind === 'wg') { a = { ph: 'g', T: Math.ceil(s.bp) + C.pick([0, 0, 2, 5]) }; b = { ph: 'g', T: a.T + C.pick([5, 10, 15, 20, 25, 30]) }; }
    else if (kind === 'melt') { a = { ph: 's', T: s.mp }; b = { ph: 'l', T: s.mp }; }
    else { a = { ph: 'l', T: s.bp }; b = { ph: 'g', T: s.bp }; }
    p = plan(s, m, a, b)[0];
    var warm = p.kind === 'warm', phN = { s: s.s, l: s.l, g: s.g };
    var what = warm ? (cool ? 'cool ' + m + ' g of ' + phN[p.ph] + ' from ' + p.T2 + ' °C to ' + p.T1 + ' °C' : 'heat ' + m + ' g of ' + phN[p.ph] + ' from ' + p.T1 + ' °C to ' + p.T2 + ' °C') :
      p.kind === 'melt' ? (cool ? 'freeze ' + m + ' g of ' + s.l + ' at ' + s.mp + ' °C' : 'melt ' + m + ' g of ' + s.s + ' at ' + s.mp + ' °C') :
        (cool ? 'condense ' + m + ' g of ' + s.g + ' at ' + s.bp + ' °C' : 'boil (vaporize) ' + m + ' g of ' + s.l + ' at ' + s.bp + ' °C');
    var ask = cool ? 'How much energy is given off (released)?' : 'How much energy is needed?';
    var steps = [
      { type: 'choice', label: 'Equation:', q: 'Is the temperature changing? Pick the equation.', cols: 1,
        opts: C.opts(warm ? 'Q = m·c·ΔT: the temperature changes (a sloped part)' : 'Q = m·H: a phase change, the temperature stays the same (a flat part)',
          [{ h: warm ? 'Q = m·H: a phase change, the temperature stays the same (a flat part)' : 'Q = m·c·ΔT: the temperature changes (a sloped part)', fb: warm ? 'It stays one phase and the temperature changes, so it is a sloped part.' : 'Melting, freezing, boiling and condensing happen at ONE temperature: there is no ΔT.' }]),
        hint: 'Two temperatures and no phase change → Q = m·c·ΔT. Melt, freeze, boil or condense at one temperature → Q = m·H.',
        why: warm ? 'The temperature changes: <b>Q = m·c·ΔT</b>.' : 'A phase change at one temperature: <b>Q = m·H</b>.' },
      { type: 'choice', label: 'Value:', q: 'Which value from the data box do you use?', cols: 1,
        opts: C.opts(CN[p.k] + ' = ' + cv(s, p.k) + ' ' + CU[p.k] + ' (' + CW[p.k] + ')', ['cs', 'cl', 'cg', 'hf', 'hv'].filter(function (z) { return z !== p.k; }).map(function (z) {
          return { h: CN[z] + ' = ' + cv(s, z) + ' ' + CU[z] + ' (' + CW[z] + ')', fb: (z[0] === 'c') === warm ? 'Right kind of value, wrong phase. Which phase is it in the WHOLE time?' : warm ? 'H is for a phase change. This one just changes temperature: use a c.' : 'c is for warming one phase. A phase change uses H.' }; })),
        hint: warm ? 'Use the c for the phase it stays in: solid c<sub>s</sub>, liquid c<sub>L</sub>, gas c<sub>g</sub>.' : 'Melting or freezing → H<sub>fus</sub>. Boiling or condensing → H<sub>vap</sub>.',
        why: '<b>' + CN[p.k] + ' = ' + cv(s, p.k) + ' ' + CU[p.k] + '</b>' }];
    if (warm) steps.push({ type: 'num', label: 'ΔT:', q: 'ΔT = T<sub>f</sub> − T<sub>i</sub>. How many degrees does the temperature change? (Just the size.)', unit: '°C', ans: p.dT, tol: 0.05,
      hint: 'Bigger − smaller: ' + p.T2 + ' − (' + p.T1 + ').', fb: function (v) { return v === p.T2 || v === p.T1 ? 'ΔT is the CHANGE: subtract the two temperatures.' : p.T1 < 0 && Math.abs(v - (p.T2 + p.T1)) < 0.1 ? 'Careful with the negative: minus a negative is plus.' : ''; },
      why: p.T2 + ' − (' + p.T1 + ') = <b>' + f2(p.dT) + ' °C</b>' });
    steps.push({ type: 'num', label: 'Q:', q: plug(m, s, p), unit: 'cal', ans: p.Q, tol: tol(p.Q), hint: 'Multiply them all.',
      fb: function (v) { return !warm && Math.abs(v - m * s[p.k === 'hf' ? 'hv' : 'hf']) < 0.1 ? 'That is the other H. Which phase change is it?' : ''; }, why: '<b>' + f2(p.Q) + ' cal</b>' + (cool ? ' given off' : '') });
    return {
      intro: '<p class="given-line">How much energy to ' + what + '? ' + (cool ? '<b>' + ask + '</b>' : '') + '</p><div class="center">' + dataBox(s) + '</div><div class="art center">' + curvePic(s, [p], a, b, 0, cool) + '</div>',
      steps: steps,
      done: '<div class="final">Q = ' + f2(p.Q) + ' cal' + (cool ? ' given off' : '') + '</div><p class="labnote">Sloped part: Q = m·c·ΔT. Flat part: Q = m·H.' + (cool ? ' Cooling uses the SAME numbers: the energy just goes out instead of in.' : '') + '</p>'
    };
  }

  /* ---------- multi-step ---------- */
  function multiProb(sk) {
    var s = SUBS[sk || C.pick(['water', 'water', 'water', 'eth', 'ccl4'])], m = s.n === 'water' ? C.pick([10, 15, 20, 25, 30, 40, 50]) : ri(5, 40), a, b, pieces;
    do {
      a = Math.random() < 0.7 ? { ph: 's', T: Math.random() < 0.2 ? s.mp : s.mp - C.pick([5, 10, 15, 20, 25, 30]) } : { ph: 'l', T: ri(s.mp + 5, s.bp - 10) };
      b = a.ph === 's' && Math.random() < 0.4 ? { ph: 'l', T: ri(s.mp + 10, s.bp - 5) } : { ph: 'g', T: Math.random() < 0.35 ? s.bp : s.bp + C.pick([5, 10, 15, 20, 25, 30]) };
      pieces = plan(s, m, a, b);
    } while (pieces.length < 2);
    var phN = { s: s.s, l: s.l, g: s.g }, tot = pieces.reduce(function (z, p) { return z + p.Q; }, 0);
    var startTxt = (a.ph === 's' ? s.s : s.l) + ' at ' + a.T + ' °C', endTxt = (b.ph === 'g' ? s.g : s.l) + ' at ' + b.T + ' °C';
    var steps = [{ type: 'num', label: 'Steps:', q: 'Follow the curve from the green dot to the red dot. How many parts (sloped and flat) does the trip cover?', ans: pieces.length,
      hint: 'Count each sloped part and each flat part between start and end. Every one is its own Q.', fb: function (v) { return v < pieces.length ? 'Did you count the flat part(s)? Melting and boiling are steps too.' : ''; },
      why: '<b>' + pieces.length + ' steps</b>: ' + pieces.map(function (p, i) { return '<span style="color:' + COL[i] + '">' + (i + 1) + ') ' + pdesc(s, p) + '</span>'; }).join('; ') + '.<div class="art center">' + curvePic(s, pieces, a, b, 0, 0, 1) + '</div>' }];
    pieces.forEach(function (p, i) {
      steps.push({ type: 'num', label: 'Q<sub>' + (i + 1) + '</sub>:', q: '<span style="color:' + COL[i] + ';font-weight:800">Step ' + (i + 1) + '</span>: ' + pdesc(s, p) + '. Q<sub>' + (i + 1) + '</sub> = ?', unit: 'cal', ans: p.Q, tol: tol(p.Q),
        hint: (p.kind === 'warm' ? 'Sloped → Q = m·c·ΔT with ' + CN[p.k] + ' (' + CW[p.k] + '). ' : 'Flat → Q = m·H with ' + CN[p.k] + '. ') + plug(m, s, p),
        fb: function (v) { return p.kind === 'warm' && Math.abs(v - m * s[p.k] * p.T2) < 0.1 && p.T1 !== 0 ? 'Use ΔT (the change, ' + f2(p.dT) + '), not the end temperature.' : ''; },
        why: plug(m, s, p) + ' = <b>' + f2(p.Q) + ' cal</b>' });
    });
    steps.push({ type: 'num', label: 'Total:', q: 'Add the steps: ' + pieces.map(function (p, i) { return 'Q<sub>' + (i + 1) + '</sub>'; }).join(' + '), unit: 'cal', ans: tot, tol: tol(tot),
      hint: pieces.map(function (p) { return f2(p.Q); }).join(' + '), why: '<b>' + f2(tot) + ' cal</b>' });
    return {
      intro: '<p class="given-line">How much energy does it take to change <b>' + m + ' g</b> of ' + startTxt + ' into ' + endTxt + '?</p><div class="center">' + dataBox(s) + '</div><div class="art center">' + curvePic(s, pieces, a, b) + '</div>',
      steps: steps,
      done: '<div class="art center">' + curvePic(s, pieces, a, b, 1) + '</div>' + sumLine(pieces) + '<div class="final">Total = ' + f2(tot) + ' cal</div>' +
        '<p class="labnote">One Q for every part of the trip, then add. Look at the bar: ' + (function () { var big = pieces.reduce(function (x, y) { return y.Q > x.Q ? y : x; }); return 'the biggest piece here is <b>' + (big.kind === 'boil' ? 'boiling' : big.kind === 'melt' ? 'melting' : 'warming the ' + ({ s: 'solid', l: 'liquid', g: 'gas' })[big.ph]) + '</b>.' + (pieces.some(function (p) { return p.kind === 'boil'; }) ? ' Boiling usually takes the most energy of all.' : ''); })() + '</p>'
    };
  }

  var MODE_KEY = 'aslcool-chem-hcurve', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return oneProb('melt', 'water'); }, function () { return oneProb('wl', 'water'); }, function () { return multiProb('water'); }];
  C.ACT_HCURVE = {
    id: 'hcurve', title: 'Heating Curve Math', icon: '♨️', unit: [2],
    blurb: 'Q = m·c·ΔT on the sloped parts and Q = m·H on the flat parts, in calories. Single-step and multi-step heating curve problems.',
    top: '<div class="chips" id="hcMode">' + [['mix', 'Mixed'], ['one', 'One step'], ['multi', 'Multi-step']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { var md = C.noteMode(mode === 'mix' ? C.pick(['one', 'one', 'multi']) : mode); return md === 'one' ? oneProb() : multiProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#hcMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_HCURVE.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: heating curve math</summary><ul>' +
      '<li><b>Sloped part</b> (one phase, temperature changes): Q = m·c·ΔT. Use c<sub>s</sub> for a solid, c<sub>L</sub> for a liquid, c<sub>g</sub> for a gas.</li>' +
      '<li><b>Flat part</b> (phase change, temperature stays the same): Q = m·H. Melting/freezing: H<sub>fus</sub>. Boiling/condensing: H<sub>vap</sub>.</li>' +
      '<li><b>Multi-step:</b> one Q for each part between the start and the end, then add them.</li>' +
      '<li>Water: c<sub>s</sub> = 0.50, c<sub>L</sub> = 1.00, c<sub>g</sub> = 0.50 cal/g·°C; H<sub>fus</sub> = 80 cal/g; H<sub>vap</sub> = 540 cal/g.</li></ul></details>'
  };
  C._hc = { oneProb: oneProb, multiProb: multiProb };
})();
