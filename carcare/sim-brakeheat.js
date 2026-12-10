/* asl.cool/carcare: Brake energy lab (2026-12-09).
   Side view of a car, a close-up of the front brake rotor, and a distance ruler. Set speed, load and road, press Drive,
   then press and HOLD the brake pedal. Brakes turn kinetic energy (1/2 m v^2) into heat: the rotor glows gray -> dull red -> orange.
   Four experiments, each with a prediction first: double the speed (about 4x the distance), loaded vs empty, wet vs dry,
   and riding the brakes down a mountain (brake fade), which ends with a decision: keep riding the brakes (crash) or lower gear + cool off.
   Art: the teacher's batch 18 rotor, caliper, heat-glow and pedal sprites (img/sim/brakeheat-*.png).
   Braking distance = mph^2 / (30 x friction): dry 0.7, wet 0.4. Loaded = 1.5x the mass (1.5x the heat, ~15% longer stop). */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'brakeheat', unit: 'brakes', icon: '🔥', title: 'Brake energy lab', sub: 'Brake from different speeds. Watch the rotor heat up and measure the stop.' });

  function css() {
    if (document.getElementById('brakeheat-css')) return;
    var s = document.createElement('style'); s.id = 'brakeheat-css';
    s.textContent =
      '.brakeheat-lbl{font:800 26px system-ui,sans-serif;fill:#eef0fa}.brakeheat-sm{font:700 23px system-ui,sans-serif;fill:#c9d0e6}' +
      '.brakeheat-dk{font:700 20px system-ui,sans-serif;fill:#2a2f45}.brakeheat-num{font:800 54px ui-monospace,Menlo,monospace;fill:#e8f6ff}' +
      '.brakeheat-flag{font:800 21px system-ui,sans-serif}.brakeheat-big{font:900 84px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke}' +
      '.brakeheat-pedal{cursor:pointer}.brakeheat-pedal.wait .brakeheat-pad{animation:brakeheatpulse 1s ease-in-out infinite}@keyframes brakeheatpulse{50%{stroke-opacity:1}}' +
      '.brakeheat-ctl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:10px 0;padding:10px 12px;background:var(--card2);border:1px solid var(--line);border-radius:12px}' +
      '.brakeheat-ctl label{display:flex;align-items:center;gap:8px;font-weight:700}.brakeheat-ctl input[type=range]{width:180px;accent-color:#f5c537}' +
      '.brakeheat-seg{display:inline-flex;border:2px solid var(--line);border-radius:10px;overflow:hidden}.brakeheat-seg button{border:0;background:transparent;padding:7px 12px;font-weight:700}' +
      '.brakeheat-seg button.on{background:var(--yellow);color:#14102b}' +
      '.brakeheat-card{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-top:10px}' +
      '.brakeheat-card h4{margin:0 0 6px;font-size:18px}.brakeheat-ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}' +
      '.brakeheat-ch button{padding:10px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card);font-weight:700;text-align:left}.brakeheat-ch button:hover{border-color:var(--purple)}' +
      '.brakeheat-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.brakeheat-tbl td,.brakeheat-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left}' +
      '@media (prefers-reduced-motion:reduce){.brakeheat-pedal.wait .brakeheat-pad{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.brakeheat = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var MU = { dry: 0.7, wet: 0.4 }, MASS = { empty: 1, loaded: 1.5 }, LOADGRIP = 0.87; /* loaded: brakes, not tires, limit: ~15% longer */
    var HEAT = 0.07; /* degrees F per mph^2 per unit mass, for one stop */
    var FADE_T = 600, GLOW_T = 900, BAR_T = 1500; /* fade can start ~600-700°F (pads vary); dull red glow ~900°F; bar runs 100 to 1,600°F */
    var AMB = 100, MAXFT = 650, RX0 = 120, RX1 = 1520, RY = 690, PXFT = (RX1 - RX0) / MAXFT;
    var PIV = [1440, 792];
    var ROAD_Y = 526, WHEELS = [[380, 470], [790, 470]], ROTOR = [1270, 246];
    var RUNCOL = ['#4ab0f5', '#f5c537', '#3ecf8e', '#f2668b', '#a685f2', '#ff8a3c'];

    var EXP = [
      { id: 'speed', title: 'Experiment 1: Speed',
        q: 'If you drive TWICE as fast, how far does it take to stop once you hit the brake?',
        ch: [['About the same distance', 0], ['About 2 times as far', 0], ['About 4 times as far', 1], ['Less far, because you’re going faster', 0]],
        runs: [{ speed: 30, load: 'empty', road: 'dry' }, { speed: 60, load: 'empty', road: 'dry' }],
        why: 'Kinetic energy = ½ × mass × speed². The speed is SQUARED. Double the speed and you get 2 × 2 = <b>4 times the energy</b>. The brakes have to turn 4 times as much energy into heat, so it takes about <b>4 times the braking distance</b>, and the rotor gets much hotter. (Before you even hit the brake, the car keeps going while you react. That <b>reaction distance</b> only doubles, so the total stopping distance is a bit less than 4 times.)' },
      { id: 'load', title: 'Experiment 2: Weight',
        q: 'The same car at 50 mph, but LOADED with people and luggage (1.5 times the weight). What happens?',
        ch: [['It stops shorter, because it’s heavier', 0], ['Nothing changes: weight doesn’t matter to brakes', 0], ['It takes longer to stop, and the brakes get hotter', 1]],
        runs: [{ speed: 50, load: 'empty', road: 'dry' }, { speed: 50, load: 'loaded', road: 'dry' }],
        why: 'Kinetic energy = ½ × <b>mass</b> × speed². 1.5 times the weight = <b>1.5 times the energy</b> to turn into heat. The brakes get hotter and the stop is longer. That’s why trucks and loaded cars need more room to stop.' },
      { id: 'wet', title: 'Experiment 3: Wet road',
        q: 'Same car, same 50 mph, but the road is WET. How does the stop change?',
        ch: [['Shorter: water cools the brakes', 0], ['About the same', 0], ['Longer', 1]],
        runs: [{ speed: 50, load: 'empty', road: 'dry' }, { speed: 50, load: 'empty', road: 'wet' }],
        why: 'Your brakes stop the wheels, but the <b>tires</b> stop the car. Water means less friction (grip) between the tires and the road, so the car slides farther. Here it’s about <b>1¾ times</b> as far. On wet roads: slow down and leave more space. ABS helps you steer, but it can’t make a wet road grippy.' },
      { id: 'fade', title: 'Experiment 4: Riding the brakes down a mountain',
        q: 'Going down a long mountain road, you brake hard again and again from 60 mph, with no time for the brakes to cool. What happens to each stop?',
        ch: [['Every stop is the same', 0], ['The stops get LONGER as the brakes get hotter', 1], ['The stops get shorter as the brakes warm up', 0]],
        runs: [{ speed: 60, load: 'empty', road: 'dry' }, { speed: 60, load: 'empty', road: 'dry', hot: 1 }, { speed: 60, load: 'empty', road: 'dry', hot: 1 }, { speed: 60, load: 'empty', road: 'dry', hot: 1 }],
        why: 'Every stop dumps more heat into the brakes, and there’s no time to cool. When pads and rotors get too hot, they can’t make as much friction: that’s <b>brake fade</b>. The pedal feels weak and the car takes longer to stop. Very hot brake fluid can even boil. <b>Pad fade</b>: the pedal stays firm, but the car won’t slow down well. <b>Fluid boil</b>: the pedal goes soft and sinks. Fade can start around <b>600–700°F</b>, depending on the pads. A rotor starts to glow <b>dull red</b> at about <b>900°F</b>, bright red around 1,200°F, and orange above about 1,500°F.' }
    ];

    box.innerHTML = '<div class="simbar"><div class="simstep" id="bhstep"></div><div class="simstats" id="bhstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="bhsvg" viewBox="0 0 1600 1000" aria-label="A car on a road, a close-up of its front brake rotor, a distance ruler and a brake pedal"></svg></div>' +
      '<div class="brakeheat-ctl" id="bhctl"></div><div id="bhcard"></div><div id="bhfb" class="simfb"></div><div class="actions" id="bhact"></div><div id="bhlog"></div>';
    var svg = document.getElementById('bhsvg'), stepEl = document.getElementById('bhstep'), stats = document.getElementById('bhstats');
    var ctl = document.getElementById('bhctl'), card = document.getElementById('bhcard'), fb = document.getElementById('bhfb'), act = document.getElementById('bhact'), logEl = document.getElementById('bhlog');
    var st, gen = 0, set = { speed: 60, load: 'empty', road: 'dry' };

    function alive() { return document.body.contains(svg); }
    function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h).replace(/<div/g, ' <div').replace(/<br>/g, '. '); return (d.textContent || '').replace(/½/g, 'one half').replace(/²/g, ' squared').replace(/1¾/g, 'one and three quarter').replace(/\s+/g, ' ').trim(); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(txt(html), 'Read'); }
    function step(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function choicesOn() { nextOn([].slice.call(card.querySelectorAll('.brakeheat-ch button'))); }
    /* set-up step: one control at a time, then Drive */
    function setupStep() {
      if (st.phase !== 'ready') return;
      var w = want(), pre = 'Run ' + (st.r + 1) + ' of ' + exp().runs.length + ': ';
      if (set.speed !== w.speed) { step(pre + 'drag Speed to ' + w.speed + ' mph, below the picture.'); return nextOn([document.getElementById('bhspd')]); }
      if (set.load !== w.load) { step(pre + 'tap ' + (w.load === 'loaded' ? 'Loaded' : 'Empty') + ', below the picture.'); return nextOn([ctl.querySelector('[data-k="load"] [data-v="' + w.load + '"]')]); }
      if (set.road !== w.road) { step(pre + 'tap ' + (w.road === 'wet' ? 'Wet' : 'Dry') + ', below the picture.'); return nextOn([ctl.querySelector('[data-k="road"] [data-v="' + w.road + '"]')]); }
      step(pre + 'tap ▶ Drive, below the picture.'); nextOn([document.getElementById('bhgo')]);
    }
    function showStats() { stats.innerHTML = '<span>Experiment ' + Math.min(st.e + 1, EXP.length) + ' of ' + EXP.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function later(fn, ms) { var my = gen; setTimeout(function () { if (alive() && my === gen) fn(); }, ms); }
    function theory(r) { return r.speed * r.speed / (30 * MU[r.road] * (r.load === 'loaded' ? LOADGRIP : 1)); }

    /* ---------- controls ---------- */
    function drawCtl() {
      ctl.innerHTML = '<label>Speed <input type="range" min="20" max="80" step="5" id="bhspd" value="' + set.speed + '"><b id="bhspdv">' + set.speed + ' mph</b></label>' +
        '<span><b>Load</b> <span class="brakeheat-seg" data-k="load"><button data-v="empty">Empty</button><button data-v="loaded">Loaded</button></span></span>' +
        '<span><b>Road</b> <span class="brakeheat-seg" data-k="road"><button data-v="dry">Dry</button><button data-v="wet">Wet</button></span></span>' +
        '<button class="btn primary" id="bhgo">▶ Drive</button>';
      var r = document.getElementById('bhspd');
      r.oninput = function () { set.speed = +r.value; document.getElementById('bhspdv').textContent = set.speed + ' mph'; setupStep(); };
      [].forEach.call(ctl.querySelectorAll('.brakeheat-seg'), function (sg) {
        [].forEach.call(sg.querySelectorAll('button'), function (b) {
          b.classList.toggle('on', set[sg.dataset.k] === b.dataset.v);
          b.onclick = function () { if (st.phase === 'cruise' || st.phase === 'brake') return; set[sg.dataset.k] = b.dataset.v; drawCtl(); scenery(set); setupStep(); };
        });
      });
      document.getElementById('bhgo').onclick = go;
    }
    function lockCtl(on) { [].forEach.call(ctl.querySelectorAll('input,button'), function (b) { b.disabled = on; }); }

    /* ---------- the scene ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="bhsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86bde8"/><stop offset="1" stop-color="#dcecf6"/></linearGradient>' +
                '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<filter id="bhblur"><feGaussianBlur stdDeviation="10"/></filter>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 440, fill: 'url(#bhsky)' }, svg);
      [[200, 120], [700, 90], [1000, 140]].forEach(function (c) { mk('ellipse', { cx: c[0], cy: c[1], rx: 90, ry: 26, fill: '#fff', opacity: 0.8 }, svg); });
      mk('rect', { x: 0, y: 440, width: 1600, height: ROAD_Y - 440, fill: '#86a95f' }, svg);
      st.roadR = mk('rect', { x: 0, y: ROAD_Y, width: 1600, height: 84, fill: '#4a4d55' }, svg);
      st.bg = mk('g', {}, svg); /* moving posts + dashes */
      st.posts = []; for (var i = 0; i < 6; i++) { var g = mk('g', {}, st.bg); mk('rect', { x: -6, y: 380, width: 12, height: 60, fill: '#e6e6e6' }, g); mk('rect', { x: -6, y: 386, width: 12, height: 8, fill: '#e0352b' }, g); st.posts.push(g); }
      st.dashes = []; for (var j = 0; j < 6; j++) st.dashes.push(mk('rect', { x: 0, y: ROAD_Y + 50, width: 120, height: 8, fill: '#f5f5f5' }, st.bg));
      st.rain = mk('g', { opacity: 0 }, svg);
      for (var k = 0; k < 40; k++) mk('line', { x1: rnd(0, 1600), y1: rnd(0, 600), x2: 0, y2: 0, stroke: '#cfe3ff', 'stroke-width': 2, opacity: 0.6 }, st.rain);
      [].forEach.call(st.rain.childNodes, function (l) { l.setAttribute('x2', +l.getAttribute('x1') - 10); l.setAttribute('y2', +l.getAttribute('y1') + 30); });
      st.car = mk('g', {}, svg); drawCar(st.car);
      rotorPanel();
      st.truck = mk('g', { opacity: 0 }, svg);
      mk('rect', { x: 0, y: 250, width: 360, height: 250, rx: 8, fill: '#d9d9de', stroke: '#6b6f7a', 'stroke-width': 4 }, st.truck);
      mk('rect', { x: 0, y: 460, width: 360, height: 30, fill: '#3a3e4a' }, st.truck);
      mk('circle', { cx: 80, cy: 500, r: 30, fill: '#1a1a1f' }, st.truck);
      mk('rect', { x: 10, y: 400, width: 30, height: 30, fill: '#ff2a2a' }, st.truck);
      st.fxTop = mk('g', {}, svg);
      ruler(); bottom();
      st.fx = mk('g', {}, svg);
      scenery(set);
    }
    function drawCar(g) {
      st.carBody = mk('g', {}, g);
      st.rack = mk('g', { opacity: 0 }, st.carBody);
      mk('rect', { x: 500, y: 250, width: 230, height: 40, rx: 12, fill: '#2b2f3a' }, st.rack);
      mk('rect', { x: 520, y: 284, width: 12, height: 10, fill: '#2b2f3a' }, st.rack); mk('rect', { x: 700, y: 284, width: 12, height: 10, fill: '#2b2f3a' }, st.rack);
      mk('path', { d: 'M255 470 L255 412 Q258 382 298 374 L430 360 L505 302 Q522 290 560 290 L700 290 Q742 292 772 322 L822 362 L878 372 Q906 380 908 412 L908 470 Z', fill: '#2f7fd6', stroke: '#1b4f8c', 'stroke-width': 4 }, st.carBody);
      mk('path', { d: 'M522 304 L700 304 Q732 306 754 330 L790 360 L455 360 Z', fill: '#bfe0f5', stroke: '#1b4f8c', 'stroke-width': 3 }, st.carBody);
      mk('rect', { x: 636, y: 300, width: 10, height: 62, fill: '#1b4f8c' }, st.carBody);
      mk('line', { x1: 640, y1: 366, x2: 640, y2: 460, stroke: '#1b4f8c', 'stroke-width': 3 }, st.carBody);
      mk('rect', { x: 880, y: 386, width: 28, height: 18, rx: 5, fill: '#fff6c2' }, st.carBody);
      st.brakeLight = mk('rect', { x: 255, y: 388, width: 20, height: 22, rx: 4, fill: '#7a1a1a' }, st.carBody);
      mk('rect', { x: 250, y: 448, width: 662, height: 18, rx: 8, fill: '#1d2433' }, st.carBody);
      st.wheels = WHEELS.map(function (w) {
        mk('circle', { cx: w[0], cy: w[1] - 4, r: 66, fill: '#151821' }, st.carBody);
        var wg = mk('g', {}, g);
        mk('circle', { cx: w[0], cy: w[1], r: 56, fill: '#1c1c20' }, wg);
        mk('circle', { cx: w[0], cy: w[1], r: 34, fill: '#c9ccd4' }, wg);
        var sp = mk('g', {}, wg);
        for (var i = 0; i < 5; i++) { var a = i * 72 * Math.PI / 180; mk('line', { x1: w[0], y1: w[1], x2: w[0] + Math.cos(a) * 30, y2: w[1] + Math.sin(a) * 30, stroke: '#7c808b', 'stroke-width': 8 }, sp); }
        mk('circle', { cx: w[0], cy: w[1], r: 8, fill: '#555' }, wg);
        return sp;
      });
    }
    function rotorPanel() {
      var g = mk('g', {}, svg), cx = ROTOR[0], cy = ROTOR[1];
      mk('rect', { x: 1060, y: 14, width: 480, height: 470, rx: 22, fill: '#14172b', stroke: '#3a3f7a', 'stroke-width': 4 }, g);
      var t = mk('text', { x: 1300, y: 50, 'text-anchor': 'middle', class: 'brakeheat-sm' }, g); t.textContent = 'Close-up: front brake rotor';
      /* the teacher's rotor, caliper and heat-glow art (320-unit wheel space, drawn at 0.95) */
      var K = 0.95, ox = cx - 160 * K, oy = cy - 160 * K;
      st.rotor = mk('g', {}, g);
      mk('image', { href: 'img/sim/brakeheat-rotor.png', x: ox, y: oy, width: 320 * K, height: 320 * K }, st.rotor);
      st.glow = mk('circle', { cx: cx, cy: cy, r: 100, fill: 'none', stroke: '#ff5a1a', 'stroke-width': 76, opacity: 0, 'pointer-events': 'none', style: 'mix-blend-mode:multiply' }, g);
      st.glowBlur = mk('image', { href: 'img/sim/brakeheat-glow.png', x: cx - 180 * K, y: cy - 180 * K, width: 360 * K, height: 360 * K, opacity: 0, 'pointer-events': 'none' }, g);
      /* caliper (does not spin): its mount sits on the rotor's caliper mount */
      var mx = ox + 290 * K, my = oy + 160 * K;
      st.caliper = mk('image', { href: 'img/sim/brakeheat-caliper.png', x: mx - 12 * K, y: my - 104 * K, width: 125 * K, height: 208 * K }, g);
      var cl = mk('text', { x: mx + 48, y: my - 112, 'text-anchor': 'middle', class: 'brakeheat-sm' }, g); cl.textContent = 'caliper';
      st.smoke = mk('g', {}, g);
      st.tempT = mk('text', { x: 1300, y: 456, 'text-anchor': 'middle', class: 'brakeheat-lbl' }, g);
    }
    function ruler() {
      var g = mk('g', {}, svg);
      mk('rect', { x: 0, y: 600, width: 1600, height: 170, fill: '#1b1e3a' }, g);
      var t = mk('text', { x: 20, y: 762, class: 'brakeheat-sm' }, g); t.textContent = 'Braking distance in feet, measured from where you hit the brake';
      mk('line', { x1: RX0, y1: RY, x2: RX1, y2: RY, stroke: '#c9d0e6', 'stroke-width': 4 }, g);
      for (var f = 0; f <= MAXFT; f += 50) {
        var x = RX0 + f * PXFT; mk('line', { x1: x, y1: RY, x2: x, y2: RY + (f % 100 ? 12 : 22), stroke: '#c9d0e6', 'stroke-width': 3 }, g);
        if (f % 100 === 0) { var l = mk('text', { x: x, y: RY + 44, 'text-anchor': 'middle', class: 'brakeheat-sm' }, g); l.textContent = f; }
      }
      mk('path', { d: 'M' + (RX0 - 10) + ' ' + (RY - 4) + ' l10 -40 l10 40 z', fill: '#ff8a1c' }, g);
      st.flags = mk('g', {}, g);
      st.marker = mk('g', {}, g);
      mk('rect', { x: -28, y: RY - 30, width: 30, height: 18, rx: 5, fill: '#2f7fd6' }, st.marker);
      mk('rect', { x: -22, y: RY - 42, width: 18, height: 14, rx: 4, fill: '#2f7fd6' }, st.marker);
      st.marker.setAttribute('transform', 'translate(' + RX0 + ',0)');
      st.truckM = mk('g', { opacity: 0 }, g);
      mk('rect', { x: 0, y: RY - 44, width: 26, height: 40, fill: '#d9d9de' }, st.truckM);
    }
    function bottom() {
      var g = mk('g', {}, svg);
      mk('rect', { x: 0, y: 770, width: 1600, height: 230, fill: '#10122a' }, g);
      var a = mk('text', { x: 40, y: 820, class: 'brakeheat-sm' }, g); a.textContent = 'SPEED';
      st.spd = mk('text', { x: 40, y: 890, class: 'brakeheat-num' }, g);
      var b = mk('text', { x: 360, y: 820, class: 'brakeheat-sm' }, g); b.textContent = 'BRAKING DISTANCE';
      st.dist = mk('text', { x: 360, y: 890, class: 'brakeheat-num' }, g);
      var c = mk('text', { x: 760, y: 820, class: 'brakeheat-sm' }, g); c.textContent = 'ROTOR HEAT';
      mk('rect', { x: 760, y: 840, width: 420, height: 40, rx: 10, fill: '#22264a', stroke: '#3a3f7a', 'stroke-width': 3 }, g);
      st.heatBar = mk('rect', { x: 764, y: 844, width: 0, height: 32, rx: 8, fill: '#ff8a1c' }, g);
      var FX = 764 + (FADE_T - AMB) / BAR_T * 412; /* the fade mark sits where the bar reaches FADE_T */
      mk('line', { x1: FX, y1: 834, x2: FX, y2: 886, stroke: '#ffcf33', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g);
      var fl = mk('text', { x: FX + 6, y: 910, class: 'brakeheat-sm', style: 'font-size:20px' }, g); fl.textContent = 'fade can start (~600°F)';
      st.note = mk('text', { x: 40, y: 960, class: 'brakeheat-sm' }, g);
      /* the pedal */
      st.pedal = mk('g', { class: 'brakeheat-pedal', tabindex: 0, role: 'button', 'aria-label': 'Brake pedal: press and hold' }, svg);
      mk('rect', { x: 1240, y: 780, width: 340, height: 210, rx: 18, fill: '#1b1e3a', stroke: '#3a3f7a', 'stroke-width': 3 }, st.pedal);
      /* her pedal sprite (140 x 250 units, pivot 92,22), drawn at 0.72 and swung about the pivot */
      var PK = 0.72;
      st.pedalImg = mk('image', { href: 'img/sim/brakeheat-pedal.png', x: PIV[0] - 92 * PK, y: PIV[1] - 22 * PK, width: 140 * PK, height: 250 * PK }, st.pedal);
      mk('rect', { x: PIV[0] - 92 * PK + 10, y: PIV[1] - 22 * PK + 158 * PK, width: 130 * PK, height: 88 * PK, rx: 12, class: 'brakeheat-pad', fill: 'none', stroke: '#ffcf33', 'stroke-opacity': 0, 'stroke-width': 6 }, st.pedal);
      var pl = mk('text', { x: 1410, y: 975, 'text-anchor': 'middle', class: 'brakeheat-lbl', 'pointer-events': 'none' }, st.pedal); pl.textContent = 'BRAKE (hold)';
      st.pedal.addEventListener('pointerdown', function (e) { e.preventDefault(); F.audio(); try { st.pedal.setPointerCapture(e.pointerId); } catch (x) {} press(true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { st.pedal.addEventListener(n, function () { press(false); }); });
      st.pedal.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(true); } });
      st.pedal.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') press(false); });
    }
    function scenery(cfg) {
      if (!st || !st.rack) return;
      st.look = cfg;
      st.rack.setAttribute('opacity', cfg.load === 'loaded' ? 1 : 0);
      st.roadR.setAttribute('fill', cfg.road === 'wet' ? '#2f3239' : '#4a4d55');
      st.rain.setAttribute('opacity', cfg.road === 'wet' ? 1 : 0);
    }
    /* real glow colors: dull red from about 900°F, bright red about 1,200°F, orange above about 1,500°F */
    function heatColor(T) {
      if (T < GLOW_T) return null;
      if (T < 1200) return ['#7a1205', 0.25 + (T - GLOW_T) / 300 * 0.3];
      if (T < 1500) return ['#c8250c', 0.55 + (T - 1200) / 300 * 0.3];
      return ['#ff6a1a', 0.9];
    }
    function fade(T) { return T <= FADE_T ? 1 : Math.max(0.4, 1 - (T - FADE_T) / 700 * 0.55); }
    function heatWord(T) { return T < 300 ? 'cool' : T < FADE_T ? 'warm' : T < GLOW_T ? 'HOT: fade starting' : T < 1200 ? 'GLOWING dull red: brakes fading' : T < 1500 ? 'GLOWING bright red: bad brake fade!' : 'GLOWING orange: bad brake fade!'; }

    /* ---------- physics loop ---------- */
    var last = 0;
    function frame(now) {
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      var mph = st.v, fts = mph * 1.4667;
      if (st.phase === 'brake' || st.phase === 'coast') {
        var cfg = st.run, mu = MU[cfg.road] * (cfg.load === 'loaded' ? LOADGRIP : 1);
        var a = st.braking ? 32.2 * mu * fade(st.T) : 32.2 * 0.04; /* ft/s^2; coasting = a little engine drag */
        var nf = Math.max(0, fts - a * dt), nm = nf / 1.4667;
        st.dist += (fts + nf) / 2 * dt;
        if (st.braking) st.T += HEAT * MASS[cfg.load] * (mph * mph - nm * nm);
        st.v = nm; mph = nm; fts = nf;
        if (st.truckAt && st.dist >= st.truckAt - 1) return crash();
        if (nm <= 0.05) { st.v = 0; stopped(); }
      }
      st.T += (AMB - st.T) * dt * (st.phase === 'cool' ? 0.6 : 0.012);
      /* draw */
      if (!RM) {
        st.scroll = (st.scroll + fts * dt * 14) % 1600;
        st.posts.forEach(function (p, i) { var x = ((i * 300 - st.scroll * 0.6) % 1800 + 1800) % 1800 - 100; p.setAttribute('transform', 'translate(' + x + ',0)'); });
        st.dashes.forEach(function (d, i) { var x = ((i * 320 - st.scroll) % 1920 + 1920) % 1920 - 160; d.setAttribute('x', x); });
        st.wAng = (st.wAng + mph * dt * 14) % 360; st.rAng = (st.rAng + mph * dt * 9) % 360;
        st.wheels.forEach(function (w, i) { w.setAttribute('transform', 'rotate(' + st.wAng + ' ' + WHEELS[i][0] + ' ' + WHEELS[i][1] + ')'); });
        st.rotor.setAttribute('transform', 'rotate(' + st.rAng + ' ' + ROTOR[0] + ' ' + ROTOR[1] + ')');
        if (st.look && st.look.road === 'wet') [].forEach.call(st.rain.childNodes, function (l, i) { var y = ((now / 2 + i * 97) % 640) - 40; l.setAttribute('y1', y); l.setAttribute('y2', y + 30); });
      } else {
        st.posts.forEach(function (p, i) { p.setAttribute('transform', 'translate(' + (i * 300 + 60) + ',0)'); });
        st.dashes.forEach(function (d, i) { d.setAttribute('x', i * 320); });
      }
      var pitch = st.braking && st.v > 0.5 ? 1.6 : 0, sq = st.look && st.look.load === 'loaded' ? 6 : 0;
      st.carBody.setAttribute('transform', 'translate(0,' + sq + ') rotate(' + pitch + ' 580 470)');
      st.brakeLight.setAttribute('fill', st.braking ? '#ff2a2a' : '#7a1a1a');
      var hc = heatColor(st.T);
      st.glow.setAttribute('opacity', hc ? Math.min(0.6, hc[1]) : 0); if (hc) st.glow.setAttribute('stroke', hc[0]);
      st.glowBlur.setAttribute('opacity', Math.max(0, Math.min(1, (st.T - GLOW_T) / 600)));
      st.pedalImg.setAttribute('transform', st.braking ? 'rotate(-14 ' + PIV[0] + ' ' + PIV[1] + ')' : '');
      st.tempT.textContent = 'Rotor: ' + Math.round(st.T) + '°F  (' + heatWord(st.T) + ')';
      st.tempT.setAttribute('fill', st.T > GLOW_T ? '#ffb38a' : st.T > FADE_T ? '#ffd27a' : '#eef0fa');
      st.heatBar.setAttribute('width', Math.max(0, Math.min(412, (st.T - AMB) / BAR_T * 412)));
      st.heatBar.setAttribute('fill', st.T > GLOW_T ? '#ff4b2b' : st.T > FADE_T ? '#ff8a1c' : '#f5c537');
      st.spd.textContent = Math.round(st.v) + ' mph';
      st.dist.textContent = (st.phase === 'brake' || st.phase === 'coast' || st.phase === 'stopped') ? Math.round(st.dist) + ' ft' : '-';
      st.marker.setAttribute('transform', 'translate(' + (RX0 + Math.min(MAXFT, st.dist) * PXFT) + ',0)');
      if (st.truckAt) {
        var gap = st.truckAt - st.dist, tx = 912 + gap * 40;
        st.truck.setAttribute('opacity', tx < 1700 ? 1 : 0); st.truck.setAttribute('transform', 'translate(' + tx + ',0)');
      }
      st.smokeT -= dt;
      if (st.T > 850 && st.smokeT <= 0 && st.v > 1) { st.smokeT = RM ? 0.6 : 0.18; smokePuff(); }
    }
    function smokePuff() {
      var x = ROTOR[0] + rnd(110, 170), y = ROTOR[1] + rnd(-60, 60), p = mk('circle', { cx: x, cy: y, r: rnd(10, 18), fill: '#d8d8de', opacity: 0.5 }, st.smoke);
      if (RM) return setTimeout(function () { p.remove(); }, 700);
      var an = p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 0.6 }, { transform: 'translate(' + rnd(-20, 30) + 'px,' + rnd(-160, -100) + 'px) scale(3)', opacity: 0 }], { duration: 1400, fill: 'forwards' });
      an.onfinish = function () { p.remove(); };
    }
    function startLoop() { var my = ++gen; last = 0; requestAnimationFrame(function f(t) { if (!alive() || my !== gen) return; frame(t); requestAnimationFrame(f); }); }

    /* ---------- runs ---------- */
    function exp() { return EXP[st.e]; }
    function want() { return exp().runs[st.r]; }
    function wantText(w) { return w.speed + ' mph, ' + (w.load === 'loaded' ? 'Loaded' : 'Empty') + ', ' + (w.road === 'wet' ? 'Wet' : 'Dry'); }
    function go() {
      if (st.phase !== 'ready') return;
      var w = want();
      if (set.speed !== w.speed || set.load !== w.load || set.road !== w.road) {
        var miss = [];
        if (set.speed !== w.speed) miss.push('drag the Speed slider to ' + w.speed + ' mph');
        if (set.load !== w.load) miss.push('tap ' + (w.load === 'loaded' ? 'Loaded' : 'Empty'));
        if (set.road !== w.road) miss.push('tap ' + (w.road === 'wet' ? 'Wet' : 'Dry'));
        setupStep(); return say('Set up the test first: ' + miss.join(', ') + '. A fair test changes only one thing at a time.', 'bad');
      }
      F.audio(); fb.innerHTML = '';
      st.run = { speed: w.speed, load: w.load, road: w.road, hot: w.hot };
      if (!w.hot) st.T = AMB;
      scenery(st.run); lockCtl(true);
      st.v = w.speed; st.dist = 0; st.braking = false; st.phase = 'cruise';
      st.pedal.classList.add('wait');
      F.tone(70, 0.8, 0.08, 'sawtooth');
      step('Press and HOLD the BRAKE pedal until the car stops.'); nextOn([st.pedal]);
      st.pedal.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function press(on) {
      if (on) {
        if (st.phase === 'cruise') { st.phase = 'brake'; st.braking = true; st.pedal.classList.remove('wait'); squeal(); step('Keep HOLDING the brake until the car stops.'); return; }
        if (st.phase === 'coast') { st.phase = 'brake'; st.braking = true; fb.innerHTML = ''; step('Keep HOLDING the brake until the car stops.'); return; }
        if (st.phase === 'ready' || st.phase === 'idle') return say('The car is parked. Set the controls, press ▶ Drive, then use the brake.', '');
        return;
      }
      if (st.braking && st.phase === 'brake' && !st.truckAt) { st.braking = false; st.phase = 'coast'; step('Press and HOLD the BRAKE pedal again!'); say('Keep HOLDING the brake until the car stops! (Press it again.)', 'bad'); }
    }
    function squeal() { if (st.run && st.run.speed >= 40) F.noise(0.5, 0.06, 3000); }
    function stopped() {
      st.phase = 'stopped'; st.braking = false; sfx.click();
      if (st.truckAt) { st.truckAt = 0; st.truck.setAttribute('opacity', 0); say('You stopped just short of the traffic. Lucky! Brakes this hot can fail completely.', 'bad'); st.phase = 'decide'; return fadeDecision2(); }
      lockCtl(false);
      var r = st.run, n = st.runs.length;
      var rec = { speed: r.speed, load: r.load, road: r.road, dist: Math.round(st.dist), T: Math.round(st.T), e: st.e, col: RUNCOL[n % RUNCOL.length] };
      st.runs.push(rec); st.expRuns.push(rec); flag(rec); table();
      st.r++;
      if (exp().id === 'fade' && st.r >= exp().runs.length) return fadeDecision();
      if (st.r >= exp().runs.length) return results();
      st.phase = 'ready';
      var w = want();
      say('<b>Stopped in ' + rec.dist + ' feet.</b> The rotor is at ' + rec.T + '°F.' + (w.hot ? ' No time to cool: next stop right away.' : ''), 'good');
      setupStep();
    }
    function flag(rec) {
      var x = RX0 + Math.min(MAXFT, rec.dist) * PXFT, k = st.expRuns.length - 1, y = RY - 30 - (k % 3) * 24;
      mk('line', { x1: x, y1: y + 6, x2: x, y2: RY, stroke: rec.col, 'stroke-width': 4 }, st.flags);
      var t = mk('text', { x: x + (x > 1300 ? -6 : 6), y: y + 4, 'text-anchor': x > 1300 ? 'end' : 'start', class: 'brakeheat-flag', fill: rec.col }, st.flags);
      t.textContent = rec.speed + ' mph' + (rec.load === 'loaded' ? ' loaded' : '') + (rec.road === 'wet' ? ' wet' : '') + ': ' + rec.dist + ' ft' + (rec.dist > MAXFT ? ' →' : '');
    }
    function table() {
      if (!st.runs.length) { logEl.innerHTML = ''; return; }
      logEl.innerHTML = '<div class="brakeheat-card"><h4>Your test runs</h4><table class="brakeheat-tbl"><tr><th>Run</th><th>Speed</th><th>Load</th><th>Road</th><th>Braking distance</th><th>Rotor after</th></tr>' +
        st.runs.map(function (r, i) { return '<tr><td><span style="color:' + r.col + '">■</span> ' + (i + 1) + '</td><td>' + r.speed + ' mph</td><td>' + r.load + '</td><td>' + r.road + '</td><td><b>' + r.dist + ' ft</b></td><td>' + r.T + '°F</td></tr>'; }).join('') + '</table></div>';
    }

    /* ---------- experiments ---------- */
    function startExp() {
      var E = exp(); st.r = 0; st.expRuns = []; st.flags.innerHTML = ''; st.T = AMB; st.phase = 'predict'; st.dist = 0; st.truckAt = 0;
      st.truck.setAttribute('opacity', 0); st.truckM.setAttribute('opacity', 0);
      fb.innerHTML = ''; act.innerHTML = ''; lockCtl(true);
      step(E.q + ' Pick a prediction below.');
      var order = E.ch.map(function (c, i) { return i; }).sort(function () { return Math.random() - 0.5; });
      card.innerHTML = '<div class="brakeheat-card"><h4>🔮 ' + ui.esc(E.title) + '</h4>' + ui.esc(E.q) + ' ' + ui.sayBtn(E.q + ' ' + order.map(function (i, n) { return 'Choice ' + (n + 1) + ': ' + E.ch[i][0] + '.'; }).join(' '), 'Read') +
        '<div class="brakeheat-ch">' + order.map(function (i) { return '<button data-i="' + i + '">' + ui.esc(E.ch[i][0]) + '</button>'; }).join('') + '</div></div>';
      choicesOn();
      [].forEach.call(card.querySelectorAll('.brakeheat-ch button'), function (b) {
        b.onclick = function () {
          st.pred = +b.dataset.i;
          card.innerHTML = '<div class="brakeheat-card"><h4>' + ui.esc(E.title) + '</h4>Your prediction: <b>' + ui.esc(E.ch[st.pred][0]) + '</b>. Now test it.</div>';
          st.phase = 'ready'; lockCtl(false);
          setupStep();
        };
      });
    }
    function results() {
      var E = exp(), R = st.expRuns, ok = E.ch[st.pred][1] === 1, right = E.ch.filter(function (c) { return c[1]; })[0][0];
      st.phase = 'result'; lockCtl(true);
      if (ok) st.score++; else { st.mistakes++; showStats(); }
      var cmp = '';
      if (E.id === 'speed') cmp = 'At 30 mph: <b>' + R[0].dist + ' ft</b>. At 60 mph: <b>' + R[1].dist + ' ft</b>. That’s <b>' + (R[1].dist / R[0].dist).toFixed(1) + ' times</b> as far. The rotor got ' + (R[1].T - AMB) + '°F hotter instead of ' + (R[0].T - AMB) + '°F.';
      if (E.id === 'load') cmp = 'Empty: <b>' + R[0].dist + ' ft</b>, rotor +' + (R[0].T - AMB) + '°F. Loaded: <b>' + R[1].dist + ' ft</b>, rotor +' + (R[1].T - AMB) + '°F.';
      if (E.id === 'wet') cmp = 'Dry: <b>' + R[0].dist + ' ft</b>. Wet: <b>' + R[1].dist + ' ft</b>, ' + (R[1].dist / R[0].dist).toFixed(1) + ' times as far.';
      say((ok ? '<b>✓ Your prediction was right!</b> ' : '<b>✗ Not quite.</b> You predicted “' + ui.esc(E.ch[st.pred][0]) + '.” ') + cmp + ' <div class="rightans">' + (ok ? '' : '<b>The answer:</b> ' + ui.esc(right) + '. ') + E.why + '</div>', ok ? 'good' : 'bad');
      nextBtn();
    }
    function nextBtn() {
      act.innerHTML = '<button class="btn primary" id="bhnext">' + (st.e + 1 < EXP.length ? 'Next experiment ▶' : 'See my results') + '</button>';
      step(st.e + 1 < EXP.length ? 'Read the results, then tap Next experiment below.' : 'Read the results, then tap See my results below.'); nextOn([document.getElementById('bhnext')]);
      document.getElementById('bhnext').onclick = function () { st.e++; card.innerHTML = ''; if (st.e >= EXP.length) return done(); startExp(); };
    }
    function fadeDecision() {
      var E = exp(), R = st.expRuns, ok = E.ch[st.pred][1] === 1, right = E.ch.filter(function (c) { return c[1]; })[0][0];
      if (ok) st.score++; else { st.mistakes++; showStats(); }
      st.phase = 'decide'; lockCtl(true);
      say((ok ? '<b>✓ Your prediction was right!</b> ' : '<b>✗ Not quite.</b> You predicted “' + ui.esc(E.ch[st.pred][0]) + '.” ') +
        'Same 60 mph every time: ' + R.map(function (r) { return '<b>' + r.dist + ' ft</b>'; }).join(' → ') + '. The rotor is at <b>' + R[R.length - 1].T + '°F</b>.' +
        '<div class="rightans">' + (ok ? '' : '<b>The answer:</b> ' + ui.esc(right) + '. ') + E.why + '</div>', ok ? 'good' : 'bad');
      var Q = 'The brakes are smoking and the pedal feels weak. The road keeps going downhill, and traffic is stopped 300 feet ahead. What do you do?';
      var opts = shuffle([['keep', 'Keep riding the brakes and hope they hold'], ['gear', 'Shift to a lower gear so the engine helps slow the car, and pull over to let the brakes cool'], ['pump', 'Pour cold water on the hot brakes at the bottom of the hill']]);
      card.innerHTML = '<div class="brakeheat-card"><h4>⚠️ Decision time</h4>' + ui.esc(Q) + ' ' + ui.sayBtn(Q + ' ' + opts.map(function (o, i) { return 'Choice ' + (i + 1) + ': ' + o[1] + '.'; }).join(' '), 'Read') +
        '<div class="brakeheat-ch">' + opts.map(function (o) { return '<button data-k="' + o[0] + '">' + ui.esc(o[1]) + '</button>'; }).join('') + '</div></div>';
      [].forEach.call(card.querySelectorAll('.brakeheat-ch button'), function (b) { b.onclick = function () { decide(b.dataset.k); }; });
      step('Brakes fading, traffic ahead: what do you do? Pick below.'); choicesOn();
    }
    function shuffle(a) { return a.slice().sort(function () { return Math.random() - 0.5; }); }
    function decide(k) {
      card.innerHTML = ''; fb.innerHTML = '';
      if (k === 'gear') {
        if (!st.retry) st.score++; st.phase = 'cool';
        step('Watch the brakes cool down.'); nextOn([]);
        say('<b>✓ Right.</b> A lower gear lets the engine hold the car back (<b>engine braking</b>), so the brakes don’t have to do all the work. Pulling over gives them time to cool and get their grip back. <div class="rightans">On long hills: slow down BEFORE the hill, use a lower gear, and brake firmly in short bursts instead of riding the pedal the whole way.</div>', 'good');
        later(function () { st.phase = 'result'; nextBtn(); }, 3500);
        return;
      }
      st.mistakes++; showStats();
      if (k === 'pump') {
        st.phase = 'result';
        say('<b>✗ No.</b> Cold water on red-hot rotors can crack or warp them (that’s what makes a brake pedal pulse later). And you still have to get down the hill with faded brakes. <div class="rightans">Shift to a lower gear so the engine helps slow the car, and pull over to let the brakes cool in the air.</div>', 'bad');
        act.innerHTML = '<button class="btn primary" id="bhagain">Try again</button>';
        step('Read why, then tap Try again.'); nextOn([document.getElementById('bhagain')]);
        document.getElementById('bhagain').onclick = function () { act.innerHTML = ''; fadeDecision2(); };
        return;
      }
      /* keep riding: one more stop from 60 with traffic ahead -> crash */
      st.run = { speed: 60, load: 'empty', road: 'dry', hot: 1 }; scenery(st.run); st.T = Math.max(st.T, 1150);
      st.v = 60; st.dist = 0; st.truckAt = 300; st.phase = 'brake'; st.braking = true;
      st.truckM.setAttribute('opacity', 1); st.truckM.setAttribute('transform', 'translate(' + (300 * PXFT) + ',0)');
      step('Watch: you keep riding the hot brakes.'); nextOn([]);
      squeal();
    }
    function fadeDecision2() { /* re-ask without counting the prediction again */
      var Q = 'The brakes are smoking and the pedal feels weak. What do you do?';
      card.innerHTML = '<div class="brakeheat-card"><h4>⚠️ Decision time</h4>' + ui.esc(Q) + ' ' + ui.sayBtn(Q, 'Read') + '<div class="brakeheat-ch"><button data-k="keep">Keep riding the brakes and hope they hold</button><button data-k="gear">Shift to a lower gear so the engine helps slow the car, and pull over to let the brakes cool</button></div></div>';
      [].forEach.call(card.querySelectorAll('.brakeheat-ch button'), function (b) { b.onclick = function () { st.retry = true; decide(b.dataset.k); }; });
      step('The brakes are smoking: what do you do? Pick below.'); choicesOn();
    }
    function crash() {
      st.phase = 'crash'; st.braking = false; st.v = 0; st.truckAt = 0;
      var w = svg.closest('.simwrap');
      if (w && !RM) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); var fl = document.createElement('div'); fl.className = 'simflash'; w.appendChild(fl); setTimeout(function () { fl.remove(); }, 700); }
      F.noise(1, 0.9, 1200); F.tone(55, 0.6, 0.4, 'sine'); F.sparks(st.fxTop, 912, 400, 16);
      var t = mk('text', { x: 600, y: 230, 'text-anchor': 'middle', class: 'brakeheat-big' }, st.fx); t.textContent = 'CRUNCH!';
      later(function () {
        say('<b>💥 The brakes faded and you hit the stopped traffic.</b> Red-hot brakes can’t make enough friction, so pressing harder barely helps. <div class="rightans">On a long downhill: shift to a lower gear so the engine helps hold the car back (engine braking), brake in short firm bursts instead of riding the pedal, and pull over to let the brakes cool if they start to smell or smoke.</div>', 'bad');
        act.innerHTML = '<button class="btn primary" id="bhagain">Try again</button>';
        step('Read why, then tap Try again.'); nextOn([document.getElementById('bhagain')]);
        document.getElementById('bhagain').onclick = function () { t.remove(); st.truck.setAttribute('opacity', 0); act.innerHTML = ''; st.phase = 'decide'; fadeDecision2(); };
      }, 1100);
    }
    function done() {
      st.phase = 'done'; lockCtl(true); card.innerHTML = '';
      step('Read your results, or tap Do it again.');
      var pct = Math.round(st.score / 5 * 100);
      ui.setBest('sim:brakeheat', pct); if (!st.mistakes) ui.confetti();
      say('<b>🔥 Lab complete!</b> Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>What you found:</b> Brakes stop a car by turning kinetic energy into heat with friction. Kinetic energy = ½ × mass × speed², so double the speed = about 4 times the braking distance and heat (your reaction distance only doubles). More weight = more heat and a longer stop. Wet roads = less tire grip = longer stops. Too much heat = brake fade: use a lower gear on long hills and let hot brakes cool.</div>', st.mistakes ? '' : 'good');
      act.innerHTML = '<button class="btn primary" id="bhagain">Do it again</button>';
      nextOn([document.getElementById('bhagain')]);
      document.getElementById('bhagain').onclick = reset;
    }
    function reset() {
      ui.stopTalk(); fb.innerHTML = ''; act.innerHTML = ''; card.innerHTML = ''; logEl.innerHTML = '';
      st = { e: 0, r: 0, runs: [], expRuns: [], mistakes: 0, score: 0, phase: 'idle', v: 0, dist: 0, T: AMB, braking: false, scroll: 0, wAng: 0, rAng: 0, smokeT: 0, truckAt: 0, run: null };
      set = { speed: 30, load: 'empty', road: 'dry' };
      build(); drawCtl(); startLoop(); startExp();
    }
    reset();
  };
})();
