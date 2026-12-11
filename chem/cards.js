/* asl.cool/chem: Unit 1 flashcards (2026-12-09, from this year's Chem Prep Unit 1 list "Element names & symbols; lab equipment").
   #/elcards  Element names & symbols: symbol on the front, name on the back (or the other way). Decks: first 20, or all.
   #/labcards Lab equipment: our own drawing on the front, the name and what it is for on the back (or name → picture).
   Same card engine look as the polyatomic ion flashcards (C.ION_CSS from polycards.js). Known cards are saved in this browser only. */
(function () {
  'use strict';
  var C = window.Chem;

  /* ---------- the card engine ---------- */
  function deckPage(stage, cfg) {
    var st = { deck: cfg.decks[0][0], dir: cfg.dirs[0][0], known: {} };
    try { var sv = JSON.parse(localStorage.getItem(cfg.key) || '{}'); if (sv.deck) st.deck = sv.deck; if (sv.dir) st.dir = sv.dir; if (sv.known) st.known = sv.known; } catch (e) {}
    function save() { try { localStorage.setItem(cfg.key, JSON.stringify(st)); } catch (e) {} }
    function deck() { var f = cfg.decks.filter(function (d) { return d[0] === st.deck; })[0] || cfg.decks[0]; return cfg.items.filter(f[2]).filter(function (x) { return !C.qOff(cfg.qkey(x)); }); } /* per-question switch (2026-12-11): cards a teacher hid are left out */
    var queue = [], cur = null, flipped = false;
    function fresh() { var d = deck(), left = d.filter(function (x) { return !st.known[x.id]; }); queue = C.shuffle(left.length ? left : d); }
    function chips(g, list) { return '<div class="chips" data-g="' + g + '">' + list.map(function (m) { return '<button class="chipbtn' + (st[g] === m[0] ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>'; }
    function draw() {
      var d = deck(), nk = d.filter(function (x) { return st.known[x.id]; }).length;
      if (!d.length) {
        stage.innerHTML = '<div class="card"><a class="back" href="#/unit/' + cfg.unit + '">↩ Return to Unit ' + cfg.unit + '</a><h2 style="margin:6px 0 2px">' + cfg.title + '</h2><div class="ion-top">' + chips('deck', cfg.decks.map(function (x) { return [x[0], x[1]]; })) + '</div><p>No cards in this deck are on right now.</p></div>';
        stage.querySelectorAll('.chips[data-g] .chipbtn').forEach(function (b) { b.onclick = function () { st.deck = b.dataset.v; save(); fresh(); draw(); }; });
        return;
      }
      if (!queue.length) fresh();
      cur = queue[0]; flipped = false;
      stage.innerHTML = C.ION_CSS + '<style>.ion-card.tall{height:300px}.ion-face svg{display:block}.cd-use{font-size:17px;margin-top:8px;max-width:430px;line-height:1.35}' +
        '.cd-tile{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:150px;height:150px;border-radius:18px;border:3px solid var(--purple);background:var(--card2)}' +
        '.cd-tile i{font-style:normal;font-size:20px;color:var(--mute);font-weight:800}.cd-tile b{font-size:76px;line-height:1}' +
        '@media (max-width:520px){.ion-card.tall{height:270px}.cd-tile{width:120px;height:120px}.cd-tile b{font-size:60px}}</style>' +
        '<div class="card"><a class="back" href="#/unit/' + cfg.unit + '">↩ Return to Unit ' + cfg.unit + '</a><h2 style="margin:6px 0 2px">' + cfg.title + '</h2>' +
        '<p class="lead" style="margin:0">' + cfg.lead + '</p><div class="ion-top">' + chips('deck', cfg.decks.map(function (x) { return [x[0], x[1] + ' (' + cfg.items.filter(x[2]).length + ')']; })) + chips('dir', cfg.dirs) + '</div>' +
        (nk === d.length ? '<p style="text-align:center;font-size:18px;color:var(--green);font-weight:800;margin:0 0 8px">🎉 You know all ' + d.length + '! Keep going to review, or start over.</p>' : '') +
        '<div class="ion-scene"><div class="ion-card' + (cfg.tall ? ' tall' : '') + '" tabindex="0" role="button" aria-label="Flashcard. Tap to flip."><div class="ion-face">' + cfg.front(cur, st.dir) + '<div class="ion-tap">Say it, then tap to flip</div></div>' +
        '<div class="ion-face back">' + cfg.back(cur, st.dir) + '</div></div></div>' + C.qBtn(cfg.qkey(cur), 'Unit ' + cfg.unit + ' flashcard') +
        '<div class="ion-btns"><button class="btn ion-no">↻ Not yet</button><button class="btn ion-yes">✓ Got it</button></div>' +
        '<div class="ion-bar"><i style="width:' + Math.round(nk / d.length * 100) + '%"></i></div><div class="ion-count">' + nk + ' of ' + d.length + ' known · <a href="#" data-reset="1">start over</a></div></div>' +
        '<details class="card help"><summary>See the whole list</summary><div class="ion-list">' + d.map(function (x) { return '<div class="' + (st.known[x.id] ? 'k' : '') + '">' + cfg.row(x) + '</div>'; }).join('') + '</div>' +
        (cfg.note ? '<p class="labnote" style="margin-top:10px">' + cfg.note + '</p>' : '') + '</details>';
      var card = stage.querySelector('.ion-card');
      function flip() { flipped = !flipped; card.classList.toggle('flip', flipped); }
      card.onclick = flip;
      card.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
      stage.querySelector('.ion-yes').onclick = function () { st.known[cur.id] = 1; save(); queue.shift(); draw(); };
      stage.querySelector('.ion-no').onclick = function () { delete st.known[cur.id]; save(); queue.shift(); queue.splice(Math.min(3, queue.length), 0, cur); draw(); };
      stage.querySelector('[data-reset]').onclick = function (e) { e.preventDefault(); deck().forEach(function (x) { delete st.known[x.id]; }); save(); fresh(); draw(); };
      stage.querySelectorAll('.chips[data-g] .chipbtn').forEach(function (b) {
        b.onclick = function () { st[b.parentNode.dataset.g] = b.dataset.v; save(); if (b.parentNode.dataset.g === 'deck') fresh(); draw(); };
      });
    }
    fresh(); draw();
  }
  C.knownCount = function (key) { try { var k = JSON.parse(localStorage.getItem(key) || '{}').known || {}; return Object.keys(k).length; } catch (e) { return 0; } };

  /* ---------- element names & symbols ---------- */
  var LAT = ' comes from the Latin name ';
  /* [symbol, name, atomic number, tip] (first 20 = the Prep deck) */
  var EL = [
    ['H', 'hydrogen', 1, 'The first and lightest element.'], ['He', 'helium', 2, 'The gas in party balloons. A noble gas.'],
    ['Li', 'lithium', 3, 'Li, not L. Phone batteries use it.'], ['Be', 'beryllium', 4, 'Be, not B (B is boron).'],
    ['B', 'boron', 5, 'Just B. Be is beryllium.'], ['C', 'carbon', 6, 'Just C. Watch out: Ca, Cl, Co and Cu are different elements.'],
    ['N', 'nitrogen', 7, 'Just N. Most of the air you breathe.'], ['O', 'oxygen', 8, 'Just O.'],
    ['F', 'fluorine', 9, 'Spelled flu-OR-ine. The most electronegative element.'], ['Ne', 'neon', 10, 'Neon signs. A noble gas.'],
    ['Na', 'sodium', 11, 'Na' + LAT + '<i>natrium</i>. It does NOT start with S!'], ['Mg', 'magnesium', 12, 'Mg = magnesium. Mn is manganese.'],
    ['Al', 'aluminum', 13, 'Al, like aluminum foil.'], ['Si', 'silicon', 14, 'Si = silicon. S is sulfur, Sn is tin.'],
    ['P', 'phosphorus', 15, 'Just P, even though the name starts with “Ph”.'], ['S', 'sulfur', 16, 'Just S. Si is silicon.'],
    ['Cl', 'chlorine', 17, 'Cl: C and a lowercase L. A halogen.'], ['Ar', 'argon', 18, 'Ar. A noble gas.'],
    ['K', 'potassium', 19, 'K' + LAT + '<i>kalium</i>. It does NOT start with P!'], ['Ca', 'calcium', 20, 'Ca = calcium (bones and milk). C is carbon.'],
    ['Cr', 'chromium', 24, 'Cr, like shiny chrome.'], ['Mn', 'manganese', 25, 'Mn = manganese. Mg is magnesium.'],
    ['Fe', 'iron', 26, 'Fe' + LAT + '<i>ferrum</i>.'], ['Co', 'cobalt', 27, 'Co = cobalt. Cu is copper.'],
    ['Ni', 'nickel', 28, 'Ni, like the nickel coin.'], ['Cu', 'copper', 29, 'Cu' + LAT + '<i>cuprum</i>. Co is cobalt.'],
    ['Zn', 'zinc', 30, 'Zn: Z and n.'], ['Br', 'bromine', 35, 'Br. A halogen, and a liquid at room temperature.'],
    ['Rb', 'rubidium', 37, 'Rb. An alkali metal.'], ['Sr', 'strontium', 38, 'Sr. Makes red fireworks.'],
    ['Ag', 'silver', 47, 'Ag' + LAT + '<i>argentum</i>. NOT Si (silicon).'], ['Sn', 'tin', 50, 'Sn' + LAT + '<i>stannum</i>.'],
    ['I', 'iodine', 53, 'Just I. A halogen.'], ['Cs', 'cesium', 55, 'Cs. The most reactive metal on your table.'],
    ['Ba', 'barium', 56, 'Ba. An alkaline earth metal (Group 2).'], ['Au', 'gold', 79, 'Au' + LAT + '<i>aurum</i>. NOT Ag (that is silver).'],
    ['Hg', 'mercury', 80, 'Hg' + LAT + '<i>hydrargyrum</i> (“liquid silver”). A liquid metal.'], ['Pb', 'lead', 82, 'Pb' + LAT + '<i>plumbum</i> (that is where “plumber” comes from).'],
    ['U', 'uranium', 92, 'Just U. Nuclear power plants use it.']
  ].map(function (x) { return { id: x[0], s: x[0], n: x[1], z: x[2], tip: x[3] }; });
  function tile(x) { return '<div class="cd-tile"><i>' + x.z + '</i><b>' + x.s + '</b></div>'; }
  C.pageElCards = function (stage) {
    deckPage(stage, {
      key: 'aslcool-chem-elcards', qkey: function (x) { return x.s; }, unit: 1, title: '🔤 Element Names & Symbols',
      lead: 'Unit 1 asks you to know element names and symbols. A symbol is one capital letter, sometimes with one lowercase letter after it.',
      decks: [['p', 'First 20', function (x) { return x.z <= 20; }], ['a', 'All', function () { return true; }]],
      dirs: [['f', 'Symbol → name'], ['n', 'Name → symbol']],
      front: function (x, dir) { return dir === 'f' ? tile(x) : '<div class="ion-big nm">' + x.n + '</div>'; },
      back: function (x, dir) { return (dir === 'f' ? '<div class="ion-big nm">' + x.n + '</div>' : tile(x)) + '<div class="ion-tip">' + x.tip + '</div>'; },
      row: function (x) { return '<b>' + x.s + '</b><span>' + x.n + '</span>'; },
      note: 'Tricky ones come from Latin: Na sodium, K potassium, Fe iron, Cu copper, Ag silver, Sn tin, Au gold, Hg mercury, Pb lead.',
      items: EL
    });
  };
  C.EL_CARDS = EL;

  /* ---------- lab equipment (our own drawings, 120 × 120) ---------- */
  var GL = ' stroke="#9fd8ff" stroke-width="3" fill="rgba(159,216,255,.14)" stroke-linejoin="round"';
  var LQ = ' fill="#3b82f6" opacity=".6"';
  var MT = ' stroke="#aab4c0" stroke-width="5" fill="none" stroke-linecap="round"';
  var PO = ' fill="#f1f5f9" stroke="#94a3b8" stroke-width="2.5" stroke-linejoin="round"';
  function ticks(x1, x2, y0, y1, step) { var s = ''; for (var y = y0; y <= y1; y += step) s += '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y + '" y2="' + y + '" stroke="#e2e8f0" stroke-width="1.5"/>'; return s; }
  function gauze() {
    var s = '<polygon points="12,70 72,56 108,72 48,88" fill="#64748b" opacity=".35" stroke="#aab4c0" stroke-width="2"/>', i, t;
    for (i = 1; i < 6; i++) { t = i / 6;
      s += '<line x1="' + (12 + 60 * t) + '" y1="' + (70 - 14 * t) + '" x2="' + (48 + 60 * t) + '" y2="' + (88 - 16 * t) + '" stroke="#aab4c0" stroke-width="1"/>';
      s += '<line x1="' + (12 + 36 * t) + '" y1="' + (70 + 18 * t) + '" x2="' + (72 + 36 * t) + '" y2="' + (56 + 16 * t) + '" stroke="#aab4c0" stroke-width="1"/>'; }
    return s + '<ellipse cx="60" cy="72" rx="22" ry="7" fill="#e2e8f0"/>';
  }
  function tongs(jaw) {
    return '<path d="M16 102 Q44 78 66 60 Q84 44 98 26"' + MT + '/><path d="M30 110 Q50 82 66 60 Q80 42 106 38"' + MT + '/><circle cx="66" cy="60" r="4" fill="#64748b"/>' + jaw;
  }
  var LAB = [
    ['beaker', 'Beaker', 'Holds, mixes and heats liquids. Its marks are only rough guesses, so it does not measure exactly.',
      '<path d="M32 24 H88 V96 Q88 102 82 102 H38 Q32 102 32 96 Z M32 24 L25 19"' + GL + '/><path d="M35 60 H85 V95 Q85 99 81 99 H39 Q35 99 35 95Z"' + LQ + '/>' + ticks(70, 82, 38, 86, 12)],
    ['flask', 'Erlenmeyer flask', 'A cone-shaped flask. The narrow neck lets you swirl liquids without spilling.',
      '<path d="M51 14 H69 V44 L92 98 Q94 104 88 104 H32 Q26 104 28 98 L51 44 Z"' + GL + '/><path d="M38 76 H82 L90 97 Q91 101 87 101 H33 Q29 101 30 97 Z"' + LQ + '/>' + ticks(56, 64, 58, 70, 12)],
    ['cylinder', 'Graduated cylinder', 'Measures the volume of a liquid exactly. Read the bottom of the meniscus at eye level.',
      '<path d="M48 10 H72 V96 H48 Z"' + GL + '/><path d="M34 96 H86 V104 H34Z" fill="#9fd8ff" opacity=".5"/><path d="M50 50 Q60 58 70 50 V94 H50 Z"' + LQ + '/>' + ticks(50, 57, 18, 90, 8)],
    ['tube', 'Test tube', 'Holds a small amount of a chemical for mixing, heating or watching a reaction.',
      '<path d="M50 12 H70 V90 A10 10 0 0 1 50 90 Z"' + GL + '/><line x1="45" x2="75" y1="12" y2="12" stroke="#9fd8ff" stroke-width="4" stroke-linecap="round"/><path d="M53 62 H67 V90 A7 7 0 0 1 53 90Z" fill="#22c55e" opacity=".65"/>'],
    ['rack', 'Test tube rack', 'Holds test tubes standing up so they do not tip over.',
      [30, 53, 76].map(function (x, i) { return '<path d="M' + x + ' 30 H' + (x + 14) + ' V88 A7 7 0 0 1 ' + x + ' 88 Z"' + GL + '/><path d="M' + (x + 2) + ' 70 H' + (x + 12) + ' V88 A5 5 0 0 1 ' + (x + 2) + ' 88Z" fill="' + ['#ef4444', '#3b82f6', '#22c55e'][i] + '" opacity=".6"/>'; }).join('') +
      '<rect x="14" y="54" width="92" height="10" rx="2" fill="#b7791f"/><rect x="16" y="54" width="7" height="46" fill="#975a16"/><rect x="97" y="54" width="7" height="46" fill="#975a16"/><rect x="10" y="98" width="100" height="8" rx="2" fill="#b7791f"/>'],
    ['holder', 'Test tube holder', 'A clamp with a handle for holding a test tube while you heat it. Keeps your fingers away from the heat.',
      '<path d="M76 12 H90 V90 A7 7 0 0 1 76 90 Z"' + GL + '/><path d="M78 66 H88 V90 A5 5 0 0 1 78 90Z" fill="#f59e0b" opacity=".6"/><line x1="14" y1="106" x2="54" y2="64" stroke="#b7791f" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M54 64 L72 46"' + MT + '/><ellipse cx="83" cy="44" rx="12" ry="5"' + MT + '/>'],
    ['burner', 'Bunsen burner', 'Burns gas to make a hot flame for heating. The air holes change the flame; the hottest flame is blue.',
      '<path d="M60 6 Q74 24 69 40 H51 Q46 24 60 6Z" fill="#60a5fa" opacity=".7"><animate attributeName="d" dur=".7s" repeatCount="indefinite" values="M60 6 Q74 24 69 40 H51 Q46 24 60 6Z;M61 11 Q72 25 69 40 H51 Q47 25 61 11Z;M60 6 Q74 24 69 40 H51 Q46 24 60 6Z"/></path>' +
      '<path d="M60 18 Q66 30 63 40 H57 Q54 30 60 18Z" fill="#bfdbfe"/><rect x="52" y="40" width="16" height="58" fill="#94a3b8"/><rect x="50" y="78" width="20" height="8" fill="#475569"/><circle cx="60" cy="82" r="2" fill="#1e293b"/>' +
      '<path d="M28 106 H92 V98 Q60 90 28 98Z" fill="#64748b"/><path d="M92 102 Q106 102 112 116" stroke="#f59e0b" stroke-width="5" fill="none" stroke-linecap="round"/>'],
    ['ringstand', 'Ring stand and iron ring', 'A metal stand. The ring clamps on and holds a beaker, gauze or funnel above a burner.',
      '<rect x="18" y="100" width="76" height="8" rx="2" fill="#475569"/><rect x="28" y="8" width="6" height="94" fill="#94a3b8"/><path d="M34 56 H58"' + MT + '/><rect x="28" y="51" width="10" height="10" fill="#64748b"/><ellipse cx="78" cy="56" rx="20" ry="6"' + MT + '/>'],
    ['gauze', 'Wire gauze', 'A square of wire mesh that sits on the ring. It spreads the flame’s heat evenly under a beaker.', gauze()],
    ['crucible', 'Crucible and lid', 'A small porcelain cup that can be heated until it glows. Used to heat solids very hot.',
      '<path d="M36 52 H84 L76 98 Q75 102 70 102 H50 Q45 102 44 98Z"' + PO + '/><ellipse cx="60" cy="38" rx="28" ry="6"' + PO + '/><rect x="55" y="26" width="10" height="7" rx="2"' + PO + '/>'],
    ['ctongs', 'Crucible tongs', 'Long metal tongs with curved tips for picking up a hot crucible or its lid.',
      tongs('<path d="M98 26 Q106 22 104 32" stroke="#aab4c0" stroke-width="4" fill="none"/><path d="M106 38 Q112 44 104 46" stroke="#aab4c0" stroke-width="4" fill="none"/>')],
    ['evap', 'Evaporating dish', 'A shallow porcelain dish. Heat it to boil off the water and leave the solid behind.',
      '<path d="M16 52 H104 Q98 94 60 94 Q22 94 16 52Z"' + PO + '/><path d="M24 60 H96 Q90 86 60 86 Q30 86 24 60Z"' + LQ + '/><path d="M104 52 L110 48" stroke="#94a3b8" stroke-width="3"/>'],
    ['funnel', 'Funnel', 'Pours liquid into a narrow opening. With filter paper inside, it filters a solid out of a liquid.',
      '<path d="M18 20 H102 L67 62 V108 H53 V62 Z"' + GL + '/><path d="M28 24 H92 L60 60 Z" fill="#fff" opacity=".55"/>'],
    ['dropper', 'Dropper (pipet)', 'Adds a liquid a few drops at a time. Squeeze the bulb, then let go to pull liquid up.',
      '<ellipse cx="60" cy="24" rx="12" ry="15" fill="#a855f7"/><path d="M54 37 H66 V82 L61 98 H59 L54 82 Z"' + GL + '/><path d="M56 66 H64 V82 L60.5 94 H59.5 L56 82Z"' + LQ + '/>' +
      '<circle cx="60" cy="103" r="4"' + LQ + '><animate attributeName="cy" values="100;117" dur="1.3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="1.3s" repeatCount="indefinite"/></circle>'],
    ['thermo', 'Thermometer', 'Measures temperature, in °C in our lab. Never use it to stir.',
      '<rect x="54" y="8" width="12" height="94" rx="6"' + GL + '/><rect x="58" y="44" width="4" height="58" fill="#dc2626"><animate attributeName="y" values="62;40;62" dur="4s" repeatCount="indefinite"/><animate attributeName="height" values="40;62;40" dur="4s" repeatCount="indefinite"/></rect><circle cx="60" cy="104" r="11" fill="#dc2626"/>' + ticks(68, 76, 16, 88, 8)],
    ['balance', 'Electronic balance', 'Measures mass in grams. Zero it (tare) before you put anything on the pan.',
      '<rect x="14" y="66" width="92" height="36" rx="6" fill="#475569"/><rect x="24" y="54" width="72" height="9" rx="3" fill="#cbd5e1"/><rect x="58" y="62" width="4" height="5" fill="#94a3b8"/>' +
      '<rect x="24" y="74" width="54" height="18" rx="3" fill="#0f172a"/><text x="51" y="88" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="800" fill="#4ade80">12.50 g</text><circle cx="91" cy="83" r="6" fill="#22c55e"/>'],
    ['watch', 'Watch glass', 'A curved piece of glass. Covers a beaker or holds a small amount of a solid.',
      '<path d="M12 62 Q60 92 108 62 Q60 80 12 62Z"' + GL + '/><ellipse cx="60" cy="74" rx="12" ry="3" fill="#fff" opacity=".7"/>'],
    ['rod', 'Stirring rod', 'A glass rod for stirring a mixture.',
      '<line x1="24" y1="104" x2="96" y2="16" stroke="#9fd8ff" stroke-width="8" stroke-linecap="round"/><line x1="30" y1="96" x2="90" y2="22" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>'],
    ['scoop', 'Scoopula (spatula)', 'Scoops a solid chemical out of its jar. Never use your fingers.',
      '<line x1="18" y1="106" x2="72" y2="44" stroke="#aab4c0" stroke-width="6" stroke-linecap="round"/><path d="M72 44 Q84 22 100 16 Q98 32 80 50Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/><circle cx="90" cy="30" r="3" fill="#fff"/>'],
    ['goggles', 'Safety goggles', 'Protect your eyes from splashes. Wear them the whole time anyone is doing a lab.',
      '<path d="M18 58 Q6 60 4 74 M102 58 Q114 60 116 74" stroke="#334155" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="16" y="44" width="40" height="32" rx="13" fill="rgba(159,216,255,.3)" stroke="#f59e0b" stroke-width="5"/>' +
      '<rect x="64" y="44" width="40" height="32" rx="13" fill="rgba(159,216,255,.3)" stroke="#f59e0b" stroke-width="5"/><path d="M56 56 Q60 50 64 56" stroke="#f59e0b" stroke-width="5" fill="none"/><path d="M24 52 L34 48" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>'],
    ['wash', 'Wash bottle', 'A squeeze bottle of distilled water for rinsing glassware and adding water.',
      '<path d="M38 42 H82 V100 Q82 106 76 106 H44 Q38 106 38 100Z" fill="rgba(255,255,255,.8)" stroke="#cbd5e1" stroke-width="2"/><rect x="50" y="32" width="20" height="11" rx="2" fill="#3b82f6"/>' +
      '<path d="M60 32 V20 Q60 12 70 12 H88" stroke="#e2e8f0" stroke-width="4" fill="none"/><text x="60" y="80" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="800" fill="#2563eb">H₂O</text>' +
      '<circle cx="94" cy="12" r="2.5" fill="#60a5fa"><animate attributeName="cx" values="92;114" dur="1s" repeatCount="indefinite"/><animate attributeName="cy" values="12;22" dur="1s" repeatCount="indefinite"/></circle>'],
    ['btongs', 'Beaker tongs', 'Tongs with rubber-coated jaws that fit around a hot beaker.',
      tongs('<path d="M90 30 Q102 18 110 30" stroke="#22c55e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M98 40 Q112 40 110 52" stroke="#22c55e" stroke-width="7" fill="none" stroke-linecap="round"/>')],
    ['hotplate', 'Hot plate', 'Heats things with no flame. The plate stays hot after you turn it off.',
      '<rect x="16" y="70" width="88" height="30" rx="6" fill="#cbd5e1"/><rect x="22" y="62" width="76" height="10" rx="3" fill="#475569"><animate attributeName="fill" values="#475569;#b91c1c;#475569" dur="3s" repeatCount="indefinite"/></rect>' +
      '<circle cx="40" cy="86" r="7" fill="#334155"/><line x1="40" y1="86" x2="40" y2="80" stroke="#fff" stroke-width="2"/><circle cx="84" cy="86" r="3.5" fill="#ef4444"/>' +
      [44, 60, 76].map(function (x, i) { return '<path d="M' + x + ' 56 q-4 -8 0 -16 q4 -8 0 -16" stroke="#f87171" stroke-width="2.5" fill="none" opacity="0"><animate attributeName="opacity" values="0;.8;0" dur="3s" begin="' + (i * 0.3) + 's" repeatCount="indefinite"/></path>'; }).join('')],
    ['triangle', 'Clay triangle', 'Wire covered with clay tubes. It sits on the ring and holds a crucible over the flame.',
      '<path d="M60 28 L100 94 H20 Z" stroke="#78716c" stroke-width="2" fill="none"/><path d="M57 34 L30 88 M63 34 L90 88 M32 94 H88" stroke="#e7e5e4" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M20 94 L10 104 M100 94 L110 104 M60 28 V14" stroke="#78716c" stroke-width="2.5"/>']
  ].map(function (x) { return { id: x[0], n: x[1], use: x[2], svg: x[3] }; });
  function pic(x, px) { return '<svg viewBox="0 0 120 120" width="' + px + '" height="' + px + '" role="img" aria-label="' + x.n + '">' + x.svg + '</svg>'; }
  C.pageLabCards = function (stage) {
    deckPage(stage, {
      key: 'aslcool-chem-labcards', qkey: function (x) { return x.n; }, unit: 1, title: '🧪 Lab Equipment', tall: 1,
      lead: 'Know each piece of lab equipment by sight, its name and what it is for.',
      decks: [['a', 'All the equipment', function () { return true; }], ['h', 'Heating tools', function (x) { return /burner|ringstand|gauze|crucible|ctongs|btongs|holder|hotplate|triangle|evap/.test(x.id); }], ['g', 'Glass and measuring', function (x) { return /beaker|flask|cylinder|tube|funnel|dropper|thermo|balance|watch|rod|wash/.test(x.id); }]],
      dirs: [['f', 'Picture → name'], ['n', 'Name → picture']],
      front: function (x, dir) { return dir === 'f' ? pic(x, 170) : '<div class="ion-big nm">' + x.n + '</div>'; },
      back: function (x, dir) { return (dir === 'f' ? '<div class="ion-big nm" style="font-size:32px">' + x.n + '</div>' : pic(x, 140) + '<div class="ion-big nm" style="font-size:22px">' + x.n + '</div>') + '<div class="cd-use">' + x.use + '</div>'; },
      row: function (x) { return pic(x, 40) + '<span style="flex:1">' + x.n + '</span>'; },
      note: 'Measuring volume? A graduated cylinder is exact; a beaker is only a rough guess.',
      items: LAB
    });
  };
  C.LAB_CARDS = LAB;
})();
