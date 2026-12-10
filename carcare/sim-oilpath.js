/* asl.cool/carcare: Oil's journey, the oiling system (2026-12-09).
   Part 1: a cutaway engine. Drag the parts in the order the oil reaches them: pan, pickup tube, pump, filter, galleries, bearings,
           then say where the oil goes next (back to the pan). Start the engine: oil flows and the pressure gauge rises.
   Part 2: oil's 6 jobs. Tap the spot on the running engine where oil does each job.
   Part 3: trouble. A clogged filter (bypass valve), a low oil level (pickup sucks air, red light; keep driving = the engine seizes),
           and sludge from skipped oil changes (drag the miles; the pickup screen clogs).
   Part 4: read the bottle. Tap the parts of the API donut, then drag the right bottle to a gasoline car and a diesel truck.
   Facts from the class notes (data1.js, unit 'oil'). */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'oilpath', unit: 'oil', icon: '🫗', title: 'Oil’s journey (the oiling system)', sub: 'Build the oil’s path, start the engine, then see what goes wrong.' });

  var CSS = '.oilp-lbl{font:800 26px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.oilp-lblw{font:800 24px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.oilp-gt{font:800 24px system-ui,sans-serif;fill:#eef0fa;pointer-events:none}' +
    '.oilp-tile{cursor:grab}.oilp-tile.drag{cursor:grabbing}.oilp-tile.drag .oilp-tbg{filter:drop-shadow(6px 14px 8px rgba(0,0,0,.3))}' +
    '.oilp-tile.sel .oilp-tbg{stroke:#ffb800;stroke-width:7}' +
    '.oilp-tname{font:800 32px system-ui,sans-serif;fill:#1b1e3a;pointer-events:none}' +
    '.oilp-tsub{font:600 22px system-ui,sans-serif;fill:#4a5170;pointer-events:none}' +
    '.oilp-slot{fill:rgba(255,207,51,.2);stroke:#ffb800;stroke-width:6;stroke-dasharray:16 10;cursor:pointer;animation:oilppulse 1.4s ease-in-out infinite}' +
    '.oilp-slot.near{fill:rgba(255,207,51,.45);stroke-width:9}' +
    '@keyframes oilppulse{50%{opacity:.5}}' +
    '.oilp-flow{fill:none;stroke:#ffc93c;stroke-width:8;stroke-linecap:round;stroke-dasharray:10 18;opacity:0;transition:opacity .4s;pointer-events:none}' +
    '.oilp-flow.drip{stroke-dasharray:6 34;stroke-width:9}' +
    '.oilp-flow.on{opacity:1;animation:oilpflow .7s linear infinite}' +
    '.oilp-flow.dirty{stroke:#8a5414}.oilp-flow.slow{animation-duration:2.4s;opacity:.55}' +
    '.oilp-flow.air{stroke:#ffffff;stroke-dasharray:5 22;opacity:.9}' +
    '@keyframes oilpflow{to{stroke-dashoffset:-28}}' +
    '.oilp-hot{cursor:pointer}.oilp-hot .oilp-dot{fill:#ffcf33;stroke:#1b1e3a;stroke-width:4;animation:oilppulse 1.4s ease-in-out infinite}' +
    '.oilp-hot .oilp-hit{fill:rgba(0,0,0,0)}' +
    '.oilp-hot.done .oilp-dot{fill:#3ecf8e;animation:none}' +
    '.oilp-hot.show .oilp-dot{fill:#ff7a1c;stroke:#fff}' +
    '.oilp-tap{cursor:pointer}.oilp-tap.show{stroke:#ffb800;stroke-width:8;stroke-dasharray:14 9}' +
    '.oilp-grab{cursor:grab}.oilp-grab.drag{cursor:grabbing}' +
    '.oilp-grab.picked{filter:drop-shadow(0 0 5px #ffe14d) drop-shadow(0 0 5px #ffe14d) drop-shadow(0 14px 10px rgba(0,0,0,.45))}.oilp-pickzone{cursor:pointer}' +
    '.oilp-ch{display:flex;flex-direction:column;gap:8px;width:100%}.oilp-ch .choice{width:100%}' +
    '.oilp-q{font-weight:800;width:100%;display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.oilp-seize{font:900 110px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:10px;paint-order:stroke;transform-box:fill-box;transform-origin:center;pointer-events:none}' +
    '.oilp-knock{font:900 44px system-ui,sans-serif;fill:#fff;stroke:#7a1400;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
    '@media (prefers-reduced-motion:reduce){.oilp-slot,.oilp-flow.on,.oilp-hot .oilp-dot{animation:none}}';
  function addCss() { if (document.getElementById('oilpath-style')) return; var s = document.createElement('style'); s.id = 'oilpath-style'; s.textContent = CSS; document.head.appendChild(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/✗|✓|💥|🎉|🔑|🚗/g, '').replace(/→/g, ' to ').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var ORDER = ['pan', 'pick', 'pump', 'filt', 'gal', 'bear'];
  var PART = {
    pan: { name: 'Oil pan', sub: 'holds the oil (drain plug)', slot: [500, 790], r: 100 },
    pick: { name: 'Pickup tube', sub: 'a tube with a screen', slot: [430, 790], r: 80 },
    pump: { name: 'Oil pump', sub: 'pushes oil under pressure', slot: [360, 704], r: 70 },
    filt: { name: 'Oil filter', sub: 'traps dirt', slot: [190, 568], r: 95 },
    gal: { name: 'Oil galleries', sub: 'passages to moving parts', slot: [285, 400], r: 90 },
    bear: { name: 'Bearings', sub: 'crankshaft and camshaft', slot: [500, 620], r: 80 }
  };
  /* what the oil does at each part (said when it is placed, and as the right answer after a wrong one) */
  var NEXT = {
    pan: 'The <b>oil pan</b> comes first. It is the bottom of the engine and holds the oil while the engine is off. The <b>drain plug</b> is at the bottom of the pan.',
    pick: 'Next is the <b>pickup tube</b>. It reaches down into the oil in the pan. Its <b>screen</b> keeps big chunks out.',
    pump: 'Next is the <b>oil pump</b>. It pulls oil up the pickup tube and pushes it through the engine <b>under pressure</b>.',
    filt: 'Next is the <b>oil filter</b>. The pump pushes the oil through it to trap dirt before the oil reaches the moving parts.',
    gal: 'Next are the <b>oil galleries</b>: passages drilled through the engine. They carry the clean oil to the moving parts.',
    bear: 'Last are the <b>bearings</b> on the crankshaft and camshaft. The oil makes a thin film there so metal never touches metal.'
  };
  /* why a part can't be next yet */
  var WHY = {
    pick: 'The pickup tube sits down in the oil, inside the pan. Oil doesn’t reach it until the pan is there.',
    pump: 'The pump gets its oil through the pickup tube. It can’t be next yet.',
    filt: 'The filter gets its oil from the pump. Nothing pushes oil through the filter until the pump is in place.',
    gal: 'Oil goes through the filter <b>before</b> the galleries, so only clean oil reaches the moving parts.',
    bear: 'Oil reaches the bearings through the galleries. They come right before the bearings.'
  };
  var FLOW = {
    s1: 'M440,826 L440,760 Q440,716 394,708',
    s2: 'M326,700 L250,700 L250,656',
    s3: 'M244,652 L200,632 L200,506 L244,494',
    s4: 'M262,500 L285,500 L285,170 L468,170',
    s5: 'M285,500 L285,620 L466,620',
    r1: 'M500,656 L500,776',
    r2: 'M700,222 L715,222 L715,776',
    by: 'M252,654 C306,620 306,530 252,496'
  };
  var JOBS = [
    { k: 'lub', x: 500, y: 620, name: 'Lubricates', find: 'Tap where oil LUBRICATES: a thin film that keeps two metal parts from touching.',
      fact: '<b>Lubricates.</b> At the crankshaft bearing, a thin film of oil keeps the spinning crankshaft from ever touching the bearing. Metal on metal would wear out fast.',
      hint: 'Look for a spinning shaft sitting in a bearing, down low.' },
    { k: 'fric', x: 500, y: 222, name: 'Reduces friction', find: 'Tap where oil REDUCES FRICTION between two parts that rub and slide.',
      fact: '<b>Reduces friction.</b> The cam lobe rubs on the lifter thousands of times a minute. Oil makes it slippery. Less friction means less wear and less heat.',
      hint: 'Look up top, where the spinning camshaft pushes on the valve.' },
    { k: 'cool', x: 440, y: 506, name: 'Cools', find: 'Tap where oil COOLS a part that the coolant can’t reach.',
      fact: '<b>Cools.</b> Oil splashes the underside of the hot piston and carries the heat away. Coolant can’t reach in there.',
      hint: 'Look under the hottest moving part: the piston.' },
    { k: 'clean', x: 190, y: 568, name: 'Cleans', find: 'Tap where oil CLEANS: where it drops off the dirt it picked up.',
      fact: '<b>Cleans.</b> Oil picks up dirt and tiny metal bits and carries them to the filter, which traps them.',
      hint: 'Where does the dirt end up?' },
    { k: 'seal', x: 598, y: 330, name: 'Seals', find: 'Tap where oil SEALS a tiny gap.',
      fact: '<b>Seals.</b> Oil fills the tiny gap between the piston rings and the cylinder wall, so the pressure stays above the piston.',
      hint: 'Look where the piston rings meet the cylinder wall.' },
    { k: 'rust', x: 662, y: 160, name: 'Protects (rust)', find: 'Tap where oil PROTECTS bare steel from rust.',
      fact: '<b>Protects.</b> Oil coats the bare steel parts inside the engine, like the valve springs, so moisture and acids can’t rust or corrode them.',
      hint: 'Look for the bare steel spring under the valve cover.' }
  ];
  var GX = 1355, GY = 230; /* pressure gauge center */
  var LEVEL = 780, LOW = 846; /* oil level in the pan (svg y) */

  CC.sims.oilpath = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    box.innerHTML = '<div class="simbar"><div class="simstep" id="opstep"></div><div class="simstats" id="opstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="opsvg" viewBox="0 0 1600 1000" aria-label="A cutaway engine showing the oiling system"></svg></div>' +
      '<div id="opfb" class="simfb"></div><div class="actions" id="opact"></div>';
    var svg = box.querySelector('#opsvg'), stepEl = box.querySelector('#opstep'), fb = box.querySelector('#opfb'), act = box.querySelector('#opact'), stats = box.querySelector('#opstats');
    var wrap = box.querySelector('.simwrap');
    var st = null, L = {}, seized = 0, anim = null;

    /* ---------- small helpers ---------- */
    function txt(x, y, s, cls, parent, anchor) { var e = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls }, parent); e.textContent = s; return e; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || strip(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Part ' + st.part + ' of 4</span><span>Mistakes: ' + st.mistakes + '</span><span>💥 Seized: ' + seized + '</span>'; }
    /* the YOUR TURN bar + the glow on what to touch now (teacher rule: always obvious; choices glow together) */
    function nextOn(els) {
      els = (els || []).filter(function (e) { return !!e; });
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { if (els.indexOf(e) < 0) e.classList.remove('cc-next'); });
      els.forEach(function (e) { e.classList.add('cc-next'); });
    }
    function setStep(s, els) { if (stepEl.getAttribute('data-m') !== s) { stepEl.setAttribute('data-m', s); stepEl.innerHTML = '<b>' + ui.esc(s) + '</b> ' + ui.sayBtn(s); } nextOn(els); showStats(); }
    function plain(label) { return label.replace(/^[^A-Za-z]+/, '').replace(/\s*→\s*$/, ''); }
    function miss(html) { st.mistakes++; showStats(); say(html, 'bad'); sfx.click(); }
    function later(fn, ms) { var id = setTimeout(function () { if (svg.isConnected) fn(); }, ms); st.timers.push(id); return id; }
    function btn(label, primary, fn, bar) { var b = document.createElement('button'); b.className = 'btn' + (primary ? ' primary' : ''); b.textContent = label; b.onclick = fn; act.appendChild(b); if (primary) setStep(bar || 'Tap “' + plain(label) + '” below the picture.', [b]); return b; }
    function show(el, on, ms) { if (!el) return; el.style.transition = RM ? 'none' : 'opacity ' + (ms || 400) + 'ms'; el.style.opacity = on ? 1 : 0; }
    function channel(parent, d, w) {
      mk('path', { d: d, fill: 'none', stroke: '#5d6577', 'stroke-width': (w || 18) + 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, parent);
      mk('path', { d: d, fill: 'none', stroke: '#1d2230', 'stroke-width': w || 18, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, parent);
    }
    function oilCan(parent, cx, cy, s, fill) {
      var g = mk('g', { transform: 'translate(' + cx + ',' + cy + ') scale(' + s + ')' }, parent);
      mk('path', { d: 'M-34,-4 L8,-4 L40,-20 L44,-15 L14,4 L14,18 L-34,18 Z M-34,2 L-50,-8 L-54,-4 L-40,8 Z M-20,-4 L-20,-12 L-6,-12 L-6,-4 Z', fill: fill }, g);
      mk('path', { d: 'M46,-4 Q51,4 46,8 Q41,4 46,-4 Z', fill: fill }, g);
      return g;
    }
    /* choice buttons (neutral, no marks); opts = [label, 1] for the right one, [label, whyHtml or function] for wrong ones */
    function ask(q, opts, onRight) {
      var o = shuffle(opts.slice());
      act.innerHTML = '<div class="oilp-q">' + ui.esc(q) + ' ' + ui.sayBtn(q + ' ' + o.map(function (x, i) { return (i + 1) + '. ' + x[0] + '.'; }).join(' '), 'Read') + '</div>' +
        '<div class="oilp-ch">' + o.map(function (x, i) { return '<button class="choice" data-i="' + i + '">' + ui.esc(x[0]) + '</button>'; }).join('') + '</div>';
      setStep(q + ' Pick an answer below the picture.', [].slice.call(act.querySelectorAll('.choice')));
      [].forEach.call(act.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          if (st.busy) return;
          var x = o[+b.dataset.i];
          if (x[1] === 1) { act.innerHTML = ''; sfx.clip(); onRight(x); return; }
          b.disabled = true; b.classList.remove('cc-next');
          if (typeof x[1] === 'function') x[1](); else miss(x[1]);
        };
      });
    }

    /* ---------- the engine ---------- */
    function drawScene() {
      svg.innerHTML = '';
      L = { p: {} };
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<clipPath id="oilp-panclip"><path d="M270,702 L730,702 L730,742 L684,850 L316,850 L270,742 Z"/></clipPath>' +
        '<linearGradient id="oilp-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e97a6"/><stop offset=".5" stop-color="#b9c0cc"/><stop offset="1" stop-color="#8a93a2"/></linearGradient>' +
        '<radialGradient id="oilp-heat"><stop offset="0" stop-color="#fff2a8"/><stop offset=".45" stop-color="#ff7a1c"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#e6e9ef' }, svg);
      L.side = mk('rect', { x: 1110, y: 0, width: 490, height: 1000, fill: '#d3d8e2' }, svg);
      L.world = mk('g', {}, svg);
      var E = mk('g', {}, L.world);
      txt(560, 960, 'CUTAWAY ENGINE (front view)', 'oilp-lbl', E);
      /* valve cover + oil fill cap */
      mk('path', { d: 'M280,100 L280,74 Q280,60 296,60 L704,60 Q720,60 720,74 L720,100 Z', fill: '#3d4a6b', stroke: '#232a40', 'stroke-width': 4 }, E);
      mk('rect', { x: 584, y: 36, width: 72, height: 26, rx: 7, fill: '#20242f' }, E);
      oilCan(E, 616, 49, 0.42, '#ffcf33');
      /* head with its open chamber (cam, lifter, valve spring) */
      mk('rect', { x: 260, y: 100, width: 480, height: 150, fill: 'url(#oilp-metal)', stroke: '#4a5160', 'stroke-width': 4 }, E);
      mk('rect', { x: 420, y: 112, width: 280, height: 128, rx: 20, fill: '#2b3040' }, E);
      mk('rect', { x: 488, y: 206, width: 24, height: 28, rx: 4, fill: '#9aa3b2', stroke: '#4a5160', 'stroke-width': 3 }, E);
      mk('line', { x1: 500, y1: 234, x2: 500, y2: 254, stroke: '#9aa3b2', 'stroke-width': 8 }, E);
      mk('path', { d: 'M640,128 L684,140 L640,152 L684,164 L640,176 L684,188 L640,200 L684,212', fill: 'none', stroke: '#b9c0cc', 'stroke-width': 7, 'stroke-linejoin': 'round' }, E);
      /* block, cylinder, crankcase */
      mk('rect', { x: 260, y: 250, width: 480, height: 450, fill: 'url(#oilp-metal)', stroke: '#4a5160', 'stroke-width': 4 }, E);
      mk('rect', { x: 290, y: 520, width: 420, height: 180, fill: '#2b3040' }, E);
      mk('rect', { x: 400, y: 250, width: 200, height: 272, fill: '#2b3040' }, E);
      mk('line', { x1: 400, y1: 250, x2: 400, y2: 520, stroke: '#5d6577', 'stroke-width': 6 }, E);
      mk('line', { x1: 600, y1: 250, x2: 600, y2: 520, stroke: '#5d6577', 'stroke-width': 6 }, E);
      mk('path', { d: 'M480,262 L520,262 L511,252 L489,252 Z', fill: '#9aa3b2' }, E);
      /* oil return passage (head to pan) and the dipstick */
      channel(E, 'M700,222 L715,222 L715,700', 16);
      mk('path', { d: 'M772,318 L772,700 L726,800', fill: 'none', stroke: '#7d8696', 'stroke-width': 10, 'stroke-linecap': 'round' }, E);
      L.dip = mk('circle', { cx: 772, cy: 300, r: 20, fill: 'none', stroke: '#f5c537', 'stroke-width': 10 }, E);

      /* ---- the 5 parts that go in before the moving parts ---- */
      var g;
      g = L.p.pan = mk('g', {}, L.world);
      mk('path', { d: 'M260,700 L740,700 L740,744 L692,862 L308,862 L260,744 Z', fill: '#7d8796', stroke: '#4a5160', 'stroke-width': 4 }, g);
      mk('path', { d: 'M270,702 L730,702 L730,742 L684,850 L316,850 L270,742 Z', fill: '#2b3040' }, g);
      var og = mk('g', { 'clip-path': 'url(#oilp-panclip)' }, g);
      L.oil = mk('rect', { x: 260, y: LEVEL, width: 480, height: 100, fill: '#e0a21a' }, og);
      L.sludge = mk('g', { opacity: 0 }, og);
      [[360, 846, 60, 14], [470, 850, 70, 12], [600, 846, 66, 15], [420, 800, 26, 8], [560, 812, 30, 9], [650, 795, 22, 7]].forEach(function (b) { mk('ellipse', { cx: b[0], cy: b[1], rx: b[2], ry: b[3], fill: '#1c1207' }, L.sludge); });
      mk('path', { d: 'M544,862 L576,862 L580,878 L540,878 Z', fill: '#c9ced8', stroke: '#4a5160', 'stroke-width': 3 }, g);

      g = L.p.pick = mk('g', {}, L.world);
      mk('path', { d: FLOW.s1, fill: 'none', stroke: '#8a93a3', 'stroke-width': 18, 'stroke-linecap': 'round' }, g);
      mk('path', { d: FLOW.s1, fill: 'none', stroke: '#1d2230', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: 410, y: 824, width: 60, height: 18, rx: 4, fill: '#c9ced8', stroke: '#4a5160', 'stroke-width': 3 }, g);
      for (var i = 0; i < 5; i++) mk('line', { x1: 420 + i * 10, y1: 826, x2: 420 + i * 10, y2: 840, stroke: '#4a5160', 'stroke-width': 2 }, g);
      L.gunk = mk('g', { opacity: 0 }, g);
      [[422, 832, 16, 10], [446, 830, 18, 11], [462, 835, 12, 9], [436, 842, 22, 7]].forEach(function (b) { mk('ellipse', { cx: b[0], cy: b[1], rx: b[2], ry: b[3], fill: '#1c1207' }, L.gunk); });

      g = L.p.pump = mk('g', {}, L.world);
      mk('circle', { cx: 360, cy: 704, r: 36, fill: '#5b6475', stroke: '#2b3040', 'stroke-width': 4 }, g);
      L.gears = [[347, 704], [373, 704]].map(function (c) {
        var gg = mk('g', {}, g);
        mk('circle', { cx: 0, cy: 0, r: 11, fill: '#c9ced8' }, gg);
        for (var t = 0; t < 8; t++) mk('rect', { x: -3, y: -16, width: 6, height: 7, fill: '#c9ced8', transform: 'rotate(' + t * 45 + ')' }, gg);
        gg.c = c; return gg;
      });

      g = L.p.filt = mk('g', {}, L.world);
      channel(g, 'M326,700 L250,700 L250,656', 16);
      mk('rect', { x: 236, y: 482, width: 26, height: 176, fill: '#7d8696', stroke: '#4a5160', 'stroke-width': 3 }, g);
      L.filt = mk('rect', { x: 140, y: 470, width: 98, height: 196, rx: 16, fill: '#2d6cc4', stroke: '#1b3f78', 'stroke-width': 4 }, g);
      for (var r = 0; r < 3; r++) mk('line', { x1: 146, y1: 630 + r * 10, x2: 232, y2: 630 + r * 10, stroke: '#1b3f78', 'stroke-width': 3 }, g);
      L.filtDirt = mk('g', { opacity: 0 }, g);
      mk('rect', { x: 144, y: 474, width: 90, height: 188, rx: 14, fill: '#5a3a14' }, L.filtDirt);
      for (var d = 0; d < 22; d++) mk('circle', { cx: rnd(152, 226), cy: rnd(482, 654), r: rnd(3, 7), fill: d % 2 ? '#2a1a08' : '#8a6a3a' }, L.filtDirt);
      var ft = txt(189, 576, 'FILTER', 'oilp-lblw', g); ft.setAttribute('transform', 'rotate(-90 189 568)');

      g = L.p.gal = mk('g', {}, L.world);
      channel(g, 'M262,500 L285,500 L285,170 L466,170', 16);
      channel(g, 'M285,500 L285,620 L464,620', 16);

      /* ---- moving parts ---- */
      L.rod = mk('line', { stroke: '#8e97a6', 'stroke-width': 26, 'stroke-linecap': 'round' }, L.world);
      L.piston = mk('g', {}, L.world);
      mk('rect', { x: 404, y: 300, width: 192, height: 110, rx: 8, fill: '#c7ccd6', stroke: '#4a5160', 'stroke-width': 4 }, L.piston);
      [316, 330, 344].forEach(function (y) { mk('line', { x1: 406, y1: y, x2: 594, y2: y, stroke: '#4a5160', 'stroke-width': 4 }, L.piston); });
      mk('circle', { cx: 500, cy: 370, r: 13, fill: '#8e97a6', stroke: '#4a5160', 'stroke-width': 3 }, L.piston);
      L.crank = mk('g', {}, L.world);
      mk('path', { d: 'M438,620 A62,62 0 0 0 562,620 Z', fill: '#6f7888', stroke: '#3a404e', 'stroke-width': 4 }, L.crank);
      mk('rect', { x: 486, y: 576, width: 28, height: 46, fill: '#6f7888' }, L.crank);
      mk('circle', { cx: 500, cy: 580, r: 16, fill: '#aab2bf', stroke: '#3a404e', 'stroke-width': 3 }, L.crank);
      mk('circle', { cx: 500, cy: 620, r: 22, fill: '#aab2bf', stroke: '#3a404e', 'stroke-width': 3 }, L.crank);
      L.cam = mk('g', {}, L.world);
      mk('path', { d: 'M476,170 A24,24 0 0 1 524,170 Q518,196 500,205 Q482,196 476,170 Z', fill: '#6f7888', stroke: '#3a404e', 'stroke-width': 3 }, L.cam);
      mk('circle', { cx: 500, cy: 170, r: 17, fill: '#aab2bf', stroke: '#3a404e', 'stroke-width': 3 }, L.cam);

      g = L.p.bear = mk('g', {}, L.world);
      L.bearRings = [mk('circle', { cx: 500, cy: 620, r: 30, fill: 'none', stroke: '#c99a3a', 'stroke-width': 10 }, g), mk('circle', { cx: 500, cy: 170, r: 25, fill: 'none', stroke: '#c99a3a', 'stroke-width': 9 }, g)];

      /* ---- oil flow, bypass label, hotspots, effects ---- */
      L.flowG = mk('g', {}, L.world); L.flow = {};
      Object.keys(FLOW).forEach(function (k) { L.flow[k] = mk('path', { d: FLOW[k], class: 'oilp-flow' + (k[0] === 'r' ? ' drip' : '') }, L.flowG); });
      L.byLbl = mk('g', { opacity: 0 }, L.world);
      txt(180, 744, 'BYPASS', 'oilp-lblw', L.byLbl); txt(180, 772, 'VALVE OPEN', 'oilp-lblw', L.byLbl);
      L.hot = mk('g', {}, L.world);
      L.fx = mk('g', {}, L.world);
      L.gauge = mk('g', { opacity: 0 }, svg);
      drawGauge();
      L.read = mk('g', {}, svg);
      L.panel = mk('g', {}, svg);
      ORDER.forEach(function (k) { L.p[k].style.opacity = 0; });
      poseEngine();
    }

    function drawGauge() {
      var g = L.gauge;
      mk('circle', { cx: GX, cy: GY, r: 150, fill: '#1b1e3a', stroke: '#4a5170', 'stroke-width': 8 }, g);
      function pt(psi, rr) { var a = (-120 + psi * 3) * Math.PI / 180; return [GX + rr * Math.sin(a), GY - rr * Math.cos(a)]; }
      var a0 = pt(0, 136), a1 = pt(10, 136);
      mk('path', { d: 'M' + a0[0] + ',' + a0[1] + ' A136,136 0 0 1 ' + a1[0] + ',' + a1[1], fill: 'none', stroke: '#f2464b', 'stroke-width': 12 }, g);
      for (var p = 0; p <= 80; p += 10) {
        var q1 = pt(p, 124), q2 = pt(p, 146);
        mk('line', { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1], stroke: '#eef0fa', 'stroke-width': p % 20 ? 3 : 5 }, g);
        if (p % 20 === 0) { var q3 = pt(p, 100); txt(q3[0], q3[1] + 9, String(p), 'oilp-gt', g); }
      }
      txt(GX, GY + 64, 'PSI', 'oilp-gt', g);
      L.needle = mk('g', {}, g);
      mk('line', { x1: GX, y1: GY + 18, x2: GX, y2: GY - 122, stroke: '#ff5a3c', 'stroke-width': 7, 'stroke-linecap': 'round' }, L.needle);
      mk('circle', { cx: GX, cy: GY, r: 14, fill: '#eef0fa' }, g);
      txt(GX, 420, 'OIL PRESSURE', 'oilp-lbl', g);
      L.lamp = mk('rect', { x: GX - 70, y: 452, width: 140, height: 80, rx: 14, fill: '#14161f', stroke: '#4a5170', 'stroke-width': 4 }, g);
      L.lampCan = oilCan(g, GX - 2, 494, 1.05, '#4a4f5e');
      txt(GX, 572, 'Oil pressure light', 'oilp-lbl', g);
    }
    function needle(psi) { L.needle.setAttribute('transform', 'rotate(' + (-120 + psi * 3) + ' ' + GX + ' ' + GY + ')'); }
    function psiTo(target, ms, cb) {
      var from = st.psi, t0 = performance.now(), my = ++st.psiTok;
      if (RM || !ms) { st.psi = target; needle(target); if (cb) cb(); return; }
      (function step(now) {
        if (my !== st.psiTok || !svg.isConnected) return;
        var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); st.psi = from + (target - from) * e; needle(st.psi);
        if (k < 1) requestAnimationFrame(step); else if (cb) cb();
      })(t0);
    }
    function lamp(on) {
      [].forEach.call(L.lampCan.querySelectorAll('path'), function (p) { p.setAttribute('fill', on ? '#ff3b2a' : '#4a4f5e'); });
      L.lamp.style.filter = on ? 'drop-shadow(0 0 14px #ff3b2a)' : '';
      if (on) { F.tone(880, 0.25, 0.18, 'square'); setTimeout(function () { F.tone(880, 0.25, 0.18, 'square'); }, 320); }
    }
    function levelTo(y, ms, cb) {
      var from = +L.oil.getAttribute('y'), t0 = performance.now(), my = ++st.lvlTok;
      if (RM) ms = Math.min(ms, 500);
      (function step(now) {
        if (my !== st.lvlTok || !svg.isConnected) return;
        var k = Math.min(1, (now - t0) / ms); L.oil.setAttribute('y', from + (y - from) * k);
        if (k < 1) requestAnimationFrame(step); else if (cb) cb();
      })(t0);
    }
    function oilColor(k) { /* 0 = fresh amber, 1 = black sludge */
      L.oil.setAttribute('fill', 'rgb(' + Math.round(224 - 194 * k) + ',' + Math.round(162 - 142 * k) + ',' + Math.round(26 - 18 * k) + ')');
    }
    function flowsOn(on, list) { (list || Object.keys(FLOW).filter(function (k) { return k !== 'by'; })).forEach(function (k) { L.flow[k].classList.toggle('on', on); }); }
    function flowClass(cls, on, list) { (list || Object.keys(FLOW)).forEach(function (k) { L.flow[k].classList.toggle(cls, on); }); }

    /* crank, piston, cam and pump gears turn while the engine runs */
    function poseEngine() {
      var a = st ? st.ang : 0, px = 500 + 40 * Math.sin(a), py = 620 - 40 * Math.cos(a), wy = py - Math.sqrt(210 * 210 - (px - 500) * (px - 500));
      L.crank.setAttribute('transform', 'rotate(' + (a * 180 / Math.PI) + ' 500 620)');
      L.cam.setAttribute('transform', 'rotate(' + (a * 90 / Math.PI) + ' 500 170)');
      L.piston.setAttribute('transform', 'translate(0,' + (wy - 370) + ')');
      L.rod.setAttribute('x1', 500); L.rod.setAttribute('y1', wy); L.rod.setAttribute('x2', px); L.rod.setAttribute('y2', py);
      L.gears.forEach(function (gg, i) { gg.setAttribute('transform', 'translate(' + gg.c[0] + ',' + gg.c[1] + ') rotate(' + (i ? -1 : 1) * a * 120 / Math.PI + ')'); });
    }
    function frame(now) {
      if (!svg.isConnected || !st) { anim = null; return; }
      var dt = st.t0 ? Math.min(50, now - st.t0) : 16; st.t0 = now;
      if (st.decel) st.speed = Math.max(0, st.speed - st.decel * dt / 1000);
      st.ang += st.speed * dt / 1000; poseEngine();
      if (st.speed <= 0) { anim = null; st.t0 = 0; return; }
      anim = requestAnimationFrame(frame);
    }
    function engine(speed) { st.speed = speed; st.decel = 0; if (RM || speed <= 0) return; if (!anim) { st.t0 = 0; anim = requestAnimationFrame(frame); } }

    /* ---------- dragging (mouse and touch) ---------- */
    /* tap a bottle, then tap where it goes (for students who can't drag): a see-through tap zone over the target side */
    function tapPick(o, x0, w) {
      if (st.pick === o) { putDown(); return false; }
      putDown(); st.pick = o; o.g.classList.add('picked'); moveTo(o, o.hx, o.hy - 16);
      var z = st.pickZone = mk('rect', { x: x0, y: 0, width: w, height: 1000, fill: 'transparent', class: 'oilp-pickzone' }, svg);
      z.addEventListener('click', function (ev) { if (st.busy || st.pick !== o || !o.can()) return; var p = toSvg(ev); F.audio(); putDown(true); o.drop(p); });
      return true;
    }
    function putDown(keepPos) {
      var o = st.pick; if (!o) return; st.pick = null; o.g.classList.remove('picked');
      if (st.pickZone) { st.pickZone.remove(); st.pickZone = null; }
      if (!keepPos) moveTo(o, o.hx, o.hy);
    }
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st && st.pick && svg.isConnected) { putDown(); } });
    function moveTo(o, x, y) { o.x = x; o.y = y; o.g.setAttribute('transform', 'translate(' + x + ',' + y + ')' + (o.s ? ' scale(' + o.s + ')' : '')); }
    function goHome(o) {
      var fx = o.x, fy = o.y, t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 320), e = 1 - Math.pow(1 - k, 3); moveTo(o, fx + (o.hx - fx) * e, fy + (o.hy - fy) * e); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    function draggable(o) {
      var grab = null;
      o.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || !o.can()) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = { dx: p.x - o.x, dy: p.y - o.y, sx: o.x, sy: o.y, p: p };
        o.g.parentNode.appendChild(o.g); /* to the front first, then capture (moving it later would drop the capture) */
        o.g.setPointerCapture(ev.pointerId); o.g.classList.add('drag'); svg.classList.add('dragging');
      });
      o.g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); grab.p = p; moveTo(o, p.x - grab.dx, p.y - grab.dy); if (o.move) o.move(p); });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; o.g.classList.remove('drag'); svg.classList.remove('dragging');
        if (Math.hypot(o.x - g0.sx, o.y - g0.sy) < 12) { moveTo(o, g0.sx, g0.sy); if (o.tap) o.tap(); return; }
        o.drop(g0.p);
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
      o.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && o.tap) { e.preventDefault(); o.tap(); } });
    }

    /* ================= Part 1: build the path ================= */
    function partIcon(k, g) {
      if (k === 'pan') { mk('path', { d: 'M15,40 L95,40 L95,52 L84,80 L26,80 L15,52 Z', fill: '#7d8796', stroke: '#4a5160', 'stroke-width': 3 }, g); mk('rect', { x: 22, y: 60, width: 66, height: 18, fill: '#e0a21a' }, g); }
      else if (k === 'pick') { mk('path', { d: 'M60,84 L60,50 Q60,32 40,30', fill: 'none', stroke: '#8a93a3', 'stroke-width': 10, 'stroke-linecap': 'round' }, g); mk('rect', { x: 42, y: 80, width: 36, height: 14, rx: 3, fill: '#c9ced8', stroke: '#4a5160', 'stroke-width': 2 }, g); }
      else if (k === 'pump') { mk('circle', { cx: 55, cy: 60, r: 32, fill: '#5b6475' }, g); mk('circle', { cx: 44, cy: 60, r: 12, fill: '#c9ced8' }, g); mk('circle', { cx: 68, cy: 60, r: 12, fill: '#c9ced8' }, g); }
      else if (k === 'filt') { mk('rect', { x: 32, y: 22, width: 46, height: 78, rx: 9, fill: '#2d6cc4', stroke: '#1b3f78', 'stroke-width': 3 }, g); }
      else if (k === 'gal') { mk('path', { d: 'M18,90 L40,90 L40,26 L94,26 M40,66 L94,66', fill: 'none', stroke: '#1d2230', 'stroke-width': 9, 'stroke-linejoin': 'round' }, g); mk('path', { d: 'M18,90 L40,90 L40,26 L94,26 M40,66 L94,66', fill: 'none', stroke: '#e0a21a', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, g); }
      else { mk('circle', { cx: 55, cy: 60, r: 30, fill: 'none', stroke: '#c99a3a', 'stroke-width': 10 }, g); mk('circle', { cx: 55, cy: 60, r: 20, fill: '#aab2bf' }, g); }
    }
    function buildStage() {
      st.stage = 'build'; st.part = 1; st.step = 0; st.sel = null;
      L.panel.innerHTML = '';
      txt(1355, 56, 'PARTS: drag one', 'oilp-lbl', L.panel);
      st.tiles = shuffle(ORDER.slice()).map(function (k, i) {
        var o = { k: k, hx: 1130, hy: 84 + i * 136, g: mk('g', { class: 'oilp-tile', tabindex: 0, role: 'button', 'aria-label': PART[k].name }, L.panel) };
        mk('rect', { x: 0, y: 0, width: 450, height: 120, rx: 18, fill: '#fff', stroke: '#9aa3b8', 'stroke-width': 3, class: 'oilp-tbg' }, o.g);
        partIcon(k, o.g);
        txt(122, 54, PART[k].name, 'oilp-tname', o.g, 'start'); txt(122, 92, PART[k].sub, 'oilp-tsub', o.g, 'start');
        moveTo(o, o.hx, o.hy);
        o.can = function () { return st.stage === 'build'; };
        o.move = function (p) { var s = PART[ORDER[st.step]].slot; L.slot.classList.toggle('near', Math.hypot(p.x - s[0], p.y - s[1]) < 200); };
        o.drop = function (p) { L.slot.classList.remove('near'); if (p.x > 1100) return goHome(o); tryPlace(o); };
        o.tap = function () { if (st.sel === o) { unsel(); return buildPrompt(); } unsel(); st.sel = o; o.g.classList.add('sel'); say('Part picked up. Now tap the glowing spot on the engine.', ''); setStep('Now tap the glowing spot on the engine.', [L.slot]); };
        draggable(o); return o;
      });
      L.slot = mk('circle', { r: 80, class: 'oilp-slot', tabindex: 0, role: 'button', 'aria-label': 'Glowing spot: where the next part goes' }, L.hot);
      var hit = function () { if (st.sel) { var o = st.sel; unsel(); buildPrompt(); tryPlace(o); } else say('First pick a part from the list on the right (drag it here, or tap it and then tap this spot).', ''); };
      L.slot.addEventListener('click', hit);
      L.slot.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
      moveSlot(); buildPrompt();
      say('Oil travels in a loop through the engine. Put the parts in the order the oil reaches them.', '');
    }
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; }
    function moveSlot() { var p = PART[ORDER[st.step]]; L.slot.setAttribute('cx', p.slot[0]); L.slot.setAttribute('cy', p.slot[1]); L.slot.setAttribute('r', p.r); }
    function buildPrompt() {
      setStep(st.step === 0 ? 'Where does oil sit when the engine is off? Drag that part to the glowing spot.' :
        'Oil just reached the ' + PART[ORDER[st.step - 1]].name.toLowerCase() + '. Drag the NEXT part to the glowing spot.', st.tiles.map(function (t) { return t.g; }).concat([L.slot]));
    }
    function tryPlace(o) {
      var want = ORDER[st.step];
      if (o.k !== want) {
        goHome(o);
        return miss('<b>✗ Not yet.</b> ' + WHY[o.k] + '<div class="rightans">' + NEXT[want] + '</div>');
      }
      o.g.remove(); st.tiles = st.tiles.filter(function (t) { return t !== o; });
      show(L.p[o.k], true, 500); sfx.clip(); st.step++;
      say('<b>✓ Yes.</b> ' + NEXT[o.k], 'good');
      if (st.step < ORDER.length) { moveSlot(); buildPrompt(); return; }
      L.slot.remove(); L.panel.innerHTML = '';
      st.stage = 'return';
      var q = 'Last: after the oil coats the bearings, where does it go?';
      setStep(q);
      ask(q, [
        ['It drains back down to the oil pan, and the trip starts over', 1],
        ['Out the tailpipe', '<b>✗ No.</b> Oil isn’t burned on purpose. Blue smoke from the tailpipe means the engine is burning oil, and that’s a problem.<div class="rightans">The oil drains back down to the oil pan and goes around again.</div>'],
        ['Into the radiator', '<b>✗ No.</b> Oil and coolant never mix. Oil in the coolant (or milky oil) means something is broken, like a head gasket.<div class="rightans">The oil drains back down to the oil pan and goes around again.</div>'],
        ['It gets used up', '<b>✗ No.</b> Oil goes around and around until you change it. Many engines do use a little oil between changes, which is why you check the dipstick. A big or fast drop means a leak or the engine is burning oil.<div class="rightans">The oil drains back down to the oil pan and goes around again.</div>']
      ], function () {
        say('<b>✓ Right.</b> Gravity brings it back down to the pan. The path: <b>pan → pickup tube → pump → filter → galleries → bearings → back to the pan</b>.', 'good');
        startStage();
      });
    }
    function startStage() {
      st.stage = 'start';
      show(L.gauge, true, 500);
      act.innerHTML = '';
      btn('🔑 Start the engine', true, function () {
        act.innerHTML = ''; st.busy = true; setStep('Watch the oil flow around the engine…');
        sfx.crank(); later(sfx.vroom, 700);
        later(function () {
          engine(7);
          ['s1', 's2', 's3', 's4', 's5', 'r1', 'r2'].forEach(function (k, i) { later(function () { L.flow[k].classList.add('on'); }, RM ? 0 : i * 260); });
          psiTo(40, 1800, function () {
            st.busy = false;
            say('<b>✓ Vroom!</b> The pump pulls oil from the pan up the pickup tube, pushes it through the filter and the galleries to the bearings, and it drains back to the pan. The gauge shows the <b>oil pressure</b> the pump makes.', 'good');
            act.innerHTML = ''; btn('Next: what oil does →', true, jobsStage);
          });
        }, 800);
      });
    }

    /* ================= Part 2: oil's 6 jobs ================= */
    function jobsStage() {
      st.stage = 'jobs'; st.part = 2; act.innerHTML = ''; fb.innerHTML = '';
      L.panel.innerHTML = '';
      txt(1355, 640, 'OIL’S 6 JOBS', 'oilp-lbl', L.panel);
      st.jobRows = {};
      JOBS.forEach(function (j, i) { st.jobRows[j.k] = txt(1150, 690 + i * 48, '•  ' + j.name, 'oilp-lbl', L.panel, 'start'); });
      L.hot.innerHTML = ''; st.spots = {};
      JOBS.forEach(function (j) {
        var g = mk('g', { class: 'oilp-hot', tabindex: 0, role: 'button', 'aria-label': 'A spot on the engine' }, L.hot);
        mk('circle', { cx: j.x, cy: j.y, r: 46, class: 'oilp-hit' }, g);
        mk('circle', { cx: j.x, cy: j.y, r: 15, class: 'oilp-dot' }, g);
        g.addEventListener('click', function () { tapJob(j); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapJob(j); } });
        st.spots[j.k] = g;
      });
      st.jobQ = shuffle(JOBS.slice()); st.jobI = 0; st.jobMiss = 0;
      jobStep();
    }
    function jobStep() {
      setStep(st.jobQ[st.jobI].find, Object.keys(st.spots).filter(function (k) { return !st.spots[k].classList.contains('done'); }).map(function (k) { return st.spots[k]; }));
    }
    function tapJob(j) {
      if (st.stage !== 'jobs' || st.busy) return;
      var want = st.jobQ[st.jobI];
      if (st.spots[j.k].classList.contains('done') && j.k !== want.k) return say('You already found that one: oil ' + j.name.toLowerCase().replace(' (rust)', '') + ' there. ' + want.find, '');
      if (j.k !== want.k) {
        st.jobMiss++;
        var what = '<b>✗ Not that spot.</b> That spot is where oil ' + ({ lub: 'lubricates the crankshaft bearing', fric: 'reduces friction between the cam and the lifter', cool: 'cools the underside of the piston', clean: 'drops its dirt in the filter (cleans)', seal: 'seals the piston rings', rust: 'protects the valve spring from rust' }[j.k]) + '.';
        if (st.jobMiss >= 2) { st.spots[want.k].classList.add('show'); return miss(what + '<div class="rightans">The glowing orange spot is where oil ' + want.name.toLowerCase().replace(' (rust)', '') + '. ' + want.hint + '</div>'); }
        return miss(what + '<div class="rightans">Hint: ' + want.hint + '</div>');
      }
      sfx.clip(); st.spots[j.k].classList.remove('show'); st.spots[j.k].classList.add('done');
      st.jobRows[j.k].textContent = '✓  ' + j.name; st.jobRows[j.k].style.fill = '#16804e';
      say('<b>✓ Yes.</b> ' + j.fact, 'good');
      st.jobI++; st.jobMiss = 0;
      if (st.jobI < st.jobQ.length) return jobStep();
      st.stage = 'jobsdone'; L.hot.innerHTML = '';
      say('<b>✓ All 6 jobs!</b> Oil <b>lubricates</b>, <b>reduces friction</b>, <b>cools</b>, <b>cleans</b>, <b>seals</b> and <b>protects</b>. That’s why an oil change is the most important maintenance job.', 'good');
      act.innerHTML = ''; btn('Next: trouble! →', true, filterStage);
    }

    /* ================= Part 3: trouble ================= */
    function filterStage() {
      st.stage = 'filter'; st.part = 3; act.innerHTML = ''; fb.innerHTML = ''; L.panel.innerHTML = '';
      setStep('Watch the oil filter fill up with dirt…');
      say('<b>Trouble 1:</b> This driver never changes the oil filter. Watch it fill up with dirt.', '');
      st.busy = true;
      if (RM) L.filtDirt.setAttribute('opacity', 1);
      else L.filtDirt.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2200, fill: 'forwards' });
      later(function () {
        L.filtDirt.setAttribute('opacity', 1); st.busy = false;
        var q = 'The filter is packed with dirt. What happens to the oil now?';
        ask(q, [
          ['A bypass valve opens, and the dirty oil goes around the filter to the engine', 1],
          ['The oil stops, and the engine gets no oil at all', '<b>✗ No.</b> That would kill the engine in seconds, so filters are built to prevent it.<div class="rightans">A <b>bypass valve</b> opens and sends the oil around the clogged filter. The engine never starves.</div>'],
          ['The filter cleans itself', '<b>✗ No.</b> A filter can’t clean itself. That’s why you change it with every oil change.<div class="rightans">A <b>bypass valve</b> opens and sends the oil around the clogged filter.</div>'],
          ['The oil sprays out of the filter onto the ground', '<b>✗ No.</b> A clogged filter doesn’t burst or leak. The oil still has to reach the engine.<div class="rightans">A <b>bypass valve</b> opens and sends the oil around the clogged filter.</div>']
        ], function () {
          L.flow.s3.classList.remove('on'); L.flow.by.classList.add('on');
          flowClass('dirty', true); show(L.byLbl, true, 400); oilColor(0.45);
          say('<b>✓ Right.</b> The <b>bypass valve</b> opens so the engine never runs out of oil. But look: now <b>dirty, gritty oil</b> goes around the filter to the bearings and wears them out. <div class="rightans">Change the oil filter with every oil change.</div>', 'good');
          act.innerHTML = '';
          btn('🔧 Put on a new filter', true, function () {
            L.filtDirt.setAttribute('opacity', 0); L.filtDirt.getAnimations && L.filtDirt.getAnimations().forEach(function (a) { a.cancel(); });
            L.flow.by.classList.remove('on'); L.flow.s3.classList.add('on'); flowClass('dirty', false); show(L.byLbl, false, 300); oilColor(0); sfx.clip();
            say('<b>✓ New filter, fresh oil.</b> The bypass valve closes, and the oil goes through the filter again.', 'good');
            act.innerHTML = ''; btn('Next trouble →', true, lowStage);
          });
        });
      }, RM ? 300 : 2300);
    }

    function lowStage() {
      st.stage = 'low'; act.innerHTML = ''; fb.innerHTML = ''; L.panel.innerHTML = ''; st.busy = false;
      say('<b>Trouble 2:</b> This car has a slow oil leak. Press Drive, and watch the oil level and the gauge.', '');
      btn('🚗 Drive', true, function () {
        act.innerHTML = ''; st.busy = true; sfx.vroom(); setStep('Watch the oil level and the gauge…');
        var lit = false;
        levelTo(LOW, 3600, function () {
          L.flow.s1.classList.add('air'); flowClass('slow', true, ['s2', 's3', 's4', 's5', 'r1', 'r2']);
          psiTo(3, 1200, function () {
            if (!lit) { lit = true; lamp(true); }
            st.busy = false;
            var q = 'The red oil pressure light is ON. The pickup tube is sucking air, not oil. What do you do?';
            say('<b>Uh oh.</b> The oil level fell below the pickup screen. The pump is sucking <b>air</b>, so the oil pressure dropped and the red light came on.', 'bad');
            ask(q, [
              ['Pull over safely and turn the engine off right away', 1],
              ['Keep driving. You’re almost home.', seize],
              ['Turn the radio up so you can’t hear the noise', seize],
              ['Wait and see if the light goes off by itself', seize]
            ], function () {
              engine(0); flowsOn(false); psiTo(0, 600);
              say('<b>✓ Smart.</b> A red oil pressure light means <b>stop now</b>. With no oil pressure, the bearings are metal on metal. You pulled over, turned it off and checked the dipstick: the oil is way low.', 'good');
              fillStage();
            });
          });
        });
      });
    }
    function seize() {
      st.busy = true; seized++; st.mistakes++; showStats(); act.innerHTML = ''; setStep('Uh oh… watch the engine.');
      L.bearRings.forEach(function (c) { c.setAttribute('stroke', '#ff3b1c'); });
      var heat = mk('circle', { cx: 500, cy: 620, r: 30, fill: 'url(#oilp-heat)' }, L.fx);
      heat.animate([{ r: 30, opacity: 0.4 }, { r: 120, opacity: 1 }], { duration: 1800, fill: 'forwards' });
      st.decel = 3.6;
      var n = 0, words = ['GRIND!', 'KNOCK!', 'SCREECH!', 'KNOCK!', 'GRIND!', 'KNOCK!'];
      (function grind() {
        if (!svg.isConnected) return;
        F.sparks(L.fx, 500 + rnd(-34, 34), 612 + rnd(-12, 12), 10);
        F.noise(0.18, 0.35, 2600); F.tone(70 + n * 6, 0.15, 0.25, 'square');
        var w = txt(n % 2 ? 690 : 330, 400 + (n % 3) * 70, words[n], 'oilp-knock', L.fx);
        w.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, offset: 0.2 }, { opacity: 0, transform: 'translateY(-30px)' }], { duration: 900, fill: 'forwards' });
        if (++n < words.length) later(grind, 300);
      })();
      later(function () {
        st.speed = 0; st.decel = 0; flowsOn(false);
        wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
        var flash = document.createElement('div'); flash.className = 'simflash'; wrap.appendChild(flash); setTimeout(function () { flash.remove(); }, 700);
        F.noise(1.4, 0.8, 700); F.tone(50, 1.1, 0.5, 'sine');
        for (var j = 0; j < (RM ? 3 : 9); j++) {
          var p = mk('circle', { cx: 500 + rnd(-200, 200), cy: rnd(80, 300), r: rnd(30, 60), fill: j % 2 ? '#3b3b44' : '#5a5a63', opacity: 0 }, L.fx);
          p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 0.8, offset: 0.25 }, { transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(-260, -160) + 'px) scale(2.2)', opacity: 0 }], { duration: rnd(2000, 3000), delay: j * 90, easing: 'ease-out', fill: 'forwards' });
        }
        var t = txt(560, 470, 'SEIZED!', 'oilp-seize', L.fx);
        t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
      }, 1900);
      later(function () {
        fb.innerHTML = '<div class="msg bad boommsg"><b>💥 The engine seized!</b> The oil was too low, so the pickup tube sucked air. No oil pressure means no oil film: the bearings ground metal on metal, got red hot, and locked up the crankshaft. That engine is ruined. <div class="rightans">When the red oil pressure light comes on, <b>pull over safely and turn the engine off right away</b>. Then check the oil.</div></div>' +
          ui.sayBtn('The engine seized! The oil was too low, so the pickup tube sucked air. No oil pressure means no oil film. The bearings ground metal on metal, got red hot, and locked up the crankshaft. When the red oil pressure light comes on, pull over safely and turn the engine off right away. Then check the oil.', 'Read why');
        act.innerHTML = '';
        btn('Try again', true, function () {
          L.fx.innerHTML = ''; L.bearRings.forEach(function (c) { c.setAttribute('stroke', '#c99a3a'); });
          L.oil.setAttribute('y', LEVEL); lamp(false); flowClass('air', false); flowClass('slow', false);
          flowsOn(true); engine(7); psiTo(40, 0); lowStage();
        }, 'Read what happened, then tap Try again.');
      }, 2700);
    }
    function drawBottle(parent, b) {
      var g = mk('g', {}, parent);
      mk('rect', { x: 112, y: 0, width: 66, height: 34, rx: 6, fill: '#2a2d38' }, g);
      mk('rect', { x: 122, y: 30, width: 46, height: 34, fill: b.col }, g);
      mk('rect', { x: 10, y: 60, width: 190, height: 320, rx: 24, fill: b.col, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 4 }, g);
      mk('rect', { x: 30, y: 78, width: 52, height: 58, rx: 16, fill: 'rgba(0,0,0,.28)' }, g);
      mk('rect', { x: 24, y: 150, width: 162, height: 216, rx: 12, fill: '#fbfaf6' }, g);
      if (b.top) {
        var t0 = txt(105, 176, 'MOTOR OIL', 'oilp-tsub', g); t0.style.fontSize = '16px'; t0.style.fontWeight = '900';
        var cx = 105, cy = 274, ro = 72, ri = 44;
        mk('path', { d: 'M' + (cx - ro) + ',' + cy + ' A' + ro + ',' + ro + ' 0 0 1 ' + (cx + ro) + ',' + cy + ' L' + (cx + ri) + ',' + cy + ' A' + ri + ',' + ri + ' 0 0 0 ' + (cx - ri) + ',' + cy + ' Z', fill: '#1f5fae' }, g);
        mk('path', { d: 'M' + (cx - ro) + ',' + cy + ' A' + ro + ',' + ro + ' 0 0 0 ' + (cx + ro) + ',' + cy + ' L' + (cx + ri) + ',' + cy + ' A' + ri + ',' + ri + ' 0 0 1 ' + (cx - ri) + ',' + cy + ' Z', fill: '#1f5fae' }, g);
        mk('circle', { cx: cx, cy: cy, r: ri, fill: '#fff', stroke: '#1f5fae', 'stroke-width': 2 }, g);
        var a = txt(cx, cy - 50, 'API ' + b.top, 'oilp-gt', g); a.style.fontSize = '19px'; a.style.fill = '#fff';
        var s = txt(cx, cy - 10, 'SAE', 'oilp-tsub', g); s.style.fontSize = '14px';
        var gr = txt(cx, cy + 18, b.grade, 'oilp-tname', g); gr.style.fontSize = '22px';
      } else {
        var m = txt(105, 205, 'MOTOR OIL', 'oilp-tname', g); m.style.fontSize = '24px';
        var gg = txt(105, 270, b.grade, 'oilp-tname', g); gg.style.fontSize = '40px';
        var bp = txt(105, 330, 'BEST PRICE!', 'oilp-tname', g); bp.style.fontSize = '20px'; bp.style.fill = '#c8121b';
      }
      return g;
    }
    function fillStage() {
      st.stage = 'fill';
      var o = { hx: 1280, hy: 610, s: 0.75, g: mk('g', { class: 'oilp-grab', tabindex: 0, role: 'button', 'aria-label': 'A bottle of motor oil' }, L.panel) };
      setStep('Drag (or tap) the oil bottle, then where oil goes into the engine.', [o.g]);
      drawBottle(o.g, { top: 'SP', grade: '5W-30', col: '#e0a21a' });
      moveTo(o, o.hx, o.hy);
      o.can = function () { return st.stage === 'fill'; };
      o.tap = function () {
        if (tapPick(o, 0, 1100)) say('Bottle picked up. Now tap the spot on the engine where you pour oil in.', '');
        else say('Drag the bottle onto the engine (or tap it, then tap the spot where you pour oil in).', '');
      };
      o.drop = function (p) {
        putDown(st.pick === o);
        if (p.x > 1100) return goHome(o);
        if (Math.hypot(p.x - 620, p.y - 50) < 95) {
          st.stage = 'filling'; st.busy = true; sfx.clip(); setStep('Watch the oil level rise…');
          moveTo(o, 560, -40); o.s = 0.45; moveTo(o, 560, -40);
          o.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 400, fill: 'forwards' });
          for (var i = 0; i < 4; i++) later(function () { F.tone(220 + rnd(-30, 30), 0.12, 0.15, 'sine'); }, 200 + i * 260);
          levelTo(LEVEL, 1600, function () {
            st.busy = false; o.g.remove();
            say('<b>✓ Oil goes in at the fill cap</b> on top of the engine (it has an oil can on it). Add a little at a time and check the dipstick again: the space from ADD to FULL is about <b>1 quart</b>. Then get the leak fixed.', 'good');
            act.innerHTML = '';
            btn('🔑 Start the engine', true, function () {
              act.innerHTML = ''; lamp(false); flowClass('air', false); flowClass('slow', false); setStep('Watch the oil pressure come back…');
              sfx.crank(); later(function () { sfx.vroom(); engine(7); flowsOn(true); psiTo(40, 1400); }, 700);
              say('<b>✓ Oil pressure is back</b> and the red light is off.', 'good');
              later(function () { btn('Next trouble →', true, sludgeStage); }, 900);
            });
          });
          return;
        }
        goHome(o);
        if (Math.hypot(p.x - 772, p.y - 300) < 80) return miss('<b>✗ That’s the dipstick.</b> You pull it out to <b>check</b> the oil level.<div class="rightans">Pour oil in at the <b>oil fill cap</b> on top of the engine (the cap with the oil can on it).</div>');
        miss('<b>✗ Not there.</b> Oil only goes in one place.<div class="rightans">Pour it in at the <b>oil fill cap</b> on top of the engine, on the valve cover (the cap with the oil can on it).</div>');
      };
      draggable(o);
    }

    function sludgeStage() {
      st.stage = 'sludge'; act.innerHTML = ''; fb.innerHTML = ''; L.panel.innerHTML = '';
      say('<b>Trouble 3:</b> This driver skips EVERY oil change. Drag the miles forward and watch the oil.', '');
      var lb = txt(1355, 650, 'Miles since the last oil change', 'oilp-lbl', L.panel); lb.style.fontSize = '24px';
      var val = txt(1355, 722, '0', 'oilp-tname', L.panel); val.style.fontSize = '52px';
      mk('line', { x1: 1170, y1: 820, x2: 1540, y2: 820, stroke: '#4a5170', 'stroke-width': 12, 'stroke-linecap': 'round' }, L.panel);
      var fill = mk('line', { x1: 1170, y1: 820, x2: 1170, y2: 820, stroke: '#7a4a12', 'stroke-width': 12, 'stroke-linecap': 'round' }, L.panel);
      txt(1170, 876, '0', 'oilp-lbl', L.panel); txt(1540, 876, '20,000', 'oilp-lbl', L.panel, 'end');
      var track = mk('rect', { x: 1150, y: 790, width: 410, height: 60, fill: 'rgba(0,0,0,0)', class: 'oilp-tap' }, L.panel);
      var knob = mk('g', { class: 'oilp-grab', tabindex: 0, role: 'slider', 'aria-label': 'Miles since the last oil change', 'aria-valuemin': 0, 'aria-valuemax': 20000, 'aria-valuenow': 0 }, L.panel);
      mk('circle', { cx: 0, cy: 0, r: 46, fill: 'rgba(0,0,0,0)' }, knob);
      mk('circle', { cx: 0, cy: 0, r: 28, fill: '#a685f2', stroke: '#1b1e3a', 'stroke-width': 5 }, knob);
      st.miles = 0;
      function setMiles(k) {
        k = Math.max(0, Math.min(1, k)); if (k < st.miles) k = st.miles; /* the miles only go up */
        st.miles = k; var x = 1170 + 370 * k;
        knob.setAttribute('transform', 'translate(' + x + ',820)'); fill.setAttribute('x2', x);
        var mi = Math.round(k * 20000 / 500) * 500; val.textContent = mi.toLocaleString('en-US'); knob.setAttribute('aria-valuenow', mi);
        oilColor(Math.min(1, k * 1.15)); L.sludge.setAttribute('opacity', Math.max(0, (k - 0.35) / 0.5));
        L.gunk.setAttribute('opacity', Math.max(0, (k - 0.55) / 0.4));
        flowClass('dirty', k > 0.25); flowClass('slow', k > 0.8, ['s2', 's3', 's4', 's5', 'r1', 'r2']);
        var psi = k < 0.6 ? 40 : Math.max(3, 40 - (k - 0.6) / 0.4 * 37); psiTo(psi, 0);
        if (psi < 10 && !st.sludgeLamp) { st.sludgeLamp = true; lamp(true); }
        if (k >= 0.99 && st.stage === 'sludge') sludgeTap();
      }
      st.sludgeLamp = false; setMiles(0);
      setStep('Drag the purple slider to the right (or tap along it) to add miles.', [knob]);
      var dragging = false;
      knob.addEventListener('pointerdown', function (ev) { if (st.stage !== 'sludge') return; ev.preventDefault(); F.audio(); dragging = true; knob.setPointerCapture(ev.pointerId); knob.classList.add('drag'); });
      knob.addEventListener('pointermove', function (ev) { if (!dragging) return; setMiles((toSvg(ev).x - 1170) / 370); });
      function up() { dragging = false; knob.classList.remove('drag'); }
      knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
      knob.addEventListener('keydown', function (e) { if (st.stage !== 'sludge') return; if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setMiles(st.miles + 0.1); } });
      track.addEventListener('click', function (ev) { if (st.stage === 'sludge') setMiles((toSvg(ev).x - 1170) / 370); });
    }
    function sludgeTap() {
      st.stage = 'sludgetap'; st.tapMiss = 0;
      say('<b>20,000 miles with no oil change.</b> The oil broke down into <b>sludge</b>, a thick black tar. The oil pressure dropped and the red light came on.', 'bad');
      var choices = [];
      L.hot.innerHTML = '';
      var all = mk('rect', { x: 120, y: 30, width: 700, height: 900, fill: 'rgba(0,0,0,0)', class: 'oilp-tap' }, L.hot);
      all.addEventListener('click', function () { sludgeMiss('<b>✗ Not that part.</b> Think about where the oil leaves the pan.', null); });
      var spots = [
        ['screen', 440, 833, 52, null],
        ['filter', 190, 568, 80, '<b>✗ Not the filter.</b> The filter does catch dirt, but the sludge blocked the oil <b>before</b> it got that far. And the bypass valve can’t help, because the blockage comes before the filter.'],
        ['pump', 360, 704, 44, '<b>✗ Not the pump.</b> The pump is fine. It just can’t pull oil through a blocked spot below it.']
      ];
      spots.forEach(function (s) {
        var c = mk('circle', { cx: s[1], cy: s[2], r: s[3], fill: 'rgba(0,0,0,0)', class: 'oilp-tap', tabindex: 0, role: 'button', 'aria-label': 'A part of the oiling system' }, L.hot);
        if (s[0] === 'screen') st.screenHit = c;
        c.setAttribute('stroke', '#ffcf33'); c.setAttribute('stroke-width', 4); c.setAttribute('stroke-dasharray', '10 8'); choices.push(c);
        var go = function (ev) { if (ev) ev.stopPropagation(); if (st.stage !== 'sludgetap') return; if (!s[4]) return sludgeRight(); sludgeMiss(s[4]); };
        c.addEventListener('click', go);
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      setStep('Which part did the sludge clog? Tap it on the engine.', choices);
    }
    function sludgeMiss(html) {
      if (st.stage !== 'sludgetap') return;
      st.tapMiss++;
      if (st.tapMiss >= 2) { st.screenHit.classList.add('show'); return miss(html + '<div class="rightans">It’s the <b>pickup tube’s screen</b>, down in the oil pan (the glowing circle). Tap it.</div>'); }
      miss(html + '<div class="rightans">Hint: look down in the oil pan, where the oil gets sucked up.</div>');
    }
    function sludgeRight() {
      st.stage = 'sludgedone'; sfx.clip(); L.hot.innerHTML = '';
      say('<b>✓ The pickup screen.</b> Sludge clogs the screen, so the pump can’t pull oil up, and it clogs the galleries too. The engine starves for oil. <div class="rightans"><b>The fix:</b> change the oil and filter on time. <b>For your class:</b> your teacher says about every <b>4,000 miles</b>, and sooner for severe driving (short trips, lots of idling, dust, towing). <b>On a real car:</b> many car makers’ owner’s manuals say about 5,000 to 7,500 miles, or follow the car’s oil-life monitor.</div>', 'good');
      act.innerHTML = ''; btn('Next: read the oil bottle →', true, donutStage);
    }

    /* ================= Part 4: read the bottle ================= */
    function donutStage() {
      st.stage = 'donut'; st.part = 4; act.innerHTML = ''; fb.innerHTML = '';
      engine(0); L.world.style.display = 'none'; L.gauge.style.display = 'none'; L.side.style.display = 'none'; L.panel.innerHTML = ''; L.read.innerHTML = '';
      var R = L.read, cx = 560, cy = 520, ro = 270, ri = 150;
      txt(cx, 150, 'The API “donut” on the back of an oil bottle', 'oilp-lbl', R).style.fontSize = '34px';
      var parts = {};
      parts.top = mk('path', { d: 'M' + (cx - ro) + ',' + cy + ' A' + ro + ',' + ro + ' 0 0 1 ' + (cx + ro) + ',' + cy + ' L' + (cx + ri) + ',' + cy + ' A' + ri + ',' + ri + ' 0 0 0 ' + (cx - ri) + ',' + cy + ' Z', fill: '#1f5fae', class: 'oilp-tap' }, R);
      parts.bot = mk('path', { d: 'M' + (cx - ro) + ',' + cy + ' A' + ro + ',' + ro + ' 0 0 0 ' + (cx + ro) + ',' + cy + ' L' + (cx + ri) + ',' + cy + ' A' + ri + ',' + ri + ' 0 0 1 ' + (cx - ri) + ',' + cy + ' Z', fill: '#1f5fae', class: 'oilp-tap' }, R);
      parts.mid = mk('circle', { cx: cx, cy: cy, r: ri, fill: '#fff', stroke: '#1f5fae', 'stroke-width': 6, class: 'oilp-tap' }, R);
      mk('line', { x1: cx - ro, y1: cy, x2: cx - ri, y2: cy, stroke: '#fff', 'stroke-width': 6 }, R);
      mk('line', { x1: cx + ri, y1: cy, x2: cx + ro, y2: cy, stroke: '#fff', 'stroke-width': 6 }, R);
      var t1 = txt(cx, cy - 162, 'API SERVICE SP', 'oilp-gt', R); t1.style.fontSize = '38px'; t1.style.fill = '#fff';
      var t2 = txt(cx, cy - 40, 'SAE', 'oilp-tname', R); t2.style.fontSize = '40px';
      var t3 = txt(cx, cy + 40, '10W-30', 'oilp-tname', R); t3.style.fontSize = '72px';
      var t4 = txt(cx, cy + 186, 'RESOURCE', 'oilp-gt', R); t4.style.fontSize = '34px'; t4.style.fill = '#fff';
      var t5 = txt(cx, cy + 228, 'CONSERVING', 'oilp-gt', R); t5.style.fontSize = '34px'; t5.style.fill = '#fff';
      var Q = [
        ['mid', 'Tap the part of the donut that tells how THICK the oil is (its viscosity).', 'SAE viscosity grade (thickness)', cy],
        ['top', 'Tap the part that tells what kind of engine the oil is approved for.', 'API service rating (engine type + version)', cy - 200],
        ['bot', 'Tap the part that shows the oil helps save fuel.', 'Resource Conserving (saves fuel)', cy + 205]
      ];
      var WHAT = {
        mid: 'The <b>center</b> is the <b>SAE viscosity grade</b>, like 10W-30: how thick the oil is cold (the W number) and hot.',
        top: 'The <b>top</b> is the <b>API service rating</b>, like SP: what kind of engine it’s for and how new the rating is.',
        bot: 'The <b>bottom</b> says <b>Resource Conserving</b> when the oil helps save fuel.'
      };
      var qi = 0, pl = [parts.top, parts.bot, parts.mid];
      setStep(Q[0][1], pl);
      say('<b>Read the bottle.</b> Every certified oil has this API “donut” on the back. Three parts, three jobs.', '');
      Object.keys(parts).forEach(function (k) {
        parts[k].addEventListener('click', function () {
          if (st.stage !== 'donut' || qi >= Q.length) return;
          var want = Q[qi];
          if (k !== want[0]) return miss('<b>✗ Not that part.</b> ' + WHAT[k] + '<div class="rightans">' + WHAT[want[0]] + '</div>');
          sfx.clip();
          mk('line', { x1: k === 'mid' ? cx + ri - 10 : cx + ro - 40, y1: want[3], x2: 905, y2: want[3], stroke: '#1b1e3a', 'stroke-width': 4 }, R);
          mk('circle', { cx: 905, cy: want[3], r: 7, fill: '#1b1e3a' }, R);
          var lb = txt(920, want[3] + 10, want[2], 'oilp-lbl', R, 'start'); lb.style.fontSize = '28px';
          say('<b>✓ Yes.</b> ' + WHAT[k], 'good');
          qi++;
          if (qi < Q.length) return setStep(Q[qi][1], pl);
          st.stage = 'letters'; lettersStage();
        });
      });
    }
    function lettersStage() {
      var q1 = 'In API SERVICE SP, what does the first letter, S, mean?';
      ask(q1, [
        ['Spark: the oil is for gasoline engines', 1],
        ['Synthetic oil', '<b>✗ No.</b> Synthetic or not, it isn’t shown by the API letters.<div class="rightans"><b>S = Spark</b> (gasoline engines, with spark plugs). <b>C = Compression</b> (diesel).</div>'],
        ['Summer oil', '<b>✗ No.</b> There’s no summer letter. (The W in 10W-30 means winter, and that’s in the center.)<div class="rightans"><b>S = Spark</b> (gasoline engines). <b>C = Compression</b> (diesel).</div>'],
        ['Diesel engines', '<b>✗ Backwards.</b> Diesel oil starts with <b>C</b>, for Compression (diesels light the fuel by squeezing it).<div class="rightans"><b>S = Spark</b>: gasoline engines with spark plugs.</div>']
      ], function () {
        say('<b>✓ S = Spark</b> (gasoline engines). Diesel oil starts with <b>C = Compression</b>.', 'good');
        var q2 = 'In SP, what does the second letter, P, tell you?';
        ask(q2, [
          ['The version: later letters in the alphabet are newer', 1],
          ['Premium quality', '<b>✗ No.</b> The second letter isn’t a word.<div class="rightans">It’s the <b>version</b>. Later letters are newer: SP is newer than SN, and much newer than SJ.</div>'],
          ['How much pressure the oil can take', '<b>✗ No.</b> Pressure isn’t on the donut.<div class="rightans">It’s the <b>version</b>. Later letters are newer: SP is newer than SN, and much newer than SJ.</div>'],
          ['How thick the oil is', '<b>✗ No.</b> Thickness is the SAE grade in the center, like 10W-30.<div class="rightans">The second letter is the <b>version</b>. Later letters are newer.</div>']
        ], function () {
          say('<b>✓ Right.</b> Later letters are newer, and a newer rating also works in older engines. For gasoline cars today, look for <b>SP</b>.', 'good');
          act.innerHTML = ''; btn('Next: pick the right bottle →', true, function () { bottleRound(0); });
        });
      });
    }
    var ROUNDS = [
      { kind: 'gas', title: 'Gasoline car', grade: '5W-30', right: '<b>✓ Right bottle.</b> <b>API SP</b>: S = Spark (gasoline), P = a current version. And <b>5W-30</b> matches the owner’s manual.',
        bottles: [
          { top: 'SP', grade: '5W-30', col: '#e0a21a', ok: 1 },
          { top: 'CK-4', grade: '15W-40', col: '#3f7d4a', why: '<b>✗ That’s diesel oil.</b> The <b>C</b> in CK-4 means Compression: diesel engines. A gasoline engine needs an <b>S</b> (Spark) rating. It’s also the wrong thickness (15W-40).' },
          { top: 'SJ', grade: '5W-30', col: '#5a6fb0', why: '<b>✗ Too old.</b> SJ is a very old rating. The second letter goes up as oil gets better, so SJ is way older than SP. Old-rating oil doesn’t protect a new engine.' },
          { top: null, grade: '5W-30', col: '#9b9b9b', why: '<b>✗ No donut.</b> This oil was never certified by API. Don’t buy it, even if it’s cheap.' }
        ] },
      { kind: 'diesel', title: 'Diesel truck', grade: '15W-40', right: '<b>✓ Right bottle.</b> <b>API CK-4</b>: C = Compression (diesel), K = the current diesel version. And <b>15W-40</b> matches the owner’s manual.',
        bottles: [
          { top: 'CK-4', grade: '15W-40', col: '#3f7d4a', ok: 1 },
          { top: 'SP', grade: '5W-30', col: '#e0a21a', why: '<b>✗ That’s gasoline oil.</b> <b>S</b> means Spark: gasoline engines. A diesel needs a <b>C</b> (Compression) rating. It’s also the wrong thickness.' },
          { top: 'CH-4', grade: '15W-40', col: '#7a5aa8', why: '<b>✗ Too old.</b> CH-4 is an old diesel rating. Later letters are newer, so CK-4 beats CH-4.' },
          { top: 'CK-4', grade: '10W-30', col: '#c0563a', why: '<b>✗ Wrong thickness.</b> The letters are right (C for diesel), but the manual says <b>15W-40</b>. Always use the viscosity the owner’s manual says.' }
        ] }
    ];
    function drawVehicle(R, kind) {
      var g = mk('g', {}, R), col = kind === 'gas' ? '#2f6fd1' : '#b8342e';
      if (kind === 'gas') {
        mk('path', { d: 'M1140,600 L1148,540 Q1158,516 1190,512 L1262,506 L1312,452 Q1328,436 1352,436 L1452,436 Q1478,436 1494,456 L1534,506 Q1572,514 1578,546 L1578,600 Z', fill: col, stroke: '#1b2440', 'stroke-width': 5 }, g);
        mk('path', { d: 'M1280,506 L1322,462 Q1332,452 1350,452 L1394,452 L1394,506 Z M1408,506 L1408,452 L1448,452 Q1466,452 1478,468 L1508,506 Z', fill: '#bfe3ff' }, g);
      } else {
        mk('path', { d: 'M1140,600 L1140,500 L1330,500 L1330,430 Q1330,412 1348,412 L1440,412 Q1464,412 1478,434 L1512,490 Q1572,496 1578,530 L1578,600 Z', fill: col, stroke: '#3a1210', 'stroke-width': 5 }, g);
        mk('path', { d: 'M1350,490 L1350,430 L1436,430 Q1452,430 1462,446 L1490,490 Z', fill: '#bfe3ff' }, g);
        mk('line', { x1: 1140, y1: 520, x2: 1330, y2: 520, stroke: '#3a1210', 'stroke-width': 4 }, g);
      }
      [1225, 1495].forEach(function (x) { mk('circle', { cx: x, cy: 604, r: 42, fill: '#1d1f26' }, g); mk('circle', { cx: x, cy: 604, r: 18, fill: '#aab2bf' }, g); });
      return g;
    }
    function bottleRound(ri) {
      var rd = ROUNDS[ri]; st.stage = 'bottles'; st.round = ri; act.innerHTML = ''; fb.innerHTML = '';
      var R = L.read; R.innerHTML = ''; L.panel.innerHTML = '';
      L.side.style.display = '';
      mk('rect', { x: 60, y: 40, width: 720, height: 300, rx: 16, fill: '#fffdf5', stroke: '#9aa3b8', 'stroke-width': 4 }, R);
      var h = txt(90, 100, 'OWNER’S MANUAL: Engine oil', 'oilp-tname', R, 'start'); h.style.fontSize = '36px';
      var l1 = txt(90, 170, 'Engine: ' + (rd.kind === 'gas' ? 'gasoline' : 'diesel'), 'oilp-lbl', R, 'start'); l1.style.fontSize = '34px';
      var l2 = txt(90, 230, 'Viscosity: SAE ' + rd.grade, 'oilp-lbl', R, 'start'); l2.style.fontSize = '34px';
      var l3 = txt(90, 290, 'Use oil with the API donut', 'oilp-lbl', R, 'start'); l3.style.fontSize = '34px';
      var car = drawVehicle(R, rd.kind);
      txt(1355, 700, rd.title, 'oilp-lbl', R).style.fontSize = '34px';
      txt(1355, 745, 'Drop the oil here', 'oilp-lbl', R).style.fill = '#4a5170';
      mk('rect', { x: 40, y: 840, width: 1040, height: 28, rx: 6, fill: '#9b6a3c' }, R);
      var spots = shuffle([0, 1, 2, 3]), done = false, bots = [];
      rd.bottles.forEach(function (b, i) {
        var o = { hx: 50 + spots[i] * 255, hy: 456, g: mk('g', { class: 'oilp-grab', tabindex: 0, role: 'button', 'aria-label': 'Oil bottle: ' + (b.top ? 'API ' + b.top + ', ' : 'no donut, ') + 'SAE ' + b.grade }, R) };
        drawBottle(o.g, b); moveTo(o, o.hx, o.hy); bots.push(o.g);
        o.can = function () { return st.stage === 'bottles' && !done; };
        o.tap = function () {
          if (tapPick(o, 1100, 500)) say('Bottle picked up. Now tap the ' + rd.title.toLowerCase() + ' if it’s the right oil.', '');
          else say('Drag this bottle to the ' + rd.title.toLowerCase() + ' if it’s the right oil (or tap it, then tap the ' + rd.title.toLowerCase() + ').', '');
        };
        o.drop = function (p) {
          putDown(st.pick === o);
          if (p.x < 1100) return goHome(o);
          if (!b.ok) { goHome(o); return miss(b.why + '<div class="rightans">The ' + rd.title.toLowerCase() + ' needs <b>' + (rd.kind === 'gas' ? 'API SP' : 'API CK-4') + '</b> (' + (rd.kind === 'gas' ? 'S for Spark' : 'C for Compression') + ') in <b>SAE ' + rd.grade + '</b>.</div>'); }
          done = true; sfx.clip(); sfx.vroom(); nextOn([]);
          o.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
          if (!RM) car.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' }], { duration: 450, iterations: 2 });
          say(rd.right, 'good');
          act.innerHTML = '';
          if (ri === 0) btn('Next: a diesel truck →', true, function () { bottleRound(1); });
          else btn('See my results →', true, finish);
        };
        draggable(o);
      });
      setStep('Read the manual. Drag (or tap) the right oil, then the ' + rd.title.toLowerCase() + '.', bots);
    }

    /* ================= End ================= */
    function finish() {
      st.stage = 'done'; act.innerHTML = '';
      var pct = Math.max(0, 100 - st.mistakes * 5);
      ui.setBest('sim:oilpath', pct); if (!st.mistakes) ui.confetti();

      var html = '<b>🎉 You followed the oil all the way around!</b> Mistakes: ' + st.mistakes + '. Seized engines: ' + seized + '.' +
        '<div class="rightans"><b>The path:</b> oil pan (drain plug at the bottom) → pickup tube with its screen → oil pump → oil filter → galleries → crankshaft and camshaft bearings → back down to the pan.<br>' +
        '<b>Oil’s 6 jobs:</b> lubricate, reduce friction, cool, clean, seal, protect from rust.<br>' +
        '<b>Trouble:</b> a clogged filter makes the bypass valve send dirty oil around it. Low oil makes the pickup suck air: red oil light means pull over and shut it off. Skipped oil changes make sludge that clogs the pickup screen.<br>' +
        '<b>The bottle:</b> API letters on top (S = Spark/gasoline, C = Compression/diesel, later letter = newer), SAE grade like 10W-30 in the center, Resource Conserving on the bottom. Match the owner’s manual.</div>';
      say(html, 'good');
      btn('Do it again', true, function () { seized = 0; reset(); }, 'Read your results, or tap Do it again.');
    }

    function reset() {
      if (st) st.timers.forEach(clearTimeout);
      if (anim) cancelAnimationFrame(anim);
      ui.stopTalk();
      st = { stage: 'build', part: 1, mistakes: 0, busy: false, timers: [], ang: 0, speed: 0, decel: 0, t0: 0, psi: 0, psiTok: 0, lvlTok: 0 };
      anim = null; act.innerHTML = ''; fb.innerHTML = '';
      drawScene(); needle(0); showStats();
      buildStage();
    }
    reset();
  };
})();
