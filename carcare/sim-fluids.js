/* asl.cool/carcare: Fill the fluids simulator (2026-12-09).
   Scene: the fluid-caps photo (img/diagrams/fluid-caps.jpg, cropped from the top) with a shelf of bottles under it.
   Art (2026-12-09): the teacher's fluid kit (carcare-materials/images/carcare-images-20-fluids), copied as img/sim/fluids-*.png:
   bottles + separate caps (rotate about the pivot, stream anchored at the turned pourOrigin), reservoir back/liquid/front
   stacks (liquid clipped by a moving rect; MAX y=100, MIN y=165), oil dipstick, vehicle caps, heat warning, spill puddle.
   Bottle colors are not standards: the name/spec is written on each label.
   Five job cards in random order (oil, coolant, brake fluid, washer fluid, power steering). Drag a bottle up to a cap,
   then hold to pour and stop between MIN and MAX. Decoys: ATF and plain water.
   Wrong fluid in a cap plays what it ruins (milky sludge, spongy brakes, frozen cracked block, smeared windshield,
   engine wear, whining steering, overheating). Opening the coolant cap on a hot engine = steam burst.
   Overfilling spills over the top. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'fluids', unit: 'oil', icon: '🧴', title: 'Fill the fluids', sub: 'Match each bottle to the right cap. Fill to the line, not over.' });

  var CSS = '.fl-grab{cursor:grab}.sim.dragging .fl-grab{cursor:grabbing}' +
    '.fl-grab.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(0 12px 8px rgba(0,0,0,.4))}.sim.fl-picking{cursor:pointer}.sim.fl-picking .fl-cap{opacity:.7}' +
    '.fl-lbl{font:900 21px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.fl-hint{font:700 28px system-ui,sans-serif;fill:#3a3f5c;pointer-events:none}' +
    '.fl-ptxt{font:800 30px system-ui,sans-serif;fill:#eef0fa;pointer-events:none}' +
    '.fl-psm{font:700 24px system-ui,sans-serif;fill:#a4aaca;pointer-events:none}' +
    '.fl-mark{font:900 24px system-ui,sans-serif;fill:#ffd84d;pointer-events:none}' +
    '.fl-btn{cursor:pointer}.fl-btn rect{transition:filter .15s}.fl-btn:hover rect{filter:brightness(1.15)}.fl-btn text{font:900 34px system-ui,sans-serif;pointer-events:none}' +
    '.fl-btn.on rect{filter:brightness(1.35)}' +
    '.fl-cap{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 10;opacity:0;transition:opacity .2s;pointer-events:none}' +
    '.sim.dragging .fl-cap{opacity:.7}.sim .fl-cap.near{opacity:1;fill:rgba(255,225,77,.32);stroke-width:9}' +
    '.fl-blab{font-weight:900;fill:#1b1e3a;pointer-events:none;font-family:system-ui,sans-serif}' +
    '.fl-cap2{font:800 22px system-ui,sans-serif;fill:#3a2c1e;pointer-events:none}' +
    '.fl-wob{transform-box:fill-box;transform-origin:50% 0;animation:flwob .22s ease-in-out infinite alternate}@keyframes flwob{from{transform:scaleX(.82)}to{transform:scaleX(1.12)}}' +
    '.fl-pulse{animation:flpulse .9s ease-in-out infinite alternate}@keyframes flpulse{from{opacity:.45}to{opacity:1}}' +
    '.fl-heat{animation:flheat 1.6s ease-in-out infinite}@keyframes flheat{0%{transform:translateY(0);opacity:0}40%{opacity:.8}100%{transform:translateY(-60px);opacity:0}}' +
    '.fl-big{font:900 64px system-ui,sans-serif;fill:#fff;stroke:#5a0716;stroke-width:10px;paint-order:stroke;pointer-events:none}' +
    '.fl-temp{font:800 26px system-ui,sans-serif;pointer-events:none}' +
    '.fl-sum{margin:8px 0 0;padding-left:22px}.fl-sum li{margin:3px 0}' +
    '@media (prefers-reduced-motion:reduce){.fl-wob,.fl-heat,.fl-pulse{animation:none}}';
  function addCss() { if (document.getElementById('fluids-style')) return; var s = document.createElement('style'); s.id = 'fluids-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉|❄️|🔥|⏳/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* caps in view space (photo drawn 220 px higher than its own coordinates) */
  var DY = -220;
  var CAPS = {
    oil: { x: 180, y: 425 + DY, name: 'engine oil cap', sym: 'the oil can' },
    coolant: { x: 497, y: 442 + DY, name: 'coolant cap', sym: 'the thermometer in waves' },
    brake: { x: 826, y: 448 + DY, name: 'brake fluid cap', sym: 'the circle with ! inside' },
    washer: { x: 1130, y: 452 + DY, name: 'washer fluid cap', sym: 'the windshield with a spray' },
    ps: { x: 1438, y: 452 + DY, name: 'power steering cap', sym: 'the steering wheel over waves' }
  };
  /* bottles: sprite, label lines (written on the blank label), shelf caption, fluid color (for the damage animations) */
  var BOT = {
    oil: { name: 'motor oil (5W-30)', short: 'motor oil', spr: 'oil', lines: ['MOTOR OIL', '5W-30'], cap: 'Motor oil 5W-30', fl: '#c98a1b' },
    coolant: { name: 'coolant (50/50)', short: 'coolant', spr: 'coolant', lines: ['COOLANT', '50/50'], cap: 'Coolant 50/50', fl: '#ff5f86' },
    brake: { name: 'brake fluid (DOT 3)', short: 'brake fluid', spr: 'brake', lines: ['BRAKE FLUID', 'DOT 3'], cap: 'Brake fluid DOT 3', fl: '#e9d98c' },
    washer: { name: 'washer fluid', short: 'washer fluid', spr: 'washer', lines: ['WASHER FLUID', 'ALL-SEASON'], cap: 'Washer fluid', fl: '#3fa9ff' },
    ps: { name: 'power steering fluid', short: 'power steering fluid', spr: 'steering', lines: ['POWER STEERING', 'FLUID'], cap: 'Power steering', fl: '#e6dc8e' },
    atf: { name: 'ATF (transmission fluid)', short: 'ATF', spr: 'transmission', lines: ['ATF', 'TRANSMISSION'], cap: 'ATF (transmission)', fl: '#d8262f' },
    water: { name: 'plain water', short: 'plain water', spr: 'washer', lines: ['PLAIN', 'WATER'], cap: 'Plain water', fl: '#cfe6ff' }
  };
  /* sprite anchors (anchors.json, 240x330 bottle): pourOrigin = capAnchor [x, y], neck width; pivot [120, 190]; bottom about y 318 */
  var ANC = { oil: [115, 18, 52], coolant: [115, 18, 52], washer: [115, 18, 52], transmission: [115, 18, 52], brake: [120, 18, 84], steering: [120, 18, 84] };
  var IMG = 'img/sim/fluids-', K = 0.62;
  var WATERFX = 'saturate(.12) brightness(1.3)';
  var RES = { coolant: 'coolant', brake: 'brake', washer: 'washer', ps: 'steering' };
  var VCAP = { oil: 'oil', coolant: 'coolant', brake: 'brake', washer: 'washer', ps: 'steering' };
  var JOB = {
    oil: 'Add engine oil.', coolant: 'Add coolant.', brake: 'Add brake fluid.', washer: 'Add washer fluid.', ps: 'Add power steering fluid.'
  };
  var JOBNOTE = {
    oil: ' The owner’s manual says 5W-30.',
    brake: ' The shop found and fixed a leaking brake line. The cap says DOT 3.',
    washer: '',
    ps: ' This car has a power steering tank (many newer cars have electric steering and no fluid).'
  };
  var MIN = 0.36, MAX = 0.74;

  /* what goes wrong: [animation, why] for cap <- fluid */
  function damage(cap, fl) {
    var n = BOT[fl].short;
    if (cap === 'oil') {
      if (fl === 'coolant') return ['sludge', 'MILKY SLUDGE', '<b>✗ Coolant in the oil!</b> It turns the oil into milky sludge, like a chocolate milkshake. Sludge can’t protect the bearings, and the engine can be ruined.'];
      if (fl === 'water') return ['sludge', 'MILKY SLUDGE', '<b>✗ Water in the oil!</b> Water and oil whip into milky sludge, and the water rusts parts. The oil stops protecting the engine.'];
      if (fl === 'washer') return ['engine', 'ENGINE WEAR', '<b>✗ Washer fluid in the oil!</b> It is mostly water and alcohol. It thins the oil and turns it to sludge, so metal parts rub and wear out.'];
      if (fl === 'brake') return ['engine', 'ENGINE WEAR', '<b>✗ Brake fluid in the oil!</b> Brake fluid is not a lubricant. It thins the oil and attacks seals, so metal parts rub and wear out.'];
      return ['engine', 'ENGINE WEAR', '<b>✗ ' + n.charAt(0).toUpperCase() + n.slice(1) + ' in the engine oil!</b> It’s made for a different job. It is too thin to protect the engine, so parts wear fast.'];
    }
    if (cap === 'coolant') {
      if (fl === 'water') return ['freeze', 'FROZEN: CRACKED', '<b>✗ Plain water in the cooling system!</b> On a winter night, water freezes. Ice expands and can crack the radiator or even the engine block. Water alone also rusts the engine. Coolant is mixed 50/50: half antifreeze, half water.'];
      if (fl === 'oil' || fl === 'atf' || fl === 'ps') return ['sludge', 'OILY SLUDGE', '<b>✗ ' + (fl === 'oil' ? 'Oil' : n === 'ATF' ? 'ATF' : 'Power steering fluid') + ' in the coolant!</b> Oil and coolant don’t mix. It turns to gunky sludge that clogs the radiator, and the engine overheats.'];
      if (fl === 'washer') return ['overheat', 'OVERHEATING', '<b>✗ Washer fluid in the cooling system!</b> It is mostly water and alcohol. It doesn’t protect against rust or boiling like coolant does, so the engine can overheat.'];
      return ['overheat', 'OVERHEATING', '<b>✗ Brake fluid in the cooling system!</b> It doesn’t cool or protect the engine, and it can damage the hoses and seals. The engine can overheat.'];
    }
    if (cap === 'brake') {
      if (fl === 'water') return ['spongy', 'SPONGY BRAKES', '<b>✗ Water in the brake fluid!</b> Water boils at a much lower temperature. Hard braking heats it into steam bubbles. Bubbles squeeze, so the pedal goes soft and sinks. The brakes can fail.'];
      if (fl === 'washer') return ['spongy', 'BRAKES FAIL', '<b>✗ Washer fluid in the brakes!</b> It is mostly water and alcohol, which boil at a much lower temperature than brake fluid. When the brakes get hot, it boils into bubbles, so the pedal goes spongy or sinks and the brakes can fail.'];
      if (fl === 'coolant') return ['spongy', 'BRAKES FAIL', '<b>✗ Coolant in the brakes!</b> It has water in it, which boils at a much lower temperature than brake fluid. When the brakes get hot, it boils into bubbles, so the pedal goes spongy or sinks and the brakes can fail.'];
      return ['spongy', 'BRAKES FAIL', '<b>✗ ' + (fl === 'oil' ? 'Motor oil' : fl === 'atf' ? 'ATF' : 'Power steering fluid') + ' in the brakes!</b> Oil-type fluids make the rubber seals in the brakes swell up. Swollen seals leak and stick, and the brakes can fail.'];
    }
    if (cap === 'washer') {
      if (fl === 'water') return ['freeze', 'FROZEN SOLID', '<b>✗ Plain water in the washer tank!</b> It freezes in winter. Ice can crack the tank and lines, and it freezes on the windshield. Washer fluid has something in it to keep it from freezing.'];
      if (fl === 'coolant') return ['smear', 'CAN’T SEE', '<b>✗ Never put coolant (antifreeze) in the washer tank.</b> It smears a greasy film across the windshield, and the spray is poisonous.'];
      if (fl === 'brake') return ['smear', 'CAN’T SEE', '<b>✗ Brake fluid in the washer tank!</b> It smears the windshield, and it eats the car’s paint wherever the spray lands.'];
      return ['smear', 'CAN’T SEE', '<b>✗ ' + (fl === 'oil' ? 'Motor oil' : fl === 'atf' ? 'ATF' : 'Power steering fluid') + ' in the washer tank!</b> Oil smears across the windshield so you can’t see out, and it clogs the spray nozzles.'];
    }
    /* power steering */
    if (fl === 'atf') return ['steering', 'WRONG FLUID', '<b>✗ Not this time.</b> Some cars do use ATF in the power steering, but only if the cap or the owner’s manual says so. This cap says power steering fluid.'];
    if (fl === 'brake') return ['steering', 'HEAVY STEERING', '<b>✗ Brake fluid in the power steering!</b> It ruins the seals. The system leaks, the pump whines, and the steering gets very hard to turn.'];
    if (fl === 'oil') return ['steering', 'HEAVY STEERING', '<b>✗ Motor oil in the power steering!</b> It is the wrong fluid. The pump whines and wears out, and the steering gets stiff.'];
    return ['steering', 'HEAVY STEERING', '<b>✗ ' + n.charAt(0).toUpperCase() + n.slice(1) + ' in the power steering!</b> Watery fluids don’t lubricate the pump. It whines and wears out, the steering gets heavy, and parts rust.'];
  }

  CC.sims.fluids = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep" id="flstep"></div><div class="simstats" id="flstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="flsvg" viewBox="0 0 1600 1200" aria-label="Five fluid caps under the hood, and a shelf of bottles"></svg></div>' +
      '<div id="flfb" class="simfb"></div><div class="actions" id="flact"></div>';
    var svg = box.querySelector('#flsvg'), stepEl = box.querySelector('#flstep'), fb = box.querySelector('#flfb'), act = box.querySelector('#flact'), stats = box.querySelector('#flstats');
    var st, bottles = {}, rings = {}, layer = {};

    function t(x, y, s, cls, parent, extra) { var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in extra || {}) a[k] = extra[k]; var e = mk('text', a, parent); e.textContent = s; if (extra && extra.fill) e.style.fill = extra.fill; if (extra && extra['font-size']) e.style.fontSize = extra['font-size'] + 'px'; return e; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || strip(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Job ' + Math.min(st.job + 1, 5) + ' of 5</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(text) { stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); showStats(); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function jobStep() {
      var j = st.jobs[st.job];
      var extra = j === 'coolant' ? (st.hot ? ' You just drove home, and the engine is HOT.' : st.cooled ? ' The engine has cooled down now.' : ' The car has been parked for hours. The engine is cool.') : JOBNOTE[j];
      if (st.sel) { setStep('Now tap the cap where the ' + BOT[st.sel.id].short + ' goes.'); layer.wait.style.display = j === 'coolant' ? '' : 'none'; return nextOn([st.sel.g].concat(j === 'coolant' ? [layer.wait] : [])); }
      setStep(JOB[j] + extra + ' Drag (or tap) the right bottle, then its cap.');
      layer.wait.style.display = j === 'coolant' ? '' : 'none';
      var els = Object.keys(bottles).map(function (k) { return bottles[k].g; });
      if (j === 'coolant') els.push(layer.wait, act.querySelector('#flwait'));
      nextOn(els);
    }
    function pourStep() {
      var isOil = st.cap === 'oil';
      if (st.level < MIN) { setStep('Hold the HOLD TO POUR button. Let go between ' + (isOil ? 'ADD and FULL.' : 'MIN and MAX.')); nextOn([st.pourBtn]); }
      else { setStep('Tap Cap on, at the bottom of the picture.'); nextOn([st.capBtn]); }
    }

    /* ---------- bottles ---------- */
    function drawBottle(id) {
      var b = BOT[id], sp = b.spr, an = ANC[sp], cs = an[2] / 96, water = id === 'water';
      var g = mk('g', { class: 'fl-grab', role: 'button', tabindex: 0, 'aria-label': 'Bottle of ' + b.name }, layer.bottles);
      var inner = mk('g', {}, g);
      /* the group's origin is the bottle's pour pivot, so tilting turns it about the pivot */
      mk('ellipse', { cx: 0, cy: (318 - 190) * K + 2, rx: 120 * K * 0.9, ry: 12, fill: '#000', opacity: 0.18 }, inner);
      var art = mk('g', { transform: 'scale(' + K + ') translate(-120,-190)' }, inner);
      var im = mk('image', { href: IMG + 'bottle-' + sp + '.png', x: 0, y: 0, width: 240, height: 330 }, art);
      var capEl = mk('image', { href: IMG + 'bottle-cap-' + sp + '.png', x: an[0] - 48 * cs, y: an[1] - 47 * cs, width: 96 * cs, height: 52 * cs }, art);
      if (water) {
        im.style.filter = WATERFX; capEl.style.filter = WATERFX;
        mk('rect', { x: 47, y: 150, width: 146, height: 140, rx: 10, fill: '#f4f9ff', stroke: '#9fb6c9', 'stroke-width': 3 }, art);
        t(120, 212, b.lines[0], 'fl-blab', art, { 'font-size': 30 }); t(120, 250, b.lines[1], 'fl-blab', art, { 'font-size': 30 });
      } else {
        /* her labelRect [68,244,104,32] is blank: write the name and spec there (a little bigger so it can be read) */
        mk('rect', { x: 58, y: 236, width: 124, height: 48, rx: 6, fill: '#eef0ef' }, art);
        b.lines.forEach(function (ln, i) {
          var fs = i ? 15 : 17, e = t(120, i ? 278 : 257, ln, 'fl-blab', art, { 'font-size': fs });
          if (ln.length * fs * 0.62 > 116) { e.setAttribute('textLength', 116); e.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
        });
      }
      var bo = { id: id, g: g, inner: inner, capEl: capEl, spout: [(an[0] - 120) * K, (an[1] - 190) * K], bot: (318 - 190) * K, hx: 0, hy: 0, x: 0, y: 0, rot: 0, sc: 1 };
      bottles[id] = bo; dragBottle(bo);
      return bo;
    }
    function placeB(bo, x, y, rot, sc) {
      bo.x = x; bo.y = y; bo.rot = rot || 0; bo.sc = sc || 1;
      bo.g.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + bo.rot + ') scale(' + bo.sc + ')');
    }
    function spoutPt(bo) {
      var a = bo.rot * Math.PI / 180, sx = bo.spout[0] * bo.sc, sy = bo.spout[1] * bo.sc;
      return [bo.x + sx * Math.cos(a) - sy * Math.sin(a), bo.y + sx * Math.sin(a) + sy * Math.cos(a)];
    }
    function goHome(bo, anim) {
      var fx = bo.x, fy = bo.y, fr = bo.rot, fs = bo.sc, t0 = performance.now();
      if (bo.capEl) bo.capEl.style.display = '';
      if (!anim || RM) return placeB(bo, bo.hx, bo.hy, 0, 1);
      (function f(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); placeB(bo, fx + (bo.hx - fx) * e, fy + (bo.hy - fy) * e, fr * (1 - e), fs + (1 - fs) * e); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function nearCap(x, y) { var best = null, bd = 175; Object.keys(CAPS).forEach(function (k) { var d = Math.hypot(CAPS[k].x - x, CAPS[k].y - y); if (d < bd) { bd = d; best = k; } }); return best; }
    /* tap a bottle, then tap a cap (for students who can't drag) */
    function unsel(home) { var b = st.sel; if (!b) return; b.g.classList.remove('sel'); st.sel = null; svg.classList.remove('fl-picking'); if (home) goHome(b, true); }
    function pick(bo) {
      if (st.sel === bo) { unsel(true); fb.innerHTML = ''; return jobStep(); }
      unsel(true); st.sel = bo; bo.g.classList.add('sel'); svg.classList.add('fl-picking');
      layer.bottles.appendChild(bo.g); placeB(bo, bo.hx, bo.hy - 24, -8, 1.04);
      say('<b>' + BOT[bo.id].name + '</b> picked up. Now tap the cap where it goes.', '');
      jobStep();
    }
    svg.addEventListener('click', function (ev) {
      if (!st.sel || st.phase !== 'pick' || st.busy) return;
      for (var el = ev.target; el && el !== svg; el = el.parentNode) if (el.classList && (el.classList.contains('fl-grab') || el.classList.contains('fl-btn'))) return;
      var p = toSvg(ev), n = nearCap(p.x, p.y);
      if (!n) return;
      var bo = st.sel; unsel(false); fb.innerHTML = ''; dropOn(bo, n);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sel && st.phase === 'pick') { unsel(true); fb.innerHTML = ''; jobStep(); } });
    function dragBottle(bo) {
      var grab = null;
      bo.g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (st.phase === 'pour' && st.docked === bo) { ev.preventDefault(); return startPour(ev); }
        if (st.phase !== 'pick') return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - bo.x, p.y - bo.y]; grab.p0 = [p.x, p.y]; grab.moved = false;
        layer.bottles.appendChild(bo.g);
        try { bo.g.setPointerCapture(ev.pointerId); } catch (e) {}
        if (st.sel !== bo) placeB(bo, bo.x, bo.y, -8, 1.04);
      });
      bo.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev);
        if (!grab.moved) {
          if (Math.hypot(p.x - grab.p0[0], p.y - grab.p0[1]) < 8) return;
          grab.moved = true; svg.classList.add('dragging');
          if (st.sel === bo) { bo.g.classList.remove('sel'); st.sel = null; svg.classList.remove('fl-picking'); } else unsel(true);
        }
        placeB(bo, p.x - grab[0], p.y - grab[1], -8, 1.04);
        var n = nearCap(p.x, p.y - 120); Object.keys(rings).forEach(function (k) { rings[k].classList.toggle('near', k === n); });
      });
      function up(ev) {
        if (!grab) return; var g0 = grab; grab = null; svg.classList.remove('dragging');
        Object.keys(rings).forEach(function (k) { rings[k].classList.remove('near'); });
        if (!g0.moved) return pick(bo);
        var p = toSvg(ev), n = nearCap(p.x, p.y - 120);
        if (!n) return goHome(bo, true);
        dropOn(bo, n);
      }
      bo.g.addEventListener('pointerup', up); bo.g.addEventListener('pointercancel', up);
      bo.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (st.phase === 'pick' && !st.busy) pick(bo); } });
    }
    /* tip the bottle over the open cap: it turns about its pivot until the pour origin sits above the opening */
    function dock(bo, cap, done) {
      var c = CAPS[cap], rot = -128, sc = 0.82, a = rot * Math.PI / 180, sx = bo.spout[0] * sc, sy = bo.spout[1] * sc;
      var ox = sx * Math.cos(a) - sy * Math.sin(a), oy = sx * Math.sin(a) + sy * Math.cos(a);
      var tx = c.x - ox, ty = c.y - 60 - oy;
      if (bo.capEl) bo.capEl.style.display = 'none';
      if (RM) { placeB(bo, tx, ty, rot, sc); if (done) done(); return; }
      var fx = bo.x, fy = bo.y, fr = bo.rot, fs = bo.sc, t0 = performance.now(); st.tilting = true;
      (function f(now) {
        var k = Math.min(1, (now - t0) / 350), e = 1 - Math.pow(1 - k, 3);
        placeB(bo, fx + (tx - fx) * e, fy + (ty - fy) * e, fr + (rot - fr) * e, fs + (sc - fs) * e);
        if (k < 1) requestAnimationFrame(f); else { st.tilting = false; if (done) done(); }
      })(t0);
    }
    /* her stream sprite (72x220, origin [36,2], end [36,218]) anchored at the turned pour origin and stretched to the opening */
    function drawStream(sp, tx, ty, fl) {
      layer.stream.innerHTML = '';
      var dx = tx - sp[0], dy = ty - sp[1], L = Math.max(10, Math.hypot(dx, dy)), ang = Math.atan2(dy, dx) * 180 / Math.PI - 90;
      var g = mk('g', { transform: 'translate(' + sp[0] + ',' + sp[1] + ') rotate(' + ang + ') scale(0.45,' + (L / 216) + ')' }, layer.stream);
      var w = mk('g', { class: RM ? '' : 'fl-wob' }, g);
      var im = mk('image', { href: IMG + 'stream-' + BOT[fl].spr + '.png', x: -36, y: -2, width: 72, height: 220, preserveAspectRatio: 'none' }, w);
      if (fl === 'water') im.style.filter = WATERFX;
    }

    /* ---------- scene ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="flshelf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4ddd5"/><stop offset="1" stop-color="#cfc6bc"/></linearGradient>' +
        '<radialGradient id="flsteam"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
      mk('image', { href: 'img/diagrams/fluid-caps.jpg', x: 0, y: DY, width: 1600, height: 1000 }, svg);
      layer.open = mk('g', {}, svg);
      layer.heat = mk('g', {}, svg);
      /* engine temperature chip */
      var tg = mk('g', {}, svg);
      mk('rect', { x: 1262, y: 14, width: 324, height: 58, rx: 14, fill: '#14162b', opacity: 0.88 }, tg);
      layer.tempTxt = t(1424, 53, '', 'fl-temp', tg);
      /* the Wait button, drawn in the picture too (the one under the picture can be off-screen) */
      layer.wait = mk('g', { class: 'fl-btn', role: 'button', tabindex: 0, 'aria-label': 'Wait for the engine to cool' }, svg);
      mk('rect', { x: 920, y: 14, width: 330, height: 58, rx: 14, fill: '#2a62c9', stroke: '#14162b', 'stroke-width': 3 }, layer.wait);
      t(1085, 53, '⏳ Wait to cool', 'fl-temp', layer.wait, { fill: '#fff' });
      layer.wait.addEventListener('click', function () { F.audio(); waitCool(); });
      layer.wait.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waitCool(); } });
      rings = {};
      Object.keys(CAPS).forEach(function (k) { rings[k] = mk('ellipse', { cx: CAPS[k].x, cy: CAPS[k].y, rx: 150, ry: 120, class: 'fl-cap' }, svg); });
      /* shelf */
      mk('rect', { x: 0, y: 780, width: 1600, height: 420, fill: 'url(#flshelf)' }, svg);
      mk('rect', { x: 0, y: 780, width: 1600, height: 8, fill: '#b9afa4' }, svg);
      mk('rect', { x: 20, y: 1112, width: 1560, height: 26, rx: 6, fill: '#8b6a4c' }, svg);
      mk('rect', { x: 20, y: 1138, width: 1560, height: 14, fill: '#6d523a' }, svg);
      t(800, 822, 'SHELF: drag (or tap) a bottle, then the right cap', 'fl-hint', svg);
      layer.caps = mk('g', {}, svg);
      layer.stream = mk('g', {}, svg);
      layer.bottles = mk('g', {}, svg);
      layer.panel = mk('g', {}, svg);
      layer.fx = mk('g', {}, svg);
      bottles = {};
      var ids = shuffle(Object.keys(BOT)), gap = 1600 / ids.length;
      ids.forEach(function (id, i) {
        t(gap * (i + 0.5), 1182, BOT[id].cap, 'fl-cap2', layer.caps);
        var bo = drawBottle(id); bo.hx = gap * (i + 0.5); bo.hy = 1110 - bo.bot; placeB(bo, bo.hx, bo.hy, 0, 1);
      });
    }
    function setTemp(hot) {
      st.hot = hot;
      layer.tempTxt.textContent = hot ? '🔥 ENGINE: HOT' : '❄️ ENGINE: COOL';
      layer.tempTxt.setAttribute('fill', hot ? '#ff8a6a' : '#8fd3ff');
      layer.heat.innerHTML = '';
      if (!hot) return;
      for (var i = 0; i < 7; i++) {
        var x = 120 + i * 220, p = mk('path', { d: 'M ' + x + ',150 q 14,-20 0,-40 q -14,-20 0,-40', fill: 'none', stroke: '#ffffff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: RM ? 0.5 : 0, class: RM ? '' : 'fl-heat' }, layer.heat);
        p.style.animationDelay = (i * 0.23) + 's';
      }
      /* her heat warning over the coolant cap */
      mk('image', { href: IMG + 'heat-warning.png', x: CAPS.coolant.x - 70, y: -4, width: 140, height: 105, class: RM ? '' : 'fl-pulse' }, layer.heat);
    }

    /* ---------- game flow ---------- */
    function reset() {
      ui.stopTalk(); fb.innerHTML = ''; act.innerHTML = '';
      st = { jobs: shuffle(['oil', 'coolant', 'brake', 'washer', 'ps']), job: 0, mistakes: 0, phase: 'pick', busy: false, hot: false, docked: null, level: 0, log: [], burned: 0 };
      build(); setTemp(false); startJob();
    }
    function startJob() {
      var j = st.jobs[st.job];
      st.phase = 'pick'; st.docked = null; st.sel = null; svg.classList.remove('fl-picking'); st.level = rnd(0.1, 0.24); st.pourMiss = 0; st.cooled = false;
      layer.panel.innerHTML = ''; layer.stream.innerHTML = ''; layer.open.innerHTML = '';
      if (j === 'coolant') setTemp(Math.random() < 0.6); else if (st.hot) setTemp(false);
      act.innerHTML = '<button class="btn" id="flwait">⏳ Wait for the engine to cool</button>';
      act.querySelector('#flwait').onclick = waitCool;
      jobStep();
    }
    function waitCool() {
      if (st.busy) return;
      if (!st.hot) return say('The engine is already cool. You’re good to go.', '');
      sfx.click(); st.busy = true;
      say('⏳ Waiting… (in real life, 30 minutes or more, until the top hose and cap are cool to the touch).', '');
      setStep('Waiting for the engine to cool…'); nextOn([]);
      setTimeout(function () { st.busy = false; setTemp(false); st.cooled = true; jobStep(); say('<b>✓ Smart.</b> Never open a hot coolant or radiator cap. Now the engine is cool, so the cap is safe to open.', 'good'); }, RM ? 300 : 1500);
    }
    function dropOn(bo, cap) {
      var j = st.jobs[st.job], fl = bo.id;
      if (cap === 'coolant' && st.hot) return steamBurst(bo);
      if (fl === cap) {
        if (fl !== j) {
          goHome(bo, true); st.mistakes++; showStats();
          return say('<b>✗ Read the job card.</b> That’s the right cap for ' + BOT[fl].short + ', and it isn’t low. The job is: <b>' + JOB[j] + '</b><div class="rightans">Find the ' + BOT[j].short + ' bottle and the cap with ' + CAPS[j].sym + '.</div>', 'bad');
        }
        return startFill(bo, cap);
      }
      /* wrong fluid in this cap: show what it ruins */
      var dmg = damage(cap, fl);
      wreck(bo, cap, dmg);
    }

    /* ---------- pouring ---------- */
    function startFill(bo, cap) {
      st.phase = 'pour'; st.docked = bo; st.cap = cap; sfx.click();
      dock(bo, cap);
      mk('ellipse', { cx: CAPS[cap].x, cy: CAPS[cap].y + 18, rx: 52, ry: 30, fill: '#0b0b0e', stroke: '#555', 'stroke-width': 4 }, layer.open);
      var isOil = cap === 'oil';
      say(isOil ? '<b>✓ Right bottle, right cap.</b> Oil goes in a little at a time. The space from ADD to FULL on the dipstick is about 1 quart. Wait a minute and check the dipstick again before you add more.' : '<b>✓ Right bottle, right cap:</b> ' + CAPS[cap].sym + ' means ' + BOT[cap].short + '.', 'good');
      act.innerHTML = '';
      drawPanel();
      pourStep();
    }
    var RS = 1.35, RX = 625, RY = 836, DX0 = 600, DY0 = 1000, DS = 2.2;
    function resY(lv) { return 165 - (lv - MIN) / (MAX - MIN) * 65; }   /* her reservoirs: MIN tick y=165, MAX tick y=100 */
    function dipY(lv) { return 524 - (lv - MIN) / (MAX - MIN) * 54; }   /* her dipstick: ADD y=524, FULL y=470 */
    function drawPanel() {
      var P = layer.panel, cap = st.cap, isOil = cap === 'oil';
      P.innerHTML = '';
      mk('rect', { x: 0, y: 780, width: 1600, height: 420, fill: '#15182e' }, P);
      t(330, 870, isOil ? 'Dipstick reading' : (cap === 'ps' ? 'Power steering' : BOT[cap].short.charAt(0).toUpperCase() + BOT[cap].short.slice(1)) + (isOil ? '' : ' level'), 'fl-ptxt', P);
      t(330, 910, isOil ? 'ADD to FULL = about 1 quart' : 'Fill to the line, not over', 'fl-psm', P);
      if (isOil) {
        /* the end of her dipstick, turned sideways and enlarged; the wet oil layer is clipped from the tip up to the level */
        var dg = mk('g', { transform: 'translate(' + DX0 + ',' + DY0 + ') scale(' + DS + ') rotate(-90) translate(-80,-380)' }, P);
        var c1 = mk('clipPath', { id: 'fldipclip' }, dg); mk('rect', { x: 0, y: 380, width: 160, height: 200 }, c1);
        var c2 = mk('clipPath', { id: 'floilclip' }, dg); st.fillClip = mk('rect', { x: 0, y: 580, width: 160, height: 200 }, c2);
        var dv = mk('g', { 'clip-path': 'url(#fldipclip)' }, dg);
        mk('image', { href: IMG + 'oil-dipstick-clean.png', x: 0, y: 0, width: 160, height: 580 }, dv);
        mk('image', { href: IMG + 'oil-dipstick-level-high.png', x: 0, y: 0, width: 160, height: 580, 'clip-path': 'url(#floilclip)' }, dv);
        var xF = DX0 + (470 - 380) * DS, xA = DX0 + (524 - 380) * DS;
        mk('rect', { x: xF, y: 965, width: xA - xF, height: 70, fill: '#3ecf8e', opacity: 0.14 }, P);
        [[xF, 'FULL'], [xA, 'ADD']].forEach(function (m) {
          mk('line', { x1: m[0], x2: m[0], y1: 935, y2: 1065, stroke: '#ffd84d', 'stroke-width': 5, 'stroke-dasharray': '14 8' }, P);
          t(m[0], 922, m[1], 'fl-mark', P);
        });
        t(DX0 + 200, 1110, 'tip of the dipstick →', 'fl-psm', P);
        st.tank = { x: xF - 60, y: 975, w: xA - xF + 120, h: 50 };
      } else {
        /* her reservoir: back, liquid (clipped by a moving rectangle), front with the tick marks */
        var r = RES[cap], rg = mk('g', { transform: 'translate(' + RX + ',' + RY + ') scale(' + RS + ')' }, P);
        mk('image', { href: IMG + 'res-' + r + '-back.png', x: 0, y: 0, width: 260, height: 240 }, rg);
        var cl = mk('clipPath', { id: 'flliqclip' }, rg); st.fillClip = mk('rect', { x: 0, y: 240, width: 260, height: 240 }, cl);
        mk('image', { href: IMG + 'res-' + r + '-liquid.png', x: 0, y: 0, width: 260, height: 240, 'clip-path': 'url(#flliqclip)' }, rg);
        mk('image', { href: IMG + 'res-' + r + '-front.png', x: 0, y: 0, width: 260, height: 240 }, rg);
        var yMax = RY + 100 * RS, yMin = RY + 165 * RS, xR = RX + 260 * RS;
        mk('rect', { x: RX + 40 * RS, y: yMax, width: 180 * RS, height: yMin - yMax, fill: '#3ecf8e', opacity: 0.12 }, P);
        [[yMax, 'MAX'], [yMin, 'MIN']].forEach(function (m) {
          mk('line', { x1: RX + 10, x2: xR + 4, y1: m[0], y2: m[0], stroke: '#ffd84d', 'stroke-width': 4, 'stroke-dasharray': '14 8', opacity: 0.85 }, P);
          t(xR + 44, m[0] + 9, m[1], 'fl-mark', P);
        });
        st.tank = { x: RX + 40 * RS, y: RY + 52 * RS, w: 180 * RS, h: 166 * RS };
      }
      /* buttons */
      var pb = mk('g', { class: 'fl-btn', role: 'button', tabindex: 0, 'aria-label': 'Hold to pour' }, P);
      mk('rect', { x: 1080, y: 900, width: 380, height: 170, rx: 26, fill: '#d29a2a' }, pb);
      t(1270, 975, 'HOLD', '', pb, { fill: '#1b1203' }); t(1270, 1020, 'TO POUR', '', pb, { fill: '#1b1203' });
      st.pourBtn = pb;
      pb.addEventListener('pointerdown', function (ev) { ev.preventDefault(); startPour(ev); });
      pb.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startPour(null); setTimeout(stopPour, 350); } });
      var cb = mk('g', { class: 'fl-btn', role: 'button', tabindex: 0, 'aria-label': 'Cap on' }, P);
      /* the car's cap, set aside while you pour */
      mk('image', { href: IMG + 'vcap-' + VCAP[cap] + '.png', x: 22, y: 966, width: 110, height: 110 }, cb);
      mk('rect', { x: 150, y: 960, width: 360, height: 120, rx: 26, fill: '#3ecf8e' }, cb);
      t(330, 1033, '✓ Cap on', '', cb, { fill: '#06301c' });
      st.capBtn = cb;
      cb.addEventListener('click', capOn);
      cb.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); capOn(); } });
      updLevel();
    }
    function updLevel() {
      var lv = Math.max(0, Math.min(1.08, st.level));
      st.fillClip.setAttribute('y', st.cap === 'oil' ? Math.max(451, dipY(lv)) : Math.max(40, resY(lv)));
    }
    function startPour(ev) {
      if (st.phase !== 'pour' || st.busy || st.pouring || st.tilting) return;
      F.audio(); st.pouring = true; st.lt = performance.now(); st.pourBtn.classList.add('on');
      var sp = spoutPt(st.docked), c = CAPS[st.cap];
      drawStream(sp, c.x, c.y + 14, st.cap);
      var stop = function () { stopPour(); window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); };
      if (ev) { window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop); }
      var glug = 0;
      (function loop(now) {
        if (!st.pouring) return;
        var dt = Math.min(0.1, (now - st.lt) / 1000); st.lt = now;
        st.level += dt * (st.cap === 'oil' ? 0.1 : 0.14); updLevel();
        if (now - glug > 320) { glug = now; F.noise(0.18, 0.06, 900); }
        if (st.level > MAX + 0.07) { stopPour(); return overfill(); }
        requestAnimationFrame(loop);
      })(st.lt);
    }
    function stopPour() {
      if (!st.pouring) return; st.pouring = false; layer.stream.innerHTML = '';
      if (st.pourBtn) st.pourBtn.classList.remove('on');
      if (st.phase !== 'pour' || st.busy) return;
      var isOil = st.cap === 'oil';
      pourStep();
      if (st.level < MIN) say('Still below ' + (isOil ? 'ADD' : 'MIN') + '. Pour some more.', '');
      else if (st.level <= MAX) say('<b>✓ Between ' + (isOil ? 'ADD and FULL' : 'MIN and MAX') + '.</b> That’s right. Tap Cap on.', 'good');
      else say('Right at the top line. Stop here and tap Cap on.', '');
    }
    function overfill() {
      st.busy = true; st.mistakes++; showStats(); st.pourMiss++;
      setStep('Watch: it is too full!'); nextOn([]);
      var c = CAPS[st.cap], col = st.cap === 'oil' ? '#c98a1b' : BOT[st.cap].fl;
      for (var i = 0; i < 9; i++) {
        var d = mk('ellipse', { cx: c.x + rnd(-60, 60), cy: c.y + 30, rx: 10, ry: 16, fill: col, opacity: 0.9 }, layer.fx);
        d.animate([{ transform: 'translate(0,0)', opacity: 0.95 }, { transform: 'translate(' + rnd(-30, 30) + 'px,' + rnd(240, 420) + 'px)', opacity: 0 }], { duration: rnd(700, 1200), delay: i * 90, easing: 'ease-in', fill: 'forwards' });
      }
      var T = st.tank;
      for (var k = 0; k < 6; k++) {
        var o = mk('ellipse', { cx: T.x + rnd(20, T.w - 20), cy: T.y + 4, rx: 12, ry: 18, fill: col }, layer.fx);
        o.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(0,' + rnd(120, 300) + 'px)', opacity: 0 }], { duration: 900, delay: k * 110, easing: 'ease-in', fill: 'forwards' });
      }
      t(T.x + T.w / 2, 1010, 'TOO FULL!', 'fl-big', layer.fx);
      var pd = mk('image', { href: IMG + 'spill-puddle.png', x: c.x - 100, y: 640, width: 200, height: 107, opacity: 0.9 }, layer.fx);
      pd.style.transformOrigin = c.x + 'px 694px'; pd.style.transformBox = 'view-box';
      A(pd, [{ transform: 'scale(.15)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.9 }], { duration: 900, delay: 500, easing: 'ease-out', fill: 'both' });
      F.noise(0.6, 0.25, 1500);
      var why = {
        oil: 'Too much oil gets whipped into foam by the spinning crankshaft. Foamy oil can’t protect the engine, and the extra can blow out seals.',
        coolant: 'Coolant expands when it gets hot. With no room to grow, it pushes out of the cap and overflows.',
        brake: 'Over the MAX line, brake fluid can overflow when it warms up, and brake fluid eats paint.',
        washer: 'It just spills out over the engine and onto the ground. Stop near the top of the neck.',
        ps: 'Power steering fluid expands when hot. Too much can foam and leak out of the cap.'
      }[st.cap];
      setTimeout(function () {
        layer.fx.innerHTML = '';
        st.level = MAX - 0.03; updLevel(); st.busy = false; pourStep();
        say('<b>✗ Over the line!</b> ' + why + '<div class="rightans">Fill to the line, not over. Stop between ' + (st.cap === 'oil' ? 'ADD and FULL' : 'MIN and MAX') + '. (We cleaned up the extra for you. Tap Cap on.)</div>', 'bad');
      }, RM ? 300 : 1300);
    }
    function capOn() {
      if (st.phase !== 'pour' || st.busy) return;
      stopPour();
      var isOil = st.cap === 'oil';
      if (st.level < MIN) return say('Not yet. The level is still below ' + (isOil ? 'ADD' : 'MIN') + '. Hold to pour a little more.', '');
      sfx.clip();
      st.log.push(st.cap);
      layer.open.innerHTML = ''; layer.panel.innerHTML = '';
      goHome(st.docked, true); st.docked = null;
      var nm = JOB[st.cap].replace('Add ', '').replace('.', '');
      say('<b>✓ ' + nm.charAt(0).toUpperCase() + nm.slice(1) + ': done.</b> Cap on tight.' + (st.cap === 'brake' ? ' Remember: brake fluid doesn’t get used up. If it is low, something is wrong (a leak, or worn brake pads). Get the brakes checked. Don’t just top it off and drive.' : ''), 'good');
      st.job++;
      if (st.job >= 5) return finish();
      st.phase = 'between';
      setStep('Done! The next job is coming…'); nextOn([]);
      setTimeout(startJob, 700);
    }

    /* ---------- disasters ---------- */
    function panelBg() { var P = layer.fx; P.innerHTML = ''; mk('rect', { x: 0, y: 780, width: 1600, height: 420, fill: '#0f1124', opacity: 0.95 }, P); return P; }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    function A(el, frames, opt) { if (RM) { var last = frames[frames.length - 1]; if (last.opacity !== undefined) el.setAttribute('opacity', last.opacity); return; } el.animate(frames, opt); }
    function anim(kind, cap, fl, caption) {
      var P = panelBg(), cx = 800;
      var cap0 = t(cx, 1170, caption, 'fl-big', P);
      A(cap0, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, delay: 500, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'both' });
      cap0.style.transformOrigin = cx + 'px 1150px'; cap0.style.transformBox = 'view-box';
      if (kind === 'sludge') {
        mk('rect', { x: cx - 150, y: 810, width: 300, height: 290, rx: 30, fill: '#e8eef2', opacity: 0.2, stroke: '#cfd6e6', 'stroke-width': 5 }, P);
        mk('rect', { x: cx - 140, y: 880, width: 280, height: 212, rx: 22, fill: BOT[cap === 'oil' ? 'oil' : 'coolant'].fl }, P);
        var milk = mk('rect', { x: cx - 140, y: 880, width: 280, height: 212, rx: 22, fill: '#cbb592', opacity: 0 }, P);
        A(milk, [{ opacity: 0 }, { opacity: 0.97 }], { duration: 1400, easing: 'ease-in', fill: 'forwards' });
        for (var i = 0; i < 16; i++) {
          var b = mk('circle', { cx: cx + rnd(-120, 120), cy: 1080, r: rnd(6, 16), fill: '#efe3cc', stroke: '#a8916a', 'stroke-width': 2, opacity: 0 }, P);
          A(b, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: 'translateY(-' + rnd(80, 190) + 'px)', opacity: 0.7 }], { duration: rnd(1200, 2000), delay: 300 + i * 70, fill: 'forwards' });
        }
        F.noise(1.2, 0.15, 700);
      } else if (kind === 'spongy') {
        /* pedal sinks to the floor, a seal swells, brake light */
        mk('line', { x1: cx - 360, x2: cx - 40, y1: 1110, y2: 1110, stroke: '#666b8a', 'stroke-width': 8 }, P);
        var ped = mk('g', {}, P);
        mk('line', { x1: cx - 200, y1: 820, x2: cx - 200, y2: 990, stroke: '#9aa0b8', 'stroke-width': 18, 'stroke-linecap': 'round' }, ped);
        mk('rect', { x: cx - 260, y: 985, width: 120, height: 34, rx: 8, fill: '#3a3d4e', stroke: '#9aa0b8', 'stroke-width': 4 }, ped);
        ped.style.transformOrigin = (cx - 200) + 'px 820px'; ped.style.transformBox = 'view-box';
        A(ped, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-10deg)', offset: 0.3 }, { transform: 'rotate(-26deg)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' });
        t(cx - 200, 1160, 'pedal sinks to the floor', 'fl-psm', P);
        if (fl === 'oil' || fl === 'atf' || fl === 'ps') { /* oil-type fluids swell the rubber seals */
          var seal = mk('circle', { cx: cx + 130, cy: 960, r: 50, fill: 'none', stroke: '#2a2a2a', 'stroke-width': 18 }, P);
          A(seal, [{ r: 50, strokeWidth: 18 }, { r: 70, strokeWidth: 40 }], { duration: 1400, easing: 'ease-out', fill: 'forwards' });
          t(cx + 130, 1060, 'seal swells', 'fl-psm', P);
        } else { /* water, washer fluid, coolant: boils into steam bubbles */
          for (var sb = 0; sb < 10; sb++) {
            var bub = mk('circle', { cx: cx + 130 + rnd(-60, 60), cy: 1010, r: rnd(6, 14), fill: 'none', stroke: '#bfe6ff', 'stroke-width': 4, opacity: 0 }, P);
            A(bub, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: 'translateY(-' + rnd(60, 120) + 'px)', opacity: 0.6 }], { duration: rnd(1000, 1600), delay: 200 + sb * 80, fill: 'forwards' });
          }
          t(cx + 130, 1060, 'fluid boils', 'fl-psm', P);
        }
        var lamp = mk('g', {}, P);
        mk('circle', { cx: cx + 350, cy: 940, r: 56, fill: '#3a0e10', stroke: '#ff4d4d', 'stroke-width': 6 }, lamp);
        t(cx + 350, 962, '(!)', 'fl-big', lamp, { 'font-size': 52 });
        A(lamp, [{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 1200, fill: 'forwards' });
        shake(); F.tone(160, 0.6, 0.2, 'sawtooth'); setTimeout(function () { F.noise(0.5, 0.5, 1200); }, 900);
      } else if (kind === 'freeze') {
        var blk = mk('g', {}, P);
        mk('rect', { x: cx - 220, y: 840, width: 440, height: 230, rx: 18, fill: '#565b6c', stroke: '#2b2e39', 'stroke-width': 6 }, blk);
        for (var c = 0; c < 4; c++) mk('circle', { cx: cx - 150 + c * 100, cy: 920, r: 34, fill: '#3b3f4d' }, blk);
        var frost = mk('rect', { x: cx - 220, y: 840, width: 440, height: 230, rx: 18, fill: '#cfeaff', opacity: 0 }, P);
        A(frost, [{ opacity: 0 }, { opacity: 0.55 }], { duration: 1000, fill: 'forwards' });
        var crack = mk('polyline', { points: (cx - 40) + ',842 ' + (cx - 10) + ',900 ' + (cx - 50) + ',950 ' + cx + ',1005 ' + (cx - 30) + ',1068', fill: 'none', stroke: '#111', 'stroke-width': 7, 'stroke-dasharray': 300, 'stroke-dashoffset': 300 }, P);
        A(crack, [{ strokeDashoffset: 300 }, { strokeDashoffset: 0 }], { duration: 500, delay: 900, fill: 'forwards' });
        if (RM) crack.setAttribute('stroke-dashoffset', 0);
        t(cx + 330, 900, '❄️ 0°F', 'fl-ptxt', P, { 'font-size': 46 });
        t(cx - 330, 900, 'tonight', 'fl-psm', P);
        for (var s = 0; s < 14; s++) { var f = t(cx + rnd(-500, 500), 800, '❄', 'fl-ptxt', P, { fill: '#e8f6ff' }); A(f, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + rnd(250, 360) + 'px)', opacity: 0 }], { duration: rnd(1500, 2400), delay: s * 80, fill: 'forwards' }); }
        setTimeout(function () { shake(); F.noise(0.35, 0.6, 3000); F.tone(90, 0.4, 0.3, 'square'); }, RM ? 0 : 900);
      } else if (kind === 'smear') {
        mk('path', { d: 'M ' + (cx - 330) + ',1100 L ' + (cx - 250) + ',830 L ' + (cx + 250) + ',830 L ' + (cx + 330) + ',1100 Z', fill: '#9fc6e6', stroke: '#2b2e39', 'stroke-width': 10 }, P);
        for (var m = 0; m < 7; m++) {
          var sm = mk('path', { d: 'M ' + (cx - 260 + m * 80) + ',1080 q 40,-120 10,-230', fill: 'none', stroke: fl === 'coolant' ? '#7fd36a' : '#9c7b3a', 'stroke-width': 34, 'stroke-linecap': 'round', opacity: 0 }, P);
          A(sm, [{ opacity: 0 }, { opacity: 0.6 }], { duration: 900, delay: 200 + m * 90, fill: 'forwards' });
        }
        var wip = mk('line', { x1: cx, y1: 1095, x2: cx - 300, y2: 1090, stroke: '#111', 'stroke-width': 12, 'stroke-linecap': 'round' }, P);
        wip.style.transformOrigin = cx + 'px 1095px'; wip.style.transformBox = 'view-box';
        A(wip, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(150deg)' }, { transform: 'rotate(0deg)' }, { transform: 'rotate(150deg)' }], { duration: 1600, easing: 'ease-in-out', fill: 'forwards' });
        F.noise(0.8, 0.1, 600);
      } else if (kind === 'engine') {
        mk('rect', { x: cx - 220, y: 860, width: 440, height: 210, rx: 18, fill: '#565b6c', stroke: '#2b2e39', 'stroke-width': 6 }, P);
        for (var q = 0; q < 4; q++) mk('circle', { cx: cx - 150 + q * 100, cy: 930, r: 34, fill: '#3b3f4d' }, P);
        ['KNOCK!', 'KNOCK!', 'GRIND!'].forEach(function (w, i) {
          var kk = t(cx + [-300, 300, 0][i], [900, 960, 840][i], w, 'fl-ptxt', P, { fill: '#ffb347', 'font-size': 44 });
          A(kk, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: 200 + i * 350, fill: 'both' });
          kk.style.transformOrigin = 'center'; kk.style.transformBox = 'fill-box';
          setTimeout(function () { F.tone(70, 0.15, 0.4, 'square'); }, RM ? 0 : 200 + i * 350);
        });
        for (var p = 0; p < 8; p++) { var pf = mk('circle', { cx: cx + rnd(-120, 120), cy: 860, r: rnd(24, 44), fill: '#6d7088', opacity: 0 }, P); A(pf, [{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 0.8, offset: 0.3 }, { transform: 'translate(' + rnd(-80, 80) + 'px,-60px) scale(1.8)', opacity: 0 }], { duration: 1800, delay: p * 120, fill: 'forwards' }); }
        shake();
      } else if (kind === 'steering') {
        var wh = mk('g', {}, P);
        mk('circle', { cx: cx, cy: 960, r: 130, fill: 'none', stroke: '#2b2e39', 'stroke-width': 30 }, wh);
        mk('circle', { cx: cx, cy: 960, r: 36, fill: '#2b2e39' }, wh);
        mk('line', { x1: cx - 125, y1: 960, x2: cx + 125, y2: 960, stroke: '#2b2e39', 'stroke-width': 22 }, wh);
        mk('line', { x1: cx, y1: 960, x2: cx, y2: 1088, stroke: '#2b2e39', 'stroke-width': 22 }, wh);
        wh.style.transformOrigin = cx + 'px 960px'; wh.style.transformBox = 'view-box';
        A(wh, [{ transform: 'rotate(0)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 900, iterations: 2 });
        var wn = t(cx + 360, 940, 'WHIIINE…', 'fl-ptxt', P, { fill: '#ffb347', 'font-size': 46 });
        A(wn, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 300, fill: 'both' });
        t(cx - 360, 960, 'hard to turn', 'fl-psm', P);
        F.tone(1300, 1.4, 0.08, 'sawtooth');
      } else if (kind === 'overheat') {
        mk('path', { d: 'M ' + (cx - 160) + ',1060 A 160 160 0 0 1 ' + (cx + 160) + ',1060', fill: 'none', stroke: '#3b3f4d', 'stroke-width': 26 }, P);
        mk('path', { d: 'M ' + (cx + 113) + ',947 A 160 160 0 0 1 ' + (cx + 160) + ',1060', fill: 'none', stroke: '#ff4d4d', 'stroke-width': 26 }, P);
        t(cx - 190, 1100, 'C', 'fl-ptxt', P); t(cx + 190, 1100, 'H', 'fl-ptxt', P, { fill: '#ff8a6a' });
        var nd = mk('line', { x1: cx, y1: 1060, x2: cx - 130, y2: 1060, stroke: '#ffd84d', 'stroke-width': 10, 'stroke-linecap': 'round' }, P);
        nd.style.transformOrigin = cx + 'px 1060px'; nd.style.transformBox = 'view-box';
        A(nd, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(170deg)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' });
        steamPuffs(P, cx, 880, 8);
      }
    }
    function steamPuffs(P, x, y, n) {
      for (var i = 0; i < n; i++) {
        var c = mk('circle', { cx: x + rnd(-40, 40), cy: y, r: rnd(30, 60), fill: 'url(#flsteam)', opacity: 0 }, P);
        A(c, [{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { transform: 'translate(' + rnd(-160, 160) + 'px,' + rnd(-260, -120) + 'px) scale(2.6)', opacity: 0 }], { duration: rnd(1200, 2000), delay: i * 70, easing: 'ease-out', fill: 'forwards' });
      }
    }
    function wreck(bo, cap, dmg) {
      st.busy = true; st.mistakes++; showStats(); sfx.click();
      setStep('Watch what this fluid does.'); nextOn([]);
      var c = CAPS[cap];
      dock(bo, cap, function () { drawStream(spoutPt(bo), c.x, c.y + 14, bo.id); });
      setTimeout(function () { layer.stream.innerHTML = ''; anim(dmg[0], cap, bo.id, dmg[1]); }, RM ? 100 : 750);
      var right = st.jobs[st.job];
      setTimeout(function () {
        var fix = cap === 'brake' ? ' If this really happens, don’t drive: the whole brake system has to be flushed' + (bo.id === 'oil' || bo.id === 'atf' || bo.id === 'ps' ? ', and the seals may need replacing.' : '.') : (dmg[0] === 'sludge' || dmg[0] === 'engine' || dmg[0] === 'freeze' || dmg[0] === 'overheat') ? ' If this really happens, don’t drive. It has to be drained and flushed.' : ' If this really happens, it has to be drained and flushed.';
        say(dmg[2] + fix + '<div class="rightans">The ' + CAPS[cap].name + ' (' + CAPS[cap].sym + ') takes ' + BOT[cap].short + ' only. Your job: ' + JOB[right].toLowerCase().replace('.', '') + ': the ' + BOT[right].short + ' bottle goes in the cap with ' + CAPS[right].sym + '.</div>', 'bad');
        act.innerHTML = '<button class="btn primary" id="fltry">Try again</button>';
        act.querySelector('#fltry').onclick = function () { layer.fx.innerHTML = ''; st.busy = false; goHome(bo, false); startJob(); };
        setStep('Read why, then tap Try again below the picture.'); nextOn([act.querySelector('#fltry')]);
      }, RM ? 400 : 2300);
    }
    function steamBurst(bo) {
      st.busy = true; st.mistakes++; st.burned++; showStats();
      setStep('Watch out!'); nextOn([]);
      dock(bo, 'coolant');
      var c = CAPS.coolant, P = layer.fx;
      var wrap = svg.closest('.simwrap');
      if (wrap && !RM) { var fl = document.createElement('div'); fl.className = 'simflash'; wrap.appendChild(fl); setTimeout(function () { fl.remove(); }, 700); }
      shake();
      steamPuffs(P, c.x, c.y, 22);
      for (var i = 0; i < 14; i++) {
        var d = mk('circle', { cx: c.x, cy: c.y, r: rnd(6, 12), fill: '#ff6f91' }, P);
        var a = rnd(-Math.PI, 0), dist = rnd(120, 320);
        A(d, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * dist + 'px,' + (Math.sin(a) * dist + 160) + 'px)', opacity: 0 }], { duration: rnd(600, 1100), easing: 'ease-out', fill: 'forwards' });
      }
      var tx = t(c.x + 80, c.y - 60, 'PSSSHHH!', 'boomtxt', P);
      A(tx, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
      F.noise(2.0, 0.55, 5000); F.noise(0.4, 0.4, 900);
      setTimeout(function () {
        P.innerHTML = '';
        say('<b>💥 Burned!</b> You opened the coolant cap on a hot engine. The coolant is under pressure and hotter than boiling. When the cap comes off, it sprays out as scalding steam and liquid.<div class="rightans">Never open a hot radiator or coolant cap. Tap “Wait for the engine to cool” first, then open it.</div>', 'bad');
        act.innerHTML = '<button class="btn primary" id="fltry">Try again</button>';
        act.querySelector('#fltry').onclick = function () { st.busy = false; goHome(bo, false); act.innerHTML = '<button class="btn" id="flwait">⏳ Wait for the engine to cool</button>'; act.querySelector('#flwait').onclick = waitCool; say('The engine is still HOT.', ''); jobStep(); };
        setStep('Read why, then tap Try again below the picture.'); nextOn([act.querySelector('#fltry')]);
      }, RM ? 400 : 1900);
    }

    function finish() {
      st.phase = 'done'; act.innerHTML = '';
      setStep('Read your results, or tap Do it again.'); nextOn([]); if (layer.wait) layer.wait.style.display = 'none';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:fluids', pct); if (!st.mistakes) ui.confetti();
      var html = '<b>🎉 All five fluids are topped off!</b> Mistakes: ' + st.mistakes + (st.burned ? '. Steam burns: ' + st.burned : '') + '.' +
        '<div class="rightans"><b>Match the cap symbol to the bottle:</b><ul class="fl-sum">' +
        '<li>Oil can: <b>motor oil</b> (the grade in the owner’s manual), a little at a time, between ADD and FULL.</li>' +
        '<li>Thermometer in waves: <b>coolant</b>, the type in the owner’s manual (usually 50/50), only when the engine is cool. Never open a hot cap.</li>' +
        '<li>Circle with !: <b>brake fluid</b>, the DOT type on the cap or in the manual. Nothing else, ever. Low brake fluid means a leak or worn pads: get the brakes checked.</li>' +
        '<li>Windshield spray: <b>washer fluid</b>. Never coolant, and no plain water in winter.</li>' +
        '<li>Steering wheel: <b>power steering fluid</b> (or what the manual says). Many newer cars have electric steering and no fluid to check.</li></ul>Bottle colors are not a rule: read the label. Fill to the line, not over.</div>';
      say(html, 'good', 'All five fluids are topped off! Mistakes: ' + st.mistakes + '. Match the cap symbol to the bottle. Oil can: motor oil, a little at a time, between add and full. Thermometer in waves: coolant, the type in the owner’s manual, usually 50 50, only when the engine is cool. Never open a hot cap. Circle with an exclamation point: brake fluid, the DOT type on the cap or in the manual. Low brake fluid means a leak or worn pads, so get the brakes checked. Windshield spray: washer fluid, never coolant, and no plain water in winter. Steering wheel: power steering fluid, or what the manual says. Many newer cars have electric steering and no fluid. Bottle colors are not a rule: read the label. Fill to the line, not over.');
      act.innerHTML = '<button class="btn primary" id="flagain">Do it again</button>';
      act.querySelector('#flagain').onclick = reset;
      nextOn([act.querySelector('#flagain')]);
    }
    reset();
  };
})();
