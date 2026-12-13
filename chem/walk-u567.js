/* asl.cool/chem: "Watch it step by step" walkthroughs for Unit 5 (Matter and Changes), Unit 6 (Covalent bonding) and
   Unit 7 (Ionic and Metallic). Player and helpers: walk.js. Each one uses its OWN example substances, so it never gives
   away the student's own problem. Plain ids (one per skill) plus 'skill:mode' ids for the activities' mode chips. */
(function () {
  var C = window.Chem; if (!C || !C.walk) return;
  var W = C.wd, K = C.WC;
  var GOOD = K.good, BAD = K.bad, Y = K.yellow, BL = K.blue, PU = K.purple, INK = K.ink, MU = K.mute, LN = K.line;
  var POS = '#dc2626', NEG = '#2563eb', SEA = '#60a5fa';

  /* ---------- small shared pieces ---------- */
  function t(x, y, s, o) { return W.t(x, y, s, o); }
  function ball(sym, x, y, r) { return C.ball(sym, x, y, r || (sym === 'H' ? 16 : 18), true); }
  function grp(inner, cls, delay) { return '<g' + (cls ? ' class="' + cls + '"' : '') + (delay ? ' style="animation-delay:' + delay + 's"' : '') + '>' + inner + '</g>'; }
  /* fade in at a time (SMIL), or just show it */
  function later(inner, begin, now) { if (!now) return inner; return '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="' + begin + 's" dur=".4s" fill="freeze"/>' + inner + '</g>'; }
  /* fade out at a time */
  function fadeOut(inner, begin, now) { if (!now) return ''; return '<g><animate attributeName="opacity" from="1" to="0" begin="' + begin + 's" dur=".4s" fill="freeze"/>' + inner + '</g>'; }
  /* a small looping wobble (particles are always moving) */
  function jig(inner, i, amp) {
    var a = amp || 2.5, d = (1.3 + (i % 5) * 0.21).toFixed(2), s = i % 2 ? -1 : 1;
    return '<g><animateTransform attributeName="transform" type="translate" values="0 0;' + (a * s) + ' ' + (-a) + ';' + (-a * s) + ' ' + a + ';0 0" dur="' + d + 's" repeatCount="indefinite"/>' + inner + '</g>';
  }
  /* an electron moving from one spot to another (now), or sitting at the end */
  function hop(x1, y1, x2, y2, now, begin, dur, col) {
    if (!now) return W.e(x2, y2, { c: col });
    var d = (dur || 1) + 's';
    return '<circle cx="' + x1 + '" cy="' + y1 + '" r="6" fill="' + (col || Y) + '" stroke="#12142a" stroke-width="1.5">' +
      '<animate attributeName="cx" from="' + x1 + '" to="' + x2 + '" begin="' + begin + 's" dur="' + d + '" fill="freeze"/>' +
      '<animate attributeName="cy" from="' + y1 + '" to="' + y2 + '" begin="' + begin + 's" dur="' + d + '" fill="freeze"/></circle>';
  }
  /* an ion as a pill: red = positive, blue = negative (the same colors as the rest of the site) */
  function pill(x, y, lab, col, w) {
    w = w || Math.max(70, lab.length * 13 + 22);
    return '<rect x="' + (x - w / 2) + '" y="' + (y - 20) + '" width="' + w + '" height="40" rx="20" fill="' + col + '" stroke="rgba(255,255,255,.35)"/>' + t(x, y + 7, lab, { size: 20, c: '#fff', w: 800 });
  }
  /* an atom with its valence electrons as spots on the yellow outer ring (filled in the same order as the site's Bohr models) */
  function spot(x, y, r, k) { var off = 0.28, a = -Math.PI / 2 + (k % 4) * Math.PI / 2 + (k < 4 ? -off : off); return [+(x + Math.cos(a) * r).toFixed(1), +(y + Math.sin(a) * r).toFixed(1)]; }
  function vring(x, y, sym, n, o) {
    o = o || {}; var r = o.r || 44, out = '<circle cx="' + x + '" cy="' + y + '" r="22" fill="#2a2f57" stroke="#94a3b8"/>' + t(x, y + 7, sym, { size: 20 }) +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + Y + '" stroke-width="2.5" stroke-dasharray="4 5"/>';
    for (var k = 0; k < 8; k++) {
      var p = spot(x, y, r, k);
      if (o.skip && o.skip.indexOf(k) >= 0) continue;
      out += k < n ? W.e(p[0], p[1]) : '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="none" stroke="' + Y + '" stroke-width="1.2" stroke-dasharray="2 2"/>';
    }
    return out;
  }
  /* a lone pair: two dots side by side, across direction d */
  function lp(x, y, d, col) { var px = -d[1] * 6, py = d[0] * 6; return '<circle cx="' + (x + px).toFixed(1) + '" cy="' + (y + py).toFixed(1) + '" r="4" fill="' + (col || Y) + '"/><circle cx="' + (x - px).toFixed(1) + '" cy="' + (y - py).toFixed(1) + '" r="4" fill="' + (col || Y) + '"/>'; }
  /* a Lewis structure in parts, so each part can come in on its own step.
     outs = [{ s: 'F', d: [1, 0], bo: 1 }], center lone pairs in directions cl (unit vectors). L = bond length. */
  function lewisParts(cx, cy, center, outs, cl, L) {
    L = L || 74; var P = { bonds: '', atoms: '', olp: '', clp: '' };
    outs.forEach(function (o) {
      var x = cx + o.d[0] * L, y = cy + o.d[1] * L, len = Math.sqrt(o.d[0] * o.d[0] + o.d[1] * o.d[1]), ux = o.d[0] / len, uy = o.d[1] / len;
      for (var j = 0; j < (o.bo || 1); j++) {
        var off = (j - ((o.bo || 1) - 1) / 2) * 8, ox = -uy * off, oy = ux * off;
        P.bonds += '<line x1="' + (cx + ux * 20 + ox).toFixed(1) + '" y1="' + (cy + uy * 20 + oy).toFixed(1) + '" x2="' + (x - ux * 20 + ox).toFixed(1) + '" y2="' + (y - uy * 20 + oy).toFixed(1) + '" stroke="' + PU + '" stroke-width="3.5" stroke-linecap="round"/>';
      }
      P.atoms += t(x.toFixed(1), (y + 10).toFixed(1), o.s, { size: 28, w: 800 });
      if (o.s !== 'H') {
        var n = (8 - 2 * (o.bo || 1)) / 2, sides = [[ux, uy], [-uy, ux], [uy, -ux]];
        for (var q = 0; q < n; q++) P.olp += lp(x + sides[q][0] * 24, y + sides[q][1] * 24, sides[q]);
      }
    });
    (cl || []).forEach(function (d) { P.clp += lp(cx + d[0] * 25, cy + d[1] * 25, d); });
    P.atoms += t(cx, cy + 10, center, { size: 28, w: 800 });
    return P;
  }
  /* question ladders (Separating Mixtures, Intermolecular Forces): rows of question → answer; hi = the lit row (-1 none, 9 all) */
  function ladder(rows, hi, o) {
    o = o || {}; var x = o.x || 14, qw = o.qw || 232, aw = o.aw || 112, y0 = o.y0 || 46, gap = o.gap || 62, out = '';
    rows.forEach(function (r, i) {
      var y = y0 + i * gap, on = hi === i || hi === 9, dim = hi >= 0 && !on;
      out += '<g opacity="' + (dim ? 0.35 : 1) + '">' + W.box(x, y, qw, 44, { c: on ? Y : LN, fill: '#1b1f3d', sw: on ? 3 : 2 }) + t(x + 10, y + 28, r[0], { size: 16, a: 'start' }) +
        W.arrow(x + qw + 4, y + 22, x + qw + 22, y + 22, { c: on ? Y : MU, sw: 2.5 }) +
        W.box(x + qw + 26, y, aw, 44, { c: on ? GOOD : LN, fill: on ? 'rgba(62,207,142,.15)' : 'none', sw: on ? 3 : 2 }) + t(x + qw + 26 + aw / 2, y + 28, r[1], { size: 17, c: on ? GOOD : INK }) + '</g>';
    });
    return out;
  }

  /* =====================================================================
     UNIT 5: MATTER SORTER
     ===================================================================== */
  var SLOTS = [[85, 92], [165, 80], [234, 104], [80, 170], [160, 160], [234, 184], [110, 238], [200, 236]];
  function br2(x, y) { return ball('Br', x - 13, y) + ball('Br', x + 13, y); }
  function so2(x, y) { return ball('O', x - 24, y + 9, 16) + ball('O', x + 24, y + 9, 16) + ball('S', x, y - 3); }
  function f2(x, y) { return ball('F', x - 12, y, 16) + ball('F', x + 12, y, 16); }
  function kr(x, y) { return ball('Kr', x, y); }
  function pbox(inner) { return '<rect x="30" y="44" width="250" height="230" rx="14" fill="#151833" stroke="#5d6390" stroke-width="3"/>' + inner; }
  function fill(fn, slots) { return slots.map(function (s, i) { return jig(fn(s[0], s[1]), i); }).join(''); }
  function mtree(step, now) {
    /* the matter flow chart. step: 0 = draw it in, else nothing extra */
    var N = { m: [320, 30, 'Matter', ''], p: [175, 112, 'Pure substance', 'one kind of particle'], x: [465, 112, 'Mixture', '2+ kinds, not bonded'],
      el: [88, 224, 'Element', 'one kind of atom'], cmp: [242, 224, 'Compound', '2+ kinds bonded'], homo: [398, 224, 'Homogeneous', 'same all through'], het: [552, 224, 'Heterogeneous', 'see the parts'] };
    var E = [['m', 'p'], ['m', 'x'], ['p', 'el'], ['p', 'cmp'], ['x', 'homo'], ['x', 'het']], h = '<g class="' + (now ? 'w-tr' : '') + '">';
    E.forEach(function (e) { var a = N[e[0]], b = N[e[1]]; h += '<line x1="' + a[0] + '" y1="' + (a[1] + (a[3] ? 25 : 18)) + '" x2="' + b[0] + '" y2="' + (b[1] - 25) + '" stroke="' + MU + '" stroke-width="2.5"/>'; });
    h += '</g>';
    Object.keys(N).forEach(function (k, i) {
      var n = N[k], w = k === 'm' ? 110 : (k === 'p' || k === 'x') ? 190 : 148, hh = n[3] ? 50 : 36;
      h += grp(W.box(n[0] - w / 2, n[1] - hh / 2, w, hh, { c: k === 'm' ? MU : (k === 'p' || k === 'x') ? Y : BL, fill: '#1b1f3d' }) +
        t(n[0], n[1] + (n[3] ? -2 : 6), n[2], { size: 18 }) + (n[3] ? t(n[0], n[1] + 18, n[3], { size: 16, c: MU, w: 600 }) : ''), now ? 'w-pop' : '', now ? (0.2 + i * 0.15).toFixed(2) : 0);
    });
    return h;
  }
  var MATTER_DRAW = { title: 'Sort matter from a particle picture', steps: [
    { cap: 'Two questions sort all matter. First, compare <b>whole particles</b> (the clusters). Here every particle is the same: <b>Br₂</b>. One kind of particle → <b>pure substance</b>.', svg: function (now) {
      return grp(pbox(fill(br2, SLOTS.slice(0, 6))), now ? 'w-pop' : '') + grp(t(460, 80, 'Is every particle the same?', { size: 20 }) + t(460, 114, 'Yes → pure substance', { size: 20, c: Y }), now ? 'w-in' : '', 0.5);
    } },
    { cap: 'Second, look <b>inside one particle</b>. Both atoms are bromine. One kind of atom → <b>element</b>. (Br₂ comes in pairs, but it is still one element.)', svg: function (now) {
      return grp(W.arrow(270, 110, 395, 175, { c: Y }) + '<circle cx="470" cy="185" r="52" fill="#1b1f3d" stroke="' + Y + '" stroke-width="2.5"/>' + ball('Br', 452, 185, 22) + ball('Br', 488, 185, 22) +
        t(470, 266, 'one kind of atom → element', { size: 20, c: GOOD }), now ? 'w-in' : '');
    } },
    { clear: true, cap: 'New box: every particle is <b>SO₂</b>, so it is pure. But inside one particle there is sulfur AND oxygen, bonded. 2+ kinds of atoms → <b>compound</b>.', svg: function (now) {
      return grp(pbox(fill(so2, SLOTS.slice(0, 6))), now ? 'w-pop' : '') + grp(t(460, 80, 'Every particle the same?', { size: 20 }) + t(460, 112, 'Yes → pure', { size: 20, c: Y }), now ? 'w-in' : '', 0.4) +
        grp(t(460, 170, 'Inside: S and O bonded', { size: 20 }) + t(460, 204, '2+ kinds of atoms → compound', { size: 20, c: GOOD }), now ? 'w-in' : '', 1.2);
    } },
    { clear: true, cap: 'Two kinds of particles (<b>Kr</b> atoms and <b>F₂</b> molecules) → <b>mixture</b>. They are spread evenly all through the box → <b>homogeneous</b>.', svg: function (now) {
      var a = [SLOTS[0], SLOTS[2], SLOTS[4], SLOTS[6]], b = [SLOTS[1], SLOTS[3], SLOTS[5], SLOTS[7]];
      return grp(pbox(fill(kr, a) + fill(f2, b)), now ? 'w-pop' : '') + grp(t(460, 80, 'Two kinds of particles', { size: 20 }) + t(460, 112, '→ mixture', { size: 20, c: Y }), now ? 'w-in' : '', 0.4) +
        grp(t(460, 170, 'Mixed the same everywhere', { size: 20 }) + t(460, 204, '→ homogeneous', { size: 20, c: GOOD }), now ? 'w-in' : '', 1.2);
    } },
    { clear: true, cap: 'Same two kinds, but each kind stays in <b>its own area</b> (layers or clumps) → <b>heterogeneous</b> mixture.', svg: function (now) {
      var top = [[85, 90], [160, 84], [235, 92], [120, 140], [205, 140]], bot = [[80, 200], [160, 196], [240, 204], [115, 248], [200, 248]];
      return grp(pbox(fill(kr, top) + fill(f2, bot)) + '<line x1="40" y1="170" x2="270" y2="170" stroke="' + Y + '" stroke-width="2" stroke-dasharray="6 5"/>', now ? 'w-pop' : '') +
        grp(t(460, 100, 'Kr on top, F₂ on the bottom', { size: 20 }) + t(460, 140, 'separate areas', { size: 20 }) + t(460, 180, '→ heterogeneous', { size: 20, c: GOOD }), now ? 'w-in' : '', 0.5);
    } },
    { clear: true, cap: 'The check: one kind of particle? Then one kind of atom is an <b>element</b>, 2+ kinds bonded is a <b>compound</b>. Two kinds of particles? Spread evenly is <b>homogeneous</b>; clumps or layers is <b>heterogeneous</b>.', svg: function (now) { return mtree(0, now); } }
  ] };
  C.walk.reg('matter', MATTER_DRAW);
  C.walk.reg('matter:draw', MATTER_DRAW);

  /* everyday things slide down the flow chart to their box */
  var LEAF = { el: 88, cmp: 242, homo: 398, het: 552 };
  function card(kind, lab, now) {
    var x = LEAF[kind], y = 278, w = 150, inner = W.box(x - w / 2, y - 18, w, 34, { c: Y, fill: '#2a2457', sw: 2.5 }) + t(x, y + 6, lab, { size: 16 });
    return W.slide(inner, 320 - x, 30 - y, 0, 0, now, 1.6, 0.2);
  }
  C.walk.reg('matter:word', { title: 'Sort everyday things', steps: [
    { cap: 'Sort everyday things with the matter flow chart. Ask two questions: <b>pure or mixture?</b> Then <b>which kind?</b>', svg: function (now) { return mtree(0, now); } },
    { cap: 'A neon sign holds just <b>Ne</b>: one substance with one formula → pure. One kind of atom → <b>element</b>.', svg: function (now) { return card('el', 'Neon (Ne) sign', now); } },
    { cap: 'Ammonia gas is <b>NH₃</b>: one formula, so it is pure. But N and H are bonded together → <b>compound</b>.', svg: function (now) { return card('cmp', 'Ammonia (NH₃)', now); } },
    { cap: 'Clear lemonade is sugar and lemon juice dissolved in water: a mixture. Every sip is the same → <b>homogeneous</b>.', svg: function (now) { return card('homo', 'Clear lemonade', now); } },
    { cap: 'A garden salad: you can see and pick out the different parts → <b>heterogeneous</b> mixture.', svg: function (now) { return card('het', 'Garden salad', now); } },
    { cap: 'The check: one formula → <b>pure</b> (element or compound). Two or more substances, not bonded → <b>mixture</b>. Can you see the parts? Then it is <b>heterogeneous</b>.', svg: function (now) {
      return grp(W.box(10, 84, 318, 214, { c: GOOD, dash: true }) + W.box(334, 84, 296, 214, { c: BL, dash: true }), now ? 'w-pop' : '');
    } }
  ] });

  /* =====================================================================
     UNIT 5: SEPARATING MIXTURES
     ===================================================================== */
  var SEP_ROWS = [['Something magnetic?', 'Magnet'], ['Solid NOT dissolved?', 'Filter'], ['Keep a dissolved solid?', 'Evaporate'], ['Keep the liquid?', 'Distill']];
  function sepLadder(hi, now) { return grp(ladder(SEP_ROWS, hi, { y0: 46, gap: 62 }), now && hi < 0 ? 'w-in' : ''); }
  function flame(x, y, k) { k = k || 1; return '<g transform="translate(' + x + ' ' + y + ')"><path d="M' + (-10 * k) + ' 0 q' + (10 * k) + ' ' + (-28 * k) + ' ' + (20 * k) + ' 0 z" fill="' + Y + '"><animateTransform attributeName="transform" type="scale" values="1 1;1 1.15;1 .9;1 1" dur=".6s" repeatCount="indefinite"/></path></g>'; }
  function sceneMagnet(now) {
    var h = '<rect x="430" y="236" width="150" height="20" rx="6" fill="#e5e7eb" opacity=".25"/>', seed = 3;
    for (var i = 0; i < 26; i++) { seed = (seed * 37 + 17) % 101; h += '<circle cx="' + (440 + seed * 1.3).toFixed(1) + '" cy="' + (228 + (i % 3) * 4) + '" r="3.5" fill="#e8dcc0"/>'; }
    var beads = '';
    for (var j = 0; j < 6; j++) beads += '<circle cx="' + (474 + j * 11) + '" cy="' + (226 + (j % 2) * 4) + '" r="6" fill="#9ca3af" stroke="#e5e7eb"/>';
    var mag = '<g transform="translate(385 143)"><path d="M90 62 v-27 a30 30 0 0 1 60 0 v27 h-16 v-27 a14 14 0 0 0 -28 0 v27 z" fill="#dc2626" stroke="#fff" stroke-width="2"/><rect x="90" y="52" width="16" height="10" fill="#e5e7eb"/><rect x="134" y="52" width="16" height="10" fill="#e5e7eb"/></g>';
    var kt = 'keyTimes="0;.35;.45;1" dur="2.8s" fill="freeze"';
    if (now) {
      h += '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -14;0 -134" ' + kt + '/>' + beads + '</g>';
      h += '<g><animateTransform attributeName="transform" type="translate" values="0 -100;0 0;0 0;0 -120" ' + kt + '/>' + mag + '</g>';
    } else h += '<g transform="translate(0 -134)">' + beads + '</g><g transform="translate(0 -120)">' + mag + '</g>';
    return h + t(505, 285, 'Nickel beads in flour', { size: 16, c: MU });
  }
  function sceneFilter(now) {
    var h = '<path d="M445 50 h120 l-48 62 v38 h-24 v-38 z" fill="rgba(255,255,255,.06)" stroke="#c7cbe6" stroke-width="2"/><path d="M455 56 h100 l-50 54 z" fill="#f5f5f4" opacity=".9"/>';
    [[490, 92], [505, 98], [520, 92], [497, 82], [513, 82]].forEach(function (p, i) {
      h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#8a6b4a" stroke="#c9a77c">' + (now ? '<animate attributeName="cy" from="20" to="' + p[1] + '" begin="' + (i * 0.15) + 's" dur=".6s" fill="freeze"/>' : '') + '</circle>';
    });
    for (var i = 0; i < 3; i++) h += '<circle cx="505" cy="152" r="4" fill="' + BL + '"><animate attributeName="cy" values="152;228" dur=".9s" begin="' + (i * 0.3) + 's" repeatCount="indefinite"/></circle>';
    h += '<path d="M470 190 v70 a5 5 0 0 0 5 5 h60 a5 5 0 0 0 5 -5 v-70" fill="none" stroke="#c7cbe6" stroke-width="2"/>';
    h += now ? '<rect x="472" width="66" fill="' + BL + '" opacity=".7" y="263" height="0"><animate attributeName="y" from="263" to="233" dur="3s" fill="freeze"/><animate attributeName="height" from="0" to="30" dur="3s" fill="freeze"/></rect>' : '<rect x="472" y="233" width="66" height="30" fill="' + BL + '" opacity=".7"/>';
    return h + t(505, 290, 'Gravel in water', { size: 16, c: MU });
  }
  function sceneEvap(now) {
    var h = '<path d="M430 160 q75 74 150 0 z" fill="#e5e7eb"/>';
    var full = 'M442 164 q63 60 126 0 z', low = 'M482 192 q23 14 46 0 z';
    h += '<path d="' + (now ? full : low) + '" fill="' + BL + '" opacity=".55">' + (now ? '<animate attributeName="d" from="' + full + '" to="' + low + '" dur="2.6s" fill="freeze"/>' : '') + '</path>';
    [[490, 194], [505, 199], [520, 194], [512, 188], [497, 188]].forEach(function (c, j) {
      var cr = '<polygon points="' + (c[0] - 5) + ',' + c[1] + ' ' + c[0] + ',' + (c[1] - 6) + ' ' + (c[0] + 5) + ',' + c[1] + ' ' + c[0] + ',' + (c[1] + 6) + '" fill="#fff"/>';
      h += later(cr, 1.6 + j * 0.15, now);
    });
    for (var i = 0; i < 3; i++) h += '<path d="M' + (480 + i * 25) + ' 150 q6 -10 0 -20 q-6 -10 0 -20" stroke="#c7cbe6" stroke-width="2.5" fill="none" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 6;0 -18" dur="1.5s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="1.5s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/></path>';
    h += '<rect x="480" y="218" width="50" height="6" fill="#8a94b8"/>' + flame(493, 252) + flame(517, 252);
    return h + t(505, 285, 'Baking soda water: keep the solid', { size: 16, c: MU });
  }
  function sceneDistill(now) {
    /* the site's distillation picture, made bigger: boil → vapor travels up the tube and cools → drips into the beaker */
    var h = '<g transform="translate(378 40) scale(1.25)">';
    h += '<circle cx="58" cy="104" r="26" fill="rgba(255,255,255,.06)" stroke="#c7cbe6" stroke-width="2"/><rect x="52" y="54" width="12" height="26" fill="#1e2340" stroke="#c7cbe6" stroke-width="2"/>';
    h += '<path d="M36 110 a26 26 0 0 0 44 0 z" fill="#f59e0b" opacity=".75"/>';
    for (var i = 0; i < 4; i++) h += '<circle cx="' + (48 + i * 7) + '" cy="126" r="2" fill="#fde68a"><animate attributeName="cy" values="126;108" dur=".8s" begin="' + (i * 0.2) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur=".8s" begin="' + (i * 0.2) + 's" repeatCount="indefinite"/></circle>';
    h += '<path d="M58 56 V40 L172 92" stroke="#c7cbe6" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M84 52 L160 87" stroke="#38bdf8" stroke-width="14" opacity=".3" stroke-linecap="round"/>';
    for (i = 0; i < 3; i++) h += '<circle cx="0" cy="0" r="3.5" fill="#dff1ff" opacity="0"><animateMotion path="M58 80 V40 L172 92" dur="1.8s" begin="' + (i * 0.6) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.1;.85;1" dur="1.8s" begin="' + (i * 0.6) + 's" repeatCount="indefinite"/><animate attributeName="fill" values="#ffffff;#ffffff;#4ab0f5" keyTimes="0;.55;1" dur="1.8s" begin="' + (i * 0.6) + 's" repeatCount="indefinite"/></circle>';
    h += '<circle cx="172" cy="96" r="3" fill="' + BL + '"><animate attributeName="cy" values="96;128" dur=".6s" repeatCount="indefinite"/></circle>';
    h += '<path d="M152 110 v36 a4 4 0 0 0 4 4 h32 a4 4 0 0 0 4 -4 v-36" fill="none" stroke="#c7cbe6" stroke-width="2"/>';
    h += now ? '<rect x="154" width="36" fill="' + BL + '" opacity=".7" y="148" height="0"><animate attributeName="y" from="148" to="132" dur="3.5s" fill="freeze"/><animate attributeName="height" from="0" to="16" dur="3.5s" fill="freeze"/></rect>' : '<rect x="154" y="132" width="36" height="16" fill="' + BL + '" opacity=".7"/>';
    h += flame(58, 154) + '</g>';
    return h + t(505, 290, 'Juice: keep pure water', { size: 16, c: MU }) + t(520, 104, 'cool', { size: 16, c: '#9ccdf5' });
  }
  var SEP_ONE = { title: 'Pick the separation technique', steps: [
    { cap: 'To separate a mixture, ask: <b>what is different</b> about the parts? Go down these questions <b>in order</b>.', svg: function (now) { return sepLadder(-1, now); } },
    { clear: true, cap: 'Nickel beads in flour: nickel is <b>magnetic</b> and flour is not. Use a <b>magnet</b>.', svg: function (now) { return sepLadder(0) + sceneMagnet(now); } },
    { clear: true, cap: 'Gravel in water: the gravel does <b>not</b> dissolve. A <b>filter</b> lets the water through and catches the gravel.', svg: function (now) { return sepLadder(1) + sceneFilter(now); } },
    { clear: true, cap: 'Baking soda dissolved in water, and you want the baking soda: a filter can’t catch dissolved things. <b>Evaporate</b> the water. The solid is left as crystals.', svg: function (now) { return sepLadder(2) + sceneEvap(now); } },
    { clear: true, cap: 'Juice, and you want pure water: <b>distill</b> it. Boil it, cool the vapor back into a liquid, and collect it. The sugar stays behind.', svg: function (now) { return sepLadder(3) + sceneDistill(now); } },
    { clear: true, cap: 'The check: a filter only catches solids that did <b>not</b> dissolve. Keep a dissolved solid → evaporate. Keep the liquid → distill. All of these are <b>physical</b> changes.', svg: function (now) {
      return sepLadder(9) + grp(W.box(392, 110, 236, 110, { c: GOOD, fill: 'rgba(62,207,142,.1)' }) + t(510, 148, 'Filter: NOT dissolved', { size: 18 }) + t(510, 178, 'Evaporate: keep solid', { size: 18 }) + t(510, 208, 'Distill: keep liquid', { size: 18 }), now ? 'w-pop' : '', 0.3);
    } }
  ] };
  C.walk.reg('separate', SEP_ONE);
  C.walk.reg('separate:one', SEP_ONE);

  /* a three-part mixture, one panel per step */
  function spanel(i, title, body, note, now) {
    var x = 18 + i * 153, inner = W.box(x, 40, 143, 210, { c: LN, fill: '#171a36' }) + t(x + 71, 66, (i + 1) + '. ' + title, { size: 18, c: Y }) + body + t(x + 71, 236, note, { size: 16, c: GOOD });
    return grp(inner, now ? 'w-pop' : '');
  }
  function dots(n, x0, x1, y0, y1, col, r, seed) { var o = '', q = seed || 3; for (var j = 0; j < n; j++) { q = (q * 37 + 17) % 101; var x = x0 + (q / 101) * (x1 - x0); q = (q * 53 + 29) % 101; o += '<circle cx="' + x.toFixed(1) + '" cy="' + (y0 + (q / 101) * (y1 - y0)).toFixed(1) + '" r="' + r + '" fill="' + col + '"/>'; } return o; }
  C.walk.reg('separate:multi', { title: 'Plan a three-step separation', steps: [
    { cap: 'A mixture of <b>iron filings, pepper, and salt</b>. Do the easy <b>dry</b> step first: a <b>magnet</b> pulls out the iron.', svg: function (now) {
      var x = 18, iron = dots(8, x + 30, x + 112, 186, 200, '#6b7280', 3.5, 5), mag = '<path d="M' + (x + 46) + ' 150 v-26 a25 25 0 0 1 50 0 v26 h-14 v-26 a11 11 0 0 0 -22 0 v26 z" fill="#dc2626" stroke="#fff" stroke-width="2"/>';
      var body = dots(10, x + 28, x + 114, 188, 204, '#1f2937', 3, 9) + dots(10, x + 28, x + 114, 188, 204, '#f8fafc', 3, 13) +
        (now ? '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -60" keyTimes="0;.5;1" dur="2.4s" fill="freeze"/>' + iron + '</g><g><animateTransform attributeName="transform" type="translate" values="0 -30;0 0;0 -30" keyTimes="0;.5;1" dur="2.4s" fill="freeze"/>' + mag + '</g>'
          : '<g transform="translate(0 -60)">' + iron + '</g><g transform="translate(0 -30)">' + mag + '</g>');
      return spanel(0, 'Magnet', body, 'iron out', now);
    } },
    { cap: 'Add <b>water</b> and stir. The salt <b>dissolves</b>; the pepper does not.', svg: function (now) {
      var x = 171, body = '<path d="M' + (x + 30) + ' 100 v95 a6 6 0 0 0 6 6 h70 a6 6 0 0 0 6 -6 v-95" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="' + (x + 32) + '" y="130" width="78" height="69" fill="' + BL + '" opacity=".45"/>' +
        dots(9, x + 40, x + 104, 140, 192, '#1f2937', 3, 21) + (now ? fadeOut(dots(10, x + 40, x + 104, 140, 192, '#f8fafc', 3, 33), 1, true) : '');
      return spanel(1, 'Add water', body, 'salt dissolves', now);
    } },
    { cap: 'Pour it through a <b>filter</b>. The filter catches the pepper. The salt water goes through.', svg: function (now) {
      var x = 324, body = '<path d="M' + (x + 22) + ' 86 h100 l-40 50 v26 h-20 v-26 z" fill="rgba(255,255,255,.06)" stroke="#c7cbe6" stroke-width="2"/><path d="M' + (x + 30) + ' 90 h84 l-42 44 z" fill="#f5f5f4" opacity=".9"/>' +
        dots(7, x + 58, x + 86, 104, 118, '#1f2937', 3, 41) + '<circle cx="' + (x + 72) + '" cy="166" r="3.5" fill="' + BL + '"><animate attributeName="cy" values="166;200" dur=".8s" repeatCount="indefinite"/></circle>' +
        '<path d="M' + (x + 46) + ' 180 v28 a4 4 0 0 0 4 4 h44 a4 4 0 0 0 4 -4 v-28" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="' + (x + 48) + '" y="198" width="48" height="12" fill="' + BL + '" opacity=".6"/>';
      return spanel(2, 'Filter', body, 'pepper caught', now);
    } },
    { cap: '<b>Evaporate</b> the water from the salt water. The salt is left behind as crystals.', svg: function (now) {
      var x = 477, body = '<path d="M' + (x + 16) + ' 150 q55 54 110 0 z" fill="#e5e7eb"/>';
      [[60, 172], [72, 176], [84, 172], [78, 166], [66, 166]].forEach(function (c, j) { body += later('<polygon points="' + (x + c[0] - 5) + ',' + c[1] + ' ' + (x + c[0]) + ',' + (c[1] - 6) + ' ' + (x + c[0] + 5) + ',' + c[1] + ' ' + (x + c[0]) + ',' + (c[1] + 6) + '" fill="#fff"/>', 0.8 + j * 0.2, now); });
      body += '<path d="M' + (x + 60) + ' 140 q6 -10 0 -20 q-6 -10 0 -20 M' + (x + 84) + ' 140 q6 -10 0 -20 q-6 -10 0 -20" stroke="#c7cbe6" stroke-width="2.5" fill="none" opacity=".7"/>' + flame(x + 72, 214);
      return spanel(3, 'Evaporate', body, 'salt left', now);
    } },
    { cap: 'The order rule: the <b>dry</b> step (magnet) first, then dissolve and <b>filter</b>, then evaporate or distill <b>last</b>.', svg: function (now) {
      var h = '';
      for (var i = 0; i < 3; i++) h += W.arrow(18 + i * 153 + 138, 270, 18 + (i + 1) * 153 + 6, 270, { c: Y, cls: now ? 'w-tr' : '' });
      return h + grp(t(320, 296, 'dry first → dissolve + filter → evaporate last', { size: 18, c: Y }), now ? 'w-in' : '', 0.6);
    } }
  ] });

  /* =====================================================================
     UNIT 5: PHYSICAL OR CHEMICAL?
     ===================================================================== */
  function twoBoxes(now) {
    return grp(W.box(30, 40, 270, 130, { c: BL, fill: 'rgba(74,176,245,.1)' }) + t(165, 80, 'Physical change', { size: 22, c: BL }) + t(165, 115, 'same substance,', { size: 18 }) + t(165, 142, 'new look', { size: 18 }), now ? 'w-pop' : '') +
      grp(W.box(340, 40, 270, 130, { c: BAD, fill: 'rgba(242,102,139,.1)' }) + t(475, 80, 'Chemical change', { size: 22, c: BAD }) + t(475, 115, 'a NEW substance', { size: 18 }) + t(475, 142, 'is made', { size: 18 }), now ? 'w-pop' : '', 0.4);
  }
  function choco(now) {
    /* solid grid that vibrates → the same particles slide apart as a liquid */
    var h = '<path d="M60 120 v140 h220 v-140" fill="none" stroke="#c7cbe6" stroke-width="2"/>', i = 0;
    var liquid = [[90, 236], [130, 244], [172, 238], [214, 244], [252, 236], [108, 208], [150, 214], [195, 210], [238, 214]];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var sx = 135 + c * 36, sy = 180 + r * 32, e = liquid[i];
      var dot = '<circle r="14" fill="#7c4a2d" stroke="#c08457" stroke-width="2" cx="' + (now ? sx : e[0]) + '" cy="' + (now ? sy : e[1]) + '">' +
        (now ? '<animate attributeName="cx" from="' + sx + '" to="' + e[0] + '" begin="1s" dur="1.6s" fill="freeze"/><animate attributeName="cy" from="' + sy + '" to="' + e[1] + '" begin="1s" dur="1.6s" fill="freeze"/>' : '') + '</circle>';
      h += jig(dot, i, 2); i++;
    }
    return h;
  }
  var PC_CHG = { title: 'Physical or chemical change?', steps: [
    { cap: 'The one question: is it <b>still the same substance</b> afterward? Same substance → <b>physical</b> change. A <b>new</b> substance → <b>chemical</b> change.', svg: function (now) { return twoBoxes(now); } },
    { clear: true, cap: 'Chocolate melts. The particles move apart and slide around, but they are the <b>same particles</b>. It is still chocolate → <b>physical</b>.', svg: function (now) {
      return choco(now) + grp(t(470, 120, 'melts: solid → liquid', { size: 20 }) + t(470, 155, 'same particles', { size: 20, c: BL }) + t(470, 190, '→ physical change', { size: 22, c: BL }), now ? 'w-in' : '', now ? 2.4 : 0);
    } },
    { cap: 'Clues for a physical change: a change of <b>state</b>, of <b>shape or size</b>, or <b>mixing and dissolving</b>.', svg: function (now) {
      return grp(W.box(350, 220, 260, 70, { c: BL }) + t(480, 248, 'state · shape · size', { size: 18 }) + t(480, 276, 'mixing · dissolving', { size: 18 }), now ? 'w-pop' : '');
    } },
    { clear: true, cap: 'A marshmallow burns and turns black. Look for the signs: <b>light and heat</b>, a <b>color change</b>, a <b>new smell</b>, and <b>smoke</b> (a gas).', svg: function (now) {
      var mm = '<rect x="110" y="110" width="70" height="80" rx="18" fill="' + (now ? '#f8fafc' : '#1f1a17') + '" stroke="#a8a29e" stroke-width="2">' + (now ? '<animate attributeName="fill" values="#f8fafc;#d6a35c;#1f1a17" dur="3s" fill="freeze"/>' : '') + '</rect>';
      var h = '<line x1="180" y1="150" x2="300" y2="190" stroke="#a16207" stroke-width="6" stroke-linecap="round"/>' + mm + flame(145, 252, 2.2);
      for (var i = 0; i < 3; i++) h += '<path d="M' + (125 + i * 20) + ' 100 q8 -14 0 -28 q-8 -14 0 -28" stroke="#9ca3af" stroke-width="3" fill="none" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 6;0 -20" dur="1.6s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="1.6s" begin="' + (i * 0.5) + 's" repeatCount="indefinite"/></path>';
      ['light and heat', 'color change', 'new smell', 'smoke (gas)'].forEach(function (s, j) { h += grp(t(470, 90 + j * 44, '✓ ' + s, { size: 20, c: BAD }), now ? 'w-in' : '', now ? (0.6 + j * 0.5).toFixed(1) : 0); });
      return h;
    } },
    { clear: true, cap: 'Inside, the atoms <b>regroup</b>. The black part is carbon. It joins oxygen from the air: <b>C + O₂ → CO₂</b>, a new substance → <b>chemical</b> change.', svg: function (now) {
      var h = t(170, 80, 'C', { size: 20, c: MU }) + t(300, 80, 'O₂', { size: 20, c: MU }) + t(480, 80, 'CO₂ (new!)', { size: 20, c: BAD });
      h += W.slide(ball('C', 480, 160, 20), 170 - 480, 0, 0, 0, now, 1.6, 0.6);
      h += W.slide(ball('O', 452, 160, 18), 287 - 452, 0, 0, 0, now, 1.6, 0.6) + W.slide(ball('O', 508, 160, 18), 313 - 508, 0, 0, 0, now, 1.6, 0.6);
      h += grp(t(320, 250, 'atoms rearranged → new molecule → chemical', { size: 20, c: BAD }), now ? 'w-in' : '', now ? 2.3 : 0);
      return h;
    } },
    { clear: true, cap: 'The check: a <b>new substance</b> → chemical. The same substance with a new look → physical. Atoms are never made or destroyed, only <b>rearranged</b>.', svg: function (now) {
      return twoBoxes(now) + grp(t(165, 210, 'melting chocolate', { size: 18, c: MU }) + t(475, 210, 'burning marshmallow', { size: 18, c: MU }), now ? 'w-in' : '', 0.8);
    } }
  ] };
  C.walk.reg('physchem', PC_CHG);
  C.walk.reg('physchem:chg', PC_CHG);

  C.walk.reg('physchem:prop', { title: 'Physical or chemical property?', steps: [
    { cap: 'A <b>property</b> describes a substance. Ask: can you observe or measure it <b>without changing</b> the substance? Then it is a <b>physical</b> property.', svg: function (now) {
      return grp(t(320, 70, 'Test it. Afterward, is it still the same substance?', { size: 20 }), now ? 'w-in' : '') +
        grp(t(160, 120, 'Yes → physical property', { size: 20, c: BL }) + t(480, 120, 'No → chemical property', { size: 20, c: BAD }), now ? 'w-in' : '', 0.6);
    } },
    { cap: 'Iron melts at <b>1538 °C</b>. Melted iron is still iron, so a melting point is a <b>physical property</b>.', svg: function (now) {
      var bar = '<rect x="80" y="170" width="140" height="34" rx="4" fill="' + (now ? '#9ca3af' : '#f97316') + '">' + (now ? '<animate attributeName="fill" values="#9ca3af;#ef4444;#f97316" dur="2.4s" fill="freeze"/>' : '') + '</rect>';
      return bar + '<path d="M150 204 q-4 22 0 34 q4 -12 0 -34" fill="#f97316" opacity="' + (now ? 0 : 1) + '">' + (now ? '<animate attributeName="opacity" from="0" to="1" begin="2s" dur=".5s" fill="freeze"/>' : '') + '</path>' +
        t(150, 270, '1538 °C', { size: 20, c: Y }) + grp(t(150, 158, 'still Fe ✓', { size: 20, c: BL }), now ? 'w-in' : '', now ? 2.4 : 0);
    } },
    { cap: 'Copper turns green in wet air. The green coat is a <b>new substance</b>. How a substance <b>reacts</b> is a <b>chemical property</b>.', svg: function (now) {
      var cu = '<rect x="410" y="170" width="140" height="34" rx="4" fill="' + (now ? '#c2763a' : '#4fa88a') + '">' + (now ? '<animate attributeName="fill" values="#c2763a;#8b8f57;#4fa88a" dur="3s" fill="freeze"/>' : '') + '</rect>';
      return cu + t(480, 270, 'wet air, many years', { size: 18, c: MU }) + grp(t(480, 158, 'new substance ✓', { size: 20, c: BAD }), now ? 'w-in' : '', now ? 2.6 : 0);
    } },
    { clear: true, cap: 'Sort the property words: things you can <b>observe or measure</b> on one side, ways it <b>reacts</b> on the other.', svg: function (now) {
      var P = ['color', 'density', 'boiling point', 'conducts electricity', 'dissolves in water'], Q = ['flammable', 'rusts', 'tarnishes', 'reacts with acid'], h = '';
      h += W.box(30, 30, 280, 250, { c: BL }) + t(170, 60, 'Physical', { size: 22, c: BL }) + W.box(330, 30, 280, 250, { c: BAD }) + t(470, 60, 'Chemical', { size: 22, c: BAD });
      P.forEach(function (s, i) { h += W.slide(t(170, 100 + i * 36, s, { size: 18 }), 150, -40, 0, 0, now, 0.8, 0.3 + i * 0.35); });
      Q.forEach(function (s, i) { h += W.slide(t(470, 100 + i * 36, s, { size: 18 }), -150, -40, 0, 0, now, 0.8, 2.1 + i * 0.35); });
      return h;
    } },
    { cap: 'The check: about <b>reacting</b> (even NOT reacting, like “neon does not react”) → <b>chemical</b> property. Observe or measure only → <b>physical</b> property.', svg: function (now) {
      return grp(t(470, 262, 'does not react ✓', { size: 18, c: Y }), now ? 'w-pop' : '');
    } }
  ] });

  /* before and after particle boxes */
  function bbox(x, lab) { return '<rect x="' + x + '" y="50" width="250" height="210" rx="14" fill="#151833" stroke="#5d6390" stroke-width="3"/>' + t(x + 125, 38, lab, { size: 18, c: MU }); }
  var BR_LIQ = [[75, 234], [145, 234], [215, 234], [110, 198], [180, 198], [244, 198]], BR_GAS = [[420, 90], [530, 100], [580, 175], [440, 170], [500, 230], [575, 240]];
  var NN = [[[72, 110], [98, 110]], [[187, 100], [213, 100]]], OO = [[[77, 195], [103, 195]], [[192, 200], [218, 200]]];
  var NO = [[407, 110], [527, 100], [412, 195], [532, 200]];
  C.walk.reg('physchem:pic', { title: 'Before and after: read the particles', steps: [
    { cap: 'In before-and-after pictures, compare <b>whole molecules</b> (the clusters). Before: liquid bromine, <b>Br₂</b>, packed close together.', svg: function (now) {
      return grp(bbox(30, 'Before') + BR_LIQ.map(function (p, i) { return jig(br2(p[0], p[1]), i, 1.5); }).join(''), now ? 'w-pop' : '');
    } },
    { cap: 'After it evaporates: the <b>same Br₂ molecules</b>, just spread apart as a gas. Same clusters → <b>physical change</b>.', svg: function (now) {
      var h = W.arrow(290, 155, 345, 155, { c: Y }) + bbox(360, 'After');
      BR_GAS.forEach(function (p, i) { var s = BR_LIQ[i]; h += W.slide(jig(br2(p[0], p[1]), i), s[0] + 330 - p[0], s[1] - p[1], 0, 0, now, 1.8, 0.3); });
      return h + grp(t(485, 290, 'same molecules → physical', { size: 20, c: BL }), now ? 'w-in' : '', now ? 2 : 0);
    } },
    { clear: true, cap: 'New example, inside a hot car engine. Before: <b>N₂</b> molecules and <b>O₂</b> molecules.', svg: function (now) {
      var h = bbox(30, 'Before');
      NN.forEach(function (m) { h += ball('N', m[0][0], m[0][1]) + ball('N', m[1][0], m[1][1]); });
      OO.forEach(function (m) { h += ball('O', m[0][0], m[0][1]) + ball('O', m[1][0], m[1][1]); });
      return grp(h, now ? 'w-pop' : '');
    } },
    { cap: 'The molecules break apart, and the atoms join into <b>new clusters</b>: <b>NO</b>. New molecules → <b>chemical change</b>.', svg: function (now) {
      var h = W.arrow(290, 155, 345, 155, { c: Y }) + bbox(360, 'After'), Ns = [NN[0][0], NN[0][1], NN[1][0], NN[1][1]], Os = [OO[0][0], OO[0][1], OO[1][0], OO[1][1]];
      NO.forEach(function (p, i) {
        h += W.slide(ball('N', p[0], p[1]), Ns[i][0] - p[0], Ns[i][1] - p[1], 0, 0, now, 1.8, 0.3 + i * 0.15);
        h += W.slide(ball('O', p[0] + 26, p[1]), Os[i][0] - p[0] - 26, Os[i][1] - p[1], 0, 0, now, 1.8, 0.3 + i * 0.15);
      });
      return h + grp(t(485, 290, 'new molecules → chemical', { size: 20, c: BAD }), now ? 'w-in' : '', now ? 2.6 : 0);
    } },
    { cap: 'Count each color. Before: 4 N and 4 O. After: 4 N and 4 O. Atoms are only <b>rearranged</b>, never made or destroyed: the law of <b>conservation of mass</b>.', svg: function (now) {
      return grp(t(155, 248, '4 N + 4 O', { size: 20, c: Y }), now ? 'w-pop' : '') + grp(t(485, 248, '4 N + 4 O ✓', { size: 20, c: Y }), now ? 'w-pop' : '', 0.6);
    } }
  ] });

  /* =====================================================================
     UNITS 6 and 7: FORMULA & NAME BUILDER
     ===================================================================== */
  /* charges cancel: n1 positive pills over n2 negative pills; each + meets one − and they flash out */
  function ionRows(cat, q, n1, an, aq, n2, y1, y2, now, slide) {
    var h = '', w1 = 92, w2 = 92, gap = 14, xs1 = [], xs2 = [], i;
    for (i = 0; i < n1; i++) xs1.push(320 - (n1 * w1 + (n1 - 1) * gap) / 2 + w1 / 2 + i * (w1 + gap));
    for (i = 0; i < n2; i++) xs2.push(320 - (n2 * w2 + (n2 - 1) * gap) / 2 + w2 / 2 + i * (w2 + gap));
    xs1.forEach(function (x, j) { h += slide ? W.slide(pill(x, y1, cat, POS, w1), -260, 0, 0, 0, now, 1, j * 0.25) : pill(x, y1, cat, POS, w1); });
    xs2.forEach(function (x, j) { h += slide ? W.slide(pill(x, y2, an, NEG, w2), 260, 0, 0, 0, now, 1, 0.4 + j * 0.25) : pill(x, y2, an, NEG, w2); });
    return { svg: h, xs1: xs1, xs2: xs2 };
  }
  function cancelMarks(xs1, q, xs2, aq, y1, y2, now) {
    var plus = [], minus = [], h = '';
    xs1.forEach(function (x) { for (var j = 0; j < q; j++) plus.push(x + (j - (q - 1) / 2) * 20); });
    xs2.forEach(function (x) { for (var j = 0; j < aq; j++) minus.push(x + (j - (aq - 1) / 2) * 20); });
    var mid = (y1 + y2) / 2;
    plus.forEach(function (px, i) {
      var mx = minus[i], m = (px + mx) / 2, tk = 0.4 + i * 0.35;
      [[px, y1 + 30, POS, '+'], [mx, y2 - 30, NEG, '−']].forEach(function (z) {
        var mark = '<circle cx="' + z[0] + '" cy="' + z[1] + '" r="10" fill="' + z[2] + '" stroke="#fff" stroke-width="1.5"/>' + t(z[0], z[1] + 6, z[3], { size: 16, c: '#fff', w: 900 });
        if (!now) return;
        h += '<g><animateTransform attributeName="transform" type="translate" from="0 0" to="' + (m - z[0]).toFixed(1) + ' ' + (mid - z[1]) + '" begin="' + tk + 's" dur=".5s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" begin="' + (tk + 0.45) + 's" dur=".25s" fill="freeze"/>' + mark + '</g>';
      });
      if (now) h += '<circle cx="' + m.toFixed(1) + '" cy="' + mid + '" r="0" fill="' + Y + '"><animate attributeName="r" values="0;14;0" begin="' + (tk + 0.45) + 's" dur=".5s" fill="freeze"/></circle>';
    });
    return h;
  }
  var NAMES_ION = { title: 'Ionic formula: make the charges cancel', steps: [
    { cap: 'Write the formula for <b>gallium oxide</b>. First the positive ion: gallium is in <b>group 13</b>, so it loses its <b>3</b> outer electrons → <b>Ga³⁺</b>.', svg: function (now) {
      var h = vring(160, 150, 'Ga', 0);
      [0, 1, 2].forEach(function (k, i) { var p = spot(160, 150, 44, k); h += fadeOut(hop(p[0], p[1], p[0] + 150, p[1] - 50 + i * 40, true, 0.6 + i * 0.25, 1), 1.9, now); });
      return h + later(pill(160, 250, 'Ga³⁺', POS), 1.9, now) + later(t(160, 70, 'loses 3 e⁻', { size: 18, c: Y }), 0.5, now);
    } },
    { cap: 'Next the negative ion. <b>-ide</b> means one element: oxygen. It is in <b>group 16</b>, so it gains <b>2</b> electrons → <b>O²⁻</b>.', svg: function (now) {
      var h = vring(470, 150, 'O', 6), a = spot(470, 150, 44, 6), b = spot(470, 150, 44, 7);
      h += hop(a[0] + 130, a[1] + 40, a[0], a[1], now, 0.5, 1) + hop(b[0] - 0, b[1] - 110, b[0], b[1], now, 0.8, 1);
      return h + later(pill(470, 250, 'O²⁻', NEG), 1.9, now) + later(t(470, 70, 'gains 2 e⁻', { size: 18, c: Y }), 0.4, now);
    } },
    { clear: true, cap: 'Add ions until the charges add up to <b>zero</b>. Find the smallest number both 3 and 2 go into: <b>6</b>. Two Ga³⁺ make +6. Three O²⁻ make −6.', svg: function (now) {
      var r = ionRows('Ga³⁺', 3, 2, 'O²⁻', 2, 3, 80, 220, now, true);
      return r.svg + later(t(560, 86, '+6', { size: 24, c: BAD }) + t(560, 226, '−6', { size: 24, c: BL }), 1.6, now);
    } },
    { cap: 'Each + cancels one −. Total charge: <b>0</b> ✓.', svg: function (now) {
      var r = ionRows('Ga³⁺', 3, 2, 'O²⁻', 2, 3, 80, 220, false, false);
      return cancelMarks(r.xs1, 3, r.xs2, 2, 80, 220, now) + later(t(90, 158, 'total = 0 ✓', { size: 22, c: GOOD }), now ? 2.8 : 0, now);
    } },
    { clear: true, cap: 'Write each count as a small number: <b>Ga₂O₃</b>. Quick check: the charge number of one ion becomes the count of the other. Then reduce if you can: Ni²⁺ and O²⁻ give NiO, not Ni₂O₂.', svg: function (now) {
      var h = t(220, 110, 'Ga', { size: 40 }) + t(268, 92, '3+', { size: 22, c: BAD }) + t(400, 110, 'O', { size: 40 }) + t(436, 92, '2−', { size: 22, c: BL });
      h += '<g class="' + (now ? 'w-tr' : '') + '"><path d="M272 100 Q340 130 430 150" fill="none" stroke="' + Y + '" stroke-width="3"/><path d="M432 100 Q340 130 255 150" fill="none" stroke="' + Y + '" stroke-width="3"/></g>';
      h += later(t(440, 162, '3', { size: 22, c: Y }) + t(250, 162, '2', { size: 22, c: Y }), now ? 1.2 : 0, now);
      h += grp(W.box(240, 176, 160, 70, { c: GOOD, sw: 3 }) + t(320, 226, 'Ga₂O₃', { size: 40, c: GOOD, w: 900 }), now ? 'w-pop' : '', 1.6);
      return h + grp(t(320, 282, 'smallest numbers only', { size: 18, c: MU }), now ? 'w-in' : '', 2.2);
    } }
  ] };
  C.walk.reg('names:ion', NAMES_ION);

  var PREF = ['mono 1', 'di 2', 'tri 3', 'tetra 4', 'penta 5', 'hexa 6', 'hepta 7', 'octa 8', 'nona 9', 'deca 10'];
  function prefTable(now) {
    var h = '';
    PREF.forEach(function (p, i) { var x = 72 + (i % 5) * 124, y = 52 + Math.floor(i / 5) * 38; h += grp(W.box(x - 56, y - 22, 112, 32, { c: LN, fill: '#1b1f3d' }) + t(x, y, p, { size: 17 }), now ? 'w-pop' : '', now ? (i * 0.08).toFixed(2) : 0); });
    return h;
  }
  function cf4(x, y) { return ball('F', x, y - 34, 16) + ball('F', x - 34, y, 16) + ball('F', x + 34, y, 16) + ball('F', x, y + 34, 16) + ball('C', x, y, 20); }
  var NAMES_COV = { title: 'Covalent names: the prefixes', steps: [
    { cap: 'Two nonmetals → <b>covalent</b>. Covalent names use <b>prefixes</b> to tell how many of each atom.', svg: function (now) { return prefTable(now); } },
    { cap: 'Name → formula: <b>carbon tetrafluoride</b>. No prefix on carbon means <b>1</b> C. <b>tetra</b> means <b>4</b> F.', svg: function (now) {
      var h = t(150, 160, 'carbon', { size: 26 }) + t(330, 160, 'tetra', { size: 26, c: Y }) + t(430, 160, 'fluoride', { size: 26 });
      h += grp(W.arrow(150, 172, 150, 214, { c: MU }) + W.arrow(330, 172, 330, 214, { c: Y }) + t(150, 244, '1 C', { size: 24 }) + t(330, 244, '4 F', { size: 24, c: Y }), now ? 'w-in' : '', 0.6);
      return h;
    } },
    { cap: 'Write the symbols in the same order: <b>CF₄</b>. Never reduce a covalent formula: use exactly the prefix numbers.', svg: function (now) {
      return grp(W.box(220, 258, 140, 40, { c: GOOD, sw: 3 }) + t(290, 288, 'CF₄', { size: 28, c: GOOD, w: 900 }), now ? 'w-pop' : '') + grp(cf4(550, 220), now ? 'w-pop' : '', 0.5);
    } },
    { clear: true, cap: 'Formula → name: <b>SeO₂</b>. There is 1 Se, and it is first, so no prefix: <b>selenium</b>. There are 2 O: <b>di</b> + oxide.', svg: function (now) {
      var h = prefTable(false) + t(150, 180, 'Se', { size: 36 }) + t(320, 180, 'O₂', { size: 36 });
      h += grp(W.arrow(150, 192, 150, 228, { c: MU }) + W.arrow(320, 192, 320, 228, { c: Y }) + t(150, 258, 'selenium', { size: 22 }) + t(320, 258, 'di + oxide', { size: 22, c: Y }), now ? 'w-in' : '', 0.5);
      return h;
    } },
    { cap: 'Name: <b>selenium dioxide</b>. The second element always gets a prefix (even mono) and ends in <b>-ide</b>. The extra vowel drops before oxide: mono + oxide → monoxide.', svg: function (now) {
      return grp(W.box(430, 150, 196, 110, { c: GOOD, sw: 3 }) + t(528, 196, 'selenium', { size: 24, c: GOOD }) + t(528, 232, 'dioxide', { size: 24, c: GOOD }), now ? 'w-pop' : '');
    } }
  ] };
  C.walk.reg('names:cov', NAMES_COV);

  C.walk.reg('names', { title: 'Ionic or covalent? Then name it', steps: [
    { cap: 'First decide: <b>ionic</b> or <b>covalent</b>? A metal + a nonmetal (or a polyatomic ion) → ionic. Two nonmetals → covalent.', svg: function (now) {
      return grp(W.box(30, 50, 270, 200, { c: BAD, fill: 'rgba(242,102,139,.08)' }) + t(165, 90, 'Ionic', { size: 26, c: BAD }) + t(165, 130, 'metal + nonmetal', { size: 18 }) + t(165, 170, 'charges decide', { size: 18 }) + t(165, 205, 'NO prefixes', { size: 18, c: Y }), now ? 'w-pop' : '') +
        grp(W.box(340, 50, 270, 200, { c: BL, fill: 'rgba(74,176,245,.08)' }) + t(475, 90, 'Covalent', { size: 26, c: BL }) + t(475, 130, 'two nonmetals', { size: 18 }) + t(475, 170, 'prefixes tell', { size: 18 }) + t(475, 205, 'how many', { size: 18, c: Y }), now ? 'w-pop' : '', 0.4);
    } },
    { clear: true, cap: 'Ionic: <b>gallium oxide</b>. Gallium (group 13) → <b>Ga³⁺</b>. Oxide → <b>O²⁻</b>. Add ions until the charges add to <b>zero</b>: 2 Ga³⁺ (+6) and 3 O²⁻ (−6).', svg: function (now) {
      return ionRows('Ga³⁺', 3, 2, 'O²⁻', 2, 3, 70, 170, now, true).svg + later(t(560, 76, '+6', { size: 24, c: BAD }) + t(560, 176, '−6', { size: 24, c: BL }), 1.6, now);
    } },
    { cap: 'So the formula is <b>Ga₂O₃</b>. Ionic names never use prefixes: the charges decide how many.', svg: function (now) {
      return grp(W.box(250, 222, 140, 56, { c: GOOD, sw: 3 }) + t(320, 262, 'Ga₂O₃', { size: 32, c: GOOD, w: 900 }), now ? 'w-pop' : '');
    } },
    { clear: true, cap: 'Covalent: <b>carbon tetrafluoride</b>. No prefix on carbon = 1 C. <b>tetra</b> = 4 F. Formula: <b>CF₄</b>.', svg: function (now) {
      return t(160, 110, 'carbon', { size: 26 }) + t(330, 110, 'tetra', { size: 26, c: Y }) + t(430, 110, 'fluoride', { size: 26 }) +
        grp(W.arrow(160, 124, 160, 164, { c: MU }) + W.arrow(330, 124, 330, 164, { c: Y }) + t(160, 194, '1 C', { size: 24 }) + t(330, 194, '4 F', { size: 24, c: Y }), now ? 'w-in' : '', 0.5) +
        grp(W.box(200, 222, 140, 50, { c: GOOD, sw: 3 }) + t(270, 258, 'CF₄', { size: 28, c: GOOD, w: 900 }) + cf4(540, 200), now ? 'w-pop' : '', 1.2);
    } },
    { clear: true, cap: 'Roman numerals: some metals can have more than one charge. In <b>AuCl₃</b>, 3 Cl⁻ make −3, so the gold must be <b>3+</b>: <b>gold(III) chloride</b>.', svg: function (now) {
      var h = t(320, 70, 'AuCl₃', { size: 34 }), r = ionRows('Au³⁺', 3, 1, 'Cl⁻', 1, 3, 130, 210, now, true);
      return h + r.svg + later(t(560, 216, '3 × (1−) = −3', { size: 18, c: BL, a: 'middle' }) + t(560, 136, 'so +3', { size: 20, c: BAD }), 1.6, now) +
        later(t(320, 280, 'gold(III) chloride', { size: 24, c: GOOD }), 2.4, now);
    } },
    { clear: true, cap: 'The check: ionic → charges add to zero, smallest numbers, no prefixes (Roman numeral only for metals with more than one charge). Covalent → prefixes, never mono first, never reduce.', svg: function (now) {
      return grp(W.box(30, 60, 270, 170, { c: BAD }) + t(165, 100, 'Ionic', { size: 24, c: BAD }) + t(165, 140, 'charges → zero', { size: 18 }) + t(165, 175, 'Ga₂O₃, AuCl₃', { size: 20, c: GOOD }), now ? 'w-pop' : '') +
        grp(W.box(340, 60, 270, 170, { c: BL }) + t(475, 100, 'Covalent', { size: 24, c: BL }) + t(475, 140, 'prefixes', { size: 18 }) + t(475, 175, 'CF₄, SeO₂', { size: 20, c: GOOD }), now ? 'w-pop' : '', 0.3);
    } }
  ] });

  var NAMES_A = { title: 'More ions: -ite, acetate, Roman numerals', steps: [
    { cap: '<b>-ate</b> and <b>-ite</b> ions: the <b>-ite</b> ion has <b>one less oxygen</b>. The charge stays the same.', svg: function (now) {
      var R = [['NO₃⁻ nitrate', 'NO₂⁻ nitrite'], ['SO₄²⁻ sulfate', 'SO₃²⁻ sulfite'], ['ClO₃⁻ chlorate', 'ClO₂⁻ chlorite']], h = '';
      R.forEach(function (r, i) {
        var y = 70 + i * 62;
        h += grp(t(150, y, r[0], { size: 22 }) + W.arrow(265, y - 7, 365, y - 7, { c: Y }) + t(315, y - 18, '− 1 O', { size: 16, c: Y }) + t(490, y, r[1], { size: 22, c: BL }), now ? 'w-in' : '', now ? (i * 0.5).toFixed(1) : 0);
      });
      return h;
    } },
    { cap: '<b>Acetate</b> is C₂H₃O₂⁻ (charge 1−). A polyatomic ion stays together as <b>one piece</b>. It goes in ( ) when there are 2 or more of it.', svg: function (now) {
      return grp(W.box(170, 232, 300, 52, { c: PU, fill: 'rgba(166,133,242,.12)' }) + t(320, 266, 'acetate  C₂H₃O₂⁻', { size: 22 }), now ? 'w-pop' : '');
    } },
    { clear: true, cap: 'Name <b>Ni(NO₂)₂</b>. Start with the negative ion: its charge never changes. NO₂ is <b>nitrite</b>, 1−. There are 2 of them: <b>−2</b> in all.', svg: function (now) {
      var h = t(290, 70, 'Ni', { size: 36, a: 'end' }) + grp(t(292, 70, '(NO₂)₂', { size: 36, a: 'start', c: BL }), now ? 'w-pulse' : '');
      h += later(pill(250, 220, 'NO₂⁻', NEG, 100) + pill(390, 220, 'NO₂⁻', NEG, 100) + t(540, 226, '2 × (1−) = −2', { size: 20, c: BL }), 0.8, now);
      return h;
    } },
    { cap: 'Nickel can have more than one charge. It must cancel −2, so here nickel is <b>2+</b>. Its Roman numeral is <b>(II)</b>.', svg: function (now) {
      return W.slide(pill(320, 140, 'Ni²⁺', POS, 100), 0, -60, 0, 0, now, 1, 0.2) + later(t(540, 146, '+2 + (−2) = 0 ✓', { size: 20, c: GOOD }), 1.3, now);
    } },
    { cap: 'Name: <b>nickel(II) nitrite</b>. The Roman numeral is the charge of <b>one</b> metal ion. Metals like Mn, Cr, Fe, and Cu need one; group 1 and 2 metals never do.', svg: function (now) {
      return grp('<rect x="150" y="262" width="340" height="36" rx="8" fill="#12142a" stroke="' + GOOD + '" stroke-width="3"/>' + t(320, 288, 'nickel(II) nitrite', { size: 24, c: GOOD }), now ? 'w-pop' : '');
    } }
  ] };
  C.walk.reg('names-a', NAMES_A);
  C.walk.reg('names:acc', NAMES_A);

  /* =====================================================================
     UNIT 6: BOND POLARITY
     ===================================================================== */
  var NL = { x0: 60, s: 180, y: 236 };
  function nx(v) { return NL.x0 + v * NL.s; }
  function numLine(now) {
    var y = NL.y, h = '<rect x="' + nx(0) + '" y="' + (y - 8) + '" width="' + (nx(0.5) - nx(0)) + '" height="16" fill="rgba(74,176,245,.45)"/>' +
      '<rect x="' + nx(0.5) + '" y="' + (y - 8) + '" width="' + (nx(1.7) - nx(0.5)) + '" height="16" fill="rgba(166,133,242,.55)"/>' +
      '<rect x="' + nx(1.7) + '" y="' + (y - 8) + '" width="' + (nx(3) - nx(1.7)) + '" height="16" fill="rgba(242,102,139,.45)"/>';
    h += t(nx(0), y + 30, '0', { size: 16, c: MU }) + t(nx(0.5), y - 14, '0.5', { size: 16, c: MU }) + t(nx(1.7), y - 14, '1.7', { size: 16, c: MU }) + t(nx(3), y + 30, '3.0', { size: 16, c: MU });
    h += t((nx(0) + nx(0.5)) / 2, y + 52, 'nonpolar', { size: 16, c: BL }) + t((nx(0.5) + nx(1.7)) / 2, y + 52, 'polar covalent', { size: 16, c: PU }) + t((nx(1.7) + nx(3)) / 2, y + 52, 'ionic', { size: 16, c: BAD });
    return grp(h, now ? 'w-in' : '');
  }
  function marker(v, lab, now, col, slide) {
    var m = '<polygon points="' + nx(v) + ',' + (NL.y - 10) + ' ' + (nx(v) - 9) + ',' + (NL.y - 26) + ' ' + (nx(v) + 9) + ',' + (NL.y - 26) + '" fill="' + (col || Y) + '"/>' + t(nx(v), NL.y - 32, lab, { size: 16, c: col || Y });
    return slide ? W.slide(m, nx(0) - nx(v), 0, 0, 0, now, 1.4, 0.3) : grp(m, now ? 'w-pop' : '');
  }
  function bcl(pairX, now, sh) {
    var h = '<line x1="240" y1="100" x2="400" y2="100" stroke="' + MU + '" stroke-width="3"/>' + ball('B', 220, 100, 26) + ball('Cl', 420, 100, 28);
    var e1 = '<circle cx="' + pairX + '" cy="92" r="6" fill="' + Y + '" stroke="#12142a"/><circle cx="' + pairX + '" cy="108" r="6" fill="' + Y + '" stroke="#12142a"/>';
    if (sh && now) e1 = '<g><animateTransform attributeName="transform" type="translate" from="0 0" to="' + sh + ' 0" dur="1.4s" begin=".3s" fill="freeze"/>' + e1 + '</g>';
    else if (sh) e1 = '<g transform="translate(' + sh + ' 0)">' + e1 + '</g>';
    return h + e1;
  }
  function polBase(k, now) {
    /* k = how many layers are shown; the newest one moves */
    var h = bcl(320, now && k === 4, k >= 4 ? 44 : 0);
    h += later(t(220, 50, '2.04', { size: 22, c: Y }) + t(420, 50, '3.16', { size: 22, c: Y }), now && k === 1 ? 0.4 : 0, now && k === 1);
    if (k >= 2) h += grp(t(320, 176, '3.16 − 2.04 = 1.12', { size: 24 }), now && k === 2 ? 'w-in' : '');
    if (k >= 3) h += numLine(now && k === 3) + marker(1.12, 'B–Cl', now && k === 3, Y, true);
    if (k >= 4) h += later(t(168, 108, 'δ+', { size: 24, c: BAD }) + t(476, 108, 'δ−', { size: 24, c: BL }), now && k === 4 ? 1.4 : 0, now && k === 4);
    return h;
  }
  var POL_BOND = { title: 'Bond polarity: B–Cl', steps: [
    { clear: true, cap: '<b>Electronegativity</b> is how hard an atom <b>pulls</b> on shared electrons. Look them up on the periodic table: B = <b>2.04</b>, Cl = <b>3.16</b>.', svg: function (now) { return polBase(1, now); } },
    { clear: true, cap: 'Find the difference: <b>bigger − smaller</b>. 3.16 − 2.04 = <b>1.12</b>.', svg: function (now) { return polBase(2, now); } },
    { clear: true, cap: 'Find 1.12 on the scale. Under 0.5 is nonpolar. <b>0.5 to 1.7 is polar covalent</b>. Over 1.7 is ionic.', svg: function (now) { return polBase(3, now); } },
    { clear: true, cap: 'Polar means the electrons are shared <b>unevenly</b>. They stay closer to Cl (the higher number). Cl gets <b>δ−</b>, and B gets <b>δ+</b>.', svg: function (now) { return polBase(4, now); } },
    { cap: 'The same scale works for any bond. Br–Cl: 3.16 − 2.96 = <b>0.20</b> → nonpolar (shared evenly). Ca–F: 3.98 − 1.00 = <b>2.98</b> → ionic (the electron moves over).', svg: function (now) {
      return marker(0.2, 'Br–Cl', now, BL) + grp('<polygon points="' + nx(2.98) + ',' + (NL.y - 10) + ' ' + (nx(2.98) - 9) + ',' + (NL.y - 26) + ' ' + (nx(2.98) + 9) + ',' + (NL.y - 26) + '" fill="' + BAD + '"/>' + t(nx(2.98) + 6, NL.y - 32, 'Ca–F', { size: 16, c: BAD, a: 'end' }), now ? 'w-pop' : '', 0.5);
    } },
    { cap: 'The check: the atom with the <b>higher</b> electronegativity is the <b>δ−</b> end. The bigger the difference, the more polar the bond.', svg: function (now) {
      var y = 142;
      return '<g class="' + (now ? 'w-tr' : '') + '"><line x1="210" y1="' + y + '" x2="420" y2="' + y + '" stroke="' + Y + '" stroke-width="4"/><line x1="226" y1="' + (y - 10) + '" x2="226" y2="' + (y + 10) + '" stroke="' + Y + '" stroke-width="4"/></g>' +
        later('<polygon points="432,' + y + ' 416,' + (y - 9) + ' 416,' + (y + 9) + '" fill="' + Y + '"/>', now ? 1.2 : 0, now);
    } }
  ] };
  C.walk.reg('polarity', POL_BOND);
  C.walk.reg('polarity:bond', POL_BOND);

  function cmpRow(y, a, b, ea, eb, now) {
    return grp('<line x1="90" y1="' + y + '" x2="190" y2="' + y + '" stroke="' + MU + '" stroke-width="3"/>' + ball(a, 80, y, a.length > 1 ? 22 : 20) + ball(b, 200, y, b.length > 1 ? 22 : 20) +
      t(80, y + 46, ea, { size: 17, c: Y }) + t(200, y + 46, eb, { size: 17, c: Y }), now ? 'w-pop' : '');
  }
  function cbar(y, v, now) {
    var w = (v * 160).toFixed(1), x = 300;
    return '<rect x="' + x + '" y="' + (y - 14) + '" height="28" rx="6" fill="' + PU + '" width="' + (now ? 0 : w) + '">' + (now ? '<animate attributeName="width" from="0" to="' + w + '" dur="1.3s" begin=".2s" fill="freeze"/>' : '') + '</rect>' +
      later(t(x + v * 160 + 10, y + 7, v.toFixed(2), { size: 20, a: 'start' }), now ? 1.4 : 0, now);
  }
  C.walk.reg('polarity:compare', { title: 'Which bond is more polar?', steps: [
    { cap: 'Which bond is <b>more polar</b>: B–Cl or Se–O? Find each electronegativity <b>difference</b>.', svg: function (now) { return cmpRow(90, 'B', 'Cl', '2.04', '3.16', now) + cmpRow(200, 'Se', 'O', '2.55', '3.44', now); } },
    { cap: 'B–Cl: 3.16 − 2.04 = <b>1.12</b>.', svg: function (now) { return cbar(90, 1.12, now); } },
    { cap: 'Se–O: 3.44 − 2.55 = <b>0.89</b>.', svg: function (now) { return cbar(200, 0.89, now); } },
    { cap: 'B–Cl has the <b>bigger difference</b>, so its electrons are pulled more to one side. <b>B–Cl is more polar.</b>', svg: function (now) {
      return grp(W.box(292, 68, 260, 44, { c: GOOD, sw: 3 }) + t(600, 60, 'more polar', { size: 18, c: GOOD, a: 'end' }), now ? 'w-pulse' : '');
    } },
    { cap: 'The check: bigger difference → more polar. Both of these are still <b>polar covalent</b> (between 0.5 and 1.7, the dashed lines).', svg: function (now) {
      return grp('<line x1="380" y1="50" x2="380" y2="240" stroke="' + MU + '" stroke-width="2" stroke-dasharray="6 5"/><line x1="572" y1="50" x2="572" y2="240" stroke="' + MU + '" stroke-width="2" stroke-dasharray="6 5"/>' +
        t(380, 270, '0.5', { size: 16, c: MU }) + t(572, 270, '1.7', { size: 16, c: MU }), now ? 'w-in' : '');
    } }
  ] });

  /* whole molecule: pull arrows along each bond, then added tip to tail */
  function pullArrow(cx, cy, px, py, now, d) {
    var dx = px - cx, dy = py - cy, l = Math.sqrt(dx * dx + dy * dy), nx2 = -dy / l * 16, ny2 = dx / l * 16;
    return W.arrow((cx + dx * 0.3 + nx2).toFixed(1), (cy + dy * 0.3 + ny2).toFixed(1), (cx + dx * 0.85 + nx2).toFixed(1), (cy + dy * 0.85 + ny2).toFixed(1), { c: BAD, cls: now ? 'w-tr' : '', st: now ? 'animation-delay:' + d + 's' : '' });
  }
  function tipTail(x, y, vs, now) {
    var h = '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + INK + '"/>' + t(x - 10, y - 10, 'start', { size: 16, c: MU, a: 'end' }), px = x, py = y;
    vs.forEach(function (v, i) { h += W.arrow(px.toFixed(1), py.toFixed(1), (px + v[0]).toFixed(1), (py + v[1]).toFixed(1), { c: BAD, cls: now ? 'w-tr' : '', st: now ? 'animation-delay:' + (i * 0.7) + 's' : '' }); px += v[0]; py += v[1]; });
    return { svg: h, ex: px, ey: py };
  }
  var NF3 = { c: [200, 140], f: [[149, 183], [251, 183], [200, 214]] };
  function nf3() {
    var h = '<ellipse cx="200" cy="96" rx="16" ry="24" fill="rgba(245,197,55,.25)" stroke="' + Y + '" stroke-dasharray="3 3"/>' + lp(200, 96, [0, -1]);
    NF3.f.forEach(function (p) { h += '<line x1="200" y1="140" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>'; });
    NF3.f.forEach(function (p) { h += ball('F', p[0], p[1], 17); });
    return h + ball('N', 200, 140, 21);
  }
  var CF4P = [[250, 100], [250, 200], [150, 200], [150, 100]];
  function cf4x() {
    var h = '';
    CF4P.forEach(function (p) { h += '<line x1="200" y1="150" x2="' + p[0] + '" y2="' + p[1] + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>'; });
    CF4P.forEach(function (p) { h += ball('F', p[0], p[1], 17); });
    return h + ball('C', 200, 150, 21);
  }
  var POL_MOL = { title: 'Polar or nonpolar molecule?', steps: [
    { cap: 'Is <b>NF₃</b> a polar molecule? First the bonds: N–F is 3.98 − 3.04 = <b>0.94</b>. That is 0.5 or more, so each bond is <b>polar</b>.', svg: function (now) {
      return grp(nf3(), now ? 'w-pop' : '') + grp(t(480, 70, 'N–F: 3.98 − 3.04 = 0.94', { size: 20 }) + t(480, 104, 'polar bonds ✓', { size: 20, c: PU }), now ? 'w-in' : '', 0.5);
    } },
    { cap: 'Each polar bond <b>pulls</b> toward F (the δ− end). Draw a pull arrow on each bond.', svg: function (now) {
      return NF3.f.map(function (p, i) { return pullArrow(200, 140, p[0], p[1], now, i * 0.4); }).join('');
    } },
    { cap: 'Now the shape. The <b>lone pair</b> on N makes it lopsided (a pyramid). Add the pulls tip to tail: they do <b>not</b> come back to the start. A pull is left over → <b>polar</b>.', svg: function (now) {
      var r = tipTail(440, 140, [[-38, 32], [38, 32], [0, 46]], now);
      return r.svg + later('<line x1="440" y1="140" x2="440" y2="236" stroke="' + BAD + '" stroke-width="9" stroke-linecap="round" opacity=".55"/><polygon points="440,258 426,234 454,234" fill="' + BAD + '" opacity=".8"/>' + t(470, 200, 'net pull', { size: 18, c: BAD, a: 'start' }) + t(470, 230, 'left over', { size: 18, c: BAD, a: 'start' }) + t(560, 280, '→ polar', { size: 22, c: BAD }), now ? 2.4 : 0, now);
    } },
    { clear: true, cap: '<b>CF₄</b>: C–F is 3.98 − 2.55 = <b>1.43</b>, so these bonds are polar too. But all 4 outer atoms are the same, and C has <b>no lone pairs</b>.', svg: function (now) {
      return grp(cf4x(), now ? 'w-pop' : '') + CF4P.map(function (p, i) { return pullArrow(200, 150, p[0], p[1], now, 0.6 + i * 0.3); }).join('') +
        grp(t(480, 70, 'C–F: 3.98 − 2.55 = 1.43', { size: 20 }) + t(480, 104, 'polar bonds ✓', { size: 20, c: PU }), now ? 'w-in' : '', 0.4);
    } },
    { cap: 'Add the pulls tip to tail: they come <b>back to the start</b>. Equal pulls on every side cancel → <b>nonpolar</b>.', svg: function (now) {
      var r = tipTail(470, 140, [[35, 35], [-35, 35], [-35, -35], [35, -35]], now);
      return r.svg + later('<circle cx="470" cy="140" r="13" fill="none" stroke="' + Y + '" stroke-width="3"/>' + t(470, 260, 'back to start → nonpolar', { size: 20, c: Y }), now ? 3 : 0, now);
    } },
    { clear: true, cap: 'The check: a polar molecule needs <b>both</b> polar bonds <b>and</b> a lopsided shape (a lone pair on the center, or different outer atoms).', svg: function (now) {
      return grp(nf3() + t(200, 270, 'NF₃: polar', { size: 20, c: BAD }), now ? 'w-pop' : '') + grp('<g transform="translate(260 -6)">' + cf4x() + '</g>' + t(460, 270, 'CF₄: nonpolar', { size: 20, c: Y }), now ? 'w-pop' : '', 0.4);
    } }
  ] };
  C.walk.reg('polarity-a', POL_MOL);
  C.walk.reg('polarity:mol', POL_MOL);

  /* =====================================================================
     UNIT 6: LEWIS STRUCTURES AND SHAPES
     ===================================================================== */
  var PF3 = lewisParts(220, 140, 'P', [{ s: 'F', d: [1, 0] }, { s: 'F', d: [-1, 0] }, { s: 'F', d: [0, 1] }], [[0, -1]]);
  function side(lines, now, d0) { return lines.map(function (l, i) { return grp(t(470, 70 + i * 40, l[0], { size: 20, c: l[1] || INK }), now ? 'w-in' : '', now ? (d0 + i * 0.5).toFixed(1) : 0); }).join(''); }
  /* the electron groups spread out from one side to their places (they push each other apart) */
  function spread(cx, cy, groups, center, now) {
    var h = '', front = '';
    groups.forEach(function (g, i) {
      var a1 = g.a * Math.PI / 180, a0 = g.a0 * Math.PI / 180, L = g.L, ex = cx + Math.cos(a1) * L, ey = cy + Math.sin(a1) * L, sx = cx + Math.cos(a0) * L, sy = cy + Math.sin(a0) * L;
      if (g.lone) {
        var inner = '<ellipse cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" rx="16" ry="24" fill="rgba(245,197,55,.25)" stroke="' + Y + '" stroke-dasharray="3 3" transform="rotate(' + (g.a + 90) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + ')"/>' + lp(ex, ey, [Math.cos(a1), Math.sin(a1)]);
        h += W.slide(inner, (sx - ex).toFixed(1), (sy - ey).toFixed(1), 0, 0, now, 1.8, 0.4);
        return;
      }
      h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (now ? sx : ex).toFixed(1) + '" y2="' + (now ? sy : ey).toFixed(1) + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round">' +
        (now ? '<animate attributeName="x2" from="' + sx.toFixed(1) + '" to="' + ex.toFixed(1) + '" begin=".4s" dur="1.8s" fill="freeze" calcMode="spline" keySplines=".4 0 .2 1" keyTimes="0;1"/><animate attributeName="y2" from="' + sy.toFixed(1) + '" to="' + ey.toFixed(1) + '" begin=".4s" dur="1.8s" fill="freeze" calcMode="spline" keySplines=".4 0 .2 1" keyTimes="0;1"/>' : '') + '</line>';
      front += W.slide(ball(g.s, ex, ey, 17), (sx - ex).toFixed(1), (sy - ey).toFixed(1), 0, 0, now, 1.8, 0.4);
    });
    return h + ball(center, cx, cy, 21) + front;
  }
  var LEWIS_OCT = { title: 'Lewis structure and shape: PF₃', steps: [
    { cap: 'Count the <b>valence electrons</b> (the spots on the yellow outer ring). P has <b>5</b>. Each F has <b>7</b>, and there are 3 F. 5 + 3 × 7 = <b>26</b>.', svg: function (now) {
      return grp(vring(110, 140, 'P', 5) + t(110, 222, 'P: 5', { size: 20 }), now ? 'w-pop' : '') + grp(vring(290, 140, 'F', 7) + t(290, 222, '3 × F: 7 each', { size: 20 }), now ? 'w-pop' : '', 0.4) +
        grp(t(500, 150, '5 + 21 = 26', { size: 28, c: Y }), now ? 'w-in' : '', 1.1);
    } },
    { clear: true, cap: 'P goes in the <b>middle</b> (there is only one P, and F makes just one bond). Connect each F with a single bond: 3 bonds × 2 = <b>6</b> electrons.', svg: function (now) {
      return PF3.atoms + grp(PF3.bonds, now ? 'w-tr' : '') + side([['26 − 6 = 20 left']], now, 0.8);
    } },
    { cap: 'Give each F a full shell: 3 lone pairs each, 3 × 6 = <b>18</b>. 20 − 18 = <b>2</b> left. They go on P as <b>1 lone pair</b>.', svg: function (now) {
      return grp(PF3.olp, now ? 'w-pop' : '') + grp(PF3.clp, now ? 'w-pop' : '', 1.2) + '<g transform="translate(0 40)">' + side([['20 − 18 = 2 left'], ['→ 1 lone pair on P', Y]], now, 0.4) + '</g>';
    } },
    { cap: 'Check P: 3 bonds × 2 + 2 = <b>8</b> ✓. All single bonds work. (If the center had fewer than 8, you would make a double or triple bond.)', svg: function (now) {
      return grp('<circle cx="220" cy="134" r="46" fill="none" stroke="' + GOOD + '" stroke-width="3" stroke-dasharray="6 5"/>', now ? 'w-pulse' : '') + '<g transform="translate(0 120)">' + side([['P: 6 + 2 = 8 ✓', GOOD]], now, 0.3) + '</g>';
    } },
    { clear: true, cap: 'Count <b>electron groups</b> on P: 3 bonded atoms + 1 lone pair = <b>4</b>. Groups push each other as far apart as they can.', svg: function (now) {
      return spread(220, 150, [{ a: -90, a0: -20, L: 46, lone: 1 }, { a: 40, a0: 10, L: 68, s: 'F' }, { a: 90, a0: 40, L: 56, s: 'F' }, { a: 140, a0: 70, L: 68, s: 'F' }], 'P', now) + side([['3 atoms + 1 lone pair'], ['= 4 groups', Y]], now, 0.3);
    } },
    { cap: 'Name the shape by the <b>atoms only</b>: a pyramid, <b>trigonal pyramidal</b>. The lone pair also makes it lopsided → polar. Chart for 4 groups: 0 lone pairs → tetrahedral, 1 → trigonal pyramidal, 2 → bent.', svg: function (now) {
      return '<g transform="translate(0 70)">' + side([['trigonal pyramidal', GOOD]], now, 0.2) + '</g>' +
        grp(t(470, 210, '4 groups, 0 LP: tetrahedral', { size: 17, c: MU }) + t(470, 238, '4 groups, 1 LP: trig. pyramidal', { size: 17, c: GOOD }) + t(470, 266, '4 groups, 2 LP: bent', { size: 17, c: MU }), now ? 'w-in' : '', 0.8);
    } }
  ] };
  C.walk.reg('lewis', LEWIS_OCT);
  C.walk.reg('lewis:oct', LEWIS_OCT);

  var IF3 = lewisParts(220, 150, 'I', [{ s: 'F', d: [1, 0] }, { s: 'F', d: [-1, 0] }, { s: 'F', d: [0, 1] }], [[-0.707, -0.707], [0.707, -0.707]]);
  function tbp(now) {
    /* 5 groups: 2 top/bottom spots and 3 middle spots (drawn as a slanted ring); lone pairs in two middle spots */
    var cx = 220, cy = 150, L = 76, h = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + L + '" ry="' + (L * 0.38) + '" fill="none" stroke="' + LN + '" stroke-width="2" stroke-dasharray="5 5"/>';
    var eq = function (deg) { var a = deg * Math.PI / 180; return [cx + Math.cos(a) * L, cy + Math.sin(a) * L * 0.38]; };
    var atoms = [[cx, cy - L], [cx, cy + L], eq(0)], lps = [eq(130), eq(230)];
    atoms.forEach(function (p) { h += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#c7cbe6" stroke-width="6" stroke-linecap="round"/>'; });
    var lpS = '';
    lps.forEach(function (p) { var mx = cx + (p[0] - cx) * 0.75, my = cy + (p[1] - cy) * 0.75, ang = Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI + 90; lpS += '<ellipse cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" rx="16" ry="26" fill="rgba(245,197,55,.3)" stroke="' + Y + '" stroke-dasharray="3 3" transform="rotate(' + ang.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')"/>'; });
    h += grp(lpS, now ? 'w-pop' : '', 0.9);
    h += ball('I', cx, cy, 22);
    atoms.forEach(function (p) { h += ball('F', p[0], p[1], 18); });
    return h;
  }
  var LEWIS_EXP = { title: 'Expanded octet: IF₃', steps: [
    { cap: 'Find the shape of <b>IF₃</b>. Valence electrons: I has <b>7</b>, and each F has 7. 7 + 3 × 7 = <b>28</b>.', svg: function (now) {
      return grp(vring(110, 140, 'I', 7) + t(110, 222, 'I: 7', { size: 20 }), now ? 'w-pop' : '') + grp(vring(290, 140, 'F', 7) + t(290, 222, '3 × F: 7 each', { size: 20 }), now ? 'w-pop' : '', 0.4) +
        grp(t(500, 150, '7 + 21 = 28', { size: 28, c: Y }), now ? 'w-in' : '', 1.1);
    } },
    { clear: true, cap: 'Single bonds to each F (3 × 2 = 6), then 3 lone pairs on each F (3 × 6 = 18). 28 − 6 − 18 = <b>4</b> left → <b>2 lone pairs</b> on I.', svg: function (now) {
      return IF3.atoms + IF3.bonds + grp(IF3.olp, now ? 'w-pop' : '') + grp(IF3.clp, now ? 'w-pop' : '', 1) + side([['28 − 6 − 18 = 4'], ['→ 2 lone pairs on I', Y]], now, 0.5);
    } },
    { cap: 'Around I: 3 bonds × 2 + 4 = <b>10</b> electrons. More than 8 is an <b>expanded octet</b>. It is allowed for atoms in row 3 and below (I is in row 5).', svg: function (now) {
      return grp('<circle cx="220" cy="140" r="50" fill="none" stroke="' + Y + '" stroke-width="3" stroke-dasharray="6 5"/>', now ? 'w-pulse' : '') + '<g transform="translate(0 110)">' + side([['I: 6 + 4 = 10', Y], ['expanded octet', Y]], now, 0.3) + '</g>';
    } },
    { clear: true, cap: '3 atoms + 2 lone pairs = <b>5 groups</b>. Five groups sit in 2 top-and-bottom spots and 3 middle spots. The lone pairs take the roomy <b>middle</b> spots.', svg: function (now) {
      return grp(tbp(now), now ? 'w-in' : '') + side([['5 groups'], ['lone pairs → middle', Y]], now, 1.2);
    } },
    { cap: 'Name it by the <b>atoms only</b>: the 3 F make a <b>T-shape</b> (about 90°). The lone pairs make it lopsided → <b>polar</b>.', svg: function (now) {
      return '<g class="' + (now ? 'w-tr' : '') + '"><polyline points="220,94 220,206" fill="none" stroke="' + GOOD + '" stroke-width="4" opacity=".6"/><polyline points="244,150 276,150" fill="none" stroke="' + GOOD + '" stroke-width="4" opacity=".6"/></g>' +
        '<g transform="translate(0 110)">' + side([['T-shaped, polar', GOOD]], now, 1) + '</g>';
    } },
    { clear: true, cap: 'The check: 5 groups: 0 lone pairs → trigonal bipyramidal, 1 → seesaw, 2 → T-shaped, 3 → linear. 6 groups: 0 → octahedral, 1 → square pyramidal, 2 → square planar.', svg: function (now) {
      var R = [['5 groups', ''], ['0 LP: trigonal bipyramidal', ''], ['1 LP: seesaw', ''], ['2 LP: T-shaped', GOOD], ['3 LP: linear', '']], S = [['6 groups', ''], ['0 LP: octahedral', ''], ['1 LP: square pyramidal', ''], ['2 LP: square planar', '']], h = '';
      R.forEach(function (r, i) { h += grp(t(40, 60 + i * 40, r[0], { size: i ? 18 : 20, a: 'start', c: r[1] || (i ? INK : Y) }), now ? 'w-in' : '', now ? (i * 0.2).toFixed(1) : 0); });
      S.forEach(function (r, i) { h += grp(t(350, 60 + i * 40, r[0], { size: i ? 18 : 20, a: 'start', c: i ? INK : Y }), now ? 'w-in' : '', now ? (1 + i * 0.2).toFixed(1) : 0); });
      return h;
    } }
  ] };
  C.walk.reg('lewis-a', LEWIS_EXP);
  C.walk.reg('lewis:exp', LEWIS_EXP);

  /* =====================================================================
     UNIT 6: INTERMOLECULAR FORCES
     ===================================================================== */
  var IMF_ROWS = [['H on N, O, or F?', 'H bonding'], ['Polar molecule?', 'Dipole-dipole'], ['Neither?', 'London only']];
  function imfLadder(hi, now) { return grp(ladder(IMF_ROWS, hi, { x: 10, qw: 150, aw: 130, y0: 60, gap: 74 }), now && hi < 0 ? 'w-in' : ''); }
  function dipole(x, y, w) { w = w || 92; return '<rect x="' + (x - w / 2) + '" y="' + (y - 20) + '" width="' + (w / 2) + '" height="40" rx="18" fill="rgba(242,102,139,.55)"/><rect x="' + x + '" y="' + (y - 20) + '" width="' + (w / 2) + '" height="40" rx="18" fill="rgba(74,176,245,.55)"/>' + t(x - w / 4, y + 7, 'δ+', { size: 18 }) + t(x + w / 4, y + 7, 'δ−', { size: 18 }); }
  function h2o2(x, y) { return '<line x1="' + (x - 44) + '" y1="' + (y + 16) + '" x2="' + (x + 44) + '" y2="' + (y - 16) + '" stroke="#c7cbe6" stroke-width="5"/>' + ball('O', x - 15, y + 5, 18) + ball('O', x + 15, y - 5, 18) + ball('H', x - 44, y + 18, 16) + ball('H', x + 44, y - 18, 16); }
  var IMF_CLASS = { title: 'Name the strongest force', steps: [
    { cap: 'Intermolecular forces are attractions <b>between</b> molecules (not the bonds inside one). To find the strongest one, ask these questions <b>in order</b>.', svg: function (now) {
      return imfLadder(-1, now) + grp(dipole(410, 150) + dipole(560, 150) + '<line x1="456" y1="150" x2="514" y2="150" stroke="' + Y + '" stroke-width="3" stroke-dasharray="5 4"/>' + t(485, 120, 'between', { size: 16, c: Y }), now ? 'w-pop' : '', 0.6);
    } },
    { clear: true, cap: 'Hydrogen peroxide, H–O–O–H: each H is bonded right to <b>O</b>. → <b>hydrogen bonding</b>, the strongest. The H of one molecule is pulled to an O of the next.', svg: function (now) {
      return imfLadder(0) + jig(h2o2(440, 110), 0, 1.5) + jig(h2o2(530, 220), 1, 1.5) +
        '<line x1="484" y1="96" x2="515" y2="210" stroke="' + Y + '" stroke-width="3" stroke-dasharray="5 4" class="' + (now ? 'w-tr' : '') + '"/>' + t(560, 160, 'H bond', { size: 16, c: Y });
    } },
    { clear: true, cap: 'Phosphorus trichloride, PCl₃: no H at all. It is polar (lone pair on P). → <b>dipole-dipole</b>: the δ+ end of one molecule attracts the δ− end of the next.', svg: function (now) {
      var h = imfLadder(1) + t(480, 70, 'PCl₃ molecules', { size: 18, c: MU });
      [[400, 140], [500, 140], [450, 220], [560, 220]].forEach(function (p, i) { h += jig(dipole(p[0] - (i > 1 ? 0 : 0), p[1], 84), i, 2); });
      return h + grp('<line x1="442" y1="140" x2="458" y2="140" stroke="' + Y + '" stroke-width="3"/><line x1="492" y1="220" x2="518" y2="220" stroke="' + Y + '" stroke-width="3"/>', now ? 'w-pulse' : '');
    } },
    { clear: true, cap: 'Propane, C₃H₈: only C and H, so it is nonpolar. → <b>London dispersion</b> only. Electrons slosh to one side for an instant and make a brief δ+ and δ−.', svg: function (now) {
      var h = imfLadder(2);
      [[420, 150], [550, 150]].forEach(function (p, i) {
        h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="56" ry="34" fill="rgba(166,133,242,.25)" stroke="' + PU + '"/>' +
          '<ellipse cy="' + p[1] + '" rx="26" ry="24" fill="rgba(74,176,245,.55)" cx="' + p[0] + '"><animate attributeName="cx" values="' + (p[0] - 22) + ';' + (p[0] + 22) + ';' + (p[0] - 22) + '" dur="2.4s" begin="' + (i * 0.15) + 's" repeatCount="indefinite"/></ellipse>';
      });
      return h + t(485, 230, 'electrons shift → brief δ+ / δ−', { size: 16, c: MU }) + t(485, 80, 'C₃H₈', { size: 18, c: MU });
    } },
    { clear: true, cap: 'The check: hydrogen bonding &gt; dipole-dipole &gt; London dispersion. <b>Every</b> molecule has London dispersion. Stronger forces → higher boiling point.', svg: function (now) {
      var B = [['London dispersion', 90, BL], ['Dipole-dipole', 170, PU], ['Hydrogen bonding', 260, BAD]], h = '';
      B.forEach(function (b, i) {
        var y = 70 + i * 70;
        h += t(40, y + 6, b[0], { size: 18, a: 'start' }) + '<rect x="230" y="' + (y - 16) + '" height="30" rx="6" fill="' + b[2] + '" width="' + (now ? 0 : b[1] + 100) + '">' + (now ? '<animate attributeName="width" from="0" to="' + (b[1] + 100) + '" begin="' + (i * 0.5) + 's" dur="1s" fill="freeze"/>' : '') + '</rect>';
      });
      return h + later(t(320, 285, 'stronger → higher boiling point', { size: 18, c: Y }), now ? 1.8 : 0, now);
    } }
  ] };
  C.walk.reg('imf', IMF_CLASS);
  C.walk.reg('imf:class', IMF_CLASS);

  function beaker(x, inner) { return '<path d="M' + (x - 70) + ' 90 v150 a8 8 0 0 0 8 8 h124 a8 8 0 0 0 8 -8 v-150" fill="none" stroke="#c7cbe6" stroke-width="2"/>' + inner; }
  function heldDots(x, y0, col) {
    var P = [[-40, 0], [0, 6], [40, 0], [-20, 34], [20, 34], [-44, 60], [0, 64], [44, 60]], h = '';
    P.forEach(function (p, i) { P.forEach(function (q, j) { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < 46) h += '<line x1="' + (x + p[0]) + '" y1="' + (y0 + p[1]) + '" x2="' + (x + q[0]) + '" y2="' + (y0 + q[1]) + '" stroke="' + Y + '" stroke-width="2" stroke-dasharray="3 3"/>'; }); });
    P.forEach(function (p, i) { h += jig('<circle cx="' + (x + p[0]) + '" cy="' + (y0 + p[1]) + '" r="11" fill="' + col + '"/>', i, 1.5); });
    return h;
  }
  function escaping(x, y0, col, n) {
    var h = '';
    for (var i = 0; i < n; i++) {
      var sx = x - 45 + (i % 4) * 30, sy = y0 + Math.floor(i / 4) * 30, d = (1.6 + (i % 3) * 0.4).toFixed(1);
      h += '<circle cx="' + sx + '" cy="' + sy + '" r="11" fill="' + col + '"><animate attributeName="cy" values="' + sy + ';' + (sy - 170) + '" dur="' + d + 's" begin="' + (i * 0.3).toFixed(1) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.7;1" dur="' + d + 's" begin="' + (i * 0.3).toFixed(1) + 's" repeatCount="indefinite"/></circle>';
    }
    return h;
  }
  C.walk.reg('imf:compare', { title: 'Compare two substances', steps: [
    { cap: 'Which has the <b>higher boiling point</b>: hydrogen peroxide (H₂O₂) or propane (C₃H₈)? First name each one’s strongest force.', svg: function (now) {
      return grp(W.box(30, 70, 270, 140, { c: BAD }) + t(165, 110, 'H₂O₂', { size: 26 }) + t(165, 150, 'H on O →', { size: 18 }) + t(165, 180, 'hydrogen bonding', { size: 20, c: BAD }), now ? 'w-pop' : '') +
        grp(W.box(340, 70, 270, 140, { c: BL }) + t(475, 110, 'C₃H₈', { size: 26 }) + t(475, 150, 'only C and H →', { size: 18 }) + t(475, 180, 'London only', { size: 20, c: BL }), now ? 'w-pop' : '', 0.5);
    } },
    { clear: true, cap: 'Heat both. Propane molecules hold on weakly, so they fly off early. H₂O₂ molecules hold on tight, so it takes much more heat to pull them apart.', svg: function (now) {
      return beaker(170, heldDots(170, 160, BAD)) + beaker(470, escaping(470, 200, BL, 8)) + t(170, 74, 'H₂O₂: held tight', { size: 18, c: BAD }) + t(470, 74, 'C₃H₈: escapes', { size: 18, c: BL });
    } },
    { cap: 'Real data: H₂O₂ boils at <b>150 °C</b>, and propane at <b>−42 °C</b>. Stronger forces → <b>higher boiling point</b>.', svg: function (now) {
      return grp('<rect x="70" y="256" width="200" height="40" rx="8" fill="#12142a"/>' + t(170, 284, 'boils at 150 °C', { size: 20, c: Y }), now ? 'w-pop' : '') + grp('<rect x="370" y="256" width="200" height="40" rx="8" fill="#12142a"/>' + t(470, 284, 'boils at −42 °C', { size: 20, c: Y }), now ? 'w-pop' : '', 0.4);
    } },
    { clear: true, cap: 'Stronger forces also mean <b>higher</b> surface tension and viscosity, but <b>lower</b> vapor pressure and <b>slower</b> evaporation (the molecules are held back).', svg: function (now) {
      var R = [['boiling point', '↑', BAD], ['surface tension', '↑', BAD], ['viscosity (thickness)', '↑', BAD], ['vapor pressure', '↓', BL], ['evaporation speed', '↓', BL]], h = t(320, 44, 'Stronger forces →', { size: 22, c: Y });
      R.forEach(function (r, i) { h += grp(t(330, 88 + i * 42, r[0], { size: 20, a: 'end' }) + t(380, 90 + i * 42, r[1], { size: 30, c: r[2] }), now ? 'w-in' : '', now ? (i * 0.35).toFixed(2) : 0); });
      return h;
    } },
    { clear: true, cap: 'Same kind of force? Then the <b>bigger</b> molecule (more electrons) wins. Propane (C₃H₈) boils at −42 °C. Butane (C₄H₁₀) is a bit bigger and boils at about 0 °C.', svg: function (now) {
      function chain(n, x, y) { var h = ''; for (var i = 0; i < n; i++) h += ball('C', x + i * 30, y + (i % 2 ? 12 : 0), 18); return h; }
      return grp(chain(3, 100, 120) + t(130, 190, 'C₃H₈: −42 °C', { size: 20 }), now ? 'w-pop' : '') + grp(chain(4, 400, 120) + t(445, 190, 'C₄H₁₀: about 0 °C', { size: 20, c: GOOD }), now ? 'w-pop' : '', 0.5) +
        later(t(320, 260, 'bigger → stronger London dispersion', { size: 20, c: Y }), now ? 1.2 : 0, now);
    } }
  ] });

  /* liquids */
  function cupPour(x, dur, thick, col) {
    var h = '<g transform="translate(' + (x + 20) + ' 128) rotate(110) translate(-30 0)"><path d="M-22 70 L22 70 L28 12 L-28 12 Z" fill="' + col + '" opacity=".55"/><path d="M-30 0 L-22 70 L22 70 L30 0" fill="none" stroke="#c7cbe6" stroke-width="3"/></g>';
    for (var i = 0; i < 3; i++) h += '<circle cx="' + (x + 20) + '" cy="134" r="' + thick + '" fill="' + col + '"><animate attributeName="cy" values="134;242" dur="' + dur + 's" begin="' + (i * dur / 3).toFixed(2) + 's" repeatCount="indefinite"/></circle>';
    return h + '<path d="M' + (x - 30) + ' 250 h100" stroke="#c7cbe6" stroke-width="3"/>';
  }
  var IMF_LIQ = { title: 'Liquids: what strong forces do', steps: [
    { cap: 'Compare two liquids: <b>pentane</b> (C₅H₁₂) and <b>ethylene glycol</b> (antifreeze, C₂H₆O₂). Find the forces first.', svg: function (now) {
      return grp(W.box(30, 70, 270, 150, { c: BL }) + t(165, 108, 'pentane', { size: 24 }) + t(165, 148, 'only C and H', { size: 18 }) + t(165, 184, 'London only', { size: 20, c: BL }), now ? 'w-pop' : '') +
        grp(W.box(340, 70, 270, 150, { c: BAD }) + t(475, 108, 'ethylene glycol', { size: 24 }) + t(475, 148, 'two O–H groups', { size: 18 }) + t(475, 184, 'hydrogen bonds', { size: 20, c: BAD }), now ? 'w-pop' : '', 0.5);
    } },
    { clear: true, cap: '<b>Viscosity</b>: glycol molecules cling to each other as they slide past, so glycol pours <b>slowly</b>. Pentane pours fast.', svg: function (now) {
      return cupPour(160, 0.7, 4, BL) + cupPour(470, 2.6, 9, BAD) + t(180, 285, 'pentane: fast', { size: 18, c: BL }) + t(490, 285, 'glycol: slow', { size: 18, c: BAD });
    } },
    { clear: true, cap: '<b>Evaporation</b>: weak forces let pentane molecules escape fast, so pentane has the <b>higher vapor pressure</b>. Glycol molecules are held back.', svg: function (now) {
      return beaker(170, escaping(170, 200, BL, 8)) + beaker(470, heldDots(470, 160, BAD)) + t(170, 74, 'pentane: escapes', { size: 18, c: BL }) + t(470, 74, 'glycol: held back', { size: 18, c: BAD });
    } },
    { cap: 'Boiling point: glycol <b>197 °C</b>, pentane <b>36 °C</b>. Strong forces take more heat to pull apart.', svg: function (now) {
      return grp('<rect x="70" y="256" width="200" height="40" rx="8" fill="#12142a"/>' + t(170, 284, 'boils at 36 °C', { size: 20, c: Y }), now ? 'w-pop' : '') + grp('<rect x="370" y="256" width="200" height="40" rx="8" fill="#12142a"/>' + t(470, 284, 'boils at 197 °C', { size: 20, c: Y }), now ? 'w-pop' : '', 0.4);
    } },
    { clear: true, cap: 'The check: stronger forces → higher boiling point, surface tension, and viscosity, but lower vapor pressure. More O–H groups → more hydrogen bonds → stronger forces.', svg: function (now) {
      var R = [['boiling point', '↑', BAD], ['surface tension', '↑', BAD], ['viscosity', '↑', BAD], ['vapor pressure', '↓', BL]], h = t(320, 50, 'Stronger forces →', { size: 22, c: Y });
      R.forEach(function (r, i) { h += grp(t(330, 98 + i * 44, r[0], { size: 20, a: 'end' }) + t(380, 100 + i * 44, r[1], { size: 30, c: r[2] }), now ? 'w-in' : '', now ? (i * 0.35).toFixed(2) : 0); });
      return h;
    } }
  ] };
  C.walk.reg('imf-a', IMF_LIQ);
  C.walk.reg('imf:liq', IMF_LIQ);

  C.walk.reg('imf:stick', { title: 'Cohesion and adhesion', steps: [
    { cap: '<b>Cohesion</b>: a liquid sticking to <b>itself</b>. <b>Adhesion</b>: a liquid sticking to <b>something else</b>.', svg: function (now) {
      var h = '';
      [[110, 150], [160, 120], [160, 180], [210, 150]].forEach(function (p, i) { h += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="' + BL + '"/>'; });
      h += '<g stroke="' + Y + '" stroke-width="3" stroke-dasharray="4 4"><line x1="124" y1="142" x2="146" y2="128"/><line x1="124" y1="158" x2="146" y2="172"/><line x1="174" y1="128" x2="196" y2="142"/><line x1="174" y1="172" x2="196" y2="158"/></g>';
      var a = '<rect x="560" y="60" width="24" height="180" fill="#94a3b8"/>';
      [[500, 110], [500, 160], [500, 210]].forEach(function (p) { a += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="16" fill="' + BL + '"/><line x1="518" y1="' + p[1] + '" x2="556" y2="' + p[1] + '" stroke="' + Y + '" stroke-width="3" stroke-dasharray="4 4"/>'; });
      return grp(h + t(160, 250, 'cohesion: to itself', { size: 20 }), now ? 'w-pop' : '') + grp(a + t(500, 270, 'adhesion: to a surface', { size: 20 }), now ? 'w-pop' : '', 0.6);
    } },
    { clear: true, cap: 'A paper towel touches water. Water hydrogen bonds to the paper (<b>adhesion</b>) and pulls the rest of the water along (<b>cohesion</b>). It climbs up: <b>capillary action</b>.', svg: function (now) {
      var h = '<rect x="120" y="200" width="200" height="70" fill="' + BL + '" opacity=".5"/><path d="M120 200 v70 h200 v-70" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="200" y="40" width="40" height="200" fill="#f8fafc" opacity=".9"/>';
      h += now ? '<rect x="200" width="40" fill="' + BL + '" opacity=".75" y="210" height="30"><animate attributeName="y" from="210" to="90" dur="4s" fill="freeze"/><animate attributeName="height" from="30" to="150" dur="4s" fill="freeze"/></rect>' : '<rect x="200" y="90" width="40" height="150" fill="' + BL + '" opacity=".75"/>';
      return h + W.arrow(290, 180, 290, 100, { c: Y, cls: now ? 'w-tr' : '' }) + t(460, 120, 'adhesion pulls up', { size: 20, c: Y }) + t(460, 156, 'cohesion brings', { size: 20 }) + t(460, 182, 'the rest along', { size: 20 });
    } },
    { clear: true, cap: 'Water on a nonstick pan (a nonpolar coating): water can’t hydrogen bond to it, so <b>cohesion</b> wins. The water pulls itself into round beads.', svg: function (now) {
      var h = '<rect x="60" y="200" width="520" height="16" rx="6" fill="#374151"/>';
      h += '<ellipse fill="' + BL + '" opacity=".85" cx="320" cy="' + (now ? 194 : 168) + '" rx="' + (now ? 140 : 46) + '" ry="' + (now ? 8 : 34) + '">' + (now ? '<animate attributeName="rx" from="140" to="46" dur="1.8s" begin=".4s" fill="freeze"/><animate attributeName="ry" from="8" to="34" dur="1.8s" begin=".4s" fill="freeze"/><animate attributeName="cy" from="194" to="168" dur="1.8s" begin=".4s" fill="freeze"/>' : '') + '</ellipse>';
      return h + t(320, 260, 'nonpolar surface → beads up', { size: 20, c: Y });
    } },
    { clear: true, cap: 'Water on very clean glass: water <b>can</b> hydrogen bond to glass, so <b>adhesion</b> is strong. The drop spreads out flat.', svg: function (now) {
      var h = '<rect x="60" y="200" width="520" height="16" rx="6" fill="#9ccdf5" opacity=".5"/>';
      h += '<ellipse fill="' + BL + '" opacity=".85" cx="320" cy="' + (now ? 168 : 194) + '" rx="' + (now ? 46 : 160) + '" ry="' + (now ? 34 : 7) + '">' + (now ? '<animate attributeName="rx" from="46" to="160" dur="1.8s" begin=".4s" fill="freeze"/><animate attributeName="ry" from="34" to="7" dur="1.8s" begin=".4s" fill="freeze"/><animate attributeName="cy" from="168" to="194" dur="1.8s" begin=".4s" fill="freeze"/>' : '') + '</ellipse>';
      return h + t(320, 260, 'glass (polar) → spreads out', { size: 20, c: Y });
    } },
    { clear: true, cap: 'The check: sticking to the surface (adhesion) stronger → it <b>spreads or climbs</b>. Sticking to itself (cohesion) stronger → it <b>beads up</b> or pulls away.', svg: function (now) {
      return grp(W.box(30, 60, 270, 170, { c: GOOD }) + t(165, 100, 'Adhesion wins', { size: 22, c: GOOD }) + t(165, 140, 'spreads, climbs', { size: 20 }) + '<ellipse cx="165" cy="200" rx="90" ry="6" fill="' + BL + '"/>', now ? 'w-pop' : '') +
        grp(W.box(340, 60, 270, 170, { c: Y }) + t(475, 100, 'Cohesion wins', { size: 22, c: Y }) + t(475, 140, 'beads up', { size: 20 }) + '<ellipse cx="475" cy="190" rx="34" ry="24" fill="' + BL + '"/>', now ? 'w-pop' : '', 0.4);
    } }
  ] });

  /* =====================================================================
     UNIT 7: BOND TYPE DETECTIVE
     ===================================================================== */
  function ptMini(now) {
    /* a small periodic table: metals blue-gray, nonmetals yellow, with the staircase */
    var x0 = 68, y0 = 52, cw = 28, ch = 26, h = '', nonStart = { 2: 13, 3: 14, 4: 15, 5: 16, 6: 17, 7: 18 };
    for (var r = 1; r <= 7; r++) for (var c = 1; c <= 18; c++) {
      if (r === 1 && c !== 1 && c !== 18) continue;
      if ((r === 2 || r === 3) && c > 2 && c < 13) continue;
      var non = (r === 1) || c >= (nonStart[r] || 99);
      h += '<rect x="' + (x0 + (c - 1) * cw) + '" y="' + (y0 + (r - 1) * ch) + '" width="' + (cw - 3) + '" height="' + (ch - 3) + '" rx="3" fill="' + (non ? 'rgba(245,197,55,.55)' : 'rgba(148,163,184,.45)') + '"/>';
    }
    var sx = function (c) { return x0 + (c - 1) * cw - 1.5; }, sy = function (r) { return y0 + (r - 1) * ch - 1.5; };
    var stair = 'M' + sx(13) + ' ' + sy(2) + ' V' + sy(3) + ' H' + sx(14) + ' V' + sy(4) + ' H' + sx(15) + ' V' + sy(5) + ' H' + sx(16) + ' V' + sy(6) + ' H' + sx(17) + ' V' + sy(7) + ' H' + sx(18) + ' V' + sy(8);
    h += '<path d="' + stair + '" fill="none" stroke="' + BAD + '" stroke-width="4" class="' + (now ? 'w-tr' : '') + '"/>';
    return h + t(200, 268, 'metals (left)', { size: 20, c: '#cbd5e1' }) + t(520, 40, 'nonmetals (right, plus H)', { size: 18, c: Y });
  }
  function seaGrid(x, y, cols, rows, now, shift) {
    var h = '';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) h += '<circle cx="' + (x + c * 46) + '" cy="' + (y + r * 46) + '" r="16" fill="' + POS + '" stroke="rgba(0,0,0,.4)"/>' + t(x + c * 46, y + r * 46 + 7, '+', { size: 20, c: '#fff', w: 900 });
    return h + W.particles(x - 20, y - 22, cols * 46, rows * 46, cols * rows + 6, 1.2, true, SEA, 11);
  }
  var BONDS_F = { title: 'Bond type from the formula', steps: [
    { cap: 'Find each element on the periodic table. <b>Metals</b> are left of the staircase. <b>Nonmetals</b> are right of it (plus H).', svg: function (now) { return ptMini(now); } },
    { clear: true, cap: '<b>Li₂O</b>: lithium is a metal and oxygen is a nonmetal → <b>ionic</b>. Each Li <b>gives</b> its 1 outer electron to O. Then Li⁺, Li⁺, and O²⁻ stick together.', svg: function (now) {
      var a = spot(120, 140, 40, 0), b = spot(520, 140, 40, 0), o6 = spot(320, 140, 44, 7), o7 = spot(320, 140, 44, 6);
      var h = vring(120, 140, 'Li', 0, { r: 40 }) + vring(520, 140, 'Li', 0, { r: 40 }) + vring(320, 140, 'O', 6);
      h += hop(a[0], a[1], o6[0], o6[1], now, 0.6, 1.2) + hop(b[0], b[1], o7[0], o7[1], now, 1.2, 1.2);
      return h + later(t(120, 230, 'Li⁺', { size: 24, c: BAD }) + t(520, 230, 'Li⁺', { size: 24, c: BAD }) + t(320, 230, 'O²⁻', { size: 24, c: BL }) + t(320, 280, 'electrons given → ionic', { size: 20, c: Y }), now ? 2.6 : 0, now);
    } },
    { clear: true, cap: '<b>H₂S</b>: only nonmetals → <b>covalent</b>. The atoms <b>share</b> electrons. Each H–S bond is a shared pair.', svg: function (now) {
      var h = ball('S', 320, 140, 26);
      h += W.slide(ball('H', 266, 140, 18), -120, 0, 0, 0, now, 1.2, 0.3) + W.slide(ball('H', 374, 140, 18), 120, 0, 0, 0, now, 1.2, 0.3);
      h += later(lp(289, 140, [1, 0]) + lp(351, 140, [1, 0]), now ? 1.5 : 0, now);
      return h + later(t(320, 220, 'shared pairs → covalent', { size: 20, c: Y }), now ? 1.9 : 0, now);
    } },
    { clear: true, cap: '<b>Ni</b> (nickel): only a metal → <b>metallic</b>. The atoms let go of their outer electrons into a <b>sea of electrons</b> that moves freely.', svg: function (now) {
      return grp(seaGrid(200, 70, 6, 4, now), now ? 'w-pop' : '') + t(320, 285, '+ metal ions in a sea of electrons', { size: 18, c: SEA });
    } },
    { clear: true, cap: 'The check: metal + nonmetal → <b>ionic</b> (electrons given). Only nonmetals → <b>covalent</b> (electrons shared). Only metals → <b>metallic</b> (an electron sea).', svg: function (now) {
      var B = [['Ionic', 'metal + nonmetal', 'given', BAD], ['Covalent', 'nonmetals only', 'shared', Y], ['Metallic', 'metals only', 'electron sea', SEA]], h = '';
      B.forEach(function (b, i) { var x = 112 + i * 208; h += grp(W.box(x - 96, 60, 192, 180, { c: b[3] }) + t(x, 100, b[0], { size: 24, c: b[3] }) + t(x, 145, b[1], { size: 18 }) + t(x, 190, b[2], { size: 20, c: b[3] }), now ? 'w-pop' : '', now ? (i * 0.3).toFixed(1) : 0); });
      return h;
    } }
  ] };
  C.walk.reg('bonds', BONDS_F);
  C.walk.reg('bonds:f', BONDS_F);

  function circuit(x, lit, sample, now, begin) {
    var h = '<path d="M' + (x - 50) + ' 230 H' + (x - 90) + ' V90 H' + (x + 90) + ' V230 H' + (x + 50) + '" fill="none" stroke="#94a3b8" stroke-width="4"/>' +
      '<rect x="' + (x - 102) + '" y="140" width="24" height="40" rx="4" fill="#475569"/>' + t(x - 90, 130, '+', { size: 16, c: MU }) +
      '<circle cx="' + x + '" cy="90" r="20" fill="#1b1f3d" stroke="#c7cbe6" stroke-width="2"/>';
    var glow = '<circle cx="' + x + '" cy="90" r="30" fill="' + Y + '" opacity=".5"/><circle cx="' + x + '" cy="90" r="18" fill="' + Y + '"/>';
    if (lit) h += now ? later(glow, begin || 1, true) : glow;
    return h + sample;
  }
  C.walk.reg('bonds:lab', { title: 'Bond type from lab clues', steps: [
    { cap: 'Lab clue 1: does the <b>solid</b> conduct electricity? Only <b>metals</b> do, because their electrons move freely. A piece of <b>tin</b> lights the bulb → <b>metallic</b>.', svg: function (now) {
      return circuit(200, true, '<rect x="150" y="218" width="100" height="24" rx="4" fill="#cbd5e1"/>' + t(200, 270, 'solid tin', { size: 18 }), now, 0.8) +
        later(t(470, 120, 'conducts as a solid', { size: 20 }) + t(470, 160, '→ metallic', { size: 22, c: SEA }), now ? 1.2 : 0, now);
    } },
    { clear: true, cap: '<b>Potassium iodide</b> (KI): the solid does not conduct. It melts at <b>681 °C</b>: high (hundreds of degrees). Dissolved in water, it <b>conducts</b> → <b>ionic</b>.', svg: function (now) {
      return circuit(140, false, '<rect x="90" y="218" width="100" height="24" rx="4" fill="#f8fafc"/>' + t(140, 270, 'solid KI: off', { size: 18 }), false) +
        circuit(380, true, '<path d="M330 200 v44 h100 v-44" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="332" y="214" width="96" height="28" fill="' + BL + '" opacity=".5"/>' + t(380, 270, 'dissolved KI: on', { size: 18 }), now, 1) +
        later(t(560, 150, 'mp 681 °C', { size: 20, c: Y }) + t(560, 190, '→ ionic', { size: 22, c: BAD }), now ? 1.6 : 0, now);
    } },
    { clear: true, cap: '<b>Naphthalene</b> (mothballs): it melts at about <b>80 °C</b> (low), and it never conducts → <b>covalent</b>. Its molecules are only weakly held to each other.', svg: function (now) {
      return circuit(200, false, '<rect x="150" y="218" width="100" height="24" rx="4" fill="#e5e7eb"/>' + t(200, 270, 'naphthalene: off', { size: 18 }), false) +
        later(t(470, 120, 'mp about 80 °C (low)', { size: 20 }) + t(470, 160, 'never conducts', { size: 20 }) + t(470, 200, '→ covalent', { size: 22, c: Y }), now ? 0.6 : 0, now);
    } },
    { clear: true, cap: 'The check: conducts as a solid → <b>metallic</b>. High melting point, conducts only when melted or dissolved → <b>ionic</b>. Low melting point, never conducts → <b>covalent</b>.', svg: function (now) {
      var R = [['Conducts as a solid?', 'metallic', SEA], ['High mp, conducts dissolved?', 'ionic', BAD], ['Low mp, never conducts?', 'covalent', Y]], h = '';
      R.forEach(function (r, i) { var y = 60 + i * 76; h += grp(W.box(30, y, 330, 50, { c: LN, fill: '#1b1f3d' }) + t(45, y + 32, r[0], { size: 18, a: 'start' }) + W.arrow(370, y + 25, 420, y + 25, { c: r[2] }) + t(510, y + 33, r[1], { size: 24, c: r[2] }), now ? 'w-in' : '', now ? (i * 0.4).toFixed(1) : 0); });
      return h;
    } }
  ] });

  /* particle pictures: one panel per step */
  function ionGrid(x, y, cols, rows, sp, shiftTop) {
    var h = '';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var px = x + c * sp + (shiftTop && r < rows / 2 ? sp : 0), py = y + r * sp, neg = (r + c) % 2;
      h += jig('<circle cx="' + px + '" cy="' + py + '" r="' + (neg ? 17 : 14) + '" fill="' + (neg ? NEG : POS) + '" stroke="rgba(0,0,0,.4)"/>' + t(px, py + 7, neg ? '−' : '+', { size: 20, c: '#fff', w: 900 }), r * cols + c, 1.2);
    }
    return h;
  }
  function panel(i, inner, lab, col, now) { var x = 15 + i * 207; return grp(W.box(x, 40, 196, 200, { c: LN, fill: '#151833' }) + inner + t(x + 98, 274, lab, { size: 22, c: col }), now ? 'w-pop' : ''); }
  C.walk.reg('bonds:pic', { title: 'Bond type from a particle picture', steps: [
    { cap: 'Zoomed-in pictures. A grid of <b>+ and − ions</b>, taking turns in a pattern → <b>ionic</b>.', svg: function (now) { return panel(0, ionGrid(48, 78, 4, 4, 42), 'ionic', BAD, now); } },
    { cap: 'Separate <b>clusters</b> of atoms (molecules) with space between them → <b>covalent</b>.', svg: function (now) {
      var M = [[262, 90], [342, 110], [282, 170], [365, 195], [270, 224]], h = '';
      M.forEach(function (p, i) { h += jig(ball('H', p[0] - 14, p[1], 16) + ball('Br', p[0] + 12, p[1], 18), i, 2); });
      return panel(1, h, 'covalent', Y, now);
    } },
    { cap: 'A grid of <b>+ metal ions</b> with loose electrons everywhere → <b>metallic</b>.', svg: function (now) {
      var h = '';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) h += '<circle cx="' + (466 + c * 42) + '" cy="' + (78 + r * 42) + '" r="15" fill="' + POS + '" stroke="rgba(0,0,0,.4)"/>' + t(466 + c * 42, 85 + r * 42, '+', { size: 20, c: '#fff', w: 900 });
      return panel(2, h + W.particles(436, 50, 176, 180, 20, 1.3, true, SEA, 5), 'metallic', SEA, now);
    } },
    { cap: 'The check: + and − ions in a pattern → ionic. Separate molecules → covalent. + ions in a sea of electrons → metallic.', svg: function (now) {
      return grp('<rect x="15" y="250" width="610" height="36" fill="none" stroke="' + GOOD + '" stroke-width="3" rx="10"/>', now ? 'w-pulse' : '');
    } }
  ] });

  var BONDS_MODEL = { title: 'Explain with the bonding model', steps: [
    { cap: 'Two models. <b>Ionic</b>: + and − ions locked in a pattern that takes turns. <b>Metallic</b>: + metal ions in a sea of moving electrons.', svg: function (now) {
      return grp(ionGrid(60, 80, 6, 4, 42) + t(165, 268, 'ionic', { size: 22, c: BAD }), now ? 'w-pop' : '') + grp(seaGrid(370, 80, 5, 4, now) + t(462, 268, 'metallic', { size: 22, c: SEA }), now ? 'w-pop' : '', 0.4);
    } },
    { clear: true, cap: 'Hit the ionic crystal. The top layers slide over <b>one spot</b>. Now + sits on + and − sits on −. Like charges <b>repel</b>, so it cracks apart: ionic solids are <b>brittle</b>.', svg: function (now) {
      var top = '', bot = '', sp = 42, x = 40, y = 80;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
        var px = x + c * sp, py = y + r * sp, neg = (r + c) % 2, ion = '<circle cx="' + px + '" cy="' + py + '" r="' + (neg ? 17 : 14) + '" fill="' + (neg ? NEG : POS) + '" stroke="rgba(0,0,0,.4)"/>' + t(px, py + 7, neg ? '−' : '+', { size: 20, c: '#fff', w: 900 });
        if (r < 2) top += ion; else bot += ion;
      }
      var kt = 'values="0 0;42 0;42 0;42 -26" keyTimes="0;.35;.6;1" dur="3.2s" fill="freeze"';
      var h = (now ? '<g><animateTransform attributeName="transform" type="translate" ' + kt + '/>' + top + '</g>' : '<g transform="translate(42 -26)">' + top + '</g>') + bot;
      var xs = '';
      for (var c2 = 1; c2 < 6; c2++) xs += t(x + c2 * sp, y + 1.5 * sp + 8, '✕', { size: 20, c: BAD, w: 900 });
      h += later(xs, now ? 1.2 : 0, now);
      return h + later(t(165, 280, 'repel → brittle', { size: 22, c: BAD }), now ? 2.4 : 0, now);
    } },
    { cap: 'Hit the metal. The layers slide too, but the electrons <b>flow right along</b> and keep holding the ions. Nothing repels, so it bends: metals are <b>malleable</b>.', svg: function (now) {
      var top = '', bot = '';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { var ion = '<circle cx="' + (380 + c * 46) + '" cy="' + (80 + r * 46) + '" r="16" fill="' + POS + '" stroke="rgba(0,0,0,.4)"/>' + t(380 + c * 46, 87 + r * 46, '+', { size: 20, c: '#fff', w: 900 }); if (r < 2) top += ion; else bot += ion; }
      var tg = now ? '<g><animateTransform attributeName="transform" type="translate" values="0 0;46 0" dur="1.4s" fill="freeze"/>' + top + '</g>' : '<g transform="translate(46 0)">' + top + '</g>';
      return tg + bot + W.particles(370, 58, 276, 184, 26, 1.2, true, SEA, 9) + later(t(480, 280, 'electrons follow → bends', { size: 22, c: GOOD }), now ? 1.6 : 0, now);
    } },
    { clear: true, cap: 'To conduct, charged particles must <b>move</b>. Solid metal: electrons move → conducts. Solid ionic: the ions are locked → no. Melted or dissolved: the ions move → conducts.', svg: function (now) {
      var a = '', i;
      for (i = 0; i < 6; i++) a += '<circle cx="' + (40 + (i % 3) * 50) + '" cy="' + (110 + Math.floor(i / 3) * 50) + '" r="14" fill="' + POS + '"/>';
      for (i = 0; i < 6; i++) a += '<circle cx="20" cy="' + (100 + (i % 3) * 35) + '" r="5" fill="' + SEA + '"><animate attributeName="cx" values="20;190" dur="1.6s" begin="' + (i * 0.27).toFixed(2) + 's" repeatCount="indefinite"/></circle>';
      var b = ionGrid(250, 110, 3, 2, 46);
      var c = '<path d="M450 80 v150 h170 v-150" fill="none" stroke="#c7cbe6" stroke-width="2"/><rect x="452" y="120" width="166" height="108" fill="' + BL + '" opacity=".25"/>';
      [[480, 150, 1], [540, 190, 0], [590, 140, 1], [500, 205, 0], [570, 215, 1]].forEach(function (p, j) { var ion = '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] ? 13 : 15) + '" fill="' + (p[2] ? POS : NEG) + '"/>' + t(p[0], p[1] + 6, p[2] ? '+' : '−', { size: 18, c: '#fff', w: 900 }); c += '<g><animateTransform attributeName="transform" type="translate" values="0 0;' + (j % 2 ? 14 : -14) + ' 6;0 0" dur="' + (2 + j * 0.3).toFixed(1) + 's" repeatCount="indefinite"/>' + ion + '</g>'; });
      return grp(a + t(105, 270, 'metal: yes', { size: 20, c: GOOD }), now ? 'w-pop' : '') + grp(b + t(296, 270, 'ionic solid: no', { size: 20, c: BAD }), now ? 'w-pop' : '', 0.4) + grp(c + t(535, 270, 'dissolved: yes', { size: 20, c: GOOD }), now ? 'w-pop' : '', 0.8);
    } },
    { clear: true, cap: 'The check: explain with the model. Like charges meet → repel → <b>brittle</b>. Electron sea → <b>bendable</b> and <b>conducts</b>. Moving charges → conducts.', svg: function (now) {
      var R = [['ionic + hammer', '+ meets + → brittle', BAD], ['metal + hammer', 'sea holds → bends', GOOD], ['conducting', 'needs moving charges', Y]], h = '';
      R.forEach(function (r, i) { var y = 70 + i * 74; h += grp(t(60, y, r[0], { size: 20, a: 'start' }) + W.arrow(270, y - 6, 320, y - 6, { c: r[2] }) + t(340, y, r[1], { size: 20, a: 'start', c: r[2] }), now ? 'w-in' : '', now ? (i * 0.4).toFixed(1) : 0); });
      return h;
    } }
  ] };
  C.walk.reg('bonds-a', BONDS_MODEL);
  C.walk.reg('bonds:model', BONDS_MODEL);
})();
