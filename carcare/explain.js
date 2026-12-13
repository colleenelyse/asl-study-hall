/* asl.cool/carcare: short animated explanations (2026-12-12, Colleen: explanations as visual and animated as possible, while
   learning AND after a mistake).
   CC.explainers = [{ id, title, units, match, skip, lesson, cap, dur, w, h, art(), draw(box) }]
     match   regex tested against the question text + the right answer (app.js exFor). skip = a regex that rules a question out.
     units   the unit ids it belongs to; a question from another unit never gets it.
     lesson  regex tested against a lesson section's title (the "Show me" chip on the unit page).
     art()   the SVG inside. It is drawn as the LAST frame; each moving part carries class "a" and its own --a (an animation
             shorthand) and only moves while the svg has class "ex-on". So with reduced motion the student sees the last frame,
             fully labeled, and nothing moves. Never put a transform attribute on an element with class "a" (wrap it in a g).
     draw(box) plays it once inside box, then shows "Play again".
   CC.ex.find(text, unit) → the explainer for a question, or null.  CC.ex.btn(id, chip) → the "Show me" button html.
   CC.ex.forLesson(unit, title) → the explainer for a lesson section, or null.  Buttons work by one click handler (no autoplay).
   Facts follow the site's own notes (data1.js, data2.js, finalstyle.js) and the class answers ("For your class"). */
