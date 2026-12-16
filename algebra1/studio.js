/* 🎮 Level Up Studio (Colleen 2026-12-14: student-interest math games; rules approved in dev/level-up-studio-plan.html).
   Solo, Platformer genre first. Seven jobs (one skill each; Speedrun added 2026-12-15), five tasks per job, numbers change every play.
   Launch Day draws 3 events; job stars bound the result (all 3★ → never below 4★; nothing done → never above 3★).
   Loaded only when #/studio opens (app.js). Plain ES5. Everything is drawn in code: our own hero (Bit) and studio lead (Dev).
   window.A1STUDIO.mount(el, ctx)   ctx = { save(spot), voice: bool }
   Node: module.exports = { JOBS, KINDS, R, launch } for _tools/test-studio.js */
(function () {
  var KEY = 'aslcool-algebra1-studio-v1';

  /* ---------- small helpers ---------- */
  function R(seed) {
    var s = (seed >>> 0) || 1;
    function f() { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    return { f: f, i: function (a, b) { return a + Math.floor(f() * (b - a + 1)); }, p: function (a) { return a[Math.floor(f() * a.length)]; },
      sh: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; } };
  }
  function n(v) { v = Math.round(v * 100) / 100; return v < 0 ? '−' + (-v) : String(v); }
  function P(x, y) { return '(' + n(x) + ', ' + n(y) + ')'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function fr(a, b) { var g = gcd(a, b); a /= g; b /= g; return b === 1 ? String(a) : a + '/' + b; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function strip(s) { return String(s).replace(/<[^>]+>/g, ''); }
  /* first n candidates whose text differs from the answer and each other: cands = [[text, why], ...] */
  function pickW(ans, cands, k) {
    var seen = {}, out = []; seen[strip(ans)] = 1; k = k || 3;
    for (var i = 0; i < cands.length && out.length < k; i++) { var t = strip(cands[i][0]); if (seen[t] || /NaN|undefined|Infinity/.test(t)) continue; seen[t] = 1; out.push({ t: cands[i][0], why: cands[i][1], pt: cands[i][2] }); }
    return out.length === k ? out : null;
  }
  function task(q, ans, why, wrongs, sol, scene, extra) {
    if (!wrongs) return null;
    var o = { q: q, ch: [{ t: ans.t, why: why, ok: true, pt: ans.pt }].concat(wrongs), sol: sol, scene: scene };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }

  /* ---------- drawing ---------- */
  var SKY = '<defs><linearGradient id="lsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f6b"/><stop offset="1" stop-color="#5a4f9e"/></linearGradient></defs>';
  function bit(x, y, s, extra, cls) {      // Bit, the hero: a small square robot (feet at x, y); the inner group carries any animation
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><g class="ls-bit ' + (cls || '') + '"' + (extra || '') + '><rect x="-9" y="-22" width="18" height="18" rx="4" fill="#4fd1c5" stroke="#0b2b29" stroke-width="2"/>' +
      '<rect x="-5" y="-17" width="4" height="5" rx="1" fill="#0b2b29"/><rect x="2" y="-17" width="4" height="5" rx="1" fill="#0b2b29"/><line x1="0" y1="-22" x2="0" y2="-28" stroke="#0b2b29" stroke-width="2"/><circle cx="0" cy="-29" r="2.5" fill="#f5c537"/>' +
      '<rect x="-8" y="-4" width="5" height="4" rx="1" fill="#0b2b29"/><rect x="3" y="-4" width="5" height="4" rx="1" fill="#0b2b29"/></g></g>';
  }
  function coin(x, y, cls) { return '<g class="' + (cls || '') + '"><circle cx="' + x + '" cy="' + y + '" r="8" fill="#f5c537" stroke="#8a6500" stroke-width="2"/><rect x="' + (x - 1.5) + '" y="' + (y - 4) + '" width="3" height="8" rx="1" fill="#8a6500"/></g>'; }
  function plat(x, y, w, cls) { return '<g class="' + (cls || '') + '"><rect x="' + (x - w / 2) + '" y="' + (y - 5) + '" width="' + w + '" height="10" rx="3" fill="#a685f2" stroke="#2c1d63" stroke-width="2"/></g>'; }
  function spike(x, y, cls) { return '<g class="' + (cls || '') + '"><path d="M' + (x - 10) + ' ' + (y + 7) + ' L' + (x - 5) + ' ' + (y - 8) + ' L' + x + ' ' + (y + 7) + ' L' + (x + 5) + ' ' + (y - 8) + ' L' + (x + 10) + ' ' + (y + 7) + 'Z" fill="#f2668b" stroke="#5c0f25" stroke-width="2"/></g>'; }
  function gem(x, y, c) { return '<path d="M' + (x - 7) + ' ' + y + ' L' + x + ' ' + (y - 8) + ' L' + (x + 7) + ' ' + y + ' L' + x + ' ' + (y + 9) + 'Z" fill="' + c + '" stroke="#111" stroke-width="1.5"/>'; }
  function chest(x, y, gold) { return '<g><rect x="' + (x - 12) + '" y="' + (y - 9) + '" width="24" height="17" rx="3" fill="' + (gold ? '#f5c537' : '#9a6a3a') + '" stroke="#3b2210" stroke-width="2"/><line x1="' + (x - 12) + '" y1="' + (y - 2) + '" x2="' + (x + 12) + '" y2="' + (y - 2) + '" stroke="#3b2210" stroke-width="2"/><rect x="' + (x - 2.5) + '" y="' + (y - 4) + '" width="5" height="5" fill="#3b2210"/></g>'; }
  function lbl(x, y, t, anchor, size, col) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + Math.max(size || 13, 13) + '" font-weight="700" fill="' + (col || '#fff') + '" font-family="system-ui,sans-serif">' + esc(t) + '</text>'; }
  function svg(w, h, body, alt) { return '<svg class="ls-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(alt) + '">' + body + '</svg>'; }

  /* Map Maker grid: −6..6 both ways */
  function GX(x) { return 30 + (x + 6) * 25; }
  function GY(y) { return 30 + (6 - y) * 25; }
  function grid(items, tap) {
    var b = '<rect width="360" height="360" rx="10" fill="#171a36"/>';
    for (var i = -6; i <= 6; i++) {
      b += '<line x1="' + GX(i) + '" y1="' + GY(-6) + '" x2="' + GX(i) + '" y2="' + GY(6) + '" stroke="' + (i ? '#2e3364' : '#8a90c4') + '" stroke-width="' + (i ? 1 : 2) + '"/>';
      b += '<line x1="' + GX(-6) + '" y1="' + GY(i) + '" x2="' + GX(6) + '" y2="' + GY(i) + '" stroke="' + (i ? '#2e3364' : '#8a90c4') + '" stroke-width="' + (i ? 1 : 2) + '"/>';
      if (i && i % 2 === 0) b += lbl(GX(i), GY(0) + 15, n(i), 'middle', 10, '#b4b9d6') + lbl(GX(0) - 8, GY(i) + 4, n(i), 'end', 10, '#b4b9d6');
    }
    b += lbl(GX(6) + 8, GY(0) + 4, 'x', 'start', 12, '#b4b9d6') + lbl(GX(0), GY(6) - 8, 'y', 'middle', 12, '#b4b9d6');
    items.forEach(function (o) { b += o; });
    if (tap) for (var x = -6; x <= 6; x++) for (var y = -6; y <= 6; y++) b += '<circle class="ls-tap" data-x="' + x + '" data-y="' + y + '" cx="' + GX(x) + '" cy="' + GY(y) + '" r="10" fill="transparent"/>';
    return b;
  }
  function thing(kind, x, y, cls) {
    var X = GX(x), Y = GY(y);
    if (kind === 'coin') return coin(X, Y, cls);
    if (kind === 'plat') return plat(X, Y, 40, cls);
    if (kind === 'spike') return spike(X, Y, cls);
    if (kind === 'ghost') return '<circle class="' + (cls || '') + '" cx="' + X + '" cy="' + Y + '" r="13" fill="none" stroke="#3ecf8e" stroke-width="3" stroke-dasharray="5 4"/>';
    if (kind === 'from') return '<circle cx="' + X + '" cy="' + Y + '" r="13" fill="none" stroke="#b4b9d6" stroke-width="2" stroke-dasharray="2 4"/>';
    return '';
  }
  function mapScene(kind, from, target, what) {
    return function (pick) {
      var items = [];
      if (from) items.push(thing('from', from[0], from[1]), thing(kind, from[0], from[1], pick ? 'ls-fade' : ''));
      if (pick) {
        var ok = pick.pt && pick.pt[0] === target[0] && pick.pt[1] === target[1];
        items.push(thing('ghost', target[0], target[1]));
        if (pick.pt) items.push(thing(kind, pick.pt[0], pick.pt[1], 'ls-pop'));
        items.push(bit(GX(target[0]), GY(target[1]) - (kind === 'plat' ? 5 : 0), 1, ' style="--dy:' + (ok ? -18 : 40) + 'px"', ok ? 'ls-hop' : 'ls-fall'));
        if (ok) items.push(lbl(GX(target[0]), GY(target[1]) - 34, '✓', 'middle', 18, '#3ecf8e'));
      }
      return svg(360, 360, grid(items, !pick), 'A coordinate grid from −6 to 6.' + (from ? ' The ' + what + ' starts at ' + P(from[0], from[1]) + '.' : '') + (pick ? ' The dashed green circle marks ' + P(target[0], target[1]) + '.' : ''));
    };
  }

  /* side view of a jump: h(t) = −16t² + vt, horizontal speed s ft/s */
  function jumpScene(v, s, o) {
    o = o || {};
    return function (pick) {
      var T = v / 16, H = v * v / 64, D = s * T, maxX = Math.max(D, o.plats ? o.plats[o.plats.length - 1] : 0) + 3, maxY = Math.max(H, o.wall || 0, o.line || 0) + 6;
      var W = 520, Hh = 300, gy = 260, x0 = 40;
      function X(d) { return x0 + d / maxX * (W - 70); }
      function Y(h) { return gy - h / maxY * (gy - 30); }
      var b = SKY + '<rect width="' + W + '" height="' + Hh + '" rx="10" fill="url(#lsSky)"/><rect x="0" y="' + gy + '" width="' + W + '" height="' + (Hh - gy) + '" fill="#2f7a4f"/>';
      if (o.wall != null) b += '<rect x="' + (X(D / 2) - 9) + '" y="' + Y(o.wall) + '" width="18" height="' + (gy - Y(o.wall)) + '" fill="#9a6a3a" stroke="#3b2210" stroke-width="2"/>' + lbl(X(D / 2) + 14, Y(o.wall) + 14, o.wall + ' ft', 'start', 13);
      (o.plats || []).forEach(function (d) { b += plat(X(d), gy - 4, 34) + lbl(X(d), gy + 24, d + ' ft', 'middle', 12); });
      var vv = pick && pick.v ? pick.v : v, TT = vv / 16, HH = vv * vv / 64, DD = s * TT;
      if (pick) {
        if (o.line != null && pick.y != null) b += '<line x1="20" x2="' + (W - 10) + '" y1="' + Y(pick.y) + '" y2="' + Y(pick.y) + '" stroke="#f5c537" stroke-width="2" stroke-dasharray="6 5"/>' + lbl(W - 12, Y(pick.y) - 6, 'your answer: ' + pick.y + ' ft', 'end', 12, '#ffe49a');
        var bonk = o.wall != null && HH <= o.wall, endD = bonk ? D / 2 - 9 / (W - 70) * maxX : DD;
        var cx = X(endD / 2), cy = bonk ? Y(Math.min(HH, o.wall) * 0.9) : gy - 2 * (gy - Y(HH));
        var path = bonk ? 'M' + X(0) + ' ' + gy + ' Q' + X(endD / 2) + ' ' + (gy - 2 * (gy - Y(HH))) + ' ' + (X(D / 2) - 12) + ' ' + Y(HH * 0.6) : 'M' + X(0) + ' ' + gy + ' Q' + cx + ' ' + cy + ' ' + X(DD) + ' ' + gy;
        b += '<path d="' + path + '" fill="none" stroke="#f5c537" stroke-width="3" stroke-dasharray="4 6" class="ls-draw"/>';
        b += '<g>' + bit(0, 0) + '<animateMotion dur="1.4s" fill="freeze" path="' + path + '"/></g>';
        if (bonk) b += lbl(X(D / 2) - 14, Y(HH * 0.6) - 18, 'BONK!', 'end', 15, '#ffc2d2');
        else if (o.wall == null && o.line == null) b += lbl(X(DD), gy - 30, '⬇ lands at t = ' + n(TT) + ' s', 'middle', 12, '#ffe49a') + lbl(X(DD / 2), cy / 2 + gy / 2 - 12, 'top at t = ' + n(TT / 2) + ' s', 'middle', 12, '#ffe49a');
      } else b += bit(X(0), gy);
      return svg(W, Hh, b, 'Side view: Bit stands on the ground, ready to jump.' + (o.wall != null ? ' A wall ' + o.wall + ' feet tall is in the way.' : '') + (o.plats ? ' Platforms sit at ' + o.plats.join(', ') + ' feet.' : ''));
    };
  }

  function bars(series, labels, alt, opt) {      // series: [{name, color, vals}]
    opt = opt || {};
    return function (pick) {
      var W = 520, H = 300, max = 0, k = series[0].vals.length;
      series.forEach(function (s) { s.vals.forEach(function (v) { if (v != null && v > max) max = v; }); });
      if (opt.extraMax) max = Math.max(max, opt.extraMax);
      var b = '<rect width="' + W + '" height="' + H + '" rx="10" fill="#171a36"/><line x1="40" y1="250" x2="' + (W - 16) + '" y2="250" stroke="#8a90c4" stroke-width="2"/>';
      var gw = (W - 70) / k, bw = Math.min(42, gw / series.length - 6);
      for (var i = 0; i < k; i++) {
        series.forEach(function (s, j) {
          var v = s.vals[i], x = 48 + i * gw + j * (bw + 4);
          if (v == null) { b += lbl(x + bw / 2, 240, '?', 'middle', 22, '#f5c537'); return; }
          var h = v / max * 200;
          b += '<rect class="' + (pick ? 'ls-grow' : '') + '" x="' + x + '" y="' + (250 - h) + '" width="' + bw + '" height="' + h + '" rx="3" fill="' + s.color + '"/>' + lbl(x + bw / 2, 244 - h, n(v), 'middle', 11);
        });
        b += lbl(48 + i * gw + (series.length * (bw + 4)) / 2, 270, labels[i], 'middle', 12, '#b4b9d6');
      }
      if (series.length > 1) series.forEach(function (s, j) { b += '<rect x="' + (50 + j * 150) + '" y="14" width="14" height="14" rx="3" fill="' + s.color + '"/>' + lbl(70 + j * 150, 26, s.name, 'start', 13); });
      if (opt.caption) b += lbl(W / 2, 292, opt.caption, 'middle', 12, '#b4b9d6');
      return svg(W, H, b, alt);
    };
  }

  function shelf(items, alt) {      // items: [{icon:'skin'|'pow', price}]
    return function () {
      var W = 520, H = 220, b = '<rect width="' + W + '" height="' + H + '" rx="10" fill="#22264a"/><rect x="20" y="150" width="' + (W - 40) + '" height="12" rx="3" fill="#9a6a3a"/>' + lbl(W / 2, 34, '🛒  THE SHOP', 'middle', 18);
      items.forEach(function (it, i) {
        var x = 120 + i * 280 / Math.max(1, items.length - 1) * (items.length > 1 ? 1 : 0) + (items.length === 1 ? 140 : 0);
        if (it.icon === 'skin') b += '<g transform="translate(' + x + ',150)">' + bit(0, 0, 2.6).replace('#4fd1c5', '#f2668b') + '</g>';
        else b += '<g transform="translate(' + x + ',118)"><circle r="22" fill="#f5c537" stroke="#8a6500" stroke-width="3"/><path d="M-6 -12 L6 -12 L-2 2 L8 2 L-6 16 L-2 4 L-10 4Z" fill="#8a6500"/></g>';
        b += '<rect x="' + (x - 62) + '" y="172" width="124" height="30" rx="8" fill="#fff"/>' + lbl(x, 192, it.name + ': ' + it.price + ' coins', 'middle', 12, '#22264a');
      });
      return svg(W, H, b, alt);
    };
  }

  function dots(vals, alt, line) {      // play-tester scores as a dot plot (0..100) or a scatter with a line
    return function (pick) {
      var W = 520, H = 230, b = '<rect width="' + W + '" height="' + H + '" rx="10" fill="#171a36"/>';
      if (!line) {
        b += '<line x1="30" y1="170" x2="490" y2="170" stroke="#8a90c4" stroke-width="2"/>';
        for (var t = 0; t <= 100; t += 10) b += '<line x1="' + (30 + t * 4.6) + '" y1="166" x2="' + (30 + t * 4.6) + '" y2="174" stroke="#8a90c4"/>' + lbl(30 + t * 4.6, 192, t, 'middle', 11, '#b4b9d6');
        var stack = {};
        vals.forEach(function (v) { stack[v] = (stack[v] || 0) + 1; b += '<circle cx="' + (30 + v * 4.6) + '" cy="' + (170 - 14 * stack[v]) + '" r="6" fill="' + (v < 20 ? '#f2668b' : '#4fd1c5') + '"/>'; });
        b += lbl(W / 2, 30, 'Play-tester scores', 'middle', 14) + lbl(W / 2, 216, 'Score out of 100', 'middle', 11, '#b4b9d6');
      } else {
        var m = line[0], c = line[1];
        b += '<line x1="50" y1="190" x2="500" y2="190" stroke="#8a90c4" stroke-width="2"/><line x1="50" y1="20" x2="50" y2="190" stroke="#8a90c4" stroke-width="2"/>';
        for (var x = 0; x <= 40; x += 10) b += lbl(50 + x * 11, 206, x, 'middle', 11, '#b4b9d6');
        function sy(y) { return 190 - y / 130 * 170; }
        vals.forEach(function (p) { b += '<circle cx="' + (50 + p[0] * 11) + '" cy="' + sy(p[1]) + '" r="5" fill="#4fd1c5"/>'; });
        b += '<line x1="50" y1="' + sy(c) + '" x2="' + (50 + 40 * 11) + '" y2="' + sy(c + 40 * m) + '" stroke="#f5c537" stroke-width="2.5"/>';
        b += lbl(280, 224, 'Minutes played', 'middle', 11, '#b4b9d6') + lbl(60, 16, 'Score', 'start', 11, '#b4b9d6');
      }
      return svg(W, H, b, alt);
    };
  }

  function chestScene(k, label) {
    return function (pick) {
      var W = 520, H = 230, b = '<rect width="' + W + '" height="' + H + '" rx="10" fill="#171a36"/>';
      if (!pick) {
        for (var i = 0; i < 5; i++) b += '<g transform="translate(' + (90 + i * 85) + ',120) scale(2)">' + chest(0, 0, false) + '</g>';
        b += lbl(W / 2, 40, label, 'middle', 16, '#ffe49a');
        return svg(W, H, b, 'Five treasure chests. ' + label);
      }
      var rr = R(k * 7919 + 13), got = 0;      // a fixed-looking but honest 100-chest simulation
      for (var j = 0; j < 100; j++) { var g = rr.f() < 1 / k; if (g) got++; b += '<g transform="translate(' + (34 + (j % 20) * 24) + ',' + (30 + Math.floor(j / 20) * 30) + ') scale(.75)">' + chest(0, 0, g) + '</g>'; }
      b += lbl(W / 2, 200, 'We opened 100 chests: ' + got + ' rare (gold). The math predicts about ' + n(100 / k) + '.', 'middle', 13, '#ffe49a');
      return svg(W, H, b, 'A grid of 100 opened chests; ' + got + ' are gold rares, close to the predicted ' + n(100 / k) + '.');
    };
  }

  /* ---------- the jobs ---------- */
  var JOBS = [
    { id: 'map', icon: '🗺️', name: 'Map Maker', skill: 'Coordinates and transformations', lesson: 'Geometry + Algebra 1', dev: 'Our level is a grid. Put things where they belong, or Bit falls.' },
    { id: 'jump', icon: '🦘', name: 'The Jump', skill: 'Quadratics: h(t) = −16t² + vt', lesson: '8.1–8.4', dev: 'Bit’s jump is a parabola. Get the physics right so the jumps feel fair.' },
    { id: 'xp', icon: '⭐', name: 'XP Curve', skill: 'Linear vs. exponential', lesson: '4.x and 6.4', dev: 'How much XP each level needs decides if the game feels fast or grindy.' },
    { id: 'loot', icon: '💎', name: 'Loot Drops', skill: 'Probability', lesson: 'Statistics', dev: 'Players love rare drops, but only if the chances are honest.' },
    { id: 'shop', icon: '🛒', name: 'The Shop', skill: 'Systems and inequalities', lesson: 'Units 3 and 5', dev: 'Price the shop so players can afford things and we still pay the bills.' },
    { id: 'review', icon: '📊', name: 'Review Day', skill: 'Statistics: mean, median, range, best fit', lesson: 'Statistics', dev: 'Play-testers scored the game. Read the numbers like a pro.' },
    { id: 'speed', icon: '⏱️', name: 'Speedrun', skill: 'Rates: d = rt, slope as speed', lesson: 'Units 1, 4, and 5', dev: 'Speedrunners race our levels for world records. Make sure the timer math is right.' }
  ];
  var KINDS = {};
  function K(id, job, gen) { KINDS[id] = { id: id, job: job, gen: gen }; }
  function dir(h, a, b) { return h > 0 ? Math.abs(h) + ' ' + a : Math.abs(h) + ' ' + b; }

  /* Map Maker */
  K('m1', 'map', function (r) {
    var a = r.i(-5, 5), b = r.i(-5, 5); if (!a || !b || a === b || a === -b) return null;
    return task('Put the coin at ' + P(a, b) + '. Tap the spot on the grid, or pick it below.', { t: P(a, b), pt: [a, b] }, 'Go ' + dir(a, 'right', 'left') + ' (x first), then ' + dir(b, 'up', 'down') + ' (y).',
      pickW(P(a, b), [[P(b, a), 'That swaps x and y. The first number is always left/right.', [b, a]], [P(-a, b), 'The x sign flipped: ' + n(a) + ' means ' + dir(a, 'right', 'left') + '.', [-a, b]], [P(a, -b), 'The y sign flipped: ' + n(b) + ' means ' + dir(b, 'up', 'down') + '.', [a, -b]]]),
      ['Start at the origin (0, 0).', 'x = ' + n(a) + ': move ' + dir(a, 'right', 'left') + '.', 'y = ' + n(b) + ': move ' + dir(b, 'up', 'down') + '.'], mapScene('coin', null, [a, b], 'coin'), { map: [a, b] });
  });
  K('m2', 'map', function (r) {
    var x = r.i(-5, 5), y = r.i(-5, 5), h = r.p([-4, -3, -2, -1, 1, 2, 3, 4]), k = r.p([-4, -3, -2, -1, 1, 2, 3, 4]), X = x + h, Y = y + k;
    if (Math.abs(X) > 6 || Math.abs(Y) > 6) return null;
    var moved = dir(h, 'right', 'left') + ' and ' + dir(k, 'up', 'down');
    return task('A platform is at ' + P(x, y) + '. Slide it ' + moved + '. Where does it end up?', { t: P(X, Y), pt: [X, Y] }, 'Right/left changes x: ' + n(x) + ' + ' + n(h) + ' = ' + n(X) + '. Up/down changes y: ' + n(y) + ' + ' + n(k) + ' = ' + n(Y) + '.',
      pickW(P(X, Y), [[P(x + k, y + h), 'That adds the up/down move to x. Right/left goes with x.', [x + k, y + h]], [P(x - h, y - k), 'Both moves went the wrong way.', [x - h, y - k]], [P(x + h, y - k), n(k) + ' means ' + dir(k, 'up', 'down') + ', so y ' + (k > 0 ? 'grows' : 'shrinks') + '.', [x + h, y - k]], [P(x - h, y + k), n(h) + ' means ' + dir(h, 'right', 'left') + '.', [x - h, y + k]]]),
      ['Translation: (x, y) → (x + ' + n(h) + ', y + ' + n(k) + ').', 'x: ' + n(x) + ' + ' + n(h) + ' = ' + n(X) + '.', 'y: ' + n(y) + ' + ' + n(k) + ' = ' + n(Y) + '.', 'New spot: ' + P(X, Y) + '.'], mapScene('plat', [x, y], [X, Y], 'platform'), { map: [X, Y] });
  });
  K('m3', 'map', function (r) {
    var x = r.i(-5, 5), y = r.i(-5, 5); if (!x || !y || x === y || x === -y) return null;
    var yax = r.f() < 0.5, A = yax ? [-x, y] : [x, -y], B = yax ? [x, -y] : [-x, y];
    return task('Mirror the spike trap at ' + P(x, y) + ' across the ' + (yax ? 'y-axis' : 'x-axis') + '. Where is the copy?', { t: P(A[0], A[1]), pt: A },
      yax ? 'Across the y-axis, x changes sign and y stays: (x, y) → (−x, y).' : 'Across the x-axis, y changes sign and x stays: (x, y) → (x, −y).',
      pickW(P(A[0], A[1]), [[P(B[0], B[1]), 'That mirrors across the ' + (yax ? 'x-axis' : 'y-axis') + ' instead.', B], [P(-x, -y), 'Only one sign changes in a mirror. Both changing is a half-turn.', [-x, -y]], [P(y, x), 'Swapping the numbers mirrors across the line y = x, not an axis.', [y, x]]]),
      [yax ? 'Mirror across the y-axis: (x, y) → (−x, y).' : 'Mirror across the x-axis: (x, y) → (x, −y).', P(x, y) + ' → ' + P(A[0], A[1]) + '.'], mapScene('spike', [x, y], A, 'spike trap'), { map: A });
  });
  K('m4', 'map', function (r) {
    var x = r.i(-5, 5), y = r.i(-5, 5); if (!x || !y || x === y || x === -y) return null;
    var A = [-y, x];
    return task('Turn the coin at ' + P(x, y) + ' a quarter turn (90°) counterclockwise around the origin. Where does it land?', { t: P(A[0], A[1]), pt: A }, '90° counterclockwise: (x, y) → (−y, x).',
      pickW(P(A[0], A[1]), [[P(y, -x), 'That is 90° clockwise: (x, y) → (y, −x).', [y, -x]], [P(-x, -y), 'That is a half turn (180°).', [-x, -y]], [P(y, x), 'Swap the numbers AND make the new x the opposite: (−y, x).', [y, x]]]),
      ['Rule: (x, y) → (−y, x).', 'x = ' + n(x) + ', y = ' + n(y) + '.', 'New point: (−(' + n(y) + '), ' + n(x) + ') = ' + P(A[0], A[1]) + '.'], mapScene('coin', [x, y], A, 'coin'), { map: A });
  });
  K('m5', 'map', function (r) {
    var x = r.i(-5, 5), y = r.i(-5, 5), h = r.p([-3, -2, 2, 3]); if (!y || Math.abs(x + h) > 6) return null;
    var A = [x + h, -y], rule = '(x, y) → (x ' + (h > 0 ? '+ ' + h : '− ' + (-h)) + ', −y)';
    return task('The level editor uses the rule ' + rule + '. Where does the platform at ' + P(x, y) + ' go?', { t: P(A[0], A[1]), pt: A }, 'x: ' + n(x) + (h > 0 ? ' + ' + h : ' − ' + (-h)) + ' = ' + n(A[0]) + '. y: the opposite of ' + n(y) + ' is ' + n(-y) + '.',
      pickW(P(A[0], A[1]), [[P(x + h, y), 'The rule also flips y: −y.', [x + h, y]], [P(x - h, -y), 'Check the sign on the x move.', [x - h, -y]], [P(x, -y + h), 'The move goes on x, not y.', [x, -y + h]], [P(-x + h, y), 'Only y flips here.', [-x + h, y]]]),
      ['x → x ' + (h > 0 ? '+ ' + h : '− ' + (-h)) + ': ' + n(A[0]) + '.', 'y → −y: ' + n(-y) + '.', 'Answer: ' + P(A[0], A[1]) + '.'], mapScene('plat', [x, y], A, 'platform'), { map: A });
  });

  /* The Jump */
  var VS = [16, 24, 32, 40, 48];
  K('j1', 'jump', function (r) {
    var v = r.p(VS), H = v * v / 64, tt = v / 32;
    var w = pickW(H + ' ft', [[v * v / 32 + ' ft', 'That is only vt at the top. Subtract 16t² too.', null], [n(tt) + ' ft', n(tt) + ' is the TIME of the top (in seconds), not the height.', null], [(v - 16) + ' ft', 'That is the height at t = 1 second, which is not always the top.', null], [v / 2 + ' ft', 'Find the top time first, then plug it in.', null]]);
    if (w) w.forEach(function (c) { c.y = parseFloat(strip(c.t)); });
    var o = task('Bit’s jump height is h(t) = −16t² + ' + v + 't (feet, seconds). How high is the top of the jump?', { t: H + ' ft' }, 'The top is at t = −b ÷ 2a = ' + v + ' ÷ 32 = ' + n(tt) + ' s. h(' + n(tt) + ') = ' + H + '.',
      w, ['Top time: t = −' + v + ' ÷ (2 · −16) = ' + n(tt) + ' s.', 'h(' + n(tt) + ') = −16(' + n(tt * tt) + ') + ' + v + '(' + n(tt) + ').', '= ' + n(-16 * tt * tt) + ' + ' + n(v * tt) + ' = ' + H + ' ft.'], jumpScene(v, 6, { line: H }));
    if (o) o.ch[0].y = H;
    return o;
  });
  K('j2', 'jump', function (r) {
    var v = r.p(VS), T = v / 16;
    return task('Bit jumps with h(t) = −16t² + ' + v + 't. How long is Bit in the air?', { t: n(T) + ' s' }, 'Set h = 0: −16t² + ' + v + 't = 0 → t(−16t + ' + v + ') = 0 → t = 0 or t = ' + n(T) + '.',
      pickW(n(T) + ' s', [[n(v / 32) + ' s', 'That is when Bit is at the top: halfway through.'], [n(v / 8) + ' s', 'Divide ' + v + ' by 16, not 8.'], [n(16 / v) + ' s', 'Flip it: t = ' + v + ' ÷ 16.'], [n(v - 16) + ' s', 'Factor out t and set each factor to 0.']]),
      ['−16t² + ' + v + 't = 0.', 't(−16t + ' + v + ') = 0.', 't = 0 (takeoff) or t = ' + v + ' ÷ 16 = ' + n(T) + ' s.'], jumpScene(v, 6, {}));
  });
  K('j3', 'jump', function (r) {
    var opts = [24, 32, 40, 48], k = r.i(1, 3), lo = opts[k - 1] * opts[k - 1] / 64, hi = opts[k] * opts[k] / 64, wall = r.i(lo + 1, hi - 1), v = opts[k];
    var cands = opts.filter(function (o) { return o !== v; }).map(function (o) { var pk = o * o / 64; return [o + ' ft/s', o < v ? 'Top height ' + pk + ' ft: Bit hits the ' + wall + '-ft wall.' : 'It clears (top ' + pk + ' ft), but it is not the slowest that works.']; });
    var w = pickW(v + ' ft/s', cands); if (w) w.forEach(function (c) { c.v = parseInt(c.t, 10); });
    var o = task('A wall ' + wall + ' ft tall is in Bit’s way. The jump is h(t) = −16t² + vt, and its top height is v² ÷ 64. What is the SLOWEST jump speed v below that clears the wall?', { t: v + ' ft/s' }, 'Top height ' + v + '² ÷ 64 = ' + hi + ' ft, over ' + wall + '. The next slower speed only reaches ' + lo + ' ft.',
      w, opts.map(function (o) { return o + ': ' + o + '² ÷ 64 = ' + o * o / 64 + ' ft' + (o * o / 64 > wall ? ' ✓ clears' : ' ✗ too low'); }).concat(['Slowest that clears: ' + v + ' ft/s.']), jumpScene(v, 6, { wall: wall }));
    if (o) o.ch[0].v = v;
    return o;
  });
  K('j4', 'jump', function (r) {
    var v = r.p([32, 40, 48]), t = r.p([0.5, 1, 1.5]), h = -16 * t * t + v * t;
    var w = pickW(n(h) + ' ft', [[n(v * t) + ' ft', 'Subtract 16t² too.'], [n(16 * t * t + v * t) + ' ft', 'The −16t² is negative: subtract it.'], [n(-16 * t + v * t) + ' ft', 'Square t first: t² = ' + n(t * t) + '.'], [n(-32 * t + v * t) + ' ft', '16t² means 16 · t · t, not 16 · 2 · t.']]);
    if (w) w.forEach(function (c) { c.y = parseFloat(strip(c.t).replace('−', '-')); });
    var o = task('Bit’s jump is h(t) = −16t² + ' + v + 't. How high is Bit at t = ' + t + ' seconds?', { t: n(h) + ' ft' }, '−16(' + n(t * t) + ') + ' + v + '(' + t + ') = ' + n(-16 * t * t) + ' + ' + n(v * t) + ' = ' + n(h) + '.',
      w, ['t² = ' + n(t * t) + '.', '−16 · ' + n(t * t) + ' = ' + n(-16 * t * t) + '.', v + ' · ' + t + ' = ' + n(v * t) + '.', 'h = ' + n(h) + ' ft.'], jumpScene(v, 6, { line: h }));
    if (o) o.ch[0].y = h;
    return o;
  });
  K('j5', 'jump', function (r) {
    var v = r.p(VS), s = r.p([3, 4, 5, 6]), T = v / 16, d = s * T;
    var w = pickW(n(d) + ' ft', [[n(s * v / 32) + ' ft', 'That uses the top time. Bit lands at the END of the jump.'], [n(T) + ' ft', 'Multiply the air time by the running speed.'], [n(s + T) + ' ft', 'Distance = speed × time, not speed + time.'], [n(s * v / 8) + ' ft', 'Air time is ' + v + ' ÷ 16 = ' + n(T) + ' s.']]);
    var plats = w ? [d].concat(w.map(function (c) { return parseFloat(strip(c.t)); })).sort(function (a, b) { return a - b; }) : [];
    return task('Bit runs ' + s + ' ft per second and jumps with h(t) = −16t² + ' + v + 't. How far from the takeoff does Bit land?', { t: n(d) + ' ft' }, 'Air time: ' + v + ' ÷ 16 = ' + n(T) + ' s. Distance: ' + s + ' × ' + n(T) + ' = ' + n(d) + ' ft.',
      w, ['Air time: h = 0 → t = ' + n(T) + ' s.', 'Distance = speed × time.', s + ' × ' + n(T) + ' = ' + n(d) + ' ft.'], jumpScene(v, s, { plats: plats }));
  });

  /* XP Curve */
  K('x1', 'xp', function (r) {
    var s = r.p([100, 150, 200, 250, 300]), d = r.p([50, 75, 100, 125, 150, 200]), L = r.i(5, 15), a = s + d * (L - 1);
    return task('Level 1 needs ' + s + ' XP, and each level needs ' + d + ' more than the one before. How much XP does level ' + L + ' need?', { t: a + ' XP' }, s + ' + ' + d + '(' + L + ' − 1) = ' + s + ' + ' + d * (L - 1) + ' = ' + a + '.',
      pickW(a + ' XP', [[(s + d * L) + ' XP', 'Level 1 has no added steps, so use (' + L + ' − 1).'], [d * L + ' XP', 'Start from level 1’s ' + s + ' XP.'], [s * L + ' XP', 'The levels go up by ' + d + ', not by ' + s + '.'], [(s + d * (L + 1)) + ' XP', 'Count the steps from level 1: ' + (L - 1) + '.']]),
      ['Linear: XP = ' + s + ' + ' + d + '(n − 1).', 'n = ' + L + ': ' + d + ' × ' + (L - 1) + ' = ' + d * (L - 1) + '.', s + ' + ' + d * (L - 1) + ' = ' + a + ' XP.'],
      bars([{ name: 'XP', color: '#a685f2', vals: [s, s + d, s + 2 * d, s + 3 * d] }], ['Lv 1', 'Lv 2', 'Lv 3', 'Lv 4'], 'Bar chart of XP needed for levels 1 to 4: ' + [s, s + d, s + 2 * d, s + 3 * d].join(', ') + '.'));
  });
  K('x2', 'xp', function (r) {
    var s = r.p([10, 20, 25, 50]), L = r.i(4, 8), a = s * Math.pow(2, L - 1);
    return task('Level 1 needs ' + s + ' XP, and the XP needed DOUBLES every level. How much XP does level ' + L + ' need?', { t: a + ' XP' }, s + ' · 2<sup>' + (L - 1) + '</sup> = ' + s + ' · ' + Math.pow(2, L - 1) + ' = ' + a + '.',
      pickW(a + ' XP', [[s * Math.pow(2, L) + ' XP', 'Level 1 has not doubled yet: the power is ' + L + ' − 1.'], [s * 2 * L + ' XP', 'Doubling repeats: it is a power of 2, not 2 × ' + L + '.'], [(s + 2 * (L - 1)) + ' XP', 'Doubling multiplies; it does not add 2.'], [s * L * L + ' XP', 'Use 2 to the power (' + L + ' − 1).']]),
      ['Exponential: XP = ' + s + ' · 2<sup>n − 1</sup>.', '2<sup>' + (L - 1) + '</sup> = ' + Math.pow(2, L - 1) + '.', s + ' · ' + Math.pow(2, L - 1) + ' = ' + a + ' XP.'],
      bars([{ name: 'XP', color: '#f5c537', vals: [s, 2 * s, 4 * s] }], ['Lv 1', 'Lv 2', 'Lv 3'], 'Bar chart of XP for levels 1 to 3: ' + [s, 2 * s, 4 * s].join(', ') + '.'));
  });
  K('x3', 'xp', function (r) {
    var lin = r.f() < 0.5, s = r.p([20, 30, 40, 50]), d = r.p([10, 20, 30]), m = r.p([2, 3]);
    var vals = lin ? [s, s + d, s + 2 * d, s + 3 * d] : [s, s * m, s * m * m, s * m * m * m];
    var ans = lin ? s + ' + ' + d + '(n − 1)' : s + ' · ' + m + '<sup>n − 1</sup>';
    var cands = lin ? [[s + ' · ' + 2 + '<sup>n − 1</sup>', 'The table goes up by the same AMOUNT (' + d + '), so it is linear, not doubling.'], [s + ' + ' + d + 'n', 'Check level 1: ' + s + ' + ' + d + ' = ' + (s + d) + ', not ' + s + '.'], [d + ' + ' + s + '(n − 1)', 'Start at ' + s + ' and add ' + d + ' each level.']]
      : [[s + ' + ' + m + '(n − 1)', 'The table MULTIPLIES by ' + m + ' each level, so it is exponential.'], [s + ' · ' + m + '<sup>n</sup>', 'Check level 1: ' + s + ' · ' + m + ' = ' + s * m + ', not ' + s + '.'], [m + ' · ' + s + '<sup>n − 1</sup>', 'The start (' + s + ') goes in front; ' + m + ' is the base.'], [s + ' + ' + (s * m - s) + '(n − 1)', 'Level 3 would be ' + (s + 2 * (s * m - s)) + ', not ' + s * m * m + '.']];
    return task('A play-tester wrote down the XP for the first four levels (the chart). Which formula matches it? (n = level)', { t: ans }, lin ? 'It adds ' + d + ' each level, starting at ' + s + ': linear.' : 'It multiplies by ' + m + ' each level, starting at ' + s + ': exponential.',
      pickW(ans, cands), [lin ? 'Differences: ' + d + ', ' + d + ', ' + d + ' (the same) → linear.' : 'Ratios: × ' + m + ', × ' + m + ', × ' + m + ' (the same) → exponential.', 'Level 1 = ' + s + '.', 'Formula: ' + ans + '.'],
      bars([{ name: 'XP', color: lin ? '#a685f2' : '#f5c537', vals: vals }], ['Lv 1', 'Lv 2', 'Lv 3', 'Lv 4'], 'Bar chart of XP for levels 1 to 4: ' + vals.join(', ') + '.'));
  });
  K('x4', 'xp', function (r) {
    var s1 = r.p([100, 150, 200]), d = r.p([50, 100, 150]), s2 = r.p([5, 10, 20]);
    function A(L) { return s1 + d * (L - 1); } function B(L) { return s2 * Math.pow(2, L - 1); }
    var L = 1; while (B(L) <= A(L) && L < 30) L++;
    if (L < 4 || L > 10) return null;
    return task('Plan A: level 1 needs ' + s1 + ' XP, +' + d + ' each level. Plan B: level 1 needs ' + s2 + ' XP, doubling each level. At what level does Plan B first need MORE XP than Plan A?', { t: 'Level ' + L }, 'Level ' + (L - 1) + ': A ' + A(L - 1) + ', B ' + B(L - 1) + '. Level ' + L + ': A ' + A(L) + ', B ' + B(L) + '. B passes A at level ' + L + '.',
      pickW('Level ' + L, [['Level ' + (L - 1), 'At level ' + (L - 1) + ' Plan B needs ' + B(L - 1) + ', not more than A’s ' + A(L - 1) + '.'], ['Level ' + (L + 1), 'B already passed A one level earlier: ' + B(L) + ' > ' + A(L) + '.'], ['Level ' + (L + 2), 'Check level ' + L + ': ' + B(L) + ' > ' + A(L) + '.'], ['Never', 'Doubling always catches up with adding.']]),
      ['Make a table.', 'Level ' + (L - 1) + ': A = ' + A(L - 1) + ', B = ' + B(L - 1) + '.', 'Level ' + L + ': A = ' + A(L) + ', B = ' + B(L) + ' ✓ (first time B > A).'],
      bars([{ name: 'Plan A', color: '#a685f2', vals: [A(1), A(2), A(3)] }, { name: 'Plan B', color: '#f5c537', vals: [B(1), B(2), B(3)] }], ['Lv 1', 'Lv 2', 'Lv 3'], 'Two plans for levels 1 to 3. Plan A: ' + [A(1), A(2), A(3)].join(', ') + '. Plan B: ' + [B(1), B(2), B(3)].join(', ') + '.'));
  });
  K('x5', 'xp', function (r) {
    var p = r.p([10, 20, 25, 50]), s = r.p([100, 200, 400]), m = 1 + p / 100;
    return task('Each level needs ' + p + '% more XP than the level before. Level 1 needs ' + s + ' XP. Which formula gives the XP for level n?', { t: s + ' · ' + n(m) + '<sup>n − 1</sup>' }, p + '% more means keep 100% and add ' + p + '%: multiply by ' + n(m) + ' each level.',
      pickW(s + ' · ' + n(m), [[s + ' · ' + n(p / 100) + '<sup>n − 1</sup>', 'Multiplying by ' + n(p / 100) + ' would SHRINK it. Keep the 100%: ' + n(m) + '.'], [s + ' + ' + p + '(n − 1)', 'Percent growth multiplies; it does not add ' + p + ' XP.'], [s + ' · ' + p + '<sup>n − 1</sup>', 'That would multiply by ' + p + ' every level.'], [s + ' · ' + n(1 + p / 1000) + '<sup>n − 1</sup>', p + '% = ' + n(p / 100) + ', so the multiplier is ' + n(m) + '.']]),
      [p + '% = ' + n(p / 100) + '.', 'Growth multiplier: 1 + ' + n(p / 100) + ' = ' + n(m) + '.', 'XP = ' + s + ' · ' + n(m) + '<sup>n − 1</sup>.'],
      bars([{ name: 'XP', color: '#f5c537', vals: [s, s * m, s * m * m] }], ['Lv 1', 'Lv 2', 'Lv 3'], 'Bar chart: ' + [s, s * m, s * m * m].map(n).join(', ') + '.', { caption: '+' + p + '% each level' }));
  });

  /* Loot Drops */
  K('l1', 'loot', function (r) {
    var k = r.p([4, 5, 10, 20, 25, 50]), pc = 100 / k;
    return task('A chest has a 1 in ' + k + ' chance of a rare skin. What percent chance is that?', { t: n(pc) + '%' }, '1 ÷ ' + k + ' = ' + n(1 / k) + ' = ' + n(pc) + '%.',
      pickW(n(pc) + '%', [[k + '%', '1 in ' + k + ' is 1 ÷ ' + k + ', not ' + k + '%.'], [n(100 - pc) + '%', 'That is the chance of NOT getting it.'], [n(1 / k) + '%', n(1 / k) + ' is the decimal. Multiply by 100 for a percent.'], [n(pc * 2) + '%', 'Divide 100 by ' + k + '.']]),
      ['1 in ' + k + ' = 1/' + k + '.', '1 ÷ ' + k + ' = ' + n(1 / k) + '.', '× 100 = ' + n(pc) + '%.'], chestScene(k, 'Rare chance: 1 in ' + k));
  });
  K('l2', 'loot', function (r) {
    var k = r.p([2, 3, 4, 5, 10]);
    return task('Each chest has a 1 in ' + k + ' chance of a rare. What is the chance that the next TWO chests are both rare?', { t: '1 in ' + k * k }, 'Both must happen: (1/' + k + ') × (1/' + k + ') = 1/' + k * k + '.',
      pickW('1 in ' + k * k, [['1 in ' + 2 * k, 'For “both,” multiply the chances; don’t add.'], ['2 in ' + k, 'That would be MORE likely than one rare. Two in a row is harder.'], ['1 in ' + k, 'That is for one chest. Both must be rare.'], ['1 in ' + (k + 2), 'Multiply: ' + k + ' × ' + k + '.']]),
      ['One chest: 1/' + k + '.', 'Both (independent): 1/' + k + ' × 1/' + k + '.', '= 1/' + k * k + '.'], chestScene(k, 'Rare chance: 1 in ' + k));
  });
  K('l3', 'loot', function (r) {
    var k = r.p([4, 5, 8, 10, 20]);
    return task('A rare drops 1 time in ' + k + ' chests. On average, how many chests does a player open to get one rare?', { t: k + ' chests' }, 'On average it takes 1 ÷ (1/' + k + ') = ' + k + ' tries. (Some players get lucky sooner, some later.)',
      pickW(k + ' chests', [[k / 2 + ' chests', 'Half that would be the average for a 1 in ' + k / 2 + ' chance.'], [2 * k + ' chests', 'That is the average for 2 rares.'], ['1 chest', 'Only with a 100% chance.'], [(k - 1) + ' chests', 'The average number of tries is 1 ÷ chance = ' + k + '.']]),
      ['Chance per chest: 1/' + k + '.', 'Average tries = 1 ÷ chance.', '1 ÷ (1/' + k + ') = ' + k + '.'], chestScene(k, '1 rare in ' + k + ' chests'));
  });
  K('l4', 'loot', function (r) {
    var red = r.i(1, 8), blue = r.i(1, 8), grn = r.i(1, 8), tot = red + blue + grn; if (red === blue || blue === grn || red === grn) return null;
    var c = r.p([['red', red, '#f2668b'], ['blue', blue, '#4ab0f5'], ['green', grn, '#3ecf8e']]);
    var gems = '';
    [['#f2668b', red], ['#4ab0f5', blue], ['#3ecf8e', grn]].forEach(function (g, gi) { for (var i = 0; i < g[1]; i++) gems += gem(130 + gi * 130 + (i % 4) * 22, 80 + Math.floor(i / 4) * 26, g[0]); });
    return task('A loot bag has ' + red + ' red, ' + blue + ' blue, and ' + grn + ' green gems. A player grabs one without looking. What is the chance it is ' + c[0] + '?', { t: fr(c[1], tot) }, c[1] + ' ' + c[0] + ' out of ' + tot + ' gems = ' + fr(c[1], tot) + '.',
      pickW(fr(c[1], tot), [[fr(c[1], tot - c[1]), 'Divide by ALL the gems (' + tot + '), not just the others.'], ['1/3', 'Three colors does not mean 1/3: the colors have different counts.'], [fr(1, c[1]), 'Put the ' + c[0] + ' count on top, the total on the bottom.'], [fr(tot - c[1], tot), 'That is the chance of NOT ' + c[0] + '.']]),
      ['Total: ' + red + ' + ' + blue + ' + ' + grn + ' = ' + tot + '.', c[0] + ': ' + c[1] + '.', 'P = ' + c[1] + '/' + tot + ' = ' + fr(c[1], tot) + '.'],
      function () { return svg(520, 230, '<rect width="520" height="230" rx="10" fill="#171a36"/>' + lbl(260, 36, 'Loot bag', 'middle', 16) + gems + lbl(260, 210, red + ' red · ' + blue + ' blue · ' + grn + ' green', 'middle', 13, '#b4b9d6'), 'A loot bag of gems: ' + red + ' red, ' + blue + ' blue, ' + grn + ' green.'); });
  });
  K('l5', 'loot', function (r) {
    var k = r.p([4, 5, 10, 20]), m = r.i(2, 9), N = k * m;
    return task('Rares drop 1 time in ' + k + '. A streamer opens ' + N + ' chests. About how many rares should they expect?', { t: m + ' rares' }, N + ' × 1/' + k + ' = ' + m + '.',
      pickW(m + ' rares', [[N * k + ' rares', 'Multiply by the chance (1/' + k + '), not by ' + k + '.'], [k + ' rares', 'That is how many chests per rare.'], [(N - m) + ' rares', 'That is how many are NOT rare.'], [m * 2 + ' rares', N + ' ÷ ' + k + ' = ' + m + '.']]),
      ['Expected = number of tries × chance.', N + ' × 1/' + k + ' = ' + N + ' ÷ ' + k + '.', '= ' + m + ' rares.'], chestScene(k, '1 rare in ' + k + ' chests'));
  });

  /* The Shop */
  K('s1', 'shop', function (r) {
    var s = r.i(4, 9), p = r.i(1, 3), x = r.i(5, 40), y = r.i(5, 60); if (x === y) return null; var N = x + y, C = s * x + p * y;
    return task('Skins cost ' + s + ' coins and power-ups cost ' + p + '. Players bought ' + N + ' items for ' + C + ' coins in all. How many skins did they buy?', { t: x + ' skins' }, 'x + y = ' + N + ' and ' + s + 'x + ' + p + 'y = ' + C + '. Substitute y = ' + N + ' − x: ' + (s - p) + 'x = ' + (C - p * N) + ', so x = ' + x + '.',
      pickW(x + ' skins', [[y + ' skins', 'That is the number of power-ups (y).'], [Math.round(C / s) + ' skins', 'Not every item was a skin; some cost ' + p + '.'], [Math.round(N / 2) + ' skins', 'Half and half only works if the check matches: it doesn’t.'], [Math.round(C / (s + p)) + ' skins', 'Set up two equations and solve.']]),
      ['x = skins, y = power-ups.', 'x + y = ' + N + ' → y = ' + N + ' − x.', s + 'x + ' + p + '(' + N + ' − x) = ' + C + '.', (s - p) + 'x + ' + p * N + ' = ' + C + ' → x = ' + x + '.', 'Check: ' + s + '·' + x + ' + ' + p + '·' + y + ' = ' + C + ' ✓'],
      shelf([{ icon: 'skin', name: 'Skin', price: s }, { icon: 'pow', name: 'Power-up', price: p }], 'The shop shelf: a skin for ' + s + ' coins and a power-up for ' + p + ' coins.'));
  });
  K('s2', 'shop', function (r) {
    var s = r.i(5, 12), p = r.i(2, 9), B = r.i(30, 120), mx = Math.floor((B - p) / s); if (mx < 1 || (B - p) % s === 0) return null;
    return task('A player has ' + B + ' coins. They buy one power-up for ' + p + ' coins, then as many ' + s + '-coin skins as they can. How many skins?', { t: mx + ' skins' }, s + 'x + ' + p + ' ≤ ' + B + ' → x ≤ ' + n((B - p) / s) + '. You can’t buy part of a skin: ' + mx + '.',
      pickW(mx + ' skins', [[(mx + 1) + ' skins', 'That costs ' + (s * (mx + 1) + p) + ' coins, more than ' + B + '. Round DOWN.'], [Math.floor(B / s) + ' skins', 'Take out the ' + p + '-coin power-up first.'], [n((B - p) / s) + ' skins', 'You can only buy whole skins.'], [Math.floor((B + p) / s) + ' skins', 'Subtract the power-up; don’t add it.']]),
      [s + 'x + ' + p + ' ≤ ' + B + '.', s + 'x ≤ ' + (B - p) + '.', 'x ≤ ' + n((B - p) / s) + ' → ' + mx + ' skins.'],
      shelf([{ icon: 'skin', name: 'Skin', price: s }, { icon: 'pow', name: 'Power-up', price: p }], 'The shop shelf: a skin for ' + s + ' coins and a power-up for ' + p + ' coins.'));
  });
  K('s3', 'shop', function (r) {
    var s = r.i(4, 9), p = r.i(1, 4), B = r.i(30, 80), carts = [], tries = 0;
    var gx = r.i(1, 6), gy = Math.floor((B - s * gx) / p); if (gy < 0) return null; gy = Math.max(0, gy - r.i(0, 2));
    function cost(c) { return s * c[0] + p * c[1]; }
    while (carts.length < 3 && tries++ < 200) { var c = [r.i(1, 8), r.i(0, 12)]; if (cost(c) > B && cost(c) <= B + 20 && !carts.some(function (q) { return q[0] === c[0] && q[1] === c[1]; })) carts.push(c); }
    if (carts.length < 3) return null;
    function nm(c) { return c[0] + ' skin' + (c[0] > 1 ? 's' : '') + ' + ' + c[1] + ' power-up' + (c[1] === 1 ? '' : 's'); }
    return task('A player has ' + B + ' coins. Skins cost ' + s + ', power-ups cost ' + p + '. Which cart can they afford? (' + s + 'x + ' + p + 'y ≤ ' + B + ')', { t: nm([gx, gy]) }, s + '·' + gx + ' + ' + p + '·' + gy + ' = ' + cost([gx, gy]) + ' ≤ ' + B + ' ✓',
      pickW(nm([gx, gy]), carts.map(function (c) { return [nm(c), 'That cart costs ' + s + '·' + c[0] + ' + ' + p + '·' + c[1] + ' = ' + cost(c) + ' coins, more than ' + B + '.']; })),
      ['Test each cart in ' + s + 'x + ' + p + 'y ≤ ' + B + '.'].concat([[gx, gy]].concat(carts).map(function (c) { return nm(c) + ': ' + cost(c) + (cost(c) <= B ? ' ✓' : ' ✗'); })),
      shelf([{ icon: 'skin', name: 'Skin', price: s }, { icon: 'pow', name: 'Power-up', price: p }], 'The shop shelf: a skin for ' + s + ' coins and a power-up for ' + p + ' coins.'));
  });
  K('s4', 'shop', function (r) {
    var s = r.i(4, 9), p = r.i(1, 3), G = r.p([300, 400, 500, 600, 800]);
    var ans = s + 'x + ' + p + 'y ≥ ' + G;
    return task('Skins sell for ' + s + ' coins (x = skins sold) and power-ups for ' + p + ' (y = power-ups sold). The studio needs AT LEAST ' + G + ' coins a week. Which inequality shows that?', { t: ans }, '“At least ' + G + '” means ' + G + ' or more: ≥.',
      pickW(ans, [[s + 'x + ' + p + 'y ≤ ' + G, '≤ means AT MOST ' + G + '.'], [s + 'x + ' + p + 'y > ' + G, 'Exactly ' + G + ' also counts as “at least,” so use ≥.'], [p + 'x + ' + s + 'y ≥ ' + G, 'Skins (x) cost ' + s + ', so ' + s + 'x.'], [s + 'x + ' + p + 'y = ' + G, 'More than ' + G + ' is fine too: that’s an inequality.']]),
      ['Money from skins: ' + s + 'x. Money from power-ups: ' + p + 'y.', 'Total: ' + s + 'x + ' + p + 'y.', 'At least ' + G + ': ≥ ' + G + '.'],
      shelf([{ icon: 'skin', name: 'Skin', price: s }, { icon: 'pow', name: 'Power-up', price: p }], 'The shop shelf: a skin for ' + s + ' coins and a power-up for ' + p + ' coins.'));
  });
  K('s5', 'shop', function (r) {
    var s = r.i(3, 9), G = r.i(40, 200); if (G % s === 0) return null; var m = Math.ceil(G / s);
    return task('A new skin costs ' + s + ' coins. The artist gets paid once sales reach at least ' + G + ' coins. What is the fewest skins that must sell?', { t: m + ' skins' }, s + 'x ≥ ' + G + ' → x ≥ ' + n(G / s) + '. Round UP: ' + m + '.',
      pickW(m + ' skins', [[(m - 1) + ' skins', 'That makes ' + s * (m - 1) + ' coins, short of ' + G + '. Round UP.'], [n(G / s) + ' skins', 'You can only sell whole skins.'], [(G - s) + ' skins', 'Divide; don’t subtract.'], [(m + 1) + ' skins', 'One fewer already reaches ' + G + ': ' + s * m + '.']]),
      [s + 'x ≥ ' + G + '.', 'x ≥ ' + n(G / s) + '.', 'Whole skins: ' + m + ' (' + s * m + ' coins).'],
      shelf([{ icon: 'skin', name: 'New skin', price: s }], 'A new skin for ' + s + ' coins.'));
  });

  /* Review Day */
  function scores(r, k, lo, hi) { var a = []; for (var i = 0; i < k; i++) a.push(r.i(lo, hi)); return a; }
  function med(a) { var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length / 2; return b.length % 2 ? b[Math.floor(m)] : (b[m - 1] + b[m]) / 2; }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  K('r1', 'review', function (r) {
    var a = scores(r, 4, 60, 98), need = (5 - sum(a) % 5) % 5, last = r.i(60, 95); last += (need - (sum(a) + last) % 5 + 5) % 5; a.push(last); a = r.sh(a);
    var mean = sum(a) / 5;
    return task('Five play-testers scored the game: ' + a.join(', ') + '. What is the mean score?', { t: n(mean) }, 'Add them (' + sum(a) + ') and divide by 5: ' + n(mean) + '.',
      pickW(n(mean), [[n(med(a)), 'That is the median (the middle one when sorted).'], [n(sum(a) / 4), 'There are 5 scores: divide by 5.'], [n((Math.max.apply(0, a) + Math.min.apply(0, a)) / 2), 'Use all five scores, not just the highest and lowest.'], [String(sum(a)), 'Divide the total by 5.']]),
      ['Sum: ' + a.join(' + ') + ' = ' + sum(a) + '.', 'Mean: ' + sum(a) + ' ÷ 5 = ' + n(mean) + '.'], dots(a, 'Dot plot of the five scores: ' + a.join(', ') + '.'));
  });
  K('r2', 'review', function (r) {
    var a = scores(r, 6, 50, 99), m = med(a), b = a.slice().sort(function (x, y) { return x - y; });
    return task('Six play-testers scored the game: ' + a.join(', ') + '. What is the median score?', { t: n(m) }, 'Sorted: ' + b.join(', ') + '. Average the middle two: (' + b[2] + ' + ' + b[3] + ') ÷ 2 = ' + n(m) + '.',
      pickW(n(m), [[n((a[2] + a[3]) / 2), 'Sort the scores first, then find the middle.'], [n(b[2]), 'With 6 scores there are two middles: average ' + b[2] + ' and ' + b[3] + '.'], [n(Math.round(sum(a) / 6 * 100) / 100), 'That is the mean.'], [n(b[3]), 'Average the two middle scores.']]),
      ['Sort: ' + b.join(', ') + '.', 'Middle two: ' + b[2] + ' and ' + b[3] + '.', '(' + b[2] + ' + ' + b[3] + ') ÷ 2 = ' + n(m) + '.'], dots(a, 'Dot plot of the six scores: ' + a.join(', ') + '.'));
  });
  K('r3', 'review', function (r) {
    var a = scores(r, 6, 70, 95); a.push(0); a = r.sh(a);
    var m = med(a), mean = Math.round(sum(a) / 7 * 10) / 10; if (Math.abs(m - mean) < 5) return null;
    return task('One play-tester gave the game a 0 as a joke. Scores: ' + a.join(', ') + '. Which number best describes a TYPICAL score?', { t: 'The median, ' + n(m) }, 'The 0 is an outlier. It drags the mean down to ' + n(mean) + ', but the median (' + n(m) + ') barely moves.',
      pickW('The median, ' + n(m), [['The mean, ' + n(mean), 'The one 0 pulls the mean way down. Most scores are in the 70s–90s.'], ['The range, ' + Math.max.apply(0, a), 'Range shows spread, not a typical score.'], ['The lowest score, 0', 'That is the joke score: an outlier.']]),
      ['Mean = ' + sum(a) + ' ÷ 7 ≈ ' + n(mean) + ' (pulled down by the 0).', 'Median = ' + n(m) + '.', 'With an outlier, the median describes the typical score better.'], dots(a, 'Dot plot of seven scores: ' + a.join(', ') + '. One dot sits alone at 0.'));
  });
  K('r4', 'review', function (r) {
    var a = scores(r, 6, 40, 99), mx = Math.max.apply(0, a), mn = Math.min.apply(0, a); if (mx - mn < 10) return null;
    return task('Scores from six play-testers: ' + a.join(', ') + '. What is the range?', { t: String(mx - mn) }, 'Range = highest − lowest = ' + mx + ' − ' + mn + ' = ' + (mx - mn) + '.',
      pickW(String(mx - mn), [[String(mx), 'That is the highest score. Subtract the lowest.'], [n(med(a)), 'That is the median.'], [String(Math.max.apply(0, a) - a.slice().sort(function (x, y) { return x - y; })[1]), 'Use the very lowest score, ' + mn + '.'], [String(mx + mn), 'Subtract; don’t add.']]),
      ['Highest: ' + mx + '. Lowest: ' + mn + '.', mx + ' − ' + mn + ' = ' + (mx - mn) + '.'], dots(a, 'Dot plot of the six scores: ' + a.join(', ') + '.'));
  });
  K('r5', 'review', function (r) {
    var m = r.p([0.5, 1, 1.5, 2]), b = r.p([40, 45, 50, 55, 60]), x = r.p([10, 15, 20, 25, 30]), y = m * x + b; if (y > 125) return null;
    var pts = []; for (var i = 0; i < 8; i++) { var px = r.i(2, 38); pts.push([px, Math.max(0, m * px + b + r.i(-8, 8))]); }
    return task('The line of best fit for minutes played (x) vs. score (y) is y = ' + n(m) + 'x + ' + b + '. Predict the score for a player who plays ' + x + ' minutes.', { t: n(y) }, n(m) + '(' + x + ') + ' + b + ' = ' + n(m * x) + ' + ' + b + ' = ' + n(y) + '.',
      pickW(n(y), [[n(m + x + b), 'Multiply ' + n(m) + ' by ' + x + '; don’t add.'], [n(m * (x + b)), 'Multiply first, then add ' + b + '.'], [String(b), b + ' is the score at 0 minutes.'], [n(m * x), 'Add the ' + b + ' too.']]),
      ['Substitute x = ' + x + '.', n(m) + ' × ' + x + ' = ' + n(m * x) + '.', '+ ' + b + ' = ' + n(y) + '.'], dots(pts, 'Scatter plot of minutes played vs. score with the line y = ' + n(m) + 'x + ' + b + '.', [m, b]));
  });

  /* ---------- Launch Day ---------- */
  var EVENTS = [
    { id: 'stream', job: 'map', good: true, icon: '📺', t: 'A big streamer plays your game!', hi: 'Your levels look amazing on stream. Thousands of new players.', lo: 'The levels look a little rough on stream, but people still try it.' },
    { id: 'bug', job: 'jump', good: false, icon: '🐛', t: 'A game-breaking bug!', hi: 'Your solid jump physics keep it small. Fixed in a day.', lo: 'Bit falls through floors. Players are not happy.' },
    { id: 'grind', job: 'xp', good: false, icon: '😩', t: '“Leveling is a grind” thread', hi: 'Your XP curve holds up. Most players disagree with the thread.', lo: 'The thread has a point. Players quit around level 10.' },
    { id: 'hype', job: 'loot', good: true, icon: '✨', t: 'Rare-drop hype!', hi: 'Fair drop rates: everyone shares their rare pulls.', lo: 'Some players feel cheated by the drop rates.' },
    { id: 'price', job: 'shop', good: false, icon: '💸', t: '“The shop is too expensive” complaints', hi: 'Your prices are fair. The complaints fade fast.', lo: 'Players think the shop is a rip-off.' },
    { id: 'press', job: 'review', good: true, icon: '📰', t: 'A review site picks it up', hi: 'You read the play-test data well and fixed the right things first.', lo: 'The reviewer finds problems your play-testers already pointed out.' }
  ];
  /* Speedrun (2026-12-15: the job Colleen okayed "for later"): rates, d = rt, slope as speed, catching up, splits */
  function track(len, o) {      // a level drawn to scale: len tiles across 440 px; o.ghost = head start (tiles), o.label
    o = o || {};
    return function () {
      var x0 = 40, W = 440, sc = W / len, gy = 190, step = len <= 60 ? 1 : len <= 150 ? 5 : 10;
      var b = SKY + '<rect width="520" height="260" rx="10" fill="url(#lsSky)"/><rect x="0" y="' + gy + '" width="520" height="70" fill="#2f7a4f"/>';
      for (var i = 0; i <= len; i += step) b += '<line x1="' + (x0 + i * sc) + '" y1="' + gy + '" x2="' + (x0 + i * sc) + '" y2="' + (gy + (i % (step * 5) ? 6 : 12)) + '" stroke="#bfe8cf" stroke-width="1.5"/>';
      b += '<line x1="' + (x0 + W) + '" y1="' + (gy - 60) + '" x2="' + (x0 + W) + '" y2="' + gy + '" stroke="#eef0fa" stroke-width="3"/><path d="M' + (x0 + W) + ' ' + (gy - 60) + ' l26 9 l-26 9z" fill="#f2668b"/>';
      if (o.ghost != null) b += '<g opacity=".45">' + bit(x0 + o.ghost * sc, gy, 1) + '</g>' + lbl(x0 + o.ghost * sc, gy - 46, 'ghost', 'middle', 12, '#d8dbf0');
      b += bit(x0, gy, 1) + lbl(x0, gy - 46, 'Bit', 'middle', 12);
      if (o.label) b += lbl(260, 30, o.label, 'middle', 15);
      b += lbl(x0 + W / 2, gy + 40, o.lenLabel || len + ' tiles', 'middle', 14, '#ffe49a');
      return svg(520, 260, b, 'A speedrun level ' + (o.lenLabel || len + ' tiles') + ' long' + (o.ghost != null ? ', with the record ghost ' + o.ghost + ' tiles ahead' : '') + '.');
    };
  }
  function dtGraph(v, t1) {      // distance-time line through the origin with speed v, checkpoint at t1
    return function () {
      var tM = Math.ceil(t1 * 1.5), dM = v * tM, X = function (t) { return 70 + t / tM * 410; }, Y = function (d) { return 230 - d / dM * 190; };
      var b = '<rect width="520" height="270" rx="10" fill="#171a36"/><g stroke="#2e3366">';
      for (var i = 1; i <= 5; i++) b += '<line x1="70" x2="480" y1="' + Y(dM * i / 5) + '" y2="' + Y(dM * i / 5) + '"/>';
      b += '</g><line x1="70" y1="230" x2="485" y2="230" stroke="#eef0fa" stroke-width="2"/><line x1="70" y1="235" x2="70" y2="35" stroke="#eef0fa" stroke-width="2"/>';
      b += '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(tM) + '" y2="' + Y(dM) + '" stroke="#4ab0f5" stroke-width="4"/><circle cx="' + X(t1) + '" cy="' + Y(v * t1) + '" r="7" fill="#f5c537"/>';
      b += '<line x1="' + X(t1) + '" y1="' + Y(v * t1) + '" x2="' + X(t1) + '" y2="230" stroke="#f5c537" stroke-dasharray="4 4"/><line x1="70" y1="' + Y(v * t1) + '" x2="' + X(t1) + '" y2="' + Y(v * t1) + '" stroke="#f5c537" stroke-dasharray="4 4"/>';
      b += lbl(X(t1), 250, t1 + ' s', 'middle', 13, '#ffe49a') + lbl(62, Y(v * t1) + 5, String(v * t1), 'end', 13, '#ffe49a') + lbl(480, 262, 'time (seconds)', 'end', 12, '#b4b9d6') + lbl(78, 28, 'distance (tiles)', 'start', 12, '#b4b9d6') + lbl(X(t1) + 10, Y(v * t1) - 10, 'checkpoint', 'start', 13);
      return svg(520, 270, b, 'A distance-time graph: a straight line from the origin through the checkpoint at ' + t1 + ' seconds and ' + v * t1 + ' tiles.');
    };
  }
  function splits(rows, alt) {
    return function () {
      var b = '<rect width="520" height="' + (70 + rows.length * 34) + '" rx="10" fill="#0d0f24"/>' + lbl(260, 36, '⏱ SPLITS', 'middle', 16, '#3ecf8e');
      rows.forEach(function (rw, i) { b += lbl(130, 72 + i * 34, rw[0], 'start', 16, '#eef0fa') + lbl(390, 72 + i * 34, rw[1], 'end', 16, rw[2] || '#3ecf8e'); });
      return svg(520, 70 + rows.length * 34, b, alt);
    };
  }
  K('v1', 'speed', function (r) {
    var v = r.p([4, 5, 6, 8, 10]), t = r.i(8, 30), d = v * t;
    return task('Bit runs ' + v + ' tiles per second. The level is ' + d + ' tiles long. How many seconds does a full run take?', { t: t + ' s' }, 'time = distance ÷ speed = ' + d + ' ÷ ' + v + ' = ' + t + ' s.',
      pickW(t + ' s', [[d * v + ' s', 'Time = distance ÷ speed. Multiplying gives a much bigger number than makes sense.'], [n(v / d) + ' s', 'That is speed ÷ distance. Flip it: distance ÷ speed.'], [(d - v) + ' s', 'Subtracting doesn’t find time. Divide distance by speed.'], [(t + v) + ' s', d + ' ÷ ' + v + ' = ' + t + '.']]),
      ['d = rt, so t = d ÷ r.', 't = ' + d + ' ÷ ' + v + '.', 't = ' + t + ' seconds.'], track(d, { label: 'Speed: ' + v + ' tiles per second' }));
  });
  K('v2', 'speed', function (r) {
    var v = r.i(3, 12), t = r.i(10, 40), d = v * t; if (v === t) return null;
    return task('The world record run clears a ' + d + '-tile level in ' + t + ' seconds. What was the runner’s average speed?', { t: v + ' tiles/s' }, 'speed = distance ÷ time = ' + d + ' ÷ ' + t + ' = ' + v + ' tiles per second.',
      pickW(v + ' tiles/s', [[n(t / d) + ' tiles/s', 'That is time ÷ distance (seconds per tile). Speed is distance ÷ time.'], [d * t + ' tiles/s', 'Divide, don’t multiply: r = d ÷ t.'], [Math.abs(d - t) + ' tiles/s', 'Subtracting doesn’t give a rate. Divide.'], [v * 2 + ' tiles/s', d + ' ÷ ' + t + ' = ' + v + '.']]),
      ['d = rt, so r = d ÷ t.', 'r = ' + d + ' ÷ ' + t + '.', 'r = ' + v + ' tiles per second.'], track(d, { label: 'Record: ' + t + ' seconds' }));
  });
  K('v3', 'speed', function (r) {
    var v = r.i(3, 9), t1 = r.i(4, 12), d1 = v * t1; if (v === t1) return null;
    return task('The graph shows Bit’s run: distance in tiles against time in seconds. Bit reaches the checkpoint at ' + t1 + ' seconds and ' + d1 + ' tiles. What is the slope, which is Bit’s speed?', { t: v + ' tiles/s' }, 'slope = rise ÷ run = ' + d1 + ' tiles ÷ ' + t1 + ' s = ' + v + ' tiles per second.',
      pickW(v + ' tiles/s', [[n(t1 / d1) + ' tiles/s', 'That is run ÷ rise. Slope is rise (distance) ÷ run (time).'], [d1 + ' tiles/s', 'That is the distance at the checkpoint, not the speed.'], [(d1 - t1) + ' tiles/s', 'Slope divides: rise ÷ run.'], [(v + 1) + ' tiles/s', d1 + ' ÷ ' + t1 + ' = ' + v + '.']]),
      ['The line starts at (0, 0).', 'Rise = ' + d1 + ' tiles, run = ' + t1 + ' s.', 'Slope = ' + d1 + ' ÷ ' + t1 + ' = ' + v + ': the speed in tiles per second.'], dtGraph(v, t1));
  });
  K('v4', 'speed', function (r) {
    var b = r.i(4, 9), g = r.i(1, 4), a = b + g, t = r.i(3, 15), h = g * t;
    return task('The ghost of the record run starts ' + h + ' tiles ahead and runs ' + b + ' tiles per second. Bit runs ' + a + ' tiles per second. After how many seconds does Bit catch the ghost?', { t: t + ' s' }, 'Bit gains ' + a + ' − ' + b + ' = ' + g + ' tile' + (g > 1 ? 's' : '') + ' per second. ' + h + ' ÷ ' + g + ' = ' + t + ' s.',
      pickW(t + ' s', [[n(h / a) + ' s', 'That treats the ghost as standing still. It keeps running, so Bit only gains ' + g + ' per second.'], [n(h / (a + b)) + ' s', 'Add speeds only when two runners move toward each other. Here Bit chases the ghost.'], [n(h / b) + ' s', 'Use how fast Bit GAINS: ' + a + ' − ' + b + ' = ' + g + '.'], [(t + 2) + ' s', h + ' ÷ ' + g + ' = ' + t + '.']]),
      ['Bit: d = ' + a + 't. Ghost: d = ' + h + ' + ' + b + 't.', 'Set equal: ' + a + 't = ' + h + ' + ' + b + 't.', g + 't = ' + h + ', so t = ' + t + ' s.', 'Check: ' + a + ' × ' + t + ' = ' + a * t + ' and ' + h + ' + ' + b + ' × ' + t + ' = ' + (h + b * t) + ' ✓'], track(Math.ceil(a * t * 1.25), { ghost: h, label: 'Ghost: ' + b + ' tiles/s · Bit: ' + a + ' tiles/s' }));
  });
  K('v5', 'speed', function (r) {
    var s1 = r.i(150, 260), s2 = r.i(150, 260), s3 = r.i(120, 260), R0 = s1 + s2 + s3, X = s3 / 10, f = function (x) { return n(x / 10) + ' s'; };
    return task('The world record for all three levels is ' + f(R0) + '. Your splits so far: Level 1 took ' + f(s1) + ' and Level 2 took ' + f(s2) + '. How fast must Level 3 be to BEAT the record?', { t: 'less than ' + n(X) + ' s' }, f(R0) + ' − ' + f(s1) + ' − ' + f(s2) + ' = ' + n(X) + ' s. Beat means strictly faster: t < ' + n(X) + '.',
      pickW('less than ' + n(X) + ' s', [['more than ' + n(X) + ' s', 'More time makes the run SLOWER. To beat a record, the time must be less.'], ['less than ' + n((R0 - s1) / 10) + ' s', 'Subtract BOTH splits, not just Level 1.'], ['less than ' + n(Math.round(R0 / 3) / 10) + ' s', 'Equal thirds ignores your real splits.'], ['exactly ' + n(X) + ' s', 'Exactly that ties the record. Beating it needs less.']]),
      ['Let t = Level 3 time.', n(s1 / 10) + ' + ' + n(s2 / 10) + ' + t < ' + n(R0 / 10) + '.', n((s1 + s2) / 10) + ' + t < ' + n(R0 / 10) + '.', 't < ' + n(X) + ' seconds.'],
      splits([['Level 1', f(s1)], ['Level 2', f(s2)], ['Level 3', '?', '#f5c537'], ['World record', f(R0), '#f2668b']], 'Speedrun splits: Level 1 ' + f(s1) + ', Level 2 ' + f(s2) + ', Level 3 unknown, world record ' + f(R0) + '.'));
  });

  function launch(stars, seed) {      // stars: {jobId: 0..3}
    var r = R(seed), Q = 0; JOBS.forEach(function (j) { Q += stars[j.id] || 0; }); Q /= JOBS.length;
    var ev = r.sh(EVENTS).slice(0, 3), luck = 0;
    var out = ev.map(function (e) { var s = stars[e.job] || 0, d = e.good ? 0.25 + 0.25 * s / 3 * 2 : -0.75 + 0.25 * s; luck += d; return { e: e, s: s, d: d, msg: s >= 2 ? e.hi : e.lo }; });
    var lo = 1 + Q, hi = 3 + Q * 2 / 3, raw = 1 + Q * 4 / 3 + luck;
    var rating = Math.round(Math.max(lo, Math.min(hi, raw)) * 2) / 2;
    rating = Math.max(1, Math.min(5, rating));
    var score = Math.max(20, Math.min(99, Math.round(rating * 19 + r.i(0, 4))));
    return { rating: rating, score: score, events: out, Q: Q };
  }
  var BLURB = [[1.5, 'Bit deserved better. Patch it and try again.'], [2.5, 'Some fun ideas buried under rough edges.'], [3.5, 'A solid little platformer with real charm.'], [4.5, 'Tight jumps, fair loot, and a shop that respects players. Great debut.'], [9, 'An instant classic. Everyone is talking about Bit.']];

  /* ---------- UI ---------- */
  var CSS = '.ls-wrap{max-width:1100px}.ls-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.ls-dev{display:flex;gap:12px;align-items:flex-start;margin:0 0 16px}.ls-dev .ls-bub{background:var(--k-surface2);border:1px solid var(--k-line);border-radius:14px;padding:10px 14px;max-width:62ch}' +
    '.ls-jobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}.ls-job{display:flex;flex-direction:column;gap:6px;background:var(--k-surface);border:1px solid var(--k-line);border-radius:12px;padding:14px 16px;color:var(--k-ink);text-decoration:none}.ls-job:hover{border-color:var(--k-accent)}' +
    '.ls-job b{font-size:19px}.ls-job small{color:var(--k-mute)}.ls-stars{color:#f5c537;font-size:20px;letter-spacing:2px}.ls-stars .off{color:#4a4f7d}' +
    '.ls-meter{height:14px;border-radius:999px;background:var(--k-idle-bg);overflow:hidden;flex:1 1 200px}.ls-meter i{display:block;height:100%;background:linear-gradient(90deg,#4fd1c5,#f5c537)}' +
    '.ls-play{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}@media(max-width:860px){.ls-play{grid-template-columns:1fr}}' +
    '.ls-svg{width:100%;height:auto;max-height:340px;display:block;border-radius:10px}.ls-tap{cursor:pointer}.ls-tap:hover{fill:rgba(79,209,197,.35)}' +
    '.ls-fade{opacity:.35}.ls-pop{transform-box:fill-box;transform-origin:center;animation:lsPop .5s ease-out}@keyframes lsPop{0%{transform:scale(.2)}100%{transform:scale(1)}}' +
    '.ls-hop{animation:lsHop .7s ease-in-out 2}.ls-fall{animation:lsFall 1.1s ease-in forwards}@keyframes lsHop{50%{transform:translateY(var(--dy))}}@keyframes lsFall{to{transform:translateY(var(--dy));opacity:0}}' +
    '' +
    '.ls-grow{transform-box:fill-box;transform-origin:bottom;animation:lsGrow .6s ease-out}@keyframes lsGrow{from{transform:scaleY(0)}}.ls-draw{animation:lsDash 1.4s linear}@keyframes lsDash{from{stroke-dashoffset:200}}' +
    '.ls-sol{margin:8px 0 0;padding-left:22px}.ls-sol li{margin:2px 0}.ls-prac{display:inline-block;margin:0 0 8px;font-size:14px;font-weight:800;color:var(--k-warn-ink);background:var(--k-warn-bg);border-radius:999px;padding:2px 10px}' +
    '.ls-ev{display:flex;gap:12px;align-items:flex-start;background:var(--k-surface2);border:1px solid var(--k-line);border-radius:12px;padding:12px 14px;margin:0 0 10px;opacity:0;animation:lsIn .5s ease-out forwards}' +
    '.ls-ev .ls-ei{font-size:30px}.ls-ev.good{border-left:6px solid var(--k-good)}.ls-ev.bad{border-left:6px solid var(--k-bad)}@keyframes lsIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '.ls-big{font-size:44px;color:#f5c537;letter-spacing:4px}.ls-score{display:inline-grid;place-items:center;width:84px;height:84px;border-radius:50%;border:5px solid #3ecf8e;font-size:30px;font-weight:900}' +
    '.ls-name select{font:inherit;min-height:44px;padding:6px 8px;border-radius:8px;background:var(--k-surface2);color:var(--k-ink);border:2px solid var(--k-line)}' +
    '@media (prefers-reduced-motion:reduce){.ls-pop,.ls-hop,.ls-fall,.ls-grow,.ls-draw,.ls-ev{animation:none!important;opacity:1}}';
  var ADJ = ['Super', 'Pixel', 'Turbo', 'Mega', 'Cosmic', 'Neon', 'Tiny', 'Brave', 'Hyper', 'Lucky'];
  var NOUN = ['Bit', 'Jump', 'Quest', 'Dash', 'Leap', 'Bounce', 'Run', 'Adventure', 'Escape', 'Climb'];
  var DEVSVG = '<svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27" fill="#3b2a8f"/><circle cx="28" cy="23" r="11" fill="#8d5a3b"/><path d="M17 20c0-8 22-10 22 0-4-3-17-3-22 0z" fill="#1d1208"/><path d="M10 50c3-11 33-11 36 0z" fill="#4fd1c5"/><rect x="20" y="21" width="7" height="5" rx="2" fill="none" stroke="#111" stroke-width="1.6"/><rect x="29" y="21" width="7" height="5" rx="2" fill="none" stroke="#111" stroke-width="1.6"/></svg>';

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function store(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function starHTML(k) { var h = '<span class="ls-stars" aria-label="' + k + ' of 3 stars">'; for (var i = 0; i < 3; i++) h += i < k ? '★' : '<span class="off">★</span>'; return h + '</span>'; }
  function bigStars(x) { var h = ''; for (var i = 1; i <= 5; i++) h += x >= i ? '★' : x >= i - 0.5 ? '⯪' : '☆'; return h; }
  function say(t) { try { var s = window.speechSynthesis; s.cancel(); s.speak(new SpeechSynthesisUtterance(strip(t).replace(/−/g, 'minus '))); } catch (e) {} }

  function mount(el, ctx) {
    ctx = ctx || {};
    if (!document.getElementById('ls-css')) { var st0 = document.createElement('style'); st0.id = 'ls-css'; st0.textContent = CSS; document.head.appendChild(st0); }
    var st = load(); st.stars = st.stars || {}; st.launches = st.launches || [];
    function totalStars() { var t = 0; JOBS.forEach(function (j) { t += st.stars[j.id] || 0; }); return t; }
    function jobsWithStar() { return JOBS.filter(function (j) { return (st.stars[j.id] || 0) > 0; }).length; }
    function gameName() { return st.name ? ADJ[st.name[0]] + ' ' + NOUN[st.name[1]] : 'Untitled Game'; }
    function saveSpot(where) { if (ctx.save) ctx.save({ href: '#/studio', label: 'Level Up Studio', where: where, u: 1 }); }

    function studio() {
      saveSpot(gameName() + ' · ' + totalStars() + ' of ' + JOBS.length * 3 + ' stars');
      var canLaunch = jobsWithStar() >= 4, last = st.launches[st.launches.length - 1];
      var h = '<div class="ls-wrap"><div class="k-bar"><a class="k-btn k-tertiary" href="#/">← All Units</a><span class="k-name"><b>Level Up Studio</b> · Platformer</span></div>' +
        '<h2>🎮 Level Up Studio</h2><div class="ls-dev">' + DEVSVG + '<div class="ls-bub"><b>Dev, your studio lead:</b> ' + (st.name ? 'Welcome back! ' + (canLaunch ? 'We have enough to launch. Or polish a job first: more stars, better launch.' : 'Finish at least 4 jobs with a star each, then we launch.') : 'Welcome to the team! First, name our game. Then each job below is one part of building it.') + '</div></div>';
      h += '<div class="card ls-name"><div class="label">Your game</div><div class="ls-top"><label>Name: <select id="lsA" aria-label="First word">' + ADJ.map(function (a, i) { return '<option value="' + i + '"' + (st.name && st.name[0] === i ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' +
        '<select id="lsB" aria-label="Second word">' + NOUN.map(function (a, i) { return '<option value="' + i + '"' + (st.name && st.name[1] === i ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select>' +
        '<span class="ls-meter" role="img" aria-label="Quality: ' + totalStars() + ' of ' + JOBS.length * 3 + ' stars"><i style="width:' + Math.round(totalStars() / (JOBS.length * 3) * 100) + '%"></i></span><b>Quality ' + totalStars() + ' / ' + JOBS.length * 3 + ' ★</b></div>' +
        (last ? '<p class="mute" style="margin:8px 0 0">Last launch (Version ' + last.ver + '): ' + bigStars(last.rating) + ' · review score ' + last.score + '/100</p>' : '') + '</div>';
      h += '<div class="label sec">Jobs</div><div class="ls-jobs">' + JOBS.map(function (j) {
        var cur = st.cur && st.cur.job === j.id;
        return '<a class="ls-job" href="#/studio/' + j.id + '"><span style="font-size:28px">' + j.icon + '</span><b>' + j.name + '</b><small>' + j.skill + '</small>' + starHTML(st.stars[j.id] || 0) + '<span class="k-status ' + (cur ? 'k-going">Resume · task ' + (st.cur.i + 1) + ' of 5' : (st.stars[j.id] ? 'k-done">Replay to raise your stars' : 'k-new">Not started')) + '</span></a>';
      }).join('') + '</div>';
      h += '<div class="k-next" style="margin-top:20px"><p class="k-why">' + (canLaunch ? '🚀 Ready for Launch Day! Three surprise events will happen. Your stars decide how well you handle them.' : '🚀 Launch Day unlocks when 4 jobs have at least one star (' + jobsWithStar() + ' of 4 so far).') + '</p>' +
        (canLaunch ? '<a class="k-btn k-primary" href="#/studio/launch">Launch ' + (st.launches.length ? 'Version 1.' + st.launches.length : 'the Game') + '</a>' : '<button class="k-btn k-primary" disabled>Launch the Game</button>') + '</div>';
      h += '<p class="mute" style="font-size:14px">Your studio is saved in this browser only. Everything in the game is made up, and drawn just for this site.</p></div>';
      el.innerHTML = h;
      function nm() { st.name = [+el.querySelector('#lsA').value, +el.querySelector('#lsB').value]; store(st); }
      el.querySelector('#lsA').onchange = nm; el.querySelector('#lsB').onchange = nm;
      if (!st.name) { st.name = [Math.floor(Math.random() * ADJ.length), Math.floor(Math.random() * NOUN.length)]; store(st); el.querySelector('#lsA').value = st.name[0]; el.querySelector('#lsB').value = st.name[1]; }
    }

    function makeTask(kid, seed) { var r = R(seed), t = null, tries = 0; while (!t && tries++ < 400) t = KINDS[kid].gen(r); return t; }
    function job(jid) {
      var J = JOBS.filter(function (j) { return j.id === jid; })[0]; if (!J) return studio();
      if (!st.cur || st.cur.job !== jid) {
        var kinds = Object.keys(KINDS).filter(function (k) { return KINDS[k].job === jid; }), r = R(Date.now() & 0x7fffffff);
        st.cur = { job: jid, i: 0, right: 0, plan: r.sh(kinds).map(function (k) { return [k, r.i(1, 1e9)]; }), done: [] }; store(st);
      }
      showTask(J, null);
    }
    function showTask(J, prac) {
      var c = st.cur, slot = c.plan[c.i], t = prac ? makeTask(prac[0], prac[1]) : makeTask(slot[0], slot[1]);
      var order = R((prac ? prac[1] : slot[1]) + 77).sh([0, 1, 2, 3].slice(0, t.ch.length));
      saveSpot(J.name + ' · task ' + Math.min(5, c.i + 1) + ' of 5');
      el.innerHTML = '<div class="ls-wrap"><div class="k-bar"><a class="k-btn k-tertiary" href="#/studio">← Studio</a><span class="k-name">Level Up Studio · <b>' + J.name + '</b></span><span class="k-prog">' + (prac ? 'Practice' : 'Task ' + (c.i + 1) + ' of 5') + '</span></div>' +
        '<div class="k-track"><i style="width:' + (c.i / 5 * 100) + '%"></i></div>' +
        '<div class="ls-play"><div class="card" id="lsScene">' + t.scene(null) + '</div><div class="card">' + (prac ? '<span class="ls-prac">Practice: this one doesn’t change your stars</span>' : '') +
        '<p class="k-q">' + t.q + '</p><button class="k-spk" id="lsSay" type="button">🔊 <span>Read Aloud</span></button><div id="lsOpts" style="margin-top:10px">' +
        order.map(function (k, i) { return '<button class="k-opt" data-k="' + k + '"><span class="k-l">' + 'ABCD'[i] + '</span><span>' + t.ch[k].t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div><div id="lsFb" aria-live="polite"></div></div></div></div>';
      el.querySelector('#lsSay').onclick = function () { say(t.q); };
      function answer(pick, btn) {
        if (el.querySelector('#lsOpts').dataset.done) return; el.querySelector('#lsOpts').dataset.done = 1;
        var ok = !!pick.ok;
        [].forEach.call(el.querySelectorAll('.k-opt'), function (b) { b.disabled = true; var ch = t.ch[+b.dataset.k]; if (ch.ok) { b.classList.add('k-right'); b.querySelector('.k-mark').textContent = '✓ Correct'; } else if (b === btn) { b.classList.add('k-wrong'); b.querySelector('.k-mark').textContent = '✗ Your pick'; } });
        el.querySelector('#lsScene').innerHTML = t.scene(pick);
        var right = t.ch[0], last = prac ? c.i >= 5 : c.i === 4;
        if (!prac) { if (ok) c.right++; c.done.push(ok ? 1 : 0); c.i++; store(st); }
        el.querySelector('#lsFb').innerHTML = '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (ok ? '✓ Correct!' : '✗ Not quite.') + '</p>' + (ok ? '' : '<p class="k-line"><b>' + pick.t + ':</b> ' + pick.why + '</p>') +
          '<p class="k-line"><b>The answer is ' + right.t + '.</b> ' + right.why + '</p><details' + (ok ? '' : ' open') + '><summary style="cursor:pointer;font-weight:700;margin-top:6px">Step by step</summary><ol class="ls-sol">' + t.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details></div>' +
          '<div class="k-actions">' + (!ok ? '<button class="k-btn k-primary" id="lsLike">Try One Like It</button>' : '') +
          '<button class="k-btn ' + (ok ? 'k-primary' : 'k-secondary') + '" id="lsNext">' + (last ? 'See My Stars' : prac ? 'Back to the Job' : 'Next Task') + '</button></div>';
        if (ctx.voice) say((ok ? 'Correct. ' : 'Not quite. ') + right.why);
        var lk = el.querySelector('#lsLike'); if (lk) lk.onclick = function () { showTask(J, [prac ? prac[0] : slot[0], Math.floor(Math.random() * 1e9)]); };
        el.querySelector('#lsNext').onclick = function () { if (c.i >= 5) return results(J); showTask(J, null); };
      }
      [].forEach.call(el.querySelectorAll('.k-opt'), function (b) { b.onclick = function () { answer(t.ch[+b.dataset.k], b); }; });
      [].forEach.call(el.querySelectorAll('.ls-tap'), function (dot) {
        dot.onclick = function () {
          var x = +dot.dataset.x, y = +dot.dataset.y, hit = null, hb = null;
          t.ch.forEach(function (ch, k) { if (ch.pt && ch.pt[0] === x && ch.pt[1] === y) { hit = ch; hb = el.querySelector('.k-opt[data-k="' + k + '"]'); } });
          if (!hit) hit = { t: P(x, y), pt: [x, y], why: 'That spot is ' + P(x, y) + ': ' + dir(x || 0, 'right', 'left') + ' then ' + dir(y || 0, 'up', 'down') + '. Count x (left/right) first, then y (up/down).' };
          answer(hit, hb);
        };
      });
    }
    function results(J) {
      var c = st.cur, k = c.right >= 5 ? 3 : c.right === 4 ? 2 : c.right === 3 ? 1 : 0, old = st.stars[J.id] || 0;
      if (k > old) st.stars[J.id] = k; st.cur = null; store(st);
      saveSpot(gameName() + ' · ' + totalStars() + ' of ' + JOBS.length * 3 + ' stars');
      var canLaunch = jobsWithStar() >= 4;
      el.innerHTML = '<div class="ls-wrap"><div class="k-bar"><a class="k-btn k-tertiary" href="#/studio">← Studio</a><span class="k-name">Level Up Studio · <b>' + J.name + '</b></span></div>' +
        '<div class="card k-results"><p class="k-score">' + c.right + ' of 5 right · ' + starHTML(k) + '</p><p class="k-sub">' + (k > old ? 'New best for ' + J.name + '!' : old ? 'Your best is still ' + old + ' ★.' : '') + ' ' + (k === 3 ? 'Dev: “That’s launch-ready work.”' : k ? 'Dev: “Good progress. Replay it to polish.”' : 'Dev: “Let’s try that job again. Read the steps on the ones you missed.”') + '</p></div>' +
        '<div class="k-next"><p class="k-why">Recommended next: ' + (canLaunch ? 'launch the game, or polish a job for more stars.' : 'another job (' + jobsWithStar() + ' of 4 needed to launch).') + '</p><div class="row">' +
        (canLaunch ? '<a class="k-btn k-primary" href="#/studio/launch">Go to Launch Day</a>' : '<a class="k-btn k-primary" href="#/studio">Back to the Studio</a>') + '<a class="k-btn k-secondary" href="#/studio/' + J.id + '" id="lsAgain">Play ' + J.name + ' Again</a>' + (canLaunch ? '<a class="k-btn k-tertiary" href="#/studio">Back to the Studio</a>' : '') + '</div></div></div>';
      el.querySelector('#lsAgain').onclick = function (e) { e.preventDefault(); job(J.id); };
    }
    function launchDay() {
      if (jobsWithStar() < 4) return studio();
      var ver0 = '1.' + st.launches.length;
      el.innerHTML = '<div class="ls-wrap"><div class="k-bar"><a class="k-btn k-tertiary" href="#/studio">← Studio</a><span class="k-name">Level Up Studio · <b>Launch Day</b></span></div><h2>🚀 Launch Day: ' + esc(gameName()) + ' (Version ' + ver0 + ')</h2>' +
        '<div class="ls-dev">' + DEVSVG + '<div class="ls-bub"><b>Dev:</b> This is it! When we launch, three surprise events will happen. Each one goes better if the job it depends on has more stars. Your quality: ' + totalStars() + ' of 18 ★.</div></div>' +
        '<div class="k-next"><p class="k-why">Ready?</p><div class="row"><button class="k-btn k-primary" id="lsGo">🚀 Launch!</button><a class="k-btn k-secondary" href="#/studio">Polish a Job First</a></div></div></div>';
      el.querySelector('#lsGo').onclick = doLaunch;
    }
    function doLaunch() {
      var L = launch(st.stars, (Date.now() & 0x7fffffff) + 1), ver = '1.' + st.launches.length;
      st.launches.push({ ver: ver, rating: L.rating, score: L.score }); store(st);
      var blurb = BLURB.filter(function (b) { return L.rating < b[0]; })[0][1];
      var h = '<div class="ls-wrap"><div class="k-bar"><a class="k-btn k-tertiary" href="#/studio">← Studio</a><span class="k-name">Level Up Studio · <b>Launch Day</b></span></div><h2>🚀 Launch Day: ' + esc(gameName()) + ' (Version ' + ver + ')</h2>';
      L.events.forEach(function (x, i) {
        h += '<div class="ls-ev ' + (x.e.good ? 'good' : 'bad') + '" style="animation-delay:' + (0.4 + i * 1.3) + 's"><span class="ls-ei">' + x.e.icon + '</span><div><b>' + x.e.t + '</b><br>' + x.msg + '<br><small class="mute">' + JOBS.filter(function (j) { return j.id === x.e.job; })[0].name + ': ' + (x.s) + ' ★ ' + (x.e.good ? (x.s >= 2 ? '(you made the most of it)' : '(more stars here would have helped more)') : x.s >= 2 ? '(you limited the damage)' : '(more stars here would have helped)') + '</small></div></div>';
      });
      h += '<div class="card ls-ev" style="animation-delay:' + (0.4 + 3 * 1.3) + 's;display:block"><div class="ls-top"><span class="ls-score" aria-label="Review score ' + L.score + ' out of 100">' + L.score + '</span><div><div class="ls-big" aria-label="' + L.rating + ' out of 5 stars">' + bigStars(L.rating) + '</div><b>“' + blurb + '”</b><br><small class="mute">Review score out of 100 from a made-up review site.</small></div></div></div>' +
        '<div class="k-next"><p class="k-why">' + (L.Q >= 3 ? 'Every job at 3 stars: amazing work, designer.' : 'Raise any job’s stars, then release Version 1.' + st.launches.length + '. More stars means less bad luck can hurt you.') + '</p><div class="row"><a class="k-btn k-primary" href="#/studio">Back to the Studio</a><button class="k-btn k-secondary" id="lsRe">Launch Again</button></div></div></div>';
      el.innerHTML = h; el.querySelector('#lsRe').onclick = launchDay;
    }
    var p = (location.hash.split('/')[2] || '');
    if (p === 'launch') return launchDay();
    if (p) return job(p);
    studio();
  }

  var api = { mount: mount, JOBS: JOBS, KINDS: KINDS, R: R, launch: launch };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.A1STUDIO = api;
})();
