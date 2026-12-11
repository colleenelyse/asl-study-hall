/* asl.cool/chem: mastery maps (Semester 1 Final Review 2026-12-09; Semester 2 and unit maps 2026-12-10).
   Every skill is one mode of one activity (Semester 1) or one activity (Semester 2), plus a ⚡ skill for each Accel part.
   Each try's stars are kept in this browser only (localStorage aslcool-chem-fr1 / aslcool-chem-fr2: the last 3 star
   counts per skill). Practice ANYWHERE on the site colors the map (core.js calls C.masteryRecord), not only here.
   Map colors: gray = not tried, red = needs practice, yellow = getting there, green = got it.
   Mixed review leans toward new and weak skills; "Practice the ones I missed" only picks red and yellow ones;
   after a problem with a mistake, the next one is the same skill ("Try another like it"), up to 2 in a row.
   Chem Prep (C.track() === 'prep') hides the ⚡ skills. A unit filter (#/review/go/mix/3) keeps practice inside one unit. */
(function () {
  'use strict';
  var C = window.Chem;
  /* [unit, id, name, ACT key, mode, accel?] mode '' = make(); '@a' = accelMake() */
  var SK1 = [
    [1, 'g-kmt', 'Gas particles (KMT)', 'GASES', 'kmt'], [1, 'g-rel', 'What happens to P, V and T?', 'GASES', 'rel'], [1, 'g-graph', 'Gas law graphs', 'GASES', 'graph'],
    [1, 'g-data', 'Gas law data tables', 'GASES', 'data'], [1, 'g-calc', 'Gas law calculations', 'GASES', 'calc'], [1, 'g-acc', 'PV = nRT, STP & partial pressures', 'GASES', '@a', 1],
    [1, 'd-lab', 'Water displacement', 'DENSITY', 'lab'], [1, 'd-block', 'Measure a block', 'DENSITY', 'block'], [1, 'd-graph', 'Density graphs', 'DENSITY', 'graph'], [1, 'd-word', 'D = m ÷ V problems', 'DENSITY', 'word'],
    [2, 's-state', 'Solid, liquid or gas?', 'STATES', 'state'], [2, 's-energy', 'Kinetic & potential energy', 'STATES', 'energy'], [2, 's-evap', 'Evaporation vs. boiling', 'STATES', 'evap'],
    [2, 'h-flow', 'Which way heat flows', 'HEAT', 'flow'], [2, 'h-curve', 'Reading the heating curve', 'HEAT', 'curve'], [2, 'h-q', 'q = m·c·ΔT', 'HEAT', 'q'],
    [2, 'hc-one', 'Heating curve math: one step', 'HCURVE', 'one'], [2, 'hc-multi', 'Heating curve math: multi-step', 'HCURVE', 'multi'],
    [2, 'c-idea', 'Calorimetry big ideas', 'CALOR', 'idea'], [2, 'c-metal', 'Calorimetry: mystery metal', 'CALOR', 'metal'],
    [3, 'i-atom', 'Protons, neutrons & electrons', 'ISOTOPE', ''], [3, 'n-band', 'Band of stability', 'NUCLEAR', 'band'], [3, 'n-decay', 'Alpha, beta & gamma decay', 'NUCLEAR', 'decay'],
    [3, 'n-ff', 'Fission & fusion', 'NUCLEAR', 'ff'], [3, 'n-half', 'Half-life', 'NUCLEAR', 'half'], [3, 'avgmass', 'Average atomic mass', 'AVGMASS', '', 1],
    [4, 'cl-loc', 'Metals, nonmetals & metalloids', 'CLASSIFY', 'loc'], [4, 'cl-prop', 'Classify from properties', 'CLASSIFY', 'prop'], [4, 'ion', 'Atoms to ions', 'IONMAKER', ''],
    [4, 't-rad', 'Atomic radius', 'TRENDS', 'rad'], [4, 't-en', 'Electronegativity', 'TRENDS', 'en'], [4, 't-ie', 'Ionization energy', 'TRENDS', 'ie'], [4, 't-react', 'Reactivity', 'TRENDS', 'react'],
    [4, 't-acc', 'Best replacement', 'TRENDS', '@a', 1], [4, 'econfig', 'Electron configurations', 'ECONFIG', '', 1], [4, 'coulomb', 'Coulomb’s law', 'COULOMB', '', 1]];
  var SKIP = { ptable: 1, elcards: 1, labcards: 1, polycards: 1, balance: 1, ions: 1 };
  function actKey(x) { var k = null; Object.keys(C).forEach(function (n) { if (!k && /^ACT_/.test(n) && C[n] === x) k = n.slice(4); }); return k; }
  /* Semester 2: one skill per activity in Units 5–11 (Semester 2 order is not set yet), plus its ⚡ part */
  function buildSK2() {
    var out = [], seen = {};
    (C.UNITS || []).filter(function (u) { return u.sem === 2; }).forEach(function (u) {
      u.acts.forEach(function (a) {
        var x = C.A && C.A[a[0]], k = x && actKey(x);
        if (!x || !k || x.lab || SKIP[a[0]] || typeof x.make !== 'function' || seen[a[0]]) return;
        seen[a[0]] = 1;
        out.push([u.n, a[0], x.title, k, '', a[2] ? 1 : 0]);
        if (x.accelMake) out.push([u.n, a[0] + '-a', x.title + ': Accel part', k, '@a', 1]);
      });
    });
    return out;
  }
  var COL = { new: ['#3a4170', '#a4aaca', 'Not tried yet'], red: ['#7f1d1d', '#fca5a5', 'Needs practice'], yellow: ['#713f12', '#fde68a', 'Getting there'], green: ['#14532d', '#86efac', 'Got it'] };
  var DOT = { new: '⚪', red: '🔴', yellow: '🟡', green: '🟢' };
  var WT = { new: 3, red: 4, yellow: 2, green: 1 };
  var CSS = '<style>.frmap{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-top:12px}.frunit{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 12px}.frunit h3{margin:0 0 8px;font-size:16px}.frunit h3 a{color:inherit;text-decoration:none}.frunit .frbar{height:8px;border-radius:99px;background:#262c55;overflow:hidden;display:flex;margin:-2px 0 10px}.frunit .frbar i{display:block;height:100%}' +
    '.frchips{display:flex;flex-wrap:wrap;gap:6px}.frchip{display:inline-flex;gap:5px;align-items:center;border:1px solid;border-radius:999px;padding:5px 10px;font-size:13.5px;text-decoration:none;font-weight:600}.frchip:hover{filter:brightness(1.2)}.sr{position:absolute;left:-9999px}' +
    '.frbtns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}.frbtns .btn{font-size:16px;padding:12px 16px;text-decoration:none;display:inline-flex;gap:8px;align-items:center}.frleg{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--muted,#a4aaca);margin-top:10px}.skilltag{display:inline-block;font-size:12.5px;font-weight:800;letter-spacing:.02em;color:#c4b5fd;background:#2a2457;border-radius:999px;padding:3px 10px;margin-bottom:6px}' +
    '.umap{margin-top:14px}.umap .frbtns{margin-top:10px}.umap .frbtns .btn{font-size:15px;padding:10px 14px}</style>';
  function wpick(list, w) { var tot = 0, i; for (i = 0; i < list.length; i++) tot += w(list[i]); var r = Math.random() * tot; for (i = 0; i < list.length; i++) { r -= w(list[i]); if (r <= 0) return list[i]; } return list[list.length - 1]; }

  function Review(cfg) {
    var R = this, st = {};
    R.cfg = cfg;
    function load() { try { st = JSON.parse(localStorage.getItem(cfg.key)) || {}; } catch (e) { st = {}; } }
    function save() { try { localStorage.setItem(cfg.key, JSON.stringify(st)); } catch (e) {} }
    load();
    R.all = function () { return cfg.sk(); };
    R.list = function (u) { var acc = C.track() !== 'prep'; return R.all().filter(function (s) { return (acc || !s[5]) && (u == null || s[0] === u) && C.unitOpen(s[0]); }); }; /* 2026-12-11: closed units left out */
    R.by = function (id) { return R.all().filter(function (s) { return s[1] === id; })[0]; };
    R.level = function (id) {
      load(); var a = st[id]; if (!a || !a.length) return 'new';
      var last = a[a.length - 1], avg = a.reduce(function (x, y) { return x + y; }, 0) / a.length;
      if (last <= 1 || avg < 1.7) return 'red';
      return avg >= 2.5 && last === 3 ? 'green' : 'yellow';
    };
    R.add = function (id, s) { load(); st[id] = (st[id] || []).concat([s]).slice(-3); save(); };
    R.weak = function (u) { return R.list(u).filter(function (s) { var l = R.level(s[1]); return l === 'red' || l === 'yellow'; }); };
    R.gen = function (s) { var a = C['ACT_' + s[3]]; return s[4] === '@a' ? a.accelMake() : s[4] && a.makeMode ? a.makeMode(s[4]) : a.make(); };
    /* which skill a finished problem belongs to (from the seeded-replay record, see core.js) */
    R.skillOf = function (p) {
      if (p && p._sk) return R.all().filter(function (s) { return s[1] === p._sk; })[0] || null; /* Chemistry Detective cases name their skill */
      var g = p && p._gen; if (!g) return null;
      var k = g.k.slice(4), mode = g.fn === 'makeMode' ? g.arg : p._mode, list = R.all().filter(function (s) { return s[3] === k; });
      if (!list.length) return null;
      if (g.fn === 'accelMake') return list.filter(function (s) { return s[4] === '@a'; })[0] || null;
      var hit = list.filter(function (s) { return mode ? s[4] === mode : s[4] === ''; })[0];
      if (hit) return hit;
      if (mode && list.some(function (s) { return s[4] === '@a'; })) return list.filter(function (s) { return s[4] === '@a'; })[0]; /* an ⚡ mode chip */
      return list.length === 1 && list[0][4] === '' ? list[0] : null;
    };
    R.chip = function (s) {
      var l = R.level(s[1]), c = COL[l];
      return '<a class="frchip" href="#/' + cfg.route + '/skill/' + s[1] + '" style="background:' + c[0] + ';color:' + c[1] + ';border-color:' + c[1] + '55" title="' + c[2] + '"><span aria-hidden="true">' + DOT[l] + '</span> ' + (s[5] ? '⚡ ' : '') + s[2] + '<span class="sr"> (' + c[2] + ')</span></a>';
    };
    R.bar = function (list) {
      var c = { green: 0, yellow: 0, red: 0, new: 0 }; list.forEach(function (s) { c[R.level(s[1])]++; });
      return '<div class="frbar" aria-hidden="true">' + ['green', 'yellow', 'red'].map(function (l) { return c[l] ? '<i style="width:' + (c[l] / list.length * 100) + '%;background:' + COL[l][1] + '"></i>' : ''; }).join('') + '</div>';
    };
    R.missedBtn = function (u) {
      var nw = R.weak(u).length, href = '#/' + cfg.route + '/go/missed' + (u ? '/' + u : '');
      return nw ? '<a class="btn good" href="' + href + '">' + C.ico('review') + ' Practice the ones I missed (' + nw + ')</a>' : '<span class="btn" style="opacity:.55;cursor:default" title="Nothing missed yet">' + C.ico('review') + ' Practice the ones I missed (0)</span>';
    };
    R.mapPage = function (stage) {
      var all = R.list(), cnt = { new: 0, red: 0, yellow: 0, green: 0 }; all.forEach(function (s) { cnt[R.level(s[1])]++; });
      var h = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>' + C.ico('review') + ' ' + cfg.title + '</h2><span class="blurb">' + all.length + ' skills from Units ' + cfg.units[0] + '–' + cfg.units[cfg.units.length - 1] + '. Every problem you finish, here or anywhere on the site, colors in your map, so you can see what to study next.' + (C.track() === 'prep' ? ' (Chem Prep: the ⚡ Accel skills are hidden.)' : '') + '</span></div>' +
        '<div class="frbtns"><a class="btn primary" href="#/' + cfg.route + '/go/mix">' + C.ico('review') + ' Mixed review</a>' + R.missedBtn() + '</div>' +
        '<div class="frleg">' + ['green', 'yellow', 'red', 'new'].map(function (l) { return '<span>' + DOT[l] + ' ' + COL[l][2] + ': <b>' + cnt[l] + '</b></span>'; }).join('') + '</div><div class="frmap">';
      cfg.units.forEach(function (u) {
        var list = R.list(u); if (!list.length) return;
        var U = (C.UNITS || []).filter(function (x) { return x.n === u; })[0];
        h += '<div class="frunit"><h3><a href="#/unit/' + u + '">Unit ' + u + ': ' + (U ? U.name : '') + '</a></h3>' + R.bar(list) + '<div class="frchips">' + list.map(R.chip).join('') + '</div></div>';
      });
      h += '</div><p class="labnote" style="margin-top:12px">Tap any skill to practice just that one. Your map is saved in this browser only.</p>' +
        '<div class="actions left"><button class="btn small" data-reset>Start my map over</button></div></div>';
      stage.innerHTML = h;
      stage.querySelector('[data-reset]').onclick = function () { if (confirm('Clear your ' + cfg.title + ' map in this browser? Your colors go back to gray.')) { st = {}; save(); R.mapPage(stage); } };
    };
    /* the small map at the top of a unit page */
    R.unitMap = function (u) {
      var list = R.list(u); if (!list.length) return '';
      return CSS + '<div class="card umap"><div class="frunit" style="background:none;border:0;padding:0"><h3>' + C.ico('path') + ' My Unit ' + u + ' map</h3>' + R.bar(list) + '<div class="frchips">' + list.map(R.chip).join('') + '</div></div>' +
        '<div class="frbtns"><a class="btn primary" href="#/' + cfg.route + '/go/mix/' + u + '">' + C.ico('review') + ' Unit ' + u + ' Review</a>' + R.missedBtn(u) + '</div>' +
        '<p class="labnote" style="margin:8px 0 0">Every problem you finish in this unit colors your map. Tap a skill to practice just that one.</p></div>';
    };
    R.practice = function (stage, how, sid, u) {
      var cur = null, retry = 0, lastStars = 3, one = sid && R.by(sid);
      if (!one && !R.list(u).length) { stage.innerHTML = '<div class="card"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>' + C.ico('review') + ' ' + cfg.title + '</h2></div><p>' + C.NONE_OPEN + '</p></div>'; return; }
      function choose() {
        if (one) return one;
        if (cur && lastStars < 3 && retry < 2) { retry++; return cur; }
        retry = 0;
        var pool = how === 'missed' ? R.weak(u) : R.list(u);
        if (!pool.length) pool = R.list(u);
        return wpick(pool, function (s) { return (s === cur ? 0.2 : 1) * WT[R.level(s[1])]; });
      }
      function wrap(s, p) { p.intro = '<div class="skilltag">Unit ' + s[0] + ' · ' + (s[5] ? '⚡ ' : '') + s[2] + '</div>' + (p.intro || ''); return p; }
      var U = u && (C.UNITS || []).filter(function (x) { return x.n === u; })[0];
      var a = {
        id: 'review', icon: cfg.icon, title: one ? one[2] : how === 'missed' ? 'Practice the ones I missed' + (u ? ' (Unit ' + u + ')' : '') : u ? 'Unit ' + u + ' Review' : cfg.title + ': Mixed',
        blurb: one ? 'Unit ' + one[0] + '. Keep going until it turns green on your map.' : how === 'missed' ? 'Only the skills on your map that are red or yellow.' : u ? 'A mix of every Unit ' + u + (U ? ' (' + U.name + ')' : '') + ' skill, leaning toward the ones you have not tried or still need to practice.' : 'Units ' + cfg.units[0] + '–' + cfg.units[cfg.units.length - 1] + ', leaning toward skills you have not tried or still need to practice.',
        top: CSS,
        example: function () { var s = one || C.pick(R.list(u)); return wrap(s, R.gen(s)); },
        make: function () { cur = choose(); return wrap(cur, R.gen(cur)); },
        nextLabel: function (stars) { return !one && stars < 3 && retry < 2 ? 'Try another like it →' : null; },
        onStars: function (s) { lastStars = s; }
      };
      C.activity(stage, a, 'go');
      var b = stage.querySelector('.back'); if (b) { b.href = u ? '#/unit/' + u : '#/' + cfg.route; b.textContent = u ? '↩ Return to Unit ' + u : '↩ My progress map'; }
    };
    R.page = function (stage, parts) {
      if (parts[1] === 'go') return R.practice(stage, parts[2] === 'missed' ? 'missed' : 'mix', null, parts[3] ? parseInt(parts[3], 10) : null);
      if (parts[1] === 'skill' && R.by(parts[2])) return R.practice(stage, 'one', parts[2]);
      R.mapPage(stage);
    };
  }
  var R1 = new Review({ key: 'aslcool-chem-fr1', route: 'review', title: 'Semester 1 Final Review', icon: '🎯', units: [1, 2, 3, 4], sk: function () { return SK1; } });
  var sk2 = null;
  var R2 = new Review({ key: 'aslcool-chem-fr2', route: 'review2', title: 'Semester 2 Review', icon: '🏁', units: [5, 6, 7, 8, 9, 10, 11], sk: function () { return sk2 || (sk2 = buildSK2()); } });
  function forUnit(u) { return u <= 4 ? R1 : R2; }
  C.pageReview = function (stage, parts) { R1.page(stage, parts); };
  C.pageReview2 = function (stage, parts) { R2.page(stage, parts); };
  C.unitMap = function (u) { return forUnit(u).unitMap(u); };
  /* the one recommended next skill in a unit after a practice round (2026-12-10): a skill that needs practice first,
     then one not tried yet, skipping the activity just practiced. null = the whole unit looks good (→ Unit review). */
  var RANK = { red: 0, yellow: 1, new: 2 };
  C.nextSkill = function (u, actId) {
    if (!u) return null;
    var R = forUnit(u), key = actId ? 'ACT_' + actId.toUpperCase() : '', A = C.A || {};
    var cands = R.list(u).filter(function (s) { var l = R.level(s[1]); return l !== 'green' && C['ACT_' + s[3]] && 'ACT_' + s[3] !== key && !(A[actId] && C['ACT_' + s[3]] === A[actId]); });
    cands.sort(function (x, y) { return RANK[R.level(x[1])] - RANK[R.level(y[1])]; });
    var s = cands[0]; if (!s) return null;
    return { id: s[1], name: s[2], lvl: R.level(s[1]), href: '#/' + R.cfg.route + '/skill/' + s[1] };
  };
  /* the status label on a unit page card (audit 6): Not started, In progress, Needs practice, Mastered.
     Practice activities use their map skills; labs count as started once opened; flashcards once a card is known. */
  C.actStatus = function (id, u) {
    var A = C.A || {}, x = A[id]; if (!x || id === 'ptable') return null;
    if (x.lab) return C.labOpened && C.labOpened(id) ? ['prog', 'In progress'] : ['new', 'Not started'];
    if (id === 'elcards' || id === 'labcards') return C.knownCount('aslcool-chem-' + id) ? ['prog', 'In progress'] : ['new', 'Not started'];
    var tried = id === 'balance' ? C.count('bal:').n : C.tallyOf(id)[0];
    var R = forUnit(u), sk = R.list(u).filter(function (s) { return C['ACT_' + s[3]] === x; }), lv = sk.map(function (s) { return R.level(s[1]); });
    if (!tried && lv.every(function (l) { return l === 'new'; })) return ['new', 'Not started'];
    if (lv.indexOf('red') >= 0 || lv.indexOf('yellow') >= 0) return ['need', 'Needs practice'];
    if (lv.length && lv.every(function (l) { return l === 'green'; })) return ['mast', 'Mastered'];
    return ['prog', 'In progress'];
  };
  /* home page: the skills that need practice most, across the whole course (red first, then yellow) */
  C.weakSkills = function () {
    var out = [];
    [R1, R2].forEach(function (R) { R.list().forEach(function (s) { var l = R.level(s[1]); if (l === 'red' || l === 'yellow') out.push({ id: s[1], name: s[2], u: s[0], lvl: l, href: '#/' + R.cfg.route + '/skill/' + s[1] }); }); });
    out.sort(function (x, y) { return RANK[x.lvl] - RANK[y.lvl] || x.u - y.u; });
    return out;
  };
  /* called by C.activity after every finished practice problem, anywhere on the site */
  C.masteryRecord = function (p, stars) {
    [R1, R2].forEach(function (R) {
      var s = R.skillOf(p); if (!s) return;
      var before = R.level(s[1]); R.add(s[1], stars); var after = R.level(s[1]);
      if (after !== before) C.toast(DOT[after] + ' <b>' + s[2] + '</b>: ' + COL[after][2] + (after === 'green' ? '!' : ''));
    });
  };
  /* Test Day uses the Semester 1 skill list (one mode of one activity each) */
  C._fr = { SK: SK1, level: R1.level, gen: R1.gen, R1: R1, R2: R2 };
})();
