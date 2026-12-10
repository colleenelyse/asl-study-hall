/* asl.cool/carcare: "Interior + engine bay detail" simulator, 2026-12-09.
   From data2.js unit 'detail', notes "Interior" and "Engine bay".
   Part 1, interior (cutaway side view): drag the trash to the trash can and the floor mats out of the car, then work top to bottom:
   dust the headliner and dash (microfiber towel), vacuum (seats, then carpet), Tornador to loosen stains, extractor to pull the dirty
   water out, interior cleaner + microfiber on hard surfaces, glass last. Vacuuming first is allowed on purpose: when the student then
   dusts the top, the dust falls onto the clean seats and carpet and they must vacuum again.
   Part 2, engine bay (top view): let it cool (temp gauge), drag plastic over the alternator, fuse box and air intake, degreaser,
   brushes, low-pressure rinse, dry, plastic off, dress plastic and rubber.
   Mistakes shown: tools before the trash is out, Tornador/extractor/cleaner/glass out of order, a hose inside the car (soaked), soaking
   the headliner (it sags), carpet before seats, touching a hot engine (ouch), spraying a hot engine (steam), an uncovered electrical part
   (ZAP / sparks / engine won't start, Try again), a pressure washer (water forced into connectors, check engine light), brushing before
   degreaser, rinsing before agitating, dressing on a wet engine or on the drive belt (squeal).
   Grime layers work like sim-detailcar.js (SVG masks erased by the tool, progress counted on sample points). Everything is drawn here. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'interior', unit: 'detail', icon: '🧹', title: 'Interior + engine bay detail', sub: 'Trash out, top to bottom, vacuum, shampoo. Then cool, cover, degrease, gentle rinse. Spray the fuse box? ⚡' });

(function () {
  var CSS = '.interior-tray{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin-top:10px}' +
    '.interior-tool{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:var(--ink);font:700 13px system-ui,sans-serif;line-height:1.15;text-align:center;cursor:pointer}' +
    '.interior-tool svg{width:54px;height:54px}' +
    '.interior-tool.on{border-color:#ffcf33;background:#3a3420;box-shadow:0 0 0 3px rgba(255,207,51,.35)}.interior-tool.act{border-color:#3ecf8e}' +
    '.interior-part{display:inline-block;padding:2px 10px;border-radius:999px;background:#2d69c4;color:#fff;font:800 13px system-ui,sans-serif;margin-right:4px;white-space:nowrap}' +
    '.sim .interior-lbl{font:800 40px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
    '.sim .interior-tag{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim.interior-scrub{cursor:crosshair}.sim .interior-drag{cursor:grab}' +
    '.sim .interior-zone{fill:rgba(255,225,77,.08);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;opacity:.55}' +
    '.sim .interior-sel{filter:drop-shadow(0 0 5px #ffcf33) drop-shadow(0 0 9px #ffcf33)}.sim.picking .interior-zone{opacity:1;fill:rgba(255,225,77,.2)}' +
    '.interior-scrubrow{margin-top:10px}.interior-scrubbtn{min-height:48px;padding:8px 18px;font-size:16px}' +
    '.sim.dragging .interior-zone{opacity:1;fill:rgba(255,225,77,.2)}';
  function addCss() { if (document.getElementById('interior-style')) return; var s = document.createElement('style'); s.id = 'interior-style'; s.textContent = CSS; document.head.appendChild(s); }
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pip(poly, x, y) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }
  function inAny(polys, x, y) { for (var i = 0; i < polys.length; i++) if (pip(polys[i], x, y)) return true; return false; }
  function ptsStr(poly) { return poly.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
  function bbox(poly) { var b = [1e9, 1e9, -1e9, -1e9]; poly.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }); return b; }
  function grid(polys, step) { var out = []; polys.forEach(function (poly) { var b = bbox(poly); for (var x = b[0] + step / 2; x < b[2]; x += step) for (var y = b[1] + step / 2; y < b[3]; y += step) if (pip(poly, x, y)) out.push({ x: x, y: y, r: step * 0.5 }); }); return out; }
  function scatter(polys, n) { var out = [], tries = 0; while (out.length < n && tries++ < n * 60) { var poly = polys[Math.floor(Math.random() * polys.length)], b = bbox(poly), x = rnd(b[0], b[2]), y = rnd(b[1], b[3]); if (pip(poly, x, y)) out.push({ x: x, y: y }); } return out; }
  function distSeg(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l)) : 0; return Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy); }
  function bez(c, t) { var u = 1 - t; return [u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]]; }
  function bezD(c) { return 'M ' + c[0].join(' ') + ' C ' + c[1].join(' ') + ' ' + c[2].join(' ') + ' ' + c[3].join(' '); }

  /* ---------- part 1: interior, cutaway side view, car facing right (viewBox 1600 x 900) ---------- */
  var SHELL = 'M 140 800 L 140 470 Q 150 420 200 400 L 330 160 Q 345 135 380 132 L 1120 128 Q 1160 130 1185 155 L 1450 440 Q 1530 455 1545 500 L 1550 800 Z';
  var H = [[340, 147], [1158, 144], [1212, 204], [324, 207]];                          /* headliner */
  var W1 = [[330, 214], [520, 214], [520, 330], [272, 330]], W2 = [[545, 214], [915, 214], [915, 330], [545, 330]], W3 = [[940, 214], [1218, 214], [1316, 330], [940, 330]];
  var D = [[1245, 440], [1395, 415], [1470, 455], [1500, 520], [1490, 582], [1300, 586], [1250, 545]];   /* dash */
  var FHR = [[950, 236], [1015, 232], [1022, 290], [958, 295]], FSB = [[935, 300], [1020, 292], [1062, 600], [980, 610]], FSC = [[985, 592], [1235, 580], [1245, 640], [992, 656]];
  var RHR = [[400, 240], [465, 238], [470, 292], [408, 296]], RSB = [[395, 302], [478, 296], [540, 612], [458, 620]], RSC = [[478, 602], [785, 592], [795, 650], [488, 662]];
  var SEATS = [RSB, RSC, FSB, FSC];
  var F = [[215, 668], [1515, 652], [1530, 775], [200, 785]];                           /* carpet */
  var STAINS = [[1110, 615, 34], [640, 628, 38], [560, 724, 40], [1180, 724, 36]];
  var SPOTS = [[1222, 432, 24], [1246, 512, 24], [1320, 446, 30], [1440, 482, 30], [690, 463, 34], [1095, 453, 34]];
  var MATS = { rear: { x: 885, y: 714, w: 82, slot: [95, 78] }, front: { x: 1380, y: 708, w: 106, slot: [240, 78] } };
  var TRASH = [
    { id: 'cup', x: 880, y: 700, mat: 'rear', d: '<g transform="rotate(-72)"><path d="M -20 -38 L 20 -38 L 14 28 L -14 28 Z" fill="#e03131" stroke="#8a1c1c" stroke-width="3"/><rect x="-23" y="-46" width="46" height="9" rx="3" fill="#f8f9fa" stroke="#868e96" stroke-width="2"/><path d="M 5 -46 L 14 -78" stroke="#ffd43b" stroke-width="6" stroke-linecap="round"/></g>' },
    { id: 'chips', x: 640, y: 582, d: '<path d="M -38 -24 L 38 -28 L 34 24 L -34 28 Z" fill="#f08c00" stroke="#a65a00" stroke-width="3"/><path d="M -38 -24 L 38 -28" stroke="#ffd8a8" stroke-width="5" stroke-dasharray="5 4"/><circle cx="0" cy="0" r="11" fill="#ffe066"/><circle cx="46" cy="22" r="4" fill="#ffd43b"/><circle cx="54" cy="16" r="3" fill="#ffd43b"/>' },
    { id: 'fries', x: 1395, y: 690, mat: 'front', d: '<path d="M -26 -10 L 26 -10 L 20 30 L -20 30 Z" fill="#e03131" stroke="#8a1c1c" stroke-width="3"/><path d="M -16 -10 L -20 -40 M -6 -10 L -6 -46 M 4 -10 L 8 -42 M 14 -10 L 20 -34" stroke="#ffd43b" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="10" r="8" fill="#ffd43b"/>' },
    { id: 'bottle', x: 1120, y: 570, d: '<g transform="rotate(-8)"><rect x="-42" y="-13" width="70" height="26" rx="10" fill="#a5d8ff" stroke="#1971c2" stroke-width="3" opacity=".9"/><rect x="26" y="-8" width="18" height="16" rx="3" fill="#1971c2"/><rect x="-20" y="-13" width="26" height="26" fill="#4dabf7"/></g>' },
    { id: 'receipt', x: 1335, y: 420, d: '<path d="M -26 -18 L 24 -22 L 28 16 L -22 20 Z" fill="#fff" stroke="#adb5bd" stroke-width="2"/><path d="M -16 -8 L 16 -10 M -15 0 L 18 -2 M -14 8 L 10 7" stroke="#868e96" stroke-width="2.5"/>' }
  ];

  /* ---------- part 2: engine bay, top view, front of the car at the bottom ---------- */
  var BLOCK = [[565, 245], [1055, 245], [1055, 635], [565, 635]], RES = [[222, 222], [328, 222], [328, 398], [222, 398]];
  var TUBEBOX = [[1040, 345], [1118, 345], [1118, 520], [1040, 520]], HOSEBOX = [[1015, 625], [1105, 625], [1105, 742], [1015, 742]];
  var COVER = [[612, 282], [1008, 282], [1008, 478], [612, 478]], AIRBOX = [[1132, 472], [1383, 472], [1383, 638], [1132, 638]];
  var FUSEBOX = [[1150, 222], [1340, 222], [1340, 408], [1150, 408]], ALTBOX = [[390, 470], [550, 470], [550, 622], [390, 622]];
  var GREASE = [BLOCK, RES, TUBEBOX, HOSEBOX];
  var HOSES = [[[1030, 620], [1050, 680], [1080, 700], [1090, 745]], [[700, 245], [700, 205], [760, 198], [790, 190]], [[780, 245], [780, 215], [830, 205], [860, 190]]];
  var TUBE = [[1060, 380], [1110, 380], [1120, 500], [1150, 520]];
  var PUL = [[470, 652, 30], [790, 690, 48]];
  function beltLines() {
    var a = PUL[0], b = PUL[1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.acos((a[2] - b[2]) / L), out = [];
    [al, -al].forEach(function (s) { out.push([[a[0] + a[2] * Math.cos(th + s), a[1] + a[2] * Math.sin(th + s)], [b[0] + b[2] * Math.cos(th + s), b[1] + b[2] * Math.sin(th + s)]]); });
    return out;
  }
  var BELT = beltLines();
  /* drop spots for the plastic: the right three, and the parts that don't need it */
  var SPOTS2 = [
    { id: 'alt', ok: true, x: 470, y: 545, r: 95, name: 'the alternator', box: [372, 452, 196, 186] },
    { id: 'fuse', ok: true, x: 1245, y: 315, r: 105, name: 'the fuse box', box: [1134, 206, 222, 218] },
    { id: 'air', ok: true, x: 1258, y: 585, r: 115, name: 'the air intake', box: [1114, 456, 286, 282] },
    { id: 'engine', x: 810, y: 440, r: 150, why: 'The engine block and its cover are what you are cleaning. They are metal and hard plastic, and water won’t hurt them.' },
    { id: 'coolant', x: 275, y: 310, r: 80, why: 'The coolant reservoir is a sealed tank with a cap. Water on the outside won’t hurt it, and it needs cleaning too.' },
    { id: 'brake', x: 435, y: 222, r: 50, why: 'The brake fluid reservoir is sealed by its cap. Just never open it while you clean.' },
    { id: 'radiator', x: 800, y: 776, r: 70, why: 'The radiator is built to have air and water pass through it. A gentle rinse won’t hurt it.' }
  ];
  var NEED = ['alt', 'fuse', 'air'];

  /* ---------- tray icons ---------- */
  var ICON = {
    vac: '<rect x="6" y="16" width="22" height="24" rx="5" fill="#e03131"/><rect x="8" y="11" width="18" height="7" rx="2" fill="#495057"/><path d="M27 22 Q42 18 40 34 L44 41" fill="none" stroke="#343a40" stroke-width="4" stroke-linecap="round"/><rect x="37" y="39" width="11" height="5" rx="1" fill="#343a40"/><circle cx="10" cy="43" r="3" fill="#212529"/><circle cx="24" cy="43" r="3" fill="#212529"/>',
    torn: '<path d="M4 20 L30 16 L32 25 L6 29 Z" fill="#1971c2"/><path d="M30 16 L42 15 L42 22 L32 23" fill="#adb5bd"/><path d="M12 27 L10 42 L19 42 L21 27" fill="#343a40"/><rect x="22" y="29" width="11" height="15" rx="3" fill="#a5d8ff" stroke="#1864ab" stroke-width="1.5"/><path d="M42 18 q5 -5 2 -10 M42 18 q6 1 4 8 M42 18 q6 -2 6 -4" stroke="#74c0fc" stroke-width="2" fill="none"/>',
    extr: '<rect x="4" y="16" width="26" height="25" rx="4" fill="#5c7cfa"/><rect x="7" y="20" width="20" height="8" rx="2" fill="#dbe4ff"/><path d="M30 24 Q41 20 40 34" stroke="#343a40" stroke-width="3.5" fill="none"/><path d="M33 34 L47 34 L46 41 L34 41 Z" fill="#495057"/><circle cx="9" cy="44" r="3" fill="#212529"/><circle cx="25" cy="44" r="3" fill="#212529"/>',
    towel: '<path d="M7 13 L40 11 L42 36 L9 38 Z" fill="#4dabf7"/><path d="M7 13 L40 11 L39 18 L9 20 Z" fill="#74c0fc"/><path d="M13 25 L36 23 M13 31 L37 29" stroke="#1c7ed6" stroke-width="2" stroke-dasharray="2 2"/>',
    icln: '<rect x="12" y="18" width="20" height="26" rx="4" fill="#f59f00" stroke="#a35f00" stroke-width="2"/><path d="M16 18 L16 10 L30 8 L34 14 L26 14 L26 18" fill="#eee" stroke="#555" stroke-width="2"/><text x="22" y="34" font-size="7" text-anchor="middle" font-weight="800" fill="#3d2600">INT</text><path d="M36 24 L46 18 L46 44 L36 40 Z" fill="#4dabf7"/>',
    glass: '<rect x="12" y="18" width="20" height="26" rx="4" fill="#4dabf7" stroke="#1864ab" stroke-width="2"/><path d="M16 18 L16 10 L30 8 L34 14 L26 14 L26 18" fill="#eee" stroke="#555" stroke-width="2"/><text x="22" y="34" font-size="6" text-anchor="middle" font-weight="800" fill="#fff">GLASS</text><path d="M36 24 L46 18 L46 44 L36 40 Z" fill="#74c0fc"/>',
    hose: '<path d="M6 40 Q6 24 20 24 L30 24" fill="none" stroke="#2f9e44" stroke-width="6" stroke-linecap="round"/><rect x="28" y="18" width="12" height="12" rx="3" fill="#ffcf33"/><path d="M40 20 l6 -4 M40 24 l7 0 M40 28 l6 4" stroke="#7cc6ff" stroke-width="2.5" stroke-linecap="round"/>',
    pwash: '<rect x="3" y="20" width="13" height="17" rx="3" fill="#f59f00"/><rect x="14" y="25" width="27" height="5" fill="#495057"/><path d="M41 27 L47 22 M41 27 L48 27 M41 27 L47 32" stroke="#74c0fc" stroke-width="2.5" stroke-linecap="round"/><path d="M8 37 L8 46" stroke="#343a40" stroke-width="4"/><text x="4" y="16" font-size="9" font-weight="900" fill="#e8590c">PSI</text>',
    degr: '<rect x="14" y="14" width="20" height="30" rx="4" fill="#2b8a3e"/><rect x="18" y="8" width="12" height="7" rx="2" fill="#dee2e6"/><text x="24" y="33" font-size="6" text-anchor="middle" font-weight="800" fill="#fff">DEGR</text><path d="M31 10 l9 -4 M31 10 l10 0 M31 10 l9 4" stroke="#b2f2bb" stroke-width="2" stroke-linecap="round"/>',
    brush: '<rect x="20" y="4" width="8" height="23" rx="3" fill="#8d5524"/><rect x="18" y="25" width="12" height="6" fill="#adb5bd"/><path d="M18 31 L15 45 M21 31 L20 46 M24 31 L24 47 M27 31 L28 46 M30 31 L33 45" stroke="#f1c40f" stroke-width="2.5"/>',
    dress: '<rect x="12" y="18" width="20" height="26" rx="4" fill="#7048e8" stroke="#3b1f9e" stroke-width="2"/><path d="M16 18 L16 10 L30 8 L34 14 L26 14 L26 18" fill="#eee" stroke="#555" stroke-width="2"/><text x="22" y="34" font-size="5.6" text-anchor="middle" font-weight="800" fill="#fff">DRESS</text><path d="M38 12 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#ffe066"/>',
    wait: '<path d="M13 6 H35 M13 42 H35" stroke="#495057" stroke-width="3" stroke-linecap="round"/><path d="M16 8 Q16 22 24 24 Q32 22 32 8 Z M16 40 Q16 26 24 24 Q32 26 32 40 Z" fill="#ffe8a3" stroke="#495057" stroke-width="2"/><path d="M19 38 Q24 31 29 38 Z" fill="#e0a800"/>'
  };
  var TOOLS1 = [
    { id: 'vac', name: 'Vacuum', r: 58 }, { id: 'torn', name: 'Tornador', r: 58 }, { id: 'extr', name: 'Extractor', r: 60 },
    { id: 'towel', name: 'Microfiber towel', r: 60 }, { id: 'icln', name: 'Interior cleaner + microfiber', r: 56 },
    { id: 'glass', name: 'Glass cleaner + microfiber', r: 60 }, { id: 'hose', name: 'Garden hose', r: 70 }
  ];
  var TOOLS2 = [
    { id: 'degr', name: 'Degreaser', r: 70 }, { id: 'brush', name: 'Detail brushes', r: 55 }, { id: 'hose', name: 'Garden hose, gentle spray', r: 72 },
    { id: 'pwash', name: 'Pressure washer', r: 52 }, { id: 'towel', name: 'Microfiber towel', r: 72 }, { id: 'dress', name: 'Plastic + rubber dressing', r: 58 }
  ];
  var LIQUID = { degr: 1, hose: 1, pwash: 1 };
  var FIRE = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';

  var SAY = {
    trash: 'Get the junk out first: drag every piece of trash to the trash can, and drag both floor mats out of the car.',
    top: 'Now clean the inside. Where do you start? Pick a tool and scrub.',
    vac: 'Vacuum the seats and the carpet.',
    revac: 'Dust fell on the clean seats and carpet. Vacuum them again.',
    torn: 'There are stains on the seats and carpet. Loosen them, deep in the fabric.',
    extract: 'The stains are loose, but the fabric is full of dirty cleaner. Get it out.',
    surf: 'Clean the hard surfaces: the dash, the steering wheel and the door armrests.',
    glass: 'Last step: clean the inside of the windows.',
    cool: 'You just drove this car in. Time to clean the engine bay. What do you do first?',
    cover: 'Protect the parts that water could hurt: drag plastic from the fender onto each one.',
    degrease: 'Now clean off the grease and grime.',
    agitate: 'The degreaser is on. Work it into the grime.',
    rinse: 'Rinse the engine bay.',
    dry: 'Dry the engine bay.',
    uncover: 'Take the plastic off: tap each cover.',
    dress: 'Last step: make the plastic and rubber parts look new, and protect them.'
  };
  var GOOD = {
    trash: 'Trash out, mats out. Now you can reach every spot, and you won’t vacuum around junk. (The mats get cleaned outside the car.)',
    top: 'Headliner and dash dusted. Dust falls down, so the top comes first.',
    vac: 'Vacuumed, seats first, then carpet. The loose dirt is gone, so nothing turns to mud when it gets wet.',
    revac: 'Vacuumed again. That’s why we go top to bottom: so you only vacuum once.',
    torn: 'The Tornador whipped cleaner deep into the fabric and broke the stains loose.',
    extract: 'The extractor shampooed the fabric and pulled the dirty water back out.',
    surf: 'Hard surfaces wiped with interior cleaner and microfiber. Safety: never put shiny dressing on the pedals, steering wheel, or shifter. It makes them slippery.',
    glass: 'Windows clean. Glass was last, so no dust or overspray landed on it.',
    cover: 'All three are covered: the alternator, the fuse box and the air intake.',
    degrease: 'Degreaser on. It starts breaking down the grease.',
    agitate: 'Agitated with brushes. The grime is loose now.',
    rinse: 'Rinsed with a gentle, low-pressure spray. No water got forced into anything.',
    dry: 'Dried with microfiber.',
    uncover: 'Plastic off.',
    dress: 'Plastic and rubber dressed. They look new, and the dressing protects them from drying out and fading.'
  };
  var R1 = 'Remove the trash and floor mats first. Work top to bottom: headliner and dash first. Vacuum the seats, then the carpet. Tornador to loosen stains, extractor to shampoo and pull the dirty water out. Interior cleaner and microfiber on hard surfaces (no shiny dressing on the pedals, steering wheel, or shifter). Glass last. Put the driver’s floor mat back on its hooks, and never stack two mats: a loose mat can jam the gas pedal.';
  var R2 = 'The engine must be cool, not hot. Cover the electrical parts (alternator, fuse box, air intake) with plastic. Spray degreaser, agitate with brushes, rinse with LOW pressure. Dry it, take the plastic off, then dress the plastic and rubber.';

  CC.sims.interior = function (box, ui) {
    addCss();
    var Fx = CC.simFx, mk = Fx.mk, sfx = Fx.sfx;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="intstep"></div><div class="simstats" id="intstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="intsvg" viewBox="0 0 1600 900" aria-label="Car detailing scene"></svg></div>' +
      '<div class="interior-scrubrow"><button type="button" class="btn primary interior-scrubbtn" id="intscrub" hidden>✋ Scrub it</button></div><div class="interior-tray" id="inttray"></div><div id="intfb" class="simfb"></div><div class="actions" id="intact"></div>';
    var svg = document.getElementById('intsvg'), stepEl = document.getElementById('intstep'), stats = document.getElementById('intstats'), tray = document.getElementById('inttray'), fb = document.getElementById('intfb'), act = document.getElementById('intact');
    var st, scrubBtn = document.getElementById('intscrub');

    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function bad(head, why, right, text) { st.mistakes++; st.mk[st.part - 1]++; showStats(); say('<b>✗ ' + head + '</b> ' + why + (right ? ' <div class="rightans">' + right + '</div>' : ''), text || (head + ' ' + why + ' ' + (right || '')), 'bad'); }
    function tryAgain(head, why, right, text, after) {
      bad(head, why, right, text);
      fb.innerHTML += '<div class="actions"><button class="btn primary" id="inttry">Try again</button></div>';
      showStep();
      document.getElementById('inttry').onclick = function () { ui.stopTalk(); st.fx.innerHTML = ''; st.busy = false; fb.innerHTML = ''; if (after) after(); showStep(); };
    }
    /* a gentle reminder that never wipes out a mistake's explanation: below a ✗ message it is added as its own line */
    function nudge(html, text) {
      var cur0 = fb.innerHTML.replace(/<div class="msg" data-nudge="1">[\s\S]*?<\/div><span data-nudge-say="1">[\s\S]*?<\/span>/, '');
      if (cur0.indexOf('msg bad') < 0) return say(html, text, '');
      fb.innerHTML = cur0 + '<div class="msg" data-nudge="1">' + html + '</div><span data-nudge-say="1">' + ui.sayBtn(text, 'Read') + '</span>';
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function lbl(x, y, s, keep) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'interior-lbl' }, st.fx); t.textContent = s;
      if (!RM) t.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: keep ? 1 : 0 }], { duration: 2400, fill: 'forwards' });
      if (!keep) setTimeout(function () { t.remove(); }, 2500);
      return t;
    }
    function fade(el, ms, delay) { if (RM) { setTimeout(function () { el.remove(); }, (delay || 0) + 200); return; } el.animate([{ opacity: el.getAttribute('opacity') || 1 }, { opacity: 0 }], { duration: ms, delay: delay || 0, fill: 'forwards' }); setTimeout(function () { el.remove(); }, ms + (delay || 0) + 50); }
    function tag(x, y, s, parent) { var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'interior-tag' }, parent || st.tags); t.textContent = s; return t; }

    /* ---------- grime layers (mask erased by the tool; add layers are painted in) ---------- */
    function layer(id, draw, opts) {
      opts = opts || {};
      var mid = 'interior-m-' + id + '-' + (++st.uid);
      var m = mk('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1600, height: 900 }, st.defs);
      var base = mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: opts.add ? '#000' : '#fff' }, m);
      var er = mk('g', {}, m);
      var g = mk('g', { mask: 'url(#' + mid + ')' }, st.grime);
      if (opts.hidden) g.setAttribute('opacity', 0);
      var inner = mk('g', {}, g);
      var L = { id: id, g: g, inner: inner, base: base, er: er, add: !!opts.add, clean: false, pts: [] };
      L.pts = draw(inner) || []; L.pts.forEach(function (p) { p.r = p.r || 10; p.done = false; });
      st.L[id] = L; return L;
    }
    function prog(L) { if (!L || !L.pts.length) return 1; var d = 0; L.pts.forEach(function (p) { if (p.done) d++; }); return d / L.pts.length; }
    function finish(L) {
      if (L.clean) return; L.clean = true;
      if (L.add) { L.base.setAttribute('fill', '#fff'); return; }
      if (!RM) L.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' });
      setTimeout(function () { L.g.setAttribute('opacity', 0); }, 460);
    }
    function reuse(L) { L.add = false; L.clean = false; L.pts.forEach(function (p) { p.done = false; }); }
    function film(g, poly, color, op) { return mk('polygon', { points: ptsStr(poly), fill: color, opacity: op }, g); }
    function specks(g, polys, n, colors, r0, r1) { scatter(polys, n).forEach(function (p, i) { mk('circle', { cx: p.x.toFixed(0), cy: p.y.toFixed(0), r: rnd(r0, r1).toFixed(1), fill: colors[i % colors.length] }, g); }); }
    function blob(g, x, y, r, fill, op) { mk('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.62, fill: fill, opacity: op }, g); for (var i = 0; i < 3; i++) mk('ellipse', { cx: x + rnd(-r * 0.7, r * 0.7), cy: y + rnd(-r * 0.4, r * 0.4), rx: r * rnd(0.3, 0.5), ry: r * rnd(0.2, 0.35), fill: fill, opacity: op }, g); }
    function ringPts(x, y, r) { var out = [{ x: x, y: y, r: r * 0.45 }]; for (var k = 0; k < 4; k++) { var a = k * Math.PI / 2 + 0.4; out.push({ x: x + Math.cos(a) * r * 0.55, y: y + Math.sin(a) * r * 0.35, r: r * 0.4 }); } return out; }

    /* ---------- steps ---------- */
    function steps1() { return [{ id: 'trash' }, { id: 'top', tool: 'towel', layers: ['head', 'dash'] }, { id: 'vac', tool: 'vac', layers: ['crumbs', 'dirt'] }, { id: 'torn', tool: 'torn', layers: ['stains'] }, { id: 'extract', tool: 'extr', layers: ['wet'] }, { id: 'surf', tool: 'icln', layers: ['grime'] }, { id: 'glass', tool: 'glass', layers: ['film'] }]; }
    function steps2() { return [{ id: 'cool' }, { id: 'cover' }, { id: 'degrease', tool: 'degr', layers: ['foam'] }, { id: 'agitate', tool: 'brush', layers: ['grease'] }, { id: 'rinse', tool: 'hose', layers: ['foam'] }, { id: 'dry', tool: 'towel', layers: ['water'] }, { id: 'uncover' }, { id: 'dress', tool: 'dress', layers: ['shine'] }]; }
    function S(id) { return st.steps.filter(function (s) { return s.id === id; })[0]; }
    function idx(id) { return st.steps.indexOf(S(id)); }
    function cur() { for (var i = 0; i < st.steps.length; i++) if (!st.steps[i].done) return st.steps[i]; return null; }
    function TN(t) { return (st.part === 1 ? TOOLS1 : TOOLS2).filter(function (x) { return x.id === t; })[0]; }

    function enter() {
      var s = cur(); if (!s) return st.part === 1 ? part1Done() : allDone();
      if (!s.entered) {
        s.entered = true;
        if (s.id === 'torn') st.L.wet.g.setAttribute('opacity', 1);
        if (s.id === 'agitate') st.foamEls.forEach(function (e) { e.setAttribute('fill', '#d8c9ae'); });
        if (s.id === 'rinse') reuse(st.L.foam);
        if (s.id === 'dry') makeWater();
      }
      showStep();
    }
    /* the YOUR TURN bar: one short thing to do now, plus the glow on what to touch (teacher rule: always obvious) */
    var PICK = {
      top: 'Where do you start inside? Pick a tool below the picture.',
      vac: 'Vacuum the seats and the carpet. Pick a tool below.',
      revac: 'Dust fell on the clean seats! Vacuum again. Pick a tool below.',
      torn: 'Loosen the stains deep in the fabric. Pick a tool below.',
      extract: 'Get the dirty cleaner out of the fabric. Pick a tool below.',
      surf: 'Clean the dash, steering wheel and armrests. Pick a tool below.',
      glass: 'Last step: clean the inside of the windows. Pick a tool below.',
      cool: 'You just drove in. What do you do first? Pick below the picture.',
      degrease: 'Clean off the grease and grime. Pick a tool below.',
      agitate: 'Work the degreaser into the grime. Pick a tool below.',
      rinse: 'Rinse the engine bay. Pick a tool below.',
      dry: 'Dry the engine bay. Pick a tool below.',
      dress: 'Last step: make the plastic and rubber look new. Pick a tool below.'
    };
    function nextOn(els) {
      els = (els || []).filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function trayBtns() { return [].filter.call(tray.querySelectorAll('.interior-tool'), function (b) { return !b.disabled; }); }
    function turn() {
      var s = cur(), t = st.tool, again = fb.querySelector('#inttry');
      if (again) return ['Read what happened, then tap Try again.', [again]];
      if (st.over) return st.part === 1 ? ['Read your results, then tap Next: the engine bay.', [document.getElementById('intnext')]] : ['Read your results, or tap Do it again.', [document.getElementById('intagain')]];
      if (!s) return ['', []];
      if (s.id === 'cool' && st.busy) return ['Wait for the engine to cool…', []];
      if (s.id === 'trash') return ['Drag or tap the trash to the can, and the mats out of the car.', st.items.filter(function (i) {
        return !i.done && (i.kind === 'trash' || !st.items.some(function (j) { return j.kind === 'trash' && j.mat === i.id && !j.done; }));
      }).map(function (i) { return i.el; })];
      if (s.id === 'cover' && !t) return ['Drag or tap a Plastic cover onto each part water could hurt.', st.items.filter(function (i) { return i.kind === 'cover' && !i.done; }).map(function (i) { return i.el; })];
      if (s.id === 'uncover' && !t) return ['Tap each plastic cover to take it off.', NEED.filter(function (k) { return st.wrapped[k]; }).map(function (k) { return st.wraps[k]; })];
      if (!t) return [PICK[s.id] || SAY[s.id], trayBtns()];
      return ['Drag the ' + TN(t).name + ' back and forth over ' + (st.part === 1 ? 'the car' : 'the engine bay') + ', or tap ' + scrubVerb(t) + ' it.', [st.tags, scrubBtn]];
    }
    function showStep() {
      var r = turn(), m = r[0] || (st.part === 1 ? 'The inside is clean!' : 'Done!');
      scrubBtn.hidden = !st.tool || st.busy || st.over || !!fb.querySelector('#inttry');
      if (!scrubBtn.hidden && !auto) scrubBtn.textContent = '✋ ' + scrubVerb(st.tool) + ' it';
      if (stepEl.getAttribute('data-m') !== st.part + m) {
        stepEl.setAttribute('data-m', st.part + m);
        stepEl.innerHTML = '<span class="interior-part">Part ' + st.part + ' of 2: ' + (st.part === 1 ? 'Interior' : 'Engine bay') + '</span> <b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m);
      }
      nextOn(r[1]); showStats();
    }
    function stepProg(s) {
      if (!s) return null;
      if (s.id === 'trash') return st.items.filter(function (i) { return i.done; }).length / st.items.length;
      if (s.id === 'cover') return NEED.filter(function (k) { return st.wrapped[k]; }).length / 3;
      if (s.id === 'uncover') return NEED.filter(function (k) { return !st.wrapped[k]; }).length / 3;
      if (!s.layers) return null;
      var t = 0, d = 0; s.layers.forEach(function (id) { var L = st.L[id]; if (!L) return; t += L.pts.length; L.pts.forEach(function (p) { if (p.done) d++; }); });
      return t ? d / t : 1;
    }
    function showStats() {
      var s = cur(), p = stepProg(s), h = '<span>Mistakes: ' + st.mistakes + '</span>';
      var lab = 'This step';
      if (s && st.part === 1 && s.id === 'top' && st.tool === 'vac' && !S('vac').done) { p = stepProg(S('vac')); lab = 'Vacuuming'; }
      if (p !== null && !st.over) h += '<span>' + lab + ': ' + Math.round(Math.min(1, s && s.layers ? p / 0.9 : p) * 100) + '%</span>';
      stats.innerHTML = h;
    }
    function checkStep() {
      var c = cur(), list = [c];
      if (st.part === 1 && c && c.id === 'top' && !S('vac').done) list.push(S('vac'));
      list.forEach(function (s) {
        if (!s || !s.layers || s.done) return;
        s.layers.forEach(function (id) { var L = st.L[id]; if (!L || L.clean) return; if (id === 'dirt' && !st.L.crumbs.clean) return; if (prog(L) >= 0.9) finish(L); });
        if (s.layers.every(function (id) { return st.L[id] && st.L[id].clean; })) stepDone(s);
      });
    }
    function stepDone(s) {
      var wasCur = cur() === s;
      s.done = true; st.stroke = null; setTool(null); sfx.clip();
      if (!wasCur) { say('<b>✓</b> ' + GOOD[s.id], GOOD[s.id], 'good'); return showStep(); }
      if (s.id === 'top' && st.vacEarly) return dustFalls();
      say('<b>✓</b> ' + GOOD[s.id], GOOD[s.id], 'good');
      enter();
    }

    /* ---------- tools ---------- */
    function setTool(t) {
      st.tool = t; st.off = 0;
      [].forEach.call(tray.querySelectorAll('.interior-tool'), function (b) { b.classList.toggle('on', b.dataset.t === t); });
      svg.classList.toggle('interior-scrub', !!t);
      st.cur.ring.setAttribute('r', t ? TN(t).r : 0);
      st.cur.icon.innerHTML = t ? ICON[t] : '';
      if (!t) st.cur.g.setAttribute('opacity', 0);
      if (st.steps) showStep();
    }
    function ready(t) {
      var where = st.part === 1 ? 'over the inside of the car' : 'over the engine bay';
      fb.innerHTML = '<div class="msg">' + ui.esc(TN(t).name) + ' ready. Drag back and forth ' + where + '.</div>';
    }
    function laterStep(t) { var c = cur(), ci = st.steps.indexOf(c); for (var i = ci; i < st.steps.length; i++) if (!st.steps[i].done && st.steps[i].tool === t) return st.steps[i]; return null; }
    function doneWith(t) { return st.steps.some(function (s) { return s.done && s.tool === t; }) && !laterStep(t); }
    function pick(t) {
      if (st.busy || st.over) return;
      Fx.audio(); ui.stopTalk();
      if (t === st.tool) return;
      if (st.part === 1) return pick1(t);
      return pick2(t);
    }
    function pick1(t) {
      var c = cur();
      if (!c) return;
      if (t === 'hose') { setTool(t); return ready(t); }
      if (c.id === 'trash') return bad('Trash and mats out first.', 'With trash and mats in the way, you can’t reach the carpet, and you end up cleaning around junk (or sucking up a receipt).', 'Drag every piece of trash to the trash can and both mats out of the car. Then pick a tool.');
      if (c.tool === t) { setTool(t); return ready(t); }
      if (c.id === 'top' && t === 'vac' && !S('vac').done) { setTool(t); return ready(t); }
      if (c.id === 'surf' && t === 'towel') return say('A dry towel just smears sticky spots around. Pick <b>Interior cleaner + microfiber</b>: spray the cleaner on the towel, then wipe.', 'A dry towel just smears sticky spots. Pick interior cleaner and microfiber: spray the cleaner on the towel, then wipe.', '');
      if (doneWith(t)) return say('You’re done with that tool. ' + ui.esc(SAY[c.id]), 'You’re done with that tool. ' + SAY[c.id], '');
      var e = early1(t, c.id);
      bad(e[0], e[1], 'Next: ' + SAY[c.id], e[0] + ' ' + e[1] + ' Next: ' + SAY[c.id]);
    }
    function early1(t, c) {
      var glassLast = ['Glass is last.', 'Do the windows at the very end, so dust and cleaner overspray from the other steps don’t land on clean glass.'];
      if (t === 'glass') return glassLast;
      if (c === 'top') {
        if (t === 'icln') return ['Dry-dust first.', 'Spraying cleaner on a dusty dash turns the dust into muddy streaks. Knock the dust off first. You wipe the surfaces with cleaner after you vacuum.'];
        return ['Top to bottom!', 'Dust falls down. Clean the high parts first. Then vacuum. Then deep-clean the seats and carpet.'];
      }
      if (c === 'vac' || c === 'revac') {
        if (t === 'icln') return ['Vacuum first.', 'Vacuuming stirs up dust that would land on surfaces you just wiped. Vacuum, then clean the surfaces.'];
        return ['Vacuum first.', 'Loose crumbs, sand and dirt turn into mud when they get wet, and they clog the machine.'];
      }
      if (c === 'torn') {
        if (t === 'extr') return ['Loosen it first.', 'The Tornador whips cleaner deep into the fabric and breaks the stains loose. Then the extractor pulls the dirty water out.'];
        return ['Not yet.', 'Finish the seats and carpet first. Then clean the hard surfaces.'];
      }
      if (c === 'extract') return ['Not yet.', 'The seats and carpet are still full of dirty cleaner. Pull it out first, or it dries into a stain ring.'];
      return ['Not yet.', ''];
    }
    function pick2(t) {
      var c = cur();
      if (!c) return;
      if (t === 'wait') {
        if (!st.hot) return say('The engine is already cool.', 'The engine is already cool.', '');
        return cool();
      }
      if (st.hot) {
        if (LIQUID[t]) { setTool(t); return ready(t); }
        return ouch(null, 'Using ' + TN(t).name.toLowerCase() + ' means touching the hot engine.');
      }
      if (t === 'pwash') { setTool(t); return ready(t); }
      if (c.id === 'cover') {
        if (LIQUID[t]) { setTool(t); return ready(t); }
        return bad('Cover first.', 'Put plastic over the parts water could hurt before any cleaning starts.', 'Next: ' + SAY.cover);
      }
      if (c.tool === t) { setTool(t); return ready(t); }
      if (t === 'hose' && c.id === 'degrease') return say('Not yet. In our class order, the degreaser goes on the cool, dry engine first. Then agitate, then rinse.', 'Not yet. Degreaser goes on first. Then agitate, then rinse.', '');
      if (t === 'dress' && c.id === 'uncover') return say('Take the plastic off first (tap each cover). Then dress the plastic and rubber.', 'Take the plastic off first. Then dress the plastic and rubber.', '');
      if (doneWith(t)) return say('You’re done with that tool. ' + ui.esc(SAY[c.id]), 'You’re done with that tool. ' + SAY[c.id], '');
      var e = early2(t, c.id);
      bad(e[0], e[1], 'Next: ' + SAY[c.id], e[0] + ' ' + e[1] + ' Next: ' + SAY[c.id]);
    }
    function early2(t, c) {
      if (t === 'brush') return ['Degreaser first.', 'The degreaser does the work: it breaks down the grease. A dry brush just smears it around.'];
      if (t === 'hose') return ['Agitate first.', 'Brush the degreaser into the grime so it lets go. If you rinse now, most of the grease stays stuck on.'];
      if (t === 'towel') return ['Rinse first.', 'The degreaser and the loose grime are still on the engine. Wiping now smears greasy cleaner everywhere.'];
      if (t === 'dress') return c === 'dry' ? ['Dry it first.', 'Dressing won’t stick to wet parts. It streaks and runs.'] : ['Not yet.', 'Dressing goes on last, on clean, dry parts. On grime it just seals the dirt in.'];
      return ['Not yet.', ''];
    }

    /* ---------- scrubbing ---------- */
    function activeLayers() {
      var c = cur(), t = st.tool, s = c;
      if (!c || !t) return [];
      if (st.part === 1 && t === 'vac' && c.id === 'top' && !S('vac').done) s = S('vac');
      if (s.tool !== t) return [];
      return s.layers.map(function (id) { return st.L[id]; }).filter(function (L) { return L && !L.clean; });
    }
    function mark(p) {
      var r = TN(st.tool).r, n = 0;
      st.stroke.paths.forEach(function (o) {
        if (o.L.id === 'dirt' && !st.L.crumbs.clean && prog(st.L.crumbs) < 0.85) return;
        o.L.pts.forEach(function (q) { if (!q.done && Math.hypot(q.x - p.x, q.y - p.y) < r + q.r * 0.6) { q.done = true; n++; } });
      });
      if (n && st.part === 1 && st.tool === 'vac' && cur().id === 'top') st.vacEarly = true;
      return n;
    }
    function strokeStart(p) {
      if (guardStart(p)) return;
      st.stroke = { last: p, paths: [], moved: 0 };
      activeLayers().forEach(function (L) {
        var el = mk('path', { d: 'M ' + p.x.toFixed(0) + ' ' + p.y.toFixed(0) + ' l .1 0', stroke: L.add ? '#fff' : '#000', 'stroke-width': TN(st.tool).r * 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' }, L.er);
        st.stroke.paths.push({ L: L, el: el, d: el.getAttribute('d') });
      });
      mark(p); checkStep(); showStats();
    }
    function strokeMove(p) {
      var s = st.stroke; if (!s || !st.tool) { st.stroke = null; return; }
      var seg = Math.hypot(p.x - s.last.x, p.y - s.last.y);
      if (seg < 7) return;
      if (guardMove(p, seg) || !st.stroke) return;
      fxTool(p);
      s.paths.forEach(function (o) { o.d += ' L ' + p.x.toFixed(0) + ' ' + p.y.toFixed(0); o.el.setAttribute('d', o.d); });
      s.last = p; mark(p); checkStep(); showStats();
    }
    /* checks at the first touch: dangerous ones stop the stroke */
    function guardStart(p) {
      var t = st.tool;
      if (st.part === 1) { if (t === 'hose') { hoseInside(p); return true; } return false; }
      if (st.hot) { if (LIQUID[t]) steam(p); else ouch(p); return true; }
      if (LIQUID[t] && uncovered().length && cur().id === 'cover') { zap(p); return true; }
      if (t === 'pwash') { pressure(p); return true; }
      return false;
    }
    function guardMove(p, seg) {
      var t = st.tool, c = cur();
      if (st.part === 1) {
        if ((t === 'torn' || t === 'extr') && pip(H, p.x, p.y) && !st.sagged) { sag(); return true; }
        if (t === 'vac' && pip(F, p.x, p.y) && !st.L.crumbs.clean && prog(st.L.crumbs) < 0.85 && !st.vacWarned && (c.id === 'vac' || c.id === 'top')) {
          st.vacWarned = true;
          bad('Seats first, then carpet.', 'Top to bottom works inside the car too: crumbs you vacuum off the seats fall onto the floor. Do the carpet last.', 'Vacuum both seats first, then the carpet.');
        }
        if (t === 'towel' && c.id === 'top') {
          if (!pip(H, p.x, p.y) && !pip(D, p.x, p.y)) { st.off += seg; if (st.off > 900 && !st.offHint) { st.offHint = true; say('Dust the high parts with the towel: the <b>headliner</b> (the cloth ceiling) and the <b>dash</b>.', 'Dust the high parts with the towel: the headliner, which is the cloth ceiling, and the dash.', ''); } }
          if (st.vacEarly && !RM && Math.random() < 0.6 && (pip(H, p.x, p.y) || pip(D, p.x, p.y))) dropDust(p);
        }
      } else {
        if (t === 'dress' && nearBelt(p) && !st.beltOnce) { st.beltOnce = true; squeal(p); }
      }
      return false;
    }
    function fxTool(p) {
      var t = st.tool;
      if (Math.random() < 0.18) Fx.noise(0.07, t === 'vac' || t === 'extr' ? 0.09 : 0.05, t === 'vac' || t === 'extr' ? 900 : 3000);
      if (RM || Math.random() > 0.55) return;
      var col = { vac: '#8c7350', torn: '#bfe3ff', extr: '#6b5a44', towel: '#d9e8f5', icln: '#ffe0a3', glass: '#cfeaff', degr: '#e9fbe9', brush: '#5a4128', hose: '#9fd6ff', dress: '#fff3bf' }[t] || '#fff';
      var inward = t === 'vac' || t === 'extr';
      for (var i = 0; i < 3; i++) {
        var a = rnd(0, Math.PI * 2), d = rnd(30, 70), x0 = inward ? p.x + Math.cos(a) * d : p.x, y0 = inward ? p.y + Math.sin(a) * d : p.y;
        var dot = mk('circle', { cx: x0, cy: y0, r: rnd(3, 6), fill: col, opacity: 0.9 }, st.fx);
        var dx = inward ? p.x - x0 : Math.cos(a) * d, dy = inward ? p.y - y0 : Math.sin(a) * d;
        dot.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 0 }], { duration: 450, fill: 'forwards' });
        setTimeout(function (el) { return function () { el.remove(); }; }(dot), 480);
      }
    }

    /* ---------- part 1 mistakes ---------- */
    function hoseInside(p) {
      setTool(null);
      var g = mk('g', {}, st.fx);
      for (var i = 0; i < 46; i++) { var x = rnd(420, 1400), y = rnd(420, 760), d = mk('ellipse', { cx: p.x, cy: p.y, rx: 5, ry: 8, fill: '#74c0fc', opacity: 0.9 }, g); if (!RM) d.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + (x - p.x) + 'px,' + (y - p.y) + 'px)' }], { duration: rnd(300, 700), fill: 'forwards' }); else { d.setAttribute('cx', x); d.setAttribute('cy', y); } }
      [RSC, FSC, F, RSB, FSB].forEach(function (poly) { var w = mk('polygon', { points: ptsStr(poly), fill: '#1c3a5e', opacity: 0 }, g); if (!RM) w.animate([{ opacity: 0 }, { opacity: 0.45 }], { duration: 700, delay: 300, fill: 'forwards' }); else w.setAttribute('opacity', 0.45); });
      Fx.noise(1.2, 0.2, 2500);
      lbl(800, 110, 'Soaked!');
      setTimeout(function () { fade(g, 900); }, 3200);
      bad('No hoses inside a car!', 'Water soaks into the seat foam and the padding under the carpet. It takes days to dry, it grows mold and stinks, and it can ruin the wiring under the seats and dash.',
        'Inside, use a tool that sprays a little cleaner and sucks the dirty water right back out (the extractor), after you vacuum.');
    }
    function sag() {
      st.sagged = true; st.stroke = null; setTool(null);
      var el = mk('path', { d: '', fill: '#e3dccd', stroke: '#a89c86', 'stroke-width': 3 }, st.sagG);
      function d(k) { return 'M 326 200 Q 767 ' + (200 + 170 * k).toFixed(0) + ' 1210 200 L 1210 212 Q 767 ' + (216 + 170 * k).toFixed(0) + ' 326 212 Z'; }
      var t0 = performance.now(), dur = RM ? 1 : 1400;
      (function f(now) { var k = Math.min(1, (now - t0) / dur); el.setAttribute('d', d(1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
      Fx.tone(160, 0.5, 0.15, 'triangle');
      lbl(767, 140, 'The headliner sags!');
      bad('Never soak the headliner!', 'The headliner fabric is glued to a foam board. Soaking it melts the glue, and the cloth sags down on your head. That is a pricey repair.',
        'Clean the headliner gently: a little cleaner on a microfiber towel, and blot. Keep the Tornador and extractor on the seats and carpet.');
    }
    function dropDust(p) {
      var dd = mk('circle', { cx: p.x + rnd(-30, 30), cy: p.y, r: rnd(3, 6), fill: '#a8946f', opacity: 0.9 }, st.fx), dy = rnd(640, 760) - p.y;
      dd.animate([{ transform: 'translate(0,0)', opacity: 0.9 }, { transform: 'translate(' + rnd(-40, 40) + 'px,' + dy + 'px)', opacity: 0.7 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' });
      setTimeout(function () { dd.remove(); }, 1150);
    }
    function dustFalls() {
      var L = layer('fall', function (g) { specks(g, [RSC, FSC, F, RSB, FSB], 260, ['#a8946f', '#8c7350', '#c2b08a'], 2, 5); return grid([RSC, FSC], 44).concat(grid([F], 54)); });
      if (!RM) L.inner.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
      if (S('vac').done) st.steps.splice(idx('vac') + 1, 0, { id: 'revac', tool: 'vac', layers: ['fall'] });
      else S('vac').layers.push('fall');
      lbl(800, 110, 'Dust on the clean floor!');
      bad('Dust fell on your clean seats and carpet!', 'You vacuumed before you dusted the headliner and dash. The dust you wiped off up high fell right down onto the parts you already cleaned.',
        'Work top to bottom: headliner and dash first, then seats, then carpet. Now vacuum again.');
      enter();
    }

    /* ---------- part 2 mistakes ---------- */
    function ouch(p, extra) {
      var first = !st.ouched; st.ouched = true;
      if (p) { var c = mk('circle', { cx: p.x, cy: p.y, r: 30, fill: '#ff4b12', opacity: 0.7 }, st.fx); if (!RM) c.animate([{ r: 30, opacity: 0.8 }, { r: 110, opacity: 0 }], { duration: 700, fill: 'forwards' }); setTimeout(function () { c.remove(); }, 750); }
      Fx.tone(320, 0.25, 0.2, 'square'); lbl(800, 300, 'Ouch! Hot!');
      var why = (extra ? extra + ' ' : '') + 'Right after driving, the engine, the radiator and its hoses can be over 200°F, and the exhaust parts are much hotter. That burns skin in a second.';
      var right = 'Let it cool first: tap “Let it cool” and watch the temperature gauge drop to C. It should be cool to the touch.';
      if (first) bad('Ouch! The engine is hot.', why, right);
      else say('<b>✗ Still hot!</b> ' + why + ' <div class="rightans">' + right + '</div>', 'Still hot! ' + why + ' ' + right, 'bad');
    }
    function steam(p) {
      st.stroke = null; setTool(null);
      for (var i = 0; i < 12; i++) { var c = mk('circle', { cx: p.x + rnd(-50, 50), cy: p.y + rnd(-20, 20), r: rnd(24, 50), fill: '#f1f3f5', opacity: 0 }, st.fx); if (!RM) c.animate([{ opacity: 0, transform: 'translate(0,0) scale(.5)' }, { opacity: 0.85, offset: 0.2 }, { opacity: 0, transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(-320, -180) + 'px) scale(2.2)' }], { duration: rnd(1600, 2400), delay: i * 50, fill: 'forwards' }); else c.setAttribute('opacity', 0.6); setTimeout(function (el) { return function () { el.remove(); }; }(c), 2600); }
      Fx.noise(1.4, 0.25, 3500); lbl(800, 160, 'Ssssss! Steam!');
      bad('Too hot!', 'Spraying a hot engine makes steam that can burn you. The cleaner dries and bakes on before you can rinse it, and cold water on hot metal can crack parts.',
        'Let the engine cool first: temperature gauge on C, cool to the touch.');
    }
    function uncovered() { return NEED.filter(function (k) { return !st.wrapped[k]; }); }
    function zap(p) {
      var list = uncovered(), WHY = {
        alt: 'Water in the <b>alternator</b> can short it out and ruin its bearings. No alternator = no charging, and the battery dies.',
        fuse: 'Water in the <b>fuse box</b> shorts the circuits: sparks, blown fuses, and lights or gauges that stop working.',
        air: 'Water in the <b>air intake</b> soaks the air filter and can get sucked into the engine. Water can’t be squeezed like air, so the engine can stall or be badly damaged.'
      }, TXT = { alt: 'Water in the alternator can short it out and ruin it.', fuse: 'Water in the fuse box shorts the circuits.', air: 'Water in the air intake can get sucked into the engine, and the engine can stall or be damaged.' };
      st.busy = true; st.stroke = null; setTool(null);
      var i = 0;
      (function next() {
        if (i >= list.length) {
          var names = list.map(function (k) { return SPOTS2.filter(function (s) { return s.id === k; })[0].name; });
          return tryAgain('You missed ' + names.join(' and ') + '!', list.map(function (k) { return WHY[k]; }).join(' '),
            'Before you spray anything, cover all three electrical parts with plastic: the alternator, the fuse box and the air intake.',
            'You missed ' + names.join(' and ') + '! ' + list.map(function (k) { return TXT[k]; }).join(' ') + ' Cover all three with plastic before you spray: the alternator, the fuse box and the air intake.');
        }
        var k = list[i++], sp = SPOTS2.filter(function (s) { return s.id === k; })[0];
        for (var j = 0; j < 14; j++) { var d = mk('circle', { cx: p.x, cy: p.y, r: rnd(4, 7), fill: '#74c0fc' }, st.fx); if (!RM) d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + (sp.x - p.x + rnd(-40, 40)) + 'px,' + (sp.y - p.y + rnd(-40, 40)) + 'px)', opacity: 0.4 }], { duration: 500, delay: j * 20, fill: 'forwards' }); }
        setTimeout(function () {
          if (k === 'air') {
            lbl(sp.x - 40, sp.y - 150, 'Water in the intake!', true); sfx.crank();
            setTimeout(function () { Fx.tone(90, 0.4, 0.3, 'sawtooth'); lbl(800, 120, 'Engine won’t start!', true); }, 1200);
            setTimeout(next, 2000);
          } else {
            Fx.explode(svg, st.fx, sp.x, sp.y, false); Fx.sparks(st.fx, sp.x, sp.y - 30, 18);
            setTimeout(next, 1300);
          }
        }, 550);
      })();
    }
    function pressure(p) {
      st.busy = true; st.stroke = null; setTool(null);
      Fx.noise(1.4, 0.3, 6000);
      [[1245, 315], [470, 545], [1258, 585], [700, 560]].forEach(function (q, i) {
        var l = mk('line', { x1: p.x, y1: p.y, x2: q[0], y2: q[1], stroke: '#a5d8ff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.95 }, st.fx);
        if (!RM) l.animate([{ strokeDasharray: '1 2000' }, { strokeDasharray: '2000 0' }], { duration: 350, delay: i * 80, fill: 'forwards' });
      });
      setTimeout(function () {
        Fx.sparks(st.fx, 1245, 300, 20); Fx.sparks(st.fx, 470, 530, 14);
        var ce = mk('g', {}, st.fx); mk('rect', { x: 640, y: 40, width: 320, height: 84, rx: 16, fill: '#1b1d21', stroke: '#ffa94d', 'stroke-width': 4 }, ce);
        var t = mk('text', { x: 800, y: 96, 'text-anchor': 'middle', fill: '#ffa94d', 'font-size': 34, 'font-weight': 900, 'font-family': 'system-ui, sans-serif' }, ce); t.textContent = 'CHECK ENGINE';
        if (!RM) ce.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900, iterations: 3, fill: 'forwards' });
        lbl(800, 210, 'Water forced into the connectors!', true);
        tryAgain('Too much pressure!', 'A pressure washer blasts water past the plastic and the rubber seals, into electrical connectors, sensors and the fuse box. That can short them out, turn on the check engine light, or leave the car dead. It can also bend the thin radiator fins.',
          'Rinse with a garden hose on a gentle, low-pressure spray.');
      }, 600);
    }
    function nearBelt(p) { if (BELT.some(function (l) { return distSeg(p, l[0], l[1]) < 22; })) return true; return PUL.some(function (c) { return Math.abs(Math.hypot(p.x - c[0], p.y - c[1]) - c[2]) < 18; }); }
    function squeal(p) {
      var g = mk('g', {}, st.fx);
      BELT.forEach(function (l) { mk('line', { x1: l[0][0], y1: l[0][1], x2: l[1][0], y2: l[1][1], stroke: '#fff3bf', 'stroke-width': 6, opacity: 0.8 }, g); });
      if (!RM) g.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 300, iterations: 5 });
      setTimeout(function () { fade(g, 600); }, 1600);
      Fx.tone(2300, 0.6, 0.06, 'sawtooth'); setTimeout(function () { Fx.tone(2500, 0.5, 0.05, 'sawtooth'); }, 250);
      lbl(630, 790, 'Squeal!');
      bad('Not on the belt!', 'Dressing is slippery. On a drive belt it makes the belt slip and squeal, and a slipping belt can’t turn the alternator or water pump right.',
        'Keep dressing on the plastic covers and the rubber hoses. Never on belts or pulleys.');
    }
    function cool() {
      st.busy = true; setTool(null); showStep();
      say('<b>Waiting for the engine to cool…</b> Watch the temperature gauge. (In real life this can take 30 minutes or more.)', 'Waiting for the engine to cool. Watch the temperature gauge. In real life this can take 30 minutes or more.', '');
      var t0 = performance.now(), dur = RM ? 1200 : 4200;
      (function f(now) {
        var k = Math.min(1, (now - t0) / dur), v = 0.93 - 0.88 * k;
        setNeedle(v); st.heat.setAttribute('opacity', (1 - k).toFixed(2));
        if (k < 1) return requestAnimationFrame(f);
        st.hot = false; st.busy = false; S('cool').done = true; st.heat.remove();
        st.gText.textContent = 'COOL'; st.gText.setAttribute('fill', '#74c0fc');
        tray.querySelector('[data-t="wait"]').disabled = true;
        say('<b>✓ Cool to the touch.</b> Now it’s safe to work: no burns, no steam, and no cold water cracking hot metal.', 'Cool to the touch. Now it is safe to work.', 'good');
        enter();
      })(t0);
    }
    function setNeedle(v) { var a = Math.PI - v * Math.PI; st.needle.setAttribute('x2', (100 + 54 * Math.cos(a)).toFixed(1)); st.needle.setAttribute('y2', (214 - 54 * Math.sin(a)).toFixed(1)); }

    /* ---------- dragging (trash, mats, plastic covers) ---------- */
    function startDrag(el, p, ev) {
      var it = st.items.filter(function (i) { return i.el === el; })[0];
      if (!it || it.done) return;
      if (st.part === 2) {
        if (st.hot) return say('Wait for the engine to cool before you work in the engine bay. Tap “Let it cool”.', 'Wait for the engine to cool before you work in the engine bay.', '');
        if (cur().id !== 'cover') return;
      }
      if (it.kind === 'mat') {
        var on = st.items.filter(function (i) { return i.kind === 'trash' && i.mat === it.id && !i.done; });
        if (on.length) return say('Pick up the trash on this mat first.', 'Pick up the trash on this mat first.', '');
      }
      el.parentNode.appendChild(el);
      svg.setPointerCapture(ev.pointerId);
      if (st.sel && st.sel !== it) unsel();
      st.drag = { it: it, dx: p.x - it.x, dy: p.y - it.y, sx: p.x, sy: p.y, ox: it.x, oy: it.y };
      svg.classList.add('dragging'); el.setAttribute('opacity', 0.92);
    }
    function moveDrag(p) {
      var d = st.drag; d.it.x = p.x - d.dx; d.it.y = p.y - d.dy; place(d.it, 1.06);
      if (st.part === 2) { var s = spotAt(p); [].forEach.call(svg.querySelectorAll('.tring'), function (r) { r.classList.toggle('near', !!s && r.dataset.id === s.id); }); }
    }
    function place(it, sc) { it.el.setAttribute('transform', 'translate(' + it.x.toFixed(1) + ' ' + it.y.toFixed(1) + ') scale(' + (sc || 1) + ')'); }
    function goHome(it) {
      var x0 = it.x, y0 = it.y, t0 = performance.now();
      (function f(now) { var k = Math.min(1, (now - t0) / 300); it.x = x0 + (it.hx - x0) * k; it.y = y0 + (it.hy - y0) * k; place(it, it.sc); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function spotAt(p) { var best = null, bd = 1e9; SPOTS2.forEach(function (s) { var d = Math.hypot(p.x - s.x, p.y - s.y); if (d < s.r && d < bd) { bd = d; best = s; } }); return best; }
    /* tap an item, then tap where it goes (for students who can't drag); tap it again or press Esc to put it down */
    function unsel() { if (!st || !st.sel) return; var it = st.sel; st.sel = null; it.el.classList.remove('interior-sel'); svg.classList.remove('picking'); if (!it.done) place(it, it.sc); }
    function select(it) {
      unsel(); st.sel = it; it.el.classList.add('interior-sel'); svg.classList.add('picking'); place(it, (it.sc || 1) * 1.1);
      say('<b>Picked up.</b> Now tap where it goes.', 'Picked up. Now tap where it goes.', '');
    }
    function tapDrop(p) {
      var it = st.sel; unsel();
      it.x = p.x; it.y = p.y;
      if (st.part === 1) return drop1(it, p);
      drop2(it, p);
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st && st.sel && document.body.contains(svg)) { unsel(); showStep(); } });
    function endDrag(p) {
      var d0 = st.drag, it = d0.it; st.drag = null; svg.classList.remove('dragging'); it.el.setAttribute('opacity', 1);
      [].forEach.call(svg.querySelectorAll('.tring'), function (r) { r.classList.remove('near'); });
      if (Math.hypot(p.x - d0.sx, p.y - d0.sy) < 10) {   /* a tap, not a drag */
        it.x = d0.ox; it.y = d0.oy; place(it, it.sc);
        if (st.sel === it) { unsel(); fb.innerHTML = ''; return showStep(); }
        return select(it);
      }
      unsel();
      if (st.part === 1) return drop1(it, p);
      drop2(it, p);
    }
    function drop1(it, p) {
      var inTrash = p.x > 1420 && p.y < 300, inMats = p.x < 340 && p.y < 165;
      if (it.kind === 'trash') {
        if (inTrash) {
          it.done = true; sfx.click(); it.x = 1515; it.y = 120; place(it, 0.5);
          setTimeout(function () { it.el.style.display = 'none'; }, 120);
          return itemDone();
        }
        goHome(it);
        if (inMats) return say('That’s trash: it goes in the <b>trash can</b> (top right), not with the mats.', 'That is trash. It goes in the trash can, top right, not with the mats.', '');
        return say('Drag it all the way to the <b>trash can</b> (top right).', 'Drag it all the way to the trash can, top right.', '');
      }
      if (inMats) { it.done = true; sfx.click(); it.x = MATS[it.id].slot[0]; it.y = MATS[it.id].slot[1]; place(it, 0.55); it.el.classList.remove('interior-drag'); return itemDone(); }
      goHome(it);
      if (inTrash) return say('Don’t throw the floor mats away! Mats come out of the car, get cleaned outside, and go back in at the end. Put them in the <b>mats spot</b> (top left).', 'Do not throw the floor mats away! They get cleaned outside and go back in at the end. Put them in the mats spot, top left.', '');
      say('Drag the mat out of the car, to the <b>mats spot</b> (top left).', 'Drag the mat out of the car, to the mats spot, top left.', '');
    }
    function itemDone() {
      showStep();
      var left = st.items.filter(function (i) { return !i.done; }).length;
      if (left) return fb.innerHTML = '<div class="msg good">✓ Out. ' + left + ' more to go.</div>';
      stepDone(S('trash'));
    }
    function drop2(it, p) {
      var s = spotAt(p);
      goHome(it);
      if (!s) return;
      if (!s.ok) {
        st.wrongDrops++;
        var right = st.wrongDrops > 1 ? 'Cover the parts water can hurt: the electrical parts. That’s the alternator, the fuse box and the air intake.' : 'Hint: cover what makes or carries electricity, and the spot where the engine breathes in air.';
        return bad('That part doesn’t need plastic.', s.why, right);
      }
      if (st.wrapped[s.id]) return say(ui.esc(s.name.charAt(0).toUpperCase() + s.name.slice(1)) + ' is already covered.', s.name + ' is already covered.', '');
      it.done = true; it.el.style.display = 'none'; st.wrapped[s.id] = true; sfx.click();
      var w = st.wraps[s.id]; w.style.display = ''; if (!RM) w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      showStep();
      var left = uncovered().length;
      if (left) return fb.innerHTML = '<div class="msg good">✓ ' + ui.esc(s.name.charAt(0).toUpperCase() + s.name.slice(1)) + ' covered. Is anything else electrical?</div>';
      stepDone(S('cover'));
    }
    function unwrap(id) {
      if (!st.wrapped[id]) return;
      var c = cur();
      if (!c || c.id !== 'uncover') return say('Leave the plastic on until the engine bay is clean and dry.', 'Leave the plastic on until the engine bay is clean and dry.', '');
      st.wrapped[id] = false; sfx.click();
      var w = st.wraps[id];
      if (!RM) w.animate([{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: 'translate(0,-60px)' }], { duration: 350, fill: 'forwards' });
      setTimeout(function () { w.style.display = 'none'; }, 360);
      showStep();
      if (NEED.every(function (k) { return !st.wrapped[k]; })) stepDone(c);
    }

    /* ---------- part 1 scene ---------- */
    function buildInterior() {
      st.defs.innerHTML = FIRE + '<linearGradient id="interior-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d7eeff"/><stop offset=".6" stop-color="#9cc7e6"/><stop offset="1" stop-color="#6f9cc0"/></linearGradient>' +
        '<linearGradient id="interior-cloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7a8a"/><stop offset="1" stop-color="#4a5664"/></linearGradient>';
      var g = mk('g', {}, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#dfe3e8' }, g);
      mk('rect', { x: 0, y: 860, width: 1600, height: 40, fill: '#9aa0a6' }, g);
      [[380, 865], [1330, 865]].forEach(function (w) { mk('circle', { cx: w[0], cy: w[1], r: 88, fill: '#1b1c1f' }, g); mk('circle', { cx: w[0], cy: w[1], r: 54, fill: '#b3bac2', stroke: '#5b626a', 'stroke-width': 3 }, g); });
      mk('path', { d: SHELL, fill: '#cfc6b6' }, g);
      [W1, W2, W3].forEach(function (w) { mk('polygon', { points: ptsStr(w), fill: 'url(#interior-glass)', stroke: '#3b4048', 'stroke-width': 6 }, g); });
      mk('path', { d: 'M 640 236 L 760 222 M 1000 236 L 1080 226', stroke: '#fff', 'stroke-width': 6, opacity: 0.5, 'stroke-linecap': 'round' }, g);
      ['M 530 336 L 530 660', 'M 928 336 L 928 660'].forEach(function (d) { mk('path', { d: d, stroke: '#a69c8a', 'stroke-width': 4 }, g); });
      mk('path', { d: 'M 280 336 L 1330 336', stroke: '#a69c8a', 'stroke-width': 6 }, g);
      mk('rect', { x: 600, y: 452, width: 190, height: 22, rx: 8, fill: '#8f8676' }, g); mk('rect', { x: 1000, y: 442, width: 190, height: 22, rx: 8, fill: '#8f8676' }, g);
      mk('rect', { x: 820, y: 400, width: 46, height: 14, rx: 6, fill: '#7a705f' }, g); mk('rect', { x: 1200, y: 392, width: 46, height: 14, rx: 6, fill: '#7a705f' }, g);
      [[700, 580], [1110, 575]].forEach(function (c) { mk('circle', { cx: c[0], cy: c[1], r: 30, fill: '#6d6556' }, g); mk('circle', { cx: c[0], cy: c[1], r: 18, fill: '#5a5346' }, g); });
      mk('polygon', { points: ptsStr(H), fill: '#ece6da', stroke: '#bdb3a2', 'stroke-width': 3 }, g);
      mk('circle', { cx: 760, cy: 178, r: 12, fill: '#f8f3e6', stroke: '#bdb3a2', 'stroke-width': 2 }, g);
      mk('polygon', { points: ptsStr(F), fill: '#4b4f55' }, g);
      for (var i = 0; i < 14; i++) mk('path', { d: 'M ' + (260 + i * 90) + ' 672 L ' + (250 + i * 92) + ' 780', stroke: '#565b62', 'stroke-width': 3 }, g);
      [[RHR, RSB, RSC], [FHR, FSB, FSC]].forEach(function (s) {
        mk('polygon', { points: ptsStr(s[0]), fill: 'url(#interior-cloth)', stroke: '#33404d', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
        mk('polygon', { points: ptsStr(s[1]), fill: 'url(#interior-cloth)', stroke: '#33404d', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
        mk('polygon', { points: ptsStr(s[2]), fill: 'url(#interior-cloth)', stroke: '#33404d', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      });
      mk('path', { d: 'M 430 340 L 500 600 M 965 340 L 1015 600', stroke: '#3d4955', 'stroke-width': 3, fill: 'none' }, g);
      mk('rect', { x: 1000, y: 656, width: 230, height: 14, fill: '#2b2f35' }, g);
      mk('polygon', { points: ptsStr(D), fill: '#3a3d42', stroke: '#1f2125', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      mk('rect', { x: 1300, y: 470, width: 70, height: 20, rx: 5, fill: '#24262a' }, g); mk('rect', { x: 1410, y: 486, width: 56, height: 20, rx: 5, fill: '#24262a' }, g);
      mk('path', { d: 'M 1250 478 L 1380 500', stroke: '#2a2c30', 'stroke-width': 22, 'stroke-linecap': 'round' }, g);
      mk('ellipse', { cx: 1236, cy: 470, rx: 16, ry: 80, transform: 'rotate(-22 1236 470)', fill: 'none', stroke: '#1d1f23', 'stroke-width': 14 }, g);
      mk('ellipse', { cx: 1240, cy: 472, rx: 10, ry: 26, transform: 'rotate(-22 1240 472)', fill: '#2a2c30' }, g);
      mk('path', { d: 'M 1213 204 L 1428 446', stroke: '#9cc7e6', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M 318 196 L 212 404', stroke: '#9cc7e6', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      mk('path', { d: SHELL, fill: 'none', stroke: '#2d69c4', 'stroke-width': 26, 'stroke-linejoin': 'round' }, g);
      mk('path', { d: SHELL, fill: 'none', stroke: '#14325f', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
      st.sagG = mk('g', {}, svg);
      /* grime, bottom layer first */
      st.grime = mk('g', {}, svg);
      layer('film', function (g) { [W1, W2, W3].forEach(function (w) { film(g, w, '#bfb59c', 0.6); }); for (var i = 0; i < 10; i++) { var x = rnd(300, 1220), y = rnd(225, 320); mk('ellipse', { cx: x, cy: y, rx: rnd(8, 14), ry: rnd(10, 16), fill: 'none', stroke: '#8f846c', 'stroke-width': 2, opacity: 0.7 }, g); } return grid([W1, W2, W3], 40); });
      layer('grime', function (g) { var out = []; SPOTS.forEach(function (s) { blob(g, s[0], s[1], s[2], '#7a5a2a', 0.6); for (var i = 0; i < 3; i++) mk('ellipse', { cx: s[0] + rnd(-s[2], s[2]), cy: s[1] + rnd(-10, 10), rx: 6, ry: 8, fill: 'none', stroke: '#4a3418', 'stroke-width': 1.5 }, g); out.push({ x: s[0], y: s[1], r: s[2] * 0.6 }, { x: s[0] - s[2] * 0.6, y: s[1], r: s[2] * 0.4 }, { x: s[0] + s[2] * 0.6, y: s[1], r: s[2] * 0.4 }); }); return out; });
      layer('wet', function (g) { var out = []; STAINS.forEach(function (s) { blob(g, s[0], s[1], s[2] * 0.95, '#41505e', 0.6); for (var i = 0; i < 8; i++) mk('circle', { cx: s[0] + rnd(-s[2], s[2]), cy: s[1] + rnd(-s[2] * 0.5, s[2] * 0.5), r: rnd(3, 7), fill: '#fff', opacity: 0.8 }, g); out = out.concat(ringPts(s[0], s[1], s[2])); }); return out; }, { hidden: true });
      layer('stains', function (g) { var out = []; STAINS.forEach(function (s) { blob(g, s[0], s[1], s[2], '#6b4423', 0.8); mk('ellipse', { cx: s[0], cy: s[1], rx: s[2] * 1.05, ry: s[2] * 0.66, fill: 'none', stroke: '#4a2c12', 'stroke-width': 3, opacity: 0.6 }, g); out = out.concat(ringPts(s[0], s[1], s[2])); }); return out; });
      layer('dirt', function (g) { film(g, F, '#7a6a55', 0.5); specks(g, [F], 260, ['#c2a878', '#8c7350', '#5a4630', '#e0c890'], 2, 5); for (var i = 0; i < 5; i++) { var x = rnd(260, 1450), y = rnd(690, 760); mk('ellipse', { cx: x, cy: y, rx: 14, ry: 6, fill: '#8a6d2b', transform: 'rotate(' + rnd(-40, 40).toFixed(0) + ' ' + x.toFixed(0) + ' ' + y.toFixed(0) + ')' }, g); } return grid([F], 46); });
      layer('crumbs', function (g) { specks(g, SEATS, 170, ['#e0b86a', '#c08a3e', '#f1d9a0', '#8a5a2b'], 2.5, 6); scatter([RSC, FSC], 8).forEach(function (p) { mk('circle', { cx: p.x, cy: p.y, r: 7, fill: 'none', stroke: '#e0b86a', 'stroke-width': 4 }, g); }); return grid([RSC, FSC], 40).concat(grid([RSB, FSB], 48)); });
      layer('dash', function (g) { film(g, D, '#a8946f', 0.55); specks(g, [D], 80, ['#c2b08a', '#8c7350'], 1.5, 3.5); return grid([D], 38); });
      layer('head', function (g) { film(g, H, '#a8946f', 0.5); mk('ellipse', { cx: 940, cy: 176, rx: 70, ry: 16, fill: '#b89a66', opacity: 0.45, stroke: '#8a6d3b', 'stroke-width': 4 }, g); specks(g, [H], 70, ['#8c7350', '#c2b08a'], 1.5, 3.5); return grid([H], 30); });
      /* drop zones */
      var zg = mk('g', {}, svg);
      mk('rect', { x: 18, y: 14, width: 312, height: 142, rx: 16, class: 'interior-zone' }, zg);
      tag(174, 46, 'Floor mats go here', zg);
      mk('rect', { x: 1432, y: 30, width: 160, height: 268, rx: 16, class: 'interior-zone' }, zg);
      mk('path', { d: 'M 1462 96 L 1568 96 L 1556 250 L 1474 250 Z', fill: '#5c6670', stroke: '#2e353c', 'stroke-width': 4 }, zg);
      mk('rect', { x: 1452, y: 80, width: 126, height: 18, rx: 6, fill: '#3e464e' }, zg);
      for (var k = 0; k < 4; k++) mk('path', { d: 'M ' + (1488 + k * 18) + ' 112 L ' + (1490 + k * 16) + ' 236', stroke: '#47515a', 'stroke-width': 4 }, zg);
      tag(1512, 285, 'Trash', zg);
      /* mats and trash */
      var ig = mk('g', {}, svg);
      st.items = [];
      ['rear', 'front'].forEach(function (id) {
        var m = MATS[id], el = mk('g', { class: 'interior-drag', 'data-drag': id }, ig), w = m.w;
        mk('polygon', { points: (-w) + ',-30 ' + w + ',-34 ' + (w + 8) + ',30 ' + (-w - 8) + ',34', fill: '#25282d', stroke: '#111', 'stroke-width': 3 }, el);
        for (var i = -w + 20; i < w - 10; i += 22) mk('path', { d: 'M ' + i + ' -24 L ' + (i - 3) + ' 26', stroke: '#3a3e45', 'stroke-width': 5 }, el);
        mk('rect', { x: -w - 12, y: -40, width: 2 * w + 24, height: 82, fill: 'transparent' }, el);
        var it = { el: el, kind: 'mat', id: id, x: m.x, y: m.y, hx: m.x, hy: m.y, sc: 1 }; place(it); st.items.push(it);
      });
      TRASH.forEach(function (t) {
        var el = mk('g', { class: 'interior-drag', 'data-drag': t.id }, ig);
        el.innerHTML = t.d; mk('circle', { cx: 0, cy: 0, r: 52, fill: 'transparent' }, el);
        var it = { el: el, kind: 'trash', id: t.id, mat: t.mat, x: t.x, y: t.y, hx: t.x, hy: t.y, sc: 1 }; place(it); st.items.push(it);
      });
      st.tags = mk('g', {}, svg);
      tag(730, 250, 'Headliner'); tag(1380, 560, 'Dash'); tag(330, 745, 'Carpet');
    }

    /* ---------- part 2 scene ---------- */
    function buildEngine() {
      st.defs.innerHTML = FIRE + '<radialGradient id="interior-heat"><stop offset="0" stop-color="#ff6b3d" stop-opacity=".55"/><stop offset="1" stop-color="#ff6b3d" stop-opacity="0"/></radialGradient>';
      var g = mk('g', {}, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: 900, fill: '#3d4249' }, g);
      mk('rect', { x: 0, y: 100, width: 192, height: 730, fill: '#2d69c4' }, g); mk('rect', { x: 1408, y: 100, width: 192, height: 730, fill: '#2d69c4' }, g);
      mk('path', { d: 'M 20 120 L 20 810 M 1580 120 L 1580 810', stroke: '#fff', 'stroke-width': 8, opacity: 0.2 }, g);
      mk('rect', { x: 150, y: 0, width: 1300, height: 104, fill: '#5f5a52' }, g);
      mk('rect', { x: 230, y: 12, width: 1140, height: 80, rx: 18, fill: '#77705f' }, g);
      for (var i = 0; i < 18; i++) mk('circle', { cx: 270 + i * 62, cy: 52, r: 6, fill: '#665f50' }, g);
      mk('rect', { x: 190, y: 104, width: 1220, height: 92, fill: '#26292e' }, g);
      for (i = 0; i < 24; i++) mk('rect', { x: 220 + i * 48, y: 120, width: 30, height: 10, rx: 4, fill: '#1b1d21' }, g);
      mk('rect', { x: 190, y: 196, width: 1220, height: 630, fill: '#1d2024' }, g);
      mk('rect', { x: 300, y: 745, width: 1000, height: 62, rx: 8, fill: '#3b3f45' }, g);
      for (i = 0; i < 70; i++) mk('path', { d: 'M ' + (310 + i * 14) + ' 750 L ' + (310 + i * 14) + ' 802', stroke: '#555b63', 'stroke-width': 3 }, g);
      mk('circle', { cx: 1200, cy: 760, r: 14, fill: '#adb5bd', stroke: '#495057', 'stroke-width': 3 }, g);
      mk('rect', { x: 0, y: 826, width: 1600, height: 74, fill: '#2d69c4' }, g);
      mk('rect', { x: 560, y: 846, width: 480, height: 40, rx: 12, fill: '#1b1d21' }, g);
      /* reservoirs */
      mk('rect', { x: 222, y: 222, width: 106, height: 176, rx: 16, fill: '#f1f3f5', opacity: 0.85, stroke: '#adb5bd', 'stroke-width': 3 }, g);
      mk('rect', { x: 226, y: 300, width: 98, height: 94, rx: 12, fill: '#f783ac', opacity: 0.7 }, g);
      mk('path', { d: 'M 236 290 L 314 290', stroke: '#495057', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
      mk('circle', { cx: 275, cy: 236, r: 22, fill: '#212529', stroke: '#ffd43b', 'stroke-width': 4 }, g);
      mk('rect', { x: 405, y: 200, width: 62, height: 46, rx: 8, fill: '#f1f3f5', opacity: 0.85 }, g); mk('circle', { cx: 436, cy: 210, r: 13, fill: '#495057' }, g);
      /* engine */
      mk('rect', { x: 560, y: 240, width: 500, height: 400, rx: 26, fill: '#8a9098', stroke: '#5c636b', 'stroke-width': 4 }, g);
      for (i = 0; i < 4; i++) mk('rect', { x: 630 + i * 95, y: 500, width: 60, height: 120, rx: 14, fill: '#737a82', stroke: '#5c636b', 'stroke-width': 3 }, g);
      mk('rect', { x: 610, y: 280, width: 400, height: 200, rx: 34, fill: '#2f3237', stroke: '#16181b', 'stroke-width': 4 }, g);
      for (i = 0; i < 6; i++) mk('path', { d: 'M ' + (760 + i * 36) + ' 300 L ' + (760 + i * 36) + ' 460', stroke: '#3c4047', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: 680, cy: 340, r: 26, fill: '#ffd43b', stroke: '#a37f00', 'stroke-width': 4 }, g);
      mk('path', { d: 'M 666 344 q 6 -14 16 -6 l 8 -6 l 2 4 l -8 6 q -2 12 -18 8 Z', fill: '#5c4400' }, g);
      /* hoses and intake */
      HOSES.forEach(function (c, i) { mk('path', { d: bezD(c), stroke: '#151618', 'stroke-width': i ? 22 : 34, fill: 'none', 'stroke-linecap': 'round' }, g); });
      mk('path', { d: bezD(TUBE), stroke: '#1e2024', 'stroke-width': 54, fill: 'none', 'stroke-linecap': 'round' }, g);
      for (i = 1; i < 6; i++) { var q = bez(TUBE, i / 6); mk('circle', { cx: q[0], cy: q[1], r: 24, fill: 'none', stroke: '#2c2f35', 'stroke-width': 4 }, g); }
      mk('circle', { cx: 1060, cy: 380, r: 34, fill: '#adb5bd', stroke: '#5c636b', 'stroke-width': 4 }, g);
      mk('rect', { x: 1130, y: 470, width: 255, height: 170, rx: 18, fill: '#25282d', stroke: '#0f1012', 'stroke-width': 4 }, g);
      [[1140, 500], [1140, 600], [1374, 500], [1374, 600]].forEach(function (c) { mk('rect', { x: c[0] - 8, y: c[1] - 12, width: 16, height: 24, rx: 4, fill: '#868e96' }, g); });
      mk('path', { d: 'M 1300 640 L 1300 735', stroke: '#25282d', 'stroke-width': 46, 'stroke-linecap': 'round' }, g);
      mk('ellipse', { cx: 1300, cy: 738, rx: 24, ry: 10, fill: '#050505' }, g);
      /* fuse box */
      mk('rect', { x: 1150, y: 222, width: 190, height: 186, rx: 14, fill: '#1b1d21', stroke: '#0a0b0c', 'stroke-width': 4 }, g);
      mk('rect', { x: 1166, y: 238, width: 158, height: 154, rx: 10, fill: 'none', stroke: '#30343a', 'stroke-width': 4 }, g);
      mk('path', { d: 'M 1250 250 L 1232 290 L 1250 290 L 1238 324 L 1266 280 L 1248 280 L 1262 250 Z', fill: '#ffd43b' }, g);
      mk('path', { d: 'M 1150 300 C 1050 230 700 220 560 470', stroke: '#c92a2a', 'stroke-width': 7, fill: 'none' }, g);
      mk('path', { d: 'M 1150 340 C 1100 330 1080 300 1060 300', stroke: '#111', 'stroke-width': 9, fill: 'none' }, g);
      /* alternator, belt, pulleys */
      mk('rect', { x: 390, y: 470, width: 160, height: 152, rx: 42, fill: '#b9c0c8', stroke: '#6c747c', 'stroke-width': 4 }, g);
      for (i = 0; i < 5; i++) mk('rect', { x: 412 + i * 24, y: 500, width: 10, height: 92, rx: 5, fill: '#7d858e' }, g);
      BELT.forEach(function (l) { mk('line', { x1: l[0][0], y1: l[0][1], x2: l[1][0], y2: l[1][1], stroke: '#141414', 'stroke-width': 12 }, g); });
      PUL.forEach(function (c) { mk('circle', { cx: c[0], cy: c[1], r: c[2], fill: '#6c747c', stroke: '#141414', 'stroke-width': 12 }, g); mk('circle', { cx: c[0], cy: c[1], r: c[2] * 0.35, fill: '#adb5bd' }, g); });
      /* temperature gauge (on the left fender) */
      mk('rect', { x: 12, y: 108, width: 176, height: 150, rx: 16, fill: '#101215', stroke: '#495057', 'stroke-width': 3 }, g);
      var t = mk('text', { x: 100, y: 136, 'text-anchor': 'middle', fill: '#dee2e6', 'font-size': 22, 'font-weight': 800, 'font-family': 'system-ui, sans-serif' }, g); t.textContent = 'ENGINE TEMP';
      mk('path', { d: 'M 42 214 A 58 58 0 0 1 100 156', stroke: '#4dabf7', 'stroke-width': 10, fill: 'none' }, g);
      mk('path', { d: 'M 100 156 A 58 58 0 0 1 158 214', stroke: '#ff6b6b', 'stroke-width': 10, fill: 'none' }, g);
      t = mk('text', { x: 30, y: 246, 'text-anchor': 'middle', fill: '#4dabf7', 'font-size': 22, 'font-weight': 900, 'font-family': 'system-ui, sans-serif' }, g); t.textContent = 'C';
      t = mk('text', { x: 170, y: 246, 'text-anchor': 'middle', fill: '#ff6b6b', 'font-size': 22, 'font-weight': 900, 'font-family': 'system-ui, sans-serif' }, g); t.textContent = 'H';
      st.needle = mk('line', { x1: 100, y1: 214, x2: 100, y2: 156, stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: 100, cy: 214, r: 8, fill: '#fff' }, g);
      st.gText = mk('text', { x: 100, y: 246, 'text-anchor': 'middle', fill: '#ff6b6b', 'font-size': 22, 'font-weight': 900, 'font-family': 'system-ui, sans-serif' }, g); st.gText.textContent = 'HOT';
      /* heat */
      st.heat = mk('g', { 'pointer-events': 'none' }, svg);
      mk('ellipse', { cx: 810, cy: 450, rx: 380, ry: 300, fill: 'url(#interior-heat)' }, st.heat);
      for (i = 0; i < 6; i++) { var w = mk('path', { d: 'M ' + (640 + i * 70) + ' 420 q 14 -24 0 -48 q -14 -24 0 -48', stroke: '#ffd8a8', 'stroke-width': 5, fill: 'none', opacity: 0.55 }, st.heat); if (!RM) w.animate([{ transform: 'translateY(20px)', opacity: 0 }, { opacity: 0.6, offset: 0.4 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 1800, delay: i * 250, iterations: Infinity }); }
      /* grime */
      st.grime = mk('g', {}, svg);
      var gp = grid(GREASE, 44);
      layer('grease', function (g) { GREASE.forEach(function (poly) { film(g, poly, '#3a2a14', 0.5); }); scatter(GREASE, 26).forEach(function (p) { mk('ellipse', { cx: p.x, cy: p.y, rx: rnd(18, 40), ry: rnd(10, 22), fill: '#140d05', opacity: 0.6 }, g); }); specks(g, GREASE, 120, ['#c2a878', '#8c7350'], 2, 4); return gp.map(function (p) { return { x: p.x, y: p.y, r: p.r }; }); });
      st.foamEls = [];
      layer('foam', function (g) { scatter(GREASE, 300).forEach(function (p) { st.foamEls.push(mk('circle', { cx: p.x.toFixed(0), cy: p.y.toFixed(0), r: rnd(6, 15).toFixed(1), fill: '#f8f9fa', opacity: 0.85, stroke: '#dee2e6', 'stroke-width': 1.5 }, g)); }); return gp.map(function (p) { return { x: p.x, y: p.y, r: p.r }; }); }, { add: true });
      layer('shine', function (g) {
        [COVER, AIRBOX].forEach(function (poly) { film(g, poly, '#000', 0.3); });
        mk('path', { d: 'M 640 300 Q 810 286 990 300', stroke: '#fff', 'stroke-width': 7, opacity: 0.45, fill: 'none', 'stroke-linecap': 'round' }, g);
        mk('path', { d: 'M 1150 490 L 1365 490', stroke: '#fff', 'stroke-width': 6, opacity: 0.4, 'stroke-linecap': 'round' }, g);
        HOSES.concat([TUBE]).forEach(function (c) { mk('path', { d: bezD(c), stroke: '#fff', 'stroke-width': 4, opacity: 0.55, fill: 'none', transform: 'translate(-6 -4)' }, g); });
        var out = grid([COVER, AIRBOX], 48);
        HOSES.concat([TUBE]).forEach(function (c) { for (var k = 0; k <= 4; k++) { var q = bez(c, k / 4); out.push({ x: q[0], y: q[1], r: 18 }); } });
        return out;
      }, { add: true });
      /* plastic: wraps at the three spots (hidden), drop rings, and the pile on the fender */
      st.wraps = {}; st.wrapped = {};
      var wg = mk('g', {}, svg);
      SPOTS2.filter(function (s) { return s.ok; }).forEach(function (s) {
        var b = s.box, el = mk('g', { 'data-wrap': s.id, style: 'display:none;cursor:pointer' }, wg);
        mk('rect', { x: b[0], y: b[1], width: b[2], height: b[3], rx: 30, fill: 'rgba(214,232,250,.55)', stroke: '#f1f7ff', 'stroke-width': 5 }, el);
        for (var k = 0; k < 4; k++) mk('path', { d: 'M ' + (b[0] + rnd(10, b[2] * 0.4)) + ' ' + (b[1] + rnd(10, b[3] - 10)) + ' l ' + rnd(30, 70) + ' ' + rnd(-20, 20), stroke: '#fff', 'stroke-width': 3, opacity: 0.7 }, el);
        mk('rect', { x: b[0] + 10, y: b[1] + b[3] / 2 - 10, width: 40, height: 20, fill: '#4dabf7', opacity: 0.9 }, el);
        mk('rect', { x: b[0] + b[2] - 50, y: b[1] + b[3] / 2 - 10, width: 40, height: 20, fill: '#4dabf7', opacity: 0.9 }, el);
        st.wraps[s.id] = el; st.wrapped[s.id] = false;
      });
      var rg = mk('g', {}, svg);
      SPOTS2.forEach(function (s) { var r = mk('circle', { cx: s.x, cy: s.y, r: s.r * 0.8, class: 'tring', 'pointer-events': 'none' }, rg); r.dataset.id = s.id; });
      st.items = [];
      var pg = mk('g', {}, svg);
      [[100, 340], [100, 500], [100, 660]].forEach(function (c, i) {
        var el = mk('g', { class: 'interior-drag', 'data-drag': 'cov' + i }, pg);
        mk('rect', { x: -70, y: -60, width: 140, height: 120, rx: 18, fill: 'rgba(225,238,250,.8)', stroke: '#fff', 'stroke-width': 4 }, el);
        mk('path', { d: 'M -50 -30 l 40 10 M -20 20 l 50 -14 M 10 -40 l 30 20', stroke: '#fff', 'stroke-width': 3 }, el);
        var tt = mk('text', { x: 0, y: 44, 'text-anchor': 'middle', fill: '#1c3a5e', 'font-size': 22, 'font-weight': 800, 'font-family': 'system-ui, sans-serif' }, el); tt.textContent = 'Plastic';
        var it = { el: el, kind: 'cover', id: 'cov' + i, x: c[0], y: c[1], hx: c[0], hy: c[1], sc: 1 }; place(it); st.items.push(it);
      });
      st.tags = mk('g', {}, svg);
      tag(470, 446, 'Alternator'); tag(1245, 440, 'Fuse box'); tag(1258, 565, 'Air intake'); tag(810, 400, 'Engine');
      tag(275, 430, 'Coolant'); tag(436, 186, 'Brake fluid'); tag(800, 786, 'Radiator');
      setNeedle(0.93);
    }
    function makeWater() {
      layer('water', function (g) { var polys = [BLOCK, AIRBOX, FUSEBOX, ALTBOX, RES]; scatter(polys, 220).forEach(function (p) { mk('ellipse', { cx: p.x.toFixed(0), cy: p.y.toFixed(0), rx: rnd(3, 7).toFixed(1), ry: rnd(4, 9).toFixed(1), fill: '#d0ebff', opacity: 0.85, stroke: '#74c0fc', 'stroke-width': 1 }, g); }); return grid(polys, 58); });
    }

    /* ---------- tray ---------- */
    function buildTray() {
      var list = (st.part === 1 ? TOOLS1 : TOOLS2).slice().sort(function () { return Math.random() - 0.5; });
      var h = st.part === 2 ? '<button class="interior-tool act" data-t="wait"><svg viewBox="0 0 48 48" aria-hidden="true">' + ICON.wait + '</svg>Let it cool</button>' : '';
      tray.innerHTML = h + list.map(function (t) { return '<button class="interior-tool" data-t="' + t.id + '"><svg viewBox="0 0 48 48" aria-hidden="true">' + ICON[t.id] + '</svg>' + ui.esc(t.name) + '</button>'; }).join('');
      [].forEach.call(tray.querySelectorAll('.interior-tool'), function (b) { b.onclick = function () { pick(b.dataset.t); }; });
    }

    /* ---------- parts and the end ---------- */
    function startPart(n) {
      ui.stopTalk();
      autoStop(); st.sel = null;
      st.part = n; st.L = {}; st.tool = null; st.stroke = null; st.drag = null; st.busy = false; st.over = false;
      st.vacEarly = false; st.vacWarned = false; st.sagged = false; st.offHint = false; st.hot = n === 2; st.ouched = false; st.beltOnce = false; st.wrongDrops = 0;
      svg.innerHTML = ''; fb.innerHTML = ''; act.innerHTML = '';
      svg.setAttribute('aria-label', n === 1 ? 'Cutaway of a dirty car interior: seats, carpet, dash, headliner, trash and floor mats' : 'Top view of a car engine bay with the hood up');
      st.steps = n === 1 ? steps1() : steps2();
      st.defs = mk('defs', {}, svg);
      if (n === 1) buildInterior(); else buildEngine();
      st.fx = mk('g', { 'pointer-events': 'none' }, svg);
      st.cur = { g: mk('g', { 'pointer-events': 'none', opacity: 0 }, svg) };
      st.cur.ring = mk('circle', { cx: 0, cy: 0, r: 0, fill: 'rgba(255,255,255,.12)', stroke: '#ffcf33', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, st.cur.g);
      st.cur.icon = mk('svg', { x: 18, y: -104, width: 84, height: 84, viewBox: '0 0 48 48', overflow: 'visible' }, st.cur.g);
      buildTray();
      if (n === 1) {
        act.innerHTML = '<button class="btn" id="intskip">Skip to Part 2: engine bay</button>';
        document.getElementById('intskip').onclick = function () { st.skipped = true; startPart(2); };
      }
      enter();
      if (n === 1) say('Drag (or tap) the trash and mats first. Then pick a tool from the tray and scrub: drag back and forth over the car, or tap Scrub it. Order matters!', 'Drag or tap the trash and mats first. Then pick a tool from the tray and scrub: drag back and forth over the car, or tap Scrub it. Order matters!', '');
      else say('Part 2: the engine bay. Use the tray and drag (or tap) the plastic covers. Careful: you just drove this car.', 'Part 2: the engine bay. Use the tray and drag or tap the plastic covers. Careful: you just drove this car.', '');
    }
    function part1Done() {
      setTool(null); st.over = true; showStep(); sfx.clip();
      [W1, W2, W3].forEach(function (w, i) { var b = bbox(w), s = mk('path', { d: 'M ' + (b[0] + 40) + ' ' + (b[3] - 20) + ' L ' + (b[0] + 110) + ' ' + (b[1] + 20), stroke: '#fff', 'stroke-width': 10, opacity: 0.7, 'stroke-linecap': 'round' }, st.fx); if (!RM) s.animate([{ opacity: 0 }, { opacity: 0.8 }, { opacity: 0.3 }], { duration: 900, delay: i * 200, fill: 'forwards' }); });
      lbl(800, 110, 'Fresh and clean!', true);
      var m = st.mk[0];
      say('<b>✓ The inside is clean!</b> Mistakes in Part 1: ' + m + '. <div class="rightans"><b>The order:</b> ' + R1 + '</div>', 'The inside is clean! Mistakes in part 1: ' + m + '. The order: ' + R1, 'good');
      act.innerHTML = '<button class="btn primary" id="intnext">Next: the engine bay</button>';
      document.getElementById('intnext').onclick = function () { startPart(2); };
      showStep();
    }
    function allDone() {
      setTool(null); st.over = true; showStep();
      var gl = mk('g', {}, st.fx);
      [[700, 300], [940, 360], [1250, 520], [820, 470], [1050, 690]].forEach(function (s, i) {
        var star = mk('path', { d: 'M ' + s[0] + ' ' + (s[1] - 24) + ' L ' + (s[0] + 6) + ' ' + (s[1] - 6) + ' L ' + (s[0] + 24) + ' ' + s[1] + ' L ' + (s[0] + 6) + ' ' + (s[1] + 6) + ' L ' + s[0] + ' ' + (s[1] + 24) + ' L ' + (s[0] - 6) + ' ' + (s[1] + 6) + ' L ' + (s[0] - 24) + ' ' + s[1] + ' L ' + (s[0] - 6) + ' ' + (s[1] - 6) + ' Z', fill: '#fff' }, gl);
        star.style.transformBox = 'fill-box'; star.style.transformOrigin = 'center';
        if (!RM) star.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.2)' }], { duration: 1200, delay: 200 + i * 220, iterations: 2, fill: 'both' }); else star.setAttribute('opacity', 0.8);
      });
      Fx.tone(1320, 0.3, 0.12); setTimeout(function () { Fx.tone(1760, 0.4, 0.1); }, 160);
      var pct = Math.max(0, 100 - st.mistakes * 7);
      if (!st.skipped) { ui.setBest('sim:interior', pct); if (!st.mistakes) ui.confetti(); }
      var head = st.skipped ? '🎉 Engine bay done! (You skipped Part 1, so no score is saved.)' : '🎉 All clean, inside and under the hood! Score: ' + pct + '%.';
      var speak = (st.skipped ? 'Engine bay done! You skipped part 1, so no score is saved.' : 'All clean, inside and under the hood! Score: ' + pct + ' percent.') + ' Mistakes: ' + st.mistakes + '.';
      say('<b>' + head + '</b> Mistakes: ' + st.mistakes + (st.skipped ? '' : ' (Interior ' + st.mk[0] + ', engine bay ' + st.mk[1] + ')') + '.' +
        '<div class="rightans"><b>Interior:</b> ' + R1 + '<br><b>Engine bay:</b> ' + R2 + '</div>',
        speak + ' Interior: ' + R1 + ' Engine bay: ' + R2, 'good');
      act.innerHTML = '<button class="btn primary" id="intagain">Do it again</button>';
      document.getElementById('intagain').onclick = reset;
      showStep();
    }
    function reset() { st = { mistakes: 0, mk: [0, 0], uid: 0, skipped: false }; startPart(1); }

    /* ---------- Scrub it: no dragging needed (the tool goes over the dirty spots by itself, through the same stroke code) ---------- */
    var auto = null;
    function scrubVerb(t) { return { vac: 'Vacuum', extr: 'Vacuum', torn: 'Spray', degr: 'Spray', hose: 'Spray', pwash: 'Spray', towel: 'Wipe', icln: 'Wipe', glass: 'Wipe', dress: 'Wipe' }[t] || 'Scrub'; }
    function autoTarget() {
      var L = activeLayers();
      for (var i = 0; i < L.length; i++) {
        if (L[i].id === 'dirt' && !st.L.crumbs.clean && prog(st.L.crumbs) < 0.85) continue;   /* seats first, then carpet */
        var left = L[i].pts.filter(function (q) { return !q.done; });
        if (left.length) { left.sort(function (a, b) { return Math.abs(a.y - b.y) > 30 ? a.y - b.y : a.x - b.x; }); return left[0]; }
      }
      return null;
    }
    function autoStop() {
      if (!auto) return; clearInterval(auto.iv); auto = null;
      if (st && st.stroke) { st.stroke = null; checkStep(); }
      if (st && st.steps) showStep();
    }
    function autoGo() {
      if (auto) return autoStop();
      if (!st || !st.tool || st.busy || st.over) return;
      Fx.audio(); ui.stopTalk();
      var me = st, t0 = st.tool, c0 = cur(), n = 0, first = autoTarget();
      var start = first ? { x: first.x, y: first.y } : st.part === 1 ? { x: 800, y: 600 } : { x: 810, y: 440 };
      moveCursor(start); strokeStart(start);
      if (!st.stroke) return showStep();   /* a dangerous first touch (hose inside, hot engine, uncovered parts) stopped it */
      auto = { iv: 0 }; scrubBtn.textContent = '■ Stop';
      auto.iv = setInterval(function () {
        if (!document.body.contains(svg) || st !== me || st.busy || st.over || st.tool !== t0 || cur() !== c0 || !st.stroke || ++n > 700) return autoStop();
        var q = autoTarget(), s = st.stroke;
        if (!q) return autoStop();
        var dx = q.x - s.last.x, dy = q.y - s.last.y, d = Math.hypot(dx, dy), k = d > 60 ? 60 / d : 1;
        if (d < 7) { st.stroke = null; checkStep(); if (st === me && st.tool === t0 && !st.busy) strokeStart({ x: q.x, y: q.y }); return; }   /* on the spot but not counted: start a fresh stroke (a new layer may have come in) */
        var p = { x: s.last.x + dx * k, y: s.last.y + dy * k };
        moveCursor(p); strokeMove(p);
      }, RM ? 50 : 40);
    }
    scrubBtn.addEventListener('click', autoGo);

    /* ---------- pointer ---------- */
    svg.addEventListener('pointerdown', function (ev) {
      if (!st || st.busy || st.over) return;
      Fx.audio();
      var p = toSvg(ev), t = ev.target, dEl = t.closest ? t.closest('[data-drag]') : null, wEl = t.closest ? t.closest('[data-wrap]') : null;
      if (auto) autoStop();
      if (dEl && svg.contains(dEl)) { ev.preventDefault(); return startDrag(dEl, p, ev); }
      if (st.sel) { ev.preventDefault(); return tapDrop(p); }
      if (wEl && !st.tool) { ev.preventDefault(); return unwrap(wEl.getAttribute('data-wrap')); }
      if (st.part === 2 && st.hot && !LIQUID[st.tool] && p.x > 190 && p.x < 1410 && p.y > 190 && p.y < 826) { ev.preventDefault(); return ouch(p); }
      if (!st.tool) {
        var c = cur();
        if (c && c.id === 'trash') return nudge('Drag or tap the trash and the floor mats out first.', 'Drag or tap the trash and the floor mats out first.');
        if (c && c.id === 'uncover') return nudge('Tap each plastic cover to take it off.', 'Tap each plastic cover to take it off.');
        if (c && c.id === 'cover') return nudge('Drag a <b>Plastic</b> cover from the left fender onto a part, or tap the cover and then the part.', 'Drag a plastic cover from the left fender onto a part, or tap the cover and then the part.');
        return nudge('Pick a tool from the tray below the picture first.', 'Pick a tool from the tray below the picture first.');
      }
      ev.preventDefault(); svg.setPointerCapture(ev.pointerId);
      moveCursor(p); strokeStart(p);
    });
    function moveCursor(p) { if (!st.tool) return; st.cur.g.setAttribute('opacity', 1); st.cur.g.setAttribute('transform', 'translate(' + p.x.toFixed(0) + ' ' + p.y.toFixed(0) + ')'); }
    svg.addEventListener('pointermove', function (ev) {
      if (!st) return;
      var p = toSvg(ev);
      if (st.drag) return moveDrag(p);
      moveCursor(p);
      if (st.stroke && !st.busy) strokeMove(p);
    });
    function up(ev) {
      if (!st) return;
      if (st.drag) return endDrag(toSvg(ev));
      if (!st.stroke) return; st.stroke = null; checkStep(); showStep();
    }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('pointerleave', function () { if (st && st.cur && !st.stroke) st.cur.g.setAttribute('opacity', 0); });
    reset();
  };
})();
