/* asl.cool student kit: step-by-step formula animations (2026-12-14, Colleen's plan: geometry-materials/formula-animations-plan.html).
   One shared player for every class site (Geometry first, then Algebra 1 and Algebra 2). Plain ES5. Nothing is saved or sent anywhere.

   Every formula plays in the same beats, one at a time, at the student's own pace:
     1 See it      the picture draws itself in
     2 Match it    each formula letter lights up in the same color as its part of the picture
     3 Plug in     each number slides out of the picture into its spot in the formula
     4 Solve       the steps line up with the equals signs in one column (the kit/explain.js look); what changed glows; the answer gets a box
     5 Check it    the answer flies back into the picture, with a one-line "does it make sense?"
     6 Why it works (optional) a short picture proof in scenes
   Controls: Next Step (the main button), Back, Play All (pausable), Show Me Again (replays the step on screen), 🔊 Read Each Step when the
   site has a reader. Arrow keys work too. The beat chips jump to a beat. Reduced motion: every step shows complete, nothing moves.

   API
     KFORM.html(def, nums, opts) → html     put it on the page, then call KFORM.wire(root)
        def   a formula definition (below)
        nums  the numbers, e.g. { a: 6, b: 8 } (a practice question's own numbers); missing ones get good random numbers from def.gen
        opts  { title: 'heading', why: false (skip the Why beat), start: 'plug' (open on a beat) }
     KFORM.wire(root)          starts every player inside root (default: the whole page)
     KFORM.make(def, nums)     → the full number set the player would use (for checkers and for matching a question)
     KFORM.K                   drawing and math-text helpers for definitions (below)
     KFORM.C                   the shared colors: blue, yellow, pink, green, purple, orange, teal
     KFORM.num(x, places)      a number as text: −3 (true minus sign), 8.6, 2.25 (places: most decimals, default 2)
     KFORM.read                optional function(html) → plain words for 🔊 (falls back to KEXPL.read, the site's own reader)

   A DEFINITION is a plain object:
     { id: 'pyth-hyp', title: 'Pythagorean Theorem: Find the Long Side', analogy: 'one plain everyday line',
       vars: { a: { sym: '<i>a</i>', color: KFORM.C.blue, unit: '' }, ... },     sym = how the letter looks; unit = '°' for angles
       unknown: 'c',                                                          the letter we solve for (stays a letter when plugging in)
       formula: { L: [pieces], R: [pieces] },                                 the two sides of the formula
           a piece is html text, or { v: 'a' } (a letter; { v: 'x1', p: 1 } puts a negative number in parentheses when plugged in),
           or { fr: [[top pieces], [bottom pieces]] } (a stacked fraction), or { rt: [pieces] } (a square root)
       gen: function (R) { return { a: 3, b: 4 }; }                           good random numbers. R.int(lo, hi), R.pick(list), R.chance(p)
       calc: function (n) { n.c = ...; return n; }                            fills in everything computed from the given numbers
       ok: function (n) { return true; }                                      optional: are given numbers usable? (if not, random ones are used)
       pic: function (n, K) { return K.svg(w, h, inner, alt); }               the picture, drawn to true scale. Tag its parts with K's o.v
           (the letter it stands for, colors it at Match it), o.src (this text is the number that flies into the formula), o.ans
           (this '?' becomes the answer at Check it), and o.show: 'check' (appears at that beat).
       see: function (n) → html     caption for See it
       key: function (n) → [ { v: ['a', 'b'], t: 'html: what these letters are' }, ... ]   the Match it lines, lit in order
       plug: function (n) → html    optional caption for Plug in (default: lists each number going into its letter)
       solve: function (n, K) → [ { say: 'Square the legs', tell: 'optional longer caption', L: 'html', R: 'html', E: '≈' } or { say, F: 'one full-width line' } ]
       answer: function (n) → html  the boxed answer
       check: function (n) → { say: 'html sense check', fly: 'text that flies back' }
       why: { pic: function (n, K) → svg, scenes: function (n) → [ { say: 'html', alt: 'words' }, ... ] }   optional
           Parts of the Why picture use o.ws (appears from scene k on), o.wh (gone from scene k on), and
           o.wt: [[0, 'translate(0px,0px)'], [2, K.move(fromX, fromY, toX, toY, turnDeg)]] (where it sits from scene k on; it glides there). }
   Definitions should never need the page: everything is a string, so a node script can check every number and picture. */
