/* asl.cool/carcare: "Tire rotation" simulator, 2026-12-09.
   Top-down car on the lift. Four rounds: front-wheel drive (forward cross), rear-wheel / 4WD (rearward cross),
   directional tires (same side only), X pattern. Take the wheels off, drag each tire (FL/FR/RL/RR label, tread-depth badge,
   worn tires look worn) onto its new hub, press Check: wrong ones turn red with why. Directional tires put on the other
   side flip around and show their arrows pointing backward. Patterns follow data2.js "Rotation and repair". */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'rotate', unit: 'tires', icon: '🔄', title: 'Tire rotation', sub: 'FWD, RWD/4WD, directional and X patterns. Drag or tap the tires.' });

(function () {
  var CSS =
    '.sim .rotate-tire{cursor:grab}.sim .rotate-tire.drag{cursor:grabbing}' +
    '.sim .rotate-tire.sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(0 14px 10px rgba(0,0,0,.45))}.sim .rotate-tire.sel rect.rotate-body{stroke:#ffe14d;stroke-width:8}' +
    '.sim.rotate-picking .rotate-hub{fill:rgba(255,225,77,.22);cursor:pointer}' +
    '.sim .rotate-lbl{font:800 30px system-ui,sans-serif;fill:#1f2933;pointer-events:none}' +
    '.sim .rotate-sm{font:700 22px system-ui,sans-serif;fill:#3b4652;pointer-events:none}' +
    '.sim .rotate-badge{font:900 24px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
    '.sim .rotate-depth{font:800 22px ui-monospace,Menlo,monospace;fill:#1f2933;pointer-events:none}' +
    '.sim .rotate-hub{fill:rgba(255,255,255,.08);stroke:#ffcf33;stroke-width:4;stroke-dasharray:12 9}' +
    '.sim .rotate-hub.near{fill:rgba(255,225,77,.35);stroke-width:8}' +
    '.sim .rotate-bad rect.rotate-body{stroke:#e0525a;stroke-width:9}.sim .rotate-good rect.rotate-body{stroke:#3fbf6a;stroke-width:9}' +
    '.sim .rotate-go{cursor:pointer}.sim .rotate-go text{font:900 34px system-ui,sans-serif;fill:#1b1203;pointer-events:none}' +
    '.rotate-chart{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;width:100%}';
  function addStyle() { if (document.getElementById('rotate-style')) return; var s = document.createElement('style'); s.id = 'rotate-style'; s.textContent = CSS; document.head.appendChild(s); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[☀-➿]|[\uD800-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/\s+/g, ' ').trim(); }

  CC.sims.rotate = function (box, ui) {
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    addStyle();
    var HUB = { FL: [590, 290], FR: [1010, 290], RL: [590, 710], RR: [1010, 710] };
    var STAGE = { FL: [250, 290], FR: [1350, 290], RL: [250, 710], RR: [1350, 710] };
    var NAME = { FL: 'front left', FR: 'front right', RL: 'rear left', RR: 'rear right' };
    var TW = 92, TH = 176;
    var ROUNDS = [
      { id: 'fwd', title: 'Front-wheel drive', has: 'front-wheel drive', drive: 'front', map: { FL: 'RL', FR: 'RR', RL: 'FR', RR: 'FL' }, depth: { FL: 4, FR: 4, RL: 7, RR: 7 },
        rule: 'Front-wheel drive: the fronts go STRAIGHT back. The rears CROSS to the front.',
        why: { front: 'fronts go straight back on the same side', rear: 'rears cross to the opposite side of the front' },
        wear: 'On a front-wheel-drive car the front tires steer, pull the car, and do most of the braking, so they wear out faster (4/32 here). Now those worn tires ride in the back, where they wear slower.' },
      { id: 'rwd', title: 'Rear-wheel drive / 4WD', has: 'rear-wheel drive (4WD rotates the same way)', drive: 'rear', map: { RL: 'FL', RR: 'FR', FL: 'RR', FR: 'RL' }, depth: { FL: 6, FR: 6, RL: 4, RR: 4 },
        rule: 'Rear-wheel drive or 4WD: the rears go STRAIGHT forward. The fronts CROSS to the back.',
        why: { rear: 'rears go straight forward on the same side', front: 'fronts cross to the opposite side of the back' },
        wear: 'On a rear-wheel-drive car the back tires push the car, so they wear faster (4/32 here). Moving them up front evens out the wear.' },
      { id: 'dir', title: 'Directional tires', has: 'directional tires', drive: 'front', dir: true, map: { FL: 'RL', RL: 'FL', FR: 'RR', RR: 'FR' }, depth: { FL: 5, FR: 5, RL: 7, RR: 7 },
        rule: 'Directional tires: front to back on the SAME side only.',
        why: { front: 'directional tires stay on the same side: front goes to back', rear: 'directional tires stay on the same side: back goes to front' },
        wear: 'Directional tires have tread arrows that must point forward. Keeping each one on its own side keeps it rolling the right way.' },
      { id: 'x', title: 'X pattern', has: 'an owner’s manual that says to use the X pattern', drive: 'front', map: { FL: 'RR', FR: 'RL', RL: 'FR', RR: 'FL' }, depth: { FL: 5, FR: 5, RL: 7, RR: 7 },
        rule: 'X pattern (some owner’s manuals use it): EVERY tire crosses to the opposite corner.',
        why: { front: 'in an X, every tire goes to the opposite corner', rear: 'in an X, every tire goes to the opposite corner' },
        wear: 'Every tire moves to a new axle AND a new side. Always use the pattern in the owner’s manual.' }
    ];
    var st;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="rotatestep"></div><div class="simstats" id="rotatestats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="rotatesvg" viewBox="0 0 1600 1000" aria-label="A car seen from above with four tires to move"></svg></div>' +
      '<div id="rotatefb" class="simfb"></div><div class="actions" id="rotateact"></div>';
    var svg = document.getElementById('rotatesvg'), stepEl = document.getElementById('rotatestep'), fb = document.getElementById('rotatefb'), act = document.getElementById('rotateact'), stats = document.getElementById('rotatestats');

    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Round ' + Math.min(st.r + 1, ROUNDS.length) + ' of ' + ROUNDS.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    /* the main action button, also drawn inside the picture so nobody has to scroll */
    function svgGo(label, fn) {
      if (st.goBtn) { st.goBtn.remove(); st.goBtn = null; }
      if (!label) return null;
      var g = st.goBtn = mk('g', { class: 'rotate-go', role: 'button', tabindex: 0, 'aria-label': label }, svg);
      mk('rect', { x: 1230, y: 892, width: 340, height: 84, rx: 42, fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 4 }, g);
      mk('text', { x: 1400, y: 946, 'text-anchor': 'middle' }, g).textContent = label;
      g.addEventListener('click', fn);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
      return g;
    }
    function guide() {
      var $ = function (id) { return document.getElementById(id); };
      if (st.phase === 'prep') { setStep('Tap the 3 right things to do, below the picture.'); return nextOn([].slice.call(act.querySelectorAll('.jprepbtn:not([disabled])'))); }
      if (st.phase === 'on') { setStep('This car has ' + ROUNDS[st.r].has + '. Tap WHEELS OFF.'); return nextOn([st.goBtn, $('rotateoff')]); }
      if (st.phase === 'move') {
        var off = st.tires.filter(function (t) { return !t.at; }), bad = st.tires.filter(function (t) { return t.g.classList.contains('rotate-bad'); });
        if (st.sel) { setStep('Now tap the spot where the ' + st.sel.id + ' tire goes.'); return nextOn([st.sel.g].concat(Object.keys(HUB).map(function (k) { return st.hubEl[k]; }))); }
        if (off.length) { setStep('Drag (or tap) each tire, then its new spot: ' + ROUNDS[st.r].title + '.'); return nextOn(off.map(function (t) { return t.g; })); }
        if (bad.length) { setStep('Drag (or tap) the red tires to new spots, then tap CHECK.'); return nextOn(bad.map(function (t) { return t.g; }).concat([st.goBtn])); }
        setStep('Tap CHECK.'); return nextOn([st.goBtn, $('rotatecheck')]);
      }
      if (st.phase === 'done') { setStep(st.r === ROUNDS.length - 1 ? 'Tap FINISH.' : 'Tap NEXT CAR.'); return nextOn([st.goBtn, $('rotatenext')]); }
      if (st.phase === 'end') { setStep('Read your results, or tap Do it again.'); return nextOn([$('rotateagain')]); }
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function animate(ms, fn, done) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0); }

    function drawCar(R) {
      svg.innerHTML = ''; svg.classList.remove('rotate-picking');
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="rotatebody" x2="1"><stop offset="0" stop-color="#2b6595"/><stop offset=".5" stop-color="#4f93c4"/><stop offset="1" stop-color="#2b6595"/></linearGradient>' +
        '<pattern id="rotatefloor" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#cfd5da"/><path d="M0 0H80V80" fill="none" stroke="#bfc6cc" stroke-width="3"/></pattern>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#rotatefloor)' }, svg);
      /* lift arms (it's on a lift) */
      [[600, 400, 760, 470], [1000, 400, 840, 470], [600, 600, 760, 530], [1000, 600, 840, 530]].forEach(function (a) { mk('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3], stroke: '#e8b43a', 'stroke-width': 22, 'stroke-linecap': 'round', opacity: 0.85 }, svg); });
      /* axles */
      mk('rect', { x: 590, y: 282, width: 420, height: 16, rx: 6, fill: R.drive === 'front' ? '#e0525a' : '#6b7682' }, svg);
      mk('rect', { x: 590, y: 702, width: 420, height: 16, rx: 6, fill: R.drive === 'rear' ? '#e0525a' : '#6b7682' }, svg);
      /* hubs */
      st.hubEl = {};
      Object.keys(HUB).forEach(function (k) {
        var h = HUB[k];
        st.hubEl[k] = mk('rect', { x: h[0] - TW / 2 - 12, y: h[1] - TH / 2 - 12, width: TW + 24, height: TH + 24, rx: 18, class: 'rotate-hub', role: 'button', tabindex: 0, 'aria-label': 'The ' + NAME[k] + ' wheel spot' }, svg);
        st.hubEl[k].addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.sel) { e.preventDefault(); placeAt(st.sel, k); } });
        mk('circle', { cx: h[0], cy: h[1], r: 26, fill: '#8a949e', stroke: '#4b545d', 'stroke-width': 4 }, svg);
        var t = mk('text', { x: h[0] + (h[0] < 800 ? -100 : 100), y: h[1] + 8, 'text-anchor': 'middle', class: 'rotate-sm' }, svg); t.textContent = k;
      });
      /* body (top view) */
      var b = mk('g', { opacity: 0.94 }, svg);
      mk('path', { d: 'M 800,100 C 900,100 975,120 985,200 L 990,800 C 985,880 900,905 800,905 C 700,905 615,880 610,800 L 615,200 C 625,120 700,100 800,100 Z', fill: 'url(#rotatebody)', stroke: '#17344d', 'stroke-width': 5 }, b);
      mk('path', { d: 'M 660,330 Q 800,290 940,330 L 925,420 Q 800,395 675,420 Z', fill: '#1f3347' }, b);
      mk('rect', { x: 675, y: 430, width: 250, height: 250, rx: 20, fill: '#3e83b6' }, b);
      mk('path', { d: 'M 675,690 Q 800,712 925,690 L 935,770 Q 800,800 665,770 Z', fill: '#1f3347' }, b);
      [[640, 130, 700, 160], [960, 130, 900, 160]].forEach(function (l) { mk('path', { d: 'M ' + l[0] + ',' + l[1] + ' L ' + l[2] + ',' + l[3], stroke: '#fff4c2', 'stroke-width': 14, 'stroke-linecap': 'round' }, b); });
      [[650, 885, 710, 870], [950, 885, 890, 870]].forEach(function (l) { mk('path', { d: 'M ' + l[0] + ',' + l[1] + ' L ' + l[2] + ',' + l[3], stroke: '#d33', 'stroke-width': 12, 'stroke-linecap': 'round' }, b); });
      if (R.drive === 'front') mk('rect', { x: 720, y: 170, width: 160, height: 110, rx: 12, fill: '#2a2f36', opacity: 0.85 }, b);
      var ft = mk('text', { x: 800, y: 60, 'text-anchor': 'middle', class: 'rotate-lbl' }, svg); ft.textContent = '▲ FRONT OF CAR';
      var dt = mk('text', { x: 800, y: 560, 'text-anchor': 'middle', class: 'rotate-lbl' }, svg); dt.textContent = R.title; dt.setAttribute('style', 'fill:#fff');
      var d2 = mk('text', { x: 800, y: 596, 'text-anchor': 'middle', class: 'rotate-sm' }, svg); d2.textContent = R.dir ? 'tread arrows point forward' : 'red axle = the wheels that drive'; d2.setAttribute('style', 'fill:#e6eef5');
      st.tireLayer = mk('g', {}, svg);
    }
    function mkTire(id, R) {
      var depth = R.depth[id], worn = depth <= 4;
      var g = mk('g', { class: 'rotate-tire', role: 'button', tabindex: 0, 'aria-label': NAME[id] + ' tire, ' + depth + '/32 inch of tread' }, st.tireLayer);
      g.spin = mk('g', {}, g);
      mk('rect', { x: -TW / 2, y: -TH / 2, width: TW, height: TH, rx: 18, fill: worn ? '#3a3e44' : '#1b1d21', stroke: '#0c0d0f', 'stroke-width': 4, class: 'rotate-body' }, g.spin);
      var gro = worn ? '#4c5158' : '#050506';
      [-22, 0, 22].forEach(function (x) { mk('line', { x1: x, y1: -TH / 2 + 10, x2: x, y2: TH / 2 - 10, stroke: gro, 'stroke-width': worn ? 3 : 6 }, g.spin); });
      for (var y = -TH / 2 + 18; y < TH / 2 - 10; y += worn ? 30 : 18) {
        if (R.dir) mk('path', { d: 'M -40,' + (y + 10) + ' L 0,' + y + ' L 40,' + (y + 10), fill: 'none', stroke: gro, 'stroke-width': worn ? 3 : 5 }, g.spin);
        else { mk('line', { x1: -40, y1: y, x2: -26, y2: y, stroke: gro, 'stroke-width': worn ? 3 : 5 }, g.spin); mk('line', { x1: 26, y1: y, x2: 40, y2: y, stroke: gro, 'stroke-width': worn ? 3 : 5 }, g.spin); }
      }
      if (R.dir) { var ar = mk('path', { d: 'M -14,-46 L 0,-66 L 14,-46 Z', fill: '#ffcf33' }, g.spin); ar.setAttribute('stroke', '#7a5a00'); }
      mk('circle', { cx: 0, cy: -TH / 2 - 6, r: 26, fill: worn ? '#c2402f' : '#2f7d4f', stroke: '#fff', 'stroke-width': 3 }, g);
      var t = mk('text', { x: 0, y: -TH / 2 + 2, 'text-anchor': 'middle', class: 'rotate-badge' }, g); t.textContent = id;
      mk('rect', { x: -36, y: TH / 2 + 4, width: 72, height: 30, rx: 8, fill: '#fff', stroke: '#9aa4ae', 'stroke-width': 2 }, g);
      var d = mk('text', { x: 0, y: TH / 2 + 26, 'text-anchor': 'middle', class: 'rotate-depth' }, g); d.textContent = depth + '/32';
      var o = { id: id, g: g, x: 0, y: 0, at: id };
      g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'move') { e.preventDefault(); if (st.sel && st.sel !== o && o.at) placeAt(st.sel, o.at); else pick(o); } });
      dragTire(o);
      return o;
    }
    function place(o, x, y) { o.x = x; o.y = y; o.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function flipCheck(o) {
      var R = ROUNDS[st.r], back = R.dir && o.at && o.at[1] !== o.id[1];
      o.g.spin.setAttribute('transform', back ? 'rotate(180)' : '');
    }
    function moveTo(o, x, y, ms, cb) { var f = [o.x, o.y]; animate(ms || 320, function (k) { var e = 1 - Math.pow(1 - k, 3); place(o, f[0] + (x - f[0]) * e, f[1] + (y - f[1]) * e); }, cb); }

    function startRound() {
      var R = ROUNDS[st.r];
      st.phase = 'on'; st.tries = 0; st.sel = null;
      drawCar(R); st.goBtn = null;
      st.tires = ['FL', 'FR', 'RL', 'RR'].map(function (id) { var o = mkTire(id, R); place(o, HUB[id][0], HUB[id][1]); return o; });
      fb.innerHTML = '';
      say('<b>Round ' + (st.r + 1) + ':</b> this car has ' + ui.esc(R.has) + '. First take all four wheels off.', '');
      act.innerHTML = '<button class="btn primary" id="rotateoff">🔧 Take all four wheels off</button><button class="btn" id="rotatechart">📋 Show the rotation chart</button>';
      document.getElementById('rotateoff').onclick = wheelsOff;
      document.getElementById('rotatechart').onclick = chart;
      svgGo('🔧 WHEELS OFF', wheelsOff); guide();
    }
    function wheelsOff() {
      if (st.phase !== 'on') return;
      F.audio(); for (var i = 0; i < 6; i++) setTimeout(function () { F.noise(0.06, 0.25, 2500); }, i * 110);
      st.tires.forEach(function (o) { o.at = null; moveTo(o, STAGE[o.id][0], STAGE[o.id][1], 600); flipCheck(o); });
      st.phase = 'move';
      act.innerHTML = '<button class="btn primary" id="rotatecheck">✓ Check</button><button class="btn" id="rotatechart">📋 Show the rotation chart</button>';
      document.getElementById('rotatecheck').onclick = check;
      document.getElementById('rotatechart').onclick = chart;
      svgGo('✓ CHECK', check); guide();
    }
    function chart() {
      st.peeks++;
      say('<div class="rotate-chart">' + ROUNDS.map(function (R) { return '<div><b>' + ui.esc(R.title) + ':</b> ' + ui.esc(R.rule.replace(/^[^:]+: /, '')) + '</div>'; }).join('') + '</div>', '',
        'The rotation chart. ' + ROUNDS.map(function (R) { return R.rule; }).join(' '));
    }
    /* tap a tire, then tap the spot where it goes (for students who can't drag) */
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('rotate-picking'); }
    function pick(o) {
      if (st.sel === o) { unsel(); return guide(); }
      unsel(); st.sel = o; o.g.classList.add('sel'); svg.classList.add('rotate-picking'); st.tireLayer.appendChild(o.g);
      say('<b>' + o.id + ' tire picked up.</b> Now tap the spot where it goes.', '');
      guide();
    }
    function placeAt(o, n) {
      unsel(); o.g.classList.remove('rotate-bad', 'rotate-good');
      var other = st.tires.filter(function (t) { return t !== o && t.at === n; })[0];
      if (other) { other.at = null; flipCheck(other); other.g.classList.remove('rotate-bad', 'rotate-good'); moveTo(other, STAGE[other.id][0], STAGE[other.id][1]); }
      o.at = n; flipCheck(o); sfx.clip(); moveTo(o, HUB[n][0], HUB[n][1], 160); guide();
    }
    svg.addEventListener('click', function (ev) {
      if (!st.sel || st.phase !== 'move') return;
      for (var el = ev.target; el && el !== svg; el = el.parentNode) if (el.classList && el.classList.contains('rotate-tire')) return;
      var p = toSvg(ev), best = null, bd = 170;
      Object.keys(HUB).forEach(function (k) { var d = Math.hypot(HUB[k][0] - p.x, HUB[k][1] - p.y); if (d < bd) { bd = d; best = k; } });
      if (best) placeAt(st.sel, best);
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sel) { unsel(); guide(); } });
    function dragTire(o) {
      var grab = null;
      o.g.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'move') { if (st.phase === 'on') say('Take the wheels off first (the button below).', ''); return; }
        ev.preventDefault(); F.audio();
        if (st.sel && st.sel !== o && o.at) { o.tapHub = true; return; }
        var p = toSvg(ev); grab = [p.x - o.x, p.y - o.y]; grab.start = [o.x, o.y]; grab.at = o.at;
        st.tireLayer.appendChild(o.g); o.g.setPointerCapture(ev.pointerId);
      });
      o.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev);
        if (!grab.moved) {
          if (Math.hypot(p.x - grab[0] - grab.start[0], p.y - grab[1] - grab.start[1]) < 12) return;
          grab.moved = true; if (st.sel) unsel();
          o.g.classList.remove('rotate-bad', 'rotate-good');
          if (o.at) { o.at = null; flipCheck(o); }
        }
        place(o, p.x - grab[0], p.y - grab[1]);
        var n = nearHub(o); Object.keys(HUB).forEach(function (k) { st.hubEl[k].classList.toggle('near', k === n); });
      });
      function up() {
        if (o.tapHub) { o.tapHub = false; if (st.sel && o.at) placeAt(st.sel, o.at); return; }
        if (!grab) return; var g0 = grab; grab = null;
        if (!g0.moved) { place(o, g0.start[0], g0.start[1]); return pick(o); }
        Object.keys(HUB).forEach(function (k) { st.hubEl[k].classList.remove('near'); });
        var n = nearHub(o);
        if (!n) { moveTo(o, STAGE[o.id][0], STAGE[o.id][1]); return guide(); }
        placeAt(o, n);
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
    }
    function nearHub(o) { var best = null, bd = 130; Object.keys(HUB).forEach(function (k) { var d = Math.hypot(HUB[k][0] - o.x, HUB[k][1] - o.y); if (d < bd) { bd = d; best = k; } }); return best; }
    function check() {
      if (st.phase !== 'move') return;
      if (st.sel) unsel();
      var R = ROUNDS[st.r];
      var empty = st.tires.filter(function (t) { return !t.at; });
      if (empty.length) return say('Put all four tires on the car first. ' + empty.length + ' still ' + (empty.length === 1 ? 'is' : 'are') + ' off to the side.', '');
      var wrong = st.tires.filter(function (t) { return R.map[t.id] !== t.at; });
      st.tires.forEach(function (t) { t.g.classList.toggle('rotate-bad', R.map[t.id] !== t.at); t.g.classList.toggle('rotate-good', R.map[t.id] === t.at); });
      guide();
      if (wrong.length) {
        st.mistakes++; st.tries++; showStats(); F.tone(200, 0.15, 0.15, 'square');
        var lines = wrong.map(function (t) {
          var grp = t.id[0] === 'F' ? 'front' : 'rear', extra = '';
          if (R.dir && t.at[1] !== t.id[1]) extra = ' On the other side it would roll BACKWARD: see its arrow pointing to the back.';
          return '<li><b>' + t.id + '</b> (the ' + NAME[t.id] + ') goes to <b>' + R.map[t.id] + '</b>: ' + ui.esc(R.why[grp]) + '.' + extra + '</li>';
        });
        return say('<b>✗ ' + wrong.length + ' tire' + (wrong.length === 1 ? ' is' : 's are') + ' in the wrong spot (red).</b><ul>' + lines.join('') + '</ul><div class="rightans">' + ui.esc(R.rule) + ' Drag (or tap) the red ones and check again.</div>', 'bad');
      }
      sfx.clip(); setTimeout(sfx.clip, 120);
      st.phase = 'done';
      say('<b>✓ Rotated right!</b> ' + ui.esc(R.rule) + ' <div class="rightans">' + ui.esc(R.wear) + ' Then the lug nuts go back on by hand, snug in a star pattern, and get torqued to spec.</div>', 'good');
      var last = st.r === ROUNDS.length - 1;
      act.innerHTML = '<button class="btn primary" id="rotatenext">' + (last ? 'Finish' : 'Next car →') + '</button>';
      var next = function () { if (st.phase !== 'done') return; ui.stopTalk(); if (last) return finish(); st.r++; startRound(); };
      document.getElementById('rotatenext').onclick = next;
      svgGo(last ? '🏁 FINISH' : 'NEXT CAR →', next); guide();
    }
    function finish() {
      st.r = ROUNDS.length - 1; st.phase = 'end'; svgGo(null);
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:rotate', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 You rotated all four cars!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>Remember:</b> rotate so all four tires wear evenly. <b>For your class:</b> your teacher’s slides say about every 10,000 miles. <b>On a real car:</b> many owner’s manuals say 5,000 to 7,500 miles, so check yours. ' +
        'Front-wheel drive: fronts straight back, rears cross forward. Rear-wheel drive or 4WD: rears straight forward, fronts cross back. Directional: front to back on the same side only. ' +
        'Car on the lift locks, lug nuts on by hand, snug in a star pattern, torque to spec. <b>For your class:</b> your teacher’s shop uses 100 ft-lb. <b>On a real car:</b> the owner’s manual gives the spec for that car, so always check it.</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="rotateagain">Do it again</button>';
      document.getElementById('rotateagain').onclick = reset; guide();
    }

    var PREP = [
      ['lift', true, 'Raise the car on the lift and lower it onto the locks', 'Never work under a lift that isn’t resting on its safety locks.'],
      ['manual', true, 'Look up the rotation pattern in the owner’s manual', 'The right pattern depends on the drivetrain and the kind of tires.'],
      ['socket', true, 'Find the right socket size for the lug nuts', 'Most are 19 or 21 mm. The exact size won’t round off the nuts.'],
      ['jack', false, 'Hold the car up with just a floor jack while you work', 'A jack only lifts. Never work with the car held up by only a jack: use the lift locks or jack stands.'],
      ['any', false, 'Move the tires any way you like, as long as they move', 'The wrong pattern can make tires wear unevenly, and directional tires would roll backward.'],
      ['flat', false, 'Only rotate when a tire goes flat', 'Rotation is regular maintenance. For your class: your teacher’s slides say about every 10,000 miles. On a real car: many owner’s manuals say 5,000 to 7,500.']
    ];
    function prepPanel() {
      var got = {}, order = PREP.slice().sort(function () { return Math.random() - 0.5; });
      act.innerHTML = '<div class="jprepgrid" style="width:100%">' + order.map(function (p) { return '<button class="jprepbtn" data-k="' + p[0] + '">' + ui.esc(p[2]) + '</button>'; }).join('') + '</div>';
      [].forEach.call(act.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var p = PREP.filter(function (x) { return x[0] === b.dataset.k; })[0]; b.disabled = true;
          if (!p[1]) { st.mistakes++; showStats(); b.classList.add('no'); guide(); return say('<b>✗ No.</b> ' + ui.esc(p[3]), 'bad'); }
          got[p[0]] = 1; b.classList.add('ok'); sfx.clip();
          if (Object.keys(got).length === 3) { startRound(); return say('<b>✓ Ready.</b> ' + ui.esc(p[3]) + ' Rotating tires helps them wear evenly, so they last longer.', 'good'); }
          guide(); say('<b>✓ Yes.</b> ' + ui.esc(p[3]), 'good');
        };
      });
      guide();
    }
    function reset() {
      ui.stopTalk();
      st = { r: 0, mistakes: 0, peeks: 0, phase: 'prep', tires: [] };
      drawCar(ROUNDS[0]);
      st.tires = ['FL', 'FR', 'RL', 'RR'].map(function (id) { var o = mkTire(id, ROUNDS[0]); place(o, HUB[id][0], HUB[id][1]); return o; });
      fb.innerHTML = ''; prepPanel();
    }
    reset();
  };
})();
