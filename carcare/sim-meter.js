/* asl.cool/carcare: Multimeter lab (2026-12-09).
   Part 1: set the dial to DC volts, test two resting batteries (one full, one low), pick full / needs a charge.
   Part 2: engine running, check the charging voltage (normal 13.5-14.5, too low, too high).
   Part 3: fuse hunt: 4 fuses pulled from the fuse box, dial to ohms or continuity, touch both blades, find the OL one.
   Part 4: bulb check: 3 bulbs, tip and side, find the open filament.
   Part 5: spot the mistake: ohms with the power on, dial on AC volts, leads backwards; then "Show me the right way".
   Live mistakes: wrong dial setting, leads backwards (minus sign, calm), ohms on a powered battery (warning, jumpy number).
   All art drawn here. Class note: "Multimeter measures volts, ohms and amps." */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'meter', unit: 'tools', icon: '📟', title: 'Multimeter lab', sub: 'Set the dial, touch the leads, and read volts and ohms to find the bad part.' });

  function css() {
    if (document.getElementById('meter-css')) return;
    var s = document.createElement('style'); s.id = 'meter-css';
    s.textContent =
      '.meter-lead{cursor:grab}.meter-lead.drag{cursor:grabbing}.meter-lead.sel{filter:drop-shadow(0 0 8px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
      '.meter-knob,.meter-dpos,.meter-btn,.meter-item{cursor:pointer}' +
      '.meter-lbl{font:800 24px system-ui,sans-serif;fill:#e6ebf2;pointer-events:none}' +
      '.meter-dk{font:800 24px system-ui,sans-serif;fill:#2b3142;pointer-events:none}' +
      '.meter-chip{font:900 28px system-ui,sans-serif;fill:#ffe14d;pointer-events:none}' +
      '.meter-dl{font:900 30px system-ui,sans-serif;fill:#f2f4f8;pointer-events:none}' +
      '.meter-big{font:900 56px system-ui,sans-serif;pointer-events:none}' +
      '.meter-lcdn{font:800 62px system-ui,sans-serif;font-variant-numeric:tabular-nums;fill:#14281a;pointer-events:none}' +
      '.meter-lcdu{font:800 34px system-ui,sans-serif;fill:#14281a;pointer-events:none}' +
      '.meter-lcdm{font:800 22px system-ui,sans-serif;fill:#14281a;pointer-events:none}' +
      '.meter-warn{font:900 22px system-ui,sans-serif;fill:#b3121b;pointer-events:none}' +
      '.meter-btxt{font:800 24px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.meter-btn:hover rect,.meter-btn:focus rect{stroke:#ffcf33}' +
      '.meter-say{font:900 42px system-ui,sans-serif;fill:#ffe14d;stroke:#14161f;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.sim .meter-ring{pointer-events:none}.sim.picking .meter-ring{pointer-events:auto;cursor:pointer}' +
      '.meter-nowire .meter-whit{pointer-events:none}' +
      '.meter-spin{transform-box:fill-box;transform-origin:center;animation:meterspin .45s linear infinite}@keyframes meterspin{to{transform:rotate(360deg)}}' +
      '.meter-blink{animation:meterblink .6s steps(2) infinite}@keyframes meterblink{50%{opacity:.2}}' +
      '@media (prefers-reduced-motion:reduce){.meter-spin,.meter-blink{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.meter = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var NB = ' ';
    var DCS = '<svg width="1.05em" height=".75em" viewBox="0 0 22 16" style="vertical-align:.05em" aria-hidden="true"><path d="M1 4h20" stroke="currentColor" stroke-width="2.6"/><path d="M1 11h5M8.5 11h5M16 11h5" stroke="currentColor" stroke-width="2.6"/></svg>';
    var VDC = 'V' + DCS + ' (DC volts)';
    var OHMS = 'Ω (ohms) or •))) (continuity)';
    var CX = 1000, CY = 360;
    var DIAL = [{ k: 'off', a: -105 }, { k: 'vdc', a: -63 }, { k: 'vac', a: -21 }, { k: 'ohm', a: 21 }, { k: 'cont', a: 63 }, { k: 'amp', a: 105 }];
    var MODE = { off: '', vdc: 'DC VOLTS', vac: 'AC VOLTS', ohm: 'OHMS', cont: 'CONTINUITY', amp: 'AMPS' };
    var JACK = { amp: [880, 520], black: [1000, 520], red: [1120, 520] };
    var HOME = { black: [960, 800], red: [1080, 800] };
    var SCENES = ['bat1', 'bat2', 'run', 'fuse', 'bulb', 'oops0', 'oops1', 'oops2'];
    var NEXTLBL = { bat2: 'Next battery', run: 'Next: engine running', fuse: 'Next: fuse hunt', bulb: 'Next: bulb check', oops0: 'Next: spot the mistake', oops1: 'Next case', oops2: 'Next case' };
    var AMPS_WHY = 'A is amps: current flow. Measuring amps needs the meter IN the circuit and the red lead in a different jack (10A). That is why beginners use volts and ohms. Never touch a battery with the meter on amps: that makes a short and blows the meter’s fuse.';

    function r2(a, b) { return Math.round(rnd(a, b) * 100) / 100; }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function plain(h) { return h.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
    function speak(h) { return plain(h.replace(/V<svg/g, 'DC volts<svg').replace(/\(DC volts\)/g, '')).replace(/Ω/g, 'ohms').replace(/•\)\)\)/g, 'continuity').replace(/ohms \(ohms\)/g, 'ohms').replace(/continuity \(continuity\)/g, 'continuity').replace(/V~/g, 'AC volts').replace(/ −(\d)/g, ' minus $1').replace(/ \+/g, ' positive').replace(/ −/g, ' negative').replace(/(\d) V\b/g, '$1 volts').replace(/\bOL\b/g, 'O L').replace(/\s+([.,:;!?])/g, '$1'); }

    var st = {}, sc = null, L = {};
    box.innerHTML = '<div class="simbar"><div class="simstep" id="mtstep"></div><div class="simstats" id="mtstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="mtsvg" viewBox="0 0 1200 840" aria-label="A work area on the left and a multimeter with a dial, a screen, and red and black leads on the right"></svg></div>' +
      '<div id="mtfb" class="simfb"></div><div class="actions" id="mtact"></div>';
    var svg = document.getElementById('mtsvg'), stepEl = document.getElementById('mtstep'), statsEl = document.getElementById('mtstats');
    var fb = document.getElementById('mtfb'), act = document.getElementById('mtact');

    /* ================= messages ================= */
    function say(html, kind, label) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(speak(html), label || 'Read'); }
    function bad(title, why, right, noCount) {
      if (!noCount) { st.mistakes++; showStats(); }
      say('<b>✗ ' + title + '</b> ' + why + (right ? '<div class="rightans">' + right + '</div>' : ''), 'bad', 'Read why');
    }
    function good(title, more) { say('<b>✓ ' + title + '</b> ' + (more || ''), 'good'); }
    function info(title, more) { say('<b>' + title + '</b> ' + (more || ''), ''); }
    function once(kind) { var k = sc.key + ':' + kind; if (st.once[k]) return false; st.once[k] = 1; return true; }
    function showStats() {
      var p = sc ? partOf(sc.key) : 5;
      statsEl.innerHTML = '<span>Part ' + p + ' of 5</span><span>Mistakes: ' + st.mistakes + '</span>';
    }
    function partOf(k) { return k === 'bat1' || k === 'bat2' ? 1 : k === 'run' ? 2 : k === 'fuse' ? 3 : k === 'bulb' ? 4 : 5; }
    function setStep(html) { stepEl.innerHTML = '<div><b>' + html + '</b></div> ' + ui.sayBtn(speak(html)); }
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function update() {
      var n = nextUp();
      setStep(n[0]); nextOn(n[1]); showStats();
      svg.classList.toggle('meter-nowire', !sc || sc.phase !== 'test' || st.busy);
    }
    function noun() { return sc.type === 'bulb' ? 'bulb' : 'fuse'; }
    function dialOk() { return sc.type === 'fuse' || sc.type === 'bulb' ? (st.dial === 'ohm' || st.dial === 'cont') : st.dial === 'vdc'; }
    function untested() { var a = []; Object.keys(sc.items).forEach(function (k) { var it = sc.items[k]; if (it.kind === 'part' && !it.tested) a.push(it.g); }); return a; }
    function nextUp() {
      if (st.end) return ['Read your results, or tap Do it again.', [L.again, document.getElementById('mtagain')]];
      if (st.busy) return ['Watch the meter.', []];
      var ph = sc.phase, r = L.red, b = L.black;
      if (ph === 'after') return ['Tap ' + sc.nextLbl + '.', [L.next]];
      if (ph === 'fix') return ['Tap Show me the right way.', [L.next]];
      if (ph === 'ask') return [sc.ask, L.choices];
      if (ph === 'pick') return ['Tap the ' + (sc.type === 'bulb' ? 'bad bulb' : 'blown fuse') + '.', untestedAll()];
      if (!dialOk()) return ['Turn the dial to ' + (sc.type === 'fuse' || sc.type === 'bulb' ? OHMS : VDC) + '.', [L.dialG]];
      if (sc.type === 'bat' || sc.type === 'run') {
        if ((r.at && r.at.pin === 'neg') || (b.at && b.at.pin === 'pos')) return ['Swap the leads: red on +, black on −.', [r.g, b.g]];
        if (!r.at) return ['Drag the red lead to the + post.', [r.g]];
        if (!b.at) return ['Drag the black lead to the − post.', [b.g]];
        return ['Read the meter.', []];
      }
      var one = r.at && !b.at ? [r, b] : b.at && !r.at ? [b, r] : null;
      if (one) {
        var it = sc.items[one[0].at.item];
        if (sc.type === 'bulb') return ['Touch the other lead to the bulb’s ' + (one[0].at.pin === 'tip' ? 'metal side.' : 'metal tip.'), [one[1].g, it.g]];
        return ['Touch the other lead to the fuse’s other blade.', [one[1].g, it.g]];
      }
      if (r.at && b.at && r.at.item !== b.at.item) return ['Put both leads on the same ' + noun() + '.', [r.g, b.g]];
      if (sc.type === 'bulb') return ['Touch one lead to a bulb’s metal tip, one to its side.', [r.g, b.g].concat(untested())];
      return ['Touch the leads to both blades of a fuse.', [r.g, b.g].concat(untested())];
    }
    function untestedAll() { var a = []; Object.keys(sc.items).forEach(function (k) { if (sc.items[k].kind === 'part') a.push(sc.items[k].g); }); return a; }

    /* ================= svg helpers ================= */
    function txt(x, y, s, cls, parent, extra) {
      var a = { x: x, y: y, 'text-anchor': 'middle', class: cls }; for (var k in (extra || {})) a[k] = extra[k];
      var t = mk('text', a, parent || svg); t.textContent = s; return t;
    }
    function sbtn(x, y, w, h, label, primary, fn) {
      var g = mk('g', { class: 'meter-btn', role: 'button', tabindex: 0, 'aria-label': label }, L.btns);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 18, fill: primary ? '#ffcf33' : '#2b3142', stroke: primary ? '#7a5d00' : '#6b7699', 'stroke-width': 4 }, g);
      var t = txt(x + w / 2, y + h / 2 + 9, label, 'meter-btxt', g); if (primary) t.style.fill = '#1b1a08';
      var go = function (ev) { if (ev) ev.stopPropagation(); if (st.busy) return; F.audio(); fn(); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return g;
    }
    function clearBtns() { L.btns.innerHTML = ''; L.choices = []; L.next = null; }
    function choices(list, fn) {
      clearBtns();
      var n = list.length, two = n > 3, per = two ? 2 : n, gap = 16, w = (760 - (per - 1) * gap) / per, h = two ? 62 : 84;
      list.forEach(function (c, i) {
        var row = two ? Math.floor(i / 2) : 0, col = two ? i % 2 : i;
        L.choices.push(sbtn(20 + col * (w + gap), (two ? 694 : 716) + row * (h + 12), w, h, c[1] + NB + c[2], false, function () { fn(c[0]); }));
      });
    }
    function nextBtn(label, fn) { clearBtns(); L.next = sbtn(200, 716, 400, 84, label, true, fn); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }

    /* ================= meter ================= */
    function dcSym(g, x, y, s) {
      mk('line', { x1: x, y1: y, x2: x + 26 * s, y2: y, stroke: '#f2f4f8', 'stroke-width': 4 }, g);
      mk('line', { x1: x, y1: y + 9 * s, x2: x + 26 * s, y2: y + 9 * s, stroke: '#f2f4f8', 'stroke-width': 4, 'stroke-dasharray': (6 * s) + ' ' + (4 * s) }, g);
    }
    function drawMeter() {
      mk('rect', { x: 800, y: 0, width: 400, height: 840, fill: '#e9edf4' }, svg);
      mk('rect', { x: 815, y: 12, width: 370, height: 590, rx: 44, fill: '#f0b429', stroke: '#7a5a10', 'stroke-width': 4 }, svg);
      mk('rect', { x: 835, y: 28, width: 330, height: 558, rx: 30, fill: '#2a2d35' }, svg);
      mk('rect', { x: 848, y: 42, width: 304, height: 156, rx: 14, fill: '#b9c9a8', stroke: '#11141a', 'stroke-width': 5 }, svg);
      L.lcdM = txt(862, 74, '', 'meter-lcdm', svg, { 'text-anchor': 'start' });
      L.lcdW = txt(1140, 74, '', 'meter-warn', svg, { 'text-anchor': 'end' });
      L.lcdN = txt(1094, 170, '', 'meter-lcdn', svg, { 'text-anchor': 'end' });
      L.lcdU = txt(1144, 170, '', 'meter-lcdu', svg, { 'text-anchor': 'end' });
      /* dial */
      L.dialG = mk('g', { 'aria-label': 'Meter dial' }, svg);
      mk('circle', { cx: CX, cy: CY, r: 98, fill: '#1c1e24', stroke: '#4a4f5c', 'stroke-width': 4 }, L.dialG);
      DIAL.forEach(function (d) {
        var rad = d.a * Math.PI / 180, lx = CX + 142 * Math.sin(rad), ly = CY - 142 * Math.cos(rad);
        var tx1 = CX + 100 * Math.sin(rad), ty1 = CY - 100 * Math.cos(rad), tx2 = CX + 112 * Math.sin(rad), ty2 = CY - 112 * Math.cos(rad);
        mk('line', { x1: tx1, y1: ty1, x2: tx2, y2: ty2, stroke: '#c9d3e0', 'stroke-width': 4 }, L.dialG);
        var g = mk('g', { class: 'meter-dpos', role: 'button', tabindex: 0, 'aria-label': 'Dial: ' + { off: 'off', vdc: 'DC volts', vac: 'AC volts', ohm: 'ohms', cont: 'continuity', amp: 'amps' }[d.k] }, L.dialG);
        mk('circle', { cx: lx, cy: ly, r: 36, fill: 'rgba(0,0,0,0)' }, g);
        if (d.k === 'vdc' || d.k === 'amp') { txt(lx - 14, ly + 11, d.k === 'vdc' ? 'V' : 'A', 'meter-dl', g); dcSym(g, lx + 2, ly - 6, 0.85); }
        else txt(lx, ly + 11, { off: 'OFF', vac: 'V~', ohm: 'Ω', cont: '•)))' }[d.k], 'meter-dl', g);
        var go = function () { if (dialLocked()) return; F.audio(); setDial(d.k, true); };
        g.addEventListener('click', go);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      L.knob = mk('g', { class: 'meter-knob', role: 'button', tabindex: 0, 'aria-label': 'Dial knob: drag to turn it, or tap to click it one step' }, L.dialG);
      mk('circle', { cx: CX, cy: CY, r: 84, fill: '#3b3f4a', stroke: '#11131a', 'stroke-width': 5 }, L.knob);
      L.knobRot = mk('g', {}, L.knob);
      mk('rect', { x: CX - 18, y: CY - 80, width: 36, height: 160, rx: 16, fill: '#545a68' }, L.knobRot);
      mk('path', { d: 'M ' + CX + ',' + (CY - 82) + ' l -12,26 h 24 Z', fill: '#ffffff' }, L.knobRot);
      var drag = null;
      function ang(ev) { var p = toSvg(ev); return Math.atan2(p.x - CX, -(p.y - CY)) * 180 / Math.PI; }
      function nearest(a) { var best = DIAL[0], bd = 999; DIAL.forEach(function (d) { var x = Math.abs(d.a - a); if (x < bd) { bd = x; best = d; } }); return best.k; }
      L.knob.addEventListener('pointerdown', function (ev) {
        if (dialLocked()) return; ev.preventDefault(); F.audio();
        L.knob.setPointerCapture(ev.pointerId); drag = { a0: ang(ev), moved: false, k0: st.dial };
      });
      L.knob.addEventListener('pointermove', function (ev) {
        if (!drag) return; var a = ang(ev);
        if (Math.abs(a - drag.a0) > 8) drag.moved = true;
        if (drag.moved) { var k = nearest(a); if (k !== st.dial) setDial(k, false); }
      });
      function up() {
        if (!drag) return; var d = drag; drag = null;
        if (!d.moved) { var i = DIAL.map(function (x) { return x.k; }).indexOf(st.dial); setDial(DIAL[(i + 1) % DIAL.length].k, false); dialTapped(); }
        else dialDone();
      }
      L.knob.addEventListener('pointerup', up); L.knob.addEventListener('pointercancel', up);
      L.knob.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !dialLocked()) { e.preventDefault(); var i = DIAL.map(function (x) { return x.k; }).indexOf(st.dial); setDial(DIAL[(i + 1) % DIAL.length].k, false); dialTapped(); } });
      /* jacks */
      [['amp', '10A', '#8a1118'], ['black', 'COM', '#111'], ['red', 'VΩ', '#c0141d']].forEach(function (j) {
        var p = JACK[j[0]];
        mk('circle', { cx: p[0], cy: p[1], r: 22, fill: j[2], stroke: '#c9d3e0', 'stroke-width': 4 }, svg);
        mk('circle', { cx: p[0], cy: p[1], r: 8, fill: '#0b0c10' }, svg);
        txt(p[0], p[1] + 52, j[1], 'meter-lbl', svg);
      });
      txt(872, 760, 'Drag', 'meter-dk', svg); txt(872, 790, 'the', 'meter-dk', svg); txt(872, 820, 'leads', 'meter-dk', svg);
      setDial(st.dial, false, true);
    }
    function dialLocked() { return st.busy || st.end || !sc || sc.type === 'oops' || sc.phase !== 'test'; }
    function setDial(k, final, quiet) {
      st.dial = k;
      var d = DIAL.filter(function (x) { return x.k === k; })[0];
      L.knobRot.setAttribute('transform', 'rotate(' + d.a + ' ' + CX + ' ' + CY + ')');
      if (!quiet) sfx.click();
      updateLcd();
      if (final) dialDone();
    }
    function dialTapped() { if (both()) judge(); update(); }
    function dialDone() {
      if (both()) { judge(); return update(); }
      if (!dialOk() && st.dial !== 'off') {
        var w = wrongDial(sc.type === 'fuse' || sc.type === 'bulb' ? 'part' : 'src');
        if (once('dial')) bad(w[0], w[1], w[2]); else bad(w[0], w[1], w[2], true);
      } else if (dialOk()) {
        if (sc.type === 'fuse' || sc.type === 'bulb') good('Dial on ' + (st.dial === 'ohm' ? 'Ω (ohms)' : '•))) (continuity)') + '.', st.dial === 'cont' ? 'Continuity mode beeps when there is a path for electricity.' : 'Ohms measure resistance: how hard it is for electricity to get through.');
        else good('Dial on ' + VDC + '.', 'That is the setting for a car battery.');
      }
      update();
    }
    function wrongDial(kind) {
      var k = st.dial;
      if (k === 'amp') return ['That’s A: amps.', AMPS_WHY, 'Turn the dial to ' + (kind === 'part' ? OHMS : VDC) + '.'];
      if (kind === 'src') {
        if (k === 'vac') return ['Wrong setting: V~ is AC volts.', 'AC is the kind of power in a wall outlet. A car battery is DC (direct current). On AC volts it reads about 0.00, which could fool you into thinking a good battery is dead.', 'Turn the dial to ' + VDC + ': the V with a straight line and a dashed line.'];
        return ['Wrong setting: ' + (k === 'ohm' ? 'Ω is ohms.' : '•))) is continuity.'), 'Ohms and continuity test parts with the power OFF. A battery is a power source, so it gets tested in volts.', 'Turn the dial to ' + VDC + '.'];
      }
      return ['Wrong setting: that’s volts.', 'Volts measure electrical pressure, but this ' + noun() + ' is out of the car, so there is no power. Volts would just read 0.00, which tells you nothing about the ' + noun() + '.', 'Turn the dial to ' + OHMS + '.'];
    }

    /* ================= reading ================= */
    function both() { var r = L.red && L.red.at, b = L.black && L.black.at; return r && b && r.item === b.item ? { item: r.item, rev: r.pin === 'neg' || b.pin === 'pos' } : null; }
    function reading() {
      var d = st.dial, m = both(), it = m && sc.items[m.item];
      if (d === 'off') return null;
      var o = { mode: MODE[d], num: '0.00', unit: d === 'amp' ? 'A' : 'V', warn: '', beep: false };
      if (d === 'vdc' && it && it.kind === 'src') o.num = (m.rev ? '-' : '') + it.v.toFixed(2);
      if (d === 'ohm' || d === 'cont') {
        o.unit = 'Ω'; o.num = 'OL';
        if (it && (it.kind === 'src' || it.kind === 'live')) { o.warn = '⚠ VOLTAGE!'; o.num = 'jump'; }
        else if (it && it.kind === 'part') { if (!it.open) { o.num = it.ohm.toFixed(1); o.beep = d === 'cont'; } }
      }
      return o;
    }
    function updateLcd() {
      if (!L.lcdN) return;
      if (L.jit) { clearInterval(L.jit); L.jit = null; }
      var o = reading();
      if (!o) { L.lcdM.textContent = ''; L.lcdW.textContent = ''; L.lcdN.textContent = ''; L.lcdU.textContent = ''; L.beep = false; return; }
      L.lcdM.textContent = o.mode + (o.beep ? '  •)))' : '');
      L.lcdW.textContent = o.warn; L.lcdW.classList.toggle('meter-blink', !!o.warn);
      L.lcdU.textContent = o.unit;
      if (o.num === 'jump') {
        var vals = ['46.2', '3.81', '0.07', '127.4', '9.15', '0.66', '81.0'], i = 0;
        L.lcdN.textContent = vals[0];
        if (!RM) L.jit = setInterval(function () { if (!document.body.contains(svg)) { clearInterval(L.jit); return; } i = (i + 1) % vals.length; L.lcdN.textContent = vals[i]; }, 260);
      } else L.lcdN.textContent = o.num;
      if (o.beep && !L.beep) { F.tone(2000, 0.35, 0.12, 'sine'); }
      L.beep = o.beep;
    }

    /* ================= leads ================= */
    function addTarget(item, pin, x, y, name) {
      var t = { item: item, pin: pin, x: x, y: y, name: name };
      t.ring = mk('circle', { cx: x, cy: y, r: 40, class: 'tring meter-ring', role: 'button', tabindex: -1, 'aria-label': name }, L.rings);
      t.ring.addEventListener('click', function () { if (!st.sel) return; var l = st.sel; unsel(); l.place(x, y); dropLead(l, t); });
      sc.targets.push(t); return t;
    }
    function nearTarget(x, y) { var best = null, bd = 62; sc.targets.forEach(function (t) { var d = Math.min(Math.hypot(t.x - x, t.y - y), Math.hypot(t.x - x, t.y - (y - 45)) + 8, Math.hypot(t.x - x, t.y - (y - 90)) + 16); if (d < bd) { bd = d; best = t; } }); return best; }
    function probeDraw(g, color) {
      mk('rect', { x: -34, y: -152, width: 68, height: 176, fill: 'rgba(0,0,0,0)' }, g);
      mk('line', { x1: 0, y1: 0, x2: 0, y2: -28, stroke: '#c8ccd4', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M -9,-28 L 9,-28 L 12,-60 L 7,-70 L 10,-130 L -10,-130 L -7,-70 L -12,-60 Z', fill: color === 'red' ? '#d0242c' : '#1a1a1a', stroke: color === 'red' ? '#5a0a0e' : '#888', 'stroke-width': 2 }, g);
    }
    function wire(t) {
      var j = JACK[t.id], tx = t.x, ty = t.y - 130;
      var d = 'M ' + j[0] + ',' + j[1] + ' C ' + j[0] + ',' + (j[1] + 160) + ' ' + tx + ',' + (ty - 140) + ' ' + tx + ',' + ty;
      t.wire.setAttribute('d', d); t.wireHit.setAttribute('d', d);
    }
    function makeLead(id) {
      var t = { id: id, home: HOME[id], x: HOME[id][0], y: HOME[id][1], at: null };
      t.wire = mk('path', { fill: 'none', stroke: id === 'red' ? '#c0141d' : '#111', 'stroke-width': 8, 'stroke-linecap': 'round' }, L.wires);
      t.wireHit = mk('path', { fill: 'none', stroke: 'rgba(0,0,0,0)', 'stroke-width': 44, 'pointer-events': 'stroke', class: 'meter-whit meter-lead' }, L.wires);
      t.g = mk('g', { class: 'meter-lead', role: 'button', tabindex: 0, 'aria-label': (id === 'red' ? 'Red' : 'Black') + ' meter lead' }, L.tools);
      probeDraw(t.g, id);
      t.place = function (x, y) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); wire(t); };
      t.tween = function (x, y, ms, cb) {
        var fx = t.x, fy = t.y, t0 = performance.now();
        if (RM) { t.place(x, y); if (cb) cb(); return; }
        (function step(now) { var k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); t.place(fx + (x - fx) * e, fy + (y - fy) * e); if (k < 1) requestAnimationFrame(step); else if (cb) cb(); })(t0);
      };
      t.goHome = function (anim) { t.at = null; if (anim) t.tween(t.home[0], t.home[1], 350); else t.place(t.home[0], t.home[1]); };
      var grab = null;
      t.startDrag = function (ev, snap) {
        if (st.busy || st.end || !sc || sc.phase !== 'test' || sc.type === 'oops') return;
        ev.preventDefault(); F.audio(); unsel();
        L.tools.appendChild(t.g); t.g.setPointerCapture(ev.pointerId);
        var p = toSvg(ev), sx = t.x, sy = t.y, was = t.at;
        t.at = null;
        if (snap) t.place(p.x, p.y + 40);
        grab = { dx: p.x - t.x, dy: p.y - t.y, sx: sx, sy: sy, snap: snap, px: p.x, py: p.y, was: was };
        t.g.classList.add('drag'); svg.classList.add('dragging');
        updateLcd();
      };
      t.g.addEventListener('pointerdown', function (ev) { t.startDrag(ev, false); });
      t.wireHit.addEventListener('pointerdown', function (ev) { t.startDrag(ev, true); });
      t.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); t.place(p.x - grab.dx, p.y - grab.dy);
        var n = nearTarget(t.x, t.y); sc.targets.forEach(function (x) { x.ring.classList.toggle('near', x === n); });
      });
      function up() {
        if (!grab) return; var g = grab; grab = null; t.g.classList.remove('drag'); svg.classList.remove('dragging');
        sc.targets.forEach(function (x) { x.ring.classList.remove('near'); });
        if (g.snap && Math.hypot(t.x + g.dx - g.px, t.y + g.dy - g.py) < 10) { t.goHome(true); updateLcd(); update(); return; }
        if (!g.snap && Math.hypot(t.x - g.sx, t.y - g.sy) < 10) { t.place(g.sx, g.sy); t.at = g.was; updateLcd(); return pick(t); }
        dropLead(t, nearTarget(t.x, t.y));
      }
      t.g.addEventListener('pointerup', up); t.g.addEventListener('pointercancel', up);
      t.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && sc.phase === 'test' && !st.busy) { e.preventDefault(); pick(t); } });
      t.place(t.home[0], t.home[1]);
      return t;
    }
    function pick(t) {
      if (st.sel === t) return unsel();
      unsel(); st.sel = t; t.g.classList.add('sel'); svg.classList.add('picking');
      sc.targets.forEach(function (x) { x.ring.setAttribute('tabindex', 0); });
      info('Lead picked up.', 'Now tap the spot where its tip should touch.');
    }
    function unsel() {
      if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking');
      if (sc) sc.targets.forEach(function (x) { x.ring.setAttribute('tabindex', -1); });
    }
    function dropLead(t, target) {
      unsel();
      if (!target) { t.goHome(true); updateLcd(); update(); return; }
      var other = t.id === 'red' ? L.black : L.red;
      var bumped = other.at === target;
      if (bumped) other.goHome(true);
      t.at = target; t.place(target.x, target.y); sfx.clip(); updateLcd();
      if (bumped) info('The other lead was there, so it went back to the meter.', 'One lead goes on each ' + (sc.type === 'fuse' ? 'blade' : sc.type === 'bulb' ? 'contact: the tip and the side' : 'post') + '.');
      else if (both()) judge();
      else if (other.at && other.at.item !== target.item) info('Those are two different ' + noun() + 's.', 'Both leads go on the SAME ' + noun() + ': one on each ' + (sc.type === 'bulb' ? 'contact' : 'blade') + '.');
      update();
    }

    /* ================= judging ================= */
    function judge() {
      var m = both(); if (!m || sc.phase !== 'test') return;
      var it = sc.items[m.item], d = st.dial;
      if (d === 'off') return info('The meter is OFF.', 'Turn the dial first. The screen stays blank when it is OFF.');
      if (it.kind === 'src') {
        if (d === 'vdc') {
          if (m.rev) {
            var tt = 'The meter shows a minus sign: −' + it.v.toFixed(2) + '.', why = 'That just means the leads are backwards. It is not dangerous, and the meter is fine. The number is right, but the minus sign tells you the leads are swapped.';
            return bad(tt, why, 'Red lead on the + post, black lead on the − post.', !once('rev'));
          }
          sc.phase = 'ask';
          if (sc.type === 'bat') {
            info('The meter reads ' + it.v.toFixed(2) + ' V.', 'Is the battery full, or does it need a charge?');
            choices([['full', '🔋', 'Full'], ['low', '🔌', 'Needs a charge']], answerBat);
          } else {
            info('The meter reads ' + it.v.toFixed(2) + ' V with the engine running.', 'Is that normal, too low, or too high?');
            choices([['low', '⬇️', 'Too low'], ['ok', '↔️', 'Normal'], ['high', '⬆️', 'Too high']], answerRun);
          }
          return;
        }
        if (d === 'ohm' || d === 'cont') return bad('⚠ Ohms on a powered circuit.', 'The meter warns VOLTAGE and the number jumps around. Ohms and continuity test parts with the power OFF. A battery IS power, so this reading means nothing, and it can blow the meter’s own fuse.', 'Turn the dial to ' + VDC + ' to test a battery.', !once('dial'));
        var w = wrongDial('src'); return bad(w[0], w[1], w[2], !once('dial'));
      }
      if (d === 'ohm' || d === 'cont') return testPart(it);
      var w2 = wrongDial('part'); bad(w2[0], w2[1], w2[2], !once('dial'));
    }
    function testPart(it) {
      var first = !it.tested; it.tested = true;
      setTag(it, it.name + ': ' + (it.open ? 'OL' : it.ohm.toFixed(1) + NB + 'Ω'), it.open ? 'bad' : 'good');
      var nn = noun();
      if (it.open) good('OL: open!', 'OL means over limit: the resistance is too high for the meter to measure. On a fuse or bulb, that means it is open: there is no path for electricity. ' + (nn === 'fuse' ? 'The strip inside this fuse is broken. It is blown.' : 'The filament (the thin wire inside) is broken. This bulb is bad.'));
      else info(it.ohm.toFixed(1) + ' Ω' + (st.dial === 'cont' ? ' and a beep' : '') + ': continuity.', 'Near 0 Ω means electricity flows right through. This ' + nn + ' is good.');
      var left = Object.keys(sc.items).filter(function (k) { return sc.items[k].kind === 'part' && !sc.items[k].tested; }).length;
      if (!left && first) sc.phase = 'pick';
    }
    function setTag(it, s, kind) {
      it.tag.t.textContent = s;
      it.tag.r.setAttribute('fill', kind === 'bad' ? '#7a1420' : kind === 'good' ? '#1f6f4a' : '#20232c');
      var w = Math.max(120, s.length * 14 + 30); it.tag.r.setAttribute('x', it.cx - w / 2); it.tag.r.setAttribute('width', w);
    }
    function answerBat(k) {
      var it = sc.items.bat, full = it.v >= 12.6, v = it.v.toFixed(2);
      if ((k === 'full') === full) good('Right: ' + v + ' V is ' + (full ? 'full.' : 'low.'), full ? 'A resting battery at about 12.6 V or a little more is fully charged.' : 'Below about 12.4 V, a battery needs charging. Charge it, then test it again.');
      else bad('Not quite.', 'The meter reads ' + v + ' V. ' + (full ? 'About 12.6 V or more means full.' : 'Below about 12.4 V means it needs a charge. Full is about 12.6 V.'), 'This battery is ' + (full ? 'full.' : 'low: it needs a charge.'));
      after();
    }
    function answerRun(k) {
      var it = sc.items.bat, v = it.v.toFixed(2), right = it.state;
      var why = { ok: v + ' V is between 13.5 and 14.5 V. The alternator (the charging system) is charging the battery.',
        low: 'At ' + v + ' V the battery is running the car by itself. The charging system is NOT charging, so the battery will soon go dead.',
        high: v + ' V is over about 14.5 V. On most cars that is overcharging, which can damage the battery. Have the charging system checked.' }[right];
      var name = { ok: 'Normal', low: 'Too low', high: 'Too high' }[right];
      if (k === right) good(name + '.', why);
      else bad('Not quite.', 'Engine running, a good charging system shows about 13.5 to 14.5 V.', 'The answer is ' + name.toLowerCase() + '. ' + why);
      after();
    }
    function after() {
      sc.phase = 'after';
      var nk = SCENES[st.si + 1]; sc.nextLbl = nk ? NEXTLBL[nk] : 'See my results';
      nextBtn(sc.nextLbl, function () { st.si++; if (st.si < SCENES.length) loadScene(); else finish(); });
      update();
    }
    function choosePick(id) {
      if (st.busy) return;
      if (sc.phase === 'test') return info('Test it with the meter first.', 'Drag the leads onto the ' + (sc.type === 'bulb' ? 'tip and the side of a bulb.' : 'two blades of a fuse.'));
      if (sc.phase !== 'pick') return;
      var it = sc.items[id], blown = null;
      Object.keys(sc.items).forEach(function (k) { if (sc.items[k].open) blown = sc.items[k]; });
      var nn = noun();
      if (it.open) good('Found it: ' + it.name + ' read OL.', nn === 'fuse' ? 'Look in the window: the metal strip is broken. Replace a blown fuse with one of the SAME amp rating.' : 'Look inside the glass: the filament is broken. Replace the bulb.');
      else bad('Not that one.', it.name + ' read ' + it.ohm.toFixed(1) + ' Ω, so electricity flows through it. It is good.', 'The bad one is the one that read OL: ' + blown.name + '.');
      showMag(blown);
      after();
    }
    function showMag(it) {
      var g = mk('g', {}, L.fx), cx = 560, cy = 175;
      mk('line', { x1: cx, y1: cy + 115, x2: it.cx, y2: sc.type === 'bulb' ? 470 : 480, stroke: '#ffcf33', 'stroke-width': 5, 'stroke-dasharray': '10 8' }, g);
      mk('circle', { cx: cx, cy: cy, r: 118, fill: '#f6f7fa', stroke: '#ffcf33', 'stroke-width': 8 }, g);
      var z = mk('g', { transform: 'translate(' + cx + ',' + (cy - 10) + ') scale(3)' }, g);
      if (sc.type === 'fuse') {
        mk('rect', { x: -34, y: -16, width: 68, height: 32, rx: 5, fill: it.color, opacity: 0.35 }, z);
        strip(z, 0, 0, true, 0.62);
      } else {
        mk('line', { x1: -22, y1: -30, x2: -22, y2: 0, stroke: '#8a8f99', 'stroke-width': 1.5 }, z);
        mk('line', { x1: 22, y1: -30, x2: 22, y2: 0, stroke: '#8a8f99', 'stroke-width': 1.5 }, z);
        filament(z, 0, 0, true, 1.5);
      }
      txt(cx, cy + 88, sc.type === 'fuse' ? 'Broken strip' : 'Broken filament', 'meter-dk', g);
    }

    /* ================= scenes ================= */
    function strip(g, x, y, blown, s) {
      s = s || 1;
      var sw = 6 * s;
      if (!blown) { mk('path', { d: 'M ' + (x - 40 * s) + ',' + y + ' L ' + (x - 14 * s) + ',' + y + ' Q ' + x + ',' + (y - 14 * s) + ' ' + (x + 14 * s) + ',' + y + ' L ' + (x + 40 * s) + ',' + y, fill: 'none', stroke: '#8a8f99', 'stroke-width': sw, 'stroke-linecap': 'round' }, g); return; }
      mk('path', { d: 'M ' + (x - 40 * s) + ',' + y + ' L ' + (x - 14 * s) + ',' + y + ' Q ' + (x - 8 * s) + ',' + (y - 8 * s) + ' ' + (x - 5 * s) + ',' + (y - 8 * s), fill: 'none', stroke: '#8a8f99', 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M ' + (x + 6 * s) + ',' + (y - 8 * s) + ' Q ' + (x + 9 * s) + ',' + (y - 7 * s) + ' ' + (x + 14 * s) + ',' + y + ' L ' + (x + 40 * s) + ',' + y, fill: 'none', stroke: '#8a8f99', 'stroke-width': sw, 'stroke-linecap': 'round' }, g);
      mk('ellipse', { cx: x, cy: y - 6 * s, rx: 9 * s, ry: 6 * s, fill: '#222', opacity: 0.45 }, g);
    }
    function filament(g, x, y, bad, w) {
      var pts = [], i;
      for (i = 0; i <= 10; i++) pts.push([x - 22 + i * 4.4, y + (i === 0 || i === 10 ? 0 : (i % 2 ? -8 : 8))]);
      var seg = function (a, b) { mk('polyline', { points: pts.slice(a, b + 1).map(function (p) { return p.join(','); }).join(' '), fill: 'none', stroke: '#6b6f78', 'stroke-width': w || 3, 'stroke-linejoin': 'round' }, g); };
      if (!bad) seg(0, 10);
      else { seg(0, 4); mk('line', { x1: pts[5][0] - 3, y1: pts[5][1] - 2, x2: pts[5][0] - 1, y2: pts[5][1] + 6, stroke: '#6b6f78', 'stroke-width': w || 3 }, g); seg(6, 10); }
    }
    function drawFuse(parent, cx, ty, s, color, ink, amp, blown) {
      var g = mk('g', { transform: 'translate(' + cx + ',' + ty + ') scale(' + s + ')' }, parent);
      [-40, 40].forEach(function (x) { mk('rect', { x: x - 12, y: 0, width: 24, height: 104, rx: 4, fill: '#d4d7de', stroke: '#6b707a', 'stroke-width': 3 }, g); });
      mk('rect', { x: -70, y: 90, width: 140, height: 116, rx: 14, fill: color, stroke: 'rgba(0,0,0,.45)', 'stroke-width': 3 }, g);
      mk('rect', { x: -56, y: 98, width: 112, height: 42, rx: 7, fill: 'rgba(255,255,255,.55)' }, g);
      strip(g, 0, 124, blown);
      var t = txt(0, 188, amp + 'A', 'meter-dk', g); t.style.fontSize = '34px'; t.style.fill = ink;
      return g;
    }
    function chip(s) { txt(24, 46, s, 'meter-chip', svg, { 'text-anchor': 'start' }); }
    function makeTag(it, x, y) {
      var g = mk('g', {}, L.items);
      it.tag = { r: mk('rect', { x: x - 70, y: y - 30, width: 140, height: 42, rx: 12, fill: '#20232c' }, g), t: txt(x, y, it.name, 'meter-lbl', g) };
      setTag(it, it.name, '');
    }
    function itemGroup(id, label, hx, hy, hw, hh) {
      var g = mk('g', { class: 'meter-item', role: 'button', tabindex: 0, 'aria-label': label }, L.items);
      mk('rect', { x: hx, y: hy, width: hw, height: hh, fill: 'rgba(0,0,0,0)' }, g);
      var go = function () { F.audio(); choosePick(id); };
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      return g;
    }
    function drawBattery(par, P, running) {
      mk('rect', { x: 0, y: 0, width: 800, height: 840, fill: '#30343c' }, par);
      txt(400, 110, running ? 'Under the hood: engine RUNNING' : 'Under the hood: engine OFF', 'meter-lbl', par);
      mk('rect', { x: 170, y: 330, width: 440, height: 290, rx: 18, fill: '#2a2c33', stroke: '#111', 'stroke-width': 4 }, par);
      mk('rect', { x: 158, y: 308, width: 464, height: 40, rx: 10, fill: '#45474f', stroke: '#111', 'stroke-width': 4 }, par);
      ['pos', 'neg'].forEach(function (k) {
        var x = P[k];
        mk('rect', { x: x - 26, y: 278, width: 52, height: 34, rx: 6, fill: k === 'pos' ? '#c9a64a' : '#a8acb4', stroke: '#222', 'stroke-width': 3 }, par);
        mk('ellipse', { cx: x, cy: 280, rx: 26, ry: 9, fill: k === 'pos' ? '#e2c46a' : '#c9ccd3', stroke: '#222', 'stroke-width': 2 }, par);
        var t = txt(x, 430, k === 'pos' ? '+' : '−', 'meter-big', par); t.style.fill = k === 'pos' ? '#ff5a4a' : '#c9d3e0';
      });
      mk('path', { d: 'M ' + (P.pos - 20) + ',290 C 120,270 70,230 10,200', fill: 'none', stroke: '#b80f18', 'stroke-width': 20, 'stroke-linecap': 'round' }, par);
      mk('path', { d: 'M ' + (P.neg + 20) + ',290 C 600,250 660,220 700,180', fill: 'none', stroke: '#151515', 'stroke-width': 20, 'stroke-linecap': 'round' }, par);
      txt(390, 540, '12' + NB + 'V BATTERY', 'meter-lbl', par);
      if (running) {
        var pul = function (x, y, r) { var g = mk('g', { class: 'meter-spin' }, par); mk('circle', { cx: x, cy: y, r: r, fill: '#6b707a', stroke: '#1a1c22', 'stroke-width': 5 }, g); for (var i = 0; i < 3; i++) { var a = i * 2.094; mk('line', { x1: x, y1: y, x2: x + Math.cos(a) * (r - 6), y2: y + Math.sin(a) * (r - 6), stroke: '#2a2c33', 'stroke-width': 7 }, g); } mk('circle', { cx: x, cy: y, r: 9, fill: '#c9ccd3' }, g); };
        mk('line', { x1: 658, y1: 400, x2: 668, y2: 600, stroke: '#111', 'stroke-width': 10 }, par);
        mk('line', { x1: 762, y1: 400, x2: 752, y2: 600, stroke: '#111', 'stroke-width': 10 }, par);
        pul(710, 400, 52); pul(710, 600, 42);
        txt(710, 300, 'Belt: keep', 'meter-lbl', par); txt(710, 330, 'hands away', 'meter-lbl', par);
        var bd = mk('g', {}, par); mk('rect', { x: 220, y: 634, width: 340, height: 50, rx: 25, fill: '#1f6f4a', stroke: '#3ecf8e', 'stroke-width': 3 }, bd);
        txt(390, 668, '⚙ ENGINE RUNNING', 'meter-lbl', bd);
      }
    }
    function drawScene() {
      svg.innerHTML = ''; L = { choices: [] };
      L.items = mk('g', {}, svg);
      var key = sc.key, P = { pos: 280, neg: 500 };
      if (sc.type === 'bat' || sc.type === 'run') {
        drawBattery(L.items, P, sc.type === 'run');
        chip(sc.type === 'run' ? 'Part 2 of 5 · Engine running' : 'Part 1 of 5 · Meter basics' + (key === 'bat2' ? ' (battery 2)' : ''));
      } else if (sc.type === 'fuse') {
        mk('rect', { x: 0, y: 0, width: 800, height: 840, fill: '#30343c' }, L.items);
        chip('Part 3 of 5 · Fuse hunt');
        mk('rect', { x: 130, y: 110, width: 540, height: 130, rx: 16, fill: '#1c1e24', stroke: '#596179', 'stroke-width': 4 }, L.items);
        var filled = [1, 0, 1, 0, 0, 1, 0, 1], cols = ['#2f6fd0', '#d6343c', '#f2cf2e', '#d9b26f'];
        filled.forEach(function (f, i) {
          var x = 165 + i * 62;
          if (f) mk('rect', { x: x, y: 140, width: 46, height: 70, rx: 6, fill: cols[i % 4], stroke: '#111', 'stroke-width': 2 }, L.items);
          else mk('rect', { x: x, y: 140, width: 46, height: 70, rx: 6, fill: '#0b0c10', stroke: '#ffcf33', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, L.items);
        });
        txt(400, 280, 'Fuse box: 4 fuses pulled out', 'meter-lbl', L.items);
      } else if (sc.type === 'bulb') {
        mk('rect', { x: 0, y: 0, width: 800, height: 840, fill: '#30343c' }, L.items);
        chip('Part 4 of 5 · Bulb check');
        txt(400, 110, 'Brake light bulbs, out of the car', 'meter-lbl', L.items);
        txt(400, 145, 'Touch the metal tip and the metal side', 'meter-lbl', L.items);
      } else {
        mk('rect', { x: 0, y: 0, width: 800, height: 840, fill: '#30343c' }, L.items);
      }
      drawMeter();
      L.rings = mk('g', {}, svg);
      L.wires = mk('g', {}, svg);
      L.tools = mk('g', {}, svg);
      L.btns = mk('g', {}, svg);
      L.fx = mk('g', {}, svg);
      sc.targets = [];
      if (sc.type === 'bat' || sc.type === 'run') {
        addTarget('bat', 'pos', P.pos, 272, 'the + (positive) post'); addTarget('bat', 'neg', P.neg, 272, 'the − (negative) post');
      } else if (sc.type === 'fuse') {
        sc.list.forEach(function (it, i) {
          var cx = 115 + i * 180; it.cx = cx;
          it.g = itemGroup(it.id, 'Fuse ' + it.name, cx - 78, 370, 156, 230);
          drawFuse(it.g, cx, 380, 1, it.color, it.ink, it.amp, it.open);
          addTarget(it.id, 'a', cx - 40, 386, it.name + ' fuse, left blade'); addTarget(it.id, 'b', cx + 40, 386, it.name + ' fuse, right blade');
          makeTag(it, cx, 640);
        });
      } else if (sc.type === 'bulb') {
        sc.list.forEach(function (it, i) {
          var cx = 165 + i * 235; it.cx = cx;
          it.g = itemGroup(it.id, it.name, cx - 80, 315, 165, 300);
          var g = it.g;
          mk('ellipse', { cx: cx, cy: 520, rx: 70, ry: 88, fill: 'rgba(220,235,255,.28)', stroke: '#9fb3c8', 'stroke-width': 4 }, g);
          mk('line', { x1: cx - 16, y1: 438, x2: cx - 22, y2: 520, stroke: '#8a8f99', 'stroke-width': 3 }, g);
          mk('line', { x1: cx + 16, y1: 438, x2: cx + 22, y2: 520, stroke: '#8a8f99', 'stroke-width': 3 }, g);
          filament(g, cx, 520, it.open);
          mk('rect', { x: cx - 46, y: 350, width: 92, height: 92, rx: 6, fill: '#c3c6cd', stroke: '#6b707a', 'stroke-width': 3 }, g);
          for (var j = 0; j < 4; j++) mk('line', { x1: cx - 44, y1: 364 + j * 20, x2: cx + 44, y2: 364 + j * 20, stroke: '#9a9da6', 'stroke-width': 3 }, g);
          mk('circle', { cx: cx - 50, cy: 400, r: 7, fill: '#9a9da6' }, g); mk('circle', { cx: cx + 50, cy: 380, r: 7, fill: '#9a9da6' }, g);
          mk('rect', { x: cx - 22, y: 338, width: 44, height: 14, rx: 3, fill: '#222' }, g);
          mk('circle', { cx: cx, cy: 334, r: 12, fill: '#d4c28a', stroke: '#6b5a20', 'stroke-width': 2 }, g);
          addTarget(it.id, 'tip', cx, 330, it.name + ', metal tip'); addTarget(it.id, 'side', cx + 46, 400, it.name + ', metal side');
          makeTag(it, cx, 650);
        });
      } else drawOops();
      L.red = makeLead('red'); L.black = makeLead('black');
      L.tools.appendChild(L.red.g);
    }

    /* ================= mistakes lab ================= */
    var CASES = {
      power: { name: 'Ohms with the power on', right: 'Ohms with the power on. For ohms, the meter sends its own tiny current through the part. Outside power makes the number jump around and mean nothing, and it can blow the meter’s fuse.', how: 'Turn the power off and pull the fuse out. Then touch both blades.' },
      dial: { name: 'Wrong dial setting', right: 'Wrong dial setting. The dial is on V~ (AC volts), the kind of power in a wall outlet. A car battery is DC, so AC volts reads about 0.00. That makes a good battery look dead.', how: 'Turn the dial to ' + VDC + '.' },
      swap: { name: 'Leads backwards', right: 'Leads backwards. The minus sign is the clue. It is not dangerous and the number is right, but the leads are swapped.', how: 'Put red on the + post and black on the − post.' }
    };
    function drawOops() {
      var c = sc.cs, par = L.items;
      chip('Part 5 of 5 · Spot the mistake (' + (sc.n + 1) + ' of 3)');
      if (c === 'power') {
        txt(400, 92, 'Your lab partner set up this test.', 'meter-lbl', par);
        L.banner = mk('g', {}, par);
        L.bannerR = mk('rect', { x: 60, y: 130, width: 680, height: 56, rx: 16, fill: '#7a1420', stroke: '#ff5a4a', 'stroke-width': 3 }, L.banner);
        L.bannerT = txt(400, 168, '⚡ KEY ON: the power is ON', 'meter-lbl', L.banner);
        mk('rect', { x: 50, y: 370, width: 500, height: 200, rx: 18, fill: '#1c1e24', stroke: '#596179', 'stroke-width': 4 }, par);
        txt(300, 610, 'Fuse box', 'meter-lbl', par);
        var cols = [['#2f6fd0', '#fff', '15'], ['#d6343c', '#fff', '10'], ['#f2cf2e', '#2b3142', '20'], ['#d9b26f', '#2b3142', '5'], ['#2f6fd0', '#fff', '15']];
        sc.slot = 2; L.boxFuse = null;
        cols.forEach(function (c2, i) {
          var x = 110 + i * 95, g = mk('g', {}, par);
          mk('rect', { x: x - 40, y: 400, width: 80, height: 110, rx: 10, fill: c2[0], stroke: '#111', 'stroke-width': 3 }, g);
          var t = txt(x, 490, c2[2] + 'A', 'meter-dk', g); t.style.fill = c2[1];
          mk('circle', { cx: x - 22, cy: 410, r: 6, fill: '#d4d7de' }, g); mk('circle', { cx: x + 22, cy: 410, r: 6, fill: '#d4d7de' }, g);
          if (i === sc.slot) L.boxFuse = g;
        });
        sc.items.live = { kind: 'live' };
        sc.items.out = { kind: 'part', ohm: 0.2, open: false, name: '20A' };
        var a = addTarget('live', 'a', 110 + 2 * 95 - 22, 410, 'left test point'), b = addTarget('live', 'b', 110 + 2 * 95 + 22, 410, 'right test point');
        sc.pre = { dial: 'ohm', red: a, black: b };
        L.outFuse = mk('g', { opacity: 0 }, par); drawFuse(L.outFuse, 680, 400, 0.8, '#f2cf2e', '#2b3142', 20, false);
        sc.fixT = { red: addTarget('out', 'a', 680 - 32, 404, 'left blade'), black: addTarget('out', 'b', 680 + 32, 404, 'right blade') };
      } else {
        drawBattery(mk('g', {}, par), { pos: 280, neg: 500 }, false);
        sc.items.bat = { kind: 'src', v: r2(12.62, 12.72) };
        var pos = addTarget('bat', 'pos', 280, 272, '+ post'), neg = addTarget('bat', 'neg', 500, 272, '− post');
        sc.pre = c === 'dial' ? { dial: 'vac', red: pos, black: neg } : { dial: 'vdc', red: neg, black: pos };
        sc.fixT = { red: pos, black: neg };
      }
    }
    function setupOops() {
      st.dial = sc.pre.dial; setDial(st.dial, false, true);
      L.red.at = sc.pre.red; L.red.place(sc.pre.red.x, sc.pre.red.y);
      L.black.at = sc.pre.black; L.black.place(sc.pre.black.x, sc.pre.black.y);
      updateLcd();
      sc.phase = 'ask';
      choices([['dial', '🎛️', 'Wrong dial setting'], ['swap', '🔀', 'Leads backwards'], ['power', '🔌', 'Ohms with power on'], ['none', '🤷', 'Nothing is wrong']], answerOops);
    }
    function answerOops(k) {
      var c = sc.cs, C = CASES[c];
      if (k === c) good('Yes: ' + C.name.toLowerCase() + '.', C.right.replace(/^[^.]*\.\s*/, '') + ' <div class="rightans">The right way: ' + C.how + '</div>');
      else {
        var why = {
          dial: c === 'power' ? 'The dial is on Ω, which IS the right setting to test a fuse.' : 'The dial is on ' + VDC + ', which IS right for a battery.',
          swap: c === 'power' ? 'For ohms, red and black can go either way.' : 'Red is on +, black is on −. That part is right.',
          power: 'This is a volts test. Volts are measured WITH the power there, so that is fine.',
          none: c === 'power' ? 'The meter warns VOLTAGE and the number keeps jumping. That is not a real reading.' : c === 'dial' ? '0.00 would mean a totally dead battery, but this battery is fine. The meter is set up wrong.' : 'Look at the screen: see the minus sign?'
        }[k];
        bad('Not quite.', why, 'The mistake: ' + C.right + ' The right way: ' + C.how);
      }
      sc.phase = 'fix'; clearBtns();
      L.next = sbtn(150, 716, 500, 84, 'Show me the right way', true, showRight);
      update();
    }
    function showRight() {
      st.busy = true; clearBtns(); update();
      var c = sc.cs;
      var done = function () { st.busy = false; updateLcd(); info('Now it reads right.', CASES[c].how + ' ' + { power: 'A good fuse reads near 0 Ω.', dial: 'About 12.6 V: a full battery.', swap: 'No minus sign now: about 12.6 V.' }[c]); after(); };
      if (c === 'dial') {
        setTimeout(function () { setDial('vdc', false); }, 300);
        return setTimeout(done, 900);
      }
      if (c === 'swap') {
        L.red.at = null; L.black.at = null; updateLcd();
        L.red.tween(400, 140, 450); L.black.tween(400, 200, 450, function () {
          L.red.tween(sc.fixT.red.x, sc.fixT.red.y, 500); L.black.tween(sc.fixT.black.x, sc.fixT.black.y, 500, function () { L.red.at = sc.fixT.red; L.black.at = sc.fixT.black; sfx.clip(); done(); });
        });
        return;
      }
      L.red.at = null; L.black.at = null; updateLcd();
      L.red.tween(640, 250, 400); L.black.tween(720, 250, 400);
      setTimeout(function () {
        sfx.click(); L.bannerR.setAttribute('fill', '#1f6f4a'); L.bannerR.setAttribute('stroke', '#3ecf8e'); L.bannerT.textContent = 'KEY OFF: the power is OFF';
      }, 450);
      setTimeout(function () {
        if (!RM) L.boxFuse.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(0,-120px)', opacity: 0 }], { duration: 600, fill: 'forwards' }); else L.boxFuse.setAttribute('opacity', 0);
        setTimeout(function () { L.boxFuse.setAttribute('opacity', 0); L.outFuse.setAttribute('opacity', 1); }, RM ? 0 : 600);
      }, 900);
      setTimeout(function () {
        L.red.tween(sc.fixT.red.x, sc.fixT.red.y, 450); L.black.tween(sc.fixT.black.x, sc.fixT.black.y, 450, function () { L.red.at = sc.fixT.red; L.black.at = sc.fixT.black; sfx.clip(); done(); });
      }, 1700);
    }

    /* ================= flow ================= */
    function makeScene(key) {
      var s = { key: key, phase: 'test', items: {}, targets: [] };
      if (key === 'bat1' || key === 'bat2') {
        s.type = 'bat'; var full = key === 'bat1' ? st.firstFull : !st.firstFull;
        s.items.bat = { kind: 'src', v: full ? r2(12.62, 12.74) : r2(12.05, 12.3) };
        s.ask = 'Is this battery full? Pick an answer.';
      } else if (key === 'run') {
        s.type = 'run'; var k = ['ok', 'ok', 'low', 'high'][Math.floor(Math.random() * 4)];
        s.items.bat = { kind: 'src', state: k, v: k === 'ok' ? r2(13.6, 14.4) : k === 'low' ? r2(12.2, 12.45) : r2(15.1, 15.5) };
        s.ask = 'Is the charging voltage normal? Pick an answer.';
      } else if (key === 'fuse') {
        s.type = 'fuse';
        var f = shuffle([['5', '#d9b26f', '#2b3142'], ['10', '#d6343c', '#ffffff'], ['15', '#2f6fd0', '#ffffff'], ['20', '#f2cf2e', '#2b3142']]), bi = Math.floor(Math.random() * 4);
        s.list = f.map(function (x, i) { return { id: 'f' + i, kind: 'part', amp: x[0], color: x[1], ink: x[2], name: x[0] + 'A', open: i === bi, ohm: r2(0.1, 0.3) }; });
        s.list.forEach(function (it) { s.items[it.id] = it; });
      } else if (key === 'bulb') {
        s.type = 'bulb'; var bb = Math.floor(Math.random() * 3);
        s.list = ['A', 'B', 'C'].map(function (n, i) { return { id: 'b' + i, kind: 'part', name: 'Bulb ' + n, open: i === bb, ohm: r2(0.6, 1.2) }; });
        s.list.forEach(function (it) { s.items[it.id] = it; });
      } else {
        s.type = 'oops'; s.n = Number(key.slice(4)); s.cs = st.cases[s.n];
        s.ask = 'What went wrong? Pick an answer.';
      }
      return s;
    }
    function loadScene() {
      if (L.jit) clearInterval(L.jit);
      sc = makeScene(SCENES[st.si]); st.sel = null; st.busy = false;
      drawScene();
      var k = sc.key;
      if (k === 'bat1') info('Meter basics.', 'A multimeter measures volts, ohms, and amps. Volts (V) measure electrical pressure, and a car uses DC (direct current). Red lead goes to positive (+). Black lead goes to negative (−) or ground. Set the dial first, then touch the leads. (Amps measure current flow, but measuring amps needs the meter IN the circuit and a different jack, so beginners use volts and ohms.)');
      else if (k === 'bat2') info('Battery 2.', 'Test this battery the same way: dial on ' + VDC + ', red on +, black on −.');
      else if (k === 'run') info('Engine running.', 'With the engine running, the charging system (the alternator) charges the battery. A good charging system shows about 13.5 to 14.5 V at the battery on most cars. (Some newer cars with “smart” charging read a little lower or higher on purpose. Check the owner’s manual.) Keep your hands and the leads away from the fan and belts.');
      else if (k === 'fuse') info('Fuse hunt.', 'The radio stopped working. These 4 fuses were pulled out of the fuse box. Ohms (Ω) measure resistance. A good fuse reads near 0 Ω: continuity, and the meter beeps on •))). A blown fuse reads OL (over limit: too much resistance to measure). For a fuse, that means open, no path. Test ohms only with the part out or the power off.');
      else if (k === 'bulb') info('Bulb check.', 'A brake light is out. Test the 3 bulbs the same way: one lead on the metal tip at the end of the base, one on the metal side of the base. A good filament reads near 0 Ω. A broken one reads OL.');
      else { info('Spot the mistake.', 'Your lab partner set up the meter. Look at the dial, the leads, and the screen. What went wrong?'); setupOops(); }
      update();
    }
    function start() {
      st = { mistakes: 0, si: 0, dial: 'off', once: {}, firstFull: Math.random() < 0.5, cases: shuffle(['power', 'dial', 'swap']) };
      act.innerHTML = ''; loadScene();
    }
    function finish() {
      if (L.jit) clearInterval(L.jit);
      st.end = true; var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:meter', pct); if (!st.mistakes) ui.confetti();
      svg.innerHTML = ''; L = { choices: [] };
      mk('rect', { x: 0, y: 0, width: 1200, height: 840, fill: '#1b1d26' }, svg);
      txt(600, 300, 'Multimeter lab done!', 'meter-say', svg);
      txt(600, 370, 'Mistakes: ' + st.mistakes, 'meter-lbl', svg);
      L.btns = mk('g', {}, svg);
      L.again = sbtn(400, 440, 400, 84, 'Do it again', true, start);
      txt(600, 620, 'You did: battery tests · charging check · fuse hunt · bulb check · spot the mistake', 'meter-lbl', svg);
      var rec = '<b>Remember:</b> Set the dial first. <b>Volts (V' + DCS + ')</b> for a car battery: about 12.6 V is full, below about 12.4 V needs a charge, and 13.5 to 14.5 V with the engine running means it is charging on most cars. ' +
        'Red lead on +, black on − (backwards just shows a minus sign). <b>Ohms (Ω) or continuity (•)))</b> only with the part out or the power off: near 0 Ω (beep) = good, OL (over limit) = open = blown. ' +
        'Amps need the meter in the circuit and a different jack. Never put the meter on amps across a battery.';
      say('<b>' + (st.mistakes ? '📟 All 5 parts done.' : '🎉 Perfect! No mistakes.') + '</b> Mistakes: ' + st.mistakes + '. <div class="rightans">' + rec + '</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="mtagain">Do it again</button>';
      document.getElementById('mtagain').onclick = start;
      sc = null; update();
    }
    start();
  };
})();
