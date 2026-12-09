/* Road signs for the permit practice test (asl.cool/permit), drawn here as SVG from the federal sign standard (MUTCD) shapes and colors.
   Our own drawings: no pictures copied from anyone. window.SIGNS[id] = { name, svg() }; SIGN_SVG(id) gives the markup. */
(function () {
  'use strict';
  var C = { red: '#c8102e', white: '#ffffff', black: '#111111', yellow: '#ffc72c', green: '#00704a', blue: '#0b4ea2', orange: '#ff7f00', brown: '#6b3e1e', fyg: '#c4d600' };
  function svg(inner, vb) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || '0 0 200 200') + '" role="img">' + inner + '</svg>'; }
  function txt(t, x, y, size, fill, weight, extra) { return '<text x="' + x + '" y="' + y + '" font-family="Arial Narrow, Arial, Helvetica, sans-serif" font-weight="' + (weight || 700) + '" font-size="' + size + '" fill="' + fill + '" text-anchor="middle"' + (extra || '') + '>' + t + '</text>'; }
  // ---- shapes ----
  function diamond(bg, inner, border) { bg = bg || C.yellow; border = border || C.black; return svg('<rect x="34" y="34" width="132" height="132" rx="10" transform="rotate(45 100 100)" fill="' + border + '"/><rect x="40" y="40" width="120" height="120" rx="7" transform="rotate(45 100 100)" fill="' + bg + '"/>' + (inner || '')); }
  function octagon(inner) { var p = function (r) { var a = [], i; for (i = 0; i < 8; i++) { var t = Math.PI / 8 + i * Math.PI / 4; a.push((100 + r * Math.cos(t)).toFixed(1) + ',' + (100 + r * Math.sin(t)).toFixed(1)); } return a.join(' '); }; return svg('<polygon points="' + p(96) + '" fill="' + C.white + '"/><polygon points="' + p(90) + '" fill="' + C.red + '"/><polygon points="' + p(84) + '" fill="none" stroke="#fff" stroke-width="3"/>' + (inner || '')); }
  function rect(w, h, bg, inner, border) { var x = (200 - w) / 2, y = (200 - h) / 2; return svg('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="' + (border || C.black) + '"/><rect x="' + (x + 5) + '" y="' + (y + 5) + '" width="' + (w - 10) + '" height="' + (h - 10) + '" rx="6" fill="' + bg + '"/>' + (inner || '')); }
  function wrect(w, h, inner) { return rect(w, h, C.white, inner); }
  function circle(bg, inner) { return svg('<circle cx="100" cy="100" r="92" fill="' + C.black + '"/><circle cx="100" cy="100" r="86" fill="' + bg + '"/>' + (inner || '')); }
  function pentagon(bg, inner) { return svg('<polygon points="100,8 188,72 188,192 12,192 12,72" fill="' + C.black + '"/><polygon points="100,16 181,75 181,185 19,185 19,75" fill="' + bg + '"/>' + (inner || '')); }
  function triangleDown(inner) {                                   // R1-2: wide red border, white center, thin white edge, rounded corners
    return svg('<polygon points="12,26 188,26 100,178" fill="' + C.white + '" stroke="' + C.white + '" stroke-width="14" stroke-linejoin="round"/>' +
      '<polygon points="12,26 188,26 100,178" fill="' + C.red + '" stroke="' + C.red + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<polygon points="50,47 150,47 100,134" fill="' + C.white + '" stroke="' + C.white + '" stroke-width="4" stroke-linejoin="round"/>' + (inner || '')); }
  function pennant(inner) { return svg('<polygon points="10,40 190,100 10,160" fill="' + C.black + '"/><polygon points="18,48 176,100 18,152" fill="' + C.yellow + '"/>' + (inner || '')); }
  function slowMoving() { return svg('<polygon points="100,14 192,176 8,176" fill="' + C.red + '"/><polygon points="100,46 164,160 36,160" fill="' + C.orange + '"/>'); }
  // ---- symbols ----
  var S = 'stroke-linecap="round" stroke-linejoin="round"';
  function arrow(d, w, color, head) {      // a path with an arrowhead at its end
    return '<path d="' + d + '" fill="none" stroke="' + (color || C.black) + '" stroke-width="' + (w || 14) + '" ' + S + ' marker-end="url(#' + (head || 'ah') + ')"/>';
  }
  function heads() { return '<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + C.black + '"/></marker><marker id="awh" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>'; }
  function slash() { return '<circle cx="100" cy="100" r="62" fill="none" stroke="' + C.red + '" stroke-width="12"/><line x1="56" y1="56" x2="144" y2="144" stroke="' + C.red + '" stroke-width="12"/>'; }
  function person(x, y, s, color) { s = s || 1; color = color || C.black; return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + color + '" stroke="' + color + '"><circle cx="0" cy="-34" r="8" stroke="none"/><path d="M0,-24 L-2,6 M-2,6 L-14,34 M-2,6 L10,34 M0,-18 L-14,-2 M0,-18 L14,-6" stroke-width="7" fill="none" ' + S + '/></g>'; }
  function deer() { return '<g fill="' + C.black + '"><path d="M66,106 C70,94 92,90 112,90 C120,88 126,84 130,76 L134,64 C136,60 142,60 146,62 L156,66 C158,68 156,72 152,72 L144,72 C142,80 138,90 132,98 C124,108 108,114 90,114 C80,116 70,114 66,106 Z"/></g><g fill="none" stroke="' + C.black + '" ' + S + '><path d="M67,104 L58,95" stroke-width="5"/><path d="M124,102 L140,112 L152,106 M118,106 L132,120 L146,118 M78,110 L60,122 L46,128 M86,112 L70,128 L58,138" stroke-width="6"/><path d="M139,62 L135,46 M136,53 L128,49 M144,61 L149,46 M147,53 L155,51 M135,64 L128,59" stroke-width="3.5"/></g>'; }
  function bike(x, y, s, color) { color = color || C.black; return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')" fill="none" stroke="' + color + '" stroke-width="6" ' + S + '><circle cx="-26" cy="14" r="16"/><circle cx="26" cy="14" r="16"/><path d="M-26,14 L-6,-14 L18,-14 L26,14 M-6,-14 L4,14 L18,-14 M-10,-22 L0,-22 M14,-20 L22,-24"/><circle cx="2" cy="-40" r="7" fill="' + color + '" stroke="none"/><path d="M0,-32 L-4,-16 L8,-4 M-4,-24 L14,-18"/></g>'; }
  function train() { return '<g fill="' + C.black + '"><rect x="62" y="96" width="76" height="34" rx="4"/><rect x="70" y="76" width="22" height="22"/><rect x="104" y="80" width="30" height="18" rx="3"/><circle cx="76" cy="136" r="8"/><circle cx="100" cy="136" r="8"/><circle cx="124" cy="136" r="8"/></g>'; }
  function truck() { return '<g fill="' + C.black + '"><rect x="54" y="80" width="62" height="44" rx="3"/><path d="M118,92 L136,92 L148,106 L148,124 L118,124 Z"/><circle cx="70" cy="128" r="9"/><circle cx="96" cy="128" r="9"/><circle cx="134" cy="128" r="9"/></g>'; }
  function tractor() { return '<g fill="' + C.black + '"><circle cx="76" cy="122" r="20"/><circle cx="76" cy="122" r="8" fill="' + C.yellow + '"/><circle cx="132" cy="130" r="12"/><path d="M74,100 L74,74 L100,74 L106,100 L140,100 L144,118 L94,118 Z"/><rect x="118" y="80" width="5" height="20"/></g>'; }
  function flagger() { return '<g fill="' + C.black + '" stroke="' + C.black + '"><circle cx="96" cy="64" r="9" stroke="none"/><path d="M96,74 L94,110 M94,110 L84,144 M94,110 L106,144 M95,84 L76,100 M95,84 L118,70" stroke-width="8" fill="none" ' + S + '/><line x1="120" y1="58" x2="120" y2="80" stroke-width="4"/><path d="M120,58 L140,52 L140,70 L120,72 Z" stroke="none"/></g>'; }
  function worker() { return '<g fill="' + C.black + '" stroke="' + C.black + '"><circle cx="86" cy="66" r="9" stroke="none"/><path d="M88,76 L96,108 M96,108 L86,142 M96,108 L112,140 M90,86 L114,100 M90,86 L78,104" stroke-width="8" fill="none" ' + S + '/><path d="M112,104 L136,138 M128,124 L144,118" stroke-width="5" fill="none" ' + S + '/><path d="M122,142 C126,126 146,122 156,142 Z" stroke="none"/></g>'; }
  function wheelchair(color) { color = color || '#fff'; return '<g fill="none" stroke="' + color + '" stroke-width="9" ' + S + '><circle cx="94" cy="56" r="9" fill="' + color + '" stroke="none"/><path d="M92,70 L92,108 L126,108 L138,138"/><path d="M92,86 L118,86"/><path d="M74,96 A30,30 0 1 0 122,128"/></g>'; }
  function crossbuckSvg(extra) { var board = function (r) { return '<g transform="rotate(' + r + ' 100 100)"><rect x="4" y="80" width="192" height="40" rx="4" fill="' + C.black + '"/><rect x="8" y="84" width="184" height="32" rx="3" fill="#fff"/></g>'; };
    return svg(board(35) + board(-35) + '<g transform="rotate(35 100 100)">' + txt('RAIL', 46, 109, 22, C.black) + txt('ING', 154, 109, 22, C.black) + '</g><g transform="rotate(-35 100 100)">' + txt('CROSS', 46, 109, 20, C.black) + txt('ROAD', 154, 109, 22, C.black) + '</g>' + (extra || '')); }
  function shieldUS(n) { return svg('<path d="M30,34 C60,40 80,26 100,16 C120,26 140,40 170,34 C178,90 160,150 100,186 C40,150 22,90 30,34 Z" fill="' + C.black + '"/><path d="M38,42 C64,46 84,34 100,26 C116,34 136,46 162,42 C168,92 152,142 100,176 C48,142 32,92 38,42 Z" fill="#fff"/>' + txt(n, 100, 124, 64, C.black)); }
  function shieldI(n) { return svg('<path d="M24,30 C50,40 80,30 100,18 C120,30 150,40 176,30 C182,100 160,160 100,188 C40,160 18,100 24,30 Z" fill="#fff"/><path d="M30,36 C54,44 80,36 100,26 C120,36 146,44 170,36 L170,62 L30,62 Z" fill="' + C.red + '"/><path d="M30,66 L170,66 C170,112 152,158 100,180 C48,158 30,112 30,66 Z" fill="' + C.blue + '"/>' + txt('INTERSTATE', 100, 56, 15, '#fff') + txt(n, 100, 136, 60, '#fff')); }
  function circleSign(bg, inner) { return circle(bg, inner); }
  function signal(lit) {
    var y = { red: 46, yellow: 100, green: 154 }, cols = { red: '#e3262b', yellow: '#ffb000', green: '#1ec26a' }, h = '<rect x="64" y="12" width="72" height="176" rx="14" fill="#222"/>';
    ['red', 'yellow', 'green'].forEach(function (c) { var on = lit.indexOf(c) === 0, arr = lit === c + '-arrow', fl = lit === c + '-flash';
      h += '<circle cx="100" cy="' + y[c] + '" r="23" fill="' + (on && !arr ? cols[c] : '#3a3a3a') + '"' + (fl ? ' class="flash"' : '') + '/>';
      if (arr) h += '<path d="M118,' + y[c] + ' L84,' + y[c] + '" stroke="' + cols[c] + '" stroke-width="9" ' + S + ' marker-end="url(#sig' + c + ')"/><defs><marker id="sig' + c + '" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.4" markerHeight="2.4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + cols[c] + '"/></marker></defs>';
    });
    return svg(h);
  }
  // ---- helpers for the handbook set (2026-12-08) ----
  C.pink = '#f7a8c8'; C.lred = '#e3262b'; C.lyel = '#ffb000'; C.lgrn = '#1ec26a'; C.asph = '#4a4a4a';
  var uid = 0;
  function inner(s) { return s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); }
  function plaque(x, y, w, h, bg, ins, border) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (border || C.black) + '"/><rect x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (w - 8) + '" height="' + (h - 8) + '" rx="4" fill="' + bg + '"/>' + (ins || ''); }
  function withPlaque(sign, sc, below) { return svg('<g transform="translate(' + (100 - 100 * sc) + ' 2) scale(' + sc + ')">' + inner(sign) + '</g>' + below); }
  function swatch(col) { return svg('<rect x="10" y="45" width="180" height="110" rx="12" fill="' + C.black + '"/><rect x="14" y="49" width="172" height="102" rx="9" fill="' + col + '"/>'); }
  function stripes(x, y, w, h, col) { var id = 'stp' + (++uid), s = '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath><g clip-path="url(#' + id + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff"/>', i;
    for (i = x - h - 28; i < x + w + h; i += 28) s += '<polygon points="' + i + ',' + (y + h) + ' ' + (i + 14) + ',' + (y + h) + ' ' + (i + 14 + h) + ',' + y + ' ' + (i + h) + ',' + y + '" fill="' + (col || C.orange) + '"/>';
    return s + '</g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="#888" stroke-width="1.5"/>'; }
  function lamp(x, y) { return '<rect x="' + (x - 3) + '" y="' + (y + 6) + '" width="6" height="14" fill="#333"/><circle cx="' + x + '" cy="' + y + '" r="9" fill="#ffd400" stroke="#333" stroke-width="2"/>'; }
  function kids() { return person(80, 116, .9) + person(120, 120, .78); }
  function housing(ins) { return svg('<rect x="22" y="22" width="156" height="156" rx="14" fill="#222"/><rect x="34" y="34" width="132" height="132" rx="8" fill="#111"/>' + ins); }
  function laneX(col) { return housing('<path d="M62,58 L138,142 M138,58 L62,142" stroke="' + col + '" stroke-width="22" stroke-linecap="round"/>'); }
  function hand(col) { return '<g fill="' + col + '"><rect x="72" y="54" width="14" height="56" rx="7"/><rect x="89" y="44" width="14" height="66" rx="7"/><rect x="106" y="48" width="14" height="62" rx="7"/><rect x="123" y="60" width="13" height="50" rx="6.5"/><path d="M72,98 L136,98 L136,128 C136,144 124,156 106,156 C88,156 76,148 70,132 L56,106 C52,98 60,92 66,98 L72,106 Z"/></g>'; }
  function signalAll() { return svg('<rect x="64" y="12" width="72" height="176" rx="14" fill="#222"/><circle cx="100" cy="46" r="23" fill="' + C.lred + '"/><circle cx="100" cy="100" r="23" fill="' + C.lyel + '"/><circle cx="100" cy="154" r="23" fill="' + C.lgrn + '"/>'); }
  function shieldI2(n, st) { return svg('<path d="M24,30 C50,40 80,30 100,18 C120,30 150,40 176,30 C182,100 160,160 100,188 C40,160 18,100 24,30 Z" fill="#fff"/><path d="M30,36 C54,44 80,36 100,26 C120,36 146,44 170,36 L170,62 L30,62 Z" fill="' + C.red + '"/><path d="M30,66 L170,66 C170,112 152,158 100,180 C48,158 30,112 30,66 Z" fill="' + C.blue + '"/>' + txt('INTERSTATE', 100, 56, 15, '#fff') + txt(st, 100, 86, 14, '#fff') + txt(n, 100, 150, 58, '#fff')); }
  function usSquare(n) { return svg('<rect x="10" y="10" width="180" height="180" rx="16" fill="' + C.black + '"/><path d="M38,42 C64,46 84,34 100,26 C116,34 136,46 162,42 C168,92 152,142 100,176 C48,142 32,92 38,42 Z" fill="#fff"/>' + txt(n, 100, 132, 76, C.black)); }
  function ilBox(y, h) { return '<rect x="58" y="' + y + '" width="84" height="' + h + '" rx="6" fill="' + C.black + '"/><rect x="62" y="' + (y + 4) + '" width="76" height="' + (h - 8) + '" rx="4" fill="#fff"/>'; }
  function rrPost(gate) {
    var s = '<rect x="97" y="70" width="6" height="124" fill="#777"/><rect x="84" y="188" width="32" height="8" fill="#555"/><g transform="translate(55 0) scale(.45)">' + inner(crossbuckSvg()) + '</g>' + plaque(74, 90, 52, 28, '#fff', txt('3', 100, 104, 11, C.black) + txt('TRACKS', 100, 114, 10, C.black)) +
      '<rect x="62" y="128" width="76" height="6" fill="#333"/><circle cx="70" cy="146" r="20" fill="#111"/><circle cx="130" cy="146" r="20" fill="#111"/><circle cx="70" cy="146" r="13" fill="' + C.lred + '" class="flash"/><circle cx="130" cy="146" r="13" fill="' + C.lred + '" class="flash"/>';
    if (gate) s = '<rect x="8" y="166" width="94" height="10" fill="#fff"/>' + stripes(8, 166, 94, 10, C.red) + s + '<rect x="104" y="158" width="16" height="28" rx="3" fill="#444"/>';
    return svg(s); }
  // pavement pieces: a short top-down stretch of road, traffic moving left/right
  function road(ins) { return svg('<rect x="0" y="20" width="200" height="160" fill="' + C.asph + '"/><path d="M0,28 L200,28 M0,172 L200,172" stroke="#fff" stroke-width="4"/>' + ins); }
  function rline(y, col, x0, x1, dashed) { return '<line x1="' + (x0 || 0) + '" y1="' + y + '" x2="' + (x1 === undefined ? 200 : x1) + '" y2="' + y + '" stroke="' + col + '" stroke-width="5"' + (dashed ? ' stroke-dasharray="18 14"' : '') + '/>'; }
  function warr(d, w) { return arrow(d, w || 7, '#fff', 'awh'); }
  // ---- the signs ----
  var D = {
    stop: ['Stop', function () { return octagon(txt('STOP', 100, 120, 54, '#fff')); }],
    yield: ['Yield', function () { return triangleDown(txt('YIELD', 100, 80, 23, C.red, 900, ' letter-spacing="0.5"')); }],
    'do-not-enter': ['Do Not Enter', function () { return circle(C.red, '<circle cx="100" cy="100" r="86" fill="' + C.red + '"/><rect x="34" y="88" width="132" height="24" fill="#fff"/>' + txt('DO NOT', 100, 72, 26, '#fff') + txt('ENTER', 100, 148, 30, '#fff')).replace('fill="' + C.black + '"', 'fill="#fff"'); }],
    'wrong-way': ['Wrong Way', function () { return rect(176, 120, C.red, txt('WRONG', 100, 96, 38, '#fff') + txt('WAY', 100, 138, 38, '#fff'), '#fff'); }],
    'one-way': ['One Way', function () { return svg('<rect x="8" y="64" width="184" height="72" rx="6" fill="' + C.black + '"/><rect x="14" y="70" width="172" height="60" rx="4" fill="#fff"/><polygon points="26,90 128,90 128,78 176,100 128,122 128,110 26,110" fill="' + C.black + '"/>' + txt('ONE WAY', 76, 106, 17, '#fff')); }],
    'no-u-turn': ['No U-Turn', function () { return wrect(150, 150, heads() + arrow('M80,140 L80,90 A22,22 0 0 1 124,90 L124,118', 14) + slash()); }],
    'no-left-turn': ['No Left Turn', function () { return wrect(150, 150, heads() + arrow('M110,146 L110,96 L70,96', 14) + slash()); }],
    'no-right-turn': ['No Right Turn', function () { return wrect(150, 150, heads() + arrow('M90,146 L90,96 L130,96', 14) + slash()); }],
    'no-turn-on-red': ['No Turn on Red', function () { return wrect(130, 160, txt('NO TURN', 100, 68, 26, C.black) + txt('ON', 100, 106, 26, C.black) + txt('RED', 100, 144, 30, C.red)); }],
    'speed-limit': ['Speed Limit', function () { return wrect(130, 166, txt('SPEED', 100, 56, 26, C.black) + txt('LIMIT', 100, 86, 26, C.black) + txt('55', 100, 160, 66, C.black)); }],
    'keep-right': ['Keep Right', function () { return wrect(130, 166, heads() + '<path d="M86,46 C86,40 98,36 104,40 L104,148 C98,152 86,150 86,144 Z" fill="' + C.black + '"/>' + arrow('M96,150 C70,130 78,96 126,82', 11)); }],
    'do-not-pass': ['Do Not Pass', function () { return wrect(130, 166, txt('DO', 100, 72, 34, C.black) + txt('NOT', 100, 114, 34, C.black) + txt('PASS', 100, 156, 34, C.black)); }],
    'right-lane-must-turn-right': ['Right Lane Must Turn Right', function () { return wrect(130, 166, txt('RIGHT LANE', 100, 54, 17, C.black) + txt('MUST', 100, 104, 30, C.black) + txt('TURN RIGHT', 100, 156, 17, C.black)); }],
    'handicap-parking': ['Accessible (Disability) Parking', function () { return wrect(130, 166, '<rect x="56" y="26" width="88" height="88" fill="' + C.blue + '"/>' + wheelchair('#fff') .replace(/translate\(0 0\)/, '').replace('<g ', '<g transform="translate(0 -12) scale(0.9) translate(11 10)" ') + txt('RESERVED', 100, 148, 18, C.green) + txt('PARKING', 100, 170, 18, C.green)); }],
    'two-way-traffic': ['Two-Way Traffic Ahead', function () { return diamond(null, heads() + arrow('M84,146 L84,64', 12) + arrow('M116,54 L116,136', 12)); }],
    merge: ['Merge', function () { return diamond(null, '<path d="M90,156 L90,70" stroke="' + C.black + '" stroke-width="17" fill="none"/><polygon points="90,38 116,74 64,74" fill="' + C.black + '" stroke="' + C.black + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M134,152 C134,128 126,118 110,108 C98,100 92,96 91,86" fill="none" stroke="' + C.black + '" stroke-width="12"/>'); }],
    'lane-ends': ['Lane Ends (Merge Left)', function () { return diamond(null, '<path d="M78,150 L78,52" stroke="' + C.black + '" stroke-width="12" ' + S + '/><path d="M122,150 L122,104 L90,60" fill="none" stroke="' + C.black + '" stroke-width="12" ' + S + '/><path d="M100,150 L100,124" stroke="' + C.black + '" stroke-width="5" stroke-dasharray="10 9"/>'); }],
    'added-lane': ['Added Lane', function () { return diamond(null, heads() + arrow('M84,150 L84,56', 12) + arrow('M134,150 C134,120 120,104 120,64', 12)); }],
    'divided-highway': ['Divided Highway Begins', function () { return diamond(null, '<path d="M84,152 L84,118 C84,104 72,96 72,82 L72,48 M116,152 L116,118 C116,104 128,96 128,82 L128,48" fill="none" stroke="' + C.black + '" stroke-width="10" ' + S + '/><path d="M100,48 L100,100" fill="none" stroke="' + C.black + '" stroke-width="10" ' + S + '/>'); }],
    'divided-highway-ends': ['Divided Highway Ends', function () { return diamond(null, '<path d="M84,48 L84,82 C84,96 72,104 72,118 L72,152 M116,48 L116,82 C116,96 128,104 128,118 L128,152" fill="none" stroke="' + C.black + '" stroke-width="10" ' + S + '/><path d="M100,152 L100,100" fill="none" stroke="' + C.black + '" stroke-width="10" ' + S + '/>'); }],
    'curve-right': ['Curve to the Right', function () { return diamond(null, heads() + arrow('M84,150 L84,112 C84,84 102,72 120,58', 14)); }],
    'sharp-turn-right': ['Sharp Turn to the Right', function () { return diamond(null, heads() + arrow('M86,150 L86,78 L128,78', 14)); }],
    'winding-road': ['Winding Road', function () { return diamond(null, '<path d="M96,154 C80,142 82,130 98,122 C116,112 120,100 104,90 C92,82 104,78 104,68" fill="none" stroke="' + C.black + '" stroke-width="12" ' + S + '/><polygon points="104,42 123,72 85,72" fill="' + C.black + '" stroke="' + C.black + '" stroke-width="2" stroke-linejoin="round"/>'); }],
    crossroad: ['Crossroad (Intersection) Ahead', function () { return diamond(null, '<path d="M100,40 L100,160 M40,100 L160,100" stroke="' + C.black + '" stroke-width="16"/>'); }],
    'side-road': ['Side Road Ahead', function () { return diamond(null, '<path d="M92,40 L92,160 M92,100 L156,100" stroke="' + C.black + '" stroke-width="16"/>'); }],
    't-intersection': ['T-Intersection Ahead', function () { return diamond(null, '<path d="M44,74 L156,74 M100,74 L100,156" stroke="' + C.black + '" stroke-width="16"/>'); }],
    'y-intersection': ['Y-Intersection Ahead', function () { return diamond(null, '<path d="M100,160 L100,108 L66,58 M100,108 L134,58" fill="none" stroke="' + C.black + '" stroke-width="16"/>'); }],
    roundabout: ['Roundabout Ahead', function () { return diamond(null, heads() + arrow('M100,62 A38,38 0 0 1 138,100', 11) + arrow('M138,100 A38,38 0 0 1 100,138', 11) + arrow('M100,138 A38,38 0 0 1 62,100', 11)); }],
    'signal-ahead': ['Traffic Signal Ahead', function () { return diamond(null, '<rect x="80" y="46" width="40" height="108" rx="8" fill="' + C.black + '"/><circle cx="100" cy="68" r="12" fill="' + C.red + '"/><circle cx="100" cy="100" r="12" fill="' + C.yellow + '"/><circle cx="100" cy="132" r="12" fill="' + C.green + '"/>'); }],
    'stop-ahead': ['Stop Ahead', function () { return diamond(null, heads() + arrow('M100,152 L100,112', 12) + '<g transform="translate(70 34) scale(.3)"><polygon points="62,0 138,0 200,62 200,138 138,200 62,200 0,138 0,62" fill="' + C.red + '"/></g>'); }],
    'yield-ahead': ['Yield Ahead', function () { return diamond(null, heads() + arrow('M100,156 L100,118', 12) + '<polygon points="64,44 136,44 100,106" fill="' + C.red + '"/><polygon points="80,54 120,54 100,90" fill="#fff"/>'); }],
    'slippery-when-wet': ['Slippery When Wet', function () { return diamond(null, '<rect x="80" y="56" width="40" height="52" rx="8" fill="' + C.black + '"/><path d="M84,120 C70,132 96,138 80,154 M116,120 C130,132 104,138 120,154" fill="none" stroke="' + C.black + '" stroke-width="7" ' + S + '/>'); }],
    'deer-crossing': ['Deer Crossing', function () { return diamond(null, deer()); }],
    'pedestrian-crossing': ['Pedestrian Crossing', function () { return diamond(null, person(100, 104, 1.15)); }],
    'bicycle-crossing': ['Bicycle Crossing', function () { return diamond(null, bike(100, 110, .9)); }],
    'truck-crossing': ['Truck Crossing', function () { return diamond(null, truck()); }],
    'farm-machinery': ['Farm Machinery', function () { return diamond(null, tractor()); }],
    hill: ['Hill (Steep Downgrade)', function () { return diamond(null, '<polygon points="46,100 144,138 56,138" fill="' + C.black + '"/><g transform="translate(92 116) rotate(21)" fill="' + C.black + '"><rect x="-26" y="-30" width="34" height="22" rx="2"/><path d="M10,-24 L20,-24 L28,-15 L28,-8 L10,-8 Z"/><circle cx="-16" cy="-6" r="5.5"/><circle cx="0" cy="-6" r="5.5"/><circle cx="20" cy="-6" r="5.5"/></g>'); }],
    'narrow-bridge': ['Narrow Bridge', function () { return diamond(null, '<path d="M66,50 L80,70 L80,130 L66,150 M134,50 L120,70 L120,130 L134,150" fill="none" stroke="' + C.black + '" stroke-width="10" ' + S + '/>'); }],
    'low-clearance': ['Low Clearance', function () { return diamond(null, heads() + txt('12′6″', 100, 112, 34, C.black) + '<path d="M100,78 L100,56" stroke="' + C.black + '" stroke-width="6" marker-end="url(#ah)"/><path d="M100,122 L100,144" stroke="' + C.black + '" stroke-width="6" marker-end="url(#ah)"/>'); }],
    'school-crossing': ['School Crossing', function () { return pentagon(C.yellow, person(80, 108, .9) + person(120, 112, .78) + '<path d="M26,158 L174,158 M26,172 L174,172" stroke="' + C.black + '" stroke-width="5"/>'); }],
    'school-zone': ['School Zone (School Ahead)', function () { return pentagon(C.yellow, person(80, 116, .9) + person(120, 120, .78)); }],
    'railroad-advance': ['Railroad Crossing Ahead', function () { return circle(C.yellow, '<path d="M44,44 L156,156 M156,44 L44,156" stroke="' + C.black + '" stroke-width="12"/>' + txt('R', 62, 116, 46, C.black) + txt('R', 138, 116, 46, C.black)); }],
    crossbuck: ['Railroad Crossbuck', function () { return crossbuckSvg(); }],
    'no-passing-zone': ['No Passing Zone', function () { return pennant(txt('NO', 58, 90, 20, C.black, 900) + txt('PASSING', 64, 109, 15, C.black, 900) + txt('ZONE', 56, 127, 16, C.black, 900)); }],
    'slow-moving-vehicle': ['Slow-Moving Vehicle', function () { return slowMoving(); }],
    'road-work-ahead': ['Road Work Ahead', function () { return diamond(C.orange, txt('ROAD', 100, 78, 28, C.black) + txt('WORK', 100, 112, 28, C.black) + txt('AHEAD', 100, 146, 24, C.black)); }],
    'flagger-ahead': ['Flagger Ahead', function () { return diamond(C.orange, flagger()); }],
    'workers-ahead': ['Workers Ahead', function () { return diamond(C.orange, worker()); }],
    detour: ['Detour', function () { return svg('<rect x="6" y="58" width="188" height="84" rx="8" fill="' + C.black + '"/><polygon points="16,72 146,72 146,64 186,100 146,136 146,128 16,128" fill="' + C.orange + '"/>' + txt('DETOUR', 84, 112, 32, C.black)); }],
    'hospital': ['Hospital', function () { return rect(140, 140, C.blue, '<rect x="60" y="60" width="80" height="80" fill="#fff"/><path d="M80,72 L80,128 M120,72 L120,128 M80,100 L120,100" stroke="' + C.blue + '" stroke-width="12"/>', '#fff'); }],
    'gas': ['Gas Station', function () { return rect(140, 140, C.blue, '<rect x="60" y="60" width="80" height="80" fill="#fff"/><rect x="78" y="72" width="34" height="56" rx="4" fill="' + C.blue + '"/><rect x="84" y="78" width="22" height="14" fill="#fff"/><path d="M112,86 L124,96 L124,118" fill="none" stroke="' + C.blue + '" stroke-width="5"/>', '#fff'); }],
    'us-route': ['U.S. Route Marker', function () { return shieldUS('66'); }],
    interstate: ['Interstate Route Marker', function () { return shieldI('55'); }],
    'guide-exit': ['Guide Sign (Exit)', function () { return rect(186, 110, C.green, txt('Springfield', 100, 92, 26, '#fff', 600) + txt('EXIT 1 MILE', 100, 130, 20, '#fff'), '#fff'); }],
    'signal-red': ['Red Light', function () { return signal('red'); }],
    'signal-yellow': ['Yellow Light', function () { return signal('yellow'); }],
    'signal-green': ['Green Light', function () { return signal('green'); }],
    'signal-green-arrow': ['Green Arrow', function () { return signal('green-arrow'); }],
    'signal-red-arrow': ['Red Arrow', function () { return signal('red-arrow'); }],
    'signal-flashing-red': ['Flashing Red Light', function () { return signal('red-flash'); }],
    'signal-flashing-yellow': ['Flashing Yellow Light', function () { return signal('yellow-flash'); }]
  };
  // ---- more signs from the handbook (2026-12-08) ----
  var E = {
    'shape-octagon': ['Eight-sided shape (octagon)', function () { return octagon(''); }],
    'shape-triangle': ['Three-sided downward triangle', function () { return triangleDown(''); }],
    'shape-circle': ['Round shape', function () { return circle(C.yellow); }],
    'shape-diamond': ['Diamond shape', function () { return diamond(C.orange); }],
    'shape-pentagon': ['Five-sided shape (pentagon)', function () { return pentagon(C.yellow); }],
    'shape-pennant': ['Pennant (sideways triangle)', function () { return pennant(); }],
    'shape-rectangle': ['Square or rectangle', function () { return rect(120, 170, C.white); }],
    'color-red': ['Red', function () { return swatch(C.red); }],
    'color-black-white': ['Black and white', function () { return svg('<rect x="10" y="45" width="180" height="110" rx="12" fill="' + C.black + '"/><rect x="14" y="49" width="172" height="102" rx="9" fill="#fff"/><polygon points="14,58 14,151 186,49 23,49" fill="' + C.black + '"/>'); }],
    'color-yellow': ['Yellow', function () { return swatch(C.yellow); }],
    'color-yellow-green': ['Yellow-green (fluorescent)', function () { return swatch(C.fyg); }],
    'color-orange': ['Orange', function () { return swatch(C.orange); }],
    'color-green': ['Green', function () { return swatch(C.green); }],
    'color-blue': ['Blue', function () { return swatch(C.blue); }],
    'color-brown': ['Brown', function () { return swatch(C.brown); }],
    'color-pink': ['Pink', function () { return swatch(C.pink); }],
    'all-way-stop': ['All-Way Stop', function () { return withPlaque(octagon(txt('STOP', 100, 120, 54, '#fff')), .74, '<rect x="48" y="154" width="104" height="42" rx="6" fill="' + C.red + '" stroke="#fff" stroke-width="3"/>' + txt('ALL-WAY', 100, 184, 24, '#fff')); }],
    'speed-zone-ahead': ['Speed Zone Ahead', function () { return diamond(null, heads() + arrow('M100,92 L100,64', 13) + plaque(72, 96, 56, 60, '#fff', txt('SPEED', 100, 112, 11, C.black) + txt('LIMIT', 100, 123, 11, C.black) + txt('45', 100, 150, 28, C.black))); }],
    'no-bicycles': ['No Bicycles (example of a NO sign)', function () { return wrect(150, 150, bike(100, 110, .85) + slash()); }],
    'one-way-vertical': ['One Way (vertical)', function () { return wrect(120, 166, txt('ONE', 100, 70, 40, C.black) + txt('WAY', 100, 116, 40, C.black) + '<polygon points="58,140 112,140 112,128 142,146 112,164 112,152 58,152" fill="' + C.black + '"/>'); }],
    'one-way-horizontal': ['One Way (horizontal)', function () { return svg('<rect x="6" y="62" width="188" height="76" rx="8" fill="' + C.black + '"/><polygon points="18,84 136,84 136,72 184,100 136,128 136,116 18,116" fill="#fff"/>' + txt('ONE WAY', 80, 108, 22, C.black)); }],
    'two-way-left-turn-only': ['Two-Way Left Turn Lane (ONLY)', function () { return wrect(130, 166, heads() + arrow('M104,136 C104,112 96,102 72,94', 12) + arrow('M96,30 C96,52 104,62 128,70', 12) + txt('ONLY', 100, 172, 26, C.black)); }],
    'center-lane-only': ['Two-Way Left Turn Lane (CENTER LANE ONLY)', function () { return wrect(130, 166, heads() + txt('CENTER', 100, 44, 22, C.black) + txt('LANE', 100, 68, 22, C.black) + '<line x1="46" y1="78" x2="154" y2="78" stroke="' + C.black + '" stroke-width="4"/>' + arrow('M96,152 C96,132 90,124 70,118', 9) + arrow('M104,90 C104,108 110,116 130,122', 9) + txt('ONLY', 100, 176, 20, C.black)); }],
    'divided-highway-crossing': ['Approaching a Divided Highway', function () { return wrect(176, 116, heads() + txt('DIVIDED', 100, 72, 22, C.black, 400) + arrow('M146,96 L66,96', 7) + arrow('M54,114 L134,114', 7) + '<path d="M93,86 L93,124 M107,86 L107,124" stroke="' + C.black + '" stroke-width="6"/>' + txt('HIGHWAY', 100, 148, 22, C.black, 400)); }],
    'slower-traffic-keep-right': ['Slower Traffic Keep Right', function () { return wrect(130, 172, txt('SLOWER', 100, 52, 28, C.black) + txt('TRAFFIC', 100, 90, 28, C.black) + txt('KEEP', 100, 128, 28, C.black) + txt('RIGHT', 100, 166, 28, C.black)); }],
    'stop-here-on-red': ['Stop Here on Red', function () { return wrect(130, 172, heads() + txt('STOP', 100, 54, 34, C.black) + txt('HERE', 112, 80, 18, C.black) + arrow('M142,88 C124,96 100,98 70,112', 8) + txt('ON', 118, 132, 18, C.black) + txt('RED', 110, 170, 34, C.black)); }],
    'pass-with-care': ['Pass With Care', function () { return wrect(120, 166, txt('PASS', 100, 70, 34, C.black) + txt('WITH', 100, 112, 34, C.black) + txt('CARE', 100, 154, 34, C.black)); }],
    'road-closed': ['Road Closed', function () { return wrect(180, 100, txt('ROAD', 100, 94, 36, C.black) + txt('CLOSED', 100, 134, 36, C.black)); }],
    'bike-lane': ['Bike Lane', function () { return svg('<rect x="35" y="17" width="130" height="166" rx="9" fill="' + C.black + '"/><rect x="39" y="21" width="122" height="158" rx="6" fill="#fff"/><rect x="43" y="25" width="114" height="104" rx="4" fill="' + C.black + '"/>' + bike(100, 82, .95, '#fff') + txt('BIKE LANE', 100, 162, 20, C.black)); }],
    'pedestrian-crossing-yg': ['Pedestrian Crosswalk (yellow-green)', function () { return withPlaque(diamond(C.fyg, person(100, 104, 1.15)), .76, heads() + plaque(62, 156, 76, 40, C.fyg, arrow('M116,166 L90,184', 7))); }],
    'disabled-crossing': ['Persons with Disabilities Crossing', function () { return diamond(null, '<g transform="translate(4 4)">' + wheelchair(C.black) + '</g>'); }],
    'snowmobile-crossing': ['Snowmobile Crossing', function () { return diamond(null, '<g fill="' + C.black + '"><path d="M54,120 L68,104 L110,100 L124,90 L142,96 L146,112 L132,122 Z"/><path d="M122,92 L132,74 L138,76 L132,94 Z"/><circle cx="100" cy="62" r="9"/><rect x="60" y="122" width="60" height="11" rx="5"/></g><path d="M100,72 L94,98 L114,100 M100,80 L126,88 M116,136 L148,136 C154,136 156,130 154,126" fill="none" stroke="' + C.black + '" stroke-width="7" ' + S + '/>'); }],
    'school-ahead': ['School Ahead (yellow-green)', function () { return withPlaque(pentagon(C.fyg, kids()), .76, plaque(58, 158, 84, 38, C.fyg, txt('AHEAD', 100, 184, 20, C.black))); }],
    'school-crossing-arrow': ['School Crossing (yellow-green, arrow)', function () { return withPlaque(pentagon(C.fyg, kids()), .76, heads() + plaque(62, 158, 76, 38, C.fyg, arrow('M114,168 L90,184', 7))); }],
    'school-speed-limit-children': ['School Speed Limit 20 (When Children Are Present)', function () { return rect(120, 188, C.white, '<rect x="45" y="11" width="110" height="34" rx="6" fill="' + C.yellow + '"/><rect x="45" y="30" width="110" height="15" fill="' + C.yellow + '"/><line x1="45" y1="45" x2="155" y2="45" stroke="' + C.black + '" stroke-width="3"/>' + txt('SCHOOL', 100, 38, 26, C.black) + txt('SPEED', 100, 68, 24, C.black) + txt('LIMIT', 100, 92, 24, C.black) + txt('20', 100, 142, 56, C.black) + txt('ON SCHOOL DAYS', 100, 160, 11, C.black) + txt('WHEN CHILDREN', 100, 173, 11, C.black) + txt('ARE PRESENT', 100, 186, 11, C.black)); }],
    'school-speed-limit-flashing': ['School Speed Limit 20 (When Flashing)', function () { return rect(120, 188, C.white, '<rect x="45" y="11" width="110" height="34" rx="6" fill="' + C.yellow + '"/><rect x="45" y="30" width="110" height="15" fill="' + C.yellow + '"/><line x1="45" y1="45" x2="155" y2="45" stroke="' + C.black + '" stroke-width="3"/>' + txt('SCHOOL', 100, 38, 26, C.black) + txt('SPEED', 100, 68, 24, C.black) + txt('LIMIT', 100, 92, 24, C.black) + txt('20', 100, 142, 56, C.black) + txt('WHEN', 100, 166, 16, C.black) + txt('FLASHING', 100, 184, 16, C.black)); }],
    'right-and-left-turns': ['Right and Left Turns Coming', function () { return diamond(null, heads() + arrow('M84,152 L84,106 L114,106 L114,64', 13)); }],
    'reverse-curve': ['Road Curves to the Right and Left', function () { return diamond(null, heads() + arrow('M82,154 L82,130 C82,104 116,104 116,78 L116,64', 13)); }],
    'advisory-speed': ['Maximum Safe Speed on Curve or Turn', function () { return rect(140, 140, C.yellow, txt('40', 100, 114, 74, C.black) + txt('M.P.H.', 100, 154, 26, C.black)); }],
    'exit-ramp-speed': ['Exit Ramp', function () { return rect(120, 170, C.yellow, txt('RAMP', 100, 50, 28, C.black) + '<line x1="40" y1="60" x2="160" y2="60" stroke="' + C.black + '" stroke-width="3"/>' + txt('30', 100, 136, 76, C.black) + txt('M.P.H.', 100, 172, 22, C.black)); }],
    'road-narrows': ['Road Narrows', function () { return diamond(null, txt('ROAD', 100, 96, 26, C.black) + txt('NARROWS', 100, 124, 24, C.black)); }],
    chevron: ['Change in Direction', function () { return rect(110, 150, C.yellow, '<polygon points="130,38 88,100 130,162 98,162 56,100 98,38" fill="' + C.black + '"/>'); }],
    'road-construction-ahead': ['Road Construction 1500 FT.', function () { return diamond(C.orange, txt('ROAD', 100, 84, 22, C.black) + txt('CONSTRUCTION', 100, 108, 17, C.black) + txt('1500 FT.', 100, 134, 20, C.black)); }],
    'one-lane-road-ahead': ['One Lane Road 1000 FT.', function () { return diamond(C.orange, txt('ONE LANE', 100, 88, 24, C.black) + txt('ROAD', 100, 114, 24, C.black) + txt('1000 FT.', 100, 140, 20, C.black)); }],
    'work-zone-speed-limit': ['Work Zone Speed Limit (Photo Enforced)', function () { return svg(plaque(52, 4, 96, 146, '#fff', '<rect x="56" y="8" width="88" height="32" fill="' + C.orange + '"/><rect x="56" y="114" width="88" height="32" fill="' + C.orange + '"/>' + txt('WORK', 100, 22, 13, C.black) + txt('ZONE', 100, 36, 13, C.black) + txt('SPEED', 100, 58, 14, C.black) + txt('LIMIT', 100, 76, 14, C.black) + txt('45', 100, 110, 36, C.black) + txt('PHOTO', 100, 128, 12, C.black) + txt('ENFORCED', 100, 142, 12, C.black)) + plaque(52, 154, 96, 42, '#fff', txt('$XXX FINE', 100, 174, 14, C.black) + txt('MINIMUM', 100, 190, 14, C.black))); }],
    cone: ['Cone', function () { return svg('<rect x="50" y="166" width="100" height="16" rx="3" fill="#d96a00"/><path d="M90,26 L110,26 L142,168 L58,168 Z" fill="' + C.orange + '"/><path d="M83,74 L117,74 L122,98 L78,98 Z" fill="#fff"/>'); }],
    drum: ['Drum', function () { return svg(lamp(100, 22) + '<rect x="56" y="44" width="88" height="144" rx="12" fill="' + C.orange + '"/><rect x="56" y="70" width="88" height="22" fill="#fff"/><rect x="56" y="116" width="88" height="22" fill="#fff"/><rect x="50" y="180" width="100" height="10" rx="4" fill="#333"/>'); }],
    'barricade-arrow': ['Barricade with Arrow', function () { return svg(lamp(100, 26) + '<path d="M62,124 L52,184 M138,124 L148,184" stroke="#555" stroke-width="5"/>' + '<rect x="48" y="50" width="104" height="44" rx="3" fill="' + C.orange + '"/><polygon points="58,72 84,56 84,66 140,66 140,78 84,78 84,88" fill="' + C.black + '"/>' + stripes(48, 100, 104, 22)); }],
    barricade: ['Barricade', function () { return svg(lamp(56, 30) + '<path d="M50,52 L50,190 M150,52 L150,190" stroke="#555" stroke-width="6"/>' + stripes(30, 58, 140, 22) + stripes(30, 100, 140, 22) + stripes(30, 142, 140, 22)); }],
    'vertical-panel': ['Vertical Panel', function () { return svg(lamp(100, 22) + '<rect x="97" y="150" width="6" height="36" fill="#555"/><rect x="80" y="184" width="40" height="8" fill="#333"/>' + stripes(78, 44, 44, 108)); }],
    'arrow-board-caution': ['Arrow Board: Caution', function () { return svg('<rect x="16" y="50" width="168" height="100" rx="8" fill="' + C.black + '"/><circle cx="40" cy="72" r="12" fill="#ffd400" class="flash"/><circle cx="160" cy="72" r="12" fill="#ffd400" class="flash"/><circle cx="40" cy="128" r="12" fill="#ffd400" class="flash"/><circle cx="160" cy="128" r="12" fill="#ffd400" class="flash"/>'); }],
    'arrow-board-merge-right': ['Arrow Board: Move/Merge Right', function () { var s = '<rect x="16" y="50" width="168" height="100" rx="8" fill="' + C.black + '"/><g fill="#ffd400" class="flash">', i, pts = [[124, 74], [138, 87], [152, 100], [138, 113], [124, 126]];
      for (i = 34; i <= 140; i += 15) s += '<circle cx="' + i + '" cy="100" r="6"/>';
      pts.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>'; });
      return svg(s + '</g>'); }],
    'interstate-57': ['Interstate Route Marker', function () { return shieldI2('57', 'ILLINOIS'); }],
    'illinois-route-47': ['Illinois Route Marker with Direction', function () { return svg(plaque(58, 4, 84, 36, '#fff', txt('NORTH', 100, 30, 22, C.black)) + ilBox(44, 98) + txt('ILLINOIS', 100, 64, 14, C.black) + txt('47', 100, 130, 62, C.black) + plaque(58, 148, 84, 42, '#fff', heads() + arrow('M70,169 L118,169', 6))); }],
    'us-route-54': ['U.S. Route Marker', function () { return usSquare('54'); }],
    'junction-illinois-47': ['Junction Illinois 47', function () { return svg(plaque(58, 6, 84, 50, '#fff', txt('JCT', 100, 45, 36, C.black)) + ilBox(62, 132) + txt('ILLINOIS', 100, 86, 16, C.black) + txt('47', 100, 176, 76, C.black)); }],
    'to-us-40': ['To U.S. 40', function () { return svg(plaque(58, 4, 84, 38, '#fff', txt('TO', 100, 33, 28, C.black)) + '<g transform="translate(48 46) scale(.52)">' + inner(usSquare('40')) + '</g>' + plaque(58, 154, 84, 42, '#fff', heads() + arrow('M100,190 L100,170', 6))); }],
    'exit-44': ['Exit 44', function () { return rect(186, 130, C.green, heads() + txt('EXIT', 100, 70, 26, '#fff') + txt('44', 76, 142, 60, '#fff') + arrow('M120,146 L158,104', 12, '#fff', 'awh'), '#fff'); }],
    'mile-marker': ['Mile Marker', function () { return rect(70, 186, C.green, txt('MILE', 100, 36, 16, '#fff') + txt('4', 100, 100, 54, '#fff') + txt('4', 100, 164, 54, '#fff'), '#fff'); }],
    'city-population': ['City Name and Population', function () { return rect(190, 100, C.green, txt('TAYLORVILLE', 100, 94, 26, '#fff') + txt('POP. 11,427', 100, 128, 24, '#fff'), '#fff'); }],
    'state-park': ['Park/Recreation Sign', function () { return rect(190, 100, C.brown, heads() + txt('STARVED ROCK', 86, 94, 20, '#fff', 600) + txt('STATE PARK', 86, 124, 20, '#fff', 600) + arrow('M158,104 L174,104', 5, '#fff', 'awh'), '#fff'); }],
    'rest-area': ['Rest Area', function () { return rect(180, 120, C.blue, heads() + txt('REST', 64, 92, 30, '#fff') + txt('AREA', 64, 132, 30, '#fff') + arrow('M120,138 L156,94', 12, '#fff', 'awh'), '#fff'); }],
    'hazmat-placard': ['Hazardous Materials Placard', function () { return svg('<rect x="34" y="34" width="132" height="132" rx="4" transform="rotate(45 100 100)" fill="' + C.red + '"/><rect x="42" y="42" width="116" height="116" rx="2" transform="rotate(45 100 100)" fill="none" stroke="#fff" stroke-width="3"/><path d="M100,30 C88,48 92,58 96,66 C88,62 84,54 86,48 C76,60 80,78 100,82 C120,78 124,60 112,46 C112,54 108,60 104,62 C110,52 108,40 100,30 Z" fill="#fff"/><rect x="82" y="86" width="36" height="4" fill="#fff"/>' + txt('FLAMMABLE', 100, 116, 20, '#fff') + txt('3', 100, 168, 30, '#fff')); }],
    'rr-flashing-lights': ['Railroad Flashing Light Signals', function () { return rrPost(false); }],
    'rr-gate': ['Railroad Crossing Gate', function () { return rrPost(true); }],
    'rr-ens': ['Emergency Notification System (ENS) Sign', function () { return rect(192, 140, C.blue, txt('REPORT PROBLEM', 100, 60, 20, '#fff', 400) + txt('OR EMERGENCY', 100, 84, 20, '#fff', 400) + txt('1-800-XXX-XXXX', 100, 108, 20, '#fff', 400) + txt('X-ING', 46, 134, 20, '#fff', 400) + '<rect x="78" y="116" width="104" height="24" fill="#fff"/>' + txt('836 597 H', 130, 135, 19, C.black, 400) + txt('XYZ RAILROAD', 100, 156, 11, '#fff', 400), '#fff'); }],
    'signal-steady': ['Traffic Signal (red, yellow, green)', function () { return signalAll(); }],
    'arrow-yellow': ['Yellow Arrow (steady)', function () { return signal('yellow-arrow'); }],
    'ped-dont-walk': ["Don't Walk (upraised hand)", function () { return housing(hand('#ff8a1c')); }],
    'ped-walk': ['Walk (walking person)', function () { return housing(person(100, 116, 1.4, '#fff')); }],
    'lane-red-x': ['Lane Signal: Red X', function () { return laneX(C.lred); }],
    'lane-yellow-x': ['Lane Signal: Yellow X', function () { return laneX(C.lyel); }],
    'lane-green-arrow': ['Lane Signal: Green Arrow', function () { return housing('<path d="M100,50 L100,116" stroke="' + C.lgrn + '" stroke-width="22"/><polygon points="64,110 136,110 100,154" fill="' + C.lgrn + '"/>'); }],
    'white-lane-lines': ['White Lane Lines', function () { return road(heads() + rline(100, '#fff', 0, 200, true) + warr('M40,64 L80,64') + warr('M120,136 L160,136')); }],
    'yellow-center-lines': ['Yellow Center Lines', function () { return road(heads() + rline(94, C.yellow) + rline(106, C.yellow, 0, 100) + rline(106, C.yellow, 108, 200, true) + warr('M160,62 L120,62') + warr('M40,138 L80,138')); }],
    'no-passing-line': ['Yellow No-Passing Line', function () { return road(heads() + rline(94, C.yellow, 0, 200, true) + rline(106, C.yellow) + warr('M160,62 L120,62') + warr('M40,138 L80,138') + '<rect x="120" y="124" width="44" height="26" rx="7" fill="#e8e8e8"/><rect x="146" y="128" width="10" height="18" rx="2" fill="#7a8a99"/>'); }],
    'solid-and-broken-yellow': ['Solid and Broken Yellow Lines', function () { return road(heads() + rline(94, C.yellow) + rline(106, C.yellow, 0, 200, true) + warr('M160,62 L120,62') + warr('M40,138 L80,138') + '<rect x="120" y="124" width="44" height="26" rx="7" fill="#e8e8e8"/><rect x="146" y="128" width="10" height="18" rx="2" fill="#7a8a99"/>'); }],
    'two-way-left-turn-lane-marking': ['Two-Way Left Turn Lane Markings', function () { return road(heads() + rline(68, C.yellow) + rline(76, C.yellow, 0, 200, true) + rline(124, C.yellow, 0, 200, true) + rline(132, C.yellow) + warr('M96,110 L62,110 L62,92', 6) + warr('M104,90 L138,90 L138,108', 6) + warr('M170,46 L140,46') + warr('M30,154 L60,154')); }],
    'stop-line': ['White Stop Line', function () { return road(heads() + rline(94, C.yellow, 0, 150) + rline(106, C.yellow, 0, 150) + '<rect x="140" y="108" width="12" height="62" fill="#fff"/>' + warr('M60,140 L110,140')); }],
    'crosswalk-lines': ['White Crosswalk Lines', function () { var s = '<rect x="80" y="30" width="6" height="140" fill="#fff"/><rect x="114" y="30" width="6" height="140" fill="#fff"/>', y;
      for (y = 36; y < 166; y += 18) s += '<line x1="86" y1="' + (y + 12) + '" x2="114" y2="' + y + '" stroke="#fff" stroke-width="4"/>';
      return road(rline(94, C.yellow, 0, 72) + rline(106, C.yellow, 0, 72) + rline(94, C.yellow, 128, 200) + rline(106, C.yellow, 128, 200) + s); }]
  };
  // the same sign under another id
  var A = { 'rr-advance': ['railroad-advance', 'Railroad Crossing Ahead'], 'disabled-parking': ['handicap-parking', 'Parking for Persons with Disabilities'], 'arrow-green': ['signal-green-arrow', 'Green Arrow'], 'arrow-red': ['signal-red-arrow', 'Red Arrow (steady)'],
    'turn-right': ['sharp-turn-right', 'Right Turn Ahead'], downgrade: ['hill', 'Downgrade'], 'divided-highway-begins': ['divided-highway', 'Divided Highway Begins'] };
  window.SIGNS = {};
  Object.keys(D).forEach(function (k) { window.SIGNS[k] = { name: D[k][0], svg: D[k][1] }; });
  Object.keys(E).forEach(function (k) { window.SIGNS[k] = { name: E[k][0], svg: E[k][1] }; });
  Object.keys(A).forEach(function (k) { window.SIGNS[k] = { name: A[k][1], svg: D[A[k][0]][1] }; });
  window.SIGN_SVG = function (id) { var s = window.SIGNS[id]; return s ? s.svg() : ''; };
})();
