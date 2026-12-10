/* asl.cool/carcare: Dress for the job (PPE), 2026-12-09.
   A student mechanic walks in from the hallway (random street outfit: jewelry, maybe a hoodie, headphones or sandals).
   For each of 6 jobs (random order) drag the right gear from the locker onto the student and drag the wrong things off,
   then press "Go to work". Missing or wrong gear plays a short consequence (spark to the eye, ringing ears, chemical on
   the hand, necklace caught in a spinning wheel, battery dropped on toes...) and explains why.
   Class rules (data1.js, safety unit): safety glasses the whole time in the shop; face shield over glasses to grind;
   nitrile for gas, oil, solvents; mechanic's gloves for heat, cuts and grime; jewelry off; hearing protection at about
   90 dB; no headphones; bump cap under a car; steel-toe shoes.
   LATER, HER PICTURES: the locker icons come from ICON (two use her batch 11 photos, img/sim/ppe-*.png). */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'ppe', unit: 'safety', icon: '🥽', title: 'Dress for the job', sub: 'Drag the right safety gear on (and the wrong stuff off) for 6 shop jobs.' });

(function () {
  /* ======== DATA ======== */
  var ITEMS = {
    glasses: { name: 'Safety glasses', slot: 'eyes' },
    faceshield: { name: 'Face shield', slot: 'face' },
    earpro: { name: 'Ear muffs', slot: 'ears' },
    bumpcap: { name: 'Bump cap', slot: 'head' },
    nitrile: { name: 'Nitrile gloves', slot: 'hands' },
    mechgloves: { name: 'Mechanic’s gloves', slot: 'hands' },
    coveralls: { name: 'Coveralls', slot: 'body' },
    boots: { name: 'Steel-toe boots', slot: 'feet' },
    hairtie: { name: 'Hair tie', slot: 'hair' },
    sandals: { name: 'Sandals', slot: 'feet' },
    hoodie: { name: 'Loose hoodie', slot: 'body' },
    headphones: { name: 'Headphones', slot: 'ears' },
    necklace: { name: 'Necklace', slot: 'neck', jewel: true },
    watch: { name: 'Watch', slot: 'wrist', jewel: true },
    ring: { name: 'Ring', slot: 'finger', jewel: true }
  };
  var LOCKER = ['glasses', 'faceshield', 'earpro', 'bumpcap', 'nitrile', 'mechgloves', 'coveralls', 'boots', 'hairtie', 'sandals', 'hoodie', 'headphones'];
  var ALWAYS_NEED = ['glasses', 'boots'], ALWAYS_BAD = ['sandals', 'hoodie', 'headphones', 'necklace', 'watch', 'ring'];
  var JOBS = [
    { id: 'oil', icon: '🛢️', title: 'Change the oil', task: 'Change the oil with the car up on the lift. You will stand under the car.', need: ['bumpcap', 'nitrile'], bad: [], spin: false },
    { id: 'grind', icon: '⚙️', title: 'Grind metal', task: 'Grind rust off a metal bracket on the bench grinder.', need: ['faceshield', 'earpro', 'hairtie'], bad: [], spin: true },
    { id: 'battery', icon: '🔋', title: 'Move a battery', task: 'Take a car battery out and carry it to the charger.', need: ['nitrile'], bad: [], spin: false,
      note: 'Battery acid: safety glasses or splash goggles plus acid-resistant gloves (nitrile or rubber). Add a face shield and an apron when acid could splash, such as filling or cleaning a battery.' },
    { id: 'air', icon: '🔧', title: 'Impact wrench', task: 'Take lug nuts off with the impact wrench, a loud air tool.', need: ['earpro', 'hairtie'], bad: [], spin: true },
    { id: 'chem', icon: '🧴', title: 'Brake cleaner', task: 'Spray brake cleaner on a dirty brake part.', need: ['nitrile'], bad: ['mechgloves'], spin: false },
    { id: 'wash', icon: '🧽', title: 'Wash a car', task: 'Wash a car in the shop’s wash bay.', need: [], bad: [], spin: false }
  ];
  var WHY_MISSING = {
    glasses: { all: 'Safety glasses are the most important PPE. You wear them the whole time you are in the shop.', grind: 'Hot metal bits fly off the wheel.', oil: 'Used oil can drip right into your eyes when you look up.', battery: 'Battery acid can splash. Wear safety glasses or splash goggles. Add a face shield and an apron when acid could splash, such as filling or cleaning a battery.', air: 'Rust and dirt fly off the wheel.', chem: 'Brake cleaner sprays back and mists.', wash: 'Soapy water splashes, and you are still in the shop.' },
    faceshield: { all: 'Glasses only cover your eyes. When you grind, a face shield goes over your glasses to stop sparks hitting your face.' },
    earpro: { all: 'This tool is so loud you would have to raise your voice. Your teacher says about 90 decibels; NIOSH (the U.S. job-safety research agency) recommends protection starting at 85. Loud noise damages your hearing for good.' },
    bumpcap: { all: 'Under a car on a lift it is easy to bang your head on hard metal parts. A bump cap protects your head.' },
    nitrile: { all: 'Nitrile gloves hold up to gas, oil and solvents.', oil: 'Used motor oil has harmful chemicals that soak into your skin.', battery: 'Battery acid (sulfuric acid) burns skin. Wear acid-resistant gloves (nitrile or rubber).', chem: 'Brake cleaner is a strong solvent that dries out and burns skin.' },
    hairtie: { all: 'Long hair can get grabbed by a spinning part and pull you in. Tie it back.' },
    boots: { all: 'Heavy parts get dropped in a shop. Steel-toe boots protect your feet.', battery: 'A car battery weighs about 40 pounds.' }
  };
  var WHY_BAD = {
    sandals: 'Open shoes leave your toes bare: dropped parts, sharp metal and chemicals.',
    hoodie: 'Loose clothes and hoodie strings can get caught in moving parts.',
    headphones: 'No headphones in the shop. You need to hear warnings, alarms and engines.',
    necklace: 'Take off jewelry. It can catch on moving parts, and metal carries electricity.',
    watch: 'Take off jewelry. It can catch on moving parts, and metal carries electricity.',
    ring: 'Take off jewelry. It can catch on moving parts, and metal carries electricity.',
    mechgloves: 'Fabric gloves soak up the chemical and hold it against your skin. Use nitrile.'
  };
  var WHY_BAD_JOB = { battery: { ring: 'A metal ring can touch the battery posts and short them. It gets red-hot and burns you badly.', watch: 'A metal watch can touch the battery posts and short them. It gets red-hot and burns you badly.' } };
  var FIG = { x: 330, y: 952, s: 2.1 }; /* where the student stands; drop zone below */
  var DROP = [110, 190, 450, 780]; /* x, y, w, h */
  var TILE = { x: 895, y: 150, w: 150, h: 150, gap: 20 };
  var TRAY = { x: 895, y: 715 };

  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function css() {
    if (document.getElementById('ppe-css')) return;
    var s = document.createElement('style'); s.id = 'ppe-css';
    s.textContent =
      '.ppe-tile{cursor:grab}.ppe-tile:focus{outline:none}.ppe-tile:focus .ppe-tbg{stroke:#ffcf33;stroke-width:5}.ppe-tile.on{opacity:.38}' +
      '.ppe-worn{cursor:grab}.ppe-worn:focus{outline:2px dashed #ffcf33}.ppe-ghost{pointer-events:none;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.45))}' +
      '.ppe-gobtn{cursor:pointer}.ppe-gobtn:focus{outline:none}.ppe-gobtn:focus rect{stroke:#fff;stroke-width:5}' +
      '.ppe-lbl{font:700 21px system-ui,sans-serif;fill:#e6eaf6;pointer-events:none}.ppe-big{font:800 30px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.ppe-cap{font:900 60px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.ppe-drop{opacity:0;transition:opacity .2s}.ppe-svg.dragging .ppe-drop{opacity:1}' +
      '.ppe-spin{transform-box:fill-box;transform-origin:center;animation:ppespin .35s linear infinite}@keyframes ppespin{to{transform:rotate(360deg)}}' +
      '.ppe-job{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.ppe-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ppe-chips span{background:var(--card2);border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:14px}' +
      '.ppe-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.ppe-tbl td{border-top:1px solid var(--line);padding:6px 6px;vertical-align:top}' +
      '@media (prefers-reduced-motion:reduce){.ppe-spin{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.ppe = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx, rnd = F.rnd;
    var st;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="ppestep"></div><div class="simstats" id="ppestats"></div></div>' +
      '<div class="simwrap"><svg class="sim ppe-svg" id="ppesvg" viewBox="0 0 1600 1000" aria-label="A student mechanic and a locker of safety gear"></svg></div>' +
      '<div id="ppefb" class="simfb"></div><div class="actions" id="ppeact"></div>';
    var svg = document.getElementById('ppesvg'), stepEl = document.getElementById('ppestep'), fb = document.getElementById('ppefb'), act = document.getElementById('ppeact'), stats = document.getElementById('ppestats');

    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function showStats() { stats.innerHTML = '<span>Job ' + Math.min(st.j + 1, JOBS.length) + ' / ' + JOBS.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function tween(ms, fn, done) {
      if (RM) ms = Math.min(ms, 1);
      var t0 = performance.now();
      (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0);
    }
    function txt(parent, x, y, s, cls, attrs) { var a = { x: x, y: y, class: cls || 'ppe-lbl' }; for (var k in attrs || {}) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
    function job() { return st.order[st.j]; }
    function bar(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    /* a big button drawn inside the picture (bottom of the locker), so it is on screen with the student */
    function svgBtn(label, fn) {
      st.btnL.innerHTML = ''; if (!label) return null;
      var g = mk('g', { class: 'ppe-gobtn', role: 'button', tabindex: 0, 'aria-label': label }, st.btnL);
      mk('rect', { x: 900, y: 862, width: 650, height: 80, rx: 18, fill: '#f5c537', stroke: '#7a5a00', 'stroke-width': 3 }, g);
      txt(g, 1225, 915, label, 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:34px;font-weight:900;fill:#1b1a08' });
      g.addEventListener('click', function () { F.audio(); fn(); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(); } });
      return g;
    }
    function dressGlow() {
      var els = [].slice.call(st.lockL.querySelectorAll('.ppe-tile')).filter(function (t) { return !t.classList.contains('on'); });
      els = els.concat([].slice.call(st.figL.querySelectorAll('.ppe-worn')), [st.btnL.firstChild, document.getElementById('ppego')]);
      nextOn(els);
    }
    function goButtons() {
      act.innerHTML = '<button class="btn primary" id="ppego">🛠️ Go to work</button>';
      document.getElementById('ppego').onclick = go;
      svgBtn('🛠️ Go to work', go);
    }
    function names(ids) { return ids.map(function (i) { return ITEMS[i].name.toLowerCase(); }); }
    function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

    /* ======== the student (front view; unit size: feet at 0, head top about -345) ======== */
    var SKIN = '#b9805a', HAIR = '#3b2417', SHIRT = '#9aa5b3', JEANS = '#3d5a80';
    function figGroup() { return mk('g', { transform: 'translate(' + FIG.x + ',' + FIG.y + ') scale(' + FIG.s + ')' }, st.figL); }
    function wornG(parent, id) {
      var g = mk('g', { class: 'ppe-worn', 'data-item': id, tabindex: 0, role: 'button', 'aria-label': ITEMS[id].name + ' (worn). Drag off or press Enter to take off.' }, parent);
      g.addEventListener('pointerdown', function (ev) { startDrag(ev, id, 'worn'); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); takeOff(id); } });
      return g;
    }
    function drawFigure() {
      st.figL.innerHTML = '';
      var on = st.on, g = figGroup(), w;
      st.fig = g;
      mk('ellipse', { cx: 0, cy: 2, rx: 90, ry: 12, fill: '#000', opacity: 0.2 }, g);
      /* legs */
      mk('path', { d: 'M -52,-152 L 52,-152 L 50,-22 L 8,-22 L 3,-112 L -3,-112 L -8,-22 L -50,-22 Z', fill: JEANS }, g);
      /* feet */
      if (on.feet === 'boots') {
        w = wornG(g, 'boots');
        [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + (sd * 8) + ',-52 h ' + (sd * 44) + ' v 30 q ' + (sd * 14) + ',2 ' + (sd * 14) + ',16 v 6 h ' + (-sd * 60) + ' z', fill: '#5a3a22', stroke: '#2c1c10', 'stroke-width': 2.5 }, w); mk('path', { d: 'M ' + (sd * 30) + ',-22 q ' + (sd * 22) + ',0 ' + (sd * 36) + ',12 v 10 h ' + (-sd * 36) + ' z', fill: '#9aa3ad' }, w); mk('rect', { x: sd > 0 ? 8 : -66, y: -4, width: 58, height: 6, fill: '#1f1f22' }, w); });
      } else if (on.feet === 'sandals') {
        w = wornG(g, 'sandals');
        [-1, 1].forEach(function (sd) { mk('ellipse', { cx: sd * 30, cy: -12, rx: 22, ry: 12, fill: SKIN }, w); mk('rect', { x: sd * 30 - 26, y: -4, width: 52, height: 6, rx: 3, fill: '#c98a2b' }, w); mk('path', { d: 'M ' + (sd * 30 - 16) + ',-18 q 16,-10 32,0', fill: 'none', stroke: '#c98a2b', 'stroke-width': 5 }, w); for (var t = 0; t < 4; t++) mk('circle', { cx: sd * (34 + t * 5), cy: -20 + t * 2, r: 3.4, fill: SKIN, stroke: '#8a5a3a', 'stroke-width': 1 }, w); });
      } else {
        [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + (sd * 8) + ',-26 h ' + (sd * 40) + ' q ' + (sd * 16) + ',4 ' + (sd * 16) + ',20 v 6 h ' + (-sd * 56) + ' z', fill: '#f1f1f4', stroke: '#8d93a0', 'stroke-width': 2.5 }, g); mk('rect', { x: sd > 0 ? 8 : -64, y: -4, width: 56, height: 5, fill: '#c9ccd3' }, g); });
      }
      /* t-shirt and arms (bare forearms) */
      function arms() { [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + (sd * 72) + ',-214 L ' + (sd * 86) + ',-132', stroke: SKIN, 'stroke-width': 21, 'stroke-linecap': 'round' }, g); }); }
      if (!on.body) arms();
      mk('path', { d: on.body ? 'M -20,-252 L -56,-246 Q -66,-240 -64,-226 L -58,-150 L 58,-150 L 64,-226 Q 66,-240 56,-246 L 20,-252 Q 0,-240 -20,-252 Z' : 'M -20,-252 L -56,-246 Q -70,-242 -78,-226 L -92,-194 L -66,-184 L -60,-204 L -58,-150 L 58,-150 L 60,-204 L 66,-184 L 92,-194 L 78,-226 Q 70,-242 56,-246 L 20,-252 Q 0,-240 -20,-252 Z', fill: SHIRT }, g);
      if (on.body === 'coveralls') {
        w = wornG(g, 'coveralls');
        mk('path', { d: 'M -60,-250 Q -72,-248 -72,-232 L -62,-150 L -56,-26 L -8,-26 L -3,-118 L 3,-118 L 8,-26 L 56,-26 L 62,-150 L 72,-232 Q 72,-248 60,-250 L 16,-250 L 0,-228 L -16,-250 Z', fill: '#2f4f7f', stroke: '#1d3456', 'stroke-width': 2 }, w);
        mk('path', { d: 'M 0,-228 V -130', stroke: '#c9ccd3', 'stroke-width': 3 }, w);
        mk('rect', { x: 18, y: -214, width: 26, height: 22, rx: 3, fill: '#284670', stroke: '#1d3456', 'stroke-width': 2 }, w);
        mk('path', { d: 'M -56,-150 H 56', stroke: '#1d3456', 'stroke-width': 6 }, w);
        [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + (sd * 62) + ',-240 L ' + (sd * 84) + ',-140', stroke: '#2f4f7f', 'stroke-width': 28, 'stroke-linecap': 'round' }, w); mk('circle', { cx: sd * 84, cy: -132, r: 11, fill: SKIN }, w); });
      } else if (on.body === 'hoodie') {
        w = wornG(g, 'hoodie');
        mk('path', { d: 'M -36,-256 q 36,30 72,0 l 10,10 q -46,34 -92,0 z', fill: '#7d3c98' }, w);
        mk('path', { d: 'M -64,-250 Q -80,-246 -80,-228 L -72,-132 L 72,-132 L 80,-228 Q 80,-246 64,-250 Z', fill: '#8e44ad' }, w);
        mk('rect', { x: -40, y: -176, width: 80, height: 34, rx: 10, fill: '#7d3c98' }, w);
        [-1, 1].forEach(function (sd) { mk('path', { d: 'M ' + (sd * 64) + ',-240 L ' + (sd * 90) + ',-142', stroke: '#8e44ad', 'stroke-width': 34, 'stroke-linecap': 'round' }, w); mk('circle', { cx: sd * 88, cy: -128, r: 11, fill: SKIN }, w); });
        st.strings = mk('g', {}, w);
        mk('path', { d: 'M -10,-240 q 4,40 -4,84 M 10,-240 q 6,40 2,88', fill: 'none', stroke: '#f2f2f2', 'stroke-width': 4, 'stroke-linecap': 'round' }, st.strings);
        mk('circle', { cx: -14, cy: -154, r: 4, fill: '#f2f2f2' }, st.strings); mk('circle', { cx: 12, cy: -150, r: 4, fill: '#f2f2f2' }, st.strings);
      }
      /* hands */
      if (!on.body) { mk('circle', { cx: -86, cy: -126, r: 12, fill: SKIN }, g); mk('circle', { cx: 86, cy: -126, r: 12, fill: SKIN }, g); }
      st.hand = [FIG.x + 86 * FIG.s, FIG.y - 126 * FIG.s]; st.handL = [FIG.x - 86 * FIG.s, FIG.y - 126 * FIG.s];
      if (on.wrist === 'watch') { w = wornG(g, 'watch'); mk('rect', { x: -96, y: -152, width: 22, height: 10, rx: 3, fill: '#2b2b2f', transform: 'rotate(-14 -85 -147)' }, w); mk('circle', { cx: -85, cy: -147, r: 8, fill: '#d9dde3', stroke: '#b8902a', 'stroke-width': 3 }, w); }
      if (on.finger === 'ring') { w = wornG(g, 'ring'); mk('circle', { cx: 88, cy: -118, r: 6, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }, w); mk('circle', { cx: 92, cy: -122, r: 2.5, fill: '#bfefff' }, w); }
      if (on.hands) {
        w = wornG(g, on.hands);
        var gc = on.hands === 'nitrile' ? '#3d7be0' : '#25262b';
        [-1, 1].forEach(function (sd) {
          mk('path', { d: 'M ' + (sd * 78) + ',-152 L ' + (sd * 86) + ',-130', stroke: on.hands === 'nitrile' ? gc : '#e2b100', 'stroke-width': 26, 'stroke-linecap': 'round' }, w);
          mk('circle', { cx: sd * 87, cy: -124, r: 15, fill: gc }, w);
          mk('path', { d: 'M ' + (sd * 80) + ',-112 l ' + (sd * 2) + ',10 M ' + (sd * 87) + ',-110 l 0,12 M ' + (sd * 94) + ',-112 l ' + (-sd * 1) + ',10', stroke: gc, 'stroke-width': 6, 'stroke-linecap': 'round' }, w);
        });
      }
      /* neck, head, face */
      mk('rect', { x: -12, y: -266, width: 24, height: 22, fill: SKIN }, g);
      var tied = on.hair === 'hairtie';
      if (!tied) mk('path', { d: 'M -42,-300 Q -46,-246 -36,-236 L -20,-240 L -24,-290 Z M 42,-300 Q 46,-246 36,-236 L 20,-240 L 24,-290 Z', fill: HAIR }, g);
      mk('circle', { cx: 0, cy: -296, r: 38, fill: SKIN }, g);
      mk('path', { d: 'M -40,-292 Q -42,-340 0,-340 Q 42,-340 40,-292 Q 30,-318 0,-320 Q -16,-320 -26,-310 Q -34,-300 -40,-292 Z', fill: HAIR }, g);
      if (tied) { w = wornG(g, 'hairtie'); mk('circle', { cx: 0, cy: -346, r: 17, fill: HAIR }, w); mk('rect', { x: -14, y: -334, width: 28, height: 8, rx: 4, fill: '#e8458b' }, w); }
      st.eyes = [[FIG.x - 13 * FIG.s, FIG.y - 294 * FIG.s], [FIG.x + 13 * FIG.s, FIG.y - 294 * FIG.s]];
      st.eyeG = mk('g', {}, g);
      mk('circle', { cx: -13, cy: -294, r: 4, fill: '#1c1c22' }, st.eyeG); mk('circle', { cx: 13, cy: -294, r: 4, fill: '#1c1c22' }, st.eyeG);
      mk('path', { d: 'M -10,-276 q 10,7 20,0', fill: 'none', stroke: '#6e3b24', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: -38, cy: -294, r: 7, fill: SKIN }, g); mk('circle', { cx: 38, cy: -294, r: 7, fill: SKIN }, g);
      if (on.neck === 'necklace') { w = wornG(g, 'necklace'); mk('path', { d: 'M -18,-252 Q 0,-210 18,-252', fill: 'none', stroke: '#e0b400', 'stroke-width': 3 }, w); mk('circle', { cx: 0, cy: -226, r: 6, fill: '#e0b400' }, w); }
      if (on.ears) {
        w = wornG(g, on.ears);
        var ec = on.ears === 'earpro' ? '#f2b705' : '#e8458b';
        mk('path', { d: 'M -44,-292 Q -46,-356 0,-356 Q 46,-356 44,-292', fill: 'none', stroke: on.ears === 'earpro' ? '#333' : '#e8458b', 'stroke-width': 7 }, w);
        mk('rect', { x: -56, y: -316, width: 20, height: 42, rx: 9, fill: ec, stroke: '#333', 'stroke-width': 2.5 }, w);
        mk('rect', { x: 36, y: -316, width: 20, height: 42, rx: 9, fill: ec, stroke: '#333', 'stroke-width': 2.5 }, w);
        if (on.ears === 'headphones') txt(w, 60, -318, '♪', 'ppe-lbl', { style: 'font-size:22px;fill:#e8458b' });
      }
      if (on.eyes) { w = wornG(g, 'glasses'); mk('rect', { x: -31, y: -304, width: 27, height: 18, rx: 6, fill: 'rgba(200,235,255,.45)', stroke: '#222', 'stroke-width': 3 }, w); mk('rect', { x: 4, y: -304, width: 27, height: 18, rx: 6, fill: 'rgba(200,235,255,.45)', stroke: '#222', 'stroke-width': 3 }, w); mk('path', { d: 'M -4,-298 h 8 M -31,-300 l -9,-2 M 31,-300 l 9,-2', stroke: '#222', 'stroke-width': 3 }, w); }
      if (on.head) { w = wornG(g, 'bumpcap'); mk('path', { d: 'M -41,-300 Q -42,-346 0,-346 Q 42,-346 41,-300 Z', fill: '#1f5fa8', stroke: '#123c6c', 'stroke-width': 2.5 }, w); mk('path', { d: 'M -30,-300 Q 0,-290 52,-296 L 50,-304 Q 0,-310 -30,-304 Z', fill: '#123c6c' }, w); }
      if (on.face) { w = wornG(g, 'faceshield'); mk('rect', { x: -44, y: -330, width: 88, height: 12, rx: 5, fill: '#2d3640' }, w); mk('path', { d: 'M -46,-320 L -42,-252 Q 0,-236 42,-252 L 46,-320 Z', fill: 'rgba(200,235,255,.35)', stroke: '#5a6b7a', 'stroke-width': 3 }, w); }
    }

    /* ======== locker icons (also used for the drag ghost) ======== */
    function icon(id, g) {
      var m = function (t, a) { return mk(t, a, g); };
      switch (id) {
        case 'glasses': m('image', { href: 'img/sim/ppe-glasses.png', x: -58, y: -43, width: 116, height: 86 }); break;
        case 'mechgloves': m('image', { href: 'img/sim/ppe-mechgloves.png', x: -50, y: -44, width: 100, height: 87 }); break;
        case 'faceshield': m('rect', { x: -42, y: -46, width: 84, height: 12, rx: 5, fill: '#2d3640' }); m('path', { d: 'M -44,-36 L -38,30 Q 0,46 38,30 L 44,-36 Z', fill: 'rgba(200,235,255,.45)', stroke: '#9fb3c4', 'stroke-width': 3 }); break;
        case 'earpro': m('path', { d: 'M -32,10 Q -34,-46 0,-46 Q 34,-46 32,10', fill: 'none', stroke: '#ccc', 'stroke-width': 7 }); m('rect', { x: -46, y: -8, width: 24, height: 46, rx: 10, fill: '#f2b705' }); m('rect', { x: 22, y: -8, width: 24, height: 46, rx: 10, fill: '#f2b705' }); break;
        case 'headphones': m('path', { d: 'M -32,10 Q -34,-46 0,-46 Q 34,-46 32,10', fill: 'none', stroke: '#e8458b', 'stroke-width': 7 }); m('rect', { x: -46, y: -8, width: 24, height: 40, rx: 10, fill: '#e8458b' }); m('rect', { x: 22, y: -8, width: 24, height: 40, rx: 10, fill: '#e8458b' }); m('text', { x: 0, y: 14, 'text-anchor': 'middle', style: 'font:800 30px system-ui;fill:#fff' }).textContent = '♪'; break;
        case 'bumpcap': m('path', { d: 'M -40,14 Q -42,-40 0,-40 Q 42,-40 40,14 Z', fill: '#1f5fa8' }); m('path', { d: 'M -20,14 Q 10,24 58,14 L 56,6 Q 10,0 -20,6 Z', fill: '#4c8ad8' }); break;
        case 'nitrile': [-1, 1].forEach(function (sd) { m('path', { d: 'M ' + (sd * 22 - 16) + ',40 L ' + (sd * 22 - 18) + ',-6 Q ' + (sd * 22 - 18) + ',-40 ' + (sd * 22) + ',-40 Q ' + (sd * 22 + 18) + ',-40 ' + (sd * 22 + 18) + ',-6 L ' + (sd * 22 + 16) + ',40 Z', fill: '#3d7be0', stroke: '#2a5cb0', 'stroke-width': 2, transform: 'rotate(' + (sd * 10) + ')' }); }); break;
        case 'coveralls': m('path', { d: 'M -30,-44 L 30,-44 L 44,-20 L 34,-14 L 28,-28 L 26,44 L 4,44 L 0,4 L -4,44 L -26,44 L -28,-28 L -34,-14 L -44,-20 Z', fill: '#2f4f7f', stroke: '#93a9c8', 'stroke-width': 2 }); m('path', { d: 'M 0,-44 V 0', stroke: '#c9ccd3', 'stroke-width': 2 }); break;
        case 'boots': m('path', { d: 'M -30,-38 h 30 v 44 q 30,2 34,22 v 8 h -64 z', fill: '#5a3a22', stroke: '#2c1c10', 'stroke-width': 2 }); m('path', { d: 'M 4,10 q 26,2 30,20 v 6 h -34 z', fill: '#9aa3ad' }); m('rect', { x: -30, y: 34, width: 64, height: 7, fill: '#111' }); break;
        case 'hairtie': m('circle', { cx: 0, cy: 0, r: 26, fill: 'none', stroke: '#e8458b', 'stroke-width': 12 }); m('circle', { cx: 0, cy: 0, r: 26, fill: 'none', stroke: '#ff7ab3', 'stroke-width': 4, 'stroke-dasharray': '6 6' }); break;
        case 'sandals': [-1, 1].forEach(function (sd) { m('ellipse', { cx: sd * 22, cy: 6, rx: 18, ry: 38, fill: '#c98a2b' }); m('path', { d: 'M ' + (sd * 22 - 16) + ',-14 q 16,-14 32,0', fill: 'none', stroke: '#7a4a10', 'stroke-width': 6 }); }); break;
        case 'hoodie': m('path', { d: 'M -32,-40 Q 0,-56 32,-40 L 48,-18 L 46,40 L 30,40 L 30,-6 L 28,40 L -28,40 L -30,-6 L -30,40 L -46,40 L -48,-18 Z', fill: '#8e44ad' }); m('path', { d: 'M -6,-36 q 2,20 -2,40 M 6,-36 q 4,20 2,42', stroke: '#fff', 'stroke-width': 3, fill: 'none' }); break;
        case 'necklace': m('path', { d: 'M -30,-30 Q 0,34 30,-30', fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }); m('circle', { cx: 0, cy: 6, r: 9, fill: '#e0b400' }); break;
        case 'watch': m('rect', { x: -12, y: -44, width: 24, height: 88, rx: 6, fill: '#2b2b2f' }); m('circle', { cx: 0, cy: 0, r: 22, fill: '#d9dde3', stroke: '#b8902a', 'stroke-width': 5 }); m('path', { d: 'M 0,0 V -12 M 0,0 L 9,4', stroke: '#222', 'stroke-width': 3 }); break;
        case 'ring': m('circle', { cx: 0, cy: 6, r: 22, fill: 'none', stroke: '#e0b400', 'stroke-width': 8 }); m('path', { d: 'M -8,-22 L 0,-34 L 8,-22 Z', fill: '#bfefff', stroke: '#7fb4d8', 'stroke-width': 2 }); break;
      }
    }

    /* ======== job props (right of the student) ======== */
    function drawProp() {
      var g = st.propL; g.innerHTML = '';
      var j = job().id;
      if (j === 'oil') {
        /* the underside of a car on the lift, just above head height */
        mk('rect', { x: 0, y: 70, width: 840, height: 70, rx: 30, fill: '#3b4252' }, g);
        mk('rect', { x: 60, y: 130, width: 700, height: 26, rx: 10, fill: '#262b35' }, g);
        mk('rect', { x: 470, y: 150, width: 160, height: 40, rx: 10, fill: '#596273' }, g);
        mk('rect', { x: 600, y: 186, width: 22, height: 14, fill: '#b8bec8' }, g);
        mk('path', { d: 'M 611,200 q -6,14 0,20 q 6,-6 0,-20 Z', fill: '#2a1d0e' }, g);
        mk('rect', { x: 730, y: 160, width: 30, height: 790, fill: '#c62828' }, g);
        mk('rect', { x: 690, y: 136, width: 120, height: 22, fill: '#9b1c1c' }, g);
        mk('ellipse', { cx: 610, cy: 935, rx: 80, ry: 18, fill: '#d9a21a', stroke: '#8a6510', 'stroke-width': 3 }, g);
        mk('ellipse', { cx: 610, cy: 930, rx: 60, ry: 10, fill: '#2a1d0e' }, g);
        txt(g, 420, 50, 'CAR ON THE LIFT, ABOVE YOUR HEAD', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:24px;fill:#2a3040' });
      } else if (j === 'grind') {
        mk('rect', { x: 600, y: 650, width: 22, height: 290, fill: '#4d5258' }, g); mk('rect', { x: 560, y: 930, width: 100, height: 14, fill: '#3a3e44' }, g);
        mk('rect', { x: 540, y: 620, width: 150, height: 34, rx: 8, fill: '#3b5b3b' }, g);
        st.wheel = mk('g', { class: 'ppe-spin' }, g);
        mk('circle', { cx: 560, cy: 600, r: 46, fill: '#8a8f96', stroke: '#4d5258', 'stroke-width': 6 }, st.wheel);
        mk('path', { d: 'M 560,560 V 640 M 520,600 H 600', stroke: '#6c727a', 'stroke-width': 4 }, st.wheel);
        mk('circle', { cx: 680, cy: 600, r: 46, fill: '#8a8f96', stroke: '#4d5258', 'stroke-width': 6 }, g);
        mk('rect', { x: 590, y: 570, width: 60, height: 60, rx: 10, fill: '#4c6e4c' }, g);
        st.spinAt = [540, 600];
        for (var i = 0; i < 9; i++) { var a = Math.PI * (0.6 + i * 0.07); mk('line', { x1: 520, y1: 622, x2: 520 + Math.cos(a) * 60, y2: 622 + Math.sin(a) * 60, stroke: i % 2 ? '#fff6a8' : '#ffb21c', 'stroke-width': 4, 'stroke-linecap': 'round' }, g); }
        txt(g, 615, 520, 'BENCH GRINDER', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:24px;fill:#2a3040' });
      } else if (j === 'battery') {
        mk('rect', { x: 540, y: 760, width: 290, height: 22, fill: '#6b4a2b' }, g); mk('rect', { x: 556, y: 782, width: 16, height: 160, fill: '#4e3620' }, g); mk('rect', { x: 800, y: 782, width: 16, height: 160, fill: '#4e3620' }, g);
        mk('rect', { x: 580, y: 640, width: 200, height: 120, rx: 8, fill: '#2b2d33' }, g);
        mk('rect', { x: 604, y: 622, width: 30, height: 20, fill: '#c62828' }, g); mk('rect', { x: 726, y: 622, width: 30, height: 20, fill: '#555' }, g);
        txt(g, 619, 616, '+', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:28px;fill:#ff8080' }); txt(g, 741, 616, '−', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:28px' });
        mk('path', { d: 'M 680,672 l 26,44 h -52 z', fill: '#f2c230', stroke: '#222', 'stroke-width': 3 }, g); txt(g, 680, 710, '!', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:26px;fill:#222' });
        txt(g, 680, 590, 'CAR BATTERY (40 lb)', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:24px;fill:#2a3040' });
        st.posts = [619, 632];
      } else if (j === 'air') {
        mk('circle', { cx: 700, cy: 700, r: 130, fill: '#1d1e23' }, g); mk('circle', { cx: 700, cy: 700, r: 76, fill: '#a9b0ba' }, g);
        st.wheel = mk('g', { class: 'ppe-spin' }, g);
        for (var n = 0; n < 5; n++) { var an = n * Math.PI * 2 / 5; mk('circle', { cx: 700 + Math.cos(an) * 36, cy: 700 + Math.sin(an) * 36, r: 9, fill: '#5c6670' }, st.wheel); }
        mk('circle', { cx: 700, cy: 700, r: 18, fill: '#6c737d' }, st.wheel);
        mk('path', { d: 'M 560,700 h 110', stroke: '#454b55', 'stroke-width': 26, 'stroke-linecap': 'round' }, g);
        mk('rect', { x: 520, y: 676, width: 70, height: 48, rx: 10, fill: '#2b62a8' }, g); mk('rect', { x: 530, y: 720, width: 30, height: 60, rx: 8, fill: '#1c3f6b' }, g);
        mk('path', { d: 'M 545,780 C 540,880 640,860 640,950', fill: 'none', stroke: '#e2b100', 'stroke-width': 9 }, g);
        st.spinAt = [600, 700];
        txt(g, 690, 540, 'IMPACT WRENCH: VERY LOUD', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:24px;fill:#2a3040' });
      } else if (j === 'chem') {
        mk('rect', { x: 600, y: 760, width: 22, height: 180, fill: '#4d5258' }, g); mk('rect', { x: 560, y: 930, width: 100, height: 14, fill: '#3a3e44' }, g);
        mk('circle', { cx: 611, cy: 700, r: 80, fill: '#8a8f96', stroke: '#5a5f66', 'stroke-width': 6 }, g); mk('circle', { cx: 611, cy: 700, r: 30, fill: '#5a5f66' }, g);
        mk('path', { d: 'M 560,660 q 20,-10 30,6 M 640,740 q 14,4 20,-12', stroke: '#3a2a1a', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, g);
        mk('rect', { x: 720, y: 640, width: 56, height: 140, rx: 10, fill: '#d32f2f' }, g); mk('rect', { x: 734, y: 620, width: 28, height: 22, rx: 4, fill: '#ccc' }, g);
        mk('rect', { x: 724, y: 670, width: 48, height: 60, fill: '#fff' }, g);
        txt(g, 748, 694, 'BRAKE', 'ppe-lbl', { 'text-anchor': 'middle', style: 'font-size:11px;fill:#222' }); txt(g, 748, 710, 'CLEANER', 'ppe-lbl', { 'text-anchor': 'middle', style: 'font-size:10px;fill:#222' });
        mk('path', { d: 'M 748,724 l -8,-6 q 4,-10 8,-14 q 4,4 8,14 z', fill: '#d32f2f' }, g);
        txt(g, 700, 590, 'BRAKE PART + CLEANER', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:22px;fill:#2a3040' });
      } else {
        mk('path', { d: 'M 600,520 Q 640,470 760,470 L 840,470 L 840,800 L 560,800 Q 540,700 600,520 Z', fill: '#3d6fb6' }, g);
        mk('rect', { x: 580, y: 680, width: 30, height: 18, rx: 4, fill: '#fff2bf' }, g);
        mk('circle', { cx: 760, cy: 800, r: 60, fill: '#1d1e23' }, g); mk('circle', { cx: 760, cy: 800, r: 30, fill: '#a9b0ba' }, g);
        mk('path', { d: 'M 590,950 l 10,-90 h 90 l 10,90 z', fill: '#e2e6ea', stroke: '#8a9099', 'stroke-width': 3 }, g);
        for (var b = 0; b < 7; b++) mk('circle', { cx: 610 + b * 12, cy: 858 - (b % 2) * 8, r: 10 + (b % 3) * 3, fill: '#fff', opacity: 0.9 }, g);
        mk('rect', { x: 650, y: 820, width: 46, height: 30, rx: 8, fill: '#f2c230' }, g);
        txt(g, 700, 430, 'WASH BAY', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:24px;fill:#2a3040' });
      }
    }

    /* ======== locker ======== */
    function tileXY(i) { var c = i % 4, r = Math.floor(i / 4); return [TILE.x + c * (TILE.w + TILE.gap), TILE.y + r * (TILE.h + TILE.gap)]; }
    function drawLocker() {
      var g = st.lockL; g.innerHTML = '';
      mk('rect', { x: 870, y: 30, width: 710, height: 940, rx: 18, fill: '#59647a', stroke: '#3a4254', 'stroke-width': 6 }, g);
      mk('rect', { x: 884, y: 44, width: 682, height: 912, rx: 12, fill: '#1e2433' }, g);
      for (var v = 0; v < 6; v++) mk('rect', { x: 1150 + v * 26, y: 60, width: 14, height: 40, rx: 4, fill: '#2c3446' }, g);
      txt(g, 1225, 135, 'YOUR LOCKER', 'ppe-big', { 'text-anchor': 'middle', style: 'font-size:26px;fill:#9fb0d0;letter-spacing:3px' });
      st.tiles = {};
      LOCKER.forEach(function (id, i) {
        var p = tileXY(i), t = mk('g', { class: 'ppe-tile', tabindex: 0, role: 'button', 'aria-label': ITEMS[id].name + '. Drag onto the student, or press Enter to put it on.', transform: 'translate(' + p[0] + ',' + p[1] + ')' }, g);
        mk('rect', { class: 'ppe-tbg', width: TILE.w, height: TILE.h, rx: 16, fill: '#2a3142', stroke: '#47506a', 'stroke-width': 3 }, t);
        var ig = mk('g', { transform: 'translate(75,62)' }, t); icon(id, ig);
        txt(t, 75, 136, ITEMS[id].name, 'ppe-lbl', { 'text-anchor': 'middle', style: ITEMS[id].name.length > 13 ? 'font-size:17px' : (ITEMS[id].name.length > 11 ? 'font-size:19px' : '') });
        t.addEventListener('pointerdown', function (ev) { startDrag(ev, id, 'locker'); });
        t.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (isOn(id)) takeOff(id); else putOn(id); } });
        st.tiles[id] = t;
      });
      txt(g, 1225, TRAY.y - 14, 'JEWELRY TRAY (stays in the locker)', 'ppe-lbl', { 'text-anchor': 'middle', style: 'fill:#9fb0d0' });
      st.trayG = mk('g', {}, g);
    }
    function drawTray() {
      var g = st.trayG; g.innerHTML = '';
      ['necklace', 'watch', 'ring'].forEach(function (id, i) {
        var x = TRAY.x + 40 + i * 210, y = TRAY.y;
        mk('rect', { x: x, y: y, width: 180, height: 120, rx: 14, fill: '#151a26', stroke: '#47506a', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, g);
        if (isOn(id) || !st.had[id]) return;
        var t = mk('g', { class: 'ppe-tile', tabindex: 0, role: 'button', 'aria-label': ITEMS[id].name + ' in the tray', transform: 'translate(' + (x + 90) + ',' + (y + 52) + ') scale(.9)' }, g);
        mk('rect', { x: -60, y: -55, width: 120, height: 110, fill: 'transparent' }, t);
        icon(id, t);
        txt(g, x + 90, y + 112, ITEMS[id].name, 'ppe-lbl', { 'text-anchor': 'middle', style: 'font-size:16px' });
        t.addEventListener('pointerdown', function (ev) { startDrag(ev, id, 'locker'); });
      });
    }
    function isOn(id) { return st.on[ITEMS[id].slot] === id; }
    function refresh() {
      drawFigure();
      LOCKER.forEach(function (id) { st.tiles[id].classList.toggle('on', isOn(id)); st.tiles[id].setAttribute('opacity', isOn(id) ? 0.38 : 1); });
      drawTray();
      if (st.phase === 'dress') dressGlow();
    }
    function putOn(id) {
      var slot = ITEMS[id].slot, old = st.on[slot];
      st.on[slot] = id; sfx.clip(); refresh();
      if (old && old !== id) say('Swapped: ' + ui.esc(ITEMS[old].name) + ' back to the locker, ' + ui.esc(ITEMS[id].name) + ' on.', 'Swapped: ' + ITEMS[old].name + ' back to the locker, ' + ITEMS[id].name + ' on.', '');
      else fb.innerHTML = '';
    }
    function takeOff(id) { var slot = ITEMS[id].slot; if (st.on[slot] === id) { delete st.on[slot]; F.tone(500, 0.06, 0.1, 'triangle'); refresh(); fb.innerHTML = ''; } }

    /* ======== dragging (mouse + touch) ======== */
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inDrop(p) { return p.x >= DROP[0] && p.x <= DROP[0] + DROP[2] && p.y >= DROP[1] && p.y <= DROP[1] + DROP[3]; }
    function startDrag(ev, id, from) {
      if (st.busy || st.phase !== 'dress') return;
      ev.preventDefault(); ev.stopPropagation(); F.audio();
      var p0 = toSvg(ev), moved = false, ghost = null, tgt = ev.currentTarget;
      try { tgt.setPointerCapture(ev.pointerId); } catch (e) {}
      function mv(e) {
        var p = toSvg(e);
        if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) > 12) {
          moved = true; svg.classList.add('dragging');
          ghost = mk('g', { class: 'ppe-ghost' }, svg); icon(id, mk('g', { transform: 'scale(1.1)' }, ghost));
        }
        if (ghost) ghost.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')');
      }
      function up(e) {
        tgt.removeEventListener('pointermove', mv); tgt.removeEventListener('pointerup', up); tgt.removeEventListener('pointercancel', up);
        svg.classList.remove('dragging'); if (ghost) ghost.remove();
        var p = toSvg(e);
        if (!moved) { if (from === 'worn') takeOff(id); else if (isOn(id)) takeOff(id); else putOn(id); return; }
        if (from === 'locker' && inDrop(p)) putOn(id);
        else if (from === 'worn' && !inDrop(p)) takeOff(id);
      }
      tgt.addEventListener('pointermove', mv); tgt.addEventListener('pointerup', up); tgt.addEventListener('pointercancel', up);
    }

    /* ======== flow ======== */
    function reset() {
      ui.stopTalk();
      st = { order: JOBS.slice().sort(function () { return Math.random() - 0.5; }), j: 0, mistakes: 0, log: [], busy: false };
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="ppebg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd5df"/><stop offset=".78" stop-color="#b7bec9"/><stop offset=".78" stop-color="#9a9ea6"/><stop offset="1" stop-color="#8a8e96"/></linearGradient>';
      mk('rect', { width: 870, height: 1000, fill: 'url(#ppebg)' }, svg);
      mk('rect', { x: 870, width: 730, height: 1000, fill: '#2a2f3d' }, svg);
      st.drop = mk('rect', { x: DROP[0], y: DROP[1], width: DROP[2], height: DROP[3], rx: 30, class: 'ppe-drop', fill: 'rgba(255,225,77,.08)', stroke: '#ffcf33', 'stroke-width': 5, 'stroke-dasharray': '16 12', opacity: 0 }, svg);
      st.propL = mk('g', {}, svg); st.figL = mk('g', {}, svg); st.lockL = mk('g', {}, svg); st.btnL = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      drawLocker();
      startJob();
    }
    function startJob() {
      var j = job();
      /* walks in from the hallway in street clothes */
      st.on = {}; st.had = {};
      var jw = ['necklace', 'watch', 'ring'].sort(function () { return Math.random() - 0.5; }).slice(0, 1 + Math.floor(Math.random() * 2));
      jw.forEach(function (id) { st.on[ITEMS[id].slot] = id; st.had[id] = true; });
      if (Math.random() < 0.45) st.on.body = 'hoodie';
      if (Math.random() < 0.35) st.on.ears = 'headphones';
      if (Math.random() < 0.3) st.on.feet = 'sandals';
      st.phase = 'dress'; st.fx.innerHTML = ''; st.figL.removeAttribute('transform');
      goButtons();
      drawProp(); refresh(); showStats();
      dressStep();
      fb.innerHTML = '';
    }
    function dressStep() {
      var j = job(), m = j.task + ' Drag gear on (or off), then tap Go to work.';
      stepEl.innerHTML = '<span class="ppe-job"><b>' + j.icon + ' ' + ui.esc(m) + '</b> ' + ui.sayBtn(m) + '</span>';
    }
    function check() {
      var j = job(), need = ALWAYS_NEED.concat(j.need), bad = ALWAYS_BAD.concat(j.bad), probs = [];
      need.forEach(function (id) { if (!isOn(id)) probs.push({ id: id, kind: 'missing' }); });
      bad.forEach(function (id) { if (isOn(id)) probs.push({ id: id, kind: 'bad' }); });
      return probs;
    }
    function whyMissing(id, jid) { var w = WHY_MISSING[id]; return (w[jid] ? w[jid] + ' ' : '') + w.all; }
    function whyBad(id, jid) { return (WHY_BAD_JOB[jid] && WHY_BAD_JOB[jid][id]) || WHY_BAD[id]; }
    function rightList(j) { return names(ALWAYS_NEED.slice(0, 1).concat(j.need, ALWAYS_NEED.slice(1))); }
    function go() {
      if (st.busy || st.phase !== 'dress') return;
      var j = job(), probs = check();
      if (!probs.length) return success();
      st.mistakes += probs.length; showStats(); st.busy = true; st.phase = 'oops'; act.innerHTML = ''; svgBtn(null);
      nextOn([]); bar('Watch what happens at work.');
      st.log.push({ job: j, probs: probs });
      var anim = pickAnim(j, probs);
      anim.fn(function () {
        var html = '<b>✗ Not safe for this job.</b><ul>' + probs.map(function (p) {
          return '<li>' + (p.kind === 'missing' ? 'Missing: <b>' + ui.esc(ITEMS[p.id].name.toLowerCase()) + '</b>. ' + ui.esc(whyMissing(p.id, j.id)) : 'Take off: <b>' + ui.esc(ITEMS[p.id].name.toLowerCase()) + '</b>. ' + ui.esc(whyBad(p.id, j.id))) + '</li>';
        }).join('') + '</ul><div class="rightans">For this job wear: ' + ui.esc(list(rightList(j))) + '. No jewelry, headphones, hoodies or sandals.</div>';
        var text = 'Not safe for this job. ' + probs.map(function (p) { return p.kind === 'missing' ? 'Missing: ' + ITEMS[p.id].name + '. ' + whyMissing(p.id, j.id) : 'Take off: ' + ITEMS[p.id].name + '. ' + whyBad(p.id, j.id); }).join(' ') + ' For this job wear: ' + list(rightList(j)) + '.';
        say(html, text, 'bad');
        act.innerHTML = '<button class="btn primary" id="ppefix">Fix my gear and try again</button>';
        var fix = function () { st.busy = false; st.phase = 'dress'; st.fx.innerHTML = ''; st.figL.removeAttribute('transform'); fb.innerHTML = ''; goButtons(); refresh(); dressStep(); };
        document.getElementById('ppefix').onclick = fix;
        bar('Read why, then tap Fix my gear.');
        nextOn([svgBtn('Fix my gear', fix), document.getElementById('ppefix')]);
      });
    }
    function success() {
      var j = job(), need = ALWAYS_NEED.concat(j.need);
      var extra = Object.keys(st.on).map(function (k) { return st.on[k]; }).filter(function (id) { return need.indexOf(id) < 0; });
      st.phase = 'ok'; sfx.clip(); setTimeout(sfx.clip, 120);
      var ck = mk('g', {}, st.fx);
      mk('circle', { cx: FIG.x + 170, cy: 260, r: 52, fill: '#3ecf8e' }, ck);
      mk('path', { d: 'M ' + (FIG.x + 146) + ',260 l 18,18 l 32,-36', fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ck);
      ck.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: RM ? 1 : 350, fill: 'forwards' });
      var html = '<b>✓ Dressed for the job!</b> ' + ui.esc(cap(list(rightList(j)))) + '.' + (j.note ? ' ' + ui.esc(j.note) : '') + (extra.length ? ' <span class="small">Also fine, but not needed here: ' + ui.esc(list(names(extra))) + '.</span>' : '');
      say(html, 'Dressed for the job! ' + cap(list(rightList(j))) + '.' + (j.note ? ' ' + j.note : '') + (extra.length ? ' Also fine, but not needed here: ' + list(names(extra)) + '.' : ''), 'good');
      st.log.push({ job: j, ok: true });
      var last = st.j >= JOBS.length - 1;
      act.innerHTML = '<button class="btn primary" id="ppenext">' + (last ? 'See my results' : 'Next job ➜') + '</button>';
      var nx = function () { if (last) return done(); st.j++; startJob(); };
      document.getElementById('ppenext').onclick = nx;
      bar(last ? 'Dressed right! Tap See my results.' : 'Dressed right! Tap Next job.');
      nextOn([svgBtn(last ? 'See my results' : 'Next job ➜', nx), document.getElementById('ppenext')]);
    }
    function done() {
      st.phase = 'done'; st.j = JOBS.length - 1; showStats();
      var pct = Math.max(0, 100 - st.mistakes * 5); ui.setBest('sim:ppe', pct); if (!st.mistakes) ui.confetti();
      svgBtn(null); bar('Read your results, or tap Do it again.');
      var rows = JOBS.map(function (j) { return '<tr><td>' + j.icon + ' <b>' + ui.esc(j.title) + '</b></td><td>' + ui.esc(cap(list(rightList(j)))) + (j.bad.length ? '. Not ' + ui.esc(list(names(j.bad))) : '') + '</td></tr>'; }).join('');
      var speech = 'All 6 jobs done. Mistakes: ' + st.mistakes + '. Every job: safety glasses and steel-toe boots. No jewelry, headphones, hoodies or sandals. ' + JOBS.map(function (j) { return j.title + ': ' + list(rightList(j)) + '.'; }).join(' ');
      fb.innerHTML = '<div class="msg ' + (st.mistakes ? '' : 'good') + '"><b>' + (st.mistakes ? '✓ All 6 jobs done.' : '🎉 All 6 jobs done with no mistakes!') + '</b> Mistakes: ' + st.mistakes + '.' +
        '<div class="rightans"><b>Every job:</b> safety glasses (the most important PPE) and steel-toe boots. Jewelry off. No headphones, loose hoodies or sandals. Long hair tied back around anything that spins.</div>' +
        '<table class="ppe-tbl">' + rows + '</table></div>' + ui.sayBtn(speech, 'Read');
      act.innerHTML = '<button class="btn primary" id="ppeagain">Do it again</button>';
      document.getElementById('ppeagain').onclick = reset;
      nextOn([document.getElementById('ppeagain')]);
    }

    /* ======== consequences ======== */
    function caption(s, y) {
      var t = txt(st.fx, 435, y || 150, s, 'ppe-cap', { 'text-anchor': 'middle' });
      t.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: RM ? 1 : 300, fill: 'forwards' });
    }
    function flash(color) { var wrap = svg.closest('.simwrap'); if (!wrap) return; var d = document.createElement('div'); d.className = 'simflash'; if (color) d.style.background = color; wrap.appendChild(d); setTimeout(function () { d.remove(); }, 700); }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    function fly(from, to, color, r, ms, done) {
      var c = mk('circle', { cx: from[0], cy: from[1], r: r, fill: color }, st.fx);
      tween(ms, function (k) { c.setAttribute('cx', from[0] + (to[0] - from[0]) * k); c.setAttribute('cy', from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 60); }, function () { c.remove(); done(); });
    }
    function source(j) { return { grind: [530, 620], air: [600, 690], oil: [611, 210], battery: [640, 640], chem: [740, 630], wash: [640, 850] }[j.id]; }
    function pickAnim(j, probs) {
      var has = function (id, kind) { return probs.some(function (p) { return p.id === id && (!kind || p.kind === kind); }); };
      if (j.spin && (has('necklace') || has('hoodie') || has('hairtie'))) return { fn: function (d) { caught(has('hairtie') ? 'hair' : has('necklace') ? 'necklace' : 'hoodie', d); } };
      if (j.id === 'battery' && (has('ring') || has('watch'))) return { fn: zap };
      if (has('glasses')) return { fn: function (d) { eye(j, d); } };
      if (has('faceshield')) return { fn: face };
      if (has('nitrile') || has('mechgloves')) return { fn: function (d) { chemHand(j, d); } };
      if (has('earpro')) return { fn: ears };
      if (has('bumpcap')) return { fn: bonk };
      if (has('boots') || has('sandals')) return { fn: function (d) { toes(j, d); } };
      if (has('headphones')) return { fn: noHear };
      return { fn: function (d) { var p = probs[0], g = st.fig.querySelector('[data-item="' + p.id + '"]'); if (g) g.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 400, iterations: 3 }); caption('Take that off!', 150); F.tone(300, 0.2, 0.15, 'square'); setTimeout(d, 1300); } };
    }
    function eye(j, done) {
      var to = st.eyes[1], from = source(j), hot = j.id === 'grind' || j.id === 'air';
      fly(from, to, hot ? '#ffe14d' : (j.id === 'oil' ? '#2a1d0e' : j.id === 'wash' ? '#bfe6ff' : '#c7f26b'), 8, 420, function () {
        flash('#ff2020'); F.tone(880, 0.25, 0.2, 'square');
        st.eyeG.innerHTML = '';
        mk('path', { d: 'M -19,-300 l 12,12 M -7,-300 l -12,12 M 7,-300 l 12,12 M 19,-300 l -12,12', stroke: '#c0263c', 'stroke-width': 4, 'stroke-linecap': 'round' }, st.eyeG);
        var hit = mk('circle', { cx: to[0], cy: to[1], r: 20, fill: 'none', stroke: '#ff2020', 'stroke-width': 7 }, st.fx);
        hit.animate([{ r: 14, opacity: 1 }, { r: 70, opacity: 0 }], { duration: 800, iterations: 2 });
        caption(hot ? 'OUCH! Something in my eye!' : 'OUCH! It splashed in my eye!');
        setTimeout(done, 1500);
      });
    }
    function face(done) {
      var n = 0;
      for (var i = 0; i < 8; i++) (function (i) { setTimeout(function () { fly([530, 620], [FIG.x + rnd(-60, 60), FIG.y - rnd(560, 640)], '#ffb21c', 6, 300, function () { n++; }); }, i * 80); })(i);
      setTimeout(function () { flash('#ff6a00'); sfx.spark(); caption('Sparks hit my face!'); }, 700);
      setTimeout(done, 1900);
    }
    function chemHand(j, done) {
      var h = st.hand, i;
      for (i = 0; i < 6; i++) (function (i) { setTimeout(function () { var d = mk('path', { d: 'M 0,0 q -7,12 0,16 q 7,-4 0,-16 z', fill: j.id === 'oil' ? '#2a1d0e' : j.id === 'battery' ? '#c7f26b' : '#9ad1ff', transform: 'translate(' + (h[0] + rnd(-14, 14)) + ',' + (h[1] - 160) + ') scale(1.6)' }, st.fx); d.animate([{ transform: 'translate(' + (h[0] + rnd(-14, 14)) + 'px,' + (h[1] - 160) + 'px) scale(1.6)' }, { transform: 'translate(' + (h[0] + rnd(-10, 10)) + 'px,' + (h[1] - 20) + 'px) scale(1.6)' }], { duration: RM ? 1 : 380, fill: 'forwards' }); }, i * 120); })(i);
      setTimeout(function () {
        var burn = mk('circle', { cx: h[0], cy: h[1], r: 38, fill: '#ff3b3b', opacity: 0 }, st.fx);
        burn.animate([{ opacity: 0 }, { opacity: 0.55 }], { duration: RM ? 1 : 500, fill: 'forwards' });
        F.tone(300, 0.3, 0.15, 'sawtooth');
        caption(j.id === 'oil' ? 'Used oil soaking into my skin!' : j.id === 'battery' ? 'Acid burn!' : 'The chemical burns!');
      }, 820);
      setTimeout(done, 2000);
    }
    function ears(done) {
      var head = [FIG.x, FIG.y - 296 * FIG.s];
      for (var i = 0; i < 4; i++) { var a = mk('path', { d: 'M 0,-40 q 26,40 0,80', fill: 'none', stroke: '#ffe14d', 'stroke-width': 7, 'stroke-linecap': 'round', transform: 'translate(560,680)' }, st.fx); a.animate([{ transform: 'translate(580px,680px)', opacity: 1 }, { transform: 'translate(' + (head[0] + 110) + 'px,' + head[1] + 'px)', opacity: 0.3 }], { duration: RM ? 1 : 700, delay: RM ? 0 : i * 150, fill: 'forwards' }); }
      F.noise(0.8, 0.5, 3000);
      setTimeout(function () {
        F.tone(3600, 1.2, 0.06, 'sine');
        [-1, 1].forEach(function (sd) { for (var r = 0; r < 3; r++) mk('path', { d: 'M ' + (head[0] + sd * (100 + r * 22)) + ',' + (head[1] - 30 - r * 8) + ' q ' + (sd * 14) + ',' + (30 + r * 8) + ' 0,' + (60 + r * 16), fill: 'none', stroke: '#ff5a5a', 'stroke-width': 6, 'stroke-linecap': 'round' }, st.fx); });
        txt(st.fx, head[0], head[1] - 150, 'EEEEEEEE…', 'ppe-cap', { 'text-anchor': 'middle', style: 'font-size:46px' });
        caption('My ears are ringing!', 110);
      }, 800);
      setTimeout(done, 2200);
    }
    function bonk(done) {
      tween(260, function (k) { st.figL.setAttribute('transform', 'translate(0,' + (-60 * Math.sin(k * Math.PI)) + ')'); }, function () {
        F.noise(0.25, 0.6, 600); shake();
        var head = [FIG.x, 240];
        for (var i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5; txt(st.fx, head[0] + Math.cos(a) * 70, head[1] + Math.sin(a) * 30, '★', 'ppe-cap', { 'text-anchor': 'middle', style: 'font-size:34px' }); }
        caption('BONK! Head hit the car!', 330);
      });
      setTimeout(done, 1700);
    }
    function toes(j, done) {
      var foot = [FIG.x + 30 * FIG.s, FIG.y - 20], gg = mk('g', {}, st.fx);
      if (j.id === 'battery') { mk('rect', { x: -60, y: -40, width: 120, height: 80, rx: 6, fill: '#2b2d33' }, gg); mk('rect', { x: -46, y: -52, width: 20, height: 12, fill: '#c62828' }, gg); }
      else { mk('circle', { r: 40, fill: '#1d1e23' }, gg); mk('circle', { r: 20, fill: '#a9b0ba' }, gg); }
      tween(420, function (k) { gg.setAttribute('transform', 'translate(' + foot[0] + ',' + (foot[1] - 500 * (1 - k * k) - 30) + ')'); }, function () {
        F.noise(0.4, 0.8, 400); F.tone(60, 0.4, 0.4, 'sine'); shake(); flash('#ff3030');
        caption('THUNK! Right on the toes!', 330);
        setTimeout(done, 1300);
      });
    }
    function zap(done) {
      var h = st.hand; flash(); F.sparks(st.fx, h[0], h[1], 18);
      var glow = mk('circle', { cx: h[0], cy: h[1], r: 26, fill: '#ff6a00', opacity: 0.7 }, st.fx);
      glow.animate([{ opacity: 0.9 }, { opacity: 0.2 }, { opacity: 0.9 }], { duration: 300, iterations: 4 });
      caption('ZAP! Metal shorted the battery!');
      setTimeout(done, 1800);
    }
    function caught(what, done) {
      var w = st.spinAt, attach = what === 'hair' ? [FIG.x + 36 * FIG.s, FIG.y - 260 * FIG.s] : what === 'necklace' ? [FIG.x, FIG.y - 226 * FIG.s] : [FIG.x + 10 * FIG.s, FIG.y - 160 * FIG.s];
      var line = mk('path', { d: '', fill: 'none', stroke: what === 'hair' ? HAIR : what === 'necklace' ? '#e0b400' : '#f2f2f2', 'stroke-width': what === 'hair' ? 14 : 6, 'stroke-linecap': 'round' }, st.fx);
      tween(700, function (k) {
        var tx = attach[0] + (w[0] - attach[0]) * k, ty = attach[1] + (w[1] - attach[1]) * k;
        line.setAttribute('d', 'M ' + attach[0] + ',' + attach[1] + ' Q ' + ((attach[0] + tx) / 2) + ',' + (Math.max(attach[1], ty) + 40 * (1 - k)) + ' ' + tx + ',' + ty);
      }, function () {
        F.noise(0.5, 0.5, 1500); flash('#ff2020'); shake();
        tween(400, function (k) { st.figL.setAttribute('transform', 'rotate(' + (8 * k) + ' ' + FIG.x + ' ' + FIG.y + ')'); });
        caption(what === 'hair' ? 'YANK! Hair caught in the spinning part!' : what === 'necklace' ? 'YANK! Necklace caught!' : 'YANK! Hoodie string caught!', 150);
        setTimeout(done, 1500);
      });
    }
    function noHear(done) {
      var b = mk('g', {}, st.fx);
      mk('rect', { x: 560, y: 250, width: 260, height: 90, rx: 20, fill: '#fff', stroke: '#222', 'stroke-width': 4 }, b);
      mk('path', { d: 'M 620,338 l -20,40 l 50,-40 z', fill: '#fff', stroke: '#222', 'stroke-width': 4 }, b);
      txt(b, 690, 308, 'LOOK OUT!', 'ppe-big', { 'text-anchor': 'middle', style: 'fill:#c0263c;font-size:36px' });
      b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: RM ? 1 : 300, fill: 'forwards' });
      setTimeout(function () { txt(st.fx, FIG.x, 150, '♪ ♫ ♪', 'ppe-cap', { 'text-anchor': 'middle', style: 'fill:#e8458b;stroke:#fff' }); F.tone(220, 0.3, 0.15, 'square'); caption('Didn’t hear the warning!', 420); }, 700);
      setTimeout(done, 1900);
    }

    reset();
  };
})();
