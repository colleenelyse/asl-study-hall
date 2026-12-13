/* asl.cool/chem: shared chemistry code (2026-12-08). Colleen: practice for her ASL students who take Chem Prep and need better study tools.
   No sign-in and nothing sent anywhere: stars are kept in this browser only (localStorage aslcool-chem-v1).
   Everything here is drawn in code (atoms are SVG spheres), so no pictures are needed. */
(function () {
  'use strict';
  var C = window.Chem = {};
  /* 2026-12-11 Teacher Portal: closed units stay out of mixed practice. features.json unit ids are 'u' + the unit number.
     C.actOpen: an activity (id like 'heat', or the ACT object) is open if any unit that lists it is open. */
  C.unitOpen = function (n) { n = String(n); return !window.ASLF || window.ASLF.show(/^\d+$/.test(n) ? 'u' + n : n); };
  C.actOpen = function (x) {
    var ids = typeof x === 'string' ? [x] : Object.keys(C.A || {}).filter(function (k) { return C.A[k] === x; }), any = false, open = false;
    (C.UNITS || []).forEach(function (u) { u.acts.forEach(function (a) { if (ids.indexOf(a[0]) >= 0) { any = true; if (C.unitOpen(u.n)) open = true; } }); });
    return !any || open;
  };
  C.NONE_OPEN = 'Your teacher hasn’t opened any units for this yet.';
  /* per-question switch (2026-12-11): C.qOff(text) = a teacher hid this question from students (always false for a signed-in teacher);
     C.qBtn(text, label) = the teacher's 🙈 toggle ('' for students). A written bank item's prompt (C.qText) is an object's q text or an
     array whose first item is a sentence. C.pick / C.shuffle leave hidden items out (all of them hidden = keep the list as it is), and
     the first written item C.pick chooses while a problem is made becomes p._q, so C.flow shows the toggle under it.
     Problems made only from numbers have no p._q: they can't be hidden. */
  C.qOff = function (t) { return !!(t && window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); };
  C.qBtn = function (t, label) { return t && window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, label || '') : ''; };
  C.qText = function (x) {
    if (!x || typeof x !== 'object') return null;
    if (typeof x.q === 'string' && x.q.length > 11) return x.q;
    return Array.isArray(x) && typeof x[0] === 'string' && x[0].length >= 20 && x[0].indexOf(' ') > 0 ? x[0] : null;
  };
  function qKeep(a) {
    if (!Array.isArray(a) || !window.ASLF || !window.ASLF.qOff) return a;
    var b = a.filter(function (x) { return !C.qOff(C.qText(x)); });
    return b.length ? b : a;
  }
  var qSeen = null; /* the first written bank item C.pick chose since C.qMark() */
  /* only a bank item the problem actually asks (its text is in the problem's intro or first step) gets the toggle */
  function qNorm(t) { return String(t || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function qShown(p, t) { var st = p.steps && p.steps[0]; return qNorm((p.intro || '') + ' ' + (st && typeof st.q === 'string' ? st.q : '')).indexOf(qNorm(t)) >= 0; }
  C.qMark = function () { qSeen = null; };
  C.qGot = function () { return qSeen; };
  /* 2026-12-10 audit 10 (her standards, section 15): one drawn icon per KIND of activity (kit/icons.js), not emoji */
  C.actType = function (id) {
    id = String(id || '');
    if (id === 'ptable' || id === 'table') return 'table';
    if (/^(elcards|labcards|ions|words|cards)/.test(id)) return 'cards';
    if (/^detect/.test(id)) return 'game';
    if (id === 'testday') return 'test';
    if (/^(review|ureview|labreview|missed)/.test(id)) return 'review';
    if (id === 'math' || id === 'glossary') return 'book';
    if (id === 'labs') return 'lab';
    var a = C.A && C.A[id]; if ((a && (a.lab || a.page)) || /lab$/.test(id)) return 'lab';
    return 'practice';
  };
  C.ico = function (type, label) { return window.KICON ? window.KICON(type, label) : ''; };
  /* page titles that still start with an emoji (labs, games, review pages): swap it for the type icon */
  var EMO = /^\s*(?:\p{Extended_Pictographic}|[\u2600-\u27BF])(?:\uFE0F|\u200D(?:\p{Extended_Pictographic}|[\u2600-\u27BF])\uFE0F?)*\s*/u;
  /* walkthroughs: a problem maker can say which kind of problem it made (C.tw(p, 'ion')), so the matching movie plays */
  C.tw = function (p, m) { if (p && typeof p === 'object' && m) p._walk = m; return p; };
  C.noEmo = function (s) { return String(s || '').replace(EMO, ''); };
  var EMO_T = { '🧪': 'lab', '🃏': 'cards', '🎮': 'game', '🎯': 'review', '🔁': 'review', '📝': 'test', '📖': 'book', '🔎': 'game' };
  C.iconHeads = function (root, id) {
    (root || document).querySelectorAll('h2, .sem').forEach(function (h) {
      if (h.querySelector('.k-ic')) return;
      var n = h.firstChild; if (!n || n.nodeType !== 3) return;
      var m = n.nodeValue.match(EMO); if (!m) return;
      var e = m[0].trim(), type = h.tagName === 'H2' && (h.closest('.levelhead') || (h.previousElementSibling && h.previousElementSibling.classList.contains('back'))) ? C.actType(id) : EMO_T[e.replace(/️/g, '')];
      if (!type || e === '⚡') return;
      n.nodeValue = n.nodeValue.slice(m[0].length);
      h.insertAdjacentHTML('afterbegin', C.ico(type) + ' ');
    });
  };

  /* ---------- small helpers ---------- */
  C.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  C.pick = function (a) { a = qKeep(a); var x = a[Math.floor(Math.random() * a.length)]; if (qSeen === null) qSeen = C.qText(x); return x; };
  C.shuffle = function (a) { a = qKeep(a).slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  C.gcd = gcd;

  /* ---------- formulas and equations ---------- */
  function parsePart(s) {
    var stack = [{}], i = 0;
    function num() { var m = s.slice(i).match(/^\d+/); if (m) { i += m[0].length; return parseInt(m[0], 10); } return 1; }
    while (i < s.length) {
      var c = s[i];
      if (c === '(' || c === '[') { stack.push({}); i++; }
      else if (c === ')' || c === ']') {
        i++; var n = num(); if (stack.length < 2) throw 'There is an extra ")" in ' + s;
        var top = stack.pop(), under = stack[stack.length - 1];
        for (var k in top) under[k] = (under[k] || 0) + top[k] * n;
      }
      else if (/[A-Z]/.test(c)) { var el = c; i++; if (i < s.length && /[a-z]/.test(s[i])) { el += s[i]; i++; } var n2 = num(), t = stack[stack.length - 1]; t[el] = (t[el] || 0) + n2; }
      else throw 'I don’t understand "' + c + '" in ' + s + '. Element symbols start with a capital letter.';
    }
    if (stack.length !== 1) throw 'A "(" is never closed in ' + s;
    return stack[0];
  }
  C.parseFormula = function (f) {
    var parts = f.split(/[·*.]/), atoms = {}, order = [];
    parts.forEach(function (p, idx) {
      var mult = 1;
      if (idx > 0) { var m = p.match(/^\d+/); if (m) { mult = parseInt(m[0], 10); p = p.slice(m[0].length); } }
      var a = parsePart(p);
      Object.keys(a).forEach(function (k) { if (!(k in atoms)) order.push(k); atoms[k] = (atoms[k] || 0) + a[k] * mult; });
    });
    if (!order.length) throw 'Something is missing between the + signs.';
    return { atoms: atoms, order: order };
  };
  C.parseEquation = function (str) {
    var s = String(str).replace(/\([a-z]{1,3}\)/g, '').replace(/\s+/g, ' ').trim();      // (s), (aq), (g), (l) are fine to type; they are ignored here
    var sides = s.split(/\s*(?:-+>|→|⟶|=+>|=)\s*/);
    if (sides.length !== 2 || !sides[0] || !sides[1]) throw 'Put one arrow between the two sides, like  H2 + O2 -> H2O';
    var comps = [];
    sides.forEach(function (side, si) {
      side.split('+').forEach(function (raw) {
        var f = raw.replace(/\s/g, '').replace(/^\d+(?=[A-Z(\[])/, '');
        if (!f) throw 'There is an extra + sign.';
        var p = C.parseFormula(f);
        comps.push({ f: f, atoms: p.atoms, order: p.order, side: si });
      });
    });
    var els = [], L = {}, R = {};
    comps.forEach(function (c) { c.order.forEach(function (e) { if (els.indexOf(e) < 0) els.push(e); (c.side ? R : L)[e] = 1; }); });
    var missing = els.filter(function (e) { return !L[e] || !R[e]; });
    if (missing.length) throw missing.join(', ') + ' is only on one side, so this can’t balance. Check the formulas.';
    var ans = solve(comps, els);
    if (!ans) throw 'I can’t find one balanced answer for this. Check the formulas.';
    return { comps: comps, els: els, answer: ans, text: s };
  };
  function fr(n, d) { if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return [n / g, d / g]; }
  function fsub(a, b) { return fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function fmul(a, b) { return fr(a[0] * b[0], a[1] * b[1]); }
  function fdiv(a, b) { return fr(a[0] * b[1], a[1] * b[0]); }
  /* the smallest whole-number coefficients (null when there is no single answer) */
  function solve(comps, els) {
    var n = comps.length;
    var M = els.map(function (e) { return comps.map(function (c) { return fr((c.atoms[e] || 0) * (c.side ? -1 : 1)); }); });
    var piv = [], r = 0;
    for (var c = 0; c < n && r < M.length; c++) {
      var i = r; while (i < M.length && M[i][c][0] === 0) i++;
      if (i === M.length) continue;
      var tmp = M[i]; M[i] = M[r]; M[r] = tmp;
      var pv = M[r][c]; M[r] = M[r].map(function (x) { return fdiv(x, pv); });
      for (var j = 0; j < M.length; j++) if (j !== r && M[j][c][0] !== 0) { var f = M[j][c]; M[j] = M[j].map(function (x, k) { return fsub(x, fmul(f, M[r][k])); }); }
      piv.push(c); r++;
    }
    var free = []; for (var k = 0; k < n; k++) if (piv.indexOf(k) < 0) free.push(k);
    if (free.length !== 1) return null;
    var fc = free[0], x = []; x[fc] = fr(1);
    piv.forEach(function (pc, ri) { x[pc] = fr(-M[ri][fc][0], M[ri][fc][1]); });
    var L = 1; x.forEach(function (v) { L = L * v[1] / gcd(L, v[1]); });
    var ints = x.map(function (v) { return v[0] * L / v[1]; });
    if (ints.every(function (v) { return v < 0; })) ints = ints.map(function (v) { return -v; });
    if (ints.some(function (v) { return v <= 0; })) return null;
    var g = ints.reduce(gcd); return ints.map(function (v) { return v / g; });
  }
  C.solve = solve;
  /* H2SO4 -> H<sub>2</sub>SO<sub>4</sub> */
  C.fmt = function (f) {
    var h = String(f).replace(/[<>&"]/g, '');
    h = h.replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>');
    return h.replace(/[*.]/g, '·');
  };
  C.chargeTxt = function (q) { var a = Math.abs(q); return (a > 1 ? a : '') + (q > 0 ? '+' : '−'); };

  /* ---------- atom colors (close to the usual model-kit colors) ---------- */
  var COLORS = { H: '#f4f4f5', C: '#55555f', O: '#ef4444', N: '#3b82f6', Cl: '#22c55e', F: '#a3e635', Br: '#9f1239', I: '#7c3aed',
    Na: '#a855f7', K: '#8b5cf6', Li: '#c084fc', S: '#facc15', P: '#f97316', Fe: '#ea580c', Mg: '#14b8a6', Al: '#94a3b8', Ca: '#0ea5e9',
    Cu: '#c2763a', Zn: '#64748b', Ag: '#cbd5e1', Ba: '#10b981', Pb: '#475569', Mn: '#db2777', Hg: '#9ca3af', Au: '#eab308' };
  var EXTRA = ['#f472b6', '#2dd4bf', '#fb923c', '#818cf8', '#a78bfa', '#4ade80'];
  function col(e) { if (!COLORS[e]) { COLORS[e] = EXTRA[Object.keys(COLORS).length % EXTRA.length]; } return COLORS[e]; }
  C.col = col;
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(c, to, t) { var a = hex(c), b = hex(to); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; }
  function light(c) { var a = hex(c); return (a[0] * 299 + a[1] * 587 + a[2] * 114) / 1000 > 150; }
  C.textOn = function (e) { return light(col(e)) ? '#1f2937' : '#fff'; };

  /* one shared set of gradients, made the first time an element is drawn */
  var defs = null, made = {};
  function grad(e) {
    var id = 'cg-' + e;
    if (made[id]) return id;
    if (!defs) {
      var holder = document.createElementNS('http:' + '/' + '/www.w3.org/2000/svg', 'svg');
      holder.setAttribute('width', '0'); holder.setAttribute('height', '0'); holder.setAttribute('aria-hidden', 'true'); holder.style.position = 'absolute';
      defs = document.createElementNS('http:' + '/' + '/www.w3.org/2000/svg', 'defs'); holder.appendChild(defs); document.body.appendChild(holder);
    }
    var c = col(e);
    defs.insertAdjacentHTML('beforeend', '<radialGradient id="' + id + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="' + mix(c, '#ffffff', 0.75) + '"/>' +
      '<stop offset=".45" stop-color="' + c + '"/><stop offset="1" stop-color="' + mix(c, '#000000', 0.45) + '"/></radialGradient>');
    made[id] = 1; return id;
  }
  function size(e) { return e === 'H' ? 0.62 : (e === 'F' || e === 'O' || e === 'N' || e === 'C') ? 0.85 : 1; }
  function ball(e, x, y, r, label) {
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="url(#' + grad(e) + ')" stroke="rgba(0,0,0,.35)" stroke-width="1"/>' +
      (label ? '<text x="' + x.toFixed(1) + '" y="' + (y + r * 0.36).toFixed(1) + '" text-anchor="middle" font-size="' + (r * (e.length > 1 ? 0.9 : 1.05)).toFixed(1) + '" font-weight="800" fill="' + C.textOn(e) + '" font-family="system-ui,sans-serif">' + e + '</text>' : '');
  }
  C.ball = ball;
  /* one atom: a shaded ball with its symbol */
  C.atom = function (e, px) {
    px = px || 22; var r = px / 2 - 1;
    return '<svg class="ball" width="' + px + '" height="' + px + '" viewBox="0 0 ' + px + ' ' + px + '" aria-label="' + e + ' atom" role="img">' + ball(e, px / 2, px / 2, r, true) + '</svg>';
  };
  /* a molecule or ion drawn as touching balls: one center atom with the others around it. Big molecules return '' (the caller shows a count instead).
     o = { px: height, charge: +2 } */
  C.molecule = function (atoms, order, o) {
    o = o || {}; var px = o.px || 44, list = [];
    order.forEach(function (e) { for (var k = 0; k < atoms[e]; k++) list.push(e); });
    if (list.length > 9) return '';
    var R = px * 0.3, pad = 2, parts = [], w, h;
    if (list.length === 1) { w = h = R * 2 + pad * 2; parts.push(ball(list[0], w / 2, h / 2, R, true)); }
    else if (list.length === 2) {
      var r1 = R * size(list[0]), r2 = R * size(list[1]), d = (r1 + r2) * 0.78;
      w = r1 + d + r2 + pad * 2; h = Math.max(r1, r2) * 2 + pad * 2;
      parts.push(ball(list[0], pad + r1, h / 2, r1, true), ball(list[1], pad + r1 + d, h / 2, r2, true));
    } else {
      /* the center: the element with the fewest atoms that is not H (CO2 -> C, H2O -> O, SO4 -> S, NH3 -> N) */
      var cand = order.filter(function (e) { return e !== 'H'; }), center = (cand.length ? cand : order).slice().sort(function (a, b) { return atoms[a] - atoms[b]; })[0];
      var rest = list.slice(); rest.splice(rest.indexOf(center), 1);
      var rc = R * size(center), ring = rest.length, maxr = 0; rest.forEach(function (e) { maxr = Math.max(maxr, R * size(e)); });
      var dist = rc + maxr * 0.55; w = h = (dist + maxr) * 2 + pad * 2;
      var start = ring === 2 ? -Math.PI / 2 - 0.9 : ring === 3 ? -Math.PI / 2 : -Math.PI / 2 - Math.PI / ring;
      var step = ring === 2 ? 1.8 : 2 * Math.PI / ring;
      if (ring === 2 && center === 'C') { start = 0; step = Math.PI; }      // CO2 is straight
      rest.forEach(function (e, i) { var a = start + i * step; parts.push(ball(e, w / 2 + Math.cos(a) * dist, h / 2 + Math.sin(a) * dist, R * size(e), true)); });
      parts.push(ball(center, w / 2, h / 2, rc, true));
    }
    var badge = '';
    if (o.charge) {
      var t = C.chargeTxt(o.charge), br = Math.max(9, px * 0.2), bw = br * (t.length > 1 ? 2.3 : 2);
      w += bw * 0.55; h += br * 0.4;
      badge = '<rect x="' + (w - bw - 1).toFixed(1) + '" y="1" width="' + bw.toFixed(1) + '" height="' + (br * 2 - 2).toFixed(1) + '" rx="' + (br - 1).toFixed(1) + '" fill="' + (o.charge > 0 ? '#dc2626' : '#2563eb') + '" stroke="#fff" stroke-width="1.5"/>' +
        '<text x="' + (w - bw / 2 - 1).toFixed(1) + '" y="' + (br + br * 0.38).toFixed(1) + '" text-anchor="middle" font-size="' + (br * 1.05).toFixed(1) + '" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">' + t + '</text>';
      parts = parts.map(function (p) { return p.replace(/cy="([\d.]+)"/, function (m, y) { return 'cy="' + (+y + br * 0.4).toFixed(1) + '"'; }).replace(/ y="([\d.]+)"/, function (m, y) { return ' y="' + (+y + br * 0.4).toFixed(1) + '"'; }); });
    }
    return '<svg class="mol-svg" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" viewBox="0 0 ' + w.toFixed(1) + ' ' + h.toFixed(1) + '" role="img" aria-label="' + C.esc(o.label || order.join('')) + '">' + parts.join('') + badge + '</svg>';
  };
  /* a Bohr model: protons (+) and neutrons in the middle, electrons on rings that turn slowly. shells = [2, 8, 1] */
  /* electron rings for the first 20 elements: 2, 8, 8, 2 */
  C.shellsOf = function (n) { var caps = [2, 8, 8, 8], out = []; for (var i = 0; n > 0; i++) { var k = Math.min(n, caps[i] || 8); out.push(k); n -= k; } return out; };
  /* a Bohr model. Every ring shows all its spots as dotted circles (2 on the first ring, 8 on the others); electrons fill them
     one per side first, then in pairs, like Lewis dots. o = { outer: true } highlights the outer (valence) ring. */
  C.bohr = function (p, nN, shells, px, sym, o) {
    o = o || {};
    px = px || 200; var c = px / 2, out = [], nuc = [], i;
    var gap = (c - 16) / (shells.length + 0.8), nr = Math.min(gap * 0.9, 28);
    for (i = 0; i < shells.length; i++) {
      var rr = nr + gap * (i + 0.8), cap = i === 0 ? 2 : Math.max(8, shells[i]), outer = o.outer && i === shells.length - 1;
      out.push('<g class="shell" style="animation-duration:' + (18 + i * 10) + 's"><circle cx="' + c + '" cy="' + c + '" r="' + rr.toFixed(1) + '" fill="none" stroke="' + (outer ? '#f5c537' : '#94a3b8') + '" stroke-width="' + (outer ? 2.5 : 1) + '" stroke-dasharray="3 4"/>');
      var spots = [];
      if (cap === 2) spots = [-Math.PI / 2, Math.PI / 2];
      else if (cap === 8) { var off = Math.min(0.28, 7.5 / rr); [0, 1].forEach(function (half) { for (var j = 0; j < 4; j++) spots.push(-Math.PI / 2 + j * Math.PI / 2 + (half ? off : -off)); }); }
      else for (var k0 = 0; k0 < cap; k0++) spots.push(2 * Math.PI * k0 / cap - Math.PI / 2);
      spots.forEach(function (a, k) {
        var x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr;
        out.push(k < shells[i] ? ballE(x, y) : '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="rgba(18,20,42,.6)" stroke="' + (outer ? '#f5c537' : '#7d84b0') + '" stroke-width="1.2" stroke-dasharray="2 1.6"/>');
      });
      out.push('</g>');
    }
    var total = Math.min(p + nN, 14), pr = Math.max(4, nr / 3.2), pp = Math.max(1, Math.round(total * p / (p + nN)));      // a big nucleus is drawn with up to 14 balls, protons and neutrons mixed
    for (i = 0; i < total; i++) {
      var ang = i * 2.4, rad = pr * 1.05 * Math.sqrt(i), isP = Math.floor((i + 1) * pp / total) > Math.floor(i * pp / total);
      nuc.push({ x: c + Math.cos(ang) * rad, y: c + Math.sin(ang) * rad, p: isP });
    }
    nuc.reverse().forEach(function (n) {
      out.push('<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + pr.toFixed(1) + '" fill="url(#' + grad(n.p ? '_p' : '_n') + ')" stroke="rgba(0,0,0,.3)"/>' +
        (n.p ? '<text x="' + n.x.toFixed(1) + '" y="' + (n.y + pr * 0.4).toFixed(1) + '" text-anchor="middle" font-size="' + (pr * 1.3).toFixed(1) + '" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">+</text>' : ''));
    });
    if (sym) out.push('<text x="' + c + '" y="' + (px - 4) + '" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor" font-family="system-ui,sans-serif">' + C.esc(sym) + '</text>');
    function ballE(x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="url(#' + grad('_e') + ')" stroke="rgba(0,0,0,.3)"/><text x="' + x.toFixed(1) + '" y="' + (y + 2.2).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">−</text>'; }
    return '<svg class="bohr" width="' + px + '" height="' + px + '" viewBox="0 0 ' + px + ' ' + px + '" role="img" aria-label="Atom model">' + out.join('') + '</svg>';
  };
  /* the valence picture for any main-group element: full rings up to Ca, otherwise the inner rings packed into a core
     and the same outer ring (8 dotted spots, valence electrons filled in). Same look as C.bohr. */
  C.valencePic = function (sym, px) {
    var e = C.ptBy && C.ptBy[sym]; if (!e) return '';
    px = px || 160;
    var v = e.s === 'He' ? 2 : e.g <= 2 ? e.g : e.g >= 13 ? e.g - 10 : null;
    if (e.z <= 20) return C.bohr(e.z, Math.round(parseFloat(e.m)) - e.z, C.shellsOf(e.z), px, sym, { outer: true });
    if (v == null) return '';
    var c = px / 2, rr = px * 0.36, cr = px * 0.2, out = [];
    out.push('<circle cx="' + c + '" cy="' + c + '" r="' + cr.toFixed(1) + '" fill="#2a2f57" stroke="#94a3b8" stroke-dasharray="3 4"/>');
    out.push('<text x="' + c + '" y="' + (c - 2) + '" text-anchor="middle" font-size="' + (cr * 0.62).toFixed(1) + '" font-weight="900" fill="#eef0fa" font-family="system-ui,sans-serif">' + sym + '</text>');
    out.push('<text x="' + c + '" y="' + (c + cr * 0.5) + '" text-anchor="middle" font-size="' + (cr * 0.3).toFixed(1) + '" fill="#a4aaca" font-family="system-ui,sans-serif">+ inner rings</text>');
    out.push('<g class="shell" style="animation-duration:40s"><circle cx="' + c + '" cy="' + c + '" r="' + rr.toFixed(1) + '" fill="none" stroke="#f5c537" stroke-width="2.5" stroke-dasharray="3 4"/>');
    var off = Math.min(0.28, 7.5 / rr), spots = [];
    [0, 1].forEach(function (half) { for (var j = 0; j < 4; j++) spots.push(-Math.PI / 2 + j * Math.PI / 2 + (half ? off : -off)); });
    spots.forEach(function (a, k) {
      var x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr;
      out.push(k < v ? '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="url(#' + grad('_e') + ')" stroke="rgba(0,0,0,.3)"/><text x="' + x.toFixed(1) + '" y="' + (y + 2.2).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">−</text>'
        : '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="rgba(18,20,42,.6)" stroke="#f5c537" stroke-width="1.2" stroke-dasharray="2 1.6"/>');
    });
    out.push('</g>');
    return '<svg class="bohr" width="' + px + '" height="' + px + '" viewBox="0 0 ' + px + ' ' + px + '" role="img" aria-label="' + sym + ' with ' + v + ' valence electrons">' + out.join('') + '</svg>';
  };
  COLORS._p = '#dc2626'; COLORS._n = '#9ca3af'; COLORS._e = '#2563eb';

  /* ---------- ions, formulas, solubility, activity series ---------- */
  C.ION = {
    Li: 1, Na: 1, K: 1, Ag: 1, NH4: 1, H: 1, Mg: 2, Ca: 2, Ba: 2, Zn: 2, Cu: 2, Pb: 2, Fe: 3, Al: 3,
    F: -1, Cl: -1, Br: -1, I: -1, OH: -1, NO3: -1, O: -2, S: -2, SO4: -2, CO3: -2, N: -3, PO4: -3
  };
  C.POLY = { NH4: 'ammonium', OH: 'hydroxide', NO3: 'nitrate', SO4: 'sulfate', CO3: 'carbonate', PO4: 'phosphate', NO2: 'nitrite', SO3: 'sulfite', PO3: 'phosphite', C2H3O2: 'acetate', ClO3: 'chlorate', ClO2: 'chlorite' };
  C.NAMES = { H: 'hydrogen', Li: 'lithium', Na: 'sodium', K: 'potassium', Ag: 'silver', Mg: 'magnesium', Ca: 'calcium', Ba: 'barium', Zn: 'zinc', Cu: 'copper', Pb: 'lead',
    Fe: 'iron', Al: 'aluminum', F: 'fluorine', Cl: 'chlorine', Br: 'bromine', I: 'iodine', O: 'oxygen', S: 'sulfur', N: 'nitrogen', C: 'carbon' };
  C.DIATOMIC = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'];
  /* a compound from a positive and a negative ion with the given counts: Ca, 1, NO3, 2 -> Ca(NO3)2 */
  C.formulaOf = function (cat, nc, an, na) {
    function part(s, n) { return n === 1 ? s : (C.POLY[s] ? '(' + s + ')' + n : s + n); }
    if (cat === 'H' && an === 'OH') return 'H2O';
    return part(cat, nc) + part(an, na);
  };
  C.counts = function (cat, an) { var p = C.ION[cat], q = -C.ION[an], g = gcd(p, q); return [q / g, p / g]; };
  C.compound = function (cat, an) { var n = C.counts(cat, an); return C.formulaOf(cat, n[0], an, n[1]); };
  /* simplified solubility rules (the usual high school table) */
  C.soluble = function (cat, an) {
    if (['Li', 'Na', 'K', 'NH4'].indexOf(cat) >= 0 || an === 'NO3') return true;
    if (['Cl', 'Br', 'I'].indexOf(an) >= 0) return ['Ag', 'Pb'].indexOf(cat) < 0;
    if (an === 'SO4') return ['Ba', 'Pb', 'Ca', 'Ag'].indexOf(cat) < 0;
    if (an === 'OH') return cat === 'Ba';
    return false;      // carbonates, phosphates, sulfides, oxides
  };
  C.METAL_SERIES = ['Li', 'K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
  C.HALOGEN_SERIES = ['F', 'Cl', 'Br', 'I'];
  /* an ion tile: the drawn ion plus its written symbol */
  C.ionTile = function (sym, extraCls, attrs) {
    var q = C.ION[sym], p = C.parseFormula(sym);
    return '<button type="button" class="ion ' + (extraCls || '') + '" ' + (attrs || '') + '>' + C.molecule(p.atoms, p.order, { px: 34, charge: q, label: sym + ' ion' }) +
      '<span class="ion-sym">' + C.fmt(sym) + '<sup>' + C.chargeTxt(q) + '</sup></span>' +
      '<span class="ion-name">' + (C.POLY[sym] || C.NAMES[sym] || '') + '</span></button>';
  };

  /* ---------- stars kept in this browser ---------- */
  var KEY = 'aslcool-chem-v1', store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  C.stars = function (id) { return store[id] === undefined ? null : store[id]; };
  C.setStars = function (id, s) { var p = C.stars(id); store[id] = Math.max(p === null ? 0 : p, s); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  /* practice activities keep a running total: [problems solved, stars] */
  C.tally = function (id, s) { var t = C.tallyOf(id); store['t:' + id] = [t[0] + 1, t[1] + s]; try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  C.tallyOf = function (id) { var t = store['t:' + id]; return Array.isArray(t) ? t : [0, 0]; };
  C.count = function (prefix) { var n = 0, s = 0; Object.keys(store).forEach(function (k) { if (k.indexOf(prefix) === 0 && typeof store[k] === 'number') { n++; s += store[k]; } }); return { n: n, s: s }; };

  /* ---------- replayable problems (2026-12-10): every activity's make() runs with a seeded random number generator,
     so a problem can be made again exactly (My Missed Questions, Test Day review). The problem object carries
     _gen = { k: 'ACT_GASES', fn: 'make' | 'makeMode' | 'accelMake', arg, seed }. Only the outermost call is recorded. ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var depth = 0, ORIG = {};
  function runSeeded(seed, f) { var keep = Math.random; Math.random = rng(seed); depth++; qSeen = null; try { var p = f(); if (p && typeof p === 'object' && qSeen && p._q === undefined && qShown(p, qSeen)) p._q = qSeen; return p; } finally { depth--; Math.random = keep; } }
  var innerMode = null; /* the mode a mixed make() picked inside, for the mastery map */
  C.noteMode = function (m) { if (depth && innerMode == null) innerMode = m; return m; };
  C.instrumentActs = function () {
    Object.keys(C).forEach(function (k) {
      if (!/^ACT_/.test(k) || !C[k] || C[k]._wrapped) return;
      var a = C[k]; a._wrapped = 1; ORIG[k] = {};
      ['make', 'makeMode', 'accelMake'].forEach(function (fn) {
        if (typeof a[fn] !== 'function') return;
        var f = a[fn]; ORIG[k][fn] = f;
        a[fn] = function (arg) {
          if (depth) { if (fn === 'makeMode' && innerMode == null) innerMode = arg; return f.apply(a, arguments); }
          innerMode = null;
          var seed = Math.floor(Math.random() * 4294967296), args = arguments;
          var p = runSeeded(seed, function () { return f.apply(a, args); });
          if (p && typeof p === 'object') { p._gen = { k: k, fn: fn, arg: arg === undefined ? null : arg, seed: seed }; if (fn !== 'makeMode' && innerMode != null) p._mode = innerMode; }
          return p;
        };
      });
    });
  };
  /* make the same problem again (or, with fresh, a new one like it) */
  C.replay = function (g, fresh) {
    var a = C[g.k], f = ORIG[g.k] && ORIG[g.k][g.fn]; if (!a || !f) return null;
    var seed = fresh ? Math.floor(Math.random() * 4294967296) : g.seed;
    var p = runSeeded(seed, function () { return g.arg == null ? f.call(a) : f.call(a, g.arg); });
    if (p) p._gen = { k: g.k, fn: g.fn, arg: g.arg, seed: seed };
    return p;
  };
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h || ''; d.querySelectorAll('svg,style,script,.art').forEach(function (x) { x.remove(); }); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  C.plainText = plain;
  /* My Missed Questions: kept in this browser only (localStorage aslcool-chem-missed), newest first, at most 60.
     Each one clears itself after it is right twice (the same problem, then one like it). */
  var MKEY = 'aslcool-chem-missed';
  C.missList = function () { try { var l = JSON.parse(localStorage.getItem(MKEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  C.missSave = function (l) { try { localStorage.setItem(MKEY, JSON.stringify(l.slice(0, 60))); } catch (e) {} };
  C.missAdd = function (p, from) {
    var g = p && p._gen; if (!g) return;
    var l = C.missList(), id = g.k + '|' + g.fn + '|' + g.arg + '|' + g.seed;
    l = l.filter(function (x) { return x.id !== id; });
    var a = C[g.k] || {}, txt = plain(p.intro);
    l.unshift({ id: id, g: g, q: p._q || null, t: a.title || 'Problem', u: a.unit ? a.unit[0] : null, x: txt.length > 110 ? txt.slice(0, 107) + '…' : txt, at: Date.now(), ok: 0, from: from || '' });
    C.missSave(l);
  };
  /* ---------- toast and confetti ---------- */
  var tt;
  C.toast = function (t) {
    var el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('show'); }, 5200);
  };
  C.confetti = function () {
    var cs = ['#f2668b', '#f5c537', '#3ecf8e', '#a685f2', '#4ab0f5'];
    /* Colleen: "include the different skin tone ILY handshapes as a subtle nod to where this actually came from" */
    var ily = ['🤟🏻', '🤟🏼', '🤟🏽', '🤟🏾', '🤟🏿'];
    for (var i = 0; i < 60; i++) {
      var d = document.createElement('div'); d.className = 'confetti'; d.style.left = Math.random() * 100 + 'vw';
      if (i % 5 === 0) { d.className = 'confetti ily'; d.textContent = ily[(i / 5) % ily.length]; d.setAttribute('aria-hidden', 'true'); }
      else d.style.background = cs[i % cs.length]; d.style.animationDuration = (1.4 + Math.random() * 1.4) + 's'; d.style.animationDelay = (Math.random() * 0.3) + 's';
      document.body.appendChild(d); setTimeout(function (x) { return function () { x.remove(); }; }(d), 3200);
    }
  };
  /* ---------- the step-by-step engine every activity uses ----------
     prob = { intro: html, steps: [step], done: html or function(stars) }
     step = { q: question html, label: short name for the done list, type: 'choice' | 'num', art: html shown above,
              opts (choice): [{ h: html, ok: true, fb: 'why this one is wrong' }], cols: 2,
              ans (num): number, tol: allowed difference, unit: 'mL', fb(v): message for a wrong number (or ''),
              hint: html, why: html (shown once it is right), after(): called once it is right (update a drawing) }
     o = { example: true (Watch an example: every answer is shown with its why), onDone(stars), onNext, nextLabel } */
  /* ---------- the step-by-step pop-up: a bubble beside the part of the problem it explains, with an arrow.
     No dark cover: the page stays visible and scrolls. ---------- */
  var coachEl = null, coachGo = null, coachT = null, coachCard = null;
  function coachKey(e) { if (!coachEl || coachEl.hidden) return; if (e.key === 'Escape') C.coachClose(); else if (e.key === 'Enter' && coachGo && !/INPUT|SUMMARY|BUTTON/.test((e.target || {}).tagName || '')) { e.preventDefault(); coachGo(); } }
  function coachPlace() {
    if (!coachEl || coachEl.hidden || !coachT) return;
    var vw = document.documentElement.clientWidth, sx = window.scrollX, sy = window.scrollY;
    var t = coachT.getBoundingClientRect(), bw, x, y, side;
    /* beside the whole problem (never on top of its picture, table or step card), else under the step card (audit 5) */
    var pb = coachCard && coachCard.closest('.probbox'), k = (pb || coachCard || coachT).getBoundingClientRect();
    var roomR = vw - k.right - 28, roomL = k.left - 28;
    if (roomR >= 280) { side = 'left'; bw = Math.min(380, roomR); x = k.right + 18; }
    else if (roomL >= 280) { side = 'right'; bw = Math.min(380, roomL); x = k.left - 18 - bw; }
    if (side) {
      coachEl.style.width = bw + 'px'; coachEl.className = 'coach ar-' + side;
      var h = coachEl.offsetHeight, mid = t.top + Math.min(t.height, 260) / 2;
      y = Math.max(8, mid - 44);
      coachEl.style.left = (x + sx) + 'px'; coachEl.style.top = (y + sy) + 'px';
      coachEl.style.setProperty('--ay', Math.max(16, Math.min(h - 24, mid - y)) + 'px');
    } else {
      /* not enough room beside it (phones): right under the spot, arrow pointing up at it */
      var c = coachCard ? coachCard.getBoundingClientRect() : t; /* under the whole step card, so it never covers the picture or table (audit 5) */ bw = Math.min(560, vw - 20);
      x = Math.max(10, Math.min(vw - bw - 10, c.left + (c.width - bw) / 2)); y = c.bottom + 16;
      coachEl.style.width = bw + 'px'; coachEl.className = 'coach ar-up';
      coachEl.style.left = (x + sx) + 'px'; coachEl.style.top = (y + sy) + 'px';
      var tx = c.left + c.width / 2;
      coachEl.style.setProperty('--ax', Math.max(20, Math.min(bw - 20, tx - x)) + 'px');
    }
  }
  /* html: the bubble. go: Next. target: what it points at. card: the step card (for the fallback under it) */
  C.coachOpen = function (html, go, target, card) {
    if (!coachEl) {
      coachEl = document.createElement('div'); coachEl.className = 'coach'; coachEl.setAttribute('role', 'dialog'); coachEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(coachEl);
      document.addEventListener('keydown', coachKey);
      window.addEventListener('resize', coachPlace);
    }
    if (coachT) coachT.classList.remove('coach-spot');
    coachGo = go; coachT = target || card; coachCard = card; coachEl.hidden = false;
    coachEl.innerHTML = '<div class="coach-in">' + html + '</div>';
    coachEl.querySelector('[data-x]').onclick = C.coachClose;
    coachEl.querySelector('[data-n]').onclick = go;
    if (coachT) coachT.classList.add('coach-spot');
    coachPlace();
    setTimeout(function () {
      coachPlace();
      try {
        var r = coachEl.getBoundingClientRect(), tr = coachT.getBoundingClientRect(), top = Math.min(r.top, tr.top), bot = Math.max(r.bottom, tr.bottom), vh = window.innerHeight;
        if (top < 70 || bot > vh - 10) window.scrollBy({ top: bot - top < vh - 90 ? Math.min(Math.max(bot - vh + 20, top < 70 ? -1e9 : 0), top - 80) : Math.min(r.bottom - vh + 20, r.top - 80), behavior: 'smooth' });
      } catch (e) {}
    }, 40);
  };
  window.addEventListener('hashchange', function () { C.coachClose(); });
  C.coachClose = function () { if (coachEl) { coachEl.hidden = true; coachGo = null; } if (coachT) coachT.classList.remove('coach-spot'); coachT = null; };
  C.flow = function (box, prob, o) {
    C.coachClose();
    o = o || {};
    var at = 0, mistakes = 0, hints = 0, reveals = 0, finished = false, missed = false, results = [];
    function mathLinks(ids) { var N = { msci: '🔢 Scientific notation', msig: '🎯 Sig figs', mrearr: '🔀 Rearranging formulas', mdim: '⛓️ Unit chains', mtemp: '🌡️ °C ↔ K', mgraph: '📈 Reading graphs' }; return '<span class="mathhelp">🧮 Math help: ' + ids.map(function (id) { return '<a href="#/' + id + '">' + N[id] + '</a>'; }).join(' · ') + '</span>'; }
    function miss() { if (!missed) { missed = true; if (o.onMiss) o.onMiss(); } }
    var qa = prob._q && prob._gen && C[prob._gen.k], ql = prob._ql || (qa ? (qa.unit ? 'Unit ' + qa.unit[0] + ' ' : '') + (qa.title || '') : '');
    var wid = C.walk ? C.walk.idOf(prob) : '', wseen = false;
    box.innerHTML = '<div class="prob-intro">' + prob.intro + '</div>' + (prob._q ? C.qBtn(prob._q, ql) : '') + (wid && !o.test && !o.example ? '<div class="wklearn"><button class="btn small" data-wl>' + (C.ico ? C.ico('example') : '') + ' Learn It First: Watch It Step by Step</button></div>' : '') + '<ol class="done-steps"></ol><div class="cur-step"></div><div class="prob-end"></div>';
    var wlb = box.querySelector('[data-wl]');
    if (wlb) wlb.onclick = function () { var w = wlb.parentNode; w.innerHTML = C.walk.html(wid, { auto: true, title: 'Learn It First' }); C.walk.wire(w); wseen = true; };
    var doneEl = box.querySelector('.done-steps'), cur = box.querySelector('.cur-step'), end = box.querySelector('.prob-end');
    function answerHtml(s) { if (s.show) return s.show; if (s.type === 'num') return fmtNum(s.ans) + (s.unit ? ' ' + s.unit : ''); var r = s.opts.filter(function (x) { return x.ok; })[0]; return r ? r.h : ''; }
    function addDone(s, how) {
      var li = document.createElement('li'); li.className = 'dstep' + (how === 'shown' ? ' shown' : '');
      li.innerHTML = '<div class="dq">' + (s.label || s.q) + ' <b class="da">' + answerHtml(s) + '</b>' + (how === 'shown' ? ' <span class="tag">shown</span>' : '') + '</div>' + (s.why ? '<div class="dwhy">' + s.why + '</div>' : '');
      doneEl.appendChild(li);
      if (s.after) s.after();
    }
    /* a wrong answer in practice: the same problem becomes a worked example, one pop-up per step */
    function walk() {
      miss();
      C.flow(box, prob, { example: true, walk: true, nextLabel: 'Now try a new one →', onNext: o.onNext });
      try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    }
    /* the pop-up for one example step: the problem, what we are doing, how, the answer, why */
    /* what the bubble points at: the step's own picture, else the problem's picture or equation, else the problem text */
    function spotOf(s, cardEl) {
      var pick = function (sel) { var el = sel && box.querySelector(sel); return el && el.offsetParent !== null ? el : null; };
      if (s.spot) { var el0 = s.spot === 'card' ? cardEl : pick(s.spot); if (el0) return el0; }
      if (s.art) { var a1 = cardEl && cardEl.querySelector('.art'); if (a1) { var svgs = a1.querySelectorAll('svg'); return svgs.length === 1 && !a1.querySelector('figcaption') ? svgs[0] : (a1.firstElementChild || a1); } }
      var art = pick('.prob-intro .art');
      if (art) { var only = art.children.length === 1 ? art.firstElementChild : null; return only && only.tagName.toLowerCase() === 'svg' ? only : (only || art); }
      return pick('.prob-intro svg') || pick('.prob-intro .eqbig') || pick('.prob-intro .bridge') || pick('.prob-intro .final') || pick('.prob-intro .given-line') || cardEl;
    }
    function coach(s, n, total, go) {
      var h = '<div class="coach-head"><span class="steptag">Step ' + n + ' of ' + total + '</span>' + (s.label ? '<b>' + s.label.replace(/:$/, '') + '</b>' : '') + (C.sayBtn ? C.sayBtn('coach') : '') + '<button class="coach-x" data-x aria-label="Close">✕</button></div>' +
        (o.walk && n === 1 ? '<p class="coach-walk">Let’s solve this one together, one step at a time.</p>' : '') +
        (s.hint ? '<div class="cs cs-how"><div class="csh">How to do it</div>' + s.hint + '</div>' : '<div class="cs cs-what"><div class="csh">What we’re doing</div>' + s.q + '</div>') +
        '<div class="cs cs-ans"><div class="csh">The answer</div><div class="exans">' + answerHtml(s) + '</div></div>' +
        (s.why ? '<div class="cs cs-why"><div class="csh">Why</div>' + s.why + '</div>' : '') +
        '<div class="actions left"><button class="btn primary" data-n>' + (n === total ? 'Finish ✓' : 'Next step →') + '</button></div>';
      var cardEl = cur.querySelector('.step-card');
      C.coachOpen(h, go, spotOf(s, cardEl), cardEl);
    }
    function next() {
      if (at >= prob.steps.length) return finish();
      var s = prob.steps[at], n = at + 1, total = prob.steps.length;
      var h = '<div class="step-card' + (o.example ? ' ex' : '') + '"><div class="stephead"><div class="steptag">Step ' + n + ' of ' + total + '</div>' + (C.sayBtn ? C.sayBtn('step') : '') + '</div>' + (s.art ? '<div class="art">' + s.art + '</div>' : '') + '<div class="q">' + s.q + '</div>';
      if (o.example) {
        h += '<div class="exans">' + answerHtml(s) + '</div>' + (s.why ? '<div class="why">' + s.why + '</div>' : '') + '<div class="actions left"><button class="btn small" data-explain>📖 Explain this step</button><button class="btn primary" data-go>Next step →</button></div></div>';
        cur.innerHTML = h;
        var used = false, go = function () { if (used) return; used = true; C.coachClose(); cur.innerHTML = ''; addDone(s); at++; next(); };
        var explain = function () { coach(s, n, total, go); };
        cur.querySelector('[data-go]').onclick = go;
        cur.querySelector('[data-explain]').onclick = explain;
        explain();
        return;
      }
      if (o.test) return testStep(s, n, total, h);
      if (s.type === 'custom') h += '<div class="custom"></div>';
      else if (s.type === 'num') h += '<div class="numrow"><input class="numin" type="text" inputmode="decimal" autocomplete="off" aria-label="answer">' + (s.unit ? '<span class="unit">' + s.unit + '</span>' : '') + '<button class="btn primary" data-ck>Check Answer</button></div>';
      else h += '<div class="choices' + (s.cols ? ' c' + s.cols : '') + '">' + s.opts.map(function (x, i) { return '<button class="choice" data-i="' + i + '">' + x.h + '</button>'; }).join('') + '</div>';
      h += '<div class="fb"></div><div class="actions left"><button class="btn showhow" data-how><span class="q">?</span> Show me how</button><button class="btn small" data-hint>Show Hint</button><button class="btn textbtn" data-show hidden>Show me the answer</button></div></div>';
      cur.innerHTML = h;
      var fb = cur.querySelector('.fb'), card = cur.querySelector('.step-card');
      /* audit 9: say what was picked first, then why; the student still tries again */
      function pickedHtml(h) {
        var d = document.createElement('div'); d.innerHTML = h;
        if (d.querySelector('svg,img,canvas,.art')) return '';
        var txt = (d.textContent || '').replace(/\s+/g, ' ').trim();
        return txt && txt.length <= 70 ? d.innerHTML.trim() : '';
      }
      function bad(t, picked, typed) {
        mistakes++; miss(); fb.className = 'fb show warn';
        var lead = picked != null ? (pickedHtml(picked) ? '<b>You picked “' + pickedHtml(picked).replace(/[.!?]$/, '') + '.”</b> ' : '<b>You picked that one.</b> ') : typed != null ? '<b>You typed ' + C.esc(typed) + (s.unit ? ' ' + s.unit : '') + '.</b> ' : '';
        var why = t || (lead ? 'That isn’t it yet.' : 'Not quite.');
        fb.innerHTML = lead + why + (lead ? ' <b>Try again.</b>' : '') + ' <span class="howtip">Stuck? Press <b>? Show me how</b> below.</span>' + (s.type === 'num' && o.math && o.math.length ? mathLinks(o.math) : '');
        if (wid) {
          if (!wseen) { wseen = true; fb.insertAdjacentHTML('beforeend', C.walk.html(wid, { auto: true, title: 'Watch One Like It', note: 'Different numbers, same idea. Then try yours again.' })); C.walk.wire(fb); }
          else { fb.insertAdjacentHTML('beforeend', '<div class="wkbtn"><button class="btn small" data-wa>' + (C.ico ? C.ico('example') : '') + ' Watch One Like It</button></div>'); var wa = fb.querySelector('[data-wa]'); wa.onclick = function () { var w = wa.parentNode; w.innerHTML = C.walk.html(wid, { auto: true, title: 'Watch One Like It' }); C.walk.wire(w); }; }
        }
        var hb = cur.querySelector('[data-how]'); if (hb) { hb.classList.remove('glow'); void hb.offsetWidth; hb.classList.add('glow'); }
        card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      }
      function good(how) { cur.innerHTML = ''; addDone(s, how); at++; next(); }
      if (s.type === 'num') {
        var inp = cur.querySelector('.numin');
        var ck = function () {
          var raw = inp.value.replace(/[, ]/g, '').replace(/[−–]/g, '-').replace(/^(-?[\d.]+)?(?:[×xX*·]|)10\^\(?(-?\d+)\)?$/, function (m, a, e) { return (a || '1') + 'e' + e; }); if (raw === '') return;
          var v = parseFloat(raw); if (isNaN(v)) { bad('Type a number.'); return; }
          if (Math.abs(v - s.ans) <= (s.tol == null ? 1e-9 : s.tol)) good();
          else if (s.scale && Math.abs(v / s.scale - s.ans) <= (s.tol == null ? 1e-9 : s.tol)) good(); /* the full number, e.g. 2.408e24 when the box says × 10²³ */
          else bad(s.fb ? s.fb(v) : '', null, inp.value.trim());
        };
        cur.querySelector('[data-ck]').onclick = ck; inp.onkeydown = function (e) { if (e.key === 'Enter') ck(); };
        setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 30);
      } else if (s.type === 'custom') {
        s.render(cur.querySelector('.custom'), function () { good(); }, bad);
      } else {
        cur.querySelectorAll('.choice').forEach(function (b) {
          b.onclick = function () { var x = s.opts[+b.dataset.i]; if (x.ok) good(); else { b.disabled = true; b.classList.add('no'); bad(x.fb, x.h); } };
        });
      }
      cur.querySelector('[data-hint]').onclick = function () { if (!this._used) { hints++; this._used = 1; } fb.className = 'fb show info'; fb.innerHTML = '💡 ' + (s.hint || 'Look back at the steps above.'); cur.querySelector('[data-show]').hidden = false; };
      cur.querySelector('[data-show]').onclick = function () { reveals++; miss(); good('shown'); };
      cur.querySelector('[data-how]').onclick = walk;
    }
    /* Test Day: one try per step, no hints, no right/wrong until the end (o.onDone gets { right, total, results }) */
    function parseNum(v) { var raw = String(v).replace(/[, ]/g, '').replace(/[−–]/g, '-').replace(/^(-?[\d.]+)?(?:[×xX*·]|)10\^\(?(-?\d+)\)?$/, function (m, a, e) { return (a || '1') + 'e' + e; }); return raw === '' ? null : parseFloat(raw); }
    function testStep(s, n, total, h) {
      function record(ok, given) {
        results.push({ ok: !!ok, given: given });
        var li = document.createElement('li'); li.className = 'dstep tstep';
        li.innerHTML = '<div class="dq">' + (s.label || 'Step ' + n) + ' <b class="da">' + (given == null || given === '' ? '(no answer)' : given) + '</b> <span class="tag">your answer</span></div>';
        doneEl.appendChild(li); cur.innerHTML = ''; at++; next();
      }
      if (s.type === 'custom') h += '<div class="custom"></div>';
      else if (s.type === 'num') h += '<div class="numrow"><input class="numin" type="text" inputmode="decimal" autocomplete="off" aria-label="answer">' + (s.unit ? '<span class="unit">' + s.unit + '</span>' : '') + '<button class="btn primary" data-ck>Answer</button></div>';
      else h += '<div class="choices' + (s.cols ? ' c' + s.cols : '') + '">' + s.opts.map(function (x, i) { return '<button class="choice" data-i="' + i + '">' + x.h + '</button>'; }).join('') + '</div>';
      h += '<div class="fb"></div><p class="testnote">Test Day: one try, no hints. You’ll see what you got right at the end.</p></div>';
      cur.innerHTML = h;
      if (s.type === 'num') {
        var inp = cur.querySelector('.numin'), fb = cur.querySelector('.fb');
        var ck = function () {
          var v = parseNum(inp.value); if (v === null) return;
          if (isNaN(v)) { fb.className = 'fb show warn'; fb.innerHTML = 'Type a number.'; return; }
          var tol = s.tol == null ? 1e-9 : s.tol;
          record(Math.abs(v - s.ans) <= tol || (s.scale && Math.abs(v / s.scale - s.ans) <= tol), C.esc(inp.value) + (s.unit ? ' ' + s.unit : ''));
        };
        cur.querySelector('[data-ck]').onclick = ck; inp.onkeydown = function (e) { if (e.key === 'Enter') ck(); };
        setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 30);
      } else if (s.type === 'custom') {
        var done1 = false;
        s.render(cur.querySelector('.custom'), function (g) { if (!done1) { done1 = true; record(true, g || '✓'); } }, function (m, g) { if (!done1) { done1 = true; record(false, g || '✗'); } });
      } else {
        cur.querySelectorAll('.choice').forEach(function (b) { b.onclick = function () { var x = s.opts[+b.dataset.i]; record(x.ok, x.h); }; });
      }
    }
    function finish() {
      if (finished) return; finished = true;
      if (o.test) {
        var r = results.filter(function (x) { return x.ok; }).length;
        end.innerHTML = '<div class="msg show"><b>Answer saved.</b></div><div class="actions"><button class="btn good" data-next>' + (o.nextLabel || 'Next question →') + '</button></div>';
        end.querySelector('[data-next]').onclick = function () { if (o.onNext) o.onNext(); };
        if (o.onDone) o.onDone({ right: r, total: results.length, results: results });
        setTimeout(function () { try { end.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }, 50);
        return;
      }
      var stars = o.example ? 0 : reveals ? 1 : (mistakes + hints) === 0 ? 3 : (mistakes + hints) <= 2 ? 2 : 1;
      var d = typeof prob.done === 'function' ? prob.done(stars) : (prob.done || '');
      end.innerHTML = '<div class="msg show win">' + (o.example ? (o.walk ? '<b>That’s how you solve it.</b> Now try one on your own. ' : '<b>That’s the whole example.</b> ') : '<b>' + C.pick(['Great work!', 'You got it!', 'Nice job!', 'Solid!', 'Well done!']) + '</b> ' + C.starRow(stars)) + (d ? '<div class="donebox">' + d + '</div>' : '') +
        '</div><div class="actions"><button class="btn good" data-next>' + ((typeof o.nextLabel === 'function' ? o.nextLabel(stars) : o.nextLabel) || (o.example ? 'Now you try →' : 'Next Question →')) + '</button></div>';
      if (wid) { end.insertAdjacentHTML('beforeend', '<div class="wkbtn"><button class="btn small" data-wf>' + (C.ico ? C.ico('example') : '') + ' Watch It Step by Step</button></div>'); var wf = end.querySelector('[data-wf]'); wf.onclick = function () { var w = wf.parentNode; w.innerHTML = C.walk.html(wid, { auto: true }); C.walk.wire(w); }; }
      end.querySelector('[data-next]').onclick = function () { if (o.onNext) o.onNext(); };
      if (!o.example && stars === 3) C.confetti();
      if (o.onDone) o.onDone(stars);
      setTimeout(function () { try { end.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }, 50);
    }
    next();
  };
  function fmtNum(v) { return (Math.round(v * 1000) / 1000).toString(); }
  C.fmtNum = fmtNum;

  /* ---------- moving particles for any picture (dissolving, heating curve, …). Put class="wander" on the <svg> and
     wrap each particle in <g class="wp" data-c="cx,cy" data-m="w|v|b" data-b="x0,x1,y0,y1" data-sp="20" data-amp="2">:
     w = wanders like a dissolved particle, v = vibrates in place (a solid), b = flies straight and bounces (a gas).
     data-b on the <svg> is the default box. Reduced-motion users keep the still picture. */
  (function () {
    var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduce || !window.requestAnimationFrame) return;
    function nums(s) { return String(s || '').split(',').map(Number); }
    function setup(svg) {
      var box = nums(svg.getAttribute('data-b') || '0,0,0,0'), ps = [];
      svg.querySelectorAll('.wp').forEach(function (g) {
        var c = nums(g.getAttribute('data-c')), b = g.getAttribute('data-b') ? nums(g.getAttribute('data-b')) : box;
        var sp = +(g.getAttribute('data-sp') || 18), a = Math.random() * 6.283;
        ps.push({ g: g, cx: c[0], cy: c[1], x: c[0], y: c[1], b: b, m: g.getAttribute('data-m') || 'w', sp: sp, amp: +(g.getAttribute('data-amp') || 1.5),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, ph: Math.random() * 6.283, f: 18 + Math.random() * 8 });
      });
      svg._w = ps;
    }
    var last = 0;
    function tick(now) {
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0, t = now / 1000; last = now;
      var list = document.querySelectorAll('svg.wander');
      for (var i = 0; i < list.length; i++) {
        if (!list[i]._w) setup(list[i]);
        list[i]._w.forEach(function (p) {
          var dx, dy;
          if (p.m === 'v') { dx = Math.sin(t * p.f + p.ph) * p.amp; dy = Math.cos(t * (p.f * 0.83) + p.ph * 1.7) * p.amp; }
          else if (p.m === 'd') {
            /* drift: data-dir="1" moves right, "-1" left, with a little jiggle; wraps to the other side */
            if (p.dir == null) p.dir = +(p.g.getAttribute('data-dir') || 1);
            p.x += (p.dir * p.sp + Math.sin(t * 3 + p.ph) * 6) * dt; p.y += Math.cos(t * 2.3 + p.ph) * 10 * dt;
            if (p.x > p.b[1]) p.x = p.b[0]; if (p.x < p.b[0]) p.x = p.b[1];
            if (p.y < p.b[2]) p.y = p.b[2]; if (p.y > p.b[3]) p.y = p.b[3];
            dx = p.x - p.cx; dy = p.y - p.cy;
          }
          else {
            if (p.m === 'w') { p.vx += (Math.random() - 0.5) * p.sp * 6 * dt; p.vy += (Math.random() - 0.5) * p.sp * 6 * dt; var s = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1; p.vx = p.vx / s * p.sp; p.vy = p.vy / s * p.sp; }
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < p.b[0]) { p.x = 2 * p.b[0] - p.x; p.vx = Math.abs(p.vx); } if (p.x > p.b[1]) { p.x = 2 * p.b[1] - p.x; p.vx = -Math.abs(p.vx); }
            if (p.y < p.b[2]) { p.y = 2 * p.b[2] - p.y; p.vy = Math.abs(p.vy); } if (p.y > p.b[3]) { p.y = 2 * p.b[3] - p.y; p.vy = -Math.abs(p.vy); }
            dx = p.x - p.cx; dy = p.y - p.cy;
          }
          p.g.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ')');
        });
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();
  /* wrong answers for a choice question: [right, wrong, wrong...] -> shuffled options */
  C.opts = function (right, wrongs) {
    var seen = {}, list = [{ h: right, ok: true }];
    seen[right] = 1;
    wrongs.forEach(function (w) { var h = w.h || w; if (!seen[h]) { seen[h] = 1; list.push({ h: h, fb: w.fb }); } });
    return C.shuffle(list);
  };
  /* an activity page: mode buttons (Watch an example / Practice), a counter for this visit, and a Next button that makes a new problem.
     a = { id, title, icon, unit, blurb, example(): prob, make(): prob, top: extra html (settings) } */
  /* ---------- Continue Learning (2026-12-10): the last activity, round and problem, saved on this device only ---------- */
  var PKEY = 'aslcool-chem-place';
  C.placeGet = function () { try { var x = JSON.parse(localStorage.getItem(PKEY)); return x && x.h && Date.now() - x.at < 45 * 864e5 ? x : null; } catch (e) { return null; } };
  C.placeSave = function (x) { x.at = Date.now(); try { localStorage.setItem(PKEY, JSON.stringify(x)); } catch (e) {} };
  /* Continue → sets this once, so the activity reopens the saved round and problem (a normal visit starts fresh) */
  C.placeResume = function () { var x = C.placeGet(); if (!x) return; try { sessionStorage.setItem(PKEY + '-go', x.id || ''); } catch (e) {} if (location.hash === x.h) { location.hash = '#/'; } location.hash = x.h; };
  function resumeFor(id) { var x = C.placeGet(), f = null; try { f = sessionStorage.getItem(PKEY + '-go'); sessionStorage.removeItem(PKEY + '-go'); } catch (e) {} return x && f != null && f === x.id && x.id === id ? x : null; }

  /* ---------- the activity page: 👀 Watch an example / ✏️ Practice. Practice comes in rounds of ROUND problems
     (2026-12-10, her design standards): "Problem 2 of 5", then a round screen with what went well, one recommended
     next step, Keep practicing and Return to Unit. ---------- */
  var ROUND = 5;
  C.activity = function (stage, a, mode) {
    var solved = 0, starsT = 0, rd = { n: 0, list: [] }, extra = null, back = a.back ? a.back[0] : '#/' + (a.unit ? 'unit/' + a.unit[0] : '');
    var backTxt = a.back ? a.back[1] : a.unit ? '↩ Return to Unit ' + a.unit[0] : '↩ Home';
    stage.innerHTML = '<div class="card"><div class="levelhead"><a class="back" href="' + back + '">' + backTxt + '</a><h2>' + C.ico(C.actType(a.id)) + ' ' + a.title + '</h2><span class="blurb">' + a.blurb + '</span></div>' +
      '<div class="modebar"><button class="mode" data-m="ex">' + C.ico('example') + ' Watch an example</button><button class="mode" data-m="go">' + C.ico('practice') + ' Practice</button><span class="sess" aria-live="polite"></span></div>' + (a.top || '') +
      '<div class="probbox"></div></div>' + (a.ref || '');
    var box = stage.querySelector('.probbox'), sess = stage.querySelector('.sess'), curM = 'ex';
    if (a.mount) a.mount(stage);
    C.trackChips(stage);
    C.foldTopics(stage.querySelector('.card'));
    function snip(p) { var d = document.createElement('div'); d.innerHTML = p.intro || ''; d.querySelectorAll('.eqstrip,.art,svg,figure,details,.mathhelp').forEach(function (x) { x.remove(); }); d.querySelectorAll('sub').forEach(function (x) { x.textContent = x.textContent.replace(/\d/g, function (c) { return '₀₁₂₃₄₅₆₇₈₉'[c]; }); }); d.querySelectorAll('p,div,li').forEach(function (x) { x.insertAdjacentText('beforeend', ' '); }); var t = (d.textContent || '').replace(/\s+/g, ' ').trim(); return t.length > 120 ? t.slice(0, 117) + '…' : t; }
    function paintSess(doneNow) {
      if (curM !== 'go') { sess.innerHTML = solved ? 'This visit: ' + solved + ' solved · ★ ' + starsT : ''; return; }
      var tot = extra ? extra.length : ROUND, at = extra ? extra.at + 1 : rd.n + (doneNow ? 0 : 1);
      sess.innerHTML = '<span class="rdpos">' + (extra ? 'Missed question ' : 'Problem ') + Math.min(at, tot) + ' of ' + tot + '</span><span class="rdbar" aria-hidden="true">' +
        Array.apply(null, Array(tot)).map(function (x, i) { var it = extra ? null : rd.list[i]; return '<i class="' + (it ? (it.s === 3 ? 'ok' : 'meh') : i === at - 1 ? 'cur' : '') + '"></i>'; }).join('') + '</span>';
    }
    function save(p) { if (curM !== 'go' || extra || !a.id) return; C.placeSave({ id: a.id, h: location.hash, t: a.title, i: a.icon, u: a.unit ? a.unit[0] : null, g: p && p._gen || null, n: rd.n, list: rd.list }); }
    function run(m, given) {
      curM = m;
      stage.querySelectorAll('.mode').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); });
      if (m === 'go' && !extra && rd.n >= ROUND) rd = { n: 0, list: [] };
      var p = given || (m === 'ex' ? a.example() : extra ? C.replay(extra.list[extra.at]) || a.make() : a.make());
      /* no repeats inside one round: try a few times for a problem not already seen this round */
      if (!given && m === 'go' && !extra) { var seen = rd.list.map(function (x) { return x.x; }); for (var tries = 0; tries < 6 && seen.indexOf(snip(p)) >= 0; tries++) p = a.make(); }
      paintSess(); save(p);
      C.flow(box, p, { math: C.MATHFOR && C.MATHFOR[a.id], onMiss: m === 'ex' ? null : function () { C.missAdd(p, a.id); }, example: m === 'ex',
        nextLabel: m === 'ex' ? null : function (st) {
          if (extra) return extra.at + 1 >= extra.length ? 'See how I did →' : 'Next missed question →';
          if (rd.n + 1 >= ROUND) return 'See how I did →';
          return (typeof a.nextLabel === 'function' ? a.nextLabel(st) : a.nextLabel) || null;
        },
        onDone: function (s) {
          if (m === 'ex') return;
          solved++; starsT += s; C.tally(a.id, s); if (C.masteryRecord) C.masteryRecord(p, s); if (a.onStars) a.onStars(s, p);
          var row = { s: s, g: p._gen || null, x: snip(p) };
          if (extra) { extra.res.push(row); } else { rd.list.push(row); rd.n++; save(null); }
          paintSess(true);
        },
        onNext: function () {
          if (m !== 'ex' && extra) { extra.at++; if (extra.at >= extra.length) return roundEnd(true); return run('go'); }
          if (m !== 'ex' && rd.n >= ROUND) return roundEnd(false);
          run('go'); box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } });
    }
    /* the round screen: never a dead end. One recommended next step (solid button), two other choices (outlined). */
    function roundEnd(wasExtra) {
      C.coachClose();
      var list = wasExtra ? extra.res : rd.list, clean = list.filter(function (x) { return x.s === 3; }).length, st = list.reduce(function (t, x) { return t + x.s; }, 0);
      var miss = rd.list.filter(function (x) { return x.s < 3 && x.g; });
      if (wasExtra) miss = extra.res.filter(function (x) { return x.s < 3 && x.g; });
      extra = null; curM = 'done'; sess.innerHTML = '';
      var u = a.unit ? a.unit[0] : null, rec;
      if (miss.length) rec = { t: '🔁 Practice Missed Questions (' + miss.length + ')', why: 'Try the exact problems that gave you trouble, while they are fresh.', go: function () { extra = { list: miss.map(function (x) { return x.g; }), length: miss.length, at: 0, res: [] }; run('go'); } };
      else {
        var nxt = C.nextSkill ? C.nextSkill(u, a.id) : null;
        if (nxt) rec = { t: (nxt.lvl === 'new' ? 'Next: ' : 'Practice next: ') + nxt.name + ' →', why: nxt.lvl === 'new' ? 'You haven’t tried this Unit ' + u + ' skill yet.' : 'Your Unit ' + u + ' map says this skill needs more practice.', href: nxt.href };
        else if (u) rec = { t: '🎯 Unit ' + u + ' Review →', why: 'Every skill in this unit is looking good. Mix them all together, like the test.', href: '#/ureview/' + u };
        else rec = { t: '↩ Return to Unit →', why: '', href: back || '#/' };
      }
      var tone = clean === list.length ? '🎉 Every problem solved on your own.' : clean >= list.length - 1 ? 'Nice round.' : 'This is what practice is for.';
      box.innerHTML = '<div class="rdend" role="status"><h3>' + (wasExtra ? 'Missed questions done' : 'Round done') + ': ' + clean + ' of ' + list.length + ' solved on your own</h3>' +
        '<p class="rdsub">' + tone + ' ★ ' + st + ' of ' + list.length * 3 + ' stars. ✓ = no mistakes or hints, △ = you needed help.</p>' +
        '<ol class="rdlist">' + list.map(function (x) { return '<li class="' + (x.s === 3 ? 'ok' : 'meh') + '"><span class="rdm" aria-hidden="true">' + (x.s === 3 ? '✓' : '△') + '</span><span class="rdx">' + C.esc(x.x || 'Problem') + '</span><span class="rds" aria-label="' + x.s + ' stars">' + C.starRow(x.s) + '</span></li>'; }).join('') + '</ol>' +
        '<div class="rdrec"><div class="rdlab">Recommended next</div>' + (rec.href ? '<a class="btn primary big" href="' + rec.href + '">' + rec.t + '</a>' : '<button class="btn primary big" data-rec>' + rec.t + '</button>') + (rec.why ? '<p class="rdwhy">' + rec.why + '</p>' : '') + '</div>' +
        '<div class="actions left"><button class="btn" data-more>✏️ Keep Practicing (' + ROUND + ' more)</button><a class="btn" href="' + (back || '#/') + '">↩ Return to ' + (u ? 'Unit ' + u : 'the list') + '</a></div></div>';
      var rb = box.querySelector('[data-rec]'); if (rb) rb.onclick = rec.go;
      box.querySelector('[data-more]').onclick = function () { rd = { n: 0, list: [] }; run('go'); };
      if (C.placeGet() && C.placeGet().id === a.id) C.placeSave({ id: a.id, h: location.hash, t: a.title, i: a.icon, u: u, g: null, n: ROUND, list: rd.list, done: 1 });
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    stage.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () { extra = null; if (b.dataset.m === 'go' && curM === 'done') rd = { n: 0, list: [] }; run(b.dataset.m); }; });
    a.rerun = function () { extra = null; run('go'); };
    var res = resumeFor(a.id);
    if (res && !res.done) { rd = { n: res.n || 0, list: res.list || [] }; return run('go', res.g ? C.replay(res.g) : null); }
    run(mode || (C.tallyOf(a.id)[0] ? 'go' : 'ex'));
  };

  /* Chem Prep or ⚡ Chem Accel (2026-12-10): saved in this browser. null = not chosen (everything shows). */
  var TKEY = 'aslcool-chem-track';
  C.track = function () { try { var t = localStorage.getItem(TKEY); return t === 'prep' || t === 'accel' ? t : null; } catch (e) { return null; } };
  C.setTrack = function (t) { try { localStorage.setItem(TKEY, t); } catch (e) {} document.documentElement.classList.toggle('prep', t === 'prep'); };
  document.documentElement.classList.toggle('prep', C.track() === 'prep');
  /* Chem Prep hides the ⚡ mode buttons inside activities (unless one is already picked) */
  C.trackChips = function (stage) {
    if (C.track() !== 'prep') return;
    stage.querySelectorAll('.chipbtn').forEach(function (b) { if (/^\s*⚡/.test(b.textContent) && !b.classList.contains('on')) b.hidden = true; });
  };
  /* phones (audit 5): a long row of topic chips folds into one "Topic: Mixed ▾" button. The chips and their own
     click handlers stay exactly as they are; on wider screens the button is hidden by CSS and the chips show. */
  C.foldTopics = function (root) {
    if (!root) return;
    var ch = [].filter.call(root.querySelectorAll('.chips'), function (x) { return !x.closest('.trackcard,.probbox,.gl-ov') && x.querySelectorAll('.chipbtn').length >= 4; })[0];
    if (!ch || ch.previousElementSibling && ch.previousElementSibling.classList.contains('topicbtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'topicbtn'; b.setAttribute('aria-expanded', 'false');
    ch.classList.add('tfold'); if (!ch.id) ch.id = 'tf' + Math.floor(Math.random() * 1e6); b.setAttribute('aria-controls', ch.id);
    function paint() { var on = ch.querySelector('.chipbtn.on'); b.innerHTML = 'Topic: <span class="tv">' + (on ? on.innerHTML : 'Choose') + '</span><span class="car" aria-hidden="true">▾</span>'; }
    paint();
    b.onclick = function () { var o = !ch.classList.contains('open'); ch.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); };
    ch.addEventListener('click', function (e) { if (!e.target.closest('.chipbtn')) return; setTimeout(function () { paint(); ch.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }, 0); });
    ch.parentNode.insertBefore(b, ch);
  };
  C.starRow = function (n) { return '<span class="stars">' + '★★★'.slice(0, n) + '<span class="off">' + '★★★'.slice(0, 3 - n) + '</span></span>'; };
})();
