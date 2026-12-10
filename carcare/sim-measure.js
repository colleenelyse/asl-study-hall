/* asl.cool/carcare: "Measure the brakes" simulator, 2026-12-10.
   Six random parts per run: 2 disc brake pads, 2 drum brake shoes, 2 rotors (the first part is always a worn pad).
   Pads and shoes: drag the ruler so its 0 end sits where the friction material meets the metal (the trap: 0 at the back
   of the metal measures the steel too, and a worn pad looks fine). Class rules: pads at least 1/8 inch, shoes at least 1/16 inch.
   Rotors: drag the micrometer onto the edge where the pads rub (the trap: the rust lip at the very edge reads thicker),
   tap the thimble, then compare with the MIN TH stamp. Under the minimum: replace (never resurface). Above it with grooves
   or a pulsing pedal: resurface (turn) it. Above it and smooth: OK.
   Decide OK / Replace / Resurface (rotors only). Every wrong choice gets a why and the right answer. All art drawn here. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'measure', unit: 'brakes', icon: '📏', title: 'Measure the brakes', sub: 'Measure pads, shoes, and rotors. Is it still good, or time to replace?' });

(function () {
  var CSS = '.ms-tool{cursor:grab}.ms-tool.drag{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.3))}' +
    '.ms-tool.sel{filter:drop-shadow(0 0 8px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
    '.sim .ms-lbl{font:700 24px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .ms-sm{font:700 20px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .ms-big{font:800 34px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .ms-read{font:900 48px system-ui,sans-serif;fill:#14316b;stroke:#fff;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
    '.sim .ms-read.bad{fill:#b3121b}' +
    '.sim .ms-warn{font:800 24px system-ui,sans-serif;fill:#b3121b;stroke:#fff;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim .ms-okt{font:800 24px system-ui,sans-serif;fill:#14632f;stroke:#fff;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim .ms-rul{font:800 26px system-ui,sans-serif;fill:#2d2600;pointer-events:none}' +
    '.sim .ms-lcd{font:800 34px ui-monospace,Menlo,monospace;fill:#14281a;pointer-events:none}' +
    '.sim .ms-stamp{font:900 20px ui-monospace,Menlo,monospace;fill:#2b3038;letter-spacing:1px;pointer-events:none}' +
    '.sim .ms-ring{cursor:pointer}.sim .ms-thim{cursor:pointer}' +
    '.sim .ms-crack{stroke-dasharray:600;stroke-dashoffset:600;animation:mscrack .9s ease-out forwards}@keyframes mscrack{to{stroke-dashoffset:0}}' +
    '@media (prefers-reduced-motion:reduce){.sim .ms-crack{animation:none;stroke-dashoffset:0}}' +
    '.ms-pick{display:flex;flex-wrap:wrap;gap:8px}.ms-pick .btn{font-size:18px}' +
    '.ms-both{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(74,176,245,.12);border:1px solid rgba(74,176,245,.45)}';
  function addCss() { if (document.getElementById('ms-style')) return; var s = document.createElement('style'); s.id = 'ms-style'; s.textContent = CSS; document.head.appendChild(s); }
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- inch fractions, kept in 32nds ---- */
  var PX = 22;            /* screen px per 1/32 inch (close-up: 704 px = 1 inch) */
  var MM = 8;             /* screen px per mm on the rotor close-up */
  var PAD_PLATE = 6, SHOE_TABLE = 4; /* steel thickness in 32nds: 3/16 inch and 1/8 inch */
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function fr(n) { if (!n) return '0'; var g = gcd(n, 32), a = n / g, b = 32 / g; return b === 1 ? String(a) : a + '/' + b; }
  function inch(n) { return fr(n) + ' inch'; }
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three'];
  var DEN = { 2: 'half', 4: 'fourth', 8: 'eighth', 16: 'sixteenth', 32: 'thirty-second' };
  function inchSay(n) {
    if (!n) return 'zero inches'; var g = gcd(n, 32), a = n / g, b = 32 / g;
    if (b === 1) return NUM[a] + (a === 1 ? ' inch' : ' inches');
    return a === 1 ? 'one ' + DEN[b] + ' inch' : NUM[a] + ' ' + DEN[b] + 's of an inch';
  }
  function mm(v) { return v.toFixed(1) + ' mm'; }
  function mmSay(v) { return v.toFixed(1) + ' millimeters'; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var BOTH = 'For your class: 1/8 inch for pads and 1/16 inch for shoes. On a real car: follow the car maker’s service limit; many shops replace pads at 3–4 mm.';
  var BOTH_SAY = 'For your class: one eighth inch for pads and one sixteenth inch for shoes. On a real car: follow the car maker’s service limit. Many shops replace pads at 3 to 4 millimeters.';

  function makeRun() {
    function rotor(kind) {
      var min = pick([20, 22, 24, 26, 28]), t, issue;
      if (kind === 'ok') { t = min + 1 + Math.random() * 2; issue = 'none'; }
      else if (kind === 'replace') { t = min - 0.3 - Math.random() * 0.9; issue = pick(['none', 'grooves', 'pulse']); }
      else { t = min + 1.5 + Math.random() * 1.5; issue = pick(['grooves', 'pulse']); }
      t = Math.round(t * 10) / 10;
      return { type: 'rotor', min: min, t: t, issue: issue, lip: Math.round((0.8 + Math.random() * 0.7) * 10) / 10, vented: Math.random() < 0.6 };
    }
    var kinds = shuffle(['ok', 'replace', 'resurface']).slice(0, 2);
    var pad2 = Math.random() < 0.3 ? pick([1, 2, 3]) : pick([4, 4, 6, 8, 10, 12, 16]);
    var rest = [{ type: 'pad', L: pad2 }, { type: 'shoe', L: pick([0, 1]) }, { type: 'shoe', L: pick([2, 2, 4, 6, 8]) }, rotor(kinds[0]), rotor(kinds[1])];
    return [{ type: 'pad', L: pick([2, 3]), first: true }].concat(shuffle(rest));
  }
  function truth(p) {
    if (p.type === 'pad') return p.L >= 4 ? 'ok' : 'replace';
    if (p.type === 'shoe') return p.L >= 2 ? 'ok' : 'replace';
    if (p.t < p.min) return 'replace';
    return p.issue === 'none' ? 'ok' : 'turn';
  }
  var ANS = { ok: 'OK', replace: 'Replace', turn: 'Resurface' };

  CC.sims.measure = function (box, ui) {
    addCss();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="msstep"></div><div class="simstats" id="msstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="mssvg" viewBox="0 0 1600 1000" aria-label="Brake measuring bench"></svg></div>' +
      '<div id="msfb" class="simfb"></div><div class="actions" id="msact"></div>';
    var svg = document.getElementById('mssvg'), stepEl = document.getElementById('msstep'), fb = document.getElementById('msfb'), act = document.getElementById('msact'), stats = document.getElementById('msstats');
    var st = { mistakes: 0 }, P = null;

    /* ---------- helpers ---------- */
    function live() { return svg.isConnected; }
    function later(f, ms) { setTimeout(function () { if (live()) f(); }, ms); }
    function say(html, text, kind, extra) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read') + (extra || ''); }
    function bad(head, why, right, text) { st.mistakes++; P.miss = true; showStats(); say('<b>✗ ' + head + '</b> ' + why + ' <div class="rightans">' + right + '</div>', text, 'bad'); }
    function showStats() { stats.innerHTML = '<span>Part ' + Math.min(st.i + 1, st.run.length) + ' of ' + st.run.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function step(m, hot, speech) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(speech || m); showStats(); nextOn(hot || []); }
    /* glow what the student can touch now; with a choice, every choice glows */
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); els.forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function txt(p, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, class: cls || 'ms-lbl', 'text-anchor': anchor || 'middle' }, p); t.textContent = s; return t; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function defs() {
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="mssteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".45" stop-color="#9aa4ad"/><stop offset="1" stop-color="#d4d9de"/></linearGradient>' +
        '<linearGradient id="msplate" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b636d"/><stop offset=".5" stop-color="#7d8690"/><stop offset="1" stop-color="#565e68"/></linearGradient>' +
        '<linearGradient id="mswall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e8ee"/><stop offset="1" stop-color="#ccd3db"/></linearGradient>' +
        '<pattern id="mslin" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#8a7a66"/><circle cx="3" cy="4" r="1.4" fill="#6e604f"/><circle cx="10" cy="10" r="1.2" fill="#a39380"/><circle cx="11" cy="3" r="1" fill="#5e5244"/></pattern>' +
        '<pattern id="mshatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="16" height="16" fill="rgba(179,18,27,.25)"/><rect width="6" height="16" fill="rgba(179,18,27,.55)"/></pattern>' +
        '<radialGradient id="msdisc"><stop offset=".55" stop-color="#b9c0c8"/><stop offset=".8" stop-color="#d7dce1"/><stop offset="1" stop-color="#9aa3ac"/></radialGradient>';
    }
    function grind() { F.noise(0.9, 0.5, 2600); F.tone(220, 0.6, 0.15, 'sawtooth'); }
    function scene(title) {
      svg.innerHTML = ''; defs(); act.innerHTML = ''; fb.innerHTML = ''; ui.stopTalk(); svg.classList.remove('picking', 'dragging');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#mswall)' }, svg);
      txt(svg, 40, 60, title, 'ms-big', 'start');
    }

    /* ---------- start ---------- */
    function start() {
      st = { mistakes: 0, i: 0, run: makeRun(), log: [], shownPad: false, shownShoe: false };
      show();
    }
    function show() {
      P = st.run[st.i]; P.miss = false; showStats();
      if (P.type === 'rotor') rotorScene(); else liningScene();
    }

    /* =========================================================== PADS and SHOES (ruler) */
    function drawRuler(g) {
      mk('rect', { x: -26, y: -90, width: 32 * PX + 52, height: 90, rx: 7, fill: '#f2d24a', stroke: '#6b5600', 'stroke-width': 2 }, g);
      st.rulHi = mk('rect', { x: 0, y: -90, width: 0, height: 90, fill: 'rgba(45,108,223,.35)' }, g);
      for (var i = 0; i <= 32; i++) {
        var h = i % 16 === 0 ? 52 : i % 8 === 0 ? 42 : i % 4 === 0 ? 32 : i % 2 === 0 ? 22 : 13;
        mk('line', { x1: i * PX, y1: 0, x2: i * PX, y2: -h, stroke: i === 0 ? '#c0281f' : '#2d2600', 'stroke-width': i === 0 ? 5 : i % 4 ? 2 : 3 }, g);
      }
      [[0, '0'], [8, '1/4'], [16, '1/2'], [24, '3/4'], [32, '1']].forEach(function (q) { var t = txt(g, q[0] * PX + (q[0] === 0 ? 14 : 0), -62, q[1], 'ms-rul'); if (q[0] === 0) t.setAttribute('style', 'fill:#c0281f'); });
      txt(g, 92, -62, 'INCHES', 'ms-rul').setAttribute('style', 'font-size:17px');
      mk('rect', { x: -40, y: -106, width: 32 * PX + 80, height: 126, fill: 'rgba(0,0,0,0)' }, g);
    }
    function liningScene() {
      var pad = P.type === 'pad', metal = pad ? PAD_PLATE : SHOE_TABLE, L = P.L;
      var X0 = 380, mpx = metal * PX, lpx = L * PX, RY = 285;
      scene('Part ' + (st.i + 1) + ': ' + (pad ? 'Disc brake pad' : 'Drum brake shoe') + ' (close-up, side view)');
      st.phase = 'measure'; st.sel = false;
      var part = mk('g', {}, svg);
      if (pad) {
        mk('path', { d: 'M ' + X0 + ' 300 h ' + mpx + ' v 400 h ' + (-mpx) + ' Z', fill: 'url(#msplate)', stroke: '#2a3038', 'stroke-width': 2 }, part);
        mk('rect', { x: X0 - 4, y: 296, width: mpx + 4, height: 14, fill: '#4c535c' }, part);
      } else {
        mk('rect', { x: X0 - 300, y: 478, width: 300, height: 44, fill: 'url(#msplate)', stroke: '#2a3038', 'stroke-width': 2 }, part);
        mk('rect', { x: X0, y: 300, width: mpx, height: 400, fill: 'url(#msplate)', stroke: '#2a3038', 'stroke-width': 2 }, part);
      }
      if (L) {
        mk('rect', { x: X0 + mpx, y: 330, width: lpx, height: 340, fill: 'url(#mslin)', stroke: '#3b3229', 'stroke-width': 2 }, part);
        if (!pad) [400, 600].forEach(function (y) { mk('rect', { x: X0 + mpx, y: y - 7, width: Math.max(4, Math.round(lpx * 0.45)), height: 14, fill: '#7d8690', stroke: '#2a3038', 'stroke-width': 1 }, part); });
      } else {
        mk('rect', { x: X0 + mpx - 4, y: 330, width: 6, height: 340, fill: '#dfe4ea' }, part);
        [400, 600].forEach(function (y) { mk('rect', { x: X0 + mpx - 2, y: y - 7, width: 8, height: 14, fill: '#e9edf1', stroke: '#2a3038', 'stroke-width': 1 }, part); });
      }
      /* labels with leader lines */
      var face = X0 + mpx + lpx;
      mk('line', { x1: X0 + mpx / 2, y1: pad ? 560 : 420, x2: X0 - 40, y2: pad ? 560 : 420, stroke: '#1d2230', 'stroke-width': 2 }, svg);
      txt(svg, X0 - 50, (pad ? 560 : 420) + 8, pad ? 'Steel backing plate' : 'Steel shoe', 'ms-lbl', 'end');
      mk('line', { x1: L ? X0 + mpx + lpx / 2 : face, y1: 470, x2: face + 50, y2: 470, stroke: '#1d2230', 'stroke-width': 2 }, svg);
      txt(svg, face + 60, 478, L ? 'Friction material (lining)' : 'No lining left: bare metal', 'ms-lbl', 'start');
      txt(svg, face + 60, 512, pad ? 'This side rubs the rotor.' : 'This side rubs the drum.', 'ms-sm', 'start');
      if (!pad && L) txt(svg, face + 60, 546, '(rivets hold the lining on)', 'ms-sm', 'start');
      /* inset: where the cut is */
      var ins = mk('g', { transform: 'translate(1290,700)' }, svg);
      mk('rect', { x: -170, y: -120, width: 340, height: 240, rx: 14, fill: '#f4f5f7', stroke: '#b3bcc6', 'stroke-width': 2 }, ins);
      if (pad) {
        mk('path', { d: 'M -120 -50 Q -120 -70 -100 -70 L 100 -70 Q 120 -70 120 -50 L 110 40 Q 100 64 70 64 L -70 64 Q -100 64 -110 40 Z', fill: 'url(#mslin)', stroke: '#3b3229', 'stroke-width': 2 }, ins);
        mk('path', { d: 'M -135 -60 L -120 -80 L 120 -80 L 135 -60', fill: 'none', stroke: '#5b636d', 'stroke-width': 8 }, ins);
      } else {
        mk('path', { d: 'M -130 50 A 150 150 0 0 1 130 50', fill: 'none', stroke: '#8a7a66', 'stroke-width': 22 }, ins);
        mk('path', { d: 'M -112 62 A 132 132 0 0 1 112 62', fill: 'none', stroke: '#6b737c', 'stroke-width': 10 }, ins);
      }
      mk('line', { x1: 0, y1: -100, x2: 0, y2: 85, stroke: '#c0281f', 'stroke-width': 4, 'stroke-dasharray': '10 7' }, ins);
      txt(ins, 0, 108, 'Cut here = the side view', 'ms-sm');
      /* reading layer */
      st.rd = mk('g', {}, svg);
      /* drop spots for the 0 end of the ruler */
      st.rings = [{ k: 'back', x: X0, y: RY }, { k: 'seam', x: X0 + mpx, y: RY }];
      st.rings.forEach(function (r, i) {
        r.el = mk('circle', { cx: r.x, cy: r.y, r: 30, class: 'tring ms-ring', tabindex: 0, role: 'button', 'aria-label': 'Spot ' + 'AB'[i] }, svg);
        r.el.addEventListener('click', function () { if (st.phase === 'measure') placeRuler(r); });
        r.el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'measure') { e.preventDefault(); placeRuler(r); } });
      });
      svg.classList.add('picking');
      /* the ruler */
      var home = [120, 930], R = mk('g', { class: 'ms-tool', tabindex: 0, role: 'button', 'aria-label': 'Ruler' }, svg);
      drawRuler(R); st.R = R; st.rhome = home;
      st.rlbl = txt(svg, home[0] + 16 * PX, home[1] + 34, 'RULER (inches)', 'ms-sm');
      function place(x, y) { R.setAttribute('transform', 'translate(' + x + ',' + y + ')'); R.x = x; R.y = y; }
      st.placeR = place; place(home[0], home[1]);
      var grab = null;
      function nearest(x, y) { var b = null, bd = 70; st.rings.forEach(function (r) { var d = Math.hypot(r.x - x, r.y - y); if (d < bd) { bd = d; b = r; } }); return b; }
      R.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'measure') return; ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - R.x, p.y - R.y, R.x, R.y]; R.setPointerCapture(ev.pointerId); R.classList.add('drag'); svg.classList.add('dragging');
      });
      R.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); place(p.x - grab[0], p.y - grab[1]);
        var n = nearest(R.x, R.y); st.rings.forEach(function (r) { r.el.classList.toggle('near', r === n); });
      });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; R.classList.remove('drag'); svg.classList.remove('dragging'); st.rings.forEach(function (r) { r.el.classList.remove('near'); });
        if (Math.hypot(R.x - g0[2], R.y - g0[3]) < 12) {
          place(home[0], home[1]); st.sel = !st.sel; R.classList.toggle('sel', st.sel);
          if (st.sel) say('Ruler picked up. Now tap the spot where its 0 end should go.', 'Ruler picked up. Now tap the spot where its zero end should go.', '');
          return;
        }
        var n = nearest(R.x, R.y);
        if (n) placeRuler(n); else place(home[0], home[1]);
      }
      R.addEventListener('pointerup', up); R.addEventListener('pointercancel', up);
      R.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'measure') { e.preventDefault(); st.sel = !st.sel; R.classList.toggle('sel', st.sel); } });
      var what = pad ? 'pad' : 'shoe';
      step('Drag the ruler onto the ' + what + '. Where should its 0 end go?', [R, st.rings[0].el, st.rings[1].el], 'Drag the ruler onto the ' + what + '. Where should its zero end go?');
      if (st.i === 0) say('Measure the <b>friction material</b> on each part. Drag the yellow ruler so its red <b>0</b> end sits on one of the yellow circles. (Or tap the ruler, then tap a circle.)', 'Measure the friction material on each part. Drag the yellow ruler so its red zero end sits on one of the yellow circles. Or tap the ruler, then tap a circle.', '');
    }
    function placeRuler(r) {
      var pad = P.type === 'pad', metal = pad ? PAD_PLATE : SHOE_TABLE, L = P.L, X0 = st.rings[0].x, face = X0 + (metal + L) * PX;
      st.phase = 'reading'; st.sel = false; st.R.classList.remove('sel'); svg.classList.remove('picking'); nextOn([]);
      st.placeR(r.x, r.y); sfx.click(); st.rlbl.style.display = 'none';
      st.rings.forEach(function (q) { q.el.style.display = 'none'; });
      var n = r.k === 'back' ? metal + L : L, w = n * PX, t0 = performance.now(), rd = st.rd;
      rd.innerHTML = '';
      mk('line', { x1: r.x, y1: r.y, x2: r.x, y2: 720, stroke: '#14316b', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, rd);
      mk('line', { x1: face, y1: r.y, x2: face, y2: 720, stroke: '#14316b', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, rd);
      var big = txt(rd, r.x + 260, 175, '', 'ms-read' + (r.k === 'back' ? ' bad' : ''));
      step('Read the ruler.', []);
      (function grow(now) {
        if (!live()) return;
        var k = RM ? 1 : Math.max(0, Math.min(1, (now - t0) / 700)); st.rulHi.setAttribute('width', w * k);
        if (k < 1) return requestAnimationFrame(grow);
        big.textContent = (r.k === 'back' ? 'Whole part: ' : '') + inch(n) + (r.k === 'back' ? '?' : '');
        sfx.clip();
        if (r.k === 'back') later(wholeMistake, 900); else later(goodReading, 300);
      })(t0);
    }
    function wholeMistake() {
      var pad = P.type === 'pad', metal = pad ? PAD_PLATE : SHOE_TABLE, L = P.L, X0 = st.rings[0].x, rd = st.rd, mpx = metal * PX;
      mk('rect', { x: X0, y: 300, width: mpx, height: 400, fill: 'url(#mshatch)' }, rd);
      txt(rd, X0 + mpx / 2, 760, 'Steel: ' + inch(metal), 'ms-warn');
      txt(rd, X0 + mpx / 2, 792, 'It can’t stop the car.', 'ms-warn');
      txt(rd, X0 + mpx + Math.max(L * PX, 40) / 2 + 150, 850, 'Friction material: only ' + inch(L), L >= (pad ? 4 : 2) ? 'ms-okt' : 'ms-warn');
      var nm = pad ? 'backing plate' : 'shoe', rule = pad ? 4 : 2;
      var worse = L < rule ? ' That number looks fine, but the friction material is only ' + inch(L) + ', so it is really worn out.' : ' Only the friction material counts.';
      var worseSay = L < rule ? ' That number looks fine, but the friction material is only ' + inchSay(L) + ', so it is really worn out.' : ' Only the friction material counts.';
      bad('You measured the steel ' + nm + ' too.', 'The ruler read ' + inch(metal + L) + ' for the whole ' + (pad ? 'pad' : 'shoe') + '. ' + inch(metal) + ' of that is steel.' + worse,
        'Put the 0 end where the friction material meets the steel. Measure the friction material only.',
        'You measured the steel ' + nm + ' too. The ruler read ' + inchSay(metal + L) + ' for the whole part. ' + inchSay(metal) + ' of that is steel.' + worseSay + ' Put the zero end where the friction material meets the steel.');
      act.innerHTML = '<button class="btn primary" id="msagain">📏 Measure again</button>';
      document.getElementById('msagain').onclick = function () { liningScene(); };
      step('Read why, then tap Measure again.', [document.getElementById('msagain')]);
    }
    function goodReading() {
      var pad = P.type === 'pad', metal = pad ? PAD_PLATE : SHOE_TABLE, L = P.L, X0 = st.rings[0].x, rd = st.rd;
      var extra = '', extraSay = '';
      if (pad && P.first && !P.miss) {
        /* show the common mistake once, without counting it */
        var x1 = X0, x2 = X0 + (metal + L) * PX;
        mk('path', { d: 'M ' + x1 + ' 740 v 30 M ' + x1 + ' 755 H ' + x2 + ' M ' + x2 + ' 740 v 30', fill: 'none', stroke: '#b3121b', 'stroke-width': 4, 'stroke-dasharray': '10 6' }, rd);
        txt(rd, x1, 810, 'Common mistake: the whole pad reads ' + inch(metal + L) + '.', 'ms-warn', 'start');
        txt(rd, x1, 842, inch(metal) + ' of that is the steel plate, not friction material.', 'ms-warn', 'start');
        extra = ' Watch out: the whole pad, with the steel backing plate, reads ' + inch(metal + L) + '. That number would fool you. Only the friction material counts.';
        extraSay = ' Watch out: the whole pad, with the steel backing plate, reads ' + inchSay(metal + L) + '. That number would fool you. Only the friction material counts.';
      }
      say('<b>✓ Good measuring.</b> You measured only the friction material: <b>' + inch(L) + '</b>.' + extra, 'Good measuring. You measured only the friction material: ' + inchSay(L) + '.' + extraSay, 'good');
      decide(pad ? 'Pad: ' + inch(L) + ' of friction material. OK or replace?' : 'Shoe: ' + inch(L) + ' of lining. OK or replace?',
        (pad ? 'Pad: ' : 'Shoe: ') + inchSay(L) + (pad ? ' of friction material.' : ' of lining.') + ' OK or replace?');
    }

    /* =========================================================== ROTORS (micrometer) */
    var RX = 600, RT = 250, RB = 880, GMAX = 300;
    function rotorScene() {
      scene('Part ' + (st.i + 1) + ': Brake rotor');
      st.phase = 'place'; st.sel = false;
      var tpx = P.t * MM, lipPx = Math.max(6, P.lip * MM / 2);
      st.tpx = tpx; st.lipPx = lipPx;
      /* face view with the stamp */
      var cx = 280, cy = 570, fv = mk('g', {}, svg);
      mk('circle', { cx: cx, cy: cy, r: 205, fill: 'url(#msdisc)', stroke: '#5b636d', 'stroke-width': 3 }, fv);
      mk('circle', { cx: cx, cy: cy, r: 200, fill: 'none', stroke: '#9a5a2a', 'stroke-width': 8, opacity: 0.8 }, fv);
      if (P.issue === 'grooves') [128, 142, 151, 166, 178, 187].forEach(function (r, i) { mk('circle', { cx: cx, cy: cy, r: r, fill: 'none', stroke: i % 2 ? '#6b737c' : '#4a515a', 'stroke-width': i % 2 ? 2 : 3.5 }, fv); });
      mk('circle', { cx: cx, cy: cy, r: 112, fill: '#8a929b', stroke: '#4a515a', 'stroke-width': 3 }, fv);
      mk('circle', { cx: cx, cy: cy, r: 36, fill: '#d3d9e0', stroke: '#4a515a', 'stroke-width': 3 }, fv);
      for (var k = 0; k < 5; k++) { var a = (-90 + 72 * k) * Math.PI / 180; mk('circle', { cx: cx + 66 * Math.cos(a), cy: cy + 66 * Math.sin(a), r: 11, fill: '#d3d9e0', stroke: '#4a515a', 'stroke-width': 2 }, fv); }
      txt(fv, cx, cy + 100, 'MIN TH ' + P.min + ' mm', 'ms-stamp');
      st.fv = fv; st.fc = [cx, cy];
      txt(svg, cx, cy + 245, 'Face view', 'ms-lbl');
      /* stamp callout */
      mk('rect', { x: 60, y: 100, width: 440, height: 110, rx: 14, fill: '#fff8d6', stroke: '#c9a400', 'stroke-width': 3 }, svg);
      txt(svg, 280, 140, 'Stamped on the rotor:', 'ms-lbl');
      txt(svg, 280, 190, 'MIN TH ' + P.min + ' mm', 'ms-big').setAttribute('style', 'font-family:ui-monospace,Menlo,monospace;font-size:38px');
      mk('line', { x1: 280, y1: 210, x2: cx, y2: cy + 80, stroke: '#c9a400', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, svg);
      /* edge view close-up */
      var ev = mk('g', {}, svg);
      if (P.vented) {
        var ch = tpx * 0.3;
        mk('rect', { x: RX, y: RT, width: tpx, height: RB - RT, fill: '#5b636d' }, ev);
        for (var y = RT + 14; y < RB - 10; y += 34) mk('rect', { x: RX + ch, y: y, width: tpx - 2 * ch, height: 16, fill: '#8a929b' }, ev);
        mk('rect', { x: RX, y: RT, width: ch, height: RB - RT, fill: 'url(#mssteel)', stroke: '#2a3038', 'stroke-width': 2 }, ev);
        mk('rect', { x: RX + tpx - ch, y: RT, width: ch, height: RB - RT, fill: 'url(#mssteel)', stroke: '#2a3038', 'stroke-width': 2 }, ev);
      } else mk('rect', { x: RX, y: RT, width: tpx, height: RB - RT, fill: 'url(#mssteel)', stroke: '#2a3038', 'stroke-width': 2 }, ev);
      /* hat (center) on the outer side */
      mk('rect', { x: RX + tpx, y: 470, width: 46, height: 190, fill: '#8a929b', stroke: '#2a3038', 'stroke-width': 2 }, ev);
      /* rust lip at both ends */
      [RT, RB - 34].forEach(function (y) { mk('rect', { x: RX - lipPx, y: y, width: tpx + 2 * lipPx, height: 34, rx: 4, fill: '#9a5a2a', stroke: '#5a3010', 'stroke-width': 2 }, ev); });
      if (P.issue === 'grooves') for (var gy = RT + 60; gy < 440; gy += 26) { mk('path', { d: 'M ' + RX + ' ' + gy + ' l 5 4 l -5 4', fill: '#3b4149' }, ev); mk('path', { d: 'M ' + (RX + tpx) + ' ' + gy + ' l -5 4 l 5 4', fill: '#3b4149' }, ev); }
      txt(svg, RX + tpx / 2, RB + 50, 'Edge view (close-up)', 'ms-lbl');
      mk('line', { x1: RX - lipPx - 4, y1: RB - 17, x2: RX - 30, y2: RB - 17, stroke: '#5a3010', 'stroke-width': 2 }, svg);
      txt(svg, RX - 36, RB - 22, 'rust lip:', 'ms-sm', 'end'); txt(svg, RX - 36, RB + 2, 'pads never touch it', 'ms-sm', 'end');
      mk('line', { x1: RX - 4, y1: 700, x2: RX - 30, y2: 700, stroke: '#1d2230', 'stroke-width': 2 }, svg);
      txt(svg, RX - 36, 694, 'where the', 'ms-sm', 'end'); txt(svg, RX - 36, 718, 'pads rub', 'ms-sm', 'end');
      /* note card */
      var note = P.issue === 'grooves' ? '🔎 Deep grooves on the rotor face.' : P.issue === 'pulse' ? '🗣️ Driver: “The brake pedal pulses when I stop.”' : '🗣️ Driver: “The brakes feel smooth.” No grooves.';
      mk('rect', { x: 880, y: 880, width: 700, height: 96, rx: 14, fill: '#fff', stroke: '#b3bcc6', 'stroke-width': 2 }, svg);
      txt(svg, 900, 940, note, 'ms-lbl', 'start');
      st.note = note.replace(/^[^A-Za-z]+/, '');
      /* reading box */
      st.big = txt(svg, 1440, 470, '', 'ms-read');
      st.rd = mk('g', {}, svg);
      /* drop spots for the anvil (fixed jaw) */
      st.rings = [{ k: 'lip', x: RX - lipPx, y: RT + 17 }, { k: 'rub', x: RX, y: 340 }];
      st.rings.forEach(function (r, i) {
        r.el = mk('circle', { cx: r.x, cy: r.y, r: 26, class: 'tring ms-ring', tabindex: 0, role: 'button', 'aria-label': 'Spot ' + 'AB'[i] }, svg);
        r.el.addEventListener('click', function () { if (st.phase === 'place') placeMic(r); });
        r.el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'place') { e.preventDefault(); placeMic(r); } });
      });
      svg.classList.add('picking');
      micTool();
      step('Drag the micrometer onto the rotor edge. Where should you measure?', [st.M, st.rings[0].el, st.rings[1].el]);
      if (!st.shownRotor) { st.shownRotor = true; say('Measure the rotor’s thickness with the <b>micrometer</b>. Drag it so its fixed jaw (the left one) sits on one of the yellow circles. (Or tap it, then tap a circle.)', 'Measure the rotor’s thickness with the micrometer. Drag it so its fixed jaw, the left one, sits on one of the yellow circles. Or tap it, then tap a circle.', ''); }
    }
    function micTool() {
      var M = mk('g', { class: 'ms-tool', tabindex: 0, role: 'button', 'aria-label': 'Micrometer' }, svg), home = [960, 800];
      mk('rect', { x: -90, y: -270, width: GMAX + 420, height: 310, fill: 'rgba(0,0,0,0)' }, M);
      mk('path', { d: 'M -40 -14 L -70 -14 L -70 -180 Q -70 -210 -40 -210 L ' + (GMAX + 30) + ' -210 Q ' + (GMAX + 60) + ' -210 ' + (GMAX + 60) + ' -180 L ' + (GMAX + 60) + ' -20', fill: 'none', stroke: '#2d6cdf', 'stroke-width': 30, 'stroke-linejoin': 'round' }, M);
      mk('rect', { x: -40, y: -18, width: 40, height: 36, rx: 3, fill: 'url(#mssteel)', stroke: '#2a3038', 'stroke-width': 2 }, M);
      mk('rect', { x: GMAX / 2 - 110, y: -245, width: 220, height: 70, rx: 10, fill: '#1f2a33', stroke: '#0f151a', 'stroke-width': 2 }, M);
      mk('rect', { x: GMAX / 2 - 98, y: -235, width: 196, height: 50, rx: 4, fill: '#b9d6a8' }, M);
      st.lcd = txt(M, GMAX / 2 + 88, -197, '-- . --', 'ms-lcd', 'end');
      st.spin = mk('rect', { x: GMAX, y: -10, width: 10, height: 20, fill: 'url(#mssteel)', stroke: '#2a3038', 'stroke-width': 1.5 }, M);
      mk('rect', { x: GMAX + 30, y: -24, width: 70, height: 48, rx: 4, fill: '#2d6cdf', stroke: '#1d3f70', 'stroke-width': 2 }, M);
      mk('rect', { x: GMAX + 100, y: -16, width: 110, height: 32, fill: 'url(#mssteel)', stroke: '#2a3038', 'stroke-width': 1.5 }, M);
      for (var i = 0; i < 10; i++) mk('line', { x1: GMAX + 108 + i * 10, y1: 0, x2: GMAX + 108 + i * 10, y2: i % 5 ? -7 : -12, stroke: '#2a3038', 'stroke-width': 1.5 }, M);
      st.thim = mk('g', { class: 'ms-thim', tabindex: 0, role: 'button', 'aria-label': 'Thimble: turn to close the micrometer' }, M);
      mk('rect', { x: 0, y: -30, width: 120, height: 60, rx: 8, fill: '#c9ced4', stroke: '#2a3038', 'stroke-width': 2 }, st.thim);
      for (var j = 0; j < 9; j++) mk('line', { x1: 14 + j * 12, y1: -26, x2: 14 + j * 12, y2: 26, stroke: '#7d848d', 'stroke-width': 2 }, st.thim);
      txt(st.thim, 60, 64, 'thimble', 'ms-sm');
      function setGap(gp) { st.spin.setAttribute('x', gp); st.spin.setAttribute('width', GMAX + 30 - gp); st.thim.setAttribute('transform', 'translate(' + (GMAX + 200 - (GMAX - gp) * 0.25) + ',0)'); }
      st.setGap = setGap; setGap(GMAX);
      txt(M, GMAX / 2, -145, 'MICROMETER (mm)', 'ms-sm');
      function place(x, y) { M.setAttribute('transform', 'translate(' + x + ',' + y + ')'); M.x = x; M.y = y; }
      st.M = M; st.placeM = place; place(home[0], home[1]);
      var grab = null;
      function nearest(x, y) { var b = null, bd = 60; st.rings.forEach(function (r) { var d = Math.hypot(r.x - x, r.y - y); if (d < bd) { bd = d; b = r; } }); return b; }
      M.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'place') return; ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - M.x, p.y - M.y, M.x, M.y]; M.setPointerCapture(ev.pointerId); M.classList.add('drag'); svg.classList.add('dragging');
      });
      M.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); place(p.x - grab[0], p.y - grab[1]);
        var n = nearest(M.x, M.y); st.rings.forEach(function (r) { r.el.classList.toggle('near', r === n); });
      });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; M.classList.remove('drag'); svg.classList.remove('dragging'); st.rings.forEach(function (r) { r.el.classList.remove('near'); });
        if (Math.hypot(M.x - g0[2], M.y - g0[3]) < 12) {
          place(home[0], home[1]); st.sel = !st.sel; M.classList.toggle('sel', st.sel);
          if (st.sel) say('Micrometer picked up. Now tap the spot where its fixed jaw should go.', 'Micrometer picked up. Now tap the spot where its fixed jaw should go.', '');
          return;
        }
        var n = nearest(M.x, M.y);
        if (n) placeMic(n); else place(home[0], home[1]);
      }
      M.addEventListener('pointerup', up); M.addEventListener('pointercancel', up);
      M.addEventListener('keydown', function (e) { if (e.target === M && (e.key === 'Enter' || e.key === ' ') && st.phase === 'place') { e.preventDefault(); st.sel = !st.sel; M.classList.toggle('sel', st.sel); } });
      st.thim.addEventListener('click', function () { if (st.phase === 'turn') turn(); });
      st.thim.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && st.phase === 'turn') { e.preventDefault(); turn(); } });
    }
    function placeMic(r) {
      st.phase = 'turn'; st.sel = false; st.M.classList.remove('sel'); svg.classList.remove('picking'); st.at = r;
      st.placeM(r.x, r.y); sfx.click();
      st.rings.forEach(function (q) { q.el.style.display = 'none'; });
      step('Tap the thimble to close the micrometer on the rotor.', [st.thim]);
    }
    function turn() {
      st.phase = 'reading'; nextOn([]);
      var lip = st.at.k === 'lip', val = lip ? Math.round((P.t + P.lip) * 10) / 10 : P.t;
      var target = lip ? st.tpx + 2 * st.lipPx : st.tpx, t0 = performance.now(), lastTick = 0;
      (function close(now) {
        if (!live()) return;
        var k = RM ? 1 : Math.max(0, Math.min(1, (now - t0) / 1000)), e = 1 - Math.pow(1 - k, 2);
        st.setGap(GMAX - (GMAX - target) * e);
        if (now - lastTick > 90 && k < 1) { lastTick = now; F.tone(2200, 0.02, 0.05, 'square'); }
        if (k < 1) return requestAnimationFrame(close);
        sfx.click(); st.lcd.textContent = val.toFixed(2);
        st.big.textContent = mm(val) + (lip ? '?' : ''); st.big.setAttribute('class', 'ms-read' + (lip ? ' bad' : ''));
        later(lip ? lipMistake : rotorGood, 700);
      })(t0);
    }
    function lipMistake() {
      var val = Math.round((P.t + P.lip) * 10) / 10;
      bad('That is the rust lip.', 'The very edge of the rotor never touches the pads, so it doesn’t wear, and rust builds up there. It reads ' + mm(val) + ', thicker than the rotor really is.',
        'Measure where the pads rub, just inside the lip.',
        'That is the rust lip. The very edge of the rotor never touches the pads, so it doesn’t wear, and rust builds up there. It reads ' + mmSay(val) + ', thicker than the rotor really is. Measure where the pads rub, just inside the lip.');
      act.innerHTML = '<button class="btn primary" id="msagain">📏 Measure again</button>';
      document.getElementById('msagain').onclick = function () { rotorScene(); };
      step('Read why, then tap Measure again.', [document.getElementById('msagain')]);
    }
    function rotorGood() {
      say('<b>✓ Good measuring.</b> You measured where the pads rub: <b>' + mm(P.t) + '</b>. The stamp says <b>MIN TH ' + P.min + ' mm</b>. ' + ui.esc(st.note),
        'Good measuring. You measured where the pads rub: ' + mmSay(P.t) + '. The stamp says minimum thickness ' + P.min + ' millimeters. ' + st.note, 'good');
      decide('Rotor: ' + mm(P.t) + ', MIN TH ' + P.min + ' mm. ' + (P.issue === 'grooves' ? 'Grooves. ' : P.issue === 'pulse' ? 'Pedal pulses. ' : 'Smooth. ') + 'OK, resurface, or replace?',
        'Rotor: ' + mmSay(P.t) + '. Minimum thickness ' + P.min + ' millimeters. ' + (P.issue === 'grooves' ? 'Grooves. ' : P.issue === 'pulse' ? 'The pedal pulses. ' : 'Smooth. ') + 'OK, resurface, or replace?');
    }

    /* =========================================================== DECIDE */
    function decide(q, qSay) {
      st.phase = 'decide';
      var opts = [['ok', '🆗 OK, keep it'], ['replace', '🔁 Replace']];
      if (P.type === 'rotor') opts.splice(1, 0, ['turn', '🛠️ Resurface (turn it)']);
      act.innerHTML = '<div class="ms-pick">' + opts.map(function (o) { return '<button class="btn" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      var btns = [].slice.call(act.querySelectorAll('.ms-pick .btn'));
      btns.forEach(function (b) { b.onclick = function () { choose(b.dataset.v); }; });
      step(q, btns, qSay);
    }
    function why(v, right) {
      var pad = P.type === 'pad', L = P.L;
      if (P.type !== 'rotor') {
        var rule = pad ? 4 : 2, nm = pad ? 'pads' : 'shoes';
        if (right === 'replace') {
          var h = L ? inch(L) + ' is thinner than ' + inch(rule) + '.' : 'There is no lining left.';
          var hs = L ? inchSay(L) + ' is thinner than ' + inchSay(rule) + '.' : 'There is no lining left.';
          var harm = pad ? ' Thin pads soon grind metal on metal and ruin the rotor.' : ' The steel shoe will scrape and ruin the drum.';
          return ['Replace it.', h + harm, 'Under ' + inch(rule) + ': replace the ' + nm + '.', 'Replace it. ' + hs + harm + ' Under ' + inchSay(rule) + ', replace the ' + nm + '.'];
        }
        var edge = L === rule ? 'Exactly ' + inch(rule) + ' still meets the class rule: at least ' + inch(rule) + ' is OK.' : inch(L) + ' is more than ' + inch(rule) + ', so it still has life left.';
        var edgeS = L === rule ? 'Exactly ' + inchSay(rule) + ' still meets the class rule: at least ' + inchSay(rule) + ' is OK.' : inchSay(L) + ' is more than ' + inchSay(rule) + ', so it still has life left.';
        var mix = !pad && L < 4 ? ' Shoes use 1/16 inch. The 1/8 inch rule is for pads.' : '';
        var mixS = !pad && L < 4 ? ' Shoes use one sixteenth inch. The one eighth inch rule is for pads.' : '';
        return ['It’s still OK.', edge + mix, 'Replace ' + nm + ' only when the lining is thinner than ' + inch(rule) + '.', 'It is still OK. ' + edgeS + mixS + ' Replace ' + nm + ' only when the lining is thinner than ' + inchSay(rule) + '.'];
      }
      var a = mm(P.t), m = P.min + ' mm', aS = mmSay(P.t), mS = P.min + ' millimeters';
      if (right === 'replace') {
        if (v === 'turn') return ['Don’t resurface it.', a + ' is already under the minimum of ' + m + '. Resurfacing cuts metal off, so it would get even thinner.', 'Under MIN TH: replace the rotor. It can’t be resurfaced.', 'Do not resurface it. ' + aS + ' is already under the minimum of ' + mS + '. Resurfacing cuts metal off, so it would get even thinner. Under the minimum, replace the rotor.'];
        return ['Replace it.', a + ' is under the minimum of ' + m + '. A rotor that thin can overheat, fade, and even crack.', 'Under MIN TH: replace the rotor. It can’t be resurfaced.', 'Replace it. ' + aS + ' is under the minimum of ' + mS + '. A rotor that thin can overheat, fade, and even crack. Under the minimum, replace the rotor.'];
      }
      var prob = P.issue === 'grooves' ? 'the grooves show' : 'the pulsing pedal shows';
      if (right === 'turn') {
        if (v === 'ok') return ['Resurface it.', a + ' is above the minimum of ' + m + ', but ' + prob + ' that the face is not flat. New pads won’t grip well on it.', 'Above MIN TH with grooves or pulsing: resurface (turn) it, and stay above ' + m + '.', 'Resurface it. ' + aS + ' is above the minimum of ' + mS + ', but ' + prob + ' that the face is not flat. Resurface it, and stay above the minimum.'];
        return ['It can be saved.', a + ' is above the minimum of ' + m + ', so there is metal to spare. Turning it on a brake lathe makes the face flat again.', 'Above MIN TH with grooves or pulsing: resurface (turn) it, and stay above ' + m + '.', 'It can be saved. ' + aS + ' is above the minimum of ' + mS + ', so there is metal to spare. Resurface it, and stay above the minimum.'];
      }
      if (v === 'turn') return ['It doesn’t need it.', a + ' is above the minimum of ' + m + ', and the face is smooth. Turning it would only waste metal.', 'Above MIN TH and smooth: the rotor is OK.', 'It does not need it. ' + aS + ' is above the minimum, and the face is smooth. Turning it would only waste metal. The rotor is OK.'];
      return ['It’s still OK.', a + ' is above the minimum of ' + m + ', with no grooves and no pulsing.', 'Above MIN TH and smooth: the rotor is OK.', 'It is still OK. ' + aS + ' is above the minimum of ' + mS + ', with no grooves and no pulsing.'];
    }
    function rightMsg(right) {
      if (P.type !== 'rotor') {
        var pad = P.type === 'pad', rule = pad ? 4 : 2, L = P.L;
        if (right === 'replace') return ['Replace it.', (L ? inch(L) + ' is thinner than ' + inch(rule) + ' (the class rule for ' + (pad ? 'pads' : 'shoes') + ').' : 'No lining is left.'), 'Replace it. ' + (L ? inchSay(L) + ' is thinner than ' + inchSay(rule) + '.' : 'No lining is left.')];
        if (L === rule) return ['Still OK.', 'Exactly ' + inch(rule) + ' still meets the class rule for ' + (pad ? 'pads' : 'shoes') + ': at least ' + inch(rule) + '.', 'Still OK. Exactly ' + inchSay(rule) + ' still meets the class rule: at least ' + inchSay(rule) + '.'];
        return ['Still OK.', inch(L) + ' is at least ' + inch(rule) + ' (the class rule for ' + (pad ? 'pads' : 'shoes') + ').', 'Still OK. ' + inchSay(L) + ' is at least ' + inchSay(rule) + '.'];
      }
      if (right === 'replace') return ['Replace it.', mm(P.t) + ' is under MIN TH ' + P.min + ' mm. Too thin to resurface.', 'Replace it. ' + mmSay(P.t) + ' is under the minimum of ' + P.min + ' millimeters. Too thin to resurface.'];
      if (right === 'turn') return ['Resurface works:', 'it’s still above the minimum after turning. (Many shops just replace rotors today, since new ones cost about the same as turning.)', 'Resurface works: it is still above the minimum after turning. Many shops just replace rotors today, since new ones cost about the same as turning.'];
      return ['Still OK.', mm(P.t) + ' is above MIN TH ' + P.min + ' mm, and it’s smooth.', 'Still OK. ' + mmSay(P.t) + ' is above the minimum, and it is smooth.'];
    }
    function choose(v) {
      if (st.phase !== 'decide') return;
      st.phase = 'after';
      var right = truth(P), btns = [].slice.call(act.querySelectorAll('.ms-pick .btn'));
      btns.forEach(function (b) { b.disabled = true; });
      var both = '';
      if (P.type === 'pad' && !st.shownPad) { st.shownPad = true; both = 'pad'; }
      if (P.type === 'shoe' && !st.shownShoe) { st.shownShoe = true; both = 'shoe'; }
      var extra = both ? '<div class="ms-both">' + BOTH + ' ' + ui.sayBtn(BOTH_SAY, 'Read') + '</div>' : '';
      /* above MIN TH with grooves or pulsing: resurfacing and replacing are both right */
      var also = right === 'turn' && v === 'replace';
      if (v === right || also) {
        sfx.clip();
        var g = also ? ['Replace works too.', 'Many shops replace rotors now instead of turning them. Resurfacing is also OK here, because it stays above MIN TH.', 'Replace works too. Many shops replace rotors now instead of turning them. Resurfacing is also OK here, because it stays above the minimum thickness.'] : rightMsg(right);
        say('<b>✓ ' + g[0] + '</b> ' + g[1], g[2], 'good', extra);
      } else {
        var w = why(v, right);
        bad(w[0], w[1], w[2], w[3]);
        if (extra) fb.innerHTML += extra;
        dangerFx(v, right);
      }
      st.log.push({ p: P, said: v, right: also ? v : right, clean: !P.miss });
      var last = st.i + 1 >= st.run.length;
      act.innerHTML += '<button class="btn primary" id="msnext">' + (last ? '🏁 See my results' : 'Next part ▶') + '</button>';
      document.getElementById('msnext').onclick = function () { if (last) done(); else { st.i++; show(); } };
      step(last ? 'Read the message, then tap See my results.' : 'Read the message, then tap Next part.', [document.getElementById('msnext')]);
    }
    /* calling a worn or too-thin part OK is the dangerous mistake: show what happens */
    function dangerFx(v, right) {
      if (right !== 'replace' || v === 'replace') return;
      var layer = mk('g', {}, svg);
      if (P.type === 'rotor') {
        var c = st.fc;
        mk('path', { d: 'M ' + (c[0] + 112) + ' ' + (c[1] - 10) + ' l 18 -6 l 8 -22 l 22 -4 l 10 -26 l 20 -6 l 14 -24 M ' + (c[0] + 148) + ' ' + (c[1] - 42) + ' l 14 18 l 22 2 l 12 20', fill: 'none', stroke: '#b3121b', 'stroke-width': 7, 'stroke-linejoin': 'round', class: 'ms-crack' }, layer);
        txt(layer, c[0], c[1] - 225, 'Too thin: it can crack!', 'ms-warn');
        grind(); if (!RM) F.sparks(layer, c[0] + 180, c[1] - 40, 12);
      } else {
        var face = st.rings[0].x + ((P.type === 'pad' ? PAD_PLATE : SHOE_TABLE) + P.L) * PX;
        txt(layer, face + 60, 640, P.type === 'pad' ? 'Grrrind! Metal on metal.' : 'Scrrrape! Steel on the drum.', 'ms-warn', 'start');
        grind(); if (!RM) { F.sparks(layer, face + 4, 420, 12); later(function () { F.sparks(layer, face + 4, 560, 10); }, 250); }
      }
    }

    /* =========================================================== END */
    function done() {
      st.phase = 'done'; st.i = st.run.length - 1;
      scene('All ' + st.run.length + ' parts checked!');
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:measure', pct); if (!st.mistakes) ui.confetti();
      st.log.forEach(function (r, i) {
        var col = i % 3, row = Math.floor(i / 3), x = 60 + col * 500, y = 110 + row * 300, p = r.p;
        var ok = r.said === r.right && r.clean;
        mk('rect', { x: x, y: y, width: 470, height: 270, rx: 16, fill: '#fff', stroke: ok ? '#2fae6e' : '#d9534f', 'stroke-width': 4 }, svg);
        txt(svg, x + 24, y + 48, (i + 1) + '. ' + (p.type === 'pad' ? 'Brake pad' : p.type === 'shoe' ? 'Brake shoe' : 'Rotor'), 'ms-big', 'start');
        txt(svg, x + 24, y + 98, p.type === 'rotor' ? mm(p.t) + ' (MIN TH ' + p.min + ' mm)' : inch(p.L) + ' of lining', 'ms-lbl', 'start');
        if (p.type === 'rotor') txt(svg, x + 24, y + 134, p.issue === 'grooves' ? 'Grooves' : p.issue === 'pulse' ? 'Pedal pulses' : 'Smooth', 'ms-lbl', 'start');
        txt(svg, x + 24, y + 186, 'Answer: ' + (r.p.type === 'rotor' && truth(r.p) === 'turn' ? 'Resurface or Replace' : ANS[r.right]), 'ms-lbl', 'start');
        txt(svg, x + 24, y + 228, ok ? '✓ Right' : r.said !== r.right ? '✗ You said ' + ANS[r.said] : '✓ Right (after a measuring slip)', ok ? 'ms-okt' : 'ms-warn', 'start');
      });
      var recap = 'Pads: measure only the friction material, never the steel backing plate. At least 1/8 inch is OK. Thinner: replace. Shoes: at least 1/16 inch of lining. Rotors: use a micrometer where the pads rub, not on the rust lip, and compare with the MIN TH stamp. Under it: replace (it can’t be resurfaced). Above it with grooves or a pulsing pedal: resurface it, staying above the minimum. Above it and smooth: OK.';
      var recapSay = 'Pads: measure only the friction material, never the steel backing plate. At least one eighth inch is OK. Thinner: replace. Shoes: at least one sixteenth inch of lining. Rotors: use a micrometer where the pads rub, not on the rust lip, and compare with the minimum thickness stamp. Under it: replace. It can’t be resurfaced. Above it with grooves or a pulsing pedal: resurface it, staying above the minimum. Above it and smooth: OK.';
      fb.innerHTML = '<div class="msg good"><b>🎉 You measured ' + st.run.length + ' brake parts.</b> Mistakes: ' + st.mistakes + '. Score: ' + pct + '%. <div class="rightans"><b>Remember:</b> ' + recap + '</div></div>' +
        ui.sayBtn('You measured ' + st.run.length + ' brake parts. Mistakes: ' + st.mistakes + '. Remember: ' + recapSay, 'Read') +
        '<div class="ms-both">' + BOTH + ' ' + ui.sayBtn(BOTH_SAY, 'Read') + '</div>';
      act.innerHTML = '<button class="btn primary" id="msredo">Do it again</button>';
      document.getElementById('msredo').onclick = start;
      stats.innerHTML = '<span>Done</span><span>Mistakes: ' + st.mistakes + '</span>';
      stepEl.innerHTML = '<b>Read your results, or tap Do it again.</b> ' + ui.sayBtn('Read your results, or tap Do it again.');
      nextOn([document.getElementById('msredo')]);
    }

    start();
  };
})();
