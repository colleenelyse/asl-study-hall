/* asl.cool/chem: Semester 1 Final Review with a progress map (2026-12-09, for finals starting 12/11).
   Every skill is one mode of one activity. Each try's stars are kept in this browser only (localStorage aslcool-chem-fr1:
   the last 3 star counts per skill). Map colors: gray = not tried, red = needs practice, yellow = getting there, green = got it.
   Mixed review leans toward new and weak skills; "Practice the ones I missed" only picks red and yellow ones;
   after a problem with a mistake, the next one is the same skill ("Try another like it"), up to 2 in a row. */
(function () {
  'use strict';
  var C = window.Chem;
  var SK = [
    [1, 'g-kmt', 'Gas particles (KMT)', 'GASES', 'kmt'], [1, 'g-rel', 'What happens to P, V and T?', 'GASES', 'rel'], [1, 'g-graph', 'Gas law graphs', 'GASES', 'graph'],
    [1, 'g-data', 'Gas law data tables', 'GASES', 'data'], [1, 'g-calc', 'Gas law calculations', 'GASES', 'calc'],
    [1, 'd-lab', 'Water displacement', 'DENSITY', 'lab'], [1, 'd-block', 'Measure a block', 'DENSITY', 'block'], [1, 'd-graph', 'Density graphs', 'DENSITY', 'graph'], [1, 'd-word', 'D = m ÷ V problems', 'DENSITY', 'word'],
    [2, 's-state', 'Solid, liquid or gas?', 'STATES', 'state'], [2, 's-energy', 'Kinetic & potential energy', 'STATES', 'energy'], [2, 's-evap', 'Evaporation vs. boiling', 'STATES', 'evap'],
    [2, 'h-flow', 'Which way heat flows', 'HEAT', 'flow'], [2, 'h-diag', 'Energy diagrams', 'HEAT', 'diag'], [2, 'h-curve', 'Reading the heating curve', 'HEAT', 'curve'], [2, 'h-q', 'q = m·c·ΔT', 'HEAT', 'q'],
    [2, 'hc-one', 'Heating curve math: one step', 'HCURVE', 'one'], [2, 'hc-multi', 'Heating curve math: multi-step', 'HCURVE', 'multi'],
    [2, 'c-idea', 'Calorimetry big ideas', 'CALOR', 'idea'], [2, 'c-metal', 'Calorimetry: mystery metal', 'CALOR', 'metal'], [2, 'c-food', 'Calorimetry: burning food', 'CALOR', 'food'],
    [3, 'i-atom', 'Protons, neutrons & electrons', 'ISOTOPE', ''], [3, 'n-band', 'Band of stability', 'NUCLEAR', 'band'], [3, 'n-decay', 'Alpha, beta & gamma decay', 'NUCLEAR', 'decay'],
    [3, 'n-ff', 'Fission & fusion', 'NUCLEAR', 'ff'], [3, 'n-half', 'Half-life', 'NUCLEAR', 'half'],
    [4, 'cl-loc', 'Metals, nonmetals & metalloids', 'CLASSIFY', 'loc'], [4, 'cl-prop', 'Classify from properties', 'CLASSIFY', 'prop'], [4, 'ion', 'Atoms to ions', 'IONMAKER', ''],
    [4, 't-rad', 'Atomic radius', 'TRENDS', 'rad'], [4, 't-en', 'Electronegativity', 'TRENDS', 'en'], [4, 't-ie', 'Ionization energy', 'TRENDS', 'ie'], [4, 't-react', 'Reactivity', 'TRENDS', 'react']];
  var UN = { 1: 'Gases', 2: 'Heat & States of Matter', 3: 'Atom & Nuclear', 4: 'Periodic Table & Ions' };
  var BY = {}; SK.forEach(function (s) { BY[s[1]] = s; });
  var KEY = 'aslcool-chem-fr1', st = {};
  function load() { try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  load();
  function level(id) {
    var a = st[id]; if (!a || !a.length) return 'new';
    var last = a[a.length - 1], avg = a.reduce(function (x, y) { return x + y; }, 0) / a.length;
    if (last <= 1 || avg < 1.7) return 'red';
    return avg >= 2.5 && last === 3 ? 'green' : 'yellow';
  }
  var COL = { new: ['#3a4170', '#a4aaca', 'Not tried yet'], red: ['#7f1d1d', '#fca5a5', 'Needs practice'], yellow: ['#713f12', '#fde68a', 'Getting there'], green: ['#14532d', '#86efac', 'Got it'] };
  var DOT = { new: '⚪', red: '🔴', yellow: '🟡', green: '🟢' };
  function act(s) { return C['ACT_' + s[3]]; }
  function gen(s) { var a = act(s); return s[4] && a.makeMode ? a.makeMode(s[4]) : a.make(); }
  function weak() { return SK.filter(function (s) { var l = level(s[1]); return l === 'red' || l === 'yellow'; }); }
  function wpick(list, w) { var tot = 0, i; for (i = 0; i < list.length; i++) tot += w(list[i]); var r = Math.random() * tot; for (i = 0; i < list.length; i++) { r -= w(list[i]); if (r <= 0) return list[i]; } return list[list.length - 1]; }
  var WT = { new: 3, red: 4, yellow: 2, green: 1 };

  function chip(s) {
    var l = level(s[1]), c = COL[l];
    return '<a class="frchip" href="#/review/skill/' + s[1] + '" style="background:' + c[0] + ';color:' + c[1] + ';border-color:' + c[1] + '55" title="' + c[2] + '"><span aria-hidden="true">' + DOT[l] + '</span> ' + s[2] + '<span class="sr"> (' + c[2] + ')</span></a>';
  }
  var CSS = '<style>.frmap{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:12px}.frunit{background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:10px 12px}.frunit h3{margin:0 0 8px;font-size:16px}.frunit .frbar{height:8px;border-radius:99px;background:#262c55;overflow:hidden;display:flex;margin:-2px 0 10px}.frunit .frbar i{display:block;height:100%}' +
    '.frchips{display:flex;flex-wrap:wrap;gap:6px}.frchip{display:inline-flex;gap:5px;align-items:center;border:1px solid;border-radius:999px;padding:5px 10px;font-size:13.5px;text-decoration:none;font-weight:600}.frchip:hover{filter:brightness(1.2)}.sr{position:absolute;left:-9999px}' +
    '.frbtns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.frbtns .btn{font-size:16px;padding:12px 16px;text-decoration:none;display:inline-flex;gap:8px;align-items:center}.frleg{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--muted,#a4aaca);margin-top:10px}.skilltag{display:inline-block;font-size:12.5px;font-weight:800;letter-spacing:.02em;color:#c4b5fd;background:#2a2457;border-radius:999px;padding:3px 10px;margin-bottom:6px}</style>';

  function mapPage(stage) {
    load();
    var cnt = { new: 0, red: 0, yellow: 0, green: 0 }; SK.forEach(function (s) { cnt[level(s[1])]++; });
    var nw = weak().length;
    var h = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/">← All units</a><h2>🎯 Semester 1 Final Review</h2><span class="blurb">' + SK.length + ' skills from Units 1–4. Every problem you finish colors in your map, so you can see what to study next.</span></div>' +
      '<div class="frbtns"><a class="btn primary" href="#/review/go/mix">🎯 Mixed review</a>' +
      (nw ? '<a class="btn good" href="#/review/go/missed">🔁 Practice the ones I missed (' + nw + ')</a>' : '<span class="btn" style="opacity:.55;cursor:default" title="Nothing missed yet">🔁 Practice the ones I missed (0)</span>') + '</div>' +
      '<div class="frleg">' + ['green', 'yellow', 'red', 'new'].map(function (l) { return '<span>' + DOT[l] + ' ' + COL[l][2] + ': <b>' + cnt[l] + '</b></span>'; }).join('') + '</div><div class="frmap">';
    [1, 2, 3, 4].forEach(function (u) {
      var list = SK.filter(function (s) { return s[0] === u; }), c = { green: 0, yellow: 0, red: 0, new: 0 };
      list.forEach(function (s) { c[level(s[1])]++; });
      h += '<div class="frunit"><h3>Unit ' + u + ': ' + UN[u] + '</h3><div class="frbar" aria-hidden="true">' + ['green', 'yellow', 'red'].map(function (l) { return c[l] ? '<i style="width:' + (c[l] / list.length * 100) + '%;background:' + COL[l][1] + '"></i>' : ''; }).join('') + '</div><div class="frchips">' + list.map(chip).join('') + '</div></div>';
    });
    h += '</div><p class="labnote" style="margin-top:12px">Tap any skill to practice just that one. Your map is saved in this browser only.</p>' +
      '<div class="actions left"><button class="btn small" data-reset>Start my map over</button></div></div>';
    stage.innerHTML = h;
    stage.querySelector('[data-reset]').onclick = function () { if (confirm('Clear your progress map in this browser? Your colors go back to gray.')) { st = {}; save(); mapPage(stage); } };
  }

  function practice(stage, how, sid) {
    load();
    var cur = null, retry = 0, lastStars = 3;
    function choose() {
      if (sid && BY[sid]) return BY[sid];
      if (cur && lastStars < 3 && retry < 2) { retry++; return cur; }
      retry = 0;
      var pool = how === 'missed' ? weak() : SK;
      if (!pool.length) pool = SK;
      var pk = wpick(pool, function (s) { return (s === cur ? 0.2 : 1) * WT[level(s[1])]; });
      return pk;
    }
    function wrap(s, p) { p.intro = '<div class="skilltag">Unit ' + s[0] + ' · ' + s[2] + '</div>' + (p.intro || ''); return p; }
    var one = sid && BY[sid];
    var a = {
      id: 'review', icon: '🎯', title: one ? one[2] : how === 'missed' ? 'Practice the ones I missed' : 'Semester 1 Mixed Review',
      blurb: one ? 'Unit ' + one[0] + ' · ' + UN[one[0]] + '. Keep going until it turns green on your map.' : how === 'missed' ? 'Only the skills on your map that are red or yellow.' : 'Units 1–4, leaning toward skills you have not tried or still need to practice.',
      top: CSS,
      example: function () { var s = one || C.pick(SK); return wrap(s, gen(s)); },
      make: function () { cur = choose(); return wrap(cur, gen(cur)); },
      nextLabel: function (stars) { return !one && stars < 3 && retry < 2 ? 'Try another like it →' : null; },
      onStars: function (s) {
        lastStars = s; if (!cur && one) cur = one;
        var id = (cur || one)[1], before = level(id);
        load(); var arr = (st[id] || []).concat([s]).slice(-3); st[id] = arr; save();
        var after = level(id);
        if (after !== before) C.toast(DOT[after] + ' <b>' + (cur || one)[2] + '</b>: ' + COL[after][2] + (after === 'green' ? '!' : ''));
      }
    };
    C.activity(stage, a, 'go');
    var b = stage.querySelector('.back'); if (b) { b.href = '#/review'; b.textContent = '← My progress map'; }
  }
  C.pageReview = function (stage, parts) {
    if (parts[1] === 'go') return practice(stage, parts[2] === 'missed' ? 'missed' : 'mix');
    if (parts[1] === 'skill' && BY[parts[2]]) return practice(stage, 'one', parts[2]);
    mapPage(stage);
  };
  C._fr = { SK: SK, level: level, gen: gen };
})();
