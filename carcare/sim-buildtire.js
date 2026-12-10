/* asl.cool/carcare: "Build a tire" simulator, 2026-12-09.
   A cutaway tire built from the inside out by dragging layers from a tray: inner liner, body plies, beads (bead wire;
   the plies wrap around them), sidewalls, steel belts, tread. Part names follow data2.js / art.js / photos.js (tire-cut).
   The course does not name a cap ply, so there isn't one. Wrong order = the part bounces back with why.
   Then mount it: lube the beads, drag the wheel (rim) in, seat the beads at low pressure in the safety cage
   (standing over it = it bursts), fill to the door sticker. Ends with the real cutaway photo. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'buildtire', unit: 'tires', icon: '🧩', title: 'Build a tire', sub: 'Stack the layers in order, then mount it on the wheel.' });

(function () {
  var CSS =
    '.sim .buildtire-card{cursor:grab}.sim .buildtire-card.drag{cursor:grabbing}' +
    '.sim .buildtire-name{font:800 24px system-ui,sans-serif;fill:#1f2933;pointer-events:none}' +
    '.sim .buildtire-tag{font:800 24px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim .buildtire-lbl{font:800 30px system-ui,sans-serif;fill:#1f2933;pointer-events:none}' +
    '.sim .buildtire-zone{fill:rgba(255,225,77,.08);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;opacity:0;transition:opacity .2s}' +
    '.sim.dragging .buildtire-zone{opacity:1}' +
    '.buildtire-photo{max-width:100%;border-radius:12px;margin-top:10px;display:block}';
  function addStyle() { if (document.getElementById('buildtire-style')) return; var s = document.createElement('style'); s.id = 'buildtire-style'; s.textContent = CSS; document.head.appendChild(s); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[☀-➿]|[\uD800-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/\s+/g, ' ').trim(); }

  CC.sims.buildtire = function (box, ui) {
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    addStyle();
    var SEC = 'translate(-353,-227) scale(1.3)';      /* the cutaway's own coordinates (about 318..802 x 230..800) into the picture */
    var BG = '#eef1f4';
    var PARTS = [
      { k: 'liner', name: 'Inner liner', does: 'The airtight rubber layer on the inside. It holds the air in, so there’s no inner tube.',
        first: 'Start from the INSIDE: the inner liner goes on first. Everything else is built on top of it.' },
      { k: 'plies', name: 'Body plies', does: 'Layers of cord that make up the tire’s body, from bead to bead. They give it strength and shape.',
        first: 'The body plies go on next, right on top of the inner liner. They are the tire’s skeleton.' },
      { k: 'bead', name: 'Beads (bead wire)', does: 'A loop of steel wire at each edge. It holds the tire tight on the rim and seals the air in. The plies wrap around it.',
        first: 'Next come the beads at the two bottom edges, so the body plies can wrap around them.' },
      { k: 'sidewall', name: 'Sidewalls', does: 'The rubber on the sides. It protects the plies and carries the size code. It flexes a lot, so it is never repaired.',
        first: 'The sidewalls go on next, covering the plies on the sides.' },
      { k: 'belts', name: 'Steel belts', does: 'Steel layers under the tread. They keep the tread flat on the road and help stop punctures (radial tires).',
        first: 'The steel belts go across the top, on the plies, under where the tread will go.' },
      { k: 'tread', name: 'Tread', does: 'The outside rubber that touches the road. Its grooves move water away so the tire grips.',
        first: 'The tread goes on LAST, on top of the steel belts.' }
    ];
    var SPECIAL = {
      'tread>belts': 'The tread goes on top of the steel belts, so the belts have to go on first.',
      'belts>sidewall': 'Almost! The belts go across the top, but the sidewalls come first.',
      'sidewall>bead': 'The sidewalls cover the edges, but the beads have to be in place first so the plies can wrap around them.',
      'bead>plies': 'The beads sit inside the turned-up ends of the body plies, so the plies have to be there first.',
      'plies>liner': 'The plies go on the inner liner, so the liner comes first.'
    };
    var st;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="buildtirestep"></div><div class="simstats" id="buildtirestats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="buildtiresvg" viewBox="0 0 1600 1000" aria-label="A cut-open tire to build, and a tray of tire parts"></svg></div>' +
      '<div id="buildtirefb" class="simfb"></div><div class="actions" id="buildtireact"></div>';
    var svg = document.getElementById('buildtiresvg'), stepEl = document.getElementById('buildtirestep'), fb = document.getElementById('buildtirefb'), act = document.getElementById('buildtireact'), stats = document.getElementById('buildtirestats');

    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Layers: ' + st.n + ' of ' + PARTS.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function setStep(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function picks() { return [].slice.call(act.querySelectorAll('.jprepbtn:not([disabled])')); }
    function guide() {
      var $ = function (id) { return document.getElementById(id); };
      if (st.phase === 'build') {
        setStep(st.n ? 'Drag or tap the NEXT layer to put it on the tire (inside out).' : 'Build from the INSIDE out: drag or tap the first layer to put it on the tire.');
        return nextOn(PARTS.filter(function (p) { return st.card[p.k] && st.card[p.k].g.style.display !== 'none'; }).map(function (p) { return st.card[p.k].g; }));
      }
      if (st.phase === 'mount') {
        if (!st.card.rim) { setStep('Watch: the tire is built.'); return nextOn([]); }
        if (!st.lubed) { setStep('Tap LUBE THE BEADS.'); return nextOn([st.lubeBtn, $('buildtirelube')]); }
        setStep('Drag or tap the wheel (rim) to put it on the tire.'); return nextOn([st.card.rim.g]);
      }
      if (st.phase === 'inflate') { setStep('Seat the beads with air: where do you stand? Pick below.'); return nextOn(picks()); }
      if (st.phase === 'fill') { setStep('Fill it to what pressure? Pick below.'); return nextOn(picks()); }
      if (st.phase === 'done') { setStep('Read your results, or tap Do it again.'); return nextOn([$('buildtireagain')]); }
    }
    function oops() { st.mistakes++; showStats(); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function animate(ms, fn, done) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0); }

    /* ---------- the layers, drawn in the cutaway's coordinates ---------- */
    function P(g, d, stroke, w, extra) { var a = { d: d, fill: 'none', stroke: stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }; for (var k in extra || {}) a[k] = extra[k]; return mk('path', a, g); }
    var PLY = 'M 370,712 C 360,560 354,425 386,360 Q 420,314 476,312 L 644,312 Q 700,314 734,360 C 766,425 760,560 750,712';
    var DRAW = {
      liner: function (g) { P(g, 'M 385,700 C 375,560 370,430 400,370 Q 430,330 480,328 L 640,328 Q 690,330 720,370 C 750,430 745,560 735,700', '#3d3f46', 14); },
      plies: function (g, wrapped) {
        P(g, PLY, '#c98a1f', 10); P(g, PLY, '#f0c060', 6, { 'stroke-dasharray': '3 6', 'stroke-linecap': 'butt' });
        if (wrapped) ['M 370,712 A 18 18 0 0 1 334,712 L 334,640', 'M 750,712 A 18 18 0 0 0 786,712 L 786,640'].forEach(function (d) { P(g, d, '#c98a1f', 10); P(g, d, '#f0c060', 6, { 'stroke-dasharray': '3 6', 'stroke-linecap': 'butt' }); });
      },
      bead: function (g) {
        [[352, 714], [768, 714]].forEach(function (c) {
          mk('circle', { cx: c[0], cy: c[1], r: 16, fill: '#b9c0c8', stroke: '#4a5058', 'stroke-width': 3 }, g);
          [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, 0]].forEach(function (o) { mk('circle', { cx: c[0] + o[0], cy: c[1] + o[1], r: 3.4, fill: '#eef1f4', stroke: '#6b737c', 'stroke-width': 1 }, g); });
        });
      },
      sidewall: function (g) { P(g, 'M 318,705 C 304,560 310,425 352,345', '#2a2c31', 30); P(g, 'M 802,705 C 816,560 810,425 768,345', '#2a2c31', 30); },
      belts: function (g) {
        P(g, 'M 405,296 Q 560,286 715,296', '#8e959e', 9); P(g, 'M 405,296 Q 560,286 715,296', '#dfe3e8', 5, { 'stroke-dasharray': '4 4', 'stroke-linecap': 'butt' });
        P(g, 'M 414,283 Q 560,273 706,283', '#8e959e', 9); P(g, 'M 414,283 Q 560,273 706,283', '#dfe3e8', 5, { 'stroke-dasharray': '4 4', 'stroke-dashoffset': 4, 'stroke-linecap': 'butt' });
      },
      tread: function (g) {
        P(g, 'M 360,330 Q 380,262 450,256 Q 560,244 670,256 Q 740,262 760,330', '#1d1f23', 42);
        [450, 505, 560, 615, 670].forEach(function (x) { P(g, 'M ' + x + ',226 L ' + x + ',244', BG, 9, { 'stroke-linecap': 'butt' }); });
      },
      rim: function (g) {
        mk('path', { d: 'M 398,752 L 428,800 L 692,800 L 722,752 Z', fill: '#c9cfd6', stroke: '#7d8792', 'stroke-width': 4 }, g);
        P(g, 'M 322,690 L 322,742 L 372,744 L 398,752 L 428,800 L 692,800 L 722,752 L 748,744 L 798,742 L 798,690', '#8f98a2', 12);
        mk('rect', { x: 552, y: 800, width: 16, height: 40, rx: 4, fill: '#2a2c31' }, g);
      }
    };
    var LABEL = { liner: [560, 350], plies: [800, 470], bead: [420, 772], sidewall: [340, 560], belts: [560, 300], tread: [560, 222], rim: [560, 860] };

    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: BG }, svg);
      mk('rect', { x: 960, y: 0, width: 640, height: 1000, fill: '#dde3e8' }, svg);
      var t = mk('text', { x: 480, y: 985, 'text-anchor': 'middle', class: 'buildtire-lbl' }, svg); t.textContent = 'Build it here (a tire cut in half)';
      var t2 = mk('text', { x: 1280, y: 50, 'text-anchor': 'middle', class: 'buildtire-lbl' }, svg); t2.textContent = 'Parts';
      st.zone = mk('rect', { x: 30, y: 80, width: 900, height: 880, rx: 24, class: 'buildtire-zone' }, svg);
      /* faint outline of the finished tire, so they can see where things go */
      var ghost = mk('g', { transform: SEC, opacity: 0.12 }, svg);
      ['sidewall', 'tread'].forEach(function (k) { DRAW[k](ghost); });
      st.sec = mk('g', { transform: SEC }, svg);
      st.layer = {};
      ['rim', 'sidewall', 'plies', 'liner', 'belts', 'tread', 'bead'].forEach(function (k) { st.layer[k] = mk('g', { display: 'none' }, st.sec); });
      st.tags = mk('g', {}, svg);
      st.cards = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      var order = PARTS.slice().sort(function () { return Math.random() - 0.5; });
      st.card = {};
      order.forEach(function (p, i) { st.card[p.k] = mkCard(p.k, p.name, 990 + (i % 2) * 305, 80 + Math.floor(i / 2) * 290); });
    }
    function mkCard(k, name, x, y) {
      var g = mk('g', { class: 'buildtire-card', role: 'button', tabindex: 0, 'aria-label': name }, st.cards);
      mk('rect', { x: 0, y: 0, width: 285, height: 270, rx: 16, fill: '#fff', stroke: '#9aa4ae', 'stroke-width': 3 }, g);
      var mini = mk('g', { transform: 'translate(' + (142 - 560 * 0.4) + ',' + (20 - 220 * 0.4) + ') scale(0.4)' }, g);
      if (k === 'rim') mini.setAttribute('transform', 'translate(' + (142 - 560 * 0.4) + ',' + (-150) + ') scale(0.4)');
      DRAW[k](mini, true);
      var t = mk('text', { x: 142, y: 252, 'text-anchor': 'middle', class: 'buildtire-name' }, g); t.textContent = name;
      var c = { k: k, g: g, home: [x, y], x: x, y: y };
      place(c, x, y); cardDrag(c);
      return c;
    }
    function place(c, x, y) { c.x = x; c.y = y; c.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function goHome(c) { var f = [c.x, c.y]; animate(380, function (k) { var e = 1 - Math.pow(1 - k, 3); place(c, f[0] + (c.home[0] - f[0]) * e, f[1] + (c.home[1] - f[1]) * e); }); }
    function bounce(c) {
      var f = [c.x, c.y];
      animate(520, function (k) { var e = 1 - Math.pow(1 - k, 3), hop = Math.sin(k * Math.PI) * 90; place(c, f[0] + (c.home[0] - f[0]) * e, f[1] + (c.home[1] - f[1]) * e - hop); });
      F.tone(240, 0.12, 0.15, 'square'); setTimeout(function () { F.tone(180, 0.12, 0.12, 'square'); }, 110);
    }
    function cardDrag(c) {
      var grab = null;
      c.g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (c.k === 'rim' && st.phase !== 'mount') return;
        if (c.k !== 'rim' && st.phase !== 'build') return;
        ev.preventDefault(); F.audio(); var p = toSvg(ev); grab = [p.x - c.x, p.y - c.y]; c.start = [c.x, c.y];
        st.cards.appendChild(c.g); c.g.setPointerCapture(ev.pointerId); c.g.classList.add('drag'); svg.classList.add('dragging');
      });
      c.g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); place(c, p.x - grab[0], p.y - grab[1]); });
      function up(ev) {
        if (!grab) return;
        if (ev && ev.type === 'pointerup' && ev.clientX) { var pu = toSvg(ev); place(c, pu.x - grab[0], pu.y - grab[1]); }
        grab = null; c.g.classList.remove('drag'); svg.classList.remove('dragging');
        /* a tap (no real movement) works like Enter: try this layer */
        if (c.start && Math.hypot(c.x - c.start[0], c.y - c.start[1]) < 12) { place(c, c.start[0], c.start[1]); return drop(c); }
        if (c.x + 142 > 950) { goHome(c); return guide(); }
        drop(c);
      }
      c.g.addEventListener('pointerup', up); c.g.addEventListener('pointercancel', up);
      c.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy) { e.preventDefault(); drop(c); } });
    }
    function drop(c) {
      if (c.k === 'rim') return mountRim(c);
      if (st.phase !== 'build') return;
      var want = PARTS[st.n];
      if (c.k !== want.k) {
        oops(); bounce(c);
        var p = PARTS.filter(function (x) { return x.k === c.k; })[0];
        var why = SPECIAL[c.k + '>' + want.k] || ('The ' + p.name.toLowerCase() + ' come' + (/s$/.test(p.name) ? '' : 's') + ' later. ' + want.first);
        guide();
        return say('<b>✗ Not yet: ' + ui.esc(p.name) + '.</b> ' + ui.esc(why) + ' <div class="rightans">Next layer: <b>' + ui.esc(want.name) + '</b>.</div>', 'bad');
      }
      c.g.style.display = 'none';
      showLayer(c.k);
      if (c.k === 'bead') { st.layer.plies.innerHTML = ''; DRAW.plies(st.layer.plies, true); }
      st.n++; sfx.clip(); showStats();
      say('<b>✓ ' + ui.esc(want.name) + ':</b> ' + ui.esc(want.does), 'good');
      if (st.n === PARTS.length) {
        st.phase = 'mount'; guide();
        setTimeout(function () { mountPhase(); }, 900);
      } else guide();
    }
    function showLayer(k) {
      var g = st.layer[k]; g.setAttribute('display', '');
      g.animate([{ opacity: 0, transform: 'translateY(-30px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      var l = LABEL[k], pnt = [l[0] * 1.3 - 353, l[1] * 1.3 - 227];
      var name = k === 'rim' ? 'Wheel (rim)' : PARTS.filter(function (x) { return x.k === k; })[0].name;
      var t = mk('text', { x: pnt[0], y: pnt[1], 'text-anchor': 'middle', class: 'buildtire-tag' }, st.tags); t.textContent = name;
    }

    /* ---------- mounting ---------- */
    function mountPhase() {
      st.card.rim = mkCard('rim', 'Wheel (rim)', 1137, 380);
      act.innerHTML = '<button class="btn" id="buildtirelube">🧴 Lube the beads</button>';
      /* the same button inside the picture, under the wheel card */
      var lb = st.lubeBtn = mk('g', { class: 'buildtire-card', role: 'button', tabindex: 0, 'aria-label': 'Lube the beads', style: 'cursor:pointer' }, svg);
      mk('rect', { x: 1040, y: 700, width: 480, height: 84, rx: 42, fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 4 }, lb);
      mk('text', { x: 1280, y: 754, 'text-anchor': 'middle', class: 'buildtire-lbl' }, lb).textContent = '🧴 LUBE THE BEADS';
      function lube() {
        if (st.lubed) return; st.lubed = true; var hb = document.getElementById('buildtirelube'); if (hb) { hb.disabled = true; hb.textContent = '✓ Beads lubed'; } sfx.clip();
        if (st.lubeBtn) { st.lubeBtn.remove(); st.lubeBtn = null; }
        guide();
        st.layer.bead.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 700 });
        say('<b>✓ Beads lubed.</b> Tire lube lets the beads slide over the rim’s edge without tearing.', 'good');
      }
      document.getElementById('buildtirelube').onclick = lube;
      lb.addEventListener('click', lube);
      lb.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lube(); } });
      say('Now put the tire on the wheel. Lube the beads, then drag the wheel (rim) in.', '');
      guide();
    }
    function mountRim(c) {
      if (!st.lubed) {
        oops(); bounce(c);
        guide();
        return say('<b>✗ Dry beads.</b> Without lube, the bead grabs the rim’s edge and can tear, and then the tire won’t seal. <div class="rightans">Tap “Lube the beads” first.</div>', 'bad');
      }
      c.g.style.display = 'none'; showLayer('rim'); sfx.clip();
      F.noise(0.3, 0.15, 1500);
      say('<b>✓ On the wheel.</b> The beads sit on the rim’s bead seats. The low middle of the rim (the drop center) is what let the bead slip over the edge.', 'good');
      st.phase = 'inflate';

      act.innerHTML = '<div class="jprepgrid" style="width:100%"><button class="jprepbtn" id="buildtirecage">Put it in the safety cage, seat the beads at low pressure, then fill</button><button class="jprepbtn" id="buildtireover">Lean over the tire on the machine and fill it fast</button></div>';
      document.getElementById('buildtireover').onclick = burst;
      document.getElementById('buildtirecage').onclick = cage;
      guide();
    }
    function burst() {
      if (st.busy) return; st.busy = true; oops();
      F.explode(svg, st.fx, 480, 560, false);
      st.sec.animate([{ transform: SEC_T(0) }, { transform: SEC_T(-60) }, { transform: SEC_T(0) }], { duration: 500 });
      setTimeout(function () {
        st.busy = false;
        fb.innerHTML = '<div class="msg bad boommsg"><b>💥 BANG! The bead blew off the rim.</b> If a bead isn’t seated, or the rim or tire is damaged, the tire can burst apart with enough force to badly hurt or kill someone standing over it. <div class="rightans">Seat the beads at low pressure, then fill the tire inside the safety cage, and stand back.</div></div>' + ui.sayBtn('Bang! The bead blew off the rim. A tire can burst apart with enough force to badly hurt or kill someone standing over it. Seat the beads at low pressure, then fill the tire inside the safety cage, and stand back.', 'Read why');
        var b = document.getElementById('buildtireover'); if (b) { b.disabled = true; b.classList.add('no'); }
        guide();
      }, 1100);
    }
    function SEC_T(dy) { return 'translate(-353px,' + (-227 + dy) + 'px) scale(1.3)'; }
    function cage() {
      if (st.busy) return;
      for (var i = 0; i < 2; i++) setTimeout(function () { F.tone(700, 0.05, 0.2, 'square'); F.noise(0.08, 0.3, 4000); }, 200 + i * 260);
      say('<b>✓ Pop, pop!</b> Both beads snapped onto their seats at low pressure, safely inside the cage.', 'good');
      st.phase = 'fill';

      act.innerHTML = '<div class="jprepgrid" style="width:100%"><button class="jprepbtn" id="buildtiredoor">The pressure on the car’s door sticker</button><button class="jprepbtn" id="buildtiremax">The MAX pressure printed on the sidewall</button></div>';
      guide();
      document.getElementById('buildtiremax').onclick = function () { oops(); this.disabled = true; this.classList.add('no'); guide(); say('<b>✗ No.</b> The number on the sidewall is the most the tire can ever hold, not what to fill it to. <div class="rightans">Fill to the door sticker (the door jamb), with the tire cold.</div>', 'bad'); };
      document.getElementById('buildtiredoor').onclick = finish;
    }
    function finish() {
      st.phase = 'done';
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:buildtire', pct); if (!st.mistakes) ui.confetti();
      var html = '<b>🎉 You built a radial tire and mounted it!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>Inside to outside:</b> inner liner, body plies, beads (the plies wrap around them), sidewalls, steel belts, tread. Mount: lube the beads, onto the rim, seat the beads at low pressure in the safety cage, fill to the door sticker.</div>' +
        '<img class="buildtire-photo" src="img/diagrams/tire-cut.jpg" alt="A real tire cut open, showing its layers">' +
        '<div>A real tire cut open. Can you find the tread, the steel belts, the body plies, the inner liner, the sidewall and the bead wire?</div>';
      fb.innerHTML = '<div class="msg good">' + html + '</div>' + ui.sayBtn(plain(html), 'Read');
      act.innerHTML = '<button class="btn primary" id="buildtireagain">Do it again</button>';
      document.getElementById('buildtireagain').onclick = reset; guide();
    }
    function reset() {
      ui.stopTalk();
      st = { n: 0, mistakes: 0, phase: 'build', lubed: false, busy: false };
      build(); fb.innerHTML = ''; act.innerHTML = '';
      guide();
    }
    reset();
  };
})();
