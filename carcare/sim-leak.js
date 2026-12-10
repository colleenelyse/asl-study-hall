/* asl.cool/carcare: Find the leak (2026-12-09).
   A see-through, top-down view of a car parked on a driveway (front at the top, driver's side on the left) with a puddle under it.
   Inspect: tap the puddle (where it is), drag the white paper towel onto it (the true color), drag the glove onto it (feel),
   press Waft (smell from a step back, never nose-to-fluid). Then name the fluid and decide: normal, get it fixed soon, or don't drive.
   Five random cases a round from: engine oil, coolant, transmission fluid, power steering fluid, brake fluid, washer fluid,
   A/C water (normal) and gasoline. Colors follow the class: oil brown/black (amber new), coolant green/orange/pink and sweet,
   ATF red, washer blue, brake fluid clear to light yellow (serious), A/C clear water (normal). */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'leak', unit: 'vin', icon: '💧', title: 'Find the leak', sub: 'Blot it, feel it with a glove, and waft the smell from a step back. What is leaking, and can you drive?' });

  var CSS = '.lk-lbl{font:800 24px system-ui,sans-serif;fill:#e9ecf7;stroke:#1d2a55;stroke-width:5px;paint-order:stroke;pointer-events:none;letter-spacing:1px}' +
    '.lk-t{font:800 30px system-ui,sans-serif;fill:#eef0fa;pointer-events:none}' +
    '.lk-sm{font:700 24px system-ui,sans-serif;fill:#3a3f5c;pointer-events:none}' +
    '.lk-grab{cursor:grab}.sim.dragging .lk-grab{cursor:grabbing}.lk-tap{cursor:pointer}' +
    '.lk-ring{fill:none;stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 10;opacity:0;pointer-events:none;transition:opacity .2s}' +
    '.sim.dragging .lk-ring{opacity:.8}' +
    '.lk-drip{animation:lkdrip 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes lkdrip{0%{transform:scale(.2);opacity:.9}100%{transform:scale(1.6);opacity:0}}' +
    '.lk-clues{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:10px}' +
    '.lk-clue{background:var(--card2);border:2px solid var(--line);border-radius:12px;padding:8px 12px;min-height:64px}' +
    '.lk-clue.got{border-color:var(--blue)}.lk-clue b{display:block;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}' +
    '.lk-clue span{font-size:16px}.lk-sw{display:inline-block;width:22px;height:22px;border-radius:50%;vertical-align:middle;margin-right:6px;border:2px solid #fff}' +
    '.lk-q{font-weight:800;width:100%;margin:2px 0}.lk-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;width:100%}' +
    '.lk-opt{border:2px solid var(--line);background:var(--card2);border-radius:12px;padding:10px 12px;font:inherit;font-weight:700;color:var(--ink);text-align:left;cursor:pointer}' +
    '.lk-opt:hover:not(:disabled){border-color:var(--purple)}.lk-opt.right{border-color:var(--good);background:var(--goodbg)}.lk-opt.wrong{border-color:var(--bad);background:var(--badbg);opacity:.8}' +
    '.lk-sum{margin:6px 0 0;padding-left:22px}.lk-sum li{margin:3px 0}' +
    '@media (prefers-reduced-motion:reduce){.lk-drip{animation:none;opacity:.5}}';
  function addCss() { if (document.getElementById('leak-style')) return; var s = document.createElement('style'); s.id = 'leak-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉|📍|🎨|✋|👃/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mix(hex, to, k) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) * (1 - k) + ((b >> 16) & 255) * k), g = Math.round(((a >> 8) & 255) * (1 - k) + ((b >> 8) & 255) * k), bl = Math.round((a & 255) * (1 - k) + (b & 255) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  /* spots in the 1600 x 1000 view; the car's front is at the top, driver's side on the left */
  var WHEEL = { fl: [352, 240, 'just inside the front left (driver’s side) wheel'], fr: [688, 240, 'just inside the front right (passenger side) wheel'], rl: [352, 752, 'just inside the rear left wheel'], rr: [688, 752, 'just inside the rear right wheel'] };
  var FL = {
    oil: { name: 'Engine oil', fact: 'brown or black (amber when it’s new), slippery and oily, and it drips under the engine', dec: 'fix',
      looks: [['#3a2614', 'dark brown, almost black'], ['#c98a1b', 'amber (newer oil)']],
      feel: 'Slippery and oily. It doesn’t wipe off easily.', smell: ['Like motor oil.', 'Like oil, a little burnt (it dripped on the hot exhaust).'],
      where: [[520, 262, 'Under the engine, front middle of the car']],
      story: ['The car has been parked overnight.', 'Your neighbor says your car leaves a spot every night.'] },
    coolant: { name: 'Coolant (antifreeze)', fact: 'green, orange or pink, a little slimy, smells sweet, and drips at the front by the radiator or under the engine', dec: 'fix',
      looks: [['#36c94a', 'bright green'], ['#ff8a1c', 'orange'], ['#ff6f9a', 'pink']],
      feel: 'A little slimy, but mostly watery.', smell: ['Sweet, almost like syrup.'],
      where: [[520, 150, 'At the very front, under the radiator'], [520, 236, 'Under the front of the engine']],
      story: ['The temperature gauge has been running a little high.', 'You notice a puddle after a drive.'] },
    trans: { name: 'Transmission fluid (ATF)', fact: 'red (brownish red when it’s old), oily, and it drips under the middle of the car', dec: 'fix',
      looks: [['#d0202a', 'bright red'], ['#8c2b1c', 'dark brownish red']],
      feel: 'Oily and slippery.', smell: ['Oily, like petroleum.', 'Burnt (old, overheated fluid).'],
      where: [[520, 420, 'Under the middle of the car, behind the engine']],
      story: ['The car shifts a little late lately.', 'The car has been parked overnight.'] },
    ps: { name: 'Power steering fluid', fact: 'red, or clear to amber, oily, and it drips at the front near the engine, often on the driver’s side', dec: 'fix',
      looks: [['#c8323a', 'red'], ['#d9b25a', 'clear amber']],
      feel: 'Oily and slippery.', smell: ['Oily, a little burnt.'],
      where: [[402, 236, 'Front, driver’s side, next to the engine']],
      story: ['The steering whines when you turn the wheel all the way.', 'Steering feels a little heavier than usual.'] },
    brake: { name: 'Brake fluid', fact: 'clear to light yellow, slick, and it drips near a wheel or under the brake master cylinder on the driver’s side', dec: 'dont',
      looks: [['#efe3a8', 'clear to light yellow']],
      feel: 'Slick, a little oily.', smell: ['Very little smell.'],
      where: null,
      story: ['The brake pedal felt a little soft this morning.', 'The car has been parked overnight.'] },
    washer: { name: 'Washer fluid', fact: 'bright blue, thin like water, smells like window cleaner, and drips at a front corner', dec: 'fix',
      looks: [['#2f8fff', 'bright blue']],
      feel: 'Thin, like water.', smell: ['Like window cleaner.'],
      where: [[652, 182, 'Front corner, passenger side']],
      story: ['The washer tank seems empty again.', 'The car has been parked overnight.'] },
    ac: { name: 'Water (from the A/C)', fact: 'clear water with no smell, under the front passenger side after the A/C runs on a hot day', dec: 'normal',
      looks: [['#e8f1f5', 'clear, like water']],
      feel: 'Thin. It’s just water.', smell: ['No smell at all.'],
      where: [[660, 372, 'Under the front passenger side, behind the front wheel']],
      story: ['You just got home on a hot day with the A/C blasting.'] },
    gas: { name: 'Gasoline', fact: 'clear and very thin, it dries fast, it smells strongly of gas, and it drips under the rear by the gas tank', dec: 'dont',
      looks: [['#efeee0', 'clear, with a rainbow shine']],
      feel: 'Very thin. It dries fast and feels cold.', smell: ['Strong gasoline smell!'],
      where: [[520, 790, 'Under the rear of the car, by the gas tank']],
      story: ['There’s a strong smell near the back of the car.'] }
  };
  var ORDER = ['oil', 'coolant', 'trans', 'ps', 'brake', 'washer', 'ac', 'gas'];
  var DEC = { normal: 'Normal: nothing to fix', fix: 'Get it fixed soon', dont: 'Don’t drive: tow it' };
  var WHY = {
    oil: { fix: '<b>✓ Get it fixed soon.</b> Check the dipstick and add oil if it’s low. Oil dripping on the hot exhaust can smoke or catch fire, and running low ruins the engine.',
      normal: 'Oil leaks are never normal. Low oil can ruin the engine, and oil on a hot exhaust can smoke or catch fire.',
      dont: 'A small drip isn’t an emergency. Check the dipstick, top it off, and get it fixed soon. (If the red oil pressure light comes on, stop right away.)' },
    coolant: { fix: '<b>✓ Get it fixed soon.</b> When the engine is cold, check the level and top it off with 50/50. Clean up the puddle: coolant tastes sweet and poisons pets.',
      normal: 'Coolant leaks are not normal. Low coolant makes the engine overheat.',
      dont: 'A small drip isn’t an emergency. Top it off when the engine is cold and get it fixed soon. (If the temperature gauge climbs, pull over.)' },
    trans: { fix: '<b>✓ Get it fixed soon.</b> Check the transmission fluid. Low ATF makes the transmission slip and can ruin it, and that’s an expensive repair.',
      normal: 'Transmission fluid leaks are not normal. Low fluid can ruin the transmission.',
      dont: 'A small drip isn’t an emergency. Check the level and get it fixed soon.' },
    ps: { fix: '<b>✓ Get it fixed soon.</b> Check the power steering fluid. When it runs low, the pump whines and the steering gets hard to turn.',
      normal: 'Power steering leaks are not normal. Low fluid wears out the pump and makes steering hard.',
      dont: 'A small drip isn’t an emergency. Top it off and get it fixed soon.' },
    brake: { dont: '<b>✓ Don’t drive it.</b> A brake fluid leak means the brakes can fail. Have it towed to a shop.',
      normal: 'Brake fluid leaks are never normal. Cars split the brakes into two circuits, so one burst line usually leaves about half your brakes. But the pedal sinks low and stops take much longer, so it is still unsafe to drive.',
      fix: 'This is more serious than “soon.” With a brake leak, the brakes could fail on the way to the shop. Don’t drive it: have it towed.' },
    washer: { fix: '<b>✓ Get it fixed soon.</b> It isn’t dangerous, but you need washer fluid to clean your windshield, so fix the tank or hose.',
      normal: 'Not normal: the washer tank or a hose is leaking. It isn’t dangerous, but you need washer fluid to see.',
      dont: 'It’s just washer fluid. It’s safe to drive. Get it fixed when you can.' },
    ac: { normal: '<b>✓ Normal.</b> The A/C pulls water out of the air and drips it under the front passenger side. Clear water with no smell on a hot day = nothing to fix.',
      fix: 'Nothing to fix. Clear water with no smell under the front passenger side after running the A/C is normal (condensation).',
      dont: 'It’s just water from the A/C. That’s normal, so the car is safe to drive.' },
    gas: { dont: '<b>✓ Don’t drive it, and don’t even start it.</b> Gas fumes can catch fire from a spark. Keep flames and cigarettes away and have it towed.',
      normal: 'A gas leak is never normal. It’s a fire risk.',
      fix: 'Gas leaks are a fire risk. Don’t drive it, even to the shop. Have it towed.' }
  };

  CC.sims.leak = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep" id="lkstep"></div><div class="simstats" id="lkstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="lksvg" viewBox="0 0 1600 1000" aria-label="A see-through view of a car from above, parked on a driveway with a puddle under it, and inspection tools"></svg></div>' +
      '<div class="lk-clues" id="lkclues"></div>' +
      '<div id="lkfb" class="simfb"></div><div class="actions" id="lkact"></div>';
    var svg = box.querySelector('#lksvg'), stepEl = box.querySelector('#lkstep'), fb = box.querySelector('#lkfb'), act = box.querySelector('#lkact'), stats = box.querySelector('#lkstats'), cluesEl = box.querySelector('#lkclues');
    var st, L = {};

    function t(x, y, s, cls, parent, extra) { var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in extra || {}) a[k] = extra[k]; var e = mk('text', a, parent); e.textContent = s; if (extra && extra.fill) e.style.fill = extra.fill; if (extra && extra['font-size']) e.style.fontSize = extra['font-size'] + 'px'; return e; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || strip(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Case ' + Math.min(st.n + 1, 5) + ' of 5</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); showStats(); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    /* the yellow bar during a case: the next clue to collect, then the question */
    function guide() {
      var c = st.cur, opts = [].slice.call(act.querySelectorAll('.lk-opt:not([disabled])'));
      if (st.phase === 'inspect' || st.phase === 'id') {
        if (!c.clues.where) { setStep('Tap the puddle under the car.'); return nextOn([L.puddle]); }
        if (!c.clues.color) { setStep('Drag (or tap) the white paper towel onto the puddle.'); return nextOn([L.towel]); }
        if (!c.clues.feel) { setStep('Drag (or tap) the glove onto the puddle.'); return nextOn([L.glove]); }
        if (!c.clues.smell) { setStep('Tap WAFT to smell it from a step back.'); return nextOn([L.sniff]); }
        setStep('What is leaking? Pick an answer below the clues.'); return nextOn(opts);
      }
      if (st.phase === 'decide') { setStep('What should the owner do? Pick one below.'); return nextOn(opts); }
    }
    function bad(html) { st.mistakes++; st.cur.miss++; showStats(); say(html, 'bad'); }

    /* ---------- the driveway and the car ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="lkconc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9b8b2"/><stop offset="1" stop-color="#a3a29b"/></linearGradient>' +
        '<linearGradient id="lksheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#9ff" stop-opacity=".18"/></linearGradient>';
      mk('rect', { x: 0, y: 0, width: 1060, height: 1000, fill: 'url(#lkconc)' }, svg);
      for (var i = 1; i < 4; i++) mk('line', { x1: 0, x2: 1060, y1: i * 250, y2: i * 250, stroke: '#8f8e88', 'stroke-width': 3 }, svg);
      mk('line', { x1: 530, x2: 530, y1: 0, y2: 1000, stroke: '#8f8e88', 'stroke-width': 3, opacity: 0.5 }, svg);
      for (var s = 0; s < 220; s++) mk('circle', { cx: rnd(0, 1060), cy: rnd(0, 1000), r: rnd(1, 3), fill: s % 2 ? '#8d8c86' : '#c9c8c2' }, svg);
      /* car body, see-through */
      var car = mk('g', {}, svg);
      mk('path', { d: 'M 520,78 C 640,78 742,96 748,180 L 752,820 C 750,905 650,922 520,922 C 390,922 290,905 288,820 L 292,180 C 298,96 400,78 520,78 Z', fill: '#4f6fcf', opacity: 0.32, stroke: '#2b3f86', 'stroke-width': 8 }, car);
      mk('path', { d: 'M 330,340 Q 520,300 710,340 L 690,410 Q 520,385 350,410 Z', fill: '#1d2a55', opacity: 0.35 }, car);
      mk('path', { d: 'M 350,700 Q 520,722 690,700 L 705,760 Q 520,790 335,760 Z', fill: '#1d2a55', opacity: 0.35 }, car);
      Object.keys(WHEEL).forEach(function (k) { var w = WHEEL[k], x = k[1] === 'l' ? 262 : 718; mk('rect', { x: x, y: w[1] - 66, width: 60, height: 132, rx: 14, fill: '#1b1b1f', opacity: 0.8 }, car); });
      L.puddle = mk('g', {}, svg);
      /* parts (x-ray) */
      var P = mk('g', { opacity: 0.92 }, svg);
      function part(x, y, w, h, label) { mk('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: '#2c3350', 'fill-opacity': 0.12, stroke: '#e9ecf7', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, P); t(x + w / 2, y + h / 2 + 8, label, 'lk-lbl', P); }
      part(400, 104, 240, 34, 'RADIATOR');
      part(444, 168, 152, 132, 'ENGINE');
      part(486, 312, 68, 166, '');
      t(520, 396, 'TRANS', 'lk-lbl', P, { transform: 'rotate(-90 520 396)' });
      part(372, 206, 58, 56, 'P/S');
      part(616, 150, 74, 66, '');
      t(653, 190, 'WASH', 'lk-lbl', P, { 'font-size': 22 });
      part(366, 300, 62, 42, '');
      t(397, 328, 'BRK', 'lk-lbl', P, { 'font-size': 22 });
      part(430, 720, 180, 96, 'GAS TANK');
      mk('circle', { cx: 660, cy: 352, r: 12, fill: '#e9ecf7', opacity: 0.8 }, P);
      t(660, 326, 'A/C drain', 'lk-lbl', P, { 'font-size': 22 });
      /* brake lines */
      mk('path', { d: 'M 397,342 L 397,400 L 352,400 L 352,306 M 397,400 L 688,400 L 688,306 M 397,400 L 397,640 L 352,640 L 352,686 M 397,640 L 688,640 L 688,686', fill: 'none', stroke: '#e9ecf7', 'stroke-width': 3, opacity: 0.55 }, P);
      t(520, 50, 'FRONT', 'lk-lbl', svg, { fill: '#2b2e39' }).style.stroke = 'none';
      t(140, 980, '◀ driver’s side', 'lk-sm', svg);
      t(920, 980, 'passenger side ▶', 'lk-sm', svg);
      L.ring = mk('g', {}, svg);
      L.hit = mk('g', { class: 'lk-tap', role: 'button', tabindex: 0, 'aria-label': 'The puddle' }, svg);
      L.hit.addEventListener('click', tapPuddle);
      L.hit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapPuddle(); } });
      /* tool tray */
      mk('rect', { x: 1060, y: 0, width: 540, height: 1000, fill: '#e9e5e4' }, svg);
      mk('rect', { x: 1060, y: 0, width: 6, height: 1000, fill: '#c9c3bd' }, svg);
      t(1330, 70, 'TOOLS', 'lk-sm', svg, { 'font-size': 30 });
      t(1330, 108, 'drag or tap them', 'lk-sm', svg, { 'font-size': 22 });
      L.tools = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
      makeTowel(); makeGlove(); makeSniff();
    }
    function blobPath(cx, cy, r) {
      var n = 11, pts = [];
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, rr = r * rnd(0.72, 1.18); pts.push([cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr * 0.85]); }
      var d = '';
      for (var k = 0; k < n; k++) {
        var p = pts[k], q = pts[(k + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (!k) { var z = pts[n - 1], m0 = [(z[0] + p[0]) / 2, (z[1] + p[1]) / 2]; d = 'M ' + m0[0].toFixed(1) + ',' + m0[1].toFixed(1); }
        d += ' Q ' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ' + m[0].toFixed(1) + ',' + m[1].toFixed(1);
      }
      return d + ' Z';
    }

    /* ---------- tools ---------- */
    function tool(g, hx, hy, onDrop) {
      var pos = { x: hx, y: hy }, grab = null, start = null;
      function place(x, y) { pos.x = x; pos.y = y; g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
      place(hx, hy);
      g.addEventListener('pointerdown', function (ev) {
        if ((st.phase !== 'inspect' && st.phase !== 'id') || st.busy) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - pos.x, p.y - pos.y]; start = [pos.x, pos.y];
        try { g.setPointerCapture(ev.pointerId); } catch (e) {}
        L.tools.appendChild(g); svg.classList.add('dragging');
      });
      g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); place(p.x - grab[0], p.y - grab[1]); });
      function up(ev) {
        if (!grab) return; grab = null; svg.classList.remove('dragging');
        /* a tap (no real movement) uses the tool on the puddle, the same as Enter */
        if (start && Math.hypot(pos.x - start[0], pos.y - start[1]) < 12) return onDrop(place);
        var c = st.cur, near = c && Math.hypot(pos.x - c.x, pos.y - c.y) < c.r * 1.3 + 70;
        if (near) onDrop(place); else { place(hx, hy); if (pos.x < 1060) say('Not on the puddle. Drop it right on the wet spot.', ''); }
      }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && (st.phase === 'inspect' || st.phase === 'id')) { e.preventDefault(); onDrop(place); } });
      return place;
    }
    function makeTowel() {
      var g = L.towel = mk('g', { class: 'lk-grab', role: 'button', tabindex: 0, 'aria-label': 'White paper towel' }, L.tools);
      mk('rect', { x: -90, y: -80, width: 180, height: 160, rx: 8, fill: '#fff', stroke: '#c9ccd6', 'stroke-width': 4 }, g);
      for (var i = 0; i < 5; i++) mk('line', { x1: -80, x2: 80, y1: -60 + i * 30, y2: -60 + i * 30, stroke: '#eef0f5', 'stroke-width': 3 }, g);
      L.blot = mk('path', { d: blobPath(0, 0, 40), fill: 'none', opacity: 0 }, g);
      t(0, 116, 'paper towel', 'lk-sm', g);
      var home = [1330, 270];
      L.towelPlace = tool(g, home[0], home[1], function (place) {
        var c = st.cur;
        place(c.x, c.y); sfx.click();
        L.blot.setAttribute('fill', c.look[0]); L.blot.setAttribute('opacity', c.fl === 'ac' ? 0.35 : c.fl === 'gas' ? 0.3 : 0.92);
        if (c.fl === 'gas' && !RM) L.blot.animate([{ opacity: 0.35 }, { opacity: 0.08 }], { duration: 3000, delay: 800, fill: 'forwards' });
        setTimeout(function () {
          place(home[0], home[1]);
          clue('color', '🎨 Color', '<span class="lk-sw" style="background:' + c.look[0] + '"></span>' + c.look[1] + (c.fl === 'gas' ? ' (it dries off the towel fast)' : ''), 'Color: ' + c.look[1] + (c.fl === 'gas' ? ', and it dries off the towel fast.' : '.'));
          say('<b>The paper towel shows the true color:</b> ' + c.look[1] + '. On the concrete it just looked like a dark wet spot.', '');
          showId(); guide();
        }, RM ? 100 : 600);
      });
    }
    function makeGlove() {
      var g = L.glove = mk('g', { class: 'lk-grab', role: 'button', tabindex: 0, 'aria-label': 'Glove, to feel the fluid' }, L.tools);
      mk('path', { d: 'M -50,70 L -50,-10 L -62,-40 Q -66,-58 -50,-56 L -36,-30 L -36,-70 Q -36,-84 -24,-84 Q -12,-84 -12,-70 L -12,-82 Q -12,-96 0,-96 Q 12,-96 12,-82 L 12,-74 Q 12,-88 24,-88 Q 36,-88 36,-74 L 36,-56 Q 36,-68 46,-68 Q 58,-68 58,-54 L 58,20 Q 58,70 20,70 Z', fill: '#7ec8a5', stroke: '#3e8a66', 'stroke-width': 4 }, g);
      t(0, 112, 'glove (feel it)', 'lk-sm', g);
      var home = [1330, 540];
      tool(g, home[0], home[1], function (place) {
        var c = st.cur; place(c.x, c.y); sfx.click();
        setTimeout(function () { place(home[0], home[1]); clue('feel', '✋ Feel', ui.esc(c.feelTxt), 'Feel: ' + c.feelTxt); say('<b>Feel:</b> ' + ui.esc(c.feelTxt) + ' (Always wear gloves: car fluids can be poisonous.)', ''); guide(); }, RM ? 100 : 500);
      });
    }
    function makeSniff() {
      var g = L.sniff = mk('g', { class: 'lk-tap', role: 'button', tabindex: 0, 'aria-label': 'Waft: smell from a step back' }, svg);
      mk('rect', { x: 1190, y: 740, width: 280, height: 140, rx: 70, fill: '#a685f2' }, g);
      t(1330, 828, '👃 WAFT', '', g, { style: 'font:900 40px system-ui,sans-serif;fill:#14102b;pointer-events:none' });
      function go() {
        if (st.phase !== 'inspect' && st.phase !== 'id') return;
        F.audio(); F.noise(0.5, 0.08, 1800);
        var c = st.cur;
        for (var i = 0; i < 5; i++) { var w = mk('path', { d: 'M ' + (c.x + rnd(-40, 40)) + ',' + c.y + ' q 12,-20 0,-40 q -12,-20 0,-40', fill: 'none', stroke: '#fff', 'stroke-width': 5, opacity: 0.8 }, L.fx); if (!RM) w.animate([{ transform: 'translateY(0)', opacity: 0.8 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 900, delay: i * 120, fill: 'forwards' }); setTimeout(function (el) { return function () { el.remove(); }; }(w), 1600); }
        clue('smell', '👃 Smell', ui.esc(c.smellTxt), 'Smell: ' + c.smellTxt);
        say('<b>Smell:</b> ' + ui.esc(c.smellTxt) + (c.fl === 'gas' ? ' Step back: gas fumes catch fire easily.' : '') + ' <i>(Waft means: stay a step back and wave the air toward your nose. Never put your nose right on a fluid.)</i>', c.fl === 'gas' ? 'bad' : '');
        guide();
      }
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }
    function tapPuddle() {
      if (st.phase !== 'inspect' && st.phase !== 'id') return;
      var c = st.cur; F.audio(); sfx.click();
      clue('where', '📍 Where', ui.esc(c.whereTxt), 'Where: ' + c.whereTxt);
      say('<b>Where:</b> ' + ui.esc(c.whereTxt) + '. On the concrete it ' + (c.fl === 'ac' ? 'just looks wet.' : 'looks dark and wet. Blot it with the white paper towel to see the true color.'), '');
      guide();
    }

    /* ---------- clues ---------- */
    var CLUES = [['where', '📍 Where', 'Tap the puddle'], ['color', '🎨 Color', 'Blot it with the paper towel'], ['feel', '✋ Feel', 'Touch it with the glove'], ['smell', '👃 Smell', 'Press Waft (from a step back)']];
    function drawClues() {
      cluesEl.innerHTML = CLUES.map(function (c) {
        var got = st.cur.clues[c[0]];
        return '<div class="lk-clue' + (got ? ' got' : '') + '"><b>' + c[1] + '</b><span>' + (got ? got[0] + ' ' + ui.sayBtn(got[1]) : '<i style="color:var(--mute)">? ' + c[2] + '</i>') + '</span></div>';
      }).join('');
    }
    function clue(k, label, html, text) { if (!st.cur.clues[k]) st.cur.found++; st.cur.clues[k] = [html, text]; drawClues(); }

    /* ---------- cases ---------- */
    function makeCases() {
      var pool = shuffle(ORDER.slice()).slice(0, 5);
      if (pool.indexOf('ac') < 0) pool[pool.indexOf('oil') >= 0 && Math.random() < 0.5 ? pool.indexOf('oil') : 4] = 'ac';
      if (pool.indexOf('brake') < 0 && pool.indexOf('gas') < 0) { for (var i = 0; i < 5; i++) if (pool[i] !== 'ac') { pool[i] = pickOne(['brake', 'gas']); break; } }
      return shuffle(pool);
    }
    function reset() {
      ui.stopTalk(); fb.innerHTML = ''; act.innerHTML = '';
      st = { cases: makeCases(), n: 0, mistakes: 0, phase: 'inspect', busy: false, log: [] };
      build(); startCase();
    }
    function startCase() {
      var fl = st.cases[st.n], d = FL[fl], look = pickOne(d.looks), si = Math.floor(Math.random() * d.smell.length);
      if (fl === 'trans') si = look[1].indexOf('dark') >= 0 ? 1 : 0;
      if (fl === 'oil') si = Math.random() < 0.7 ? 0 : 1;
      var w;
      if (fl === 'brake') { var wk = pickOne(Object.keys(WHEEL)); w = [WHEEL[wk][0], WHEEL[wk][1], WHEEL[wk][2].charAt(0).toUpperCase() + WHEEL[wk][2].slice(1)]; }
      else w = pickOne(d.where);
      var big = fl === 'ac' ? rnd(38, 50) : rnd(48, 72);
      st.cur = { fl: fl, look: look, smellTxt: d.smell[si], feelTxt: d.feel, whereTxt: w[2], x: w[0], y: w[1], r: big, clues: {}, found: 0, miss: 0, story: pickOne(d.story) };
      st.phase = 'inspect'; act.innerHTML = ''; fb.innerHTML = ''; L.fx.innerHTML = '';
      drawPuddle(); drawClues();
      if (L.blot) { if (L.blot.getAnimations) L.blot.getAnimations().forEach(function (a) { a.cancel(); }); L.blot.setAttribute('opacity', 0); }
      say('<b>Case ' + (st.n + 1) + ' of 5:</b> ' + ui.esc(st.cur.story) + ' Inspect the puddle: tap it, blot it with the paper towel, feel it with the glove, and waft the smell toward you from a step back.', '');
      guide();
    }
    function drawPuddle() {
      var c = st.cur, P = L.puddle; P.innerHTML = ''; L.hit.innerHTML = ''; L.ring.innerHTML = '';
      var onConcrete = c.fl === 'ac' || c.fl === 'gas' ? '#7f7e79' : mix(c.look[0].length === 7 ? c.look[0] : '#555555', '#2e2d2a', 0.62);
      if (c.fl === 'washer') onConcrete = mix('#2f8fff', '#3a3a3a', 0.55);
      var d = blobPath(c.x, c.y, c.r);
      mk('path', { d: d, fill: onConcrete, opacity: 0.88 }, P);
      mk('path', { d: d, fill: 'url(#lksheen)' }, P);
      if (c.fl === 'gas' || c.fl === 'oil') mk('ellipse', { cx: c.x + 10, cy: c.y - 6, rx: c.r * 0.6, ry: c.r * 0.3, fill: 'none', stroke: '#b9f', 'stroke-width': 4, opacity: 0.35 }, P);
      mk('circle', { cx: c.x, cy: c.y, r: c.r * 0.5, fill: 'none', stroke: '#fff', 'stroke-width': 4, opacity: RM ? 0.4 : 0, class: 'lk-drip' }, P);
      mk('path', { d: blobPath(c.x, c.y, c.r + 40), fill: 'rgba(0,0,0,0)' }, L.hit);
      mk('circle', { cx: c.x, cy: c.y, r: c.r * 1.3 + 50, class: 'lk-ring' }, L.ring);
    }
    function showId() {
      if (st.phase !== 'inspect') return;
      st.phase = 'id';
      var opts = ORDER.slice();
      act.innerHTML = '<div class="lk-q">What is leaking? ' + ui.sayBtn('What is leaking? Look at your clues, then pick one.', 'Read') + '</div><div class="lk-opts">' +
        opts.map(function (k) { return '<button class="lk-opt" data-k="' + k + '">' + ui.esc(FL[k].name) + '</button>'; }).join('') + '</div>';
      [].forEach.call(act.querySelectorAll('.lk-opt'), function (b) { b.onclick = function () { pickFluid(b); }; });
    }
    function clueSummary() {
      var c = st.cur, out = [];
      out.push('it is ' + c.look[1]);
      if (c.clues.smell) out.push('it smells: ' + c.smellTxt.replace(/\.$/, '').toLowerCase());
      if (c.clues.feel) out.push('it feels: ' + c.feelTxt.replace(/\.$/, '').toLowerCase());
      if (c.clues.where) out.push('it is ' + c.whereTxt.charAt(0).toLowerCase() + c.whereTxt.slice(1).toLowerCase());
      return out.join('; ');
    }
    function pickFluid(b) {
      if (st.phase !== 'id') return;
      var k = b.dataset.k, c = st.cur;
      if (k !== c.fl) {
        b.classList.add('wrong'); b.disabled = true;
        var tip = c.found < 4 ? ' Tip: use all four clues.' : '';
        guide();
        return bad('<b>✗ Not ' + FL[k].name + '.</b> ' + FL[k].name + ' is ' + FL[k].fact + '. Your clues: ' + ui.esc(clueSummary()) + '.' + tip + '<div class="rightans">It’s <b>' + FL[c.fl].name + '</b>: ' + FL[c.fl].fact + '. Tap it to go on.</div>');
      }
      b.classList.add('right'); sfx.clip();
      [].forEach.call(act.querySelectorAll('.lk-opt'), function (o) { o.disabled = true; });
      st.phase = 'decide'; setStep('Wait for the next question.'); nextOn([]);
      say('<b>✓ Yes: ' + FL[c.fl].name + '.</b> ' + FL[c.fl].name + ' is ' + FL[c.fl].fact + '.', 'good');
      setTimeout(function () {
        act.innerHTML = '<div class="lk-q">So what should the owner do? ' + ui.sayBtn('So what should the owner do? Normal, nothing to fix. Get it fixed soon. Or don’t drive, tow it.', 'Read') + '</div><div class="lk-opts">' +
          ['normal', 'fix', 'dont'].map(function (k2) { return '<button class="lk-opt" data-k="' + k2 + '">' + (k2 === 'normal' ? '✅ ' : k2 === 'fix' ? '🔧 ' : '🛑 ') + ui.esc(DEC[k2]) + '</button>'; }).join('') + '</div>';
        [].forEach.call(act.querySelectorAll('.lk-opt'), function (o) { o.onclick = function () { decide(o); }; });
        guide();
      }, RM ? 100 : 500);
    }
    function decide(b) {
      if (st.phase !== 'decide') return;
      var k = b.dataset.k, c = st.cur, w = WHY[c.fl];
      if (k !== FL[c.fl].dec) {
        b.classList.add('wrong'); b.disabled = true;
        if (k === 'normal' && (c.fl === 'brake' || c.fl === 'gas')) danger(c.fl);
        guide();
        return bad('<b>✗ Not “' + DEC[k] + '.”</b> ' + w[k] + '<div class="rightans">Pick: ' + DEC[FL[c.fl].dec] + '.</div>');
      }
      b.classList.add('right'); sfx.clip();
      [].forEach.call(act.querySelectorAll('.lk-opt'), function (o) { o.disabled = true; });
      st.phase = 'next';
      st.log.push([c.fl, c.look[1], FL[c.fl].dec, c.miss]);
      say(w[k], 'good');
      act.innerHTML = '<button class="btn primary" id="lknext">' + (st.n < 4 ? 'Next case ▶' : 'See your results ▶') + '</button>';
      setStep(st.n < 4 ? 'Tap Next case.' : 'Tap See your results.'); nextOn([act.querySelector('#lknext')]);
      act.querySelector('#lknext').onclick = function () { st.n++; if (st.n < 5) startCase(); else finish(); };
    }
    function danger(fl) {
      /* "it's normal" on a brake or gas leak: show what could happen */
      var wrap = svg.closest('.simwrap');
      if (fl === 'gas') { F.explode(svg, L.fx, st.cur.x, st.cur.y, false); setTimeout(function () { L.fx.innerHTML = ''; }, 2600); return; }
      if (wrap && !RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      var tx = t(520, 520, 'NO BRAKES!', 'boomtxt', L.fx);
      F.tone(150, 0.7, 0.2, 'sawtooth'); setTimeout(function () { F.noise(0.6, 0.6, 1200); }, 500);
      setTimeout(function () { tx.remove(); }, 2200);
    }
    function finish() {
      st.phase = 'done'; act.innerHTML = ''; cluesEl.innerHTML = '';
      setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:leak', pct); if (!st.mistakes) ui.confetti();
      var rows = st.log.map(function (r) { return '<li>' + ui.esc(FL[r[0]].name) + ' (' + ui.esc(r[1]) + '): <b>' + ui.esc(DEC[r[2]]) + '</b>' + (r[3] ? ' (' + r[3] + ' miss' + (r[3] > 1 ? 'es' : '') + ')' : ' ✓') + '</li>'; }).join('');
      var html = '<b>🎉 Five leaks checked!</b> Mistakes: ' + st.mistakes + '.<ul class="lk-sum">' + rows + '</ul>' +
        '<div class="rightans"><b>Leak colors:</b> brown/black = oil. Red = transmission or power steering. Green, orange or pink and sweet = coolant. Blue = washer fluid. Clear to light yellow and slick by a wheel = brake fluid (don’t drive). Clear water under the front passenger side = A/C (normal). Gas smell = don’t drive. Blot it on a white paper towel to see the true color.</div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="lkagain">Do it again</button>';
      nextOn([act.querySelector('#lkagain')]);
      act.querySelector('#lkagain').onclick = reset;
    }
    reset();
  };
})();
