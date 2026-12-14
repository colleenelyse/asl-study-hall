/* asl.cool student kit: the Arcade (2026-12-11). Two solo games that run on ANY site's multiple-choice questions.
   First built for the permit course (dmv/solo.js); this is the shared version every site can use.
     o.theme     (2026-12-11) the look and words for this subject: cars (default), shop, capitol, map, market, plane, rocket, case, write, pulse. KARC.tile(theme, game) gives a site its tile names.
     🏎️ Drag Strip: race 3 computer cars. Right answers drive you forward; 3 in a row = turbo; Nitro is a risk.
     🎁 Mystery Cones: 10 questions; every right answer lifts a cone (points, double, lose half, swap with the leader).
   KARC.mount(el, o)
     o.game      'drag' | 'cones'
     o.items     [{ q, c: [choices], a: index of the right choice, why: why the right answer is right, whys: [why for each choice] (optional), pic: image URL or html (optional), keep: true = don't shuffle choices }]
                 Choices are shuffled every time ("All of the above" style choices stay last).
     o.title     what the questions are about, e.g. 'Unit 3: Ecology'
     o.back      ['#u/3', 'Unit 3']  where Return goes
     o.other     href of the other arcade game for the same questions (optional; shown on the results screen)
     o.readAloud true = show the 🔊 Read Aloud button (uses the browser's voice)
     o.onAnswer  function (item, ok) (optional; e.g. to add a missed question to the site's review list)
   Nothing is saved or sent anywhere. Colors come from the site (kit.css --k-* or the site's own --card, --ink, ...). */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function weighted(list) { var tot = list.reduce(function (t, x) { return t + x[0]; }, 0), r = Math.random() * tot; for (var i = 0; i < list.length; i++) { r -= list[i][0]; if (r < 0) return list[i]; } return list[list.length - 1]; }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h).replace(/<br\s*\/?>/gi, '. '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }

  /* one question, ready to show: choices shuffled, "all/none of the above" kept last */
  var LAST = /^(all|none|both|neither) (of the above|of these|a and b|answers)|^(a|b) and (b|c)\b/i;
  function prep(it) {
    var idx = it.c.map(function (_, i) { return i; });
    if (!it.keep) { var pin = idx.filter(function (i) { return LAST.test(plain(it.c[i])); }); idx = shuffle(idx.filter(function (i) { return pin.indexOf(i) < 0; })).concat(pin); }
    return { src: it, q: it.q, pic: it.pic, why: it.why || '', c: idx.map(function (i) { return it.c[i]; }), whys: idx.map(function (i) { return it.whys ? it.whys[i] || '' : ''; }), a: idx.indexOf(it.a) };
  }
  function pick(items, n) { return shuffle(items.filter(function (x) { return x && x.c && x.c.length > 1 && x.a >= 0 && x.a < x.c.length; })).slice(0, n).map(prep); }

  /* ---------- read aloud (the browser's own voice; nothing is sent anywhere) ---------- */
  var voice = null;
  function pv() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); }); voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null; }
  if (window.speechSynthesis) { pv(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', pv); }
  function say(text) {
    if (!window.speechSynthesis) return;
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = 0.92; speechSynthesis.speak(u);
  }
  function hush() { if (window.speechSynthesis) speechSynthesis.cancel(); }

  /* ---------- the cars (side view, facing right; everyday cars drawn in code, from dmv/solo.js) ---------- */
  var WIN = '#bfe3ff';
  function wheel(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1d1f26"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.48) + '" fill="#c9ced8"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.16) + '" fill="#6b7180"/>'; }
  function poly(p, f) { return '<polygon points="' + p + '" fill="' + f + '"/>'; }
  function lights(xf, xb, y) { return '<rect x="' + (xf - 6) + '" y="' + y + '" width="7" height="6" rx="2" fill="#ffe27a"/><rect x="' + xb + '" y="' + y + '" width="6" height="6" rx="2" fill="#ff5b5b"/>'; }
  function body(x, y, w, h, c, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 10) + '" fill="' + c + '"/>'; }
  var DRAW = {
    sedan: function (c) { return poly('58,52 76,30 128,30 150,52', c) + poly('66,50 80,34 101,34 101,50', WIN) + poly('105,50 105,34 126,34 141,50', WIN) + body(18, 50, 166, 28, c) + lights(184, 18, 56) + wheel(52, 78, 14) + wheel(150, 78, 14); },
    hatch: function (c) { return poly('48,52 66,30 136,30 160,52', c) + poly('56,50 70,34 104,34 104,50', WIN) + poly('108,50 108,34 133,34 151,50', WIN) + body(24, 50, 150, 28, c) + lights(174, 24, 56) + wheel(56, 78, 14) + wheel(144, 78, 14); },
    coupe: function (c) { return poly('70,54 92,34 126,34 152,54', c) + poly('80,52 95,38 124,38 142,52', WIN) + body(14, 52, 174, 24, c, 12) + lights(188, 14, 57) + wheel(50, 76, 14) + wheel(152, 76, 14); },
    wagon: function (c) { return poly('40,52 56,30 160,30 172,52', c) + poly('48,50 60,34 96,34 96,50', WIN) + poly('100,50 100,34 132,34 132,50', WIN) + poly('136,50 136,34 158,34 165,50', WIN) + body(18, 50, 166, 28, c) + lights(184, 18, 56) + wheel(52, 78, 14) + wheel(150, 78, 14); },
    suv: function (c) { return poly('36,48 50,24 166,24 176,48', c) + poly('44,46 55,28 98,28 98,46', WIN) + poly('102,46 102,28 140,28 140,46', WIN) + poly('144,46 144,28 162,28 168,46', WIN) + body(16, 46, 170, 34, c) + lights(186, 16, 54) + wheel(52, 80, 16) + wheel(150, 80, 16); },
    minivan: function (c) { return poly('26,46 50,20 170,20 178,46', c) + poly('34,44 52,24 92,24 92,44', WIN) + poly('96,44 96,24 132,24 132,44', WIN) + poly('136,44 136,24 166,24 172,44', WIN) + body(16, 44, 170, 36, c) + lights(186, 16, 52) + wheel(50, 80, 15) + wheel(152, 80, 15); },
    pickup: function (c) { return poly('96,52 108,28 140,28 150,52', c) + poly('104,50 112,32 138,32 144,50', WIN) + body(14, 50, 174, 30, c) + '<rect x="14" y="44" width="80" height="8" fill="' + c + '"/>' + lights(188, 14, 58) + wheel(48, 80, 15) + wheel(154, 80, 15); },
    van: function (c) { return body(16, 22, 170, 58, c, 8) + poly('150,24 178,24 186,52 150,52', WIN) + '<rect x="30" y="34" width="100" height="22" rx="4" fill="#ffffff33"/>' + lights(186, 16, 60) + wheel(50, 80, 15) + wheel(150, 80, 15); },
    mini: function (c) { return '<path d="M52,52 Q60,24 100,24 Q140,24 150,52 Z" fill="' + c + '"/><path d="M62,50 Q68,30 98,30 L98,50 Z" fill="' + WIN + '"/><path d="M102,50 L102,30 Q132,30 140,50 Z" fill="' + WIN + '"/>' + body(36, 50, 130, 28, c, 14) + lights(166, 36, 56) + wheel(64, 78, 14) + wheel(138, 78, 14); },
    crossover: function (c) { return poly('44,50 60,28 150,28 168,50', c) + poly('52,48 64,32 102,32 102,48', WIN) + poly('106,48 106,32 146,32 159,48', WIN) + body(18, 48, 166, 32, c) + lights(184, 18, 56) + wheel(52, 80, 15) + wheel(150, 80, 15); },
    jeep: function (c) { return body(40, 24, 112, 30, c, 4) + '<rect x="48" y="28" width="40" height="20" fill="' + WIN + '"/><rect x="94" y="28" width="40" height="20" fill="' + WIN + '"/>' + body(22, 50, 160, 30, c, 6) + '<circle cx="18" cy="56" r="14" fill="#1d1f26"/>' + lights(182, 22, 56) + wheel(56, 82, 17) + wheel(150, 82, 17); },
    electric: function (c) { return DRAW.sedan(c) + '<path d="M96,56 L88,68 L96,68 L90,78 L104,62 L96,62 L102,56 Z" fill="#ffe27a"/>'; }
  };
  var CARS = [['sedan', 'Blue Sedan', '#3b82f6'], ['hatch', 'Red Hatchback', '#ef4444'], ['minivan', 'Silver Minivan', '#b8bfcc'], ['pickup', 'Green Pickup', '#22a55b'],
    ['suv', 'Black SUV', '#2a2d35'], ['coupe', 'Orange Coupe', '#ff8a1f'], ['wagon', 'Teal Wagon', '#14b8a6'], ['mini', 'Yellow Mini', '#facc15'],
    ['crossover', 'White Crossover', '#eef0f4'], ['van', 'Delivery Van', '#a0703c'], ['jeep', 'Trail Jeep', '#6b8e23'], ['electric', 'Electric Car', '#7c3aed']];

  /* ---------- 2026-12-11 themes (Colleen: "each site its own theme, same mechanics"). Every picture is drawn here in code.
     A theme: the two game names, the racer (drawn facing right in a 100×100 box, or a car), the thing you lift, and the words for
     the boost (Nitro), the 3-in-a-row streak (turbo), and the computer players. ---------- */
  var COLORS = [['Blue', '#3b82f6'], ['Red', '#ef4444'], ['Gold', '#f5b700'], ['Green', '#22a55b'], ['Purple', '#8b5cf6'], ['Orange', '#ff8a1f'], ['Teal', '#14b8a6'], ['Pink', '#ec4899']];
  function dark(c) { var n = parseInt(String(c).replace('#', ''), 16); if (isNaN(n)) return c; return '#' + [16, 8, 0].map(function (s) { return ('0' + Math.round(((n >> s) & 255) * 0.6).toString(16)).slice(-2); }).join(''); }
  var LIFT = {
    cone: function () { return '<polygon points="50,6 82,104 18,104" fill="#ff7a1a"/><polygon points="40,36 60,36 66,56 34,56" fill="#fff"/><polygon points="29,70 71,70 76,86 24,86" fill="#fff"/><rect x="8" y="102" width="84" height="12" rx="4" fill="#e05a00"/>'; },
    toolbox: function () { return '<path d="M36 40 V28 H64 V40" fill="none" stroke="#3a3d46" stroke-width="7"/><rect x="8" y="40" width="84" height="66" rx="6" fill="#d8322f"/><rect x="8" y="62" width="84" height="6" fill="#9e1f1c"/><rect x="42" y="56" width="16" height="16" rx="2" fill="#c9ced8"/>'; },
    ballot: function () { return '<rect x="30" y="14" width="40" height="40" rx="2" fill="#fff" stroke="#9aa1b1" stroke-width="2" transform="rotate(-8 50 34)"/><path d="M40 32 l7 8 l14 -16" fill="none" stroke="#1f9d63" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="12" y="44" width="76" height="64" rx="4" fill="#2f5bd8"/><rect x="12" y="44" width="76" height="12" fill="#1f3f9e"/><rect x="30" y="47" width="40" height="5" rx="2" fill="#0c1a44"/><polygon points="50,66 54,77 66,77 56,84 60,95 50,88 40,95 44,84 34,77 46,77" fill="#fff"/>'; },
    suitcase: function () { return '<path d="M38 40 V28 Q38 22 44 22 H56 Q62 22 62 28 V40" fill="none" stroke="#5b3a1e" stroke-width="7"/><rect x="10" y="40" width="80" height="66" rx="10" fill="#c0703a"/><rect x="26" y="40" width="8" height="66" fill="#8a4a20"/><rect x="66" y="40" width="8" height="66" fill="#8a4a20"/><circle cx="50" cy="74" r="10" fill="#f5e6c8"/><path d="M45 74 h10 M50 69 v10" stroke="#c0703a" stroke-width="3"/>'; },
    crate: function () { return '<rect x="10" y="34" width="80" height="74" rx="3" fill="#c48a45"/><path d="M10 52 H90 M10 72 H90 M10 92 H90" stroke="#8a5a24" stroke-width="3"/><path d="M14 38 L86 104 M86 38 L14 104" stroke="#8a5a24" stroke-width="5"/><rect x="10" y="34" width="80" height="74" rx="3" fill="none" stroke="#6b4419" stroke-width="5"/>'; },
    cube: function () { return '<polygon points="50,24 88,44 50,64 12,44" fill="#8fd3ff"/><polygon points="12,44 50,64 50,108 12,88" fill="#3b82f6"/><polygon points="88,44 50,64 50,108 88,88" fill="#1d4ed8"/><text x="50" y="50" font-family="Arial" font-size="18" font-weight="900" text-anchor="middle" fill="#0c2a5a">?</text>'; },
    pod: function () { return '<rect x="22" y="22" width="56" height="86" rx="28" fill="#c9ced8"/><rect x="22" y="56" width="56" height="10" fill="#8b5cf6"/><circle cx="50" cy="42" r="10" fill="#bfe3ff" stroke="#6b7180" stroke-width="3"/><path d="M30 104 L22 116 M70 104 L78 116" stroke="#6b7180" stroke-width="5" stroke-linecap="round"/>'; },
    folder: function () { return '<path d="M8 40 H40 L48 30 H92 V108 H8 Z" fill="#c9a25a"/><rect x="8" y="46" width="84" height="62" rx="3" fill="#e2bf72"/><rect x="22" y="66" width="56" height="20" rx="2" fill="#fff8e6"/><text x="50" y="81" font-family="Arial" font-size="13" font-weight="900" text-anchor="middle" fill="#3a2a10">CASE</text>'; },
    card: function () { return '<rect x="14" y="20" width="72" height="90" rx="8" fill="#fff" stroke="#9aa1b1" stroke-width="2"/><rect x="14" y="20" width="72" height="16" rx="8" fill="#5b3fd6"/><text x="50" y="88" font-family="Georgia,serif" font-size="52" font-weight="700" text-anchor="middle" fill="#1c1a2b">?</text>'; },
    xray: function () { return '<rect x="12" y="18" width="76" height="92" rx="6" fill="#16233a" stroke="#6b7180" stroke-width="3"/><path d="M50 34 V94" stroke="#e8f1ff" stroke-width="9" stroke-linecap="round"/><circle cx="43" cy="32" r="7" fill="#e8f1ff"/><circle cx="57" cy="32" r="7" fill="#e8f1ff"/><circle cx="43" cy="96" r="7" fill="#e8f1ff"/><circle cx="57" cy="96" r="7" fill="#e8f1ff"/>'; }
  };
  var PIECE = {      // facing right, 100×100
    button: function (c) { return '<circle cx="50" cy="50" r="42" fill="' + c + '"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="4"/><polygon points="50,24 57,42 77,42 61,54 67,73 50,62 33,73 39,54 23,42 43,42" fill="#fff"/>'; },
    pin: function (c) { return '<path d="M50 94 C30 64 16 52 16 36 A34 34 0 0 1 84 36 C84 52 70 64 50 94Z" fill="' + c + '" stroke="#fff" stroke-width="3"/><circle cx="50" cy="36" r="12" fill="#fff"/>'; },
    tag: function (c) { return '<path d="M94 50 L70 20 H8 V80 H70 Z" fill="' + c + '" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="74" cy="50" r="6" fill="#fff"/><text x="36" y="62" font-family="Arial" font-size="34" font-weight="900" text-anchor="middle" fill="#fff">$</text>'; },
    plane: function (c) { return '<polygon points="4,56 96,24 42,70" fill="' + c + '" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><polygon points="42,70 52,90 62,54" fill="' + dark(c) + '" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>'; },
    rocket: function (c) { return '<polygon points="16,44 2,50 16,56" fill="#ffb347"/><path d="M22 36 L8 20 L38 36 Z M22 64 L8 80 L38 64 Z" fill="' + dark(c) + '"/><path d="M16 36 H64 Q94 50 64 64 H16 Z" fill="' + c + '" stroke="#fff" stroke-width="2.5"/><circle cx="60" cy="50" r="7" fill="#bfe3ff" stroke="#fff" stroke-width="2"/>'; },
    glass: function (c) { return '<path d="M58 60 L88 90" stroke="' + dark(c) + '" stroke-width="13" stroke-linecap="round"/><circle cx="40" cy="42" r="28" fill="rgba(255,255,255,.25)" stroke="' + c + '" stroke-width="10"/><path d="M28 32 Q34 24 44 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'; },
    pencil: function (c) { return '<rect x="4" y="38" width="12" height="24" rx="3" fill="#f29ca3"/><rect x="14" y="38" width="8" height="24" fill="#c9ced8"/><rect x="22" y="38" width="52" height="24" fill="' + c + '"/><path d="M22 46 H74 M22 54 H74" stroke="' + dark(c) + '" stroke-width="2"/><polygon points="74,38 96,50 74,62" fill="#f3d19c"/><polygon points="89,46 96,50 89,54" fill="#333"/>'; },
    heart: function (c) { return '<path d="M50 88 C20 66 8 50 8 33 A21 21 0 0 1 50 25 A21 21 0 0 1 92 33 C92 50 80 66 50 88Z" fill="' + c + '" stroke="#fff" stroke-width="3"/><path d="M18 50 H36 L42 38 L50 62 L56 46 H82" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>'; }
  };
  var CHECK = 'repeating-linear-gradient(0deg,#fff 0 6px,#111 6px 12px)';
  var THEMES = {
    cars: { drag: ['🏎️', 'Drag Strip', 'Race 3 cars: right answers drive you forward'], cones: ['🎁', 'Mystery Cones', 'Lift a traffic cone after every right answer'],
      banner: '🏁 DRAG STRIP 🏁', piece: 'car', rivals: 'computer cars', rivals2: 'computer drivers', goal: 'to the finish line', boost: ['🔥', 'Nitro'], turbo: '⚡ Turbo', lift: ['cone', 'cones', 'cone'],
      lane: '#3a3d46', line: '#ffffff40', fin: CHECK, start: '🏁 Start the race', again: '🏎️ Race again', moved: 'You moved ahead' },
    shop: { drag: ['🏎️', 'Drag Strip', 'Race 3 cars: right answers drive you forward'], cones: ['🧰', 'Mystery Toolboxes', 'Open a toolbox after every right answer'],
      banner: '🔧 SHOP DRAG STRIP 🔧', piece: 'car', rivals: 'computer cars', rivals2: 'computer mechanics', goal: 'to the finish line', boost: ['🔥', 'Nitro'], turbo: '⚡ Turbo', lift: ['toolbox', 'toolboxes', 'toolbox'],
      lane: '#33363d', line: '#f5c53770', fin: CHECK, start: '🏁 Start the race', again: '🏎️ Race again', moved: 'You moved ahead' },
    capitol: { drag: ['🏛️', 'Race to the Capitol', 'Race 3 campaigns: right answers win you votes'], cones: ['🗳️', 'Mystery Ballot Boxes', 'Open a ballot box after every right answer'],
      banner: '🏛️ RACE TO THE CAPITOL 🏛️', piece: 'button', name: 'campaign', rivals: 'computer campaigns', rivals2: 'computer candidates', goal: 'to the Capitol steps', boost: ['📣', 'Rally'], turbo: '🌟 Momentum', lift: ['ballot box', 'ballot boxes', 'ballot'],
      lane: '#24325a', line: '#ffffff33', fin: 'repeating-linear-gradient(0deg,#fff 0 6px,#d62828 6px 12px)', start: '🏛️ Start the campaign', again: '🏛️ Run again', moved: 'You gained' },
    map: { drag: ['🧭', 'Map Dash', 'Race 3 travelers across the map: right answers move you'], cones: ['🧳', 'Mystery Suitcases', 'Open a suitcase after every right answer'],
      banner: '🧭 MAP DASH 🧭', piece: 'pin', name: 'traveler', rivals: 'computer travelers', rivals2: 'computer travelers', goal: 'across the map', boost: ['✈️', 'Jet stream'], turbo: '🚄 Express', lift: ['suitcase', 'suitcases', 'suitcase'],
      lane: '#1d4a58', line: '#bfe3ff55', fin: 'repeating-linear-gradient(0deg,#f5e6c8 0 6px,#c0703a 6px 12px)', start: '🧭 Start the trip', again: '🧭 Travel again', moved: 'You traveled' },
    market: { drag: ['📈', 'Market Race', 'Race 3 sellers to market: right answers move you'], cones: ['📦', 'Mystery Crates', 'Open a crate after every right answer'],
      banner: '📈 MARKET RACE 📈', piece: 'tag', name: 'seller', rivals: 'computer sellers', rivals2: 'computer sellers', goal: 'to the market', boost: ['🐂', 'Bull run'], turbo: '🔥 Hot streak', lift: ['crate', 'crates', 'crate'],
      lane: '#24392f', line: '#9ff0c955', fin: 'repeating-linear-gradient(0deg,#fff 0 6px,#1f9d63 6px 12px)', start: '📈 Open the market', again: '📈 Race again', moved: 'You moved ahead' },
    plane: { drag: ['✈️', 'Paper Plane Race', 'Race 3 paper planes across the grid: right answers fly you'], cones: ['🧊', 'Mystery Cubes', 'Lift a cube after every right answer'],
      banner: '✈️ PAPER PLANE RACE ✈️', piece: 'plane', name: 'plane', rivals: 'computer planes', rivals2: 'computer pilots', goal: 'across the grid', boost: ['💨', 'Tailwind'], turbo: '🌀 Updraft', lift: ['cube', 'cubes', 'cube'],
      lane: '#1e2b4a', line: '#8fd3ff44', grid: 1, fin: CHECK, start: '✈️ Start the race', again: '✈️ Fly again', moved: 'You flew ahead' },
    rocket: { drag: ['🚀', 'Rocket Race', 'Race 3 rockets to orbit: right answers fire your engines'], cones: ['🛰️', 'Mystery Pods', 'Open a cargo pod after every right answer'],
      banner: '🚀 ROCKET RACE 🚀', piece: 'rocket', name: 'rocket', rivals: 'computer rockets', rivals2: 'computer crews', goal: 'to orbit', boost: ['🔥', 'Thrusters'], turbo: '⚡ Booster', lift: ['pod', 'pods', 'pod'],
      lane: '#141a3c', line: '#ffffff30', stars: 1, fin: CHECK, start: '🚀 Launch', again: '🚀 Launch again', moved: 'You climbed' },
    case: { drag: ['🔍', 'Case Chase', 'Race 3 detectives to crack the case: right answers move you'], cones: ['🗂️', 'Mystery Case Files', 'Open a case file after every right answer'],
      banner: '🔍 CASE CHASE 🔍', piece: 'glass', name: 'detective', rivals: 'computer detectives', rivals2: 'computer detectives', goal: 'to crack the case', boost: ['🔦', 'Hot lead'], turbo: '👣 On the trail', lift: ['case file', 'case files', 'file'],
      lane: '#262a33', line: '#f5c53766', fin: 'repeating-linear-gradient(0deg,#f5c537 0 8px,#111 8px 16px)', start: '🔍 Start the chase', again: '🔍 Chase again', moved: 'You moved ahead' },
    write: { drag: ['✏️', 'Pencil Race', 'Race 3 pencils to the end of the page: right answers write you forward'], cones: ['🃏', 'Mystery Cards', 'Flip a card after every right answer'],
      banner: '✏️ PENCIL RACE ✏️', piece: 'pencil', name: 'pencil', rivals: 'computer pencils', rivals2: 'computer writers', goal: 'to the end of the page', boost: ['⚡', 'Speed write'], turbo: '✨ In the zone', lift: ['card', 'cards', 'card'],
      lane: '#22304d', line: '#8fb3ff40', ruled: 1, fin: 'repeating-linear-gradient(0deg,#fff 0 6px,#e0466e 6px 12px)', start: '✏️ Start writing', again: '✏️ Race again', moved: 'You wrote ahead' },
    pulse: { drag: ['🫀', 'Pulse Race', 'Race 3 hearts to the finish: right answers speed you up'], cones: ['🩻', 'Mystery X-rays', 'Flip an X-ray after every right answer'],
      banner: '🫀 PULSE RACE 🫀', piece: 'heart', name: 'heart', rivals: 'computer hearts', rivals2: 'computer players', goal: 'to the finish', boost: ['⚡', 'Adrenaline'], turbo: '💨 Second wind', lift: ['X-ray', 'X-rays', 'X-ray'],
      lane: '#45202c', line: '#ffc2d244', fin: CHECK, start: '🫀 Start the race', again: '🫀 Race again', moved: 'You moved ahead' }
  };
  var LIFTSVG = { cone: 'cone', toolbox: 'toolbox', 'ballot box': 'ballot', suitcase: 'suitcase', crate: 'crate', cube: 'cube', pod: 'pod', 'case file': 'folder', card: 'card', 'X-ray': 'xray' };
  function theme(k) { return THEMES[k] || THEMES.cars; }
  function isCar(T) { return T.piece === 'car'; }
  function pieces(T) { return isCar(T) ? CARS : COLORS.map(function (c) { return [c[0].toLowerCase(), c[0], c[1]]; }); }
  function pieceSvg(T, id, label) {
    var list = pieces(T), c = list.filter(function (x) { return x[0] === id; })[0] || list[0];
    var inner = isCar(T) ? DRAW[c[0]](c[2]) : PIECE[T.piece](c[2]);
    return '<svg viewBox="' + (isCar(T) ? '0 -12 200 106' : '0 0 100 100') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(label || c[1] + (isCar(T) ? '' : ' ' + T.name)) + '" style="width:100%;display:block">' + inner + '</svg>';
  }
  function pieceName(T, p) { return isCar(T) ? p[1] : p[1]; }
  function liftSvg(T) { return '<svg viewBox="0 0 100 120" style="width:100%" aria-hidden="true">' + LIFT[LIFTSVG[T.lift[0]] || 'cone']() + '</svg>'; }

  /* ---------- look: the site's own colors ---------- */
  var CSS = '' +
    '.ka{--ka-card:var(--k-surface,var(--card,#1b1e3a));--ka-card2:var(--k-surface2,var(--card2,var(--bg2,#232749)));--ka-ink:var(--k-ink,var(--ink,#eef0fa));--ka-mute:var(--k-mute,var(--mute,#a4aaca));--ka-line:var(--k-line,var(--line,#353a62));' +
    '--ka-acc:var(--k-accent,var(--accent,var(--acc,var(--purple,#a685f2))));--ka-accink:var(--k-accent-ink,var(--accink,#140c2e));--ka-good:var(--k-good,var(--good,#3ecf8e));--ka-bad:var(--k-bad,var(--bad,#f2668b));' +
    '--ka-goodbg:var(--k-good-bg,var(--goodbg,rgba(62,207,142,.15)));--ka-badbg:var(--k-bad-bg,var(--badbg,rgba(242,102,139,.15)));--ka-goodink:var(--k-good-ink,var(--goodink,var(--ink,#b6f5d6)));--ka-badink:var(--k-bad-ink,var(--badink,var(--ink,#ffd0dc)));color:var(--ka-ink);max-width:1100px;margin:0 auto}' +
    '.ka-card{background:var(--ka-card);border:1px solid var(--ka-line);border-radius:16px;padding:18px;margin:0 0 14px}' +
    '.ka-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px}.ka-top h2{margin:0;font-size:clamp(22px,3vw,28px);flex:1 1 200px}.ka-meta{font-size:15px;font-weight:700;color:var(--ka-mute)}' +
    '.ka p,.ka li{font-size:17px;line-height:1.5}.ka-mute{color:var(--ka-mute)}.ka-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '.ka-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 18px;border-radius:10px;font-weight:700;font-size:17px;line-height:1.2;font-family:inherit;text-decoration:none;cursor:pointer;border:2px solid var(--ka-line);background:transparent;color:var(--ka-ink)}' +
    '.ka-btn:hover{border-color:var(--ka-acc)}.ka-btn.pri{background:var(--ka-acc);border-color:var(--ka-acc);color:var(--ka-accink)}.ka-btn.pri:hover{filter:brightness(1.08)}' +
    '.ka-btn.ter{border-color:transparent;color:var(--ka-mute);padding-left:8px;padding-right:8px}.ka-btn.ter:hover{color:var(--ka-ink);text-decoration:underline}' +
    '.ka-btn:focus-visible,.ka-opt:focus-visible,.ka-cone:focus-visible,.ka-slot:focus-visible,.ka-nitro:focus-visible{outline:3px solid var(--ka-acc);outline-offset:2px}' +
    '.ka-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px}.ka-grow{flex:1 1 auto}' +
    '.ka-spk{min-height:44px;padding:4px 12px;border-radius:10px;border:2px solid var(--ka-line);background:transparent;color:var(--ka-ink);font-weight:700;font-size:15px;line-height:1;font-family:inherit;cursor:pointer}.ka-spk:hover{border-color:var(--ka-acc)}' +
    '.ka-qt{font-size:clamp(20px,2.4vw,24px);font-weight:700;line-height:1.4;margin:4px 0 12px}' +
    '.ka-pic{text-align:center;margin:0 0 10px}.ka-pic img,.ka-pic svg{max-width:100%;max-height:240px;border-radius:10px}' +
    '.ka-pic .pgs{max-width:min(100%,520px);margin:0 auto 10px;text-align:left}.ka-pic .pgi img,.ka-pic .pgi svg{max-width:none;max-height:none;border-radius:0}' +   /* photo frames with labels on them (Algebra 1 picture problems) keep their own shape: never squeeze the photo (2026-12-14) */
    '.ka-opt{display:flex;gap:14px;align-items:center;width:100%;min-height:52px;text-align:left;margin:0 0 8px;padding:12px 14px;border:2px solid var(--ka-line);border-radius:12px;background:var(--ka-card2);color:var(--ka-ink);font-size:17px;line-height:1.4;font-family:inherit;cursor:pointer}' +
    '.ka-opt:hover:not([disabled]){border-color:var(--ka-acc)}.ka-opt[disabled]{cursor:default}.ka-opt .ka-l{flex:0 0 32px;height:32px;border-radius:50%;border:2px solid var(--ka-line);display:flex;align-items:center;justify-content:center;font-weight:800}' +
    '.ka-opt .ka-mk{margin-left:auto;font-weight:800;white-space:nowrap}.ka-opt.ok{border-color:var(--ka-good);background:var(--ka-goodbg)}.ka-opt.no{border-color:var(--ka-bad);background:var(--ka-badbg)}' +
    '.ka-fb{border-radius:12px;padding:12px 16px;margin:8px 0 4px;border-left:6px solid;font-size:17px;line-height:1.5}.ka-fb.ok{background:var(--ka-goodbg);border-color:var(--ka-good);color:var(--ka-goodink)}.ka-fb.no{background:var(--ka-badbg);border-color:var(--ka-bad);color:var(--ka-badink)}' +
    '.ka-fb b.h{display:block;font-size:18px;margin-bottom:2px}.ka-note{font-weight:800;margin-bottom:4px}' +
    /* the race: a strip of 4 lanes above the question (phones), or a tall track beside it that stays on screen (wide screens) */
    '.ka-game{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}.ka-side{position:sticky;top:0;z-index:3;background:var(--k-bg,var(--bg,#12142a));padding:4px 0}' +
    '.ka-track{border-radius:14px;overflow:hidden;background:#1d2230;border:2px solid #0006}.ka-ban{padding:4px 8px;background:#11162a;color:#fff;font-weight:900;letter-spacing:.1em;font-size:12px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ka-lanes{display:block}.ka-lane{position:relative;height:40px;border-bottom:2px dashed var(--ka-ln,#ffffff40);background-color:var(--ka-lb,#3a3d46)}.ka-lane:last-child{border-bottom:0}' +
    '.ka-lane .cr{position:absolute;top:3px;width:58px;left:calc(58px + (100% - 130px) * var(--p) / 100);transition:left .9s cubic-bezier(.3,.9,.4,1),bottom .9s cubic-bezier(.3,.9,.4,1)}.ka-sq .ka-lane .cr{width:34px}' +
    '.ka-lane .nm{position:absolute;left:6px;top:1px;font-size:12px;font-weight:700;color:#fff;z-index:2;text-shadow:0 1px 2px #000}.ka-lane.me .nm{font-weight:900;color:#ffe27a}' +
    '.ka-fin{position:absolute;right:0;top:0;bottom:0;width:10px;opacity:.9}' +
    '.ka-grid .ka-lane{background-image:linear-gradient(#8fd3ff22 1px,transparent 1px),linear-gradient(90deg,#8fd3ff22 1px,transparent 1px);background-size:14px 14px}' +
    '.ka-stars .ka-lane{background-image:radial-gradient(#ffffff99 1px,transparent 1.5px),radial-gradient(#ffffff55 1px,transparent 1.5px);background-size:53px 47px,31px 59px;background-position:7px 3px,19px 23px}' +
    '.ka-ruled .ka-lane{background-image:repeating-linear-gradient(0deg,#8fb3ff2a 0 1px,transparent 1px 12px)}' +
    '.ka-strip{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.ka-strip .ka-mute{font-size:14px;flex:1 1 140px}' +
    '@media (min-width:900px){.ka-game{grid-template-columns:minmax(0,1fr) 300px}.ka-side{top:12px;order:2}.ka-lanes{display:flex;height:330px}.ka-lane{flex:1;height:auto;border-bottom:0;border-right:2px dashed var(--ka-ln,#ffffff40)}.ka-lane:last-child{border-right:0}' +
    '.ka-lane .cr{left:50%;top:auto;width:62px;bottom:calc((100% - 92px) * var(--p) / 100 + 22px);transform:translateX(-50%)}.ka-sq .ka-lane .cr{width:44px}.ka-turn .ka-lane .cr svg{transform:rotate(-90deg)}.ka-turn:not(.ka-sq) .ka-lane .cr{bottom:calc((100% - 120px) * var(--p) / 100 + 40px)}' +
    '.ka-lane .nm{left:0;right:0;top:auto;bottom:3px;text-align:center;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px}.ka-fin{left:0;right:0;top:0;bottom:auto;width:auto;height:10px}' +
    '.ka-side .ka-strip .ka-mute{flex-basis:100%}.ka-results .ka-lanes{height:240px}}' +
    '.ka-boost{animation:kaboost .6s}@keyframes kaboost{50%{filter:drop-shadow(0 0 10px #ffb347)}}.ka-stall{animation:kastall .5s}@keyframes kastall{25%{margin-left:-4px}75%{margin-left:4px}}' +
    '.ka-nitro{font:inherit;font-weight:800;min-height:44px;border-radius:12px;padding:8px 14px;border:3px solid var(--ka-line);background:var(--ka-card2);color:var(--ka-ink);cursor:pointer}.ka-nitro[aria-pressed=true]{border-color:#ff8a1f;background:#ff8a1f33}.ka-nitro[disabled]{opacity:.55;cursor:default}' +
    '.ka-cones{display:flex;gap:18px;justify-content:center;margin:12px 0}.ka-cone{background:none;border:0;cursor:pointer;width:100px;padding:0;color:var(--ka-ink);transition:transform .2s}.ka-cone:hover:not([disabled]){transform:translateY(-6px)}.ka-cone[disabled]{cursor:default}' +
    '.ka-cone .pr{font-size:24px;font-weight:900;text-align:center;min-height:36px}.ka-cone.up svg{transform:translateY(-30px) rotate(-12deg);transition:transform .5s}' +
    '.ka-board{display:grid;gap:6px}.ka-board div{display:flex;gap:10px;align-items:center;background:var(--ka-card2);border-radius:10px;padding:6px 10px}.ka-board .me{outline:2px solid var(--ka-acc)}.ka-board b{margin-left:auto;font-size:20px}.ka-board .pc{width:56px;flex:none}.ka-sq.ka-board .pc{width:34px}' +
    '.ka-split{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:14px;align-items:start}.ka-split>.ka-card:last-child{position:sticky;top:12px}' +
    '.ka-gar{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}.ka-slot{background:var(--ka-card2);border:2px solid var(--ka-line);border-radius:12px;padding:6px;text-align:center;cursor:pointer;color:var(--ka-ink);font-size:14px;line-height:1.3;font-family:inherit}.ka-slot[aria-pressed=true]{border-color:var(--ka-acc);outline:2px solid var(--ka-acc)}' +
    '.ka-sq.ka-gar{grid-template-columns:repeat(auto-fill,minmax(84px,1fr))}.ka-sq .ka-slot svg{max-width:52px;margin:0 auto}' +
    '@media (max-width:640px){.ka-split{grid-template-columns:1fr}.ka-split>.ka-card:last-child{position:static}.ka-opt{flex-wrap:wrap;gap:6px 12px}.ka-opt>span:nth-child(2){flex:1 1 0;min-width:0}.ka-opt .ka-mk{flex-basis:100%;margin-left:44px}.ka-tip{display:none}.ka-card{padding:14px}.ka-lane{height:34px}.ka-lane .cr{width:48px}.ka-sq .ka-lane .cr{width:28px}.ka-cone{width:84px}.ka-row .ka-btn{flex:1 1 auto}}' +
    '@media (prefers-reduced-motion:reduce){.ka-lane .cr,.ka-cone,.ka-cone.up svg{transition:none}.ka-boost,.ka-stall{animation:none}}';
  function css() { if (document.getElementById('ka-css')) return; var s = document.createElement('style'); s.id = 'ka-css'; s.textContent = CSS; document.head.appendChild(s); }

  var myPiece = {}, dragLv = 1;      // this visit only

  function mount(el, o) {
    css(); hush(); o = o || {};
    var T = theme(o.theme), back = o.back || ['#', 'Home'], game = o.game === 'cones' ? 'cones' : 'drag', G = T[game], name = G[0] + ' ' + G[1];
    var plist = pieces(T), pick1 = myPiece[o.theme || 'cars'] || plist[0][0], wrapCls = (isCar(T) ? '' : ' ka-sq') + (T.turn === false || !isCar(T) && /button|pin|glass|heart|tag/.test(T.piece) ? '' : ' ka-turn');
    function spk(id) { return o.readAloud && window.speechSynthesis ? '<button type="button" class="ka-spk" data-ka-say="' + id + '" aria-label="Read aloud">🔊 <span>Read Aloud</span></button>' : ''; }
    function wireSay() { [].forEach.call(el.querySelectorAll('[data-ka-say]'), function (b) { b.onclick = function () { var t = el.querySelector('#' + b.getAttribute('data-ka-say')); if (t) say(plain(t.innerHTML.replace(/<button[\s\S]*?<\/button>/g, ''))); }; }); }
    function retLink() { return '<a class="ka-btn ter" href="' + esc(back[0]) + '">← Return to ' + esc(back[1]) + '</a>'; }
    if (!o.items || !o.items.filter(function (x) { return x && x.c && x.c.length > 1; }).length) {
      el.innerHTML = '<div class="ka"><div class="ka-card"><h2>' + name + '</h2><p>There are no questions to play with here yet' + (window.ASLF ? ' (or your teacher hasn’t opened them)' : '') + '.</p><div class="ka-row">' + retLink() + '</div></div></div>'; return;
    }
    var pickWord = isCar(T) ? 'car' : T.name;
    function picker() {
      return '<p style="margin-bottom:6px"><b>Pick your ' + esc(pickWord) + ':</b></p><div class="ka-gar' + wrapCls + '" role="group" aria-label="Pick your ' + esc(pickWord) + '">' + plist.map(function (c) { return '<button type="button" class="ka-slot" data-id="' + c[0] + '" aria-pressed="' + (c[0] === pick1) + '">' + pieceSvg(T, c[0]) + '<div>' + esc(c[1]) + '</div></button>'; }).join('') + '</div>';
    }
    function wirePicker() { [].forEach.call(el.querySelectorAll('.ka-slot'), function (b) { b.onclick = function () { pick1 = myPiece[o.theme || 'cars'] = b.getAttribute('data-id'); [].forEach.call(el.querySelectorAll('.ka-slot'), function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }; }); }
    var keyH = null;
    function keys(fn) { if (keyH) document.removeEventListener('keydown', keyH); keyH = null; if (!fn) return; keyH = function (e) { if (!el.isConnected || !el.querySelector('.ka')) { document.removeEventListener('keydown', keyH); keyH = null; return; } fn(e); }; document.addEventListener('keydown', keyH); }
    /* ask one question in box; onAnswer(ok) after a choice */
    function ask(box, q, label, onAnswer) {
      box.innerHTML = '<div id="ka-read">' + (q.pic ? '<div class="ka-pic">' + (/^\s*</.test(q.pic) ? q.pic : '<img src="' + esc(q.pic) + '" alt="">') + '</div>' : '') +
        (label ? '<div class="ka-meta">' + label + '</div>' : '') + '<div class="ka-qt">' + q.q + '</div>' +
        '<div role="group" aria-label="Answer choices">' + q.c.map(function (c, i) { return '<button type="button" class="ka-opt" data-i="' + i + '"><span class="ka-l" aria-hidden="true">' + 'ABCDEFGH'[i] + '</span><span>' + c + '</span><span class="ka-mk"></span></button>'; }).join('') + '</div></div>' +
        '<div class="ka-row" style="margin-top:4px">' + spk('ka-read') + '<span class="ka-mute ka-tip" style="font-size:14px">Tip: press 1 to ' + q.c.length + ' to answer.</span></div><div class="ka-after"></div>';
      wireSay();
      var done = false, btns = box.querySelectorAll('.ka-opt');
      function choose(pickI) {
        if (done) return; done = true; hush(); keys(null);
        var ok = pickI === q.a;
        [].forEach.call(btns, function (b, i) { b.disabled = true; if (i === q.a) { b.classList.add('ok'); b.querySelector('.ka-mk').textContent = '✓ Right answer'; } else if (i === pickI) { b.classList.add('no'); b.querySelector('.ka-mk').textContent = '✗ Your pick'; } });
        var rightWhy = q.why || q.whys[q.a] || '';
        box.querySelector('.ka-after').innerHTML = '<div class="ka-fb ' + (ok ? 'ok' : 'no') + '" id="ka-fbk" role="status">' + (ok ? '<b class="h">✓ Right!</b>' + (rightWhy ? rightWhy : '') :
          '<b class="h">✗ Not quite.</b>You picked <b>' + q.c[pickI] + '</b>' + (q.whys[pickI] ? ': ' + q.whys[pickI] : '.') + '<br>The answer is <b>' + q.c[q.a] + '</b>' + (rightWhy ? ': ' + rightWhy : '.')) + '</div>';
        if (typeof o.onAnswer === 'function') try { o.onAnswer(q.src, ok); } catch (e) {}
        onAnswer(ok, box.querySelector('.ka-after'));
      }
      [].forEach.call(btns, function (b) { b.onclick = function () { choose(+b.getAttribute('data-i')); }; });
      keys(function (e) { var n = +e.key; if (n >= 1 && n <= q.c.length && !e.altKey && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) { e.preventDefault(); choose(n - 1); } });
    }
    function nextBtn(after, label, fn) {
      var r = document.createElement('div'); r.className = 'ka-row'; r.innerHTML = '<span class="ka-grow"></span><button type="button" class="ka-btn pri">' + label + '</button>';
      after.appendChild(r); var b = r.querySelector('button'); b.onclick = fn; setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
    function results(head, bodyHtml, again) {
      keys(null); var O = T[game === 'drag' ? 'cones' : 'drag'];
      el.innerHTML = '<div class="ka ka-results"><div class="ka-card"><h2 style="margin-top:0">' + head + '</h2>' + bodyHtml +
        '<div class="ka-row"><button type="button" class="ka-btn pri" id="ka-again">' + again + '</button>' +
        (o.other ? '<a class="ka-btn" href="' + esc(o.other) + '">' + O[0] + ' Try ' + esc(O[1]) + '</a>' : '') + retLink() + '</div></div></div>';
      el.querySelector('#ka-again').onclick = function () { mount(el, o); };
      setTimeout(function () { var b = el.querySelector('#ka-again'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 120);
    }
    var titleBit = o.title ? '<div class="ka-meta">' + esc(o.title) + '</div>' : '';
    function rivalsOf(n) { return shuffle(plist.filter(function (c) { return c[0] !== pick1; })).slice(0, n); }

    /* ============ the race (Drag Strip and its themed versions) ============ */
    if (game === 'drag') {
      var lv = dragLv, qs = pick(o.items, 24), i = 0, streak = 0, nitro = false, right = 0, me, bots;
      var setup = function () { bots = rivalsOf(3).map(function (c, k) { return { id: c[0], name: c[1], pos: 0, sp: 6.2 + lv * 0.9 + k * 0.5 }; }); me = { id: pick1, name: 'You', pos: 0 }; };
      var track = function () {
        return '<div class="ka-track' + wrapCls + (T.grid ? ' ka-grid' : '') + (T.stars ? ' ka-stars' : '') + (T.ruled ? ' ka-ruled' : '') + '" style="--ka-lb:' + T.lane + ';--ka-ln:' + T.line + '"><div class="ka-ban" aria-hidden="true">' + esc(T.banner) + '</div><div class="ka-lanes">' +
          [me].concat(bots).map(function (c, k) { return '<div class="ka-lane' + (c === me ? ' me' : '') + '"><span class="nm">' + esc(c === me ? '⭐ You' : c.name) + '</span><div class="ka-fin" style="background:' + T.fin + '"></div><div class="cr" data-c="' + k + '" style="--p:' + Math.min(100, c.pos).toFixed(1) + '">' + pieceSvg(T, c.id, c === me ? 'You' : c.name + ' ' + (T.name || 'car')) + '</div></div>'; }).join('') + '</div></div>';
      };
      var move = function () { [me].concat(bots).forEach(function (c, k) { var e = el.querySelector('[data-c="' + k + '"]'); if (e) e.style.setProperty('--p', Math.min(100, c.pos).toFixed(1)); }); };
      var standing = function () { var all = [me].concat(bots).sort(function (a, b) { return b.pos - a.pos; }); return all.indexOf(me) + 1; };
      var B = T.boost[0] + ' ' + T.boost[1];
      var draw = function () {
        el.innerHTML = '<div class="ka"><div class="ka-top"><h2>' + name + '</h2><span class="ka-meta">Question ' + (i + 1) + ' · Level ' + lv + ' · 🔥 Streak ' + streak + '</span></div>' + titleBit +
          '<div class="ka-game"><aside class="ka-side" aria-label="The race">' + track() +
          '<div class="ka-strip"><button type="button" class="ka-nitro" id="ka-nitro" aria-pressed="' + nitro + '">' + B + ' ' + (nitro ? 'ON' : 'off') + '</button><span class="ka-mute">' + esc(T.boost[1]) + ': right = a big jump, wrong = you stall.</span></div>' +
          '<p class="ka-sr">You are in place ' + standing() + ' of 4.</p></aside>' +
          '<div><div class="ka-card" id="ka-q"></div><div class="ka-row">' + retLink() + '</div></div></div></div>';
        var nb = el.querySelector('#ka-nitro');
        nb.onclick = function () { if (el.querySelector('.ka-fb')) return; nitro = !nitro; nb.setAttribute('aria-pressed', String(nitro)); nb.textContent = B + ' ' + (nitro ? 'ON' : 'off'); };
        ask(el.querySelector('#ka-q'), qs[i], '', function (ok, after) {
          var meEl = el.querySelector('.ka-lane.me .cr'), note;
          if (ok) { right++; streak++; var step = 9 + (nitro ? 11 : 0) + (streak >= 3 ? 6 : 0); me.pos += step; if (meEl) meEl.classList.add('ka-boost'); note = (nitro ? B + '! ' : '') + (streak >= 3 ? T.turbo + ' (' + streak + ' in a row)! ' : '') + T.moved + ' ' + step + '.'; }
          else { streak = 0; me.pos += nitro ? 0 : 2; if (meEl) meEl.classList.add('ka-stall'); note = nitro ? '💨 Stalled! The ' + T.boost[1] + ' backfired.' : 'Slow going…'; }
          bots.forEach(function (b) { b.pos += Math.max(2, b.sp + rnd(-3.5, 3.5)); });
          nitro = false; nb.disabled = true; nb.setAttribute('aria-pressed', 'false'); nb.textContent = B + ' off'; move();
          var fb = after.querySelector('.ka-fb'); if (fb) fb.insertAdjacentHTML('afterbegin', '<div class="ka-note">' + note + ' You are in place ' + standing() + ' of 4.</div>');
          var over = [me].concat(bots).some(function (c) { return c.pos >= 100; }) || i + 1 >= qs.length;
          nextBtn(after, over ? '🏁 See the finish' : 'Next ➜', function () { i++; if (over) finish(); else draw(); });
        });
      };
      var finish = function () {
        var place = standing(), win = place === 1; if (win) dragLv = Math.min(5, lv + 1);
        results(win ? '🏆 You won!' : ['', '', '🥈 2nd place', '🥉 3rd place', '4th place'][place], '<div style="max-width:520px">' + track() + '</div><p><b>' + right + ' right out of ' + i + '</b> questions.' + (win ? ' Next race: level ' + dragLv + ' (faster ' + esc(T.rivals.replace(/^computer /, '')) + ').' : ' Get 3 right in a row for ' + esc(T.turbo.replace(/^\S+ /, '')) + '!') + '</p>', T.again);
      };
      el.innerHTML = '<div class="ka"><div class="ka-card" id="ka-intro"><div class="ka-top"><h2>' + name + '</h2>' + spk('ka-intro') + '</div>' + titleBit +
        '<p>Race 3 ' + esc(T.rivals) + ' ' + esc(T.goal) + '. Every <b>right answer</b> moves you forward. Get <b>3 in a row</b> for ' + esc(T.turbo) + '.</p><p><b>' + B + ':</b> turn it on before you answer. Right = a big jump. Wrong = you stall.</p>' +
        '<p class="ka-mute">Level ' + lv + '. Win a race and the next one is faster. Every answer shows why.</p>' + picker() +
        '<div class="ka-row"><button type="button" class="ka-btn pri" id="ka-go">' + T.start + '</button>' + retLink() + '</div></div></div>';
      wirePicker(); wireSay(); el.querySelector('#ka-go').onclick = function () { setup(); draw(); };
      return;
    }

    /* ============ the mystery lift (Mystery Cones and its themed versions) ============ */
    var L1 = T.lift[0], LN = T.lift[1], N = 10, cq = pick(o.items, N), ci = 0, cright = 0, cme, pl;
    N = cq.length;
    var PRIZES = [[30, '+10', function (p) { p.s += 10; }], [24, '+25', function (p) { p.s += 25; }], [12, '+50', function (p) { p.s += 50; }], [10, '×2', function (p) { p.s *= 2; }],
      [9, 'Lose half', function (p) { p.s = Math.floor(p.s / 2); }], [9, 'Swap with the leader', null], [6, 'Empty', function () {}]];
    var csetup = function () { cme = { id: pick1, name: 'You', s: 0, me: true }; pl = [cme].concat(rivalsOf(3).map(function (c) { return { id: c[0], name: c[1], s: 0 }; })); };
    var leader = function (p) { return pl.filter(function (x) { return x !== p; }).sort(function (a, b) { return b.s - a.s; })[0]; };
    var apply = function (p, pr) { if (pr[2]) { pr[2](p); return pr[1]; } var Ld = leader(p); if (!Ld || Ld.s <= p.s) { p.s += 10; return 'Swap… already ahead! +10'; } var t = p.s; p.s = Ld.s; Ld.s = t; return 'Swapped with ' + (Ld.me ? 'YOU' : Ld.name) + '!'; };
    var board = function () { return '<div class="ka-board' + wrapCls + '" aria-label="Scores">' + pl.slice().sort(function (a, b) { return b.s - a.s; }).map(function (p) { return '<div' + (p.me ? ' class="me"' : '') + '><span class="pc">' + pieceSvg(T, p.id, p.me ? 'You' : p.name) + '</span><span>' + esc(p.me ? '⭐ You' : p.name) + '</span><b>' + p.s + '</b></div>'; }).join('') + '</div>'; };
    var an = /^[aeiouAEIOUX]/.test(L1) ? 'an' : 'a';
    var cdraw = function () {
      if (ci >= N) return cfinish();
      el.innerHTML = '<div class="ka"><div class="ka-top"><h2>' + name + '</h2><span class="ka-meta">Question ' + (ci + 1) + ' of ' + N + '</span></div>' + titleBit +
        '<div class="ka-split"><div class="ka-card" id="ka-q"></div><div class="ka-card">' + board() + '<p class="ka-mute" style="font-size:15px;margin:8px 0 0">🎯 Accuracy: <b>' + cright + ' of ' + ci + '</b> right (separate from points)</p><div id="ka-feed" style="font-size:15px;margin-top:6px"></div></div></div><div class="ka-row">' + retLink() + '</div></div>';
      ask(el.querySelector('#ka-q'), cq[ci], '', function (ok, after) {
        var feed = [];
        pl.forEach(function (p) { if (p.me || Math.random() > 0.68) return; feed.push('• ' + esc(p.name) + ': ' + esc(apply(p, weighted(PRIZES)))); });
        var fin = function () { el.querySelector('#ka-feed').innerHTML = feed.join('<br>'); var b = el.querySelector('.ka-board'); if (b) b.outerHTML = board(); nextBtn(after, ci + 1 < N ? 'Next ➜' : '🏁 Final scores', function () { ci++; cdraw(); }); };
        if (!ok) { fin(); return; }
        cright++;
        var c = document.createElement('div');
        c.innerHTML = '<p style="text-align:center;font-weight:800;margin:10px 0 0">' + G[0] + ' Pick ' + an + ' ' + esc(L1) + '!</p><div class="ka-cones">' + [0, 1, 2].map(function (k) { return '<button type="button" class="ka-cone" data-k="' + k + '" aria-label="' + esc(L1.charAt(0).toUpperCase() + L1.slice(1)) + ' ' + (k + 1) + '"><div class="pr" aria-live="polite"></div>' + liftSvg(T) + '</button>'; }).join('') + '</div>';
        after.appendChild(c);
        try { c.querySelector('.ka-cone').focus({ preventScroll: true }); } catch (e) {}
        [].forEach.call(c.querySelectorAll('.ka-cone'), function (b) { b.onclick = function () {
          var picks = [weighted(PRIZES), weighted(PRIZES), weighted(PRIZES)], k = +b.getAttribute('data-k'), msg = apply(cme, picks[k]);
          [].forEach.call(c.querySelectorAll('.ka-cone'), function (x, j) { x.disabled = true; x.classList.add('up'); x.querySelector('.pr').textContent = picks[j][1]; x.style.opacity = j === k ? 1 : 0.45; });
          feed.unshift('<b>⭐ You: ' + esc(msg) + '</b>'); fin();
        }; });
      });
    };
    var cfinish = function () {
      var all = pl.slice().sort(function (a, b) { return b.s - a.s; }), place = all.indexOf(cme) + 1, win = place === 1;
      results(win ? '🏆 You won!' : ['', '', '🥈 2nd place', '🥉 3rd place', '4th place'][place], board() + '<p>🎯 Accuracy: <b>' + cright + ' of ' + N + ' right (' + Math.round(cright / N * 100) + '%)</b>. Points depend on the ' + esc(LN) + ' and luck; accuracy shows what you know.' + (win ? '' : ' More right answers = more ' + esc(LN) + '!') + '</p>', G[0] + ' Play again');
    };
    el.innerHTML = '<div class="ka"><div class="ka-card" id="ka-intro"><div class="ka-top"><h2>' + name + '</h2>' + spk('ka-intro') + '</div>' + titleBit +
      '<p>' + N + ' questions against 3 ' + esc(T.rivals2) + '. Every <b>right answer</b> lets you open one of 3 ' + esc(LN) + '. Inside could be:</p><ul><li><b>+10, +25, or +50</b> points</li><li><b>×2</b>: double your points</li><li><b>Lose half</b> 😬</li><li><b>Swap with the leader</b>: trade scores with whoever is ahead</li></ul>' +
      '<p class="ka-mute">The ' + esc(T.rivals2) + ' open ' + esc(LN) + ' too. Every answer shows why.</p>' + picker() +
      '<div class="ka-row"><button type="button" class="ka-btn pri" id="ka-go">' + G[0] + ' Start</button>' + retLink() + '</div></div></div>';
    wirePicker(); wireSay(); el.querySelector('#ka-go').onclick = function () { csetup(); cdraw(); };
  }

  /* KARC.tile(theme, game) → { icon, name, sub } for a site's game tiles */
  function tile(k, g) { var x = theme(k)[g === 'cones' ? 'cones' : 'drag']; return { icon: x[0], name: x[1], sub: x[2] }; }
  window.KARC = { mount: mount, tile: tile, themes: Object.keys(THEMES) };
})();
