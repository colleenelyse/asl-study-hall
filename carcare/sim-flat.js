/* asl.cool/carcare: Change a flat tire simulator (2026-12-09).
   Art: the teacher's batch 15 sprites (carcare-materials/images/tirechange-15), copied to img/sim/flat-*.svg. Coordinates come from its
   anchors.json: car body 1000x420 with wheel + lift-point anchors; wheel/spare/hub 480x480 sharing five lug anchors (clockwise from top);
   floor jack base + handle 550x340 with pivots (the arm is drawn in code from the arm sprite's shapes so its saddle can stay level).
   Two views: the whole car (side view + a top-view map for the wheel chock) and a wheel close-up.
   Order: safe spot + hazards + Park/brake, chock the diagonal wheel, hubcap off, loosen the nuts ON THE GROUND (lefty loosey),
   jack at the lift point, pump until the tire clears, nuts off, flat off, spare on, nuts on by hand, snug in a star pattern,
   lower, torque in a star pattern, spare pressure and the temporary-spare speed limit (this car's "owner's manual": MANUAL below).
   Traps: wrong stopping spot / no hazards / Neutral, wrong chock wheel, turning the wrench the wrong way, loosening with the wheel
   in the air (it spins), jack in a wrong spot (the car slips and crunches down), crawling under a car on a jack (it drops),
   tightening in a circle. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'flat', unit: 'road', icon: '🛞', title: 'Change a flat tire', sub: 'Chock, loosen, jack, swap, star-tighten. Drop the car? 💥' });

  var CSS = '.fl-tap{cursor:pointer}.sim .fl-sel{filter:drop-shadow(0 0 4px #ffe14d) drop-shadow(0 0 10px #ffcf33) drop-shadow(6px 12px 6px rgba(0,0,0,.4))}' +
    '.fl-rb{cursor:pointer}.fl-rb circle{fill:#ffe14d;stroke:#0b0c1c;stroke-width:6}.fl-rb:hover circle,.fl-rb:focus circle{fill:#fff3a8}.fl-rbt{font:900 64px system-ui,sans-serif;fill:#0b0c1c;pointer-events:none}' +
    '.fl-grab{cursor:grab}.sim.dragging .fl-grab{cursor:grabbing}' +
    '.fl-blink{animation:flblink 1s steps(1) infinite}@keyframes flblink{50%{opacity:.15}}' +
    '.fl-small{font:800 24px system-ui,sans-serif;fill:#333}' +
    '.fl-map{font:800 22px system-ui,sans-serif;fill:#3a3f5c;letter-spacing:2px}' +
    '.fl-stat{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke}' +
    '.fl-bubble{font:900 44px system-ui,sans-serif;fill:#14102b}' +
    '.fl-hold{touch-action:none;user-select:none;-webkit-user-select:none}.fl-hold.on{background:var(--yellow);border-color:var(--yellow);color:#1b1203}' +
    '.fl-q{font-weight:800;margin:6px 0 2px}.fl-qbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}' +
    '@media (prefers-reduced-motion:reduce){.fl-blink{animation:none}}';
  function addCss() { if (document.getElementById('flat-style')) return; var s = document.createElement('style'); s.id = 'flat-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉/g, '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ang(c, p) { return Math.atan2(p.y - c.y, p.x - c.x) * 180 / Math.PI; }
  function dAng(a, b) { var d = b - a; while (d > 180) d -= 360; while (d < -180) d += 360; return d; }

  CC.sims.flat = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* whole-car view (1600 x 1000): body sprite at scale 1.2, ground at y 800. The car faces LEFT, so we see its left (driver) side. */
    var GY = 800, BK = 1.2, BX = 200, BY = GY - 400 * BK;
    function bx(x) { return BX + x * BK; } function by(y) { return BY + y * BK; }
    var XF = bx(236), XR = bx(731), HUBY = by(315), LPY = by(311), LP = { front: bx(335), rear: bx(630) };
    var WS = 101 / 228; /* wheel sprite scale in the car view (tire radius 228 sprite px) */
    /* floor jack: sprite 550x340, ground at sprite y 327, arm pivot (329,256), saddle (137,170), handle pivot (456,255) */
    var JK = 0.62, JPIV = [329, 256], JSAD = [-192, -86], JHP = [456, 255], JGROUND = 327;
    var JPY = GY - (JGROUND - JPIV[1]) * JK, JR = Math.hypot(JSAD[0], JSAD[1]), JPHI = Math.atan2(-JSAD[1], -JSAD[0]);
    var HMAX = 62, HLIFT = 55;
    /* wheel close-up: wheel sprites at scale 1.35, hub center CX,HUB0; lug anchors are 51 sprite px from the center */
    var CX = 800, WK = 1.35, HUB0 = GY - 228 * WK, NUT_R = 51 * WK;
    var BODY = '#1a64ad';
    var MANUAL = { torque: 80, psi: 60, mph: 50 }; /* this scenario's owner's manual */
    /* top-view map: front at the LEFT; the bottom row is the side you see (the car's left side) */
    var MAPW = { FR: [1345, 112], RR: [1475, 112], FL: [1345, 248], RL: [1475, 248] };

    var SETUP = [
      { q: 'Your tire just went flat while driving. Where do you stop?', opts: [
        ['Pull far off the road onto flat, solid ground', 'ok', '<b>✓ Good spot.</b> Flat, solid ground, well away from traffic.'],
        ['Stop right where you are, in your lane', 'traffic', '<b>✗ Never stop in a traffic lane.</b> Drivers coming up behind you may not see you in time, and you’d be working right next to moving cars. <div class="rightans">Pull as far off the road as you can, onto a flat, solid shoulder or a parking lot. Drive slowly on the flat if you have to: a ruined tire is cheaper than getting hit.</div>'],
        ['On the soft, grassy slope', 'slope', '<b>✗ Not on soft ground or a slope.</b> The jack can sink into soft grass or dirt, and on a slope the car can roll or slide off the jack. <div class="rightans">Find flat, solid ground: pavement or a firm shoulder.</div>']] },
      { q: 'Other drivers need to see you. What do you turn on?', opts: [
        ['Hazard lights (flashers)', 'ok', '<b>✓ Hazards on.</b> Flashers tell other drivers you’re stopped, so they slow down and move over.'],
        ['Nothing: it’s daytime', 'nohaz', '<b>✗ Turn on the hazard lights, day or night.</b> Flashers tell other drivers you’re stopped, so they slow down and move over. <div class="rightans">Hazard lights on (the red triangle button). If you have reflective triangles or flares, set them out behind the car.</div>']] },
      { q: 'Keep the car from rolling. What do you do?', opts: [
        ['Shift to Park and set the parking brake', 'ok', '<b>✓ Park and parking brake.</b> The car can’t roll off the jack.'],
        ['Leave it in Neutral so it’s easy to push', 'roll', '<b>✗ Never leave it in Neutral.</b> In Neutral the car can roll, and a rolling car falls off the jack. <div class="rightans">Shift to Park (or first gear in a stick shift) and set the parking brake.</div>']] }
    ];
    var STEP = {
      chock: 'Put the wheel chock on the wheel DIAGONAL from the flat. Drag (or tap) it, then the wheel on the top-view map.',
      hubcap: 'Take off the hubcap. Tap it to pry it off.',
      order: 'What comes next?',
      loosen: 'Loosen each lug nut: tap a nut (or drag the wrench onto it), then turn the wrench. Lefty loosey! Just break them loose: don’t take them off yet.',
      jack: 'Place the jack. Drag (or tap) it, then the right lift point under the car.',
      lift: 'Pump the jack handle (drag it down, again and again, or hold the button) until the flat tire clears the ground.',
      removeNuts: 'Take the lug nuts off. Tap each one.',
      removeFlat: 'Pull the flat tire off. Drag it away (or tap it, then tap beside it).',
      mountSpare: 'Put the spare on. Drag (or tap) it, then the wheel studs.',
      handTighten: 'Start each lug nut by hand. Tap each stud.',
      lower: 'Lower the car: open the jack’s release valve slowly (hold the button) until the tire sits on the ground.',
      snug: 'Snug the nuts with the lug wrench in a STAR pattern. Tap them in order. (Just snug: the wheel is still in the air.)',
      torque: 'Final tightening: the torque wrench is set to ' + MANUAL.torque + ' ft-lb. For your class: your teacher’s shop uses 100 ft-lb. On a real car: the owner’s manual gives the spec, and this car’s manual says ' + MANUAL.torque + '. Tap the nuts in a STAR pattern until each one clicks.',
      gauge: 'Check the spare’s air pressure. Drag (or tap) the tire gauge, then the valve stem.',
      gaugeQ: 'Is the spare ready?',
      speed: 'Last question: how fast can you drive on this spare?',
      done: 'Done!'
    };
    var CAR_PHASES = ['setup', 'chock', 'order', 'jack', 'lift', 'lower'];

    var turnG = null, st, svg, carView, wheelView, rig, carG, flatWheelG, hazG, fxC, jackG, pumpG, mapChock, mapMarks, wheelClip, hubL, wheelG, wrenchG, gaugeG, pileG, spareG, fxW, statTxt, readG;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="flstep"></div><div class="simstats" id="flstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="flsvg" viewBox="0 0 1600 1000" aria-label="A car with a flat tire, a jack, a lug wrench and a spare"></svg></div>' +
      '<div id="flfb" class="simfb"></div><div class="actions" id="flact"></div>';
    svg = box.querySelector('#flsvg');
    var stepEl = box.querySelector('#flstep'), fb = box.querySelector('#flfb'), act = box.querySelector('#flact'), stats = box.querySelector('#flstats');

    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    /* tap-tap for students who can't drag: tap the item (h.tapTo set), then tap where it goes; h.tapTo runs the same drop code */
    var picked = null;
    function unpick() { if (picked) picked.el.classList.remove('fl-sel'); picked = null; }
    function draggable(el, h) {
      var on = false, p0 = null, moved = false;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        var p = toSvg(ev); if (h.down(p) === false) return;
        ev.preventDefault(); ev.stopPropagation(); F.audio(); on = true; p0 = p; moved = false;
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
        svg.classList.add('dragging');
      });
      el.addEventListener('pointermove', function (ev) { if (!on) return; var p = toSvg(ev); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; moved = true; if (h.move) h.move(p); });
      function up(ev) {
        if (!on) return; on = false; svg.classList.remove('dragging');
        if (!moved && h.tapTo) {
          if (picked && picked.el === el) { unpick(); fb.innerHTML = ''; return; }
          unpick(); picked = { el: el, h: h }; el.classList.add('fl-sel'); F.tone(600, 0.04, 0.08, 'square');
          say('Picked up. Now tap where it goes. (Tap it again to put it back.)', '');
          return;
        }
        if (picked && picked.el === el) unpick();
        if (h.up) h.up(moved ? toSvg(ev) : p0);
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      if (h.tapTo) {
        el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
        el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy && h.down({ x: -999, y: -999 }) !== false) { e.preventDefault(); if (picked && picked.el === el) { unpick(); fb.innerHTML = ''; return; } unpick(); picked = { el: el, h: h }; el.classList.add('fl-sel'); say('Picked up. Now tap where it goes.', ''); } });
      }
    }
    svg.addEventListener('pointerdown', function (ev) {
      if (!picked) return;
      var pk = picked; unpick();
      if (st.busy || !pk.el.isConnected) return;
      ev.preventDefault(); F.audio(); fb.innerHTML = '';
      pk.h.tapTo(toSvg(ev));
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && picked && svg.isConnected) { unpick(); fb.innerHTML = ''; } });
    function tap(el, fn) { el.addEventListener('pointerdown', function (ev) { if (st.busy) return; ev.preventDefault(); F.audio(); fn(ev); }); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(strip(html), 'Read'); }
    function bad(html) { st.mistakes++; showStats(); say(html, 'bad'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>💥 Disasters: ' + st.disasters + '</span>'; }
    function setStep(text) { if (stepEl.getAttribute('data-m') !== text) { stepEl.setAttribute('data-m', text); stepEl.innerHTML = '<b>' + ui.esc(text) + '</b> ' + ui.sayBtn(text); } showStats(); }
    /* the YOUR TURN bar + the glow on what to touch now (teacher rule: always obvious; choices glow together) */
    var BELOW = ' Pick an answer below the picture.';
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { if (e && !e.classList.contains('cc-next')) e.classList.add('cc-next'); });
    }
    function nutEls(want) { var out = []; (st.nutEls || []).forEach(function (e, i) { if (e && want(st.nuts[i])) out.push(e); }); return out; }
    function turn() {
      var ph = st.phase, btns = [].slice.call(act.querySelectorAll('button')), hold = box.querySelector('#flhold');
      if (st.boom) return ['Read what happened, then tap Try again.', btns];
      switch (ph) {
        case 'setup': return [SETUP[st.setup].q + BELOW, btns];
        case 'chock': return ['Drag (or tap) the CHOCK, then the wheel diagonal from the flat on the top-view map.', [mapChock]];
        case 'hubcap': return ['Tap the hubcap to pry it off.', [st.hcEl]];
        case 'order': return ['Loosen the nuts or jack it up: which comes first?' + BELOW, btns];
        case 'loosen':
          if (st.wr.on < 0) return ['Tap a tight lug nut to put the wrench on it.', nutEls(function (n) { return n === 'tight'; })];
          return ['Turn the wrench: drag it around the nut, or hold ↺. Lefty loosey!', [wrenchG, turnG]];
        case 'jack': return ['Drag (or tap) the FLOOR JACK, then the right lift point under the car.', [jackG]];
        case 'lift': return ['Pump the jack: drag its handle down, or hold the button below.', [pumpG, hold]];
        case 'removeNuts': return ['Tap each loose lug nut to spin it off.', nutEls(function (n) { return n === 'loose'; })];
        case 'removeFlat': return ['Drag the flat tire away from the car (or tap it, then tap beside it).', [wheelG]];
        case 'mountSpare': return ['Drag (or tap) the SPARE, then the wheel studs.', [spareG]];
        case 'handTighten': return ['Tap each empty stud to start its nut by hand.', nutEls(function (n) { return n === 'off'; })];
        case 'lower': return ['Hold the release-valve button below the picture to lower the car.', [hold]];
        case 'snug': return ['Snug the nuts: tap them in a STAR pattern.', nutEls(function (n) { return n !== 'snug'; })];
        case 'torque': return ['Torque to ' + MANUAL.torque + ' ft-lb: tap the nuts in a STAR pattern.', nutEls(function (n) { return n !== 'torqued'; })];
        case 'gauge': return ['Drag (or tap) the tire gauge, then the spare’s valve stem.', [gaugeG]];
        case 'gaugeQ': return ['The gauge says ' + st.psi + ' PSI. Is the spare ready?' + BELOW, btns];
        case 'speed': return ['How fast can you drive on this donut spare?' + BELOW, btns];
        case 'done': return ['Read your results, or tap Do it again.', btns];
      }
      return [STEP[ph] || '', []];
    }
    function refresh() {
      if (!st || !stepEl) return;
      var r = turn(); if (r[0]) setStep(r[0]);
      nextOn(r[1].filter(function (e) { return !!e; }));
    }
    function go(phase) {
      st.phase = phase;
      if (phase === 'lift') st.liftedOnce = false;
      showView(CAR_PHASES.indexOf(phase) >= 0 ? 'car' : 'wheel');
      crawlButton();
      if (phase === 'lift' || phase === 'lower') crankButtons();
      drawJack(); renderWheel(); refresh();
    }
    function showView(v) {
      if (st.view === v) return; st.view = v;
      carView.style.display = v === 'car' ? '' : 'none'; wheelView.style.display = v === 'wheel' ? '' : 'none';
      var shown = v === 'car' ? carView : wheelView;
      if (!RM) shown.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    function word(layer, x, y, w) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'boomtxt' }, layer); t.textContent = w;
      t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
    }
    function shake() { var wrap = svg.closest('.simwrap'); wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function tween(from, to, ms, ease, fn, done) {
      var t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / ms), e = ease(k); fn(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else if (done) done(); })(t0);
    }
    function easeIn(k) { return k * k; } function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
    function disaster(html, retry) {
      setTimeout(function () {
        fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(strip(html), 'Read why');
        act.innerHTML = '<button class="btn primary" id="flagain">Try again</button>';
        box.querySelector('#flagain').onclick = function () { st.boom = false; fxC.innerHTML = ''; fxW.innerHTML = ''; st.busy = false; fb.innerHTML = ''; act.innerHTML = ''; retry(); refresh(); };
        st.boom = true; refresh();
      }, 1300);
    }

    /* ================= build ================= */
    function reset() {
      ui.stopTalk();
      var keep = st ? st.disasters : 0;
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="flGround"><rect x="0" y="0" width="1600" height="800"/></clipPath>' +
        '<linearGradient id="flSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3f5"/><stop offset="1" stop-color="#e6f4fb"/></linearGradient>' +
        '<path id="flSpareArc" d="M -262,0 A 262,262 0 1,1 262,0 A 262,262 0 1,1 -262,0"/>';
      st = { phase: 'setup', setup: 0, mistakes: 0, disasters: keep, flat: Math.random() < 0.5 ? 'front' : 'rear', hubcap: Math.random() < 0.6,
        chock: null, jackX: null, jackKind: null, jackMirror: 1, jackHome: { x: 20, y: 985 }, h: 0, press: 0,
        nuts: ['tight', 'tight', 'tight', 'tight', 'tight'], wheel: 'flat', spin: 0, wr: { on: -1, th: 135, x: 1430, y: 740 }, acc: 0, warned: {},
        order: [], psi: Math.random() < 0.6 ? MANUAL.psi : Math.round(rnd(30, 40)), view: null, busy: false, jackFirst: false, hazards: false, wheelDx: 0, spareAt: null };
      st.flatX = st.flat === 'front' ? XF : XR; st.pivotX = st.flat === 'front' ? XR : XF;
      st.flatMap = st.flat === 'front' ? 'FL' : 'RL'; st.goodMap = st.flat === 'front' ? 'RR' : 'FR';

      buildCarView(); buildWheelView();
      st.view = null; showView('car');
      fb.innerHTML = ''; act.innerHTML = '';
      setupQ();
    }

    /* ---------- whole car ---------- */
    function buildCarView() {
      carView = mk('g', {}, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: GY, fill: 'url(#flSky)' }, carView);
      mk('path', { d: 'M 0,640 C 200,600 380,630 560,610 C 760,590 900,640 1100,615 C 1300,592 1450,630 1600,612 L 1600,760 L 0,760 Z', fill: '#a9cf8c' }, carView);
      mk('rect', { x: 0, y: 700, width: 1600, height: 62, fill: '#4b4f57' }, carView);
      for (var i = 0; i < 9; i++) mk('rect', { x: 30 + i * 190, y: 728, width: 100, height: 7, fill: '#f1f1f1' }, carView);
      mk('rect', { x: 0, y: 762, width: 1600, height: 6, fill: '#f5d33c' }, carView);
      mk('rect', { x: 0, y: 768, width: 1600, height: 232, fill: '#c9c1b0' }, carView);
      for (var g = 0; g < 70; g++) mk('circle', { cx: rnd(0, 1600), cy: rnd(GY + 8, 995), r: rnd(1.5, 4), fill: g % 2 ? '#a99f8b' : '#ddd6c6' }, carView);
      var lbl = mk('text', { x: 30, y: 60, class: 'plbl' }, carView); lbl.textContent = 'WHOLE CAR';

      rig = mk('g', {}, carView);
      rig.style.transformOrigin = '800px 800px';
      carG = mk('g', {}, rig);
      drawCar();
      jackG = mk('g', { class: 'fl-grab' }, carView);
      pumpG = mk('g', { class: 'fl-grab' }, carView);
      fxC = mk('g', {}, carView);
      draggable(jackG, {
        down: function (p) {
          if (st.phase === 'setup' || st.phase === 'chock' || st.phase === 'order') { say('Not yet. Finish this step first.', ''); return false; }
          if (st.phase !== 'jack' || st.jackX !== null) return false;
          var b0 = st.jackDrag || st.jackHome; st.jg = [p.x - b0.x, p.y - b0.y];
        },
        move: function (p) { st.jackDrag = { x: p.x - st.jg[0], y: p.y - st.jg[1] }; drawJack(); },
        up: function () { var d = st.jackDrag; st.jackDrag = null; if (d) dropJack(d.x, d.y); else drawJack(); },
        tapTo: function (p) { st.jackDrag = null; dropJack(p.x - 137 * JK, p.y > 560 ? GY : p.y); }
      });
      /* pump the handle: drag it down, let it come back up, repeat */
      var py0 = null;
      draggable(pumpG, {
        down: function (p) {
          if (st.phase === 'lower') { say('A floor jack comes down when you open its release valve, slowly. Hold the button below.', ''); return false; }
          if (st.phase !== 'lift') { say('The jack is in place. Follow the step at the top.', ''); return false; }
          py0 = p.y;
        },
        move: function (p) {
          var np = Math.max(0, Math.min(60, st.press + (p.y - py0) * 0.6)); py0 = p.y;
          var d = np - st.press; st.press = np;
          if (d > 0) changeH(d / 60 * 14); else drawJack();
        },
        up: function () { tween(st.press, 0, 250, easeOut, function (v) { st.press = v; drawJack(); }); }
      });
      buildMap();
    }
    function drawCar() {
      carG.innerHTML = '';
      [XF, XR].forEach(function (x) { mk('path', { d: 'M ' + (x - 104) + ',' + (HUBY + 1) + ' A 104,104 0 0 1 ' + (x + 104) + ',' + (HUBY + 1) + ' Z', fill: '#16181d' }, carG); });
      var other = mk('g', {}, carG); drawWheelSide(other, st.flat === 'front' ? XR : XF, HUBY, 'good');
      flatWheelG = mk('g', {}, carG);
      mk('image', { href: 'img/sim/flat-car-body.svg', x: BX, y: BY, width: 1000 * BK, height: 420 * BK }, carG);
      [LP.front, LP.rear].forEach(function (x) { mk('path', { d: 'M ' + (x - 18) + ',' + (LPY + 6) + ' L ' + (x - 12) + ',' + (LPY - 3) + ' L ' + (x - 6) + ',' + (LPY + 6) + ' M ' + (x + 6) + ',' + (LPY + 6) + ' L ' + (x + 12) + ',' + (LPY - 3) + ' L ' + (x + 18) + ',' + (LPY + 6), stroke: '#8a919c', 'stroke-width': 3, fill: 'none' }, carG); });
      hazG = mk('g', { style: st.hazards ? '' : 'display:none' }, carG);
      [[bx(100), by(212)], [bx(895), by(198)], [bx(60), by(240)], [bx(935), by(230)]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 15, fill: '#ffb21c', stroke: '#fff1a8', 'stroke-width': 4 }, hazG); });
      if (st.hazards) hazG.setAttribute('class', 'fl-blink');
      st.dentL = mk('g', {}, carG);
      updateCar();
    }
    function drawWheelSide(g, x, y, kind) {
      g.innerHTML = '';
      var src = { good: 'alloy', flat: 'flat', spare: 'spare', none: 'hub' }[kind], s = 480 * WS, dy = kind === 'flat' ? 14 : 0;
      mk('image', { href: 'img/sim/flat-wheel-' + src + (src === 'flat' ? '.png' : '.svg'), x: x - s / 2, y: y - s / 2 + dy, width: s, height: s }, g);
      if (kind === 'flat' && st.hubcap) {
        var hcx = x, hcy = y + dy, hr = s * 0.31;
        mk('circle', { cx: hcx, cy: hcy, r: hr, fill: '#cfd4da', stroke: '#8a929c', 'stroke-width': 3 }, g);
        mk('circle', { cx: hcx, cy: hcy, r: hr * 0.78, fill: 'none', stroke: '#a7aeb7', 'stroke-width': 2 }, g);
        for (var hi = 0; hi < 8; hi++) { var ha = hi * Math.PI / 4; mk('line', { x1: hcx + Math.cos(ha) * hr * 0.3, y1: hcy + Math.sin(ha) * hr * 0.3, x2: hcx + Math.cos(ha) * hr * 0.74, y2: hcy + Math.sin(ha) * hr * 0.74, stroke: '#9ba3ad', 'stroke-width': 5, 'stroke-linecap': 'round' }, g); }
        mk('circle', { cx: hcx, cy: hcy, r: hr * 0.25, fill: '#e9ecef', stroke: '#8a929c', 'stroke-width': 2 }, g);
      }
    }
    function liftAngle() {
      if (st.jackX === null || !st.h) return 0;
      var dx = Math.abs(st.jackX - st.pivotX) || 1;
      return (st.jackX > st.pivotX ? -1 : 1) * Math.atan2(st.h, dx) * 180 / Math.PI;
    }
    function droop() { return Math.min(st.h * 1.35, 50); }
    function inAir() { return st.h > 40; }
    function updateCar() {
      carG.setAttribute('transform', 'rotate(' + liftAngle() + ' ' + st.pivotX + ' ' + GY + ')');
      drawWheelSide(flatWheelG, st.flatX, HUBY + droop(), st.wheel);
    }

    /* top-view map for the chock */
    function buildMap() {
      var m = mk('g', {}, carView);
      mk('rect', { x: 1228, y: 22, width: 352, height: 330, rx: 18, fill: 'rgba(255,255,255,.93)', stroke: '#3a3f5c', 'stroke-width': 3 }, m);
      var t = mk('text', { x: 1250, y: 56, class: 'fl-map' }, m); t.textContent = 'TOP VIEW';
      mk('rect', { x: 1300, y: 124, width: 222, height: 112, rx: 34, fill: BODY, stroke: '#1b1f2a', 'stroke-width': 4 }, m);
      mk('rect', { x: 1372, y: 138, width: 70, height: 84, rx: 12, fill: '#bfe3f7', stroke: '#1f3550', 'stroke-width': 3 }, m);
      var fr = mk('text', { x: 1262, y: 186, 'text-anchor': 'middle', style: 'font:900 20px system-ui,sans-serif;fill:#3a3f5c' }, m); fr.textContent = '◀';
      var ft = mk('text', { x: 1262, y: 212, 'text-anchor': 'middle', style: 'font:800 19px system-ui,sans-serif;fill:#3a3f5c' }, m); ft.textContent = 'FRONT';
      Object.keys(MAPW).forEach(function (k) {
        var w = MAPW[k], flat = k === st.flatMap;
        mk('rect', { x: w[0] - 30, y: w[1] - 13, width: 60, height: 26, rx: 8, fill: flat ? '#d9262b' : '#1d1d20' }, m);
        if (flat) { var ff = mk('text', { x: w[0], y: w[1] + 44, 'text-anchor': 'middle', style: 'font:900 22px system-ui,sans-serif;fill:#d9262b' }, m); ff.textContent = 'FLAT'; }
      });
      var side = mk('text', { x: 1410, y: 340, 'text-anchor': 'middle', style: 'font:800 22px system-ui,sans-serif;fill:#596087' }, m); side.textContent = '▼ the side you see ▼';
      mapMarks = mk('g', {}, m);
      mapChock = mk('g', { class: 'fl-grab' }, carView);
      st.chockPos = { x: 1272, y: 296 }; drawChock();
      draggable(mapChock, {
        down: function (p) { if (st.phase !== 'chock') { if (st.phase === 'setup') say('Finish the safety questions first.', ''); return false; } st.cg = [p.x - st.chockPos.x, p.y - st.chockPos.y]; },
        move: function (p) { st.chockPos = { x: p.x - st.cg[0], y: p.y - st.cg[1] }; drawChock(); },
        up: function (p) { dropChock(p); },
        tapTo: function (p) { dropChock(p); }
      });
    }
    /* chock sprite 240x160, contact anchor (20,133); s = scale, flip = face the other way */
    function chockShape(g, x, y, s, flip) {
      mk('image', { href: 'img/sim/flat-wheel-chock.svg', width: 240, height: 160, transform: 'translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ') translate(-120,-80)' }, g);
    }
    function drawChock() {
      mapChock.innerHTML = '';
      if (st.chock) return;
      mk('circle', { cx: st.chockPos.x, cy: st.chockPos.y, r: 46, fill: '#fff', 'fill-opacity': 0 }, mapChock);
      chockShape(mapChock, st.chockPos.x, st.chockPos.y, 0.36);
      if (st.phase === 'chock' && !svg.classList.contains('dragging')) { var t = mk('text', { x: st.chockPos.x, y: st.chockPos.y - 30, 'text-anchor': 'middle', style: 'font:900 22px system-ui,sans-serif;fill:#6b5200' }, mapChock); t.textContent = 'CHOCK'; }
      refresh();
    }
    function dropChock(p) {
      var best = null, bd = 75;
      Object.keys(MAPW).forEach(function (k) { var d = Math.hypot(MAPW[k][0] - p.x, MAPW[k][1] - p.y); if (d < bd) { bd = d; best = k; } });
      var home = function () { st.chockPos = { x: 1272, y: 296 }; drawChock(); };
      if (!best) return home();
      if (best === st.goodMap) {
        st.chock = best; drawChock(); F.tone(300, 0.08, 0.2, 'square');
        var w = MAPW[best];
        chockShape(mapMarks, w[0] - 50, w[1], 0.2, false); chockShape(mapMarks, w[0] + 50, w[1], 0.2, true);
        say('<b>✓ Chocked.</b> The wheel diagonal from the flat stays planted on the ground when you lift, so the chock keeps the car from rolling.', 'good');
        return setTimeout(afterChock, 300);
      }
      home();
      var why = best === st.flatMap ? 'That’s the flat wheel. It’s about to go up in the air, so a chock there does nothing.' :
        (best[0] === st.flatMap[0]) ? 'That wheel is on the same end as the flat. When you jack up that end, it gets light and the car can still roll.' :
        'That wheel is on the same side as the flat. The class rule is the wheel diagonally across, the one that stays most firmly on the ground.';
      bad('<b>✗ Not that wheel.</b> ' + why + ' <div class="rightans">Chock the wheel <b>diagonally across</b> from the flat: other side, other end.</div>');
    }
    function afterChock() { if (st.hubcap) go('hubcap'); else askOrder(); }

    /* jack */
    /* floor jack: arm angle that puts the saddle top at the car's lift point raised by h (IK), clamped to the arm's reach */
    function armAngle(h) { var s = Math.max(-1, Math.min(1, (JPY - LPY + h) / (JK * JR))); return Math.asin(s) - JPHI; }
    function saddleSprite(th) { return [JPIV[0] + JSAD[0] * Math.cos(th) - JSAD[1] * Math.sin(th), JPIV[1] + JSAD[0] * Math.sin(th) + JSAD[1] * Math.cos(th)]; }
    function rotPt(px, py, th) { var dx = px - JPIV[0], dy = py - JPIV[1]; return [JPIV[0] + dx * Math.cos(th) - dy * Math.sin(th), JPIV[1] + dx * Math.sin(th) + dy * Math.cos(th)]; }
    /* draws the jack in sprite space inside g; th = arm angle (radians), press = handle angle (degrees) */
    function jackArt(g, th, press, hitAll) {
      mk('image', { href: 'img/sim/flat-jack-base.svg', width: 550, height: 340, style: 'pointer-events:none' }, g);
      var c = Math.cos(th), s = Math.sin(th);
      var arm = [[329, 256], [153, 177], [133, 205], [315, 282]].map(function (q) { return rotPt(q[0], q[1], th).join(','); }).join(' ');
      var sd = saddleSprite(th), post = rotPt(143, 190, th);
      mk('line', { x1: post[0], y1: post[1], x2: sd[0], y2: sd[1] + 12, stroke: '#3f4954', 'stroke-width': 16, 'stroke-linecap': 'round' }, g);
      mk('polygon', { points: arm, fill: '#3f4954', stroke: '#1a222b', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      mk('rect', { x: sd[0] - 37, y: sd[1], width: 74, height: 18, rx: 3, fill: '#c7ced6', stroke: '#48525e', 'stroke-width': 3 }, g);
      mk('circle', { cx: 329, cy: 256, r: 12, fill: '#c7ced6', stroke: '#45515c', 'stroke-width': 3 }, g);
      mk('image', { href: 'img/sim/flat-jack-handle.svg', width: 550, height: 340, style: 'pointer-events:none', transform: 'rotate(' + press + ' ' + JHP[0] + ' ' + JHP[1] + ')' }, g);
      if (hitAll) mk('rect', { x: 30, y: 140, width: 500, height: 200, fill: '#fff', 'fill-opacity': 0 }, g);
      c = s = null;
    }
    function drawJack() { drawJack0(); refresh(); }
    function drawJack0() {
      if (!jackG) return;
      jackG.innerHTML = ''; pumpG.innerHTML = '';
      if (st.jackGone) return;
      if (st.jackX === null) {
        var p = st.jackDrag || st.jackHome; /* p = left end of the base on the ground */
        var g0 = mk('g', { transform: 'translate(' + p.x + ',' + (p.y - JGROUND * JK) + ') scale(' + JK + ')' }, jackG);
        jackArt(g0, 0, 0, true);
        if (!st.jackDrag && st.phase === 'jack') { var t = mk('text', { x: p.x + 170, y: p.y - 150, 'text-anchor': 'middle', class: 'fl-small' }, jackG); t.textContent = 'FLOOR JACK'; }
        return;
      }
      var th = armAngle(st.h), m = st.jackMirror, sd = saddleSprite(th);
      var baseX = st.jackX - m * JK * sd[0]; /* the base rolls so the saddle stays under the lift point */
      var tf = (st.jackTilt ? 'rotate(' + st.jackTilt + ' ' + st.jackX + ' ' + GY + ') ' : '') + 'translate(' + baseX + ',' + (GY - JGROUND * JK) + ') scale(' + (m * JK) + ',' + JK + ')';
      var g = mk('g', { transform: tf }, jackG);
      jackArt(g, th, st.press, false);
      if (st.jackTilt) return;
      var hg = mk('g', { transform: tf }, pumpG);
      mk('line', { x1: JHP[0], y1: JHP[1], x2: 513, y2: 45, stroke: '#fff', 'stroke-opacity': 0, 'stroke-width': 110, transform: 'rotate(' + st.press + ' ' + JHP[0] + ' ' + JHP[1] + ')' }, hg);
      if (st.phase === 'lift' && st.h < 4 && st.press < 1) { var a = mk('text', { x: 560, y: 70, 'text-anchor': 'middle', style: 'font:900 60px system-ui,sans-serif;fill:#ffd23c;stroke:#0b0c1c;stroke-width:10px;paint-order:stroke', transform: (m < 0 ? 'translate(1120,0) scale(-1,1)' : '') }, hg); a.textContent = '⬇ pump'; }
    }
    function dropJack(x, y) {
      var px = x + 137 * JK; /* where the saddle would be */
      if (y < 700 || y > GY + 150 || px < 230 || px > 1370) { drawJack(); return; }
      var good = LP[st.flat], other = LP[st.flat === 'front' ? 'rear' : 'front'];
      if (Math.abs(px - good) <= 45) { placeJack(good, 'good'); return say('<b>✓ Lift point.</b> That’s the strong pinch weld seam (see the little notches?), closest to the flat wheel. Now pump it up.', 'good'); }
      if (Math.abs(px - other) <= 45) { drawJack(); return bad('<b>✗ Right kind of spot, wrong end.</b> That lift point is by the other wheel. It would lift the good tire, not the flat. <div class="rightans">Use the lift point closest to the <b>flat</b> tire.</div>'); }
      if (Math.abs(px - XR) < 100 || Math.abs(px - XF) < 100) { drawJack(); return bad('<b>✗ Not under the wheel.</b> The tire and fender are in the way, and the suspension parts there aren’t lift points. <div class="rightans">Use the lift point on the pinch weld (the seam under the doors), just behind the front wheel or in front of the rear wheel. Look for small notches or arrows.</div>'); }
      placeJack(px, (px < XF - 100 || px > XR + 100) ? 'bumper' : 'floor');
      say('The jack is under the car. Pump it up.', '');
    }
    function placeJack(x, kind) {
      st.jackX = x; st.jackKind = kind; st.h = 0; st.press = 0; st.jackDrag = null; st.jackMirror = x > 800 ? -1 : 1;
      F.tone(200, 0.1, 0.2, 'square');
      go('lift');
    }
    function changeH(dh) {
      if (st.busy) return;
      if (st.phase !== 'lift' && st.phase !== 'lower') return;
      var nh = Math.max(0, Math.min(HMAX, st.h + dh));
      if (st.phase === 'lift' && nh >= HMAX && st.h < HMAX) say('That’s as high as this jack goes. Higher is less stable anyway.', '');
      st.h = nh;
      if (Math.abs(dh) > 0.05 && Math.random() < 0.25) F.noise(0.05, 0.12, st.phase === 'lift' ? 2500 : 6000);
      updateCar(); drawJack(); renderWheel();
      if (st.phase === 'lift' && st.jackKind !== 'good' && st.h >= 22) return slip();
      if (st.phase === 'lift' && st.h >= HLIFT && !st.liftedOnce) { st.liftedOnce = true; stopHold(); return liftDone(); }
      if (st.phase === 'lower' && st.h <= 0) { stopHold(); return lowered(); }
    }
    function crankButtons() {
      var up = st.phase === 'lift';
      act.innerHTML = '<button class="btn primary fl-hold" id="flhold">' + (up ? '⬇ Hold to pump the handle' : '⟲ Hold to open the release valve (slowly)') + '</button>';
      var b = box.querySelector('#flhold');
      b.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); startHold(up ? 1 : -1); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { b.addEventListener(e, stopHold); });
      b.addEventListener('keydown', function (ev) { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); startHold(up ? 1 : -1); } });
      b.addEventListener('keyup', stopHold);
    }
    function startHold(dir) {
      if (st.holding || st.busy) return; st.holding = true;
      var b = box.querySelector('#flhold'); if (b) b.classList.add('on');
      var last = performance.now(), t0 = last;
      (function tick(now) {
        if (!st.holding) { st.press = 0; drawJack(); return; }
        var dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
        if (dir > 0) st.press = RM ? 0 : 30 - 30 * Math.cos((now - t0) / 1000 * Math.PI * 2 * 1.4);
        changeH(dir * 18 * dt); requestAnimationFrame(tick);
      })(last);
    }
    function stopHold() { st.holding = false; var b = box.querySelector('#flhold'); if (b) b.classList.remove('on'); }
    function liftDone() {
      say('<b>✓ The flat tire is off the ground.</b> Stop there: only as high as you need.', 'good');
      setTimeout(function () {
        if (st.nuts.every(function (n) { return n === 'loose'; })) go('removeNuts');
        else { go('loosen'); say('The car is up. Now loosen the lug nuts.', ''); }
      }, 700);
    }
    function lowered() {
      st.h = 0; updateCar(); F.tone(160, 0.12, 0.2, 'square');
      st.jackGone = true; drawJack();
      say('<b>✓ The spare is on the ground.</b> The jack comes out. Now the final tightening, with the tire on the ground so the wheel can’t spin.', 'good');
      setTimeout(function () { st.order = []; homeWrench(); go('torque'); }, 700);
    }
    function slip() {
      st.busy = true; st.disasters++; st.mistakes++; showStats(); stopHold();
      var kind = st.jackKind, h0 = st.h;
      F.noise(0.6, 0.8, 700);
      var dy = LPY + 4; mk('path', { d: 'M ' + (st.jackX - 40) + ',' + dy + ' L ' + (st.jackX - 20) + ',' + (dy - 28) + ' L ' + (st.jackX - 4) + ',' + (dy - 6) + ' L ' + (st.jackX + 12) + ',' + (dy - 36) + ' L ' + (st.jackX + 28) + ',' + (dy - 10) + ' L ' + (st.jackX + 44) + ',' + dy + ' Z', fill: '#111', opacity: 0.85 }, st.dentL);
      if (kind === 'bumper') { for (var i = 0; i < 4; i++) mk('line', { x1: st.jackX, y1: LPY, x2: st.jackX + rnd(-50, 50), y2: LPY - rnd(20, 60), stroke: '#111', 'stroke-width': 3 }, st.dentL); }
      tween(0, 64, 380, easeIn, function (v) { st.jackTilt = st.jackX > 800 ? -v : v; drawJack(); });
      tween(h0, 0, 380, easeIn, function (v) { st.h = v; updateCar(); }, function () {
        F.tone(50, 0.5, 0.5, 'sine'); F.noise(0.4, 0.6, 400); shake();
        rig.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (st.jackX > 800 ? 18 : -18) + 'px)' }], { duration: 200, fill: 'forwards' });
        F.sparks(fxC, st.jackX, GY - 10, 10);
        word(fxC, st.jackX, 470, 'CRUNCH!');
        var html = kind === 'bumper' ?
          '<b>💥 The bumper cracked and the car fell!</b> A bumper is a plastic cover. It can’t hold the car’s weight, so it bent, the jack slipped out, and the car came down. <div class="rightans">Only jack at a <b>lift point</b>: the strong pinch weld seam under the doors, just behind the front wheel or in front of the rear wheel, closest to the flat. Look for the small notches or arrows. Your owner’s manual shows them.</div>' :
          '<b>💥 The jack punched into the floor and the car fell!</b> The middle of the underside is thin sheet metal, not made to hold the car’s weight. It bent, the jack slipped, and the car came down. <div class="rightans">Only jack at a <b>lift point</b>: the strong pinch weld seam under the doors, just behind the front wheel or in front of the rear wheel, closest to the flat. Look for the small notches or arrows. Your owner’s manual shows them.</div>';
        disaster(html, function () {
          rig.getAnimations().forEach(function (a) { a.cancel(); });
          st.dentL.innerHTML = ''; st.jackTilt = 0; st.jackX = null; st.jackKind = null; st.h = 0; st.press = 0; updateCar(); go('jack');
        });
      });
    }

    /* crawl under: the tempting bad idea */
    function crawlButton() {
      var show = ['removeNuts', 'removeFlat', 'mountSpare', 'handTighten', 'snug'].indexOf(st.phase) >= 0;
      act.innerHTML = show ? '<button class="btn" id="flcrawl">🔦 Crawl under the car to look for damage</button>' : '';
      if (show) box.querySelector('#flcrawl').onclick = crawl;
    }
    function crawl() {
      if (st.busy) return;
      st.busy = true; st.disasters++; st.mistakes++; showStats();
      showView('car');
      var h0 = st.h;
      setTimeout(function () {
        F.noise(0.3, 0.5, 900);
        st.jackTilt = 0;
        tween(0, 70, 300, easeIn, function (v) { st.jackTilt = st.jackX > 800 ? -v : v; drawJack(); });
        tween(h0, 0, 320, easeIn, function (v) { st.h = v; updateCar(); }, function () {
          F.tone(45, 0.6, 0.6, 'sine'); F.noise(0.6, 0.7, 500); shake();
          F.sparks(fxC, st.flatX, GY - 6, 16);
          word(fxC, 800, 420, 'CRASH!');
          disaster('<img src="img/sim/flat-jack-stand.svg" alt="A jack stand" style="height:90px;float:right;margin:0 0 6px 12px"><b>💥 The car fell off the jack!</b> A jack is only for lifting. It can slip, tip, or sink at any moment. If you had been under there, the car would have landed on you. <div class="rightans">Never put any part of your body under a car held up only by a jack. To change a tire, you never need to go under the car. In a shop, work under a car only with <b>jack stands</b> (like the one in the picture) at the proper support points, on solid, level ground.</div>', function () {
            st.jackTilt = 0; st.h = h0; st.press = 0; updateCar(); drawJack(); go(st.phase);
          });
        });
      }, 350);
    }

    /* ---------- wheel close-up ---------- */
    function buildWheelView() {
      wheelView = mk('g', { style: 'display:none' }, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: GY, fill: BODY }, wheelView);
      mk('rect', { x: 0, y: 0, width: 1600, height: GY, fill: '#000', opacity: 0.18 }, wheelView);
      mk('circle', { cx: CX, cy: HUB0 + 40, r: 400, fill: '#121419' }, wheelView);
      mk('rect', { x: 0, y: GY, width: 1600, height: 200, fill: '#c9c1b0' }, wheelView);
      for (var g = 0; g < 50; g++) mk('circle', { cx: rnd(0, 1600), cy: rnd(GY + 8, 995), r: rnd(1.5, 4), fill: g % 2 ? '#a99f8b' : '#ddd6c6' }, wheelView);
      var lbl = mk('text', { x: 30, y: 60, class: 'plbl' }, wheelView); lbl.textContent = 'WHEEL CLOSE-UP';
      statTxt = mk('text', { x: 30, y: 104, class: 'fl-stat' }, wheelView);
      pileG = mk('g', {}, wheelView);
      wheelClip = mk('g', { 'clip-path': 'url(#flGround)' }, wheelView);
      hubL = mk('g', {}, wheelClip);
      wheelG = mk('g', {}, wheelClip);
      spareG = mk('g', { class: 'fl-grab' }, wheelView);
      gaugeG = mk('g', { class: 'fl-grab', style: 'display:none' }, wheelView);
      mk('image', { href: 'img/tools/tool-gauge.png', width: 180, height: 199 }, gaugeG);
      readG = mk('g', {}, wheelView);
      wrenchG = mk('g', { class: 'fl-grab' }, wheelView);
      fxW = mk('g', {}, wheelView);

      /* flat: drag it off */
      draggable(wheelG, {
        down: function (p) { if (st.phase !== 'removeFlat') return false; st.wx0 = p.x; },
        move: function (p) { st.wheelDx = p.x - st.wx0; renderWheel(); },
        tapTo: function (p) { if (st.phase !== 'removeFlat') return; st.wheelDx = p.x - CX; flatUp(); },
        up: function () { flatUp(); }
      });
      function flatUp() {
          if (Math.abs(st.wheelDx) > 200) {
            var from = st.wheelDx, to = from < 0 ? -1100 : 1100;
            tween(from, to, 400, easeIn, function (v) { st.wheelDx = v; renderWheel(); }, function () {
              st.wheel = 'none'; st.wheelDx = 0; updateCar(); renderWheel();
              say('<b>✓ Flat is off.</b> Lay it flat so it can’t roll away. Now put the spare on.', 'good'); go('mountSpare');
            });
          } else { st.wheelDx = 0; renderWheel(); }
      }
      /* spare: drag it on */
      draggable(spareG, {
        down: function (p) { if (st.phase !== 'mountSpare') { if (st.wheel === 'flat') say('The spare goes on after the flat comes off.', ''); return false; } st.sg = p; },
        move: function (p) { st.spareAt = { x: p.x, y: p.y }; drawSpareHome(); },
        tapTo: function (p) { if (st.phase === 'mountSpare') this.up(p); },
        up: function (p) {
          var hy = hubY();
          if (Math.hypot(p.x - CX, p.y - hy) < 170) {
            st.spareAt = null; st.wheel = 'spare'; drawSpareHome(); updateCar(); renderWheel(); F.tone(260, 0.1, 0.2, 'square');
            say('<b>✓ Spare is on.</b> The holes slid over the wheel studs. Now start each nut by hand.', 'good'); go('handTighten');
          } else { st.spareAt = null; drawSpareHome(); }
        }
      });
      /* lug wrench */
      var wPrev = null, wGrab = null;
      draggable(wrenchG, {
        down: function (p) {
          if (st.phase !== 'loosen') { if (st.phase === 'hubcap') say('Take the hubcap off first: tap it.', ''); else if (st.phase === 'removeNuts') say('They’re already loose. Just tap each nut to spin it off.', ''); else if (st.phase === 'snug' || st.phase === 'torque') say('Tap the nuts in a star pattern.', ''); return false; }
          if (st.wr.on < 0) { wGrab = [p.x - st.wr.x, p.y - st.wr.y]; wPrev = null; }
          else { wGrab = null; wPrev = ang(nutPos(st.wr.on), p); }
        },
        move: function (p) {
          if (wGrab) { st.wr.x = p.x - wGrab[0]; st.wr.y = p.y - wGrab[1]; drawWrench(); return; }
          if (st.wr.on < 0 || wPrev === null) return;
          var a = ang(nutPos(st.wr.on), p), d = dAng(wPrev, a); wPrev = a; turnWrench(d);
        },
        up: function () {
          if (wGrab) { wGrab = null; var n = nearestNut(st.wr.x, st.wr.y, 90); if (n >= 0) snapWrench(n); else homeWrench(); }
        }
      });
      /* tire gauge */
      draggable(gaugeG, {
        down: function (p) { if (st.phase !== 'gauge') return false; st.gg = [p.x - st.gpos.x, p.y - st.gpos.y]; },
        move: function (p) { st.gpos = { x: p.x - st.gg[0], y: p.y - st.gg[1] }; placeGauge(); },
        tapTo: function (p) { if (st.phase !== 'gauge') return; st.gpos = { x: p.x - 135, y: p.y - 184 }; this.up(); },
        up: function () {
          var v = valvePos(), cx = st.gpos.x + 135, cy = st.gpos.y + 184;
          if (Math.hypot(cx - v.x, cy - v.y) < 80) {
            st.gpos = { x: v.x - 135, y: v.y - 184 }; placeGauge(); F.noise(0.25, 0.25, 4000);
            showReading();
          } else { st.gpos = { x: 320, y: 800 }; placeGauge(); }
        }
      });
      st.gpos = { x: 320, y: 800 }; placeGauge();
      /* turn buttons for the lug wrench (tap = a small turn, hold = keep turning) */
      turnG = mk('g', { style: 'display:none' }, wheelView);
      var tl = mk('text', { x: 1395, y: 150, 'text-anchor': 'middle', class: 'fl-stat' }, turnG); tl.textContent = 'or turn here';
      [[-1, '↺', 'Turn the wrench counterclockwise'], [1, '↻', 'Turn the wrench clockwise']].forEach(function (b) {
        var g = mk('g', { class: 'fl-rb', transform: 'translate(' + (1395 + b[0] * 72) + ',235)', tabindex: '0', role: 'button', 'aria-label': b[2] }, turnG);
        mk('circle', { r: 58 }, g); var tt = mk('text', { y: 21, 'text-anchor': 'middle', class: 'fl-rbt' }, g); tt.textContent = b[1];
        var tm = null;
        function stop() { if (tm) { clearInterval(tm); tm = null; } }
        function step() { if (st.busy || st.phase !== 'loosen' || st.wr.on < 0 || !svg.isConnected) return stop(); turnWrench(b[0] * 10); }
        function start(ev) { if (ev) { ev.preventDefault(); ev.stopPropagation(); } if (tm || st.busy) return; F.audio(); step(); tm = setInterval(step, 45); }
        g.addEventListener('pointerdown', start);
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (e) { g.addEventListener(e, stop); });
        g.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') start(e); });
        g.addEventListener('keyup', stop); g.addEventListener('blur', stop);
      });
      drawSpareHome(); drawPile(); renderWheel();
    }
    var VALVE_R = 165 * WK;
    function hubY() { return HUB0 - Math.max(0, st.h * 1.35 - 50) * 2; }
    function nutAng(i) { return (-90 + 72 * i + st.spin) * Math.PI / 180; }
    function nutPos(i) { return { x: CX + st.wheelDx + Math.cos(nutAng(i)) * NUT_R, y: hubY() + Math.sin(nutAng(i)) * NUT_R }; }
    function nearestNut(x, y, r) { var b = -1, bd = r; for (var i = 0; i < 5; i++) { var q = nutPos(i), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = i; } } return b; }
    function valvePos() { var a = 40 * Math.PI / 180; return { x: CX + Math.cos(a) * VALVE_R, y: hubY() + Math.sin(a) * VALVE_R }; }
    function hexPts(r) { var s = []; for (var k = 0; k < 6; k++) { var a = (k * 60 + 30) * Math.PI / 180; s.push((Math.cos(a) * r).toFixed(1) + ',' + (Math.sin(a) * r).toFixed(1)); } return s.join(' '); }
    function renderWheel() {
      if (!wheelG) return;
      var hy = hubY(), S = 480 * WK;
      statTxt.textContent = st.wheel === 'none' ? 'No wheel on' : inAir() ? 'Tire is IN THE AIR' : 'Tire is ON THE GROUND';
      statTxt.setAttribute('fill', inAir() ? '#ffd23c' : '#9ff0c6'); statTxt.style.fill = inAir() ? '#ffd23c' : '#9ff0c6';
      /* hub sprite: rotor, caliper and the 5 wheel studs (seen when the wheel is off) */
      hubL.innerHTML = '';
      mk('image', { href: 'img/sim/flat-wheel-hub.svg', x: CX - S / 2, y: hy - S / 2, width: S, height: S }, hubL);
      wheelG.innerHTML = ''; st.nutEls = []; st.hcEl = null;
      if (st.wheel === 'none') return drawWrench();
      var g = mk('g', { transform: 'translate(' + (CX + st.wheelDx) + ',' + hy + ') rotate(' + st.spin + ')' }, wheelG);
      if (st.wheel === 'flat') {
        var onGround = !inAir();
        /* the alloy sprite keeps the lug anchors; the sagging bottom of the flat is drawn behind it */
        mk('ellipse', { cx: 0, cy: onGround ? 268 : 250, rx: onGround ? 318 : 290, ry: onGround ? 50 : 60, fill: '#1b1f26' }, g);
        mk('image', { href: 'img/sim/flat-wheel-alloy.svg', x: -S / 2, y: -S / 2, width: S, height: S }, g);
        if (onGround) mk('path', { d: 'M -230,250 C -160,282 -60,292 0,294 C 60,292 160,282 230,250', fill: 'none', stroke: '#3a404a', 'stroke-width': 5 }, g);
      } else {
        mk('image', { href: 'img/sim/flat-wheel-spare.svg', x: -S / 2, y: -S / 2, width: S, height: S }, g);
        var tx = mk('text', { style: 'font:800 21px system-ui,sans-serif;fill:#e8e8e8;letter-spacing:3px' }, g);
        var tp = document.createElementNS('http:' + '/' + '/www.w3.org/2000/svg', 'textPath'); tp.setAttribute('href', '#flSpareArc'); tp.textContent = 'T125/70D16  ·  TEMPORARY USE ONLY  ·  T125/70D16  ·  TEMPORARY USE ONLY'; tx.appendChild(tp);
        mk('rect', { x: -8, y: -14, width: 16, height: 34, rx: 4, fill: '#111', stroke: '#555', 'stroke-width': 2, transform: 'translate(' + (Math.cos(40 * Math.PI / 180) * VALVE_R) + ',' + (Math.sin(40 * Math.PI / 180) * VALVE_R) + ') rotate(130)' }, g);
      }
      for (var i = 0; i < 5; i++) drawNut(g, i);
      if (st.hubcap && st.wheel === 'flat') {
        var hc = mk('g', { class: 'fl-tap' }, g); st.hcEl = hc;
        mk('circle', { r: 212, fill: '#d7dbe0', stroke: '#9aa1ab', 'stroke-width': 6 }, hc);
        for (var v = 0; v < 10; v++) mk('rect', { x: 100, y: -10, width: 90, height: 20, rx: 10, fill: '#a3a9b1', transform: 'rotate(' + (v * 36) + ')' }, hc);
        mk('circle', { r: 70, fill: '#c3c8cf', stroke: '#9aa1ab', 'stroke-width': 4 }, hc);
        tap(hc, function () { if (st.phase === 'hubcap') popHubcap(); else say('Not yet. Follow the step at the top.', ''); });
      }
      drawWrench();
    }
    /* lug nut sprite (120x120, center 60,60) on each lug anchor; rings show its state */
    function drawNut(g, i) {
      var s = st.nuts[i], a = (-90 + 72 * i) * Math.PI / 180, x = Math.cos(a) * NUT_R, y = Math.sin(a) * NUT_R;
      var ng = mk('g', { class: 'fl-tap', transform: 'translate(' + x + ',' + y + ')' }, g); st.nutEls[i] = ng;
      mk('circle', { r: 38, fill: '#fff', 'fill-opacity': 0 }, ng);
      if (s === 'off') {
        if (st.phase === 'handTighten') mk('circle', { r: 30, fill: 'none', stroke: '#ffd23c', 'stroke-width': 5, 'stroke-dasharray': '8 7' }, ng);
      } else {
        var ring = { loose: '#ff9b3c', snug: '#ffd23c', torqued: '#3ecf8e' }[s];
        if (ring) mk('circle', { r: 36, fill: 'none', stroke: ring, 'stroke-width': 6 }, ng);
        mk('image', { href: 'img/sim/flat-lug-nut.svg', x: -30, y: -30, width: 60, height: 60, transform: 'rotate(' + (-st.spin) + ')' }, ng);
        var pass = (st.phase === 'snug' && s === 'snug') || (st.phase === 'torque' && s === 'torqued');
        if (pass) { var t = mk('text', { x: 0, y: -40, 'text-anchor': 'middle', style: 'font:900 26px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke' }, ng); t.textContent = st.order.indexOf(i) + 1; }
      }
      tap(ng, function () { onNut(i); });
    }
    function drawPile() {
      pileG.innerHTML = '';
      mk('ellipse', { cx: 170, cy: 905, rx: 120, ry: 40, fill: st.hubcapOff ? '#d7dbe0' : '#8c826e', stroke: st.hubcapOff ? '#9aa1ab' : '#6f6656', 'stroke-width': 5 }, pileG);
      var n = st.nuts.filter(function (x) { return x === 'off'; }).length;
      for (var i = 0; i < n; i++) mk('image', { href: 'img/sim/flat-lug-nut.svg', x: 96 + i * 30, y: 880 + (i % 2) * 10, width: 36, height: 36 }, pileG);
      var t = mk('text', { x: 170, y: 975, 'text-anchor': 'middle', class: 'fl-small' }, pileG); t.textContent = st.hubcapOff ? 'nuts go in the hubcap' : 'nut tray';
    }
    function drawSpareHome() {
      spareG.innerHTML = '';
      if (st.wheel === 'spare') return;
      var p = st.spareAt || { x: 1400, y: 560 }, sc = st.spareAt ? 0.75 : 0.42, S = 480 * WK;
      var g = mk('g', { transform: 'translate(' + p.x + ',' + p.y + ') scale(' + sc + ')' }, spareG);
      mk('image', { href: 'img/sim/flat-wheel-spare.svg', x: -S / 2, y: -S / 2, width: S, height: S }, g);
      if (!st.spareAt) { var t = mk('text', { x: 0, y: 400, 'text-anchor': 'middle', style: 'font:900 60px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:12px;paint-order:stroke' }, g); t.textContent = 'SPARE'; }
    }
    /* cross lug wrench sprite 440x440: socket-tip (67,40), center (220,220); th = direction from the socket toward the wrench center */
    var WR_S = 0.9, WR_A = Math.atan2(180, 153) * 180 / Math.PI, WR_LEN = Math.hypot(153, 180) * 0.9;
    function drawWrench() { drawWrench0(); refresh(); }
    function drawWrench0() {
      wrenchG.innerHTML = '';
      if (turnG) turnG.style.display = st.phase === 'loosen' && st.wr.on >= 0 ? '' : 'none';
      if (['done', 'gauge', 'gaugeQ', 'speed'].indexOf(st.phase) >= 0) return;
      var x, y, th = st.wr.th, a = th * Math.PI / 180;
      if (st.wr.on >= 0) { var q = nutPos(st.wr.on); x = q.x; y = q.y; } else { x = st.wr.x; y = st.wr.y; }
      if (st.phase === 'torque') {
        /* torque wrench sprite 650x140, drive (68,70) */
        if (st.wr.on < 0) { x = 1060; y = 930; th = 0; a = 0; }
        mk('image', { href: 'img/sim/flat-torque-wrench.svg', width: 650, height: 140, style: 'pointer-events:none', transform: 'translate(' + x + ',' + y + ') rotate(' + th + ') scale(0.6) translate(-68,-70)' }, wrenchG);
        return;
      }
      mk('line', { x1: x, y1: y, x2: x + Math.cos(a) * WR_LEN * 2, y2: y + Math.sin(a) * WR_LEN * 2, stroke: '#fff', 'stroke-opacity': 0, 'stroke-width': 80, 'stroke-linecap': 'round' }, wrenchG);
      mk('image', { href: 'img/sim/flat-lug-wrench.svg', width: 440, height: 440, style: 'pointer-events:none', transform: 'translate(' + x + ',' + y + ') rotate(' + (th - WR_A) + ') scale(' + WR_S + ') translate(-67,-40)' }, wrenchG);
      if (st.phase === 'loosen' && st.wr.on >= 0 && st.acc === 0) {
        var t = mk('text', { x: x + Math.cos(a) * WR_LEN, y: y + Math.sin(a) * WR_LEN - 50, 'text-anchor': 'middle', class: 'fl-stat' }, wrenchG); t.textContent = '⟲ turn';
      }
    }
    function homeWrench() { st.wr = { on: -1, th: 135, x: 1430, y: 740 }; st.acc = 0; drawWrench(); }
    function outAng(i) { return -90 + 72 * i + st.spin; }
    function snapWrench(i) { st.wr.on = i; st.wr.th = outAng(i); st.acc = 0; F.tone(700, 0.04, 0.1, 'square'); drawWrench(); }
    function placeGauge() { gaugeG.setAttribute('transform', 'translate(' + st.gpos.x + ',' + st.gpos.y + ')'); }

    function popHubcap() {
      st.busy = true; F.tone(900, 0.05, 0.2, 'square'); setTimeout(function () { F.tone(500, 0.06, 0.15, 'square'); }, 60);
      var ghost = mk('g', {}, fxW), hy = hubY();
      mk('circle', { cx: CX, cy: hy, r: 205, fill: '#d7dbe0', stroke: '#9aa1ab', 'stroke-width': 6 }, ghost);
      st.hubcap = false; renderWheel();
      ghost.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(-294px,807px) scale(.58,.2)' }], { duration: 650, easing: 'cubic-bezier(.3,0,.6,1)', fill: 'forwards' });
      setTimeout(function () { ghost.remove(); st.hubcapOff = true; drawPile(); st.busy = false; say('<b>✓ Hubcap off.</b> (In real life, pry it off with the flat end of the lug wrench.) Flip it over: it makes a handy dish for the lug nuts.', 'good'); askOrder(); }, 700);
    }
    function askOrder() {
      go('order');
      var opts = shuffle([['loosen', 'Loosen the lug nuts first, with the tire on the ground'], ['jack', 'Jack up the car first']]);
      act.innerHTML = '<div class="fl-q">The jack and the lug wrench are ready. Which comes first?</div><div class="fl-qbtns">' + opts.map(function (o) { return '<button class="btn" data-k="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      act.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () {
          if (b.getAttribute('data-k') === 'loosen') { say('<b>✓ Right.</b> With the tire on the ground, the car’s weight holds the wheel still while you push on the wrench.', 'good'); go('loosen'); }
          else { st.jackFirst = true; say('OK, jack it up first. Let’s see what happens…', ''); go('jack'); }
        };
      });
      refresh();
    }

    /* ---------- nuts ---------- */
    function onNut(i) {
      var s = st.nuts[i];
      if (st.phase === 'hubcap') return say('Take the hubcap off first: tap it.', '');
      if (st.phase === 'loosen') { if (s === 'loose') return say('That one is already loose. Pick another.', ''); return snapWrench(i); }
      if (st.phase === 'removeNuts') { if (s === 'loose') return spinOff(i); return; }
      if (st.phase === 'handTighten') { if (s === 'off') return handOn(i); return say('That nut is already on.', ''); }
      if (st.phase === 'snug' || st.phase === 'torque') return starTap(i);
    }
    function turnWrench(d) {
      if (st.busy || st.wr.on < 0) return;
      var i = st.wr.on; st.wr.th += d; st.acc += d;
      if (inAir()) {
        st.spin += d; renderWheel();
        if (Math.random() < 0.3) F.noise(0.04, 0.06, 1200);
        if (Math.abs(st.acc) > 110) return spinTrap();
        return;
      }
      if (st.acc > 45) {
        st.acc = 0;
        if (!st.warned[i]) { st.warned[i] = true; bad('<b>✗ That way tightens it.</b> Clockwise tightens. <div class="rightans">Lefty loosey, righty tighty: turn the wrench <b>counterclockwise</b> (to the left) to loosen.</div>'); }
        else say('Other way: counterclockwise loosens.', 'bad');
      }
      if (st.acc < -100) {
        st.nuts[i] = 'loose'; homeWrench();
        F.noise(0.12, 0.6, 2500); F.tone(120, 0.15, 0.3, 'square');
        renderWheel();
        var n = st.nuts.filter(function (x) { return x === 'loose'; }).length;
        if (n < 5) return say('<b>✓ Cracked loose!</b> ' + n + ' of 5. Just loose, not off. Tap the next nut.', 'good');
        say('<b>✓ All 5 lug nuts are loose.</b> They’re still on, so the wheel stays put. ' + (st.jackX !== null ? 'Now pump the car back up.' : 'Now place the jack.'), 'good');
        setTimeout(function () { go(st.jackX !== null ? 'lift' : 'jack'); }, 600);
        return;
      }
      drawWrench();
    }
    function spinTrap() {
      st.busy = true; st.mistakes++; showStats();
      var s0 = st.spin;
      tween(0, 1, 900, easeOut, function (v) { st.spin = s0 - 240 * v * Math.sign(st.acc || -1) * -1; renderWheel(); });
      word(fxW, CX, 150, 'SPIN!');
      disaster('<b>✗ The wheel just spins!</b> With the tire in the air, nothing holds the wheel still, so turning the wrench only turns the whole wheel. <div class="rightans">Loosen the lug nuts while the tire is still <b>on the ground</b>, so the car’s weight holds the wheel. Break them loose (about half a turn), <b>then</b> jack it up. Let’s lower the car and do that.</div>', function () {
        st.spin = 0; st.acc = 0; homeWrench();
        tween(st.h, 0, 600, easeOut, function (v) { st.h = v; updateCar(); renderWheel(); }, function () { st.h = 0; go('loosen'); say('The tire is back on the ground. Now loosen the nuts.', ''); });
      });
    }
    function spinOff(i) {
      st.busy = true; F.noise(0.4, 0.15, 3000);
      var q = nutPos(i), ghost = mk('image', { href: 'img/sim/flat-lug-nut.svg', x: -30, y: -30, width: 60, height: 60, transform: 'translate(' + q.x + ',' + q.y + ')' }, fxW);
      st.nuts[i] = 'off'; renderWheel();
      var n = st.nuts.filter(function (x) { return x === 'off'; }).length;
      ghost.animate([{ transform: 'translate(' + q.x + 'px,' + q.y + 'px) rotate(0deg)' }, { transform: 'translate(' + q.x + 'px,' + (q.y - 20) + 'px) rotate(-720deg)', offset: 0.5 }, { transform: 'translate(' + (114 + (n - 1) * 30) + 'px,' + (898 + ((n - 1) % 2) * 10) + 'px) rotate(-900deg) scale(.6)' }], { duration: 700, fill: 'forwards' });
      setTimeout(function () {
        ghost.remove(); drawPile(); st.busy = false;
        if (n < 5) say('<b>✓ Off.</b> ' + n + ' of 5. Keep them together so none roll away.', 'good');
        else { say('<b>✓ All the nuts are off.</b> Now pull the flat straight off the studs.', 'good'); go('removeFlat'); }
      }, 720);
    }
    function handOn(i) {
      st.nuts[i] = 'hand'; F.noise(0.25, 0.12, 3500); renderWheel(); drawPileAfterTake();
      var n = st.nuts.filter(function (x) { return x === 'hand'; }).length;
      if (n < 5) return say('<b>✓ Started by hand.</b> ' + n + ' of 5. Starting by hand keeps the threads from crossing.', 'good');
      say('<b>✓ All 5 nuts are started by hand.</b> Now snug them with the lug wrench, in a star pattern.', 'good');
      setTimeout(function () { st.order = []; homeWrench(); go('snug'); }, 600);
    }
    function drawPileAfterTake() {
      var left = st.nuts.filter(function (x) { return x === 'off'; }).length;
      pileG.innerHTML = '';
      mk('ellipse', { cx: 170, cy: 905, rx: 120, ry: 40, fill: st.hubcapOff ? '#d7dbe0' : '#8c826e', stroke: st.hubcapOff ? '#9aa1ab' : '#6f6656', 'stroke-width': 5 }, pileG);
      for (var k = 0; k < left; k++) mk('image', { href: 'img/sim/flat-lug-nut.svg', x: 96 + k * 30, y: 880 + (k % 2) * 10, width: 36, height: 36 }, pileG);
    }
    /* two star passes: 'snug' (lug wrench, wheel in the air) and 'torque' (torque wrench, wheel on the ground).
       Lug anchors are numbered clockwise from the top (index 0-4), so 1-3-5-2-4 = steps of 2; any start and either direction is fine. */
    function starTap(i) {
      var pass = st.phase, doneState = pass === 'snug' ? 'snug' : 'torqued';
      if (st.nuts[i] === doneState) return say(pass === 'snug' ? 'That one is already snug.' : 'That one already clicked.', '');
      var lastI = st.order.length ? st.order[st.order.length - 1] : -1;
      if (lastI >= 0) {
        var diff = (i - lastI + 5) % 5;
        if (diff === 1 || diff === 4) {
          return bad('<b>✗ That’s going around in a circle.</b> Tightening one nut and then its neighbor can pull the wheel on crooked, so it wobbles and the nuts can work loose. <div class="rightans">Use a <b>star pattern</b>: skip a nut each time and cross the wheel, like drawing a star (1, 3, 5, 2, 4). Tap a nut across from the last one.</div>');
        }
      }
      st.busy = true; st.order.push(i);
      var o = outAng(i); st.wr.on = i; st.wr.th = o - 40;
      tween(o - 40, o + 25, 360, easeOut, function (v) { st.wr.th = v; drawWrench(); }, function () {
        st.nuts[i] = doneState; renderWheel(); st.busy = false;
        if (pass === 'torque') { F.tone(2400, 0.03, 0.25, 'square'); setTimeout(function () { F.tone(1800, 0.03, 0.2, 'square'); }, 70); }
        else F.tone(140, 0.12, 0.3, 'square');
        if (st.order.length < 5) return say('<b>✓ ' + (pass === 'snug' ? 'Snug' : 'Click! Torqued') + '.</b> ' + st.order.length + ' of 5. Next: across the wheel.', 'good');
        homeWrench();
        if (pass === 'snug') {
          say('<b>✓ All snug, in a star pattern.</b> The wheel is pulled on evenly. Now lower the car so the tire holds the wheel still for the final tightening.', 'good');
          return setTimeout(function () { go('lower'); }, 700);
        }
        say('<b>✓ Torqued to ' + MANUAL.torque + ' ft-lb in a star pattern!</b> The torque wrench clicks when it reaches the owner’s manual spec, so the nuts are tight but not stretched. Check them again after a few miles. <b>For your class:</b> your teacher’s shop uses 100 ft-lb. <b>On a real car:</b> the owner’s manual gives the spec, so always check it (this car says ' + MANUAL.torque + ').', 'good');
        setTimeout(function () { go('gauge'); gaugeG.style.display = ''; }, 700);
      });
    }

    /* ---------- spare pressure + speed ---------- */
    function showReading() {
      readG.innerHTML = '';
      var v = valvePos(), x = v.x + 230, y = v.y - 120;
      mk('rect', { x: x - 110, y: y - 50, width: 220, height: 80, rx: 18, fill: '#fff', stroke: '#14102b', 'stroke-width': 4 }, readG);
      var t = mk('text', { x: x, y: y + 6, 'text-anchor': 'middle', class: 'fl-bubble' }, readG); t.textContent = st.psi + ' PSI';
      go('gaugeQ');
      var low = st.psi < 55;
      var opts = shuffle([['ok', 'Ready: it matches the 60 PSI on the door sticker'], ['low', 'Too low: fill it to 60 PSI before driving far']]);
      act.innerHTML = '<div class="fl-q">The door sticker says the spare needs 60 PSI. The gauge says ' + st.psi + ' PSI. Is the spare ready?</div><div class="fl-qbtns">' + opts.map(function (o) { return '<button class="btn" data-k="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      act.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute('data-k');
          if ((k === 'low') !== low) return bad(low ? '<b>✗ Look again.</b> ' + st.psi + ' PSI is well under 60. Spares sit in the trunk for months and slowly lose air. <div class="rightans">A low spare overheats and can fail. Drive slowly to the nearest air pump and fill it to 60 PSI.</div>' : '<b>✗ Look again.</b> The gauge reads 60 PSI, and that’s what the door sticker says for this spare. It’s ready. <div class="rightans">Fill to the number on the door sticker. Don’t add extra.</div>');
          say(low ? '<b>✓ Right: too low.</b> Spares lose air sitting in the trunk. Drive slowly to an air pump and fill it to 60 PSI (the door sticker number).' : '<b>✓ Ready.</b> 60 PSI matches the door sticker. Spares sit in the trunk for months, so always check them.', 'good');
          askSpeed();
        };
      });
      refresh();
    }
    function askSpeed() {
      go('speed');
      var opts = shuffle([['fast', 'Any speed: a tire is a tire'], ['ok', 'About 50 mph at most, and only far enough to get the flat fixed'], ['slow', '10 mph at most, the whole way']]);
      act.innerHTML = '<div class="fl-q">This is a small temporary spare (a “donut”). How fast can you drive on it?</div><div class="fl-qbtns">' + opts.map(function (o) { return '<button class="btn" data-k="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      act.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute('data-k');
          if (k === 'fast') return bad('<b>✗ Not on a donut.</b> It’s smaller and thinner than a real tire. At highway speed it can overheat and fail, and the car brakes and steers worse. <div class="rightans">Most donut spares are about <b>50 mph max</b>, for a short distance (often about 50 to 70 miles). Get the flat repaired or replaced soon.</div>');
          if (k === 'slow') return bad('<b>✗ That’s too slow.</b> Crawling along at 10 mph on a busy road is dangerous too. <div class="rightans">Most donut spares are fine up to about <b>50 mph</b>, for a short distance. Check the sticker on the spare.</div>');
          done();
        };
      });
      refresh();
    }

    /* ---------- setup questions ---------- */
    function setupQ() {
      var s = SETUP[st.setup];
      go('setup'); setStep(s.q);
      var opts = shuffle(s.opts.slice());
      act.innerHTML = '<div class="fl-qbtns">' + opts.map(function (o, i) { return '<button class="btn" id="fls' + i + '">' + ui.esc(o[0]) + '</button>'; }).join('') + '</div>';
      opts.forEach(function (o, i) {
        box.querySelector('#fls' + i).onclick = function () {
          if (st.busy) return;
          if (o[1] === 'ok') {
            F.tone(880, 0.12, 0.12);
            if (st.setup === 1) { st.hazards = true; hazG.style.display = ''; hazG.setAttribute('class', 'fl-blink'); }
            if (st.setup === 2) { F.tone(200, 0.15, 0.2, 'square'); }
            say(o[2], 'good'); st.setup++;
            if (st.setup >= SETUP.length) { act.innerHTML = ''; go('chock'); drawChock(); say(o[2] + ' Now chock a wheel.', 'good'); }
            else setupQ();
          } else { setupFx(o[1]); bad(o[2]); }
        };
      });
      refresh();
    }
    function setupFx(k) {
      if (k === 'traffic' || k === 'nohaz') {
        var tr = mk('g', {}, fxC);
        mk('rect', { x: 0, y: 690, width: 560, height: 170, rx: 26, fill: '#e3e6ea', stroke: '#1b1f2a', 'stroke-width': 5 }, tr);
        mk('rect', { x: 430, y: 610, width: 130, height: 120, rx: 14, fill: '#e3e6ea', stroke: '#1b1f2a', 'stroke-width': 5 }, tr);
        mk('rect', { x: 450, y: 628, width: 90, height: 50, rx: 8, fill: '#bfe3f7' }, tr);
        [90, 260, 470].forEach(function (x) { mk('circle', { cx: x, cy: 865, r: 52, fill: '#1d1d20' }, tr); mk('circle', { cx: x, cy: 865, r: 22, fill: '#9aa1ab' }, tr); });
        tr.animate([{ transform: 'translateX(-700px)' }, { transform: 'translateX(1800px)' }], { duration: 900, easing: 'linear', fill: 'forwards' });
        F.tone(330, 0.5, 0.18, 'square'); F.tone(415, 0.5, 0.14, 'square'); F.noise(0.9, 0.3, 700);
        setTimeout(function () { tr.remove(); }, 950);
        word(fxC, 800, 330, 'HONK!'); setTimeout(function () { fxC.innerHTML = ''; }, 1900);
        return;
      }
      if (k === 'slope') { if (!RM) rig.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-7deg)', offset: 0.3 }, { transform: 'rotate(-7deg) translateX(-30px)', offset: 0.7 }, { transform: 'rotate(0deg)' }], { duration: 1700, easing: 'ease-in-out' }); return; }
      if (k === 'roll') { F.noise(0.8, 0.15, 400); if (!RM) rig.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(90px)', offset: 0.55 }, { transform: 'translateX(0)' }], { duration: 1600, easing: 'ease-in-out' }); }
    }

    /* ---------- end ---------- */
    function done() {
      st.phase = 'done'; setStep('Done!'); act.innerHTML = '';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:flat', pct); if (!st.mistakes) ui.confetti();
      var html = '<b>🎉 You changed the flat tire!</b> Mistakes: ' + st.mistakes + '. Disasters: ' + st.disasters + '. Drive on the temporary spare at ' + MANUAL.mph + ' mph or less, and get the flat fixed or replaced soon.' +
        '<div class="rightans"><b>The order:</b> pull off onto flat, solid ground, hazards on, Park and parking brake. Chock the wheel diagonal from the flat. Hubcap off. Loosen the lug nuts while the tire is on the ground (lefty loosey). Jack at the lift point closest to the flat, just until the tire clears. Never go under a car on a jack. Nuts off, flat off, spare on, nuts on by hand. Snug them in a star pattern, lower the car, then torque them to the owner’s manual spec in a star pattern. Check the spare’s pressure.</div>';
      say(html, 'good');
      act.innerHTML = '<button class="btn primary" id="flagain">Do it again</button>';
      box.querySelector('#flagain').onclick = reset;
      refresh();
    }

    reset();
  };
})();
