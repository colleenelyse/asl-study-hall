/* asl.cool student kit: walk through it on the grid (2026-12-15, Colleen: "step by step explanation mapped out with animations highlighting
   what students should be looking at on a grid").

   One picture (a graph or a table) and short steps. Each step lights up the exact spot to look at: lines draw, dots pop, a ring pulses.
   KGRID.html(o) → html, then KGRID.wire(root) after it is on the page.
     o.title   'Find It on the Graph'
     o.svg     an svg string from fig.js (it carries data-m = "x0,y1,xscale,yscale")     OR
     o.table   rows of cells (text); o.head = true when the first column is the labels
     o.steps   [{ h: 'caption (html)', m: [marks], bad: true for the "your answer" step }]
     o.auto    true: plays by itself when it scrolls into view
   Graph marks: ['ring',x,y] ['dot',x,y,label,color,dir] ['seg',x1,y1,x2,y2,color,label] ['hl',y,color] ['vl',x,color] ['tr',expr,lo,hi,color]
                ['band','x'|'y',lo,hi,lo closed?,hi closed?,color] ['axis','x'|'y'] ['no',x,y,label]
   Table marks: ['cell',row,col,color] ['put',row,col,text,color] ['arr',r1,c1,r2,c2,label] ['bad',row,col]
   Rings, axes, and arrows show only on their own step; everything else stays. Nothing is saved or sent. Reduced motion: no movement. */