(function () {
  if (window.KFORM) return;
  var BEATS = ['see', 'match', 'plug', 'solve', 'check', 'why'];
  var BNAME = { see: 'See It', match: 'Match It', plug: 'Plug In', solve: 'Solve', check: 'Check It', why: 'Why It Works' };
  var C = { blue: '#4ab0f5', yellow: '#f5c537', pink: '#f2668b', green: '#3ecf8e', purple: '#a685f2', orange: '#f29a4a', teal: '#4fd1c5' };
  var INK = '#eef0fa', NEUT = '#c9cde6', MUTE = '#a4aaca', GRID = '#2c3058', AXIS = '#7a809f';
  var CSS = '' +
    '.kf{position:relative;background:var(--k-surface,#1b1e3a);border:1px solid var(--k-line,#353a62);border-radius:14px;padding:12px 14px 14px;margin:12px 0;color:var(--k-ink,#eef0fa)}' +
    '.kf-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:4px}.kf-top h4{margin:0 auto 0 0;font-size:19px;display:flex;align-items:center;gap:8px}' +
    '.kf-btns{display:flex;flex-wrap:wrap;gap:8px}' +
    '.kf-btns button{min-height:44px;padding:6px 14px;border-radius:10px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--k-line,#353a62);background:transparent;color:inherit}' +
    '.kf-btns button.kf-main{background:var(--k-accent,#6fd3c5);border-color:var(--k-accent,#6fd3c5);color:var(--k-accent-ink,#0d1424);min-width:8.5em}.kf-btns button:disabled{opacity:.45;cursor:default}' +
    '.kf-btns button.on{border-color:var(--k-accent,#6fd3c5);background:var(--k-accent-soft,rgba(79,209,197,.16))}' +
    '.kf button:focus-visible{outline:3px solid var(--k-accent,#6fd3c5);outline-offset:2px}' +
    '.kf-an{margin:0 0 8px;color:var(--k-mute,#b4b9d6);font-size:15px}' +
    '.kf-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 8px}' +
    '.kf-beats{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 auto}' +
    '.kf-beats button{min-height:36px;padding:3px 11px;border-radius:999px;border:2px solid var(--k-line,#353a62);background:transparent;color:var(--k-mute,#b4b9d6);font:inherit;font-weight:700;font-size:14px;cursor:pointer}' +
    '.kf-beats button.done{color:var(--k-ink,#eef0fa);background:var(--k-surface2,#232749)}' +
    '.kf-beats button[aria-current="step"]{background:var(--k-accent,#6fd3c5);border-color:var(--k-accent,#6fd3c5);color:var(--k-accent-ink,#0d1424)}' +
    '.kf-cnt{font-size:14px;font-weight:700;color:var(--k-mute,#b4b9d6);white-space:nowrap}' +
    '.kf-say{margin:0 0 10px;font-size:17px;line-height:1.45;min-height:2.9em;background:var(--k-surface2,#232749);border-left:5px solid var(--k-accent,#6fd3c5);border-radius:8px;padding:8px 12px}' +
    '.kf-say .kf-bn{display:inline-block;margin-right:8px;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--k-accent,#6fd3c5)}' +
    '.kf-grid{display:grid;grid-template-columns:minmax(0,46fr) minmax(0,54fr);gap:14px;align-items:start}' +
    '.kf-picbox{background:var(--k-bg,#12142a);border:1px solid var(--k-line,#353a62);border-radius:12px;padding:6px;position:relative}' +
    '.kf-svg{display:block;width:100%;height:auto;max-height:340px;margin:0 auto;overflow:visible}' +
    '.kf-fbox{background:var(--k-bg,#12142a);border:2px solid var(--k-line,#353a62);border-radius:12px;padding:4px 10px 6px;margin:0 0 10px}' +
    '.kf-flab{font-size:13px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--k-mute,#b4b9d6)}' +
    '.kf-form{font-size:clamp(20px,2.3vw,25px);font-weight:700;text-align:center;line-height:1.7;padding:2px 0}' +
    '.kf-fv{transition:color .45s,text-shadow .45s;border-radius:6px}.kf-fv.lit{color:var(--c)}.kf-fv.glow{text-shadow:0 0 14px var(--c)}' +
    '.kf-key{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:4px;font-size:16px;line-height:1.4}' +
    '.kf-key li{display:flex;gap:8px;align-items:baseline;opacity:.3;transition:opacity .45s}.kf-key li.on{opacity:1}' +
    '.kf-key .kf-sw{flex:none;display:inline-block;width:14px;height:14px;border-radius:4px;background:var(--c);transform:translateY(2px)}' +
    '.kf-work{display:grid;grid-template-columns:auto auto minmax(0,1fr);column-gap:10px;row-gap:2px;align-items:center;font-size:clamp(18px,2vw,21px);line-height:1.5}' +
    '.kf-st,.kf-row{display:contents}' +
    '.kf-sl{grid-column:1/-1;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--k-mute,#a4aaca);margin-top:8px;display:flex;align-items:center;gap:8px}' +
    '.kf-sl .kf-n{background:var(--k-line,#353a62);color:var(--k-ink,#eef0fa);border-radius:999px;padding:1px 9px;font-size:12px;letter-spacing:0}' +
    '.kf-L{text-align:right;white-space:nowrap}.kf-E{text-align:center;font-weight:800;color:var(--k-mute,#a4aaca)}.kf-R{text-align:left}.kf-F{grid-column:1/-1}' +
    '.kf-st.cur .kf-L,.kf-st.cur .kf-R,.kf-st.cur .kf-F{animation:kfin .55s ease-out both}.kf-st.cur .kf-sl .kf-n{background:var(--k-accent,#6fd3c5);color:var(--k-accent-ink,#0d1424)}' +
    '.kf-st.past .kf-L,.kf-st.past .kf-R,.kf-st.past .kf-F{opacity:.72}' +
    '.kf mark.kf-new{background:rgba(255,214,102,.14);color:#ffe49a;font-weight:800;border-radius:6px;padding:0 3px}.kf-st.cur mark.kf-new{animation:kfglow 1.6s ease-out both}' +
    '.kf-slot{display:inline-block;color:var(--c);font-weight:800;border-radius:6px;padding:0 2px}.kf-slot .kf-sn{display:none}.kf-slot.got .kf-ss{display:none}.kf-slot.got .kf-sn{display:inline}' +
    '.kf-slot.got{box-shadow:inset 0 -3px 0 var(--c)}.kf-slot.land{animation:kfland .6s ease-out}' +
    '.kf-unk{color:var(--c);font-weight:800}' +
    '.kf-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.2;margin:0 .12em;font-size:.94em}.kf-fr>span{padding:0 .25em;white-space:nowrap}.kf-fr>span:first-child{border-bottom:2px solid currentColor}' +
    '.kf-rt{white-space:nowrap}.kf-rad{border-top:2px solid currentColor;padding:0 .12em;margin-left:.04em}' +
    '.kf-end{margin-top:10px;display:grid;gap:8px;justify-items:start}' +
    '.kf-ans{display:inline-block;border:3px solid var(--k-good,#6fdc8c);border-radius:10px;padding:4px 14px;font-size:clamp(19px,2.1vw,22px);font-weight:800}' +
    '.kf-chk{margin:0;background:rgba(62,207,142,.10);border-left:5px solid var(--k-good,#6fdc8c);border-radius:10px;padding:8px 12px;font-size:16px;line-height:1.45}' +
    '.kf-hide{display:none!important}' +
    '.kf-svg .kv-s{transition:stroke .45s}.kf-svg .kv-s.lit{stroke:var(--c)}' +
    '.kf-svg .kv-f{transition:fill .45s}.kf-svg .kv-f.lit{fill:var(--c)}' +
    '.kf-svg .kv-t{transition:fill .45s}.kf-svg .kv-t.lit{fill:var(--c)}' +
    '.kf-svg .glow{filter:drop-shadow(0 0 5px var(--c))}' +
    '.kf-svg .kf-hid{opacity:0}.kf-svg [data-kshow],.kf-svg [data-kws],.kf-svg [data-kwh]{transition:opacity .6s}' +
    '.kf-svg [data-kwt]{transition:transform 1.2s ease-in-out}' +
    '.kf-svg .kf-av .kf-aa{display:none}.kf-svg .kf-av.got .kf-aa{display:inline}.kf-svg .kf-av.got .kf-aq{display:none}' +
    '.kf-fly{position:absolute;z-index:5;left:0;top:0;pointer-events:none;font-weight:800;font-size:20px;padding:1px 8px;border-radius:8px;background:var(--k-bg,#12142a);border:2px solid var(--c);color:var(--c);box-shadow:0 4px 18px rgba(0,0,0,.55);white-space:nowrap;transition:transform .85s cubic-bezier(.45,0,.3,1)}' +
    '.kf-now,.kf-now *{transition:none!important;animation:none!important}' +
    '.kf-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}' +
    '@keyframes kfin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '@keyframes kfglow{0%{background:rgba(255,214,102,.6);color:#fff}100%{background:rgba(255,214,102,.14);color:#ffe49a}}' +
    '@keyframes kfland{0%{transform:scale(1.35)}100%{transform:none}}' +
    '@media (max-width:760px){.kf-grid{grid-template-columns:minmax(0,1fr)}.kf-svg{max-height:270px}}' +
    '@media (max-width:620px){.kf{padding:10px}.kf-top h4{flex-basis:100%;font-size:18px}.kf-btns button{min-height:44px;padding:4px 10px;font-size:14px}.kf-btns button.kf-main{flex:1 1 100%}' +
    '.kf-beats button{padding:2px 8px;font-size:13px}.kf-say{font-size:16px}.kf-work{grid-template-columns:minmax(0,1fr)}.kf-row{display:block!important;grid-column:1/-1}.kf-st.hide .kf-row{display:none!important}' +
    '.kf-L,.kf-E,.kf-R{text-align:left;display:inline;white-space:normal}.kf-E{margin:0 .3em}.kf-st.cur .kf-row{animation:kfin .55s ease-out both}}' +
    '.kf-st.hide>*{display:none!important}' +
    '@media (prefers-reduced-motion:reduce){.kf,.kf *{transition:none!important;animation:none!important}}';
  function css() { if (document.getElementById('kfcss')) return; var s = document.createElement('style'); s.id = 'kfcss'; s.textContent = CSS; document.head.appendChild(s); }
  function still() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* ---------- numbers and math text ---------- */
  function num(x, places) {
    if (typeof x === 'string') return x;
    var p = places == null ? 2 : places, f = Math.pow(10, p), r = Math.round(x * f) / f;
    if (Math.abs(r) < 1e-9) r = 0;
    var s = String(Math.abs(r));
    return (r < 0 ? '−' : '') + s;
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function frac(t, b) { return '<span class="kf-fr"><span>' + t + '</span><span>' + b + '</span></span>'; }
  function sqrt(x) { return '<span class="kf-rt">√<span class="kf-rad">' + x + '</span></span>'; }
  function par(x) { return x < 0 ? '(' + num(x) + ')' : num(x); }

  /* ---------- drawing helpers: every one returns an SVG string ---------- */
  function r1(x) { return Math.round(x * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
  function vcolor(o) { return o.c || (o.v && K._colors && K._colors[o.v.split(' ')[0]]) || INK; }
  function common(o, kind) {
    o = o || {};
    var cls = [], a = '';
    if (o.v) { cls.push('kv', 'kv-' + kind); a += ' data-kv="' + o.v + '"'; a += ' style="--c:' + vcolor(o) + (o.style ? ';' + o.style : '') + '"'; }
    else if (o.style) a += ' style="' + o.style + '"';
    if (o.d) cls.push('kf-d');
    if (o.p) cls.push('kf-p');
    if (o.cls) cls.push(o.cls);
    if (o.show) a += ' data-kshow="' + o.show + '"';
    if (o.ws != null) a += ' data-kws="' + o.ws + '"';
    if (o.wh != null) a += ' data-kwh="' + o.wh + '"';
    if (o.wt) a += ' data-kwt="' + o.wt.map(function (w) { return w[0] + ':' + w[1]; }).join(';') + '"';
    if (o.dash) a += ' stroke-dasharray="' + o.dash + '"';
    if (o.op != null) a += ' opacity="' + o.op + '"';
    if (cls.length) a = ' class="' + cls.join(' ') + '"' + a;
    return a;
  }
  var K = {
    _colors: null,
    num: num, gcd: gcd, frac: frac, sqrt: sqrt, par: par, C: C, INK: INK, NEUT: NEUT, MUTE: MUTE, GRID: GRID, AXIS: AXIS,
    svg: function (w, h, inner, alt) { return '<svg class="kf-svg" viewBox="0 0 ' + r1(w) + ' ' + r1(h) + '" role="img" aria-label="' + esc(alt || '') + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">' + inner + '</svg>'; },
    g: function (inner, o) { return '<g' + common(o, 's') + '>' + inner + '</g>'; },
    line: function (x1, y1, x2, y2, o) { o = o || {}; return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.v ? NEUT : (o.stroke || NEUT)) + '" stroke-width="' + (o.w || 3) + '" stroke-linecap="round"' + common(o, 's') + '/>'; },
    poly: function (pts, o) { o = o || {}; var fill = o.fill || 'none', kind = o.v ? (fill !== 'none' ? 'f' : 's') : 's'; return '<polygon points="' + pts.map(function (p) { return r1(p[0]) + ',' + r1(p[1]); }).join(' ') + '" fill="' + (o.v && kind === 'f' ? NEUT : fill) + '"' + (o.fop != null ? ' fill-opacity="' + o.fop + '"' : '') + ' stroke="' + (o.stroke || (o.v && kind === 's' ? NEUT : (fill !== 'none' ? 'none' : NEUT))) + '" stroke-width="' + (o.w || 3) + '" stroke-linejoin="round"' + common(o, kind) + '/>'; },
    path: function (d, o) { o = o || {}; var fill = o.fill || 'none', kind = o.v ? (fill !== 'none' ? 'f' : 's') : 's'; return '<path d="' + d + '" fill="' + (o.v && kind === 'f' ? NEUT : fill) + '"' + (o.fop != null ? ' fill-opacity="' + o.fop + '"' : '') + ' stroke="' + (o.stroke || (o.v && kind === 's' ? NEUT : (fill !== 'none' ? 'none' : NEUT))) + '" stroke-width="' + (o.w || 3) + '" stroke-linejoin="round" stroke-linecap="round"' + common(o, kind) + '/>'; },
    dot: function (x, y, o) { o = o || {}; return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (o.r || 5) + '" fill="' + (o.v ? NEUT : (o.fill || INK)) + '" stroke="#12142a" stroke-width="2"' + common(o, 'f') + '/>'; },
    /* text: s may hold K.ts pieces. o.size, o.anchor ('middle', 'start', 'end'), o.weight, o.fill */
    text: function (x, y, s, o) { o = o || {}; if (o.p == null) o.p = 1; return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (o.size || 16) + '" font-weight="' + (o.weight || 700) + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="central" fill="' + (o.v ? NEUT : (o.fill || INK)) + '"' + (o.italic ? ' font-style="italic"' : '') + common(o, 't') + '>' + s + '</text>'; },
    /* a piece of text: o.src = 'a' (this number flies into slot a), o.ans = 'text' (shows '?' until Check it), o.v (colored) */
    ts: function (s, o) {
      o = o || {}; var a = '';
      if (o.v) a += ' class="kv kv-t" data-kv="' + o.v + '" style="--c:' + vcolor(o) + '" fill="' + NEUT + '"';
      if (o.fill && !o.v) a += ' fill="' + o.fill + '"';
      if (o.italic) a += ' font-style="italic"';
      if (o.src) a += ' data-ksrc="' + o.src + '"';
      if (o.ans != null) return '<tspan class="kf-av" data-kans="' + esc(o.ans) + '"' + (o.v ? ' data-kv="' + o.v + '"' : '') + '><tspan class="kf-aq"' + a + '>' + (o.q || '?') + '</tspan><tspan class="kf-aa"' + a + '>' + o.ans + '</tspan></tspan>';
      return '<tspan' + a + '>' + s + '</tspan>';
    },
    /* "a = 3": the letter (colored with o.v), then the number (o.src), or '= ?' that becomes o.ans at Check it */
    label: function (x, y, sym, val, o) {
      o = o || {}; var v = o.v;
      var inner = K.ts(sym, { v: v, italic: o.italic !== false }) + K.ts(' ', {});
      if (o.ans != null) inner += K.ts('', { ans: o.ans, q: o.q || '= ?', v: v });
      else inner += K.ts('= ', { v: v }) + K.ts(val, { v: v, src: o.src || v });
      return K.text(x, y, inner, { size: o.size || 17, anchor: o.anchor, show: o.show, ws: o.ws, wh: o.wh, p: 1 });
    },
    /* a filled angle wedge at (cx, cy) from a1 to a2 degrees, counterclockwise, math style (0° = right, 90° = up) */
    wedge: function (cx, cy, r, a1, a2, o) {
      o = o || {}; var p1 = K.at(cx, cy, r, a1), p2 = K.at(cx, cy, r, a2), big = ((a2 - a1) % 360 + 360) % 360 > 180 ? 1 : 0;
      var d = 'M' + r1(cx) + ' ' + r1(cy) + 'L' + r1(p1[0]) + ' ' + r1(p1[1]) + 'A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + r1(p2[0]) + ' ' + r1(p2[1]) + 'Z';
      if (o.fill == null) o.fill = NEUT; if (o.fop == null) o.fop = 0.55; if (o.stroke == null) o.stroke = 'none';
      return K.path(d, o);
    },
    arc: function (cx, cy, r, a1, a2, o) {
      var p1 = K.at(cx, cy, r, a1), p2 = K.at(cx, cy, r, a2), big = ((a2 - a1) % 360 + 360) % 360 > 180 ? 1 : 0;
      return K.path('M' + r1(p1[0]) + ' ' + r1(p1[1]) + 'A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + r1(p2[0]) + ' ' + r1(p2[1]), o);
    },
    at: function (cx, cy, r, deg) { var t = deg * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; },
    /* the little square that marks a right angle at p, along unit directions u and v */
    right: function (p, u, v, s, o) { s = s || 13; o = o || {}; o.w = o.w || 2; var a = [p[0] + u[0] * s, p[1] + u[1] * s], b = [a[0] + v[0] * s, a[1] + v[1] * s], c = [p[0] + v[0] * s, p[1] + v[1] * s]; return K.path('M' + r1(a[0]) + ' ' + r1(a[1]) + 'L' + r1(b[0]) + ' ' + r1(b[1]) + 'L' + r1(c[0]) + ' ' + r1(c[1]), o); },
    /* a Why-it-works move: the part slides from (x0, y0) to (x1, y1), turning deg degrees (clockwise on screen) around that point */
    move: function (x0, y0, x1, y1, deg) { return 'translate(' + r1(x1) + 'px,' + r1(y1) + 'px) rotate(' + (deg || 0) + 'deg) translate(' + r1(-x0) + 'px,' + r1(-y0) + 'px)'; },
    still: function (x0, y0) { return K.move(x0, y0, x0, y0, 0); },
    /* a coordinate plane: o = { x0, x1, y0, y1, w, h, pad, sepNums }. Returns { X, Y, u, svg, nums } where X(x), Y(y) give pixels and u = pixels per unit.
       nums = the axis numbers as [x, y, text, anchor, svg]; with sepNums they are left out of svg so the caller can skip any a label covers */
    plane: function (o) {
      var pad = o.pad == null ? 22 : o.pad, w = o.w, h = o.h, xr = o.x1 - o.x0, yr = o.y1 - o.y0;
      var u = Math.min((w - 2 * pad) / xr, (h - 2 * pad) / yr), ox = (w - u * xr) / 2, oy = (h - u * yr) / 2;
      var X = function (x) { return ox + (x - o.x0) * u; }, Y = function (y) { return h - oy - (y - o.y0) * u; };
      var s = '', i, step = u >= 24 ? 1 : 2, nums = [];
      for (i = Math.ceil(o.x0); i <= o.x1; i++) s += '<line x1="' + r1(X(i)) + '" y1="' + r1(Y(o.y0)) + '" x2="' + r1(X(i)) + '" y2="' + r1(Y(o.y1)) + '" stroke="' + GRID + '" stroke-width="1"/>';
      for (i = Math.ceil(o.y0); i <= o.y1; i++) s += '<line x1="' + r1(X(o.x0)) + '" y1="' + r1(Y(i)) + '" x2="' + r1(X(o.x1)) + '" y2="' + r1(Y(i)) + '" stroke="' + GRID + '" stroke-width="1"/>';
      if (o.y0 <= 0 && o.y1 >= 0) s += '<line x1="' + r1(X(o.x0)) + '" y1="' + r1(Y(0)) + '" x2="' + r1(X(o.x1)) + '" y2="' + r1(Y(0)) + '" stroke="' + AXIS + '" stroke-width="1.6"/>';
      if (o.x0 <= 0 && o.x1 >= 0) s += '<line x1="' + r1(X(0)) + '" y1="' + r1(Y(o.y0)) + '" x2="' + r1(X(0)) + '" y2="' + r1(Y(o.y1)) + '" stroke="' + AXIS + '" stroke-width="1.6"/>';
      var ax = o.y0 <= 0 && o.y1 >= 0 ? 0 : o.y0, ay = o.x0 <= 0 && o.x1 >= 0 ? 0 : o.x0;
      for (i = Math.ceil(o.x0); i <= o.x1; i++) if (i !== 0 && i % step === 0 && i > o.x0 && i < o.x1) { nums.push([X(i), Y(ax) + 11, String(i), 'middle', '<text x="' + r1(X(i)) + '" y="' + r1(Y(ax) + 11) + '" font-size="11" fill="' + MUTE + '" text-anchor="middle" dominant-baseline="central">' + num(i) + '</text>']); if (!o.sepNums) s += '<text x="' + r1(X(i)) + '" y="' + r1(Y(ax) + 11) + '" font-size="11" fill="' + MUTE + '" text-anchor="middle" dominant-baseline="central">' + num(i) + '</text>'; }
      for (i = Math.ceil(o.y0); i <= o.y1; i++) if (i !== 0 && i % step === 0 && i > o.y0 && i < o.y1) { nums.push([X(ay) - 5, Y(i), String(i), 'end', '<text x="' + r1(X(ay) - 5) + '" y="' + r1(Y(i)) + '" font-size="11" fill="' + MUTE + '" text-anchor="end" dominant-baseline="central">' + num(i) + '</text>']); if (!o.sepNums) s += '<text x="' + r1(X(ay) - 5) + '" y="' + r1(Y(i)) + '" font-size="11" fill="' + MUTE + '" text-anchor="end" dominant-baseline="central">' + num(i) + '</text>'; }
      return { X: X, Y: Y, u: u, svg: s, nums: nums };
    }
  };

  /* ---------- formula pieces → html ---------- */
  function pieces(arr, def, n, mode) {
    return (arr || []).map(function (p) {
      if (typeof p === 'string') return p;
      if (p.fr) return frac(pieces(p.fr[0], def, n, mode), pieces(p.fr[1], def, n, mode));
      if (p.rt) return sqrt(pieces(p.rt, def, n, mode));
      var V = def.vars[p.v] || {}, sym = V.sym || p.v, col = V.color || INK;
      if (mode === 'f') return '<span class="kf-fv" data-kv="' + p.v + '" style="--c:' + col + '">' + sym + '</span>';
      if (p.v === def.unknown || n[p.v] == null) return '<span class="kf-unk" style="--c:' + col + '">' + sym + '</span>';
      var val = n[p.v], txt = (typeof val === 'number' && p.p && val < 0) ? '(' + num(val) + (V.unit || '') + ')' : num(val) + (V.unit || '');
      return '<span class="kf-slot" data-kslot="' + p.v + '" style="--c:' + col + '"><span class="kf-ss">' + sym + '</span><span class="kf-sn">' + txt + '</span></span>';
    }).join('');
  }
  /* what changed since the last line glows (the kit/explain.js rule): numbers that were not in the line before */
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' '); }
  function nrm(w) { return w.replace(/[()\[\].,;:!?]/g, ''); }
  function words(h) { return plain(h).replace(/[.,;:!?]/g, ' ').split(/\s+/).map(nrm).filter(function (w) { return w && /[\w²³√±]/.test(w); }); }
  function markNew(h, prev) {
    if (prev == null || !h) return h || '';
    var bag = {}; words(prev).forEach(function (w) { bag[w] = (bag[w] || 0) + 1; });
    return String(h).split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === '<') return part;
      return part.split(/(\s+)/).map(function (tok) {
        var w = tok.replace(/[.,;:!?]+$/, '');
        if (!w || !/[\w²³√±]/.test(w) || /^\s+$/.test(tok)) return tok;
        var key = nrm(w); if (!key) return tok;
        if (bag[key]) { bag[key]--; return tok; }
        if (!/[\d²³√±]/.test(key)) return tok;
        return '<mark class="kf-new">' + w + '</mark>' + tok.slice(w.length);
      }).join('');
    }).join('');
  }

  /* ---------- numbers for a definition ---------- */
  var R = {
    int: function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    pick: function (list) { return list[Math.floor(Math.random() * list.length)]; },
    chance: function (p) { return Math.random() < p; }
  };
  function make(def, nums) {
    var base = def.gen(R), k, given = false;
    if (nums) for (k in nums) if (nums.hasOwnProperty(k) && nums[k] != null) { base[k] = nums[k]; given = true; }
    var n = def.calc ? def.calc(base) : base;
    if (given && def.ok && !def.ok(n)) n = def.calc ? def.calc(def.gen(R)) : def.gen(R);
    return n;
  }

  /* ---------- the player ---------- */
  var S = [];
  function html(def, nums, opts) {
    css(); opts = opts || {};
    var n = make(def, nums), cols = {}, v;
    for (v in def.vars) if (def.vars.hasOwnProperty(v)) cols[v] = def.vars[v].color || INK;
    K._colors = cols;
    var picSvg = def.pic(n, K);
    var why = opts.why !== false && def.why ? def.why : null, whySvg = why ? why.pic(n, K) : '', scenes = why ? why.scenes(n) : [];
    K._colors = null;
    var key = def.key ? def.key(n) : [], solve = def.solve(n, K), chk = def.check(n);
    var plugList = [];
    function walk(arr) { (arr || []).forEach(function (p) { if (typeof p === 'string') return; if (p.fr) { walk(p.fr[0]); walk(p.fr[1]); return; } if (p.rt) { walk(p.rt); return; } if (p.v !== def.unknown && n[p.v] != null && plugList.indexOf(p.v) < 0) plugList.push(p.v); }); }
    walk(def.formula.L); walk(def.formula.R);
    var plugSay = def.plug ? def.plug(n) : 'Each number slides out of the picture into its spot: ' + plugList.map(function (x) { var V = def.vars[x]; return '<b style="color:' + V.color + '">' + V.sym + ' = ' + num(n[x]) + (V.unit || '') + '</b>'; }).join(', ') + '.';
    var steps = [{ b: 'see', say: def.see(n) }, { b: 'match', say: 'Each letter in the formula lights up in the same color as its part of the picture.' }, { b: 'plug', say: plugSay }];
    solve.forEach(function (s, i) { steps.push({ b: 'solve', k: i, say: s.tell || s.say }); });
    steps.push({ b: 'check', say: chk.say });
    scenes.forEach(function (s, i) { steps.push({ b: 'why', k: i, say: s.say, alt: s.alt }); });
    var id = S.push({ def: def, n: n, steps: steps, solve: solve, chk: chk, opts: opts, key: key, alt: def.alt ? def.alt(n) : '' }) - 1;

    var formL = pieces(def.formula.L, def, n, 'f'), formR = pieces(def.formula.R, def, n, 'f');
    var plugL = pieces(def.formula.L, def, n, 'p'), plugR = pieces(def.formula.R, def, n, 'p');
    function row(L, E, R, F) { if (F != null) return '<span class="kf-row"><span class="kf-F">' + F + '</span></span>'; return '<span class="kf-row"><span class="kf-L">' + (L || '') + '</span><span class="kf-E">' + (E || '=') + '</span><span class="kf-R">' + (R || '') + '</span></span>'; }
    var work = '<div class="kf-st hide" data-row="0"><div class="kf-sl"><span class="kf-n">Plug in</span><span>Put each number in its spot</span></div>' + row(plugL, '=', plugR) + '</div>';
    var prev = plain(plugL + ' ' + plugR);
    solve.forEach(function (s, i) {
      var L = s.L, Rr = s.R;
      work += '<div class="kf-st hide" data-row="' + (i + 1) + '"><div class="kf-sl"><span class="kf-n">Step ' + (i + 1) + '</span><span>' + (s.say || '') + '</span></div>' +
        (s.F != null ? row(null, null, null, markNew(s.F, prev)) : row(markNew(L, prev), s.E, markNew(Rr, prev))) + '</div>';
      prev = s.F != null ? plain(s.F) : plain((L || '') + ' ' + (Rr || ''));
    });
    var reader = (typeof window.KFORM.read === 'function' || (window.KEXPL && typeof window.KEXPL.read === 'function')) && window.speechSynthesis;
    var chips = BEATS.filter(function (b) { return b !== 'why' || scenes.length; }).map(function (b, i) {
      return '<button type="button" data-kform="' + b + '">' + (i + 1) + ' ' + BNAME[b] + '</button>';
    }).join('');
    var title = opts.title || def.title || 'Watch the Formula';
    return '<div class="kf" data-kform="' + id + '" role="region" aria-label="' + esc(plain(title)) + '" tabindex="-1">' +
      '<div class="kf-top"><h4><span aria-hidden="true">🎬</span> ' + title + '</h4><div class="kf-btns">' +
      '<button type="button" class="kf-main" data-kfa="next">Next Step</button>' +
      '<button type="button" data-kfa="back" aria-label="Back one step">‹ Back</button>' +
      '<button type="button" data-kfa="play">▶ Play All</button>' +
      '<button type="button" data-kfa="again">↺ Show Me Again</button>' +
      (reader ? '<button type="button" data-kfa="talk" aria-pressed="false">🔊 Read Each Step</button>' : '') + '</div></div>' +
      (def.analogy ? '<p class="kf-an">' + def.analogy + '</p>' : '') +
      '<div class="kf-bar"><div class="kf-beats" role="group" aria-label="Jump to a part">' + chips + '</div><span class="kf-cnt" aria-hidden="true"></span></div>' +
      '<p class="kf-say" aria-live="polite"></p>' +
      '<div class="kf-grid"><div class="kf-picbox"><div class="kf-pic">' + picSvg + '</div>' + (whySvg ? '<div class="kf-why kf-hide">' + whySvg + '</div>' : '') + '</div>' +
      '<div class="kf-math"><div class="kf-fbox"><div class="kf-flab">The formula</div><div class="kf-form">' + formL + ' = ' + formR + '</div></div>' +
      '<ul class="kf-key kf-hide">' + key.map(function (k) { var col = (def.vars[k.v[0]] || {}).color || INK; return '<li data-kv="' + k.v.join(' ') + '"><span class="kf-sw" style="--c:' + col + '" aria-hidden="true"></span><span>' + k.t + '</span></li>'; }).join('') + '</ul>' +
      '<div class="kf-work">' + work + '</div>' +
      '<div class="kf-end"><div class="kf-ans kf-hide">✓ ' + def.answer(n) + '</div><p class="kf-chk kf-hide"><b>Check it:</b> ' + chk.say + '</p></div>' +
      '</div></div></div>';
  }

  function speakable(h) {
    var d = document.createElement('div'); d.innerHTML = String(h);
    each(d.querySelectorAll('.kf-fr'), function (f) { var t = f.children[0] ? f.children[0].textContent : '', b = f.children[1] ? f.children[1].textContent : ''; f.parentNode.replaceChild(document.createTextNode(' (' + t + ') over (' + b + ') '), f); });
    each(d.querySelectorAll('.kf-rad'), function (r) { r.parentNode.replaceChild(document.createTextNode(' of (' + r.textContent + ') '), r); });
    each(d.querySelectorAll('sup'), function (s) { s.parentNode.replaceChild(document.createTextNode(s.textContent === '2' ? ' squared ' : ' to the ' + s.textContent + ' '), s); });
    each(d.querySelectorAll('sub'), function (s) { s.parentNode.replaceChild(document.createTextNode(' ' + s.textContent + ' '), s); });
    each(d.querySelectorAll('.kf-ss'), function (s) { s.parentNode.removeChild(s); });
    return d.innerHTML.replace(/√/g, ' the square root ').replace(/−/g, ' minus ').replace(/·/g, ' times ').replace(/÷/g, ' divided by ').replace(/≈/g, ' is about ').replace(/°/g, ' degrees');
  }

  function wire(root) {
    each((root || document).querySelectorAll('.kf[data-kform]:not([data-on])'), function (box) {
      box.setAttribute('data-on', '1');
      var P = S[+box.getAttribute('data-kform')]; if (!P) return;
      var steps = P.steps, N = steps.length, at = 0, timers = [], playing = false, talk = false, flies = [];
      var q = function (s) { return box.querySelector(s); }, qa = function (s) { return box.querySelectorAll(s); };
      var bNext = q('[data-kfa="next"]'), bBack = q('[data-kfa="back"]'), bPlay = q('[data-kfa="play"]'), bTalk = q('[data-kfa="talk"]');
      var say = q('.kf-say'), cnt = q('.kf-cnt'), picWrap = q('.kf-pic'), whyWrap = q('.kf-why'), pic = picWrap.querySelector('svg'), whySvg = whyWrap ? whyWrap.querySelector('svg') : null;
      var rows = qa('.kf-st'), ans = q('.kf-ans'), chk = q('.kf-chk'), keyEl = q('.kf-key'), keyLis = qa('.kf-key li');
      var lastSolve = P.solve.length - 1;
      function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
      function clear() { timers.forEach(clearTimeout); timers = []; flies.forEach(function (f) { if (f.parentNode) f.parentNode.removeChild(f); }); flies = []; }
      function bi(k) { return BEATS.indexOf(steps[k].b); }
      function varsOf(el) { return (el.getAttribute('data-kv') || '').split(' '); }
      function lightVars(list, on, glow) {
        each(box.querySelectorAll('.kf-pic [data-kv], .kf-form .kf-fv'), function (el) {
          var hit = !list || varsOf(el).some(function (v) { return list.indexOf(v) >= 0; });
          if (!hit) return;
          el.classList.toggle('lit', on);
          if (el.classList.contains('kf-av')) each(el.querySelectorAll('.kv'), function (t) { t.classList.toggle('lit', on); });
          if (glow) { el.classList.add('glow'); later(function () { el.classList.remove('glow'); }, 1300); }
        });
      }
      function scene(k) {
        if (!whySvg) return;
        each(whySvg.querySelectorAll('[data-kws]'), function (el) { el.classList.toggle('kf-hid', k < +el.getAttribute('data-kws')); });
        each(whySvg.querySelectorAll('[data-kwh]'), function (el) { if (k >= +el.getAttribute('data-kwh')) el.classList.add('kf-hid'); else if (!el.hasAttribute('data-kws') || k >= +el.getAttribute('data-kws')) el.classList.remove('kf-hid'); });
        each(whySvg.querySelectorAll('[data-kwt]'), function (el) {
          var best = '', bk = -1;
          el.getAttribute('data-kwt').split(';').forEach(function (part) { var i = part.indexOf(':'), s = +part.slice(0, i); if (s <= k && s > bk) { bk = s; best = part.slice(i + 1); } });
          el.style.transform = best;
        });
      }
      /* the complete look of step k, with nothing moving */
      function state(k) {
        var s = steps[k], b = bi(k);
        box.setAttribute('data-beat', s.b);
        each(qa('.kf-beats button'), function (c) { var cb = BEATS.indexOf(c.getAttribute('data-kform')); if (cb === b) c.setAttribute('aria-current', 'step'); else c.removeAttribute('aria-current'); c.classList.toggle('done', cb < b); });
        say.innerHTML = '<span class="kf-bn">' + (b + 1) + ' · ' + BNAME[s.b] + '</span>' + s.say;
        cnt.textContent = 'Step ' + (k + 1) + ' of ' + N;
        lightVars(null, b >= 1, false);
        each(pic.querySelectorAll('[data-kshow]'), function (el) { el.classList.toggle('kf-hid', b < BEATS.indexOf(el.getAttribute('data-kshow'))); });
        keyEl.classList.toggle('kf-hide', !(b === 1 || b === 2));
        each(keyLis, function (li) { li.classList.toggle('on', b >= 1); });
        var cur = b === 2 ? 0 : b === 3 ? s.k + 1 : -1;
        each(rows, function (r, i) {
          var shown = b > 3 || (b === 2 && i === 0) || (b === 3 && i <= s.k + 1);
          r.classList.toggle('hide', !shown); r.classList.toggle('cur', i === cur); r.classList.toggle('past', shown && i !== cur && b <= 3);
        });
        each(qa('.kf-slot'), function (sl) { sl.classList.toggle('got', b >= 2); sl.classList.remove('land'); });
        ans.classList.toggle('kf-hide', !(b > 3 || (b === 3 && s.k === lastSolve)));
        chk.classList.toggle('kf-hide', b < 4);
        each(pic.querySelectorAll('.kf-av'), function (el) { el.classList.toggle('got', b >= 4); });
        if (whyWrap) { whyWrap.classList.toggle('kf-hide', b !== 5); picWrap.classList.toggle('kf-hide', b === 5); if (b === 5) scene(s.k); }
        bBack.disabled = k <= 0;
        bNext.textContent = k >= N - 1 ? '↺ Start Over' : 'Next Step';
        bNext.setAttribute('aria-label', k >= N - 1 ? 'Start over from the beginning' : 'Next step: ' + (k + 2) + ' of ' + N);
      }
      function settle(fn) { box.classList.add('kf-now'); fn(); void box.offsetWidth; box.classList.remove('kf-now'); }
      function fly(from, to, txt, col, ms, done) {
        if (!from || !to || !from.getBoundingClientRect) { done(); return; }
        var bb = box.getBoundingClientRect(), f = from.getBoundingClientRect(), t = to.getBoundingClientRect();
        if (!f.width && !f.height) { done(); return; }
        var el = document.createElement('div'); el.className = 'kf-fly'; el.style.setProperty('--c', col); el.innerHTML = txt; el.setAttribute('aria-hidden', 'true');
        box.appendChild(el); flies.push(el);
        var w = el.offsetWidth, h = el.offsetHeight;
        var x0 = f.left + f.width / 2 - bb.left - w / 2, y0 = f.top + f.height / 2 - bb.top - h / 2, x1 = t.left + t.width / 2 - bb.left - w / 2, y1 = t.top + t.height / 2 - bb.top - h / 2;
        el.style.transition = 'none'; el.style.transform = 'translate(' + x0 + 'px,' + y0 + 'px)'; void el.offsetWidth;
        el.style.transition = ''; el.style.transitionDuration = (ms / 1000) + 's'; el.style.transform = 'translate(' + x1 + 'px,' + y1 + 'px)';
        later(function () { if (el.parentNode) el.parentNode.removeChild(el); done(); }, ms + 30);
      }
      function drawIn(svg) {
        var t = 0, strokes = svg.querySelectorAll('.kf-d'), pops = svg.querySelectorAll('.kf-p');
        each(strokes, function (el) {
          var len = 0; try { len = el.getTotalLength(); } catch (e) {} if (!len) return;
          var dur = Math.min(1.3, 0.45 + len / 500);
          el.style.transition = 'none'; el.style.strokeDasharray = len + ' ' + len; el.style.strokeDashoffset = len; void el.getBoundingClientRect();
          el.style.transition = 'stroke-dashoffset ' + dur + 's ease-in-out ' + t + 's'; el.style.strokeDashoffset = '0';
          t += Math.min(0.5, dur * 0.6);
        });
        var t2 = t + 0.3;
        each(pops, function (el, i) { if (el.classList.contains('kf-hid')) return; el.style.transition = 'none'; el.style.opacity = '0'; void el.getBoundingClientRect(); el.style.transition = 'opacity .45s ease-out ' + (t2 + i * 0.06) + 's'; el.style.opacity = '1'; });
        var end = (t2 + pops.length * 0.06 + 0.6) * 1000;
        later(function () { each(strokes, function (el) { el.style.transition = ''; el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; }); each(pops, function (el) { el.style.transition = ''; el.style.opacity = ''; }); }, end + 300);
        return end;
      }
      /* play step k's motion, from the look of the step before; returns how long it takes */
      function animate(k) {
        var s = steps[k], b = bi(k);
        if (s.b === 'see') return drawIn(pic);
        if (s.b === 'match') {
          settle(function () { lightVars(null, false); each(keyLis, function (li) { li.classList.remove('on'); }); });
          var list = P.key.length ? P.key : [{ v: Object.keys(P.def.vars) }];
          list.forEach(function (kk, i) { later(function () { lightVars(kk.v, true, true); if (keyLis[i]) keyLis[i].classList.add('on'); }, 350 + i * 900); });
          return 350 + list.length * 900 + 600;
        }
        if (s.b === 'plug') {
          var slots = qa('.kf-slot');
          settle(function () { each(slots, function (sl) { sl.classList.remove('got'); }); });
          each(slots, function (sl, i) {
            later(function () {
              var v = sl.getAttribute('data-kslot'), src = pic.querySelector('[data-ksrc="' + v + '"]');
              if (src) { src.classList.add('glow'); src.style.setProperty('--c', (P.def.vars[v] || {}).color || INK); }
              fly(src, sl, sl.querySelector('.kf-sn').innerHTML, (P.def.vars[v] || {}).color || INK, 850, function () { sl.classList.add('got', 'land'); if (src) src.classList.remove('glow'); });
            }, 300 + i * 1000);
          });
          return 300 + slots.length * 1000 + 600;
        }
        if (s.b === 'solve') { var r = rows[s.k + 1]; settle(function () { r.classList.remove('cur'); }); r.classList.add('cur'); return 1800; }
        if (s.b === 'check') {
          var tgt = pic.querySelector('.kf-av');
          settle(function () { if (tgt) tgt.classList.remove('got'); chk.classList.add('kf-hide'); });
          if (!tgt) { chk.classList.remove('kf-hide'); return 800; }
          var col = (P.def.vars[P.def.unknown] || {}).color || INK;
          fly(ans, tgt, P.chk.fly || tgt.getAttribute('data-kans'), col, 1000, function () { tgt.classList.add('got'); tgt.classList.add('glow'); tgt.style.setProperty('--c', col); later(function () { tgt.classList.remove('glow'); }, 1200); chk.classList.remove('kf-hide'); });
          return 2200;
        }
        if (s.b === 'why') {
          if (s.k === 0) { settle(function () { whyWrap.style.opacity = '0'; }); whyWrap.style.transition = 'opacity .5s'; whyWrap.style.opacity = '1'; later(function () { whyWrap.style.transition = ''; whyWrap.style.opacity = ''; }, 600); var e = drawIn(whySvg); return Math.max(1200, e); }
          settle(function () { scene(s.k - 1); }); void whySvg.getBoundingClientRect();
          scene(s.k); return 1600;
        }
        return 0;
      }
      function waitFor(k, anim) { var t = plain(steps[k].say || '').length; return anim + Math.min(5000, 1400 + t * 40); }
      function go(k, anim) {
        clear();
        at = Math.max(0, Math.min(N - 1, k));
        settle(function () { state(at); });
        var dur = 0;
        if (anim && !still()) dur = animate(at);
        if (talk) speak(at);
        if (playing) { if (at >= N - 1) { stopPlay(); } else later(function () { go(at + 1, true); }, waitFor(at, dur)); }
      }
      function stopPlay() { playing = false; bPlay.textContent = '▶ Play All'; bPlay.classList.remove('on'); bPlay.setAttribute('aria-pressed', 'false'); }
      function speak(k) {
        var rd = typeof window.KFORM.read === 'function' ? window.KFORM.read : (window.KEXPL && window.KEXPL.read);
        if (!rd || !window.speechSynthesis) return;
        var s = steps[k], extra = '';
        if (s.b === 'plug' && rows[0]) extra = '. ' + rows[0].querySelector('.kf-row').innerHTML;
        if (s.b === 'solve' && rows[s.k + 1]) extra = '. ' + rows[s.k + 1].querySelector('.kf-row').innerHTML + (s.k === lastSolve ? '. The answer: ' + ans.innerHTML.replace('✓', '') : '');
        if (s.b === 'match') extra = '. ' + P.key.map(function (kk) { return kk.t; }).join('. ');
        try { window.speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(rd(speakable(BNAME[s.b] + '. ' + s.say + extra))); u.rate = 0.92; window.speechSynthesis.speak(u); } catch (e) {}
      }
      bNext.onclick = function () { stopPlay(); go(at >= N - 1 ? 0 : at + 1, true); };
      bBack.onclick = function () { stopPlay(); go(at - 1, false); };
      bPlay.onclick = function () {
        if (playing) { stopPlay(); clear(); return; }
        playing = true; bPlay.textContent = '⏸ Pause'; bPlay.classList.add('on'); bPlay.setAttribute('aria-pressed', 'true');
        go(at >= N - 1 ? 0 : at + 1, true);
      };
      q('[data-kfa="again"]').onclick = function () { stopPlay(); go(at, true); };
      if (bTalk) bTalk.onclick = function () { talk = !talk; bTalk.classList.toggle('on', talk); bTalk.setAttribute('aria-pressed', talk ? 'true' : 'false'); if (talk) speak(at); else try { window.speechSynthesis.cancel(); } catch (e) {} };
      each(qa('.kf-beats button'), function (c) {
        c.onclick = function () { stopPlay(); var b = c.getAttribute('data-kform'); for (var i = 0; i < N; i++) if (steps[i].b === b) { go(i, true); return; } };
      });
      box.addEventListener('keydown', function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); stopPlay(); if (at < N - 1) go(at + 1, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); stopPlay(); if (at > 0) go(at - 1, false); }
      });
      var start = 0; if (P.opts.start) for (var i = 0; i < N; i++) if (steps[i].b === P.opts.start) { start = i; break; }
      go(start, false);
      /* the picture draws itself in the first time the player comes into view */
      if (start === 0 && !still()) {
        if (window.IntersectionObserver) {
          var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { io.disconnect(); if (at === 0) go(0, true); } }); }, { threshold: 0.35 });
          io.observe(box);
        } else go(0, true);
      }
    });
  }

  window.KFORM = { html: html, wire: wire, make: make, K: K, C: C, num: num, read: null, BEATS: BEATS };
})();
