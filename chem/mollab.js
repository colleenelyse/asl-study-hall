/* asl.cool/chem: Molecule Builder, a hands-on lab (Unit 6: covalent bonds, shapes, polarity). Pick a center atom
   (C, Si, N, P, O, S), then drag H, F, Cl or Br onto its single (unpaired) electrons; each drop makes a shared pair
   (a bond line). Tap an attached atom to take it off. A 3D ball-and-stick model next to it turns slowly and grows as
   you build: every center has 4 electron groups (bonds, lone pairs, open electrons), so the shape comes from the
   tetrahedral directions. When every electron is paired: formula, name, shape, angle, and polar or not, with
   bond-pull arrows. Single bonds only (double bonds are in the Lewis Structures activity). */
(function () {
  'use strict';
  var C = window.Chem;
  var CEN = { C: [4, 'carbon'], Si: [4, 'silicon'], N: [5, 'nitrogen'], P: [5, 'phosphorus'], O: [6, 'oxygen'], S: [6, 'sulfur'] };
  var OUT = { H: 'hydrogen', F: 'fluorine', Cl: 'chlorine', Br: 'bromine' };
  var IDE = { F: 'fluoride', Cl: 'chloride', Br: 'bromide' };
  var PRE = ['', 'mono', 'di', 'tri', 'tetra'];
  var KNOWN = { CH4: 'methane', SiH4: 'silane', NH3: 'ammonia', PH3: 'phosphine', H2O: 'water', H2S: 'hydrogen sulfide', CH3Cl: 'chloromethane', CH2Cl2: 'dichloromethane', CHCl3: 'chloroform',
    CH3F: 'fluoromethane', CH3Br: 'bromomethane', NH2Cl: 'chloramine', HOCl: 'hypochlorous acid', HOF: 'hypofluorous acid', HOBr: 'hypobromous acid', OCl2: 'dichlorine monoxide (usually written Cl₂O)', CHF3: 'fluoroform', CHBr3: 'bromoform' };
  /* 4 tetrahedral directions; slot i on the flat Lewis picture: 0 up, 1 right, 2 down, 3 left */
  var S3 = 1 / Math.sqrt(3), TET = [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]];
  var FLAT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  var cen = 'C', att = [null, null, null, null], lpSides = [], rotY = 0.6, rotX = -0.35, raf = 0, dragging = null, spin = true;
  /* where the center's electrons sit: lone pairs first on the top/left sides, singles on the rest */
  function layout() {
    var v = CEN[cen][0], lp = Math.max(0, v - 4), order = [0, 3, 1, 2];
    lpSides = order.slice(0, lp);
  }
  function openSlots() { return [0, 1, 2, 3].filter(function (i) { return lpSides.indexOf(i) < 0 && !att[i]; }); }
  function bonds() { return att.filter(Boolean).length; }
  function done() { return openSlots().length === 0; }
  function formula() {
    var h = 0, x = {}; att.forEach(function (a) { if (!a) return; if (a === 'H') h++; else x[a] = (x[a] || 0) + 1; });
    var xs = Object.keys(x).sort().map(function (k) { return k + (x[k] > 1 ? x[k] : ''); }).join('');
    var hs = h ? 'H' + (h > 1 ? h : '') : '';
    if (cen === 'O' || cen === 'S') return h === 1 && xs ? 'H' + cen + xs : hs + cen + xs;
    return cen + hs + xs;
  }
  function name(f) {
    if (KNOWN[f]) return KNOWN[f];
    var h = att.filter(function (a) { return a === 'H'; }).length, xs = att.filter(function (a) { return a && a !== 'H'; }), kinds = xs.filter(function (a, i) { return xs.indexOf(a) === i; });
    if (!h && kinds.length === 1) { var p = PRE[xs.length], w = IDE[kinds[0]]; return CEN[cen][1] + ' ' + (p === 'tetra' && /^o/.test(w) ? 'tetr' : p) + w; }
    return null;
  }
  function shape() { var n = bonds() + openSlots().length, lp = lpSides.length; return lp === 0 ? 'tetrahedral' : lp === 1 ? 'trigonal pyramidal' : 'bent'; }
  var ANG = { tetrahedral: '109.5°', 'trigonal pyramidal': 'about 107°', bent: 'about 105°' };
  function polar() { var xs = att.filter(Boolean), same = xs.every(function (a) { return a === xs[0]; }); return lpSides.length > 0 || !same; }
  function en(s) { return C.ptBy[s].en; }
  /* ---------- the flat Lewis picture ---------- */
  var LC = 150, LR = 70;
  function dots(x, y, d, col) { var px = -d[1] * 6, py = d[0] * 6; return '<circle cx="' + (x + px) + '" cy="' + (y + py) + '" r="3.6" fill="' + col + '"/><circle cx="' + (x - px) + '" cy="' + (y - py) + '" r="3.6" fill="' + col + '"/>'; }
  function outerLP(x, y, d) { var h = '', sides = [d, [-d[1], d[0]], [d[1], -d[0]]]; sides.forEach(function (s) { h += dots(x + s[0] * 28, y + s[1] * 28, s, '#f5c537'); }); return h; }
  function flat(ghost) {
    var h = '<circle cx="' + LC + '" cy="' + LC + '" r="' + (LR + 34) + '" fill="rgba(166,133,242,.06)" stroke="#a685f2" stroke-dasharray="4 6"/>';
    [0, 1, 2, 3].forEach(function (i) {
      var d = FLAT[i], x = LC + d[0] * 26, y = LC + d[1] * 26;
      if (lpSides.indexOf(i) >= 0) { h += dots(x, y, d, '#f5c537'); return; }
      if (att[i]) {
        var ax = LC + d[0] * LR, ay = LC + d[1] * LR;
        h += '<line x1="' + (LC + d[0] * 20) + '" y1="' + (LC + d[1] * 20) + '" x2="' + (ax - d[0] * 18) + '" y2="' + (ay - d[1] * 18) + '" stroke="#a685f2" stroke-width="5" stroke-linecap="round"/>' +
          '<g data-slot="' + i + '" style="cursor:pointer"><circle cx="' + ax + '" cy="' + ay + '" r="20" fill="#1d2247" stroke="#a685f2" stroke-width="2"/><text x="' + ax + '" y="' + (ay + 8) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#eef0fa">' + att[i] + '</text></g>';
        if (att[i] !== 'H') h += outerLP(ax, ay, d);
        return;
      }
      var open = ghost != null && ghost === i;
      h += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#2563eb" stroke="#bfdbfe" stroke-width="1.5"/><circle cx="' + (LC + d[0] * LR) + '" cy="' + (LC + d[1] * LR) + '" r="20" fill="none" stroke="' + (open ? '#22c55e' : '#3b4270') + '" stroke-width="2" stroke-dasharray="4 4"/>';
    });
    h += '<text x="' + LC + '" y="' + (LC + 11) + '" text-anchor="middle" font-size="32" font-weight="900" fill="#eef0fa">' + cen + '</text>';
    if (dragging) h += '<g opacity=".9"><circle cx="' + dragging.x.toFixed(1) + '" cy="' + dragging.y.toFixed(1) + '" r="20" fill="#1d2247" stroke="#22c55e" stroke-width="2"/><text x="' + dragging.x.toFixed(1) + '" y="' + (dragging.y + 8).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="900" fill="#eef0fa">' + dragging.s + '</text><circle cx="' + (dragging.x + 24).toFixed(1) + '" cy="' + dragging.y.toFixed(1) + '" r="4" fill="#2563eb"/></g>';
    return '<svg viewBox="0 0 300 300" role="img" aria-label="Lewis picture you are building">' + h + '</svg>';
  }
  /* ---------- the 3D model ---------- */
  function rot(v) { var c = Math.cos(rotY), s = Math.sin(rotY), x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c, y = v[1]; var c2 = Math.cos(rotX), s2 = Math.sin(rotX); return [x, y * c2 - z * s2, y * s2 + z * c2]; }
  function model() {
    var cx = 130, cy = 122, L = 90, items = [], h = '', fin = done(), pol = fin && polar();
    [0, 1, 2, 3].forEach(function (i) {
      var v = rot(TET[i]), x = cx + v[0] * L, y = cy - v[1] * L, z = v[2];
      if (lpSides.indexOf(i) >= 0) items.push({ z: z * 0.6, svg: '<ellipse cx="' + (cx + v[0] * L * 0.55).toFixed(1) + '" cy="' + (cy - v[1] * L * 0.55).toFixed(1) + '" rx="' + (13 + 3 * z).toFixed(1) + '" ry="' + (22 + 4 * z).toFixed(1) + '" transform="rotate(' + (Math.atan2(-v[1], v[0]) * 180 / Math.PI + 90).toFixed(1) + ' ' + (cx + v[0] * L * 0.55).toFixed(1) + ' ' + (cy - v[1] * L * 0.55).toFixed(1) + ')" fill="rgba(245,197,55,.28)" stroke="#f5c537" stroke-dasharray="3 3"/>' });
      else if (att[i]) {
        var a = att[i], r = (a === 'H' ? 13 : a === 'F' ? 15 : 18) * (1 + 0.15 * z), stick = '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#cbd5e1" stroke-width="5"/>';
        var arr = '';
        if (fin) { var d = en(a) - en(cen), mid = 0.55, ax = cx + v[0] * L * (d > 0 ? 0.25 : 0.8), ay = cy - v[1] * L * (d > 0 ? 0.25 : 0.8), bx = cx + v[0] * L * (d > 0 ? 0.8 : 0.25), by = cy - v[1] * L * (d > 0 ? 0.8 : 0.25), w = Math.min(3.2, Math.abs(d) * 3);
          if (w > 0.5) arr = '<line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '" stroke="#f472b6" stroke-width="' + w.toFixed(1) + '" marker-end="url(#mlA)" transform="translate(' + (-v[1] * 9).toFixed(1) + ' ' + (-v[0] * 9).toFixed(1) + ')"/>'; }
        items.push({ z: z * 0.5, svg: stick + arr });
        items.push({ z: z, svg: C.ball(a, x, y, r, true) });
      } else items.push({ z: z, svg: '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + v[0] * L * 0.6).toFixed(1) + '" y2="' + (cy - v[1] * L * 0.6).toFixed(1) + '" stroke="#3b4270" stroke-width="2" stroke-dasharray="3 3"/><circle cx="' + (cx + v[0] * L * 0.6).toFixed(1) + '" cy="' + (cy - v[1] * L * 0.6).toFixed(1) + '" r="5" fill="#2563eb"/>' });
    });
    items.push({ z: 0, svg: C.ball(cen, cx, cy, 22, true) });
    items.sort(function (p, q) { return p.z - q.z; }).forEach(function (it) { h += it.svg; });
    h += '<defs><marker id="mlA" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#f472b6"/></marker></defs>';
    if (fin) h += '<text x="' + cx + '" y="248" text-anchor="middle" font-size="15" font-weight="900" fill="' + (pol ? '#f472b6' : '#86efac') + '">' + (pol ? 'POLAR' : 'NONPOLAR') + '</text>';
    return '<svg viewBox="0 0 260 256" role="img" aria-label="3D model" style="touch-action:none;cursor:grab">' + h + '</svg>';
  }
  var CSS = '<style>.mlab{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}@media (max-width:760px){.mlab{grid-template-columns:1fr}}.mlab svg{width:100%;height:auto;display:block;max-width:330px;margin:0 auto}#mlFlat svg{touch-action:none}' +
    '.mtray{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:6px}.mtray button{width:66px;height:66px;border-radius:50%;font-size:24px;font-weight:900;border:2px solid var(--line);background:#1d2247;color:#eef0fa;cursor:grab;touch-action:none;position:relative}.mtray button small{position:absolute;bottom:4px;left:0;right:0;font-size:9px;color:#a4aaca;font-weight:600}' +
    '.mres{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:10px;min-height:40px}.mres.good{border-color:#22c55e}.mcount{text-align:center;font-size:14px;color:#a4aaca;margin-top:4px}</style>';
  C.LAB_MOL = {
    id: 'mollab', title: 'Molecule Builder', icon: '🔗', unit: [6], lab: true,
    blurb: 'Pick a center atom and drag atoms onto its single electrons to share them. Watch the 3D shape grow, then find out if your molecule is polar.',
    page: function (stage) {
      cancelAnimationFrame(raf); att = [null, null, null, null]; layout(); dragging = null;
      stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/unit/6">↩ Return to Unit 6</a><h2>🔗 Molecule Builder</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="mlC">' + Object.keys(CEN).map(function (k) { return '<button class="chipbtn" data-v="' + k + '">' + k + ' · ' + CEN[k][1] + ' (' + CEN[k][0] + ' valence)</button>'; }).join('') + '</div>' +
        '<div class="mlab" style="margin-top:10px"><div><div id="mlFlat"></div><div class="mcount" id="mlCount"></div><div class="mtray" id="mlTray">' + Object.keys(OUT).map(function (k) { return '<button data-s="' + k + '" aria-label="' + OUT[k] + '">' + k + '<small>' + (k === 'H' ? '1 e⁻' : '7 e⁻') + '</small></button>'; }).join('') + '</div><div class="mcount">Drag an atom onto a blue electron (or tap it). Tap an attached atom to take it off.</div></div>' +
        '<div><div id="ml3d"></div><div class="mcount">drag the model to turn it</div></div></div><div class="mres" id="mlRes" aria-live="polite"></div><div class="actions left"><button class="btn small" id="mlClr">↺ Clear</button></div></div>' +
        '<details class="card help"><summary>Cheat sheet: building molecules</summary><ul><li>A <b>covalent bond</b> = a <b>shared pair</b> of electrons: one from each atom.</li><li>H has 1 electron to share; F, Cl and Br have 7 (one single electron + 3 lone pairs).</li><li>Center atoms: C and Si have 4 single electrons → 4 bonds. N and P: 3 bonds + 1 lone pair. O and S: 2 bonds + 2 lone pairs.</li><li>4 electron groups spread out as far as they can: <b>tetrahedral</b> (4 bonds), <b>trigonal pyramidal</b> (3 bonds + 1 lone pair), <b>bent</b> (2 bonds + 2 lone pairs).</li><li><b>Polar</b> if there are lone pairs on the center, or the outer atoms are not all the same. Same atoms all around with no lone pairs → the pulls cancel → nonpolar. (Watch out: H₂S and PH₃ have almost nonpolar bonds, but the lone pairs on the center still make them slightly polar.)</li><li>Double and triple bonds (CO₂, HCN) are in the Lewis Structures activity.</li></ul></details>';
      var fl = stage.querySelector('#mlFlat'), m3 = stage.querySelector('#ml3d'), res = stage.querySelector('#mlRes'), cnt = stage.querySelector('#mlCount');
      stage.querySelectorAll('#mlC .chipbtn').forEach(function (b) { b.onclick = function () { cen = b.dataset.v; att = [null, null, null, null]; layout(); paint(); }; });
      stage.querySelector('#mlClr').onclick = function () { att = [null, null, null, null]; paint(); };
      function nearest(x, y) { var best = null, bd = 1e9; openSlots().forEach(function (i) { var d = Math.hypot(x - (LC + FLAT[i][0] * LR), y - (LC + FLAT[i][1] * LR)); if (d < bd) { bd = d; best = i; } }); return bd < 70 || Math.hypot(x - LC, y - LC) < 60 ? best : null; }
      function attach(s, i) {
        if (i == null) { var o = openSlots(); if (!o.length) { msg('Every electron on ' + cen + ' is already shared. Tap an atom to take it off first.'); return; } i = o[0]; }
        att[i] = s; paint();
      }
      function msg(t, good) { res.innerHTML = t; res.classList.toggle('good', !!good); }
      function paint() {
        stage.querySelectorAll('#mlC .chipbtn').forEach(function (b) { b.classList.toggle('on', b.dataset.v === cen); });
        fl.innerHTML = flat(dragging ? nearest(dragging.x, dragging.y) : null);
        fl.querySelectorAll('[data-slot]').forEach(function (g) { g.onclick = function () { att[+g.dataset.slot] = null; paint(); }; });
        var b = bonds(), o = openSlots().length, lp = lpSides.length;
        cnt.innerHTML = '<b>' + cen + '</b> has <b>' + (2 * b + 2 * lp + o) + '</b> of 8 electrons around it' + (o ? ' · ' + o + ' single electron' + (o > 1 ? 's' : '') + ' left to share' : ' ✓ full octet');
        if (done()) {
          var f = formula(), nm = name(f), sh = shape(), pol = polar(), xs = att.filter(Boolean), same = xs.every(function (a) { return a === xs[0]; });
          msg('🎉 <b>' + C.fmt(f) + '</b>' + (nm ? ' = <b>' + nm + '</b>' : '') + '. Every atom has a full outer shell (H has 2).<br>Shape: <b>' + sh + '</b> (' + b + ' bond' + (b > 1 ? 's' : '') + (lp ? ' + ' + lp + ' lone pair' + (lp > 1 ? 's' : '') : '') + '), angle ' + ANG[sh] + '.<br>' +
            (pol ? '<b style="color:#f472b6">Polar</b>: ' + (lp ? 'the lone pair' + (lp > 1 ? 's' : '') + ' on ' + cen + ' push' + (lp > 1 ? '' : 'es') + ' the bonds to one side, so the pulls don’t cancel.' : 'the outer atoms are not all the same, so their pulls don’t cancel.') : '<b style="color:#86efac">Nonpolar</b>: the same atom on every side, pulling equally in a balanced shape, so the pulls cancel.') + ' Pink arrows point toward the atom that pulls harder (higher electronegativity).', true);
        } else msg(b ? 'Keep going: ' + cen + ' still has ' + openSlots().length + ' single electron' + (openSlots().length > 1 ? 's' : '') + ' to share.' : 'Each blue dot on ' + cen + ' is a single electron that wants a partner. Drag an atom onto it.');
      }
      /* drag from the tray */
      function pt(e) { var s = fl.querySelector('svg').getBoundingClientRect(); return [(e.clientX - s.left) / s.width * 300, (e.clientY - s.top) / s.height * 300]; }
      stage.querySelectorAll('#mlTray button').forEach(function (b) {
        b.addEventListener('click', function (e) { if (e.detail === 0) attach(b.dataset.s); }); /* keyboard Enter / Space adds the atom */
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); var p = pt(e); dragging = { s: b.dataset.s, x: p[0], y: p[1], x0: e.clientX, y0: e.clientY }; try { b.setPointerCapture(e.pointerId); } catch (er) {} });
        b.addEventListener('pointermove', function (e) { if (!dragging) return; var p = pt(e); dragging.x = p[0]; dragging.y = p[1]; fl.innerHTML = flat(nearest(p[0], p[1])); });
        b.addEventListener('pointerup', function (e) {
          if (!dragging) return; var d = dragging, tap = Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8; dragging = null;
          if (tap) attach(d.s); else { var i = nearest(d.x, d.y); if (i != null) attach(d.s, i); else paint(); }
        });
      });
      /* turn the model */
      var turn = null;
      m3.addEventListener('pointerdown', function (e) { turn = [e.clientX, e.clientY]; spin = false; try { m3.setPointerCapture(e.pointerId); } catch (er) {} });
      m3.addEventListener('pointermove', function (e) { if (!turn) return; rotY += (e.clientX - turn[0]) * 0.012; rotX = Math.max(-1.3, Math.min(1.3, rotX + (e.clientY - turn[1]) * 0.012)); turn = [e.clientX, e.clientY]; });
      m3.addEventListener('pointerup', function () { turn = null; });
      (function loop() { if (!m3.isConnected) return; if (spin) rotY += 0.008; m3.innerHTML = model(); raf = requestAnimationFrame(loop); })();
      paint();
    }
  };
  C._ml = { formula: formula, name: name, set: function (c, a) { cen = c; layout(); att = a.slice(); }, polar: polar, shape: shape };
})();
