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
    skip: /pulls?\b|one side when/i,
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
    lesson: /Checking the oil|Under-hood/i,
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
    match: /drain (plug|bolt)|oil filter|new filter|old filter|filter wrench|strap wrench|gasket|J-swipe|last thread|3\/4 turn|half a grunt|snug|drain pan/i,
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
    lesson: /Price words|Money and the market/i,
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
  /* which explainer wins when two match (the gallery keeps the order above). The second set comes after the first, so a question
     the first set already explained keeps its animation. */
  var FIRST = ['heat', 'discdrum', 'brakepath', 'oilpath', 'oilgrade', 'penny', 'wear', 'tirecode', 'jump', 'lugstar', 'jack', 'pass', 'vin', 'dash',
    'smoke', 'nostart', 'caliper', 'padwear', 'dotfluid', 'stickers', 'fluids', 'dipstick', 'donut', 'oiljobs', 'oilchange', 'wrenches', 'paintcare', 'prices'];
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
