/* asl.cool/chem: Separating Mixtures (Chem Prep 1.1/1.2: "Explain separation techniques and apply them to separating a mixture":
   filtration, distillation, crystallization/evaporation, magnetism). Pick the technique from the property that differs,
   and put the steps in order for a three-part mixture. */
(function () {
  'use strict';
  var C = window.Chem;
  var T = {
    mag: { n: 'Magnet', d: 'pulls out anything magnetic (iron, nickel, cobalt)', diff: 'One part is magnetic' },
    fil: { n: 'Filtration', d: 'a filter lets the liquid through and catches solid pieces that did not dissolve', diff: 'A solid that does NOT dissolve is in a liquid' },
    cry: { n: 'Evaporation / crystallization', d: 'heat or let the liquid evaporate; the dissolved solid is left behind as crystals', diff: 'A solid is dissolved, and you want the solid' },
    dis: { n: 'Distillation', d: 'boil it; the part with the lower boiling point turns to vapor, then is cooled back into a liquid and collected', diff: 'Different boiling points, and you want the liquid' }
  };
  /* mixture, technique, what you get, why */
  var ONE = [
    ['Sand and iron filings', 'mag', 'the iron', 'Iron is magnetic and sand is not.'],
    ['Sulfur powder and iron filings', 'mag', 'the iron', 'Only the iron sticks to a magnet.'],
    ['Paper clips mixed into rice', 'mag', 'the paper clips', 'Steel paper clips are magnetic.'],
    ['Sand and water', 'fil', 'the sand', 'Sand doesn’t dissolve, so the filter catches it and the water passes through.'],
    ['Chalk dust in water', 'fil', 'the chalk', 'Chalk doesn’t dissolve, so the filter traps it.'],
    ['Coffee grounds and coffee', 'fil', 'the coffee (liquid)', 'A coffee filter is filtration: the grounds don’t dissolve.'],
    ['Muddy water', 'fil', 'cleaner water', 'The dirt pieces aren’t dissolved, so a filter catches them.'],
    ['Salt water, when you want the salt', 'cry', 'the salt', 'Salt is dissolved, so a filter can’t catch it. Evaporate the water and salt crystals are left.'],
    ['Sugar water, when you want the sugar', 'cry', 'the sugar', 'The sugar is dissolved. Evaporate the water to get the sugar crystals back.'],
    ['Copper sulfate solution, when you want the blue crystals', 'cry', 'the crystals', 'The solid is dissolved; evaporation leaves it behind as crystals.'],
    ['Salt water, when you want drinkable water', 'dis', 'pure water', 'Boil it: water turns to steam and leaves the salt behind; cool the steam to collect pure water.'],
    ['Alcohol and water', 'dis', 'the alcohol', 'Both are liquids and they mix evenly, but alcohol boils at a lower temperature, so it boils off first.'],
    ['Ocean water, to make fresh water', 'dis', 'fresh water', 'The salts are dissolved, so collect the water by boiling and cooling it.'],
    ['Inky water, when you want the water', 'dis', 'clear water', 'The ink is dissolved. Boil off the water and cool the vapor to collect it.']
  ];
  /* three-part mixtures: parts, ordered technique keys, explanation per step */
  var MULTI = [
    { mix: 'sand, salt and iron filings', order: ['mag', 'fil', 'cry'], why: ['Pull the iron out with a magnet first.', 'Add water: the salt dissolves, the sand doesn’t. Filter to catch the sand.', 'Evaporate the water from the salt water to get the salt.'] },
    { mix: 'iron filings, sand and sugar', order: ['mag', 'fil', 'cry'], why: ['A magnet removes the iron.', 'Add water so the sugar dissolves; filter out the sand.', 'Evaporate the water to get the sugar crystals.'] },
    { mix: 'gravel, salt and water (you want the water)', order: ['fil', 'dis'], why: ['Filter out the gravel; it doesn’t dissolve.', 'Distill the salt water: boil it and collect the water vapor as pure water.'] },
    { mix: 'nails, sand and salt water (you want the salt)', order: ['mag', 'fil', 'cry'], why: ['A magnet takes the nails.', 'Filter out the sand.', 'Evaporate the water so the salt is left.'] }
  ];
  function art(k) {
    var s = '<svg viewBox="0 0 120 110" width="120" height="110" role="img" aria-label="' + T[k].n + '">';
    if (k === 'mag') s += '<path d="M30 20 v40 a30 30 0 0 0 60 0 v-40 h-18 v40 a12 12 0 0 1 -24 0 v-40 z" fill="#f2668b" stroke="#fff" stroke-width="2"/><rect x="30" y="20" width="18" height="12" fill="#e5e7eb"/><rect x="72" y="20" width="18" height="12" fill="#e5e7eb"/>' + [0, 1, 2, 3, 4].map(function (i) { return '<line x1="' + (40 + i * 10) + '" y1="98" x2="' + (46 + i * 10) + '" y2="104" stroke="#9ca3af" stroke-width="3"/>'; }).join('');
    if (k === 'fil') s += '<path d="M25 15 h70 l-28 40 v25 h-14 v-25 z" fill="rgba(255,255,255,.08)" stroke="#c7cbe6" stroke-width="2"/><path d="M33 20 h54 l-27 32 z" fill="#f5f5f4" opacity=".85"/><circle cx="52" cy="28" r="3" fill="#b45309"/><circle cx="64" cy="31" r="3" fill="#b45309"/><circle cx="58" cy="24" r="3" fill="#b45309"/><rect x="38" y="84" width="44" height="22" rx="3" fill="#4ab0f5" opacity=".7"/>';
    if (k === 'cry') s += '<path d="M20 50 q40 40 80 0 z" fill="#e5e7eb"/><path d="M28 54 q32 28 64 0 z" fill="#4ab0f5" opacity=".5"/><polygon points="50,58 55,52 60,58 55,63" fill="#fff"/><polygon points="64,60 68,55 72,60 68,64" fill="#fff"/><path d="M50 98 q-8 -10 0 -18 q8 -8 0 -16 M62 100 q-8 -10 0 -18 q8 -8 0 -16" stroke="#f5c537" stroke-width="3" fill="none"/><path d="M40 30 q4 -8 0 -16 M58 28 q4 -8 0 -16 M76 30 q4 -8 0 -16" stroke="#c7cbe6" stroke-width="2" fill="none"/>';
    if (k === 'dis') s += '<circle cx="28" cy="62" r="18" fill="rgba(255,255,255,.08)" stroke="#c7cbe6" stroke-width="2"/><path d="M14 66 a18 18 0 0 0 28 0 z" fill="#4ab0f5" opacity=".7"/><path d="M28 44 v-14 l62 30" stroke="#c7cbe6" stroke-width="4" fill="none"/><path d="M46 36 l40 19" stroke="#4ab0f5" stroke-width="8" opacity=".5"/><path d="M88 62 v18 h-12 v22 h28 v-22 h-12" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="77" y="92" width="26" height="9" fill="#4ab0f5" opacity=".7"/><path d="M22 96 q-6 -8 0 -14 q6 -6 0 -12 M34 96 q-6 -8 0 -14" stroke="#f5c537" stroke-width="3" fill="none"/>';
    return s + '</svg>';
  }

  /* the four techniques as small moving lab scenes (SMIL, 4 s loops). Still art() is kept for small spots. */
  function lab(k) {
    var T4 = 'dur="4s" repeatCount="indefinite"', h = '', i, cap = '';
    function dots(n, x0, x1, y0, y1, col, r, seed) { var o = '', q = seed || 3; for (var j = 0; j < n; j++) { q = (q * 37 + 17) % 101; var x = x0 + (q / 101) * (x1 - x0); q = (q * 53 + 29) % 101; o += '<circle cx="' + x.toFixed(1) + '" cy="' + (y0 + (q / 101) * (y1 - y0)).toFixed(1) + '" r="' + r + '" fill="' + col + '"/>'; } return o; }
    function flame(x, y) { return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-8 0 q8 -22 16 0 z" fill="#f5c537"><animateTransform attributeName="transform" type="scale" values="1 1;1 1.15;1 .92;1 1" dur=".6s" repeatCount="indefinite"/></path></g>'; }
    if (k === 'mag') {
      h += dots(16, 60, 180, 132, 146, '#d6b97a', 3.2, 5);
      var mk = 'keyTimes="0;.28;.45;.62;.88;1"';
      for (i = 0; i < 8; i++) {
        var fx = 66 + i * 15, fy = 140 - (i % 2) * 4, tx = (i < 4 ? 96 + i * 3 : 136 + (i - 4) * 3), ty = 66 + (i % 2) * 3;
        h += '<g><rect x="' + (fx - 4) + '" y="' + (fy - 1.5) + '" width="8" height="3" rx="1" fill="#4b5563" transform="rotate(' + (i * 37 % 90 - 45) + ' ' + fx + ' ' + fy + ')"/>' +
          '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;' + (tx - fx) + ' ' + (ty - fy) + ';' + (tx - fx) + ' ' + (ty - fy) + ';' + (tx - fx) + ' ' + (ty - fy - 60) + ';' + (tx - fx) + ' ' + (ty - fy - 60) + '" ' + mk + ' ' + T4 + '/>' +
          '<animate attributeName="opacity" values="1;1;1;1;1;0" ' + mk + ' ' + T4 + '/></g>';
      }
      h += '<g><path d="M90 62 v-27 a30 30 0 0 1 60 0 v27 h-16 v-27 a14 14 0 0 0 -28 0 v27 z" fill="#dc2626" stroke="#fff" stroke-width="2"/><rect x="90" y="52" width="16" height="10" fill="#e5e7eb"/><rect x="134" y="52" width="16" height="10" fill="#e5e7eb"/>' +
        '<animateTransform attributeName="transform" type="translate" values="0 -60;0 0;0 0;0 0;0 -60;0 -60" ' + mk + ' ' + T4 + '/></g>';
      cap = 'The magnet pulls up only the iron. The sand stays.';
    }
    if (k === 'fil') {
      h += '<path d="M80 22 h80 l-32 42 v28 h-16 v-28 z" fill="rgba(255,255,255,.06)" stroke="#c7cbe6" stroke-width="2"/><path d="M88 26 h64 l-32 36 z" fill="#f5f5f4" opacity=".9"/>';
      h += '<path d="M92 30 h56 l-28 31 z" fill="#4ab0f5" opacity=".45"><animate attributeName="opacity" values=".55;.15;.55" keyTimes="0;.9;1" ' + T4 + '/></path>';
      for (i = 0; i < 7; i++) { var sx = 104 + (i % 4) * 9, sy = 44 + Math.floor(i / 4) * 6; h += '<circle cx="' + sx + '" cy="' + sy + '" r="3" fill="#b45309"><animate attributeName="cy" values="20;' + sy + ';' + sy + '" keyTimes="0;.2;1" ' + T4 + '/></circle>'; }
      for (i = 0; i < 3; i++) h += '<circle cx="120" r="3" fill="#4ab0f5"><animate attributeName="cy" values="94;132" dur=".9s" begin="' + (i * 0.3) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.85;1" dur=".9s" begin="' + (i * 0.3) + 's" repeatCount="indefinite"/></circle>';
      h += '<path d="M96 104 v42 a4 4 0 0 0 4 4 h40 a4 4 0 0 0 4 -4 v-42" fill="none" stroke="#c7cbe6" stroke-width="2"/>';
      h += '<rect x="98" width="44" fill="#4ab0f5" opacity=".7"><animate attributeName="y" values="148;128" ' + T4 + '/><animate attributeName="height" values="0;20" ' + T4 + '/></rect>';
      cap = 'The water passes through. The sand gets caught in the filter.';
    }
    if (k === 'cry') {
      h += '<path d="M60 70 q60 50 120 0 z" fill="#e5e7eb"/>';
      h += '<path d="M68 72 q52 42 104 0 z" fill="#4ab0f5" opacity=".55"><animate attributeName="d" values="M68 72 q52 42 104 0 z;M96 92 q24 12 48 0 z;M96 92 q24 12 48 0 z" keyTimes="0;.8;1" ' + T4 + '/></path>';
      [[100, 92], [116, 96], [132, 93], [124, 88], [108, 88]].forEach(function (c, j) { h += '<polygon points="' + (c[0] - 4) + ',' + c[1] + ' ' + c[0] + ',' + (c[1] - 5) + ' ' + (c[0] + 4) + ',' + c[1] + ' ' + c[0] + ',' + (c[1] + 5) + '" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;0;1;1" keyTimes="0;' + (0.45 + j * 0.06).toFixed(2) + ';' + (0.6 + j * 0.06).toFixed(2) + ';1" ' + T4 + '/></polygon>'; });
      for (i = 0; i < 3; i++) h += '<path d="M' + (96 + i * 24) + ' 64 q5 -8 0 -16 q-5 -8 0 -16" stroke="#c7cbe6" stroke-width="2.5" fill="none" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 6;0 -16" dur="1.5s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="1.5s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/></path>';
      h += '<rect x="100" y="116" width="40" height="5" fill="#8a94b8"/>' + flame(112, 140) + flame(128, 140);
      cap = 'The water evaporates. The dissolved solid is left as crystals.';
    }
    if (k === 'dis') {
      h += '<circle cx="58" cy="104" r="26" fill="rgba(255,255,255,.06)" stroke="#c7cbe6" stroke-width="2"/><rect x="52" y="54" width="12" height="26" fill="#1e2340" stroke="#c7cbe6" stroke-width="2"/>';
      h += '<path d="M36 110 a26 26 0 0 0 44 0 z" fill="#4ab0f5" opacity=".7"/>' + dots(6, 42, 74, 114, 124, '#ffffff', 2, 7);
      for (i = 0; i < 4; i++) h += '<circle cx="' + (48 + i * 7) + '" r="2" fill="#dff1ff"><animate attributeName="cy" values="126;108" dur=".8s" begin="' + (i * 0.2) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur=".8s" begin="' + (i * 0.2) + 's" repeatCount="indefinite"/></circle>';
      h += '<path d="M58 56 V40 L172 92" stroke="#c7cbe6" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M84 52 L160 87" stroke="#38bdf8" stroke-width="14" opacity=".3" stroke-linecap="round"/><text x="122" y="60" text-anchor="middle" font-size="9" fill="#9ccdf5" transform="rotate(24 122 60)">cold water</text>';
      for (i = 0; i < 3; i++) h += '<circle r="3.5" fill="#dff1ff" opacity="0"><animateMotion path="M58 80 V40 L172 92" dur="1.8s" begin="' + (i * 0.6) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.1;.85;1" dur="1.8s" begin="' + (i * 0.6) + 's" repeatCount="indefinite"/><animate attributeName="fill" values="#ffffff;#ffffff;#4ab0f5" keyTimes="0;.55;1" dur="1.8s" begin="' + (i * 0.6) + 's" repeatCount="indefinite"/></circle>';
      h += '<circle cx="172" r="3" fill="#4ab0f5"><animate attributeName="cy" values="96;128" dur=".6s" repeatCount="indefinite"/></circle>';
      h += '<path d="M152 110 v36 a4 4 0 0 0 4 4 h32 a4 4 0 0 0 4 -4 v-36" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="154" width="36" fill="#4ab0f5" opacity=".7"><animate attributeName="y" values="148;130" ' + T4 + '/><animate attributeName="height" values="0;18" ' + T4 + '/></rect>';
      h += flame(58, 152);
      cap = 'Boil → the vapor travels up and cools back into a liquid → pure water drips out. The salt stays behind.';
    }
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 240 160" width="240" height="160" style="max-width:100%" role="img" aria-label="' + T[k].n + ' in action">' + h + '</svg><figcaption style="max-width:240px">' + cap + '</figcaption></figure>';
  }
  var DIFFS = ['mag', 'fil', 'cry', 'dis'];
  function oneProb(t) {
    var k = t[1];
    return {
      intro: '<p class="given-line">How would you separate this mixture?</p><p class="big"><b>' + t[0] + '</b></p>',
      steps: [
        { type: 'choice', label: 'What’s different:', q: 'What is different about the parts that you can use?', cols: 1,
          opts: C.opts(T[k].diff, DIFFS.filter(function (x) { return x !== k; }).map(function (x) { return { h: T[x].diff, fb: x === 'fil' && (k === 'cry' || k === 'dis') ? 'Is the solid dissolved? A filter can’t catch something that is dissolved.' : 'Think about what the parts are actually like.' }; })),
          hint: 'Ask: Is anything magnetic? Is there a solid that does NOT dissolve? Is a solid dissolved? Are there two liquids, or do you want the liquid back?', why: t[3] },
        { type: 'choice', label: 'Technique:', q: 'Which technique should you use to get <b>' + t[2] + '</b>?', cols: 2,
          opts: C.opts(T[k].n, DIFFS.filter(function (x) { return x !== k; }).map(function (x) { return { h: T[x].n, fb: T[x].n + ': ' + T[x].d + '. Does that fit?' }; })),
          hint: 'Magnet → magnetic parts. Filtration → undissolved solid in a liquid. Evaporation → keep the dissolved solid. Distillation → keep the liquid.', why: '<b>' + T[k].n + '</b>: ' + T[k].d + '.<div class="art center">' + lab(k) + '</div>' }
      ],
      done: '<div class="bohrbox">' + lab(k) + '<div class="final">' + T[k].n + '</div></div>'
    };
  }
  function multiProb(m) {
    var opts = C.shuffle(m.order.slice());
    return {
      intro: '<p class="given-line">You have a mixture of <b>' + m.mix + '</b>. Put the separation steps in order.</p>',
      steps: [
        { type: 'choice', label: 'First step:', q: 'What should you do <b>first</b>?', cols: 2,
          opts: C.opts(T[m.order[0]].n, DIFFS.filter(function (x) { return x !== m.order[0]; }).map(function (x) { return { h: T[x].n, fb: m.order.indexOf(x) > 0 ? 'That comes later. What can you pull out while everything is still dry?' : 'That won’t help with this mixture.' }; })),
          hint: 'Do the easy dry step first. Pull out anything magnetic before adding water.', why: m.why[0] },
        { type: 'custom', label: 'All the steps:', q: 'Tap the techniques in order.', show: m.order.map(function (k) { return T[k].n; }).join(' → '),
          render: function (box, ok, bad) {
            var chosen = [];
            function draw() {
              box.innerHTML = '<div class="rankrow">' + m.order.map(function (x, i) { return '<span class="rankslot' + (chosen[i] ? ' on' : '') + '" style="font-size:15px">' + (chosen[i] ? T[chosen[i]].n : 'Step ' + (i + 1)) + '</span>' + (i < m.order.length - 1 ? '<span class="lt2">→</span>' : ''); }).join('') + '</div>' +
                '<div class="choices c2">' + opts.map(function (x) { return '<button class="choice" data-k="' + x + '"' + (chosen.indexOf(x) >= 0 ? ' disabled' : '') + '>' + T[x].n + '</button>'; }).join('') + '</div><div class="actions left"><button class="btn small" data-undo>↺ Start over</button></div>';
              box.querySelectorAll('[data-k]').forEach(function (b) {
                b.onclick = function () {
                  chosen.push(b.dataset.k); draw();
                  if (chosen.length === m.order.length) { if (chosen.join() === m.order.join()) ok(); else { chosen = []; draw(); bad('Not that order. Think: what has to come out before you add water? You can only evaporate or distill after the solids are gone.'); } }
                };
              });
              box.querySelector('[data-undo]').onclick = function () { chosen = []; draw(); };
            }
            draw();
          },
          hint: 'Magnet first (dry). Then dissolve in water and filter out what doesn’t dissolve. Evaporate or distill last.', why: m.why.map(function (w, i) { return (i + 1) + '. ' + w; }).join('<br>') }
      ],
      done: '<div class="bohrbox">' + m.order.map(function (x, i) { return '<div style="text-align:center"><b>' + (i + 1) + '. ' + T[x].n + '</b>' + lab(x) + '</div>'; }).join('') + '</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-separate', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return oneProb(ONE[3]); }, function () { return oneProb(ONE[7]); }, function () { return multiProb(MULTI[0]); }];
  C.ACT_SEPARATE = {
    id: 'separate', title: 'Separating Mixtures', icon: '🧲', unit: [5], blurb: 'Magnet, filtration, evaporation or distillation? Pick the technique, then plan a three-step separation.',
    top: '<div class="chips" id="spMode">' + [['mix', 'Mixed'], ['one', 'Pick the technique'], ['multi', 'Put steps in order']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['one', 'one', 'one', 'multi']) : mode; return C.tw(m === 'one' ? oneProb(C.pick(ONE)) : multiProb(C.pick(MULTI)), m); },
    mount: function (stage) {
      var b = stage.querySelector('#spMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_SEPARATE.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: separating mixtures</summary><ul>' +
      '<li><b>Magnet:</b> pulls out magnetic metals (iron, nickel, cobalt).</li>' +
      '<li><b>Filtration:</b> catches a solid that did <b>not</b> dissolve (sand in water). It can’t catch dissolved things like salt.</li>' +
      '<li><b>Evaporation / crystallization:</b> let the liquid evaporate to keep the <b>dissolved solid</b> (salt from salt water).</li>' +
      '<li><b>Distillation:</b> boil, then cool the vapor to keep the <b>liquid</b> (fresh water from salt water, alcohol from water). Works because of different boiling points.</li>' +
      '<li>These are all <b>physical</b> changes: each part keeps its own properties.</li></ul></details>'
  };
})();
