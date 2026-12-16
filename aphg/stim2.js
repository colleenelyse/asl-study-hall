// asl.cool/aphg: picture questions for Units 5 to 7 (2026-12-15). Same idea and drawing tools as stim.js (HG.stimKit).
// Loads after mc5.js and sem1extra.js and adds to the END of HG.U[5-7].q, so saved question numbers do not move.
// Each question has 5 choices: c[0] is right, and the LAST one is dropped on the practice AP exam (4 choices there).
// Countries, cities, and numbers are made up unless the picture says "About".
(function () {
  if (!window.HG || !HG.stimKit || !HG.U) return;
  var C = HG.C, K = HG.stimKit, svg = K.svg, T = K.T, R = K.R, Ci = K.Ci, Pa = K.Pa, Po = K.Po, Ln = K.Ln, smooth = K.smooth, blob = K.blob, land = K.land, title = K.title, bars = K.bars, lineChart = K.lineChart, table = K.table;
  var D = {}, NM = {}, cache = {}, WATER = '#4ab0f5', made = 'Made-up data';
  function reg(id, name, fn) { D[id] = fn; NM[id] = name; }
  function pct(v) { return v + '%'; }

  /* ===================== Unit 5 ===================== */
  reg('q-farms3', 'Table: three farms', function () {
    return table({ title: 'Three farms', sub: made, head: ['Farm', 'Size\n(acres)', 'Workers', 'Main product', 'Where it goes'], cols: [70, 90, 90, 170, 170],
      rows: [['A', '2', '6', 'Rice', 'Eaten by the family'], ['B', '30,000', '5', 'Beef cattle', 'Sold to packers'], ['C', '40', '60', 'Strawberries', 'Sold to stores']] });
  });
  reg('q-parcels', 'Map: how land was divided in three areas', function () {
    var W = 640, H = 330, out = title('Property lines in three areas'), i, g = { c: '#8fd18b', w: 2 };
    [24, 228, 432].forEach(function (x, k) { out += R(x, 60, 184, 210, { f: '#24402f', r: 8 }) + T(x + 92, 298, 'Area ' + (k + 1), { s: 15, w: 800, c: C.white }); });
    for (i = 1; i < 4; i++) out += Ln(24 + i * 46, 60, 24 + i * 46, 270, g) + Ln(24, 60 + i * 52.5, 208, 60 + i * 52.5, g);
    out += Pa('M228 254 L412 254', { s: WATER, sw: 16 });
    for (i = 1; i < 9; i++) out += Ln(228 + i * 20.4, 60, 228 + i * 20.4, 244, g);
    out += T(320, 258, 'River', { s: 12, w: 800, c: C.ink });
    out += Pa('M432 120 L486 106 L520 60 M486 106 L512 164 L616 140 M512 164 L488 214 L432 200 M488 214 L534 236 L616 218 M534 236 L540 270 M560 152 L574 60', { s: '#8fd18b', sw: 2 });
    out += Ci(486, 106, 6, { f: C.grn }) + Ci(512, 164, 5, { f: C.mut2 }) + Ci(488, 214, 6, { f: C.grn }) + Ci(534, 236, 5, { f: C.mut2 });
    out += Ci(438, 318, 5, { f: C.grn }) + T(448, 322, 'Tree', { a: 'start', s: 12 }) + Ci(498, 318, 5, { f: C.mut2 }) + T(508, 322, 'Large rock', { a: 'start', s: 12 });
    return svg(W, H, 'Area 1 is an even grid of squares. Area 2 is narrow strips that each touch a river. Area 3 is irregular lots with corners at trees and rocks.', out);
  });
  reg('q-crops', 'Table: where four crops began and grow now', function () {
    return table({ title: 'Four crops, then and now', head: ['Crop', 'First grown in', 'Top producer today'], cols: [130, 240, 220],
      rows: [['Corn (maize)', 'Mexico', 'United States'], ['Potatoes', 'Andes Mountains', 'China'], ['Coffee', 'Ethiopia', 'Brazil'], ['Wheat', 'Southwest Asia', 'China']] });
  });
  reg('q-yield', 'Chart: wheat grown per acre in Country G', function () {
    return lineChart({ title: 'Wheat harvest in Country G', sub: made, xmin: 1950, xmax: 2000, xticks: [1950, 1960, 1970, 1980, 1990, 2000], ymax: 60, ystep: 20, ylab: 'Bushels per acre',
      series: [{ name: 'Bushels of wheat per acre', c: C.yel, dots: 1, vals: String, pts: [[1950, 12], [1960, 13], [1970, 24], [1980, 36], [1990, 45], [2000, 50]] }] });
  });
  reg('q-usfarms', 'Table: U.S. farms, 1935 to 2012', function () {
    return table({ title: 'Farms in the United States', sub: 'About how many, and their average size', head: ['Year', 'Number of farms', 'Average size (acres)'], cols: [120, 230, 230],
      rows: [['1935', '6.8 million', '155'], ['1954', '4.8 million', '242'], ['1974', '2.3 million', '440'], ['2012', '2.1 million', '434']] });
  });
  reg('q-rings', 'Map: farm rings around a market', function () {
    var W = 640, H = 400, cx = 250, cy = 224, out = title('Farming around one market city', 'Flat land, one market, and the same soil everywhere'), col = ['#35508a', '#5b7a3a', '#2f6b4b', '#8a5a78'], rr = [156, 118, 78, 42], i;
    for (i = 0; i < 4; i++) out += Ci(cx, cy, rr[i], { f: col[i], s: C.ink, sw: 2 });
    out += Ci(cx, cy, 8, { f: C.white });
    [[25, '1'], [60, '2'], [98, '3'], [137, '4']].forEach(function (p) { out += T(cx + p[0], cy + 6, p[1], { s: 17, w: 800, c: C.white, halo: 1 }); });
    out += Ci(446, 130, 8, { f: C.white }) + T(464, 135, 'Market city', { a: 'start', s: 13 });
    out += T(440, 170, 'Ring 1 is closest\nto the market.\nRing 4 is farthest.', { a: 'start', s: 13, w: 500 });
    return svg(W, H, 'Four numbered rings around a market city. Ring 1 is closest and Ring 4 is farthest.', out);
  });
  reg('q-coffee', 'Chart: who gets the money from a $5 coffee', function () {
    return bars({ title: 'Who gets the money from a $5 cup of coffee?', sub: made, max: 4, step: 1, fmt: function (v) { return '$' + v; }, vfmt: function (v) { return '$' + v.toFixed(2); }, lab2: 1,
      items: [['Farmer', 0.15, C.grn], ['Exporter and\nshipper', 0.35, C.blu], ['Roasting\ncompany', 1.10, C.org], ['Coffee shop', 3.40, C.pink]] });
  });
  reg('q-salt', 'Chart: salt and harvest in an irrigated field', function () {
    return lineChart({ title: 'One irrigated field in a dry region', sub: made + ' (each line compared with its highest year)', xmin: 0, xmax: 40, xticks: [0, 10, 20, 30, 40], ymax: 100, ystep: 25, yfmt: pct, ylab: 'Percent of highest level',
      series: [{ name: 'Salt in the soil', c: C.pink, dots: 1, pts: [[0, 10], [10, 25], [20, 48], [30, 75], [40, 100]] }, { name: 'Harvest', c: C.grn, dots: 1, dash: '9 6', pts: [[0, 92], [10, 100], [20, 82], [30, 55], [40, 30]] }] });
  });
  reg('q-grocery', 'Map: grocery stores in Town T', function () {
    var W = 640, H = 400, mi = 62, out = title('Town T', 'Each shaded circle reaches 1 mile from a grocery store'), i;
    for (i = 0; i < 8; i++) out += Ln(40 + i * 60, 70, 40 + i * 60, 370, { c: C.line, w: 1 });
    for (i = 0; i < 6; i++) out += Ln(40, 70 + i * 60, 460, 70 + i * 60, { c: C.line, w: 1 });
    [[125, 150], [280, 140]].forEach(function (s) { out += Ci(s[0], s[1], mi, { f: C.grn, fo: 0.22, s: C.grn, sw: 1.5 }) + R(s[0] - 7, s[1] - 7, 14, 14, { f: C.grn, r: 2 }); });
    [[365, 290], [425, 320], [395, 345]].forEach(function (s) { out += Po([[s[0], s[1] - 8], [s[0] - 8, s[1] + 6], [s[0] + 8, s[1] + 6]], { f: C.org }); });
    [[100, 184, 'Ash'], [304, 184, 'Birch'], [236, 112, 'Cedar'], [400, 306, 'Dale']].forEach(function (n) { out += Ci(n[0], n[1], 5, { f: C.white }) + T(n[0], n[1] - 10, n[2], { s: 13, w: 800, c: C.white, halo: 1 }); });
    out += R(484, 100, 14, 14, { f: C.grn, r: 2 }) + T(506, 112, 'Grocery store', { a: 'start', s: 12 }) + Po([[491, 132], [483, 146], [499, 146]], { f: C.org }) + T(506, 144, 'Fast food', { a: 'start', s: 12 }) + Ci(491, 172, 5, { f: C.white }) + T(506, 176, 'Neighborhood', { a: 'start', s: 12 });
    out += Ln(484, 210, 484 + mi, 210, { c: C.white, w: 3 }) + T(484 + mi / 2, 230, '1 mile', { s: 12 });
    return svg(W, H, 'Ash, Birch, and Cedar are within 1 mile of a grocery store. Dale is more than 2 miles from one but has three fast-food restaurants close by.', out);
  });
  reg('q-womenfarm', 'Chart: women and farming in Country W', function () {
    return bars({ title: 'Women and farming in Country W', sub: made, max: 80, step: 20, fmt: pct, lab2: 1,
      items: [['Farm work\ndone by women', 60, C.pur], ['Farmland owned\nby women', 14, C.yel], ['Farm loans given\nto women', 9, C.teal]] });
  });

  /* ===================== Unit 6 ===================== */
  reg('q-urban', 'Chart: share of people living in cities', function () {
    return lineChart({ title: 'Percent of people who live in cities', sub: made, xmin: 1950, xmax: 2020, xticks: [1950, 1970, 1990, 2010], ymax: 100, ystep: 25, yfmt: pct, leg: 190,
      series: [{ name: 'Country A', c: C.blu, dots: 1, pts: [[1950, 66], [1970, 74], [1990, 79], [2010, 82], [2020, 83]] }, { name: 'Country B', c: C.org, dots: 1, dash: '9 6', pts: [[1950, 12], [1970, 20], [1990, 36], [2010, 54], [2020, 63]] }] });
  });
  reg('q-twocity', 'Table: two very large cities', function () {
    return table({ title: 'Two very large cities', sub: made, head: ['City', 'People', 'Headquarters of\nglobal companies', 'Countries with\ndirect flights', 'Major stock\nexchange?'], cols: [70, 120, 150, 140, 112],
      rows: [['M', '21 million', '3', '28', 'No'], ['N', '9 million', '74', '115', 'Yes']] });
  });
  reg('q-primate', 'Chart: the five largest cities in Country P', function () {
    return bars({ title: 'Five largest cities in Country P', sub: 'Millions of people (made-up data)', max: 12, step: 3,
      items: [['Largest', 11, C.pink], ['2nd', 1.3, C.blu], ['3rd', 1, C.blu], ['4th', 0.8, C.blu], ['5th', 0.6, C.blu]] });
  });
  reg('q-ranksz', 'Chart: the five largest cities in Country K', function () {
    return bars({ title: 'Five largest cities in Country K', sub: 'Millions of people (made-up data)', max: 6, step: 2,
      items: [['Largest', 6], ['2nd', 3], ['3rd', 2], ['4th', 1.5], ['5th', 1.2]].map(function (x) { return [x[0], x[1], C.teal]; }) });
  });
  reg('q-thresh', 'Table: people needed to support a business', function () {
    return table({ title: 'How many people does each business need?', sub: made, head: ['Business', 'People needed nearby', 'How far people will travel'], cols: [170, 200, 222],
      rows: [['Gas station', '800', '3 miles'], ['Dentist', '2,000', '10 miles'], ['Furniture store', '15,000', '25 miles'], ['Pro sports team', '1,500,000', '75 miles']] });
  });
  reg('q-pairs', 'Table: four pairs of cities', function () {
    return table({ title: 'Four pairs of cities', sub: made, head: ['Pair', 'First city', 'Second city', 'Distance apart'], cols: [90, 160, 160, 170],
      rows: [['1', '4 million', '2 million', '200 miles'], ['2', '4 million', '2 million', '100 miles'], ['3', '1 million', '1 million', '100 miles'], ['4', '8 million', '1 million', '400 miles']] });
  });
  var LU = { b: '#f2668b', i: '#8b91b8', l: '#ff9f43', m: '#4ab0f5', h: '#3ecf8e' };
  reg('q-3cities', 'Maps: land use in three cities', function () {
    var W = 640, H = 340, out = title('Land use in three cities'), cy = 158, r = 88;
    function wedge(cx, a0, a1, f) { a0 *= Math.PI / 180; a1 *= Math.PI / 180; return Pa('M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)).toFixed(1) + ' ' + (cy + r * Math.sin(a0)).toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) + 'Z', { f: f, s: C.ink, sw: 2 }); }
    out += Ci(116, cy, r, { f: LU.h, s: C.ink, sw: 2 }) + Ci(116, cy, 69, { f: LU.m, s: C.ink, sw: 2 }) + Ci(116, cy, 50, { f: LU.l, s: C.ink, sw: 2 }) + Ci(116, cy, 32, { f: LU.i, s: C.ink, sw: 2 }) + Ci(116, cy, 16, { f: LU.b, s: C.ink, sw: 2 });
    out += wedge(320, -30, 10, LU.i) + wedge(320, 10, 85, LU.l) + wedge(320, 85, 120, LU.i) + wedge(320, 120, 235, LU.m) + wedge(320, 235, 285, LU.h) + wedge(320, 285, 330, LU.m) + Ci(320, cy, 16, { f: LU.b, s: C.ink, sw: 2 });
    out += Ci(524, cy, r, { f: LU.m, s: C.ink, sw: 2 });
    out += R(456, 130, 44, 46, { f: LU.l, s: C.ink, sw: 2, r: 8 }) + R(548, 176, 42, 36, { f: LU.i, s: C.ink, sw: 2, r: 8 }) + R(500, 84, 56, 34, { f: LU.h, s: C.ink, sw: 2, r: 8 });
    out += Ci(514, 152, 14, { f: LU.b, s: C.ink, sw: 2 }) + Ci(580, 128, 12, { f: LU.b, s: C.ink, sw: 2 }) + Ci(508, 212, 12, { f: LU.b, s: C.ink, sw: 2 });
    [[116, 'City 1'], [320, 'City 2'], [524, 'City 3']].forEach(function (p) { out += T(p[0], 272, p[1], { s: 15, w: 800, c: C.white }); });
    [['b', 'Business', 24], ['i', 'Industry', 122], ['l', 'Low-income homes', 214], ['m', 'Middle-income homes', 366], ['h', 'High-income homes', 24]].forEach(function (k, j) { var x = k[2], y = j < 4 ? 290 : 312; out += R(x, y, 14, 14, { f: LU[k[0]], r: 3 }) + T(x + 20, y + 12, k[1], { a: 'start', s: 12 }); });
    return svg(W, H, 'City 1 has rings around one business center. City 2 has wedges that run out from one business center. City 3 has three separate business centers with other land uses in patches.', out);
  });
  reg('q-rent', 'Chart: what three land users will pay', function () {
    return lineChart({ title: 'What three kinds of land users will pay', sub: 'By distance from the center of downtown (made-up data)', xmin: 0, xmax: 8, xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8], ymax: 100, ystep: 25, ylab: 'Offer for land (index)', leg: 190,
      series: [{ name: 'User X', c: C.pink, pts: [[0, 100], [3.33, 0]] }, { name: 'User Y', c: C.yel, dash: '10 6', pts: [[0, 70], [5.83, 0]] }, { name: 'User Z', c: C.teal, dash: '2 7', pts: [[0, 40], [8, 16]] }] });
  });
  reg('q-sprawl', 'Table: Metro S in 1980 and 2020', function () {
    return table({ title: 'Metro S, then and now', sub: made, head: ['Year', 'People', 'Built-up land', 'People per\nsquare mile'], cols: [100, 160, 180, 150],
      rows: [['1980', '1,000,000', '200 sq. miles', '5,000'], ['2020', '1,500,000', '600 sq. miles', '2,500']] });
  });
  reg('q-grades', 'Chart: homeownership today by 1930s map grade', function () {
    return bars({ title: 'City H: homeownership today', sub: 'By the grade each area got on a 1930s lending map (made-up data)', max: 80, step: 20, fmt: pct, lab2: 1,
      items: [['A, “best”\n(green)', 71, C.grn], ['B\n(blue)', 60, C.blu], ['C\n(yellow)', 46, C.yel], ['D, “hazardous”\n(red)', 31, C.red]] });
  });
  reg('q-tract5', 'Chart: rent and income in one neighborhood', function () {
    return lineChart({ title: 'Old Mill neighborhood', sub: made + ' (2005 = 100)', xmin: 2005, xmax: 2025, xticks: [2005, 2010, 2015, 2020, 2025], ymax: 250, ystep: 50,
      series: [{ name: 'Typical rent', c: C.pink, dots: 1, pts: [[2005, 100], [2010, 112], [2015, 150], [2020, 198], [2025, 235]] }, { name: 'Income of longtime residents', c: C.grn, dots: 1, dash: '9 6', pts: [[2005, 100], [2010, 103], [2015, 109], [2020, 116], [2025, 122]] }] });
  });
  reg('q-heat', 'Chart: temperature across a metro area', function () {
    return lineChart({ title: 'One summer evening across Metro H', sub: made, xmin: 0, xmax: 30, xticks: [0, 5, 10, 15, 20, 25, 30], ymax: 120, ystep: 20, yfmt: function (v) { return v + '°F'; },
      bands: [[0, 6, 'Farms'], [6, 12, 'Suburbs'], [12, 18, 'Downtown'], [18, 24, 'Suburbs'], [24, 30, 'Farms']],
      series: [{ name: 'Temperature (miles across the metro area along the bottom)', c: C.org, dots: 1, vals: String, pts: [[3, 74], [9, 79], [15, 87], [21, 79], [27, 74]] }] });
  });

  /* ===================== Unit 7 ===================== */
  reg('q-mill', 'Map: four possible factory sites in 1840', function () {
    var W = 640, H = 400, out = title('Choosing a factory site in 1840'), riv = [[150, 110], [200, 170], [250, 205], [320, 250], [390, 290], [470, 300]];
    out += blob(270, 224, [200, 190, 172, 180, 205, 190, 172, 160, 176, 200, 206, 196], land(), 0.74);
    out += blob(226, 170, [66, 58, 52, 60, 68, 58, 50, 54], { f: '#04050c', s: C.org, sw: 2 }, 0.72);
    out += Pa(smooth(riv, false), { s: WATER, sw: 6 });
    [[214, 176, '1'], [132, 270, '2'], [352, 130, '3'], [250, 330, '4']].forEach(function (s) { out += Ci(s[0], s[1], 12, { f: C.yel, s: C.ink, sw: 2 }) + T(s[0], s[1] + 5, s[2], { s: 14, w: 800, c: C.ink }); });
    out += R(500, 100, 20, 14, { f: '#04050c', s: C.org, sw: 2, r: 3 }) + T(530, 112, 'Coalfield', { a: 'start', s: 12.5 }) + Ln(500, 138, 520, 138, { c: WATER, w: 5 }) + T(530, 142, 'River', { a: 'start', s: 12.5 }) + Ci(510, 168, 8, { f: C.yel }) + T(530, 172, 'Possible site', { a: 'start', s: 12.5 });
    return svg(W, H, 'Site 1 is on a coalfield next to a river. Sites 2, 3, and 4 are on farmland away from the coal and the river.', out);
  });
  reg('q-sectors', 'Chart: jobs in Country J, 1900 to 2020', function () {
    return lineChart({ title: 'Jobs in Country J', sub: 'Percent of workers (made-up data)', xmin: 1900, xmax: 2020, xticks: [1900, 1930, 1960, 1990, 2020], ymax: 100, ystep: 25, yfmt: pct, leg: 190,
      series: [{ name: 'Line 1', c: C.grn, pts: [[1900, 72], [1930, 52], [1960, 24], [1990, 8], [2020, 3]] }, { name: 'Line 2', c: C.org, dash: '10 6', pts: [[1900, 12], [1930, 26], [1960, 38], [1990, 27], [2020, 18]] }, { name: 'Line 3', c: C.blu, dash: '2 7', pts: [[1900, 16], [1930, 22], [1960, 38], [1990, 65], [2020, 79]] }] });
  });
  reg('q-weight', 'Chart: weight of materials and products', function () {
    return bars({ title: 'What two factories ship', sub: 'Tons per day (made-up data). Water is available everywhere and is not counted.', max: 12, step: 3, lab2: 1,
      items: [['Factory 1:\nraw materials in', 10, C.org], ['Factory 1:\nfinished goods out', 2, C.yel], ['Factory 2:\nraw materials in', 3, C.blu], ['Factory 2:\nfinished goods out', 9, C.teal]] });
  });
  reg('q-devt', 'Table: four countries’ development data', function () {
    return table({ title: 'Four countries', sub: made, head: ['Country', 'Income per person\n(GNI, PPP)', 'Life\nexpectancy', 'Average years\nof school', 'Jobs in\nfarming'], cols: [100, 150, 110, 130, 102],
      rows: [['A', '$52,000', '82', '13', '2%'], ['B', '$17,000', '75', '9', '18%'], ['C', '$2,300', '60', '4', '66%'], ['D', '$48,000', '74', '8', '4%']] });
  });
  reg('q-gii', 'Chart: Gender Inequality Index in four countries', function () {
    return bars({ title: 'Gender Inequality Index (GII)', sub: made, max: 0.8, step: 0.2, fmt: function (v) { return v.toFixed(1); }, vfmt: function (v) { return v.toFixed(2); },
      items: [['Country E', 0.04, C.grn], ['Country F', 0.21, C.blu], ['Country G', 0.45, C.yel], ['Country H', 0.69, C.pink]] });
  });
  reg('q-exports', 'Chart: what Country Z sells to the world', function () {
    return bars({ title: 'Country Z’s exports', sub: 'Percent of all export money (made-up data)', max: 80, step: 20, fmt: pct, lab2: 1,
      items: [['Copper ore', 68, C.org], ['Coffee and\ncotton', 19, C.grn], ['Manufactured\ngoods', 8, C.blu], ['Everything\nelse', 5, C.mut]] });
  });
  reg('q-ftrade', 'Chart: trade between two neighbors', function () {
    return lineChart({ title: 'Trade between Country S and Country T', sub: 'They signed an agreement in 1995 (made-up data)', xmin: 1985, xmax: 2015, xticks: [1985, 1995, 2005, 2015], ymax: 80, ystep: 20, yfmt: function (v) { return '$' + v; }, ylab: 'Billions of dollars a year',
      series: [{ name: 'Value of goods traded', c: C.grn, dots: 1, vals: function (v) { return '$' + v; }, pts: [[1985, 9], [1990, 11], [1995, 13], [2000, 30], [2005, 46], [2010, 58], [2015, 70]] }] });
  });
  reg('q-jobs2', 'Chart: factory jobs in two cities', function () {
    return lineChart({ title: 'Factory jobs in two cities', sub: 'Thousands of jobs (made-up data). The cities are in different countries.', xmin: 1970, xmax: 2020, xticks: [1970, 1980, 1990, 2000, 2010, 2020], ymax: 200, ystep: 50,
      series: [{ name: 'City Q', c: C.pink, dots: 1, pts: [[1970, 160], [1980, 138], [1990, 96], [2000, 58], [2010, 34], [2020, 26]] }, { name: 'City R', c: C.teal, dots: 1, dash: '9 6', pts: [[1970, 6], [1980, 14], [1990, 48], [2000, 104], [2010, 158], [2020, 180]] }] });
  });
  reg('q-reef', 'Chart: visitors and healthy coral', function () {
    return lineChart({ title: 'Blue Bay Marine Park', sub: made + ' (each line compared with its highest year)', xmin: 2000, xmax: 2020, xticks: [2000, 2005, 2010, 2015, 2020], ymax: 100, ystep: 25, yfmt: pct, ylab: 'Percent of highest level',
      series: [{ name: 'Visitors per year', c: C.org, dots: 1, pts: [[2000, 12], [2005, 25], [2010, 48], [2015, 78], [2020, 100]] }, { name: 'Healthy coral', c: C.teal, dots: 1, dash: '9 6', pts: [[2000, 100], [2005, 97], [2010, 84], [2015, 62], [2020, 41]] }] });
  });
  reg('q-power', 'Table: how Country L makes electricity', function () {
    return table({ title: 'How Country L makes its electricity', sub: made, head: ['Year', 'Coal, oil, and gas', 'Wind, solar, and water', 'Carbon pollution\n(million tons)'], cols: [90, 170, 190, 142],
      rows: [['2000', '88%', '12%', '140'], ['2010', '70%', '30%', '115'], ['2020', '45%', '55%', '78']] });
  });

  var base = HG.g;
  HG.g = function (id) { if (D.hasOwnProperty(id)) { if (!cache[id]) cache[id] = D[id](); return cache[id]; } return base(id); };
  for (var id in NM) HG.graphNames[id] = NM[id];

  /* ---------- the questions (first choice is right; the app shuffles) ---------- */
  function Q(u, t, lvl, s, g, q, c, w) { HG.U[u].q.push({ t: t, lvl: lvl, s: s, g: g || undefined, q: q, c: c, w: w }); }

  // Unit 5
  Q(5, '5.1', 1, 'q-farms3', 'intensive-extensive', 'Which term best describes Farm A?',
    ['Intensive subsistence', 'Extensive subsistence', 'Intensive commercial', 'Extensive commercial', 'Plantation agriculture'],
    ['Right. Six people work only 2 acres (a lot of labor on a little land), and the family eats the rice.', 'Extensive farming uses a lot of land with little labor; Farm A has only 2 acres.', 'Commercial farms grow food to sell; this family eats its rice.', 'Farm A is small, and its rice is not sold.', 'Plantations are large tropical farms that grow a crop for export.']);
  Q(5, '5.1', 2, 'q-farms3', 'intensive-extensive', 'Farm B and Farm C both sell what they raise. What makes Farm C intensive and Farm B extensive?',
    ['Farm C uses much more labor on each acre of land', 'Farm C has fewer workers than Farm B', 'Farm C raises food for the family to eat', 'Farm C is in a less developed country', 'Farm C uses more acres of land'],
    ['Right. Farm C has 60 workers on 40 acres. Farm B has 5 workers on 30,000 acres.', 'Farm C has more workers: 60, compared with 5.', 'The table says Farm C sells to stores.', 'The table does not say where the farms are, and intensive farming is found in all kinds of countries.', 'Farm C is far smaller: 40 acres, compared with 30,000.']);
  Q(5, '5.2', 1, 'q-parcels', 'survey-methods', 'Which survey method was used in Area 2?',
    ['Long lot', 'Township and range', 'Metes and bounds', 'Clustered settlement', 'Enclosure'],
    ['Right. Each narrow strip touches the river, so every farm gets water and a way to ship goods.', 'Township and range makes a grid of squares, like Area 1.', 'Metes and bounds uses landmarks and makes irregular lots, like Area 3.', 'Clustered describes where houses are, not how land was surveyed.', 'Enclosure joined small strips into larger private farms in Britain.']);
  Q(5, '5.2', 2, 'q-parcels', 'survey-methods', 'In the United States, where would you most likely find the pattern in Area 1?',
    ['The Midwest, in states like Iowa', 'Along the Mississippi River in Louisiana', 'The original 13 colonies, like Virginia', 'Along the St. Lawrence River', 'The oldest parts of New England'],
    ['Right. The township and range system divided the Midwest and much of the West into squares.', 'French settlers used long lots there, like Area 2.', 'Most of the original colonies used metes and bounds, like Area 3.', 'That river valley has French long lots, and most of it is in Canada.', 'New England was settled before the township and range system began in 1785.']);
  Q(5, '5.3', 1, 'q-crops', 'ag-hearths', 'Which two crops on this table were carried FROM the Americas in the Columbian Exchange?',
    ['Corn and potatoes', 'Coffee and wheat', 'Corn and wheat', 'Potatoes and coffee', 'Corn and coffee'],
    ['Right. Corn began in Mexico, and potatoes began in the Andes, so both started in the Americas.', 'Coffee began in Ethiopia, and wheat began in Southwest Asia.', 'Corn is from the Americas, but wheat began in Southwest Asia.', 'Potatoes are from the Americas, but coffee began in Ethiopia.', 'Corn is from the Americas, but coffee began in Ethiopia.']);
  Q(5, '5.3', 2, 'q-crops', 'ag-hearths', 'Which conclusion is best supported by this table?',
    ['Crops diffused, so today’s top producer may be far from the hearth', 'Crops grow well only in the region where they were first domesticated', 'Most crops were first grown in the United States', 'All four crops share one hearth', 'China was the hearth of most of the world’s crops'],
    ['Right. In all four rows, today’s top producer is in a different part of the world from where the crop was first grown.', 'The table shows the opposite: Brazil leads in coffee, which began in Ethiopia.', 'None of these four was first grown in the United States.', 'The table lists four different hearths.', 'China is a top PRODUCER of two of these crops, but not where they were first grown.']);
  Q(5, '5.5', 1, 'q-yield', 'ag-revolutions', 'Country G started using new seeds, chemical fertilizer, and irrigation in the mid-1960s. Which event does the chart show?',
    ['The Green Revolution', 'The First Agricultural Revolution', 'The Second Agricultural Revolution', 'The enclosure movement', 'The Columbian Exchange'],
    ['Right. High-yield seeds, fertilizer, and irrigation raised harvests in much of Asia and Latin America from the 1960s on.', 'The First Agricultural Revolution was the start of farming, more than 10,000 years ago.', 'The Second Agricultural Revolution came with the Industrial Revolution, mostly in the 1700s and 1800s.', 'Enclosure happened in Britain, long before the 1960s.', 'The Columbian Exchange began after 1492.']);
  Q(5, '5.5', 2, 'q-yield', 'ag-revolutions', 'A student says, “This chart proves that every farmer in Country G got richer.” What is wrong with that claim?',
    ['The chart shows harvests, not who could afford the new seeds', 'The chart shows that harvests went down after the new seeds arrived', 'The chart shows only subsistence farmers', 'Wheat was not part of the Green Revolution', 'Higher harvests always make farmers poorer'],
    ['Right. Average harvests rose, but farmers with money for seeds, fertilizer, and water often gained the most.', 'Harvests went up, from 12 to 50 bushels per acre.', 'The chart does not say what kind of farmers grew the wheat.', 'Wheat was one of the main Green Revolution crops, along with rice and corn.', 'Higher harvests can help farmers; “always” is too strong.']);
  Q(5, '5.7', 1, 'q-usfarms', 'commodity-chain', 'Which statement best describes the change from 1935 to 1974?',
    ['There were fewer farms, and the average farm was larger', 'There were more farms, and the average farm was smaller', 'There were fewer farms, and the average farm was smaller', 'There were more farms, and the average farm was larger', 'The number of farms fell, but their size stayed the same'],
    ['Right. The number fell from 6.8 million to 2.3 million, while the average size grew from 155 to 440 acres.', 'It is the reverse: fewer farms, and larger ones.', 'The number did fall, but the average size grew.', 'The average size did grow, but the number of farms fell.', 'The average size almost tripled.']);
  Q(5, '5.7', 2, 'q-usfarms', 'commodity-chain', 'Which idea best explains the change in this table?',
    ['Economies of scale: larger farms can spread the cost of machines over more acres', 'Subsistence farming: more families grew their own food', 'Shifting cultivation: farmers moved to new fields every few years', 'Land reform: the government split large farms into small ones', 'Desertification: most farmland turned to desert'],
    ['Right. Tractors and combines cost a lot, so larger farms can produce each bushel for less, and many small farms were sold.', 'Larger farms that buy machines are commercial, not subsistence.', 'Shifting cultivation is used in some tropical forests, not across the United States.', 'Splitting farms would make the average size smaller.', 'The farms were combined, not lost to desert.']);
  Q(5, '5.8', 1, 'q-rings', 'von-thunen', 'In Von Thünen’s model, what would farmers most likely raise in Ring 1?',
    ['Milk and fresh vegetables', 'Beef cattle on open range', 'Wheat and other grains', 'Trees for firewood', 'Sheep for wool'],
    ['Right. Milk and vegetables spoil quickly and are costly to move, so they are closest to the market.', 'Grazing needs a lot of cheap land, so it is in Ring 4.', 'Grain keeps well and is in Ring 3.', 'The forest is in Ring 2.', 'Grazing animals are in the outer ring, where land is cheapest.']);
  Q(5, '5.8', 2, 'q-rings', 'von-thunen', 'Suppose refrigerated trucks make it cheap and safe to move milk long distances. Based on the model, what would most likely change?',
    ['Dairy farms could move farther from the market', 'Dairy farms would have to move closer to the market', 'Ranching would move into Ring 1', 'Land next to the market would become free', 'Farmers would stop selling to the city'],
    ['Right. If milk no longer spoils on the trip, farmers can use cheaper land farther away. This is one reason the model fits less well today.', 'Cheaper, safer transportation lets them move out, not in.', 'Ranching needs a lot of land, and land near the market costs the most.', 'Land near the market would still be in demand.', 'Easier transportation helps them sell to the city.']);
  Q(5, '5.9', 2, 'q-coffee', 'commodity-chain', 'What does this chart show about the coffee commodity chain?',
    ['Most of the money goes to later steps, not to the farmer', 'The farmer gets the largest share because growing is the hardest step', 'Each step gets the same share', 'Shipping takes more than half of the price', 'The farmer and the coffee shop get about the same amount'],
    ['Right. Most coffee is grown in less developed countries, while much of the roasting and selling happens in wealthier ones.', 'The farmer gets the smallest share: $0.15.', 'The shares run from $0.15 to $3.40.', 'Exporting and shipping get $0.35 of $5.00.', 'The shop gets $3.40, and the farmer gets $0.15.']);
  Q(5, '5.9', 1, 'q-coffee', 'commodity-chain', 'Which program is designed to make the farmer’s bar taller?',
    ['Fair trade certification', 'The Green Revolution', 'Enclosure', 'A tariff on coffee', 'Vertical integration by the roasting company'],
    ['Right. Fair trade sets a minimum price and standards so that farmers earn more for their crop.', 'The Green Revolution raised harvests; it did not set prices for farmers.', 'Enclosure changed land ownership in Britain.', 'A tariff is a tax on imports and does not go to the farmer.', 'Vertical integration would give the COMPANY control of more steps.']);
  Q(5, '5.10', 2, 'q-salt', '', 'What best explains the pattern in this chart?',
    ['Irrigation water evaporated and left salt in the soil', 'Fertilizer ran off the field and caused a dead zone in a lake', 'Farmers cut down a forest to make room for cattle', 'Farmers planted on terraces', 'Wind carried away the topsoil'],
    ['Right. This is salinization: in dry regions, water evaporates, salt builds up in the soil, and the harvest falls.', 'A dead zone is in water, not in a field’s soil.', 'Clearing forest is a different problem; this field is in a dry region.', 'Terraces reduce erosion on slopes; they do not add salt.', 'Wind erosion removes soil, but it would not explain the rise in salt.']);
  Q(5, '5.11', 1, 'q-grocery', '', 'Which neighborhood is most likely in a food desert?',
    ['Dale', 'Ash', 'Birch', 'Cedar', 'None of them, because every neighborhood can buy food'],
    ['Right. Dale is more than 2 miles from a grocery store, and the food close by is fast food.', 'Ash is within 1 mile of a grocery store.', 'Birch is within 1 mile of a grocery store.', 'Cedar is within 1 mile of a grocery store.', 'A food desert is about access to fresh, affordable food, not just any food.']);
  Q(5, '5.12', 2, 'q-womenfarm', '', 'Which conclusion is best supported by this chart?',
    ['Women do most of the farm work but own little of the land', 'Women own most of the farmland they work on', 'Men do most of the farm work, and women get most of the loans', 'Women get more loans than men do', 'Women have equal access to land and loans'],
    ['Right. Women do 60% of the work but own 14% of the land and get 9% of the loans, which can keep harvests and incomes low.', 'Women own only 14% of the farmland.', 'Women do 60% of the farm work, so men do 40%.', 'Women get only 9% of farm loans.', 'Equal access would be close to 50% for land and loans.']);

  // Unit 6
  Q(6, '6.1', 1, 'q-urban', '', 'Which statement best describes Country B between 1950 and 2020?',
    ['It urbanized quickly', 'It became more rural', 'It was mostly urban the whole time', 'Its urban share stayed about the same', 'It passed Country A in percent urban'],
    ['Right. Its urban share rose from 12% to 63%, as in many countries that industrialized after 1950.', 'The urban share went up, so the rural share went down.', 'In 1950, only 12% of its people lived in cities.', 'It grew to about five times its 1950 share.', 'Country A is still higher: 83%, compared with 63%.']);
  Q(6, '6.1', 2, 'q-urban', '', 'What most likely caused the change in Country B?',
    ['People moved from rural areas to cities for work', 'People left cities to live on farms', 'Cities lost people to the suburbs of other countries', 'A law stopped people from leaving rural areas', 'The total population fell to almost zero'],
    ['Right. Rural-to-urban migration, along with births in cities, drives fast urban growth.', 'That would lower the urban share.', 'That would lower the urban share.', 'That would keep the urban share low.', 'The chart does not show the total, and a collapse would not explain steady city growth.']);
  Q(6, '6.3', 2, 'q-twocity', '', 'Which conclusion is best supported by this table?',
    ['City N is a world city, while City M is a megacity', 'City M is a world city because it has more people than City N', 'Both are world cities to the same degree', 'City N is a megacity because it has a stock exchange', 'City M controls more of the global economy than City N'],
    ['Right. World cities are ranked by influence, such as headquarters, finance, and flights. Megacities are ranked by population (10 million or more).', 'Population makes a megacity, not a world city.', 'City N has many more headquarters and flights.', 'A megacity needs 10 million people; City N has 9 million.', 'City M has only 3 headquarters and no major stock exchange.']);
  Q(6, '6.4', 1, 'q-primate', 'rank-size', 'Which term describes the largest city in Country P?',
    ['Primate city', 'Edge city', 'Boomburb', 'Central place of the lowest order', 'Exurb'],
    ['Right. A primate city is more than twice the size of the second-largest city, and it dominates the country.', 'An edge city is a business center in the suburbs.', 'A boomburb is a large, fast-growing suburb.', 'The largest city offers the HIGHEST-order services.', 'An exurb is a low-density area beyond the suburbs.']);
  Q(6, '6.4', 2, 'q-primate', 'rank-size', 'What problem is most likely in a country with this pattern of cities?',
    ['Jobs and services are concentrated in one city', 'Services are spread evenly among all of the cities', 'The largest city has no migrants', 'No city is large enough to have a hospital', 'Every city competes equally for new companies'],
    ['Right. Money, jobs, and migrants pour into the primate city, so regional inequality grows.', 'Even spread fits the rank-size rule better.', 'A primate city usually attracts the most migrants.', 'Even the smallest city here has 600,000 people.', 'One city dominates, so the others are at a disadvantage.']);
  Q(6, '6.4', 2, 'q-ranksz', 'rank-size', 'If Country K keeps following the same pattern, about how many people would live in its 6th-largest city?',
    ['1 million', '600,000', '3 million', '6 million', '100,000'],
    ['Right. By the rank-size rule, the 6th city is 1/6 the size of the largest: 6 million ÷ 6 = 1 million.', 'That would be 1/10 of the largest city, so it would rank 10th.', 'That is the 2nd-largest city (6 million ÷ 2).', 'That is the largest city itself.', 'That would be 1/60 of the largest city.']);
  Q(6, '6.4', 1, 'q-thresh', 'central-place', 'In central place theory, what is the name for the numbers in the “People needed nearby” column?',
    ['Threshold', 'Range', 'Hinterland', 'Density', 'Site'],
    ['Right. The threshold is the smallest number of people needed to keep a business open.', 'The range is how far people will travel, which is the last column.', 'The hinterland is the area a central place serves.', 'Density is people per unit of land.', 'Site is the physical character of a place.']);
  Q(6, '6.4', 2, 'q-thresh', 'central-place', 'A town has 3,000 people and no other towns nearby. Which businesses could it support?',
    ['A gas station and a dentist', 'Only a gas station', 'A gas station, a dentist, and a furniture store', 'A furniture store and a pro sports team', 'None of them'],
    ['Right. 3,000 is more than 800 and more than 2,000, but less than 15,000.', 'A dentist needs only 2,000 people, so the town can support one, too.', 'A furniture store needs 15,000 people.', 'Both need far more than 3,000 people.', 'The town has enough people for two of them.']);
  Q(6, '6.4', 2, 'q-pairs', 'gravity-model', 'Based on the gravity model, which pair of cities would interact the MOST?',
    ['Pair 2', 'Pair 1', 'Pair 3', 'Pair 4', 'All four pairs would interact equally'],
    ['Right. Pair 2 combines large cities with a short distance. (4 × 2) ÷ 100² is the largest result.', 'Pair 1 has the same populations as Pair 2 but is twice as far apart.', 'Pair 3 is just as close as Pair 2, but its cities are smaller.', 'Pair 4 has the largest city, but the long distance cuts interaction the most.', 'Their sizes and distances differ, so their interaction does, too.']);
  Q(6, '6.5', 1, 'q-3cities', 'hoyt', 'Which model does City 2 match?',
    ['Hoyt sector model', 'Burgess concentric zone model', 'Harris and Ullman multiple nuclei model', 'Galactic city model', 'Christaller’s central place model'],
    ['Right. Land uses run out from the center in wedges, often along railroads and main roads.', 'The Burgess model has rings, like City 1.', 'The multiple nuclei model has several centers, like City 3.', 'A galactic city has edge cities linked by a beltway.', 'Central place theory is about market areas for many towns, not land use inside one city.']);
  Q(6, '6.5', 2, 'q-3cities', 'multiple-nuclei', 'Which change would best explain how a city came to look like City 3?',
    ['Car use let new business centers grow away from downtown', 'Everyone needed to walk to jobs in one downtown', 'Factories spread out along one railroad line', 'The city stopped growing', 'A government banned all business outside downtown'],
    ['Right. With cars and highways, shops and offices could cluster in several places, such as near an airport or a university.', 'That would keep one strong center, like City 1.', 'Growth along a rail line makes wedges, like City 2.', 'New centers are a sign of growth.', 'City 3 has business centers outside downtown.']);
  Q(6, '6.6', 2, 'q-rent', 'bid-rent', 'Which land user most likely runs stores and offices?',
    ['User X, because its offer is highest at the center and drops fastest', 'User Y, because its offer is in the middle', 'User Z, because its line is the flattest', 'User Z, because it will pay the most at 8 miles', 'User Y, because it outbids the others at the center'],
    ['Right. Stores and offices need the customers and access downtown, so they pay the most there and little farther out.', 'The middle pattern fits apartments and other housing better.', 'A flat line means the user cares less about being close, such as someone buying a large lot.', 'Paying the most at the edge fits low-density housing.', 'At the center, User X offers 100 and User Y offers 70.']);
  Q(6, '6.6', 2, 'q-rent', 'bid-rent', 'Which user would most likely get the land 5 miles from downtown?',
    ['User Z', 'User X', 'User Y', 'Users X and Y would share it', 'No one would want it'],
    ['Right. At 5 miles, User Z’s line is the highest, so it outbids the others.', 'User X’s offer reaches zero before 4 miles.', 'User Y’s offer is down to about 10 there, below User Z’s.', 'Both offer less than User Z at 5 miles.', 'User Z still offers about 25 there.']);
  Q(6, '6.8', 2, 'q-sprawl', '', 'What does this table show about Metro S?',
    ['Urban sprawl: its land area grew much faster than its population', 'Infilling: more people moved onto land that was already built up', 'Its population fell while its land area grew', 'It became more dense', 'Its land area and population grew at the same rate'],
    ['Right. Population grew by half, but built-up land tripled, so density fell from 5,000 to 2,500 people per square mile.', 'Infilling would raise the density.', 'The population grew by 500,000.', 'Density was cut in half.', 'Population grew 50%, while land grew 200%.']);
  Q(6, '6.8', 1, 'q-sprawl', '', 'Which policy would most directly slow the change shown here?',
    ['An urban growth boundary', 'A new highway to farmland', 'Zoning that allows only large house lots', 'Lower gasoline taxes', 'Building water lines far past the edge of the city'],
    ['Right. A growth boundary limits building past a line, which pushes new homes into areas already built up.', 'A highway makes it easier to build farther out.', 'Large lots spread people out even more.', 'Cheaper driving makes long commutes easier.', 'New lines invite building farther out.']);
  Q(6, '6.10', 2, 'q-grades', '', 'Which practice from the 1930s does this chart connect to homeownership today?',
    ['Redlining: banks avoided lending in areas graded “hazardous”', 'Blockbusting: agents scared owners into selling', 'Filtering: older homes passed to lower-income families', 'Gentrification: wealthier people moved into the area', 'Urban renewal: cities tore down whole neighborhoods'],
    ['Right. Families in red areas, many of them Black or immigrant families, were often refused home loans, and the effects can last for generations.', 'Blockbusting is a real estate sales tactic; the chart is about lending grades.', 'Filtering describes homes passing down as they age.', 'Gentrification raises incomes and prices in an area; the chart is about old map grades.', 'Urban renewal was mostly in the 1950s and 1960s.']);
  Q(6, '6.10', 2, 'q-tract5', '', 'Which problem are longtime residents of Old Mill most likely to face?',
    ['Displacement, because rent is rising faster than income', 'Blockbusting, because home prices are falling quickly', 'A falling cost of living, because incomes are rising', 'Redlining, because no one wants to live there', 'Too many empty homes'],
    ['Right. This pattern fits gentrification: rent more than doubled, while longtime residents’ income rose only 22%.', 'Rent is rising, which is a sign that demand is high.', 'Housing costs are going up.', 'Rising rent shows that many people want to live there.', 'Empty homes usually push rent down.']);
  Q(6, '6.11', 1, 'q-heat', '', 'What does this chart show?',
    ['An urban heat island', 'Urban sprawl', 'A disamenity zone', 'A greenbelt', 'A brownfield'],
    ['Right. Pavement and buildings absorb heat, so downtown is 13 degrees warmer than the farms.', 'Sprawl is cities spreading out over more land.', 'A disamenity zone is a high-poverty area without basic services.', 'A greenbelt is protected open land around a city.', 'A brownfield is an abandoned industrial site that may be polluted.']);
  Q(6, '6.11', 2, 'q-heat', '', 'Which action would best lower the highest temperature on this chart?',
    ['Planting trees and adding green roofs downtown', 'Paving more parking lots downtown', 'Replacing a downtown park with offices', 'Building more homes on the farmland', 'Painting downtown roofs black'],
    ['Right. Plants give shade and cool the air, so they reduce the heat island.', 'Dark pavement absorbs heat.', 'Losing a park removes shade and cooling.', 'That would spread the heat, not cool downtown.', 'Dark roofs absorb more heat; light-colored roofs reflect it.']);

  // Unit 7
  Q(7, '7.1', 1, 'q-mill', '', 'A factory owner in 1840 needs coal for steam power and a cheap way to ship goods. Which site is best?',
    ['Site 1', 'Site 2', 'Site 3', 'Site 4', 'Any site, because location did not matter'],
    ['Right. Site 1 is on the coalfield and next to the river, so fuel is close and boats can carry goods.', 'Site 2 has no coal and is not on the river.', 'Site 3 has no coal and is not on the river.', 'Site 4 has no coal and is not on the river.', 'Coal was heavy and costly to move, so early factories clustered near coalfields.']);
  Q(7, '7.2', 1, 'q-sectors', 'sectors', 'What do Lines 1, 2, and 3 most likely stand for?',
    ['1: primary, 2: secondary, 3: tertiary', '1: tertiary, 2: secondary, 3: primary', '1: secondary, 2: primary, 3: tertiary', '1: primary, 2: tertiary, 3: secondary', '1: quaternary, 2: tertiary, 3: primary'],
    ['Right. As a country develops, farming jobs fall, factory jobs rise and then fall, and service jobs grow.', 'Farming jobs shrink with development, so Line 3 can’t be primary.', 'Factory jobs rise and then fall, which is Line 2.', 'Service jobs keep growing, which is Line 3.', 'Research jobs were never 72% of workers, and farming jobs shrink.']);
  Q(7, '7.2', 2, 'q-sectors', 'sectors', 'What name is given to the change in Line 2 after 1960?',
    ['Deindustrialization', 'Industrialization', 'The Green Revolution', 'Urbanization', 'Colonialism'],
    ['Right. The share of factory jobs fell as machines did more of the work and factories moved to places with lower costs.', 'Industrialization is the rise BEFORE 1960.', 'The Green Revolution changed farming.', 'Urbanization is growth in the share of people in cities.', 'Colonialism is one country controlling another for power and resources.']);
  Q(7, '7.2', 2, 'q-weight', 'weber', 'According to Weber’s least-cost theory, where should Factory 1 be built?',
    ['Near its raw materials, because the product loses weight', 'Near its market, because the product gains weight', 'Near its market, because the product loses weight', 'Halfway between, because the weights are equal', 'In the country with the fewest workers'],
    ['Right. Factory 1 is bulk-reducing: 10 tons come in and only 2 go out, so it is cheaper to ship the finished goods.', 'Factory 1’s product weighs LESS than its materials.', 'The product does lose weight, but that pulls the factory toward the raw materials.', 'The weights are 10 tons and 2 tons.', 'Weber looks for low labor costs, not a lack of workers.']);
  Q(7, '7.2', 2, 'q-weight', 'weber', 'Which product would most likely come from Factory 2?',
    ['Bottled soft drinks', 'Copper from ore', 'Lumber from logs', 'Steel from iron ore and coal', 'Paper from trees'],
    ['Right. Syrup and bottles are light until water is added, so the product is heavier (bulk-gaining), and the plant belongs near the market.', 'Smelting removes waste rock, so it is bulk-reducing, like Factory 1.', 'Sawmills remove bark and scraps, so the product is lighter.', 'Steel weighs much less than the ore and coal used to make it.', 'Paper weighs less than the trees used to make it.']);
  Q(7, '7.3', 1, 'q-devt', 'dev-measures', 'Which country would most likely have the highest Human Development Index (HDI)?',
    ['Country A', 'Country B', 'Country C', 'Country D', 'It can’t be estimated without the number of jobs in services'],
    ['Right. HDI combines income, life expectancy, and education, and Country A is highest in all three.', 'Country B is lower than Country A in all three parts.', 'Country C is lowest in all three parts.', 'Country D is close in income, but its life expectancy and schooling are much lower.', 'HDI does not use jobs by sector.']);
  Q(7, '7.3', 2, 'q-devt', 'dev-measures', 'What does comparing Country A with Country D show?',
    ['Similar incomes can hide big gaps in health and education', 'Higher income always means a longer life and more schooling', 'Country D is in the periphery because of its income', 'Income per person tells you everything about development', 'Country D has more farmers because it is poor'],
    ['Right. Their incomes are close, but people in Country A live 8 years longer and have 5 more years of school.', 'Country D has a much higher income than Country B but a slightly shorter life expectancy.', 'Country D’s income is high, so income would not place it there.', 'This pair shows what income alone misses.', 'Only 4% of Country D’s jobs are in farming, and its income is high.']);
  Q(7, '7.5', 2, 'q-devt', 'rostow', 'Which of Rostow’s stages best fits Country C?',
    ['Traditional society', 'Take-off', 'Drive to maturity', 'High mass consumption', 'Deindustrialization'],
    ['Right. Most workers farm, and income is low, so it fits the earliest stage best.', 'In take-off, a few industries grow quickly; nothing here shows that.', 'In the drive to maturity, industry and technology spread across the economy.', 'That stage has high incomes and many service jobs, like Country A.', 'Deindustrialization is not one of Rostow’s five stages.']);
  Q(7, '7.4', 1, 'q-gii', 'gii-hdi', 'In which country is inequality between women and men the greatest?',
    ['Country H', 'Country E', 'Country F', 'Country G', 'The index does not compare women and men'],
    ['Right. The GII runs from 0 (equal) to 1 (most unequal), so 0.69 is the most unequal.', 'Country E’s 0.04 is close to equal.', 'Country F’s 0.21 is fairly low.', 'Country G’s 0.45 is lower than Country H’s 0.69.', 'Comparing women and men is the whole purpose of the index.']);
  Q(7, '7.4', 2, 'q-gii', 'gii-hdi', 'Which change would most likely LOWER Country H’s score?',
    ['More girls finishing high school', 'Fewer women in the legislature', 'More births to teenage mothers', 'Fewer women in paid jobs', 'A rise in deaths during childbirth'],
    ['Right. The GII measures reproductive health, empowerment (education and seats in the legislature), and work, so gains in these areas lower it.', 'Less political power for women raises the score.', 'More teenage births raise the score.', 'Fewer women in the labor force raises the score.', 'More maternal deaths raise the score.']);
  Q(7, '7.5', 2, 'q-exports', 'world-systems', 'What is the biggest economic risk for Country Z?',
    ['A drop in the price of copper would cut much of its income', 'It sells too many different products to focus on one', 'It depends too much on selling manufactured goods', 'It has no raw materials to sell', 'It does not trade with other countries'],
    ['Right. This is commodity dependence: one raw material brings in 68% of export money.', 'One product makes up most of its exports, so it has too FEW.', 'Manufactured goods are only 8% of its exports.', 'Copper ore, coffee, and cotton are all raw materials.', 'The chart shows its exports to other countries.']);
  Q(7, '7.5', 1, 'q-exports', 'world-systems', 'In Wallerstein’s world-systems theory, where does Country Z’s pattern of exports fit best?',
    ['The periphery', 'The core', 'The semiperiphery', 'Drive to maturity', 'A growth pole'],
    ['Right. Periphery countries mostly export raw materials and farm products and buy finished goods from the core.', 'Core countries sell advanced goods and services.', 'Semiperiphery countries have a mix, with much more manufacturing.', 'That is one of Rostow’s stages, not part of world-systems theory.', 'A growth pole is a place where leading industries cluster.']);
  Q(7, '7.6', 1, 'q-ftrade', '', 'What kind of agreement did the two countries most likely sign in 1995?',
    ['A free trade agreement that lowered tariffs', 'A treaty that raised tariffs', 'An embargo that banned trade', 'A military alliance with no rules on trade', 'An agreement to use only their own goods'],
    ['Right. Trade grew slowly before 1995 and then rose from $13 billion to $70 billion, which fits lower trade barriers.', 'Higher tariffs usually slow trade.', 'An embargo would cut trade to almost nothing.', 'An alliance alone would not explain such a sharp rise in trade.', 'That would reduce trade between them.']);
  Q(7, '7.7', 2, 'q-jobs2', '', 'Which process best explains both lines together?',
    ['Factory work moved to places with lower labor costs', 'Both cities gained factory jobs as world trade grew', 'Both cities lost factory jobs to farming', 'City R became a center of subsistence farming', 'City Q opened an export processing zone'],
    ['Right. This is the new international division of labor: City Q lost factory jobs while City R gained them.', 'City Q lost most of its factory jobs.', 'City R gained factory jobs.', 'Its factory jobs rose to 180,000.', 'An export processing zone would usually ADD factory jobs, so it fits City R better.']);
  Q(7, '7.7', 2, 'q-jobs2', '', 'In City Q, restaurants and shops near the old factories also closed. What is this called?',
    ['The multiplier effect, working in reverse', 'Comparative advantage between two cities', 'Economies of scale', 'Complementarity', 'Just-in-time delivery'],
    ['Right. Each factory job supports other local jobs, so losing factories takes other businesses down, too.', 'Comparative advantage is about what a place makes at the lowest opportunity cost.', 'Economies of scale lower the cost of each item as a company makes more.', 'Complementarity is when one place has what another place needs.', 'Just-in-time delivery brings parts only when they are needed.']);
  Q(7, '7.8', 2, 'q-reef', '', 'What does this chart show about tourism at Blue Bay?',
    ['Too many visitors may be harming the reef', 'More visitors made the coral healthier', 'Coral and visitors both increased', 'Visitors stopped coming when the coral declined', 'Tourism has no link to the environment anywhere'],
    ['Right. Coral fell as visits rose. The chart can’t prove the cause (warmer water could matter, too), but it is a warning that tourism may not be sustainable.', 'Healthy coral fell to 41% of its highest level.', 'Visitors increased, but coral decreased.', 'Visits kept rising through 2020.', 'Tourism often affects the environment, and one chart could not prove otherwise.']);
  Q(7, '7.8', 1, 'q-power', '', 'Which statement best describes Country L’s change from 2000 to 2020?',
    ['It moved toward sustainable development by using more renewable energy', 'It used more coal, oil, and gas each year', 'It stopped making electricity', 'Its carbon pollution rose as it used more wind and solar', 'It used no renewable energy in 2000'],
    ['Right. Wind, solar, and water power grew from 12% to 55%, and carbon pollution fell.', 'The share from coal, oil, and gas fell from 88% to 45%.', 'The table shows how it makes its electricity in every year.', 'Carbon pollution fell from 140 to 78 million tons.', 'It got 12% from wind, solar, and water in 2000.']);
})();
