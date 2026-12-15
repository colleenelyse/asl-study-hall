/* 🧱 Bond Builders (2026-12-15): idea 4 on dev/chem-game-ideas-2026-12-12.html, a Units 6-7 naming and formula game for the class pack + solo.
   - Every round: three build orders on the board. 🟢 A (20 pts), 🟡 B (35 pts) and 🂠 C, the mystery crate (worth 10 to 90, revealed at the end;
     its piece is often a polyatomic ion, a transition metal or a covalent molecule).
   - An order is either "build the formula" (ionic pieces with charges) or "name it" (ionic or covalent formula). The team votes an answer for EACH order,
     plus which order to bet on: a right bet pays double.
   - Reveal: the balls slide together, the charges cross over into subscripts, and the formula and name appear.
   - Answers matter: 75%+ right = the bet pays triple; under half right = the bet pays nothing extra. Plus up to 30 for right answers.
     Teams score by share right, so no one player can sink a team. */
(function () {
  'use strict';
  var CAT = [['Na', 'sodium', 1], ['K', 'potassium', 1], ['Li', 'lithium', 1], ['Mg', 'magnesium', 2], ['Ca', 'calcium', 2], ['Ba', 'barium', 2], ['Al', 'aluminum', 3], ['NH4', 'ammonium', 1, 1]];
  var TM = [['Fe', 'iron', [2, 3]], ['Cu', 'copper', [1, 2]], ['Pb', 'lead', [2, 4]], ['Sn', 'tin', [2, 4]], ['Co', 'cobalt', [2, 3]]];
  var AN = [['F', 'fluoride', -1], ['Cl', 'chloride', -1], ['Br', 'bromide', -1], ['I', 'iodide', -1], ['O', 'oxide', -2], ['S', 'sulfide', -2], ['N', 'nitride', -3], ['P', 'phosphide', -3]];
  var POLY = [['OH', 'hydroxide', -1], ['NO3', 'nitrate', -1], ['SO4', 'sulfate', -2], ['CO3', 'carbonate', -2], ['PO4', 'phosphate', -3]];
  var LOOK = { OH: 'oxide', NO3: 'nitride', SO4: 'sulfide', CO3: 'carbide', PO4: 'phosphide' };
  var COV = [['CO', 'carbon monoxide'], ['CO2', 'carbon dioxide'], ['NO', 'nitrogen monoxide'], ['NO2', 'nitrogen dioxide'], ['N2O', 'dinitrogen monoxide'], ['N2O4', 'dinitrogen tetroxide'], ['N2O5', 'dinitrogen pentoxide'],
    ['SO2', 'sulfur dioxide'], ['SO3', 'sulfur trioxide'], ['PCl3', 'phosphorus trichloride'], ['PCl5', 'phosphorus pentachloride'], ['CCl4', 'carbon tetrachloride'], ['SF6', 'sulfur hexafluoride'], ['P4O10', 'tetraphosphorus decoxide'],
    ['CS2', 'carbon disulfide'], ['SiCl4', 'silicon tetrachloride'], ['PBr3', 'phosphorus tribromide'], ['Cl2O7', 'dichlorine heptoxide'], ['IF7', 'iodine heptafluoride']];
  var ROM = ['', 'I', 'II', 'III', 'IV'], PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function F(s) { return s.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function chg(q) { var n = Math.abs(q); return (n > 1 ? n : '') + (q > 0 ? '+' : '−'); }
  function part(sym, n, poly) { return n === 1 ? sym : poly ? '(' + sym + ')' + n : sym + n; }
  function formula(c, a) { var qc = c.q, qa = -a.q, g = gcd(qc, qa); return part(c.s, qa / g, c.poly) + part(a.s, qc / g, a.poly); }
  function cname(c) { return c.tm ? c.n + '(' + ROM[c.q] + ')' : c.n; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }

  // ---------- build orders ----------
  function cation(level) {
    if (level >= 2 && Math.random() < 0.5) { var t = pick(TM); return { s: t[0], n: t[1], q: pick(t[2]), tm: 1 }; }
    var c = pick(level ? CAT : CAT.slice(0, 7)); return { s: c[0], n: c[1], q: c[2], poly: !!c[3] };
  }
  function anion(level) { var a = level && Math.random() < (level >= 2 ? 0.6 : 0.35) ? pick(POLY) : pick(AN); return { s: a[0], n: a[1], q: a[2], poly: POLY.indexOf(a) >= 0 }; }
  function orderIonF(level) {
    for (var t = 0; t < 30; t++) {
      var c = cation(level), a = anion(level), right = formula(c, a), qc = c.q, qa = -a.q, wr = [];
      wr.push([part(c.s, 1, c.poly) + part(a.s, 1, a.poly), 'Charges must cancel: ' + chg(c.q) + ' and ' + chg(a.q) + ' are not equal, so you need more of one ion.']);
      wr.push([part(c.s, qc, c.poly) + part(a.s, qa, a.poly), 'Flipped. The cation’s charge becomes the anion’s subscript (cross over).']);
      if ((a.poly || c.poly) && right.indexOf('(') >= 0) wr.push([right.replace(/[()]/g, ''), 'A polyatomic ion with a subscript needs parentheses, or the subscript only counts its last atom.']);
      wr.push([part(c.s, qa, c.poly) + part(a.s, qc, a.poly), 'Reduce the subscripts to the smallest whole numbers.']);
      if (c.tm) wr.push([formula({ s: c.s, q: c.q === 2 ? 3 : 2, poly: false }, a), 'Check the charge on the ' + c.n + ' ion: ' + chg(c.q) + '.']);
      var g0 = gcd(qc, qa), nc = qa / g0, na = qc / g0, bal = 'The charges don’t cancel: the total + must equal the total −.';
      wr.push([part(c.s, nc + 1, c.poly) + part(a.s, na, a.poly), bal], [part(c.s, nc, c.poly) + part(a.s, na + 1, a.poly), bal], [part(c.s, 2 * nc, c.poly) + part(a.s, 2 * na, a.poly), 'Reduce the subscripts to the smallest whole numbers.']);
      var opts = [[right, '']].concat(wr).filter(function (o, i, all) { return all.findIndex(function (x) { return x[0] === o[0]; }) === i; });
      if (opts.length < 4) continue;
      opts = [opts[0]].concat(shuffle(opts.slice(1)).slice(0, 3));
      var why = 'Cross the charges: ' + c.s + '<sup>' + chg(c.q) + '</sup> and ' + F(a.s) + '<sup>' + chg(a.q) + '</sup> → <b>' + F(right) + '</b>, ' + cname(c) + ' ' + a.n + '.';
      return { type: 'F', c: c, a: a, ask: c.s + '<sup>' + chg(c.q) + '</sup> + ' + F(a.s) + '<sup>' + chg(a.q) + '</sup>', right: right, name: cname(c) + ' ' + a.n, opts: opts, why: why, fmt: 1 };
    }
    return null;
  }
  function orderIonN(level) {
    var c = cation(level), a = anion(level), f = formula(c, a), right = cname(c) + ' ' + a.n, wr = [];
    if (c.tm) { var sub = (f.match(new RegExp('^' + c.s + '(\\d+)')) || [0, '1'])[1]; if (+sub !== c.q) wr.push([c.n + '(' + ROM[+sub] + ') ' + a.n, 'The Roman numeral is the ion’s charge, not its subscript. Work back from the anion’s charge.']); wr.push([c.n + ' ' + a.n, 'A transition metal needs a Roman numeral to show its charge.']); }
    if (a.poly) wr.push([cname(c) + ' ' + LOOK[a.s], F(a.s) + ' is a polyatomic ion: ' + a.n + '. “-ide” is for single-atom anions.']);
    else wr.push([cname(c) + ' ' + a.n.replace(/ide$/, 'ate'), '“-ate” is for polyatomic ions. A single-atom anion ends in “-ide.”']);
    var subA = (f.match(/(\d+)$/) || [0, ''])[1];
    wr.push([(f.indexOf('2') >= 0 || f.indexOf('3') >= 0 ? (subA ? '' : '') + cname(c) + ' ' + PRE[+subA || 2] + a.n : 'mono' + cname(c) + ' mono' + a.n), 'Ionic compounds never use prefixes like di- or tri-. The charges tell you the numbers.']);
    var opts = [[right, '']].concat(wr).filter(function (o, i, all) { return all.findIndex(function (x) { return x[0] === o[0]; }) === i; });
    while (opts.length < 4) opts.push([pick(CAT)[1] + ' ' + a.n, 'Check the metal’s symbol: ' + c.s + ' is ' + c.n + '.']), opts = opts.filter(function (o, i, all) { return all.findIndex(function (x) { return x[0] === o[0]; }) === i; });
    opts = [opts[0]].concat(shuffle(opts.slice(1)).slice(0, 3));
    return { type: 'N', c: c, a: a, ask: F(f), right: right, formula: f, opts: opts, why: '<b>' + F(f) + '</b> = ' + (c.tm ? 'the anion’s charge tells you the metal is ' + chg(c.q) + ', so ' : '') + '<b>' + right + '</b>. Ionic names use no prefixes.' };
  }
  function covParts(f) { var m = f.match(/^([A-Z][a-z]?)(\d*)([A-Z][a-z]?)(\d*)$/); return { e1: m[1], n1: +(m[2] || 1), e2: m[3], n2: +(m[4] || 1) }; }
  var EN = { C: 'carbon', N: 'nitrogen', S: 'sulfur', P: 'phosphorus', Si: 'silicon', Cl: 'chlorine', I: 'iodine' }, IDE = { O: 'oxide', Cl: 'chloride', F: 'fluoride', S: 'sulfide', Br: 'bromide' };
  function covName(e1, n1, e2, n2) { var p2 = PRE[n2], w2 = IDE[e2]; if (/[ao]$/.test(p2) && /^o/.test(w2)) p2 = p2.slice(0, -1); return (n1 > 1 ? PRE[n1] : '') + EN[e1] + ' ' + p2 + w2; }
  function orderCovN() {
    var x = pick(COV), p = covParts(x[0]), wr = [];
    wr.push([EN[p.e1] + ' ' + IDE[p.e2], 'Two nonmetals = covalent, so use prefixes to count every atom.']);
    if (p.n1 === 1) wr.push(['mono' + x[1], 'Leave off “mono-” on the first element.']);
    if (p.n1 !== p.n2) wr.push([covName(p.e1, p.n2, p.e2, p.n1), 'Prefixes are swapped. Count each element’s atoms again.']);
    wr.push([EN[p.e1] + '(' + ROM[Math.min(4, p.n2)] + ') ' + IDE[p.e2], 'Roman numerals are for ionic metals. Covalent names use prefixes.']);
    var opts = [[x[1], '']].concat(wr).filter(function (o, i, all) { return all.findIndex(function (y) { return y[0] === o[0]; }) === i; }).slice(0, 4);
    return opts.length < 4 ? null : { type: 'N', cov: 1, ask: F(x[0]), right: x[1], formula: x[0], opts: opts, why: 'Two nonmetals = covalent: count the atoms with prefixes. <b>' + F(x[0]) + '</b> = <b>' + x[1] + '</b>.' };
  }
  function orderCovF() {
    var x = pick(COV), p = covParts(x[0]), f = function (a, b) { return p.e1 + (a > 1 ? a : '') + p.e2 + (b > 1 ? b : ''); }, wr = [];
    if (p.n1 !== p.n2) wr.push([f(p.n2, p.n1), 'Swapped. The first prefix goes with the first element.']);
    wr.push([f(1, 1), 'The prefixes give the counts: they are not just decoration.']);
    wr.push([f(p.n1, p.n2 + 1), 'Check the prefix on the second element: ' + PRE[p.n2] + ' = ' + p.n2 + '.']);
    if (p.n1 > 1) wr.push([f(1, p.n2), 'The first element has a prefix too: ' + PRE[p.n1] + ' = ' + p.n1 + '.']);
    var opts = [[x[0], '']].concat(wr).filter(function (o, i, all) { return all.findIndex(function (y) { return y[0] === o[0]; }) === i; }).slice(0, 4);
    return opts.length < 4 ? null : { type: 'F', cov: 1, ask: x[1], right: x[0], name: x[1], opts: opts, why: 'Prefixes count the atoms: <b>' + x[1] + '</b> = <b>' + F(x[0]) + '</b>.', fmt: 1 };
  }
  function make(fn) { for (var t = 0; t < 30; t++) { var o = fn(); if (o) { o.opts = shuffle(o.opts.map(function (x, i) { return { h: x[0], w: x[1], ok: i === 0 }; })); return o; } } return null; }
  function round(i) {
    var A = make(function () { return Math.random() < 0.6 ? orderIonF(0) : orderIonN(0); }),
      B = make(function () { return pick([function () { return orderIonF(1); }, function () { return orderIonN(1); }, orderCovN])(); }),
      Cc = make(function () { return pick([function () { return orderIonF(2); }, function () { return orderIonN(2); }, orderCovN, orderCovF])(); });
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), ord: [A, B, Cc], val: [20, 35, pick([10, 30, 50, 70, 90])] };
  }

  // ---------- Units 6-7 questions ----------
  var BT = [['Na and Cl', 'ionic'], ['Mg and O', 'ionic'], ['K and Br', 'ionic'], ['Ca and F', 'ionic'], ['C and O', 'covalent'], ['N and H', 'covalent'], ['S and O', 'covalent'], ['Cl and Cl', 'covalent'], ['Cu and Cu', 'metallic'], ['Fe and Fe', 'metallic'], ['Al and Al', 'metallic']];
  function qType() { var x = pick(BT), o = ['ionic', 'covalent', 'metallic'].filter(function (k) { return k !== x[1]; });
    return { q: 'What kind of bond forms between <b>' + x[0] + '</b>?', c: [x[1], o[0], o[1]], a: 0, w: ['', 'Metal + nonmetal = ionic, nonmetal + nonmetal = covalent, metal + metal = metallic.', 'Metal + nonmetal = ionic, nonmetal + nonmetal = covalent, metal + metal = metallic.'],
      why: (x[1] === 'ionic' ? 'Metal + nonmetal: electrons are transferred, so it is <b>ionic</b>.' : x[1] === 'covalent' ? 'Two nonmetals share electrons: <b>covalent</b>.' : 'Metal atoms share a sea of electrons: <b>metallic</b>.'), unit: x[1] === 'covalent' ? '6' : '7' }; }
  var PROPS = [
    ['Which property belongs to ionic compounds?', ['High melting point, and conducts electricity when dissolved', 'Low melting point and never conducts', 'Bendable and shiny', 'Made of separate molecules'], 'Ions are held by strong attractions in a crystal: high melting points. Dissolved or melted, the ions can move and carry current.', '7'],
    ['Why can metals be hammered into sheets?', ['The sea of electrons lets the atoms slide without breaking bonds', 'Metal atoms have no electrons', 'Metals are made of molecules', 'Metals are always soft'], 'Metallic bonds: positive ions in a sea of moving electrons. The layers slide and the electrons keep holding them.', '7'],
    ['In a POLAR covalent bond…', ['electrons are shared unequally', 'electrons are transferred completely', 'electrons are shared equally', 'there are no electrons'], 'The more electronegative atom pulls the shared electrons closer, so one end is partly negative.', '6'],
    ['Which bond is NONPOLAR covalent?', ['Cl–Cl', 'H–Cl', 'O–H', 'Na–Cl'], 'Two identical atoms pull equally, so the sharing is equal: nonpolar.', '6'],
    ['Why does ionic naming skip prefixes like “di-”?', ['The charges already fix how many of each ion', 'Prefixes are only for metals', 'Ionic compounds only have one of each ion', 'It is just shorter'], 'The charges must cancel, so the numbers are already decided. Covalent compounds can combine many ways, so they need prefixes.', '6'],
    ['What does the Roman numeral in iron(III) chloride tell you?', ['The iron ion has a 3+ charge', 'There are 3 iron atoms', 'There are 3 chloride ions… and nothing else', 'It is the third compound of iron'], 'Roman numerals give a transition metal’s charge. Fe³⁺ needs three Cl⁻, so the formula is FeCl₃.', '6']];
  function qProp() { var x = pick(PROPS); return { q: x[0], c: x[1], a: 0, w: ['', 'Think about how the electrons are held.', 'Think about how the electrons are held.', 'Think about how the electrons are held.'], why: x[2], unit: x[3] }; }
  function qBuild() { var o = make(pick([function () { return orderIonF(1); }, function () { return orderIonN(1); }, orderCovN, orderCovF])); if (!o) return null; var r = o.opts.findIndex(function (x) { return x.ok; }), c = o.opts.map(function (x) { return o.fmt ? F(x.h) : x.h; });
    var cc = [c[r]].concat(c.filter(function (_, i) { return i !== r; })), ww = [''].concat(o.opts.filter(function (_, i) { return i !== r; }).map(function (x) { return x.w; }));
    return uniq(cc) ? { q: (o.type === 'F' ? 'What is the formula for ' : 'What is the name of ') + '<b>' + o.ask + '</b>?', c: cc, a: 0, w: ww, why: o.why, unit: o.cov ? '6' : '7' } : null; }
  function bank() { var out = []; for (var k = 0; k < 6; k++) [qType, qType, qProp, qProp, qBuild, qBuild, qBuild].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) x = m(); if (x) out.push(x); }); return out; }

  window.CHEM_BOND = function (api) {
    var TEAMS = api.TEAMS, NAMES = ['🟢 A', '🟡 B', '🂠 C'], COLS = ['#5eead4', '#fbbf24', '#c084fc'];
    function ball(x, y, sym, q, col, extra) { return '<g transform="translate(' + x + ' ' + y + ')"' + (extra || '') + '><circle r="22" fill="' + col + '" opacity=".9"/><text y="5" text-anchor="middle" font-size="' + (sym.length > 2 ? 12 : 15) + '" font-weight="800" fill="#0f172a">' + sym.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; }) + '</text>' + (q ? '<text x="16" y="-14" font-size="13" font-weight="800" fill="#fff">' + chg(q) + '</text>' : '') + '</g>'; }
    function pic(G, it, ph) {
      var R = it.bb, show = ph === 'show', still = api.calm(), s = '<svg viewBox="0 0 600 190" role="img" aria-label="Three build orders" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      R.ord.forEach(function (o, k) {
        var x0 = k * 200, cx = x0 + 100;
        s += '<rect x="' + (x0 + 6) + '" y="6" width="188" height="178" rx="12" fill="#1b2140" stroke="' + COLS[k] + '"/><text x="' + cx + '" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="' + COLS[k] + '">' + NAMES[k] + ' · ' + (k === 2 && !show ? '? pts' : R.val[k] + ' pts') + '</text>' +
          '<text x="' + cx + '" y="46" text-anchor="middle" font-size="12" fill="#cbd5e1">' + (o.type === 'F' ? 'Build the formula' : 'Name it') + (o.cov ? ' (covalent)' : ' (ionic)') + '</text>';
        if (o.c && o.type === 'F') {
          var lx = cx - 46, rx = cx + 46, y = 92, mx = show ? 20 : 0;
          s += ball(lx, y, o.c.s, o.c.q, '#93c5fd', show && !still ? '><animateTransform attributeName="transform" type="translate" from="' + lx + ' ' + y + '" to="' + (lx + mx) + ' ' + y + '" dur=".8s" begin="' + (0.3 + k * 0.4) + 's" fill="freeze"/' : '') +
            ball(rx, y, o.a.s, o.a.q, '#fda4af', show && !still ? '><animateTransform attributeName="transform" type="translate" from="' + rx + ' ' + y + '" to="' + (rx - mx) + ' ' + y + '" dur=".8s" begin="' + (0.3 + k * 0.4) + 's" fill="freeze"/' : '');
          if (show) s += '<path d="M' + (lx + 30) + ' 70 Q ' + cx + ' 52 ' + (rx - 10) + ' 118" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="4 4"' + (still ? '' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (1.1 + k * 0.4) + 's" fill="freeze"/></path>') + (still ? '/>' : '') +
            '<path d="M' + (rx - 30) + ' 70 Q ' + cx + ' 52 ' + (lx + 10) + ' 118" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="4 4"' + (still ? '' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (1.1 + k * 0.4) + 's" fill="freeze"/></path>') + (still ? '/>' : '');
        } else {
          s += '<foreignObject x="' + (x0 + 14) + '" y="62" width="172" height="62"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#fff;font-size:' + (o.type === 'N' ? 22 : 15) + 'px;font-weight:800;text-align:center;line-height:1.2">' + o.ask + '</div></foreignObject>';
        }
        if (show) s += '<foreignObject x="' + (x0 + 10) + '" y="128" width="180" height="54"' + (still ? '' : ' opacity="0"') + '>' + '<div xmlns="http://www.w3.org/1999/xhtml" style="color:#fde047;font-size:15px;font-weight:800;text-align:center;line-height:1.25">' + F(o.formula || o.right) + '<br/><span style="color:#e2e8f0;font-weight:600">' + (o.name || o.right) + '</span></div>' + (still ? '' : '<set attributeName="opacity" to="1" begin="' + (1.5 + k * 0.4) + 's" fill="freeze"/>') + '</foreignObject>';
      });
      return s + '</svg>';
    }
    function cards(it) {
      return '<div class="cpsm" style="display:grid;gap:4px;margin:6px 0">' + it.bb.ord.map(function (o, k) { return '<div><b style="color:' + COLS[k] + '">' + NAMES[k] + '</b> ' + (o.type === 'F' ? 'Formula for ' : 'Name of ') + '<b>' + o.ask + '</b></div>'; }).join('') + '</div>';
    }
    function lines(G, it) {
      var R = it.bb;
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px">' + R.ord.map(function (o, k) { return '<div><b style="color:' + COLS[k] + '">' + NAMES[k] + '</b> ' + o.why + '</div>'; }).join('') +
        '<div>🂠 The mystery crate was worth <b>' + R.val[2] + '</b>.</div>' + (G.bb[R.id] || []).map(function (r, t) {
          if (!r) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
          if (r.none) return '<div><b>' + who + '</b>: no answers, nothing built.</div>';
          return '<div><b>' + who + '</b>: ' + r.ok.map(function (v, k) { return NAMES[k].slice(-1) + (v ? ' ✅' : ' ❌'); }).join('  ') + ' · bet on ' + NAMES[r.bet].slice(-1) + (r.ok[r.bet] ? ' paid ×' + r.x + (r.x === 3 ? ' (75%+ right)' : r.x === 1 ? ' (only ×1: under half right)' : '') : ' missed') + ' → <b>' + r.pts + '</b></div>';
        }).join('') + '</div>';
    }
    return { bond: {
      title: 'Bond Builders', icon: '🧱', rounds: 8, secs: 90,
      qfrom: 'Questions: Units 6 and 7 (ionic, covalent and metallic bonds, polarity, properties, formulas and names), fresh every game.',
      blurb: 'Three build orders every round: cross the charges, name the compound, and bet on the mystery crate.',
      soloNote: 'Answer all three build orders and bet on one. The mystery crate could be worth 10 or 90.',
      how: ['Every round: three build orders. 🟢 A is worth 20, 🟡 B 35, and 🂠 C is a mystery crate worth 10 to 90 (revealed at the end).', 'Some orders give ions with charges: build the formula. Some give a formula: name it, ionic or covalent.',
        'Everyone answers the question AND votes an answer for each order, plus which order to bet on. A right bet pays double.', 'Then the ions slide together, the charges cross over, and the formula and name appear. Plus up to 30 for right answers.',
        '75% or more right: your bet pays triple. Under half right: your bet pays nothing extra.'],
      solo: ['Every round: three build orders. A = 20, B = 35, C = a mystery crate worth 10 to 90.', 'Build the formula from the ions, or name the formula.', 'Pick an answer for each, and the order to bet on: a right bet pays double.',
        'A right answer to the question makes your bet pay triple. A wrong one makes it pay nothing extra.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.bb = round(i); },
      rows: function (q) {
        if (!q.bb) return [];
        return q.bb.ord.map(function (o, k) { return { key: 'o' + k, title: NAMES[k] + ': ' + (o.type === 'F' ? 'formula for ' : 'name of ') + o.ask, def: 'x', opts: o.opts.map(function (x, j) { return [String(j), o.fmt ? F(x.h) : x.h]; }) }; })
          .concat([{ key: 'bet', title: '🎲 Bet on which order?', def: '0', opts: [['0', '🟢 A (20 → 40)'], ['1', '🟡 B (35 → 70)'], ['2', '🂠 C (? → double)']] }]);
      },
      pubx: function (q, it) { q.bb = { ord: it.bb.ord.map(function (o) { return { type: o.type, cov: o.cov, ask: o.ask, fmt: o.fmt, opts: o.opts.map(function (x) { return { h: x.h }; }) }; }) }; },
      pad: function (q) { return q.bb ? cards({ bb: q.bb }) : ''; },
      score: function (G, it, st) {
        var R = it.bb; G.bb = G.bb || {};
        if (!G.bb[R.id]) G.bb[R.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 };
          var ok = R.ord.map(function (o, k) { var j = +api.vote(s, 'o' + k, 'x'); return !!(o.opts[j] && o.opts[j].ok); });
          var bet = +api.vote(s, 'bet', '0'); if (!(bet >= 0 && bet <= 2)) bet = 0;
          var x = s.mult >= 0.75 - 1e-9 ? 3 : s.mult < 0.5 - 1e-9 ? 1 : 2, pts = Math.round(30 * s.mult);
          ok.forEach(function (v, k) { if (v) pts += R.val[k] * (k === bet ? x : 1); });
          return { ok: ok, bet: bet, x: x, pts: pts };
        });
        var res = G.bb[R.id];
        return { pts: res.map(function (r) { return r.pts; }), note: res.map(function (r, t) { return r.none ? '' : api.teamChip(t) + ' built ' + r.ok.filter(Boolean).length + ' of 3'; }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { return pic(G, it, ph) + (ph === 'show' ? lines(G, it) : cards(it)); }
    } };
  };
})();
