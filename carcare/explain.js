/* asl.cool/carcare: short animated explanations (2026-12-12, Colleen: explanations as visual and animated as possible, while
   learning AND after a mistake).
   CC.explainers = [{ id, title, units, match, skip, lesson, cap, dur, w, h, art(), draw(box) }]
     match   regex tested against the question text + the right answer (app.js exFor). skip = a regex that rules a question out.
     units   the unit ids it belongs to; a question from another unit never gets it.
     lesson  regex tested against a lesson section's title (the "Show me" chip on the unit page).
     art()   the SVG inside. It is drawn as the LAST frame; each moving part carries class "a" and its own --a (an animation
             shorthand) and only moves while the svg has class "ex-on". So with reduced motion the student sees the last frame,
             fully labeled, and nothing moves. Never put a transform attribute on an element with class "a" (wrap it in a g).
     draw(box, ctx) plays it once inside box, then shows "Play again". ctx (optional, 2026-12-13) = { pick, right, q } from a wrong
             answer: where the explainer has spots and key() names one part for each answer, her pick gets a pink ✗ box and the
             right part a green ✓ box (CC.ex.marks(id, ctx) says if it applies). With no ctx, nothing changes.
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
    '.exbox .exmk{margin:8px 0 2px;font-size:16px;line-height:1.5;font-weight:700}.exbox .exmy{color:#ff9aab}.exbox .exmr{color:#8ce8a6}' +
    '.exbox.exbig .exmk{display:none}' +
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
    '@keyframes exDip{0%{transform:translateY(var(--dy,40px))}22%{transform:none}50%{transform:none}66%{transform:translateY(var(--dy,40px))}80%{transform:translateY(var(--dy,40px))}100%{transform:none}}' +
    '@keyframes exWipe{0%{opacity:0;transform:translateY(-30px)}12%{opacity:1;transform:translateY(-30px)}50%{opacity:1;transform:translateY(30px)}88%{opacity:1;transform:translateY(-20px)}100%{opacity:0;transform:translateY(-20px)}}' +
    '@keyframes exDrip{0%{opacity:1;transform:translateY(var(--dy,-50px))}80%{opacity:1;transform:none}100%{opacity:0;transform:none}}' +
    '@keyframes exBob{0%,100%{transform:none}50%{transform:translateY(var(--dy,12px))}}' +
    '@keyframes exPass{0%{opacity:0;transform:translateX(calc(var(--dx,200px) * -1))}12%{opacity:1}88%{opacity:1}100%{opacity:0;transform:translateX(var(--dx,200px))}}' +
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
        lab(326, 224, 5, 'Rubber hose', 2.2) +
        lab(360, 52, 6, 'Caliper squeezes the pads', 3.1, { ln: [470, 64, 486, 92] }) +
        g(A('exFade', 0.6, 3.7), tx(20, 300, 'Fluid can’t be squeezed, so your push reaches the wheel.', { s: 15, f: MUTE }));
    } });

  /* 2. Disc vs. drum (pads squeeze; shoes push out) */
  X.push({ id: 'discdrum', title: 'Disc brakes vs. drum brakes', units: ['brakes'], dur: 3.8, w: 620, h: 320,
    match: /drum|brake shoes?|\bshoes\b|wheel cylinder|pads? (with|on|go with) discs?|squeezes? the rotor|friction material|parts of a disc brake|disc called/i,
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
    match: /pickup|oil pump|passages?|galler|distribution system|bypass|path|oil pan.{0,40}(pump|filter)|order.{0,30}oil|sucks|funnel/i,
    skip: /drain plug|change the oil|dipstick/i,
    lesson: /oiling system|path/i,
    cap: 'Oil goes from the pan, up the pickup tube, through the pump, through the filter, into the passages to the moving parts, and then drains back to the pan. The pump comes before the filter. A funnel is a tool you pour with, not part of the oiling system.',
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
    lesson: /Wear patterns/i,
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
    match: /P\d{3}\/\d{2}\s?R\d{2}|section width|aspect ratio|rim (size|diameter)|load (index|rating)|speed (rating|letter)|\bLT\b|sidewall (code|numbers)|radial construction|the P at the start|in the code \d{2,3}[A-Z]\b/i, skip: null,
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
  X.push({ id: 'jump', title: 'Jump-start: the clamp order', units: ['road'], dur: 7.4, w: 620, h: 516,
    match: /jump|jumper|clamp.{0,40}(first|last|goes?)|chassis ground|last (black )?clamp/i,
    skip: /wiggles|emergency kit/i,
    lesson: /Jump/i,
    cap: 'Red on the dead battery’s +, red on the good battery’s +, black on the good battery’s −, then black on bare metal of the dead car, away from the battery. The last clamp can spark, so it goes far from the battery’s gas. Before the clamps: both cars off, cables untangled. After them: start the good car and let it run a few minutes, then start the dead car, and remove the clamps in reverse order.',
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
      s += g(A('exFade', 0.4, 0.2), tx(24, 410, 'Before step 1: both cars off, cables untangled.', { s: 14, f: MUTE }));
      s += g(A('exIn', 0.4, 5.0), tx(24, 438, 'After step 4: start the good car, let it run a few minutes,', { s: 14, f: YEL, w: 800 }) + tx(24, 458, 'then start the dead car.', { s: 14, f: YEL, w: 800 }));
      s += g(A('exIn', 0.4, 6.0), tx(24, 486, 'Then remove the clamps in REVERSE order: black off the metal first,', { s: 14, f: '#7cc8ff', w: 800 }) + tx(24, 506, 'red off the dead battery last.', { s: 14, f: '#7cc8ff', w: 800 }));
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
    lesson: /^Lifting/i,      /* the road unit's "Flat tire and lifting" section gets the flat explainer (fifth set) */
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
    match: /\bVIN\b|17 characters|vehicle identification|check digit|model year|assembly plant|serial number|WMI|engine code/i,
    skip: /marked|\brims?\b|wheels/i,
    lesson: /VIN/i,
    cap: 'Find the VIN on the dash at the bottom of the windshield (driver’s side) and on the driver’s door jamb sticker. It has 17 characters and never uses I, O, or Q. 1 to 3 = maker and country, 8 = very often the engine code, 9 = check digit, 10 = model year, 11 = plant, 12 to 17 = serial number.',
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
      var G = [[0, 2, 1, 'Maker, country'], [3, 6, 2, 'Model details'], [7, 7, 1, 'Engine', 'often'], [8, 8, 2, 'Check digit'], [9, 9, 1, 'Year'], [10, 10, 2, 'Plant'], [11, 16, 1, 'Serial number']];
      G.forEach(function (q, j) {
        var x1 = 14 + 36 * q[0], x2 = 14 + 36 * q[1] + 34, cx = (x1 + x2) / 2, y = q[2] === 1 ? 290 : 318, col = C[q[0]];
        s += g(A('exFade', 0.35, 3.9 + j * 0.12), '<path d="M' + (x1 + 2) + ' 266 V270 H' + (x2 - 2) + ' V266 M' + cx + ' 270 V' + (y - 14) + '" fill="none" stroke="' + col + '" stroke-width="2"/>' + tx(cx, y, q[3], { a: 'middle', s: 14, f: col, w: 800 }) + (q[4] ? tx(cx, y + 13, '(' + q[4] + ')', { a: 'middle', s: 11, f: col, w: 700 }) : ''));
      });
      return s;
    } });

  /* 14. Dashboard light colors (data1.js "Dashboard lights"; icons from art.js CC.dash) */
  X.push({ id: 'dash', title: 'Dashboard light colors', units: ['road'], dur: 4.4, w: 600, h: 310,
    match: /dash(board)?|warning light|\blight\b|check engine|indicator/i,
    skip: /headlight|brake light|tail ?light|bulb/i,
    lesson: /Dashboard/i,
    cap: 'Red means stop soon and safely: something serious, like low oil pressure or overheating. Yellow (amber) means check soon, like the check engine or low fuel light. A flashing check engine light is serious: stop driving. Green or blue is just information, like your headlights or high beams being on.',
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

  /* ---------- second set (2026-12-13): the topics with the most questions left without an animation ---------- */

  /* 15. Tailpipe smoke colors (data1.js "Tailpipe smoke") */
  X.push({ id: 'smoke', title: 'What the tailpipe smoke color means', units: ['road'], dur: 5.0, w: 640, h: 330,
    match: /smoke|exhaust|tailpipe|white wisps|running rich|spoiled pancakes|burning (oil|coolant)/i,
    skip: /kit\b|lift|hoist/i,
    lesson: /Tailpipe smoke/i,
    cap: 'Blue-gray smoke means the engine is burning oil (worn rings or valve seals). Thick white smoke that smells sweet means it is burning coolant, often from a blown head gasket. Black smoke means too much fuel (running rich). Thin white wisps on a cold morning that go away are just water vapor, which is normal.',
    art: function () {
      var s = '', C = [
        ['Blue-gray', 'Burning OIL', 'worn rings or', 'valve seals', '#9db0d8', [[-12, -16, 12], [-28, -40, 15], [-16, -68, 18], [-40, -88, 19], [-22, -114, 16]]],
        ['Thick white, sweet', 'Burning COOLANT', 'often a blown', 'head gasket', '#f4f6fc', [[-12, -16, 15], [-30, -40, 20], [-14, -70, 23], [-44, -90, 24], [-20, -118, 21], [-52, -124, 16]]],
        ['Black', 'Too much FUEL', 'running rich', '', '#b8bfd0', [[-12, -16, 12], [-28, -40, 15], [-16, -68, 18], [-40, -88, 19], [-22, -114, 16]]],
        ['Thin white wisps', 'Normal', 'water vapor on a cold', 'morning; goes away', '#5fe0a0', null]];
      C.forEach(function (c, i) {
        var x0 = 14 + 156 * i, ox = x0 + 78, oy = 178, t = 0.3 + i * 1.1;
        s += '<rect x="' + x0 + '" y="14" width="150" height="196" rx="10" fill="#2a3156"/>';
        if (c[5]) c[5].forEach(function (p, k) {
          var fill = i === 2 ? '#15161c" stroke="#5a5f78" stroke-width="2' : c[4] + '" opacity="' + (i === 0 ? 0.9 : 0.95);
          s += '<g' + A('exMove', 1.0, t + k * 0.12, { v: '--dx:' + (-p[0]) + 'px;--dy:' + (-p[1]) + 'px' }) + '><circle cx="' + (ox + p[0]) + '" cy="' + (oy + p[1]) + '" r="' + p[2] + '" fill="' + fill + '"' + A('exPop', 1.0, t + k * 0.12) + '/></g>';
        });
        else [0, 14, 28].forEach(function (d, k) {
          s += g(A('exFade', 0.15, t + k * 0.2), drawPath('M' + (ox - 2) + ' ' + (oy - 2) + ' c -10 -10, 6 -22, ' + (-6 - d / 3) + ' -34 s 6 -24, ' + (-8 - d) + ' -40', '#e9ecf8', 3, 1.0, t + k * 0.2).replace('<path ', '<path opacity=".6" '));
        });
        s += '<path d="M' + (x0 + 112) + ' 122 H' + (x0 + 150) + ' V200 H' + (x0 + 104) + ' V150 Q' + (x0 + 104) + ' 126 ' + (x0 + 112) + ' 122 Z" fill="#a685f2"/>';
        s += '<circle cx="' + (x0 + 134) + '" cy="190" r="16" fill="#23253a" stroke="#4a5080" stroke-width="3"/>';
        s += '<rect x="' + (ox - 2) + '" y="174" width="30" height="9" rx="2" fill="' + STEEL + '"/><ellipse cx="' + (ox - 2) + '" cy="178.5" rx="3" ry="5" fill="#15161c"/>';
        s += g(A('exPop', 0.45, t + 0.6), tx(x0 + 75, 234, c[0], { a: 'middle', s: 14, f: c[4], w: 800 }) + tx(x0 + 75, 258, c[1], { a: 'middle', s: 17, w: 900, f: i === 3 ? '#5fe0a0' : INK }) +
          tx(x0 + 75, 280, c[2], { a: 'middle', s: 13, f: MUTE }) + (c[3] ? tx(x0 + 75, 298, c[3], { a: 'middle', s: 13, f: MUTE }) : ''));
      });
      s += g(A('exFade', 0.5, 4.5), tx(320, 324, 'The color tells you what is burning.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 16. No crank vs. cranks but won't start (data1.js "Won't start") */
  X.push({ id: 'nostart', title: 'No crank vs. cranks but won’t start', units: ['road'], dur: 5.0, w: 620, h: 330,
    match: /won.?t (start|crank)|no.?crank|no-start|\bcranks?\b|clicking|clamp|battery (terminal|connection|failure)|terminals are loose|wood screw|starter/i,
    skip: null,
    lesson: /Won.t start/i,
    cap: 'No crank: you turn the key and hear a click or nothing at all. That is usually a dead battery, loose or corroded battery cables, or a bad starter. Cranks but won’t start: the engine turns over, so the battery is working, but there is usually no fuel or no spark. A loose battery clamp can stop a car from cranking: clean the post and clamp, then tighten it.',
    art: function () {
      var s = '<line x1="310" y1="14" x2="310" y2="316" stroke="#353a62" stroke-width="2"/>';
      function key(x, y, t) {
        return '<g' + A('exRot', 0.5, t, { v: '--r:-70deg;--tb:view-box;--o:' + x + 'px ' + y + 'px' }) + '><circle cx="' + x + '" cy="' + y + '" r="13" fill="' + YEL + '"/><circle cx="' + x + '" cy="' + y + '" r="4" fill="#0e1124"/>' +
          '<path d="M' + (x + 12) + ' ' + (y - 4) + ' H' + (x + 46) + ' V' + (y + 4) + ' H' + (x + 42) + ' V' + (y + 9) + ' H' + (x + 36) + ' V' + (y + 4) + ' H' + (x + 30) + ' V' + (y + 9) + ' H' + (x + 24) + ' V' + (y + 4) + ' H' + (x + 12) + ' Z" fill="' + YEL + '"/></g>';
      }
      s += tx(155, 32, 'NO CRANK', { a: 'middle', s: 19, w: 900, f: '#ff8fab' }) + tx(465, 32, 'CRANKS, but won’t start', { a: 'middle', s: 19, w: 900, f: '#ffc23d' });
      /* left: key, a click, a loose clamp on the battery */
      s += key(44, 76, 0.3);
      s += '<g opacity="1"' + A('exFlash', 0.9, 0.9) + '>' + tx(106, 82, 'click…', { s: 18, f: YEL, w: 900 }) + '</g>';
      s += '<rect x="120" y="128" width="140" height="72" rx="8" fill="#2f3350" stroke="#6b72a8" stroke-width="2"/>' + tx(190, 172, 'battery', { a: 'middle', s: 14, f: MUTE });
      s += '<rect x="138" y="116" width="18" height="12" fill="' + LITE + '"/><rect x="224" y="116" width="18" height="12" fill="' + LITE + '"/>';
      s += tx(147, 150, '+', { a: 'middle', s: 20, f: '#ff6b6b', w: 900 }) + tx(233, 150, '−', { a: 'middle', s: 20, w: 900 });
      s += '<path d="M232 112 C 232 92, 270 92, 290 100" fill="none" stroke="#15171f" stroke-width="6"/><rect x="222" y="108" width="22" height="9" rx="2" fill="#2b2d3a" stroke="#9aa0b8"/>';
      s += '<path d="M138 104 C 120 92, 100 104, 84 116" fill="none" stroke="#ff4b4b" stroke-width="6"/>';
      s += g(A('exShuttle', 0.3, 1.0, { n: 5, e: 'ease-in-out', v: '--dx:5px' }), '<rect x="134" y="104" width="26" height="10" rx="2" fill="#ff4b4b" stroke="#ffb3b3" stroke-width="1.5"/>');
      s += g(A('exPop', 0.45, 1.3), '<line x1="122" y1="102" x2="100" y2="128" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>' + tx(20, 146, 'Loose clamp', { s: 14, f: YEL, w: 800 }));
      s += g(A('exIn', 0.4, 1.6), tx(20, 232, 'Click, or nothing at all:', { s: 15, w: 800 }));
      s += g(A('exIn', 0.4, 1.8), tx(28, 256, '• Dead battery', { s: 15 }));
      s += g(A('exIn', 0.4, 2.0), tx(28, 278, '• Loose or corroded cables', { s: 15 }));
      s += g(A('exIn', 0.4, 2.2), tx(28, 300, '• Bad starter', { s: 15 }));
      /* right: the engine turns over, but no fuel or no spark */
      s += key(350, 76, 2.4);
      var pul = '<circle cx="465" cy="128" r="38" fill="#2c3260" stroke="' + STEEL + '" stroke-width="5"/><circle cx="465" cy="128" r="9" fill="' + STEEL + '"/>';
      for (var k = 0; k < 4; k++) { var an = k * Math.PI / 4; pul += '<line x1="' + (465 + 10 * Math.cos(an)).toFixed(1) + '" y1="' + (128 + 10 * Math.sin(an)).toFixed(1) + '" x2="' + (465 + 33 * Math.cos(an)).toFixed(1) + '" y2="' + (128 + 33 * Math.sin(an)).toFixed(1) + '" stroke="' + STEEL + '" stroke-width="4"/>'; pul += '<line x1="' + (465 - 10 * Math.cos(an)).toFixed(1) + '" y1="' + (128 - 10 * Math.sin(an)).toFixed(1) + '" x2="' + (465 - 33 * Math.cos(an)).toFixed(1) + '" y2="' + (128 - 33 * Math.sin(an)).toFixed(1) + '" stroke="' + STEEL + '" stroke-width="4"/>'; }
      pul += '<circle cx="465" cy="96" r="5" fill="' + YEL + '"/>';
      s += g(A('exSpin', 0.55, 2.7, { n: 3, e: 'linear' }), pul);
      s += g(A('exFade', 0.4, 2.7), tx(530, 120, 'rrr-rrr', { s: 15, f: MUTE, w: 800 }) + tx(530, 140, 'rrr-rrr', { s: 15, f: MUTE, w: 800 }));
      var drop = '<path d="M410 186 C 424 202, 424 218, 410 218 C 396 218, 396 202, 410 186 Z" fill="#ffc94a"/>';
      var bolt = '<polygon points="526,184 508,206 520,206 512,224 534,198 522,198 530,184" fill="#ffe14d"/>';
      s += drop + bolt;
      s += g(A('exPop', 0.4, 3.5), '<circle cx="410" cy="204" r="24" fill="none" stroke="#ff5a6e" stroke-width="4"/><line x1="393" y1="187" x2="427" y2="221" stroke="#ff5a6e" stroke-width="4"/>');
      s += g(A('exPop', 0.4, 3.8), '<circle cx="521" cy="204" r="24" fill="none" stroke="#ff5a6e" stroke-width="4"/><line x1="504" y1="187" x2="538" y2="221" stroke="#ff5a6e" stroke-width="4"/>');
      s += tx(410, 246, 'no fuel?', { a: 'middle', s: 14, f: MUTE }) + tx(521, 246, 'no spark?', { a: 'middle', s: 14, f: MUTE });
      s += g(A('exPop', 0.45, 4.1), tx(465, 278, 'Usually no fuel or no spark', { a: 'middle', s: 16, f: YEL, w: 800 }) + tx(465, 300, 'The battery works: it cranks.', { a: 'middle', s: 14, f: MUTE }));
      s += g(A('exFade', 0.5, 4.5), tx(20, 324, 'Loose clamp? Clean the post and clamp, then tighten it.', { s: 14, f: '#5fe0a0', w: 800 }));
      return s;
    } });

  /* 17. Floating vs. fixed calipers (data2.js "Two kinds of calipers") */
  X.push({ id: 'caliper', title: 'Floating (sliding) vs. fixed calipers', units: ['brakes'], dur: 4.6, w: 620, h: 330,
    match: /(fixed|floating|sliding)\b.{0,40}caliper|caliper.{0,60}(fixed|floating|sliding|slides?\b|pins?\b)|pistons? on (both|one) sides?|types of calipers|kinds? of calipers?|fixed or sliding/i,
    skip: /pulls? to one side|one side when/i,
    lesson: /calipers/i,
    cap: 'A floating (sliding) caliper has its piston or pistons on the inside only. The piston pushes the inner pad, and the caliper slides on its pins to pull the outer pad in. Most regular cars use these. A fixed caliper is bolted solid and has pistons on both sides of the rotor. Look at where the pistons are, not how many.',
    art: function () {
      var s = '<line x1="310" y1="14" x2="310" y2="316" stroke="#353a62" stroke-width="2"/>';
      var BODY = '#6f5fb8', EDGE = '#b9a8f5', PAD = '#a67c52', BACK = '#5a6080';
      function inner(dx) { return '<rect x="' + (104 + dx) + '" y="116" width="22" height="48" rx="3" fill="#e9ecf8" stroke="#1b1d2a" stroke-width="1.5"/><rect x="' + (126 + dx) + '" y="100" width="6" height="80" fill="' + BACK + '"/><rect x="' + (132 + dx) + '" y="100" width="16" height="80" rx="2" fill="' + PAD + '"/>'; }
      function outerPad(dx) { return '<rect x="' + (162 + dx) + '" y="100" width="16" height="80" rx="2" fill="' + PAD + '"/><rect x="' + (178 + dx) + '" y="100" width="6" height="80" fill="' + BACK + '"/>'; }
      function body(dx) { return '<path d="M' + (100 + dx) + ' 64 H' + (206 + dx) + ' V200 H' + (186 + dx) + ' V82 H' + (120 + dx) + ' V200 H' + (100 + dx) + ' Z" fill="' + BODY + '" stroke="' + EDGE + '" stroke-width="2"/>'; }
      s += tx(155, 30, 'Floating (sliding)', { a: 'middle', s: 19, w: 800 }) + tx(465, 30, 'Fixed', { a: 'middle', s: 19, w: 800 });
      /* floating: the pins it slides on, the rotor, the piston side, then the body that slides */
      s += '<rect x="84" y="44" width="10" height="16" fill="#3a3f5c"/><rect x="216" y="44" width="10" height="16" fill="#3a3f5c"/><line x1="90" y1="52" x2="220" y2="52" stroke="' + LITE + '" stroke-width="4"/>';
      s += g(A('exMove', 0.6, 1.2, { v: '--dx:10px' }), body(0) + outerPad(0) + '<rect x="110" y="46" width="14" height="20" rx="2" fill="' + BODY + '" stroke="' + EDGE + '" stroke-width="1.5"/><rect x="182" y="46" width="14" height="20" rx="2" fill="' + BODY + '" stroke="' + EDGE + '" stroke-width="1.5"/>');
      s += '<rect x="148" y="76" width="14" height="164" rx="3" fill="#b8bfd0"/>';
      s += g(A('exMove', 0.5, 0.5, { v: '--dx:-10px' }), inner(0));
      s += g(A('exFade', 0.4, 0.9), arrow(100, 222, 138, 222, YEL, 4));
      s += g(A('exFade', 0.4, 1.6), arrow(212, 222, 172, 222, YEL, 4));
      s += tx(86, 146, 'inside', { a: 'end', s: 12, f: MUTE }) + tx(222, 146, 'outside', { s: 12, f: MUTE }) + tx(115, 110, 'piston', { a: 'middle', s: 11, f: INK });
      s += g(A('exPop', 0.45, 1.9), tx(155, 254, 'Pistons on the INSIDE only', { a: 'middle', s: 15, f: YEL, w: 800 }) + tx(155, 274, 'It slides on pins to pull the', { a: 'middle', s: 13, f: MUTE }) + tx(155, 292, 'outer pad in. Most cars.', { a: 'middle', s: 13, f: MUTE }));
      /* fixed: pistons on both sides, bolted solid */
      s += body(310) + '<rect x="458" y="76" width="14" height="164" rx="3" fill="#b8bfd0"/>';
      s += g(A('exMove', 0.5, 2.5, { v: '--dx:-10px' }), inner(310));
      s += g(A('exMove', 0.5, 2.5, { v: '--dx:10px' }), outerPad(310) + '<rect x="494" y="116" width="22" height="48" rx="3" fill="#e9ecf8" stroke="#1b1d2a" stroke-width="1.5"/>');
      [[420, 188], [506, 188]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + LITE + '"/><path d="M' + (p[0] - 3) + ' ' + p[1] + ' H' + (p[0] + 3) + ' M' + p[0] + ' ' + (p[1] - 3) + ' V' + (p[1] + 3) + '" stroke="#3a3f5c" stroke-width="2"/>'; });
      s += g(A('exFade', 0.4, 2.9), arrow(410, 222, 448, 222, YEL, 4) + arrow(522, 222, 482, 222, YEL, 4));
      s += tx(396, 146, 'inside', { a: 'end', s: 12, f: MUTE }) + tx(532, 146, 'outside', { s: 12, f: MUTE }) + tx(425, 110, 'piston', { a: 'middle', s: 11, f: INK }) + tx(505, 110, 'piston', { a: 'middle', s: 11, f: INK });
      s += g(A('exPop', 0.45, 3.3), tx(465, 254, 'Pistons on BOTH sides', { a: 'middle', s: 15, f: YEL, w: 800 }) + tx(465, 274, 'Bolted solid: it does not move.', { a: 'middle', s: 13, f: MUTE }) + tx(465, 292, 'Stronger; performance cars.', { a: 'middle', s: 13, f: MUTE }));
      s += g(A('exFade', 0.5, 3.9), tx(310, 322, 'Look at WHERE the pistons are, not how many.', { a: 'middle', s: 15, w: 800 }));
      return s;
    } });

  /* 18. How thin is too thin + why the fluid level drops (data2.js "How thin is too thin", "The path, pedal to wheel", "Symptoms") */
  X.push({ id: 'padwear', title: 'Pads wear thin: the squeal and the fluid level', units: ['brakes'], dur: 5.0, w: 640, h: 340,
    match: /1\/8|1\/16|3\/32|lining|squeal|wear indicator|squealer|grinding|how thin|friction material|(fluid|level).{0,40}(drop|low)|low (fluid|level)|worn-out (pads|brakes)|calipers hold more/i,
    skip: /DOT ?\d|mix/i,
    lesson: /How thin|Symptoms/i,
    cap: 'For your class: disc pads need at least 1/8 inch of lining, and drum shoes need at least 1/16 inch. When pads get low, a small metal squealer tab rubs the rotor and squeals. Grinding means the pads are worn down to metal. As pads wear, the caliper pistons sit farther out and hold more fluid, so the reservoir level slowly drops. A fast drop means a leak.',
    art: function () {
      var s = '<line x1="335" y1="14" x2="335" y2="326" stroke="#353a62" stroke-width="2"/>', T = 0.4, D = 2.6;
      s += tx(165, 28, 'The pad wears thin', { a: 'middle', s: 17, w: 800 }) + tx(490, 28, 'Why the fluid level drops', { a: 'middle', s: 17, w: 800 });
      /* caliper bore (cut open), fluid behind the piston, rotor */
      s += '<rect x="36" y="108" width="76" height="74" rx="4" fill="#2c2f55" stroke="#b9a8f5" stroke-width="2"/>';
      s += '<rect x="40" y="122" width="30" height="46" fill="' + FLUID + '" opacity=".9"' + A('exScaleX', D, T, { e: 'linear', v: '--sx:0.02;--o:left center' }) + '/>';
      s += '<rect x="220" y="60" width="16" height="174" rx="3" fill="#b8bfd0"/>' + tx(244, 76, 'rotor', { s: 12, f: MUTE });
      /* lining shrinks against the rotor while the piston, backing plate and squealer tab move out with it */
      s += '<rect x="208" y="82" width="12" height="126" rx="2" fill="#a67c52"' + A('exScaleX', D, T, { e: 'linear', v: '--sx:3.333;--o:right center' }) + '/>';
      s += g(A('exMove', D, T, { e: 'linear', v: '--dx:-28px' }), '<rect x="70" y="122" width="128" height="46" rx="3" fill="' + LITE + '"/><rect x="198" y="82" width="10" height="126" fill="#5a6080"/><path d="M203 208 V224 H219" fill="none" stroke="#e9ecf8" stroke-width="3" stroke-linejoin="round"/>');
      s += tx(200, 74, 'pad', { a: 'middle', s: 12, f: MUTE });
      s += '<g opacity="1"' + A('exFlash', 1.0, 3.0) + '>' + tx(240, 236, 'SQUEAL!', { s: 16, f: YEL, w: 900 }) + '</g>';
      s += g(A('exPop', 0.45, 3.2), tx(20, 254, 'The metal squealer tab rubs the rotor:', { s: 14 }) + tx(20, 274, 'that squeal means the pads are low.', { s: 14 }));
      s += g(A('exPop', 0.45, 3.7), tx(20, 302, 'Class: pads need at least 1/8 inch.', { s: 15, f: YEL, w: 800 }) + tx(20, 322, 'Grinding = worn down to metal.', { s: 14, f: '#ff8fab', w: 800 }));
      /* reservoir: the level drops while the pistons move out */
      s += '<rect x="450" y="40" width="40" height="10" rx="3" fill="#6b72a8"/><rect x="420" y="50" width="100" height="120" rx="8" fill="rgba(255,201,74,.10)" stroke="' + LITE + '" stroke-width="2"/>';
      s += '<rect x="423" y="96" width="94" height="71" rx="5" fill="' + FLUID + '" opacity=".85"' + A('exScaleY', D, T, { e: 'linear', v: '--sy:1.37;--o:center bottom' }) + '/>';
      s += '<path d="M420 72 H436 M420 124 H436" stroke="' + INK + '" stroke-width="2"/>' + tx(528, 77, 'MAX', { s: 13, f: MUTE }) + tx(528, 129, 'MIN', { s: 13, f: MUTE });
      s += lab(360, 204, 1, 'Pads wear thinner', 0.6);
      s += lab(360, 234, 2, 'Pistons sit farther out', 1.4);
      s += lab(360, 264, 3, 'Calipers hold more fluid', 2.2);
      s += lab(360, 294, 4, 'Reservoir level slowly drops', 3.0);
      s += g(A('exFade', 0.5, 4.2), tx(360, 326, 'A FAST drop means a leak.', { s: 15, f: '#ff8fab', w: 800 }));
      return s;
    } });

  /* 19. DOT 3, 4, 5: what mixes (data2.js "Brake fluid") */
  X.push({ id: 'dotfluid', title: 'Brake fluid: DOT 3, DOT 4, DOT 5', units: ['brakes'], dur: 4.6, w: 620, h: 352,
    match: /DOT ?[345]|hygroscopic|silicone|glycol|type of (brake )?fluid/i,
    skip: null,
    lesson: /^Brake fluid/i,
    cap: 'DOT 3 and DOT 4 are glycol-based and soak up water from the air (hygroscopic). They can be mixed, but the mix boils at a lower temperature than pure DOT 4. DOT 5 is silicone-based and purple, and it never mixes with the others. For your class: DOT 3 is what most brake systems use. On a real car: many newer cars call for DOT 4, so check the reservoir cap or the owner’s manual.',
    art: function () {
      var s = '', AMB = '#f2d98a', PUR = '#a685f2';
      function bottle(x, y, name, col, sub) {
        return '<rect x="' + (x + 16) + '" y="' + (y - 6) + '" width="32" height="12" rx="3" fill="' + (col === PUR ? '#7d5fd0' : '#e8b73a') + '"/><rect x="' + (x + 20) + '" y="' + (y + 4) + '" width="24" height="14" fill="#3a3f5c"/>' +
          '<rect x="' + x + '" y="' + (y + 16) + '" width="64" height="84" rx="8" fill="rgba(255,255,255,.07)" stroke="' + LITE + '" stroke-width="2"/><rect x="' + (x + 3) + '" y="' + (y + 40) + '" width="58" height="57" rx="5" fill="' + col + '" opacity=".85"/>' +
          '<rect x="' + (x + 5) + '" y="' + (y + 50) + '" width="54" height="24" rx="3" fill="#f4f4f8"/>' + tx(x + 32, y + 67, name, { a: 'middle', s: name.length > 5 ? 12 : 14, w: 900, f: '#1b1d2a' }) +
          tx(x + 32, y + 118, sub, { a: 'middle', s: 12, f: MUTE });
      }
      function beaker(x, y) { return '<path d="M' + x + ' ' + (y + 18) + ' V' + (y + 98) + ' Q' + x + ' ' + (y + 106) + ' ' + (x + 8) + ' ' + (y + 106) + ' H' + (x + 62) + ' Q' + (x + 70) + ' ' + (y + 106) + ' ' + (x + 70) + ' ' + (y + 98) + ' V' + (y + 18) + '" fill="none" stroke="' + LITE + '" stroke-width="3"/>'; }
      /* row 1: 3 + 4 = OK */
      var y = 22;
      s += g(A('exIn', 0.4, 0.2), bottle(24, y, 'DOT 3', AMB, 'glycol'));
      s += tx(108, y + 66, '+', { a: 'middle', s: 28, w: 900, f: MUTE });
      s += g(A('exIn', 0.4, 0.4), bottle(128, y, 'DOT 4', AMB, 'glycol, boils higher'));
      s += tx(216, y + 66, '=', { a: 'middle', s: 28, w: 900, f: MUTE });
      s += '<rect x="239" y="' + (y + 50) + '" width="64" height="75" rx="5" fill="' + AMB + '" opacity=".85"' + A('exScaleY', 0.9, 0.9, { v: '--sy:0.02;--o:center bottom' }) + '/>' + beaker(236, y + 22);
      s += g(A('exPop', 0.45, 1.8), tx(330, y + 44, '✓ OK to mix', { s: 21, f: '#5fe0a0', w: 900 }) + tx(330, y + 70, 'But the mix boils lower', { s: 15 }) + tx(330, y + 90, 'than pure DOT 4.', { s: 15 }));
      /* row 2: 5 + anything = no */
      y = 176;
      s += g(A('exIn', 0.4, 2.4), bottle(24, y, 'DOT 5', PUR, 'silicone, purple'));
      s += tx(108, y + 66, '+', { a: 'middle', s: 28, w: 900, f: MUTE });
      s += g(A('exIn', 0.4, 2.6), bottle(128, y, 'DOT 3/4', AMB, 'glycol'));
      s += tx(216, y + 66, '=', { a: 'middle', s: 28, w: 900, f: MUTE });
      /* two separate blobs that stay apart (the notes don't say which one floats, so neither sits on top) */
      s += g(A('exPop', 0.5, 3.0), '<ellipse cx="251" cy="' + (y + 96) + '" rx="13" ry="16" fill="' + PUR + '"/>' + tx(251, y + 101, '5', { a: 'middle', s: 13, w: 900, f: '#1b1d2a' }));
      s += g(A('exPop', 0.5, 3.15), '<ellipse cx="291" cy="' + (y + 96) + '" rx="13" ry="16" fill="' + AMB + '"/>' + tx(291, y + 100, '3/4', { a: 'middle', s: 10, w: 900, f: '#1b1d2a' }));
      s += g(A('exFade', 0.4, 3.2), tx(271, y + 102, '≠', { a: 'middle', s: 18, w: 900, f: INK }));
      s += beaker(236, y + 22);
      s += g(A('exPop', 0.45, 3.4), '<circle cx="306" cy="' + (y + 40) + '" r="13" fill="#ff5a6e"/><path d="M300 ' + (y + 34) + ' L312 ' + (y + 46) + ' M312 ' + (y + 34) + ' L300 ' + (y + 46) + '" stroke="#2a0610" stroke-width="3.5" stroke-linecap="round"/>');
      s += g(A('exPop', 0.45, 3.5), tx(330, y + 44, '✗ Never mix DOT 5', { s: 21, f: '#ff8fab', w: 900 }) + tx(330, y + 70, 'with DOT 3 or DOT 4.', { s: 15 }) + tx(330, y + 90, 'They don’t blend.', { s: 15 }));
      s += g(A('exFade', 0.5, 4.0), tx(310, 320, 'DOT 3 and 4 soak up water from the air (hygroscopic). DOT 5 doesn’t.', { a: 'middle', s: 14 }) +
        tx(310, 342, 'Class: most systems use DOT 3. Real car: many newer cars call for DOT 4 (check the cap).', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 20. Door sticker vs. emissions sticker (data1.js "Stickers", data2.js "Tire pressure") */
  X.push({ id: 'stickers', title: 'Door sticker vs. emissions sticker', units: ['vin', 'tires'], dur: 4.8, w: 640, h: 340,
    match: /door (jamb )?sticker|door jamb|door frame|emissions|VECI|GVWR|ULEV|\bLEV\b|B pillar|built|build date|production date|paint color|vacuum hoses|engine size|engine family/i,
    skip: /VIN\b.{0,30}marked|rims/i,
    lesson: /^Stickers/i,
    cap: 'The door sticker is on the driver’s door jamb (the B pillar). Its two most-used facts are the tire pressure and the date the car was built, and it also has the GVWR (the most the car may weigh loaded) and the paint code. Fill tires to its pressure, not to the MAX PRESS on the tire. The emissions (VECI) sticker is under the hood. It tells you the engine size and the emissions rating (LEV, ULEV, or SULEV). Never peel either one off.',
    art: function () {
      var s = '', DK = '#1b1d2a';
      function row(x, y, a, b, hl, t) {
        return (hl ? '<rect x="' + (x - 4) + '" y="' + (y - 15) + '" width="270" height="21" rx="3" fill="rgba(245,197,55,.6)"' + A('exFade', 0.4, t) + '/>' : '') +
          tx(x, y, a, { s: 12, f: '#555b75', w: 800 }) + tx(x + 128, y, b, { s: 14, f: DK, w: 900, m: 1 });
      }
      /* left scene: open driver's door, sticker on the B pillar */
      s += '<polygon points="30,24 104,32 104,104 30,112" fill="#a685f2" opacity=".85"/><rect x="116" y="18" width="20" height="96" fill="#3a3f5c"/><rect x="119" y="50" width="14" height="24" rx="1" fill="#e9ecf8"/>';
      s += g(A('exPop', 0.45, 0.3), '<circle cx="126" cy="62" r="22" fill="none" stroke="' + YEL + '" stroke-width="4"/>');
      s += g(A('exFade', 0.4, 0.4), tx(160, 54, 'Driver’s door jamb', { s: 15, w: 800 }) + tx(160, 74, '(the B pillar)', { s: 13, f: MUTE }));
      s += g(A('exGrow', 0.6, 0.7, { v: '--k:.08;--tb:view-box;--o:126px 62px' }),
        '<rect x="18" y="124" width="290" height="190" rx="8" fill="#f4f4f8"/>' + tx(163, 144, 'DOOR STICKER (TIRE AND LOADING)', { a: 'middle', s: 11, f: DK, w: 900 }) +
        row(30, 170, 'MFD', '10/21', 1, 1.3) + row(30, 194, 'GVWR', '4,520 LB', 0, 0) + row(30, 218, 'TIRE', 'P215/65R16', 0, 0) + row(30, 242, 'COLD PRESSURE', '35 PSI', 1, 1.6) + row(30, 266, 'PAINT', 'NH731P', 0, 0) +
        tx(163, 286, 'Most used: the tire pressure + the date built', { a: 'middle', s: 12, f: '#7a5200', w: 800 }) + tx(163, 304, 'Fill to THIS number, not the tire’s MAX PRESS.', { a: 'middle', s: 12, f: DK }));
      /* right scene: hood up, label on the radiator support */
      s += '<polygon points="402,18 538,18 560,66 380,66" fill="#8c6fe0" opacity=".9"/><rect x="380" y="66" width="180" height="44" rx="6" fill="#a685f2"/><rect x="398" y="84" width="144" height="18" rx="3" fill="#2b2e40"/><rect x="446" y="70" width="48" height="12" rx="1" fill="#e9ecf8"/>';
      s += g(A('exPop', 0.45, 2.3), '<circle cx="470" cy="76" r="22" fill="none" stroke="' + YEL + '" stroke-width="4"/>');
      s += g(A('exFade', 0.4, 2.4), tx(572, 54, 'Under', { s: 15, w: 800 }) + tx(572, 74, 'the hood', { s: 15, w: 800 }));
      var vac = '<rect x="520" y="226" width="20" height="14" rx="2" fill="none" stroke="#555b75" stroke-width="2"/><rect x="572" y="214" width="22" height="16" rx="2" fill="none" stroke="#555b75" stroke-width="2"/><circle cx="560" cy="256" r="8" fill="none" stroke="#555b75" stroke-width="2"/><path d="M540 233 H556 V222 H572 M560 248 V240 H540 M583 230 V256 H568" fill="none" stroke="#555b75" stroke-width="2"/>';
      s += g(A('exGrow', 0.6, 2.7, { v: '--k:.08;--tb:view-box;--o:470px 76px' }),
        '<rect x="332" y="124" width="290" height="190" rx="8" fill="#f4f4f8"/>' + tx(477, 144, 'VEHICLE EMISSION CONTROL INFORMATION', { a: 'middle', s: 10, f: DK, w: 900 }) +
        row(344, 170, 'ENGINE SIZE', '2.4L', 1, 3.3) + '<rect x="340" y="179" width="270" height="21" rx="3" fill="rgba(245,197,55,.6)"' + A('exFade', 0.4, 3.6) + '/>' + tx(344, 194, 'RATING', { s: 12, f: '#555b75', w: 800 }) + tx(472, 194, 'ULEV', { s: 14, f: DK, w: 900, m: 1 }) +
        tx(344, 218, 'ENGINE FAMILY', { s: 12, f: '#555b75', w: 800 }) + tx(344, 236, 'KHNXV02.4KMC', { s: 12, f: DK, w: 800, m: 1 }) + vac + tx(560, 278, 'vacuum hoses', { a: 'middle', s: 10, f: '#555b75' }) +
        tx(344, 266, 'Engine size: to buy', { s: 12, f: '#7a5200', w: 800 }) + tx(344, 282, 'the right parts', { s: 12, f: '#7a5200', w: 800 }) + tx(344, 304, 'ULEV = ultra-low emission vehicle', { s: 12, f: DK }));
      s += g(A('exFade', 0.5, 4.2), tx(320, 334, 'Never peel either sticker off.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 21. Leak and fluid colors (data1.js "Fluid colors", "Leak colors") */
  X.push({ id: 'fluids', title: 'What color is that fluid?', units: ['vin', 'road'], dur: 5.4, w: 640, h: 330,
    match: /puddle|drip|leak|colou?r|ethylene glycol|Dex-?Cool|antifreeze|white rag|smells? sweet|sweet smell/i,
    skip: /50|mixed|smoke|tailpipe|exhaust|light bulb/i,
    lesson: /Fluid colors|Leak colors/i,
    cap: 'Brown or black is oil. Red is transmission or power steering fluid. Green or orange that smells sweet is coolant (antifreeze; most is ethylene glycol). Blue is washer fluid. Clear and slick is brake fluid, which is serious. Clear water under the front on a hot day is just A/C water, which is normal. For your class: coolant is green, or orange/pink for extended-life coolant like Dex-Cool. On a real car: coolant comes in many colors, so read the jug or the owner’s manual.',
    art: function () {
      var s = '';
      s += '<path d="M40 122 V98 Q42 80 70 78 L170 74 L232 40 Q242 34 258 34 H420 Q440 34 452 44 L502 74 L582 80 Q600 84 600 102 V122 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>';
      s += '<path d="M246 46 L198 72 H330 V46 Z M342 46 V72 H486 L444 48 Q438 46 428 46 Z" fill="#1b1e3a"/>';
      [128, 512].forEach(function (x) { s += '<circle cx="' + x + '" cy="124" r="24" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + x + '" cy="124" r="10" fill="' + STEEL + '"/>'; });
      s += '<line x1="0" y1="150" x2="640" y2="150" stroke="#4a5080" stroke-width="3"/>';
      var P = [
        ['Brown/black', 'Oil', '', '#3b2a1a', '#8a6a4a', '#c79a6a'],
        ['Red', 'Transmission', 'or power steering', '#d8344a', '#ff8a99', '#ff8a99'],
        ['Green/orange', 'Coolant', 'smells sweet', '#3ecf6e', '#9af0b8', '#7fe0a0'],
        ['Blue', 'Washer fluid', '', '#3d8bff', '#9cc6ff', '#7cb8ff'],
        ['Clear, slick', 'Brake fluid', 'serious!', 'rgba(240,226,160,.35)', '#e9e0a8', '#e9e0a8'],
        ['Clear water', 'A/C drip', 'normal', 'rgba(160,210,255,.22)', '#a8d4ff', '#a8d4ff']];
      P.forEach(function (p, i) {
        var x = 80 + 96 * i, t = 0.3 + i * 0.75, xd = x;
        s += '<path d="M' + xd + ' 176 C ' + (xd + 6) + ' 184, ' + (xd + 6) + ' 190, ' + xd + ' 190 C ' + (xd - 6) + ' 190, ' + (xd - 6) + ' 184, ' + xd + ' 176 Z" fill="' + (i > 3 ? p[4] : p[3]) + '" opacity="0"' + A('exDrip', 0.6, t, { e: 'ease-in', v: '--dy:-52px' }) + '/>';
        s += '<ellipse cx="' + x + '" cy="186" rx="40" ry="9" fill="' + p[3] + '" stroke="' + p[4] + '" stroke-width="2"' + A('exScaleX', 0.5, t + 0.5, { v: '--sx:0.05' }) + '/>';
        if (i === 2) s += '<path d="M' + x + ' 177 A40 9 0 0 1 ' + x + ' 195 Z" fill="#ff9a3d"' + A('exScaleX', 0.5, t + 0.5, { v: '--sx:0.05;--tb:view-box;--o:' + x + 'px 186px' }) + '/>';
        s += g(A('exPop', 0.4, t + 0.6), tx(x, 220, p[0], { a: 'middle', s: 13, f: p[5], w: 800 }) + tx(x, 242, p[1], { a: 'middle', s: 15, w: 900 }) + (p[2] ? tx(x, 260, p[2], { a: 'middle', s: 11, f: i === 4 ? '#ff8fab' : i === 5 ? '#5fe0a0' : MUTE, w: i > 3 ? 800 : 700 }) : ''));
      });
      s += g(A('exFade', 0.5, 4.8), tx(320, 296, 'Class: coolant (antifreeze, ethylene glycol) is green, or orange/pink (Dex-Cool).', { a: 'middle', s: 14, f: YEL, w: 800 }) +
        tx(320, 318, 'Real car: coolant comes in many colors, so read the jug.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 22. Checking the oil (data1.js "Checking the oil", "Under-hood checks"; the dipstick in pics.js) */
  X.push({ id: 'dipstick', title: 'Checking the oil with the dipstick', units: ['oil', 'vin'], dur: 5.0, w: 640, h: 340,
    match: /dipstick|ADD mark|add and full|full and low|oil level|how much oil|level ground|check(ing)? the (engine )?oil|nothing; the oil/i,
    skip: /transmission/i,
    lesson: /Checking the oil/i,
    cap: 'Park on level ground with the engine off, and wait a few minutes so the oil drains back. Pull the dipstick out, wipe it, push it all the way back in, then pull it out and read it. The space between the ADD and FULL marks is about 1 quart. At ADD, add about 1 quart and check again. Halfway between, about half a quart. At FULL, add nothing.',
    art: function () {
      var s = '';
      /* the dipstick (drawn pulled out); it starts pushed in, comes out, gets wiped, goes back in, comes out to be read */
      var stick = '<circle cx="130" cy="16" r="12" fill="none" stroke="#ffd34d" stroke-width="5"/><line x1="130" y1="28" x2="130" y2="140" stroke="' + LITE + '" stroke-width="3"/>' +
        '<rect x="128" y="60" width="4" height="80" fill="' + FLUID + '" opacity="0"' + A('exOut', 0.4, 1.5) + '/>' +
        '<rect x="127.5" y="116" width="5" height="24" fill="' + FLUID + '"' + A('exFade', 0.4, 4.0) + '/>' +
        '<rect x="116" y="70" width="28" height="30" rx="5" fill="#e9ecf8" opacity="0"' + A('exWipe', 1.0, 1.2) + '/>';
      s += g(A('exDip', 3.6, 0.4, { e: 'ease-in-out', v: '--dy:110px' }), stick);
      s += '<rect x="126" y="140" width="8" height="64" fill="' + STEEL + '"/><rect x="30" y="200" width="200" height="110" rx="12" fill="#232749" stroke="#4a5080" stroke-width="3"/>' + tx(130, 262, 'engine', { a: 'middle', s: 14, f: MUTE });
      s += '<line x1="20" y1="314" x2="240" y2="314" stroke="#4a5080" stroke-width="3"/>' + tx(130, 328, 'level ground', { a: 'middle', s: 12, f: MUTE });
      s += lab(260, 28, 1, 'Level ground, engine off, wait a few minutes', 0.2);
      s += lab(260, 56, 2, 'Pull it out and wipe it', 1.2);
      s += lab(260, 84, 3, 'Push it all the way back in', 2.5);
      s += lab(260, 112, 4, 'Pull it out and read it', 3.8);
      /* the tip, up close */
      s += g(A('exFade', 0.4, 3.9), '<path d="M136 118 L262 196 M136 140 L262 222" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 4"/>');
      var tip = '<path d="M262 198 H592 Q606 209 592 220 H262 Z" fill="' + LITE + '"/>';
      for (var x = 424; x < 540; x += 10) tip += '<line x1="' + x + '" y1="220" x2="' + (x + 10) + '" y2="198" stroke="#7a80a0" stroke-width="1.5"/>';
      tip += '<circle cx="420" cy="209" r="5" fill="#5a6080"/><circle cx="540" cy="209" r="5" fill="#5a6080"/>';
      s += tip + '<path d="M540 198 H592 Q606 209 592 220 H540 Z" fill="' + FLUID + '" opacity=".9"' + A('exScaleX', 0.5, 4.1, { v: '--sx:0.02;--o:right center' }) + '/>';
      s += tx(420, 188, 'FULL', { a: 'middle', s: 15, w: 900 }) + tx(540, 188, 'ADD', { a: 'middle', s: 15, w: 900 }) + tx(600, 188, 'tip', { a: 'middle', s: 12, f: MUTE });
      s += g(A('exPop', 0.45, 4.3), '<path d="M420 228 V236 H540 V228 M480 236 V242" fill="none" stroke="' + YEL + '" stroke-width="2.5"/>' + tx(480, 260, 'about 1 quart', { a: 'middle', s: 16, f: YEL, w: 800 }) + tx(480, 280, 'halfway = about ½ quart', { a: 'middle', s: 13, f: MUTE }));
      s += g(A('exFade', 0.5, 4.6), tx(262, 306, 'At ADD: add about 1 quart, then check again.', { s: 15, w: 800 }) + tx(262, 326, 'At FULL: add nothing.', { s: 14, f: MUTE }));
      return s;
    } });

  /* 23. The API donut (data1.js "API and the donut") */
  X.push({ id: 'donut', title: 'Reading the API donut', units: ['oil'], dur: 4.8, w: 640, h: 330,
    match: /donut|\bAPI\b|American Petroleum|\bSAE\b|Society of Automotive|\b(S[NP]|C[GK])\b|certified/i,
    skip: null,
    lesson: /API|donut/i,
    cap: 'The donut is the API symbol on the back of the oil bottle. The top shows the API service rating, like SP: S is for gas engines, C is for diesel, and the second letter is the version (SP is newer than SN). The center shows the SAE viscosity, like 5W-30. The bottom says Resource Conserving if the oil helps save fuel. For your class: S = Spark and C = Compression. The API itself says S = Service and C = Commercial. No donut means it isn’t certified, so don’t buy it.',
    art: function () {
      var s = '', cx = 160, cy = 160, DK = '#1b1d2a';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="120" fill="#ffffff" stroke="' + DK + '" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="64" fill="#ffffff" stroke="' + DK + '" stroke-width="3"/>';
      s += '<path d="' + band(cx, cy, 64, 120, 8, 172) + '" fill="rgba(242,102,139,.4)"' + A('exFade', 0.4, 0.4) + '/>';
      s += '<circle cx="' + cx + '" cy="' + cy + '" r="62" fill="rgba(245,197,55,.45)"' + A('exFade', 0.4, 1.8) + '/>';
      s += '<path d="' + band(cx, cy, 64, 120, 188, 352) + '" fill="rgba(62,207,142,.4)"' + A('exFade', 0.4, 3.0) + '/>';
      s += '<path d="M40 160 H96 M224 160 H280" stroke="' + DK + '" stroke-width="3"/>';
      s += tx(cx, 84, 'API SERVICE SP', { a: 'middle', s: 16, w: 900, f: DK });
      s += tx(cx, 150, 'SAE', { a: 'middle', s: 18, w: 900, f: DK }) + tx(cx, 182, '5W-30', { a: 'middle', s: 26, w: 900, f: DK });
      s += tx(cx, 236, 'RESOURCE', { a: 'middle', s: 13, w: 900, f: DK }) + tx(cx, 254, 'CONSERVING', { a: 'middle', s: 13, w: 900, f: DK });
      s += tx(cx, 306, 'SAE = Society of Automotive Engineers', { a: 'middle', s: 12, f: MUTE });
      s += g(A('exIn', 0.45, 0.4), tx(306, 40, 'TOP: API service rating', { s: 17, w: 900, f: '#f2668b' }) + tx(306, 62, 'S = gas engines, C = diesel', { s: 15 }) +
        tx(306, 82, 'Second letter = version: SP is newer than SN', { s: 13, f: MUTE }));
      s += g(A('exIn', 0.45, 0.9), tx(306, 104, 'Class: S = Spark, C = Compression', { s: 13, f: YEL, w: 800 }) + tx(306, 122, 'The API says: S = Service, C = Commercial', { s: 13, f: MUTE }));
      s += g(A('exIn', 0.45, 1.8), tx(306, 160, 'CENTER: SAE viscosity', { s: 17, w: 900, f: YEL }) + tx(306, 182, 'like 5W-30', { s: 15 }));
      s += g(A('exIn', 0.45, 3.0), tx(306, 220, 'BOTTOM: Resource Conserving', { s: 17, w: 900, f: '#3ecf8e' }) + tx(306, 242, 'it helps save fuel', { s: 15 }));
      s += g(A('exPop', 0.45, 3.9), tx(306, 284, 'No donut? Not certified. Don’t buy it.', { s: 15, f: '#ff8fab', w: 800 }));
      s += g(A('exFade', 0.5, 4.2), tx(306, 308, 'API = American Petroleum Institute', { s: 13, f: MUTE }));
      return s;
    } });

  /* 24. What oil does (data1.js "What oil does", "Additives, synthetic, sludge") */
  X.push({ id: 'oiljobs', title: 'What oil does inside the engine', units: ['oil'], dur: 5.0, w: 640, h: 340,
    match: /jobs? (of|engine|motor)|job of motor oil|thin film|from touching|\bcools?\b|clean|carries dirt|seal|additive|detergent|dispersant|anti-?foam|\brust\b|corrosion|sludge|break(s)? down|wear(s)? out|gets dirty/i,
    skip: /funnel|filter wrench/i,
    lesson: /What oil does|Additives/i,
    cap: 'Oil makes a thin film that keeps metal parts from touching, which cuts friction, wear, and heat. It also cools parts the coolant can’t reach, carries dirt to the filter, seals the piston rings against the cylinder, and protects against rust. Its additives (like detergents, anti-foam, and rust inhibitors) wear out and the oil gets dirty, so you change it. Skip it and you get sludge. Bottled “miracle” additives rarely help and can hurt.',
    art: function () {
      var s = '';
      /* cylinder walls, cut open */
      s += '<rect x="56" y="24" width="22" height="270" fill="' + STEEL + '"/><rect x="222" y="24" width="22" height="270" fill="' + STEEL + '"/>';
      s += '<rect x="78" y="24" width="4" height="270" fill="' + FLUID + '"' + A('exFade', 0.4, 0.6) + '/><rect x="218" y="24" width="4" height="270" fill="' + FLUID + '"' + A('exFade', 0.4, 0.6) + '/>';
      /* the piston moves up and down; rings press on the film */
      var pis = '<rect x="84" y="96" width="132" height="96" rx="6" fill="#9aa0bd"/>' +
        '<rect x="82" y="106" width="136" height="5" fill="#d8dcea"/><rect x="82" y="118" width="136" height="5" fill="#d8dcea"/><rect x="82" y="130" width="136" height="5" fill="#d8dcea"/>' +
        '<g' + A('exFade', 0.4, 3.0) + '><rect x="78" y="103" width="8" height="35" rx="2" fill="none" stroke="' + YEL + '" stroke-width="2.5"/><rect x="214" y="103" width="8" height="35" rx="2" fill="none" stroke="' + YEL + '" stroke-width="2.5"/></g>' +
        '<circle cx="150" cy="166" r="11" fill="#5a6080"/><rect x="140" y="166" width="20" height="130" rx="6" fill="#7a80a0"/>' +
        g(A('exFade', 0.4, 1.4), arrow(100, 158, 86, 180, '#ff8a5b', 3) + arrow(200, 158, 214, 180, '#ff8a5b', 3));
      s += g(A('exBob', 1.0, 0.3, { n: 4, e: 'ease-in-out', v: '--dy:-16px' }), pis);
      /* dirt rides the oil down to the filter */
      [[80, 210], [220, 236], [80, 262]].forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#2a1d10" stroke="#8a6a4a"' + A('exMove', 0.9, 2.2 + i * 0.15, { v: '--dy:-80px' }) + '/>'; });
      s += g(A('exFade', 0.4, 2.5), arrow(150, 300, 150, 330, YEL, 3) + tx(162, 324, 'dirt to the filter', { s: 13, f: YEL }));
      s += lab(270, 36, 1, 'Lubricates: a thin film keeps metal apart', 0.6);
      s += lab(270, 80, 2, 'Cools parts the coolant can’t reach', 1.4);
      s += lab(270, 124, 3, 'Cleans: carries dirt to the filter', 2.2);
      s += lab(270, 168, 4, 'Seals the rings against the cylinder', 3.0);
      s += lab(270, 212, 5, 'Protects against rust and corrosion', 3.6);
      s += g(A('exFade', 0.5, 4.2), tx(270, 266, 'Old oil: dirty, and its additives are worn out.', { s: 15, f: YEL, w: 800 }) + tx(270, 288, 'Change it, or it turns to sludge.', { s: 15, f: YEL, w: 800 }) +
        tx(270, 314, '“Miracle” additives rarely help and can hurt.', { s: 13, f: MUTE }));
      return s;
    } });

  /* 25. Oil change: the drain plug and the filter (data1.js "Changing the oil (the order)") */
  X.push({ id: 'oilchange', title: 'Oil change: the drain plug and the filter', units: ['oil'], dur: 5.2, w: 640, h: 350,
    match: /drain (plug|bolt)|oil filter|new filter|old filter|filter wrench|strap wrench|gasket|J-swipe|last thread|3\/4 turn|half a grunt|snug|drain pan|down your arm|plug comes out|temperature for the oil|barely warm/i,
    skip: /how often|miles|severe|big deal|why should you/i,
    lesson: /Changing the oil/i,
    cap: 'Start with the oil barely warm, lift the car safely, and put the drain pan under the plug. On the last threads, push the plug in; when it comes free, pull it away fast with a sideways J-swipe. Put it back with a new washer, good and snug (for your class: about half a grunt; on a real car: the torque number in the service manual). Check that the old gasket came off with the old filter, oil the new gasket, spin the filter on by hand until it touches, then turn it 1/2 to 3/4 more. In your class lab, clear the old filters out of the drain pan, then set yours in it to drain. Add oil at the fill cap, check for leaks and the dipstick, and recycle the old oil.',
    art: function () {
      var s = '<line x1="316" y1="14" x2="316" y2="222" stroke="#353a62" stroke-width="2"/>';
      /* oil pan, drain plug, drain pan */
      s += '<path d="M24 30 H290 V82 Q290 100 272 100 H42 Q24 100 24 82 Z" fill="#2f3560" stroke="#4a5080" stroke-width="3"/><path d="M28 54 H286 V80 Q286 96 270 96 H44 Q28 96 28 80 Z" fill="#e0a21a"/>' + tx(40, 48, 'oil pan', { s: 12, f: MUTE });
      s += '<path d="M90 194 H210 L200 228 H100 Z" fill="#3a3f5c" stroke="' + LITE + '" stroke-width="2"/>';
      s += '<rect x="103" y="210" width="94" height="16" fill="#e0a21a"' + A('exScaleY', 1.0, 2.3, { v: '--sy:0.02;--o:center bottom' }) + '/>';
      s += drawPath('M150 101 C 150 130, 152 160, 152 198', FLUID, 9, 0.4, 2.0, { e: 'ease-in' });
      var plug = '<rect x="-7" y="0" width="14" height="12" fill="' + LITE + '"/><path d="M-7 3 H7 M-7 7 H7" stroke="#8d94a8" stroke-width="1.5"/><rect x="-13" y="12" width="26" height="12" rx="2" fill="' + STEEL + '"/>';
      s += '<g transform="translate(84 152)">' + g(A('exMove', 0.6, 1.6, { e: 'ease-in-out', v: '--dx:66px;--dy:-54px' }), g(A('exMove', 0.8, 0.5, { v: '--dy:-10px' }), plug)) + '</g>';
      s += g(A('exFade', 0.3, 0.9), arrow(176, 132, 162, 112, YEL, 3) + tx(180, 140, 'push in on the', { s: 12, f: YEL }) + tx(180, 155, 'last threads', { s: 12, f: YEL }));
      s += drawPath('M150 116 C 150 146, 128 164, 104 160', YEL, 3, 0.4, 1.6) + g(A('exFade', 0.2, 2.0), '<polygon points="98,160 110,153 110,167" fill="' + YEL + '"/>');
      s += g(A('exPop', 0.45, 1.9), tx(16, 136, 'J-swipe', { s: 15, f: YEL, w: 900 }) + tx(16, 154, 'away fast', { s: 13, f: YEL }));
      s += g(A('exFade', 0.4, 2.7), tx(222, 184, 'Class: good and', { s: 12, f: INK, w: 800 }) + tx(222, 200, 'snug, “half a grunt”', { s: 12, f: INK, w: 800 }) + tx(222, 216, 'Real car: torque spec', { s: 12, f: MUTE }));
      /* oil filter */
      s += '<rect x="380" y="30" width="150" height="22" rx="3" fill="#232749" stroke="#4a5080" stroke-width="2"/>' + tx(455, 24, 'engine', { a: 'middle', s: 12, f: MUTE }) + '<rect x="447" y="52" width="16" height="10" fill="' + STEEL + '"/>';
      function filter(x, y) {
        var f = '<rect x="' + x + '" y="' + (y + 6) + '" width="80" height="104" rx="10" fill="#4ab0f5"/><rect x="' + (x + 8) + '" y="' + y + '" width="64" height="7" rx="3" fill="#1b1d2a"/>';
        for (var k = 0; k < 7; k++) f += '<line x1="' + (x + 6) + '" y1="' + (y + 84 + k * 3) + '" x2="' + (x + 74) + '" y2="' + (y + 84 + k * 3) + '" stroke="#2f7fc4" stroke-width="1.5"/>';
        return f + tx(x + 40, y + 52, 'FILTER', { a: 'middle', s: 13, w: 900, f: '#0b2540' });
      }
      s += g(A('exMove', 0.8, 2.6, { e: 'ease-in', v: '--dy:-120px' }), '<g opacity="0"' + A('exOut', 0.8, 2.6) + '>' + filter(415, 182) + '</g>');
      s += g(A('exPop', 0.45, 3.2), tx(540, 70, '✓ old gasket', { s: 13, f: '#5fe0a0', w: 800 }) + tx(540, 86, 'not stuck on', { s: 13, f: '#5fe0a0' }) + tx(540, 102, 'the engine', { s: 13, f: '#5fe0a0' }));
      var nf = filter(415, 62) + '<rect x="423" y="62" width="64" height="7" rx="3" fill="none" stroke="' + FLUID + '" stroke-width="2.5"' + A('exFade', 0.3, 3.4) + '/>';
      s += g(A('exMove', 0.7, 3.6, { e: 'ease-out', v: '--dy:120px' }), g(A('exFade', 0.25, 3.6), nf));
      s += drawPath('M411 132 A 44 13 0 0 0 499 132', YEL, 4, 0.7, 4.4) + g(A('exFade', 0.2, 5.0), '<polygon points="506,128 494,124 498,138" fill="' + YEL + '"/>');
      s += g(A('exPop', 0.45, 4.6), tx(540, 140, 'by hand until it', { s: 13 }) + tx(540, 156, 'touches, then', { s: 13 }) + tx(540, 178, '½ to ¾ turn', { s: 15, f: YEL, w: 900 }) + tx(540, 196, 'more', { s: 15, f: YEL, w: 900 }));
      /* the steps, in order */
      s += lab(14, 248, 1, 'Drain pan under the plug', 0.3, { s: 14 });
      s += lab(14, 276, 2, 'Last threads: push the plug in', 0.9, { s: 14 });
      s += lab(14, 304, 3, 'Pull it away fast: J-swipe', 1.6, { s: 14 });
      s += lab(14, 332, 4, 'Plug back in: good and snug', 2.6, { s: 14 });
      s += lab(330, 248, 5, 'Old filter off (stuck? strap wrench)', 2.6, { s: 14 });
      s += lab(330, 276, 6, 'Old gasket not stuck on the engine', 3.2, { s: 14 });
      s += lab(330, 304, 7, 'Oil the new gasket, spin it on by hand', 3.5, { s: 14 });
      s += lab(330, 332, 8, 'Gasket touches, then ½ to ¾ turn more', 4.5, { s: 14 });
      return s;
    } });

  /* 26. Four wrenches and how each grips (data1.js "Wrenches") */
  X.push({ id: 'wrenches', title: 'Wrenches: how each one grips', units: ['tools'], dur: 5.0, w: 640, h: 340,
    match: /open-?end|box-?end|combination|flare-?nut|line wrench|which wrench|are wrenches|with a wrench|move a wrench|push a wrench|toward you/i,
    skip: null,
    lesson: /^Wrenches/i,
    cap: 'An open-end wrench has a U-shaped opening that slides onto a nut from the side. A box-end wrench is a closed ring that grips all the way around, so it is less likely to slip. A combination wrench has an open end and a box end of the same size. A line (flare-nut) wrench is a box with a slot, so it fits over a brake line and grips the soft fitting without rounding it. Pull a wrench toward you; don’t push it.',
    art: function () {
      var s = '', BG = '#0e1124', Y0 = 100;
      function hexPts(cx, cy, r) { var p = []; for (var k = 0; k < 6; k++) { var a = (90 + 60 * k) * Math.PI / 180; p.push([(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)]); } return pts(p); }
      function nut(cx, cy, r, o) { o = o || ''; return '<polygon points="' + hexPts(cx, cy, r) + '" fill="#d6dae8" stroke="#5a6080" stroke-width="2"' + o + '/>'; }
      function star(cx, cy, ro, ri) { var p = []; for (var k = 0; k < 24; k++) { var a = (90 + 15 * k) * Math.PI / 180, r = k % 2 ? ri : ro; p.push([(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)]); } return '<polygon points="' + pts(p) + '" fill="' + BG + '"/>'; }
      function label(cx, t, a, b, c) { return g(A('exPop', 0.45, t), tx(cx, 252, a, { a: 'middle', s: 16, w: 900 }) + tx(cx, 274, b, { a: 'middle', s: 13 }) + tx(cx, 292, c, { a: 'middle', s: 13, f: MUTE })); }
      /* 1. open-end: slides on from the side */
      var c1 = 82;
      s += g(A('exMove', 0.7, 0.4, { v: '--dy:70px' }), '<circle cx="' + c1 + '" cy="' + (Y0 + 8) + '" r="30" fill="' + STEEL + '"/><rect x="' + (c1 - 16) + '" y="' + (Y0 - 30) + '" width="32" height="' + 48 + '" fill="' + BG + '"/><rect x="' + (c1 - 9) + '" y="' + (Y0 + 30) + '" width="18" height="100" rx="5" fill="' + STEEL + '"/>');
      s += nut(c1, Y0, 18) + '<circle cx="' + c1 + '" cy="' + Y0 + '" r="7" fill="' + STEEL + '"/>';
      s += label(c1, 1.0, 'Open-end', 'U-shaped opening', 'slides on from the side');
      /* 2. box-end: drops over the nut, grips all the way around */
      var c2 = 240;
      s += g(A('exGrow', 0.6, 1.4, { v: '--k:1.6' }), g(A('exFade', 0.4, 1.4), '<circle cx="' + c2 + '" cy="' + Y0 + '" r="30" fill="' + STEEL + '"/><rect x="' + (c2 - 9) + '" y="' + (Y0 + 24) + '" width="18" height="106" rx="5" fill="' + STEEL + '"/>' + star(c2, Y0, 19.4, 16.6)));
      s += nut(c2, Y0, 18) + '<circle cx="' + c2 + '" cy="' + Y0 + '" r="7" fill="' + STEEL + '"/>';
      s += label(c2, 2.0, 'Box-end', 'Closed ring: grips', 'all the way around');
      /* 3. combination: open on one end, box on the other, same size */
      var c3 = 398;
      s += g(A('exPop', 0.5, 2.4), '<rect x="' + (c3 - 7) + '' + '" y="84" width="14" height="96" rx="5" fill="' + STEEL + '"/><circle cx="' + c3 + '" cy="68" r="22" fill="' + STEEL + '"/><rect x="' + (c3 - 12) + '" y="38" width="24" height="32" fill="' + BG + '"/>' +
        '<circle cx="' + c3 + '" cy="198" r="22" fill="' + STEEL + '"/>' + star(c3, 198, 14.5, 12.4) +
        '<text x="' + c3 + '" y="136" font-size="12" font-weight="900" fill="#1b1d2a" text-anchor="middle" transform="rotate(-90 ' + c3 + ' 132)">13 mm</text>');
      s += g(A('exPop', 0.4, 2.9), tx(c3 + 30, 60, '13', { s: 15, f: YEL, w: 900 }) + tx(c3 + 30, 204, '13', { s: 15, f: YEL, w: 900 }));
      s += label(c3, 3.0, 'Combination', 'Open + box ends,', 'the same size');
      /* 4. line (flare-nut): the slot slips over the brake line, then it slides onto the fitting */
      var c4 = 556;
      s += g(A('exMove', 0.8, 3.2, { v: '--dy:62px' }), '<circle cx="' + c4 + '" cy="' + Y0 + '" r="30" fill="' + STEEL + '"/><rect x="' + (c4 - 9) + '" y="' + (Y0 + 26) + '" width="18" height="104" rx="5" fill="' + STEEL + '"/><polygon points="' + hexPts(c4, Y0, 19.5) + '" fill="' + BG + '"/><rect x="' + (c4 - 8) + '" y="' + (Y0 - 40) + '" width="16" height="40" fill="' + BG + '"/>');
      s += nut(c4, Y0, 18, ' fill-opacity="0" stroke-dasharray="4 3"') + nut(c4, Y0, 18, A('exFade', 0.4, 4.0));
      s += '<circle cx="' + c4 + '" cy="' + Y0 + '" r="6" fill="#b8bfd0" stroke="#5a6080" stroke-width="2"/><circle cx="' + c4 + '" cy="' + Y0 + '" r="2.5" fill="#3a3f5c"/>';
      s += g(A('exFade', 0.4, 3.0), tx(c4 + 12, 56, 'brake', { s: 12, f: MUTE }) + tx(c4 + 12, 70, 'line', { s: 12, f: MUTE }) + '<line x1="' + (c4 + 10) + '" y1="74" x2="' + (c4 + 4) + '" y2="94" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>');
      s += label(c4, 4.1, 'Line (flare-nut)', 'Slot slips over the line,', 'grips the soft fitting');
      s += g(A('exPop', 0.45, 4.5), tx(320, 322, 'Pull a wrench toward you; don’t push it.', { a: 'middle', s: 16, f: YEL, w: 800 }));
      return s;
    } });

  /* 27. Wash, clay, polish, wax (data2.js "The order", "Washing", "Clay bar", "Polish (buffing) vs. wax") */
  X.push({ id: 'paintcare', title: 'Paint care: wash, clay, polish, wax', units: ['detail'], dur: 5.6, w: 640, h: 340,
    match: /order|clay|polish|\bwax|compound|buffer|polisher|two-?bucket|bucket|dish soap|abrasive|corrects|protects|wash a car|take something off the paint/i,
    skip: /headlight|interior|engine bay|microfiber|sandpaper|fabric softener/i,
    lesson: /^The order|^Washing|Clay bar|Polish/i,
    cap: 'The order is wash, clay, polish, wax. Wash in the shade from the top down, with car soap (not dish soap, which strips wax) and two buckets: soapy water and plain rinse water for the mitt. The clay bar, with clay lubricant, pulls out stuck stuff like tree sap, rail dust, and overspray; if you drop it, throw it away. Polish takes off a tiny bit of clear coat to remove swirls: polish corrects. Wax adds a layer that shines and repels water: wax protects. A dual-action (DA) polisher is safer for beginners than a rotary.',
    art: function () {
      var s = '', ST = [['Wash', 'two buckets, car soap', 0.4], ['Clay', 'pulls out stuck stuff', 1.6], ['Polish', 'corrects: cuts swirls', 2.8], ['Wax', 'protects: adds a layer', 4.0]];
      ST.forEach(function (w, k) {
        var x = 14 + 156 * k;
        s += '<rect x="' + x + '" y="12" width="146" height="56" rx="10" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/>';
        s += g(A('exPop', 0.4, w[2]), '<rect x="' + x + '" y="12" width="146" height="56" rx="10" fill="rgba(245,197,55,.16)" stroke="' + YEL + '" stroke-width="3"/>');
        s += bd(x + 20, 34, k + 1) + tx(x + 38, 40, w[0], { s: 18, w: 900 }) + tx(x + 10, 60, w[1], { s: 12, f: MUTE });
      });
      /* the paint, magnified: metal, primer, color coat, clear coat */
      s += '<rect x="30" y="240" width="580" height="14" fill="#5a6080"/><rect x="30" y="228" width="580" height="12" fill="#8d94a8"/><rect x="30" y="196" width="580" height="32" fill="#c2334f"/>';
      var top = [[30, 160]], sc = [200, 222, 380, 402, 470];
      sc.forEach(function (x) { top.push([x - 5, 160], [x, 167], [x + 5, 160]); });
      top.push([610, 160], [610, 196], [30, 196]);
      s += '<polygon points="' + pts(top) + '" fill="rgba(200,225,255,.32)" stroke="#cfe3ff" stroke-width="1.5" opacity="0"' + A('exOut', 0.6, 3.0) + '/>';
      s += '<rect x="30" y="168" width="580" height="28" fill="rgba(200,225,255,.32)" stroke="#cfe3ff" stroke-width="1.5"' + A('exFade', 0.6, 3.0) + '/>';
      s += tx(40, 190, 'clear coat', { s: 12, f: '#cfe3ff', w: 800 }) + tx(40, 216, 'color coat', { s: 12, f: '#ffd6dd', w: 800 }) + tx(40, 238, 'primer', { s: 10, f: '#1b1d2a', w: 800 }) + tx(40, 251, 'metal', { s: 10, f: '#e9ecf8', w: 800 });
      /* loose dirt (wash), stuck-on bits (clay) */
      [[120, 9], [260, 7], [330, 10], [520, 8]].forEach(function (d) { s += '<ellipse cx="' + d[0] + '" cy="' + (160 - d[1] * 0.6) + '" rx="' + d[1] + '" ry="' + (d[1] * 0.6) + '" fill="#8a6a4a" opacity="0"' + A('exOut', 0.5, 0.9) + '/>'; });
      s += '<path d="M160 160 q 6 -14 14 -2 q 4 6 -2 8 Z" fill="#d79a2b" opacity="0"' + A('exOut', 0.5, 2.1) + '/>';
      [[300, 160], [306, 158], [440, 160], [560, 159]].forEach(function (d) { s += '<polygon points="' + (d[0] - 3) + ',' + d[1] + ' ' + d[0] + ',' + (d[1] - 7) + ' ' + (d[0] + 3) + ',' + d[1] + ' ' + d[0] + ',' + (d[1] + 4) + '" fill="#2a2d3a" stroke="#9aa0b8" stroke-width="1" opacity="0"' + A('exOut', 0.5, 2.1) + '/>'; });
      [[250, 157], [256, 159], [500, 157]].forEach(function (d) { s += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="2.5" fill="#f4f4f8" opacity="0"' + A('exOut', 0.5, 2.1) + '/>'; });
      /* the tool for each step passes over the paint */
      var TOOLS = ['<rect x="286" y="118" width="68" height="34" rx="14" fill="#5fb8ff" stroke="#bfe2ff" stroke-width="2"/>',
        '<rect x="294" y="128" width="52" height="24" rx="9" fill="#5fd3c0" stroke="#bff3ea" stroke-width="2"/>',
        '<rect x="312" y="110" width="16" height="22" fill="#3a3f5c"/><ellipse cx="320" cy="142" rx="44" ry="12" fill="#ffcf5a" stroke="#fff0b8" stroke-width="2"/>',
        '<ellipse cx="320" cy="146" rx="32" ry="10" fill="#e9ecf8" stroke="#ffffff" stroke-width="2"/>'];
      TOOLS.forEach(function (t, k) { s += '<g opacity="0"' + A('exPass', 1.1, ST[k][2], { e: 'linear', v: '--dx:230px' }) + '>' + t + '</g>'; });
      s += g(A('exFade', 0.3, 2.9), tx(470, 112, 'removes a tiny bit', { a: 'middle', s: 12, f: MUTE }) + tx(470, 126, 'of clear coat', { a: 'middle', s: 12, f: MUTE }));
      /* wax layer and water beads */
      s += '<rect x="30" y="162" width="580" height="6" fill="#fff2b0" opacity=".85"' + A('exScaleX', 1.0, 4.1, { e: 'linear', v: '--sx:0;--o:left center' }) + '/>';
      [90, 180, 270, 360, 450, 540].forEach(function (x, i) { s += '<circle cx="' + x + '" cy="154" r="7" fill="rgba(124,200,255,.85)" stroke="#d6eeff" stroke-width="1.5"' + A('exPop', 0.4, 4.9 + i * 0.08) + '/>'; });
      s += g(A('exFade', 0.5, 4.9), tx(320, 286, 'Polish corrects (it cuts). Wax protects (it adds a layer).', { a: 'middle', s: 15, f: YEL, w: 800 }));
      s += tx(320, 308, 'Beginners: a DA (dual-action) polisher is safer. A rotary cuts fast and can burn paint.', { a: 'middle', s: 13, f: MUTE }) +
        tx(320, 328, 'Wash: two buckets, car soap (not dish soap). Clay: use clay lube; dropped it? Toss it.', { a: 'middle', s: 13, f: MUTE });
      return s;
    } });

  /* 28. Price words (data2.js "Price words", "Money and the market") */
  X.push({ id: 'prices', title: 'Invoice, fair price, MSRP, and fees', units: ['usedcar'], dur: 4.6, w: 620, h: 330,
    match: /MSRP|invoice|fair (purchase )?price|sticker price|\btax|fees?\b|registration|on top of|aim to pay|prices line up|LOWEST/i,
    skip: /salvage|rebuilt|flood|supply|demand|more buyers|private seller|title isn/i,
    lesson: /Price words/i,
    cap: 'Invoice is about what the dealer paid the maker for the car. The fair purchase price is what people in your area are actually paying (from sites like Kelley Blue Book or Edmunds), so aim for it. MSRP (Manufacturer’s Suggested Retail Price) is the sticker price, usually the highest. Usually: invoice, then fair purchase price, then MSRP. Sales tax, title, and registration fees are added on top of the price.',
    art: function () {
      var s = '', BASE = 270;
      s += '<line x1="20" y1="' + BASE + '" x2="600" y2="' + BASE + '" stroke="#4a5080" stroke-width="3"/>';
      var B = [[90, 140, '#4ab0f5', 'Invoice', 'what the dealer paid', 'lowest', MUTE, 0.3], [250, 170, '#5fe0a0', 'Fair purchase price', 'what people near you pay', '★ Aim here', YEL, 1.1], [410, 210, '#f2668b', 'MSRP', 'the sticker price', 'usually highest', MUTE, 1.9]];
      B.forEach(function (b) {
        s += '<rect x="' + (b[0] - 50) + '" y="' + (BASE - b[1]) + '" width="100" height="' + b[1] + '" rx="4" fill="' + b[2] + '" opacity=".85"' + A('exScaleY', 0.7, b[7], { v: '--sy:0;--o:center bottom' }) + '/>';
        s += g(A('exPop', 0.4, b[7] + 0.5), tx(b[0], BASE - b[1] - 10, b[5], { a: 'middle', s: 14, f: b[6], w: 900 }) + tx(b[0], BASE + 22, b[3], { a: 'middle', s: 15, w: 800 }) + tx(b[0], BASE + 40, b[4], { a: 'middle', s: 12, f: MUTE }));
      });
      s += g(A('exFade', 0.4, 2.6), tx(310, 30, 'Usually: invoice < fair purchase price < MSRP', { a: 'middle', s: 16, w: 800 }));
      /* what you pay: the price plus tax and fees */
      s += g(A('exFade', 0.4, 2.9), '<line x1="300" y1="100" x2="500" y2="100" stroke="#5fe0a0" stroke-width="2" stroke-dasharray="5 4"/><rect x="510" y="100" width="80" height="170" rx="4" fill="#5fe0a0" opacity=".85"/>');
      [['sales tax', '#ffc23d', 84, 3.2], ['title', '#ff9a5b', 68, 3.5], ['registration', '#ff7a9a', 52, 3.8]].forEach(function (f) {
        s += g(A('exMove', 0.4, f[3], { v: '--dy:-30px' }), g(A('exFade', 0.3, f[3]), '<rect x="510" y="' + f[2] + '" width="80" height="16" fill="' + f[1] + '" stroke="#0e1124" stroke-width="1"/>' + tx(550, f[2] + 12, f[0], { a: 'middle', s: 10, f: '#1b1d2a', w: 900 })));
      });
      s += g(A('exPop', 0.4, 4.1), tx(550, BASE + 22, 'What you pay', { a: 'middle', s: 15, w: 800, f: YEL }) + tx(550, BASE + 40, 'price + tax + fees', { a: 'middle', s: 12, f: MUTE }));
      return s;
    } });

  /* ---------- third set (2026-12-13): safety, tires, tools, used cars, and detailing questions still without an animation ---------- */
  function hexP(cx, cy, r, a0) { var p = []; for (var k = 0; k < 6; k++) { var a = ((a0 || 0) + 60 * k) * Math.PI / 180; p.push([(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)]); } return pts(p); }
  function panel(x, y, w, h, col) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#1b1e3a" stroke="' + (col || '#353a62') + '" stroke-width="2"/>'; }
  function flame(cx, base, k, col) {
    function P(dx, dy) { return (cx + dx * k).toFixed(1) + ' ' + (base - dy * k).toFixed(1); }
    return '<path d="M' + P(0, 0) + ' C' + P(-18, 4) + ', ' + P(-16, 30) + ', ' + P(-2, 50) + ' C' + P(0, 34) + ', ' + P(10, 32) + ', ' + P(10, 24) + ' C' + P(20, 30) + ', ' + P(18, 6) + ', ' + P(0, 0) + ' Z" fill="' + (col || '#ff7a2e') + '"/>';
  }
  function fire(cx, base, k, t) {
    return g(A('exPop', 0.5, t, { v: '--o:center bottom' }), flame(cx - 10 * k, base, k * 0.8) + flame(cx + 12 * k, base, k * 0.75) + flame(cx, base, k) + flame(cx, base, k * 0.55, '#ffd23d'));
  }
  function check(x, y, ok) {
    return ok ? '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#5fe0a0"/><path d="M' + (x - 5) + ' ' + y + ' l3.5 4 l6.5 -8" fill="none" stroke="#06240f" stroke-width="3" stroke-linecap="round"/>'
      : '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#ff5a6e"/><path d="M' + (x - 4.5) + ' ' + (y - 4.5) + ' l9 9 M' + (x + 4.5) + ' ' + (y - 4.5) + ' l-9 9" stroke="#2a0610" stroke-width="3" stroke-linecap="round"/>';
  }
  function glove(x, y, col, k) {
    k = k || 1;
    var f = '';
    for (var i = 0; i < 4; i++) f += '<rect x="' + (i * 9) + '" y="' + (i === 0 || i === 3 ? 6 : 0) + '" width="8" height="24" rx="4" fill="' + col + '"/>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + f + '<rect x="0" y="16" width="35" height="30" rx="9" fill="' + col + '"/><ellipse cx="-3" cy="30" rx="5" ry="10" transform="rotate(-30 -3 30)" fill="' + col + '"/><rect x="2" y="44" width="31" height="12" rx="3" fill="' + col + '" stroke="#0e1124" stroke-opacity=".4"/></g>';
  }

  /* 29. Who makes which rules (data1.js "The safety groups") */
  X.push({ id: 'groups', title: 'Who makes which rules: OSHA, EPA, and the SDS', units: ['safety'], dur: 4.8, w: 640, h: 340,
    match: /\bOSHA\b|\bEPA\b|M?SDS\b|data sheet|first aid (steps|for)|dangers and first aid/i,
    skip: /Z87|glasses/i,
    lesson: /safety groups/i,
    cap: 'OSHA (Occupational Safety and Health Administration) makes the rules that keep workers safe on the job. The EPA (Environmental Protection Agency) protects the environment: how shops store and get rid of oil, coolant, batteries, and other waste. The SDS (Safety Data Sheet, once called the MSDS) comes with every chemical and tells you its dangers, how to handle it, and the first aid. ANSI Z87.1 is the safety-glasses standard: real safety glasses have Z87 on the frame.',
    art: function () {
      var s = tx(320, 30, 'Who makes which rules?', { a: 'middle', s: 18, w: 800 });
      var L = [['OSHA', '#4ab0f5', 'Workers’ safety', 'on the job', ['Worker safety', 'Safety at work']],
        ['EPA', '#5fe0a0', 'The environment', 'shop waste', ['Used oil', 'Old coolant', 'Batteries', 'Other waste']],
        ['SDS (MSDS)', '#f5c537', 'One chemical', 'its own sheet', ['Its dangers', 'How to handle it', 'First aid']],
        ['ANSI Z87.1', '#ff9a5b', 'Safety glasses', 'the standard', ['Z87 on the frame']]];
      L.forEach(function (l, i) {
        var x0 = 14 + 156 * i, t = 0.5 + i * 0.95;
        s += '<rect x="' + x0 + '" y="56" width="150" height="248" rx="10" fill="#1b1e3a" stroke="' + l[1] + '" stroke-width="2"/>';
        s += '<rect x="' + x0 + '" y="56" width="150" height="58" rx="10" fill="' + l[1] + '" fill-opacity=".2"/>';
        s += tx(x0 + 75, 78, l[0], { a: 'middle', s: 19, w: 900, f: l[1] }) + tx(x0 + 75, 95, l[2], { a: 'middle', s: 12, w: 800 }) + tx(x0 + 75, 109, l[3], { a: 'middle', s: 12, f: MUTE });
        l[4].forEach(function (c, k) {
          var y = 126 + 38 * k, cx = x0 + 75;
          s += '<g' + A('exMove', 0.6, t + k * 0.18, { v: '--dx:' + (320 - cx) + 'px;--dy:' + (24 - y) + 'px', e: 'cubic-bezier(.3,.7,.4,1)' }) + '>' + g(A('exFade', 0.2, t + k * 0.18),
            '<rect x="' + (x0 + 10) + '" y="' + y + '" width="130" height="30" rx="8" fill="' + l[1] + '" fill-opacity=".18" stroke="' + l[1] + '" stroke-width="2"/>' + tx(cx, y + 20, c, { a: 'middle', s: 14 })) + '</g>';
        });
      });
      /* OSHA: a worker in a hard hat */
      s += g(A('exPop', 0.45, 0.9), '<circle cx="89" cy="238" r="14" fill="#c68642"/><path d="M73 236 Q74 218 89 217 Q104 218 105 236 Z" fill="' + YEL + '"/><rect x="70" y="234" width="38" height="5" rx="2" fill="' + YEL + '"/><path d="M66 292 Q68 258 89 256 Q110 258 112 292 Z" fill="#3d6fb8"/>');
      /* SDS: the sheet */
      s += g(A('exPop', 0.45, 2.9), '<rect x="370" y="240" width="44" height="54" rx="3" fill="#f4f4f8"/>' + tx(392, 254, 'SDS', { a: 'middle', s: 11, f: '#1b1d2a', w: 900 }) + '<path d="M377 262 H407 M377 270 H407 M377 278 H400 M377 286 H404" stroke="#8d94a8" stroke-width="2"/>');
      /* ANSI: safety glasses with Z87 on the frame */
      s += g(A('exPop', 0.45, 3.6), '<path d="M498 186 H602" stroke="#2b2d3a" stroke-width="4"/><rect x="500" y="178" width="44" height="30" rx="10" fill="rgba(180,220,255,.35)" stroke="#e9ecf8" stroke-width="3"/><rect x="556" y="178" width="44" height="30" rx="10" fill="rgba(180,220,255,.35)" stroke="#e9ecf8" stroke-width="3"/><path d="M544 186 Q550 180 556 186" fill="none" stroke="#e9ecf8" stroke-width="3"/>' +
        '<rect x="530" y="214" width="40" height="18" rx="4" fill="#ff9a5b"/>' + tx(550, 228, 'Z87', { a: 'middle', s: 13, f: '#1b1d2a', w: 900, m: 1 }) + '<line x1="550" y1="214" x2="550" y2="200" stroke="#ff9a5b" stroke-width="2"/>');
      s += g(A('exFade', 0.5, 4.3), tx(320, 328, 'SDS = Safety Data Sheet (the older name is MSDS). Every chemical comes with one.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 30. PPE (data1.js "Protect yourself (PPE)") */
  X.push({ id: 'ppe', title: 'PPE: what to wear in the shop', units: ['safety'], dur: 5.0, w: 640, h: 360,
    match: /\bPPE\b|safety glasses|Z87|gloves?\b|nitrile|latex|jewel|rings and watches|face shield|grinder|bump cap|steel-?toe|hearing|decibel|\bdB\b/i,
    skip: /class [ABCD]|catches fire|\bfire\b/i,
    lesson: /\bPPE\b/i,
    cap: 'PPE means personal protective equipment. Safety glasses are the most important PPE: wear them the whole time, and look for Z87 on the frame. To grind, put a face shield over your safety glasses. Nitrile gloves hold up to gas, oil, and solvents; latex swells and weakens. Wear steel-toed shoes, and a bump cap under a car. Wear hearing protection when you have to raise your voice. For your class: about 90 decibels. In real shops: NIOSH recommends it starting at 85 decibels. Take off rings and watches: they can catch on moving parts and carry electricity. No headphones.',
    art: function () {
      var s = '', SK = '#8d5524', SH = '#3d6fb8', cx = 140;
      /* the figure (front view) */
      s += '<rect x="114" y="236" width="24" height="76" fill="#2e3550"/><rect x="142" y="236" width="24" height="76" fill="#2e3550"/>';
      s += '<ellipse cx="124" cy="316" rx="22" ry="10" fill="#3a2a1e"/><ellipse cx="156" cy="316" rx="22" ry="10" fill="#3a2a1e"/>';
      s += g(A('exPop', 0.45, 3.6), '<ellipse cx="122" cy="318" rx="13" ry="6.5" fill="' + STEEL + '" stroke="#e9ecf8" stroke-width="1.5"/><ellipse cx="158" cy="318" rx="13" ry="6.5" fill="' + STEEL + '" stroke="#e9ecf8" stroke-width="1.5"/>');
      s += '<line x1="106" y1="140" x2="84" y2="230" stroke="' + SH + '" stroke-width="18" stroke-linecap="round"/><line x1="174" y1="140" x2="196" y2="230" stroke="' + SH + '" stroke-width="18" stroke-linecap="round"/>';
      s += '<path d="M102 134 Q140 120 178 134 L174 242 H106 Z" fill="' + SH + '"/><rect x="132" y="112" width="16" height="16" fill="' + SK + '"/>';
      s += '<circle cx="82" cy="242" r="11" fill="' + SK + '"/><circle cx="198" cy="242" r="11" fill="' + SK + '"/>';
      /* rings and watches come off first */
      s += '<rect x="76" y="222" width="14" height="8" rx="2" fill="#e0b84a" opacity="0"' + A('exOut', 0.6, 0.3) + '/><circle cx="203" cy="250" r="3.5" fill="none" stroke="#e0b84a" stroke-width="2.5" opacity="0"' + A('exOut', 0.6, 0.3) + '/>';
      /* nitrile gloves */
      s += g(A('exPop', 0.45, 3.0), '<circle cx="82" cy="242" r="12.5" fill="#5b7cfa"/><rect x="74" y="222" width="16" height="10" rx="3" fill="#5b7cfa"/><circle cx="198" cy="242" r="12.5" fill="#5b7cfa"/><rect x="190" y="222" width="16" height="10" rx="3" fill="#5b7cfa"/>');
      s += '<circle cx="' + cx + '" cy="92" r="26" fill="' + SK + '"/><path d="M114 88 Q116 62 140 62 Q164 62 166 88 Q158 74 140 74 Q122 74 114 88 Z" fill="#1b1410"/>';
      s += '<circle cx="131" cy="92" r="2.5" fill="#1b1410"/><circle cx="149" cy="92" r="2.5" fill="#1b1410"/><path d="M132 106 Q140 111 148 106" fill="none" stroke="#1b1410" stroke-width="2" stroke-linecap="round"/>';
      /* safety glasses + the Z87 close-up */
      s += g(A('exPop', 0.45, 0.6), '<rect x="121" y="84" width="17" height="14" rx="4" fill="rgba(180,220,255,.4)" stroke="#e9ecf8" stroke-width="2.5"/><rect x="142" y="84" width="17" height="14" rx="4" fill="rgba(180,220,255,.4)" stroke="#e9ecf8" stroke-width="2.5"/><path d="M138 88 H142 M121 88 H114 M159 88 H166" stroke="#e9ecf8" stroke-width="2.5"/>');
      s += g(A('exPop', 0.45, 1.0), '<line x1="72" y1="78" x2="121" y2="88" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="44" cy="70" r="30" fill="#0e1124" stroke="' + YEL + '" stroke-width="3"/><path d="M18 66 H70" stroke="#e9ecf8" stroke-width="14"/>' + tx(44, 70, 'Z87+', { a: 'middle', s: 11, f: '#1b1d2a', w: 900, m: 1 }) + tx(44, 88, 'on the frame', { a: 'middle', s: 9, f: MUTE }));
      /* hearing protection and the bump cap */
      s += g(A('exPop', 0.45, 2.5), '<path d="M112 92 Q114 52 140 50 Q166 52 168 92" fill="none" stroke="#e8354b" stroke-width="4"/><rect x="104" y="82" width="12" height="22" rx="5" fill="#e8354b"/><rect x="164" y="82" width="12" height="22" rx="5" fill="#e8354b"/>');
      s += g(A('exMove', 0.5, 2.0, { v: '--dy:-30px' }), g(A('exFade', 0.3, 2.0), '<path d="M114 80 Q115 56 140 55 Q165 56 166 80 Z" fill="' + YEL + '" stroke="#fff0b0" stroke-width="1.5"/><path d="M110 80 H176 Q178 84 172 84 H110 Z" fill="#e0a21a"/>'));
      /* the list */
      var R = [['Safety glasses (Z87 frame): the #1 PPE', 0.6], ['To grind: a face shield OVER the glasses', 1.4], ['Nitrile gloves for gas, oil, and solvents', 3.0], ['Steel-toed shoes', 3.6], ['A bump cap when you work under a car', 2.0], ['Hearing protection: class, about 90 dB', 2.5], ['No rings, watches, or headphones', 0.3]];
      R.forEach(function (r, k) { s += lab(312, 44 + 31 * k, k + 1, r[0], r[1], { s: 14 }); });
      /* to grind: a face shield over safety glasses */
      s += g(A('exFade', 0.5, 1.4), panel(300, 262, 162, 92) + '<circle cx="334" cy="310" r="20" fill="#f1c27d"/><path d="M314 304 Q318 286 334 286 Q348 286 352 300 Q340 296 330 298 Q320 300 314 304 Z" fill="#6b3e1e"/>' +
        '<path d="M340 304 H354" stroke="#e9ecf8" stroke-width="3"/><circle cx="345" cy="308" r="2" fill="#1b1410"/>' +
        '<path d="M330 284 H350 Q366 300 362 336 L352 340" fill="rgba(200,230,255,.28)" stroke="#cfe6ff" stroke-width="2"/>' +
        tx(372, 296, 'To grind:', { s: 13, w: 800 }) + tx(372, 314, 'face shield', { s: 13 }) + tx(372, 330, 'OVER glasses', { s: 13, f: YEL, w: 800 }));
      /* gloves: nitrile holds up, latex swells */
      s += g(A('exFade', 0.5, 3.0), panel(470, 262, 162, 92) + glove(484, 280, '#5b7cfa', 0.9) + glove(556, 276, '#f1e3b8', 1.05) + check(522, 286, true) + check(602, 286, false) +
        tx(500, 348, 'Nitrile', { a: 'middle', s: 12, w: 800 }) + tx(582, 348, 'Latex swells', { a: 'middle', s: 12, w: 800, f: '#ff8fab' }));
      return s;
    } });

  /* 31. Fire classes (data1.js "Fire") */
  X.push({ id: 'fireclass', title: 'Fire classes A, B, C, and D', units: ['safety'], dur: 5.4, w: 640, h: 362,
    match: /[Cc]lass [ABCD]\b|[Oo]ily rags|any fire extinguisher on any fire|fight (it|a fire) yourself|grab the extinguisher|OK to fight/,
    skip: null,
    lesson: null,
    cap: 'Class A: ordinary things that leave Ash, like wood, paper, and cloth. Class B: flammable liquids like gas, oil, and paint (think Barrel). Class C: electrical fires (think Current). Class D: burning metals like magnesium. An ABC extinguisher works on A, B, and C fires, and it is the most common one in a shop. Before you fight a fire, yell to warn others and pull the alarm, and only fight a small fire with a clear exit behind you. Oily rags go in a closed metal can, because a pile of them can catch fire by itself.',
    art: function () {
      var s = '', C = [['A', '#2fae5a', 'Ordinary stuff', 'wood, paper, cloth', 'A = Ash'], ['B', '#d8344a', 'Flammable liquids', 'gas, oil, paint', 'B = Barrel'],
        ['C', '#3d7be0', 'Electrical', 'frayed cords, wiring', 'C = Current'], ['D', '#f5c537', 'Burning metals', 'like magnesium', 'D = Dynamite metal']];
      C.forEach(function (c, i) {
        var x0 = 14 + 156 * i, cx = x0 + 75, t = 0.3 + i * 0.9, sym = '';
        s += panel(x0, 14, 150, 222);
        /* the burning item */
        if (i === 0) s += '<g transform="rotate(-14 ' + cx + ' 150)"><rect x="' + (cx - 40) + '" y="144" width="80" height="14" rx="6" fill="#8a5a2b"/></g><g transform="rotate(14 ' + cx + ' 150)"><rect x="' + (cx - 40) + '" y="144" width="80" height="14" rx="6" fill="#a06a35"/></g><rect x="' + (cx + 18) + '" y="128" width="22" height="26" fill="#f4f4f8" transform="rotate(12 ' + (cx + 29) + ' 141)"/>';
        if (i === 1) s += '<rect x="' + (cx - 44) + '" y="120" width="30" height="36" rx="4" fill="#d8344a"/><path d="M' + (cx - 16) + ' 124 l12 -10 l4 4 l-12 10 Z" fill="#a4aaca"/><ellipse cx="' + (cx + 10) + '" cy="158" rx="42" ry="6" fill="#6b5a2a"/>';
        if (i === 2) s += '<rect x="' + (cx - 46) + '" y="126" width="22" height="28" rx="4" fill="#e9ecf8"/><rect x="' + (cx - 42) + '" y="116" width="4" height="12" fill="' + STEEL + '"/><rect x="' + (cx - 32) + '" y="116" width="4" height="12" fill="' + STEEL + '"/><path d="M' + (cx - 24) + ' 146 C ' + cx + ' 150, ' + (cx + 10) + ' 160, ' + (cx + 44) + ' 156" fill="none" stroke="#2b2d3a" stroke-width="6"/><path d="M' + (cx - 2) + ' 152 l4 -6 l3 7 l4 -6" fill="none" stroke="#e8a060" stroke-width="2"/>';
        if (i === 3) s += '<path d="M' + (cx - 40) + ' 158 L' + (cx - 28) + ' 146 L' + (cx - 14) + ' 152 L' + cx + ' 140 L' + (cx + 16) + ' 150 L' + (cx + 30) + ' 144 L' + (cx + 42) + ' 158 Z" fill="#b8bfd0" stroke="#e9ecf8" stroke-width="1.5"/>';
        s += fire(i === 1 ? cx + 10 : cx, 156, i === 3 ? 0.9 : 1.05, t);
        if (i === 3) s += g(A('exFade', 0.4, t + 0.2), flame(cx, 156, 0.6, '#ffffff'));
        /* its symbol pops in: green triangle, red square, blue circle, yellow star */
        if (i === 0) sym = '<polygon points="' + cx + ',26 ' + (cx - 30) + ',80 ' + (cx + 30) + ',80" fill="' + c[1] + '"/>';
        if (i === 1) sym = '<rect x="' + (cx - 26) + '" y="28" width="52" height="52" rx="3" fill="' + c[1] + '"/>';
        if (i === 2) sym = '<circle cx="' + cx + '" cy="54" r="27" fill="' + c[1] + '"/>';
        if (i === 3) { var sp = []; for (var k = 0; k < 10; k++) { var a = (90 + 36 * k) * Math.PI / 180, r = k % 2 ? 13 : 31; sp.push([(cx + r * Math.cos(a)).toFixed(1), (56 - r * Math.sin(a)).toFixed(1)]); } sym = '<polygon points="' + pts(sp) + '" fill="' + c[1] + '"/>'; }
        s += g(A('exGrow', 0.5, t + 0.5, { v: '--k:.2' }), g(A('exFade', 0.3, t + 0.5), sym + tx(cx, i === 0 ? 74 : 64, c[0], { a: 'middle', s: i === 0 ? 24 : 28, w: 900, f: i === 3 ? '#1b1d2a' : '#ffffff' })));
        s += g(A('exPop', 0.45, t + 0.6), tx(cx, 188, c[2], { a: 'middle', s: 15, w: 900, f: c[1] === '#3d7be0' ? '#7cb0ff' : c[1] === '#d8344a' ? '#ff8a99' : c[1] }) + tx(cx, 206, c[3], { a: 'middle', s: 13 }) + tx(cx, 226, c[4], { a: 'middle', s: 13, f: MUTE, w: 800 }));
      });
      /* the ABC extinguisher covers A, B, and C */
      s += g(A('exIn', 0.5, 3.9), '<rect x="34" y="252" width="16" height="12" fill="#3a3f5c"/><rect x="24" y="262" width="36" height="88" rx="14" fill="#e8354b" stroke="#ff8a99" stroke-width="2"/><rect x="27" y="290" width="30" height="24" rx="3" fill="#f4f4f8"/>' + tx(42, 307, 'ABC', { a: 'middle', s: 11, f: '#1b1d2a', w: 900 }));
      s += drawPath('M20 244 V250 H470 V244', YEL, 3, 0.6, 4.0);
      s += g(A('exPop', 0.45, 4.3), tx(76, 272, 'ABC extinguisher: A, B, and C fires', { s: 15, f: YEL, w: 800 }) + tx(76, 290, 'the most common kind in a shop', { s: 13 }) + tx(76, 308, 'Burning metal (D): a special Class D extinguisher', { s: 13, f: MUTE }));
      s += g(A('exFade', 0.5, 4.8), tx(76, 334, 'First yell and pull the alarm. Fight only a small fire,', { s: 13, f: '#ff8fab', w: 800 }) + tx(76, 352, 'about trash-can size, with a clear exit behind you.', { s: 13, f: '#ff8fab', w: 800 }));
      /* oily rags: a closed metal can */
      s += panel(474, 248, 152, 108);
      s += '<rect x="490" y="282" width="40" height="52" rx="4" fill="' + STEEL + '" stroke="#e9ecf8" stroke-width="1.5"/><path d="M496 296 H524 M496 308 H524 M496 320 H524" stroke="#5a6080" stroke-width="2"/>';
      s += g(A('exMove', 0.5, 4.6, { v: '--dy:-16px' }), '<rect x="486" y="274" width="48" height="9" rx="3" fill="#b8bfd0"/><rect x="502" y="268" width="16" height="7" rx="2" fill="#b8bfd0"/>');
      s += tx(540, 272, 'Oily rags:', { s: 13, w: 800 }) + tx(540, 288, 'closed', { s: 13 }) + tx(540, 304, 'metal can', { s: 13 }) + tx(540, 322, 'A pile can', { s: 12, f: MUTE }) + tx(540, 336, 'catch fire', { s: 12, f: MUTE }) + tx(540, 350, 'by itself', { s: 12, f: MUTE });
      return s;
    } });

  /* 32. Gases and splashes (data1.js "Toxic gases and chemicals") */
  X.push({ id: 'toxic', title: 'CO, battery gas, eye wash, and shop air', units: ['safety'], dur: 5.0, w: 640, h: 360,
    match: /carbon monoxide|exhaust hose|hydrogen|eye ?wash|in (your|his) eyes?|compressed air|30 psi|sulfuric/i,
    skip: null,
    lesson: /Toxic gases/i,
    cap: 'Carbon monoxide (CO) comes from engine exhaust. You can’t see it or smell it, and it can kill, so always hook an exhaust hose to the tailpipe when a car runs inside. Batteries give off hydrogen gas, which can explode from a spark, and battery acid is sulfuric acid. If a chemical gets in your eyes, use the eye wash station and keep flushing for at least 15 minutes, eyelids open, while someone else tells the teacher. Compressed air for cleaning must be turned down below 30 psi, with safety glasses on, and never pointed at anyone or at your skin.',
    art: function () {
      var s = '';
      s += panel(10, 10, 310, 166, '#ff8fab') + panel(320, 10, 310, 166, YEL) + panel(10, 184, 310, 166, '#7cc8ff') + panel(320, 184, 310, 166, '#5fe0a0');
      /* 1. CO: the exhaust hose takes it outside */
      s += tx(24, 34, 'Carbon monoxide (CO)', { s: 16, w: 800, f: '#ff8fab' });
      s += '<path d="M24 120 V92 Q26 74 48 72 L96 70 L112 86 V120 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/><circle cx="62" cy="122" r="14" fill="#23253a" stroke="#4a5080" stroke-width="3"/>';
      s += '<rect x="104" y="110" width="20" height="8" rx="2" fill="' + STEEL + '"/>';
      s += '<rect x="290" y="40" width="22" height="96" fill="#3a3f5c"/>' + tx(300, 152, 'wall', { a: 'middle', s: 11, f: MUTE });
      var hose = 'M124 114 C 170 114, 170 60, 214 58 H300';
      s += '<path d="' + hose + '" fill="none" stroke="#6b72a8" stroke-width="13" stroke-linecap="round"/><path d="' + hose + '" fill="none" stroke="#2b2d3a" stroke-width="8"/>';
      s += '<path d="' + hose + '" fill="none" stroke="#b8bfd0" stroke-width="3" stroke-dasharray="4 10"' + A('exFlow', 0.5, 0.4, { n: 7, e: 'linear', v: '--fl:14' }) + '/>';
      s += g(A('exPop', 0.4, 0.5), tx(214, 48, 'to outside →', { a: 'middle', s: 12, f: MUTE }));
      s += g(A('exFade', 0.4, 1.0), tx(24, 150, 'Can’t see it or smell it. It can kill.', { s: 13 }) + tx(24, 168, 'Hook an exhaust hose to the tailpipe.', { s: 13, f: YEL, w: 800 }));
      /* 2. hydrogen: no sparks */
      s += tx(334, 34, 'Battery: hydrogen gas', { s: 16, w: 800, f: YEL });
      s += '<rect x="344" y="74" width="110" height="60" rx="6" fill="#2f3350" stroke="#6b72a8" stroke-width="2"/><rect x="358" y="64" width="16" height="10" fill="' + LITE + '"/><rect x="424" y="64" width="16" height="10" fill="' + LITE + '"/>' + tx(399, 112, 'battery', { a: 'middle', s: 12, f: MUTE });
      [[372, 0.3], [392, 0.7], [412, 0.5], [432, 0.9]].forEach(function (b) { s += '<circle cx="' + b[0] + '" cy="52" r="4" fill="none" stroke="#cfe6ff" stroke-width="2"' + A('exMove', 1.0, b[1], { n: 3, e: 'ease-out', v: '--dy:14px' }) + '/>'; });
      s += tx(470, 56, 'H₂', { s: 16, f: '#cfe6ff', w: 900 });
      s += g(A('exPop', 0.45, 1.6), '<polygon points="540,60 546,76 562,70 550,84 566,90 548,94 554,110 540,98 530,112 528,94 512,98 524,86 510,74 528,76 526,60" fill="#ffe14d"/><circle cx="538" cy="86" r="34" fill="none" stroke="#ff5a6e" stroke-width="5"/><line x1="514" y1="62" x2="562" y2="110" stroke="#ff5a6e" stroke-width="5"/>');
      s += g(A('exFade', 0.4, 1.9), tx(334, 152, 'A spark can make it explode. No sparks.', { s: 13 }) + tx(334, 170, 'Battery acid is sulfuric acid.', { s: 13, f: MUTE }));
      /* 3. eye wash: at least 15 minutes */
      s += tx(24, 208, 'Chemical in your eyes', { s: 16, w: 800, f: '#7cc8ff' });
      s += '<ellipse cx="90" cy="290" rx="58" ry="12" fill="#3d7be0" opacity=".5"/><path d="M32 288 Q90 318 148 288" fill="#2b2e40" stroke="#6b72a8" stroke-width="2"/><rect x="84" y="298" width="12" height="12" fill="#6b72a8"/>';
      s += '<rect x="64" y="270" width="8" height="16" rx="2" fill="#5fe0a0"/><rect x="108" y="270" width="8" height="16" rx="2" fill="#5fe0a0"/>';
      s += drawPath('M68 270 Q70 238 80 236', '#7cc8ff', 4, 0.5, 2.3) + drawPath('M112 270 Q110 238 100 236', '#7cc8ff', 4, 0.5, 2.3);
      s += '<circle cx="230" cy="262" r="30" fill="#0e1124" stroke="#e9ecf8" stroke-width="3"/><rect x="224" y="226" width="12" height="7" rx="2" fill="#e9ecf8"/>';
      s += '<path d="M230 262 L230 238 A24 24 0 1 1 229.9 238 Z" fill="#7cc8ff" opacity=".35"' + A('exFade', 1.2, 2.5) + '/>';
      s += '<g' + A('exSpin', 1.6, 2.5, { e: 'linear', v: '--tb:view-box;--o:230px 262px' }) + '><line x1="230" y1="262" x2="230" y2="240" stroke="' + YEL + '" stroke-width="3" stroke-linecap="round"/></g>';
      s += g(A('exPop', 0.4, 3.0), tx(270, 266, '15', { s: 22, w: 900, f: YEL }) + tx(270, 282, 'minutes', { s: 11, f: MUTE }));
      s += g(A('exFade', 0.4, 3.1), tx(24, 326, 'Eye wash: flush at least 15 minutes,', { s: 13, f: YEL, w: 800 }) + tx(24, 344, 'eyelids open. Someone tells the teacher.', { s: 13 }));
      /* 4. compressed air: below 30 psi */
      s += tx(334, 208, 'Compressed air', { s: 16, w: 800, f: '#5fe0a0' });
      var GX = 396, GY = 282, GR = 46;
      function gp(v, r) { var th = (-120 + 2 * v) * Math.PI / 180; return (GX + r * Math.sin(th)).toFixed(1) + ' ' + (GY - r * Math.cos(th)).toFixed(1); }
      s += '<circle cx="' + GX + '" cy="' + GY + '" r="' + (GR + 6) + '" fill="#0e1124" stroke="#e9ecf8" stroke-width="2"/>';
      s += '<path d="M' + gp(0, GR) + ' A' + GR + ' ' + GR + ' 0 0 1 ' + gp(30, GR) + '" fill="none" stroke="#5fe0a0" stroke-width="7"/><path d="M' + gp(30, GR) + ' A' + GR + ' ' + GR + ' 0 0 1 ' + gp(120, GR) + '" fill="none" stroke="#ff5a6e" stroke-width="7"/>';
      [0, 30, 60, 90, 120].forEach(function (v) { var p = gp(v, GR - 16).split(' '); s += tx(+p[0], +p[1] + 4, String(v), { a: 'middle', s: 10, f: v === 30 ? YEL : MUTE, w: v === 30 ? 900 : 700 }); });
      s += tx(GX, GY + 30, 'psi', { a: 'middle', s: 10, f: MUTE });
      s += '<g transform="rotate(-70 ' + GX + ' ' + GY + ')">' + g(A('exRot', 1.2, 3.4, { v: '--r:150deg;--tb:view-box;--o:' + GX + 'px ' + GY + 'px', e: 'ease-in-out' }), '<line x1="' + GX + '" y1="' + GY + '" x2="' + GX + '" y2="' + (GY - GR + 6) + '" stroke="' + YEL + '" stroke-width="3" stroke-linecap="round"/>') + '</g><circle cx="' + GX + '" cy="' + GY + '" r="5" fill="' + YEL + '"/>';
      s += g(A('exFade', 0.4, 4.4), tx(462, 246, 'Below 30 psi,', { s: 14, f: YEL, w: 800 }) + tx(462, 266, 'safety glasses on,', { s: 13 }) + tx(462, 284, 'never at anyone', { s: 13 }) + tx(462, 302, 'or at your skin.', { s: 13 }));
      return s;
    } });

  /* 33. UTQG (data2.js "UTQG ratings") */
  X.push({ id: 'utqg', title: 'UTQG: treadwear, traction, and temperature', units: ['tires'], dur: 5.0, w: 640, h: 350,
    match: /UTQG|treadwear|traction (grade|rating|test)/i,
    skip: null,
    lesson: /UTQG/i,
    cap: 'UTQG (Uniform Tire Quality Grading) is for comparing tires. Treadwear is a number like 400: higher lasts longer, but it is not miles or months. A low number like 60 wears out fast compared with other tires; on the government test, a 200 lasts about twice as long as a 100. Traction (AA, A, B, C) is stopping straight ahead on wet pavement: AA is best, and A is very good. It does not measure cornering or snow. Temperature (A, B, C) is how well the tire handles heat, and A is best.',
    art: function () {
      var s = '<rect x="14" y="14" width="612" height="54" rx="12" fill="#2b2e40" stroke="#4a5080" stroke-width="2"/>';
      var T = [[22, 190, 'TREADWEAR 400', '#5fe0a0', 0.3], [226, 190, 'TRACTION A', '#4ab0f5', 1.8], [430, 190, 'TEMPERATURE A', '#ff9a5b', 3.4]];
      T.forEach(function (b, i) {
        s += g(A('exPop', 0.4, b[4]), '<rect x="' + b[0] + '" y="22" width="' + b[1] + '" height="38" rx="8" fill="' + b[3] + '" fill-opacity=".2" stroke="' + b[3] + '" stroke-width="3"/>');
        s += tx(b[0] + b[1] / 2, 48, b[2], { a: 'middle', s: 18, w: 900, m: 1 });
        s += panel(14 + 212 * i, 82, 200, 222, b[3]);
      });
      /* treadwear: compared with 100 */
      s += tx(114, 106, 'Treadwear', { a: 'middle', s: 17, w: 900, f: '#5fe0a0' });
      [[60, '#ff8fab', 'wears fast'], [100, '#a4aaca', 'baseline'], [200, '#5fe0a0', '≈ 2× a 100'], [400, '#5fe0a0', '']].forEach(function (b, k) {
        var y = 122 + 30 * k, w = b[0] * 0.36;
        s += tx(56, y + 15, String(b[0]), { a: 'end', s: 14, w: 900, f: b[1], m: 1 });
        s += '<rect x="62" y="' + y + '" width="' + w + '" height="18" rx="4" fill="' + b[1] + '"' + A('exScaleX', 0.7, 0.5 + k * 0.25, { v: '--sx:0;--o:left center' }) + '/>';
        if (b[2]) s += g(A('exFade', 0.3, 0.9 + k * 0.25), tx(68 + w, y + 14, b[2], { s: 11, f: MUTE }));
      });
      s += g(A('exFade', 0.4, 1.4), tx(114, 260, 'Higher lasts longer.', { a: 'middle', s: 13, w: 800 }) + tx(114, 278, 'For comparing only:', { a: 'middle', s: 13 }) + tx(114, 296, 'NOT miles or months.', { a: 'middle', s: 13, f: YEL, w: 800 }));
      /* traction: stopping straight on wet pavement */
      s += tx(326, 106, 'Traction', { a: 'middle', s: 17, w: 900, f: '#4ab0f5' });
      [['AA', 70], ['A', 92], ['B', 114], ['C', 136]].forEach(function (b, k) {
        var y = 122 + 30 * k;
        s += tx(256, y + 15, b[0], { a: 'end', s: 14, w: 900, m: 1, f: k < 2 ? '#7cc8ff' : MUTE });
        s += '<rect x="262" y="' + y + '" width="140" height="20" rx="4" fill="#163050"/><path d="M266 ' + (y + 14) + ' q6 -4 12 0 t12 0 M300 ' + (y + 8) + ' q6 -4 12 0 t12 0" fill="none" stroke="#4ab0f5" stroke-width="1.5" opacity=".7"/>';
        s += '<g' + A('exMove', 0.9, 2.0 + k * 0.12, { v: '--dx:' + (-b[1]) + 'px', e: 'cubic-bezier(.2,.7,.3,1)' }) + '><rect x="' + (256 + b[1]) + '" y="' + (y + 4) + '" width="18" height="12" rx="3" fill="#a685f2"/></g>';
        s += '<line x1="' + (276 + b[1]) + '" y1="' + (y - 2) + '" x2="' + (276 + b[1]) + '" y2="' + (y + 22) + '" stroke="' + YEL + '" stroke-width="2"' + A('exFade', 0.3, 2.9) + '/>';
      });
      s += g(A('exFade', 0.4, 3.0), tx(326, 250, 'AA is best. A = very good.', { a: 'middle', s: 13, w: 800 }) + tx(326, 268, 'Stopping straight ahead', { a: 'middle', s: 13 }) + tx(326, 284, 'on WET pavement.', { a: 'middle', s: 13, f: '#7cc8ff', w: 800 }) + tx(326, 300, 'Not cornering, not snow.', { a: 'middle', s: 12, f: MUTE }));
      /* temperature: handles heat */
      s += tx(538, 106, 'Temperature', { a: 'middle', s: 17, w: 900, f: '#ff9a5b' });
      [['A', 150, '#ff9a5b'], ['B', 110, '#c98a5e'], ['C', 70, '#8d7a70']].forEach(function (b, k) {
        var y = 126 + 34 * k;
        s += tx(462, y + 16, b[0], { a: 'end', s: 15, w: 900, m: 1, f: b[2] });
        s += '<rect x="468" y="' + y + '" width="' + b[1] + '" height="20" rx="4" fill="' + b[2] + '"' + A('exScaleX', 0.7, 3.6 + k * 0.2, { v: '--sx:0;--o:left center' }) + '/>';
      });
      [0, 1, 2].forEach(function (k) { s += '<path d="M' + (566 + 22 * k) + ' 240 q-6 -8 0 -16 t0 -16" fill="none" stroke="#ff9a5b" stroke-width="2.5"' + A('exBob', 0.8, 3.8, { n: 2, v: '--dy:-5px' }) + '/>'; });
      s += g(A('exFade', 0.4, 4.2), tx(538, 266, 'How well it handles heat.', { a: 'middle', s: 13 }) + tx(538, 286, 'A is best.', { a: 'middle', s: 13, w: 800, f: '#ff9a5b' }));
      s += g(A('exFade', 0.5, 4.5), tx(320, 332, 'UTQG = Uniform Tire Quality Grading, for comparing tires.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 34. Tire pressure (data2.js "Tire pressure", "Why tires and tread") */
  X.push({ id: 'pressure', title: 'Tire pressure: door sticker, cold, not MAX PRESS', units: ['tires'], dur: 5.2, w: 640, h: 350,
    match: /tire pressure|MAX PRESS|\b51 ?psi|reads 51|tires? (are )?cold|last (the )?longest|last as long|last longer|door-sticker pressure|recommended pressure/i,
    skip: /TPMS|light comes on|September/i,
    lesson: /Tire pressure/i,
    cap: 'Fill tires to the pressure on the door jamb sticker (or in the owner’s manual). The MAX PRESS number on the sidewall is the most air the tire can hold (where it carries its biggest load), not what you fill to. Check pressure when the tires are cold, before you drive: driving warms the air, and the reading goes up. Too little air and the edges carry the car; too much and only the middle does. At the right pressure the whole tread meets the road, which is the single most important thing for making tires last.',
    art: function () {
      var s = '', DK = '#1b1d2a';
      /* door sticker vs. the sidewall */
      s += g(A('exPop', 0.45, 0.3), '<rect x="20" y="18" width="270" height="94" rx="8" fill="#f4f4f8"/>' + tx(32, 38, 'DOOR STICKER', { s: 11, f: '#555b75', w: 900 }) + tx(32, 64, 'COLD PRESSURE', { s: 13, f: DK, w: 800 }) + tx(32, 96, '35 PSI', { s: 30, f: DK, w: 900, m: 1 }) + check(204, 60, true) + tx(220, 65, 'Fill to', { s: 13, f: '#0a6a32', w: 900 }) + tx(220, 82, 'THIS', { s: 13, f: '#0a6a32', w: 900 }));
      s += g(A('exPop', 0.45, 1.2), '<rect x="20" y="124" width="270" height="56" rx="12" fill="#2b2e40" stroke="#4a5080" stroke-width="2"/>' + tx(155, 159, 'MAX PRESS 51 PSI', { a: 'middle', s: 20, w: 900, m: 1, f: '#d6dae8' }));
      s += g(A('exFade', 0.4, 1.6), tx(20, 202, 'Sidewall: the MOST air it can hold', { s: 13, w: 800 }) + tx(20, 220, '(its biggest load). NOT what you fill to.', { s: 13, f: '#ff8fab', w: 800 }));
      /* check it cold */
      function therm(x, hot, t) {
        var h = hot ? 70 : 24;
        return '<rect x="' + x + '" y="64" width="14" height="86" rx="7" fill="#0e1124" stroke="' + LITE + '" stroke-width="2"/><circle cx="' + (x + 7) + '" cy="154" r="11" fill="' + (hot ? '#ff6a3d' : '#4ab0f5') + '"/>' +
          '<rect x="' + (x + 3) + '" y="' + (150 - h) + '" width="8" height="' + h + '" rx="4" fill="' + (hot ? '#ff6a3d' : '#4ab0f5') + '"' + (hot ? A('exScaleY', 1.0, t, { v: '--sy:.34;--o:center bottom' }) : '') + '/>';
      }
      s += panel(316, 16, 150, 210, '#4ab0f5') + panel(476, 16, 150, 210, '#ff9a5b');
      s += tx(391, 40, 'COLD', { a: 'middle', s: 16, w: 900, f: '#7cc8ff' }) + tx(551, 40, 'After driving', { a: 'middle', s: 15, w: 900, f: '#ffa25e' });
      s += therm(336, false) + therm(496, true, 2.2);
      s += g(A('exPop', 0.4, 1.9), tx(410, 108, '35', { a: 'middle', s: 26, w: 900, m: 1 }) + tx(410, 126, 'PSI', { a: 'middle', s: 11, f: MUTE }) + check(410, 150, true));
      s += g(A('exPop', 0.4, 3.0), tx(570, 108, '38', { a: 'middle', s: 26, w: 900, m: 1, f: '#ffa25e' }) + tx(570, 126, 'PSI', { a: 'middle', s: 11, f: MUTE }) + check(570, 150, false));
      s += g(A('exFade', 0.4, 2.0), tx(391, 192, 'Check before', { a: 'middle', s: 13, w: 800 }) + tx(391, 210, 'you drive', { a: 'middle', s: 13, w: 800 }));
      s += g(A('exFade', 0.4, 3.1), tx(551, 192, 'Warm air reads', { a: 'middle', s: 13 }) + tx(551, 210, 'high (example)', { a: 'middle', s: 13, f: MUTE }));
      /* contact patches */
      var P = [['Too low', 'edges carry it', '#7cc8ff'], ['Right', 'lasts the longest', '#5fe0a0'], ['Too high', 'only the middle', '#ff8fab']];
      P.forEach(function (p, i) {
        var cx = 114 + 212 * i, t = 3.6 + i * 0.4, tire;
        if (i === 0) tire = '<path d="M' + (cx - 56) + ' 290 Q' + (cx - 64) + ' 262 ' + (cx - 44) + ' 246 H' + (cx + 44) + ' Q' + (cx + 64) + ' 262 ' + (cx + 56) + ' 290 Q' + cx + ' 280 ' + (cx - 56) + ' 290 Z" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/>';
        if (i === 1) tire = '<rect x="' + (cx - 50) + '" y="244" width="100" height="46" rx="12" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/>';
        if (i === 2) tire = '<path d="M' + (cx - 44) + ' 244 H' + (cx + 44) + ' Q' + (cx + 50) + ' 270 ' + (cx + 20) + ' 290 H' + (cx - 20) + ' Q' + (cx - 50) + ' 270 ' + (cx - 44) + ' 244 Z" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/>';
        s += '<line x1="' + (cx - 90) + '" y1="291" x2="' + (cx + 90) + '" y2="291" stroke="#4a5080" stroke-width="3"/>' + tire;
        var bars = i === 0 ? [[cx - 58, 22], [cx + 36, 22]] : i === 1 ? [[cx - 50, 100]] : [[cx - 20, 40]];
        bars.forEach(function (b) { s += '<rect x="' + b[0] + '" y="291" width="' + b[1] + '" height="6" rx="2" fill="' + YEL + '"' + A('exScaleX', 0.4, t, { v: '--sx:0' }) + '/>'; });
        s += g(A('exPop', 0.4, t + 0.2), tx(cx, 318, p[0], { a: 'middle', s: 15, w: 900, f: p[2] }) + tx(cx, 336, p[1], { a: 'middle', s: 13 }));
      });
      return s;
    } });

  /* 35. Tread: grooves, sipes, voids (data2.js "Why tires and tread", "Tread") */
  X.push({ id: 'tread', title: 'What tread does: grooves, sipes, and voids', units: ['tires'], dur: 5.0, w: 640, h: 340,
    match: /\bsip(e|es|ing)\b|siping|voids?\b|hydroplan|tread (feature|do)|why is there tread|jobs.{0,20}tread|tread.{0,20}jobs|two jobs|why are tires on|biting edges|helps most on ice/i,
    skip: null,
    lesson: /Why tires and tread/i,
    cap: 'Tires do two jobs: they grip the road (friction) and soak up bumps. The tread helps them grip. Its grooves channel water out from under the tire; without room for the water, the tire hydroplanes: it rides up on the water and loses grip. Sipes are many tiny slits in the tread blocks that add biting edges for grip on ice (they are not the wide grooves). The voids, the open spaces, let mud and snow clear out so the tread doesn’t pack full.',
    art: function () {
      var s = tx(320, 26, 'Tires grip the road and soak up bumps. Tread helps them grip.', { a: 'middle', s: 15, w: 800 });
      /* the tread, seen from the road */
      var X0 = 30, X1 = 180, Y0 = 44, Y1 = 306;
      s += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" rx="8" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/>';
      s += '<rect x="72" y="' + Y0 + '" width="12" height="' + (Y1 - Y0) + '" fill="#0e1124"/><rect x="126" y="' + Y0 + '" width="12" height="' + (Y1 - Y0) + '" fill="#0e1124"/>';
      var sip = '';
      for (var y = Y0 + 22; y < Y1 - 8; y += 52) {
        s += '<polygon points="' + X0 + ',' + (y + 6) + ' 72,' + y + ' 72,' + (y + 9) + ' ' + X0 + ',' + (y + 15) + '" fill="#0e1124"/><polygon points="138,' + y + ' ' + X1 + ',' + (y + 6) + ' ' + X1 + ',' + (y + 15) + ' 138,' + (y + 9) + '" fill="#0e1124"/>';
        [[38, 64], [92, 118], [146, 172]].forEach(function (r) { sip += '<path d="M' + r[0] + ' ' + (y + 30) + ' l5 -3 l5 3 l5 -3 l5 3 l5 -3' + (r[1] - r[0] > 25 ? ' l1 1' : '') + '" fill="none" stroke="#0e1124" stroke-width="1.8"/>'; });
      }
      s += sip;
      s += g(A('exFlash', 0.9, 2.0), sip.replace(/#0e1124/g, YEL));
      s += '<rect x="72" y="218" width="12" height="7" fill="#8d94a8"/>';
      /* water runs out the grooves */
      s += '<path d="M78 ' + Y0 + ' V' + Y1 + ' M132 ' + Y0 + ' V' + Y1 + '" stroke="#4ab0f5" stroke-width="4" stroke-dasharray="8 8"' + A('exFlow', 0.4, 0.4, { n: 4, e: 'linear', v: '--fl:16' }) + '/>';
      /* snow clears out of the voids */
      [[44, Y0 + 30, -26], [160, Y0 + 82, 26], [50, Y0 + 134, -26], [164, Y0 + 186, 26]].forEach(function (v, k) {
        s += '<circle cx="' + v[0] + '" cy="' + v[1] + '" r="5" fill="#f4f6fc" opacity="0"' + A('exOut', 0.2, 3.4 + k * 0.1) + '/>';
        s += '<g opacity="0"' + A('exPass', 0.8, 3.0 + k * 0.1, { v: '--dx:' + v[2] + 'px' }) + '><circle cx="' + v[0] + '" cy="' + v[1] + '" r="5" fill="#f4f6fc"/></g>';
      });
      var L = [[200, 70, 1, 'Grooves', 'carry water out', 0.4, [186, 66, 138, 70]], [200, 140, 2, 'Sipes: tiny slits', 'bite into ice', 2.0, [186, 136, 174, 108]], [200, 210, 3, 'Voids: mud and', 'snow clear out', 3.0, [186, 206, 180, 99]], [200, 270, 4, 'Wear bar', '(at 2/32 inch)', 0.4, [186, 266, 84, 222]]];
      L.forEach(function (l) { s += g(A('exPop', 0.45, l[5]), '<line x1="' + l[6][0] + '" y1="' + l[6][1] + '" x2="' + l[6][2] + '" y2="' + l[6][3] + '" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>' + bd(l[0], l[1], l[2]) + tx(l[0] + 18, l[1] + 5, l[3], { s: 14, w: 800 }) + tx(l[0] + 18, l[1] + 23, l[4], { s: 13, f: MUTE })); });
      /* side view: grip vs. hydroplaning */
      s += panel(360, 44, 266, 126, '#5fe0a0') + panel(360, 180, 266, 150, '#ff8fab');
      s += tx(374, 66, 'Water goes out the grooves', { s: 14, w: 800, f: '#5fe0a0' }) + tx(374, 84, 'the tire grips', { s: 13 });
      s += '<rect x="370" y="152" width="246" height="6" fill="#163050"/><line x1="370" y1="158" x2="616" y2="158" stroke="#4a5080" stroke-width="3"/>';
      s += '<circle cx="520" cy="114" r="38" fill="#23253a" stroke="#4a5080" stroke-width="4"/><circle cx="520" cy="114" r="16" fill="' + STEEL + '"/>';
      [0, 1, 2].forEach(function (k) { s += '<path d="M' + (480 - 8 * k) + ' 150 q-16 -12 -30 -' + (10 + 6 * k) + '" fill="none" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round"' + A('exFade', 0.3, 0.8 + k * 0.15) + '/>'; });
      s += tx(374, 202, 'Too much water, not enough tread:', { s: 13, w: 800 }) + tx(374, 222, 'HYDROPLANING', { s: 16, w: 900, f: '#ff8fab' });
      s += tx(374, 242, 'It rides on the water', { s: 13 }) + tx(374, 260, 'and loses grip.', { s: 13 });
      s += '<line x1="370" y1="318" x2="616" y2="318" stroke="#4a5080" stroke-width="3"/>';
      s += '<path d="M600 316 H370 L370 304 Q420 304 470 312 L520 300 Q560 306 600 304 Z" fill="#3d7be0" opacity=".75"' + A('exScaleY', 0.6, 1.6, { v: '--sy:0;--o:center bottom' }) + '/>';
      s += g(A('exMove', 0.6, 1.8, { v: '--dy:12px' }), '<circle cx="540" cy="258" r="38" fill="#23253a" stroke="#4a5080" stroke-width="4"/><circle cx="540" cy="258" r="16" fill="' + STEEL + '"/>');
      s += g(A('exPop', 0.4, 2.3), arrow(586, 286, 586, 302, '#ff8fab', 2.5) + tx(592, 284, 'gap', { s: 11, f: '#ff8fab', w: 800 }));
      return s;
    } });

  /* 36. Sockets (data1.js "Sockets") */
  X.push({ id: 'sockets', title: 'Sockets: 6-point vs. 12-point, SAE vs. metric', units: ['tools'], dur: 5.0, w: 640, h: 344,
    match: /\d+-point|SAE (wrench|size|and metric|is)|metric|\d+ ?mm socket|impact sockets?|sockets? go on an impact|round(s|ing)? off|round off/i,
    skip: null,
    lesson: /^Sockets/i,
    cap: 'A 6-point socket grips the flat sides of a bolt, so it grips better and rounds off fewer bolts than a 12-point socket, which grips near the corners. SAE sizes are fractions of an inch, like 1/2 inch and 9/16 inch. Metric sizes are millimeters, like 10 mm and 19 mm. An impact gun needs impact sockets: black, with thicker walls, and marked “impact.”',
    art: function () {
      var s = '', BG = '#0e1124';
      function dbl(cx, cy, ro, ri) { var p = []; for (var k = 0; k < 24; k++) { var a = (15 * k) * Math.PI / 180, r = k % 2 ? ri : ro; p.push([(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)]); } return pts(p); }
      [[164, '6-point', 'Grips the flat sides', 'better grip, rounds off fewer bolts', '#5fe0a0'], [476, '12-point', 'Grips near the corners', 'more likely to round a bolt off', '#ff8fab']].forEach(function (c, i) {
        var cx = c[0], cy = 100, t = 0.4 + i * 1.6;
        s += panel(cx - 150, 14, 300, 176, c[4]);
        s += tx(cx, 40, c[1], { a: 'middle', s: 20, w: 900, f: c[4] });
        var sock = '<circle cx="' + cx + '" cy="' + cy + '" r="52" fill="#b8bfd0" stroke="#e9ecf8" stroke-width="2"/>' + (i ? '<polygon points="' + dbl(cx, cy, 44, 39.5) + '" fill="' + BG + '"/>' : '<polygon points="' + hexP(cx, cy, 41.5, 0) + '" fill="' + BG + '"/>');
        if (!i) {
          /* the bolt turns with the socket */
          s += '<g transform="rotate(-30 ' + cx + ' ' + cy + ')">' + g(A('exRot', 1.0, t, { v: '--r:30deg;--tb:view-box;--o:' + cx + 'px ' + cy + 'px', e: 'ease-in-out' }), sock + '<polygon points="' + hexP(cx, cy, 38, 0) + '" fill="#6b7088" stroke="#d6dae8" stroke-width="2"/>') + '</g>';
          s += g(A('exFade', 0.3, t + 0.9), tx(cx, cy + 5, 'turns', { a: 'middle', s: 13, w: 900, f: '#d6f5e2' }));
        } else {
          /* the socket slips; the bolt's corners get rounded */
          s += '<g transform="rotate(-30 ' + cx + ' ' + cy + ')">' + g(A('exRot', 1.0, t, { v: '--r:30deg;--tb:view-box;--o:' + cx + 'px ' + cy + 'px', e: 'ease-in-out' }), sock) + '</g>';
          var rp = []; for (var k = 0; k < 6; k++) { [-19.9, 19.9].forEach(function (d) { var a = (30 + 60 * k + d) * Math.PI / 180; rp.push([(cx + 35 * Math.cos(a)).toFixed(1), (cy - 35 * Math.sin(a)).toFixed(1)]); }); }
          s += '<polygon points="' + hexP(cx, cy, 38, 0) + '" fill="#6b7088" stroke="#d6dae8" stroke-width="2" opacity="0"' + A('exOut', 0.6, t + 0.6) + '/>';
          s += '<polygon points="' + pts(rp) + '" fill="#6b7088" stroke="#ff8fab" stroke-width="2" stroke-dasharray="4 3"' + A('exFade', 0.6, t + 0.6) + '/>';
          s += g(A('exFade', 0.3, t + 0.9), tx(cx, cy + 5, 'slips', { a: 'middle', s: 13, w: 900, f: '#ffd6dd' }));
        }
        s += g(A('exPop', 0.45, t + 0.8), tx(cx, 170, c[2], { a: 'middle', s: 15, w: 800 }) + tx(cx, 186, c[3], { a: 'middle', s: 12, f: MUTE }));
      });
      /* SAE vs. metric */
      function sockSide(x, y, col, wall, lab1) {
        return '<rect x="' + x + '" y="' + y + '" width="44" height="62" rx="5" fill="' + col + '" stroke="#e9ecf8" stroke-opacity=".5" stroke-width="1.5"/><rect x="' + (x + wall) + '" y="' + y + '" width="' + (44 - 2 * wall) + '" height="8" fill="' + BG + '"/>' +
          (lab1 ? tx(x + 22, y + 40, lab1, { a: 'middle', s: 12, w: 900, f: col === '#1f2128' ? '#e9ecf8' : '#1b1d2a', m: 1 }) : '');
      }
      s += panel(14, 200, 148, 134, '#4ab0f5') + panel(166, 200, 148, 134, '#a685f2');
      s += tx(88, 222, 'SAE', { a: 'middle', s: 17, w: 900, f: '#7cc8ff' }) + tx(240, 222, 'Metric', { a: 'middle', s: 17, w: 900, f: '#c4adff' });
      s += g(A('exPop', 0.4, 3.0), sockSide(36, 232, '#c9cede', 5, '1/2"') + sockSide(94, 232, '#c9cede', 5, '9/16"'));
      s += g(A('exPop', 0.4, 3.3), sockSide(188, 232, '#c9cede', 5, '10mm') + sockSide(246, 232, '#c9cede', 5, '19mm'));
      s += tx(88, 314, 'fractions of', { a: 'middle', s: 13 }) + tx(88, 330, 'an inch', { a: 'middle', s: 13 }) + tx(240, 322, 'millimeters', { a: 'middle', s: 13 });
      /* impact vs. chrome */
      s += panel(326, 200, 148, 134, '#5fe0a0') + panel(478, 200, 148, 134, '#ff8fab');
      s += tx(400, 222, 'Impact socket', { a: 'middle', s: 15, w: 900, f: '#5fe0a0' }) + tx(552, 222, 'Chrome socket', { a: 'middle', s: 15, w: 900, f: '#ff8fab' });
      s += g(A('exPop', 0.4, 3.8), '<circle cx="400" cy="264" r="28" fill="#1f2128" stroke="#5a5f78" stroke-width="2"/><polygon points="' + hexP(400, 264, 15, 0) + '" fill="' + BG + '"/>' + tx(400, 308, 'black, thick walls', { a: 'middle', s: 12 }) + tx(400, 324, 'for the impact gun', { a: 'middle', s: 12, f: YEL, w: 800 }));
      s += g(A('exPop', 0.4, 4.2), '<circle cx="552" cy="264" r="28" fill="#dfe3ee" stroke="#ffffff" stroke-width="2"/><polygon points="' + hexP(552, 264, 23, 0) + '" fill="' + BG + '"/>' + tx(552, 308, 'shiny, thin walls', { a: 'middle', s: 12 }) + tx(552, 324, 'hand tools only', { a: 'middle', s: 12, f: MUTE }));
      return s;
    } });

  /* 37. Which tool turns it (data1.js "Sockets"; data2.js "Rotation and repair") */
  X.push({ id: 'turners', title: 'Breaker bar, ratchet, impact gun, torque wrench', units: ['tools', 'tires'], dur: 5.4, w: 640, h: 352,
    match: /torque (wrench|stick|bar)|breaker bar|ratchet|universal joint|swivel|impact gun|exact spec|set number|final tightening|stretch studs|lug nuts go (back )?on|wheels back on/i,
    skip: /impact sockets|black, thick|star pattern|\bpressure\b/i,
    lesson: null,
    cap: 'A breaker bar is a long handle with no ratchet, for breaking very tight bolts loose. A ratchet clicks, so you can turn a bolt without taking the tool off; an extension reaches farther, and a universal joint (swivel) lets the socket turn at an angle. An impact gun is fast; a torque stick on it limits how tight it can make a lug nut, but it does not set an exact number. A torque wrench tightens to an exact number, like the 100 ft-lb your shop uses (on a real car, use the number in the owner’s manual). For your class: lug nuts go on with the impact gun on low (level 2), then the torque stick. On a real car: finish with a torque wrench in a star pattern. Full power can stretch studs and warp rotors.',
    art: function () {
      var s = '';
      [['Breaker bar', 'breaks tight bolts loose', '#ff9a5b'], ['Ratchet', 'turns, stays on', '#4ab0f5'], ['Impact gun', '+ torque stick: LIMITS', '#a685f2'], ['Torque wrench', 'an EXACT number', '#5fe0a0']].forEach(function (c, i) {
        var x0 = 14 + 156 * i;
        s += panel(x0, 14, 150, 252, c[2]) + tx(x0 + 75, 38, c[0], { a: 'middle', s: 16, w: 900, f: c[2] }) + tx(x0 + 75, 56, c[1], { a: 'middle', s: 12, w: 800 });
      });
      function nut(cx, cy) { return '<polygon points="' + hexP(cx, cy, 13, 0) + '" fill="#d6dae8" stroke="#5a6080" stroke-width="2"/>'; }
      /* 1. breaker bar: long handle turns the stuck nut loose (counterclockwise) */
      s += '<g transform="rotate(-40 89 170)">' + g(A('exRot', 1.0, 0.4, { v: '--r:40deg;--tb:view-box;--o:89px 170px' }), '<rect x="85" y="74" width="8" height="96" rx="3" fill="' + LITE + '"/><circle cx="89" cy="170" r="17" fill="' + STEEL + '"/><rect x="83" y="70" width="12" height="18" rx="4" fill="#3a3f5c"/>') + '</g>' + nut(89, 170);
      s += g(A('exFade', 0.4, 1.3), '<path d="M128 196 A44 44 0 0 1 60 208" fill="none" stroke="' + YEL + '" stroke-width="3"/>' + tx(89, 236, 'loosen ↺', { a: 'middle', s: 13, f: YEL, w: 800 }));
      s += tx(89, 256, 'long handle, no ratchet', { a: 'middle', s: 11, f: MUTE });
      /* 2. ratchet + extension + universal joint */
      s += '<g' + A('exSweep', 0.5, 1.4, { n: 3, e: 'ease-in-out', v: '--r:12deg;--tb:view-box;--o:245px 92px' }) + '><rect x="241" y="92" width="8" height="64" rx="3" fill="' + LITE + '"/><circle cx="245" cy="88" r="13" fill="' + STEEL + '"/><circle cx="245" cy="88" r="5" fill="#5a6080"/></g>';
      s += g(A('exFlash', 1.4, 1.4), tx(276, 92, 'click', { s: 12, f: YEL, w: 900 }) + tx(276, 108, 'click', { s: 12, f: YEL, w: 900 }));
      s += '<rect x="196" y="176" width="64" height="8" rx="2" fill="' + LITE + '"/><rect x="190" y="174" width="8" height="12" fill="' + STEEL + '"/><rect x="258" y="174" width="8" height="12" fill="' + STEEL + '"/>' + tx(245, 202, 'Extension: reaches', { a: 'middle', s: 11, w: 800 }) + tx(245, 214, 'farther', { a: 'middle', s: 11, f: MUTE });
      s += '<rect x="206" y="224" width="26" height="8" rx="2" fill="' + LITE + '"/><circle cx="236" cy="228" r="6" fill="' + STEEL + '"/><g transform="rotate(30 236 228)"><rect x="240" y="224" width="26" height="8" rx="2" fill="' + LITE + '"/></g>' + tx(245, 256, 'U-joint: turns at an angle', { a: 'middle', s: 10, w: 800 });
      /* 3. impact gun with a torque stick */
      s += '<path d="M352 84 H418 Q426 84 426 92 V112 Q426 120 418 120 H392 L384 164 H362 L368 120 H352 Z" fill="#3a3f5c" stroke="#8d94c8" stroke-width="2"/><rect x="362" y="148" width="22" height="16" rx="3" fill="#5a6080"/>';
      s += '<rect x="426" y="96" width="10" height="12" fill="' + STEEL + '"/>';
      s += '<g' + A('exShuttle', 0.25, 1.0, { n: 6, e: 'linear', v: '--dx:2px' }) + '><rect x="436" y="97" width="12" height="10" fill="#a685f2"/><rect x="448" y="99" width="12" height="6" fill="#a685f2"/><rect x="448" y="99" width="12" height="6" fill="' + YEL + '" opacity=".6"/></g>';
      s += g(A('exPop', 0.4, 2.4), '<line x1="452" y1="112" x2="440" y2="134" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>' + tx(392, 186, 'Torque stick:', { a: 'middle', s: 12, w: 800, f: YEL }) + tx(392, 202, 'limits how tight,', { a: 'middle', s: 12 }) + tx(392, 218, 'not an exact number', { a: 'middle', s: 12 }));
      s += tx(392, 242, 'Class: on LOW (level 2)', { a: 'middle', s: 11, w: 800 }) + tx(392, 258, 'Full power can stretch studs', { a: 'middle', s: 10, f: MUTE });
      /* 4. torque wrench: clicks at the set number */
      s += '<g transform="rotate(-20 548 170)"><rect x="544" y="70" width="10" height="100" rx="3" fill="' + LITE + '"/><rect x="540" y="96" width="18" height="44" rx="3" fill="#2b2e40" stroke="#5fe0a0" stroke-width="1.5"/>' + '<path d="M543 104 H551 M543 112 H548 M543 120 H551 M543 128 H548" stroke="#5fe0a0" stroke-width="1.5"/>' + '<circle cx="549" cy="170" r="14" fill="' + STEEL + '"/></g>' + nut(549, 170);
      s += g(A('exPop', 0.4, 3.6), '<rect x="584" y="96" width="38" height="30" rx="5" fill="#0e1124" stroke="#5fe0a0" stroke-width="2"/>' + tx(603, 110, '100', { a: 'middle', s: 12, w: 900, f: '#5fe0a0', m: 1 }) + tx(603, 122, 'ft-lb', { a: 'middle', s: 9, f: MUTE }));
      s += g(A('exGrow', 0.4, 4.0, { v: '--k:1.8' }), g(A('exFade', 0.3, 4.0), tx(560, 214, 'click!', { a: 'middle', s: 18, w: 900, f: YEL })));
      s += tx(546, 240, 'sets the exact torque', { a: 'middle', s: 11, w: 800 }) + tx(546, 256, 'the last step, real car', { a: 'middle', s: 11, f: MUTE });
      /* lug nuts */
      s += g(A('exFade', 0.5, 4.5), tx(320, 290, 'Lug nuts, for your class: impact gun on low (level 2), then the torque stick.', { a: 'middle', s: 14, f: YEL, w: 800 }) +
        tx(320, 312, 'On a real car: snug them in a star pattern, then finish with a torque wrench.', { a: 'middle', s: 13 }) +
        tx(320, 334, 'Never run them on with the impact gun at full power: it can stretch studs and warp rotors.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 38. Screwdrivers, pliers, hammers (data1.js "Screwdrivers, pliers, hammers") */
  X.push({ id: 'handtools', title: 'Screwdriver tips, pliers, and hammers', units: ['tools'], dur: 5.0, w: 640, h: 360,
    match: /torx|phillips|slotted|screwdriver|pliers|vise-?grip|needle-nose|dead-?blow|ball-?peen|hammer|diagonal cutters/i,
    skip: null,
    lesson: /Screwdrivers/i,
    cap: 'Screwdriver tips: flat (slotted), Phillips (a cross), and Torx (a six-point star). Pliers: slip-joint pliers have two jaw sizes, needle-nose pliers have long thin jaws for small parts, locking pliers (Vise-Grips) clamp down and stay locked, and diagonal cutters (dikes) cut wire and zip ties. Hammers: a ball-peen hammer has a flat face and a round ball end. A dead-blow hammer is filled with shot, so it doesn’t bounce back.',
    art: function () {
      var s = '', BG = '#0e1124';
      s += tx(18, 30, 'Screwdriver tips', { s: 15, w: 900, f: YEL });
      var tips = [['Flat (slotted)', '<rect x="-20" y="-4" width="40" height="8" rx="1" fill="' + LITE + '"/>'],
        ['Phillips', '<rect x="-20" y="-4" width="40" height="8" rx="1" fill="' + LITE + '"/><rect x="-4" y="-20" width="8" height="40" rx="1" fill="' + LITE + '"/>'],
        ['Torx', '<polygon points="' + (function () { var p = []; for (var k = 0; k < 12; k++) { var a = (90 + 30 * k) * Math.PI / 180, r = k % 2 ? 10 : 20; p.push([(r * Math.cos(a)).toFixed(1), (-r * Math.sin(a)).toFixed(1)]); } return pts(p); })() + '" fill="' + LITE + '"/>']];
      tips.forEach(function (t, i) {
        var cx = 200 + 170 * i;
        s += '<circle cx="' + cx + '" cy="54" r="26" fill="#2b2e40" stroke="#4a5080" stroke-width="2"/>';
        s += '<g transform="translate(' + cx + ' 54) scale(.85)">' + g(A('exPop', 0.4, 0.3 + i * 0.4), t[1]) + '</g>';
        s += tx(cx, 98, t[0] + (i === 1 ? ' (a cross)' : i === 2 ? ' (six-point star)' : ''), { a: 'middle', s: 13, w: 800 });
      });
      s += '<line x1="14" y1="108" x2="626" y2="108" stroke="#353a62" stroke-width="2"/>';
      s += tx(18, 126, 'Pliers', { s: 15, w: 900, f: YEL });
      /* pliers: jaws up, handles down; pivot at (cx, 172) */
      function handles(cx) { return '<path d="M' + (cx - 5) + ' 172 Q' + (cx - 14) + ' 196 ' + (cx - 18) + ' 222 M' + (cx + 5) + ' 172 Q' + (cx + 14) + ' 196 ' + (cx + 18) + ' 222" fill="none" stroke="#e8354b" stroke-width="7" stroke-linecap="round"/><circle cx="' + cx + '" cy="172" r="5" fill="' + LITE + '"/>'; }
      var P = [['Slip-joint', 'two jaw sizes', function (cx) { return '<path d="M' + (cx - 9) + ' 172 L' + (cx - 10) + ' 146 L' + (cx - 1) + ' 142 L' + (cx - 1) + ' 172 Z M' + (cx + 9) + ' 172 L' + (cx + 10) + ' 146 L' + (cx + 1) + ' 142 L' + (cx + 1) + ' 172 Z" fill="' + STEEL + '"/><ellipse cx="' + cx + '" cy="174" rx="4" ry="8" fill="none" stroke="' + BG + '" stroke-width="2"/>'; }],
        ['Needle-nose', 'long, thin jaws', function (cx) { return '<path d="M' + (cx - 8) + ' 172 L' + (cx - 1) + ' 128 L' + (cx - 1) + ' 172 Z M' + (cx + 8) + ' 172 L' + (cx + 1) + ' 128 L' + (cx + 1) + ' 172 Z" fill="' + STEEL + '"/>'; }],
        ['Locking (Vise-Grips)', 'clamp and stay locked', function (cx) { return '<path d="M' + (cx - 10) + ' 172 Q' + (cx - 14) + ' 152 ' + (cx - 2) + ' 142 L' + (cx - 1) + ' 172 Z M' + (cx + 10) + ' 172 Q' + (cx + 14) + ' 152 ' + (cx + 2) + ' 142 L' + (cx + 1) + ' 172 Z" fill="' + STEEL + '"/><rect x="' + (cx + 16) + '" y="214" width="6" height="14" rx="2" fill="' + LITE + '" transform="rotate(-20 ' + (cx + 19) + ' 221)"/>'; }],
        ['Diagonal cutters', 'cut wire, zip ties', function (cx) { return '<path d="M' + (cx - 10) + ' 172 L' + (cx - 8) + ' 152 L' + (cx + 1) + ' 150 L' + (cx - 1) + ' 172 Z M' + (cx + 10) + ' 172 L' + (cx + 10) + ' 154 L' + (cx + 1) + ' 150 L' + (cx + 1) + ' 172 Z" fill="' + STEEL + '"/>'; }]];
      P.forEach(function (p, i) {
        var cx = 92 + 152 * i, t = 1.4 + i * 0.4;
        s += g(A('exPop', 0.4, t), p[2](cx) + handles(cx));
        if (i === 2) s += g(A('exPop', 0.4, t + 0.5), '<rect x="' + (cx - 30) + '" y="176" width="16" height="13" rx="2" fill="' + YEL + '"/><path d="M' + (cx - 27) + ' 176 V171 A5 5 0 0 1 ' + (cx - 17) + ' 171 V176" fill="none" stroke="' + YEL + '" stroke-width="2.5"/>');
        if (i === 3) s += '<line x1="' + (cx - 30) + '" y1="150" x2="' + (cx + 30) + '" y2="150" stroke="#e0a21a" stroke-width="2"/>';
        s += g(A('exFade', 0.4, t + 0.2), tx(cx, 244, p[0], { a: 'middle', s: 14, w: 800 }) + tx(cx, 260, p[1], { a: 'middle', s: 12, f: MUTE }));
      });
      s += '<line x1="14" y1="270" x2="626" y2="270" stroke="#353a62" stroke-width="2"/>';
      s += tx(18, 292, 'Hammers', { s: 15, w: 900, f: YEL });
      /* ball-peen bounces; dead-blow doesn't */
      s += '<line x1="120" y1="342" x2="300" y2="342" stroke="#4a5080" stroke-width="3"/><line x1="400" y1="342" x2="580" y2="342" stroke="#4a5080" stroke-width="3"/>';
      s += '<g' + A('exBob', 0.5, 3.3, { n: 2, e: 'ease-out', v: '--dy:-16px' }) + '><rect x="150" y="306" width="54" height="16" rx="3" fill="' + STEEL + '"/><circle cx="210" cy="314" r="10" fill="' + STEEL + '"/><rect x="172" y="322" width="8" height="20" fill="#a67c52"/></g>';
      s += tx(236, 300, 'Ball-peen', { s: 14, w: 800 }) + tx(236, 316, 'flat face + round ball', { s: 12, f: MUTE }) + g(A('exFade', 0.3, 3.4), tx(236, 334, 'bounces back', { s: 12, f: '#ff8fab', w: 800 }));
      s += '<rect x="430" y="314" width="64" height="26" rx="8" fill="#e8354b"/><rect x="456" y="296" width="12" height="18" rx="2" fill="#e8354b"/>';
      [[440, 330], [450, 334], [462, 330], [474, 334], [484, 330], [446, 322], [470, 324]].forEach(function (d, k) { s += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="3" fill="#ffd6dd"' + A('exMove', 0.4, 3.9, { v: '--dy:-6px' }) + '/>'; });
      s += tx(508, 300, 'Dead-blow', { s: 14, w: 800 }) + tx(508, 316, 'filled with shot', { s: 12, f: MUTE }) + g(A('exFade', 0.3, 4.2), tx(508, 334, 'no bounce', { s: 12, f: '#5fe0a0', w: 800 }));
      return s;
    } });

  /* 39. Titles (data2.js "Titles", "Where to buy, how to sell") */
  X.push({ id: 'titles', title: 'Car titles: clean, salvage, and rebuilt', units: ['usedcar'], dur: 5.2, w: 640, h: 352,
    match: /\btitle\b|salvage|rebuilt|total loss|bill of sale/i,
    skip: /title isn|seller.?s name|sales tax|title fee|registration|title,? and|history report/i,
    lesson: /^Titles/i,
    cap: 'A clean title means the car was never declared a total loss. A salvage title means an insurance company declared it a total loss, after a wreck, a flood, or a fire. A rebuilt title means a salvage car was repaired and passed inspection to drive again: it is cheaper, but harder to insure, resell, or trust. When you sell a car, sign the title over to the buyer and write a bill of sale.',
    art: function () {
      var s = '', DK = '#1b1d2a';
      function card(x) {
        return '<rect x="' + x + '" y="106" width="170" height="160" rx="6" fill="#f4f4f8"/><rect x="' + (x + 6) + '" y="112" width="158" height="148" rx="4" fill="none" stroke="#9aa0bd" stroke-width="1.5"/>' +
          tx(x + 85, 132, 'CERTIFICATE OF TITLE', { a: 'middle', s: 10, f: DK, w: 900 }) +
          '<path d="M' + (x + 52) + ' 168 V160 Q' + (x + 53) + ' 152 ' + (x + 62) + ' 151 L' + (x + 74) + ' 150 L' + (x + 84) + ' 141 H' + (x + 104) + ' L' + (x + 114) + ' 150 L' + (x + 122) + ' 152 Q' + (x + 128) + ' 154 ' + (x + 128) + ' 160 V168 Z" fill="#8d94a8"/>' +
          '<circle cx="' + (x + 68) + '" cy="168" r="5" fill="' + DK + '"/><circle cx="' + (x + 112) + '" cy="168" r="5" fill="' + DK + '"/>' +
          '<path d="M' + (x + 18) + ' 188 H' + (x + 152) + ' M' + (x + 18) + ' 200 H' + (x + 130) + ' M' + (x + 18) + ' 244 H' + (x + 90) + '" stroke="#c9cede" stroke-width="3"/>';
      }
      function stamp(x, word, col, t) {
        var cx = x + 85, cy = 222;
        return '<g transform="rotate(-12 ' + cx + ' ' + cy + ')">' + g(A('exGrow', 0.35, t, { v: '--k:2.4', e: 'cubic-bezier(.5,0,.8,.4)' }), g(A('exFade', 0.15, t),
          '<rect x="' + (cx - 66) + '" y="' + (cy - 20) + '" width="132" height="40" rx="6" fill="' + col + '" fill-opacity=".12" stroke="' + col + '" stroke-width="4"/>' + tx(cx, cy + 10, word, { a: 'middle', s: 26, w: 900, f: col, m: 1 }))) + '</g>';
      }
      var C = [[20, 'CLEAN', '#1f9a52', 0.4, 'Clean', 'never a total loss'], [235, 'SALVAGE', '#d8344a', 2.1, 'Salvage', 'declared a total loss'], [450, 'REBUILT', '#d9822b', 3.8, 'Rebuilt', 'fixed + passed inspection']];
      C.forEach(function (c) { s += card(c[0]) + stamp(c[0], c[1], c[2], c[3]) + g(A('exPop', 0.4, c[3] + 0.3), tx(c[0] + 85, 288, c[4], { a: 'middle', s: 16, w: 900, f: c[2] === '#1f9a52' ? '#5fe0a0' : c[2] === '#d8344a' ? '#ff8a99' : '#ffb36b' }) + tx(c[0] + 85, 306, c[5], { a: 'middle', s: 13 })); });
      s += arrow(194, 186, 230, 186, '#a4aaca', 3) + arrow(409, 186, 445, 186, '#a4aaca', 3);
      /* what happens between the cards */
      s += g(A('exFade', 0.4, 0.4), tx(105, 50, 'Never declared', { a: 'middle', s: 13, f: MUTE }) + tx(105, 68, 'a total loss', { a: 'middle', s: 13, f: MUTE }));
      s += g(A('exIn', 0.4, 1.1), '<path d="M268 74 l10 -18 l6 10 l8 -14 l6 22 Z" fill="#b8bfd0"/>' + tx(283, 92, 'wreck', { a: 'middle', s: 11, f: MUTE }));
      s += g(A('exIn', 0.4, 1.3), '<path d="M306 70 q8 -8 16 0 t16 0 t16 0 M306 80 q8 -8 16 0 t16 0 t16 0" fill="none" stroke="#4ab0f5" stroke-width="3"/>' + tx(330, 92, 'flood', { a: 'middle', s: 11, f: MUTE }));
      s += g(A('exIn', 0.4, 1.5), flame(380, 80, 0.6) + flame(380, 80, 0.35, '#ffd23d') + tx(380, 92, 'fire', { a: 'middle', s: 11, f: MUTE }));
      s += g(A('exPop', 0.4, 1.8), tx(320, 34, 'Insurance company:', { a: 'middle', s: 13, w: 800 }) + tx(320, 50, '“TOTAL LOSS”', { a: 'middle', s: 14, w: 900, f: '#ff8a99' }));
      s += g(A('exPop', 0.4, 3.0), '<path d="M500 44 l14 14 l-4 4 l-14 -14 Z M494 38 a8 8 0 1 0 10 10 l-4 -4 l-4 2 l-2 -4 l2 -4 Z" fill="' + LITE + '"/>' + check(560, 52, true) + tx(535, 82, 'Repaired, then', { a: 'middle', s: 13, w: 800 }) + tx(535, 98, 'passed inspection', { a: 'middle', s: 13, w: 800 }));
      s += g(A('exFade', 0.5, 4.4), tx(535, 324, 'cheaper, harder to insure,', { a: 'middle', s: 12, f: MUTE }) + tx(535, 338, 'resell, or trust', { a: 'middle', s: 12, f: MUTE }));
      s += g(A('exFade', 0.5, 4.6), tx(220, 332, 'Selling? Sign the title over and write a bill of sale.', { a: 'middle', s: 13, f: YEL, w: 800 }));
      return s;
    } });

  /* 40. Used-car red flags and the history report (data2.js "What to look for", "Red flags") */
  X.push({ id: 'redflags', title: 'Used-car check: red flags and the history report', units: ['usedcar'], dur: 5.4, w: 640, h: 360,
    match: /red flags?|flood|musty|panels|paint that doesn|history report|\bVIN\b|mechanic|walk away|one-owner|brand (known|is always)|always terrible|actual car|inspection/i,
    skip: /salvage|rebuilt|title means|private seller|safe public/i,
    lesson: /Red flags|What to look for/i,
    cap: 'Walk around the car. Paint that doesn’t match and uneven gaps between panels mean it was in an accident and repaired. A musty smell, mud or water lines under the carpet, and rust in odd places mean flood damage. Warning lights, smoke, or milky, light-brown oil (coolant in the oil) are red flags too. So is a seller who won’t let a mechanic look at the car, whose name isn’t on the title, or whose price is too good to be true: walk away. Before you buy, run the VIN through a vehicle history report (accidents, past owners, title problems, mileage), ask for the records, and get a mechanic’s inspection. A one-owner car with records is a gem.',
    art: function () {
      var s = '';
      /* the car, side view */
      s += '<path d="M40 150 V124 Q42 104 70 100 L160 94 L220 54 Q232 46 250 46 H400 Q420 46 434 58 L486 94 L570 102 Q598 106 600 128 V150 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>';
      s += '<path d="M232 60 L190 92 H318 V60 Z M330 60 V92 H462 L424 62 Q418 60 408 60 Z" fill="#1b1e3a"/>';
      s += '<path d="M190 96 H318 V148 H196 Z" fill="#c4adff"' + A('exFade', 0.4, 0.6) + '/>';
      s += '<path d="M324 94 L328 148" stroke="#0e1124" stroke-width="2"/><path d="M318 94 L318 148" stroke="#0e1124" stroke-width="1.5"/>';
      s += '<path d="M330 94 L338 148" stroke="#0e1124" stroke-width="5"' + A('exFade', 0.4, 1.2) + '/>';
      [130, 510].forEach(function (x) { s += '<circle cx="' + x + '" cy="152" r="26" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + x + '" cy="152" r="11" fill="' + STEEL + '"/>'; });
      s += '<line x1="20" y1="178" x2="620" y2="178" stroke="#4a5080" stroke-width="3"/>';
      s += '<path d="M200 136 H470" stroke="#4ab0f5" stroke-width="2.5" stroke-dasharray="6 4"' + A('exScaleX', 0.6, 2.0, { v: '--sx:0;--o:left center' }) + '/>';
      s += '<circle cx="470" cy="130" r="4" fill="#b5652e"' + A('exPop', 0.3, 2.2) + '/><circle cx="480" cy="140" r="3" fill="#b5652e"' + A('exPop', 0.3, 2.3) + '/>';
      [0, 1].forEach(function (k) { s += '<path d="M' + (360 + 24 * k) + ' 56 q-6 -8 0 -16 t0 -16" fill="none" stroke="#9db0a0" stroke-width="2.5"' + A('exFade', 0.4, 2.1 + k * 0.1) + '/>'; });
      /* flags */
      function flag(x, y, n, a, b, t) { return g(A('exPop', 0.45, t), bd(x, y, n, '#ff8fab') + tx(x + 18, y + 5, a, { s: 13, w: 800 }) + (b ? tx(x + 18, y + 21, b, { s: 12, f: '#ff8fab', w: 800 }) : '')); }
      s += flag(150, 22, 1, 'Paint doesn’t match,', 'uneven gaps: an accident', 0.8);
      s += flag(400, 22, 2, 'Musty smell, mud, water', 'line, odd rust: a flood', 2.2);
      s += '<line x1="200" y1="44" x2="250" y2="110" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"' + A('exFade', 0.3, 0.8) + '/>';
      s += '<line x1="440" y1="44" x2="420" y2="132" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"' + A('exFade', 0.3, 2.2) + '/>';
      /* under the hood and on the dash */
      s += g(A('exPop', 0.45, 3.0), '<rect x="24" y="190" width="10" height="44" rx="3" fill="' + STEEL + '"/><path d="M29 234 Q22 244 29 250 Q36 244 29 234 Z" fill="#d9b98a"/>' + bd(52, 204, 3, '#ff8fab') + tx(70, 209, 'Milky, light-brown oil', { s: 13, w: 800 }) + tx(70, 225, '(coolant in the oil)', { s: 12, f: '#ff8fab', w: 800 }) +
        bd(52, 248, 4, '#ff8fab') + tx(70, 253, 'Warning lights, smoke', { s: 13, w: 800 }));
      /* the seller */
      s += g(A('exFade', 0.5, 3.6), panel(14, 270, 300, 84, '#ff8fab') + tx(26, 290, 'Seller red flags: walk away', { s: 14, w: 900, f: '#ff8fab' }) + tx(26, 308, '• won’t let a mechanic look at it', { s: 12 }) + tx(26, 324, '• the title isn’t in the seller’s name', { s: 12 }) + tx(26, 340, '• the price is too good to be true', { s: 12 }));
      /* the history report */
      s += panel(326, 192, 300, 162, '#5fe0a0');
      s += tx(340, 214, 'Before you buy:', { s: 14, w: 900, f: '#5fe0a0' }) + tx(340, 232, 'run the VIN through a', { s: 13 }) + tx(340, 248, 'vehicle history report', { s: 13, w: 800, f: YEL });
      s += '<rect x="510" y="204" width="104" height="22" rx="4" fill="#0e1124" stroke="#5fe0a0"/>' + tx(562, 220, '1HGCM82633A…', { a: 'middle', s: 10, m: 1, w: 800 });
      ['Reported accidents', 'Past owners', 'Title problems', 'Mileage readings'].forEach(function (r, k) { s += g(A('exIn', 0.35, 4.0 + k * 0.2), check(350, 268 + 18 * k, true).replace(/r="11"/, 'r="7"').replace(/stroke-width="3"/, 'stroke-width="2"') + tx(364, 273 + 18 * k, r, { s: 12 })); });
      s += g(A('exFade', 0.4, 4.9), tx(490, 280, 'Also: records', { s: 12, w: 800 }) + tx(490, 296, 'and a mechanic’s', { s: 12 }) + tx(490, 312, 'inspection.', { s: 12 }) + tx(490, 334, 'One owner +', { s: 12, f: YEL, w: 800 }) + tx(490, 348, 'records = a gem', { s: 12, f: YEL, w: 800 }));
      return s;
    } });

  /* 41. Headlight restoration (data2.js "Headlight restoration") */
  X.push({ id: 'headlight', title: 'Headlight restoration, step by step', units: ['detail'], dur: 5.6, w: 640, h: 340,
    match: /headlight|sandpaper|grit|UV sealant|wet-?sand/i,
    skip: null,
    lesson: /Headlight/i,
    cap: 'Cloudy, yellow headlights are oxidized plastic. Tape off the paint around the light. Wet-sand from coarse to fine grit, for example 800, then 1500, then 3000: a higher number is finer. Polish it until it is clear. Finish with a UV sealant or clear coat, or it will yellow again quickly.',
    art: function () {
      var s = '';
      var T = [['Tape off', 'the paint', 0.3, '#c9a86a'], ['Wet-sand', '800 (coarse)', 1.0, '#7cc8ff'], ['Wet-sand', '1500', 1.8, '#7cc8ff'], ['Wet-sand', '3000 (fine)', 2.6, '#7cc8ff'], ['Polish', 'until clear', 3.4, '#5fe0a0'], ['UV sealant', 'or clear coat', 4.3, '#ff9a5b']];
      /* the headlight */
      var lens = 'M210 40 H430 Q456 40 456 66 V130 Q456 160 424 164 L236 172 Q206 172 204 142 V66 Q204 40 210 40 Z';
      s += '<path d="' + lens + '" fill="#2a3a5c" stroke="#8d94c8" stroke-width="3"/>';
      s += '<circle cx="290" cy="104" r="40" fill="#e9eef8" opacity=".9"/><circle cx="290" cy="104" r="20" fill="#ffffff"/><circle cx="384" cy="104" r="30" fill="#c9d6ea" opacity=".9"/><circle cx="384" cy="104" r="14" fill="#ffffff"/>';
      /* tape around it */
      s += g(A('exFade', 0.4, 0.3), '<path d="' + lens + '" fill="none" stroke="#c9a86a" stroke-width="10" stroke-opacity=".8"/>' + '<path d="' + lens + '" fill="none" stroke="#2a3a5c" stroke-width="3"/>');
      /* yellow haze, sanded away step by step */
      [[1.4, '.38'], [2.2, '.3'], [3.0, '.22'], [3.8, '.25']].forEach(function (h) { s += '<path d="' + lens + '" fill="#d9b860" fill-opacity="' + h[1] + '" opacity="0"' + A('exOut', 0.4, h[0]) + '/>'; });
      /* the sanding block and water */
      s += '<g opacity="0"' + A('exPass', 2.4, 1.0, { e: 'linear', v: '--dx:110px' }) + '><rect x="306" y="80" width="48" height="34" rx="5" fill="#3d5a99" stroke="#9cc6ff" stroke-width="2"/><circle cx="300" cy="126" r="3" fill="#7cc8ff"/><circle cx="360" cy="70" r="3" fill="#7cc8ff"/></g>';
      /* polish shine, then the UV coat */
      s += '<g opacity="0"' + A('exPass', 0.9, 3.4, { e: 'linear', v: '--dx:130px' }) + '><polygon points="318,40 344,40 318,170 292,170" fill="#ffffff" opacity=".5"/></g>';
      s += '<path d="' + lens + '" fill="none" stroke="#ff9a5b" stroke-width="4"' + A('exFade', 0.5, 4.4) + '/>';
      s += g(A('exPop', 0.45, 4.5), '<path d="M486 60 L510 50 L534 60 V86 Q534 106 510 116 Q486 106 486 86 Z" fill="#ff9a5b"/>' + tx(510, 92, 'UV', { a: 'middle', s: 16, w: 900, f: '#1b1d2a' }) + tx(510, 134, 'stops it from', { a: 'middle', s: 12, f: MUTE }) + tx(510, 148, 'yellowing again', { a: 'middle', s: 12, f: MUTE }));
      s += g(A('exFade', 0.4, 0.2), tx(130, 72, 'Cloudy, yellow', { a: 'middle', s: 13, w: 800, f: '#e0c070' }) + tx(130, 90, '= oxidized plastic', { a: 'middle', s: 12, f: MUTE }));
      /* the steps */
      T.forEach(function (t, k) {
        var x = 14 + 102 * k;
        s += '<rect x="' + x + '" y="196" width="96" height="72" rx="10" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/>';
        s += g(A('exPop', 0.4, t[2]), '<rect x="' + x + '" y="196" width="96" height="72" rx="10" fill="' + t[3] + '" fill-opacity=".16" stroke="' + t[3] + '" stroke-width="3"/>');
        s += bd(x + 18, 214, k + 1) + tx(x + 48, 240, t[0], { a: 'middle', s: 14, w: 900 }) + tx(x + 48, 258, t[1], { a: 'middle', s: 12, f: MUTE });
      });
      s += g(A('exFade', 0.4, 2.8), arrow(124, 286, 418, 286, '#7cc8ff', 3) + tx(270, 306, 'Coarse → fine. A higher number is finer.', { a: 'middle', s: 14, w: 800, f: '#7cc8ff' }));
      s += g(A('exFade', 0.5, 4.8), tx(320, 330, 'Skip the UV sealant and it yellows again quickly.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 42. Interior and engine bay (data2.js "Interior", "Engine bay", "Washing" microfiber) */
  X.push({ id: 'interior', title: 'Interior top to bottom, and the engine bay', units: ['detail'], dur: 5.4, w: 640, h: 372,
    match: /interior|top to bottom|bottom to (the )?top|tornador|floor mats|clean (the )?LAST|engine bay|fuse box|microfiber|fabric softener/i,
    skip: /headlight/i,
    lesson: /^Interior|Engine bay/i,
    cap: 'Inside the car: take out the trash and floor mats first. Then work from the top to the bottom: the headliner and dash before the seats and carpet. Vacuum, then clean surfaces; a Tornador is an air-powered gun that whips cleaner into seats and carpet, and an extractor shampoos the carpet. Do the glass last, with microfiber. For the engine bay: the engine should be cool, cover electrical parts like the fuse box with plastic, and rinse with low pressure, not a pressure washer. Wash microfiber towels separately, with no fabric softener, because it coats the fibers.',
    art: function () {
      var s = '';
      /* the cabin, cut away (front of the car to the right) */
      s += '<path d="M60 236 V128 Q60 66 120 60 H250 L320 132 V236 Z" fill="#1b1e3a" stroke="#8d94c8" stroke-width="3"/>';
      s += '<path d="M80 70 Q96 63 120 64 H248 L256 74 H76 Z" fill="#6b72a8"/>';
      s += '<path d="M252 64 L318 132" stroke="#7cc8ff" stroke-width="6" stroke-opacity=".7"/>';
      s += '<path d="M270 132 H318 V156 H262 Z" fill="#5a6080"/>';
      s += '<path d="M200 214 V140 Q202 124 216 124 H226 Q236 124 234 140 L230 196 H252 V214 Z" fill="#8a5a3b"/><path d="M84 214 V150 Q86 134 100 134 H110 Q118 134 118 148 L114 196 H150 V214 Z" fill="#8a5a3b"/>';
      s += '<rect x="62" y="214" width="256" height="20" fill="#3a3f5c"/>';
      /* 1: trash and mats come out */
      s += g(A('exMove', 0.7, 0.4, { v: '--dx:120px' }), '<rect x="14" y="214" width="40" height="8" rx="2" fill="#2b2d3a" stroke="#8d94a8"/><path d="M20 196 Q22 186 30 186 Q38 186 40 196 L42 212 H18 Z" fill="#5a6080"/>');
      /* highlights in order, top to bottom */
      s += '<path d="M80 70 Q96 63 120 64 H248 L256 74 H76 Z" fill="' + YEL + '" opacity="0"' + A('exFlash', 0.8, 1.2) + '/>';
      s += '<path d="M270 132 H318 V156 H262 Z" fill="' + YEL + '" opacity="0"' + A('exFlash', 0.8, 1.4) + '/>';
      s += '<g opacity="0"' + A('exFlash', 0.8, 2.2) + '><path d="M200 214 V140 Q202 124 216 124 H226 Q236 124 234 140 L230 196 H252 V214 Z" fill="' + YEL + '"/><path d="M84 214 V150 Q86 134 100 134 H110 Q118 134 118 148 L114 196 H150 V214 Z" fill="' + YEL + '"/></g>';
      s += '<rect x="62" y="214" width="256" height="20" fill="' + YEL + '" opacity="0"' + A('exFlash', 0.8, 3.0) + '/>';
      s += '<path d="M252 64 L318 132" stroke="' + YEL + '" stroke-width="6" opacity="0"' + A('exFlash', 0.8, 3.8) + '/>';
      s += '<g' + A('exSpin', 0.8, 2.2, { n: 1, e: 'linear', v: '--tb:view-box;--o:176px 170px' }) + '><path d="M166 170 a10 10 0 1 1 10 10" fill="none" stroke="#7cc8ff" stroke-width="2.5"/></g>';
      s += g(A('exFade', 0.4, 1.0), arrow(340, 74, 340, 228, YEL, 3) + tx(340, 252, 'top to', { a: 'middle', s: 12, w: 800, f: YEL }) + tx(340, 266, 'bottom', { a: 'middle', s: 12, w: 800, f: YEL }));
      /* the steps */
      var R = [['Trash and floor mats out first', 0.4], ['Headliner and dash (the top)', 1.2], ['Seats: a Tornador (air gun)', 2.2], ['Carpet: vacuum; an extractor', 3.0], ['Glass LAST, with microfiber', 3.8]];
      R.forEach(function (r, k) { s += lab(386, 70 + 38 * k, k + 1, r[0], r[1], { s: 14 }); });
      /* the engine bay */
      s += '<line x1="14" y1="280" x2="626" y2="280" stroke="#353a62" stroke-width="2"/>';
      s += tx(18, 304, 'Engine bay', { s: 16, w: 900, f: YEL });
      s += '<rect x="130" y="290" width="12" height="48" rx="6" fill="#0e1124" stroke="' + LITE + '" stroke-width="2"/><circle cx="136" cy="340" r="9" fill="#4ab0f5"/><rect x="133" y="318" width="6" height="20" rx="3" fill="#4ab0f5"' + A('exScaleY', 0.8, 4.2, { v: '--sy:2.4;--o:center bottom' }) + '/>';
      s += g(A('exFade', 0.4, 4.2), tx(156, 312, 'Cool,', { s: 13, w: 800 }) + tx(156, 328, 'not hot', { s: 13 }));
      s += '<rect x="250" y="300" width="44" height="30" rx="3" fill="#2b2d3a" stroke="#8d94a8"/>' + tx(272, 320, 'fuses', { a: 'middle', s: 10, f: MUTE });
      s += '<path d="M244 296 Q272 284 300 296 V336 H244 Z" fill="rgba(220,235,255,.3)" stroke="#e9ecf8" stroke-width="1.5"' + A('exMove', 0.5, 4.5, { v: '--dy:-20px' }) + '/>';
      s += g(A('exFade', 0.4, 4.5), tx(310, 312, 'Cover the fuse box', { s: 13, w: 800 }) + tx(310, 328, 'and electrical parts', { s: 13 }));
      [0, 1, 2, 3].forEach(function (k) { s += '<line x1="' + (474 + 6 * k) + '" y1="296" x2="' + (470 + 6 * k) + '" y2="326" stroke="#7cc8ff" stroke-width="2" stroke-dasharray="4 4"' + A('exFlow', 0.4, 4.8, { n: 2, e: 'linear', v: '--fl:8' }) + '/>'; });
      s += '<rect x="466" y="290" width="30" height="6" rx="3" fill="' + LITE + '"/>';
      s += g(A('exFade', 0.4, 4.8), tx(506, 312, 'Rinse: low', { s: 13, w: 800 }) + tx(506, 328, 'pressure only', { s: 13 }));
      s += g(A('exFade', 0.5, 5.0), tx(320, 362, 'Microfiber: wash it by itself, no fabric softener (it coats the fibers).', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* ---------- fourth set (2026-12-14): the last big groups of questions without an animation ---------- */
  var SKIN = ['#8d5524', '#f1c27d', '#c68642', '#5c3a21', '#e0ac69', '#a8703f'];
  /* a simple person (head and shoulders), feet at x, y */
  function person(x, y, skin, shirt, k) {
    k = k || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><circle cx="0" cy="-30" r="9" fill="' + skin + '"/><path d="M-13 0 Q-12 -18 0 -19 Q12 -18 13 0 Z" fill="' + shirt + '"/></g>';
  }
  /* a small car seen from the side, about 56 x 24, top left at x, y */
  function miniCar(x, y, col) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 18 V10 Q1 4 8 4 L14 4 L20 -4 H36 L42 4 H50 Q56 5 56 12 V18 Z" fill="' + (col || '#a685f2') + '"/><path d="M21 -1 L17 4 H27 V-1 Z M30 -1 V4 H40 L36 -1 Z" fill="#1b1e3a"/>' +
      '<circle cx="13" cy="18" r="5" fill="#23253a" stroke="#4a5080" stroke-width="1.5"/><circle cx="43" cy="18" r="5" fill="#23253a" stroke="#4a5080" stroke-width="1.5"/></g>';
  }
  /* a line clipped to a rectangle (for the tire cords) */
  function clipLine(x1, y1, x2, y2, rx, ry, rw, rh, col, w) {
    var dx = x2 - x1, dy = y2 - y1, p = [-dx, dx, -dy, dy], q = [x1 - rx, rx + rw - x1, y1 - ry, ry + rh - y1], u0 = 0, u1 = 1;
    for (var i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return ''; continue; }
      var u = q[i] / p[i];
      if (p[i] < 0) { if (u > u1) return ''; if (u > u0) u0 = u; } else { if (u < u0) return ''; if (u < u1) u1 = u; }
    }
    return '<line x1="' + (x1 + u0 * dx).toFixed(1) + '" y1="' + (y1 + u0 * dy).toFixed(1) + '" x2="' + (x1 + u1 * dx).toFixed(1) + '" y2="' + (y1 + u1 * dy).toFixed(1) + '" stroke="' + col + '" stroke-width="' + (w || 2) + '"/>';
  }
  /* the side-view car of the jack explainer, as a string (60..568 wide, 96..256 tall) */
  var SIDECAR = '<path d="M60 200 V170 Q62 150 90 148 L190 144 L250 104 Q262 96 280 96 H400 Q420 96 434 108 L480 144 L540 150 Q566 154 568 176 V200 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>' +
    '<path d="M262 110 L232 142 H330 V110 Z M342 110 V142 H462 L428 112 Q420 108 410 110 Z" fill="#1b1e3a"/>' +
    '<circle cx="150" cy="226" r="30" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="150" cy="226" r="13" fill="' + STEEL + '"/>' +
    '<circle cx="470" cy="226" r="30" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="470" cy="226" r="13" fill="' + STEEL + '"/>';

  /* 43. Under the hood (data1.js "Under-hood checks"; the hood-* photos in pics.js) */
  X.push({ id: 'underhood', title: 'Under the hood: find each part', units: ['vin', 'oil', 'road', 'brakes'], dur: 5.2, w: 640, h: 360,
    match: /yellow ring|the image is\?|\bbattery\b|drive \(accessory\) belt|drive\/accessory belt|serpentine|loose or worn belt|coolant \(radiator\) hoses|coolant hoses?|radiator hose|radiator cap|50% antifreeze|50\/50|left side|oil fill cap|this spot|brake fluid reservoir (usually|on most)|parts can you see|left and right on a car/i,
    skip: /\blevel\b|dipstick|transmission|overheat/i,
    lesson: /Under-hood/i,
    cap: 'Standing at the front bumper looking in: the battery has a + and a − post. The drive (accessory) belt is flat and ribbed and loops around pulleys; a loose or worn one squeals. The coolant hoses are thick, round tubes between the engine and the radiator. Never open a hot radiator cap: the coolant is under pressure and can spray and burn you. Coolant is mixed 50/50 antifreeze and water. New oil goes in at the oil fill cap; the dipstick only checks the level. The brake fluid reservoir sits on the master cylinder, by the firewall on the driver’s side. The washer tank has a blue cap. Left and right mean as if you sit in the driver’s seat, so the left side is the driver’s side.',
    art: function () {
      var s = '';
      s += tx(18, 24, 'Passenger side', { s: 13, f: MUTE });
      s += g(A('exPop', 0.45, 4.4), tx(420, 24, 'Driver’s side = the car’s LEFT', { a: 'end', s: 13, f: YEL, w: 800 }));
      s += '<rect x="14" y="34" width="408" height="290" rx="16" fill="#141833" stroke="#353a62" stroke-width="2"/>';
      s += tx(218, 50, 'firewall (by the windshield)', { a: 'middle', s: 12, f: MUTE });
      s += tx(218, 346, 'front bumper: you stand here, looking in', { a: 'middle', s: 12, f: MUTE });
      /* the engine */
      s += '<rect x="132" y="96" width="168" height="120" rx="10" fill="#232749" stroke="#4a5080" stroke-width="2"/>' + tx(216, 204, 'engine', { a: 'middle', s: 12, f: MUTE });
      /* the radiator across the front, hoses, belt */
      s += '<rect x="110" y="288" width="220" height="24" rx="3" fill="#3a3f5c" stroke="#6b72a8" stroke-width="2"/>';
      for (var k = 0; k < 21; k++) s += '<line x1="' + (118 + 10 * k) + '" y1="291" x2="' + (118 + 10 * k) + '" y2="309" stroke="#5a6080" stroke-width="1.5"/>';
      var P = [
        [0.3, 72, 140, '<rect x="26" y="110" width="80" height="52" rx="5" fill="#2f3350" stroke="#6b72a8" stroke-width="2"/><rect x="38" y="102" width="14" height="8" fill="#e8354b"/><rect x="80" y="102" width="14" height="8" fill="' + LITE + '"/>' + tx(45, 128, '+', { a: 'middle', s: 16, f: '#ff6b6b', w: 900 }) + tx(87, 128, '−', { a: 'middle', s: 16, w: 900 })],
        [0.75, 126, 258, '<path d="M147 240 A13 13 0 0 1 160 227 L270 224 A14 14 0 0 1 284 238 A14 14 0 0 1 270 252 L214 261 L160 253 A13 13 0 0 1 147 240 Z" fill="none" stroke="#15171f" stroke-width="6" stroke-linejoin="round"/>' +
          '<circle cx="160" cy="240" r="11" fill="' + STEEL + '"/><circle cx="214" cy="252" r="7" fill="' + STEEL + '"/><circle cx="270" cy="238" r="12" fill="' + STEEL + '"/><circle cx="160" cy="240" r="3" fill="#3a3f5c"/><circle cx="270" cy="238" r="3" fill="#3a3f5c"/>'],
        [1.2, 352, 272, '<path d="M296 200 C 336 206, 342 252, 316 288" fill="none" stroke="#15171f" stroke-width="11" stroke-linecap="round"/><path d="M296 200 C 336 206, 342 252, 316 288" fill="none" stroke="#2b2d3a" stroke-width="6"/>' +
          '<path d="M136 200 C 108 214, 108 258, 128 288" fill="none" stroke="#15171f" stroke-width="11" stroke-linecap="round"/><path d="M136 200 C 108 214, 108 258, 128 288" fill="none" stroke="#2b2d3a" stroke-width="6"/>'],
        [1.65, 248, 282, '<circle cx="220" cy="282" r="9" fill="' + LITE + '" stroke="#1b1d2a" stroke-width="2"/><circle cx="220" cy="282" r="3" fill="#5a6080"/>'],
        [2.1, 384, 184, '<rect x="360" y="152" width="48" height="56" rx="8" fill="rgba(255,140,190,.30)" stroke="#ff9ac4" stroke-width="2"/><rect x="363" y="176" width="42" height="29" rx="5" fill="#ff8fbf" opacity=".7"/><circle cx="384" cy="150" r="6" fill="#e9ecf8"/>'],
        [2.55, 172, 160, '<circle cx="172" cy="124" r="13" fill="#2b2d3a" stroke="#ffd34d" stroke-width="2.5"/>' + tx(172, 128, 'OIL', { a: 'middle', s: 9, f: '#ffd34d', w: 900 })],
        [3.0, 250, 160, '<line x1="272" y1="134" x2="272" y2="164" stroke="#ffd34d" stroke-width="3"/><circle cx="272" cy="126" r="8" fill="none" stroke="#ffd34d" stroke-width="4"/>'],
        [3.45, 334, 62, '<rect x="352" y="74" width="52" height="16" rx="3" fill="' + STEEL + '"/><rect x="358" y="52" width="40" height="22" rx="4" fill="rgba(255,201,74,.35)" stroke="' + LITE + '" stroke-width="2"/><rect x="370" y="44" width="16" height="8" rx="2" fill="#ffd34d"/><path d="M378 90 V104 H340" fill="none" stroke="' + STEEL + '" stroke-width="3"/>'],
        [3.9, 61, 270, '<rect x="26" y="236" width="70" height="56" rx="8" fill="rgba(124,184,255,.22)" stroke="#7cb8ff" stroke-width="2"/><rect x="29" y="258" width="64" height="31" rx="5" fill="#3d8bff" opacity=".55"/><circle cx="44" cy="234" r="8" fill="#3d8bff"/>']];
      var L = [['Battery', '+ and − posts'], ['Drive (accessory) belt', 'flat, ribbed; loose = squeal'], ['Coolant hoses', 'thick, round: engine ↔ radiator'], ['Radiator cap', 'NEVER open it hot: it sprays'],
        ['Coolant overflow tank', 'mix: 50/50 antifreeze + water'], ['Oil fill cap', 'pour new oil in here'], ['Oil dipstick', 'often yellow: checks the level'], ['Brake fluid reservoir', 'on the master cylinder'], ['Washer fluid tank', 'blue cap']];
      P.forEach(function (p, i) {
        s += g(A('exPop', 0.45, p[0]), p[3] + bd(p[1], p[2], i + 1));
        var y = 48 + 32 * i;
        s += g(A('exIn', 0.4, p[0]), bd(440, y - 5, i + 1) + tx(456, y, L[i][0], { s: 13, w: 800 }) + tx(456, y + 14, L[i][1], { s: 11, f: i === 3 ? '#ff8fab' : MUTE }));
      });
      return s;
    } });

  /* 44. Reading the brake fluid level (pics.js brake-low, brake-ok, brake-over; data2.js "The path, pedal to wheel") */
  X.push({ id: 'brakelevel', title: 'Reading the brake fluid level: MIN and MAX', units: ['vin', 'brakes'], dur: 4.6, w: 620, h: 330,
    match: /brake fluid level|level in the brake fluid|MIN (and|line)|MAX line|over-?fill/i,
    skip: null,
    lesson: null,
    cap: 'Read the brake fluid through the clear plastic of the reservoir, without opening it: an open cap lets in moist air, and brake fluid soaks up water. Between MIN and MAX is just right. Below MIN is low, which can mean worn pads or a leak: add the DOT fluid named on the cap and have the brakes checked. Above MAX is over-full: it can overflow when it warms up, and brake fluid eats paint.',
    art: function () {
      var s = '';
      s += g(A('exFade', 0.4, 0.2), '<ellipse cx="166" cy="24" rx="14" ry="8" fill="none" stroke="' + INK + '" stroke-width="2.5"/><circle cx="166" cy="24" r="4" fill="' + INK + '"/>' + tx(188, 29, 'Look through the clear plastic. Don’t open it.', { s: 15, w: 800 }));
      var T = [[110, 178, 'LOW', '#ff8fab', 'below the MIN line', 'worn pads or a leak:', 'add the DOT fluid on the cap', 0.6],
        [310, 126, 'JUST RIGHT', '#5fe0a0', 'between MIN and MAX', 'nothing to add', '', 1.8],
        [510, 76, 'OVER-FULL', YEL, 'above the MAX line', 'can overflow when warm;', 'brake fluid eats paint', 3.0]];
      T.forEach(function (p) {
        var cx = p[0], t = p[7];
        s += '<rect x="' + (cx - 20) + '" y="46" width="40" height="14" rx="3" fill="#ffd34d"/>';
        s += '<rect x="' + (cx - 60) + '" y="60" width="120" height="150" rx="12" fill="rgba(255,255,255,.06)" stroke="' + LITE + '" stroke-width="2"/>';
        s += '<rect x="' + (cx - 57) + '" y="' + p[1] + '" width="114" height="' + (207 - p[1]) + '" rx="8" fill="' + FLUID + '" opacity=".8"' + A('exScaleY', 1.0, t, { v: '--sy:0;--o:center bottom' }) + '/>';
        s += '<path d="M' + (cx - 60) + ' 92 H' + (cx + 20) + ' M' + (cx - 60) + ' 160 H' + (cx + 20) + '" stroke="' + INK + '" stroke-width="2" stroke-dasharray="6 4"/>';
        s += tx(cx + 54, 96, 'MAX', { a: 'end', s: 12, w: 900 }) + tx(cx + 54, 164, 'MIN', { a: 'end', s: 12, w: 900 });
        s += g(A('exPop', 0.45, t + 0.7), tx(cx, 236, p[2], { a: 'middle', s: 17, w: 900, f: p[3] }) + tx(cx, 256, p[4], { a: 'middle', s: 13, w: 800 }) +
          tx(cx, 276, p[5], { a: 'middle', s: 12, f: MUTE }) + (p[6] ? tx(cx, 292, p[6], { a: 'middle', s: 12, f: MUTE }) : ''));
      });
      s += g(A('exFade', 0.5, 4.1), tx(310, 320, 'An open cap lets in moist air, and brake fluid soaks up water.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 45. A hard stop (data2.js "Disc brakes": front 80%; "The path": proportioning valve; "How brakes stop a car" and "Types of brake systems": skids and ABS) */
  X.push({ id: 'hardstop', title: 'A hard stop: front brakes, skids, and ABS', units: ['brakes'], dur: 5.2, w: 640, h: 350,
    match: /80%|20%|front brakes do|rear (wheels|brakes) do|how much of the (stopping|braking)|proportioning|\bABS\b|skid|breaks friction|lose grip|stops (the car )?(the )?fastest|front and the rear/i,
    skip: null,
    lesson: null,
    cap: 'When you brake, the car’s weight shifts forward, so the front brakes do about 80% of the stopping and the rears about 20%. That is why the fronts are almost always disc brakes. The proportioning valve sends less pressure to the rear, so the back wheels don’t lock first. The fastest stop is a tire braking hard, just short of skidding. A locked, skidding tire stops slower and can’t steer. ABS keeps the tires near that point for you: the pedal buzzes or pulses, so keep a steady, firm foot on it and steer. Don’t pump the pedal; pumping is for cars without ABS.',
    art: function () {
      var s = '';
      /* the car dips its nose */
      s += '<line x1="20" y1="129" x2="300" y2="129" stroke="#4a5080" stroke-width="3"/>';
      s += '<g transform="rotate(2.5 150 126)">' + g(A('exRot', 0.6, 0.3, { v: '--r:-2.5deg;--tb:view-box;--o:150px 126px' }), '<g transform="translate(14 13) scale(.46)">' + SIDECAR + '</g>') + '</g>';
      s += g(A('exFade', 0.4, 0.8), arrow(120, 38, 236, 38, YEL, 4) + tx(178, 28, 'weight shifts forward', { a: 'middle', s: 13, f: YEL, w: 800 }));
      s += tx(298, 148, 'front →', { a: 'end', s: 12, f: MUTE });
      /* the two bars */
      s += tx(330, 58, 'Front', { s: 15, w: 800 }) + '<rect x="400" y="42" width="210" height="20" rx="6" fill="#2a2f55"/>';
      s += '<rect x="400" y="42" width="168" height="20" rx="6" fill="#4ab0f5"' + A('exScaleX', 0.8, 0.9, { v: '--sx:0;--o:left center' }) + '/>' + g(A('exFade', 0.3, 1.6), tx(574, 58, '80%', { s: 16, w: 900 }));
      s += tx(330, 112, 'Rear', { s: 15, w: 800 }) + '<rect x="400" y="96" width="210" height="20" rx="6" fill="#2a2f55"/>';
      s += '<rect x="400" y="96" width="42" height="20" rx="6" fill="#a685f2"' + A('exScaleX', 0.8, 0.9, { v: '--sx:0;--o:left center' }) + '/>' + g(A('exFade', 0.3, 1.6), tx(450, 112, '20%', { s: 16, w: 900 }));
      s += tx(330, 30, 'Share of the stopping', { s: 13, f: MUTE });
      s += g(A('exFade', 0.4, 1.8), tx(330, 140, 'So the fronts are almost always disc.', { s: 13, w: 800 }) + tx(330, 158, 'Proportioning valve: less to the rear,', { s: 12, f: MUTE }) + tx(330, 173, 'so the back wheels don’t lock first.', { s: 12, f: MUTE }));
      /* three panels: skid, just short of a skid, ABS */
      function tire(cx, cy) {
        var t = '<circle cx="' + cx + '" cy="' + cy + '" r="24" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="10" fill="' + STEEL + '"/>';
        for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; t += '<line x1="' + (cx + 11 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + 11 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + 22 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + 22 * Math.sin(a)).toFixed(1) + '" stroke="#5a6080" stroke-width="2"/>'; }
        return t;
      }
      var X0 = [14, 222, 430];
      X0.forEach(function (x0) { s += panel(x0, 184, 200, 158); });
      /* 1. locked */
      s += '<line x1="24" y1="284" x2="204" y2="284" stroke="#4a5080" stroke-width="2"/>';
      s += drawPath('M40 282 H96', '#05060c', 6, 0.9, 2.2);
      s += g(A('exMove', 0.9, 2.2, { v: '--dx:-50px', e: 'ease-out' }), tire(110, 258));
      s += tx(26, 206, 'Locked and skidding', { s: 14, w: 900, f: '#ff8fab' }) + g(A('exPop', 0.4, 3.0), check(196, 226, false));
      s += tx(26, 314, 'Stops slower', { s: 13 }) + tx(26, 332, 'and can’t steer', { s: 13 });
      /* 2. just short of a skid */
      s += '<line x1="232" y1="284" x2="412" y2="284" stroke="#4a5080" stroke-width="2"/>';
      s += g(A('exMove', 0.9, 2.2, { v: '--dx:-50px', e: 'ease-out' }), g(A('exSpin', 0.9, 2.2, { e: 'ease-out' }), tire(318, 258)));
      s += tx(234, 206, 'Just short of a skid', { s: 14, w: 900, f: '#5fe0a0' }) + g(A('exPop', 0.4, 3.2), check(404, 226, true));
      s += tx(234, 314, 'The most grip:', { s: 13 }) + tx(234, 332, 'the fastest stop', { s: 13, w: 800 });
      /* 3. ABS */
      s += tx(442, 206, 'ABS keeps it there', { s: 14, w: 900, f: YEL }) + tx(442, 224, 'The pedal buzzes or pulses.', { s: 12, f: MUTE });
      s += g(A('exBob', 0.14, 3.4, { n: 10, e: 'linear', v: '--dy:3px' }), '<line x1="600" y1="232" x2="590" y2="262" stroke="' + LITE + '" stroke-width="5" stroke-linecap="round"/><rect x="572" y="258" width="34" height="10" rx="3" fill="' + STEEL + '"/>');
      s += g(A('exPop', 0.4, 3.6), tx(442, 290, '✓ Keep a steady foot; steer', { s: 12, w: 800, f: '#5fe0a0' }));
      s += g(A('exPop', 0.4, 4.0), tx(442, 312, '✗ Don’t pump the pedal', { s: 12, w: 800, f: '#ff8fab' }) + tx(442, 328, 'pumping is for no-ABS cars', { s: 11, f: MUTE }));
      return s;
    } });

  /* 46. What the brake pedal tells you (data2.js "Symptoms") */
  X.push({ id: 'brakesym', title: 'What the brake pedal is telling you', units: ['brakes'], dur: 5.0, w: 640, h: 330,
    match: /\bsoft\b|sinks?\b|spongy|puls(e|es|ing|ation)|warped|uneven rotor|pulls? to one side/i,
    skip: /\bABS\b/,
    lesson: null,
    cap: 'A soft pedal that sinks toward the floor means air in the lines, low fluid, or a leak: air squeezes, but fluid doesn’t. A pulsing pedal means warped (uneven) rotors: the pads grab and let go as the rotor spins. If the car pulls to one side when you brake, a caliper on one side is stuck or leaking, so that side grabs harder. Squeal or grinding is the pads. A buzzing pedal in a hard stop is ABS, which is normal.',
    art: function () {
      var s = '', X0 = [14, 222, 430];
      X0.forEach(function (x0) { s += panel(x0, 14, 200, 268); });
      /* 1. soft, sinking pedal */
      var a = 14;
      s += tx(a + 100, 40, 'Soft, sinking pedal', { a: 'middle', s: 15, w: 900, f: '#ff8fab' });
      s += '<line x1="' + (a + 30) + '" y1="186" x2="' + (a + 170) + '" y2="186" stroke="#4a5080" stroke-width="3"/>' + tx(a + 168, 180, 'floor', { a: 'end', s: 11, f: MUTE });
      s += '<path d="M' + (a + 66) + ' 112 H' + (a + 134) + '" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="4 4"/>' + tx(a + 140, 116, 'normal', { s: 11, f: MUTE });
      s += '<rect x="' + (a + 96) + '" y="56" width="8" height="116" fill="' + LITE + '"' + A('exScaleY', 1.0, 0.4, { v: '--sy:.4;--o:center top', e: 'ease-in' }) + '/>';
      s += '<rect x="' + (a + 76) + '" y="170" width="48" height="12" rx="3" fill="' + STEEL + '"' + A('exMove', 1.0, 0.4, { v: '--dy:-70px', e: 'ease-in' }) + '/>';
      s += g(A('exPop', 0.4, 1.4), tx(a + 30, 166, 'sinks!', { s: 13, w: 900, f: '#ff8fab' }));
      s += '<rect x="' + (a + 20) + '" y="198" width="160" height="10" rx="3" fill="' + FLUID + '" opacity=".85"/>';
      [60, 110, 150].forEach(function (x, i) { s += '<circle cx="' + (a + x) + '" cy="203" r="4" fill="#ffffff"' + A('exPop', 0.4, 0.6 + i * 0.2) + '/>'; });
      s += tx(a + 100, 228, 'Air in the lines,', { a: 'middle', s: 14, w: 900 }) + tx(a + 100, 246, 'low fluid, or a leak', { a: 'middle', s: 14, w: 900 }) + tx(a + 100, 268, 'Air squeezes; fluid doesn’t.', { a: 'middle', s: 12, f: MUTE });
      /* 2. pulsing pedal */
      var b = 222, rd = '';
      s += tx(b + 100, 40, 'Pulsing pedal', { a: 'middle', s: 15, w: 900, f: YEL });
      for (var k = 0; k <= 72; k++) { var an = k * 5 * Math.PI / 180, r = 46 + 4 * Math.sin(an * 3); rd += (k ? 'L' : 'M') + (b + 72 + r * Math.cos(an)).toFixed(1) + ' ' + (120 + r * Math.sin(an)).toFixed(1); }
      s += g(A('exSpin', 0.8, 0.6, { n: 4, e: 'linear', v: '--tb:view-box;--o:' + (b + 72) + 'px 120px' }), '<path d="' + rd + 'Z" fill="#b8bfd0" stroke="#e9ecf8" stroke-width="2"/><circle cx="' + (b + 72) + '" cy="120" r="16" fill="#5a6080"/><circle cx="' + (b + 72) + '" cy="96" r="4" fill="#5a6080"/>');
      s += g(A('exBob', 0.16, 0.6, { n: 18, e: 'linear', v: '--dy:5px' }), '<line x1="' + (b + 170) + '" y1="70" x2="' + (b + 166) + '" y2="150" stroke="' + LITE + '" stroke-width="5" stroke-linecap="round"/><rect x="' + (b + 148) + '" y="146" width="36" height="11" rx="3" fill="' + STEEL + '"/>');
      s += tx(b + 72, 186, 'uneven rotor', { a: 'middle', s: 11, f: MUTE });
      s += tx(b + 100, 228, 'Warped (uneven)', { a: 'middle', s: 14, w: 900 }) + tx(b + 100, 246, 'rotors', { a: 'middle', s: 14, w: 900 }) + tx(b + 100, 268, 'The pads grab and let go.', { a: 'middle', s: 12, f: MUTE });
      /* 3. pulls to one side */
      var c = 430, cx = c + 100;
      s += tx(cx, 40, 'Pulls to one side', { a: 'middle', s: 15, w: 900, f: '#7cc8ff' });
      s += drawPath('M' + cx + ' 204 C ' + cx + ' 160, ' + (cx - 6) + ' 120, ' + (cx - 40) + ' 70', '#7cc8ff', 2.5, 1.0, 2.6);
      var car = '<rect x="' + (cx - 20) + '" y="96" width="40" height="76" rx="10" fill="#a685f2"/><rect x="' + (cx - 14) + '" y="108" width="28" height="16" rx="3" fill="#1b1e3a"/>' +
        '<rect x="' + (cx - 28) + '" y="104" width="8" height="18" rx="2" fill="#23253a"/><rect x="' + (cx + 20) + '" y="104" width="8" height="18" rx="2" fill="#23253a"/>' +
        '<rect x="' + (cx - 28) + '" y="146" width="8" height="18" rx="2" fill="#23253a"/><rect x="' + (cx + 20) + '" y="146" width="8" height="18" rx="2" fill="#23253a"/>' +
        '<rect x="' + (cx - 33) + '" y="106" width="6" height="12" rx="2" fill="#ff5a6e"' + A('exFlash', 1.0, 2.8) + '/>';
      s += '<g transform="rotate(-16 ' + cx + ' 134)">' + g(A('exRot', 1.0, 2.6, { v: '--r:16deg;--tb:view-box;--o:' + cx + 'px 134px', e: 'ease-in-out' }), car) + '</g>';
      s += g(A('exPop', 0.4, 3.4), tx(c + 14, 92, 'stuck', { s: 11, f: '#ff8fab', w: 800 }));
      s += tx(cx, 228, 'A stuck or leaking', { a: 'middle', s: 14, w: 900 }) + tx(cx, 246, 'caliper on one side', { a: 'middle', s: 14, w: 900 }) + tx(cx, 268, 'That side grabs harder.', { a: 'middle', s: 12, f: MUTE });
      s += g(A('exFade', 0.5, 4.2), tx(320, 310, 'Squeal or grinding = the pads. A buzzing pedal in a hard stop = ABS, which is normal.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 47. Kinds of brake systems (data2.js "How brakes stop a car", "The path, pedal to wheel", "Types of brake systems") */
  X.push({ id: 'brakehist', title: 'Rods, hydraulics, air brakes, and the parking brake', units: ['brakes'], dur: 5.0, w: 640, h: 350,
    match: /\brods?\b|levers?\b|pneumatic|compressed air|air brakes|\bsemi|flexible hose|steel line|parking|emergency\) brake|mechanical cable/i,
    skip: null,
    lesson: /Types of brake systems/i,
    cap: 'The first brakes used rods and levers. The parts rusted and stuck, bent, flexed, and stretched, and it was hard to make the push change direction. Hydraulics fixed all of that: brake fluid can’t be squeezed, so the push goes through steel lines along the body and a flexible rubber hose at each wheel, so the wheel can move and steer. Big semi trucks use air brakes (pneumatics: compressed air). For your class: the parking (emergency) brake is mechanical: a cable, so it works even if the hydraulics fail. On a real car: many newer cars have an electronic parking brake, a button with a small motor at each rear brake.',
    art: function () {
      var s = '', C = [['Rods and levers', 'the first brakes', MUTE], ['Hydraulics', 'cars: brake fluid', '#4ab0f5'], ['Air brakes', 'big semi trucks', '#5fe0a0'], ['Parking brake', 'the emergency brake', YEL]];
      C.forEach(function (c, i) {
        var x0 = 14 + 156 * i, t = 0.3 + i * 1.1;
        s += panel(x0, 14, 150, 296, i ? c[2] : '#353a62');
        s += g(A('exPop', 0.45, t), tx(x0 + 75, 40, c[0], { a: 'middle', s: 15, w: 900, f: c[2] === MUTE ? INK : c[2] }) + tx(x0 + 75, 58, c[1], { a: 'middle', s: 12, f: MUTE }));
      });
      /* 1. rods: they rust, stick, and bend */
      var a = 14;
      s += '<line x1="' + (a + 24) + '" y1="76" x2="' + (a + 32) + '" y2="150" stroke="' + LITE + '" stroke-width="5" stroke-linecap="round"/><rect x="' + (a + 18) + '" y="146" width="26" height="9" rx="2" fill="' + STEEL + '"/>';
      s += '<path d="M' + (a + 30) + ' 112 H' + (a + 84) + ' L' + (a + 98) + ' 126 L' + (a + 112) + ' 118" fill="none" stroke="' + STEEL + '" stroke-width="4" stroke-linejoin="round"/><circle cx="' + (a + 84) + '" cy="112" r="4" fill="' + LITE + '"/>';
      s += '<circle cx="' + (a + 124) + '" cy="132" r="16" fill="none" stroke="' + STEEL + '" stroke-width="5"/><line x1="' + (a + 112) + '" y1="118" x2="' + (a + 118) + '" y2="122" stroke="' + STEEL + '" stroke-width="4"/>';
      [[48, 112], [66, 111], [92, 122], [104, 121], [118, 142]].forEach(function (p, k) { s += '<circle cx="' + (a + p[0]) + '" cy="' + p[1] + '" r="3.5" fill="#b5652e"' + A('exPop', 0.3, 0.6 + k * 0.12) + '/>'; });
      s += g(A('exPop', 0.4, 1.2), check(a + 130, 84, false));
      s += g(A('exIn', 0.4, 0.8), tx(a + 10, 196, 'Rusted and stuck', { s: 12 }) + tx(a + 10, 216, 'Bent, flexed,', { s: 12 }) + tx(a + 10, 232, 'and stretched', { s: 12 }) + tx(a + 10, 252, 'Hard to make the', { s: 12 }) + tx(a + 10, 268, 'push turn corners', { s: 12 }));
      /* 2. hydraulics: steel line, then a rubber hose at the wheel */
      var b = 170;
      s += '<rect x="' + (b + 10) + '" y="82" width="34" height="18" rx="3" fill="' + STEEL + '"/>' + '<path d="M' + (b + 44) + ' 91 H' + (b + 92) + '" stroke="' + STEEL + '" stroke-width="5"/>';
      s += drawPath('M' + (b + 44) + ' 91 H' + (b + 92), FLUID, 2.5, 0.6, 1.5);
      s += g(A('exSweep', 0.9, 2.0, { n: 2, e: 'ease-in-out', v: '--r:8deg;--tb:view-box;--o:' + (b + 92) + 'px 91px' }), '<path d="M' + (b + 92) + ' 91 C ' + (b + 108) + ' 91, ' + (b + 110) + ' 114, ' + (b + 120) + ' 120" fill="none" stroke="#2b2d3a" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="' + (b + 124) + '" cy="136" r="18" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + (b + 124) + '" cy="136" r="7" fill="' + STEEL + '"/>');
      s += tx(b + 66, 80, 'steel line', { a: 'middle', s: 10, f: MUTE }) + tx(b + 82, 168, 'rubber hose', { a: 'middle', s: 10, f: MUTE });
      s += g(A('exIn', 0.4, 1.9), tx(b + 10, 196, 'Fluid can’t be', { s: 12 }) + tx(b + 10, 212, 'squeezed.', { s: 12 }) + tx(b + 10, 232, 'Steel lines on', { s: 12 }) + tx(b + 10, 248, 'the body; a rubber', { s: 12 }) +
        tx(b + 10, 264, 'hose at each wheel,', { s: 12 }) + tx(b + 10, 280, 'so it can move', { s: 12, w: 800 }) + tx(b + 10, 296, 'and steer', { s: 12, w: 800 }));
      /* 3. air brakes */
      var c = 326;
      s += '<rect x="' + (c + 10) + '" y="80" width="80" height="44" rx="3" fill="#3a3f5c"/><path d="M' + (c + 92) + ' 124 V96 Q' + (c + 92) + ' 90 ' + (c + 98) + ' 90 H' + (c + 118) + ' L' + (c + 132) + ' 106 V124 Z" fill="#4ab0a0"/><path d="M' + (c + 100) + ' 95 H' + (c + 116) + ' L' + (c + 126) + ' 106 H' + (c + 100) + ' Z" fill="#1b1e3a"/>';
      [[28, 128], [72, 128], [118, 128]].forEach(function (w) { s += '<circle cx="' + (c + w[0]) + '" cy="' + w[1] + '" r="9" fill="#23253a" stroke="#4a5080" stroke-width="2"/>'; });
      s += '<rect x="' + (c + 36) + '" y="146" width="60" height="16" rx="8" fill="#5fe0a0"/>' + tx(c + 66, 158, 'AIR', { a: 'middle', s: 10, w: 900, f: '#06240f' });
      s += '<path d="M' + (c + 36) + ' 154 H' + (c + 28) + ' V138 M' + (c + 96) + ' 154 H' + (c + 118) + ' V138" fill="none" stroke="#5fe0a0" stroke-width="2.5" stroke-dasharray="4 4"' + A('exFlow', 0.4, 2.6, { n: 5, e: 'linear', v: '--fl:8' }) + '/>';
      s += g(A('exIn', 0.4, 3.0), tx(c + 10, 196, 'Pneumatics:', { s: 12, w: 800 }) + tx(c + 10, 212, 'compressed air', { s: 12 }) + tx(c + 10, 228, 'applies the brakes.', { s: 12 }) + tx(c + 10, 252, 'Cars use fluid', { s: 12, f: MUTE }) + tx(c + 10, 268, '(hydraulics).', { s: 12, f: MUTE }));
      /* 4. parking brake: a lever and a cable */
      var d = 482;
      s += '<g transform="rotate(-28 ' + (d + 30) + ' 140)">' + g(A('exRot', 0.6, 3.6, { v: '--r:28deg;--tb:view-box;--o:' + (d + 30) + 'px 140px' }), '<line x1="' + (d + 30) + '" y1="140" x2="' + (d + 30) + '" y2="86" stroke="' + LITE + '" stroke-width="6" stroke-linecap="round"/><rect x="' + (d + 24) + '" y="80" width="12" height="20" rx="4" fill="#2b2d3a"/>') + '</g>';
      s += '<circle cx="' + (d + 30) + '" cy="140" r="5" fill="' + STEEL + '"/><circle cx="' + (d + 122) + '" cy="126" r="18" fill="none" stroke="' + STEEL + '" stroke-width="5"/>';
      s += drawPath('M' + (d + 34) + ' 142 C ' + (d + 70) + ' 158, ' + (d + 100) + ' 158, ' + (d + 116) + ' 138', LITE, 2.5, 0.6, 3.8);
      s += tx(d + 80, 168, 'cable', { a: 'middle', s: 10, f: MUTE });
      s += g(A('exIn', 0.4, 4.1), tx(d + 10, 196, 'Class: mechanical,', { s: 12, f: YEL, w: 800 }) + tx(d + 10, 212, 'a cable. It works', { s: 12 }) + tx(d + 10, 228, 'even if the', { s: 12 }) + tx(d + 10, 244, 'hydraulics fail.', { s: 12 }) +
        tx(d + 10, 266, 'Real car: many newer', { s: 11, f: MUTE }) + tx(d + 10, 280, 'cars use a button and', { s: 11, f: MUTE }) + tx(d + 10, 294, 'a motor at each rear.', { s: 11, f: MUTE }));
      s += g(A('exFade', 0.5, 4.5), tx(320, 334, 'Hydraulics fixed the rod problems. Semis use air; the parking brake uses a cable.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 48. Tire rotation patterns (data2.js "Rotation and repair") */
  X.push({ id: 'rotation', title: 'Tire rotation patterns', units: ['tires'], dur: 5.0, w: 640, h: 330,
    match: /rotat(e|ed|ion)|directional|(two|2) new tires/i,
    skip: null,
    lesson: null,
    cap: 'Rotate tires so they wear evenly. Front-wheel drive: the fronts go straight back, and the rears cross to the front. Rear-wheel drive or 4WD: the rears go straight forward, and the fronts cross to the back. Directional tires go front to back on the same side only, so they keep rolling the same way. If you buy only two new tires, put them on the rear: better grip in back keeps the car from spinning out in the wet. Your slides say rotate about every 10,000 miles; many owner’s manuals say every 5,000 to 7,500.',
    art: function () {
      var s = '', GR = '#5fe0a0', CR = YEL;
      var C = [['Front-wheel drive', 'Fronts: straight back', 'Rears: cross forward'], ['Rear-wheel or 4WD', 'Rears: straight forward', 'Fronts: cross back'], ['Directional tires', 'Front to back,', 'same side only'], ['Only 2 new tires?', 'They go on the REAR,', 'so the back won’t spin']];
      C.forEach(function (c, i) {
        var x0 = 14 + 156 * i, t = 0.3 + i * 1.1, newT = i === 3;
        s += panel(x0, 14, 150, 268);
        s += tx(x0 + 75, 36, 'FRONT ↑', { a: 'middle', s: 11, f: MUTE, w: 800 });
        s += '<rect x="' + (x0 + 50) + '" y="54" width="50" height="120" rx="14" fill="#2a2f55" stroke="#4a5080" stroke-width="2"/>';
        [[34, 66], [102, 66], [34, 134], [102, 134]].forEach(function (p, k) {
          var nw = newT && k > 1;
          s += '<rect x="' + (x0 + p[0]) + '" y="' + p[1] + '" width="14" height="28" rx="3" fill="' + (newT ? (nw ? '#23253a' : '#5a5f78') : '#23253a') + '" stroke="' + (nw ? GR : '#4a5080') + '" stroke-width="2"' + (nw ? A('exMove', 0.6, t + 0.2, { v: '--dy:40px' }) : '') + '/>';
        });
        var LF = [x0 + 41, 80], RF = [x0 + 109, 80], LR = [x0 + 41, 148], RR = [x0 + 109, 148];
        if (i === 0) s += g(A('exFade', 0.4, t + 0.2), arrow(x0 + 24, 84, x0 + 24, 144, GR, 3) + arrow(x0 + 126, 84, x0 + 126, 144, GR, 3)) +
          g(A('exFade', 0.4, t + 0.6), arrow(LR[0] + 8, LR[1] - 8, RF[0] - 8, RF[1] + 8, CR, 3) + arrow(RR[0] - 8, RR[1] - 8, LF[0] + 8, LF[1] + 8, CR, 3));
        if (i === 1) s += g(A('exFade', 0.4, t + 0.2), arrow(x0 + 24, 144, x0 + 24, 84, GR, 3) + arrow(x0 + 126, 144, x0 + 126, 84, GR, 3)) +
          g(A('exFade', 0.4, t + 0.6), arrow(LF[0] + 8, LF[1] + 8, RR[0] - 8, RR[1] - 8, CR, 3) + arrow(RF[0] - 8, RF[1] + 8, LR[0] + 8, LR[1] - 8, CR, 3));
        if (i === 2) s += g(A('exFade', 0.4, t + 0.3), arrow(x0 + 24, 100, x0 + 24, 144, GR, 3) + arrow(x0 + 24, 128, x0 + 24, 84, GR, 3) + arrow(x0 + 126, 100, x0 + 126, 144, GR, 3) + arrow(x0 + 126, 128, x0 + 126, 84, GR, 3)) +
          g(A('exFade', 0.4, t + 0.3), tx(x0 + 75, 194, 'arrows on the sidewall', { a: 'middle', s: 10, f: MUTE }));
        if (newT) s += g(A('exPop', 0.4, t + 0.8), tx(x0 + 75, 194, 'NEW tires in back', { a: 'middle', s: 11, f: GR, w: 800 }) + check(x0 + 134, 152, true));
        s += g(A('exPop', 0.45, t + 0.7), tx(x0 + 75, 218, c[0], { a: 'middle', s: 13, w: 900 }) + tx(x0 + 75, 240, c[1], { a: 'middle', s: 12, f: newT ? GR : INK, w: newT ? 800 : 700 }) + tx(x0 + 75, 258, c[2], { a: 'middle', s: 12 }));
      });
      s += g(A('exFade', 0.5, 4.6), tx(320, 304, 'Rotate tires so they wear evenly.', { a: 'middle', s: 14, f: YEL, w: 800 }) + tx(320, 322, 'Your slides: about every 10,000 miles. Many owner’s manuals: every 5,000–7,500.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 49. The DOT date code (data2.js "Reading the sidewall": the last 4 digits) */
  X.push({ id: 'dotdate', title: 'The DOT code: the week and year it was made', units: ['tires'], dur: 4.2, w: 620, h: 310,
    match: /DOT code/i,
    skip: null,
    lesson: null,
    cap: 'The last 4 digits of the DOT code on the sidewall tell when the tire was made: the week first, then the year. 4523 means the 45th week of 2023 (early November). It is a week number, not a month and day, and it is when the tire was made, not sold. Tires get old even when they sit unused. For your class: watch out for tires over about 5 to 6 years old. On a real car: NHTSA says some carmakers recommend replacing tires at 6 years, and tire makers like Michelin say to have them checked every year after 5 and replace them by 10.',
    art: function () {
      var s = '', BL = '#4ab0f5';
      s += '<rect x="20" y="22" width="580" height="78" rx="14" fill="#23253a" stroke="#4a5080" stroke-width="2"/>' + tx(32, 40, 'tire sidewall', { s: 11, f: MUTE });
      s += tx(44, 78, 'DOT U2LL LMLR', { s: 30, w: 900, f: '#8d94a8', m: 1 });
      s += '<text x="448" y="78" font-size="30" font-weight="900" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace"><tspan fill="' + BL + '">45</tspan><tspan fill="' + YEL + '">23</tspan></text>';
      s += g(A('exPop', 0.45, 0.5), '<rect x="398" y="44" width="100" height="46" rx="8" fill="none" stroke="' + INK + '" stroke-width="3"/>' + tx(448, 116, 'the last 4 digits', { a: 'middle', s: 12, f: MUTE }));
      s += g(A('exFade', 0.4, 1.1), arrow(430, 122, 230, 146, BL, 3) + arrow(470, 122, 400, 146, YEL, 3));
      s += g(A('exPop', 0.5, 1.4), '<rect x="160" y="150" width="140" height="70" rx="12" fill="rgba(74,176,245,.16)" stroke="' + BL + '" stroke-width="3"/>' + tx(230, 202, '45', { a: 'middle', s: 46, w: 900, m: 1, f: BL }) + tx(230, 240, 'the 45th WEEK', { a: 'middle', s: 15, w: 900, f: BL }));
      s += g(A('exPop', 0.5, 2.2), '<rect x="330" y="150" width="140" height="70" rx="12" fill="rgba(245,197,55,.16)" stroke="' + YEL + '" stroke-width="3"/>' + tx(400, 202, '23', { a: 'middle', s: 46, w: 900, m: 1, f: YEL }) + tx(400, 240, 'the YEAR 2023', { a: 'middle', s: 15, w: 900, f: YEL }));
      s += g(A('exFade', 0.5, 3.0), tx(310, 268, 'Made in the 45th week of 2023 (early November): MADE, not sold.', { a: 'middle', s: 15, w: 800 }) +
        tx(310, 292, 'A week number, not a month and day. Watch out for tires over about 5–6 years old.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* 50. How tires and wheels are built (data2.js "How tires are built", "Rotation and repair": sidewall repairs) */
  X.push({ id: 'tirebuild', title: 'Bias vs. radial, the safety bead, and steel wheels', units: ['tires'], dur: 5.4, w: 640, h: 360,
    match: /\bbias\b|safety (bead|hump)|drop center|steel (wheels|rims)|stamped|sidewall.{0,40}(repair|fix|plug)|(repair|fix|plug).{0,40}sidewall/i,
    skip: null,
    lesson: /How tires are built/i,
    cap: 'Bias-ply tires (old) have cords that cross at an angle. Radial tires (today) have cords that run straight across, with steel belts under the tread. Never mix bias-ply and radial tires on the same car: they grip and steer differently. On the rim, the safety bead (safety hump) keeps the tire’s bead on its seat, so it doesn’t fall into the drop center if the tire goes flat. Repairs are for the tread only, a hole up to 1/4 inch. Never repair the sidewall: it flexes too much. Steel wheels are stamped steel pieces welded together; alloy wheels are cast or forged.',
    art: function () {
      var s = '', COR = '#d08a52', COR2 = '#e9b77a', k;
      /* left: how the cords run */
      s += tx(160, 28, 'How the cords run', { a: 'middle', s: 15, w: 800 });
      s += '<rect x="26" y="40" width="120" height="96" rx="6" fill="#2b2e40"/><rect x="166" y="40" width="120" height="96" rx="6" fill="#2b2e40"/>';
      var bias1 = '', bias2 = '', rad = '', belt = '';
      for (k = -8; k < 14; k++) { bias1 += clipLine(26 + k * 12, 40, 26 + k * 12 + 68, 136, 26, 40, 120, 96, COR, 2.5); bias2 += clipLine(26 + k * 12 + 68, 40, 26 + k * 12, 136, 26, 40, 120, 96, COR2, 2.5); }
      for (k = 0; k < 8; k++) rad += '<line x1="166" y1="' + (46 + k * 12) + '" x2="286" y2="' + (46 + k * 12) + '" stroke="' + COR + '" stroke-width="2.5"/>';
      for (k = -12; k < 14; k++) belt += clipLine(176 + k * 9, 52, 176 + k * 9 + 26, 124, 176, 52, 100, 72, '#d6dae8', 1.5);
      s += g(A('exFade', 0.5, 0.4), bias1) + g(A('exFade', 0.5, 0.8), bias2);
      s += g(A('exFade', 0.5, 1.4), rad) + g(A('exFade', 0.5, 2.0), '<rect x="176" y="52" width="100" height="72" rx="4" fill="rgba(141,148,168,.35)" stroke="#d6dae8" stroke-width="1.5"/>' + belt);
      s += tx(86, 156, 'Bias-ply (old)', { a: 'middle', s: 14, w: 900 }) + tx(86, 172, 'cords cross at an angle', { a: 'middle', s: 11, f: MUTE });
      s += tx(226, 156, 'Radial (today)', { a: 'middle', s: 14, w: 900 }) + tx(226, 172, 'cords straight across,', { a: 'middle', s: 11, f: MUTE }) + tx(226, 186, 'steel belts under the tread', { a: 'middle', s: 11, f: MUTE });
      s += g(A('exPop', 0.45, 2.4), tx(160, 216, '✗ Never mix bias-ply and', { a: 'middle', s: 14, w: 900, f: '#ff8fab' }) + tx(160, 234, 'radial tires on one car.', { a: 'middle', s: 14, w: 900, f: '#ff8fab' }) + tx(160, 252, 'They grip and steer differently.', { a: 'middle', s: 12, f: MUTE }));
      /* steel wheels: two stamped pieces, welded */
      s += tx(20, 298, 'Steel wheels: stamped steel', { s: 13, w: 800 }) + tx(20, 314, 'pieces, welded together.', { s: 13 }) + tx(20, 334, 'Alloy wheels: cast or forged.', { s: 12, f: MUTE });
      s += '<circle cx="262" cy="314" r="26" fill="none" stroke="' + STEEL + '" stroke-width="7"/>';
      s += g(A('exMove', 0.6, 3.0, { v: '--dx:-40px' }), '<circle cx="262" cy="314" r="17" fill="#6b7088" stroke="' + LITE + '" stroke-width="2"/><circle cx="262" cy="314" r="5" fill="#2b2d3a"/>');
      s += '<g opacity="1"' + A('exFlash', 0.8, 3.6) + '><polygon points="286,292 290,302 300,298 293,306 302,312 291,312 293,322 286,314 280,322 280,312 270,312 279,306 272,298 282,302" fill="#ffe14d"/></g>';
      /* right: the tire on the rim, cut open */
      s += '<line x1="316" y1="14" x2="316" y2="346" stroke="#353a62" stroke-width="2"/>';
      s += tx(478, 28, 'Tire on the rim, cut open', { a: 'middle', s: 15, w: 800 });
      s += '<path d="M366 226 C 336 180, 338 112, 392 88 H548 C 602 112, 604 180, 574 226" fill="none" stroke="#3a3f5c" stroke-width="16" stroke-linecap="round"/>';
      s += '<rect x="392" y="70" width="156" height="20" rx="4" fill="#2b2e40"/>';
      for (k = 0; k < 6; k++) s += '<rect x="' + (404 + k * 24) + '" y="70" width="6" height="10" fill="#0e1124"/>';
      s += '<path d="M400 102 H540" stroke="#d6dae8" stroke-width="3" stroke-dasharray="6 3"/>';
      s += '<path d="M352 194 V232 H392 Q399 220 406 232 H424 L436 266 H504 L516 232 H534 Q541 220 548 232 H588 V194" fill="none" stroke="' + STEEL + '" stroke-width="7" stroke-linejoin="round"/>';
      s += '<circle cx="574" cy="226" r="7" fill="' + LITE + '" stroke="#1b1d2a" stroke-width="1.5"/>';
      s += g(A('exShuttle', 0.7, 3.2, { n: 2, e: 'ease-in-out', v: '--dx:24px' }), '<circle cx="366" cy="226" r="7" fill="' + LITE + '" stroke="#1b1d2a" stroke-width="1.5"/>');
      s += g(A('exPop', 0.4, 0.6), tx(470, 62, 'Tread', { a: 'middle', s: 13, w: 800 }) + tx(470, 120, 'steel belts', { a: 'middle', s: 11, f: MUTE }));
      s += g(A('exPop', 0.4, 1.0), tx(372, 160, 'Sidewall', { s: 12, w: 800 }));
      s += g(A('exPop', 0.4, 1.4), tx(340, 254, 'Bead', { s: 12, w: 800 }) + tx(470, 258, 'Drop center', { a: 'middle', s: 11, f: MUTE }));
      s += g(A('exPop', 0.4, 2.8), '<line x1="541" y1="226" x2="556" y2="244" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>' + tx(538, 258, 'Safety hump', { s: 12, w: 800, f: YEL }));
      s += g(A('exFade', 0.5, 4.2), tx(330, 294, 'Flat? The safety hump keeps the bead', { s: 13, f: YEL, w: 800 }) + tx(330, 310, 'on its seat, out of the drop center.', { s: 13, f: YEL, w: 800 }) +
        tx(330, 332, 'Repairs: the tread only, up to 1/4 inch.', { s: 12 }) + tx(330, 348, 'Never the sidewall: it flexes too much.', { s: 12, f: '#ff8fab', w: 800 }));
      return s;
    } });

  /* 51. The tire balancer (data2.js "In the lab", finalstyle.js "In your LTHS lab"; data1.js "Other roadside problems": shaking) */
  X.push({ id: 'balancer', title: 'The tire balancer: the arm, the calipers, and the weights', units: ['tires', 'road'], dur: 5.4, w: 640, h: 340,
    match: /balanc|pull-?out arm|width calipers|alligator/i,
    skip: null,
    lesson: /In the lab/i,
    cap: 'On the balancer: take off the old weights, center the wheel with the right cone, and measure. The pull-out arm measures how far the rim sits from the machine (and on many machines, the rim size). For your class: the rim width is measured with the balancer’s width calipers, the jaw-shaped gauge with numbers, and then you type it in. On a real car: some newer machines measure the width by themselves. Spin it, add weights where it shows, and spin again until it reads 0 and 0. A tire out of balance makes the car shake, more as the speed goes up.',
    art: function () {
      var s = '';
      /* machine and screen */
      s += '<rect x="24" y="130" width="126" height="170" rx="8" fill="#3a3f5c" stroke="#6b72a8" stroke-width="2"/><line x1="10" y1="302" x2="360" y2="302" stroke="#4a5080" stroke-width="3"/>';
      s += '<rect x="34" y="140" width="106" height="44" rx="5" fill="#0e1124" stroke="' + LITE + '" stroke-width="1.5"/>';
      s += '<g opacity="0"' + A('exOut', 0.3, 4.4) + '>' + tx(60, 168, '0.50', { a: 'middle', s: 15, w: 900, m: 1, f: '#ff8fab' }) + tx(114, 168, '0.25', { a: 'middle', s: 15, w: 900, m: 1, f: '#ff8fab' }) + '</g>';
      s += g(A('exFade', 0.3, 4.4), tx(60, 168, '0.00', { a: 'middle', s: 15, w: 900, m: 1, f: '#5fe0a0' }) + tx(114, 168, '0.00', { a: 'middle', s: 15, w: 900, m: 1, f: '#5fe0a0' }));
      /* shaft, cone, wheel (seen from its edge) */
      s += '<rect x="150" y="176" width="200" height="10" fill="' + STEEL + '"/><polygon points="270,170 288,162 288,200 270,192" fill="#6b72a8"/>';
      s += '<rect x="276" y="70" width="76" height="222" rx="24" fill="#23253a" stroke="#4a5080" stroke-width="2"/><rect x="288" y="112" width="52" height="138" rx="4" fill="' + STEEL + '"/>';
      s += '<line x1="314" y1="74" x2="314" y2="288" stroke="#3a3f5c" stroke-width="4" stroke-dasharray="10 10"' + A('exFlow', 0.25, 2.8, { n: 4, e: 'linear', v: '--fl:20' }) + '/>';
      s += g(A('exPop', 0.4, 3.8), '<rect x="286" y="104" width="8" height="10" rx="2" fill="#e9ecf8"/><rect x="334" y="250" width="8" height="10" rx="2" fill="#e9ecf8"/>');
      /* 1. the pull-out arm */
      s += '<rect x="150" y="232" width="138" height="8" rx="3" fill="#ffd34d"' + A('exScaleX', 0.7, 1.0, { v: '--sx:.08;--o:left center' }) + '/>';
      s += g(A('exFade', 0.3, 1.6), arrow(160, 252, 286, 252, '#ffd34d', 2) + arrow(276, 252, 152, 252, '#ffd34d', 2));
      s += g(A('exPop', 0.4, 1.6), tx(156, 270, '1 Pull-out arm', { s: 13, w: 800, f: '#ffd34d' }) + tx(156, 285, 'how far the rim sits', { s: 11 }) + tx(156, 298, 'from the machine', { s: 11 }));
      /* 2. the width calipers (jaws on the rim's two edges) */
      s += '<rect x="270" y="44" width="88" height="10" rx="3" fill="#2b2d3a" stroke="' + LITE + '" stroke-width="1.5"/>';
      for (var k = 0; k < 9; k++) s += '<line x1="' + (276 + k * 10) + '" y1="45" x2="' + (276 + k * 10) + '" y2="' + (k % 2 ? 49 : 52) + '" stroke="' + LITE + '" stroke-width="1"/>';
      s += g(A('exMove', 0.6, 2.0, { v: '--dx:-14px' }), '<path d="M282 54 V108 L288 112 V54 Z" fill="#2b2d3a" stroke="' + LITE + '" stroke-width="1.5"/>');
      s += g(A('exMove', 0.6, 2.0, { v: '--dx:14px' }), '<path d="M346 54 V108 L340 112 V54 Z" fill="#2b2d3a" stroke="' + LITE + '" stroke-width="1.5"/>');
      s += g(A('exPop', 0.4, 2.4), tx(30, 60, '2 Width calipers', { s: 13, w: 800, f: '#7cc8ff' }) + tx(30, 76, 'measure the rim width,', { s: 11 }) + tx(30, 90, 'then you type it in', { s: 11 }) + '<line x1="160" y1="66" x2="266" y2="56" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>');
      /* the steps */
      var ST = [['Old weights off', 0.3], ['Center it with the right cone', 0.6], ['Measure: arm and calipers', 1.0], ['Spin it', 2.8], ['Add weights where it shows', 3.8], ['Re-spin until it reads 0 and 0', 4.4]];
      ST.forEach(function (p, i) { s += lab(372, 40 + 30 * i, i + 1, p[0], p[1], { s: 13 }); });
      s += g(A('exFade', 0.5, 4.6), tx(372, 228, 'Class: measure the rim WIDTH', { s: 14, f: YEL, w: 800 }) + tx(372, 246, 'with the width calipers.', { s: 14, f: YEL, w: 800 }) +
        tx(372, 266, 'Some newer machines measure', { s: 12, f: MUTE }) + tx(372, 281, 'the width by themselves.', { s: 12, f: MUTE }) +
        tx(372, 308, 'Out of balance? The car shakes,', { s: 13 }) + tx(372, 325, 'more as the speed goes up.', { s: 13 }));
      return s;
    } });

  /* 52. The market and where to buy (data2.js "Money and the market", "Where to buy, how to sell") */
  X.push({ id: 'market', title: 'Supply and demand, and dealer vs. private seller', units: ['usedcar'], dur: 5.4, w: 640, h: 352,
    match: /supply|demand|more buyers|more cars (for sale )?than|buyers than|pricier|keeps? its value|private seller|safe public place|meet someone/i,
    skip: null,
    lesson: /Money and the market|Where to buy/i,
    cap: 'Supply and demand: more buyers than cars means prices go up. Lots of cars and few buyers means prices go down. Used cars often cost more in a big city because more people want to buy (more demand). Models known for reliability keep their value best. A dealer usually costs more but has more paperwork and protection, sometimes a warranty or certified pre-owned. A private seller is often cheaper and knows the car’s history, but sells it “as is,” with no warranty. Selling your car? Meet the buyer in a safe public place.',
    art: function () {
      var s = '', SH = ['#3d6fb8', '#d8344a', '#2fae5a', '#a685f2'];
      s += tx(166, 26, 'Supply and demand', { a: 'middle', s: 16, w: 800 });
      /* more buyers than cars */
      [36, 62, 88, 114].forEach(function (x, i) { s += g(A('exPop', 0.35, 0.3 + i * 0.15), person(x, 116, SKIN[i], SH[i], 0.95)); });
      s += miniCar(150, 94, '#a685f2');
      s += '<circle cx="250" cy="96" r="16" fill="#2fae5a"/>' + tx(250, 102, '$', { a: 'middle', s: 17, w: 900, f: '#06240f' });
      s += g(A('exMove', 0.7, 1.0, { v: '--dy:26px' }), arrow(288, 116, 288, 70, '#5fe0a0', 5));
      s += g(A('exPop', 0.4, 1.4), tx(166, 146, 'More buyers than cars: prices go UP', { a: 'middle', s: 13, w: 800, f: '#5fe0a0' }));
      /* more cars than buyers */
      [24, 84, 144].forEach(function (x, i) { s += g(A('exPop', 0.35, 1.9 + i * 0.15), miniCar(x, 196, ['#4ab0f5', '#f5c537', '#ff9a5b'][i])); });
      s += g(A('exPop', 0.35, 2.4), person(222, 220, SKIN[4], SH[1], 0.95));
      s += '<circle cx="256" cy="200" r="16" fill="#2fae5a"/>' + tx(256, 206, '$', { a: 'middle', s: 17, w: 900, f: '#06240f' });
      s += g(A('exMove', 0.7, 2.6, { v: '--dy:-26px' }), arrow(292, 178, 292, 224, '#ff8fab', 5));
      s += g(A('exPop', 0.4, 3.0), tx(166, 248, 'More cars than buyers: prices go DOWN', { a: 'middle', s: 13, w: 800, f: '#ff8fab' }));
      s += g(A('exFade', 0.5, 3.4), tx(20, 278, 'Big city: more people want to buy', { s: 13 }) + tx(20, 295, '(more demand), so prices are higher.', { s: 13 }) + tx(20, 320, 'Reliable models keep their value best.', { s: 13, f: YEL, w: 800 }));
      /* dealer or private seller */
      s += '<line x1="322" y1="14" x2="322" y2="338" stroke="#353a62" stroke-width="2"/>';
      s += tx(480, 26, 'Dealer or private seller?', { a: 'middle', s: 16, w: 800 });
      s += panel(334, 40, 142, 204, '#4ab0f5') + panel(484, 40, 142, 204, '#5fe0a0');
      s += '<rect x="372" y="62" width="66" height="34" fill="#2a3f6b" stroke="#4ab0f5" stroke-width="2"/><polygon points="366,62 405,48 444,62" fill="#4ab0f5"/><rect x="398" y="78" width="14" height="18" fill="#0e1124"/>';
      s += person(555, 98, SKIN[2], '#2fae5a', 1.1) + '<circle cx="580" cy="80" r="5" fill="none" stroke="#ffd34d" stroke-width="2.5"/><line x1="585" y1="80" x2="598" y2="80" stroke="#ffd34d" stroke-width="2.5"/>';
      var D = [['Dealer', '#4ab0f5', ['Usually costs more', 'More paperwork', 'and protection', 'Sometimes a warranty', 'or certified pre-owned'], 405, 3.6], ['Private seller', '#5fe0a0', ['Often cheaper', 'Knows the car’s', 'history', 'No warranty:', 'sold “as is”'], 555, 4.1]];
      D.forEach(function (d) {
        s += g(A('exPop', 0.45, d[4]), tx(d[3], 122, d[0], { a: 'middle', s: 15, w: 900, f: d[1] }) + d[2].map(function (l, i) { return tx(d[3], 144 + i * 19, l, { a: 'middle', s: 11 }); }).join(''));
      });
      s += g(A('exFade', 0.5, 4.6), panel(334, 254, 292, 86) + tx(346, 278, 'Selling your car?', { s: 14, w: 800 }) + tx(346, 298, 'Meet in a safe public', { s: 13 }) + tx(346, 316, 'place, with people around.', { s: 13 }) +
        person(560, 330, SKIN[3], '#ff9a5b', 1) + person(596, 330, SKIN[1], '#3d6fb8', 1));
      return s;
    } });

  /* 53. Roadside problems (data1.js "Other roadside problems", "Emergency kit", "Flat tire and lifting": stuck in snow) */
  X.push({ id: 'roadside', title: 'Roadside: the top 3, overheating, bulbs, and the kit', units: ['road'], dur: 5.4, w: 640, h: 360,
    match: /roadside problems|overheat|heater|brake light bulb|bulb housing|emergency kit|stuck on (the )?(ice|snow)|kitty litter/i,
    skip: null,
    lesson: /Other roadside|Emergency kit/i,
    cap: 'For your class: the three most common roadside problems are a tire blowout, an overheated engine, and running out of gas. On a real car: AAA says its most common calls are dead batteries, flat tires, and lockouts. Overheating: pull over, turn the A/C off and the heat on full to pull heat from the engine, and never open the radiator cap. Brake light bulb: twist the socket to unlock it and pull the bulb straight out. For your class: about a half turn. On a real car: most unlock with about a quarter turn. Keep an emergency kit, with kitty litter or sand for grip on snow or ice. Never carry a gas can inside the car.',
    art: function () {
      var s = '';
      s += panel(10, 10, 310, 166, '#ff8fab') + panel(320, 10, 310, 166, YEL) + panel(10, 184, 310, 166, '#7cc8ff') + panel(320, 184, 310, 166, '#5fe0a0');
      /* 1. the class top 3 */
      s += tx(24, 34, 'For your class: the top 3', { s: 15, w: 800, f: '#ff8fab' });
      s += g(A('exPop', 0.4, 0.3), '<circle cx="60" cy="82" r="26" fill="#23253a" stroke="#4a5080" stroke-width="4"/><circle cx="60" cy="82" r="11" fill="' + STEEL + '"/><path d="M78 62 L88 54 M84 72 L96 70 M80 52 L82 42" stroke="#ffe14d" stroke-width="3" stroke-linecap="round"/><path d="M74 64 L80 70 L76 76" fill="none" stroke="#0e1124" stroke-width="4"/>');
      s += g(A('exPop', 0.4, 0.6), '<rect x="156" y="58" width="12" height="44" rx="6" fill="#0e1124" stroke="' + LITE + '" stroke-width="2"/><circle cx="162" cy="104" r="9" fill="#ff6a3d"/><rect x="159" y="66" width="6" height="36" rx="3" fill="#ff6a3d"/>' +
        '<path d="M182 92 q-6 -8 0 -16 t0 -16 M194 92 q-6 -8 0 -16 t0 -16" fill="none" stroke="#e9ecf8" stroke-width="2.5"/>');
      s += g(A('exPop', 0.4, 0.9), '<path d="M236 100 A30 30 0 0 1 296 100" fill="none" stroke="' + LITE + '" stroke-width="4"/>' + tx(238, 114, 'E', { a: 'middle', s: 12, w: 900, f: '#ff8fab' }) + tx(294, 114, 'F', { a: 'middle', s: 12, w: 900 }) +
        '<g transform="rotate(-70 266 100)">' + g(A('exRot', 0.8, 0.9, { v: '--r:120deg;--tb:view-box;--o:266px 100px', e: 'ease-in-out' }), '<line x1="266" y1="100" x2="266" y2="76" stroke="#ff5a6e" stroke-width="3" stroke-linecap="round"/>') + '</g><circle cx="266" cy="100" r="4" fill="#ff5a6e"/>');
      s += tx(60, 130, 'Blowout', { a: 'middle', s: 13, w: 800 }) + tx(170, 130, 'Overheating', { a: 'middle', s: 13, w: 800 }) + tx(266, 130, 'Out of gas', { a: 'middle', s: 13, w: 800 });
      s += tx(24, 152, 'Real car: AAA’s top calls are dead', { s: 11, f: MUTE }) + tx(24, 166, 'batteries, flat tires, and lockouts.', { s: 11, f: MUTE });
      /* 2. overheating */
      s += tx(334, 34, 'Overheating', { s: 15, w: 800, f: YEL });
      s += lab(334, 60, 1, 'Pull over safely', 1.4, { s: 14 });
      s += lab(334, 90, 2, 'A/C OFF, heat ON full', 1.8, { s: 14 });
      s += g(A('exFade', 0.4, 1.8), tx(352, 106, 'the heater pulls heat from the engine', { s: 11, f: MUTE }));
      s += lab(334, 134, 3, 'Never open the radiator cap', 2.4, { s: 14, f: '#ff8fab' });
      s += g(A('exFade', 0.4, 2.4), tx(352, 150, 'hot coolant sprays and burns', { s: 11, f: MUTE }));
      s += '<circle cx="594" cy="54" r="22" fill="#0e1124" stroke="' + LITE + '" stroke-width="2"/><path d="M578 66 A20 20 0 0 1 594 34" fill="none" stroke="#4ab0f5" stroke-width="4"/><path d="M594 34 A20 20 0 0 1 610 66" fill="none" stroke="#ff6a3d" stroke-width="4"/>';
      s += '<g transform="rotate(50 594 54)">' + g(A('exRot', 0.8, 1.8, { v: '--r:-100deg;--tb:view-box;--o:594px 54px', e: 'ease-in-out' }), '<line x1="594" y1="54" x2="594" y2="38" stroke="' + YEL + '" stroke-width="3" stroke-linecap="round"/>') + '</g>' + tx(594, 90, 'HEAT', { a: 'middle', s: 10, w: 900, f: '#ff8a5b' });
      /* 3. brake light bulb */
      s += tx(24, 208, 'Brake light bulb', { s: 15, w: 800, f: '#7cc8ff' });
      s += '<rect x="24" y="224" width="46" height="84" rx="8" fill="#a8263a" stroke="#ff8a99" stroke-width="2"/>';
      s += g(A('exMove', 0.5, 3.4, { v: '--dx:-24px' }), g(A('exRot', 0.6, 2.8, { v: '--r:-90deg' }), '<circle cx="100" cy="266" r="14" fill="#2b2d3a" stroke="' + LITE + '" stroke-width="2"/><rect x="85" y="262" width="30" height="8" rx="2" fill="#5a6080"/>') + '<path d="M78 266 C 70 256, 70 276, 78 266" fill="#fff6b0"/>');
      s += g(A('exFade', 0.3, 2.8), '<path d="M100 238 A28 28 0 0 1 128 266" fill="none" stroke="' + YEL + '" stroke-width="2.5"/><polygon points="128,266 122,256 134,258" fill="' + YEL + '"/>');
      s += tx(140, 236, 'Twist the socket to', { s: 13 }) + tx(140, 253, 'unlock it, then pull', { s: 13 }) + tx(140, 270, 'the bulb straight out.', { s: 13 });
      s += g(A('exPop', 0.4, 3.6), tx(140, 298, 'Class: about a half turn.', { s: 12, f: YEL, w: 800 }) + tx(140, 316, 'Real car: most unlock with', { s: 11, f: MUTE }) + tx(140, 330, 'about a quarter turn.', { s: 11, f: MUTE }));
      /* 4. the kit */
      s += tx(334, 208, 'Emergency kit', { s: 15, w: 800, f: '#5fe0a0' });
      var K1 = ['Jumper cables or box', 'Flashlight', 'Reflective triangles', 'First-aid kit', 'Gloves'], K2 = ['Tire gauge', 'Water and a blanket', 'Charger, ice scraper', 'Basic tools', 'Kitty litter or sand'];
      K1.forEach(function (l, i) { s += g(A('exIn', 0.3, 3.8 + i * 0.1), tx(334, 230 + i * 16, '• ' + l, { s: 12 })); });
      K2.forEach(function (l, i) { s += g(A('exIn', 0.3, 4.3 + i * 0.1), tx(480, 230 + i * 16, '• ' + l, { s: 12, w: i === 4 ? 800 : 700, f: i === 4 ? YEL : INK })); });
      s += g(A('exFade', 0.4, 4.9), tx(334, 314, 'Stuck on snow or ice? Kitty litter or sand', { s: 11, f: YEL }) + tx(334, 328, 'under the drive wheels for grip.', { s: 11, f: YEL }) + tx(334, 344, 'Never carry a gas can inside the car.', { s: 11, f: '#ff8fab', w: 800 }));
      return s;
    } });

  /* 54. The shop lift and shop rules (data1.js "Lifting a car safely", "Shop rules", "Flat tire and lifting": damage from the wrong spot) */
  X.push({ id: 'shoplift', title: 'The shop lift and the shop rules', units: ['safety', 'road'], dur: 5.4, w: 640, h: 360,
    match: /onto the locks|on the lift|hood open|prop rod|strut|into or out of the shop|honk|three-prong|lift something heavy|tastes sweet|wrong spot|rocker panel|hoisting/i,
    skip: null,
    lesson: /Shop rules/i,
    cap: 'On a shop lift: lift only at the car’s lift points, raise it a little and check that it is steady, then go up. Lower it onto the locks before anyone works under it: the locks hold it even if the lift loses pressure. Lifting at the wrong spot can damage the rocker panels, the exhaust, and tires or body panels. Prop the hood with its own prop rod or strut. Before you drive a car in or out, tell the teacher, honk, and pump the brakes. Cords need grounded three-prong plugs, get taped down in walkways, and get replaced if cut. Lift with your legs, keep the load close, don’t twist, and push heavy things instead of pulling. Antifreeze tastes sweet but is poisonous to people and pets: clean up spills right away.',
    art: function () {
      var s = '';
      /* posts with lock teeth */
      s += '<line x1="10" y1="298" x2="326" y2="298" stroke="#4a5080" stroke-width="3"/>';
      s += '<rect x="22" y="62" width="18" height="236" fill="#e8354b"/><rect x="290" y="62" width="18" height="236" fill="#e8354b"/>';
      for (var k = 0; k < 15; k++) s += '<line x1="40" y1="' + (96 + 13 * k) + '" x2="46" y2="' + (96 + 13 * k) + '" stroke="#ffb3b3" stroke-width="2"/>';
      /* the car, lift arms, and lock latch rise together, then settle onto the locks */
      var up = '<path d="M40 162 H126 M290 162 H194" stroke="' + STEEL + '" stroke-width="7" stroke-linecap="round"/>' + '<g transform="translate(25 70) scale(.45)">' + SIDECAR + '</g>' +
        '<rect x="112" y="155" width="22" height="7" rx="2" fill="#ffd34d"/><rect x="188" y="155" width="22" height="7" rx="2" fill="#ffd34d"/>' +
        '<polygon points="40,166 52,162 40,158" fill="#ffd34d"/>' +
        '<line x1="236" y1="128" x2="270" y2="98" stroke="#a685f2" stroke-width="7" stroke-linecap="round"/><line x1="264" y1="136" x2="264" y2="104" stroke="' + YEL + '" stroke-width="3"/>';
      s += g(A('exJack', 3.0, 0.3, { e: 'ease-in-out' }), up);
      s += '<g opacity="1"' + A('exFlash', 0.8, 3.3) + '>' + tx(50, 262, 'click: on the locks', { s: 12, f: YEL, w: 900 }) + '</g>';
      s += g(A('exPop', 0.4, 3.6), '<line x1="122" y1="166" x2="130" y2="200" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="198" y1="166" x2="160" y2="200" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="3 3"/>' + tx(108, 214, 'Lift points', { s: 12, w: 800 }) + tx(108, 228, '(pinch welds)', { s: 11, f: MUTE }));
      s += g(A('exPop', 0.4, 3.9), tx(222, 86, 'Prop rod', { s: 12, w: 800, f: YEL }));
      s += g(A('exFade', 0.5, 4.3), tx(14, 320, 'Lift only at the lift points. The wrong spot', { s: 12, f: '#ff8fab' }) + tx(14, 336, 'can damage rocker panels, the exhaust,', { s: 12, f: '#ff8fab' }) + tx(14, 352, 'and tires or body panels.', { s: 12, f: '#ff8fab' }));
      /* the rules */
      s += '<line x1="334" y1="14" x2="334" y2="346" stroke="#353a62" stroke-width="2"/>';
      var R = [['Raise a little, check it’s steady,', 'then go all the way up.', 0.4], ['Lower it onto the LOCKS', 'before anyone goes under it.', 1.0], ['Prop the hood with its own', 'prop rod or strut. No sticks.', 1.6],
        ['Moving a car in or out: tell the', 'teacher, honk, pump the brakes.', 2.2], ['Cords: grounded 3-prong plugs,', 'taped down; replace cut ones.', 2.8], ['Lift with your legs, load close,', 'no twisting; push, don’t pull.', 3.4], ['Antifreeze tastes sweet, but it', 'is poison. Clean up spills.', 4.0]];
      R.forEach(function (r, i) {
        var y = 34 + 45 * i;
        s += lab(344, y, i + 1, r[0], r[2], { s: 13, f: i === 1 ? YEL : INK }) + g(A('exFade', 0.4, r[2]), tx(362, y + 17, r[1], { s: 12, f: MUTE }));
      });
      return s;
    } });

  /* 55. How often to change the oil, and why do it yourself (data1.js "How often", "Why change it yourself", "Changing the oil": recycle) */
  X.push({ id: 'oilwhen', title: 'How often to change the oil, and why do it yourself', units: ['oil'], dur: 5.4, w: 640, h: 350,
    match: /how often|\bmiles\b|severe|owner.s manual|which oil should|kind of oil|recycle|used motor oil|change (your|my) own|why should you|big deal|reasons to change/i,
    skip: /drain plug|filter|dipstick/i,
    lesson: /How often|Why change/i,
    cap: 'Old carbureted cars needed fresh oil about every 3,000 miles. For your class: a modern, fuel-injected engine needs a change every 3,000 to 5,000 miles (about 4,000). On a real car: many owner’s manuals say 5,000 to 7,500 miles, or to follow the car’s oil-life monitor. Severe driving means change it sooner: lots of short trips, lots of idling, dusty roads, and towing. The owner’s manual tells you which oil to use (it is often on the fill cap too). Recycle used oil at a shop, a parts store, or a gas station. Your teacher’s reasons to do it yourself: quick-lube workers don’t need a mechanic’s license, they are paid to work fast, and you get a regular look under your car. It is easy, it saves money over time, and your teacher calls it the single most important maintenance job.',
    art: function () {
      var s = '', X0 = 220, SC = 0.038;
      function mx(m) { return X0 + m * SC; }
      s += tx(20, 26, 'How often? Miles between oil changes', { s: 15, w: 800 });
      s += tx(20, 54, 'Old carbureted cars', { s: 12, f: MUTE }) + tx(20, 76, 'Class: fuel-injected', { s: 12, w: 800, f: YEL }) + tx(20, 98, 'Real car: many manuals', { s: 12, f: MUTE });
      s += g(A('exPop', 0.4, 0.4), '<rect x="' + (mx(3000) - 4) + '" y="42" width="8" height="16" rx="2" fill="' + MUTE + '"/>' + tx(mx(3000) + 10, 55, 'about 3,000', { s: 11, f: MUTE }));
      s += '<rect x="' + mx(3000) + '" y="64" width="' + (2000 * SC) + '" height="16" rx="4" fill="' + YEL + '"' + A('exScaleX', 0.6, 1.0, { v: '--sx:0;--o:left center' }) + '/>' + g(A('exFade', 0.3, 1.5), tx(mx(4000), 76, '3,000–5,000', { a: 'middle', s: 10, w: 900, f: '#2a1f00' }));
      s += '<rect x="' + mx(5000) + '" y="86" width="' + (2500 * SC) + '" height="16" rx="4" fill="#6b72a8"' + A('exScaleX', 0.6, 1.8, { v: '--sx:0;--o:left center' }) + '/>' + g(A('exFade', 0.3, 2.3), tx(mx(6250), 98, '5,000–7,500', { a: 'middle', s: 11, w: 900 }) + tx(mx(7500) + 8, 98, 'or oil-life monitor', { s: 11, f: MUTE }));
      s += '<line x1="' + X0 + '" y1="112" x2="' + mx(10000) + '" y2="112" stroke="#4a5080" stroke-width="2"/>';
      [[0, '0'], [2500, '2,500'], [5000, '5,000'], [7500, '7,500'], [10000, '10,000']].forEach(function (m) { s += '<line x1="' + mx(m[0]) + '" y1="108" x2="' + mx(m[0]) + '" y2="116" stroke="#4a5080" stroke-width="2"/>' + tx(mx(m[0]), 130, m[1], { a: 'middle', s: 10, f: MUTE }); });
      s += g(A('exMove', 1.0, 1.0, { v: '--dx:-' + (4000 * SC).toFixed(0) + 'px', e: 'ease-out' }), '<circle cx="' + mx(4000) + '" cy="112" r="6" fill="' + YEL + '" stroke="#0e1124" stroke-width="2"/>');
      /* severe driving */
      s += tx(20, 160, 'Severe driving = change it sooner', { s: 14, w: 800 });
      var SV = ['Short trips', 'Lots of idling', 'Dusty roads', 'Towing'];
      SV.forEach(function (l, i) {
        var x0 = 20 + 152 * i, t = 2.6 + i * 0.3, ic = '';
        s += panel(x0, 170, 142, 66);
        if (i === 0) ic = '<path d="M' + (x0 + 14) + ' 196 L' + (x0 + 26) + ' 186 L' + (x0 + 38) + ' 196 V208 H' + (x0 + 14) + ' Z" fill="#6b72a8"/><path d="M' + (x0 + 44) + ' 200 H' + (x0 + 80) + '" stroke="' + YEL + '" stroke-width="2.5" stroke-dasharray="4 4"/><rect x="' + (x0 + 86) + '" y="186" width="30" height="22" fill="#3d6fb8"/>';
        if (i === 1) ic = miniCar(x0 + 40, 188, '#a685f2') + '<circle cx="' + (x0 + 30) + '" cy="200" r="5" fill="#b8bfd0" opacity=".7"/><circle cx="' + (x0 + 20) + '" cy="194" r="6" fill="#b8bfd0" opacity=".5"/>';
        if (i === 2) ic = miniCar(x0 + 62, 188, '#a685f2') + '<circle cx="' + (x0 + 48) + '" cy="204" r="7" fill="#c8a06a" opacity=".6"/><circle cx="' + (x0 + 34) + '" cy="198" r="9" fill="#c8a06a" opacity=".5"/><circle cx="' + (x0 + 20) + '" cy="204" r="7" fill="#c8a06a" opacity=".4"/>';
        if (i === 3) ic = miniCar(x0 + 78, 188, '#a685f2') + '<rect x="' + (x0 + 16) + '" y="190" width="50" height="16" rx="2" fill="#6b7088"/><line x1="' + (x0 + 66) + '" y1="202" x2="' + (x0 + 78) + '" y2="202" stroke="' + LITE + '" stroke-width="2"/><circle cx="' + (x0 + 40) + '" cy="208" r="5" fill="#23253a"/>';
        s += g(A('exPop', 0.4, t), ic + tx(x0 + 71, 228, l, { a: 'middle', s: 12, w: 800 }));
      });
      /* bottom panels */
      s += g(A('exFade', 0.5, 3.9), panel(14, 248, 300, 96) + tx(26, 270, 'Which oil? The owner’s manual says', { s: 13, w: 800 }) + tx(26, 286, '(often on the oil fill cap too).', { s: 12, f: MUTE }) +
        tx(26, 310, 'Used oil: recycle it at a shop,', { s: 13, w: 800, f: '#5fe0a0' }) + tx(26, 326, 'a parts store, or a gas station.', { s: 12 }) + tx(26, 340, 'Never dump it.', { s: 12, f: '#ff8fab' }));
      s += g(A('exFade', 0.5, 4.5), panel(326, 248, 300, 96) + tx(338, 270, 'Why do it yourself? (your teacher)', { s: 13, w: 800, f: YEL }) + tx(338, 288, '• Quick-lube workers: no license needed', { s: 12 }) +
        tx(338, 304, '• They are paid to work fast', { s: 12 }) + tx(338, 320, '• You get a regular look under your car', { s: 12 }) + tx(338, 338, 'Easy, saves money: the #1 maintenance job.', { s: 12, f: MUTE }));
      return s;
    } });

  /* 56. Shop equipment (data1.js "Shop equipment"; the tool photos in pics.js) */
  X.push({ id: 'shopgear', title: 'Shop equipment: what each one does', units: ['tools'], dur: 5.0, w: 640, h: 352,
    match: /multimeter|volts|filter wrench|oil filter off|tight oil filter|jack stand|holding the car up|tools? (check|measure)|creeper|drain pan|depth gauge|pressure gauge/i,
    skip: null,
    lesson: /Shop equipment/i,
    cap: 'A floor jack only lifts; a jack stand holds the car up. A creeper is the rolling board you lie on under a car. An oil filter wrench takes the old filter off (the new one goes on by hand). A drain pan catches the oil. A tire pressure gauge measures the air, and a tread depth gauge measures the tread, so both check tires. A multimeter measures volts, ohms, and amps. Gauges and meters measure; pliers, pry bars, and wrenches do the work.',
    art: function () {
      var s = '', C = [['Floor jack', 'lifts the car'], ['Jack stand', 'holds it up'], ['Creeper', 'roll under the car'], ['Oil filter wrench', 'takes the old one OFF'],
        ['Drain pan', 'catches the oil'], ['Tire pressure gauge', 'measures the air'], ['Tread depth gauge', 'measures the tread'], ['Multimeter', 'volts, ohms, and amps']];
      C.forEach(function (c, i) {
        var x0 = 14 + 156 * (i % 4), y0 = 14 + 150 * Math.floor(i / 4), t = 0.3 + i * 0.5, d = '';
        s += panel(x0, y0, 150, 142);
        if (i === 0) d = '<g' + A('exPump', 0.5, t, { n: 3, e: 'ease-in-out', v: '--r:-12deg;--tb:view-box;--o:' + (x0 + 34) + 'px ' + (y0 + 78) + 'px' }) + '><line x1="' + (x0 + 34) + '" y1="' + (y0 + 78) + '" x2="' + (x0 + 12) + '" y2="' + (y0 + 30) + '" stroke="' + LITE + '" stroke-width="4" stroke-linecap="round"/></g>' +
          '<rect x="' + (x0 + 92) + '" y="' + (y0 + 50) + '" width="8" height="28" fill="' + STEEL + '"/><rect x="' + (x0 + 86) + '" y="' + (y0 + 46) + '" width="20" height="6" rx="2" fill="' + LITE + '"/>' +
          '<path d="M' + (x0 + 30) + ' ' + (y0 + 76) + ' H' + (x0 + 112) + ' L' + (x0 + 120) + ' ' + (y0 + 86) + ' H' + (x0 + 24) + ' Z" fill="#e8354b"/><circle cx="' + (x0 + 32) + '" cy="' + (y0 + 89) + '" r="5" fill="' + LITE + '"/><circle cx="' + (x0 + 110) + '" cy="' + (y0 + 89) + '" r="5" fill="' + LITE + '"/>';
        if (i === 1) d = '<rect x="' + (x0 + 64) + '" y="' + (y0 + 28) + '" width="22" height="7" rx="2" fill="#ffd34d"/><rect x="' + (x0 + 71) + '" y="' + (y0 + 35) + '" width="8" height="34" fill="#ffd34d"/><path d="M' + (x0 + 75) + ' ' + (y0 + 64) + ' L' + (x0 + 48) + ' ' + (y0 + 94) + ' M' + (x0 + 75) + ' ' + (y0 + 64) + ' L' + (x0 + 102) + ' ' + (y0 + 94) + ' M' + (x0 + 75) + ' ' + (y0 + 64) + ' V' + (y0 + 94) + '" stroke="#ffd34d" stroke-width="5" stroke-linecap="round"/>';
        if (i === 2) d = g(A('exShuttle', 0.6, t, { n: 2, e: 'ease-in-out', v: '--dx:12px' }), '<rect x="' + (x0 + 18) + '" y="' + (y0 + 60) + '" width="112" height="12" rx="6" fill="#3d6fb8"/><rect x="' + (x0 + 18) + '" y="' + (y0 + 52) + '" width="24" height="9" rx="3" fill="#2a4f8f"/>' +
          [30, 62, 94, 120].map(function (w) { return '<circle cx="' + (x0 + w) + '" cy="' + (y0 + 78) + '" r="5" fill="#2b2d3a" stroke="' + LITE + '" stroke-width="1.5"/>'; }).join(''));
        if (i === 3) d = '<rect x="' + (x0 + 50) + '" y="' + (y0 + 28) + '" width="46" height="60" rx="8" fill="#4ab0f5"/>' + g(A('exRot', 0.6, t, { v: '--r:22deg;--tb:view-box;--o:' + (x0 + 73) + 'px ' + (y0 + 58) + 'px' }), '<rect x="' + (x0 + 46) + '" y="' + (y0 + 52) + '" width="54" height="10" rx="3" fill="' + STEEL + '"/><rect x="' + (x0 + 98) + '" y="' + (y0 + 53) + '" width="40" height="8" rx="3" fill="#2b2d3a"/>');
        if (i === 4) d = '<path d="M' + (x0 + 20) + ' ' + (y0 + 60) + ' H' + (x0 + 130) + ' L' + (x0 + 118) + ' ' + (y0 + 88) + ' H' + (x0 + 32) + ' Z" fill="#3a3f5c" stroke="' + LITE + '" stroke-width="2"/>' +
          '<rect x="' + (x0 + 30) + '" y="' + (y0 + 70) + '" width="90" height="15" fill="#e0a21a"' + A('exScaleY', 0.9, t, { v: '--sy:.1;--o:center bottom' }) + '/>' + '<line x1="' + (x0 + 75) + '" y1="' + (y0 + 20) + '" x2="' + (x0 + 75) + '" y2="' + (y0 + 66) + '" stroke="' + FLUID + '" stroke-width="5" stroke-dasharray="8 6"' + A('exFlow', 0.3, t, { n: 3, e: 'linear', v: '--fl:14' }) + '/>';
        if (i === 5) d = '<rect x="' + (x0 + 20) + '" y="' + (y0 + 50) + '" width="14" height="20" rx="3" fill="#5a6080"/><rect x="' + (x0 + 32) + '" y="' + (y0 + 53) + '" width="72" height="14" rx="6" fill="' + STEEL + '"/>' +
          '<rect x="' + (x0 + 104) + '" y="' + (y0 + 56) + '" width="32" height="8" fill="#f4f4f8"' + A('exScaleX', 0.7, t, { v: '--sx:0;--o:left center' }) + '/>' + tx(x0 + 120, y0 + 82, '35 psi', { a: 'middle', s: 10, f: MUTE });
        if (i === 6) d = '<rect x="' + (x0 + 20) + '" y="' + (y0 + 70) + '' + '" width="50" height="22" fill="#2b2e40"/><rect x="' + (x0 + 84) + '" y="' + (y0 + 70) + '" width="46" height="22" fill="#2b2e40"/>' +
          '<rect x="' + (x0 + 58) + '" y="' + (y0 + 26) + '" width="38" height="28" rx="4" fill="' + STEEL + '"/>' + tx(x0 + 77, y0 + 45, '6/32', { a: 'middle', s: 11, w: 900, f: '#1b1d2a' }) +
          '<rect x="' + (x0 + 75) + '" y="' + (y0 + 54) + '" width="4" height="36" fill="' + LITE + '"' + A('exScaleY', 0.6, t, { v: '--sy:0;--o:center top' }) + '/>';
        if (i === 7) d = '<rect x="' + (x0 + 46) + '" y="' + (y0 + 18) + '" width="58" height="74" rx="8" fill="#f5c537"/><rect x="' + (x0 + 52) + '" y="' + (y0 + 24) + '" width="46" height="18" rx="2" fill="#0e1124"/>' + tx(x0 + 75, y0 + 37, '12.6 V', { a: 'middle', s: 11, w: 900, f: '#5fe0a0', m: 1 }) +
          '<circle cx="' + (x0 + 75) + '" cy="' + (y0 + 66) + '" r="12" fill="#2b2d3a"/>' + g(A('exRot', 0.6, t, { v: '--r:-90deg;--tb:view-box;--o:' + (x0 + 75) + 'px ' + (y0 + 66) + 'px' }), '<line x1="' + (x0 + 75) + '" y1="' + (y0 + 66) + '" x2="' + (x0 + 75) + '" y2="' + (y0 + 56) + '" stroke="#f4f4f8" stroke-width="3" stroke-linecap="round"/>') +
          '<path d="M' + (x0 + 56) + ' ' + (y0 + 92) + ' C ' + (x0 + 50) + ' ' + (y0 + 100) + ', ' + (x0 + 30) + ' ' + (y0 + 96) + ', ' + (x0 + 24) + ' ' + (y0 + 84) + '" fill="none" stroke="#e8354b" stroke-width="2.5"/><path d="M' + (x0 + 94) + ' ' + (y0 + 92) + ' C ' + (x0 + 100) + ' ' + (y0 + 100) + ', ' + (x0 + 120) + ' ' + (y0 + 96) + ', ' + (x0 + 126) + ' ' + (y0 + 84) + '" fill="none" stroke="#15171f" stroke-width="2.5"/>';
        s += g(A('exPop', 0.4, t), d);
        s += tx(x0 + 75, y0 + 114, c[0], { a: 'middle', s: c[0].length > 15 ? 12 : 14, w: 900 }) + tx(x0 + 75, y0 + 132, c[1], { a: 'middle', s: 12, f: MUTE });
        if (i >= 5) s += g(A('exPop', 0.4, 4.3), '<rect x="' + (x0 + 78) + '" y="' + (y0 + 6) + '" width="66" height="16" rx="8" fill="' + YEL + '"/>' + tx(x0 + 111, y0 + 18, 'MEASURES', { a: 'middle', s: 10, w: 900, f: '#2a1f00' }));
      });
      s += g(A('exFade', 0.5, 4.6), tx(320, 340, 'Gauges and meters measure. The jack lifts; the stand holds. New oil filters go on by hand.', { a: 'middle', s: 13, f: MUTE }));
      return s;
    } });

  /* ---------- fifth set (2026-12-14): the last questions left without an animation ---------- */

  /* 57. Changing a flat: the order (data1.js "Flat tire and lifting", data2.js order "flat") */
  X.push({ id: 'flat', title: 'Changing a flat: loosen, jack, then remove', units: ['road'], dur: 5.2, w: 640, h: 396,
    match: /loosen.{0,40}lug|lug nuts?.{0,40}loosen/i,
    skip: /torque (wrench|stick)|breaker|impact/i,
    lesson: /Flat tire/i,
    cap: 'First get far off the road on flat ground, hazards on, parking brake on, and block a wheel. 1. Loosen the lug nuts a little while the tire is still on the ground: on the ground, the wheel can’t spin while you push. 2. Jack the car at its lift point. 3. Remove the lug nuts and the flat. Then put on the spare, start the nuts by hand, lower the car, and tighten them in a star pattern. While the car is up, a jack stand (or the spare slid under the frame) is a backup if the jack slips; never put any part of your body under a car held up only by a jack.',
    art: function () {
      var s = '', X0 = [10, 220, 430], T = ['Loosen a little', 'Jack it up', 'Remove the nuts'];
      function body(x0) {
        return '<path d="M' + (x0 + 8) + ' 150 V96 Q' + (x0 + 10) + ' 84 ' + (x0 + 30) + ' 82 H' + (x0 + 192) + ' V150 H' + (x0 + 154) + ' A54 54 0 0 0 ' + (x0 + 46) + ' 150 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>';
      }
      function tire(cx, cy) {
        return '<circle cx="' + cx + '" cy="' + cy + '" r="46" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="28" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#6b72a8"/>';
      }
      /* a scissor jack under the lift point, with the car up */
      function jack(x0) {
        return '<path d="M' + (x0 + 170) + ' 132 L' + (x0 + 152) + ' 176 L' + (x0 + 170) + ' 218 L' + (x0 + 188) + ' 176 Z" fill="none" stroke="#e8354b" stroke-width="5" stroke-linejoin="round"/><rect x="' + (x0 + 158) + '" y="129" width="24" height="6" rx="2" fill="' + LITE + '"/><rect x="' + (x0 + 156) + '" y="214" width="28" height="6" rx="2" fill="#e8354b"/>';
      }
      function nutXY(cx, cy, i) { var a = (-90 + 72 * i) * Math.PI / 180; return [Math.round(cx + 17 * Math.cos(a)), Math.round(cy + 17 * Math.sin(a))]; }
      function nuts(cx, cy) { var o = ''; for (var i = 0; i < 5; i++) { var p = nutXY(cx, cy, i); o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#e9ecf8" stroke="#5a6080" stroke-width="1.5"/>'; } return o; }
      X0.forEach(function (x0, k) {
        s += panel(x0, 34, 200, 236) + '<line x1="' + (x0 + 8) + '" y1="220" x2="' + (x0 + 192) + '" y2="220" stroke="#4a5080" stroke-width="3"/>';
        s += g(A('exPop', 0.4, 0.3 + k * 1.6), bd(x0 + 20, 56, k + 1) + tx(x0 + 38, 61, T[k], { s: 15, w: 800 }));
      });
      /* 1. on the ground: the wrench turns counterclockwise a little */
      var x1 = 10, c1 = x1 + 100, top = nutXY(c1, 174, 0);
      s += body(x1) + tire(c1, 174) + nuts(c1, 174);
      s += g(A('exRot', 0.9, 0.8, { e: 'ease-in-out', v: '--r:40deg;--tb:view-box;--o:' + top[0] + 'px ' + top[1] + 'px' }),
        '<line x1="' + top[0] + '" y1="' + top[1] + '" x2="' + (top[0] + 70) + '" y2="' + (top[1] - 50) + '" stroke="' + LITE + '" stroke-width="7" stroke-linecap="round"/><circle cx="' + top[0] + '" cy="' + top[1] + '" r="8" fill="' + STEEL + '" stroke="' + INK + '" stroke-width="2"/>');
      s += g(A('exFade', 0.4, 1.5), '<path d="M' + (top[0] + 64) + ' ' + (top[1] - 14) + ' A60 60 0 0 0 ' + (top[0] + 38) + ' ' + (top[1] - 58) + '" fill="none" stroke="' + YEL + '" stroke-width="3"/>' +
        arrow(top[0] + 44, top[1] - 55, top[0] + 30, top[1] - 62, YEL, 3));
      s += g(A('exFade', 0.4, 1.4), tx(x1 + 100, 244, 'Tire on the ground:', { a: 'middle', s: 14, w: 800 }) + tx(x1 + 100, 262, 'the wheel can’t spin.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      /* 2. jack at the lift point: the car goes up */
      var x2 = 220, c2 = x2 + 100;
      s += g(A('exScaleY', 1.0, 2.0, { e: 'linear', v: '--sy:.8;--o:center bottom' }), jack(x2));
      s += g(A('exMove', 1.0, 2.0, { e: 'linear', v: '--dy:18px' }), '<g transform="translate(0 -18)">' + body(x2) + tire(c2, 174) + nuts(c2, 174) + '</g>');
      s += g(A('exPop', 0.4, 2.7), '<polygon points="' + (x2 + 164) + ',122 ' + (x2 + 176) + ',122 ' + (x2 + 170) + ',129" fill="' + YEL + '"/>');
      s += g(A('exFade', 0.4, 2.6), tx(x2 + 100, 244, 'At the car’s lift point', { a: 'middle', s: 14, w: 800 }));
      s += g(A('exFade', 0.4, 3.0), tx(x2 + 100, 262, 'Loosen now? It just spins.', { a: 'middle', s: 13, f: '#ff8fab', w: 800 }));
      /* 3. up in the air: the nuts come off, then the flat */
      var x3 = 430, c3 = x3 + 100, P = [[x3 + 150, 206], [x3 + 162, 206], [x3 + 174, 206], [x3 + 156, 197], [x3 + 168, 197]];
      s += jack(x3) + '<g transform="translate(0 -18)">' + body(x3) + '</g>';
      s += '<g opacity=".35"' + A('exOut', 0.6, 4.3) + '>' + tire(c3, 156) + '</g>';
      for (var i = 0; i < 5; i++) {
        var o = nutXY(c3, 156, i), f = P[i];
        s += g(A('exMove', 0.6, 3.5 + i * 0.12, { e: 'ease-in-out', v: '--dx:' + (o[0] - f[0]) + 'px;--dy:' + (o[1] - f[1]) + 'px' }), '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="4.5" fill="#e9ecf8" stroke="#5a6080" stroke-width="1.5"/>');
      }
      s += g(A('exFade', 0.4, 4.0), tx(x3 + 100, 244, 'Take the nuts off,', { a: 'middle', s: 14, w: 800 }) + tx(x3 + 100, 262, 'then the flat.', { a: 'middle', s: 14, w: 800 }));
      s += g(A('exFade', 0.5, 4.6), tx(320, 296, 'First: far off the road on flat ground, hazards on, parking brake on, block a wheel.', { a: 'middle', s: 13, f: MUTE }) +
        tx(320, 316, 'While it is up: a jack stand, or the spare slid under the frame, is a backup if the jack slips.', { a: 'middle', s: 13, f: MUTE }) +
        tx(320, 336, 'Never put any part of your body under a car held up only by a jack.', { a: 'middle', s: 13, f: '#ff8fab', w: 800 }) +
        tx(320, 358, 'Then: spare on, start the nuts by hand, lower it, and tighten in a star pattern.', { a: 'middle', s: 13, f: MUTE }) +
        tx(320, 382, 'Loosen BEFORE you jack: on the ground, the wheel can’t spin.', { a: 'middle', s: 14, f: YEL, w: 800 }));
      return s;
    } });

  /* 58. TPMS and fix-a-flat (data2.js "Tire pressure", data1.js "Flat tire and lifting") */
  X.push({ id: 'tpms', title: 'TPMS: the sensor, the dash light, and fix-a-flat', units: ['tires', 'road'], dur: 5.0, w: 640, h: 392,
    match: /TPMS|tire pressure monitoring|fix-?a-?flat|tire sealant kit/i,
    skip: /sidewall/i,
    lesson: null,
    cap: 'TPMS (tire pressure monitoring system): a sensor inside each wheel, and a light comes on in the dash when a tire is low. It has been required on new cars since September 2007 (starting with the 2008 models). For your class: your teacher says don’t use “fix-a-flat” spray in tires with TPMS sensors; it can ruin them. On a real car: many new cars come with a tire sealant kit instead of a spare, and the owner’s manual says when to use it. It is a temporary fix. Tell the tire shop, because the tire and sensor must be cleaned.',
    art: function () {
      var s = '', D = {}; (CC.dash || []).forEach(function (d) { D[d[0]] = d; });
      s += panel(10, 10, 310, 372, YEL) + panel(330, 10, 300, 372, '#ff8fab');
      s += tx(24, 36, 'TPMS: tire pressure monitoring', { s: 15, w: 800, f: YEL });
      /* a wheel with the tire cut open at the top, so the sensor shows */
      s += '<circle cx="110" cy="150" r="74" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="110" cy="150" r="50" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="2"/><circle cx="110" cy="150" r="38" fill="#5a6080"/><circle cx="110" cy="150" r="12" fill="#6b72a8"/>';
      s += '<path d="' + band(110, 150, 50, 72, 58, 122) + '" fill="#0e1124" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="4 3"/>';
      s += g(A('exPop', 0.45, 0.4), '<rect x="98" y="86" width="24" height="12" rx="3" fill="#4ab0f5" stroke="' + INK + '" stroke-width="1.5"/>');
      for (var k = 1; k <= 3; k++) {
        var r = 10 + 14 * k, ax = (122 + r * 0.82).toFixed(1), ay1 = (92 - r * 0.57).toFixed(1), ay2 = (92 + r * 0.57).toFixed(1);
        s += '<path d="M' + ax + ' ' + ay1 + ' A' + r + ' ' + r + ' 0 0 1 ' + ax + ' ' + ay2 + '" fill="none" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round"' + A('exFade', 0.4, 0.9 + k * 0.2, { n: 2 }) + '/>';
      }
      s += '<rect x="212" y="64" width="96" height="70" rx="10" fill="#07080f" stroke="#353a62" stroke-width="2"/>';
      var d = D.tpms, gray = d ? d[4].replace(/"C"/g, '"#3a3e55"') : tx(50, 50, '!', { a: 'middle', s: 40, w: 900, f: '#3a3e55' }), lit = d ? d[4].replace(/"C"/g, '"#ffb21a"') : tx(50, 50, '!', { a: 'middle', s: 40, w: 900, f: '#ffb21a' });
      s += '<svg x="220" y="70" width="80" height="56" viewBox="0 0 100 70">' + gray + '</svg>';
      s += g(A('exFlash', 1.2, 1.7), '<svg x="220" y="70" width="80" height="56" viewBox="0 0 100 70">' + lit + '</svg>');
      s += g(A('exFade', 0.4, 0.6), tx(110, 248, 'A sensor inside each wheel', { a: 'middle', s: 14, w: 800 }));
      s += g(A('exFade', 0.4, 2.0), tx(260, 156, 'Dash light:', { a: 'middle', s: 13, w: 800 }) + tx(260, 174, 'a tire is low', { a: 'middle', s: 13 }));
      s += g(A('exPop', 0.45, 2.5), tx(165, 300, 'Required on new cars since', { a: 'middle', s: 15 }) + tx(165, 326, 'September 2007', { a: 'middle', s: 22, w: 900, f: YEL }) + tx(165, 350, '(starting with the 2008 models)', { a: 'middle', s: 13, f: MUTE }));
      /* fix-a-flat: the goo coats the sensor */
      s += tx(344, 36, 'Fix-a-flat spray and TPMS', { s: 15, w: 800, f: '#ff8fab' });
      s += '<circle cx="420" cy="120" r="54" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="420" cy="120" r="36" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="2"/><circle cx="420" cy="120" r="10" fill="#6b72a8"/>';
      s += '<path d="' + band(420, 120, 36, 52, 58, 122) + '" fill="#0e1124" stroke="#a4aaca" stroke-width="1.5" stroke-dasharray="4 3"/>';
      s += '<rect x="409" y="74" width="22" height="10" rx="3" fill="#4ab0f5" stroke="' + INK + '" stroke-width="1.5"/>';
      s += '<rect x="440" y="64" width="6" height="12" rx="2" fill="' + LITE + '"/>';
      s += g(A('exPop', 0.45, 2.9), '<rect x="552" y="78" width="44" height="80" rx="8" fill="#e0a21a" stroke="#ffd98a" stroke-width="2"/><rect x="566" y="66" width="16" height="14" rx="3" fill="' + STEEL + '"/>' +
        '<rect x="556" y="104" width="36" height="22" rx="3" fill="#f4f4f8"/>' + tx(574, 119, 'FLAT', { a: 'middle', s: 10, w: 900, f: '#1b1d2a' }));
      s += drawPath('M574 66 C 562 44, 474 46, 443 64', '#c9cede', 4, 0.6, 3.2);
      s += g(A('exGrow', 0.6, 3.8, { v: '--k:0.2' }), '<ellipse cx="420" cy="80" rx="20" ry="11" fill="#e9e2c6" opacity=".9"/><path d="M402 86 q4 8 0 12 M414 88 q3 7 -1 11 M432 87 q4 6 1 10" fill="none" stroke="#e9e2c6" stroke-width="3" stroke-linecap="round"/>');
      s += g(A('exPop', 0.45, 4.3), check(456, 96, false));
      s += g(A('exFade', 0.4, 4.0), tx(420, 196, 'The goo coats the sensor.', { a: 'middle', s: 13, w: 800 }));
      var FY = ['your teacher says don’t use “fix-a-flat”', 'spray in tires with TPMS sensors;', 'it can ruin them.'],
        RC = ['many new cars come with a tire sealant kit', 'instead of a spare, and the owner’s manual', 'says when to use it. It is a temporary fix.', 'Tell the tire shop, because the tire and', 'sensor must be cleaned.'];
      var t1 = tx(344, 222, 'For your class:', { s: 13, w: 900, f: YEL }), t2 = tx(344, 293, 'On a real car:', { s: 13, w: 900, f: '#7cc8ff' });
      FY.forEach(function (l, j) { t1 += tx(344, 240 + 16 * j, l, { s: 12 }); });
      RC.forEach(function (l, j) { t2 += tx(344, 309 + 16 * j, l, { s: 12 }); });
      s += g(A('exFade', 0.5, 4.4), t1) + g(A('exFade', 0.5, 4.6), t2);
      return s;
    } });

  /* 59. Parts marked with the VIN, and the oil change reminder (data1.js "The VIN", "Stickers"; finalstyle.js "In 1994") */
  X.push({ id: 'vinparts', title: 'Parts marked with the VIN, and the oil change reminder', units: ['vin'], dur: 5.0, w: 640, h: 380,
    match: /VIN.{0,40}\bmarked\b|marked with the VIN|\bmarked\b.{0,60}\b(rims?|wheels)\b|oil change reminder|next service/i,
    skip: null,
    lesson: null,
    cap: 'To fight theft, many cars have the VIN (or a label tied to it) on the big parts thieves sell: the engine, the transmission, and body panels like doors, fenders, the hood, and bumpers. Wheels (rims) are not marked. For your class: your teacher ties this rule to 1994. On a real car: NHTSA’s parts-marking rule (the Theft Prevention Standard) began with some 1987 models, the car lines stolen most often, and grew over the years. And a windshield corner sticker that says when the next oil change is due is just an oil change reminder: not a door sticker, an emissions sticker, or a VIN.',
    art: function () {
      var s = '';
      function tag(x, y, t) { return g(A('exPop', 0.4, t), '<rect x="' + x + '" y="' + y + '" width="30" height="13" rx="3" fill="#f4f4f8" stroke="' + YEL + '" stroke-width="1.5"/>' + tx(x + 15, y + 10, 'VIN', { a: 'middle', s: 9, w: 900, f: '#1b1d2a' })); }
      s += tx(14, 30, 'Marked with the VIN, against theft', { s: 17, w: 800 });
      /* the car, front to the left; the engine and transmission show through the body */
      s += '<path d="M24 220 V186 Q26 168 50 166 L134 160 L184 118 Q194 110 210 110 H300 Q316 110 328 120 L372 160 Q404 164 406 186 V220 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/>';
      s += '<path d="M196 124 L160 158 H250 V124 Z M262 124 V158 H352 L322 128 Q316 124 306 124 Z" fill="#1b1e3a"/>';
      s += '<path d="M156 160 V214 M256 124 V214 M354 160 V214" stroke="#6f5fb8" stroke-width="2"/><rect x="16" y="196" width="14" height="20" rx="3" fill="' + STEEL + '"/><rect x="402" y="196" width="12" height="20" rx="3" fill="' + STEEL + '"/>';
      s += '<rect x="36" y="168" width="80" height="26" rx="4" fill="#2b2e40" stroke="' + LITE + '" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M44 176 H108 M44 184 H108" stroke="#5a6080" stroke-width="2"/>';
      s += '<path d="M118 176 H162 L156 200 H124 Z" fill="#2b2e40" stroke="' + LITE + '" stroke-width="1.5" stroke-dasharray="4 3"/>';
      [96, 330].forEach(function (x) { s += '<circle cx="' + x + '" cy="222" r="30" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + x + '" cy="222" r="14" fill="' + STEEL + '"/>'; });
      s += lab(30, 62, 1, 'Engine', 0.4, { ln: [40, 74, 66, 166] }) + tag(46, 174, 0.6);
      s += lab(104, 96, 2, 'Transmission', 1.0, { ln: [112, 108, 136, 174] }) + tag(124, 181, 1.2);
      s += lab(214, 62, 3, 'Body panels', 1.6, { ln: [222, 74, 204, 176] }) + g(A('exPop', 0.45, 1.6), tx(232, 84, 'doors, fenders, hood, bumpers', { s: 12, f: MUTE }));
      s += tag(70, 150, 1.8) + tag(176, 182, 1.9) + tag(280, 182, 2.0) + tag(366, 176, 2.1);
      s += g(A('exPop', 0.45, 2.6), '<circle cx="96" cy="222" r="36" fill="none" stroke="#ff8fab" stroke-width="3" stroke-dasharray="6 4"/><circle cx="330" cy="222" r="36" fill="none" stroke="#ff8fab" stroke-width="3" stroke-dasharray="6 4"/>' +
        check(126, 196, false) + check(360, 196, false) + tx(213, 272, 'Wheels (rims): NOT marked', { a: 'middle', s: 16, w: 900, f: '#ff8fab' }));
      s += g(A('exFade', 0.5, 3.0), tx(14, 300, 'For your class: your teacher ties this rule to 1994.', { s: 14, w: 800, f: YEL }) +
        tx(14, 322, 'On a real car: NHTSA’s parts-marking rule', { s: 13, w: 800, f: '#7cc8ff' }) + tx(14, 340, '(the Theft Prevention Standard) began with some', { s: 13 }) +
        tx(14, 356, '1987 models, the car lines stolen most often,', { s: 13 }) + tx(14, 372, 'and grew over the years.', { s: 13 }));
      /* the windshield corner sticker */
      s += panel(430, 44, 200, 326) + tx(530, 66, 'Windshield corner sticker', { a: 'middle', s: 13, w: 800 });
      s += '<path d="M444 150 L470 78 H616 V150 Z" fill="#22406b" opacity=".75" stroke="#6b8fc4"/>';
      s += g(A('exPop', 0.45, 3.2), '<rect x="536" y="88" width="72" height="50" rx="4" fill="#f4f4f8"/>' + tx(572, 104, 'NEXT SERVICE', { a: 'middle', s: 9, w: 900, f: '#555b75' }) + tx(572, 126, '48,500 mi', { a: 'middle', s: 13, w: 900, f: '#1b1d2a', m: 1 }));
      var R = [['Door jamb sticker', 'tires, GVWR, build date', false], ['Emissions sticker', 'under the hood: engine', false], ['VIN', '17 characters, no miles', false], ['Oil change reminder', 'when the next one is due', true]];
      R.forEach(function (r, j) {
        var y = 162 + 48 * j;
        s += g(A('exPop', 0.4, 3.5 + j * 0.25), '<rect x="440" y="' + y + '" width="180" height="42" rx="6" fill="' + (r[2] ? 'rgba(95,224,160,.14)' : '#1b1e3a') + '" stroke="' + (r[2] ? '#5fe0a0' : '#4a5080') + '" stroke-width="2"/>' +
          tx(450, y + 18, r[0], { s: 12, w: 800 }) + tx(450, y + 34, r[1], { s: 11, f: MUTE }) + check(604, y + 21, r[2]));
      });
      return s;
    } });

  /* ---------- sixth set (2026-12-15): the new practice questions that still had no animation ---------- */
  function tl(x, y, arr, o, dy) { var s = ''; arr.forEach(function (l, j) { s += tx(x, y + (dy || 16) * j, l, o); }); return s; }

  /* 60. Fire blanket, shop cords, and one person in the car (data1.js "Fire", "Shop rules") */
  X.push({ id: 'shopsafe', title: 'Fire blanket, shop cords, and one person in the car', units: ['safety'], dur: 5.6, w: 640, h: 384,
    match: /fire blanket|electrical cord|\bcord\b.{0,40}walkway|two people.{0,30}\bcar\b|one person in a car/i,
    skip: null,
    lesson: null,
    cap: 'A fire blanket smothers a fire on a person. Yell to warn others and pull the alarm too. A small fire in a trash can is fought with an extinguisher and PASS. Cords in walkways get taped down so nobody trips, and a cut cord is replaced, never taped. Cords should have grounded three-prong plugs. Only one person sits in a car that is being moved in the shop, even if the other one is watching. Tell the teacher, honk, and pump the brake pedal first.',
    art: function () {
      var s = '', SK = SKIN[3];
      s += panel(10, 10, 310, 190, '#ff8a4a') + panel(330, 10, 300, 190, YEL) + panel(10, 208, 620, 170, '#7cc8ff');
      /* A: the fire blanket */
      s += tx(24, 32, 'Fire blanket: a fire on a person', { s: 14, w: 800, f: '#ff8a4a' });
      s += '<path d="M22 150 H196" stroke="#4a5080" stroke-width="2"/>';
      s += '<circle cx="82" cy="74" r="12" fill="' + SK + '"/><path d="M58 150 Q60 92 82 90 Q104 92 106 150 Z" fill="#3d6fb8"/><path d="M98 102 L130 84" stroke="#3d6fb8" stroke-width="13" stroke-linecap="round"/><circle cx="137" cy="80" r="6" fill="' + SK + '"/>';
      s += '<g opacity="0"' + A('exOut', 0.5, 1.9) + '>' + fire(118, 96, 0.6, 0.3) + '</g>';
      s += g(A('exMove', 0.8, 1.2, { v: '--dx:0px;--dy:-54px' }), g(A('exFade', 0.3, 1.2), '<path d="M94 64 L160 68 L172 102 L150 128 L98 124 Z" fill="#d8cba0" stroke="#fff3b8" stroke-width="2"/><path d="M110 76 Q130 90 124 116 M138 74 Q150 96 142 120" fill="none" stroke="#b9ab7a" stroke-width="2"/>'));
      s += '<path d="M232 118 L238 150 H266 L272 118 Z" fill="#6b72a8" stroke="#a4aaca" stroke-width="2"/><rect x="228" y="112" width="48" height="8" rx="3" fill="#a4aaca"/>';
      s += fire(252, 112, 0.5, 0.5);
      s += '<rect x="286" y="116" width="16" height="34" rx="6" fill="#e8354b"/><rect x="291" y="108" width="6" height="9" fill="#3a3f5c"/>';
      s += tx(258, 62, 'Trash-can fire:', { a: 'middle', s: 11, w: 800, f: MUTE }) + tx(258, 77, 'extinguisher + PASS', { a: 'middle', s: 11, w: 800, f: MUTE });
      s += g(A('exFade', 0.4, 2.3), tl(24, 172, ['On a person: smother it with the blanket.', 'Also yell to warn others, pull the alarm.'], { s: 12 }, 17));
      /* B: cords */
      s += tx(344, 32, 'Cords in the shop', { s: 14, w: 800, f: YEL });
      s += '<rect x="334" y="72" width="14" height="50" rx="3" fill="#2b2e40" stroke="#4a5080" stroke-width="1.5"/><path d="M334 122 H618" stroke="#4a5080" stroke-width="2"/>';
      s += '<rect x="352" y="92" width="26" height="16" rx="3" fill="#3a3f5c" stroke="' + LITE + '" stroke-width="1.5"/><rect x="346" y="95" width="6" height="3" fill="' + LITE + '"/><rect x="346" y="102" width="6" height="3" fill="' + LITE + '"/><circle cx="365" cy="90" r="2.5" fill="' + LITE + '"/>';
      s += tx(358, 66, 'grounded 3-prong plug', { s: 11, f: MUTE });
      s += drawPath('M378 100 C 394 100, 396 118, 414 118 L 566 118', '#ff9a5b', 5, 0.8, 0.5);
      s += g(A('exFade', 0.4, 0.5), person(596, 120, SKIN[2], '#2fae5a', 1.5) + '<path d="M586 134 H562" stroke="#8d94c8" stroke-width="2"/><path d="M566 130 L560 134 L566 138" fill="none" stroke="#8d94c8" stroke-width="2"/>');
      [430, 468, 506, 542].forEach(function (x, j) { s += g(A('exPop', 0.35, 2.7 + j * 0.25), '<rect x="' + x + '" y="110" width="11" height="16" rx="2" fill="#dfe3f2" stroke="#8d94a8"/>'); });
      s += g(A('exFade', 0.4, 3.6), tx(468, 148, 'Tape it down so nobody trips.', { a: 'middle', s: 12 }) + tx(594, 152, 'walkway', { a: 'middle', s: 11, f: MUTE }));
      s += g(A('exPop', 0.45, 3.8), '<path d="M340 176 H370 M392 176 H424" stroke="#ff9a5b" stroke-width="5" stroke-linecap="round"/><path d="M370 176 l6 -4 M370 176 l5 4 M392 176 l-6 -4 M392 176 l-5 4" stroke="#e0a21a" stroke-width="2"/><rect x="372" y="168" width="18" height="16" rx="2" fill="#dfe3f2" stroke="#8d94a8"/>' + check(381, 162, false) + tx(440, 172, 'Cut cord: replace it,', { s: 12 }) + tx(440, 188, 'never tape it.', { s: 12 }));
      /* C: one person in the car */
      s += tx(24, 230, 'Moving a car in the shop', { s: 14, w: 800, f: '#7cc8ff' });
      function car(x, y, heads, t) {
        var h = '';
        heads.forEach(function (hx, j) { h += g(A('exPop', 0.35, t + j * 0.15), '<circle cx="' + hx + '" cy="11" r="5.5" fill="' + SKIN[j === 0 ? 1 : 4] + '"/>'); });
        return '<g transform="translate(' + x + ' ' + y + ') scale(1.1)"><path d="M0 40 V26 Q2 18 14 17 L30 16 L44 3 H84 L98 16 Q112 18 114 28 V40 Z" fill="#4a8ee0" stroke="#9cc4ff" stroke-width="2"/><path d="M46 5 H82 L94 16 H34 Z" fill="#1b1e3a"/>' + h + '<circle cx="28" cy="40" r="9" fill="#23253a" stroke="#6b72a8" stroke-width="3"/><circle cx="86" cy="40" r="9" fill="#23253a" stroke="#6b72a8" stroke-width="3"/></g>';
      }
      s += car(24, 266, [54, 70], 4.0) + g(A('exPop', 0.45, 4.5), check(86, 256, false));
      s += car(160, 266, [62], 4.2) + g(A('exPop', 0.45, 4.7), check(222, 256, true));
      s += g(A('exFade', 0.4, 4.8), tx(86, 334, 'Two inside: no,', { a: 'middle', s: 12, w: 800 }) + tx(86, 350, 'even with a watcher', { a: 'middle', s: 12 }) + tx(222, 334, 'One person', { a: 'middle', s: 12, w: 800 }) + tx(222, 350, 'at a time', { a: 'middle', s: 12 }));
      s += tx(320, 252, 'Before you move a car:', { s: 13, w: 800, f: YEL });
      ['Tell the teacher', 'Honk', 'Pump the brake pedal'].forEach(function (t, j) {
        var y = 262 + 36 * j;
        s += g(A('exPop', 0.4, 4.3 + j * 0.3), '<rect x="320" y="' + y + '" width="296" height="30" rx="8" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/>' + bd(340, y + 15, j + 1) + tx(362, y + 20, t, { s: 14 }));
      });
      return s;
    } });

  /* 61. Dipsticks by handle color, and left vs. right (data1.js "Under the hood", "Tires and the left side") */
  X.push({ id: 'dipside', title: 'Which dipstick, and which side is left?', units: ['vin'], dur: 5.4, w: 640, h: 376,
    match: /(red|orange|yellow) handle|transmission.{0,24}dipstick|ATF.{0,12}dipstick|\b(left|right) (front|rear) tire/i,
    skip: null,
    lesson: null,
    cap: 'The oil dipstick often has a yellow handle. The transmission dipstick often has a red or orange handle. Brake fluid has no dipstick: you check the level through the see-through reservoir on the master cylinder. Coolant has no dipstick either: you check it at the radiator and the see-through overflow tank. And left and right always mean as if you are sitting in the driver’s seat, so left is the driver’s side. Parking and where you stand do not change it.',
    art: function () {
      var s = '', P = [8, 166, 324, 482];
      function stick(cx, hand, fluid, t) {
        return '<rect x="' + (cx - 9) + '" y="76" width="18" height="70" rx="3" fill="#2b2e40" stroke="#4a5080" stroke-width="2"/>' +
          '<rect x="' + (cx - 44) + '" y="146" width="88" height="30" rx="6" fill="#23253a" stroke="#4a5080" stroke-width="2"/><rect x="' + (cx - 42) + '" y="156" width="84" height="18" rx="4" fill="' + fluid + '"/>' +
          g(A('exMove', 0.7, t, { v: '--dx:0px;--dy:-18px' }), '<rect x="' + (cx - 2) + '" y="66" width="4" height="86" fill="' + LITE + '"/><circle cx="' + cx + '" cy="58" r="12" fill="none" stroke="' + hand + '" stroke-width="7"/>');
      }
      P.forEach(function (x) { s += panel(x, 10, 150, 222); });
      s += tx(83, 32, 'Oil', { a: 'middle', s: 14, w: 800 }) + tx(241, 32, 'Transmission', { a: 'middle', s: 14, w: 800 }) + tx(399, 32, 'Brake fluid', { a: 'middle', s: 14, w: 800 }) + tx(557, 32, 'Coolant', { a: 'middle', s: 14, w: 800 });
      s += stick(83, '#ffd34d', '#c58a2a', 0.4) + stick(241, '#ff6a3d', '#d6403a', 0.9);
      s += g(A('exFade', 0.4, 1.0), tl(83, 192, ['Oil dipstick:', 'often a yellow', 'handle'], { a: 'middle', s: 12 }, 15) + tl(241, 192, ['Transmission (ATF):', 'often a red or', 'orange handle'], { a: 'middle', s: 12 }, 15));
      /* brake fluid: a see-through reservoir, no dipstick */
      s += g(A('exFade', 0.4, 1.6), '<path d="M376 78 V140 H430 V78" fill="rgba(124,200,255,.10)" stroke="#a4aaca" stroke-width="2.5"/><rect x="378" y="108" width="50" height="30" fill="#e8c46a" opacity=".9"/><path d="M376 94 H430 M376 124 H430" stroke="#ff8fab" stroke-width="1.5" stroke-dasharray="4 3"/>' + tx(372, 98, 'MAX', { a: 'end', s: 10, f: MUTE }) + tx(372, 128, 'MIN', { a: 'end', s: 10, f: MUTE }));
      s += g(A('exPop', 0.4, 2.0), '<path d="M450 66 V98" stroke="#8d94a8" stroke-width="3" stroke-dasharray="5 4"/><circle cx="450" cy="58" r="8" fill="none" stroke="#8d94a8" stroke-width="3" stroke-dasharray="4 3"/>' + check(450, 118, false));
      s += g(A('exFade', 0.4, 2.2), tl(399, 192, ['No dipstick:', 'look through the', 'see-through reservoir'], { a: 'middle', s: 12 }, 15));
      /* coolant: the radiator and the see-through overflow tank */
      s += g(A('exFade', 0.4, 2.4), '<rect x="512" y="82" width="38" height="68" rx="5" fill="#2b2e40" stroke="#a4aaca" stroke-width="2.5"/><path d="M518 92 H544 M518 102 H544 M518 112 H544 M518 122 H544 M518 132 H544" stroke="#6b72a8" stroke-width="2"/>' +
        '<path d="M572 96 V146 H604 V96" fill="rgba(124,200,255,.10)" stroke="#a4aaca" stroke-width="2.5"/><rect x="574" y="116" width="28" height="28" fill="#5fe0a0" opacity=".85"/><path d="M572 112 H604" stroke="#ff8fab" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M550 130 H572" stroke="#a4aaca" stroke-width="3"/>');
      s += g(A('exPop', 0.4, 2.8), check(590, 80, false) + '<path d="M594 56 V72" stroke="#8d94a8" stroke-width="3" stroke-dasharray="4 3"/>');
      s += g(A('exFade', 0.4, 2.9), tl(557, 192, ['No dipstick:', 'check the radiator', 'and overflow tank'], { a: 'middle', s: 12 }, 15));
      /* left and right: seen from above, front of the car up */
      s += panel(8, 242, 624, 126, '#7cc8ff');
      s += '<rect x="132" y="256" width="56" height="104" rx="22" fill="#4a8ee0" stroke="#9cc4ff" stroke-width="2"/><rect x="140" y="272" width="40" height="22" rx="5" fill="#1b1e3a"/><rect x="140" y="322" width="40" height="18" rx="5" fill="#1b1e3a"/>';
      [[124, 266], [188, 266], [124, 322], [188, 322]].forEach(function (p) { s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="9" height="22" rx="3" fill="#23253a" stroke="#8d94c8" stroke-width="1.5"/>'; });
      s += '<circle cx="146" cy="304" r="6" fill="' + SKIN[0] + '"/><circle cx="146" cy="304" r="10" fill="none" stroke="#c9cede" stroke-width="2"/><path d="M146 310 V318" stroke="#c9cede" stroke-width="3"/>';
      s += tx(160, 270, 'front', { a: 'middle', s: 10, f: MUTE });
      s += g(A('exPop', 0.5, 3.3), '<rect x="118" y="260" width="22" height="34" rx="6" fill="rgba(111,220,140,.16)" stroke="#6fdc8c" stroke-width="3"/>' + tx(108, 281, 'Left front tire', { a: 'end', s: 12, w: 800, f: '#8ce8a6' }));
      s += g(A('exFade', 0.4, 3.7), tx(106, 326, 'LEFT:', { a: 'end', s: 14, w: 900, f: YEL }) + tx(106, 342, 'driver’s side', { a: 'end', s: 12 }) + tx(214, 326, 'RIGHT:', { s: 14, w: 900, f: '#7cc8ff' }) + tx(214, 342, 'passenger side', { s: 12 }));
      s += g(A('exFade', 0.5, 4.2), tl(330, 290, ['Left and right are as if you', 'are sitting in the driver’s seat.', 'Parking and where you stand', 'do not change it.'], { s: 14 }, 20));
      return s;
    } });

  /* 62. Synthetic oil, and why it still gets changed (data1.js "Additives, synthetic, sludge") */
  X.push({ id: 'synthoil', title: 'Synthetic oil, and why it still gets changed', units: ['oil'], dur: 5.4, w: 640, h: 352,
    match: /synthetic oil|made in a lab|\bsludge\b/i,
    skip: null,
    lesson: null,
    cap: 'Synthetic oil is made in a lab. It lasts longer and handles heat and cold better, and most new cars come with it. But it still gets dirty and its additives still wear out, so it still gets changed. If oil is never changed, it turns into sludge: a thick tar that clogs passages and kills engines.',
    art: function () {
      var s = '';
      s += panel(8, 10, 204, 190, '#7cc8ff') + panel(218, 10, 204, 190, '#5fe0a0') + panel(428, 10, 204, 190, '#ffb34a') + panel(8, 208, 250, 136, '#5fe0a0') + panel(266, 208, 366, 136, '#ff8fab');
      /* made in a lab: a flask pours into a bottle */
      s += tx(110, 32, 'Made in a lab', { a: 'middle', s: 14, w: 800, f: '#7cc8ff' });
      s += '<path d="M56 76 V96 L36 140 Q32 154 46 154 H86 Q100 154 96 140 L76 96 V76 Z" fill="rgba(124,200,255,.12)" stroke="#a4aaca" stroke-width="2.5"/><rect x="52" y="70" width="28" height="8" rx="3" fill="#a4aaca"/>';
      s += g(A('exGrow', 1.2, 0.3, { v: '--k:0.2;--o:center bottom' }), '<path d="M42 140 Q40 148 46 150 H86 Q92 148 90 140 Z" fill="#e8c46a"/>');
      [[58, 128], [70, 120], [64, 108]].forEach(function (b, j) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="3.5" fill="#fff3b8"' + A('exBob', 0.9, 0.4 + j * 0.2, { n: 2, e: 'ease-in-out', v: '--dy:-8px' }) + '/>'; });
      s += drawPath('M96 132 H132', '#a4aaca', 3, 0.5, 1.4);
      s += g(A('exPop', 0.45, 1.8), '<rect x="140" y="100" width="44" height="66" rx="9" fill="#e8c46a" stroke="#fff3b8" stroke-width="2"/><rect x="150" y="88" width="24" height="14" rx="3" fill="#3a3f5c"/><rect x="144" y="120" width="36" height="26" rx="3" fill="#f4f4f8"/>' + tx(162, 138, 'SYN', { a: 'middle', s: 12, w: 900, f: '#1b1e3a' }));
      s += g(A('exFade', 0.4, 2.0), tl(110, 184, ['Synthetic oil is the oil itself'], { a: 'middle', s: 11 }, 14));
      /* lasts longer */
      s += tx(320, 32, 'Lasts longer', { a: 'middle', s: 14, w: 800, f: '#5fe0a0' });
      s += tx(232, 74, 'Regular oil', { s: 12 }) + '<rect x="232" y="82" width="176" height="16" rx="5" fill="#23253a"/>';
      s += g(A('exScaleX', 0.7, 0.8, { v: '--sx:0;--o:left center' }), '<rect x="232" y="82" width="84" height="16" rx="5" fill="#c58a2a"/>');
      s += tx(232, 132, 'Synthetic oil', { s: 12 }) + '<rect x="232" y="140" width="176" height="16" rx="5" fill="#23253a"/>';
      s += g(A('exScaleX', 1.2, 1.5, { v: '--sx:0;--o:left center' }), '<rect x="232" y="140" width="164" height="16" rx="5" fill="#5fe0a0"/>');
      s += g(A('exFade', 0.4, 2.6), tx(320, 184, 'Lasts longer than regular oil', { a: 'middle', s: 11 }));
      /* heat and cold */
      s += tx(530, 32, 'Heat and cold', { a: 'middle', s: 14, w: 800, f: '#ffb34a' });
      s += '<circle cx="480" cy="84" r="16" fill="#ffd34d"/>' + '<path d="M480 56 V62 M480 106 V112 M452 84 H458 M502 84 H508 M460 64 l4 4 M496 100 l4 4 M500 64 l-4 4 M464 100 l-4 4" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/>';
      s += '<path d="M580 84 H612 M596 68 V100 M584 72 L608 96 M608 72 L584 96" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round"/>';
      s += g(A('exPop', 0.45, 1.6), '<path d="M530 108 Q512 134 530 150 Q548 134 530 108 Z" fill="#e8c46a" stroke="#fff3b8" stroke-width="2"/>' + check(546, 112, true));
      s += g(A('exFade', 0.4, 2.6), tx(530, 176, 'Handles heat and', { a: 'middle', s: 11 }) + tx(530, 190, 'cold better', { a: 'middle', s: 11 }));
      /* most new cars */
      s += tx(22, 230, 'Most new cars come with it', { s: 14, w: 800, f: '#5fe0a0' });
      s += g(A('exPop', 0.45, 3.0), '<g transform="translate(28 258) scale(1.15)"><path d="M0 40 V26 Q2 18 14 17 L30 16 L44 3 H84 L98 16 Q112 18 114 28 V40 Z" fill="#a685f2" stroke="#d6c8ff" stroke-width="2"/><path d="M46 5 H82 L94 16 H34 Z" fill="#1b1e3a"/><circle cx="28" cy="40" r="9" fill="#23253a" stroke="#6b72a8" stroke-width="3"/><circle cx="86" cy="40" r="9" fill="#23253a" stroke="#6b72a8" stroke-width="3"/></g>' +
        '<rect x="176" y="270" width="30" height="46" rx="7" fill="#e8c46a" stroke="#fff3b8" stroke-width="2"/><rect x="183" y="262" width="16" height="10" rx="2" fill="#3a3f5c"/>' + tx(191, 298, 'SYN', { a: 'middle', s: 9, w: 900, f: '#1b1e3a' }));
      s += g(A('exFade', 0.4, 3.2), tx(133, 334, 'Many carmakers fill new cars with it', { a: 'middle', s: 11 }));
      /* still change it: the oil path clogs without a change */
      s += tx(280, 230, 'Never change it? Sludge.', { s: 14, w: 800, f: '#ff8fab' });
      s += '<rect x="282" y="248" width="330" height="26" rx="13" fill="#1b1d2a" stroke="#6b72a8" stroke-width="2"/>';
      s += drawPath('M296 261 H412', '#e8c46a', 6, 0.6, 3.4);
      s += g(A('exGrow', 1.2, 4.0, { v: '--k:0.1;--o:center center' }), '<ellipse cx="480" cy="261" rx="58" ry="11" fill="#4a3216"/><path d="M430 258 q10 -10 22 -4 q14 -8 26 -2 q14 -8 26 0 q12 -4 24 4" fill="none" stroke="#2c1e0c" stroke-width="3"/>');
      s += g(A('exPop', 0.45, 5.0), check(596, 318, false));
      s += g(A('exFade', 0.4, 4.4), tl(282, 300, ['Oil gets dirty and its additives wear out,', 'even synthetic oil: so it is still changed.', 'Skip it: a thick tar clogs passages.'], { s: 11.5 }, 14.5));
      return s;
    } });

  /* 63. Inside the brake: the O-ring, pad slots, vented rotors, and pad fade (data2.js "Brakes: parts") */
  X.push({ id: 'brakeparts', title: 'Inside the brake: O-ring, pad slots, rotor fins, and fade', units: ['brakes'], dur: 5.4, w: 640, h: 384,
    match: /square-cut|O-ring|pads? (have )?slots|slots.{0,40}(gas|dust)|gas fade|pad fade|\bvented\b|cooling fins/i,
    skip: null,
    lesson: null,
    cap: 'A square-cut O-ring seals around the caliper piston, and it pulls the piston back a little when you let off the pedal. Pads have slots to let out gas and dust, which prevents gas fade. A solid rotor is one piece (often used in the rear). A vented rotor has cooling fins inside. Pad fade: the pedal stays firm, but the pads are too hot to grip, so the car will not slow down well. Fluid boil is different: the fluid boils into bubbles, and the pedal goes soft and sinks.',
    art: function () {
      var s = '';
      s += panel(10, 10, 300, 178, YEL) + panel(330, 10, 300, 178, '#ffb34a') + panel(10, 196, 300, 178, '#7cc8ff') + panel(330, 196, 300, 178, '#ff8fab');
      /* 1: the O-ring */
      s += tx(24, 32, 'The square-cut O-ring', { s: 14, w: 800, f: YEL });
      s += '<rect x="24" y="60" width="152" height="66" rx="6" fill="#2b2e40" stroke="#4a5080" stroke-width="2"/><rect x="40" y="72" width="136" height="42" fill="#161935"/><rect x="42" y="74" width="58" height="38" fill="#e8c46a" opacity=".75"/>';
      s += '<rect x="182" y="64" width="16" height="58" rx="2" fill="#8a6a4a" stroke="#c9a77a"/><rect x="204" y="52" width="14" height="82" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="1.5"/>';
      s += g(A('exShuttle', 1.8, 0.8, { e: 'ease-in-out', v: '--dx:8px' }), '<rect x="100" y="74" width="72" height="38" rx="3" fill="#a4aaca" stroke="#eef0fa" stroke-width="1.5"/>');
      s += '<rect x="132" y="68" width="8" height="8" fill="' + YEL + '"/><rect x="132" y="110" width="8" height="8" fill="' + YEL + '"/>';
      s += tx(136, 50, 'O-ring', { a: 'middle', s: 11, w: 800, f: YEL }) + '<path d="M136 53 V67" stroke="' + YEL + '" stroke-width="1.5"/>';
      s += tx(188, 58, 'pad', { a: 'middle', s: 11, f: MUTE }) + tx(240, 46, 'rotor', { a: 'middle', s: 11, f: MUTE });
      s += g(A('exFade', 0.4, 1.0), tx(24, 150, 'Pedal down: the piston pushes the pad.', { s: 12 }) + tx(24, 168, 'Let off: the O-ring pulls it back a little.', { s: 12 }));
      /* 2: the slots */
      s += tx(344, 32, 'Slots in the pads', { s: 14, w: 800, f: '#ffb34a' });
      s += '<rect x="354" y="66" width="72" height="62" rx="5" fill="#8a6a4a" stroke="#c9a77a" stroke-width="2"/><rect x="474" y="66" width="72" height="62" rx="5" fill="#8a6a4a" stroke="#c9a77a" stroke-width="2"/><rect x="505" y="66" width="10" height="62" fill="#161935"/>';
      [[372, 84], [392, 100], [380, 114], [404, 82]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#b8bfd0" opacity=".8"/>'; });
      s += g(A('exFade', 0.4, 1.0), check(390, 56, false));
      [[0.8, 0], [1.1, 1], [1.4, 2]].forEach(function (p, j) { s += '<circle cx="' + (508 + (j - 1) * 4) + '" cy="' + (52 - j * 8) + '" r="4.5" fill="#b8bfd0"' + A('exMove', 0.9, 1.3 + p[0] * 0.5, { v: '--dx:0px;--dy:' + (40 + j * 8) + 'px' }) + '/>'; });
      s += g(A('exPop', 0.4, 2.4), check(540, 56, true));
      s += tx(390, 146, 'no slots', { a: 'middle', s: 11, f: MUTE }) + tx(510, 146, 'slots', { a: 'middle', s: 11, f: MUTE });
      s += g(A('exFade', 0.4, 2.6), tx(344, 166, 'Stuck gas and dust: gas fade.', { s: 12 }) + tx(344, 182, 'Slots let it out.', { s: 12 }));
      /* 3: solid and vented rotors, cut open */
      s += tx(24, 218, 'Rotors: solid or vented', { s: 14, w: 800, f: '#7cc8ff' });
      s += '<rect x="48" y="238" width="44" height="76" rx="3" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="1.5"/>';
      s += '<rect x="168" y="238" width="12" height="76" rx="2" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="1.5"/><rect x="204" y="238" width="12" height="76" rx="2" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="1.5"/>';
      [246, 266, 286, 306].forEach(function (y) { s += '<rect x="180" y="' + y + '" width="24" height="8" fill="#6b72a8"/>'; });
      [[190, 252], [190, 272], [190, 292]].forEach(function (p, j) { s += g(A('exFlow', 0.9, 1.0 + j * 0.3, { n: 2, v: '--fl:12' }), '<path d="M' + p[0] + ' ' + (p[1] + 16) + ' V' + p[1] + '" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4" fill="none"/>'); });
      s += g(A('exFade', 0.4, 1.0), tl(70, 334, ['Solid:', 'one piece,', 'often rear'], { a: 'middle', s: 12 }, 14) + tl(192, 334, ['Vented: cooling', 'fins inside'], { a: 'middle', s: 12 }, 14));
      /* 4: pad fade vs. fluid boil */
      s += tx(344, 218, 'Pad fade vs. fluid boil', { s: 14, w: 800, f: '#ff8fab' });
      s += '<rect x="396" y="238" width="10" height="48" rx="3" fill="' + STEEL + '"/><rect x="380" y="286" width="42" height="9" rx="3" fill="#c9cede"/>';
      s += g(A('exPop', 0.45, 1.6), '<rect x="430" y="258" width="14" height="42" rx="2" fill="#ff7a3d"/><rect x="448" y="252" width="9" height="54" fill="#ff5a3d"/><path d="M436 250 q-4 -8 0 -14 M448 246 q-4 -8 0 -14" fill="none" stroke="#ffb34a" stroke-width="2.5" stroke-linecap="round"/>');
      s += g(A('exMove', 0.8, 1.8, { v: '--dx:0px;--dy:-18px' }), '<rect x="556" y="238" width="10" height="66" rx="3" fill="' + STEEL + '"/><rect x="540" y="304" width="42" height="9" rx="3" fill="#c9cede"/>');
      s += '<path d="M596 252 V306 H614 V252" fill="none" stroke="#a4aaca" stroke-width="2"/>';
      s += g(A('exPop', 0.4, 2.6), '<circle cx="605" cy="296" r="3.5" fill="#dfe9ff"/><circle cx="607" cy="282" r="4" fill="#dfe9ff"/><circle cx="604" cy="268" r="3" fill="#dfe9ff"/>');
      s += g(A('exFade', 0.4, 2.0), tl(412, 332, ['Pad fade:', 'pedal stays firm,', 'hot pads can’t grip'], { a: 'middle', s: 12 }, 15) + tl(566, 332, ['Fluid boil:', 'pedal goes soft', 'and sinks'], { a: 'middle', s: 12 }, 15));
      return s;
    } });

  /* 64. The tire machine order, repairing a nail hole, and M+S (data2.js "Tire machine", "Repairs", "UTQG") */
  X.push({ id: 'tirefix', title: 'The tire machine order, repairing a nail hole, and M+S', units: ['tires'], dur: 5.6, w: 640, h: 404,
    match: /valve core|bead breaker|tire machine|plug.?patch|plug a nail|nail.{0,40}(tread|hole)|\bM\+S\b|mud and snow rated/i,
    skip: null,
    lesson: null,
    cap: 'On the tire machine the order is: valve core out to let the air out, then the bead breaker loosens the bead, then lube the bead, then clamp the wheel, then the mount head and bar lift the bead over. A hole up to 1/4 inch (6 mm) in the tread can be repaired; never repair the sidewall. For your class: your lab plugs it from the outside. On a real car: the Tire Industry Association says a permanent repair means taking the tire off the rim and using a plug-patch from the inside. M+S means mud and snow rated. It is a different mark from the UTQG traction grade, which is only about wet pavement.',
    art: function () {
      var s = '';
      s += panel(10, 10, 620, 150, YEL) + panel(10, 168, 420, 226, '#5fe0a0') + panel(438, 168, 192, 226, '#7cc8ff');
      s += tx(24, 32, 'On the tire machine, in order', { s: 14, w: 800, f: YEL });
      var ST = [['Valve core out', 'lets the air out'], ['Bead breaker', 'loosens the bead'], ['Lube the bead', ''], ['Clamp the wheel', ''], ['Mount head + bar', 'lift the bead over']];
      function wheel(cx, cy) { return '<circle cx="' + cx + '" cy="' + cy + '" r="27" fill="#23253a" stroke="#4a5080" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="17" fill="' + STEEL + '" stroke="' + LITE + '" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#6b72a8"/>'; }
      ST.forEach(function (st, k) {
        var cx = 74 + 122 * k, t = 0.3 + k * 0.45, ic = wheel(cx, 82), j;
        if (k === 0) { ic += '<rect x="' + (cx - 3) + '" y="44" width="6" height="12" rx="2" fill="' + LITE + '"/>' + g(A('exMove', 0.7, t + 0.2, { v: '--dx:0px;--dy:14px' }), '<rect x="' + (cx - 1.5) + '" y="48" width="3" height="9" fill="' + YEL + '"/>'); for (j = 0; j < 3; j++) ic += g(A('exFade', 0.4, t + 0.5 + j * 0.2), '<path d="M' + (cx + 8 + j * 8) + ' ' + (58 + j * 6) + ' h8" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round"/>'); }
        if (k === 1) ic += g(A('exMove', 0.6, t, { v: '--dx:14px;--dy:0px' }), '<path d="M' + (cx + 28) + ' 62 L' + (cx + 62) + ' 56 L' + (cx + 62) + ' 100 L' + (cx + 28) + ' 96 Z" fill="#c9cede" stroke="#eef0fa" stroke-width="1.5" transform="translate(-10 0)"/>');
        if (k === 2) { ic += g(A('exPop', 0.4, t), '<rect x="' + (cx + 16) + '" y="50" width="16" height="30" rx="4" fill="#5fe0a0"/><rect x="' + (cx + 20) + '" y="42" width="8" height="10" fill="#3a3f5c"/>'); for (j = 0; j < 3; j++) ic += '<circle cx="' + (cx + 4 + j * 8) + '" cy="' + (56 + j * 14) + '" r="3.2" fill="#5fe0a0"' + A('exPop', 0.3, t + 0.3 + j * 0.15) + '/>'; }
        if (k === 3) { [[-34, -8], [24, -8], [-34, 14], [24, 14]].forEach(function (p, q) { ic += g(A('exMove', 0.5, t + q * 0.05, { v: '--dx:' + (p[0] < 0 ? -10 : 10) + 'px;--dy:0px' }), '<rect x="' + (cx + p[0]) + '" y="' + (82 + p[1] - 5) + '" width="10" height="12" rx="2" fill="#c9cede" stroke="#eef0fa" stroke-width="1.2"/>'); }); }
        if (k === 4) ic += '<rect x="' + (cx - 4) + '" y="40" width="8" height="18" rx="2" fill="#c9cede"/>' + g(A('exRot', 0.8, t, { v: '--r:12deg;--tb:view-box;--o:' + (cx + 30) + 'px 60px' }), '<path d="M' + (cx - 6) + ' 56 L' + (cx + 38) + ' 70" stroke="#eef0fa" stroke-width="5" stroke-linecap="round"/>');
        s += g(A('exPop', 0.4, t), '<rect x="' + (cx - 56) + '" y="40" width="112" height="84" rx="8" fill="rgba(245,197,55,.06)" stroke="#4a5080" stroke-width="1.5"/>' + bd(cx - 42, 54, k + 1)) + ic;
        s += g(A('exFade', 0.4, t + 0.2), tx(cx, 140, st[0], { a: 'middle', s: 11.5, w: 800 }) + (st[1] ? tx(cx, 154, st[1], { a: 'middle', s: 11, f: MUTE }) : ''));
      });
      /* the repair */
      s += tx(24, 190, 'A nail in the tread', { s: 14, w: 800, f: '#5fe0a0' });
      s += '<path d="M40 304 V270 Q40 244 70 244 H156 Q186 244 186 270 V304" fill="none" stroke="#3b4170" stroke-width="20" stroke-linejoin="round"/>';
      s += '<path d="M40 304 V270 Q40 244 70 244 H156 Q186 244 186 270 V304" fill="none" stroke="#4a5080" stroke-width="1.5"/>';
      s += '<g opacity="0"' + A('exOut', 0.5, 1.2) + '><path d="M113 206 V250" stroke="#d6d9e8" stroke-width="4"/><circle cx="113" cy="204" r="7" fill="#d6d9e8"/></g>';
      s += g(A('exMove', 0.7, 1.9, { v: '--dx:0px;--dy:-20px' }), g(A('exFade', 0.3, 1.9), '<rect x="109" y="236" width="8" height="26" rx="3" fill="#ff9a5b"/><rect x="92" y="260" width="42" height="7" rx="3" fill="#ff9a5b"/>'));
      s += g(A('exPop', 0.4, 2.7), tx(106, 226, 'outside: class', { a: 'middle', s: 11, w: 800, f: YEL }) + tx(104, 284, 'inside: real car', { a: 'middle', s: 11, w: 800, f: '#7cc8ff' }) + check(170, 232, true) + '<circle cx="170" cy="280" r="9" fill="none" stroke="#7cc8ff" stroke-width="2.5"/><path d="M165 280 l4 4 l7 -9" fill="none" stroke="#7cc8ff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>');
      s += g(A('exPop', 0.45, 3.1), '<rect x="26" y="262" width="28" height="44" rx="8" fill="rgba(255,123,143,.14)" stroke="#ff7b8f" stroke-width="3" stroke-dasharray="7 4"/>' + check(40, 318, false) + tx(58, 322, 'Never the sidewall', { s: 12, w: 800, f: '#ff9aab' }));
      s += g(A('exFade', 0.4, 3.4), tl(24, 352, ['Tread only. For a hole up to 1/4 inch.', 'The sidewall flexes, so it is not repaired.'], { s: 11.5 }, 15));
      s += g(A('exFade', 0.5, 3.8), tl(214, 212, ['For your class:'], { s: 12, w: 900, f: YEL }) + tl(214, 228, ['your lab plugs it from the outside.'], { s: 11 }) + tl(214, 262, ['On a real car:'], { s: 12, w: 900, f: '#7cc8ff' }) + tl(214, 278, ['the Tire Industry Association says', 'a permanent repair means taking', 'the tire off the rim and using a', 'plug-patch from the inside.'], { s: 11 }, 15));
      /* M+S */
      s += tx(452, 190, 'M+S on a tire', { s: 14, w: 800, f: '#7cc8ff' });
      s += g(A('exPop', 0.45, 4.2), '<rect x="458" y="202" width="76" height="40" rx="8" fill="#f4f4f8"/>' + tx(496, 231, 'M+S', { a: 'middle', s: 24, w: 900, f: '#1b1d2a' }) + '<path d="M566 222 m-14 0 h28 m-14 -14 v28 m-10 -10 l20 20 m0 -20 l-20 20" stroke="#dfe9ff" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="602" cy="228" rx="14" ry="9" fill="#6b4a2a"/>');
      s += g(A('exFade', 0.4, 4.5), tl(452, 266, ['Mud and snow rated'], { s: 13, w: 800 }));
      s += '<path d="M452 278 H616" stroke="#353a62" stroke-width="2"/>';
      s += g(A('exFade', 0.4, 4.9), tl(452, 300, ['A different mark from the', 'UTQG traction grade', '(AA, A, B, C), which is', 'only about wet pavement.'], { s: 11.5 }, 15) + '<path d="M590 350 Q578 370 590 382 Q602 370 590 350 Z" fill="#4ab0f5"/>');
      return s;
    } });

  /* 65. Buying a car: rebates, inflation, where to buy, and the test drive (data2.js "Used and new cars") */
  X.push({ id: 'buyplan', title: 'Buying a car: rebates, rising costs, where to buy, and the test drive', units: ['usedcar'], dur: 5.6, w: 640, h: 404,
    match: /rebate|incentive|inflation|interest rate|reason to buy from a dealer|buy from a dealer|test.?drive|online seller|auction/i,
    skip: null,
    lesson: null,
    cap: 'A rebate or incentive is money off from the maker, which can lower the price more. Taxes and fees are added on top. Inflation and higher interest rates raise what cars and car loans cost. A dealer gives more paperwork and protection, sometimes a warranty or certified pre-owned, and usually costs more. A private seller is often cheaper and usually knows the car’s history better, but sells it as is, with no warranty. Online sellers and auctions are convenient but harder to inspect, so a history report on the VIN and a mechanic’s inspection are still a good idea. On a test drive, check the brakes, steering pull, noises, warning lights, and smoke.',
    art: function () {
      var s = '';
      s += panel(10, 10, 300, 150, '#5fe0a0') + panel(330, 10, 300, 150, '#ff8a4a') + panel(10, 168, 300, 226, YEL) + panel(330, 168, 300, 226, '#7cc8ff');
      /* 1: rebates, then taxes and fees */
      s += tx(24, 32, 'Rebate: money off the price', { s: 14, w: 800, f: '#5fe0a0' });
      s += tx(24, 56, 'Price on the car', { s: 11 }) + '<rect x="24" y="61" width="200" height="18" rx="5" fill="#4a8ee0"/>';
      s += tx(24, 94, 'Rebate or incentive: money off from the maker', { s: 11 }) + '<rect x="24" y="99" width="140" height="18" rx="5" fill="#4a8ee0"/>';
      s += g(A('exMove', 0.8, 1.0, { v: '--dx:-72px;--dy:0px' }), '<rect x="236" y="99" width="60" height="18" rx="5" fill="#5fe0a0"/>' + tx(266, 113, '− off', { a: 'middle', s: 11, w: 900, f: '#06240f' }));
      s += tx(24, 132, 'Then taxes and fees are added', { s: 11 }) + '<rect x="24" y="137" width="140" height="18" rx="5" fill="#4a8ee0"/>';
      s += g(A('exScaleX', 0.8, 2.2, { v: '--sx:0;--o:left center' }), '<rect x="164" y="137" width="48" height="18" rx="5" fill="#ff8a4a"/>');
      s += g(A('exFade', 0.4, 2.8), tx(222, 151, '+ added', { s: 11, w: 800, f: '#ffb34a' }));
      /* 2: inflation and interest rates */
      s += tx(344, 32, 'Inflation and interest rates', { s: 14, w: 800, f: '#ff8a4a' });
      s += g(A('exPop', 0.4, 0.5), '<rect x="344" y="46" width="120" height="48" rx="9" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/><circle cx="356" cy="58" r="3.5" fill="#4a5080"/>' + tx(360, 82, 'Car price', { s: 13, w: 800 }));
      s += g(A('exPop', 0.4, 0.8), '<rect x="478" y="46" width="138" height="48" rx="9" fill="#1b1e3a" stroke="#4a5080" stroke-width="2"/><circle cx="490" cy="58" r="3.5" fill="#4a5080"/>' + tx(494, 82, 'Car loan cost', { s: 13, w: 800 }));
      s += g(A('exMove', 0.8, 1.3, { v: '--dx:0px;--dy:20px' }), arrow(448, 86, 448, 52, '#ff8a4a', 4) + arrow(600, 86, 600, 52, '#ff8a4a', 4));
      s += g(A('exFade', 0.4, 2.2), tl(344, 120, ['Inflation and higher interest rates', 'raise what cars and car loans cost.'], { s: 12 }, 17));
      /* 3: where to buy */
      s += tx(24, 190, 'Where to buy', { s: 14, w: 800, f: YEL });
      var ROWS = [['Dealer: more paperwork and protection,', 'sometimes a warranty or certified', 'pre-owned. Usually costs more.'], ['Private seller: often cheaper, and usually', 'knows the car’s history better. No', 'warranty: sold “as is.”'], ['Online or auction: convenient, but', 'harder to inspect. A history report', 'and a mechanic’s inspection help.']];
      ROWS.forEach(function (r, j) {
        var y = 198 + 64 * j, ic = '';
        if (j === 0) ic = '<rect x="24" y="' + (y + 28) + '" width="30" height="22" fill="#6b72a8"/><path d="M20 ' + (y + 28) + ' L39 ' + (y + 14) + ' L58 ' + (y + 28) + ' Z" fill="#a685f2"/><rect x="35" y="' + (y + 36) + '" width="8" height="14" fill="#1b1e3a"/>';
        if (j === 1) ic = person(38, y + 54, SKIN[5], '#2fae5a', 1.1);
        if (j === 2) ic = '<rect x="18" y="' + (y + 12) + '" width="40" height="28" rx="3" fill="#1b1e3a" stroke="#a4aaca" stroke-width="2"/><rect x="26" y="' + (y + 40) + '" width="24" height="4" fill="#a4aaca"/><path d="M26 ' + (y + 32) + ' h24 M30 ' + (y + 26) + ' l4 -5 h12 l4 5 Z" stroke="#7cc8ff" stroke-width="2" fill="none"/>';
        s += g(A('exPop', 0.45, 3.0 + j * 0.4), '<rect x="14" y="' + y + '" width="292" height="58" rx="8" fill="#1b1e3a" stroke="#353a62" stroke-width="1.5"/>' + ic + tl(66, y + 18, r, { s: 11 }, 15));
      });
      /* 4: the test drive */
      s += tx(344, 190, 'On a test drive, check', { s: 14, w: 800, f: '#7cc8ff' });
      var CK = ['Brakes', 'Steering pull', 'Noises', 'Warning lights', 'Smoke'];
      CK.forEach(function (c, j) {
        var y = 204 + 29 * j, ic = '';
        if (j === 0) ic = '<rect x="356" y="' + (y + 2) + '" width="8" height="18" rx="2" fill="' + STEEL + '"/><rect x="348" y="' + (y + 18) + '" width="24" height="6" rx="2" fill="#c9cede"/>';
        if (j === 1) ic = '<circle cx="360" cy="' + (y + 12) + '" r="9" fill="none" stroke="#c9cede" stroke-width="3"/><path d="M354 ' + (y + 12) + ' H366" stroke="#c9cede" stroke-width="3"/><path d="M372 ' + (y + 22) + ' H350 M354 ' + (y + 18) + ' L349 ' + (y + 22) + ' L354 ' + (y + 26) + '" stroke="#ff8fab" stroke-width="2" fill="none"/>';
        if (j === 2) ic = '<path d="M352 ' + (y + 6) + ' Q348 ' + (y + 12) + ' 352 ' + (y + 18) + ' M358 ' + (y + 3) + ' Q351 ' + (y + 12) + ' 358 ' + (y + 21) + ' M364 ' + (y + 0) + ' Q354 ' + (y + 12) + ' 364 ' + (y + 24) + '" stroke="#c9cede" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
        if (j === 3) ic = '<circle cx="360" cy="' + (y + 12) + '" r="10" fill="#ffb21a"/>' + tx(360, y + 18, '!', { a: 'middle', s: 16, w: 900, f: '#2a1f00' });
        if (j === 4) ic = '<circle cx="354" cy="' + (y + 14) + '" r="6" fill="#8d94a8"/><circle cx="363" cy="' + (y + 9) + '" r="7" fill="#a4aaca"/><circle cx="370" cy="' + (y + 16) + '" r="5" fill="#8d94a8"/>';
        s += g(A('exPop', 0.4, 3.0 + j * 0.35), ic + tx(388, y + 18, c, { s: 14, w: 700 }) + check(604, y + 12, true));
      });
      s += g(A('exFade', 0.4, 5.0), tl(344, 362, ['A history report and a mechanic’s', 'inspection help too.'], { s: 12 }, 16));
      return s;
    } });

  /* 66. Wiper blades get old (data1.js road quiz "What happens to windshield wipers as they get old?"; notes "Other roadside problems") */
  X.push({ id: 'wipers', title: 'Wiper blades: new and old', units: ['road'], dur: 5.4, w: 640, h: 340,
    match: /wipers?\b.{0,40}\bold\b|dry out and get stiff/i,
    skip: null,
    lesson: null,
    cap: 'A new wiper blade is soft, flexible rubber, so it clears the water from the glass in one clean sweep. Wiper rubber dries out over time, in any season, and gets stiff. An old, stiff blade leaves streaks. Replace them: new wipers are cheap.',
    art: function () {
      var s = '', GL = '#16264f', DROP = '#5aa9ff';
      s += panel(10, 10, 305, 238, '#5fe0a0') + panel(325, 10, 305, 238, '#ff8a4a') + panel(10, 256, 620, 74, YEL);
      /* the same wet windshield in both panels: the drops, then the cleared fan, then the blade on top */
      function drops(x0) {
        var r = '', seed = 7, k, x, y, rad;
        for (k = 0; k < 34; k++) {
          seed = (seed * 37 + 11) % 101; x = x0 + 8 + (seed % 100) * 2.55;
          seed = (seed * 37 + 11) % 101; y = 50 + (seed % 100) * 1.38;
          seed = (seed * 37 + 11) % 101; rad = 2.5 + (seed % 4);
          r += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + rad + '" fill="' + DROP + '" fill-opacity=".6"/>';
        }
        return r;
      }
      function fan(px) { return 'M' + px + ' 190 L' + (px + 118) + ' 190 A118 118 0 1 0 ' + (px - 116.2).toFixed(1) + ' 169.5 Z'; }
      function arm(px, col, w) {
        return '<line x1="' + px + '" y1="190" x2="' + (px + 118) + '" y2="190" stroke="#a4aaca" stroke-width="3" stroke-linecap="round"/><line x1="' + (px + 30) + '" y1="190" x2="' + (px + 118) + '" y2="190" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/><circle cx="' + px + '" cy="190" r="6" fill="#6b72a8"/>';
      }
      /* left: a new blade */
      var L = 162, R = 477, j;
      s += tx(24, 32, 'New blade', { s: 14, w: 800, f: '#5fe0a0' });
      s += '<rect x="26" y="44" width="273" height="150" rx="10" fill="' + GL + '" stroke="#4a5080" stroke-width="2"/>' + drops(26);
      s += g(A('exFade', 0.8, 1.2), '<path d="' + fan(L) + '" fill="' + GL + '"/>');
      s += g(A('exPump', 1.3, 0.8, { n: 2, e: 'ease-in-out', v: '--r:-170deg;--tb:view-box;--o:' + L + 'px 190px' }), arm(L, '#d6d9e8', 8));
      s += g(A('exPop', 0.4, 3.2), tx(58, 232, 'Soft and flexible: one clean sweep', { s: 13, w: 700 }) + check(40, 227, true));
      /* right: an old, stiff blade */
      s += tx(339, 32, 'Old blade', { s: 14, w: 800, f: '#ff8a4a' });
      s += '<rect x="341" y="44" width="273" height="150" rx="10" fill="' + GL + '" stroke="#4a5080" stroke-width="2"/>' + drops(341);
      s += g(A('exFade', 0.8, 1.2), '<path d="' + fan(R) + '" fill="' + GL + '"/>');
      s += g(A('exFade', 0.6, 2.2), (function () {
        var q = '';
        for (j = 0; j < 4; j++) q += '<path d="M' + (R + 50 + j * 20) + ' 190 A' + (50 + j * 20) + ' ' + (50 + j * 20) + ' 0 0 0 ' + (R - (50 + j * 20) * 0.94).toFixed(1) + ' ' + (190 - (50 + j * 20) * 0.34).toFixed(1) + '" fill="none" stroke="' + DROP + '" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" stroke-dasharray="26 14"/>';
        return q;
      })());
      s += g(A('exPump', 1.3, 0.8, { n: 2, e: 'ease-in-out', v: '--r:-170deg;--tb:view-box;--o:' + R + 'px 190px' }), arm(R, '#9a8f7a', 8) + '<path d="M' + (R + 56) + ' 186 l4 8 M' + (R + 84) + ' 186 l-3 8 M' + (R + 108) + ' 186 l4 8" stroke="#4a3f2e" stroke-width="2" stroke-linecap="round"/>');
      s += g(A('exPop', 0.4, 3.6), tx(374, 232, 'Dried out and stiff: it leaves streaks', { s: 13, w: 700 }) + check(355, 227, false));
      /* the lesson */
      s += g(A('exPop', 0.45, 4.2), tx(24, 284, 'Wiper rubber dries out and gets stiff, in any season.', { s: 15, w: 700 }) + check(36, 308, true) + tx(56, 314, 'Replace them: new wipers are cheap.', { s: 16, w: 900, f: YEL }));
      return s;
    } });

  /* ---------- mistake marks (2026-12-13): when Show me opens from a wrong answer, the part she picked gets a pink ✗ box and the
     right part a green ✓ box, with one line on the difference. Only where a choice names exactly one part of the drawing.
     e.key(choiceText, ctx) → a spot name or null; e.spots[name] = [x, y, w, h, what that part is]. ctx = { pick, right, q }. ---------- */
  function one(text, rules) {
    var hit = null;
    for (var i = 0; i < rules.length; i++) if (rules[i][1].test(text)) { if (hit && hit !== rules[i][0]) return null; hit = rules[i][0]; }
    return hit;
  }
  var MK = {
    tirecode: {
      spots: { P: [100, 24, 44, 58, 'P = passenger car (LT = light truck)'], width: [140, 24, 92, 58, 'the width in millimeters'], aspect: [254, 24, 68, 58, 'the aspect ratio: sidewall height as a % of the width'],
        R: [318, 24, 44, 58, 'R = radial construction'], rim: [358, 24, 68, 58, 'the rim (wheel) diameter in inches'], speed: [436, 24, 44, 58, 'the speed rating letter'], load: [476, 24, 68, 58, 'the load index'] },
      key: function (t, ctx) {
        var m = /\b(P|LT)?(\d{3})\/(\d{2})\s?R(\d{2})(?:\s?([A-Z])(\d{2,3})|\s?(\d{2,3})([A-Z]))?\b/.exec(ctx.q || ''), tok = {};
        if (m) { if (m[1]) tok[m[1]] = 'P'; tok[m[2]] = 'width'; tok[m[3]] = 'aspect'; tok.R = 'R'; tok[m[4]] = 'rim'; if (m[5]) { tok[m[5]] = 'speed'; tok[m[6]] = 'load'; } if (m[7]) { tok[m[7]] = 'load'; tok[m[8]] = 'speed'; } }
        var b = /^([A-Z]{1,2}|\d{2,3})(\s+(inch|inches|mm|cm|mph|km\/h))?$/.exec(t.trim());
        if (b) return tok[b[1]] || null;
        if (!/^the\b|^rim$|^rating\b/i.test(t.trim())) return null;
        return one(t, [['aspect', /aspect|sidewall/i], ['width', /\bwidth\b/i], ['R', /radial/i], ['rim', /\brim\b|wheel/i], ['load', /\bload\b|weight/i], ['speed', /speed/i]]);
      } },
    dash: {
      spots: { oil: [61, 52, 88, 60, 'the oil pressure light (red)', 'r'], temp: [61, 112, 88, 60, 'the engine temperature light (red)', 'r'], battery: [61, 172, 88, 60, 'the charging system (battery) light (red)', 'r'],
        checkengine: [256, 52, 88, 60, 'the check engine light (yellow)', 'r'], fuel: [256, 112, 88, 60, 'the low fuel light (yellow)', 'r'],
        red: [16, 22, 178, 280, 'red: something serious, stop soon and safely'], yellow: [211, 22, 178, 280, 'yellow: check soon'], green: [406, 22, 178, 280, 'green or blue: just information'] },
      key: function (t, ctx) {
        var q = ctx.q || '';
        if (/what does (this|the [\w-]+) (dashboard )?light (mean|represent)|what does this light represent/i.test(q))
          return one(t, [['oil', /\boil\b/i], ['temp', /coolant|temperature/i], ['battery', /charg|battery/i], ['checkengine', /check engine/i], ['fuel', /fuel|\bgas\b/i]]);
        if (/\b(red|yellow|amber|green|blue)\b[^?]*\blight\b/i.test(q)) return one(t, [['red', /serious|stop soon/i], ['yellow', /check (it )?soon/i], ['green', /information/i]]);
        return null;
      } },
    jump: {
      spots: { s1: [48, 96, 64, 56, 'step 1: red on the dead battery’s +'], s2: [410, 96, 64, 56, 'step 2: red on the good battery’s +'], s3: [500, 96, 72, 56, 'step 3: black on the good battery’s −'],
        s4: [200, 232, 104, 72, 'step 4, the last one: black on bare metal of the dead car, away from the battery'], dneg: [160, 126, 42, 34, 'the dead battery’s − post: no clamp goes there'] },
      key: function (t) {
        if (/\bthen\b|,/.test(t)) return null;
        if (/bare metal|engine block|chassis|ground|frame/i.test(t)) return 's4';
        var dead = /\bdead\b/i.test(t), good = /\bgood\b/i.test(t), pos = /positive|\(\+\)|\bred\b/i.test(t), neg = /negative|−|\bblack\b/i.test(t);
        if (dead === good || pos === neg) return null;
        return dead ? (pos ? 's1' : 'dneg') : (pos ? 's2' : 's3');
      } },
    wrenches: {
      spots: { open: [6, 26, 152, 274, 'open-end: a U-shaped opening that slides on from the side'], box: [164, 26, 152, 274, 'box-end: a closed ring that grips all the way around'],
        combo: [322, 26, 152, 274, 'combination: an open end and a box end, the same size'], line: [480, 26, 152, 274, 'line (flare-nut): a box with a slot for the brake line'] },
      key: function (t) {
        if (/combination|open.{0,6}end.{0,40}box|box.{0,6}end.{0,40}open/i.test(t)) return 'combo';
        return one(t, [['line', /line \(|flare|slot/i], ['box', /box-?end|closed ring|^two box ends/i], ['open', /open-?end|U-shaped|^two open ends/i]]);
      } },
    smoke: {
      spots: { oil: [14, 14, 150, 292, 'blue-gray smoke = burning oil'], coolant: [170, 14, 150, 292, 'thick white, sweet smoke = burning coolant'], fuel: [326, 14, 150, 292, 'black smoke = too much fuel (running rich)'], normal: [482, 14, 150, 292, 'thin white wisps on a cold morning = normal water vapor'] },
      key: function (t) { return one(t, [['oil', /\boil\b/i], ['coolant', /coolant|antifreeze|head gasket/i], ['fuel', /fuel|rich/i], ['normal', /normal|water vapor/i]]); } },
    fluids: {
      spots: { oil: [34, 166, 92, 102, 'brown or black = oil'], trans: [130, 166, 92, 102, 'red = transmission (or power steering) fluid'], coolant: [226, 166, 92, 102, 'green or orange, smells sweet = coolant'],
        washer: [322, 166, 92, 102, 'blue = washer fluid'], brake: [418, 166, 92, 102, 'clear and slick = brake fluid'] },
      key: function (t) {
        var k = one(t, [['trans', /transmission|\bATF\b|power steering/i], ['washer', /washer/i], ['coolant', /coolant|antifreeze|ethylene/i], ['oil', /engine oil|motor oil|^oil$/i], ['brake', /brake fluid|for stopping/i]]);
        if (k) return k;
        if (/^(bright )?(red|blue|green|orange|brown|black|amber)( to (brown|black))?$/i.test(t.trim())) return one(t, [['trans', /red/i], ['washer', /blue/i], ['coolant', /green|orange/i], ['oil', /brown|black|amber/i]]);
        return null;
      } },
    discdrum: {
      spots: { pads: [104, 94, 88, 92, 'pads: they squeeze the rotor (disc brakes)'], caliper: [94, 58, 118, 148, 'the caliper: it squeezes the pads onto the rotor (disc brakes)'], rotor: [142, 84, 26, 184, 'the rotor: the disc the pads squeeze'],
        shoes: [342, 57, 216, 216, 'shoes: they push out into the drum (drum brakes)'], wcyl: [414, 66, 72, 72, 'the wheel cylinder: it pushes the shoes out (drum brakes)'],
        disc: [8, 14, 296, 296, 'disc brakes: a caliper squeezes pads on a rotor'], drum: [316, 14, 296, 296, 'drum brakes: shoes push out into a drum'] },
      key: function (t) {
        if (/^disc( brakes?)?$/i.test(t.trim())) return 'disc';
        if (/^drum( brakes?)?$/i.test(t.trim())) return 'drum';
        return one(t, [['wcyl', /wheel cylinder/i], ['caliper', /caliper/i], ['pads', /\bpads?\b/i], ['shoes', /\bshoes?\b/i], ['rotor', /rotor/i]]);
      } },
    dotfluid: {
      spots: { d3: [18, 10, 76, 132, 'DOT 3: glycol-based'], d4: [122, 10, 76, 132, 'DOT 4: glycol-based, boils higher'], d5: [18, 164, 76, 132, 'DOT 5: silicone-based; it never mixes with DOT 3 or 4', 'b'] },
      key: function (t) { var m = /^DOT ([345])(?![.\d])/.exec(t.trim()); return m ? 'd' + m[1] : null; } }
  };
  /* third set marks (2026-12-13) */
  MK.groups = {
    spots: { osha: [14, 56, 150, 248, 'OSHA: the rules that keep workers safe'], epa: [170, 56, 150, 248, 'the EPA: the environment, like how shops get rid of waste'],
      sds: [326, 56, 150, 248, 'the SDS (MSDS): one chemical’s dangers, handling, and first aid'], ansi: [482, 56, 150, 248, 'ANSI Z87.1: the safety-glasses standard'] },
    key: function (t) { return one(t, [['osha', /\bOSHA\b|workers? (getting hurt|safe)/i], ['epa', /\bEPA\b|environment/i], ['sds', /M?SDS\b|data sheet/i], ['ansi', /\bANSI\b|Z87/i]]); } };
  MK.ppe = {
    spots: { glasses: [300, 29, 334, 30, 'safety glasses: the most important PPE', 'l'], shield: [300, 60, 334, 30, 'a face shield: it goes OVER safety glasses to grind', 'l'],
      gloves: [300, 91, 334, 30, 'nitrile gloves: they hold up to gas and oil', 'l'], shoes: [300, 122, 334, 30, 'steel-toed shoes: they protect your feet', 'l'],
      cap: [300, 153, 334, 30, 'a bump cap: it protects your head under a car', 'l'], ears: [300, 184, 334, 30, 'hearing protection: for loud work', 'l'],
      latex: [550, 266, 78, 84, 'latex gloves: they swell and weaken in gas or oil'] },
    key: function (t) {
      return one(t.trim(), [['glasses', /^safety glasses$/i], ['shield', /face shield/i], ['gloves', /^gloves$|^nitrile( gloves)?$/i], ['latex', /^latex( gloves)?$/i], ['shoes', /steel-?toe/i], ['cap', /bump cap/i], ['ears', /ear ?plugs|ear ?muffs/i]]);
    } };
  MK.fireclass = {
    spots: { A: [14, 14, 150, 222, 'Class A: ordinary stuff that leaves ash'], B: [170, 14, 150, 222, 'Class B: flammable liquids like gas, oil, and paint'],
      C: [326, 14, 150, 222, 'Class C: electrical fires'], D: [482, 14, 150, 222, 'Class D: burning metals'] },
    key: function (t, ctx) {
      if (!/class of fire|[Cc]lass [ABCD]\b/.test(ctx.q || '')) return null;
      var m = /^Class ([ABCD])$/.exec(t.trim()); if (m) return m[1];
      return one(t, [['A', /\bash\b|wood|paper|cloth|ordinary/i], ['B', /flammable liquid|\bgas\b|\boil\b|paint/i], ['C', /electric/i], ['D', /metal|magnesium/i]]);
    } };
  MK.toxic = {
    spots: { co: [10, 10, 310, 166, 'carbon monoxide: from engine exhaust'], h2: [320, 10, 310, 166, 'hydrogen: the gas a battery gives off'] },
    key: function (t) { return one(t.trim(), [['h2', /^hydrogen/i], ['co', /^carbon monoxide/i]]); } };
  MK.utqg = {
    spots: { treadwear: [14, 82, 200, 222, 'treadwear: how long it lasts compared with other tires'], traction: [226, 82, 200, 222, 'traction: stopping straight ahead on wet pavement'],
      temp: [438, 82, 200, 222, 'temperature: how well it handles heat'] },
    key: function (t) { return one(t, [['traction', /\bwet\b|stopping/i], ['temp', /\bheat\b|\bhot\b|cooler|temperature/i], ['treadwear', /\blasts?\b|\blife\b|treadwear/i]]); } };
  MK.pressure = {
    spots: { sticker: [16, 14, 278, 102, 'the door sticker pressure: what you fill to'], max: [16, 120, 278, 108, 'the sidewall MAX PRESS: the most air it can hold'],
      cold: [316, 16, 150, 210, 'a cold check, before you drive'], hot: [476, 16, 150, 210, 'a check after driving: warm air reads high'],
      low: [14, 236, 200, 108, 'too little air: the edges carry it'], high: [438, 236, 200, 108, 'too much air: only the middle carries it'] },
    key: function (t) {
      return one(t, [['sticker', /door|sticker|recommended/i], ['cold', /^when the tires are cold|^cold\b/i], ['hot', /after (a long )?driv/i], ['low', /^running them a little low/i], ['high', /^over-?inflate/i]]);
    } };
  MK.tread = {
    spots: { grooves: [186, 52, 166, 46, 'the grooves: they carry water out', 'l'], sipes: [186, 122, 166, 46, 'sipes: tiny slits that bite into ice', 'l'],
      voids: [186, 192, 166, 46, 'the voids: open spaces that let mud and snow clear out', 'l'], bars: [186, 252, 166, 46, 'wear bars: they show the tread is worn out', 'l'],
      hydro: [360, 180, 266, 150, 'hydroplaning: the tire rides on water'] },
    key: function (t) {
      return one(t, [['sipes', /\bsip(e|es|ing)\b|tiny slits|^slits/i], ['grooves', /wide channels|grooves? cut around|let rain out|carry rain/i], ['voids', /\bvoids?\b|open spaces/i], ['bars', /raised bars|wear bars?/i], ['hydro', /rides on (the )?water|hydroplan/i]]);
    } };
  MK.sockets = {
    spots: { six: [14, 14, 300, 176, 'a 6-point socket: it grips the flat sides'], twelve: [326, 14, 300, 176, 'a 12-point socket: it grips near the corners'],
      sae: [14, 200, 148, 134, 'SAE: sizes in fractions of an inch'], metric: [166, 200, 148, 134, 'metric: sizes in millimeters'],
      impact: [326, 200, 148, 134, 'impact sockets: black, thick walls, for the impact gun'], chrome: [478, 200, 148, 134, 'chrome sockets: for hand tools'] },
    key: function (t) { return one(t.trim(), [['six', /^6-point$/i], ['twelve', /^12-point$/i], ['sae', /^SAE$/], ['metric', /^metric$/i], ['impact', /^impact sockets/i], ['chrome', /chrome/i]]); } };
  MK.turners = {
    spots: { breaker: [14, 14, 150, 252, 'a breaker bar: it breaks tight bolts loose'], ratchet: [170, 62, 150, 92, 'a ratchet: it turns a bolt without coming off', 'r'],
      ext: [170, 166, 150, 52, 'an extension: it reaches farther'], ujoint: [170, 218, 150, 48, 'a universal joint: it turns a socket at an angle', 'b'],
      impact: [326, 62, 150, 112, 'the impact gun: fast, for lug nuts'], stick: [326, 174, 150, 92, 'the torque stick: it limits how tight the impact gun goes'],
      twrench: [482, 14, 150, 252, 'the torque wrench: it tightens to an exact number'] },
    key: function (t) {
      if (/\bthen\b|;/.test(t)) return null;
      return one(t, [['twrench', /torque wrench|exact (spec|number)|set number|final tighten|measures? (exactly )?(how tight|torque)/i], ['breaker', /breaker bar|breaking? (very |really )?tight|breaking loose/i],
        ['ratchet', /^ratchet$|without taking the tool off/i], ['ext', /extension|reach(es)? farther/i], ['ujoint', /universal|swivel|at an angle/i],
        ['impact', /^impact gun$|lug nuts fast/i], ['stick', /over-tighten/i]]);
    } };
  MK.handtools = {
    spots: { flat: [140, 24, 120, 82, 'a flat (slotted) tip'], phillips: [290, 24, 160, 82, 'a Phillips tip: a cross'], torx: [456, 24, 168, 82, 'a Torx tip: a six-point star'],
      slip: [20, 132, 144, 134, 'slip-joint pliers: two jaw sizes'], needle: [172, 132, 144, 134, 'needle-nose pliers: long, thin jaws'], locking: [324, 132, 144, 134, 'locking pliers (Vise-Grips): they clamp and stay locked'],
      dikes: [476, 132, 144, 134, 'diagonal cutters: they cut wire'], ballpeen: [140, 284, 220, 70, 'a ball-peen hammer: a flat face and a round ball'], deadblow: [420, 284, 206, 70, 'a dead-blow hammer: filled with shot, so it doesn’t bounce'] },
    key: function (t) {
      return one(t, [['torx', /torx|six-point star/i], ['phillips', /phillips|^a cross$/i], ['flat', /^flat|slotted|flat blade/i], ['locking', /locking|vise-?grip/i], ['needle', /needle/i], ['slip', /slip-?joint/i], ['dikes', /diagonal|dikes/i],
        ['deadblow', /dead-?blow|filled with shot/i], ['ballpeen', /ball-?peen|round ball/i]]);
    } };
  MK.titles = {
    spots: { clean: [16, 102, 178, 168, 'a clean title: never declared a total loss'], salvage: [231, 102, 178, 168, 'a salvage title: an insurance company declared it a total loss'],
      rebuilt: [446, 102, 178, 168, 'a rebuilt title: a salvage car that was repaired and passed inspection'] },
    key: function (t) { return one(t, [['salvage', /total loss/i], ['rebuilt', /passed (a )?(safety )?inspection/i], ['clean', /best kind of title|never (been )?declared/i]]); } };
  MK.redflags = {
    spots: { accident: [140, 10, 240, 144, 'paint that doesn’t match and uneven gaps: a past accident'], flood: [390, 10, 240, 160, 'a musty smell, mud, and water lines: flood damage'],
      seller: [14, 270, 300, 84, 'a seller who won’t let a mechanic look: a red flag'], report: [326, 192, 300, 162, 'the vehicle history report, run on the VIN'] },
    key: function (t) {
      return one(t, [['accident', /accident/i], ['flood', /flood/i], ['seller', /won.?t let a mechanic/i], ['report', /history report|^the VIN$/i]]);
    } };
  MK.headlight = {
    spots: { tape: [14, 196, 96, 72, 'step 1: tape off the paint'], s800: [116, 196, 96, 72, 'step 2: wet-sand with 800, the coarsest'], s1500: [218, 196, 96, 72, 'step 3: wet-sand with 1500'],
      s3000: [320, 196, 96, 72, 'step 4: wet-sand with 3000, the finest'], polish: [422, 196, 96, 72, 'step 5: polish until clear'], uv: [524, 196, 96, 72, 'step 6, the last: a UV sealant or clear coat'] },
    key: function (t) {
      return one(t, [['tape', /tape/i], ['s800', /\b800\b|coarsest|lowest number|roughest/i], ['s1500', /\b1500\b/], ['s3000', /\b3000\b|finest|highest number/i], ['polish', /polish/i], ['uv', /\bUV\b|sealant|clear coat/i]]);
    } };
  MK.interior = {
    spots: { trash: [374, 55, 256, 30, 'step 1: trash and floor mats out first', 'l'], top: [374, 93, 256, 30, 'step 2: the headliner and dash (work top to bottom)', 'l'],
      seats: [374, 131, 256, 30, 'step 3: the seats', 'l'], carpet: [374, 169, 256, 30, 'step 4: the carpet', 'l'], glass: [374, 207, 256, 30, 'step 5, the last: the glass, with microfiber', 'l'] },
    key: function (t) {
      return one(t, [['trash', /trash|floor mats/i], ['top', /dash|headliner|^top to bottom$/i], ['carpet', /carpet/i], ['glass', /glass|windows?/i]]);
    } };
  /* fourth set marks (2026-12-14) */
  MK.underhood = {
    spots: { battery: [20, 96, 92, 72, 'the battery: a box with + and − posts'], belt: [142, 218, 148, 50, 'the drive (accessory) belt: flat and ribbed, around pulleys'],
      hose: [298, 192, 50, 100, 'a coolant hose: a thick, round tube from the engine to the radiator'], radcap: [206, 268, 30, 28, 'the radiator cap: coolant, and never open it hot'],
      overflow: [352, 138, 64, 76, 'the coolant overflow tank, near the radiator'], oilcap: [154, 106, 36, 36, 'the oil fill cap: new oil goes in here'],
      dipstick: [260, 112, 26, 56, 'the oil dipstick: it only checks the level'], brakeres: [346, 38, 64, 58, 'the brake fluid reservoir, on the master cylinder', 'b'],
      washer: [20, 222, 84, 76, 'the windshield washer tank (blue cap)'], passenger: [14, 8, 110, 24, 'the passenger side: the car’s right'], driver: [196, 8, 228, 24, 'the driver’s side: the car’s left'] },
    key: function (t, ctx) {
      t = t.trim();
      if (/left side/i.test(ctx.q || '')) return one(t, [['driver', /driver/i], ['passenger', /passenger|your left when you face/i]]);
      return one(t, [['battery', /^(the )?battery$/i], ['belt', /belt/i], ['hose', /^coolant hoses?\b|^a coolant hose|radiator hose/i], ['radcap', /^the radiator$|radiator cap/i],
        ['overflow', /overflow|next to the radiator/i], ['oilcap', /oil fill cap|^oil cap/i], ['dipstick', /dipstick/i], ['brakeres', /brake fluid (reservoir|cap)|master cylinder/i], ['washer', /washer (fluid )?tank|washer cap/i]]);
    } };
  MK.brakelevel = {
    spots: { low: [44, 40, 132, 262, 'low: the fluid is below the MIN line'], ok: [244, 40, 132, 262, 'just right: between MIN and MAX'], over: [444, 40, 132, 262, 'over-full: the fluid is above the MAX line'] },
    key: function (t) { return one(t, [['low', /\blow\b|below the MIN/i], ['ok', /just right|between MIN and MAX/i], ['over', /over-?full|over-?filled|above the MAX/i]]); } };
  MK.hardstop = {
    spots: { front: [396, 38, 230, 28, 'the front brakes: about 80% of the stopping'], rear: [396, 92, 230, 28, 'the rear brakes: about 20% of the stopping'],
      skid: [14, 184, 200, 158, 'a locked, skidding tire: it stops slower and can’t steer'], grip: [222, 184, 200, 158, 'braking hard, just short of a skid: the fastest stop'],
      abs: [430, 184, 200, 158, 'ABS: it pulses the brakes so the wheels don’t lock'], steady: [434, 276, 192, 20, 'a steady, firm foot on the pedal with ABS'], pump: [434, 298, 192, 36, 'pumping the pedal: only for cars without ABS'] },
    key: function (t) {
      return one(t.trim(), [['front', /^80%$/], ['rear', /^20%$/], ['grip', /just (short of|before)/i], ['skid', /locked|lose grip|losing grip/i], ['steady', /steady/i], ['pump', /^pump/i], ['abs', /keeps the wheels from locking|pedal vibrates/i]]);
    } };
  MK.brakesym = {
    spots: { soft: [14, 14, 200, 268, 'a soft, sinking pedal: air in the lines, low fluid, or a leak'], pulse: [222, 14, 200, 268, 'a pulsing pedal: warped (uneven) rotors'], pull: [430, 14, 200, 268, 'pulling to one side: a stuck or leaking caliper'] },
    key: function (t) { return one(t, [['pull', /stuck|caliper|one side/i], ['pulse', /warp|uneven rotor/i], ['soft', /air in|fluid leak|low (brake )?fluid/i]]); } };
  MK.brakehist = {
    spots: { rods: [14, 14, 150, 296, 'rods and levers: the first brakes'], hyd: [170, 14, 150, 296, 'hydraulics: brake fluid, what cars use'], air: [326, 14, 150, 296, 'air brakes (pneumatics): what semi trucks use'], cable: [482, 14, 150, 296, 'a mechanical cable: the parking brake (class answer)'] },
    key: function (t) { return one(t, [['rods', /\brods?\b|levers?/i], ['hyd', /^hydraulics$|brake fluid/i], ['air', /compressed air|pneumatic|air brakes/i], ['cable', /cable/i]]); } };
  MK.rotation = {
    spots: { fwd: [14, 14, 150, 268, 'front-wheel drive: the fronts go straight back'], rwd: [170, 14, 150, 268, 'rear-wheel drive or 4WD: there the fronts cross to the back'],
      front: [510, 60, 94, 40, 'the front of the car'], rear: [510, 128, 94, 40, 'the rear: the two new tires go here'] },
    key: function (t, ctx) {
      var q = ctx.q || ''; t = t.trim();
      if (/(two|2) new tires/i.test(q)) return one(t, [['front', /^on the front/i], ['rear', /^on the rear/i]]);
      if (/front-wheel-drive/i.test(q)) return one(t, [['fwd', /straight back/i], ['rwd', /cross to the opposite rear/i]]);
      return null;
    } };
  MK.tirebuild = {
    spots: { tread: [388, 64, 164, 30, 'the tread: plugs go here only, a hole up to 1/4 inch'], sidewall: [330, 96, 50, 130, 'the sidewall: it flexes, so it is never repaired'] },
    key: function (t, ctx) { if (!/sidewall/i.test(ctx.q || '')) return null; return one(t, [['sidewall', /never repair the sidewall/i], ['tread', /same as the tread/i]]); } };
  MK.balancer = {
    spots: { arm: [148, 226, 144, 76, 'the pull-out arm: how far the rim sits from the machine'], calipers: [26, 42, 330, 72, 'the width calipers: they measure the rim width'],
      display: [30, 136, 116, 52, 'the screen: it shows the weights after the spin'], auto: [366, 252, 264, 34, 'some newer machines measure width by themselves (not your lab)'] },
    key: function (t) { return one(t, [['calipers', /calipers|alligator|jaw|^the rim.s width$/i], ['arm', /pull-?out arm|arm that pulls out|far the rim sits/i], ['display', /weight to add/i], ['auto', /automatically|by itself|by themselves/i]]); } };
  MK.market = {
    spots: { up: [16, 40, 300, 114, 'more buyers than cars: prices go up'], down: [16, 168, 300, 88, 'more cars than buyers: prices go down'],
      dealer: [334, 40, 142, 204, 'a dealer: sometimes a warranty, usually costs more'], private: [484, 40, 142, 204, 'a private seller: often cheaper, sold “as is”'] },
    key: function (t) { return one(t.trim(), [['up', /^go up|more demand|more people want/i], ['down', /^go down|^drop|more supply|more people are selling/i], ['private', /^it.s often cheaper/i], ['dealer', /just like at a dealer/i]]); } };
  MK.roadside = {
    spots: { heat: [328, 72, 296, 40, 'A/C off and the heat on full: it pulls heat from the engine'], cap: [328, 116, 296, 40, 'the radiator cap: never open it when hot'] },
    key: function (t) { return one(t, [['heat', /heat(er)? on full/i], ['cap', /radiator cap/i]]); } };
  MK.oilwhen = {
    spots: { old: [16, 38, 330, 22, 'about 3,000 miles: the old rule for carbureted cars'], cls: [16, 60, 400, 22, 'the class number: every 3,000–5,000 miles (about 4,000)'] },
    key: function (t, ctx) { if (!/how often/i.test(ctx.q || '')) return null; return one(t.trim(), [['cls', /3,000\s?(–|-|to)\s?5,000/i], ['old', /^3,000 miles or 3 months/i]]); } };
  MK.shopgear = {
    spots: { jack: [14, 14, 150, 142, 'a floor jack: it only lifts'], stand: [170, 14, 150, 142, 'a jack stand: it holds the car up'], creeper: [326, 14, 150, 142, 'a creeper: the board you lie on'],
      filter: [482, 14, 150, 142, 'an oil filter wrench: it takes the old filter off'], pan: [14, 164, 150, 142, 'a drain pan: it catches the oil'], pressure: [170, 164, 150, 142, 'a tire pressure gauge: it measures the air'],
      tread: [326, 164, 150, 142, 'a tread depth gauge: it measures the tread'], meter: [482, 164, 150, 142, 'a multimeter: volts, ohms, and amps'] },
    key: function (t) {
      return one(t.trim(), [['jack', /^floor jack$|^lifting the car/i], ['stand', /^jack stand$|^holding the car up/i], ['creeper', /^creeper$|^rolling under/i], ['filter', /oil filter/i], ['pan', /^drain pan/i],
        ['pressure', /^(a )?tire pressure( gauge)?$/i], ['tread', /^(a )?tread depth( gauge)?$/i], ['meter', /^(a )?multimeter$|^volts, ohms/i]]);
    } };
  /* fifth set marks (2026-12-14) */
  MK.flat = {
    spots: { s1: [10, 34, 200, 236, 'step 1: loosen them a little while the tire is still on the ground'], s2: [220, 34, 200, 236, 'step 2: jack it up (loosen them now and the wheel just spins in the air)'],
      s3: [430, 34, 200, 236, 'step 3: take the nuts off, then the flat (it can’t come off with the nuts on)'] },
    key: function (t) { return one(t, [['s1', /before jacking|on the ground/i], ['s2', /after jacking|up off the ground/i], ['s3', /take the tire off/i]]); } };
  MK.tpms = {
    spots: { sensor: [400, 64, 40, 30, 'the TPMS sensor inside the wheel: the goo coats it', 'r'], rubber: [366, 150, 108, 28, 'the tire’s rubber: fix-a-flat doesn’t harden it'] },
    key: function (t, ctx) { if (!/fix-?a-?flat/i.test(ctx.q || '')) return null; return one(t, [['sensor', /sensor/i], ['rubber', /rubber/i]]); } };
  MK.vinparts = {
    spots: { engine: [32, 164, 88, 34, 'the engine: it is marked'], trans: [116, 172, 54, 32, 'the transmission: it is marked'], body: [154, 116, 204, 100, 'body panels (doors, fenders, the hood, bumpers): they are marked'],
      wheels: [294, 186, 72, 72, 'the wheels (rims): NOT marked'],
      door: [440, 162, 180, 42, 'the door jamb sticker: tires, GVWR, and build date', 'l'], emis: [440, 210, 180, 42, 'the emissions sticker: under the hood, with engine facts', 'l'],
      vin: [440, 258, 180, 42, 'the VIN: 17 characters, not a mileage', 'l'], remind: [440, 306, 180, 42, 'an oil change reminder: when the next oil change is due', 'l'] },
    key: function (t, ctx) {
      var q = ctx.q || '';
      if (/\bmarked\b/i.test(q)) return one(t, [['engine', /engine/i], ['trans', /transmission/i], ['body', /body panels|doors|fenders/i], ['wheels', /wheels|\brims?\b/i]]);
      if (/sticker says|next service/i.test(q)) return one(t, [['door', /\bdoor\b/i], ['emis', /emissions/i], ['vin', /\bVIN\b/], ['remind', /oil change reminder/i]]);
      return null;
    } };
  /* sixth set marks (2026-12-15) */
  MK.dipside = {
    spots: { oil: [8, 28, 150, 204, 'the oil dipstick (often a yellow handle)'], trans: [166, 28, 150, 204, 'the transmission fluid (ATF) dipstick (often a red or orange handle)'],
      brake: [324, 28, 150, 204, 'the brake fluid reservoir: brake fluid has no dipstick'], cool: [482, 28, 150, 204, 'the coolant: no dipstick, you check the radiator and overflow tank'],
      left: [110, 254, 38, 48, 'the left front tire: the driver’s side'], right: [180, 258, 26, 38, 'the right front tire: the passenger side'] },
    key: function (t, ctx) {
      var q = ctx.q || '';
      if (/dipstick/i.test(q)) return one(t, [['trans', /transmission|\bATF\b/i], ['oil', /engine oil|oil dipstick/i], ['brake', /brake fluid/i], ['cool', /coolant/i]]);
      if (/front tire/i.test(q)) return one(t, [['left', /driver.s side/i], ['right', /passenger side/i]]);
      return null;
    } };
  MK.brakeparts = {
    spots: { solid: [36, 230, 64, 92, 'a solid rotor: one piece, with no fins inside'], vented: [160, 230, 64, 92, 'a vented rotor: cooling fins inside'],
      fade: [372, 230, 96, 76, 'pad fade: the pedal stays firm, but the hot pads can’t grip'], boil: [530, 230, 96, 86, 'fluid boil: the pedal goes soft and sinks'] },
    key: function (t, ctx) {
      var q = ctx.q || '';
      if (/cooling fins/i.test(q)) return one(t, [['vented', /vented/i], ['solid', /solid/i]]);
      if (/pedal stays firm/i.test(q)) return one(t, [['fade', /pad fade/i], ['boil', /fluid boil/i]]);
      return null;
    } };
  MK.tirefix = {
    spots: { core: [18, 40, 112, 84, 'step 1: valve core out, to let the air out'], breaker: [140, 40, 112, 84, 'step 2: the bead breaker loosens the bead'], lube: [262, 40, 112, 84, 'step 3: lube the bead'],
      clamp: [384, 40, 112, 84, 'step 4: clamp the wheel'], mount: [506, 40, 112, 84, 'step 5: the mount head and bar lift the bead over'] },
    key: function (t, ctx) {
      if (!/tire machine|off a rim/i.test(ctx.q || '')) return null;
      return one(t, [['core', /valve core/i], ['breaker', /bead breaker/i], ['lube', /^lube/i], ['clamp', /^clamp/i]]);
    } };
  X.forEach(function (e) { if (MK[e.id]) { e.spots = MK[e.id].spots; e.key = MK[e.id].key; } });
  /* the two spots for a wrong answer, or null when the match isn't clean */
  function markFor(e, ctx) {
    if (!e || !e.key || !ctx || !ctx.pick || !ctx.right) return null;
    var kp = e.key(String(ctx.pick), ctx), kr = e.key(String(ctx.right), ctx);
    if (!kp || !kr || kp === kr || !e.spots[kp] || !e.spots[kr]) return null;
    return { kp: kp, kr: kr, p: e.spots[kp], r: e.spots[kr] };
  }
  function markSvg(e, M) {
    function box(sp, ok, delay) {
      var c = ok ? '#6fdc8c' : '#ff7b8f', t = ok ? '✓ Right' : '✗ Your pick', bw = ok ? 74 : 104, bx = Math.max(4, Math.min(e.w - bw - 4, sp[0])), by;
      if (sp[5] === 'r') { bx = sp[0] + sp[2] + 3; by = sp[1] + sp[3] / 2 - 11; }      /* small stacked spots: the badge goes to the right */
      else if (sp[5] === 'l') { bx = Math.max(4, sp[0] - bw - 3); by = sp[1] + sp[3] / 2 - 11; }      /* list rows: the badge goes to the left */
      else if (sp[1] >= 28 && sp[5] !== 'b') by = sp[1] - 26; else if (sp[1] + sp[3] + 26 <= e.h) by = sp[1] + sp[3] + 2; else by = sp[1] + 4;
      return g(A('exPop', 0.45, delay), '<rect x="' + sp[0] + '" y="' + sp[1] + '" width="' + sp[2] + '" height="' + sp[3] + '" rx="9" fill="' + c + '" fill-opacity=".13" stroke="' + c + '" stroke-width="4"' + (ok ? '' : ' stroke-dasharray="9 5"') + '/>' +
        '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="22" rx="6" fill="' + c + '"/>' + tx(bx + bw / 2, by + 16, t, { a: 'middle', s: 14, w: 900, f: ok ? '#06240f' : '#2a0610' }));
    }
    return box(M.p, false, e.dur + 0.1) + box(M.r, true, e.dur + 0.5);
  }
  function markLine(M) { return '✗ Your pick points to ' + M.p[4] + '. ✓ The answer is ' + M.r[4] + '.'; }

  /* ---------- the player ---------- */
  function byId(id) { for (var i = 0; i < X.length; i++) if (X[i].id === id) return X[i]; return null; }
  function sayHtml(text) {
    if (CC.sayBtn) return CC.sayBtn(text, 'Read aloud');
    return '<button class="say" type="button" data-say="' + esc(text) + '" aria-label="Read aloud">🔊 <span>Read aloud</span></button>';
  }
  function svgOf(e, M) {
    return '<svg viewBox="0 0 ' + e.w + ' ' + e.h + '" role="img" aria-label="' + esc(e.title + '. ' + e.cap + (M ? ' ' + markLine(M) : '')) + '" style="max-width:calc(min(56vh,360px) * ' + (e.w / e.h).toFixed(3) + ');--bigw:min(94vh,calc(94vw * ' + (e.w / e.h).toFixed(3) + '))" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' +
      '<rect width="' + e.w + '" height="' + e.h + '" rx="12" fill="#0e1124"/>' + e.art() + (M ? markSvg(e, M) : '') + '</svg>';
  }
  /* plays explainer e inside box (builds the player if box is empty). stillOnly = the last frame, nothing moves.
     ctx (optional) = { pick, right, q } from a wrong answer: her pick and the right part get marked, when the match is clean. */
  function play(box, e, stillOnly, ctx) {
    css();
    var M = ctx ? markFor(e, ctx) : null;
    if (!box.querySelector('.exstage')) {
      box.innerHTML = '<div class="exh">▶ ' + esc(e.title) + '</div><div class="exstage"></div>' +
        (M ? '<p class="exmk"><span class="exmy">✗ Your pick points to ' + esc(M.p[4]) + '.</span> <span class="exmr">✓ The answer is ' + esc(M.r[4]) + '.</span></p>' : '') + '<p class="excap">' + esc(e.cap) + '</p>' +
        '<div class="exctl">' + sayHtml((M ? markLine(M) + ' ' : '') + e.title + '. ' + e.cap) + '<button type="button" class="exagain" hidden>↻ Play again</button>' +
        '<button type="button" class="exagain exbigbtn" aria-pressed="false">🔍 Make it bigger</button></div>' +
        (stillOnly ? '<p class="exstill">Your device is set to show less motion, so this is the last frame of the animation, with every label.</p>' : '');
    }
    var stage = box.querySelector('.exstage'), again = box.querySelector('.exagain'), big = box.querySelector('.exbigbtn');
    /* phones: the bigger view turns the drawing sideways to fill the screen */
    big.onclick = function () { var on = box.classList.toggle('exbig'); big.setAttribute('aria-pressed', on); big.textContent = on ? '✕ Close the big view' : '🔍 Make it bigger'; big.focus(); };
    if (box._exT) clearTimeout(box._exT);
    stage.innerHTML = svgOf(e, M);
    if (stillOnly) { again.hidden = true; return; }
    stage.firstChild.classList.add('ex-on');
    again.hidden = true;
    again.onclick = function () { play(box, e, false, ctx); };
    box._exT = setTimeout(function () { again.hidden = false; }, Math.round(e.dur * 1000) + 300);
  }
  X.forEach(function (e) { e.draw = function (box, ctx) { play(box, e, still(), ctx || null); }; });

  /* chip = the smaller lesson-card look; bare = no title after "Show me" (the gallery card already has it as its heading) */
  /* ctx (optional) = { pick, right, q } from a wrong answer: the button opens the animation with her pick marked, if it marks cleanly */
  function btn(id, chip, bare, ctx) {
    var e = byId(id); if (!e) return '';
    var M = ctx ? markFor(e, ctx) : null;
    return '<button type="button" class="exbtn' + (chip ? ' exchip' : '') + '" data-ex="' + e.id + '" aria-expanded="false"' + (bare ? ' aria-label="Show me: ' + esc(e.title) + '"' : '') +
      (M ? ' data-pick="' + esc(ctx.pick) + '" data-right="' + esc(ctx.right) + '" data-q="' + esc(ctx.q || '') + '"' : '') + '>' +
      '▶ Show me' + (bare ? '' : '<span class="exn">: ' + esc(e.title) + (M ? ' (your pick marked)' : '') + '</span>') + '</button>';
  }
  function marks(id, ctx) { var e = byId(id); return e ? markFor(e, ctx) : null; }
  /* which explainer wins when two match (the gallery keeps the order above). The second through fifth sets come after the first, so a question
     an earlier set already explained keeps its animation. */
  var FIRST = ['heat', 'discdrum', 'brakepath', 'oilpath', 'oilgrade', 'penny', 'wear', 'tirecode', 'jump', 'lugstar', 'jack', 'pass', 'vin', 'dash',
    'smoke', 'nostart', 'caliper', 'padwear', 'dotfluid', 'stickers', 'fluids', 'dipstick', 'donut', 'oiljobs', 'oilchange', 'wrenches', 'paintcare', 'prices',
    'groups', 'ppe', 'fireclass', 'toxic', 'utqg', 'pressure', 'tread', 'sockets', 'turners', 'handtools', 'titles', 'redflags', 'headlight', 'interior',
    'brakelevel', 'underhood', 'hardstop', 'brakesym', 'brakehist', 'rotation', 'dotdate', 'tirebuild', 'balancer', 'market', 'roadside', 'shoplift', 'oilwhen', 'shopgear',
    'flat', 'tpms', 'vinparts', 'shopsafe', 'dipside', 'synthoil', 'brakeparts', 'tirefix', 'buyplan', 'wipers'];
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
    e.draw(box, b.hasAttribute('data-pick') ? { pick: b.getAttribute('data-pick'), right: b.getAttribute('data-right'), q: b.getAttribute('data-q') } : null);
    box.scrollIntoView({ behavior: still() ? 'auto' : 'smooth', block: 'nearest' });
  });

  if (document.head) css();      // the Show me buttons need their look before any animation plays
  CC.explainers = X;
  CC.ex = { find: find, btn: btn, forLesson: forLesson, byId: byId, play: play, css: css, marks: marks };
})();
