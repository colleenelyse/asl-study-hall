/* asl.cool/aphg — 2026-12-16: Law of the Sea lab (Unit 4, topic 4.5). Three maps drawn to scale: move one ship through the zones,
   bring two coasts closer together (median line), and add a tiny island. Then an 8-question challenge.
   Zones: territorial sea to 12 nautical miles, contiguous zone to 24, EEZ to 200 (it includes the contiguous zone), then high seas.
   Countries are made up. Nothing is sent anywhere. */
(function () {
  window.HG = window.HG || {}; HG.labs = HG.labs || {}; HG.labOrder = HG.labOrder || [];
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); }
  function ui() { return HG.ui; }
  function say(t) { return ui().sayBtn(t); }
  var K = { A: '#b98a4a', B: '#7d9a52', ts: '#f2668b', cz: '#f5c537', ez: '#2f7fc4', ez2: '#7a5bd0', hs: '#14305a', txt: '#ffffff', ink: '#0f1126' };
  function comma(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function rect(x, y, w, h, f, extra) { return w <= 0 ? '' : '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x.toFixed(1) + '" y="' + y + '" fill="' + (o.c || K.txt) + '" font-size="' + (o.s || 14) + '" font-weight="' + (o.w || 700) + '" text-anchor="' + (o.a || 'middle') + '">' + s + '</text>'; }
  function svg(W, H, lab, out) { return '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + lab + '" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif"><rect width="' + W + '" height="' + H + '" fill="' + K.hs + '"/>' + out + '</svg>'; }
  function legend(list) { return '<div class="small" style="display:flex;flex-wrap:wrap;gap:4px 14px;margin:6px 0">' + list.map(function (l) { return '<span><span aria-hidden="true" style="display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid #8b91b8;vertical-align:-2px;margin-right:5px;background:' + l[0] + '"></span>' + l[1] + '</span>'; }).join('') + '</div>'; }
  var LEG = [[K.ts, 'Territorial sea (0 to 12)'], [K.cz, 'Contiguous zone (12 to 24)'], [K.ez, 'Exclusive economic zone, or EEZ (to 200)'], [K.hs, 'High seas (past 200)']];
  function zone(d) { return d <= 12 ? 0 : d <= 24 ? 1 : d <= 200 ? 2 : 3; }
  var Z = [
    { n: 'Territorial sea', r: '0 to 12 nautical miles', t: 'Country A has full sovereignty here, almost like on land. Foreign ships may still pass through peacefully (innocent passage).', can: [1, 1, 1] },
    { n: 'Contiguous zone', r: '12 to 24 nautical miles', t: 'Country A can stop ships to enforce its customs, immigration, tax, and sanitation laws. The EEZ’s resource rights apply here too.', can: [0, 1, 1] },
    { n: 'Exclusive economic zone (EEZ)', r: 'out to 200 nautical miles', t: 'Country A controls the resources, such as fish, oil, gas, and wind energy. It does not own the water, so any ship may sail through.', can: [0, 0, 1] },
    { n: 'High seas', r: 'past 200 nautical miles', t: 'No country controls this water. It is open to ships from every country.', can: [0, 0, 0] }
  ];
  var CAN = ['Apply all of its laws', 'Enforce customs and immigration laws', 'Control fishing, oil, and gas'];

  /* one coast, 2.2 px for each nautical mile */
  function shipMap(d, hide) {
    var W = 640, H = 230, x0 = 70, s = 2.2, X = function (n) { return x0 + n * s; }, sx = X(d), y = 108;
    var o = rect(X(0), 0, 12 * s, 180, K.ts) + rect(X(12), 0, 12 * s, 180, K.cz) + rect(X(24), 0, 176 * s, 180, K.ez) + rect(0, 0, x0, 180, K.A) + txt(x0 / 2, 84, 'Country', { s: 14 }) + txt(x0 / 2, 102, 'A', { s: 18, w: 800 });
    if (!hide) o += txt(X(112), 30, 'EEZ', { s: 17, w: 800 }) + txt(X(229), 30, 'High seas', { s: 15 });
    o += rect(0, 180, W, 50, K.ink);
    [0, 12, 24, 50, 100, 150, 200, 250].forEach(function (n) { if (hide && (n === 12 || n === 24)) return; o += '<line x1="' + X(n) + '" y1="180" x2="' + X(n) + '" y2="187" stroke="#aab0d6" stroke-width="2"/>' + txt(X(n), 203, n, { s: 13, c: '#d6d9f2' }); });
    o += txt(X(125), 222, 'Nautical miles from the coast (drawn to scale)', { s: 13, c: '#aab0d6', w: 600 });
    o += '<line x1="' + sx.toFixed(1) + '" y1="' + (y + 18) + '" x2="' + sx.toFixed(1) + '" y2="180" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><g transform="translate(' + sx.toFixed(1) + ' ' + y + ')" stroke="#0f1126" stroke-width="1.5"><path d="M-17 4H17L11 17H-11Z" fill="#fff"/><rect x="-7" y="-7" width="13" height="11" fill="#ff9f43"/><path d="M-1 -7V-19" stroke="#fff" stroke-width="2.5"/></g>';
    return svg(W, H, 'Map to scale: a ship ' + d + ' nautical miles from the coast of Country A', o);
  }
  /* two coasts, 1.1 px for each nautical mile, centered */
  function coasts(D) {
    var ez = Math.min(200, D / 2), ts = Math.min(12, D / 2), cz = Math.min(24, D / 2);
    return { ez: ez, ts: ts, cz: cz, gap: Math.max(0, D - 400) };
  }
  function coastMap(D) {
    var W = 640, H = 200, s = 1.1, a = W / 2 - D * s / 2, b = W / 2 + D * s / 2, c = coasts(D), h = 160, o = '';
    o += rect(a, 0, c.ez * s, h, K.ez) + rect(b - c.ez * s, 0, c.ez * s, h, K.ez2) + rect(a, 0, c.cz * s, h, K.cz) + rect(b - c.cz * s, 0, c.cz * s, h, K.cz) + rect(a, 0, c.ts * s, h, K.ts) + rect(b - c.ts * s, 0, c.ts * s, h, K.ts);
    o += rect(0, 0, a, h, K.A) + rect(b, 0, W - b, h, K.B) + txt(a / 2, 86, a < 60 ? 'A' : 'Country A', { s: 15, w: 800 }) + txt((W + b) / 2, 86, a < 60 ? 'B' : 'Country B', { s: 15, w: 800 });
    if (D < 400) o += '<line x1="320" y1="0" x2="320" y2="' + h + '" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/>';
    o += rect(0, h, W, 40, K.ink) + '<path d="M' + a.toFixed(1) + ' ' + (h + 9) + 'H' + b.toFixed(1) + 'M' + a.toFixed(1) + ' ' + (h + 4) + 'v10M' + b.toFixed(1) + ' ' + (h + 4) + 'v10" stroke="#aab0d6" stroke-width="2" fill="none"/>' + txt(320, h + 30, D + ' nautical miles apart (drawn to scale)', { s: 14, c: '#d6d9f2' });
    return svg(W, H, 'Two coasts ' + D + ' nautical miles apart. Each EEZ reaches ' + c.ez + ' nautical miles.', o);
  }
  /* extra EEZ area: the part of the island's 200-mile circle beyond the coast's own 200-mile band (straight coast) */
  function islandGain(D) {
    var R = 200, c = 200 - D; if (c <= -R) return Math.PI * R * R;
    return R * R * Math.acos(c / R) - c * Math.sqrt(R * R - c * c);
  }
  function islandMap(D, rock) {
    var W = 600, H = 330, s = 0.75, x0 = 60, ix = x0 + D * s, y = 150, r = rock ? 12 * s : 200 * s;
    var o = '<circle cx="' + ix + '" cy="' + y + '" r="' + r + '" fill="' + (rock ? K.ts : '#3fb6a8') + '"/>' + rect(x0, 0, 200 * s, 300, K.ez) + (rock ? '<circle cx="' + ix + '" cy="' + y + '" r="' + r + '" fill="' + K.ts + '"/>' : '') +
      rect(0, 0, x0, 300, K.A) + txt(x0 / 2, 146, 'A', { s: 20, w: 800 }) + '<circle cx="' + ix + '" cy="' + y + '" r="4" fill="#ffe08a" stroke="#0f1126"/>' + txt(ix, y - 14, rock ? 'Rock' : 'Island', { s: 14, w: 800 });
    o += rect(0, 300, W, 30, K.ink) + '<path d="M' + x0 + ' 310h' + 100 * s + 'm0 -5v10M' + x0 + ' 305v10" stroke="#d6d9f2" stroke-width="2" fill="none"/>' + txt(x0 + 100 * s + 10, 315, '100 nautical miles', { s: 13, a: 'start', c: '#d6d9f2' });
    return svg(W, H, (rock ? 'A bare rock ' : 'An island ') + D + ' nautical miles from Country A, seen from above', o);
  }

  // ---------- the three maps ----------
  function ship(host) {
    var d = 60;
    host.innerHTML = '<p class="lead">Move the ship away from the coast. What can Country A do at each distance? ' + say('Move the ship away from the coast. What can Country A do at each distance?') + '</p>' +
      '<div class="labgrid"><div><div class="gwrap" id="sam"></div>' + legend(LEG) + '<label class="lab-sl" for="sad">🚢 Distance from the coast: <span class="lab-val" id="sav"></span></label><input class="slider" type="range" id="sad" min="1" max="250" step="1" value="60">' +
      '<div class="chips" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' + [6, 18, 110, 230].map(function (n) { return '<button class="chipbtn" type="button" data-n="' + n + '">' + n + ' miles</button>'; }).join('') + '</div></div><div id="sai"></div></div>' +
      '<p class="small">A nautical mile is a little longer than a regular mile. The EEZ is measured from the coast, so it includes the contiguous zone. Some countries can also claim seabed rights past 200 miles.</p>';
    function draw() {
      var z = Z[zone(d)];
      $(host, '#sam').innerHTML = shipMap(d); $(host, '#sav').textContent = d + ' nautical mile' + (d === 1 ? '' : 's'); $(host, '#sad').value = d; $(host, '#sad').setAttribute('aria-valuetext', d + ' nautical miles, ' + z.n);
      $(host, '#sai').innerHTML = '<div class="lab-stage">' + z.n + ' <span>' + z.r + '</span></div><p class="lab-big">' + z.t + '</p><div class="lab-sec">Can Country A…</div><ul class="lab-ul" style="list-style:none;padding-left:0">' +
        CAN.map(function (c, i) { return '<li>' + (z.can[i] ? '✅ Yes: ' : '❌ No: ') + c.charAt(0).toLowerCase() + c.slice(1) + '</li>'; }).join('') + '</ul>';
    }
    $(host, '#sad').oninput = function () { d = +this.value; draw(); };
    $$(host, '.chipbtn').forEach(function (b) { b.onclick = function () { d = +b.getAttribute('data-n'); draw(); }; });
    draw();
  }
  function two(host) {
    var D = 460;
    host.innerHTML = '<p class="lead">Bring the two coasts closer together. What happens when there is no room for two full EEZs? ' + say('Bring the two coasts closer together. What happens when there is no room for two full E E Zs?') + '</p>' +
      '<div class="gwrap" id="sbm"></div>' + legend([[K.ez, 'Country A’s EEZ'], [K.ez2, 'Country B’s EEZ'], [K.ts, 'Territorial seas'], [K.cz, 'Contiguous zones'], [K.hs, 'High seas']]) +
      '<label class="lab-sl" for="sbd">↔️ Distance between the coasts: <span class="lab-val" id="sbv"></span></label><input class="slider" type="range" id="sbd" min="20" max="500" step="10" value="460"><div class="lab-stage" id="sbs"></div><p class="lab-big" id="sbt"></p>';
    function draw() {
      var c = coasts(D); $(host, '#sbm').innerHTML = coastMap(D); $(host, '#sbv').textContent = D + ' nautical miles'; $(host, '#sbd').setAttribute('aria-valuetext', D + ' nautical miles');
      $(host, '#sbs').innerHTML = 'Each EEZ reaches ' + c.ez + ' <span>nautical miles</span>';
      $(host, '#sbt').textContent = c.gap ? 'There is room for two full 200-mile EEZs, with ' + c.gap + ' nautical miles of high seas between them.' : D === 400 ? 'The two full EEZs just touch. There are no high seas left between them.' :
        D <= 24 ? 'The coasts are so close that even the territorial seas meet. The usual answer is a median line, halfway between the coasts.' : 'The two EEZs would overlap, so the usual answer is a median line (the dashed line), halfway between the coasts. The United States and Cuba share narrow water like this.';
    }
    $(host, '#sbd').oninput = function () { D = +this.value; draw(); };
    draw();
  }
  function island(host) {
    var D = 300, rock = false;
    host.innerHTML = '<p class="lead">Country A owns one tiny island. How much ocean does it add? ' + say('Country A owns one tiny island. How much ocean does it add?') + '</p>' +
      '<div class="labgrid"><div><div class="gwrap" id="scm"></div>' + legend([[K.ez, 'EEZ from the coast'], ['#3fb6a8', 'EEZ added by the island'], [K.ts, 'Territorial sea around a rock'], [K.hs, 'High seas']]) + '</div><div>' +
      '<label class="lab-sl" for="scd">🏝️ Distance from the coast: <span class="lab-val" id="scv"></span></label><input class="slider" type="range" id="scd" min="100" max="450" step="10" value="300">' +
      '<div class="modebar" style="margin-top:10px"><button class="mode" type="button" data-r="0">🏝️ People could live there</button><button class="mode" type="button" data-r="1">🪨 Just a bare rock</button></div><div class="lab-stage" id="scs"></div><p class="lab-big" id="sct"></p></div></div>';
    function draw() {
      $(host, '#scm').innerHTML = islandMap(D, rock); $(host, '#scv').textContent = D + ' nautical miles'; $(host, '#scd').setAttribute('aria-valuetext', D + ' nautical miles');
      $$(host, '[data-r]').forEach(function (b) { var on = (b.getAttribute('data-r') === '1') === rock; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      var g = Math.round(islandGain(D) / 1000) * 1000;
      $(host, '#scs').innerHTML = rock ? 'No EEZ <span>from a bare rock</span>' : 'About ' + comma(g) + ' <span>more square nautical miles of EEZ</span>';
      $(host, '#sct').textContent = rock ? 'Under the Law of the Sea, a rock where people could not live gets a territorial sea but no EEZ. That is why countries argue about whether a place is an island or a rock.' :
        'The farther out the island is, the more new ocean it adds, up to a full circle (from 400 miles out). Country A controls the fish, oil, and gas there. This is one reason countries argue over tiny islands, as in the South China Sea.';
    }
    $(host, '#scd').oninput = function () { D = +this.value; draw(); };
    $$(host, '[data-r]').forEach(function (b) { b.onclick = function () { rock = b.getAttribute('data-r') === '1'; draw(); }; });
    draw();
  }

  // ---------- challenge ----------

  function rnd(a, b, st) { return a + st * Math.floor(Math.random() * ((b - a) / st + 1)); }
  var WZ = ['The territorial sea ends 12 nautical miles from the coast.', 'The contiguous zone ends 24 nautical miles from the coast.', 'The EEZ ends 200 nautical miles from the coast.', 'The high seas begin past 200 nautical miles.', 'Internal waters, such as rivers and bays, are on the land side of the coastline the zones are measured from.'];
  var NZ = ['Territorial sea', 'Contiguous zone', 'Exclusive economic zone (EEZ)', 'High seas', 'Internal waters'];
  function qZone(d) {
    var z = zone(d), ord = [z].concat([0, 1, 2, 3, 4].filter(function (i) { return i !== z; }));
    return { vis: shipMap(d, true).replace(/fill="#(f2668b|f5c537|2f7fc4)"/g, 'fill="#1d4f8a"').replace('fill="' + K.hs + '"', 'fill="#1d4f8a"'), q: 'This ship is ' + d + ' nautical miles from Country A. Which zone is it in?', c: ord.map(function (i) { return NZ[i]; }),
      w: ord.map(function (i, k) { return k === 0 ? ['Anything up to 12 nautical miles from the coast is territorial sea.', '', 'It is more than 24 and less than 200 nautical miles out, so only the EEZ fits.', 'It is past 200 nautical miles, so it is outside every country’s zone.'][z] : WZ[i]; }) };
  }
  function qMedian() {
    var D = rnd(220, 380, 20);
    return { vis: '', q: 'Two countries face each other across ' + D + ' nautical miles of water. If they use the median line principle, how far does each country’s EEZ reach?',
      c: [D / 2 + ' nautical miles', '200 nautical miles', D + ' nautical miles', '12 nautical miles', 'Neither country gets an EEZ'],
      w: ['The median line is halfway: ' + D + ' ÷ 2 = ' + D / 2 + '.', 'Two 200-mile zones need 400 nautical miles, and there are only ' + D + '.', 'That would reach all the way to the other country’s coast.', 'That is the territorial sea.', 'Both countries get one. They split the water between them.'] };
  }
  function qGap() {
    var D = rnd(420, 500, 20), g = D - 400;
    return { vis: '', q: 'Two coasts are ' + D + ' nautical miles apart. How wide is the strip of high seas between the two full EEZs?',
      c: [g + ' nautical miles', D - 200 + ' nautical miles', D / 2 + ' nautical miles', D - 24 + ' nautical miles', 'There are no high seas between them'],
      w: ['Each EEZ takes 200: ' + D + ' − 200 − 200 = ' + g + '.', 'That subtracts only one country’s EEZ.', 'That is the halfway point, not what is left over.', 'That subtracts only the two territorial seas.', 'There would be none if the coasts were 400 nautical miles apart or less.'] };
  }
  var FIXED = [
    { q: 'A ship suspected of smuggling is 18 nautical miles from Country A and heading for its port. Which zone lets Country A stop it to enforce customs laws?', c: ['The contiguous zone', 'The territorial sea', 'The exclusive economic zone (EEZ)', 'The high seas', 'None, because the ship is past 12 nautical miles'],
      w: ['From 12 to 24 nautical miles, a country can enforce its customs, immigration, tax, and sanitation laws.', 'The territorial sea ends at 12 nautical miles, and the ship is at 18.', 'The EEZ is about resources such as fish and oil, not customs.', 'The high seas begin past 200 nautical miles.', 'The contiguous zone gives some law-enforcement power out to 24.'] },
    { q: 'A cargo ship from Country B sails straight through Country A’s territorial sea without stopping or causing trouble. Is this allowed?', c: ['Yes, this is innocent passage', 'Yes, because no country controls the territorial sea', 'No, foreign ships may never enter the territorial sea', 'No, cargo ships may sail only on the high seas', 'Only if the two countries share a median line'],
      w: ['Ships from any country may pass through peacefully.', 'Country A has full sovereignty there. Peaceful passage is the exception.', 'They may pass through peacefully, but they may not fish or stay without permission.', 'Ships may sail through every one of these zones.', 'A median line divides the water between two coasts. It does not decide who may sail.'] },
    { q: 'Country B’s fishing boats want to fish 90 nautical miles off Country A’s coast. What does the Law of the Sea say?', c: ['They need Country A’s permission, because this is its EEZ', 'They may fish freely, because this is the high seas', 'They may not even sail there', 'They may fish freely, because it is past 12 nautical miles', 'They may fish if they pay customs at the nearest port'],
      w: ['Out to 200 nautical miles, the coastal country controls the fishing.', 'The high seas begin past 200 nautical miles.', 'They may sail through. The limit is on using the resources.', 'Full sovereignty ends at 12, but resource rights go out to 200.', 'Customs laws are about goods entering a country, not the right to fish.'] },
    { q: 'Why might a country fight hard to keep a tiny island far from its coast?', c: ['The island can add a large EEZ with fish, oil, and gas', 'The island turns the country into a nation-state', 'The island makes its own territorial sea 200 nautical miles wide', 'The island stops other ships from using the high seas', 'The island moves the median line to the other country’s coast'],
      w: ['If people could live there, the island can have its own EEZ, reaching up to 200 nautical miles in every direction.', 'A nation-state is about one people having its own country.', 'An island’s territorial sea is 12 nautical miles, like any other coast.', 'No country can close the high seas.', 'A median line runs about halfway between two coasts.'] },
    { q: 'Country A wants to build wind turbines 60 nautical miles from its coast. Which zone gives it that right?', c: ['The exclusive economic zone (EEZ)', 'The territorial sea', 'The contiguous zone', 'The high seas', 'Internal waters'],
      w: ['The EEZ covers energy from the wind and water as well as fish, oil, and gas.', 'The territorial sea ends at 12 nautical miles.', 'The contiguous zone ends at 24, and it is about enforcing laws.', 'The high seas begin past 200 nautical miles.', 'Internal waters are rivers, bays, and harbors, not open ocean.'] }
  ];
  function gens() {
    return [function () { return qZone(rnd(3, 10, 1)); }, function () { return qZone(rnd(60, 180, 10)); }, function () { return qZone(rnd(215, 245, 5)); }, qMedian, qGap].concat(FIXED.map(function (f) { return function () { return f; }; }));
  }
  function challenge(host) {
    var n = 8, order, i, score;
    function start() { order = ui().shuffle(gens()).slice(0, n); i = 0; score = 0; stepQ(); }
    function stepQ() {
      var x = order[i]();
      host.innerHTML = '<div class="lab-prog"><b>🎯 Challenge</b> · Question ' + (i + 1) + ' of ' + n + ' · ' + score + ' right so far</div>' +
        (x.vis ? '<div class="gwrap lab-qv">' + x.vis + '</div>' : '') + '<div class="lab-q"></div><div class="actions lab-nx" style="display:none"><button class="btn primary" type="button">' + (i + 1 < n ? 'Next question →' : 'See my score') + '</button></div>';
      ui().mc($(host, '.lab-q'), x, function (ok) {
        if (ok) score++; if (ui().tally) ui().tally('lab-sea', ok);
        var nx = $(host, '.lab-nx'); nx.style.display = ''; $(nx, 'button').onclick = function () { i++; if (i < n) stepQ(); else end(); };
      });
    }
    function end() {
      var msg = score === n ? 'Perfect! You know who controls what at sea.' : score >= n - 2 ? 'Great work. Read the explanation for any you missed.' : 'Go back to the ship, visit each zone again, and then start a new challenge.';
      host.innerHTML = '<div class="msg ' + (score >= n - 2 ? 'good' : 'info') + '"><b>You got ' + score + ' of ' + n + ' right.</b> ' + msg + ' ' + say('You got ' + score + ' of ' + n + ' right. ' + msg) + '</div><div class="actions"><button class="btn primary" type="button">🔁 New challenge</button></div>';
      $(host, '.btn').onclick = start;
    }
    start();
  }

  HG.labs.sea = { name: 'Law of the Sea lab', unit: 4, icon: '⚓',
    blurb: 'Move a ship through the ocean zones, bring two coasts together, and see how much ocean a tiny island can add. Then take the challenge.',
    render: function (root) {
      var list = [['ship', '🚢 Move the ship', ship], ['two', '↔️ Two coasts', two], ['island', '🏝️ Tiny island', island], ['chal', '🎯 Challenge', challenge]];
      function go(m) {
        root.innerHTML = '<div class="modebar">' + list.map(function (x) { return '<button class="mode' + (x[0] === m ? ' on' : '') + '" type="button" data-m="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="lab-body"></div>';
        $$(root, '.modebar .mode').forEach(function (b) { if (b.hasAttribute('data-m')) b.onclick = function () { go(b.getAttribute('data-m')); }; });
        list.filter(function (x) { return x[0] === m; })[0][2]($(root, '.lab-body'));
      }
      go('ship');
    }
  };
  HG.labOrder.push('sea');
  HG.seaCheck = { zone: zone, coasts: coasts, gain: islandGain, gens: gens };   // for the checks
})();
