/* asl.cool/chem: Solution Mixer, a hands-on lab (Unit 9: solubility, moles, molarity, dilution). Scoop solute into a
   beaker of water. Crystals fall, and dissolve (turn into dots spread through the water) until the water holds as much
   as it can at that temperature (the usual textbook solubility curves, g per 100 g water, 1 g water = 1 mL); the rest
   settles. The dot density shows the concentration, so adding water visibly thins it and pouring half out does NOT.
   Readouts show g → mol → mol/L with the math. Heat dissolves the pile; cooling grows crystals back out.
   A Challenge mode asks for a target molarity and volume. */
(function () {
  'use strict';
  var C = window.Chem;
  var SOL = [
    { f: 'NaCl', n: 'sodium chloride (table salt)', mm: 58.44, c: '#e2e8f0', tint: null, d: [36, 36, 36, 36, 37, 37, 37, 38, 38, 39, 40] },
    { f: 'KNO3', n: 'potassium nitrate', mm: 101.10, c: '#f2668b', tint: null, d: [13, 21, 32, 46, 64, 85, 110, 138, 169, 202, 246] },
    { f: 'KCl', n: 'potassium chloride', mm: 74.55, c: '#a685f2', tint: null, d: [28, 31, 34, 37, 40, 43, 46, 48, 51, 54, 56] },
    { f: 'NH4Cl', n: 'ammonium chloride', mm: 53.49, c: '#3ecf8e', tint: null, d: [29, 33, 37, 41, 46, 50, 55, 60, 66, 71, 77] },
    { f: 'CuSO4', n: 'copper(II) sulfate', mm: 159.61, c: '#38bdf8', tint: '#1d8fe0', d: [14, 17, 21, 25, 29, 34, 40, 47, 55, 64, 75] }];
  var si = 0, V = 100, T = 20, tot = 0, raf = 0, fall = [], chal = null, MAXV = 500;
  var DOTS = []; (function () { var s = 7; function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; } for (var i = 0; i < 260; i++) DOTS.push([r(), r()]); })();
  function S() { return SOL[si]; }
  function limit() { return S().d[T / 10] * V / 100; }
  function dis() { return Math.min(tot, limit()); }
  function pile() { return Math.max(0, tot - limit()); }
  function mol() { return dis() / S().mm; }
  function M() { return mol() / (V / 1000); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3); }
  /* beaker: inside x 150..350, bottom y 300, 500 mL = 240 px */
  function beaker() {
    var s = S(), lvl = 300 - V / MAXV * 240, h = '', m = M();
    h += '<defs><clipPath id="mxw"><rect x="152" y="' + lvl.toFixed(1) + '" width="196" height="' + (300 - lvl).toFixed(1) + '"/></clipPath></defs>';
    var tint = s.tint ? s.tint : '#60a5fa', op = s.tint ? Math.min(0.85, 0.12 + m * 0.55) : 0.16;
    h += '<rect x="152" y="' + lvl.toFixed(1) + '" width="196" height="' + (300 - lvl).toFixed(1) + '" fill="' + tint + '" opacity="' + op.toFixed(2) + '"/>';
    h += '<line x1="152" y1="' + lvl.toFixed(1) + '" x2="348" y2="' + lvl.toFixed(1) + '" stroke="#93c5fd" stroke-width="2" opacity=".8"/>';
    /* dissolved particles: how many dots = concentration */
    var nd = Math.min(DOTS.length, Math.round(m * 28)), g = '<g clip-path="url(#mxw)">';
    for (var i = 0; i < nd; i++) g += '<circle cx="' + (156 + DOTS[i][0] * 188).toFixed(1) + '" cy="' + (lvl + 4 + DOTS[i][1] * (300 - lvl - 8)).toFixed(1) + '" r="2.6" fill="' + s.c + '"/>';
    h += g + '</g>';
    /* undissolved pile */
    var p = pile();
    if (p > 0.01) { var ph = Math.min(60, 4 + Math.sqrt(p) * 4); h += '<path d="M156 300 Q 250 ' + (300 - ph * 2).toFixed(1) + ' 344 300 Z" fill="' + s.c + '" stroke="#0004"/>'; for (var k = 0; k < Math.min(30, p * 2); k++) h += '<rect x="' + (175 + (k * 37) % 150) + '" y="' + (300 - (k * 13 % Math.max(3, ph)) * 0.8 - 4).toFixed(1) + '" width="5" height="5" fill="#fff" opacity=".45" transform="rotate(45 ' + (177 + (k * 37) % 150) + ' ' + (300 - (k * 13 % Math.max(3, ph)) * 0.8 - 2).toFixed(1) + ')"/>'; }
    fall.forEach(function (f) { h += '<rect x="' + f.x.toFixed(1) + '" y="' + f.y.toFixed(1) + '" width="7" height="7" fill="' + s.c + '" stroke="#0006" transform="rotate(' + f.a.toFixed(0) + ' ' + (f.x + 3.5).toFixed(1) + ' ' + (f.y + 3.5).toFixed(1) + ')"/>'; });
    /* glass, marks */
    h += '<path d="M146 50 L146 304 Q146 310 152 310 L348 310 Q354 310 354 304 L354 50" fill="none" stroke="#cbd5e1" stroke-width="4" stroke-linejoin="round"/>';
    for (var mL = 100; mL <= MAXV; mL += 100) { var y = 300 - mL / MAXV * 240; h += '<line x1="354" y1="' + y + '" x2="366" y2="' + y + '" stroke="#cbd5e1" stroke-width="2"/><text x="370" y="' + (y + 4) + '" font-size="11" fill="#a4aaca">' + mL + ' mL</text>'; }
    /* thermometer */
    var ty = 280 - T / 100 * 200, tc = T >= 60 ? '#ef4444' : T <= 10 ? '#60a5fa' : '#f59e0b';
    h += '<rect x="96" y="70" width="14" height="216" rx="7" fill="#1e2347" stroke="#5d6390"/><rect x="99" y="' + ty.toFixed(1) + '" width="8" height="' + (284 - ty).toFixed(1) + '" rx="4" fill="' + tc + '"/><circle cx="103" cy="292" r="11" fill="' + tc + '"/><text x="103" y="60" text-anchor="middle" font-size="13" font-weight="800" fill="' + tc + '">' + T + ' °C</text>';
    if (T >= 60) h += '<path d="M170 330 q8 -14 16 0 q8 -14 16 0 M226 330 q8 -14 16 0 q8 -14 16 0 M282 330 q8 -14 16 0 q8 -14 16 0" stroke="#f97316" stroke-width="3" fill="none"/>';
    if (T <= 10) h += '<text x="250" y="334" text-anchor="middle" font-size="18">🧊 ice bath</text>';
    return '<svg viewBox="80 40 330 300" role="img" aria-label="beaker">' + h + '</svg>';
  }
  function meter() {
    var L = limit(), d = dis(), f = L ? Math.min(1, d / L) : 0, sat = pile() > 0.01;
    return '<div class="mxm"><div class="mxbar"><i style="width:' + (f * 100).toFixed(1) + '%;background:' + (sat ? '#f59e0b' : '#22c55e') + '"></i></div><div class="mxml">' + (sat ? '<b style="color:#fbbf24">SATURATED</b>: the water holds all it can (' + r2(L) + ' g at ' + T + ' °C). ' + r2(pile()) + ' g sits on the bottom.' : tot ? '<b style="color:#86efac">Unsaturated</b>: ' + r2(d) + ' g dissolved. It could hold ' + r2(L) + ' g at ' + T + ' °C.' : 'Nothing dissolved yet. At ' + T + ' °C this water can hold ' + r2(L) + ' g.') + '</div></div>';
  }
  function math() {
    var s = S(), d = dis(), n = mol(), L = V / 1000;
    if (!tot) return '';
    return '<div class="mxmath"><div><span>grams dissolved</span><b>' + r2(d) + ' g</b></div><div class="op">÷ ' + s.mm + ' g/mol =</div><div><span>moles</span><b>' + r3(n) + ' mol</b></div><div class="op">÷ ' + L + ' L =</div><div class="big"><span>molarity</span><b>' + r3(n / L) + ' M</b></div></div>' +
      (pile() > 0.01 ? '<p class="mxnote">Only the <b>dissolved</b> grams count. The pile on the bottom is not in the solution.</p>' : '');
  }
  var CSS = '<style>.mx svg{width:100%;height:auto;display:block}.mx #mxB{max-width:330px;margin:0 auto;width:100%}.mx .mxwrap{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:14px;align-items:start}@media(max-width:700px){.mx .mxwrap{grid-template-columns:1fr}}' +
    '.mx .ctl{display:flex;flex-direction:column;gap:8px}.mx .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.mx .row label{font-weight:700;font-size:14px;min-width:90px}.mxbar{height:14px;background:#1e2347;border-radius:7px;overflow:hidden;border:1px solid var(--line)}.mxbar i{display:block;height:100%;transition:width .3s}.mxml{font-size:14px;margin-top:4px}' +
    '.mxmath{display:flex;flex-wrap:wrap;align-items:center;gap:6px;justify-content:center;margin-top:8px}.mxmath>div:not(.op){background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:6px 10px;text-align:center}.mxmath span{display:block;font-size:11px;color:#a4aaca}.mxmath b{font-size:18px}.mxmath .big{border-color:#a685f2!important}.mxmath .big b{font-size:24px;color:#c4b5fd}.mxmath .op{color:#a4aaca;font-size:13px}.mxnote{font-size:13px;color:#fcd34d;text-align:center;margin:6px 0 0}' +
    '.mxmsg{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:8px;min-height:24px}.mxmsg.good{border-color:#22c55e}.mxmsg.warn{border-color:#f5c537}.mxchal{background:rgba(166,133,242,.12);border:1px solid #a685f2;border-radius:10px;padding:8px 10px;font-size:15px}</style>';
  C.LAB_MIX = {
    id: 'mixlab', title: 'Solution Mixer', icon: '🥄', unit: [9], lab: true,
    blurb: 'Scoop solute into water and watch it dissolve. Heat it, cool it, add water, pour some out. Watch the molarity change (or not).',
    page: function (stage) {
      cancelAnimationFrame(raf); V = 100; T = 20; tot = 0; fall = []; chal = null;
      stage.innerHTML = CSS + '<div class="card mx"><div class="levelhead"><a class="back" href="#/unit/9">↩ Return to Unit 9</a><h2>🥄 Solution Mixer</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="mxS">' + SOL.map(function (s, i) { return '<button class="chipbtn" data-v="' + i + '">' + C.fmt(s.f) + '</button>'; }).join('') + '<button class="chipbtn" id="mxC" style="border-color:#a685f2">🎯 Challenge</button></div>' +
        '<div id="mxCh"></div><div class="mxwrap"><div id="mxB"></div><div class="ctl">' +
        '<div class="row"><label>Add solute</label><button class="btn small" data-g="1">🥄 +1 g</button><button class="btn small" data-g="10">🥄 +10 g</button></div>' +
        '<div class="row"><label>Water</label><button class="btn small" id="mxW">💧 +50 mL water</button><button class="btn small" id="mxH">🫗 Pour out half</button></div>' +
        '<div class="row"><label>Temperature</label><button class="btn small" id="mxTd">❄️ Cool 10°</button><button class="btn small" id="mxTu">🔥 Heat 10°</button></div>' +
        '<div class="row"><button class="btn small" id="mxR">↺ Start over</button></div><div id="mxMe"></div><div class="mxmsg" id="mxMsg" aria-live="polite"></div></div></div><div id="mxMa"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: solutions and molarity</summary><ul><li><b>Solute</b> = what dissolves (the salt). <b>Solvent</b> = what it dissolves in (the water).</li><li><b>Saturated</b>: the water holds all the solute it can at that temperature. Extra solid sits on the bottom.</li><li>Most solids dissolve <b>more</b> in hotter water.</li><li><b>Molarity (M)</b> = moles of solute ÷ liters of solution. grams ÷ molar mass = moles.</li><li>Adding water (<b>dilution</b>) keeps the same moles in more liters, so M goes <b>down</b>. M₁V₁ = M₂V₂.</li><li>Pouring some out takes moles AND liters, so M stays the <b>same</b>.</li></ul></details>';
      var B = stage.querySelector('#mxB'), Me = stage.querySelector('#mxMe'), Ma = stage.querySelector('#mxMa'), Ms = stage.querySelector('#mxMsg'), Ch = stage.querySelector('#mxCh');
      function msg(t, k) { Ms.innerHTML = t; Ms.className = 'mxmsg' + (k ? ' ' + k : ''); }
      function paint() {
        stage.querySelectorAll('#mxS [data-v]').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === si); });
        B.innerHTML = beaker(); Me.innerHTML = meter(); Ma.innerHTML = math();
        Ch.innerHTML = chal ? '<div class="mxchal">🎯 <b>Challenge:</b> make <b>' + chal.v + ' mL</b> of <b>' + chal.m + ' M ' + C.fmt(S().f) + '</b> at ' + T + ' °C. (Close enough: within 5%.) <button class="btn small" id="mxCk">Check Answer</button> <button class="btn small showhow" id="mxHow"><span class="q">?</span> Show me how</button></div>' : '';
        if (chal) {
          Ch.querySelector('#mxCk').onclick = check;
          Ch.querySelector('#mxHow').onclick = function () { var g = chal.m * chal.v / 1000 * S().mm; msg('<b>Work backward:</b> M × L = moles: ' + chal.m + ' × ' + chal.v / 1000 + ' L = ' + r3(chal.m * chal.v / 1000) + ' mol. Then moles × molar mass = grams: ' + r3(chal.m * chal.v / 1000) + ' × ' + S().mm + ' = <b>' + r2(g) + ' g</b>. Scoop about ' + Math.round(g) + ' g, then set the level to ' + chal.v + ' mL. (Here the solid takes up no room, so the level is the solution’s volume. In a real lab: dissolve the solid in a little water, then add water <b>up to the line</b>, so the whole SOLUTION is ' + chal.v + ' mL.)'); };
        }
      }
      function anim() {
        cancelAnimationFrame(raf);
        (function step() {
          if (!B.isConnected) return;
          var lvl = 300 - V / MAXV * 240;
          fall = fall.filter(function (f) { f.vy += f.y > lvl ? 0.05 : 0.5; f.vy = Math.min(f.vy, f.y > lvl ? 2 : 12); f.y += f.vy; f.a += f.y > lvl ? 2 : 6; return f.y < 290; });
          paint(); if (fall.length) raf = requestAnimationFrame(step);
        })();
      }
      function add(g) {
        if (fall.length > 60) return;
        var was = pile();
        tot += g;
        for (var k = 0; k < Math.min(18, 3 + g); k++) fall.push({ x: 200 + Math.random() * 100, y: 30 - Math.random() * 40, vy: 0, a: Math.random() * 90 });
        anim();
        var p = pile();
        if (p > 0.01 && was <= 0.01) msg('🛑 The water just got <b>saturated</b>. It can’t hold any more ' + C.fmt(S().f) + ' at ' + T + ' °C, so the extra settles to the bottom. Try heating it or adding water.', 'warn');
        else if (p > 0.01) msg('More solid on the bottom. Stirring won’t help: the water is already saturated. The molarity did not go up.', 'warn');
        else msg('It dissolved: the crystals broke apart into ions spread through the water. More dots = more concentrated.');
      }
      stage.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { add(+b.dataset.g); }; });
      stage.querySelectorAll('#mxS [data-v]').forEach(function (b) { b.onclick = function () { si = +b.dataset.v; tot = 0; fall = []; if (chal) newChal(); paint(); msg('A clean beaker of ' + V + ' mL water. Add some ' + S().n + '.'); }; });
      stage.querySelector('#mxW').onclick = function () {
        if (V + 50 > MAXV) return msg('The beaker is full (500 mL).', 'warn');
        var m0 = M(), p0 = pile(); V += 50; paint();
        if (tot && pile() > 0.01) return msg('The extra water dissolved ' + r2(p0 - pile()) + ' g more of the pile, but it is <b>still saturated</b>. A saturated solution is as strong as it gets at ' + T + ' °C, so the molarity stays ' + r3(M()) + ' M. Keep adding water to dissolve the rest.');
        msg(tot ? (p0 > 0.01 ? 'The extra water dissolved the rest of the pile. ' : '') + (p0 > 0.01 ? 'More moles dissolved AND more liters: now ' + r3(M()) + ' M.' : 'Same moles, more liters: the molarity went <b>down</b> from ' + r3(m0) + ' M to ' + r3(M()) + ' M. That is <b>dilution</b>. See how the dots spread out?') : 'Now ' + V + ' mL of water.');
      };
      stage.querySelector('#mxH').onclick = function () {
        if (V <= 25) return msg('Not much left to pour!', 'warn');
        var m0 = M(), keepPile = pile(), d0 = dis(); V = V / 2; tot = d0 / 2 + keepPile; paint();
        msg(tot ? 'Half the liters AND half the moles left, so the molarity is the <b>same</b>: ' + r3(m0) + ' M → ' + r3(M()) + ' M. Every spoonful of the solution has the same concentration.' + (keepPile > 0.01 ? ' (The solid on the bottom stayed in the beaker.)' : '') : 'Now ' + V + ' mL of water.');
      };
      function temp(dT) {
        var t2 = T + dT; if (t2 < 0 || t2 > 100) return msg(t2 < 0 ? 'Any colder and the water freezes!' : 'Any hotter and the water boils!', 'warn');
        var p0 = pile(), m0 = M(); T = t2;
        if (pile() > p0 + 0.01) for (var k = 0; k < 10; k++) fall.push({ x: 160 + Math.random() * 180, y: 300 - V / MAXV * 240 + 10 + Math.random() * 60, vy: 0, a: Math.random() * 90 });
        anim();
        if (!tot) return msg('The water is ' + T + ' °C. It can hold ' + r2(limit()) + ' g now.');
        if (pile() < p0 - 0.01) msg('🔥 Hotter water holds more: ' + r2(p0 - pile()) + ' g of the pile dissolved.' + (pile() > 0.01 ? ' Still saturated.' : ' The pile is gone!') + ' Molarity: ' + r3(m0) + ' → ' + r3(M()) + ' M.');
        else if (pile() > p0 + 0.01) msg('❄️ Colder water holds less: ' + r2(pile() - p0) + ' g came back out as crystals. Molarity: ' + r3(m0) + ' → ' + r3(M()) + ' M.', 'warn');
        else msg('The water is ' + T + ' °C. Everything is still dissolved, so the molarity is the same. It could hold up to ' + r2(limit()) + ' g now.');
      }
      stage.querySelector('#mxTd').onclick = function () { temp(-10); };
      stage.querySelector('#mxTu').onclick = function () { temp(10); };
      stage.querySelector('#mxR').onclick = function () { V = 100; T = 20; tot = 0; fall = []; paint(); msg('Fresh beaker: 100 mL of water at 20 °C.'); };
      function newChal() {
        var opts = [];
        [100, 150, 200, 250, 300, 400, 500].forEach(function (v) { [0.1, 0.2, 0.25, 0.4, 0.5, 0.75, 1, 1.5, 2].forEach(function (m) { var g = m * v / 1000 * S().mm; if (g >= 3 && Math.abs(Math.round(g) - g) / g <= 0.04 && g <= S().d[2] * v / 100 * 0.9) opts.push({ v: v, m: m }); }); });
        chal = C.pick(opts); V = 100; T = 20; tot = 0; fall = [];
      }
      function check() {
        if (V !== chal.v) return msg('The volume is ' + V + ' mL, but the challenge needs ' + chal.v + ' mL. Use the water buttons first.', 'warn');
        if (pile() > 0.01) return msg('Some solid is sitting on the bottom: it is saturated. Start over and use less.', 'warn');
        var e = Math.abs(M() - chal.m) / chal.m;
        if (e <= 0.05) { msg('🎉 <b>' + r3(M()) + ' M</b>: that is within 5% of ' + chal.m + ' M. You made it! <button class="btn small" id="mxNx">Next challenge →</button>', 'good'); C.confetti(); stage.querySelector('#mxNx').onclick = function () { newChal(); paint(); msg('New challenge. Start with the water.'); }; }
        else msg('You have <b>' + r3(M()) + ' M</b>. The target is ' + chal.m + ' M. ' + (M() < chal.m ? 'Too weak: add more solute.' : 'Too strong: add water (but then the volume changes) or start over.'), 'warn');
      }
      stage.querySelector('#mxC').onclick = function () { if (chal) { chal = null; paint(); msg('Free play.'); return; } newChal(); paint(); msg('Challenge! Get the water right first, then figure out how many grams. Stuck? Press ? Show me how.'); };
      paint(); msg('A beaker with 100 mL of water at 20 °C. Pick a solute and scoop some in.');
    }
  };
  C._mx = { SOL: SOL, set: function (i, v, t, g) { si = i; V = v; T = t; tot = g; }, M: function () { return M(); }, pile: function () { return pile(); } };
})();
