/* Arcade for the Illinois permit course (asl.cool/dmv, 2026-12-09, Colleen: "Yes, build all three").
   🏎️ Drag Strip (#/drag): race 3 computer cars; right answers drive you, 3 in a row = turbo, Nitro is a risk.
   🎁 Mystery Cones (#/cones): every right answer lifts a traffic cone (points, double, lose half, swap with the leader).
   🚗 My Garage (#/garage): tokens from every game buy mystery key boxes; 24 cars to collect.
   Questions are the course's own (469, English or Spanish), with missed and due ones mixed in; every answer shows the rule and the page.
   The cars are everyday vehicles drawn here in code (Colleen 2026-12-09: no car care / how cars work in this course). */
(function () {
  'use strict';
  function K() { return window.PERMIT_KIT; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function weighted(list) { var tot = list.reduce(function (t, x) { return t + x[0]; }, 0), r = Math.random() * tot; for (var i = 0; i < list.length; i++) { r -= list[i][0]; if (r < 0) return list[i]; } return list[list.length - 1]; }

  // ============================== the cars (side view, facing right) ==============================
  var WIN = '#bfe3ff';
  function wheel(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1d1f26"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.48) + '" fill="#c9ced8"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.16) + '" fill="#6b7180"/>'; }
  function poly(p, f, extra) { return '<polygon points="' + p + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function lights(xf, xb, y) { return '<rect x="' + (xf - 6) + '" y="' + y + '" width="7" height="6" rx="2" fill="#ffe27a"/><rect x="' + xb + '" y="' + y + '" width="6" height="6" rx="2" fill="#ff5b5b"/>'; }
  function body(o) {      // o: {x, y, w, h, rx, c}
    return '<rect x="' + o.x + '" y="' + o.y + '" width="' + o.w + '" height="' + o.h + '" rx="' + (o.rx || 10) + '" fill="' + o.c + '"/>';
  }
  var DRAW = {
    sedan: function (c) { return poly('58,52 76,30 128,30 150,52', c) + poly('66,50 80,34 101,34 101,50', WIN) + poly('105,50 105,34 126,34 141,50', WIN) + body({ x: 18, y: 50, w: 166, h: 28, c: c }) + lights(184, 18, 56) + wheel(52, 78, 14) + wheel(150, 78, 14); },
    hatch: function (c) { return poly('48,52 66,30 136,30 160,52', c) + poly('56,50 70,34 104,34 104,50', WIN) + poly('108,50 108,34 133,34 151,50', WIN) + body({ x: 24, y: 50, w: 150, h: 28, c: c }) + lights(174, 24, 56) + wheel(56, 78, 14) + wheel(144, 78, 14); },
    coupe: function (c) { return poly('70,54 92,34 126,34 152,54', c) + poly('80,52 95,38 124,38 142,52', WIN) + body({ x: 14, y: 52, w: 174, h: 24, rx: 12, c: c }) + lights(188, 14, 57) + wheel(50, 76, 14) + wheel(152, 76, 14); },
    wagon: function (c) { return poly('40,52 56,30 160,30 172,52', c) + poly('48,50 60,34 96,34 96,50', WIN) + poly('100,50 100,34 132,34 132,50', WIN) + poly('136,50 136,34 158,34 165,50', WIN) + body({ x: 18, y: 50, w: 166, h: 28, c: c }) + lights(184, 18, 56) + wheel(52, 78, 14) + wheel(150, 78, 14); },
    suv: function (c) { return poly('36,48 50,24 166,24 176,48', c) + poly('44,46 55,28 98,28 98,46', WIN) + poly('102,46 102,28 140,28 140,46', WIN) + poly('144,46 144,28 162,28 168,46', WIN) + body({ x: 16, y: 46, w: 170, h: 34, c: c }) + lights(186, 16, 54) + wheel(52, 80, 16) + wheel(150, 80, 16); },
    minivan: function (c) { return poly('26,46 50,20 170,20 178,46', c) + poly('34,44 52,24 92,24 92,44', WIN) + poly('96,44 96,24 132,24 132,44', WIN) + poly('136,44 136,24 166,24 172,44', WIN) + body({ x: 16, y: 44, w: 170, h: 36, c: c }) + lights(186, 16, 52) + wheel(50, 80, 15) + wheel(152, 80, 15); },
    pickup: function (c) { return poly('96,52 108,28 140,28 150,52', c) + poly('104,50 112,32 138,32 144,50', WIN) + body({ x: 14, y: 50, w: 174, h: 30, c: c }) + '<rect x="14" y="44" width="80" height="8" fill="' + c + '"/>' + lights(188, 14, 58) + wheel(48, 80, 15) + wheel(154, 80, 15); },
    van: function (c) { return body({ x: 16, y: 22, w: 170, h: 58, rx: 8, c: c }) + poly('150,24 178,24 186,52 150,52', WIN) + '<rect x="30" y="34" width="100" height="22" rx="4" fill="#ffffff33"/>' + lights(186, 16, 60) + wheel(50, 80, 15) + wheel(150, 80, 15); },
    mini: function (c) { return '<path d="M52,52 Q60,24 100,24 Q140,24 150,52 Z" fill="' + c + '"/><path d="M62,50 Q68,30 98,30 L98,50 Z" fill="' + WIN + '"/><path d="M102,50 L102,30 Q132,30 140,50 Z" fill="' + WIN + '"/>' + body({ x: 36, y: 50, w: 130, h: 28, rx: 14, c: c }) + lights(166, 36, 56) + wheel(64, 78, 14) + wheel(138, 78, 14); },
    crossover: function (c) { return poly('44,50 60,28 150,28 168,50', c) + poly('52,48 64,32 102,32 102,48', WIN) + poly('106,48 106,32 146,32 159,48', WIN) + body({ x: 18, y: 48, w: 166, h: 32, c: c }) + lights(184, 18, 56) + wheel(52, 80, 15) + wheel(150, 80, 15); },
    jeep: function (c) { return body({ x: 40, y: 24, w: 112, h: 30, rx: 4, c: c }) + '<rect x="48" y="28" width="40" height="20" fill="' + WIN + '"/><rect x="94" y="28" width="40" height="20" fill="' + WIN + '"/>' + body({ x: 22, y: 50, w: 160, h: 30, rx: 6, c: c }) + '<circle cx="18" cy="56" r="14" fill="#1d1f26"/>' + lights(182, 22, 56) + wheel(56, 82, 17) + wheel(150, 82, 17); },
    electric: function (c) { return DRAW.sedan(c) + '<path d="M96,56 L88,68 L96,68 L90,78 L104,62 L96,62 L102,56 Z" fill="#ffe27a"/>'; },
    taxi: function () { return DRAW.sedan('#f5c537') + '<rect x="88" y="20" width="30" height="11" rx="3" fill="#fff"/><text x="103" y="29" font-size="8" font-family="Arial" font-weight="900" text-anchor="middle" fill="#111">TAXI</text>' + '<rect x="22" y="62" width="158" height="5" fill="#111" opacity=".7"/>'; },
    police: function () { return DRAW.sedan('#f4f4f4') + '<rect x="18" y="58" width="166" height="12" fill="#1f2a44"/><rect x="92" y="22" width="11" height="8" rx="2" fill="#e33"/><rect x="104" y="22" width="11" height="8" rx="2" fill="#36f"/><text x="100" y="68" font-size="8" font-family="Arial" font-weight="900" text-anchor="middle" fill="#fff">POLICE</text>'; },
    ambulance: function () { return DRAW.van('#f4f4f4') + '<rect x="16" y="60" width="170" height="6" fill="#e33"/><rect x="66" y="32" width="8" height="24" fill="#e33"/><rect x="58" y="40" width="24" height="8" fill="#e33"/><rect x="40" y="16" width="10" height="7" fill="#e33"/><rect x="150" y="16" width="10" height="7" fill="#36f"/>'; },
    firetruck: function () { return body({ x: 8, y: 30, w: 186, h: 50, rx: 6, c: '#d8322f' }) + poly('160,32 186,32 194,56 160,56', WIN) + '<rect x="14" y="20" width="136" height="6" fill="#c9ced8"/>' + [24, 44, 64, 84, 104, 124].map(function (x) { return '<rect x="' + x + '" y="17" width="4" height="12" fill="#c9ced8"/>'; }).join('') + '<rect x="14" y="58" width="140" height="5" fill="#f5c537"/>' + lights(194, 8, 64) + wheel(38, 80, 15) + wheel(76, 80, 15) + wheel(164, 80, 15); },
    bus: function () { return body({ x: 6, y: 22, w: 190, h: 58, rx: 8, c: '#f5b700' }) + [14, 40, 66, 92, 118, 144].map(function (x) { return '<rect x="' + x + '" y="30" width="20" height="18" rx="2" fill="' + WIN + '"/>'; }).join('') + poly('172,28 192,28 196,52 172,52', WIN) + '<rect x="6" y="56" width="190" height="3" fill="#111"/><text x="90" y="70" font-size="9" font-family="Arial" font-weight="900" text-anchor="middle" fill="#111">SCHOOL BUS</text>' + lights(196, 6, 64) + wheel(40, 80, 15) + wheel(160, 80, 15); },
    convertible: function (c) { return '<path d="M118,50 L128,32 L132,32 L124,50 Z" fill="' + WIN + '"/><rect x="60" y="42" width="40" height="8" rx="3" fill="#7a4a2a"/>' + '<path d="M10,50 L30,48 L176,48 Q192,50 192,62 L192,76 L10,76 Z" fill="' + c + '"/><path d="M10,50 L2,44 L14,48 Z" fill="' + c + '"/><rect x="10" y="62" width="182" height="4" fill="#f4f4f4"/>' + lights(192, 10, 54) + wheel(48, 76, 14) + wheel(156, 76, 14); },
    mail: function () { return body({ x: 30, y: 18, w: 150, h: 62, rx: 6, c: '#f4f4f4' }) + poly('150,22 176,22 180,52 150,52', WIN) + '<rect x="30" y="52" width="150" height="6" fill="#d8322f"/><rect x="30" y="58" width="150" height="6" fill="#2f5bd8"/><rect x="60" y="28" width="60" height="18" rx="3" fill="#2f5bd8"/><text x="90" y="41" font-size="9" font-family="Arial" font-weight="900" text-anchor="middle" fill="#fff">MAIL</text>' + lights(180, 30, 66) + wheel(60, 80, 14) + wheel(152, 80, 14); },
    limo: function () { return poly('40,52 56,32 168,32 180,52', '#14161c') + [48, 76, 104, 132, 156].map(function (x, k) { return '<rect x="' + x + '" y="36" width="' + (k === 4 ? 16 : 24) + '" height="14" rx="2" fill="#4b5873"/>'; }).join('') + body({ x: 4, y: 50, w: 194, h: 26, c: '#14161c' }) + '<rect x="4" y="60" width="194" height="2" fill="#c9ced8"/>' + lights(198, 4, 55) + wheel(36, 76, 14) + wheel(170, 76, 14); },
    monster: function (c) { return '<g transform="translate(0,-26)">' + DRAW.pickup(c).replace(/<circle[^>]*\/>/g, '') + '</g><rect x="40" y="52" width="120" height="8" fill="#555"/>' + wheel(48, 76, 26) + wheel(154, 76, 26); },
    race: function (c) { return '<path d="M6,66 L40,52 L96,48 L120,36 L140,36 L150,50 L196,60 L196,74 L6,74 Z" fill="' + c + '"/><path d="M122,40 L138,40 L145,50 L118,50 Z" fill="' + WIN + '"/><rect x="2" y="44" width="16" height="5" fill="#111"/><rect x="8" y="48" width="4" height="16" fill="#111"/><circle cx="80" cy="62" r="9" fill="#fff"/><text x="80" y="66" font-size="11" font-family="Arial" font-weight="900" text-anchor="middle" fill="#111">7</text>' + wheel(40, 74, 14) + wheel(160, 74, 14); },
    camper: function (c) { return DRAW.van(c) + '<path d="M30,22 L60,6 L140,6 L140,22 Z" fill="#f4f4f4"/><rect x="16" y="54" width="170" height="5" fill="#ff9a3c"/><rect x="16" y="60" width="170" height="5" fill="#f5c537"/>'; },
    icecream: function () { var g = '#e8b923'; return '<defs><linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="' + g + '"/><stop offset="1" stop-color="#b8860b"/></linearGradient></defs>' +
      body({ x: 16, y: 24, w: 170, h: 56, rx: 8, c: 'url(#gold)' }) + poly('152,28 178,28 186,54 152,54', WIN) + '<rect x="36" y="32" width="70" height="22" rx="3" fill="#fff8dc"/><text x="71" y="47" font-size="9" font-family="Arial" font-weight="900" text-anchor="middle" fill="#b8860b">ICE CREAM</text>' +
      '<path d="M96,22 L104,2 L112,22 Z" fill="#d9a066"/><circle cx="104" cy="2" r="8" fill="#ff9ec7"/><circle cx="98" cy="-4" r="2" fill="#fff"/>' + lights(186, 16, 62) + wheel(50, 80, 15) + wheel(152, 80, 15); }
  };
  var RAR = { c: ['Common', '#9aa3b5'], r: ['Rare', '#4ab0f5'], e: ['Epic', '#a685f2'], l: ['Legendary', '#f5c537'] };
  var CARS = [   // id, name, rarity, drawing, color
    ['sedan', 'Blue Sedan', 'c', 'sedan', '#3b82f6'], ['hatch', 'Red Hatchback', 'c', 'hatch', '#ef4444'], ['minivan', 'Silver Minivan', 'c', 'minivan', '#b8bfcc'], ['pickup', 'Green Pickup', 'c', 'pickup', '#22a55b'],
    ['suv', 'Black SUV', 'c', 'suv', '#2a2d35'], ['coupe', 'Orange Coupe', 'c', 'coupe', '#ff8a1f'], ['wagon', 'Teal Wagon', 'c', 'wagon', '#14b8a6'], ['mini', 'Yellow Mini', 'c', 'mini', '#facc15'],
    ['crossover', 'White Crossover', 'c', 'crossover', '#eef0f4'], ['van', 'Delivery Van', 'c', 'van', '#a0703c'], ['jeep', 'Trail Jeep', 'c', 'jeep', '#6b8e23'], ['electric', 'Electric Car', 'c', 'electric', '#7c3aed'],
    ['taxi', 'Taxi', 'r', 'taxi'], ['police', 'Police Car', 'r', 'police'], ['ambulance', 'Ambulance', 'r', 'ambulance'], ['firetruck', 'Fire Truck', 'r', 'firetruck'],
    ['bus', 'School Bus', 'r', 'bus'], ['convertible', 'Vintage Convertible', 'r', 'convertible', '#e0475b'], ['mail', 'Mail Truck', 'r', 'mail'], ['limo', 'Limo', 'r', 'limo'],
    ['monster', 'Monster Truck', 'e', 'monster', '#8b5cf6'], ['race', 'Race Car', 'e', 'race', '#e11d48'], ['camper', 'Camper Van', 'e', 'camper', '#38bdf8'],
    ['icecream', 'Golden Ice Cream Truck', 'l', 'icecream']];
  var BYID = {}; CARS.forEach(function (c) { BYID[c[0]] = c; });
  function carSvg(id, opts) {
    var c = BYID[id] || CARS[0], o = opts || {}, inner = DRAW[c[3]](c[4] || '#888');
    if (o.locked) inner = '<g filter="url(#sil)">' + inner + '</g><defs><filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 .25 0 0 0 0 .27 0 0 0 0 .33 0 0 0 1 0"/></filter></defs>';
    return '<svg viewBox="0 -12 200 106" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(o.locked ? 'Locked car' : c[1]) + '" style="width:100%;display:block' + (o.flip ? ';transform:scaleX(-1)' : '') + '">' + inner + '</svg>';
  }
  window.PERMIT_CARS = { svg: carSvg, list: CARS };

  // ============================== shared ==============================
  var CSS = false;
  function css() {
    if (CSS) return; CSS = true; var st = document.createElement('style');
    st.textContent = '.sl .lane{position:relative;height:58px;border-bottom:2px dashed #ffffff40;background:#3a3d46}.sl .lane:first-child{border-radius:12px 12px 0 0}.sl .lane:last-child{border-radius:0 0 12px 12px;border-bottom:0}' +
      '.sl .lane .cr{position:absolute;top:6px;width:84px;transition:left .9s cubic-bezier(.3,.9,.4,1)}.sl .lane .nm{position:absolute;left:6px;top:2px;font-size:11px;opacity:.75;z-index:2}.sl .fin{position:absolute;right:0;top:0;bottom:0;width:12px;background:repeating-linear-gradient(0deg,#fff 0 6px,#111 6px 12px);opacity:.85}' +
      '.sl .me .nm{opacity:1;font-weight:800;color:var(--yellow)}.sl .boost{animation:slboost .6s}@keyframes slboost{50%{filter:drop-shadow(0 0 10px #ffb347)}}.sl .stall{animation:slstall .5s}@keyframes slstall{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}' +
      '.sl .nitro{font:inherit;font-weight:800;border-radius:12px;padding:8px 14px;border:3px solid var(--line);background:var(--card2);color:var(--ink);cursor:pointer}.sl .nitro.on{border-color:#ff8a1f;background:#ff8a1f33}' +
      '.cones{display:flex;gap:18px;justify-content:center;margin:14px 0}.cones button{background:none;border:0;cursor:pointer;width:110px;padding:0;transition:transform .2s}.cones button:hover{transform:translateY(-6px)}.cones button:disabled{cursor:default;transform:none}' +
      '.cones .pr{font-size:30px;font-weight:900;text-align:center;min-height:40px}.cones .up svg{transform:translateY(-40px) rotate(-12deg);transition:transform .5s}' +
      '.board{display:grid;gap:6px}.board div{display:flex;gap:10px;align-items:center;background:var(--card2);border-radius:10px;padding:6px 10px}.board .me{outline:2px solid var(--yellow)}.board b{margin-left:auto;font-size:20px}' +
      '.gar{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.gar .slot{background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:8px;text-align:center;cursor:pointer;color:inherit;font:inherit}.gar .slot.fav{outline:3px solid var(--yellow)}' +
      '.gar .rar{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.5px}.box{font-size:110px;text-align:center;line-height:1.1}.box.shake{animation:boxshake .9s}@keyframes boxshake{10%,30%,50%,70%{transform:rotate(-8deg)}20%,40%,60%,80%{transform:rotate(8deg)}}' +
      '.reveal{animation:pop .6s cubic-bezier(.3,1.6,.5,1)}@keyframes pop{from{transform:scale(.2);opacity:0}to{transform:none;opacity:1}}.glow{border-radius:18px;padding:14px;max-width:360px;margin:0 auto}';
    document.head.appendChild(st);
  }
  function pickQs(n) {      // missed and due questions first (up to 40%), then the rest at random
    var k = K(), p = k.reviewPool(), out = p.missed.concat(p.due).slice(0, Math.ceil(n * 0.4)), seen = {};
    out.forEach(function (id) { seen[id] = 1; });
    shuffle(Object.keys(k.Q)).forEach(function (id) { if (out.length < n && !seen[id]) { out.push(id); seen[id] = 1; } });
    return shuffle(out).map(function (id) { var q = k.Q[id]; delete q._order; return q; });
  }
  function ask(box, q, num, total, onAnswer) {      // the course's own question screen; onAnswer(ok) after a tap
    var k = K(); box.innerHTML = k.qHtml(q, null, false, {}, num, total);
    [].forEach.call(box.querySelectorAll('.opt'), function (b) { b.onclick = function () {
      var pick = +b.getAttribute('data-ci'), ok = pick === q.answer; k.mark(q.id, ok);
      box.innerHTML = k.qHtml(q, pick, true, {}, num, total); onAnswer(ok);
    }; });
  }
  function favCar() { var S = K().S; return S.fav && S.cars[S.fav] ? S.fav : (Object.keys(S.cars)[0] || 'sedan'); }

  // ============================== 🏎️ Drag Strip ==============================
  function drag(main) {
    css(); var S = K().S, lv = Math.max(1, Math.min(5, S.dragLv || 1)), N = 24;
    var bots = shuffle(CARS.filter(function (c) { return c[2] === 'c' && c[0] !== favCar(); })).slice(0, 3).map(function (c, i) { return { id: c[0], name: c[1], pos: 0, sp: 6.2 + lv * 0.9 + i * 0.5 }; });
    var me = { id: favCar(), name: 'You', pos: 0 }, qs = pickQs(N), i = 0, streak = 0, nitro = false, right = 0, over = false;
    function track() {
      return '<div class="sl" style="margin:10px 0">' + [me].concat(bots).map(function (c) { return '<div class="lane' + (c === me ? ' me' : '') + '"><span class="nm">' + esc(c === me ? '⭐ You' : c.name) + '</span><div class="fin"></div><div class="cr" data-c="' + esc(c.name) + '" style="left:calc(' + Math.min(100, c.pos) + '% * 0.86)">' + carSvg(c.id) + '</div></div>'; }).join('') + '</div>';
    }
    function move() { [me].concat(bots).forEach(function (c) { var el = main.querySelector('[data-c="' + c.name + '"]'); if (el) el.style.left = 'calc(' + Math.min(100, c.pos) + '% * 0.86)'; }); }
    function draw() {
      main.innerHTML = '<div class="card"><div class="row"><h2 class="grow" style="margin:0">🏎️ Drag Strip</h2><span class="small">Level ' + lv + ' · 🔥 streak ' + streak + '</span></div>' + track() +
        '<div class="row"><button class="nitro' + (nitro ? ' on' : '') + '" id="dsn">🔥 Nitro ' + (nitro ? 'ON' : 'off') + '</button><span class="small mute grow">Nitro: right = a big jump, wrong = you stall.</span></div><div class="card screen" id="dsq" style="margin-top:10px"></div></div>';
      main.querySelector('#dsn').onclick = function () { if (over || main.querySelector('#dsq .fb')) return; nitro = !nitro; this.classList.toggle('on', nitro); this.textContent = '🔥 Nitro ' + (nitro ? 'ON' : 'off'); };
      var q = qs[i];
      ask(main.querySelector('#dsq'), q, 0, 0, function (ok) {
        var meEl = main.querySelector('.me .cr'), note;
        if (ok) { right++; streak++; var step = 9 + (nitro ? 11 : 0) + (streak >= 3 ? 6 : 0); me.pos += step; meEl.classList.add('boost');
          note = (nitro ? '🔥 Nitro! ' : '') + (streak >= 3 ? '⚡ Turbo (' + streak + ' in a row)! ' : '') + '+' + step; }
        else { streak = 0; me.pos += nitro ? 0 : 2; meEl.classList.add('stall'); note = nitro ? '💨 Stalled! The Nitro backfired.' : 'Slow going…'; }
        bots.forEach(function (b) { b.pos += Math.max(2, b.sp + rnd(-3.5, 3.5)); });
        nitro = false; move();
        var fb = main.querySelector('#dsq .fb'); if (fb) fb.insertAdjacentHTML('afterbegin', '<div class="small" style="font-weight:800">' + note + '</div>');
        var done = [me].concat(bots).filter(function (c) { return c.pos >= 100; }).length || i + 1 >= 24;
        var nx = document.createElement('div'); nx.className = 'row'; nx.innerHTML = '<span class="grow"></span><button class="btn main">' + (done ? '🏁 See the finish' : 'Next ➜') + '</button>';
        main.querySelector('#dsq').appendChild(nx);
        nx.querySelector('button').onclick = function () { i++; if (done) finish(); else draw(); };
      });
    }
    function finish() {
      over = true; var all = [me].concat(bots).sort(function (a, b) { return b.pos - a.pos; }), place = all.indexOf(me) + 1, win = place === 1;
      if (win) { S.dragLv = Math.min(5, lv + 1); K().did('drag:win'); K().earn(10); } K().save();
      main.innerHTML = '<div class="card"><h2>🏁 ' + (win ? '🏆 You won!' : ['', '', '🥈 2nd place', '🥉 3rd place', '4th place'][place]) + '</h2>' + track() +
        '<p>' + right + ' right out of ' + (i) + ' questions.' + (win ? ' 🪙 +10 tokens! Next race: level ' + S.dragLv + ' (faster cars).' : ' Answer a few more right in a row to get the turbo!') + '</p>' +
        '<div class="row"><a class="btn main" href="#/drag?' + Date.now() + '">🏎️ Race again</a><a class="btn" href="#/garage">🚗 My Garage</a><a class="btn" href="#/">🏠 Course</a></div></div>';
    }
    main.innerHTML = '<div class="card"><h2>🏎️ Drag Strip</h2><p>Race 3 computer cars to the finish line. Every <b>right answer</b> drives you forward. Get <b>3 in a row</b> for a ⚡ turbo boost.</p><p><b>🔥 Nitro:</b> turn it on before you answer. Right = a big jump. Wrong = you stall.</p>' +
      '<p class="small mute">Level ' + lv + '. Win a race and the next one is faster. You’re driving the ' + esc(BYID[me.id][1]) + ' (pick another in 🚗 My Garage).</p><div style="max-width:220px">' + carSvg(me.id) + '</div><div class="row"><button class="btn main" id="dsgo">🏁 Start the race</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    main.querySelector('#dsgo').onclick = draw;
  }

  // ============================== 🎁 Mystery Cones ==============================
  var PRIZES = [[30, '+10', function (p) { p.s += 10; }], [24, '+25', function (p) { p.s += 25; }], [12, '+50', function (p) { p.s += 50; }], [10, '×2', function (p) { p.s *= 2; }],
    [9, 'Lose half', function (p) { p.s = Math.floor(p.s / 2); }], [9, 'Swap with the leader', null], [6, 'Empty', function () {}]];
  function coneSvg() { return '<svg viewBox="0 0 100 120" style="width:100%"><polygon points="50,6 82,104 18,104" fill="#ff7a1a"/><polygon points="40,36 60,36 66,56 34,56" fill="#fff"/><polygon points="29,70 71,70 76,86 24,86" fill="#fff"/><rect x="8" y="102" width="84" height="12" rx="4" fill="#e05a00"/></svg>'; }
  function cones(main) {
    css(); var N = 10, qs = pickQs(N), i = 0, right = 0;
    var me = { id: favCar(), name: 'You', s: 0, me: true }, pl = [me].concat(shuffle(CARS.filter(function (c) { return c[2] === 'c' && c[0] !== me.id; })).slice(0, 3).map(function (c) { return { id: c[0], name: c[1], s: 0 }; }));
    function leader(p) { var o = pl.filter(function (x) { return x !== p; }).sort(function (a, b) { return b.s - a.s; })[0]; return o; }
    function apply(p, pr) { if (pr[2]) { pr[2](p); return pr[1]; } var L = leader(p); if (!L || L.s <= p.s) { p.s += 10; return 'Swap… you’re already ahead! +10'; } var t = p.s; p.s = L.s; L.s = t; return 'Swapped with ' + (L.me ? 'YOU' : L.name) + '!'; }
    function board() { return '<div class="board">' + pl.slice().sort(function (a, b) { return b.s - a.s; }).map(function (p) { return '<div' + (p.me ? ' class="me"' : '') + '><span style="width:64px">' + carSvg(p.id) + '</span><span>' + esc(p.me ? '⭐ You' : p.name) + '</span><b>' + p.s + '</b></div>'; }).join('') + '</div>'; }
    function draw() {
      if (i >= N) return finish();
      main.innerHTML = '<div class="card"><div class="row"><h2 class="grow" style="margin:0">🎁 Mystery Cones</h2><span class="small">Question ' + (i + 1) + ' of ' + N + '</span></div><div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:14px;align-items:start"><div class="card screen" id="mcq"></div><div>' + board() + '<div id="mcfeed" class="small" style="margin-top:8px"></div></div></div></div>';
      ask(main.querySelector('#mcq'), qs[i], i + 1, N, function (ok) {
        var box = main.querySelector('#mcq'), feed = [];
        pl.forEach(function (p) { if (p.me || Math.random() > 0.68) return; var pr = weighted(PRIZES); feed.push('🚗 ' + esc(p.name) + ': ' + esc(apply(p, pr))); });
        function after() { main.querySelector('#mcfeed').innerHTML = feed.join('<br>'); var b = main.querySelector('.board'); if (b) b.outerHTML = board();
          var nx = document.createElement('div'); nx.className = 'row'; nx.innerHTML = '<span class="grow"></span><button class="btn main">' + (i + 1 < N ? 'Next ➜' : '🏁 Final scores') + '</button>'; box.appendChild(nx); nx.querySelector('button').onclick = function () { i++; draw(); }; }
        if (!ok) { after(); return; }
        right++;
        var c = document.createElement('div'); c.innerHTML = '<p style="text-align:center;font-weight:800;margin:10px 0 0">🎁 Pick a cone!</p><div class="cones">' + [0, 1, 2].map(function (k) { return '<button data-k="' + k + '" aria-label="Cone ' + (k + 1) + '"><div class="pr"></div>' + coneSvg() + '</button>'; }).join('') + '</div>';
        box.appendChild(c);
        [].forEach.call(c.querySelectorAll('[data-k]'), function (b) { b.onclick = function () {
          var picks = [weighted(PRIZES), weighted(PRIZES), weighted(PRIZES)], k = +b.getAttribute('data-k'), msg = apply(me, picks[k]);
          [].forEach.call(c.querySelectorAll('[data-k]'), function (x, j) { x.disabled = true; x.classList.add('up'); x.querySelector('.pr').textContent = picks[j][1]; x.style.opacity = j === k ? 1 : 0.45; });
          feed.unshift('<b>⭐ You: ' + esc(msg) + '</b>'); after();
        }; });
      });
    }
    function finish() {
      var all = pl.slice().sort(function (a, b) { return b.s - a.s; }), place = all.indexOf(me) + 1, win = place === 1;
      if (win) { K().did('cones:win'); K().earn(10); }
      main.innerHTML = '<div class="card"><h2>' + (win ? '🏆 You won!' : ['', '', '🥈 2nd place', '🥉 3rd place', '4th place'][place]) + '</h2>' + board() + '<p>' + right + ' of ' + N + ' right.' + (win ? ' 🪙 +10 tokens!' : ' More right answers = more cones!') + '</p>' +
        '<div class="row"><a class="btn main" href="#/cones?' + Date.now() + '">🎁 Play again</a><a class="btn" href="#/garage">🚗 My Garage</a><a class="btn" href="#/">🏠 Course</a></div></div>';
    }
    main.innerHTML = '<div class="card"><h2>🎁 Mystery Cones</h2><p>10 questions against 3 computer drivers. Every <b>right answer</b> lets you lift one of 3 traffic cones. Under it could be:</p><ul><li><b>+10, +25 or +50</b> points</li><li><b>×2</b>: double your points</li><li><b>Lose half</b> 😬</li><li><b>Swap with the leader</b>: trade scores with whoever is ahead</li></ul><p class="small mute">The computer drivers lift cones too. Most points after 10 questions wins.</p><div class="row"><button class="btn main" id="mcgo">🎁 Start</button><a class="btn" href="#/">🏠 Course</a></div></div>';
    main.querySelector('#mcgo').onclick = draw;
  }

  // ============================== 🚗 My Garage ==============================
  var BOX = 50, DUP = 15, ODDS = [[70, 'c'], [22, 'r'], [7, 'e'], [1, 'l']];
  function garage(main) {
    css(); var k = K(), S = k.S, have = Object.keys(S.cars).filter(function (id) { return BYID[id]; }).length;
    main.innerHTML = '<div class="card"><div class="row"><h2 class="grow" style="margin:0">🚗 My Garage</h2><span style="font-size:22px;font-weight:900">🪙 ' + S.tok + '</span></div>' +
      '<p class="small">Earn 🪙 tokens in every game: 1 for each right answer, +5 for a perfect game, +10 for winning 🏎️ Drag Strip or 🎁 Mystery Cones. A mystery key box costs ' + BOX + '.</p>' +
      '<div class="row" style="margin-bottom:12px"><button class="btn main" id="gbx"' + (S.tok < BOX ? ' disabled' : '') + '>🎁 Open a mystery box (' + BOX + ' 🪙)</button><span class="small mute grow">' + (S.tok < BOX ? 'You need ' + (BOX - S.tok) + ' more tokens. Play a game!' : 'Common 70% · Rare 22% · Epic 7% · Legendary 1%') + '</span></div>' +
      '<div id="gopen"></div><h3>Collection: ' + have + ' of ' + CARS.length + '</h3><div class="gar">' + CARS.map(function (c) { var got = S.cars[c[0]], r = RAR[c[2]];
        return '<button class="slot' + (got && S.fav === c[0] ? ' fav' : '') + '" data-id="' + c[0] + '"' + (got ? '' : ' disabled') + ' style="border-color:' + (got ? r[1] : 'var(--line)') + '">' + carSvg(c[0], { locked: !got }) +
          '<div><b>' + (got ? esc(c[1]) : '???') + '</b></div><div class="rar" style="color:' + r[1] + '">' + r[0] + (got > 1 ? ' · ×' + got : '') + '</div>' + (got && S.fav === c[0] ? '<div class="small">⭐ Driving this one</div>' : '') + '</button>'; }).join('') + '</div>' +
      '<p class="small mute" style="margin-top:10px">Tap a car you own to drive it in Drag Strip and Mystery Cones. A car you already have turns into ' + DUP + ' tokens. Your garage stays on this device.</p><div class="row"><a class="btn" href="#/drag">🏎️ Drag Strip</a><a class="btn" href="#/cones">🎁 Mystery Cones</a><a class="btn" href="#/">🏠 Course</a></div></div>';
    [].forEach.call(main.querySelectorAll('.slot[data-id]'), function (b) { b.onclick = function () { S.fav = b.getAttribute('data-id'); k.save(); garage(main); }; });
    main.querySelector('#gbx').onclick = function () {
      if (S.tok < BOX) return; S.tok -= BOX;
      var rar = weighted(ODDS)[1], pool = CARS.filter(function (c) { return c[2] === rar; }), car = pool[Math.floor(Math.random() * pool.length)], dup = !!S.cars[car[0]];
      S.cars[car[0]] = (S.cars[car[0]] || 0) + 1; if (dup) S.tok += DUP; if (!S.fav) S.fav = car[0]; k.save();
      var r = RAR[car[2]], op = main.querySelector('#gopen'); this.disabled = true;
      op.innerHTML = '<div class="box shake">🎁</div>'; op.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () {
        op.innerHTML = '<div class="glow reveal" style="background:radial-gradient(circle,' + r[1] + '55,transparent 70%);text-align:center"><div class="rar" style="color:' + r[1] + ';font-size:16px">' + (car[2] === 'l' ? '🌟 ' : '') + r[0] + '!</div>' + carSvg(car[0]) +
          '<h3 style="margin:6px 0">' + esc(car[1]) + '</h3><p class="small">' + (dup ? 'You already have this one: 🪙 +' + DUP + ' tokens back.' : '🆕 New car for your collection!') + '</p><button class="btn main" id="gok">OK</button></div>';
        op.querySelector('#gok').onclick = function () { garage(main); };
      }, 1000);
    };
  }

  window.SOLO = { drag: drag, cones: cones, garage: garage, cars: CARS };
})();
