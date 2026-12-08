/* asl.cool/chem: Gas Laws (Chem Prep Unit 9.1-9.2). One picture for every law: a cylinder with a piston and moving gas
   particles (more speed = hotter, more hits on the walls = more pressure). Direct or inverse from a scenario or a graph,
   Boyle, Charles, Gay-Lussac and the combined gas law, always changing °C to kelvin. */
(function () {
  'use strict';
  var C = window.Chem;
  /* the cylinder: vol 0.3-1 (piston height), temp 'cold' | 'warm' | 'hot', n particles; arrows show speed */
  var cylN = 0;
  function cyl(vol, temp, label, n) {
    n = n || 10; var W = 150, H = 190, x0 = 20, x1 = 130, yb = 170, top = yb - 130 * vol, id = 'cy' + (++cylN);
    var sp = temp === 'hot' ? 16 : temp === 'warm' ? 11 : 6, col = temp === 'hot' ? '#f2668b' : temp === 'warm' ? '#f5c537' : '#4ab0f5';
    var h = '<rect x="' + x0 + '" y="20" width="' + (x1 - x0) + '" height="' + (yb - 20) + '" fill="none" stroke="#5d6390" stroke-width="3" rx="4"/>' +
      '<rect x="' + (x0 + 2) + '" y="' + (top - 10) + '" width="' + (x1 - x0 - 4) + '" height="10" fill="#a4aaca"/><rect x="' + (W / 2 - 4) + '" y="4" width="8" height="' + (top - 14) + '" fill="#a4aaca"/>';
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < n; i++) {
      var px = x0 + 12 + rnd() * (x1 - x0 - 24), py = top + 10 + rnd() * (yb - top - 20), a = rnd() * 6.28;
      h += '<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + (px + Math.cos(a) * sp).toFixed(1) + '" y2="' + (py + Math.sin(a) * sp).toFixed(1) + '" stroke="' + col + '" stroke-width="2" marker-end="url(#' + id + 'a)"/>' +
        '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5" fill="' + col + '"/>';
    }
    return '<figure class="cylfig"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="gas in a cylinder"><defs><marker id="' + id + 'a" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6z" fill="' + col + '"/></marker></defs>' + h + '</svg><figcaption>' + label + '</figcaption></figure>';
  }
  function pair(a, b) { return '<div class="valrow">' + a + '<div class="cylarrow">→</div>' + b + '</div>'; }
  function graphOf(kind) {
    var W = 200, H = 150, p = kind === 'direct' ? 'M30 125 L185 25' : 'M40 20 C60 95 110 118 188 126';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="graph"><line x1="30" y1="10" x2="30" y2="132" stroke="#a4aaca" stroke-width="2"/><line x1="30" y1="132" x2="192" y2="132" stroke="#a4aaca" stroke-width="2"/><path d="' + p + '" fill="none" stroke="#a685f2" stroke-width="3.5"/></svg>';
  }
  /* ---------- relationships ---------- */
  var REL = [
    { q: 'A balloon is taken from a warm house out into the freezing cold. Its volume…', a: 'Gets smaller', w: ['Gets bigger', 'Stays the same'], law: 'charles', why: 'Colder particles move slower and hit the walls less hard, so the balloon shrinks. Volume and temperature are <b>directly</b> related (Charles’s law).', pics: function () { return pair(cyl(0.9, 'warm', 'warm'), cyl(0.55, 'cold', 'cold')); } },
    { q: 'You push the plunger of a sealed syringe in, so the gas has less room. The pressure…', a: 'Goes up', w: ['Goes down', 'Stays the same'], law: 'boyle', why: 'Same particles in less space hit the walls more often: pressure goes <b>up</b>. Pressure and volume are <b>inversely</b> related (Boyle’s law).', pics: function () { return pair(cyl(0.9, 'warm', 'big volume'), cyl(0.45, 'warm', 'small volume')); } },
    { q: 'A sealed can of air is heated (its volume can’t change). The pressure inside…', a: 'Goes up', w: ['Goes down', 'Stays the same'], law: 'gay', why: 'Hotter particles move faster and hit the walls harder and more often: pressure goes <b>up</b>. Pressure and temperature are <b>directly</b> related (Gay-Lussac’s law).', pics: function () { return pair(cyl(0.6, 'cold', 'cool'), cyl(0.6, 'hot', 'hot')); } },
    { q: 'Car tires are checked on a cold winter morning. Compared with a hot summer day, the tire pressure is…', a: 'Lower', w: ['Higher', 'The same'], law: 'gay', why: 'Cold particles move slower and hit the tire walls less: <b>lower</b> pressure (Gay-Lussac’s law).', pics: function () { return pair(cyl(0.6, 'hot', 'summer'), cyl(0.6, 'cold', 'winter')); } },
    { q: 'A diver’s air bubble rises toward the surface, where the water pressure is less. The bubble…', a: 'Gets bigger', w: ['Gets smaller', 'Stays the same'], law: 'boyle', why: 'Less pressure pushing on it lets it <b>expand</b>. Pressure and volume are inversely related (Boyle’s law).', pics: function () { return pair(cyl(0.45, 'warm', 'deep'), cyl(0.9, 'warm', 'near the top')); } },
    { q: 'A pool float is pumped full in the shade, then left in the hot sun. It…', a: 'Gets tighter (bigger)', w: ['Gets softer (smaller)', 'Stays the same'], law: 'charles', why: 'Heat makes the particles move faster and push out: <b>bigger volume</b> (Charles’s law).', pics: function () { return pair(cyl(0.6, 'cold', 'shade'), cyl(0.85, 'hot', 'sun')); } }
  ];
  var LAWS = { boyle: 'Boyle’s law (P and V, inverse)', charles: 'Charles’s law (V and T, direct)', gay: 'Gay-Lussac’s law (P and T, direct)' };
  function relProb(x) {
    x = x || C.pick(REL);
    return {
      intro: '<p class="given-line">' + x.q.replace(/…$/, '…?') + '</p><div class="art center">' + x.pics() + '</div>',
      steps: [
        { type: 'choice', label: 'What happens:', q: x.q, cols: 3, opts: C.opts(x.a, x.w.map(function (h) { return { h: h, fb: 'Picture the particles. Hotter = faster. Less room = more hits on the walls.' }; })),
          hint: 'Hotter → particles move faster and hit harder. Less space → more hits. More hits = more pressure; harder pushing = bigger volume if it can grow.', why: x.why },
        { type: 'choice', label: 'Which law:', q: 'Which gas law is this?', cols: 1,
          opts: C.opts(LAWS[x.law], Object.keys(LAWS).filter(function (k) { return k !== x.law; }).map(function (k) { return { h: LAWS[k], fb: 'Which two things change? Pressure (P), volume (V) or temperature (T)?' }; })),
          hint: 'Find the two things that change. P and V → Boyle. V and T → Charles. P and T → Gay-Lussac.', why: '<b>' + LAWS[x.law] + '</b>' }
      ],
      done: '<div class="final">' + LAWS[x.law] + '</div>'
    };
  }
  function graphProb(kind, pairName) {
    kind = kind || C.pick(['direct', 'inverse']);
    var pn = pairName || (kind === 'inverse' ? 'pressure (y) and volume (x)' : C.pick(['volume (y) and temperature in K (x)', 'pressure (y) and temperature in K (x)']));
    return {
      intro: '<p class="given-line">This graph shows ' + pn + ' for a gas.</p><div class="art center">' + graphOf(kind) + '</div>',
      steps: [{ type: 'choice', label: 'Relationship:', q: 'Is this a <b>direct</b> or <b>inverse</b> relationship?', cols: 2,
        opts: C.opts(kind === 'direct' ? 'Direct (both go up together)' : 'Inverse (one goes up, the other goes down)', [{ h: kind === 'direct' ? 'Inverse (one goes up, the other goes down)' : 'Direct (both go up together)', fb: 'Follow the line left to right. Does it climb or fall?' }]),
        hint: 'A straight line going <b>up</b> = direct. A curve going <b>down</b> = inverse.', why: kind === 'direct' ? 'The line goes up: <b>direct</b>.' : 'The curve goes down: <b>inverse</b> (P × V stays the same).' }],
      done: '<div class="final">' + (kind === 'direct' ? 'Direct' : 'Inverse') + '</div>'
    };
  }
  /* ---------- calculations ---------- */
  function K(c) { return c + 273; }
  function calcProb(law) {
    law = law || C.pick(['boyle', 'charles', 'gay', 'comb']);
    var steps = [], intro, ans, unit, pics, eq, show;
    if (law === 'boyle') {
      var P1 = C.pick([1, 1.5, 2, 3, 4]), V1 = C.pick([2, 4, 5, 6, 10, 12]), f = C.pick([2, 3, 4, 0.5]), V2 = V1 / f, P2 = P1 * f;
      intro = 'A gas takes up <b>' + V1 + ' L</b> at <b>' + P1 + ' atm</b>. The pressure changes to <b>' + C.fmtNum(P2) + ' atm</b> (same temperature). What is the new volume?';
      eq = 'P₁V₁ = P₂V₂'; ans = V2; unit = 'L'; show = 'V₂ = P₁V₁ ÷ P₂ = ' + P1 + ' × ' + V1 + ' ÷ ' + C.fmtNum(P2);
      pics = pair(cyl(0.7, 'warm', V1 + ' L, ' + P1 + ' atm'), cyl(Math.max(0.3, Math.min(1, 0.7 / f)), 'warm', '? L, ' + C.fmtNum(P2) + ' atm'));
    } else if (law === 'charles' || law === 'gay') {
      var T1 = C.pick([0, 27, 77, 127, -73, 47]), T2c = C.pick([127, 227, 327, 27, -23, 177].filter(function (t) { return t !== T1; })), A1 = C.pick([2, 3, 4, 5, 6, 1.5]);
      var A2 = A1 * K(T2c) / K(T1), what = law === 'charles' ? ['volume', 'L', 'V'] : ['pressure', 'atm', 'P'];
      intro = 'A gas has a ' + what[0] + ' of <b>' + A1 + ' ' + what[1] + '</b> at <b>' + T1 + ' °C</b>. It is ' + (T2c > T1 ? 'heated' : 'cooled') + ' to <b>' + T2c + ' °C</b> (' + (law === 'charles' ? 'same pressure' : 'same volume') + '). What is the new ' + what[0] + '?';
      steps.push({ type: 'num', label: 'T₁ in kelvin:', q: 'Gas laws need <b>kelvin</b>. Change ' + T1 + ' °C to K.', unit: 'K', ans: K(T1), hint: 'K = °C + 273.', fb: function (v) { return v === T1 ? 'Add 273.' : ''; }, why: T1 + ' + 273 = <b>' + K(T1) + ' K</b>' });
      steps.push({ type: 'num', label: 'T₂ in kelvin:', q: 'And ' + T2c + ' °C to K.', unit: 'K', ans: K(T2c), hint: 'K = °C + 273.', why: T2c + ' + 273 = <b>' + K(T2c) + ' K</b>' });
      eq = what[2] + '₁/T₁ = ' + what[2] + '₂/T₂'; ans = A2; unit = what[1]; show = what[2] + '₂ = ' + what[2] + '₁ × T₂ ÷ T₁ = ' + A1 + ' × ' + K(T2c) + ' ÷ ' + K(T1);
      pics = pair(cyl(law === 'charles' ? 0.55 : 0.6, T1 < 30 ? 'cold' : 'warm', A1 + ' ' + what[1] + ', ' + T1 + ' °C'), cyl(law === 'charles' ? Math.max(0.3, Math.min(1, 0.55 * K(T2c) / K(T1))) : 0.6, T2c > T1 ? 'hot' : 'cold', '? ' + what[1] + ', ' + T2c + ' °C'));
    } else {
      var p1 = C.pick([1, 2, 1.5]), v1 = C.pick([4, 6, 10]), t1 = C.pick([27, 127]), p2 = C.pick([2, 3, 0.5].filter(function (x) { return x !== p1; })), t2 = C.pick([77, 227, 327].filter(function (x) { return x !== t1; }));
      ans = p1 * v1 * K(t2) / (K(t1) * p2);
      intro = 'A gas: <b>' + p1 + ' atm</b>, <b>' + v1 + ' L</b>, <b>' + t1 + ' °C</b>. It changes to <b>' + p2 + ' atm</b> and <b>' + t2 + ' °C</b>. What is the new volume?';
      steps.push({ type: 'num', label: 'T₁ in kelvin:', q: 'Change ' + t1 + ' °C to K.', unit: 'K', ans: K(t1), hint: 'K = °C + 273.', why: '<b>' + K(t1) + ' K</b>' });
      steps.push({ type: 'num', label: 'T₂ in kelvin:', q: 'Change ' + t2 + ' °C to K.', unit: 'K', ans: K(t2), hint: 'K = °C + 273.', why: '<b>' + K(t2) + ' K</b>' });
      eq = 'P₁V₁/T₁ = P₂V₂/T₂'; unit = 'L'; show = 'V₂ = P₁V₁T₂ ÷ (T₁P₂) = ' + p1 + ' × ' + v1 + ' × ' + K(t2) + ' ÷ (' + K(t1) + ' × ' + p2 + ')';
      pics = pair(cyl(0.6, 'warm', v1 + ' L, ' + p1 + ' atm, ' + t1 + ' °C'), cyl(Math.max(0.3, Math.min(1, 0.6 * ans / v1)), 'hot', '? L, ' + p2 + ' atm, ' + t2 + ' °C'));
    }
    steps.unshift({ type: 'choice', label: 'Which law:', q: 'Which formula fits? (What changes, and what stays the same?)', cols: 2,
      opts: C.opts(eq, ['P₁V₁ = P₂V₂', 'V₁/T₁ = V₂/T₂', 'P₁/T₁ = P₂/T₂', 'P₁V₁/T₁ = P₂V₂/T₂'].filter(function (x) { return x !== eq; }).map(function (x) { return { h: x, fb: 'Use only the letters that change in the problem.' }; })),
      hint: 'P and V change (T same) → P₁V₁ = P₂V₂. V and T → V₁/T₁ = V₂/T₂. P and T → P₁/T₁ = P₂/T₂. All three → combined.', why: '<b>' + eq + '</b>' });
    steps.push({ type: 'num', label: 'Answer:', q: 'Solve for the new value.', unit: unit, ans: ans, tol: Math.max(0.02, ans * 0.015),
      fb: function (v) { return law !== 'boyle' && Math.abs(v - ans) > ans * 0.2 ? 'Did you use kelvin (not °C)?' : ''; }, hint: show + '.', why: show + ' = <b>' + C.fmtNum(Math.round(ans * 100) / 100) + ' ' + unit + '</b>' });
    return { intro: '<p class="given-line">' + intro + '</p><div class="art center">' + pics + '</div>', steps: steps,
      done: '<div class="final">' + C.fmtNum(Math.round(ans * 100) / 100) + ' ' + unit + '</div><p class="labnote">Check: does the answer make sense with the picture? (Hotter → bigger or more pressure. More pressure → smaller.)</p>' };
  }
  /* ---------- ⚡ ideal gas law and STP (Accel) ---------- */
  var R = 0.0821, GASES = [['O2', 'oxygen'], ['N2', 'nitrogen'], ['CO2', 'carbon dioxide'], ['CH4', 'methane'], ['He', 'helium'], ['H2', 'hydrogen'], ['NH3', 'ammonia'], ['Ar', 'argon']];
  function r3(x) { return C.fmtNum(Math.round(x * 1000) / 1000); }
  var REARR = {
    V: ['V = nRT ÷ P', 'V = P ÷ (nRT)', 'V = nRP ÷ T'], P: ['P = nRT ÷ V', 'P = V ÷ (nRT)', 'P = nRV ÷ T'],
    n: ['n = PV ÷ (RT)', 'n = RT ÷ (PV)', 'n = PVRT'], T: ['T = PV ÷ (nR)', 'T = nR ÷ (PV)', 'T = PVnR'] };
  function idealProb(unk) {
    unk = unk || C.pick(['V', 'V', 'P', 'n', 'T']);
    var g = C.pick(GASES), M = C.molarMass(g[0]), useG = unk !== 'n' && Math.random() < 0.4;
    var n = C.pick([0.25, 0.5, 1, 1.5, 2, 3]), Tc = C.pick([0, 25, 27, 37, 100, 127, -23]), T = Tc + 273, P = C.pick([0.5, 1, 1.5, 2, 3]), V = n * R * T / P;
    var gr = useG ? Math.round(n * M * 10) / 10 : 0; if (useG) n = gr / M, V = n * R * T / P;
    if (unk !== 'V') V = Math.round(V * 10) / 10;
    var ans = unk === 'V' ? V : unk === 'P' ? n * R * T / V : unk === 'n' ? P * V / (R * T) : P * V / (n * R), unit = { V: 'L', P: 'atm', n: 'mol', T: 'K' }[unk];
    var giv = [], steps = [];
    if (unk !== 'P') giv.push('<b>' + P + ' atm</b>');
    if (unk !== 'V') giv.push('<b>' + V + ' L</b>');
    if (unk !== 'T') giv.push('<b>' + Tc + ' °C</b>');
    if (unk !== 'n') giv.push(useG ? '<b>' + gr + ' g of ' + C.fmt(g[0]) + '</b>' : '<b>' + n + ' mol of ' + C.fmt(g[0]) + '</b>');
    var whatQ = { V: 'What volume does it take up', P: 'What is the pressure', n: 'How many moles of gas are there', T: 'What is the temperature in kelvin' }[unk];
    if (useG) steps.push({ type: 'num', label: 'Moles:', q: 'PV = nRT needs <b>moles</b>. Change ' + gr + ' g of ' + C.fmt(g[0]) + ' to moles (molar mass ' + M.toFixed(2) + ' g/mol).', unit: 'mol', ans: n, tol: Math.max(0.005, n * 0.015),
      hint: 'Grams → moles: divide by the molar mass. ' + gr + ' ÷ ' + M.toFixed(2) + '.', why: gr + ' ÷ ' + M.toFixed(2) + ' = <b>' + r3(n) + ' mol</b>' });
    if (unk !== 'T') steps.push({ type: 'num', label: 'T in kelvin:', q: 'Gas laws need <b>kelvin</b>. Change ' + Tc + ' °C to K.', unit: 'K', ans: T, hint: 'K = °C + 273.', fb: function (v) { return v === Tc ? 'Add 273.' : ''; }, why: Tc + ' + 273 = <b>' + T + ' K</b>' });
    steps.push({ type: 'choice', label: 'Rearrange:', q: 'PV = nRT. Get <b>' + unk + '</b> by itself. Which is right?', cols: 1,
      opts: C.opts(REARR[unk][0], REARR[unk].slice(1).map(function (h) { return { h: h, fb: 'Divide BOTH sides by everything that is with ' + unk + '.' }; })),
      hint: unk + ' is on the ' + (unk === 'P' || unk === 'V' ? 'left with ' + (unk === 'P' ? 'V' : 'P') : 'right with ' + (unk === 'n' ? 'R and T' : 'n and R')) + '. Divide both sides by ' + (unk === 'P' ? 'V' : unk === 'V' ? 'P' : unk === 'n' ? 'RT' : 'nR') + '.', why: '<b>' + REARR[unk][0] + '</b>' });
    var sub = unk === 'V' ? r3(n) + ' × 0.0821 × ' + T + ' ÷ ' + P : unk === 'P' ? r3(n) + ' × 0.0821 × ' + T + ' ÷ ' + V : unk === 'n' ? P + ' × ' + V + ' ÷ (0.0821 × ' + T + ')' : P + ' × ' + V + ' ÷ (' + r3(n) + ' × 0.0821)';
    steps.push({ type: 'num', label: unk + ':', q: 'Plug in (R = 0.0821 L·atm/mol·K). ' + whatQ + '?', unit: unit, ans: ans, tol: Math.max(0.01, ans * 0.02),
      fb: function (v) { return unk !== 'T' && Math.abs(v - ans * (Tc / T)) < ans * 0.03 ? 'Use kelvin, not °C.' : ''; },
      hint: sub + '.', why: sub + ' = <b>' + r3(ans) + ' ' + unit + '</b>' });
    var cnt = Math.max(4, Math.min(18, Math.round((unk === 'n' ? ans : n) * 6))), temp = (unk === 'T' ? ans : T) > 330 ? 'hot' : (unk === 'T' ? ans : T) < 285 ? 'cold' : 'warm';
    return {
      intro: '<p class="given-line">A sample of ' + g[1] + ' gas: ' + giv.join(', ') + '. ' + whatQ + '?</p><div class="art center">' + cyl(0.75, temp, [unk === 'P' ? '? atm' : P + ' atm', unk === 'V' ? '? L' : V + ' L', unk === 'T' ? '? K' : Tc + ' °C', unk === 'n' ? '? mol' : useG ? gr + ' g' : n + ' mol'].join(' · '), cnt) + '</div>',
      steps: steps,
      done: '<div class="final">' + unk + ' = ' + r3(ans) + ' ' + unit + '</div><p class="labnote">R = 0.0821 L·atm/(mol·K) only works with liters, atm, moles and kelvin.</p>'
    };
  }
  function stpProb(dir) {
    dir = dir || C.pick(['toL', 'toL', 'toMol', 'gToL']);
    var g = C.pick(GASES), M = C.molarMass(g[0]), steps = [], intro, ans, unit, n;
    if (dir === 'toMol') { var L = C.pick([11.2, 44.8, 67.2, 5.6, 33.6, 89.6, 2.24]); n = L / 22.4; ans = n; unit = 'mol'; intro = 'How many <b>moles</b> of ' + g[1] + ' are in <b>' + L + ' L</b> at STP?';
      steps.push({ type: 'num', label: 'Moles:', q: 'At STP, 1 mol of any gas = 22.4 L. ' + L + ' L ÷ 22.4 L/mol = ?', unit: 'mol', ans: n, tol: 0.01, hint: 'Liters → moles: divide by 22.4.', fb: function (v) { return v > L ? 'You multiplied. Liters → moles: divide by 22.4.' : ''; }, why: L + ' ÷ 22.4 = <b>' + r3(n) + ' mol</b>' }); }
    else {
      n = C.pick([0.25, 0.5, 1.5, 2, 3, 0.1, 4]);
      var gr = Math.round(n * M * 10) / 10; if (dir === 'gToL') n = gr / M;
      ans = n * 22.4; unit = 'L';
      intro = 'What volume do <b>' + (dir === 'gToL' ? gr + ' g' : n + ' mol') + '</b> of ' + g[1] + ' (' + C.fmt(g[0]) + ') take up at STP?';
      if (dir === 'gToL') steps.push({ type: 'num', label: 'Moles:', q: 'Change ' + gr + ' g to moles (molar mass ' + M.toFixed(2) + ' g/mol).', unit: 'mol', ans: n, tol: Math.max(0.005, n * 0.015), hint: 'Grams → moles: divide. ' + gr + ' ÷ ' + M.toFixed(2) + '.', why: gr + ' ÷ ' + M.toFixed(2) + ' = <b>' + r3(n) + ' mol</b>' });
      steps.push({ type: 'num', label: 'Liters:', q: 'At STP, 1 mol of any gas = 22.4 L. ' + r3(n) + ' mol × 22.4 L/mol = ?', unit: 'L', ans: ans, tol: Math.max(0.05, ans * 0.015), hint: 'Moles → liters: multiply by 22.4.', fb: function (v) { return v < n ? 'You divided. Moles → liters: multiply by 22.4.' : ''; }, why: r3(n) + ' × 22.4 = <b>' + r3(ans) + ' L</b>' });
    }
    steps.unshift({ type: 'choice', label: 'STP:', q: 'What does <b>STP</b> (standard temperature and pressure) mean?', cols: 1,
      opts: C.opts('0 °C (273 K) and 1 atm', [{ h: '25 °C (room temperature) and 1 atm', fb: 'Room temperature is not standard. STP is the freezing point of water.' }, { h: '0 °C and 0 atm', fb: 'Standard pressure is normal air pressure at sea level: 1 atm.' }, { h: '100 °C and 1 atm', fb: 'That is boiling water. STP uses freezing: 0 °C.' }]),
      hint: 'Standard temperature = the freezing point of water. Standard pressure = air pressure at sea level.', why: 'STP = <b>0 °C (273 K) and 1 atm</b>. There, 1 mol of any gas fills 22.4 L.' });
    var pic = '<div class="valrow">' + cyl(0.5, 'cold', '1 mol = 22.4 L', 6) + cyl(Math.max(0.3, Math.min(1, 0.5 * Math.min(n, 2))), 'cold', (dir === 'toMol' ? '? mol' : '? L') + ' at STP', Math.max(3, Math.min(18, Math.round(n * 6)))) + '</div>';
    return { intro: '<p class="given-line">' + intro + '</p><div class="art center">' + pic + '</div>', steps: steps,
      done: '<div class="final">' + r3(ans) + ' ' + unit + '</div><p class="labnote">Every gas, big or small molecules, fills 22.4 L per mole at STP. Only the number of particles matters.</p>' };
  }
  var MODE_KEY = 'aslcool-chem-gases', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return relProb(REL[0]); }, function () { return graphProb('inverse', 'pressure (y) and volume (x)'); }, function () { return calcProb('boyle'); }, function () { return calcProb('charles'); }, function () { return calcProb('comb'); }];
  C.ACT_GASES = {
    id: 'gases', title: 'Gas Laws', icon: '🎈', unit: [9],
    blurb: 'What gas particles do, direct or inverse, and Boyle, Charles, Gay-Lussac and combined gas law problems.',
    top: '<div class="chips" id="gaMode">' + [['mix', 'Mixed'], ['rel', 'What happens?'], ['graph', 'Graphs'], ['calc', 'Calculations'], ['ideal', '⚡ PV = nRT'], ['stp', '⚡ STP (22.4 L)']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['rel', 'rel', 'graph', 'calc', 'calc', 'calc']) : mode; return m === 'ideal' ? idealProb() : m === 'stp' ? stpProb() : m === 'rel' ? relProb() : m === 'graph' ? graphProb() : calcProb(); },
    accelMake: function () { return Math.random() < 0.6 ? idealProb() : stpProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#gaMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_GASES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: gas laws</summary><ul>' +
      '<li>Gas particles move all the time. Hotter = faster. Pressure comes from particles hitting the walls.</li>' +
      '<li><b>Boyle</b>: P₁V₁ = P₂V₂ (inverse). <b>Charles</b>: V₁/T₁ = V₂/T₂ (direct). <b>Gay-Lussac</b>: P₁/T₁ = P₂/T₂ (direct). <b>Combined</b>: P₁V₁/T₁ = P₂V₂/T₂.</li>' +
      '<li>Always use <b>kelvin</b>: K = °C + 273.</li>' +
      '<li>⚡ <b>Ideal gas law</b>: PV = nRT, R = 0.0821 L·atm/(mol·K). Use L, atm, mol and K.</li>' +
      '<li>⚡ <b>STP</b> = 0 °C (273 K) and 1 atm. 1 mol of any gas = <b>22.4 L</b> at STP.</li>' +
      '<li>Direct: straight line going up. Inverse: curve going down.</li></ul></details>'
  };
})();
