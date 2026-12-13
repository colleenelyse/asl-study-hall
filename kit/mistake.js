/* asl.cool student kit: mistake replays (2026-12-12, Colleen: explanations "as visual and animated as possible ... when they make a
   mistake on a supported problem"; "Yes, start it" for mistake replays).

   After a wrong answer on a Solve question, plug the numbers back in, one row at a time: the student's x makes the two sides different
   (✗), the right x makes them equal (✓), and if the student left an answer out ("x = 7 only"), the missing one is shown working too.

   KMIST.solve(question, right, pick) → html or ''     question like 'Solve x² + 9x + 14 = 0.'; answers like 'x = −2 and x = −7'
   KMIST.css()                                          the shared look (also used by the site's point and graph replays)
   Nothing is saved or sent anywhere. Reduced motion: every row shows at once. */
(function () {
  if (window.KMIST) return;
  var CSS = '' +
    '.kmx{background:rgba(255,123,143,.07);border:1px solid rgba(255,123,143,.45);border-radius:14px;padding:12px 14px 14px;margin:12px 0 4px;color:var(--k-ink,#eef0fa)}' +
    '.kmx h4{margin:0 0 4px;font-size:17px}.kmx .kmx-sub{margin:0 0 10px;color:var(--k-mute,#a4aaca);font-size:15px}' +
    '.kmx-row{display:grid;grid-template-columns:minmax(120px,auto) 1fr auto;gap:4px 14px;align-items:center;padding:8px 10px;border-radius:10px;margin-top:6px;background:var(--k-surface,#1b1e3a);border-left:5px solid var(--k-line,#353a62);opacity:0;animation:kmxin .5s ease-out forwards}' +
    '.kmx-row.no{border-left-color:var(--k-bad,#ff7b8f)}.kmx-row.ok{border-left-color:var(--k-good,#6fdc8c)}' +
    '.kmx-row b{font-size:clamp(17px,2vw,20px)}.kmx-row .kmx-tag{display:block;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--k-mute,#a4aaca)}' +
    '.kmx-row .kmx-math{font-size:clamp(16px,1.9vw,19px);line-height:1.5}.kmx-row .kmx-math .v{color:#ffe49a;font-weight:800}' +
    '.kmx-row .kmx-res{font-weight:800;white-space:nowrap}.kmx-row.no .kmx-res{color:var(--k-bad,#ff7b8f)}.kmx-row.ok .kmx-res{color:var(--k-good,#6fdc8c)}' +
    '.kmx-key{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px;font-size:14px;color:var(--k-mute,#a4aaca)}.kmx-key i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px}' +
    '.kmx-diff{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}.kmx-diff li{padding:6px 10px;border-radius:8px;background:var(--k-surface,#1b1e3a);opacity:0;animation:kmxin .5s ease-out forwards}' +
    '.kmx-diff .y{color:var(--k-bad,#ff7b8f);font-weight:800}.kmx-diff .r{color:var(--k-good,#6fdc8c);font-weight:800}' +
    '@keyframes kmxin{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}' +
    '@media (max-width:620px){.kmx-row{grid-template-columns:1fr auto}.kmx-row .kmx-math{grid-column:1/-1;grid-row:2}}' +
    '@media (prefers-reduced-motion:reduce){.kmx-row,.kmx-diff li{animation:none;opacity:1}}';
  function css() { if (document.getElementById('kmxcss')) return; var s = document.createElement('style'); s.id = 'kmxcss'; s.textContent = CSS; document.head.appendChild(s); }

  function plain(t) { return String(t || '').replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<sup>(\d)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
  function fmt(v) { var r = Math.round(v * 1000) / 1000; if (Math.abs(r - Math.round(r)) < 1e-9) r = Math.round(r); return String(r).replace('-', '−'); }
  /* the x-values in an answer: 'x = −2 and x = −7', 'x = ±9', 'x = 1/2 or x = −5', 'x = 7 only' (no √ or i: those stay with the steps) */
  function xs(t) {
    var s = plain(t).replace(/−/g, '-').replace(/\s+/g, ''), only = /only$/i.test(s); s = s.replace(/only$/i, '');
    if (/[√i]|none|no(real)?solution/i.test(s) || !/^x=/.test(s)) return null;
    var parts = s.replace(/^x=/, '').split(/,|and|or|x=/).filter(Boolean), out = [];
    for (var j = 0; j < parts.length; j++) {
      var p = parts[j], pm = p.charAt(0) === '±'; if (pm) p = p.slice(1);
      var f = p.match(/^(-?\d+(?:\.\d+)?)\/(\d+)$/), v = f ? +f[1] / +f[2] : (/^-?\d+(?:\.\d+)?$/.test(p) ? +p : NaN);
      if (isNaN(v)) return null; out.push(v); if (pm && v) out.push(-v);
    }
    return out.length ? { v: out, only: only } : null;
  }
  /* the equation, as two functions of x, plus a display copy with x as a slot */
  function eqn(q) {
    var s = plain(q).replace(/^\s*Solve\s*(for x\s*)?:?\s*/i, '').split(/\.\s|\.$|\?\s|\. *[A-Z]/)[0].replace(/\s+(with|by|using)\b.*$/i, '').replace(/\s+$/, '');
    var i = s.indexOf('='); if (i < 0 || s.indexOf('=', i + 1) >= 0 || /[a-wyz]/i.test(s.replace(/[√∛]|x/g, ''))) return null;
    function js(side) {
      var t = side.replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, '');
      t = t.replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/∛\(/g, 'Math.cbrt(');
      t = t.replace(/(\d|\))(?=x|\(|M)/g, '$1*').replace(/x(?=\(|\d|M)/g, 'x*').replace(/\^/g, '**');
      if (/[^x\d.+\-*\/()Mathsqrcb]/.test(t)) return null;
      try { return new Function('x', 'return ' + t + ';'); } catch (e) { return null; }
    }
    var L = js(s.slice(0, i)), R = js(s.slice(i + 1)); if (!L || !R) return null;
    return { L: L, R: R, l: s.slice(0, i).trim(), r: s.slice(i + 1).trim() };
  }
  function sub(side, v) { return side.replace(/x/g, '<span class="v">(' + fmt(v) + ')</span>').replace(/\)\s*\(/g, ')(').replace(/(\d)<span/g, '$1·<span'); }
  function solve(q, right, pick) {
    var E = eqn(q), R = xs(right), P = xs(pick); if (!E || !R || !P) return '';
    function test(v) { var a = E.L(v), b = E.R(v); return isFinite(a) && isFinite(b) ? { a: a, b: b, ok: Math.abs(a - b) < 1e-6 } : null; }
    if (!R.v.every(function (v) { var t = test(v); return t && t.ok; })) return '';      // our own check: the right answers must work
    var rows = [], seen = {};
    function row(v, tag) {
      if (seen[v]) return; seen[v] = 1; var t = test(v); if (!t) return;
      var num = function (side, val) { return /x/.test(side) ? sub(side, v) + ' = ' + fmt(val) : fmt(val); };
      rows.push('<div class="kmx-row ' + (t.ok ? 'ok' : 'no') + '" style="animation-delay:' + (0.5 + rows.length * 1.1) + 's"><b><span class="kmx-tag">' + tag + '</span>x = ' + fmt(v) + '</b>' +
        '<span class="kmx-math">' + num(E.l, t.a) + (t.ok ? ', and the other side is ' : ', but the other side is ') + num(E.r, t.b) + '</span><span class="kmx-res">' + (t.ok ? '✓ Works' : '✗ ' + fmt(t.a) + ' ≠ ' + fmt(t.b)) + '</span></div>');
    }
    var mineWrong = P.v.filter(function (v) { var t = test(v); return t && !t.ok; });
    var missing = R.v.filter(function (v) { return P.v.every(function (w) { return Math.abs(w - v) > 1e-9; }); });
    if (!mineWrong.length && !missing.length) return '';
    P.v.forEach(function (v) { row(v, 'Your answer'); });
    R.v.forEach(function (v) { row(v, missing.indexOf(v) >= 0 && !mineWrong.length ? 'You left this out' : 'The right answer'); });
    css();
    return '<div class="kmx" role="region" aria-label="Check by plugging in"><h4>🔎 Check It: Plug the Answers Back In</h4><p class="kmx-sub">' +
      (mineWrong.length ? 'An answer is right only if it makes both sides equal.' : 'Your answer works, but it is not the only one.') + '</p>' + rows.join('') + '</div>';
  }
  window.KMIST = { solve: solve, css: css, xs: xs };
})();
