/* asl.cool/dmv: mistake replays (2026-12-12, Colleen: "build mistake replays"; the shared look is kit/mistake.js, KMIST.css).
   After a wrong answer, show what the student's OWN pick means next to the handbook's answer, and where the two split.
   - Number answers (feet, mph, hours, dollars, ages...): two bars on one scale that grow to the student's number (✗) and the
     handbook's number (✓), so the size of the miss is easy to see, plus the difference ("5 feet").
   - Word answers that share most of their words: both answers with the words that differ highlighted.
   The quiz still plays the lesson's animation under this (ANIM.forQ). Nothing is saved or sent. Reduced motion: no growing. */
(function () {
  var CSS = '' +
    '.pmx-bar{position:relative;height:22px;border-radius:6px;background:rgba(255,255,255,.07);margin:4px 0 2px;overflow:hidden}' +
    '.pmx-bar i{position:absolute;top:0;bottom:0;border-radius:6px;transform-origin:left center;animation:pmxgrow 1.1s ease-out both}' +
    '.kmx-row.no .pmx-bar i{background:var(--k-bad,#ff7b8f)}.kmx-row.ok .pmx-bar i{background:var(--k-good,#6fdc8c)}' +
    '.pmx-scale{display:flex;justify-content:space-between;font-size:13px;color:var(--k-mute,#a4aaca);margin:2px 10px 0 calc(190px + 24px)}' +
    '.pmx-row{grid-template-columns:190px 1fr!important}.pmx-row .pmx-w{min-width:0}' +
    '.pmx-diff{margin-top:10px;font-weight:700}.pmx-hl{border-radius:4px;padding:0 3px}.kmx-row.no .pmx-hl{background:rgba(255,123,143,.28)}.kmx-row.ok .pmx-hl{background:rgba(111,220,140,.25)}' +
    '@keyframes pmxgrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}' +
    '@media (max-width:620px){.pmx-row{grid-template-columns:1fr!important}.pmx-scale{margin-left:10px}}' +
    '@media (prefers-reduced-motion:reduce){.pmx-bar i{animation:none}}';
  function css() { if (window.KMIST) window.KMIST.css(); if (document.getElementById('pmxcss')) return; var s = document.createElement('style'); s.id = 'pmxcss'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- numbers ----
  // "At least 3 feet", "15 to 50 feet", "5-20 mph", "$1,500", "6 months", ".08%", "40 pies", "Al menos 3 pies"
  var LEAD = /^(about|at least|within|up to|less than|more than|no more than|unos|unas|al menos|a menos de|hasta|dentro de|más de|menos de)\s+/i;
  var BAD = /p\.?m\.?|a\.?m\.?|\/|:|\band older\b|\by mayores\b|\bor more\b|\bo más\b/i;
  var UNIT = { foot: 'feet', feet: 'feet', pie: 'feet', pies: 'feet', inch: 'in', inches: 'in', pulgada: 'in', pulgadas: 'in', mph: 'mph', hour: 'h', hours: 'h', hora: 'h', horas: 'h',
    day: 'd', days: 'd', 'día': 'd', 'días': 'd', month: 'mo', months: 'mo', mes: 'mo', meses: 'mo', year: 'y', years: 'y', 'año': 'y', 'años': 'y', second: 's', seconds: 's', segundo: 's', segundos: 's',
    minute: 'min', minutes: 'min', minuto: 'min', minutos: 'min', mile: 'mi', miles: 'mi', milla: 'mi', millas: 'mi', '%': '%', '': '' };
  function num(c) {
    var t = String(c).trim(); if (BAD.test(t)) return null;
    t = t.replace(LEAD, '');
    var m = /^(\$?)(\d[\d,]*\.?\d*|\.\d+)(?:\s*(?:to|-|–|a)\s*\$?(\d[\d,]*\.?\d*|\.\d+))?\s*(%|[a-záéíóúñ]+)?\s*(.*)$/i.exec(t);
    if (!m || m[5]) return null;
    var u = (m[4] || '').toLowerCase(); if (!(u in UNIT)) return null;
    var lo = +m[2].replace(/,/g, ''), hi = m[3] ? +m[3].replace(/,/g, '') : lo;
    return { lo: lo, hi: hi, u: UNIT[u] + (m[1] ? '$' : ''), word: m[4] || '', cash: !!m[1] };
  }
  function nice(v) { if (!(v > 0)) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }   // scale end: 1, 2, 2.5, 5 or 10 times a power of ten
  function fmt(v, cash) { var s = Math.round(v * 1000) / 1000; s = cash ? s.toLocaleString('en-US') : String(s); return (cash ? '$' : '') + s; }
  function numbers(q, pick) {
    var all = q.choices.map(num); if (!all.every(Boolean)) return '';
    if (all.some(function (p) { return p.u !== all[0].u; })) return '';
    var P = all[pick], R = all[q.answer], max = nice(Math.max.apply(null, all.map(function (p) { return p.hi; })) * 1.1);
    function bar(p, d) { var l = p.lo === p.hi ? 0 : p.lo / max; return '<div class="pmx-bar" aria-hidden="true"><i style="animation-delay:' + d + 's;left:' + (l * 100).toFixed(1) + '%;width:' + (((p.hi / max) - l) * 100).toFixed(1) + '%"></i></div>'; }
    function row(p, txt, ok, k) {
      return '<div class="kmx-row pmx-row ' + (ok ? 'ok' : 'no') + '" style="animation-delay:' + (0.3 + k * 1.2) + 's"><b><span class="kmx-tag">' + (ok ? 'The handbook says' : 'Your pick') + '</span>' + (ok ? '✓ ' : '✗ ') + esc(txt) + '</b>' +
        '<div class="pmx-w">' + bar(p, 0.5 + k * 1.2) + '</div></div>';
    }
    var diff = '';
    if (P.lo === P.hi && R.lo === R.hi && P.lo !== R.lo) diff = '<div class="pmx-diff"><span>The difference:</span> ' + esc(fmt(Math.abs(R.lo - P.lo), R.cash) + (R.word ? ' ' + R.word.replace(/^(foot|pie)$/i, function (w) { return w.toLowerCase() === 'pie' ? 'pies' : 'feet'; }) : '')) + '</div>';
    return '<div class="kmx" role="region" aria-label="Your answer next to the handbook"><h4>📏 <span>Your Number Next to the Handbook’s</span></h4>' +
      '<p class="kmx-sub">Both bars use the same scale.</p>' + row(P, q.choices[pick], false, 0) + row(R, q.choices[q.answer], true, 1) +
      '<div class="pmx-scale" aria-hidden="true"><span>0</span><span>' + esc(fmt(max, R.cash)) + '</span></div>' + diff + '</div>';
  }

  // ---- words: highlight where the two answers split ----
  function toks(t) { return String(t).split(/(\s+)/); }
  function norm(w) { return w.toLowerCase().replace(/[^a-z0-9áéíóúñü]/g, ''); }
  function words(q, pick) {
    var a = q.choices[pick], b = q.choices[q.answer];
    if (/^(true|false|verdadero|falso)$/i.test(a) || num(a) || num(b)) return '';
    var A = toks(a), B = toks(b), wa = A.filter(function (w) { return /\S/.test(w); }).map(norm), wb = B.filter(function (w) { return /\S/.test(w); }).map(norm);
    if (wa.length < 3 || wb.length < 3) return '';
    var sb = {}, sa = {}; wb.forEach(function (w) { sb[w] = 1; }); wa.forEach(function (w) { sa[w] = 1; });
    var shared = wa.filter(function (w) { return sb[w]; }).length, onlyA = wa.length - shared, onlyB = wb.filter(function (w) { return !sa[w]; }).length;
    if (shared / Math.max(wa.length, wb.length) < 0.45 || !onlyA && !onlyB || onlyA > 6 || onlyB > 6) return '';
    function mark(T, other) { return T.map(function (w) { return /\S/.test(w) && !other[norm(w)] && norm(w) ? '<span class="pmx-hl">' + esc(w) + '</span>' : esc(w); }).join(''); }
    return '<div class="kmx" role="region" aria-label="Where your answer is different"><h4>🔎 <span>Where Your Answer Is Different</span></h4>' +
      '<p class="kmx-sub">The two answers sound alike. The highlighted words change the meaning.</p>' +
      '<div class="kmx-row pmx-row no" style="animation-delay:.3s"><b><span class="kmx-tag">Your pick</span>✗</b><span class="kmx-math">' + mark(A, sb) + '</span></div>' +
      '<div class="kmx-row pmx-row ok" style="animation-delay:1.4s"><b><span class="kmx-tag">The handbook says</span>✓</b><span class="kmx-math">' + mark(B, sa) + '</span></div></div>';
  }

  window.PMIST = {
    html: function (q, pick) { if (!q || pick == null || pick === q.answer || !q.choices[pick]) return ''; var h = numbers(q, pick) || words(q, pick); if (h) css(); return h; },
    num: num
  };
})();
