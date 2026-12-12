/* asl.cool student kit: animated explanations (2026-12-12, Colleen: "make explanations as visual and animated as possible with clear
   explanations, either when students are learning or when they make a mistake on a supported problem").

   Turns a question's written steps into a short animation: one step at a time, equals signs lined up (her step layout), what changed in
   each step glows, the answer gets a box, and after a mistake the student's own answer is shown crossed out beside the right one with why.
   Figures draw themselves in: lines and curves trace across, then points and labels pop in.

   KEXPL.html(o) → html (put it on the page, then call KEXPL.wire(root))
     o.steps   ['x = 5.', 'f(5) = 4(5) − 3.', '= 20 − 3 = 17.']   html allowed (sup, b)
     o.answer  the right answer (html)                  optional: boxed at the end
     o.mine    { t: 'your answer', why: 'what went wrong' }  optional: a mistake card at the end
     o.auto    true = plays by itself (after a mistake); false = Next Step button (worked examples)
     o.title   'Watch It Worked Out'
   KEXPL.wire(root)      starts every player inside root (call after the html is on the page)
   KEXPL.drawIn(el, sel) animates the svg figures inside el (sel: which ones, default every svg): lines trace, points pop
   KEXPL.read            optional: a function(html) → plain words, for 🔊 Read Each Step (the site's own reader)
   Nothing is saved or sent anywhere. Reduced motion: every step shows at once, nothing moves. */
