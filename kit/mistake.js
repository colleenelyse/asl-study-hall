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

  function plain(t) { return String(t || '').replace(/[\u2060\u200b]/g, '').replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<sup>(\d)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>'); }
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

  /* Geometry "find" questions (2026-12-12, Colleen: "Do the same for Geometry"). The usual trap is stopping at x or giving the wrong piece,
     so: put x back into every label, mark the piece the question asks for (✓) and the piece the student's number really is (✗),
     draw segment pieces as a bar, and check the rule (equal halves, pieces add to the whole, 90°, 180°).
     KMIST.parts(question, solSteps[], right, pick) → html or '' */
  function jsx(e) {
    var t = String(e).replace(/°/g, '').replace(/−/g, '-').replace(/\s+/g, '');
    if (!t || /[^x\d.+\-()]/.test(t)) return null;
    t = t.replace(/(\d|\))(?=x|\()/g, '$1*').replace(/x(?=\(|\d)/g, 'x*');
    try { var f = new Function('x', 'return ' + t + ';'); f(1); return f; } catch (e2) { return null; }
  }
  function numOf(t) { var m = plain(t).replace(/−/g, '-').replace(/\s+/g, '').match(/^(?:x=)?(-?\d+(?:\.\d+)?)°?$/); return m ? +m[1] : null; }
  function parts(q, sol, right, pick) {
    var Q = plain(q), xv = null, m, re;
    (sol || []).forEach(function (st) { var r = /(?:^|[^∠\w])x\s*=\s*(−?-?\d+(?:\.\d+)?)(?![\d.]*\s*[+\-−×·(x])/g, mm; while ((mm = r.exec(plain(st)))) xv = +mm[1].replace('−', '-'); });
    var R = numOf(right), P = numOf(pick); if (xv == null || R == null || P == null || Math.abs(R - P) < 1e-9) return '';
    var deg = /°/.test(plain(right)) || /m∠/.test(Q), items = [], seen = {};
    re = /(m∠[A-Z0-9]{1,3}|\b[A-Z][A-Z′]?[A-Z]\b)\s*=\s*([\dx+−\-() .°]+?)(?=,|\.\s|\.$|;|\sand\s|\s*$)/g;
    while ((m = re.exec(Q))) { var ex = m[2].trim().replace(/\.$/, ''), f = jsx(ex); if (f && !seen[m[1]]) { seen[m[1]] = 1; items.push({ n: m[1], e: ex, f: f }); } }
    if ((m = Q.match(/(?:angles?\s+measure|sides)\s+([^.?]+)/i))) {
      m[1].split(/,\s*and\s+|,\s*|\s+and\s+/).forEach(function (e, j) { var f = jsx(e.trim()); if (f && /x/.test(e)) items.push({ n: (/sides/i.test(m[0]) ? 'side ' : 'angle ') + (j + 1), e: e.trim(), f: f }); });
    } else if ((m = Q.match(/angle labeled\s+(\([^)]*\)°|[\dx+−\- ]+°)/i))) { var f2 = jsx(m[1]); if (f2) items.push({ n: 'the labeled angle', e: m[1], f: f2 }); }
    if (!items.some(function (it) { return /x/.test(it.e); })) return '';
    items.forEach(function (it) { it.v = Math.round(it.f(xv) * 1000) / 1000; });
    var ask = (Q.match(/(?:Find|What must)\s+(m∠[A-Z0-9]{1,3}|[A-Z][A-Z]\b|x\b)/) || [])[1], target = null;
    if (ask === 'x') { if (Math.abs(R - xv) > 1e-9) return ''; target = 'x'; }
    else if (ask && seen[ask]) { target = items.filter(function (it) { return it.n === ask; })[0]; if (Math.abs(target.v - R) > 1e-9) return ''; }
    else if (ask) {      // a whole that is not given, like AB from AM and MB
      var pr = null; items.forEach(function (a, i) { items.forEach(function (b, j) { if (j > i && !pr && Math.abs(a.v + b.v - R) < 1e-9 && /x/.test(a.e + b.e)) pr = [a, b]; }); });
      if (!pr) return ''; target = { n: ask, e: pr[0].n + ' + ' + pr[1].n, v: R, sum: pr }; items.push(target);
    } else { target = items.filter(function (it) { return Math.abs(it.v - R) < 1e-9; })[0]; if (!target) return ''; }
    var u = function (v) { return fmt(v) + (deg ? '°' : ''); }, ux = function (v) { return target === 'x' || mineIs === 'x' ? fmt(v) : u(v); };
    function put(e) { return put2(e, xv); }
    function put2(e, xv) { return e.replace(/^\((.*)\)°?$/, '$1').replace(/°/g, '').replace(/(\d)x/g, '$1(' + fmt(xv) + ')').replace(/x/g, xv < 0 ? '(' + fmt(xv) + ')' : fmt(xv)).replace(/-/g, '−'); }
    var mineIs = Math.abs(P - xv) < 1e-9 ? 'x' : items.filter(function (it) { return it !== target && Math.abs(it.v - P) < 1e-9; })[0] || null;
    var note = '';
    if (!mineIs) {
      if (deg && Math.abs(P + R - 180) < 1e-9) note = 'Your ' + u(P) + ' is 180° − ' + u(R) + ': the angle that would sit next to it on a line. These angles are not a linear pair here.';
      else if (deg && Math.abs(P + R - 90) < 1e-9) note = 'Your ' + u(P) + ' is 90° − ' + u(R) + ', the other part of a right angle.';
      else if (Math.abs(P - 2 * R) < 1e-9) note = 'Your answer is twice the right one.';
      else if (Math.abs(2 * P - R) < 1e-9) note = 'Your answer is half the right one: only one of the two equal pieces.';
      else note = 'Your answer, ' + ux(P) + ', does not match any piece here, so the slip happened while setting up or solving the equation.' + (target === 'x' && rel ? ' Watch what your x does to the rule:' : ' Watch the steps below.');
    }
    var rows = [], k = 0;
    function row(cls, tag, body, res) { rows.push('<div class="kmx-row ' + cls + '" style="animation-delay:' + (0.4 + (k++) * 0.8) + 's"><b><span class="kmx-tag">' + tag + '</span>' + body + '</b><span class="kmx-math"></span><span class="kmx-res">' + res + '</span></div>'); }
    function tagFor(it) { return it === target ? ['ok', '✓ The question asks for this', '✓ ' + (it === 'x' ? fmt(xv) : u(it.v))] : it === mineIs ? ['no', '✗ Your answer is this one', '✗ not asked for'] : ['', 'Piece', '']; }
    var tx = tagFor('x'); row(tx[0] || 'ok', target === 'x' ? tx[1] : mineIs === 'x' ? tx[1] : 'Solved first', 'x = ' + fmt(xv), target === 'x' ? tx[2] : mineIs === 'x' ? '✗ that is x' : '');
    items.forEach(function (it) { var tg = tagFor(it); row(tg[0], tg[1], it.n + ' = ' + (it.sum ? it.sum[0].n + ' + ' + it.sum[1].n + ' = ' + fmt(it.sum[0].v) + ' + ' + fmt(it.sum[1].v) : /x/.test(it.e) ? put(it.e) : '') + (it.sum || /x/.test(it.e) ? ' = ' : '') + '<span class="v">' + u(it.v) + '</span>', tg[2]); });
    // the rule, checked with the numbers (also used to show a wrong x breaking it)
    var rel = null, vals = items.filter(function (it) { return !it.sum; });
    vals.forEach(function (a, i) { vals.forEach(function (b, j) { if (rel || j <= i) return;
      if (/x/.test(a.e) && /x/.test(b.e) && Math.abs(a.v - b.v) < 1e-9) rel = { k: 'eq', a: a, b: b };
      vals.forEach(function (c) { if (!rel && c !== a && c !== b && Math.abs(a.v + b.v - c.v) < 1e-9 && !/x/.test(c.e)) rel = { k: 'sum', a: a, b: b, c: c }; });
      if (!rel && !/x/.test(a.e + b.e) ? false : !rel && Math.abs(a.v - b.v) < 1e-9 && /x/.test(a.e + b.e)) rel = { k: 'eq', a: a, b: b };
      if (!rel && deg && Math.abs(a.v + b.v - 180) < 1e-9) rel = { k: 'tot', a: a, b: b, t: 180 };
      if (!rel && deg && Math.abs(a.v + b.v - 90) < 1e-9) rel = { k: 'tot', a: a, b: b, t: 90 }; }); });
    if (!rel && deg && vals.length === 3 && Math.abs(vals[0].v + vals[1].v + vals[2].v - 180) < 1e-9) rel = { k: 'tri' };
    function relText(at, mark) {      // at(item) → its value
      if (!rel) return '';
      var ok, t;
      if (rel.k === 'eq') { ok = Math.abs(at(rel.a) - at(rel.b)) < 1e-9; t = rel.a.n + (ok ? ' = ' : ' should equal ') + rel.b.n + ': ' + u(at(rel.a)) + (ok ? ' = ' : ' ≠ ') + u(at(rel.b)); }
      else if (rel.k === 'sum') { ok = Math.abs(at(rel.a) + at(rel.b) - at(rel.c)) < 1e-9; t = rel.a.n + ' + ' + rel.b.n + (ok ? ' = ' : ' should equal ') + rel.c.n + ': ' + fmt(at(rel.a)) + ' + ' + fmt(at(rel.b)) + ' = ' + u(at(rel.a) + at(rel.b)) + (ok ? '' : ', not ' + u(at(rel.c))); }
      else if (rel.k === 'tot') { ok = Math.abs(at(rel.a) + at(rel.b) - rel.t) < 1e-9; t = u(at(rel.a)) + ' + ' + u(at(rel.b)) + ' = ' + u(at(rel.a) + at(rel.b)) + (ok ? '' : ', not ' + rel.t + '°'); }
      else { var sm = vals.reduce(function (z, v) { return z + at(v); }, 0); ok = Math.abs(sm - 180) < 1e-9; t = vals.map(function (v) { return u(at(v)); }).join(' + ') + ' = ' + u(sm) + (ok ? '' : ', not 180°'); }
      return t + (ok ? ' ✓' : ' ✗');
    }
    var chk = relText(function (it) { return it.v; });
    if (!chk) items.forEach(function (it) { if (it.sum && Math.abs(it.sum[0].v - it.sum[1].v) < 1e-9) chk = it.sum[0].n + ' = ' + it.sum[1].n + ' = ' + fmt(it.sum[0].v) + ', and the two halves make ' + it.n + ' = ' + fmt(it.v) + ' ✓'; });
    var yours = '';
    if (target === 'x' && !mineIs && rel) {
      var bad = relText(function (it) { return /x/.test(it.e) ? it.f(P) : it.v; });
      if (/✗$/.test(bad)) yours = '<div class="kmx-row no kmx-try" style="animation-delay:' + (0.4 + (k++) * 0.8) + 's"><b><span class="kmx-tag">✗ Try your answer, x = ' + fmt(P) + '</span>' +
        vals.filter(function (it) { return /x/.test(it.e); }).map(function (it) { return it.n + ' = ' + put2(it.e, P) + ' = ' + u(it.f(P)); }).join(' and ') + '</b><span class="kmx-math">' + bad.replace(/ ✗$/, '') + '</span><span class="kmx-res">✗ Breaks the rule</span></div>';
    }
    // segment pieces as a bar
    var bar = '', segs = vals.filter(function (it) { return /^[A-Z][A-Z]$/.test(it.n); }), whole = null, pcs = null;
    if (!deg) items.forEach(function (w) { if (whole || !/^[A-Z][A-Z]$/.test(w.n)) return; segs.forEach(function (a, i) { segs.forEach(function (b, j) { if (whole || j <= i || a === w || b === w) return; if (Math.abs(a.v + b.v - w.v) < 1e-9) { whole = w; pcs = [a, b]; } }); }); });
    if (whole && pcs[0].v > 0 && pcs[1].v > 0) {
      if (pcs[0].n.charAt(0) !== whole.n.charAt(0) && pcs[1].n.charAt(0) === whole.n.charAt(0)) pcs.reverse();
      var col = function (it) { return it === target ? 'var(--k-good,#6fdc8c)' : it === mineIs ? 'var(--k-bad,#ff7b8f)' : 'var(--k-line,#5a6094)'; };
      bar = '<div class="kmx-bar" aria-hidden="true">' + pcs.map(function (it, j) { return '<span style="flex:' + it.v + ';background:' + col(it) + ';animation-delay:' + (0.6 + j * 0.5) + 's">' + it.n + ' = ' + fmt(it.v) + '</span>'; }).join('') + '</div>' +
        '<div class="kmx-whole" style="border-color:' + col(whole) + '">' + whole.n + ' = ' + fmt(whole.v) + '</div>';
    }
    css();
    if (yours) note = note.replace(/ Watch (the steps below\.|what your x does to the rule:)$/, ' Watch what your x does to the rule below.');
    var asked = target === 'x' ? 'x' : target.n;
    return '<div class="kmx" role="region" aria-label="Put x back in"><h4>🧩 Put x = ' + fmt(xv) + ' Back In</h4><p class="kmx-sub">The question asks for <b>' + asked + '</b>. ' +
      (mineIs ? 'Your ' + ux(P) + ' is <b>' + (mineIs === 'x' ? 'x itself' : mineIs.n) + '</b>' + (mineIs === 'x' ? ': plug it back in to finish.' : '.') : note) + '</p>' + bar + rows.join('') + yours +
      (chk ? '<p class="kmx-chk" style="animation-delay:' + (0.4 + k * 0.8) + 's">Check: ' + chk + '</p>' : '') + '</div>';
  }
  CSS += '.kmx-try{grid-template-columns:1fr auto}.kmx-try .kmx-math{grid-column:1/-1;grid-row:2}' +
    '.kmx-bar{display:flex;gap:3px;margin:6px 0 4px;height:38px}.kmx-bar span{display:flex;align-items:center;justify-content:center;border-radius:8px;color:#12142a;font-weight:800;font-size:15px;white-space:nowrap;overflow:hidden;transform-origin:left;animation:kmxgrow .6s ease-out both}' +
    '.kmx-whole{border:2px solid;border-top:none;border-radius:0 0 10px 10px;height:14px;margin:0 2px 18px;position:relative;text-align:center;font-weight:800;font-size:15px}.kmx-whole{line-height:44px}' +
    '.kmx-row b .v{color:#ffe49a}.kmx-chk{margin:10px 0 0;font-weight:800;color:var(--k-good,#6fdc8c);opacity:0;animation:kmxin .5s ease-out forwards}' +
    '@keyframes kmxgrow{from{transform:scaleX(0)}to{transform:none}}@media (prefers-reduced-motion:reduce){.kmx-bar span,.kmx-chk{animation:none;opacity:1}}';

  /* a point answer on its own small grid: the figure's named points in gray, the right point green ✓, the student's pink ✗
     KMIST.points(fig, right, pick, hint) → html or ''      fig: the question's figure ({grid, P}) or null */
  function ptsOf(t) { var out = [], re = /\((−?-?\d+(?:\.\d+)?),\s*(−?-?\d+(?:\.\d+)?)\)/g, m, s2 = plain(t); while ((m = re.exec(s2))) out.push([+m[1].replace('−', '-'), +m[2].replace('−', '-')]); return out; }
  function points(fig, right, pick, hint) {
    var R = ptsOf(right), Y = ptsOf(pick); if (!R.length || !Y.length || /[⅓⅔½]/.test(plain(pick) + plain(right))) return '';
    var same = function (p, q) { return Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9; };
    var wrong = Y.filter(function (q) { return !R.some(function (p) { return same(p, q); }); }); if (!wrong.length) return '';
    var named = []; if (fig && fig.P) for (var k in fig.P) if (k.charAt(0) !== '_' && fig.P[k] && typeof fig.P[k][0] === 'number') named.push([k, fig.P[k]]);
    var all = R.concat(wrong).concat(named.map(function (n) { return n[1]; })).concat([[0, 0]]);
    if (all.some(function (p) { return Math.abs(p[0]) > 16 || Math.abs(p[1]) > 16; })) return '';
    var x0 = Math.floor(Math.min.apply(null, all.map(function (p) { return p[0]; }))) - 1, x1 = Math.ceil(Math.max.apply(null, all.map(function (p) { return p[0]; }))) + 1;
    var y0 = Math.floor(Math.min.apply(null, all.map(function (p) { return p[1]; }))) - 1, y1 = Math.ceil(Math.max.apply(null, all.map(function (p) { return p[1]; }))) + 1;
    var S = Math.min(34, Math.floor(380 / Math.max(x1 - x0, y1 - y0))), W = (x1 - x0) * S, H = (y1 - y0) * S;
    var X = function (x) { return (x - x0) * S; }, Yp = function (y) { return (y1 - y) * S; }, o = [];
    for (var gx = x0; gx <= x1; gx++) o.push('<line x1="' + X(gx) + '" y1="0" x2="' + X(gx) + '" y2="' + H + '" stroke="#2a2e52" stroke-width="1"/>');
    for (var gy = y0; gy <= y1; gy++) o.push('<line x1="0" y1="' + Yp(gy) + '" x2="' + W + '" y2="' + Yp(gy) + '" stroke="#2a2e52" stroke-width="1"/>');
    o.push('<line x1="' + X(0) + '" y1="0" x2="' + X(0) + '" y2="' + H + '" stroke="#7d84b0" stroke-width="2"/><line x1="0" y1="' + Yp(0) + '" x2="' + W + '" y2="' + Yp(0) + '" stroke="#7d84b0" stroke-width="2"/>');
    var step = (x1 - x0) > 14 ? 2 : 1;
    for (gx = x0 + 1; gx < x1; gx++) if (gx && gx % step === 0) o.push('<text x="' + X(gx) + '" y="' + (Yp(0) + 14) + '" font-size="11" fill="#a4aaca" text-anchor="middle">' + fmt(gx) + '</text>');
    for (gy = y0 + 1; gy < y1; gy++) if (gy && gy % step === 0) o.push('<text x="' + (X(0) - 5) + '" y="' + (Yp(gy) + 4) + '" font-size="11" fill="#a4aaca" text-anchor="end">' + fmt(gy) + '</text>');
    function dot(p, col, lab, d, delay) {
      var lx = X(p[0]) + (d > 0 ? 10 : -10), anchor = d > 0 ? 'start' : 'end';
      if (lx > W - 70 && d > 0) { lx = X(p[0]) - 10; anchor = 'end'; } if (lx < 70 && d < 0) { lx = X(p[0]) + 10; anchor = 'start'; }
      return '<g class="kmx-pop" style="animation-delay:' + delay + 's"><circle cx="' + X(p[0]) + '" cy="' + Yp(p[1]) + '" r="6.5" fill="' + col + '" stroke="#12142a" stroke-width="2"/>' +
        '<text x="' + lx + '" y="' + (Yp(p[1]) - 9) + '" font-size="14" font-weight="800" fill="' + col + '" text-anchor="' + anchor + '" paint-order="stroke" stroke="#12142a" stroke-width="4">' + lab + '</text></g>';
    }
    var fp = function (p) { return '(' + fmt(p[0]) + ', ' + fmt(p[1]) + ')'; };
    named.forEach(function (n) { if (!R.concat(wrong).some(function (q) { return same(q, n[1]); })) o.push(dot(n[1], '#c9cde6', n[0], -1, 0.1)); });
    R.forEach(function (p) { o.push(dot(p, '#6fdc8c', '✓ ' + fp(p), 1, 0.5)); });
    wrong.forEach(function (p) { o.push(dot(p, '#ff7b8f', '✗ ' + fp(p), -1, 1.2)); });
    css();
    return '<div class="kmx kmx-pt" role="region" aria-label="Where your answer lands"><h4>📍 Where Your Answer Lands</h4><p class="kmx-sub">Green ✓ is the right answer. Pink ✗ is yours.' + (hint ? ' ' + hint : '') + '</p>' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:' + Math.min(W, 420) + 'px;display:block;background:#161936;border-radius:10px" role="img" aria-label="Grid: right answer ' + R.map(fp).join(' and ') + ', your answer ' + wrong.map(fp).join(' and ') + '">' + o.join('') + '</svg></div>';
  }
  CSS += '.kmx-pop{opacity:0;animation:kmxfade .5s ease-out forwards}@keyframes kmxfade{from{opacity:0}to{opacity:1}}@media (prefers-reduced-motion:reduce){.kmx-pop{animation:none;opacity:1}}';
  window.KMIST = { solve: solve, parts: parts, points: points, css: css, xs: xs };
})();
