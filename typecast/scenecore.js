// Typecast, Tonight on 45th Street (2026-12-05, Colleen's finalized preferences): the scene rules, shared by the page, her scene
// manager (_colleen/typecast-scenes.html) and the builder (theater-connections/gen/build-scenes.js). No production data here.
// Her matching order: 1 exact overlap, 2 same calendar year, 3 within a year, 4 within about three years, 5 beyond: needs her approval.
(function (root) {
  var DARK = ['2020-03-12', '2021-09-01'];      // Broadway was closed for Covid: never counts as playing at the same time
  var DAY = 864e5;
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  function run(p, today) { return [p.here_from, p.here_to || today || iso(Date.now())]; }
  // the longest stretch inside [a, b] outside the dark months, or null
  function lit(a, b) {
    if (a > b) return null;
    if (b < DARK[0] || a > DARK[1]) return [a, b];
    var left = a < DARK[0] ? [a, iso(Date.parse(DARK[0]) - DAY)] : null, right = b > DARK[1] ? [iso(Date.parse(DARK[1]) + DAY), b] : null;
    if (!left) return right; if (!right) return left;
    return Date.parse(left[1]) - Date.parse(left[0]) >= Date.parse(right[1]) - Date.parse(right[0]) ? left : right;
  }
  // runs: [[from, to], ...] -> { tier, from, to (only when exact), gap (days apart, 0 when they touch) }
  function match(runs) {
    var a = runs.reduce(function (m, r) { return r[0] > m ? r[0] : m; }, ''), b = runs.reduce(function (m, r) { return r[1] < m ? r[1] : m; }, '9999');
    var w = lit(a, b);
    if (w) return { tier: 1, from: w[0], to: w[1], gap: 0 };
    var y0 = Math.max.apply(null, runs.map(function (r) { return +r[0].slice(0, 4); })), y1 = Math.min.apply(null, runs.map(function (r) { return +r[1].slice(0, 4); }));
    var gap = a > b ? Math.round((Date.parse(a) - Date.parse(b)) / DAY) : 0;
    if (y0 <= y1) return { tier: 2, gap: gap, year: y0 };
    return { tier: gap <= 366 ? 3 : gap <= 1126 ? 4 : 5, gap: gap };
  }
  var NAMES = { 1: 'Exact overlap', 2: 'Same year', 3: 'Within a year', 4: 'Within about three years', 5: 'Needs your approval' };
  function id(i, s, j) { return i + '|' + s + '|' + j; }
  // a scene is shown to players when she turned it on, or when it is tier 1-4 and she has not turned it off
  function enabled(sc, status) { var st = status && status[sc.id]; return st === 'on' || (st !== 'off' && sc.tier <= 4); }
  // her rotation (balanced so long runs don't dominate): every inside show equally often; then one of its scenes, exact overlaps
  // first (TW), and shows across the street that pair with many inside shows count for less (each about equally often).
  // Never the scene shown last time when there is another.
  var TW = { 1: 8, 2: 4, 3: 2, 4: 1, 5: 1 };
  function pick(scenes, last, rnd) {
    rnd = rnd || Math.random;
    var list = scenes.length > 1 ? scenes.filter(function (s) { return s.id !== last; }) : scenes;
    if (!list.length) return null;
    var deg = {}, by = {};
    scenes.forEach(function (s) { deg[s.s] = (deg[s.s] || 0) + 1; deg[s.j] = (deg[s.j] || 0) + 1; });
    list.forEach(function (s) { (by[s.i] = by[s.i] || []).push(s); });
    var ins = Object.keys(by), mine = by[ins[Math.floor(rnd() * ins.length)]];
    var w = mine.map(function (s) { return (TW[s.tier] || 1) / Math.sqrt(deg[s.s] * deg[s.j]); });
    var tot = w.reduce(function (n, x) { return n + x; }, 0), r = rnd() * tot;
    for (var k = 0; k < mine.length; k++) { r -= w[k]; if (r < 0) return mine[k]; }
    return mine[mine.length - 1];
  }
  var api = { DARK: DARK, run: run, match: match, NAMES: NAMES, id: id, enabled: enabled, pick: pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TC_SCENE = api;
})(this);
