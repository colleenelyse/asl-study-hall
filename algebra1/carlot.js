/* 🚗 Car Lot (Colleen 2026-12-16: student-interest math games; rules approved in dev/car-lot-plan.html; "Build it" = my suggestions).
   Solo. The student takes over a small used-car lot: $20,000 and four weeks (an everyday car, a pickup or SUV, another everyday car, a luxury or electric car).
   Each week's car = five decisions (appraisal, sticker price, financing, fuel and trips, the logo on the sign), each a different Algebra 1 skill. Right choices pay; mistakes cost.
   Chance: one surprise per week (bounded) and an optional "mystery car deal" bet where the student only ever risks their own money.
   Real car MAKES (students pick from lists) drawn as SIMPLE LOGO APPROXIMATIONS in code. Logos belong to their companies: class site only, never in a sold edition.
   Loaded only when #/carlot opens (app.js). Plain ES5. Built from the Run the Season engine (season.js).
   window.A1CARLOT.mount(el, ctx)   ctx = { save(spot), voice: bool }
   Node: module.exports = { KINDS, SLOTS, R, simulate, ... } for _tools/test-carlot.js */
(function () {
  var KEY = 'aslcool-algebra1-carlot-v1';
  var START = 20000;

  /* ---------- small helpers ---------- */
  function R(seed) {
    var s = (seed >>> 0) || 1;
    function f() { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    return { f: f, i: function (a, b) { return a + Math.floor(f() * (b - a + 1)); }, p: function (a) { return a[Math.floor(f() * a.length)]; },
      sh: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; } };
  }
  function n(v) { v = Math.round(v * 100) / 100; return v < 0 ? '−' + (-v) : String(v); }
  function $(v) { v = Math.round(v); var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 ? '−' : '') + '$' + s; }
  function sgn(v) { return (v >= 0 ? '+' : '−') + '$' + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function strip(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function sup(k) { var m = { 2: '²', 3: '³', 4: '⁴', 5: '⁵' }; return m[k] || '^' + k; }
  function r10(v) { return Math.round(v / 10) * 10; }
  /* first k candidates whose text differs from the answer and each other: cands = [[text, why], ...] */
  function pickW(ans, cands, k) {
    var seen = {}, out = []; seen[strip(ans)] = 1; k = k || 3;
    for (var i = 0; i < cands.length && out.length < k; i++) {
      var t = strip(cands[i][0]); if (seen[t] || /NaN|undefined|Infinity/.test(t)) continue; seen[t] = 1;
      out.push({ t: cands[i][0], why: cands[i][1], v: cands[i][2] });
    }
    return out.length === k ? out : null;
  }

  /* ---------- the four weeks: each week's car comes from one class of cars (students pick the make) ---------- */
  var SLOTS = [
    { id: 'w1', type: 'compact', name: 'Week 1: an everyday car', icon: '🚗', titles: ['Toyota', 'Honda', 'Nissan', 'Hyundai', 'Kia', 'Volkswagen', 'Subaru'] },
    { id: 'w2', type: 'truck', name: 'Week 2: a pickup or SUV', icon: '🛻', titles: ['Ford', 'Chevrolet', 'Jeep', 'Dodge'] },
    { id: 'w3', type: 'compact', name: 'Week 3: another everyday car', icon: '🚙', titles: ['Subaru', 'Toyota', 'Honda', 'Nissan', 'Hyundai', 'Kia', 'Volkswagen'] },
    { id: 'w4', type: 'luxury', name: 'Week 4: a luxury or electric car', icon: '🏎️', titles: ['BMW', 'Mercedes-Benz', 'Tesla'] }
  ];
  /* k: size of the money. rev: about what the best sticker price earns. fee: lot costs for the week (paperwork, rent). newP: new price in thousands (for value problems) */
  var TYPE = { compact: { k: 1, rev: 2500, fee: 400, t: 'everyday car', newP: [18, 22, 24, 26, 28], desc: 'a small everyday car' }, truck: { k: 1.5, rev: 3600, fee: 600, t: 'pickup or SUV', newP: [32, 36, 40, 44], desc: 'a pickup or SUV' }, luxury: { k: 2.2, rev: 6400, fee: 900, t: 'luxury car', newP: [45, 52, 60, 70], desc: 'a luxury car' } };

  /* ---------- logos: SIMPLE DRAWINGS of the real badges, made in code (c = center). Logos belong to their companies. ---------- */
  var LOGOS = {
    'Toyota': function () { return '<ellipse cx="0" cy="0" rx="28" ry="19" fill="none" stroke="#d6dae6" stroke-width="3"/><ellipse cx="0" cy="1" rx="9" ry="17" fill="none" stroke="#d6dae6" stroke-width="3"/><ellipse cx="0" cy="-6" rx="19" ry="6" fill="none" stroke="#d6dae6" stroke-width="3"/>'; },
    'Honda': function () { return '<rect x="-24" y="-20" width="48" height="40" rx="6" fill="#c8102e"/><rect x="-13" y="-12" width="6" height="24" fill="#fff"/><rect x="7" y="-12" width="6" height="24" fill="#fff"/><rect x="-10" y="-3" width="20" height="6" fill="#fff"/>'; },
    'Ford': function () { return '<ellipse cx="0" cy="0" rx="30" ry="17" fill="#1b3f8f" stroke="#d6dae6" stroke-width="2.5"/><text x="0" y="6" text-anchor="middle" font-size="17" font-style="italic" font-weight="800" fill="#fff" font-family="Georgia,serif">Ford</text>'; },
    'Chevrolet': function () { return '<polygon points="-30,-6 -12,-6 -12,-12 12,-12 12,-6 30,-6 30,6 12,6 12,12 -12,12 -12,6 -30,6" fill="#d8a931" stroke="#6b5311" stroke-width="2"/><rect x="-12" y="-4" width="24" height="8" fill="#f2cd5a"/>'; },
    'Nissan': function () { return '<circle cx="0" cy="0" r="20" fill="none" stroke="#d6dae6" stroke-width="4"/><rect x="-28" y="-5" width="56" height="10" rx="2" fill="#2b2f4f" stroke="#d6dae6" stroke-width="2.5"/><text x="0" y="3.5" text-anchor="middle" font-size="9" font-weight="800" fill="#d6dae6" font-family="system-ui,sans-serif">NISSAN</text>'; },
    'Hyundai': function () { return '<ellipse cx="0" cy="0" rx="29" ry="19" fill="none" stroke="#7fb4ea" stroke-width="3.5"/><path d="M-11 -10 L-6 -10 L-3 -2 L3 -2 L6 -10 L11 -10 L5 10 L0 10 L2 3 L-2 3 L-5 10 L-10 10 Z" fill="#7fb4ea" transform="skewX(-12)"/>'; },
    'Kia': function () { return '<ellipse cx="0" cy="0" rx="29" ry="17" fill="#fff" stroke="#c8102e" stroke-width="3"/><text x="0" y="7" text-anchor="middle" font-size="19" font-weight="900" fill="#c8102e" font-family="system-ui,sans-serif">KIA</text>'; },
    'Subaru': function () { var s = ''; [[-14, -3], [-5, -7], [4, -4], [-9, 5], [0, 5], [9, 2]].forEach(function (p) { s += '<polygon points="' + p[0] + ',' + (p[1] - 4) + ' ' + (p[0] + 1.2) + ',' + (p[1] - 1.2) + ' ' + (p[0] + 4) + ',' + (p[1] - 1) + ' ' + (p[0] + 1.8) + ',' + (p[1] + 1) + ' ' + (p[0] + 2.5) + ',' + (p[1] + 4) + ' ' + p[0] + ',' + (p[1] + 2.4) + ' ' + (p[0] - 2.5) + ',' + (p[1] + 4) + ' ' + (p[0] - 1.8) + ',' + (p[1] + 1) + ' ' + (p[0] - 4) + ',' + (p[1] - 1) + ' ' + (p[0] - 1.2) + ',' + (p[1] - 1.2) + '" fill="#fff"/>'; }); return '<ellipse cx="0" cy="0" rx="30" ry="19" fill="#1b3f8f" stroke="#d6dae6" stroke-width="2.5"/>' + s; },
    'Volkswagen': function () { return '<circle cx="0" cy="0" r="21" fill="#1b3f8f" stroke="#d6dae6" stroke-width="3"/><path d="M-12 -12 L0 5 L12 -12" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M-13 -1 L-6 14 L0 3 L6 14 L13 -1" fill="none" stroke="#fff" stroke-width="3.5"/>'; },
    'BMW': function () { return '<circle cx="0" cy="0" r="22" fill="#222" stroke="#d6dae6" stroke-width="2.5"/><path d="M0 0 L0 -16 A16 16 0 0 1 16 0 Z" fill="#2d7dd2"/><path d="M0 0 L0 16 A16 16 0 0 1 -16 0 Z" fill="#2d7dd2"/><path d="M0 0 L16 0 A16 16 0 0 1 0 16 Z" fill="#f4f4f4"/><path d="M0 0 L-16 0 A16 16 0 0 1 0 -16 Z" fill="#f4f4f4"/>'; },
    'Mercedes-Benz': function () { return '<circle cx="0" cy="0" r="22" fill="none" stroke="#d6dae6" stroke-width="3"/><path d="M0 0 L0 -20 M0 0 L17 10 M0 0 L-17 10" stroke="#d6dae6" stroke-width="3" fill="none"/>'; },
    'Tesla': function () { return '<path d="M-24 -14 Q0 -22 24 -14 L20 -9 Q0 -14 -20 -9 Z" fill="#e0e4ee"/><path d="M-4 -10 L4 -10 L4 17 L0 21 L-4 17 Z" fill="#e0e4ee"/>'; },
    'Jeep': function () { var s = ''; for (var i = 0; i < 7; i++) s += '<rect x="' + (-24 + i * 7.2) + '" y="-14" width="4.4" height="28" rx="2" fill="#d6dae6"/>'; return '<rect x="-28" y="-18" width="56" height="36" rx="5" fill="#2b2f4f"/>' + s; },
    'Dodge': function () { return '<polygon points="-24,-14 -8,-14 4,14 -12,14" fill="#c8102e"/><polygon points="2,-14 18,-14 30,14 14,14" fill="#c8102e"/>'; }
  };
  function logo(make, x, y, s) { var f = LOGOS[make]; return f ? '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" aria-hidden="true">' + f() + '</g>' : ''; }

  /* ---------- drawing ---------- */
  function lot() {
    return '<rect width="520" height="230" rx="10" fill="#1d2440"/><rect x="0" y="0" width="520" height="28" fill="#2d3a78"/><rect x="0" y="190" width="520" height="40" fill="#3a3f55"/>' +
      '<path d="M0 190 H520" stroke="#f5c537" stroke-width="3" stroke-dasharray="26 16"/>' +
      '<g stroke="#8a90b5" stroke-width="2" fill="none"><path d="M20 28 L40 12 L60 28"/><path d="M460 28 L480 12 L500 28"/></g>';
  }
  function card(lines, y0) {
    var h = 14 + lines.length * 22, y = y0 === undefined ? 70 : y0, w = 0;
    lines.forEach(function (l) { w = Math.max(w, strip(l).length); });
    w = Math.max(160, w * 8.4 + 28);
    var b = '<rect x="' + (260 - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#fffaf0" stroke="#1b2147" stroke-width="2"/>';
    lines.forEach(function (l, i) { b += '<text x="260" y="' + (y + 26 + i * 22) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#1b1830" font-family="system-ui,sans-serif">' + esc(l) + '</text>'; });
    return b;
  }
  function stage(title, lines, T) {
    var mk = T && T.make ? T.make : '';
    return '<svg class="ss-svg" viewBox="0 0 520 230" role="img" aria-label="' + esc((mk ? mk + ' car lot. ' : '') + title + '. ' + lines.join('. ')) + '">' + lot() + (mk ? logo(mk, 62, 148, 1.45) + '<text x="60" y="190" text-anchor="middle" font-size="12" font-weight="800" fill="#e8ebf8" font-family="system-ui,sans-serif">' + esc(mk) + '</text>' : '') + card(lines) +
      '<text x="260" y="19" text-anchor="middle" font-size="14" font-weight="800" fill="#ffe9a8" font-family="system-ui,sans-serif">' + esc(title) + '</text></svg>';
  }
  /* the sign on a coordinate grid: the badge sits at (a, b); 25 px per unit */
  function signGrid(title, T, a, b, note) {
    var cx = 260, cy = 120, u = 25, s = '';
    for (var i = -10; i <= 10; i++) s += '<line x1="' + (cx + i * u) + '" y1="22" x2="' + (cx + i * u) + '" y2="218" stroke="' + (i ? '#3a416b' : '#c9cfee') + '" stroke-width="' + (i ? 1 : 2) + '"/>';
    for (var j = -3; j <= 3; j++) s += '<line x1="10" y1="' + (cy - j * u) + '" x2="510" y2="' + (cy - j * u) + '" stroke="' + (j ? '#3a416b' : '#c9cfee') + '" stroke-width="' + (j ? 1 : 2) + '"/>';
    var mk = T && T.make ? T.make : '';
    return '<svg class="ss-svg" viewBox="0 0 520 230" role="img" aria-label="' + esc(title + '. The ' + (mk || 'car') + ' badge is at ' + P(a, b) + ' on a grid. ' + note) + '">' + '<rect width="520" height="230" rx="10" fill="#1d2440"/>' + s +
      '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#f5c537"/><text x="' + (cx + 7) + '" y="' + (cy + 15) + '" font-size="12" fill="#f5c537" font-family="system-ui,sans-serif">(0, 0)</text>' +
      (mk ? logo(mk, cx + a * u, cy - b * u, 0.8) : '<circle cx="' + (cx + a * u) + '" cy="' + (cy - b * u) + '" r="9" fill="#4fd1c5"/>') + '<circle cx="' + (cx + a * u) + '" cy="' + (cy - b * u) + '" r="3" fill="#ff6b6b"/>' +
      '<text x="260" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#ffe9a8" font-family="system-ui,sans-serif">' + esc(title) + '</text></svg>';
  }
  function P(x, y) { return '(' + n(x) + ', ' + n(y) + ')'; }

  /* ---------- the question kinds. gen(r, T) → a task. money: net = what a right answer does to cash; fine = extra cost of a mistake ---------- */
  function mk(step, q, ans, why, wrongs, sol, scene, net, fine, label, extra) {
    if (!wrongs) return null;
    var o = { step: step, q: q, ch: [{ t: ans, why: why, ok: true }].concat(wrongs), sol: sol, scene: scene, net: net, fine: fine, label: label };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }
  var KINDS = {};
  function kind(id, step, gen) { KINDS[id] = { step: step, gen: gen }; }
  function rnd2(v) { return Math.round(v * 100) / 100; }
  function k$(v) { return '$' + n(v) + ' thousand'; }

  /* ---- 1. value: exponential decay ---- */
  function newPrice(r, T) { return r.p(T.newP); }
  kind('v1', 'value', function (r, T) {
    var P0 = newPrice(r, T), pc = r.p([10, 15, 20]), t = r.i(2, 4), b = 1 - pc / 100, V = Math.round(P0 * 1000 * Math.pow(b, t) / 10) * 10, c = r10(150 * T.k + 80);
    var w = pickW($(V), [[$(Math.round(P0 * 1000 * (1 - pc / 100 * t) / 10) * 10), 'That takes ' + pc + '% of the NEW price off each year. The loss each year is ' + pc + '% of what the car is worth THEN, so it shrinks.'], [$(Math.round(P0 * 1000 * Math.pow(b, t - 1) / 10) * 10), 'That is one year short.'], [$(Math.round(P0 * 1000 * Math.pow(b, t + 1) / 10) * 10), 'That is one year too many.'], [$(Math.round(P0 * 1000 * Math.pow(1 + pc / 100, t) / 10) * 10), 'The car loses value. Multiply by ' + rnd2(b) + ', not ' + rnd2(1 + pc / 100) + '.']], 3);
    return mk('value', 'A new ' + T.t + ' costs ' + $(P0 * 1000) + ' and loses ' + pc + '% of its value each year. About what is it worth after ' + t + ' years?', $(V), 'V = ' + P0 * 1000 + '(' + rnd2(b) + ')' + sup(t) + ' ≈ ' + $(V) + '.', w,
      ['Each year the value is multiplied by 1 − ' + pc / 100 + ' = ' + rnd2(b) + '.', 'V = ' + P0 * 1000 + '(' + rnd2(b) + ')ᵗ.', 'After ' + t + ' years: ' + P0 * 1000 + '(' + rnd2(b) + ')' + sup(t) + '.', '≈ ' + $(V) + '.'],
      function () { return stage('Appraisal', ['New: ' + $(P0 * 1000), 'Loses ' + pc + '% every year'], T); }, -c, r10(300 * T.k + 200), 'Inspection and appraisal');
  });
  kind('v2', 'value', function (r, T) {
    var P0 = newPrice(r, T), pc = r.p([10, 15, 20]), b = 1 - pc / 100, ans = 'V = ' + P0 * 1000 + '(' + rnd2(b) + ')ᵗ', c = r10(150 * T.k + 80);
    var w = pickW(ans, [['V = ' + P0 * 1000 + '(' + pc / 100 + ')ᵗ', pc / 100 + ' would keep only ' + pc + '% each year. The car keeps ' + (100 - pc) + '%.'], ['V = ' + P0 * 1000 + '(' + rnd2(1 + pc / 100) + ')ᵗ', 'That grows by ' + pc + '% each year. Cars lose value.'], ['V = ' + P0 * 1000 + ' − ' + pc + 't', 'That takes off ' + pc + ' dollars a year. The loss is a PERCENT of the current value.'], ['V = ' + (100 - pc) + '(' + rnd2(b) + ')ᵗ', 'The starting value, ' + $(P0 * 1000) + ', goes in front.']], 3);
    return mk('value', 'A new ' + T.t + ' costs ' + $(P0 * 1000) + ' and loses ' + pc + '% of its value each year. Which equation gives its value V after t years?', ans, 'Losing ' + pc + '% means keeping ' + (100 - pc) + '% = ' + rnd2(b) + ' each year, so multiply by ' + rnd2(b) + ' every year.', w,
      [pc + '% = ' + pc / 100 + '.', '1 − ' + pc / 100 + ' = ' + rnd2(b) + ' (what is kept).', 'Start ' + P0 * 1000 + ', times ' + rnd2(b) + ' each year: V = ' + P0 * 1000 + '(' + rnd2(b) + ')ᵗ.'],
      function () { return stage('Appraisal', ['New: ' + $(P0 * 1000), 'Loses ' + pc + '% every year'], T); }, -c, r10(300 * T.k + 200), 'Inspection and appraisal');
  });

  /* ---- 2. sticker price: the top of the parabola ---- */
  kind('p1', 'price', function (r, T) {
    var bb = T.k >= 2 ? 8 : T.k >= 1.5 ? 6 : 5, g = r.p([1, 2]), p = bb - g, nn = p + 2 * g;           // markup in hundreds of dollars; profit = (p + x)(nn − x) hundred dollars
    function rev(c) { return 100 * c * (nn - (c - p)); }
    var cands = [[p, 'That is the markup you have now. A small raise earns more: at $' + p + '00 the profit is ' + $(rev(p)) + ', less than ' + $(rev(bb)) + '.'], [p + 2 * g, 'Too high. At $' + (p + 2 * g) + '00 only ' + (nn - 2 * g) + ' cars a week sell, so the profit is ' + $(rev(p + 2 * g)) + ', less than ' + $(rev(bb)) + '.'], [bb + 2, 'Close, but past the top. At $' + (bb + 2) + '00 the profit is ' + $(rev(bb + 2)) + ', less than ' + $(rev(bb)) + '.'], [bb - 2, 'Close, but not the top. At $' + (bb - 2) + '00 the profit is ' + $(rev(bb - 2)) + ', less than ' + $(rev(bb)) + '.'], [bb + 1, 'Close. At $' + (bb + 1) + '00 the profit is ' + $(rev(bb + 1)) + ', still less than ' + $(rev(bb)) + '.'], [bb - 1, 'Close. At $' + (bb - 1) + '00 the profit is ' + $(rev(bb - 1)) + ', still less than ' + $(rev(bb)) + '.']];
    var w = pickW($(bb * 100), cands.map(function (c) { return [$(c[0] * 100), c[1], c[0]]; }), 3);
    return mk('price', 'The lot now adds a $' + p + '00 markup to this ' + T.t + ' and sells ' + nn + ' a week. Each extra $100 of markup loses 1 sale a week. After x extra hundreds, the weekly profit is P = (' + p + ' + x)(' + nn + ' − x) hundred dollars. Which markup earns the most?',
      $(bb * 100), 'Halfway between the two “zero” spots is the top of the parabola: x = ' + g + ' extra hundreds, so the markup is ' + $(bb * 100) + ' and the profit is ' + $(rev(bb)) + '.', w,
      ['P = 0 when ' + p + ' + x = 0 or ' + nn + ' − x = 0.', 'So x = −' + p + ' or x = ' + nn + '.', 'The top is halfway: (−' + p + ' + ' + nn + ') ÷ 2 = ' + g + '.', 'Markup: ' + p + ' + ' + g + ' = ' + bb + ' hundred dollars.'],
      function () { return stage('Sticker price', ['Markup now: $' + p + '00 · ' + nn + ' sales', 'Each extra $100: −1 sale'], T); },
      0, 0, 'Sales profit', { rev: function (c) { return rev(c); }, best: bb, ansV: bb });
  });
  kind('p2', 'price', function (r, T) {
    var g = r.p([2, 3, 4]), a = Math.round(T.rev / (g * g) / 10) * 10, r1 = r.p(T.k >= 2 ? [16, 17, 18] : T.k >= 1.5 ? [11, 12, 13] : [6, 7, 8]), r2 = r1 + 2 * g, b = r1 + g;
    function rev(c) { return a * (c - r1) * (r2 - c); }
    var cands = [[r2, 'At $' + r2 + ' thousand the profit drops to $0: that is one of the “zero” prices.'], [r1, 'At $' + r1 + ' thousand the profit is $0: that is one of the “zero” prices (the car cost this much).'], [b + 2, 'Past the top. At $' + (b + 2) + ' thousand the profit is ' + $(rev(b + 2)) + ', less than ' + $(rev(b)) + '.'], [b - 2, 'Not the top. At $' + (b - 2) + ' thousand the profit is ' + $(rev(b - 2)) + ', less than ' + $(rev(b)) + '.'], [b + 1, 'Close. At $' + (b + 1) + ' thousand the profit is ' + $(rev(b + 1)) + ', still less than ' + $(rev(b)) + '.'], [b - 1, 'Close. At $' + (b - 1) + ' thousand the profit is ' + $(rev(b - 1)) + ', still less than ' + $(rev(b)) + '.']];
    var w = pickW('$' + b + ' thousand', cands.map(function (c) { return ['$' + c[0] + ' thousand', c[1], c[0]]; }), 3);
    return mk('price', 'The weekly profit on this ' + T.t + ' is P = −' + a + '(x − ' + r1 + ')(x − ' + r2 + ') dollars, where x is the sticker price in thousands of dollars. Which sticker price earns the most?',
      '$' + b + ' thousand', 'The top of the parabola is halfway between the zeros ' + r1 + ' and ' + r2 + ': (' + r1 + ' + ' + r2 + ') ÷ 2 = ' + b + '. The profit there is ' + $(rev(b)) + '.', w,
      ['The zeros are x = ' + r1 + ' and x = ' + r2 + '.', 'Halfway: (' + r1 + ' + ' + r2 + ') ÷ 2 = ' + b + '.', 'The best sticker price is $' + b + ' thousand.'],
      function () { return stage('Sticker price', ['P = −' + a + '(x − ' + r1 + ')(x − ' + r2 + ')', 'x = price in $ thousands'], T); },
      0, 0, 'Sales profit', { rev: function (c) { return rev(c); }, best: b, ansV: b });
  });

  /* ---- 3. financing: linear equations ---- */
  kind('f1', 'finance', function (r, T) {
    var m = r.p([250, 300, 350, 400, 500]), mths = r.i(8, 24), D = r.p([1000, 1500, 2000]), C = D + m * mths, c = r10(200 * T.k + 80);
    var w = pickW(String(mths), [[Math.round(C / m), 'The buyer already paid ' + $(D) + ' down. Take it off first: ' + $(C) + ' − ' + $(D) + ' = ' + $(C - D) + '.'], [mths + 1, 'That is one month too many: ' + (mths + 1) + ' × ' + $(m) + ' + ' + $(D) + ' = ' + $(m * (mths + 1) + D) + ', more than ' + $(C) + '.'], [mths - 1, 'That is one month short: ' + (mths - 1) + ' × ' + $(m) + ' + ' + $(D) + ' = ' + $(m * (mths - 1) + D) + ', less than ' + $(C) + '.'], [Math.round((C + D) / m), 'The down payment is already paid. Subtract it, do not add it.']], 3);
    return mk('finance', 'A buyer pays ' + $(D) + ' down and ' + $(m) + ' a month for a car priced at ' + $(C) + '. How many months until it is paid off?', String(mths), D + ' + ' + m + 'm = ' + C + ' gives m = ' + mths + ' months.', w,
      ['Total paid = down payment + monthly payments.', D + ' + ' + m + 'm = ' + C + '.', m + 'm = ' + (C - D) + '.', 'm = ' + mths + ' months.'],
      function () { return stage('Financing', ['Price ' + $(C), 'Down ' + $(D) + ' · ' + $(m) + ' a month'], T); }, -c, r10(300 * T.k + 200), 'Loan paperwork and title');
  });
  kind('f2', 'finance', function (r, T) {
    var m = r.p([250, 300, 350, 400, 500]), C = r.p([8000, 9500, 12000, 15000]) * (T.k >= 2 ? 2 : 1), D = r.p([1000, 1500, 2000]), ans = 'B = ' + (C - D) + ' − ' + m + 't', c = r10(200 * T.k + 80);
    var w = pickW(ans, [['B = ' + C + ' − ' + m + 't', 'The buyer already paid ' + $(D) + ' down, so the balance starts at ' + $(C - D) + ', not ' + $(C) + '.'], ['B = ' + (C - D) + ' + ' + m + 't', 'The balance goes DOWN each month. Subtract the payments.'], ['B = ' + m + ' − ' + (C - D) + 't', 'The starting balance, ' + $(C - D) + ', goes first. The monthly payment multiplies t.'], ['B = ' + (C + D) + ' − ' + m + 't', 'The down payment lowers what is owed. Subtract it, do not add it.']], 3);
    return mk('finance', 'A car costs ' + $(C) + '. The buyer pays ' + $(D) + ' down, then ' + $(m) + ' a month. Which equation gives the balance B still owed after t months?', ans, 'After the down payment the buyer owes ' + $(C - D) + ', and each month lowers it by ' + $(m) + '.', w,
      ['Owed after the down payment: ' + C + ' − ' + D + ' = ' + (C - D) + '.', 'Each month takes off ' + m + ', so after t months it takes off ' + m + 't.', 'B = ' + (C - D) + ' − ' + m + 't.'],
      function () { return stage('Financing', ['Price ' + $(C), 'Down ' + $(D) + ' · ' + $(m) + ' a month'], T); }, -c, r10(300 * T.k + 200), 'Loan paperwork and title');
  });

  /* ---- 4. fuel: rates and inequalities ---- */
  kind('u1', 'fuel', function (r, T) {
    var mpg = r.p([20, 25, 30, 50]), mi = r.p([300, 600]), gal = mi / mpg, pr = r.p([3, 3.5, 4]), cost = gal * pr, c = r10(100 * T.k + 80);
    function d(v) { var x = rnd2(v).toFixed(2).split('.'); return '$' + x[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + x[1]; }
    var w = pickW(d(cost), [[d(mpg * pr * mi / 100), 'Miles per gallon means divide: ' + mi + ' miles ÷ ' + mpg + ' mpg = ' + gal + ' gallons. Do not multiply.'], [d(gal), 'That is the gallons. Multiply by the price per gallon, ' + d(pr) + '.'], [d(mi * pr), 'That would be 1 mile per gallon. This car goes ' + mpg + ' miles on each gallon.'], [d(cost + pr), 'Use exactly ' + gal + ' gallons, no extra.']], 3);
    return mk('fuel', 'A car gets ' + mpg + ' miles per gallon, and gas is ' + d(pr) + ' a gallon. How much does the gas cost for a ' + mi + '-mile trip?', d(cost), mi + ' ÷ ' + mpg + ' = ' + gal + ' gallons, and ' + gal + ' × ' + d(pr) + ' = ' + d(cost) + '.', w,
      ['Gallons used = miles ÷ miles per gallon = ' + mi + ' ÷ ' + mpg + ' = ' + gal + '.', 'Cost = gallons × price = ' + gal + ' × ' + d(pr) + '.', '= ' + d(cost) + '.'],
      function () { return stage('Fuel and trips', [mpg + ' miles per gallon', 'Gas ' + d(pr) + ' a gallon · ' + mi + ' miles'], T); }, -c, r10(200 * T.k + 200), 'Detailing and fuel-up');
  });
  kind('u2', 'fuel', function (r, T) {
    var S = r.p([40, 50, 60, 75]), mths = r.i(8, 20), E = S * mths - r.i(1, S - 1), ans = Math.floor(E / S) + 1, c = r10(100 * T.k + 80);
    var w = pickW(String(ans), [[Math.floor(E / S), 'After ' + Math.floor(E / S) + ' months the savings are ' + $(S * Math.floor(E / S)) + ', still not more than ' + $(E) + '.'], [ans + 1, 'That works, but it is not the FIRST month. ' + ans + ' months already saves ' + $(S * ans) + ', more than ' + $(E) + '.'], [Math.round(E / S * 10) / 10, 'You need a whole number of months, and the savings must be MORE than the extra price.'], [Math.round(E * S / 100), 'Divide the extra price by the savings per month: ' + $(E) + ' ÷ ' + $(S) + '.']], 3);
    return mk('fuel', 'Car A costs ' + $(E) + ' more than Car B, but it saves ' + $(S) + ' a month in gas. What is the first whole month when Car A has saved MORE than the extra it cost?', String(ans), S + 'm > ' + E + ' gives m > ' + rnd2(E / S) + ', so the first whole month is ' + ans + '.', w,
      ['Savings after m months: ' + S + 'm.', 'Need ' + S + 'm > ' + E + '.', 'm > ' + rnd2(E / S) + '.', 'Whole months: m = ' + ans + '.'],
      function () { return stage('Fuel and trips', ['Car A costs ' + $(E) + ' more', 'Saves ' + $(S) + ' a month in gas'], T); }, -c, r10(200 * T.k + 200), 'Detailing and fuel-up');
  });

  /* ---- 5. the logo on the sign: coordinates and transformations ---- */
  function signCost(T) { return r10(100 * T.k + 60); }
  kind('g1', 'sign', function (r, T) {
    var a = r.p([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b = r.p([-3, -2, -1, 1, 2, 3]), ans = P(-b, a);
    var w = pickW(ans, [[P(b, -a), 'That is a 90° turn CLOCKWISE. The question says counterclockwise.'], [P(-a, -b), 'That is a 180° turn. A quarter turn (90°) is half of that.'], [P(b, a), 'That swaps x and y, which is a reflection over the line y = x, not a turn.'], [P(-a, b), 'That is a reflection over the y-axis, not a turn.']], 3);
    return mk('sign', 'The sign painter turns the whole sign 90° counterclockwise around the center (0, 0). The ' + (T.make || 'car') + ' badge is at ' + P(a, b) + ' now. Where does it land? (Rule: (x, y) → (−y, x).)', ans, 'For a 90° counterclockwise turn, (x, y) becomes (−y, x): ' + P(a, b) + ' → ' + ans + '.', w,
      ['The rule for 90° counterclockwise is (x, y) → (−y, x).', 'x = ' + n(a) + ', y = ' + n(b) + '.', '(−y, x) = (' + n(-b) + ', ' + n(a) + ').'],
      function () { return signGrid('The badge on the sign', T, a, b, 'The painter rotates the sign 90 degrees counterclockwise around the center.'); }, -signCost(T), r10(200 * T.k + 200), 'Sign painter');
  });
  kind('g2', 'sign', function (r, T) {
    var a = r.p([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b = r.p([-3, -2, -1, 1, 2, 3]), yax = r.p([0, 1]) === 0, ans = yax ? P(-a, b) : P(a, -b);
    var w = pickW(ans, [[yax ? P(a, -b) : P(-a, b), 'That reflects across the ' + (yax ? 'x' : 'y') + '-axis. The question asks about the ' + (yax ? 'y' : 'x') + '-axis.'], [P(-a, -b), 'That flips both ways (a 180° turn). A reflection over one axis changes only one sign.'], [P(b, a), 'That swaps x and y, which is a reflection over the line y = x.'], [P(a, b), 'That is where it started. The sign has to move.']], 3);
    return mk('sign', 'The sign painter flips the sign across the ' + (yax ? 'y' : 'x') + '-axis. The ' + (T.make || 'car') + ' badge is at ' + P(a, b) + ' now. Where does it land?', ans, 'Reflecting across the ' + (yax ? 'y' : 'x') + '-axis changes the sign of the ' + (yax ? 'x' : 'y') + '-coordinate: ' + P(a, b) + ' → ' + ans + '.', w,
      [yax ? 'Across the y-axis, left and right swap, so x changes sign.' : 'Across the x-axis, up and down swap, so y changes sign.', yax ? '(x, y) → (−x, y).' : '(x, y) → (x, −y).', P(a, b) + ' → ' + ans + '.'],
      function () { return signGrid('The badge on the sign', T, a, b, 'The painter flips the sign across the ' + (yax ? 'y' : 'x') + '-axis.'); }, -signCost(T), r10(200 * T.k + 200), 'Sign painter');
  });
  kind('g3', 'sign', function (r, T) {
    var a = r.p([-5, -4, -3, -2, 2, 3, 4, 5]), b = r.p([-3, -2, -1, 1, 2, 3]), h = r.p([-4, -3, -2, 2, 3, 4]), k = r.p([-3, -2, -1, 1, 2, 3]), ans = P(a + h, b + k);
    function dir(v, p, q) { return Math.abs(v) + ' ' + (v > 0 ? p : q); }
    var w = pickW(ans, [[P(a + k, b + h), 'You swapped the moves. Left and right change x; up and down change y.'], [P(a - h, b - k), 'That slides the other way.'], [P(a + h, b), 'The sign also moves ' + dir(k, 'up', 'down') + '.'], [P(a, b + k), 'The sign also moves ' + dir(h, 'right', 'left') + '.']], 3);
    return mk('sign', 'The sign painter slides the whole sign ' + dir(h, 'right', 'left') + ' and ' + dir(k, 'up', 'down') + '. The ' + (T.make || 'car') + ' badge is at ' + P(a, b) + ' now. Where does it land?', ans, 'x: ' + n(a) + ' + ' + par(h) + ' = ' + n(a + h) + '. y: ' + n(b) + ' + ' + par(k) + ' = ' + n(b + k) + '.', w,
      ['Right or left changes x: ' + n(a) + ' + ' + par(h) + ' = ' + n(a + h) + '.', 'Up or down changes y: ' + n(b) + ' + ' + par(k) + ' = ' + n(b + k) + '.', 'New spot: ' + ans + '.'],
      function () { return signGrid('The badge on the sign', T, a, b, 'The painter slides the sign ' + dir(h, 'right', 'left') + ' and ' + dir(k, 'up', 'down') + '.'); }, -signCost(T), r10(200 * T.k + 200), 'Sign painter');
  });
  function par(v) { return v < 0 ? '(' + n(v) + ')' : n(v); }

  var STEPS = [
    { id: 'value', name: 'Appraisal', icon: '🔍', skill: 'Exponential decay: what a car is worth', kinds: ['v1', 'v2'] },
    { id: 'price', name: 'Sticker price', icon: '🏷️', skill: 'Quadratics: the top of the parabola', kinds: ['p1', 'p2'] },
    { id: 'finance', name: 'Financing', icon: '🧾', skill: 'Linear equations', kinds: ['f1', 'f2'] },
    { id: 'fuel', name: 'Fuel and trips', icon: '⛽', skill: 'Rates and inequalities', kinds: ['u1', 'u2'] },
    { id: 'sign', name: 'The sign', icon: '🪧', skill: 'Coordinates and transformations', kinds: ['g1', 'g2', 'g3'] }
  ];

  /* ---------- the money rules (checked in _tools/test-carlot.js) ---------- */
  function typeInfo(slotIdx) { return TYPE[SLOTS[slotIdx].type]; }
  function makeTask(kid, seed, slotIdx, make) { var r = R(seed), t = null, tries = 0, T = Object.create(typeInfo(slotIdx)); T.make = make || ''; while (!t && tries++ < 400) t = KINDS[kid].gen(r, T); return t; }
  /* the money items for one answered decision: pick = chosen choice object */
  function items(t, pick) {
    if (t.rev) return [{ l: t.label, a: t.rev(pick.v) }];
    var ok = !!pick.ok, out = [{ l: t.label, a: t.net }];
    if (!ok) out.push({ l: 'Mistake: it has to be redone', a: -t.fine });
    return out;
  }
  var EVENTS = [
    { id: 'haggle', icon: '🤝', t: 'A buyer haggles hard', d: -200, msg: 'You come down on the price to make the sale.' },
    { id: 'tires', icon: '🛞', t: 'The car needs new tires', d: -150, msg: 'Safety first: the lot pays for a set.' },
    { id: 'battery', icon: '🔋', t: 'A dead battery on the lot', d: -120, msg: 'A quick replacement before the test drive.' },
    { id: 'hail', icon: '🌨️', t: 'Hail on the lot', d: -250, msg: 'A few dents to fix before it sells.' },
    { id: 'referral', icon: '🗣️', t: 'A happy customer sends a friend', d: 250, msg: 'The friend buys on the spot.' },
    { id: 'ad', icon: '📻', t: 'A local ad brings in a buyer', d: 300, msg: 'Someone heard about the lot on the radio.' },
    { id: 'review', icon: '⭐', t: 'A great online review', d: 200, msg: 'More people stop by this week.' },
    { id: 'show', icon: '🎪', t: 'The town car show is this weekend', d: 180, msg: 'Lots of foot traffic past the lot.' }
  ];
  var FEES = { compact: 400, truck: 600, luxury: 900 };
  /* Dealer of the Month: ends well above the starting money AND mistakes cost $800 or less. Steady Lot: at or above the starting money. Otherwise Fixer-Upper. */
  var RATE_FULL = START, RATE_TOP = START + 6000, RATE_LOST = 800;
  function rating(cash, lost) { return cash >= RATE_TOP && lost <= RATE_LOST ? 3 : cash >= RATE_FULL ? 2 : 1; }
  /* what a mistake cost on one decision = money the right answer would have made minus the money this answer made */
  function lostOf(t, pick) {
    var best = items(t, t.rev ? { v: t.best, ok: true } : t.ch[0]), got = items(t, pick), b = 0, g = 0;
    best.forEach(function (x) { b += x.a; }); got.forEach(function (x) { g += x.a; }); return Math.max(0, b - g);
  }
  var RATE = { 3: ['Dealer of the Month', '🏆', 'Your lot made a strong profit and kept mistakes small. The owners want you to open a second lot.'], 2: ['Steady Lot', '🚗', 'You kept the lot in the black. Next month you can plan with confidence.'], 1: ['Fixer-Upper', '🔧', 'The money ran short this time. Look at the money lines you lost and try the month again.'] };

  /* a whole month played by a policy (for the checker): pickOk(step) → true plays the right answer */
  function simulate(seed, pickOk, bets) {
    var r = R(seed), cash = START, log = [], lost = 0;
    for (var s = 0; s < 4; s++) {
      var T = typeInfo(s), tot = -FEES[SLOTS[s].type];
      STEPS.forEach(function (S) {
        var kid = r.p(S.kinds), t = makeTask(kid, r.i(1, 1e9), s), ok = pickOk(S.id), pick = ok ? t.ch[0] : t.ch[1 + (r.i(0, 2))];
        if (t.rev) pick = ok ? { v: t.best, ok: true } : { v: pick.v, ok: false };
        items(t, pick).forEach(function (it) { tot += it.a; }); lost += lostOf(t, pick);
      });
      var ev = EVENTS[r.i(0, EVENTS.length - 1)]; tot += ev.d;
      cash += tot; if (cash < 0) cash = 0; log.push(tot);
    }
    return { cash: cash, log: log, lost: lost };
  }

  /* ---------- UI ---------- */
  var CSS = '.ss-wrap{max-width:1100px}.ss-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap}' +
    '.ss-cash{font-size:34px;font-weight:900;color:#f5c537;letter-spacing:.5px}.ss-dots{display:flex;gap:8px;margin:6px 0}.ss-dots span{width:14px;height:14px;border-radius:50%;background:var(--k-idle-bg);border:2px solid var(--k-line)}.ss-dots .on{background:#f5c537;border-color:#8a6500}.ss-dots .cur{outline:3px solid var(--k-accent);outline-offset:2px}' +
    '.ss-play{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}@media(max-width:860px){.ss-play{grid-template-columns:1fr}}' +
    '.ss-svg{width:100%;height:auto;max-height:340px;display:block;border-radius:10px}' +
    '.ss-shows{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.ss-show{background:var(--k-surface);border:1px solid var(--k-line);border-radius:12px;padding:14px 16px}.ss-show.now{border-color:var(--k-accent);box-shadow:0 0 0 2px var(--k-accent-soft)}' +
    '.ss-show b{font-size:18px;display:block}.ss-show small{color:var(--k-mute)}' +
    '.ss-pick label{display:block;font-weight:800;margin:10px 0 4px}.ss-pick select{font:inherit;min-height:44px;padding:6px 8px;border-radius:8px;background:var(--k-surface2);color:var(--k-ink);border:2px solid var(--k-line);width:100%;max-width:420px}' +
    '.ss-tab{border-collapse:collapse;width:100%;margin:8px 0}.ss-tab td{padding:6px 8px;border-bottom:1px solid var(--k-line)}.ss-tab td:last-child{text-align:right;font-weight:800;white-space:nowrap}.ss-tab .pos{color:var(--k-good)}.ss-tab .neg{color:var(--k-bad)}.ss-tab tr.tot td{border-top:3px solid var(--k-line);font-size:19px}' +
    '.ss-ev{display:flex;gap:12px;align-items:flex-start;background:var(--k-surface2);border:1px solid var(--k-line);border-radius:12px;padding:12px 14px;margin:10px 0}.ss-ev .ei{font-size:30px}.ss-ev.good{border-left:6px solid var(--k-good)}.ss-ev.bad{border-left:6px solid var(--k-bad)}' +
    '.ss-sol{margin:8px 0 0;padding-left:22px}.ss-sol li{margin:2px 0}.ss-bet{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.ss-big{font-size:44px}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function store(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function say(t) { try { var s = window.speechSynthesis; s.cancel(); s.speak(new SpeechSynthesisUtterance(strip(t).replace(/−/g, 'minus '))); } catch (e) {} }
  function dots(c) { var h = '<div class="ss-dots" role="img" aria-label="Week ' + Math.min(4, c.show + 1) + ' of 4">'; for (var i = 0; i < 4; i++) h += '<span class="' + (i < c.show ? 'on' : i === c.show ? 'cur' : '') + '"></span>'; return h + '</div>'; }

  function mount(el, ctx) {
    ctx = ctx || {};
    if (!document.getElementById('ss-css')) { var st0 = document.createElement('style'); st0.id = 'ss-css'; st0.textContent = CSS; document.head.appendChild(st0); }
    var st = load(); st.history = st.history || [];
    function saveSpot(where) { if (ctx.save) ctx.save({ href: '#/carlot', label: 'Car Lot', where: where, u: 1 }); }
    function bar(label) { return '<div class="k-bar"><a class="k-btn k-tertiary" href="#/">← All Units</a><span class="k-name"><b>Car Lot</b>' + (label ? ' · ' + label : '') + '</span></div>'; }
    function cashHTML() { return '<span class="ss-cash" role="status" aria-label="Cash: ' + $(st.cur.cash) + '">' + $(st.cur.cash) + '</span>'; }

    /* start screen: choose the four titles */
    function home() {
      var c = st.cur;
      saveSpot(c ? 'Week ' + Math.min(4, c.show + 1) + ' of 4 · ' + $(c.cash) : 'Open the lot');
      var last = st.history[st.history.length - 1];
      if (c) {
        var h = '<div class="ss-wrap">' + bar('Month in progress') + '<h2>🚗 Car Lot</h2><div class="card"><div class="ss-top"><div><div class="label">Cash</div>' + cashHTML() + '</div><div><div class="label">Week</div>' + dots(c) + '</div></div></div>' +
          '<div class="label sec">Your four cars</div><div class="ss-shows">' + SLOTS.map(function (S, i) {
            var done = i < c.show, now = i === c.show;
            return '<div class="ss-show' + (now ? ' now' : '') + '"><span style="font-size:26px">' + S.icon + '</span><b>' + esc(S.titles[c.titles[i]]) + '</b><small>' + S.name + (done ? ' · done ' + sgn(c.totals[i]) : now ? ' · next up' : '') + '</small></div>';
          }).join('') + '</div>' +
          '<div class="k-next" style="margin-top:20px"><p class="k-why">' + (c.show >= 4 ? 'The month is over. See how it went.' : 'Up next: ' + esc(SLOTS[c.show].titles[c.titles[c.show]]) + '. Five decisions, then the weekly results.') + '</p><div class="row">' +
          '<a class="k-btn k-primary" href="#/carlot/play">' + (c.step || c.bet !== undefined ? 'Resume the Week' : c.show >= 4 ? 'See My Month' : 'Start Week ' + (c.show + 1)) + '</a>' +
          '<button class="k-btn k-tertiary" id="ssNew">Start a New Month</button></div></div><p class="mute" style="font-size:14px">Your month is saved in this browser only. All the money is made up. Logos belong to their companies: these are simple drawings made for learning.</p></div>';
        el.innerHTML = h;
        el.querySelector('#ssNew').onclick = function () { if (confirm('Start a new month? This one will be lost.')) { st.cur = null; store(st); home(); } };
        return;
      }
      var r = R(Date.now() & 0x7fffffff);
      el.innerHTML = '<div class="ss-wrap">' + bar('') + '<h2>🚗 Car Lot</h2>' +
        '<div class="card"><p>You just took over a small <b>used-car lot</b>. You have <b>$20,000</b> and four weeks. Each week a different car rolls in, and you make five decisions: its value, the sticker price, the financing, the fuel costs, and the logo on the sign. Good math keeps the lot in the black. A mistake costs money. Surprises happen, too.</p><p class="mute" style="font-size:14px">The badges are simple drawings of real car logos, made for learning. Logos belong to their companies.</p>' +
        (last ? '<p class="mute">Last month: ' + RATE[last.rating][1] + ' ' + RATE[last.rating][0] + ' · finished with ' + $(last.cash) + '</p>' : '') + '</div>' +
        '<div class="card ss-pick"><div class="label">Pick your four cars</div>' + SLOTS.map(function (S, i) {
          return '<label for="ssT' + i + '">' + S.icon + ' ' + S.name + '</label><select id="ssT' + i + '">' + S.titles.map(function (t, k) { return '<option value="' + k + '"' + (k === r.i(0, S.titles.length - 1) && false ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>';
        }).join('') + '<p class="mute" style="margin-top:12px;font-size:14px">Only the make names and simple badge drawings are used. The cars, prices, and rates are made up.</p></div>' +
        '<div class="k-next"><p class="k-why">Ready to open the lot?</p><div class="row"><button class="k-btn k-primary" id="ssGo">Open the Lot</button><button class="k-btn k-secondary" id="ssRand">Surprise Me</button></div></div></div>';
      SLOTS.forEach(function (S, i) { el.querySelector('#ssT' + i).value = r.i(0, S.titles.length - 1); });
      el.querySelector('#ssRand').onclick = function () { SLOTS.forEach(function (S, i) { el.querySelector('#ssT' + i).value = Math.floor(Math.random() * S.titles.length); }); };
      el.querySelector('#ssGo').onclick = function () {
        st.cur = { titles: SLOTS.map(function (S, i) { return +el.querySelector('#ssT' + i).value; }), show: 0, cash: START, lost: 0, totals: [], step: 0, bet: undefined, items: [], seed: (Date.now() & 0x7fffffff), ev: null };
        store(st); location.hash = '#/carlot/play'; if (location.hash === '#/carlot/play') play();
      };
    }

    function curSlot() { return SLOTS[st.cur.show]; }
    function title() { return curSlot().titles[st.cur.titles[st.cur.show]]; }
    function stepSeed(i) { return st.cur.seed + st.cur.show * 1009 + i * 7919; }
    function stepKind(i) { var r = R(stepSeed(i) + 5); return r.p(STEPS[i].kinds); }

    function play() {
      var c = st.cur; if (!c) return home();
      if (c.show >= 4) return finale();
      if (c.bet === undefined) return betScreen();
      if (c.step >= 5) return bonus();
      showTask(c.step, null);
    }
    function head(sub) {
      var c = st.cur;
      return bar('Week ' + (c.show + 1) + ' of 4') + '<div class="ss-top" style="margin:4px 0 8px"><div><div class="label">Cash</div>' + cashHTML() + '</div><div><div class="label">' + curSlot().icon + ' ' + esc(title()) + '</div>' + dots(c) + '</div></div>' + (sub || '');
    }
    function betScreen() {
      var c = st.cur; saveSpot('Week ' + (c.show + 1) + ' of 4 · ' + title());
      el.innerHTML = '<div class="ss-wrap">' + head() + '<h2>' + curSlot().icon + ' ' + esc(title()) + '</h2>' +
        '<div class="card"><p>Before you plan this ' + typeInfo(c.show).t + ', do you want to put money into a <b>mystery car deal</b>? (A car from an auction, sold as is.) After this week’s five decisions you answer one bonus question. <b>Right:</b> you win your money back <b>double</b>. <b>Wrong:</b> you lose only the money you put in.</p>' +
        '<div class="ss-bet"><button class="k-btn k-primary" data-b="0">No Mystery Deal</button><button class="k-btn k-secondary" data-b="200">Put in $200</button><button class="k-btn k-secondary" data-b="400">Put in $400</button></div>' +
        '<p class="mute" style="font-size:14px">This is only ever your own money. Skipping it is a fine choice.</p></div></div>';
      [].forEach.call(el.querySelectorAll('[data-b]'), function (b) { b.onclick = function () { c.bet = +b.dataset.b; if (c.bet > c.cash - 1500) c.bet = 0; c.step = 0; c.items = []; store(st); play(); }; });
    }
    function showTask(i, prac) {
      var c = st.cur, S = STEPS[i], kid = prac ? prac[0] : stepKind(i), seed = prac ? prac[1] : stepSeed(i), t = makeTask(kid, seed, c.show, title());
      var order = R(seed + 77).sh([0, 1, 2, 3]);
      saveSpot(S.name + ' · week ' + (c.show + 1) + ' of 4');
      el.innerHTML = '<div class="ss-wrap">' + head() + '<h2>' + S.icon + ' ' + S.name + '</h2><div class="k-track"><i style="width:' + (c.step / 5 * 100) + '%"></i></div><p class="mute" style="margin:4px 0">Decision ' + (c.step + 1) + ' of 5 · ' + S.skill + '</p>' +
        '<div class="ss-play"><div class="card" id="ssScene">' + t.scene() + '</div><div class="card">' + (prac ? '<span class="k-status" style="margin-bottom:8px;display:inline-block">Practice: this one does not change your money</span>' : '') +
        '<p class="k-q">' + t.q + '</p><button class="k-spk" id="ssSay" type="button">🔊 <span>Read Aloud</span></button><div id="ssOpts" style="margin-top:10px">' +
        order.map(function (k, j) { return '<button class="k-opt" data-k="' + k + '"><span class="k-l">' + 'ABCD'[j] + '</span><span>' + t.ch[k].t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div><div id="ssFb" aria-live="polite"></div></div></div></div>';
      el.querySelector('#ssSay').onclick = function () { say(t.q); };
      [].forEach.call(el.querySelectorAll('.k-opt'), function (b) {
        b.onclick = function () {
          var pick = t.ch[+b.dataset.k], ok = !!pick.ok, its = items(t, t.rev ? { v: pick.v === undefined ? t.best : pick.v, ok: ok } : pick), tot = 0;
          if (el.querySelector('#ssOpts').dataset.done) return; el.querySelector('#ssOpts').dataset.done = 1;
          its.forEach(function (x) { tot += x.a; });
          [].forEach.call(el.querySelectorAll('.k-opt'), function (bb) { bb.disabled = true; var ch = t.ch[+bb.dataset.k]; if (ch.ok) { bb.classList.add('k-right'); bb.querySelector('.k-mark').textContent = '✓ Correct'; } else if (bb === b) { bb.classList.add('k-wrong'); bb.querySelector('.k-mark').textContent = '✗ Not this one'; } });
          if (!prac) { c.items = c.items.concat(its.map(function (x) { return { l: x.l, a: x.a }; })); c.step++; c.ok = (c.ok || 0) + (ok ? 1 : 0); c.lost = (c.lost || 0) + lostOf(t, t.rev ? { v: pick.v === undefined ? t.best : pick.v, ok: ok } : pick); store(st); }
          var money = prac ? '' : '<p class="k-line"><b>Money:</b> ' + its.map(function (x) { return esc(x.l) + ' ' + sgn(x.a); }).join(' · ') + '</p>';
          var right = t.ch[0], last = prac ? false : c.step >= 5;
          el.querySelector('#ssFb').innerHTML = '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (ok ? '✓ Correct!' : '✗ Not quite.') + '</p>' + (ok ? '' : '<p class="k-line"><b>' + pick.t + ':</b> ' + pick.why + '</p>') +
            '<p class="k-line"><b>The answer is ' + right.t + '.</b> ' + right.why + '</p>' + money + '<details' + (ok ? '' : ' open') + '><summary style="cursor:pointer;font-weight:700;margin-top:6px">Step by step</summary><ol class="ss-sol">' + t.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details>' +
            '<div class="k-actions">' + (!ok ? '<button class="k-btn k-primary" id="ssLike">Try One Like It</button>' : '') + '<button class="k-btn ' + (ok ? 'k-primary' : 'k-secondary') + '" id="ssNext">' + (prac ? 'Back to the Week' : last ? 'On to the Week’s Results' : 'Next Decision') + '</button></div></div>';
          if (ctx.voice) say((ok ? 'Correct. ' : 'Not quite. ') + right.why);
          var lk = el.querySelector('#ssLike'); if (lk) lk.onclick = function () { showTask(i, [kid, Math.floor(Math.random() * 1e9)]); };
          el.querySelector('#ssNext').onclick = function () { if (prac) return showTask(c.step >= 5 ? 4 : c.step, null); play(); };
        };
      });
    }
    var BONUS = ['v1', 'v2', 'p1', 'p2', 'f1', 'f2', 'u1', 'u2', 'g1', 'g2', 'g3'];
    function bonus() {
      var c = st.cur;
      if (!c.bet) return openingNight(0);
      var kid = BONUS[R(stepSeed(9)).i(0, BONUS.length - 1)], t = makeTask(kid, stepSeed(9) + 31, c.show, title()), order = R(stepSeed(9)).sh([0, 1, 2, 3]);
      saveSpot('Mystery deal bonus question · week ' + (c.show + 1));
      el.innerHTML = '<div class="ss-wrap">' + head() + '<h2>🎁 Mystery Deal Bonus Question</h2><p class="mute">You put in ' + $(c.bet) + '. Right: +' + $(c.bet * 2) + ' back. Wrong: you lose the ' + $(c.bet) + '.</p>' +
        '<div class="ss-play"><div class="card">' + t.scene() + '</div><div class="card"><p class="k-q">' + t.q + '</p><div id="ssOpts" style="margin-top:10px">' +
        order.map(function (k, j) { return '<button class="k-opt" data-k="' + k + '"><span class="k-l">' + 'ABCD'[j] + '</span><span>' + t.ch[k].t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div><div id="ssFb" aria-live="polite"></div></div></div></div>';
      [].forEach.call(el.querySelectorAll('.k-opt'), function (b) {
        b.onclick = function () {
          var pick = t.ch[+b.dataset.k], ok = !!pick.ok; if (el.querySelector('#ssOpts').dataset.done) return; el.querySelector('#ssOpts').dataset.done = 1;
          [].forEach.call(el.querySelectorAll('.k-opt'), function (bb) { bb.disabled = true; var ch = t.ch[+bb.dataset.k]; if (ch.ok) { bb.classList.add('k-right'); bb.querySelector('.k-mark').textContent = '✓ Correct'; } else if (bb === b) { bb.classList.add('k-wrong'); bb.querySelector('.k-mark').textContent = '✗ Not this one'; } });
          var gain = ok ? c.bet : -c.bet;
          el.querySelector('#ssFb').innerHTML = '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (ok ? '✓ The mystery deal paid off! ' + sgn(gain) : '✗ The mystery deal was a lemon. ' + sgn(gain)) + '</p>' + (ok ? '' : '<p class="k-line"><b>' + pick.t + ':</b> ' + pick.why + '</p>') + '<p class="k-line"><b>The answer is ' + t.ch[0].t + '.</b> ' + t.ch[0].why + '</p><details><summary style="cursor:pointer;font-weight:700">Step by step</summary><ol class="ss-sol">' + t.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details><div class="k-actions"><button class="k-btn k-primary" id="ssNext">On to Opening Night</button></div></div>';
          el.querySelector('#ssNext').onclick = function () { openingNight(gain); };
        };
      });
    }
    function openingNight(betGain) {
      var c = st.cur, r = R(stepSeed(11)), ev = EVENTS[r.i(0, EVENTS.length - 1)], fee = FEES[curSlot().type], its = c.items.slice();
      its.push({ l: 'Lot costs (rent and paperwork)', a: -fee });
      if (c.bet) its.push({ l: 'Mystery car deal', a: betGain });
      its.push({ l: ev.t, a: ev.d });
      var tot = 0; its.forEach(function (x) { tot += x.a; });
      var before = c.cash;
      if (before + tot < 0) { its.push({ l: 'The school board covers the shortfall', a: -(before + tot) }); tot = -before; }
      c.cash += tot; c.totals[c.show] = tot; c.show++; c.step = 0; c.bet = undefined; c.items = []; c.ok = 0; store(st);
      saveSpot('Week ' + c.show + ' done · ' + $(c.cash));
      el.innerHTML = '<div class="ss-wrap">' + bar('Week results') + '<h2>🎉 Week ' + c.show + ' Results: ' + esc(SLOTS[c.show - 1].titles[c.titles[c.show - 1]]) + '</h2>' +
        '<div class="ss-ev ' + (ev.d > 0 ? 'good' : 'bad') + '"><span class="ei">' + ev.icon + '</span><div><b>' + ev.t + '</b><br>' + ev.msg + ' <b>' + sgn(ev.d) + '</b></div></div>' +
        '<div class="card"><table class="ss-tab"><tbody>' + its.map(function (x) { return '<tr><td>' + esc(x.l) + '</td><td class="' + (x.a >= 0 ? 'pos' : 'neg') + '">' + sgn(x.a) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>This week</td><td class="' + (tot >= 0 ? 'pos' : 'neg') + '">' + sgn(tot) + '</td></tr></tbody></table><p>Cash: ' + $(before) + ' → <b>' + $(c.cash) + '</b></p></div>' +
        '<div class="k-next"><p class="k-why">' + (c.show >= 4 ? 'That was the last week. Time to see how the month went.' : 'Next up: ' + esc(SLOTS[c.show].titles[c.titles[c.show]]) + '.') + '</p><div class="row"><button class="k-btn k-primary" id="ssOn">' + (c.show >= 4 ? 'See My Month' : 'Start Week ' + (c.show + 1)) + '</button><a class="k-btn k-secondary" href="#/season">Month Overview</a></div></div></div>';
      el.querySelector('#ssOn').onclick = function () { location.hash = '#/carlot/play'; play(); window.scrollTo(0, 0); };
    }
    function finale() {
      var c = st.cur, k = rating(c.cash, c.lost || 0), best = 0; st.history.forEach(function (h) { best = Math.max(best, h.cash); });
      if (!c.done) { c.done = 1; st.history.push({ cash: c.cash, rating: k }); st.history = st.history.slice(-10); store(st); }
      saveSpot(RATE[k][0] + ' · ' + $(c.cash));
      el.innerHTML = '<div class="ss-wrap">' + bar('The month is over') + '<h2>' + RATE[k][1] + ' ' + RATE[k][0] + '</h2><div class="card k-results"><p class="k-score">Lot cash: <b>' + $(c.cash) + '</b></p><p class="k-sub">You started with ' + $(START) + '. ' + RATE[k][2] + '</p>' +
        '<table class="ss-tab"><tbody>' + SLOTS.map(function (S, i) { return '<tr><td>' + S.icon + ' ' + esc(S.titles[c.titles[i]]) + '</td><td class="' + (c.totals[i] >= 0 ? 'pos' : 'neg') + '">' + sgn(c.totals[i]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="mute">Money lost to mistakes this month: <b>' + $(Math.round(c.lost || 0)) + '</b>.<br>Dealer of the Month: finish with ' + $(RATE_TOP) + ' or more and lose ' + $(RATE_LOST) + ' or less to mistakes. Steady Lot: finish with ' + $(RATE_FULL) + ' or more.' + (best > c.cash ? ' Your best month: ' + $(best) + '.' : '') + '</p></div>' +
        '<div class="k-next"><p class="k-why">Recommended next: ' + (k === 3 ? 'try a different set of cars.' : 'run it again, and pay attention to the decisions that cost you money.') + '</p><div class="row"><button class="k-btn k-primary" id="ssAgain">Run Another Month</button><a class="k-btn k-secondary" href="#/">All Units</a></div></div></div>';
      el.querySelector('#ssAgain').onclick = function () { st.cur = null; store(st); location.hash = '#/carlot'; home(); };
    }
    var p = (location.hash.split('/')[2] || '');
    if (p === 'play') return play();
    home();
  }

  var api = { mount: mount, KINDS: KINDS, STEPS: STEPS, SLOTS: SLOTS, TYPE: TYPE, EVENTS: EVENTS, FEES: FEES, START: START, R: R, items: items, makeTask: makeTask, simulate: simulate, rating: rating, lostOf: lostOf, RATE_LOST: RATE_LOST, RATE_FULL: RATE_FULL, RATE_TOP: RATE_TOP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.A1CARLOT = api;
})();
