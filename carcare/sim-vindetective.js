/* asl.cool/carcare: VIN detective (2026-12-09).
   Story cases: "Is this the car in the online listing?" Tap the car where the VIN is (dash at the bottom of the windshield,
   driver's door jamb sticker, the title paperwork), compare the VINs, decode the year (10), the maker (WMI 1-3), look for
   I/O/Q, run the check digit (9), then buy or walk away. 4 cases a round: one clean, three with red flags.
   The VIN rules, WMI list, year codes and check-digit math are copied from app.js (vinPage) so both match. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'vindetective', unit: 'vin', icon: '🔎', title: 'VIN detective', sub: 'Is this really the car in the online listing? Find and check the VINs.' });

  /* ---- same data and math as app.js (VIN decoder) ---- */
  var YEARS = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  var WMI = [['1FA', 'the United States', 'Ford'], ['1G1', 'the United States', 'Chevrolet'], ['1HG', 'the United States', 'Honda'], ['4T1', 'the United States', 'Toyota'], ['5YJ', 'the United States', 'Tesla'], ['1C4', 'the United States', 'Jeep/Chrysler'],
    ['2T1', 'Canada', 'Toyota'], ['2HG', 'Canada', 'Honda'], ['3VW', 'Mexico', 'Volkswagen'], ['3FA', 'Mexico', 'Ford'], ['JTD', 'Japan', 'Toyota'], ['JHM', 'Japan', 'Honda'], ['JN1', 'Japan', 'Nissan'],
    ['KMH', 'South Korea', 'Hyundai'], ['KNA', 'South Korea', 'Kia'], ['WBA', 'Germany', 'BMW'], ['WVW', 'Germany', 'Volkswagen'], ['SAJ', 'the United Kingdom', 'Jaguar']];
  function yearCode(y) { return YEARS[(y - 1980) % 30]; }
  function checkDigit(v) {
    var tr = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
    var w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2], s = 0;
    for (var i = 0; i < 17; i++) { var c = v[i]; if (/[IOQ]/.test(c)) return null; s += (/\d/.test(c) ? +c : tr[c]) * w[i]; }
    var r = s % 11; return r === 10 ? 'X' : String(r);
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function makeVin(m, y) {
    var s = m[0];
    for (var i = 0; i < 5; i++) s += pick('ABCDEFGHJKLMNPRSTUVWXYZ123456789');
    s += '0' + yearCode(y) + pick('ABCDEFGHJKLMNPRSTUVWXYZ0123456789');
    s += pick('1234567') + pick('01') + rint(0, 9) + rint(0, 9) + rint(0, 9) + rint(0, 9); /* 13th is 0 or 1 (used by the fake-plate case) */
    return s.slice(0, 8) + checkDigit(s) + s.slice(9);
  }
  function fixCheck(s) { return s.slice(0, 8) + checkDigit(s) + s.slice(9); }
  var POSNAME = function (i) {
    return i === 0 ? 'character 1: the country' : i < 3 ? 'character ' + (i + 1) + ': part of the manufacturer code (WMI)' : i < 7 ? 'character ' + (i + 1) + ': the maker’s model codes' :
      i === 7 ? 'character 8: usually the engine' : i === 8 ? 'character 9: the check digit' : i === 9 ? 'character 10: the model year' : i === 10 ? 'character 11: the plant' : 'character ' + (i + 1) + ': the serial number';
  };

  function css() {
    if (document.getElementById('vindetective-css')) return;
    var s = document.createElement('style'); s.id = 'vindetective-css';
    s.textContent =
      '.vindetective-hot{fill:rgba(255,225,77,.001);stroke:transparent;stroke-width:5;cursor:pointer}.vindetective-hot:hover,.vindetective-hot:focus{fill:rgba(255,225,77,.18);stroke:#ffcf33;stroke-dasharray:12 8;outline:none}' +
      '.vindetective-hot.cc-next{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-dasharray:12 8}' +
      '.vindetective-hot.found{fill:rgba(62,207,142,.25);stroke:#3ecf8e;stroke-dasharray:none}' +
      '.vindetective-lbl{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.vindetective-mono{font:800 46px ui-monospace,Menlo,monospace;letter-spacing:4px}.vindetective-t{font:700 26px system-ui,sans-serif}' +
      '.vindetective-stamp{font:900 120px system-ui,sans-serif;fill:none;stroke:#e0182d;stroke-width:8px}' +
      '.vindetective-list{background:#f7f7fb;color:#1c2030;border-radius:14px;padding:12px 14px;display:flex;gap:14px;align-items:center;margin-bottom:10px;flex-wrap:wrap}' +
      '.vindetective-list .ph{width:120px;height:72px;border-radius:10px;background:linear-gradient(160deg,#9cc8ee,#e3f0fa);display:grid;place-items:center;font-size:44px}' +
      '.vindetective-list b.pr{font-size:22px;color:#0a7a45}.vindetective-list .vv{font-family:ui-monospace,Menlo,monospace;font-weight:800;letter-spacing:1px}' +
      '.vindetective-list .say{color:#0b3a66;border-color:#2f7fe0}' +
      '.vindetective-rows{display:flex;flex-direction:column;gap:8px;margin:8px 0}.vindetective-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.vindetective-row>span{width:120px;font-weight:800;font-size:15px}.vindetective-row .vinrow{justify-content:flex-start}' +
      '.vindetective-rows .vb.small{cursor:pointer}.vindetective-rows .vb.bad{outline:3px solid #ff4b4b;outline-offset:1px}' +
      '.vindetective-big .vb{cursor:pointer}.vindetective-big .vb.no{opacity:.35}' +
      '.vindetective-ch{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.vindetective-ch button{padding:10px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card2);font-weight:700}.vindetective-ch button:hover{border-color:var(--purple)}' +
      '.vindetective-pol{animation:vindetectivepol .5s steps(1) infinite}@keyframes vindetectivepol{50%{fill:#2a6bff}}' +
      '.vindetective-flag{margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(255,75,75,.12);border:1px solid #ff6b6b}' +
      '@media (prefers-reduced-motion:reduce){.vindetective-pol{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.vindetective = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var BODY = ['sedan', 'SUV', 'hatchback', 'pickup', 'minivan'];
    var SPOTS = {
      dash: { x: 370, y: 470, r: 62, name: 'the dashboard, at the bottom of the windshield (driver’s side)' },
      door: { x: 790, y: 560, r: 62, name: 'the driver’s door jamb sticker' },
      title: { x: 1445, y: 790, r: 100, name: 'the title paperwork' }
    };
    var DECOYS = {
      tire: { x: 300, y: 640, r: 60, why: 'That’s the tire sidewall. It has the tire size code, not the VIN.' },
      plate: { x: 1294, y: 580, r: 45, why: 'The license plate can be changed or moved to another car. The VIN is the car’s permanent ID.' },
      gas: { x: 1130, y: 512, r: 40, why: 'That’s the gas door. No VIN there.' },
      glove: { x: 1010, y: 440, r: 50, why: 'That’s the back window. The VIN plate is at the FRONT, at the bottom of the windshield on the driver’s side.' }
    };

    box.innerHTML = '<div class="simbar"><div class="simstep" id="vdstep"></div><div class="simstats" id="vdstats"></div></div>' +
      '<div id="vdlist"></div>' +
      '<div class="simwrap" id="vdwrap"><svg class="sim" id="vdsvg" viewBox="0 0 1600 1000" aria-label="A used car for sale, seen from the driver’s side with the door open, and its title paperwork"></svg></div>' +
      '<div id="vdwork"></div><div id="vdfb" class="simfb"></div><div class="actions" id="vdact"></div>';
    var svg = document.getElementById('vdsvg'), stepEl = document.getElementById('vdstep'), stats = document.getElementById('vdstats');
    var listEl = document.getElementById('vdlist'), work = document.getElementById('vdwork'), fb = document.getElementById('vdfb'), act = document.getElementById('vdact');
    var st;

    function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h).replace(/<div/g, ' <div').replace(/<br>/g, '. '); return (d.textContent || '').replace(/🚩/g, 'Red flag:').replace(/\s+/g, ' ').trim(); }
    function say(html, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(txt(html), 'Read'); }
    function step(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function go(m, els) { step(m); nextOn(els); }
    function $(id) { return document.getElementById(id); }
    function vinRow() { return work.querySelector('.vindetective-big .vinrow'); }
    function qBtns() { return [].slice.call(work.querySelectorAll('#vdq .vindetective-ch button')); }
    function findStep() {
      var n = Object.keys(st.found).length;
      go(n ? 'Found ' + n + ' of 3. Tap another spot where a VIN could be.' : 'Find the VIN in 3 places: tap a glowing spot.',
        Object.keys(st.hot).filter(function (k) { return !st.found[k]; }).map(function (k) { return st.hot[k]; }));
    }
    function goBtn(m) { go(m, [$('vdgo')]); }
    function showStats() { stats.innerHTML = '<span>Case ' + Math.min(st.c + 1, st.cases.length) + ' of ' + st.cases.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function wrong(html) { st.mistakes++; st.caseMiss++; showStats(); sfx.click(); say(html, 'bad'); }
    function spell(v) { return v.split('').join(' '); }

    /* ---------- make a case ---------- */
    function makeCase(type) {
      var m = pick(WMI), y = rint(2010, 2023), real = makeVin(m, y);
      var c = { type: type, maker: m, year: y, body: pick(BODY), price: rint(16, 48) * 500, miles: rint(28, 140) * 1000,
        dash: real, door: real, title: real, listing: real, listYear: y, titleYear: y };
      if (type === 'door') { var d = real.slice(0, 11); for (var i = 0; i < 6; i++) d += i === 1 ? pick('01') : rint(0, 9); if (d.slice(11) === real.slice(11)) d = d.slice(0, 16) + ((+d[16] + 1) % 10); c.door = fixCheck(d); }
      if (type === 'title') { var t = makeVin(m, y); while (t === real) t = makeVin(m, y); c.title = t; }
      if (type === 'year') { c.listYear = Math.min(2026, y + rint(2, 4)); }
      if (type === 'letter') { var bad = real[12] === '1' ? 'I' : 'O'; c.dash = real.slice(0, 12) + bad + real.slice(13); c.badAt = 12; }
      if (type === 'check') { var cd = real[8], nd; do { nd = String(rint(0, 9)); } while (nd === cd); real = real.slice(0, 8) + nd + real.slice(9); c.dash = c.door = c.title = c.listing = real; }
      c.blurb = pick(['Runs great, clean title!', 'One owner, never wrecked!', 'Must sell this week. Cash only.', 'Great first car! No problems.', 'Priced to sell fast!']);
      return c;
    }
    function cs() { return st.cases[st.c]; }

    /* ---------- the scene ---------- */
    function drawScene() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<linearGradient id="vdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc8ee"/><stop offset="1" stop-color="#e6f1f8"/></linearGradient>' +
        '<linearGradient id="vdbody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d1495b"/><stop offset="1" stop-color="#8f2233"/></linearGradient>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#vdsky)' }, svg);
      mk('rect', { x: 0, y: 720, width: 1600, height: 280, fill: '#9aa0aa' }, svg);
      for (var i = 0; i < 8; i++) mk('rect', { x: i * 220 - 40, y: 820, width: 150, height: 10, fill: '#f2f2f2', opacity: 0.6 }, svg);
      var g = mk('g', { transform: 'translate(-80,-40)' }, svg);
      /* body, facing left: the driver’s side faces us */
      mk('path', { d: 'M200 680 Q200 588 262 574 L430 545 L590 425 Q615 406 670 404 L1010 404 Q1070 408 1110 448 L1190 530 L1320 546 Q1362 556 1362 616 L1362 700 Q1360 720 1330 720 L230 720 Q200 720 200 700 Z', fill: 'url(#vdbody)', stroke: '#5c1420', 'stroke-width': 4 }, g);
      mk('path', { d: 'M436 543 L592 428', stroke: '#bfe0f5', 'stroke-width': 16, 'stroke-linecap': 'round' }, g); /* windshield edge */
      mk('path', { d: 'M870 418 L1000 418 Q1058 422 1092 458 L1152 530 L870 530 Z', fill: '#bfe0f5', stroke: '#5c1420', 'stroke-width': 3 }, g);
      /* door opening (front door open) */
      mk('path', { d: 'M600 432 Q620 418 660 418 L850 418 L850 710 L600 710 Z', fill: '#2b2d35' }, g);
      mk('path', { d: 'M640 560 Q660 470 760 480 L780 600 L820 610 L820 690 L660 690 Z', fill: '#474a55' }, g); /* seat */
      mk('circle', { cx: 650, cy: 520, r: 48, fill: 'none', stroke: '#1a1b20', 'stroke-width': 14 }, g); /* steering wheel */
      mk('rect', { x: 850, y: 418, width: 34, height: 292, fill: '#a8323f', stroke: '#5c1420', 'stroke-width': 3 }, g); /* B-pillar */
      mk('rect', { x: 854, y: 560, width: 26, height: 80, rx: 3, fill: '#f4f4f4', stroke: '#888', 'stroke-width': 2 }, g); /* sticker */
      for (var b = 0; b < 6; b++) mk('rect', { x: 857 + b * 4, y: 622, width: 2, height: 12, fill: '#333' }, g);
      /* the open door, swung toward us */
      mk('path', { d: 'M600 548 L500 574 L500 724 L600 712 Z', fill: '#b83a4b', stroke: '#5c1420', 'stroke-width': 4 }, g);
      mk('path', { d: 'M512 600 L590 586', stroke: '#5c1420', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
      /* dash VIN plate seen through the glass */
      mk('rect', { x: 440, y: 520, width: 60, height: 12, rx: 3, fill: '#d8dbe2', stroke: '#555', 'stroke-width': 2, transform: 'rotate(-12 470 526)' }, g);
      /* wheels */
      [[380, 720], [1180, 720]].forEach(function (w) {
        mk('circle', { cx: w[0], cy: w[1] - 8, r: 96, fill: '#3a1016' }, g);
        mk('circle', { cx: w[0], cy: w[1], r: 84, fill: '#1c1c20' }, g);
        mk('circle', { cx: w[0], cy: w[1], r: 50, fill: '#c9ccd4' }, g);
        for (var k = 0; k < 5; k++) { var a = k * 72 * Math.PI / 180; mk('line', { x1: w[0], y1: w[1], x2: w[0] + Math.cos(a) * 44, y2: w[1] + Math.sin(a) * 44, stroke: '#7c808b', 'stroke-width': 10 }, g); }
      });
      mk('rect', { x: 196, y: 610, width: 30, height: 22, rx: 6, fill: '#fff6c2' }, g); /* headlight */
      mk('rect', { x: 1340, y: 580, width: 22, height: 30, rx: 5, fill: '#ff4b4b' }, g); /* tail light */
      mk('rect', { x: 1362, y: 600, width: 14, height: 60, fill: '#f0f0f0', stroke: '#333', 'stroke-width': 2 }, g); /* plate */
      mk('rect', { x: 1196, y: 540, width: 34, height: 30, rx: 6, fill: 'none', stroke: '#5c1420', 'stroke-width': 3 }, g); /* gas door */
      mk('rect', { x: 680, y: 440, width: 10, height: 10, fill: 'none' }, g);
      /* title on a clipboard */
      var tg = mk('g', {}, svg);
      mk('rect', { x: 1350, y: 640, width: 200, height: 280, rx: 14, fill: '#8a5a2b', transform: 'rotate(6 1450 780)' }, tg);
      mk('rect', { x: 1368, y: 668, width: 164, height: 236, fill: '#fbf8ef', transform: 'rotate(6 1450 780)' }, tg);
      mk('rect', { x: 1420, y: 630, width: 60, height: 26, rx: 6, fill: '#9aa0aa', transform: 'rotate(6 1450 780)' }, tg);
      var tt = mk('text', { x: 1450, y: 712, 'text-anchor': 'middle', style: 'font:900 22px system-ui;fill:#2a4a7a', transform: 'rotate(6 1450 780)' }, tg); tt.textContent = 'TITLE';
      for (var L = 0; L < 7; L++) mk('rect', { x: 1384, y: 730 + L * 22, width: 132 - (L % 3) * 20, height: 6, fill: '#c8c3b4', transform: 'rotate(6 1450 780)' }, tg);
      var lb = mk('text', { x: 1450, y: 960, 'text-anchor': 'middle', class: 'vindetective-lbl' }, svg); lb.textContent = 'Paperwork';
      var lc = mk('text', { x: 640, y: 940, 'text-anchor': 'middle', class: 'vindetective-lbl' }, svg); lc.textContent = 'The car (driver’s side, door open)';
      /* hotspots (root coordinates) */
      st.hot = {};
      Object.keys(SPOTS).concat(Object.keys(DECOYS)).forEach(function (k) {
        var p = SPOTS[k] || DECOYS[k];
        var c = mk('circle', { cx: p.x, cy: p.y, r: p.r, class: 'vindetective-hot', tabindex: 0, role: 'button', 'aria-label': SPOTS[k] ? 'Look here' : 'Look here' }, svg);
        c.addEventListener('click', function () { tapSpot(k); });
        c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapSpot(k); } });
        st.hot[k] = c;
      });
      st.zoom = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
    }

    /* ---------- case flow ---------- */
    function listingCard(c) {
      var t = c.listYear + ' ' + c.maker[2] + ' ' + c.body;
      var sayT = 'Online listing. ' + t + '. $' + c.price.toLocaleString('en-US') + '. ' + c.miles.toLocaleString('en-US') + ' miles. "' + c.blurb + '" VIN: ' + spell(c.listing) + '.';
      listEl.innerHTML = '<div class="vindetective-list"><div class="ph">🚗</div><div style="flex:1;min-width:220px"><div style="font-size:13px;color:#555">🛒 ONLINE LISTING · Case ' + (st.c + 1) + '</div><b style="font-size:20px">' + ui.esc(t) + '</b> · <b class="pr">$' + c.price.toLocaleString('en-US') + '</b><br>' +
        c.miles.toLocaleString('en-US') + ' miles · “' + ui.esc(c.blurb) + '”<br>VIN in the ad: <span class="vv">' + c.listing + '</span></div>' + ui.sayBtn(sayT, 'Read the ad') + '</div>';
    }
    function startCase() {
      var c = cs(); st.found = {}; st.caseMiss = 0; st.flags = []; st.phase = 'find';
      fb.innerHTML = ''; act.innerHTML = ''; work.innerHTML = '';
      listingCard(c); drawScene(); document.getElementById('vdwrap').style.display = '';
      say('<b>You went to see this car.</b> Find the VIN in 3 places: tap the car and the paperwork where a VIN is.', '');
      findStep();
    }
    function tapSpot(k) {
      if (st.phase !== 'find' || st.zoomOpen) return;
      F.audio();
      if (DECOYS[k]) return wrong('<b>✗ Not there.</b> ' + DECOYS[k].why + '<div class="rightans">Look for the VIN on the dash at the bottom of the windshield (driver’s side), on the driver’s door jamb sticker, and on the title.</div>');
      if (st.found[k]) return zoom(k);
      st.found[k] = 1; st.hot[k].classList.add('found'); sfx.clip();
      zoom(k);
    }
    function zoom(k) {
      var c = cs(), v = c[k];
      st.zoomOpen = true; st.zoom.innerHTML = '';
      var z = st.zoom;
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#000', opacity: 0.55 }, z);
      if (k === 'dash') {
        mk('rect', { x: 160, y: 250, width: 1280, height: 460, rx: 26, fill: '#26303d' }, z);
        mk('path', { d: 'M160 276 Q160 250 186 250 L1414 250 Q1440 250 1440 276 L1440 450 L160 560 Z', fill: '#8fb7d8', opacity: 0.55 }, z);
        mk('rect', { x: 330, y: 470, width: 940, height: 120, rx: 10, fill: '#d9dce3', stroke: '#6b7080', 'stroke-width': 4 }, z);
        var t1 = mk('text', { x: 800, y: 548, 'text-anchor': 'middle', class: 'vindetective-mono', fill: '#1c2030' }, z); t1.textContent = v;
        var c1 = mk('text', { x: 800, y: 300, 'text-anchor': 'middle', class: 'vindetective-t', fill: '#fff' }, z); c1.textContent = 'Looking through the windshield at the dash plate';
      } else if (k === 'door') {
        mk('rect', { x: 250, y: 200, width: 1100, height: 560, rx: 18, fill: '#f6f6f2', stroke: '#9a9a9a', 'stroke-width': 4 }, z);
        var lines = ['MFD. BY ' + c.maker[2].toUpperCase(), 'DATE: ' + rint(1, 12) + '/' + (c.year - 1), 'GVWR: ' + rint(42, 61) + '00 LB', 'TIRE: P' + pick([205, 215, 225, 235]) + '/' + pick([55, 60, 65]) + 'R' + pick([16, 17, 18]) + '   COLD PRESSURE: ' + pick([32, 33, 35]) + ' PSI'];
        lines.forEach(function (l, i) { var t = mk('text', { x: 300, y: 270 + i * 44, class: 'vindetective-t', fill: '#333' }, z); t.textContent = l; });
        var tv = mk('text', { x: 300, y: 520, class: 'vindetective-t', fill: '#333' }, z); tv.textContent = 'VIN:';
        var t2 = mk('text', { x: 380, y: 524, class: 'vindetective-mono', fill: '#111' }, z); t2.textContent = v;
        for (var b = 0; b < 70; b++) mk('rect', { x: 300 + b * 14, y: 580, width: (b % 3) + 2, height: 120, fill: '#222' }, z);
        var c2 = mk('text', { x: 800, y: 735, 'text-anchor': 'middle', class: 'vindetective-t', fill: '#555' }, z); c2.textContent = 'Driver’s door jamb sticker';
      } else {
        mk('rect', { x: 260, y: 150, width: 1080, height: 680, rx: 10, fill: '#fbf8ef', stroke: '#2a4a7a', 'stroke-width': 10 }, z);
        var h = mk('text', { x: 800, y: 240, 'text-anchor': 'middle', style: 'font:900 54px Georgia,serif;fill:#2a4a7a' }, z); h.textContent = 'CERTIFICATE OF TITLE';
        [['YEAR', c.titleYear], ['MAKE', c.maker[2].toUpperCase()], ['BODY', c.body.toUpperCase()], ['TITLE TYPE', 'CLEAN'], ['OWNER', 'THE SELLER']].forEach(function (r, i) {
          var a = mk('text', { x: 330, y: 330 + i * 54, class: 'vindetective-t', fill: '#555' }, z); a.textContent = r[0];
          var bb = mk('text', { x: 560, y: 330 + i * 54, class: 'vindetective-t', fill: '#111', style: 'font-weight:800' }, z); bb.textContent = r[1];
        });
        var tv2 = mk('text', { x: 330, y: 660, class: 'vindetective-t', fill: '#555' }, z); tv2.textContent = 'VIN';
        var t3 = mk('text', { x: 420, y: 664, class: 'vindetective-mono', fill: '#111' }, z); t3.textContent = v;
      }
      var btn = mk('g', { style: 'cursor:pointer', tabindex: 0, role: 'button', 'aria-label': 'Close' }, z);
      mk('rect', { x: 620, y: 860, width: 360, height: 84, rx: 18, fill: '#a685f2' }, btn);
      var bt = mk('text', { x: 800, y: 914, 'text-anchor': 'middle', style: 'font:800 34px system-ui;fill:#14102b' }, btn); bt.textContent = 'Got it ✓';
      var close = function () { if (!cs() || st.phase !== 'find') return; st.zoomOpen = false; st.zoom.innerHTML = ''; afterFind(); };
      go('Read the VIN, then tap Got it.', [btn]);
      btn.addEventListener('click', close); btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); } });
      var where = { dash: 'Dash plate', door: 'Door jamb sticker', title: 'Title' }[k];
      say('<b>✓ Found it: ' + where + '.</b> VIN: <span style="font-family:ui-monospace,monospace;font-weight:800">' + v + '</span>', 'good');
      fb.innerHTML = fb.innerHTML.replace(/data-say="[^"]*"/, 'data-say="' + ui.esc('Found it: ' + where + '. V I N: ' + spell(v)) + '"');
    }
    function afterFind() {
      var n = Object.keys(st.found).length;
      if (n < 3) return findStep();
      st.phase = 'compare'; compare();
    }

    /* ---------- compare ---------- */
    function rowsHtml(c, mark) {
      var R = [['Ad', c.listing], ['Dash plate', c.dash], ['Door sticker', c.door], ['Title', c.title]];
      return '<div class="vindetective-rows">' + R.map(function (r) {
        var cells = ''; for (var i = 0; i < 17; i++) { var diff = mark && !allSame(c, i); cells += '<button class="vb small' + (diff ? ' bad' : '') + '" data-i="' + i + '" style="--vc:' + (diff ? '#ff4b4b' : '#4ab0f5') + '"><small>' + (i + 1) + '</small>' + r[1][i] + '</button>'; }
        return '<div class="vindetective-row"><span>' + r[0] + '</span><div class="vinrow">' + cells + '</div></div>';
      }).join('') + '</div>';
    }
    function allSame(c, i) { return c.listing[i] === c.dash[i] && c.dash[i] === c.door[i] && c.door[i] === c.title[i]; }
    function anyDiff(c) { for (var i = 0; i < 17; i++) if (!allSame(c, i)) return true; return false; }
    function compare() {
      var c = cs();
      document.getElementById('vdwrap').style.display = 'none';
      work.innerHTML = '<div class="card inner">' + rowsHtml(c, false) + '<div class="vindetective-ch"><button id="vdsame">✓ They all match</button></div></div>';
      say('Compare all four VINs one character at a time. Tap a character that does NOT match, or tap “They all match.”', '');
      go('Tap a VIN character that doesn’t match, or They all match.', [work.querySelector('.vindetective-rows'), $('vdsame')]);
      [].forEach.call(work.querySelectorAll('.vb'), function (b) {
        b.onclick = function () {
          if (st.phase !== 'compare') return;
          var i = +b.dataset.i;
          if (allSame(c, i)) return wrong('<b>✗ Those match.</b> Character ' + (i + 1) + ' is the same in all four. <div class="rightans">Go across slowly, one position at a time, and look for any character that is different in one row.</div>');
          compared(true);
        };
      });
      document.getElementById('vdsame').onclick = function () {
        if (st.phase !== 'compare') return;
        if (anyDiff(c)) return wrong('<b>✗ Look again.</b> At least one VIN is different. A single wrong character means it’s a different car. <div class="rightans">Check every position: 1 through 17, in all four rows.</div>');
        compared(false);
      };
    }
    function compared(diff) {
      var c = cs(); st.phase = 'decode'; sfx.clip();

      work.innerHTML = '<div class="card inner">' + rowsHtml(c, true) + '</div>';
      if (diff) {
        var who = c.type === 'door' ? 'The door sticker doesn’t match the dash plate.' : c.type === 'title' ? 'The title’s VIN doesn’t match the car.' : 'The dash plate doesn’t match the door sticker and the title.';
        st.flags.push(who);
        say('<b>✓ Good eye: they don’t match!</b> ' + who + ' <div class="vindetective-flag">🚩 Every VIN on one car must be exactly the same.</div>', 'good');
      } else say('<b>✓ Right: all four match.</b> Same car, same paperwork. Now decode it.', 'good');
      act.innerHTML = '<button class="btn primary" id="vdgo">Decode the VIN ▶</button>';
      goBtn('Tap Decode the VIN, below.');
      document.getElementById('vdgo').onclick = function () { act.innerHTML = ''; decodeYear(); };
    }

    /* ---------- decode ---------- */
    function bigRow(v, cb) {
      var cells = ''; for (var i = 0; i < 17; i++) cells += '<button class="vb" data-i="' + i + '" style="--vc:#4ab0f5"><small>' + (i + 1) + '</small>' + v[i] + '</button>';
      work.innerHTML = '<div class="card inner vindetective-big"><div class="small">The car’s VIN (from the dash plate)</div><div class="vinrow">' + cells + '</div><div id="vdq"></div></div>';
      [].forEach.call(work.querySelectorAll('.vb'), function (b) { b.onclick = function () { cb(+b.dataset.i, b); }; });
    }
    function mark(idx) { [].forEach.call(work.querySelectorAll('.vb'), function (b) { b.classList.toggle('on', idx.indexOf(+b.dataset.i) >= 0); }); }
    function choices(q, opts, cb) {
      var el = document.getElementById('vdq');
      el.innerHTML = '<p style="margin:10px 0 0"><b>' + ui.esc(q) + '</b> ' + ui.sayBtn(q + ' ' + opts.map(function (o) { return o; }).join(', ')) + '</p><div class="vindetective-ch">' + opts.map(function (o, i) { return '<button data-i="' + i + '">' + ui.esc(o) + '</button>'; }).join('') + '</div><div id="vdextra"></div>';
      [].forEach.call(el.querySelectorAll('.vindetective-ch button'), function (b) { b.onclick = function () { cb(opts[+b.dataset.i], b); }; });
    }
    function decodeYear() {
      var c = cs(), v = c.dash, done = false;
      bigRow(v, function (i) {
        if (done) return;
        if (i !== 9) return wrong('<b>✗ Not that one.</b> You tapped ' + POSNAME(i) + '. <div class="rightans">The model year is character <b>10</b>.</div>');
        done = true; mark([9]); sfx.clip(); fb.innerHTML = '';
        var code = v[9], ys = shuffle([c.year, c.year + 10 <= 2030 ? c.year + 10 : c.year - 3, c.year + (c.year < 2025 ? 1 : -2)].filter(function (y, k, a) { return a.indexOf(y) === k; }));
        choices('Character 10 is “' + code + '.” What model year is it?', ys.map(String), function (ans) {
          if (+ans !== c.year) return wrong('<b>✗ Not ' + ans + '.</b> ' + ans + ' would be the code ' + yearCode(+ans) + '. <div class="rightans">“' + code + '” = ' + c.year + '. (2001–2009 are the digits 1–9. From 2010 the letters start again at A, with no I, O, Q, U or Z.)</div>');
          sfx.clip();
          var ok = c.listYear === c.year;
          if (!ok) st.flags.push('The VIN says ' + c.year + ', but the ad says ' + c.listYear + '.');
          say('<b>✓ “' + code + '” = ' + c.year + '.</b> ' + (ok ? 'The ad says ' + c.listYear + ' too. ✓' : '<div class="vindetective-flag">🚩 But the ad says <b>' + c.listYear + '</b>! The car is older than the seller claims, so the price is too high.</div>'), ok ? 'good' : 'good');
          act.innerHTML = '<button class="btn primary" id="vdgo">Next: who made it? ▶</button>';
          goBtn('Tap Next: who made it?, below.');
          document.getElementById('vdgo').onclick = function () { act.innerHTML = ''; decodeWmi(); };
        });
        var ex = document.getElementById('vdextra');
        ex.innerHTML = '<button class="btn" id="vdyt" style="margin-top:8px">📅 Show the year code chart</button>';
        document.getElementById('vdyt').onclick = function () {
          var rows = ''; for (var y = 2001; y <= 2030; y++) rows += '<div class="yc"><b>' + yearCode(y) + '</b><span>' + y + '</span></div>';
          ex.innerHTML = '<div class="ygrid">' + rows + '</div>';
        };
        go('Character 10 is “' + code + '.” What model year is it? Pick below.', qBtns());
      });
      go('Tap the character that tells the MODEL YEAR.', [vinRow()]);
    }
    function decodeWmi() {
      var c = cs(), v = c.dash, done = false, askCountry = Math.random() < 0.5;
      bigRow(v, function (i) {
        if (done) return;
        if (i > 2) return wrong('<b>✗ Not that one.</b> You tapped ' + POSNAME(i) + '. <div class="rightans">The World Manufacturer Identifier (WMI) is characters <b>1 to 3</b>.</div>');
        done = true; mark([0, 1, 2]); sfx.clip(); fb.innerHTML = '';
        if (askCountry) {
          var C = c.maker[1].replace(/^the /, ''), all = ['United States', 'Canada', 'Mexico', 'Japan', 'South Korea', 'Germany', 'United Kingdom'];
          var opts = shuffle([C].concat(shuffle(all.filter(function (x) { return x !== C; })).slice(0, 2)));
          choices('Character 1 is “' + v[0] + '.” Where was the car built?', opts, function (ans) {
            if (ans !== C) return wrong('<b>✗ Not ' + ans + '.</b> <div class="rightans">“' + v[0] + '” = ' + c.maker[1] + '. (1, 4, 5 = USA · 2 = Canada · 3 = Mexico · J = Japan · K = Korea · W = Germany · S = UK)</div>');
            wmiDone(c);
          });
          go('Character 1 is “' + v[0] + '.” Where was the car built? Pick below.', qBtns());
        } else {
          var used = {}, others = []; shuffle(WMI).forEach(function (m) { if (m[2] !== c.maker[2] && !used[m[2]] && others.length < 2) { used[m[2]] = 1; others.push(m[2]); } });
          choices('“' + v.slice(0, 3) + '”: who made this car?', shuffle([c.maker[2]].concat(others)), function (ans) {
            if (ans !== c.maker[2]) return wrong('<b>✗ Not ' + ans + '.</b> <div class="rightans">“' + v.slice(0, 3) + '” = ' + c.maker[2] + ', built in ' + c.maker[1] + '.</div>');
            wmiDone(c);
          });
          go('“' + v.slice(0, 3) + '”: who made this car? Pick below.', qBtns());
        }
      });
      go('Tap a character that tells WHO made the car.', [vinRow()]);
    }
    function wmiDone(c) {
      sfx.clip();
      say('<b>✓ “' + c.dash.slice(0, 3) + '” = ' + c.maker[2] + ', built in ' + c.maker[1] + '.</b> The ad says ' + c.maker[2] + ' too. ✓', 'good');
      act.innerHTML = '<button class="btn primary" id="vdgo">Next: is it a real VIN? ▶</button>';
      goBtn('Tap Next: is it a real VIN?, below.');
      document.getElementById('vdgo').onclick = function () { act.innerHTML = ''; letters(); };
    }
    function letters() {
      var c = cs(), v = c.dash, done = false, badI = -1;
      for (var i = 0; i < 17; i++) if (/[IOQ]/.test(v[i])) badI = i;
      bigRow(v, function (i) {
        if (done) return;
        if (i !== badI) return wrong('<b>✗ “' + v[i] + '” is allowed.</b> <div class="rightans">The letters that never appear in a VIN are <b>I, O and Q</b> (they look like 1 and 0).</div>');
        done = true; mark([i]); sfx.clip();
        st.flags.push('The dash plate has the letter ' + v[i] + ', which is never used in a VIN.');
        say('<b>✓ Caught it!</b> Character ' + (i + 1) + ' is the letter “' + v[i] + '.” <div class="vindetective-flag">🚩 Real VINs never use I, O or Q. This dash plate is fake. Someone may have swapped it to hide a stolen car.</div>', 'good');
        checkBtn();
      });
      document.getElementById('vdq').innerHTML = '<div class="vindetective-ch"><button id="vdnone">None here</button></div>';
      say('Three letters are NEVER used in a VIN. Tap one if you see it, or tap “None here.”', '');
      go('Tap a letter that is never used in a VIN, or None here.', [vinRow(), $('vdnone')]);
      document.getElementById('vdnone').onclick = function () {
        if (done) return;
        if (badI >= 0) return wrong('<b>✗ Look again.</b> One of these characters is a letter that is never used in a VIN. <div class="rightans">Look for <b>I, O or Q</b>. They’re easy to mix up with 1 and 0.</div>');
        done = true; sfx.clip(); say('<b>✓ Right: no I, O or Q.</b>', 'good'); checkBtn();
      };
    }
    function checkBtn() {
      act.innerHTML = '<button class="btn primary" id="vdgo">Next: the check digit ▶</button>';
      goBtn('Tap Next: the check digit, below.');
      document.getElementById('vdgo').onclick = function () { act.innerHTML = ''; checkStep(); };
    }
    function checkStep() {
      var c = cs(), v = c.dash, done = false;
      bigRow(v, function (i) {
        if (done) return;
        if (i !== 8) return wrong('<b>✗ Not that one.</b> You tapped ' + POSNAME(i) + '. <div class="rightans">The check digit is character <b>9</b>. It’s always a number 0–9 or the letter X.</div>');
        done = true; mark([8]); sfx.clip(); fb.innerHTML = '';
        var q = document.getElementById('vdq');
        q.innerHTML = '<p>The check digit is worked out from the other 16 characters with a math formula. If it doesn’t match, the VIN was made up or changed. ' + ui.sayBtn('The check digit is worked out from the other 16 characters with a math formula. If it does not match, the VIN was made up or changed.') + '</p><button class="btn primary" id="vdmath">🧮 Run the check-digit math</button><div id="vdres"></div>';
        go('Tap Run the check-digit math.', [$('vdmath')]);
        document.getElementById('vdmath').onclick = function () {
          this.disabled = true; go('Wait for the math.', []); var res = document.getElementById('vdres'), want = checkDigit(v);
          res.innerHTML = '<p>Calculating…</p>';
          setTimeout(function () {
            if (!document.body.contains(res)) return;
            if (want === null) { res.innerHTML = '<p><b>Can’t calculate:</b> this VIN has a letter (I, O or Q) that is never allowed, so it can’t be real.</p>'; }
            else if (want === v[8]) res.innerHTML = '<p>The math says the check digit should be <b>' + want + '</b>. The VIN has <b>' + v[8] + '</b>. ✓ It matches.</p>';
            else { res.innerHTML = '<p>The math says the check digit should be <b>' + want + '</b>, but the VIN has <b>' + v[8] + '</b>. ✗</p>'; st.flags.push('The check digit doesn’t match the math.'); }
            if (want !== null && want !== v[8]) say('<div class="vindetective-flag">🚩 The check digit is wrong. This VIN was made up or changed. That’s what the check digit is for: catching fake or mistyped VINs.</div>', 'good');
            else fb.innerHTML = '';
            decision();
          }, RM ? 100 : 900);
        };
      });
      go('Tap the CHECK DIGIT.', [vinRow()]);
    }

    /* ---------- decision ---------- */
    function decision() {
      var c = cs(); st.phase = 'decide';
      act.innerHTML = '<button class="btn primary" id="vdbuy">✓ Looks legit: keep going (history report + mechanic)</button><button class="btn" id="vdwalk">🚶 Walk away</button>';
      go('Your call: buy this car, or walk away? Tap below.', [$('vdbuy'), $('vdwalk')]);
      var flagList = st.flags.length ? '<ul>' + st.flags.map(function (f) { return '<li>' + ui.esc(f) + '</li>'; }).join('') + '</ul>' : '';
      document.getElementById('vdbuy').onclick = function () {
        act.innerHTML = '';
        if (c.type === 'clean') {
          sfx.clip();
          say('<b>✓ Good call.</b> All the VINs match, there’s no I, O or Q, the check digit works, and the year matches the ad. <div class="rightans">Before you pay: run the VIN through a <b>vehicle history report</b> (accidents, owners, title, mileage) and get a mechanic’s <b>pre-purchase inspection</b>.</div>', 'good');
          return nextCase();
        }
        st.mistakes++; st.caseMiss++; showStats();
        busted(c, flagList);
      };
      document.getElementById('vdwalk').onclick = function () {
        act.innerHTML = '';
        if (c.type === 'clean') {
          st.mistakes++; st.caseMiss++; showStats(); sfx.click();
          say('<b>✗ Nothing was wrong with this one.</b> Every VIN matched, the check digit worked, and the year matched the ad. Walking away is always allowed, but you passed on a good car. <div class="rightans">When the VINs check out, the next steps are a vehicle history report and a mechanic’s inspection.</div>', 'bad');
          return nextCase();
        }
        sfx.clip();
        say('<b>✓ Smart: walk away.</b> Red flags you found:' + flagList + '<div class="rightans">' + lesson(c) + '</div>', 'good');
        nextCase();
      };
    }
    function lesson(c) {
      return {
        door: 'When the door sticker doesn’t match the dash, the door came off a different car (often a wrecked, rebuilt car), or a VIN was changed, which can mean a stolen car.',
        title: 'The title is for a different car. You can’t legally get a car with someone else’s title, and the car could be stolen.',
        year: 'The VIN says the car is older than the ad claims. The seller is asking a newer car’s price. Always decode character 10.',
        letter: 'A real VIN never uses I, O or Q. A plate with one of those is fake, which is a big sign of a stolen car.',
        check: 'The check digit (character 9) catches made-up or changed VINs. When it doesn’t match the math, the VIN isn’t real.'
      }[c.type] || '';
    }
    function busted(c, flagList) {
      st.phase = 'anim'; go('Watch what happens.', []);
      document.getElementById('vdwrap').style.display = '';
      st.zoom.innerHTML = ''; st.fx.innerHTML = '';
      var z = st.fx, stamp = { door: 'REBUILT?', title: 'STOLEN', year: 'OVERPAID', letter: 'STOLEN', check: 'FAKE VIN' }[c.type];
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#000', opacity: 0.35 }, z);
      if (c.type === 'title' || c.type === 'letter' || c.type === 'check' || c.type === 'door') {
        var l1 = mk('rect', { x: 560, y: 60, width: 220, height: 70, rx: 18, fill: '#ff2a2a', class: RM ? '' : 'vindetective-pol' }, z);
        var l2 = mk('rect', { x: 820, y: 60, width: 220, height: 70, rx: 18, fill: '#2a6bff', class: RM ? '' : 'vindetective-pol', style: 'animation-delay:.25s' }, z);
        l1.style.filter = l2.style.filter = 'drop-shadow(0 0 30px #fff)';
        F.tone(960, 0.35, 0.12, 'sawtooth'); setTimeout(function () { F.tone(720, 0.35, 0.12, 'sawtooth'); }, 380); setTimeout(function () { F.tone(960, 0.35, 0.12, 'sawtooth'); }, 760);
      } else { F.tone(200, 0.5, 0.2, 'square'); }
      var t = mk('text', { x: 800, y: 560, 'text-anchor': 'middle', class: 'vindetective-stamp', transform: 'rotate(-10 800 520)' }, z); t.textContent = stamp;
      if (!RM) t.animate([{ opacity: 0, transform: 'scale(2.2)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 450, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' });
      t.style.transformBox = 'fill-box'; t.style.transformOrigin = 'center';
      var w = document.getElementById('vdwrap'); if (!RM) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
      var what = {
        door: 'You bought it. Later a shop finds the car was wrecked and rebuilt with parts from another car (that’s why the door sticker didn’t match). It’s worth much less, and it may not be safe.',
        title: 'You bought it. Two weeks later the police show up: the car was stolen. They take it back to its real owner, and your money is gone.',
        year: 'You bought it. When you go to insure it, you find out it’s a ' + c.year + ', not a ' + c.listYear + '. You paid a newer car’s price for an older car.',
        letter: 'You bought it. The police check the hidden VIN on the frame: the car is stolen. They take it, and your money is gone.',
        check: 'You bought it. The DMV can’t register a VIN that fails the check-digit math. The car is stolen or cloned, and your money is gone.'
      }[c.type];
      setTimeout(function () {
        if (!document.body.contains(svg)) return;
        say('<b>✗ ' + ui.esc(what) + '</b> Red flags:' + (flagList || '<ul><li>(you missed them)</li></ul>') + '<div class="rightans"><b>Walk away.</b> ' + lesson(c) + '</div>', 'bad');
        nextCase();
      }, RM ? 200 : 1300);
    }
    function nextCase() {
      st.log.push({ c: cs(), miss: st.caseMiss });
      act.innerHTML = '<button class="btn primary" id="vdnext">' + (st.c + 1 < st.cases.length ? 'Next case ▶' : 'See my results') + '</button>';
      go(st.c + 1 < st.cases.length ? 'Tap Next case, below.' : 'Tap See my results, below.', [$('vdnext')]);
      document.getElementById('vdnext').onclick = function () { st.c++; if (st.c >= st.cases.length) return done(); startCase(); };
    }
    function done() {
      st.phase = 'done'; listEl.innerHTML = ''; work.innerHTML = ''; document.getElementById('vdwrap').style.display = 'none';
      step('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:vindetective', pct); if (!st.mistakes) ui.confetti();
      var name = { clean: 'All good', door: 'Door sticker didn’t match', title: 'Title for a different car', year: 'Older than the ad said', letter: 'Fake plate (I, O or Q)', check: 'Check digit failed' };
      say('<b>🔎 You solved ' + st.cases.length + ' cases.</b> Mistakes: ' + st.mistakes + '.<ul>' + st.log.map(function (l, i) { return '<li>Case ' + (i + 1) + ' (' + l.c.year + ' ' + ui.esc(l.c.maker[2]) + '): ' + name[l.c.type] + (l.c.type === 'clean' ? ' → buy' : ' → walk away') + (l.miss ? '' : ' ✓') + '</li>'; }).join('') + '</ul>' +
        '<div class="rightans"><b>VIN detective checklist:</b> Find the VIN on the dash (bottom of the windshield, driver’s side), the driver’s door jamb sticker and the title. They must all match the ad. Character 10 = the year. Characters 1–3 = who made it and where. No I, O or Q. Character 9 = the check digit. Then run a history report and get an inspection.</div>', st.mistakes ? '' : 'good');
      act.innerHTML = '<button class="btn primary" id="vdagain">Do it again</button>';
      nextOn([$('vdagain')]);
      document.getElementById('vdagain').onclick = reset;
    }
    function reset() {
      ui.stopTalk();
      var types = ['clean'].concat(shuffle(['door', 'title', 'year', 'letter', 'check']).slice(0, 3));
      st = { c: 0, cases: [], mistakes: 0, caseMiss: 0, log: [], flags: [], found: {} };
      st.cases = shuffle(types).map(makeCase);
      startCase();
    }
    reset();
  };
})();
