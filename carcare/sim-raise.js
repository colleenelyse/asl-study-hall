/* asl.cool/carcare: "Raise the car (floor jack + stands)" simulator, 2026-12-09.
   Side view of the teacher's batch-15 car (img/sim/raise-*.png). Safety setup, chock the back wheels, roll the floor jack
   (base / arm / handle sprites, the arm turns and the jack rolls so the saddle stays put) under the front jacking point,
   pump the handle, slide a jack stand under the pinch weld on BOTH sides (walk around = the scene flips), raise the stands,
   lower onto them with the release valve (open it too far = hard drop), shake test, slide under on a creeper.
   Then raise off the stands, pull them, lower slowly, roll the jack out.
   Wrong jack spots (oil pan, suspension arm, plastic rocker cover, middle of the floor) crunch and the car drops.
   Going under a car on the jack alone = it falls. Uses CC.simFx from sims.js. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'raise', unit: 'safety', icon: '🛞', title: 'Raise the car (floor jack + stands)', sub: 'Chocks, lift point, pump, jack stands, shake test. Skip the stands? It drops.' });

(function () {
  var CSS =
    '.sim .raise-grab{cursor:grab}.sim .raise-grab.drag{cursor:grabbing}' +
    '.sim .raise-sel{filter:drop-shadow(0 0 4px #ffe14d) drop-shadow(0 0 10px #ffcf33) drop-shadow(6px 12px 6px rgba(0,0,0,.4))}' +
    '.sim .raise-handle{cursor:ns-resize}.sim .raise-dial{cursor:grab}' +
    '.sim .raise-big{font:900 96px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
    '.sim .raise-lbl{font:800 26px system-ui,sans-serif;fill:#26313d;pointer-events:none}' +
    '.sim .raise-side{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
    '.sim .raise-hint{fill:none;stroke:#ffcf33;stroke-width:6;stroke-dasharray:12 9;pointer-events:none;animation:raisepulse 1.4s ease-in-out infinite}' +
    '@keyframes raisepulse{50%{stroke-width:11;opacity:.55}}' +
    '.raise-acts .btn{margin:4px 8px 4px 0}' +
    '@media (prefers-reduced-motion:reduce){.sim .raise-hint{animation:none}}';
  function addStyle() { if (document.getElementById('raise-style')) return; var s = document.createElement('style'); s.id = 'raise-style'; s.textContent = CSS; document.head.appendChild(s); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[☀-➿]|[\uD800-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/\s+/g, ' ').trim(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  CC.sims.raise = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addStyle();
    /* ---- geometry (viewBox 1600 x 1000). Car sprite 1000 x 420, front on the LEFT. ---- */
    var FLOOR = 860, S = 1.3, BX = 280, R = 78 * S, BY = FLOOR - R - 315 * S, BB = BY + 315 * S;   /* BB = body bottom */
    function nx(n) { return BX + n * S; }
    var CLR = FLOOR - BB;                         /* ground clearance (about 101) */
    var PIVX = nx(731), FWX = nx(236), RWX = nx(731);
    var JX = nx(80), ARM = PIVX - JX;            /* front jacking point on the frame */
    var SX = nx(335), SF = (PIVX - SX) / ARM;     /* stand point: pinch weld behind the front wheel */
    var JS = 0.62, THMAX = 55, PUMPDEG = 5;       /* jack sprite scale, arm angle limit, degrees per pump */
    var SS = 136 / 262, NOTCH = 10, NMAX = 5;     /* stand sprite scale; 6 heights, 86 to 136 */
    var SPOTS = {
      jackpt: { x: JX, c: CLR, name: 'the front jacking point on the frame' },
      pan: { x: nx(132), c: CLR - 4, name: 'the oil pan' },
      arm: { x: FWX, c: CLR - 1, name: 'a suspension arm behind the wheel' },
      pinchF: { x: SX, c: CLR, name: 'the pinch weld behind the front wheel' },
      rocker: { x: nx(430), c: CLR, name: 'the plastic rocker cover' },
      floor: { x: nx(560), c: CLR, name: 'the middle of the floor' },
      pinchR: { x: nx(630), c: CLR, name: 'the pinch weld in front of the back wheel' }
    };
    var CHOCKS = { rb: { x: RWX + 38, flip: false, rear: true }, rf: { x: RWX - 38, flip: true, rear: true }, fb: { x: FWX + 38, flip: false }, ff: { x: FWX - 38, flip: true } };
    var JHOME = 236, SHOME = [150, 985], CHOME = [[330, 975], [470, 975]];
    var PH = ['prep', 'chocks', 'jack', 'pump', 'stands', 'lowerSt', 'shake', 'work', 'lift2', 'remove', 'down', 'jackout', 'done'];
    function past(p) { return PH.indexOf(st.phase) >= PH.indexOf(p); }
    var STEPS = {
      prep: 'Get ready: tap the three safe things to do first.',
      chocks: 'We will lift the FRONT. Drag both wheel chocks to block the wheel that stays on the ground.',
      jack: 'Roll the floor jack under the car. Put its saddle under a strong lift point.',
      pump: 'Pump the jack handle: drag it down and up, again and again.',
      stands: 'Slide a jack stand under the pinch weld, then drag its top up until it is just under the car. Then do the other side.',
      lowerSt: 'Turn the release valve SLOWLY so the car settles onto the stands.',
      shake: 'The car is on the stands. Do a shake test before anyone goes under.',
      work: 'Safe! Slide under on the creeper.',
      lift2: 'Done working. Pump the jack to lift the car a little, just off the stands.',
      remove: 'Pull out both jack stands (walk around for the other one).',
      down: 'Turn the release valve slowly to lower the car to the ground.',
      jackout: 'Roll the jack out from under the car.',
      done: 'Done!'
    };
    var st, loopOn = false;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="raisestep"></div><div class="simstats" id="raisestats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="raisesvg" viewBox="0 0 1600 1000" aria-label="A car in a driveway, a floor jack, jack stands and wheel chocks"></svg></div>' +
      '<div id="raisefb" class="simfb"></div><div class="actions raise-acts" id="raiseact"></div>';
    var svg = document.getElementById('raisesvg'), stepEl = document.getElementById('raisestep'), fb = document.getElementById('raisefb'), act = document.getElementById('raiseact'), stats = document.getElementById('raisestats');
    var wrap = svg.parentNode;

    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>💥 Drops: ' + st.drops + '</span>'; }
    function step(p) { st.phase = p; showStats(); acts(); draw(); }
    /* the yellow bar: ONE thing to do now, and a glow on the thing to touch (redrawn only when it changes) */
    function nextOn(els) {
      els = (els || []).filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function btn(id) { return document.getElementById(id); }
    function guide() {
      var m, hot = [], ph = st.phase, me = st.stand[st.side], other = st.stand[1 - st.side], below = ' (below the picture)';
      if (btn('raiseagain')) { m = 'Read why, then tap Try again' + below + '.'; hot = [btn('raiseagain')]; }
      else if (st.busy) { m = ph === 'work' ? 'Watch: you slide under on the creeper.' : ph === 'shake' ? 'Watch: you push hard on the car.' : 'Watch what happens.'; }
      else if (ph === 'prep') { m = 'Tap the 3 safe things to do first' + below + '.'; hot = [].slice.call(act.querySelectorAll('.jprepbtn:not([disabled])')); }
      else if (ph === 'chocks') { m = 'Drag (or tap) each wheel chock, then the wheel that stays on the ground.'; hot = st.chockG.filter(function (g) { return !st.chock[g.i].at; }); }
      else if (ph === 'jack') { m = 'Drag (or tap) the floor jack, then a strong lift point.'; hot = [st.jack.body]; }
      else if ((ph === 'pump' || ph === 'lift2') && st.valve > 0) { m = 'Turn the release valve back to closed (drag it, or tap ↻ Close below).'; hot = [st.dial, btn('raisevclose')]; }
      else if (ph === 'pump') { m = 'Pump the jack handle: drag it down and up, or tap Pump below.'; hot = [st.jack.handle, btn('raisepump')]; }
      else if (ph === 'stands') {
        if (!me.placed) { m = 'Drag (or tap) the jack stand, then the pinch weld.'; hot = [st.sg[st.side]]; }
        else if (me.n < 4) { m = 'Drag the stand’s top UP (or tap ▲ Raise below) until it’s just under the car.'; hot = [st.sg[st.side], btn('raisesup')]; }
        else if (!other.placed || other.n < 4) { m = 'Tap Walk to the ' + (st.side ? 'first' : 'other') + ' side' + below + '.'; hot = [btn('raisewalk')]; }
        else { m = 'Set both stands to the SAME notch.'; hot = [st.sg[st.side]]; }
      }
      else if (ph === 'lowerSt') { m = 'Turn the release valve SLOWLY (drag it, or tap ↺ Open below). Stay in the green.'; hot = [st.dial, btn('raisevopen')]; }
      else if (ph === 'shake') { m = 'Tap Shake test' + below + '.'; hot = [btn('raiseshake')]; }
      else if (ph === 'work') { m = 'Tap Slide under on the creeper' + below + '.'; hot = [btn('raisework')]; }
      else if (ph === 'lift2') { m = 'Pump the jack (drag the handle, or tap Pump below) to lift the car just off the stands.'; hot = [st.jack.handle, btn('raisepump')]; }
      else if (ph === 'remove') {
        if (me.placed) { m = 'Drag this jack stand out from under the car (or tap it, then tap beside the car).'; hot = [st.sg[st.side]]; }
        else { m = 'Tap Walk to the ' + (st.side ? 'first' : 'other') + ' side' + below + '.'; hot = [btn('raisewalk')]; }
      }
      else if (ph === 'down') { m = 'Turn the release valve slowly to lower the car (drag it, or tap ↺ Open below).'; hot = [st.dial, btn('raisevopen')]; }
      else if (ph === 'jackout') { m = 'Drag the jack out from under the car, to the left (or tap ◀ Roll the jack out below).'; hot = [st.jack.body, btn('raiseout')]; }
      else { m = 'Read your results, or tap Do it again.'; hot = [btn('raisedo')]; }
      if (m !== st.lastStep) { st.lastStep = m; stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
      nextOn(hot);
    }
    function later(fn, ms) { var t = setTimeout(fn, ms); st.timers.push(t); return t; }
    function oops() { st.mistakes++; showStats(); }

    /* ---------- scene ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="raisesky" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f7"/><stop offset="1" stop-color="#e8f3fb"/></linearGradient>' +
        '<linearGradient id="raisedrive" x2="0" y2="1"><stop offset="0" stop-color="#c9c5be"/><stop offset="1" stop-color="#aaa59d"/></linearGradient>' +
        '<clipPath id="raisearmclip"><polygon points="176,0 550,0 550,340 0,340 0,190 176,190"/></clipPath>' +
        '<clipPath id="raisecolclip"><rect x="80" y="12" width="90" height="137"/></clipPath>' +
        '<clipPath id="raisebaseclip"><rect x="36" y="139" width="180" height="150"/></clipPath>';
      /* background (never flips) */
      mk('rect', { x: 0, y: 0, width: 1600, height: FLOOR, fill: 'url(#raisesky)' }, svg);
      mk('rect', { x: 0, y: 470, width: 1600, height: FLOOR - 470, fill: '#efe7da' }, svg);
      for (var i = 0; i < 9; i++) mk('rect', { x: 0, y: 490 + i * 42, width: 1600, height: 3, fill: '#e0d5c4' }, svg);
      mk('rect', { x: 0, y: 470, width: 1600, height: 10, fill: '#d6cab6' }, svg);
      mk('rect', { x: 0, y: FLOOR, width: 1600, height: 1000 - FLOOR, fill: 'url(#raisedrive)' }, svg);
      [300, 800, 1300].forEach(function (x) { mk('line', { x1: x, y1: FLOOR, x2: x - 60, y2: 1000, stroke: '#9c978f', 'stroke-width': 3 }, svg); });
      mk('line', { x1: 0, y1: FLOOR, x2: 1600, y2: FLOOR, stroke: '#8f8a82', 'stroke-width': 3 }, svg);
      st.scene = mk('g', {}, svg);
      st.ghost = mk('g', { opacity: 0.45 }, st.scene);
      st.car = mk('g', {}, st.scene);
      drawCar(st.car);
      st.rings = mk('g', {}, st.scene);
      Object.keys(SPOTS).forEach(function (k) { SPOTS[k].ring = mk('circle', { cx: SPOTS[k].x, cy: FLOOR - SPOTS[k].c - 6, r: 30, class: 'tring' }, st.rings); });
      st.chockRings = mk('g', {}, st.scene);
      Object.keys(CHOCKS).forEach(function (k) { CHOCKS[k].ring = mk('circle', { cx: CHOCKS[k].x + (CHOCKS[k].flip ? -40 : 40), cy: FLOOR - 26, r: 44, class: 'tring' }, st.chockRings); });
      st.standRing = mk('circle', { cx: SX, cy: FLOOR - 60, r: 60, class: 'tring' }, st.scene);
      st.front = mk('g', {}, st.scene);
      st.sg = [mkStand(), mkStand()];
      st.chockG = [mkChock(0), mkChock(1)];
      st.jack = mkJack();
      st.creeper = mkCreeper();
      st.hint = mk('circle', { r: 46, class: 'raise-hint', display: 'none' }, st.scene);
      st.fx = mk('g', {}, st.scene);
      st.over = mk('g', {}, svg);
      st.sideLbl = mk('text', { x: 1560, y: 60, 'text-anchor': 'end', class: 'raise-side' }, st.over);
      mkDial();
      st.big = mk('g', {}, svg);
    }
    function drawCar(g) {
      /* under-car parts (drawn first so the body covers their tops) */
      mk('path', { d: 'M ' + nx(108) + ',' + (BB - 14) + ' L ' + nx(156) + ',' + (BB - 14) + ' L ' + nx(153) + ',' + (BB + 3) + ' Q ' + nx(150) + ',' + (BB + 6) + ' ' + nx(145) + ',' + (BB + 6) + ' L ' + nx(119) + ',' + (BB + 6) + ' Q ' + nx(113) + ',' + (BB + 6) + ' ' + nx(111) + ',' + (BB + 3) + ' Z', fill: '#565b63', stroke: '#30343a', 'stroke-width': 3 }, g);
      mk('rect', { x: nx(128) - 6, y: BB + 2, width: 12, height: 5, rx: 2, fill: '#9aa0a8' }, g);
      st.armG = mk('line', { x1: FWX, y1: BB - 4, x2: FWX + 90, y2: BB - 10, stroke: '#454a51', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
      st.panDent = mk('g', {}, g);
      mk('image', { href: 'img/sim/raise-car-body.png', x: BX, y: BY, width: 1000 * S, height: 420 * S }, g);
      /* pinch weld flange + subtle lift-point marks */
      mk('rect', { x: nx(322), y: BB - 2, width: (645 - 322) * S, height: 4, fill: '#24364a' }, g);
      [335, 630].forEach(function (n) {
        mk('rect', { x: nx(n) - 16, y: BB - 3, width: 32, height: 6, rx: 2, fill: '#6f7a86' }, g);
        mk('path', { d: 'M ' + (nx(n) - 7) + ',' + (BB - 10) + ' L ' + (nx(n) + 7) + ',' + (BB - 10) + ' L ' + nx(n) + ',' + (BB - 20) + ' Z', fill: '#f2c230', opacity: 0.8 }, g);
      });
      mk('rect', { x: JX - 22, y: BB - 6, width: 44, height: 7, rx: 2, fill: '#3a4048' }, g);
      mk('path', { d: 'M ' + (JX - 7) + ',' + (BB - 10) + ' L ' + (JX + 7) + ',' + (BB - 10) + ' L ' + JX + ',' + (BB - 20) + ' Z', fill: '#f2c230', opacity: 0.8 }, g);
      st.carDamage = mk('g', {}, g);
      var ws = 480 * R / 225;
      [FWX, RWX].forEach(function (wx) { mk('image', { href: 'img/sim/raise-wheel-alloy.png', x: wx - ws / 2, y: BB - ws / 2, width: ws, height: ws }, g); });
    }
    function mkStand() {
      var g = mk('g', { class: 'raise-grab', role: 'button', tabindex: 0, 'aria-label': 'Jack stand' }, st.front);
      var inner = mk('g', { transform: 'scale(' + SS + ')' }, g);
      var col = mk('g', {}, inner);
      mk('image', { href: 'img/sim/raise-jack-stand.png', width: 250, height: 300, 'clip-path': 'url(#raisecolclip)' }, col);
      mk('image', { href: 'img/sim/raise-jack-stand.png', width: 250, height: 300, 'clip-path': 'url(#raisebaseclip)' }, inner);
      g.col = col; standDrag(g); return g;
    }
    function mkChock(i) {
      var g = mk('g', { class: 'raise-grab', role: 'button', tabindex: 0, 'aria-label': 'Wheel chock' }, st.front);
      g.img = mk('image', { href: 'img/sim/raise-wheel-chock.png', width: 240, height: 160 }, g);
      g.i = i; chockDrag(g); return g;
    }
    function mkJack() {
      var g = mk('g', {}, st.scene), inner = mk('g', {}, g);
      g.inner = inner;
      g.body = mk('g', { class: 'raise-grab' }, inner);
      mk('image', { href: 'img/sim/raise-jack-base.png', width: 550, height: 340 }, g.body);
      g.arm = mk('g', {}, g.body);
      mk('image', { href: 'img/sim/raise-jack-arm.png', width: 550, height: 340, 'clip-path': 'url(#raisearmclip)' }, g.arm);
      g.sad = mk('g', {}, g.body);
      mk('rect', { x: -10, y: 16, width: 20, height: 26, fill: '#7d8792', stroke: '#48525e', 'stroke-width': 3 }, g.sad);
      mk('rect', { x: -38, y: 0, width: 76, height: 18, rx: 4, fill: '#c5ccd3', stroke: '#48525e', 'stroke-width': 3 }, g.sad);
      g.handle = mk('g', { class: 'raise-handle', role: 'button', tabindex: 0, 'aria-label': 'Jack handle: drag down and up to pump' }, inner);
      mk('line', { x1: 456, y1: 255, x2: 515, y2: 41, stroke: 'transparent', 'stroke-width': 90, 'stroke-linecap': 'round' }, g.handle);
      mk('image', { href: 'img/sim/raise-jack-handle.png', width: 550, height: 340, style: 'pointer-events:none' }, g.handle); /* only the wide line is the handle, so the jack body can be grabbed */
      jackDrag(g); handleDrag(g.handle);
      return g;
    }
    function mkCreeper() {
      var g = mk('g', { display: 'none' }, st.scene);
      mk('rect', { x: -150, y: -34, width: 300, height: 18, rx: 8, fill: '#c2402f', stroke: '#6b1d14', 'stroke-width': 3 }, g);
      mk('rect', { x: -150, y: -40, width: 70, height: 10, rx: 5, fill: '#2b2b30' }, g);
      [-120, -40, 40, 120].forEach(function (x) { mk('circle', { cx: x, cy: -8, r: 8, fill: '#222' }, g); });
      return g;
    }
    var DIAL = { x: 150, y: 175, r: 88 };
    function dpt(a, r) { a = a * Math.PI / 180; return [DIAL.x - Math.sin(a) * r, DIAL.y - Math.cos(a) * r]; }
    function arc(a1, a2, r, color) { var p1 = dpt(a1, r), p2 = dpt(a2, r); return mk('path', { d: 'M ' + p1[0] + ',' + p1[1] + ' A ' + r + ' ' + r + ' 0 0 0 ' + p2[0] + ',' + p2[1], fill: 'none', stroke: color, 'stroke-width': 14 }, st.dial); }
    function mkDial() {
      st.dial = mk('g', { class: 'raise-dial', role: 'slider', tabindex: 0, 'aria-label': 'Jack release valve. Turn counterclockwise to lower. Arrow keys work too.' }, st.over);
      mk('circle', { cx: DIAL.x, cy: DIAL.y, r: DIAL.r + 16, fill: '#fff', opacity: 0.92, stroke: '#3a4048', 'stroke-width': 4 }, st.dial);
      arc(0, 60, DIAL.r - 2, '#3fbf6a'); arc(60, 110, DIAL.r - 2, '#f2a516'); arc(110, 180, DIAL.r - 2, '#e0525a');
      st.knob = mk('g', {}, st.dial);
      mk('circle', { cx: DIAL.x, cy: DIAL.y, r: 52, fill: '#2a2f36' }, st.knob);
      mk('rect', { x: DIAL.x - 12, y: DIAL.y - 80, width: 24, height: 100, rx: 10, fill: '#4a525c', stroke: '#1d2228', 'stroke-width': 3 }, st.knob);
      mk('circle', { cx: DIAL.x, cy: DIAL.y, r: 12, fill: '#c5ccd3' }, st.knob);
      var t = mk('text', { x: DIAL.x, y: DIAL.y + DIAL.r + 50, 'text-anchor': 'middle', class: 'raise-lbl' }, st.over); t.textContent = 'RELEASE VALVE';
      st.dialTxt = mk('text', { x: DIAL.x, y: DIAL.y + DIAL.r + 80, 'text-anchor': 'middle', class: 'raise-lbl' }, st.over);
      st.dialHint = mk('circle', { cx: DIAL.x, cy: DIAL.y, r: DIAL.r + 26, class: 'raise-hint', display: 'none' }, st.over);
      dialDrag();
    }

    /* ---------- the physics (simple on purpose) ---------- */
    function sadH(th) { th = th * Math.PI / 180; return JS * (71 + 86 * Math.cos(th) + 192 * Math.sin(th)); }   /* saddle top above the floor */
    function sadLocal(th) { th = th * Math.PI / 180; return [329 - 192 * Math.cos(th) + 86 * Math.sin(th), 256 - 192 * Math.sin(th) - 86 * Math.cos(th)]; }
    function standH(i) { return 262 * SS - (NMAX - st.stand[i].n) * NOTCH; }
    function pinchH(L) { return CLR + SF * L; }
    function Ljack() { return st.spot === 'jackpt' ? sadH(st.th) - CLR : -999; }
    function Lrest() {
      var best = 0;
      [0, 1].forEach(function (i) { if (st.stand[i].placed) best = Math.max(best, (standH(i) - CLR) / SF); });
      return best;
    }
    function calcL() { if (st.Lov != null) return st.Lov; return clamp(Math.max(Ljack(), Lrest()), 0, 200); }
    function maxN(i) { var top = pinchH(st.L) - (262 * SS - NMAX * NOTCH); return clamp(Math.floor(top / NOTCH + 1e-6), 0, NMAX); }

    function update() {
      st.L = calcL();
      if (!st.busy) {
        if (st.phase === 'pump' && st.L >= 50) { step('stands'); say('<b>✓ The front is up.</b> A jack only LIFTS. Now the jack stands go in to HOLD the car.', 'good'); }
        else if (st.phase === 'lowerSt' && Lrest() > 0 && Ljack() < Lrest() - 8) {
          st.valve = 0; step('shake');
          say('<b>✓ The car is sitting on the stands.</b> Leave the jack just under the car as a backup.', 'good');
        } else if (st.phase === 'lift2' && Ljack() > Lrest() + 5) { st.valve = 0; step('remove'); say('<b>✓ The car is up off the stands.</b> Now the stands can come out.', 'good'); }
        else if (st.phase === 'down' && st.L <= 0 && sadH(st.th) < CLR - 2) { st.valve = 0; step('jackout'); say('<b>✓ All four tires are on the ground.</b> Now roll the jack out.', 'good'); }
      }
      var k = st.phase + (st.L > 5 ? 1 : 0); if (k !== st.actKey) acts();
      draw();
    }
    function draw() {
      var L = st.L, deg = Math.atan2(L, ARM) * 180 / Math.PI;
      st.car.setAttribute('transform', 'translate(0,' + (-st.carDY) + ') rotate(' + (deg + st.wob) + ' ' + PIVX + ' ' + FLOOR + ')');
      st.scene.setAttribute('transform', st.side ? 'translate(1600,0) scale(-1,1)' : '');
      st.sideLbl.textContent = st.side ? 'OTHER SIDE' : 'THIS SIDE';
      /* jack: mirrored so the handle sticks out in front of the car; the base rolls so the saddle stays put */
      var sl = sadLocal(st.th), gx = st.jx + JS * sl[0], gy = FLOOR - 327 * JS;
      st.jack.setAttribute('transform', 'translate(' + (gx + st.jdx) + ',' + gy + ') rotate(' + st.jtilt + ') scale(' + (-JS) + ',' + JS + ')');
      st.jack.arm.setAttribute('transform', 'rotate(' + st.th + ' 329 256)');
      st.jack.sad.setAttribute('transform', 'translate(' + sl[0] + ',' + sl[1] + ')');
      st.jack.handle.setAttribute('transform', 'rotate(' + st.hand + ' 456 255)');
      /* stands */
      [0, 1].forEach(function (i) {
        var g = st.sg[i], s = st.stand[i], mine = i === st.side;
        var off = (NMAX - s.n) * NOTCH / SS;
        g.col.setAttribute('transform', 'translate(0,' + off + ')');
        if (mine) {
          if (g.parentNode !== st.front) st.front.insertBefore(g, st.front.firstChild);
          var x = s.placed ? SX : s.x, y = s.placed ? FLOOR : s.y;
          g.setAttribute('transform', 'translate(' + (x - 125 * SS) + ',' + (y - 280 * SS) + ')' + (s.tip ? ' rotate(' + s.tip + ' ' + (125 * SS) + ' ' + (280 * SS) + ')' : ''));
          g.style.display = past('stands') ? '' : 'none';
        } else {
          if (g.parentNode !== st.ghost) st.ghost.appendChild(g);
          g.setAttribute('transform', 'translate(' + (SX - 125 * SS + 16) + ',' + (FLOOR - 16 - 280 * SS) + ')');
          g.style.display = s.placed ? '' : 'none';
        }
      });
      /* chocks: only on this side's back tire */
      st.chockG.forEach(function (g) {
        var c = st.chock[g.i], x = c.at ? CHOCKS[c.at].x : c.x, y = c.at ? FLOOR : c.y, fl = c.at ? CHOCKS[c.at].flip : false, k = 0.45;
        g.setAttribute('transform', 'translate(' + (x + (fl ? 20 * k : -20 * k)) + ',' + (y - 133 * k) + ') scale(' + (fl ? -k : k) + ',' + k + ')');
        g.style.display = st.side && c.at ? 'none' : '';
      });
      /* valve */
      st.knob.setAttribute('transform', 'rotate(' + (-st.valve) + ' ' + DIAL.x + ' ' + DIAL.y + ')');
      st.dialTxt.textContent = st.valve <= 0 ? 'closed' : st.valve < 60 ? 'slow ✓' : st.valve < 110 ? 'fast!' : 'WIDE OPEN';
      st.dialTxt.setAttribute('fill', st.valve <= 0 ? '#26313d' : st.valve < 60 ? '#1d7a3e' : '#b3261e');
      st.dial.style.opacity = st.spot ? 1 : 0.45;
      /* hints */
      var hint = null;
      if ((st.phase === 'pump' || st.phase === 'lift2') && !st.busy) {
        var a = (st.hand - 74.6) * Math.PI / 180, px = 456 + Math.cos(a) * 200, py = 255 + Math.sin(a) * 200;
        hint = [gx - JS * px, gy + JS * py];
      } else if (st.phase === 'stands') {
        var s0 = st.stand[st.side];
        if (!s0.placed) hint = [SX, FLOOR - 70]; else if (s0.n < 4) hint = [SX, FLOOR - standH(st.side) + 10];
      }
      if (hint) { st.hint.setAttribute('cx', hint[0]); st.hint.setAttribute('cy', hint[1]); st.hint.setAttribute('display', ''); } else st.hint.setAttribute('display', 'none');
      st.dialHint.setAttribute('display', (st.phase === 'lowerSt' || st.phase === 'down') && st.valve <= 0 && !st.busy ? '' : 'none');
      st.standRing.style.display = past('stands') ? '' : 'none';
      guide();
    }
    function tick(now) {
      if (!document.body.contains(svg)) { loopOn = false; return; }
      var dt = Math.min(0.05, (now - (st.last || now)) / 1000); st.last = now;
      if (st.valve > 0 && st.spot === 'jackpt' && !st.busy) {
        var before = st.th;
        st.th = Math.max(0, st.th - st.valve * 0.15 * dt);
        if (st.th !== before) { if (Math.random() < 0.15) F.noise(0.05, 0.05, 3000); update(); }
      }
      requestAnimationFrame(tick);
    }

    /* ---------- pointer helpers ---------- */
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function toScene(ev) { var p = toSvg(ev); return { x: st.side ? 1600 - p.x : p.x, y: p.y }; }
    function animate(ms, fn, done) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0); }

    /* ---------- chocks ---------- */
    function chockDrag(g) {
      var grab = null, prevAt = null, moved = false, p0 = null;
      g.tapTo = function (p) { var c = st.chock[g.i]; c.at = null; c.x = p.x - 40; c.y = p.y > FLOOR - 150 ? FLOOR : p.y; chockUp(g); };
      g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (st.phase === 'prep') return say('Finish getting ready first: tap the three safe things below.', 'bad');
        if (st.phase !== 'chocks') return say('Leave the chocks in place until the car is back on the ground.', '');
        ev.preventDefault(); F.audio();
        var c = st.chock[g.i];
        prevAt = c.at; moved = false;
        if (c.at) { c.x = CHOCKS[c.at].x; c.y = FLOOR; c.at = null; }
        var p = toScene(ev); grab = [p.x - c.x, p.y - c.y]; p0 = p;
        g.setPointerCapture(ev.pointerId); g.classList.add('drag'); svg.classList.add('dragging');
        st.rings.style.display = 'none'; st.standRing.style.display = 'none';
      });
      g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toScene(ev), c = st.chock[g.i]; if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; moved = true; c.x = p.x - grab[0]; c.y = Math.min(995, p.y - grab[1]); draw(); });
      function up() {
        if (!grab) return; grab = null; g.classList.remove('drag'); svg.classList.remove('dragging'); st.rings.style.display = '';
        if (!moved) { var c0 = st.chock[g.i]; c0.at = prevAt; if (!prevAt) { c0.x = CHOME[g.i][0]; c0.y = CHOME[g.i][1]; } draw(); if (!prevAt) tapPick(g); return; }
        chockUp(g);
      }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    }
    function chockUp(g) {
        var c = st.chock[g.i], best = null, bd = 90;
        Object.keys(CHOCKS).forEach(function (k) { var d = Math.hypot(CHOCKS[k].x + (CHOCKS[k].flip ? -40 : 40) - (c.x + 40), FLOOR - c.y); if (d < bd) { bd = d; best = k; } });
        if (!best) { c.x = CHOME[g.i][0]; c.y = CHOME[g.i][1]; draw(); return; }
        var other = st.chock[1 - g.i];
        if (other.at === best) { c.x = CHOME[g.i][0]; c.y = CHOME[g.i][1]; draw(); return say('That spot already has a chock.', 'bad'); }
        if (!CHOCKS[best].rear) {
          c.x = CHOME[g.i][0]; c.y = CHOME[g.i][1]; draw(); oops();
          return say('<b>✗ Not the front wheel.</b> The front is the end going UP. Once those tires leave the ground, a chock there does nothing. <div class="rightans">Chock the wheel that stays on the ground: the BACK wheel, one chock in front of it and one behind it.</div>', 'bad');
        }
        c.at = best; sfx.clip(); draw();
        if (st.chock[0].at && st.chock[1].at) { step('jack'); say('<b>✓ The back wheel is blocked both ways.</b> The car can’t roll forward or backward.', 'good'); }
        else say('<b>✓ One chock in.</b> Now block the other side of the same tire.', 'good');
    }

    /* ---------- the jack ---------- */
    function jackDrag(g) {
      var grab = null, moved = false, p0 = null;
      g.body.tapTo = function (p) { st.jx = clamp(p.x, 150, 1460); jackUp(); };
      g.body.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (st.phase === 'prep') return say('Finish getting ready first: tap the three safe things below.', 'bad');
        if (st.phase === 'chocks') return say('Chock the back wheel first, so the car can’t roll while you lift it.', 'bad');
        if (st.phase !== 'jack' && st.phase !== 'jackout') {
          if (st.L > 0) return say('Don’t roll the jack while it’s holding the car. The car could slide off.', 'bad');
          return;
        }
        if (st.phase === 'jackout' && sadH(st.th) >= CLR) return;
        ev.preventDefault(); F.audio();
        var p = toScene(ev); grab = p.x - st.jx; p0 = p; moved = false;
        g.body.setPointerCapture(ev.pointerId); g.body.classList.add('drag'); svg.classList.add('dragging');
        st.chockRings.style.display = 'none'; st.standRing.style.display = 'none';
      });
      g.body.addEventListener('pointermove', function (ev) {
        if (grab == null) return; var p = toScene(ev); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; moved = true; st.jx = clamp(p.x - grab, 150, 1460);
        var n = nearSpot(); Object.keys(SPOTS).forEach(function (k) { SPOTS[k].ring.classList.toggle('near', k === n); }); draw();
      });
      function up() {
        if (grab == null) return; grab = null; g.body.classList.remove('drag'); svg.classList.remove('dragging'); st.chockRings.style.display = '';
        Object.keys(SPOTS).forEach(function (k) { SPOTS[k].ring.classList.remove('near'); });
        if (!moved) { draw(); return tapPick(g.body); }
        jackUp();
      }
      g.body.addEventListener('pointerup', up); g.body.addEventListener('pointercancel', up);
    }
    function jackUp() {
        if (st.phase === 'jackout') {
          if (st.jx < BX + 20) { st.jx = JHOME; draw(); return finish(); }
          return say('Roll it all the way out from under the car.', '');
        }
        var n = nearSpot();
        if (!n) { if (st.jx > BX + 40) say('Put the saddle right under a strong lift point. Look for the small marks.', ''); homeJack(); return; }
        placeJack(n);
    }
    function nearSpot() { var best = null, bd = 34; Object.keys(SPOTS).forEach(function (k) { var d = Math.abs(SPOTS[k].x - st.jx); if (d < bd) { bd = d; best = k; } }); return best; }
    function homeJack() { var from = st.jx; animate(350, function (k) { st.jx = from + (JHOME - from) * (1 - Math.pow(1 - k, 3)); draw(); }); }
    function placeJack(k) {
      st.jx = SPOTS[k].x; draw();
      if (k === 'pinchF') { homeJack(); return say('<b>That IS a lift point,</b> but this time it’s where the jack STAND goes. To raise the whole front, put the jack under the front jacking point on the frame (the little mark up front). Then both pinch welds are free for the stands.', ''); }
      if (k === 'pinchR') { homeJack(); return say('<b>That’s a lift point for the BACK of the car.</b> We’re lifting the front (the back wheel has the chocks). Use the front jacking point on the frame.', ''); }
      st.spot = k; F.tone(300, 0.08, 0.15, 'square');
      step('pump');
      if (k === 'jackpt') say('<b>✓ Saddle under the front jacking point.</b> That’s a strong part of the frame, made for a jack.', 'good');
      else say('The jack is under the car. Pump the handle.', '');
    }
    function handleDrag(h) {
      var on = false, moved = false;
      h.addEventListener('pointerdown', function (ev) {
        ev.stopPropagation();
        if (st.busy) return;
        if (!st.spot) { if (st.phase === 'jack') { ev.preventDefault(); F.audio(); return tapPick(st.jack.body); } return say('Roll the jack under the car first.', ''); }
        ev.preventDefault(); F.audio(); on = true; moved = false; h.setPointerCapture(ev.pointerId);
      });
      h.addEventListener('pointermove', function (ev) {
        if (!on) return; moved = true;
        var p = toScene(ev), sl = sadLocal(st.th), gx = st.jx + JS * sl[0], gy = FLOOR - 327 * JS;
        var px = gx - JS * 456, py = gy + JS * 255;           /* handle pivot in the scene (the jack is mirrored) */
        var ang = Math.atan2(py - p.y, px - p.x) * 180 / Math.PI;  /* 0 = flat pointing out front, + = up */
        st.hand = clamp(74.6 - ang, 0, 60);
        if (st.hand > 45 && st.armed) { st.armed = false; pump(); }
        if (st.hand < 15) st.armed = true;
        draw();
      });
      function up(ev) { if (on && !moved && ev && ev.type === 'pointerup') { if (st.phase === 'jackout') tapPick(st.jack.body); else tapPump(); } on = false; }
      h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
      h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pump(); } });
    }
    /* one pump by tapping (the handle swings down and back up) */
    function tapPump() {
      if (st.busy || !st.spot) return;
      st.hand = 50; draw(); pump();
      later(function () { if (!st.busy) { st.hand = 0; st.armed = true; draw(); } }, 160);
    }
    function pump() {
      if (st.busy || !st.spot) return;
      if (st.valve > 0) return say('Nothing happens: the release valve is open. Turn it back to closed, then pump.', '');
      F.noise(0.08, 0.25, 900); F.tone(110, 0.07, 0.12, 'square');
      if (st.spot !== 'jackpt') {
        st.th = Math.min(THMAX, st.th + PUMPDEG);
        var Lw = sadH(st.th) - SPOTS[st.spot].c;
        st.carDY = Math.max(0, Lw) * 0.6; update();
        if (Lw >= 14) failSpot(st.spot);
        return;
      }
      if (st.th >= THMAX) return say('The jack is as high as it goes. That’s plenty.', '');
      st.th = Math.min(THMAX, st.th + PUMPDEG); update();
    }

    /* ---------- the release valve ---------- */
    function dialDrag() {
      var last = null;
      st.dial.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (!st.spot) return say('The release valve is on the jack. Roll the jack under the car first.', '');
        ev.preventDefault(); F.audio(); var p = toSvg(ev); last = Math.atan2(p.y - DIAL.y, p.x - DIAL.x) * 180 / Math.PI;
        st.dial.setPointerCapture(ev.pointerId);
      });
      st.dial.addEventListener('pointermove', function (ev) {
        if (last == null) return;
        var p = toSvg(ev), a = Math.atan2(p.y - DIAL.y, p.x - DIAL.x) * 180 / Math.PI, d = a - last;
        if (d > 180) d -= 360; if (d < -180) d += 360; last = a;
        setValve(st.valve - d);
      });
      function up() { last = null; }
      st.dial.addEventListener('pointerup', up); st.dial.addEventListener('pointercancel', up);
      st.dial.addEventListener('keydown', function (e) {
        if (!st.spot || st.busy) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setValve(st.valve + 15); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setValve(st.valve - 15); }
      });
    }
    function setValve(v) {
      st.valve = clamp(v, 0, 180);
      if (st.valve >= 110 && st.L > 2 && !st.busy) return hardDrop();
      if (st.phase === 'lowerSt' && st.valve > 0) { var a = st.stand[0], b = st.stand[1]; if (!(a.placed && b.placed && a.n >= 4 && b.n >= 4)) { st.valve = 0; oops(); draw(); return say('<b>✗ The stands aren’t ready.</b> Both stands must be under the pinch welds and raised up close to the car before you lower it.', 'bad'); } }
      draw();
    }

    /* ---------- jack stands ---------- */
    function standDrag(g) {
      var mode = null, grab = null, n0 = 0, y0 = 0, moved = false, p0 = null;
      g.tapTo = function (p) {
        var i = st.sg.indexOf(g), s = st.stand[i];
        if (i !== st.side || st.busy) return;
        if (!s.placed && (st.phase === 'stands' || st.phase === 'lowerSt')) { s.x = p.x; s.y = p.y > FLOOR - 200 ? FLOOR : p.y; return standUp(g, 'move'); }
        if (s.placed && st.phase === 'remove') {
          if (Ljack() <= Lrest() + 3) return say('The car’s weight is sitting on that stand. Pump the jack to lift the car just off it first.', '');
          s.placed = false; s.x = p.x; s.y = p.y; return standUp(g, 'out');
        }
      };
      g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        var i = st.sg.indexOf(g); if (i !== st.side) return;
        var s = st.stand[i];
        if (!past('stands') || st.phase === 'done') return;
        if (st.phase === 'pump') return say('Lift the car higher first.', '');
        ev.preventDefault(); F.audio();
        var p = toScene(ev); p0 = p; moved = false;
        if (!s.placed) {
          if (st.phase !== 'stands' && st.phase !== 'lowerSt') return;
          mode = 'move'; grab = [p.x - s.x, p.y - s.y];
        } else if (st.phase === 'remove') {
          if (Ljack() <= Lrest() + 3) return say('The car’s weight is sitting on that stand. Pump the jack to lift the car just off it first.', '');
          mode = 'out'; grab = [p.x - SX, p.y - FLOOR]; s.placed = false; s.x = SX; s.y = FLOOR;
        } else if (st.phase === 'stands' || st.phase === 'lowerSt') {
          mode = 'raise'; n0 = s.n; y0 = p.y;
        } else if (st.phase === 'shake' || st.phase === 'work' || st.phase === 'lift2') return say('Leave the stand alone while the car is on it.', '');
        else return;
        g.setPointerCapture(ev.pointerId); g.classList.add('drag');
        if (mode === 'move') svg.classList.add('dragging');
        st.rings.style.display = 'none'; st.chockRings.style.display = 'none';
      });
      g.addEventListener('pointermove', function (ev) {
        if (!mode) return; var i = st.sg.indexOf(g), s = st.stand[i], p = toScene(ev);
        if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; moved = true;
        if (mode === 'raise') {
          var n = clamp(Math.round(n0 + (y0 - p.y) / NOTCH), 0, NMAX), mx = maxN(i);
          if (n > mx) n = mx;
          if (n < s.n && st.L <= Lrest() + 0.5 && Lrest() > 0) n = s.n;
          if (n !== s.n) { s.n = n; sfx.click(); update(); }
        } else { s.x = p.x - grab[0]; s.y = Math.min(995, p.y - grab[1]); draw(); }
      });
      function up() {
        if (!mode) return; var m = mode; mode = null; g.classList.remove('drag'); svg.classList.remove('dragging');
        st.rings.style.display = ''; st.chockRings.style.display = '';
        if (!moved) {
          var s0 = st.stand[st.sg.indexOf(g)];
          if (m === 'out') { s0.placed = true; s0.x = SX; s0.y = FLOOR; }
          draw();
          if (m === 'raise') return say('Drag the stand’s top up, or tap ▲ Raise the stand top below the picture.', '');
          return tapPick(g);
        }
        standUp(g, m);
      }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    }
    function standUp(g, m) {
        var i = st.sg.indexOf(g), s = st.stand[i];
        if (m === 'move') {
          if (Math.hypot(s.x - SX, s.y - FLOOR) < 80) {
            s.placed = true; s.n = Math.min(s.n, maxN(i)); sfx.clip(); update();
            if (s.n < 4) say('<b>✓ Stand under the pinch weld.</b> Now drag its top UP until it’s just under the car. It clicks into a notch.', 'good');
          } else { s.x = SHOME[0]; s.y = SHOME[1]; draw(); if (s.x !== SX) say('Jack stands go under the pinch weld right behind the front wheel: the strong seam with the little mark.', ''); }
        } else if (m === 'out') {
          if (Math.abs(s.x - SX) < 90 && Math.abs(s.y - FLOOR) < 60) { s.placed = true; s.x = SX; s.y = FLOOR; draw(); return; }
          s.x = SHOME[0]; s.y = SHOME[1]; s.n = 0; sfx.clip(); update();
          if (!st.stand[0].placed && !st.stand[1].placed) { step('down'); say('<b>✓ Both stands are out.</b> Now lower the car slowly.', 'good'); }
          else say('<b>✓ This stand is out.</b> Walk around and pull the other one.', 'good');
          return;
        }
        checkStands();
    }
    /* the stand top up or down one notch (buttons below the picture) */
    function nudgeStand(dir) {
      if (st.busy || (st.phase !== 'stands' && st.phase !== 'lowerSt')) return;
      var i = st.side, s = st.stand[i];
      if (!s.placed) return say('Put the jack stand under the pinch weld first: drag it there, or tap it and then tap the spot.', '');
      var n = clamp(s.n + dir, 0, NMAX), mx = maxN(i);
      if (n > mx) { n = mx; if (dir > 0 && s.n >= mx) say('The stand is right under the car. It can’t go any higher.', ''); }
      if (n < s.n && st.L <= Lrest() + 0.5 && Lrest() > 0) n = s.n;
      if (n !== s.n) { s.n = n; sfx.click(); update(); }
      checkStands();
    }

    /* ---------- tap, then tap where it goes (for students who can't drag) ---------- */
    var picked = null;
    function unpick() { if (picked) picked.classList.remove('raise-sel'); picked = null; }
    function tapPick(g) {
      if (picked === g) { unpick(); fb.innerHTML = ''; return; }
      unpick(); picked = g; g.classList.add('raise-sel'); sfx.click();
      say('Picked up. Now tap where it goes. (Tap it again to put it back.)', '');
    }
    svg.addEventListener('pointerdown', function (ev) {
      if (!picked) return;
      var hit = ev.target.closest ? ev.target.closest('.raise-grab') : null;
      if (hit && !st.ghost.contains(hit)) return; /* tapped an item: it handles itself */
      var g = picked; unpick();
      ev.stopPropagation(); /* the tap is the drop spot, not a tap on the handle or valve under it */
      if (st.busy || !g.isConnected) return;
      ev.preventDefault(); F.audio(); fb.innerHTML = '';
      g.tapTo(toScene(ev));
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && picked && svg.isConnected) { unpick(); fb.innerHTML = ''; } });
    function checkStands() {
      if (st.phase !== 'stands' && st.phase !== 'lowerSt') return;
      var a = st.stand[0], b = st.stand[1], me = st.stand[st.side];
      if (me.placed && me.n >= 4 && !(a.placed && b.placed)) return say('<b>✓ This side’s stand is set and locked.</b> Now walk around and do the other side.', 'good');
      if (a.placed && b.placed && a.n >= 4 && b.n >= 4) {
        if (a.n !== b.n) return say('Set both stands to the SAME notch so the car sits level. (This side: ' + me.n + ', other side: ' + st.stand[1 - st.side].n + '.)', '');
        if (st.phase === 'stands') { step('lowerSt'); say('<b>✓ Both stands are up, close under the car, on the same notch.</b> Now lower the car onto them. Slowly!', 'good'); }
      }
    }

    /* ---------- disasters ---------- */
    function bigText(x, y, t) {
      var sx = st.side ? 1600 - x : x, e = mk('text', { x: sx, y: y, 'text-anchor': 'middle', class: 'raise-big' }, st.big); e.textContent = t;
      e.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.4 }, { opacity: 1, transform: 'scale(1)' }], { duration: 600, fill: 'forwards' });
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
    }
    function shake() { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function dust(x, n) {
      for (var i = 0; i < n; i++) {
        var c = mk('circle', { cx: x + rnd(-80, 80), cy: FLOOR - rnd(0, 20), r: rnd(14, 30), fill: '#b8b2a8', opacity: 0.8 }, st.fx);
        c.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0.8 }, { transform: 'translate(' + rnd(-160, 160) + 'px,' + rnd(-90, -20) + 'px) scale(1.8)', opacity: 0 }], { duration: rnd(700, 1200), fill: 'forwards', easing: 'ease-out' });
      }
    }
    function thud() { F.noise(0.5, 0.8, 380); F.tone(48, 0.5, 0.45); shake(); }
    function dropTo(target, ms, cb) {
      var from = st.L; st.Lov = from;
      animate(ms, function (k) { st.Lov = from + (target - from) * k * k; st.L = st.Lov; draw(); }, function () { st.Lov = target; st.L = target; draw(); cb(); });
    }
    function failMsg(html, label, retry) {
      fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(plain(html), 'Read why');
      act.innerHTML = '<button class="btn primary" id="raiseagain">' + label + '</button>';
      st.actKey = 'fail';
      document.getElementById('raiseagain').onclick = function () { st.fx.innerHTML = ''; st.big.innerHTML = ''; st.carDamage.innerHTML = ''; st.panDent.innerHTML = ''; retry(); };
      guide();
    }
    function backToJack() {
      st.busy = false; st.Lov = null; st.spot = null; st.th = 0; st.hand = 0; st.valve = 0; st.carDY = 0; st.jdx = 0; st.jtilt = 0; st.jx = JHOME;
      st.stand = [{ placed: false, n: 0, x: SHOME[0], y: SHOME[1] }, { placed: false, n: 0, x: SHOME[0], y: SHOME[1] }]; st.side = 0;
      st.creeper.setAttribute('display', 'none'); fb.innerHTML = '';
      st.L = 0; step('jack');
    }
    var FAIL = {
      rocker: ['CRACK!', '<b>✗ CRACK! You jacked on the plastic rocker cover.</b> It’s thin plastic trim, not a lift point. It snapped, and the car slid off the jack.'],
      floor: ['CRUNCH!', '<b>✗ CRUNCH! You jacked under the middle of the floor.</b> The floor is thin sheet metal. The jack punched a dent up into it, and the car tipped off.'],
      pan: ['LEAK!', '<b>✗ CRUNCH! You jacked on the oil pan.</b> The pan is thin and holds the engine oil. It caved in and cracked, oil poured out, and the car slipped off. With no oil, the engine is ruined in minutes.'],
      arm: ['SLIP!', '<b>✗ SLIP! You jacked on a suspension arm.</b> It’s round and it moves with the springs, so the car rose crooked and the jack slid right off.']
    };
    function failSpot(k) {
      st.busy = true; var x = SPOTS[k].x, y = BB;
      if (k === 'rocker') {
        F.noise(0.25, 0.6, 6000);
        for (var i = 0; i < 12; i++) { var sh = mk('path', { d: 'M 0,0 l ' + rnd(8, 18) + ',' + rnd(-6, 6) + ' l ' + rnd(-6, 6) + ',' + rnd(8, 16) + ' Z', fill: '#263544', transform: 'translate(' + (x + rnd(-20, 20)) + ',' + y + ')' }, st.fx); sh.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'translate(' + (x + rnd(-150, 150)) + 'px,' + (FLOOR - 4) + 'px) rotate(' + rnd(-300, 300) + 'deg)' }], { duration: rnd(500, 800), fill: 'forwards', easing: 'cubic-bezier(.3,0,.8,1)' }); }
        mk('path', { d: 'M ' + (x - 40) + ',' + (BB - 6) + ' l 14,-6 l 10,8 l 12,-9 l 10,7 l 14,-5 l 10,6', fill: 'none', stroke: '#0e1a26', 'stroke-width': 4 }, st.carDamage);
      } else if (k === 'floor') {
        F.noise(0.35, 0.6, 2500); F.tone(90, 0.5, 0.25, 'sawtooth');
        mk('path', { d: 'M ' + (x - 60) + ',' + BB + ' Q ' + x + ',' + (BB - 46) + ' ' + (x + 60) + ',' + BB + ' Z', fill: '#0b2240', stroke: '#061528', 'stroke-width': 3 }, st.carDamage);
      } else if (k === 'pan') {
        F.noise(0.3, 0.6, 2500);
        mk('path', { d: 'M ' + (x - 18) + ',' + (BB + 6) + ' Q ' + x + ',' + (BB - 8) + ' ' + (x + 18) + ',' + (BB + 6) + ' Z', fill: '#2f3338' }, st.panDent);
        var pud = mk('ellipse', { cx: x + 10, cy: FLOOR + 6, rx: 4, ry: 2, fill: '#2a1d08', opacity: 0.9 }, st.fx);
        pud.animate([{ rx: 4, ry: 2 }, { rx: 170, ry: 22 }], { duration: 1600, fill: 'forwards' });
        for (var j = 0; j < 14; j++) { var d = mk('circle', { cx: x + rnd(-8, 8), cy: BB + 8, r: rnd(4, 8), fill: '#3b2a0e' }, st.fx); d.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + rnd(-20, 20) + 'px,' + (FLOOR - BB - 8) + 'px)' }], { duration: 420, delay: j * 70, fill: 'forwards', easing: 'ease-in' }); }
      } else if (k === 'arm') {
        F.noise(0.2, 0.4, 4000);
        animate(300, function (q) { st.jdx = -50 * q; st.jtilt = -7 * q; draw(); });
      }
      bigText(x, BB - 150, FAIL[k][0]);
      later(function () {
        var from = st.carDY;
        animate(260, function (q) { st.carDY = from * (1 - q * q); draw(); }, function () {
          thud(); dust(x, 10); st.drops++; oops();
          later(function () {
            failMsg(FAIL[k][1] + ' <div class="rightans">Jack ONLY at a lift point. For the front, that’s the front jacking point on the frame (the small mark). The owner’s manual shows every lift point.</div>', 'Try again', backToJack);
          }, 700);
        });
      }, 650);
    }
    function slideUnderFail() {
      st.busy = true; acts(true);
      st.creeper.setAttribute('display', '');
      animate(900, function (k) { st.creeper.setAttribute('transform', 'translate(' + (1700 - 420 * k) + ',' + FLOOR + ')'); }, function () {
        F.noise(0.3, 0.4, 3000); animate(200, function (q) { st.jdx = 40 * q; st.jtilt = 6 * q; draw(); });
        dropTo(0, 300, function () {
          thud(); dust(FWX, 12); bigText(700, BB - 200, 'CRASH!'); st.drops++; oops();
          later(function () {
            failMsg('<b>✗ CRASH! The car fell off the jack.</b> A jack is only for LIFTING. It can leak down, tip, or slip with no warning. If you had been under there, you would have been crushed. <div class="rightans">Never go under a car held up only by a jack. Put jack stands under it, lower the car onto them, and do a shake test first.</div>', 'Try again', backToJack);
          }, 800);
        });
      });
    }
    function hardDrop() {
      st.busy = true; st.valve = 0; acts(true); F.noise(0.6, 0.35, 5000);
      var rest = Lrest(), tipping = st.phase === 'lowerSt' && rest > 0;
      st.th = 0;
      dropTo(rest, 160, function () {
        thud(); dust(SX, 8);
        if (tipping) {
          var s = st.stand[st.side];
          animate(380, function (k) { s.tip = 75 * k * k; draw(); }, function () {
            s.placed = false;
            dropTo(0, 220, function () {
              thud(); dust(FWX, 12); bigText(700, BB - 200, 'CRASH!'); st.drops++; oops();
              later(function () {
                failMsg('<b>✗ CRASH! You opened the valve too far.</b> The car dropped hard instead of settling. The slam knocked a jack stand over, and the car crashed down. <div class="rightans">Turn the release valve just a LITTLE (stay in the green) so the car comes down slowly and settles onto the stands.</div>', 'Try again', function () {
                  st.busy = false; st.Lov = null; st.stand = [{ placed: false, n: 0, x: SHOME[0], y: SHOME[1] }, { placed: false, n: 0, x: SHOME[0], y: SHOME[1] }]; st.side = 0;
                  st.th = 40; st.valve = 0; fb.innerHTML = ''; step('stands'); update();
                });
              }, 800);
            });
          });
          return;
        }
        bigText(700, BB - 200, 'BANG!'); oops();
        later(function () {
          st.busy = false; st.Lov = null;
          say('<b>✗ BANG! You opened the valve too far, so the car dropped hard.</b> A hard drop can break suspension parts, bend the jack, and crush anything under the car. <div class="rightans">Crack the valve open just a little (the green part) and let the car come down slowly.</div>', 'bad');
          if (st.phase === 'down') { step('jackout'); return; }
          if (st.phase === 'pump' || st.phase === 'stands' || st.phase === 'lowerSt') { if (Lrest() <= 0) step('pump'); else step(st.phase); }
          update();
        }, 500);
      });
    }

    /* ---------- buttons under the picture ---------- */
    function acts(off) {
      st.actKey = st.phase + (st.L > 5 ? 1 : 0);
      if (off) { act.innerHTML = ''; if (st.sg) guide(); return; } /* bar says Watch while busy */
      if (st.phase === 'prep') return prepPanel();
      var h = '';
      if (['pump', 'stands', 'lowerSt'].indexOf(st.phase) >= 0 && st.spot === 'jackpt' && st.L > 5) h += '<button class="btn" id="raiseunder">🛼 Slide under the car now</button>';
      if (['stands', 'lowerSt', 'shake', 'remove'].indexOf(st.phase) >= 0) h += '<button class="btn" id="raisewalk">🔄 Walk to the ' + (st.side ? 'first' : 'other') + ' side</button>';
      if (st.phase === 'shake') h += '<button class="btn primary" id="raiseshake">🤜 Shake test: push hard on the car</button>';
      if (st.phase === 'work') h += '<button class="btn primary" id="raisework">🛼 Slide under on the creeper</button>';
      if ((st.phase === 'pump' || st.phase === 'lift2') && st.spot) h += '<button class="btn primary" id="raisepump">⬇ Pump the jack handle</button>';
      if ((st.phase === 'stands' || st.phase === 'lowerSt')) h += '<button class="btn" id="raisesup">▲ Raise the stand top</button><button class="btn" id="raisesdn">▼ Lower the stand top</button>';
      if (['pump', 'lift2', 'lowerSt', 'down'].indexOf(st.phase) >= 0 && st.spot) h += '<button class="btn" id="raisevopen">↺ Open the release valve a little</button><button class="btn" id="raisevclose">↻ Close the release valve</button>';
      if (st.phase === 'jackout') h += '<button class="btn primary" id="raiseout">◀ Roll the jack out</button>';
      act.innerHTML = h;
      var b;
      if ((b = document.getElementById('raiseout'))) b.onclick = function () {
        if (st.busy || st.phase !== 'jackout') return; F.audio();
        st.jx = Math.max(150, st.jx - 120);
        if (st.jx < BX + 20) { st.jx = JHOME; draw(); return finish(); }
        draw(); say('Keep rolling it out from under the car.', '');
      };
      if ((b = document.getElementById('raisepump'))) b.onclick = function () { F.audio(); tapPump(); };
      if ((b = document.getElementById('raisesup'))) b.onclick = function () { F.audio(); nudgeStand(1); };
      if ((b = document.getElementById('raisesdn'))) b.onclick = function () { F.audio(); nudgeStand(-1); };
      if ((b = document.getElementById('raisevopen'))) b.onclick = function () { if (!st.spot || st.busy) return; F.audio(); setValve(st.valve + 15); };
      if ((b = document.getElementById('raisevclose'))) b.onclick = function () { if (!st.spot || st.busy) return; F.audio(); setValve(st.valve - 15); };
      if ((b = document.getElementById('raiseunder'))) b.onclick = function () { if (!st.busy) slideUnderFail(); };
      if ((b = document.getElementById('raisewalk'))) b.onclick = function () { if (st.busy) return; st.side = 1 - st.side; sfx.click(); acts(); draw(); say(st.side ? 'You walked around to the other side of the car.' : 'You’re back on the first side.', ''); };
      if ((b = document.getElementById('raiseshake'))) b.onclick = shakeTest;
      if ((b = document.getElementById('raisework'))) b.onclick = work;
      if (st.sg) guide();
    }
    function shakeTest() {
      if (st.busy) return; st.busy = true; guide(); F.noise(0.2, 0.2, 600);
      animate(800, function (k) { st.wob = Math.sin(k * Math.PI * 5) * 0.5 * (1 - k); draw(); }, function () {
        st.wob = 0; st.busy = false; step('work');
        say('<b>✓ Solid.</b> You pushed hard and the car didn’t move on the stands. Now it’s safe to go under.', 'good');
      });
    }
    function work() {
      if (st.busy) return; st.busy = true; acts(true);
      st.creeper.setAttribute('display', '');
      animate(1000, function (k) { st.creeper.setAttribute('transform', 'translate(' + (1700 - 800 * k) + ',' + FLOOR + ')'); }, function () {
        say('<b>✓ You’re under a car that is held by jack stands.</b> The jack stays just under it as a backup. (Pretend you changed the oil.)', 'good');
        later(function () {
          animate(800, function (k) { st.creeper.setAttribute('transform', 'translate(' + (900 + 800 * k) + ',' + FLOOR + ')'); }, function () {
            st.creeper.setAttribute('display', 'none'); st.busy = false; step('lift2');
          });
        }, 1800);
      });
    }

    /* ---------- safety setup ---------- */
    var PREP = [
      ['flat', true, 'Park on flat, hard ground (concrete)', 'A jack and stands need flat, hard ground. On a slope or soft ground they can tip or sink.'],
      ['park', true, 'Engine off, in Park, parking brake on', 'Park and the parking brake help keep the car from rolling while it’s up.'],
      ['manual', true, 'Find the lift points in the owner’s manual', 'The manual shows the strong spots made for a jack and for jack stands.'],
      ['grass', false, 'Park on the grass so the car can’t slide', 'Grass and dirt are soft. The jack and stands can sink or tip. Use flat concrete.'],
      ['blocks', false, 'Use cinder blocks or bricks instead of jack stands', 'Blocks and bricks can crack and crumble under the weight with no warning. Only real jack stands.'],
      ['neutral', false, 'Put the car in Neutral so it moves with the jack', 'A car in Neutral can roll right off the jack. Use Park and the parking brake.']
    ];
    function prepPanel() {
      var got = st.prepGot, order = PREP.slice().sort(function () { return Math.random() - 0.5; });
      act.innerHTML = '<div class="jprepgrid" style="width:100%">' + order.map(function (p) { return '<button class="jprepbtn" data-k="' + p[0] + '">' + ui.esc(p[2]) + '</button>'; }).join('') + '</div>';
      [].forEach.call(act.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var p = PREP.filter(function (x) { return x[0] === b.dataset.k; })[0]; b.disabled = true;
          if (!p[1]) { oops(); b.classList.add('no'); guide(); return say('<b>✗ No.</b> ' + ui.esc(p[3]), 'bad'); }
          got[p[0]] = 1; b.classList.add('ok'); sfx.clip(); guide();
          if (Object.keys(got).length === 3) { step('chocks'); return say('<b>✓ Ready.</b> ' + ui.esc(p[3]) + ' Now the chocks.', 'good'); }
          say('<b>✓ Yes.</b> ' + ui.esc(p[3]), 'good');
        };
      });
    }

    function finish() {
      step('done');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:raise', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 You raised the car safely and put it back down!</b> Mistakes: ' + st.mistakes + '. Drops: ' + st.drops + '. <div class="rightans"><b>The order:</b> flat hard ground, Park, parking brake. Chock the wheels that stay down. Jack ONLY at a lift point. Pump it up. Jack stands under the pinch welds on both sides, same notch. Lower SLOWLY onto the stands. Shake test. Then you can go under. To finish: lift off the stands, pull them out, lower slowly, roll the jack out, take the chocks away.</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="raisedo">Do it again</button>';
      document.getElementById('raisedo').onclick = reset;
      guide();
    }

    function reset() {
      ui.stopTalk();
      if (st) st.timers.forEach(clearTimeout);
      st = { phase: 'prep', mistakes: 0, drops: 0, side: 0, jx: JHOME, jdx: 0, jtilt: 0, spot: null, th: 0, hand: 0, armed: true, valve: 0, L: 0, Lov: null, carDY: 0, wob: 0,
        stand: [{ placed: false, n: 0, x: SHOME[0], y: SHOME[1] }, { placed: false, n: 0, x: SHOME[0], y: SHOME[1] }],
        chock: [{ at: null, x: CHOME[0][0], y: CHOME[0][1] }, { at: null, x: CHOME[1][0], y: CHOME[1][1] }],
        timers: [], busy: false, prepGot: {}, actKey: '' };
      build(); fb.innerHTML = ''; step('prep');
      if (!loopOn) { loopOn = true; requestAnimationFrame(tick); }
    }
    reset();
  };
})();
