/* asl.cool/carcare: Exhaust detective (2026-12-09).
   The back of a running car with an animated tailpipe. Each case has different smoke (or drips).
   Investigate: tap the smoke to look, drag the nose toward the tailpipe to smell from a few steps back (CO warning), drag a white rag into the tailpipe
   (engine off, pipe cool first),
   pull the oil dipstick, check the coolant tank, let it warm up. Then diagnose and decide (normal / fix soon / stop driving).
   Class facts (data1.js road unit): blue-gray = burning oil (worn rings or valve seals); thick white + sweet = coolant (often a
   blown head gasket); black = too much fuel (running rich); thin white wisps on a cold morning that go away = normal water vapor.
   Wrong "it's fine" calls play out: engine knocks and seizes, overheats with steam, or the catalytic converter glows. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'exhaust', unit: 'road', icon: '💨', title: 'Exhaust detective', sub: 'What is that smoke telling you? Look, smell from a safe distance, check the fluids, then decide.' });

  function css() {
    if (document.getElementById('exhaust-css')) return;
    var s = document.createElement('style'); s.id = 'exhaust-css';
    s.textContent =
      '.exhaust-tool{cursor:grab}.exhaust-tool.drag{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.4))}' +
      '.exhaust-lbl{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.exhaust-dk{font:700 24px system-ui,sans-serif;fill:#1c2030}.exhaust-sm{font:700 24px system-ui,sans-serif;fill:#e8ecf8}' +
      '.exhaust-bub{font:800 30px system-ui,sans-serif;fill:#14161f}' +
      '.exhaust-big{font:900 80px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke}' +
      '.exhaust-look{fill:rgba(255,225,77,.001);cursor:zoom-in}.exhaust-look:hover,.exhaust-look:focus{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:4;stroke-dasharray:12 8;outline:none}' +
      '.exhaust-look.cc-next{fill:rgba(255,225,77,.14);stroke:#ffcf33;stroke-width:5;stroke-dasharray:12 8}' +
      '.exhaust-zone{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;opacity:0;transition:opacity .2s}.exhaust-zone.on{opacity:1}' +
      '.exhaust-tools{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.exhaust-tools .btn.used{border-color:var(--good)}' +
      '.exhaust-ev{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-top:8px}.exhaust-ev h4{margin:0 0 4px;font-size:17px}' +
      '.exhaust-ev ul{margin:4px 0 0;padding-left:22px}.exhaust-ev li{margin:3px 0}' +
      '.exhaust-ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.exhaust-ch button{padding:10px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card2);font-weight:700;text-align:left}.exhaust-ch button:hover{border-color:var(--purple)}.exhaust-ch button:disabled{opacity:.45}';
    document.head.appendChild(s);
  }

  CC.sims.exhaust = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var PIPE = [1000, 806], TRAY = { nose: [110, 905], rag: [290, 905] };
    var DIAG = [
      ['oil', 'Burning oil (worn piston rings or valve seals)'],
      ['coolant', 'Burning coolant (often a blown head gasket)'],
      ['fuel', 'Too much fuel (running rich)'],
      ['normal', 'Normal: just water vapor / condensation']
    ];
    var DECIDE = [['ok', 'Normal: keep driving'], ['soon', 'Fix it soon (and check the fluids often)'], ['stop', 'Stop driving: get it towed or fixed now']];
    var CASES = {
      oil: { story: 'A used car you’re thinking about buying. The seller starts it up for you.', diag: 'oil', decide: 'soon', cold: false,
        smoke: { color: '#7d8ca6', rate: 16, op: 0.55, size: 70, puffy: false },
        look: 'Blue-gray smoke. It keeps coming, and puffs out more when the engine revs.',
        sniff: 'Smells like burnt oil.', rag: 'oily', ragText: 'The rag comes out with a dark, oily, wet film.',
        dip: 'low', dipText: 'The oil is BELOW the ADD mark. The engine is using up oil.', cool: 'full', coolText: 'Coolant is at the FULL mark.',
        warm: 'After 10 minutes the blue-gray smoke is still there.',
        why: 'Blue-gray smoke + burnt-oil smell + low oil = the engine is <b>burning oil</b>. Oil is sneaking past worn <b>piston rings</b> or <b>valve seals</b> and burning with the fuel.',
        act: 'It’s not an emergency today, but get it fixed soon. Until then, check the oil often and add oil a little at a time. If the oil runs out, the engine is ruined.' },
      coolant: { story: 'Your friend’s car has been running hot lately. You look at the tailpipe.', diag: 'coolant', decide: 'stop', cold: false,
        smoke: { color: '#f4f6f8', rate: 34, op: 0.8, size: 110, puffy: false },
        look: 'THICK white smoke that billows out and hangs in the air. It doesn’t go away.',
        sniff: 'Smells sweet, almost like syrup.', rag: 'wet', ragText: 'The rag comes out wet, and it smells sweet.',
        dip: 'milky', dipText: 'The oil looks MILKY, like a light-brown milkshake. Coolant is mixing into the oil.', cool: 'low', coolText: 'The coolant tank is BELOW the MIN line, and it was topped off last week.',
        warm: 'After 10 minutes the thick white smoke is still pouring out. The temperature gauge is climbing.',
        why: 'Thick white smoke + sweet smell + coolant disappearing (+ milky oil) = the engine is <b>burning coolant</b>, usually from a <b>blown head gasket</b>.',
        act: 'Stop driving it. Without coolant the engine overheats, and coolant in the oil wrecks the bearings. Get it towed or fixed now.' },
      fuel: { story: 'A car that’s been getting terrible gas mileage. You rev it a little.', diag: 'fuel', decide: 'soon', cold: false,
        smoke: { color: '#1f1f22', rate: 12, op: 0.7, size: 70, puffy: true },
        look: 'Black, sooty puffs, worst when the engine revs.',
        sniff: 'A strong smell of raw gasoline.', rag: 'soot', ragText: 'The rag comes out covered in dry black soot.',
        dip: 'ok', dipText: 'The oil is between ADD and FULL and looks normal.', cool: 'full', coolText: 'Coolant is at the FULL mark.',
        warm: 'After 10 minutes the black puffs are still there.',
        why: 'Black, sooty smoke + gas smell + bad mileage = <b>too much fuel</b> (running <b>rich</b>). The engine gets more fuel than it can burn. (The main causes are a bad sensor or a leaking fuel injector. On older cars, a very clogged air filter can do it too.)',
        act: 'Get it fixed soon. It wastes gas, and the extra fuel can overheat and ruin the catalytic converter.' },
      cold: { story: 'A freezing winter morning. You just started your car.', diag: 'normal', decide: 'ok', cold: true,
        smoke: { color: '#ffffff', rate: 7, op: 0.35, size: 60, puffy: false },
        look: 'Thin white wisps that fade away quickly in the cold air.',
        sniff: 'Normal exhaust. Nothing sweet, oily or gassy.', rag: 'drops', ragText: 'The rag has a few drops of clear water. No soot, no oil.',
        dip: 'ok', dipText: 'The oil is between ADD and FULL and looks normal.', cool: 'full', coolText: 'Coolant is at the FULL mark.',
        warm: 'After 10 minutes of driving, the wisps are gone. Nothing comes out you can see.',
        why: 'Thin white wisps on a cold morning that go away as the engine warms up = <b>normal water vapor</b>. Burning gas makes water, and cold air makes it visible, like your breath in winter.',
        act: 'Totally normal. Keep driving.' },
      drip: { story: 'After a short trip, you notice water dripping out of the tailpipe.', diag: 'normal', decide: 'ok', cold: false,
        smoke: null, drip: true,
        look: 'No smoke. Just a few drops of clear water dripping from the tailpipe.',
        sniff: 'Normal exhaust. Nothing sweet, oily or gassy.', rag: 'drops', ragText: 'The rag has a few drops of clear water. No soot, no oil.',
        dip: 'ok', dipText: 'The oil is between ADD and FULL and looks normal.', cool: 'full', coolText: 'Coolant is at the FULL mark.',
        warm: 'After a longer drive, the exhaust pipe heats up and the dripping stops.',
        why: 'A little clear water from the tailpipe is <b>normal condensation</b>. Burning gas makes water vapor. In a cool pipe (short trips), it turns back into water and drips out.',
        act: 'Normal. Keep driving.' }
    };

    box.innerHTML = '<div class="simbar"><div class="simstep" id="exstep"></div><div class="simstats" id="exstats"></div></div>' +
      '<div id="exstory"></div>' +
      '<div class="simwrap"><svg class="sim" id="exsvg" viewBox="0 0 1600 1000" aria-label="The back of a running car with its tailpipe, and tools to investigate the exhaust"></svg></div>' +
      '<div class="exhaust-tools" id="extools"></div><div id="exev"></div><div id="exfb" class="simfb"></div><div class="actions" id="exact"></div>';
    var svg = document.getElementById('exsvg'), stepEl = document.getElementById('exstep'), stats = document.getElementById('exstats');
    var storyEl = document.getElementById('exstory'), tools = document.getElementById('extools'), evEl = document.getElementById('exev'), fb = document.getElementById('exfb'), act = document.getElementById('exact');
    var st, gen = 0;

    function alive() { return document.body.contains(svg); }
    function later(fn, ms) { var my = gen; setTimeout(function () { if (alive() && my === gen) fn(); }, ms); }
    function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h).replace(/<div/g, ' <div').replace(/<li>/g, ' <li>').replace(/<br>/g, '. '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(txt(html), 'Read'); }
    function step(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function choicesOn() { nextOn([].slice.call(act.querySelectorAll('button[data-k]:not([disabled])'))); }
    function showStats() { stats.innerHTML = '<span>Car ' + Math.min(st.c + 1, st.order.length) + ' of ' + st.order.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function cs() { return CASES[st.order[st.c]]; }

    /* ---------- scene ---------- */
    function build(c) {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="exsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (c.cold ? '#9fb3c8' : '#8ec1ea') + '"/><stop offset="1" stop-color="' + (c.cold ? '#e9eef4' : '#e2f0f8') + '"/></linearGradient>' +
        '<linearGradient id="exbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6f86"/><stop offset="1" stop-color="#34445a"/></linearGradient>' +
        '<radialGradient id="excat"><stop offset="0" stop-color="#fff3a0"/><stop offset=".4" stop-color="#ff8a1c"/><stop offset="1" stop-color="#c21a00"/></radialGradient>' +
        '<filter id="exsoft"><feGaussianBlur stdDeviation="6"/></filter>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#exsky)' }, svg);
      mk('rect', { x: 0, y: 560, width: 1600, height: 260, fill: c.cold ? '#dfe6ee' : '#cbd3c0' }, svg); /* garage wall / yard */
      mk('rect', { x: 0, y: 820, width: 1600, height: 180, fill: c.cold ? '#c7cfd8' : '#8d939c' }, svg);
      if (c.cold) for (var s = 0; s < 40; s++) mk('circle', { cx: rnd(0, 1600), cy: rnd(0, 560), r: rnd(2, 5), fill: '#fff', opacity: 0.8 }, svg);
      var car = mk('g', {}, svg); st.car = car;
      mk('ellipse', { cx: 800, cy: 840, rx: 430, ry: 26, fill: '#000', opacity: 0.25 }, car);
      [[440, 560], [1040, 1160]].forEach(function (t) { mk('rect', { x: t[0], y: 740, width: t[1] - t[0], height: 96, rx: 18, fill: '#18191d' }, car); });
      mk('path', { d: 'M420 560 Q420 470 470 455 L560 300 Q575 270 620 268 L980 268 Q1025 270 1040 300 L1130 455 Q1180 470 1180 560 L1180 760 Q1180 790 1150 790 L450 790 Q420 790 420 760 Z', fill: 'url(#exbody)', stroke: '#1e2836', 'stroke-width': 5 }, car);
      mk('path', { d: 'M588 312 Q598 292 628 292 L972 292 Q1002 292 1012 312 L1076 440 L524 440 Z', fill: c.cold ? '#e9f2fb' : '#9cc3e0', stroke: '#1e2836', 'stroke-width': 4 }, car);
      if (c.cold) mk('path', { d: 'M560 420 Q700 380 820 410 T1060 420 L1076 440 L524 440 Z', fill: '#fff', opacity: 0.7 }, car);
      mk('path', { d: 'M470 462 L1130 462', stroke: '#1e2836', 'stroke-width': 4 }, car);
      mk('rect', { x: 438, y: 478, width: 140, height: 60, rx: 10, fill: '#c8202c', stroke: '#6e1014', 'stroke-width': 3 }, car);
      mk('rect', { x: 1022, y: 478, width: 140, height: 60, rx: 10, fill: '#c8202c', stroke: '#6e1014', 'stroke-width': 3 }, car);
      mk('rect', { x: 410, y: 690, width: 780, height: 100, rx: 22, fill: '#2a3442' }, car);
      mk('rect', { x: 720, y: 590, width: 160, height: 80, rx: 8, fill: '#f6f6f6', stroke: '#333', 'stroke-width': 3 }, car);
      var pl = mk('text', { x: 800, y: 642, 'text-anchor': 'middle', style: 'font:900 30px ui-monospace,monospace;fill:#2a4a7a' }, car); pl.textContent = 'CC 101';
      /* tailpipe */
      mk('rect', { x: 968, y: 776, width: 64, height: 22, fill: '#585d66' }, car);
      mk('ellipse', { cx: PIPE[0], cy: PIPE[1], rx: 36, ry: 22, fill: '#9aa0aa', stroke: '#454a52', 'stroke-width': 4 }, car);
      st.pipeIn = mk('ellipse', { cx: PIPE[0], cy: PIPE[1], rx: 24, ry: 13, fill: '#1c1d21' }, car);
      st.cat = mk('rect', { x: 860, y: 806, width: 110, height: 26, rx: 12, fill: '#6b7080', opacity: 0 }, svg);
      st.smokeG = mk('g', {}, svg);
      st.dripG = mk('g', {}, svg);
      st.look = mk('ellipse', { cx: 1080, cy: 700, rx: 180, ry: 150, class: 'exhaust-look', tabindex: 0, role: 'button', 'aria-label': 'Look closely at the exhaust' }, svg);
      st.look.addEventListener('click', look); st.look.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); look(); } });
      var ll = mk('text', { x: 1080, y: 520, 'text-anchor': 'middle', class: 'exhaust-lbl' }, svg); ll.textContent = '👀 Tap here to look';
      st.lookLbl = ll;
      [ll, st.pipeIn].forEach(function (el) { el.style.cursor = 'pointer'; el.style.pointerEvents = 'auto'; el.addEventListener('click', look); });
      st.zone = mk('circle', { cx: PIPE[0], cy: PIPE[1], r: 110, class: 'exhaust-zone' }, svg);
      /* tool tray */
      var tray = mk('g', {}, svg);
      mk('rect', { x: 20, y: 800, width: 380, height: 190, rx: 18, fill: '#1b1e3a', opacity: 0.92 }, tray);
      var tl = mk('text', { x: 210, y: 834, 'text-anchor': 'middle', class: 'exhaust-sm' }, tray); tl.textContent = 'Drag (or tap) to the tailpipe:';
      st.tools = {};
      st.tools.nose = tool('nose', function (g) {
        mk('circle', { cx: 0, cy: 0, r: 52, fill: '#f2d0b0', stroke: '#8a5a3a', 'stroke-width': 4 }, g);
        mk('path', { d: 'M-6 -30 Q14 0 18 16 Q10 28 -6 24 Q-14 26 -18 18', fill: 'none', stroke: '#8a5a3a', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
        mk('circle', { cx: -4, cy: 20, r: 5, fill: '#8a5a3a' }, g); mk('circle', { cx: 10, cy: 20, r: 5, fill: '#8a5a3a' }, g);
        var t = mk('text', { x: 0, y: 78, 'text-anchor': 'middle', class: 'exhaust-sm' }, g); t.textContent = 'Smell (step back)';
      });
      st.tools.rag = tool('rag', function (g) {
        mk('path', { d: 'M-50 -40 Q-20 -52 10 -42 T50 -40 L46 38 Q16 48 -14 38 T-50 40 Z', fill: '#ffffff', stroke: '#9aa0aa', 'stroke-width': 3 }, g);
        st.ragMark = mk('g', {}, g);
        var t = mk('text', { x: 0, y: 78, 'text-anchor': 'middle', class: 'exhaust-sm' }, g); t.textContent = 'White rag';
      });
      st.inset = mk('g', {}, svg);
      st.bubble = mk('g', { opacity: 0 }, svg);
      st.bubR = mk('rect', { x: 200, y: 40, width: 1200, height: 70, rx: 35, fill: '#fff8d6', stroke: '#d9b84a', 'stroke-width': 4 }, st.bubble);
      st.bubT = mk('text', { x: 800, y: 86, 'text-anchor': 'middle', class: 'exhaust-bub' }, st.bubble);
      st.fx = mk('g', {}, svg);
    }
    function tool(k, draw) {
      var g = mk('g', { class: 'exhaust-tool', tabindex: 0, role: 'button', 'aria-label': k === 'nose' ? 'Smell: drag toward the tailpipe. You stay a few steps back.' : 'White rag: drag into the tailpipe (the engine is shut off first)' }, svg);
      var inner = mk('g', {}, g); draw(inner);
      var t = { k: k, g: g, x: TRAY[k][0], y: TRAY[k][1] };
      place(t, t.x, t.y); dragTool(t);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); useTool(t); } });
      return t;
    }
    function place(t, x, y) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function home(t) {
      var from = [t.x, t.y], to = TRAY[t.k], t0 = performance.now();
      (function f(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); place(t, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(f); })(t0);
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function dragTool(t) {
      var grab = null;
      t.g.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'inv') return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - t.x, p.y - t.y]; t.start = [t.x, t.y];
        t.g.classList.add('drag'); svg.appendChild(t.g); t.g.setPointerCapture(ev.pointerId); st.zone.classList.add('on');
      });
      t.g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); place(t, p.x - grab[0], p.y - grab[1]); });
      function up() {
        if (!grab) return; grab = null; t.g.classList.remove('drag'); st.zone.classList.remove('on');
        /* a tap (no real movement) uses the tool, the same as Enter */
        if (t.start && Math.hypot(t.x - t.start[0], t.y - t.start[1]) < 12) return useTool(t);
        if (Math.hypot(t.x - PIPE[0], t.y - PIPE[1]) < 150) return useTool(t);
        home(t);
        say('Drag it right onto the tailpipe (the round pipe under the bumper).', '');
      }
      t.g.addEventListener('pointerup', up); t.g.addEventListener('pointercancel', up);
    }
    function useTool(t) {
      if (st.phase !== 'inv') return;
      var c = cs();
      place(t, PIPE[0] - (t.k === 'nose' ? 260 : 0), PIPE[1] - (t.k === 'nose' ? 150 : 0));
      if (t.k === 'nose') { F.noise(0.5, 0.08, 1200); bubble('From a few steps back: ' + c.sniff); clue('sniff', '👃 Smell: ' + c.sniff); say('<b>Safety:</b> never put your face near a tailpipe. Exhaust has <b>carbon monoxide (CO)</b>, which has no color and no smell, and it can kill. Notice the other smells from a few steps back, and only outdoors or with the shop exhaust hose on.', ''); later(function () { home(t); }, 1100); }
      else {
        sfx.click(); ragMark(c.rag);
        bubble('Engine off, pipe cooled. You wipe inside the tailpipe. ' + c.ragText); say('<b>Safety:</b> a tailpipe gets hot enough to burn you. Shut the engine off and let the pipe cool before you wipe inside it.', ''); clue('rag', '🧻 Rag: ' + c.ragText); later(function () { home(t); }, 1100);
      }
    }
    function ragMark(kind) {
      st.ragMark.innerHTML = '';
      if (kind === 'soot') { mk('ellipse', { cx: 0, cy: 0, rx: 34, ry: 24, fill: '#111', opacity: 0.85, filter: 'url(#exsoft)' }, st.ragMark); }
      if (kind === 'oily') { mk('ellipse', { cx: 0, cy: 0, rx: 32, ry: 22, fill: '#3b2a14', opacity: 0.8, filter: 'url(#exsoft)' }, st.ragMark); mk('ellipse', { cx: 8, cy: -4, rx: 12, ry: 6, fill: '#6f8bb0', opacity: 0.6 }, st.ragMark); }
      if (kind === 'wet') { mk('ellipse', { cx: 0, cy: 0, rx: 34, ry: 24, fill: '#a9c6dc', opacity: 0.6 }, st.ragMark); }
      if (kind === 'drops') { [[-14, -6], [8, 4], [-2, 14]].forEach(function (p) { mk('circle', { cx: p[0], cy: p[1], r: 6, fill: '#a9c6dc' }, st.ragMark); }); }
    }
    function bubble(t) { if (!t) return st.bubble.setAttribute('opacity', 0); st.bubT.textContent = t; var w = Math.min(1560, 60 + t.length * 15.5); st.bubR.setAttribute('x', 800 - w / 2); st.bubR.setAttribute('width', w); st.bubT.style.fontSize = t.length > 90 ? '24px' : ''; st.bubble.setAttribute('opacity', 1); }

    /* ---------- smoke + drips ---------- */
    var last = 0;
    function frame(now) {
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      var sm = st.smoke;
      if (sm && !RM) {
        var rate = sm.rate * st.mult * (sm.puffy ? (Math.sin(now / 260) > 0.3 ? 2.2 : 0.2) : 1);
        st.acc += rate * dt;
        while (st.acc >= 1) { st.acc -= 1; spawn(sm); }
      }
      for (var i = st.parts.length - 1; i >= 0; i--) {
        var p = st.parts[i]; p.age += dt;
        var k = p.age / p.life;
        if (k >= 1) { p.el.remove(); st.parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 8 * dt;
        p.el.setAttribute('cx', p.x); p.el.setAttribute('cy', p.y); p.el.setAttribute('r', p.r0 + (p.r1 - p.r0) * k);
        p.el.setAttribute('opacity', p.op * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85));
      }
      if (st.drip && !RM) {
        st.dripT -= dt;
        if (st.dripT <= 0) { st.dripT = rnd(0.6, 1.2) / st.mult; drop(); }
      }
    }
    function spawn(sm) {
      var el = mk('circle', { cx: PIPE[0] + 20, cy: PIPE[1], r: 10, fill: sm.color, opacity: 0 }, st.smokeG);
      st.parts.push({ el: el, x: PIPE[0] + 24, y: PIPE[1] - 4, vx: rnd(60, 170), vy: rnd(-70, -20), r0: rnd(8, 16), r1: sm.size * rnd(0.7, 1.3), life: rnd(1.8, 3.4), age: 0, op: sm.op * rnd(0.7, 1) });
    }
    function drop() {
      var d = mk('ellipse', { cx: PIPE[0] + rnd(-8, 8), cy: PIPE[1] + 14, rx: 5, ry: 7, fill: '#9cc8ee', stroke: '#5f8fb8', 'stroke-width': 1.5 }, st.dripG);
      var an = d.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: 0.35 }, { transform: 'translateY(' + (835 - PIPE[1] - 14) + 'px)' }], { duration: 900, easing: 'ease-in', fill: 'forwards' });
      an.onfinish = function () { d.remove(); var s = mk('ellipse', { cx: PIPE[0], cy: 836, rx: 4, ry: 2, fill: 'none', stroke: '#9cc8ee', 'stroke-width': 2 }, st.dripG); s.animate([{ rx: 4, opacity: 1 }, { rx: 26, opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = function () { s.remove(); }; };
      if (!st.puddle) st.puddle = mk('ellipse', { cx: PIPE[0], cy: 838, rx: 30, ry: 6, fill: '#9cc8ee', opacity: 0.45 }, st.dripG);
    }
    function staticSmoke(sm) { /* reduced motion: a still cloud */
      st.smokeG.innerHTML = '';
      if (!sm) return;
      for (var i = 0; i < Math.round(sm.rate / 2 * st.mult); i++) mk('circle', { cx: PIPE[0] + 40 + i * 22 + rnd(-10, 10), cy: PIPE[1] - 20 - i * 18 + rnd(-10, 10), r: 16 + i * 5, fill: sm.color, opacity: sm.op * 0.8 }, st.smokeG);
    }
    function staticDrips() { st.dripG.innerHTML = ''; if (!st.drip) return; [0, 1, 2].forEach(function (i) { mk('ellipse', { cx: PIPE[0], cy: PIPE[1] + 24 + i * 9, rx: 5, ry: 7, fill: '#9cc8ee' }, st.dripG); }); mk('ellipse', { cx: PIPE[0], cy: 838, rx: 30, ry: 6, fill: '#9cc8ee', opacity: 0.45 }, st.dripG); }
    function setSmoke(sm, mult) { st.smoke = sm; st.mult = mult == null ? 1 : mult; if (RM) staticSmoke(sm); }
    function startLoop() { var my = ++gen; last = 0; requestAnimationFrame(function f(t) { if (!alive() || my !== gen) return; frame(t); requestAnimationFrame(f); }); }

    /* ---------- investigation ---------- */
    function clue(k, text) {
      if (!st.clues[k]) st.order2.push(k);
      st.clues[k] = text;
      var keys = st.order2;
      evEl.innerHTML = '<div class="exhaust-ev"><h4>🗒️ Evidence notebook</h4><ul>' + keys.map(function (k) { return '<li>' + ui.esc(st.clues[k]) + '</li>'; }).join('') + '</ul>' + ui.sayBtn('Evidence. ' + keys.map(function (k) { return st.clues[k]; }).join(' '), 'Read the evidence') + '</div>';
      var b = tools.querySelector('[data-k="' + k + '"]'); if (b) b.classList.add('used');
      ready();
    }
    function ready() {
      var n = Object.keys(st.clues).length;
      if (st.phase !== 'inv') return;
      if (!st.clues.look) { step('Tap the exhaust smoke to look at it.'); return nextOn([st.look, st.lookLbl]); }
      if (n < 3) {
        step('Get ' + (3 - n) + ' more clue' + (3 - n > 1 ? 's' : '') + ': drag (or tap) a tool to the tailpipe, or use a button below.');
        var g = []; if (!st.clues.sniff) g.push(st.tools.nose.g); if (!st.clues.rag) g.push(st.tools.rag.g);
        ['dip', 'cool', 'warm'].forEach(function (k) { if (!st.clues[k]) g.push(tools.querySelector('[data-k="' + k + '"]')); });
        return nextOn(g);
      }
      step('Tap 🔍 Diagnose, below the picture.'); nextOn([document.getElementById('exdiag')]);
    }
    function look() {
      if (st.phase !== 'inv') return;
      var c = cs(); sfx.click(); bubble('👀 ' + c.look); clue('look', '👀 Look: ' + c.look);
      st.lookLbl.setAttribute('opacity', 0);
    }
    function dipstick() {
      if (st.phase !== 'inv') return;
      var c = cs(); sfx.click(); st.inset.innerHTML = '';
      var g = mk('g', {}, st.inset);
      mk('rect', { x: 1230, y: 130, width: 350, height: 440, rx: 18, fill: '#1b1e3a', stroke: '#ffcf33', 'stroke-width': 4 }, g);
      var t = mk('text', { x: 1405, y: 170, 'text-anchor': 'middle', class: 'exhaust-sm' }, g); t.textContent = 'Oil dipstick';
      mk('rect', { x: 1390, y: 190, width: 30, height: 40, rx: 8, fill: '#ffcf33' }, g);
      mk('rect', { x: 1398, y: 228, width: 14, height: 320, fill: '#c9ccd4' }, g);
      var fullY = 430, addY = 490;
      [[fullY, 'FULL'], [addY, 'ADD']].forEach(function (m) { mk('line', { x1: 1388, y1: m[0], x2: 1422, y2: m[0], stroke: '#333', 'stroke-width': 3 }, g); var l = mk('text', { x: 1432, y: m[0] + 8, class: 'exhaust-sm' }, g); l.textContent = m[1]; });
      mk('path', { d: 'M1395 ' + fullY + ' L1395 ' + addY + ' L1415 ' + addY + ' L1415 ' + fullY, fill: 'none', stroke: '#555', 'stroke-width': 2, 'stroke-dasharray': '4 4' }, g);
      var lvl = c.dip === 'low' ? 520 : fullY + 18, col = c.dip === 'milky' ? '#cdb08a' : (c.dip === 'low' ? '#3a2a14' : '#a8741e');
      mk('rect', { x: 1398, y: lvl, width: 14, height: 548 - lvl, fill: col, opacity: 0.95 }, g);
      if (c.dip === 'milky') for (var i = 0; i < 6; i++) mk('circle', { cx: 1401 + (i % 2) * 8, cy: lvl + 10 + i * 16, r: 3, fill: '#efe3cf' }, g);
      var nt = mk('text', { x: 1250, y: 540, class: 'exhaust-sm', style: 'font-size:22px' }, g); nt.textContent = c.dip === 'low' ? 'Below ADD!' : c.dip === 'milky' ? 'Milky!' : 'OK';
      clue('dip', '🛢️ Dipstick: ' + c.dipText); bubble('');
    }
    function coolant() {
      if (st.phase !== 'inv') return;
      var c = cs(); sfx.click(); st.inset.innerHTML = '';
      var g = mk('g', {}, st.inset);
      mk('rect', { x: 1230, y: 130, width: 350, height: 440, rx: 18, fill: '#1b1e3a', stroke: '#ffcf33', 'stroke-width': 4 }, g);
      var t = mk('text', { x: 1405, y: 170, 'text-anchor': 'middle', class: 'exhaust-sm' }, g); t.textContent = 'Coolant tank (engine cold)';
      mk('path', { d: 'M1290 230 Q1290 210 1310 210 L1500 210 Q1520 210 1520 230 L1520 520 Q1520 540 1500 540 L1310 540 Q1290 540 1290 520 Z', fill: 'rgba(255,255,255,.25)', stroke: '#e8ecf8', 'stroke-width': 4 }, g);
      var lvl = c.cool === 'low' ? 470 : 300;
      mk('rect', { x: 1294, y: lvl, width: 222, height: 536 - lvl, fill: '#3ecf8e', opacity: 0.8 }, g);
      [[290, 'MAX'], [440, 'MIN']].forEach(function (m) { mk('line', { x1: 1290, y1: m[0], x2: 1340, y2: m[0], stroke: '#fff', 'stroke-width': 4 }, g); var l = mk('text', { x: 1350, y: m[0] + 8, class: 'exhaust-sm' }, g); l.textContent = m[1]; });
      clue('cool', '🧊 Coolant: ' + c.coolText); bubble('');
    }
    function warm() {
      if (st.phase !== 'inv') return;
      var c = cs(); sfx.vroom();
      bubble('⏱️ 10 minutes later…');
      st.inset.innerHTML = '';
      later(function () {
        if (st.order[st.c] === 'cold') { setSmoke(c.smoke, 0); if (RM) staticSmoke(null); }
        else if (st.order[st.c] === 'drip') { st.drip = false; if (RM) staticDrips(); }
        else setSmoke(c.smoke, 1.3);
        bubble(c.warm); clue('warm', '⏱️ Warm-up: ' + c.warm);
      }, RM ? 200 : 1400);
    }
    function toolButtons() {
      tools.innerHTML = '<button class="btn" data-k="dip">🛢️ Pull the oil dipstick</button><button class="btn" data-k="cool">🧊 Check the coolant tank</button><button class="btn" data-k="warm">⏱️ Let it warm up 10 minutes</button><button class="btn primary" id="exdiag">🔍 Diagnose</button>';
      tools.querySelector('[data-k="dip"]').onclick = dipstick;
      tools.querySelector('[data-k="cool"]').onclick = coolant;
      tools.querySelector('[data-k="warm"]').onclick = warm;
      document.getElementById('exdiag').onclick = diagnose;
    }

    /* ---------- diagnose + decide ---------- */
    function diagnose() {
      if (st.phase !== 'inv') return;
      var n = Object.keys(st.clues).length;
      if (!st.clues.look || n < 3) {
        var need = []; if (!st.clues.look) need.push('tap the exhaust to look at it'); if (n - (st.clues.look ? 1 : 0) < 2) need.push('use ' + (2 - (n - (st.clues.look ? 1 : 0))) + ' more tool' + ((2 - (n - (st.clues.look ? 1 : 0))) > 1 ? 's' : ''));
        ready(); return say('Gather more clues first: ' + need.join(' and ') + '. A good mechanic checks before guessing.', '');
      }
      st.phase = 'diag'; fb.innerHTML = '';
      var q = 'What’s going on with this car?';
      act.innerHTML = '<div style="width:100%"><b>' + q + '</b> ' + ui.sayBtn(q + ' ' + DIAG.map(function (d, i) { return 'Choice ' + (i + 1) + ': ' + d[1] + '.'; }).join(' '), 'Read the choices') +
        '<div class="exhaust-ch">' + DIAG.map(function (d) { return '<button data-k="' + d[0] + '">' + ui.esc(d[1]) + '</button>'; }).join('') + '</div></div>';
      [].forEach.call(act.querySelectorAll('button[data-k]'), function (b) { b.onclick = function () { pickDiag(b.dataset.k, b); }; });
      step('What’s going on with this car? Pick an answer below.'); choicesOn();
      act.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    var HINT = {
      oil: 'Burning oil makes BLUE-GRAY smoke that smells like burnt oil, and the oil level drops.',
      coolant: 'Burning coolant makes THICK WHITE smoke that smells SWEET, and the coolant level drops.',
      fuel: 'Too much fuel makes BLACK, sooty smoke that smells like gas.',
      normal: 'Normal water vapor is THIN white wisps on a cold morning that go away when the engine warms up, or a few drips of clear water.'
    };
    function pickDiag(k, b) {
      var c = cs();
      if (k !== c.diag) {
        st.mistakes++; st.caseMiss++; showStats(); b.disabled = true; sfx.click(); choicesOn();
        return say('<b>✗ Not ' + ui.esc(DIAG.filter(function (d) { return d[0] === k; })[0][1].toLowerCase()) + '.</b> ' + HINT[k] + ' <div class="rightans">Look at your evidence again: ' + ui.esc(Object.keys(st.clues).map(function (x) { return st.clues[x]; }).join(' ')) + '</div>', 'bad');
      }
      sfx.clip(); st.phase = 'decide';
      say('<b>✓ Right!</b> ' + c.why, 'good');
      var q = 'What should the owner do?';
      act.innerHTML = '<div style="width:100%"><b>' + q + '</b> ' + ui.sayBtn(q + ' ' + DECIDE.map(function (d, i) { return 'Choice ' + (i + 1) + ': ' + d[1] + '.'; }).join(' '), 'Read the choices') +
        '<div class="exhaust-ch">' + DECIDE.map(function (d) { return '<button data-k="' + d[0] + '">' + ui.esc(d[1]) + '</button>'; }).join('') + '</div></div>';
      [].forEach.call(act.querySelectorAll('button[data-k]'), function (b2) { b2.onclick = function () { pickDecide(b2.dataset.k, b2); }; });
      step('What should the owner do? Pick an answer below.'); choicesOn();
    }
    function pickDecide(k, b) {
      var c = cs(), id = st.order[st.c];
      if (k === c.decide) {
        sfx.clip(); st.phase = 'next'; act.innerHTML = '';
        say('<b>✓ ' + ui.esc(DECIDE.filter(function (d) { return d[0] === k; })[0][1]) + '.</b> ' + c.act + '<div class="rightans">' + c.why + '</div>', 'good');
        if (!st.caseMiss) st.clean++;
        st.log.push([id, st.caseMiss]);
        return nextBtn();
      }
      st.mistakes++; st.caseMiss++; showStats(); b.disabled = true; choicesOn();
      /* not dangerous: being too careful */
      if (k === 'stop' && c.decide !== 'stop') {
        sfx.click();
        return say('<b>✗ Too much.</b> ' + (c.decide === 'ok' ? 'This is normal. A tow truck would cost you money for nothing.' : 'It needs fixing, but it isn’t an emergency today. ' + c.act) + ' <div class="rightans">Pick the best answer.</div>', 'bad');
      }
      if (k === 'soon' && c.decide === 'ok') { sfx.click(); return say('<b>✗ Nothing to fix.</b> ' + c.act + ' <div class="rightans">' + c.why + '</div>', 'bad'); }
      /* dangerous: it plays out */
      st.phase = 'anim'; act.innerHTML = ''; step('Watch what happens.'); nextOn([]);
      consequence(id, function (html) {
        say(html + ' <div class="rightans"><b>The right call:</b> ' + ui.esc(DECIDE.filter(function (d) { return d[0] === c.decide; })[0][1]) + '. ' + c.act + '</div>', 'bad');
        act.innerHTML = '<button class="btn primary" id="extry">Try again</button>';
        step('Read what happened, then tap Try again.'); nextOn([document.getElementById('extry')]);
        document.getElementById('extry').onclick = function () {
          st.fx.innerHTML = ''; st.cat.setAttribute('opacity', 0); setSmoke(c.smoke, 1); st.car.removeAttribute('transform'); bubble('');
          st.phase = 'diag'; pickDiag(c.diag, document.createElement('button'));
        };
      });
    }
    function bigText(t, y) {
      var e = mk('text', { x: 800, y: y || 360, 'text-anchor': 'middle', class: 'exhaust-big' }, st.fx); e.textContent = t;
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      if (!RM) e.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.5 }, { transform: 'scale(1)', opacity: 1 }], { duration: 500, fill: 'forwards' });
    }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    function consequence(id, cb) {
      var D = RM ? 0.3 : 1;
      if (id === 'oil') {
        bubble('Weeks later, nobody checked the oil…'); setSmoke(CASES.oil.smoke, 2.4);
        for (var i = 0; i < 10; i++) (function (i) { later(function () { F.tone(95, 0.07, 0.28, 'square'); F.noise(0.05, 0.2, 1500); if (!RM) st.car.setAttribute('transform', 'translate(' + (i % 2 ? 3 : -3) + ',0)'); }, (900 + i * (320 - i * 15)) * D); })(i);
        later(function () { F.noise(0.9, 0.8, 500); F.tone(42, 0.9, 0.5, 'sine'); shake(); setSmoke(null); st.car.removeAttribute('transform'); bigText('CLUNK! ENGINE SEIZED'); bubble('Out of oil: the engine locked up.'); }, 4200 * D);
        return later(function () { cb('<b>💥 The engine ran out of oil and seized.</b> A car that burns oil keeps getting lower on oil. Nobody checked it, metal ground on metal, and the engine locked up. Now it needs a new engine.'); }, 5200 * D);
      }
      if (id === 'coolant') {
        bubble('You keep driving. The temperature gauge hits H…'); setSmoke(CASES.coolant.smoke, 1.6);
        later(function () { setSmoke({ color: '#ffffff', rate: 60, op: 0.9, size: 170, puffy: false }, 1); F.noise(2.5, 0.3, 7000); shake(); bigText('PSSSHHH! OVERHEATED'); bubble('Steam everywhere. The engine is cooked.'); if (RM) staticSmoke({ color: '#ffffff', rate: 60, op: 0.9 }); }, 1800 * D);
        return later(function () { cb('<b>💥 The engine overheated.</b> The blown head gasket kept burning coolant until there wasn’t enough left to cool the engine. Overheating can warp the engine, and coolant in the oil wrecks the bearings.'); }, 3600 * D);
      }
      if (id === 'fuel') {
        bubble('Months of driving rich…'); setSmoke(CASES.fuel.smoke, 2.2);
        later(function () { st.cat.setAttribute('opacity', 1); st.cat.setAttribute('fill', '#b3341a'); }, 1200 * D);
        later(function () { st.cat.setAttribute('fill', 'url(#excat)'); bigText('CONVERTER RUINED'); F.tone(70, 0.6, 0.3, 'sawtooth'); bubble('The catalytic converter overheated from all the extra fuel. You smell rotten eggs.'); shake(); }, 2600 * D);
        return later(function () { cb('<b>💥 The catalytic converter is ruined</b>, and you wasted a lot of gas. Extra fuel the engine can’t burn goes into the exhaust and burns inside the converter until it overheats. That’s an expensive repair.'); }, 3800 * D);
      }
      cb('<b>✗ Not the best call.</b>');
    }
    function nextBtn() {
      act.innerHTML = '<button class="btn primary" id="exnext">' + (st.c + 1 < st.order.length ? 'Next car ▶' : 'See my results') + '</button>';
      step(st.c + 1 < st.order.length ? 'Tap Next car, below.' : 'Tap See my results, below.'); nextOn([document.getElementById('exnext')]);
      document.getElementById('exnext').onclick = function () { st.c++; if (st.c >= st.order.length) return done(); startCase(); };
    }

    /* ---------- round ---------- */
    function startCase() {
      var c = cs();
      st.phase = 'inv'; st.clues = {}; st.order2 = []; st.caseMiss = 0; st.parts = []; st.acc = 0; st.dripT = 0; st.puddle = null;
      st.drip = !!c.drip;
      fb.innerHTML = ''; act.innerHTML = ''; evEl.innerHTML = '';
      storyEl.innerHTML = '<div class="card inner" style="margin:0 0 10px"><b>🚗 Car ' + (st.c + 1) + ':</b> ' + ui.esc(c.story) + ' ' + ui.sayBtn(c.story) + '</div>';
      build(c); toolButtons();
      setSmoke(c.smoke, 1); if (RM) staticDrips();
      startLoop();
      ready();
    }
    function done() {
      st.phase = 'done'; gen++; storyEl.innerHTML = ''; tools.innerHTML = ''; evEl.innerHTML = '';
      step('Read your results, or tap Do it again.');
      var pct = Math.round(st.clean / st.order.length * 100);
      ui.setBest('sim:exhaust', pct); if (!st.mistakes) ui.confetti();
      var NM = { oil: 'Blue-gray smoke → burning oil → fix soon', coolant: 'Thick white, sweet smoke → coolant / head gasket → stop driving', fuel: 'Black smoke → too much fuel → fix soon', cold: 'Thin white wisps on a cold morning → water vapor → normal', drip: 'Clear water drips → condensation → normal' };
      say('<b>💨 You diagnosed ' + st.order.length + ' cars.</b> ' + st.clean + ' with no mistakes. Mistakes: ' + st.mistakes + '.<ul>' + st.log.map(function (l) { return '<li>' + NM[l[0]] + (l[1] ? '' : ' ✓') + '</li>'; }).join('') + '</ul>' +
        '<div class="rightans"><b>Smoke cheat sheet:</b> Blue/gray = burning oil (worn rings or valve seals). Thick white + sweet smell = burning coolant (often a head gasket). Black = too much fuel (running rich). Thin white wisps on a cold morning that go away = normal water vapor.</div>', st.mistakes ? '' : 'good');
      act.innerHTML = '<button class="btn primary" id="exagain">Do it again</button>';
      nextOn([document.getElementById('exagain')]);
      document.getElementById('exagain').onclick = reset;
    }
    function reset() {
      ui.stopTalk();
      st = { c: 0, mistakes: 0, clean: 0, log: [], parts: [], clues: {}, order2: [], mult: 1 };
      st.order = shuffle(['oil', 'coolant', 'fuel', Math.random() < 0.5 ? 'cold' : 'drip']);
      startCase();
    }
    reset();
  };
})();
