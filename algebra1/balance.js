/* asl.cool/algebra1 — "Watch It Balance" (2026-12-12, Colleen: "Yes, build it": the Balance Scale lab plays in the feedback when a student misses
   a solving question, and in the lesson's worked examples).
   GEO.bal.html(question, right, pick) → html or ''   (pick = the student's wrong answer; leave it out for a worked example)
   The equation is read from the question; both answers must read as "x = number", and the right one must really balance (else nothing shows).
   Scenes: 1) the equation on the scale, 2) the student's x on the scale: it tips, 3) the right x: it levels,
   then, when the equation fits on a scale with blocks (whole numbers, nothing negative), the solving moves done to BOTH sides, one at a time.
   Auto-plays when it scrolls into view; Back, Next, Play again, and Read Aloud. Reduced motion: every scene shown at once, nothing moves.
   Nothing is saved or sent anywhere. Plain ES5. */
(function () {
  var GEO = window.GEO = window.GEO || {};
  var RM = !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plain(t) { return String(t || '').replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[⁠​]/g, '').replace(/\s+/g, ' ').trim(); }
  function fmt(v) { var r = Math.round(v * 1000) / 1000; if (Math.abs(r - Math.round(r)) < 1e-9) r = Math.round(r);
    if (Math.abs(r) % 1) { for (var d = 2; d <= 12; d++) { var n = Math.round(Math.abs(v) * d); if (Math.abs(n / d - Math.abs(v)) < 1e-6) return (v < 0 ? '−' : '') + n + '/' + d; } }
    return String(r).replace('-', '−'); }
  function numOf(t) { var s = plain(t).replace(/[−–]/g, '-').replace(/\s+/g, ''); var m = /^x=(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(s); return m ? (m[2] ? +m[1] / +m[2] : +m[1]) : null; }
  function jsx(side) {
    var e = side.replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
    if (!/^[-+*\/().0-9x]+$/.test(e) || !e) return null;
    e = e.replace(/(\d|\))\(/g, '$1*(').replace(/(\d|\))x/g, '$1*x').replace(/x\(/g, 'x*(').replace(/x(\d)/g, 'x*$1');
    try { var f = new Function('x', 'return (' + e + ');'); f(1); return f; } catch (er) { return null; }
  }
  function lin(f) { var b = f(0), a = f(1) - b; if (!isFinite(a) || !isFinite(b) || Math.abs(f(5) - (5 * a + b)) > 1e-7 || Math.abs(f(-3) - (-3 * a + b)) > 1e-7) return null; return { a: Math.round(a * 1e6) / 1e6, b: Math.round(b * 1e6) / 1e6 }; }
  // the equation in the question: the longest "something = something" with an x in it
  function eqOf(q) {
    var s = plain(q), re = /[-−–+0-9x().\/·× ]*x?[-−–+0-9x().\/·× ]*=[-−–+0-9x().\/·× ]+/g, m, best = null;
    while ((m = re.exec(s))) { var t = m[0].trim(); if (/x/.test(t) && (!best || t.length > best.length)) best = t; }
    if (!best) return null;
    var p = best.split('='); if (p.length !== 2) return null;
    var L = p[0].trim(), R = p[1].trim().replace(/\.$/, '').trim(); if (!L || !R) return null;
    var fl = jsx(L), fr = jsx(R); if (!fl || !fr) return null;
    var ll = lin(fl), rr = lin(fr); if (!ll || !rr || ll.a === rr.a) return null;
    return { Ls: L.replace(/-/g, '−'), Rs: R.replace(/-/g, '−'), fl: fl, fr: fr, L: ll, R: rr };
  }
  function whole(v, lo, hi) { return Math.abs(v - Math.round(v)) < 1e-9 && v >= lo && v <= hi; }
  // fits as blocks: whole numbers, nothing negative, a small number of pieces, a whole-number answer above 0
  // fits as blocks: x counts 0 to 6, whole-number ones (pink −1 blocks for negatives), a small number of pieces, a whole-number answer
  function blocky(E, r) { return whole(E.L.a, -6, 6) && whole(E.R.a, -6, 6) && whole(E.L.b, -60, 60) && whole(E.R.b, -60, 60) && whole(r, -60, 60) && r !== 0 && Math.abs(E.R.b - E.L.b) <= 70; }
  function sideTxt(s) { var t = s.x ? (s.x === 1 ? '' : s.x) + 'x' : ''; if (s.n || !s.x) t += t ? (s.n < 0 ? ' − ' + (-s.n) : ' + ' + s.n) : (s.n < 0 ? '−' + (-s.n) : String(s.n)); return t; }

  /* ---------- scenes ---------- */
  function build(E, r, p, noBlocks) {
    var S = [], nice = !noBlocks && blocky(E, r), L0 = { x: E.L.a, n: E.L.b }, R0 = { x: E.R.a, n: E.R.b };
    var lv = function (x) { return E.fl(x); }, rv = function (x) { return E.fr(x); };
    var top = E.Ls + ' = ' + E.Rs;
    S.push({ L: nice ? L0 : { card: E.Ls }, R: nice ? R0 : { card: E.Rs }, tilt: 0, title: top,
      cap: 'An equation is a balance: the left side and the right side weigh the same.', sub: 'Find the x that keeps it level.' });
    function plug(x, mine) {
      var a = lv(x), b = rv(x), eq = Math.abs(a - b) < 1e-9;
      return { L: nice ? { x: L0.x, n: L0.n, xv: x, bad: mine } : { card: E.Ls, val: a }, R: nice ? { x: R0.x, n: R0.n, xv: x, bad: mine } : { card: E.Rs, val: b },
        tilt: eq ? 0 : (a > b ? -1 : 1) * Math.min(14, Math.max(5, Math.abs(a - b) * 2.5)), title: (mine ? 'Your answer: x = ' : 'The right answer: x = ') + fmt(x),
        cap: (mine ? '✗ ' : '✓ ') + 'With x = ' + fmt(x) + ', the left side is ' + fmt(a) + ' and the right side is ' + fmt(b) + '.',
        sub: eq ? 'Equal, so the scale is level. x = ' + fmt(x) + ' works.' : 'Not equal, so the scale tips toward the ' + (a > b ? 'left' : 'right') + ' side. x = ' + fmt(x) + ' does not work.', mine: mine, ok: eq };
    }
    if (p != null) S.push(plug(p, true));
    S.push(plug(r, false));
    if (nice) {      // solve it on the scale: the same move to BOTH sides every time
      var L = { x: L0.x, n: L0.n }, R = { x: R0.x, n: R0.n }, k;
      function add(cap, sub, op) { S.push({ L: { x: L.x, n: L.n }, R: { x: R.x, n: R.n }, tilt: 0, title: sideTxt(L) + ' = ' + sideTxt(R), cap: cap, sub: sub, op: op, solve: true }); }
      k = -Math.min(L.x, R.x, 0);
      if (k) { L.x += k; R.x += k; add('Add ' + (k === 1 ? '1 x' : k + ' x’s') + ' to BOTH sides.', 'Pink −x blocks and x blocks make 0, so they disappear.', '+' + (k === 1 ? '' : k) + 'x'); }
      k = Math.min(L.x, R.x);
      if (k) { L.x -= k; R.x -= k; add('Take ' + (k === 1 ? '1 x' : k + ' x’s') + ' off BOTH sides.', 'The same off each side, so it stays level.', '−' + (k === 1 ? '' : k) + 'x'); }
      var xs = L.x ? L : R, os = L.x ? R : L;
      k = xs.n;
      if (k > 0) { xs.n -= k; os.n -= k; add('Take ' + k + ' off BOTH sides.', 'Now the x’s are alone on one side.' + (os.n < 0 ? ' Pink blocks are −1s.' : ''), '−' + k); }
      else if (k < 0) { xs.n -= k; os.n -= k; add('Add ' + (-k) + ' to BOTH sides.', 'On the x side, ' + (-k) + ' pink −1s and ' + (-k) + ' ones make 0, so they disappear.', '+' + (-k)); }
      if (xs.x > 1) { k = xs.x; os.n = os.n / k; xs.x = 1; add('Split both sides into ' + k + ' equal groups.', 'One x balances ' + fmt(os.n) + '. So x = ' + fmt(os.n) + '.', '÷ ' + k); }
    }
    if (nice && !S.every(function (sc) { return tall(sc.L) <= 150 && tall(sc.R) <= 150; })) return build(E, r, p, true);
    return S;
  }
  function tall(s) { if (s.card != null) return 0; var c = Math.abs(s.n), f = c > 12 ? Math.floor(c / 5) : 0; c -= f * 5; return Math.ceil(Math.abs(s.x) / 5) * 46 + Math.ceil(f / 3) * 32 + Math.ceil(c / 5) * 32; }

  /* ---------- drawing (the same scale as the Balance Scale lab) ---------- */
  function pieces(s, cx) {
    var out = '', per = 5, yb = 244, i;
    if (s.card != null) {
      var w = Math.max(120, Math.min(176, 14 * s.card.length + 24)), fs = s.card.length > 11 ? 18 : 22, has = s.val != null;
      out += '<rect x="' + (cx - w / 2) + '" y="' + (has ? 168 : 196) + '" width="' + w + '" height="' + (has ? 76 : 48) + '" rx="10" fill="#232749" stroke="#4fd1c5" stroke-width="2.5"/>' +
        '<text x="' + cx + '" y="' + (has ? 196 : 228) + '" font-size="' + fs + '" font-weight="800" text-anchor="middle" fill="#eef0fa">' + esc(s.card) + '</text>' +
        (has ? '<text class="bl-pop" x="' + cx + '" y="232" font-size="24" font-weight="900" text-anchor="middle" fill="#ffe49a">= ' + esc(fmt(s.val)) + '</text>' : '');
      return out;
    }
    var rowN = 0;      // how many pieces are in the row being drawn, so each row is centered on the pan
    function xAt(i, w, n) { var inRow = Math.min(per, n - Math.floor(i / per) * per); return cx - inRow * 17 + (i % per) * 34 + (34 - w) / 2; }
    var nx = s.x < 0, cx2 = Math.abs(s.x);
    for (i = 0; i < cx2; i++) { var x = xAt(i, 30, cx2), y = yb - 42 - Math.floor(i / per) * 46, lab = s.xv != null ? fmt(nx ? -s.xv : s.xv) : (nx ? '−x' : 'x');
      out += '<rect x="' + x + '" y="' + y + '" width="30" height="42" rx="6" fill="' + (s.xv == null ? (nx ? '#ff8fb1' : '#4fd1c5') : s.bad ? '#f2668b' : '#6fdc8c') + '" stroke="#12142a" stroke-width="2"/><text x="' + (x + 15) + '" y="' + (y + 28) + '" font-size="' + (lab.length > 2 ? 13 : 18) + '" font-weight="800" text-anchor="middle" fill="#12142a"' + (s.xv != null ? ' class="bl-pop"' : '') + '>' + esc(lab) + '</text>'; }
    yb -= Math.ceil(cx2 / per) * 46;
    var neg = s.n < 0, cnt = Math.abs(s.n), fives = cnt > 12 ? Math.floor(cnt / 5) : 0;      // big numbers: bars of 5, then single ones
    cnt -= fives * 5;
    for (i = 0; i < fives; i++) { var fx = cx - Math.min(3, fives - Math.floor(i / 3) * 3) * 28.5 + (i % 3) * 57 + 1.5, fy = yb - 28 - Math.floor(i / 3) * 32; out += '<rect x="' + fx + '" y="' + fy + '" width="54" height="28" rx="4" fill="' + (neg ? '#f2668b' : '#f5c537') + '" stroke="#12142a" stroke-width="2"/><text x="' + (fx + 27) + '" y="' + (fy + 19) + '" font-size="15" font-weight="900" text-anchor="middle" fill="#12142a">' + (neg ? '−5' : '5') + '</text>'; }
    yb -= Math.ceil(fives / 3) * 32;
    for (i = 0; i < cnt; i++) { var u = xAt(i, 28, cnt), v = yb - 28 - Math.floor(i / per) * 32; out += '<rect x="' + u + '" y="' + v + '" width="28" height="28" rx="4" fill="' + (neg ? '#f2668b' : '#f5c537') + '" stroke="#12142a" stroke-width="2"/><text x="' + (u + 14) + '" y="' + (v + 19) + '" font-size="' + (neg ? 12 : 14) + '" font-weight="800" text-anchor="middle" fill="#12142a">' + (neg ? '−1' : '1') + '</text>'; }
    return out;
  }
  function frame() {
    return '<svg class="bl-svg" viewBox="0 0 600 330" role="img" aria-label="A balance scale"><polygon points="300,92 262,306 338,306" fill="#353a62"/><rect x="220" y="304" width="160" height="14" rx="6" fill="#353a62"/>' +
      '<g class="bl-beam" style="transform-origin:300px 90px"><rect x="86" y="84" width="428" height="12" rx="6" fill="#a4aaca"/><circle cx="300" cy="90" r="9" fill="#eef0fa"/></g>' +
      ['L', 'R'].map(function (sd) { var cx = sd === 'L' ? 90 : 510; return '<g class="bl-pan" data-p="' + sd + '"><line x1="' + cx + '" y1="92" x2="' + (cx - 82) + '" y2="250" stroke="#a4aaca" stroke-width="2"/><line x1="' + cx + '" y1="92" x2="' + (cx + 82) + '" y2="250" stroke="#a4aaca" stroke-width="2"/>' +
        '<path d="M' + (cx - 92) + ' 250 h184 l-16 14 h-152 z" fill="#7a809f"/><g class="bl-pcs"></g></g>'; }).join('') +
      '<text class="bl-t" x="300" y="34" font-size="26" font-weight="800" text-anchor="middle" fill="#eef0fa"></text></svg>';
  }
  function show(root, S, i) {
    var sc = S[i], svg = root.querySelector('.bl-svg'), dy = Math.sin(sc.tilt * Math.PI / 180) * 210;
    svg.querySelector('.bl-beam').style.transform = 'rotate(' + sc.tilt + 'deg)';
    var pl = svg.querySelector('[data-p="L"]'), pr = svg.querySelector('[data-p="R"]');
    pl.style.transform = 'translateY(' + (-dy) + 'px)'; pr.style.transform = 'translateY(' + dy + 'px)';
    pl.querySelector('.bl-pcs').innerHTML = pieces(sc.L, 90); pr.querySelector('.bl-pcs').innerHTML = pieces(sc.R, 510);
    svg.querySelector('.bl-t').textContent = sc.title;
    svg.setAttribute('aria-label', 'Balance scale: ' + sc.title + '. ' + (sc.tilt ? (sc.tilt < 0 ? 'The left side is lower.' : 'The right side is lower.') : 'It is level.'));
    var cap = root.querySelector('.bl-cap');
    cap.className = 'bl-cap' + (sc.mine ? ' no' : sc.ok ? ' ok' : '');
    cap.innerHTML = (sc.op ? '<span class="bl-op">' + esc(sc.op) + '&nbsp;&nbsp;|&nbsp;&nbsp;' + esc(sc.op) + '</span>' : '') + esc(sc.cap) + '<small>' + esc(sc.sub) + '</small>';
    root.querySelector('.bl-n').textContent = (i + 1) + ' of ' + S.length;
    root.querySelector('[data-b="back"]').disabled = i === 0;
    root.querySelector('[data-b="next"]').disabled = i === S.length - 1;
    root.setAttribute('data-i', i);
  }

  var CSS = '.bl{background:var(--k-surface,#1b1e3a);border:1px solid var(--k-line,#353a62);border-radius:14px;padding:12px 14px;margin:12px 0 4px;color:var(--k-ink,#eef0fa)}' +
    '.bl-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:6px}.bl-top h4{margin:0 auto 0 0;font-size:17px}' +
    '.bl-top button{min-height:40px;padding:6px 14px;border-radius:10px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--k-line,#353a62);background:transparent;color:inherit}' +
    '.bl-top button:disabled{opacity:.4;cursor:default}.bl-top button.bl-main{background:var(--k-accent,#4fd1c5);border-color:var(--k-accent,#4fd1c5);color:#0d1424}.bl-top button:focus-visible{outline:3px solid var(--k-accent,#4fd1c5);outline-offset:2px}' +
    '.bl-n{font-size:14px;color:var(--k-mute,#a4aaca);font-weight:700}' +
    '.bl-body{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:14px;align-items:center}.bl-svg{display:block;width:100%;height:auto;background:var(--k-surface2,#232749);border-radius:10px}' +
    '.bl-cap{font-size:clamp(17px,2vw,20px);font-weight:800;line-height:1.35;border-left:5px solid var(--k-accent,#4fd1c5);padding:6px 12px}.bl-cap.no{border-color:#f2668b}.bl-cap.ok{border-color:#6fdc8c}' +
    '.bl-cap small{display:block;font-weight:600;font-size:16px;color:var(--k-mute,#a4aaca);margin-top:4px}.bl-op{display:block;color:#ff8fb1;font-size:16px;margin-bottom:4px}' +
    '.bl-beam,.bl-pan{transition:transform .8s cubic-bezier(.3,1.4,.5,1)}.bl-pop{animation:blpop .5s ease both}@keyframes blpop{from{opacity:0}to{opacity:1}}' +
    '.bl-all{margin:6px 0 0;padding-left:1.3em;line-height:1.6}.bl-all li{margin:4px 0}' +
    '@media (max-width:700px){.bl-body{grid-template-columns:1fr}}@media (prefers-reduced-motion:reduce){.bl-beam,.bl-pan{transition:none!important}.bl-pop{animation:none!important}}';
  function css() { if (document.getElementById('blcss')) return; var s = document.createElement('style'); s.id = 'blcss'; s.textContent = CSS; document.head.appendChild(s); }

  var BOX = [];
  GEO.bal = {
    find: function (q, right, pick) {
      var E = eqOf(q), r = numOf(right); if (!E || r == null || Math.abs(E.fl(r) - E.fr(r)) > 1e-7) return null;
      var p = pick == null ? null : numOf(pick); if (pick != null && (p == null || Math.abs(E.fl(p) - E.fr(p)) < 1e-9)) return null;
      return build(E, r, p);
    },
    html: function (q, right, pick, title) {
      var S = this.find(q, right, pick); if (!S) return '';
      css(); var id = BOX.push(S) - 1;
      var h = '<div class="bl" role="region" aria-label="Watch it balance" data-bl="' + id + '"><div class="bl-top"><h4>⚖️ ' + esc(title || (pick != null ? 'Watch It Balance' : 'Check It on the Scale')) + '</h4><span class="bl-n"></span>' +
        '<button type="button" data-b="back">← Back</button><button type="button" data-b="next" class="bl-main">Next →</button><button type="button" data-b="again">↻ Play Again</button><button type="button" data-b="read">🔊 Read</button></div>' +
        '<div class="bl-body">' + frame() + '<div class="bl-cap" aria-live="polite"></div></div>';
      if (RM) h += '<ol class="bl-all">' + S.map(function (s) { return '<li><b>' + esc(s.title) + ':</b> ' + esc(s.cap) + ' ' + esc(s.sub) + '</li>'; }).join('') + '</ol>';
      return h + '</div>';
    },
    say: function (S) { return S.map(function (s) { return s.cap + ' ' + s.sub; }).join(' '); }
  };

  /* start every scale that appears on the page: first scene, then auto-play when it is on screen */
  function start(el) {
    if (el.getAttribute('data-on')) return; el.setAttribute('data-on', '1');
    var S = BOX[+el.getAttribute('data-bl')]; if (!S) return; var t = null;
    show(el, S, RM ? S.length - 1 : 0);
    function stop() { if (t) { clearTimeout(t); t = null; } }
    function auto(i) { stop(); show(el, S, i); if (i < S.length - 1) t = setTimeout(function () { if (document.body.contains(el)) auto(i + 1); }, i === 0 ? 2200 : 3200); }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-b]'); if (!b) return; var i = +el.getAttribute('data-i'), k = b.getAttribute('data-b');
      if (k === 'back') { stop(); show(el, S, Math.max(0, i - 1)); }
      else if (k === 'next') { stop(); show(el, S, Math.min(S.length - 1, i + 1)); }
      else if (k === 'again') { RM ? show(el, S, 0) : auto(0); }
      else if (k === 'read' && window.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(GEO.bal.say(S).replace(/−/g, 'minus ').replace(/✗|✓/g, '')); speechSynthesis.speak(u); }
    });
    if (RM) return;
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(function () { auto(0); }, 500); } }, { threshold: 0.4 }); io.observe(el); }
    else auto(0);
  }
  function scan() { var a = document.querySelectorAll('.bl[data-bl]:not([data-on])'); for (var i = 0; i < a.length; i++) start(a[i]); }
  if (window.MutationObserver) new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan);
})();
