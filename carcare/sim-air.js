/* asl.cool/carcare: "Fill the tires" simulator (2026-12-09).
   Hot tires moment (wait for cold), find the right number (door sticker, not the sidewall max, not a guess),
   then for each of the 4 tires + the spare: cap off, gauge on, read, add air (hold the chuck) or let air out
   (hold the valve pin), re-check, cap on. Filling past the max shuts the air off with a warning (let air out with the pin); driving away with
   a low tire shows it heating up. Uses CC.simFx from sims.js. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'air', unit: 'tires', icon: '🎈', title: 'Fill the tires', sub: 'Find the right number, check cold, fill and re-check. Don’t go over the max!' });

  function addStyle() {
    if (document.getElementById('air-style')) return;
    var s = document.createElement('style'); s.id = 'air-style';
    s.textContent =
      '.sim .air-spot{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-width:6;stroke-dasharray:14 10;cursor:pointer;animation:airpulse 1.4s ease-in-out infinite}' +
      '.sim .air-spot:hover{fill:rgba(255,225,77,.38)}@keyframes airpulse{50%{stroke-width:11;fill:rgba(255,225,77,.3)}}' +
      '.sim .air-tap{cursor:pointer}.sim .air-tool{cursor:grab;filter:drop-shadow(3px 6px 4px rgba(0,0,0,.35))}.sim .air-tool.drag{cursor:grabbing;filter:drop-shadow(10px 20px 10px rgba(0,0,0,.35))}' +
      '.sim .air-hold{cursor:pointer;touch-action:none}.sim .air-hold text{font:900 30px system-ui,sans-serif;fill:#1b1203;pointer-events:none}.sim .air-hold.on rect{fill:#ffe98a}' +
      '.sim .air-chip{font:800 34px system-ui,sans-serif;paint-order:stroke;stroke:#0b0c1c;stroke-width:8px;pointer-events:none}' +
      '.sim .air-lbl{font:700 27px system-ui,sans-serif;fill:#2b2b33;pointer-events:none}' +
      '.sim .air-card{font:700 30px system-ui,sans-serif;fill:#2b2b33;pointer-events:none}' +
      '.sim .air-side{font:800 34px system-ui,sans-serif;fill:#7a7a83;letter-spacing:3px;pointer-events:none}' +
      '.sim .air-ring{fill:rgba(255,225,77,.15);stroke:#ffcf33;stroke-width:6;stroke-dasharray:12 9;opacity:0;transition:opacity .2s;pointer-events:none}' +
      '.sim .air-ring.on{opacity:1}.sim .air-ring.near{opacity:1;fill:rgba(255,225,77,.4);stroke-width:9}' +
      '.sim .air-hot{animation:airhot 1.2s ease-in-out infinite}@keyframes airhot{50%{opacity:.55}}' +
      '.sim .air-stress{animation:airstress .25s linear infinite}@keyframes airstress{50%{opacity:.3}}' +
      '@media (prefers-reduced-motion:reduce){.sim .air-spot,.sim .air-hot,.sim .air-stress{animation:none}}';
    document.head.appendChild(s);
  }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[✗✓💥🎉]/g, '').replace(/\s+/g, ' ').trim(); }

  CC.sims.air = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    addStyle();
    var STICK = { front: 35, rear: 33, spare: 60 };
    var KIND_NAME = { front: 'FRONT', rear: 'REAR', spare: 'SPARE' };
    var TDEF = [
      { id: 'fl', name: 'front left', kind: 'front', x: 455, y: 280 },
      { id: 'fr', name: 'front right', kind: 'front', x: 825, y: 280 },
      { id: 'rl', name: 'rear left', kind: 'rear', x: 455, y: 720 },
      { id: 'rr', name: 'rear right', kind: 'rear', x: 825, y: 720 },
      { id: 'sp', name: 'spare', kind: 'spare', x: 640, y: 815 }
    ];
    var C = { x: 520, y: 520 }, R = 370, GROUND = 890;            /* close-up wheel */
    var IMG = 'img/sim/air-';                                     /* her tire-inflation sprites (batch 17) */
    var WS = 370 / 190;                                           /* her wheel: 400-unit picture, tire edge at r 190 -> our R */
    var VANG = 45 * Math.PI / 180, VMOUNT = 93 * Math.SQRT2 * WS, VR = VMOUNT - 8 + 105;   /* valve hole (293,293) on her wheel; stem tip */
    var GDEF = {                                                  /* draggable gauge: picture, size, valve-contact anchor, home (top-left) */
      dial: { href: 'img/tools/tool-gauge.png', w: 220, h: 243, a: [144, 228], home: [990, 470], label: 'Tire gauge' },
      digital: { href: IMG + 'digital-gauge.png', w: 144, h: 198, a: [72, 193], home: [1030, 500], label: 'Digital gauge' }
    };
    var CS = 0.62, CHOME = [1180, 860], DISH = [830, 945];        /* her air chuck: scale, home of its valve end */
    var DIAL = { x: 1130, y: 215, r: 125 };
    var st, svg, stepEl, fb, act, stats, timers = [];

    box.innerHTML = '<div class="simbar"><div class="simstep" id="airstep"></div><div class="simstats" id="airstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="airsvg" viewBox="0 0 1600 1000" aria-label="Tire pressure simulator"></svg></div>' +
      '<div id="airfb" class="simfb"></div><div class="actions" id="airact"></div>';
    svg = document.getElementById('airsvg'); stepEl = document.getElementById('airstep'); fb = document.getElementById('airfb'); act = document.getElementById('airact'); stats = document.getElementById('airstats');

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); showStats(); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>⚠️ Over the max: ' + st.overs + '</span>'; }
    function buttons(list) {
      act.innerHTML = list.map(function (b, i) { return '<button class="btn' + (b[2] ? ' primary' : '') + '" id="airb' + i + '">' + b[0] + '</button>'; }).join('');
      list.forEach(function (b, i) { document.getElementById('airb' + i).onclick = b[1]; });
    }
    /* glow only what the student should touch now */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function allBtns() { return [].slice.call(act.querySelectorAll('button')); }
    function oneBtn(msg) { showStep(msg); nextOn(allBtns()); }
    function oops() { st.mistakes++; showStats(); }
    function lbl(x, y, txt, cls, anchor, parent) { var t = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls || 'plbl' }, parent || svg); t.textContent = txt; return t; }
    function base() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="airhotg"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".85"/><stop offset=".6" stop-color="#ff8a1c" stop-opacity=".35"/><stop offset="1" stop-color="#ffb21c" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="airbrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc8c"/><stop offset=".5" stop-color="#c99a2e"/><stop offset="1" stop-color="#8a6516"/></linearGradient>' +
        '<linearGradient id="airrim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".55" stop-color="#b9c0c8"/><stop offset="1" stop-color="#7d858f"/></linearGradient>' +
        '<linearGradient id="airfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d4cf"/><stop offset="1" stop-color="#bfb8b1"/></linearGradient>' +
        '<path id="airarcT" d="M -318,0 A 318 318 0 0 1 318,0"/><path id="airarcB" d="M -350,0 A 350 350 0 0 0 350,0"/>';
      st.defs = defs;
    }

    /* ================= car seen from above ================= */
    function drawCar(opts) {
      base();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#airfloor)' }, svg);
      for (var i = 0; i < 9; i++) mk('line', { x1: 0, y1: 110 * i + 40, x2: 1600, y2: 110 * i + 40, stroke: '#cbc4bd', 'stroke-width': 3 }, svg);
      var car = mk('g', {}, svg); st.carG = car;
      mk('ellipse', { cx: 640, cy: 505, rx: 210, ry: 410, fill: '#000', opacity: 0.18 }, car);
      TDEF.forEach(function (d) { if (d.kind !== 'spare') mk('rect', { x: d.x - 30, y: d.y - 72, width: 60, height: 144, rx: 16, fill: '#1b1b1d' }, car); });
      mk('rect', { x: 480, y: 120, width: 320, height: 760, rx: 95, fill: '#2f5fa8', stroke: '#1d3f75', 'stroke-width': 6 }, car);
      mk('path', { d: 'M 520,160 Q 640,130 760,160 L 765,330 L 515,330 Z', fill: '#3a6cb8', opacity: 0.7 }, car);
      mk('polygon', { points: '505,405 775,405 748,335 532,335', fill: '#26333f' }, car);
      mk('rect', { x: 515, y: 405, width: 250, height: 245, rx: 22, fill: '#28508f' }, car);
      mk('polygon', { points: '515,650 765,650 745,705 535,705', fill: '#26333f' }, car);
      /* open trunk with the spare */
      mk('rect', { x: 528, y: 725, width: 224, height: 140, rx: 26, fill: '#24262b' }, car);
      mk('circle', { cx: 640, cy: 815, r: 52, fill: '#1b1b1d' }, car);
      mk('circle', { cx: 640, cy: 815, r: 28, fill: '#c8ccd2' }, car);
      mk('circle', { cx: 640, cy: 815, r: 8, fill: '#6b7178' }, car);
      /* mirrors + lights */
      mk('ellipse', { cx: 470, cy: 350, rx: 18, ry: 10, fill: '#1d3f75' }, car); mk('ellipse', { cx: 810, cy: 350, rx: 18, ry: 10, fill: '#1d3f75' }, car);
      mk('rect', { x: 520, y: 124, width: 50, height: 14, rx: 6, fill: '#fff6c8' }, car); mk('rect', { x: 710, y: 124, width: 50, height: 14, rx: 6, fill: '#fff6c8' }, car);
      /* driver's door open, with the sticker in the jamb */
      mk('rect', { x: 480, y: 362, width: 22, height: 178, fill: '#9aa3ad' }, car);
      mk('rect', { x: 483, y: 425, width: 15, height: 48, rx: 2, fill: '#fff', stroke: '#c8121b', 'stroke-width': 2 }, car);
      mk('polygon', { points: '480,360 322,452 330,468 488,378', fill: '#2f5fa8', stroke: '#1d3f75', 'stroke-width': 4 }, car);
      lbl(640, 92, 'FRONT ▲', 'plbl');
      if (opts && opts.labelsDoor) lbl(300, 560, 'Driver’s door', 'air-lbl', 'middle');
      st.chips = {};
      return car;
    }
    function chipText(t) {
      if (t.done) return '✓ ' + t.read + ' psi';
      if (t.read !== null) return t.read + ' psi?';
      return '?';
    }
    function drawChips() {
      TDEF.forEach(function (d) {
        var t = st.tires[d.id], x = d.kind === 'spare' ? 640 : d.x < 640 ? 395 : 885, y = d.kind === 'spare' ? 952 : d.y + 12;
        var anchor = d.kind === 'spare' ? 'middle' : d.x < 640 ? 'end' : 'start';
        var c = lbl(x, y, (d.kind === 'spare' ? 'Spare: ' : '') + chipText(t), 'air-chip', anchor);
        c.setAttribute('fill', t.done ? '#8ef0a6' : t.read !== null ? '#ffd45a' : '#ffffff');
        st.chips[d.id] = c;
      });
    }

    /* ================= phase 1: hot tires ================= */
    function hotPhase() {
      st.phase = 'hot';
      drawCar();
      var glow = mk('g', {}, svg);
      TDEF.forEach(function (d) { if (d.kind !== 'spare') mk('circle', { cx: d.x, cy: d.y, r: 115, fill: 'url(#airhotg)', class: 'air-hot' }, glow); });
      st.glow = glow;
      lbl(1200, 300, 'You just drove', 'plbl'); lbl(1200, 350, '1 hour on the highway.', 'plbl'); lbl(1200, 430, 'The tires are HOT.', 'plbl');
      fb.innerHTML = '';
      buttons([
        ['⛽ Check and fill them right now', function () {
          oops();
          say('<b>✗ Not while they’re hot.</b> Driving heats the tires, and hot air pushes harder. A hot tire reads about 2 to 4 psi too high. Fill it to the sticker number now, and it will be low once it cools down. <div class="rightans">Check tires <b>cold</b>: before you drive, or after the car has sat about 3 hours. If you can’t wait, add a few psi over the sticker number and re-check later when they’re cold. Never let air out of a hot tire.</div>', 'bad');
          buttons([['⏳ OK, wait until they’re cold', coolDown, true]]);
          oneBtn('Tap OK, wait until they’re cold (below the picture).');
        }],
        ['⏳ Wait until they’re cold (about 3 hours, or first thing in the morning)', function () {
          say('<b>✓ Right.</b> Check tire pressure cold. Hot tires read too high, so you would end up with low tires.', 'good');
          coolDown();
        }, true]
      ]);
      showStep('Your tires look low, and they’re hot. Pick what to do below the picture.');
      nextOn(allBtns());
    }
    function coolDown() {
      act.innerHTML = '';
      showStep('Wait: the tires are cooling down.'); nextOn([]);
      st.glow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' });
      var t = lbl(1200, 560, '⏳ 3 hours later…', 'plbl');
      t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, fill: 'forwards' });
      later(findPhase, 1800);
    }

    /* ================= phase 2: where is the right number? ================= */
    function findPhase() {
      st.phase = 'find';
      drawCar({ labelsDoor: true });
      var s1 = mk('circle', { cx: 492, cy: 450, r: 58, class: 'air-spot', role: 'button', 'aria-label': 'Driver’s door jamb' }, svg);
      var s2 = mk('circle', { cx: 825, cy: 280, r: 92, class: 'air-spot', role: 'button', 'aria-label': 'Side of the tire' }, svg);
      lbl(1010, 230, 'Side of the tire', 'air-lbl', 'start');
      s1.addEventListener('click', stickerPhase);
      s2.addEventListener('click', sidewallView);
      buttons([['🤔 Just guess: 32 psi is normal, right?', function () {
        oops();
        say('<b>✗ Don’t guess.</b> Every car is different. A small car, a minivan, and a pickup can all need different pressures, and the front and rear can be different too. <div class="rightans">Look at the sticker on the <b>driver’s door jamb</b> (or in the owner’s manual).</div>', 'bad');
      }]]);
      showStep('How much air do these tires need? Tap a yellow circle where you would look.');
      nextOn([s1, s2].concat(allBtns()));
    }
    function sidewallView() {
      oops();
      base();
      mk('image', { href: 'img/diagrams/tire-sidewall.jpg', width: 1600, height: 1000 }, svg);
      var r = mk('rect', { x: 975, y: 438, width: 565, height: 148, rx: 18, fill: 'rgba(255,60,60,.15)', stroke: '#ff3b3b', 'stroke-width': 8 }, svg);
      r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'forwards' });
      lbl(1258, 660, 'This is the MAX.', 'plbl'); lbl(1258, 712, 'Not your number.', 'plbl');
      showStep('Wrong number. Tap Look somewhere else (below the picture).');
      say('<b>✗ That’s the tire’s MAX, not your car’s number.</b> “MAX PRESS 44 PSI” is the most air this tire can safely hold. It’s a limit, like the top of a speedometer. Filling to the max makes a hard, bouncy ride, wears out the middle of the tread, and gives you less grip and longer stops. <div class="rightans">The right number is on the sticker in the <b>driver’s door jamb</b> (also in the owner’s manual).</div>', 'bad');
      buttons([['← Look somewhere else', findPhase, true]]);
      nextOn(allBtns());
    }

    /* ================= phase 3: read the door sticker ================= */
    var CELLS = { front: [762, 568, 1068, 638], rear: [762, 640, 1068, 710], spare: [762, 712, 1068, 786] };
    var ORDER = ['front', 'rear', 'spare'];
    function stickerPhase() {
      st.phase = 'sticker'; st.stk = 0;
      base();
      mk('image', { href: 'img/diagrams/door-sticker.jpg', width: 1600, height: 1000 }, svg);
      st.stickerMarks = mk('g', {}, svg);
      st.stkZone = mk('rect', { x: 318, y: 190, width: 986, height: 650, rx: 22, fill: 'none', stroke: '#ffd23c', 'stroke-width': 6, 'pointer-events': 'none' }, svg); /* glow the whole sticker, not one answer */
      act.innerHTML = '';
      fb.innerHTML = '';
      say('<b>✓ Good spot.</b> The tire sticker is on the driver’s door jamb. Now read it.', 'good');
      stickerPrompt();
      svg.onpointerdown = stickerTap;
    }
    function stickerPrompt() {
      var k = ORDER[st.stk];
      showStep('On the sticker, tap the COLD pressure for the ' + KIND_NAME[k] + ' tire' + (k === 'spare' ? '.' : 's.')); nextOn([st.stkZone]);
    }
    function inBox(p, b) { return p.x >= b[0] && p.x <= b[2] && p.y >= b[1] && p.y <= b[3]; }
    function stickerTap(ev) {
      if (st.phase !== 'sticker') return;
      var p = toSvg(ev), want = ORDER[st.stk], hit = null;
      ORDER.forEach(function (k) { if (inBox(p, CELLS[k])) hit = k; });
      if (hit === want) {
        var b = CELLS[hit];
        mk('rect', { x: b[0] + 4, y: b[1] + 4, width: b[2] - b[0] - 8, height: b[3] - b[1] - 8, rx: 8, fill: 'rgba(60,220,110,.18)', stroke: '#22c55e', 'stroke-width': 7 }, st.stickerMarks);
        sfx.click();
        st.know[hit] = true; st.stk++;
        if (st.stk < 3) { say('<b>✓ ' + KIND_NAME[hit] + ': ' + STICK[hit] + ' psi.</b>', 'good'); stickerPrompt(); return; }
        svg.onpointerdown = null; st.phase = 'sticker-done';
        say('<b>✓ Front 35 psi, rear 33 psi, spare 60 psi.</b> Notice the front and rear are different, and the small spare needs a lot more. These are <b>cold</b> pressures. We’ll keep the numbers on a note card for you.', 'good');
        buttons([['Go to the tires →', carPhase, true]]);
        oneBtn('Front 35, rear 33, spare 60. Tap Go to the tires below.');
        return;
      }
      var why = null;
      if (hit) why = 'That’s the ' + KIND_NAME[hit] + ' number. Right now, find the ' + KIND_NAME[want] + '.';
      else if (p.x >= 490 && p.x < 762 && p.y >= 568 && p.y <= 790) why = 'That’s the tire <b>size</b>, not the pressure. Look in the column that says COLD TIRE PRESSURE.';
      else if (p.x >= 345 && p.x < 490 && p.y >= 568 && p.y <= 790) why = 'That just names the row. Slide over to the COLD TIRE PRESSURE column in that row.';
      else if (p.y >= 395 && p.y <= 485 && p.x > 340 && p.x < 1290) why = 'That’s the most weight (people plus cargo) the car can carry. It’s not the tire pressure.';
      else if (p.y >= 325 && p.y < 395 && p.x > 470 && p.x < 1290) why = 'That’s how many seats the car has.';
      else if (p.x >= 1070 && p.x <= 1295 && p.y >= 495 && p.y <= 790) why = 'The owner’s manual has the same numbers, but they’re right here on the sticker. Look left, in the COLD TIRE PRESSURE column.';
      if (!why) return;
      oops();
      say('<b>✗ Not that one.</b> ' + why + ' <div class="rightans">Tap the cold pressure for the ' + KIND_NAME[want] + ' tire' + (want === 'spare' ? '' : 's') + '.</div>', 'bad');
    }

    /* ================= phase 4: walk around the car ================= */
    function carPhase() {
      st.phase = 'car'; st.cur = null;
      drawCar();
      drawChips();
      noteCard(1120, 140, null);
      TDEF.forEach(function (d) {
        var sp = mk('circle', { cx: d.x, cy: d.y, r: d.kind === 'spare' ? 64 : 88, class: 'air-spot', role: 'button', 'aria-label': d.name + ' tire' }, svg);
        if (st.tires[d.id].done) { sp.setAttribute('class', 'air-tap'); sp.setAttribute('fill', 'transparent'); }
        sp.addEventListener('click', function () { if (!st.busy) tirePhase(d.id); });
      });
      var left = TDEF.filter(function (d) { return !st.tires[d.id].done; }).length;
      buttons([['🚗 Done: drive away', driveAway, !left]]);
      if (left) {
        showStep('Tap a tire with a yellow circle. ' + left + ' left (the spare counts).');
        nextOn([].slice.call(svg.querySelectorAll('.air-spot')));
      } else oneBtn('Every tire is set. Tap Done: drive away (below the picture).');
    }
    function noteCard(x, y, kind) {
      var g = mk('g', {}, svg);
      mk('rect', { x: x, y: y, width: 290, height: kind ? 250 : 210, rx: 10, fill: '#fff8c4', stroke: '#e0c95a', 'stroke-width': 3, transform: 'rotate(-2 ' + x + ' ' + y + ')' }, g);
      lbl(x + 22, y + 48, 'DOOR STICKER (cold)', 'air-card', 'start', g).setAttribute('style', 'font-size:24px');
      lbl(x + 22, y + 96, 'Front: 35 psi', 'air-card', 'start', g);
      lbl(x + 22, y + 140, 'Rear: 33 psi', 'air-card', 'start', g);
      lbl(x + 22, y + 184, 'Spare: 60 psi', 'air-card', 'start', g);
      if (kind) { var t = lbl(x + 22, y + 232, 'This is the ' + kind, 'air-card', 'start', g); t.setAttribute('style', 'font-size:25px;fill:#1d3f75'); }
      return g;
    }

    function driveAway() {
      if (st.busy) return;
      var prob = null;
      TDEF.forEach(function (d) { var t = st.tires[d.id]; if (!prob && !t.done && d.kind !== 'spare') prob = t; });
      if (!prob && !st.tires.sp.done) prob = st.tires.sp;
      if (!prob) return finish();
      if (!prob.warned) { prob.warned = true; oops(); }
      var d = prob.def;
      if (prob.kind !== 'spare' && prob.p < prob.target - 2) {
        /* drive on a low tire: it heats up and smokes */
        st.busy = true; act.innerHTML = ''; showStep('Watch what a low tire does.'); nextOn([]);
        var wrap = svg.closest('.simwrap'); wrap.classList.add('rumble');
        F.noise(1.4, 0.18, 300);
        st.carG.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,-40px)' }, { transform: 'translate(0,0)' }], { duration: 1600, easing: 'ease-in-out' });
        var h = mk('circle', { cx: d.x, cy: d.y, r: 40, fill: 'url(#airhotg)' }, svg);
        h.animate([{ r: 40, opacity: 0.3 }, { r: 140, opacity: 1 }], { duration: 1400, fill: 'forwards' });
        for (var i = 0; i < 10; i++) {
          var puff = mk('circle', { cx: d.x + rnd(-30, 30), cy: d.y + rnd(-40, 40), r: rnd(20, 38), fill: '#55555c', opacity: 0 }, svg);
          puff.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: 0.75, offset: 0.3 }, { transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(-260, -160) + 'px) scale(2.2)', opacity: 0 }], { duration: rnd(1500, 2300), delay: 300 + i * 110, fill: 'forwards' });
        }
        var tx = lbl(d.x, d.y - 120, 'HOT!', 'boomtxt'); tx.setAttribute('style', 'font-size:90px');
        later(function () {
          wrap.classList.remove('rumble'); st.busy = false;
          say('<b>✗ The ' + prob.name + ' tire is only ' + Math.round(prob.p) + ' psi. It needs ' + prob.target + '.</b> A low tire squishes and bends with every turn of the wheel. That builds up heat, and a hot, low tire can <b>blow out</b> on the highway. Low tires also wear out on both outside edges, make steering sloppy, and burn more gas. <div class="rightans">Go back and fill it to ' + prob.target + ' psi, re-check with the gauge, and put the cap on.</div>', 'bad');
          buttons([['← Go back and fix it', carPhase, true]]);
          oneBtn('Tap Go back and fix it (below the picture).');
        }, 1900);
        return;
      }
      var html;
      if (prob.kind === 'spare') html = '<b>✗ Don’t forget the spare.</b> Spares slowly lose air sitting in the trunk. The day you get a flat is a bad day to find out the spare is flat too. This small temporary spare needs <b>60 psi</b>. <div class="rightans">Check the spare every time you check the other four.</div>';
      else if (prob.p > prob.target + 1.5) html = '<b>✗ The ' + prob.name + ' tire is ' + Math.round(prob.p) + ' psi, but it should be ' + prob.target + '.</b> Too much air makes a smaller patch of rubber touch the road: less grip, longer stops, a bouncy ride, and the middle of the tread wears out fast. <div class="rightans">Go back, let some air out, re-check, and put the cap on.</div>';
      else html = '<b>✗ You didn’t finish the ' + prob.name + ' tire.</b> You can’t tell pressure by looking: a tire can be 10 psi low and still look normal. <div class="rightans">Check every tire with the gauge (about once a month), fix it if needed, and put the cap back on.</div>';
      say(html, 'bad');
    }

    /* ================= phase 5: one tire up close ================= */
    function tirePhase(id) {
      var t = st.tires[id]; st.cur = t; st.phase = 'tire'; st.busy = false;
      base();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#e4e0dc' }, svg);
      mk('rect', { x: 0, y: 0, width: 960, height: GROUND, fill: '#2a3f66' }, svg);   /* car body behind the wheel */
      mk('path', { d: 'M 60,' + GROUND + ' L 60,250 A 470 470 0 0 1 980,250 L 980,' + GROUND + ' Z', fill: '#39414f' }, svg); /* wheel well */
      mk('rect', { x: 0, y: GROUND, width: 1600, height: 1000 - GROUND, fill: '#bdb6ae' }, svg);
      mk('rect', { x: 0, y: GROUND, width: 1600, height: 6, fill: '#a39b92' }, svg);
      /* air machine */
      mk('rect', { x: 1440, y: 380, width: 150, height: 230, rx: 14, fill: '#c8121b' }, svg);
      lbl(1515, 445, 'AIR', 'plbl');
      mk('rect', { x: 1462, y: 475, width: 106, height: 60, rx: 8, fill: '#1a1a1a' }, svg);
      lbl(1515, 517, '$1.50', 'air-lbl').setAttribute('style', 'fill:#7cf07c;font-size:28px');
      /* dial readout + note */
      st.dial = drawDial(t.kind === 'spare');
      noteCard(1290, 70, t.kind === 'spare' ? 'SPARE' : KIND_NAME[t.kind] + ' ' + (t.def.x < 640 ? 'LEFT' : 'RIGHT'));
      /* wheel */
      st.wheel = mk('g', {}, svg);
      drawWheel(t);
      st.ring = mk('circle', { cx: 0, cy: 0, r: 70, class: 'air-ring' }, svg);
      /* dish for the cap */
      mk('ellipse', { cx: DISH[0], cy: DISH[1] + 18, rx: 62, ry: 18, fill: '#8d939a' }, svg);
      lbl(DISH[0] + 80, DISH[1] + 30, 'cap', 'air-lbl', 'start');
      st.capDish = mk('g', { class: 'air-tap', role: 'button', 'aria-label': 'Valve cap' }, svg);
      drawCap(st.capDish);
      st.capDish.setAttribute('transform', 'translate(' + DISH[0] + ',' + DISH[1] + ') rotate(-90)');
      st.capDish.style.display = t.cap ? 'none' : '';
      st.capDish.addEventListener('click', capOn);
      /* tools */
      /* the spare needs 60 psi, the top of her 0-60 dial, so the spare gets the digital gauge */
      st.gd = GDEF[t.kind === 'spare' ? 'digital' : 'dial'];
      st.ghome = [st.gd.home[0] + st.gd.a[0], st.gd.home[1] + st.gd.a[1]];
      lbl(st.gd.home[0] + st.gd.w / 2, 760, st.gd.label, 'air-lbl');
      lbl(1290, 955, 'Air chuck (hold it on)', 'air-lbl');
      st.hose = mk('path', { fill: 'none', stroke: '#1b1b1d', 'stroke-width': 16, 'stroke-linecap': 'round' }, svg);
      st.chuck = mk('g', { class: 'air-tool', role: 'button', 'aria-label': 'Air chuck' }, svg);
      var ci = mk('g', { transform: 'scale(' + CS + ') translate(-6,-55)' }, st.chuck);
      mk('image', { href: IMG + 'air-chuck.png', x: 0, y: 0, width: 184, height: 90 }, ci);
      st.lever = mk('image', { href: IMG + 'chuck-lever.png', x: 41, y: 6, width: 100, height: 50 }, ci);   /* lever pivot (15,30) on chuck (56,36) */
      st.gauge = mk('g', { class: 'air-tool', role: 'button', 'aria-label': 'Tire pressure gauge' }, svg);
      mk('image', { href: st.gd.href, width: st.gd.w, height: st.gd.h }, st.gauge);
      if (t.kind === 'spare') {   /* her blank display: the number shows only while it is on the valve */
        st.gscreen = mk('text', { x: 72, y: 66, 'text-anchor': 'middle', style: 'font:800 34px ui-monospace,Menlo,monospace;fill:#0b3140' }, st.gauge);
        st.gscreen.textContent = '';
      } else st.gscreen = null;
      st.fx = mk('g', {}, svg);
      st.g = { x: st.ghome[0], y: st.ghome[1], on: false }; st.c = { x: CHOME[0], y: CHOME[1], on: false, rot: 0 }; st.holdG = null;
      placeGauge(st.ghome[0], st.ghome[1]); placeChuck(CHOME[0], CHOME[1]);
      dragGauge(); dragChuck();
      setDial(t.read === null ? null : t.read, false);
      fb.innerHTML = '';
      buttons([['← Back to the car', leaveTire]]);
      tireStep();
    }
    function tireStep() {
      var t = st.cur, msg, hot = [];
      if (st.busy) return;
      if (t.done) { msg = 'This tire is done. Tap Back to the car (below the picture).'; hot = allBtns(); }
      else if (st.airOn) { msg = st.airRate > 0 ? (st.c.att ? 'Keep holding Hold to fill. Let go to stop.' : 'Keep holding the chuck on the valve. Let go to stop.') : 'Keep holding the valve pin. Let go to stop.'; }
      else if (st.c && st.c.att) { msg = 'Hold the Hold to fill button to add air. Tap the chuck to take it off.'; hot = [st.holdG, st.chuck]; }
      else if (t.cap) { msg = 'Tap the valve cap on the tire to take it off.'; hot = [st.capOnValve]; }
      else if (!t.fresh) { msg = t.read === null ? 'Drag (or tap) the gauge onto the valve to read it.' : 'You changed the air. Drag (or tap) the gauge onto the valve again.'; hot = [st.gauge]; }
      else { msg = 'Gauge: ' + t.read + ' psi. Check your note card. Then add air, let air out, or cap it.'; hot = [st.chuck, st.stem, st.capDish]; }
      showStep(msg); nextOn(hot);
    }
    function valvePt() {
      var t = st.cur, s = st.scale || 1, d = st.flat || 0;
      return { x: C.x + s * VR * Math.cos(VANG), y: C.y + d + s * VR * Math.sin(VANG) };
    }
    function drawCap(g) { mk('image', { href: IMG + 'valve-cap.png', x: -4, y: -25, width: 56, height: 50 }, g); }   /* open end (4,25) at the origin */
    function tireShape(d) {
      if (d < 0.5) return 'M ' + (-R) + ',0 A ' + R + ' ' + R + ' 0 1 1 ' + R + ',0 A ' + R + ' ' + R + ' 0 1 1 ' + (-R) + ',0 Z';
      var y = R - d, w = Math.sqrt(R * R - y * y);
      return 'M ' + (-w) + ',' + y + ' A ' + R + ' ' + R + ' 0 1 1 ' + w + ',' + y + ' Z';
    }
    function drawWheel(t) {
      var g = st.wheel; g.innerHTML = '';
      st.tireG = mk('g', {}, g);
      /* dark tire underneath (shows the squished bulge of a low tire), then her wheel picture clipped to the same shape */
      st.bulge = mk('ellipse', { cx: 0, cy: 0, rx: 0, ry: 0, fill: '#16161a', stroke: '#0a0a0b', 'stroke-width': 5 }, st.tireG);
      st.tirePath = mk('path', { fill: '#16161a', stroke: '#0a0a0b', 'stroke-width': 5 }, st.tireG);
      st.clip = mk('path', { d: 'M 0,0' }, mk('clipPath', { id: 'airclip' }, st.defs));
      mk('image', { href: IMG + 'wheel.png', x: -200 * WS, y: -200 * WS, width: 400 * WS, height: 400 * WS, 'clip-path': 'url(#airclip)' }, st.tireG);
      var a = mk('text', { class: 'air-side', 'text-anchor': 'middle' }, st.tireG); var tp = mk('textPath', { href: '#airarcT', startOffset: '50%' }, a);
      tp.textContent = t.kind === 'spare' ? 'T145/90D17  TEMPORARY USE ONLY' : 'P225/60R17  99H';
      var b = mk('text', { class: 'air-side', 'text-anchor': 'middle' }, st.tireG); var bp = mk('textPath', { href: '#airarcB', startOffset: '50%' }, b);
      bp.textContent = 'MAX PRESS ' + t.max + ' PSI';
      st.stress = mk('g', { class: 'air-stress', opacity: 0 }, st.tireG);
      for (var i = 0; i < 10; i++) { var an = i * Math.PI / 5 + 0.3; mk('line', { x1: Math.cos(an) * 300, y1: Math.sin(an) * 300, x2: Math.cos(an) * 360, y2: Math.sin(an) * 360, stroke: '#ff4b3b', 'stroke-width': 7, 'stroke-linecap': 'round' }, st.stress); }
      /* her valve stem in the valve hole, pointing out at 45 degrees */
      var vg = mk('g', { transform: 'rotate(45)' }, st.tireG);
      st.stem = mk('image', { href: IMG + 'valve-stem.png', x: VMOUNT - 8, y: -30, width: 112, height: 60 }, vg);
      st.pin = mk('circle', { cx: VR, cy: 0, r: 3.5, fill: '#e8d08a' }, vg);
      st.capOnValve = mk('g', { class: 'air-tap', transform: 'translate(' + (VR - 42) + ',0)', role: 'button', 'aria-label': 'Valve cap' }, vg);
      drawCap(st.capOnValve);
      st.capOnValve.style.display = t.cap ? '' : 'none';
      st.capOnValve.addEventListener('click', capOff);
      st.valveHit = mk('circle', { cx: VR, cy: 0, r: 50, fill: 'transparent', class: 'air-tap', role: 'button', 'aria-label': 'Valve pin: press and hold to let air out' }, vg);
      st.valveHit.style.display = t.cap ? 'none' : '';
      pinHold();
      updateTire();
    }
    function setShape(d) {
      var sh = tireShape(d);
      st.clip.setAttribute('d', sh);
      st.tirePath.setAttribute('d', sh);
      /* a low tire squats: a bulge of rubber sticks out at the bottom */
      var y = R - d, w = d < 1 ? 0 : Math.sqrt(R * R - y * y);
      st.bulge.setAttribute('cx', 0); st.bulge.setAttribute('cy', y - 22 - d * 0.15);
      st.bulge.setAttribute('rx', d < 4 ? 0 : w + d * 0.55); st.bulge.setAttribute('ry', d < 4 ? 0 : 24 + d * 0.35);
    }
    function updateTire() {
      var t = st.cur, low = Math.max(0, Math.min(0.45, (t.target - t.p) / t.target));
      st.flat = low * 150;
      var over = Math.max(0, t.p - t.max);
      st.scale = 1 + over * 0.0075;
      setShape(st.flat);
      st.tireG.setAttribute('transform', 'translate(' + C.x + ',' + (C.y + st.flat) + ') scale(' + st.scale + ')');
      st.stress.setAttribute('opacity', over > 1.5 ? Math.min(1, over / 8) : 0);
      if (st.c && (st.c.on || st.c.att)) { var v = valvePt(); placeChuck(v.x, v.y, 45); }
    }
    function capOff() {
      var t = st.cur; if (st.busy || !t.cap) return;
      t.cap = false; sfx.click();
      st.capOnValve.style.display = 'none'; st.valveHit.style.display = '';
      st.capDish.style.display = '';
      var v = valvePt();
      st.capDish.animate([{ transform: 'translate(' + v.x + 'px,' + v.y + 'px) rotate(45deg)' }, { transform: 'translate(' + DISH[0] + 'px,' + DISH[1] + 'px) rotate(-90deg)' }], { duration: 450, easing: 'ease-out' });
      say('<b>✓ Cap off.</b> Put it somewhere safe. It’s small and easy to lose.', 'good');
      tireStep();
    }
    function capOn() {
      var t = st.cur; if (st.busy || t.cap || st.g.on || st.c.on) return;
      detachChuck();
      if (t.read === null) { return say('Check the pressure with the gauge first. That’s why the cap is off.', 'bad'); }
      if (!t.fresh) {
        oops();
        return say('<b>✗ Re-check first.</b> You changed the air since your last gauge reading, so you don’t know the pressure now. <div class="rightans">Put the gauge back on the valve and read it. Then put the cap on.</div>', 'bad');
      }
      var diff = t.read - t.target;
      if (Math.abs(diff) > 1) {
        oops();
        var why;
        if (t.kind === 'rear' && Math.abs(t.read - 35) <= 1) why = '<b>✗ Close, but 35 is the FRONT number.</b> This car wants <b>33 psi</b> in the rear tires. Front and rear can be different because the weight on them is different (the engine is up front). <div class="rightans">Let a little air out to 33, re-check, then cap it.</div>';
        else if (diff < 0) why = '<b>✗ Still low: ' + t.read + ' psi.</b> This ' + KIND_NAME[t.kind].toLowerCase() + ' tire needs <b>' + t.target + ' psi</b> (door sticker). <div class="rightans">Hold the air chuck on the valve to add more, then re-check.</div>';
        else why = '<b>✗ Too high: ' + t.read + ' psi.</b> This ' + KIND_NAME[t.kind].toLowerCase() + ' tire needs <b>' + t.target + ' psi</b>. Too much air means less grip, longer stops, a bouncy ride, and the middle of the tread wears out. <div class="rightans">Press and hold the valve pin to let some air out, then re-check.</div>';
        return say(why, 'bad');
      }
      t.cap = true; t.done = true; sfx.click();
      st.capDish.style.display = 'none'; st.capOnValve.style.display = ''; st.valveHit.style.display = 'none';
      say('<b>✓ ' + t.read + ' psi and the cap is back on.</b> The cap keeps dirt and water out of the valve. The ' + t.name + ' tire is done.', 'good');
      buttons([['← Back to the car', leaveTire, true]]);
      tireStep();
    }
    function leaveTire() {
      var t = st.cur; if (st.busy) return;
      if (!t.cap) {
        if (!t.capWarned) { t.capWarned = true; oops(); }
        return say('<b>✗ Put the cap back on first.</b> The valve cap keeps dirt, water, and road salt out of the valve. Without it, the valve can get stuck and slowly leak. <div class="rightans">Tap the cap in the dish to put it back on' + (t.done ? '' : ' (get the pressure right first)') + '.</div>', 'bad');
      }
      detachChuck(); stopAir();
      carPhase();
    }

    /* ---- dial readout ---- */
    function drawDial(digital) {
      var g = mk('g', {}, svg), w = DIAL.r * 2;
      lbl(DIAL.x, 52, 'GAUGE READING', 'air-lbl', 'middle', g);
      if (digital) {   /* her digital gauge, big; number drawn in its blank display */
        var x0 = DIAL.x - 99, y0 = 70, k = 0.9;
        mk('image', { href: IMG + 'digital-gauge.png', x: x0, y: y0, width: 240 * k, height: 330 * k }, g);
        var dt = mk('text', { x: x0 + (44 + 153 / 2) * k, y: y0 + (45 + 82 / 2) * k + 17, 'text-anchor': 'middle', style: 'font:800 50px ui-monospace,Menlo,monospace;fill:#0b3140' }, g);
        var rd2 = mk('text', { x: DIAL.x, y: 420, 'text-anchor': 'middle', class: 'plbl' }, g);
        return { digital: true, screen: dt, txt: rd2, val: 0 };
      }
      /* her 0-60 dial face + needle (needle turns about the center: -135 + 4.5 x psi) */
      mk('image', { href: IMG + 'gauge-face.png', x: DIAL.x - DIAL.r, y: DIAL.y - DIAL.r, width: w, height: w }, g);
      var nd = mk('image', { href: IMG + 'gauge-needle.png', x: DIAL.x - DIAL.r, y: DIAL.y - DIAL.r, width: w, height: w, transform: 'rotate(-135 ' + DIAL.x + ' ' + DIAL.y + ')' }, g);
      var rd = mk('text', { x: DIAL.x, y: DIAL.y + DIAL.r + 62, 'text-anchor': 'middle', class: 'plbl' }, g);
      return { needle: nd, txt: rd, val: 0 };
    }
    function setDial(v, anim) {
      var d = st.dial, from = d.val, to = v === null ? 0 : v, t0 = performance.now();
      d.txt.textContent = v === null ? '— psi' : v + ' psi';
      if (d.digital) {
        if (!anim || v === null) { d.screen.textContent = v === null ? '' : v + '.0'; d.val = to; return; }
        (function count(now) { var k = Math.min(1, (now - t0) / 650); d.screen.textContent = (Math.round((from + (to - from) * k) * 2) / 2).toFixed(1); if (k < 1) requestAnimationFrame(count); else { d.screen.textContent = v + '.0'; d.val = to; } })(t0);
        return;
      }
      function put(x) { d.needle.setAttribute('transform', 'rotate(' + (-135 + 4.5 * Math.min(60, x)) + ' ' + DIAL.x + ' ' + DIAL.y + ')'); }
      if (!anim) { d.val = to; return put(to); }
      (function step(now) { var k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 3); put(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else d.val = to; })(t0);
    }

    /* ---- gauge ---- */
    function placeGauge(x, y) { st.g.x = x; st.g.y = y; st.gauge.setAttribute('transform', 'translate(' + (x - st.gd.a[0]) + ',' + (y - st.gd.a[1]) + ')'); }
    function animTo(place, obj, to, cb) {
      var from = [obj.x, obj.y], t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); place(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(step); else if (cb) cb(); })(t0);
    }
    function nearValve(x, y) { var v = valvePt(); return Math.hypot(v.x - x, v.y - y) < 85; }
    function showRing(on, near) { var v = valvePt(); st.ring.setAttribute('cx', v.x); st.ring.setAttribute('cy', v.y); st.ring.setAttribute('class', 'air-ring' + (on ? ' on' : '') + (near ? ' near' : '')); }
    function dragGauge() {
      var grab = null;
      st.gauge.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.g.on || st.c.on || st.cur.done) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - st.g.x, p.y - st.g.y]; grab.p0 = [p.x, p.y]; grab.moved = false;
        st.gauge.classList.add('drag'); svg.appendChild(st.gauge); svg.appendChild(st.fx); st.gauge.setPointerCapture(ev.pointerId);
        showRing(true, false);
      });
      st.gauge.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev);
        if (!grab.moved) { if (Math.hypot(p.x - grab.p0[0], p.y - grab.p0[1]) < 8) return; grab.moved = true; }
        placeGauge(p.x - grab[0], p.y - grab[1]); showRing(true, nearValve(st.g.x, st.g.y));
      });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; st.gauge.classList.remove('drag'); showRing(false, false);
        if (!g0.moved) {   /* a tap puts the gauge on the valve (for students who can't drag) */
          if (st.cur.cap) return say('The valve cap is still on. Tap the cap to take it off first.', 'bad');
          return readGauge();
        }
        if (!nearValve(st.g.x, st.g.y)) return animTo(placeGauge, st.g, st.ghome);
        if (st.cur.cap) { animTo(placeGauge, st.g, st.ghome); return say('The valve cap is still on. Tap the cap to take it off first.', 'bad'); }
        readGauge();
      }
      st.gauge.addEventListener('pointerup', up); st.gauge.addEventListener('pointercancel', up);
    }
    function readGauge() {
      detachChuck();
      var t = st.cur, v = valvePt();
      st.g.on = true; placeGauge(v.x, v.y); F.noise(0.08, 0.12, 5000);
      t.read = Math.round(t.p); t.fresh = true;
      setDial(t.read, true);
      if (st.gscreen) st.gscreen.textContent = t.read + '.0';
      say('<b>The gauge reads ' + t.read + ' psi.</b> Compare it to the door sticker on your note card.', 'good', 'The gauge reads ' + t.read + ' psi. Compare it to the door sticker on your note card.');
      tireStep();
      later(function () { st.g.on = false; if (st.gscreen) st.gscreen.textContent = ''; animTo(placeGauge, st.g, st.ghome); }, 1300);
    }

    /* ---- air chuck (hold to fill) ---- */
    function placeChuck(x, y, rot) {
      st.c.x = x; st.c.y = y; st.c.rot = rot || 0;
      var r = st.c.rot * Math.PI / 180;
      st.chuck.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + st.c.rot + ')');
      var hx = x + 170 * CS * Math.cos(r), hy = y + 170 * CS * Math.sin(r);   /* her hose exit (176,55) */
      st.hose.setAttribute('d', 'M ' + hx + ',' + hy + ' C ' + (hx + 160) + ',' + (hy + 40) + ' 1430,700 1500,608');
    }
    function dragChuck() {
      var grab = null, hinted = false;
      st.chuck.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.g.on || st.cur.done) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - st.c.x, p.y - st.c.y]; grab.p0 = [p.x, p.y]; grab.moved = false; grab.att = st.c.att; hinted = false;
        st.chuck.classList.add('drag'); svg.appendChild(st.hose); svg.appendChild(st.chuck); svg.appendChild(st.fx); st.chuck.setPointerCapture(ev.pointerId);
        if (!st.c.att) showRing(true, false);
      });
      st.chuck.addEventListener('pointermove', function (ev) {
        if (!grab || st.busy) return; var p = toSvg(ev), x = p.x - grab[0], y = p.y - grab[1], v = valvePt();
        if (!grab.moved) {
          if (Math.hypot(p.x - grab.p0[0], p.y - grab.p0[1]) < 8) return;
          grab.moved = true;
          if (st.c.att) { st.c.att = false; holdBtn(false); showRing(true, false); }
        }
        if (st.c.on) { if (Math.hypot(x - v.x, y - v.y) < 110) return; stopAir(); }
        placeChuck(x, y);
        var near = nearValve(x, y); showRing(true, near);
        if (!near) return;
        if (st.cur.cap) { if (!hinted) { hinted = true; say('The valve cap is still on. Tap the cap to take it off first.', 'bad'); } return; }
        if (st.cur.read === null) { if (!hinted) { hinted = true; say('<b>Check it first.</b> Use the gauge before you add air, so you know how much it needs.', 'bad'); } return; }
        st.c.on = true; placeChuck(v.x, v.y, 45); showRing(false, false); startAir();
      });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; st.chuck.classList.remove('drag'); showRing(false, false);
        if (!g0.moved) { if (g0.att) { detachChuck(); fb.innerHTML = ''; tireStep(); } else attachChuck(); return; }
        stopAir(); animTo(placeChuck, st.c, CHOME);
      }
      st.chuck.addEventListener('pointerup', up); st.chuck.addEventListener('pointercancel', up);
    }
    /* tap the chuck: it clamps on the valve; then hold the button to fill (for students who can't drag) */
    function attachChuck() {
      if (st.cur.cap) { animTo(placeChuck, st.c, CHOME); return say('The valve cap is still on. Tap the cap to take it off first.', 'bad'); }
      if (st.cur.read === null) { animTo(placeChuck, st.c, CHOME); return say('<b>Check it first.</b> Use the gauge before you add air, so you know how much it needs.', 'bad'); }
      var v = valvePt(); st.c.att = true; placeChuck(v.x, v.y, 45); sfx.click();
      holdBtn(true);
      say('<b>Chuck on the valve.</b> Press and hold <b>Hold to fill</b> to add air. Let go to stop. Tap the chuck to take it off.', '', 'Chuck on the valve. Press and hold Hold to fill to add air. Let go to stop. Tap the chuck to take it off.');
      tireStep();
    }
    function detachChuck() {
      if (!st.c || !st.c.att) return;
      st.c.att = false; holdBtn(false); stopAir(); animTo(placeChuck, st.c, CHOME);
    }
    function holdBtn(on) {
      if (st.holdG) { st.holdG.remove(); st.holdG = null; }
      if (!on) return;
      var g = st.holdG = mk('g', { class: 'air-hold', role: 'button', tabindex: 0, 'aria-label': 'Hold to fill' }, svg);
      mk('rect', { x: 1110, y: 800, width: 330, height: 96, rx: 48, fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 4 }, g);
      mk('text', { x: 1275, y: 860, 'text-anchor': 'middle' }, g).textContent = '⬆ Hold to fill';
      var holding = false;
      function down() {
        if (holding || st.busy || !st.c.att || st.airOn || st.cur.done) return;
        holding = true; g.classList.add('on'); st.c.on = true; startAir();
      }
      function up() { if (!holding) return; holding = false; g.classList.remove('on'); stopAir(); }
      g.addEventListener('pointerdown', function (ev) { ev.preventDefault(); F.audio(); try { g.setPointerCapture(ev.pointerId); } catch (e) {} down(); });
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); g.addEventListener('lostpointercapture', up);
      g.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(); } });
      g.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') up(); });
    }
    function airLoop(rate) {
      var last = performance.now(), hiss = 0;
      st.airOn = true; st.airRate = rate;
      (function step(now) {
        if (!st.airOn || st.phase !== 'tire') return;
        var dt = Math.min(0.1, (now - last) / 1000); last = now;
        var t = st.cur; t.p = Math.max(0, t.p + rate * dt); t.fresh = false;
        hiss += dt; if (hiss > 0.13) { hiss = 0; F.noise(0.14, rate > 0 ? 0.1 : 0.07, rate > 0 ? 2600 : 6000); }
        if (rate > 0 && t.p > t.max + 0.5 && !st.warnedMax) { st.warnedMax = true; say('<b>⚠️ Stop! That’s past the MAX printed on the tire (' + t.max + ' psi).</b> Let go of the chuck!', 'bad'); showStep('Too much air! Let go of the chuck now.'); }
        if (rate > 0 && t.p > t.max + 1) { if (Math.floor(t.p) !== st.creak) { st.creak = Math.floor(t.p); F.tone(70 + rnd(0, 30), 0.25, 0.15, 'sawtooth'); } }
        updateTire();
        if (rate > 0 && t.p >= t.max + 3) return overMax();
        requestAnimationFrame(step);
      })(last);
    }
    function startAir() { fb.innerHTML = ''; st.warnedMax = false; st.lever.setAttribute('transform', 'rotate(9 56 36)'); airLoop(2.6); tireStep(); }
    function stopAir() {
      if (st.lever) st.lever.removeAttribute('transform');
      if (st.airOn) { st.airOn = false; tireStep(); }
      if (st.c && st.c.on) { st.c.on = false; }
    }
    function pinHold() {
      var holding = false, puff = null;
      st.valveHit.addEventListener('pointerdown', function (ev) {
        var t = st.cur; if (st.busy || t.cap || st.g.on || st.c.on || t.done) return;
        if (t.read === null) return say('<b>Check it first.</b> Use the gauge before you let any air out.', 'bad');
        ev.preventDefault(); ev.stopPropagation(); F.audio();
        detachChuck();
        st.valveHit.setPointerCapture(ev.pointerId); holding = true;
        st.pin.setAttribute('r', 2);
        var v = valvePt();
        puff = mk('g', { transform: 'translate(' + v.x + ',' + v.y + ') rotate(45)' }, st.fx);
        var rel = mk('image', { href: IMG + 'air-release-effect.png', x: 0, y: -72, width: 188, height: 144 }, puff);   /* her streaks, narrow end at the pin */
        if (!RM) rel.animate([{ opacity: 0.55, transform: 'scale(.85)' }, { opacity: 1, transform: 'scale(1.08)' }, { opacity: 0.55, transform: 'scale(.85)' }], { duration: 260, iterations: Infinity });
        fb.innerHTML = '';
        airLoop(-1.7); tireStep();
      });
      function up() { if (!holding) return; holding = false; st.pin.setAttribute('r', 3.5); if (puff) puff.remove(); stopAir(); }
      st.valveHit.addEventListener('pointerup', up); st.valveHit.addEventListener('pointercancel', up);
    }

    /* ---- over the max: the air shuts off with a clear warning (no fake burst number) ---- */
    function overMax() {
      var t = st.cur; st.airOn = false; st.c.on = false;
      if (st.lever) st.lever.removeAttribute('transform');
      st.overs++; oops();
      var wrap = svg.closest('.simwrap');
      if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      F.tone(90, 0.4, 0.2, 'square');
      try { st.chuck.dispatchEvent(new PointerEvent('pointerup')); } catch (e) { animTo(placeChuck, st.c, CHOME); }
      detachChuck();
      say('<b>⚠️ Stop! The tire is over its MAX (' + t.max + ' psi).</b> The max on the sidewall is a safety limit, not a target. Over it, the ride is hard, the tire grips less, and the tire can be damaged. Way too much air can make a tire fail. <div class="rightans">Let air out: hold the valve pin until the gauge reads the door sticker number (' + t.target + ' psi). Then re-check with the gauge.</div>', 'bad');
      showStep('Over the max! Hold the valve pin to let air out.');
    }

    /* ================= end ================= */
    function finish() {
      st.phase = 'done';
      var wrap = svg.closest('.simwrap'); F.sfx.vroom();
      st.carG.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,-1100px)' }], { duration: 1800, easing: 'ease-in', fill: 'forwards' });
      showStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:air', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 All five tires are set!</b> Mistakes: ' + st.mistakes + (st.overs ? ', times over the max: ' + st.overs : '') + '. <div class="rightans"><b>The steps:</b> check the tires cold. Use the number on the driver’s door sticker, not the max on the tire. Cap off, gauge on, read it. Add air in short bursts (or press the valve pin to let air out). Re-check with the gauge. Cap back on. Do all four tires and the spare.</div>', 'good');
      buttons([['Do it again', reset, true]]);
      nextOn(allBtns());
    }

    function reset() {
      ui.stopTalk(); clearTimers();
      if (st) { st.airOn = false; }
      st = { phase: 'hot', mistakes: 0, overs: 0, know: {}, tires: {}, busy: false };
      /* starting pressures: two low, one high, one already right (shuffled); the spare is low */
      var plan = ['low', 'low2', 'high', 'ok'].sort(function () { return Math.random() - 0.5; });
      TDEF.forEach(function (d, i) {
        var target = STICK[d.kind], p;
        if (d.kind === 'spare') p = Math.round(rnd(41, 49));
        else p = { low: Math.round(rnd(22, 27)), low2: Math.round(rnd(27, 30)), high: target + Math.round(rnd(4, 6)), ok: target }[plan[i]];
        st.tires[d.id] = { id: d.id, def: d, name: d.name, kind: d.kind, target: target, max: d.kind === 'spare' ? 60 : 44, p: p, start: p, cap: true, read: null, fresh: false, done: false };
      });
      svg.onpointerdown = null;
      fb.innerHTML = ''; act.innerHTML = '';
      hotPhase();
    }
    reset();
  };
})();
