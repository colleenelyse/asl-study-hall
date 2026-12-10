/* asl.cool/chem: Uranium Decay Chain, a hands-on lab (Unit 3). Walk uranium-238 down to stable lead-206 on a zoomed-in
   band-of-stability chart. At each step students pick alpha or beta (hovering previews where it lands); the real
   natural chain decides what actually happens, and the site says whether their pick matched nature.
   "I'll do the math" mode asks for the new mass number and atomic number first. Real half-lives for every isotope.
   Chain (main branch): 8 alpha + 6 beta. Band shading uses the same formula as nuclear.js. */
(function () {
  'use strict';
  var C = window.Chem;
  /* [symbol, Z, A, how it decays ('a' | 'b' | ''), half-life, note] */
  var CH = [
    ['U', 92, 238, 'a', '4.5 billion years', 'About as old as Earth: half of Earth’s original U-238 is still here.'],
    ['Th', 90, 234, 'b', '24 days', ''],
    ['Pa', 91, 234, 'b', '1.2 minutes', ''],
    ['U', 92, 234, 'a', '245,500 years', ''],
    ['Th', 90, 230, 'a', '75,400 years', ''],
    ['Ra', 88, 226, 'a', '1,600 years', 'Radium once made glow-in-the-dark watch dials, and it made the painters sick.'],
    ['Rn', 86, 222, 'a', '3.8 days', 'Radon is a gas. It can seep into basements, which is why homes get radon tests.'],
    ['Po', 84, 218, 'a', '3.1 minutes', ''],
    ['Pb', 82, 214, 'b', '27 minutes', ''],
    ['Bi', 83, 214, 'b', '20 minutes', ''],
    ['Po', 84, 214, 'a', '0.000164 seconds', 'Gone in a blink: less than one thousandth of a second!'],
    ['Pb', 82, 210, 'b', '22 years', ''],
    ['Bi', 83, 210, 'b', '5 days', ''],
    ['Po', 84, 210, 'a', '138 days', ''],
    ['Pb', 82, 206, '', 'stable', 'Lead-206 is stable. The chain is over!']];
  function nm(sym) { var e = C.ptBy && C.ptBy[sym]; return e ? e.n : sym; }
  function zt(z) { return z < 0 ? '−' + (-z) : String(z); }
  function iso(sym, A, Z, big) { return '<span class="iso"' + (big ? ' style="font-size:30px"' : '') + '><span class="iso-n"><span>' + A + '</span><span>' + zt(Z) + '</span></span><span class="iso-s">' + sym + '</span></span>'; }
  var PA = iso('He', 4, 2), PB = iso('e', 0, -1);
  function center(Z) { var d = Math.max(0, Z - 20); return Z + 0.45 * d + 0.004 * d * d; }
  function wid(Z) { return 1.5 + 0.06 * Z; }
  var sx = function (Z) { return 42 + (Z - 80) * 21.5; }, sy = function (N) { return 272 - (N - 118) * 8.4; };
  var CSS = '<style>.clab{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;align-items:start}@media (max-width:760px){.clab{grid-template-columns:1fr}}.clab svg{width:100%;height:auto;display:block}' +
    '.cnow{background:#1d2247;border-radius:12px;padding:10px 12px;text-align:center}.cnow .nm{font-size:18px;font-weight:800}.cnow .hl{color:#a4aaca;font-size:14px}.cnote{font-size:14px;color:#fde68a;margin-top:4px}' +
    '.cpick{display:flex;flex-direction:column;gap:8px;margin-top:10px}.cpick button{font-size:17px;padding:12px;border-radius:12px;border:2px solid;font-weight:800;text-align:left}.cpick .a{background:#3b2a0a;border-color:#fbbf24;color:#fde68a}.cpick .b{background:#0f2447;border-color:#60a5fa;color:#bfdbfe}.cpick button small{display:block;font-weight:600;font-size:13px;opacity:.85}' +
    '.cmsg{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:10px;min-height:40px}.ceq{font-size:17px;margin:4px 0;list-style:none;padding:0}.ceq li{padding:3px 0;border-bottom:1px solid var(--line)}.cmath{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.cmath input{width:70px;font-size:17px;padding:6px;border-radius:8px;border:1px solid var(--line);background:var(--card2);color:inherit}</style>';
  var rv = '', at = 0, path = [], pick = null, anim = null, matched = 0, math = false, raf = 0;
  function chart(prev) {
    var h = '', i, up = [], lo = [];
    h += '<rect x="42" y="14" width="' + (sx(94) - 42) + '" height="' + (sy(118) - 14) + '" fill="#151833"/>';
    for (i = 80; i <= 94; i += 2) h += '<line x1="' + sx(i) + '" y1="14" x2="' + sx(i) + '" y2="' + sy(118) + '" stroke="#2a3060"/><text x="' + sx(i) + '" y="' + (sy(118) + 13) + '" text-anchor="middle" font-size="9.5" fill="#a4aaca">' + i + '</text>';
    for (i = 120; i <= 148; i += 4) h += '<line x1="42" y1="' + sy(i) + '" x2="' + sx(94) + '" y2="' + sy(i) + '" stroke="#2a3060"/><text x="38" y="' + (sy(i) + 3) + '" text-anchor="end" font-size="9.5" fill="#a4aaca">' + i + '</text>';
    for (i = 80; i <= 83; i += 0.5) { up.push(sx(i).toFixed(1) + ',' + sy(center(i) + wid(i)).toFixed(1)); lo.unshift(sx(i).toFixed(1) + ',' + sy(center(i) - wid(i)).toFixed(1)); }
    h += '<clipPath id="cClip"><rect x="42" y="14" width="' + (sx(94) - 42) + '" height="' + (sy(118) - 14) + '"/></clipPath><polygon clip-path="url(#cClip)" points="' + up.concat(lo).join(' ') + '" fill="#22c55e" opacity=".35" stroke="#22c55e"/><text x="' + (sx(80) + 4) + '" y="' + (sy(center(80) + wid(80)) - 6) + '" font-size="10" font-weight="800" fill="#86efac">stable band</text>' +
      '<line x1="' + sx(83.5) + '" y1="14" x2="' + sx(83.5) + '" y2="' + sy(118) + '" stroke="#f87171" stroke-dasharray="3 3" stroke-width="1.5"/><text x="' + (sx(83.5) + 4) + '" y="26" font-size="9.5" font-weight="800" fill="#f87171">past 83 protons: unstable</text>' +
      '<text x="' + ((42 + sx(94)) / 2) + '" y="' + (sy(118) + 27) + '" text-anchor="middle" font-size="10.5" fill="#a4aaca">Protons (Z) →</text><text transform="translate(11 ' + sy(133) + ') rotate(-90)" text-anchor="middle" font-size="10.5" fill="#a4aaca">Neutrons (N) →</text>';
    /* goal */
    h += '<text x="' + sx(82) + '" y="' + (sy(124) + 5) + '" text-anchor="middle" font-size="17" fill="#f5c537">★</text>';
    /* the path so far */
    for (i = 1; i < path.length; i++) { var a = CH[path[i - 1]], b = CH[path[i]]; h += '<line x1="' + sx(a[1]) + '" y1="' + sy(a[2] - a[1]) + '" x2="' + sx(b[1]) + '" y2="' + sy(b[2] - b[1]) + '" stroke="' + (a[3] === 'a' ? '#fbbf24' : '#60a5fa') + '" stroke-width="3" marker-end="url(#ca)"/>'; }
    path.forEach(function (k) { var c = CH[k]; h += '<circle cx="' + sx(c[1]) + '" cy="' + sy(c[2] - c[1]) + '" r="3.5" fill="#eef0fa" opacity=".7"/>'; });
    /* preview */
    var c = CH[at];
    if (prev && !anim) { var z2 = prev === 'a' ? c[1] - 2 : c[1] + 1, n2 = prev === 'a' ? c[2] - c[1] - 2 : c[2] - c[1] - 1; h += '<line x1="' + sx(c[1]) + '" y1="' + sy(c[2] - c[1]) + '" x2="' + sx(z2) + '" y2="' + sy(n2) + '" stroke="' + (prev === 'a' ? '#fbbf24' : '#60a5fa') + '" stroke-width="2.5" stroke-dasharray="4 3"/><circle cx="' + sx(z2) + '" cy="' + sy(n2) + '" r="7" fill="none" stroke="' + (prev === 'a' ? '#fbbf24' : '#60a5fa') + '" stroke-width="2" stroke-dasharray="3 2"/>'; }
    var dx = sx(c[1]), dy = sy(c[2] - c[1]);
    if (anim) { var f = Math.min(1, anim.t), a0 = CH[anim.from]; dx = sx(a0[1]) + (sx(c[1]) - sx(a0[1])) * f; dy = sy(a0[2] - a0[1]) + (sy(c[2] - c[1]) - sy(a0[2] - a0[1])) * f;
      var fx = sx(a0[1]) + anim.t * 70, fy = sy(a0[2] - a0[1]) - anim.t * 55; h += '<g opacity="' + Math.max(0, 1 - anim.t * 0.6).toFixed(2) + '"><circle cx="' + fx.toFixed(1) + '" cy="' + fy.toFixed(1) + '" r="' + (a0[3] === 'a' ? 8 : 5) + '" fill="' + (a0[3] === 'a' ? '#fbbf24' : '#60a5fa') + '"/><text x="' + fx.toFixed(1) + '" y="' + (fy + 4).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="900" fill="#14102b">' + (a0[3] === 'a' ? 'α' : 'β') + '</text></g>'; }
    h += '<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="8" fill="#fff" stroke="#141833" stroke-width="2.5"/>';
    h += '<defs><marker id="ca" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7Z" fill="#eef0fa"/></marker></defs>';
    return '<svg viewBox="0 0 ' + (sx(94) + 8) + ' ' + (sy(118) + 34) + '" role="img" aria-label="zoomed band of stability with the decay path">' + h + '</svg>';
  }
  C.LAB_CHAIN = {
    id: 'chainlab', title: 'Uranium Decay Chain', icon: '⛓️', unit: [3], lab: true,
    blurb: 'Walk uranium-238 all the way down to stable lead-206. Pick alpha or beta at each step and watch it move on the band of stability.',
    page: function (stage) {
      cancelAnimationFrame(raf); at = 0; path = [0]; matched = 0; anim = null;
      stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/unit/3">↩ Return to Unit 3</a><h2>⛓️ Uranium Decay Chain</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips"><label class="chipbtn" style="cursor:pointer"><input type="checkbox" id="cMath"' + (math ? ' checked' : '') + '> I’ll do the math (type the new numbers)</label><button class="chipbtn" id="cRst">↺ Start over</button></div>' +
        '<div class="clab" style="margin-top:10px"><div id="cChart"></div><div><div class="cnow" id="cNow"></div><div class="cpick" id="cPick"></div><div class="cmsg" id="cMsg" aria-live="polite"></div></div></div>' +
        '<h3 style="margin:14px 0 4px">📜 My decay equations</h3><ol class="ceq" id="cEq"></ol></div>' +
        '<details class="card help"><summary>Cheat sheet: alpha and beta on the chart</summary><ul><li><b>Alpha</b> ' + PA + ': lose 2 protons and 2 neutrons → the dot moves down and LEFT. Mass number − 4.</li><li><b>Beta</b> ' + PB + ': a neutron turns into a proton → the dot moves down and RIGHT. Mass number stays the same.</li><li>Big atoms past 83 protons usually throw out alpha particles. Too many neutrons for the band? Beta fixes that.</li><li>The whole U-238 chain: 8 alpha + 6 beta decays. 238 − 8 × 4 = 206 ✓ and 92 − 8 × 2 + 6 = 82 ✓</li></ul></details>';
      var chEl = stage.querySelector('#cChart'), now = stage.querySelector('#cNow'), pk = stage.querySelector('#cPick'), msg = stage.querySelector('#cMsg'), eq = stage.querySelector('#cEq');
      stage.querySelector('#cMath').onchange = function () { math = this.checked; paint(); };
      stage.querySelector('#cRst').onclick = function () { at = 0; path = [0]; matched = 0; anim = null; eq.innerHTML = ''; msg.innerHTML = ''; paint(); };
      function draw(prev) { chEl.innerHTML = chart(prev); }
      function paint() {
        var c = CH[at];
        now.innerHTML = iso(c[0], c[2], c[1], 1) + '<div class="nm">' + nm(c[0]) + '-' + c[2] + '</div><div class="hl">' + c[1] + ' protons · ' + (c[2] - c[1]) + ' neutrons · half-life: <b>' + c[4] + '</b></div>' + (c[5] ? '<div class="cnote">' + c[5] + '</div>' : '');
        if (!c[3]) {
          var na = 0, nb = 0; path.slice(0, -1).forEach(function (k) { if (CH[k][3] === 'a') na++; else nb++; });
          pk.innerHTML = '<div class="cnow" style="border:2px solid #f5c537"><b style="font-size:18px">🎉 You reached stable lead-206!</b><br>' + na + ' alpha + ' + nb + ' beta decays. Your picks matched nature <b>' + matched + ' of ' + (na + nb) + '</b> times.<br>Check: 238 − ' + na + ' × 4 = <b>' + (238 - na * 4) + '</b> · 92 − ' + na + ' × 2 + ' + nb + ' = <b>' + (92 - na * 2 + nb) + '</b></div>';
          if (path.length > 2) C.confetti(); draw(); return;
        }
        if (pick && math) {
          pk.innerHTML = '<div>Nature does <b>' + (pick === 'a' ? 'alpha' : 'beta') + ' decay</b>. What is the new isotope?</div><div class="cmath">mass number <input id="cA" inputmode="numeric"> atomic number <input id="cZ" inputmode="numeric"><button class="btn primary" id="cCk">Check Answer</button></div>';
          var ck = function () {
            var A2 = pick === 'a' ? c[2] - 4 : c[2], Z2 = pick === 'a' ? c[1] - 2 : c[1] + 1, va = +stage.querySelector('#cA').value, vz = +stage.querySelector('#cZ').value;
            if (va === A2 && vz === Z2) { msg.innerHTML = rv + ' <b>✓ ' + A2 + ' and ' + Z2 + '.</b>'; go(); } else msg.innerHTML = rv + '<br><b>Not quite.</b> ' + (pick === 'a' ? 'Alpha takes away 4 from the mass number and 2 from the atomic number.' : 'Beta keeps the same mass number and adds 1 to the atomic number.');
          };
          stage.querySelector('#cCk').onclick = ck; stage.querySelector('#cZ').onkeydown = function (e) { if (e.key === 'Enter') ck(); };
          setTimeout(function () { var x = stage.querySelector('#cA'); if (x) x.focus(); }, 30);
          draw(pick); return;
        }
        pk.innerHTML = '<button class="a" data-p="a">α Alpha decay<small>throws out 2 protons + 2 neutrons ↙</small></button><button class="b" data-p="b">β Beta decay<small>a neutron turns into a proton ↘</small></button>';
        pk.querySelectorAll('button').forEach(function (b) {
          b.onmouseenter = b.onfocus = function () { draw(b.dataset.p); };
          b.onmouseleave = b.onblur = function () { draw(); };
          b.onclick = function () { reveal(b.dataset.p); if (math) paint(); else go(); };
        });
        draw();
      }
      function reveal(p) {
        var c = CH[at], nat = c[3], same = p === nat; if (same) matched++; pick = nat;
        msg.innerHTML = rv = (same ? '✅ <b>Matches nature!</b> ' : '🔁 <b>In nature, ' + nm(c[0]).toLowerCase() + '-' + c[2] + ' gives off a ' + (nat === 'a' ? 'alpha' : 'beta') + ' particle</b> instead. ') +
          (nat === 'a' ? (c[1] > 83 ? 'It has more than 83 protons, so it sheds a whole alpha particle.' : 'Alpha makes it smaller.') : 'It has too many neutrons, so a neutron turns into a proton.');
      }
      function go() {
        var c = CH[at], nat = c[3], nx = CH[at + 1];
        var li = document.createElement('li'); li.innerHTML = iso(c[0], c[2], c[1]) + ' → ' + iso(nx[0], nx[2], nx[1]) + ' + ' + (nat === 'a' ? PA : PB); eq.appendChild(li);
        pick = null; anim = { from: at, t: 0 }; at++; path.push(at);
        var t0 = performance.now();
        (function step(t) { if (!chEl.isConnected) return; anim.t = (t - t0) / 700; if (anim.t >= 1) { anim = null; paint(); return; } chEl.innerHTML = chart(); raf = requestAnimationFrame(step); })(t0);
        pk.innerHTML = '';
      }
      paint();
    }
  };
  C._cl = { CH: CH };
})();