window.CC = window.CC || {};
(function () {
  var CSS = '' +
    '.exbtn{display:inline-flex;align-items:center;flex-wrap:wrap;min-height:44px;border:2px solid var(--yellow,#f5c537);background:rgba(245,197,55,.12);color:#ffe7a3;border-radius:999px;padding:6px 14px;font-weight:800;font-size:16px;margin:8px 8px 4px 0;text-align:left;line-height:1.25}' +
    '.exbtn:hover{background:rgba(245,197,55,.24)}.exbtn[aria-expanded="true"]{background:var(--yellow,#f5c537);color:#2a1f00}' +
    '.exbtn:focus-visible,.exagain:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.exbtn .exn{font-weight:700}.exchip{font-size:15px;min-height:44px;padding:5px 12px}' +
    '.exbox{background:#161935;border:2px solid #3a4070;border-radius:14px;padding:10px 12px 12px;margin:6px 0 10px;color:#eef0fa;max-width:100%}' +
    '.exbox .exh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px;font-size:17px;font-weight:800;color:#eef0fa}' +
    '.exbox .exstage svg{display:block;margin:0 auto;width:100%;height:auto;max-height:min(56vh,360px);border-radius:10px;background:#0e1124}' +
    '.exbox .excap{margin:8px 0 4px;font-size:17px;line-height:1.5;color:#eef0fa}' +
    '.exbox .exctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px}' +
    '.exbox .exagain{min-height:44px;border:2px solid #8d94c8;background:transparent;color:#eef0fa;border-radius:10px;padding:6px 14px;font-weight:800;font-size:16px}' +
    '.exbox .exagain:hover{background:rgba(141,148,200,.18)}' +
    '.exbox .exstill{font-size:14px;color:#c9cede;margin:6px 0 0}' +
    '.exbox .exbigbtn{display:none}' +
    '.exbox.exbig{position:fixed;inset:0;z-index:2000;margin:0!important;border:0;border-radius:0;padding:0;background:#0e1124;display:flex;align-items:center;justify-content:center}' +
    '.exbox.exbig .exh,.exbox.exbig .excap,.exbox.exbig .exstill{display:none}' +
    '.exbox.exbig .exstage svg{transform:rotate(90deg);width:var(--bigw);max-width:none;max-height:none;flex:none}' +
    '.exbox.exbig .exctl{position:fixed;top:8px;left:8px;right:8px;z-index:2001;justify-content:flex-end}' +
    '.exgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}' +
    '.excard{background:var(--card,#1b1e3a);border:1px solid var(--line,#353a62);border-radius:14px;padding:12px 14px}' +
    '.excard h3{margin:4px 0 6px;font-size:19px}.excard p{margin:0 0 4px;font-size:16px;line-height:1.45}' +
    '.excard .exu{display:inline-block;font-size:13px;font-weight:800;border-radius:999px;padding:2px 10px;color:#0d0f20}' +
    '.excard .exbox{margin-top:8px}.excard:has(.exbox){grid-column:1/-1}' +
    '@media (max-width:620px){.exbox .exbigbtn{display:inline-flex}.exbox{padding:8px}.exbox .excap{font-size:16px}.exgal{grid-template-columns:1fr}}' +
    '.ex-on .a{animation:var(--a);transform-box:var(--tb,fill-box);transform-origin:var(--o,center)}' +
    '@keyframes exFade{from{opacity:0}}' +
    '@keyframes exOut{from{opacity:1}}' +
    '@keyframes exPop{from{opacity:0;transform:scale(.35)}}' +
    '@keyframes exIn{from{opacity:0;transform:translateX(-14px)}}' +
    '@keyframes exMove{from{transform:translate(var(--dx,0px),var(--dy,0px))}}' +
    '@keyframes exRot{from{transform:rotate(var(--r,0deg))}}' +
    '@keyframes exSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
    '@keyframes exDraw{from{stroke-dashoffset:1}}' +
    '@keyframes exFlow{from{stroke-dashoffset:var(--fl,14)}}' +
    '@keyframes exScaleX{from{transform:scaleX(var(--sx,0))}}' +
    '@keyframes exScaleY{from{transform:scaleY(var(--sy,0))}}' +
    '@keyframes exGrow{from{transform:scale(var(--k,2))}}' +
    '@keyframes exHot{from{fill:var(--c0,#b8bfd0)}}' +
    '@keyframes exFlash{0%{opacity:0}15%{opacity:1}30%{opacity:.15}45%{opacity:1}60%{opacity:.25}75%{opacity:1}100%{opacity:1}}' +
    '@keyframes exPump{0%,100%{transform:none}50%{transform:rotate(var(--r,10deg))}}' +
    '@keyframes exShuttle{0%,100%{transform:none}50%{transform:translateX(var(--dx,12px))}}' +
    '@keyframes exSweep{0%{transform:none}25%{transform:rotate(var(--r,6deg))}75%{transform:rotate(calc(var(--r,6deg) * -1))}100%{transform:none}}' +
    '@keyframes exJack{0%{transform:translateY(26px)}45%{transform:translateY(-10px)}75%{transform:translateY(-10px)}100%{transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.ex-on .a{animation:none!important}}';
  function css() { if (document.getElementById('excss')) return; var s = document.createElement('style'); s.id = 'excss'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function still() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* ---------- drawing helpers ---------- */
  var INK = '#eef0fa', MUTE = '#c9cede', YEL = '#f5c537', STEEL = '#8d94a8', LITE = '#c9cede', FLUID = '#ffc94a';
  /* A(name, seconds, delay, {n: repeats, e: easing, v: 'more css vars', c: 'more classes'}) → class + style for one moving part */
  function A(name, dur, delay, o) {
    o = o || {};
    return ' class="a' + (o.c ? ' ' + o.c : '') + '" style="--a:' + name + ' ' + dur + 's ' + (o.e || 'ease-out') + ' ' + delay + 's ' + (o.n || 1) + ' both' + (o.v ? ';' + o.v : '') + '"';
  }
  function tx(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 16) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.f || INK) + '" text-anchor="' + (o.a || 'start') + '"' + (o.m ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : '') + '>' + esc(s) + '</text>';
  }
  function bd(x, y, n, col) {
    return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (col || YEL) + '"/><text x="' + x + '" y="' + (y + 5) + '" font-size="14" font-weight="900" fill="#1b1d2a" text-anchor="middle">' + n + '</text>';
  }
  /* a numbered label that pops in at delay; o.ln = [x1, y1, x2, y2] leader line; o.c = badge color */
  function lab(x, y, n, s, delay, o) {
    o = o || {};
    var ln = o.ln ? '<line x1="' + o.ln[0] + '" y1="' + o.ln[1] + '" x2="' + o.ln[2] + '" y2="' + o.ln[3] + '" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>' : '';
    return '<g' + A('exPop', 0.45, delay) + '>' + ln + bd(x, y, n, o.c) + tx(x + 18, y + 5, s, { s: o.s || 15, f: o.f }) + '</g>';
  }
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9 + (w || 3), p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + (x2 - 4 * Math.cos(a)) + '" y2="' + (y2 - 4 * Math.sin(a)) + '" stroke="' + col + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1) + '" fill="' + col + '"/>';
  }
  /* a line that draws itself (pathLength 1) */
  function drawPath(d, col, w, dur, delay, o) {
    o = o || {};
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"' + A('exDraw', dur, delay, { e: o.e || 'linear' }) + '/>';
  }
  function g(attrs, inner) { return '<g' + attrs + '>' + inner + '</g>'; }
  function pts(a) { return a.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }
  /* a curved band (brake shoe): angles in degrees, math style (0 = right, 90 = up) */
  function band(cx, cy, r1, r2, a0, a1) {
    function P(r, a) { a = a * Math.PI / 180; return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy - r * Math.sin(a)).toFixed(1); }
    var big = Math.abs(a1 - a0) > 180 ? 1 : 0;
    return 'M' + P(r2, a0) + ' A' + r2 + ' ' + r2 + ' 0 ' + big + ' 0 ' + P(r2, a1) + ' L' + P(r1, a1) + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 1 ' + P(r1, a0) + ' Z';
  }

  /* ---------- the explainers ---------- */
  var X = [];

  /* 1. Brake pedal to wheel (data2.js "The path, pedal to wheel" + order "brakepath") */
  X.push({ id: 'brakepath', title: 'Brake pedal to wheel', units: ['brakes'], dur: 4.6, w: 620, h: 330,
    match: /master cylinder|brake (line|hose)s?|hydraulic|booster|pedal to (the )?wheel|caliper piston|foot.{0,20}(push|pressure)|fluid (still )?(reach|get)/i,
    skip: /semi|air brakes|DOT ?\d|hygroscopic|boil|level|reservoir|\brods?\b/i,
    lesson: /pedal to wheel/i,
    cap: 'Your foot pushes the master cylinder, and it pushes brake fluid through the steel lines and the rubber hose. Fluid can’t be squeezed, so the push reaches the caliper, and its piston clamps the pads onto the spinning rotor.',
    art: function () {
      var pedal = '<line x1="60" y1="60" x2="52" y2="182" stroke="' + LITE + '" stroke-width="7" stroke-linecap="round"/><rect x="34" y="176" width="36" height="14" rx="4" fill="' + STEEL + '"/><circle cx="60" cy="60" r="6" fill="' + LITE + '"/>';
      return '' +
        '<g transform="rotate(-10 60 60)">' + g(A('exRot', 0.6, 0.2, { v: '--r:10deg;--tb:view-box;--o:60px 60px' }), pedal) + '</g>' +
        '<line x1="67" y1="120" x2="101" y2="146" stroke="' + LITE + '" stroke-width="4"/>' +
        '<circle cx="130" cy="150" r="30" fill="#2c3260" stroke="#6b72a8" stroke-width="3"/>' +
        '<rect x="172" y="104" width="56" height="34" rx="5" fill="rgba(255,201,74,.18)" stroke="' + LITE + '" stroke-width="2"/><rect x="175" y="117" width="50" height="19" rx="3" fill="' + FLUID + '" opacity=".85"/>' +
        '<rect x="160" y="138" width="80" height="24" rx="4" fill="' + STEEL + '"/>' +
        g(A('exMove', 0.5, 0.8, { v: '--dx:-10px' }), '<rect x="174" y="142" width="16" height="16" rx="2" fill="#5a6080"/>') +
        '<path d="M240 150 H372" stroke="' + STEEL + '" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M372 150 C 405 150, 410 172, 446 172" fill="none" stroke="#9aa0bd" stroke-width="12"/><path d="M372 150 C 405 150, 410 172, 446 172" fill="none" stroke="#3d4058" stroke-width="8"/>' +
        drawPath('M240 150 H372 C 405 150, 410 172, 446 172 H462', FLUID, 3.5, 1.4, 1.1) +
        /* rotor seen from its edge, then pads and piston, then the caliper over the rotor's edge */
        '<rect x="494" y="120" width="14" height="204" rx="3" fill="#b8bfd0"/>' +
        g(A('exMove', 0.5, 2.7, { v: '--dx:-9px' }), '<rect x="456" y="150" width="18" height="50" rx="3" fill="' + LITE + '"/><rect x="474" y="135" width="6" height="80" fill="#5a6080"/><rect x="480" y="135" width="14" height="80" rx="2" fill="#a67c52"/>') +
        g(A('exMove', 0.5, 2.7, { v: '--dx:9px' }), '<rect x="508" y="135" width="14" height="80" rx="2" fill="#a67c52"/><rect x="522" y="135" width="6" height="80" fill="#5a6080"/>') +
        '<path d="M446 92 H552 V250 H530 V112 H470 V250 H446 Z" fill="#6f5fb8" stroke="#b9a8f5" stroke-width="2"/>' +
        g(A('exFade', 0.4, 3.3), '<rect x="490" y="135" width="5" height="80" fill="#ff7a3d"/><rect x="507" y="135" width="5" height="80" fill="#ff7a3d"/>' + arrow(476, 236, 490, 236, YEL, 3) + arrow(526, 236, 512, 236, YEL, 3)) +
        tx(516, 284, 'Rotor', { s: 14, f: MUTE }) + tx(516, 302, '(spins with', { s: 13, f: MUTE }) + tx(516, 318, 'the wheel)', { s: 13, f: MUTE }) +
        lab(18, 222, 1, 'Pedal', 0.2) +
        lab(98, 204, 2, 'Booster', 0.7) +
        lab(150, 86, 3, 'Master cylinder', 1.0) +
        lab(262, 182, 4, 'Steel line', 1.6) +
        lab(350, 214, 5, 'Rubber hose', 2.2) +
        lab(360, 52, 6, 'Caliper squeezes the pads', 3.1, { ln: [470, 64, 486, 92] }) +
        g(A('exFade', 0.6, 3.7), tx(20, 300, 'Fluid can’t be squeezed, so your push reaches the wheel.', { s: 15, f: MUTE }));
    } });

  /* 2. Disc vs. drum (pads squeeze; shoes push out) */
  X.push({ id: 'discdrum', title: 'Disc brakes vs. drum brakes', units: ['brakes'], dur: 3.8, w: 620, h: 320,
    match: /drum|brake shoes?|\bshoes\b|wheel cylinder|pads? (with|on|go with) discs?|squeezes? the rotor|friction material/i,
    skip: /1\/8|1\/16|3\/32|thick|lining left|minimum|ABS|how much/i,
    lesson: /^(Disc|Drum) brakes/i,
    cap: 'Disc brakes: the caliper squeezes two pads against the rotor. Drum brakes: the wheel cylinder pushes two shoes out against the inside of the drum. Pads go with discs, shoes go with drums.',
    art: function () {
      var s = '';
      s += tx(155, 34, 'Disc brake', { a: 'middle', s: 20, w: 800 }) + tx(450, 34, 'Drum brake', { a: 'middle', s: 20, w: 800 });
      s += '<line x1="310" y1="16" x2="310" y2="306" stroke="#353a62" stroke-width="2"/>';
      /* disc: rotor edge-on, pads, caliper over the rotor's edge */
      s += '<rect x="148" y="90" width="14" height="172" rx="3" fill="#b8bfd0"/>';
      s += g(A('exMove', 0.6, 0.4, { v: '--dx:-9px' }), '<rect x="112" y="115" width="14" height="50" rx="3" fill="' + LITE + '"/><rect x="126" y="100" width="6" height="80" fill="#5a6080"/><rect x="132" y="100" width="16" height="80" rx="2" fill="#a67c52"/>');
      s += g(A('exMove', 0.6, 0.4, { v: '--dx:9px' }), '<rect x="162" y="100" width="16" height="80" rx="2" fill="#a67c52"/><rect x="178" y="100" width="6" height="80" fill="#5a6080"/>');
      s += '<path d="M100 64 H206 V200 H186 V82 H120 V200 H100 Z" fill="#6f5fb8" stroke="#b9a8f5" stroke-width="2"/>';
      s += g(A('exFade', 0.4, 0.9), arrow(102, 222, 140, 222, YEL, 4) + arrow(204, 222, 166, 222, YEL, 4));
      s += tx(212, 76, 'Caliper', { s: 14, f: MUTE }) + tx(168, 256, 'Rotor', { s: 14, f: MUTE }) + tx(70, 145, 'Pad', { s: 14, f: MUTE, a: 'end' }) + '<line x1="74" y1="140" x2="128" y2="140" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>';
      s += g(A('exPop', 0.45, 1.1), tx(155, 296, 'Pads SQUEEZE the rotor', { a: 'middle', s: 17, f: YEL, w: 800 }));
      /* drum: shoes inside the drum, wheel cylinder at the top */
      s += '<circle cx="450" cy="165" r="112" fill="#141833" stroke="' + STEEL + '" stroke-width="14"/>';
      s += '<circle cx="450" cy="250" r="7" fill="' + STEEL + '"/>';
      var shoe = function (a0, a1) { return '<path d="' + band(450, 165, 86, 96, a0, a1) + '" fill="' + STEEL + '"/><path d="' + band(450, 165, 96, 104, a0, a1) + '" fill="#a67c52"/>'; };
      s += g(A('exMove', 0.6, 2.0, { v: '--dx:9px' }), shoe(112, 248) + '<rect x="414" y="76" width="10" height="12" rx="2" fill="' + LITE + '"/>');
      s += g(A('exMove', 0.6, 2.0, { v: '--dx:-9px' }), shoe(-68, 68) + '<rect x="476" y="76" width="10" height="12" rx="2" fill="' + LITE + '"/>');
      s += '<rect x="424" y="74" width="52" height="16" rx="4" fill="#6b72a8"/>';
      s += '<path d="M420 106 l6 -6 l6 12 l6 -12 l6 12 l6 -12 l6 12 l6 -12 l6 12 l6 -12 l6 6" fill="none" stroke="' + LITE + '" stroke-width="2"/>';
      s += tx(450, 132, 'Wheel cylinder', { a: 'middle', s: 13, f: MUTE }) + tx(568, 60, 'Drum', { s: 14, f: MUTE }) + tx(450, 205, 'Shoes', { a: 'middle', s: 13, f: MUTE });
      s += g(A('exFade', 0.4, 2.5), arrow(432, 168, 376, 168, YEL, 4) + arrow(468, 168, 524, 168, YEL, 4));
      s += g(A('exPop', 0.45, 2.7), tx(450, 304, 'Shoes PUSH OUT into the drum', { a: 'middle', s: 17, f: YEL, w: 800 }));
      return s;
    } });

  /* 3. Brakes turn motion into heat */
  X.push({ id: 'heat', title: 'Brakes turn motion into heat', units: ['brakes'], dur: 3.8, w: 620, h: 300,
    match: /kinetic|creates the heat|into heat|heat energy/i, skip: null,
    lesson: /How brakes stop/i,
    cap: 'A moving car has motion energy (kinetic energy). Friction between the pads and the rotor changes it into heat, so the car slows down and the brakes get hot.',
    art: function () {
      var s = '';
      s += tx(30, 34, 'Motion (kinetic energy)', { s: 15 }) + '<rect x="30" y="44" width="220" height="18" rx="9" fill="#2a2f55"/>';
      s += '<rect x="30" y="44" width="6" height="18" rx="3" fill="#4ab0f5"' + A('exScaleX', 2.6, 0.3, { v: '--sx:36.7;--o:left center' }).slice(0) + '/>';
      s += tx(370, 34, 'Heat', { s: 15 }) + '<rect x="370" y="44" width="220" height="18" rx="9" fill="#2a2f55"/>';
      s += '<rect x="370" y="44" width="220" height="18" rx="9" fill="#ff6a3d"' + A('exScaleX', 2.6, 0.3, { v: '--sx:0.02;--o:left center' }) + '/>';
      s += arrow(262, 53, 356, 53, YEL, 3) + tx(309, 84, 'friction', { a: 'middle', s: 14, f: YEL });
      s += '<line x1="0" y1="262" x2="620" y2="262" stroke="#4a5080" stroke-width="3"/>';
      var car = g(A('exOut', 2.6, 0.3), '<line x1="270" y1="200" x2="314" y2="200" stroke="' + MUTE + '" stroke-width="3" stroke-linecap="round"/><line x1="258" y1="216" x2="314" y2="216" stroke="' + MUTE + '" stroke-width="3" stroke-linecap="round"/><line x1="276" y1="232" x2="314" y2="232" stroke="' + MUTE + '" stroke-width="3" stroke-linecap="round"/>').replace('<g class', '<g opacity="0" class') +
        '<path d="M330 236 V214 Q332 200 350 198 L392 196 L420 170 Q428 164 440 164 H488 Q500 164 508 176 L520 198 Q536 200 538 214 V236 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>' +
        '<path d="M426 174 L404 196 H460 V174 Z M468 174 V196 H512 L500 178 Q496 174 488 174 Z" fill="#1b1e3a"/>';
      [368, 500].forEach(function (x) {
        car += '<circle cx="' + x + '" cy="240" r="22" fill="#23253a" stroke="#4a5080" stroke-width="3"/>' +
          g(A('exFade', 0.8, 2.0), '<circle cx="' + x + '" cy="240" r="19" fill="#ff6a3d" opacity=".35"/>') +
          '<circle cx="' + x + '" cy="240" r="12" fill="#ff6a3d"' + A('exHot', 2.6, 0.3, { v: '--c0:#b8bfd0', e: 'ease-in' }) + '/>';
      });
      s += g(A('exMove', 2.6, 0.3, { v: '--dx:-280px', e: 'cubic-bezier(.15,.75,.35,1)' }), car);
      s += g(A('exPop', 0.45, 2.7), tx(434, 290, 'Hot rotors: the motion became heat', { a: 'middle', s: 15, f: '#ffb08f' }));
      return s;
    } });

  /* 4. The oil's path (data1.js "The oiling system (the path)") */
  X.push({ id: 'oilpath', title: 'The path oil takes', units: ['oil'], dur: 4.4, w: 620, h: 340,
    match: /pickup|oil pump|passages?|galler|distribution system|bypass|path|oil pan.{0,40}(pump|filter)|order.{0,30}oil|sucks/i,
    skip: /drain plug|change the oil|dipstick/i,
    lesson: /oiling system|path/i,
    cap: 'Oil goes from the pan, up the pickup tube, through the pump, through the filter, into the passages to the moving parts, and then drains back to the pan. The pump comes before the filter.',
    art: function () {
      var s = '';
      s += '<rect x="140" y="40" width="300" height="222" rx="18" fill="#232749" stroke="#4a5080" stroke-width="3"/>';
      s += '<circle cx="300" cy="72" r="12" fill="#6b72a8"/><circle cx="300" cy="180" r="30" fill="#2c3260" stroke="' + STEEL + '" stroke-width="4"/><circle cx="300" cy="180" r="8" fill="' + STEEL + '"/>';
      s += tx(262, 186, 'moving parts', { a: 'end', s: 12, f: MUTE });
      s += '<path d="M150 262 H430 L414 326 H166 Z" fill="#2f3560" stroke="#4a5080" stroke-width="3"/><path d="M156 288 H424 L414 323 H166 Z" fill="#e0a21a"/>';
      s += '<rect x="452" y="176" width="38" height="58" rx="8" fill="#4ab0f5"/><rect x="446" y="226" width="50" height="8" fill="' + STEEL + '"/>';
      var conduits = ['M250 312 V246', 'M264 238 H471 V234', 'M471 176 V110 H322 V150', 'M380 110 V72 H312'];
      conduits.forEach(function (d) { s += '<path d="' + d + '" fill="none" stroke="#3a4070" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'; });
      s += '<rect x="236" y="306" width="28" height="10" rx="2" fill="' + STEEL + '"/>';
      s += drawPath(conduits[0], FLUID, 4, 0.6, 0.6) + drawPath(conduits[1], FLUID, 4, 0.6, 1.3) + drawPath(conduits[2], FLUID, 4, 0.9, 2.0) + drawPath(conduits[3], FLUID, 4, 0.4, 2.8);
      var gear = '<circle cx="250" cy="232" r="14" fill="#6b72a8" stroke="' + LITE + '" stroke-width="2"/>';
      for (var k = 0; k < 8; k++) { var an = k * Math.PI / 4; gear += '<rect x="' + (250 + 15 * Math.cos(an) - 3).toFixed(1) + '" y="' + (232 + 15 * Math.sin(an) - 3).toFixed(1) + '" width="6" height="6" fill="' + LITE + '"/>'; }
      gear += '<circle cx="250" cy="232" r="4" fill="#1b1e3a"/>';
      s += g(A('exSpin', 0.9, 1.0, { n: 3, e: 'linear' }), gear);
      s += g(A('exFade', 0.4, 3.2), '<path d="M342 214 V282" stroke="' + FLUID + '" stroke-width="2" stroke-dasharray="4 6"/>');
      [[330, 226], [338, 248], [326, 270]].forEach(function (p, i) { s += g(A('exFade', 0.2, 3.2 + i * 0.2), '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + FLUID + '"' + A('exMove', 0.5, 3.2 + i * 0.2, { v: '--dy:-30px' }) + '/>'); });
      s += lab(24, 312, 1, 'Oil pan', 0.3, { ln: [104, 308, 168, 304] });
      s += lab(24, 276, 2, 'Pickup tube', 0.7, { ln: [124, 276, 244, 282] });
      s += lab(24, 232, 3, 'Pump', 1.1, { ln: [78, 232, 234, 232] });
      s += lab(500, 206, 4, 'Filter', 1.6);
      s += lab(452, 70, 5, 'Passages to the', 2.3) + g(A('exFade', 0.4, 2.3), tx(470, 92, 'moving parts', { s: 15 }));
      s += lab(456, 292, 6, 'Back to the pan', 3.3);
      return s;
    } });

  /* 5. 5W-30 (data1.js "SAE and viscosity") */
  X.push({ id: 'oilgrade', title: 'What 5W-30 means', units: ['oil'], dur: 4.8, w: 620, h: 330,
    match: /\d{1,2}W-\d{2}|viscosity|multi-?grade|\bW\b.{0,15}(stand|mean)|thicker|thinner|winter/i,
    skip: /donut|SAE stand/i,
    lesson: /viscosity|SAE/i,
    cap: 'In 5W-30, W means winter. When it is cold, the oil flows like a thin 5, so it reaches the parts fast. When the engine is hot, it protects like a 30. Every oil gets thinner as it heats up; the 30 means it thins out less.',
    art: function () {
      var s = '';
      s += g(A('exPop', 0.45, 0.3), '<rect x="214" y="22" width="86" height="64" rx="10" fill="rgba(124,200,255,.16)" stroke="#7cc8ff" stroke-width="3"/>');
      s += g(A('exPop', 0.45, 2.7), '<rect x="320" y="22" width="86" height="64" rx="10" fill="rgba(255,162,94,.16)" stroke="#ffa25e" stroke-width="3"/>');
      s += '<text x="310" y="72" font-size="56" font-weight="900" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace"><tspan fill="#7cc8ff">5W</tspan><tspan fill="#a4aaca">-</tspan><tspan fill="#ffa25e">30</tspan></text>';
      /* cold panel: it pours easily */
      s += '<rect x="20" y="104" width="270" height="180" rx="12" fill="#16203f" stroke="#4ab0f5" stroke-width="2"/>';
      s += tx(36, 130, 'COLD START (20°F)', { s: 15, f: '#7cc8ff', w: 800 });
      s += '<g transform="rotate(35 90 170)"><rect x="60" y="150" width="56" height="40" rx="6" fill="#e0a21a"/><rect x="116" y="162" width="18" height="10" fill="#e0a21a"/></g>';
      s += '<path d="M100 228 H156 L150 268 H106 Z" fill="none" stroke="' + LITE + '" stroke-width="3"/>';
      s += '<rect x="106" y="246" width="44" height="20" fill="#e0a21a"' + A('exScaleY', 1.4, 0.6, { v: '--sy:0;--o:center bottom' }) + '/>';
      s += '<line x1="128" y1="196" x2="128" y2="248" stroke="' + FLUID + '" stroke-width="5" stroke-dasharray="8 6"' + A('exFlow', 0.35, 0.6, { n: 4, e: 'linear', v: '--fl:14' }) + '/>';
      s += g(A('exIn', 0.5, 0.9), tx(170, 172, 'Flows like a 5', { s: 18, f: '#7cc8ff', w: 800 }) + tx(170, 196, 'Thin enough to', { s: 14, f: MUTE }) + tx(170, 214, 'reach parts fast', { s: 14, f: MUTE }));
      /* thermometer */
      s += '<rect x="302" y="118" width="16" height="132" rx="8" fill="#0e1124" stroke="' + LITE + '" stroke-width="2"/><circle cx="310" cy="256" r="12" fill="#ff6a3d"/>';
      s += '<rect x="306" y="134" width="8" height="122" rx="4" fill="#ff6a3d"' + A('exScaleY', 1.0, 1.8, { v: '--sy:.12;--o:center bottom' }) + '/>';
      /* hot panel: the film stays between the metal parts */
      s += '<rect x="330" y="104" width="270" height="180" rx="12" fill="#2a1a24" stroke="#ff8a5b" stroke-width="2"/>';
      s += tx(346, 130, 'HOT ENGINE (210°F)', { s: 15, f: '#ffa25e', w: 800 });
      s += '<rect x="346" y="226" width="120" height="18" rx="3" fill="' + STEEL + '"/><rect x="346" y="212" width="120" height="14" fill="#e0a21a"/>';
      s += '<rect x="356" y="194" width="100" height="18" rx="3" fill="' + LITE + '"' + A('exShuttle', 0.9, 3.0, { n: 2, e: 'ease-in-out', v: '--dx:12px' }) + '/>';
      s += tx(406, 266, 'oil film stays', { a: 'middle', s: 13, f: MUTE });
      s += g(A('exIn', 0.5, 2.9), tx(478, 170, 'Protects like', { s: 17, f: '#ffa25e', w: 800 }) + tx(478, 192, 'a 30', { s: 17, f: '#ffa25e', w: 800 }) + tx(478, 216, 'Still thick', { s: 14, f: MUTE }) + tx(478, 234, 'enough when hot', { s: 14, f: MUTE }));
      s += g(A('exFade', 0.6, 4.0), tx(310, 314, 'Every oil gets thinner when hot. The 30 means it thins out less.', { a: 'middle', s: 15 }));
      return s;
    } });

  /* 6. Tire wear patterns (data2.js "Wear patterns" + sort "wear") */
  X.push({ id: 'wear', title: 'Tire wear patterns', units: ['tires'], dur: 5.2, w: 640, h: 290,
    match: /wear (on|along|down|in|pattern)|worn (on|down|in|along|out on)|edges?\b|\bcenter\b|middle|cupp|scallop|feather|over-?inflat|under-?inflat/i,
    skip: /bead|drop center|\brim\b|sipe|siping|tread does|jobs/i,
    lesson: /Wear patterns|Tire pressure/i,
    cap: 'Worn down the middle means too much air (over-inflated). Worn on both edges means too little air (under-inflated). Worn on one edge means an alignment problem. Cupping (scalloped dips) means worn shocks or a balance problem.',
    art: function () {
      var s = tx(320, 30, 'Tread, cut across. The worn-away rubber fades out.', { a: 'middle', s: 15, f: MUTE });
      var cols = [
        { worn: [[0, 60], [30, 62], [60, 78], [90, 62], [120, 60], [120, 110], [0, 110]], ghost: [[0, 60], [120, 60], [90, 62], [60, 78], [30, 62]], l1: 'Middle worn', l2: 'OVER-inflated', l3: 'Too much air', l4: 'bulges the center', c: '#ff8fab' },
        { worn: [[0, 80], [24, 63], [96, 63], [120, 80], [120, 110], [0, 110]], ghost: [[0, 60], [120, 60], [120, 80], [96, 63], [24, 63], [0, 80]], l1: 'Both edges worn', l2: 'UNDER-inflated', l3: 'Too little air:', l4: 'edges carry it', c: '#7cc8ff' },
        { worn: [[0, 84], [50, 67], [120, 60], [120, 110], [0, 110]], ghost: [[0, 60], [120, 60], [50, 67], [0, 84]], l1: 'One edge worn', l2: 'Alignment', l3: 'The wheel', l4: 'is tilted', c: YEL },
        { cup: 1, l1: 'Cupping (dips)', l2: 'Shocks / balance', l3: 'The tire bounces', l4: '', c: '#5fe0a0' }];
      cols.forEach(function (c, i) {
        var x0 = 30 + i * 155, cx = x0 + 60, t = 0.4 + i * 1.15, sh = function (p) { return p.map(function (q) { return [q[0] + x0, q[1]]; }); };
        if (c.cup) {
          var d = '';
          for (var k = 0; k <= 72; k++) { var an = k * 5 * Math.PI / 180, r = 44 - 5 * (0.5 + 0.5 * Math.cos(an * 9)); d += (k ? 'L' : 'M') + (cx + r * Math.cos(an)).toFixed(1) + ' ' + (86 + r * Math.sin(an)).toFixed(1); }
          s += '<circle cx="' + cx + '" cy="86" r="44" fill="#e9ecf8" opacity="0"' + A('exOut', 0.9, t, { v: '--x:1' }) + '/>';
          s += '<path d="' + d + 'Z" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/><circle cx="' + cx + '" cy="86" r="22" fill="' + STEEL + '"/>';
        } else {
          s += '<polygon points="' + pts(sh(c.worn)) + '" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/>';
          s += '<polygon points="' + pts(sh(c.ghost)) + '" fill="#e9ecf8" opacity="0"' + A('exOut', 0.9, t) + '/>';
        }
        s += g(A('exPop', 0.45, t + 0.55), tx(cx, 168, c.l1, { a: 'middle', s: 15 }) + tx(cx, 194, c.l2, { a: 'middle', s: 17, f: c.c, w: 900 }) + tx(cx, 220, c.l3, { a: 'middle', s: 13, f: MUTE }) + (c.l4 ? tx(cx, 238, c.l4, { a: 'middle', s: 13, f: MUTE }) : ''));
      });
      s += g(A('exFade', 0.5, 4.8), tx(320, 276, 'Keep tires at the pressure on the door sticker.', { a: 'middle', s: 14, f: MUTE }));
      return s;
    } });

  /* 7. The penny test (data2.js "Tread": wear bars at 2/32 inch; Lincoln's whole head = replace) */
  X.push({ id: 'penny', title: 'The penny test (2/32 inch)', units: ['tires'], dur: 4.2, w: 620, h: 330,
    match: /penny|lincoln|tread depth|2\/32|wear bars?|bald|tread.{0,20}(legal|law)|minimum tread/i, skip: null,
    lesson: /^Tread$/i,
    cap: 'Put a penny in the tread upside down. If the tread hides part of Lincoln’s head, it is OK. If you can see all of his head, the tread is down to about 2/32 inch (the legal minimum in most states), so replace the tire.',
    art: function () {
      var s = '<line x1="310" y1="14" x2="310" y2="316" stroke="#353a62" stroke-width="2"/>';
      [[155, 256, 'Plenty of tread', 0.4, '✓ Part of his head is hidden: OK', '#5fe0a0'], [465, 279, 'Worn out', 2.2, '✗ All of his head shows: replace', '#ff8fab']].forEach(function (S) {
        var cx = S[0], top = S[1], coin = '<circle cx="' + cx + '" cy="228" r="58" fill="#c8763a" stroke="#9b5527" stroke-width="3"/><circle cx="' + cx + '" cy="228" r="51" fill="none" stroke="#b5652e" stroke-width="1.5"/>' +
          /* Lincoln's profile, drawn right side up and turned upside down: the top of his head is 2/32 inch (10 px) from the coin's edge */
          '<g transform="translate(' + cx + ' 246) rotate(180)" fill="#8a4b22"><path d="M-12 34 C-14 20,-24 10,-22 -6 C-20 -24,-4 -30,8 -26 C18 -22,20 -12,20 -6 L26 2 L20 5 C21 10,18 12,20 16 C16 22,10 22,8 24 L8 34 Z"/><path d="M-34 50 C-30 38,-18 34,-12 34 L8 34 C16 34,30 38,34 50 Z"/></g>';
        s += tx(cx, 40, S[2], { a: 'middle', s: 18, w: 800 });
        s += g(A('exMove', 0.9, S[3], { v: '--dy:-110px', e: 'ease-in-out' }), coin);
        s += '<rect x="' + (cx - 110) + '" y="' + top + '" width="220" height="' + (300 - top) + '" fill="#2b2e40" stroke="#4a5080" stroke-width="2"/>';
        s += tx(cx - 104, top + 15 > 296 ? 296 : top + 16, 'tread', { s: 12, f: MUTE });
        s += g(A('exPop', 0.45, S[3] + 1.1), tx(cx, 322, S[4], { a: 'middle', s: 15, f: S[5], w: 800 }));
      });
      s += g(A('exFade', 0.5, 3.2), '<line x1="355" y1="276" x2="575" y2="276" stroke="' + YEL + '" stroke-width="2" stroke-dasharray="6 4"/>' + tx(578, 262, '2/32', { s: 13, f: YEL, a: 'end' }));
      return s;
    } });

  /* 8. The tire code (finalstyle.js: Tire size P305/30R24 W88) */
  X.push({ id: 'tirecode', title: 'Reading a tire size: P305/30R24 W88', units: ['tires'], dur: 5.0, w: 640, h: 330,
    match: /P\d{3}\/\d{2}\s?R\d{2}|section width|aspect ratio|rim (size|diameter)|load (index|rating)|speed (rating|letter)|\bLT\b|sidewall (code|numbers)|radial construction/i, skip: null,
    lesson: /sidewall/i,
    cap: 'P305/30R24 W88: P = passenger car, 305 = width in millimeters, 30 = the sidewall is 30% as tall as the tire is wide, R = radial, 24 = fits a 24-inch rim, W = speed rating (168 mph), 88 = load index.',
    art: function () {
      var parts = [['P', 36, '#f2668b', 'passenger car (LT = light truck)'], ['305', 84, '#f5c537', 'width: 305 millimeters'], ['/', 22], ['30', 60, '#3ecf8e', 'sidewall height is 30% of the width'], ['R', 36, '#a685f2', 'radial construction'],
        ['24', 60, '#4ab0f5', 'fits a 24-inch wheel (rim)'], [' ', 10], ['W', 36, '#ff9a5b', 'speed rating: W = 168 mph'], ['88', 60, '#7fe0d6', 'load index (how much weight)']];
      var x = 104, s = '', k = 0;
      s += '<circle cx="530" cy="222" r="92" fill="#2b2e40" stroke="#4a5080" stroke-width="3"/><circle cx="530" cy="222" r="58" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="2"/><circle cx="530" cy="222" r="14" fill="#5a6080"/>';
      parts.forEach(function (p) {
        if (p.length < 3) { if (p[0] === '/') s += tx(x + p[1] / 2, 64, '/', { a: 'middle', s: 34, f: MUTE, m: 1 }); x += p[1] + 4; return; }
        var t = 0.4 + k * 0.62;
        s += '<rect x="' + x + '" y="28" width="' + p[1] + '" height="50" rx="8" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/>';
        s += g(A('exPop', 0.4, t), '<rect x="' + x + '" y="28" width="' + p[1] + '" height="50" rx="8" fill="' + p[2] + '" fill-opacity=".2" stroke="' + p[2] + '" stroke-width="3"/>');
        s += tx(x + p[1] / 2, 65, p[0], { a: 'middle', s: 34, w: 900, m: 1 });
        s += '<text x="24" y="' + (122 + k * 28) + '" font-size="16" font-weight="700"' + A('exIn', 0.45, t) + '><tspan fill="' + p[2] + '" font-weight="900">' + esc(p[0]) + '</tspan><tspan fill="' + INK + '"> = ' + esc(p[3]) + '</tspan></text>';
        if (p[0] === '30') s += g(A('exFade', 0.4, t), arrow(530, 162, 530, 132, p[2], 3) + arrow(530, 150, 530, 164, p[2], 3) + tx(540, 152, '30%', { s: 14, f: p[2], w: 900 }));
        if (p[0] === '24') s += g(A('exFade', 0.4, t), arrow(500, 222, 474, 222, p[2], 3) + arrow(560, 222, 586, 222, p[2], 3) + tx(530, 252, '24 in', { a: 'middle', s: 15, f: '#0b2540', w: 900 }));
        x += p[1] + 4; k++;
      });
      return s;
    } });

  /* 9. Jump-start clamp order (data2.js order "jump", data1.js "Jump-starting") */
  X.push({ id: 'jump', title: 'Jump-start: the clamp order', units: ['road'], dur: 5.2, w: 620, h: 392,
    match: /jump|jumper|clamp.{0,40}(first|last|goes?)|chassis ground|last (black )?clamp/i,
    skip: /wiggles|emergency kit/i,
    lesson: /Jump/i,
    cap: 'Red on the dead battery’s +, red on the good battery’s +, black on the good battery’s −, then black on bare metal of the dead car, away from the battery. The last clamp can spark, so it goes far from the battery’s gas.',
    art: function () {
      var s = tx(150, 30, 'DEAD car', { a: 'middle', s: 18, w: 800, f: '#ff8fab' }) + tx(470, 30, 'GOOD car', { a: 'middle', s: 18, w: 800, f: '#5fe0a0' });
      s += '<line x1="316" y1="14" x2="316" y2="300" stroke="#353a62" stroke-width="2" stroke-dasharray="6 6"/>';
      function batt(x) {
        return '<rect x="' + x + '" y="150" width="150" height="84" rx="8" fill="#2f3350" stroke="#6b72a8" stroke-width="2"/>' + tx(x + 75, 200, 'battery', { a: 'middle', s: 14, f: MUTE }) +
          '<rect x="' + (x + 20) + '" y="138" width="20" height="12" fill="' + LITE + '"/><rect x="' + (x + 110) + '" y="138" width="20" height="12" fill="' + LITE + '"/>' +
          tx(x + 30, 178, '+', { a: 'middle', s: 22, f: '#ff6b6b', w: 900 }) + tx(x + 120, 178, '−', { a: 'middle', s: 22, f: INK, w: 900 });
      }
      s += batt(60) + batt(410);
      s += '<rect x="226" y="236" width="70" height="64" rx="6" fill="#6b7088" stroke="#a4aac4" stroke-width="2"/><circle cx="262" cy="266" r="7" fill="' + LITE + '"/>';
      s += tx(262, 318, 'Bare metal, away', { a: 'middle', s: 13, f: MUTE }) + tx(262, 334, 'from the battery', { a: 'middle', s: 13, f: MUTE });
      var red = 'M90 134 C 90 66, 440 66, 440 134', blk = 'M530 134 C 530 62, 340 58, 318 150 S 268 246 262 258';
      s += drawPath(red, '#ff4b4b', 6, 1.2, 0.9);
      s += drawPath(blk, '#9aa0b8', 9, 1.2, 2.9) + drawPath(blk, '#15171f', 5, 1.2, 2.9);
      function clamp(x, y, col, t, n, bx, by) {
        return g(A('exPop', 0.4, t), '<rect x="' + (x - 10) + '" y="' + (y - 8) + '" width="20" height="14" rx="3" fill="' + col + '" stroke="#e9ecf8" stroke-width="1.5"/>' + bd(bx, by, n));
      }
      s += clamp(90, 136, '#ff4b4b', 0.4, 1, 62, 112) + clamp(440, 136, '#ff4b4b', 2.1, 2, 468, 112) + clamp(530, 136, '#2b2d3a', 2.7, 3, 558, 112) + clamp(262, 262, '#2b2d3a', 4.0, 4, 214, 254);
      var spark = '<polygon points="262,236 268,252 284,246 272,260 290,266 272,270 280,286 264,274 256,290 254,272 236,278 248,264 232,252 252,254 248,238" fill="#ffe14d" stroke="#fff6b0" stroke-width="1.5"/>';
      s += '<g opacity="1"' + A('exFlash', 0.9, 4.15).slice(0) + '>' + spark + '</g>';
      var L = [[24, 356, 1, 'Red → DEAD +', 0.4], [330, 356, 2, 'Red → GOOD +', 2.1], [24, 378, 3, 'Black → GOOD −', 2.7], [330, 378, 4, 'Black → bare metal, DEAD car', 4.0]];
      L.forEach(function (l) { s += g(A('exIn', 0.4, l[4]), bd(l[0] + 10, l[1] - 6, l[2]) + tx(l[0] + 28, l[1], l[3], { s: 15 })); });
      return s;
    } });

  /* 10. Lug nut star pattern (data2.js "Rotation and repair", data1.js "Lifting a car safely") */
  X.push({ id: 'lugstar', title: 'Lug nuts: the star pattern', units: ['tires', 'road', 'safety', 'tools'], dur: 4.8, w: 600, h: 320,
    match: /star pattern|criss-?cross|lug nuts?.{0,40}(tighten|order|pattern|snug)|tighten.{0,30}lug/i,
    skip: /torque stick/i,
    lesson: /Rotation/i,
    cap: 'Start every lug nut by hand, then snug them in a star pattern: tighten one, skip one, all the way around. That pulls the wheel on evenly. Then tighten them to the right torque. For your class: the torque stick. On a real car: the Tire Industry Association teaches finishing with a torque wrench.',
    art: function () {
      var cx = 165, cy = 162, R = 62, s = '', P = [], order = [0, 2, 4, 1, 3];
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="140" fill="#2b2e40" stroke="#4a5080" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="104" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="30" fill="#6b72a8"/>';
      for (var i = 0; i < 5; i++) { var a = (-90 + 72 * i) * Math.PI / 180; P.push([Math.round(cx + R * Math.cos(a)), Math.round(cy + R * Math.sin(a))]); }
      P.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#e9ecf8" stroke="#5a6080" stroke-width="3"/>'; });
      var lines = '', nums = '';
      order.forEach(function (n, st) {
        var t = 0.4 + st * 0.8;
        if (st) { var q = P[order[st - 1]], p = P[n]; lines += drawPath('M' + q[0] + ' ' + q[1] + ' L' + p[0] + ' ' + p[1], YEL, 4, 0.5, t - 0.55, { e: 'ease-in-out' }); }
        nums += g(A('exPop', 0.4, t), '<circle cx="' + P[n][0] + '" cy="' + P[n][1] + '" r="15" fill="' + YEL + '"/><text x="' + P[n][0] + '" y="' + (P[n][1] + 6) + '" font-size="17" font-weight="900" fill="#1b1d2a" text-anchor="middle">' + (st + 1) + '</text>');
      });
      s += lines + nums;      /* the numbers sit on top of the lines */
      s += tx(330, 70, 'Star pattern', { s: 24, w: 800 }) + tx(330, 102, 'Tighten one, skip one,', { s: 17 }) + tx(330, 126, 'all the way around.', { s: 17 });
      s += g(A('exFade', 0.5, 4.2), tx(330, 196, 'Then tighten to', { s: 17, f: YEL, w: 800 }) + tx(330, 220, 'the right torque.', { s: 17, f: YEL, w: 800 }) + tx(330, 252, 'Class: torque stick', { s: 15, f: MUTE }) + tx(330, 274, 'Real car: torque wrench', { s: 15, f: MUTE }));
      return s;
    } });

  /* 11. PASS (data1.js "Fire", order "pass") */
  X.push({ id: 'pass', title: 'PASS: using a fire extinguisher', units: ['safety'], dur: 5.2, w: 620, h: 340,
    match: /\bPASS\b|pull the pin|aim (at )?the base|squeeze.{0,20}handle|sweep|base of the fire|extinguisher.{0,30}(use|aim|steps)/i, skip: null,
    lesson: /^Fire/i,
    cap: 'PASS: Pull the pin. Aim at the base of the fire, where the fuel is. Squeeze the handle. Sweep side to side. Only fight a small fire, with a clear exit behind you.',
    art: function () {
      var s = '', W = [['P', 'Pull', 'the pin', 0.3], ['A', 'Aim at', 'the base', 1.3], ['S', 'Squeeze', 'the handle', 2.3], ['S', 'Sweep', 'side to side', 3.0]];
      W.forEach(function (w, k) {
        var x = 18 + 150 * k;
        s += '<rect x="' + x + '" y="14" width="138" height="62" rx="10" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/>';
        s += g(A('exPop', 0.4, w[3]), '<rect x="' + x + '" y="14" width="138" height="62" rx="10" fill="rgba(245,197,55,.16)" stroke="' + YEL + '" stroke-width="3"/>');
        s += tx(x + 22, 58, w[0], { a: 'middle', s: 34, w: 900, f: YEL }) + tx(x + 44, 40, w[1], { s: 15 }) + tx(x + 44, 60, w[2], { s: 15 });
      });
      s += g(A('exSweep', 0.8, 3.1, { n: 2, e: 'ease-in-out', v: '--r:5deg;--tb:view-box;--o:222px 254px' }), g(A('exFade', 0.3, 2.4), '<polygon points="222,250 540,292 540,318 222,260" fill="#dfe9ff" opacity=".6"/>'));
      /* fire (shrinks as it is swept; drawn over the spray so it stays visible) */
      var fire = '<path d="M480 306 C 436 300, 436 246, 470 210 C 468 238, 486 248, 492 222 C 508 250, 524 282, 480 306 Z" fill="#ff7a2e"/>' +
        '<path d="M440 306 C 418 300, 420 270, 438 252 C 440 270, 450 272, 452 262 C 462 282, 458 300, 440 306 Z" fill="#ff7a2e"/><path d="M524 306 C 504 300, 506 272, 520 258 C 524 274, 534 276, 536 266 C 544 284, 542 302, 524 306 Z" fill="#ff7a2e"/>' +
        '<path d="M480 306 C 460 300, 462 272, 478 254 C 480 272, 492 276, 494 264 C 502 282, 500 302, 480 306 Z" fill="#ffd23d"/>';
      s += '<g transform="translate(480 308) scale(.55) translate(-480 -308)">' + g(A('exGrow', 2.2, 2.6, { v: '--k:1.82;--o:center bottom', e: 'ease-in-out' }), fire) + '</g>';
      s += '<ellipse cx="480" cy="310" rx="64" ry="6" fill="#5a3a1a"/>';
      /* extinguisher */
      s += '<rect x="86" y="148" width="22" height="22" fill="#3a3f5c"/><rect x="70" y="168" width="54" height="140" rx="20" fill="#e8354b" stroke="#ff8a99" stroke-width="2"/><rect x="74" y="212" width="46" height="36" rx="3" fill="#f4f4f8"/>' + tx(97, 236, 'ABC', { a: 'middle', s: 13, f: '#1b1d2a', w: 900 });
      s += '<path d="M80 152 H136 V160 H80 Z" fill="' + STEEL + '"/>';
      s += '<g transform="rotate(8 88 142)">' + g(A('exRot', 0.4, 2.3, { v: '--r:-8deg;--tb:view-box;--o:88px 142px' }), '<path d="M84 138 L140 126 L142 134 L86 146 Z" fill="' + LITE + '"/>') + '</g>';
      s += '<path d="M108 160 C 150 162, 150 252, 196 254" fill="none" stroke="#6b72a8" stroke-width="11"/><path d="M108 160 C 150 162, 150 252, 196 254" fill="none" stroke="#2b2d3a" stroke-width="7"/><rect x="194" y="247" width="28" height="14" rx="3" fill="#3a3f5c"/>';
      s += g(A('exMove', 0.6, 0.4, { v: '--dx:-34px;--dy:34px' }), '<line x1="134" y1="112" x2="146" y2="112" stroke="' + YEL + '" stroke-width="3"/><circle cx="153" cy="112" r="7" fill="none" stroke="' + YEL + '" stroke-width="3"/>');
      s += drawPath('M226 256 L432 302', YEL, 2.5, 0.6, 1.3);
      s += g(A('exPop', 0.45, 1.7), tx(400, 334, 'Aim at the BASE of the fire', { a: 'middle', s: 15, f: YEL, w: 800 }));
      return s;
    } });

  /* 12. Jack lifts, stands hold (data1.js "Lifting a car safely", "Flat tire and lifting") */
  X.push({ id: 'jack', title: 'The jack lifts, the stand holds', units: ['safety', 'road', 'tires'], dur: 4.8, w: 620, h: 330,
    match: /jack|lift points?|pinch weld|held up only/i,
    skip: /jacket|loosen/i,
    lesson: /Lifting|Flat tire/i,
    cap: 'A floor jack only lifts the car, at its lift point (often the pinch weld). Jack stands hold it up. Never get under a car held up only by a jack.',
    art: function () {
      var s = '';
      s += g(A('exFade', 0.6, 4.2), tx(310, 30, 'Never get under a car held up only by a jack.', { a: 'middle', s: 16, f: '#ff8fab', w: 800 }));
      /* jack saddle and post (drawn first, so the jack body covers its bottom) */
      s += g(A('exJack', 4.0, 0.3, { e: 'linear' }), '<rect x="294" y="218" width="12" height="68" fill="' + STEEL + '"/><rect x="286" y="210" width="28" height="8" rx="2" fill="' + LITE + '"/>');
      s += '<rect x="278" y="289" width="44" height="40" fill="#0e1124"/>';
      s += '<g' + A('exPump', 0.6, 0.3, { n: 3, e: 'ease-in-out', v: '--r:-12deg;--tb:view-box;--o:226px 276px' }) + '><line x1="226" y1="276" x2="150" y2="224" stroke="' + LITE + '" stroke-width="5" stroke-linecap="round"/></g>';
      s += '<path d="M220 276 H360 L372 288 H210 Z" fill="#e8354b"/><circle cx="226" cy="290" r="6" fill="' + LITE + '"/><circle cx="356" cy="290" r="6" fill="' + LITE + '"/>';
      s += '<line x1="0" y1="296" x2="620" y2="296" stroke="#4a5080" stroke-width="3"/>';
      /* the car, drawn raised; it starts on the ground */
      var car = '<path d="M60 200 V170 Q62 150 90 148 L190 144 L250 104 Q262 96 280 96 H400 Q420 96 434 108 L480 144 L540 150 Q566 154 568 176 V200 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>' +
        '<path d="M262 110 L232 142 H330 V110 Z M342 110 V142 H462 L428 112 Q420 108 410 110 Z" fill="#1b1e3a"/>' +
        '<circle cx="150" cy="226" r="30" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="150" cy="226" r="13" fill="' + STEEL + '"/>' +
        '<circle cx="470" cy="226" r="30" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="470" cy="226" r="13" fill="' + STEEL + '"/>' +
        '<polygon points="290,200 310,200 300,209" fill="' + YEL + '"/>';
      s += g(A('exMove', 1.8, 0.3, { v: '--dy:36px', e: 'linear' }), car);
      /* the jack stand slides in under the frame */
      s += g(A('exMove', 0.8, 2.2, { v: '--dx:240px', e: 'ease-out' }), '<rect x="388" y="200" width="24" height="8" rx="2" fill="#ffd34d"/><rect x="395" y="208" width="10" height="46" fill="#ffd34d"/><path d="M400 250 L368 294 M400 250 L432 294 M400 250 L400 294" stroke="#ffd34d" stroke-width="6" stroke-linecap="round"/>');
      s += g(A('exFade', 0.4, 0.2), tx(318, 232, 'Lift point', { s: 13, f: YEL }));
      s += g(A('exPop', 0.45, 1.0), tx(272, 318, 'Jack LIFTS', { a: 'middle', s: 16, w: 900 }));
      s += g(A('exPop', 0.45, 3.0), tx(410, 318, 'Stand HOLDS', { a: 'middle', s: 16, w: 900, f: '#ffd34d' }));
      return s;
    } });

  /* 13. Where the VIN is + 17 characters (data1.js "The VIN", "What each VIN character means") */
  X.push({ id: 'vin', title: 'The VIN: where it is and its 17 characters', units: ['vin'], dur: 5.0, w: 640, h: 330,
    match: /\bVIN\b|17 characters|vehicle identification|check digit|model year|assembly plant|serial number|WMI/i,
    skip: /marked|\brims?\b|wheels/i,
    lesson: /VIN/i,
    cap: 'Find the VIN on the dash at the bottom of the windshield (driver’s side) and on the driver’s door jamb sticker. It has 17 characters and never uses I, O, or Q. 1 to 3 = maker and country, 8 = engine, 9 = check digit, 10 = model year, 11 = plant, 12 to 17 = serial number.',
    art: function () {
      var s = '', V = '1HGCM82633A004352', C = ['#f2668b', '#f2668b', '#f2668b', '#a685f2', '#a685f2', '#a685f2', '#a685f2', '#f5c537', '#3ecf8e', '#4ab0f5', '#e0a21a', '#a4aaca', '#a4aaca', '#a4aaca', '#a4aaca', '#a4aaca', '#a4aaca'];
      s += '<rect x="10" y="10" width="300" height="176" rx="10" fill="#141833" stroke="#353a62"/>';
      s += '<polygon points="30,24 290,24 270,130 50,130" fill="#22406b" opacity=".75" stroke="#6b8fc4"/><path d="M20 130 H300 V176 H20 Z" fill="#2b2e40"/>';
      s += '<rect x="58" y="118" width="64" height="12" rx="2" fill="' + LITE + '"/>';
      s += g(A('exPop', 0.5, 0.4), '<line x1="120" y1="104" x2="138" y2="120" stroke="' + YEL + '" stroke-width="5" stroke-linecap="round"/><circle cx="96" cy="78" r="34" fill="#0e1124" stroke="' + YEL + '" stroke-width="4"/>' + tx(96, 74, '1HGCM8', { a: 'middle', s: 12, m: 1 }) + tx(96, 90, '2633A0…', { a: 'middle', s: 12, m: 1 }));
      s += g(A('exFade', 0.4, 0.7), tx(196, 150, 'Dash, bottom of the', { a: 'middle', s: 14 }) + tx(196, 168, 'windshield (driver’s side)', { a: 'middle', s: 14 }));
      s += '<rect x="330" y="10" width="300" height="176" rx="10" fill="#141833" stroke="#353a62"/>';
      s += '<polygon points="350,24 438,32 438,170 350,178" fill="#a685f2" opacity=".85"/><rect x="452" y="20" width="36" height="158" fill="#3a3f5c"/><rect x="456" y="70" width="28" height="40" rx="2" fill="#e9ecf8"/>';
      s += '<path d="M460 80 H480 M460 88 H480 M460 96 H476" stroke="#5a6080" stroke-width="2"/>';
      s += g(A('exPop', 0.5, 1.2), '<circle cx="470" cy="90" r="30" fill="none" stroke="' + YEL + '" stroke-width="4"/>');
      s += g(A('exFade', 0.4, 1.4), tx(564, 80, 'Driver’s', { a: 'middle', s: 14 }) + tx(564, 98, 'door jamb', { a: 'middle', s: 14 }) + tx(564, 116, 'sticker', { a: 'middle', s: 14 }));
      s += g(A('exFade', 0.4, 3.7), tx(320, 202, '17 characters · never I, O, or Q', { a: 'middle', s: 15, f: YEL, w: 800 }));
      for (var i = 0; i < 17; i++) {
        var x = 14 + 36 * i;
        s += tx(x + 17, 218, String(i + 1), { a: 'middle', s: 11, f: '#a4aaca' });
        s += '<rect x="' + x + '" y="222" width="34" height="40" rx="5" fill="#1b1e3a" stroke="#4a5080"/>';
        s += '<rect x="' + x + '" y="222" width="34" height="40" rx="5" fill="' + C[i] + '" fill-opacity=".3" stroke="' + C[i] + '" stroke-width="2"' + A('exFade', 0.25, 1.9 + i * 0.1) + '/>';
        s += tx(x + 17, 249, V[i], { a: 'middle', s: 20, w: 800, m: 1 });
      }
      var G = [[0, 2, 1, 'Maker, country'], [3, 6, 2, 'Model details'], [7, 7, 1, 'Engine'], [8, 8, 2, 'Check digit'], [9, 9, 1, 'Year'], [10, 10, 2, 'Plant'], [11, 16, 1, 'Serial number']];
      G.forEach(function (q, j) {
        var x1 = 14 + 36 * q[0], x2 = 14 + 36 * q[1] + 34, cx = (x1 + x2) / 2, y = q[2] === 1 ? 290 : 318, col = C[q[0]];
        s += g(A('exFade', 0.35, 3.9 + j * 0.12), '<path d="M' + (x1 + 2) + ' 266 V270 H' + (x2 - 2) + ' V266 M' + cx + ' 270 V' + (y - 14) + '" fill="none" stroke="' + col + '" stroke-width="2"/>' + tx(cx, y, q[3], { a: 'middle', s: 14, f: col, w: 800 }));
      });
      return s;
    } });

  /* 14. Dashboard light colors (data1.js "Dashboard lights"; icons from art.js CC.dash) */
  X.push({ id: 'dash', title: 'Dashboard light colors', units: ['road'], dur: 4.4, w: 600, h: 310,
    match: /dash(board)?|warning light|\blight\b|check engine|indicator/i,
    skip: /headlight|brake light|tail ?light|bulb/i,
    lesson: /Dashboard/i,
    cap: 'Red means stop soon and safely: something serious, like low oil pressure or overheating. Yellow (amber) means check soon, like the check engine or low fuel light. Green or blue is just information, like your headlights or high beams being on.',
    art: function () {
      var s = '<rect x="10" y="10" width="580" height="226" rx="18" fill="#07080f" stroke="#353a62" stroke-width="2"/>';
      var D = {}; (CC.dash || []).forEach(function (d) { D[d[0]] = d; });
      var cols = [[105, 'RED', '#ff6b6b', ['oil', 'temp', 'battery'], 'Stop soon and safely', 'Something serious'],
        [300, 'YELLOW', '#ffc23d', ['checkengine', 'fuel', 'tpms'], 'Check soon', 'Get it looked at'],
        [495, 'GREEN or BLUE', '#5fe0a0', ['headlight', 'highbeam'], 'Just information', 'Like headlights on']];
      cols.forEach(function (c, k) {
        var t = 0.4 + k * 1.25;
        s += tx(c[0], 40, c[1], { a: 'middle', s: 16, f: c[2], w: 900 });
        c[3].forEach(function (id, j) {
          var d = D[id], x = c[0] - 40, y = 54 + j * 60, gray = '', lit = '';
          if (d) { gray = d[4].replace(/"C"/g, '"#3a3e55"'); lit = d[4].replace(/"C"/g, '"' + d[2] + '"'); }
          else { gray = '<circle cx="50" cy="35" r="24" fill="#3a3e55"/>'; lit = '<circle cx="50" cy="35" r="24" fill="' + c[2] + '"/>'; }
          s += '<svg x="' + x + '" y="' + y + '" width="80" height="56" viewBox="0 0 100 70">' + gray + '</svg>';
          s += g(A('exFade', 0.35, t + j * 0.15), '<svg x="' + x + '" y="' + y + '" width="80" height="56" viewBox="0 0 100 70">' + lit + '</svg>');
        });
        s += g(A('exPop', 0.45, t + 0.55), tx(c[0], 268, c[4], { a: 'middle', s: 17, f: c[2], w: 900 }) + tx(c[0], 292, c[5], { a: 'middle', s: 14, f: MUTE }));
      });
      return s;
    } });

  /* ---------- the player ---------- */
  function byId(id) { for (var i = 0; i < X.length; i++) if (X[i].id === id) return X[i]; return null; }
  function sayHtml(text) {
    if (CC.sayBtn) return CC.sayBtn(text, 'Read aloud');
    return '<button class="say" type="button" data-say="' + esc(text) + '" aria-label="Read aloud">🔊 <span>Read aloud</span></button>';
  }
  function svgOf(e) {
    return '<svg viewBox="0 0 ' + e.w + ' ' + e.h + '" role="img" aria-label="' + esc(e.title + '. ' + e.cap) + '" style="max-width:calc(min(56vh,360px) * ' + (e.w / e.h).toFixed(3) + ');--bigw:min(94vh,calc(94vw * ' + (e.w / e.h).toFixed(3) + '))" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' +
      '<rect width="' + e.w + '" height="' + e.h + '" rx="12" fill="#0e1124"/>' + e.art() + '</svg>';
  }
  /* plays explainer e inside box (builds the player if box is empty). stillOnly = the last frame, nothing moves. */
  function play(box, e, stillOnly) {
    css();
    if (!box.querySelector('.exstage')) {
      box.innerHTML = '<div class="exh">▶ ' + esc(e.title) + '</div><div class="exstage"></div><p class="excap">' + esc(e.cap) + '</p>' +
        '<div class="exctl">' + sayHtml(e.title + '. ' + e.cap) + '<button type="button" class="exagain" hidden>↻ Play again</button>' +
        '<button type="button" class="exagain exbigbtn" aria-pressed="false">🔍 Make it bigger</button></div>' +
        (stillOnly ? '<p class="exstill">Your device is set to show less motion, so this is the last frame of the animation, with every label.</p>' : '');
    }
    var stage = box.querySelector('.exstage'), again = box.querySelector('.exagain'), big = box.querySelector('.exbigbtn');
    /* phones: the bigger view turns the drawing sideways to fill the screen */
    big.onclick = function () { var on = box.classList.toggle('exbig'); big.setAttribute('aria-pressed', on); big.textContent = on ? '✕ Close the big view' : '🔍 Make it bigger'; big.focus(); };
    if (box._exT) clearTimeout(box._exT);
    stage.innerHTML = svgOf(e);
    if (stillOnly) { again.hidden = true; return; }
    stage.firstChild.classList.add('ex-on');
    again.hidden = true;
    again.onclick = function () { play(box, e, false); };
    box._exT = setTimeout(function () { again.hidden = false; }, Math.round(e.dur * 1000) + 300);
  }
  X.forEach(function (e) { e.draw = function (box) { play(box, e, still()); }; });

  /* chip = the smaller lesson-card look; bare = no title after "Show me" (the gallery card already has it as its heading) */
  function btn(id, chip, bare) {
    var e = byId(id); if (!e) return '';
    return '<button type="button" class="exbtn' + (chip ? ' exchip' : '') + '" data-ex="' + e.id + '" aria-expanded="false"' + (bare ? ' aria-label="Show me: ' + esc(e.title) + '"' : '') + '>' +
      '▶ Show me' + (bare ? '' : '<span class="exn">: ' + esc(e.title) + '</span>') + '</button>';
  }
  /* which explainer wins when two match (the gallery keeps the order above) */
  var FIRST = ['heat', 'discdrum', 'brakepath', 'oilpath', 'oilgrade', 'penny', 'wear', 'tirecode', 'jump', 'lugstar', 'jack', 'pass', 'vin', 'dash'];
  function find(text, unit) {
    text = String(text || '');
    for (var i = 0; i < FIRST.length; i++) {
      var e = byId(FIRST[i]); if (!e) continue;
      if (unit && e.units.indexOf(unit) < 0) continue;
      if (!e.match.test(text) || (e.skip && e.skip.test(text))) continue;
      return e;
    }
    return null;
  }
  function forLesson(unit, title) {
    for (var i = 0; i < X.length; i++) if (X[i].units.indexOf(unit) >= 0 && X[i].lesson && X[i].lesson.test(title)) return X[i];
    return null;
  }
  document.addEventListener('keydown', function (ev) { if (ev.key !== 'Escape') return; var b = document.querySelector('.exbox.exbig .exbigbtn'); if (b) b.click(); });
  /* one click handler for every Show me button: opens the player right after the button, or closes it */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.exbtn'); if (!b) return;
    var e = byId(b.getAttribute('data-ex')); if (!e) return;
    ev.preventDefault();
    var box = b.nextElementSibling && b.nextElementSibling.classList.contains('exbox') ? b.nextElementSibling : null;
    if (box) {
      if (box._exT) clearTimeout(box._exT);
      box.remove(); b.setAttribute('aria-expanded', 'false'); b.firstChild.nodeValue = '▶ Show me'; return;
    }
    box = document.createElement('div'); box.className = 'exbox'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', e.title + ' animation');
    b.insertAdjacentElement('afterend', box);
    b.setAttribute('aria-expanded', 'true'); b.firstChild.nodeValue = '✕ Hide';
    e.draw(box);
    box.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'nearest' });
  });

  if (document.head) css();      // the Show me buttons need their look before any animation plays
  CC.explainers = X;
  CC.ex = { find: find, btn: btn, forLesson: forLesson, byId: byId, play: play, css: css };
})();
