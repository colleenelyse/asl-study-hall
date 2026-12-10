/* asl.cool/carcare: "Car won't start" troubleshooting simulator (2026-12-09).
   Five customer cars, random order and readings. Turn the key (drag or tap) and listen: nothing, rapid clicks, slow crank,
   normal crank with no start, or starts then dies. Then troubleshoot with real tools by dragging them: multimeter leads on
   the posts (red +, black −; turn the key with the leads on to see the cranking dip), magnifier, hand (wiggle), terminal
   brush (needs gloves + glasses), wrench; tap the headlight switch and the fuel gauge. Then pick the fix.
   Class rule: no crank (nothing, clicks, slow) = battery or its connections; cranks but won't start = fuel or spark.
   Mistakes: leads backwards (minus reading), wrench across both posts (sparks), brushing without gloves/glasses,
   wrong fix (jumping a good battery wastes time, etc.). All art drawn here except img/tools/tool-multimeter.png and tool-combo.png. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'nostart', unit: 'road', icon: '🔑', title: 'Car won’t start', sub: 'Turn the key, listen, test the battery, find the fix.' });

  function css() {
    if (document.getElementById('nostart-css')) return;
    var s = document.createElement('style'); s.id = 'nostart-css';
    s.textContent =
      '.nostart-tool{cursor:grab}.nostart-tool.drag{cursor:grabbing}.nostart-tool.sel{filter:drop-shadow(0 0 8px #ffcf33)}' +
      '.nostart-key{cursor:grab}.nostart-btn{cursor:pointer}' +
      '.nostart-rings{display:none}.nostart-aim .nostart-rings{display:inline}' +
      '.nostart-lbl{font:800 22px system-ui,sans-serif;fill:#c9d3e0;pointer-events:none}' +
      '.nostart-tlbl{font:800 20px system-ui,sans-serif;fill:#2b3142;pointer-events:none}' +
      '.nostart-lcd{font:800 30px ui-monospace,Menlo,monospace;fill:#14281a;pointer-events:none}' +
      '.nostart-big{font:900 44px system-ui,sans-serif;pointer-events:none}' +
      '.nostart-bub{font:700 22px system-ui,sans-serif;fill:#14161f;pointer-events:none}' +
      '.nostart-say{font:900 42px system-ui,sans-serif;fill:#ffe14d;stroke:#14161f;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.nostart-flick{animation:nostartflick .35s steps(2) infinite}@keyframes nostartflick{50%{opacity:.15}}' +
      '.nostart-clues{margin-top:10px;padding:10px 14px;border-radius:12px;background:var(--card2);border:2px solid var(--line);font-size:16px}' +
      '.nostart-clues ul{margin:4px 0 0;padding-left:20px}.nostart-clues li{margin:2px 0}' +
      '.nostart-fixes{display:flex;flex-direction:column;gap:8px;width:100%}' +
      '.nostart-fix{text-align:left;padding:11px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card2);font-weight:700;font-size:17px;color:var(--ink)}' +
      '.nostart-fix:hover{border-color:var(--purple)}' +
      '.nostart-ppe.on{background:#1f6f4a;border-color:#3ecf8e;color:#fff}' +
      '.nostart-tbl{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.nostart-tbl td,.nostart-tbl th{border:1px solid var(--line);padding:5px 8px;text-align:left;vertical-align:top}' +
      '.nostart-ring{display:none;fill:none;stroke:#ffcf33;stroke-width:6;pointer-events:none}.nostart-hot .nostart-ring{display:inline;animation:nostartring 1.2s ease-in-out infinite}@keyframes nostartring{50%{stroke-opacity:.25}}' +
      '.nostart-hot{animation:nostarthot 1.2s ease-in-out infinite}@keyframes nostarthot{0%,100%{filter:drop-shadow(0 0 3px #ffcf33)}50%{filter:drop-shadow(0 0 14px #ffcf33) drop-shadow(0 0 5px #ffcf33)}}' +
      '.nostart-hotb{box-shadow:0 0 0 3px #ffcf33;animation:nostarthotb 1.2s ease-in-out infinite}@keyframes nostarthotb{50%{box-shadow:0 0 0 7px rgba(255,207,51,.35)}}' +
      '.nostart-next{display:block;font-weight:800;color:#ffcf33;font-size:17px}' +
      '@media (prefers-reduced-motion:reduce){.nostart-flick{animation:none;opacity:.5}.nostart-hot,.nostart-hot .nostart-ring,.nostart-hotb{animation:none}.nostart-hot{filter:drop-shadow(0 0 6px #ffcf33)}}';
    document.head.appendChild(s);
  }

  CC.sims.nostart = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var NB = ' ';
    var POST = { pos: { x: 275, y: 450, name: 'the + (positive) post' }, neg: { x: 485, y: 450, name: 'the − (negative) post' } };
    var KEY = { x: 380, y: 135 }, GAUGE = { x: 135, y: 175 };
    var NCARS = 5;
    var NAMES = ['Maya', 'Jordan', 'Ms. Patel', 'Coach Reed', 'Luis', 'Grandpa Joe', 'Ava', 'Mr. Kim', 'Tasha', 'Diego'];
    var RIDES = ['hatchback', 'pickup', 'minivan', 'sedan', 'SUV', 'little compact car'];
    var SYM = {
      nothing: ['Nothing at all', 'You turn the key to START… nothing. No click, no crank.', 'You turn the key to start. Nothing. No click, no crank.'],
      click: ['Rapid clicking', 'Click-click-click-click! Fast clicking, but the engine does not turn.', 'Click click click click. Fast clicking, but the engine does not turn.'],
      slow: ['Slow crank', 'Rrr…… rrr…… rrr…… The engine turns over very slowly and does not start.', 'The engine turns over very slowly and does not start.'],
      crank: ['Cranks, no start', 'Rrr-rrr-rrr-rrr: it cranks at normal speed, but it never starts.', 'It cranks at normal speed, but it never starts.'],
      dies: ['Starts, then dies', 'Rrr-rrr-VROOM… then it sputters and dies.', 'It cranks, starts for a second, then sputters and dies.']
    };
    var CAUSE = { dead: 'Dead battery', weak: 'Weak battery', corrode: 'Corroded terminal', loose: 'Loose battery clamp', gas: 'Out of gas', mech: 'Fuel or spark problem' };
    var FIXNAME = { jump: 'Jump-start or charge the battery', conn: 'Clean or tighten the battery connections', gas: 'Get gas (add fuel)', tow: 'Get it to a mechanic: fuel or spark problem' };
    var FIXICON = { jump: '🔋', conn: '🔧', gas: '⛽', tow: '🚚' };
    var LIGHTS = {
      none: ['Headlights don’t come on at all.', 0],
      faint: ['Headlights barely glow.', 0.12],
      dim: ['Headlights are dim and yellowish: a weak battery.', 0.35],
      flicker: ['Headlights flicker on and off: a bad connection.', 0.8],
      bright: ['Headlights are bright: the battery has power.', 0.85]
    };

    function r2(a, b) { return Math.round(rnd(a, b) * 100) / 100; }
    function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function makeCar(kind, i, names) {
      var c = { kind: kind, who: names[i], ride: pickOne(RIDES), fuel: r2(0.3, 0.85), clues: [], clueKeys: {}, miss: 0, fixed: false, done: false, side: Math.random() < 0.5 ? 'pos' : 'neg' };
      if (kind === 'dead') { c.sym = Math.random() < 0.5 ? 'nothing' : 'click'; c.v = r2(11.3, 11.8); c.vc = r2(5.5, 7.5); c.lights = c.sym === 'nothing' ? 'none' : 'faint'; c.fix = 'jump'; c.dash = false; }
      if (kind === 'weak') { c.sym = 'slow'; c.v = r2(12.05, 12.2); c.vc = r2(8.2, 9.1); c.lights = 'dim'; c.fix = 'jump'; c.dash = true; }
      if (kind === 'corrode') { c.sym = 'click'; c.v = r2(12.45, 12.62); c.vc = Math.round((c.v - 0.15) * 100) / 100; c.lights = 'bright'; c.fix = 'clean'; c.dash = true; }
      if (kind === 'loose') { c.sym = 'nothing'; c.v = r2(12.6, 12.72); c.vc = Math.round((c.v - 0.05) * 100) / 100; c.lights = 'flicker'; c.fix = 'tighten'; c.dash = true; }
      if (kind === 'gas') { c.sym = 'crank'; c.v = r2(12.5, 12.7); c.vc = r2(10.2, 10.8); c.lights = 'bright'; c.fix = 'gas'; c.fuel = 0; c.dash = true; }
      if (kind === 'mech') { c.sym = Math.random() < 0.5 ? 'crank' : 'dies'; c.v = r2(12.55, 12.7); c.vc = r2(10.3, 10.9); c.lights = 'bright'; c.fix = 'tow'; c.dash = true; }
      c.v = Number(c.v.toFixed(2)); return c;
    }
    function noCrank(c) { return c.sym === 'nothing' || c.sym === 'click' || c.sym === 'slow'; }
    function voltWord(v) { return v >= 12.6 ? 'Full (about 100%)' : v >= 12.4 ? 'About 75%: OK' : v >= 12.2 ? 'About 50%: low' : v >= 12.0 ? 'About 25%: very low' : 'Dead (discharged)'; }
    function fuelWord(f) { return f <= 0.02 ? 'E (empty)' : f < 0.35 ? 'about 1/4 tank' : f < 0.62 ? 'about 1/2 tank' : 'about 3/4 tank'; }

    var st = { mistakes: 0, cars: [], idx: 0, short: 0 };
    box.innerHTML = '<div class="simbar"><div class="simstep" id="nsstep"></div><div class="simstats" id="nsstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="nssvg" viewBox="0 0 1200 840" aria-label="A dashboard with a key, fuel gauge and light switch, the front of the car, the battery under the hood, and a tray of tools"></svg></div>' +
      '<div id="nsclues" class="nostart-clues"></div><div id="nsfb" class="simfb"></div><div class="actions" id="nsact"></div>';
    var svg = document.getElementById('nssvg'), stepEl = document.getElementById('nsstep'), statsEl = document.getElementById('nsstats');
    var cluesEl = document.getElementById('nsclues'), fb = document.getElementById('nsfb'), act = document.getElementById('nsact');
    var L = {}, car = null;

    function say(html, text, kind, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, label || 'Read'); }
    function plain(h) { return h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
    function bad(title, why, right) {
      st.mistakes++; showStats();
      say('<b>✗ ' + title + '</b> ' + why + (right ? '<div class="rightans">' + right + '</div>' : ''), plain(title + ' ' + why + ' ' + (right || '')), 'bad');
    }
    function good(title, more) { say('<b>✓ ' + title + '</b> ' + (more || ''), plain(title + ' ' + (more || '')), 'good'); }
    function info(title, more) { say('<b>' + title + '</b> ' + (more || ''), plain(title + ' ' + (more || '')), ''); }
    function showStats() { statsEl.innerHTML = '<span>Car ' + Math.min(st.idx + 1, NCARS) + ' of ' + NCARS + '</span><span>Mistakes: ' + st.mistakes + '</span><span>⚡ Sparks: ' + st.short + '</span>'; }
    function showStep() {
      var msg;
      if (!car) msg = 'Done!';
      else if (car.phase === 'key') msg = car.who + '’s ' + car.ride + ' won’t start. Turn the key to START: drag it to the right, or tap it.';
      else if (car.phase === 'check') msg = 'Find out why. Drag the tools onto the battery, try the lights and the fuel gauge. Then pick a fix.';
      else if (car.phase === 'retry') msg = 'Fixed? Turn the key again.';
      else msg = 'This car is done.';
      var nx = nextUp();
      stepEl.innerHTML = '<div><b>' + ui.esc(msg) + '</b>' + (nx.text ? '<span class="nostart-next">👉 Next: ' + ui.esc(nx.text) + '</span>' : '') + '</div> ' + ui.sayBtn(msg + (nx.text ? ' Next: ' + nx.text : ''));
      showStats(); applyHot(nx.hot);
    }
    function has(k) { return car && car.clueKeys[k] !== undefined; }
    /* what to touch next (teacher rule: always obvious); glows never point at the one right fix button */
    function nextUp() {
      if (!car) return { text: '', hot: [] };
      if (car.phase === 'key') return { text: 'turn the key to START.', hot: ['key'] };
      if (car.phase === 'retry') return { text: 'turn the key again.', hot: ['key'] };
      if (car.phase === 'done') return { text: st.idx + 1 < NCARS ? 'tap “Next car.”' : 'tap “See my results.”', hot: ['next'] };
      var leads = [], r = st.tools && st.tools.red, b = st.tools && st.tools.black;
      if (r && r.at !== 'pos') leads.push('red'); if (b && b.at !== 'neg') leads.push('black');
      var crust = car.kind === 'corrode' && has('look' + car.side), loose = car.kind === 'loose' && has('wig' + car.side);
      if (crust) return st.ppe ? { text: 'drag the terminal brush onto the crusty post.', hot: ['brush'] } : { text: 'put on gloves + safety glasses, then use the brush.', hot: ['ppe'] };
      if (loose) return { text: 'drag the wrench onto the loose clamp.', hot: ['wrench'] };
      if (noCrank(car)) {
        if (!has('volts')) return { text: 'drag the red meter lead to + and the black lead to −.', hot: leads.length ? leads : ['red', 'black'] };
        if (car.kind === 'corrode' || car.kind === 'loose') return { text: 'the battery is charged. Look at both posts and wiggle both clamps.', hot: ['look', 'hand'] };
        return { text: 'pick the fix below (or try the headlights).', hot: ['fixes'] };
      }
      if (!has('fuel')) return { text: 'tap the fuel gauge (the meter and lights can help too).', hot: ['gauge'] };
      return { text: 'pick the fix below.', hot: ['fixes'] };
    }
    function applyHot(hot) {
      [].forEach.call(svg.querySelectorAll('.nostart-hot'), function (e) { e.classList.remove('nostart-hot'); });
      [].forEach.call(act.querySelectorAll('.nostart-hotb'), function (e) { e.classList.remove('nostart-hotb'); });
      (hot || []).forEach(function (h) {
        if (h === 'key' && L.key) L.key.classList.add('nostart-hot');
        else if (h === 'gauge' && L.gauge) L.gauge.classList.add('nostart-hot');
        else if (st.tools && st.tools[h]) st.tools[h].g.classList.add('nostart-hot');
        else if (h === 'fixes') [].forEach.call(act.querySelectorAll('.nostart-fix'), function (e) { e.classList.add('nostart-hotb'); });
        else { var e = document.getElementById(h === 'ppe' ? 'nsppe' : h === 'next' ? 'nsnext' : ''); if (e) e.classList.add('nostart-hotb'); }
      });
    }
    function clue(k, text) {
      if (car.clueKeys[k] === undefined) { car.clueKeys[k] = car.clues.length; car.clues.push(text); } else car.clues[car.clueKeys[k]] = text;
      drawClues(); showStep();
    }
    function drawClues() {
      cluesEl.innerHTML = '<b>🗒️ Clues for ' + ui.esc(car.who) + '’s ' + ui.esc(car.ride) + '</b>' +
        (car.clues.length ? '<ul>' + car.clues.map(function (c) { return '<li>' + ui.esc(c) + '</li>'; }).join('') + '</ul>' : '<div style="color:var(--mute)">None yet.</div>');
    }

    /* ================= drawing ================= */
    function drawScene() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="nsglow"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffe9a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="nsbat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3d45"/><stop offset="1" stop-color="#202127"/></linearGradient>' +
        '<clipPath id="nsmclip"><rect x="790" y="300" width="128" height="250"/></clipPath>';
      /* dashboard */
      mk('rect', { x: 0, y: 0, width: 1200, height: 255, fill: '#1b1d26' }, svg);
      mk('rect', { x: 18, y: 18, width: 660, height: 222, rx: 26, fill: '#11131a', stroke: '#2f3444', 'stroke-width': 3 }, svg);
      drawGauge(); drawKey(); drawLightSwitch(); drawFront();
      /* engine bay */
      L.bay = mk('g', {}, svg);
      mk('rect', { x: 0, y: 255, width: 770, height: 585, fill: '#30343c' }, L.bay);
      mk('rect', { x: 600, y: 300, width: 150, height: 220, rx: 18, fill: '#454a54' }, L.bay);
      mk('rect', { x: 620, y: 540, width: 120, height: 170, rx: 14, fill: '#3c4049' }, L.bay);
      for (var i = 0; i < 4; i++) mk('circle', { cx: 640 + (i % 2) * 70, cy: 345 + Math.floor(i / 2) * 90, r: 22, fill: '#5a606c', stroke: '#2a2d33', 'stroke-width': 5 }, L.bay);
      var t0 = mk('text', { x: 675, y: 790, 'text-anchor': 'middle', class: 'nostart-lbl' }, L.bay); t0.textContent = 'ENGINE';
      drawBattery();
      /* tray */
      mk('rect', { x: 770, y: 255, width: 430, height: 585, fill: '#e9edf4' }, svg);
      var tt = mk('text', { x: 985, y: 292, 'text-anchor': 'middle', class: 'nostart-tlbl' }, svg); tt.textContent = 'TOOLS (drag them)';
      mk('image', { href: 'img/tools/tool-multimeter.png', x: 790, y: 300, width: 200, height: 247, 'clip-path': 'url(#nsmclip)' }, svg);
      mk('rect', { x: 811, y: 329, width: 86, height: 43, fill: '#b9c9a8' }, svg);
      L.lcd = mk('text', { x: 854, y: 362, 'text-anchor': 'middle', class: 'nostart-lcd' }, svg);
      L.lcd.style.fontSize = '24px';
      var ml = mk('text', { x: 868, y: 575, 'text-anchor': 'middle', class: 'nostart-tlbl' }, svg); ml.textContent = 'Multimeter';
      L.meterHit = mk('rect', { x: 790, y: 300, width: 128, height: 250, fill: 'rgba(0,0,0,0)', class: 'nostart-tool', role: 'button', 'aria-label': 'Multimeter: drag out the red lead' }, svg);
      L.wires = mk('g', {}, svg);
      L.rings = mk('g', { class: 'nostart-rings' }, svg);
      Object.keys(POST).forEach(function (k) {
        var r = mk('circle', { cx: POST[k].x, cy: POST[k].y, r: 58, class: 'tring', role: 'button', tabindex: 0, 'aria-label': POST[k].name }, L.rings);
        var hit = function () { if (!st.sel) return; var t = st.sel; unsel(); t.place(POST[k].x, POST[k].y); dropTool(t, POST[k].x, POST[k].y); };
        r.addEventListener('click', hit); r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
        POST[k].ring = r;
      });
      L.tools = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
      makeTools();
      updateLcd();
    }
    function polar(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    function drawGauge() {
      var g = mk('g', { class: 'nostart-btn', role: 'button', tabindex: 0, 'aria-label': 'Fuel gauge: tap to read it' }, svg); L.gauge = g;
      mk('circle', { cx: GAUGE.x, cy: GAUGE.y - 20, r: 104, class: 'nostart-ring' }, g);
      mk('circle', { cx: GAUGE.x, cy: GAUGE.y - 20, r: 108, fill: 'rgba(0,0,0,0)' }, g);
      var a0 = polar(GAUGE.x, GAUGE.y, 92, 180), a1 = polar(GAUGE.x, GAUGE.y, 92, 360);
      mk('path', { d: 'M ' + a0[0] + ',' + a0[1] + ' A 92 92 0 0 1 ' + a1[0] + ',' + a1[1], fill: 'none', stroke: '#3a4152', 'stroke-width': 14 }, g);
      [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { var p = polar(GAUGE.x, GAUGE.y, 80, 180 + 180 * f), q = polar(GAUGE.x, GAUGE.y, 98, 180 + 180 * f); mk('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: f === 0 ? '#ff5a4a' : '#c9d3e0', 'stroke-width': 5 }, g); });
      var e = mk('text', { x: GAUGE.x - 70, y: GAUGE.y + 30, 'text-anchor': 'middle', class: 'nostart-lbl' }, g); e.textContent = 'E';
      var f2 = mk('text', { x: GAUGE.x + 70, y: GAUGE.y + 30, 'text-anchor': 'middle', class: 'nostart-lbl' }, g); f2.textContent = 'F';
      var lb = mk('text', { x: GAUGE.x, y: GAUGE.y + 52, 'text-anchor': 'middle', class: 'nostart-lbl' }, g); lb.textContent = 'FUEL';
      L.lowfuel = mk('text', { x: GAUGE.x, y: GAUGE.y - 30, 'text-anchor': 'middle', 'font-size': 34, opacity: 0 }, g); L.lowfuel.textContent = '⛽';
      L.needle = mk('line', { x1: GAUGE.x, y1: GAUGE.y, x2: GAUGE.x - 75, y2: GAUGE.y, stroke: '#ff8a3c', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: GAUGE.x, cy: GAUGE.y, r: 12, fill: '#c9d3e0' }, g);
      setNeedle(-0.04);
      var go = function () { readFuel(); };
      g.addEventListener('click', go); g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    }
    function setNeedle(f) { var p = polar(GAUGE.x, GAUGE.y, 75, 180 + 180 * f); L.needle.setAttribute('x2', p[0]); L.needle.setAttribute('y2', p[1]); L.fuelShown = f; }
    function sweepNeedle(to, ms) {
      var from = L.fuelShown, t0 = performance.now();
      if (RM) return setNeedle(to);
      (function step(now) { var k = Math.min(1, (now - t0) / ms); setNeedle(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    function drawKey() {
      mk('circle', { cx: KEY.x, cy: KEY.y, r: 66, fill: '#2a2f3d', stroke: '#596179', 'stroke-width': 4 }, svg);
      [0, 30, 60, 90].forEach(function (a) { var p = polar(KEY.x, KEY.y, 66, -90 + a), q = polar(KEY.x, KEY.y, 78, -90 + a); mk('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: '#c9d3e0', 'stroke-width': 4 }, svg); });
      [['OFF', -112, 100], ['ACC', -56, 100], ['ON', -22, 104], ['START', 5, 114]].forEach(function (p) {
        var q = polar(KEY.x, KEY.y, p[2], p[1]), t = mk('text', { x: q[0], y: q[1] + 8, 'text-anchor': 'middle', class: 'nostart-lbl' }, svg);
        t.textContent = p[0]; if (p[0] === 'START') t.style.fill = '#ffcf33';
      });
      L.key = mk('g', { class: 'nostart-key', role: 'button', tabindex: 0, 'aria-label': 'Car key: turn it to START' }, svg);
      mk('circle', { cx: KEY.x, cy: KEY.y, r: 80, fill: 'rgba(0,0,0,0)' }, L.key);
      mk('circle', { cx: KEY.x, cy: KEY.y, r: 74, class: 'nostart-ring' }, L.key);
      L.keyBow = mk('g', {}, L.key);
      mk('rect', { x: KEY.x - 26, y: KEY.y - 62, width: 52, height: 124, rx: 22, fill: '#8f98a8', stroke: '#2b2f3a', 'stroke-width': 4 }, L.keyBow);
      mk('rect', { x: KEY.x - 6, y: KEY.y - 40, width: 12, height: 80, rx: 6, fill: '#c4cad6' }, L.keyBow);
      mk('circle', { cx: KEY.x, cy: KEY.y - 46, r: 7, fill: '#2b2f3a' }, L.keyBow);
      setKey(0);
      var drag = null;
      function ang(ev) { var p = toSvg(ev), a = Math.atan2(p.y - KEY.y, p.x - KEY.x) * 180 / Math.PI + 90; if (a > 180) a -= 360; return a; }
      L.key.addEventListener('pointerdown', function (ev) {
        if (st.busy || !car || car.phase === 'done') return; ev.preventDefault(); F.audio();
        L.key.setPointerCapture(ev.pointerId); drag = { a0: ang(ev), moved: false };
      });
      L.key.addEventListener('pointermove', function (ev) {
        if (!drag) return; var a = ang(ev) - drag.a0; if (Math.abs(a) > 6) drag.moved = true;
        a = Math.max(0, Math.min(90, a)); setKey(a);
        if (a >= 84) { drag = null; turnKey(); }
      });
      function up() { if (!drag) return; var d = drag; drag = null; if (!d.moved) autoTurn(); else if (L.keyA < 84) springKey(0); }
      L.key.addEventListener('pointerup', up); L.key.addEventListener('pointercancel', up);
      L.key.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy && car && car.phase !== 'done') { e.preventDefault(); autoTurn(); } });
    }
    function setKey(a) { L.keyA = a; L.keyBow.setAttribute('transform', 'rotate(' + a + ' ' + KEY.x + ' ' + KEY.y + ')'); }
    function springKey(to, ms, cb) {
      var from = L.keyA, t0 = performance.now(); ms = ms || 300;
      (function step(now) { var k = Math.min(1, (now - t0) / ms); setKey(from + (to - from) * k); if (k < 1) requestAnimationFrame(step); else if (cb) cb(); })(t0);
    }
    function autoTurn() { st.busy = true; springKey(90, 450, function () { st.busy = false; turnKey(); }); }
    function drawLightSwitch() {
      var g = mk('g', { class: 'nostart-btn', role: 'button', tabindex: 0, 'aria-label': 'Headlight switch' }, svg);
      mk('rect', { x: 548, y: 90, width: 120, height: 96, rx: 18, fill: '#2a2f3d', stroke: '#596179', 'stroke-width': 4 }, g);
      L.lsw = mk('text', { x: 608, y: 132, 'text-anchor': 'middle', class: 'nostart-lbl' }, g); L.lsw.textContent = 'OFF';
      var t = mk('text', { x: 608, y: 168, 'text-anchor': 'middle', class: 'nostart-lbl' }, g); t.textContent = 'LIGHTS';
      var go = function () { toggleLights(); };
      g.addEventListener('click', go); g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
    }
    function drawFront() {
      L.front = mk('g', {}, svg);
      var g = L.front;
      mk('path', { d: 'M 790,110 L 830,50 L 1090,50 L 1130,110 Z', fill: '#4d6fa8', stroke: '#26324a', 'stroke-width': 4 }, g);
      mk('path', { d: 'M 815,104 L 842,62 L 1078,62 L 1105,104 Z', fill: '#9fc3e6' }, g);
      mk('rect', { x: 740, y: 106, width: 440, height: 110, rx: 34, fill: '#5b7fba', stroke: '#26324a', 'stroke-width': 4 }, g);
      mk('rect', { x: 880, y: 150, width: 160, height: 46, rx: 12, fill: '#2b3242' }, g);
      for (var i = 0; i < 4; i++) mk('line', { x1: 892, y1: 160 + i * 9, x2: 1028, y2: 160 + i * 9, stroke: '#4a5366', 'stroke-width': 3 }, g);
      mk('rect', { x: 760, y: 216, width: 50, height: 26, rx: 6, fill: '#1c1f27' }, g); mk('rect', { x: 1110, y: 216, width: 50, height: 26, rx: 6, fill: '#1c1f27' }, g);
      L.beams = [];
      [805, 1115].forEach(function (x) {
        mk('ellipse', { cx: x, cy: 158, rx: 44, ry: 26, fill: '#d9dee6', stroke: '#26324a', 'stroke-width': 4 }, g);
        L.beams.push(mk('circle', { cx: x, cy: 158, r: 80, fill: 'url(#nsglow)', opacity: 0 }, g));
      });
      var t = mk('text', { x: 960, y: 40, 'text-anchor': 'middle', class: 'nostart-lbl' }, svg); t.textContent = 'FRONT OF THE CAR';
    }
    function drawBattery() {
      var b = mk('g', {}, L.bay); L.bat = b;
      mk('rect', { x: 195, y: 480, width: 370, height: 250, rx: 16, fill: 'url(#nsbat)', stroke: '#111', 'stroke-width': 4 }, b);
      mk('rect', { x: 185, y: 462, width: 390, height: 34, rx: 10, fill: '#45474f', stroke: '#111', 'stroke-width': 4 }, b);
      var t = mk('text', { x: 380, y: 640, 'text-anchor': 'middle', class: 'nostart-lbl' }, b); t.textContent = '12' + NB + 'V BATTERY';
      var p = mk('text', { x: 275, y: 560, 'text-anchor': 'middle', class: 'nostart-big', fill: '#ff5a4a' }, b); p.textContent = '+';
      var n = mk('text', { x: 485, y: 560, 'text-anchor': 'middle', class: 'nostart-big', fill: '#c9d3e0' }, b); n.textContent = '−';
      /* cables */
      mk('path', { d: 'M 255,440 C 180,420 120,380 40,330', fill: 'none', stroke: '#b80f18', 'stroke-width': 22, 'stroke-linecap': 'round' }, b);
      mk('path', { d: 'M 505,440 C 600,430 640,560 700,610', fill: 'none', stroke: '#151515', 'stroke-width': 22, 'stroke-linecap': 'round' }, b);
      L.clamp = {}; L.crust = {};
      ['pos', 'neg'].forEach(function (k) {
        var P = POST[k];
        mk('rect', { x: P.x - 20, y: P.y - 4, width: 40, height: 18, fill: '#9a9da6' }, b);
        mk('ellipse', { cx: P.x, cy: P.y - 4, rx: 20, ry: 7, fill: '#c3c6cd' }, b);
        var g = mk('g', {}, b); L.clamp[k] = g;
        mk('rect', { x: P.x - 36, y: P.y - 2, width: 72, height: 26, rx: 8, fill: k === 'pos' ? '#c9a64a' : '#a8acb4', stroke: '#3a3320', 'stroke-width': 3 }, g);
        mk('circle', { cx: P.x + 26, cy: P.y + 11, r: 8, fill: '#6b6f78', stroke: '#222', 'stroke-width': 2 }, g);
        if (k === 'pos') mk('path', { d: 'M ' + (P.x - 40) + ',' + (P.y - 4) + ' q 40,-36 80,0 v 10 h -80 Z', fill: '#d0242c', opacity: 0.85 }, g);
        var cr = mk('g', { opacity: 0 }, b); L.crust[k] = cr;
        for (var i = 0; i < 16; i++) mk('circle', { cx: P.x + rnd(-40, 40), cy: P.y + rnd(-14, 26), r: rnd(6, 14), fill: i % 3 === 0 ? '#7fc9b5' : i % 3 === 1 ? '#e9efe6' : '#b8e0d2', stroke: '#9fb5ad', 'stroke-width': 1 }, cr);
      });
      if (car.kind === 'corrode') L.crust[car.side].setAttribute('opacity', 1);
      if (car.kind === 'loose') setLoose(true);
    }
    function setLoose(on) { var P = POST[car.side]; L.clamp[car.side].setAttribute('transform', on ? 'rotate(' + (car.side === 'pos' ? -14 : 14) + ' ' + P.x + ' ' + P.y + ') translate(0,-10)' : ''); }

    /* ================= tools ================= */
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function makeTool(id, home, label, draw) {
      var t = { id: id, home: home, x: home[0], y: home[1], at: null };
      t.g = mk('g', { class: 'nostart-tool', role: 'button', tabindex: 0, 'aria-label': label }, L.tools);
      draw(t.g);
      t.place = function (x, y) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); if (t.wire) wire(t); };
      t.goHome = function (anim) {
        t.at = null; var from = [t.x, t.y], to = t.home, t0 = performance.now();
        if (!anim || RM) return t.place(to[0], to[1]);
        (function step(now) { var k = Math.min(1, (now - t0) / 350), e = 1 - Math.pow(1 - k, 3); t.place(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(step); })(t0);
      };
      if (label && id !== 'red' && id !== 'black') { var lb = mk('text', { x: home[0], y: home[1] + (id === 'wrench' ? 52 : 70), 'text-anchor': 'middle', class: 'nostart-tlbl' }, L.wires); lb.textContent = label.split(':')[0]; }
      var grab = null;
      t.startDrag = function (ev, snap) {
        if (st.busy || !car || car.phase === 'done') return; ev.preventDefault(); F.audio();
        L.tools.appendChild(t.g); t.g.setPointerCapture(ev.pointerId);
        var p = toSvg(ev), sx = t.x, sy = t.y;
        if (snap) { t.at = null; t.place(p.x, p.y + 40); updateLcd(); }
        grab = { dx: p.x - t.x, dy: p.y - t.y, sx: sx, sy: sy, snap: snap, px: p.x, py: p.y };
        t.g.classList.add('drag'); svg.classList.add('nostart-aim');
      };
      t.g.addEventListener('pointerdown', function (ev) { t.startDrag(ev, false); });
      t.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); t.place(p.x - grab.dx, p.y - grab.dy);
        var n = nearPost(t.x, t.y); Object.keys(POST).forEach(function (k) { POST[k].ring.classList.toggle('near', k === n); });
      });
      function up() {
        if (!grab) return; var g = grab; grab = null; t.g.classList.remove('drag'); svg.classList.remove('nostart-aim');
        Object.keys(POST).forEach(function (k) { POST[k].ring.classList.remove('near'); });
        var p2 = t.x + g.dx, q2 = t.y + g.dy;
        if (g.snap && Math.hypot(p2 - g.px, q2 - g.py) < 10) { t.goHome(true); updateLcd(); return info('Drag the ' + t.id + ' clip to the ' + (t.id === 'red' ? '+' : '−') + ' post.', 'Press on the meter (or a lead) and slide it over to the battery.'); }
        if (!g.snap && Math.hypot(t.x - g.sx, t.y - g.sy) < 10) { t.place(g.sx, g.sy); return pick(t); }
        dropTool(t, t.x, t.y);
      }
      t.g.addEventListener('pointerup', up); t.g.addEventListener('pointercancel', up);
      t.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(t); } });
      t.place(home[0], home[1]);
      return t;
    }
    function pick(t) {
      if (st.sel === t) return unsel();
      unsel(); st.sel = t; t.g.classList.add('sel'); svg.classList.add('nostart-aim');
      fb.innerHTML = '<div class="msg">Tool picked up. Now tap the battery post where it goes.</div>';
    }
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('nostart-aim'); }
    function nearPost(x, y) { var best = null, bd = 75; Object.keys(POST).forEach(function (k) { var d = Math.hypot(POST[k].x - x, POST[k].y - y); if (d < bd) { bd = d; best = k; } }); return best; }
    function probeDraw(color) {
      return function (g) {
        mk('rect', { x: -32, y: -150, width: 64, height: 170, fill: 'rgba(0,0,0,0)' }, g);
        mk('line', { x1: 0, y1: 0, x2: 0, y2: -28, stroke: '#c8ccd4', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        mk('path', { d: 'M -9,-28 L 9,-28 L 12,-60 L 7,-70 L 10,-130 L -10,-130 L -7,-70 L -12,-60 Z', fill: color === 'red' ? '#d0242c' : '#1a1a1a', stroke: '#000', 'stroke-width': 2 }, g);
      };
    }
    function wire(t) {
      var j = t.id === 'red' ? [882, 500] : [852, 500], top = [t.x, t.y - 130];
      var d = 'M ' + j[0] + ',' + j[1] + ' C ' + j[0] + ',' + (j[1] + 170) + ' ' + top[0] + ',' + (top[1] - 140) + ' ' + top[0] + ',' + top[1];
      t.wire.setAttribute('d', d); if (t.wireHit) t.wireHit.setAttribute('d', d);
    }
    function makeTools() {
      st.tools = {};
      ['black', 'red'].forEach(function (c) {
        var w = mk('path', { fill: 'none', stroke: c === 'red' ? '#c0141d' : '#111', 'stroke-width': 7, 'stroke-linecap': 'round' }, L.wires);
        var hw = mk('path', { fill: 'none', stroke: 'rgba(0,0,0,0)', 'stroke-width': 44, 'pointer-events': 'stroke', class: 'nostart-tool' }, L.wires);
        var t = makeTool(c, c === 'red' ? [960, 470] : [1020, 470], c === 'red' ? 'Red meter lead' : 'Black meter lead', probeDraw(c));
        t.wire = w; t.wireHit = hw; wire(t); st.tools[c] = t;
        hw.addEventListener('pointerdown', function (ev) { t.startDrag(ev, true); });
      });
      L.meterHit.addEventListener('pointerdown', function (ev) {
        var r = st.tools.red, k = st.tools.black;
        (r.at !== 'pos' ? r : k.at !== 'neg' ? k : r).startDrag(ev, true);
      });
      var ll = mk('text', { x: 990, y: 520, 'text-anchor': 'middle', class: 'nostart-tlbl' }, L.wires); ll.textContent = 'Meter leads';
      st.tools.look = makeTool('look', [850, 650], 'Look closely: magnifier', function (g) {
        mk('circle', { cx: 0, cy: 0, r: 44, fill: 'rgba(0,0,0,0)' }, g);
        mk('line', { x1: 24, y1: 24, x2: 52, y2: 52, stroke: '#5b3b1f', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
        mk('circle', { cx: 0, cy: 0, r: 32, fill: 'rgba(170,215,255,.35)', stroke: '#30343c', 'stroke-width': 8 }, g);
      });
      st.tools.hand = makeTool('hand', [960, 650], 'Wiggle: your hand', function (g) {
        mk('circle', { cx: 0, cy: 0, r: 44, fill: 'rgba(0,0,0,0)' }, g);
        var t = mk('text', { x: 0, y: 24, 'text-anchor': 'middle', 'font-size': 64 }, g); t.textContent = '✋';
      });
      st.tools.brush = makeTool('brush', [1080, 650], 'Terminal brush', function (g) {
        mk('rect', { x: -30, y: -48, width: 60, height: 100, fill: 'rgba(0,0,0,0)' }, g);
        mk('rect', { x: -9, y: -50, width: 18, height: 62, rx: 8, fill: '#c0141d' }, g);
        mk('rect', { x: -16, y: 10, width: 32, height: 16, rx: 3, fill: '#8a8f99' }, g);
        for (var i = 0; i < 7; i++) mk('line', { x1: -13 + i * 4.3, y1: 26, x2: -13 + i * 4.3, y2: 44, stroke: '#b9a27a', 'stroke-width': 3 }, g);
      });
      st.tools.wrench = makeTool('wrench', [985, 770], 'Wrench', function (g) {
        mk('rect', { x: -130, y: -30, width: 260, height: 60, fill: 'rgba(0,0,0,0)' }, g);
        mk('image', { href: 'img/tools/tool-combo.png', x: -120, y: -27, width: 240, height: 54 }, g);
      });
    }

    /* ================= meter ================= */
    function meterVal(cranking) {
      var r = st.tools.red.at, k = st.tools.black.at;
      if (!r || !k) return null;
      if (r === k) return 0;
      var v = cranking ? car.vc : car.v;
      return r === 'pos' ? v : -v;
    }
    function updateLcd(cranking) { var v = meterVal(cranking); L.lcd.textContent = v === null ? '- - -' : (v < 0 ? '-' : '') + Math.abs(v).toFixed(2); }
    function probeDropped(t, post) {
      if (!post) { t.goHome(true); updateLcd(); return; }
      var other = st.tools[t.id === 'red' ? 'black' : 'red'];
      t.at = post; t.place(POST[post].x, POST[post].y); sfx.clip(); updateLcd();
      if (!other.at) return info('Lead on ' + POST[post].name + '.', 'Now put the other lead on the other post.');
      var v = meterVal();
      if (v === 0) return info('Both leads are on the same post.', 'The meter reads 0. One lead goes on each post: red on +, black on −.');
      if (v < 0) {
        if (!car.backwards) { car.backwards = true; return bad('The meter reads ' + v.toFixed(2) + '.', 'That minus sign means the leads are backwards. A meter won’t be hurt by this, but your reading is upside down.', 'Red lead on the + post, black lead on the − post.'); }
        return info('Still backwards (minus reading).', 'Swap them: red on +, black on −.');
      }
      clue('volts', 'Battery: ' + v.toFixed(2) + ' V = ' + voltWord(v) + '.');
      good('The meter reads ' + v.toFixed(2) + ' volts: ' + voltWord(v) + '.',
        '<div class="rightans">12.6 V or more = full. About 12.4 = OK. 12.2 or less = low. Under about 12 = dead.<br>Tip: leave the leads on and turn the key. A healthy battery stays above about 9.6 V while cranking.</div>');
    }

    /* ================= other tools ================= */
    function dropTool(t, x, y) {
      unsel();
      if (car.phase === 'key') { t.goHome(true); return info('First turn the key.', 'See and hear what the car does before you test anything. That symptom is your first clue.'); }
      if (t.id === 'wrench' && Math.abs(x - 380) <= 60 && Math.abs(y - 455) <= 70) return shortOut(t);
      var post = nearPost(x, y);
      if (t.id === 'red' || t.id === 'black') return probeDropped(t, post);
      if (!post) return t.goHome(true);
      var P = POST[post], crusty = car.kind === 'corrode' && car.side === post && !car.fixed, loose = car.kind === 'loose' && car.side === post && !car.fixed;
      t.place(P.x, P.y);
      if (t.id === 'look') {
        bubble(P, crusty ? 'Crusty white and blue-green stuff!' : loose ? 'The clamp sits crooked.' : 'Clean and shiny.');
        clue('look' + post, (post === 'pos' ? '+ post: ' : '− post: ') + (crusty ? 'white/green corrosion.' : loose ? 'clamp sits crooked.' : 'clean.'));
        if (crusty) good('Corrosion!', 'That crusty white and blue-green buildup is corrosion. It blocks power between the post and the clamp, even when the battery is charged.');
        else info(loose ? 'The clamp looks crooked on the post.' : 'This post looks clean.', loose ? 'Try wiggling it.' : 'No corrosion here.');
        return setTimeout(function () { t.goHome(true); }, 900);
      }
      if (t.id === 'hand') {
        wiggle(post, loose);
        clue('wig' + post, (post === 'pos' ? '+ clamp: ' : '− clamp: ') + (loose ? 'LOOSE, it turns by hand.' : 'tight.'));
        if (loose) good('It moves!', 'The clamp twists on the post by hand. A loose clamp can’t pass the big current the starter needs.');
        else info('Tight.', 'This clamp doesn’t move when you wiggle it.');
        return setTimeout(function () { t.goHome(true); }, 900);
      }
      if (t.id === 'brush') {
        if (!crusty) { t.goHome(true); return info('Nothing to clean here.', car.kind === 'corrode' && car.fixed ? 'You already cleaned it.' : 'This post is clean. Look first, then clean only if you see corrosion.'); }
        if (!st.ppe) { t.goHome(true); return bad('Gloves and safety glasses first!', 'Battery corrosion is dried battery acid. It burns skin and eyes, and brushing flicks it around.', 'Tap “Gloves + safety glasses,” then drag the brush onto the crusty post.'); }
        st.busy = true;
        var a = RM ? null : t.g.animate([{ transform: 'translate(' + P.x + 'px,' + P.y + 'px)' }, { transform: 'translate(' + (P.x - 18) + 'px,' + P.y + 'px)' }, { transform: 'translate(' + (P.x + 18) + 'px,' + P.y + 'px)' }, { transform: 'translate(' + P.x + 'px,' + P.y + 'px)' }], { duration: 300, iterations: 4 });
        L.crust[post].animate([{ opacity: 1 }, { opacity: 0 }], { duration: RM ? 10 : 1200, fill: 'forwards' });
        return setTimeout(function () {
          L.crust[post].setAttribute('opacity', 0); st.busy = false; t.goHome(true); fixedNow('Clean!');
          clue('fix', 'Fix: cleaned the corroded terminal.');
          good('Clean and shiny.', 'Baking soda and water fizz as they neutralize the acid. You scrubbed the post and clamp with the terminal brush, rinsed, dried, and tightened the clamp. <div class="rightans">On a real car: take the − cable off first and put it back on last. Now turn the key again.</div>');
        }, 1250);
      }
      if (t.id === 'wrench') {
        if (!loose) { t.goHome(true); return info('Already tight.', 'This clamp doesn’t move. Checking it was a fine idea, but it isn’t the problem.'); }
        st.busy = true;
        if (!RM) t.g.animate([{ transform: 'translate(' + P.x + 'px,' + P.y + 'px) rotate(0deg)' }, { transform: 'translate(' + P.x + 'px,' + P.y + 'px) rotate(-35deg)' }, { transform: 'translate(' + P.x + 'px,' + P.y + 'px) rotate(0deg)' }], { duration: 400, iterations: 2 });
        sfx.clip();
        return setTimeout(function () {
          setLoose(false); st.busy = false; t.goHome(true); fixedNow();
          clue('fix', 'Fix: tightened the loose clamp.');
          good('Tight!', 'The clamp sits flat and can’t twist by hand anymore. Snug is enough: cranking way down can crack the post. <div class="rightans">Now turn the key again.</div>');
        }, 850);
      }
    }
    function shortOut(t) {
      st.busy = true; st.short++; t.place(380, 455);
      F.explode(svg, L.fx, 380, 455, false); F.sparks(L.fx, 380, 455, 18);
      setTimeout(function () {
        L.fx.innerHTML = ''; t.goHome(false);
        st.mistakes++; showStats();
        say('<b>⚡ ZAP! The wrench touched + and − at the same time.</b> That’s a dead short: huge sparks, a red-hot wrench that can burn you or weld itself on, and a battery that can explode. <div class="rightans">Only work on one clamp at a time, and never let a metal tool touch both posts. (On a real car, take the − cable off first.)</div>',
          'Zap! The wrench touched positive and negative at the same time. That is a dead short: huge sparks, a red hot wrench, and a battery that can explode. Only work on one clamp at a time, and never let a metal tool touch both posts.', 'bad', 'Read why');
        act.innerHTML = '<button class="btn primary" id="nsagain">Try again</button>';
        document.getElementById('nsagain').onclick = function () { st.busy = false; fb.innerHTML = ''; showActions(); };
      }, 1000);
    }
    function bubble(P, text) {
      var g = mk('g', {}, L.fx), w = Math.max(200, text.length * 11.5 + 30), x = Math.max(10, Math.min(760 - w, P.x - w / 2));
      mk('rect', { x: x, y: P.y - 150, width: w, height: 56, rx: 16, fill: '#fff', stroke: '#30343c', 'stroke-width': 3 }, g);
      var tx = mk('text', { x: x + w / 2, y: P.y - 114, 'text-anchor': 'middle', class: 'nostart-bub' }, g); tx.textContent = text;
      setTimeout(function () { g.remove(); }, 2600);
    }
    function wiggle(post, loose) {
      var P = POST[post], g = L.clamp[post];
      if (RM) return;
      var b0 = loose ? (post === 'pos' ? -14 : 14) : 0, lift = loose ? ' translate(0px,-10px)' : '', d = loose ? 16 : 1.5;
      g.style.transformOrigin = P.x + 'px ' + P.y + 'px';
      g.animate([0, d, -d, 0].map(function (a) { return { transform: 'rotate(' + (b0 + a) + 'deg)' + lift }; }), { duration: 260, iterations: 3 });
    }
    function toggleLights() {
      if (!car || car.phase === 'done' || st.busy) return;
      if (car.phase === 'key') return info('First turn the key.', 'See and hear what the car does before you test anything.');
      L.lightsOn = !L.lightsOn; sfx.click();
      L.lsw.textContent = L.lightsOn ? 'ON' : 'OFF';
      var s = car.fixed ? 'bright' : car.lights, op = LIGHTS[s][1];
      L.beams.forEach(function (b) { b.setAttribute('opacity', L.lightsOn ? op : 0); b.classList.toggle('nostart-flick', L.lightsOn && s === 'flicker'); });
      if (!L.lightsOn) return info('Lights off.', 'Don’t leave them on: they drain the battery.');
      clue('lights', LIGHTS[s][0]);
      info('Headlight test:', LIGHTS[s][0] + (s === 'dim' || s === 'faint' || s === 'none' ? ' Dim or dead lights point to a weak or dead battery.' : ''));
    }
    function readFuel() {
      if (!car || car.phase === 'done' || st.busy) return;
      if (!car.turned) return info('The gauge is asleep.', 'Turn the key first. The gauges only read when the key is ON.');
      if (!car.dash && !car.fixed) { clue('fuel', 'Fuel gauge: dash is dark, no power to read it.'); return info('The dash is dark.', 'There isn’t enough power to even run the gauges. That’s a power problem.'); }
      clue('fuel', 'Fuel gauge: ' + fuelWord(car.fixed && car.kind === 'gas' ? 0.25 : car.fuel) + '.');
      if (car.fuel <= 0.02 && !car.fixed) return good('The needle is on E and the low-fuel light is on.', 'The tank is empty.');
      info('Fuel: ' + fuelWord(car.kind === 'gas' ? 0.25 : car.fuel) + '.', 'There’s gas in the tank.');
    }

    /* ================= key ================= */
    function shake(el, ms, amp) {
      if (RM || !el) return;
      el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + amp + 'px,' + (-amp) + 'px)' }, { transform: 'translate(' + (-amp) + 'px,' + amp + 'px)' }, { transform: 'translate(0,0)' }], { duration: amp > 3 ? 90 : 160, iterations: Math.round(ms / (amp > 3 ? 90 : 160)) });
    }
    function sound(sym) {
      var i;
      if (sym === 'click') for (i = 0; i < 12; i++) setTimeout(function () { F.tone(170, 0.035, 0.25, 'square'); }, i * 75);
      if (sym === 'slow') for (i = 0; i < 4; i++) setTimeout(function () { F.noise(0.42, 0.3, 240); F.tone(45, 0.4, 0.18, 'sawtooth'); }, i * 560);
      if (sym === 'crank') { sfx.crank(); setTimeout(sfx.crank, 1150); }
      if (sym === 'dies') { sfx.crank(); setTimeout(sfx.vroom, 800); setTimeout(function () { F.noise(0.25, 0.3, 300); }, 1500); setTimeout(function () { F.noise(0.2, 0.25, 260); }, 1800); }
      if (sym === 'start') { sfx.crank(); setTimeout(sfx.vroom, 900); }
    }
    function sayBig(text, ms) {
      var t = mk('text', { x: 380, y: 360, 'text-anchor': 'middle', class: 'nostart-say' }, L.fx); t.textContent = text;
      if (!RM) t.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
      setTimeout(function () { t.remove(); }, ms);
    }
    function turnKey() {
      st.busy = true; car.turned = true;
      var sym = car.fixed ? 'start' : car.sym;
      var ms = { nothing: 1100, click: 1100, slow: 2300, crank: 2300, dies: 2200, start: 1900 }[sym];
      sound(sym);
      if (sym !== 'nothing' && sym !== 'click') shake(L.bay, ms * 0.6, sym === 'slow' ? 2 : 4);
      if (sym === 'start' || sym === 'dies') setTimeout(function () { shake(L.front, 700, 3); }, 850);
      sayBig({ nothing: '…silence…', click: 'click-click-click', slow: 'rrr… rrr… rrr…', crank: 'rrr-rrr-rrr-rrr', dies: 'rrr-VROOM… sputter', start: 'VROOM!' }[sym], ms);
      var probesOk = meterVal() !== null && meterVal() > 0;
      if (probesOk && sym !== 'start') updateLcd(true);
      if (car.dash || car.fixed) { if (car.kind === 'gas' && !car.fixed) { setNeedle(0); L.lowfuel.setAttribute('opacity', 1); } else sweepNeedle(car.kind === 'gas' ? 0.25 : car.fuel, 700); }
      setTimeout(function () {
        st.busy = false; updateLcd();
        if (sym === 'start') { springKey(60); return carStarted(); }
        springKey(0);
        clue('key', 'Key: ' + SYM[sym][0].toLowerCase() + '.');
        var rule = noCrank(car) ?
          ['That’s a NO-CRANK' + (sym === 'slow' ? ' (too slow to start)' : '') + '.', 'The engine isn’t turning over (or barely is). That usually means the battery or its connections. Test the battery.'] :
          ['It CRANKS fine.', 'So the battery and starter are doing their job. A car that cranks but won’t ' + (sym === 'dies' ? 'keep running' : 'start') + ' usually has a fuel or spark problem.'];
        var cr = '';
        if (probesOk) {
          cr = ' <div class="rightans">While cranking, the meter dropped to <b>' + car.vc.toFixed(2) + ' V</b>. ' +
            (car.kind === 'corrode' || car.kind === 'loose' ? 'It barely dropped: power isn’t flowing out of the battery. Something is blocking it at the connection.' :
              car.vc >= 9.6 ? 'That’s above 9.6 V: the battery is strong enough.' : 'That’s below 9.6 V: the battery is too weak to crank the engine.') + '</div>';
          clue('crank', 'Volts while cranking: ' + car.vc.toFixed(2) + (car.vc >= 9.6 ? ' (above 9.6).' : ' (below 9.6).'));
        }
        say('<b>' + ui.esc(SYM[sym][1]) + '</b><br>' + rule[0] + ' ' + rule[1] + cr, SYM[sym][2] + ' ' + rule[0] + ' ' + rule[1] + plain(cr), noCrank(car) ? 'bad' : '');
        if (car.phase === 'key') { car.phase = 'check'; showStep(); }
        showActions();
      }, ms);
    }
    function fixedNow() { car.fixed = true; car.phase = 'retry'; showStep(); showActions(); }
    function carStarted() {
      car.phase = 'done'; car.done = true; showStep();
      clue('end', 'It starts!');
      var tip = { dead: 'Next: charge the battery fully and have it tested. A battery that keeps dying may be old, or the alternator may not be charging it.', weak: 'Next: charge it and have the battery tested. Weak batteries often fail on a cold morning.', corrode: 'Corrosion comes back. Check the posts at every oil change.', loose: 'Battery clamps should not move by hand. Check them when you check under the hood.', gas: 'Don’t run the tank near empty. The fuel pump sits in the gas, and the gas keeps it cool, so running low can wear it out. And you can get stranded. Fill up at 1/4 tank.' }[car.kind] || '';
      good('Vroom! ' + car.who + '’s car starts.', tip);
      nextButton();
    }
    function nextButton() {
      act.innerHTML = '<button class="btn primary" id="nsnext">' + (st.idx + 1 < NCARS ? 'Next car ▶' : 'See my results') + '</button>';
      showStep();
      document.getElementById('nsnext').onclick = function () { st.idx++; if (st.idx < NCARS) loadCar(); else finish(); };
    }

    /* ================= fixes ================= */
    function showActions() {
      if (!car || car.done) return;
      var h = '<button class="btn nostart-ppe' + (st.ppe ? ' on' : '') + '" id="nsppe">🥽🧤 Gloves + safety glasses: ' + (st.ppe ? 'ON' : 'OFF') + '</button>';
      if (car.phase === 'check') h += '<div class="nostart-fixes"><b>Pick the fix:</b>' + ['jump', 'conn', 'gas', 'tow'].map(function (k) { return '<button class="nostart-fix" data-k="' + k + '">' + FIXICON[k] + ' ' + ui.esc(FIXNAME[k]) + '</button>'; }).join('') + '</div>';
      act.innerHTML = h; setTimeout(showStep, 0);
      document.getElementById('nsppe').onclick = function () { st.ppe = !st.ppe; sfx.clip(); showActions(); if (st.ppe) good('Gloves and safety glasses on.', 'Battery acid and corrosion can burn your skin and eyes.'); };
      [].forEach.call(act.querySelectorAll('.nostart-fix'), function (b) { b.onclick = function () { if (!st.busy) chooseFix(b.dataset.k); }; });
    }
    function answer(c) {
      return { dead: 'The fix: jump-start or charge the battery. The meter shows ' + c.v.toFixed(2) + ' V: dead.', weak: 'The fix: jump-start or charge the battery. It cranks slowly and reads low.',
        corrode: 'The fix: put on gloves and glasses, then drag the terminal brush onto the crusty post.', loose: 'The fix: drag the wrench onto the loose clamp and tighten it.',
        gas: 'The fix: get gas. The gauge is on E.', mech: 'The fix: get it to a mechanic. It cranks fine and has gas, so it’s most likely a fuel or spark problem.' }[c.kind];
    }
    function hint(c) {
      var v = has('volts') ? c.v.toFixed(2) + ' V' : '';
      return {
        dead: v ? 'The meter read ' + v + '. Under about 12 V is dead. What does a dead battery need?' : 'Put the meter leads on the posts: red on +, black on −.',
        weak: v ? 'The meter read ' + v + ' (low), and it cranks slowly. What does a weak battery need?' : 'Put the meter leads on the posts, then try the headlights.',
        corrode: has('look' + c.side) ? 'You found corrosion on a post. That’s blocking the power. Clean it.' : v ? 'The meter read ' + v + ', so the battery is charged. Look closely at both posts.' : 'Look closely at both battery posts.',
        loose: has('wig' + c.side) ? 'You found a clamp that twists by hand. Tighten it.' : v ? 'The meter read ' + v + ', so the battery is charged. Wiggle both clamps.' : 'Wiggle both battery clamps with your hand.',
        gas: has('fuel') ? 'You saw the gauge on E. What does an empty tank need?' : 'Check the fuel gauge.',
        mech: has('fuel') ? 'It cranks fine and the gauge shows gas. So it’s not the battery and not an empty tank. What’s left?' : 'It cranks fine, so the battery is OK. Check the fuel gauge too.'
      }[c.kind];
    }
    function chooseFix(k) {
      var c = car, why = '', title = 'Not this fix.';
      if (k === 'conn') {
        if (c.kind === 'corrode') return info('Right idea.', 'Use the tools: put on gloves and safety glasses, then drag the terminal brush onto the crusty post.');
        if (c.kind === 'loose') return info('Right idea.', 'Use the tools: drag the wrench onto the loose clamp.');
        why = 'Both battery connections are clean and tight here. ' + (noCrank(c) ? 'The battery itself is the problem.' : 'And it cranks fine, so power is getting through.');
      } else if (k === c.fix) {
        if (k === 'jump') {
          clue('fix', 'Fix: jump-started the battery.');
          fixedNow();
          return good('Good call. The battery is dead or weak.', 'You hooked up jumper cables the safe way (or a jump pack). <div class="rightans">Now turn the key again.</div>');
        }
        if (k === 'gas') {
          clue('fix', 'Fix: added gas.'); sweepNeedle(0.25, 1200); L.lowfuel.setAttribute('opacity', 0); fixedNow();
          return good('Glug, glug.', 'You added a couple of gallons from a gas can. It may crank a little longer while the fuel reaches the engine. <div class="rightans">Now turn the key again.</div>');
        }
        if (k === 'tow') {
          c.done = true; c.phase = 'done'; clue('fix', 'Fix: sent to a mechanic.'); showStep();
          if (!RM) L.front.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(500px,0)' }], { duration: 1400, easing: 'ease-in', fill: 'forwards' });
          good('Right call.', 'It cranks at normal speed, so the battery and starter are fine. It ' + (c.sym === 'dies' ? 'starts and dies' : 'won’t start') + ' even with gas in the tank. That points to a fuel or spark problem (fuel pump, filter, spark plugs, ignition). Less often it is air, compression, or the anti-theft system. A mechanic has the tools to test those.');
          return nextButton();
        }
      } else if (k === 'jump') {
        title = 'A jump won’t help here.';
        why = (c.kind === 'gas' || c.kind === 'mech') ? 'It cranks at normal speed, so the battery is fine' + (c.clueKeys.volts !== undefined ? ' (the meter says ' + c.v.toFixed(2) + ' V)' : '') + '. A jump only adds battery power. It can’t add fuel or spark. You just wasted time hooking up cables.' :
          'The battery itself is charged (' + c.v.toFixed(2) + ' V at the posts). The power is getting stuck at a ' + (c.kind === 'corrode' ? 'crusty, corroded' : 'loose') + ' connection. A jump doesn’t fix a bad connection.';
      } else if (k === 'gas') {
        title = 'Gas won’t fix this.';
        why = noCrank(c) ? 'Out of gas, an engine still cranks normally; it just won’t start. This car ' + (c.sym === 'slow' ? 'cranks very slowly' : 'doesn’t crank') + ', so look at the battery and its connections.' : 'The gauge shows ' + fuelWord(c.fuel) + '. There’s gas in the tank.';
      } else if (k === 'tow') {
        title = 'Not yet.';
        why = noCrank(c) ? 'You can fix this one yourself. A no-crank (nothing, clicks, or slow) usually means the battery or its connections. Test before you tow.' : 'Check the easy things first. A tow costs a lot of money for a problem a gas can fixes.';
      }
      c.miss++;
      bad(title, why, c.miss >= 2 ? answer(c) : 'Hint: ' + hint(c));
    }

    /* ================= flow ================= */
    function loadCar() {
      car = st.cars[st.idx]; car.phase = 'key'; L.lightsOn = false; st.ppe = false; st.busy = false; st.sel = null;
      drawScene(); fb.innerHTML = ''; drawClues(); showStep(); showActions();
    }
    function start() {
      var kinds = shuffle(['dead', 'weak', 'corrode', 'loose', 'gas', 'mech']).slice(0, NCARS), names = shuffle(NAMES);
      st = { mistakes: 0, short: 0, idx: 0, cars: kinds.map(function (k, i) { return makeCar(k, i, names); }) };
      loadCar();
    }
    function finish() {
      car = null; showStep();
      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:nostart', pct); if (!st.mistakes) ui.confetti();
      svg.innerHTML = ''; mk('rect', { x: 0, y: 0, width: 1200, height: 840, fill: '#1b1d26' }, svg);
      var t = mk('text', { x: 600, y: 400, 'text-anchor': 'middle', class: 'nostart-say' }, svg); t.textContent = NCARS + ' cars diagnosed!';
      var t2 = mk('text', { x: 600, y: 470, 'text-anchor': 'middle', class: 'nostart-lbl' }, svg); t2.textContent = 'Mistakes: ' + st.mistakes + '   ·   Sparks: ' + st.short;
      cluesEl.innerHTML = '<b>Your cars</b><table class="nostart-tbl"><tr><th>Car</th><th>What it did</th><th>Why</th><th>Fix</th></tr>' + st.cars.map(function (c) {
        return '<tr><td>' + ui.esc(c.who) + '’s ' + ui.esc(c.ride) + '</td><td>' + SYM[c.sym][0] + '</td><td>' + CAUSE[c.kind] + '</td><td>' + { jump: 'Jump or charge', clean: 'Clean the terminal (gloves + glasses)', tighten: 'Tighten the clamp', gas: 'Get gas', tow: 'Mechanic' }[c.fix] + '</td></tr>';
      }).join('') + '</table>';
      var rec = 'No crank (nothing, clicks, or slow) usually means the battery or its connections. Test with a meter: red on positive, black on negative. 12.6 volts is full, about 12.4 is OK, 12.2 or less is low, under 12 is dead. While cranking, a good battery stays above about 9.6 volts. Look for corrosion and wiggle the clamps. Cranks but won’t start means the battery is fine: usually fuel or spark, less often air, compression, or the anti-theft system. Never let a tool touch both posts.';
      say('<b>' + (st.mistakes ? '🔑 All ' + NCARS + ' cars handled.' : '🎉 Perfect! All ' + NCARS + ' cars, no mistakes.') + '</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>Remember:</b> ' +
        '<b>No crank</b> (nothing, clicks, or slow) = usually the battery or its connections. Meter: red on +, black on −. 12.6 V = full, about 12.4 = OK, 12.2 or less = low, under 12 = dead. While cranking, a good battery stays above about 9.6 V. Look for corrosion, wiggle the clamps. ' +
        '<b>Cranks but won’t start</b> = the battery is fine: usually fuel or spark (less often air, compression, or the anti-theft system). Never let a tool touch both posts.</div>', (st.mistakes ? 'All cars handled. ' : 'Perfect! No mistakes. ') + 'Mistakes: ' + st.mistakes + '. ' + rec, 'good');
      act.innerHTML = '<button class="btn primary" id="nsagain">Do it again</button>';
      document.getElementById('nsagain').onclick = start;
    }
    start();
  };
})();
