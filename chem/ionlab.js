/* asl.cool/chem: Electron Lab, a hands-on lab (Unit 4.2). Students DRAG electrons (or tap them, or use the buttons).
   One atom: pull outer electrons off into the Spare electrons box, or drag spares onto the atom. The symbol, charge,
   name and "outer ring full?" update live, and it says when this is the ion the element really makes.
   Two atoms: a metal and a nonmetal side by side; drag electrons from one to the other. When both outer rings are
   full, the + ion and − ion slide together: an ionic bond. Elements 1–20 only, so every ring can be drawn.
   Same ring look as C.bohr (2 spots on the first ring, 8 on the others, one per side first). Red + / blue −. */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb', IDE = { H: 'hydride', N: 'nitride', O: 'oxide', F: 'fluoride', P: 'phosphide', S: 'sulfide', Cl: 'chloride' };
  var PAIRS = [['Na', 'Cl'], ['K', 'F'], ['Li', 'F'], ['Mg', 'O'], ['Ca', 'O'], ['Mg', 'S'], ['Ca', 'S'], ['Na', 'F'], ['K', 'Cl'], ['Li', 'Cl']];
  function shellsOf(n) { var caps = [2, 8, 8, 8], out = []; for (var i = 0; n > 0; i++) { var k = Math.min(n, caps[i]); out.push(k); n -= k; } return out; }
  function el(z) { return C.PT[z - 1]; }
  function lname(z) { return el(z).n.toLowerCase(); }
  /* the electron count of the ion this element usually makes (null = it shares instead) */
  function usual(z) {
    if (z === 2 || z === 10 || z === 18) return z;
    if (z === 1) return 0;
    var v = shellsOf(z).pop();
    if ([5, 6, 14].indexOf(z) >= 0) return null;
    return v <= 3 ? z - v : z + 8 - v;
  }
  function full(e) { var s = shellsOf(e); return e === 0 || (s.length === 1 ? s[0] === 2 : s[s.length - 1] === 8); }
  function qsym(z, e) { var q = z - e; return el(z).s + (q ? '<sup>' + C.chargeTxt(q) + '</sup>' : ''); }
  function ionName(z, e) { var q = z - e; if (!q) return lname(z) + ' atom'; if (q > 0) return lname(z) + ' ion'; return (IDE[el(z).s] || lname(z)) + ' ion'; }
  var NOBLE = { 2: 'helium', 10: 'neon', 18: 'argon' };
  var RING0 = 38, RGAP = 30;
  function rOf(i) { return RING0 + RGAP * i; }
  function spots(i) {
    var rr = rOf(i), out = [];
    if (i === 0) return [-Math.PI / 2, Math.PI / 2];
    var off = Math.min(0.3, 10 / rr); [0, 1].forEach(function (half) { for (var j = 0; j < 4; j++) out.push(-Math.PI / 2 + j * Math.PI / 2 + (half ? off : -off)); });
    return out;
  }
  function eBall(x, y, r) { r = r || 8; return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + BLUE + '" stroke="#bfdbfe" stroke-width="1.2"/><text x="' + x.toFixed(1) + '" y="' + (y + r * 0.45).toFixed(1) + '" text-anchor="middle" font-size="' + (r * 1.6) + '" font-weight="900" fill="#fff" pointer-events="none">−</text>'; }
  /* draws one atom; returns svg + the list of outer-electron positions */
  function atom(z, e, cx, cy, hideOne) {
    var sh = shellsOf(e), h = '', outerPos = [], nR = Math.max(sh.length, 1), q = z - e;
    for (var i = 0; i < nR; i++) {
      var rr = rOf(i), outer = i === sh.length - 1;
      h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="' + (outer ? 2.5 : 1.2) + '" stroke-dasharray="3 4"/>';
      spots(i).forEach(function (a, k) {
        var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        if (k < (sh[i] || 0)) { if (outer) { outerPos.push([x, y]); if (hideOne && k === sh[i] - 1) return; } h += eBall(x, y); }
        else h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="8" fill="rgba(18,20,42,.6)" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="1.2" stroke-dasharray="2 1.6"/>';
      });
    }
    h += '<circle cx="' + cx + '" cy="' + cy + '" r="19" fill="' + RED + '" stroke="#fecaca" stroke-width="1.5"/><text x="' + cx + '" y="' + (cy - 1) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">' + el(z).s + '</text><text x="' + cx + '" y="' + (cy + 11) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#fee2e2">+' + z + '</text>';
    if (q) { var bx = cx + rOf(nR - 1) * 0.72 + 6, by = cy - rOf(nR - 1) * 0.72 - 6; h += '<circle cx="' + bx + '" cy="' + by + '" r="15" fill="' + (q > 0 ? RED : BLUE) + '" stroke="#fff" stroke-width="2"/><text x="' + bx + '" y="' + (by + 5) + '" text-anchor="middle" font-size="' + (Math.abs(q) > 1 ? 13 : 16) + '" font-weight="900" fill="#fff">' + C.chargeTxt(q) + '</text>'; }
    return { svg: h, outer: outerPos, r: rOf(nR - 1) };
  }
  var CSS = '<style>.ilab svg{width:100%;height:auto;display:block;touch-action:none;user-select:none}.ilab .ibox{max-width:640px;margin:0 auto}.irow{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px;margin-top:8px}.irow>div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:8px;text-align:center}.irow b{display:block;font-size:20px}.irow small{color:#a4aaca}' +
    '.istat{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:8px;min-height:38px}.istat.good{border-color:#22c55e}.isel{font-size:16px;padding:6px 8px;border-radius:8px;background:var(--card2);color:inherit;border:1px solid var(--line)}</style>';
  var mode = 'one', zA = 11, eA = 11, zB = 17, eB = 17, pair = 0, moves = 0, raf = 0;
  C.LAB_ION = {
    id: 'ionlab', title: 'Electron Lab', icon: '🧲', unit: [4], lab: true,
    blurb: 'Drag electrons on and off atoms. Watch the charge change, find the ion each element really makes, then pass electrons between two atoms to make an ionic bond.',
    page: function (stage) {
      cancelAnimationFrame(raf); moves = 0;
      var opts = C.PT.slice(0, 20).map(function (x) { return '<option value="' + x.z + '">' + x.z + ' · ' + x.n + ' (' + x.s + ')</option>'; }).join('');
      stage.innerHTML = CSS + '<div class="card ilab"><div class="levelhead"><a class="back" href="#/unit/4">↩ Return to Unit 4</a><h2>🧲 Electron Lab</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="iMode"><button class="chipbtn" data-v="one">⚛️ One atom</button><button class="chipbtn" data-v="two">🤝 Two atoms (ionic bond)</button></div>' +
        '<div class="chips" id="iPick" style="margin-top:8px"></div>' +
        '<div class="ibox" id="iSvg" style="margin-top:6px"></div><div class="actions left" id="iBtns"></div><div class="istat" id="iStat" aria-live="polite"></div><div class="irow" id="iRead"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: electrons and ions</summary><ul><li>Protons (red, +) never change. Only electrons (blue, −) move.</li><li>Charge = protons − electrons. Take electrons away → <b style="color:#f87171">positive</b>. Add electrons → <b style="color:#60a5fa">negative</b>.</li><li>Atoms are most stable with a full outer ring (8, or 2 for the first ring), like a noble gas.</li><li>Metals (1–3 outer electrons) lose them. Nonmetals (5–7) gain a few. Atoms take the shorter way.</li><li>Positive ions keep the name (sodium ion). Negative ions end in -ide (chloride).</li><li>A metal gives electrons to a nonmetal → a + ion and a − ion → they attract: an <b>ionic bond</b>.</li></ul></details>';
      var box = stage.querySelector('#iSvg'), pk = stage.querySelector('#iPick'), bt = stage.querySelector('#iBtns'), st = stage.querySelector('#iStat'), rd = stage.querySelector('#iRead');
      var drag = null, fly = null, bond = 0, bondT = 0, layout = {};
      stage.querySelectorAll('#iMode .chipbtn').forEach(function (b) { b.onclick = function () { mode = b.dataset.v; setup(); }; });
      function setup() {
        stage.querySelectorAll('#iMode .chipbtn').forEach(function (b) { b.classList.toggle('on', b.dataset.v === mode); });
        drag = fly = null; bond = 0; moves = 0;
        if (mode === 'one') {
          pk.innerHTML = '<label>Element: <select class="isel" id="iEl">' + opts + '</select></label><button class="chipbtn" id="iRand">🎲 Surprise me</button>';
          var s = pk.querySelector('#iEl'); s.value = zA; eA = zA;
          s.onchange = function () { zA = +s.value; eA = zA; moves = 0; paint(); };
          pk.querySelector('#iRand').onclick = function () { var z; do { z = 1 + Math.floor(Math.random() * 20); } while (z === zA); zA = z; s.value = z; eA = z; moves = 0; paint(); };
          bt.innerHTML = '<button class="btn" id="iRm">➖ Take one away</button><button class="btn" id="iAdd">➕ Add one</button><button class="btn small" id="iRs">↺ Back to the atom</button>';
          bt.querySelector('#iRm').onclick = function () { move('A', 'bin'); };
          bt.querySelector('#iAdd').onclick = function () { move('bin', 'A'); };
          bt.querySelector('#iRs').onclick = function () { eA = zA; moves = 0; paint(); };
        } else {
          pk.innerHTML = PAIRS.map(function (p, i) { return '<button class="chipbtn' + (i === pair ? ' on' : '') + '" data-v="' + i + '">' + p[0] + ' + ' + p[1] + '</button>'; }).join('');
          pk.querySelectorAll('.chipbtn').forEach(function (b) { b.onclick = function () { pair = +b.dataset.v; setup(); }; });
          var P = PAIRS[pair]; zA = C.ptBy[P[0]].z; zB = C.ptBy[P[1]].z; eA = zA; eB = zB;
          bt.innerHTML = '<button class="btn" id="iAB">' + P[0] + ' → ' + P[1] + ' (pass one)</button><button class="btn" id="iBA">' + P[1] + ' → ' + P[0] + '</button><button class="btn small" id="iRs">↺ Start over</button>';
          bt.querySelector('#iAB').onclick = function () { move('A', 'B'); };
          bt.querySelector('#iBA').onclick = function () { move('B', 'A'); };
          bt.querySelector('#iRs').onclick = function () { setup(); };
        }
        paint();
      }
      function geo() {
        if (mode === 'one') return { A: [175, 150], bin: [395, 55, 165, 190] };
        var want = rOf(shellsOf(eA).length - 1) + rOf(shellsOf(eB).length - 1) + 30, sep = bond ? (260 - want) * bond : 0;
        return { A: [150 + sep * 0.5, 150], B: [410 - sep * 0.5, 150] };
      }
      function cnt(w) { return w === 'A' ? eA : w === 'B' ? eB : 99; }
      function zOf(w) { return w === 'A' ? zA : zB; }
      function canGive(w) { return w === 'bin' || cnt(w) > 0; }
      function canTake(w) { return w === 'bin' || cnt(w) < Math.min(20, zOf(w) + 4); }
      function move(from, to) {
        if (fly || bond) return;
        if (!canGive(from)) { st.innerHTML = 'There are no electrons left to take!'; return; }
        if (!canTake(to)) { st.innerHTML = 'That is plenty of extra electrons. Real atoms would push more away.'; return; }
        var g = geo(), L = draw(true);
        var src = from === 'bin' ? [g.bin[0] + g.bin[2] / 2, g.bin[1] + g.bin[3] / 2] : L[from].outer[L[from].outer.length - 1];
        if (from !== 'bin') { if (from === 'A') eA--; else eB--; }
        fly = { x: src[0], y: src[1], to: to, t0: performance.now(), sx: src[0], sy: src[1] };
        anim();
      }
      function land(to) {
        if (to === 'A') eA++; else if (to === 'B') eB++;
        moves++; fly = null;
        if (mode === 'two' && full(eA) && full(eB) && eA !== zA) { bond = 0.001; bondT = performance.now(); anim(); }
        paint();
      }
      function target(to) { var g = geo(); if (to === 'bin') return [g.bin[0] + g.bin[2] / 2, g.bin[1] + g.bin[3] / 2]; var c = g[to], L = layout[to], n = shellsOf(cnt(to) + 1), i = n.length - 1, a = spots(i)[n[i] - 1]; return [c[0] + Math.cos(a) * rOf(i), c[1] + Math.sin(a) * rOf(i)]; }
      function anim() {
        cancelAnimationFrame(raf);
        (function step(t) {
          if (!box.isConnected) return;
          var again = false;
          if (fly && !fly.drag) { var f = Math.min(1, (t - fly.t0) / 420), tg = target(fly.to); fly.x = fly.sx + (tg[0] - fly.sx) * f; fly.y = fly.sy + (tg[1] - fly.sy) * f - Math.sin(f * Math.PI) * 40; if (f >= 1) { land(fly.to); } else again = true; }
          if (bond && bond < 1) { bond = Math.max(0.001, Math.min(1, (t - bondT) / 900)); again = true; if (bond === 1) paint(); }
          draw(); if (again) raf = requestAnimationFrame(step);
        })(performance.now());
      }
      function draw(quiet) {
        var g = geo(), h = '', L = {};
        if (mode === 'one') {
          var b = g.bin; h += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="14" fill="#151833" stroke="#60a5fa" stroke-width="2" stroke-dasharray="6 4"/><text x="' + (b[0] + b[2] / 2) + '" y="' + (b[1] - 8) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#bfdbfe">Spare electrons</text>';
          for (var i = 0; i < 12; i++) h += eBall(b[0] + 30 + (i % 4) * 35, b[1] + 35 + Math.floor(i / 4) * 42);
          h += '<text x="' + (b[0] + b[2] / 2) + '" y="' + (b[1] + b[3] + 16) + '" text-anchor="middle" font-size="10.5" fill="#a4aaca">drop extra electrons here</text>';
          L.A = atom(zA, eA, g.A[0], g.A[1]); h += L.A.svg;
        } else {
          L.A = atom(zA, eA, g.A[0], g.A[1]); L.B = atom(zB, eB, g.B[0], g.B[1]);
          h += L.A.svg + L.B.svg;
          if (bond >= 1) h += '<text x="280" y="306" text-anchor="middle" font-size="15" font-weight="900" fill="#f5c537">+ and − attract: ionic bond!</text>';
          else h += '<text x="280" y="306" text-anchor="middle" font-size="10.5" fill="#a4aaca">drag an outer electron from one atom onto the other</text>';
        }
        if (fly) h += eBall(fly.x, fly.y, 10);
        layout = L;
        if (!quiet) box.innerHTML = '<svg viewBox="0 0 580 312" role="img" aria-label="electron lab">' + h + '</svg>';
        return L;
      }
      function readOne(z, e) {
        var q = z - e, sh = shellsOf(e);
        return '<div><small>Symbol</small><b>' + qsym(z, e) + '</b></div><div><small>Protons / electrons</small><b><span style="color:#f87171">' + z + '</span> / <span style="color:#60a5fa">' + e + '</span></b></div><div><small>Charge</small><b style="color:' + (q > 0 ? '#f87171' : q < 0 ? '#60a5fa' : 'inherit') + '">' + (q ? (q > 0 ? '+' : '−') + Math.abs(q) : '0') + '</b></div><div><small>Name</small><b style="font-size:16px">' + ionName(z, e) + '</b></div>' +
          '<div><small>Rings</small><b style="font-size:16px">' + (sh.join(', ') || 'none') + (full(e) && e ? ' ✓ full' : '') + '</b></div>';
      }
      function paint() {
        draw();
        if (mode === 'one') {
          var q = zA - eA, u = usual(zA), nm = lname(zA), msg, good = false;
          rd.innerHTML = readOne(zA, eA);
          if (u === null && eA === zA) msg = nm.charAt(0).toUpperCase() + nm.slice(1) + ' has ' + shellsOf(zA).pop() + ' outer electrons, about halfway to 8. Atoms like this usually <b>share</b> electrons instead of making ions. Try moving some anyway!';
          else if (NOBLE[zA] && eA === zA) { msg = '✨ ' + nm.charAt(0).toUpperCase() + nm.slice(1) + ' is a noble gas: its outer ring is already full, so it doesn’t make ions.'; good = true; }
          else if (!q) msg = 'A neutral atom: ' + zA + ' protons and ' + zA + ' electrons, so the charge is 0. Drag an outer electron to the box, or drag a spare onto the atom.';
          else if (eA === u && eA === 0) { msg = '⭐ <b>H<sup>+</sup> is the ion hydrogen usually makes:</b> it lost its only electron, so it is just a bare proton!'; good = true; }
          else if (eA === u) { msg = '⭐ <b>' + qsym(zA, eA) + ' is the ion ' + nm + ' really makes!</b> ' + (q > 0 ? 'It lost ' + q : 'It gained ' + (-q)) + ', the shorter way to a full outer ring' + (NOBLE[eA] ? ': the same electrons as <b>' + NOBLE[eA] + '</b>' : '') + '.'; good = true; }
          else if (full(eA)) msg = 'The outer ring is full, but it took ' + Math.abs(q) + ' electrons. Real ' + nm + ' takes the shorter way' + (u !== null ? ': ' + qsym(zA, u) : '') + '.';
          else msg = (q > 0 ? 'Fewer electrons than protons → <b style="color:#f87171">positive</b>.' : 'More electrons than protons → <b style="color:#60a5fa">negative</b>.') + ' The outer ring isn’t full yet.';
          st.innerHTML = msg; st.classList.toggle('good', good);
        } else {
          var sA = el(zA).s, sB = el(zB).s, k = zA - eA;
          rd.innerHTML = '<div><small>' + lname(zA) + '</small><b>' + qsym(zA, eA) + '</b></div><div><small>' + lname(zB) + '</small><b>' + qsym(zB, eB) + '</b></div><div><small>Electrons passed</small><b>' + (eB - zB) + '</b></div>';
          if (bond >= 1) { st.innerHTML = '🎉 <b>' + sA + ' gave ' + k + ' electron' + (k > 1 ? 's' : '') + ' to ' + sB + '.</b> Now ' + qsym(zA, eA) + ' and ' + qsym(zB, eB) + ' both have full outer rings. Opposite charges attract, so they stick together: <b>' + sA + sB + '</b>, an ionic compound (' + ionName(zA, eA).replace(' ion', '') + ' ' + ionName(zB, eB).replace(' ion', '') + ').'; st.classList.add('good'); C.confetti(); }
          else if (eA > zA) { st.innerHTML = 'Hmm, ' + lname(zB) + ' holds its electrons tightly: it wants MORE, not fewer. Try passing from ' + sA + ' to ' + sB + '.'; st.classList.remove('good'); }
          else if (eA === zA) { st.innerHTML = sA + ' is a metal with ' + shellsOf(zA).pop() + ' outer electron' + (shellsOf(zA).pop() > 1 ? 's' : '') + '. ' + sB + ' is a nonmetal with ' + shellsOf(zB).pop() + '. Who should give, and who should take?'; st.classList.remove('good'); }
          else { st.innerHTML = 'Passed ' + k + '. ' + (full(eA) ? sA + '’s outer ring is full now.' : sA + ' still has electrons on its outer ring.') + ' ' + (full(eB) ? sB + ' is full.' : sB + ' needs ' + (8 - shellsOf(eB).pop()) + ' more.') + (eB - zB > 8 - shellsOf(zB).pop() ? ' Too many for ' + sB + ': it is past full and started a new ring!' : '') + (k > shellsOf(zA).pop() ? ' ' + sA + ' already gave away its whole outer ring. Taking more breaks a full ring!' : ''); st.classList.remove('good'); }
        }
      }
      function pt(e) { var s = box.querySelector('svg').getBoundingClientRect(); return [(e.clientX - s.left) / s.width * 580, (e.clientY - s.top) / s.height * 312]; }
      function hitAtom(p) { var g = geo(), w = null; ['A', 'B'].forEach(function (k) { if (g[k] && layout[k] && Math.hypot(p[0] - g[k][0], p[1] - g[k][1]) < layout[k].r + 22) w = k; }); if (mode === 'one') { var b = g.bin; if (p[0] > b[0] - 10 && p[0] < b[0] + b[2] + 10 && p[1] > b[1] - 10 && p[1] < b[1] + b[3] + 10) w = 'bin'; } return w; }
      box.addEventListener('pointerdown', function (e) {
        if (fly || bond) return; var p = pt(e), from = null;
        ['A', 'B'].forEach(function (k) { if (layout[k]) layout[k].outer.forEach(function (o) { if (Math.hypot(p[0] - o[0], p[1] - o[1]) < 17) from = k; }); });
        if (!from && hitAtom(p) === 'bin') from = 'bin';
        if (!from) return;
        e.preventDefault(); drag = { from: from, x0: p[0], y0: p[1] };
        if (from !== 'bin') { if (from === 'A') eA--; else eB--; }
        fly = { x: p[0], y: p[1], drag: true }; draw();
        try { box.setPointerCapture(e.pointerId); } catch (er) {}
      });
      box.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e); fly.x = p[0]; fly.y = p[1]; draw(); });
      box.addEventListener('pointerup', function (e) {
        if (!drag) return; var p = pt(e), to = hitAtom(p), from = drag.from, tap = Math.hypot(p[0] - drag.x0, p[1] - drag.y0) < 6; drag = null;
        if (tap) to = from === 'bin' ? 'A' : mode === 'one' ? 'bin' : (from === 'A' ? 'B' : 'A');
        if (!to || to === from) { fly = null; if (from === 'A') eA++; else if (from === 'B') eB++; paint(); return; }
        if (!canTake(to)) { fly = null; if (from === 'A') eA++; else if (from === 'B') eB++; paint(); st.innerHTML = 'That is plenty of extra electrons. Real atoms would push more away.'; return; }
        if (tap) { fly.drag = false; fly.sx = fly.x; fly.sy = fly.y; fly.to = to; fly.t0 = performance.now(); anim(); }
        else land(to);
      });
      setup();
    }
  };
  C._il = { usual: usual, shellsOf: shellsOf, full: full, ionName: ionName };
})();
