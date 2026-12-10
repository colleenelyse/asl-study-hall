/* Periodic table: opens from the header on every page. Plain first, then color overlays. */
(function () {
  'use strict';
  var C = window.Chem;
  /* symbol, name, atomic mass (whole number in parentheses = no stable isotope), electronegativity (Pauling) */
  var RAW = 'H Hydrogen 1.008 2.20|He Helium 4.003 -|Li Lithium 6.94 .98|Be Beryllium 9.012 1.57|B Boron 10.81 2.04|C Carbon 12.01 2.55|N Nitrogen 14.01 3.04|O Oxygen 16.00 3.44|F Fluorine 19.00 3.98|Ne Neon 20.18 -|' +
    'Na Sodium 22.99 .93|Mg Magnesium 24.31 1.31|Al Aluminum 26.98 1.61|Si Silicon 28.09 1.90|P Phosphorus 30.97 2.19|S Sulfur 32.06 2.58|Cl Chlorine 35.45 3.16|Ar Argon 39.95 -|' +
    'K Potassium 39.10 .82|Ca Calcium 40.08 1.00|Sc Scandium 44.96 1.36|Ti Titanium 47.87 1.54|V Vanadium 50.94 1.63|Cr Chromium 52.00 1.66|Mn Manganese 54.94 1.55|Fe Iron 55.85 1.83|Co Cobalt 58.93 1.88|Ni Nickel 58.69 1.91|Cu Copper 63.55 1.90|Zn Zinc 65.38 1.65|Ga Gallium 69.72 1.81|Ge Germanium 72.63 2.01|As Arsenic 74.92 2.18|Se Selenium 78.97 2.55|Br Bromine 79.90 2.96|Kr Krypton 83.80 3.00|' +
    'Rb Rubidium 85.47 .82|Sr Strontium 87.62 .95|Y Yttrium 88.91 1.22|Zr Zirconium 91.22 1.33|Nb Niobium 92.91 1.6|Mo Molybdenum 95.95 2.16|Tc Technetium (98) 1.9|Ru Ruthenium 101.07 2.2|Rh Rhodium 102.91 2.28|Pd Palladium 106.42 2.20|Ag Silver 107.87 1.93|Cd Cadmium 112.41 1.69|In Indium 114.82 1.78|Sn Tin 118.71 1.96|Sb Antimony 121.76 2.05|Te Tellurium 127.60 2.1|I Iodine 126.90 2.66|Xe Xenon 131.29 2.6|' +
    'Cs Cesium 132.91 .79|Ba Barium 137.33 .89|La Lanthanum 138.91 1.10|Ce Cerium 140.12 1.12|Pr Praseodymium 140.91 1.13|Nd Neodymium 144.24 1.14|Pm Promethium (145) 1.13|Sm Samarium 150.36 1.17|Eu Europium 151.96 1.2|Gd Gadolinium 157.25 1.2|Tb Terbium 158.93 1.1|Dy Dysprosium 162.50 1.22|Ho Holmium 164.93 1.23|Er Erbium 167.26 1.24|Tm Thulium 168.93 1.25|Yb Ytterbium 173.05 1.1|Lu Lutetium 174.97 1.27|' +
    'Hf Hafnium 178.49 1.3|Ta Tantalum 180.95 1.5|W Tungsten 183.84 2.36|Re Rhenium 186.21 1.9|Os Osmium 190.23 2.2|Ir Iridium 192.22 2.20|Pt Platinum 195.08 2.28|Au Gold 196.97 2.54|Hg Mercury 200.59 2.00|Tl Thallium 204.38 1.62|Pb Lead 207.2 2.33|Bi Bismuth 208.98 2.02|Po Polonium (209) 2.0|At Astatine (210) 2.2|Rn Radon (222) 2.2|' +
    'Fr Francium (223) .7|Ra Radium (226) .9|Ac Actinium (227) 1.1|Th Thorium 232.04 1.3|Pa Protactinium 231.04 1.5|U Uranium 238.03 1.38|Np Neptunium (237) 1.36|Pu Plutonium (244) 1.28|Am Americium (243) 1.13|Cm Curium (247) 1.28|Bk Berkelium (247) 1.3|Cf Californium (251) 1.3|Es Einsteinium (252) 1.3|Fm Fermium (257) 1.3|Md Mendelevium (258) 1.3|No Nobelium (259) 1.3|Lr Lawrencium (266) -|' +
    'Rf Rutherfordium (267) -|Db Dubnium (268) -|Sg Seaborgium (269) -|Bh Bohrium (270) -|Hs Hassium (277) -|Mt Meitnerium (278) -|Ds Darmstadtium (281) -|Rg Roentgenium (282) -|Cn Copernicium (285) -|Nh Nihonium (286) -|Fl Flerovium (289) -|Mc Moscovium (290) -|Lv Livermorium (293) -|Ts Tennessine (294) -|Og Oganesson (294) -';
  var STARTS = [1, 3, 11, 19, 37, 55, 87, 119];
  var EL = RAW.split('|').map(function (r, i) {
    var p = r.split(' '), z = i + 1, per = 1;
    while (z >= STARTS[per]) per++;
    var k = z - STARTS[per - 1], g = null, row = per, col;
    if (per === 1) g = z === 1 ? 1 : 18;
    else if (per <= 3) g = k < 2 ? k + 1 : k + 11;
    else if (per <= 5) g = k + 1;
    else if (k < 2) g = k + 1;
    else if (k <= 16) g = null; /* lanthanides / actinides: their own rows */
    else g = k - 13; /* Hf (k=17) is group 4 */
    if (g) col = g; else { row = per + 3; col = k + 1; }
    return { z: z, s: p[0], n: p[1], m: p[2], en: p[3] === '-' ? null : parseFloat(p[3]), per: per, g: g, row: row, col: col };
  });
  var BY = {}; EL.forEach(function (e) { BY[e.s] = e; });
  function inSet(e, list) { return list.indexOf(e.s) >= 0; }
  var METALLOID = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'];
  var NONMETAL = ['H', 'C', 'N', 'O', 'P', 'S', 'Se'];
  function fam(e) {
    if (e.z >= 57 && e.z <= 71) return 'lan';
    if (e.z >= 89 && e.z <= 103) return 'act';
    if (e.g === 18) return 'noble';
    if (e.g === 17) return 'halo';
    if (inSet(e, NONMETAL)) return 'non';
    if (inSet(e, METALLOID)) return 'mtd';
    if (e.g === 1) return 'alk';
    if (e.g === 2) return 'ae';
    if (e.g >= 3 && e.g <= 12) return 'tm';
    return 'post';
  }
  function kind(e) { var f = fam(e); return f === 'mtd' ? 'mtd' : (f === 'non' || f === 'halo' || f === 'noble') ? 'non' : 'met'; }
  function state(e) {
    if (e.z > 103) return null;
    if (inSet(e, ['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn'])) return 'gas';
    if (inSet(e, ['Br', 'Hg'])) return 'liq';
    return 'sol';
  }
  function block(e) {
    if (e.s === 'He') return 's';
    if (!e.g) return 'f';
    return e.g <= 2 ? 's' : e.g <= 12 ? 'd' : 'p';
  }
  function valence(e) {
    if (e.s === 'He') return 2;
    if (!e.g || (e.g >= 3 && e.g <= 12)) return null;
    return e.g <= 2 ? e.g : e.g - 10;
  }
  var TM_IONS = { Fe: '2+/3+', Cu: '1+/2+', Zn: '2+', Ag: '1+', Ni: '2+', Co: '2+/3+', Cr: '2+/3+', Mn: '2+', Hg: '2+', Au: '1+/3+', Cd: '2+', Pb: '2+/4+', Sn: '2+/4+' };
  function ion(e) {
    if (TM_IONS[e.s]) return TM_IONS[e.s];
    if (e.z > 103) return null;
    if (e.g === 1) return '1+';
    if (e.g === 2) return '2+';
    if (e.g === 18) return '0';
    if (e.s === 'Al' || e.s === 'Ga') return '3+';
    if (e.s === 'N' || e.s === 'P') return '3−';
    if (e.s === 'O' || e.s === 'S' || e.s === 'Se') return '2−';
    if (e.g === 17 && e.z < 117) return '1−';
    return null;
  }
  function mix(a, b, t) {
    function h(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
    var x = h(a), y = h(b);
    return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')';
  }
  /* each overlay: color(e) -> [background, legend key] ; badge(e) -> short text on the tile */
  var OV = {
    plain: { label: 'Plain' },
    kind: { label: 'Metals & nonmetals', key: { met: ['#4ab0f5', 'Metals'], mtd: ['#3ecf8e', 'Metalloids (on the staircase)'], non: ['#f5c537', 'Nonmetals'] }, of: kind,
      note: 'The staircase line runs from B down to At. Metals are on the left, nonmetals on the right, and the metalloids sit along the stairs. Hydrogen sits on the left but is a nonmetal.' },
    fam: { label: 'Families', key: { alk: ['#f2668b', 'Alkali metals (group 1)'], ae: ['#f59a5b', 'Alkaline earth metals (group 2)'], tm: ['#4ab0f5', 'Transition metals (groups 3–12)'], post: ['#7fd1c7', 'Other metals'],
      mtd: ['#3ecf8e', 'Metalloids'], non: ['#f5c537', 'Other nonmetals'], halo: ['#a685f2', 'Halogens (group 17)'], noble: ['#b8c4ff', 'Noble gases (group 18)'], lan: ['#e9a3f5', 'Lanthanides'], act: ['#e0b070', 'Actinides'] }, of: fam,
      note: 'Elements in the same group (column) have the same number of valence electrons, so they act alike.' },
    val: { label: 'Valence electrons', key: { 1: ['#f2668b', '1'], 2: ['#f59a5b', '2'], 3: ['#f5c537', '3'], 4: ['#c6dd5a', '4'], 5: ['#3ecf8e', '5'], 6: ['#4ab0f5', '6'], 7: ['#a685f2', '7'], 8: ['#b8c4ff', '8 (full)'] },
      of: valence, badge: valence, note: 'Main groups only. Group 1 has 1, group 2 has 2, then group 13 has 3 … up to group 18 with 8 (helium has 2). Transition metals are left plain.' },
    ion: { label: 'Ion charges', key: { '1+': ['#f2668b', '1+'], '2+': ['#f59a5b', '2+'], '3+': ['#f5c537', '3+'], '3−': ['#3ecf8e', '3−'], '2−': ['#4ab0f5', '2−'], '1−': ['#a685f2', '1−'], '0': ['#b8c4ff', '0 (no ion)'], many: ['#7d86b8', 'More than one charge'] },
      of: function (e) { var q = ion(e); return q && q.indexOf('/') >= 0 ? 'many' : q; }, badge: ion,
      note: 'Metals lose electrons and become positive. Nonmetals gain electrons and become negative. Count over from the noble gases: group 17 is one away, so 1−.' },
    state: { label: 'Solid, liquid, gas', key: { sol: ['#a685f2', 'Solid'], liq: ['#4ab0f5', 'Liquid'], gas: ['#f5c537', 'Gas'] }, of: state, note: 'At room temperature. Only two elements are liquids: bromine and mercury.' },
    block: { label: 's, p, d, f blocks', key: { s: ['#f2668b', 's block'], p: ['#f5c537', 'p block'], d: ['#4ab0f5', 'd block'], f: ['#3ecf8e', 'f block'] }, of: block, note: 'Which kind of orbital the last electron goes into.' },
    en: { label: 'Electronegativity', heat: true, badge: function (e) { return e.en == null ? '' : e.en.toFixed(1); },
      note: 'How hard an atom pulls on shared electrons. It goes UP as you move right across a period and UP as you move up a group. Fluorine (4.0) is the highest. Noble gases are left out.' }
  };
  var ORDER = ['plain', 'kind', 'fam', 'val', 'ion', 'state', 'block', 'en'];
  var KEY = 'aslcool-chem-pt';
  var cur = 'plain', pick = null, box = null;
  try { cur = localStorage.getItem(KEY) || 'plain'; if (!OV[cur]) cur = 'plain'; } catch (x) {}

  function colorOf(e) {
    var o = OV[cur];
    if (o.heat) { if (e.en == null) return null; var t = Math.max(0, Math.min(1, (e.en - 0.7) / 3.3)); return t < 0.5 ? mix('#2c3a7a', '#a685f2', t * 2) : mix('#a685f2', '#f2668b', (t - 0.5) * 2); }
    if (!o.key) return null;
    var k = o.of(e); return k != null && o.key[k] ? o.key[k][0] : null;
  }
  function dark(c) { var v = c.charAt(0) === '#' ? [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }) : c.match(/\d+/g).map(Number); return v[0] * 0.299 + v[1] * 0.587 + v[2] * 0.114 < 120; }
  function tile(e) {
    var c = colorOf(e), b = OV[cur].badge ? OV[cur].badge(e) : '';
    return '<button class="pt-el' + (c ? ' lit' : '') + (pick === e.z ? ' sel' : '') + '" data-z="' + e.z + '" style="grid-row:' + e.row + ';grid-column:' + e.col + (c ? ';background:' + c + (dark(c) ? ';color:#fff' : '') : '') + '" aria-label="' + e.n + ', atomic number ' + e.z + '">' +
      '<span class="pz">' + e.z + '</span>' + (b ? '<span class="pb">' + b + '</span>' : '') + '<span class="ps">' + e.s + '</span><span class="pn">' + e.n + '</span><span class="pm">' + e.m + '</span></button>';
  }
  function legend() {
    var o = OV[cur], h = '';
    if (o.key) h = Object.keys(o.key).map(function (k) { return '<span class="pt-k"><i style="background:' + o.key[k][0] + '"></i>' + o.key[k][1] + '</span>'; }).join('');
    if (o.heat) h = '<span class="pt-k">Low <i class="pt-heat"></i> High</span>';
    return (h ? '<div class="pt-legend">' + h + '</div>' : '') + (o.note ? '<p class="pt-note">' + o.note + '</p>' : '<p class="pt-note">Tap any element to see its details. Use the buttons above to color the table.</p>');
  }
  function shellsOf(z) { var s = [], cap = [2, 8, 8, 2], left = z; for (var i = 0; left > 0; i++) { var n = Math.min(cap[i], left); s.push(n); left -= n; } return s; }
  function detail() {
    if (!pick) return '<div class="pt-detail empty">Tap an element to see its protons, neutrons, electrons and more.</div>';
    var e = EL[pick - 1], mass = parseFloat(e.m.replace(/[()]/g, '')), nn = Math.round(mass) - e.z;
    var FN = { alk: 'Alkali metal', ae: 'Alkaline earth metal', tm: 'Transition metal', post: 'Other metal', mtd: 'Metalloid', non: 'Nonmetal', halo: 'Halogen', noble: 'Noble gas', lan: 'Lanthanide', act: 'Actinide' };
    var ST = { sol: 'Solid', liq: 'Liquid', gas: 'Gas' };
    var rows = [['Atomic number', e.z + ' → ' + e.z + ' protons'], ['Electrons (neutral atom)', e.z], ['Atomic mass', e.m + ' amu'],
      ['Neutrons (estimate: rounded mass − protons)', '≈ ' + Math.round(mass) + ' − ' + e.z + ' = ' + nn], ['Group / period', (e.g ? 'Group ' + e.g : (e.z < 89 ? 'Lanthanide row' : 'Actinide row')) + ', period ' + e.per],
      ['Type', FN[fam(e)]]];
    if (valence(e) != null) rows.push(['Valence electrons', valence(e)]);
    if (ion(e)) rows.push(['Common ion charge', ion(e)]);
    if (state(e)) rows.push(['At room temperature', ST[state(e)]]);
    if (e.en != null) rows.push(['Electronegativity', e.en.toFixed(2)]);
    var art = e.z <= 20 ? '<div class="pt-bohr">' + C.bohr(e.z, nn, shellsOf(e.z), 150, e.s) + '</div>' : '';
    return '<div class="pt-detail"><div class="pt-big"><span class="pz">' + e.z + '</span><span class="ps">' + e.s + '</span><span class="pn">' + e.n + '</span><span class="pm">' + e.m + '</span></div>' +
      '<table class="pt-facts">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' + art + '</div>';
  }
  function draw() {
    if (!box) return;
    var h = '<div class="pt-head"><h2>Periodic Table</h2><button class="pt-x" aria-label="Close">✕</button></div>' +
      '<div class="chips pt-chips">' + ORDER.map(function (k) { return '<button class="chipbtn' + (k === cur ? ' on' : '') + '" data-ov="' + k + '">' + OV[k].label + '</button>'; }).join('') + '</div>' +
      legend() +
      '<div class="pt-scroll"><div class="pt-grid">' +
      Array.apply(null, Array(18)).map(function (x, i) { return '<span class="pt-gn" style="grid-row:1;grid-column:' + (i + 2) + '">' + (i + 1) + '</span>'; }).join('') +
      [1, 2, 3, 4, 5, 6, 7].map(function (p) { return '<span class="pt-pn" style="grid-row:' + (p + 1) + ';grid-column:1">' + p + '</span>'; }).join('') +
      EL.map(function (e) { return tile({ z: e.z, s: e.s, n: e.n, m: e.m, en: e.en, per: e.per, g: e.g, row: e.row + 1, col: e.col + 1 }); }).join('') +
      '<span class="pt-fill" style="grid-row:7;grid-column:4">57–71</span><span class="pt-fill" style="grid-row:8;grid-column:4">89–103</span>' +
      '<span class="pt-flabel" style="grid-row:10;grid-column:2 / span 2">Lanthanides</span><span class="pt-flabel" style="grid-row:11;grid-column:2 / span 2">Actinides</span>' +
      '</div></div>' + detail();
    box.querySelector('.pt-panel').innerHTML = h;
  }
  function open() {
    if (!box) {
      box = document.createElement('div');
      box.className = 'pt-modal';
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Periodic table');
      box.innerHTML = '<div class="pt-panel"></div>';
      document.body.appendChild(box);
      box.addEventListener('click', function (ev) {
        var t = ev.target;
        if (t === box || t.closest('.pt-x')) return close();
        var ov = t.closest('[data-ov]');
        if (ov) { cur = ov.getAttribute('data-ov'); try { localStorage.setItem(KEY, cur); } catch (x) {} return draw(); }
        var el = t.closest('.pt-el');
        if (el) { pick = +el.getAttribute('data-z'); draw(); var d = box.querySelector('.pt-detail'); if (d && d.scrollIntoView) d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      });
    }
    draw();
    box.classList.add('show');
    document.body.style.overflow = 'hidden';
    var x = box.querySelector('.pt-x'); if (x) x.focus();
  }
  function close() { if (box) box.classList.remove('show'); document.body.style.overflow = ''; }
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && box && box.classList.contains('show')) close(); });
  C.ptOpen = open;
  C.PT = EL; C.ptBy = BY;
})();
