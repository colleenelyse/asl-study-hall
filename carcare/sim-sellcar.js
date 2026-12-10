/* asl.cool/carcare: Sell your car (2026-12-09). Unit 8 "Buying a Used Car", the selling side.
   Facts come from the unit notes (data2.js, usedcar): "Selling: clean it, gather records, price it with a guide,
   take good photos, be honest, meet in a safe public place, sign over the title, write a bill of sale."
   1. Get it ready: drag the trash into the bag (receipts are records, not trash), wipe the dusty dash with a cloth,
      drag the receipts into the Records folder, scrub the mud off with a sponge.
   2. Price it with a guide: a price-guide card, a price slider, List it. Too high: an empty phone. Too low: lots of
      calls but money lost. Near the guide: calls. Then one supply-and-demand question.
   3. Photos and the ad: pick the photo spot (daylight, clean background), tap the five camera spots, then build an
      honest ad (facts, the known problem, inspections welcome).
   4. Meet the buyer: pick a safe public place, then answer three buyer messages (two are overpayment scams).
   5. Paperwork: sign the title on the seller line, bill of sale before the keys, fill it in (date, price, VIN, both
      names), hand over the keys, then "check your state's rules" for plates and the DMV (no state-specific claims).
   Car pictures come from CC.usedcarArt (sim-usedcar.js); a plain drawn car is the fallback. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'sellcar', unit: 'usedcar', icon: '🏷️', title: 'Sell your car', sub: 'Clean it, price it, photograph it, meet safely, and sign it over.' });

(function () {
  var NS = 'http:' + '/' + '/www.w3.org/2000/svg';
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, attrs) { var a = { x: x, y: y, 'text-anchor': 'middle' }; for (var k in (attrs || {})) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function r100(x) { return Math.round(x / 100) * 100; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,:;!?])/g, '$1').trim(); }
  function wrap(s, n) { var out = [], cur = ''; String(s).split(' ').forEach(function (w) { if (cur && (cur + ' ' + w).length > n) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }); if (cur) out.push(cur); return out; }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { v = f < 0 ? v * (1 + f) : v + (255 - v) * f; return Math.max(0, Math.min(255, Math.round(v))); }
    return '#' + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1);
  }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NB = ' ';

  function css() {
    if (document.getElementById('sellcar-css')) return;
    var s = document.createElement('style'); s.id = 'sellcar-css';
    s.textContent =
      '.sell-steps{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.sell-steps span{font-size:12px;font-weight:800;padding:3px 8px;border-radius:999px;background:var(--card2);border:1px solid var(--line);color:var(--mute)}' +
      '.sell-steps span.on{background:var(--green);color:#06301c;border-color:var(--green)}.sell-steps span.done{color:var(--goodink);border-color:var(--good)}' +
      '.sell-light{background:#eef1f5}' +
      '.sim .sell-item{cursor:grab}.sim .sell-item.sell-drag{cursor:grabbing}.sim .sell-item.sell-lock{cursor:default}' +
      '.sim .sell-sel{filter:drop-shadow(0 0 7px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
      '.sim .sell-hit{fill:rgba(255,207,51,0);stroke:none}.sim .sell-hit.near{fill:rgba(255,207,51,.32)}.sim.sell-picking .sell-hit{fill:rgba(255,207,51,.16);cursor:pointer}' +
      '.sim .sell-btn{cursor:pointer}.sim .sell-btn:hover rect{stroke:#ffcf33}.sim .sell-btn.off{opacity:.38;cursor:default}.sim .sell-btn.chosen rect{fill:#1f6f54;stroke:#3ecf8e}' +
      '.sim .sell-spot{cursor:pointer}.sim .sell-spot.taken{cursor:default;opacity:.55}' +
      '.sim .sell-pop{animation:sellpop .35s ease-out both}@keyframes sellpop{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '.sell-score{font-size:40px;font-weight:900;color:var(--green)}.sell-recap li{margin:4px 0}' +
      '@media (prefers-reduced-motion:reduce){.sim .sell-pop{animation:none}}';
    document.head.appendChild(s);
  }

  var KIND = { sedan: 'sedan', hatch: 'hatchback', suv: 'small SUV' };
  var BASE = { sedan: 17000, hatch: 16000, suv: 21500 };
  var COLORS = ['#c8ccd2', '#2f5d9e', '#9e2a2b', '#eeeeea', '#33363d', '#4f6b4a', '#7a7f88', '#b8925a'];
  var BUYERS = ['Sam Rivera', 'Jordan Lee', 'Taylor Brooks', 'Maya Patel', 'Chris Nguyen'];
  var PROBLEMS = [
    { what: 'Your car’s A/C blows warm air', ok: 'The A/C blows warm air. It needs a repair.', bad: 'Everything works perfectly!' },
    { what: 'Your car has a dent in the back bumper', ok: 'Small dent in the back bumper (see the photos).', bad: 'Perfect body! Not a single dent.' },
    { what: 'Your car’s check-engine light is on', ok: 'The check-engine light is on. I have the code report.', bad: 'No warning lights! Runs perfect!' }
  ];
  function makeVin() { var c = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789', v = '1'; for (var i = 1; i < 17; i++) v += c.charAt(Math.floor(Math.random() * c.length)); return v; }
  function newCar() {
    var type = pick(['sedan', 'hatch', 'suv']), year = rint(2014, 2019), age = 2026 - year;
    var miles = Math.round((age * rint(10, 13) * 1000 + rint(-4, 4) * 1000) / 1000) * 1000;
    var fair = r100(BASE[type] * Math.pow(0.91, age) - (miles - age * 12000) * 0.04);
    return { type: type, color: pick(COLORS), year: year, miles: miles, fair: fair, lo: r100(fair * 0.94), hi: r100(fair * 1.06),
      vin: makeVin(), prob: pick(PROBLEMS), buyer: pick(BUYERS), plate: 'ABC 1234', rustSpots: [] };
  }
  function carName(c) { return c.year + ' ' + KIND[c.type]; }

  /* a side view of the car: sim-usedcar.js art, or a plain fallback. Local box 1000 x 400, faces right. */
  function drawCar(parent, car, x, y, s, mirror) {
    var A = CC.usedcarArt;
    if (A && A.carSide && A.BODY && A.BODY[car.type]) return A.carSide(parent, car, { x: x, y: y, s: s, mirror: mirror });
    var g = mk('g', { transform: mirror ? 'translate(' + (x + 1000 * s) + ',' + y + ') scale(' + (-s) + ',' + s + ')' : 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent);
    mk('path', { d: 'M 90,320 L 100,240 Q 110,210 160,205 L 300,200 L 380,130 L 640,130 L 740,200 L 880,215 Q 920,225 920,260 L 915,320 Z', fill: car.color, stroke: '#222', 'stroke-width': 4 }, g);
    mk('path', { d: 'M 400,140 L 630,140 L 710,200 L 330,200 Z', fill: '#3a4a5c' }, g);
    [250, 740].forEach(function (cx) { mk('circle', { cx: cx, cy: 320, r: 62, fill: '#1b1c20' }, g); mk('circle', { cx: cx, cy: 320, r: 34, fill: '#b9bec7' }, g); });
    return { g: g, pt: function (lx, ly) { return [mirror ? x + (1000 - lx) * s : x + lx * s, y + ly * s]; } };
  }

  CC.sims.sellcar = function (box, ui) {
    css();
    var STAGES = ['1 Get it ready', '2 Price it', '3 Photos and ad', '4 Meet the buyer', '5 Paperwork'];
    var st, svg = null, sel = null;
    box.innerHTML = '<div class="sell-steps" id="slsteps"></div><div class="simbar"><div class="simstep" id="slstep"></div><div class="simstats" id="slstats"></div></div>' +
      '<div id="slmain"></div><div id="slfb" class="simfb"></div><div class="actions" id="slact"></div>';
    var stepsEl = document.getElementById('slsteps'), stepEl = document.getElementById('slstep'), statsEl = document.getElementById('slstats'),
      main = document.getElementById('slmain'), fb = document.getElementById('slfb'), act = document.getElementById('slact');

    function byId(id) { return document.getElementById(id); }
    function pills() { stepsEl.innerHTML = STAGES.map(function (s, i) { return '<span class="' + (i === st.stage ? 'on' : i < st.stage ? 'done' : '') + '">' + s + '</span>'; }).join(''); }
    function showStats() { statsEl.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span>'; }
    /* glow only what the student should touch now */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); els.forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function setStep(html, hot) { stepEl.innerHTML = '<span>' + html + '</span>' + ui.sayBtn(plain(html), 'Read'); nextOn(hot || []); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(plain(html), 'Read'); }
    function clearFb() { fb.innerHTML = ''; }
    function miss() { st.mistakes++; st.per[st.stage]++; showStats(); }
    function good() { if (CC.simFx) CC.simFx.sfx.clip(); }
    function nextBtn(label, fn) {
      act.innerHTML = '<button class="btn primary" id="slnext">' + label + '</button>';
      byId('slnext').onclick = function () { ui.stopTalk(); act.innerHTML = ''; clearFb(); fn(); main.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); };
      setStep('Read the message, then tap <b>' + label + '</b> below.', [byId('slnext')]);
    }
    function begin(i) { st.stage = i; pills(); clearFb(); act.innerHTML = ''; }
    function newSvg(h, label) {
      sel = null;
      main.innerHTML = '<div class="simwrap sell-light"><svg class="sim" id="slsvg" viewBox="0 0 1000 ' + h + '" role="img" aria-label="' + ui.esc(label) + '"></svg></div>';
      svg = byId('slsvg'); svg.H = h;
      if (CC.usedcarArt && CC.usedcarArt.defs) CC.usedcarArt.defs(svg);
      return svg;
    }
    function pt(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function inR(it, r) { return it.x >= r.x && it.x <= r.x + r.w && it.y >= r.y && it.y <= r.y + r.h; }

    /* A draggable SVG group. h: { start(it), move(it), drop(it), tap(it) }.
       It is moved to the front on pointerdown, and only THEN captures the pointer (Chrome drops capture on a re-append). */
    function draggable(g, x, y, h) {
      var it = { g: g, x: x, y: y, hx: x, hy: y, lock: false }, d = null;
      it.place = function (nx, ny) { it.x = nx; it.y = ny; g.setAttribute('transform', 'translate(' + nx + ',' + ny + ')'); };
      it.home = function () { it.place(it.hx, it.hy); };
      it.place(x, y);
      g.addEventListener('pointerdown', function (ev) {
        if (it.lock) return; ev.preventDefault();
        var p = pt(ev); d = { dx: p.x - it.x, dy: p.y - it.y, sx: p.x, sy: p.y, moved: false };
        if (g.parentNode && g.parentNode.lastChild !== g) g.parentNode.appendChild(g);
        try { g.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      g.addEventListener('pointermove', function (ev) {
        if (!d) return; var p = pt(ev);
        if (!d.moved && Math.abs(p.x - d.sx) + Math.abs(p.y - d.sy) > 6) { d.moved = true; g.classList.add('sell-drag'); unsel(); if (h.start) h.start(it); }
        if (!d.moved) return;
        it.place(Math.max(10, Math.min(990, p.x - d.dx)), Math.max(10, Math.min(svg.H - 10, p.y - d.dy)));
        if (h.move) h.move(it);
      });
      function up() { if (!d) return; var dd = d; d = null; g.classList.remove('sell-drag'); if (dd.moved) { if (h.drop) h.drop(it); } else if (h.tap) h.tap(it); }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      return it;
    }
    /* tap an item, then tap where it goes */
    function select(it) { unsel(); sel = it; it.g.classList.add('sell-sel'); svg.classList.add('sell-picking'); }
    function unsel() { if (sel) sel.g.classList.remove('sell-sel'); sel = null; if (svg) svg.classList.remove('sell-picking'); }
    function tapTarget(el, r, onDrop) { el.addEventListener('click', function () { if (!sel) return; var s = sel; unsel(); s.place(r.x + r.w / 2, r.y + r.h / 2); onDrop(s); }); }
    /* tap the cloth or sponge (no dragging needed): it scrubs each dirty spot by itself, through the same move code */
    function autoScrub(it, spots, move) {
      if (it.auto) return; it.auto = true; var mine = svg, n = 0;
      var iv = setInterval(function () {
        var d = spots.filter(function (s) { return s.a > 0; })[0];
        if (svg !== mine || !d || it.g.style.display === 'none') { clearInterval(iv); it.auto = false; return; }
        n++; it.place(d.x + (n % 2 ? 26 : -26), d.y + (n % 4 < 2 ? 6 : -6)); move(it);
      }, RM ? 30 : 70);
    }
    function hitRect(r, label) { return mk('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 18, class: 'sell-hit', 'aria-label': label || '' }, svg); }

    /* a button drawn inside the picture */
    function svgBtn(parent, x, y, w, label, icon, onTap) {
      var per = Math.max(10, Math.floor((w - (icon ? 80 : 40)) / 12.6)), lines = wrap(label, per), h = lines.length * 30 + 32;
      var g = mk('g', { class: 'sell-btn', tabindex: 0, role: 'button', 'aria-label': label }, parent);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 16, fill: '#2a2f6b', stroke: '#6c74b8', 'stroke-width': 3 }, g);
      if (icon) txt(g, x + 36, y + h / 2 + 10, icon, { 'font-size': 28 });
      lines.forEach(function (l, i) { txt(g, x + (icon ? 66 : 22), y + 42 + i * 30, l, { 'font-size': 24, 'font-weight': 800, fill: '#fff', 'text-anchor': 'start' }); });
      g.h = h;
      function go() { if (!g.classList.contains('off')) onTap(g); }
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return g;
    }
    function choiceCol(parent, x, y, w, gap, opts, onPick) {
      var gs = [], cy = y;
      opts.forEach(function (o) { var g = svgBtn(parent, x, cy, w, o.label, o.icon, function () { onPick(o, g); }); g.k = o.k; gs.push(g); cy += g.h + gap; });
      return gs;
    }
    function choiceRow(parent, x, y, w, gap, opts, onPick) {
      return opts.map(function (o, i) { var g = svgBtn(parent, x + i * (w + gap), y, w, o.label, o.icon, function () { onPick(o, g); }); g.k = o.k; return g; });
    }
    function live(gs) { return gs.filter(function (g) { return !g.classList.contains('off'); }); }
    function offAll(gs) { gs.forEach(function (g) { g.classList.add('off'); }); }
    /* a result banner drawn on the picture */
    function banner(text, y, bad, x, w) {
      if (svg.ban && svg.ban.parentNode) svg.ban.remove();
      x = x || 20; w = w || 960;
      var lines = wrap(text, Math.floor((w - 40) / 12.5)), h = lines.length * 30 + 26;
      var g = mk('g', { 'pointer-events': 'none', class: 'sell-pop' }, svg);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 14, fill: 'rgba(16,12,20,.9)', stroke: bad ? '#ff5a6a' : '#3ecf8e', 'stroke-width': 4 }, g);
      lines.forEach(function (l, i) { txt(g, x + w / 2, y + 38 + i * 30, l, { 'font-size': 24, 'font-weight': 800, fill: bad ? '#ffd0d6' : '#d4ffe6' }); });
      svg.ban = g; return g;
    }
    function bubble(parent, x, y, w, text, mine) {
      var lines = wrap(text, Math.floor((w - 30) / 12)), h = lines.length * 28 + 18;
      var g = mk('g', { class: 'sell-pop' }, parent);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 14, fill: mine ? '#2f7fe0' : '#fff', stroke: '#c9ccd4', 'stroke-width': 2 }, g);
      lines.forEach(function (l, i) { txt(g, x + 14, y + 33 + i * 28, l, { 'font-size': 22, fill: mine ? '#fff' : '#1c2030', 'text-anchor': 'start' }); });
      g.h = h; return g;
    }

    /* ================= 1. Get it ready ================= */
    function stage1() {
      begin(0);
      newSvg(600, 'The inside of your car: a dusty dashboard, and a seat covered with trash and receipts');
      var c = st.car;
      mk('rect', { width: 1000, height: 600, fill: '#30333a' }, svg);
      mk('path', { d: 'M 0,0 L 1000,0 L 1000,120 Q 500,96 0,120 Z', fill: '#9fc7e6' }, svg);
      mk('path', { d: 'M 0,120 Q 120,70 240,104 Q 330,60 450,100 Q 600,64 720,102 Q 860,70 1000,110 L 1000,120 Q 500,96 0,120 Z', fill: '#6f9a6a' }, svg);
      mk('path', { d: 'M 0,118 Q 500,94 1000,118 L 1000,240 Q 500,222 0,240 Z', fill: '#2b2d33' }, svg);
      mk('rect', { x: 110, y: 132, width: 230, height: 84, rx: 30, fill: '#1a1b1f' }, svg);
      [170, 280].forEach(function (gx) { mk('circle', { cx: gx, cy: 174, r: 32, fill: '#0f1013', stroke: '#5a5e66', 'stroke-width': 3 }, svg); mk('line', { x1: gx, y1: 174, x2: gx + 18, y2: 158, stroke: '#ff6a3a', 'stroke-width': 4 }, svg); });
      mk('rect', { x: 440, y: 150, width: 130, height: 64, rx: 10, fill: '#1a1b1f' }, svg);
      [455, 480, 505, 530].forEach(function (vx) { mk('rect', { x: vx, y: 162, width: 16, height: 40, rx: 4, fill: '#3a3d44' }, svg); });
      mk('rect', { x: 150, y: 266, width: 640, height: 318, rx: 46, fill: '#555b68' }, svg);
      mk('path', { d: 'M 170,424 L 770,424 M 360,276 L 360,574 M 580,276 L 580,574', stroke: '#474c58', 'stroke-width': 5 }, svg);
      txt(svg, 470, 262, 'Your car, inside', { 'font-size': 22, 'font-weight': 800, fill: '#d9dce3' });
      /* dust on the dash */
      var dust = [];
      for (var i = 0; i < 8; i++) { var dx = 130 + i * 92 + rnd(-14, 14), dy = rnd(148, 218), e = mk('ellipse', { cx: dx, cy: dy, rx: rnd(30, 44), ry: rnd(12, 18), fill: '#c2b38f', opacity: 0.88, 'pointer-events': 'none' }, svg); dust.push({ el: e, x: dx, y: dy, a: 1 }); }
      /* trash bag */
      var BAG = { x: 812, y: 280, w: 182, h: 300 };
      mk('path', { d: 'M 840,330 Q 830,560 860,570 L 960,570 Q 990,560 978,330 Q 960,300 910,312 Q 860,300 840,330 Z', fill: '#16171a', stroke: '#4a4d55', 'stroke-width': 3 }, svg);
      mk('path', { d: 'M 880,312 Q 905,286 935,312', stroke: '#4a4d55', 'stroke-width': 6, fill: 'none' }, svg);
      txt(svg, 909, 460, 'Trash', { 'font-size': 26, 'font-weight': 900, fill: '#fff' });
      txt(svg, 909, 490, 'bag', { 'font-size': 26, 'font-weight': 900, fill: '#fff' });
      var bagHit = hitRect(BAG, 'Trash bag');
      var FOLD = { x: 6, y: 300, w: 140, h: 220 }, foldG = null, foldHit = null, foldCount = null, inFolder = 0;
      var layer = mk('g', {}, svg);
      /* items on the seat */
      var spots = shuffle([[240, 340], [410, 330], [575, 345], [715, 335], [280, 490], [480, 500], [680, 488]]);
      var TR = ['cup', 'chips', 'paper', 'bottle'], RC = ['Oil change', 'New tires', 'Brakes'];
      var items = [], phase = 'trash';
      TR.concat(RC).forEach(function (k, i) {
        var trash = i < TR.length;
        var g = mk('g', { class: 'sell-item', role: 'button', tabindex: 0, 'aria-label': trash ? 'Trash: ' + k : 'Receipt: ' + k }, layer);
        mk('rect', { x: -82, y: -56, width: 164, height: 112, fill: 'rgba(0,0,0,0)' }, g);
        if (k === 'cup') { mk('path', { d: 'M -30,-44 L 30,-44 L 22,44 L -22,44 Z', fill: '#e8e3d6', stroke: '#9a948a', 'stroke-width': 3 }, g); mk('rect', { x: -36, y: -54, width: 72, height: 12, rx: 5, fill: '#c22' }, g); mk('rect', { x: 2, y: -76, width: 6, height: 26, fill: '#f5c537' }, g); }
        else if (k === 'chips') { mk('path', { d: 'M -52,-40 L 52,-46 L 46,44 L -48,40 Z', fill: '#f2b02a', stroke: '#a86a10', 'stroke-width': 3 }, g); txt(g, 0, 10, 'CHIPS', { 'font-size': 24, 'font-weight': 900, fill: '#7a1f0c' }); }
        else if (k === 'paper') { mk('path', { d: 'M -38,-20 L -18,-40 L 12,-34 L 36,-12 L 30,22 L 4,38 L -28,30 L -42,6 Z', fill: '#f4f4ef', stroke: '#a7a7a0', 'stroke-width': 3 }, g); mk('path', { d: 'M -20,-12 L 10,0 L -6,20 M 6,-24 L 18,6', stroke: '#b9b9b0', 'stroke-width': 3, fill: 'none' }, g); }
        else if (k === 'bottle') { mk('path', { d: 'M -60,-16 L 30,-16 L 44,-8 L 60,-8 L 60,8 L 44,8 L 30,16 L -60,16 Z', fill: 'rgba(120,190,240,.8)', stroke: '#3a7fb5', 'stroke-width': 3 }, g); mk('rect', { x: -30, y: -16, width: 40, height: 32, fill: '#2f7fe0' }, g); }
        else { mk('rect', { x: -78, y: -50, width: 156, height: 100, rx: 4, fill: '#fff', stroke: '#9aa0aa', 'stroke-width': 3 }, g); txt(g, 0, -14, 'Receipt', { 'font-size': 22, fill: '#555' }); txt(g, 0, 20, k, { 'font-size': 24, 'font-weight': 900, fill: '#1c2030' }); mk('path', { d: 'M -56,36 L 56,36', stroke: '#c9ccd2', 'stroke-width': 3 }, g); }
        var it = draggable(g, spots[i][0], spots[i][1], { move: hover, drop: dropIt, tap: function (x) { if (!x.lock) { select(x); setStep('Now tap where it goes.', [bagHit, foldHit].filter(Boolean)); } } });
        it.trash = trash; it.k = k; items.push(it);
      });
      tapTarget(bagHit, BAG, dropIt);
      function hover(it) { bagHit.classList.toggle('near', inR(it, BAG)); if (foldHit) foldHit.classList.toggle('near', inR(it, FOLD)); }
      function left(trash) { return items.filter(function (x) { return !x.lock && x.trash === trash; }); }
      function stepTrash() { setStep('Drag each piece of trash into the trash bag.', left(true).map(function (x) { return x.g; })); }
      function stepRecords() { setStep('Drag the ' + left(false).length + ' receipts into the Records folder.', left(false).map(function (x) { return x.g; })); }
      function dropIt(it) {
        bagHit.classList.remove('near'); if (foldHit) foldHit.classList.remove('near');
        if (inR(it, BAG)) {
          if (!it.trash) {
            miss(); it.home();
            say('<b>✗ Don’t throw that out!</b> That’s the <b>' + it.k.toLowerCase() + ' receipt</b>: a maintenance record. Records show a buyer the car was cared for, and that helps it sell.<div class="rightans">Keep the receipts. Only cups, wrappers, bottles and paper go in the trash bag.</div>', 'bad');
            if (phase === 'trash') stepTrash(); else stepRecords(); return;
          }
          if (phase !== 'trash') { it.home(); return; }
          it.lock = true; it.g.classList.add('sell-lock'); it.place(905, 360 + rnd(-20, 20));
          if (!RM && it.g.animate) it.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
          setTimeout(function () { it.g.style.display = 'none'; }, RM ? 0 : 300);
          good();
          if (!left(true).length) { say('<b>✓ Trash out.</b> A clean car looks cared for, and buyers notice. Keep the receipts: you’ll need them soon.', 'good'); startDust(); }
          else stepTrash();
          return;
        }
        if (foldG && inR(it, FOLD)) {
          if (it.trash) { miss(); it.home(); say('<b>✗ That’s trash, not a record.</b><div class="rightans">Only the receipts go in the Records folder.</div>', 'bad'); stepRecords(); return; }
          it.lock = true; it.g.classList.add('sell-lock'); inFolder++; it.g.style.display = 'none';
          mk('rect', { x: 16 + inFolder * 22, y: 300 - inFolder * 6, width: 70, height: 40, fill: '#fff', stroke: '#9aa0aa', 'stroke-width': 2 }, foldG);
          foldG.appendChild(foldG.querySelector('path')); [].slice.call(foldG.querySelectorAll('text')).forEach(function (t) { foldG.appendChild(t); });
          foldCount.textContent = inFolder + ' of 3';
          good();
          if (!left(false).length) { say('<b>✓ Records gathered.</b> Oil changes, tires, brakes: proof the car was cared for. Buyers love a car with records.', 'good'); nextBtn('Next: wash the outside', wash); }
          else stepRecords();
          return;
        }
        it.home();
      }
      stepTrash();
      /* wipe the dash */
      function startDust() {
        phase = 'dust';
        var cg = mk('g', { class: 'sell-item', role: 'button', 'aria-label': 'Cloth' }, svg);
        mk('rect', { x: -60, y: -40, width: 120, height: 80, fill: 'rgba(0,0,0,0)' }, cg);
        mk('path', { d: 'M -50,-30 Q -10,-40 46,-28 Q 52,0 44,30 Q 0,40 -48,30 Q -56,0 -50,-30 Z', fill: '#4ab0f5', stroke: '#1f6fa8', 'stroke-width': 3 }, cg);
        txt(cg, 0, 9, 'Cloth', { 'font-size': 24, 'font-weight': 900, fill: '#0b2a44' });
        function rubDust(it) {
            dust.forEach(function (d) { if (d.a <= 0) return; if (Math.abs(d.x - it.x) < 80 && Math.abs(d.y - it.y) < 50) { d.a -= 0.12; d.el.setAttribute('opacity', Math.max(0, d.a * 0.88)); if (d.a <= 0) d.el.remove(); } });
            if (!dust.some(function (d) { return d.a > 0; }) && phase === 'dust') {
              phase = 'records'; cg.style.display = 'none'; good();
              say('<b>✓ The dash is clean.</b> A clean inside makes the whole car feel newer.', 'good');
              startRecords();
            }
        }
        draggable(cg, 900, 180, {
          move: rubDust,
          tap: function (it) { setStep('Wiping the dust off the dash…', [cg]); autoScrub(it, dust, rubDust); }
        });
        setStep('Drag the cloth back and forth over the dusty dash, or tap the cloth.', [cg]);
      }
      function startRecords() {
        foldG = mk('g', { class: 'sell-pop' }, svg); layer.parentNode.insertBefore(foldG, layer);
        mk('path', { d: 'M 14,330 L 60,330 L 72,316 L 138,316 L 138,512 L 14,512 Z', fill: '#e2b64a', stroke: '#8a6a1a', 'stroke-width': 3 }, foldG);
        txt(foldG, 76, 380, 'Records', { 'font-size': 24, 'font-weight': 900, fill: '#3a2a06' });
        foldCount = txt(foldG, 76, 430, '0 of 3', { 'font-size': 24, 'font-weight': 800, fill: '#3a2a06' });
        foldHit = hitRect(FOLD, 'Records folder'); svg.insertBefore(foldHit, layer);
        tapTarget(foldHit, FOLD, dropIt);
        stepRecords();
      }
    }
    function wash() {
      newSvg(600, 'The outside of your car with mud on it, a bucket and a sponge');
      var c = st.car;
      mk('rect', { width: 1000, height: 600, fill: '#cfe6f6' }, svg);
      mk('rect', { y: 470, width: 1000, height: 130, fill: '#a9acb2' }, svg);
      mk('circle', { cx: 900, cy: 70, r: 40, fill: '#ffe27a' }, svg);
      var car = drawCar(svg, c, 40, 110, 0.88, false);
      var mud = [];
      for (var i = 0; i < 9; i++) {
        var p = car.pt(rnd(150, 880), rnd(236, 300)), r = rnd(22, 36);
        var e = mk('g', { 'pointer-events': 'none' }, svg);
        mk('ellipse', { cx: p[0], cy: p[1], rx: r, ry: r * 0.7, fill: '#6b4f2e' }, e);
        mk('circle', { cx: p[0] + r * 0.7, cy: p[1] - r * 0.4, r: r * 0.3, fill: '#5a4026' }, e);
        mud.push({ el: e, x: p[0], y: p[1], a: 1 });
      }
      mk('path', { d: 'M 720,500 L 800,500 L 790,580 L 730,580 Z', fill: '#2f7fe0', stroke: '#14477f', 'stroke-width': 3 }, svg);
      mk('ellipse', { cx: 760, cy: 500, rx: 40, ry: 10, fill: '#cfe9ff' }, svg);
      txt(svg, 760, 545, 'Soap', { 'font-size': 22, 'font-weight': 800, fill: '#fff' });
      var sg = mk('g', { class: 'sell-item', role: 'button', 'aria-label': 'Sponge' }, svg);
      mk('rect', { x: -70, y: -42, width: 140, height: 84, fill: 'rgba(0,0,0,0)' }, sg);
      mk('rect', { x: -58, y: -32, width: 116, height: 64, rx: 18, fill: '#ffd84a', stroke: '#b08a10', 'stroke-width': 3 }, sg);
      txt(sg, 0, 9, 'Sponge', { 'font-size': 24, 'font-weight': 900, fill: '#5a4300' });
      var done = false;
      function rubMud(it) {
          mud.forEach(function (d) { if (d.a <= 0) return; if (Math.abs(d.x - it.x) < 85 && Math.abs(d.y - it.y) < 60) { d.a -= 0.1; d.el.setAttribute('opacity', Math.max(0, d.a)); if (d.a <= 0) d.el.remove(); } });
          if (!done && !mud.some(function (d) { return d.a > 0; })) {
            done = true; sg.style.display = 'none'; good();
            for (var k = 0; k < 6; k++) { var p = car.pt(rnd(150, 880), rnd(160, 300)); txt(svg, p[0], p[1], '✨', { 'font-size': 34, class: 'sell-pop' }); }
            say('<b>✓ Shiny and clean, inside and out.</b> A clean car looks cared for and sells faster. That’s step one of selling: clean it and gather the records.', 'good');
            nextBtn('Next: price it', stage2);
          }
      }
      draggable(sg, 890, 530, {
        move: rubMud,
        tap: function (it) { setStep('Washing off the mud…', [sg]); autoScrub(it, mud, rubMud); }
      });
      setStep('Drag the sponge over every mud spot to wash the car, or tap the sponge.', [sg]);
    }

    /* ================= 2. Price it with a guide ================= */
    function stage2() {
      begin(1);
      var c = st.car;
      newSvg(600, 'A price guide card, a phone for buyer calls, and a price slider');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      mk('rect', { x: 24, y: 18, width: 550, height: 344, rx: 18, fill: '#fff', stroke: '#1f6f54', 'stroke-width': 4 }, svg);
      mk('path', { d: 'M 24,74 L 24,36 Q 24,18 42,18 L 556,18 Q 574,18 574,36 L 574,74 Z', fill: '#1f6f54' }, svg);
      txt(svg, 299, 56, 'PRICE GUIDE', { 'font-size': 28, 'font-weight': 900, fill: '#fff', 'letter-spacing': 2 });
      txt(svg, 50, 112, carName(c), { 'font-size': 26, 'font-weight': 900, fill: '#1c2030', 'text-anchor': 'start' });
      txt(svg, 50, 146, c.miles.toLocaleString('en-US') + ' miles · Condition: good', { 'font-size': 22, fill: '#333', 'text-anchor': 'start' });
      txt(svg, 50, 180, 'Reliable model: keeps its value well', { 'font-size': 22, fill: '#0a7a45', 'font-weight': 700, 'text-anchor': 'start' });
      txt(svg, 50, 226, 'Fair private-party value', { 'font-size': 22, fill: '#555', 'text-anchor': 'start' });
      txt(svg, 50, 286, money(c.fair), { 'font-size': 56, 'font-weight': 900, fill: '#0a7a45', 'text-anchor': 'start' });
      txt(svg, 50, 334, 'Range: ' + money(c.lo) + ' to ' + money(c.hi), { 'font-size': 22, fill: '#333', 'text-anchor': 'start' });
      /* phone */
      mk('rect', { x: 600, y: 14, width: 376, height: 352, rx: 34, fill: '#0b0c14', stroke: '#3a3f5c', 'stroke-width': 3 }, svg);
      mk('rect', { x: 616, y: 44, width: 344, height: 306, rx: 16, fill: '#f6f4ef' }, svg);
      mk('rect', { x: 748, y: 24, width: 80, height: 8, rx: 4, fill: '#2a2d40' }, svg);
      txt(svg, 788, 74, 'Messages', { 'font-size': 22, 'font-weight': 900, fill: '#1c2030' });
      var phone = mk('g', {}, svg);
      txt(phone, 788, 200, 'Not listed yet', { 'font-size': 22, fill: '#888' });
      /* slider */
      var ctrl = mk('g', {}, svg);
      var MIN = r100(c.fair * 0.4), MAX = r100(c.fair * 1.8), X0 = 100, X1 = 900, TY = 455;
      function priceAt(x) { return r100(MIN + (x - X0) / (X1 - X0) * (MAX - MIN)); }
      var ptxt = txt(ctrl, 500, 412, '', { 'font-size': 30, 'font-weight': 900, fill: '#1c2030' });
      mk('line', { x1: X0, y1: TY, x2: X1, y2: TY, stroke: '#9aa0aa', 'stroke-width': 14, 'stroke-linecap': 'round' }, ctrl);
      var track = mk('rect', { x: X0 - 20, y: TY - 30, width: X1 - X0 + 40, height: 60, fill: 'rgba(0,0,0,0)' }, ctrl);
      txt(ctrl, X0, 500, money(MIN), { 'font-size': 22, fill: '#555' });
      txt(ctrl, X1, 500, money(MAX), { 'font-size': 22, fill: '#555' });
      var kg = mk('g', { class: 'sell-item', role: 'slider', tabindex: 0, 'aria-label': 'Asking price' }, ctrl);
      mk('circle', { r: 46, fill: 'rgba(0,0,0,0)' }, kg);
      mk('circle', { r: 28, fill: '#2a2f6b', stroke: '#fff', 'stroke-width': 5 }, kg);
      var price = MAX, listed = false;
      function show() { ptxt.textContent = 'Your asking price: ' + money(price); kg.setAttribute('aria-valuenow', price); }
      var knob = draggable(kg, X1, TY, { move: function (it) { it.place(Math.max(X0, Math.min(X1, it.x)), TY); price = priceAt(it.x); show(); } });
      track.addEventListener('pointerdown', function (ev) { if (listed) return; var p = pt(ev); var x = Math.max(X0, Math.min(X1, p.x)); knob.place(x, TY); price = priceAt(x); show(); });
      kg.addEventListener('keydown', function (e) { if (listed) return; var d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!d) return; e.preventDefault(); price = Math.max(MIN, Math.min(MAX, price + d * 100)); knob.place(X0 + (price - MIN) / (MAX - MIN) * (X1 - X0), TY); show(); });
      show();
      var listBtn = svgBtn(ctrl, 380, 522, 240, 'List it', '📣', listIt);
      function sliderStep(m) { setStep(m, [kg, listBtn]); }
      sliderStep('Drag the price slider to set your price. Then tap <b>List it</b>.');
      function listIt() {
        phone.innerHTML = '';
        var hi = c.fair * 1.12, lo = c.fair * 0.9;
        if (price > hi) {
          miss();
          txt(phone, 788, 160, '📵', { 'font-size': 60, class: 'sell-pop' });
          txt(phone, 788, 226, 'No calls.', { 'font-size': 28, 'font-weight': 900, fill: '#b0101e' });
          txt(phone, 788, 264, 'No messages.', { 'font-size': 22, fill: '#555' });
          txt(phone, 788, 300, 'A whole week went by.', { 'font-size': 22, fill: '#555' });
          say('<b>✗ No calls.</b> A whole week, and nobody called. At ' + money(price) + ', your car costs ' + money(price - c.fair) + ' more than the price guide says it’s worth. Buyers check guides like Kelley Blue Book too, so they skip it.' +
            '<div class="rightans">Drag the slider lower, near the guide’s fair value of <b>' + money(c.fair) + '</b>. A little above it is OK: it leaves room to bargain.</div>', 'bad');
          sliderStep('Drag the slider lower, near the guide price. Tap <b>List it</b>.');
          return;
        }
        if (price < lo) {
          miss();
          var t = ['Still available??', 'I’ll take it!', 'Coming now!', 'Is it still for sale?', 'I want it!', 'Hold it for me!'];
          t.forEach(function (m, i) { var b = bubble(phone, 632, 88 + i * 42, 312, m); b.style.animationDelay = (i * 0.12) + 's'; });
          say('<b>✗ Lots of calls, but you lose money.</b> At ' + money(price) + ', you’d get ' + money(c.fair - price) + ' less than your car is worth. A price way under the guide can also look “too good to be true” to careful buyers.' +
            '<div class="rightans">Drag the slider up, near the guide’s fair value of <b>' + money(c.fair) + '</b>.</div>', 'bad');
          sliderStep('Drag the slider higher, near the guide price. Tap <b>List it</b>.');
          return;
        }
        listed = true; knob.lock = true; st.price = price; good();
        var msgs = ['Hi! Is your ' + KIND[c.type] + ' still for sale?', 'Can I see it this weekend?', 'Do you have the service records?'], y = 88;
        msgs.forEach(function (m, i) { var b = bubble(phone, 632, y, 312, m); b.style.animationDelay = (i * 0.25) + 's'; y += b.h + 10; });
        say('<b>✓ Calls are coming in.</b> ' + money(price) + ' is close to the guide’s fair value of ' + money(c.fair) + ', so buyers see a fair deal. ' + (price > c.fair ? 'Being a little above it leaves room to bargain. ' : '') +
          'Reliable cars keep their value (better resale), and that helps you here.', 'good');
        setTimeout(demand, 50);
      }
      function demand() {
        ctrl.innerHTML = '';
        txt(ctrl, 500, 400, 'Price: ' + money(price), { 'font-size': 26, 'font-weight': 900, fill: '#1c2030' });
        var tries = 0;
        var gs = choiceRow(ctrl, 20, 424, 310, 15, shuffle([
          { k: 'up', icon: '📈', label: 'Buyers may pay a bit more' },
          { k: 'down', icon: '📉', label: 'Buyers will pay less' },
          { k: 'same', icon: '⚖️', label: 'Nothing changes' }
        ]), function (o, g) {
          if (o.k === 'up') {
            offAll(gs); g.classList.remove('off'); g.classList.add('chosen'); good();
            say('<b>✓ Yes: supply and demand.</b> More buyers than cars pushes prices up, so you may be able to ask a little more. Lots of cars and few buyers would push prices down.', 'good');
            nextBtn('Next: photos and the ad', stage3); return;
          }
          miss(); tries++; g.classList.add('off');
          say('<b>✗ ' + (o.k === 'down' ? 'Not less.' : 'It does change.') + '</b> Prices follow supply and demand. Here there are more buyers than cars, and buyers compete for the few cars for sale.' +
            '<div class="rightans">More buyers than cars = higher prices. Buyers may pay a bit more.</div>', 'bad');
          qStep();
        });
        function qStep() { setStep('Many people near you want cars, and few are for sale. What happens to your price?', live(gs)); }
        qStep();
      }
    }

    /* ================= 3. Photos and the ad ================= */
    function photo(parent, x, y, w, h, nice) {
      var c = st.car, cid = 'slclip' + (++st.clip), g = mk('g', {}, parent), cp = mk('clipPath', { id: cid }, g);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 12 }, cp);
      var p = mk('g', { 'clip-path': 'url(#' + cid + ')' }, g);
      if (nice) {
        mk('rect', { x: x, y: y, width: w, height: h, fill: '#bfe0f7' }, p);
        mk('rect', { x: x, y: y + h * 0.62, width: w, height: h * 0.38, fill: '#c5c8ce' }, p);
        for (var i = 0; i < 4; i++) mk('rect', { x: x + 30 + i * 120, y: y + h * 0.8, width: 60, height: 8, fill: '#fff' }, p);
        mk('circle', { cx: x + w - 50, cy: y + 46, r: 26, fill: '#ffe27a' }, p);
        drawCar(p, c, x + 25, y + h * 0.62 - 140, 0.42, false);
      } else {
        mk('rect', { x: x, y: y, width: w, height: h, fill: '#1c2133' }, p);
        mk('rect', { x: x, y: y + h * 0.62, width: w, height: h * 0.38, fill: '#3b3a38' }, p);
        drawCar(p, c, x + 25, y + h * 0.62 - 140, 0.42, false);
        [[30, 60], [380, 50], [420, 80]].forEach(function (b) { mk('rect', { x: x + b[0], y: y + h - b[1] - 10, width: 60, height: b[1], fill: '#6b5a40', stroke: '#2a2218', 'stroke-width': 3 }, p); });
        mk('rect', { x: x + 330, y: y + h - 110, width: 44, height: 100, rx: 6, fill: '#2f4f3a' }, p);
        mk('path', { d: 'M ' + (x + 120) + ',' + (y + h - 12) + ' q 60,-30 120,0 t 120,0', stroke: '#4a8a3a', 'stroke-width': 8, fill: 'none' }, p);
        mk('rect', { x: x, y: y, width: w, height: h, fill: '#000', opacity: 0.55 }, p);
        mk('circle', { cx: x + 60, cy: y + 40, r: 70, fill: '#ffe9a0', opacity: 0.12 }, p);
      }
      mk('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: 'none', stroke: '#1c2030', 'stroke-width': 4 }, g);
      return g;
    }
    function stage3() {
      begin(2);
      newSvg(600, 'Two places to take photos of your car');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      txt(svg, 500, 50, 'Where will you take the photos?', { 'font-size': 28, 'font-weight': 900, fill: '#1c2030' });
      var sides = shuffle([true, false]), hits = [];
      sides.forEach(function (nice, i) {
        var x = 20 + i * 490;
        photo(svg, x, 80, 470, 300, nice);
        txt(svg, x + 235, 420, nice ? 'Daytime, clean open lot' : 'Night, messy driveway', { 'font-size': 24, 'font-weight': 900, fill: '#1c2030' });
        var h = mk('rect', { x: x, y: 80, width: 470, height: 356, rx: 14, fill: 'rgba(0,0,0,0)', stroke: '#2a2f6b', 'stroke-width': 4, class: 'sell-btn', role: 'button', tabindex: 0, 'aria-label': nice ? 'Daytime, clean open lot' : 'Night, messy driveway' }, svg);
        h.nice = nice; hits.push(h);
        function go() { if (h.classList.contains('off')) return; choose(h); }
        h.addEventListener('click', go); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      function spotStep() { setStep('Tap the better place to take your photos.', live(hits)); }
      spotStep();
      function choose(h) {
        if (!h.nice) {
          miss(); h.classList.add('off'); h.setAttribute('fill', 'rgba(238,241,245,.6)');
          banner('Result: dark and messy. Buyers can’t see the car, so they scroll right past.', 470, true);
          say('<b>✗ Too dark and messy.</b> Buyers can’t see the paint or the details, and the junk makes the car look uncared for. Dark photos can also look like you’re hiding something.' +
            '<div class="rightans">Take photos in daylight with a clean, plain background.</div>', 'bad');
          spotStep(); return;
        }
        good(); offAll(hits);
        say('<b>✓ Good light and a clean background.</b> Buyers can see the whole car, and it looks cared for. Good photos bring more buyers.', 'good');
        angles();
      }
    }
    function angles() {
      var c = st.car;
      newSvg(600, 'Your car from above, with five camera spots around it');
      mk('rect', { width: 1000, height: 600, fill: '#c5c8ce' }, svg);
      for (var i = 0; i < 6; i++) mk('rect', { x: 40 + i * 160, y: 450, width: 90, height: 8, fill: '#fff' }, svg);
      /* car from above, facing right */
      var dk = shade(c.color, -0.4);
      [[340, 150], [610, 150], [340, 336], [610, 336]].forEach(function (w) { mk('rect', { x: w[0], y: w[1], width: 70, height: 26, rx: 8, fill: '#18191d' }, svg); });
      mk('rect', { x: 300, y: 162, width: 400, height: 176, rx: 64, fill: c.color, stroke: dk, 'stroke-width': 4 }, svg);
      mk('path', { d: 'M 560,180 L 600,192 L 600,308 L 560,320 Z', fill: '#3a4a5c' }, svg);
      mk('path', { d: 'M 390,186 L 360,196 L 360,304 L 390,314 Z', fill: '#3a4a5c' }, svg);
      mk('rect', { x: 400, y: 188, width: 150, height: 124, rx: 16, fill: shade(c.color, 0.15), stroke: dk, 'stroke-width': 2 }, svg);
      txt(svg, 700, 136, 'front ➜', { 'font-size': 22, 'font-weight': 800, fill: '#333' });
      var SP = [
        { k: 'front', n: 'Front', x: 800, y: 250, lx: 800, ly: 330 },
        { k: 'back', n: 'Back', x: 190, y: 250, lx: 190, ly: 330 },
        { k: 'driver', n: 'Driver side', x: 470, y: 70, lx: 534, ly: 79, a: 'start' },
        { k: 'pass', n: 'Passenger side', x: 470, y: 410, lx: 534, ly: 419, a: 'start' },
        { k: 'inside', n: 'Inside', x: 475, y: 236, lx: 475, ly: 300 }
      ];
      var strip = mk('g', {}, svg);
      mk('rect', { x: 0, y: 470, width: 1000, height: 130, fill: '#1c2030' }, strip);
      var taken = 0, spots = [];
      SP.forEach(function (s) {
        var g = mk('g', { class: 'sell-spot', role: 'button', tabindex: 0, 'aria-label': 'Take a photo: ' + s.n }, svg);
        mk('circle', { cx: s.x, cy: s.y, r: 44, fill: '#2a2f6b', stroke: '#fff', 'stroke-width': 4 }, g);
        txt(g, s.x, s.y + 12, '📷', { 'font-size': 34 });
        var lw = s.n.length * 13 + 24, lx = s.a === 'start' ? s.lx - 10 : s.lx - lw / 2;
        mk('rect', { x: lx, y: s.ly - 28, width: lw, height: 38, rx: 10, fill: 'rgba(16,18,30,.82)' }, g);
        txt(g, s.a === 'start' ? s.lx + 2 : s.lx, s.ly, s.n, { 'font-size': 22, 'font-weight': 800, fill: '#fff', 'text-anchor': s.a || 'middle' });
        function go() { if (g.classList.contains('taken')) return; snap(s, g); }
        g.addEventListener('click', go); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        spots.push(g);
      });
      function shotStep() { setStep('Tap each camera to take a photo. ' + (5 - taken) + ' left.', spots.filter(function (g) { return !g.classList.contains('taken'); })); }
      shotStep();
      function snap(s, g) {
        g.classList.add('taken'); var i = taken++, sx = 16 + i * 196, sy = 478;
        if (CC.simFx) CC.simFx.sfx.click();
        var fl = mk('rect', { width: 1000, height: 600, fill: '#fff', opacity: 0.8, 'pointer-events': 'none' }, svg);
        if (!RM && fl.animate) fl.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 350, fill: 'forwards' });
        setTimeout(function () { fl.remove(); }, RM ? 60 : 360);
        var cid = 'slclip' + (++st.clip), t = mk('g', { class: 'sell-pop' }, strip), cp = mk('clipPath', { id: cid }, t);
        mk('rect', { x: sx, y: sy, width: 180, height: 88, rx: 8 }, cp);
        var p = mk('g', { 'clip-path': 'url(#' + cid + ')' }, t);
        mk('rect', { x: sx, y: sy, width: 180, height: 88, fill: '#bfe0f7' }, p);
        mk('rect', { x: sx, y: sy + 62, width: 180, height: 26, fill: '#c5c8ce' }, p);
        var A = CC.usedcarArt;
        if (s.k === 'driver' || s.k === 'pass') drawCar(p, c, sx + 6, sy + 14, 0.168, s.k === 'pass');
        else if (s.k === 'inside') { mk('rect', { x: sx, y: sy, width: 180, height: 88, fill: '#30333a' }, p); mk('rect', { x: sx, y: sy + 30, width: 180, height: 30, fill: '#2b2d33' }, p); mk('circle', { cx: sx + 50, cy: sy + 45, r: 12, fill: '#0f1013', stroke: '#777' }, p); mk('circle', { cx: sx + 82, cy: sy + 45, r: 12, fill: '#0f1013', stroke: '#777' }, p); mk('rect', { x: sx + 40, y: sy + 64, width: 100, height: 24, rx: 8, fill: '#555b68' }, p); }
        else if (A && A.carFront && A.carRear) { var k = 0.085, fg = mk('g', { transform: 'translate(' + (sx + 90 - 800 * k) + ',' + (sy + 84 - 840 * k) + ') scale(' + k + ')' }, p); (s.k === 'front' ? A.carFront : A.carRear)(fg, c, { cx: 800, gy: 840 }); }
        else txt(p, sx + 90, sy + 60, '🚗', { 'font-size': 44 });
        mk('rect', { x: sx, y: sy, width: 180, height: 88, rx: 8, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, t);
        txt(t, sx + 90, 592, s.n, { 'font-size': 22, 'font-weight': 800, fill: '#fff' });
        if (taken < 5) { shotStep(); return; }
        good();
        say('<b>✓ Every side, plus the inside.</b> Buyers want to see the whole car before they call. Now write the ad.', 'good');
        nextBtn('Write the ad', ad);
      }
    }
    function ad() {
      var c = st.car;
      newSvg(600, 'Your ad on a phone, and two lines to choose from');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      mk('rect', { x: 14, y: 10, width: 432, height: 580, rx: 30, fill: '#0b0c14' }, svg);
      mk('rect', { x: 28, y: 26, width: 404, height: 550, rx: 18, fill: '#fff' }, svg);
      mk('path', { d: 'M 28,74 L 28,44 Q 28,26 46,26 L 414,26 Q 432,26 432,44 L 432,74 Z', fill: '#1f6f54' }, svg);
      txt(svg, 230, 60, '🚗 Your ad', { 'font-size': 24, 'font-weight': 900, fill: '#fff' });
      photo(svg, 40, 84, 380, 160, true);
      txt(svg, 44, 284, money(st.price), { 'font-size': 32, 'font-weight': 900, fill: '#0a7a45', 'text-anchor': 'start' });
      var body = mk('g', {}, svg), lineY = 318;
      var right = mk('g', {}, svg);
      var ROUNDS = [
        { q: 'Which line describes your car?', ok: carName(c) + ', ' + c.miles.toLocaleString('en-US') + ' miles, clean title in my name.', bad: 'Low miles! Barely driven! Like new!',
          why: '<b>✗ That isn’t true.</b> ' + c.miles.toLocaleString('en-US') + ' miles is normal for a car this age. Buyers will see the real miles on the dash and on the vehicle history report, and then they won’t trust anything else you said.',
          fix: 'Give the real facts: the year, the miles, and the title.', yes: '<b>✓ The real facts.</b> Buyers trust an ad that matches the car.' },
        { q: c.prob.what + '. Which line goes in the ad?', ok: c.prob.ok, bad: c.prob.bad,
          why: '<b>✗ That hides a problem you know about.</b> Hiding a known problem is wrong: it’s dishonest, and the buyer pays for something that isn’t true. They’ll likely find it on the test drive or the mechanic’s inspection anyway, and then the deal (and your trust) is gone.',
          fix: 'Be honest: say what’s wrong. Your price can reflect it.', yes: '<b>✓ Honest.</b> Telling buyers about a problem builds trust and keeps you out of trouble.' },
        { q: 'A buyer may want a mechanic to check the car. Pick a line.', ok: 'Records included. Your mechanic is welcome to inspect it.', bad: 'Sold as is. No mechanics. No inspections.',
          why: '<b>✗ Buyers see that as a red flag.</b> A seller who won’t let a mechanic look seems to be hiding something, so careful buyers walk away.',
          fix: 'Welcome a pre-purchase inspection, and show your records.', yes: '<b>✓ Open and honest.</b> Records plus an inspection make buyers comfortable.' }
      ];
      var ri = 0;
      function addLine(s) {
        var ls = wrap(s, 30), g = mk('g', { class: 'sell-pop' }, body);
        ls.forEach(function (l, i) { txt(g, 44, lineY + i * 28, l, { 'font-size': 22, fill: '#1c2030', 'text-anchor': 'start' }); });
        lineY += ls.length * 28 + 14;
      }
      function round() {
        right.innerHTML = '';
        var r = ROUNDS[ri];
        txt(right, 715, 50, 'Line ' + (ri + 1) + ' of 3', { 'font-size': 22, 'font-weight': 800, fill: '#555' });
        var ql = wrap(r.q, 38);
        ql.forEach(function (l, i) { txt(right, 715, 90 + i * 32, l, { 'font-size': 26, 'font-weight': 900, fill: '#1c2030' }); });
        var opts = shuffle([{ k: 'ok', icon: '📝', label: r.ok }, { k: 'bad', icon: '📝', label: r.bad }]);
        var gs = choiceCol(right, 470, 90 + ql.length * 32, 515, 16, opts, function (o, g) {
          offAll(gs); if (o.k === 'ok') { g.classList.remove('off'); g.classList.add('chosen'); }
          if (o.k === 'ok') { good(); say(r.yes, 'good'); }
          else { miss(); say(r.why + '<div class="rightans">' + r.fix + ' This line goes in the ad instead: “' + ui.esc(r.ok) + '”</div>', 'bad'); }
          addLine(r.ok); ri++;
          if (ri < ROUNDS.length) nextBtn('Next line', round);
          else { say((o.k === 'ok' ? r.yes + ' ' : '') + '<b>Your ad is done:</b> clear photos, the real facts, the known problem, and inspections welcome. Honest ads sell cars.', o.k === 'ok' ? 'good' : ''); nextBtn('Next: meet the buyer', stage4); }
        });
        setStep(ui.esc(r.q), gs);
      }
      round();
    }

    /* ================= 4. Meet the buyer ================= */
    function place(g, k, x, y) {
      var w = 310, h = 320;
      if (k === 'police') {
        mk('rect', { x: x, y: y, width: w, height: h, fill: '#bfe0f7' }, g);
        mk('circle', { cx: x + w - 40, cy: y + 40, r: 24, fill: '#ffe27a' }, g);
        mk('rect', { x: x + 30, y: y + 70, width: 250, height: 120, fill: '#d9d4c7', stroke: '#8a8576', 'stroke-width': 3 }, g);
        mk('rect', { x: x + 90, y: y + 80, width: 130, height: 36, rx: 6, fill: '#1f3f8a' }, g);
        txt(g, x + 155, y + 107, 'POLICE', { 'font-size': 24, 'font-weight': 900, fill: '#fff' });
        [60, 130, 200].forEach(function (wx) { mk('rect', { x: x + wx, y: y + 130, width: 44, height: 40, fill: '#7fa8d0' }, g); });
        mk('rect', { x: x, y: y + 190, width: w, height: 130, fill: '#9a9da3' }, g);
        mk('rect', { x: x + 50, y: y + 222, width: 210, height: 70, fill: 'none', stroke: '#f5c537', 'stroke-width': 4, 'stroke-dasharray': '12 8' }, g);
        txt(g, x + 155, y + 266, 'SAFE' + NB + 'TRADE', { 'font-size': 24, 'font-weight': 900, fill: '#f5c537' });
        txt(g, x + 262, y + 108, '📹', { 'font-size': 26 });
        [[24, '#2f5d9e'], [282, '#9e2a2b']].forEach(function (p) { mk('circle', { cx: x + p[0], cy: y + 216, r: 9, fill: '#c98f63' }, g); mk('rect', { x: x + p[0] - 8, y: y + 226, width: 16, height: 26, rx: 6, fill: p[1] }, g); });
      } else if (k === 'home') {
        mk('rect', { x: x, y: y, width: w, height: h, fill: '#0e1530' }, g);
        mk('circle', { cx: x + 250, cy: y + 50, r: 22, fill: '#e8e6d0' }, g); mk('circle', { cx: x + 260, cy: y + 44, r: 20, fill: '#0e1530' }, g);
        [[40, 40], [120, 70], [190, 30]].forEach(function (s) { mk('circle', { cx: x + s[0], cy: y + s[1], r: 2.5, fill: '#fff' }, g); });
        mk('rect', { x: x, y: y + 230, width: w, height: 90, fill: '#1a1c22' }, g);
        mk('rect', { x: x + 60, y: y + 130, width: 190, height: 110, fill: '#3a3550' }, g);
        mk('path', { d: 'M ' + (x + 45) + ',' + (y + 132) + ' L ' + (x + 155) + ',' + (y + 70) + ' L ' + (x + 265) + ',' + (y + 132) + ' Z', fill: '#2a2540' }, g);
        mk('rect', { x: x + 140, y: y + 180, width: 34, height: 60, fill: '#1c1a28' }, g);
        mk('circle', { cx: x + 190, cy: y + 176, r: 30, fill: '#ffe9a0', opacity: 0.18 }, g);
        mk('rect', { x: x + 82, y: y + 156, width: 36, height: 30, fill: '#6b6040' }, g);
      } else {
        mk('rect', { x: x, y: y, width: w, height: h, fill: '#141826' }, g);
        mk('rect', { x: x, y: y + 200, width: w, height: 120, fill: '#2a2c31' }, g);
        for (var i = 0; i < 4; i++) mk('rect', { x: x + 20 + i * 80, y: y + 230, width: 6, height: 70, fill: '#55575e' }, g);
        mk('rect', { x: x + 238, y: y + 60, width: 8, height: 150, fill: '#444' }, g);
        mk('path', { d: 'M ' + (x + 242) + ',' + (y + 66) + ' L ' + (x + 180) + ',' + (y + 300) + ' L ' + (x + 300) + ',' + (y + 300) + ' Z', fill: '#ffe9a0', opacity: 0.08 }, g);
        mk('circle', { cx: x + 242, cy: y + 64, r: 9, fill: '#ffe9a0', opacity: 0.5 }, g);
      }
      mk('rect', { x: x, y: y, width: w, height: h, rx: 10, fill: 'none', stroke: '#1c2030', 'stroke-width': 4 }, g);
    }
    function stage4() {
      begin(3);
      newSvg(600, 'Three places to meet a buyer');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      var P = { police: ['Police station lot,', 'in the daytime'], home: ['Your home,', 'at night'], empty: ['Empty parking lot,', 'after dark'] };
      var order = shuffle(['police', 'home', 'empty']), hits = [];
      order.forEach(function (k, i) {
        var x = 20 + i * 330, cid = 'slclip' + (++st.clip), cp = mk('clipPath', { id: cid }, svg);
        mk('rect', { x: x, y: 24, width: 310, height: 320, rx: 10 }, cp);
        var g = mk('g', { 'clip-path': 'url(#' + cid + ')' }, svg); place(g, k, x, 24);
        txt(svg, x + 155, 382, P[k][0], { 'font-size': 24, 'font-weight': 900, fill: '#1c2030' });
        txt(svg, x + 155, 412, P[k][1], { 'font-size': 24, 'font-weight': 900, fill: '#1c2030' });
        var h = mk('rect', { x: x, y: 24, width: 310, height: 400, rx: 12, fill: 'rgba(0,0,0,0)', stroke: '#2a2f6b', 'stroke-width': 4, class: 'sell-btn', role: 'button', tabindex: 0, 'aria-label': P[k].join(' ') }, svg);
        h.k = k; hits.push(h);
        function go() { if (!h.classList.contains('off')) pickPlace(h); }
        h.addEventListener('click', go); h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      function placeStep() { setStep('Where will you meet the buyer? Tap a place.', live(hits)); }
      placeStep();
      var RIGHT = 'Meet in a busy public place in daylight. Many police stations have a safe-trade spot with cameras.';
      function pickPlace(h) {
        if (h.k === 'home') {
          miss(); h.classList.add('off'); h.setAttribute('fill', 'rgba(238,241,245,.6)');
          banner('Result: a stranger now knows where you live, and it’s dark with nobody around.', 450, true);
          say('<b>✗ Not at home at night.</b> A stranger learns where you live, and in the dark there’s nobody around to help if something goes wrong.<div class="rightans">' + RIGHT + '</div>', 'bad');
          placeStep(); return;
        }
        if (h.k === 'empty') {
          miss(); h.classList.add('off'); h.setAttribute('fill', 'rgba(238,241,245,.6)');
          banner('Result: no people, no cameras, no help if something goes wrong.', 450, true);
          say('<b>✗ Not an empty lot after dark.</b> There are no people and no cameras, so nobody can help if the meeting goes bad.<div class="rightans">' + RIGHT + '</div>', 'bad');
          placeStep(); return;
        }
        offAll(hits); good();
        banner('Busy, public, daytime, and cameras are watching.', 450, false);
        say('<b>✓ A safe public place.</b> ' + RIGHT + ' Bringing a friend along is smart too.', 'good');
        nextBtn('Next: answer buyers', buyers);
      }
    }
    function buyers() {
      newSvg(600, 'A phone with a message from a buyer, and two buttons');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      mk('rect', { x: 30, y: 12, width: 440, height: 576, rx: 34, fill: '#0b0c14' }, svg);
      mk('rect', { x: 46, y: 42, width: 408, height: 530, rx: 18, fill: '#f6f4ef' }, svg);
      mk('rect', { x: 210, y: 22, width: 80, height: 8, rx: 4, fill: '#2a2d40' }, svg);
      txt(svg, 250, 78, 'Messages about your car', { 'font-size': 22, 'font-weight': 900, fill: '#1c2030' });
      var M = shuffle([
        { n: st.car.buyer.split(' ')[0], t: 'Hi! Is it still for sale? Can I see it Saturday at noon at the police station lot? I’d like my mechanic to check it first.', ok: 'meet',
          yes: '<b>✓ A good buyer.</b> They want to meet at a safe place, and wanting a mechanic to check it is smart. Honest sellers allow it.',
          no: '<b>✗ This buyer is fine.</b> A daytime meeting at the police station lot is safe, and wanting a mechanic to check the car is smart. Honest sellers allow it.', fix: 'Reply and set up the meeting.' },
        { n: 'carbuyer_2291', t: 'I want it! I’ll mail you a check for $2,000 MORE than your price. Just send the extra back to my shipper.', ok: 'no', lose: 2000,
          yes: '<b>✓ Red flag: an overpayment scam.</b> The check is fake. It can look fine at first, then bounce days later, after you sent the “extra” from your own money.',
          no: '<b>✗ That’s a scam.</b> The check is fake. It can look fine at first, then it bounces days later. By then you’ve sent the “extra” $2,000 back from your own money, and it’s gone.', fix: 'Say no. Never take more than your price, and never send money back.' },
        { n: 'J. Smith', t: 'I’m out of the country, so I can’t see it. I’ll pay extra by check. You send the extra back to me with gift cards.', ok: 'no', lose: 800,
          yes: '<b>✓ Red flag.</b> A buyer who won’t see the car, pays extra, and wants money sent back is running a scam.',
          no: '<b>✗ That’s a scam.</b> The check bounces, and the gift cards you sent are gone for good. Real buyers come see the car and pay the agreed price.', fix: 'Say no. Never take more than your price, and never send “the extra” back.' }
      ]), mi = 0;
      var screen = mk('g', {}, svg), right = mk('g', {}, svg);
      function one() {
        screen.innerHTML = ''; right.innerHTML = ''; if (svg.ban && svg.ban.parentNode) svg.ban.remove();
        var m = M[mi];
        txt(screen, 70, 130, m.n, { 'font-size': 24, 'font-weight': 900, fill: '#1f3f8a', 'text-anchor': 'start' });
        bubble(screen, 66, 148, 368, m.t);
        txt(screen, 250, 552, 'Message ' + (mi + 1) + ' of ' + M.length, { 'font-size': 22, fill: '#666' });
        var gs = choiceCol(right, 500, 150, 470, 16, [{ k: 'meet', icon: '💬', label: 'Reply: let’s meet' }, { k: 'no', icon: '🚫', label: 'Say no: red flag' }], function (o, g) {
          offAll(gs); g.classList.remove('off'); g.classList.add('chosen');
          if (o.k === m.ok) { good(); say(m.yes + (m.ok === 'no' ? '<div class="rightans">Never take more than your price, and never send money back.</div>' : ''), 'good'); }
          else {
            miss();
            if (m.lose) banner('Result: the check bounces. You lose the ' + money(m.lose) + ' you sent back.', 380, true, 490, 490);
            else banner('Result: you turned away an honest buyer.', 380, true, 490, 490);
            if (m.lose && CC.simFx) CC.simFx.noise(0.6, 0.3, 700);
            say(m.no + '<div class="rightans">' + m.fix + '</div>', 'bad');
          }
          mi++;
          if (mi < M.length) nextBtn('Next message', one); else nextBtn('Next: paperwork', stage5);
        });
        setStep('Read the message. Meet this buyer, or say no?', gs);
      }
      one();
    }

    /* ================= 5. Paperwork ================= */
    function stage5() {
      begin(4);
      var c = st.car;
      newSvg(600, 'The car title with a seller line and a buyer line, and your signature');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      mk('rect', { x: 30, y: 16, width: 650, height: 568, rx: 10, fill: '#fbf7ea', stroke: '#7a6a3a', 'stroke-width': 4 }, svg);
      mk('rect', { x: 44, y: 30, width: 622, height: 540, rx: 6, fill: 'none', stroke: '#b9a86a', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
      txt(svg, 355, 78, 'CERTIFICATE OF TITLE', { 'font-size': 32, 'font-weight': 900, fill: '#3a2f10', 'letter-spacing': 2 });
      txt(svg, 70, 134, 'Vehicle: ' + carName(c), { 'font-size': 24, fill: '#222', 'text-anchor': 'start' });
      txt(svg, 70, 172, 'VIN: ' + c.vin, { 'font-size': 24, fill: '#222', 'text-anchor': 'start', 'font-family': 'ui-monospace,Menlo,monospace' });
      txt(svg, 70, 210, 'Odometer: ' + c.miles.toLocaleString('en-US') + ' miles', { 'font-size': 24, fill: '#222', 'text-anchor': 'start' });
      txt(svg, 70, 248, 'Owner: You', { 'font-size': 24, fill: '#222', 'text-anchor': 'start' });
      txt(svg, 70, 330, 'Seller signature', { 'font-size': 24, 'font-weight': 800, fill: '#3a2f10', 'text-anchor': 'start' });
      mk('line', { x1: 70, y1: 390, x2: 640, y2: 390, stroke: '#3a2f10', 'stroke-width': 3 }, svg);
      txt(svg, 70, 450, 'Buyer signature', { 'font-size': 24, 'font-weight': 800, fill: '#3a2f10', 'text-anchor': 'start' });
      mk('line', { x1: 70, y1: 510, x2: 640, y2: 510, stroke: '#3a2f10', 'stroke-width': 3 }, svg);
      var SELL = { x: 56, y: 300, w: 610, h: 106 }, BUY = { x: 56, y: 420, w: 610, h: 106 };
      var sh = hitRect(SELL, 'Seller signature line'), bh = hitRect(BUY, 'Buyer signature line');
      var sg = mk('g', { class: 'sell-item', role: 'button', tabindex: 0, 'aria-label': 'Your signature' }, svg);
      mk('rect', { x: -140, y: -56, width: 280, height: 112, rx: 14, fill: '#fff', stroke: '#2a2f6b', 'stroke-width': 3 }, sg);
      mk('path', { d: 'M -110,10 q 20,-40 34,0 t 30,-6 q 14,-30 26,4 t 34,-8 q 20,-14 40,6 q 14,10 52,-10', stroke: '#1f3f8a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, sg);
      txt(sg, 0, 44, '✍️ Your signature', { 'font-size': 22, 'font-weight': 800, fill: '#2a2f6b' });
      say('The buyer’s mechanic checked the car, and the buyer paid you <b>' + money(st.price) + '</b>. Get paid first, then sign the car over.');
      function sigStep() { setStep('You’re the seller. Drag your signature onto the right line of the title.', [sg]); }
      var sig = draggable(sg, 840, 250, {
        move: function (it) { sh.classList.toggle('near', inR(it, SELL)); bh.classList.toggle('near', inR(it, BUY)); },
        drop: dropSig,
        tap: function (it) { select(it); setStep('Now tap the line where you sign.', [sh, bh]); }
      });
      tapTarget(sh, SELL, dropSig); tapTarget(bh, BUY, dropSig);
      sigStep();
      function dropSig(it) {
        sh.classList.remove('near'); bh.classList.remove('near');
        if (inR(it, BUY)) {
          miss(); it.home();
          say('<b>✗ That’s the buyer’s line.</b> You’re the seller. The buyer signs their own part.<div class="rightans">Sign on the <b>Seller</b> line. (Titles look different in every state, so read the labels.)</div>', 'bad');
          sigStep(); return;
        }
        if (!inR(it, SELL)) { it.home(); return; }
        it.lock = true; sg.classList.add('sell-lock'); it.place(360, 350); sg.querySelector('rect').setAttribute('fill', 'none'); sg.querySelector('rect').setAttribute('stroke', 'none');
        sg.lastChild.textContent = ''; good();
        say('<b>✓ Signed on the seller line.</b> Signing over the title moves ownership to the buyer.', 'good');
        whatNext();
      }
      function whatNext() {
        var g = mk('g', {}, svg);
        var gs = choiceCol(g, 700, 140, 286, 16, shuffle([{ k: 'keys', icon: '🔑', label: 'Hand over the keys now' }, { k: 'bill', icon: '📄', label: 'Write a bill of sale first' }]), function (o, b) {
          if (o.k === 'keys') {
            miss(); b.classList.add('off');
            say('<b>✗ Not yet.</b> Skipping the bill of sale is a mistake. Without it, you have no proof of the sale: the date, the price, which car, or who bought it. If a question ever comes up later, you can’t prove anything.' +
              '<div class="rightans">Write a bill of sale first: the date, the price, the VIN, and both names.</div>', 'bad');
            setStep('What do you do now? Pick one on the right.', live(gs)); return;
          }
          offAll(gs); b.classList.remove('off'); b.classList.add('chosen'); good();
          say('<b>✓ Bill of sale first.</b> It’s your proof of the sale.', 'good');
          nextBtn('Fill in the bill of sale', bill);
        });
        setStep('What do you do now? Pick one on the right.', gs);
      }
    }
    function bill() {
      var c = st.car;
      newSvg(600, 'A blank bill of sale and five cards to drag onto it');
      mk('rect', { width: 1000, height: 600, fill: '#eef1f5' }, svg);
      mk('rect', { x: 20, y: 14, width: 630, height: 572, rx: 10, fill: '#fff', stroke: '#9aa0aa', 'stroke-width': 3 }, svg);
      txt(svg, 335, 64, 'BILL OF SALE', { 'font-size': 32, 'font-weight': 900, fill: '#1c2030', 'letter-spacing': 2 });
      var today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      var F = [
        { k: 'date', n: 'Date', v: today, d: 'the date of the sale' },
        { k: 'price', n: 'Price', v: money(st.price), d: 'the price the buyer paid' },
        { k: 'vin', n: 'VIN', v: c.vin, d: 'the car’s VIN, which proves which car was sold' },
        { k: 'seller', n: 'Seller', v: 'Your name', d: 'your name, the seller' },
        { k: 'buyer', n: 'Buyer', v: c.buyer, d: 'the buyer’s name' }
      ];
      var blanks = [], left = F.length;
      F.forEach(function (f, i) {
        var y = 100 + i * 90;
        txt(svg, 44, y + 38, f.n, { 'font-size': 24, 'font-weight': 900, fill: '#1c2030', 'text-anchor': 'start' });
        var r = { x: 160, y: y, w: 470, h: 60 };
        mk('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 10, fill: '#f6f7fa', stroke: '#9aa0aa', 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
        r.f = f; r.hit = hitRect(r, f.n + ' blank'); blanks.push(r);
      });
      var foot = txt(svg, 335, 568, '', { 'font-size': 22, 'font-weight': 800, fill: '#0a7a45' });
      var chips = [];
      shuffle(F).forEach(function (f, i) {
        var g = mk('g', { class: 'sell-item', role: 'button', tabindex: 0, 'aria-label': f.v }, svg);
        mk('rect', { x: -160, y: -30, width: 320, height: 60, rx: 30, fill: '#2a2f6b', stroke: '#6c74b8', 'stroke-width': 3 }, g);
        txt(g, 0, 9, f.v, f.k === 'vin' ? { 'font-size': 22, 'font-weight': 800, fill: '#fff', 'font-family': 'ui-monospace,Menlo,monospace' } : { 'font-size': 24, 'font-weight': 800, fill: '#fff' });
        var it = draggable(g, 820, 130 + i * 90, { move: hover, drop: dropChip, tap: function (x) { select(x); setStep('Now tap the blank where it goes.', blanks.filter(function (b) { return !b.done; }).map(function (b) { return b.hit; })); } });
        it.f = f; chips.push(it);
      });
      blanks.forEach(function (b) { tapTarget(b.hit, b, dropChip); });
      function hover(it) { blanks.forEach(function (b) { b.hit.classList.toggle('near', !b.done && inR(it, b)); }); }
      function chipStep() { setStep('Drag each card onto its blank on the bill of sale. ' + left + ' left.', chips.filter(function (x) { return !x.lock; }).map(function (x) { return x.g; })); }
      chipStep();
      function dropChip(it) {
        blanks.forEach(function (b) { b.hit.classList.remove('near'); });
        var b = null; blanks.forEach(function (r) { if (!r.done && inR(it, r)) b = r; });
        if (!b) { it.home(); return; }
        if (b.f.k !== it.f.k) {
          miss(); it.home();
          say('<b>✗ Not on the ' + b.f.n + ' line.</b> That card is ' + it.f.d + '.<div class="rightans">It goes on the <b>' + it.f.n + '</b> line.</div>', 'bad');
          chipStep(); return;
        }
        b.done = true; it.lock = true; it.g.classList.add('sell-lock'); it.place(b.x + b.w / 2, b.y + b.h / 2);
        it.g.querySelector('rect').setAttribute('fill', '#1f6f54'); left--; good();
        if (left) { say('<b>✓ ' + b.f.n + '.</b> A bill of sale needs ' + it.f.d + '.', 'good'); chipStep(); return; }
        foot.textContent = 'Signed by the seller and the buyer';
        say('<b>✓ The bill of sale is complete:</b> date, price, VIN, and both names. You both sign it, and each of you keeps a copy. It’s proof of the price, the date, and who bought the car.', 'good');
        nextBtn('Hand over the keys', keys);
      }
    }
    function keys() {
      var c = st.car;
      newSvg(600, 'The buyer with an open hand, and your car keys');
      mk('rect', { width: 1000, height: 600, fill: '#bfe0f7' }, svg);
      mk('rect', { y: 440, width: 1000, height: 160, fill: '#9a9da3' }, svg);
      drawCar(svg, c, 450, 300, 0.45, true);
      /* the buyer */
      mk('circle', { cx: 170, cy: 170, r: 46, fill: '#c98f63' }, svg);
      mk('path', { d: 'M 100,440 L 110,270 Q 120,230 170,226 Q 220,230 230,270 L 240,440 Z', fill: '#2f5d9e' }, svg);
      mk('path', { d: 'M 222,280 Q 280,300 316,320', stroke: '#2f5d9e', 'stroke-width': 32, 'stroke-linecap': 'round', fill: 'none' }, svg);
      mk('ellipse', { cx: 338, cy: 330, rx: 34, ry: 18, fill: '#c98f63' }, svg);
      txt(svg, 170, 480, c.buyer.split(' ')[0] + ' (buyer)', { 'font-size': 24, 'font-weight': 900, fill: '#1c2030' });
      var HAND = { x: 270, y: 260, w: 150, h: 140 }, hh = hitRect(HAND, 'The buyer’s hand');
      var kg = mk('g', { class: 'sell-item', role: 'button', tabindex: 0, 'aria-label': 'Car keys' }, svg);
      mk('rect', { x: -70, y: -60, width: 140, height: 120, fill: 'rgba(0,0,0,0)' }, kg);
      mk('circle', { cx: -20, cy: -20, r: 22, fill: 'none', stroke: '#b9bec7', 'stroke-width': 7 }, kg);
      mk('rect', { x: -6, y: -14, width: 60, height: 16, rx: 4, fill: '#c9ccd2', stroke: '#777', 'stroke-width': 2 }, kg);
      mk('rect', { x: -40, y: 4, width: 44, height: 50, rx: 12, fill: '#1c2030' }, kg);
      txt(kg, 0, 86, 'Keys', { 'font-size': 24, 'font-weight': 900, fill: '#1c2030' });
      var kk = draggable(kg, 880, 470, {
        move: function (it) { hh.classList.toggle('near', inR(it, HAND)); },
        drop: dropKeys,
        tap: function (it) { select(it); setStep('Now tap the buyer’s hand.', [hh]); }
      });
      tapTarget(hh, HAND, dropKeys);
      setStep('Drag the keys into the buyer’s hand.', [kg]);
      function dropKeys(it) {
        hh.classList.remove('near');
        if (!inR(it, HAND)) { it.home(); return; }
        it.lock = true; kg.classList.add('sell-lock'); it.place(340, 300); good();
        txt(svg, 730, 570, 'SOLD!', { 'font-size': 64, 'font-weight': 900, fill: '#b0101e', class: 'sell-pop' });
        say('<b>✓ Sold!</b> Paid, title signed, bill of sale written, keys handed over.', 'good');
        plates();
      }
      function plates() {
        var g = mk('g', {}, svg), tries = 0;
        mk('rect', { x: 470, y: 140, width: 520, height: 44, rx: 10, fill: 'rgba(16,18,30,.82)' }, g);
        txt(g, 730, 171, 'License plates and telling the DMV?', { 'font-size': 22, 'font-weight': 800, fill: '#fff' });
        var gs = choiceCol(g, 470, 194, 520, 12, shuffle([
          { k: 'check', icon: '📋', label: 'Check my state’s rules' },
          { k: 'nothing', icon: '🤷', label: 'Do nothing. It’s the buyer’s job now.' }
        ]), function (o, b) {
          if (o.k === 'nothing') {
            miss(); b.classList.add('off');
            say('<b>✗ Don’t guess.</b> States have different rules, and some give the seller jobs after the sale, like dealing with the license plates or telling the DMV the car was sold.' +
              '<div class="rightans">Check your state’s rules before or right after you sell.</div>', 'bad');
            setStep('Plates and the DMV: what do you do? Pick one.', live(gs)); return;
          }
          offAll(gs); b.classList.remove('off'); b.classList.add('chosen'); good();
          say('<b>✓ Check your state’s rules.</b> Every state is different about license plates and telling the DMV the car was sold. Look it up for your state.', 'good');
          nextBtn('See my score', finish);
        });
        setStep('Plates and the DMV: what do you do? Pick one.', gs);
      }
    }

    /* ================= End ================= */
    function finish() {
      st.stage = 5; pills();
      var pct = Math.max(0, 100 - st.mistakes * 5);
      ui.setBest('sim:sellcar', pct); if (!st.mistakes) ui.confetti();
      var recap = [
        'Get it ready: clean it inside and out, and gather the maintenance records.',
        'Price it with a guide (like Kelley Blue Book). Too high: no calls. Too low: you lose money. Reliable cars keep their value, and more buyers than cars means higher prices.',
        'Take good photos in daylight with a clean background: every side plus the inside.',
        'Be honest in the ad. Hiding a known problem is wrong. Welcome a mechanic’s inspection.',
        'Meet in a busy, safe public place in daylight, like a police station’s safe-trade spot. Never take an overpayment or send “the extra” back.',
        'Get paid, sign the title on the seller line, write a bill of sale (date, price, VIN, both names), keep a copy, then hand over the keys.',
        'Plates and the DMV: check your state’s rules.'
      ];
      main.innerHTML = '<div class="card inner"><div class="sell-score">' + pct + '%</div><div>You sold your ' + ui.esc(carName(st.car)) + ' for <b>' + money(st.price) + '</b>.</div>' +
        '<div>Mistakes: <b>' + st.mistakes + '</b> (getting ready ' + st.per[0] + ', price ' + st.per[1] + ', photos and ad ' + st.per[2] + ', meeting ' + st.per[3] + ', paperwork ' + st.per[4] + ')</div>' +
        '<h3 style="margin:14px 0 6px">The order to sell a car</h3><ol class="sell-recap">' + recap.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol>' +
        ui.sayBtn('Your score: ' + pct + ' percent. Mistakes: ' + st.mistakes + '. ' + recap.join(' '), 'Read') + '</div>';
      clearFb(); svg = null;
      act.innerHTML = '<button class="btn primary" id="slagain">Do it again</button>';
      byId('slagain').onclick = function () { ui.stopTalk(); start(); box.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); };
      setStep('Read your results, or tap <b>Do it again</b>.', [byId('slagain')]);
    }

    function start() { st = { stage: 0, mistakes: 0, per: [0, 0, 0, 0, 0], car: newCar(), price: 0, clip: 0 }; showStats(); stage1(); }
    start();
  };
})();
