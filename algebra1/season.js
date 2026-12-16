/* 🎭 Run the Season (Colleen 2026-12-15: student-interest math games; rules approved in dev/theatre-season-plan.html).
   Solo. The student is the managing director of a small high school theatre: $6,000 and four shows (play, musical, play, dance showcase).
   Each show = five decisions (ticket price, set, costumes, advertising, crew), each a different Algebra 1 skill. Right choices pay; mistakes cost.
   Chance: one surprise event per show (bounded) and an optional "big idea" bet where the student only ever risks their own money.
   Real show TITLES only (students pick from long lists); no scripts, songs, logos or posters. Everything is drawn in code.
   Loaded only when #/season opens (app.js). Plain ES5.
   window.A1SEASON.mount(el, ctx)   ctx = { save(spot), voice: bool }
   Node: module.exports = { KINDS, SLOTS, R, simulate, ... } for _tools/test-season.js */
(function () {
  var KEY = 'aslcool-algebra1-season-v1';
  var START = 6000;

  /* ---------- small helpers ---------- */
  function R(seed) {
    var s = (seed >>> 0) || 1;
    function f() { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    return { f: f, i: function (a, b) { return a + Math.floor(f() * (b - a + 1)); }, p: function (a) { return a[Math.floor(f() * a.length)]; },
      sh: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; } };
  }
  function n(v) { v = Math.round(v * 100) / 100; return v < 0 ? '−' + (-v) : String(v); }
  function $(v) { v = Math.round(v); var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 ? '−' : '') + '$' + s; }
  function sgn(v) { return (v >= 0 ? '+' : '−') + '$' + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function strip(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function sup(k) { var m = { 2: '²', 3: '³', 4: '⁴', 5: '⁵' }; return m[k] || '^' + k; }
  function r10(v) { return Math.round(v / 10) * 10; }
  /* first k candidates whose text differs from the answer and each other: cands = [[text, why], ...] */
  function pickW(ans, cands, k) {
    var seen = {}, out = []; seen[strip(ans)] = 1; k = k || 3;
    for (var i = 0; i < cands.length && out.length < k; i++) {
      var t = strip(cands[i][0]); if (seen[t] || /NaN|undefined|Infinity/.test(t)) continue; seen[t] = 1;
      out.push({ t: cands[i][0], why: cands[i][1], v: cands[i][2] });
    }
    return out.length === k ? out : null;
  }

  /* ---------- the four slots and their long title lists (real titles only; add more any time) ---------- */
  var SLOTS = [
    { id: 'fall', type: 'play', name: 'Fall play', icon: '🍂', titles: ['Our Town', 'The Crucible', 'Almost, Maine', 'Clue', 'Arsenic and Old Lace', 'The Miracle Worker', 'Twelfth Night', 'Romeo and Juliet', 'Macbeth', 'The Diary of Anne Frank', 'Antigone', 'Little Women', 'Noises Off', 'The Odd Couple', 'You Can’t Take It with You', 'Harvey', 'And Then There Were None', 'Peter and the Starcatcher', 'The 39 Steps', 'Radium Girls', 'Lend Me a Tenor', 'The Curious Savage', 'Blithe Spirit', 'Death of a Salesman', 'A Raisin in the Sun', 'Inherit the Wind', 'The Outsiders', 'To Kill a Mockingbird', 'Pride and Prejudice', 'Treasure Island', 'The Glass Menagerie', 'A Christmas Carol', 'Dial M for Murder', 'Steel Magnolias', 'Fences', 'The Laramie Project', 'The Bad Seed', 'The Real Inspector Hound', 'Sorry, Wrong Number', 'Frankenstein', 'The Foreigner', 'She Kills Monsters', 'Rosencrantz and Guildenstern Are Dead', 'The Lion in Winter', 'Charley’s Aunt', 'The Heiress'] },
    { id: 'musical', type: 'musical', name: 'Winter musical', icon: '❄️', titles: ['High School Musical JR.', 'Annie', 'Into the Woods', 'Matilda', 'Beauty and the Beast', 'The Lion King JR.', 'Mamma Mia!', 'Grease', 'Footloose', 'Seussical', 'Shrek The Musical', 'The Little Mermaid', 'Aladdin', 'Newsies', 'Hairspray', 'Once Upon a Mattress', 'Bye Bye Birdie', 'The Wizard of Oz', 'Mary Poppins', 'Mean Girls', 'Legally Blonde', 'Oliver!', 'The Music Man', 'Oklahoma!', 'Little Shop of Horrors', 'Cinderella', 'Willy Wonka', 'Guys and Dolls', 'Anything Goes', 'Bring It On', 'Charlie Brown (You’re a Good Man)', 'The Addams Family', 'Peter Pan', 'Disney’s Frozen', 'Urinetown', 'Godspell', 'Joseph and the Amazing Technicolor Dreamcoat', 'The Sound of Music', 'Fiddler on the Roof', 'Cats', 'Hello, Dolly!', 'Singin’ in the Rain', 'Pippin', 'Les Misérables', 'Tarzan', 'Elf The Musical', 'A Year with Frog and Toad', 'The Drowsy Chaperone', 'Thoroughly Modern Millie', 'Crazy for You', 'Kiss Me, Kate', 'South Pacific', 'Carousel', 'The Pajama Game', 'Honk!', 'Moana JR.', 'The SpongeBob Musical', 'Freaky Friday', 'Tuck Everlasting'] },
    { id: 'spring', type: 'play', name: 'Spring play', icon: '🌷', titles: ['A Midsummer Night’s Dream', 'The Importance of Being Earnest', 'Radium Girls', 'Alice in Wonderland', 'Peter Pan', 'Much Ado About Nothing', 'The Taming of the Shrew', 'As You Like It', 'The Tempest', 'Julius Caesar', 'Hamlet', 'Our Town', 'Almost, Maine', 'The Giver', 'Fahrenheit 451', 'Dracula', 'Sherlock Holmes', 'The Hound of the Baskervilles', 'The Wizard of Oz (play)', 'Charlotte’s Web', 'Cinderella (play)', 'The Princess Bride', 'Murder on the Orient Express', 'Rumors', 'The Mousetrap', 'Our Miss Brooks', 'Lord of the Flies', 'The Secret Garden', 'Anne of Green Gables', 'Wait Until Dark', 'Pygmalion', 'A Doll’s House', 'The Wind in the Willows', 'The Jungle Book', 'Robin Hood', 'A Wrinkle in Time', 'Holes', 'The Lion, the Witch and the Wardrobe', 'Around the World in 80 Days', 'The Phantom Tollbooth', 'Dr. Jekyll and Mr. Hyde', 'Sense and Sensibility', 'Cyrano de Bergerac', 'A Comedy of Errors', 'King Lear'] },
    { id: 'dance', type: 'dance', name: 'Dance showcase', icon: '💃', titles: ['Spring Dance Showcase', 'Rhythm in Motion', 'Move It Night', 'Dance Fusion', 'Step Up Showcase', 'In Motion', 'Open Floor', 'Footlights Dance Night', 'Move and Groove', 'Spotlight on Dance', 'Dance Through the Decades', 'Hip-Hop and More', 'Jump, Spin, Leap', 'Dance Mosaic', 'Showtime Dance Night', 'Pulse', 'The Big Dance Show', 'Moving Stories', 'Lights Up on Dance', 'One Night, Many Styles', 'Rise and Shine Dance Night', 'Rhythm and Roots', 'Dance Without Limits', 'Shine On Showcase', 'Front and Center', 'Tap, Turn, Take Flight', 'The Gathering: A Dance Showcase', 'Full Out', 'Beats and Brushstrokes', 'Center Stage Dance Night'] }
  ];
  var TYPE = { play: { k: 1, ad: 100, A0: [32, 48], t: 'play', rev: 2200 }, musical: { k: 2, ad: 200, A0: [64, 96], t: 'musical', rev: 4300 }, dance: { k: 0.7, ad: 70, A0: [32, 32], t: 'showcase', rev: 1550 } };

  /* ---------- drawing ---------- */
  function curtains() {
    return '<rect width="520" height="230" rx="10" fill="#241127"/><rect x="0" y="0" width="520" height="26" fill="#8a1f3d"/>' +
      '<path d="M0 26 Q50 60 40 230 H0Z" fill="#a62849"/><path d="M520 26 Q470 60 480 230 H520Z" fill="#a62849"/>' +
      '<path d="M40 26 Q90 60 80 230" fill="none" stroke="#6d1630" stroke-width="3"/><path d="M480 26 Q430 60 440 230" fill="none" stroke="#6d1630" stroke-width="3"/>' +
      '<polygon points="210,26 310,26 360,215 160,215" fill="rgba(255,236,170,.10)"/><rect x="40" y="205" width="440" height="25" fill="#3a2410"/>';
  }
  function card(lines, y0) {
    var h = 14 + lines.length * 22, y = y0 === undefined ? 62 : y0, w = 0;
    lines.forEach(function (l) { w = Math.max(w, strip(l).length); });
    w = Math.max(160, w * 8.4 + 28);
    var b = '<rect x="' + (260 - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#fffaf0" stroke="#3a2410" stroke-width="2"/>';
    lines.forEach(function (l, i) { b += '<text x="260" y="' + (y + 26 + i * 22) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#2a1620" font-family="system-ui,sans-serif">' + esc(l) + '</text>'; });
    return b;
  }
  function stage(title, lines, extra) {
    return '<svg class="ss-svg" viewBox="0 0 520 230" role="img" aria-label="' + esc(title + '. ' + lines.join('. ')) + '">' + curtains() + (extra || '') + card(lines) +
      '<text x="260" y="19" text-anchor="middle" font-size="14" font-weight="800" fill="#ffe9a8" font-family="system-ui,sans-serif">' + esc(title) + '</text></svg>';
  }
  /* a platform drawn to scale: W by L feet, labels given */
  function platform(title, W, L, labW, labL, note, lines) {
    var maxW = 300, maxH = 120, s = Math.min(maxW / L, maxH / W), pw = L * s, ph = W * s, x = 260 - pw / 2, y = 150 - ph / 2;
    var b = '<rect x="' + x + '" y="' + y + '" width="' + pw + '" height="' + ph + '" fill="#c98f4f" stroke="#3a2410" stroke-width="3"/>' +
      '<text x="260" y="' + (y - 8) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">' + esc(labL) + '</text>' +
      '<text x="' + (x - 8) + '" y="' + (y + ph / 2 + 5) + '" text-anchor="end" font-size="15" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">' + esc(labW) + '</text>';
    return '<svg class="ss-svg" viewBox="0 0 520 230" role="img" aria-label="' + esc(title + ': a platform ' + labW + ' by ' + labL + '. ' + (lines || []).join('. ')) + '">' + curtains().replace('<rect x="40" y="205"', '<rect x="40" y="215"') + b +
      '<text x="260" y="19" text-anchor="middle" font-size="14" font-weight="800" fill="#ffe9a8" font-family="system-ui,sans-serif">' + esc(title) + '</text>' +
      (note ? '<text x="260" y="226" text-anchor="middle" font-size="12" fill="#e8d6dd" font-family="system-ui,sans-serif">' + esc(note) + '</text>' : '') + '</svg>';
  }

  /* ---------- the question kinds. gen(r, T) → a task; T = type info. money: net = what a right answer does to cash; fine = extra cost of a mistake ---------- */
  function mk(step, q, ans, why, wrongs, sol, scene, net, fine, label, extra) {
    if (!wrongs) return null;
    var o = { step: step, q: q, ch: [{ t: ans, why: why, ok: true }].concat(wrongs), sol: sol, scene: scene, net: net, fine: fine, label: label };
    for (var k in extra || {}) o[k] = extra[k];
    return o;
  }
  var KINDS = {};
  function kind(id, step, gen) { KINDS[id] = { step: step, gen: gen }; }

  /* ---- 1. ticket price: where is the top of the parabola? ---- */
  kind('p1', 'price', function (r, T) {
    var s = T.t === 'musical' ? 15 : T.t === 'showcase' ? 8 : 10, b = r.p(T.t === 'musical' ? [16, 17] : T.t === 'showcase' ? [13, 14] : [14, 15]), g = r.p([2, 3, 4, 5]), p = b - g, nn = s * (p + 2 * g);
    function rev(c) { return c * (nn - s * (c - p)); }
    var cands = [[p, 'That is the old price. It sells ' + nn + ' tickets, but a small raise earns more: at $' + p + ' the money is ' + $(rev(p)) + ', less than ' + $(rev(b)) + '.'],
      [p + 2 * g, 'Too high. At $' + (p + 2 * g) + ' only ' + (nn - s * 2 * g) + ' people come, so the money is ' + $(rev(p + 2 * g)) + ', less than ' + $(rev(b)) + '.'],
      [b + 2, 'Close, but past the top. At $' + (b + 2) + ' the money is ' + $(rev(b + 2)) + ', less than ' + $(rev(b)) + '.'],
      [b - 2, 'Close, but not the top. At $' + (b - 2) + ' the money is ' + $(rev(b - 2)) + ', less than ' + $(rev(b)) + '.'],
      [b + 1, 'Close. At $' + (b + 1) + ' the money is ' + $(rev(b + 1)) + ', still less than ' + $(rev(b)) + '.'],
      [b - 1, 'Close. At $' + (b - 1) + ' the money is ' + $(rev(b - 1)) + ', still less than ' + $(rev(b)) + '.']];
    var w = pickW('$' + b, cands.map(function (c) { return ['$' + c[0], c[1], c[0]]; }), 3);
    return mk('price', 'Tickets cost $' + p + ' now, and ' + nn + ' people would come. Each $1 you raise the price loses ' + s + ' people. After x raises, the ticket money is R = (' + p + ' + x)(' + nn + ' − ' + s + 'x). Which ticket price earns the most?',
      '$' + b, 'Halfway between the two “zero” spots is the top of the parabola: x = ' + g + ' raises, so the price is $' + b + ' and the money is ' + $(rev(b)) + '.', w,
      ['R = 0 when p + x = 0 or ' + nn + ' − ' + s + 'x = 0.', 'So x = −' + p + ' or x = ' + nn / s + '.', 'The top is halfway: (−' + p + ' + ' + nn / s + ') ÷ 2 = ' + g + '.', 'Price: ' + p + ' + ' + g + ' = $' + b + '.'],
      function () { return stage('Ticket price', ['Now: $' + p + ' · ' + nn + ' people', 'Each $1 raise: −' + s + ' people']); },
      0, 0, 'Ticket sales', { rev: function (c) { return rev(c); }, best: b, ansV: b });
  });
  kind('p2', 'price', function (r, T) {
    var g = r.p([4, 5, 6]), a = Math.round(T.rev / (g * g) / 10) * 10, r1 = r.p([2, 3, 4]), r2 = r1 + 2 * g, b = r1 + g;
    function rev(c) { return a * (c - r1) * (r2 - c); }
    var cands = [[r2, 'At $' + r2 + ' the ticket money drops to $0: that is one of the “zero” prices.'], [r1, 'At $' + r1 + ' the ticket money is $0: that is one of the “zero” prices.'], [b + 2, 'Past the top. At $' + (b + 2) + ' the money is ' + $(rev(b + 2)) + ', less than ' + $(rev(b)) + '.'], [b - 2, 'Not the top. At $' + (b - 2) + ' the money is ' + $(rev(b - 2)) + ', less than ' + $(rev(b)) + '.'], [b + 1, 'Close. At $' + (b + 1) + ' the money is ' + $(rev(b + 1)) + ', less than ' + $(rev(b)) + '.'], [b - 1, 'Close. At $' + (b - 1) + ' the money is ' + $(rev(b - 1)) + ', less than ' + $(rev(b)) + '.']];
    var w = pickW('$' + b, cands.map(function (c) { return ['$' + c[0], c[1], c[0]]; }), 3);
    return mk('price', 'The ticket money is R = −' + a + '(x − ' + r1 + ')(x − ' + r2 + '), where x is the ticket price in dollars. Which price earns the most?',
      '$' + b, 'The top of the parabola is halfway between the zeros ' + r1 + ' and ' + r2 + ': (' + r1 + ' + ' + r2 + ') ÷ 2 = ' + b + '. The money there is ' + $(rev(b)) + '.', w,
      ['The zeros are x = ' + r1 + ' and x = ' + r2 + '.', 'Halfway: (' + r1 + ' + ' + r2 + ') ÷ 2 = ' + b + '.', 'The best price is $' + b + '.'],
      function () { return stage('Ticket price', ['R = −' + a + '(x − ' + r1 + ')(x − ' + r2 + ')', 'x = price in dollars']); },
      0, 0, 'Ticket sales', { rev: function (c) { return rev(c); }, best: b, ansV: b });
  });

  /* ---- 2. the set ---- */
  function matCost(T, r) { return r10((T.k * 300) + r.i(0, 6) * 10); }
  kind('s1', 'set', function (r, T) {
    var a = r.i(2, 6), b = r.i(2, 8); if (a === b) b += 1;
    var mat = matCost(T, r), ans = 'x² + ' + (a + b) + 'x + ' + a * b, x0 = 6;
    var w = pickW(ans, [['x² + ' + a * b, 'Do not skip the middle terms: ' + a + 'x + ' + b + 'x.'], ['x² + ' + (a * b) + 'x + ' + (a + b), 'The middle is the SUM ' + (a + b) + ' and the end is the PRODUCT ' + a * b + '.'], ['2x + ' + (a + b), 'That is the perimeter-style sum. Area multiplies: x · x makes x².'], ['x² + ' + (a + b) + 'x + ' + (a + b), 'The last term is ' + a + ' × ' + b + ' = ' + a * b + ', not ' + a + ' + ' + b + '.']], 3);
    return mk('set', 'The stage platform is (x + ' + a + ') feet by (x + ' + b + ') feet. Which expression gives its area, so the crew can buy paint?', ans, '(x + ' + a + ')(x + ' + b + ') = x² + ' + b + 'x + ' + a + 'x + ' + a * b + ' = ' + ans + '.', w,
      ['x · x = x².', 'x · ' + b + ' + ' + a + ' · x = ' + (a + b) + 'x.', a + ' · ' + b + ' = ' + a * b + '.', 'Add: ' + ans + '.'],
      function () { return platform('The platform', x0 + a, x0 + b, 'x + ' + a, 'x + ' + b, 'Drawn for x = ' + x0 + ' feet', ['Materials: ' + $(mat)]); }, -mat, r10(150 * T.k + 100), 'Set materials');
  });
  kind('s2', 'set', function (r, T) {
    var wd = r.i(5, 14), d = r.i(2, 6), P = 4 * wd + 2 * d, mat = matCost(T, r);
    var w = pickW(wd + ' feet', [[wd + d + ' feet', 'That is the length (width + ' + d + ').'], [rnd2(P / 4) + ' feet', 'Two sides are ' + d + ' feet longer, so ' + P + ' ÷ 4 is too big.'], [(P - 2 * d) + ' feet', 'That is 4 widths, not 1. Divide by 4.'], [rnd2((P - d) / 4) + ' feet', 'There are two long sides, so take away ' + d + ' twice.']], 3);
    return mk('set', 'Rope lights go all the way around a rectangular platform. It is ' + d + ' feet longer than it is wide, and the rope is ' + P + ' feet long. How wide is the platform?', wd + ' feet', '4w + ' + 2 * d + ' = ' + P + ', so 4w = ' + (P - 2 * d) + ' and w = ' + wd + '.', w,
      ['w + w + (w + ' + d + ') + (w + ' + d + ') = ' + P + '.', '4w + ' + 2 * d + ' = ' + P + '.', '4w = ' + (P - 2 * d) + '.', 'w = ' + wd + ' feet.'],
      function () { return platform('The platform', wd, wd + d, 'w', 'w + ' + d, 'Rope: ' + P + ' ft all the way around', ['Materials: ' + $(mat)]); }, -mat, r10(150 * T.k + 100), 'Set materials');
  });
  function rnd2(v) { return Math.round(v * 100) / 100; }
  kind('s3', 'set', function (r, T) {
    var wd = r.i(4, 10), d = r.i(2, 6), A = wd * (wd + d), mat = matCost(T, r);
    var w = pickW(wd + ' feet', [[wd + d + ' feet', 'That is the length. The width is ' + d + ' less.'], [(wd - 1) + ' feet', 'Check: ' + (wd - 1) + ' × ' + (wd - 1 + d) + ' = ' + (wd - 1) * (wd - 1 + d) + ', too small.'], [(wd + 1) + ' feet', 'Check: ' + (wd + 1) + ' × ' + (wd + 1 + d) + ' = ' + (wd + 1) * (wd + 1 + d) + ', too big.'], [Math.round(A / 2) + ' feet', 'Do not divide the area by 2. Solve w(w + ' + d + ') = ' + A + '.']], 3);
    return mk('set', 'A platform is ' + d + ' feet longer than it is wide, and its top covers ' + A + ' square feet. How wide is it?', wd + ' feet', 'w(w + ' + d + ') = ' + A + ' factors as (w + ' + (wd + d) + ')(w − ' + wd + ') = 0, so w = ' + wd + ' (a width cannot be negative).', w,
      ['w(w + ' + d + ') = ' + A + '.', 'w² + ' + d + 'w − ' + A + ' = 0.', '(w + ' + (wd + d) + ')(w − ' + wd + ') = 0.', 'w = ' + wd + ' feet.'],
      function () { return platform('The platform', wd, wd + d, 'w', 'w + ' + d, 'Area: ' + A + ' ft²', ['Materials: ' + $(mat)]); }, -mat, r10(150 * T.k + 100), 'Set materials');
  });

  /* ---- 3. costumes ---- */
  kind('c1', 'costume', function (r, T) {
    var c = r.p(T.t === 'musical' ? [30, 35, 40] : T.t === 'showcase' ? [20, 25] : [25, 30, 35]), x = Math.round(r.i(10, 14) * (T.k >= 2 ? 2 : 1)), m = r.p([50, 60, 80, 100]), B = c * x + m + r.i(0, c - 1);
    var w = pickW(String(x), [[x + 1, 'That costs ' + (c * (x + 1) + m) + ', which is more than ' + B + '.'], [Math.floor(B / c), 'Save the makeup money first: ' + B + ' − ' + m + ' = ' + (B - m) + ', then divide.'], [x - 1, 'There is enough for one more costume.'], [Math.round((B + m) / c), 'Subtract the makeup, do not add it.']], 3);
    return mk('costume', 'The costume budget is ' + $(B) + '. Makeup costs ' + $(m) + ', and each costume costs ' + $(c) + '. What is the greatest number of costumes you can buy?', String(x), c + 'x + ' + m + ' ≤ ' + B + ' gives x ≤ ' + rnd2((B - m) / c) + ', so you can buy ' + x + ' costumes.', w,
      [c + 'x + ' + m + ' ≤ ' + B + '.', c + 'x ≤ ' + (B - m) + '.', 'x ≤ ' + rnd2((B - m) / c) + '.', 'Whole costumes only: ' + x + '.'],
      function () { return stage('Costumes', ['Budget: ' + $(B), 'Makeup: ' + $(m) + ' · Each costume: ' + $(c)]); }, -(c * x + m), r10(120 * T.k + 80), 'Costumes and makeup');
  });
  kind('c2', 'costume', function (r, T) {
    var c = r.p([25, 30, 35]), m = r.p([50, 60, 80]), B = r.p(T.t === 'musical' ? [900, 1000, 1100] : T.t === 'showcase' ? [250, 300, 350] : [400, 450, 500]);
    var ans = c + 'x + ' + m + ' ≤ ' + B, x = Math.floor((B - m) / c);
    var w = pickW(ans, [[c + 'x + ' + m + ' ≥ ' + B, '“At most” means ≤. This says you must spend at least ' + $(B) + '.'], [m + 'x + ' + c + ' ≤ ' + B, 'The costumes cost ' + $(c) + ' each, so ' + c + ' goes with x.'], [(c + m) + 'x ≤ ' + B, 'Makeup is paid once. Only the costumes are multiplied by x.'], [c + 'x ≤ ' + B, 'Do not forget the makeup, ' + $(m) + ', that comes out of the budget too.']], 3);
    return mk('costume', 'You can spend at most ' + $(B) + '. Makeup costs ' + $(m) + ' and each of x costumes costs ' + $(c) + '. Which inequality fits?', ans, 'The costumes cost ' + c + 'x, makeup is ' + m + ', and the total can be at most ' + B + '.', w,
      ['Costumes: ' + c + ' × x = ' + c + 'x.', 'Add makeup: ' + c + 'x + ' + m + '.', '“At most ' + B + '” means ≤ ' + B + '.', c + 'x + ' + m + ' ≤ ' + B + '.'],
      function () { return stage('Costumes', ['At most ' + $(B), 'Makeup ' + $(m) + ' · Each ' + $(c)]); }, -(c * x + m), r10(120 * T.k + 80), 'Costumes and makeup');
  });

  /* ---- 4. advertising: exponential growth ---- */
  kind('a1', 'ads', function (r, T) {
    var A0 = r.p(T.A0), pc = r.p([20, 25, 50]), t = r.i(2, 3), A = Math.round(A0 * Math.pow(1 + pc / 100, t)), ad = r10(T.ad);
    var w = pickW(String(A), [[Math.round(A0 * (1 + pc / 100 * t)), 'That adds ' + pc + '% of the start each week. Growth multiplies by ' + (1 + pc / 100) + ' each week.'], [Math.round(A0 * Math.pow(1 + pc / 100, t - 1)), 'That is one week short.'], [Math.round(A0 * Math.pow(1 + pc / 100, t + 1)), 'That is one week too many.'], [Math.round(A0 * Math.pow(pc / 100, t)), 'Multiply by ' + (1 + pc / 100) + ', not ' + pc / 100 + ' (that is shrinking).']], 3);
    return mk('ads', 'Your posters bring in ' + A0 + ' people this week. Each week the crowd grows by ' + pc + '%. About how many people come in week ' + (t + 1) + ' (' + t + ' weeks of growth)?', String(A), A0 + '(' + (1 + pc / 100) + ')' + sup(t) + ' ≈ ' + A + '.', w,
      ['A = ' + A0 + '(' + (1 + pc / 100) + ')ᵗ.', 'After ' + t + ' weeks: ' + A0 + '(' + (1 + pc / 100) + ')' + sup(t) + '.', (1 + pc / 100) + sup(t) + ' ≈ ' + rnd2(Math.pow(1 + pc / 100, t)) + '.', '≈ ' + A + ' people.'],
      function () { return stage('Advertising', ['Now: ' + A0 + ' people', 'Grows ' + pc + '% every week']); }, -ad + 8 * (A - A0), 0, 'Ads and extra tickets', { adCost: ad, benefit: 8 * (A - A0) });
  });
  kind('a2', 'ads', function (r, T) {
    var A0 = r.p(T.A0), pc = r.p([20, 25, 50]), ad = r10(T.ad), b = 1 + pc / 100, ans = 'A = ' + A0 + '(' + b + ')ᵗ';
    var w = pickW(ans, [['A = ' + A0 + '(' + pc / 100 + ')ᵗ', pc / 100 + ' means the crowd keeps only ' + pc + '% each week. Growth keeps 100% and adds ' + pc + '%.'], ['A = ' + A0 + ' + ' + pc + 't', 'That adds ' + pc + ' people a week. The crowd grows by ' + pc + '% of itself.'], ['A = ' + A0 + '(' + rnd2(1 - pc / 100) + ')ᵗ', 'That is a ' + pc + '% drop each week.'], ['A = ' + pc + '(' + b + ')ᵗ', 'The starting crowd, ' + A0 + ', goes in front.']], 3);
    return mk('ads', 'Your crowd is ' + A0 + ' people now and grows ' + pc + '% every week. Which equation gives the crowd A after t weeks?', ans, 'Growth of ' + pc + '% means multiplying by 1 + ' + pc / 100 + ' = ' + b + ' each week.', w,
      [pc + '% = ' + pc / 100 + '.', '1 + ' + pc / 100 + ' = ' + b + '.', 'Start ' + A0 + ', times ' + b + ' each week: A = ' + A0 + '(' + b + ')ᵗ.'],
      function () { return stage('Advertising', ['Now: ' + A0 + ' people', 'Grows ' + pc + '% every week']); }, -ad + 8 * Math.round(A0 * (b * b - 1)), 0, 'Ads and extra tickets', { adCost: ad, benefit: 8 * Math.round(A0 * (b * b - 1)) });
  });

  /* ---- 5. crew: a system ---- */
  kind('k1', 'crew', function (r, T) {
    var kk = T.k >= 2 ? 2 : 1, x = T.k < 1 ? r.i(5, 12) : r.i(8, 18) * kk, y = T.k < 1 ? r.i(4, 10) : r.i(6, 14) * kk, s = r.p([12, 14, 15]), l = r.p([16, 18, 20]), H = x + y, P = s * x + l * y;
    var w = pickW(String(x), [[y, 'That is the lighting hours. The question asks for stagehands.'], [Math.round(P / (s + l) / 1), 'Do not just divide the pay by the two rates added together. Use both equations.'], [H - x + 1, 'Check: ' + (H - x + 1) + ' stagehand hours would not give $' + P + ' with ' + (x - 1) + ' lighting hours.'], [x + 2, 'Check: ' + s + '(' + (x + 2) + ') + ' + l + '(' + (H - x - 2) + ') = ' + (s * (x + 2) + l * (H - x - 2)) + ', not ' + P + '.']], 3);
    return mk('crew', 'Stagehands earn ' + $(s) + ' an hour and lighting techs earn ' + $(l) + ' an hour. Together they work ' + H + ' hours and are paid ' + $(P) + '. How many hours did the stagehands work?', String(x), 'x + y = ' + H + ' and ' + s + 'x + ' + l + 'y = ' + P + ' give x = ' + x + ' (and y = ' + y + ').', w,
      ['Let x = stagehand hours, y = lighting hours.', 'x + y = ' + H + ' and ' + s + 'x + ' + l + 'y = ' + P + '.', 'y = ' + H + ' − x, so ' + s + 'x + ' + l + '(' + H + ' − x) = ' + P + '.', (s - l) + 'x + ' + l * H + ' = ' + P + ', so x = ' + x + '.'],
      function () { return stage('Crew schedule', ['Stagehands ' + $(s) + '/hr · Lighting ' + $(l) + '/hr', 'Total ' + H + ' hours · Pay ' + $(P)]); }, -P, r10(150 * T.k + 100), 'Crew pay');
  });
  kind('k2', 'crew', function (r, T) {
    var kk = T.k >= 2 ? 2 : 1, x = T.k < 1 ? r.i(5, 12) : r.i(8, 18) * kk, y = T.k < 1 ? r.i(4, 10) : r.i(6, 14) * kk, s = r.p([12, 14, 15]), l = r.p([16, 18, 20]), H = x + y, P = s * x + l * y;
    var ans = y;
    var w = pickW(String(ans), [[x, 'That is the stagehand hours. The question asks for lighting techs.'], [ans + 2, 'Check: ' + s + '(' + (H - ans - 2) + ') + ' + l + '(' + (ans + 2) + ') = ' + (s * (H - ans - 2) + l * (ans + 2)) + ', not ' + P + '.'], [ans - 2, 'Check: ' + s + '(' + (H - ans + 2) + ') + ' + l + '(' + (ans - 2) + ') = ' + (s * (H - ans + 2) + l * (ans - 2)) + ', not ' + P + '.'], [H, 'That is the hours for both crews together.']], 3);
    return mk('crew', 'Stagehands earn ' + $(s) + ' an hour and lighting techs earn ' + $(l) + ' an hour. Together they work ' + H + ' hours and are paid ' + $(P) + '. How many hours did the lighting techs work?', String(ans), 'The lighting techs worked y = ' + y + ' hours (and the stagehands x = ' + x + ').', w,
      ['x + y = ' + H + ' and ' + s + 'x + ' + l + 'y = ' + P + '.', 'x = ' + H + ' − y, so ' + s + '(' + H + ' − y) + ' + l + 'y = ' + P + '.', (l - s) + 'y + ' + s * H + ' = ' + P + '.', 'y = ' + y + ' hours.'],
      function () { return stage('Crew schedule', ['Stagehands ' + $(s) + '/hr · Lighting ' + $(l) + '/hr', 'Total ' + H + ' hours · Pay ' + $(P)]); }, -P, r10(150 * T.k + 100), 'Crew pay');
  });

  var STEPS = [
    { id: 'price', name: 'Ticket price', icon: '🎟️', skill: 'Quadratics: the top of the parabola', kinds: ['p1', 'p2'] },
    { id: 'set', name: 'Set and stage', icon: '🔨', skill: 'Multiplying, perimeter, and area equations', kinds: ['s1', 's2', 's3'] },
    { id: 'costume', name: 'Costumes', icon: '👗', skill: 'Inequalities', kinds: ['c1', 'c2'] },
    { id: 'ads', name: 'Advertising', icon: '📣', skill: 'Exponential growth', kinds: ['a1', 'a2'] },
    { id: 'crew', name: 'Crew schedule', icon: '🔦', skill: 'Systems of equations', kinds: ['k1', 'k2'] }
  ];

  /* ---------- the money rules (checked in _tools/test-season.js) ---------- */
  function typeInfo(slotIdx) { return TYPE[SLOTS[slotIdx].type]; }
  function makeTask(kid, seed, slotIdx) { var r = R(seed), t = null, tries = 0, T = typeInfo(slotIdx); while (!t && tries++ < 400) t = KINDS[kid].gen(r, T); return t; }
  /* the money items for one answered decision: pick = chosen choice object */
  function items(t, pick) {
    if (t.rev) return [{ l: t.label, a: t.rev(pick.v) }];
    var ok = !!pick.ok, out;
    if (t.step === 'ads') { out = [{ l: 'Advertising', a: -t.adCost }]; if (ok) out.push({ l: 'Extra tickets from the posters', a: t.benefit }); else out.push({ l: 'Posters missed the target (no extra tickets)', a: 0 }); return out; }
    out = [{ l: t.label, a: t.net }];
    if (!ok) out.push({ l: 'Mistake: the plan has to be redone', a: -t.fine });
    return out;
  }
  var EVENTS = [
    { id: 'sick', icon: '🤒', t: 'A lead actor is sick', d: -200, msg: 'The understudy steps in, and you pay a rush rehearsal fee.' },
    { id: 'rain', icon: '🌧️', t: 'Rain on opening night', d: -150, msg: 'Fewer people come out in the rain.' },
    { id: 'light', icon: '💡', t: 'A stage light breaks', d: -100, msg: 'You rent a replacement for the night.' },
    { id: 'flicker', icon: '⚡', t: 'The power flickers', d: -120, msg: 'The show restarts, and a few tickets are refunded.' },
    { id: 'review', icon: '⭐', t: 'A great review in the school paper', d: 250, msg: 'More people walk up and buy tickets at the door.' },
    { id: 'donor', icon: '🎁', t: 'A local business donates', d: 300, msg: 'They love the show and give your theatre a gift.' },
    { id: 'bus', icon: '🚌', t: 'A school bus brings a class', d: 180, msg: 'A whole class comes to the matinee.' },
    { id: 'clip', icon: '📱', t: 'A rehearsal clip goes around', d: 220, msg: 'Friends of the cast buy last-minute tickets.' }
  ];
  var FEES = { play: 400, musical: 800, dance: 200 };
  /* Standing Ovation: back at or above the starting money AND mistakes cost $600 or less. Full House: at or above the starting money. Otherwise Understudy Season. */
  var RATE_FULL = START, RATE_LOST = 600;
  function rating(cash, lost) { return cash >= RATE_FULL ? (lost <= RATE_LOST ? 3 : 2) : 1; }
  /* what a mistake cost on one decision = money the right answer would have made minus the money this answer made */
  function lostOf(t, pick) {
    var best = items(t, t.rev ? { v: t.best, ok: true } : t.ch[0]), got = items(t, pick), b = 0, g = 0;
    best.forEach(function (x) { b += x.a; }); got.forEach(function (x) { g += x.a; }); return Math.max(0, b - g);
  }
  var RATE = { 3: ['Standing Ovation', '🌟', 'Your theatre ended the season stronger than it began. The school board wants a bigger season next year.'], 2: ['Full House', '🎭', 'You kept the lights on and the seats full. Next year you can plan with confidence.'], 1: ['Understudy Season', '🧣', 'The money ran short this time. Look at the money lines you lost and try the season again.'] };

  /* a whole season played by a policy (for the checker): pickOk(step, kid) → true plays the right answer */
  function simulate(seed, pickOk, bets) {
    var r = R(seed), cash = START, log = [], lost = 0;
    for (var s = 0; s < 4; s++) {
      var T = typeInfo(s), tot = -FEES[SLOTS[s].type];
      STEPS.forEach(function (S) {
        var kid = r.p(S.kinds), t = makeTask(kid, r.i(1, 1e9), s), ok = pickOk(S.id), pick = ok ? t.ch[0] : t.ch[1 + (r.i(0, 2))];
        if (t.rev) pick = ok ? { v: t.best, ok: true } : { v: pick.v, ok: false };
        items(t, pick).forEach(function (it) { tot += it.a; }); lost += lostOf(t, pick);
      });
      var ev = EVENTS[r.i(0, EVENTS.length - 1)]; tot += ev.d;
      cash += tot; if (cash < 0) cash = 0; log.push(tot);
    }
    return { cash: cash, log: log, lost: lost };
  }

  /* ---------- UI ---------- */
  var CSS = '.ss-wrap{max-width:1100px}.ss-top{display:flex;gap:16px;align-items:center;flex-wrap:wrap}' +
    '.ss-cash{font-size:34px;font-weight:900;color:#f5c537;letter-spacing:.5px}.ss-dots{display:flex;gap:8px;margin:6px 0}.ss-dots span{width:14px;height:14px;border-radius:50%;background:var(--k-idle-bg);border:2px solid var(--k-line)}.ss-dots .on{background:#f5c537;border-color:#8a6500}.ss-dots .cur{outline:3px solid var(--k-accent);outline-offset:2px}' +
    '.ss-play{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}@media(max-width:860px){.ss-play{grid-template-columns:1fr}}' +
    '.ss-svg{width:100%;height:auto;max-height:340px;display:block;border-radius:10px}' +
    '.ss-shows{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.ss-show{background:var(--k-surface);border:1px solid var(--k-line);border-radius:12px;padding:14px 16px}.ss-show.now{border-color:var(--k-accent);box-shadow:0 0 0 2px var(--k-accent-soft)}' +
    '.ss-show b{font-size:18px;display:block}.ss-show small{color:var(--k-mute)}' +
    '.ss-pick label{display:block;font-weight:800;margin:10px 0 4px}.ss-pick select{font:inherit;min-height:44px;padding:6px 8px;border-radius:8px;background:var(--k-surface2);color:var(--k-ink);border:2px solid var(--k-line);width:100%;max-width:420px}' +
    '.ss-tab{border-collapse:collapse;width:100%;margin:8px 0}.ss-tab td{padding:6px 8px;border-bottom:1px solid var(--k-line)}.ss-tab td:last-child{text-align:right;font-weight:800;white-space:nowrap}.ss-tab .pos{color:var(--k-good)}.ss-tab .neg{color:var(--k-bad)}.ss-tab tr.tot td{border-top:3px solid var(--k-line);font-size:19px}' +
    '.ss-ev{display:flex;gap:12px;align-items:flex-start;background:var(--k-surface2);border:1px solid var(--k-line);border-radius:12px;padding:12px 14px;margin:10px 0}.ss-ev .ei{font-size:30px}.ss-ev.good{border-left:6px solid var(--k-good)}.ss-ev.bad{border-left:6px solid var(--k-bad)}' +
    '.ss-sol{margin:8px 0 0;padding-left:22px}.ss-sol li{margin:2px 0}.ss-bet{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.ss-big{font-size:44px}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function store(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function say(t) { try { var s = window.speechSynthesis; s.cancel(); s.speak(new SpeechSynthesisUtterance(strip(t).replace(/−/g, 'minus '))); } catch (e) {} }
  function dots(c) { var h = '<div class="ss-dots" role="img" aria-label="Show ' + Math.min(4, c.show + 1) + ' of 4">'; for (var i = 0; i < 4; i++) h += '<span class="' + (i < c.show ? 'on' : i === c.show ? 'cur' : '') + '"></span>'; return h + '</div>'; }

  function mount(el, ctx) {
    ctx = ctx || {};
    if (!document.getElementById('ss-css')) { var st0 = document.createElement('style'); st0.id = 'ss-css'; st0.textContent = CSS; document.head.appendChild(st0); }
    var st = load(); st.history = st.history || [];
    function saveSpot(where) { if (ctx.save) ctx.save({ href: '#/season', label: 'Run the Season', where: where, u: 1 }); }
    function bar(label) { return '<div class="k-bar"><a class="k-btn k-tertiary" href="#/">← All Units</a><span class="k-name"><b>Run the Season</b>' + (label ? ' · ' + label : '') + '</span></div>'; }
    function cashHTML() { return '<span class="ss-cash" role="status" aria-label="Cash: ' + $(st.cur.cash) + '">' + $(st.cur.cash) + '</span>'; }

    /* start screen: choose the four titles */
    function home() {
      var c = st.cur;
      saveSpot(c ? 'Show ' + Math.min(4, c.show + 1) + ' of 4 · ' + $(c.cash) : 'Start a season');
      var last = st.history[st.history.length - 1];
      if (c) {
        var h = '<div class="ss-wrap">' + bar('Season in progress') + '<h2>🎭 Run the Season</h2><div class="card"><div class="ss-top"><div><div class="label">Cash</div>' + cashHTML() + '</div><div><div class="label">Show</div>' + dots(c) + '</div></div></div>' +
          '<div class="label sec">Your four shows</div><div class="ss-shows">' + SLOTS.map(function (S, i) {
            var done = i < c.show, now = i === c.show;
            return '<div class="ss-show' + (now ? ' now' : '') + '"><span style="font-size:26px">' + S.icon + '</span><b>' + esc(S.titles[c.titles[i]]) + '</b><small>' + S.name + (done ? ' · done ' + sgn(c.totals[i]) : now ? ' · next up' : '') + '</small></div>';
          }).join('') + '</div>' +
          '<div class="k-next" style="margin-top:20px"><p class="k-why">' + (c.show >= 4 ? 'The season is over. See how it went.' : 'Up next: ' + esc(SLOTS[c.show].titles[c.titles[c.show]]) + '. Five decisions, then opening night.') + '</p><div class="row">' +
          '<a class="k-btn k-primary" href="#/season/play">' + (c.step || c.bet !== undefined ? 'Resume the Show' : c.show >= 4 ? 'See My Season' : 'Start Show ' + (c.show + 1)) + '</a>' +
          '<button class="k-btn k-tertiary" id="ssNew">Start a New Season</button></div></div><p class="mute" style="font-size:14px">Your season is saved in this browser only. All the money is made up, and every picture is drawn just for this site.</p></div>';
        el.innerHTML = h;
        el.querySelector('#ssNew').onclick = function () { if (confirm('Start a new season? This one will be lost.')) { st.cur = null; store(st); home(); } };
        return;
      }
      var r = R(Date.now() & 0x7fffffff);
      el.innerHTML = '<div class="ss-wrap">' + bar('') + '<h2>🎭 Run the Season</h2>' +
        '<div class="card"><p>You are the new <b>managing director</b> of a small high school theatre. You have <b>$6,000</b> and one season of four shows. For every show you make five decisions: ticket price, the set, costumes, advertising, and the crew. Good math keeps the theatre in the black. A mistake costs money. Surprises happen, too.</p>' +
        (last ? '<p class="mute">Last season: ' + RATE[last.rating][1] + ' ' + RATE[last.rating][0] + ' · finished with ' + $(last.cash) + '</p>' : '') + '</div>' +
        '<div class="card ss-pick"><div class="label">Pick your four shows</div>' + SLOTS.map(function (S, i) {
          return '<label for="ssT' + i + '">' + S.icon + ' ' + S.name + '</label><select id="ssT' + i + '">' + S.titles.map(function (t, k) { return '<option value="' + k + '"' + (k === r.i(0, S.titles.length - 1) && false ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>';
        }).join('') + '<p class="mute" style="margin-top:12px;font-size:14px">Only the titles are used. The game does not use any scripts, songs, logos, or posters. The dance showcase titles are made up.</p></div>' +
        '<div class="k-next"><p class="k-why">Ready to open the season?</p><div class="row"><button class="k-btn k-primary" id="ssGo">Open the Season</button><button class="k-btn k-secondary" id="ssRand">Surprise Me</button></div></div></div>';
      SLOTS.forEach(function (S, i) { el.querySelector('#ssT' + i).value = r.i(0, S.titles.length - 1); });
      el.querySelector('#ssRand').onclick = function () { SLOTS.forEach(function (S, i) { el.querySelector('#ssT' + i).value = Math.floor(Math.random() * S.titles.length); }); };
      el.querySelector('#ssGo').onclick = function () {
        st.cur = { titles: SLOTS.map(function (S, i) { return +el.querySelector('#ssT' + i).value; }), show: 0, cash: START, lost: 0, totals: [], step: 0, bet: undefined, items: [], seed: (Date.now() & 0x7fffffff), ev: null };
        store(st); location.hash = '#/season/play'; if (location.hash === '#/season/play') play();
      };
    }

    function curSlot() { return SLOTS[st.cur.show]; }
    function title() { return curSlot().titles[st.cur.titles[st.cur.show]]; }
    function stepSeed(i) { return st.cur.seed + st.cur.show * 1009 + i * 7919; }
    function stepKind(i) { var r = R(stepSeed(i) + 5); return r.p(STEPS[i].kinds); }

    function play() {
      var c = st.cur; if (!c) return home();
      if (c.show >= 4) return finale();
      if (c.bet === undefined) return betScreen();
      if (c.step >= 5) return bonus();
      showTask(c.step, null);
    }
    function head(sub) {
      var c = st.cur;
      return bar('Show ' + (c.show + 1) + ' of 4') + '<div class="ss-top" style="margin:4px 0 8px"><div><div class="label">Cash</div>' + cashHTML() + '</div><div><div class="label">' + curSlot().icon + ' ' + esc(title()) + '</div>' + dots(c) + '</div></div>' + (sub || '');
    }
    function betScreen() {
      var c = st.cur; saveSpot('Show ' + (c.show + 1) + ' of 4 · ' + title());
      el.innerHTML = '<div class="ss-wrap">' + head() + '<h2>' + curSlot().icon + ' ' + esc(title()) + '</h2>' +
        '<div class="card"><p>Before you plan this ' + typeInfo(c.show).t + ', do you want to put money into a <b>big idea</b>? (A flying harness, an extra performance, a fancy projection.) After opening night you answer one bonus question. <b>Right:</b> you win your money back <b>double</b>. <b>Wrong:</b> you lose only the money you put in.</p>' +
        '<div class="ss-bet"><button class="k-btn k-primary" data-b="0">No Big Idea</button><button class="k-btn k-secondary" data-b="200">Put in $200</button><button class="k-btn k-secondary" data-b="400">Put in $400</button></div>' +
        '<p class="mute" style="font-size:14px">This is only ever your own money. Skipping it is a fine choice.</p></div></div>';
      [].forEach.call(el.querySelectorAll('[data-b]'), function (b) { b.onclick = function () { c.bet = +b.dataset.b; if (c.bet > c.cash - 1500) c.bet = 0; c.step = 0; c.items = []; store(st); play(); }; });
    }
    function showTask(i, prac) {
      var c = st.cur, S = STEPS[i], kid = prac ? prac[0] : stepKind(i), seed = prac ? prac[1] : stepSeed(i), t = makeTask(kid, seed, c.show);
      var order = R(seed + 77).sh([0, 1, 2, 3]);
      saveSpot(S.name + ' · show ' + (c.show + 1) + ' of 4');
      el.innerHTML = '<div class="ss-wrap">' + head() + '<h2>' + S.icon + ' ' + S.name + '</h2><div class="k-track"><i style="width:' + (c.step / 5 * 100) + '%"></i></div><p class="mute" style="margin:4px 0">Decision ' + (c.step + 1) + ' of 5 · ' + S.skill + '</p>' +
        '<div class="ss-play"><div class="card" id="ssScene">' + t.scene() + '</div><div class="card">' + (prac ? '<span class="k-status" style="margin-bottom:8px;display:inline-block">Practice: this one does not change your money</span>' : '') +
        '<p class="k-q">' + t.q + '</p><button class="k-spk" id="ssSay" type="button">🔊 <span>Read Aloud</span></button><div id="ssOpts" style="margin-top:10px">' +
        order.map(function (k, j) { return '<button class="k-opt" data-k="' + k + '"><span class="k-l">' + 'ABCD'[j] + '</span><span>' + t.ch[k].t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div><div id="ssFb" aria-live="polite"></div></div></div></div>';
      el.querySelector('#ssSay').onclick = function () { say(t.q); };
      [].forEach.call(el.querySelectorAll('.k-opt'), function (b) {
        b.onclick = function () {
          var pick = t.ch[+b.dataset.k], ok = !!pick.ok, its = items(t, t.rev ? { v: pick.v === undefined ? t.best : pick.v, ok: ok } : pick), tot = 0;
          if (el.querySelector('#ssOpts').dataset.done) return; el.querySelector('#ssOpts').dataset.done = 1;
          its.forEach(function (x) { tot += x.a; });
          [].forEach.call(el.querySelectorAll('.k-opt'), function (bb) { bb.disabled = true; var ch = t.ch[+bb.dataset.k]; if (ch.ok) { bb.classList.add('k-right'); bb.querySelector('.k-mark').textContent = '✓ Correct'; } else if (bb === b) { bb.classList.add('k-wrong'); bb.querySelector('.k-mark').textContent = '✗ Not this one'; } });
          if (!prac) { c.items = c.items.concat(its.map(function (x) { return { l: x.l, a: x.a }; })); c.step++; c.ok = (c.ok || 0) + (ok ? 1 : 0); c.lost = (c.lost || 0) + lostOf(t, t.rev ? { v: pick.v === undefined ? t.best : pick.v, ok: ok } : pick); store(st); }
          var money = prac ? '' : '<p class="k-line"><b>Money:</b> ' + its.map(function (x) { return esc(x.l) + ' ' + sgn(x.a); }).join(' · ') + '</p>';
          var right = t.ch[0], last = prac ? false : c.step >= 5;
          el.querySelector('#ssFb').innerHTML = '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (ok ? '✓ Correct!' : '✗ Not quite.') + '</p>' + (ok ? '' : '<p class="k-line"><b>' + pick.t + ':</b> ' + pick.why + '</p>') +
            '<p class="k-line"><b>The answer is ' + right.t + '.</b> ' + right.why + '</p>' + money + '<details' + (ok ? '' : ' open') + '><summary style="cursor:pointer;font-weight:700;margin-top:6px">Step by step</summary><ol class="ss-sol">' + t.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details>' +
            '<div class="k-actions">' + (!ok ? '<button class="k-btn k-primary" id="ssLike">Try One Like It</button>' : '') + '<button class="k-btn ' + (ok ? 'k-primary' : 'k-secondary') + '" id="ssNext">' + (prac ? 'Back to the Show' : last ? 'On to Opening Night' : 'Next Decision') + '</button></div></div>';
          if (ctx.voice) say((ok ? 'Correct. ' : 'Not quite. ') + right.why);
          var lk = el.querySelector('#ssLike'); if (lk) lk.onclick = function () { showTask(i, [kid, Math.floor(Math.random() * 1e9)]); };
          el.querySelector('#ssNext').onclick = function () { if (prac) return showTask(c.step >= 5 ? 4 : c.step, null); play(); };
        };
      });
    }
    var BONUS = ['p1', 'p2', 's1', 's2', 's3', 'c1', 'c2', 'a1', 'a2', 'k1', 'k2'];
    function bonus() {
      var c = st.cur;
      if (!c.bet) return openingNight(0);
      var kid = BONUS[R(stepSeed(9)).i(0, BONUS.length - 1)], t = makeTask(kid, stepSeed(9) + 31, c.show), order = R(stepSeed(9)).sh([0, 1, 2, 3]);
      saveSpot('Big idea bonus question · show ' + (c.show + 1));
      el.innerHTML = '<div class="ss-wrap">' + head() + '<h2>🎆 Big Idea Bonus Question</h2><p class="mute">You put in ' + $(c.bet) + '. Right: +' + $(c.bet * 2) + ' back. Wrong: you lose the ' + $(c.bet) + '.</p>' +
        '<div class="ss-play"><div class="card">' + t.scene() + '</div><div class="card"><p class="k-q">' + t.q + '</p><div id="ssOpts" style="margin-top:10px">' +
        order.map(function (k, j) { return '<button class="k-opt" data-k="' + k + '"><span class="k-l">' + 'ABCD'[j] + '</span><span>' + t.ch[k].t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div><div id="ssFb" aria-live="polite"></div></div></div></div>';
      [].forEach.call(el.querySelectorAll('.k-opt'), function (b) {
        b.onclick = function () {
          var pick = t.ch[+b.dataset.k], ok = !!pick.ok; if (el.querySelector('#ssOpts').dataset.done) return; el.querySelector('#ssOpts').dataset.done = 1;
          [].forEach.call(el.querySelectorAll('.k-opt'), function (bb) { bb.disabled = true; var ch = t.ch[+bb.dataset.k]; if (ch.ok) { bb.classList.add('k-right'); bb.querySelector('.k-mark').textContent = '✓ Correct'; } else if (bb === b) { bb.classList.add('k-wrong'); bb.querySelector('.k-mark').textContent = '✗ Not this one'; } });
          var gain = ok ? c.bet : -c.bet;
          el.querySelector('#ssFb').innerHTML = '<div class="k-fb ' + (ok ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (ok ? '✓ The big idea paid off! ' + sgn(gain) : '✗ The big idea fizzled. ' + sgn(gain)) + '</p>' + (ok ? '' : '<p class="k-line"><b>' + pick.t + ':</b> ' + pick.why + '</p>') + '<p class="k-line"><b>The answer is ' + t.ch[0].t + '.</b> ' + t.ch[0].why + '</p><details><summary style="cursor:pointer;font-weight:700">Step by step</summary><ol class="ss-sol">' + t.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details><div class="k-actions"><button class="k-btn k-primary" id="ssNext">On to Opening Night</button></div></div>';
          el.querySelector('#ssNext').onclick = function () { openingNight(gain); };
        };
      });
    }
    function openingNight(betGain) {
      var c = st.cur, r = R(stepSeed(11)), ev = EVENTS[r.i(0, EVENTS.length - 1)], fee = FEES[curSlot().type], its = c.items.slice();
      its.push({ l: 'Venue and licensing', a: -fee });
      if (c.bet) its.push({ l: 'Big idea', a: betGain });
      its.push({ l: ev.t, a: ev.d });
      var tot = 0; its.forEach(function (x) { tot += x.a; });
      var before = c.cash;
      if (before + tot < 0) { its.push({ l: 'The school board covers the shortfall', a: -(before + tot) }); tot = -before; }
      c.cash += tot; c.totals[c.show] = tot; c.show++; c.step = 0; c.bet = undefined; c.items = []; c.ok = 0; store(st);
      saveSpot('Show ' + c.show + ' done · ' + $(c.cash));
      el.innerHTML = '<div class="ss-wrap">' + bar('Opening night') + '<h2>🎉 Opening Night: ' + esc(SLOTS[c.show - 1].titles[c.titles[c.show - 1]]) + '</h2>' +
        '<div class="ss-ev ' + (ev.d > 0 ? 'good' : 'bad') + '"><span class="ei">' + ev.icon + '</span><div><b>' + ev.t + '</b><br>' + ev.msg + ' <b>' + sgn(ev.d) + '</b></div></div>' +
        '<div class="card"><table class="ss-tab"><tbody>' + its.map(function (x) { return '<tr><td>' + esc(x.l) + '</td><td class="' + (x.a >= 0 ? 'pos' : 'neg') + '">' + sgn(x.a) + '</td></tr>'; }).join('') +
        '<tr class="tot"><td>This show</td><td class="' + (tot >= 0 ? 'pos' : 'neg') + '">' + sgn(tot) + '</td></tr></tbody></table><p>Cash: ' + $(before) + ' → <b>' + $(c.cash) + '</b></p></div>' +
        '<div class="k-next"><p class="k-why">' + (c.show >= 4 ? 'That was the last show. Time to see how the season went.' : 'Next up: ' + esc(SLOTS[c.show].titles[c.titles[c.show]]) + '.') + '</p><div class="row"><button class="k-btn k-primary" id="ssOn">' + (c.show >= 4 ? 'See My Season' : 'Start Show ' + (c.show + 1)) + '</button><a class="k-btn k-secondary" href="#/season">Season Overview</a></div></div></div>';
      el.querySelector('#ssOn').onclick = function () { location.hash = '#/season/play'; play(); window.scrollTo(0, 0); };
    }
    function finale() {
      var c = st.cur, k = rating(c.cash, c.lost || 0), best = 0; st.history.forEach(function (h) { best = Math.max(best, h.cash); });
      if (!c.done) { c.done = 1; st.history.push({ cash: c.cash, rating: k }); st.history = st.history.slice(-10); store(st); }
      saveSpot(RATE[k][0] + ' · ' + $(c.cash));
      el.innerHTML = '<div class="ss-wrap">' + bar('The season is over') + '<h2>' + RATE[k][1] + ' ' + RATE[k][0] + '</h2><div class="card k-results"><p class="k-score">Season cash: <b>' + $(c.cash) + '</b></p><p class="k-sub">You started with ' + $(START) + '. ' + RATE[k][2] + '</p>' +
        '<table class="ss-tab"><tbody>' + SLOTS.map(function (S, i) { return '<tr><td>' + S.icon + ' ' + esc(S.titles[c.titles[i]]) + '</td><td class="' + (c.totals[i] >= 0 ? 'pos' : 'neg') + '">' + sgn(c.totals[i]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="mute">Money lost to mistakes this season: <b>' + $(Math.round(c.lost || 0)) + '</b>.<br>Standing Ovation: finish with ' + $(RATE_FULL) + ' or more and lose ' + $(RATE_LOST) + ' or less to mistakes. Full House: finish with ' + $(RATE_FULL) + ' or more.' + (best > c.cash ? ' Your best season: ' + $(best) + '.' : '') + '</p></div>' +
        '<div class="k-next"><p class="k-why">Recommended next: ' + (k === 3 ? 'try a different set of shows.' : 'run it again, and pay attention to the decisions that cost you money.') + '</p><div class="row"><button class="k-btn k-primary" id="ssAgain">Run Another Season</button><a class="k-btn k-secondary" href="#/">All Units</a></div></div></div>';
      el.querySelector('#ssAgain').onclick = function () { st.cur = null; store(st); location.hash = '#/season'; home(); };
    }
    var p = (location.hash.split('/')[2] || '');
    if (p === 'play') return play();
    home();
  }

  var api = { mount: mount, KINDS: KINDS, STEPS: STEPS, SLOTS: SLOTS, TYPE: TYPE, EVENTS: EVENTS, FEES: FEES, START: START, R: R, items: items, makeTask: makeTask, simulate: simulate, rating: rating, lostOf: lostOf, RATE_LOST: RATE_LOST, RATE_FULL: RATE_FULL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.A1SEASON = api;
})();
