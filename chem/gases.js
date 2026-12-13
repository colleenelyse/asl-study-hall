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
    var cols = Math.ceil(Math.sqrt(n * 1.4)), rows = Math.ceil(n / cols), cw = (x1 - x0 - 24) / cols, rh = (yb - top - 20) / rows, k = 0;
    function rnd() { k++; var v = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }
    for (var i = 0; i < n; i++) {
      var px = x0 + 12 + (i % cols + 0.15 + rnd() * 0.7) * cw, py = top + 10 + (Math.floor(i / cols) + 0.15 + rnd() * 0.7) * rh, a = rnd() * 6.28;
      h += '<g class="gp" data-a="' + a.toFixed(2) + '"><line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + (px + Math.cos(a) * sp).toFixed(1) + '" y2="' + (py + Math.sin(a) * sp).toFixed(1) + '" stroke="' + col + '" stroke-width="2" marker-end="url(#' + id + 'a)"/>' +
        '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5" fill="' + col + '"/></g>';
    }
    return '<figure class="cylfig"><svg class="gasanim" data-b="' + [x0 + 8, x1 - 8, top + 8, yb - 8, sp].join(',') + '" data-col="' + col + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="moving gas particles in a cylinder"><defs><marker id="' + id + 'a" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6z" fill="' + col + '"/></marker></defs>' + h + '</svg><figcaption>' + label + '</figcaption></figure>';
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
  /* the law, acted out on ONE cylinder: the piston slides to the new volume, the particles speed up or slow down and
     change color with the temperature, and a pressure gauge swings to the new pressure. Before, then after. 8 s loop. */
  var chgN = 0;
  function chgPic(o) {
    var W = 300, H = 232, D = 8, a0 = 1.4, a1 = 4.2, x0 = 30, x1 = 150, yb = 196, n = 10, id = 'cg' + (++chgN);
    function k(t) { return (t / D).toFixed(4); }
    function ease(t) { return t <= a0 ? 0 : t >= a1 ? 1 : (1 - Math.cos(Math.PI * (t - a0) / (a1 - a0))) / 2; }
    function lerp(a, b, f) { return a + (b - a) * f; }
    var top1 = yb - 150 * o.v1, top2 = yb - 150 * o.v2;
    function topAt(t) { var f = t > D - 0.4 ? 1 - (t - (D - 0.4)) / 0.4 : ease(t); return lerp(top1, top2, f); }
    var COLS = [[74, 176, 245], [245, 197, 55], [242, 102, 139]];
    function tcol(T) { var f = Math.max(0, Math.min(2, (T - 200) / 175)), i = Math.min(1, Math.floor(f)), r = f - i; return 'rgb(' + COLS[i].map(function (c, j) { return Math.round(lerp(c, COLS[i + 1][j], r)); }).join(',') + ')'; }
    function spd(T) { return 0.05 + 0.13 * Math.sqrt(T / 600); }
    var h = '';
    /* heat or cold under the cylinder */
    if (o.T2 !== o.T1) {
      var hot = o.T2 > o.T1, fx = (x0 + x1) / 2;
      h += '<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(a0 - 0.3) + ';' + k(a0) + ';' + k(D - 0.6) + ';' + k(D - 0.3) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' +
        (hot ? [-24, 0, 24].map(function (dx) { return '<path d="M' + (fx + dx) + ' ' + (yb + 26) + ' q-9 -10 0 -22 q9 12 0 22z" fill="#fb923c"/>'; }).join('') + '<text x="' + (fx + 48) + '" y="' + (yb + 22) + '" font-size="11" font-weight="800" fill="#fb923c" font-family="system-ui,sans-serif">heat</text>'
          : [-24, 0, 24].map(function (dx) { return '<text x="' + (fx + dx) + '" y="' + (yb + 24) + '" text-anchor="middle" font-size="16" fill="#7dd3fc">❄</text>'; }).join('') + '<text x="' + (fx + 48) + '" y="' + (yb + 22) + '" font-size="11" font-weight="800" fill="#7dd3fc" font-family="system-ui,sans-serif">cool</text>') + '</g>';
    }
    /* walls, piston and rod */
    h += '<rect x="' + x0 + '" y="36" width="' + (x1 - x0) + '" height="' + (yb - 36) + '" fill="none" stroke="#5d6390" stroke-width="3" rx="4"/>';
    var ts = [0, a0, a1, D - 0.4, D];
    h += '<g><animateTransform attributeName="transform" type="translate" values="' + ts.map(function (t) { return '0 ' + (topAt(t) - top1).toFixed(1); }).join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.45 0 .55 1;0 0 1 1;.45 0 .55 1"/>' +
      '<rect x="' + (x0 + 2) + '" y="' + (top1 - 10) + '" width="' + (x1 - x0 - 4) + '" height="10" fill="#a4aaca"/><rect x="' + ((x0 + x1) / 2 - 4) + '" y="' + (top1 - 160) + '" width="8" height="150" fill="#a4aaca"/>';
    if (o.v2 < o.v1 && o.T2 === o.T1) h += '<path d="M' + ((x0 + x1) / 2 + 18) + ' ' + (top1 - 34) + ' v18 m-6 -7 l6 7 l6 -7" stroke="#f5c537" stroke-width="2.5" fill="none" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(a0 - 0.2) + ';' + k(a0) + ';' + k(a1) + ';' + k(a1 + 0.2) + ';1" dur="' + D + 's" repeatCount="indefinite"/></path><text x="' + ((x0 + x1) / 2 + 30) + '" y="' + (top1 - 20) + '" font-size="11" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + k(a0 - 0.2) + ';' + k(a0) + ';' + k(a1) + ';' + k(a1 + 0.2) + ';1" dur="' + D + 's" repeatCount="indefinite"/>push</text>';
    h += '</g>';
    h += '<rect x="0" y="0" width="' + W + '" height="' + 34 + '" fill="#14162b"/>';
    /* particles: a bouncing walk inside the moving walls, faster when hotter */
    var seed = 7 + Math.round(o.v1 * 100 + o.T1);
    function rnd() { seed++; var v = Math.sin(seed * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }
    var N = 64, dt = D / N, cols = [], times = [];
    for (var j = 0; j <= N; j++) { var tt = j * dt; times.push(tt); var Tn = lerp(o.T1, o.T2, tt > D - 0.4 ? 1 - (tt - (D - 0.4)) / 0.4 : ease(tt)); cols.push(tcol(Tn)); }
    for (var p = 0; p < n; p++) {
      var u = 0.1 + rnd() * 0.8, w = 0.1 + rnd() * 0.8, ang = rnd() * 6.28, xs = [], ys = [];
      for (j = 0; j <= N; j++) {
        var t = times[j], Tn2 = lerp(o.T1, o.T2, t > D - 0.4 ? 1 - (t - (D - 0.4)) / 0.4 : ease(t)), s = spd(Tn2) * dt * 3.2, top = topAt(t);
        if (j) { u += Math.cos(ang) * s; w += Math.sin(ang) * s * 1.2; if (u < 0.05 || u > 0.95) { ang = Math.PI - ang; u = Math.max(0.05, Math.min(0.95, u)); } if (w < 0.05 || w > 0.95) { ang = -ang; w = Math.max(0.05, Math.min(0.95, w)); } ang += (rnd() - 0.5) * 0.5; }
        xs.push(x0 + 8 + u * (x1 - x0 - 16)); ys.push(top + 8 + w * (yb - top - 16));
      }
      xs[N] = xs[0]; ys[N] = ys[0];
      h += '<circle r="5.5" cx="' + xs[0].toFixed(1) + '" cy="' + ys[0].toFixed(1) + '" fill="' + cols[0] + '"><animate attributeName="cx" values="' + xs.map(function (v) { return v.toFixed(1); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/><animate attributeName="cy" values="' + ys.map(function (v) { return v.toFixed(1); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
        (o.T2 !== o.T1 ? '<animate attributeName="fill" values="' + cols.join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' : '') + '</circle>';
    }
    /* pressure gauge */
    var gx = 228, gy = 96, gr = 40, pm = Math.max(o.P1, o.P2) * 1.25, ag = function (P) { return -120 + 240 * P / pm; };
    h += '<circle cx="' + gx + '" cy="' + gy + '" r="' + gr + '" fill="#1e2142" stroke="#a4aaca" stroke-width="2.5"/>';
    for (var q = 0; q <= 8; q++) { var aa = (-120 + q * 30 - 90) * Math.PI / 180; h += '<line x1="' + (gx + Math.cos(aa) * (gr - 7)).toFixed(1) + '" y1="' + (gy + Math.sin(aa) * (gr - 7)).toFixed(1) + '" x2="' + (gx + Math.cos(aa) * (gr - 2)).toFixed(1) + '" y2="' + (gy + Math.sin(aa) * (gr - 2)).toFixed(1) + '" stroke="#a4aaca" stroke-width="1.5"/>'; }
    h += '<line x1="' + gx + '" y1="' + gy + '" x2="' + gx + '" y2="' + (gy - gr + 9) + '" stroke="#f2668b" stroke-width="3" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="' + ts.map(function (t) { return lerp(ag(o.P1), ag(o.P2), t > D - 0.4 ? 1 - (t - (D - 0.4)) / 0.4 : ease(t)).toFixed(1) + ' ' + gx + ' ' + gy; }).join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.45 0 .55 1;0 0 1 1;.45 0 .55 1"/></line><circle cx="' + gx + '" cy="' + gy + '" r="4" fill="#f2668b"/>' +
      '<text x="' + gx + '" y="' + (gy + gr + 16) + '" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">pressure</text>';
    /* before / after readouts */
    [[o.s1, 0, a0 + 0.2, '#a4aaca', 'Before'], [o.s2, a1, D - 0.4, '#f5c537', 'After']].forEach(function (c, i) {
      var on = i ? [0, 0, 1, 1, 0, 0] : [1, 1, 0, 0, 1], tk = i ? [0, c[1], c[1] + 0.2, c[2], c[2] + 0.05, D] : [0, c[2] - 0.2, c[2], D - 0.05, D];
      h += '<g opacity="' + on[0] + '"><animate attributeName="opacity" values="' + on.join(';') + '" keyTimes="' + tk.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<text x="' + gx + '" y="' + (gy + gr + 40) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + c[3] + '" font-family="system-ui,sans-serif">' + c[4] + '</text>' +
        c[0].map(function (line, li) { return '<text x="' + gx + '" y="' + (gy + gr + 57 + li * 16) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + line + '</text>'; }).join('') + '</g>';
    });
    h += '<text x="' + W / 2 + '" y="20" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">' + o.cap + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="' + o.cap + '">' + h + '</svg></div>';
  }
  function f2(x) { return C.fmtNum(Math.round(x * 100) / 100); }
  function cl(v) { return Math.max(0.3, Math.min(1, v)); }
  function calcProb(law) {
    law = law || C.pick(['boyle', 'charles', 'gay', 'comb']);
    var steps = [], intro, ans, unit, pics, eq, show, chg = '';
    if (law === 'boyle') {
      var P1 = C.pick([1, 1.5, 2, 3, 4]), V1 = C.pick([2, 4, 5, 6, 10, 12]), f = C.pick([2, 3, 4, 0.5]), V2 = V1 / f, P2 = P1 * f;
      intro = 'A gas takes up <b>' + V1 + ' L</b> at <b>' + P1 + ' atm</b>. The pressure changes to <b>' + C.fmtNum(P2) + ' atm</b> (same temperature). What is the new volume?';
      eq = 'P₁V₁ = P₂V₂'; ans = V2; unit = 'L'; show = 'V₂ = P₁V₁ ÷ P₂ = ' + P1 + ' × ' + V1 + ' ÷ ' + C.fmtNum(P2);
      pics = pair(cyl(0.7, 'warm', V1 + ' L, ' + P1 + ' atm'), cyl(Math.max(0.3, Math.min(1, 0.7 / f)), 'warm', '? L, ' + C.fmtNum(P2) + ' atm'));
      chg = chgPic({ v1: 0.7, v2: cl(0.7 / f), P1: P1, P2: P2, T1: 300, T2: 300, s1: [V1 + ' L', P1 + ' atm'], s2: [f2(V2) + ' L', f2(P2) + ' atm'], cap: 'Boyle’s law: ' + (f > 1 ? 'less room → more pressure' : 'more room → less pressure') });
    } else if (law === 'charles' || law === 'gay') {
      var T1 = C.pick([0, 27, 77, 127, -73, 47]), T2c = C.pick([127, 227, 327, 27, -23, 177].filter(function (t) { return t !== T1; })), A1 = C.pick([2, 3, 4, 5, 6, 1.5]);
      var A2 = A1 * K(T2c) / K(T1), what = law === 'charles' ? ['volume', 'L', 'V'] : ['pressure', 'atm', 'P'];
      intro = 'A gas has a ' + what[0] + ' of <b>' + A1 + ' ' + what[1] + '</b> at <b>' + T1 + ' °C</b>. It is ' + (T2c > T1 ? 'heated' : 'cooled') + ' to <b>' + T2c + ' °C</b> (' + (law === 'charles' ? 'same pressure' : 'same volume') + '). What is the new ' + what[0] + '?';
      steps.push({ type: 'num', label: 'T₁ in kelvin:', q: 'Gas laws need <b>kelvin</b>. Change ' + T1 + ' °C to K.', unit: 'K', ans: K(T1), hint: 'K = °C + 273.', fb: function (v) { return v === T1 ? 'Add 273.' : ''; }, why: T1 + ' + 273 = <b>' + K(T1) + ' K</b>' });
      steps.push({ type: 'num', label: 'T₂ in kelvin:', q: 'And ' + T2c + ' °C to K.', unit: 'K', ans: K(T2c), hint: 'K = °C + 273.', why: T2c + ' + 273 = <b>' + K(T2c) + ' K</b>' });
      eq = what[2] + '₁/T₁ = ' + what[2] + '₂/T₂'; ans = A2; unit = what[1]; show = what[2] + '₂ = ' + what[2] + '₁ × T₂ ÷ T₁ = ' + A1 + ' × ' + K(T2c) + ' ÷ ' + K(T1);
      pics = pair(cyl(law === 'charles' ? 0.55 : 0.6, T1 < 30 ? 'cold' : 'warm', A1 + ' ' + what[1] + ', ' + T1 + ' °C'), cyl(law === 'charles' ? Math.max(0.3, Math.min(1, 0.55 * K(T2c) / K(T1))) : 0.6, T2c > T1 ? 'hot' : 'cold', '? ' + what[1] + ', ' + T2c + ' °C'));
      chg = chgPic({ v1: law === 'charles' ? 0.55 : 0.6, v2: law === 'charles' ? cl(0.55 * K(T2c) / K(T1)) : 0.6, P1: law === 'gay' ? A1 : 1, P2: law === 'gay' ? A2 : 1, T1: K(T1), T2: K(T2c), s1: [A1 + ' ' + what[1], T1 + ' °C = ' + K(T1) + ' K'], s2: [f2(A2) + ' ' + what[1], T2c + ' °C = ' + K(T2c) + ' K'], cap: (law === 'charles' ? 'Charles’s law: ' : 'Gay-Lussac’s law: ') + (T2c > T1 ? 'hotter → ' : 'colder → ') + (law === 'charles' ? (T2c > T1 ? 'bigger' : 'smaller') : (T2c > T1 ? 'more pressure' : 'less pressure')) });
    } else {
      var p1 = C.pick([1, 2, 1.5]), v1 = C.pick([4, 6, 10]), t1 = C.pick([27, 127]), p2 = C.pick([2, 3, 0.5].filter(function (x) { return x !== p1; })), t2 = C.pick([77, 227, 327].filter(function (x) { return x !== t1; }));
      ans = p1 * v1 * K(t2) / (K(t1) * p2);
      intro = 'A gas: <b>' + p1 + ' atm</b>, <b>' + v1 + ' L</b>, <b>' + t1 + ' °C</b>. It changes to <b>' + p2 + ' atm</b> and <b>' + t2 + ' °C</b>. What is the new volume?';
      steps.push({ type: 'num', label: 'T₁ in kelvin:', q: 'Change ' + t1 + ' °C to K.', unit: 'K', ans: K(t1), hint: 'K = °C + 273.', why: '<b>' + K(t1) + ' K</b>' });
      steps.push({ type: 'num', label: 'T₂ in kelvin:', q: 'Change ' + t2 + ' °C to K.', unit: 'K', ans: K(t2), hint: 'K = °C + 273.', why: '<b>' + K(t2) + ' K</b>' });
      eq = 'P₁V₁/T₁ = P₂V₂/T₂'; unit = 'L'; show = 'V₂ = P₁V₁T₂ ÷ (T₁P₂) = ' + p1 + ' × ' + v1 + ' × ' + K(t2) + ' ÷ (' + K(t1) + ' × ' + p2 + ')';
      pics = pair(cyl(0.6, 'warm', v1 + ' L, ' + p1 + ' atm, ' + t1 + ' °C'), cyl(Math.max(0.3, Math.min(1, 0.6 * ans / v1)), 'hot', '? L, ' + p2 + ' atm, ' + t2 + ' °C'));
      chg = chgPic({ v1: 0.6, v2: cl(0.6 * ans / v1), P1: p1, P2: p2, T1: K(t1), T2: K(t2), s1: [v1 + ' L, ' + p1 + ' atm', t1 + ' °C = ' + K(t1) + ' K'], s2: [f2(ans) + ' L, ' + p2 + ' atm', t2 + ' °C = ' + K(t2) + ' K'], cap: 'Combined gas law: P, V and T all change' });
    }
    steps.unshift({ type: 'choice', label: 'Which law:', q: 'Which formula fits? (What changes, and what stays the same?)', cols: 2,
      opts: C.opts(eq, ['P₁V₁ = P₂V₂', 'V₁/T₁ = V₂/T₂', 'P₁/T₁ = P₂/T₂', 'P₁V₁/T₁ = P₂V₂/T₂'].filter(function (x) { return x !== eq; }).map(function (x) { return { h: x, fb: 'Use only the letters that change in the problem.' }; })),
      hint: 'P and V change (T same) → P₁V₁ = P₂V₂. V and T → V₁/T₁ = V₂/T₂. P and T → P₁/T₁ = P₂/T₂. All three → combined.', why: '<b>' + eq + '</b>' });
    steps.push({ type: 'num', label: 'Answer:', q: 'Solve for the new value.', unit: unit, ans: ans, tol: Math.max(0.02, ans * 0.015),
      fb: function (v) { return law !== 'boyle' && Math.abs(v - ans) > ans * 0.2 ? 'Did you use kelvin (not °C)?' : ''; }, hint: show + '.', why: show + ' = <b>' + C.fmtNum(Math.round(ans * 100) / 100) + ' ' + unit + '</b>' });
    return { _walk: law, intro: '<p class="given-line">' + intro + '</p><div class="art center">' + pics + '</div>', steps: steps,
      done: '<div class="final">' + C.fmtNum(Math.round(ans * 100) / 100) + ' ' + unit + '</div><p class="labnote">Check: does the answer make sense with the picture? (Hotter → bigger or more pressure. More pressure → smaller.)</p>' + chg };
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
  /* STP, acted out: three balloons hold 1 mol each of a tiny gas, the question's gas and a big one; they blow up to
     exactly the same size (22.4 L), because only the number of particles matters. Then the question's amount fills
     22.4 L boxes one by one (a part box for the leftover) and the total appears. 9 s loop. */
  function stpPic(f, n) {
    var W = 320, H = 262, D = 9, h = '';
    function kt(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function win(a1, b1) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a1, a1 + 0.25, b1 - 0.25, b1, D]); }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    function atoms(fm) { var q = C.parseFormula(fm), a = []; q.order.forEach(function (e) { for (var i = 0; i < q.atoms[e]; i++) a.push(e); }); return a; }
    function mol(x, y, fm) {
      var a = atoms(fm), r = a.length === 1 ? 2.6 : 3.4, s = '';
      a.forEach(function (e, i) { var ang = i * 2 * Math.PI / a.length, d = a.length === 1 ? 0 : i === 0 && a.length > 2 ? 0 : r * 1.3; if (a.length > 2 && i > 0) ang = (i - 1) * 2 * Math.PI / (a.length - 1); s += '<circle cx="' + (x + d * Math.cos(ang)).toFixed(1) + '" cy="' + (y + d * Math.sin(ang)).toFixed(1) + '" r="' + r + '" fill="' + C.col(e) + '" stroke="#0007" stroke-width=".6"/>'; });
      return s;
    }
    var list = ['He', f, 'CO2'].filter(function (x, i, A) { return A.indexOf(x) === i; });
    ['N2', 'CH4'].forEach(function (x) { if (list.length < 3 && list.indexOf(x) < 0) list.splice(1, 0, x); });
    h += '<text x="' + W / 2 + '" y="18" font-size="12.5" fill="#eef0fa"' + T + '>1 mol of ANY gas at STP fills 22.4 L</text>';
    var spots = [[-13, -14], [11, -16], [-3, 2], [15, 2], [-14, 16], [6, 18]];
    list.forEach(function (g, i) {
      var cx = 62 + i * 98, cy = 74;
      h += '<path d="M' + cx + ' ' + (cy + 34) + ' q-3 4 0 8" fill="none" stroke="#a4aaca" stroke-width="1.5"/>' +
        '<g transform="translate(' + cx + ' ' + cy + ')"><g><animateTransform attributeName="transform" type="scale" values="0.3;0.3;1;1;0.3" keyTimes="' + [0, 0.3, 2.2, D - 0.3, D].map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<ellipse rx="30" ry="33" fill="' + C.col(atoms(g)[0]) + '" fill-opacity=".16" stroke="' + C.col(atoms(g)[0]) + '" stroke-width="2.5"/>' +
        spots.map(function (p) { return mol(p[0], p[1], g); }).join('') + '</g></g>' ;
      h += '<text x="' + cx + '" y="' + (cy + 54) + '" font-size="11.5" fill="#a4aaca"' + T + '>1 mol ' + g.replace(/\d+/g, function (d) { return d.split('').map(function (c) { return '₀₁₂₃₄₅₆₇₈₉'[c]; }).join(''); }) + '</text>' +
        '<text x="' + cx + '" y="' + (cy + 70) + '" font-size="12.5" fill="#f5c537"' + T + ' opacity="0">' + win(2.3, D - 0.3) + '= 22.4 L</text>';
    });
    /* the question's amount: 22.4 L boxes */
    var nb = Math.max(1, Math.ceil(n - 0.03)), bw = 52, gap = 12, x0 = W / 2 - (nb * bw + (nb - 1) * gap) / 2, by = 176, bh = 46, t0 = 3.4, step = Math.min(0.9, 3.2 / nb), col = C.col(atoms(f)[0]);
    var sf = function (x) { return C.fmtNum(Math.round(x * 1000) / 1000); };
    h += '<text x="' + W / 2 + '" y="' + (by - 12) + '" font-size="12" fill="#eef0fa"' + T + ' opacity="0">' + win(t0 - 0.3, D - 0.3) + 'Your gas: ' + sf(n) + ' mol, so ' + sf(n) + ' × 22.4 L</text>';
    for (var i = 0; i < nb; i++) {
      var fr0 = i === nb - 1 ? n - i : 1, fr = Math.min(1, fr0), x = x0 + i * (bw + gap), a = t0 + i * step, b = a + step * 0.9, fh = bh * fr;
      h += '<g opacity="0">' + win(t0 - 0.3, D - 0.3) + '<rect x="' + x + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4" fill="none" stroke="#5d6390" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<rect x="' + (x + 2) + '" width="' + (bw - 4) + '" fill="' + col + '" fill-opacity=".55" y="' + (by + bh) + '" height="0">' + an('y', [by + bh, by + bh, by + bh - fh + 2, by + bh - fh + 2], [0, a, b, D]) + an('height', [0, 0, Math.max(0, fh - 4), Math.max(0, fh - 4)], [0, a, b, D]) + '</rect>' +
        '<text x="' + (x + bw / 2) + '" y="' + (by + bh + 15) + '" font-size="11" fill="#a4aaca"' + T + ' opacity="0">' + win(b, D - 0.3) + C.fmtNum(Math.round(fr0 * 224) / 10) + ' L</text></g>';
    }
    h += '<text x="' + W / 2 + '" y="' + (H - 6) + '" font-size="13.5" fill="#f5c537"' + T + ' opacity="0">' + win(t0 + nb * step + 0.2, D - 0.3) + 'Total: ' + sf(n * 22.4) + ' L</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Every gas fills 22.4 L per mole at STP">' + h + '</svg></div>';
  }
  function stpProb(dir) {
    dir = dir || C.pick(['toL', 'toL', 'toMol', 'gToL']);
    var g = C.pick(GASES), M = C.molarMass(g[0]), steps = [], intro, ans, unit, n;
    if (dir === 'toMol') { var L = C.pick([11.2, 44.8, 67.2, 5.6, 33.6, 89.6, 2.24]); n = L / 22.4; ans = n; unit = 'mol'; intro = 'How many <b>moles</b> of ' + g[1] + ' are in <b>' + L + ' L</b> at STP?';
      steps.push({ type: 'num', label: 'Moles:', q: 'At STP, 1 mol of any gas = 22.4 L. ' + L + ' L ÷ 22.4 L/mol = ?', unit: 'mol', ans: n, tol: 0.01, hint: 'Liters → moles: divide by 22.4.', fb: function (v) { return v > L ? 'You multiplied. Liters → moles: divide by 22.4.' + (window.Chem.umix ? window.Chem.umix({ n: L, u: 'L', top: [22.4, 'L'], bot: [1, 'mol'], want: 'mol', flip: true }) : '') : ''; }, why: L + ' ÷ 22.4 = <b>' + r3(n) + ' mol</b>' }); }
    else {
      n = C.pick([0.25, 0.5, 1.5, 2, 3, 0.1, 4]);
      var gr = Math.round(n * M * 10) / 10; if (dir === 'gToL') n = gr / M;
      ans = n * 22.4; unit = 'L';
      intro = 'What volume do <b>' + (dir === 'gToL' ? gr + ' g' : n + ' mol') + '</b> of ' + g[1] + ' (' + C.fmt(g[0]) + ') take up at STP?';
      if (dir === 'gToL') steps.push({ type: 'num', label: 'Moles:', q: 'Change ' + gr + ' g to moles (molar mass ' + M.toFixed(2) + ' g/mol).', unit: 'mol', ans: n, tol: Math.max(0.005, n * 0.015), hint: 'Grams → moles: divide. ' + gr + ' ÷ ' + M.toFixed(2) + '.', why: gr + ' ÷ ' + M.toFixed(2) + ' = <b>' + r3(n) + ' mol</b>' });
      steps.push({ type: 'num', label: 'Liters:', q: 'At STP, 1 mol of any gas = 22.4 L. ' + r3(n) + ' mol × 22.4 L/mol = ?', unit: 'L', ans: ans, tol: Math.max(0.05, ans * 0.015), hint: 'Moles → liters: multiply by 22.4.', fb: function (v) { return v < n ? 'You divided. Moles → liters: multiply by 22.4.' + (window.Chem.umix ? window.Chem.umix({ n: r3(n), u: 'mol', top: [1, 'mol'], bot: [22.4, 'L'], want: 'L', flip: true }) : '') : ''; }, why: r3(n) + ' × 22.4 = <b>' + r3(ans) + ' L</b>' });
    }
    steps.unshift({ type: 'choice', label: 'STP:', q: 'What does <b>STP</b> (standard temperature and pressure) mean?', cols: 1,
      opts: C.opts('0 °C (273 K) and 1 atm', [{ h: '25 °C (room temperature) and 1 atm', fb: 'Room temperature is not standard. STP is the freezing point of water.' }, { h: '0 °C and 0 atm', fb: 'Standard pressure is normal air pressure at sea level: 1 atm.' }, { h: '100 °C and 1 atm', fb: 'That is boiling water. STP uses freezing: 0 °C.' }]),
      hint: 'Standard temperature = the freezing point of water. Standard pressure = air pressure at sea level.', why: 'STP = <b>0 °C (273 K) and 1 atm</b>. There, 1 mol of any gas fills 22.4 L.' });
    var pic = '<div class="valrow">' + cyl(0.5, 'cold', '1 mol = 22.4 L', 6) + cyl(Math.max(0.3, Math.min(1, 0.5 * Math.min(n, 2))), 'cold', (dir === 'toMol' ? '? mol' : '? L') + ' at STP', Math.max(3, Math.min(18, Math.round(n * 6)))) + '</div>';
    return { intro: '<p class="given-line">' + intro + '</p><div class="art center">' + pic + '</div>', steps: steps,
      done: '<div class="final">' + r3(ans) + ' ' + unit + '</div><p class="labnote">Every gas, big or small molecules, fills 22.4 L per mole at STP. Only the number of particles matters.</p>' + stpPic(g[0], n) };
  }
  /* ---------- gas particles (kinetic molecular theory) ---------- */
  var KMT = [
    ['Gas particles are ALWAYS…', 'Moving (constant, random motion)', ['Standing still until they are heated', 'Moving only upward'], 'Gas particles never stop moving. They zoom in straight lines until they hit something.'],
    ['Gas particles are very…', 'Far apart, with very little attraction to each other', ['Close together and stuck to each other', 'Packed in a neat pattern'], 'Most of a gas is empty space. The particles barely pull on each other.'],
    ['Gases can be compressed (squished into a smaller space) because…', 'There is lots of empty space between the particles', ['The particles shrink when you squeeze them', 'Some particles disappear'], 'Pushing makes the particles closer together. The particles themselves don’t change size.'],
    ['You add 10 gas particles to an empty container. They…', 'Spread out to fill the whole container', ['Sink to the bottom', 'Stay together in a clump'], 'A gas takes the shape and volume of its container. Its volume = the space of the container.'],
    ['Raising the temperature makes gas particles…', 'Move faster', ['Move slower', 'Get bigger'], 'Temperature measures the particles’ average kinetic energy (their average speed). Hotter = faster on average.'],
    ['Lowering the temperature makes gas particles…', 'Move slower', ['Move faster', 'Get smaller'], 'Colder = slower particles.'],
    ['When gas particles move faster, they hit the walls…', 'Harder and more often', ['Softer and less often', 'Exactly the same'], 'Faster particles hit with more force, and they reach the walls more often.'],
    ['More collisions with the walls of the container means…', 'Higher pressure', ['Lower pressure', 'A lower temperature'], 'Pressure is the push of particles hitting the walls. More hits = more pressure.'],
    ['What is gas pressure?', 'Gas particles hitting the walls of the container', ['How heavy the gas is', 'How fast the container moves'], 'Every hit on the wall is a tiny push. All those pushes together = pressure.'],
    ['You blow more air into a sealed bag (same size, same temperature). The pressure…', 'Goes up (more particles = more hits)', ['Goes down', 'Stays the same'], 'More particles hit the walls more often: pressure goes up. Number of particles and pressure are <b>directly</b> related.'],
    ['Some air leaks out of a sealed ball. The pressure inside…', 'Goes down (fewer particles = fewer hits)', ['Goes up', 'Stays the same'], 'Fewer particles, fewer hits on the walls: <b>less pressure</b>. Particles and pressure are directly related.']
  ];
  var UNITS = [['Pressure', ['atm', 'kPa', 'mmHg']], ['Volume', ['L', 'mL']], ['Temperature', ['K', '°C']], ['Number of particles', ['mol']]];
  function kmtProb() {
    var r = Math.random();
    if (r < 0.45) {
      var x = C.pick(KMT);
      return { intro: '<p class="given-line">' + x[0].replace(/…$/, '…?') + '</p><div class="art center">' + cyl(0.85, 'warm', 'gas particles', 9) + '</div>',
        steps: [{ type: 'choice', label: 'Gas particles:', q: x[0], cols: 1, opts: C.opts(x[1], x[2].map(function (h) { return { h: h, fb: 'Picture the particles: always moving, far apart, hitting the walls.' }; })),
          hint: 'Gas particles: always moving, far apart (lots of empty space), barely attracted. Hotter = faster. Hits on the walls = pressure.', why: x[3] }],
        done: '<div class="final">' + x[1] + '</div>' };
    }
    if (r < 0.8) {
      var k = C.pick(['n', 'v', 't']), hiB = Math.random() < 0.5, A, B, why;
      if (k === 'n') { A = cyl(0.7, 'warm', 'A', hiB ? 5 : 14); B = cyl(0.7, 'warm', 'B', hiB ? 14 : 5); why = 'Same size and temperature, but <b>more particles</b> means more hits on the walls.'; }
      else if (k === 'v') { A = cyl(hiB ? 0.95 : 0.4, 'warm', 'A', 9); B = cyl(hiB ? 0.4 : 0.95, 'warm', 'B', 9); why = 'Same particles in a <b>smaller space</b>: they reach the walls more often (Boyle’s law).'; }
      else { A = cyl(0.7, hiB ? 'cold' : 'hot', 'A', 9); B = cyl(0.7, hiB ? 'hot' : 'cold', 'B', 9); why = 'The <b>hotter</b> particles (longer arrows) move faster and hit harder and more often (Gay-Lussac’s law).'; }
      var right = hiB ? 'B' : 'A', REASON = { n: 'It has more particles', v: 'Its particles have less room', t: 'Its particles move faster' };
      return { intro: '<p class="given-line">Which container has the <b>higher pressure</b>?</p><div class="art center"><div class="valrow">' + A + B + '</div></div>',
        steps: [
          { type: 'choice', label: 'What is different:', q: 'Look closely. What is different between A and B?', cols: 1,
            opts: C.opts({ n: 'The number of particles', v: 'The volume (size of the space)', t: 'The temperature (speed of the particles)' }[k], Object.keys(REASON).filter(function (q) { return q !== k; }).map(function (q) { return { h: { n: 'The number of particles', v: 'The volume (size of the space)', t: 'The temperature (speed of the particles)' }[q], fb: 'Count the particles, compare the piston height, and compare the arrow lengths (speed).' }; })),
            hint: 'Count the particles. Check where the piston is. Longer arrows = faster = hotter.', why: { n: 'The <b>number of particles</b> is different.', v: 'The <b>volume</b> is different.', t: 'The <b>temperature</b> is different (look at the arrow lengths).' }[k] },
          { type: 'choice', label: 'Higher pressure:', q: 'So which one has the <b>higher pressure</b>?', cols: 2, opts: C.opts(right, [{ h: right === 'A' ? 'B' : 'A', fb: 'Which one has more hits on the walls?' }]),
            hint: 'Higher pressure = more hits on the walls. More particles, less room, or faster particles all mean more hits.', why: '<b>' + right + '</b>. ' + why }],
        done: '<div class="final">' + right + ': ' + REASON[k].toLowerCase() + '</div>' };
    }
    var v = C.pick(UNITS), u = C.pick(v[1]);
    return { intro: '<p class="given-line">A gas problem gives a value in <b>' + u + '</b>. Which variable is that?</p>',
      steps: [{ type: 'choice', label: 'Variable:', q: 'Which variable is measured in <b>' + u + '</b>?', cols: 2, opts: C.opts(v[0], UNITS.filter(function (x) { return x !== v; }).map(function (x) { return { h: x[0], fb: x[0] + ' is measured in ' + x[1].join(', ') + '.' }; })),
        hint: 'Pressure: atm, kPa, mmHg. Volume: L, mL. Temperature: K, °C. Number of particles: mol.', why: '<b>' + u + '</b> measures <b>' + v[0].toLowerCase() + '</b>. ' + v[0] + ' units: ' + v[1].join(', ') + '.' }],
      done: '<div class="final">' + u + ' → ' + v[0] + '</div>' };
  }
  /* ---------- data tables ---------- */
  function dataProb(law) {
    law = law || C.pick(['boyle', 'charles', 'gay']);
    var rows, h1, h2, kind, k, xs, miss, ans, rule, fmt = function (v) { return C.fmtNum(Math.round(v * 100) / 100); };
    if (law === 'boyle') { k = C.pick([6, 12, 24, 18]); xs = C.shuffle([1, 2, 3, 4, 6]).slice(0, 4).sort(function (a, b) { return a - b; }); rows = xs.map(function (p) { return [p, k / p]; }); h1 = 'Pressure (atm)'; h2 = 'Volume (L)'; kind = 'inverse'; rule = 'P × V'; }
    else { k = law === 'charles' ? C.pick([0.01, 0.02]) : C.pick([0.004, 0.005]); xs = C.shuffle([200, 250, 300, 400, 500, 600]).slice(0, 4).sort(function (a, b) { return a - b; }); rows = xs.map(function (t) { return [t, t * k]; }); h1 = 'Temperature (K)'; h2 = law === 'charles' ? 'Volume (L)' : 'Pressure (atm)'; kind = 'direct'; rule = (law === 'charles' ? 'V' : 'P') + ' ÷ T'; }
    miss = 3; ans = rows[miss][1];
    var tbl = '<table class="avgtbl"><tr><th>' + h1 + '</th><th>' + h2 + '</th></tr>' + rows.map(function (r, i) { return '<tr><td>' + fmt(r[0]) + '</td><td>' + (i === miss ? '<b style="color:#f5c537">?</b>' : fmt(r[1])) + '</td></tr>'; }).join('') + '</table>';
    var kTxt = kind === 'inverse' ? fmt(rows[0][0]) + ' × ' + fmt(rows[0][1]) + ' = ' + fmt(k) : fmt(rows[0][1]) + ' ÷ ' + rows[0][0] + ' = ' + k;
    return {
      intro: '<p class="given-line">A class measured a gas. Use the data.</p>' + tbl,
      steps: [
        { type: 'choice', label: 'Relationship:', q: 'As ' + h1.split(' ')[0].toLowerCase() + ' goes up, ' + h2.split(' ')[0].toLowerCase() + '…', cols: 1,
          opts: C.opts(kind === 'direct' ? 'Goes up too: a direct relationship' : 'Goes down: an inverse relationship', [{ h: kind === 'direct' ? 'Goes down: an inverse relationship' : 'Goes up too: a direct relationship', fb: 'Read down the table. Does the second column get bigger or smaller?' }]),
          hint: 'Read down both columns. Both get bigger = direct. One bigger, one smaller = inverse.', why: kind === 'direct' ? 'Both go up together: <b>direct</b>.' : 'One goes up, the other goes down: <b>inverse</b>.' },
        { type: 'num', label: 'The pattern:', q: (kind === 'inverse' ? 'For an inverse relationship, <b>' + rule + '</b> stays the same. ' : 'For a direct relationship, <b>' + rule + '</b> stays the same. ') + 'Use the first row: what is ' + rule + '?', ans: k, tol: k * 0.01,
          hint: 'First row: ' + (kind === 'inverse' ? fmt(rows[0][0]) + ' × ' + fmt(rows[0][1]) : fmt(rows[0][1]) + ' ÷ ' + rows[0][0]) + '.', why: kTxt + '. Check another row: it gives the same number.' },
        { type: 'num', label: 'Missing value:', q: 'Now find the <b>?</b> when ' + h1.split(' (')[0].toLowerCase() + ' = ' + fmt(rows[miss][0]) + '.', unit: h2.match(/\((.*)\)/)[1], ans: ans, tol: Math.max(0.01, ans * 0.015),
          hint: kind === 'inverse' ? fmt(k) + ' ÷ ' + fmt(rows[miss][0]) + ' (the product stays ' + fmt(k) + ').' : k + ' × ' + rows[miss][0] + ' (the ratio stays ' + k + ').',
          why: (kind === 'inverse' ? fmt(k) + ' ÷ ' + fmt(rows[miss][0]) : k + ' × ' + rows[miss][0]) + ' = <b>' + fmt(ans) + '</b>' }],
      done: '<div class="art center">' + graphOf(kind) + '</div><div class="final">' + (kind === 'direct' ? 'Direct' : 'Inverse') + ': ? = ' + fmt(ans) + '</div>'
    };
  }
  /* ---------- solve for a different unknown ---------- */
  function calc2Prob(which) {
    which = which || C.pick(['boyleP', 'charlesT', 'gayT']);
    var intro, steps = [], ans, unit, show, eq, pics, chg = '';
    if (which === 'boyleP') {
      var V1 = C.pick([25, 40, 73, 12, 60]), P1 = C.pick([1, 1.3, 1.5, 2]), V2 = C.pick([10, 15, 20, 30, 43, 50].filter(function (v) { return v !== V1; }));
      ans = P1 * V1 / V2; unit = 'atm'; eq = 'P₁V₁ = P₂V₂'; show = 'P₂ = P₁V₁ ÷ V₂ = ' + P1 + ' × ' + V1 + ' ÷ ' + V2;
      intro = 'A balloon holds <b>' + V1 + ' L</b> of air at <b>' + P1 + ' atm</b>. What pressure is needed to change the volume to <b>' + V2 + ' L</b>? (Same temperature.)';
      pics = pair(cyl(Math.min(1, 0.6 * V1 / Math.max(V1, V2) + 0.3), 'warm', V1 + ' L, ' + P1 + ' atm'), cyl(Math.min(1, 0.6 * V2 / Math.max(V1, V2) + 0.3), 'warm', V2 + ' L, ? atm'));
      chg = chgPic({ v1: Math.min(1, 0.6 * V1 / Math.max(V1, V2) + 0.3), v2: Math.min(1, 0.6 * V2 / Math.max(V1, V2) + 0.3), P1: P1, P2: ans, T1: 300, T2: 300, s1: [V1 + ' L', P1 + ' atm'], s2: [V2 + ' L', f2(ans) + ' atm'], cap: 'Boyle’s law: ' + (V2 < V1 ? 'less room → more pressure' : 'more room → less pressure') });
    } else {
      var ch = which === 'charlesT', A1 = C.pick([2.5, 4, 8.3, 3, 5]), T1 = C.pick([250, 290, 298, 300, 350]), f = C.pick([1.25, 1.5, 0.8, 1.64, 2]), A2 = Math.round(A1 * f * 10) / 10;
      ans = T1 * A2 / A1; unit = 'K'; eq = ch ? 'V₁/T₁ = V₂/T₂' : 'P₁/T₁ = P₂/T₂';
      var L = ch ? 'V' : 'P', u = ch ? 'L' : 'atm';
      show = 'T₂ = T₁ × ' + L + '₂ ÷ ' + L + '₁ = ' + T1 + ' × ' + A2 + ' ÷ ' + A1;
      intro = 'A gas ' + (A2 > A1 ? (ch ? 'expands' : 'builds up') : (ch ? 'shrinks' : 'drops')) + ' from <b>' + A1 + ' ' + u + '</b> at <b>' + T1 + ' K</b> to <b>' + A2 + ' ' + u + '</b> (' + (ch ? 'same pressure' : 'same volume') + '). What is the new temperature?';
      pics = pair(cyl(ch ? 0.55 : 0.6, 'warm', A1 + ' ' + u + ', ' + T1 + ' K'), cyl(ch ? Math.max(0.3, Math.min(1, 0.55 * f)) : 0.6, A2 > A1 ? 'hot' : 'cold', A2 + ' ' + u + ', ? K'));
      chg = chgPic({ v1: ch ? 0.55 : 0.6, v2: ch ? cl(0.55 * f) : 0.6, P1: ch ? 1 : A1, P2: ch ? 1 : A2, T1: T1, T2: ans, s1: [A1 + ' ' + u, T1 + ' K'], s2: [A2 + ' ' + u, f2(ans) + ' K'], cap: (ch ? 'Charles’s law: ' : 'Gay-Lussac’s law: ') + (A2 > A1 ? (ch ? 'bigger' : 'more pressure') + ' → hotter' : (ch ? 'smaller' : 'less pressure') + ' → colder') });
    }
    steps.push({ type: 'choice', label: 'Which law:', q: 'Which formula fits? (What changes, and what stays the same?)', cols: 2,
      opts: C.opts(eq, ['P₁V₁ = P₂V₂', 'V₁/T₁ = V₂/T₂', 'P₁/T₁ = P₂/T₂', 'P₁V₁/T₁ = P₂V₂/T₂'].filter(function (x) { return x !== eq; }).map(function (x) { return { h: x, fb: 'Use only the letters that change in the problem.' }; })),
      hint: 'P and V change (T same) → P₁V₁ = P₂V₂. V and T → V₁/T₁ = V₂/T₂. P and T → P₁/T₁ = P₂/T₂.', why: '<b>' + eq + '</b>' });
    steps.push({ type: 'choice', label: 'Get it alone:', q: 'Rearrange to get the unknown by itself.', cols: 1,
      opts: C.opts(show.split(' = ').slice(0, 2).join(' = '), which === 'boyleP' ? [{ h: 'P₂ = V₂ ÷ (P₁V₁)', fb: 'Divide both sides by V₂ to get P₂ alone.' }, { h: 'P₂ = P₁V₂ ÷ V₁', fb: 'Start from P₁V₁ = P₂V₂, then divide both sides by V₂.' }] :
        [{ h: 'T₂ = T₁ × ' + (which === 'charlesT' ? 'V₁ ÷ V₂' : 'P₁ ÷ P₂'), fb: 'Flip both sides: T₁/' + (which === 'charlesT' ? 'V₁' : 'P₁') + ' = T₂/' + (which === 'charlesT' ? 'V₂' : 'P₂') + ', then multiply.' }, { h: 'T₂ = ' + (which === 'charlesT' ? 'V₂ ÷ (V₁T₁)' : 'P₂ ÷ (P₁T₁)'), fb: 'Flip both fractions first, then multiply both sides.' }]),
      hint: which === 'boyleP' ? 'P₁V₁ = P₂V₂. Divide both sides by V₂.' : 'Flip both fractions (T on top), then multiply both sides by the new ' + (which === 'charlesT' ? 'volume' : 'pressure') + '.', why: '<b>' + show.split(' = ').slice(0, 2).join(' = ') + '</b>' });
    steps.push({ type: 'num', label: 'Answer:', q: 'Solve.', unit: unit, ans: ans, tol: Math.max(0.02, ans * 0.015), hint: show + '.', why: show + ' = <b>' + C.fmtNum(Math.round(ans * 100) / 100) + ' ' + unit + '</b>' });
    return { intro: '<p class="given-line">' + intro + '</p><div class="art center">' + pics + '</div>', steps: steps,
      done: '<div class="final">' + C.fmtNum(Math.round(ans * 100) / 100) + ' ' + unit + '</div><p class="labnote">Check: does it make sense? Smaller volume → more pressure. Bigger volume or more pressure (same container) → hotter.</p>' + chg };
  }
  /* ---------- ⚡ Dalton's law of partial pressures (Accel) ---------- */
  var DG = [['N₂', '#6b7bd6'], ['O₂', '#3fb5a3'], ['Ar', '#e0a03a'], ['CO₂', '#b277d9'], ['He', '#f2668b'], ['H₂', '#a4aaca']];
  function mixBox(gs) {
    var seed = 11, h = '', W = 220;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    gs.forEach(function (g) { for (var i = 0; i < g[2]; i++) { var mx = (24 + rnd() * 172).toFixed(1), my = (24 + rnd() * 112).toFixed(1); h += '<g class="wp" data-c="' + mx + ',' + my + '" data-m="b" data-sp="55"><circle cx="' + mx + '" cy="' + my + '" r="6" fill="' + g[1] + '"/></g>'; } });
    var leg = gs.map(function (g, i) { return '<circle cx="' + (18 + i * 70) + '" cy="164" r="6" fill="' + g[1] + '"/><text x="' + (28 + i * 70) + '" y="169" font-size="13" fill="#eef0fa" font-weight="700">' + g[0] + '</text>'; }).join('');
    return '<svg class="wander" data-b="18,202,18,142" viewBox="0 0 ' + W + ' 178" width="' + W + '" height="178" role="img" aria-label="a mixture of gases"><rect x="10" y="10" width="200" height="140" rx="8" fill="none" stroke="#5d6390" stroke-width="3"/>' + h + leg + '</svg>';
  }
  function daltonProb() {
    var gs = C.shuffle(DG.slice()).slice(0, C.pick([2, 3])), unit = C.pick(['atm', 'kPa', 'mmHg']);
    var ps = gs.map(function () { return unit === 'atm' ? C.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 1.2]) : unit === 'kPa' ? C.pick([12, 20, 25, 30, 41, 55]) : C.pick([120, 150, 200, 240, 310, 380]); });
    var tot = ps.reduce(function (a, b) { return a + b; }, 0), r = function (v) { return C.fmtNum(Math.round(v * 100) / 100); };
    var miss = Math.random() < 0.5 ? -1 : Math.floor(Math.random() * gs.length);
    var art = '<div class="art center">' + mixBox(gs.map(function (g, i) { return [g[0], g[1], Math.max(2, Math.round(ps[i] / tot * 16))]; })) + '</div>';
    var given = gs.map(function (g, i) { return i === miss ? null : g[0] + ' = <b>' + r(ps[i]) + ' ' + unit + '</b>'; }).filter(Boolean).join(', ');
    var ans = miss < 0 ? tot : ps[miss], q = miss < 0 ? 'What is the <b>total pressure</b>?' : 'The total pressure is <b>' + r(tot) + ' ' + unit + '</b>. What is the partial pressure of <b>' + gs[miss][0] + '</b>?';
    var how = miss < 0 ? ps.map(r).join(' + ') : r(tot) + ' − ' + ps.filter(function (p, i) { return i !== miss; }).map(r).join(' − ');
    return {
      intro: '<p class="given-line">A container holds a mixture of gases: ' + given + '. ' + q + '</p>' + art,
      steps: [
        { type: 'choice', label: 'Dalton’s law:', q: 'How do the pressures of the gases in a mixture combine?', cols: 1,
          opts: C.opts('P<sub>total</sub> = P₁ + P₂ + P₃ … (add them)', [{ h: 'P<sub>total</sub> = P₁ × P₂ × P₃ …', fb: 'Each gas pushes on the walls on its own. The pushes add up.' }, { h: 'P<sub>total</sub> = the biggest one', fb: 'Every gas hits the walls, so every gas adds pressure.' }]),
          hint: 'Each gas hits the walls on its own, as if the others weren’t there. All the hits together = total pressure.', why: 'Dalton’s law: <b>P<sub>total</sub> = P₁ + P₂ + P₃ …</b>' },
        { type: 'num', label: miss < 0 ? 'Total pressure:' : 'Partial pressure:', q: miss < 0 ? 'Add the partial pressures.' : 'Subtract the gases you know from the total.', unit: unit, ans: ans, tol: Math.max(0.01, ans * 0.01),
          hint: how + '.', why: how + ' = <b>' + r(ans) + ' ' + unit + '</b>' }],
      done: '<div class="final">' + (miss < 0 ? 'P<sub>total</sub>' : 'P(' + gs[miss][0] + ')') + ' = ' + r(ans) + ' ' + unit + '</div><p class="labnote">More particles of a gas = a bigger share of the pressure.</p>'
    };
  }

  /* ---------- moving particles: every cylinder on the page comes alive. Speed comes from the temperature
     (cold slow, hot fast); a particle that hits a wall or the piston makes a short flash there, so students
     can SEE pressure as hits on the walls. Reduced-motion users keep the still picture with arrows. */
  var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var NS = 'http:' + '//www.w3.org/2000/svg';
  function setup(svg) {
    var b = svg.getAttribute('data-b').split(',').map(Number), col = svg.getAttribute('data-col');
    var v = b[4] >= 16 ? 115 : b[4] >= 11 ? 45 : 12; // px per second: cold 12, warm 45, hot 115 (big gaps so the difference is obvious)
    var ps = [];
    svg.querySelectorAll('.gp').forEach(function (g) {
      var c = g.querySelector('circle'), l = g.querySelector('line'), a = +g.getAttribute('data-a');
      l.removeAttribute('marker-end'); l.setAttribute('stroke-opacity', '.45'); l.setAttribute('stroke-width', '3'); l.setAttribute('stroke-linecap', 'round');
      ps.push({ c: c, l: l, x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), vx: Math.cos(a) * v, vy: Math.sin(a) * v });
    });
    svg._g = { b: b, col: col, ps: ps, tail: Math.max(3, v * 0.16), flashes: [] };
  }
  function flash(svg, G, x1, y1, x2, y2, now) {
    var f = document.createElementNS(NS, 'line');
    f.setAttribute('x1', x1); f.setAttribute('y1', y1); f.setAttribute('x2', x2); f.setAttribute('y2', y2);
    f.setAttribute('stroke', '#fff'); f.setAttribute('stroke-width', '4'); f.setAttribute('stroke-linecap', 'round');
    svg.appendChild(f); G.flashes.push({ el: f, t: now });
  }
  var last = 0;
  function tick(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    var list = document.querySelectorAll('svg.gasanim');
    for (var i = 0; i < list.length; i++) {
      var svg = list[i]; if (!svg._g) setup(svg);
      var G = svg._g, b = G.b;
      G.ps.forEach(function (p) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < b[0]) { p.x = 2 * b[0] - p.x; p.vx = -p.vx; flash(svg, G, b[0] - 7, p.y - 6, b[0] - 7, p.y + 6, now); }
        if (p.x > b[1]) { p.x = 2 * b[1] - p.x; p.vx = -p.vx; flash(svg, G, b[1] + 7, p.y - 6, b[1] + 7, p.y + 6, now); }
        if (p.y < b[2]) { p.y = 2 * b[2] - p.y; p.vy = -p.vy; flash(svg, G, p.x - 6, b[2] - 7, p.x + 6, b[2] - 7, now); }
        if (p.y > b[3]) { p.y = 2 * b[3] - p.y; p.vy = -p.vy; flash(svg, G, p.x - 6, b[3] + 7, p.x + 6, b[3] + 7, now); }
        var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1;
        p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1));
        p.l.setAttribute('x1', p.x.toFixed(1)); p.l.setAttribute('y1', p.y.toFixed(1));
        p.l.setAttribute('x2', (p.x - p.vx / sp * G.tail).toFixed(1)); p.l.setAttribute('y2', (p.y - p.vy / sp * G.tail).toFixed(1));
      });
      G.flashes = G.flashes.filter(function (f) { var age = now - f.t; if (age > 250) { f.el.remove(); return false; } f.el.setAttribute('opacity', (1 - age / 250).toFixed(2)); return true; });
    }
    requestAnimationFrame(tick);
  }
  if (!reduce && window.requestAnimationFrame) requestAnimationFrame(tick);
  var MODE_KEY = 'aslcool-chem-gases', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return relProb(REL[0]); }, function () { return graphProb('inverse', 'pressure (y) and volume (x)'); }, function () { return calcProb('boyle'); }, function () { return calcProb('charles'); }, function () { return calcProb('comb'); }];
  C.ACT_GASES = {
    id: 'gases', title: 'Gas Laws', icon: '🎈', unit: [1],
    blurb: 'What gas particles do, direct or inverse from graphs and data tables, and Boyle, Charles, Gay-Lussac and combined gas law problems.',
    top: '<div class="chips" id="gaMode">' + [['mix', 'Mixed'], ['kmt', 'Gas particles'], ['rel', 'What happens?'], ['graph', 'Graphs'], ['data', 'Data tables'], ['calc', 'Calculations'], ['ideal', '⚡ PV = nRT'], ['stp', '⚡ STP (22.4 L)'], ['dal', '⚡ Partial pressures']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    makeMode: function (m) { var keep = mode; mode = m; try { return this.make(); } finally { mode = keep; } },
    make: function () { var m = C.noteMode(mode === 'mix' ? C.pick(['kmt', 'rel', 'rel', 'graph', 'data', 'calc', 'calc', 'calc']) : mode); return m === 'kmt' ? kmtProb() : m === 'data' ? dataProb() : m === 'dal' ? daltonProb() : m === 'ideal' ? idealProb() : m === 'stp' ? stpProb() : m === 'rel' ? relProb() : m === 'graph' ? graphProb() : Math.random() < 0.3 ? calc2Prob() : calcProb(); },
    accelMake: function () { var r = Math.random(); return r < 0.45 ? idealProb() : r < 0.75 ? stpProb() : daltonProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#gaMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_GASES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: gas laws</summary><ul>' +
      '<li>Gas particles move all the time. Hotter = faster. Pressure comes from particles hitting the walls.</li>' +
      '<li><b>Boyle</b>: P₁V₁ = P₂V₂ (inverse). <b>Charles</b>: V₁/T₁ = V₂/T₂ (direct). <b>Gay-Lussac</b>: P₁/T₁ = P₂/T₂ (direct). <b>Combined</b>: P₁V₁/T₁ = P₂V₂/T₂.</li>' +
      '<li>Always use <b>kelvin</b>: K = °C + 273.</li>' +
      '<li>Units: pressure in atm, kPa or mmHg; volume in L or mL; temperature in K or °C; particles in mol.</li>' +
      '<li>Data table: if P × V stays the same, it is inverse. If V ÷ T (or P ÷ T) stays the same, it is direct.</li>' +
      '<li>⚡ <b>Dalton</b>: P<sub>total</sub> = P₁ + P₂ + P₃ …</li>' +
      '<li>⚡ <b>Ideal gas law</b>: PV = nRT, R = 0.0821 L·atm/(mol·K). Use L, atm, mol and K.</li>' +
      '<li>⚡ <b>STP</b> = 0 °C (273 K) and 1 atm. 1 mol of any gas = <b>22.4 L</b> at STP.</li>' +
      '<li>Direct: straight line going up. Inverse: curve going down.</li></ul></details>'
  };
})();
