/* asl.cool/chem: Cookie Bakery, a hands-on lab (Unit 10: percent yield). The recipe says the dough makes N cookies
   (theoretical yield). The tray fills, then the real-life losses happen one by one on the tray (dough left in the
   bowl, burned, stuck to the pan, dropped). Count the good cookies (actual yield) and find the percent yield.
   "In the lab" is the same tray with 1-gram squares of product and the lab versions of the same losses
   (reaction didn't finish, stuck to the glassware, spilled), plus the over-100% case (still wet = a mistake). */
(function () {
  'use strict';
  var C = window.Chem;
  var mode = 'bake', P = null, streak = 0;
  var LOSS = {
    bake: [['bowl', '🥣', 'dough left in the bowl', 'never got baked'], ['burn', '🔥', 'burned', 'thrown away'], ['stick', '🧽', 'stuck to the pan', 'broke into crumbs'], ['drop', '🫳', 'dropped on the floor', '5-second rule? No.']],
    lab: [['bowl', '⏳', 'reaction didn’t finish', 'some reactant never turned into product'], ['stick', '🧪', 'stuck to the glassware', 'left on the beaker and filter paper'], ['drop', '💦', 'spilled', 'lost while pouring'], ['side', '↪️', 'side reaction', 'made a different product instead']]
  };
  function lab() { return mode === 'lab'; }
  function make() {
    var theo = C.pick(lab() ? [20, 24, 25, 30, 32, 36, 40] : [24, 30, 32, 36, 40, 48]), kinds = C.shuffle(LOSS[mode]).slice(0, 2 + Math.floor(Math.random() * 2)), losses = [], left = theo;
    kinds.forEach(function (k) { var n = 1 + Math.floor(Math.random() * Math.max(1, Math.round(theo * 0.1))); n = Math.min(n, left - Math.ceil(theo * 0.5)); if (n > 0) { losses.push({ k: k, n: n }); left -= n; } });
    var wet = lab() && Math.random() < 0.25 ? 2 + Math.floor(Math.random() * 4) : 0;
    if (wet) { losses = losses.slice(0, 1); var l0 = losses.reduce(function (s, l) { return s + l.n; }, 0); if (wet <= l0) wet = l0 + 1 + Math.floor(Math.random() * 3); } /* the wet-weighing mistake must always show up as over 100% */
    var lost = losses.reduce(function (s, l) { return s + l.n; }, 0), act = theo - lost + wet;
    return { theo: theo, losses: losses, wet: wet, act: act, pct: act / theo * 100 };
  }
  function p1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
  var CSS = '<style>.bk .tray{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;max-width:360px;margin:8px auto;background:#3b2a1d;border:4px solid #6b4f36;border-radius:12px;padding:8px}.bk.lab .tray{background:#1e2347;border-color:#5d6390;border-radius:50% / 18%;padding:18px 14px}' +
    '.bk .sl{aspect-ratio:1;border:2px dashed #ffffff33;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;transition:transform .5s,opacity .5s}.bk.lab .sl{border-radius:5px}.bk .sl.on{border-color:transparent}.bk .sq{width:70%;height:70%;background:#f1f5f9;border-radius:3px;box-shadow:inset -3px -3px 0 #cbd5e1}' +
    '.bk .sl.bad{opacity:.55;filter:grayscale(.6)}.bk .sl.gone{transform:translateY(60px) rotate(40deg);opacity:0}.bk .sl.hl{outline:3px solid #f5c537;border-radius:8px}.bk .sl.wet{border:2px dashed #38bdf8;border-radius:8px}.bk .wetrow{display:flex;gap:4px;justify-content:center;margin-top:-2px}' +
    '.bk .recipe{text-align:center;font-size:18px;font-weight:800;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:6px auto;width:fit-content}.bk .log{max-width:460px;margin:6px auto;font-size:15px}.bk .log div{padding:3px 8px;border-radius:8px;margin:2px 0;background:#1d2247}.bk .log .tot{background:rgba(34,197,94,.15);font-weight:800}' +
    '.bk .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.bk .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bk .fb{display:block;margin-top:6px;font-size:15px;padding:0}</style>';
  C.LAB_BAKE = {
    id: 'bakelab', title: 'Cookie Bakery', icon: '🍪', unit: [10], lab: true,
    blurb: 'The recipe says 36 cookies. You only got 29. Where did they go? Watch it happen, then find the percent yield. Then do it in the lab.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card bk" id="bkC"><div class="levelhead"><a class="back" href="#/unit/10">↩ Return to Unit 10</a><h2>🍪 Cookie Bakery</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="bkM"><button class="chipbtn" data-m="bake">🍪 Bakery</button><button class="chipbtn" data-m="lab">⚗️ In the lab</button><span class="streak" id="bkS"></span></div><div id="bkB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: percent yield</summary><ul><li><b>Theoretical yield</b>: what the math (the recipe) says you should get if nothing goes wrong.</li><li><b>Actual yield</b>: what you really got.</li><li><b>Percent yield = actual ÷ theoretical × 100</b>. Actual goes on top.</li><li>Under 100% is normal: the reaction doesn’t finish, product sticks to the glassware, some spills, side reactions.</li><li><b>Over 100%</b> means a mistake: usually the product is still wet or has something else mixed in.</li></ul></details>';
      var card = stage.querySelector('#bkC'), B = stage.querySelector('#bkB');
      stage.querySelectorAll('#bkM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#bkM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        card.classList.toggle('lab', lab());
        stage.querySelector('#bkS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        var sl = ''; for (var i = 0; i < P.theo; i++) sl += '<div class="sl" data-i="' + i + '"></div>';
        B.innerHTML = '<div class="recipe">' + (lab() ? '🧮 Your calculation says this reaction should make <b style="color:#f5c537">' + P.theo + ' g</b> of product.<div style="font-size:13px;color:#a4aaca;font-weight:600">Each square on the watch glass = 1 g.</div>' : '📜 The recipe says this dough makes <b style="color:#f5c537">' + P.theo + ' cookies</b>.') + '</div>' +
          '<div class="tray" id="bkT" style="grid-template-columns:repeat(' + (P.theo % 8 === 0 ? 8 : P.theo % 6 === 0 ? 6 : P.theo % 5 === 0 ? 5 : 8) + ',1fr);max-width:' + (P.theo % 8 === 0 ? 360 : 300) + 'px">' + sl + '</div><div class="wetrow" id="bkW"></div><div class="log" id="bkL"></div><div class="actions"><button class="btn primary" id="bkGo">' + (lab() ? '⚗️ Run the reaction' : '🔥 Bake!') + '</button></div><div id="bkQ"></div>';
        B.querySelector('#bkGo').onclick = function () { this.remove(); run(); };
      }
      function item() { return lab() ? '<span class="sq"></span>' : '🍪'; }
      function run() {
        var slots = [].slice.call(B.querySelectorAll('.sl')), L = B.querySelector('#bkL'), order = C.shuffle(slots.map(function (s, i) { return i; })), oi = 0, used = {};
        /* the "didn't get made" loss is decided first: those spots never fill */
        var bowl = P.losses.filter(function (l) { return l.k[0] === 'bowl'; })[0], skip = {};
        if (bowl) for (var b = 0; b < bowl.n; b++) skip[slots.length - 1 - b] = 1;
        var k = 0;
        (function fill() {
          if (!B.isConnected) return;
          for (var j = 0; j < 3 && k < slots.length; j++, k++) if (!skip[k]) { slots[k].classList.add('on'); slots[k].innerHTML = item(); }
          if (k < slots.length) setTimeout(fill, 60); else setTimeout(losses, 450);
        })();
        function losses() {
          var li = 0;
          (function nextLoss() {
            if (!B.isConnected) return;
            if (li >= P.losses.length) return P.wet ? wetStep() : tally();
            var l = P.losses[li++], k2 = l.k;
            if (k2[0] === 'bowl') { Object.keys(skip).forEach(function (s) { slots[s].classList.add('hl'); slots[s].innerHTML = '<span style="font-size:16px">' + k2[1] + '</span>'; }); }
            else {
              var picks = []; while (picks.length < l.n) { var c = order[oi++]; if (!skip[c] && !used[c]) { used[c] = 1; picks.push(c); } }
              picks.forEach(function (c) {
                var s = slots[c]; s.classList.add('hl');
                if (k2[0] === 'burn') s.innerHTML = '<span style="filter:brightness(.25)">🍪</span>';
                if (k2[0] === 'stick') { s.classList.add('bad'); s.innerHTML = lab() ? '<span class="sq" style="opacity:.35"></span>' : '<span style="font-size:15px">🟫</span>'; }
                if (k2[0] === 'side') { s.classList.add('bad'); } if (k2[0] === 'side') s.innerHTML = '<span class="sq" style="background:#a78bfa;box-shadow:none"></span>';
                setTimeout(function () { if (k2[0] === 'drop' || k2[0] === 'burn') s.classList.add('gone'); }, 500);
              });
            }
            L.insertAdjacentHTML('beforeend', '<div>' + k2[1] + ' <b>' + l.n + (lab() ? ' g ' : ' ') + k2[2] + '</b>: ' + k2[3] + '</div>');
            setTimeout(nextLoss, 1300);
          })();
        }
        function wetStep() {
          var W = B.querySelector('#bkW'), s = '';
          for (var i = 0; i < P.wet; i++) s += '<div class="sl wet" style="width:34px">💧</div>';
          W.innerHTML = s;
          L.insertAdjacentHTML('beforeend', '<div>💧 <b>You weighed it before it dried.</b> The water adds <b>' + P.wet + ' g</b> that is NOT product.</div>');
          setTimeout(tally, 1200);
        }
        function tally() {
          L.insertAdjacentHTML('beforeend', '<div class="tot">' + (lab() ? '⚖️ The balance reads <b>' + P.act + ' g</b>.' : '🍪 Good cookies left on the tray: <b>' + P.act + '</b>.') + '</div>');
          ask();
        }
      }
      function ask() {
        var u = lab() ? ' g' : ' cookies', lost = P.theo - P.act + P.wet, Q = B.querySelector('#bkQ');
        var S = [
          { q: 'What is the <b>theoretical yield</b>?', o: C.opts(P.theo + u, [P.act + u, lost + u]), how: 'Theoretical = what the ' + (lab() ? 'calculation' : 'recipe') + ' says you <b>should</b> get if nothing goes wrong: <b>' + P.theo + u + '</b>.' },
          { q: 'What is the <b>actual yield</b>?', o: C.opts(P.act + u, [P.theo + u, lost + u]), how: 'Actual = what you <b>really</b> ended up with' + (lab() ? ' on the balance' : ' on the tray') + ': <b>' + P.act + u + '</b>.' },
          { q: 'Percent yield = actual ÷ theoretical × 100 = ?', o: C.opts(p1(P.pct) + '%', [p1(P.theo / P.act * 100) + '%', p1(lost / P.theo * 100) + '%', (Math.round(P.act / P.theo * 1000) / 1000) + '%']), how: P.act + ' ÷ ' + P.theo + ' = ' + (P.act / P.theo).toFixed(3) + ', × 100 = <b>' + p1(P.pct) + '%</b>. Actual goes on top.' }];
        var k = 0;
        (function one() {
          if (k >= S.length) return done();
          var s = S[k];
          Q.innerHTML = '<div class="qbox"><div><b>Step ' + (k + 1) + ' of 3:</b> ' + s.q + '</div><div class="choices">' + s.o.map(function (x, i) { return '<button class="btn" data-i="' + i + '">' + x.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="fb"></div></div>';
          Q.querySelector('.showhow').onclick = function () { Q.querySelector('.fb').innerHTML = '💡 ' + s.how; };
          Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (s.o[+b.dataset.i].ok) { k++; one(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.fb').innerHTML = '❌ Not quite. ' + s.how; } }; });
        })();
      }
      function done() {
        var Q = B.querySelector('#bkQ'), clean = !P.miss; if (clean) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#bkS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var note = P.pct > 100 ? '⚠️ <b>Over 100%? That can’t really happen.</b> You can’t make more product than the math allows. It means a mistake: here, the product was still wet. Dry it and weigh again.' :
          lab() ? 'Under 100% is normal in a real lab. Every one of those losses has a cookie version: dough left in the bowl = reaction didn’t finish, stuck to the pan = stuck to the glassware.' : 'Chemistry works the same way. The math gives the theoretical yield, and real life loses some. Try ⚗️ In the lab!';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">🎉 <b>' + p1(P.pct) + '% yield.</b><div style="margin-top:6px">' + note + '</div><div class="actions"><button class="btn primary" id="bkN">' + (lab() ? 'Next experiment →' : 'Next batch →') + '</button></div></div>';
        Q.querySelector('#bkN').onclick = fresh;
      }
      fresh();
    }
  };
  C._bk = { make: function (m) { mode = m; return make(); } };
})();
