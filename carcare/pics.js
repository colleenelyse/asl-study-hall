/* asl.cool/carcare: picture questions (2026-12-10).
   Her unit tests have about 20 picture questions (dash lights, parts under the hood, a dipstick, stickers); the quizzes had almost none.
   Pictures come only from what is already on the site: her hood photo (img/diagrams/hood.jpg) and door sticker photo, her brake
   reservoir art (img/sim/fluids-res-brake-*.png), her tool photos (img/tools), and drawings copied from art.js (dash lights),
   sim-checkoil.js (the dipstick) and sim-stickers.js (the emissions label and the VIN plate). Nothing here calls into a sim.
   CC.pics[id] = { alt, svg, w, h }: alt is read aloud after "Look at the picture." It describes what you SEE and never
   gives away the answer to a "name it" question.
   Questions are ordinary bank rows added to CC.more[unit], so they join every quiz, test and the Study page:
     [question, right, why, [[wrong, why], ...], picture id]          (multiple choice)
     { tf: ..., a: true/false, fix, why, pic: picture id }           (true or false)
     { multi: ..., opts: [...], why, pic: picture id }               (mark all that apply)
   A "name it" row can carry a topic (row[5] or .topic) so one test never asks to name the same light twice. */
window.CC = window.CC || {};
(function () {
  var P = CC.pics = {};
  function a(o) { var s = ''; for (var k in o) s += ' ' + k + '="' + o[k] + '"'; return s; }
  function E(tag, o, inner) { return '<' + tag + a(o) + (inner === undefined ? '/>' : '>' + inner + '</' + tag + '>'); }
  function ring(cx, cy, rx, ry, rot) {
    var t = rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '';
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"' + t + ' fill="none" stroke="#000" stroke-opacity=".55" stroke-width="15"/>' +
      '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"' + t + ' fill="none" stroke="#ffe14d" stroke-width="8"/>';
  }
  function add(id, vb, body, alt, cls) {
    var v = vb.split(' ');
    P[id] = { alt: alt, w: +v[2], h: +v[3], cls: cls || '', svg: '<svg viewBox="' + vb + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + body + '</svg>' };
  }
  /* the picture's HTML. Tallest 260 px on a computer; index.html caps it at 220 px on a phone. */
  CC.picHtml = function (id) {
    var p = P[id]; if (!p) return '';
    var mw = Math.round(260 * p.w / p.h);
    return '<div class="pq ' + p.cls + '" role="img" aria-label="' + p.alt.replace(/"/g, '') + '" style="--pw:' + mw + 'px">' + p.svg + '</div>';
  };

  /* ---------- dashboard lights: the class's ISO-style symbols, copied from art.js (viewBox 0 0 100 70) ---------- */
  var RED = '#ff4b4b', AMB = '#ffb21a';
  var DASH = {
    oil: [RED, '<path d="M24 32 h30 l30 -10 l-5 8 l-20 20 h-35 z" fill="none" stroke="C" stroke-width="4" stroke-linejoin="round"/><path d="M24 36 h-8 q-5 0 -5 5 v1 q0 5 5 5 h8" fill="none" stroke="C" stroke-width="4"/><path d="M36 32 v-6 h10 v6 M32 25 h18" fill="none" stroke="C" stroke-width="4"/><path d="M85 31 q5 7 0 10 q-5 -3 0 -10 z" fill="C"/>',
      'A red dashboard light shaped like an old oil can, with a drop falling from its spout.'],
    temp: [RED, '<rect x="44" y="8" width="12" height="34" rx="6" fill="none" stroke="C" stroke-width="4"/><circle cx="50" cy="48" r="9" fill="C"/><path d="M56 16 h10 M56 24 h8 M56 32 h10" stroke="C" stroke-width="3"/><path d="M14 60 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="C" stroke-width="4"/>',
      'A red dashboard light shaped like a thermometer standing in wavy lines of water.'],
    battery: [RED, '<rect x="18" y="20" width="64" height="36" rx="4" fill="none" stroke="C" stroke-width="4"/><rect x="26" y="12" width="10" height="8" fill="C"/><rect x="64" y="12" width="10" height="8" fill="C"/><path d="M26 38 h12 M32 32 v12 M62 38 h12" stroke="C" stroke-width="4"/>',
      'A red dashboard light shaped like a box with two posts on top, a plus sign on one side and a minus sign on the other.'],
    checkengine: [AMB, '<path d="M18 30 h8 v-6 h10 v-6 h22 v6 h8 l6 6 h6 v-6 h6 v26 h-6 v-6 h-6 l-6 8 h-30 l-6 -6 h-12 v6 h-6 v-26 h6 z" fill="none" stroke="C" stroke-width="4" stroke-linejoin="round"/>',
      'An amber (yellow-orange) dashboard light shaped like the outline of an engine.'],
    fuel: [AMB, '<rect x="28" y="14" width="30" height="44" rx="3" fill="none" stroke="C" stroke-width="4"/><rect x="33" y="19" width="20" height="12" fill="C"/><path d="M58 24 h8 l6 8 v18 q0 6 -5 6 q-5 0 -5 -6 v-12 h-4" fill="none" stroke="C" stroke-width="4"/><rect x="22" y="58" width="42" height="5" fill="C"/>',
      'An amber (yellow-orange) dashboard light shaped like a gas pump with its hose.']
  };
  function dashPic(k, flashing) {
    var d = DASH[k], icon = d[1].replace(/"C"/g, '"' + d[0] + '"');
    var glow = '<filter id="pqglow' + k + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    var rays = flashing ? '<g class="pqrays" stroke="' + d[0] + '" stroke-width="3.5" stroke-linecap="round"><path d="M6 14 l-6 -6 M6 56 l-6 6 M94 14 l6 -6 M94 56 l6 6 M50 2 v-5 M50 68 v5"/></g>' : '';
    return '<defs>' + glow + '</defs><rect x="-14" y="-10" width="128" height="90" rx="12" fill="#07080f"/><g class="' + (flashing ? 'pqblink' : '') + '" filter="url(#pqglow' + k + ')">' + icon + '</g>' + rays;
  }
  ['oil', 'temp', 'battery', 'checkengine', 'fuel'].forEach(function (k) { add('dash-' + k, '-14 -10 128 90', dashPic(k), DASH[k][2], 'pqdash'); });
  add('dash-checkengine-flash', '-14 -10 128 90', dashPic('checkengine', true), 'The same amber engine-outline light, and this time it is flashing on and off.', 'pqdash');
  /* when the question already names the light, the alt can name it too */
  var NAMED = { oil: 'The red oil pressure light: an oil can with a drip.', battery: 'The red battery light: a box with a plus and a minus sign.', fuel: 'The amber low fuel light: a gas pump.', temp: 'The red engine temperature light: a thermometer in waves.', checkengine: 'The amber check engine light: an engine outline. It is steady, not flashing.' };
  Object.keys(NAMED).forEach(function (k) { add('dashn-' + k, '-14 -10 128 90', dashPic(k), NAMED[k], 'pqdash'); });

  /* ---------- under the hood: crops of her photo (1600 x 1000) with a yellow ring ---------- */
  function hood(vb, rings) { return '<image href="img/diagrams/hood.jpg" width="1600" height="1000"/>' + rings; }
  var CIRCLED = ' A yellow ring circles one part.';
  add('hood-battery', '40 120 520 360', hood('', ring(256, 316, 175, 150)), 'Under the hood, front corner: a black box with two metal posts on top. One post has a red cover and a red cable.' + CIRCLED);
  add('hood-belt', '380 560 360 270', hood('', ring(494, 726, 38, 98)), 'Under the hood, low on the engine: a black rubber band wrapped around a grooved wheel (a pulley), next to a round metal part with cooling slots.' + CIRCLED);
  add('hood-hose', '700 100 600 340', hood('', ring(935, 236, 210, 62, -16)), 'Under the hood, behind the radiator: a thick, black, bendy rubber tube that runs from the radiator toward the engine.' + CIRCLED);
  add('hood-washer', '1150 110 450 340', hood('', ring(1374, 258, 140, 115)), 'Under the hood, front corner: a see-through plastic tank of blue liquid with a blue cap. The cap shows a windshield with a spray.' + CIRCLED);
  add('hood-dipstick', '880 190 390 290', hood('', ring(1052, 300, 58, 62)), 'On top of the engine: a bright yellow loop handle sticking up out of a thin tube.' + CIRCLED);
  add('hood-oilcap', '820 300 340 250', hood('', ring(972, 402, 74, 70)), 'On top of the engine: a round black cap screwed onto the engine. The cap shows an oil can with a drip.' + CIRCLED);
  add('hood-brakeres', '110 560 380 300', hood('', ring(292, 684, 102, 112)), 'Under the hood, near the back of the engine bay: a small whitish plastic tank on a metal part, with a yellow cap. The cap shows a circle with a mark in the middle.' + CIRCLED);
  /* several parts, no ring: for the mark-all question */
  add('hood-left', '60 130 560 680', hood('', ''), 'Under the hood, the left side of the engine bay: a black box with two posts and a red cover, a pink see-through tank with a black cap, a black cap on a yellowish tank, and a small whitish tank with a yellow cap.');

  /* ---------- brake fluid reservoir: her art (520 x 480), the liquid clipped to a level; MAX at y 200, MIN at y 330 ---------- */
  function brakeRes(id, level) {
    var S = 'img/sim/fluids-res-brake-';
    var body = '<rect x="40" y="-10" width="600" height="460" fill="#2a2e45"/>' +
      '<clipPath id="pqbr' + id + '"><rect x="0" y="' + level + '" width="520" height="' + (480 - level) + '"/></clipPath>' +
      E('image', { href: S + 'back.png', width: 520, height: 480 }) +
      E('image', { href: S + 'liquid.png', width: 520, height: 480, 'clip-path': 'url(#pqbr' + id + ')' }) +
      E('image', { href: S + 'front.png', width: 520, height: 480 }) +
      '<rect x="196" y="2" width="128" height="52" rx="12" fill="#f2c418" stroke="#8a6d00" stroke-width="4"/><circle cx="260" cy="28" r="15" fill="none" stroke="#5c4800" stroke-width="4"/>' +
      '<path d="M372 200 H470 M372 330 H470" stroke="#e9ecf2" stroke-width="5"/>' +
      E('text', { x: 482, y: 213, fill: '#fff', 'font-family': 'system-ui,sans-serif', 'font-size': 38, 'font-weight': 800 }, 'MAX') +
      E('text', { x: 482, y: 343, fill: '#fff', 'font-family': 'system-ui,sans-serif', 'font-size': 38, 'font-weight': 800 }, 'MIN');
    return body;
  }
  add('brake-low', '40 -10 600 460', brakeRes('low', 372), 'A see-through brake fluid tank with a MAX line and a MIN line. The golden fluid comes up only to below the MIN line.');
  add('brake-over', '40 -10 600 460', brakeRes('over', 140), 'A see-through brake fluid tank with a MAX line and a MIN line. The golden fluid is up above the MAX line, near the top.');
  add('brake-ok', '40 -10 600 460', brakeRes('ok', 262), 'A see-through brake fluid tank with a MAX line and a MIN line. The golden fluid is between the two lines.');

  /* ---------- dipstick close-up: drawn like the one in sim-checkoil.js (handle left, tip right, FULL closer to the handle) ---------- */
  var TY = 130, FULLX = 520, ADDX = 700, TIPX = 800;
  function dipstick(id, oilX) {
    var g = '<defs><linearGradient id="pqmet' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".35" stop-color="#d3d7dd"/><stop offset=".7" stop-color="#a7adb6"/><stop offset="1" stop-color="#80868f"/></linearGradient>' +
      '<linearGradient id="pqloop' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd23a"/><stop offset=".6" stop-color="#f6a80c"/><stop offset="1" stop-color="#c97f00"/></linearGradient>' +
      '<clipPath id="pqbl' + id + '"><path d="M150,' + (TY - 6) + ' L430,' + (TY - 6) + ' L450,' + (TY - 13) + ' L782,' + (TY - 13) + ' Q804,' + (TY - 13) + ' 804,' + TY + ' Q804,' + (TY + 13) + ' 782,' + (TY + 13) + ' L450,' + (TY + 13) + ' L430,' + (TY + 6) + ' L150,' + (TY + 6) + ' Z"/></clipPath></defs>';
    g += '<rect x="300" y="20" width="560" height="180" rx="16" fill="#2a2e45"/>';
    /* loop handle, neck, seal */
    g += '<path fill-rule="evenodd" d="M 6,' + TY + ' a 56,40 0 1,0 112,0 a 56,40 0 1,0 -112,0 Z M 28,' + TY + ' a 34,21 0 1,0 68,0 a 34,21 0 1,0 -68,0 Z" fill="url(#pqloop' + id + ')" stroke="#9c6b00" stroke-width="3"/>';
    g += '<path d="M116,' + (TY - 15) + ' L138,' + (TY - 9) + ' L138,' + (TY + 9) + ' L116,' + (TY + 15) + ' Z" fill="url(#pqloop' + id + ')" stroke="#9c6b00" stroke-width="2"/>';
    g += '<rect x="136" y="' + (TY - 14) + '" width="20" height="28" rx="5" fill="#1c1c1f" stroke="#3d3d44" stroke-width="2"/>';
    /* blade */
    g += '<path d="M150,' + (TY - 6) + ' L430,' + (TY - 6) + ' L450,' + (TY - 13) + ' L782,' + (TY - 13) + ' Q804,' + (TY - 13) + ' 804,' + TY + ' Q804,' + (TY + 13) + ' 782,' + (TY + 13) + ' L450,' + (TY + 13) + ' L430,' + (TY + 6) + ' L150,' + (TY + 6) + ' Z" fill="url(#pqmet' + id + ')" stroke="#6f757e" stroke-width="1.5"/>';
    var bl = '';
    for (var x = FULLX - 4; x < ADDX + 4; x += 10) bl += '<path d="M' + x + ',' + (TY - 13) + ' L' + (x + 14) + ',' + (TY + 13) + ' M' + (x + 14) + ',' + (TY - 13) + ' L' + x + ',' + (TY + 13) + '" stroke="#6d727b" stroke-width="1.6"/>';
    if (oilX) {
      bl += '<path d="M' + oilX + ',' + (TY - 15) + ' C' + (oilX - 10) + ',' + (TY - 5) + ' ' + (oilX + 8) + ',' + (TY + 4) + ' ' + (oilX - 4) + ',' + (TY + 15) + ' L' + (TIPX + 10) + ',' + (TY + 15) + ' L' + (TIPX + 10) + ',' + (TY - 15) + ' Z" fill="#c98a1e" opacity=".88"/>';
      bl += '<path d="M' + oilX + ',' + (TY - 15) + ' C' + (oilX - 10) + ',' + (TY - 5) + ' ' + (oilX + 8) + ',' + (TY + 4) + ' ' + (oilX - 4) + ',' + (TY + 15) + '" fill="none" stroke="#4a2e08" stroke-width="3" opacity=".8"/>';
      bl += '<path d="M' + (oilX + 8) + ',' + (TY - 4) + ' H' + (TIPX - 10) + '" stroke="#fff" stroke-width="3" opacity=".5"/>';
    }
    g += '<g clip-path="url(#pqbl' + id + ')">' + bl + '</g>';
    /* the two holes and their labels */
    [[FULLX, 'FULL'], [ADDX, 'ADD']].forEach(function (m) {
      g += '<circle cx="' + m[0] + '" cy="' + TY + '" r="5.5" fill="#0e1018" stroke="#e9ecf2" stroke-width="1.5"/>';
      g += '<path d="M' + m[0] + ',' + (TY - 50) + ' V' + (TY - 17) + '" stroke="#fff" stroke-width="3"/>';
      g += E('text', { x: m[0], y: TY - 58, 'text-anchor': 'middle', fill: '#fff', 'font-family': 'system-ui,sans-serif', 'font-size': 30, 'font-weight': 800 }, m[1]);
    });
    if (oilX) g += E('text', { x: oilX, y: TY + 52, 'text-anchor': 'middle', fill: '#ffd27a', 'font-family': 'system-ui,sans-serif', 'font-size': 26, 'font-weight': 900 }, '▲ oil line');
    g += E('text', { x: 312, y: TY - 22, fill: '#cfd3ea', 'font-family': 'system-ui,sans-serif', 'font-size': 20, 'font-weight': 700 }, '← to the handle');
    g += E('text', { x: 840, y: TY + 6, 'text-anchor': 'end', fill: '#cfd3ea', 'font-family': 'system-ui,sans-serif', 'font-size': 20, 'font-weight': 700 }, 'tip');
    return g;
  }
  var DIPVB = '300 20 560 180';
  add('dip-add', DIPVB, dipstick('add', ADDX), 'A dipstick, wiped and checked again. The FULL mark is closer to the handle, the ADD mark is closer to the tip, and the oil line is right at the ADD mark.', 'pqwide');
  add('dip-half', DIPVB, dipstick('half', (FULLX + ADDX) / 2), 'A dipstick, wiped and checked again. The oil line is halfway between the ADD mark and the FULL mark.', 'pqwide');
  add('dip-full', DIPVB, dipstick('full', FULLX + 2), 'A dipstick, wiped and checked again. The oil line is right at the FULL mark.', 'pqwide');

  /* ---------- stickers: drawn like the close-ups in sim-stickers.js, and her door sticker photo ---------- */
  function makeVin(v) {
    var tr = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
    var w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], sum = 0;
    for (var i = 0; i < 17; i++) { var c = v.charAt(i); sum += (i === 8 ? 0 : (/\d/.test(c) ? +c : tr[c])) * w[i]; }
    var d = sum % 11;
    return v.slice(0, 8) + (d === 10 ? 'X' : String(d)) + v.slice(9);
  }
  var VIN = makeVin('1TS4A2C5_R3048715');
  var T = function (x, y, s, size, weight, fill, anchor) { return E('text', { x: x, y: y, 'font-family': 'system-ui,sans-serif', 'font-size': size, 'font-weight': weight || 700, fill: fill || '#1c2030', 'text-anchor': anchor || 'start' }, s); };
  var MONO = function (x, y, s, size, fill) { return E('text', { x: x, y: y, 'font-family': 'ui-monospace,Menlo,Consolas,monospace', 'font-size': size, 'font-weight': 800, fill: fill, 'text-anchor': 'middle' }, s); };
  (function () {
    var g = '<rect x="260" y="160" width="1080" height="720" rx="16" fill="#8b95a6"/>';
    g += '<rect x="280" y="180" width="1040" height="680" rx="14" fill="#f6f6f2" stroke="#9aa0a8" stroke-width="4"/>';
    g += '<rect x="300" y="200" width="1000" height="60" fill="#1c2030"/>' + T(800, 242, 'VEHICLE EMISSION CONTROL INFORMATION', 32, 900, '#fff', 'middle');
    [['ENGINE FAMILY', 'RSTXV02.0ABC'], ['ENGINE SIZE (DISPLACEMENT)', '2.0 L'], ['MEETS', 'U.S. EPA TIER 3 · ULEV'], ['SPARK PLUG GAP', '0.040 IN']].forEach(function (r, i) {
      g += T(330, 330 + i * 64, r[0] + ':', 26, 800) + T(1270, 330 + i * 64, r[1], 28, 700, '#1c2030', 'end');
    });
    g += T(330, 620, 'VACUUM HOSE ROUTING', 22, 800);
    g += '<rect x="340" y="650" width="120" height="70" fill="none" stroke="#333" stroke-width="3"/><circle cx="620" cy="690" r="36" fill="none" stroke="#333" stroke-width="3"/><rect x="760" y="650" width="140" height="80" rx="10" fill="none" stroke="#333" stroke-width="3"/>';
    g += '<path d="M 460,685 H 584 M 656,690 H 760 M 400,720 V 800 H 830 V 730" fill="none" stroke="#333" stroke-width="3"/>';
    g += T(960, 700, 'THIS VEHICLE CONFORMS TO', 20, 700) + T(960, 728, 'U.S. EPA AND CALIFORNIA', 20, 700) + T(960, 756, 'REGULATIONS.', 20, 700);
    add('stk-veci', '240 140 1120 760', g, 'A printed label under the hood with a black title bar. It lists the engine family, the engine size (2.0 L), the emission rating it meets (ULEV), the spark plug gap, and a small drawing of how the vacuum hoses run.');
  })();
  (function () {
    var g = '<rect x="200" y="160" width="1200" height="500" fill="#a9cde3" opacity=".6"/>';
    g += '<path d="M200,160 L1400,160" stroke="#fff" stroke-width="6" opacity=".35"/><path d="M300,170 L520,370 M360,170 L580,370" stroke="#fff" stroke-width="10" opacity=".22"/>';
    g += '<rect x="200" y="380" width="1200" height="280" fill="#23262d"/><rect x="200" y="380" width="1200" height="14" fill="#3a3e48"/>';
    g += '<rect x="330" y="420" width="940" height="110" rx="10" fill="#c9ced6" stroke="#8d939c" stroke-width="4"/>';
    VIN.split('').forEach(function (ch, i) { g += MONO(372 + i * 51.5, 495, ch, 48, '#1c2030'); });
    g += '<rect x="200" y="160" width="1200" height="220" fill="#a9cde3" opacity=".18"/>';
    add('stk-vinplate', '260 250 1080 340', g, 'Looking down through the bottom of the windshield at the dashboard: a small metal plate with 17 letters and numbers in a row.');
  })();
  add('stk-door', '300 180 1030 650', '<image href="img/diagrams/door-sticker.jpg" width="1600" height="1000"/>', 'A sticker on the edge of the car door frame, where you see it when the driver’s door is open. It lists the seating capacity, the most weight to carry, and the tire sizes and cold tire pressures.');

  /* ---------- tools: her photos (img/tools) ---------- */
  function tool(k, alt) {
    add('tool-' + k, '0 0 400 260', '<rect width="400" height="260" rx="16" fill="#e9ecf3"/><image href="img/tools/tool-' + k + '.png" x="20" y="15" width="360" height="230" preserveAspectRatio="xMidYMid meet"/>', alt);
  }
  tool('torque', 'A long, shiny wrench with a ratchet-style head and a black grip at the end of the handle.');
  tool('filterwrench', 'A tool with a big steel band loop and a red handle. The band tightens around something round.');
  tool('jackstand', 'A red metal stand with wide legs, a notched post, a small lever, and a cradle on top.');

  /* ================= the questions ================= */
  var M = CC.more = CC.more || {};
  function put(u, rows) { M[u] = (M[u] || []).concat(rows); }
  var LIGHTS = { oil: 'Oil pressure light', temp: 'Coolant temperature light', battery: 'Charging system (battery) light', checkengine: 'Check engine light', fuel: 'Low fuel light' };
  var LWHY = {
    oil: 'The oil can light means low oil pressure. Pull over safely and shut the engine off.',
    temp: 'The thermometer light means the engine is too hot. Pull over safely and let it cool.',
    battery: 'The battery light means the battery is not being charged. The charging system (often the alternator or its belt) has a problem.',
    checkengine: 'The engine outline means the car’s computer found an engine or emissions problem. Get it checked soon.',
    fuel: 'The gas pump light means the tank is almost empty. Fill up soon.'
  };
  function nameLight(k) {
    var wrong = Object.keys(LIGHTS).filter(function (x) { return x !== k; }).map(function (x) { return [LIGHTS[x], 'That one looks different. ' + LWHY[x]]; });
    return ['What does this dashboard light mean?', LIGHTS[k], LWHY[k], wrong, 'dash-' + k, 'name:dash:' + k];
  }

  /* Unit 5: Roadside Safety */
  put('road', [
    nameLight('oil'), nameLight('temp'), nameLight('battery'), nameLight('checkengine'), nameLight('fuel'),
    ['This light comes on while you drive. What should you do?', 'Pull over safely and shut the engine off', 'Low oil pressure means the engine’s parts are not getting oil. It can ruin the engine in minutes.',
      [['Keep driving and check the oil this weekend', 'The engine could be ruined long before then.'], ['Turn the heater on full and keep going', 'That trick is for an overheating engine, not for oil pressure.'], ['Add washer fluid at the next stop', 'Washer fluid has nothing to do with oil pressure.']], 'dashn-oil', 'do:oil'],
    ['This light comes on while you drive. What is the most likely cause?', 'The charging system, often the alternator or its belt', 'The battery is not being recharged. The car runs on what is left in the battery and then dies.',
      [['The gas tank is almost empty', 'That is the gas pump light.'], ['The engine oil is low', 'That is the oil can light.'], ['A tire is low on air', 'That is the tire pressure light.']], 'dashn-battery', 'do:battery'],
    ['This light comes on and stays steady. The car drives normally. What should you do?', 'Get it checked soon by a shop', 'A steady check engine light is not an emergency, but the car’s computer found a problem. A shop can read the code.',
      [['Pull over right now and call a tow', 'That is for a flashing check engine light, or a red light.'], ['Ignore it; it always turns off by itself', 'It can mean a real problem that gets worse.'], ['Add oil until the light goes out', 'The check engine light is not an oil level light.']], 'dashn-checkengine'],
    ['This light is FLASHING, and the engine is shaking. What should you do?', 'Slow down and stop driving soon, then get it fixed', 'Flashing means a serious misfire. Unburned fuel can overheat and ruin the catalytic converter.',
      [['Nothing; flashing means the problem fixed itself', 'Flashing is worse than steady, not better.'], ['Speed up so the engine clears out', 'Hard driving makes a misfire worse.'], ['Keep driving and get it checked next month', 'Flashing means stop soon. A steady light can wait a few days.']], 'dash-checkengine-flash'],
    ['This light comes on while you drive. What should you do?', 'Pull over safely, shut it off, and let it cool', 'The engine is overheating. Never open a hot radiator cap: the coolant is under pressure and can burn you.',
      [['Open the radiator cap right away to let steam out', 'Hot coolant can spray out and burn you.'], ['Keep driving faster so more air cools it', 'Driving on can warp or crack the engine.'], ['Add oil at the next stop', 'This light is about engine heat, not oil.']], 'dashn-temp'],
    { tf: 'When this light comes on, pull over and shut the engine off as soon as it is safe.', a: true, pic: 'dashn-oil', topic: 'do:oil', why: 'Red oil pressure light: the engine is not getting oil. Keep driving and it can be ruined in minutes.' },
    { tf: 'When this light comes on, you must pull over right away and shut the engine off.', a: false, pic: 'dashn-fuel', fix: 'Wrong action: the amber gas pump light means fill up soon. It is not an emergency.', why: 'Amber means check soon. You usually have some miles left, so drive to a gas station.' },
    { tf: 'When this light comes on, the problem is most often in the charging system, like the alternator or its belt.', a: true, pic: 'dashn-battery', topic: 'do:battery', why: 'The battery light means the battery is not being charged. Most often that is the alternator or its belt. Loose or corroded battery cables can cause it too.' }
  ]);

  /* Unit 3: VIN & Under the Hood */
  var PARTS = {
    battery: ['Battery', 'Stores electricity to start the car. It has a + post and a − post.'],
    belt: ['Drive belt (serpentine belt)', 'A rubber belt that spins the alternator and other parts from the engine.'],
    hose: ['Coolant hose (radiator hose)', 'A thick rubber tube that carries coolant between the engine and the radiator.'],
    washer: ['Windshield washer fluid tank', 'Holds washer fluid for cleaning the windshield. Blue cap, often blue fluid.'],
    dipstick: ['Engine oil dipstick', 'Pull it out, wipe it, put it back, and pull it again to read the oil level.'],
    oilcap: ['Oil fill cap', 'Take it off to pour in engine oil.'],
    brakeres: ['Brake fluid reservoir', 'Holds brake fluid for the master cylinder. Use only the DOT fluid on the cap.']
  };
  var LOOKS = {
    battery: 'The battery is a black box with two posts.',
    belt: 'A belt is a flat rubber band wrapped around grooved wheels (pulleys).',
    hose: 'A hose is a thick, black, bendy rubber tube.',
    washer: 'The washer tank has a blue cap with a windshield symbol.',
    dipstick: 'The dipstick has a bright loop handle on a thin stick.',
    oilcap: 'The oil cap is a round cap on top of the engine with an oil can symbol.',
    brakeres: 'The brake fluid tank is small, sits on the master cylinder near the back, and has a yellow or black cap.'
  };
  function namePart(k, others) {
    var wrong = others.map(function (x) { return [PARTS[x][0], 'Not this one. ' + LOOKS[x]]; });
    return ['What is the part inside the yellow ring?', PARTS[k][0], PARTS[k][1], wrong, 'hood-' + k];
  }
  put('vin', [
    namePart('battery', ['brakeres', 'washer', 'oilcap']),
    namePart('belt', ['hose', 'dipstick', 'battery']),
    namePart('hose', ['belt', 'dipstick', 'washer']),
    namePart('washer', ['brakeres', 'battery', 'oilcap']),
    ['What do you use this part for?', 'Checking the engine oil level', 'This is the engine oil dipstick. Pull it, wipe it, push it all the way back in, and pull it again to read the level.',
      [['Pouring in new engine oil', 'Oil goes in through the oil fill cap on top of the engine, not the dipstick tube.'], ['Draining the old oil', 'Old oil drains out of the drain plug under the car.'], ['Topping off the brake fluid', 'Brake fluid goes in the small tank with the brake symbol on its cap.']], 'hood-dipstick'],
    ['What do you take off at this spot?', 'The oil fill cap, to add engine oil', 'The cap shows an oil can. Take it off, pour in a little oil, then check the dipstick again.',
      [['The coolant cap, to add coolant', 'Coolant goes in the overflow tank or radiator, never here.'], ['The brake fluid cap, to add brake fluid', 'The brake fluid tank is small and sits near the back.'], ['The washer cap, to add washer fluid', 'The washer tank has a blue cap with a windshield symbol.']], 'hood-oilcap'],
    namePart('brakeres', ['washer', 'oilcap', 'battery']),
    ['Read the brake fluid level. What do you see?', 'It is low: below the MIN line', 'Low brake fluid can mean worn brake pads or a leak. Add the DOT fluid named on the cap and have the brakes checked.',
      [['It is just right: between MIN and MAX', 'The fluid is under the MIN line, not between the lines.'], ['It is over-full: above the MAX line', 'The fluid is low, not high.'], ['It is full to the very top of the tank', 'Look again: the fluid only comes up past the bottom.']], 'brake-low'],
    ['Read the brake fluid level. What do you see?', 'It is over-full: above the MAX line', 'Too much brake fluid can overflow when it warms up, and brake fluid eats paint. A shop can take some out.',
      [['It is just right: between MIN and MAX', 'The fluid is above the MAX line, not between.'], ['It is low: below the MIN line', 'The fluid is high, not low.'], ['It is empty and needs a full bottle', 'The tank is close to full, not empty.']], 'brake-over'],
    ['Read the brake fluid level. What do you see?', 'It is just right: between MIN and MAX', 'Between the lines is where it should be. Nothing to add.',
      [['It is low: below the MIN line', 'The fluid is above the MIN line.'], ['It is over-full: above the MAX line', 'The fluid is below the MAX line.'], ['It is empty and needs a full bottle', 'The tank has plenty of fluid.']], 'brake-ok'],
    ['What is this label?', 'Emissions sticker (VECI label)', 'It is under the hood. It shows the engine size and family and the emission rules the car meets, like LEV, ULEV, or SULEV.',
      [['Door sticker', 'The door sticker is on the door frame and shows tire pressure and when the car was built.'], ['VIN plate', 'The VIN plate is on the dashboard: 17 letters and numbers only.'], ['Oil change reminder', 'That small sticker on the windshield shows when the next oil change is due.']], 'stk-veci'],
    ['What is this?', 'VIN plate on the dashboard', 'You read it through the windshield on the driver’s side. It shows the 17-character VIN.',
      [['Door sticker', 'The door sticker is on the door frame and lists tire pressures.'], ['Emissions sticker (VECI label)', 'The emissions label is under the hood and lists the engine size.'], ['License plate', 'The license plate is on the outside of the car, front and back.']], 'stk-vinplate'],
    ['What is this sticker?', 'Door sticker (tire and loading information)', 'It is on the door frame by the driver’s seat. It shows the cold tire pressures and tire size.',
      [['Emissions sticker (VECI label)', 'The emissions label is under the hood and lists the engine size.'], ['VIN plate', 'The VIN plate is on the dashboard and shows only the 17-character VIN.'], ['Window sticker from the dealer', 'That paper on a new car’s window shows the price and features.']], 'stk-door'],
    { multi: 'Which parts can you see in this photo? Mark all that apply.', pic: 'hood-left', opts: [
      ['Battery', 1, 'The black box with two posts and a red cover.'],
      ['Brake fluid reservoir', 1, 'The small whitish tank with a yellow cap, near the bottom.'],
      ['Coolant overflow tank', 1, 'The pink see-through tank near the top.'],
      ['Windshield washer fluid tank', 0, 'Its blue cap is on the other side of the engine bay.'],
      ['Air filter box', 0, 'The big black air box is on the other side of the engine bay.']],
      why: 'This side of the engine bay has the battery, the coolant overflow tank, the power steering tank, and the brake fluid reservoir.' }
  ]);

  /* Unit 4: Oil & Lubrication */
  var DIPW = 'Wipe it, push it all the way back in, and read it again before you add.';
  put('oil', [
    ['The oil line is at the ADD mark. About how much oil should you add?', 'About 1 quart, then check again', 'On most cars, ADD to FULL is about 1 quart. Add it a little at a time and recheck the dipstick so you don’t overfill. On a real car: a few engines differ, so the owner’s manual has the final word.',
      [['About half a quart', 'That is for when the line is halfway between ADD and FULL.'], ['About 2 quarts', 'Too much: ADD to FULL is about 1 quart, so 2 quarts would overfill it.'], ['None; it is full', 'FULL is the mark closer to the handle. The oil is down at ADD.']], 'dip-add', 'dip:add'],
    ['About how much oil should you add?', 'About half a quart', 'The line is halfway between ADD and FULL. ADD to FULL is about 1 quart on most cars, so half of that tops it off.',
      [['About 1 quart', 'That is for when the line is at the ADD mark.'], ['About 2 quarts', 'That would overfill the engine.'], ['None; it is full', 'It is only halfway up to FULL.']], 'dip-half'],
    ['What should you do?', 'Nothing; the oil level is full', 'The oil is at the FULL mark. Adding more would overfill it, which can make the oil foam.',
      [['Add about 1 quart', 'That is for when the line is down at ADD.'], ['Add about half a quart', 'That is for when the line is halfway between ADD and FULL.'], ['Drain about 1 quart', 'At the FULL mark, nothing needs to come out.']], 'dip-full'],
    { tf: 'On this dipstick, the oil is right at the ADD mark, so the engine needs about 1 quart.', a: true, pic: 'dip-add', topic: 'dip:add', why: 'ADD to FULL is about 1 quart on most cars. ' + DIPW }
  ]);

  /* Unit 2: Tools */
  put('tools', [
    ['What is this tool used for?', 'The final tightening of bolts to a set number', 'A torque wrench. Set the number, pull smoothly until it clicks, and stop. Never use it to loosen bolts.',
      [['Breaking loose very tight bolts', 'That is a breaker bar. Loosening can knock a torque wrench out of adjustment.'], ['Measuring tire tread depth', 'That is a tread depth gauge.'], ['Taking off lug nuts fast', 'That is an impact wrench.']], 'tool-torque'],
    ['When do you use this tool?', 'Taking the old oil filter off', 'An oil filter wrench grips a tight filter. Put the new filter on by hand only.',
      [['Putting the new oil filter on tight', 'The new filter goes on by hand, about three-quarters of a turn after the gasket touches.'], ['Taking out the oil drain plug', 'Use a socket or wrench on the drain plug.'], ['Taking off the oil fill cap', 'The fill cap twists off by hand.']], 'tool-filterwrench'],
    ['What is this for?', 'Holding the car up after a jack lifts it', 'A jack only lifts. Put jack stands under a strong point before you go under the car.',
      [['Lifting the car off the ground', 'That is the floor jack’s job. A jack stand only holds.'], ['Rolling under the car while you work', 'That is a creeper.'], ['Blocking a tire so the car can’t roll', 'That is a wheel chock.']], 'tool-jackstand']
  ]);
})();
