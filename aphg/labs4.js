/* asl.cool/aphg — 2026-12-16: Development lab (Unit 7, topic 7.3). Move life expectancy, schooling, and income and watch the
   Human Development Index (HDI) change; then an 8-question challenge. Uses the UNDP method: each part is scored 0 to 1
   (life expectancy 20-85 years; expected schooling 0-18 and mean schooling 0-15, averaged; income per person $100-$75,000
   on a log scale), and HDI is the geometric mean of the three. Countries are made up. Nothing is sent anywhere. */
(function () {
  window.HG = window.HG || {}; HG.labs = HG.labs || {}; HG.labOrder = HG.labOrder || [];
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function ui() { return HG.ui; }
  function say(t) { return ui().sayBtn(t); }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function money(v) { return '$' + String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ','); }
  /* c: {le, eys, mys, gni} */
  function hdi(c) {
    var h = clamp((c.le - 20) / 65), e = (clamp(c.eys / 18) + clamp(c.mys / 15)) / 2, i = clamp((Math.log(c.gni) - Math.log(100)) / (Math.log(75000) - Math.log(100)));
    return { h: h, e: e, i: i, v: Math.pow(h * e * i, 1 / 3) };
  }
  function level(v) { v = Math.round(v * 1000) / 1000; return v >= 0.8 ? 'Very high' : v >= 0.7 ? 'High' : v >= 0.55 ? 'Medium' : 'Low'; }
  var PARTS = [['h', 'Health', '#ff8fa3', 'life expectancy'], ['e', 'Education', '#4ab0f5', 'years of schooling'], ['i', 'Income', '#f5c537', 'income per person']];
  function lowest(r) { var s = PARTS.slice().sort(function (a, b) { return r[a[0]] - r[b[0]]; }); return r[s[1][0]] - r[s[0][0]] < 0.03 ? null : s[0]; }
  /* three bars plus the HDI bar, all on the same 0 to 1 scale */
  function chart(r, noTotal) {
    var C = HG.C || {}, W = 520, y0 = 34, rh = 46, x0 = 112, x1 = 462, rows = PARTS.map(function (p) { return [p[1], r[p[0]], p[2]]; }), H, out = '';
    if (!noTotal) rows.push(['HDI', r.v, '#3ecf8e']);
    H = y0 + rows.length * rh + 34;
    [0, 0.25, 0.5, 0.75, 1].forEach(function (t) { var x = x0 + (x1 - x0) * t; out += '<line x1="' + x + '" y1="' + (y0 - 6) + '" x2="' + x + '" y2="' + (H - 28) + '" stroke="#3a4174" stroke-width="1"/><text x="' + x + '" y="' + (H - 10) + '" fill="#aab0d6" font-size="13" text-anchor="middle">' + t + '</text>'; });
    rows.forEach(function (q, k) {
      var y = y0 + k * rh, tot = q[0] === 'HDI';
      out += '<text x="' + (x0 - 10) + '" y="' + (y + 21) + '" fill="#fff" font-size="' + (tot ? 17 : 15) + '" font-weight="800" text-anchor="end">' + q[0] + '</text>' +
        '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="30" rx="6" fill="#262b52"/><rect x="' + x0 + '" y="' + y + '" width="' + Math.max(2, (x1 - x0) * q[1]).toFixed(1) + '" height="30" rx="6" fill="' + q[2] + '"/>' +
        '<text x="' + (x1 + 8) + '" y="' + (y + 21) + '" fill="#fff" font-size="15" font-weight="800">' + q[1].toFixed(tot ? 3 : 2) + '</text>';
    });
    var lab = rows.map(function (q) { return q[0] + ' ' + q[1].toFixed(2); }).join(', ');
    return '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Scores from 0 to 1: ' + lab + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif"><rect width="' + W + '" height="' + H + '" rx="12" fill="#0f1126"/><text x="14" y="20" fill="#aab0d6" font-size="13">Score for each part (0 = lowest, 1 = highest)</text>' + out + '</svg>';
  }

  // ---------- explore ----------
  var PRE = [
    ['Wealthy', { le: 82, eys: 17, mys: 13, gni: 55000 }, 'All three parts are high, so the HDI is very high.'],
    ['Oil-rich, less schooling', { le: 70, eys: 10, mys: 6, gni: 60000 }, 'Income is near the top, but short schooling pulls the HDI down. Money alone is not development.'],
    ['Modest income, strong schools', { le: 78, eys: 15, mys: 12, gni: 12000 }, 'Income is far lower than in the oil-rich country, but better health and schooling give it a higher HDI.'],
    ['Low income', { le: 60, eys: 9, mys: 4, gni: 2000 }, 'All three parts are low, and schooling is the lowest.']
  ];
  var GOALS = [
    ['Reach a very high HDI (0.800 or more) with income of $10,000 or less.', function (c, r) { return level(r.v) === 'Very high' && c.gni <= 10000; }],
    ['Keep income at $60,000 or more, but get the HDI below 0.700.', function (c, r) { return c.gni >= 60000 && Math.round(r.v * 1000) < 700; }],
    ['Get a high HDI (0.700 or more) with life expectancy of 65 or less.', function (c, r) { return Math.round(r.v * 1000) >= 700 && c.le <= 65; }]
  ];
  var G0 = Math.log(500), G1 = Math.log(75000);
  function explore(host) {
    var c = { le: 70, eys: 12, mys: 8, gni: 10000 }, won = {};
    function sl(id, icon, name, min, max) { return '<label class="lab-sl" for="dv' + id + '">' + icon + ' ' + name + ': <span class="lab-val" id="dv' + id + 'v"></span></label><input class="slider" type="range" id="dv' + id + '" min="' + min + '" max="' + max + '" step="1">'; }
    host.innerHTML = '<p class="lead">The Human Development Index (HDI) combines health, education, and income into one score from 0 to 1. Move the sliders, or start from a country. ' + say('The Human Development Index, or HDI, combines health, education, and income into one score from 0 to 1. Move the sliders, or start from a country.') + '</p>' +
      '<div class="chips" id="dvp" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">' + PRE.map(function (p, i) { return '<button class="chipbtn" type="button" data-i="' + i + '">' + p[0] + '</button>'; }).join('') + '</div>' +
      '<div class="labgrid"><div>' + sl('le', '❤️', 'Life expectancy', 45, 85) + sl('eys', '🎒', 'Years of school a child can expect', 3, 18) + sl('mys', '🎓', 'Average years of school adults have', 1, 15) + sl('gni', '💵', 'Income per person (GNI, PPP)', 0, 200) +
      '<div class="lab-row"><button class="btn" type="button" id="dvadd">💵 Add $5,000 of income</button></div><div class="small" id="dvaddm" aria-live="polite"></div></div>' +
      '<div><div class="gwrap" id="dvc"></div><div class="lab-stage" id="dvl"></div><p class="lab-big" id="dvt"></p></div></div>' +
      '<div class="lab-sec">🎯 Can you do it?</div><ul class="lab-ul" id="dvg" style="list-style:none;padding-left:0"></ul>' +
      '<p class="small">The scores use the United Nations method with made-up countries. Real HDI values come from the UN’s yearly report.</p>';
    function sync() {
      $(host, '#dvle').value = c.le; $(host, '#dveys').value = c.eys; $(host, '#dvmys').value = c.mys; $(host, '#dvgni').value = Math.round((Math.log(c.gni) - G0) / (G1 - G0) * 200);
    }
    function draw(note) {
      var r = hdi(c), lo = lowest(r);
      $(host, '#dvlev').textContent = c.le + ' years'; $(host, '#dveysv').textContent = c.eys + ' years'; $(host, '#dvmysv').textContent = c.mys + (c.mys === 1 ? ' year' : ' years'); $(host, '#dvgniv').textContent = money(c.gni);
      $(host, '#dvgni').setAttribute('aria-valuetext', money(c.gni));
      $(host, '#dvc').innerHTML = chart(r);
      $(host, '#dvl').innerHTML = 'HDI ' + r.v.toFixed(3) + ' <span>' + level(r.v).toLowerCase() + ' human development</span>';
      $(host, '#dvt').textContent = note || (lo ? lo[1] + ' is the lowest part, so raising ' + lo[3] + ' would help the most.' : 'The lowest parts are about even, so no single part is holding this country back.');
      GOALS.forEach(function (g, i) { if (g[1](c, r)) won[i] = 1; });
      $(host, '#dvg').innerHTML = GOALS.map(function (g, i) { return '<li>' + (won[i] ? '✅' : '⬜') + ' ' + g[0] + '</li>'; }).join('');
    }
    function chip(i) { $$(host, '#dvp .chipbtn').forEach(function (b, k) { b.classList.toggle('on', k === i); }); }
    [['le'], ['eys'], ['mys']].forEach(function (k) { $(host, '#dv' + k[0]).oninput = function () { c[k[0]] = +this.value; chip(-1); $(host, '#dvaddm').textContent = ''; draw(); }; });
    $(host, '#dvgni').oninput = function () { var g = Math.exp(G0 + (G1 - G0) * this.value / 200), s = g < 5000 ? 100 : g < 20000 ? 500 : 1000; c.gni = Math.min(75000, Math.round(g / s) * s); chip(-1); $(host, '#dvaddm').textContent = ''; draw(); };
    $$(host, '#dvp .chipbtn').forEach(function (b) { b.onclick = function () { var p = PRE[+b.getAttribute('data-i')]; c = { le: p[1].le, eys: p[1].eys, mys: p[1].mys, gni: p[1].gni }; chip(+b.getAttribute('data-i')); $(host, '#dvaddm').textContent = ''; sync(); draw(p[2]); }; });
    $(host, '#dvadd').onclick = function () {
      var a = hdi(c).v, g0 = c.gni; if (g0 >= 75000) { $(host, '#dvaddm').textContent = 'Income already has the top score ($75,000), so more money does not raise the HDI.'; return; }
      c.gni = Math.min(75000, c.gni + 5000); chip(-1); sync(); draw();
      var d = hdi(c).v - a;
      $(host, '#dvaddm').textContent = 'From ' + money(g0) + ' to ' + money(c.gni) + ': the HDI went up ' + d.toFixed(3) + '. ' + (g0 < 8000 ? 'Extra income makes a big difference in a low-income country.' : 'Try it again: each extra $5,000 helps less as a country gets richer.');
    };
    sync(); draw();
  }

  // ---------- challenge ----------
  function tbl(list) {      // small cells so all five columns fit on a phone
    var P = ' style="padding:5px 3px;font-size:13px;line-height:1.25;width:auto"';
    return '<table class="sheet" style="width:100%"><tr>' + ['', 'Life expec&shy;tancy', 'Average school years', 'Expected school years', 'Income per person'].map(function (h, i) { return '<th' + P + '>' + (i ? h : 'Country') + '</th>'; }).join('') + '</tr>' + list.map(function (c, i) { return '<tr><th' + P + '>' + 'ABCDE'[i] + '</th>' + [c.le, c.mys, c.eys, money(c.gni)].map(function (v) { return '<td' + P + '>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  var PROFILES = [
    [{ le: 83, eys: 17, mys: 13, gni: 46000 }, { le: 72, eys: 11, mys: 7, gni: 58000 }, { le: 75, eys: 13, mys: 9, gni: 16000 }, { le: 66, eys: 11, mys: 6, gni: 5000 }, { le: 58, eys: 8, mys: 3, gni: 1500 }],
    [{ le: 68, eys: 9, mys: 5, gni: 52000 }, { le: 79, eys: 16, mys: 12, gni: 21000 }, { le: 73, eys: 12, mys: 8, gni: 11000 }, { le: 63, eys: 8, mys: 4, gni: 3000 }, { le: 70, eys: 12, mys: 7, gni: 8000 }]
  ];
  function letters() { return ['A', 'B', 'C', 'D', 'E']; }
  function qTop(list, low) {
    var L = ui().shuffle(list), R = L.map(hdi), best = 0; R.forEach(function (r, i) { if (low ? r.v < R[best].v : r.v > R[best].v) best = i; });
    var rich = 0; L.forEach(function (c, i) { if (c.gni > L[rich].gni) rich = i; });
    var ord = [best].concat(letters().map(function (x, i) { return i; }).filter(function (i) { return i !== best; }));
    return { vis: tbl(L), q: 'Which country would have the ' + (low ? 'LOWEST' : 'HIGHEST') + ' HDI?', c: ord.map(function (i) { return 'Country ' + 'ABCDE'[i]; }),
      w: ord.map(function (i, k) { var v = 'Country ' + 'ABCDE'[i] + '’s HDI is about ' + R[i].v.toFixed(2) + '. '; return k === 0 ? v + (low ? 'Its health, schooling, and income are all the lowest.' : best === rich ? 'It is high in all three parts.' : 'It does not have the most income, but its health and schooling are the best.') : v + (!low && i === rich ? 'It has the most income, but its schooling pulls the score down.' : 'Country ' + 'ABCDE'[best] + '’s is ' + (low ? 'lower' : 'higher') + ', at about ' + R[best].v.toFixed(2) + '.'); }) };
  }
  function qLow(c) {
    var r = hdi(c), lo = lowest(r), oth = PARTS.filter(function (p) { return p !== lo; });
    return { vis: chart(r, true), q: 'This chart shows one country’s score on each part of the HDI. Which change would raise its HDI the most?',
      c: [ACT[lo[0]], ACT[oth[0][0]], ACT[oth[1][0]], 'More women in the legislature', 'A larger total population'],
      w: [lo[1] + ' has the lowest score, so it has the most room to grow and is holding the HDI down.'].concat(oth.map(function (p) { return p[1] + ' already scores higher than ' + lo[1].toLowerCase() + ', so raising it would help less.'; }), ['Seats in the legislature are part of the Gender Inequality Index (GII), not the HDI.', 'The HDI uses averages for each person, not the size of the population.']) };
  }
  var ACT = { h: 'Better health care, so people live longer', e: 'More years of school for children and adults', i: 'Higher income per person' };
  var LOWS = [{ le: 77, eys: 8, mys: 4, gni: 30000 }, { le: 52, eys: 15, mys: 11, gni: 18000 }, { le: 76, eys: 15, mys: 11, gni: 1500 }];
  var FIXED = [
    { q: 'Two countries have the same income per person, but Country J’s HDI is much higher than Country K’s. What best explains this?',
      c: ['People in Country J live longer and get more schooling', 'Country J has more people', 'Country J has a higher GDP per person', 'Country J has more land', 'Country K has less gender inequality'],
      w: ['Income is the same, so the difference has to come from the other two parts: health and education.', 'Population size is not part of the HDI.', 'Their income is the same, so income can’t explain the gap.', 'Land area is not part of the HDI.', 'Gender inequality is measured by the GII, and less of it would not lower the HDI.'] },
    { q: 'Where would an extra $5,000 of income per person raise the HDI the most?',
      c: ['In a country with $2,000 per person', 'In a country with $20,000 per person', 'In a country with $45,000 per person', 'In a country with $70,000 per person', 'It would raise the HDI by the same amount everywhere'],
      w: ['Extra money changes the most for people who have the least, so the HDI counts income on a scale where each added dollar matters less as a country gets richer.', 'It would help, but less than in a country with only $2,000.', 'At this income, $5,000 more changes the score only a little.', 'This country is already near the top score for income.', 'The HDI does not count every dollar the same. Try the “Add $5,000” button in the lab.'] },
    { q: 'Which of these is NOT part of the Human Development Index (HDI)?',
      c: ['Share of legislature seats held by women', 'Life expectancy at birth', 'Average years of school for adults', 'Expected years of school for children', 'Income per person (GNI, PPP)'],
      w: ['That is part of the Gender Inequality Index (GII).', 'Life expectancy is the health part of the HDI.', 'This is half of the education part of the HDI.', 'This is half of the education part of the HDI.', 'This is the income part of the HDI.'] },
    { q: 'A country’s HDI is very high, but people in some regions have few schools and clinics. What does this show?',
      c: ['The HDI is a national average, so it can hide differences inside a country', 'The HDI measures only income', 'The HDI is always wrong', 'The country must be in the periphery', 'Schools and clinics do not affect the HDI'],
      w: ['One number for a whole country can’t show gaps between regions, cities, and villages, or groups of people.', 'The HDI also measures health and education.', 'The HDI is useful; it just can’t show everything.', 'Periphery countries usually have a low HDI.', 'Schools and health care affect two of its three parts.'] }
  ];
  function gens() {
    var g = [function () { return qTop(PROFILES[0]); }, function () { return qTop(PROFILES[1]); }, function () { return qTop(PROFILES[ui().shuffle([0, 1])[0]], true); }];
    LOWS.forEach(function (c) { g.push(function () { return qLow(c); }); });
    FIXED.forEach(function (f) { g.push(function () { return f; }); });
    return g;
  }
  function challenge(host) {
    var n = 8, order, i, score;
    function start() { order = ui().shuffle(gens()).slice(0, n); i = 0; score = 0; stepQ(); }
    function stepQ() {
      var x = order[i]();
      host.innerHTML = '<div class="lab-prog"><b>🎯 Challenge</b> · Question ' + (i + 1) + ' of ' + n + ' · ' + score + ' right so far</div>' +
        (x.vis ? '<div class="gwrap lab-qv" style="overflow-x:auto">' + x.vis + '</div>' : '') + '<div class="lab-q"></div><div class="actions lab-nx" style="display:none"><button class="btn primary" type="button">' + (i + 1 < n ? 'Next question →' : 'See my score') + '</button></div>';
      ui().mc($(host, '.lab-q'), x, function (ok) {
        if (ok) score++; if (ui().tally) ui().tally('lab-develop', ok);
        var nx = $(host, '.lab-nx'); nx.style.display = ''; $(nx, 'button').onclick = function () { i++; if (i < n) stepQ(); else end(); };
      });
    }
    function end() {
      var msg = score === n ? 'Perfect! You know what goes into the HDI and what it leaves out.' : score >= n - 2 ? 'Great work. Read the explanation for any you missed.' : 'Go back to Explore, try the four countries again, and then start a new challenge.';
      host.innerHTML = '<div class="msg ' + (score >= n - 2 ? 'good' : 'info') + '"><b>You got ' + score + ' of ' + n + ' right.</b> ' + msg + ' ' + say('You got ' + score + ' of ' + n + ' right. ' + msg) + '</div><div class="actions"><button class="btn primary" type="button">🔁 New challenge</button></div>';
      $(host, '.btn').onclick = start;
    }
    start();
  }

  HG.labs.develop = { name: 'Development lab', unit: 7, icon: '📊',
    blurb: 'Change a country’s health, schooling, and income, and watch its Human Development Index (HDI) move. Then take the challenge.',
    render: function (root) {
      var list = [['explore', '🔎 Explore'], ['chal', '🎯 Challenge']];
      function go(m) {
        root.innerHTML = '<div class="modebar">' + list.map(function (x) { return '<button class="mode' + (x[0] === m ? ' on' : '') + '" type="button" data-m="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="lab-body"></div>';
        $$(root, '.modebar .mode').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-m')); }; });
        if (m === 'explore') explore($(root, '.lab-body')); else challenge($(root, '.lab-body'));
      }
      go('explore');
    }
  };
  HG.labOrder.push('develop');
  HG.developCheck = { hdi: hdi, level: level, lowest: lowest, PRE: PRE, PROFILES: PROFILES, LOWS: LOWS, gens: gens };   // for the checks
})();
