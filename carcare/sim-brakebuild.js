/* asl.cool/carcare: "Build a disc brake" simulator, 2026-12-09.
   1) Listen (squealer tab) and measure three pads with a gauge; keep or replace (class rule: at least 1/8 inch, about 3 mm).
   2) Drag the parts onto the hub in order: rotor, caliper bracket, pads (wear-tab pad on the inner, piston side), caliper,
      slide pin bolts, wheel, lug nuts (pad job: the brake hose stays on the caliper, so no bleeding). The caliper piston must be pushed back with the C-clamp first.
   3) Tighten the lug nuts in a star pattern.  4) Test drive: hold the brake pedal; pressure goes pedal > booster > master cylinder >
      brake line > hose > caliper piston > pads > rotor; the rotor slows and heats up (it would glow only above about 900°F). Not pumping the pedal first = pedal to the floor.
   Bonus: build a drum brake.
   Pictures: her batch 18 brake sprites (img/sim/brake-*.png; anchors from carcare-images-18-brakes/anchors.json, "wheel space" 320 x 320,
   center 160,160). Parts with no sprite (bracket, wheel, lug nuts, C-clamp, cutaway, car) are drawn in the ART functions below. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'brakebuild', unit: 'brakes', icon: '🧩', title: 'Build a disc brake', sub: 'Check the pads, put the brake together, then test it.' });

(function () {
  var CSS = '.bb-item{cursor:grab}.bb-item.drag{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.3))}' +
    '.bb-item.sel{filter:drop-shadow(0 0 8px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
    '.sim .bb-lbl{font:700 22px system-ui,sans-serif;fill:#1d2230;pointer-events:none}.sim .bb-lbl.w{fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke}' +
    '.sim .bb-big{font:800 30px system-ui,sans-serif;fill:#1d2230;pointer-events:none}.sim .bb-read{font:800 26px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
    '.sim .bb-slot{fill:rgba(255,207,51,.18);stroke:#e0a800;stroke-width:4;stroke-dasharray:10 8}.sim .bb-slot.near{fill:rgba(255,207,51,.45);stroke-width:7}' +
    '.sim .bb-nut{cursor:pointer}.sim .bb-hit{fill:rgba(0,0,0,0);cursor:pointer}' +
    '.bb-pedalbtn{font:800 22px system-ui,sans-serif;padding:18px 28px;border-radius:14px;border:3px solid #b8322a;background:#3a1414;color:#ffd6d0;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.bb-pedalbtn.on{background:#b8322a;color:#fff;transform:translateY(3px)}' +
    '.bb-judge{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bb-judge .btn.ok{border-color:var(--good)}.bb-judge .btn.no{border-color:var(--bad)}';
  function addCss() { if (document.getElementById('bb-style')) return; var s = document.createElement('style'); s.id = 'bb-style'; s.textContent = CSS; document.head.appendChild(s); }
  var IMG = 'img/sim/brake-';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  CC.sims.brakebuild = function (box, ui) {
    addCss();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="bbstep"></div><div class="simstats" id="bbstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="bbsvg" viewBox="0 0 1600 1000" aria-label="Disc brake workbench"></svg></div>' +
      '<div id="bbfb" class="simfb"></div><div class="actions" id="bbact"></div>';
    var svg = document.getElementById('bbsvg'), stepEl = document.getElementById('bbstep'), fb = document.getElementById('bbfb'), act = document.getElementById('bbact'), stats = document.getElementById('bbstats');
    var st = { mistakes: 0 }, raf = null, keyH = null;

    /* ---------- little helpers ---------- */
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function bad(html, text) { st.mistakes++; showStats(); say('<b>✗ ' + html.split('|')[0] + '</b> ' + (html.split('|')[1] || ''), text, 'bad'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span>'; }
    function step(m, hot) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); nextOn(hot || []); }
    /* glow only what the student should touch now */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); els.forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function byId(id) { return document.getElementById(id); }
    function img(p, name, x, y, w, h, extra) { var a = { href: IMG + name + '.png', x: x, y: y, width: w, height: h }; for (var k in extra) a[k] = extra[k]; return mk('image', a, p); }
    function txt(p, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, class: cls || 'bb-lbl', 'text-anchor': anchor || 'middle' }, p); t.textContent = s; return t; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function hex(p, x, y, r, fill) { var pts = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; pts.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); } return mk('polygon', { points: pts.join(' '), fill: fill || '#c3c8cf', stroke: '#2a3038', 'stroke-width': 1.5 }, p); }
    function fit(g, cx, cy, mw, mh) { var b = g.getBBox(), s = Math.min(mw / b.width, mh / b.height, 1.3); g.setAttribute('transform', 'translate(' + (cx - (b.x + b.width / 2) * s) + ',' + (cy - (b.y + b.height / 2) * s) + ') scale(' + s + ')'); }
    function defs() {
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="bbsteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".45" stop-color="#9aa4ad"/><stop offset="1" stop-color="#d4d9de"/></linearGradient>' +
        '<linearGradient id="bbwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe4ea"/><stop offset="1" stop-color="#c9d0d8"/></linearGradient>';
    }
    function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = null; if (keyH) { document.removeEventListener('keydown', keyH.d); document.removeEventListener('keyup', keyH.u); keyH = null; } }
    var actx = null;
    function squeal() { var a = F.audio(); if (!a) return; var o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain(); o.type = 'sine'; o.frequency.value = 3150; l.frequency.value = 9; lg.gain.value = 70; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.07, a.currentTime + 0.1); g.gain.setValueAtTime(0.07, a.currentTime + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 1.6); o.connect(g); g.connect(a.destination); o.start(); l.start(); o.stop(a.currentTime + 1.7); l.stop(a.currentTime + 1.7); }
    function clunk() { F.tone(110, 0.18, 0.3, 'square'); F.noise(0.12, 0.3, 900); }
    function thud() { F.noise(0.6, 0.9, 380); F.tone(60, 0.5, 0.5, 'sine'); }

    /* ---------- ART: parts drawn in her 320 x 320 "wheel space" (hub and rotor centers at 160,160).
       Replace any of these with a picture later; keep the same wheel-space position. ---------- */
    var STUD = [0, 1, 2, 3, 4].map(function (k) { var a = (-90 + 72 * k) * Math.PI / 180; return [160 + 43.5 * Math.cos(a), 160 + 43.5 * Math.sin(a)]; });
    var ART = {
      shield: function (g) { mk('path', { d: 'M 120 300 L 140 330 L 180 330 L 200 300 Z', fill: '#3b414a' }, g); mk('circle', { cx: 160, cy: 160, r: 152, fill: '#30353d', stroke: '#22262c', 'stroke-width': 2 }, g); },
      hub: function (g) { img(g, 'hub', 0, 0, 320, 320); },
      rotor: function (g) { img(g, 'rotor', 0, 0, 320, 320); STUD.forEach(function (s) { mk('circle', { cx: s[0], cy: s[1], r: 5.5, fill: 'url(#bbsteel)', stroke: '#2a3038', 'stroke-width': 1.2 }, g); }); },
      bracket: function (g) {
        mk('path', { d: 'M 252 68 h 96 a 10 10 0 0 1 10 10 v 164 a 10 10 0 0 1 -10 10 h -96 a 10 10 0 0 1 -10 -10 v -164 a 10 10 0 0 1 10 -10 Z M 270 96 h 60 v 128 h -60 Z', 'fill-rule': 'evenodd', fill: '#626a74', stroke: '#2a3038', 'stroke-width': 2 }, g);
        hex(g, 346, 82, 8); hex(g, 346, 238, 8);
      },
      pad: function (g, tab, dx) {
        var p = mk('g', { transform: 'translate(' + (264 + (dx || 0)) + ',107) scale(.7)' }, g);
        img(p, 'pad-new', 0, 0, 104, 152);
        if (tab) mk('path', { d: 'M 66 24 L 66 8 L 100 8 L 106 18', fill: 'none', stroke: '#d9dde2', 'stroke-width': 5, 'stroke-linejoin': 'round' }, p);
      },
      caliper: function (g) { img(g, 'caliper', 238, 56, 125, 208); },
      bolts: function (g) { hex(g, 264, 85, 10, 'url(#bbsteel)'); hex(g, 264, 235, 10, 'url(#bbsteel)'); },
      hose: function (g) {
        mk('path', { d: 'M 334 -13 L 334 -60', fill: 'none', stroke: '#8d959e', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        img(g, 'hose', 0, 0, 230, 150, { transform: 'translate(338,120) rotate(-90) scale(.7) translate(-20,-144)' });
      },
      wheel: function (g) {
        mk('circle', { cx: 160, cy: 160, r: 216, fill: 'none', stroke: '#1d1f23', 'stroke-width': 40 }, g);
        mk('circle', { cx: 160, cy: 160, r: 228, fill: 'none', stroke: '#2c2f35', 'stroke-width': 3, 'stroke-dasharray': '6 9' }, g);
        mk('circle', { cx: 160, cy: 160, r: 190, fill: 'none', stroke: '#c9ced4', 'stroke-width': 14 }, g);
        mk('circle', { cx: 160, cy: 160, r: 182, fill: 'none', stroke: '#7d848d', 'stroke-width': 2 }, g);
        for (var k = 0; k < 5; k++) {
          var a = (-54 + 72 * k) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), px = -s, py = c, pts = [[58, 15], [184, 24], [184, -24], [58, -15]].map(function (q) { return (160 + c * q[0] + px * q[1]).toFixed(1) + ',' + (160 + s * q[0] + py * q[1]).toFixed(1); });
          mk('polygon', { points: pts.join(' '), fill: '#c3c8cf', stroke: '#6b727b', 'stroke-width': 2 }, g);
        }
        mk('circle', { cx: 160, cy: 160, r: 62, fill: '#b5bbc2', stroke: '#6b727b', 'stroke-width': 2 }, g);
        STUD.forEach(function (s) { mk('circle', { cx: s[0], cy: s[1], r: 8, fill: '#3a3f46' }, g); });
        mk('circle', { cx: 160, cy: 160, r: 18, fill: '#8d949c', stroke: '#5b626a', 'stroke-width': 2 }, g);
      },
      lug: function (g, x, y) { hex(g, x, y, 9, 'url(#bbsteel)'); mk('circle', { cx: x, cy: y, r: 3.5, fill: '#7d848d' }, g); },
      lugs: function (g) { STUD.forEach(function (s) { ART.lug(g, s[0], s[1]); }); },
      lugPile: function (g) { [[0, 0], [24, 4], [48, 0], [12, 22], [36, 22]].forEach(function (q) { ART.lug(g, q[0], q[1]); }); },
      boltPair: function (g) { img(g, 'caliper-bolt', 0, 0, 145, 48); img(g, 'caliper-bolt', 0, 56, 145, 48); },
      cclamp: function (g) { /* local: jaw opening around 0,0; screw comes from the right */
        mk('path', { d: 'M -60 -70 L 70 -70 Q 95 -70 95 -45 L 95 45 Q 95 70 70 70 L -60 70', fill: 'none', stroke: '#2d6cdf', 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        mk('rect', { x: -72, y: -84, width: 18, height: 52, rx: 4, fill: '#1f4fa8' }, g);
        var s = mk('g', { class: 'bb-screw' }, g);
        mk('rect', { x: -70, y: 22, width: 12, height: 0, fill: 'none' }, s);
        mk('rect', { x: 86, y: -8, width: 90, height: 16, rx: 3, fill: 'url(#bbsteel)', stroke: '#2a3038', 'stroke-width': 1.5 }, s);
        mk('rect', { x: 170, y: -36, width: 12, height: 72, rx: 5, fill: '#e0e3e7', stroke: '#2a3038', 'stroke-width': 1.5 }, s);
        mk('rect', { x: 60, y: -26, width: 14, height: 52, rx: 4, fill: '#9aa4ad', stroke: '#2a3038', 'stroke-width': 1.5 }, s);
        return s;
      },
      benchCaliper: function (g) { /* caliper face with its piston poking out of the piston housing (right side) */
        var p = mk('g', {}, g); img(p, 'caliper-piston', 60, 60, 110, 88);
        img(g, 'caliper', 0, 0, 125, 208);
        return p;
      },
      /* Cutaway through the caliper: rotor edge in the middle, pads on both sides, piston in the inner (left) leg.
         o = { pads: 'new'|'worn'|'none'|'in'|'out', caliper, piston (x of the piston face), outer (x of the outer pad face), glow 0..1, tab } */
      cut: function (g, o) {
        var lin = o.lining || 24;
        mk('rect', { x: -11, y: -55, width: 22, height: 150, rx: 3, fill: 'url(#bbsteel)', stroke: '#2a3038', 'stroke-width': 2 }, g);
        o.glowEl = mk('rect', { x: -11, y: -55, width: 22, height: 150, rx: 3, fill: '#ff6a1c', opacity: o.glow || 0 }, g);
        if (o.bracket) { mk('rect', { x: -66, y: 52, width: 132, height: 12, rx: 3, fill: '#626a74', stroke: '#2a3038', 'stroke-width': 1.5 }, g); }
        var pf = o.piston === undefined ? -11 : o.piston; /* inner pad face */
        if (o.padIn) {
          var ip = mk('g', {}, g); o.inPadEl = ip;
          mk('rect', { x: -lin - 8, y: -45, width: 8, height: 90, rx: 2, fill: '#5d646d', stroke: '#2a3038', 'stroke-width': 1.5 }, ip);
          mk('rect', { x: -lin, y: -40, width: lin, height: 80, rx: 2, fill: '#80756a', stroke: '#2a3038', 'stroke-width': 1.5 }, ip);
          if (o.tab) mk('path', { d: 'M ' + (-lin - 4) + ' -45 L ' + (-lin - 4) + ' -52 L -13 -52 L -13 -44', fill: 'none', stroke: '#c8cdd3', 'stroke-width': 3 }, ip);
          ip.setAttribute('transform', 'translate(' + pf + ',0)');
        }
        if (o.padOut) {
          var op = mk('g', {}, g); o.outPadEl = op;
          mk('rect', { x: lin, y: -45, width: 8, height: 90, rx: 2, fill: '#5d646d', stroke: '#2a3038', 'stroke-width': 1.5 }, op);
          mk('rect', { x: 0, y: -40, width: lin, height: 80, rx: 2, fill: '#80756a', stroke: '#2a3038', 'stroke-width': 1.5 }, op);
          op.setAttribute('transform', 'translate(' + (o.outer === undefined ? 11 : o.outer) + ',0)');
        }
        if (o.caliper) {
          var cg = mk('g', {}, g); o.calEl = cg;
          mk('path', { d: 'M -128 -96 L 84 -96 Q 92 -96 92 -88 L 92 50 L 48 50 L 48 -66 L -62 -66 L -62 50 L -128 50 Z', fill: '#c0392b', stroke: '#272e36', 'stroke-width': 2, opacity: 0.95 }, cg);
          mk('rect', { x: -120, y: -30, width: 58, height: 60, fill: '#3a2a1a' }, cg);
          o.fluidEl = mk('rect', { x: -120, y: -26, width: 10, height: 52, fill: '#d9a62e' }, cg);
          o.pisEl = img(cg, 'caliper-piston', 0, 0, 110, 88);
          mk('path', { d: 'M -128 -80 L -170 -80 L -170 -140', fill: 'none', stroke: o.hose ? '#182029' : 'none', 'stroke-width': 10, 'stroke-linecap': 'round' }, cg);
          o.setPiston = function (face) { var s = 0.5, c = face - lin - 8; o.pisEl.setAttribute('transform', 'translate(' + (c - 103 * s) + ',' + (-44 * s) + ') scale(' + s + ')'); o.fluidEl.setAttribute('width', Math.max(4, c - 92 * s + 120)); };
          o.setPiston(pf);
        }
      },
      car: function (g) {
        mk('path', { d: 'M 0 40 L 6 22 Q 10 14 22 13 L 44 12 L 60 0 Q 64 -2 70 -2 L 104 -2 Q 112 -2 118 6 L 128 14 L 144 17 Q 152 19 152 28 L 152 40 Z', fill: '#3b82d6', stroke: '#1d3f70', 'stroke-width': 2 }, g);
        mk('path', { d: 'M 64 3 L 86 3 L 86 13 L 54 13 Z M 92 3 L 106 3 Q 112 4 118 13 L 92 13 Z', fill: '#bfe3ff' }, g);
        [32, 122].forEach(function (x) { mk('circle', { cx: x, cy: 40, r: 11, fill: '#1d1f23' }, g); mk('circle', { cx: x, cy: 40, r: 5, fill: '#b5bbc2' }, g); });
      },
      cone: function (g, x, y) { mk('path', { d: 'M ' + (x - 16) + ' ' + y + ' L ' + (x - 5) + ' ' + (y - 46) + ' L ' + (x + 5) + ' ' + (y - 46) + ' L ' + (x + 16) + ' ' + y + ' Z', fill: '#ff7a1a', stroke: '#9a3c00', 'stroke-width': 2 }, g); mk('rect', { x: x - 12, y: y - 26, width: 24, height: 7, fill: '#fff' }, g); mk('rect', { x: x - 22, y: y - 4, width: 44, height: 6, rx: 2, fill: '#9a3c00' }, g); }
    };

    /* =========================================================== 1) INSPECT */
    function inspect() {
      stopLoop(); svg.innerHTML = ''; defs(); act.innerHTML = ''; fb.innerHTML = ''; ui.stopTalk();
      st = { mistakes: st.mistakes || 0, phase: 'listen' };
      st.mistakes = 0;
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#bbwall)' }, svg);
      txt(svg, 800, 60, 'The car squeals when it brakes. Check the pads.', 'bb-big');
      /* squeal demo: worn pad with its wear tab touching a spinning rotor */
      var sq = mk('g', { transform: 'translate(330,330)' }, svg);
      var rot = mk('g', { style: 'transform-box:fill-box;transform-origin:center' }, sq); img(rot, 'rotor', -200, -200, 400, 400);
      var pad = mk('g', { transform: 'translate(170,-60) scale(.9)' }, sq); img(pad, 'pad-new', 0, 0, 104, 152);
      mk('path', { d: 'M 66 24 L 66 4 L 30 4 L 22 14', fill: 'none', stroke: '#d9dde2', 'stroke-width': 6 }, pad);
      txt(svg, 330, 580, 'Old pad + wear tab', 'bb-lbl');
      var sqtxt = txt(svg, 520, 200, '', 'bb-big');
      var spin = mk('g', { class: 'bb-nut', tabindex: 0, role: 'button', 'aria-label': 'Spin the wheel' }, svg);
      mk('rect', { x: 230, y: 610, width: 200, height: 60, rx: 14, fill: '#2d6cdf' }, spin); txt(spin, 330, 650, '▶ Spin it', 'bb-read');
      function doSpin() {
        if (st.phase !== 'listen' && st.phase !== 'measure') return;
        F.audio(); squeal();
        if (!RM) rot.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }], { duration: 1600, easing: 'ease-out' });
        sqtxt.textContent = 'SQUEEEEAL!'; setTimeout(function () { sqtxt.textContent = ''; }, 1600);
        if (st.phase === 'listen') {
          st.phase = 'measure';
          say('<b>That squeal is the wear indicator.</b> A small metal <b>squealer tab</b> on the pad is built to scrape the rotor when the pad gets thin. It is a warning: check the pads now. (Some cars use an electrical sensor and a dash light instead.)',
            'That squeal is the wear indicator. A small metal squealer tab on the pad scrapes the rotor when the pad gets thin. It is a warning: check the pads now.', 'good');
          measure();
        }
      }
      spin.addEventListener('click', doSpin); spin.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doSpin(); } });
      step('Tap Spin it and listen to the brake.', [spin]);
    }
    var PADS = [{ k: 'new', mm: 12, inch: 'about 1/2 inch' }, { k: 'used', mm: 6, inch: 'about 1/4 inch' }, { k: 'worn', mm: 2, inch: 'about 1/16 inch' }];
    function measure() {
      var order = PADS.slice().sort(function () { return Math.random() - 0.5; }), slots = [];
      st.judged = 0; st.measured = 0;
      txt(svg, 1160, 150, 'Measure each pad’s lining (friction material)', 'bb-lbl');
      order.forEach(function (p, i) {
        var x = 780 + i * 270, y = 190, g = mk('g', {}, svg);
        img(g, 'thickness-' + p.k, x, y, 240, 120);
        txt(g, x + 120, y + 150, 'Pad ' + 'ABC'[i], 'bb-lbl');
        /* lining runs from x 32 to 32 + 4*mm in the sprite's 200-wide space */
        var cx = x + (32 + 2 * p.mm) * 1.2;
        var s = { p: p, x: cx, y: y + 60, name: 'Pad ' + 'ABC'[i], ring: mk('circle', { cx: cx, cy: y + 60, r: 60, class: 'tring' }, svg) };
        s.read = txt(svg, x + 120, y + 185, '', 'bb-lbl');
        slots.push(s);
      });
      txt(svg, 1160, 450, 'Class rule: pads need at least 1/8 inch (about 3 mm) of lining.', 'bb-lbl');
      /* the gauge */
      var home = [1160, 600], gz = mk('g', { class: 'bb-item', tabindex: 0, role: 'button', 'aria-label': 'Pad thickness gauge' }, svg);
      mk('rect', { x: -110, y: -16, width: 220, height: 32, rx: 6, fill: '#f5d547', stroke: '#6b5600', 'stroke-width': 2 }, gz);
      for (var t = 0; t <= 20; t++) mk('line', { x1: -100 + t * 10, y1: -16, x2: -100 + t * 10, y2: t % 5 ? -6 : 2, stroke: '#3d3200', 'stroke-width': 2 }, gz);
      mk('path', { d: 'M -110 -16 L -110 -50 L -96 -50 L -96 -16', fill: '#d9b400', stroke: '#6b5600', 'stroke-width': 2 }, gz);
      txt(gz, 0, 44, 'GAUGE (mm)', 'bb-lbl');
      function place(x, y) { gz.setAttribute('transform', 'translate(' + x + ',' + y + ')'); gz.x = x; gz.y = y; }
      place(home[0], home[1]);
      var grab = null;
      function drop(s) {
        s.ring.classList.add('used'); st.measured += s.done ? 0 : 1; s.done = true; sfx.click();
        s.read.textContent = s.p.mm + ' mm (' + s.p.inch + ')';
        place(home[0], home[1]);
        say('<b>' + s.name + ': ' + s.p.mm + ' mm</b> of lining, ' + s.p.inch + '.', s.name + ': ' + s.p.mm + ' millimeters, ' + s.p.inch + '.', '');
        if (st.measured === 3) judge(slots);
        else step('Drag the yellow gauge onto the next pad. ' + (3 - st.measured) + ' left.', [gz]);
      }
      gz.addEventListener('pointerdown', function (ev) { if (st.phase !== 'measure') return; ev.preventDefault(); var p = toSvg(ev); grab = [p.x - gz.x, p.y - gz.y, gz.x, gz.y]; gz.setPointerCapture(ev.pointerId); gz.classList.add('drag'); svg.classList.add('dragging'); });
      gz.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); place(p.x - grab[0], p.y - grab[1]); slots.forEach(function (s) { s.ring.classList.toggle('near', Math.hypot(s.x - gz.x, s.y - gz.y) < 110); }); });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; gz.classList.remove('drag'); svg.classList.remove('dragging'); slots.forEach(function (s) { s.ring.classList.remove('near'); });
        if (Math.hypot(gz.x - g0[2], gz.y - g0[3]) < 12) { var nx = slots.filter(function (s) { return !s.done; })[0]; if (nx) drop(nx); return; }
        var hit = slots.filter(function (s) { return Math.hypot(s.x - gz.x, s.y - gz.y) < 110; })[0];
        if (hit) drop(hit); else place(home[0], home[1]);
      }
      gz.addEventListener('pointerup', up); gz.addEventListener('pointercancel', up);
      gz.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var nx = slots.filter(function (s) { return !s.done; })[0]; if (nx) drop(nx); } });
      step('Drag the yellow gauge onto each pad’s lining.', [gz]);
    }
    function judge(slots) {
      st.phase = 'judge';
      act.innerHTML = slots.map(function (s, i) { return '<div class="bb-judge" data-i="' + i + '"><b style="min-width:150px">' + s.name + ' (' + s.p.mm + ' mm)</b><button class="btn" data-v="keep">✓ Still OK</button><button class="btn" data-v="replace">🔁 Replace</button></div>'; }).join('');
      function judgeStep() { step('Keep or replace? Tap a button for each pad below the picture.', [].slice.call(act.querySelectorAll('.bb-judge button:not([disabled])'))); }
      judgeStep();
      [].forEach.call(act.querySelectorAll('.bb-judge'), function (row) {
        var s = slots[+row.dataset.i];
        [].forEach.call(row.querySelectorAll('button'), function (b) {
          b.onclick = function () {
            var right = s.p.mm < 3.2 ? 'replace' : 'keep';
            if (b.dataset.v !== right) {
              b.classList.add('no');
              if (right === 'replace') return bad('Replace it.|' + s.p.mm + ' mm is thinner than 1/8 inch (about 3 mm). Thin pads squeal, then grind metal on metal and ruin the rotor. <div class="rightans">Under 1/8 inch: replace the pads.</div>', s.p.mm + ' millimeters is thinner than one eighth inch. Replace it. Thin pads grind metal on metal and ruin the rotor.');
              return bad('That one is still OK.|' + s.p.mm + ' mm is more than 1/8 inch (about 3 mm), so it has life left. <div class="rightans">Replace only when the lining is under 1/8 inch.</div>', s.p.mm + ' millimeters is more than one eighth inch, so it still has life left.');
            }
            [].forEach.call(row.querySelectorAll('button'), function (x) { x.disabled = true; }); b.classList.add('ok'); sfx.clip();
            st.judged++; if (st.judged < 3) judgeStep(); else step('Read the message below.');
            say('<b>✓ Right.</b> ' + s.name + ': ' + (right === 'replace' ? 'under 1/8 inch, replace it.' : 'more than 1/8 inch, still OK.'), 'Right. ' + (right === 'replace' ? 'Under one eighth inch, replace it.' : 'More than one eighth inch, still OK.'), 'good');
            if (st.judged === 3) setTimeout(function () {
              say('<b>✓ The squealing car’s pads are like the 2 mm one: worn out.</b> Time for new pads. We took the brake apart. Now put it back together with NEW pads.', 'The squealing car’s pads are worn out. Time for new pads. Now put the brake back together with new pads.', 'good');
              act.innerHTML = '<button class="btn primary" id="bbgo">🔧 Put the brake together</button>';
              document.getElementById('bbgo').onclick = build;
              step('Tap Put the brake together (below the picture).', [byId('bbgo')]);
            }, 700);
          };
        });
      });
    }

    /* =========================================================== 2) BUILD */
    var S = 1.9, C = [480, 500];
    function W(x, y) { return [C[0] + (x - 160) * S, C[1] + (y - 160) * S]; }
    var ORDER = ['rotor', 'bracket', 'pads', 'caliper', 'bolts', 'wheel', 'lugs'];
    var NEXT = {
      rotor: 'Drag the ROTOR onto the hub, over the wheel studs.',
      bracket: 'Drag the CALIPER BRACKET onto the hub.',
      pads: 'Drag each PAD into a yellow slot in the cutaway (inner or outer).',
      caliper: 'Drag the CALIPER onto the hub, over the pads.',
      bolts: 'Drag the SLIDE PIN BOLTS onto the hub to bolt the caliper down.',
      wheel: 'The brake is done. Drag the WHEEL onto the hub.',
      lugs: 'Drag the LUG NUTS onto the wheel.'
    };
    var WHY = {
      bracket: 'The bracket wraps around the rotor’s edge, so the rotor has to be on first. With the bracket on, the rotor can’t slide past it.',
      pads: 'Pads sit in the caliper bracket, so the bracket has to be bolted on first.',
      caliper: 'The caliper goes on OVER the pads. If it goes on first, the pads can’t get inside.',
      bolts: 'These bolts hold the caliper on, so the caliper has to be on first.',
      wheel: 'The wheel covers the whole brake. Finish the brake first, or you can’t reach it.',
      lugs: 'Lug nuts hold the wheel on. The wheel goes on first.',
      rotor: ''
    };
    var PARTS = [
      { id: 'rotor', name: 'Rotor', thumb: function (g) { img(g, 'rotor', 0, 0, 320, 320); } },
      { id: 'bracket', name: 'Caliper bracket', thumb: function (g) { ART.bracket(g); } },
      { id: 'padin', name: 'Pad + wear tab', pad: 'in', thumb: function (g) { ART.pad(g, true); } },
      { id: 'padout', name: 'Pad (no tab)', pad: 'out', thumb: function (g) { ART.pad(g, false); } },
      { id: 'caliper', name: 'Caliper (hose on)', thumb: function (g) { st.benchPiston = ART.benchCaliper(g); } },
      { id: 'bolts', name: 'Slide pin bolts', thumb: function (g) { ART.boltPair(g); } },
      { id: 'wheel', name: 'Wheel', thumb: function (g) { ART.wheel(g); } },
      { id: 'lugs', name: 'Lug nuts', thumb: function (g) { ART.lugPile(g); } },
      { id: 'clamp', name: 'C-clamp (tool)', tool: true, thumb: function (g) { ART.cclamp(g); } }
    ];
    var CUT = { x: 1275, y: 860, s: 1.15 };
    function build() {
      stopLoop(); svg.innerHTML = ''; defs(); act.innerHTML = ''; fb.innerHTML = ''; ui.stopTalk();
      var m = st.mistakes; st = { mistakes: m, phase: 'build', done: {}, compressed: false, items: {}, sel: null };
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#bbwall)' }, svg);
      /* assembly area */
      st.drop = mk('rect', { x: 10, y: 10, width: 930, height: 980, rx: 18, fill: '#d3d9e0', stroke: '#b3bcc6', 'stroke-width': 3 }, svg);
      txt(svg, 40, 50, 'THE HUB (front wheel, outside view)', 'bb-lbl', 'start');
      st.A = mk('g', { transform: 'translate(' + (C[0] - 160 * S) + ',' + (C[1] - 160 * S) + ') scale(' + S + ')', 'pointer-events': 'none' }, svg);
      st.L = {};
      ['shield', 'hub', 'rotor', 'bracket', 'padin', 'padout', 'caliper', 'bolts', 'hose', 'wheel', 'lugs'].forEach(function (k) { st.L[k] = mk('g', {}, st.A); });
      ART.shield(st.L.shield); ART.hub(st.L.hub);
      st.drop.addEventListener('click', function () { if (st.sel) { var it = st.sel; unsel(); dropItem(it, C[0], C[1]); } });
      /* bench */
      mk('rect', { x: 955, y: 10, width: 635, height: 690, rx: 18, fill: '#f4f5f7', stroke: '#b3bcc6', 'stroke-width': 3 }, svg);
      txt(svg, 980, 48, 'PARTS BENCH', 'bb-lbl', 'start');
      /* cutaway */
      mk('rect', { x: 955, y: 712, width: 635, height: 278, rx: 18, fill: '#f4f5f7', stroke: '#b3bcc6', 'stroke-width': 3 }, svg);
      txt(svg, 980, 748, 'CUTAWAY (cut through the caliper)', 'bb-lbl', 'start');
      txt(svg, 1105, 975, 'INNER (car side)', 'bb-lbl'); txt(svg, 1462, 975, 'OUTER (wheel side)', 'bb-lbl');
      st.cut = mk('g', { transform: 'translate(' + CUT.x + ',' + CUT.y + ') scale(' + CUT.s + ')' }, svg);
      st.slots = {
        in: { x: CUT.x - 40 * CUT.s, y: CUT.y, side: 'in' },
        out: { x: CUT.x + 40 * CUT.s, y: CUT.y, side: 'out' }
      };
      ['in', 'out'].forEach(function (k) {
        var s = st.slots[k];
        s.el = mk('rect', { x: s.x - 30, y: s.y - 58, width: 60, height: 116, rx: 8, class: 'bb-slot', opacity: 0 }, svg);
        s.el.addEventListener('click', function () { if (st.sel && st.sel.p.pad) { var it = st.sel; unsel(); dropItem(it, s.x, s.y); } });
      });
      drawCut();
      st.fx = mk('g', {}, svg);
      PARTS.forEach(function (p, i) {
        var col = i % 3, row = Math.floor(i / 3); if (p.id === 'clamp') { col = 1; row = 3; }
        var cx = 1060 + col * 212, cy = 120 + row * 160;
        var it = { p: p, home: [cx, cy], dx: 0, dy: 0 };
        it.g = mk('g', { class: 'bb-item', tabindex: 0, role: 'button', 'aria-label': p.name }, svg);
        mk('rect', { x: cx - 100, y: cy - 66, width: 200, height: 150, fill: 'rgba(0,0,0,0)' }, it.g);
        it.art = mk('g', {}, it.g); p.thumb(it.art); fit(it.art, cx, cy - 8, 175, 105);
        it.lbl = txt(it.g, cx, cy + 74, p.name, 'bb-lbl');
        st.items[p.id] = it; dragItem(it);
      });
      showBuildStep();
      say('Drag each part from the bench onto the hub, in the right order. (Or tap a part, then tap where it goes.)', 'Drag each part from the bench onto the hub, in the right order. Or tap a part, then tap where it goes.', '');
    }
    function nextPart() { for (var i = 0; i < ORDER.length; i++) { var k = ORDER[i]; if (k === 'pads' ? !(st.done.padin && st.done.padout) : !st.done[k]) return k; } return null; }
    function showBuildStep() {
      var n = nextPart(), I = st.items;
      showSlots(false);
      if (!n) return step('All parts are on.');
      if (n === 'caliper' && st.needClamp && !st.compressed) return step('Drag the C-clamp onto the caliper on the bench.', [I.clamp.g, I.caliper.g]);
      var hot = n === 'pads' ? [I.padin, I.padout].filter(function (it) { return !st.done[it.p.id]; }).map(function (it) { return it.g; }) : [I[n].g];
      step(NEXT[n], hot);
    }
    function drawCut() {
      st.cut.innerHTML = '';
      var d = st.done, o = { bracket: d.bracket, padIn: d.padin, padOut: d.padout, tab: true, caliper: d.caliper, hose: d.hose };
      if (!d.rotor) { mk('text', { x: 0, y: 0, 'text-anchor': 'middle', class: 'bb-lbl' }, st.cut).textContent = '(rotor not on yet)'; return; }
      o.piston = d.caliper ? -15 : -11; o.outer = d.caliper ? 15 : 11;
      ART.cut(st.cut, o);
    }
    function moveItem(it, x, y) { it.dx = x - it.home[0]; it.dy = y - it.home[1]; it.g.setAttribute('transform', 'translate(' + it.dx + ',' + it.dy + ')'); }
    function goHome(it) {
      var f = [it.dx, it.dy], t0 = performance.now();
      (function s(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); moveItem(it, it.home[0] + f[0] * (1 - e), it.home[1] + f[1] * (1 - e)); if (k < 1) requestAnimationFrame(s); })(t0);
    }
    function unsel() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; showSlots(false); }
    /* the pad slots stay visible for the whole pads step, so students can see where pads go */
    function showSlots(on) { if (st.slots) ['in', 'out'].forEach(function (k) { st.slots[k].el.setAttribute('opacity', on || (st.phase === 'build' && nextPart() === 'pads') ? 1 : 0); }); }
    function dragItem(it) {
      var grab = null;
      function pick() {
        if (st.sel === it) return unsel(); unsel(); st.sel = it; it.g.classList.add('sel');
        if (it.p.pad) showSlots(true);
        fb.innerHTML = '<div class="msg">' + ui.esc(it.p.name) + ' picked up. Now tap where it goes' + (it.p.tool ? ' (the caliper on the bench).' : it.p.pad ? ' (a slot in the cutaway).' : ' (the hub).') + '</div>';
      }
      it.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (st.sel && st.sel.p.tool && it.p.id === 'caliper') { var t = st.sel; unsel(); return useClamp(t); } pick(); } });
      it.g.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'build' || st.busy) return;
        if (st.sel && st.sel !== it && st.sel.p.tool && it.p.id === 'caliper') { var t = st.sel; unsel(); return useClamp(t); }
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - it.dx, p.y - it.dy, p.x, p.y]; it.g.classList.add('drag'); svg.appendChild(it.g); it.g.setPointerCapture(ev.pointerId);
        if (it.p.pad) showSlots(true);
      });
      it.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); moveItem(it, it.home[0] + p.x - grab[0], it.home[1] + p.y - grab[1]);
        if (it.p.pad) ['in', 'out'].forEach(function (k) { var s = st.slots[k]; s.el.classList.toggle('near', Math.hypot(s.x - p.x, s.y - p.y) < 46 || (Math.hypot(s.x - p.x, s.y - p.y) < 100 && Math.abs(s.x - p.x) <= Math.abs(st.slots[k === 'in' ? 'out' : 'in'].x - p.x))); });
      });
      function up(ev) {
        if (!grab) return; var p = toSvg(ev), g0 = grab; grab = null; it.g.classList.remove('drag');
        if (it.p.pad) ['in', 'out'].forEach(function (k) { st.slots[k].el.classList.remove('near'); });
        if (Math.hypot(p.x - g0[2], p.y - g0[3]) < 12) { moveItem(it, it.home[0], it.home[1]); if (!it.p.pad) showSlots(false); return pick(); }
        showSlots(false);
        dropItem(it, p.x, p.y);
      }
      it.g.addEventListener('pointerup', up); it.g.addEventListener('pointercancel', up);
    }
    function dropItem(it, x, y) {
      var p = it.p, n = nextPart();
      if (p.tool) {
        var cal = st.items.caliper;
        if (!st.done.caliper && Math.hypot(x - cal.home[0], y - cal.home[1]) < 120) return useClamp(it);
        goHome(it);
        return say('Use the C-clamp on the <b>caliper’s piston</b>, on the bench.', 'Use the C-clamp on the caliper’s piston, on the bench.', '');
      }
      var slot = null;
      if (p.pad) { var bd = 100; ['in', 'out'].forEach(function (k) { var s = st.slots[k], d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; slot = k; } }); }
      if (!p.pad && x > 945) return goHome(it);
      if (p.pad && !slot) {
        if (x > 945 && y < 700) return goHome(it);
        if (n === 'pads') { goHome(it); showSlots(true); setTimeout(function () { showSlots(false); }, 1600); return say('Pads go in the bracket, one on each side of the rotor. Drop the pad in a <b>slot in the cutaway</b> (inner or outer).', 'Pads go in the bracket, one on each side of the rotor. Drop the pad in a slot in the cutaway: inner or outer.', ''); }
      }
      var id = p.pad ? 'pads' : p.id;
      if (id !== n) {
        goHome(it);
        return bad('Not yet.|' + WHY[id] + ' <div class="rightans">Next: ' + ui.esc(NEXT[n]) + '</div>', 'Not yet. ' + WHY[id] + ' Next: ' + NEXT[n]);
      }
      if (p.pad) {
        if (p.pad !== slot) {
          goHome(it);
          if (p.pad === 'in') return bad('Wrong side.|The pad with the squealer tab has a correct side. On this brake it goes on the <b>inner</b> side (the piston side). On the wrong side the tab won’t work, and you get no squeal warning. <div class="rightans">Put the wear-tab pad in the INNER slot.</div>', 'Wrong side. The pad with the squealer tab has a correct side. On this brake it goes on the inner, piston side. On the wrong side the tab won’t work.');
          return bad('Wrong side.|The inner slot is for the pad with the wear tab. This plain pad goes on the <b>outer</b> side. <div class="rightans">Put this pad in the OUTER slot.</div>', 'Wrong side. The inner slot is for the pad with the wear tab. This plain pad goes on the outer side.');
        }
      }
      if (p.id === 'caliper' && !st.compressed) {
        st.busy = true; moveItem(it, C[0] + 200, C[1]);
        clunk(); it.g.animate([{ transform: 'translate(' + it.dx + 'px,0)' }, { transform: 'translate(' + (it.dx + 18) + 'px,0)' }, { transform: 'translate(' + it.dx + 'px,0)' }], { duration: 300, iterations: 2 });
        return setTimeout(function () {
          st.busy = false; goHome(it); st.needClamp = true; showBuildStep();
          bad('It won’t fit!|New pads are much thicker than the worn ones. The caliper’s piston is still pushed out from the old, thin pads, so the caliper can’t slide over the new pads. <div class="rightans">Drag the C-clamp onto the caliper on the bench to push the piston back in first.</div> (This is a front caliper. Many rear calipers need a special tool that screws the piston in, and cars with an electronic parking brake must be put in service mode first. Check the service manual.)', 'It won’t fit! New pads are thicker than the worn ones, and the piston is still pushed out. Use the C-clamp to push the piston back in first. This is a front caliper. Many rear calipers need a special tool that screws the piston in, and cars with an electronic parking brake must be put in service mode first. Check the service manual.');
        }, 650);
      }
      install(it, p.pad ? p.id : p.id);
    }
    function install(it, id) {
      it.g.style.display = 'none'; st.done[id] = true; sfx.clip();
      var g = st.L[id];
      if (id === 'padin') ART.pad(g, true, -6); else if (id === 'padout') ART.pad(g, false, 2); else ART[id](g);
      if (id === 'caliper') { st.done.hose = true; ART.hose(st.L.hose); } /* the hose never came off */
      if (!RM) g.animate([{ opacity: 0, transform: 'translate(0,-14px)' }, { opacity: 1, transform: 'translate(0,0)' }], { duration: 320, easing: 'ease-out' });
      drawCut();
      var good = {
        rotor: 'The rotor is on. It spins with the wheel.',
        bracket: 'The bracket is bolted on. It holds the pads and the caliper.',
        padin: 'Wear-tab pad on the inner (piston) side. Its tab will squeal when the pad gets thin.',
        padout: 'Outer pad is in. The caliper pulls it against the rotor’s other side.',
        caliper: 'The caliper slides over the new pads. Its piston will push the pads against the rotor. The brake hose stayed connected the whole time, so no air got into the brakes and you don’t have to bleed them. (While it’s off, hang the caliper with a wire. Never let it hang by its hose.)',
        bolts: 'Slide pin bolts in. This is a floating caliper: it slides on these pins.',
        wheel: 'Wheel on.',
        lugs: 'Lug nuts on, hand tight.'
      }[id];
      say('<b>✓</b> ' + good, good, 'good');
      if (id === 'lugs') return starPhase();
      showBuildStep();
    }
    function useClamp(it) {
      if (st.compressed) { goHome(it); return say('The piston is already pushed in.', 'The piston is already pushed in.', ''); }
      st.busy = true; var cal = st.items.caliper;
      it.g.style.display = 'none';
      var tool = mk('g', { transform: 'translate(' + (cal.home[0] + 52) + ',' + (cal.home[1] - 8) + ') scale(.55)' }, svg);
      var screw = ART.cclamp(tool);
      F.tone(300, 0.08, 0.15, 'square');
      var t0 = performance.now();
      (function s(now) {
        var k = Math.min(1, (now - t0) / 1400);
        screw.setAttribute('transform', 'translate(' + (-60 * k) + ',0)');
        st.benchPiston.setAttribute('transform', 'translate(' + (-44 * k) + ',0)');
        if (k < 1) return requestAnimationFrame(s);
        setTimeout(function () { tool.remove(); goHome(it); it.g.style.display = 'none'; }, 500);
        st.compressed = true; st.busy = false; sfx.click(); showBuildStep();
        say('<b>✓ Piston pushed back.</b> New pads are thicker than worn ones, so the piston has to go back into the caliper to make room. That pushes fluid back up into the master cylinder reservoir (watch that it doesn’t overflow).',
          'Piston pushed back. New pads are thicker, so the piston has to go back in to make room. That pushes fluid back up into the master cylinder reservoir.', 'good');
      })(t0);
    }
    /* star pattern on the lug nuts */
    function starPhase() {
      st.phase = 'star'; st.star = [];
      st.nuts = [];
      step('Tap the lug nuts in a STAR pattern: skip one each time.');
      say('Tap the lug nuts in a <b>star pattern</b>: skip one each time.', 'Tap the lug nuts in a star pattern: skip one each time.', '');
      st.nuts = STUD.map(function (s, i) {
        var q = W(s[0], s[1]), g = mk('g', { class: 'bb-nut', tabindex: 0, role: 'button', 'aria-label': 'Lug nut ' + (i + 1) }, svg);
        var ring = mk('circle', { cx: q[0], cy: q[1], r: 30, fill: 'rgba(255,207,51,.25)', stroke: '#e0a800', 'stroke-width': 4 }, g);
        var t = txt(g, q[0], q[1] + 9, '', 'bb-read');
        function tap() { tapNut(i, ring, t); }
        g.addEventListener('click', tap); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
        return { ring: ring, t: t, g: g };
      });
      nextOn(st.nuts.map(function (n) { return n.g; }));
    }
    function tapNut(i, ring, t) {
      if (st.phase !== 'star' || st.star.indexOf(i) >= 0) return;
      var last = st.star[st.star.length - 1];
      if (st.star.length && !(((last + 2) % 5 === i) || ((last + 3) % 5 === i))) {
        ring.animate([{ fill: 'rgba(242,102,139,.7)' }, { fill: 'rgba(255,207,51,.25)' }], { duration: 600 });
        return bad('Not a star.|Going around in a circle can pull the wheel on crooked, and uneven tightness can warp the rotor. Skip one nut each time, across the wheel. <div class="rightans">Tap the nut across from the last one (skip the one next to it).</div>', 'Not a star. Going around in a circle can pull the wheel on crooked. Skip one nut each time, across the wheel.');
      }
      st.star.push(i); F.tone(500 + st.star.length * 80, 0.08, 0.2, 'square');
      ring.setAttribute('fill', 'rgba(62,207,142,.6)'); ring.setAttribute('stroke', '#1f8a5a'); t.textContent = st.star.length;
      if (st.star.length < 5) nextOn(st.nuts.filter(function (n, k) { return st.star.indexOf(k) < 0; }).map(function (n) { return n.g; }));
      if (st.star.length === 5) {
        say('<b>✓ Star pattern!</b> In the shop you finish with a torque wrench, set to the car’s spec. Now test the brakes.', 'Star pattern! In the shop you finish with a torque wrench, set to the car’s spec. Now test the brakes.', 'good');
        act.innerHTML = '<button class="btn primary" id="bbtest">🚗 Test the brakes</button>';
        document.getElementById('bbtest').onclick = test;
        step('Tap Test the brakes (below the picture).', [byId('bbtest')]);
      }
    }

    /* =========================================================== 3) TEST */
    var R = { x: 1250, y: 560, s: 1.6 }, PIV = [230, 250], PS = 1.2;
    function test() {
      stopLoop(); svg.innerHTML = ''; defs(); act.innerHTML = ''; fb.innerHTML = ''; ui.stopTalk();
      var m = st.mistakes; st = { mistakes: m, phase: 'park', gap: 1, speed: 0, pos: 60, heat: 0, pedal: 0, pressure: 0, down: false, stroke: 0, pumps: 0, ang: 0, floorMsg: false, driving: false };
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#bbwall)' }, svg);
      /* road strip */
      mk('rect', { x: 0, y: 0, width: 1600, height: 170, fill: '#bfe3ff' }, svg);
      mk('rect', { x: 0, y: 110, width: 1600, height: 60, fill: '#4a4f57' }, svg);
      for (var i = 0; i < 16; i++) mk('rect', { x: i * 100 + 20, y: 138, width: 50, height: 5, fill: '#f5f5f0' }, svg);
      st.cones = mk('g', {}, svg); [1480, 1520, 1560].forEach(function (x) { ART.cone(st.cones, x, 150); });
      st.carG = mk('g', {}, svg); ART.car(st.carG);
      /* pedal, booster, master cylinder (her sprites) */
      st.pedalG = mk('g', {}, svg); img(st.pedalG, 'pedal', 0, 0, 140, 250);
      st.rod = mk('line', { stroke: '#8d959e', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
      img(svg, 'booster', 330, 222, 180, 180);
      st.mcX = 500; img(svg, 'master-cylinder', st.mcX, 210, 300, 160);
      /* brake line (steel) and pressure highlight */
      var lineD = 'M 790 309 L 1000 309 L 1000 220 L ' + (R.x + (334 - 160) * R.s) + ' 220 L ' + (R.x + (334 - 160) * R.s) + ' ' + (R.y + (-13 - 160) * R.s);
      mk('path', { d: lineD, fill: 'none', stroke: '#8d959e', 'stroke-width': 9, 'stroke-linejoin': 'round' }, svg);
      st.press = mk('path', { d: lineD, fill: 'none', stroke: '#ffb21c', 'stroke-width': 9, 'stroke-linejoin': 'round', opacity: 0 }, svg);
      /* rotor + caliper at the wheel */
      var Rg = mk('g', { transform: 'translate(' + (R.x - 160 * R.s) + ',' + (R.y - 160 * R.s) + ') scale(' + R.s + ')' }, svg);
      ART.shield(Rg); st.spin = mk('g', {}, Rg); ART.hub(st.spin); ART.rotor(st.spin);
      st.glow = img(Rg, 'heat-glow', 160 - 153, 160 - 153, 306, 306, { opacity: 0 });
      ART.bracket(Rg); ART.pad(Rg, true, -6); ART.pad(Rg, false, 2); ART.caliper(Rg); ART.bolts(Rg); ART.hose(Rg);
      st.speedT = txt(svg, R.x, 900, '0 mph', 'bb-big');
      /* cutaway */
      mk('rect', { x: 30, y: 600, width: 780, height: 390, rx: 18, fill: '#f4f5f7', stroke: '#b3bcc6', 'stroke-width': 3 }, svg);
      txt(svg, 55, 640, 'CUTAWAY: inside the caliper', 'bb-lbl', 'start');
      var cg = mk('g', { transform: 'translate(470,790) scale(1.55)' }, svg);
      st.cut = { padIn: true, padOut: true, tab: true, caliper: true, hose: true, bracket: true, piston: -26, outer: 16 };
      ART.cut(cg, st.cut);
      txt(svg, 420, 975, 'Red = caliper · gold = brake fluid · gray bar = rotor · brown = pad lining', 'bb-lbl');
      txt(svg, 215, 800, 'piston →', 'bb-lbl');
      [['Brake pedal', 150, 540], ['Booster', 420, 430], ['Master cylinder', 650, 400], ['Brake line (steel)', 1110, 205], ['Hose (rubber)', 1400, 265], ['Caliper', 1555, 760], ['Rotor', 1250, 830]].forEach(function (l) { txt(svg, l[1], l[2], l[0], 'bb-lbl w'); });
      /* pedal hit area */
      var ph = mk('rect', { x: 120, y: 380, width: 180, height: 160, class: 'bb-hit', role: 'button', 'aria-label': 'Brake pedal' }, svg);
      ph.addEventListener('pointerdown', function (e) { e.preventDefault(); press(true); ph.setPointerCapture(e.pointerId); });
      ph.addEventListener('pointerup', function () { press(false); }); ph.addEventListener('pointercancel', function () { press(false); });
      act.innerHTML = '<button class="bb-pedalbtn" id="bbped">🦶 BRAKE (press and hold)</button><button class="btn primary" id="bbdrive">▶ Drive</button>';
      var pb = document.getElementById('bbped');
      pb.addEventListener('pointerdown', function (e) { e.preventDefault(); pb.setPointerCapture(e.pointerId); press(true); });
      pb.addEventListener('pointerup', function () { press(false); }); pb.addEventListener('pointercancel', function () { press(false); }); pb.addEventListener('lostpointercapture', function () { press(false); });
      pb.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(true); } });
      pb.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(false); } });
      document.getElementById('bbdrive').onclick = drive;
      step('Pump the brake pedal a few times, then tap Drive below the picture.', [st.pedalG, byId('bbped'), byId('bbdrive')]);
      say('You’re in the driver’s seat. Use the <b>BRAKE</b> button (hold it down) and the <b>Drive</b> button. Watch the cutaway.', 'You’re in the driver’s seat. Use the brake button, hold it down, and the drive button. Watch the cutaway.', '');
      st.t = performance.now(); raf = requestAnimationFrame(frame);
    }
    function press(on) {
      if (st.phase === 'crash' || st.phase === 'stopped') return;
      if (on === st.down) return;
      st.down = on; var b = document.getElementById('bbped'); if (b) b.classList.toggle('on', on);
      if (on) { F.audio(); st.stroke = 0.5; st.pressT = 0; st.floored = st.gap > 0.01; if (st.gap > 0.01) F.noise(0.5, 0.12, 2500); return; }
      /* released */
      if (!st.driving && st.pressT > 0.15) {
        st.pumps++;
        if (st.gap > 0.01) say('<b>The pedal sank almost to the floor.</b> The piston is moving back out toward the new pads. Keep pumping.', 'The pedal sank almost to the floor. The piston is moving back out toward the new pads. Keep pumping.', '');
        else if (!st.firm) { st.firm = true; say('<b>✓ Firm pedal.</b> The pads are touching the rotor now. That’s why you <b>pump the brakes before driving</b> after a pad job. Now press Drive.', 'Firm pedal. The pads are touching the rotor now. That is why you pump the brakes before driving after a pad job. Now press Drive.', 'good'); step('Firm pedal. Now tap Drive, below the picture.', [byId('bbdrive')]); }
      }
      if (st.driving && st.floored && !st.floorMsg) floorMistake();
    }
    function floorMistake() {
      st.floorMsg = true;
      bad('The pedal went to the floor!|You pushed the piston back to fit the new pads, so the first push only moves the piston out to the pads. Nothing squeezed the rotor. <div class="rightans">After a pad job, <b>pump the brakes before driving</b> until the pedal is firm.</div>', 'The pedal went to the floor! You pushed the piston back for the new pads, so the first push only moves it out to the pads. After a pad job, pump the brakes before driving until the pedal is firm.');
    }
    function drive() {
      if (st.driving || st.phase === 'crash') return;
      st.driving = true; st.phase = 'cruise'; st.speed = 25; sfx.vroom();
      document.getElementById('bbdrive').disabled = true;
      step('Rolling! Press and HOLD the brake pedal to stop before the cones.', [st.pedalG, byId('bbped')]);
    }
    function frame(now) {
      var dt = Math.min(0.05, (now - st.t) / 1000); st.t = now;
      if (st.down) {
        st.pressT += dt;
        if (st.gap > 0.001 && st.stroke > 0) { var mv = Math.min(st.gap, st.stroke, dt * 0.9); st.gap -= mv; st.stroke -= mv; }
        var floor = st.gap > 0.001;
        st.pedal += ((floor ? 1 : 0.42) - st.pedal) * Math.min(1, dt * 7);
        st.pressure += ((floor ? 0 : 1) - st.pressure) * Math.min(1, dt * 6);
      } else {
        st.pedal += (0 - st.pedal) * Math.min(1, dt * 8);
        st.pressure += (0 - st.pressure) * Math.min(1, dt * 9);
      }
      if (st.driving && st.phase !== 'crash' && st.phase !== 'stopped') {
        var dec = st.pressure * 15;
        if (dec > 0) { st.speed = Math.max(0, st.speed - dec * dt); st.heat = Math.min(1, st.heat + st.pressure * st.speed * dt * 0.02); }
        st.pos += st.speed * 6.5 * dt;
        if (st.speed <= 0.05) { st.speed = 0; return stopped(); }
        if (st.pos >= 1320) return crash();
      }
      st.heat = Math.max(0, st.heat - dt * 0.03);
      st.ang = (st.ang + st.speed * dt * 40) % 360;
      /* draw */
      st.carG.setAttribute('transform', 'translate(' + st.pos + ',112)');
      var a = -st.pedal * 22;
      st.pedalG.setAttribute('transform', 'translate(' + PIV[0] + ',' + PIV[1] + ') rotate(' + a + ') scale(' + PS + ') translate(-92,-22)');
      var r = a * Math.PI / 180, px = -15 * PS, py = 46 * PS, rx = PIV[0] + px * Math.cos(r) - py * Math.sin(r), ry = PIV[1] + px * Math.sin(r) + py * Math.cos(r);
      st.rod.setAttribute('x1', rx); st.rod.setAttribute('y1', ry); st.rod.setAttribute('x2', 420); st.rod.setAttribute('y2', 312);
      st.press.setAttribute('opacity', (st.pressure * 0.95).toFixed(2));
      st.spin.setAttribute('transform', 'rotate(' + st.ang.toFixed(1) + ' 160 160)');
      var glowK = Math.max(0, Math.min(1, (80 + st.heat * 520 - 900) / 300)); /* a real rotor only starts to glow dull red at about 900°F */
      st.glow.setAttribute('opacity', glowK.toFixed(2));
      if (st.cut.glowEl) st.cut.glowEl.setAttribute('opacity', (glowK * 0.8).toFixed(2));
      var face = -11 - st.gap * 15 - (1 - st.pressure) * 1.5;
      st.cut.setPiston(face); st.cut.inPadEl.setAttribute('transform', 'translate(' + face + ',0)');
      st.cut.outPadEl.setAttribute('transform', 'translate(' + (11 + (1 - st.pressure) * 4) + ',0)');
      st.speedT.textContent = Math.round(st.speed) + ' mph' + (st.heat > 0.15 ? '   🔥 rotor ' + Math.round(80 + st.heat * 520) + '°F' : '');
      raf = requestAnimationFrame(frame);
    }
    function crash() {
      st.phase = 'crash'; stopLoop(); thud(); sfx.click();
      var wrap = svg.closest('.simwrap'); if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      [].forEach.call(st.cones.children, function (c, i) { c.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(' + (40 + i * 20) + 'px,-' + (60 + i * 30) + 'px) rotate(' + (90 + i * 60) + 'deg)', opacity: 0.2 }], { duration: 700, fill: 'forwards' }); });
      var t = txt(svg, 1380, 90, 'CRUNCH!', 'boomtxt'); t.setAttribute('style', 'font-size:70px');
      step('CRUNCH! Watch.');
      var html, text;
      if (st.floored || st.floorMsg || st.gap > 0.01) {
        if (!st.floorMsg) st.mistakes++;
        html = '<b>💥 CRUNCH! The pedal went to the floor.</b> You pushed the piston back to fit the new pads. The first push on the pedal only moved the piston back out to the pads, so nothing squeezed the rotor. <div class="rightans">After a pad job, <b>pump the brake pedal until it’s firm before you drive.</b></div>';
        text = 'Crunch! The pedal went to the floor. You pushed the piston back for the new pads, so the first push only moved it back out to the pads. After a pad job, pump the brake pedal until it is firm before you drive.';
      } else {
        st.mistakes++;
        html = '<b>💥 CRUNCH! You didn’t stop in time.</b> <div class="rightans">Press and HOLD the brake as soon as the car is rolling.</div>';
        text = 'Crunch! You didn’t stop in time. Press and hold the brake as soon as the car is rolling.';
      }
      showStats();
      setTimeout(function () {
        fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(text, 'Read why');
        act.innerHTML = '<button class="btn primary" id="bbagain">Try the test again</button>';
        document.getElementById('bbagain').onclick = test;
        step('Read why, then tap Try the test again.', [byId('bbagain')]);
      }, 800);
    }
    function stopped() {
      st.phase = 'stopped'; stopLoop(); step('Stopped! Read the message below.');
      st.speedT.textContent = '0 mph   🔥 rotor ' + Math.round(80 + st.heat * 520) + '°F';
      if (st.floored && !st.floorMsg) floorMistake();
      setTimeout(done, st.floorMsg ? 2500 : 200);
    }
    function done() {
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:brakebuild', pct); if (!st.mistakes) ui.confetti();
      if (!st.floorMsg) fb.innerHTML = '';
      fb.innerHTML += '<div class="msg good"><b>🎉 Stopped! The rotor is hot.</b> Friction between the pads and the rotor turned the car’s <b>kinetic energy</b> (motion) into <b>heat</b>. Mistakes: ' + st.mistakes + '. <div class="rightans"><b>The order:</b> listen for the squeal and measure the pads (replace under 1/8 inch). Rotor over the studs, bracket, pads (wear-tab pad on the inner side), push the piston back with a C-clamp, caliper over the pads (its hose never comes off, so no bleeding needed), slide pin bolts, wheel, lug nuts in a star pattern. Pump the pedal until it’s firm before you drive. Pressure path: pedal, booster, master cylinder, brake lines, hose, caliper piston, pads, rotor.</div></div>' +
        ui.sayBtn('Stopped! Friction between the pads and rotor turned the car’s kinetic energy into heat. The order: listen for the squeal and measure the pads. Rotor, bracket, pads with the wear tab pad on the inner side, push the piston back with a C-clamp, caliper with its hose still connected, slide pin bolts, wheel, lug nuts in a star pattern. Pump the pedal before you drive.', 'Read');
      act.innerHTML = '<button class="btn primary" id="bbredo">Do it again</button><button class="btn" id="bbdrum">🥁 Bonus: build a drum brake</button>';
      document.getElementById('bbredo').onclick = function () { st.mistakes = 0; inspect(); };
      document.getElementById('bbdrum').onclick = drum;
      step('Read your results, or tap Do it again or the Bonus.', [byId('bbredo'), byId('bbdrum')]);
    }

    /* =========================================================== BONUS: drum brake */
    var DS = 2.4, DC = [480, 500];
    var DPARTS = [
      { id: 'backing', name: 'Backing plate', art: function (g) { img(g, 'backing-plate', 0, 0, 320, 320); } },
      { id: 'wcyl', name: 'Wheel cylinder', art: function (g) { img(g, 'wheel-cylinder', 112, 18, 96, 36); } },
      { id: 'shoel', name: 'Brake shoe (left)', shoe: 1, art: function (g) { img(g, 'shoe-left', 8, 10, 160, 300); } },
      { id: 'shoer', name: 'Brake shoe (right)', shoe: 1, art: function (g) { img(g, 'shoe-right', 152, 10, 160, 300); } },
      { id: 'springt', name: 'Return spring (top)', art: function (g) { img(g, 'return-spring', 107, 58, 105, 22); } },
      { id: 'adjust', name: 'Star adjuster', art: function (g) { img(g, 'star-adjuster', 105, 262, 110, 30); } },
      { id: 'springb', name: 'Return spring (bottom)', art: function (g) { img(g, 'return-spring', 107, 236, 105, 22); } },
      { id: 'drum', name: 'Drum', art: function (g) { img(g, 'drum', 0, 0, 320, 320); } }
    ];
    var DORDER = ['backing', 'wcyl', 'shoes', 'springt', 'adjust', 'springb', 'drum'];
    var DNEXT = { backing: 'Drag the BACKING PLATE onto the wheel first.', wcyl: 'Drag the WHEEL CYLINDER onto the wheel (it goes at the top).', shoes: 'Drag both BRAKE SHOES onto the wheel.', springt: 'Drag the top RETURN SPRING onto the wheel.', adjust: 'Drag the STAR ADJUSTER onto the wheel (bottom, between the shoes).', springb: 'Drag the bottom RETURN SPRING onto the wheel.', drum: 'Drag the DRUM onto the wheel, over everything.' };
    var DWHY = {
      wcyl: 'The wheel cylinder bolts to the backing plate, so the plate goes on first.',
      shoes: 'The shoe tips rest against the wheel cylinder’s pistons. Plate first, then the wheel cylinder, then the shoes.',
      springt: 'Return springs hook between the two shoes. Both shoes have to be in place first.',
      adjust: 'The star adjuster sits between the bottoms of the two shoes, so the shoes go in first.',
      springb: 'This spring holds the shoes against the star adjuster. Put the adjuster in first.',
      drum: 'The drum covers everything. Build the inside first, or you can’t reach it.'
    };
    function drum() {
      stopLoop(); svg.innerHTML = ''; defs(); act.innerHTML = ''; fb.innerHTML = ''; ui.stopTalk();
      st = { mistakes: 0, phase: 'drum', done: {}, sel: null };
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#bbwall)' }, svg);
      var area = mk('rect', { x: 10, y: 10, width: 930, height: 980, rx: 18, fill: '#d3d9e0', stroke: '#b3bcc6', 'stroke-width': 3 }, svg);
      txt(svg, 40, 50, 'REAR WHEEL (drum brake)', 'bb-lbl', 'start');
      mk('rect', { x: 955, y: 10, width: 635, height: 980, rx: 18, fill: '#f4f5f7', stroke: '#b3bcc6', 'stroke-width': 3 }, svg);
      txt(svg, 980, 48, 'PARTS BENCH', 'bb-lbl', 'start');
      st.A = mk('g', { transform: 'translate(' + (DC[0] - 160 * DS) + ',' + (DC[1] - 160 * DS) + ') scale(' + DS + ')' }, svg);
      st.L = {}; DPARTS.forEach(function (p) { st.L[p.id] = mk('g', {}, st.A); });
      st.items = {};
      area.addEventListener('click', function () { if (st.sel) { var it = st.sel; st.sel.g.classList.remove('sel'); st.sel = null; dDrop(it); } });
      DPARTS.slice().sort(function () { return Math.random() - 0.5; }).forEach(function (p, i) {
        var cx = 1110 + (i % 2) * 320, cy = 140 + Math.floor(i / 2) * 225, it = { p: p, home: [cx, cy], dx: 0, dy: 0 };
        it.g = mk('g', { class: 'bb-item', tabindex: 0, role: 'button', 'aria-label': p.name }, svg);
        mk('rect', { x: cx - 150, y: cy - 90, width: 300, height: 200, fill: 'rgba(0,0,0,0)' }, it.g);
        it.art = mk('g', {}, it.g); p.art(it.art); fit(it.art, cx, cy - 10, 240, 150);
        txt(it.g, cx, cy + 95, p.name, 'bb-lbl');
        st.items[p.id] = it;
        var grab = null;
        it.g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dDrop(it); } });
        it.g.addEventListener('pointerdown', function (ev) { if (st.phase !== 'drum') return; ev.preventDefault(); var q = toSvg(ev); grab = [q.x - it.dx, q.y - it.dy, q.x, q.y]; it.g.classList.add('drag'); svg.appendChild(it.g); it.g.setPointerCapture(ev.pointerId); });
        it.g.addEventListener('pointermove', function (ev) { if (!grab) return; var q = toSvg(ev); moveItem(it, it.home[0] + q.x - grab[0], it.home[1] + q.y - grab[1]); });
        function up(ev) {
          if (!grab) return; var q = toSvg(ev), g0 = grab; grab = null; it.g.classList.remove('drag');
          if (Math.hypot(q.x - g0[2], q.y - g0[3]) < 12) { moveItem(it, it.home[0], it.home[1]); if (st.sel) st.sel.g.classList.remove('sel'); st.sel = it; it.g.classList.add('sel'); return; }
          if (q.x < 945) dDrop(it); else goHome(it);
        }
        it.g.addEventListener('pointerup', up); it.g.addEventListener('pointercancel', up);
      });
      dStep();
      say('Bonus round: build a <b>drum brake</b>. Many smaller cars and trucks still use drums on the rear; most new cars have discs on all four wheels. Drag the parts onto the wheel in order.', 'Bonus round: build a drum brake. Many smaller cars and trucks still use drums on the rear; most new cars have discs on all four wheels. Drag the parts onto the wheel in order.', '');
    }
    function dNext() { for (var i = 0; i < DORDER.length; i++) { var k = DORDER[i]; if (k === 'shoes' ? !(st.done.shoel && st.done.shoer) : !st.done[k]) return k; } return null; }
    function dStep() {
      var n = dNext(), I = st.items;
      if (!n) return step('Drum brake built!');
      step(DNEXT[n], n === 'shoes' ? [I.shoel, I.shoer].filter(function (it) { return !st.done[it.p.id]; }).map(function (it) { return it.g; }) : [I[n].g]);
    }
    function dDrop(it) {
      var n = dNext(), id = it.p.shoe ? 'shoes' : it.p.id;
      if (id !== n) { goHome(it); return bad('Not yet.|' + DWHY[id] + ' <div class="rightans">Next: ' + ui.esc(DNEXT[n]) + '</div>', 'Not yet. ' + DWHY[id] + ' Next: ' + DNEXT[n]); }
      it.g.style.display = 'none'; st.done[it.p.id] = true; sfx.clip();
      var g = st.L[it.p.id]; it.p.art(g);
      if (!RM) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      var good = { backing: 'Backing plate on. Everything else mounts to it.', wcyl: 'Wheel cylinder at the top. Brake pressure pushes its two pistons out.', shoel: 'Shoe in. Its lining will rub the inside of the drum.', shoer: 'Shoe in.', springt: 'Return spring on. It pulls the shoes back when you let off the brake.', adjust: 'Star adjuster in. It self-adjusts to keep the shoes close to the drum as the lining wears.', springb: 'Bottom spring on.', drum: 'Drum on! It spins with the wheel.' }[it.p.id];
      say('<b>✓</b> ' + good, good, 'good');
      dStep();
      if (it.p.id === 'drum') dDone();
    }
    function dDone() {
      st.phase = 'ddone';
      act.innerHTML = '<button class="btn primary" id="bbdpress">🦶 Press the brake (see inside)</button><button class="btn" id="bbredo2">Back to the disc brake</button>';
      document.getElementById('bbredo2').onclick = function () { st.mistakes = 0; inspect(); };
      document.getElementById('bbdpress').onclick = function () {
        F.audio(); sfx.click();
        step('Watch the shoes. Then tap Back to the disc brake, or press again.', [byId('bbredo2')]);
        var o = { duration: 1800, easing: 'ease-in-out' };
        st.L.drum.animate([{ opacity: 1 }, { opacity: 0.25, offset: 0.2 }, { opacity: 0.25, offset: 0.8 }, { opacity: 1 }], o);
        st.L.shoel.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,0)', offset: 0.35 }, { transform: 'translate(-6px,0)', offset: 0.7 }, { transform: 'translate(0,0)' }], o);
        st.L.shoer.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(6px,0)', offset: 0.35 }, { transform: 'translate(6px,0)', offset: 0.7 }, { transform: 'translate(0,0)' }], o);
        say('<b>The wheel cylinder pushes the shoes OUT into the drum.</b> Let go, and the return springs pull them back. Drums are cheap and make an easy parking brake, but they don’t get rid of heat well and work poorly wet. The class rule for shoes: at least <b>1/16 inch</b> of lining.',
          'The wheel cylinder pushes the shoes out into the drum. Let go, and the return springs pull them back. Drums are cheap and make an easy parking brake, but they don’t get rid of heat well and work poorly wet. Shoes need at least one sixteenth inch of lining.', 'good');
      };
      step('Tap Press the brake to see inside (below the picture).', [byId('bbdpress')]);
      fb.innerHTML += '<div class="msg good"><b>🎉 Drum brake built!</b> Mistakes: ' + st.mistakes + '. <div class="rightans">Order: backing plate, wheel cylinder, shoes, top return spring, star adjuster, bottom spring, drum.</div></div>';
      if (!st.mistakes) ui.confetti();
    }

    inspect();
  };
})();
