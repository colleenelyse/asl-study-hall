/* asl.cool/carcare: "Lift a car safely" simulator (2026-12-09).
   Two-post lift. Side view: drag the car to balance it between the posts. View from underneath: swing the 4 arms
   and drag each pad onto a lift point. Then: raise a few inches, shake test, raise to working height (someone may
   walk under), lower onto the safety locks, go under and work, clear tools and the drain pan, release the locks,
   lower, swing the arms out, drive off. Wrong pads / off balance / no locks = the car falls (animated) + why.
   Uses CC.simFx from sims.js. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'lift', unit: 'safety', icon: '🏗️', title: 'Lift a car safely', sub: 'Balance it, set the pads, shake test, safety locks. Skip a step? It falls.' });

  function addStyle() {
    if (document.getElementById('lift-style')) return;
    var s = document.createElement('style'); s.id = 'lift-style';
    s.textContent =
      '.sim .lift-car{cursor:grab}.sim .lift-car.drag{cursor:grabbing}' +
      '.sim .lift-pad{cursor:grab}.sim .lift-pad.drag{cursor:grabbing}.sim .lift-tap{cursor:pointer}' +
      '.sim .lift-pad.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(0 10px 8px rgba(0,0,0,.45))}.sim.lift-picking{cursor:pointer}' +
      '.sim .lift-lbl{font:700 27px system-ui,sans-serif;fill:#2b2b33;pointer-events:none}' +
      '.sim .lift-wlbl{font:700 24px system-ui,sans-serif;fill:#e9edf2;pointer-events:none}' +
      '.sim .lift-pt{fill:#ffcf33;stroke:#7a5a00;stroke-width:2;pointer-events:none}' +
      '.sim .lift-hint{fill:rgba(255,225,77,.18);stroke:#ffcf33;stroke-width:5;stroke-dasharray:12 9;pointer-events:none;animation:liftpulse 1.4s ease-in-out infinite}' +
      '@keyframes liftpulse{50%{stroke-width:9}}' +
      '.lift-red{position:absolute;inset:0;background:#ff2a2a;pointer-events:none;animation:liftred .9s ease-out forwards;z-index:3}@keyframes liftred{from{opacity:.55}to{opacity:0}}' +
      '.lift-hold{touch-action:none;user-select:none;-webkit-user-select:none}.lift-hold.on{outline:3px solid #ffcf33}' +
      '@media (prefers-reduced-motion:reduce){.sim .lift-hint{animation:none}}';
    document.head.appendChild(s);
  }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[✗✓💥🎉⚠️▼🤝🔒🔓⬆⬇]/g, '').replace(/\s+/g, ' ').trim(); }

  CC.sims.lift = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addStyle();
    var FLOOR = 880, POST = 800, CG = 60, LMAX = 412, LOCK = 40, WORK = 300;
    var ROCK = 79, GAP = 7;                     /* car body bottom above the floor; pad gap at L = 0 */
    var IMG = 'img/sim/lift-';                  /* her sprites (batch 16) */
    /* Underneath view = her training underbody, mirrored so the front is on the right: plan x = 1260 - u, plan y = 220 + v.
       Plan x <-> side-view car-local x goes through the lift-point anchors (plan 920 = local 165, plan 600 = local -130). */
    var KX = 0.921875, AS = 0.65, EXTMAX = 230, LMIN = AS * 283, LMAXARM = AS * (283 + EXTMAX);
    var LIFTPTS = [[600, 355], [920, 355], [600, 645], [920, 645]];
    var CAT = {
      rocker: ['the middle of the rocker panel', 'That’s thin sheet metal between the lift points. It folded up under the weight, and the car slid off.'],
      floor: ['the floor pan', 'The floor is thin sheet metal. The pad punched up into it, and the car tipped off.'],
      exhaust: ['the exhaust pipe', 'It’s a thin pipe hanging on rubber hangers. It crushed flat, and the car fell.'],
      tank: ['the gas tank', 'It crushed and started leaking gasoline (a fire waiting to happen), and the car fell.'],
      oilpan: ['the oil pan', 'It’s thin metal. It cracked, oil poured out, and the car fell off.'],
      susp: ['a suspension arm', 'Suspension parts are made to move. The arm swung, the car shifted, and it fell off the pads.'],
      tire: ['a tire', 'Rubber is soft and round, so the car rolled right off the pad.']
    };
    var st, svg, stepEl, fb, act, stats, timers = [];

    box.innerHTML = '<div class="simbar"><div class="simstep" id="liftstep"></div><div class="simstats" id="liftstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="liftsvg" viewBox="0 0 1600 1000" aria-label="Two-post car lift simulator"></svg></div>' +
      '<div id="liftfb" class="simfb"></div><div class="actions" id="liftact"></div>';
    svg = document.getElementById('liftsvg'); stepEl = document.getElementById('liftstep'); fb = document.getElementById('liftfb'); act = document.getElementById('liftact'); stats = document.getElementById('liftstats');

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStep(msg, hot) { if (st.lastStep !== msg) { st.lastStep = msg; stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); } showStats(); nextOn(hot); }
    var BELOW = ' (below the picture)';
    function byId(id) { return document.getElementById(id); }
    /* glow only what the student should touch now (ids or elements) */
    function nextOn(hot) {
      var want = (hot || []).map(function (e) { return typeof e === 'string' ? byId(e) : e; }).filter(Boolean);
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (want.indexOf(e) < 0) e.classList.remove('cc-next'); });
      want.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function padStep() {
      var left = st.pads.filter(function (p) { return p.parked; });
      if (st.sel) showStep('Now tap the spot under the car where this pad goes.', [st.sel.g]);
      else if (left.length) showStep('Drag (or tap) each yellow pad, then a marked plate. ' + left.length + ' left.', left.map(function (p) { return p.g; }));
      else showStep('Check the pads. Then tap The pads are set' + BELOW + '.', ['liftpadsok']);
    }
    function inches() { return Math.round(carLift() * 0.21); }
    function showStats() {
      stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>💥 Falls: ' + st.falls + '</span>' +
        (st.view === 'side' && st.phase !== 'center' ? '<span>Height: ' + inches() + ' in</span><span>' + (st.locked ? '🔒 On the locks' : st.released ? '🔓 Locks released' : 'Locks: not set') + '</span>' : '');
    }
    function oops() { st.mistakes++; showStats(); }
    function lbl(x, y, txt, cls, anchor, parent) { var t = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls || 'plbl' }, parent || svg); t.textContent = txt; return t; }
    function flash(red) {
      var wrap = svg.closest('.simwrap'); if (!wrap) return;
      var f = document.createElement('div'); f.className = red ? 'lift-red' : 'simflash'; wrap.appendChild(f);
      later(function () { f.remove(); }, 900);
    }
    function shake() { var wrap = svg.closest('.simwrap'); if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); } }
    function bigText(x, y, txt, parent) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'boomtxt' }, parent || st.fx); t.textContent = txt;
      t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      return t;
    }
    function dust(x, y, n, parent) {
      for (var j = 0; j < (n || 10); j++) {
        var p = mk('circle', { cx: x + rnd(-160, 160), cy: y - rnd(0, 40), r: rnd(28, 60), fill: j % 2 ? '#b9b2aa' : '#9b948c', opacity: 0 }, parent || st.fx);
        p.animate([{ transform: 'scale(.4)', opacity: 0 }, { opacity: 0.8, offset: 0.2 }, { transform: 'translate(' + rnd(-180, 180) + 'px,' + rnd(-220, -80) + 'px) scale(2.3)', opacity: 0 }], { duration: rnd(1600, 2600), delay: j * 50, easing: 'ease-out', fill: 'forwards' });
      }
    }
    function defs() {
      svg.innerHTML = '';
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="liftpost" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f4fa8"/><stop offset=".45" stop-color="#3d74d6"/><stop offset="1" stop-color="#1a4290"/></linearGradient>' +
        '<linearGradient id="liftbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d23a3a"/><stop offset="1" stop-color="#8f1d1d"/></linearGradient>' +
        '<linearGradient id="liftwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6e1"/><stop offset="1" stop-color="#d4cfc8"/></linearGradient>' +
        '<linearGradient id="liftrim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset="1" stop-color="#8d949c"/></linearGradient>';
    }

    /* ---------------- geometry helpers ---------------- */
    function carLift() { return st.carLiftOverride !== null ? st.carLiftOverride : Math.max(0, st.L - GAP); }
    function offBad() { return Math.abs(st.off) > 45; }
    function postPX() { return 920 + ((POST - st.carX) - 165) / KX; }
    function pivot(p) { var px = postPX(); return [px + (p.end === 'front' ? 40 : -40), p.side === 'far' ? 165 : 835]; }
    function padXY(p) { var v = pivot(p); return [v[0] + Math.cos(p.ang) * p.len, v[1] + Math.sin(p.ang) * p.len]; }
    function sideX(p) { return st.carX + 165 + (padXY(p)[0] - 920) * KX; }
    function parkPad(p) { p.ang = p.end === 'front' ? 0 : Math.PI; p.len = LMIN; p.cat = null; p.parked = true; }
    function classify(x, y) {
      for (var i = 0; i < 4; i++) if (Math.hypot(x - LIFTPTS[i][0], y - LIFTPTS[i][1]) < 36) return 'point';
      if (x < 305 || x > 1215 || y < 288 || y > 712) return 'outside';
      if (((x > 988 && x < 1112) || (x > 408 && x < 532)) && (y < 340 || y > 660)) return 'tire';
      if (((x > 1030 && x < 1070) || (x > 450 && x < 490)) && ((y > 336 && y < 400) || (y > 600 && y < 664))) return 'susp';
      if ((y > 484 && y < 538 && x > 340 && x < 990) || (x > 580 && x < 692 && y > 478 && y < 522)) return 'exhaust';
      if (x > 905 && x < 1150 && y > 380 && y < 620) return 'oilpan';
      if (x > 372 && x < 530 && y > 398 && y < 602) return 'tank';
      if (y < 336 || y > 664) return 'rocker';
      return 'floor';
    }

    /* ================= SIDE VIEW ================= */
    function drawCarSide(g) {
      mk('ellipse', { cx: 0, cy: 6, rx: 470, ry: 16, fill: '#000', opacity: 0.18, class: 'lift-shadow' }, g);
      [264, -231].forEach(function (wx) { mk('image', { href: IMG + 'training-wheel.png', x: wx - 82, y: -162, width: 164, height: 164 }, g); });
      var m = mk('g', { transform: 'scale(-1,1)' }, g);
      mk('image', { href: IMG + 'training-car-body.png', x: -500, y: -395, width: 1000, height: 420 }, m);
    }
    function person(g, shirt, glasses) {
      mk('rect', { x: -20, y: -150, width: 16, height: 150, rx: 7, fill: '#2d3a55' }, g);
      mk('rect', { x: 4, y: -150, width: 16, height: 150, rx: 7, fill: '#2d3a55' }, g);
      mk('rect', { x: -30, y: -290, width: 60, height: 150, rx: 22, fill: shirt }, g);
      st.armL = mk('rect', { x: 22, y: -282, width: 14, height: 110, rx: 7, fill: shirt }, g);
      mk('circle', { cx: 0, cy: -318, r: 28, fill: '#c98f63' }, g);
      if (glasses) mk('rect', { x: 2, y: -328, width: 30, height: 10, rx: 4, fill: '#1c1c1f' }, g);
      return g;
    }
    function drawSide() {
      st.view = 'side';
      defs();
      mk('rect', { x: 0, y: 0, width: 1600, height: FLOOR, fill: 'url(#liftwall)' }, svg);
      mk('rect', { x: 0, y: FLOOR, width: 1600, height: 1000 - FLOOR, fill: '#a9a39b' }, svg);
      mk('rect', { x: 0, y: FLOOR, width: 1600, height: 6, fill: '#8f887f' }, svg);
      /* tool cart */
      var cart = mk('g', {}, svg);
      mk('rect', { x: 1440, y: 690, width: 140, height: 170, rx: 8, fill: '#c8121b' }, cart);
      [720, 770, 820].forEach(function (y) { mk('rect', { x: 1452, y: y, width: 116, height: 36, rx: 4, fill: '#a50e16' }, cart); mk('rect', { x: 1490, y: y + 14, width: 40, height: 8, rx: 3, fill: '#ddd' }, cart); });
      mk('circle', { cx: 1458, cy: 868, r: 12, fill: '#222' }, cart); mk('circle', { cx: 1562, cy: 868, r: 12, fill: '#222' }, cart);
      lbl(1510, 670, 'Tool cart', 'lift-lbl');
      /* lift controls on the wall (raise / lower / stop) */
      var pan = mk('g', {}, svg);
      lbl(1503, 312, 'Lift controls', 'lift-lbl', 'middle', pan);
      mk('image', { href: IMG + 'control-panel.png', x: 1440, y: 330, width: 126, height: 234 }, pan);
      [['raise', 379, 'RAISE'], ['lower', 446, 'LOWER'], ['stop', 513, 'STOP']].forEach(function (b) {
        var bg = mk('g', { class: 'lift-tap', role: 'button', 'aria-label': b[2] + ' button' }, pan);
        mk('image', { href: IMG + 'button-' + b[0] + '.png', x: 1467, y: b[1] - 36, width: 72, height: 72 }, bg);
        lbl(1428, b[1] + 9, b[2], 'lift-lbl', 'end', pan);
        if (b[0] === 'stop') bg.addEventListener('click', stopLift);
        else holdEl(bg, b[0] === 'raise' ? 'up' : 'down');
      });
      /* the post (behind the car): her column + lock rack */
      mk('image', { href: IMG + 'column-side.png', x: POST - 90, y: FLOOR - 766, width: 180, height: 780 }, svg);
      mk('image', { href: IMG + 'lock-rack.png', x: POST - 60, y: FLOOR - 120 - 10 * LOCK - 16, width: 105, height: 480 }, svg);
      /* power unit + hydraulic hose */
      mk('path', { d: 'M ' + (POST + 128) + ',650 C ' + (POST + 132) + ',780 ' + (POST + 90) + ',820 ' + (POST + 62) + ',' + (FLOOR - 24), fill: 'none', stroke: '#1b1b1d', 'stroke-width': 10 }, svg);
      mk('rect', { x: POST + 96, y: 520, width: 66, height: 130, rx: 8, fill: '#e8e8ea', stroke: '#9a9ca0', 'stroke-width': 3 }, svg);
      mk('rect', { x: POST + 106, y: 540, width: 46, height: 34, rx: 4, fill: '#c8121b' }, svg);
      /* carriage + lock pawl + arms + car */
      st.carriage = mk('image', { href: IMG + 'carriage-side.png', x: 0, y: 0, width: 94, height: 94 }, svg);
      st.pawl = mk('g', {}, svg);
      st.pawlImg = mk('image', { href: IMG + 'lock-pawl.png', x: 0, y: 0, width: 190, height: 120, transform: 'scale(-0.42,0.42) translate(-172,-51)' }, st.pawl);
      st.lockTab = mk('circle', { cx: 0, cy: 0, r: 8, fill: '#22c55e', opacity: 0 }, st.pawl);
      st.farArms = mk('g', {}, svg);
      st.carG = mk('g', { class: st.phase === 'center' ? 'lift-car' : '' }, svg);
      drawCarSide(st.carG);
      st.nearArms = mk('g', {}, svg);
      st.items = mk('g', {}, svg);
      st.people = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      updateSide();
    }
    function armSide(g, p, y, near) {
      var x2 = p.parked ? POST + (p.end === 'front' ? 70 : -70) : sideX(p), col = near ? '#f2c230' : '#b88f15';
      var a = Math.min(POST, x2), b = Math.max(POST, x2);
      mk('rect', { x: a, y: y - 9, width: b - a, height: 18, rx: 6, fill: col, stroke: '#6b5300', 'stroke-width': 2 }, g);
      if (!p.parked) mk('image', { href: IMG + 'pad-side.png', x: x2 - 19.5, y: y - 40 - 5.4, width: 39, height: 42 }, g);   /* contact point on top = pad top */
    }
    function updateSide() {
      if (st.view !== 'side') return;
      var L = st.L, cl = carLift();
      var ay = FLOOR - 32 - L;                     /* arm bar center; pad top = ay - 40 = FLOOR - 72 - L, so pads touch the car (79 up) at L = GAP */
      st.carriage.setAttribute('transform', 'translate(' + (POST - 47) + ',' + (ay - 55) + ')');
      st.pawl.setAttribute('transform', 'translate(' + (POST + 28) + ',' + (FLOOR - 120 - L) + ')' + (st.released ? ' rotate(22 56 3)' : ''));
      st.lockTab.setAttribute('opacity', st.locked ? 1 : 0);
      st.farArms.innerHTML = ''; st.nearArms.innerHTML = '';
      st.pads.forEach(function (p) { armSide(p.side === 'near' ? st.nearArms : st.farArms, p, ay, p.side === 'near'); });
      var piv = POST - st.carX;
      st.carG.setAttribute('transform', 'translate(' + st.carX + ',' + (FLOOR - cl) + ') rotate(' + st.tilt + ' ' + piv + ' ' + (-ROCK) + ')');
      var sh = st.carG.querySelector('.lift-shadow'); if (sh) sh.setAttribute('transform', 'translate(0,' + cl + ')');
      if (st.wrench && !st.wrenchDropped) st.wrench.setAttribute('transform', 'translate(' + st.wrenchX + ',' + (ay - 9) + ')');
      showStats();
    }

    /* ---------------- phase 1: balance the car ---------------- */
    function centerPhase() {
      st.phase = 'center'; st.L = 0; st.tilt = 0; st.carLiftOverride = null; st.locked = false; st.released = false; st.shaken = false; st.shakeBlock = false;
      st.pads.forEach(parkPad);
      st.carX = -700;
      drawSide();
      lbl(POST, 50, 'LIFT POST', 'lift-lbl');
      showStep('Watch: the car drives in between the posts.');
      fb.innerHTML = ''; act.innerHTML = '';
      st.busy = true; sfx.vroom();
      var t0 = performance.now(), from = st.carX, to = st.startX;
      (function step(now) {
        var k = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(1 - k, 3);
        st.carX = from + (to - from) * e; updateSide();
        if (k < 1) return requestAnimationFrame(step);
        st.busy = false;
        say('A car must sit with its <b>balance point</b> (center of gravity) lined up with the posts. Most cars are heavier in front because the engine is there, so the balance point is a little ahead of the middle of the car, about under the front seats.', 'good');
        act.innerHTML = '<button class="btn" id="liftback" aria-label="Move the car back (left)">◀ Back</button><button class="btn" id="liftfwd" aria-label="Move the car forward (right)">Forward ▶</button><button class="btn primary" id="liftpark">🅿️ Park here</button>';
        act.querySelector('#liftback').onclick = function () { nudgeCar(-1); };
        act.querySelector('#liftfwd').onclick = function () { nudgeCar(1); };
        act.querySelector('#liftpark').onclick = park;
        showStep('Drag the car (or use ◀ ▶) to balance it. Then tap Park here' + BELOW + '.', [st.carG, 'liftback', 'liftfwd', 'liftpark']);
      })(t0);
      dragCar();
    }
    function dragCar() {
      var grab = null;
      st.carG.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'center' || st.busy) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = p.x - st.carX;
        st.carG.setPointerCapture(ev.pointerId); st.carG.classList.add('drag');
      });
      st.carG.addEventListener('pointermove', function (ev) {
        if (!grab && grab !== 0) return; if (grab === null) return;
        var p = toSvg(ev); st.carX = Math.max(260, Math.min(1300, p.x - grab)); updateSide();
      });
      function up() { if (grab === null) return; grab = null; st.carG.classList.remove('drag'); }
      st.carG.addEventListener('pointerup', up); st.carG.addEventListener('pointercancel', up);
    }
    /* the ◀ / ▶ buttons: for students who can't drag */
    function nudgeCar(dir) {
      if (st.phase !== 'center' || st.busy) return;
      F.audio(); sfx.click();
      st.carX = Math.max(260, Math.min(1300, st.carX + dir * 30)); updateSide();
    }
    function park() {
      if (st.busy) return;
      st.off = st.carX + CG - POST;
      sfx.click();
      st.carG.setAttribute('class', '');
      padsPhase();
    }

    /* ================= UNDERNEATH VIEW (arms + pads) ================= */
    function drawPlan(mode) {
      st.view = 'plan';
      defs();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#9e978f' }, svg);
      for (var i = 0; i < 16; i++) mk('line', { x1: i * 110, y1: 0, x2: i * 110, y2: 1000, stroke: '#938c84', 'stroke-width': 3 }, svg);
      lbl(30, 50, 'Looking UP at the bottom of the car', 'plbl', 'start');
      lbl(1440, 510, 'FRONT ▶', 'plbl');
      var u = mk('g', {}, svg);
      mk('image', { href: IMG + 'training-underbody.png', x: 0, y: 0, width: 1000, height: 560, transform: 'translate(1260,220) scale(-1,1)' }, u);
      [[1028, 440, 'engine / oil pan'], [710, 440, 'floor pan'], [451, 460, 'gas tank'], [710, 575, 'exhaust'], [760, 318, 'rocker panel']].forEach(function (l) { lbl(l[0], l[1], l[2], 'lift-wlbl', 'middle', u); });
      LIFTPTS.forEach(function (q) { mk('circle', { cx: q[0], cy: q[1], r: 34, class: 'lift-hint' }, u); });
      /* key */
      var key = mk('g', {}, svg);
      mk('rect', { x: 20, y: 900, width: 560, height: 90, rx: 14, fill: '#fff8c4', stroke: '#e0c95a', 'stroke-width': 3 }, key);
      mk('circle', { cx: 52, cy: 928, r: 15, fill: 'rgba(255,225,77,.25)', stroke: '#c9a000', 'stroke-width': 4, 'stroke-dasharray': '7 5' }, key);
      lbl(80, 937, '= lift point (marked plate)', 'lift-lbl', 'start', key);
      lbl(40, 976, mode === 'arms' ? 'Tap each arm to swing it out of the way.' : 'Drag (or tap) each yellow pad, then a lift point.', 'lift-lbl', 'start', key);
      /* posts + arms */
      var px = postPX();
      [125, 875].forEach(function (y) { mk('image', { href: IMG + 'post-top.png', x: px - 55, y: y - 55, width: 110, height: 110 }, svg); });
      lbl(px + 70, 112, 'post', 'lift-lbl', 'start'); lbl(px + 70, 912, 'post', 'lift-lbl', 'start');
      st.armG = mk('g', {}, svg);
      st.pads.forEach(function (p) {
        p.g = mk('g', { class: mode === 'arms' ? 'lift-tap' : 'lift-pad', role: 'button', 'aria-label': p.side + ' ' + p.end + ' lift arm' }, st.armG);
        p.inner = mk('image', { href: IMG + 'arm-inner-top.png', x: 0, y: 0, width: 280, height: 74 }, p.g);
        p.outer = mk('image', { href: IMG + 'arm-outer-top.png', x: 0, y: 0, width: 350, height: 100 }, p.g);
        p.padImg = mk('image', { href: IMG + 'pad-pinch-weld-top.png', x: 0, y: 0, width: 72, height: 72 }, p.g);
        drawArm(p);
      });
      st.fx = mk('g', {}, svg);
    }
    function drawArm(p) {
      /* her arm: outer arm turns on the post pivot, inner arm slides out along it, pad sits on the inner arm's pad center */
      p.len = Math.max(LMIN, Math.min(LMAXARM, p.len));
      var v = pivot(p), ext = p.len / AS - 283, e = padXY(p);
      var t = 'translate(' + v[0] + ',' + v[1] + ') rotate(' + (p.ang * 180 / Math.PI) + ') scale(' + AS + ') translate(-50,-50)';
      p.outer.setAttribute('transform', t);
      p.inner.setAttribute('transform', t + ' translate(' + (90 + ext) + ',13)');
      p.padImg.setAttribute('x', e[0] - 36); p.padImg.setAttribute('y', e[1] - 36);
    }
    function padsPhase() {
      st.phase = 'pads';
      drawPlan('pads');
      say('Lift points are strong spots made to hold the car’s weight, usually on the <b>pinch weld</b> or frame, behind the front wheels and ahead of the rear wheels. On this practice car they are the four marked plates. Everything else under there is thinner than it looks. On a real car, always check its manual for the lift points.', 'good');
      st.sel = null; svg.classList.remove('lift-picking');
      st.pads.forEach(function (p) {
        var grab = null;
        p.g.addEventListener('pointerdown', function (ev) {
          if (st.phase !== 'pads' || st.busy) return;
          ev.preventDefault(); F.audio(); grab = { x: ev.clientX, y: ev.clientY, moved: false };
          st.armG.appendChild(p.g); p.g.setPointerCapture(ev.pointerId); p.g.classList.add('drag');
        });
        p.g.addEventListener('pointermove', function (ev) {
          if (!grab) return;
          if (!grab.moved) { if (Math.hypot(ev.clientX - grab.x, ev.clientY - grab.y) < 6) return; grab.moved = true; if (st.sel) unselPad(); }
          var q = toSvg(ev), v = pivot(p);
          p.ang = Math.atan2(q.y - v[1], q.x - v[0]); p.len = Math.hypot(q.x - v[0], q.y - v[1]);
          p.parked = false; drawArm(p);
        });
        function up() {
          if (!grab) return; var g0 = grab; grab = null; p.g.classList.remove('drag');
          if (!g0.moved) return pickPad(p);
          setPad(p, padXY(p), 36);
        }
        p.g.addEventListener('pointerup', up); p.g.addEventListener('pointercancel', up);
        p.g.setAttribute('tabindex', 0);
        p.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'pads' && !st.busy) { e.preventDefault(); pickPad(p); } });
      });
      act.innerHTML = '<button class="btn primary" id="liftpadsok">✓ The pads are set</button>';
      document.getElementById('liftpadsok').onclick = padsDone;
      padStep();
    }
    /* move a pad's arm so the pad sits at e (snaps onto a lift point when close), then sort where it landed */
    function setPad(p, e, snap) {
      var v = pivot(p);
      p.ang = Math.atan2(e[1] - v[1], e[0] - v[0]); p.len = Math.hypot(e[0] - v[0], e[1] - v[1]); p.parked = false; drawArm(p);
      e = padXY(p);
      LIFTPTS.forEach(function (q) { if (Math.hypot(e[0] - q[0], e[1] - q[1]) < snap) { p.ang = Math.atan2(q[1] - v[1], q[0] - v[0]); p.len = Math.hypot(q[0] - v[0], q[1] - v[1]); } });
      e = padXY(p); drawArm(p);
      p.cat = classify(e[0], e[1]); sfx.click(); padStep();
    }
    /* tap a pad, then tap the spot where it goes (for students who can't drag) */
    function unselPad() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('lift-picking'); }
    function pickPad(p) {
      if (st.sel === p) { unselPad(); fb.innerHTML = ''; return padStep(); }
      unselPad(); st.sel = p; p.g.classList.add('sel'); svg.classList.add('lift-picking');
      say('Pad picked up. Now tap the spot under the car where it goes.', '');
      padStep();
    }
    svg.addEventListener('click', function (ev) {
      if (!st.sel || st.phase !== 'pads' || st.busy) return;
      for (var el = ev.target; el && el !== svg; el = el.parentNode) if (el.classList && el.classList.contains('lift-pad')) return;
      var q = toSvg(ev), p = st.sel; unselPad(); fb.innerHTML = '';
      setPad(p, [q.x, q.y], 50);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sel) { unselPad(); fb.innerHTML = ''; padStep(); } });
    function padsDone() {
      unselPad();
      var missing = st.pads.filter(function (p) { return p.parked || !p.cat || p.cat === 'outside'; });
      if (missing.length) return say('<b>Not yet.</b> ' + missing.length + ' pad' + (missing.length > 1 ? 's are' : ' is') + ' not under the car. All four arms have to hold the car.', 'bad');
      var arms = st.pads.filter(function (p) { var c = classify.apply(null, padXY(p)); return c !== p.cat; });
      if (arms.length) arms.forEach(function (p) { p.cat = classify.apply(null, padXY(p)); });
      sidePhase();
    }

    /* ================= SIDE VIEW: lifting ================= */
    function sidePhase() {
      st.phase = 'lift';
      drawSide();
      controls();
      fb.innerHTML = '';
      stepText();
    }
    function stepText() {
      var cl = carLift(), m, hot;
      if (st.person) { m = 'Let go of Raise. Then tap your classmate to send them away.'; hot = [st.person.g]; }
      else if (st.phase === 'arms') {
        if (st.pads.every(function (p) { return p.parked; })) { m = 'Tap 🚗 Drive off' + BELOW + '.'; hot = ['liftdrive']; }
        else { m = 'Tap ↔️ Swing the arms out' + BELOW + '.'; hot = ['liftarms']; }
      } else if (!st.workDone) {
        if (cl === 0 && !st.shaken) { m = 'Hold ⬆ Raise' + BELOW + ' to lift it a few inches.'; hot = ['liftup']; }
        else if (!st.shaken && cl > 140) { m = 'Hold ⬇ Lower' + BELOW + ' until it is just off the ground.'; hot = ['liftdn']; }
        else if (!st.shaken) { m = 'Tap 🤝 Shake test' + BELOW + ' while it is only inches up.'; hot = ['liftshake']; }
        else if (cl < WORK - 10) { m = 'Hold ⬆ Raise' + BELOW + ' to lift it to working height.'; hot = ['liftup']; }
        else if (!st.locked) { m = 'Tap 🔒 Lower onto the locks' + BELOW + '.'; hot = ['liftlock']; }
        else { m = 'Tap 🔧 Go under and work' + BELOW + '.'; hot = ['liftwork']; }
      } else {
        if (st.itemsLeft() && cl > 0) {
          hot = [st.wrench, st.pan, st.creeper].filter(Boolean);
          m = 'Tap each thing under the car to put it away. ' + hot.length + ' left.';
        }
        else if (cl > 0 && !st.released) { m = 'Tap 🔓 Release the locks' + BELOW + '.'; hot = ['liftunlock']; }
        else if (cl > 0) { m = 'Hold ⬇ Lower' + BELOW + ' to bring it all the way down.'; hot = ['liftdn']; }
        else { m = 'Tap ↔️ Swing the arms out' + BELOW + '.'; hot = ['liftarms']; }
      }
      showStep(m, hot);
    }
    function controls() {
      act.innerHTML =
        '<button class="btn lift-hold" id="liftup">⬆ Raise (hold)</button>' +
        '<button class="btn lift-hold" id="liftdn">⬇ Lower (hold)</button>' +
        '<button class="btn" id="liftshake">🤝 Shake test</button>' +
        '<button class="btn" id="liftlock">🔒 Lower onto the locks</button>' +
        '<button class="btn" id="liftunlock">🔓 Release the locks</button>' +
        '<button class="btn" id="liftwork">🔧 Go under and work</button>' +
        '<button class="btn" id="liftarms">↔️ Swing the arms out</button>' +
        '<button class="btn" id="liftdrive">🚗 Drive off</button>';
      holdBtn('liftup', 'up'); holdBtn('liftdn', 'down');
      document.getElementById('liftshake').onclick = shakeTest;
      document.getElementById('liftlock').onclick = lockDown;
      document.getElementById('liftunlock').onclick = unlock;
      document.getElementById('liftwork').onclick = goUnder;
      document.getElementById('liftarms').onclick = armsOut;
      document.getElementById('liftdrive').onclick = driveOff;
    }
    function holdBtn(id, dir) { holdEl(document.getElementById(id), dir); }
    function stopLift() { if (st.hold) { st.hold = null; F.tone(220, 0.12, 0.2, 'square'); stepText(); } }
    function holdEl(b, dir) {
      b.addEventListener('pointerdown', function (ev) {
        if (st.busy) return; ev.preventDefault(); F.audio();
        try { b.setPointerCapture(ev.pointerId); } catch (e) {}
        b.classList.add('on'); startHold(dir);
      });
      function up() { b.classList.remove('on'); if (st.hold === dir) { st.hold = null; stepText(); } }
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    function startHold(dir) {
      if (st.phase !== 'lift') {
        if (st.phase === 'arms') say('The car is on the ground. Swing the arms out and drive off.', 'bad');
        return;
      }
      if (dir === 'down' && st.locked) { sfx.click(); return say('<b>Clunk.</b> It’s sitting on the safety locks, so it can’t go down. When you’re ready to lower it, tap <b>🔓 Release the locks</b> first.', 'bad'); }
      if (dir === 'down' && st.L <= 0) return;
      if (dir === 'up' && st.L >= LMAX) return say('It’s all the way up.', 'good');
      if (dir === 'up' && st.shakeBlock && !st.shaken) return say('Do the <b>🤝 Shake test</b> first.', 'bad');
      st.hold = dir; st.motor = 0;
      var last = performance.now();
      (function loop(now) {
        if (st.hold !== dir || st.busy) return;
        var dt = Math.min(0.06, (now - last) / 1000); last = now;
        st.motor += dt; if (st.motor > 0.18) { st.motor = 0; F.noise(0.2, dir === 'up' ? 0.06 : 0.04, dir === 'up' ? 400 : 900); }
        if (dir === 'up') raiseStep(dt, now); else lowerStep(dt);
        updateSide();
        if (st.hold === dir && !st.busy) requestAnimationFrame(loop);
      })(last);
    }
    function raiseStep(dt, now) {
      if (st.person && now - st.person.spawn > 1500) return personFail();
      st.locked = false; st.released = false;
      var prev = st.L; st.L = Math.min(LMAX, st.L + 110 * dt);
      if (Math.floor(st.L / LOCK) > Math.floor(prev / LOCK) && st.L >= LOCK) sfx.click();
      var cl = carLift();
      if (cl > 6 && st.pads.some(function (p) { return p.cat !== 'point'; })) return padFail();
      if (offBad()) st.tilt = (st.off > 0 ? 1 : -1) * Math.min(5, (Math.abs(st.off) - 45) / 18) * Math.min(1, cl / 70);
      if (offBad() && !st.shaken && cl > 160) return centerFail(true);
      if (!st.shaken && !offBad() && cl > 72) return skipShake();
      if (st.shaken && !st.eventDone && !st.person && cl >= st.eventAt) spawnPerson();
      if (st.L >= LMAX) { st.hold = null; say('It’s all the way up.', 'good'); }
      if (st.hold === null) stepText();
    }
    function lowerStep(dt) {
      if (st.person) return personFail();
      if (st.workDone && st.wrench && !st.wrenchDropped) return wrenchFall();
      var next = st.L - 140 * dt;
      if (!st.released) {
        var below = Math.floor((st.L - 0.01) / LOCK) * LOCK;
        if (below >= LOCK && next <= below) {
          st.L = below; st.locked = true; st.hold = null; sfx.click(); F.tone(90, 0.2, 0.3, 'square');
          say('<b>Clunk.</b> It came down onto a safety lock and stopped there. The locks catch the lift every few inches on the way down. To lower it all the way, tap <b>🔓 Release the locks</b> first.', 'good');
          return stepText();
        }
      }
      var prevL = st.L;
      st.L = Math.max(0, next);
      if (st.workDone && carLift() < 34 && (st.pan || st.creeper)) {
        if (!st.crushed) { st.crushed = true; return crushItems(); }
        st.L = prevL; st.hold = null;
        return say('Stop! Something is still under the car. Tap it to put it away first.', 'bad');
      }
      if (st.L <= 0) {
        st.L = 0; st.hold = null;
        if (st.workDone) { st.phase = 'arms'; say('<b>✓ The car is back on the ground.</b> The arms are still under it, though.', 'good'); }
        stepText();
      }
    }

    /* ---- shake test ---- */
    function shakeTest() {
      if (st.busy || st.phase !== 'lift') return;
      var cl = carLift();
      if (cl < 4) return say('Raise the car a few inches first, so the tires are just off the ground. Then shake it.', 'bad');
      if (st.shaken) return say('You already did the shake test. It’s steady.', 'good');
      if (cl > 140) return say('Do the shake test only a few inches up. Lower it down close to the ground first.', 'bad');
      st.busy = true; F.tone(120, 0.15, 0.2); showStep('Watch the shake test.');
      var hand = mk('g', {}, st.fx), piv = POST - st.carX;
      lbl(st.carX + 470, FLOOR - cl - 190, '👋 push!', 'lift-lbl', 'start', hand);
      if (offBad()) {
        /* it rocks the wrong way and slides off */
        var t0 = performance.now(), base = st.tilt;
        (function step(now) {
          var k = (now - t0) / 900;
          st.tilt = base + Math.sin(k * Math.PI * 4) * 3 * k;
          updateSide();
          if (k < 1) return requestAnimationFrame(step);
          hand.remove(); st.busy = false; centerFail(false);
        })(t0);
        return;
      }
      var t1 = performance.now();
      (function step2(now) {
        var k = (now - t1) / 1200;
        st.tilt = Math.sin(k * Math.PI * 6) * 0.8 * (1 - k);
        updateSide();
        if (k < 1) return requestAnimationFrame(step2);
        st.tilt = 0; updateSide(); hand.remove(); st.busy = false; st.shaken = true; st.shakeBlock = false;
        say('<b>✓ Solid.</b> You pushed hard on the front and the back. No rocking, no shifting, no creaking. The pads are on the lift points and the car is balanced. Now it’s safe to go higher.', 'good');
        stepText();
      })(t1);
    }
    function skipShake() {
      st.hold = null; oops(); st.shakeBlock = true;
      say('<b>✗ You skipped the shake test.</b> First raise the car only a few inches, stop, and push hard on the front and back. If it rocks, shifts, or creaks, a pad is in the wrong place or the car is off balance. Finding that out a few inches up is a scare. Finding it out 6 feet up is a disaster. <div class="rightans">We lowered it back to a few inches. Do the <b>🤝 Shake test</b>, then raise it.</div>', 'bad');
      st.busy = true;
      var t0 = performance.now(), from = st.L, to = 50;
      (function step(now) { var k = Math.min(1, (now - t0) / 600); st.L = from + (to - from) * k; updateSide(); if (k < 1) return requestAnimationFrame(step); st.busy = false; stepText(); })(t0);
    }

    /* ---- falls ---- */
    function fallCar(dir, cb, flat) {
      st.busy = true; st.hold = null;
      var t0 = performance.now(), from = carLift(), tilt0 = st.tilt, endLift = flat ? 0 : Math.min(from, 52);
      var endTilt = 0, piv = POST - st.carX;
      if (!flat) { /* tip until the low end's tire or bumper reaches the floor */
        var wx = dir > 0 ? 264 : -231, bx = dir > 0 ? 452 : -448;
        for (var a = 0; a <= 13; a += 0.25) {
          var r = a * Math.PI / 180, yw = -endLift - ROCK + Math.abs(wx - piv) * Math.sin(r) + ROCK * Math.cos(r), yb = -endLift - ROCK + Math.abs(bx - piv) * Math.sin(r);
          endTilt = a; if (yw >= 3 || yb >= 0) break;
        }
        endTilt = dir * Math.max(3, endTilt);
      }
      st.carLiftOverride = from;
      (function step(now) {
        var k = Math.min(1, (now - t0) / (flat ? 380 : 650)), e = k * k;
        st.carLiftOverride = from + (endLift - from) * e;
        st.tilt = tilt0 + (endTilt - tilt0) * Math.min(1, k * 1.4);
        updateSide();
        if (k < 1) return requestAnimationFrame(step);
        var hitX = flat ? st.carX : st.carX + (POST - st.carX) + dir * 440;
        shake(); flash(false); sfx.boom(); F.noise(0.4, 0.7, 3000);
        dust(hitX, FLOOR, 12);
        F.sparks(st.fx, hitX, FLOOR - 10, 18);
        bigText(hitX, FLOOR - 470, 'CRASH!');
        st.falls++; oops();
        later(cb, 1000);
      })(t0);
    }
    function failMsg(html, text, retryLabel, retry) {
      fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read why');
      act.innerHTML = '<button class="btn primary" id="liftagain">' + retryLabel + '</button>';
      showStep('It fell. Read why, then tap ' + retryLabel + BELOW + '.', ['liftagain']);
      document.getElementById('liftagain').onclick = function () { st.busy = false; st.carLiftOverride = null; st.tilt = 0; retry(); };
    }
    function padFail() {
      st.hold = null; showStep('Watch what happens.');
      var bad = st.pads.filter(function (p) { return p.cat !== 'point'; }), p = bad[0];
      var sx = sideX(p), y = FLOOR - ROCK - carLift();
      F.sparks(st.fx, sx, y, 16); F.noise(0.35, 0.6, 2500);
      bigText(sx, y - 160, p.cat === 'tank' ? 'LEAK!' : 'CRUNCH!');
      if (p.cat === 'tank' || p.cat === 'oilpan') {
        for (var i = 0; i < 14; i++) { var d = mk('circle', { cx: sx + rnd(-20, 20), cy: y, r: rnd(5, 10), fill: p.cat === 'tank' ? '#d9c96a' : '#3b2a10' }, st.fx); d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-60, 60) + 'px,' + (FLOOR - y) + 'px)', opacity: 0.8 }], { duration: rnd(500, 900), delay: i * 60, fill: 'forwards', easing: 'ease-in' }); }
      }
      var dir = (sx - st.carX) > (POST - st.carX) ? 1 : -1;
      later(function () {
        fallCar(dir, function () {
          var list = bad.map(function (b) { return CAT[b.cat][0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
          failMsg('<b>💥 The car fell off the lift!</b> A pad was on <b>' + CAT[p.cat][0] + '</b>. ' + CAT[p.cat][1] + (list.length > 1 ? ' Other pads were on: ' + list.slice(1).join(', ') + '.' : '') +
            ' <div class="rightans">Put all four pads on the car’s <b>lift points</b> (▼ on the pinch weld, just behind the front wheels and just ahead of the rear wheels). Not sure where they are? Check the owner’s manual or a lift-point chart.</div>',
            null, 'Try again: set the pads', function () {
              st.L = 0; bad.forEach(parkPad); padsPhase();
            });
        });
      }, 450);
    }
    function centerFail(high) {
      showStep('Watch what happens.');
      var dir = st.off > 0 ? 1 : -1;
      fallCar(dir, function () {
        failMsg('<b>💥 The car tipped off the lift!</b> Its balance point (center of gravity) was too far ' + (dir > 0 ? 'in front of' : 'behind') + ' the posts, so the heavy ' + (dir > 0 ? 'front' : 'back') + ' end tipped down. Most of a car’s weight is up front, because the engine is heavy. ' +
          (high ? 'You found out high in the air, because the shake test was skipped.' : 'The shake test caught it only a few inches up. That’s exactly why you do it.') +
          ' <div class="rightans">Line the posts up with the balance point: a little ahead of the middle of the car, about under the front seats.</div>',
          null, 'Try again: park the car', function () { centerPhase(); });
      });
    }

    /* ---- someone walks under ---- */
    function spawnPerson() {
      var g = mk('g', { class: 'lift-tap', role: 'button', 'aria-label': 'Classmate walking under the car' }, st.people);
      person(g, '#2e9b5b', false);
      st.person = { g: g, x: 1650, spawn: performance.now(), leaving: false };
      g.setAttribute('transform', 'translate(1650,' + FLOOR + ')');
      var to = st.carX + 120, t0 = performance.now();
      (function walk(now) {
        if (!st.person || st.person.leaving) return;
        var k = Math.min(1, (now - t0) / 1300); st.person.x = 1650 + (to - 1650) * k;
        g.setAttribute('transform', 'translate(' + st.person.x + ',' + FLOOR + ')');
        if (k < 1) requestAnimationFrame(walk);
      })(t0);
      F.tone(660, 0.15, 0.2); later(function () { F.tone(660, 0.15, 0.2); }, 200);
      say('<b>⚠️ Hey! A classmate is walking under the car!</b>', 'bad', 'Hey! A classmate is walking under the car!');
      stepText();
      g.addEventListener('click', function () {
        if (!st.person || st.person.leaving) return;
        var wasHolding = st.hold; st.hold = null;
        if (wasHolding) return personFail();
        sendAway(); st.eventDone = true;
        say('<b>✓ Good call.</b> You stopped the lift and told them to get out. Nobody walks under or next to a car while it’s going up or down. Only start again when the area is clear.', 'good');
        stepText();
      });
    }
    function sendAway() {
      var p = st.person; if (!p) return; p.leaving = true; st.person = null;
      var from = p.x, t0 = performance.now();
      lbl(from, FLOOR - 380, 'Sorry!', 'lift-lbl', 'middle', p.g);
      (function walk(now) { var k = Math.min(1, (now - t0) / 1100); p.g.setAttribute('transform', 'translate(' + (from + (1750 - from) * k) + ',' + FLOOR + ')'); if (k < 1) requestAnimationFrame(walk); else p.g.remove(); })(t0);
    }
    function personFail() {
      st.hold = null; oops(); flash(true); F.tone(300, 0.5, 0.3, 'square');
      sendAway(); st.eventDone = true;
      say('<b>✗ STOP! Someone was under the car while it was moving.</b> Never raise or lower a lift with anyone under it or near it. If the car shifts or a part falls, they get crushed. <div class="rightans">The second anyone comes close, let go of the button and tell them to get out. Start again only when the area is clear.</div>', 'bad');
      stepText();
    }

    /* ---- locks ---- */
    function lockDown() {
      if (st.busy || st.phase !== 'lift') return;
      if (st.locked) return say('It’s already sitting on the safety locks.', 'good');
      if (st.L < LOCK + 2) return say('It’s too low for the safety locks. Raise it to working height first.', 'bad');
      if (st.person) return personFail();
      var target = Math.floor((st.L - 0.01) / LOCK) * LOCK, from = st.L, t0 = performance.now();
      st.busy = true;
      (function step(now) {
        var k = Math.min(1, (now - t0) / 350); st.L = from + (target - from) * k; updateSide();
        if (k < 1) return requestAnimationFrame(step);
        st.busy = false; st.locked = true; st.released = false; sfx.click(); F.tone(90, 0.2, 0.3, 'square'); updateSide();
        say('<b>✓ Clunk. It’s resting on the safety locks.</b> Now steel stops hold the car, not just the hydraulics.' + (carLift() < WORK ? ' It’s still pretty low to stand under, though.' : ''), 'good');
        stepText();
      })(t0);
    }
    function unlock() {
      if (st.busy || st.phase !== 'lift') return;
      if (carLift() <= 0 && st.L <= 0) return say('The lift is all the way down. There’s nothing to release.', 'good');
      if (st.released) return say('The locks are already released. Hold ⬇ Lower.', 'good');
      if (st.person) return personFail();
      st.busy = true;
      var from = st.L, t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / 400); st.L = from + 8 * Math.sin(k * Math.PI / 2); updateSide();
        if (k < 1) return requestAnimationFrame(step);
        st.busy = false; st.locked = false; st.released = true; F.tone(500, 0.06, 0.2, 'square'); later(function () { F.tone(380, 0.06, 0.2, 'square'); }, 80);
        updateSide();
        say('<b>Locks released.</b> The lift goes up a hair to come off the locks, then you pull the release. ' + (st.itemsLeft() ? 'Is everything out from under the car?' : 'Now hold ⬇ Lower.'), 'good');
        stepText();
      })(t0);
    }

    /* ---- going under ---- */
    function goUnder() {
      if (st.busy || st.phase !== 'lift') return;
      if (st.workDone) return say('The work is done. Get ready to lower the car.', 'good');
      if (carLift() < WORK - 10) return say('It’s too low to work under. Raise it to working height first.', 'bad');
      if (st.person) return say('Get your classmate out from under the car first. Tap them.', 'bad');
      if (!st.locked) return hydraulicFail();
      st.busy = true; showStep('Watch: you go under and work.');
      var g = mk('g', {}, st.people); person(g, '#2f5fa8', true);
      var arm = st.armL, to = st.carX + 60;
      walk(g, 1650, to, 1200, function () {
        var t0 = performance.now(), n = 0;
        (function work(now) {
          var k = (now - t0) / 1800;
          arm.setAttribute('transform', 'rotate(' + (-150 + Math.sin(k * Math.PI * 8) * 20) + ' 29 -276)');
          if (Math.floor(k * 8) > n) { n = Math.floor(k * 8); F.tone(1800 + rnd(0, 400), 0.05, 0.08, 'triangle'); }
          if (k < 1) return requestAnimationFrame(work);
          arm.removeAttribute('transform');
          walk(g, to, 1300, 1000, function () {
            st.busy = false; st.workDone = true; addItems();
            say('<b>✓ Work done.</b> (We skipped the oil change part.) Before lowering, look: a wrench was left on a lift arm, and the drain pan and creeper are still under the car.', 'good');
            stepText();
          });
        })(t0);
      });
    }
    function walk(g, from, to, ms, cb) {
      var t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; g.setAttribute('transform', 'translate(' + (from + (to - from) * e) + ',' + FLOOR + ')'); if (k < 1) return requestAnimationFrame(step); if (cb) cb(); })(t0);
    }
    function hydraulicFail() {
      st.busy = true; showStep('Watch what happens.');
      var g = mk('g', {}, st.people); person(g, '#2f5fa8', true);
      walk(g, 1650, 1330, 800, function () {
        /* the hose bursts */
        var hx = POST + 125, hy = 730;
        for (var i = 0; i < 40; i++) {
          var a = rnd(-Math.PI * 0.9, -Math.PI * 0.1), d = rnd(80, 260), dr = mk('circle', { cx: hx, cy: hy, r: rnd(4, 9), fill: i % 2 ? '#b3261e' : '#d9462b' }, st.fx);
          dr.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 160) + 'px)', opacity: 0 }], { duration: rnd(500, 1000), delay: i * 15, fill: 'forwards' });
        }
        F.noise(0.9, 0.5, 5000); bigText(hx + 160, hy - 60, 'PSSSHH!');
        later(function () {
          var t0 = performance.now(), from = st.L;
          st.carLiftOverride = null;
          (function drop(now) {
            var k = Math.min(1, (now - t0) / 420); st.L = from * (1 - k * k); updateSide();
            if (k < 1) return requestAnimationFrame(drop);
            st.L = 0; updateSide(); shake(); flash(false); sfx.boom(); dust(st.carX, FLOOR, 12); bigText(st.carX, FLOOR - 340, 'CRASH!');
            walk(g, 1330, 1520, 300);
            st.falls++; oops();
            later(function () {
              failMsg('<b>💥 The hydraulics failed and the lift dropped!</b> You were about to walk under a car held up only by hydraulics. Hoses burst, seals leak, and power goes out, with no warning. <div class="rightans">Before anyone goes under, <b>lower the lift onto the safety locks</b> (🔒). The locks are steel stops that hold the car even if the hydraulics fail.</div>',
                null, 'Try again', function () { g.remove(); st.L = st.workL || 340; st.locked = false; st.released = false; drawSide(); controls(); fb.innerHTML = ''; stepText(); });
            }, 1000);
          })(t0);
        }, 500);
      });
      st.workL = st.L;
    }

    /* ---- things left under the car ---- */
    function addItems() {
      st.items.innerHTML = '';
      var front = st.pads.filter(function (p) { return p.side === 'near' && p.end === 'front'; })[0];
      st.wrenchX = (POST + sideX(front)) / 2 + 10;
      st.wrench = mk('g', { class: 'lift-tap', role: 'button', 'aria-label': 'Wrench left on the lift arm' }, st.items);
      mk('rect', { x: -60, y: -34, width: 120, height: 68, fill: 'rgba(0,0,0,0)' }, st.wrench); /* bigger tap area */
      mk('path', { d: 'M -46,-4 L 40,-4 L 40,4 L -46,4 Z', fill: '#c3c8ce', stroke: '#5f666e', 'stroke-width': 2 }, st.wrench);
      mk('path', { d: 'M 40,-12 a 12 12 0 1 1 0,24 l 0,-7 l 6,0 l 0,-10 l -6,0 Z', fill: '#c3c8ce', stroke: '#5f666e', 'stroke-width': 2 }, st.wrench);
      st.wrench.addEventListener('click', function () { clearItem('wrench'); });
      st.pan = mk('g', { class: 'lift-tap', role: 'button', 'aria-label': 'Oil drain pan' }, st.items);
      mk('rect', { x: -90, y: -70, width: 180, height: 80, fill: 'rgba(0,0,0,0)' }, st.pan);
      mk('path', { d: 'M -80,-36 L 80,-36 L 66,0 L -66,0 Z', fill: '#202024', stroke: '#000', 'stroke-width': 3 }, st.pan);
      mk('ellipse', { cx: 0, cy: -34, rx: 74, ry: 7, fill: '#3b2a10' }, st.pan);
      st.pan.setAttribute('transform', 'translate(' + (st.carX + 210) + ',' + FLOOR + ')');
      st.pan.addEventListener('click', function () { clearItem('pan'); });
      st.creeper = mk('g', { class: 'lift-tap', role: 'button', 'aria-label': 'Creeper' }, st.items);
      mk('rect', { x: -130, y: -64, width: 260, height: 74, fill: 'rgba(0,0,0,0)' }, st.creeper);
      mk('rect', { x: -120, y: -30, width: 240, height: 16, rx: 6, fill: '#c8121b', stroke: '#6b0a0f', 'stroke-width': 2 }, st.creeper);
      [-100, -30, 30, 100].forEach(function (x) { mk('circle', { cx: x, cy: -8, r: 8, fill: '#222' }, st.creeper); });
      st.creeper.setAttribute('transform', 'translate(' + (st.carX - 80) + ',' + FLOOR + ')');
      st.creeper.addEventListener('click', function () { clearItem('creeper'); });
      updateSide();
    }
    function clearItem(k) {
      if (st.busy) return;
      var el = st[k]; if (!el) return;
      st[k] = null; sfx.click();
      var tr = el.getAttribute('transform') || '', m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(tr), x = m ? +m[1] : 800, y = m ? +m[2] : FLOOR;
      el.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + (1510 - x) + 'px,' + (760 - y) + 'px) scale(.4)', opacity: 0 }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
      later(function () { el.remove(); }, 520);
      var left = st.itemsLeft();
      say(left ? '<b>✓ Put away.</b> Anything else under the car?' : '<b>✓ The area is clear.</b> No tools, pans, or people under the car or on the arms.', 'good');
      stepText();
    }
    function wrenchFall() {
      st.hold = null; st.wrenchDropped = true; oops();
      var w = st.wrench, x = st.wrenchX, y0 = FLOOR - 32 - st.L - 9, t0 = performance.now();
      (function fall(now) {
        var k = Math.min(1, (now - t0) / 420), y = y0 + (FLOOR - 6 - y0) * k * k;
        w.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + (k * 200) + ')');
        if (k < 1) return requestAnimationFrame(fall);
        F.tone(2200, 0.2, 0.25, 'triangle'); F.tone(1600, 0.35, 0.2, 'triangle'); F.sparks(st.fx, x, FLOOR - 8, 8);
        say('<b>✗ CLANG! A wrench was still on the lift arm.</b> The moment the lift moved, it slid off and fell. From up high, a falling wrench can hurt someone or crack a windshield. <div class="rightans">Before you lower a lift, walk all the way around: take tools off the arms and out from under the car, and make sure no one is near it. Tap each thing to put it away.</div>', 'bad');
        stepText();
      })(t0);
    }
    function crushItems() {
      st.hold = null; oops();
      var what = [];
      if (st.pan) { what.push('the drain pan'); var pt = st.pan.getAttribute('transform'); st.pan.setAttribute('transform', pt + ' scale(1.15,.45)');
        var m = /translate\(([-\d.]+)/.exec(pt), px = m ? +m[1] : 800;
        for (var i = 0; i < 18; i++) { var d = mk('circle', { cx: px + rnd(-40, 40), cy: FLOOR - 14, r: rnd(5, 11), fill: '#3b2a10' }, st.fx); d.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + rnd(-220, 220) + 'px,' + rnd(-120, -20) + 'px)', offset: 0.5 }, { transform: 'translate(' + rnd(-300, 300) + 'px,6px)' }], { duration: 800, fill: 'forwards', easing: 'ease-out' }); }
      }
      if (st.creeper) { what.push('the creeper'); st.creeper.setAttribute('transform', st.creeper.getAttribute('transform') + ' scale(1,.5)'); }
      F.noise(0.4, 0.5, 1800); F.sparks(st.fx, st.carX, FLOOR - 40, 10); bigText(st.carX + 100, FLOOR - 200, 'CRUNCH!');
      say('<b>✗ You lowered the car onto ' + what.join(' and ') + '.</b> Anything left under a car gets crushed, sprays oil, or dents the car, and if a person is lying on that creeper, they get crushed too. <div class="rightans">Before lowering, clear EVERYTHING out from under the car and off the arms: tools, pans, creepers, and people. Tap each thing to put it away, then lower.</div>', 'bad');
      stepText();
    }
    function itemsLeft() { return !!(st.wrench || st.pan || st.creeper); }

    /* ---- arms + drive off ---- */
    function armsOut() {
      if (st.busy) return;
      if (st.phase !== 'arms') return say('Not now. The arms only swing out once the car is back on the ground at the end.', 'bad');
      st.phase = 'armsplan';
      drawPlan('arms');
      fb.innerHTML = '';
      st.pads.forEach(function (p) {
        p.g.addEventListener('click', function () {
          if (p.parked || p.moving) return;
          p.moving = true; sfx.click();
          var a0 = p.ang, l0 = p.len, a1 = p.end === 'front' ? 0 : Math.PI, t0 = performance.now();
          if (Math.abs(a1 - a0) > Math.PI) a1 += a1 < a0 ? Math.PI * 2 : -Math.PI * 2;
          (function step(now) {
            var k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3);
            p.len = l0 + (LMIN - l0) * e; p.ang = a0 + (a1 - a0) * e; drawArm(p);
            if (k < 1) return requestAnimationFrame(step);
            p.moving = false; parkPad(p); drawArm(p);
            if (st.pads.every(function (q) { return q.parked; })) {
              say('<b>✓ All four arms are out of the way.</b> Now the car can drive straight off without hitting them.', 'good');
              act.innerHTML = '<button class="btn primary" id="liftback">Back to the lift →</button>';
              document.getElementById('liftback').onclick = function () { st.phase = 'arms'; drawSide(); controls(); stepText(); };
              showStep('Tap Back to the lift' + BELOW + '.', ['liftback']);
            } else armStep();
          })(t0);
        });
      });
      act.innerHTML = '';
      armStep();
    }
    function armStep() {
      var left = st.pads.filter(function (q) { return !q.parked && !q.moving; });
      if (left.length) showStep('Tap each arm to swing it out. ' + left.length + ' left.', left.map(function (q) { return q.g; }));
    }
    function driveOff() {
      if (st.busy) return;
      if (st.phase !== 'arms') return say(carLift() > 0 ? 'The car is still up in the air! Lower it all the way first.' : 'You’re not done yet. Follow the steps at the top.', 'bad');
      if (!st.pads.every(function (p) { return p.parked; })) {
        if (!st.armsWarned) { st.armsWarned = true; oops(); }
        st.busy = true; sfx.vroom(); showStep('Watch what happens.');
        var x0 = st.carX, t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 350); st.carX = x0 + 34 * k; updateSide();
          if (k < 1) return requestAnimationFrame(step);
          F.sparks(st.fx, st.carX - 150, FLOOR - 40, 16); F.noise(0.5, 0.5, 2500); bigText(st.carX - 150, FLOOR - 260, 'SCRAPE!');
          later(function () {
            st.carX = x0; updateSide(); st.busy = false;
            say('<b>✗ The lift arms were still under the car.</b> The tire ran into an arm, and the arms scraped along the bottom of the car. That bends the arms, damages the rocker panels, and can knock the lift out of adjustment. <div class="rightans">After the car is down, swing all four arms out of the way (↔️), then drive off slowly and straight.</div>', 'bad');
            stepText();
          }, 900);
        })(t0);
        return;
      }
      st.phase = 'done'; st.busy = true; act.innerHTML = ''; showStep('Watch the car drive off.');
      sfx.vroom();
      var x1 = st.carX, t1 = performance.now();
      (function go(now) {
        var k = Math.min(1, (now - t1) / 1600); st.carX = x1 + 1400 * k * k; updateSide();
        if (k < 1) return requestAnimationFrame(go);
        st.busy = false; finish();
      })(t1);
    }
    function finish() {
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:lift', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 You lifted the car safely!</b> Mistakes: ' + st.mistakes + (st.falls ? ', falls: ' + st.falls : '') + '. <div class="rightans"><b>The steps:</b> balance the car between the posts (a little toward the front). Swing the arms under and put the pads on the lift points. Raise a few inches and do a shake test. Raise to working height, then lower onto the safety locks before anyone goes under. When you’re done, clear tools and people, release the locks, and lower. Swing the arms out, then drive off.</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="liftagain">Do it again</button>';
      document.getElementById('liftagain').onclick = reset;
      showStep('Read your results, or tap Do it again' + BELOW + '.', ['liftagain']);
    }

    function reset() {
      ui.stopTalk(); timers.forEach(clearTimeout); timers = [];
      st = {
        mistakes: 0, falls: 0, L: 0, tilt: 0, carLiftOverride: null, off: 0, locked: false, released: false, shaken: false, shakeBlock: false,
        workDone: false, eventDone: false, eventAt: rnd(150, 240), person: null, wrench: null, pan: null, creeper: null,
        startX: Math.random() < 0.5 ? rnd(380, 520) : rnd(900, 1040), busy: false, hold: null, view: 'side',
        pads: [{ side: 'far', end: 'rear' }, { side: 'far', end: 'front' }, { side: 'near', end: 'rear' }, { side: 'near', end: 'front' }]
      };
      st.itemsLeft = itemsLeft;
      st.pads.forEach(parkPad);
      centerPhase();
    }
    reset();
  };
})();
