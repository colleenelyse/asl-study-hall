// asl.cool/aphg labs, part 3 (2026-12-13): the diffusion lab (Unit 3, topic 3.4).
// Watch a trait spread across the same map in five different ways, then name the kind of diffusion from the map or a story.
// Same lab contract as labs1.js: HG.labs[id] = { name, unit, icon, blurb, render(el) }. HG.ui comes from app.js.
(function () {
  HG.labs = HG.labs || {}; HG.labOrder = HG.labOrder || [];
  var COL = { trait: '#f5c537', changed: '#5ee0e0', idle: '#2b3060', line: '#8b91b8', txt: '#d6d9f2', ink: '#0f1126', sea: '#1d4f7a', boat: '#ff9f43' };
  function ui() { return HG.ui; }
  function say(h) { return HG.ui.sayBtn(h); }
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  var reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- the map: the same towns every time ----------
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var TOWNS = [];
  var LX = [34, 80, 126, 172, 216], RX = [304, 350, 394], RY = [38, 88, 138, 188, 238];
  LX.forEach(function (x, c) { RY.forEach(function (y, r) { TOWNS.push({ x: x + (rnd() - 0.5) * 22, y: y + (rnd() - 0.5) * 20, side: 'L', c: c, r: r, s: 1 }); }); });
  RX.forEach(function (x, c) { RY.forEach(function (y, r) { TOWNS.push({ x: x + (rnd() - 0.5) * 18, y: y + (rnd() - 0.5) * 20, side: 'R', c: c, r: r, s: 1 }); }); });
  function at(side, c, r) { for (var i = 0; i < TOWNS.length; i++) { var t = TOWNS[i]; if (t.side === side && t.c === c && t.r === r) return i; } return -1; }
  var BIG = [at('L', 1, 1), at('R', 1, 3)], MED = [at('L', 3, 0), at('L', 0, 4), at('L', 4, 3), at('R', 0, 0), at('R', 2, 4)];
  BIG.forEach(function (i) { TOWNS[i].s = 3; }); MED.forEach(function (i) { TOWNS[i].s = 2; });
  function dist(a, b) { var A = TOWNS[a], B = TOWNS[b], d = Math.sqrt((A.x - B.x) * (A.x - B.x) + (A.y - B.y) * (A.y - B.y)); return A.side === B.side ? d : d + 70; }   // the sea slows a neighbor-to-neighbor spread
  function near(i, list, d) { return list.some(function (j) { return dist(i, j) <= d; }); }

  // order[i] = the step when town i takes up the trait (0 = never); lines = [from, to, step] drawn as jumps
  function plan(kind) {
    var o = TOWNS.map(function () { return 0; }), lines = [], hearth;
    if (kind === 'contagious' || kind === 'stimulus') {
      hearth = at('L', 2, 2);
      TOWNS.forEach(function (t, i) { o[i] = Math.min(7, 1 + Math.floor(dist(hearth, i) / 52)); });
    } else if (kind === 'hierarchical') {
      hearth = BIG[0]; o[BIG[0]] = 1; o[BIG[1]] = 2; lines.push([BIG[0], BIG[1], 2]);
      MED.forEach(function (i) { o[i] = 3; lines.push([TOWNS[i].side === 'L' ? BIG[0] : BIG[1], i, 3]); });
      TOWNS.forEach(function (t, i) { if (!o[i]) o[i] = near(i, BIG.concat(MED), 62) ? 4 : 5; });
    } else if (kind === 'reverse') {
      var first = [at('L', 0, 1), at('L', 0, 2), at('L', 1, 3), at('L', 2, 4)]; hearth = first[0];
      first.forEach(function (i) { o[i] = 1; });
      TOWNS.forEach(function (t, i) { if (!o[i] && t.s === 1) o[i] = t.side === 'L' ? 2 : 3; });
      MED.forEach(function (i) { o[i] = 4; }); BIG.forEach(function (i) { o[i] = 5; });
    } else if (kind === 'relocation') {
      hearth = at('L', 1, 2);
      TOWNS.forEach(function (t, i) { if (t.side === 'L' && dist(hearth, i) < 60) o[i] = 1; });
      var x = at('R', 1, 1), y = at('R', 2, 3); o[x] = 2; o[y] = 3; lines.push([hearth, x, 2], [hearth, y, 3]);
    }
    var used = []; o.forEach(function (v) { if (v && used.indexOf(v) < 0) used.push(v); }); used.sort(function (a, b) { return a - b; });   // no empty steps
    o = o.map(function (v) { return v ? used.indexOf(v) + 1 : 0; }); lines.forEach(function (l) { l[2] = used.indexOf(l[2]) + 1; });
    var max = used.length;
    return { o: o, lines: lines, hearth: hearth, max: max, kind: kind };
  }

  function mapSvg(p, upTo, numbers, label) {
    var W = 420, H = 276, out = '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">' +
      '<rect width="' + W + '" height="' + H + '" rx="12" fill="#1b1e3a"/><rect x="246" y="0" width="34" height="' + H + '" fill="' + COL.sea + '" opacity=".8"/>' +
      '<text x="263" y="' + (H / 2) + '" fill="#9fd0f5" font-size="11" font-weight="700" text-anchor="middle" transform="rotate(-90 263 ' + (H / 2) + ')">SEA</text>';
    p.lines.forEach(function (l) {
      if (l[2] > upTo) return; var A = TOWNS[l[0]], B = TOWNS[l[1]];
      out += '<line x1="' + A.x.toFixed(1) + '" y1="' + A.y.toFixed(1) + '" x2="' + B.x.toFixed(1) + '" y2="' + B.y.toFixed(1) + '" stroke="' + (p.kind === 'relocation' ? COL.boat : COL.trait) + '" stroke-width="2.5" stroke-dasharray="6 5" opacity=".9"/>';
      if (p.kind === 'relocation') out += '<text x="' + ((A.x + B.x) / 2).toFixed(1) + '" y="' + ((A.y + B.y) / 2 - 6).toFixed(1) + '" font-size="16" text-anchor="middle">🧳</text>';
    });
    TOWNS.forEach(function (t, i) {
      var st = p.o[i], on = st && st <= upTo, r = [0, 4.5, 7.5, 11][t.s], changed = on && p.kind === 'stimulus' && i !== p.hearth;
      var fill = on ? (changed ? COL.changed : COL.trait) : COL.idle, stroke = on ? '#fff' : COL.line;
      if (changed) { var d = r + 2; out += '<path d="M' + t.x.toFixed(1) + ' ' + (t.y - d).toFixed(1) + ' L' + (t.x + d).toFixed(1) + ' ' + t.y.toFixed(1) + ' L' + t.x.toFixed(1) + ' ' + (t.y + d).toFixed(1) + ' L' + (t.x - d).toFixed(1) + ' ' + t.y.toFixed(1) + ' Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>'; }
      else out += '<circle cx="' + t.x.toFixed(1) + '" cy="' + t.y.toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.5"/>';
      if (i === p.hearth && on) out += '<circle cx="' + t.x.toFixed(1) + '" cy="' + t.y.toFixed(1) + '" r="' + (r + 6) + '" fill="none" stroke="' + COL.trait + '" stroke-width="2"/>';
      if (numbers && on) out += '<text x="' + (t.x + r + 3).toFixed(1) + '" y="' + (t.y - r - 1).toFixed(1) + '" fill="#fff" font-size="11" font-weight="800" stroke="' + COL.ink + '" stroke-width="3" paint-order="stroke">' + st + '</text>';
    });
    return out + '</svg>';
  }
  var LEGEND = '<div class="legend"><span style="--c:#2b3060">Town without the trait</span><span style="--c:' + COL.trait + '">Has the trait</span><span style="--c:' + COL.changed + '">◆ A changed version</span></div>' +
    '<p class="small">Bigger dots are bigger cities. The ringed dot is the hearth, where the trait started.</p>';

  var KINDS = [
    { id: 'contagious', name: 'Contagious', fam: 'Expansion diffusion',
      how: 'Spreads from person to person to the people nearby, like ripples in a pond. Every place gets it in turn, big or small; it just depends on how close it is. Water and distance slow it down.',
      ex: ['A dance trend spreading from friend to friend at school', 'The flu moving through a town', 'A rumor spreading house to house through a neighborhood'] },
    { id: 'hierarchical', name: 'Hierarchical', fam: 'Expansion diffusion',
      how: 'Spreads first between the biggest, most connected places or the most powerful people, skipping the small places in between, then works its way down.',
      ex: ['New fashion showing up in New York, Paris, and Tokyo before small towns', 'A new phone launching in big cities first', 'Christianity in the Roman Empire spreading to leaders and big cities first'] },
    { id: 'reverse', name: 'Reverse hierarchical', fam: 'Expansion diffusion (a kind of hierarchical)',
      how: 'Starts in small places or with ordinary people and moves UP to bigger cities later. Some textbooks include it; your teacher may not ask about it.',
      ex: ['Walmart, which started in small towns in Arkansas and reached big cities later', 'Hip-hop and some music styles starting in neighborhoods before going mainstream'] },
    { id: 'relocation', name: 'Relocation', fam: 'Relocation diffusion',
      how: 'People MOVE and carry the trait with them. It jumps to the new place and does not pass through the places in between.',
      ex: ['Irish immigrants bringing Catholicism to Boston', 'Spanish colonists bringing Spanish to Latin America', 'Chinese immigrants opening restaurants and building Chinatowns'] },
    { id: 'stimulus', name: 'Stimulus', fam: 'Expansion diffusion',
      how: 'The basic idea spreads, but people change it to fit their own culture, so the new places get a changed version.',
      ex: ['McDonald’s in India selling chicken and veggie burgers instead of beef', 'Hindu-inspired yoga becoming a workout class in the US', 'Sequoyah creating a Cherokee writing system after seeing English writing'] }
  ];
  function kind(id) { for (var i = 0; i < KINDS.length; i++) if (KINDS[i].id === id) return KINDS[i]; }

  function explore(body) {
    var cur = 'contagious', timer = null, step = 0, P;
    body.innerHTML = '<div class="chips" id="dfk">' + KINDS.map(function (k) { return '<button class="chipbtn" type="button" data-k="' + k.id + '">' + k.name + '</button>'; }).join('') + '</div>' +
      '<div class="labgrid" style="margin-top:8px"><div><div class="gwrap" id="dfm"></div>' + LEGEND + '<div class="lab-row"><button class="btn primary" type="button" id="dfp">▶ Play</button><button class="btn" type="button" id="dfs">Show all steps</button><span class="small" id="dfst"></span></div></div>' +
      '<div id="dfi"></div></div>';
    function info() {
      var k = kind(cur);
      $(body, '#dfi').innerHTML = '<div class="lab-stage">' + k.name + ' <span>diffusion · ' + k.fam + '</span></div><p class="lab-big">' + k.how + ' ' + say(k.name + ' diffusion. ' + k.how) + '</p>' +
        '<div class="lab-sec">Real examples</div><ul class="lab-ul">' + k.ex.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ul>';
    }
    function draw(n, nums) { $(body, '#dfm').innerHTML = mapSvg(P, n, nums, kind(cur).name + ' diffusion, step ' + n + ' of ' + P.max); $(body, '#dfst').textContent = n ? 'Step ' + Math.min(n, P.max) + ' of ' + P.max : ''; }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function play() {
      stop(); if (reduce) { draw(P.max, true); return; }
      step = 1; draw(step, false);
      timer = setInterval(function () { step++; if (step > P.max) { stop(); draw(P.max, true); return; } draw(step, false); }, 850);
    }
    function load(id) {
      cur = id; P = plan(id); stop();
      $$(body, '#dfk .chipbtn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === id); });
      info(); play();
    }
    $$(body, '#dfk .chipbtn').forEach(function (b) { b.onclick = function () { load(b.getAttribute('data-k')); }; });
    $(body, '#dfp').onclick = play;
    $(body, '#dfs').onclick = function () { stop(); draw(P.max, true); };
    load('contagious');
    // stop the timer if the student leaves the page
    window.addEventListener('hashchange', stop, { once: true });
  }

  // ---------- challenge ----------
  var CH = ['Contagious diffusion', 'Hierarchical diffusion', 'Reverse hierarchical diffusion', 'Relocation diffusion', 'Stimulus diffusion'];
  var IDS = ['contagious', 'hierarchical', 'reverse', 'relocation', 'stimulus'];
  var WHY = {
    contagious: 'Contagious diffusion spreads to whoever is nearby, place by place, without skipping anyone.',
    hierarchical: 'Hierarchical diffusion goes to the biggest or most powerful places or people first and skips the small places in between.',
    reverse: 'Reverse hierarchical diffusion starts in small places or with ordinary people and moves up to big cities later.',
    relocation: 'Relocation diffusion happens when people move and bring the trait with them; it jumps to the new place.',
    stimulus: 'Stimulus diffusion is when the idea spreads but gets changed to fit the new culture.'
  };
  function qFor(right, q, vis, why) {
    var order = [right].concat(ui().shuffle(IDS.filter(function (x) { return x !== right; })));
    return { vis: vis, q: q, c: order.map(function (id) { return CH[IDS.indexOf(id)]; }),
      w: order.map(function (id, j) { return j === 0 ? why : WHY[id]; }) };   // mc adds “Right!” / “Not quite.”
  }
  var STORIES = [
    ['A video goes viral as friends share it with friends, and then their friends.', 'contagious', 'It moves person to person through nearby contacts, like a wave.'],
    ['A new clothing style appears in Paris, Milan, and New York, and only a year later shows up in small-town stores.', 'hierarchical', 'Big, connected fashion cities got it first, then it moved down to smaller places.'],
    ['Walmart opened its first stores in small Arkansas towns and moved into big cities much later.', 'reverse', 'It started small and moved UP the hierarchy.'],
    ['Vietnamese families who moved to Houston opened restaurants serving pho.', 'relocation', 'People moved and brought their food with them.'],
    ['McDonald’s in India sells the Maharaja Mac, made with chicken instead of beef.', 'stimulus', 'The fast-food idea spread, but it was changed to fit Hindu beliefs about cows.'],
    ['Enslaved Africans brought their music traditions to the Americas, which helped shape jazz and the blues.', 'relocation', 'The traditions moved with people who were forced to move. (Forced migration can cause relocation diffusion too.)'],
    ['During the 1918 flu, the disease spread from town to town along nearby roads and rail stops.', 'contagious', 'It passed person to person to nearby places.'],
    ['A new smartphone launches in Tokyo, Seoul, and San Francisco before it reaches smaller cities.', 'hierarchical', 'It reached the most connected places first.'],
    ['After seeing the English alphabet, Sequoyah invented a new writing system for the Cherokee language.', 'stimulus', 'The idea of writing spread, but he made a new system for his own language.'],
    ['Yoga, from Hindu tradition, became gym classes with music and workout clothes in the United States.', 'stimulus', 'The idea arrived but was changed to fit American culture.']
  ];
  var gens = [];
  STORIES.forEach(function (s) { gens.push(function () { return qFor(s[1], s[0] + ' Which kind of diffusion is this?', '', s[2]); }); });
  ['contagious', 'hierarchical', 'relocation', 'stimulus', 'reverse'].forEach(function (id) {
    gens.push(function () {
      var P = plan(id);
      return qFor(id, 'The numbers show the order in which towns took up a new trait (1 = first). The ringed dot is the hearth. Which kind of diffusion does this map show?',
        mapSvg(P, P.max, true, 'A diffusion map with numbered steps') + LEGEND, kind(id).how);
    });
  });
  function challenge(host) {
    var n = 8, order, i, score;
    function start() { order = ui().shuffle(gens).slice(0, n); i = 0; score = 0; stepQ(); }
    function stepQ() {
      var x = order[i]();
      host.innerHTML = (i === 0 ? '<p class="lead">Name the kind of diffusion from a map or a real story. ' + say('Name the kind of diffusion from a map or a real story.') + '</p>' : '') +
        '<div class="lab-prog"><b>🎯 Challenge</b> · Question ' + (i + 1) + ' of ' + n + ' · ' + score + ' right so far</div>' +
        (x.vis ? '<div class="gwrap lab-qv">' + x.vis + '</div>' : '') + '<div class="lab-q"></div><div class="actions lab-nx" style="display:none"><button class="btn primary" type="button">' + (i + 1 < n ? 'Next question →' : 'See my score') + '</button></div>';
      ui().mc($(host, '.lab-q'), x, function (ok) {
        if (ok) score++; if (ui().tally) ui().tally('lab-diffusion', ok);
        var nx = $(host, '.lab-nx'); nx.style.display = ''; $(nx, 'button').onclick = function () { i++; if (i < n) stepQ(); else end(); };
      });
    }
    function end() {
      var msg = score === n ? 'Perfect! You can tell all five apart.' : score >= n - 2 ? 'Great work. Read the explanation for any you missed.' : 'Go back to Watch it spread, play each kind again, then try a new challenge.';
      host.innerHTML = '<div class="msg ' + (score >= n - 2 ? 'good' : 'info') + '"><b>You got ' + score + ' of ' + n + ' right.</b> ' + msg + ' ' + say('You got ' + score + ' of ' + n + ' right. ' + msg) + '</div><div class="actions"><button class="btn primary" type="button">🔁 New challenge</button></div>';
      $(host, '.btn').onclick = start;
    }
    start();
  }

  HG.labs.diffusion = { name: 'Diffusion lab', unit: 3, icon: '🌊',
    blurb: 'Watch one idea spread across the same map in five different ways, then name the kind of diffusion from a map or a story.',
    render: function (root) {
      var list = [['explore', '▶ Watch it spread'], ['chal', '🎯 Challenge']];
      function go(m) {
        root.innerHTML = '<div class="modebar">' + list.map(function (x) { return '<button class="mode' + (x[0] === m ? ' on' : '') + '" type="button" data-m="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="lab-body"></div>';
        $$(root, '.modebar .mode').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-m')); }; });
        if (m === 'explore') explore($(root, '.lab-body')); else challenge($(root, '.lab-body'));
      }
      go('explore');
    }
  };
  HG.labOrder.push('diffusion');
  HG.diffusionPlan = plan;   // for the checks
})();
