/* asl.cool/forensics: mistake replays (2026-12-12; Colleen asked for these on every study site: explanations as visual as possible after a mistake).
   Uses the shared look from kit/mistake.js (KMIST.css: the pink .kmx card and its animated rows). Nothing is saved or sent anywhere.

   FS.mist(item, pickText, rightText) → html or ''. Shown only where a picture or a plug-in check really shows the slip:
   1. "Name this pattern" questions that show a picture (fingerprints, medulla, cuticle scales, weaves, fibers, maggot spiracles):
      the student's pick and the right answer drawn side by side, with the one feature that tells them apart.
   2. Number questions with one formula: height from a bone, medullary index, and liver temperature (her algor rule).
      The student's number goes back into the formula (✗), then the right one (✓), plus the usual slip when we can name it. */
(function () {
  var FS = window.FS = window.FS || {};
  var CSS = '.fmx-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}' +
    '.fmx-pan{background:var(--k-surface,#1b1e3a);border-radius:12px;padding:8px 10px 10px;border-top:5px solid var(--k-line,#353a62);opacity:0;animation:kmxin .5s ease-out forwards}' +
    '.fmx-pan.no{border-top-color:var(--k-bad,#ff7b8f)}.fmx-pan.ok{border-top-color:var(--k-good,#6fdc8c)}' +
    '.fmx-pan .kmx-tag{display:block;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--k-mute,#a4aaca)}' +
    '.fmx-pan b.nm{display:block;font-size:clamp(16px,1.9vw,19px);margin:2px 0 6px}.fmx-pan.no b.nm{color:var(--k-bad,#ff7b8f)}.fmx-pan.ok b.nm{color:var(--k-good,#6fdc8c)}' +
    '.fmx-pan svg{width:100%;height:auto;max-height:260px;display:block;background:rgba(0,0,0,.12);border-radius:8px}' +
    '.fmx-pan p{margin:8px 0 0;font-size:15px;line-height:1.45}' +
    '.fmx-tell{margin:10px 0 0;padding:8px 12px;border-radius:10px;background:rgba(255,228,154,.1);border-left:5px solid #ffe49a;font-size:16px;opacity:0;animation:kmxin .5s ease-out forwards}' +
    '.fmx-fig{margin-top:10px;opacity:0;animation:kmxin .5s ease-out forwards}.fmx-fig svg{width:100%;height:auto;max-height:300px;display:block}' +
    '.fmx-cap{font-size:14px;color:var(--k-mute,#a4aaca);margin:4px 0 0}' +
    '@media (max-width:620px){.fmx-pair{grid-template-columns:1fr}}' +
    '@media (prefers-reduced-motion:reduce){.fmx-pan,.fmx-tell,.fmx-fig{animation:none;opacity:1}}';
  function css() { if (window.KMIST) KMIST.css(); if (document.getElementById('fmxcss')) return; var s = document.createElement('style'); s.id = 'fmxcss'; s.textContent = CSS; document.head.appendChild(s); }
  function plain(t) { return String(t || '').replace(/[⁠​]/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function num(t) { var m = plain(t).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/); return m ? +m[0] : null; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function f1(v) { return r1(v).toFixed(1); }
  function f2(v) { return r2(v).toFixed(2); }
  function draw(f) { try { return FS.dia(f); } catch (e) { return ''; } }
  function delay(i) { return ' style="animation-delay:' + (0.3 + i * 0.9) + 's"'; }
  function card(title, sub, body, label) {
    css();
    return '<div class="kmx fmx" role="region" aria-label="' + esc(label) + '"><h4>' + title + '</h4>' + (sub ? '<p class="kmx-sub">' + sub + '</p>' : '') + body + '</div>';
  }
  function row(cls, tag, big, math, res, i) {
    return '<div class="kmx-row ' + cls + '"' + delay(i) + '><b><span class="kmx-tag">' + tag + '</span>' + big + '</b><span class="kmx-math">' + math + '</span><span class="kmx-res">' + res + '</span></div>';
  }

  /* ---------- 1. side-by-side pictures ---------- */
  // each family: which figures count as "name this", the concepts (name match → drawing + the feature that tells it apart)
  var FAM = [
    { figs: /^(print|photo:u4-print|photo:u4-core|photo:u4-tenprint)/, title: 'fingerprint', items: [
      [/^ulnar loop|^loop$/, { d: 'print', p: 'ulnar', delta: true, core: true }, 'Ulnar loop', 1, 'Ridges come in, curve around, and go back out the <b>same side</b>, toward the pinky.'],
      [/^radial loop/, { d: 'print', p: 'radial', delta: true, core: true }, 'Radial loop', 1, 'Ridges come in and go back out the <b>same side</b>, toward the thumb.'],
      [/^plain arch|^arch$/, { d: 'print', p: 'plain-arch' }, 'Plain arch', 0, 'Ridges flow in one side and out the <b>other</b> side in a gentle hill.'],
      [/^tented arch/, { d: 'print', p: 'tented-arch' }, 'Tented arch', 0, 'Ridges flow in one side and out the other, but rise to a <b>sharp spike</b> in the middle.'],
      [/^plain whorl|^whorl$/, { d: 'print', p: 'plain-whorl', delta: true, core: true }, 'Plain whorl', 2, 'Ridges make <b>full circles</b> around the center.'],
      [/^central pocket/, { d: 'print', p: 'central-pocket', delta: true, core: true }, 'Central pocket loop whorl', 2, 'Mostly a loop, with a <b>small whorl</b> (the pocket) in the very center.'],
      [/^double loop/, { d: 'print', p: 'double-loop', delta: true, core: true }, 'Double loop whorl', 2, '<b>Two loops</b> curl around each other in an S shape.'],
      [/^accidental/, { d: 'print', p: 'accidental', delta: true }, 'Accidental whorl', 2, 'A <b>mix of two patterns</b> that fits no other group.']],
      tell: function (a, b) {
        if (a[3] !== b[3]) return 'Count the deltas (the little triangles where ridges split): ' + dl(b) + ', but ' + dl(a) + '.';
        return 'Both have ' + (b[3] === 0 ? 'no deltas' : b[3] === 1 ? 'one delta' : 'two deltas') + ', so look at the ridge flow. <b>' + b[2] + ':</b> ' + low(b[4]) + ' <b>' + a[2] + ':</b> ' + low(a[4]);
      } },
    { figs: /^(medulla|photo:u4-medulla|photo:u4-hair)/, title: 'medulla', items: [
      [/^continuous/, { d: 'medulla', p: 'continuous' }, 'Continuous', 0, 'One <b>unbroken</b> dark line down the center.'],
      [/^interrupted/, { d: 'medulla', p: 'interrupted' }, 'Interrupted', 0, 'A <b>dashed</b> line: pieces with even gaps between them.'],
      [/^fragmented/, { d: 'medulla', p: 'fragmented' }, 'Fragmented', 0, '<b>Scattered</b> pieces of different sizes, with uneven gaps.'],
      [/^absent/, { d: 'medulla', p: 'absent' }, 'Absent', 0, '<b>No</b> center line at all.']],
      rule: 'Follow the dark line down the center: is it solid, evenly dashed, scattered, or missing?' },
    { figs: /^(scales|photo:u4-scales|photo:u4-cuticle)/, title: 'scale', items: [
      [/^imbricate/, { d: 'scales', p: 'imbricate' }, 'Imbricate', 0, '<b>Flat</b>, overlapping scales, like shingles on a roof. Humans have these.'],
      [/^coronal/, { d: 'scales', p: 'coronal' }, 'Coronal', 0, 'Scales stacked like <b>crowns</b> or cups around the hair. Rodents and bats.'],
      [/^spinous/, { d: 'scales', p: 'spinous' }, 'Spinous', 0, '<b>Pointed</b>, petal-shaped scales. Cats and mink.']],
      rule: 'Look at the edge of the hair: flat shingles (imbricate), stacked crowns (coronal), or pointed petals (spinous)?' },
    { figs: /^(weave|photo:u4-weave)/, title: 'weave', items: [
      [/^plain/, { d: 'weave', p: 'plain' }, 'Plain', 0, 'Over <b>one</b>, under <b>one</b>, like a checkerboard.'],
      [/^twill/, { d: 'weave', p: 'twill' }, 'Twill', 0, 'The crossings step over to make <b>diagonal</b> lines (like denim).'],
      [/^satin/, { d: 'weave', p: 'satin' }, 'Satin', 0, 'Threads float over <b>four or more</b> at a time, so it looks smooth and shiny.'],
      [/^basket/, { d: 'weave', p: 'basket' }, 'Basket', 0, '<b>Two</b> threads go over two and under two together.']],
      rule: 'Count how many threads each thread crosses: over one, under one is plain; two together is basket; steps that make diagonal lines are twill; four or more at a time is satin.' },
    { figs: /^(fiberx|photo:u4-fiber)/, title: 'fiber', items: [
      [/^cotton/, { d: 'fiberx', p: 'cotton' }, 'Cotton', 0, 'A <b>flat, twisted ribbon</b>, like a twisted straw.'],
      [/^wool/, { d: 'fiberx', p: 'wool' }, 'Wool', 0, '<b>Scales</b> on the outside, like a hair (it is sheep hair).'],
      [/^silk/, { d: 'fiberx', p: 'silk' }, 'Silk', 0, 'Very <b>thin, smooth</b>, and shiny, with no scales and no twist.'],
      [/^(synthetic|nylon|polyester|acrylic)/, { d: 'fiberx', p: 'synthetic' }, 'Synthetic', 0, 'A <b>smooth, even rod</b>, the same width all the way, because a machine made it.']],
      rule: 'Look at the shape: a twisted ribbon is cotton, scales mean wool, thin and smooth is silk, and an even rod is synthetic.' },
    { figs: /^spiracle/, title: 'maggot', items: [
      [/^1st instar/, { d: 'spiracle', n: 1 }, '1st instar', 1, '<b>1 slit</b> in each back spiracle.'],
      [/^2nd instar/, { d: 'spiracle', n: 2 }, '2nd instar', 2, '<b>2 slits</b> in each back spiracle.'],
      [/^(migrating )?3rd instar/, { d: 'spiracle', n: 3 }, '3rd instar', 3, '<b>3 slits</b> in each back spiracle.']],
      tell: function (a, b) { return 'Count the slits in one spiracle: the number of slits is the instar. ' + b[2] + ' = ' + b[3] + ' slit' + (b[3] > 1 ? 's' : '') + ', ' + a[2] + ' = ' + a[3] + ' slit' + (a[3] > 1 ? 's' : '') + '.'; } }
  ];
  function low(t) { return t.replace(/<\/?b>/g, '').replace(/^./, function (c) { return c.toLowerCase(); }); }
  function an(w) { return (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; }
  function dl(x) { return an(x[2].toLowerCase()) + ' has ' + (x[3] === 0 ? 'no deltas' : x[3] === 1 ? 'one delta' : x[3] === 2 ? 'two deltas' : x[3] + ' deltas'); }
  function figKey(f) { return f ? f.d + (f.p ? ':' + f.p : '') : ''; }
  function find(fam, t) { var s = plain(t).toLowerCase().split(/[;,(]/)[0].trim(); for (var i = 0; i < fam.items.length; i++) if (fam.items[i][0].test(s)) return fam.items[i]; return null; }
  function pictures(it, pick, right) {
    var k = figKey(it.f); if (!k) return '';
    for (var j = 0; j < FAM.length; j++) {
      var fam = FAM[j]; if (!fam.figs.test(k)) continue;
      var a = find(fam, pick), b = find(fam, right); if (!a || !b || a === b) return '';
      var tell = fam.tell ? fam.tell(a, b) : fam.rule;
      function pan(x, cls, tag, i) {
        var f = {}; for (var p in x[1]) f[p] = x[1][p]; f.alt = 'Drawing of a ' + x[2].toLowerCase() + ' ' + fam.title + ' pattern.';
        return '<div class="fmx-pan ' + cls + '"' + delay(i) + '><span class="kmx-tag">' + tag + '</span><b class="nm">' + (cls === 'ok' ? '✓ ' : '✗ ') + x[2] + '</b>' + draw(f) + '<p>' + x[4] + '</p></div>';
      }
      return card('🔎 Your Pick Next to the Right One', 'Here is what ' + an(a[2].toLowerCase()) + ' ' + fam.title + ' pattern really looks like, next to the answer.',
        '<div class="fmx-pair">' + pan(a, 'no', 'Your pick', 0) + pan(b, 'ok', 'The right answer', 1) + '</div><p class="fmx-tell"' + delay(2) + '>🔑 <b>Tell them apart:</b> ' + tell + '</p>',
        'Your pick next to the right answer');
    }
    return '';
  }

  /* ---------- 2. plug-in checks ---------- */
  function height(q, pick, right) {
    var m = q.match(/(\d+(?:\.\d+)?)\s*×\s*length\s*\+\s*(\d+(?:\.\d+)?)/), L = q.match(/(?:is|measures|of)\s*(\d+(?:\.\d+)?)\s*cm/);
    if (!m || !L) return '';
    var as = m[1], bs = m[2], ls = L[1], a = +as, b = +bs, len = +ls, cm = a * len + b, R = num(right), P = num(pick); if (R == null || P == null || P === R) return '';
    var ft = /ft|feet/i.test(plain(right)), want = ft ? r1(r1(cm) * 0.033) : r1(cm);
    if (Math.abs(want - R) > 0.051) return '';      // our own check: the formula must give the right answer
    var pft = /ft|feet/i.test(plain(pick)) || (!ft && P < 10), rows = [], note = '', i = 0;
    if (!ft && pft && Math.abs(P - r1(r1(cm) * 0.033)) < 0.051) note = 'Your ' + f1(P) + ' is the height in <b>feet</b>, but the question asks for centimeters. Stop before the × 0.033 step.';
    else if (!ft && Math.abs(P - r1(a * len)) < 0.051) note = 'You stopped after multiplying. The formula still needs <b>+ ' + b + '</b>.';
    else if (ft && Math.abs(P - r1(cm)) < 0.051) note = 'That is the height in <b>centimeters</b>. Multiply by 0.033 to change it to feet.';
    if (!ft && !pft) {
      rows.push(row('no', 'Your answer', f1(P) + ' cm', 'Work backward: (' + f1(P) + ' − ' + bs + ') ÷ ' + as + ' = <span class="v">' + f1((P - b) / a) + ' cm</span> of bone', '✗ The bone is ' + ls + ' cm', i++));
    } else if (ft && !note) {
      var pc = P / 0.033;
      rows.push(row('no', 'Your answer', f1(P) + ' ft', 'Work backward: ' + f1(P) + ' ÷ 0.033 = ' + f1(pc) + ' cm, then (' + f1(pc) + ' − ' + bs + ') ÷ ' + as + ' = <span class="v">' + f1((pc - b) / a) + ' cm</span> of bone', '✗ The bone is ' + ls + ' cm', i++));
    } else rows.push(row('no', 'Your answer', esc(plain(pick)), note ? (ft ? f1(P) + ' is the height before the × 0.033 step.' : f1(r1(cm)) + ' cm × 0.033 = ' + f1(P) + ' ft') : 'This does not come out of the formula.', '✗', i++));
    rows.push(row('ok', 'The right answer', esc(plain(right)), as + ' × <span class="v">' + ls + '</span> + ' + bs + ' = ' + f1(cm) + ' cm' + (ft ? ', then × 0.033 = ' + f1(R) + ' ft' : ''), '✓ Uses the ' + ls + ' cm bone', i++));
    return card('🔎 Check It: Put the Bone Back In', note || 'A height is right only if the formula gives it back from this bone.', rows.join(''), 'Check by plugging in');
  }
  function mi(q, pick, right) {
    var mm = q.match(/medulla is (\d+(?:\.\d+)?) microns/), hh = q.match(/(?:whole hair|hair) is (\d+(?:\.\d+)?) microns/);
    if (!mm || !hh) return '';
    var m = +mm[1], h = +hh[1], v = r2(m / h), R = num(right), P = num(pick); if (R == null || P == null || Math.abs(v - R) > 0.005) return '';
    var cls = function (t) { return /human/i.test(t) ? 'human' : /animal/i.test(t) ? 'animal' : ''; }, rc = cls(plain(right)), pc = cls(plain(pick));
    var rows = [], i = 0, note = '';
    if (Math.abs(P - r2(h / m)) < 0.006 && P !== v) note = 'You divided upside down (' + h + ' ÷ ' + m + '). The <b>medulla goes on top</b>, so the index is always less than 1.';
    else if (Math.abs(P - v) < 0.006) note = 'Your number is right; the slip is what it means. Her rule: <b>0.33 or less is human</b>, and <b>0.50 or more is animal</b>.' + (v > 0.33 && v < 0.5 ? ' ' + f2(v) + ' is in between, so the index alone can’t tell you.' : '');
    else if (Math.abs(P - m / 100) < 0.006 || Math.abs(P - h / 100) < 0.006) note = 'That is just one width with a decimal point. Divide the medulla by the whole hair.';
    function bar(frac, col) {      // a hair seen from the side: the medulla band drawn at its real share of the width
      var W = 300, H = 46, mw = Math.max(2, Math.min(1, frac) * (H - 8));
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Hair with a medulla ' + Math.round(frac * 100) + ' percent as wide as the hair" style="max-width:300px;background:none"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="18" fill="#c9a26b" stroke="#8a6a3c"/><rect x="10" y="' + (H / 2 - mw / 2) + '" width="' + (W - 20) + '" height="' + mw + '" rx="' + (mw / 2) + '" fill="' + col + '"/></svg>';
    }
    if (P > 0 && P <= 1) rows.push(row('no', 'Your answer', esc(plain(pick)), bar(P, '#ff7b8f') + '<br>A medulla ' + Math.round(P * 100) + '% as wide as the hair', '✗', i++));
    else rows.push(row('no', 'Your answer', esc(plain(pick)), 'A medulla cannot be wider than the whole hair, so the index must be less than 1.', '✗', i++));
    rows.push(row('ok', 'The right answer', esc(plain(right)), bar(v, '#3a2a1a') + '<br>medulla ÷ hair = ' + m + ' ÷ ' + h + ' = <span class="v">' + f2(v) + '</span>' + (v <= 0.33 ? ' (0.33 or less → human)' : v >= 0.5 ? ' (0.50 or more → animal)' : ' (between 0.33 and 0.50: can’t tell)'), '✓', i++));
    return card('🔎 Check It: How Wide Is the Medulla?', note || 'The medullary index is the medulla’s share of the hair’s width.', rows.join(''), 'Medullary index check');
  }
  function algorT(t) { return t <= 1 ? 98.6 : t <= 12 ? 98.6 - 1.4 * (t - 1) : Math.max(70, 83.2 - 0.7 * (t - 12)); }
  function algorH(T) { return T >= 98.6 ? 1 : T >= 83.2 ? 1 + (98.6 - T) / 1.4 : 12 + (83.2 - T) / 0.7; }
  function algor(q, pick, right) {
    var tm = q.match(/(\d+(?:\.\d+)?)\s*hours?\s*after death/); if (!tm || !/°F/.test(plain(right))) return '';
    var t = +tm[1], v = r1(algorT(t)), R = num(right), P = num(pick); if (R == null || P == null || Math.abs(v - R) > 0.051 || P === R) return '';
    var note = '';
    if (t <= 12 && Math.abs(P - r1(98.6 - 1.4 * t)) < 0.051) note = 'You started the drop in hour 1. Her rule: the body holds <b>98.6°F for the first hour</b>, so it drops for only ' + (t - 1) + ' hours.';
    else if (Math.abs(P - r1(98.6 - algorT(t))) < 0.051 || (t <= 12 && Math.abs(P - r1(1.4 * (t - 1))) < 0.051)) note = 'That is how much the temperature <b>dropped</b>, not the temperature. Subtract it from 98.6.';
    else if (t > 12 && Math.abs(P - r1(98.6 - 1.4 * (t - 1))) < 0.051) note = 'After 12 hours the body cools <b>more slowly</b>: 0.7°F per hour, not 1.4.';
    var rows = [], i = 0, onGraph = P >= 70 && P <= 98.6;
    rows.push(row('no', 'Your answer', f1(P) + '°F', onGraph ? 'On her graph, ' + f1(P) + '°F happens at about <span class="v">' + f1(algorH(P)) + ' hours</span>' : P < 30 ? 'Far too cold for a body: this number is a drop, not a temperature.' : 'A body never cools below the room’s temperature (70°F).', '✗ Not ' + t + ' hours', i++));
    rows.push(row('ok', 'The right answer', R + '°F', t <= 12 ? '98.6 − 1.4 × (' + t + ' − 1) = ' + f1(v) + '°F' : '83.2 − 0.7 × (' + t + ' − 12) = ' + f1(v) + '°F', '✓ At ' + t + ' hours', i++));
    var g = onGraph ? '<div class="fmx-fig"' + delay(i) + '>' + draw({ d: 'algor', at: t, temp: P, alt: 'Her cooling graph with a dot at ' + t + ' hours and a dashed line at your answer, ' + f1(P) + ' degrees.' }) + '<p class="fmx-cap">Gold dot: the right temperature at ' + t + ' hours. Gold dashed line: your answer, ' + f1(P) + '°F.</p></div>' : '';
    return card('🔎 Check It on Her Cooling Graph', note || 'Find ' + t + ' hours on the graph and read the temperature.', rows.join('') + g, 'Algor mortis check');
  }

  FS.mist = function (it, pick, right) {
    if (!it || !pick || !right || plain(pick) === plain(right)) return '';
    try {
      var q = plain(it.q);
      return pictures(it, pick, right) || height(q, pick, right) || mi(q, pick, right) || algor(q, pick, right) || '';
    } catch (e) { return ''; }
  };
})();
