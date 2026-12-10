/* asl.cool/chem: Sandwich Shop, a hands-on lab (Unit 10: limiting reactant). An order arrives with a recipe and a
   pile of ingredients. Students answer (tap choices): how many could each ingredient make by itself, which runs out
   first (the limiting reactant), how many get made. Then the shop builds them: the ingredients fly into each sandwich
   one at a time and the leftovers (the excess) stay on the counter. "Real reactions" is the same thing with molecules
   (2 H2 + O2 -> 2 H2O ...). Every step has ? Show me how. */
(function () {
  'use strict';
  var C = window.Chem;
  var SHOP = [
    { name: 'Grilled cheese', prod: [['🥪', 'grilled cheese', 1]], r: [['🍞', 'bread', 2], ['🧀', 'cheese', 1]] },
    { name: 'Cheese & tomato', prod: [['🥪', 'sandwich', 1]], r: [['🍞', 'bread', 2], ['🧀', 'cheese', 1], ['🍅', 'tomato', 1]] },
    { name: 'Triple-decker club', prod: [['🥪', 'club sandwich', 1]], r: [['🍞', 'bread', 3], ['🧀', 'cheese', 2], ['🥬', 'lettuce', 1]] },
    { name: 'Breakfast plate', prod: [['🍽️', 'plate', 1]], r: [['🥚', 'egg', 2], ['🥓', 'bacon', 3], ['🧇', 'waffle', 1]] }];
  var RXN = [
    { name: 'Making water', prod: [['H2O', 'H₂O', 2]], r: [['H2', 'H₂', 2], ['O2', 'O₂', 1]] },
    { name: 'Making ammonia', prod: [['NH3', 'NH₃', 2]], r: [['N2', 'N₂', 1], ['H2', 'H₂', 3]] },
    { name: 'Making salt', prod: [['NaCl', 'NaCl', 2]], r: [['Na', 'Na', 2], ['Cl2', 'Cl₂', 1]] },
    { name: 'Burning methane', prod: [['CO2', 'CO₂', 1], ['H2O', 'H₂O', 2]], r: [['CH4', 'CH₄', 1], ['O2', 'O₂', 2]] },
    { name: 'Making HCl', prod: [['HCl', 'HCl', 2]], r: [['H2', 'H₂', 1], ['Cl2', 'Cl₂', 1]] }];
  var mode = 'shop', P = null, step = 0, streak = 0, busy = false;
  function chem() { return mode === 'rxn'; }
  function pl(w) { return /(ch|sh|s)$/.test(w) ? w + 'es' : w + 's'; }
  function pic(code, px) { if (!chem()) return '<span class="slem">' + code + '</span>'; var p = C.parseFormula(code); return C.molecule(p.atoms, p.order, { px: px || 34, label: code }); }
  /* a new problem with one clear limiting reactant and not too many pieces to draw */
  function make() {
    var R = C.pick(chem() ? RXN : SHOP), tries = 0, amt, cans, lim;
    do {
      tries++;
      amt = R.r.map(function (x) { return x[2] * (2 + Math.floor(Math.random() * (chem() ? 4 : 5))); });
      cans = amt.map(function (a, i) { return a / R.r[i][2]; });
      var mn = Math.min.apply(null, cans); lim = cans.indexOf(mn);
      var ties = cans.filter(function (c) { return c === mn; }).length, total = amt.reduce(function (s, x) { return s + x; }, 0);
    } while ((ties > 1 || total > (chem() ? 22 : 30)) && tries < 200);
    return { R: R, amt: amt, sets: cans, lim: lim, made: Math.min.apply(null, cans) };
  }
  function nums(right, extra) { var w = extra.filter(function (x) { return x > 0 && x !== right && Math.round(x) === x; }); [right + 1, right - 1, right + 2, right * 2].forEach(function (x) { if (x > 0 && w.indexOf(x) < 0 && x !== right) w.push(x); }); return C.opts(String(right), w.slice(0, 3).map(String)); }
  /* the steps: one "could make alone" per reactant, then limiting, then how many made */
  function steps() {
    var R = P.R, pc = R.prod[0][2], pn = chem() ? R.prod[0][1] : R.prod[0][0] + ' ' + pl(R.prod[0][1]), out = [];
    R.r.forEach(function (x, i) {
      var can = P.sets[i] * pc;
      out.push({
        q: 'If you only had to worry about the <b>' + (chem() ? x[1] : x[0] + ' ' + x[1]) + '</b>: you have <b>' + P.amt[i] + '</b>. How many ' + pn + ' could it make?',
        o: nums(can, [P.amt[i], P.amt[i] * x[2], P.sets[i]]),
        how: (chem() ? 'The equation says <b>' + x[2] + ' ' + x[1] + '</b> for every <b>' + pc + ' ' + R.prod[0][1] + '</b>. ' + P.amt[i] + ' ÷ ' + x[2] + (pc > 1 ? ' × ' + pc : '') + ' = <b>' + can + '</b>.' : 'Each ' + R.prod[0][1] + ' needs <b>' + x[2] + '</b> ' + x[0] + '. ' + P.amt[i] + ' ÷ ' + x[2] + ' = <b>' + can + '</b>.'),
        mark: i
      });
    });
    out.push({
      q: 'Which one <b>runs out first</b>? (That is the <b>limiting reactant</b>.)',
      o: C.shuffle(R.r.map(function (x, i) { return { h: chem() ? x[1] : x[0] + ' ' + x[1], ok: i === P.lim }; })),
      how: 'Look at your answers: the one that could make the <b>fewest</b> runs out first. ' + R.r.map(function (x, i) { return (chem() ? x[1] : x[0]) + ' → ' + P.sets[i] * pc; }).join(', ') + '. The smallest is <b>' + (chem() ? R.r[P.lim][1] : R.r[P.lim][0] + ' ' + R.r[P.lim][1]) + '</b>.'
    });
    out.push({
      q: 'So how many ' + pn + ' can you <b>actually</b> make?',
      o: nums(P.made * pc, P.sets.map(function (s) { return s * pc; }).concat([P.amt[P.lim]])),
      how: 'The limiting reactant decides. When the ' + (chem() ? R.r[P.lim][1] : R.r[P.lim][1]) + ' runs out, you have to stop, no matter how much else is left. So you make <b>' + P.made * pc + '</b>.'
    });
    return out;
  }
  var CSS = '<style>.sl .recipe{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;font-size:18px;font-weight:800;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:6px auto;width:fit-content}.sl .recipe .k{color:#f5c537;font-size:22px}.sl .slem{font-size:26px;line-height:1}' +
    '.sl .board{position:relative;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:12px;margin-top:8px}@media(max-width:640px){.sl .board{grid-template-columns:1fr}}.sl .counter,.sl .plates{background:#151833;border:2px solid #5d6390;border-radius:14px;padding:8px;min-height:120px}.sl h4{margin:0 0 4px;font-size:13px;color:#a4aaca;font-weight:800}' +
    '.sl .rrow{display:flex;flex-wrap:wrap;gap:3px;align-items:center;padding:4px;border-radius:10px;margin-bottom:4px;transition:background .3s}.sl .rrow.mark{background:rgba(245,197,55,.15);outline:2px solid #f5c537}.sl .rrow.lim{background:rgba(239,68,68,.15);outline:2px solid #ef4444}.sl .rrow .lab{font-size:12px;color:#a4aaca;width:100%}' +
    '.sl .it{display:inline-flex;align-items:center;justify-content:center;min-width:30px;min-height:30px;transition:transform .55s cubic-bezier(.5,0,.3,1),opacity .4s}.sl .it.left{animation:slpulse 1.2s infinite}@keyframes slpulse{50%{transform:scale(1.18)}}.sl .plates .slot{display:inline-flex;gap:2px;align-items:center;justify-content:center;min-width:44px;min-height:44px;margin:3px;border:2px dashed #3d4373;border-radius:12px;padding:2px}.sl .plates .slot.full{border-style:solid;border-color:#22c55e;background:rgba(34,197,94,.1)}' +
    '.sl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.sl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.sl .qbox .choices button{min-width:64px;font-size:17px}.sl .fb{display:block;margin-top:6px;font-size:15px;padding:0}.sl .done{border-color:#22c55e}</style>';
  C.LAB_SHOP = {
    id: 'shoplab', title: 'Sandwich Shop', icon: '🥪', unit: [10], lab: true,
    blurb: 'An order comes in. Which ingredient runs out first? That one decides how many you can make: the limiting reactant. Then try it with real molecules.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card sl"><div class="levelhead"><a class="back" href="#/unit/10">↩ Return to Unit 10</a><h2>🥪 Sandwich Shop</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="slM"><button class="chipbtn" data-m="shop">🥪 Sandwich shop</button><button class="chipbtn" data-m="rxn">⚗️ Real reactions</button><span class="streak" id="slS"></span></div><div id="slB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: limiting reactant</summary><ul><li>The <b>limiting reactant</b> runs out first. It decides how much product you make.</li><li>The <b>excess reactant</b> has some left over.</li><li>For each reactant: amount ÷ how many the recipe needs (× product number) = how much it could make alone.</li><li>The reactant that could make the <b>fewest</b> is limiting. It is not always the one you have the least of!</li><li>Left over = what you had − what got used.</li><li>Real chemistry works the same, with the equation as the recipe. With grams, change to moles first.</li></ul></details>';
      var B = stage.querySelector('#slB');
      stage.querySelectorAll('#slM [data-m]').forEach(function (b) { b.onclick = function () { if (busy) return; mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#slM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#slS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); step = 0; P.steps = steps(); P.miss = 0;
        var R = P.R;
        var rec = R.r.map(function (x) { return '<span><span class="k">' + x[2] + '</span> ' + pic(x[0], 36) + ' ' + x[1] + '</span>'; }).join(' + ') + ' → ' + R.prod.map(function (x) { return '<span><span class="k">' + x[2] + '</span> ' + pic(x[0], 36) + ' ' + x[1] + '</span>'; }).join(' + ');
        var ctr = R.r.map(function (x, i) { var s = ''; for (var k = 0; k < P.amt[i]; k++) s += '<span class="it" data-r="' + i + '">' + pic(x[0], 44) + '</span>'; return '<div class="rrow" data-row="' + i + '"><div class="lab">' + P.amt[i] + ' ' + (chem() ? x[1] + (/^[A-Z][a-z]?$/.test(x[0]) ? ' atoms' : ' molecules') : x[1]) + '</div>' + s + '</div>'; }).join('');
        var nSlots = Math.max.apply(null, P.sets), sl = ''; for (var k = 0; k < nSlots; k++) sl += '<span class="slot" data-s="' + k + '"></span>';
        B.innerHTML = '<div style="text-align:center;font-size:14px;color:#a4aaca;margin-top:6px">' + (chem() ? '⚗️ ' + R.name + ' (the balanced equation is the recipe)' : '🧾 Order up: ' + R.name) + '</div><div class="recipe">' + rec + '</div>' +
          '<div class="board"><div class="counter"><h4>' + (chem() ? 'REACTANTS' : 'ON THE COUNTER') + '</h4>' + ctr + '</div><div class="plates"><h4>' + (chem() ? 'PRODUCTS' : 'FINISHED') + '</h4><div id="slP">' + sl + '</div></div></div><div class="qbox" id="slQ"></div>';
        ask();
      }
      function ask() {
        var Q = B.querySelector('#slQ'), s = P.steps[step];
        B.querySelectorAll('.rrow').forEach(function (r) { r.classList.toggle('mark', s.mark === +r.dataset.row); });
        Q.innerHTML = '<div><b>Step ' + (step + 1) + ' of ' + P.steps.length + ':</b> ' + s.q + '</div><div class="choices">' + s.o.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="fb"></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.fb').innerHTML = '💡 ' + s.how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) {
          b.onclick = function () {
            var o = s.o[+b.dataset.i];
            if (!o.ok) { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.fb').innerHTML = '❌ Not quite. ' + s.how; return; }
            step++;
            if (step < P.steps.length) ask(); else build();
          };
        });
      }
      function build() {
        var Q = B.querySelector('#slQ'), R = P.R, n = P.made, k = 0; busy = true;
        B.querySelectorAll('.rrow').forEach(function (r) { r.classList.remove('mark'); r.classList.toggle('lim', +r.dataset.row === P.lim); });
        Q.innerHTML = '✅ Right! Now watch ' + (chem() ? 'the reaction' : 'the shop make them') + '. The <b style="color:#f87171">red</b> row is the limiting reactant.';
        var used = R.r.map(function () { return 0; });
        (function one() {
          if (!B.isConnected) { busy = false; return; }
          if (k >= n) return finish();
          var slot = B.querySelector('.slot[data-s="' + k + '"]'), sr = slot.getBoundingClientRect(), moving = [];
          R.r.forEach(function (x, i) {
            var its = B.querySelectorAll('.it[data-r="' + i + '"]:not(.gone)');
            for (var j = 0; j < x[2]; j++) { var it = its[j]; it.classList.add('gone'); used[i]++; var ir = it.getBoundingClientRect(); it.style.transform = 'translate(' + (sr.left + sr.width / 2 - ir.left - ir.width / 2) + 'px,' + (sr.top + sr.height / 2 - ir.top - ir.height / 2) + 'px) scale(.6)'; moving.push(it); }
          });
          setTimeout(function () {
            moving.forEach(function (it) { it.style.opacity = 0; });
            slot.classList.add('full'); slot.innerHTML = R.prod.map(function (x) { var s = ''; for (var q = 0; q < x[2]; q++) s += pic(x[0], 38); return s; }).join('');
            k++; setTimeout(one, 260);
          }, 600);
        })();
        function finish() {
          busy = false;
          B.querySelectorAll('.slot:not(.full)').forEach(function (s) { s.style.display = 'none'; });
          B.querySelectorAll('.it.gone').forEach(function (it) { it.style.display = 'none'; });
          B.querySelectorAll('.it:not(.gone)').forEach(function (it) { it.classList.add('left'); });
          var lr = B.querySelector('.rrow[data-row="' + P.lim + '"]'); lr.insertAdjacentHTML('beforeend', '<span style="font-size:14px;color:#fca5a5;font-weight:800">all used up!</span>');
          var pc = R.prod.map(function (x) { return n * x[2] + ' ' + (chem() ? x[1] : (n * x[2] === 1 ? x[1] : pl(x[1]))); }).join(' + ');
          var lefts = R.r.map(function (x, i) { var l = P.amt[i] - used[i]; return i === P.lim ? '' : '<li>' + (chem() ? x[1] : x[0] + ' ' + x[1]) + ': ' + P.amt[i] + ' − ' + used[i] + ' used = <b>' + l + ' left over</b> (excess)</li>'; }).join('');
          var clean = !P.miss; if (clean) { streak++; C.confetti(); } else streak = 0;
          stage.querySelector('#slS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
          Q.className = 'qbox done';
          Q.innerHTML = '🎉 <b>Made ' + pc + '.</b> The <b>' + (chem() ? R.r[P.lim][1] : R.r[P.lim][1]) + '</b> ran out (limiting reactant: 0 left).<ul style="margin:6px 0">' + lefts + '</ul>' +
            (chem() ? '<div style="font-size:14px;color:#a4aaca">Same idea as the sandwiches: the balanced equation is the recipe.</div>' : '<div style="font-size:14px;color:#a4aaca">Chemistry works the same way. Try ⚗️ Real reactions!</div>') +
            '<div class="actions"><button class="btn primary" id="slN">Next order →</button></div>';
          Q.querySelector('#slN').onclick = function () { Q.className = 'qbox'; fresh(); };
        }
      }
      fresh();
    }
  };
  C._sl = { make: function (m) { mode = m; return make(); }, RXN: RXN, SHOP: SHOP };
})();
