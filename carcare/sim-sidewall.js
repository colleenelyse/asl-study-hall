/* asl.cool/carcare: Read the sidewall (2026-12-09).
   Part 1: a big tire sidewall (drawn in code, new numbers every run). Drag each label onto the part of the printed code it names
   (or tap a label, then the tire; or tap the tire, then pick a meaning).
   Part 2: How old is this tire? Find the DOT date, read it, work out the age, keep or replace (keeping an old tire = blowout).
   Part 3: Which tire fits? Read the door sticker, drag the matching tire from the rack onto the car (near-misses differ by one number).
   Part 4: Fill it right: check cold, set the inflator to the door sticker, not the sidewall max (over max = burst).
   Class facts (U7): P215/65R15 95H = P passenger, 215 mm width, 65 aspect %, R radial, 15 in rim, load index, speed rating;
   DOT last 4 digits = week + year; UTQG treadwear / traction AA-C / temperature A-C; M+S; fill to the door placard, cold. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'sidewall', unit: 'tires', icon: '🔍', title: 'Read the sidewall', sub: 'Label a tire’s code, find its age, pick the tire that fits, and fill it right.' });

  var XL = 'http:' + '/' + '/www.w3.org/1999/xlink';

  function css() {
    if (document.getElementById('sw-css')) return;
    var s = document.createElement('style'); s.id = 'sw-css';
    s.textContent =
      '.sw-let{font-family:Arial,Arimo,"Liberation Sans",Helvetica,sans-serif;font-weight:700;fill:#d6d4cc}' +
      '.sw-let.hit{fill:#ffe14d}' +
      '.sw-tag{font:800 26px Arial,Arimo,Helvetica,sans-serif;stroke:#0b0c12;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.sw-hit{fill:rgba(255,225,77,0);stroke:none;cursor:pointer;outline:none}' +
      '.sw-svg.dragging .sw-hit,.sw-svg.picking .sw-hit{fill:rgba(255,225,77,.08);stroke:#ffcf33;stroke-width:3;stroke-dasharray:12 9}' +
      '.sw-hit.near,.sw-svg.dragging .sw-hit.near{fill:rgba(255,225,77,.32);stroke-width:6;stroke-dasharray:none}' +
      '.sw-hit:focus-visible{fill:rgba(127,211,255,.18);stroke:#7fd3ff;stroke-width:5;stroke-dasharray:none}' +
      '.sw-hit.done{pointer-events:none;fill:none!important;stroke:none!important}' +
      '.sw-chip{cursor:grab;outline:none}.sw-chip.drag{cursor:grabbing;filter:drop-shadow(6px 14px 8px rgba(0,0,0,.45))}' +
      '.sw-chip.sel rect{stroke:#ffe14d!important;stroke-width:10px}.sw-chip:focus-visible rect{stroke:#7fd3ff!important;stroke-width:10px}' +
      '.sw-chipt{font:800 30px system-ui,sans-serif;fill:#1c2030;pointer-events:none}' +
      '.sw-h{font:800 30px system-ui,sans-serif;fill:#eef0fa}.sw-s{font:600 22px system-ui,sans-serif;fill:#c9cde4}' +
      '.sw-dk{font:800 30px system-ui,sans-serif;fill:#1c2030}.sw-dks{font:600 21px system-ui,sans-serif;fill:#3c4258}' +
      '.sw-pl{font-family:Arial,Arimo,Helvetica,sans-serif;fill:#111}' +
      '.sw-tire{cursor:grab;outline:none}.sw-tire.drag{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.4))}' +
      '.sw-tire:focus-visible .sw-tagbox{stroke:#2a7fff;stroke-width:6px}.sw-tire.tried{opacity:.55}' +
      '.sw-dial{cursor:pointer;outline:none}.sw-dial:focus-visible .sw-dialrim{stroke:#2a7fff;stroke-width:10px}' +
      '.sw-pulse{animation:swpulse 1.3s ease-in-out infinite}@keyframes swpulse{50%{opacity:.3}}' +
      '.sw-ro{font:800 34px ui-monospace,Menlo,monospace;fill:#1c2030}' +
      '@media (prefers-reduced-motion:reduce){.sw-pulse{animation:none}}';
    document.head.appendChild(s);
  }

  /* Arial Bold widths (em), only used when the browser cannot measure text */
  var WID = { ' ': 0.278, '\u00A0': 0.278, '/': 0.278, '.': 0.278, '(': 0.333, ')': 0.333, '+': 0.584, '-': 0.333,
    A: 0.722, B: 0.722, C: 0.722, D: 0.722, E: 0.667, F: 0.611, G: 0.778, H: 0.722, I: 0.278, J: 0.556, K: 0.722, L: 0.611, M: 0.833,
    N: 0.722, O: 0.778, P: 0.667, Q: 0.778, R: 0.722, S: 0.667, T: 0.611, U: 0.722, V: 0.667, W: 0.944, X: 0.667, Y: 0.667, Z: 0.611 };
  function est(s) { var w = 0; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); w += WID[c] !== undefined ? WID[c] : /[0-9]/.test(c) ? 0.556 : /[a-z]/.test(c) ? 0.58 : 0.72; } return w; }

  var SIZES = [[195, 65, 15], [205, 65, 15], [205, 55, 16], [215, 60, 16], [215, 65, 16], [215, 55, 17], [225, 60, 17], [225, 65, 17], [225, 45, 18], [235, 55, 18], [235, 60, 18], [245, 45, 19]];
  var LOADS = [[87, 1201], [89, 1279], [91, 1356], [92, 1389], [94, 1477], [95, 1521], [96, 1565], [98, 1653], [100, 1764], [102, 1874]];
  var SPEEDS = [['S', 112], ['T', 118], ['H', 130], ['V', 149]];
  var MAXP = [[44, 300], [51, 350], [50, 340]];

  CC.sims.sidewall = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var NOW = new Date().getFullYear();
    var G1 = { cx: 800, cy: 1240 }, G2 = { cx: 800, cy: 2400 };
    var COLORS = ['#ffd84d', '#7fd3ff', '#8ef0b0', '#ffa8c5', '#c9b3ff', '#ffb870', '#9ff0ec', '#f5f58a', '#ff9b9b', '#b8e986'];
    var st = { mistakes: 0, part: 1 }, pid = 0, defs;

    box.innerHTML = '<div class="simbar"><div class="simstep sw-step"></div><div class="simstats sw-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim sw-svg" viewBox="0 0 1600 1000" aria-label="Read the sidewall: a tire sidewall with its printed code"></svg></div>' +
      '<div class="simfb sw-fb" aria-live="polite"></div><div class="actions sw-act"></div>';
    var svg = box.querySelector('.sw-svg'), stepEl = box.querySelector('.sw-step'), fb = box.querySelector('.sw-fb'),
      act = box.querySelector('.sw-act'), stats = box.querySelector('.sw-stats');

    /* ---------- helpers ---------- */
    function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    function f1(n) { return Math.round(n * 10) / 10; }
    function code(n) { var A = 'ABCDEFHJKLMNPRTUVWXY0123456789', s = ''; while (n--) s += A.charAt(ri(0, A.length - 1)); return s; }
    function plain(s) { return s.replace(/<[^>]+>/g, ' ').replace(/✓|✗|🎉|💥|⚠️|⚠/g, '').replace(/″/g, ' inch').replace(/\s+/g, ' ').trim(); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function sayMore(html, text) { fb.innerHTML += '<div class="msg">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function stepMsg(msg, hot) { st.stepText = msg; stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); showStats(); nextOn(hot); }
    /* glow what the student should touch now: the given picture parts plus every button below the picture */
    function nextOn(hot) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (hot || []).concat([].slice.call(act.querySelectorAll('button:not([disabled])'))).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    var BELOW = ' (below the picture)';
    function chipStep() { var left = st.chips.filter(function (c) { return !c.done; }); stepMsg('Drag a label onto the part of the code it names. ' + left.length + ' left.', left.map(function (c) { return c.g; })); }
    function rackStep() { stepMsg('Drag the tire that matches the door sticker onto the car.', st.rack.filter(function (o) { return !o.g.classList.contains('tried'); }).map(function (o) { return o.g; })); }
    function showStats() { stats.innerHTML = '<span>Part ' + st.part + ' of 4</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function oops() { st.mistakes++; showStats(); }
    function buttons(list, focusFirst) {
      act.innerHTML = '';
      list.forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.className = 'btn' + (b.primary ? ' primary' : ''); e.textContent = b.t;
        e.onclick = function () { if (st.busy && !b.always) return; ui.stopTalk(); b.fn(); }; e.classList.add('cc-next'); act.appendChild(e);
      });
      if (focusFirst && act.firstChild && act.firstChild.focus) act.firstChild.focus();
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function P(G, r, a) { var t = a * Math.PI / 180; return [G.cx + r * Math.sin(t), G.cy - r * Math.cos(t)]; }
    function pp(p) { return f1(p[0]) + ',' + f1(p[1]); }
    function arcD(G, r, a0, a1) { return 'M' + pp(P(G, r, a0)) + ' A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + pp(P(G, r, a1)); }
    function sectorD(G, r0, r1, a0, a1) {
      return 'M' + pp(P(G, r1, a0)) + ' A' + r1 + ',' + r1 + ' 0 0 1 ' + pp(P(G, r1, a1)) + ' L' + pp(P(G, r0, a1)) + ' A' + r0 + ',' + r0 + ' 0 0 0 ' + pp(P(G, r0, a0)) + ' Z';
    }
    function measure(txt, fs, cls) {
      var w = 0;
      try { var t = mk('text', { x: 0, y: -600, 'font-size': fs, class: cls || 'sw-let' }, svg); t.textContent = txt; if (t.getComputedTextLength) w = t.getComputedTextLength(); t.remove(); } catch (e) { w = 0; }
      return w > 0 ? w : est(txt) * fs;
    }
    function arcText(parent, G, r, a0, a1, txt, fs, cls, fill) {
      var id = 'sw-ap' + (++pid);
      mk('path', { id: id, d: arcD(G, r, a0 - 4, a1 + 4), fill: 'none' }, defs);
      var at = { 'font-size': fs, class: cls, 'text-anchor': 'middle' }; if (fill) at.fill = fill;
      var t = mk('text', at, parent), tp = mk('textPath', { href: '#' + id, startOffset: '50%' }, t);
      try { tp.setAttributeNS(XL, 'xlink:href', '#' + id); } catch (e) {}
      tp.textContent = txt; return t;
    }
    /* lay out segments of one printed line along an arc; segments with k become tappable parts */
    function layLine(parent, G, segs, r, ac, fs, keys) {
      /* spaces become no-break spaces: plain spaces at the ends of a piece are dropped by the browser, gluing words together */
      var NB = function (t) { return t.replace(/ /g, '\u00A0'); };
      var k = 180 / (Math.PI * r), ws = segs.map(function (s) { return measure(NB(s.t), fs); }), tot = 0;
      ws.forEach(function (w) { tot += w; });
      var a = ac - tot * k / 2;
      segs.forEach(function (s, i) {
        var a0 = a, a1 = a + ws[i] * k; a = a1;
        if (!s.t.trim()) return;
        var el = arcText(parent, G, r, a0, a1, NB(s.t), fs, 'sw-let');
        if (s.k && (!keys || keys.indexOf(s.k) >= 0)) {
          st.parts[s.k] = { k: s.k, G: G, a0: a0, a1: a1, r0: r - fs * 0.2, r1: r + fs * 0.85, el: el, txt: s.t,
            tagR: s.tag === 'up' ? r + fs * 0.8 + 16 : r - 30 };
        }
      });
    }
    function tween(ms, fn, done) {
      var my = st;
      if (RM || !window.requestAnimationFrame) { fn(1); if (done) done(); return; }
      var t0 = null;
      function fr(ts) { if (st !== my) return; if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / ms); fn(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(fr); else if (done) done(); }
      requestAnimationFrame(fr);
    }
    function later(ms, fn) { var my = st; setTimeout(function () { if (st === my) fn(); }, RM ? Math.min(ms, 250) : ms); }
    /* drag or tap a piece (pointer events work for mouse and touch); Enter / Space = tap */
    function dragify(el, get, set, onDrop, onTap, onMove) {
      var grab = null, moved = 0, start;
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy || el.__locked) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev), q = get(); grab = [p.x - q[0], p.y - q[1]]; start = [p.x, p.y]; moved = 0;
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      el.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev);
        moved = Math.max(moved, Math.hypot(p.x - start[0], p.y - start[1]));
        if (moved < 8) return;
        if (!el.classList.contains('drag')) { el.classList.add('drag'); svg.classList.add('dragging'); if (el.parentNode && el.parentNode.lastChild !== el) { el.parentNode.appendChild(el); try { el.setPointerCapture(ev.pointerId); } catch (e) {} } }
        set(p.x - grab[0], p.y - grab[1]); if (onMove) onMove(p.x, p.y);
      });
      el.addEventListener('pointerup', function (ev) {
        if (!grab) return; grab = null; el.classList.remove('drag'); svg.classList.remove('dragging');
        if (moved < 8) return onTap();
        var p = toSvg(ev); onDrop([p.x, p.y]);
      });
      el.addEventListener('lostpointercapture', function (ev) { if (!grab || !el.isConnected) return; setTimeout(function () { if (grab && !el.hasPointerCapture(ev.pointerId)) { try { el.setPointerCapture(ev.pointerId); } catch (e) {} } }, 0); });
      el.addEventListener('pointercancel', function () { if (!grab) return; grab = null; el.classList.remove('drag'); svg.classList.remove('dragging'); onDrop(null); });
      el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy && !el.__locked) { e.preventDefault(); onTap(); } });
    }
    function keyTap(el, fn) {
      el.addEventListener('click', function () { if (!st.busy) fn(); });
      el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy) { e.preventDefault(); fn(); } });
    }
    function scene(label) {
      ui.stopTalk(); svg.innerHTML = ''; st.parts = {}; st.busy = false; svg.classList.remove('picking', 'dragging');
      svg.setAttribute('aria-label', label);
      defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<filter id="sw-emb" x="-5%" y="-20%" width="110%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="1.4" flood-color="#000" flood-opacity=".95"/><feDropShadow dx="0" dy="-1.5" stdDeviation=".5" flood-color="#ffffff" flood-opacity=".35"/></filter>' +
        '<radialGradient id="sw-rubb" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#0c0c0e"/><stop offset=".6" stop-color="#1d1d21"/><stop offset=".78" stop-color="#2a2a2f"/><stop offset=".93" stop-color="#202024"/><stop offset="1" stop-color="#101012"/></radialGradient>' +
        '<linearGradient id="sw-chrome" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2f4f7"/><stop offset=".45" stop-color="#a9b0ba"/><stop offset="1" stop-color="#5d636c"/></linearGradient>' +
        '<linearGradient id="sw-sheen" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="sw-strip" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#18181b"/><stop offset=".5" stop-color="#2b2b30"/><stop offset="1" stop-color="#151518"/></linearGradient>';
    }

    /* ---------- the tire's numbers ---------- */
    function makeTire() {
      var s = pick(SIZES), L = pick(LOADS), S = pick(SPEEDS), mp = pick(MAXP);
      return { w: s[0], a: s[1], d: s[2], li: L[0], lbs: L[1], sr: S[0], mph: S[1], wk: ri(1, 52), yr: NOW - ri(1, 9),
        plant: code(4), opt: code(4), tw: ri(15, 35) * 20, tr: pick(['AA', 'A', 'A', 'B']), tp: pick(['A', 'B', 'B']), mp: mp[0], kpa: mp[1] };
    }
    function sizeStr(t) { return 'P' + t.w + '/' + t.a + 'R' + t.d; }
    function dateCode(t) { return pad2(t.wk) + String(t.yr).slice(2); }
    function labelsFor(t) {
      var dc = dateCode(t);
      return {
        type: { chip: 'Tire type', what: '<b>P</b> means a <b>passenger</b> car tire. (LT would mean light truck.)', where: 'the letter at the very start of the size code' },
        width: { chip: 'Width', what: '<b>' + t.w + '</b> is the <b>width</b> in millimeters, from sidewall to sidewall.', where: 'the 3-digit number right after the P' },
        aspect: { chip: 'Aspect ratio', what: '<b>' + t.a + '</b> is the <b>aspect ratio</b>: the sidewall is ' + t.a + '% as tall as the tire is wide.', where: 'the number right after the slash' },
        constr: { chip: 'Construction', what: '<b>R</b> means <b>radial</b>: the cords run straight across, with steel belts under the tread. Old bias-ply tires have cords that cross at an angle.', where: 'the letter between the aspect ratio and the rim size' },
        rim: { chip: 'Rim size', what: '<b>' + t.d + '</b> means it fits a <b>' + t.d + '-inch wheel</b> (rim).', where: 'the number right after the R' },
        load: { chip: 'Load index', what: '<b>' + t.li + '</b> is the <b>load index</b>: each tire can carry up to ' + t.lbs + ' pounds.', where: 'the number after the space' },
        speed: { chip: 'Speed rating', what: '<b>' + t.sr + '</b> is the <b>speed rating</b>: safe up to ' + t.mph + ' mph.', where: 'the letter at the very end of the size code' },
        dot: { chip: 'DOT date', what: 'The last 4 digits of the DOT code are the <b>week and year</b> it was made: ' + dc + ' = week ' + t.wk + ' of ' + t.yr + '.', where: 'the LAST 4 digits of the DOT code' },
        treadwear: { chip: 'Treadwear', what: '<b>Treadwear ' + t.tw + '</b>: a higher number lasts longer. It is only for comparing tires.', where: 'the number after TREADWEAR' },
        traction: { chip: 'Traction', what: '<b>Traction ' + t.tr + '</b>: how well it stops on wet pavement. AA is best, then A, B, C.', where: 'the letters after TRACTION' },
        temp: { chip: 'Temperature', what: '<b>Temperature ' + t.tp + '</b>: how well it handles heat. A is best, then B, C.', where: 'the letter after TEMPERATURE' },
        maxp: { chip: 'Max pressure', what: '<b>' + t.mp + ' PSI</b> is the <b>most</b> air the tire can safely hold. It is NOT what you fill to: use the door sticker.', where: 'the PSI number after MAX. PRESS.' },
        ms: { chip: 'Mud and snow', what: '<b>M+S</b> means <b>mud and snow</b> rated (an all-season tire).', where: 'the letters M+S' },
        snow: { chip: 'Severe snow', what: 'The <b>mountain with a snowflake</b> means it passed a <b>severe snow</b> test. It grips better in deep snow than plain M+S.', where: 'the mountain-and-snowflake picture' }
      };
    }

    /* ================= PART 1: label the sidewall ================= */
    function phaseLabel() {
      st.phase = 'label'; st.part = 1;
      var t = st.tire = makeTire(), L = st.L = labelsFor(t);
      var extras = shuffle(['treadwear', 'traction', 'temp', 'maxp', 'ms', 'snow']).slice(0, 2);
      var keys = st.keys = ['type', 'width', 'aspect', 'constr', 'rim', 'load', 'speed', 'dot'].concat(extras);
      st.snow = extras.indexOf('snow') >= 0 || Math.random() < 0.4;
      scene('A tire sidewall with raised letters: ' + sizeStr(t) + ' ' + t.li + t.sr + ', a DOT code and quality ratings. Labels to drag are below it.');
      drawSidewall(t, keys);
      /* label chips */
      st.chipLayer = mk('g', {}, svg);
      mk('rect', { x: 0, y: 680, width: 1600, height: 320, fill: '#1e2240' }, st.chipLayer);
      mk('text', { x: 24, y: 718, class: 'sw-s' }, st.chipLayer).textContent = 'Drag a label onto the tire. (Or tap a label, then tap the tire. Or tap the tire first.)';
      var order = shuffle(keys.slice());
      st.chips = order.map(function (k, i) {
        var c = { k: k, chip: L[k].chip, color: COLORS[keys.indexOf(k) % COLORS.length], home: [167 + (i % 5) * 316, 775 + Math.floor(i / 5) * 104], pos: null, done: false };
        c.g = mk('g', { class: 'sw-chip', tabindex: 0, role: 'button', 'aria-label': 'Label: ' + c.chip + '. Press Enter to pick it up.' }, st.chipLayer);
        mk('rect', { x: -148, y: -40, width: 296, height: 80, rx: 40, fill: '#fff', stroke: c.color, 'stroke-width': 7 }, c.g);
        mk('text', { x: 0, y: 11, 'text-anchor': 'middle', class: 'sw-chipt' }, c.g).textContent = c.chip;
        setChip(c, c.home[0], c.home[1]);
        dragify(c.g, function () { return c.pos; }, function (x, y) { setChip(c, x, y); }, function (p) { dropChip(c, p); }, function () { selectChip(c); }, hoverAt);
        return c;
      });
      st.sel = null;
      buttons([]);
      chipStep();
      say('<b>Read the sidewall.</b> Every tire has its size and facts printed on its side. Drag each label onto the matching part of the code. Wrong spot? It comes back with the reason.', '');
    }

    function drawSidewall(t, keys) {
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#3a3f4b' }, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#sw-sheen)', opacity: 0.6 }, svg);
      /* tread band (seen edge-on at the top) */
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 1196, fill: '#121214' }, svg);
      for (var a = -66; a <= 66; a += 2.6) mk('path', { d: sectorD(G1, 1158, 1196, a, a + 1.1), fill: '#232327' }, svg);
      /* sidewall rubber */
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 1154, fill: 'url(#sw-rubb)' }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 1140, fill: 'none', stroke: '#0c0c0e', 'stroke-width': 3 }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 1118, fill: 'none', stroke: '#2f2f35', 'stroke-width': 2 }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 766, fill: 'none', stroke: '#34343a', 'stroke-width': 12 }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 752, fill: 'none', stroke: '#09090a', 'stroke-width': 4 }, svg);
      for (var b = -52; b <= 52; b += 1.3) mk('path', { d: 'M' + pp(P(G1, 728, b)) + ' L' + pp(P(G1, 744, b)), stroke: '#1a1a1d', 'stroke-width': 2 }, svg);
      mk('path', { d: sectorD(G1, 900, 1150, -60, 60), fill: 'url(#sw-sheen)' }, svg);
      /* wheel rim */
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 724, fill: 'url(#sw-chrome)' }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 704, fill: '#8d949e' }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 690, fill: '#b4bac3' }, svg);
      mk('circle', { cx: G1.cx, cy: G1.cy, r: 640, fill: 'none', stroke: '#9aa1ab', 'stroke-width': 6 }, svg);
      /* raised lettering */
      var lt = mk('g', { filter: 'url(#sw-emb)' }, svg);
      layLine(lt, G1, [{ t: 'P', k: 'type', tag: 'up' }, { t: String(t.w), k: 'width', tag: 'down' }, { t: '/' }, { t: String(t.a), k: 'aspect', tag: 'up' },
        { t: 'R', k: 'constr', tag: 'down' }, { t: String(t.d), k: 'rim', tag: 'up' }, { t: ' ' }, { t: String(t.li), k: 'load', tag: 'down' }, { t: t.sr, k: 'speed', tag: 'up' }], 980, 0, 88, keys);
      layLine(lt, G1, [{ t: 'M+S', k: 'ms' }], 1088, -28, 40, keys);
      layLine(lt, G1, [{ t: 'DOT ' + t.plant + ' ' + t.opt + ' ' }, { t: dateCode(t), k: 'dot' }], 880, -27, 42, keys);
      layLine(lt, G1, [{ t: 'TREADWEAR ' }, { t: String(t.tw), k: 'treadwear' }], 880, 24, 42, keys);
      layLine(lt, G1, [{ t: 'MAX. PRESS. ' }, { t: t.mp + ' PSI', k: 'maxp' }], 800, -23, 34, keys);
      layLine(lt, G1, [{ t: 'TRACTION ' }, { t: t.tr, k: 'traction' }, { t: '   TEMPERATURE ' }, { t: t.tp, k: 'temp' }], 800, 23, 33, keys);
      if (st.snow) {
        var c = P(G1, 1094, 28), sg = mk('g', { transform: 'translate(' + pp(c) + ') rotate(28)' }, lt);
        mk('path', { d: 'M-36,20 L-10,-26 L2,-6 L12,-20 L38,20 Z', fill: '#d6d4cc' }, sg);
        for (var i = 0; i < 3; i++) mk('line', { x1: 0, y1: -1, x2: 0, y2: 17, stroke: '#1d1d21', 'stroke-width': 3, transform: 'translate(1,8) rotate(' + (i * 60) + ')' }, sg);
        if (keys.indexOf('snow') >= 0) st.parts.snow = { k: 'snow', G: G1, a0: 25.6, a1: 30.4, r0: 1070, r1: 1122, el: null, txt: 'snowflake symbol', tagR: 1052 };
      }
      /* tappable parts */
      st.hitLayer = mk('g', {}, svg);
      st.tagLayer = mk('g', {}, svg);
      keys.forEach(function (k) {
        var p = st.parts[k]; if (!p) return;
        p.hit = mk('path', { d: sectorD(G1, p.r0, p.r1, p.a0 - 0.7, p.a1 + 0.7), class: 'sw-hit', tabindex: 0, role: 'button', 'aria-label': 'Printed part: ' + p.txt + '. Press Enter to name it.' }, st.hitLayer);
        keyTap(p.hit, function () { tapPart(k); });
      });
    }

    function setChip(c, x, y) { c.pos = [x, y]; c.g.setAttribute('transform', 'translate(' + f1(x) + ',' + f1(y) + ')'); }
    function partAt(x, y) {
      var dx = x - G1.cx, dy = G1.cy - y, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy) * 180 / Math.PI, best = null, bd = 99;
      st.keys.forEach(function (k) {
        var p = st.parts[k]; if (!p || p.done) return;
        if (r < p.r0 - 18 || r > p.r1 + 18) return;
        var mid = (p.a0 + p.a1) / 2, half = (p.a1 - p.a0) / 2 + 1.4, d = Math.abs(a - mid);
        if (d <= half && d < bd) { bd = d; best = k; }
      });
      return best;
    }
    function hoverAt(x, y) {
      var k = partAt(x, y);
      st.keys.forEach(function (q) { var p = st.parts[q]; if (p && p.hit) p.hit.classList.toggle('near', q === k); });
    }
    function clearNear() { st.keys.forEach(function (q) { var p = st.parts[q]; if (p && p.hit) p.hit.classList.remove('near'); }); }
    function chipHome(c) { var from = c.pos.slice(); tween(260, function (e) { setChip(c, from[0] + (c.home[0] - from[0]) * e, from[1] + (c.home[1] - from[1]) * e); }); }
    function dropChip(c, p) {
      clearNear();
      var k = p ? partAt(p[0], p[1]) : null;
      if (!k) { chipHome(c); return; }
      tryMatch(c.k, k);
    }
    function selectChip(c) {
      if (st.sel) st.sel.g.classList.remove('sel');
      if (st.sel === c) { st.sel = null; svg.classList.remove('picking'); return chipStep(); }
      st.sel = c; c.g.classList.add('sel'); svg.classList.add('picking'); sfx.click();
      var m = 'Now tap the part of the code that is the ' + c.chip + '.';
      stepMsg(m, st.keys.filter(function (k) { return !st.parts[k].done; }).map(function (k) { return st.parts[k].hit; }));
      say('<b>' + c.chip + '</b> picked up. Now tap the part of the tire’s code it names.', '', m);
      var p = st.parts[st.keys.filter(function (k) { return !st.parts[k].done; })[0]];
      if (p && p.hit && p.hit.focus) { try { p.hit.focus({ preventScroll: true }); } catch (e) {} }
    }
    function tapPart(k) {
      if (st.phase !== 'label' || st.parts[k].done) return;
      if (st.sel) { var c = st.sel; c.g.classList.remove('sel'); st.sel = null; svg.classList.remove('picking'); tryMatch(c.k, k); return; }
      /* tire first: pick a meaning */
      st.keys.forEach(function (q) { var p = st.parts[q]; if (p.hit) p.hit.classList.toggle('near', q === k); });
      var left = st.chips.filter(function (c) { return !c.done; });
      say('What is <b>' + ui.esc(st.parts[k].txt) + '</b>? Pick its meaning below.', '', 'What is ' + st.parts[k].txt + '? Pick its meaning below.');
      buttons(left.map(function (c) { return { t: c.chip, fn: function () { clearNear(); act.innerHTML = ''; tryMatch(c.k, k); } }; })
        .concat([{ t: 'Cancel', fn: function () { clearNear(); act.innerHTML = ''; fb.innerHTML = ''; chipStep(); } }]), true);
      stepMsg('What is ' + st.parts[k].txt + '? Pick its meaning' + BELOW + '.');
    }
    function tryMatch(label, k) {
      var c = st.chips.filter(function (x) { return x.k === label; })[0], L = st.L, p = st.parts[k];
      act.innerHTML = '';
      if (label === k) {
        c.done = true; p.done = true; c.g.remove(); p.hit.classList.add('done'); p.hit.removeAttribute('tabindex');
        if (p.el) p.el.setAttribute('style', 'fill:' + c.color);
        var tw = measure(c.chip, 26, 'sw-tag'), mid = (p.a0 + p.a1) / 2, hk = tw / 2 * 180 / (Math.PI * p.tagR);
        arcText(st.tagLayer, G1, p.tagR, mid - hk, mid + hk, c.chip, 26, 'sw-tag', c.color);
        sfx.clip();
        var left = st.chips.filter(function (x) { return !x.done; }).length;
        say('<b>✓ ' + c.chip + '.</b> ' + L[k].what + (left ? '' : ' <div class="rightans">All ' + st.keys.length + ' labels are on. You can read a sidewall!</div>'), 'good');
        if (!left) {
          buttons([{ t: 'Next: How old is this tire? →', primary: true, fn: phaseAge }], true);
          stepMsg('Every label is on. Tap Next: How old is this tire?' + BELOW + '.');
        } else chipStep();
        return;
      }
      oops(); sfx.click(); chipHome(c); chipStep();
      say('<b>✗ That isn’t the ' + L[label].chip + '.</b> ' + L[k].what + ' <div class="rightans">The <b>' + L[label].chip + '</b> is ' + L[label].where + '.</div>', 'bad');
    }

    /* ================= PART 2: how old is this tire? ================= */
    function phaseAge() {
      st.phase = 'age'; st.part = 2;
      var age = pick([1, 2, 3, 4, 7, 8, 9, 10]), wk = ri(1, 52), yr = NOW - age;
      var A = st.age = { age: age, wk: wk, yr: yr, dc: pad2(wk) + String(yr).slice(2), plant: code(4), opt: code(4), stage: 'find' };
      scene('A close-up of a tire sidewall showing the DOT code ' + A.plant + ' ' + A.opt + ' ' + A.dc + ', and a calendar showing ' + NOW + '.');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#3a3f4b' }, svg);
      mk('path', { d: sectorD(G2, 2240, 2292, -26, 26), fill: '#121214' }, svg);
      for (var a = -26; a < 26; a += 0.9) mk('path', { d: sectorD(G2, 2250, 2292, a, a + 0.4), fill: '#232327' }, svg);
      mk('path', { d: sectorD(G2, 1860, 2242, -26, 26), fill: 'url(#sw-strip)' }, svg);
      mk('path', { d: sectorD(G2, 1886, 1896, -26, 26), fill: '#0b0b0d' }, svg);
      mk('path', { d: sectorD(G2, 1815, 1862, -26, 26), fill: 'url(#sw-chrome)' }, svg);
      var lt = mk('g', { filter: 'url(#sw-emb)' }, svg);
      layLine(lt, G2, [{ t: 'DOT', k: 'dotw' }, { t: ' ' }, { t: A.plant, k: 'plant' }, { t: ' ' }, { t: A.opt, k: 'opt' }, { t: '  ' }, { t: A.dc, k: 'date' }], 2010, 0, 104);
      var dp = st.parts.date;
      mk('path', { d: sectorD(G2, dp.r0 - 6, dp.r1 + 4, dp.a0 - 0.5, dp.a1 + 0.5), fill: 'none', stroke: '#d6d4cc', 'stroke-width': 5, 'stroke-linejoin': 'round', filter: 'url(#sw-emb)' }, svg);
      st.crackG = mk('g', {}, svg);
      st.hitLayer = mk('g', {}, svg);
      ['dotw', 'plant', 'opt', 'date'].forEach(function (k) {
        var p = st.parts[k];
        p.hit = mk('path', { d: sectorD(G2, p.r0, p.r1, p.a0 - 0.4, p.a1 + 0.4), class: 'sw-hit', tabindex: 0, role: 'button', 'aria-label': 'DOT code part: ' + p.txt }, st.hitLayer);
        keyTap(p.hit, function () { tapDot(k); });
      });
      svg.classList.add('picking');
      /* bottom cards */
      mk('rect', { x: 0, y: 590, width: 1600, height: 410, fill: '#1e2240' }, svg);
      var cal = mk('g', { transform: 'translate(70,630)' }, svg);
      mk('rect', { x: 0, y: 0, width: 330, height: 320, rx: 22, fill: '#fff' }, cal);
      mk('rect', { x: 0, y: 0, width: 330, height: 80, rx: 22, fill: '#e04a5f' }, cal);
      mk('rect', { x: 0, y: 50, width: 330, height: 30, fill: '#e04a5f' }, cal);
      mk('text', { x: 165, y: 56, 'text-anchor': 'middle', class: 'sw-h' }, cal).textContent = 'TODAY';
      mk('text', { x: 165, y: 220, 'text-anchor': 'middle', style: 'font:900 110px system-ui,sans-serif', fill: '#1c2030' }, cal).textContent = String(NOW);
      var tc = mk('g', { transform: 'translate(460,630)' }, svg);
      mk('rect', { x: 0, y: 0, width: 1070, height: 320, rx: 22, fill: '#2a2f5a', stroke: '#454b85', 'stroke-width': 3 }, tc);
      st.ageLines = [mk('text', { x: 36, y: 70, class: 'sw-h' }, tc), mk('text', { x: 36, y: 140, class: 'sw-h' }, tc), mk('text', { x: 36, y: 210, class: 'sw-h' }, tc), mk('text', { x: 36, y: 280, class: 'sw-s' }, tc)];
      st.ageLines[0].textContent = 'Tread depth: 9/32″ (looks almost new)';
      st.ageLines[1].textContent = 'Made: ?';
      st.ageLines[2].textContent = 'Age: ?';
      st.ageLines[3].textContent = 'Tip: the DOT date is always the LAST 4 digits of the DOT code.';
      st.fx = mk('g', {}, svg);
      buttons([]);
      stepMsg('Tap the 4 digits on the tire that tell when it was made.', ['dotw', 'plant', 'opt', 'date'].map(function (k) { return st.parts[k].hit; }));
      say('<b>How old is this tire?</b> Tires age even when they sit unused. Tap the 4 digits on the sidewall that tell when it was made.', '');
    }
    function tapDot(k) {
      var A = st.age; if (A.stage !== 'find') return;
      if (k === 'date') {
        A.stage = 'read'; svg.classList.remove('picking'); sfx.clip();
        st.parts.date.el.setAttribute('style', 'fill:#ffe14d');
        ['dotw', 'plant', 'opt', 'date'].forEach(function (q) { st.parts[q].hit.classList.add('done'); st.parts[q].hit.removeAttribute('tabindex'); });
        askRead();
        return stepMsg('What does ' + A.dc + ' mean? Pick an answer' + BELOW + '.');
      }
      oops(); sfx.click();
      var why = { dotw: '“DOT” just means the tire meets U.S. Department of Transportation rules.',
        plant: 'Those first letters and numbers are the <b>factory code</b> and the <b>size code</b>, not the date.',
        opt: 'That group is the maker’s own code for the tire type or batch, not the date.' }[k];
      say('<b>✗ Not the date.</b> ' + why + ' <div class="rightans">The date is the <b>last 4 digits</b> of the DOT code, often inside a little oval.</div>', 'bad');
    }
    function askRead() {
      var A = st.age, yy = parseInt(A.dc.slice(2), 10), opts = [
        { t: 'Made in week ' + A.wk + ' of ' + A.yr, ok: true },
        { t: 'Expires in week ' + A.wk + ' of ' + A.yr, why: 'Tires don’t print an expiration date. These 4 digits tell when it was <b>made</b>.' },
        { t: 'It’s the model number ' + A.dc, why: 'It’s not a model number. The last 4 digits of the DOT code are the date it was made.' }
      ];
      if (yy !== A.wk && yy >= 1 && yy <= 52) opts.push({ t: 'Made in week ' + yy + ' of 20' + A.dc.slice(0, 2), why: 'The <b>week comes first</b> and the <b>year comes last</b>.' });
      say('<b>✓ Found it.</b> The date is the last 4 digits of the DOT code. <b>' + A.dc + '</b>: what does it mean?', '');
      buttons(shuffle(opts).map(function (o) {
        return { t: o.t, fn: function () {
          if (o.ok) {
            sfx.clip(); st.ageLines[1].textContent = 'Made: week ' + A.wk + ' of ' + A.yr;
            say('<b>✓ Right.</b> The first 2 digits are the week (' + A.dc.slice(0, 2) + '), and the last 2 are the year (' + A.dc.slice(2) + ' = ' + A.yr + ').', 'good');
            A.stage = 'age'; return later(500, askAge);
          }
          oops(); sfx.click();
          say('<b>✗ Not quite.</b> ' + o.why + ' <div class="rightans">' + A.dc + ' = week ' + A.wk + ' of ' + A.yr + '.</div>', 'bad');
        } };
      }), true);
    }
    function askAge() {
      var A = st.age, n = A.age, set = [n];
      [n + 2, n - 2, n + 4, n + 3].forEach(function (v) { if (v >= 0 && set.length < 4 && set.indexOf(v) < 0) set.push(v); });
      sayMore('It was made in ' + A.yr + '. Today it is ' + NOW + '. <b>About how old is it?</b>');
      buttons(shuffle(set).map(function (v) {
        return { t: v + (v === 1 ? ' year old' : ' years old'), fn: function () {
          if (v === n) {
            sfx.clip(); st.ageLines[2].textContent = 'Age: about ' + n + (n === 1 ? ' year' : ' years');
            say('<b>✓ Right.</b> ' + NOW + ' − ' + A.yr + ' = about ' + n + (n === 1 ? ' year' : ' years') + ' old.', 'good');
            A.stage = 'keep'; A.fresh = false; return later(500, askKeep);
          }
          oops(); sfx.click();
          stepMsg('About how old is the tire today? Pick an answer' + BELOW + '.'); say('<b>✗ Not quite.</b> Subtract the year it was made from this year. <div class="rightans">' + NOW + ' − ' + A.yr + ' = about ' + n + (n === 1 ? ' year' : ' years') + ' old.</div>', 'bad');
        } };
      }), true);
      stepMsg('About how old is the tire today? Pick an answer' + BELOW + '.');
    }
    function askKeep() {
      var A = st.age, old = A.age >= 6;

      (st.age.fresh ? say : sayMore)('The tread is deep (9/32″), and it is about <b>' + A.age + (A.age === 1 ? ' year' : ' years') + ' old</b>. Keep it on the car, or replace it?');
      buttons([
        { t: '🚗 Keep it on the car', fn: function () {
          if (!old) { sfx.clip(); say('<b>✓ Right. Keep it.</b> It is only about ' + A.age + (A.age === 1 ? ' year' : ' years') + ' old with deep tread. Keep checking the air and tread.', 'good'); return ageDone(); }
          blowout();
        } },
        { t: '🔧 Replace it', fn: function () {
          if (old) { sfx.clip(); say('<b>✓ Right. Replace it.</b> Rubber dries out and cracks with age, even when the tread looks new. At about ' + A.age + ' years old, it is too old to trust.', 'good'); return ageDone(); }
          oops(); sfx.click();
          stepMsg('Keep this tire, or replace it? Pick' + BELOW + '.'); say('<b>✗ That wastes money.</b> It is only about ' + A.age + (A.age === 1 ? ' year' : ' years') + ' old, and the tread is deep. <div class="rightans">Replace a tire when it is about <b>6 years or older</b>, or when the tread is down to <b>2/32″</b>.</div>', 'bad');
        } }
      ], true);
      stepMsg('The tread looks great. Keep this tire, or replace it? Pick' + BELOW + '.');
    }
    function blowout() {
      var A = st.age; st.busy = true; oops(); act.innerHTML = ''; stepMsg('Watch what happens.');
      /* cracks spread across the old rubber, then it lets go */
      for (var i = 0; i < 9; i++) {
        var x = 120 + i * 160 + Math.random() * 60, y = 250 + Math.random() * 200, d = 'M' + f1(x) + ',' + f1(y);
        for (var j = 0; j < 6; j++) { x += 18 + Math.random() * 26; y += (Math.random() - 0.5) * 40; d += ' L' + f1(x) + ',' + f1(y); }
        var c = mk('path', { d: d, fill: 'none', stroke: '#6b6b72', 'stroke-width': 4, 'stroke-linecap': 'round' }, st.crackG);
        if (!RM && c.animate) c.animate([{ strokeDasharray: '0 400' }, { strokeDasharray: '400 0' }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
      }
      say('<b>Cracks…</b> the old rubber is splitting.', 'bad', 'Cracks. The old rubber is splitting.');
      later(800, function () {
        sfx.boom(); F.explode(svg, st.fx, 800, 330, false); bangText('BLOWOUT!');
        later(900, function () {
          fb.innerHTML = '<div class="msg bad boommsg"><b>💥 Blowout on the highway!</b> At about ' + A.age + ' years old, the rubber had dried out and cracked inside, even with deep tread. Old tires can come apart at highway speed. <div class="rightans">Replace tires that are about <b>6 years or older</b>, even if the tread looks good.</div></div>' +
            ui.sayBtn('Blowout on the highway! At about ' + A.age + ' years old, the rubber had dried out and cracked inside, even with deep tread. Old tires can come apart at highway speed. Replace tires that are about 6 years or older, even if the tread looks good.', 'Read why');
          buttons([{ t: 'Try again', primary: true, always: true, fn: function () { st.crackG.innerHTML = ''; st.fx.innerHTML = ''; st.busy = false; st.age.fresh = true; askKeep(); } }], true);
          stepMsg('Read why, then tap Try again' + BELOW + '.');
        });
      });
    }
    function bangText(w) { var all = st.fx.querySelectorAll('.boomtxt'), t = all[all.length - 1]; if (t) t.textContent = w; }
    function ageDone() {
      st.age.stage = 'done';
      buttons([{ t: 'Next: Which tire fits? →', primary: true, fn: phaseFit }], true);
      stepMsg('Nice dating! Tap Next: Which tire fits?' + BELOW + '.');
    }

    /* ================= PART 3: which tire fits this car? ================= */
    function OD(t) { return t.d * 25.4 + 2 * t.w * t.a / 100; }
    function drawPlacard(parent, x, y, s, car) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ') scale(' + s + ')' }, parent), sz = sizeStr(car);
      mk('rect', { x: 0, y: 0, width: 620, height: 300, rx: 10, fill: '#fbfaf3', stroke: '#9a9a90', 'stroke-width': 3 }, g);
      mk('rect', { x: 0, y: 0, width: 620, height: 52, rx: 10, fill: '#f2d43c' }, g);
      mk('rect', { x: 0, y: 40, width: 620, height: 12, fill: '#f2d43c' }, g);
      mk('text', { x: 310, y: 36, 'text-anchor': 'middle', class: 'sw-pl', style: 'font-size:27px;font-weight:800' }, g).textContent = 'TIRE AND LOADING INFORMATION';
      mk('text', { x: 20, y: 84, class: 'sw-pl', style: 'font-size:19px' }, g).textContent = 'Seating capacity: Total 5   Front 2   Rear 3';
      mk('rect', { x: 14, y: 100, width: 592, height: 40, fill: '#e7e5da' }, g);
      [['TIRE', 26], ['SIZE', 150], ['COLD TIRE PRESSURE', 390]].forEach(function (h) { mk('text', { x: h[1], y: 127, class: 'sw-pl', style: 'font-size:18px;font-weight:800' }, g).textContent = h[0]; });
      ['FRONT', 'REAR'].forEach(function (r, i) {
        var yy = 180 + i * 50;
        mk('text', { x: 26, y: yy, class: 'sw-pl', style: 'font-size:24px;font-weight:700' }, g).textContent = r;
        mk('text', { x: 150, y: yy, class: 'sw-pl', style: 'font-size:32px;font-weight:800' }, g).textContent = sz;
        mk('text', { x: 390, y: yy, class: 'sw-pl', style: 'font-size:32px;font-weight:800' }, g).textContent = car.psi + ' PSI';
      });
      mk('line', { x1: 14, y1: 245, x2: 606, y2: 245, stroke: '#c9c7bb', 'stroke-width': 2 }, g);
      mk('text', { x: 20, y: 280, class: 'sw-pl', style: 'font-size:18px' }, g).textContent = 'See owner’s manual for more information.';
      return g;
    }
    function drawTireAt(g, R, t, hole) {
      var rim = R * (t.d * 25.4) / OD(t);
      function ring(r0, r1) { return 'M' + (-r1) + ',0 a' + r1 + ',' + r1 + ' 0 1,0 ' + (2 * r1) + ',0 a' + r1 + ',' + r1 + ' 0 1,0 ' + (-2 * r1) + ',0 M' + (-r0) + ',0 a' + r0 + ',' + r0 + ' 0 1,0 ' + (2 * r0) + ',0 a' + r0 + ',' + r0 + ' 0 1,0 ' + (-2 * r0) + ',0 Z'; }
      mk('path', { d: ring(R * 0.92, R), fill: '#121214', 'fill-rule': 'evenodd' }, g);
      for (var a = 0; a < 360; a += 12) mk('path', { d: sectorD({ cx: 0, cy: 0 }, R * 0.93, R, a, a + 5), fill: '#26262b' }, g);
      mk('path', { d: ring(rim, R * 0.93), fill: 'url(#sw-rubb)', 'fill-rule': 'evenodd' }, g);
      mk('circle', { cx: 0, cy: 0, r: rim + 6, fill: 'none', stroke: '#3a3a40', 'stroke-width': 5 }, g);
      if (hole !== 'none') mk('circle', { cx: 0, cy: 0, r: rim, fill: hole }, g);
      return rim;
    }
    function phaseFit() {
      st.phase = 'fit'; st.part = 3;
      var s = pick(SIZES), car = st.car = { w: s[0], a: s[1], d: s[2], psi: ri(30, 36), mp: pick(MAXP) };
      var R0 = OD(car), opts = [{ w: car.w, a: car.a, d: car.d, kind: 'ok' }];
      var a2 = car.a + pick(car.a >= 65 ? [-5, -10] : [5, 10, -5]);
      opts.push({ w: car.w, a: a2, d: car.d, kind: a2 > car.a ? 'tall' : 'short' });
      var d2 = car.d + pick(car.d <= 15 ? [1] : car.d >= 19 ? [-1] : [1, -1]);
      opts.push({ w: car.w, a: car.a, d: d2, kind: 'rim' });
      var w2 = car.w + pick([10, 20, -10]);
      opts.push({ w: w2, a: car.a, d: car.d, kind: w2 > car.w ? 'wide' : 'narrow' });
      opts = shuffle(opts);
      scene('A door sticker that lists the tire size ' + sizeStr(car) + ', a car missing its rear tire, and a rack of 4 tires with size tags.');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#dfe3e9' }, svg);
      mk('text', { x: 30, y: 40, class: 'sw-dks' }, svg).textContent = 'Inside the driver’s door:';
      drawPlacard(svg, 30, 56, 1, car);
      /* the car, facing left, with the rear wheel off */
      var HX = 1330, HY = 452, FX = 870;
      st.hub = [HX, HY];
      var body = mk('g', {}, svg);
      mk('path', { d: 'M700,520 L700,430 Q706,384 780,372 L880,360 L968,252 Q984,226 1018,224 L1296,224 Q1336,226 1366,262 L1438,352 L1548,364 Q1590,372 1590,424 L1590,520 Z', fill: '#3d6fb6', stroke: '#1f3c66', 'stroke-width': 5 }, body);
      mk('path', { d: 'M900,356 L980,262 Q992,246 1016,246 L1130,246 L1130,356 Z', fill: '#a8cbec' }, body);
      mk('path', { d: 'M1150,356 L1150,246 L1290,246 Q1320,248 1344,276 L1404,356 Z', fill: '#a8cbec' }, body);
      mk('line', { x1: 1140, y1: 246, x2: 1140, y2: 516, stroke: '#1f3c66', 'stroke-width': 4 }, body);
      mk('rect', { x: 1060, y: 380, width: 50, height: 12, rx: 6, fill: '#1f3c66' }, body);
      mk('rect', { x: 704, y: 404, width: 30, height: 26, rx: 6, fill: '#ffe9a8' }, body);
      mk('rect', { x: 1568, y: 396, width: 22, height: 30, rx: 5, fill: '#d2384b' }, body);
      [FX, HX].forEach(function (x) { mk('circle', { cx: x, cy: HY, r: 128, fill: '#17181c' }, body); });
      mk('rect', { x: 690, y: 520, width: 910, height: 60, fill: '#dfe3e9' }, body);
      mk('rect', { x: 690, y: 560, width: 910, height: 14, fill: '#b5bbc6' }, svg);
      /* jack stand under the rear */
      mk('path', { d: 'M1440,560 L1468,470 L1496,560 Z', fill: 'none', stroke: '#c0392b', 'stroke-width': 10 }, svg);
      mk('rect', { x: 1452, y: 498, width: 32, height: 26, fill: '#c0392b' }, svg);
      /* front tire already on */
      var ft = mk('g', { transform: 'translate(' + FX + ',' + HY + ')' }, svg), rr = drawTireAt(ft, 108, car, 'url(#sw-chrome)');
      mk('circle', { cx: 0, cy: 0, r: rr * 0.3, fill: '#7c838d' }, ft);
      /* empty hub */
      var hub = mk('g', { transform: 'translate(' + HX + ',' + HY + ')' }, svg);
      mk('circle', { cx: 0, cy: 0, r: 70, fill: '#8a8f97', stroke: '#5b6068', 'stroke-width': 6 }, hub);
      mk('circle', { cx: 0, cy: 0, r: 24, fill: '#5b6068' }, hub);
      for (var i = 0; i < 5; i++) { var an = i * 72 * Math.PI / 180; mk('circle', { cx: f1(Math.sin(an) * 44), cy: f1(-Math.cos(an) * 44), r: 7, fill: '#e9ecef' }, hub); }
      st.ring = mk('circle', { cx: HX, cy: HY, r: 112, fill: 'rgba(255,225,77,.12)', stroke: '#e0a800', 'stroke-width': 5, 'stroke-dasharray': '14 10', class: 'sw-pulse' }, svg);
      st.mount = mk('g', {}, svg);
      st.bubble = mk('g', {}, svg);
      /* the rack */
      mk('rect', { x: 0, y: 600, width: 1600, height: 400, fill: '#c3c9d3' }, svg);
      mk('rect', { x: 0, y: 872, width: 1600, height: 18, fill: '#7d8590' }, svg);
      mk('text', { x: 24, y: 636, class: 'sw-dks' }, svg).textContent = 'Tire rack: drag the right tire onto the car (or tap it)';
      st.fx = mk('g', {}, svg);
      st.rack = opts.map(function (o, i) {
        var x = 220 + i * 386, y = 762, R = 108 * OD(o) / R0;
        o.home = [x, y]; o.pos = [x, y]; o.R = R;
        o.g = mk('g', { class: 'sw-tire', tabindex: 0, role: 'button', 'aria-label': 'Tire with tag ' + sizeStr(o) + '. Press Enter to put it on the car.' }, svg);
        st.fx.parentNode.insertBefore(o.g, st.fx);
        mk('circle', { cx: 0, cy: 0, r: R, fill: 'transparent' }, o.g);
        drawTireAt(o.g, R, o, 'none');
        o.tagEls = [mk('line', { x1: 0, y1: R * 0.9, x2: 0, y2: R + 34, stroke: '#555', 'stroke-width': 3 }, o.g),
          mk('rect', { class: 'sw-tagbox', x: -150, y: R + 30, width: 300, height: 64, rx: 10, fill: '#fff', stroke: '#9aa1ab', 'stroke-width': 3 }, o.g),
          mk('text', { x: 0, y: R + 74, 'text-anchor': 'middle', class: 'sw-dk' }, o.g)];
        o.tagEls[2].textContent = sizeStr(o);
        setTire(o, x, y);
        dragify(o.g, function () { return o.pos; }, function (x2, y2) { setTire(o, x2, y2); }, function (p) { dropTire(o, p); }, function () { tryFit(o); });
        return o;
      });
      st.fitDone = false;
      buttons([]);
      rackStep();
      say('The car needs a new rear tire. Read the size on the <b>door sticker</b>, then drag the matching tire from the rack onto the car.', '', 'The car needs a new rear tire. Read the size on the door sticker, then drag the matching tire from the rack onto the car.');
    }
    function setTire(o, x, y) { o.pos = [x, y]; o.g.setAttribute('transform', 'translate(' + f1(x) + ',' + f1(y) + ')'); }
    function tireHome(o, cb) { var f = o.pos.slice(); tween(320, function (e) { setTire(o, f[0] + (o.home[0] - f[0]) * e, f[1] + (o.home[1] - f[1]) * e); }, cb); }
    function dropTire(o, p) {
      if (!st.fitDone && p && Math.hypot(p[0] - st.hub[0], p[1] - st.hub[1]) < 190) return tryFit(o, true);
      tireHome(o);
    }
    function tryFit(o, dropped) {
      if (st.fitDone || st.busy) return;
      st.busy = true;
      var f = o.pos.slice(), h = st.hub;
      tween(dropped ? 160 : 420, function (e) { setTire(o, f[0] + (h[0] - f[0]) * e, f[1] + (h[1] - f[1]) * e); }, function () { landed(o); });
    }
    function bubble(txt) {
      st.bubble.innerHTML = '';
      var w = measure(txt, 28, 'sw-dk') + 40;
      mk('rect', { x: st.hub[0] - w / 2, y: 120, width: w, height: 54, rx: 27, fill: '#fff4c2', stroke: '#c79100', 'stroke-width': 3 }, st.bubble);
      mk('text', { x: st.hub[0], y: 157, 'text-anchor': 'middle', class: 'sw-dk', style: 'font-size:28px' }, st.bubble).textContent = txt;
    }
    function landed(o) {
      var car = st.car, want = sizeStr(car), got = sizeStr(o), right = '<div class="rightans">Match <b>every</b> number to the door sticker: <b>' + want + '</b>.</div>';
      if (o.kind === 'ok') {
        st.fitDone = true; st.busy = false; sfx.clip(); st.ring.remove();
        o.g.__locked = true; o.g.removeAttribute('tabindex'); o.tagEls.forEach(function (e) { e.remove(); });
        for (var i = 0; i < 5; i++) { var an = i * 72 * Math.PI / 180; mk('circle', { cx: f1(Math.sin(an) * 44), cy: f1(-Math.cos(an) * 44), r: 11, fill: '#d9dde2', stroke: '#6b7079', 'stroke-width': 3 }, o.g); }
        say('<b>✓ It fits.</b> ' + got + ' matches the door sticker exactly: same width (' + car.w + '), same aspect ratio (' + car.a + '), radial, same ' + car.d + '-inch rim.', 'good');
        buttons([{ t: 'Next: Fill it right →', primary: true, fn: phaseFill }], true);
        return stepMsg('It fits! Tap Next: Fill it right' + BELOW + '.');
      }
      oops(); o.g.classList.add('tried');
      var why;
      if (o.kind === 'rim') {
        sfx.click(); bubble('CLUNK! It won’t go on.');
        why = '<b>✗ That tire won’t go on.</b> It is ' + (o.d === 18 || o.d === 11 ? 'an' : 'a') + ' <b>' + o.d + '-inch</b> tire, and this car’s wheels are <b>' + car.d + ' inches</b> (the number after the R). The tire’s bead has to match the rim size exactly, or it can’t seal.';
      } else if (o.kind === 'tall' || o.kind === 'wide') {
        F.sparks(st.fx, st.hub[0] + (o.kind === 'wide' ? -40 : 0), st.hub[1] - 118, 14); sfx.spark(); bubble('SCRAPE! It rubs.');
        var wrap = svg.closest('.simwrap'); if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
        why = o.kind === 'tall'
          ? '<b>✗ Too tall.</b> The <b>' + o.a + '</b> means a taller sidewall than the <b>' + car.a + '</b> on the sticker, so the whole tire is bigger. It can rub the fender, and the speedometer reads wrong.'
          : '<b>✗ Too wide.</b> It is <b>' + o.w + ' mm</b> wide, ' + (o.w - car.w) + ' mm wider than the <b>' + car.w + '</b> on the sticker. It can rub, and it won’t match the other tires.';
      } else {
        sfx.click(); bubble(o.kind === 'short' ? 'Speedometer is off!' : 'Doesn’t match the others!');
        why = o.kind === 'short'
          ? '<b>✗ Too short.</b> The <b>' + o.a + '</b> means a shorter sidewall than the <b>' + car.a + '</b> on the sticker, so the tire is smaller. The speedometer reads wrong and the car sits lower.'
          : '<b>✗ Too narrow.</b> It is <b>' + o.w + ' mm</b> wide, not the <b>' + car.w + '</b> on the sticker. Less grip, and it won’t match the other tires.';
      }
      say(why + ' ' + right, 'bad');
      stepMsg('Read why it doesn’t fit.');
      later(1100, function () { st.bubble.innerHTML = ''; st.busy = false; tireHome(o); rackStep(); });
    }

    /* ================= PART 4: fill it right ================= */
    function phaseFill() {
      st.phase = 'fill'; st.part = 4;
      var car = st.car, F4 = st.fill = { door: car.psi, max: car.mp[0], kpa: car.mp[1], cur: ri(18, 23), set: 0, stage: 'when', burst: false };
      F4.set = F4.cur;
      scene('The door sticker says ' + F4.door + ' PSI. The tire sidewall says MAX. PRESS. ' + F4.max + ' PSI. A tire, its tread on the road, and an air inflator dial.');
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#dfe3e9' }, svg);
      mk('text', { x: 30, y: 40, class: 'sw-dks' }, svg).textContent = 'Inside the driver’s door:';
      drawPlacard(svg, 30, 54, 0.8, car);
      mk('text', { x: 30, y: 340, class: 'sw-dks' }, svg).textContent = 'On the tire’s sidewall:';
      var sw = mk('g', { transform: 'translate(30,356)' }, svg);
      mk('rect', { x: 0, y: 0, width: 496, height: 170, rx: 16, fill: 'url(#sw-strip)' }, sw);
      var swl = mk('g', { filter: 'url(#sw-emb)' }, sw);
      mk('text', { x: 248, y: 70, 'text-anchor': 'middle', class: 'sw-let', 'font-size': 30 }, swl).textContent = 'MAX. LOAD ' + pick(LOADS)[1] + ' LBS';
      mk('text', { x: 248, y: 126, 'text-anchor': 'middle', class: 'sw-let', 'font-size': 36 }, swl).textContent = 'MAX. PRESS. ' + F4.max + ' PSI';
      /* tire on the road */
      mk('rect', { x: 560, y: 40, width: 500, height: 520, rx: 16, fill: '#f4f2ef', stroke: '#b9bec8', 'stroke-width': 2 }, svg);
      mk('text', { x: 580, y: 76, class: 'sw-dks' }, svg).textContent = 'The tire';
      mk('rect', { x: 562, y: 500, width: 496, height: 58, fill: '#6b6f78' }, svg);
      st.tireG = mk('g', {}, svg);
      mk('rect', { x: 560, y: 590, width: 500, height: 390, rx: 16, fill: '#f4f2ef', stroke: '#b9bec8', 'stroke-width': 2 }, svg);
      mk('text', { x: 580, y: 626, class: 'sw-dks' }, svg).textContent = 'Tread touching the road (from below)';
      st.patchG = mk('g', {}, svg);
      st.patchT = mk('text', { x: 810, y: 960, 'text-anchor': 'middle', class: 'sw-dks' }, svg);
      /* inflator dial */
      mk('rect', { x: 1090, y: 40, width: 480, height: 940, rx: 16, fill: '#2a2f5a' }, svg);
      mk('text', { x: 1330, y: 86, 'text-anchor': 'middle', class: 'sw-h' }, svg).textContent = 'Air inflator';
      var DC = [1330, 340], DR = 200;
      st.dial = mk('g', { class: 'sw-dial', tabindex: 0, role: 'slider', 'aria-label': 'Inflator: set the air pressure', 'aria-valuemin': 0, 'aria-valuemax': 60 }, svg);
      mk('circle', { class: 'sw-dialrim', cx: DC[0], cy: DC[1], r: DR + 14, fill: '#1a1d38', stroke: '#9aa1ab', 'stroke-width': 8 }, st.dial);
      mk('circle', { cx: DC[0], cy: DC[1], r: DR, fill: '#fbfaf3' }, st.dial);
      for (var v = 0; v <= 60; v += 2) {
        var ang = -135 + v / 60 * 270, big = v % 10 === 0, p0 = P({ cx: DC[0], cy: DC[1] }, DR - (big ? 30 : 16), ang), p1 = P({ cx: DC[0], cy: DC[1] }, DR - 4, ang);
        mk('line', { x1: f1(p0[0]), y1: f1(p0[1]), x2: f1(p1[0]), y2: f1(p1[1]), stroke: '#1c2030', 'stroke-width': big ? 5 : 2 }, st.dial);
        if (big) { var pl = P({ cx: DC[0], cy: DC[1] }, DR - 58, ang); mk('text', { x: f1(pl[0]), y: f1(pl[1] + 10), 'text-anchor': 'middle', class: 'sw-dk', style: 'font-size:28px' }, st.dial).textContent = v; }
      }
      mk('text', { x: DC[0], y: DC[1] + 90, 'text-anchor': 'middle', class: 'sw-dks' }, st.dial).textContent = 'PSI';
      st.setMark = mk('path', { d: 'M0,' + (-DR - 2) + ' L-16,' + (-DR - 30) + ' L16,' + (-DR - 30) + ' Z', fill: '#ffcf33', stroke: '#7a5b00', 'stroke-width': 3 }, st.dial);
      st.needle = mk('g', {}, st.dial);
      mk('path', { d: 'M-8,0 L0,' + (-DR + 30) + ' L8,0 Z', fill: '#d2384b' }, st.needle);
      mk('circle', { cx: 0, cy: 0, r: 16, fill: '#1c2030' }, st.needle);
      st.DC = DC;
      st.ro1 = mk('text', { x: 1330, y: 640, 'text-anchor': 'middle', class: 'sw-h' }, svg);
      st.ro2 = mk('text', { x: 1330, y: 690, 'text-anchor': 'middle', class: 'sw-s' }, svg);
      mk('text', { x: 1330, y: 760, 'text-anchor': 'middle', class: 'sw-s' }, svg).textContent = 'Drag the yellow marker, or use the';
      mk('text', { x: 1330, y: 790, 'text-anchor': 'middle', class: 'sw-s' }, svg).textContent = '− and + buttons (arrow keys work too).';
      st.fx = mk('g', {}, svg);
      /* dial: drag to set, arrows to nudge */
      var dragging = false;
      function setFromEv(ev) { var p = toSvg(ev), a = Math.atan2(p.x - DC[0], DC[1] - p.y) * 180 / Math.PI; a = Math.max(-135, Math.min(135, a)); setTarget(Math.round((a + 135) / 270 * 60)); }
      st.dial.addEventListener('pointerdown', function (ev) { if (st.busy || F4.stage !== 'set') return; ev.preventDefault(); dragging = true; try { st.dial.setPointerCapture(ev.pointerId); } catch (e) {} setFromEv(ev); });
      st.dial.addEventListener('pointermove', function (ev) { if (dragging) setFromEv(ev); });
      st.dial.addEventListener('pointerup', function () { dragging = false; });
      st.dial.addEventListener('pointercancel', function () { dragging = false; });
      st.dial.addEventListener('keydown', function (e) {
        if (st.busy || F4.stage !== 'set') return;
        var d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
        if (d) { e.preventDefault(); setTarget(F4.set + d); } else if (e.key === 'Enter') { e.preventDefault(); doFill(); }
      });
      showNeedle(F4.cur); setTarget(F4.cur); drawFillTire(F4.cur);
      say('This tire is low. Before you fill it: <b>when</b> should you check and fill tire pressure?', '');
      buttons(shuffle([
        { t: 'When the tires are cold (before driving)', fn: function () { sfx.clip(); say('<b>✓ Right. Check cold.</b> Driving warms the air inside and raises the pressure, so a hot reading looks too high.', 'good'); later(500, startSet); } },
        { t: 'Right after a long drive (tires warm)', fn: function () { oops(); sfx.click(); say('<b>✗ Not when they’re warm.</b> Driving heats the air and raises the pressure a few PSI, so a hot reading looks too high and you’d fill too little. <div class="rightans">Check and fill when the tires are <b>cold</b>, before driving.</div>', 'bad'); later(400, startSet); } }
      ]), true);
      stepMsg('When should you check and fill tire pressure? Pick' + BELOW + '.');
    }
    function startSet() {
      var F4 = st.fill; F4.stage = 'set';
      buttons([
        { t: '−', fn: function () { setTarget(F4.set - 1); } },
        { t: '+', fn: function () { setTarget(F4.set + 1); } },
        { t: '💨 Fill to ' + F4.set + ' PSI', primary: true, fn: doFill }
      ]);
      act.lastChild.className = 'btn primary sw-fillbtn';
      setTarget(F4.set);
      stepMsg('Set the yellow marker to the right PSI. Then tap Fill' + BELOW + '.', [st.dial]);
      if (st.dial.focus) { try { st.dial.focus({ preventScroll: true }); } catch (e) {} }
    }
    function setTarget(v) {
      var F4 = st.fill; F4.set = Math.max(0, Math.min(60, v));
      st.setMark.setAttribute('transform', 'translate(' + st.DC[0] + ',' + st.DC[1] + ') rotate(' + f1(-135 + F4.set / 60 * 270) + ')');
      st.dial.setAttribute('aria-valuenow', F4.set);
      st.ro1.textContent = 'Set to: ' + F4.set + ' PSI';
      var fbBtn = act.querySelector('.sw-fillbtn'); if (fbBtn) fbBtn.textContent = '💨 Fill to ' + F4.set + ' PSI';
    }
    function showNeedle(v) {
      st.needle.setAttribute('transform', 'translate(' + st.DC[0] + ',' + st.DC[1] + ') rotate(' + f1(-135 + Math.min(62, v) / 60 * 270) + ')');
      st.ro2.textContent = 'In the tire now: ' + Math.round(v) + ' PSI';
    }
    function drawFillTire(p) {
      var F4 = st.fill, D = F4.door, g = st.tireG; g.innerHTML = '';
      var flat = p < D ? 10 + (D - p) * 2.4 : Math.max(2, 10 - (p - D) * 0.7), R = 190, cx = 810, road = 500;
      var swell = p > D ? Math.min(14, (p - D) * 0.8) : 0;
      var cl = 'sw-tc' + (++pid);
      mk('clipPath', { id: cl }, defs).innerHTML = '<rect x="560" y="40" width="500" height="' + (road - 40) + '"/>';
      var tg = mk('g', { 'clip-path': 'url(#' + cl + ')' }, g), cy = road - R + flat;
      mk('ellipse', { cx: cx, cy: cy, rx: R + swell * 0.6, ry: R + swell, fill: '#121214' }, tg);
      for (var a = 0; a < 360; a += 10) mk('path', { d: sectorD({ cx: cx, cy: cy }, R * 0.92, R, a, a + 4), fill: '#26262b' }, tg);
      mk('circle', { cx: cx, cy: cy, r: R * 0.9, fill: 'url(#sw-rubb)' }, tg);
      mk('circle', { cx: cx, cy: cy, r: R * 0.56, fill: 'url(#sw-chrome)' }, tg);
      mk('circle', { cx: cx, cy: cy, r: R * 0.2, fill: '#7c838d' }, tg);
      if (p < D - 4) { mk('ellipse', { cx: cx - R + 6, cy: road - 20, rx: 16, ry: 26, fill: '#121214' }, g); mk('ellipse', { cx: cx + R - 6, cy: road - 20, rx: 16, ry: 26, fill: '#121214' }, g); }
      /* contact patch from below: 5 lanes across the tread */
      var pg = st.patchG; pg.innerHTML = '';
      var chord = 2 * Math.sqrt(Math.max(0, R * R - (R - flat) * (R - flat))), L = Math.max(30, Math.min(300, chord * 1.1)), d = (p - D) / D;
      for (var l = 0; l < 5; l++) {
        var x = Math.abs(l - 2) / 2, w = d >= 0 ? 1 - Math.min(1, d * 3.2) * x : 1 - Math.min(1, -d * 3.2) * (1 - x) * 0.85;
        var shade = Math.round(225 - w * 200), col = 'rgb(' + shade + ',' + shade + ',' + (shade + 4) + ')';
        mk('rect', { x: 635 + l * 70, y: 790 - L / 2, width: 62, height: L, rx: 8, fill: col }, pg);
      }
      mk('rect', { x: 630, y: 790 - L / 2 - 6, width: 360, height: L + 12, rx: 14, fill: 'none', stroke: '#9aa1ab', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, pg);
      st.patchT.textContent = Math.abs(p - D) < 0.5 ? 'Even contact: full grip' : p > D ? 'Only the center touches: less grip' : 'Edges carry the load: tire flexes and heats up';
    }
    function doFill() {
      var F4 = st.fill; if (F4.stage !== 'set' || st.busy) return;
      st.busy = true; act.innerHTML = '';
      var from = F4.cur, to = F4.set;
      if (to !== from) F.noise(1.1, 0.12, to > from ? 3000 : 1800);
      stepMsg(to > from ? 'Filling. Watch the tire.' : to < from ? 'Letting air out. Watch the tire.' : 'Checking. Watch the gauge.');
      var burst = to > F4.max + 3;
      tween(1200, function (e) {
        var v = from + ((burst ? F4.max + 6 : to) - from) * e; showNeedle(v); drawFillTire(v);
      }, function () {
        if (burst) return pop();
        F4.cur = to; judge();
      });
    }
    function pop() {
      var F4 = st.fill; oops(); sfx.boom();
      F.explode(svg, st.fx, 810, 320, false); bangText('BANG!');
      st.tireG.innerHTML = ''; showNeedle(0);
      later(900, function () {
        fb.innerHTML = '<div class="msg bad boommsg"><b>💥 The tire burst!</b> You went way past the sidewall maximum (' + F4.max + ' PSI). Too much air can blow a tire apart. <div class="rightans">Fill to the <b>door sticker</b>: <b>' + F4.door + ' PSI</b>. The sidewall number is only the most it can hold.</div></div>' +
          ui.sayBtn('The tire burst! You went way past the sidewall maximum of ' + F4.max + ' PSI. Too much air can blow a tire apart. Fill to the door sticker: ' + F4.door + ' PSI. The sidewall number is only the most it can hold.', 'Read why');
        buttons([{ t: 'Try again (new tire)', primary: true, always: true, fn: function () { st.fx.innerHTML = ''; F4.cur = ri(18, 23); showNeedle(F4.cur); drawFillTire(F4.cur); st.busy = false; startSet(); } }], true);
        stepMsg('Read why, then tap Try again' + BELOW + '.');
      });
    }
    function judge() {
      var F4 = st.fill, p = F4.cur;
      st.busy = false;
      if (p === F4.door) {
        sfx.clip(); F4.stage = 'done';
        say('<b>✓ Perfect: ' + p + ' PSI.</b> That is the pressure on the door sticker, and the whole tread touches the road. The ' + F4.max + ' PSI on the sidewall is only the most the tire can hold.', 'good');
        buttons([{ t: 'See my results →', primary: true, fn: finish }], true);
        return stepMsg('Filled right! Tap See my results' + BELOW + '.');
      }
      oops(); sfx.click();
      var right = '<div class="rightans">Fill to the <b>door sticker</b>: <b>' + F4.door + ' PSI</b>. Use the − and + buttons, then Fill again.</div>', why;
      if (p === F4.max) why = '<b>✗ ' + p + ' PSI is the sidewall MAXIMUM, not the fill pressure.</b> At the max, the tire is too hard: only the center touches the road, so you get less grip, a bumpy ride, and the center wears out.';
      else if (p > F4.door) why = '<b>✗ Too much air.</b> ' + p + ' PSI is more than the door sticker’s ' + F4.door + '. The tire bulges in the middle: less grip, and the center wears out.';
      else why = '<b>✗ Too little air.</b> ' + p + ' PSI is less than the door sticker’s ' + F4.door + '. The tire sags: the edges wear, it heats up, and you get worse gas mileage.';
      say(why + ' ' + right, 'bad');
      startSet();
    }

    /* ================= results ================= */
    function finish() {
      st.phase = 'done';
      var pct = Math.max(0, 100 - st.mistakes * 8), t = st.tire;
      ui.setBest('sim:sidewall', pct); if (!st.mistakes) ui.confetti();
      var recap = 'Size code: P passenger, ' + t.w + ' = width in mm, ' + t.a + ' = aspect ratio (sidewall is ' + t.a + '% of the width), R = radial, ' + t.d + ' = rim size in inches, ' + t.li + ' = load index, ' + t.sr + ' = speed rating. ' +
        'DOT date: the last 4 digits are the week and year it was made; replace tires about 6 years or older. ' +
        'Fit: every number must match the door sticker. Air: check cold and fill to the door sticker, never the sidewall max.';
      fb.innerHTML = '<div class="msg ' + (st.mistakes ? 'bad' : 'good') + '"><b>' + (st.mistakes ? 'Finished!' : '🎉 Perfect run!') + '</b> You labeled a sidewall, dated a tire, picked the tire that fits, and filled it right. Mistakes: ' + st.mistakes + '. Score: ' + pct + '%.' +
        '<div class="rightans"><b>Remember:</b><br>' + ui.esc(recap) + '</div></div>' +
        ui.sayBtn((st.mistakes ? 'Finished! ' : 'Perfect run! ') + 'Mistakes: ' + st.mistakes + '. Score: ' + pct + ' percent. Remember: ' + recap, 'Read');
      buttons([{ t: 'Do it again (new tire)', primary: true, fn: function () { st = { mistakes: 0, part: 1 }; phaseLabel(); } }], true);
      stepMsg('Read your results, or tap Do it again' + BELOW + '.');
    }

    phaseLabel();
  };
})();
