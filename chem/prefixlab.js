/* asl.cool/chem: Prefix Builder, a hands-on lab (Unit 6: naming covalent compounds with prefixes).
   Familiar first: a pizza place codes every order with the same rules chemists use. First topping: a prefix only if
   there is more than one (never mono). Second topping: always a prefix, even mono. A prefix ending in a or o drops that
   letter before a word starting with o (tetra + olive = tetrolive, like tetra + oxide = tetroxide). Same rule as names.js.
   Step 1: build the order from its name with + and −. Step 2: name an order by tapping prefixes (the name builds live).
   Then real molecules: formula from name, name from formula. */
(function () {
  'use strict';
  var C = window.Chem;
  var PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  function preFor(n, word) { var p = PRE[n]; if (/[ao]$/.test(p) && /^o/.test(word)) p = p.slice(0, -1); return p; }
  function name(a, n1, b, n2) { return (n1 > 1 ? preFor(n1, a) : '') + a + ' ' + preFor(n2, b) + b; }
  /* pizza: [first word, color], [second word, color] */
  var TOP1 = [['pepperoni', '#dc2626'], ['sausage', '#92400e'], ['pineapple', '#facc15']];
  var TOP2 = [['olive', '#111827'], ['onion', '#a855f7'], ['mushroom', '#d6b48a'], ['basil', '#16a34a']];
  /* real: [A, n1, B, n2] */
  var MOL = [['C', 1, 'O', 1], ['C', 1, 'O', 2], ['N', 2, 'O', 1], ['N', 1, 'O', 1], ['N', 1, 'O', 2], ['N', 2, 'O', 4], ['N', 2, 'O', 5], ['N', 2, 'O', 3], ['S', 1, 'O', 2], ['S', 1, 'O', 3],
    ['P', 1, 'Cl', 3], ['P', 1, 'Cl', 5], ['C', 1, 'Cl', 4], ['S', 1, 'F', 6], ['P', 2, 'O', 5], ['Si', 1, 'Cl', 4], ['B', 1, 'F', 3], ['C', 1, 'S', 2], ['P', 4, 'O', 10], ['I', 1, 'F', 7], ['N', 1, 'Br', 3], ['S', 2, 'Cl', 2]];
  var NM = { C: 'carbon', N: 'nitrogen', S: 'sulfur', P: 'phosphorus', Si: 'silicon', B: 'boron', I: 'iodine' };
  var ROOT = { O: 'oxide', Cl: 'chloride', F: 'fluoride', S: 'sulfide', Br: 'bromide' };
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function sub(n) { return n > 1 ? String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) : ''; }
  function item() {
    if (fam()) { var a = C.pick(TOP1), b = C.pick(TOP2); return { a: a[0], ca: a[1], b: b[0], cb: b[1], n1: C.pick([1, 1, 2, 3, 4, 5]), n2: C.pick([1, 2, 3, 4, 5, 6, 7, 8]) }; }
    var m = C.pick(MOL); return { A: m[0], B: m[2], a: NM[m[0]], b: ROOT[m[2]], n1: m[1], n2: m[3], ca: C.col(m[0]), cb: C.col(m[2]) };
  }
  function make() {
    var p = { miss: 0, one: item(), two: null, c1: 0, c2: 0, pick1: null, pick2: null };
    do { p.two = item(); } while (p.two.n1 === p.one.n1 && p.two.n2 === p.one.n2 && p.two.a === p.one.a);
    p.c1 = 1; p.c2 = 1;
    return p;
  }
  function full(it, n1, n2) { return name(it.a, n1, it.b, n2); }
  function formula(it, n1, n2) { return it.A + sub(n1) + it.B + sub(n2); }
  function light(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; }
  /* the picture: a pizza with n1 + n2 toppings, or a molecule's atoms */
  function pic(it, n1, n2) {
    var W = 260, H = 220, cx = 130, cy = 108, h = '';
    if (fam()) {
      h += '<circle cx="' + cx + '" cy="' + cy + '" r="96" fill="#d97706"/><circle cx="' + cx + '" cy="' + cy + '" r="84" fill="#b91c1c"/><circle cx="' + cx + '" cy="' + cy + '" r="78" fill="#fde68a"/>';
      var tot = n1 + n2;
      for (var i = 0; i < tot; i++) {
        var a = i * 2.39996, d = 62 * Math.sqrt((i + 0.6) / (tot + 0.6)), x = cx + d * Math.cos(a), y = cy + d * Math.sin(a), first = i < n1;
        if (first) h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="12" fill="' + it.ca + '" stroke="#0006"/>' + (it.a === 'pepperoni' ? '<circle cx="' + (x - 3).toFixed(1) + '" cy="' + (y - 3).toFixed(1) + '" r="2" fill="#7f1d1d"/>' : '');
        else h += it.b === 'olive' ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="8" fill="none" stroke="#111827" stroke-width="5"/>' : it.b === 'basil' ? '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="11" ry="6" fill="#16a34a" transform="rotate(' + (i * 40) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>' :
          it.b === 'onion' ? '<path d="M' + (x - 10).toFixed(1) + ' ' + y.toFixed(1) + ' a10 10 0 0 1 20 0" fill="none" stroke="#a855f7" stroke-width="4.5"/>' : '<path d="M' + (x - 9).toFixed(1) + ' ' + (y + 2).toFixed(1) + ' a9 8 0 0 1 18 0 z" fill="#d6b48a" stroke="#78350f"/><rect x="' + (x - 3).toFixed(1) + '" y="' + (y + 2).toFixed(1) + '" width="6" height="7" fill="#d6b48a" stroke="#78350f"/>';
      }
    } else {
      var row = function (n, sym, col, y) { var s = ''; for (var k = 0; k < n; k++) { var x = cx - (n - 1) * 15 + k * 30; s += '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + col + '" stroke="#0008"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="' + (light(col) ? '#111827' : '#fff') + '">' + sym + '</text>'; } return s; };
      h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/><text x="' + cx + '" y="24" text-anchor="middle" font-size="12" fill="#a4aaca">atoms in one molecule</text>';
      h += row(n1, it.A, it.ca, 80) + (n2 > 8 ? row(5, it.B, it.cb, 130) + row(n2 - 5, it.B, it.cb, 165) : row(n2, it.B, it.cb, 140));
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the picture" style="width:100%;max-width:280px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.px .fb{display:block}.px .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.px .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.px .sfb{margin-top:6px;font-size:15px}' +
    '.px .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}@media(max-width:620px){.px .grid2{grid-template-columns:1fr}}' +
    '.px .cnt{display:flex;align-items:center;justify-content:center;gap:8px;margin:6px 0}.px .cnt b{min-width:120px;text-align:center}.px .live{text-align:center;font-size:22px;font-weight:900;color:#f5c537;margin:8px 0;min-height:30px;word-break:break-word}' +
    '.px .chips2{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:4px 0}.px .chips2 button{padding:6px 10px;border-radius:8px;border:1px solid #3a3f6b;background:#252a55;color:#eef0fa;font-weight:700;cursor:pointer}.px .chips2 button.on{background:#a685f2;color:#14112b}.px .lab{font-size:13px;color:#a4aaca;text-align:center;margin-top:6px}' +
    '.px table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.px table.map td,.px table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.px table.map th{background:#252a55}</style>';
  C.LAB_PREFIX = {
    id: 'prefixlab', title: 'Prefix Builder', icon: '🍕', unit: [6], lab: true,
    blurb: 'A pizza place names every order with the same prefix rules chemists use: “dipepperoni tetrolive.” Build orders from their names, name orders yourself, then do it with real molecules.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card px"><div class="levelhead"><a class="back" href="#/unit/6">↩ Return to Unit 6</a><h2>🍕 Prefix Builder</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="pxM"><button class="chipbtn" data-m="fam">🍕 Pizza code</button><button class="chipbtn" data-m="real">⚛️ Real molecules</button><span class="streak" id="pxS"></span></div><div id="pxB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: covalent prefixes</summary><ul><li>mono 1 · di 2 · tri 3 · tetra 4 · penta 5 · hexa 6 · hepta 7 · octa 8 · nona 9 · deca 10</li><li><b>First</b> element: a prefix only if there is more than one. Never mono.</li><li><b>Second</b> element: always a prefix (even mono), and it ends in <b>-ide</b>.</li><li>Drop the a or o of the prefix before “oxide”: monoxide, tetroxide, pentoxide. (But dioxide and trioxide keep their i.)</li></ul></details>';
      var B = stage.querySelector('#pxB');
      stage.querySelectorAll('#pxM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#pxM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#pxS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); step1();
      }
      function step1() {
        var it = P.one, target = full(it, it.n1, it.n2);
        B.innerHTML = '<div class="qbox"><b>Step 1: Build it.</b> ' + (fam() ? 'An order comes in: ' : 'Make one molecule of ') + '<b>“' + target + '”</b>. Use + and − until it matches.</div>' +
          '<div class="grid2"><div id="pxV"></div><div><div class="cnt"><button class="btn" data-d="1" data-k="-1">−</button><b id="pxC1"></b><button class="btn" data-d="1" data-k="1">+</button></div><div class="cnt"><button class="btn" data-d="2" data-k="-1">−</button><b id="pxC2"></b><button class="btn" data-d="2" data-k="1">+</button></div>' +
          '<div class="lab">Your ' + (fam() ? 'order' : 'molecule') + ' is called:</div><div class="live" id="pxL"></div><div class="actions" style="justify-content:center"><button class="btn showhow" id="pxH"><span class="q">?</span> Show me how</button></div><div class="sfb" id="pxF"></div></div></div><div id="pxQ"></div>';
        function upd() {
          B.querySelector('#pxV').innerHTML = pic(it, P.c1, P.c2);
          B.querySelector('#pxC1').textContent = P.c1 + ' ' + (fam() ? it.a : it.A);
          B.querySelector('#pxC2').textContent = P.c2 + ' ' + (fam() ? it.b + (P.c2 === 1 ? '' : 's') : it.B);
          B.querySelector('#pxL').textContent = full(it, P.c1, P.c2) + (fam() ? '' : ' (' + formula(it, P.c1, P.c2) + ')');
          if (P.c1 === it.n1 && P.c2 === it.n2 && !P.ok1) { P.ok1 = true; B.querySelectorAll('[data-d]').forEach(function (x) { x.disabled = true; }); B.querySelector('#pxF').innerHTML = '🎯 Matches! ' + explain(it); setTimeout(step2, 1400); }
        }
        B.querySelectorAll('[data-d]').forEach(function (x) { x.onclick = function () { var k = 'c' + x.dataset.d; P[k] = Math.max(1, Math.min(10, P[k] + +x.dataset.k)); upd(); }; });
        B.querySelector('#pxH').onclick = function () { B.querySelector('#pxF').innerHTML = '💡 ' + explain(it); };
        upd();
      }
      function explain(it) {
        var p1 = it.n1 > 1 ? '<b>' + PRE[it.n1] + '</b> = ' + it.n1 + ' ' + it.a : 'no prefix on the first word = 1 ' + it.a;
        var raw = PRE[it.n2], used = preFor(it.n2, it.b);
        return p1 + ', <b>' + used + '</b>' + (raw !== used ? ' (' + raw + ' drops its last letter before an o)' : '') + ' = ' + it.n2 + ' ' + (fam() ? it.b : it.B) + '.';
      }
      function step2() {
        var it = P.two;
        B.innerHTML = '<div class="qbox"><b>Step 2: Name it.</b> ' + (fam() ? 'Here’s an order. Tap a prefix for each topping.' : 'Here’s <b>' + C.fmt(it.A + (it.n1 > 1 ? it.n1 : '') + it.B + (it.n2 > 1 ? it.n2 : '')) + '</b>. Tap a prefix for each element.') + '</div>' +
          '<div class="grid2"><div>' + pic(it, it.n1, it.n2) + '</div><div><div class="lab">First (' + (fam() ? it.a : it.a) + ')</div><div class="chips2" id="pxP1"></div><div class="lab">Second (' + (fam() ? it.b : it.b) + ')</div><div class="chips2" id="pxP2"></div>' +
          '<div class="live" id="pxL2">…</div><div class="actions" style="justify-content:center"><button class="btn primary" id="pxGo">Check Answer</button><button class="btn showhow" id="pxH2"><span class="q">?</span> Show me how</button></div><div class="sfb" id="pxF2"></div></div></div><div id="pxQ"></div>';
        var o1 = ['(none)'].concat(PRE.slice(1, 6)), o2 = PRE.slice(1, 11);
        function chips(id, list, key) {
          var el = B.querySelector(id); el.innerHTML = list.map(function (p) { return '<button data-p="' + p + '">' + p + '</button>'; }).join('');
          el.querySelectorAll('button').forEach(function (b) { b.onclick = function () { P[key] = b.dataset.p; el.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); live(); }; });
        }
        function built() {
          var p1 = P.pick1 === '(none)' ? '' : P.pick1, p2 = P.pick2;
          if (/[ao]$/.test(p2) && /^o/.test(it.b)) p2 = p2.slice(0, -1);
          if (/[ao]$/.test(p1) && /^o/.test(it.a)) p1 = p1.slice(0, -1);
          return p1 + it.a + ' ' + p2 + it.b;
        }
        function live() { if (P.pick1 && P.pick2) B.querySelector('#pxL2').textContent = built(); }
        chips('#pxP1', o1, 'pick1'); chips('#pxP2', o2, 'pick2');
        B.querySelector('#pxH2').onclick = function () { B.querySelector('#pxF2').innerHTML = '💡 Count each kind. ' + explain(it); };
        B.querySelector('#pxGo').onclick = function () {
          var F = B.querySelector('#pxF2');
          if (!P.pick1 || !P.pick2) { F.innerHTML = 'Tap one prefix in each row first.'; return; }
          var want1 = it.n1 > 1 ? PRE[it.n1] : '(none)', want2 = PRE[it.n2];
          if (P.pick1 === want1 && P.pick2 === want2) { this.disabled = true; B.querySelectorAll('.chips2 button').forEach(function (x) { x.disabled = true; }); F.innerHTML = '✅ <b>' + full(it, it.n1, it.n2) + '</b>. ' + explain(it); setTimeout(step3, 1200); return; }
          P.miss++;
          F.innerHTML = '❌ Not quite. ' + (P.pick1 === 'mono' && it.n1 === 1 ? 'Never mono on the <b>first</b> word: no prefix means one. ' : P.pick1 !== want1 ? 'Count the ' + it.a + ' again: ' + it.n1 + '. ' : '') + (P.pick2 !== want2 ? 'Count the ' + (fam() ? it.b + 's' : it.b.replace('ide', '') + ' atoms') + ' again: ' + it.n2 + ' (the second word always gets a prefix, even mono).' : '');
        };
      }
      function step3() {
        var Q = B.querySelector('#pxQ'), drops = function (x) { return x.b.charAt(0) === 'o' && preFor(x.n2, x.b) !== PRE[x.n2]; }, it = drops(P.two) ? P.two : drops(P.one) ? P.one : null;
        var qs = [], one = P.two.n1 === 1 ? P.two : P.one.n1 === 1 ? P.one : null, mono2 = P.two.n2 === 1 ? P.two : P.one.n2 === 1 ? P.one : null;
        if (one) qs.push({ q: 'In “' + full(one, one.n1, one.n2) + '”, why is there no prefix on “' + one.a + '”?', a: 'Never mono on the first word: no prefix means one', w: ['It’s a typo', 'The first word never has a prefix'] });
        if (it) qs.push({ q: 'Why “' + preFor(it.n2, it.b) + it.b + '” and not “' + PRE[it.n2] + it.b + '”?', a: 'A prefix ending in a or o drops that letter before a word starting with o', w: ['It’s a different number', 'Both spellings are fine'] });
        if (mono2) qs.push({ q: 'In “' + full(mono2, mono2.n1, mono2.n2) + '”, why does the second word get “mono”?', a: 'The second word always gets a prefix, even for one', w: ['Mono means two', 'Only oxygen gets mono'] });
        if (!qs.length) { var x = P.two; qs.push({ q: 'In “' + full(x, x.n1, x.n2) + '”, how many ' + (fam() ? x.b + 's' : x.B + ' atoms') + ' are there?', a: String(x.n2), w: [String(x.n2 + 1), String(Math.max(1, x.n2 - 1)) === String(x.n2) ? String(x.n2 + 2) : String(Math.max(1, x.n2 - 1))] }); }
        var pick = C.pick(qs);
        Q.innerHTML = '';
        var box = document.createElement('div'); box.className = 'qbox'; Q.appendChild(box);
        var opts = C.shuffle([{ h: pick.a, ok: true }].concat(pick.w.map(function (w) { return { h: w, ok: false }; })));
        box.innerHTML = '<b>Step 3:</b> ' + pick.q + '<div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '</div><div class="sfb"></div>';
        box.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) done(); else { P.miss++; b.disabled = true; b.style.opacity = .45; box.querySelector('.sfb').innerHTML = '❌ Not quite. ' + pick.a + '.'; } }; });
        Q.scrollIntoView({ block: 'nearest' });
      }
      function done() {
        var Q = B.querySelector('#pxQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#pxS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Same rules as chemistry: no mono first, always a prefix second, drop the a or o before an o.' :
          '🎉 That’s covalent naming.' + '<table class="map"><tr><th>🍕 Pizza code</th><th>⚛️ Covalent name</th></tr><tr><td>first topping: no prefix if just one</td><td>first element: no mono</td></tr><tr><td>second topping: always a prefix</td><td>second element: always a prefix, ends in -ide</td></tr><tr><td>tetra + olive = tetrolive</td><td>tetra + oxide = tetroxide</td></tr><tr><td>counting toppings</td><td>counting atoms (the subscripts)</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="pxN">Next →</button>' + (fam() ? '<button class="btn" id="pxR">⚛️ Try real molecules</button>' : '') + '</div></div>';
        Q.querySelector('#pxN').onclick = fresh;
        var r = Q.querySelector('#pxR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._px = { name: name, MOL: MOL, NM: NM, ROOT: ROOT };
})();
