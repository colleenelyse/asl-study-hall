/* asl.cool/aphg — 2026-12-15: "Don't mix these up" for every unit (#mix, #mix/5) plus a 10-question "Which one is it?" check.
   Everything comes from the mistake-replay table in replay.js, so the facts here, on the night-before page, and in the replays always match.
   CLUE holds a reworded clue where the fact would give its own answer away; null means "never ask this one".
   Nothing is sent anywhere; the best score stays in this browser like the rest of the site. */
(function () {
  window.HG = window.HG || {};
  var SETS = {
    1: ['location', 'region', 'determ', 'thematic', 'projection'],
    2: ['density', 'dtm', 'etm', 'natal', 'pushpull', 'forced'],
    3: ['diffusion', 'language', 'blend', 'religion', 'converge'],
    4: ['nation', 'boundary', 'shape', 'gov', 'forces', 'gerry'],
    5: ['agrev', 'hearths', 'columbian', 'farmtype', 'intens', 'survey', 'settle', 'vonthunen', 'integ'],
    6: ['citykind', 'cplace', 'burgess', 'urbanmodel', 'growth', 'housing', 'uplaces'],
    7: ['sectors', 'indust', 'bulk', 'movework', 'tradeplace', 'measure', 'informal', 'rostow', 'wallerstein', 'tradeidea', 'orgs', 'blocs']
  };
  var CLUE = {
    'location:2': 'The physical character of the place itself: its landforms, water, soil, and climate.',
    'determ:0': 'The idea that nature controls how people and cultures develop. Geographers reject it today.',
    'thematic:2': 'Bigger circles or squares mean bigger amounts at that place.',
    'etm:0': 'Infections, hunger, and parasites kill many people young.',
    'etm:2': 'Heart disease and cancer, linked to aging and lifestyle, become the main killers.',
    'etm:3': 'People still die mostly of heart disease and cancer, but later in life, so life expectancy is the longest.',
    'etm:4': 'Old infections come back, and new ones spread, because of drug resistance, poverty, and fast global travel.',
    'nation:0': 'One people that mostly has its own country. Examples: Japan, Iceland.',
    'nation:1': 'One country with two or more peoples inside. Examples: Russia, the United Kingdom.',
    'nation:2': 'One people spread across two or more countries. Example: Koreans in North and South Korea.',
    'nation:3': 'A people with no country of its own. Examples: the Kurds, the Palestinians.',
    'columbian:0': null, 'columbian:1': null,
    'hearths:1': 'In and around the valleys of the Tigris and Euphrates Rivers, people first grew wheat, barley, and lentils.',
    'settle:2': 'Homes follow a road, river, or coast, one after another.',
    'survey:2': 'Narrow strips that each reach a river or road, a French pattern.',
    'vonthunen:0': 'What farmers raise here spoils fast, so it is closest to the city, on the most expensive land.',
    'vonthunen:1': 'What grows here is not food. It is heavy and costly to haul, so it stays near the city.',
    'vonthunen:2': 'What grows here keeps well and ships cheaply, so it can be farther out, but it is not in the last ring.',
    'vonthunen:3': 'What farmers raise here can walk to the city, and it needs the most land, so it is in the last ring.',
    'farmtype:7': 'Farmers grow corn and soybeans, feed much of the harvest to their own hogs and cattle, and sell the animals.',
    'burgess:2': 'Small houses for factory workers who could afford to move out of the oldest, poorest area.',
    'burgess:3': 'Bigger single-family houses, between the factory workers’ area and the outer suburbs.',
    'burgess:4': 'The outer suburbs, where the wealthiest residents live and travel into the city to work.',
    'citykind:0': 'The name a city gets once it passes 10 million people.',
    'citykind:1': 'The name a city gets once it passes 20 million people.',
    'growth:4': 'Policies that steer new building into areas already built up, to slow sprawl and protect open land.',
    'uplaces:1': 'An area where it is hard to buy fresh, affordable groceries.',
    'uplaces:2': 'An area that is warmer than the land around it, because pavement and buildings absorb the sun’s energy.',
    'tradeplace:4': 'An area where companies make goods to sell to other countries and pay few or no tariffs.',
    'measure:0': 'Combines income, life expectancy, and education. A score closer to 1 is better.',
    'measure:1': 'Looks at reproductive health, empowerment, and the labor market. A score closer to 0 is better.',
    'rostow:2': 'A few leading industries, often textiles, grow quickly, and factories begin to change the economy.',
    'tradeidea:3': 'Countries are so connected that trouble in one spreads to others.',
    'orgs:0': 'Works to lower tariffs and settles disputes between countries that buy and sell from each other.',
    'orgs:3': 'A lender in Bangladesh known for very small loans, mostly to women.',
    'blocs:3': 'These countries share a single market. Many, but not all, use the euro.'
  };
  function model(id) { var M = HG.replayModels || []; for (var i = 0; i < M.length; i++) if (M[i].id === id) return M[i]; return null; }
  function models(u) { return (SETS[u] || []).map(model).filter(Boolean); }
  function open(u) { return HG.core.unitOpen('u' + u); }
  function clue(m, k) { var c = CLUE[m.id + ':' + k]; return c === undefined ? m.items[k].f : c; }
  function plain(n) { return n.replace(/^\d\.\s*/, ''); }
  /* one question: the clue, then up to 5 names from the same set (the right one first; the quiz shuffles) */
  function ask(u, m, k) {
    var others = HG.core.shuffle(m.items.map(function (x, i) { return i; }).filter(function (i) { return i !== k; })).slice(0, 4);
    return { u: u, t: m.name, mx: m.id, q: 'Which one is this? <br><b>' + HG.core.esc(clue(m, k)) + '</b>',
      ch: [k].concat(others).map(function (i) { return { t: plain(m.items[i].n), ok: i === k, why: i === k ? m.items[i].f : 'That is not ' + plain(m.items[i].n) + '. ' + m.items[i].f }; }) };
  }
  function pool(u) { var out = []; models(u).forEach(function (m) { m.items.forEach(function (x, k) { if (clue(m, k)) out.push([m, k]); }); }); return out; }
  /* 10 questions that take turns between the sets, so no set takes over */
  function pick(us, n) {
    var C = HG.core, groups = [];
    us.forEach(function (u) { models(u).forEach(function (m) { var ks = C.shuffle(m.items.map(function (x, k) { return k; }).filter(function (k) { return clue(m, k); })); if (ks.length) groups.push({ u: u, m: m, ks: ks }); }); });
    groups = C.shuffle(groups); var out = [];
    while (out.length < n && groups.some(function (g) { return g.ks.length; })) groups.forEach(function (g) { if (out.length < n && g.ks.length) out.push(ask(g.u, g.m, g.ks.pop())); });
    return C.shuffle(out);
  }
  function setHtml(m) {
    var esc = HG.core.esc, say = m.name + '. ' + m.items.map(function (x) { return plain(x.n) + ': ' + x.f; }).join(' ');
    return '<details class="nmix"><summary>' + esc(m.name) + ' <span class="small">(' + m.items.length + ')</span></summary><table class="sheet">' + m.items.map(function (x) { return '<tr><th style="width:32%">' + esc(x.n) + '</th><td>' + esc(x.f) + '</td></tr>'; }).join('') + '</table><div style="margin-top:6px">' + HG.core.sayBtn(say) + '</div></details>';
  }
  HG.mixCount = function (u) { return models(u).length; };
  HG.mixRoute = function (u) {
    var C = HG.core, us = (SETS[u] ? [u] : [1, 2, 3, 4, 5, 6, 7]).filter(open), one = !!SETS[u];
    var back = one ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'], here = '#mix' + (one ? '/' + u : ''), key = 'mix' + (one ? u : 0), best = C.store().best[key];
    if (!us.length) { C.page(back, '<div class="card">' + C.CLOSED_MSG + '</div>'); return; }
    var lead = 'These ideas sound alike or go together, so they are easy to confuse. Read a set, and then see if you can tell them apart.';
    C.page(back, '<div class="card"><h2>🔀 Don’t mix these up' + (one ? ': Unit ' + u : '') + '</h2><p class="lead">' + lead + ' ' + C.sayBtn(lead) + '</p>' +
      '<div class="actions noprint"><button class="btn primary" id="mxgo">🎯 Which one is it? (10 questions)</button><button class="btn" id="mxprint">🖨️ Print</button></div>' + (best != null ? '<p class="small">Your best: ' + best + '%</p>' : '') +
      (one ? '' : '<div class="tnav noprint" style="margin-top:10px">' + us.map(function (x) { return '<a class="chipbtn" style="text-decoration:none" href="#mix/' + x + '">Unit ' + x + '</a>'; }).join('') + '</div>') +
      us.map(function (x) { return '<div class="sheeth">Unit ' + x + ': ' + C.esc(C.UNITS[x].name) + '</div>' + models(x).map(setHtml).join(''); }).join('') +
      (one ? '<p class="small noprint" style="margin-top:12px"><a href="#mix">See every unit</a></p>' : '') + '</div>');
    document.getElementById('mxgo').onclick = function () {
      var make = function () { return pick(us, 10); };
      C.runQuiz({ title: 'Which one is it?' + (one ? ' Unit ' + u : ''), key: key, back: [here, 'Don’t mix these up'], items: make(), remake: make });
    };
    document.getElementById('mxprint').onclick = function () { document.querySelectorAll('details.nmix').forEach(function (d) { d.open = true; }); window.print(); };
  };
  HG.mixCheck = { SETS: SETS, CLUE: CLUE, pool: pool, ask: ask, pick: pick, clue: clue };   // for the checks
})();
