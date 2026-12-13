/* asl.cool/chem: "Watch it step by step" walkthroughs for Unit 2 (Heat and States of Matter), plus 'heat' (energy diagrams,
   the Unit 10 part of Heat & Energy). Player and helpers: walk.js. Each one uses its OWN example numbers.
   Same pictures as the activities: blue particles (solids vibrate, liquids slide, gases fly), water's heating curve,
   thermometers, the foam-cup calorimeter. Heat math in calories, like the class. */
(function () {
  var C = window.Chem; if (!C || !C.walk) return;
  var W = C.wd, K = C.WC;
  var GOOD = K.good, BAD = K.bad, Y = K.yellow, BLUE = K.blue, PURP = K.purple, INK = K.ink, MUTE = K.mute;
  var HOT = '#f59e0b', COLD = '#38bdf8', PC = '#4ab0f5', CU = '#c87533';
  var QCOL = ['#f472b6', '#60a5fa', '#34d399', '#fbbf24', '#a78bfa'];

  function f(v) { return String(Math.round(v * 10) / 10); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rng(seed) { var s = seed || 7; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function loop(attr, vals, dur, begin) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" dur="' + dur + 's"' + (begin ? ' begin="' + begin + 's"' : '') + ' repeatCount="indefinite"/>'; }
  function once(attr, from, to, dur, begin) { return '<animate attributeName="' + attr + '" from="' + from + '" to="' + to + '" dur="' + dur + 's" begin="' + (begin || 0) + 's" fill="freeze"/>'; }
  /* fade a group in after a delay (now) or show it (not now) */
  function later(inner, now, begin) {
    if (!now) return '<g>' + inner + '</g>';
    return '<g opacity="0">' + once('opacity', 0, 1, 0.4, begin) + inner + '</g>';
  }
  function cls(now, c) { return now ? ' class="' + c + '"' : ''; }

  /* ---------- particles (the same look as the site's zoom boxes) ---------- */
  function dot(x, y, inner, stroke) { return '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="7" fill="' + PC + '" stroke="' + (stroke || '#dff1ff') + '" stroke-width="' + (stroke ? 2.5 : 1) + '">' + (inner || '') + '</circle>'; }
  function jig(x, y, amp, dur) {
    return dot(x, y, loop('cx', [f(x), f(x + amp), f(x - amp), f(x)], dur.toFixed(2)) + loop('cy', [f(y), f(y - amp), f(y + amp * 0.6), f(y)], (dur * 1.3).toFixed(2)));
  }
  function slideP(x, y, box, dur, r, stroke) {
    var xs = [x], ys = [y];
    for (var i = 0; i < 3; i++) { xs.push(clamp(x + (r() - 0.5) * 50, box[0], box[2])); ys.push(clamp(y + (r() - 0.5) * 14, box[1], box[3])); }
    xs.push(x); ys.push(y);
    return dot(x, y, loop('cx', xs.map(f), dur.toFixed(2)) + loop('cy', ys.map(f), (dur * 1.1).toFixed(2)), stroke);
  }
  function fly(x1, y1, x2, y2, dur, r) {
    var xs = [], ys = [];
    for (var i = 0; i < 4; i++) { xs.push(x1 + r() * (x2 - x1)); ys.push(y1 + r() * (y2 - y1)); }
    xs.push(xs[0]); ys.push(ys[0]);
    return dot(xs[0], ys[0], loop('cx', xs.map(f), dur.toFixed(2)) + loop('cy', ys.map(f), dur.toFixed(2)));
  }
  /* a container of particles. kind: solid | amorph | liquid | gas | boil (liquid with some gas above); sp 1 = normal, 2 = hot */
  function pbox(kind, x, y, w, h, sp, seed, o) {
    o = o || {}; sp = sp || 1;
    var r = rng(seed || 11), out = W.box(x, y, w, h, { c: '#5d6390', fill: '#151833', r: 12, sw: 2.5 }), i, j;
    var x1 = x + 13, x2 = x + w - 13, y1 = y + 13, y2 = y + h - 13;
    if (kind === 'solid' || kind === 'amorph') {
      var cols = o.cols || 7, rows = o.rows || 3, gx = x + w / 2 - (cols - 1) * 8;
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        var px = gx + i * 16, py = y2 - j * 16;
        if (kind === 'amorph') { px += (r() - 0.5) * 9 + (j % 2) * 5; py += (r() - 0.5) * 8; }
        out += jig(px, py, 1.3 * sp, 0.4 / sp + r() * 0.12);
      }
    } else if (kind === 'liquid' || kind === 'boil') {
      var per = Math.floor((w - 26) / 16), rowsL = o.rows || 2;
      for (j = 0; j < rowsL; j++) for (i = 0; i < per; i++) {
        if (kind === 'boil' && j === rowsL - 1 && i % 3 === 1) continue;
        out += slideP(x1 + i * 16 + (j % 2) * 6, y2 - j * 15, [x1, y2 - rowsL * 15, x2, y2], 2.6 / sp + r() * 0.8, r);
      }
      if (kind === 'boil') for (i = 0; i < (o.gas || 4); i++) out += fly(x1, y1, x2, y2 - rowsL * 15 - 8, 1.1 + r() * 0.5, r);
    } else {
      for (i = 0; i < (o.n || 8); i++) out += fly(x1, y1, x2, y2, 1.9 / sp + r() * 0.8, r);
    }
    return out;
  }

  /* ---------- a thermometer: liquid moves from t1 to t2 (now) or sits at t2 ---------- */
  function therm(x, top, bot, ys, t1, t2, now, col, dur, begin) {
    var yb = bot + 12, a = ys(t1), b = ys(t2), s = now ? a : b;
    return '<rect x="' + (x - 8) + '" y="' + top + '" width="16" height="' + (bot - top + 6) + '" rx="8" fill="#232a4d" stroke="' + MUTE + '"/>' +
      '<circle cx="' + x + '" cy="' + yb + '" r="13" fill="' + col + '"/>' +
      '<rect x="' + (x - 4.5) + '" width="9" y="' + f(s) + '" height="' + f(yb - s) + '" fill="' + col + '">' +
      (now && t1 !== t2 ? once('y', f(a), f(b), dur || 1.6, begin) + once('height', f(yb - a), f(yb - b), dur || 1.6, begin) : '') + '</rect>';
  }
  /* heat dots that travel from (x1,y1) to (x2,y2) over and over */
  function heatFlow(x1, y1, x2, y2, n, spread) {
    var o = '';
    for (var i = 0; i < n; i++) {
      var dy = (i - (n - 1) / 2) * (spread || 10), b = (i * 0.4).toFixed(2);
      o += '<circle r="5" cx="' + x1 + '" cy="' + (y1 + dy) + '" fill="' + Y + '" opacity="0">' + loop('cx', [x1, x2], 1.6, b) + loop('cy', [y1 + dy, y2 + dy], 1.6, b) + loop('opacity', [0, 1, 1, 0], 1.6, b) + '</circle>';
    }
    return o;
  }

  /* ---------- water's heating curve (same shape as the activities) ---------- */
  function hcGeo(Ts, Te, yLo, yHi, o) {
    o = o || {};
    var X0 = o.x0 || 70, X1 = o.x1 || 340, TOP = o.top || 26, BOT = o.bot || 236;
    var y = function (T) { return BOT - (T - yLo) / (yHi - yLo) * (BOT - TOP); };
    var sp = X1 - X0, xs = [X0, X0 + sp * 0.13, X0 + sp * 0.3, X0 + sp * 0.52, X0 + sp * 0.84, X1];
    var Ts2 = [Ts, 0, 0, 100, 100, Te], pts = xs.map(function (x, i) { return [x, y(Ts2[i])]; });
    var G = { y: y, pts: pts, X0: X0, X1: X1, TOP: TOP, BOT: BOT, T: Ts2 };
    /* a point on part i (0..4) at temperature T (sloped parts) or fraction u (flat parts) */
    G.at = function (i, T, u) {
      var a = pts[i], b = pts[i + 1];
      if (a[1] === b[1]) return [a[0] + (b[0] - a[0]) * (u == null ? 0.5 : u), a[1]];
      var k = (T - Ts2[i]) / (Ts2[i + 1] - Ts2[i]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    return G;
  }
  function hcAxes(G, ticks) {
    var s = '<line x1="' + (G.X0 - 14) + '" y1="' + (G.TOP - 8) + '" x2="' + (G.X0 - 14) + '" y2="' + (G.BOT + 14) + '" stroke="' + MUTE + '" stroke-width="2"/>' +
      '<line x1="' + (G.X0 - 14) + '" y1="' + (G.BOT + 14) + '" x2="' + (G.X1 + 8) + '" y2="' + (G.BOT + 14) + '" stroke="' + MUTE + '" stroke-width="2"/>' +
      W.t((G.X0 + G.X1) / 2, G.BOT + 40, 'Heat added →', { size: 16, c: MUTE, w: 600 }) +
      '<text transform="translate(18 ' + ((G.TOP + G.BOT) / 2) + ') rotate(-90)" text-anchor="middle" font-size="16" font-weight="600" fill="' + MUTE + '">Temperature (°C)</text>';
    (ticks || [0, 100]).forEach(function (t) {
      s += '<line x1="' + (G.X0 - 14) + '" y1="' + f(G.y(t)) + '" x2="' + G.X1 + '" y2="' + f(G.y(t)) + '" stroke="#4a5380" stroke-dasharray="2 5"/>' +
        W.t(G.X0 - 18, G.y(t) + 6, String(t).replace('-', '−'), { size: 16, c: MUTE, a: 'end', w: 600 });
    });
    return s;
  }
  function hcLine(G, now) {
    return '<polyline points="' + G.pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="none" stroke="#8a94b8" stroke-width="4" stroke-linejoin="round"' + cls(now, 'w-tr') + '/>';
  }
  function seg(G, i, col, now, sw, from, to) {
    var a = from || G.pts[i], b = to || G.pts[i + 1];
    return '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + col + '" stroke-width="' + (sw || 7) + '" stroke-linecap="round"' + cls(now, 'w-tr') + '/>';
  }
  /* a white dot that rides from a to b (now, looping) or sits at b */
  function rider(a, b, now, back) {
    if (back) { var t = a; a = b; b = t; }
    if (!now) return '<circle cx="' + f(b[0]) + '" cy="' + f(b[1]) + '" r="8" fill="#fff" stroke="#12142a" stroke-width="2"/>';
    return '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="8" fill="#fff" stroke="#12142a" stroke-width="2">' +
      loop('cx', [f(a[0]), f(a[0]), f(b[0]), f(b[0])], 3.2) + loop('cy', [f(a[1]), f(a[1]), f(b[1]), f(b[1])], 3.2) + '</circle>';
  }

  /* =====================================================================================
     s-state: Solid, liquid or gas?
     ===================================================================================== */
  var BX = [25, 235, 445];
  function stateCol(i, kind, name, line, now) {
    var x = BX[i];
    return '<g' + cls(now, 'w-in') + '>' + pbox(kind, x, 26, 170, 150, 1, 5 + i * 7, kind === 'gas' ? { n: 8 } : {}) +
      W.t(x + 85, 204, name, { size: 22 }) + W.t(x + 85, 228, line, { size: 16, c: MUTE, w: 600 }) + '</g>';
  }
  C.walk.reg('s-state', { title: 'Solid, liquid or gas?', steps: [
    { cap: 'In a <b>solid</b>, the particles are packed in neat rows. They only <b>vibrate in place</b>. A solid keeps its own shape and volume.',
      svg: function (now) { return stateCol(0, 'solid', 'Solid', 'rows · vibrate in place', now); } },
    { cap: 'In a <b>liquid</b>, the particles still touch, but they <b>slide past each other</b>. A liquid takes the shape of the bottom of its container.',
      svg: function (now) { return stateCol(1, 'liquid', 'Liquid', 'touching · sliding', now); } },
    { cap: 'In a <b>gas</b>, the particles are <b>far apart</b> and fly fast. A gas fills the whole container, and you can squeeze it into less space.',
      svg: function (now) { return stateCol(2, 'gas', 'Gas', 'far apart · flying', now); } },
    { cap: 'Solid → liquid → gas: the particles move <b>faster</b>, spread <b>farther apart</b>, and the attractions get <b>weaker</b>.',
      svg: function (now) {
        return W.arrow(40, 254, 600, 254, { c: BAD, sw: 4, cls: now ? 'w-tr' : '' }) +
          later(W.t(320, 284, 'add energy: faster · farther apart · weaker attractions', { size: 17, c: BAD }), now, 1.1);
      } },
    { clear: true, cap: 'Some solids have <b>no pattern</b>: glass, plastic, and wax. The particles are stuck in place, but jumbled. That is an <b>amorphous solid</b>. It softens slowly instead of melting at one temperature.',
      svg: function (now) {
        return '<g>' + pbox('solid', 90, 30, 180, 150, 1, 3) + W.t(180, 208, 'Crystalline solid', { size: 20 }) + W.t(180, 232, 'a repeating pattern (ice, salt)', { size: 16, c: MUTE, w: 600 }) + '</g>' +
          '<g' + cls(now, 'w-in') + ' style="animation-delay:.5s">' + pbox('amorph', 370, 30, 180, 150, 1, 9) + W.t(460, 208, 'Amorphous solid', { size: 20, c: Y }) + W.t(460, 232, 'no pattern (glass, plastic)', { size: 16, c: MUTE, w: 600 }) + '</g>';
      } },
    { clear: true, cap: 'The check: <b>rows and shaking</b> = solid. <b>Touching and sliding</b> = liquid. <b>Far apart and flying</b> = gas.',
      svg: function (now) {
        var rows = [['solid', 'Packed in rows, shaking in place', 'solid'], ['liquid', 'Touching, sliding past each other', 'liquid'], ['gas', 'Far apart, flying fast', 'gas']], s = '';
        rows.forEach(function (r, i) {
          var y = 14 + i * 96;
          s += '<g' + cls(now, 'w-in') + ' style="animation-delay:' + (i * 0.4) + 's">' + pbox(r[0], 70, y, 150, 84, 1, 21 + i, r[0] === 'solid' ? { cols: 6, rows: 3 } : r[0] === 'gas' ? { n: 5 } : { rows: 2 }) +
            W.t(250, y + 40, r[1], { size: 20, a: 'start' }) + W.t(250, y + 66, '= ' + r[2], { size: 20, a: 'start', c: GOOD }) + '</g>';
        });
        return s;
      } }
  ] });

  /* =====================================================================================
     s-energy: kinetic and potential energy
     ===================================================================================== */
  var GE = hcGeo(-30, 130, -40, 140, { x0: 76, x1: 340 });
  function eCurve(now) { return hcAxes(GE) + hcLine(GE, now); }
  C.walk.reg('s-energy', { title: 'Kinetic and potential energy', steps: [
    { cap: 'Here is the heating curve of water. Heat is added <b>the whole time</b>, from left to right.',
      svg: function (now) { return eCurve(now) + later(W.arrow(380, 150, 600, 150, { c: BAD, sw: 4 }) + W.t(490, 136, 'heat in the whole time', { size: 18, c: BAD }), now, 1.2); } },
    { clear: true, cap: 'Warm liquid water from <b>30 °C to 60 °C</b>. The line <b>slopes up</b>, and the particles move faster: <b>kinetic energy goes up</b>. Temperature measures the <b>average kinetic energy</b>.',
      svg: function (now) {
        var a = GE.at(2, 30), b = GE.at(2, 60);
        return eCurve(false) + seg(GE, 2, Y, now, 8, a, b) + rider(a, b, now) +
          pbox('liquid', 400, 24, 210, 110, 2.2, 4) + W.t(505, 166, '30 °C → 60 °C', { size: 20 }) +
          W.t(505, 196, 'temperature ↑', { size: 18, c: Y }) + W.t(505, 224, 'kinetic energy ↑', { size: 20, c: GOOD });
      } },
    { clear: true, cap: 'Now the water boils at <b>100 °C</b>. The line is <b>flat</b>: the temperature stays the same, so kinetic energy stays the same. The energy pulls the particles apart: <b>potential energy goes up</b>.',
      svg: function (now) {
        return eCurve(false) + seg(GE, 3, PURP, now, 8) + rider(GE.pts[3], GE.pts[4], now) +
          pbox('boil', 400, 24, 210, 110, 1, 6, { gas: 4 }) + W.t(505, 166, '100 °C → 100 °C', { size: 20 }) +
          W.t(505, 196, 'kinetic energy: same', { size: 18, c: MUTE }) + W.t(505, 224, 'potential energy ↑', { size: 20, c: PURP });
      } },
    { clear: true, cap: 'Every <b>sloped part</b>: kinetic energy changes, potential energy stays the same. Every <b>flat part</b>: potential energy changes, kinetic energy stays the same.',
      svg: function (now) {
        return eCurve(false) + seg(GE, 0, Y, now, 7) + seg(GE, 2, Y, now, 7) + seg(GE, 4, Y, now, 7) + seg(GE, 1, PURP, now, 7) + seg(GE, 3, PURP, now, 7) +
          later(W.box(380, 50, 240, 80, { c: Y, sw: 2.5 }) + W.t(500, 82, 'Sloped part', { size: 20, c: Y }) + W.t(500, 110, 'temperature changes: KE', { size: 17 }) +
            W.box(380, 150, 240, 80, { c: PURP, sw: 2.5 }) + W.t(500, 182, 'Flat part', { size: 20, c: PURP }) + W.t(500, 210, 'phase changes: PE', { size: 17 }), now, 1.2);
      } },
    { clear: true, cap: 'Going backward is <b>cooling</b>: energy goes <b>out</b>. When water freezes at 0 °C, the particles come together. <b>Potential energy goes down</b>, and energy is given off (exothermic).',
      svg: function (now) {
        return eCurve(false) + seg(GE, 1, COLD, now, 8) + rider(GE.pts[1], GE.pts[2], now, true) +
          pbox('solid', 400, 24, 210, 110, 1, 8, { cols: 9 }) + W.t(505, 166, 'Freezing: liquid → solid', { size: 18 }) +
          W.t(505, 196, 'potential energy ↓', { size: 20, c: COLD }) + W.t(505, 224, 'energy out: exothermic', { size: 18, c: COLD });
      } },
    { clear: true, cap: 'The check: is the <b>temperature</b> changing? Then kinetic energy changes. Is the <b>phase</b> changing? Then potential energy changes. Warming, melting, and boiling take energy <b>in</b>.',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.box(30, 30, 280, 110, { c: Y, sw: 3 }) + W.t(170, 72, 'Temperature changing?', { size: 20 }) + W.t(170, 110, '→ kinetic energy', { size: 22, c: Y }) + '</g>' +
          '<g' + cls(now, 'w-pop') + ' style="animation-delay:.4s">' + W.box(330, 30, 280, 110, { c: PURP, sw: 3 }) + W.t(470, 72, 'Phase changing?', { size: 20 }) + W.t(470, 110, '→ potential energy', { size: 22, c: PURP }) + '</g>' +
          later(W.t(320, 196, 'Energy IN: warming, melting, boiling, sublimation', { size: 18, c: BAD }) +
            W.t(320, 236, 'Energy OUT: cooling, freezing, condensing, deposition', { size: 18, c: COLD }), now, 1);
      } }
  ] });

  /* =====================================================================================
     s-evap: evaporation vs. boiling
     ===================================================================================== */
  /* left: an open glass of water; right: a pot on a flame */
  function glass(now, fastMarks) {
    var r = rng(17), s = W.box(40, 70, 230, 160, { c: MUTE, r: 8 }) + '<rect x="42" y="120" width="226" height="108" fill="rgba(74,176,245,.12)"/>' +
      '<line x1="42" y1="120" x2="268" y2="120" stroke="#7dd3fc" stroke-dasharray="4 4"/>', i, j;
    for (j = 0; j < 4; j++) for (i = 0; i < 12; i++) {
      var x = 58 + i * 17 + (j % 2) * 6, y = 216 - j * 16, fast = fastMarks && (i + j * 5) % 11 === 3;
      s += slideP(x, y, [52, 136, 258, 218], fast ? 1.1 : 2.6 + r(), r, fast ? Y : '');
    }
    return s;
  }
  function pot(now) {
    var r = rng(29), s = '<path d="M370 120 L370 226 Q370 232 376 232 L594 232 Q600 232 600 226 L600 120" fill="none" stroke="' + MUTE + '" stroke-width="3"/>' +
      '<rect x="372" y="120" width="226" height="110" fill="rgba(74,176,245,.12)"/>', i, j;
    for (j = 0; j < 4; j++) for (i = 0; i < 12; i++) s += slideP(388 + i * 17 + (j % 2) * 6, 218 - j * 16, [382, 136, 588, 220], 1.6 + r() * 0.6, r);
    for (i = 0; i < 5; i++) {
      var bx = 395 + i * 45, b0 = (i * 0.55).toFixed(2);
      s += '<circle cx="' + bx + '" cy="226" r="4" fill="rgba(224,242,254,.15)" stroke="#e0f2fe" stroke-width="2.5" opacity="0">' + loop('cy', [226, 122], 2.2, b0) + loop('r', [4, 13], 2.2, b0) + loop('opacity', [0, 1, 1, 0], 2.2, b0) + '</circle>';
    }
    /* the flame */
    s += '<path d="M430 268 C415 252 428 240 440 236 C438 248 450 250 452 240 C466 252 462 266 450 270 Z M520 268 C505 252 518 240 530 236 C528 248 540 250 542 240 C556 252 552 266 540 270 Z" fill="#f97316">' + loop('opacity', [1, 0.7, 1], 0.6) + '</path>';
    return s;
  }
  C.walk.reg('s-evap', { title: 'Evaporation vs. boiling', steps: [
    { cap: 'A glass of water at room temperature. The particles move at <b>different speeds</b>: most are medium, and a few are very fast (yellow rings).',
      svg: function (now) { return W.t(155, 40, 'Room temperature', { size: 20 }) + glass(now, true); } },
    { cap: 'At the <b>surface</b>, a fast particle can break free and fly off as a gas. That is <b>evaporation</b>. It happens at <b>any temperature</b>: a puddle dries on a cool day.',
      svg: function (now) {
        var esc = now ? '<circle cx="150" cy="122" r="7" fill="' + PC + '" stroke="' + Y + '" stroke-width="2.5">' + loop('cy', [122, 122, 64, 64], 2.6) + loop('cx', [150, 150, 175, 175], 2.6) + loop('opacity', [1, 1, 1, 0], 2.6) + '</circle>' +
          '<circle cx="230" cy="122" r="7" fill="' + PC + '" stroke="' + Y + '" stroke-width="2.5">' + loop('cy', [122, 64, 64, 122], 2.6, 1.3) + loop('opacity', [1, 1, 0, 0], 2.6, 1.3) + '</circle>' :
          '<circle cx="175" cy="66" r="7" fill="' + PC + '" stroke="' + Y + '" stroke-width="2.5"/>';
        return '<g' + cls(now, 'w-in') + '>' + W.t(66, 104, 'only the surface', { size: 16, c: Y, a: 'start' }) + '</g>' + esc;
      } },
    { cap: 'The fastest particles leave, so the ones left behind are <b>slower</b>. The liquid gets <b>cooler</b>. That is why sweat cools you off.',
      svg: function (now) {
        var ys = function (t) { return 220 - (t - 10) * 4; };
        return therm(312, 90, 220, ys, 30, 22, now, COLD, 2.2) + later(W.t(312, 268, 'cooler', { size: 18, c: COLD }), now, 1.6);
      } },
    { cap: 'Heat water to its <b>boiling point</b> (100 °C at sea level). Now bubbles of gas form <b>all through the liquid</b> and rise to the top. That is <b>boiling</b>.',
      svg: function (now) { return '<g' + cls(now, 'w-in') + '>' + W.t(485, 40, 'Boiling: 100 °C', { size: 20 }) + pot(now) + '</g>'; } },
    { cap: 'Both turn a liquid into a gas. The check: <b>quietly, at the surface, any temperature</b> = evaporation. <b>Bubbles inside, at the boiling point</b> = boiling. Lower air pressure (on a mountain) means a lower boiling point.',
      svg: function (now) {
        return '<g' + cls(now, 'w-in') + '>' + W.t(155, 262, 'Evaporation', { size: 20, c: GOOD }) + W.t(155, 288, 'surface only · any temperature', { size: 16, c: INK, w: 600 }) + '</g>' +
          '<g' + cls(now, 'w-in') + ' style="animation-delay:.5s">' + W.t(485, 74, 'bubbles all through it', { size: 16, c: INK, w: 600 }) + W.t(485, 98, 'only at the boiling point', { size: 16, c: INK, w: 600 }) + '</g>';
      } }
  ] });

  /* =====================================================================================
     h-flow: which way heat flows
     ===================================================================================== */
  var FY = function (t) { return 236 - t * 5; };
  function cooler() {
    return '<rect x="170" y="120" width="300" height="134" rx="10" fill="rgba(56,189,248,.18)" stroke="' + COLD + '" stroke-width="3"/>' +
      '<rect x="196" y="132" width="22" height="18" rx="3" fill="#e0f2fe" opacity=".8" transform="rotate(12 207 141)"/><rect x="420" y="136" width="22" height="18" rx="3" fill="#e0f2fe" opacity=".8" transform="rotate(-10 431 145)"/>' +
      W.t(320, 278, 'icy water', { size: 16, c: COLD });
  }
  function can() {
    return '<rect x="290" y="0" width="60" height="100" rx="10" fill="' + HOT + '" stroke="#12142a" stroke-width="2"/><rect x="296" y="30" width="48" height="34" rx="4" fill="#fff7ed" opacity=".85"/>' +
      W.t(320, 54, 'soda', { size: 16, c: '#12142a', w: 800 });
  }
  function flowTherms(now, end) {
    return therm(70, 60, 236, FY, 30, end ? 4 : 30, now && end, HOT, 2.4) + therm(570, 60, 236, FY, 2, end ? 4 : 2, now && end, COLD, 2.4);
  }
  C.walk.reg('h-flow', { title: 'Which way heat flows', steps: [
    { cap: 'A warm can of soda (<b>30 °C</b>) goes into a cooler of icy water (<b>2 °C</b>). Which way does the heat go?',
      svg: function (now) {
        return cooler() + '<g transform="translate(0 20)">' + can() + '</g>' + flowTherms(false, false) +
          W.t(70, 40, 'soda', { size: 16, c: HOT }) + W.t(108, FY(30) + 6, '30 °C', { size: 18, c: HOT, a: 'start' }) +
          W.t(570, 40, 'water', { size: 16, c: COLD }) + W.t(532, FY(2) + 6, '2 °C', { size: 18, c: COLD, a: 'end' });
      } },
    { clear: true, cap: 'Heat always flows from <b>hot to cold</b>. Heat leaves the warm can and goes into the cold water.',
      svg: function (now) {
        return cooler() + W.slide(can(), 0, 20, 0, 130, now, 1.2) + flowTherms(false, false) +
          W.t(70, 40, 'soda', { size: 16, c: HOT }) + W.t(570, 40, 'water', { size: 16, c: COLD }) +
          later(heatFlow(355, 190, 450, 190, 3, 18) + heatFlow(285, 190, 190, 190, 3, 18) + W.t(320, 108, 'heat flows out of the can', { size: 20, c: Y }), now, 1.2);
      } },
    { cap: '“Cold” is just less heat. <b>Cold never flows.</b> Only heat moves, and only from the warmer thing to the colder thing.',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.box(125, 20, 390, 50, { fill: '#12142a', c: BAD, sw: 2 }) + W.t(320, 52, 'cold → can?  No: cold does not flow', { size: 19, c: BAD }) + '</g>';
      } },
    { clear: true, cap: 'Heat keeps flowing until both are the <b>same temperature</b>. Then it stops. The small can cooled a lot. The big cooler of water warmed only a little.',
      svg: function (now) {
        return cooler() + '<g transform="translate(0 130)">' + can() + '</g>' + flowTherms(now, true) +
          W.t(70, 40, 'soda', { size: 16, c: HOT }) + W.t(570, 40, 'water', { size: 16, c: COLD }) +
          later(W.t(108, FY(4) + 6, '4 °C', { size: 18, c: Y, a: 'start' }) + W.t(532, FY(4) + 6, '4 °C', { size: 18, c: Y, a: 'end' }) +
            W.t(320, 60, 'same temperature: heat stops', { size: 20, c: Y }), now, 2.2);
      } },
    { clear: true, cap: 'Now look at <b>one</b> thing (the system). The soda <b>gives off</b> heat: exothermic (exo = exit). The water <b>takes in</b> heat: endothermic (endo = in).',
      svg: function (now) {
        return cooler() + '<g transform="translate(0 130)">' + can() + '</g>' + flowTherms(false, true) +
          W.t(70, 40, 'soda', { size: 16, c: HOT }) + W.t(570, 40, 'water', { size: 16, c: COLD }) +
          '<g' + cls(now, 'w-in') + '>' + W.box(130, 62, 380, 34, { fill: '#12142a', c: HOT, sw: 2 }) + W.t(320, 86, 'soda: heat out → exothermic', { size: 18, c: HOT }) + '</g>' +
          '<g' + cls(now, 'w-in') + ' style="animation-delay:.6s">' + W.box(130, 14, 380, 34, { fill: '#12142a', c: COLD, sw: 2 }) + W.t(320, 38, 'water: heat in → endothermic', { size: 18, c: COLD }) + '</g>';
      } }
  ] });

  /* =====================================================================================
     h-curve: reading the heating curve
     ===================================================================================== */
  var GC = hcGeo(-50, 150, -60, 160, { x0: 84, x1: 400 });
  var LET = ['A', 'B', 'C', 'D', 'E'];
  function cCurve(now) {
    var s = hcAxes(GC, [-50, 0, 100]) + hcLine(GC, now);
    LET.forEach(function (L, i) {
      var a = GC.pts[i], b = GC.pts[i + 1], flat = a[1] === b[1];
      s += W.t((a[0] + b[0]) / 2 - (flat ? 0 : 12), (a[1] + b[1]) / 2 - 12, L, { size: 18 });
    });
    return s;
  }
  C.walk.reg('h-curve', { title: 'Reading the heating curve', steps: [
    { cap: 'The heating curve of water: start with ice at <b>−50 °C</b> and add heat until it is steam. The parts are labeled <b>A to E</b>.',
      svg: function (now) { return cCurve(now); } },
    { cap: '<b>Sloped parts</b> (A, C, E): only one phase, getting warmer. The temperature goes up, and the particles <b>speed up</b>.',
      svg: function (now) {
        return seg(GC, 0, Y, now) + seg(GC, 2, Y, now) + seg(GC, 4, Y, now) +
          later(W.t(430, 60, 'Sloped = one phase', { size: 20, c: Y, a: 'start' }) + W.t(430, 88, 'A  solid (ice)', { size: 18, a: 'start' }) +
            W.t(430, 114, 'C  liquid', { size: 18, a: 'start' }) + W.t(430, 140, 'E  gas (steam)', { size: 18, a: 'start' }), now, 1);
      } },
    { cap: '<b>Flat parts</b> (B, D): a phase change, so two phases are there at once. The temperature <b>stays the same</b>. B is melting at 0 °C. D is boiling at 100 °C.',
      svg: function (now) {
        return seg(GC, 1, PURP, now) + seg(GC, 3, PURP, now) +
          later(W.t(430, 180, 'Flat = phase change', { size: 20, c: PURP, a: 'start' }) + W.t(430, 208, 'B  melting, 0 °C', { size: 18, a: 'start' }) +
            W.t(430, 234, 'D  boiling, 100 °C', { size: 18, a: 'start' }), now, 1);
      } },
    { clear: true, cap: 'Zoom in. On a sloped part the particles <b>move faster</b> (kinetic energy). On a flat part the energy <b>breaks attractions</b>, and particles pull apart (potential energy).',
      svg: function (now) {
        return '<g' + cls(now, 'w-in') + '>' + W.t(170, 30, 'Sloped: liquid warming', { size: 20, c: Y }) + pbox('liquid', 60, 44, 220, 140, 2.2, 12, { rows: 3 }) +
          W.t(170, 214, 'faster: temperature ↑', { size: 18 }) + '</g>' +
          '<g' + cls(now, 'w-in') + ' style="animation-delay:.6s">' + W.t(470, 30, 'Flat: boiling', { size: 20, c: PURP }) + pbox('boil', 360, 44, 220, 140, 1, 14, { rows: 2, gas: 5 }) +
          W.t(470, 214, 'pulling apart: temperature same', { size: 18 }) + '</g>';
      } },
    { cap: 'The check: <b>sloped = warming one phase</b>. <b>Flat = changing phase</b>, and the temperature stays the same: 0 °C melting, 100 °C boiling.',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.box(70, 240, 500, 50, { fill: '#12142a', c: GOOD, sw: 3 }) + W.t(320, 272, 'Sloped: temperature ↑   ·   Flat: temperature stays', { size: 19, c: GOOD }) + '</g>';
      } }
  ] });

  /* =====================================================================================
     h-q: q = m·c·ΔT (calories, like the class; heat.js can switch to joules, calories is the class default)
     ===================================================================================== */
  var QY = function (t) { return 220 - t * 2.2; };
  C.walk.reg('h-q', { title: 'q = m·c·ΔT', steps: [
    { cap: 'A <b>60 g</b> piece of copper (c = <b>0.092 cal/g·°C</b>) warms from <b>20 °C to 70 °C</b>. How much heat did it take in?',
      svg: function (now) {
        return '<rect x="40" y="150" width="110" height="64" rx="8" fill="' + CU + '" stroke="#12142a" stroke-width="2"/>' + W.t(95, 190, '60 g', { size: 20, c: '#12142a', w: 800 }) +
          W.t(95, 140, 'copper', { size: 18, c: CU }) +
          '<path d="M75 262 C62 248 72 236 84 232 C82 244 92 246 94 236 C106 248 102 260 92 264 Z M110 262 C97 248 107 236 119 232 C117 244 127 246 129 236 C141 248 137 260 127 264 Z" fill="#f97316">' + loop('opacity', [1, 0.7, 1], 0.6) + '</path>' +
          (now ? heatFlow(95, 232, 95, 214, 1) : '') +
          therm(200, 40, 210, QY, 20, 70, now, HOT, 2.4) + W.t(222, QY(20) + 6, '20 °C', { size: 16, c: MUTE, a: 'start' }) +
          later(W.t(222, QY(70) + 6, '70 °C', { size: 18, c: HOT, a: 'start' }), now, 2.3);
      } },
    { cap: 'Use <b>q = m × c × ΔT</b>. q is the heat, m is the mass, c is the specific heat, and ΔT is the <b>change</b> in temperature.',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.t(450, 56, 'q = m × c × ΔT', { size: 32, c: Y }) + '</g>' +
          later(W.t(450, 90, 'q heat (cal) · m mass (g)', { size: 16, c: MUTE, w: 600 }) + W.t(450, 112, 'c specific heat · ΔT change in °C', { size: 16, c: MUTE, w: 600 }), now, 0.6);
      } },
    { cap: 'Find ΔT first: <b>70 − 20 = 50 °C</b>. Use the change, not the final temperature (70).',
      svg: function (now) {
        return '<path d="M168 ' + f(QY(70)) + ' h-10 V' + f(QY(20)) + ' h10" fill="none" stroke="' + GOOD + '" stroke-width="3"' + cls(now, 'w-tr') + '/>' +
          later(W.t(148, (QY(70) + QY(20)) / 2 + 6, '50', { size: 18, c: GOOD, a: 'end' }) + W.t(450, 162, 'ΔT = 70 − 20 = 50 °C', { size: 22, c: GOOD }), now, 0.8);
      } },
    { cap: 'Put the numbers in the boxes: <b>q = 60 × 0.092 × 50</b>.',
      svg: function (now) {
        return W.t(328, 206, 'q =', { size: 24, a: 'start' }) +
          W.slide(W.t(0, 0, '60', { size: 24, c: CU }), 95, 190, 386, 206, now, 1) +
          W.t(415, 206, '×', { size: 24 }) +
          W.slide(W.t(0, 0, '0.092', { size: 24, c: CU }), 470, 120, 470, 206, now, 1, 0.3) +
          W.t(524, 206, '×', { size: 24 }) +
          W.slide(W.t(0, 0, '50', { size: 24, c: GOOD }), 540, 162, 560, 206, now, 1, 0.6);
      } },
    { cap: 'Multiply: 60 × 50 = 3000, and 3000 × 0.092 = <b>276 cal</b>. It took in heat, so the answer is a heat amount in cal.',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.box(340, 230, 220, 50, { c: GOOD, sw: 3, fill: '#12142a' }) + W.t(450, 264, 'q = 276 cal', { size: 26, c: GOOD }) + '</g>';
      } },
    { clear: true, cap: 'Compare: 60 g of <b>water</b> (c = 1.00) warming the same 50 °C needs 60 × 1.00 × 50 = <b>3000 cal</b>. Big c = slow to heat up. Small c (metals) = fast to heat up.',
      svg: function (now) {
        function bar(y, w, col, lbl, val, d) {
          return W.t(40, y + 30, lbl, { size: 20, a: 'start' }) + '<rect x="180" y="' + y + '" height="44" rx="6" fill="' + col + '" width="' + (now ? 0 : w) + '">' + (now ? once('width', 0, w, 1.4, d) : '') + '</rect>' +
            later(W.t(190 + w, y + 30, val, { size: 20, c: col, a: 'start' }), now, d + 1.3);
        }
        return W.t(320, 40, 'Heat to warm 60 g by 50 °C', { size: 20, c: MUTE }) +
          bar(80, 33, CU, 'copper', '276 cal', 0) + bar(170, 360, COLD, 'water', '3000 cal', 0.8);
      } }
  ] });

  /* =====================================================================================
     hc-one: heating curve math, one step (calories)
     ===================================================================================== */
  var G1 = hcGeo(-30, 130, -40, 140, { x0: 76, x1: 330 });
  function sub(b, s, rest) { return b + '<tspan dy="5" font-size="16">' + s + '</tspan><tspan dy="-5">' + (rest || '') + '</tspan>'; }
  function dataBox(hi) {
    var L = [[sub('c', 's', ' = 0.50 (ice)'), 'cs'], [sub('c', 'L', ' = 1.00 (liquid)'), 'cl'], [sub('c', 'g', ' = 0.50 (steam)'), 'cg'], [sub('H', 'fus', ' = 80 cal/g'), 'hf'], [sub('H', 'vap', ' = 540 cal/g'), 'hv']], s = W.box(370, 22, 250, 160, { c: '#5d6390', fill: '#151833' });
    s += W.t(495, 44, 'Water data (cal)', { size: 16, c: MUTE, w: 600 });
    L.forEach(function (l, i) { s += W.t(392, 70 + i * 25, l[0], { size: 18, a: 'start', c: l[1] === hi ? GOOD : INK }); });
    return s;
  }
  C.walk.reg('hc-one', { title: 'Heating curve math: one step', steps: [
    { cap: 'How much energy to <b>melt 12 g of ice at 0 °C</b>? First, find that step on the heating curve.',
      svg: function (now) { return hcAxes(G1) + hcLine(G1, now) + dataBox('') + later(W.t(495, 214, 'Melt 12 g of ice at 0 °C', { size: 19, c: Y }), now, 0.8); } },
    { cap: 'Is the temperature changing? <b>No</b>: melting happens at one temperature. That is a <b>flat part</b>, so use <b>Q = m·H</b>.',
      svg: function (now) {
        return seg(G1, 1, PURP, now, 8) + rider(G1.pts[1], G1.pts[2], now) +
          later(W.t(G1.pts[1][0] + 30, G1.pts[1][1] + 30, 'flat: melting', { size: 16, c: PURP }) + W.t(495, 244, 'One temperature → Q = m·H', { size: 18, c: PURP }), now, 0.8);
      } },
    { cap: 'Melting or freezing uses <b>H<sub>fus</sub> = 80 cal/g</b>. (H<sub>vap</sub> = 540 cal/g is for boiling or condensing.)',
      svg: function (now) { return '<rect x="382" y="128" width="226" height="27" rx="6" fill="none" stroke="' + GOOD + '" stroke-width="3"' + cls(now, 'w-pulse') + '/>' + W.t(392, 145, sub('H', 'fus', ' = 80 cal/g'), { size: 18, a: 'start', c: GOOD }); } },
    { cap: 'Multiply: <b>Q = m × H<sub>fus</sub> = 12 × 80 = 960 cal</b>.',
      svg: function (now) { return '<g' + cls(now, 'w-pop') + '>' + W.box(380, 258, 230, 38, { c: GOOD, sw: 3, fill: '#12142a' }) + W.t(495, 284, 'Q = 12 × 80 = 960 cal', { size: 19, c: GOOD }) + '</g>'; } },
    { clear: true, cap: 'If the temperature <b>changes</b>, it is a sloped part: use <b>Q = m·c·ΔT</b> with the c for that phase. Warm 12 g of liquid water from 20 °C to 45 °C: 12 × 1.00 × 25 = <b>300 cal</b>.',
      svg: function (now) {
        var a = G1.at(2, 20), b = G1.at(2, 45);
        return hcAxes(G1) + hcLine(G1, false) + dataBox('cl') + seg(G1, 2, Y, now, 8, a, b) + rider(a, b, now) +
          later(W.t(495, 214, 'Warm 12 g water 20 → 45 °C', { size: 18, c: Y }) + W.t(495, 244, 'sloped → Q = m·c·ΔT', { size: 18, c: Y }) +
            W.t(495, 280, 'Q = 12 × 1.00 × 25 = 300 cal', { size: 18, c: GOOD }), now, 1);
      } },
    { clear: true, cap: 'The check: <b>sloped → Q = m·c·ΔT</b>. <b>Flat → Q = m·H</b>. Cooling, freezing, and condensing use the same numbers; the energy just goes out instead of in.',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.box(20, 30, 290, 170, { c: Y, sw: 3 }) + W.t(165, 66, 'Sloped part', { size: 22, c: Y }) + W.t(165, 98, 'temperature changes', { size: 17, c: MUTE, w: 600 }) +
          W.t(165, 138, 'Q = m·c·ΔT', { size: 26 }) + W.t(165, 176, 'solid, liquid, or gas c', { size: 17 }) + '</g>' +
          '<g' + cls(now, 'w-pop') + ' style="animation-delay:.4s">' + W.box(330, 30, 290, 170, { c: PURP, sw: 3 }) + W.t(475, 66, 'Flat part', { size: 22, c: PURP }) + W.t(475, 98, 'phase change', { size: 17, c: MUTE, w: 600 }) +
          W.t(475, 138, 'Q = m·H', { size: 26 }) + W.t(475, 176, sub('melt: H', 'fus', ' · boil: H') + '<tspan dy="5" font-size="16">vap</tspan>', { size: 17 }) + '</g>' +
          later(W.t(320, 250, 'Cooling? Same numbers, energy goes OUT.', { size: 19, c: COLD }), now, 1);
      } }
  ] });

  /* =====================================================================================
     hc-multi: heating curve math, multi-step. 8 g ice at −10 °C → steam at 120 °C:
     Q1 = 8×0.50×10 = 40, Q2 = 8×80 = 640, Q3 = 8×1.00×100 = 800, Q4 = 8×540 = 4320, Q5 = 8×0.50×20 = 80; total 5880 cal
     ===================================================================================== */
  var GM = hcGeo(-10, 120, -30, 135, { x0: 76, x1: 330 });
  var MQ = [['Q₁ = 8 × 0.50 × 10 = 40', 40], ['Q₂ = 8 × 80 = 640', 640], ['Q₃ = 8 × 1.00 × 100 = 800', 800], ['Q₄ = 8 × 540 = 4320', 4320], ['Q₅ = 8 × 0.50 × 20 = 80', 80]];
  function mBase() {
    var a = GM.pts[0], b = GM.pts[5];
    return hcAxes(GM) + hcLine(GM, false) +
      '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="7" fill="' + GOOD + '"/>' + W.t(a[0] + 4, a[1] + 34, 'start −10 °C', { size: 16, c: GOOD, a: 'start' }) +
      '<circle cx="' + f(b[0]) + '" cy="' + f(b[1]) + '" r="7" fill="' + BAD + '"/>' + W.t(b[0] - 6, b[1] - 14, 'end 120 °C', { size: 16, c: BAD, a: 'end' });
  }
  function mNum(i, now, d) {
    var a = GM.pts[i], b = GM.pts[i + 1], x = (a[0] + b[0]) / 2 + (a[1] === b[1] ? 0 : 14), y = (a[1] + b[1]) / 2 + (a[1] === b[1] ? -22 : 8);
    return later('<circle cx="' + f(x) + '" cy="' + f(y) + '" r="12" fill="' + QCOL[i] + '" stroke="#12142a" stroke-width="2"/>' + W.t(x, y + 6, String(i + 1), { size: 16, c: '#12142a', w: 900 }), now, d);
  }
  function mLine(i, now, d) { return later(W.t(360, 104 + i * 30, MQ[i][0], { size: 17, c: QCOL[i], a: 'start' }), now, d); }
  C.walk.reg('hc-multi', { title: 'Heating curve math: multi-step', steps: [
    { cap: 'How much energy to turn <b>8 g of ice at −10 °C</b> into <b>steam at 120 °C</b>? Mark the start and the end on the curve.',
      svg: function (now) { return '<g' + cls(now, 'w-in') + '>' + mBase() + W.t(490, 40, '8 g of ice at −10 °C', { size: 18, c: GOOD }) + W.t(490, 66, '→ steam at 120 °C', { size: 18, c: BAD }) + '</g>'; } },
    { cap: 'Follow the curve from start to end and count the parts: <b>5</b> (3 sloped and 2 flat). Every part gets its own Q.',
      svg: function (now) {
        var s = '';
        for (var i = 0; i < 5; i++) s += (now ? '<g style="animation-delay:' + (i * 0.5) + 's" class="w-tr">' : '<g>') + seg(GM, i, QCOL[i], false, 7) + '</g>' + mNum(i, now, i * 0.5 + 0.4);
        return s;
      } },
    { cap: 'Sloped parts (1, 3, 5) use <b>Q = m·c·ΔT</b>. Ice, liquid water, and steam each have their own c: 0.50, 1.00, and 0.50.',
      svg: function (now) { return mLine(0, now, 0) + mLine(2, now, 0.5) + mLine(4, now, 1); } },
    { cap: 'Flat parts (2, 4) use <b>Q = m·H</b>: H<sub>fus</sub> = 80 cal/g for melting, H<sub>vap</sub> = 540 cal/g for boiling.',
      svg: function (now) { return mLine(1, now, 0) + mLine(3, now, 0.5); } },
    { cap: 'Add them all: 40 + 640 + 800 + 4320 + 80 = <b>5880 cal</b>. The bar shows that <b>boiling</b> is the biggest piece by far.',
      svg: function (now) {
        var s = '<rect x="608" y="94" width="22" height="150" rx="3" fill="#1e2142" stroke="#5d6390"/>', acc = 0, i;
        for (i = 0; i < 5; i++) {
          var hh = MQ[i][1] / 5880 * 150, y0 = 244 - acc, y1 = y0 - hh, d = i * 0.6; acc += hh;
          s += '<rect x="608" width="22" fill="' + QCOL[i] + '" y="' + f(now ? y0 : y1) + '" height="' + f(now ? 0 : hh) + '">' + (now ? once('y', f(y0), f(y1), 0.6, d) + once('height', 0, f(hh), 0.6, d) : '') + '</rect>';
        }
        return s + '<line x1="360" y1="252" x2="590" y2="252" stroke="' + MUTE + '" stroke-width="2"/>' +
          later(W.box(360, 260, 230, 36, { c: GOOD, sw: 3, fill: '#12142a' }) + W.t(475, 285, 'Total = 5880 cal', { size: 20, c: GOOD }), now, 3);
      } },
    { cap: 'The check: one Q for <b>every</b> part between the start and the end, then add. Do not skip the <b>flat parts</b>!',
      svg: function (now) {
        return '<g' + cls(now, 'w-pulse') + '>' + seg(GM, 1, QCOL[1], false, 11) + seg(GM, 3, QCOL[3], false, 11) + '</g>' +
          later(W.t((GM.pts[3][0] + GM.pts[4][0]) / 2, GM.pts[3][1] + 32, 'don’t skip!', { size: 18, c: Y }), now, 0.4);
      } }
  ] });

  /* =====================================================================================
     c-idea / c-metal: calorimetry (foam cup with a lid, like the activity)
     ===================================================================================== */
  function cup(x, w) {
    /* foam cup: top from x to x+w at y 100, bottom narrower at y 262 */
    var i = w * 0.08;
    return '<path d="M' + x + ' 100 L' + (x + i) + ' 262 L' + (x + w - i) + ' 262 L' + (x + w) + ' 100 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>' +
      '<path d="M' + (x + 6) + ' 132 L' + (x + i + 4) + ' 255 L' + (x + w - i - 4) + ' 255 L' + (x + w - 6) + ' 132 Z" fill="#3b82f6" opacity=".7"/>';
  }
  function lid(x, w, c) { return '<rect x="' + (x - 8) + '" y="86" width="' + (w + 16) + '" height="12" rx="4" fill="#cbd5e1" stroke="' + (c || '#94a3b8') + '" stroke-width="2"/>'; }
  function block(col, label) { return '<rect x="0" y="0" width="64" height="44" rx="6" fill="' + col + '" stroke="#12142a" stroke-width="2"/>' + (label ? W.t(32, 29, label, { size: 16, c: '#12142a', w: 800 }) : ''); }
  var IY = function (t) { return 246 - t * 2.2; };
  function ideaTherms(now, end) {
    return therm(70, 50, 246, IY, 80, end ? 25 : 80, now && end, CU, 2.4) + therm(570, 50, 246, IY, 20, end ? 25 : 20, now && end, COLD, 2.4) +
      W.t(70, 32, 'copper', { size: 16, c: CU }) + W.t(570, 32, 'water', { size: 16, c: COLD });
  }
  C.walk.reg('c-idea', { title: 'Calorimetry big ideas', steps: [
    { cap: 'A hot piece of <b>copper (80 °C)</b> goes into cool <b>water (20 °C)</b> in a foam cup with a lid. Same mass: 50 g each.',
      svg: function (now) {
        return cup(220, 200) + ideaTherms(false, false) + '<g transform="translate(288 18)">' + block(CU, 'Cu') + '</g>' +
          W.t(102, IY(80) + 6, '80 °C', { size: 18, c: CU, a: 'start' }) + W.t(538, IY(20) + 6, '20 °C', { size: 18, c: COLD, a: 'end' });
      } },
    { clear: true, cap: 'Heat flows from <b>hot to cold</b>. The copper <b>loses</b> heat. The water <b>gains</b> heat.',
      svg: function (now) {
        return cup(220, 200) + ideaTherms(false, false) + W.slide(block(CU, 'Cu'), 288, 18, 288, 190, now, 1.2) + lid(220, 200) +
          later(heatFlow(285, 212, 240, 212, 3, 14) + heatFlow(355, 212, 400, 212, 3, 14) + W.t(320, 70, 'heat → water', { size: 20, c: Y }), now, 1.2);
      } },
    { clear: true, cap: 'Heat flows until they are the <b>same temperature</b>: both end at 25 °C. Then it stops. It never overshoots.',
      svg: function (now) {
        return cup(220, 200) + ideaTherms(now, true) + '<g transform="translate(288 190)">' + block(CU, 'Cu') + '</g>' + lid(220, 200) +
          later(W.t(102, IY(25) + 6, '25 °C', { size: 18, c: Y, a: 'start' }) + W.t(538, IY(25) + 6, '25 °C', { size: 18, c: Y, a: 'end' }), now, 2.3);
      } },
    { cap: '<b>Heat lost = heat gained.</b> No energy is made or lost. All the copper’s heat goes into the water.',
      svg: function (now) { return '<g' + cls(now, 'w-pop') + '>' + W.box(150, 18, 340, 44, { fill: '#12142a', c: GOOD, sw: 3 }) + W.t(320, 47, 'heat lost = heat gained', { size: 22, c: GOOD }) + '</g>'; } },
    { cap: 'But the <b>degrees</b> are different: copper dropped <b>55 °C</b>, and water rose only <b>5 °C</b>. Copper has a small specific heat (0.092). Water has a big one (1.00).',
      svg: function (now) {
        return '<path d="M150 ' + f(IY(80)) + ' h10 V' + f(IY(25)) + ' h-10" fill="none" stroke="' + CU + '" stroke-width="3"' + cls(now, 'w-tr') + '/>' +
          '<path d="M490 ' + f(IY(25)) + ' h-10 V' + f(IY(20)) + ' h10" fill="none" stroke="' + COLD + '" stroke-width="3"' + cls(now, 'w-tr') + '/>' +
          later(W.t(144, (IY(80) + IY(25)) / 2 + 6, '−55 °C', { size: 18, c: CU, a: 'end' }) + W.t(472, IY(22) + 30, '+5 °C', { size: 18, c: COLD, a: 'end' }), now, 1);
      } },
    { cap: 'The check: heat lost = heat gained, and both end at the <b>same temperature</b>. The <b>foam cup and lid</b> keep heat from escaping into the air.',
      svg: function (now) { return '<g' + cls(now, 'w-pulse') + '>' + lid(220, 200, Y) + '</g>' + later(W.t(320, 290, 'foam + lid: heat stays in', { size: 18, c: Y }), now, 0.4); } }
  ] });

  /* mystery metal: 60 g at 85 °C into 200 g of water at 19 °C, both end at 23 °C.
     water: q = 200 × 1.00 × 4 = 800 cal; metal: c = 800 ÷ (60 × 62) = 800 ÷ 3720 = 0.215 → aluminum */
  var TAB = [['aluminum', '0.215'], ['iron', '0.108'], ['copper', '0.092'], ['gold', '0.031'], ['silver', '0.056'], ['glass', '0.20']];
  function mCup(now) {
    return '<path d="M40 110 L56 262 L204 262 L220 110 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><path d="M47 140 L60 255 L200 255 L213 140 Z" fill="#3b82f6" opacity=".7"/>' +
      W.slide(block('#94a3b8', '?'), 98, 20, 98, 196, now, 1.2) + '<rect x="32" y="96" width="196" height="12" rx="4" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>';
  }
  C.walk.reg('c-metal', { title: 'Calorimetry: mystery metal', steps: [
    { cap: 'A <b>60 g</b> mystery metal at <b>85 °C</b> goes into <b>200 g</b> of water at <b>19 °C</b>. Both end at <b>23 °C</b>. What is the metal?',
      svg: function (now) {
        return mCup(now) + later(W.t(250, 40, 'Metal: 60 g · 85 °C → 23 °C', { size: 18, c: HOT, a: 'start' }) + W.t(250, 66, 'Water: 200 g · 19 °C → 23 °C', { size: 18, c: COLD, a: 'start' }), now, 0.8);
      } },
    { cap: 'Start with the <b>water</b>: ΔT = 23 − 19 = 4 °C. Then q = m × c × ΔT = 200 × 1.00 × 4 = <b>800 cal</b> gained.',
      svg: function (now) {
        return '<g' + cls(now, 'w-in') + '>' + W.t(250, 108, 'Water ΔT = 23 − 19 = 4 °C', { size: 18, c: COLD, a: 'start' }) + '</g>' +
          later(W.t(250, 136, 'q = 200 × 1.00 × 4 = 800 cal', { size: 18, c: COLD, a: 'start' }), now, 0.8);
      } },
    { cap: '<b>Heat lost by the metal = heat gained by the water.</b> So the metal lost 800 cal.',
      svg: function (now) { return W.arrow(238, 126, 238, 172, { c: Y, cls: now ? 'w-tr' : '' }) + later(W.t(250, 180, 'Metal lost 800 cal', { size: 18, c: Y, a: 'start' }), now, 0.6); } },
    { cap: 'Now the <b>metal</b>: ΔT = 85 − 23 = 62 °C. Then c = q ÷ (m × ΔT) = 800 ÷ (60 × 62) = 800 ÷ 3720 ≈ <b>0.215 cal/g·°C</b>.',
      svg: function (now) {
        return '<g' + cls(now, 'w-in') + '>' + W.t(250, 222, 'Metal ΔT = 85 − 23 = 62 °C', { size: 18, c: HOT, a: 'start' }) + '</g>' +
          later(W.box(244, 240, 380, 46, { c: GOOD, sw: 3, fill: '#12142a' }) + W.t(434, 270, 'c = 800 ÷ (60 × 62) ≈ 0.215', { size: 19, c: GOOD }), now, 0.8);
      } },
    { clear: true, cap: 'Find the closest number in the table: <b>0.215 = aluminum</b>. (Glass, 0.20, is close, but aluminum matches.)',
      svg: function (now) {
        var s = W.t(60, 34, 'Substance', { size: 17, c: MUTE, a: 'start' }) + W.t(300, 34, 'c (cal/g·°C)', { size: 17, c: MUTE, a: 'end' });
        TAB.forEach(function (t, i) {
          var y = 66 + i * 36;
          if (i === 0) s += '<rect x="44" y="' + (y - 25) + '" width="272" height="34" rx="6" fill="rgba(62,207,142,.18)" stroke="' + GOOD + '" stroke-width="2.5"' + cls(now, 'w-pulse') + '/>';
          s += W.t(60, y, t[0], { size: 19, a: 'start', c: i === 0 ? GOOD : INK }) + W.t(300, y, t[1], { size: 19, a: 'end', c: i === 0 ? GOOD : INK });
        });
        return s + later(W.t(480, 90, 'your answer: 0.215', { size: 20, c: Y }) + W.arrow(380, 72, 330, 62, { c: Y }) + W.t(480, 126, '= aluminum', { size: 24, c: GOOD }), now, 0.6);
      } },
    { cap: 'The check: use the <b>water’s</b> mass and ΔT to find q. Then use the <b>metal’s</b> mass and ΔT to find c.',
      svg: function (now) {
        return '<g' + cls(now, 'w-in') + '>' + W.box(350, 160, 270, 56, { c: COLD, sw: 2.5 }) + W.t(485, 194, 'water → q = m·1.00·ΔT', { size: 18, c: COLD }) + '</g>' +
          '<g' + cls(now, 'w-in') + ' style="animation-delay:.5s">' + W.box(350, 226, 270, 56, { c: HOT, sw: 2.5 }) + W.t(485, 260, 'metal → c = q ÷ (m × ΔT)', { size: 18, c: HOT }) + '</g>';
      } }
  ] });

  /* =====================================================================================
     heat: energy diagrams (Unit 10 part of Heat & Energy). Reactants 70, top 135, products 25 kJ:
     ΔH = 25 − 70 = −45 kJ (exothermic), Ea = 135 − 70 = 65 kJ; a catalyst lowers the top to 100.
     ===================================================================================== */
  var EY = function (v) { return 262 - v * 1.45; };
  var yR = EY(70), yT = EY(135), yP = EY(25), yC = EY(100);
  var DMAIN = 'M90 ' + f(yR) + ' H170 C215 ' + f(yR) + ' 215 ' + f(yT) + ' 250 ' + f(yT) + ' C285 ' + f(yT) + ' 285 ' + f(yP) + ' 330 ' + f(yP) + ' H440';
  var DCAT = 'M170 ' + f(yR) + ' C215 ' + f(yR) + ' 215 ' + f(yC) + ' 250 ' + f(yC) + ' C285 ' + f(yC) + ' 285 ' + f(yP) + ' 330 ' + f(yP);
  var heatDef = { title: 'Reading an energy diagram', steps: [
    { cap: 'An energy diagram. The reaction starts at the <b>reactants (70 kJ)</b>, climbs a hill to <b>135 kJ</b>, and ends at the <b>products (25 kJ)</b>.',
      svg: function (now) {
        return '<line x1="70" y1="20" x2="70" y2="266" stroke="' + MUTE + '" stroke-width="2"/><line x1="70" y1="266" x2="450" y2="266" stroke="' + MUTE + '" stroke-width="2"/>' +
          '<text transform="translate(40 150) rotate(-90)" text-anchor="middle" font-size="16" font-weight="600" fill="' + MUTE + '">Energy (kJ)</text>' +
          W.t(260, 290, 'Reaction progress →', { size: 16, c: MUTE, w: 600 }) +
          '<path d="' + DMAIN + '" fill="none" stroke="' + Y + '" stroke-width="4"' + cls(now, 'w-tr') + '/>' +
          later(W.t(140, yR - 24, 'reactants 70', { size: 16 }) + W.t(250, yT - 12, 'top 135', { size: 16 }) + W.t(385, yP - 12, 'products 25', { size: 16 }) +
            '<circle r="8" fill="#fff" stroke="#12142a" stroke-width="2" cx="0" cy="-8"><animateMotion dur="4.5s" repeatCount="indefinite" path="' + DMAIN + '"/></circle>', now, 1.3);
      } },
    { cap: '<b>ΔH = products − reactants</b> = 25 − 70 = <b>−45 kJ</b>. Only the start and the end matter.',
      svg: function (now) {
        return '<line x1="170" y1="' + f(yR) + '" x2="462" y2="' + f(yR) + '" stroke="' + MUTE + '" stroke-dasharray="4 4"/>' +
          W.arrow(452, yR, 452, yP - 2, { c: BLUE, sw: 4, cls: now ? 'w-tr' : '' }) +
          later(W.t(470, 64, 'ΔH = 25 − 70', { size: 18, c: BLUE, a: 'start' }) + W.t(470, 90, '= −45 kJ', { size: 20, c: BLUE, a: 'start' }), now, 0.9);
      } },
    { cap: 'The products end <b>lower</b>, so energy was <b>given off</b>. ΔH is negative: <b>exothermic</b>. (Ending higher would mean + and endothermic.)',
      svg: function (now) {
        var w = '';
        for (var i = 0; i < 3; i++) {
          var x = 352 + i * 26, d = 'M' + x + ' 200 q8 -7 0 -14 q-8 -7 0 -14';
          w += '<path d="' + d + '" fill="none" stroke="' + BAD + '" stroke-width="3" stroke-linecap="round">' + (now ? loop('opacity', [0, 1, 0], 1.4, i * 0.3) : '') + '</path>';
        }
        return w + later(W.t(470, 136, 'ends lower:', { size: 17, c: BAD, a: 'start' }) + W.t(470, 160, 'heat given off', { size: 17, c: BAD, a: 'start' }) + W.t(470, 186, 'exothermic', { size: 20, c: BAD, a: 'start' }), now, 0.6);
      } },
    { cap: 'The <b>activation energy (Ea)</b> is the hill: 135 − 70 = <b>65 kJ</b>. Always start from the <b>reactants</b>, not from 0.',
      svg: function (now) {
        return W.arrow(250, yR, 250, yT + 3, { c: PURP, sw: 4, cls: now ? 'w-tr' : '' }) + '<line x1="170" y1="' + f(yR) + '" x2="250" y2="' + f(yR) + '" stroke="' + PURP + '" stroke-width="2"/>' +
          later(W.t(470, 226, 'Ea = 135 − 70', { size: 18, c: PURP, a: 'start' }) + W.t(470, 252, '= 65 kJ', { size: 20, c: PURP, a: 'start' }), now, 0.9);
      } },
    { cap: 'A <b>catalyst</b> makes a lower hill, so the reaction goes faster. The start and the end do not move, so <b>ΔH stays the same</b>.',
      svg: function (now) {
        return '<path d="' + DCAT + '" fill="none" stroke="' + GOOD + '" stroke-width="4" stroke-dasharray="8 6"' + (now ? ' opacity="0"' : '') + '>' + (now ? once('opacity', 0, 1, 1) : '') + '</path>' +
          later(W.t(298, yC - 8, 'with a catalyst', { size: 16, c: GOOD, a: 'start' }), now, 0.8);
      } },
    { cap: 'The check: <b>ΔH = end − start</b>. <b>Ea = top of the hill − start</b>. Products higher → ΔH + (endothermic). Products lower → ΔH − (exothermic).',
      svg: function (now) {
        return '<g' + cls(now, 'w-pop') + '>' + W.box(462, 6, 172, 36, { fill: '#12142a', c: GOOD, sw: 3 }) + W.t(548, 30, 'ΔH = end − start', { size: 17, c: GOOD }) + '</g>' +
          '<g' + cls(now, 'w-pop') + ' style="animation-delay:.4s">' + W.box(462, 262, 172, 34, { fill: '#12142a', c: GOOD, sw: 3 }) + W.t(548, 285, 'Ea = top − start', { size: 17, c: GOOD }) + '</g>';
      } }
  ] };
  C.walk.reg('heat', heatDef);
  C.walk.reg('heat:diag', heatDef);
})();