(function () {
  if (typeof window !== 'undefined' && window.KGRID) return;
  var C = { look: '#ffd166', good: '#6fdc8c', bad: '#ff7b8f', b: '#7cc4ff', p: '#c9a7ff' }, DARK = '#12142a';
  var CSS = '.kg{background:var(--k-surface,#1b1e3a);border:2px solid var(--k-accent,#6fd3c5);border-radius:14px;padding:12px 14px 14px;margin:12px 0 8px;color:var(--k-ink,#eef0fa)}' +
    '.kg-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}.kg-top h4{margin:0 auto 0 0;font-size:18px}' +
    '.kg-top button{min-height:44px;padding:6px 14px;border-radius:10px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--k-line,#353a62);background:transparent;color:inherit}' +
    '.kg-top button.kg-main{background:var(--k-accent,#6fd3c5);border-color:var(--k-accent,#6fd3c5);color:#0d1424}.kg-top button:disabled{opacity:.45;cursor:default}.kg-top button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.kg-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:14px;align-items:start}.kg-pic{max-width:520px}.kg-pic svg{width:100%;height:auto;display:block;background:#171a36;border-radius:10px;max-height:58vh}' +
    '.kg-say{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:17px;line-height:1.45}.kg-say li{padding:8px 12px;border-radius:10px;border-left:5px solid transparent}.kg-say li.hide{display:none}.kg-say li.past{color:var(--k-mute,#b4b9d6);padding-top:3px;padding-bottom:3px;font-size:16px}' +
    '.kg-say li.cur{background:rgba(255,209,102,.14);border-left-color:#ffd166;font-weight:700;font-size:19px;animation:kgin .4s ease-out}.kg-say li.bad.cur{background:rgba(255,123,143,.15);border-left-color:#ff7b8f}.kg-say li.end.cur{background:rgba(111,220,140,.15);border-left-color:#6fdc8c}' +
    '.kg-say .n{font-size:13px;font-weight:800;color:var(--k-mute,#b4b9d6);display:block}' +
    '.kg g.s{display:none}.kg g.s.on{display:inline}.kg g.s.t{display:none!important}.kg g.s.t.cur{display:inline!important}' +
    '.kg g.s.cur .ln{stroke-dasharray:1;stroke-dashoffset:1;animation:kgln .9s ease-in-out forwards}.kg g.s.cur .pp{opacity:0;animation:kgpp .35s ease-out .8s forwards}.kg g.s.cur .p0{animation:kgpp .35s ease-out both}' +
    '.kg .rg{transform-box:fill-box;transform-origin:center;animation:kgrg 1.1s ease-in-out infinite}.kg .gl{animation:kggl 1.1s ease-in-out infinite}' +
    '@keyframes kgln{to{stroke-dashoffset:0}}@keyframes kgpp{from{opacity:0}to{opacity:1}}@keyframes kgin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '@keyframes kgrg{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.45);opacity:.55}}@keyframes kggl{0%,100%{opacity:.65}50%{opacity:.2}}' +
    '.kg{container-type:inline-size}@container (max-width:640px){.kg-top h4{flex-basis:100%}.kg-top button{padding:4px 11px;font-size:14px}.kg-body{grid-template-columns:minmax(0,1fr);gap:8px}.kg-say{order:-1;min-height:5.6em;align-content:start}.kg-say li.past{display:none}.kg-say li.cur{font-size:18px}.kg-pic{margin:0 auto;width:100%}.kg-pic svg{max-height:min(50vh,430px)}}' +
    '@media (prefers-reduced-motion:reduce){.kg *{animation:none!important}.kg g.s.cur .ln{stroke-dashoffset:0}.kg g.s.cur .pp{opacity:1}}';
  function css() { if (document.getElementById('kgcss')) return; var s = document.createElement('style'); s.id = 'kgcss'; s.textContent = CSS; document.head.appendChild(s); }
  function still() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function T(x, y, s, col, anchor, size, cls) { return '<text class="' + (cls || 'pp') + '" x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (size || 17) + '" font-weight="800" text-anchor="' + (anchor || 'middle') + '" fill="' + col + '" stroke="' + DARK + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke">' + esc(s) + '</text>'; }
  function ln(x1, y1, x2, y2, col, w, x) { return '<path class="ln" pathLength="1" d="M' + n1(x1) + ' ' + n1(y1) + 'L' + n1(x2) + ' ' + n1(y2) + '" stroke="' + col + '" stroke-width="' + (w || 4.5) + '" fill="none" stroke-linecap="round"' + (x || '') + '/>'; }
  function head(x1, y1, x2, y2, col) { var d = Math.atan2(y2 - y1, x2 - x1), a = d + 2.6, b = d - 2.6, r = 12; return '<path class="pp" d="M' + n1(x2) + ' ' + n1(y2) + 'L' + n1(x2 + r * Math.cos(a)) + ' ' + n1(y2 + r * Math.sin(a)) + 'L' + n1(x2 + r * Math.cos(b)) + ' ' + n1(y2 + r * Math.sin(b)) + 'z" fill="' + col + '"/>'; }
  function graph(o) {
    var m = o.svg.match(/data-m="([^"]+)"/), v = m[1].split(',').map(Number), vb = o.svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = +vb[1], H = +vb[2], x0 = v[0], y1 = v[1], sx = v[2], sy = v[3];
    var X = function (x) { return (x - x0) * sx; }, Y = function (y) { return (y1 - y) * sy; }, cl = function (a, lo, hi) { return Math.max(lo, Math.min(hi, a)); };
    var out = o.steps.map(function (s, k) {
      var keep = '', temp = '';
      (s.m || []).forEach(function (q) {
        var col, a, b, c, d, t = q[0];
        if (t === 'ring') temp += '<circle class="rg" cx="' + n1(X(q[1])) + '" cy="' + n1(Y(q[2])) + '" r="14" fill="none" stroke="' + (C[q[3]] || C.look) + '" stroke-width="4"/>';
        else if (t === 'axis') { temp += '<path class="gl" d="M' + (q[1] === 'x' ? '4 ' + n1(Y(0)) + 'H' + n1(W - 4) : n1(X(0)) + ' 4V' + n1(H - 4)) + '" stroke="' + C.look + '" stroke-width="14" stroke-linecap="round" fill="none"/>'; }
        else if (t === 'dot' || t === 'no') {
          col = t === 'no' ? C.bad : C[q[4]] || C.look; a = X(q[1]); b = Y(q[2]);
          keep += t === 'no' ? '<path class="p0" d="M' + n1(a - 8) + ' ' + n1(b - 8) + 'l16 16m0 -16l-16 16" stroke="' + C.bad + '" stroke-width="5" stroke-linecap="round"/>' : '<circle class="p0" cx="' + n1(a) + '" cy="' + n1(b) + '" r="7.5" fill="' + col + '" stroke="' + DARK + '" stroke-width="2"/>';
          if (q[3]) { var dir = q[5] || (a > W * 0.72 ? 'w' : 'e'), wd = String(q[3]).length * 4.7; c = dir.indexOf('w') >= 0 ? a - 14 : dir.indexOf('e') >= 0 ? a + 14 : a; d = dir.indexOf('n') >= 0 ? b - 15 : dir.indexOf('s') >= 0 ? b + 27 : b + (b < 30 ? 20 : -9);
            var an = dir.indexOf('w') >= 0 ? 'end' : dir.indexOf('e') >= 0 ? 'start' : 'middle'; if (an === 'middle') c = cl(c, wd + 4, W - wd - 4); else if (an === 'end' && c < 2 * wd + 4) c = 2 * wd + 4; else if (an === 'start' && c > W - 2 * wd - 4) c = W - 2 * wd - 4; keep += T(c, cl(d, 17, H - 6), q[3], col, an); }
        } else if (t === 'seg') {
          col = C[q[5]] || C.look; a = X(q[1]); b = Y(q[2]); c = X(q[3]); d = Y(q[4]); if (Math.abs(a - c) + Math.abs(b - d) < 2) return;
          keep += ln(a, b, c, d, col) + head(a, b, c, d, col);
          if (q[6]) keep += Math.abs(a - c) < 2 ? T(cl(a + (a > W * 0.7 ? -10 : 10), 4, W - 4), cl((b + d) / 2 + 6, 17, H - 6), q[6], col, a > W * 0.7 ? 'end' : 'start') : T(cl((a + c) / 2, 40, W - 40), cl((b + d) / 2 + (b > H - 40 ? -10 : 23), 17, H - 6), q[6], col);
        } else if (t === 'hl') keep += ln(0, Y(q[1]), W, Y(q[1]), C[q[2]] || C.look, 3.5);
        else if (t === 'vl') keep += ln(X(q[1]), H, X(q[1]), 0, C[q[2]] || C.look, 3.5);
        else if (t === 'line') keep += ln(X(q[1]), Y(q[2]), X(q[3]), Y(q[4]), C[q[5]] || C.look, 4);
        else if (t === 'tr') {
          var f = window.GEO.fnOf(q[1]), p = [], lo = Math.max(q[2], x0), hi = Math.min(q[3], x0 + W / sx);
          for (var i = 0; i <= 160; i++) { var x = lo + (hi - lo) * i / 160, yy = f(x); if (isFinite(yy) && Y(yy) >= -6 && Y(yy) <= H + 6) p.push(n1(X(x)) + ' ' + n1(Y(yy))); }
          if (p.length > 1) { if (q[5]) p.reverse(); keep += '<path class="ln" pathLength="1" d="M' + p.join('L') + '" stroke="' + (C[q[4]] || C.look) + '" stroke-width="7" stroke-opacity=".85" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; if (q[6]) { var z = p[p.length - 1].split(' '), z0 = p[Math.max(0, p.length - 6)].split(' '); keep += head(+z0[0], +z0[1], +z[0], +z[1], C[q[4]] || C.look); } }
        } else if (t === 'band') {
          col = C[q[6]] || C.good; var hor = q[1] === 'x', P = hor ? X : Y, lim = hor ? W : H, base = cl(hor ? Y(0) : X(0), 10, (hor ? H : W) - 10), off = q[6] === 'bad' ? 9 : 0;
          a = isFinite(q[2]) ? P(q[2]) : hor ? 4 : lim - 4; b = isFinite(q[3]) ? P(q[3]) : hor ? lim - 4 : 4; base += off;
          keep += hor ? ln(a, base, b, base, col, 8) : ln(base, a, base, b, col, 8);
          [[q[2], a, q[4]], [q[3], b, q[5]]].forEach(function (e, j) { if (isFinite(e[0])) keep += '<circle class="pp" cx="' + n1(hor ? e[1] : base) + '" cy="' + n1(hor ? base : e[1]) + '" r="8" fill="' + (e[2] ? col : DARK) + '" stroke="' + col + '" stroke-width="4"/>'; else keep += hor ? head(j ? a : b, base, e[1], base, col) : head(base, j ? a : b, base, e[1], col); });
        }
      });
      return (keep ? '<g class="s" data-s="' + k + '">' + keep + '</g>' : '') + (temp ? '<g class="s t" data-s="' + k + '">' + temp + '</g>' : '');
    }).join('');
    return o.svg.replace(/<\/svg>\s*$/, out + '</svg>');
  }
  function table(o) {
    var R = o.table, nc = Math.max.apply(null, R.map(function (r) { return r.length; })), fs = 21, h = 48, pad = o.arrows ? 34 : 6, wd = [], xs = [pad], i;
    for (i = 0; i < nc; i++) { wd[i] = Math.max(52, Math.max.apply(null, R.map(function (r) { return String(r[i] == null ? '' : r[i]).length; })) * 11.5 + 24); xs.push(xs[i] + wd[i]); }
    var W = xs[nc] + pad, H = R.length * h + 12 + (o.arrows ? 6 : 0), cx = function (c) { return xs[c] + wd[c] / 2; }, cy = function (r) { return 6 + r * h + h / 2; }, g = '';
    R.forEach(function (r, j) { r.forEach(function (t, c) {
      var box = o.syn ? (j === 0 && c === 0) : true, hd = !o.syn && ((o.head && c === 0) || (o.headRow && j === 0));
      if (box) g += '<rect x="' + xs[c] + '" y="' + (6 + j * h) + '" width="' + wd[c] + '" height="' + h + '" fill="' + (hd ? '#2b3060' : '#1b1e3a') + '" stroke="' + (o.syn ? '#eef0fa' : '#4a5084') + '" stroke-width="' + (o.syn ? 3 : 1.5) + '"/>';
      if (t !== '' && t != null) g += '<text x="' + n1(cx(c)) + '" y="' + n1(cy(j) + 7) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + (hd ? 800 : 700) + '" fill="#eef0fa">' + esc(t) + '</text>';
    }); });
    if (o.syn) g += '<path d="M' + xs[1] + ' ' + (6 + 2 * h) + 'H' + xs[nc] + '" stroke="#eef0fa" stroke-width="3"/>';
    g += o.steps.map(function (s, k) {
      var keep = '', temp = '';
      (s.m || []).forEach(function (q) {
        var t = q[0], col;
        if (t === 'cell' || t === 'bad') { col = t === 'bad' ? C.bad : C[q[3]] || C.look; keep += '<rect class="p0" x="' + (xs[q[2]] + 3) + '" y="' + (9 + q[1] * h) + '" width="' + (wd[q[2]] - 6) + '" height="' + (h - 6) + '" rx="8" fill="' + col + '" fill-opacity=".2" stroke="' + col + '" stroke-width="4"/>'; }
        else if (t === 'look') temp += '<rect class="gl" x="' + (xs[q[2]] + 2) + '" y="' + (8 + q[1] * h) + '" width="' + (wd[q[2]] - 4) + '" height="' + (h - 4) + '" rx="8" fill="' + C.look + '" fill-opacity=".55" stroke="' + C.look + '" stroke-width="4"/>';
        else if (t === 'put') keep += T(cx(q[2]), cy(q[1]) + 8, q[3], C[q[4]] || C.look, 'middle', 23, 'pp');
        else if (t === 'arr') { var x1 = cx(q[2]), y1 = cy(q[1]), x2 = cx(q[4]), y2 = cy(q[3]), L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L; x1 += ux * 18; y1 += uy * 18; x2 -= ux * 19; y2 -= uy * 19; temp += ln(x1, y1, x2, y2, C.look, 4) + head(x1, y1, x2, y2, C.look) + (q[5] ? T((x1 + x2) / 2, (y1 + y2) / 2 + 6, q[5], C.look, 'middle', 17) : ''); }
      });
      return (keep ? '<g class="s" data-s="' + k + '">' + keep + '</g>' : '') + (temp ? '<g class="s t" data-s="' + k + '">' + temp + '</g>' : '');
    }).join('');
    return '<svg viewBox="0 0 ' + n1(W) + ' ' + H + '" role="img" aria-label="' + esc(o.alt || 'The table, with the spot to look at lit up') + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" style="max-width:' + Math.round(W * 1.25) + 'px">' + g + '</svg>';
  }
  var S = [];
  function html(o) {
    if (!o || !o.steps || !o.steps.length) return ''; if (typeof document !== 'undefined' && document.head) css();
    var id = S.push(o) - 1, pic = o.svg ? graph(o) : table(o), read = window.KEXPL && typeof KEXPL.read === 'function' && window.speechSynthesis;
    return '<div class="kg" data-kg="' + id + '" role="region" aria-label="' + esc(o.title) + '"><div class="kg-top"><h4><span aria-hidden="true">👀</span> ' + o.title + '</h4>' +
      '<button type="button" class="kg-main" data-g="go">▶ Play</button><button type="button" data-g="back" aria-label="Back one step">‹ Back</button><button type="button" data-g="next" aria-label="Next step">Next ›</button><button type="button" data-g="again">↺ Replay</button>' + (read ? '<button type="button" data-g="talk" aria-pressed="false">🔊 Read</button>' : '') + '</div>' +
      '<div class="kg-body"><div class="kg-pic">' + pic + '</div><ol class="kg-say" aria-live="polite">' + o.steps.map(function (s, k) { return '<li class="hide' + (s.bad ? ' bad' : s.end ? ' end' : '') + '"><span class="n">' + (s.bad ? 'Your answer' : 'Step ' + (k + 1) + ' of ' + o.steps.filter(function (z) { return !z.bad; }).length) + '</span>' + s.h + '</li>'; }).join('') + '</ol></div></div>';
  }
  function wire(root) {
    [].forEach.call((root || document).querySelectorAll('.kg[data-kg]:not([data-on])'), function (box) {
      box.setAttribute('data-on', '1'); var o = S[+box.getAttribute('data-kg')]; if (!o) return;
      var li = box.querySelectorAll('.kg-say li'), gs = box.querySelectorAll('g.s'), n = li.length, at = -1, play = false, timer = 0, talk = false, B = function (a) { return box.querySelector('[data-g="' + a + '"]'); }, go = B('go'), tk = B('talk');
      function speak() { if (!talk || at < 0) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(KEXPL.read(o.steps[at].h)); u.rate = 0.92; speechSynthesis.speak(u); } catch (e) {} }
      function show(k) {
        at = Math.max(0, Math.min(n - 1, k));
        [].forEach.call(li, function (e, i) { e.classList.toggle('hide', i > at); e.classList.toggle('cur', i === at); e.classList.toggle('past', i < at); });
        [].forEach.call(gs, function (e) { var s = +e.getAttribute('data-s'); e.classList.toggle('on', s <= at); e.classList.toggle('cur', s === at); });
        ui(); speak();
      }
      function ui() { B('back').disabled = at <= 0; B('next').disabled = at >= n - 1; go.disabled = at >= n - 1 && !play; go.textContent = play ? '⏸ Pause' : at >= n - 1 ? '✓ Done' : '▶ Play'; }
      function tick() { clearTimeout(timer); if (!play || !document.body.contains(box)) return; if (at >= n - 1) { play = false; ui(); return; } show(at + 1); timer = setTimeout(tick, Math.min(7500, 2300 + o.steps[at].h.replace(/<[^>]+>/g, '').length * 45) * (talk ? 1.4 : 1)); }
      function stop() { play = false; clearTimeout(timer); }
      go.onclick = function () { if (play) { stop(); ui(); } else { play = true; tick(); } };
      B('back').onclick = function () { stop(); show(at - 1); }; B('next').onclick = function () { stop(); show(at + 1); };
      B('again').onclick = function () { stop(); at = -1; play = !still(); if (play) tick(); else show(0); };
      if (tk) tk.onclick = function () { talk = !talk; tk.setAttribute('aria-pressed', String(talk)); tk.style.borderColor = talk ? 'var(--k-accent,#6fd3c5)' : ''; if (talk) speak(); else try { speechSynthesis.cancel(); } catch (e) {} };
      show(0); box.kgShow = show;
      if (o.auto && !still()) { var start = function () { play = true; ui(); timer = setTimeout(tick, 2600); }; if ('IntersectionObserver' in window) { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); if (at === 0 && !play) start(); } }, { threshold: 0.35 }); ob.observe(box); } else start(); }
    });
  }
  window.KGRID = { html: html, wire: wire };
})();
