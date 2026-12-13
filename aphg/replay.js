/* asl.cool/aphg — mistake replays (2026-12-12; Colleen asked for these on every study site, relayed by the Algebra 2 session).
   After a wrong answer, when the student's pick and the right answer are two parts of the SAME model (two DTM stages, two
   von Thünen rings, two kinds of diffusion, two map projections …), draw that model with the pick marked ✗ (pink) and the right
   answer ✓ (green), then list exactly what is different. Facts come only from the table below (checked by scratchpad/replaycheck.js).
   HG.replay(item, picked, right) → html or ''.  Uses the shared look from ../kit/mistake.js (KMIST.css) when it is loaded.
   Nothing is saved or sent. Reduced motion: everything shows at once. */
(function () {
  window.HG = window.HG || {};
  function plain(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/[’‘]/g, "'").toLowerCase(); }
  var NEG = /\b(not|except|least)\b/i;
  /* type: 'steps' (in order, left to right), 'rings' (center outward), 'set' (no order).
     Each item: n (name shown), re (matches a choice), f (one-sentence fact), a (attributes compared in "what is different"). */
  var M = [
    { id: 'dtm', name: 'Demographic Transition Model (DTM)', type: 'steps', bad: /pestilence|pandemic|degenerative|reemergence|re-emergence/, ctx: /demographic|dtm|birth rate|death rate|cbr|cdr|natural increase|population pyramid|growth rate/i, not: /epidemiolog|etm\b/i,
      keys: ['Birth rate', 'Death rate', 'Growth'], items: [
        { n: 'Stage 1: high stationary', re: /stage 1\b|stage one|high stationary/, f: 'Birth and death rates are both high, so the population barely grows. No country is in Stage 1 today.', a: ['High', 'High', 'Very slow'] },
        { n: 'Stage 2: early expanding', re: /stage 2\b|stage two|early expanding/, f: 'Death rates fall fast (better food, clean water, medicine) while birth rates stay high, so growth is the fastest.', a: ['High', 'Falling fast', 'Very fast'] },
        { n: 'Stage 3: late expanding', re: /stage 3\b|stage three|late expanding/, f: 'Birth rates start falling (cities, jobs for women, education, birth control) while death rates are already low; growth slows.', a: ['Falling', 'Low', 'Slowing'] },
        { n: 'Stage 4: low stationary', re: /stage 4\b|stage four|low stationary/, f: 'Birth and death rates are both low, so growth is slow or near zero.', a: ['Low', 'Low', 'Near zero'] },
        { n: 'Stage 5: declining', re: /stage 5\b|stage five|declining/, f: 'Birth rates fall below death rates, so the population shrinks without immigration.', a: ['Very low', 'Low, rising a little', 'Shrinking'] }] },
    { id: 'etm', name: 'Epidemiologic Transition Model (ETM)', type: 'steps', bad: /stationary|expanding|declining/, ctx: /epidemiolog|etm\b|disease|cause[s]? of death|pandemic|life expectancy/i,
      keys: ['Main causes of death', 'Life expectancy'], items: [
        { n: 'Stage 1: pestilence and famine', re: /stage 1\b|stage one|pestilence|famine/, f: 'Infectious disease, famine, and parasites kill many people young.', a: ['Infectious disease and famine', 'Short'] },
        { n: 'Stage 2: receding pandemics', re: /stage 2\b|stage two|receding pandemic/, f: 'Better sanitation, food, and medicine cut deaths from infectious disease.', a: ['Infectious disease, now falling', 'Rising fast'] },
        { n: 'Stage 3: degenerative and human-created diseases', re: /stage 3\b|stage three|degenerative and human/, f: 'Chronic diseases of aging and lifestyle, like heart disease and cancer, become the main killers.', a: ['Heart disease and cancer', 'Long'] },
        { n: 'Stage 4: delayed degenerative diseases', re: /stage 4\b|stage four|delayed degenerative/, f: 'Medicine delays heart disease and cancer, so people live even longer.', a: ['Heart disease and cancer, later in life', 'Longest'] },
        { n: 'Stage 5: reemergence of infectious diseases', re: /stage 5\b|stage five|reemergence|re-emergence/, f: 'Infectious diseases return through drug resistance, poverty, and fast global travel.', a: ['Infectious disease returns', 'Can fall again'] }] },
    { id: 'rostow', name: 'Rostow’s stages of economic growth', type: 'steps', ctx: /rostow|take-off|takeoff|mass consumption|traditional society|stage/i,
      keys: ['Main economy'], items: [
        { n: '1. Traditional society', re: /traditional society/, f: 'Most people do subsistence farming with little technology.', a: ['Subsistence farming'] },
        { n: '2. Preconditions for take-off', re: /preconditions/, f: 'Investment in roads, schools, and a few commercial businesses begins.', a: ['Building infrastructure and skills'] },
        { n: '3. Take-off', re: /^take-?off\b|^the take-?off|\btake-?off stage/, f: 'A few leading industries, often textiles, grow quickly, and manufacturing takes off.', a: ['A few fast-growing industries'] },
        { n: '4. Drive to maturity', re: /drive to maturity/, f: 'Technology spreads to many industries, and the economy becomes diverse.', a: ['Many varied industries'] },
        { n: '5. High mass consumption', re: /mass consumption/, f: 'Services lead, and most people can buy many consumer goods.', a: ['Services and consumer goods'] }] },
    { id: 'sectors', name: 'Economic sectors', type: 'steps', ctx: /sector|job|work|industr|employ|occupation|economic activit/i,
      keys: ['What workers do'], items: [
        { n: 'Primary', re: /^primary\b/, f: 'Takes raw materials from the earth: farming, fishing, forestry, and mining.', a: ['Take raw materials from nature'] },
        { n: 'Secondary', re: /^secondary\b/, f: 'Turns raw materials into products: manufacturing, processing, and construction.', a: ['Make or process goods'] },
        { n: 'Tertiary', re: /^tertiary\b/, f: 'Provides services to people and businesses: retail, transportation, health care, and restaurants.', a: ['Provide services'] },
        { n: 'Quaternary', re: /^quaternary\b/, f: 'Works with information and knowledge: research, data, finance, and education.', a: ['Handle information and knowledge'] },
        { n: 'Quinary', re: /^quinary\b/, f: 'Makes the highest-level decisions: top executives and government leaders.', a: ['Make top-level decisions'] }] },
    { id: 'vonthunen', name: 'Von Thünen’s model', type: 'rings', center: 'Market (city)', ctx: /th[uü]nen|\bring\b|rings/i,
      keys: ['Why it is there'], items: [
        { n: 'Ring 1: market gardening and dairy', re: /dairy|market garden|truck farm/, f: 'Fruit, vegetables, and milk spoil fast, so they are grown closest to the market, on the most expensive land.', a: ['Spoils fast, so it must be close'] },
        { n: 'Ring 2: forest', re: /forest|timber|wood|lumber/, f: 'Wood for fuel and building is heavy and costly to haul, so it grows near the city.', a: ['Heavy to haul, so it stays close'] },
        { n: 'Ring 3: grains and field crops', re: /grain|wheat|field crop|corn/, f: 'Grain is lighter and keeps well, so it can be grown farther out.', a: ['Keeps well and ships cheaply'] },
        { n: 'Ring 4: ranching', re: /ranch|livestock|grazing|cattle|animal/, f: 'Animals can walk to market, and ranching needs lots of cheap land, so it is the outer ring.', a: ['Needs lots of cheap land'] }] },
    { id: 'burgess', name: 'Burgess concentric zone model', type: 'rings', center: '', ctx: /burgess|concentric|zone/i,
      keys: ['Who or what is there'], items: [
        { n: 'Zone 1: central business district (CBD)', re: /central business district|\bcbd\b/, f: 'Offices, stores, and the highest land values, in the center.', a: ['Offices and stores'] },
        { n: 'Zone 2: zone of transition', re: /transition/, f: 'Factories and the oldest, cheapest housing, often the first home of new immigrants.', a: ['Factories and the poorest housing'] },
        { n: 'Zone 3: working-class homes', re: /working[- ]class|independent workers/, f: 'Homes of factory workers who moved out of the zone of transition.', a: ['Working-class families'] },
        { n: 'Zone 4: middle-class homes', re: /middle[- ]class|better residences/, f: 'Bigger homes for middle-class families.', a: ['Middle-class families'] },
        { n: 'Zone 5: commuter zone', re: /commuter/, f: 'Suburbs, where the wealthiest residents live and commute into the city.', a: ['Wealthy commuters'] }] },
    { id: 'wallerstein', name: 'Wallerstein’s world systems theory', type: 'rings', center: '', ctx: /wallerstein|world system|core|periphery/i,
      keys: ['Kind of economy'], items: [
        { n: 'Core', re: /^(the )?core\b|core countr/, f: 'Wealthy, high-wage, high-tech economies that control much of world trade.', a: ['High wages, high-tech, controls trade'] },
        { n: 'Semi-periphery', re: /semi-?periphery|semiperiphery/, f: 'Industrializing economies in between, with some wealth and some low-wage work.', a: ['A mix: industrializing'] },
        { n: 'Periphery', re: /^(the )?periphery\b|periphery countr/, f: 'Lower-wage economies that mostly export raw materials and cheap labor.', a: ['Low wages, raw materials'] }] },
    { id: 'diffusion', name: 'Types of diffusion', type: 'set', ctx: /diffus|spread/i,
      keys: ['How it spreads'], items: [
        { n: 'Contagious diffusion', re: /contagious/, f: 'Spreads person to person to nearby people, like a wave, no matter who they are.', a: ['Neighbor to neighbor, like a wave'] },
        { n: 'Hierarchical diffusion', re: /^hierarchical|^(a |an )?hierarchical diffusion/, f: 'Spreads first between the most important or connected people and places, like big cities, then down to others.', a: ['Big places or people first, then down'] },
        { n: 'Stimulus diffusion', re: /stimulus/, f: 'The basic idea spreads, but people change it to fit their own culture.', a: ['The idea spreads but gets changed'] },
        { n: 'Relocation diffusion', re: /relocation/, f: 'People move and carry the trait with them to a new place.', a: ['People move and bring it'] }] },
    { id: 'boundary', name: 'Kinds of boundaries', type: 'set', ctx: /boundar|border/i,
      keys: ['When or how it was drawn'], items: [
        { n: 'Antecedent', re: /antecedent/, f: 'Drawn before many people lived in the area.', a: ['Before most settlement'] },
        { n: 'Subsequent', re: /^subsequent/, f: 'Drawn after people settled, as the cultural landscape grew.', a: ['After settlement'] },
        { n: 'Consequent', re: /consequent|ethnographic/, f: 'Drawn to follow cultural differences such as language or religion.', a: ['Follows language or religion'] },
        { n: 'Superimposed', re: /superimposed/, f: 'Forced on an area by outside powers, ignoring the cultures already there, like many borders from the Berlin Conference.', a: ['Imposed by outsiders'] },
        { n: 'Relic', re: /relic/, f: 'No longer works as a boundary but can still be seen, like the remains of the Berlin Wall.', a: ['No longer used but still visible'] },
        { n: 'Geometric', re: /geometric/, f: 'A straight line, often following latitude or longitude, not physical or cultural features.', a: ['Straight line'] }] },
    { id: 'projection', name: 'Map projections', type: 'set', ctx: /projection|map|distort/i,
      keys: ['What it keeps', 'What it distorts'], items: [
        { n: 'Mercator', re: /mercator/, f: 'Keeps shapes and compass directions, so it is used for navigation, but it hugely stretches land near the poles.', a: ['Shape and direction', 'Area near the poles (Greenland looks huge)'] },
        { n: 'Robinson', re: /robinson/, f: 'A compromise: a little distortion of everything, so the world looks about right.', a: ['A balance of everything', 'Everything a little'] },
        { n: 'Goode’s homolosine (interrupted)', re: /goode|homolosine|interrupted/, f: 'Keeps the size (area) of land true by cutting the oceans apart.', a: ['Area', 'Distance across the cuts'] },
        { n: 'Gall-Peters', re: /peters/, f: 'Keeps area true, so land masses are their real relative sizes, but shapes look stretched.', a: ['Area', 'Shape (land looks stretched)'] }] },
    { id: 'thematic', name: 'Kinds of thematic maps', type: 'set', ctx: /map/i,
      keys: ['How it shows data'], items: [
        { n: 'Choropleth map', re: /choropleth/, f: 'Shades or colors whole areas, like states or countries, by a rate or category.', a: ['Shaded areas'] },
        { n: 'Dot density map', re: /dot(?! distribution)|dot density/, f: 'Each dot stands for a set number of things, showing where they cluster.', a: ['One dot = a set number'] },
        { n: 'Graduated symbol map', re: /graduated|proportional symbol/, f: 'Bigger symbols mean bigger amounts at that place.', a: ['Bigger symbol = more'] },
        { n: 'Isoline map', re: /isoline|isarithmic|contour/, f: 'Lines connect places with the same value, like elevation or temperature.', a: ['Lines of equal value'] },
        { n: 'Cartogram', re: /cartogram/, f: 'Resizes each place by a number, like population, instead of its real land area.', a: ['Places resized by data'] },
        { n: 'Flow map', re: /flow(-line)? map|flow line/, f: 'Arrows show movement, and thicker arrows mean more is moving.', a: ['Arrows show movement'] }] },
    { id: 'shape', name: 'Shapes of states', type: 'set', ctx: /shape|state|govern/i,
      keys: ['Shape'], items: [
        { n: 'Compact', re: /^compact/, f: 'Roughly round, so every edge is about the same distance from the center; easiest to connect.', a: ['Roughly round'] },
        { n: 'Elongated', re: /^elongated/, f: 'Long and thin, like Chile, so the ends are far from the capital.', a: ['Long and thin'] },
        { n: 'Fragmented', re: /^fragmented/, f: 'Split into separate pieces, like the islands of Indonesia or the Philippines.', a: ['Several separate pieces'] },
        { n: 'Perforated', re: /^perforated/, f: 'Completely surrounds another country, like South Africa around Lesotho.', a: ['Has another country inside it'] },
        { n: 'Prorupted', re: /^prorupted|^protruded/, f: 'Mostly compact with a long arm sticking out, like Thailand.', a: ['Compact with a long extension'] }] },
    { id: 'survey', name: 'Rural survey methods', type: 'set', ctx: /survey|land|property|lot|plot/i,
      keys: ['How lines are drawn'], items: [
        { n: 'Metes and bounds', re: /metes/, f: 'Uses natural features like streams, trees, and rocks, so lots have irregular shapes.', a: ['Natural landmarks; irregular'] },
        { n: 'Township and range', re: /township/, f: 'A square grid (from the US Land Ordinance of 1785), so fields and roads are square.', a: ['A square grid'] },
        { n: 'Long lot', re: /long[- ]lot/, f: 'Long, narrow strips that each reach a river or road, a French pattern.', a: ['Narrow strips to a river'] }] },
    { id: 'settle', name: 'Rural settlement patterns', type: 'set', ctx: /settlement|village|farm|house/i,
      keys: ['How homes are placed'], items: [
        { n: 'Clustered', re: /^clustered|^nucleated/, f: 'Homes are grouped together in a village, with fields around it.', a: ['Grouped in a village'] },
        { n: 'Dispersed', re: /^dispersed|^scattered/, f: 'Homes are far apart, each on its own farm.', a: ['Spread far apart'] },
        { n: 'Linear', re: /^linear/, f: 'Homes are lined up along a road, river, or coast.', a: ['In a line along a road or river'] }] },
    { id: 'urbanmodel', name: 'Models of city structure', type: 'set', ctx: /model|city|urban/i,
      keys: ['Shape of the city'], items: [
        { n: 'Burgess concentric zone model', re: /concentric|burgess/, f: 'Rings around the CBD, getting wealthier farther out.', a: ['Rings around the center'] },
        { n: 'Hoyt sector model', re: /sector model|\bhoyt/, f: 'Wedges that grow outward from the CBD along transportation lines.', a: ['Wedges along roads and rail'] },
        { n: 'Harris-Ullman multiple nuclei model', re: /multiple nuclei|harris/, f: 'Several centers (nodes), like a university or airport, each with its own activities.', a: ['Several separate centers'] },
        { n: 'Galactic city (peripheral) model', re: /galactic|peripheral model/, f: 'A ring road with edge cities around a central city.', a: ['Edge cities around a beltway'] },
        { n: 'Latin American city model', re: /latin american/, f: 'A wealthy spine runs from the CBD, with squatter settlements on the edge.', a: ['Wealthy spine; poorest at the edge'] }] }
  ];
  function which(model, t) { var hit = -1; for (var k = 0; k < model.items.length; k++) if (model.items[k].re.test(t)) { if (hit >= 0) return -1; hit = k; } return hit; }
  function find(it, pick, right) {
    var q = plain(it.q), p = plain(pick.t).trim(), r = plain(right.t).trim();
    if (NEG.test(q)) return null;
    for (var m = 0; m < M.length; m++) {
      var mo = M[m]; if (mo.ctx && !mo.ctx.test(q + ' ' + r)) continue;   // the question (or its right answer) must be about this model if (mo.not && mo.not.test(q)) continue;
      if (mo.bad && (mo.bad.test(p) || mo.bad.test(r))) continue;   // a choice that names a different model's stage
      var a = which(mo, p), b = which(mo, r); if (a >= 0 && b >= 0 && a !== b) return { m: mo, p: a, r: b };
    }
    return null;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var CSS = '.rp-steps{display:flex;gap:6px;margin:10px 0 4px;align-items:flex-end}.rp-step{flex:1;min-width:0;border-radius:10px;padding:8px 6px 6px;text-align:center;font-size:13px;line-height:1.25;background:var(--card2,#262b52);border:2px solid transparent;opacity:0;animation:rpin .45s ease-out forwards;position:relative}' +
    '.rp-step.p{border-color:#ff7b8f;background:rgba(255,123,143,.16)}.rp-step.r{border-color:#6fdc8c;background:rgba(111,220,140,.16)}.rp-step.o{opacity:.55}.rp-step .mk{display:block;font-size:20px;font-weight:900;margin-bottom:2px}' +
    '.rp-step.p .mk{color:#ff7b8f}.rp-step.r .mk{color:#6fdc8c}.rp-set{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px;margin:10px 0 4px}' +
    '.rp-ring text{font:700 12px system-ui,sans-serif}.rp-ring circle{animation:rpgrow .6s ease-out both;transform-origin:center;transform-box:fill-box}' +
    '.rp-cmp{width:100%;border-collapse:collapse;margin-top:8px;font-size:15px}.rp-cmp th,.rp-cmp td{padding:6px 8px;border-bottom:1px solid rgba(255,255,255,.12);text-align:left;vertical-align:top}.rp-cmp .y{color:#ff9aaa}.rp-cmp .g{color:#8ff0aa}.rp-cmp tr.same{opacity:.6}' +
    '@keyframes rpin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes rpgrow{from{transform:scale(.2);opacity:0}to{transform:none;opacity:1}}' +
    '.rp-step.o{animation-name:rpdim}@keyframes rpdim{from{opacity:0}to{opacity:.55}}' +
    '@media (max-width:560px){.rp-steps{flex-wrap:wrap}.rp-step{flex:1 1 30%}}@media (prefers-reduced-motion:reduce){.rp-step,.rp-ring circle{animation:none;opacity:1}.rp-step.o{opacity:.55}}';
  function css() { if (window.KMIST) KMIST.css(); if (document.getElementById('rpcss')) return; var s = document.createElement('style'); s.id = 'rpcss'; s.textContent = CSS; document.head.appendChild(s); }
  function short(n) { var m = /^(Stage \d|Ring \d|Zone \d)/.exec(n); return m ? m[1] : n.replace(/^\d\.\s*/, ''); }
  function mark(k, h) { return k === h.p ? 'p' : k === h.r ? 'r' : 'o'; }
  function sym(c) { return c === 'p' ? '✗' : c === 'r' ? '✓' : '&nbsp;'; }
  function steps(h) {
    var cls = h.m.type === 'set' ? 'rp-set' : 'rp-steps';
    return '<div class="' + cls + '" aria-hidden="true">' + h.m.items.map(function (x, k) { var c = mark(k, h); return '<div class="rp-step ' + c + '" style="animation-delay:' + (k * 0.12) + 's"><span class="mk">' + sym(c) + '</span>' + esc(x.n) + '</div>'; }).join('') + '</div>';
  }
  function rings(h) {
    var n = h.m.items.length, R = 120, step = R / (n + (h.m.center ? 1 : 0)), out = '', cx = 130, cy = 130;
    for (var k = n - 1; k >= 0; k--) {
      var c = mark(k, h), r = step * (k + 1 + (h.m.center ? 1 : 0));
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="' + (c === 'p' ? 'rgba(255,123,143,.35)' : c === 'r' ? 'rgba(111,220,140,.35)' : 'rgba(255,255,255,' + (0.05 + 0.04 * (n - k)) + ')') + '" stroke="' + (c === 'p' ? '#ff7b8f' : c === 'r' ? '#6fdc8c' : 'rgba(255,255,255,.35)') + '" stroke-width="' + (c === 'o' ? 1 : 3) + '" style="animation-delay:' + (k * 0.12) + 's"/>';
    }
    if (h.m.center) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + step.toFixed(1) + '" fill="#ffe49a"/>';
    var lab = '';
    h.m.items.forEach(function (x, k) { var c = mark(k, h), r = step * (k + 1 + (h.m.center ? 1 : 0)) - step / 2; lab += '<text x="' + (cx + r).toFixed(1) + '" y="' + (cy + 4) + '" text-anchor="middle" fill="' + (c === 'p' ? '#ff7b8f' : c === 'r' ? '#6fdc8c' : '#c9cdea') + '">' + (c === 'o' ? (k + 1) : sym(c)) + '</text>'; });
    var key = h.m.items.map(function (x, k) { var c = mark(k, h); return '<div class="rp-step ' + c + '" style="animation-delay:' + (0.3 + k * 0.1) + 's;text-align:left"><span class="mk" style="display:inline;margin-right:6px">' + (c === 'o' ? (k + 1) : sym(c)) + '</span>' + esc(x.n) + '</div>'; }).join('');
    return '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:10px 0 4px"><svg class="rp-ring" viewBox="0 0 260 260" width="220" height="220" role="img" aria-label="' + esc(h.m.name) + ', center outward">' + out + lab + '</svg>' +
      '<div style="flex:1;min-width:200px;display:grid;gap:5px">' + (h.m.center ? '<div class="small">Center: ' + esc(h.m.center) + ', then outward:</div>' : '<div class="small">From the center outward:</div>') + key + '</div></div>';
  }
  HG.replay = function (it, pick, right) {
    if (!it || !pick || !right || pick === right) return '';
    var h = find(it, pick, right); if (!h) return '';
    css();
    var P = h.m.items[h.p], Rr = h.m.items[h.r], gap = '';
    if (h.m.type !== 'set') { var d = h.r - h.p, word = h.m.type === 'rings' ? (Math.abs(d) === 1 ? 'ring' : 'rings') : (Math.abs(d) === 1 ? 'stage' : 'stages'); if (h.m.id === 'burgess') word = Math.abs(d) === 1 ? 'zone' : 'zones'; if (h.m.id === 'sectors' || h.m.id === 'wallerstein') word = ''; gap = word ? ' The right answer is ' + Math.abs(d) + ' ' + word + ' ' + (h.m.type === 'rings' ? (d > 0 ? 'farther out' : 'closer in') : (d > 0 ? 'later' : 'earlier')) + '.' : ''; }
    var rows = h.m.keys.map(function (k, i) { var same = P.a[i] === Rr.a[i]; return '<tr' + (same ? ' class="same"' : '') + '><th>' + esc(k) + '</th><td class="y">' + esc(P.a[i]) + '</td><td class="g">' + esc(Rr.a[i]) + '</td></tr>'; }).join('');
    return '<div class="kmx rp"><h4>🔎 Your pick on the model</h4><p class="kmx-sub">' + esc(h.m.name) + ': ✗ is where your answer sits, ✓ is the right answer.' + gap + '</p>' +
      (h.m.type === 'rings' ? rings(h) : steps(h)) +
      '<div class="kmx-row no" style="animation-delay:.5s"><span><span class="kmx-tag">You picked</span><b>' + esc(P.n) + '</b></span><span class="kmx-math">' + esc(P.f) + '</span><span class="kmx-res">✗</span></div>' +
      '<div class="kmx-row ok" style="animation-delay:.7s"><span><span class="kmx-tag">Right answer</span><b>' + esc(Rr.n) + '</b></span><span class="kmx-math">' + esc(Rr.f) + '</span><span class="kmx-res">✓</span></div>' +
      '<table class="rp-cmp"><tr><th>What is different</th><th class="y">✗ ' + esc(short(P.n)) + '</th><th class="g">✓ ' + esc(short(Rr.n)) + '</th></tr>' + rows + '</table></div>';
  };
  HG.replayModels = M;   // for the checks
  HG.replayFind = find;
})();