(function () {
  if (window.KEXPL) return;
  var CSS = '' +
    '.kx{background:var(--k-surface,#1b1e3a);border:1px solid var(--k-line,#353a62);border-radius:14px;padding:12px 14px 14px;margin:12px 0 4px;color:var(--k-ink,#eef0fa)}' +
    '.kx-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}.kx-top h4{margin:0 auto 0 0;font-size:17px;display:flex;align-items:center;gap:8px}' +
    '.kx-top button{min-height:40px;padding:6px 14px;border-radius:10px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--k-line,#353a62);background:transparent;color:inherit}' +
    '.kx-top button.kx-main{background:var(--k-accent,#6fd3c5);border-color:var(--k-accent,#6fd3c5);color:#0d1424}.kx-top button:disabled{opacity:.45;cursor:default}' +
    '.kx-top button:focus-visible{outline:3px solid var(--k-accent,#6fd3c5);outline-offset:2px}.kx-top button.on{border-color:var(--k-accent,#6fd3c5)}' +
    '.kx-dots{display:flex;gap:6px;margin:0 0 10px}.kx-dots i{flex:1;height:6px;border-radius:3px;background:var(--k-line,#353a62);transition:background .3s}.kx-dots i.on{background:var(--k-accent,#6fd3c5)}' +
    '.kx-work{display:grid;grid-template-columns:auto auto minmax(0,1fr);column-gap:10px;row-gap:4px;align-items:baseline;font-size:clamp(17px,2.1vw,21px);line-height:1.55}' +
    '.kx-step,.kx-row{display:contents}.kx-step>*{transition:opacity .35s}.kx-step.hide>*{display:none}' +
    '.kx-say{grid-column:1/-1;font-size:14px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--k-mute,#a4aaca);margin-top:10px;display:flex;align-items:center;gap:8px}' +
    '.kx-say .kx-n{background:var(--k-line,#353a62);color:var(--k-ink,#eef0fa);border-radius:999px;padding:1px 9px;font-size:13px;letter-spacing:0}' +
    '.kx-L{text-align:right;white-space:nowrap}.kx-E{text-align:center;font-weight:800;color:var(--k-mute,#a4aaca)}.kx-R{text-align:left}.kx-F{grid-column:1/-1}' +
    '.kx-step.cur .kx-L,.kx-step.cur .kx-R,.kx-step.cur .kx-F{animation:kxin .55s ease-out both}' +
    '.kx-step.cur .kx-say .kx-n{background:var(--k-accent,#6fd3c5);color:#0d1424}' +
    '.kx-step.past .kx-L,.kx-step.past .kx-R,.kx-step.past .kx-F{opacity:.72}' +
    '.kx mark.kx-new{background:rgba(255,214,102,.14);color:#ffe49a;font-weight:800;border-radius:6px;padding:0 3px}' +
    '.kx-step.cur mark.kx-new{animation:kxglow 1.6s ease-out both}' +
    '.kx-end{margin-top:12px;display:grid;gap:8px}.kx-end.hide{display:none}.kx-end>*{animation:kxin .5s ease-out both}' +
    '.kx-ans{display:inline-block;border:3px solid var(--k-good,#6fdc8c);border-radius:10px;padding:4px 14px;font-size:clamp(18px,2.2vw,22px);font-weight:800}' +
    '.kx-mine{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:baseline;background:rgba(255,120,140,.10);border-left:5px solid var(--k-bad,#ff7b8f);border-radius:10px;padding:10px 12px}' +
    '.kx-mine s{font-weight:800;text-decoration-thickness:3px;text-decoration-color:var(--k-bad,#ff7b8f)}.kx-mine .kx-x{font-weight:800;color:var(--k-bad,#ff7b8f)}' +
    '.kx-mine .kx-ok{font-weight:800;color:var(--k-good,#6fdc8c)}' +
    '@keyframes kxin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '@keyframes kxglow{0%{background:rgba(255,214,102,.6);color:#fff}100%{background:rgba(255,214,102,.14);color:#ffe49a}}' +
    '.kx-draw path,.kx-draw line,.kx-draw polyline,.kx-draw polygon{stroke-dasharray:var(--kxl);stroke-dashoffset:var(--kxl);animation:kxtrace var(--kxt,1.1s) ease-in-out forwards;animation-delay:var(--kxd,0s)}' +
    '.kx-draw circle,.kx-draw text{opacity:0;animation:kxpop .45s ease-out forwards;animation-delay:var(--kxd,0s)}' +
    '@keyframes kxtrace{to{stroke-dashoffset:0}}@keyframes kxpop{from{opacity:0}to{opacity:1}}' +
    '@media (max-width:620px){.kx-top h4{flex-basis:100%}.kx-top button{min-height:40px;padding:4px 10px;font-size:14px}.kx-work{grid-template-columns:1fr}.kx-row{display:block!important;grid-column:1/-1}.kx-step.hide .kx-row{display:none!important}.kx-L,.kx-E,.kx-R{text-align:left;display:inline;white-space:normal}.kx-E{margin:0 .3em}.kx-step.cur .kx-row{animation:kxin .55s ease-out both}}' +
    '@media (prefers-reduced-motion:reduce){.kx *{animation:none!important;transition:none!important}.kx-draw *{animation:none!important;stroke-dashoffset:0!important;opacity:1!important}}';
  function css() { if (document.getElementById('kxcss')) return; var s = document.createElement('style'); s.id = 'kxcss'; s.textContent = CSS; document.head.appendChild(s); }
  var still = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var S = [];      // players waiting to be wired: their options by id

  function plainWords(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' '); }
  /* a step's lead-in ("FOIL:", "Box the inside:") becomes its label; the rest is the math line */
  function split(step) {
    var s = String(step).trim().replace(/^(\[\d+\]|\d+[.)])\s+/, ''), lab = '', m = s.match(/^([A-Za-z][^:=<>]{0,38}):\s+(.+)$/);
    if (m && !/\d\s*$/.test(m[1])) { lab = m[1]; s = m[2]; }
    s = s.replace(/\.\s*$/, '');
    return { lab: lab, s: s };
  }
  /* what changed since the last line glows: words (numbers, terms) that were not in the line before */
  function nrm(w) { return w.replace(/[()\[\].,;:!?]/g, ''); }
  function words(h) { return plainWords(h).replace(/[.,;:!?]/g, ' ').split(/\s+/).map(nrm).filter(function (w) { return w && /[\w²³√±]/.test(w); }); }
  function markNew(h, prev) {
    if (prev == null) return h;
    var bag = {}; words(prev).forEach(function (w) { bag[w] = (bag[w] || 0) + 1; });
    return String(h).split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === '<') return part;
      return part.split(/(\s+)/).map(function (tok) {
        var w = tok.replace(/[.,;:!?]+$/, '');
        if (!w || !/[\w²³√±]/.test(w) || /^\s+$/.test(tok)) return tok;
        var key = nrm(w); if (!key) return tok;
        if (bag[key]) { bag[key]--; return tok; }
        if (!/[\d²³√±]/.test(key)) return tok;      // only math with a number in it glows (2x, −6, 19), not words or a lone x
        return '<mark class="kx-new">' + w + '</mark>' + tok.slice(w.length);
      }).join('');
    }).join('');
  }
  function rowHTML(s) {
    var i = s.indexOf(' = ');
    function r3(l, r) { return '<span class="kx-row"><span class="kx-L">' + l + '</span><span class="kx-E">=</span><span class="kx-R">' + r + '</span></span>'; }
    if (s.slice(0, 2) === '= ') return r3('', s.slice(2));
    var left = i > 0 ? plainWords(s.slice(0, i)) : '';
    if (i > 0 && i < 60 && !/<table|<br/.test(s) && left.length <= 40 && !/[A-Za-z]{3,}/.test(left)) return r3(s.slice(0, i), s.slice(i + 3));      // line up the = only when the left side is math, not a sentence
    return '<span class="kx-F">' + s + '</span>';
  }
  function html(o) {
    css();
    var steps = (o.steps || []).filter(function (x) { return x != null && String(x).trim(); });
    if (!steps.length) return '';
    var id = S.push(o) - 1, prev = null, h = '';
    steps.forEach(function (st, k) {
      var p = split(st);
      h += '<div class="kx-step hide" data-k="' + k + '"><div class="kx-say"><span class="kx-n">Step ' + (k + 1) + '</span>' + (p.lab ? '<span>' + p.lab + '</span>' : '') + '</div>' + rowHTML(markNew(p.s, prev)) + '</div>';
      prev = p.s;
    });
    var end = '';
    if (o.answer) end += '<div><span class="kx-ans">✓ ' + o.answer + '</span></div>';
    if (o.mine) end += '<div class="kx-mine"><span class="kx-x">✗ You picked</span><span><s>' + o.mine.t + '</s></span>' + (o.mine.why ? '<span class="kx-x">Why not</span><span>' + o.mine.why + '</span>' : '') + (o.answer ? '<span class="kx-ok">✓ Right answer</span><span>' + o.answer + '</span>' : '') + '</div>';
    var reader = typeof window.KEXPL.read === 'function' && window.speechSynthesis;
    return '<div class="kx" data-kx="' + id + '" role="region" aria-label="' + (o.title || 'Watch It Worked Out') + '">' +
      '<div class="kx-top"><h4><span aria-hidden="true">🎬</span> ' + (o.title || 'Watch It Worked Out') + '</h4>' +
      '<button type="button" class="kx-main" data-kxa="go">' + (o.auto ? '⏸ Pause' : 'Show Step 1') + '</button>' +
      '<button type="button" data-kxa="back" aria-label="Back one step">‹ Back</button>' +
      '<button type="button" data-kxa="all">Show All</button>' +
      '<button type="button" data-kxa="again">↺ Replay</button>' +
      (reader ? '<button type="button" data-kxa="talk" aria-pressed="false">🔊 Read Each Step</button>' : '') + '</div>' +
      '<div class="kx-dots" aria-hidden="true">' + steps.map(function () { return '<i></i>'; }).join('') + '</div>' +
      '<div class="kx-work" aria-live="polite">' + h + '</div><div class="kx-end hide">' + end + '</div></div>';
  }
  function wire(root) {
    [].forEach.call((root || document).querySelectorAll('.kx[data-kx]:not([data-on])'), function (box) {
      box.setAttribute('data-on', '1');
      var o = S[+box.getAttribute('data-kx')] || {}, rows = box.querySelectorAll('.kx-step'), dots = box.querySelectorAll('.kx-dots i'), end = box.querySelector('.kx-end');
      var n = rows.length, at = -1, timer = null, playing = !!o.auto && !still(), talk = false;
      var bGo = box.querySelector('[data-kxa="go"]'), bBack = box.querySelector('[data-kxa="back"]'), bTalk = box.querySelector('[data-kxa="talk"]');
      function wait(k) { var t = plainWords(o.steps[k] || '').length; return Math.min(5200, 1500 + t * 38); }
      function show(k) {
        at = Math.max(-1, Math.min(n - 1, k));
        [].forEach.call(rows, function (r, i) { r.classList.toggle('hide', i > at); r.classList.toggle('cur', i === at); r.classList.toggle('past', i < at); });
        [].forEach.call(dots, function (d, i) { d.classList.toggle('on', i <= at); });
        end.classList.toggle('hide', at < n - 1);
        bBack.disabled = at <= 0;
        bGo.textContent = at >= n - 1 ? '✓ Done' : playing ? '⏸ Pause' : at < 0 ? (o.auto ? '▶ Play' : 'Show Step 1') : 'Next Step';
        bGo.disabled = at >= n - 1;
        if (talk && at >= 0) speak(o.steps[at] + (at === n - 1 && o.answer ? '. The answer is ' + o.answer : ''));
      }
      function speak(h) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(window.KEXPL.read(h)); u.rate = 0.92; speechSynthesis.speak(u); } catch (e) {} }
      function tick() { clearTimeout(timer); if (!playing) return; if (at >= n - 1) { playing = false; show(at); return; } show(at + 1); timer = setTimeout(tick, wait(at)); }
      function stop() { playing = false; clearTimeout(timer); }
      bGo.onclick = function () { if (playing) { stop(); show(at); return; } if (o.auto && at < 0) { playing = true; tick(); return; } show(at + 1); };
      bBack.onclick = function () { stop(); show(at - 1 < 0 ? 0 : at - 1); };
      box.querySelector('[data-kxa="all"]').onclick = function () { stop(); talk = false; if (bTalk) { bTalk.classList.remove('on'); bTalk.setAttribute('aria-pressed', 'false'); } show(n - 1); [].forEach.call(rows, function (r) { r.classList.remove('past'); }); };
      box.querySelector('[data-kxa="again"]').onclick = function () { stop(); show(-1); playing = !still(); if (playing) timer = setTimeout(tick, 300); else show(0); };
      if (bTalk) bTalk.onclick = function () { talk = !talk; bTalk.classList.toggle('on', talk); bTalk.setAttribute('aria-pressed', talk ? 'true' : 'false'); if (talk && at >= 0) speak(o.steps[at]); if (!talk) try { speechSynthesis.cancel(); } catch (e) {} };
      if (still()) { show(n - 1); [].forEach.call(rows, function (r) { r.classList.remove('past'); }); }
      else if (playing) { show(-1); timer = setTimeout(tick, 450); }
      else show(-1);
    });
  }
  /* figures draw themselves: strokes trace in order, then dots and labels appear */
  function drawIn(el, sel) {
    if (!el || still()) return;
    [].forEach.call(el.querySelectorAll(sel || 'svg'), function (svg) {
      if (svg.getAttribute('data-kxd')) return; svg.setAttribute('data-kxd', '1');
      var strokes = [], pops = [];
      [].forEach.call(svg.querySelectorAll('path,line,polyline,polygon,circle,text'), function (n) {
        var tag = n.tagName.toLowerCase();
        if (tag === 'circle' || tag === 'text') { if (strokes.some(function (x) { return !x.grid; })) pops.push(n); return; }      // axis numbers drawn before the first curve stay put
        var sw = n.getAttribute('stroke') || (window.getComputedStyle ? getComputedStyle(n).stroke : '');
        if (!sw || sw === 'none') return;
        var len = 0; try { len = n.getTotalLength(); } catch (e) {}
        if (!len || len < 20) return;
        var cs = window.getComputedStyle ? getComputedStyle(n) : null, rgb = String(cs ? cs.stroke : sw).match(/\d+/g) || [], gray = rgb.length >= 3 && Math.max(+rgb[0], +rgb[1], +rgb[2]) - Math.min(+rgb[0], +rgb[1], +rgb[2]) < 40;
        var thin = (gray || parseFloat(n.getAttribute('stroke-width') || '1') < 1.4) && !/fn|curve|graph/.test(n.getAttribute('class') || '');      // grid and axes stay put; the colored lines and curves draw in
        strokes.push({ n: n, len: len, grid: thin });
      });
      var t = 0;
      strokes.forEach(function (s) { if (s.grid) return; s.n.style.setProperty('--kxl', Math.ceil(s.len) + 'px'); s.n.style.setProperty('--kxd', t + 's'); s.n.style.setProperty('--kxt', Math.min(1.6, 0.5 + s.len / 600) + 's'); t += 0.25; });
      var t2 = Math.min(t + 0.4, 2.4);
      pops.forEach(function (p, i) { p.style.setProperty('--kxd', (t2 + i * 0.08) + 's'); });
      strokes.forEach(function (s) { if (s.grid) { s.n.style.strokeDasharray = 'none'; s.n.style.animation = 'none'; } });
      svg.classList.add('kx-draw');
    });
  }
  window.KEXPL = { html: html, wire: wire, drawIn: drawIn, read: null };
})();
