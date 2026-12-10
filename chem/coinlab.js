/* asl.cool/chem: Count by Weighing, a hands-on lab (Unit 9: moles). Banks don't count coins one by one: they weigh
   them, because a roll always weighs the same. A pile of coins pours onto a scale; students find how many ROLLS
   (mass ÷ mass of one roll) and how many COINS (rolls × coins per roll); then the pile sorts itself into rolls.
   "Atoms" is the same screen: the roll is a MOLE, the roll's mass is the MOLAR MASS from the periodic table, and coins
   per roll is 6.02 × 10²³. The pile sorts into mole crates. */
(function () {
  'use strict';
  var C = window.Chem;
  var COINS = [{ n: 'penny', pl: 'pennies', g: 2.5, per: 50, c: '#c2763a', e: '1¢' }, { n: 'nickel', pl: 'nickels', g: 5.0, per: 40, c: '#b8bec9', e: '5¢' },
    { n: 'dime', pl: 'dimes', g: 2.268, per: 50, c: '#d4d8e0', e: '10¢' }, { n: 'quarter', pl: 'quarters', g: 5.67, per: 40, c: '#c9ced8', e: '25¢' }];
  var ELS = ['C', 'Al', 'S', 'Fe', 'Cu', 'Mg', 'Ca', 'Zn'];
  var mode = 'coin', P = null, streak = 0;
  function atoms() { return mode === 'atom'; }
  function sup(e) { return String(e).replace(/-/g, '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; }); }
  function sci(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); m = Math.round(m * 100) / 100; if (m >= 10) { m /= 10; e++; } return m.toFixed(2) + ' × 10' + sup(e); }
  function g2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function make() {
    if (!atoms()) { var c = C.pick(COINS), r = 2 + Math.floor(Math.random() * 5); return { c: c, groups: r, groupG: c.g * c.per, mass: c.g * c.per * r, items: r * c.per }; }
    var s = C.pick(ELS), el = C.ptBy[s], mm = Math.round(el.m * 100) / 100, n = C.pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
    return { el: el, groups: n, groupG: mm, mass: Math.round(mm * n * 100) / 100, items: n * 6.02e23 };
  }
  /* the scale with the pile, or (sorted) the rolls / crates */
  function scene(f, sorted) {
    var h = '', P2 = P, col = atoms() ? '#94a3b8' : P2.c.c, n = Math.ceil(P2.groups - 1e-9), seed = 5;
    function rnd() { seed++; var v = Math.sin(seed * 12.9898) * 43758.5453; return v - Math.floor(v); }
    h += '<rect x="120" y="226" width="240" height="40" rx="8" fill="#334155"/><rect x="150" y="214" width="180" height="12" rx="4" fill="#64748b"/>';
    h += '<rect x="196" y="234" width="88" height="24" rx="4" fill="#0f172a"/><text x="240" y="252" text-anchor="middle" font-size="16" font-weight="800" fill="#4ade80" font-family="ui-monospace,monospace">' + (P2.mass * Math.min(1, f)).toFixed(2) + ' g</text>';
    if (!sorted) {
      var shown = Math.round(70 * Math.min(1, f));
      for (var i = 0; i < shown; i++) {
        var a = rnd() * Math.PI, rr = Math.sqrt(rnd()), x = 240 + Math.cos(a) * rr * 80, y = 210 - Math.sin(a) * rr * 46;
        h += atoms() ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="' + C.col(P2.el.s) + '" stroke="#0005"/>' : '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="8" ry="4" fill="' + col + '" stroke="#0006"/>';
      }
      if (f < 1) for (var k = 0; k < 6; k++) { var yy = 80 + ((f * 900 + k * 37) % 120); h += atoms() ? '<circle cx="' + (225 + k * 6) + '" cy="' + yy.toFixed(1) + '" r="4" fill="' + C.col(P2.el.s) + '"/>' : '<ellipse cx="' + (222 + k * 7) + '" cy="' + yy.toFixed(1) + '" rx="6" ry="3" fill="' + col + '"/>'; }
    } else {
      /* sorted: one roll (or crate) per group; a half group is drawn half full */
      var w = Math.min(54, 300 / n - 8), x0 = 240 - (n * (w + 8) - 8) / 2;
      for (var j = 0; j < n; j++) {
        var part = Math.min(1, P2.groups - j), x1 = x0 + j * (w + 8), ht = 110 * part, top = 210 - ht, op = Math.min(1, Math.max(0, f * n - j));
        if (atoms()) {
          h += '<g opacity="' + op.toFixed(2) + '"><rect x="' + x1 + '" y="100" width="' + w + '" height="110" rx="6" fill="none" stroke="#a685f2" stroke-width="2" stroke-dasharray="' + (part < 1 ? '4 3' : '0') + '"/><rect x="' + x1 + '" y="' + top + '" width="' + w + '" height="' + ht + '" rx="6" fill="' + C.col(P2.el.s) + '" opacity=".55"/>';
          for (var d = 0; d < 14 * part; d++) h += '<circle cx="' + (x1 + 7 + (d % 3) * (w - 14) / 2).toFixed(1) + '" cy="' + (204 - Math.floor(d / 3) * 18).toFixed(1) + '" r="4" fill="' + C.col(P2.el.s) + '" stroke="#0005"/>';
          h += '<text x="' + (x1 + w / 2) + '" y="94" text-anchor="middle" font-size="11" font-weight="800" fill="#c4b5fd">' + (part < 1 ? '½ mol' : '1 mol') + '</text></g>';
        } else {
          h += '<g opacity="' + op.toFixed(2) + '"><rect x="' + (x1 + w * 0.2) + '" y="' + top + '" width="' + (w * 0.6) + '" height="' + ht + '" rx="8" fill="' + col + '" stroke="#0007"/>';
          for (var s2 = top + 6; s2 < 208; s2 += 6) h += '<line x1="' + (x1 + w * 0.2) + '" y1="' + s2 + '" x2="' + (x1 + w * 0.8) + '" y2="' + s2 + '" stroke="#0003"/>';
          h += '<rect x="' + (x1 + w * 0.15) + '" y="' + (top + 20) + '" width="' + (w * 0.7) + '" height="26" rx="3" fill="#fef3c7"/><text x="' + (x1 + w / 2) + '" y="' + (top + 37) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#78350f">' + P2.c.per + '</text></g>';
        }
      }
    }
    return '<svg viewBox="80 76 320 194" role="img" aria-label="scale">' + h + '</svg>';
  }
  var CSS = '<style>.cw svg{width:100%;height:auto;display:block}.cw .scn{max-width:420px;margin:0 auto}.cw .card2{text-align:center;font-size:17px;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:6px auto;width:fit-content;max-width:100%}' +
    '.cw .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.cw .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.cw .fb{display:block;margin-top:6px;font-size:15px;padding:0}.cw table.map{border-collapse:collapse;margin:8px auto;font-size:14px}.cw table.map td{border:1px solid var(--line);padding:5px 9px}</style>';
  C.LAB_COIN = {
    id: 'coinlab', title: 'Count by Weighing', icon: '🪙', unit: [9], lab: true,
    blurb: 'Banks don’t count coins one at a time. They weigh them. Chemists count atoms the same way: the mole is the roll.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card cw"><div class="levelhead"><a class="back" href="#/unit/9">↩ Return to Unit 9</a><h2>🪙 Count by Weighing</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="cwM"><button class="chipbtn" data-m="coin">🪙 Coin bank</button><button class="chipbtn" data-m="atom">⚛️ Atoms</button><span class="streak" id="cwS"></span></div><div id="cwB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: counting by weighing</summary><table class="map" style="font-size:14px"><tr><td></td><td><b>🪙 coins</b></td><td><b>⚛️ atoms</b></td></tr><tr><td>the group</td><td>1 roll</td><td>1 mole</td></tr><tr><td>how many in a group</td><td>50 pennies</td><td>6.02 × 10²³ atoms</td></tr><tr><td>mass of one group</td><td>125 g (on the wrapper)</td><td>molar mass (on the periodic table)</td></tr><tr><td>how many groups?</td><td>grams ÷ g per roll</td><td>grams ÷ g per mol</td></tr><tr><td>how many things?</td><td>rolls × 50</td><td>moles × 6.02 × 10²³</td></tr></table></details>';
      var B = stage.querySelector('#cwB');
      stage.querySelectorAll('#cwM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#cwM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#cwS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        var info = atoms() ? '⚛️ A pile of <b>' + P.el.n.toLowerCase() + ' (' + P.el.s + ')</b>. The periodic table says <b style="color:#f5c537">1 mol of ' + P.el.s + ' = ' + g2(P.groupG) + ' g</b>. 1 mol = 6.02 × 10²³ atoms.' :
          '🏦 A customer dumps a pile of <b>' + P.c.pl + '</b> on the bank’s scale. The wrapper says <b style="color:#f5c537">1 roll = ' + P.c.per + ' ' + P.c.pl + ' = ' + g2(P.groupG) + ' g</b>' + ' (one ' + P.c.n + ' = ' + P.c.g + ' g).';
        B.innerHTML = '<div class="card2">' + info + '</div><div class="scn" id="cwSc"></div><div id="cwQ"></div>';
        var t0 = performance.now(), S = B.querySelector('#cwSc');
        (function pour(t) { if (!S.isConnected) return; var f = Math.min(1, (t - t0) / 1800); S.innerHTML = scene(f, false); if (f < 1) requestAnimationFrame(pour); else ask(); })(t0);
      }
      function ask() {
        var Q = B.querySelector('#cwQ'), A = atoms(), gu = A ? ' mol' : ' rolls', S;
        var m = g2(P.mass);
        if (!A) S = [
          { q: 'The scale reads <b>' + m + ' g</b>. How many <b>rolls</b> is that?', o: C.opts(P.groups + gu, [P.items + gu, (P.groups * 2) + gu, (P.groups + 1) + gu]), how: 'Divide by the mass of ONE roll: ' + m + ' g ÷ ' + g2(P.groupG) + ' g per roll = <b>' + P.groups + ' rolls</b>.' },
          { q: 'How many <b>' + P.c.pl + '</b> is that?', o: C.opts(P.items + ' ' + P.c.pl, [P.groups + ' ' + P.c.pl, (P.groups + P.c.per) + ' ' + P.c.pl, (P.items * 10) + ' ' + P.c.pl]), how: 'Each roll holds ' + P.c.per + '. ' + P.groups + ' × ' + P.c.per + ' = <b>' + P.items + ' ' + P.c.pl + '</b>. Nobody had to count them one by one!' }];
        else S = [
          { q: 'The scale reads <b>' + m + ' g</b>. How many <b>moles</b> of ' + P.el.s + ' is that?', o: C.opts(P.groups + gu, [String(+(P.mass * P.groupG).toFixed(1)) + gu, String(+(P.groupG / P.mass).toFixed(2)) + gu, (P.groups * 2) + gu]), how: 'Same as the rolls: divide by the mass of ONE mole. ' + m + ' g ÷ ' + g2(P.groupG) + ' g/mol = <b>' + P.groups + ' mol</b>.' },
          { q: 'How many <b>atoms</b> of ' + P.el.s + ' is that?', o: C.opts(sci(P.items) + ' atoms', [P.groups + ' atoms', sci(P.items / 10) + ' atoms', sci(P.mass * 6.02e23) + ' atoms']), how: 'Each mole holds 6.02 × 10²³ (like each roll holds ' + 50 + ' pennies). ' + P.groups + ' × 6.02 × 10²³ = <b>' + sci(P.items) + ' atoms</b>.' }];
        var k = 0;
        (function one() {
          if (k >= S.length) return done();
          var s = S[k];
          Q.innerHTML = '<div class="qbox"><div><b>Step ' + (k + 1) + ' of 2:</b> ' + s.q + '</div><div class="choices">' + s.o.map(function (x, i) { return '<button class="btn" data-i="' + i + '">' + x.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="fb"></div></div>';
          Q.querySelector('.showhow').onclick = function () { Q.querySelector('.fb').innerHTML = '💡 ' + s.how; };
          Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (s.o[+b.dataset.i].ok) { k++; if (k === 1) sortAnim(); one(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.fb').innerHTML = '❌ Not quite. ' + s.how; } }; });
        })();
      }
      function sortAnim() { var S = B.querySelector('#cwSc'), t0 = performance.now(); (function st(t) { if (!S.isConnected) return; var f = Math.min(1, (t - t0) / 1500); S.innerHTML = scene(f, true); if (f < 1) requestAnimationFrame(st); })(t0); }
      function done() {
        var Q = B.querySelector('#cwQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#cwS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">🎉 ' + (atoms() ? '<b>' + g2(P.mass) + ' g → ' + P.groups + ' mol → ' + sci(P.items) + ' atoms.</b> That is too many to ever count, but the scale did it in a second.' : '<b>' + g2(P.mass) + ' g → ' + P.groups + ' rolls → ' + P.items + ' ' + P.c.pl + '.</b> Chemists do the exact same thing with atoms: the mole is the roll. Try ⚛️ Atoms!') +
          '<div class="actions"><button class="btn primary" id="cwN">Next pile →</button></div></div>';
        Q.querySelector('#cwN').onclick = fresh;
      }
      fresh();
    }
  };
  C._cw = { make: function (m) { mode = m; return make(); } };
})();
