/* asl.cool/carcare: "Mystery car: the final challenge" (the capstone), 2026-12-10.
   1. Gear up: drag the right PPE onto the student tech (safety glasses always, nitrile gloves for fluids, jewelry off).
      Sunglasses, latex gloves, and headphones are mistakes with a why; face shield, bump cap, and ear muffs are "not for this job".
   2. The work order: the customer's words (1 or 2 symptoms), cold tires, a hot engine, today's weather.
   3. Inspect: 13 checks at 11 spots on a side-view car with the hood open. Drag a tool (tire gauge, tread gauge, multimeter,
      flashlight) onto a tire or the battery, or tap a spot (door sticker, dipstick, oil sticker, coolant tank, brake fluid,
      lights, wiper, dash). Each check: read the close-up, then OK or Problem (buttons in the close-up). Tire pressure needs
      the door sticker first. The radiator cap is a trap: the engine is hot, so it blows steam.
   4. Name each problem the student found.  5. Sort every problem: SAFETY (fix before driving), FIX SOON, ROUTINE.
   6. "Is it safe to drive home today?" (any safety problem = no; a wrong yes drives the car off into the problem).
   7. End screen: what was wrong, found or missed, the categories, and a recap with a read-aloud copy.
   3 problems per run from a pool of 10; every normal reading is random too (red herrings: dark oil that isn't due, a tire
   below the sidewall max, 14.4 V running, 4/32 inch tread, a slightly low but fine pressure).
   Facts: data1.js / data2.js and the other sims: fill to the door sticker, not the sidewall max; tread is bald at 2/32 inch;
   class pads at least 1/8 inch; 12.6 V resting, 13.5 to 14.5 V running on most cars; dark oil is just used oil, check the
   sticker; never open a hot radiator cap; oil about every 4,000 miles for the class (5,000 to 7,500 in many manuals);
   steady check engine = scan it soon, flashing = stop. All art is drawn here. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'mystery', unit: 'usedcar', icon: '🕵️', title: 'Mystery car: the final challenge', sub: 'A customer’s car has 3 problems. Gear up, inspect, find them, and decide: safe to drive?' });

(function () {
  var CSS = '.my-drag{cursor:grab}.my-drag.drag{cursor:grabbing;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.35))}' +
    '.my-drag.sel{filter:drop-shadow(0 0 9px #ffcf33) drop-shadow(0 0 3px #ffcf33)}' +
    '.sim .my-spot{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-width:5;stroke-dasharray:12 9;cursor:pointer}' +
    '.sim .my-spot.near{fill:rgba(255,225,77,.45);stroke-width:8}' +
    '.sim .my-spot.done{fill:rgba(255,255,255,.04);stroke:#7d8597;stroke-width:3;stroke-dasharray:4 8}' +
    '.sim .my-spot.wheel{fill:rgba(255,225,77,.04)}.sim .my-spot.wheel.near{fill:rgba(255,225,77,.25)}' +
    '.sim .my-lbl{font:800 24px system-ui,sans-serif;fill:#1d2230;stroke:#fff;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim .my-lead{stroke:#1d2230;stroke-width:2.5;stroke-dasharray:6 5;pointer-events:none;fill:none}' +
    '.sim .my-t{font:700 24px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .my-tb{font:800 24px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .my-sm{font:700 20px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .my-xs{font:800 16px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .my-h{font:900 32px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
    '.sim .my-big{font:900 44px system-ui,sans-serif;fill:#14316b;pointer-events:none}' +
    '.sim .my-lcd{font:800 34px ui-monospace,Menlo,monospace;fill:#14281a;pointer-events:none}' +
    '.sim .my-tray{font:800 19px system-ui,sans-serif;fill:#e9ecf5;pointer-events:none}' +
    '.sim .my-warn{font:900 26px system-ui,sans-serif;fill:#b3121b;stroke:#fff;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim .my-ok{font:900 26px system-ui,sans-serif;fill:#14632f;stroke:#fff;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
    '.sim .my-btn{cursor:pointer}.sim .my-btn rect{fill:#2b3142;stroke:#11141d;stroke-width:3}.sim .my-btn:hover rect{fill:#3c4766}' +
    '.sim .my-btn text{font:800 26px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
    '.sim .my-btn.off{opacity:.35;cursor:default}.sim .my-btn.chosen rect{fill:#5a4bb0;stroke:#ffcf33;stroke-width:5}' +
    '.sim .my-bin{cursor:pointer}.sim .my-bin:hover .my-binr{stroke-width:7}' +
    '.sim .my-crash{font:900 84px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:10px;paint-order:stroke;pointer-events:none}' +
    '.my-both{margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(74,176,245,.12);border:1px solid rgba(74,176,245,.45)}' +
    '.my-wo{margin:6px 0 0;padding-left:22px}.my-wo li{margin:3px 0}';
  function addCss() { if (document.getElementById('my-style')) return; var s = document.createElement('style'); s.id = 'my-style'; s.textContent = CSS; document.head.appendChild(s); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var PADIN = { 2: '1/16 inch', 8: '1/4 inch', 10: '5/16 inch', 12: '3/8 inch' };
  var FRSAY = { '1/16': 'one sixteenth of an inch', '1/8': 'one eighth of an inch', '1/4': 'one quarter inch', '5/16': 'five sixteenths of an inch', '3/8': 'three eighths of an inch' };
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/\s([.,:;!?)])/g, '$1').trim(); }
  /* speech: fractions, volts and dB read as words */
  function spk(s) {
    return plain(s).replace(/(\d+)\/32 inch/g, function (m, n) { n = +n; return (NUMW[n] || n) + ' thirty-second' + (n === 1 ? '' : 's') + ' of an inch'; })
      .replace(/(\d+\/\d+) inch/g, function (m, f) { return FRSAY[f] || m; })
      .replace(/(\d) V\b/g, '$1 volts').replace(/(\d) dB\b/g, '$1 decibels').replace(/PSI/g, 'P S I');
  }

  /* ======== the problem pool ======== */
  var CAT = {
    safety: { t: '🛑 SAFETY', s: 'Fix before driving', col: '#d9534f' },
    soon: { t: '⚠️ FIX SOON', s: 'OK to drive; fix it this week', col: '#e0a020' },
    routine: { t: '🗓️ ROUTINE', s: 'Regular maintenance', col: '#3a8fd6' }
  };
  var PROB = {
    tireLow: { name: 'Low tire pressure', cat: 'safety', sym: ['The tire pressure light came on.', 'The car pulls a little to one side.'],
      checks: function (R) { return ['press' + R.lowSide, 'dash']; },
      decoys: [['Too much air in the tire', 'It read UNDER the door sticker, not over it.'], ['Bald tire (worn-out tread)', 'Tread is checked with the tread gauge. The pressure gauge read low air.'], ['Bad wheel alignment', 'Bad alignment wears one edge of a tire. Here the gauge read low air.']],
      sortWhy: 'A tire that low bends too much, heats up, and can blow out. Fill it to the door sticker before driving. It only takes 5 minutes.',
      crash: 'BANG! Blowout!' },
    treadBald: { name: 'Bald tire (tread at 2/32 inch or less)', cat: 'safety', sym: ['The car slides a little on wet roads.'],
      checks: function (R) { return ['tread' + R.baldSide]; },
      decoys: [['Low tire pressure', 'The pressure gauge checks air. The tread gauge showed the tread is worn out.'], ['Too much air in the tire', 'Too much air wears the center, but the problem here is depth: the tread is gone.'], ['Bent wheel', 'A bent wheel wobbles. The tread gauge showed worn-out tread.']],
      sortWhy: 'At 2/32 inch the tire is bald. It can’t push water away, so it slides, and it can blow out. Replace it before driving.',
      crash: 'SKID! The bald tire slid.' },
    oilLow: { name: 'Engine oil low (below ADD)', cat: 'safety', sym: ['The oil light flickered on a sharp turn.'],
      checks: function () { return ['oilLevel']; },
      decoys: [['Oil change overdue', 'That comes from the oil change sticker, not the level on the dipstick.'], ['Oil too dark: change it now', 'Dark oil is just used oil. The problem is the LEVEL: below ADD.'], ['Coolant in the oil', 'Coolant in the oil looks milky, like a milkshake. This oil was just low.']],
      sortWhy: 'Driving with oil below ADD can wreck the engine, and an engine that seizes can quit on the highway. Add oil before driving. It only takes a few minutes.',
      crash: 'CLUNK! The engine seized.' },
    brakes: { name: 'Worn brake pads and low brake fluid', cat: 'safety', sym: ['The brake pedal feels soft.', 'The brakes squeal when I stop.'],
      checks: function () { return ['brakeFluid', 'pads', 'dash']; },
      decoys: [['Old, dark brake fluid', 'The fluid was light yellow, so it’s fresh. The problem is the LEVEL (below MIN) and the thin pads.'], ['Warped rotors', 'Warped rotors make the pedal pulse. Here the pads were thin and the fluid was low.'], ['Parking brake left on', 'The brake light can mean that, but here the pads were thin and the fluid was low.']],
      sortWhy: 'Brakes stop the car. Thin pads and low fluid mean longer stops, or a pedal that sinks to the floor. Fix them before driving.',
      crash: 'CRUNCH! The brakes failed.' },
    alt: { name: 'Alternator not charging', cat: 'safety', sym: ['The battery light came on.', 'It needed a jump-start this morning.'],
      checks: function () { return ['battery', 'dash']; },
      decoys: [['Dead battery', 'Engine off, the battery read OK, and the car started. The problem is that the volts never go UP when the engine runs.'], ['Bad starter', 'The engine started fine. A bad starter clicks or won’t crank.'], ['Battery overcharging', 'Overcharging would read ABOVE 14.5 V. This read about 12 V.']],
      sortWhy: 'Nothing is charging the battery, so the car will die while you drive, maybe on a busy road. Fix it before driving.',
      crash: 'The car died on the highway!' },
    coolantLow: { name: 'Coolant low (below MIN)', cat: 'soon', sym: ['I smell something sweet after I drive.'],
      checks: function () { return ['coolant']; },
      decoys: [['Brake fluid low', 'Brake fluid has its own reservoir, near the firewall. This was the coolant tank.'], ['Washer fluid low', 'Washer fluid is blue, in its own tank. This was the coolant tank.'], ['Engine oil low', 'Oil is checked with the dipstick. This was the coolant tank.']],
      sortWhy: 'The engine isn’t overheating yet, so fix it soon. When the engine is cool, top it off and look for a leak. If the temperature light comes on, stop.' },
    brakeLight: { name: 'Burned-out brake light bulb', cat: 'soon', sym: ['A friend said a light is out in the back.'],
      checks: function () { return ['lights']; },
      decoys: [['Worn brake pads', 'Pads stop the car. Brake LIGHTS only signal.'], ['Dead battery', 'Every other light worked, so the battery is fine.'], ['Burned-out headlight', 'The headlights worked. The light that stayed dark was a brake light.']],
      sortWhy: 'The other brake lights still work, so drivers can see you stop. Replace the bulb soon: it’s cheap, and a light that’s out can get you a ticket.' },
    wiper: { name: 'Torn wiper blade', cat: 'soon', sym: ['The wipers leave streaks.'],
      checks: function () { return ['wiper']; },
      decoys: [['Washer fluid low', 'Washer fluid sprays the glass. Here the rubber blade is torn.'], ['Broken wiper motor', 'The arm still moves. The rubber blade is torn.'], ['Cracked windshield', 'The glass was fine. The rubber blade is torn.']],
      sortWhy: function (R) { return R.weather === 'rain' ? 'Rain is coming today. With a torn wiper you can’t see the road in the rain. Replace it before driving.' : 'It’s sunny today, so the car is OK to drive. Replace the blade soon, before the next rain. On a rainy day, it would be a fix-before-driving problem.'; },
      crash: 'You couldn’t see in the rain!' },
    oilDue: { name: 'Oil change overdue', cat: 'routine', sym: ['I can’t remember my last oil change.'],
      checks: function () { return ['oilDue']; },
      decoys: [['Engine oil low', 'The level on the dipstick was fine. The sticker shows the change is past due.'], ['Oil too dark', 'Dark color alone doesn’t mean it’s due. The sticker does.'], ['Coolant in the oil', 'That looks milky, like a milkshake. This oil looked normal.']],
      sortWhy: 'An oil change is routine maintenance. Book it now. The car is still safe to drive.' },
    cel: { name: 'Check engine light on (steady)', cat: 'soon', sym: ['The check engine light is on. It isn’t flashing.'],
      checks: function () { return ['dash']; },
      decoys: [['Serious misfire: stop driving now', 'That’s a FLASHING check engine light. This one is steady.'], ['Low oil pressure', 'That’s the red oil can light.'], ['Battery not charging', 'That’s the red battery light.']],
      sortWhy: 'A steady check engine light means: get it scanned soon. If it starts flashing, stop driving.' }
  };
  var POOL = Object.keys(PROB);
  var ORDER = ['pressF', 'pressR', 'treadF', 'treadR', 'pads', 'battery', 'oilLevel', 'oilDue', 'coolant', 'brakeFluid', 'lights', 'wiper', 'dash'];
  var OILBOTH = 'For your class: your teacher says change the oil about every 4,000 miles. On a real car: many owner’s manuals say 5,000 to 7,500 miles (check yours).';
  var PADBOTH = 'For your class: pads need at least 1/8 inch. On a real car: follow the car maker’s service limit; many shops replace pads at 3 to 4 mm.';

  function makeRun() {
    var probs = shuffle(POOL.slice()).slice(0, 3), has = function (k) { return probs.indexOf(k) >= 0; };
    var R = { probs: probs, weather: Math.random() < 0.5 ? 'rain' : 'sun' };
    R.color = pick(['#2f6fd6', '#c83a3a', '#3a8f5c', '#b9bec7', '#d9a02a', '#6b4fb8']);
    R.sticker = pick([32, 33, 35, 36]); R.max = pick([44, 44, 51]);
    R.lowSide = pick(['F', 'R']); R.baldSide = pick(['F', 'R']);
    R.press = { F: R.sticker + pick([-1, 0, 0, 1]), R: R.sticker + pick([-1, 0, 0, 1]) };
    if (has('tireLow')) R.press[R.lowSide] = R.sticker - ri(9, 13);
    R.tread = { F: pick([4, 5, 6, 7, 8, 9]), R: pick([4, 5, 6, 7, 8, 9]) };
    if (has('treadBald')) R.tread[R.baldSide] = pick([1, 2, 2]);
    R.pads = has('brakes') ? 2 : pick([8, 10, 12]);
    R.bfPos = has('brakes') ? -0.3 : 0.3 + Math.random() * 0.6;
    R.oilPos = has('oilLow') ? -0.3 : pick([0.35, 0.5, 0.65, 0.95]);
    R.oilDark = has('oilDue') || Math.random() < 0.65;
    R.odo = ri(48, 129) * 1000 + ri(0, 9) * 100 + ri(0, 9) * 10;
    R.nextOil = has('oilDue') ? R.odo - ri(9, 30) * 100 : R.odo + ri(6, 30) * 100;
    R.coolPos = has('coolantLow') ? -0.3 : 0.3 + Math.random() * 0.6;
    R.coolColor = pick(['#36c46a', '#f08a3c']);
    R.volts = has('alt') ? { off: 12.4, run: pick([12.0, 12.1, 12.2]) } : { off: pick([12.6, 12.6, 12.7]), run: pick([13.8, 14.1, 14.4]) };
    R.lightOut = has('brakeLight') ? pick(['left', 'right']) : null;
    R.wiper = has('wiper') ? 'torn' : 'ok';
    R.dash = [];
    if (has('alt')) R.dash.push('batt');
    if (has('brakes')) R.dash.push('brake');
    if (has('tireLow')) R.dash.push('tpms');
    if (has('cel')) R.dash.push('cel');
    var told = shuffle(probs.slice()).slice(0, Math.random() < 0.5 ? 1 : 2);
    R.story = told.map(function (k) { return pick(PROB[k].sym); });
    R.jewel = pick(['watch', 'ring', 'necklace', 'watch', null]);
    return R;
  }

  CC.sims.mystery = function (box, ui) {
    addCss();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx, rnd = F.rnd;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="mystep"></div><div class="simstats" id="mystats"></div></div>' +
      '<div class="simwrap" id="mywrap"><svg class="sim" id="mysvg" viewBox="0 0 1600 1000" aria-label="Mystery car: a customer’s car in the shop"></svg></div>' +
      '<div id="myfb" class="simfb"></div><div class="actions" id="myact"></div>';
    var svg = document.getElementById('mysvg'), stepEl = document.getElementById('mystep'), fb = document.getElementById('myfb'),
      act = document.getElementById('myact'), stats = document.getElementById('mystats'), wrap = document.getElementById('mywrap');
    wrap.style.scrollMarginTop = '112px';
    var st = { mistakes: 0, m: {}, stage: '' }, R = null, CH = null, tok = 0;

    /* ---------- helpers ---------- */
    function live() { return svg.isConnected; }
    function later(f, ms) { var t = tok; setTimeout(function () { if (live() && t === tok) f(); }, ms); }
    function say(html, kind, extra, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || spk(html), 'Read') + (extra || ''); }
    function good(head, body, extra) { say('<b>✓ ' + head + '</b> ' + (body || ''), 'good', extra); }
    function bad(where, head, why, right, extra) {
      st.mistakes++; st.m[where] = (st.m[where] || 0) + 1; showStats();
      say('<b>✗ ' + head + '</b> ' + why + (right ? ' <div class="rightans">' + right + '</div>' : ''), 'bad', extra);
    }
    function both(t) { return '<div class="my-both">' + t + ' ' + ui.sayBtn(spk(t), 'Read') + '</div>'; }
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function step(m, hot, speech) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(speech || spk(m)); showStats(); nextOn(hot || []); }
    function showStats() { stats.innerHTML = '<span>' + ui.esc(st.stage) + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function txt(p, x, y, s, cls, anchor) { var t = mk('text', { x: x, y: y, class: cls || 'my-t', 'text-anchor': anchor || 'middle' }, p); t.textContent = s; return t; }
    function fit(t, max) { var w = 0; try { w = t.getComputedTextLength(); } catch (e) {} if (w > max) { t.setAttribute('textLength', max); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } return t; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function has(k) { return R.probs.indexOf(k) >= 0; }
    function catOf(k) { return k === 'wiper' ? (R.weather === 'rain' ? 'safety' : 'soon') : PROB[k].cat; }
    function sortWhy(k) { var w = PROB[k].sortWhy; return typeof w === 'function' ? w(R) : w; }
    function onAct(el, f) { el.addEventListener('click', f); el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); }
    function svgBtn(p, x, y, w, h, label, f) {
      var g = mk('g', { class: 'my-btn', tabindex: 0, role: 'button', 'aria-label': label }, p);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 14 }, g);
      fit(txt(g, x + w / 2, y + h / 2 + 9, label, ''), w - 24);
      onAct(g, function () { if (!g.classList.contains('off')) f(); });
      return g;
    }
    function defs() {
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="mywall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ebf1"/><stop offset="1" stop-color="#cbd3dd"/></linearGradient>' +
        '<linearGradient id="myglass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc0dc"/><stop offset="1" stop-color="#4d6c8a"/></linearGradient>' +
        '<linearGradient id="mysteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".45" stop-color="#9aa4ad"/><stop offset="1" stop-color="#d4d9de"/></linearGradient>' +
        '<pattern id="mylin" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#8a7a66"/><circle cx="3" cy="4" r="1.4" fill="#6e604f"/><circle cx="10" cy="10" r="1.2" fill="#a39380"/></pattern>';
    }
    function scene() {
      tok++; svg.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = ''; ui.stopTalk(); svg.classList.remove('dragging', 'picking');
      defs();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#mywall)' }, svg);
      mk('rect', { x: 0, y: 832, width: 1600, height: 168, fill: '#8e97a3' }, svg);
      mk('rect', { x: 0, y: 832, width: 1600, height: 6, fill: '#79828e' }, svg);
    }
    function topView() { var r = wrap.getBoundingClientRect(); if (r.top < 0 || r.top > window.innerHeight * 0.6) wrap.scrollIntoView({ block: 'start', behavior: RM ? 'auto' : 'smooth' }); }
    /* drag with pointer events; a short tap calls o.tap (the tap-to-pick way) */
    function draggable(g, o) {
      var grab = null;
      g.addEventListener('pointerdown', function (ev) {
        if (!o.can()) return; ev.preventDefault(); F.audio();
        var p = toSvg(ev), q = o.pos(); grab = [p.x - q[0], p.y - q[1], q[0], q[1]];
        g.setPointerCapture(ev.pointerId); g.classList.add('drag'); svg.classList.add('dragging');
      });
      g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); o.place(p.x - grab[0], p.y - grab[1]); if (o.move) o.move(); });
      function up() {
        if (!grab) return; var g0 = grab; grab = null; g.classList.remove('drag'); svg.classList.remove('dragging');
        if (o.moveEnd) o.moveEnd();
        var q = o.pos();
        if (Math.hypot(q[0] - g0[2], q[1] - g0[3]) < 12) { o.place(g0[2], g0[3]); if (o.tap) o.tap(); return; }
        if (!o.drop(q[0], q[1])) o.home(true);
      }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && o.can()) { e.preventDefault(); if (o.tap) o.tap(); } });
    }
    function glide(obj, to, ms, done) {
      var from = obj.pos(), t0 = performance.now();
      if (RM) { obj.place(to[0], to[1]); if (done) done(); return; }
      (function stepA(now) {
        if (!live()) return;
        var k = Math.min(1, (now - t0) / (ms || 350)), e = 1 - Math.pow(1 - k, 3);
        obj.place(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e);
        if (k < 1) requestAnimationFrame(stepA); else if (done) done();
      })(t0);
    }

    /* =========================================================== 1. GEAR UP */
    var ITEMS = {
      glasses: { name: 'Safety glasses', need: true, ok: 'Safety glasses on. Wear them the whole time you are in the shop.' },
      nitrile: { name: 'Nitrile gloves', need: true, ok: 'Nitrile gloves on. They stand up to oil, coolant, and brake fluid.' },
      sunglasses: { name: 'Sunglasses', bad: ['Sunglasses are not safety glasses.', 'They have no Z87 stamp, so they don’t stop flying bits. The dark lenses also make it hard to see under the hood.', 'Wear clear safety glasses stamped Z87.'] },
      latex: { name: 'Latex gloves', bad: ['Not latex.', 'Latex swells and gets weak in gas and oil.', 'Wear nitrile gloves. They stand up to oil, gas, and solvents.'] },
      headphones: { name: 'Headphones', bad: ['No headphones in the shop.', 'You need to hear warnings, other people, and running engines.', 'Keep your ears free in the shop.'] },
      faceshield: { name: 'Face shield', extra: 'Not needed for this job. A face shield goes over safety glasses when you grind.' },
      bumpcap: { name: 'Bump cap', extra: 'Not needed for this job. A bump cap protects your head when you work under a car. Today you work beside it.' },
      earmuffs: { name: 'Ear muffs', extra: 'Not needed for this job. Ear protection is for loud tools, about 90 dB and up. An inspection is quiet.' }
    };
    var SX = 1060; /* the student's center */
    function drawGear(g, k) {
      var ol = '#1d2230';
      function glove(c, d) {
        for (var i = 0; i < 4; i++) mk('rect', { x: -31 + i * 16, y: -58 + (i === 0 || i === 3 ? 10 : 0), width: 14, height: 54, rx: 7, fill: c, stroke: d, 'stroke-width': 2 }, g);
        mk('rect', { x: -60, y: -14, width: 40, height: 15, rx: 7, fill: c, stroke: d, 'stroke-width': 2, transform: 'rotate(-35 -40 -6)' }, g);
        mk('rect', { x: -33, y: -16, width: 66, height: 58, rx: 16, fill: c, stroke: d, 'stroke-width': 2 }, g);
        mk('rect', { x: -34, y: 36, width: 68, height: 16, rx: 4, fill: d }, g);
      }
      if (k === 'glasses') {
        mk('rect', { x: -84, y: -20, width: 14, height: 30, rx: 4, fill: 'rgba(190,225,255,.6)', stroke: ol, 'stroke-width': 3 }, g);
        mk('rect', { x: 70, y: -20, width: 14, height: 30, rx: 4, fill: 'rgba(190,225,255,.6)', stroke: ol, 'stroke-width': 3 }, g);
        mk('rect', { x: -70, y: -26, width: 62, height: 44, rx: 14, fill: 'rgba(190,225,255,.6)', stroke: ol, 'stroke-width': 5 }, g);
        mk('rect', { x: 8, y: -26, width: 62, height: 44, rx: 14, fill: 'rgba(190,225,255,.6)', stroke: ol, 'stroke-width': 5 }, g);
        mk('path', { d: 'M -8 -12 Q 0 -20 8 -12', fill: 'none', stroke: ol, 'stroke-width': 5 }, g);
        mk('path', { d: 'M -56 -16 l 18 0 M 22 -16 l 18 0', stroke: '#fff', 'stroke-width': 4, opacity: 0.8 }, g);
        txt(g, 39, 12, 'Z87', 'my-xs').setAttribute('style', 'font-size:13px');
      } else if (k === 'sunglasses') {
        mk('path', { d: 'M -74 -14 L 74 -14', stroke: '#8c6a2a', 'stroke-width': 5 }, g);
        mk('ellipse', { cx: -38, cy: 2, rx: 34, ry: 24, fill: '#151515', stroke: '#8c6a2a', 'stroke-width': 4 }, g);
        mk('ellipse', { cx: 38, cy: 2, rx: 34, ry: 24, fill: '#151515', stroke: '#8c6a2a', 'stroke-width': 4 }, g);
        mk('path', { d: 'M -56 -8 l 14 -6 M 20 -8 l 14 -6', stroke: '#fff', 'stroke-width': 3, opacity: 0.6 }, g);
      } else if (k === 'nitrile') glove('#3d7be0', '#24508f');
      else if (k === 'latex') glove('#efd9a7', '#b99b5c');
      else if (k === 'faceshield') {
        mk('rect', { x: -62, y: -54, width: 124, height: 16, rx: 6, fill: '#333a44' }, g);
        mk('path', { d: 'M -60 -40 L 60 -40 L 54 36 Q 0 56 -54 36 Z', fill: 'rgba(200,230,255,.45)', stroke: '#5b7da8', 'stroke-width': 3 }, g);
      } else if (k === 'bumpcap') {
        mk('path', { d: 'M -58 16 Q -58 -52 0 -52 Q 58 -52 58 16 Z', fill: '#1f3f8a', stroke: ol, 'stroke-width': 3 }, g);
        mk('path', { d: 'M 40 6 Q 84 6 96 22 L 40 22 Z', fill: '#16306b', stroke: ol, 'stroke-width': 3 }, g);
        mk('line', { x1: 0, y1: -52, x2: 0, y2: 14, stroke: '#16306b', 'stroke-width': 3 }, g);
      } else if (k === 'earmuffs' || k === 'headphones') {
        var hp = k === 'headphones';
        mk('path', { d: 'M -52 12 Q 0 -78 52 12', fill: 'none', stroke: hp ? '#222' : '#3c3c3c', 'stroke-width': hp ? 8 : 12 }, g);
        [-52, 52].forEach(function (x) {
          if (hp) { mk('circle', { cx: x, cy: 22, r: 24, fill: '#222' }, g); mk('circle', { cx: x, cy: 22, r: 11, fill: '#5a5f6a' }, g); }
          else mk('ellipse', { cx: x, cy: 22, rx: 22, ry: 32, fill: '#d23a2e', stroke: ol, 'stroke-width': 3 }, g);
        });
        if (hp) txt(g, 0, 22, '♪', 'my-h');
      }
    }
    function gearScene() {
      scene(); st.stage = 'Gear up'; st.phase = 'gear'; st.worn = {}; st.gearCounted = {}; st.jewelOff = !R.jewel;
      txt(svg, 40, 62, 'Gear up for the inspection', 'my-h', 'start');
      mk('rect', { x: 40, y: 90, width: 600, height: 880, rx: 18, fill: '#5d6b80', stroke: '#3a4352', 'stroke-width': 4 }, svg);
      mk('rect', { x: 60, y: 110, width: 560, height: 840, rx: 12, fill: '#eef1f5' }, svg);
      txt(svg, 340, 150, 'SAFETY GEAR LOCKER', 'my-tb');
      for (var r = 1; r < 4; r++) mk('line', { x1: 70, y1: 140 + r * 200, x2: 610, y2: 140 + r * 200, stroke: '#c6cdd6', 'stroke-width': 4 }, svg);
      drawStudent();
      /* jewelry box */
      var jb = mk('g', {}, svg);
      mk('rect', { x: 1365, y: 850, width: 150, height: 70, rx: 10, fill: '#7a4e2e', stroke: '#4a2c14', 'stroke-width': 3 }, jb);
      mk('path', { d: 'M 1360 850 L 1380 806 L 1500 806 L 1520 850 Z', fill: '#94613a', stroke: '#4a2c14', 'stroke-width': 3 }, jb);
      txt(svg, 1440, 790, 'Jewelry box', 'my-lbl');
      st.items = {};
      shuffle(Object.keys(ITEMS)).forEach(function (k, i) { makeItem(k, i % 2 ? 470 : 210, 250 + Math.floor(i / 2) * 200); });
      if (R.jewel) makeJewel();
      act.innerHTML = '<button class="btn primary" id="mystart">▶ Start the inspection</button>';
      document.getElementById('mystart').onclick = gearCheck;
      say('Today you inspect a customer’s car: tires, fluids, the battery, and more. Drag the gear you need onto the student. (Or tap an item, then tap the student.) Tap anything the student is wearing to take it off.', '');
      gearStep();
    }
    function gearStep() {
      if (st.phase !== 'gear') return;
      var glow = [];
      if (st.sel) { glow = [st.stuHit]; return step('Now tap the student to put on the ' + ITEMS[st.sel.k].name.toLowerCase() + '.', glow); }
      Object.keys(st.items).forEach(function (k) { if (!st.items[k].worn) glow.push(st.items[k].g); });
      if (st.jewelG && !st.jewelOff) glow.push(st.jewelG);
      glow.push(document.getElementById('mystart'));
      step('What gear do you need to inspect a car? Drag it onto the student. Then tap Start.', glow);
    }
    function drawStudent() {
      var g = mk('g', {}, svg), cx = SX, skin = '#d9a074', sk2 = '#8a5a36';
      mk('rect', { x: cx - 100, y: 690, width: 86, height: 236, rx: 22, fill: '#2f3e5c' }, g);
      mk('rect', { x: cx + 14, y: 690, width: 86, height: 236, rx: 22, fill: '#2f3e5c' }, g);
      mk('ellipse', { cx: cx - 62, cy: 928, rx: 64, ry: 22, fill: '#1e1e22' }, g);
      mk('ellipse', { cx: cx + 62, cy: 928, rx: 64, ry: 22, fill: '#1e1e22' }, g);
      mk('path', { d: 'M ' + (cx - 118) + ' 385 L ' + (cx - 172) + ' 628', stroke: '#3e5a8a', 'stroke-width': 54, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M ' + (cx + 118) + ' 385 L ' + (cx + 172) + ' 628', stroke: '#3e5a8a', 'stroke-width': 54, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: cx - 132, y: 350, width: 264, height: 372, rx: 52, fill: '#3e5a8a', stroke: '#26385a', 'stroke-width': 4 }, g);
      mk('line', { x1: cx, y1: 380, x2: cx, y2: 700, stroke: '#26385a', 'stroke-width': 4 }, g);
      mk('rect', { x: cx + 30, y: 420, width: 80, height: 34, rx: 6, fill: '#fff' }, g);
      txt(g, cx + 70, 444, 'TECH', 'my-xs');
      mk('rect', { x: cx - 28, y: 300, width: 56, height: 60, fill: skin }, g);
      mk('circle', { cx: cx, cy: 250, r: 80, fill: skin, stroke: sk2, 'stroke-width': 3 }, g);
      mk('path', { d: 'M ' + (cx - 80) + ' 240 Q ' + (cx - 76) + ' 162 ' + cx + ' 162 Q ' + (cx + 76) + ' 162 ' + (cx + 80) + ' 240 Q ' + (cx + 40) + ' 196 ' + (cx - 80) + ' 240 Z', fill: '#3a2618' }, g);
      mk('circle', { cx: cx - 30, cy: 250, r: 7, fill: '#2a1a10' }, g);
      mk('circle', { cx: cx + 30, cy: 250, r: 7, fill: '#2a1a10' }, g);
      mk('path', { d: 'M ' + (cx - 24) + ' 290 Q ' + cx + ' 306 ' + (cx + 24) + ' 290', fill: 'none', stroke: sk2, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      st.hands = [mk('circle', { cx: cx - 178, cy: 652, r: 34, fill: skin, stroke: sk2, 'stroke-width': 3 }, g), mk('circle', { cx: cx + 178, cy: 652, r: 34, fill: skin, stroke: sk2, 'stroke-width': 3 }, g)];
      st.stuHit = mk('rect', { x: cx - 240, y: 160, width: 480, height: 790, rx: 30, fill: 'rgba(0,0,0,0)', class: 'my-hit', tabindex: 0, role: 'button', 'aria-label': 'The student' }, g);
      onAct(st.stuHit, function () { if (st.phase === 'gear' && st.sel) { var it = st.sel; unselItem(); wear(it); } });
    }
    function inStudent(x, y) { return x > SX - 250 && x < SX + 250 && y > 150 && y < 960; }
    function makeItem(k, x, y) {
      var it = { k: k, home: [x, y], x: x, y: y, s: 1, worn: false };
      it.g = mk('g', { class: 'my-drag', tabindex: 0, role: 'button', 'aria-label': ITEMS[k].name }, svg);
      mk('rect', { x: -95, y: -65, width: 190, height: 130, fill: 'rgba(0,0,0,0)' }, it.g);
      drawGear(it.g, k);
      it.lbl = txt(svg, x, y + 84, ITEMS[k].name, 'my-sm');
      it.pos = function () { return [it.x, it.y]; };
      it.place = function (px, py) { it.x = px; it.y = py; it.g.setAttribute('transform', 'translate(' + px + ',' + py + ') scale(' + it.s + ')'); };
      it.place(x, y);
      st.items[k] = it;
      draggable(it.g, {
        pos: it.pos, place: it.place, can: function () { return st.phase === 'gear'; },
        drop: function (px, py) { if (it.worn) { if (!inStudent(px, py)) { takeOff(it); return true; } return false; } if (inStudent(px, py)) { unselItem(); wear(it); return true; } return false; },
        tap: function () { if (it.worn) return takeOff(it); if (st.sel === it) { unselItem(); return gearStep(); } unselItem(); st.sel = it; it.g.classList.add('sel'); svg.classList.add('picking'); say(ITEMS[k].name + ' picked up. Now tap the student.', ''); gearStep(); },
        home: function (anim) { if (it.worn) return glide(it, it.wornAt, 250); goHome(it, anim); }
      });
    }
    function unselItem() { if (st.sel) st.sel.g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking'); }
    function goHome(it, anim) { it.s = 1; if (anim) glide(it, it.home, 350); else it.place(it.home[0], it.home[1]); }
    function wear(it) {
      var I = ITEMS[it.k];
      if (I.bad) { goHome(it, true); bad('gear', I.bad[0], I.bad[1], I.bad[2]); return gearStep(); }
      if (I.extra) { goHome(it, true); say('<b>' + I.name + ':</b> ' + I.extra, ''); return gearStep(); }
      it.worn = true; st.worn[it.k] = true; sfx.clip();
      if (it.k === 'glasses') { it.s = 0.78; it.wornAt = [SX, 248]; }
      else { it.s = 0.62; it.wornAt = [SX - 178, 640]; st.hands.forEach(function (h) { h.setAttribute('fill', '#3d7be0'); h.setAttribute('stroke', '#24508f'); }); }
      glide(it, it.wornAt, 300);
      it.lbl.setAttribute('opacity', 0.4);
      good(I.ok);
      gearStep();
    }
    function takeOff(it) {
      it.worn = false; delete st.worn[it.k]; it.lbl.setAttribute('opacity', 1); goHome(it, true);
      if (it.k === 'nitrile') st.hands.forEach(function (h) { h.setAttribute('fill', '#d9a074'); h.setAttribute('stroke', '#8a5a36'); });
      say(ITEMS[it.k].name + ' off.', ''); gearStep();
    }
    function makeJewel() {
      var j = R.jewel, g = mk('g', { class: 'my-drag', tabindex: 0, role: 'button', 'aria-label': 'The student’s ' + j }, svg), o = { x: 0, y: 0 };
      var at = j === 'watch' ? [SX - 170, 606] : j === 'ring' ? [SX + 190, 640] : [SX, 380];
      mk('rect', { x: -50, y: -40, width: 100, height: 80, fill: 'rgba(0,0,0,0)' }, g);
      if (j === 'watch') { mk('rect', { x: -34, y: -10, width: 68, height: 20, rx: 6, fill: '#5a3a20' }, g); mk('circle', { cx: 0, cy: 0, r: 17, fill: '#f1ead2', stroke: '#c9a227', 'stroke-width': 4 }, g); mk('path', { d: 'M 0 0 L 0 -10 M 0 0 L 7 3', stroke: '#222', 'stroke-width': 2.5 }, g); }
      else if (j === 'ring') { mk('circle', { cx: 0, cy: 0, r: 11, fill: 'none', stroke: '#e0b53a', 'stroke-width': 6 }, g); mk('circle', { cx: 0, cy: -12, r: 6, fill: '#bfe6ff', stroke: '#e0b53a', 'stroke-width': 2 }, g); }
      else { mk('path', { d: 'M -46 -28 Q 0 50 46 -28', fill: 'none', stroke: '#e0b53a', 'stroke-width': 5 }, g); mk('circle', { cx: 0, cy: 12, r: 9, fill: '#e0b53a', stroke: '#9a7a1a', 'stroke-width': 2 }, g); }
      o.pos = function () { return [o.x, o.y]; };
      o.place = function (x, y) { o.x = x; o.y = y; g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); };
      o.place(at[0], at[1]); st.jewelG = g;
      function off() {
        if (st.jewelOff) return; st.jewelOff = true; g.classList.remove('cc-next'); sfx.clip();
        glide(o, [1440, 862], 450, function () { g.setAttribute('opacity', 0.9); });
        good('The ' + j + ' is off.', 'Jewelry can catch on moving parts, and metal carries electricity.');
        gearStep();
      }
      draggable(g, { pos: o.pos, place: o.place, can: function () { return st.phase === 'gear' && !st.jewelOff; },
        drop: function (x, y) { if (inStudent(x, y) && Math.abs(x - 1440) > 120) return false; off(); return true; },
        tap: off, home: function () { glide(o, at, 250); } });
    }
    function gearCheck() {
      if (st.phase !== 'gear') return;
      unselItem();
      var miss = [], add = 0;
      if (!st.worn.glasses) miss.push(['glasses', '<b>Safety glasses.</b> Wear them the whole time you are in the shop. Eye injuries happen fast and can’t be undone.']);
      if (!st.worn.nitrile) miss.push(['nitrile', '<b>Nitrile gloves.</b> You will touch oil, coolant, and brake fluid. Nitrile stands up to them, and brake fluid irritates skin.']);
      if (!st.jewelOff) miss.push(['jewel', '<b>Take off the ' + R.jewel + '.</b> Jewelry can catch on moving parts, and metal carries electricity. You will test the battery today.']);
      if (miss.length) {
        miss.forEach(function (m) { if (!st.gearCounted[m[0]]) { st.gearCounted[m[0]] = true; add++; } });
        st.mistakes += add; st.m.gear = (st.m.gear || 0) + add; showStats();
        say('<b>✗ Not ready yet.</b> You still need: <ul class="my-wo">' + miss.map(function (m) { return '<li>' + m[1] + '</li>'; }).join('') + '</ul>', 'bad');
        var glow = [];
        miss.forEach(function (m) { if (m[0] === 'jewel') glow.push(st.jewelG); else glow.push(st.items[m[0]].g); });
        step('What are you still missing? Fix it, then tap Start.', glow);
        return;
      }
      st.phase = 'geared';
      good('Geared up.', 'Safety glasses on, nitrile gloves on' + (R.jewel ? ', and the ' + R.jewel + ' is off' : '') + '. Now read the work order.');
      act.innerHTML = '<button class="btn primary" id="mywo">📋 Read the work order</button>';
      var b = document.getElementById('mywo'); b.onclick = storyScene;
      step('Tap Read the work order.', [b]);
    }

    /* =========================================================== the car (side view, front to the right) */
    var BODY = 'M 172 736 L 150 700 L 146 606 Q 148 562 204 552 L 372 544 L 520 372 Q 680 340 832 362 L 1006 520 L 1012 548 L 1428 560 Q 1470 566 1476 604 L 1480 700 L 1462 736 L 1292 736 A 112 112 0 0 0 1068 736 L 532 736 A 112 112 0 0 0 308 736 Z';
    function drawCar(p, open) {
      var g = mk('g', {}, p), col = R.color, ol = '#1d2230';
      mk('ellipse', { cx: 812, cy: 834, rx: 700, ry: 16, fill: 'rgba(0,0,0,.25)' }, g);
      if (open) {
        mk('path', { d: 'M 1010 560 L 1010 454 L 1452 454 L 1452 572 Z', fill: '#2b2f38' }, g);
        /* brake master cylinder + reservoir */
        mk('rect', { x: 1058, y: 514, width: 66, height: 26, rx: 5, fill: '#8a929b', stroke: ol, 'stroke-width': 2 }, g);
        mk('rect', { x: 1068, y: 470, width: 44, height: 48, rx: 7, fill: 'rgba(242,238,218,.9)', stroke: ol, 'stroke-width': 2 }, g);
        mk('rect', { x: 1070, y: has('brakes') ? 504 : 486, width: 40, height: has('brakes') ? 12 : 30, rx: 4, fill: '#e9d98a' }, g);
        mk('rect', { x: 1078, y: 460, width: 24, height: 12, rx: 3, fill: '#f5c537', stroke: ol, 'stroke-width': 2 }, g);
        /* battery */
        mk('rect', { x: 1125, y: 474, width: 92, height: 74, rx: 5, fill: '#1c1c1f', stroke: '#666', 'stroke-width': 2 }, g);
        mk('rect', { x: 1137, y: 463, width: 16, height: 12, fill: '#c0392b' }, g);
        mk('rect', { x: 1189, y: 463, width: 16, height: 12, fill: '#888' }, g);
        txt(g, 1145, 502, '+', 'my-xs').setAttribute('style', 'fill:#ff6b6b');
        txt(g, 1197, 502, '−', 'my-xs').setAttribute('style', 'fill:#ddd');
        /* engine + dipstick */
        mk('rect', { x: 1228, y: 500, width: 94, height: 52, rx: 8, fill: '#7d8592', stroke: ol, 'stroke-width': 2 }, g);
        mk('line', { x1: 1262, y1: 540, x2: 1262, y2: 486, stroke: '#c9ced9', 'stroke-width': 5 }, g);
        mk('circle', { cx: 1262, cy: 476, r: 11, fill: 'none', stroke: '#f5c537', 'stroke-width': 7 }, g);
        /* coolant tank */
        mk('rect', { x: 1334, y: 476, width: 56, height: 66, rx: 9, fill: 'rgba(235,242,250,.9)', stroke: ol, 'stroke-width': 2 }, g);
        mk('rect', { x: 1337, y: has('coolantLow') ? 526 : 502, width: 50, height: has('coolantLow') ? 13 : 37, rx: 6, fill: R.coolColor, opacity: 0.85 }, g);
        mk('circle', { cx: 1362, cy: 472, r: 9, fill: '#1d2230' }, g);
        /* radiator + its cap */
        mk('rect', { x: 1418, y: 484, width: 28, height: 84, fill: '#3b4149', stroke: ol, 'stroke-width': 2 }, g);
        for (var fy = 492; fy < 566; fy += 8) mk('line', { x1: 1420, y1: fy, x2: 1444, y2: fy, stroke: '#5b636d', 'stroke-width': 2 }, g);
        mk('circle', { cx: 1432, cy: 474, r: 12, fill: '#c9ced6', stroke: ol, 'stroke-width': 2 }, g);
      }
      mk('path', { d: BODY, fill: col, stroke: ol, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      mk('path', { d: 'M 152 612 L 1474 622', stroke: 'rgba(0,0,0,.18)', 'stroke-width': 3, fill: 'none' }, g);
      mk('rect', { x: 532, y: 712, width: 536, height: 24, fill: 'rgba(0,0,0,.2)' }, g);
      if (!open) mk('path', { d: 'M 1006 520 Q 1220 520 1430 548 L 1428 560 L 1012 548 Z', fill: col, stroke: ol, 'stroke-width': 3 }, g);
      /* windows */
      mk('path', { d: 'M 398 538 L 528 388 Q 680 364 818 382 L 972 532 Z', fill: 'url(#myglass)', stroke: ol, 'stroke-width': 3 }, g);
      mk('path', { d: 'M 610 420 q 40 -18 60 10 l -6 90 l -54 0 Z', fill: '#2a2e38', opacity: 0.7 }, g);
      mk('path', { d: 'M 868 520 Q 905 488 962 520 L 966 532 L 868 532 Z', fill: '#2a2e38' }, g);
      mk('ellipse', { cx: 905, cy: 478, rx: 12, ry: 40, fill: 'none', stroke: '#1a1d24', 'stroke-width': 8, transform: 'rotate(-24 905 478)' }, g);
      mk('rect', { x: 690, y: 372, width: 22, height: 172, fill: col, stroke: ol, 'stroke-width': 2 }, g);
      mk('line', { x1: 540, y1: 386, x2: 540, y2: 538, stroke: col, 'stroke-width': 8 }, g);
      /* doors, handles, mirror */
      mk('path', { d: 'M 712 544 L 712 728 M 988 548 Q 996 640 990 728 M 540 544 L 540 728', stroke: ol, 'stroke-width': 3, fill: 'none', opacity: 0.6 }, g);
      mk('rect', { x: 742, y: 568, width: 48, height: 11, rx: 5, fill: '#1d2230', opacity: 0.75 }, g);
      mk('rect', { x: 566, y: 568, width: 48, height: 11, rx: 5, fill: '#1d2230', opacity: 0.75 }, g);
      mk('path', { d: 'M 946 522 l 36 -8 l 6 26 l -40 4 Z', fill: col, stroke: ol, 'stroke-width': 2 }, g);
      /* door sticker on the jamb, oil sticker on the glass */
      mk('rect', { x: 693, y: 566, width: 16, height: 30, fill: '#f4f4ef', stroke: '#777', 'stroke-width': 1.5 }, g);
      mk('rect', { x: 806, y: 392, width: 22, height: 20, fill: '#fff', stroke: '#777', 'stroke-width': 1.5 }, g);
      /* wiper at the base of the windshield */
      mk('path', { d: 'M 944 530 L 1004 512', stroke: '#111', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      /* lights */
      mk('rect', { x: 145, y: 572, width: 22, height: 46, rx: 4, fill: '#c41e1e', stroke: ol, 'stroke-width': 2 }, g);
      mk('path', { d: 'M 1440 574 L 1474 582 L 1477 612 L 1444 606 Z', fill: '#fff6c8', stroke: ol, 'stroke-width': 2 }, g);
      if (open) mk('path', { d: 'M 1000 548 L 1172 168 Q 1183 160 1194 172 L 1024 554 Z', fill: col, stroke: ol, 'stroke-width': 3 }, g);
      /* wheels: rotor and caliper behind the spokes */
      [420, 1180].forEach(function (cx) {
        var cy = 740;
        mk('circle', { cx: cx, cy: cy, r: 92, fill: '#1b1d22' }, g);
        mk('circle', { cx: cx, cy: cy, r: 80, fill: 'none', stroke: '#30333b', 'stroke-width': 4 }, g);
        mk('circle', { cx: cx, cy: cy, r: 56, fill: '#5d636c' }, g);
        mk('circle', { cx: cx, cy: cy, r: 48, fill: '#8b929b' }, g);
        mk('rect', { x: cx + 14, y: cy - 54, width: 28, height: 44, rx: 7, fill: '#b7412e' }, g);
        mk('circle', { cx: cx, cy: cy, r: 58, fill: 'none', stroke: '#d5d9df', 'stroke-width': 8 }, g);
        for (var k = 0; k < 5; k++) { var a = (-90 + 72 * k) * Math.PI / 180; mk('line', { x1: cx, y1: cy, x2: cx + 54 * Math.cos(a), y2: cy + 54 * Math.sin(a), stroke: '#d5d9df', 'stroke-width': 13, 'stroke-linecap': 'round' }, g); }
        mk('circle', { cx: cx, cy: cy, r: 15, fill: '#d5d9df', stroke: '#8a929b', 'stroke-width': 2 }, g);
        mk('rect', { x: cx - 4, y: cy - 84, width: 8, height: 16, rx: 3, fill: '#444' }, g);
      });
      return g;
    }

    /* =========================================================== 2. THE WORK ORDER */
    function storyScene() {
      scene(); st.stage = 'Work order'; st.phase = 'story'; topView();
      drawCar(svg, false);
      var g = mk('g', {}, svg);
      mk('rect', { x: 170, y: 22, width: 1260, height: 316, rx: 18, fill: '#fffdf4', stroke: '#c9a400', 'stroke-width': 4 }, g);
      mk('rect', { x: 740, y: 8, width: 120, height: 32, rx: 8, fill: '#8a929b', stroke: '#5b636d', 'stroke-width': 2 }, g);
      txt(g, 200, 76, '📋 WORK ORDER', 'my-h', 'start');
      txt(g, 1400, 76, 'This car has 3 problems.', 'my-warn', 'end');
      txt(g, 200, 120, 'The customer says:', 'my-tb', 'start');
      R.story.forEach(function (s, i) { fit(txt(g, 230, 156 + i * 34, '“' + s + '”', 'my-t', 'start'), 1170).setAttribute('style', 'font-style:italic'); });
      var y0 = R.story.length > 1 ? 236 : 210;
      fit(txt(g, 200, y0, 'Parked in our lot since 7 a.m., so the tires are cold.', 'my-t', 'start'), 1200);
      fit(txt(g, 200, y0 + 34, 'A tech ran the engine 15 minutes. It is off now, but the engine is HOT.', 'my-t', 'start'), 1200);
      fit(txt(g, 200, y0 + 68, R.weather === 'rain' ? 'Weather today: rain this afternoon. 🌧️' : 'Weather today: sunny. ☀️', 'my-t', 'start'), 1200);
      var wo = '<b>📋 Work order.</b> The customer says: ' + R.story.map(function (s) { return '“' + s + '”'; }).join(' ') +
        '<ul class="my-wo"><li>Parked in our lot since 7 a.m., so the tires are cold.</li><li>A tech ran the engine 15 minutes. It is off now, but the engine is HOT.</li><li>' +
        (R.weather === 'rain' ? 'Weather today: rain this afternoon.' : 'Weather today: sunny.') + '</li><li><b>This car has 3 problems.</b> The customer only noticed some of them. Check everything.</li></ul>';
      say(wo, '');
      act.innerHTML = '<button class="btn primary" id="mygo">🔍 Start inspecting</button>';
      var b = document.getElementById('mygo'); b.onclick = inspectScene;
      step('Read the work order. Then tap Start inspecting.', [b]);
    }

    /* =========================================================== 3. INSPECT */
    var SPOTS = {
      bfluid: { x: 1090, y: 492, r: 30, lbl: 'Brake fluid', lx: 1250, ly: 252, tap: 'brakeFluid' },
      battery: { x: 1171, y: 510, r: 34, lbl: 'Battery', lx: 1185, ly: 428, tools: { meter: 'battery' } },
      dip: { x: 1262, y: 478, r: 30, lbl: 'Dipstick', lx: 1300, ly: 348, tap: 'oilLevel' },
      coolant: { x: 1362, y: 508, r: 32, lbl: 'Coolant tank', lx: 1372, ly: 418, tap: 'coolant' },
      radcap: { x: 1432, y: 474, r: 26, lbl: 'Radiator cap', lx: 1505, ly: 302, trap: true },
      door: { x: 701, y: 581, r: 30, lbl: 'Door sticker', lx: 725, ly: 334, info: true },
      oilstk: { x: 817, y: 402, r: 28, lbl: 'Oil sticker', lx: 935, ly: 226, tap: 'oilDue' },
      dash: { x: 905, y: 478, r: 34, lbl: 'Dashboard', lx: 812, ly: 290, tap: 'dash' },
      wiper: { x: 978, y: 520, r: 28, lbl: 'Wiper', lx: 990, ly: 446, tap: 'wiper' },
      lights: { x: 156, y: 595, r: 34, lbl: 'Lights', lx: 210, ly: 512, tap: 'lights' },
      wheelR: { x: 420, y: 740, r: 100, lbl: 'Rear tire', lx: 230, ly: 808, tools: { gauge: 'pressR', tread: 'treadR', flash: null } },
      wheelF: { x: 1180, y: 740, r: 100, lbl: 'Front tire', lx: 1392, ly: 808, tools: { gauge: 'pressF', tread: 'treadF', flash: 'pads' } }
    };
    var TOOLS = {
      gauge: { name: 'Tire gauge', x: 330, uses: ['pressF', 'pressR'], why: 'The tire gauge checks air pressure. Press it onto a tire’s valve stem.' },
      tread: { name: 'Tread gauge', x: 650, uses: ['treadF', 'treadR'], why: 'The tread gauge measures how deep the tread is. Push it into a groove on a tire.' },
      meter: { name: 'Multimeter', x: 970, uses: ['battery'], why: 'The multimeter measures volts. Clip it on the battery.' },
      flash: { name: 'Flashlight', x: 1290, uses: ['pads'], why: 'The flashlight helps you see into dark places, like the brake pads behind the front wheel.' }
    };
    function spotChecks(k) { var s = SPOTS[k]; if (s.tap) return [s.tap]; if (s.tools) return Object.keys(s.tools).map(function (t) { return s.tools[t]; }).filter(function (c) { return c; }); return []; }
    function spotDone(k) { if (SPOTS[k].info) return st.stickerRead; if (SPOTS[k].trap) return false; return spotChecks(k).every(function (c) { return st.res[c]; }); }
    function nDone() { return ORDER.filter(function (c) { return st.res[c]; }).length; }
    function inspectScene() {
      scene(); st.phase = 'inspect'; st.res = st.res || {}; st.sel = null; topView();
      CH = CH || buildChecks();
      drawCar(svg, true);
      st.spotEl = {}; st.badge = {};
      var lay = mk('g', {}, svg);
      Object.keys(SPOTS).forEach(function (k) {
        var s = SPOTS[k];
        if (k !== 'wheelR' && k !== 'wheelF') mk('line', { x1: s.lx, y1: s.ly + 8, x2: s.x, y2: s.y - s.r, class: 'my-lead' }, lay);
        var l = txt(lay, s.lx, s.ly, s.lbl, 'my-lbl');
        st.badge[k] = mk('text', { x: s.lx, y: s.ly, class: 'my-lbl', 'text-anchor': 'start' }, lay);
        st.badge[k].lw = l.getComputedTextLength ? l.getComputedTextLength() : 100;
        var c = mk('circle', { cx: s.x, cy: s.y, r: s.r, class: 'my-spot' + (s.r > 60 ? ' wheel' : ''), tabindex: 0, role: 'button', 'aria-label': s.lbl }, lay);
        onAct(c, function () { spotTap(k); });
        st.spotEl[k] = c;
      });
      /* tool tray */
      mk('rect', { x: 20, y: 862, width: 1560, height: 132, rx: 16, fill: '#2b3142', stroke: '#1b1f2b', 'stroke-width': 3 }, svg);
      txt(svg, 44, 898, 'TOOLS', 'my-tray', 'start');
      st.tools = {};
      Object.keys(TOOLS).forEach(function (k) { makeTool(k); });
      st.panel = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
      updateBadges();
      panelIdle();
      inspectStep();
      if (!st.introDone) { st.introDone = true; say('Check every yellow circle. Drag a tool onto a tire or the battery, or tap a spot to look. (You can also tap a tool, then tap a spot.) Each close-up asks: is it OK, or a problem?', ''); }
    }
    function drawTool(g, k) {
      var ol = '#11141d';
      mk('rect', { x: -80, y: -48, width: 160, height: 96, fill: 'rgba(0,0,0,0)' }, g);
      if (k === 'gauge') {
        mk('rect', { x: -70, y: -6, width: 44, height: 12, rx: 4, fill: '#3b4149' }, g);
        mk('circle', { cx: 10, cy: 0, r: 36, fill: '#c9ced6', stroke: ol, 'stroke-width': 3 }, g);
        mk('circle', { cx: 10, cy: 0, r: 28, fill: '#fff' }, g);
        mk('line', { x1: 10, y1: 0, x2: 26, y2: -18, stroke: '#c0281f', 'stroke-width': 4 }, g);
        txt(g, 10, 20, 'PSI', 'my-xs').setAttribute('style', 'font-size:11px');
      } else if (k === 'tread') {
        mk('rect', { x: -60, y: -20, width: 120, height: 34, rx: 6, fill: 'url(#mysteel)', stroke: ol, 'stroke-width': 3 }, g);
        for (var i = 0; i < 9; i++) mk('line', { x1: -50 + i * 12, y1: -20, x2: -50 + i * 12, y2: i % 2 ? -12 : -6, stroke: ol, 'stroke-width': 2 }, g);
        mk('rect', { x: -6, y: 14, width: 12, height: 26, fill: '#9aa3ad', stroke: ol, 'stroke-width': 2 }, g);
      } else if (k === 'meter') {
        mk('rect', { x: -36, y: -46, width: 72, height: 92, rx: 12, fill: '#f5c537', stroke: ol, 'stroke-width': 3 }, g);
        mk('rect', { x: -26, y: -36, width: 52, height: 24, rx: 3, fill: '#b9d6a8' }, g);
        mk('circle', { cx: 0, cy: 12, r: 14, fill: '#2b3142' }, g);
        mk('path', { d: 'M -30 40 q -30 10 -40 -10 M 30 40 q 30 10 40 -10', stroke: '#c0281f', 'stroke-width': 5, fill: 'none' }, g);
        mk('path', { d: 'M 30 40 q 30 10 40 -10', stroke: '#111', 'stroke-width': 5, fill: 'none' }, g);
      } else {
        mk('rect', { x: -62, y: -12, width: 84, height: 24, rx: 8, fill: '#2d6cdf', stroke: ol, 'stroke-width': 3 }, g);
        mk('path', { d: 'M 22 -18 L 46 -24 L 46 24 L 22 18 Z', fill: '#c9ced6', stroke: ol, 'stroke-width': 3 }, g);
        mk('path', { d: 'M 48 -22 L 78 -36 L 78 36 L 48 22 Z', fill: 'rgba(255,240,150,.55)' }, g);
      }
    }
    function makeTool(k) {
      var T = TOOLS[k], t = { k: k, home: [T.x, 922], x: T.x, y: 922 };
      t.g = mk('g', { class: 'my-drag', tabindex: 0, role: 'button', 'aria-label': T.name }, svg);
      drawTool(t.g, k);
      txt(svg, T.x, 982, T.name, 'my-tray');
      t.pos = function () { return [t.x, t.y]; };
      t.place = function (x, y) { t.x = x; t.y = y; t.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); };
      t.place(T.x, 922); st.tools[k] = t;
      draggable(t.g, {
        pos: t.pos, place: t.place, can: function () { return st.phase === 'inspect'; },
        move: function () { var n = nearSpot(t.x, t.y); Object.keys(SPOTS).forEach(function (s) { st.spotEl[s].classList.toggle('near', s === n); }); },
        moveEnd: function () { Object.keys(SPOTS).forEach(function (s) { st.spotEl[s].classList.remove('near'); }); },
        drop: function (x, y) { var n = nearSpot(x, y); if (!n) return false; glide(t, t.home, 300); useTool(k, n); return true; },
        tap: function () { if (st.sel === k) { unselTool(); return inspectStep(); } unselTool(); st.sel = k; t.g.classList.add('sel'); svg.classList.add('picking'); say(T.name + ' picked up. Now tap the spot where it goes.', ''); inspectStep(); },
        home: function (anim) { if (anim) glide(t, t.home, 300); else t.place(t.home[0], t.home[1]); }
      });
    }
    function unselTool() { if (st.sel && st.tools[st.sel]) st.tools[st.sel].g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking'); }
    function nearSpot(x, y) { var best = null, bd = 1e9; Object.keys(SPOTS).forEach(function (k) { var s = SPOTS[k], d = Math.hypot(s.x - x, s.y - y); if (d < s.r + 40 && d < bd) { bd = d; best = k; } }); return best; }
    function pendingTools() { return Object.keys(TOOLS).filter(function (k) { return TOOLS[k].uses.some(function (c) { return !st.res[c]; }); }); }
    function inspectStep() {
      if (st.phase !== 'inspect') return;
      st.stage = 'Inspect: ' + nDone() + ' of ' + ORDER.length + ' checked';
      var spots = Object.keys(SPOTS).filter(function (k) { return !SPOTS[k].trap && !spotDone(k); });
      if (st.sel) return step('Now tap where the ' + TOOLS[st.sel].name.toLowerCase() + ' goes.', spots.map(function (k) { return st.spotEl[k]; }).concat([st.tools[st.sel].g]));
      var glow = spots.map(function (k) { return st.spotEl[k]; }).concat(pendingTools().map(function (k) { return st.tools[k].g; }));
      step('Check every spot: drag a tool, or tap a yellow circle. (' + (ORDER.length - nDone()) + ' left)', glow,
        'Check every spot: drag a tool onto a tire or the battery, or tap a yellow circle. ' + (ORDER.length - nDone()) + ' checks left.');
    }
    function updateBadges() {
      Object.keys(SPOTS).forEach(function (k) {
        var s = SPOTS[k], b = st.badge[k]; if (!b) return;
        var marks = spotChecks(k).filter(function (c) { return st.res[c]; }).map(function (c) { return st.res[c] === 'flag' ? '🚩' : '🆗'; });
        if (s.info && st.stickerRead) marks = ['👀'];
        b.textContent = marks.join('');
        b.setAttribute('x', s.lx + b.lw / 2 + 6);
        st.spotEl[k].classList.toggle('done', spotDone(k));
      });
    }
    function spotTap(k) {
      if (st.phase !== 'inspect') return;
      var s = SPOTS[k];
      if (st.sel) { var t = st.sel; unselTool(); return useTool(t, k); }
      if (s.trap) return steam();
      if (s.info) return readSticker();
      if (s.tap) { if (st.res[s.tap]) { say('You already checked the ' + s.lbl.toLowerCase() + '. Its close-up shows up again.', ''); drawPanel(CH[s.tap], false); return inspectStep(); } return reveal(s.tap); }
      var names = Object.keys(s.tools).filter(function (t) { return s.tools[t] && !st.res[s.tools[t]]; }).map(function (t) { return 'the ' + TOOLS[t].name.toLowerCase(); });
      if (!names.length) { say('You already checked the ' + s.lbl.toLowerCase() + '.', ''); return inspectStep(); }
      say('Use a tool here. Drag ' + names.join(' or ') + ' onto the ' + s.lbl.toLowerCase() + '.', '');
      inspectStep();
    }
    function useTool(tk, k) {
      var s = SPOTS[k], T = TOOLS[tk];
      if (s.trap) { say('No tool goes on the radiator cap. ' + T.why, ''); return inspectStep(); }
      if (!s.tools || !(tk in s.tools)) { say('Not there. ' + T.why + (s.tap ? ' To check the ' + s.lbl.toLowerCase() + ', just tap it.' : ''), ''); return inspectStep(); }
      var cid = s.tools[tk];
      if (!cid) { say('The front brakes do most of the stopping, so their pads wear first. Shine the flashlight through the FRONT wheel.', ''); return inspectStep(); }
      if (st.res[cid]) { say('You already did that check. Its close-up shows up again.', ''); drawPanel(CH[cid], false); return inspectStep(); }
      if ((cid === 'pressF' || cid === 'pressR') && !st.stickerRead) {
        say('<b>Compare it to what?</b> First find out what the pressure should be. Tap the door sticker on the door jamb.', '');
        return step('What should the pressure be? Tap the door sticker.', [st.spotEl.door]);
      }
      reveal(cid);
    }
    function readSticker() {
      var first = !st.stickerRead; st.stickerRead = true; sfx.click();
      panelCard(st.panel, 20, 20, 1, '🔍 Door sticker (driver’s door jamb)', drawDoor, true);
      say('<b>Door sticker:</b> fill these tires to <b>' + R.sticker + ' PSI</b>, front and rear, checked cold.' + (first ? ' That’s the number to compare with, not the sidewall.' : ''), '');
      updateBadges(); inspectStep();
    }
    function panelIdle() {
      panelCard(st.panel, 20, 20, 1, '🔍 Close-up', function (g) {
        txt(g, 310, 130, 'Drag a tool onto a tire or the battery,', 'my-t');
        txt(g, 310, 170, 'or tap a yellow circle.', 'my-t');
        txt(g, 310, 220, 'The close-up shows up here.', 'my-sm');
      }, true);
    }
    function panelCard(p, x, y, s, title, fn, clear) {
      if (clear) p.innerHTML = '';
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, p);
      mk('rect', { x: 0, y: 0, width: 620, height: 320, rx: 16, fill: '#f7f9fc', stroke: '#2b3142', 'stroke-width': 4 }, g);
      fit(txt(g, 20, 38, title, 'my-tb', 'start'), 580);
      fn(g);
      return g;
    }
    function drawPanel(c, ask) {
      var g = panelCard(st.panel, 20, 20, 1, '🔍 ' + c.title, c.draw, true);
      if (ask) {
        st.btns = [svgBtn(g, 20, 260, 280, 50, '🆗 Looks OK', function () { judge(false); }), svgBtn(g, 320, 260, 280, 50, '🚩 Problem', function () { judge(true); })];
      } else if (st.res[c.id]) {
        var right = (st.res[c.id] === 'flag') === (c.probs.length > 0);
        txt(g, 310, 296, (st.res[c.id] === 'flag' ? 'You said: 🚩 Problem' : 'You said: 🆗 OK') + (right ? '' : '. See why below.'), right ? 'my-ok' : 'my-warn');
      }
      return g;
    }
    function reveal(cid) {
      var c = CH[cid]; st.phase = 'judge'; st.cur = c; sfx.click();
      Object.keys(SPOTS).forEach(function (s) { st.spotEl[s].classList.toggle('near', s === c.spot); });
      drawPanel(c, true);
      say(c.intro, '');
      st.stage = 'Inspect: ' + nDone() + ' of ' + ORDER.length + ' checked';
      step(c.q, st.btns);
    }
    function judge(flag) {
      if (st.phase !== 'judge') return;
      var c = st.cur, prob = c.probs.length > 0;
      st.res[c.id] = flag ? 'flag' : 'ok'; st.phase = 'inspect';
      st.spotEl[c.spot].classList.remove('near');
      if (flag === prob) { sfx.clip(); good(flag ? c.rFlag[0] : c.rOk[0], flag ? c.rFlag[1] : c.rOk[1], c.extra); }
      else if (prob) { st.missed = st.missed || []; st.missed.push(c.id); bad('inspect', c.miss[0], c.miss[1], c.miss[2], c.extra); }
      else { st.falseAlarms = st.falseAlarms || []; st.falseAlarms.push(c.id); bad('inspect', c.fa[0], c.fa[1], c.fa[2], c.extra); }
      drawPanel(c, false); updateBadges();
      if (nDone() === ORDER.length) return inspectDone();
      inspectStep();
    }
    function isFound(k) { return PROB[k].checks(R).some(function (c) { return st.res[c] === 'flag' && CH[c].probs.indexOf(k) >= 0; }); }
    function inspectDone() {
      st.phase = 'inspDone'; st.stage = 'Inspect: all ' + ORDER.length + ' checked';
      var n = R.probs.filter(isFound).length;
      act.innerHTML = '<button class="btn primary" id="mynext">' + (n ? '🔎 Next: name what you found' : '🗂️ Next: sort the problems') + '</button>';
      var b = document.getElementById('mynext'); b.onclick = nameStart;
      fb.innerHTML += '<div class="msg">All ' + ORDER.length + ' checks done. You flagged ' + n + ' of the 3 problems yourself.</div>';
      step('All ' + ORDER.length + ' checks are done. Tap Next.', [b]);
    }
    function steam() {
      st.phase = 'busy'; st.mistakes++; st.m.cap = (st.m.cap || 0) + 1; step('Hot steam! You opened the radiator cap.', []);
      var s = SPOTS.radcap, L = st.fx;
      if (!RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
      F.noise(1.8, 0.55, 5200); F.noise(0.6, 0.3, 900);
      for (var i = 0; i < (RM ? 10 : 36); i++) {
        var c = mk('circle', { cx: s.x + rnd(-10, 10), cy: s.y, r: rnd(14, 30), fill: '#f4f6f8', stroke: '#aab3bf', 'stroke-width': 2, opacity: 0.95 }, L);
        if (RM) c.setAttribute('transform', 'translate(' + rnd(-90, 60) + ',' + rnd(-180, -20) + ') scale(2)');
        else c.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0.95 }, { transform: 'translate(' + rnd(-200, 120) + 'px,' + rnd(-380, -140) + 'px) scale(' + rnd(2.5, 4.5) + ')', opacity: 0 }], { duration: rnd(900, 1800), delay: i * 22, easing: 'ease-out', fill: 'forwards' });
      }
      for (var j = 0; j < (RM ? 0 : 14); j++) {
        var d = mk('circle', { cx: s.x, cy: s.y, r: rnd(4, 7), fill: R.coolColor }, L);
        d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + rnd(-160, 60) + 'px,' + rnd(-40, 140) + 'px)', opacity: 0 }], { duration: rnd(500, 900), easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' });
      }
      var t = txt(L, 1300, 210, 'PSSSHHH!', 'my-crash');
      if (!RM) t.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], { duration: 700, fill: 'forwards' });
      later(function () {
        say('<b>💨 PSSSHHH! Burned by steam.</b> The engine is hot, so the coolant is under pressure. Opening the radiator cap lets boiling coolant and steam blast out. <div class="rightans">Never open a hot radiator cap. To check the coolant, just look at the see-through coolant tank.</div>', 'bad');
        act.innerHTML = '<button class="btn primary" id="myagain">Try again</button>';
        var b = document.getElementById('myagain');
        b.onclick = function () { st.fx.innerHTML = ''; act.innerHTML = ''; st.phase = 'inspect'; inspectStep(); };
        step('Read why, then tap Try again.', [b]);
      }, 1200);
    }

    /* ---------- the close-up drawings (panel space: 620 x 320, content 50 to 250) ---------- */
    function drawDoor(g) {
      mk('rect', { x: 30, y: 58, width: 560, height: 236, rx: 10, fill: '#fbfbf6', stroke: '#9aa3ad', 'stroke-width': 3 }, g);
      txt(g, 310, 92, 'TIRE AND LOADING INFORMATION', 'my-tb');
      mk('line', { x1: 50, y1: 106, x2: 570, y2: 106, stroke: '#9aa3ad', 'stroke-width': 2 }, g);
      txt(g, 60, 146, 'Tire size: P215/60R16', 'my-t', 'start');
      txt(g, 60, 190, 'Cold tire pressure:', 'my-tb', 'start');
      txt(g, 60, 246, 'FRONT ' + R.sticker + ' PSI', 'my-big', 'start');
      txt(g, 570, 246, 'REAR ' + R.sticker + ' PSI', 'my-big', 'end');
      txt(g, 310, 280, '(Driver’s door jamb)', 'my-sm');
    }
    function drawPress(p) {
      return function (g) {
        var cx = 118, cy = 148, r = 82;
        mk('circle', { cx: cx, cy: cy, r: r + 9, fill: '#2b3142' }, g);
        mk('circle', { cx: cx, cy: cy, r: r, fill: '#fff' }, g);
        for (var v = 0; v <= 60; v += 5) {
          var a = (-210 + v / 60 * 240) * Math.PI / 180, r1 = v % 10 ? r - 10 : r - 18;
          mk('line', { x1: cx + r1 * Math.cos(a), y1: cy + r1 * Math.sin(a), x2: cx + (r - 3) * Math.cos(a), y2: cy + (r - 3) * Math.sin(a), stroke: '#1d2230', 'stroke-width': v % 10 ? 2 : 3.5 }, g);
          if (v % 20 === 0) txt(g, cx + (r - 34) * Math.cos(a), cy + (r - 34) * Math.sin(a) + 7, String(v), 'my-xs');
        }
        var b = (-210 + Math.min(60, p) / 60 * 240) * Math.PI / 180;
        mk('line', { x1: cx, y1: cy, x2: cx + (r - 14) * Math.cos(b), y2: cy + (r - 14) * Math.sin(b), stroke: '#c0281f', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        mk('circle', { cx: cx, cy: cy, r: 8, fill: '#1d2230' }, g);
        txt(g, cx, cy + 46, 'PSI', 'my-xs');
        txt(g, 240, 92, 'Gauge reading:', 'my-sm', 'start');
        txt(g, 240, 144, p + ' PSI', 'my-big', 'start');
        txt(g, 240, 188, 'Door sticker: ' + R.sticker + ' PSI (cold)', 'my-sm', 'start');
        txt(g, 240, 222, 'Sidewall: MAX PRESS ' + R.max + ' PSI', 'my-sm', 'start');
      };
    }
    function drawTread(n) {
      return function (g) {
        var top = 92, base = 228, dp = n * 10;
        mk('rect', { x: 24, y: top, width: 300, height: base - top, rx: 4, fill: '#2a2c31' }, g);
        [64, 144, 224].forEach(function (gx) { mk('rect', { x: gx, y: top, width: 34, height: dp, fill: '#f7f9fc' }, g); });
        mk('rect', { x: 144, y: top + dp - 20, width: 34, height: 20, fill: '#3e4148' }, g);
        mk('line', { x1: 161, y1: top + dp - 8, x2: 161, y2: 246, stroke: '#c0281f', 'stroke-width': 2.5 }, g);
        txt(g, 161, 252, 'wear bar', 'my-xs').setAttribute('style', 'fill:#c0281f');
        mk('rect', { x: 216, y: 56, width: 50, height: 26, rx: 4, fill: 'url(#mysteel)', stroke: '#1d2230', 'stroke-width': 2 }, g);
        mk('line', { x1: 241, y1: 82, x2: 241, y2: top + dp, stroke: '#1d2230', 'stroke-width': 4 }, g);
        txt(g, 350, 110, 'Tread depth:', 'my-sm', 'start');
        txt(g, 350, 164, n + '/32 inch', 'my-big', 'start');
        txt(g, 350, 204, 'The gauge pin reaches', 'my-sm', 'start');
        txt(g, 350, 228, 'the bottom of a groove.', 'my-sm', 'start');
      };
    }
    function drawPads(g) {
      var n = R.pads, th = n * 8, rx = 250;
      mk('rect', { x: 30, y: 62, width: 300, height: 180, rx: 14, fill: '#1b1d22' }, g);
      mk('rect', { x: rx, y: 66, width: 30, height: 172, fill: 'url(#mysteel)', stroke: '#1d2230', 'stroke-width': 2 }, g);
      mk('rect', { x: rx - th, y: 92, width: th, height: 120, fill: 'url(#mylin)', stroke: '#3b3229', 'stroke-width': 2 }, g);
      mk('rect', { x: rx - th - 16, y: 86, width: 16, height: 132, fill: '#5b636d', stroke: '#2a3038', 'stroke-width': 2 }, g);
      mk('rect', { x: rx - th - 56, y: 112, width: 40, height: 80, rx: 6, fill: '#b7412e' }, g);
      mk('path', { d: 'M ' + (rx - th) + ' 230 v 16 M ' + rx + ' 230 v 16 M ' + (rx - th) + ' 240 H ' + rx, stroke: '#ffcf33', 'stroke-width': 3, fill: 'none' }, g);
      txt(g, 360, 100, 'Pad lining (friction', 'my-sm', 'start');
      txt(g, 360, 124, 'material) left:', 'my-sm', 'start');
      txt(g, 360, 176, 'about ' + PADIN[n], 'my-big', 'start').setAttribute('style', 'font-size:38px');
      txt(g, 360, 214, 'Seen through the', 'my-sm', 'start');
      txt(g, 360, 238, 'front wheel spokes.', 'my-sm', 'start');
      txt(g, 180, 276, 'pad lining', 'my-xs').setAttribute('style', 'fill:#8a6a00');
      txt(g, 265, 276, 'rotor', 'my-xs');
    }
    function drawMeter(g) {
      var v = R.volts;
      mk('rect', { x: 30, y: 58, width: 170, height: 190, rx: 18, fill: '#f5c537', stroke: '#1d2230', 'stroke-width': 3 }, g);
      mk('rect', { x: 46, y: 74, width: 138, height: 56, rx: 4, fill: '#b9d6a8' }, g);
      txt(g, 176, 116, v.run.toFixed(1), 'my-lcd', 'end');
      mk('circle', { cx: 115, cy: 186, r: 36, fill: '#2b3142' }, g);
      mk('line', { x1: 115, y1: 186, x2: 115, y2: 158, stroke: '#fff', 'stroke-width': 5 }, g);
      txt(g, 115, 236, 'V', 'my-tb');
      txt(g, 236, 96, 'Engine OFF (resting):', 'my-sm', 'start');
      txt(g, 236, 146, v.off.toFixed(1) + ' V', 'my-big', 'start');
      txt(g, 236, 186, 'Engine RUNNING:', 'my-sm', 'start');
      txt(g, 236, 236, v.run.toFixed(1) + ' V', 'my-big', 'start');
    }
    function drawDip(g) {
      var full = 440, add = 515, tip = 592, lx = add - R.oilPos * (add - full), col = R.oilDark ? '#2a1a0d' : '#c98a1c';
      mk('circle', { cx: 46, cy: 140, r: 22, fill: 'none', stroke: '#f5c537', 'stroke-width': 10 }, g);
      mk('line', { x1: 68, y1: 140, x2: tip, y2: 140, stroke: '#c9ced9', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
      for (var x = full + 6; x < add; x += 10) mk('line', { x1: x, y1: 134, x2: x + 6, y2: 146, stroke: '#7d8592', 'stroke-width': 2 }, g);
      mk('rect', { x: lx, y: 133, width: tip - lx, height: 14, rx: 6, fill: col, opacity: 0.92 }, g);
      [[full, 'FULL'], [add, 'ADD']].forEach(function (m) { mk('line', { x1: m[0], y1: 120, x2: m[0], y2: 160, stroke: '#1d2230', 'stroke-width': 3 }, g); txt(g, m[0], 112, m[1], 'my-xs'); });
      txt(g, 30, 206, 'Level: ' + oilLvl(), 'my-tb', 'start');
      txt(g, 30, 244, 'Color: ' + (R.oilDark ? 'dark brown' : 'amber (golden)'), 'my-tb', 'start');
    }
    function oilLvl() { return R.oilPos < 0 ? 'below the ADD mark' : R.oilPos > 0.9 ? 'at the FULL mark' : 'between ADD and FULL'; }
    function drawOilStk(g) {
      mk('rect', { x: 30, y: 60, width: 260, height: 190, rx: 12, fill: '#fff', stroke: '#9aa3ad', 'stroke-width': 3 }, g);
      txt(g, 160, 96, 'NEXT OIL CHANGE', 'my-tb');
      txt(g, 160, 156, fmt(R.nextOil), 'my-big');
      txt(g, 160, 192, 'miles', 'my-sm');
      txt(g, 160, 230, '(sticker on the windshield)', 'my-xs');
      mk('rect', { x: 320, y: 84, width: 280, height: 116, rx: 12, fill: '#111522' }, g);
      txt(g, 460, 112, 'ODOMETER', 'my-xs').setAttribute('style', 'fill:#a4aaca');
      txt(g, 460, 168, fmt(R.odo), 'my-lcd').setAttribute('style', 'fill:#7dff9a;font-size:40px');
      txt(g, 460, 236, '(miles, on the dash)', 'my-xs');
    }
    function tank(g, pos, color, mx, mn, cap) {
      mk('rect', { x: 50, y: 70, width: 130, height: 176, rx: 18, fill: 'rgba(235,242,250,.95)', stroke: '#5b636d', 'stroke-width': 3 }, g);
      var ly = pos < 0 ? mn + 24 : mn - pos * (mn - mx);
      mk('rect', { x: 54, y: ly, width: 122, height: 242 - ly, rx: 14, fill: color, opacity: 0.85 }, g);
      [[mx, 'MAX'], [mn, 'MIN']].forEach(function (m) { mk('line', { x1: 50, y1: m[0], x2: 180, y2: m[0], stroke: '#1d2230', 'stroke-width': 3 }, g); txt(g, 188, m[0] + 6, m[1], 'my-xs', 'start'); });
      mk('rect', { x: 88, y: 52, width: 54, height: 22, rx: 6, fill: cap }, g);
    }
    function drawCoolant(g) {
      tank(g, R.coolPos, R.coolColor, 110, 200, '#1d2230');
      txt(g, 260, 100, 'Coolant tank (see-through)', 'my-sm', 'start');
      txt(g, 260, 146, 'Level: ' + (R.coolPos < 0 ? 'below MIN' : 'between MIN and MAX'), 'my-tb', 'start');
      txt(g, 260, 200, '⚠ Engine HOT: look only.', 'my-warn', 'start');
      txt(g, 260, 234, 'The cap stays on.', 'my-sm', 'start');
    }
    function drawBrakeRes(g) {
      tank(g, R.bfPos, '#ecd889', 112, 196, '#f5c537');
      txt(g, 115, 66, 'DOT 3', 'my-xs');
      txt(g, 260, 100, 'Brake fluid reservoir', 'my-sm', 'start');
      txt(g, 260, 146, 'Level: ' + (R.bfPos < 0 ? 'below MIN' : 'between MIN and MAX'), 'my-tb', 'start');
      txt(g, 260, 190, 'Color: light yellow', 'my-tb', 'start');
      txt(g, 260, 230, '(No need to open it.)', 'my-sm', 'start');
    }
    function drawLights(g) {
      var cols = [[300, 'Left'], [420, 'Right'], [540, 'Center']];
      cols.forEach(function (c) { txt(g, c[0], 82, c[1], 'my-sm'); });
      [['Headlights', 120, '#fff3a6', false], ['Turn signals', 178, '#ffb21c', false], ['Brake lights', 236, '#ff3b3b', true]].forEach(function (row) {
        txt(g, 30, row[1] + 8, row[0], 'my-tb', 'start');
        cols.forEach(function (c, i) {
          if (i === 2 && !row[3]) { txt(g, c[0], row[1] + 8, '–', 'my-sm'); return; }
          var out = row[3] && R.lightOut && i < 2 && (R.lightOut === 'left') === (i === 0);
          if (!out) mk('circle', { cx: c[0], cy: row[1], r: 30, fill: row[2], opacity: 0.35 }, g);
          mk('circle', { cx: c[0], cy: row[1], r: 20, fill: out ? '#4a4f5a' : row[2], stroke: '#1d2230', 'stroke-width': 3 }, g);
        });
      });
    }
    function drawWiper(g) {
      mk('line', { x1: 24, y1: 96, x2: 596, y2: 96, stroke: '#2b2f38', 'stroke-width': 10 }, g);
      [70, 190, 310, 430, 550].forEach(function (x) { mk('rect', { x: x - 8, y: 96, width: 16, height: 30, fill: '#2b2f38' }, g); });
      if (R.wiper === 'torn') {
        mk('rect', { x: 40, y: 124, width: 236, height: 18, fill: '#111' }, g);
        mk('rect', { x: 404, y: 124, width: 186, height: 18, fill: '#111' }, g);
        mk('path', { d: 'M 276 124 l 8 6 l -6 6 l 8 6', stroke: '#111', 'stroke-width': 3, fill: 'none' }, g);
        mk('path', { d: 'M 290 132 Q 330 170 350 224', stroke: '#111', 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' }, g);
      } else mk('rect', { x: 40, y: 124, width: 550, height: 18, fill: '#111' }, g);
      txt(g, 30, 246, 'Rubber: ' + (R.wiper === 'torn' ? 'torn and hanging loose' : 'soft and in one piece'), 'my-tb', 'start');
    }
    function dashIcon(g, k, x, y) {
      var red = '#ff4b4b', amb = '#ffb21c', cap = { batt: 'Battery', brake: 'Brake', tpms: 'Tire', cel: 'Check engine' }[k];
      if (k === 'batt') { mk('rect', { x: x - 20, y: y - 12, width: 40, height: 26, rx: 3, fill: 'none', stroke: red, 'stroke-width': 3 }, g); mk('path', { d: 'M ' + (x - 12) + ' ' + (y - 12) + ' v -5 M ' + (x + 12) + ' ' + (y - 12) + ' v -5', stroke: red, 'stroke-width': 4 }, g); txt(g, x - 8, y + 7, '+', 'my-xs').setAttribute('style', 'fill:' + red); txt(g, x + 9, y + 6, '−', 'my-xs').setAttribute('style', 'fill:' + red); }
      else if (k === 'brake' || k === 'tpms') {
        var c = k === 'brake' ? red : amb;
        if (k === 'brake') { mk('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: c, 'stroke-width': 3 }, g); mk('path', { d: 'M ' + (x - 21) + ' ' + (y - 12) + ' q -7 12 0 24 M ' + (x + 21) + ' ' + (y - 12) + ' q 7 12 0 24', stroke: c, 'stroke-width': 3, fill: 'none' }, g); }
        else mk('path', { d: 'M ' + (x - 16) + ' ' + (y + 14) + ' Q ' + (x - 22) + ' ' + (y - 18) + ' ' + x + ' ' + (y - 18) + ' Q ' + (x + 22) + ' ' + (y - 18) + ' ' + (x + 16) + ' ' + (y + 14) + ' Z', fill: 'none', stroke: c, 'stroke-width': 3 }, g);
        txt(g, x, y + 7, '!', 'my-tb').setAttribute('style', 'fill:' + c);
      } else mk('path', { d: 'M ' + (x - 20) + ' ' + (y - 6) + ' h 8 v -6 h 16 v 6 h 6 l 6 -4 v 18 l -6 -4 v 6 h -24 l -6 -6 Z', fill: 'none', stroke: amb, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
      txt(g, x, y + 36, cap, 'my-xs').setAttribute('style', 'fill:#e6e9f2;font-size:13px');
    }
    function drawDash(g) {
      mk('rect', { x: 20, y: 52, width: 580, height: 200, rx: 34, fill: '#0f1320' }, g);
      [120, 500].forEach(function (cx) {
        mk('circle', { cx: cx, cy: 152, r: 78, fill: '#151a2b', stroke: '#3a4256', 'stroke-width': 4 }, g);
        for (var i = 0; i <= 8; i++) { var a = (-225 + i * 33.75) * Math.PI / 180; mk('line', { x1: cx + 62 * Math.cos(a), y1: 152 + 62 * Math.sin(a), x2: cx + 72 * Math.cos(a), y2: 152 + 72 * Math.sin(a), stroke: '#c9d3e0', 'stroke-width': 3 }, g); }
        var n = (cx === 120 ? -215 : -195) * Math.PI / 180;
        mk('line', { x1: cx, y1: 152, x2: cx + 56 * Math.cos(n), y2: 152 + 56 * Math.sin(n), stroke: '#ff6a3c', 'stroke-width': 4 }, g);
      });
      txt(g, 120, 216, 'MPH', 'my-xs').setAttribute('style', 'fill:#8892a8');
      txt(g, 500, 216, 'RPM', 'my-xs').setAttribute('style', 'fill:#8892a8');
      var spots = [[262, 104], [358, 104], [262, 178], [358, 178]];
      if (!R.dash.length) { txt(g, 310, 140, 'No warning', 'my-sm').setAttribute('style', 'fill:#8892a8'); txt(g, 310, 166, 'lights on', 'my-sm').setAttribute('style', 'fill:#8892a8'); }
      R.dash.forEach(function (k, i) { dashIcon(g, k, spots[i][0], spots[i][1]); });
    }

    /* ---------- the 13 checks ---------- */
    function buildChecks() {
      var C = {};
      ['F', 'R'].forEach(function (S) {
        var nm = S === 'F' ? 'Front tire' : 'Rear tire', p = R.press[S], low = has('tireLow') && R.lowSide === S, d = R.sticker - p;
        var match = p === R.sticker ? 'matches the door sticker (' + R.sticker + ' PSI)' : 'is within 1 PSI of the door sticker (' + R.sticker + ' PSI)';
        C['press' + S] = { id: 'press' + S, spot: 'wheel' + S, title: nm + ': air pressure', probs: low ? ['tireLow'] : [], draw: drawPress(p),
          q: nm + ': ' + p + ' PSI. Door sticker: ' + R.sticker + ' PSI. OK or a problem?',
          intro: 'You press the gauge onto the valve stem. The tires are cold, so the reading is true.',
          clue: nm + ': ' + p + ' PSI (door sticker: ' + R.sticker + ' PSI)',
          rOk: ['Right: it’s OK.', p + ' PSI ' + match + '. The ' + R.max + ' PSI on the sidewall is the tire’s maximum, not the target.'],
          rFlag: ['Good catch.', p + ' PSI is ' + d + ' PSI under the door sticker’s ' + R.sticker + ' PSI.'],
          fa: ['It’s fine.', p + ' PSI ' + match + '. The ' + R.max + ' PSI on the sidewall is the tire’s MAXIMUM, not what to fill to.', 'Fill to the door sticker, with the tires cold.'],
          miss: ['That tire is low.', p + ' PSI is ' + d + ' PSI under the door sticker’s ' + R.sticker + ' PSI. A low tire bends too much, heats up, and can blow out.', 'Under the door sticker = a problem. Fill it to ' + R.sticker + ' PSI.'] };
        var n = R.tread[S], bald = n <= 2;
        C['tread' + S] = { id: 'tread' + S, spot: 'wheel' + S, title: nm + ': tread depth', probs: bald ? ['treadBald'] : [], draw: drawTread(n),
          q: nm + ' tread: ' + n + '/32 inch. OK or a problem?',
          intro: 'You push the tread gauge into a groove and read it.',
          clue: nm + ' tread: ' + n + '/32 inch',
          rOk: ['Right: it’s OK.', n + '/32 inch is more than 2/32 inch.' + (n <= 4 ? ' It’s getting low, so plan for new tires soon, but it isn’t bald yet.' : '')],
          rFlag: ['Good catch.', n + '/32 inch: the tire is bald.'],
          fa: ['It’s still OK.', n + '/32 inch is more than 2/32 inch, where the wear bars are.' + (n <= 4 ? ' It’s getting low, though.' : ''), 'Replace a tire at 2/32 inch or less.'],
          miss: ['That tire is bald.', n + '/32 inch is down to the wear bars (2/32 inch). A bald tire can’t push water away, so it slides on wet roads.', 'At 2/32 inch or less, replace the tire. (Penny test: if you see all of Lincoln’s head, replace.)'] };
      });
      var pn = PADIN[R.pads], worn = R.pads < 4;
      C.pads = { id: 'pads', spot: 'wheelF', title: 'Front brake pads', probs: worn ? ['brakes'] : [], draw: drawPads, extra: both(PADBOTH),
        q: 'Front brake pads: about ' + pn + ' of lining. OK or a problem?',
        intro: 'You shine the flashlight through the front wheel spokes at the brake pad.',
        clue: 'Front brake pads: about ' + pn + ' of lining',
        rOk: ['Right: they’re OK.', 'About ' + pn + ' is more than 1/8 inch.'],
        rFlag: ['Good catch.', 'About ' + pn + ' is thinner than 1/8 inch.'],
        fa: ['The pads are OK.', 'About ' + pn + ' is more than the class minimum of 1/8 inch.', 'Replace pads only when the lining is thinner than 1/8 inch.'],
        miss: ['Those pads are worn out.', 'About ' + pn + ' is thinner than 1/8 inch. Soon they grind metal on metal, ruin the rotor, and the car takes longer to stop.', 'Thinner than 1/8 inch: replace the pads.'] };
      var v = R.volts, alt = has('alt'), w = v.off >= 12.6 ? 'full' : 'OK';
      C.battery = { id: 'battery', spot: 'battery', title: 'Battery: multimeter', probs: alt ? ['alt'] : [], draw: drawMeter,
        q: 'Battery: ' + v.off.toFixed(1) + ' V engine off, ' + v.run.toFixed(1) + ' V running. OK or a problem?',
        intro: 'You clip the meter onto the battery: ' + v.off.toFixed(1) + ' V with the engine off. Then a helper starts the engine: ' + v.run.toFixed(1) + ' V.',
        clue: 'Battery: ' + v.off.toFixed(1) + ' V engine off, ' + v.run.toFixed(1) + ' V running',
        rOk: ['Right: it’s OK.', 'Engine off, ' + v.off.toFixed(1) + ' V is ' + w + '. Running, ' + v.run.toFixed(1) + ' V is in the 13.5 to 14.5 V range on most cars, so the alternator is charging.'],
        rFlag: ['Good catch.', 'Running, it should go up to about 13.5 to 14.5 V on most cars. It stayed near 12 V.'],
        fa: ['That’s normal.', 'Running, ' + v.run.toFixed(1) + ' V is inside the normal 13.5 to 14.5 V on most cars. The alternator has to push a little harder than the battery to charge it.', 'About 12.6 V resting and 13.5 to 14.5 V running = the battery and alternator are fine.'],
        miss: ['It isn’t charging.', 'With the engine running, it read only ' + v.run.toFixed(1) + ' V. On most cars it should be about 13.5 to 14.5 V. About 12 V means the battery is doing all the work, and nothing recharges it.', 'Running near 12 V = the alternator is not charging. The car will die.'] };
      var lv = oilLvl(), dark = R.oilDark, low = R.oilPos < 0;
      C.oilLevel = { id: 'oilLevel', spot: 'dip', title: 'Engine oil: dipstick', probs: low ? ['oilLow'] : [], draw: drawDip,
        q: 'Dipstick: oil ' + lv + ', ' + (dark ? 'dark brown' : 'amber') + '. OK or a problem?',
        intro: 'You pull the dipstick, wipe it, push it back in, and pull it out again to read it. The engine has been off a few minutes, on a level floor.',
        clue: 'Dipstick: oil ' + lv + ', ' + (dark ? 'dark brown' : 'amber'),
        rOk: ['Right: it’s OK.', 'The level is ' + lv + '.' + (dark ? ' Dark oil is just used oil. Dark color alone doesn’t mean it’s due; the oil change sticker tells you that.' : '')],
        rFlag: ['Good catch.', 'The oil is below the ADD mark.'],
        fa: dark ? ['Dark isn’t a problem by itself.', 'The level is ' + lv + ', so the amount is fine. Oil turns dark as it cleans the engine, sometimes only a few hundred miles after a change.', 'To know if an oil change is due, check the oil change sticker, not the color.'] : ['The oil is fine.', 'The level is ' + lv + ', and it’s clean.', 'Between ADD and FULL is OK.'],
        miss: ['The oil is low.', 'It’s below the ADD mark, so it’s at least a quart low. Low oil can wreck the engine.', 'Below ADD: add oil a little at a time, then check again. ADD to FULL is about 1 quart.'] };
      var due = R.odo > R.nextOil, gap = Math.abs(R.odo - R.nextOil);
      C.oilDue = { id: 'oilDue', spot: 'oilstk', title: 'Oil change sticker + odometer', probs: due ? ['oilDue'] : [], draw: drawOilStk, extra: both(OILBOTH),
        q: 'Next oil change: ' + fmt(R.nextOil) + ' miles. Odometer: ' + fmt(R.odo) + '. OK or a problem?',
        intro: 'You read the oil change sticker on the windshield, then the odometer on the dash.',
        clue: 'Oil sticker: next change at ' + fmt(R.nextOil) + ' miles; odometer ' + fmt(R.odo),
        rOk: ['Right: it isn’t due yet.', 'The car still has ' + fmt(gap) + ' miles to go before ' + fmt(R.nextOil) + '.'],
        rFlag: ['Good catch.', 'It’s ' + fmt(gap) + ' miles past the sticker. The oil change is overdue.'],
        fa: ['It isn’t due yet.', 'The odometer (' + fmt(R.odo) + ') hasn’t reached the sticker’s ' + fmt(R.nextOil) + ' miles' + (R.oilDark ? ', even if the oil looks dark.' : '.'), 'It’s due when the odometer passes the sticker’s miles.'],
        miss: ['The oil change is overdue.', 'The odometer (' + fmt(R.odo) + ') is ' + fmt(gap) + ' miles past the sticker’s ' + fmt(R.nextOil) + '.', 'Past the sticker = book an oil change.'] };
      var cl = R.coolPos < 0;
      C.coolant = { id: 'coolant', spot: 'coolant', title: 'Coolant tank (engine HOT)', probs: cl ? ['coolantLow'] : [], draw: drawCoolant,
        q: 'Coolant tank: ' + (cl ? 'below MIN' : 'between MIN and MAX') + '. OK or a problem?',
        intro: 'The engine is hot, so you only look at the see-through tank. The cap stays on.',
        clue: 'Coolant tank: ' + (cl ? 'below MIN' : 'between MIN and MAX'),
        rOk: ['Right: it’s OK.', 'Between MIN and MAX is fine. And you only looked: smart, with a hot engine.'],
        rFlag: ['Good catch.', 'The coolant is below MIN.'],
        fa: ['The coolant is fine.', 'The level is between MIN and MAX.', 'Below MIN would be a problem.'],
        miss: ['The coolant is low.', 'It’s below MIN. Low coolant can make the engine overheat.', 'When the engine is cool, top it off with the right coolant (mixed 50/50) and look for a leak.'] };
      var bl = R.bfPos < 0;
      C.brakeFluid = { id: 'brakeFluid', spot: 'bfluid', title: 'Brake fluid', probs: bl ? ['brakes'] : [], draw: drawBrakeRes,
        q: 'Brake fluid: ' + (bl ? 'below MIN' : 'between MIN and MAX') + ', light yellow. OK or a problem?',
        intro: 'You look through the see-through reservoir on the master cylinder, near the firewall on the driver’s side.',
        clue: 'Brake fluid: ' + (bl ? 'below MIN' : 'between MIN and MAX') + ', light yellow',
        rOk: ['Right: it’s OK.', 'The level is fine, and clear to light yellow means fresh.'],
        rFlag: ['Good catch.', 'The brake fluid is below MIN.'],
        fa: ['The brake fluid is fine.', 'It’s between MIN and MAX, and clear to light yellow means fresh.', 'Below MIN, or dark fluid, would be a problem.'],
        miss: ['The brake fluid is low.', 'It’s below MIN. As brake pads wear thin, the fluid level drops. Low fluid can also mean a leak, and it can make the pedal soft.', 'Below MIN: check the pads and look for leaks before the car is driven.'] };
      var lo = R.lightOut;
      C.lights = { id: 'lights', spot: 'lights', title: 'Lights check (a helper works them)', probs: lo ? ['brakeLight'] : [], draw: drawLights,
        q: lo ? 'Lights: the ' + lo + ' brake light stayed dark. OK or a problem?' : 'Lights: every light came on. OK or a problem?',
        intro: 'A helper sits in the car and works each light while you watch: headlights, turn signals, and brake lights.',
        clue: lo ? 'Lights: the ' + lo + ' brake light stayed dark' : 'Lights: all worked',
        rOk: ['Right: they’re OK.', 'Every light came on.'],
        rFlag: ['Good catch.', 'The ' + lo + ' brake light is out.'],
        fa: ['The lights are fine.', 'Every light came on when the helper tested it.', 'A light that stays dark would be a problem.'],
        miss: ['A brake light is out.', 'The ' + lo + ' brake light stayed dark. Drivers behind you get less warning when you stop, and you can get a ticket.', 'Replace the bulb. Bulbs are cheap and easy.'] };
      var torn = R.wiper === 'torn';
      C.wiper = { id: 'wiper', spot: 'wiper', title: 'Wiper blade', probs: torn ? ['wiper'] : [], draw: drawWiper,
        q: 'Wiper: the rubber is ' + (torn ? 'torn and hanging loose' : 'soft and in one piece') + '. OK or a problem?',
        intro: 'You lift the wiper arm and look at the rubber blade.',
        clue: 'Wiper: rubber ' + (torn ? 'torn and hanging loose' : 'soft, in one piece'),
        rOk: ['Right: it’s OK.', 'The rubber is soft and in one piece.'],
        rFlag: ['Good catch.', 'The rubber is torn.'],
        fa: ['The wiper is fine.', 'The rubber is soft and in one piece.', 'Torn, cracked, or stiff rubber would be a problem.'],
        miss: ['The wiper is torn.', 'Torn rubber streaks and smears, so you can’t see well in rain or snow.', 'Replace the wiper blade.'] };
      var DN = { batt: 'battery light (red)', brake: 'brake light (red)', tpms: 'tire pressure light (amber)', cel: 'check engine light (amber, steady)' };
      var DM = { batt: 'Battery light: the battery isn’t charging (often the alternator).', brake: 'Brake light: the parking brake is on, or the brake fluid is low.', tpms: 'Tire pressure light: a tire is low.', cel: 'Check engine light: the computer found an engine or emissions problem. Steady: get it scanned soon. Flashing: stop driving.' };
      var DP = { batt: 'alt', brake: 'brakes', tpms: 'tireLow', cel: 'cel' };
      var on = R.dash.map(function (k) { return DN[k]; }), list = on.length > 1 ? on.slice(0, -1).join(', ') + (on.length > 2 ? ',' : '') + ' and ' + on[on.length - 1] : on[0];
      C.dash = { id: 'dash', spot: 'dash', title: 'Dashboard lights (engine running)', probs: R.dash.map(function (k) { return DP[k]; }), draw: drawDash,
        q: on.length ? 'Dash: the ' + list + (on.length > 1 ? ' stay' : ' stays') + ' on. OK or a problem?' : 'Dash: every warning light went out after start-up. OK or a problem?',
        intro: 'A helper starts the engine. Every warning light flashes on for a second (a bulb check). Then you watch which ones stay on.',
        clue: on.length ? 'Dash: the ' + list + (on.length > 1 ? ' stay' : ' stays') + ' on' : 'Dash: no warning lights',
        rOk: ['Right: it’s OK.', 'All the warning lights went out, so the car’s computer sees no problem.'],
        rFlag: ['Good catch.', R.dash.map(function (k) { return DM[k]; }).join(' ')],
        fa: ['The dash is fine.', 'All the lights come on for a second at start-up as a bulb check. They all went out.', 'A light that STAYS on would be a problem.'],
        miss: ['A warning light stays on.', R.dash.map(function (k) { return DM[k]; }).join(' '), 'A warning light that stays on after start-up = a problem to find.'] };
      return C;
    }

    /* =========================================================== 4. NAME EACH PROBLEM */
    function nameStart() { st.found = R.probs.filter(isFound); st.ni = 0; st.named = {}; if (!st.found.length) return sortStart(); nameOne(); }
    function nameOne() {
      scene(); topView();
      var k = st.found[st.ni], P = PROB[k];
      st.phase = 'name'; st.stage = 'Name it: ' + (st.ni + 1) + ' of ' + st.found.length;
      txt(svg, 40, 60, 'Problem ' + (st.ni + 1) + ' of ' + st.found.length + ' that you found. What is it?', 'my-h', 'start');
      var cs = P.checks(R).filter(function (c) { return CH[c].probs.indexOf(k) >= 0; });
      var s = cs.length > 2 ? 0.78 : 0.95, w = 620 * s, gap = 30, x0 = (1600 - (cs.length * w + (cs.length - 1) * gap)) / 2;
      cs.forEach(function (c, i) { panelCard(svg, x0 + i * (w + gap), 90, s, '🔍 ' + CH[c].title, CH[c].draw, false); });
      var opts = shuffle([[P.name, null]].concat(P.decoys));
      st.nbtns = opts.map(function (o, i) {
        return svgBtn(svg, i % 2 ? 820 : 40, 520 + Math.floor(i / 2) * 170, 740, 140, o[0], function () { chooseName(o, st.nbtns[i]); });
      });
      say('<b>Your clues:</b><ul class="my-wo">' + cs.map(function (c) { return '<li>' + ui.esc(CH[c].clue) + '</li>'; }).join('') + '</ul>', '');
      step('What is this problem? Pick one.', st.nbtns);
    }
    function chooseName(o, b) {
      if (st.phase !== 'name') return;
      st.phase = 'named';
      var k = st.found[st.ni], P = PROB[k];
      st.nbtns.forEach(function (x) { if (x !== b) x.classList.add('off'); });
      b.classList.add('chosen');
      st.named[k] = !o[1];
      if (!o[1]) { sfx.clip(); good('Right: ' + P.name + '.', 'Clues: ' + P.checks(R).filter(function (c) { return CH[c].probs.indexOf(k) >= 0; }).map(function (c) { return CH[c].clue; }).join('; ') + '.'); }
      else bad('name', 'Not ' + o[0].toLowerCase() + '.', o[1], 'It’s: <b>' + P.name + '</b>.');
      var last = st.ni + 1 >= st.found.length;
      act.innerHTML = '<button class="btn primary" id="mynext">' + (last ? '🗂️ Next: sort the problems' : 'Next problem ▶') + '</button>';
      var nb = document.getElementById('mynext'); nb.onclick = function () { if (last) sortStart(); else { st.ni++; nameOne(); } };
      step(last ? 'Read the message, then tap Next: sort the problems.' : 'Read the message, then tap Next problem.', [nb]);
    }

    /* =========================================================== 5. SORT: how soon? */
    function sortStart() { st.si = 0; st.sorted = {}; sortOne(); }
    function sortOne() {
      scene(); topView();
      var k = R.probs[st.si], P = PROB[k];
      st.phase = 'sort'; st.stage = 'Sort: ' + (st.si + 1) + ' of 3';
      txt(svg, 800, 60, 'Problem ' + (st.si + 1) + ' of 3: how soon must it be fixed?', 'my-h');
      st.bins = {};
      ['safety', 'soon', 'routine'].forEach(function (c, i) {
        var x = 40 + i * 520, g = mk('g', { class: 'my-bin', tabindex: 0, role: 'button', 'aria-label': CAT[c].t + ': ' + CAT[c].s }, svg);
        mk('rect', { x: x, y: 470, width: 480, height: 380, rx: 22, fill: '#fff', stroke: CAT[c].col, 'stroke-width': 5, class: 'my-binr' }, g);
        mk('rect', { x: x, y: 470, width: 480, height: 90, rx: 22, fill: CAT[c].col, opacity: 0.9 }, g);
        txt(g, x + 240, 528, CAT[c].t, 'my-h').setAttribute('style', 'fill:#fff');
        fit(txt(g, x + 240, 610, CAT[c].s, 'my-t'), 440);
        st.bins[c] = { g: g, x: x + 240, y: 700 };
        onAct(g, function () { if (st.phase === 'sort') chooseCat(c); });
      });
      var card = { x: 800, y: 260 };
      card.g = mk('g', { class: 'my-drag', tabindex: 0, role: 'button', 'aria-label': P.name }, svg);
      mk('rect', { x: -440, y: -110, width: 880, height: 220, rx: 18, fill: '#fffdf4', stroke: '#c9a400', 'stroke-width': 4 }, card.g);
      fit(txt(card.g, 0, -40, P.name, 'my-h'), 820);
      var cs = P.checks(R).filter(function (c) { return CH[c].probs.indexOf(k) >= 0; });
      fit(txt(card.g, 0, 6, cs.map(function (c) { return CH[c].clue; }).join('; '), 'my-sm'), 820);
      txt(card.g, 0, 44, isFound(k) ? 'You found this one.' : 'You missed this one at first.', isFound(k) ? 'my-ok' : 'my-warn');
      txt(card.g, 0, 86, R.weather === 'rain' ? 'Weather today: rain this afternoon 🌧️' : 'Weather today: sunny ☀️', 'my-sm');
      card.pos = function () { return [card.x, card.y]; };
      card.place = function (x, y) { card.x = x; card.y = y; card.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); };
      card.place(800, 260); st.card = card;
      draggable(card.g, { pos: card.pos, place: card.place, can: function () { return st.phase === 'sort'; },
        move: function () { var n = nearBin(card.x, card.y); Object.keys(st.bins).forEach(function (c) { st.bins[c].g.querySelector('.my-binr').setAttribute('stroke-width', c === n ? 10 : 5); }); },
        drop: function (x, y) { var n = nearBin(x, y); if (!n) return false; chooseCat(n); return true; },
        tap: function () { say('Now tap the bin where it goes.', ''); step('How soon must it be fixed? Tap a bin.', Object.keys(st.bins).map(function (c) { return st.bins[c].g; })); },
        home: function () { glide(card, [800, 260], 300); } });
      step('How soon must it be fixed? Drag it into a bin, or tap a bin.', [card.g].concat(Object.keys(st.bins).map(function (c) { return st.bins[c].g; })));
      if (st.si === 0) say('Sort all 3 problems, the ones you found and the ones you missed. <b>SAFETY</b>: not safe to drive until it’s fixed. <b>FIX SOON</b>: OK to drive for now. <b>ROUTINE</b>: regular maintenance.', '');
    }
    function nearBin(x, y) { if (y < 420) return null; var best = null, bd = 1e9; Object.keys(st.bins).forEach(function (c) { var d = Math.abs(st.bins[c].x - x); if (d < bd) { bd = d; best = c; } }); return bd < 300 ? best : null; }
    function chooseCat(c) {
      if (st.phase !== 'sort') return;
      st.phase = 'sorted';
      var k = R.probs[st.si], right = catOf(k);
      Object.keys(st.bins).forEach(function (b) { st.bins[b].g.querySelector('.my-binr').setAttribute('stroke-width', b === c ? 10 : 5); });
      st.card.s = 0.5; glide(st.card, [st.bins[c].x, 740], 300, function () { st.card.g.setAttribute('transform', 'translate(' + st.bins[c].x + ',740) scale(.5)'); });
      st.sorted[k] = c;
      if (c === right) { sfx.clip(); good(CAT[right].t + '.', sortWhy(k)); }
      else bad('sort', 'Not ' + CAT[c].t + '.', sortWhy(k), 'It goes in <b>' + CAT[right].t + ': ' + CAT[right].s + '</b>.');
      var last = st.si >= 2;
      act.innerHTML = '<button class="btn primary" id="mynext">' + (last ? '🚗 Next: the big decision' : 'Next problem ▶') + '</button>';
      var nb = document.getElementById('mynext'); nb.onclick = function () { if (last) finalScene(); else { st.si++; sortOne(); } };
      step(last ? 'Read the message, then tap Next: the big decision.' : 'Read the message, then tap Next problem.', [nb]);
    }

    /* =========================================================== 6. SAFE TO DRIVE? */
    function unsafe() { return R.probs.filter(function (k) { return catOf(k) === 'safety'; }); }
    function finalScene() {
      scene(); topView(); st.phase = 'final'; st.stage = 'Decide';
      st.carG = drawCar(svg, false);
      st.fx = mk('g', {}, svg);
      txt(svg, 800, 70, 'The customer asks: “Can I drive it home today?”', 'my-h');
      st.fbtns = [svgBtn(svg, 250, 120, 500, 120, '🏠 Yes, drive it home', function () { finalPick(true); }), svgBtn(svg, 850, 120, 500, 120, '🛑 No, not yet', function () { finalPick(false); })];
      say('<b>The 3 problems:</b><ul class="my-wo">' + R.probs.map(function (k) { return '<li>' + PROB[k].name + ': ' + CAT[catOf(k)].t + '</li>'; }).join('') + '</ul>', '');
      step('Is it safe to drive home today, as it is right now?', st.fbtns);
    }
    function finalPick(yes) {
      if (st.phase !== 'final') return;
      st.phase = 'finalDone'; st.saidYes = yes;
      var u = unsafe(), b = yes ? st.fbtns[0] : st.fbtns[1];
      st.fbtns.forEach(function (x) { if (x !== b) x.classList.add('off'); }); b.classList.add('chosen');
      var names = u.map(function (k) { return PROB[k].name.toLowerCase(); }).join(' and ');
      if (yes && u.length) {
        st.mistakes++; st.m.final = 1; step('Watch what happens on the road.', []);
        var crash = PROB[u[0]].crash, g = st.carG;
        if (!RM) g.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(900px,0)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' });
        later(function () {
          if (!RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
          F.noise(0.9, 0.7, 1400); F.tone(70, 0.8, 0.4, 'sine');
          if (!RM) { F.sparks(st.fx, 1450, 760, 18); F.sparks(st.fx, 1380, 700, 12); }
          var t = txt(st.fx, 800, 600, crash, 'my-crash'); fit(t, 1500);
        }, RM ? 100 : 1250);
        later(function () {
          say('<b>✗ Not safe!</b> This car has a safety problem: ' + names + '. ' + sortWhy(u[0]) + ' <div class="rightans">Any SAFETY problem = not safe to drive until it’s fixed. Some fixes take only minutes, like air in a tire or a quart of oil.</div>', 'bad');
          endBtn();
        }, RM ? 400 : 2000);
        return;
      }
      if (!yes && !u.length) {
        bad('final', 'It can go home.', 'None of these problems has to be fixed before driving.', 'Safe to drive: yes. Book the FIX SOON items this week, and do ROUTINE items on time.');
      } else if (yes) { sfx.vroom(); good('Yes, it’s safe to drive.', 'No safety problems. Book the FIX SOON items this week, and the ROUTINE ones on time.'); }
      else { sfx.clip(); good('Right: not yet.', 'It has a safety problem: ' + names + '. Fix that first. Then it can go home.'); }
      endBtn();
    }
    function endBtn() {
      act.innerHTML = '<button class="btn primary" id="myend">🏁 See my results</button>';
      var nb = document.getElementById('myend'); nb.onclick = endScene;
      step('Read the message, then tap See my results.', [nb]);
    }

    /* =========================================================== 7. END */
    function endScene() {
      scene(); topView(); st.phase = 'done'; st.stage = 'Done';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:mystery', pct); if (!st.mistakes) ui.confetti();
      txt(svg, 800, 60, 'Case closed! Here’s what was wrong.', 'my-h');
      R.probs.forEach(function (k, i) {
        var x = 40 + i * 520, y = 100, P = PROB[k], f = isFound(k), c = catOf(k), sortedOk = st.sorted[k] === c;
        mk('rect', { x: x, y: y, width: 480, height: 470, rx: 18, fill: '#fff', stroke: f && sortedOk && st.named[k] !== false ? '#2fae6e' : '#d9534f', 'stroke-width': 5 }, svg);
        var t = txt(svg, x + 24, y + 50, (i + 1) + '. ' + P.name, 'my-tb', 'start'); fit(t, 432);
        var cs = P.checks(R).filter(function (q) { return CH[q].probs.indexOf(k) >= 0; });
        cs.slice(0, 2).forEach(function (q, j) { fit(txt(svg, x + 24, y + 96 + j * 32, CH[q].clue, 'my-sm', 'start'), 432); });
        txt(svg, x + 24, y + 200, f ? '✓ You found it' : '✗ You missed it at first', f ? 'my-ok' : 'my-warn', 'start');
        if (f) txt(svg, x + 24, y + 244, st.named[k] ? '✓ Named it right' : '✗ Named it wrong', st.named[k] ? 'my-ok' : 'my-warn', 'start');
        txt(svg, x + 24, y + 300, 'How soon:', 'my-sm', 'start');
        mk('rect', { x: x + 24, y: y + 316, width: 432, height: 56, rx: 12, fill: CAT[c].col }, svg);
        fit(txt(svg, x + 240, y + 354, CAT[c].t + ': ' + CAT[c].s, 'my-tb'), 410).setAttribute('style', 'fill:#fff');
        txt(svg, x + 24, y + 420, sortedOk ? '✓ You sorted it right' : '✗ You said ' + CAT[st.sorted[k]].t, sortedOk ? 'my-ok' : 'my-warn', 'start');
      });
      var u = unsafe().length > 0, fa = (st.falseAlarms || []).length;
      var lines = [
        'Gear: ' + (st.m.gear ? st.m.gear + ' mistake' + (st.m.gear > 1 ? 's' : '') : 'no mistakes'),
        'False alarms (OK spots you flagged): ' + fa,
        'Safe to drive home? ' + (u ? 'No' : 'Yes') + '. You said ' + (st.saidYes ? 'yes' : 'no') + '.'
      ];
      if (st.m.cap) lines.splice(2, 0, 'Times you opened the hot radiator cap: ' + st.m.cap);
      lines.forEach(function (l, i) { txt(svg, 60, 640 + i * 44, l, 'my-t', 'start'); });
      txt(svg, 1540, 900, 'Score: ' + pct + '%', 'my-big', 'end');
      txt(svg, 1540, 950, 'Mistakes: ' + st.mistakes, 'my-t', 'end');
      var found = R.probs.filter(isFound).length;
      var recap = 'Gear up: safety glasses always, nitrile gloves for fluids, jewelry off. Read the work order, then check everything. ' +
        'Tire pressure: compare with the door sticker, not the sidewall max. Tread: 2/32 inch is bald. Pads: at least 1/8 inch. ' +
        'Dipstick: between ADD and FULL; dark oil is just used oil, so the sticker tells you when it’s due. Coolant: look at the tank only when it’s hot, and never open a hot radiator cap. ' +
        'Brake fluid: between MIN and MAX. Battery: about 12.6 V resting and 13.5 to 14.5 V running on most cars. Then the lights, the wipers, and the dash. ' +
        'Any SAFETY problem means the car isn’t safe to drive until it’s fixed.';
      say('<b>' + (st.mistakes ? '🔎' : '🎉') + ' Case closed.</b> You found ' + found + ' of 3 problems yourself. Mistakes: ' + st.mistakes + '. Score: ' + pct + '%. <div class="rightans"><b>Remember:</b> ' + recap + '</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="myredo">Do it again (a new mystery car)</button>';
      var b = document.getElementById('myredo'); b.onclick = start;
      stats.innerHTML = '<span>Done</span><span>Mistakes: ' + st.mistakes + '</span>';
      step('Read your results, or tap Do it again.', [b]);
    }

    function start() {
      R = makeRun(); CH = null;
      st = { mistakes: 0, m: {}, stage: '', res: {}, sorted: {}, named: {} };
      gearScene();
    }
    start();
  };
})();
