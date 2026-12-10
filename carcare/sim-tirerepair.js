/* asl.cool/carcare: "Fix a nail in the tire" simulator (2026-12-09).
   Four tires in random order: a nail in the center tread, a screw near the edge of the tread (still tread),
   a nail in the sidewall, and a long cut. For each: drag the soapy-water spray bottle over the tire until bubbles
   show the leak, then decide Repair or Replace (limit: 1/4 inch, 6 mm, tread only). Repairable tires: two questions.
   For your class: how did your lab fix it? (outside plug = right). On a real car: what is the permanent repair?
   (tire off the rim, plug-patch from the inside, per the Tire Industry Association = right; the outside plug is a gentle miss).
   Then on a cut-away view of the tread:
   pull the nail with pliers, ream the hole (drag in and out), push the plug-patch in from the inside, trim the stem.
   Then fill to the door sticker (35 psi) with the air hose and the gauge, and spray again to check for bubbles.
   Repairing the sidewall shows the plug bulging and popping out; repairing the cut shows it still leaking.
   Class note: "Fix a nail in the tread with a plug/patch. Never repair the sidewall." All art is drawn here. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'tirerepair', unit: 'tires', icon: '🩹', title: 'Fix a nail in the tire', sub: 'Find the leak, decide if it can be fixed, and plug it the right way.' });

  function addStyle() {
    if (document.getElementById('tirerepair-style')) return;
    var s = document.createElement('style'); s.id = 'tirerepair-style';
    s.textContent =
      '.sim .tirerepair-sel{filter:drop-shadow(0 0 4px #ffe14d) drop-shadow(0 0 10px #ffcf33) drop-shadow(6px 12px 6px rgba(0,0,0,.4))}' +
      '.sim .tirerepair-tool{cursor:grab}.sim .tirerepair-tool.drag{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.4))}' +
      '.sim .tirerepair-lbl{font:700 28px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:6px;paint-order:stroke;pointer-events:none}' +
      '.sim .tirerepair-dark{font:700 30px system-ui,sans-serif;fill:#2b2b33;pointer-events:none}' +
      '.sim .tirerepair-btn{cursor:pointer}.sim .tirerepair-btn rect{fill:#fff6d6;stroke:#e0b52a;stroke-width:5}' +
      '.sim .tirerepair-btn:hover rect{fill:#ffe9a3}' +
      '.sim .tirerepair-btxt{font:800 32px system-ui,sans-serif;fill:#1d2333;pointer-events:none}' +
      '.sim .tirerepair-ring{fill:rgba(255,225,77,.15);stroke:#ffcf33;stroke-width:6;stroke-dasharray:12 9;opacity:0;pointer-events:none}' +
      '.sim .tirerepair-ring.on{opacity:1}.sim .tirerepair-ring.near{opacity:1;fill:rgba(255,225,77,.4);stroke-width:9}';
    document.head.appendChild(s);
  }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[✗✓💥🎉]/g, '').replace(/\s+/g, ' ').trim(); }

  /* the tire, seen at an angle: left face = sidewall + wheel, the band to its right = tread */
  var FX = 330, FY = 500, FRX = 170, FRY = 410, BW = 560;
  function TX(t, deg) { return FX + t * BW + FRX * Math.cos(deg * Math.PI / 180); }
  function TY(deg) { return FY + FRY * Math.sin(deg * Math.PI / 180); }
  var VAL = { x: 196, y: 660 };               /* valve stem tip */
  var STICKER = 35;
  var SIZE_RULE = 'Repair limit: a hole up to 1/4 inch (6 mm) across, in the tread only. Never the shoulder or the sidewall.';
  var HX = 460;                               /* bench: the hole in the cut-away */
  var HEAD0 = 292;                            /* bench: nail head height */
  var SEAT = 642;                             /* bench: plug-patch center when flat against the liner */

  var CASES = [
    { id: 'center', obj: 'nail', fix: true, name: 'Nail in the middle of the tread', leak: { x: TX(0.5, 10), y: TY(10) }, rad: 75 },
    { id: 'edge', obj: 'screw', fix: true, name: 'Screw near the edge of the tread', leak: { x: TX(0.24, -20), y: TY(-20) }, rad: 75 },
    { id: 'side', obj: 'nail', fix: false, name: 'Nail in the sidewall', leak: { x: FX + 135 * Math.cos(200 * Math.PI / 180), y: FY + 330 * Math.sin(200 * Math.PI / 180) }, rad: 75 },
    { id: 'gash', obj: 'gash', fix: false, name: 'Long cut in the tread', leak: { x: 730, y: 705 }, rad: 115 }
  ];

  CC.sims.tirerepair = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    addStyle();
    var st, svg, stepEl, fb, act, stats, timers = [];

    box.innerHTML = '<div class="simbar"><div class="simstep" id="trstep"></div><div class="simstats" id="trstats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="trsvg" viewBox="0 0 1600 1000" aria-label="Tire repair simulator"></svg></div>' +
      '<div id="trfb" class="simfb"></div><div class="actions" id="tract"></div>';
    svg = document.getElementById('trsvg'); stepEl = document.getElementById('trstep'); fb = document.getElementById('trfb'); act = document.getElementById('tract'); stats = document.getElementById('trstats');
    svg.style.touchAction = 'none';

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); showStats(); }
    function showStats() { stats.innerHTML = '<span>Tire ' + Math.min(st.ci + 1, st.order.length) + ' of ' + st.order.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function buttons(list) {
      act.innerHTML = list.map(function (b, i) { return '<button class="btn' + (b[2] ? ' primary' : '') + '" id="trb' + i + '">' + b[0] + '</button>'; }).join('');
      list.forEach(function (b, i) { document.getElementById('trb' + i).onclick = b[1]; });
    }
    function nextOn(els) { [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); }); (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); }); }
    function allBtns() { return [].slice.call(act.querySelectorAll('button')); }
    function oneBtn(msg) { showStep(msg); nextOn(allBtns()); }
    function oops(key) {
      if (key) { if (st.cur.flags[key]) return; st.cur.flags[key] = 1; }
      st.mistakes++; st.cur.miss++; showStats();
    }
    function lbl(x, y, txt, cls, anchor, parent) { var t = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls || 'plbl' }, parent || svg); t.textContent = txt; return t; }
    function fadeIn(el, ms) { if (el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms || 400, fill: 'forwards' }); }
    function dist(ax, ay, bx, by) { return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by)); }
    function base() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="trshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset=".28" stop-color="#000" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset=".72" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>' +
        '<linearGradient id="trrim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".55" stop-color="#b9c0c8"/><stop offset="1" stop-color="#7d858f"/></linearGradient>' +
        '<linearGradient id="trwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f4b"/><stop offset="1" stop-color="#262a33"/></linearGradient>' +
        '<linearGradient id="trsteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d858f"/><stop offset=".45" stop-color="#e3e7ec"/><stop offset="1" stop-color="#8a929c"/></linearGradient>' +
        '<radialGradient id="trbulge" cx=".4" cy=".35"><stop offset="0" stop-color="#5a5a63"/><stop offset=".7" stop-color="#2c2c31"/><stop offset="1" stop-color="#1a1a1d"/></radialGradient>';
    }

    /* ================= tools: shared drag ================= */
    function makeTool(draw, home, parent, place) {
      var g = mk('g', { class: 'tirerepair-tool', role: 'button' }, parent || svg);
      draw(g);
      var T = { g: g, x: home[0], y: home[1], home: home };
      T.place = function (x, y) { T.x = x; T.y = y; g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); if (place) place(x, y); };
      T.place(home[0], home[1]);
      return T;
    }
    function drag(T, h) {
      var grab = null, want = null, raf = 0, p0 = null, moved = false;
      T.h = h;
      function apply() { raf = 0; if (!grab || !want) return; var x = want[0], y = want[1]; want = null; if (h.move) h.move(x, y); else T.place(x, y); }
      T.g.setAttribute('tabindex', '0');
      T.g.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (T.held) return letGo(T); if (st.busy || T.fixed || (h.can && !h.can())) return; tapPick(T); });
      T.g.addEventListener('pointerdown', function (ev) {
        if (T.held) { ev.preventDefault(); return letGo(T); }
        if (st.busy || T.fixed || (h.can && !h.can())) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); grab = [p.x - T.x, p.y - T.y]; p0 = p; moved = false; T.cancelled = false;
        T.g.parentNode.appendChild(T.g);                 /* bring to front first, THEN capture */
        T.g.setPointerCapture(ev.pointerId); T.pid = ev.pointerId;
        T.g.classList.add('drag');
        if (h.down) h.down();
      });
      T.g.addEventListener('pointermove', function (ev) {
        if (!grab) return; var p = toSvg(ev); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 12) return; moved = true; want = [p.x - grab[0], p.y - grab[1]];
        if (!raf) raf = requestAnimationFrame(apply);
      });
      function up() {
        if (!grab) return; if (want) apply(); grab = null; T.g.classList.remove('drag');
        if (!moved) { if (h.up) h.up(); if (!st.busy && !T.fixed) tapPick(T); return; }
        if (picked === T) unpick();
        if (h.up) h.up();
      }
      T.g.addEventListener('pointerup', up); T.g.addEventListener('pointercancel', up);
      T.cancel = function () { T.cancelled = true; if (!grab) return; grab = null; want = null; T.g.classList.remove('drag'); try { T.g.releasePointerCapture(T.pid); } catch (e) { } };
    }
    /* ---- tap, then tap where it goes (for students who can't drag): the same down / move / up code runs ---- */
    var picked = null;
    function unpick() { if (picked) picked.g.classList.remove('tirerepair-sel'); picked = null; }
    function tapPick(T, quiet) {
      if (picked === T && !quiet) { unpick(); return; }
      unpick(); picked = T; T.g.classList.add('tirerepair-sel');
      if (!quiet) { sfx.click(); say('Picked up. Now tap where it goes. (Tap it again to put it back.)', ''); }
    }
    function tapUse(T, x, y) {
      var h = T.h, B = st.b;
      T.cancelled = false;
      if (h.down) h.down();
      if (h.move) h.move(x, y); else T.place(x, y);
      if (T.cancelled || st.busy || T.fixed) return;
      if (st.filling || (st.phase === 'bench' && B && (B.grip || (B.reaming && !B.reamed) || B.pushing))) return hold(T);
      if (h.up) h.up();
    }
    /* a tool tapped onto its spot stays there; buttons below the picture do the pulling and pushing */
    function hold(T) {
      var B = st.b, h = T.h, list = [];
      T.held = true; T.g.classList.add('tirerepair-sel');
      function after() {
        if (!T.held) return;
        if (T.fixed || T.cancelled) { T.held = false; T.g.classList.remove('tirerepair-sel'); act.innerHTML = ''; return; }
        if (st.phase === 'bench' && B && !B.grip && !(B.reaming && !B.reamed) && !B.pushing) return letGo(T);
        if (st.phase === 'bench' && B && B.grip && B.out) return letGo(T);
        if (st.phase === 'bench' && B && B.reaming && B.reamed) return letGo(T);
      }
      if (st.filling) list.push(['✋ Let go of the air hose', function () { letGo(T); }, true]);
      else if (B.grip) list.push(['▲ Pull up', function () { h.move(HX, B.gy - (B.pull + 65)); after(); }, true]);
      else if (B.reaming) { list.push(['▼ Push the reamer in', function () { h.move(HX, 600); after(); }, true]); list.push(['▲ Pull the reamer out', function () { h.move(HX, 380); after(); }, true]); }
      else if (B.pushing) list.push(['▲ Push it up', function () { h.move(HX, T.y - 70); after(); }, true]);
      if (!st.filling) list.push(['✋ Let go', function () { letGo(T); }]);
      buttons(list);
      benchOrFill();
    }
    function benchOrFill() { if (st.phase === 'bench') benchStep(); else inflateStep(); }
    function letGo(T) {
      if (!T.held) return;
      T.held = false; T.g.classList.remove('tirerepair-sel'); act.innerHTML = '';
      if (!T.cancelled && !T.fixed && T.h.up) T.h.up();
    }
    svg.addEventListener('pointerdown', function (ev) {
      if (!picked) return;
      if (ev.target.closest && ev.target.closest('.tirerepair-tool')) return; /* a tool: it handles itself */
      if (ev.target.closest && ev.target.closest('.tirerepair-btn')) { unpick(); return; }
      ev.stopPropagation(); ev.preventDefault();
      var T = picked; unpick();
      if (st.busy || !T.g.isConnected || T.fixed || (T.h.can && !T.h.can())) return;
      F.audio(); fb.innerHTML = '';
      var p = toSvg(ev);
      if (T.h.tapTo) return T.h.tapTo(p.x, p.y);
      tapUse(T, p.x, p.y);
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && picked && svg.isConnected) { unpick(); fb.innerHTML = ''; } });
    function goHome(T, cb) {
      var from = [T.x, T.y], to = T.home, t0 = performance.now();
      (function step(now) { var k = Math.min(1, (now - t0) / 360), e = 1 - Math.pow(1 - k, 3); T.place(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e); if (k < 1) requestAnimationFrame(step); else if (cb) cb(); })(t0);
    }
    function svgBtn(x, y, w, h, lines, fn, parent) {
      var g = mk('g', { class: 'tirerepair-btn', role: 'button' }, parent || svg);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 20 }, g);
      var lh = 40, y0 = y + h / 2 - (lines.length - 1) * lh / 2 + 11;
      lines.forEach(function (s, i) { lbl(x + w / 2, y0 + i * lh, s, 'tirerepair-btxt', 'middle', g); });
      g.setAttribute('aria-label', lines.join(' '));
      g.addEventListener('click', function () { if (!st.busy) fn(); });
      return g;
    }

    /* ================= the tire picture ================= */
    function drawTire(opts) {
      base();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#trwall)' }, svg);
      mk('rect', { x: 0, y: 930, width: 1600, height: 70, fill: '#5d636e' }, svg);
      mk('rect', { x: 1050, y: 0, width: 550, height: 1000, fill: '#1d2130', opacity: 0.55 }, svg);
      var tg = mk('g', {}, svg); st.tireG = tg;
      /* tread band */
      var band = 'M ' + FX + ',' + (FY - FRY) + ' L ' + (FX + BW) + ',' + (FY - FRY) + ' A ' + FRX + ' ' + FRY + ' 0 0 1 ' + (FX + BW) + ',' + (FY + FRY) +
        ' L ' + FX + ',' + (FY + FRY) + ' A ' + FRX + ' ' + FRY + ' 0 0 0 ' + FX + ',' + (FY - FRY) + ' Z';
      mk('path', { d: band, fill: '#27272c', stroke: '#0c0c0e', 'stroke-width': 5 }, tg);
      var ribs = [[0.08, 0.2], [0.2, 0.4], [0.4, 0.6], [0.6, 0.8], [0.8, 0.92]];
      for (var d = -84; d <= 84; d += 12) {
        var c = Math.cos(d * Math.PI / 180);
        ribs.forEach(function (r, ri) {
          var dd = d + (ri % 2 ? 6 : 0); if (dd > 88) return;
          mk('line', { x1: TX(r[0] + 0.03, dd), y1: TY(dd), x2: TX(r[1] - 0.03, dd), y2: TY(dd), stroke: '#121215', 'stroke-width': 2 + 6 * c }, tg);
        });
        mk('line', { x1: TX(0.005, d), y1: TY(d), x2: TX(0.07, d), y2: TY(d), stroke: '#121215', 'stroke-width': 3 + 9 * c }, tg);
        mk('line', { x1: TX(0.93, d), y1: TY(d), x2: TX(0.995, d), y2: TY(d), stroke: '#121215', 'stroke-width': 3 + 9 * c }, tg);
      }
      [0.2, 0.4, 0.6, 0.8].forEach(function (t) {
        mk('path', { d: 'M ' + (FX + t * BW) + ',' + (FY - FRY) + ' A ' + FRX + ' ' + FRY + ' 0 0 1 ' + (FX + t * BW) + ',' + (FY + FRY), fill: 'none', stroke: '#0b0b0d', 'stroke-width': 16 }, tg);
      });
      [0.08, 0.92].forEach(function (t) {
        mk('path', { d: 'M ' + (FX + t * BW) + ',' + (FY - FRY) + ' A ' + FRX + ' ' + FRY + ' 0 0 1 ' + (FX + t * BW) + ',' + (FY + FRY), fill: 'none', stroke: '#18181b', 'stroke-width': 6 }, tg);
      });
      mk('path', { d: band, fill: 'url(#trshade)' }, tg);
      /* sidewall face + wheel */
      mk('ellipse', { cx: FX, cy: FY, rx: FRX, ry: FRY, fill: '#2c2c31', stroke: '#0c0c0e', 'stroke-width': 5 }, tg);
      mk('ellipse', { cx: FX, cy: FY, rx: FRX - 14, ry: FRY - 30, fill: 'none', stroke: '#38383e', 'stroke-width': 4 }, tg);
      var sw = mk('text', { x: 193, y: FY + 9, 'text-anchor': 'middle', transform: 'rotate(-90 193 ' + FY + ')', style: 'font:800 26px system-ui,sans-serif;fill:#76767f;letter-spacing:2px' }, tg);
      sw.textContent = 'P225/60R17  94H';
      mk('ellipse', { cx: FX, cy: FY, rx: 105, ry: 255, fill: 'url(#trrim)', stroke: '#6b727a', 'stroke-width': 4 }, tg);
      mk('ellipse', { cx: FX, cy: FY, rx: 88, ry: 214, fill: '#555b63' }, tg);
      for (var i = 0; i < 5; i++) {
        var a = (i * 72 - 90) * Math.PI / 180;
        mk('line', { x1: FX, y1: FY, x2: FX + 88 * Math.cos(a), y2: FY + 214 * Math.sin(a), stroke: '#c9ced4', 'stroke-width': 24, 'stroke-linecap': 'round' }, tg);
      }
      mk('ellipse', { cx: FX, cy: FY, rx: 30, ry: 72, fill: '#b8bec6', stroke: '#7d858f', 'stroke-width': 3 }, tg);
      for (var j = 0; j < 5; j++) { var b = (j * 72 - 54) * Math.PI / 180; mk('ellipse', { cx: FX + 16 * Math.cos(b), cy: FY + 40 * Math.sin(b), rx: 5, ry: 10, fill: '#6b727a' }, tg); }
      /* valve stem */
      mk('line', { x1: 239, y1: 627, x2: VAL.x + 6, y2: VAL.y - 4, stroke: '#1b1b1d', 'stroke-width': 16, 'stroke-linecap': 'round' }, tg);
      mk('circle', { cx: VAL.x, cy: VAL.y, r: 9, fill: '#c9a54a', stroke: '#7a5f1c', 'stroke-width': 2 }, tg);
      /* zone names */
      lbl(200, 50, 'SIDEWALL', 'plbl'); lbl(650, 50, 'TREAD', 'plbl');
      if (opts && opts.valveLabel) lbl(VAL.x - 20, VAL.y + 70, 'Valve stem', 'tirerepair-lbl');
      st.objG = mk('g', {}, svg);
      st.zoneG = mk('g', {}, svg);
      st.fx = mk('g', {}, svg);
    }
    function drawObject(c, repaired) {
      var g = st.objG; g.innerHTML = '';
      var L = c.leak;
      if (repaired) {
        mk('ellipse', { cx: L.x, cy: L.y, rx: 11, ry: 9, fill: '#4a3424', stroke: '#1a120c', 'stroke-width': 2 }, g);
        return;
      }
      if (c.obj === 'gash') {
        var pts = [[-85, -18], [-55, -8], [-30, -16], [-5, -2], [20, -10], [45, 4], [70, -2], [88, 12]];
        var top = pts.map(function (p) { return (L.x + p[0]) + ',' + (L.y + p[1] - 6); }).join(' ');
        var bot = pts.slice().reverse().map(function (p) { return (L.x + p[0]) + ',' + (L.y + p[1] + 7); }).join(' ');
        mk('polygon', { points: top + ' ' + bot, fill: '#08080a', stroke: '#4c4c53', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
        for (var i = 0; i < 6; i++) mk('line', { x1: L.x - 60 + i * 25, y1: L.y - 8, x2: L.x - 56 + i * 25, y2: L.y + 6, stroke: '#7a6a55', 'stroke-width': 2 }, g);
        return;
      }
      mk('circle', { cx: L.x, cy: L.y, r: 14, fill: 'url(#trsteel)', stroke: '#4b525a', 'stroke-width': 3 }, g);
      if (c.obj === 'screw') {
        mk('line', { x1: L.x - 8, y1: L.y, x2: L.x + 8, y2: L.y, stroke: '#3a3f45', 'stroke-width': 3 }, g);
        mk('line', { x1: L.x, y1: L.y - 8, x2: L.x, y2: L.y + 8, stroke: '#3a3f45', 'stroke-width': 3 }, g);
      } else mk('circle', { cx: L.x - 4, cy: L.y - 4, r: 4, fill: '#fff', opacity: 0.7 }, g);
    }
    function bubbles(x, y, spread, n, delay, parent) {
      for (var i = 0; i < n; i++) {
        var r = rnd(6, 17), b = mk('circle', { cx: x + rnd(-spread, spread), cy: y + rnd(-spread * 0.6, spread * 0.6), r: r, fill: 'rgba(220,240,255,.3)', stroke: '#fff', 'stroke-width': 2.5 }, parent || st.fx);
        if (b.animate) b.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: RM ? 10 : rnd(400, 900), delay: RM ? 0 : (delay || 0) + i * 70, fill: 'backwards', easing: 'ease-out' });
        b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'center';
      }
    }
    function showZones() {
      var g = st.zoneG; g.innerHTML = '';
      function arc(t) { return [FX + t * BW, FY - FRY, FX + t * BW, FY + FRY]; }
      var a = arc(0.08), b = arc(0.92);
      mk('path', { d: 'M ' + a[0] + ',' + a[1] + ' L ' + b[0] + ',' + b[1] + ' A ' + FRX + ' ' + FRY + ' 0 0 1 ' + b[2] + ',' + b[3] + ' L ' + a[2] + ',' + a[3] + ' A ' + FRX + ' ' + FRY + ' 0 0 0 ' + a[0] + ',' + a[1] + ' Z', fill: 'rgba(60,220,110,.22)', stroke: '#22c55e', 'stroke-width': 6 }, g);
      mk('path', { d: 'M ' + (FX - FRX) + ',' + FY + ' a ' + FRX + ' ' + FRY + ' 0 1 0 ' + (2 * FRX) + ',0 a ' + FRX + ' ' + FRY + ' 0 1 0 ' + (-2 * FRX) + ',0 Z M ' + (FX - 105) + ',' + FY + ' a 105 255 0 1 0 210,0 a 105 255 0 1 0 -210,0 Z', 'fill-rule': 'evenodd', fill: 'rgba(255,60,60,.25)', stroke: '#ff3b3b', 'stroke-width': 5 }, g);
      var c1 = arc(0), c2 = arc(1);
      [[c1, a], [b, c2]].forEach(function (p) {
        mk('path', { d: 'M ' + p[0][0] + ',' + p[0][1] + ' L ' + p[1][0] + ',' + p[1][1] + ' A ' + FRX + ' ' + FRY + ' 0 0 1 ' + p[1][2] + ',' + p[1][3] + ' L ' + p[0][2] + ',' + p[0][3] + ' A ' + FRX + ' ' + FRY + ' 0 0 0 ' + p[0][0] + ',' + p[0][1] + ' Z', fill: 'rgba(255,60,60,.25)' }, g);
      });
      var t1 = lbl(200, 972, 'NO REPAIR', 'plbl', 'middle', g); t1.setAttribute('style', 'fill:#ff8a8a');
      var t2 = lbl(640, 972, 'TREAD: CAN REPAIR', 'plbl', 'middle', g); t2.setAttribute('style', 'fill:#8ef0a6');
      fadeIn(g, 500);
    }

    /* ---- spray bottle (anchor = where the mist lands) ---- */
    function drawSpray(g) {
      mk('rect', { x: -20, y: -60, width: 230, height: 280, fill: 'transparent' }, g);
      st.mist = mk('polygon', { points: '70,-8 0,-42 -8,0 0,42 70,8', fill: '#e8f6ff', opacity: 0 }, g);
      mk('rect', { x: 66, y: -10, width: 26, height: 20, rx: 4, fill: '#e9edf1', stroke: '#7d858f', 'stroke-width': 2 }, g);
      mk('path', { d: 'M 90,-26 L 175,-26 Q 192,-26 192,-8 L 192,18 L 150,18 L 140,40 L 120,40 L 126,18 L 90,18 Z', fill: '#2f6fdb', stroke: '#1d3f75', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 112,22 Q 100,48 114,64', fill: 'none', stroke: '#1d3f75', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      mk('rect', { x: 140, y: 18, width: 34, height: 22, fill: '#dfe4ea', stroke: '#7d858f', 'stroke-width': 2 }, g);
      mk('path', { d: 'M 128,40 L 186,40 Q 210,60 210,90 L 210,196 Q 210,210 196,210 L 118,210 Q 104,210 104,196 L 104,90 Q 104,60 128,40 Z', fill: 'rgba(150,205,255,.6)', stroke: '#e8f4ff', 'stroke-width': 4 }, g);
      mk('rect', { x: 110, y: 110, width: 94, height: 94, rx: 10, fill: 'rgba(120,190,255,.55)' }, g);
      for (var i = 0; i < 4; i++) mk('circle', { cx: 125 + i * 20, cy: 130 + (i % 2) * 30, r: 6, fill: 'none', stroke: '#fff', 'stroke-width': 2 }, g);
    }
    function makeSpray(home, check, lp) {
      var T = makeTool(drawSpray, home);
      T.g.setAttribute('aria-label', 'Spray bottle of soapy water');
      lbl(lp[0], lp[1], 'Soapy water', 'tirerepair-lbl', lp[2] || 'middle');
      st.sprayT = T;
      var lastDrop = null, hiss = 0;
      drag(T, {
        can: function () { return st.phase === 'find' || st.phase === 'check' || st.phase === 'inflate'; },
        down: function () { st.mist.setAttribute('opacity', 0.55); lastDrop = null; },
        move: function (x, y) {
          T.place(x, y);
          if (x < 40 || x > 1060 || y < 80 || y > 920) return;
          if (!lastDrop || dist(x, y, lastDrop[0], lastDrop[1]) > 22) {
            lastDrop = [x, y];
            for (var i = 0; i < 3; i++) mk('circle', { cx: x + rnd(-26, 26), cy: y + rnd(-26, 26), r: rnd(2, 5), fill: '#e8f6ff', opacity: 0.45 }, st.wet);
            var now = performance.now(); if (now - hiss > 160) { hiss = now; F.noise(0.12, 0.05, 7000); }
          }
          check(x, y);
        },
        up: function () { st.mist.setAttribute('opacity', 0); if (st.sprayT === T) goHome(T); },
        tapTo: function (x, y) {
          T.cancelled = false; this.down(); var me = this, t0 = performance.now(); st.spraying = true;
          (function f(now) {
            if (!svg.isConnected) return;
            var k = Math.min(1, (now - t0) / 500), a = k * Math.PI * 4, r = 45 * k;
            if (!T.cancelled) me.move(x + Math.cos(a) * r, y + Math.sin(a) * r);
            if (k < 1 && !T.cancelled) return requestAnimationFrame(f);
            st.spraying = false;
            if (T.cancelled) return;
            me.up();
            if (!st.busy && st.phase === 'find') tapPick(T, true);
          })(t0);
        }
      });
      return T;
    }

    /* ================= one case ================= */
    function startCase() {
      st.cur = st.order[st.ci]; st.cur.flags = {}; st.cur.miss = 0; st.cur.verdict = '';
      st.phase = 'find'; st.busy = false;
      drawTire();
      drawObject(st.cur, false);
      st.wet = mk('g', {}, svg); svg.insertBefore(st.wet, st.zoneG);
      lbl(1325, 80, 'Tire ' + (st.ci + 1) + ' of ' + st.order.length, 'plbl');
      lbl(1325, 140, 'It keeps losing air.', 'tirerepair-lbl');
      var sp = makeSpray([1110, 300], function (x, y) {
        if (st.phase !== 'find') return;
        if (dist(x, y, st.cur.leak.x, st.cur.leak.y) < st.cur.rad) foundLeak();
      }, [1267, 558]);
      st.panel = mk('g', {}, svg);
      fb.innerHTML = ''; act.innerHTML = '';
      showStep('Drag the spray bottle over the tire to find the leak (or tap it, then tap spots on the tire).');
      nextOn([sp.g]);
    }
    function foundLeak() {
      var c = st.cur; st.phase = 'found'; st.busy = true;
      st.sprayT.cancel(); st.mist.setAttribute('opacity', 0); goHome(st.sprayT);
      if (c.obj === 'gash') { for (var i = -2; i <= 2; i++) bubbles(c.leak.x + i * 35, c.leak.y + i * 4, 18, 4, (i + 2) * 120); }
      else bubbles(c.leak.x, c.leak.y, 22, 9, 0);
      F.noise(0.6, 0.06, 4000);
      var ring = mk('circle', { cx: c.leak.x, cy: c.leak.y, r: c.rad - 10, fill: 'none', stroke: '#ffe14d', 'stroke-width': 6, 'stroke-dasharray': '14 10' }, st.fx);
      fadeIn(ring, 600);
      showStep('Bubbles! That’s where the air is leaking out.'); nextOn([]);
      say('<b>✓ Found it.</b> Soapy water makes bubbles where air escapes. The bubbles grow right at the leak.', 'good');
      later(decidePhase, 1500);
    }
    function decidePhase() {
      st.phase = 'decide'; st.busy = false;
      st.panel.innerHTML = '';
      var b1 = svgBtn(1080, 590, 490, 130, ['🔧 Repair it'], function () { decide(true); }, st.panel);
      var b2 = svgBtn(1080, 760, 490, 130, ['🛞 Replace the tire'], function () { decide(false); }, st.panel);
      showStep('Can this tire be fixed? Tap Repair or Replace.');
      nextOn([b1, b2]);
    }
    function decide(repair) {
      var c = st.cur; st.panel.innerHTML = '';
      if (repair && c.fix) {
        showZones();
        say(c.id === 'edge' ? '<b>✓ Right.</b> The screw is close to the edge, but it is still in the tread (the green part), not the shoulder or sidewall. A small hole in the tread can be repaired. <div class="rightans">' + SIZE_RULE + '</div>'
          : '<b>✓ Right.</b> A small hole, like a nail, in the tread (the green part) can be repaired. <div class="rightans">' + SIZE_RULE + '</div>', 'good');
        return methodPhase();
      }
      if (!repair && !c.fix) {
        showZones(); c.verdict = 'replaced';
        say(c.id === 'side' ? '<b>✓ Right: replace it.</b> Never repair the sidewall. The sidewall flexes (bends) every time the wheel turns, so a plug or patch there won’t hold.'
          : '<b>✓ Right: replace it.</b> A plug only seals a small hole, like a nail. A long cut can’t be sealed safely. <div class="rightans">' + SIZE_RULE + '</div>', 'good');
        return nextCaseBtn();
      }
      oops();
      if (!repair && c.fix) {
        showZones();
        var tx = lbl(1325, 620, 'A good tire', 'plbl', 'middle', st.panel); var tx2 = lbl(1325, 675, 'thrown away', 'plbl', 'middle', st.panel);
        fadeIn(tx); fadeIn(tx2);
        say('<b>✗ This tire can be fixed.</b> ' + (c.id === 'edge' ? 'The screw is near the edge, but it is still in the tread, not in the shoulder or sidewall. ' : 'The nail is in the middle of the tread, the part that touches the road. ') +
          'A small hole like this in the tread can be repaired. Replacing it costs money for no reason. <div class="rightans">Class rule: fix a nail in the tread with a plug/patch. ' + SIZE_RULE + ' Repair it.</div>', 'bad');
        buttons([['Go on: repair it →', function () { act.innerHTML = ''; fb.innerHTML = ''; methodPhase(); }, true]]);
        return oneBtn('Read why, then tap Go on: repair it (below the picture).');
      }
      /* repair a tire that must be replaced: show it fail */
      c.verdict = 'replaced';
      st.busy = true; showStep('Watch what happens.'); nextOn([]);
      var L = c.leak, fx = st.fx;
      var plug = mk('g', {}, fx);
      mk('ellipse', { cx: L.x, cy: L.y, rx: 12, ry: 10, fill: '#4a3424', stroke: '#1a120c', 'stroke-width': 2 }, plug);
      mk('rect', { x: L.x - 5, y: L.y - 26, width: 10, height: 20, fill: '#4a3424' }, plug);
      if (c.id === 'side') {
        st.objG.innerHTML = '';
        var bulge = mk('ellipse', { cx: L.x, cy: L.y, rx: 1, ry: 1, fill: 'url(#trbulge)', stroke: '#0c0c0e', 'stroke-width': 3 }, fx);
        fx.appendChild(plug);
        var t0 = performance.now();
        (function grow(now) {
          var k = Math.min(1, (now - t0) / 1400);
          bulge.setAttribute('rx', 8 + 62 * k); bulge.setAttribute('ry', 10 + 92 * k);
          if (k < 1) requestAnimationFrame(grow);
        })(t0);
        F.noise(1.4, 0.08, 3000);
        later(function () {
          sfx.boom();
          var wrap = svg.closest('.simwrap'); if (wrap) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
          if (plug.animate) plug.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: 'translate(-160px,-220px) rotate(-260deg)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
          bubbles(L.x, L.y, 40, 14, 0);
          var tx = lbl(L.x + 60, L.y - 140, 'POP!', 'boomtxt'); tx.setAttribute('style', 'font-size:90px');
          lbl(L.x + 40, L.y + 170, 'Bulge', 'plbl', 'middle', fx);
        }, 1500);
        later(function () {
          st.busy = false; showZones();
          say('<b>✗ Never repair the sidewall.</b> The sidewall flexes (bends) every time the wheel turns. A plug or patch can’t hold there: it works loose, the tire can bulge, and it can blow out on the road. <div class="rightans">A nail in the sidewall (or the shoulder) means a new tire. Replace it.</div>', 'bad');
          nextCaseBtn('Replace it: next tire →');
        }, 2600);
        return;
      }
      /* the cut */
      fx.appendChild(plug);
      for (var i = 0; i < 4; i++) (function (i) { later(function () { for (var k = -2; k <= 2; k++) if (k) bubbles(L.x + k * 35, L.y + k * 4, 16, 3, 0); F.noise(0.4, 0.05, 4000); }, 300 + i * 450); })(i);
      later(function () { var t = lbl(L.x, L.y - 90, 'Still leaking!', 'plbl', 'middle', fx); fadeIn(t); }, 900);
      later(function () {
        st.busy = false; showZones();
        say('<b>✗ That cut is too big to fix.</b> A plug only seals a small hole, like one from a nail. Air keeps leaking around the plug, and a long cut weakens the tire so it can fail on the road. <div class="rightans">A big cut or gash means a new tire. Replace it.</div>', 'bad');
        nextCaseBtn('Replace it: next tire →');
      }, 2400);
    }
    function nextCaseBtn(label) {
      var last = st.ci + 1 >= st.order.length;
      if (label && last) label = 'Replace it: see my results →';
      buttons([[label || (last ? 'See my results →' : 'Next tire →'), function () { st.ci++; if (st.ci >= st.order.length) finish(); else startCase(); }, true]]);
      oneBtn(label ? 'Read why, then tap Replace it (below the picture).' : last ? 'Tap See my results (below the picture).' : 'Tap Next tire (below the picture).');
    }

    /* ---- which repair? Two questions, two labels:
       1. For your class: how did your lab fix it? (the plug kit from the outside is right)
       2. On a real car: what is the permanent repair? (tire off the rim, plug-patch from the inside, per the Tire Industry Association) ---- */
    var OUT_LINES = ['🧰 Plug kit from the outside', '(tire stays on the rim)'];
    var IN_LINES = ['🏪 Tire off the rim,', 'plug-patch from the inside'];
    function twoChoices(q, okOut, fn) {
      st.panel.innerHTML = '';
      lbl(1325, 205, q[0], 'tirerepair-lbl', 'middle', st.panel).setAttribute('style', 'fill:#ffd36b'); if (q[1]) lbl(1325, 245, q[1], 'tirerepair-lbl', 'middle', st.panel);
      var opts = [{ out: true, ok: okOut, lines: OUT_LINES }, { out: false, ok: !okOut, lines: IN_LINES }];
      if (Math.random() < 0.5) opts.reverse();
      return opts.map(function (o, i) { return svgBtn(1070, 600 + i * 185, 510, 160, o.lines, function () { fn(o.ok); }, st.panel); });
    }
    function methodPhase() {
      st.phase = 'method';
      if (st.labAsked) return permPhase();
      var btns = twoChoices(['For your class:', 'how did your lab fix it?'], true, pickLab);
      showStep('For your class: in your lab, how did you fix a nail in the tread? Tap a choice.');
      nextOn(btns);
    }
    function pickLab(ok) {
      st.panel.innerHTML = ''; st.labAsked = true;
      if (ok) say('<b>✓ Right.</b> <b>For your class:</b> your teacher’s lab fixes a nail in the tread with a plug kit from the outside: ream the hole, push in the plug, and check with soapy water. Next: what does a tire shop do for a permanent repair?', 'good');
      else { oops('lab'); say('<b>✗ Not in your lab.</b> <b>For your class:</b> your teacher’s lab uses a plug kit from the outside: ream the hole, push in the plug, and check with soapy water. The plug-patch from the inside is what a tire shop does. That’s the next question.', 'bad'); }
      buttons([['Next question →', function () { act.innerHTML = ''; permPhase(); }, true]]);
      oneBtn('Read this, then tap Next question (below the picture).');
    }
    function permPhase() {
      var btns = twoChoices(['On a real car:', 'what is the permanent repair?'], false, pickPerm);
      showStep('On a real car: what is the permanent repair? Tap a choice.');
      nextOn(btns);
    }
    function pickPerm(ok) {
      st.panel.innerHTML = '';
      if (ok) {
        say('<b>✓ Right.</b> <b>On a real car:</b> the Tire Industry Association says a permanent repair takes the tire off the rim, checks the inside for damage, and seals the hole with a plug-patch from the inside. The plug fills the hole, and the patch seals the inside. <b>For your class:</b> your teacher’s lab uses the outside plug, and that is still your lab skill.', 'good');
        st.busy = true; showStep('Taking the tire off the rim…'); nextOn([]);
        later(function () { st.busy = false; benchPhase(); }, 1600);
        return;
      }
      oops('perm');
      var L = st.cur.leak, fg = mk('g', {}, st.panel);
      mk('ellipse', { cx: L.x, cy: L.y, rx: 12, ry: 10, fill: '#4a3424', stroke: '#1a120c', 'stroke-width': 2 }, fg);
      mk('path', { d: 'M ' + (L.x - 4) + ',' + (L.y - 4) + ' q -10,-22 -2,-34 M ' + (L.x + 4) + ',' + (L.y - 4) + ' q 12,-20 4,-34', fill: 'none', stroke: '#4a3424', 'stroke-width': 7, 'stroke-linecap': 'round' }, fg);
      st.objG.innerHTML = '';
      lbl(1325, 620, 'Outside plug:', 'plbl', 'middle', fg); lbl(1325, 675, 'lab or temporary fix', 'plbl', 'middle', fg).setAttribute('style', 'fill:#ffd36b');
      fadeIn(fg);
      say('<b>✗ Close: that’s the lab or temporary fix.</b> <b>For your class:</b> your teacher’s lab uses the outside plug, and it can get you by for now. <b>On a real car:</b> the Tire Industry Association says the permanent repair takes the tire off the rim so the shop can check the inside for damage, then seals the hole with a plug-patch from the inside. <div class="rightans">Permanent repair: tire off the rim, plug-patch from the inside. Here’s how the shop does it.</div>', 'bad');
      buttons([['Go on: see the shop fix →', function () { act.innerHTML = ''; fb.innerHTML = ''; st.busy = true; showStep('Taking the tire off the rim…'); nextOn([]); later(function () { st.busy = false; benchPhase(); }, 900); }, true]]);
      oneBtn('Read why, then tap Go on (below the picture).');
    }

    /* ================= the bench: cut-away of the tread ================= */
    function benchPhase() {
      var c = st.cur, B = st.b = { pull: 0, nailIn: true, grip: false, strokes: 0, side: 'top', reamed: false, plugged: false, trimmed: false, hw: 10 };
      st.phase = 'bench';
      base();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#trwall)' }, svg);
      mk('rect', { x: 0, y: 780, width: 880, height: 220, fill: '#7a5a3c' }, svg);
      mk('rect', { x: 0, y: 780, width: 880, height: 12, fill: '#5e4430' }, svg);
      lbl(460, 70, 'Cut-away view: the tire is off the rim', 'tirerepair-lbl').setAttribute('style', 'font-size:32px');
      /* the tread slab */
      for (var x = 60; x < 860; x += 110) mk('rect', { x: x, y: 300, width: 86, height: 46, rx: 4, fill: '#26262a' }, svg);
      mk('rect', { x: 60, y: 340, width: 800, height: 262, fill: '#2b2b30' }, svg);
      mk('line', { x1: 60, y1: 405, x2: 860, y2: 405, stroke: '#9aa3ad', 'stroke-width': 6, 'stroke-dasharray': '30 8' }, svg);
      mk('line', { x1: 60, y1: 430, x2: 860, y2: 430, stroke: '#9aa3ad', 'stroke-width': 6, 'stroke-dasharray': '30 8', 'stroke-dashoffset': 15 }, svg);
      mk('line', { x1: 60, y1: 560, x2: 860, y2: 560, stroke: '#7a6a55', 'stroke-width': 5, 'stroke-dasharray': '20 10' }, svg);
      mk('rect', { x: 60, y: 600, width: 800, height: 30, fill: '#5a5b63' }, svg);
      lbl(70, 272, 'OUTSIDE (tread)', 'tirerepair-lbl', 'start');
      lbl(70, 690, 'INSIDE (inner liner)', 'tirerepair-lbl', 'start');
      lbl(870, 412, 'steel belts', 'tirerepair-lbl', 'end').setAttribute('style', 'font-size:24px');
      B.hole = mk('rect', { x: HX - 5, y: 300, width: 10, height: 330, fill: '#08080a' }, svg);
      B.target = mk('circle', { cx: HX, cy: 465, r: 120, class: 'tirerepair-ring' }, svg);
      /* the nail or screw */
      B.nail = mk('g', {}, svg);
      mk('rect', { x: -5, y: 0, width: 10, height: 345, fill: 'url(#trsteel)' }, B.nail);
      mk('polygon', { points: '-5,345 5,345 0,365', fill: '#9aa3ad' }, B.nail);
      if (c.obj === 'screw') {
        for (var yy = 30; yy < 340; yy += 16) mk('line', { x1: -8, y1: yy, x2: 8, y2: yy + 8, stroke: '#6b737d', 'stroke-width': 3 }, B.nail);
        mk('path', { d: 'M -22,0 Q 0,-16 22,0 Z', fill: 'url(#trsteel)', stroke: '#4b525a', 'stroke-width': 2 }, B.nail);
        mk('line', { x1: 0, y1: -9, x2: 0, y2: -1, stroke: '#3a3f45', 'stroke-width': 3 }, B.nail);
      } else mk('ellipse', { cx: 0, cy: 0, rx: 22, ry: 7, fill: 'url(#trsteel)', stroke: '#4b525a', 'stroke-width': 2 }, B.nail);
      placeNail();
      /* tool tray */
      mk('rect', { x: 890, y: 110, width: 700, height: 860, rx: 24, fill: '#4b5160', stroke: '#2e3340', 'stroke-width': 4 }, svg);
      var cols = [978, 1153, 1328, 1503].sort(function () { return Math.random() - 0.5; });
      var defs = [
        { id: 'pliers', name: 'Pliers', draw: drawPliers, dy: 685 },
        { id: 'reamer', name: 'Reamer', draw: drawReamer, dy: 700 },
        { id: 'plug', name: 'Plug-patch', draw: drawPlug, dy: 760 },
        { id: 'trim', name: 'Trimmer', draw: drawTrimmer, dy: 690 }
      ];
      B.tools = {};
      defs.forEach(function (d, i) {
        var cx = cols[i];
        mk('rect', { x: cx - 82, y: 140, width: 164, height: 800, rx: 16, fill: '#3b404d' }, svg);
        lbl(cx, 190, d.name, 'tirerepair-lbl').setAttribute('style', 'font-size:27px');
        var T = makeTool(d.draw, [cx, d.dy]);
        T.g.setAttribute('aria-label', d.name);
        B.tools[d.id] = T;
      });
      st.fx = mk('g', {}, svg);
      dragPliers(B.tools.pliers); dragReamer(B.tools.reamer); dragPlug(B.tools.plug); dragTrim(B.tools.trim);
      fb.innerHTML = ''; act.innerHTML = '';
      say('<b>The tire is off the rim.</b> This cut-away shows the tread from the side: the outside (road side) on top, the inside on the bottom. Use the tools in the right order.', 'good');
      benchStep();
    }
    function placeNail() { var B = st.b; B.nail.setAttribute('transform', 'translate(' + HX + ',' + (HEAD0 - B.pull) + ')'); }
    function allTools() { var t = st.b.tools; return [t.pliers.g, t.reamer.g, t.plug.fixed ? null : t.plug.g, t.trim.g]; }
    function benchStep(msg, glow) {
      var B = st.b;
      if (!msg) {
        if (B.trimmed) { msg = 'Done! The tire goes back on the rim.'; glow = []; }
        else if (B.grip) { msg = 'Pull the pliers straight up to get it out (or tap ▲ Pull up below).'; glow = [B.tools.pliers.g]; }
        else if (B.reaming && !B.reamed) { msg = 'Drag the reamer down and up (or tap ▼ and ▲ below): ' + (4 - B.strokes) + ' more.'; glow = [B.tools.reamer.g]; }
        else if (B.pushing) { msg = 'Push the plug-patch up until the patch is flat inside (or tap ▲ Push it up below).'; glow = [B.tools.plug.g]; }
        else if (B.nailIn && B.pull === 0) { msg = 'Drag (or tap) a tool, then the hole. Which tool comes first?'; glow = allTools(); }
        else { msg = 'Drag (or tap) the next tool, then the hole. Which one is next?'; glow = allTools(); }
      }
      showStep(msg); nextOn((glow || []).concat(allBtns()));
    }
    function nearHole(x, y) { return Math.abs(x - HX) < 90 && y > 240 && y < 720; }
    function ring(on, near) { st.b.target.setAttribute('class', 'tirerepair-ring' + (on ? ' on' : '') + (near ? ' near' : '')); }
    function benchMistake(T, key, html) {
      T.cancel(); goHome(T); ring(false);
      oops(key);
      say(html, 'bad');
      benchStep();
    }
    var NAIL_FIRST = '<b>✗ Pull the nail out first.</b> It’s still in the hole, so nothing else can go in. <div class="rightans">Use the pliers to pull the nail straight out.</div>';

    /* pliers */
    function drawPliers(g) {
      mk('rect', { x: -55, y: -265, width: 110, height: 280, fill: 'transparent' }, g);
      mk('path', { d: 'M -10,-88 Q -48,-170 -40,-250', fill: 'none', stroke: '#c8121b', 'stroke-width': 22, 'stroke-linecap': 'round' }, g);
      mk('path', { d: 'M 10,-88 Q 48,-170 40,-250', fill: 'none', stroke: '#c8121b', 'stroke-width': 22, 'stroke-linecap': 'round' }, g);
      mk('polygon', { points: '-10,0 10,0 15,-72 -15,-72', fill: '#8f98a3', stroke: '#4b525a', 'stroke-width': 3 }, g);
      mk('line', { x1: 0, y1: -4, x2: 0, y2: -66, stroke: '#4b525a', 'stroke-width': 2 }, g);
      mk('circle', { cx: 0, cy: -82, r: 15, fill: '#6b737d', stroke: '#3a3f45', 'stroke-width': 3 }, g);
    }
    function dragPliers(T) {
      var B = st.b;
      drag(T, {
        tapTo: function (x, y) { if (B.nailIn && (nearHole(x, y) || dist(x, y, HX, HEAD0 - B.pull) < 120)) { x = HX; y = HEAD0 - B.pull; } tapUse(T, x, y); },
        down: function () { ring(true); },
        move: function (x, y) {
          if (B.grip) {
            if (!B.out) {
              B.pull = Math.max(B.pull, Math.min(365, B.gy - y)); T.place(HX, HEAD0 - B.pull); placeNail();
              if (B.pull >= 190) { B.pull = 365; T.place(HX, HEAD0 - B.pull); placeNail(); B.out = true; B.nailIn = false; sfx.click(); F.tone(240, 0.12, 0.15, 'triangle'); say('<b>✓ The ' + (st.cur.obj === 'screw' ? 'screw' : 'nail') + ' is out.</b> Now the hole needs to be cleaned up before anything goes in.', 'good'); benchStep('Drag the pliers away and let go.', [T.g]); }
            } else { T.place(x, y); B.nail.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
            return;
          }
          T.place(x, y);
          ring(true, nearHole(x, y));
          if (B.nailIn && dist(x, y, HX, HEAD0 - B.pull) < 70) { B.grip = true; B.gy = y + B.pull; T.place(HX, HEAD0 - B.pull); sfx.click(); ring(false); benchStep(); }
        },
        up: function () {
          ring(false);
          if (B.grip && B.out) {
            B.grip = false;
            var nx = T.x, ny = T.y;
            var fx = 240 + rnd(-40, 40); B.nail.setAttribute('transform', 'translate(' + fx + ',830) rotate(90)');
            if (B.nail.animate) B.nail.animate([{ transform: 'translate(' + nx + 'px,' + ny + 'px) rotate(0deg)' }, { transform: 'translate(' + fx + 'px,830px) rotate(90deg)' }], { duration: 600, easing: 'ease-in' });
            goHome(T); benchStep(); return;
          }
          if (B.grip) { B.grip = false; goHome(T); benchStep(B.pull > 0 ? 'Grab the nail with the pliers again and pull it all the way out.' : null, B.pull > 0 ? [T.g] : null); return; }
          if (!B.nailIn && nearHole(T.x, T.y)) say('The ' + (st.cur.obj === 'screw' ? 'screw' : 'nail') + ' is already out. Pick the next tool.', 'bad');
          goHome(T);
        }
      });
    }
    /* reamer */
    function drawReamer(g) {
      mk('rect', { x: -80, y: -280, width: 160, height: 295, fill: 'transparent' }, g);
      mk('rect', { x: -8, y: -232, width: 16, height: 212, fill: 'url(#trsteel)' }, g);
      for (var y = -222; y < -24; y += 16) mk('line', { x1: -8, y1: y, x2: 8, y2: y - 9, stroke: '#4b525a', 'stroke-width': 3 }, g);
      mk('polygon', { points: '-8,-22 8,-22 0,0', fill: '#9aa3ad' }, g);
      mk('rect', { x: -75, y: -272, width: 150, height: 42, rx: 18, fill: '#f2b51c', stroke: '#9a6f00', 'stroke-width': 3 }, g);
    }
    function dragReamer(T) {
      var B = st.b;
      drag(T, {
        down: function () { ring(true); },
        move: function (x, y) {
          if (B.reaming && !B.reamed) {
            var ty = Math.max(320, Math.min(650, y)); T.place(HX, ty);
            if (B.side === 'top' && ty > 500) { B.side = 'deep'; stroke(); }
            else if (B.side === 'deep' && ty < 430) { B.side = 'top'; stroke(); }
            return;
          }
          T.place(x, y);
          var near = nearHole(x, y); ring(true, near);
          if (!near || B.reamed) return;
          if (B.nailIn) return benchMistake(T, 'ream-nail', NAIL_FIRST);
          B.reaming = true; B.side = 'top'; ring(false); T.place(HX, Math.max(320, Math.min(650, y))); sfx.click(); benchStep();
        },
        up: function () {
          ring(false);
          if (B.reamed && !B.reaming && nearHole(T.x, T.y)) say('The hole is already reamed. Pick the next tool.', 'bad');
          B.reaming = false; goHome(T); benchStep();
        }
      });
      function stroke() {
        B.strokes++; B.hw = 10 + B.strokes * 3;
        B.hole.setAttribute('x', HX - B.hw / 2); B.hole.setAttribute('width', B.hw);
        F.noise(0.25, 0.12, 1800);
        if (B.strokes >= 4) {
          B.reamed = true;
          B.hole.setAttribute('fill', '#121216');
          say('<b>✓ Reamed.</b> The reamer cleaned out the hole and made it smooth and round, so the plug can fill it and seal.', 'good');
          benchStep('Let go of the reamer. Then drag (or tap) the next tool, then the hole.', [T.g]);
        } else benchStep();
      }
    }
    /* plug-patch (patch at the anchor, stem pointing up) */
    function drawPlug(g) {
      mk('rect', { x: -78, y: -410, width: 156, height: 432, fill: 'transparent' }, g);
      st.b.stem = mk('rect', { x: -9, y: -372, width: 18, height: 372, fill: '#4a3424' }, g);
      st.b.wire = mk('g', {}, g);
      mk('line', { x1: 0, y1: -372, x2: 0, y2: -398, stroke: '#c0c6cc', 'stroke-width': 4 }, st.b.wire);
      mk('circle', { cx: 0, cy: -402, r: 6, fill: 'none', stroke: '#c0c6cc', 'stroke-width': 3 }, st.b.wire);
      mk('ellipse', { cx: 0, cy: 0, rx: 72, ry: 12, fill: '#6b4a2b', stroke: '#e07b20', 'stroke-width': 4 }, g);
    }
    function dragPlug(T) {
      var B = st.b, hinted = false;
      drag(T, {
        down: function () { ring(true); hinted = false; },
        move: function (x, y) {
          if (B.pushing) {
            var py = Math.max(SEAT, Math.min(900, y)); T.place(HX, py);
            if (py <= SEAT + 1) seat();
            return;
          }
          T.place(x, y);
          var fromIn = Math.abs(x - HX) < 70 && y >= SEAT && y < 960;
          var fromOut = Math.abs(x - HX) < 90 && y > 240 && y < SEAT;
          ring(true, fromIn || fromOut);
          if (!fromIn && !fromOut) return;
          if (B.nailIn) return benchMistake(T, 'plug-nail', NAIL_FIRST);
          if (!B.reamed) return benchMistake(T, 'plug-ream', '<b>✗ Ream the hole first.</b> The reamer cleans out the hole and makes it smooth and round. A plug pushed into a dirty, ragged hole may not seal, and it can leak again. <div class="rightans">Drag the reamer in and out of the hole a few times. Then put in the plug-patch.</div>');
          if (fromOut) {
            if (!hinted) { hinted = true; say('<b>From the inside.</b> The patch part has to end up flat against the <b>inside</b> of the tire. Bring the plug-patch up from below the tread, under the hole.', 'bad'); }
            return;
          }
          B.pushing = true; ring(false); T.place(HX, Math.max(SEAT, y)); benchStep();
        },
        up: function () { ring(false); if (B.plugged) return; B.pushing = false; goHome(T); benchStep(); }
      });
      function seat() {
        B.pushing = false; B.plugged = true; T.fixed = true; T.cancel(); T.place(HX, SEAT);
        T.g.classList.remove('tirerepair-tool');
        sfx.click();
        say('<b>✓ The plug-patch is in.</b> The plug fills the hole, and the patch seals the inside of the tire. The extra stem sticks out of the tread.', 'good');
        benchStep();
      }
    }
    /* trimmer */
    function drawTrimmer(g) {
      mk('rect', { x: -32, y: -252, width: 64, height: 266, fill: 'transparent' }, g);
      mk('rect', { x: -16, y: -240, width: 32, height: 152, rx: 10, fill: '#2f6fdb', stroke: '#1d3f75', 'stroke-width': 3 }, g);
      mk('polygon', { points: '-12,-90 12,-90 12,-22 -12,0', fill: '#d5dbe1', stroke: '#7d858f', 'stroke-width': 3 }, g);
    }
    function dragTrim(T) {
      var B = st.b;
      drag(T, {
        down: function () { ring(true); },
        move: function (x, y) {
          T.place(x, y);
          if (B.trimmed) return;
          if (B.plugged) { ring(false); if (dist(x, y, HX, 285) < 75) snip(); return; }
          var near = nearHole(x, y); ring(true, near);
          if (!near) return;
          if (B.nailIn) return benchMistake(T, 'trim-nail', NAIL_FIRST);
          benchMistake(T, 'trim-early', '<b>✗ Nothing to trim yet.</b> You trim the extra plug stem that sticks out after the plug-patch is in. <div class="rightans">' + (B.reamed ? 'Next: push the plug-patch in from the inside.' : 'Next: ream the hole, then push the plug-patch in from the inside.') + '</div>');
        },
        up: function () { ring(false); goHome(T); if (!B.trimmed) benchStep(); }
      });
      function snip() {
        B.trimmed = true; T.cancel(); goHome(T); sfx.clip();
        B.stem.setAttribute('y', -342); B.stem.setAttribute('height', 342); B.wire.style.display = 'none';
        var piece = mk('g', {}, st.fx);
        mk('rect', { x: HX - 9, y: 270, width: 18, height: 30, fill: '#4a3424' }, piece);
        if (piece.animate) piece.animate([{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(-180px,540px) rotate(-120deg)' }], { duration: 800, easing: 'ease-in', fill: 'forwards' });
        say('<b>✓ Trimmed flush.</b> The stem is cut even with the tread. The repair is done. Next: put the tire back on the rim and fill it.', 'good');
        benchStep();
        st.busy = true;
        later(function () { st.busy = false; inflatePhase(); }, 2000);
      }
    }

    /* ================= fill it and check it ================= */
    var DIAL = { x: 1330, y: 235, r: 130 };
    function inflatePhase() {
      var c = st.cur; st.phase = 'inflate'; st.p = 0; st.filling = false; st.rechecked = false;
      drawTire({ valveLabel: true });
      drawObject(c, true);
      st.wet = mk('g', {}, svg); svg.insertBefore(st.wet, st.zoneG);
      /* gauge */
      var g = mk('g', {}, svg);
      mk('circle', { cx: DIAL.x, cy: DIAL.y, r: DIAL.r + 12, fill: '#2b2f3a' }, g);
      mk('circle', { cx: DIAL.x, cy: DIAL.y, r: DIAL.r, fill: '#fbfbf7', stroke: '#8a929c', 'stroke-width': 5 }, g);
      for (var v = 0; v <= 60; v += 5) {
        var a = (-135 + 4.5 * v) * Math.PI / 180, big = v % 10 === 0;
        mk('line', { x1: DIAL.x + Math.sin(a) * (DIAL.r - (big ? 26 : 16)), y1: DIAL.y - Math.cos(a) * (DIAL.r - (big ? 26 : 16)), x2: DIAL.x + Math.sin(a) * (DIAL.r - 6), y2: DIAL.y - Math.cos(a) * (DIAL.r - 6), stroke: '#2b2b33', 'stroke-width': big ? 5 : 3 }, g);
        if (big) { var n = mk('text', { x: DIAL.x + Math.sin(a) * (DIAL.r - 50), y: DIAL.y - Math.cos(a) * (DIAL.r - 50) + 9, 'text-anchor': 'middle', style: 'font:800 26px system-ui,sans-serif;fill:#2b2b33' }, g); n.textContent = v; }
      }
      lbl(DIAL.x, DIAL.y + 70, 'PSI', 'tirerepair-dark').setAttribute('style', 'font-size:26px');
      st.needle = mk('polygon', { points: (DIAL.x - 6) + ',' + DIAL.y + ' ' + (DIAL.x + 6) + ',' + DIAL.y + ' ' + DIAL.x + ',' + (DIAL.y - DIAL.r + 22), fill: '#c8121b' }, g);
      mk('circle', { cx: DIAL.x, cy: DIAL.y, r: 12, fill: '#2b2b33' }, g);
      st.readout = lbl(DIAL.x, DIAL.y + DIAL.r + 60, '0 psi', 'plbl');
      /* door sticker note */
      mk('rect', { x: 1095, y: 445, width: 470, height: 66, rx: 10, fill: '#fff8c4', stroke: '#e0c95a', 'stroke-width': 3 }, svg);
      lbl(1330, 489, 'Door sticker: ' + STICKER + ' psi (cold)', 'tirerepair-dark');
      /* air hose */
      st.hose = mk('path', { fill: 'none', stroke: '#1b1b1d', 'stroke-width': 16, 'stroke-linecap': 'round' }, svg);
      st.ringV = mk('circle', { cx: VAL.x, cy: VAL.y, r: 70, class: 'tirerepair-ring' }, svg);
      st.pinHit = mk('circle', { cx: VAL.x, cy: VAL.y, r: 46, fill: 'transparent', role: 'button', 'aria-label': 'Valve pin: hold to let air out', style: 'cursor:pointer' }, svg);
      var inf = makeTool(drawInflator, [1110, 610], svg, function (x, y) { st.hose.setAttribute('d', 'M ' + (x + 200) + ',' + y + ' C ' + (x + 330) + ',' + (y + 40) + ' 1500,640 1600,700'); });
      inf.g.setAttribute('aria-label', 'Air hose');
      lbl(1210, 722, 'Air hose', 'tirerepair-lbl');
      st.infT = inf;
      dragInflator(inf); pinHold();
      var sp = makeSpray([1100, 740], function (x, y) {
        if (st.phase !== 'check' && st.phase !== 'inflate') return;
        if (dist(x, y, st.cur.leak.x, st.cur.leak.y) >= st.cur.rad) return;
        if (st.phase === 'inflate' || st.p < 1) { if (!st.emptyHint) { st.emptyHint = true; say('Fill the tire to ' + STICKER + ' psi first. A leak only makes bubbles when air inside is pushing out.', 'bad'); } return; }
        if (st.rechecked) return;
        st.rechecked = true; st.sprayT.cancel(); st.mist.setAttribute('opacity', 0); goHome(st.sprayT);
        var t = lbl(st.cur.leak.x, st.cur.leak.y - 60, 'No bubbles!', 'plbl', 'middle', st.fx); fadeIn(t);
        say('<b>✓ No bubbles.</b> The repair is sealed. Air is staying in the tire.', 'good');
        checkStep();
      }, [1190, 870, 'end']);
      st.done = svgBtn(1360, 800, 220, 110, ['🚗 All done'], doneTap);
      st.emptyHint = false;
      setDial(0);
      fb.innerHTML = ''; act.innerHTML = '';
      say('<b>The tire is back on the rim.</b> Now fill it to the number on the driver’s door sticker: ' + STICKER + ' psi.', 'good');
      inflateStep();
    }
    function setDial(p) {
      st.needle.setAttribute('transform', 'rotate(' + (-135 + 4.5 * Math.min(60, p)) + ' ' + DIAL.x + ' ' + DIAL.y + ')');
      st.readout.textContent = Math.round(p) + ' psi';
    }
    function inRange() { return Math.abs(st.p - STICKER) <= 1; }
    function inflateStep() {
      if (st.phase !== 'inflate') return checkStep();
      if (st.filling) return showStep('Keep holding the air hose on the valve. Let go at ' + STICKER + '.'), nextOn([].slice.call(act.querySelectorAll('button')));
      if (st.leaking) return showStep('Keep holding the valve pin. Let go at ' + STICKER + '.'), nextOn([]);
      if (st.p > STICKER + 1) { showStep('Too high. Press and hold the valve stem to let air out.'); return nextOn([st.pinHit]); }
      if (st.p > 0) { showStep('Still low. Hold the air hose on the valve again.'); return nextOn([st.infT.g]); }
      showStep('Drag the air hose onto the valve stem and hold it there (or tap it, then tap the valve).'); nextOn([st.infT.g]);
    }
    function settle() {
      if (st.phase === 'inflate' && inRange()) {
        st.phase = 'check';
        say('<b>✓ ' + Math.round(st.p) + ' psi.</b> That matches the door sticker. Is the job finished?', 'good');
      }
      inflateStep();
    }
    function checkStep() {
      if (st.rechecked) { showStep('No bubbles. Tap All done.'); return nextOn([st.done]); }
      showStep('Check your work: spray the repair again, or tap All done.');
      nextOn([st.sprayT.g, st.done]);
    }
    function doneTap() {
      if (st.phase === 'inflate') { say('Fill the tire to ' + STICKER + ' psi first (the door sticker number).', 'bad'); return; }
      if (st.phase !== 'check') return;
      if (!st.rechecked) {
        oops('recheck');
        say('<b>✗ You skipped the re-check.</b> A repair that didn’t seal will slowly leak again, and you’d only find out when the tire is low on the road. <div class="rightans">Spray soapy water on the repair again. No bubbles means it’s sealed.</div>', 'bad');
        showStep('Drag the spray bottle over the repair (or tap it, then the repair).'); nextOn([st.sprayT.g]);
        return;
      }
      st.phase = 'casedone'; st.cur.verdict = 'repaired'; nextOn([]);
      F.sfx.vroom && F.sfx.vroom();
      say('<b>✓ Fixed the right way.</b> Pulled it out, reamed the hole, plug-patch from the inside, trimmed, filled to ' + STICKER + ' psi, and re-checked with soapy water.', 'good');
      nextCaseBtn();
    }
    function drawInflator(g) {
      mk('rect', { x: -15, y: -45, width: 230, height: 130, fill: 'transparent' }, g);
      mk('rect', { x: 0, y: -14, width: 56, height: 28, rx: 6, fill: '#c99a2e', stroke: '#8a6516', 'stroke-width': 3 }, g);
      mk('rect', { x: 50, y: -30, width: 150, height: 60, rx: 18, fill: '#3b404d', stroke: '#1b1d24', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 110,30 L 104,74 L 128,74 L 140,30 Z', fill: '#c8121b', stroke: '#7a0a10', 'stroke-width': 3 }, g);
    }
    function dragInflator(T) {
      drag(T, {
        can: function () { return st.phase === 'inflate' || st.phase === 'check'; },
        down: function () { st.ringV.setAttribute('class', 'tirerepair-ring on'); },
        move: function (x, y) {
          var d = dist(x, y, VAL.x, VAL.y);
          if (st.filling) { if (d < 120) return; stopFill(); }
          T.place(x, y);
          st.ringV.setAttribute('class', 'tirerepair-ring on' + (d < 80 ? ' near' : ''));
          if (d < 80) { T.place(VAL.x, VAL.y); st.ringV.setAttribute('class', 'tirerepair-ring'); startFill(); }
        },
        up: function () { st.ringV.setAttribute('class', 'tirerepair-ring'); stopFill(); goHome(T); settle(); }
      });
    }
    function startFill() {
      if (st.filling) return;
      if (st.phase === 'check') { st.phase = 'inflate'; st.rechecked = false; }
      st.filling = true; inflateStep();
      var last = performance.now(), hiss = 0, gen = st.gen;
      (function step(now) {
        if (!st.filling || gen !== st.gen) return;
        var dt = Math.min(0.1, (now - last) / 1000); last = now;
        st.p = Math.min(50, st.p + 5 * dt); setDial(st.p);
        hiss += dt; if (hiss > 0.14) { hiss = 0; F.noise(0.14, 0.08, 2600); }
        if (st.p > STICKER + 6 && !st.warned) { st.warned = true; say('<b>⚠️ Way past ' + STICKER + ' psi!</b> Let go of the air hose.', 'bad'); }
        requestAnimationFrame(step);
      })(last);
    }
    function stopFill() { if (st.filling) { st.filling = false; st.warned = false; } }
    function pinHold() {
      var holding = false;
      st.pinHit.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.filling || st.p <= 0 || (st.phase !== 'inflate' && st.phase !== 'check')) return;
        ev.preventDefault(); F.audio();
        st.pinHit.setPointerCapture(ev.pointerId); holding = true; st.leaking = true;
        if (st.phase === 'check') { st.phase = 'inflate'; st.rechecked = false; }
        inflateStep();
        var last = performance.now(), hiss = 0, gen = st.gen;
        (function step(now) {
          if (!holding || gen !== st.gen) return;
          var dt = Math.min(0.1, (now - last) / 1000); last = now;
          st.p = Math.max(0, st.p - 3 * dt); setDial(st.p);
          hiss += dt; if (hiss > 0.13) { hiss = 0; F.noise(0.13, 0.06, 6000); }
          requestAnimationFrame(step);
        })(last);
      });
      function up() { if (!holding) return; holding = false; st.leaking = false; settle(); }
      st.pinHit.addEventListener('pointerup', up); st.pinHit.addEventListener('pointercancel', up);
    }

    /* ================= end ================= */
    function finish() {
      st.phase = 'end';
      base();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#trwall)' }, svg);
      lbl(800, 130, '🛞 All four tires are done', 'plbl').setAttribute('style', 'font-size:56px');
      st.order.forEach(function (c, i) {
        var y = 280 + i * 140;
        mk('rect', { x: 230, y: y - 60, width: 1140, height: 100, rx: 18, fill: c.miss ? '#3a2b33' : '#21392c', stroke: c.miss ? '#ff8a8a' : '#22c55e', 'stroke-width': 4 }, svg);
        lbl(270, y + 6, c.name, 'tirerepair-lbl', 'start').setAttribute('style', 'font-size:34px');
        lbl(1330, y + 6, (c.verdict === 'repaired' ? 'Repaired' : 'Replaced') + (c.miss ? ' (' + c.miss + ' mistake' + (c.miss > 1 ? 's' : '') + ')' : ''), 'tirerepair-lbl', 'end').setAttribute('style', 'font-size:34px');
      });
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:tirerepair', pct); if (!st.mistakes) ui.confetti();
      showStats();
      say('<b>🎉 All four tires are handled!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>Remember:</b> spray soapy water to find a slow leak (bubbles grow at the leak). A small hole like a nail in the <b>tread</b> can be repaired. A hole in the <b>sidewall</b> or shoulder, or a big cut, means a new tire: never repair the sidewall. Both repairs are used. Your teacher’s lab plugs from the outside. The Tire Industry Association and most tire shops recommend the full shop repair: tire off the rim, pull the nail, ream the hole, plug-patch from the inside, trim it. Fill to the door sticker number and spray again: no bubbles means it’s sealed.</div>', 'good');
      buttons([['Do it again', reset, true]]);
      showStep('Read your results, or tap Do it again.');
      nextOn(allBtns());
    }

    function reset() {
      ui.stopTalk(); clearTimers();
      var gen = st ? st.gen + 1 : 1;
      st = { gen: gen, mistakes: 0, ci: 0, busy: false, phase: 'find' };
      st.order = CASES.map(function (c) { var o = {}; for (var k in c) o[k] = c[k]; return o; }).sort(function () { return Math.random() - 0.5; });
      st.cur = st.order[0]; st.cur.flags = {}; st.cur.miss = 0;
      fb.innerHTML = ''; act.innerHTML = '';
      startCase();
    }
    reset();
  };
})();
