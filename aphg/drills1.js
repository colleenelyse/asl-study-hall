/* asl.cool/aphg — drills, part 1 (2026-12-10):
   HG.drill.sort  "Sort it"         (tap an example, then tap its box: "which kind is this?")
   HG.drill.order "Put it in order" (model stages and cause-and-effect chains: the "explain" part of free response)
   HG.drill.match "Match it"        (5 terms and meanings from each unit's flashcards) */
(function () {
  HG.drill = HG.drill || {}; HG.drillOrder = HG.drillOrder || [];
  function ui() { return HG.ui; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function say(html, label) { return ui() ? ui().sayBtn(html, label) : ''; }
  function test(opts) { return !!(opts && opts.test); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  var st = document.createElement('style');
  st.textContent =
    '.sort-pool{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px;min-height:10px}' +
    '.sort-ex{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:12px;padding:9px 12px;font-size:16px;text-align:left;line-height:1.3;max-width:100%}' +
    '.sort-ex:hover{border-color:var(--purple)}' +
    '.sort-ex.picked{border-color:var(--yellow);background:rgba(245,197,55,.16);box-shadow:0 0 0 3px rgba(245,197,55,.25)}' +
    '.sort-bins{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:10px}' +
    '.sort-bins.b2{grid-template-columns:1fr 1fr}' +
    '@media (max-width:420px){.sort-bins{grid-template-columns:1fr 1fr}.sort-bins.b3{grid-template-columns:1fr}}' +
    '.sort-bin{display:flex;flex-direction:column;align-items:stretch;gap:4px;text-align:left;border:2px dashed var(--line);background:#161935;color:var(--ink);border-radius:14px;padding:10px;min-height:96px;font-size:15px}' +
    '.sort-bin.ready{border-color:var(--yellow);border-style:solid}' +
    '.sort-bin.wrong{border-color:var(--bad);background:var(--badbg);animation:shake .35s}' +
    '.sort-bin .sort-bn{font-weight:900;font-size:17px;color:#fff}' +
    '.sort-bin .sort-bd{font-size:13px;color:var(--mute);line-height:1.3}' +
    '.sort-chip{display:block;font-size:13px;line-height:1.3;border-radius:8px;padding:4px 8px;margin-top:2px;background:var(--goodbg);border:1px solid var(--good);color:var(--goodink)}' +
    '.sort-chip.miss{background:rgba(245,197,55,.12);border-color:var(--yellow);color:#ffe49a}' +
    '.sort-chip.plain{background:rgba(166,133,242,.14);border-color:var(--purple);color:#e4dafd}' +
    '.ord-next{color:var(--yellow);font-weight:800}' +
    '@media (prefers-reduced-motion:reduce){.sort-bin.wrong{animation:none}}';
  document.head.appendChild(st);

  /* ===================== Sort it ===================== */
  // { u, t, q, b: [ [bin name, short meaning, [ [example, why it goes here], ... ] ], ... ] }
  var SORTS = [
    /* ---------- Unit 1 ---------- */
    { u: 1, t: '1.1', q: 'Which kind of thematic map is it?', b: [
      ['Choropleth', 'shades whole areas by a rate or percent', [
        ['U.S. states shaded darker where median income is higher', 'Whole states are shaded by a value: a choropleth.'],
        ['Countries colored by literacy rate', 'Each country is filled with one color for its rate: a choropleth.'],
        ['Counties shaded by the percent of adults who voted', 'Areas shaded by a percent: a choropleth.'],
        ['African countries shaded by total fertility rate', 'Each country gets one shade for its TFR: a choropleth.'],
        ['Provinces shaded by population density', 'Density is a rate, and each province is shaded: a choropleth.'],
        ['States colored by unemployment rate', 'Whole states filled by a rate: a choropleth.'],
        ['Countries shaded by GNI per capita', 'One shade per country for a per-person value: a choropleth.'],
        ['Counties shaded by the percent of homes with broadband', 'A percent shaded across whole counties: a choropleth.']
      ]],
      ['Dot density', 'each dot stands for a set number of things', [
        ['One dot = 1,000 people in Egypt (the dots crowd along the Nile)', 'Each dot is a set count, so you see clustering: dot density.'],
        ['One dot = 500 dairy farms in Wisconsin', 'Each dot stands for a fixed number of farms: dot density.'],
        ['One dot = 10,000 acres of corn in the Midwest', 'Dots of a fixed amount show where corn is concentrated: dot density.'],
        ['One dot = 10,000 people in China, showing the crowded east', 'A fixed count per dot shows distribution: dot density.'],
        ['One dot = 1,000 sheep in New Zealand', 'Each dot is a set number of sheep: dot density.'],
        ['One dot = 5,000 Spanish speakers in each state', 'Dots of a fixed count show where a group lives: dot density.'],
        ['One dot = 1,000 acres of cotton in the South', 'Each dot equals a fixed amount of cotton land: dot density.'],
        ['One dot = 100 wind turbines on the Great Plains', 'Each dot is a set number of turbines: dot density.']
      ]],
      ['Graduated symbol', 'bigger symbol = bigger amount', [
        ['Circles sized by each city’s population', 'Bigger circle, more people: graduated symbol.'],
        ['Bigger circles for airports with more passengers', 'Symbol size shows the amount: graduated symbol.'],
        ['Circles sized by how many tons each port ships', 'Size grows with the amount shipped: graduated symbol.'],
        ['Squares sized by each country’s total carbon emissions', 'Bigger square, bigger total: graduated symbol.'],
        ['Circles sized by the number of refugees each country hosts', 'Circle size shows the count: graduated symbol.'],
        ['Triangles sized by each mine’s yearly output', 'Symbol size shows the amount: graduated symbol.'],
        ['Circles sized by the number of immigrants in each U.S. metro', 'Bigger circles for bigger totals: graduated symbol.'],
        ['Stadium icons sized by how many seats each one has', 'Icon size shows the amount: graduated symbol.']
      ]],
      ['Isoline', 'lines connect places with the same value', [
        ['Lines connecting places with the same elevation (a contour map)', 'Contour lines join equal elevations: isoline.'],
        ['Lines connecting places with the same average January temperature', 'Lines of equal temperature (isotherms): isoline.'],
        ['Lines of equal air pressure on a weather map', 'Lines joining equal pressure (isobars): isoline.'],
        ['Lines of equal yearly rainfall', 'Lines join places with the same rainfall: isoline.'],
        ['Lines showing equal travel time from downtown', 'Lines join places with the same travel time: isoline.'],
        ['Lines of equal snowfall across the Great Lakes', 'Lines join equal snowfall totals: isoline.'],
        ['Lines connecting points of equal ocean depth', 'Depth contours join equal values: isoline.'],
        ['Lines of equal noise level around an airport', 'Lines join places with the same noise level: isoline.']
      ]]
    ] },
    { u: 1, t: '1.7', q: 'Formal, functional, or perceptual region?', b: [
      ['Formal', 'shares one trait everywhere inside it', [
        ['The Corn Belt', 'Corn farming is common across the whole area: a formal region.'],
        ['The countries that use the euro', 'Every member shares one trait, the euro: a formal region.'],
        ['The Sahara Desert', 'The whole area shares a desert climate: a formal region.'],
        ['The state of Ohio', 'One government with exact borders: a formal region.'],
        ['The area where most people speak French in Canada (Quebec)', 'Shares one main language: a formal region.'],
        ['Countries in the European Union', 'All share EU membership: a formal region.'],
        ['Places with a Mediterranean climate', 'All share one climate type: a formal region.'],
        ['Countries where most people are Muslim', 'All share a majority religion: a formal region.']
      ]],
      ['Functional', 'organized around a center (node) and its connections', [
        ['The area a pizza place delivers to', 'Built around one node, the shop: a functional region.'],
        ['A TV station’s broadcast area', 'Organized around the station’s signal: a functional region.'],
        ['The Chicago metro area, tied together by commuters', 'People travel to and from the central city: a functional region.'],
        ['A newspaper’s delivery area', 'Organized around the paper’s home base: a functional region.'],
        ['The area a cell tower covers', 'Defined by the reach of one node: a functional region.'],
        ['A hospital’s service area', 'Patients come to one center: a functional region.'],
        ['The area whose shoppers come to one big mall', 'Organized around one node, the mall: a functional region.'],
        ['The airline routes that fan out from Atlanta’s airport hub', 'Connections run to and from a hub: a functional region.']
      ]],
      ['Perceptual (vernacular)', 'exists in people’s minds; borders differ by person', [
        ['The South', 'People disagree about where it starts and ends: a perceptual region.'],
        ['The Midwest', 'Its borders depend on who you ask: a perceptual region.'],
        ['The Middle East', 'A name based on how people see the world, with no set borders: a perceptual region.'],
        ['Dixie', 'A region of shared feeling and identity, not exact lines: a perceptual region.'],
        ['Upstate New York', 'New Yorkers disagree about where upstate begins: a perceptual region.'],
        ['Southern California (“SoCal”)', 'People draw its edges differently: a perceptual region.'],
        ['The Pacific Northwest', 'Its borders vary from person to person: a perceptual region.'],
        ['The Heartland', 'An idea and a feeling more than a map line: a perceptual region.']
      ]]
    ] },
    { u: 1, t: '1.1', q: 'Large-scale or small-scale map?', b: [
      ['Large scale', 'small area, lots of detail (zoomed in)', [
        ['A map of your school’s campus', 'A small area in great detail: large scale.'],
        ['A city street map', 'A small area with every street shown: large scale.'],
        ['A map of one neighborhood', 'Zoomed in on a small area: large scale.'],
        ['A trail map of one state park', 'A small area with lots of detail: large scale.'],
        ['A map with a ratio scale of 1:10,000', 'The ratio is a big fraction, so it is zoomed in: large scale.'],
        ['A map of one city block', 'A tiny area shown in detail: large scale.'],
        ['A map of downtown Chicago', 'Zoomed in on one part of a city: large scale.'],
        ['A map of a single farm and its fields', 'A small area with lots of detail: large scale.']
      ]],
      ['Small scale', 'big area, little detail (zoomed out)', [
        ['A world map', 'The whole world with little detail: small scale.'],
        ['A map of all of Asia', 'A huge area: small scale.'],
        ['A map of the United States', 'A big area with little detail: small scale.'],
        ['A map with a ratio scale of 1:10,000,000', 'The ratio is a tiny fraction, so it is zoomed out: small scale.'],
        ['A map of the Pacific Ocean', 'A huge area: small scale.'],
        ['A map of Africa’s countries', 'A whole continent: small scale.'],
        ['A map of all of Russia', 'A very large area with little detail: small scale.'],
        ['A map of South America’s rivers', 'A whole continent: small scale.']
      ]]
    ] },
    { u: 1, t: '1.4', q: 'Absolute or relative location?', b: [
      ['Absolute location', 'an exact spot: coordinates or an address', [
        ['40° N, 74° W', 'Latitude and longitude give an exact spot: absolute location.'],
        ['1600 Pennsylvania Avenue NW, Washington, D.C.', 'A street address is an exact spot: absolute location.'],
        ['0° latitude, 0° longitude', 'Exact coordinates: absolute location.'],
        ['33.9° S, 151.2° E', 'Exact coordinates: absolute location.'],
        ['The GPS coordinates your phone shows', 'GPS gives exact coordinates: absolute location.'],
        ['123 Main Street, Springfield', 'An address is an exact spot: absolute location.'],
        ['Section 14, Township 3 North, Range 2 West', 'A survey grid gives an exact spot: absolute location.'],
        ['51.5° N, 0.1° W', 'Exact coordinates: absolute location.']
      ]],
      ['Relative location', 'where a place is compared to other places', [
        ['Two blocks north of the library', 'Described by its position next to something else: relative location.'],
        ['Next to the gas station', 'Compared to another place: relative location.'],
        ['Paris is north of Madrid', 'Described compared to another city: relative location.'],
        ['A ten-minute drive from the mall', 'Described by distance from another place: relative location.'],
        ['Across the river from the stadium', 'Compared to other features: relative location.'],
        ['Chicago is at the southwest end of Lake Michigan', 'Described by its position next to the lake: relative location.'],
        ['Between the mountains and the coast', 'Compared to other features: relative location.'],
        ['Southeast of the city center', 'Compared to another place: relative location.']
      ]]
    ] },
    { u: 1, t: '1.2', q: 'Quantitative or qualitative data?', b: [
      ['Quantitative', 'numbers you can count or measure', [
        ['A census count of people in each county', 'Counts are numbers: quantitative.'],
        ['Satellite measurements of forest loss in acres', 'Measured amounts: quantitative.'],
        ['Average commute times from phone GPS', 'Measured times: quantitative.'],
        ['Median income by ZIP code', 'A number for each place: quantitative.'],
        ['The number of refugees crossing a border each month', 'Counts: quantitative.'],
        ['Rainfall totals in inches', 'Measurements: quantitative.'],
        ['The percent of adults with a college degree', 'A percent is a number: quantitative.'],
        ['Traffic counts at an intersection', 'Counts: quantitative.']
      ]],
      ['Qualitative', 'words, stories, opinions, and descriptions', [
        ['Interviews with migrants about why they moved', 'People’s own words and reasons: qualitative.'],
        ['A geographer’s field notes describing a market', 'Written descriptions: qualitative.'],
        ['Residents describing how safe they feel in a park', 'Feelings and opinions: qualitative.'],
        ['Oral histories recorded from older farmers', 'Stories in people’s words: qualitative.'],
        ['A focus group talking about a new bus line', 'Opinions and discussion: qualitative.'],
        ['Open-ended survey answers about what “home” means', 'Written answers in people’s words: qualitative.'],
        ['A travel journal about a city’s mood', 'Descriptions and impressions: qualitative.'],
        ['Notes on the signs and buildings in a neighborhood', 'Descriptions of the landscape: qualitative.']
      ]]
    ] },

    /* ---------- Unit 2 ---------- */
    { u: 2, t: '2.10', q: 'Push factor or pull factor?', b: [
      ['Push factor', 'a reason to leave the place you live', [
        ['A civil war breaks out at home', 'Danger at home drives people out: a push factor.'],
        ['A drought ruins crops in the home village', 'A problem at home makes people leave: a push factor.'],
        ['There are no jobs in the hometown', 'A lack at home pushes people out: a push factor.'],
        ['The government at home jails people for their religion', 'Persecution at home drives people away: a push factor.'],
        ['A hurricane destroys houses in the home town', 'A disaster at home pushes people out: a push factor.'],
        ['Crime keeps rising in the home city', 'A problem at the origin: a push factor.'],
        ['Family farmland is too small to split among all the children', 'A shortage at home pushes young people out: a push factor.'],
        ['The home country bans a person’s political party', 'Persecution at the origin: a push factor.']
      ]],
      ['Pull factor', 'a reason to move to a new place', [
        ['Higher wages in the new country', 'Something good at the destination attracts people: a pull factor.'],
        ['Relatives already live in the new city', 'Family at the destination draws people in: a pull factor.'],
        ['Better schools for kids at the destination', 'An attraction of the new place: a pull factor.'],
        ['Religious freedom in the new country', 'Something offered at the destination: a pull factor.'],
        ['Oil field jobs in the Persian Gulf states', 'Jobs at the destination attract workers: a pull factor.'],
        ['A warm climate draws retirees to Arizona', 'An attraction of the new place: a pull factor.'],
        ['Safe neighborhoods in the new city', 'Something good at the destination: a pull factor.'],
        ['A university offers a scholarship', 'An opportunity at the destination: a pull factor.']
      ]]
    ] },
    { u: 2, t: '2.10', q: 'What kind of migration factor is it?', b: [
      ['Economic', 'jobs, wages, and money', [
        ['Better-paying factory jobs in another country', 'Wages and jobs are economic factors.'],
        ['The local mine closes and workers lose their jobs', 'Losing a job is an economic factor.'],
        ['Seasonal farm work picking crops in California', 'Work and pay are economic factors.'],
        ['Tech jobs in Silicon Valley', 'Jobs are economic factors.'],
        ['Earning money abroad to send home as remittances', 'Earning money is an economic factor.'],
        ['High unemployment at home', 'A lack of jobs is an economic factor.'],
        ['Cheaper housing in another state', 'Cost of living is an economic factor.'],
        ['Construction jobs in Dubai', 'Jobs are economic factors.']
      ]],
      ['Political', 'governments, laws, war, and persecution', [
        ['Fleeing a civil war', 'War is a political factor.'],
        ['Being jailed for criticizing the government', 'Persecution by a government is a political factor.'],
        ['Fleeing ethnic cleansing', 'Violence aimed at a group is a political factor.'],
        ['A country’s law that grants asylum to refugees', 'Laws and policies are political factors.'],
        ['Escaping a dictatorship', 'Type of government is a political factor.'],
        ['The fall of the Berlin Wall lets East Germans move west', 'A change in government rules is a political factor.'],
        ['Fleeing being drafted into an army', 'Government power over people is a political factor.'],
        ['A government that bans opposition parties', 'Government action is a political factor.']
      ]],
      ['Environmental', 'climate, disasters, and natural resources', [
        ['Rising sea level floods coastal homes', 'A change in nature is an environmental factor.'],
        ['Drought and desertification in the Sahel', 'Climate and land loss are environmental factors.'],
        ['A hurricane destroys a town', 'A natural disaster is an environmental factor.'],
        ['Retirees move for a warm, sunny climate', 'Climate is an environmental factor.'],
        ['A volcano erupts near a village', 'A natural hazard is an environmental factor.'],
        ['Clean mountain air draws people to Colorado', 'Natural surroundings are environmental factors.'],
        ['An earthquake levels a city', 'A natural disaster is an environmental factor.'],
        ['Repeated floods in Bangladesh’s delta', 'Flooding is an environmental factor.']
      ]],
      ['Cultural', 'family, language, religion, and community', [
        ['Joining relatives who already moved', 'Family ties are a cultural (social) factor.'],
        ['Moving to a place where your language is spoken', 'Language is a cultural factor.'],
        ['Moving to live among people of your faith', 'Religious community is a cultural factor.'],
        ['Moving to marry someone in another country', 'Family and marriage are cultural (social) factors.'],
        ['Settling in a neighborhood with people from your home village', 'Shared community is a cultural factor.'],
        ['Moving to be near grandchildren', 'Family ties are a cultural (social) factor.'],
        ['Moving to a city with a big community from your home country', 'Ethnic community is a cultural factor.'],
        ['Moving where you can share your customs and holidays with neighbors', 'Shared customs are a cultural factor.']
      ]]
    ] },
    { u: 2, t: '2.11', q: 'Forced or voluntary migration?', b: [
      ['Forced', 'people had no real choice', [
        ['The Atlantic slave trade', 'Enslaved Africans were taken by force: forced migration.'],
        ['The Trail of Tears (Cherokee removal in the 1830s)', 'The U.S. government made the Cherokee leave: forced migration.'],
        ['Syrians fleeing the civil war', 'War left them no safe choice: forced migration (refugees).'],
        ['Rohingya fleeing violence in Myanmar', 'Violence drove them out: forced migration.'],
        ['Ukrainians fleeing the 2022 invasion', 'War left them no safe choice: forced migration.'],
        ['Japanese Americans sent to camps during World War II', 'The government made them move: forced migration.'],
        ['Families forced out by a flood that wiped out their town', 'They could not stay: forced migration (displaced people).'],
        ['Soviet deportations of whole ethnic groups to Central Asia', 'The government moved them by force: forced migration.']
      ]],
      ['Voluntary', 'people chose to move', [
        ['A software engineer moves from India to Seattle for a job', 'She chose to move for work: voluntary.'],
        ['Retirees move from Ohio to Arizona', 'They chose a warmer place: voluntary.'],
        ['Mexican workers move to the U.S. for higher wages', 'They chose to move for pay: voluntary.'],
        ['Filipino nurses take jobs in Saudi Arabia', 'They chose jobs abroad: voluntary.'],
        ['A student moves to London for college', 'He chose to move to study: voluntary.'],
        ['A man joins his cousin in New York (chain migration)', 'He chose to follow family: voluntary.'],
        ['Turkish guest workers move to Germany in the 1960s', 'They chose to work abroad: voluntary.'],
        ['Young people leave rural China for factory jobs in cities', 'They chose to move for jobs: voluntary.']
      ]]
    ] },
    { u: 2, t: '2.7', q: 'Pronatalist or antinatalist policy?', b: [
      ['Pronatalist', 'encourages people to have more children', [
        ['A cash bonus for each new baby', 'Paying for births encourages more children: pronatalist.'],
        ['Long paid parental leave', 'Making it easier to raise kids encourages births: pronatalist.'],
        ['Free or cheap child care', 'Lowering the cost of kids encourages births: pronatalist.'],
        ['Tax breaks for big families', 'Rewards for more children: pronatalist.'],
        ['Russia’s medal for mothers who raise ten or more children', 'Honoring big families encourages births: pronatalist.'],
        ['Hungary: mothers of four or more children pay no income tax', 'A reward for big families: pronatalist.'],
        ['Singapore’s “Baby Bonus” cash gifts for parents', 'Paying parents encourages births: pronatalist.'],
        ['France’s monthly family allowances that grow with each child', 'More money for more children: pronatalist.']
      ]],
      ['Antinatalist', 'encourages people to have fewer children', [
        ['China’s one-child policy (1980–2015)', 'Limited births: antinatalist.'],
        ['Singapore’s “Stop at Two” campaign of the 1970s', 'Urged small families: antinatalist.'],
        ['India’s sterilization drives of the 1970s', 'Aimed to cut births: antinatalist.'],
        ['Free birth control at public clinics', 'Makes it easier to have fewer children: antinatalist.'],
        ['Billboards urging couples to have small families', 'Encourages fewer births: antinatalist.'],
        ['Fines for having an extra child', 'Punishes more births: antinatalist.'],
        ['Iran’s family planning program of the 1990s', 'Aimed to lower births: antinatalist.'],
        ['Thailand’s family planning campaigns of the 1970s and 1980s', 'Aimed to lower births: antinatalist.']
      ]]
    ] },
    { u: 2, t: '2.5', q: 'Which stage of the demographic transition model fits?', b: [
      ['Stage 2', 'death rate falls fast; birth rate stays high', [
        ['CBR 44, CDR 14: the population is booming', 'High births, falling deaths, fast growth: Stage 2.'],
        ['Vaccines and clean water just arrived, but families still have six children', 'Deaths drop first while births stay high: Stage 2.'],
        ['The death rate is falling fast, and the birth rate has not changed yet', 'That gap is the start of Stage 2.'],
        ['NIR near 3%, the fastest growth in the model', 'Stage 2 has the biggest gap between CBR and CDR.'],
        ['A very wide-based pyramid as more babies survive', 'More children survive while births stay high: Stage 2.'],
        ['Mostly rural farm families; the medical revolution has just begun', 'The medical revolution drives Stage 2.'],
        ['CBR 46, CDR 18 and falling', 'High births, falling deaths: Stage 2.'],
        ['Infant deaths drop sharply, but couples still plan big families', 'Deaths fall before births: Stage 2.']
      ]],
      ['Stage 3', 'birth rate falls; growth slows', [
        ['CBR 25 and falling, CDR 8', 'Births are dropping toward a low death rate: Stage 3.'],
        ['Families move to cities, and children become an expense', 'Urbanization lowers births: Stage 3.'],
        ['More women stay in school and work for pay; families shrink', 'Falling births: Stage 3.'],
        ['Still growing, but more slowly each decade', 'Growth slows as births fall: Stage 3.'],
        ['CBR 22, CDR 7: growth is about 1.5% a year', 'Moderate births, low deaths: Stage 3.'],
        ['Use of birth control spreads quickly', 'Falling births: Stage 3.'],
        ['The base of the pyramid starts to narrow', 'Fewer births: Stage 3.'],
        ['Factory and service jobs replace farm work, and TFR drops toward 3', 'Industrializing, births falling: Stage 3.']
      ]],
      ['Stage 4', 'low birth and death rates; slow growth', [
        ['CBR 11, CDR 9', 'Both rates low, slow growth: Stage 4.'],
        ['Births and deaths are both low and close together', 'NIR near zero: Stage 4.'],
        ['A stationary pyramid, almost straight up and down', 'Low, steady rates: Stage 4.'],
        ['TFR near 1.9 and NIR around 0.2%', 'Very slow growth: Stage 4.'],
        ['CBR 12, CDR 10: the population is barely growing', 'Both rates low: Stage 4.'],
        ['Most people live in cities and work in services; growth is close to zero', 'Low rates in a developed economy: Stage 4.'],
        ['CBR 13, CDR 9', 'Low rates with very slow growth: Stage 4.'],
        ['Births are just slightly above deaths each year', 'NIR close to zero: Stage 4.']
      ]],
      ['Stage 5', 'deaths outnumber births; population shrinks', [
        ['CBR 7, CDR 12', 'More deaths than births, so the population falls: Stage 5.'],
        ['The death rate is higher than the birth rate', 'Natural decrease: Stage 5.'],
        ['A constrictive pyramid with more older people than children', 'Shrinking, aging population: Stage 5.'],
        ['Japan today: fewer people each year', 'Japan has more deaths than births: Stage 5.'],
        ['NIR below zero', 'Negative growth: Stage 5.'],
        ['Schools close for lack of children while nursing homes fill up', 'Natural decrease and aging: Stage 5.'],
        ['CBR 8, CDR 11', 'Deaths outnumber births: Stage 5.'],
        ['TFR near 1.2 for decades, and the population is shrinking', 'Very low fertility leads to decline: Stage 5.']
      ]]
    ] },

    /* ---------- Unit 3 ---------- */
    { u: 3, t: '3.4', q: 'Which type of diffusion is it?', b: [
      ['Relocation', 'people move and carry the trait with them', [
        ['Irish immigrants bring St. Patrick’s Day parades to Boston', 'People moved and brought the custom: relocation.'],
        ['Spanish settlers carry Catholicism to Mexico', 'The religion moved with the people: relocation.'],
        ['Chinese immigrants open restaurants in San Francisco', 'Migrants brought their food: relocation.'],
        ['Amish families move from Pennsylvania to Ohio and keep their way of life', 'The culture moved with the families: relocation.'],
        ['British colonists bring English to Australia', 'Settlers carried the language: relocation.'],
        ['Vietnamese refugees bring pho to Houston', 'Migrants brought the dish: relocation.'],
        ['Mormon pioneers bring their faith to Utah', 'The faith moved with the people: relocation.'],
        ['Enslaved Africans carry musical traditions to the Americas', 'People carried the traditions: relocation.']
      ]],
      ['Contagious', 'spreads person to person, like a virus', [
        ['A viral video spreads from person to person online', 'Spreads to everyone nearby in the network: contagious.'],
        ['COVID-19 spreading through a town', 'Person to person: contagious.'],
        ['A rumor spreading through a school', 'Each person tells the next: contagious.'],
        ['A dance craze spreading from friend to friend', 'Person to person, no ranking: contagious.'],
        ['The flu spreading through a dorm', 'Person to person: contagious.'],
        ['A slang word spreading from one neighborhood outward', 'Spreads to nearby people: contagious.'],
        ['A fidget toy craze spreading student to student', 'Person to person: contagious.'],
        ['Pinkeye spreading through a day care', 'Person to person: contagious.']
      ]],
      ['Hierarchical', 'spreads from powerful people or big places first', [
        ['A fashion trend starts in Paris and New York, then reaches smaller cities', 'Big cities first, then smaller places: hierarchical.'],
        ['A coffee chain opens in big cities first, then in towns', 'Down the urban hierarchy: hierarchical.'],
        ['A company rule passes from the CEO to managers to workers', 'Top of the chain first: hierarchical.'],
        ['Celebrities wear a brand, then fans copy them', 'From people with status down: hierarchical.'],
        ['Kings and nobles convert first, then their subjects', 'From the powerful down: hierarchical.'],
        ['5G service launches in the largest cities, then smaller towns', 'Big places first: hierarchical.'],
        ['Influencers with millions of followers start a trend', 'From people with influence down: hierarchical.'],
        ['A fast-food chain enters capital cities first, then smaller cities', 'Down the urban hierarchy: hierarchical.']
      ]],
      ['Stimulus', 'the idea spreads but changes to fit the new culture', [
        ['McDonald’s sells the McAloo Tikki (a potato burger) in India', 'The burger idea changed to fit a culture that avoids beef: stimulus.'],
        ['Sequoyah creates a Cherokee writing system after seeing English writing', 'The idea of writing spread, but he made a new system: stimulus.'],
        ['Veggie burgers: the burger idea made without meat', 'The idea was adapted for vegetarians: stimulus.'],
        ['KFC in China serves rice porridge for breakfast', 'The chain adapted to local tastes: stimulus.'],
        ['Pizza Hut in India offers paneer pizza', 'The pizza idea changed to fit local food: stimulus.'],
        ['Halal versions of American fast food in the Middle East', 'The idea changed to fit Islamic food rules: stimulus.'],
        ['The California roll: sushi made with avocado and crab for American tastes', 'The sushi idea was changed: stimulus.'],
        ['Turkey bacon for people who do not eat pork', 'The bacon idea was adapted: stimulus.']
      ]]
    ] },
    { u: 3, t: '3.4', q: 'Hierarchical or reverse hierarchical diffusion?', b: [
      ['Hierarchical', 'starts in big places or with powerful people, then moves down', [
        ['Paris fashion shows set styles that later reach small-town stores', 'From a world city down: hierarchical.'],
        ['A new phone goes on sale in the biggest cities first', 'Big places first: hierarchical.'],
        ['Christianity spreading after Roman Emperor Constantine converted', 'From the top of society down: hierarchical.'],
        ['A national government rule passed down to states, then towns', 'From the top down: hierarchical.'],
        ['Celebrity hairstyles copied by fans', 'From people with status down: hierarchical.'],
        ['An upscale grocery chain opens in big cities, then suburbs', 'From big places down: hierarchical.'],
        ['A disease spreads between major airport hub cities first', 'Big, connected cities first: hierarchical.'],
        ['A new dance spread by pop stars, then by their fans', 'From people with status down: hierarchical.']
      ]],
      ['Reverse hierarchical', 'starts in small places or with ordinary people, then moves up', [
        ['Walmart started in small Arkansas towns before moving into big cities', 'Small places first, then big cities: reverse hierarchical.'],
        ['Dollar General stores opened in small towns first', 'Small places first: reverse hierarchical.'],
        ['Blue jeans went from miners’ and farmers’ work clothes to designer fashion', 'From working people up to the wealthy: reverse hierarchical.'],
        ['Tattoos went from sailors to mainstream fashion', 'From ordinary people up: reverse hierarchical.'],
        ['Trucker hats went from rural workers to celebrities', 'From working people up: reverse hierarchical.'],
        ['A disease that starts in rural villages and reaches big cities', 'Small places first: reverse hierarchical.'],
        ['Streetwear from city neighborhoods ends up on luxury runways', 'From ordinary people up to high fashion: reverse hierarchical.'],
        ['Country music went from rural Appalachia to big-city radio', 'Rural places first, then cities: reverse hierarchical.']
      ]]
    ] },
    { u: 3, t: '3.7', q: 'Universalizing or ethnic religion?', b: [
      ['Universalizing', 'open to everyone; seeks converts worldwide', [
        ['Christianity', 'Seeks converts everywhere: universalizing.'],
        ['Islam', 'Open to all and spread far from its hearth: universalizing.'],
        ['Buddhism', 'Spread from India across Asia by missionaries: universalizing.'],
        ['Sikhism', 'Open to anyone who accepts its teachings: universalizing.'],
        ['The Bahá’í Faith', 'Teaches that it is for all people: universalizing.'],
        ['Sends missionaries to win new followers', 'Seeking converts is a universalizing trait.'],
        ['Founded by one specific person, like Siddhartha Gautama', 'A known founder is a universalizing trait.'],
        ['Holidays mark events in the founder’s life', 'A universalizing trait.']
      ]],
      ['Ethnic', 'tied to one group and homeland; few converts', [
        ['Hinduism', 'Mostly practiced by people born into it in South Asia: ethnic.'],
        ['Judaism', 'Tied to the Jewish people and their history: ethnic.'],
        ['Shinto', 'Tied to Japan and its people: ethnic.'],
        ['You are usually born into it', 'Membership by birth is an ethnic trait.'],
        ['Holidays follow the local seasons and farming calendar', 'Tied to the homeland’s seasons: an ethnic trait.'],
        ['Mostly stays near its hearth', 'Little spread beyond the homeland: an ethnic trait.'],
        ['Has no single founder', 'Grew out of a group’s traditions: an ethnic trait.'],
        ['Tied closely to one group’s homeland and identity', 'An ethnic trait.']
      ]]
    ] },
    { u: 3, t: '3.1', q: 'Folk culture or popular culture?', b: [
      ['Folk culture', 'small, rural, traditional; changes slowly', [
        ['Amish buggies and plain dress', 'Small, traditional, slow to change: folk.'],
        ['Hand-woven Navajo rugs', 'Traditional craft passed down: folk.'],
        ['A village’s traditional harvest dance', 'Local and traditional: folk.'],
        ['Houses built by hand from local mud brick', 'Local materials and traditions: folk.'],
        ['Songs passed down by memory, not recordings', 'Passed on in person: folk.'],
        ['Family recipes taught in a small rural community', 'Local tradition: folk.'],
        ['Blue robes worn by Tuareg herders of the Sahara', 'Traditional dress of one group: folk.'],
        ['Hand-carved wooden tools made in one valley', 'Local, hand-made tradition: folk.']
      ]],
      ['Popular culture', 'large, urban, widespread; changes fast', [
        ['Fast-food chains', 'Found worldwide, the same everywhere: popular.'],
        ['A pop star’s world tour', 'Spread by global media: popular.'],
        ['Streaming TV shows', 'Spread by media to millions: popular.'],
        ['The newest sneaker trend', 'Changes fast and spreads widely: popular.'],
        ['Video games played around the world', 'Global and fast-changing: popular.'],
        ['Smartphones', 'Used everywhere: popular.'],
        ['Viral social media dances', 'Spread fast by media: popular.'],
        ['Hollywood movies', 'Spread worldwide by media: popular.']
      ]]
    ] },
    { u: 3, t: '3.8', q: 'Assimilation, acculturation, syncretism, or multiculturalism?', b: [
      ['Assimilation', 'gives up the old culture and fully adopts the new one', [
        ['Great-grandchildren of Italian immigrants speak only English and keep no old customs', 'The old culture is gone: assimilation.'],
        ['U.S. boarding schools forced Native American children to give up their languages', 'Forced to drop their culture: assimilation.'],
        ['An immigrant changes his name and drops all his old customs to blend in', 'Fully adopting the new culture: assimilation.'],
        ['Children of immigrants who lose the home language completely', 'The old culture is lost: assimilation.'],
        ['The old “melting pot” idea that everyone becomes the same', 'Blending into one culture: assimilation.'],
        ['Descendants of German immigrants in Wisconsin no longer speak German', 'The old culture faded away: assimilation.'],
        ['Russification: Soviet pressure on groups to switch to Russian language and culture', 'Pushed to replace their culture: assimilation.'],
        ['Policies expecting immigrants to fully adopt the national culture', 'Full adoption: assimilation.']
      ]],
      ['Acculturation', 'adopts some new traits but keeps its own culture', [
        ['A Mexican American family speaks English at work and Spanish at home', 'Keeps its own culture while adding new traits: acculturation.'],
        ['A Korean American family celebrates Thanksgiving and Chuseok', 'Both cultures, kept separate: acculturation.'],
        ['A Muslim student plays high school football and prays five times a day', 'Adds new traits, keeps the old: acculturation.'],
        ['An Indian family in London watches British TV and celebrates Diwali', 'Keeps its culture while adopting new traits: acculturation.'],
        ['Immigrants learn the new language but keep their religion', 'Some new traits, old culture kept: acculturation.'],
        ['Turkish German teens speak German at school and Turkish at home', 'Both cultures used: acculturation.'],
        ['A refugee family adopts local holidays and keeps its own', 'Adds new traits, keeps the old: acculturation.'],
        ['A Chinese immigrant wears Western business clothes but keeps cooking Chinese food', 'Some new traits, old culture kept: acculturation.']
      ]],
      ['Syncretism', 'two cultures blend into something new', [
        ['Tex-Mex food', 'Mexican and Texan cooking blended into a new cuisine: syncretism.'],
        ['Vodou in Haiti, blending West African religions and Catholicism', 'A new blended religion: syncretism.'],
        ['Santería in Cuba', 'Yoruba beliefs blended with Catholicism: syncretism.'],
        ['Día de los Muertos, mixing Indigenous and Catholic traditions', 'A blended holiday: syncretism.'],
        ['Spanglish', 'Spanish and English blended: syncretism.'],
        ['Chop suey, a Chinese American dish', 'A blended dish that is new to both cultures: syncretism.'],
        ['K-pop mixing Korean and Western pop styles', 'A new blended style: syncretism.'],
        ['Louisiana jambalaya, blending Spanish, French, and West African cooking', 'A new blended dish: syncretism.']
      ]],
      ['Multiculturalism', 'many cultures live side by side and keep their identities', [
        ['Toronto, where neighborhoods keep dozens of languages and traditions', 'Many cultures side by side: multiculturalism.'],
        ['Canada’s official multiculturalism policy', 'Supports many cultures keeping their identities: multiculturalism.'],
        ['Singapore’s four official languages', 'Several cultures side by side: multiculturalism.'],
        ['Switzerland’s four national languages', 'Several cultures side by side: multiculturalism.'],
        ['A city festival celebrating many cultures at once', 'Many cultures kept and shared: multiculturalism.'],
        ['A school that offers classes in several heritage languages', 'Supports many cultures: multiculturalism.'],
        ['A city where many ethnic neighborhoods each keep their own shops and holidays', 'Side by side, each kept: multiculturalism.'],
        ['A national policy that funds many groups’ cultural centers', 'Supports many cultures: multiculturalism.']
      ]]
    ] },
    { u: 3, t: '3.7', q: 'Which branch of the Indo-European family?', b: [
      ['Germanic', '', [
        ['English', 'English is a Germanic language.'], ['German', 'German is Germanic.'], ['Dutch', 'Dutch is Germanic.'], ['Swedish', 'Swedish is a North Germanic language.'],
        ['Norwegian', 'Norwegian is a North Germanic language.'], ['Danish', 'Danish is a North Germanic language.'], ['Icelandic', 'Icelandic is a North Germanic language.'], ['Afrikaans', 'Afrikaans grew out of Dutch: Germanic.']
      ]],
      ['Romance', '', [
        ['Spanish', 'Spanish comes from Latin: Romance.'], ['French', 'French comes from Latin: Romance.'], ['Italian', 'Italian comes from Latin: Romance.'], ['Portuguese', 'Portuguese comes from Latin: Romance.'],
        ['Romanian', 'Romanian comes from Latin: Romance.'], ['Catalan', 'Catalan comes from Latin: Romance.'], ['Galician', 'Galician comes from Latin: Romance.'], ['Occitan', 'Occitan comes from Latin: Romance.']
      ]],
      ['Balto-Slavic', '', [
        ['Russian', 'Russian is Slavic.'], ['Polish', 'Polish is Slavic.'], ['Czech', 'Czech is Slavic.'], ['Ukrainian', 'Ukrainian is Slavic.'],
        ['Serbian', 'Serbian is Slavic.'], ['Bulgarian', 'Bulgarian is Slavic.'], ['Lithuanian', 'Lithuanian is Baltic: Balto-Slavic.'], ['Latvian', 'Latvian is Baltic: Balto-Slavic.']
      ]],
      ['Indo-Iranian', '', [
        ['Hindi', 'Hindi is Indo-Aryan: Indo-Iranian.'], ['Urdu', 'Urdu is Indo-Aryan: Indo-Iranian.'], ['Bengali', 'Bengali is Indo-Aryan: Indo-Iranian.'], ['Persian (Farsi)', 'Persian is Iranian: Indo-Iranian.'],
        ['Punjabi', 'Punjabi is Indo-Aryan: Indo-Iranian.'], ['Pashto', 'Pashto is Iranian: Indo-Iranian.'], ['Kurdish', 'Kurdish is Iranian: Indo-Iranian.'], ['Marathi', 'Marathi is Indo-Aryan: Indo-Iranian.']
      ]]
    ] },
    { u: 3, t: '3.7', q: 'Which language family?', b: [
      ['Indo-European', '', [
        ['English', 'Indo-European (Germanic branch).'], ['Spanish', 'Indo-European (Romance branch).'], ['Hindi', 'Indo-European (Indo-Iranian branch).'], ['Russian', 'Indo-European (Balto-Slavic branch).'],
        ['Persian (Farsi)', 'Indo-European (Indo-Iranian branch).'], ['Greek', 'Indo-European (its own Hellenic branch).'], ['Bengali', 'Indo-European (Indo-Iranian branch).'], ['Portuguese', 'Indo-European (Romance branch).']
      ]],
      ['Sino-Tibetan', '', [
        ['Mandarin Chinese', 'Sino-Tibetan, the family with the most native speakers after Indo-European.'], ['Cantonese', 'A Chinese language: Sino-Tibetan.'], ['Tibetan', 'Sino-Tibetan.'], ['Burmese', 'Sino-Tibetan.'],
        ['Hakka', 'A Chinese language: Sino-Tibetan.'], ['Shanghainese (Wu)', 'A Chinese language: Sino-Tibetan.'], ['Dzongkha (Bhutan)', 'Related to Tibetan: Sino-Tibetan.'], ['Hokkien', 'A Chinese language: Sino-Tibetan.']
      ]],
      ['Afro-Asiatic', '', [
        ['Arabic', 'Semitic branch: Afro-Asiatic.'], ['Hebrew', 'Semitic branch: Afro-Asiatic.'], ['Amharic', 'Semitic branch, spoken in Ethiopia: Afro-Asiatic.'], ['Somali', 'Cushitic branch: Afro-Asiatic.'],
        ['Hausa', 'Chadic branch, spoken in Nigeria and Niger: Afro-Asiatic.'], ['Berber (Tamazight)', 'Berber branch of North Africa: Afro-Asiatic.'], ['Tigrinya', 'Semitic branch: Afro-Asiatic.'], ['Maltese', 'Grew from Arabic: Afro-Asiatic.']
      ]],
      ['Austronesian', '', [
        ['Malay', 'Austronesian.'], ['Indonesian', 'Austronesian.'], ['Tagalog (Filipino)', 'Austronesian.'], ['Hawaiian', 'Austronesian (Polynesian branch).'],
        ['Māori', 'Austronesian (Polynesian branch).'], ['Malagasy (Madagascar)', 'Austronesian, even though Madagascar is off Africa.'], ['Samoan', 'Austronesian (Polynesian branch).'], ['Javanese', 'Austronesian.']
      ]]
    ] },

    /* ---------- Unit 4 ---------- */
    { u: 4, t: '4.4', q: 'Which kind of boundary is it (by how it was made)?', b: [
      ['Antecedent', 'drawn before many people lived there', [
        ['The U.S.–Canada border along the 49th parallel in the West', 'Drawn before much settlement: antecedent.'],
        ['The Malaysia–Indonesia border on the island of Borneo', 'Drawn through thinly settled rain forest: antecedent.'],
        ['A border drawn through empty Arctic land before any towns existed', 'Drawn before settlement: antecedent.'],
        ['A line surveyed across an empty desert; towns grew along it later', 'Drawn first, settled later: antecedent.'],
        ['A border along a mountain crest set before settlers arrived', 'Drawn before settlement: antecedent.'],
        ['The Alaska–Yukon border, set when very few people lived there', 'Drawn before much settlement: antecedent.'],
        ['A treaty line through unsettled forest that farms later grew up beside', 'The line came first: antecedent.'],
        ['A border drawn across an empty plateau before roads or villages', 'Drawn before settlement: antecedent.']
      ]],
      ['Consequent', 'drawn to fit cultural differences (language, religion, ethnicity)', [
        ['The India–Pakistan border of 1947, drawn around mostly Hindu and mostly Muslim areas', 'Drawn to fit religious differences: consequent.'],
        ['The border between Northern Ireland and Ireland', 'Drawn around mostly Protestant and mostly Catholic areas: consequent.'],
        ['Belgium’s internal line between Dutch-speaking Flanders and French-speaking Wallonia', 'Follows a language divide: consequent.'],
        ['A border drawn to separate two language groups', 'Fits a cultural difference: consequent.'],
        ['A boundary drawn so each religious group ends up in its own state', 'Fits a cultural difference: consequent.'],
        ['A line drawn where one ethnic group’s villages end and another’s begin', 'Fits an ethnic difference: consequent.'],
        ['A border moved so a mostly Hungarian-speaking town joins Hungary', 'Redrawn to fit language: consequent.'],
        ['A line that follows the edge of a mostly Greek-speaking area', 'Follows a language divide: consequent.']
      ]],
      ['Superimposed', 'forced on an area by outside powers', [
        ['Borders drawn in Africa at the Berlin Conference (1884–85)', 'European powers drew them with little regard for local groups: superimposed.'],
        ['The 1945 division of Korea at the 38th parallel by the U.S. and USSR', 'Outside powers imposed the line: superimposed.'],
        ['The Sykes–Picot lines drawn by Britain and France in the Middle East', 'Outside powers drew them: superimposed.'],
        ['Colonial borders that split the Maasai between Kenya and Tanzania', 'Imposed by outsiders across a people: superimposed.'],
        ['Colonial borders that split the Somali people among several states', 'Imposed by outsiders: superimposed.'],
        ['The Durand Line drawn by the British between Afghanistan and today’s Pakistan', 'Imposed by an outside power: superimposed.'],
        ['Post–World War I borders that divided Kurdish lands among four states', 'Imposed by outside powers: superimposed.'],
        ['The colonial line that split the Ewe people between Ghana and Togo', 'Imposed by outsiders: superimposed.']
      ]],
      ['Relic', 'no longer works as a border, but traces remain', [
        ['Pieces of the Berlin Wall', 'The border is gone, but traces remain: relic.'],
        ['Hadrian’s Wall in northern England', 'An old Roman frontier that no longer divides anything: relic.'],
        ['The Great Wall of China', 'An old frontier inside one country now: relic.'],
        ['The old border between East and West Germany', 'Gone since 1990, but you can still see traces: relic.'],
        ['The 17th parallel that once split North and South Vietnam', 'No longer a border: relic.'],
        ['The old line between North and South Yemen (united in 1990)', 'No longer a border: relic.'],
        ['Ruins of the old Roman frontier wall in Germany', 'An old frontier that no longer functions: relic.'],
        ['Old Iron Curtain fences and watchtowers in Central Europe', 'The border is gone, traces remain: relic.']
      ]]
    ] },
    { u: 4, t: '4.4', q: 'Geometric or physical boundary?', b: [
      ['Geometric', 'straight lines, often lines of latitude or longitude', [
        ['The U.S.–Canada border west of the Great Lakes (49° N)', 'A straight line of latitude: geometric.'],
        ['The Egypt–Sudan border along 22° N', 'A straight line of latitude: geometric.'],
        ['Colorado’s borders', 'All straight survey lines: geometric.'],
        ['Wyoming’s borders', 'All straight survey lines: geometric.'],
        ['The Alaska–Yukon border along the 141st meridian', 'A straight line of longitude: geometric.'],
        ['The Egypt–Libya border, a mostly straight line through the desert', 'A straight line: geometric.'],
        ['The Kansas–Nebraska border along 40° N', 'A straight line of latitude: geometric.'],
        ['The straight borders between Algeria and Mali in the Sahara', 'Straight lines: geometric.']
      ]],
      ['Physical', 'follows a natural feature like a river, lake, or mountains', [
        ['The Rio Grande between Texas and Mexico', 'Follows a river: physical.'],
        ['The Pyrenees between France and Spain', 'Follows mountains: physical.'],
        ['The Himalayas between Nepal and China', 'Follows mountains: physical.'],
        ['The Andes between Chile and Argentina', 'Follows mountains: physical.'],
        ['The Danube between Romania and Bulgaria', 'Follows a river: physical.'],
        ['The Mississippi River between many U.S. states', 'Follows a river: physical.'],
        ['The Great Lakes between the U.S. and Canada', 'Follows lakes: physical.'],
        ['The Amur River between Russia and China', 'Follows a river: physical.']
      ]]
    ] },
    { u: 4, t: '4.4', q: 'What is the shape of this state?', pick: 4, b: [
      ['Compact', 'about round; the center is close to every edge', [
        ['Poland', 'Roughly round: compact.'], ['Uruguay', 'Roughly round: compact.'], ['Zimbabwe', 'Roughly round: compact.'], ['Hungary', 'Roughly round: compact.'],
        ['Rwanda', 'Small and roughly round: compact.'], ['Cambodia', 'Roughly round: compact.'], ['Burundi', 'Small and roughly round: compact.'], ['A state where the capital is about the same distance from every border', 'That is what compact means.']
      ]],
      ['Elongated', 'long and thin', [
        ['Chile', 'Long and thin along the Andes: elongated.'], ['Norway', 'Long and thin: elongated.'], ['Vietnam', 'Long and thin: elongated.'], ['Malawi', 'Long and thin along Lake Malawi: elongated.'],
        ['The Gambia', 'A long, thin strip along a river: elongated.'], ['Togo', 'Long and thin: elongated.'], ['Panama', 'Long and thin: elongated.'], ['A state where the far ends are hard to connect to the capital', 'A classic problem of elongated states.']
      ]],
      ['Prorupted', 'a compact core with a long arm sticking out', [
        ['Thailand', 'Its long arm runs down the Malay Peninsula: prorupted.'], ['Namibia', 'The Caprivi Strip sticks out to the east: prorupted.'], ['Democratic Republic of the Congo', 'A narrow arm reaches the Atlantic: prorupted.'], ['Afghanistan', 'The Wakhan Corridor sticks out to China: prorupted.'],
        ['Myanmar', 'A long arm runs south: prorupted.'], ['Oklahoma (U.S. state)', 'Its panhandle sticks out: prorupted.'], ['A state with a corridor that reaches a river or the sea', 'A proruption gives access: prorupted.'], ['A state with a narrow arm built to reach a key resource', 'That arm is a proruption: prorupted.']
      ]],
      ['Perforated', 'completely surrounds another state', [
        ['South Africa (look at Lesotho on the map)', 'It completely surrounds Lesotho: perforated.'], ['Italy (look at San Marino on the map)', 'It completely surrounds San Marino and Vatican City: perforated.'], ['A state with another country completely inside it', 'That is what perforated means.'], ['A state that surrounds an independent microstate', 'Its map has a hole where the other state sits: perforated.'], ['A state with a “hole” in its map where another country sits', 'Another state sits fully inside it: perforated.'], ['The country around Vatican City', 'Italy surrounds it: perforated.'], ['The country around San Marino', 'Italy surrounds it: perforated.']
      ]],
      ['Fragmented', 'in two or more separate pieces', [
        ['Indonesia', 'Thousands of islands: fragmented.'], ['The Philippines', 'Thousands of islands: fragmented.'], ['Japan', 'Several main islands: fragmented.'], ['The United States (with Alaska and Hawaii)', 'Separate pieces: fragmented.'],
        ['Malaysia', 'Split between the peninsula and Borneo: fragmented.'], ['Azerbaijan', 'Its Nakhchivan exclave is cut off from the rest: fragmented.'], ['Russia (with Kaliningrad)', 'Kaliningrad is cut off from the rest: fragmented.'], ['Oman', 'Its Musandam tip is cut off from the rest: fragmented.']
      ]]
    ] },
    { u: 4, t: '4.1', q: 'Nation-state, multinational state, multistate nation, or stateless nation?', b: [
      ['Nation-state', 'one nation that has its own state', [
        ['Japan', 'Almost everyone shares one Japanese identity: a nation-state.'], ['Iceland', 'One nation, one state: a nation-state.'], ['Portugal', 'One nation, one state: a nation-state.'], ['Poland', 'One nation, one state: a nation-state.'],
        ['Lesotho', 'Almost all Basotho: a nation-state.'], ['Denmark', 'One nation, one state: a nation-state.'], ['Egypt', 'Most people share one national identity: a nation-state.'], ['A state where nearly everyone shares one language, history, and identity', 'That is a nation-state.']
      ]],
      ['Multinational state', 'one state with two or more nations inside', [
        ['Russia', 'Many nations inside one state (Chechens, Tatars, and more): multinational.'], ['Canada', 'English Canadians, Québécois, and First Nations: multinational.'], ['The United Kingdom', 'English, Scots, Welsh, and Northern Irish: multinational.'], ['India', 'Many language and ethnic groups: multinational.'],
        ['Belgium', 'Flemish and Walloons: multinational.'], ['Spain', 'Castilians, Catalans, Basques, and Galicians: multinational.'], ['Nigeria', 'Hausa, Yoruba, Igbo, and many more: multinational.'], ['Switzerland', 'German, French, Italian, and Romansh speakers: multinational.']
      ]],
      ['Multistate nation', 'one nation spread across two or more states, with a state of its own', [
        ['Koreans (North Korea and South Korea)', 'One nation in two states: multistate nation.'], ['Hungarians (Hungary, Romania, Slovakia)', 'One nation spread across several states: multistate nation.'], ['Albanians (Albania and Kosovo)', 'One nation in two states: multistate nation.'], ['Somalis (Somalia, Ethiopia, Kenya, Djibouti)', 'One nation in several states: multistate nation.'],
        ['Russians (Russia, plus big minorities in nearby states)', 'One nation spread across states: multistate nation.'], ['Germans during the Cold War (East and West Germany)', 'One nation in two states: multistate nation.'], ['Serbs (Serbia and Bosnia)', 'One nation in two states: multistate nation.'], ['Mongols (Mongolia and China’s Inner Mongolia)', 'One nation in two states: multistate nation.']
      ]],
      ['Stateless nation', 'a nation with no state of its own', [
        ['Kurds', 'Spread across Turkey, Iraq, Iran, and Syria with no state of their own: stateless.'], ['Basques', 'Live in Spain and France with no state of their own: stateless.'], ['Roma', 'Spread across Europe with no state of their own: stateless.'], ['Tibetans', 'No state of their own: stateless.'],
        ['Uyghurs', 'No state of their own: stateless.'], ['Sámi', 'Live in Norway, Sweden, Finland, and Russia with no state of their own: stateless.'], ['Catalans', 'No state of their own: stateless.'], ['Chechens', 'No independent state of their own: stateless.']
      ]]
    ] },
    { u: 4, t: '4.7', q: 'Unitary or federal state?', b: [
      ['Unitary', 'most power held by the central government', [
        ['France', 'Paris holds most power: unitary.'], ['Japan', 'Tokyo holds most power: unitary.'], ['China', 'Beijing holds most power: unitary.'], ['Sweden', 'Most power is central: unitary.'],
        ['Egypt', 'Most power is central: unitary.'], ['Chile', 'Most power is central: unitary.'], ['Norway', 'Most power is central: unitary.'], ['Local governments can only do what the national government allows', 'That is the unitary model.']
      ]],
      ['Federal', 'power shared between national and state or provincial governments', [
        ['The United States', 'Power shared with 50 states: federal.'], ['Germany', 'Power shared with 16 states: federal.'], ['India', 'Power shared with its states: federal.'], ['Brazil', 'Power shared with its states: federal.'],
        ['Mexico', 'Power shared with its states: federal.'], ['Canada', 'Power shared with its provinces: federal.'], ['Australia', 'Power shared with its states: federal.'], ['States or provinces make many of their own laws', 'That is the federal model.']
      ]]
    ] },
    { u: 4, t: '4.10', q: 'Centripetal or centrifugal force?', b: [
      ['Centripetal', 'pulls a state together', [
        ['A shared national language', 'Unites people: centripetal.'], ['A national holiday everyone celebrates', 'Builds shared identity: centripetal.'], ['Highways and railroads that link every region', 'Connects the country: centripetal.'], ['A beloved national sports team', 'Builds shared pride: centripetal.'],
        ['A government most people trust as fair', 'Holds the state together: centripetal.'], ['An outside threat that unites people', 'Pulls people together: centripetal.'], ['A national school curriculum that teaches shared history', 'Builds a shared identity: centripetal.'], ['A shared religion across the country', 'Unites people: centripetal.']
      ]],
      ['Centrifugal', 'pulls a state apart', [
        ['An ethnic separatist movement', 'Pushes to break away: centrifugal.'], ['Regions that speak different languages and resent each other', 'Divides the state: centrifugal.'], ['A rich region that resents paying for poorer regions', 'Divides the state: centrifugal.'], ['Religious conflict between groups', 'Divides people: centrifugal.'],
        ['No roads linking a remote region to the capital', 'Weak ties pull regions apart: centrifugal.'], ['Mountains that cut one region off from the rest', 'Isolation pulls regions apart: centrifugal.'], ['A corrupt government that people do not trust', 'Weakens unity: centrifugal.'], ['Discrimination against a minority group', 'Divides people: centrifugal.']
      ]]
    ] },

    /* ---------- Unit 5 ---------- */
    { u: 5, t: '5.6', q: 'Intensive or extensive agriculture?', b: [
      ['Intensive', 'lots of labor or money on a small area of land', [
        ['Market gardening (truck farming) near a city', 'Lots of work on small plots: intensive.'], ['Wet rice (paddy) farming in Asia', 'Lots of labor per acre: intensive.'], ['A banana plantation in Ecuador', 'Lots of labor and money per acre: intensive.'], ['Mixed crop and livestock farming in Iowa', 'Lots of inputs per acre: intensive.'],
        ['A cattle feedlot (CAFO) in Texas', 'Many animals on little land: intensive.'], ['Greenhouse tomatoes in the Netherlands', 'Huge inputs on small areas: intensive.'], ['A dairy farm in Wisconsin', 'Lots of labor and money per acre: intensive.'], ['A vineyard in California', 'Lots of work on small plots: intensive.']
      ]],
      ['Extensive', 'little labor or money spread over a large area', [
        ['Cattle ranching on the Great Plains', 'Few inputs over huge areas: extensive.'], ['Nomadic herding in Mongolia', 'Animals move across huge areas: extensive.'], ['Shifting cultivation in the Amazon', 'Few inputs, lots of land over time: extensive.'], ['Wheat farming in Kansas', 'Big machines over huge fields with few workers: extensive.'],
        ['Sheep stations in Australia', 'Huge areas, few inputs: extensive.'], ['Reindeer herding by the Sámi', 'Animals roam large areas: extensive.'], ['Camel herding by Bedouins', 'Animals move across large areas: extensive.'], ['Cattle ranching on Argentina’s Pampas', 'Few inputs over huge areas: extensive.']
      ]]
    ] },
    { u: 5, t: '5.6', q: 'Subsistence or commercial agriculture?', b: [
      ['Subsistence', 'grown mainly to feed the farm family', [
        ['Shifting cultivation in the Amazon rain forest', 'Food for the family: subsistence.'], ['A family plot in rural Malawi growing maize to eat', 'Food for the family: subsistence.'], ['Wet rice grown by a farm family in Bangladesh to eat', 'Food for the family: subsistence.'], ['Nomadic herders who live on their animals’ milk and meat', 'Food for the family: subsistence.'],
        ['A Maasai family raising cattle for milk, blood, and meat', 'Mostly for the family’s own use: subsistence.'], ['Slash-and-burn plots in the hills of Laos', 'Food for the family: subsistence.'], ['A farm family in Haiti growing beans and plantains for meals', 'Food for the family: subsistence.'], ['A small farm where almost nothing is sold', 'That is subsistence.']
      ]],
      ['Commercial', 'grown to sell for profit', [
        ['Wheat farming in Kansas', 'Grown to sell: commercial.'], ['A banana plantation in Ecuador', 'Grown to export and sell: commercial.'], ['A dairy farm in Wisconsin', 'Milk is sold: commercial.'], ['A cattle feedlot in Texas', 'Beef is sold: commercial.'],
        ['Soybean farms in Brazil', 'Grown to export: commercial.'], ['Tea estates in Kenya', 'Grown to export: commercial.'], ['Cut flowers grown in Dutch greenhouses', 'Grown to sell: commercial.'], ['Almond orchards in California', 'Grown to sell: commercial.']
      ]]
    ] },
    { u: 5, t: '5.4', q: 'Which agricultural revolution?', b: [
      ['First (Neolithic)', 'about 10,000 years ago: domesticating plants and animals', [
        ['Wheat domesticated in the Fertile Crescent', 'Domestication: First Agricultural Revolution.'], ['Rice domesticated in China', 'Domestication: First Agricultural Revolution.'], ['Maize domesticated in Mesoamerica', 'Domestication: First Agricultural Revolution.'], ['Goats and sheep tamed for herding', 'Animal domestication: First Agricultural Revolution.'],
        ['Hunter-gatherers settle into the first farming villages', 'The start of farming: First Agricultural Revolution.'], ['Potatoes domesticated in the Andes', 'Domestication: First Agricultural Revolution.'], ['People save seeds to plant next year', 'The beginning of farming: First Agricultural Revolution.'], ['Cattle domesticated for milk and work', 'Animal domestication: First Agricultural Revolution.']
      ]],
      ['Second', '1700s–1800s, alongside the Industrial Revolution', [
        ['Jethro Tull’s seed drill', 'A new farm tool of the 1700s: Second Agricultural Revolution.'], ['Four-field crop rotation in Britain', 'A 1700s farming improvement: Second Agricultural Revolution.'], ['The enclosure movement fences off common land', 'Changed land ownership in the 1700s–1800s: Second Agricultural Revolution.'], ['McCormick’s mechanical reaper', 'New machinery in the 1800s: Second Agricultural Revolution.'],
        ['Railroads carry grain to growing cities', 'Better transportation: Second Agricultural Revolution.'], ['Refrigerated rail cars carry meat long distances', 'New technology in the 1800s: Second Agricultural Revolution.'], ['Fewer farmers are needed, so people move to factory cities', 'Freed labor for industry: Second Agricultural Revolution.'], ['Steam-powered threshing machines', 'New machinery: Second Agricultural Revolution.']
      ]],
      ['Third (Green Revolution)', '1940s–1970s: high-yield seeds and chemicals', [
        ['High-yield IR8 rice in the Philippines', 'High-yield seeds: Green Revolution.'], ['Norman Borlaug’s high-yield wheat in Mexico', 'High-yield seeds: Green Revolution.'], ['India’s wheat harvest booms in Punjab in the late 1960s', 'High-yield wheat plus irrigation made Punjab India’s breadbasket in the Green Revolution.'], ['A package of high-yield seeds, synthetic fertilizer, pesticides, and irrigation', 'That package is the Green Revolution.'],
        ['Tube wells pump groundwater for new seed varieties in South Asia', 'Irrigation for high-yield seeds: Green Revolution.'], ['Had little success in sub-Saharan Africa', 'A known limit of the Green Revolution.'], ['Mexico’s wheat research program of the 1940s and 1950s', 'Where the Green Revolution began.'], ['Dwarf wheat that does not fall over under heavy grain', 'A high-yield seed: Green Revolution.']
      ]]
    ] },
    { u: 5, t: '5.2', q: 'Clustered, dispersed, or linear settlement?', b: [
      ['Clustered', 'homes grouped together; farmers travel out to fields', [
        ['A New England village with homes around the town common', 'Homes grouped together: clustered.'], ['A medieval European farm village where farmers walk out to the fields', 'Homes grouped together: clustered.'], ['A kibbutz in Israel', 'Homes grouped together: clustered.'], ['An Indian farm village with homes grouped together', 'Families live together in the village and walk out to their fields: clustered.'],
        ['A Maasai homestead with houses in a ring', 'Homes grouped together: clustered.'], ['A round village in Germany built around a central green', 'Homes face a shared green in the middle: clustered.'], ['Homes grouped around the only well in a desert', 'Grouped by a shared resource: clustered.'], ['Houses gathered around a church plaza in a Mexican village', 'Grouped together: clustered.']
      ]],
      ['Dispersed', 'homes spread out, each on its own land', [
        ['Midwest farmhouses, each on its own farm', 'Spread out: dispersed.'], ['Wyoming ranches miles apart', 'Spread out: dispersed.'], ['Sheep stations in the Australian outback', 'Spread out: dispersed.'], ['Homestead Act farms on the Great Plains', 'Each family on its own land: dispersed.'],
        ['Farmhouses scattered across the Canadian prairies', 'Spread out: dispersed.'], ['Cattle ranches on Argentina’s Pampas', 'Spread out: dispersed.'], ['Farms laid out on the township and range grid, one house per farm', 'Spread out: dispersed.'], ['A region where you can’t see your neighbor’s house', 'Spread out: dispersed.']
      ]],
      ['Linear', 'homes in a line along a river, road, or coast', [
        ['French long-lot farms along the St. Lawrence River', 'Homes in a line along the river: linear.'], ['Homes along a Louisiana bayou', 'A line along the water: linear.'], ['Villages along a canal', 'A line along the water: linear.'], ['Houses along a dike road in the Netherlands', 'A line along the road: linear.'],
        ['Villages along the Nile', 'A line along the river: linear.'], ['Towns strung along a railroad line', 'A line along the tracks: linear.'], ['A fishing village stretched along the coast', 'A line along the shore: linear.'], ['Houses lined up along the only road through a valley', 'A line along the road: linear.']
      ]]
    ] },
    { u: 5, t: '5.2', q: 'Which survey method?', b: [
      ['Metes and bounds', 'uses landmarks and distances; odd shapes', [
        ['“From the big oak, 200 paces to the creek”', 'Uses landmarks: metes and bounds.'], ['Property lines in colonial Virginia', 'The original colonies used metes and bounds.'], ['Irregular property shapes that follow streams and rocks', 'Lines follow natural landmarks, so shapes are uneven: metes and bounds.'], ['Property lines in Massachusetts', 'The original colonies used metes and bounds.'],
        ['Property lines in Pennsylvania', 'The original colonies used metes and bounds.'], ['Kentucky’s uneven farm boundaries', 'Kentucky used metes and bounds.'], ['Boundaries marked by trees, walls, and streams', 'Landmarks mark the lines: metes and bounds.'], ['Tennessee’s uneven farm boundaries', 'Tennessee used metes and bounds.']
      ]],
      ['Township and range', 'a square grid of 6-mile townships and 1-mile sections', [
        ['Iowa’s checkerboard fields', 'Iowa was surveyed into square-mile sections: township and range.'], ['Square-mile sections of 640 acres', 'Each section is 1 square mile: township and range.'], ['The Land Ordinance of 1785', 'This law created the township and range grid for western lands.'], ['Roads every mile in Kansas', 'Roads follow the section lines of the grid: township and range.'],
        ['Townships of 36 sections', 'Each 6-by-6-mile township holds 36 sections: township and range.'], ['Nebraska’s square farms', 'Nebraska was surveyed on the grid: township and range.'], ['A grid of fields seen from a plane over the Midwest', 'The square pattern comes from township and range.'], ['Homestead Act claims of 160 acres (a quarter section)', 'A quarter of a 640-acre section: township and range.']
      ]],
      ['Long lot', 'long, narrow strips that each touch a river', [
        ['Farms along the St. Lawrence River in Quebec', 'French settlers gave each farm a narrow strip to the river: long lot.'], ['Farms along rivers in Louisiana', 'French settlers used narrow strips back from the river: long lot.'], ['Narrow strips running back from a river', 'That is the long-lot shape.'], ['A system that gives every farm river access', 'Long lots let every farm touch the river, the main road of the time.'],
        ['French colonial land division', 'French settlers in North America used long lots.'], ['Detroit’s old “ribbon farms”', 'Detroit was French first; its narrow farms ran back from the river: long lot.'], ['Spanish porciones along the Rio Grande in Texas', 'Long, narrow strips to the river: long lot.'], ['Fields ten times longer than they are wide, starting at a river', 'Long and narrow from the river: long lot.']
      ]]
    ] },
    { u: 5, t: '5.8', q: 'Which Von Thünen ring (counting out from the market)?', b: [
      ['Ring 1: market gardening and dairy', 'perishable and costly to move', [
        ['Fresh milk', 'Spoils fast, so it is made close to market: Ring 1.'], ['Lettuce', 'Spoils fast: Ring 1.'], ['Strawberries', 'Spoil fast: Ring 1.'], ['Tomatoes', 'Spoil fast: Ring 1.'],
        ['Cut flowers', 'Wilt fast: Ring 1.'], ['Fresh herbs', 'Spoil fast: Ring 1.'], ['Spinach', 'Spoils fast: Ring 1.'], ['Raspberries', 'Spoil fast: Ring 1.']
      ]],
      ['Ring 2: forest', 'heavy wood for fuel and building', [
        ['Firewood', 'Heavy and needed daily, so it stays close: Ring 2.'], ['Lumber', 'Heavy to haul: Ring 2.'], ['Logs for building houses', 'Heavy to haul: Ring 2.'], ['Fence posts', 'Heavy wood: Ring 2.'],
        ['Charcoal for cooking', 'Made from wood: Ring 2.'], ['Wood for furniture', 'Heavy wood: Ring 2.'], ['Timber for barns', 'Heavy wood: Ring 2.'], ['Wooden shingles', 'Wood products: Ring 2.']
      ]],
      ['Ring 3: grains and field crops', 'light, does not spoil quickly', [
        ['Wheat', 'Keeps well and is fairly light: Ring 3.'], ['Oats', 'Keeps well: Ring 3.'], ['Rye', 'Keeps well: Ring 3.'], ['Barley', 'Keeps well: Ring 3.'],
        ['Dried corn', 'Keeps well: Ring 3.'], ['Soybeans', 'A field crop that keeps well: Ring 3.'], ['Sacks of grain that keep for months', 'Grain is light for its value and does not spoil, so it can travel from farther out: Ring 3.'], ['Field crops that are cheap to ship', 'Cheap to haul, so they can grow farther from market: Ring 3.']
      ]],
      ['Ring 4: ranching', 'animals walk to market; needs lots of cheap land', [
        ['Beef cattle on open range', 'Animals walk to market: Ring 4.'], ['Sheep grazing', 'Needs lots of cheap land: Ring 4.'], ['Wool from sheep ranches', 'Wool keeps and sheep need lots of cheap land: Ring 4.'], ['Goats grazing on rough pasture', 'Needs lots of land: Ring 4.'],
        ['Horses raised on large pastures', 'Needs lots of land: Ring 4.'], ['Livestock grazing on the cheapest land', 'Grazing needs the most land, so it goes where land is cheapest: Ring 4.'], ['Herds driven to market on foot', 'Animals walk themselves: Ring 4.'], ['A cattle ranch far from the city', 'Cattle can walk to market and need lots of cheap land: Ring 4.']
      ]]
    ] },
    { u: 5, t: '5.3', q: 'Which agricultural hearth domesticated it first?', b: [
      ['Fertile Crescent (Southwest Asia)', '', [
        ['Wheat', 'First domesticated in the Fertile Crescent of Southwest Asia.'], ['Barley', 'First domesticated in the Fertile Crescent of Southwest Asia.'], ['Lentils', 'First domesticated in the Fertile Crescent of Southwest Asia.'], ['Chickpeas', 'First domesticated in the Fertile Crescent of Southwest Asia.'],
        ['Peas', 'First domesticated in the Fertile Crescent of Southwest Asia.'], ['Flax', 'First domesticated in the Fertile Crescent of Southwest Asia.'], ['Sheep', 'First domesticated in the Fertile Crescent of Southwest Asia.'], ['Goats', 'First domesticated in the Fertile Crescent of Southwest Asia.']
      ]],
      ['Mesoamerica', '', [
        ['Maize (corn)', 'Mesoamerica (southern Mexico).'], ['Chili peppers', 'First domesticated in Mesoamerica (southern Mexico and Central America).'], ['Avocado', 'First domesticated in Mesoamerica (southern Mexico and Central America).'], ['Turkey', 'First domesticated in Mesoamerica (southern Mexico and Central America).'],
        ['Vanilla', 'First domesticated in Mesoamerica (southern Mexico and Central America).'], ['Agave', 'First domesticated in Mesoamerica (southern Mexico and Central America).'], ['Squash', 'Squash was first domesticated in Mexico: Mesoamerica.'], ['Papaya', 'First domesticated in Mesoamerica (southern Mexico and Central America).']
      ]],
      ['East Asia (China)', '', [
        ['Rice', 'Rice was domesticated along China’s Yangtze River: East Asia.'], ['Millet', 'First domesticated in northern China: East Asia.'], ['Soybeans', 'First domesticated in northern China: East Asia.'], ['Tea', 'First domesticated in China: East Asia.'],
        ['Silkworms', 'First domesticated in China: East Asia.'], ['Peaches', 'First domesticated in China: East Asia.'], ['Chinese cabbage', 'First domesticated in China: East Asia.'], ['Mandarin oranges', 'Southern China: East Asia.']
      ]],
      ['Andes (South America)', '', [
        ['Potatoes', 'First domesticated in the Andes of South America.'], ['Quinoa', 'First domesticated in the Andes of South America.'], ['Llamas', 'First domesticated in the Andes of South America.'], ['Alpacas', 'First domesticated in the Andes of South America.'],
        ['Guinea pigs', 'First domesticated in the Andes of South America.'], ['Lima beans', 'Named for Lima, Peru: the Andes.']
      ]]
    ] },

    /* ---------- Unit 6 ---------- */
    { u: 6, t: '6.1', q: 'Site or situation?', b: [
      ['Site', 'the physical traits of the place itself', [
        ['Built on a hill for defense', 'A trait of the land itself: site.'], ['Paris began on an island in the Seine River', 'The physical setting: site.'], ['Next to a deep natural harbor', 'A physical trait of the place: site.'], ['Flat land with fresh water', 'Physical traits: site.'],
        ['New Orleans is partly below sea level', 'A physical trait of the land: site.'], ['Manhattan’s hard bedrock holds up skyscrapers', 'A physical trait: site.'], ['Mexico City sits on an old lake bed', 'A physical trait: site.'], ['Denver is about a mile above sea level', 'Elevation is a site trait.']
      ]],
      ['Situation', 'where the place is compared to other places; its connections', [
        ['Chicago links the Great Lakes to the Mississippi River system', 'Connections to other places: situation.'], ['Singapore sits on a major shipping lane, the Strait of Malacca', 'Connections: situation.'], ['Istanbul controls the Bosporus between the Black Sea and the Mediterranean', 'Relative location: situation.'], ['A border city whose factories serve both the U.S. and Mexico', 'Relative location: situation.'],
        ['Atlanta is a hub for interstates and one of the world’s busiest airports', 'Connections: situation.'], ['St. Louis grew as the “Gateway to the West”', 'Relative location: situation.'], ['A town halfway between two big cities on a highway', 'Relative location: situation.'], ['Dubai sits between Europe and Asia on air routes', 'Connections: situation.']
      ]]
    ] },
    { u: 6, t: '6.5', q: 'Which U.S. city model?', b: [
      ['Burgess (concentric zone)', '', [
        ['Rings around the CBD', 'Rings around one center are the Burgess concentric zone model.'], ['A zone in transition right next to the CBD', 'Burgess’s second ring, with old housing and businesses moving in.'], ['A commuter zone as the outer ring', 'Burgess’s outermost ring, where commuters live.'], ['Based on 1920s Chicago', 'Burgess studied Chicago in the 1920s.'],
        ['Wealthier people live farther out, ring by ring', 'In Burgess, income rises with each ring out from the CBD.'], ['Groups move outward one ring at a time (invasion and succession)', 'Burgess said newcomers push older groups outward ring by ring.'], ['A ring of working-class homes outside the zone in transition', 'Burgess’s third ring.'], ['Concentric zones', 'Concentric means rings around one center: Burgess.']
      ]],
      ['Hoyt (sector)', '', [
        ['Wedges that follow transportation lines', 'Hoyt said land uses grow outward in wedges along roads and rails.'], ['A high-rent sector stretches out from the CBD', 'A wedge of wealthy homes: Hoyt’s sector model.'], ['Factories line a railroad in one wedge', 'Industry grows along transportation in a wedge: Hoyt.'], ['Low-income housing next to the industrial wedge', 'Hoyt put low-income homes beside the factory sector.'],
        ['Pie-slice shaped zones', 'Sectors look like pie slices: Hoyt.'], ['Published by Homer Hoyt in 1939', 'Hoyt’s sector model.'], ['Wealthy homes follow a scenic lakeshore outward in one wedge', 'A high-rent wedge along an attractive feature: Hoyt.'], ['The sector model', 'Hoyt’s model.']
      ]],
      ['Harris and Ullman (multiple nuclei)', '', [
        ['Several centers of activity, not just one CBD', 'Many nuclei (centers): Harris and Ullman.'], ['An airport attracts hotels and warehouses around it', 'The airport becomes its own center: multiple nuclei.'], ['A university creates its own business center', 'A second center grows around the campus: multiple nuclei.'], ['Heavy industry in an outlying district far from wealthy homes', 'Harris and Ullman put heavy industry in its own outlying nucleus.'],
        ['Similar activities cluster together', 'Harris and Ullman said like activities attract each other.'], ['Some activities repel each other, like factories and rich neighborhoods', 'Harris and Ullman said some uses push each other away.'], ['Published in 1945', 'Harris and Ullman published the multiple nuclei model in 1945.'], ['The multiple nuclei model', 'Harris and Ullman’s model.']
      ]],
      ['Galactic (peripheral)', '', [
        ['Edge cities at beltway exits', 'Edge cities on the ring highway are the heart of the galactic model.'], ['A beltway (ring highway) around the central city', 'The beltway ties the galactic city together.'], ['Office parks clustered at highway interchanges', 'Jobs move to highway exits: galactic model.'], ['Tysons, Virginia, beside the Capital Beltway', 'A classic edge city on a beltway: galactic model.'],
        ['Nodes connected by a ring highway', 'The galactic (peripheral) model.'], ['The peripheral model by Chauncy Harris', 'Another name for the galactic model.'], ['Malls and offices built where the beltway meets other highways', 'Edge cities at interchanges: galactic model.'], ['The central city is just one part of a car-based metro ring', 'In the galactic model the old CBD is only one node of many.']
      ]]
    ] },
    { u: 6, t: '6.5', q: 'Which world city model?', b: [
      ['Latin American (Griffin-Ford)', '', [
        ['A spine of shops and offices running out from the CBD', 'The commercial spine is a Griffin-Ford feature.'], ['An elite residential sector next to the spine', 'Wealthy homes line the spine in Griffin-Ford.'], ['A zone of maturity', 'Older, well-built homes with services: Griffin-Ford.'], ['A zone of in situ accretion', 'Homes improved bit by bit over time: Griffin-Ford.'],
        ['Peripheral squatter settlements', 'Self-built homes at the edge: Griffin-Ford.'], ['A disamenity sector', 'The poorest area, often near dumps or steep slopes: Griffin-Ford.'], ['A central plaza with a cathedral from Spanish colonial days', 'Spanish colonial planning shapes the Latin American city.'], ['Made by Griffin and Ford', 'Griffin and Ford built the Latin American city model.']
      ]],
      ['Sub-Saharan African (de Blij)', '', [
        ['Three CBDs: colonial, traditional, and market', 'Three centers are the key de Blij feature.'], ['Ethnic and mixed neighborhoods', 'De Blij shows neighborhoods by ethnic group around the CBDs.'], ['Informal satellite townships', 'Self-built townships at the edge: de Blij.'], ['A mining and manufacturing zone', 'De Blij includes a zone for mining and factories.'],
        ['An open-air market zone', 'The market zone is one of de Blij’s three centers.'], ['A traditional CBD with low buildings', 'One of de Blij’s three centers.'], ['A colonial CBD with high-rises', 'Built by colonial powers: one of de Blij’s three centers.'], ['Made by Harm de Blij', 'De Blij built the sub-Saharan African city model.']
      ]],
      ['Southeast Asian (McGee)', '', [
        ['An old colonial port zone at the center', 'McGee’s city is built around the port.'], ['A Western commercial zone', 'A McGee zone for Western businesses.'], ['An alien commercial zone of Chinese merchants', 'McGee’s name for the Chinese merchant zone.'], ['A government zone', 'A McGee zone near the port.'],
        ['A market gardening zone at the edge', 'Farms at the edge feed the city: McGee.'], ['An industrial estate on the outskirts', 'New factories on the edge: McGee.'], ['The port, not a single CBD, is the focus', 'McGee’s key idea: the port is the center.'], ['Made by T. G. McGee', 'McGee built the Southeast Asian city model.']
      ]]
    ] },
    { u: 6, t: '6.11', q: 'Urban sprawl or smart growth?', b: [
      ['Urban sprawl', 'low-density, car-dependent growth', [
        ['Low-density subdivisions built on former farmland', 'Spreading homes thinly over farmland is sprawl.'], ['Leapfrog development that skips over land', 'Jumping past empty land spreads the city out: sprawl.'], ['Strip malls along a highway', 'Car-only shopping strips are sprawl.'], ['Cul-de-sac neighborhoods far from jobs', 'Long car trips to work: sprawl.'],
        ['Big-box stores surrounded by huge parking lots', 'Built for cars, using lots of land: sprawl.'], ['Needing a car for every trip', 'Car dependence is a sign of sprawl.'], ['Single-use zoning that keeps homes far from stores', 'Separated uses force driving: sprawl.'], ['Office parks you can reach only by car', 'Car-only job sites are sprawl.']
      ]],
      ['Smart growth and new urbanism', 'denser, walkable, mixed-use growth', [
        ['Mixed-use buildings with shops below apartments', 'Mixing uses makes places walkable: smart growth.'], ['Walkable neighborhoods with sidewalks and nearby stores', 'Walkability is a new urbanism goal.'], ['A greenbelt of protected land around London', 'Limits sprawl: smart growth.'], ['Portland, Oregon’s urban growth boundary', 'Limits sprawl: smart growth.'],
        ['Infill housing on empty city lots', 'Building inside the city instead of on farmland: smart growth.'], ['Transit-oriented development near train stations', 'Dense homes near transit cut car trips: smart growth.'], ['Protected bike lanes', 'Safer biking cuts car trips: smart growth.'], ['Cleaning up a brownfield and building homes on it', 'Reusing old industrial land saves farmland: smart growth.']
      ]]
    ] },
    { u: 6, t: '6.4', q: 'Low-order or high-order good or service?', b: [
      ['Low-order', 'bought often; small range and threshold; found in small places', [
        ['Gas station', 'Bought often, found almost everywhere: low-order.'], ['Grocery store', 'People shop for food often, so even small towns have one: low-order.'], ['Convenience store', 'Needs few customers and is bought often: low-order.'], ['Fast-food restaurant', 'Cheap and bought often, with a small threshold: low-order.'],
        ['Barber shop', 'Needed often and needs few customers: low-order.'], ['Dry cleaner', 'Used often, needs a small market: low-order.'], ['Pharmacy', 'Used often, found in most towns: low-order.'], ['Post office', 'Found even in small villages: low-order.']
      ]],
      ['High-order', 'bought rarely; large range and threshold; found only in big places', [
        ['A major league stadium', 'Needs a huge market: high-order.'], ['A specialized cancer hospital', 'Needs a huge population to support it, and people travel far: high-order.'], ['A luxury car dealer', 'Bought rarely and needs many wealthy buyers: high-order.'], ['An opera house', 'Needs a big city audience: high-order.'],
        ['An international airport', 'Serves a whole region: high-order.'], ['A designer fashion store', 'Needs many wealthy shoppers, found only in big cities: high-order.'], ['A university research hospital', 'Draws patients from a huge area: high-order.'], ['A world-class art museum', 'People travel far for it, and it needs a big city: high-order.']
      ]]
    ] },

    /* ---------- Unit 7 ---------- */
    { u: 7, t: '7.2', q: 'Which economic sector?', pick: 4, b: [
      ['Primary', 'takes resources from the earth', [
        ['Farmer', 'Grows crops from the land: primary.'], ['Coal miner', 'Takes coal from the earth: primary.'], ['Logger', 'Cuts trees from the forest: primary.'], ['Commercial fisher', 'Takes fish from the sea: primary.'],
        ['Oil driller', 'Pumps oil from the ground: primary.'], ['Rancher', 'Raises animals on the land: primary.'], ['Quarry worker', 'Takes stone from the earth: primary.'], ['Forester planting trees for timber', 'Works with a natural resource, the forest: primary.']
      ]],
      ['Secondary', 'makes or builds things from raw materials', [
        ['Car assembly line worker', 'Builds a product from parts: secondary.'], ['Steel mill worker', 'Turns iron ore into steel: secondary.'], ['Worker in a bread factory', 'Turns flour into a product: secondary.'], ['Textile mill worker', 'Turns fiber into cloth: secondary.'],
        ['Oil refinery worker', 'Turns crude oil into gasoline: secondary.'], ['Construction worker', 'Builds things: secondary.'], ['Shipbuilder', 'Builds ships: secondary.'], ['Brewery worker', 'Processes grain into a product: secondary.']
      ]],
      ['Tertiary', 'provides services to people', [
        ['Cashier', 'Serves customers: tertiary.'], ['Nurse', 'Provides a health service to people: tertiary.'], ['Waiter', 'Serves customers: tertiary.'], ['Truck driver', 'Transportation is a service: tertiary.'],
        ['Hairstylist', 'Provides a personal service: tertiary.'], ['Bank teller', 'Provides a service: tertiary.'], ['Hotel housekeeper', 'Provides a service: tertiary.'], ['Retail clerk', 'Sells to customers: tertiary.']
      ]],
      ['Quaternary', 'works with information and knowledge', [
        ['Software developer', 'Works with information: quaternary.'], ['Data analyst', 'Works with information: quaternary.'], ['Research scientist', 'Creates knowledge: quaternary.'], ['Financial analyst', 'Works with information: quaternary.'],
        ['IT consultant', 'Works with information technology: quaternary.'], ['Engineer designing new microchips', 'Research and design: quaternary.'], ['Market research analyst', 'Works with information: quaternary.'], ['Web designer', 'Works with information: quaternary.']
      ]],
      ['Quinary', 'top decision-makers', [
        ['CEO of a big company', 'Makes the top decisions: quinary.'], ['Head of a government agency', 'Makes top-level decisions: quinary.'], ['University president', 'Top decision-maker: quinary.'], ['Hospital CEO', 'Top decision-maker: quinary.'],
        ['Chair of the Federal Reserve', 'Top decision-maker for the economy: quinary.'], ['Director of a national science agency', 'Top decision-maker: quinary.'], ['Governor of a state', 'Top government decision-maker: quinary.'], ['Editor-in-chief of a major news organization', 'Top decision-maker in media: quinary.']
      ]]
    ] },
    { u: 7, t: '7.5', q: 'Which Rostow stage?', pick: 4, b: [
      ['Traditional society', '', [
        ['Most people farm just to feed their families', 'Subsistence farming is the base of Rostow’s first stage, traditional society.'], ['Little technology and little trade', 'Rostow’s first stage: traditional society.'], ['Hand tools and animal power', 'No modern technology yet: traditional society.'], ['Almost no factories', 'Industry has not started: traditional society.'],
        ['Most wealth is in land', 'Land, not factories, is wealth: traditional society.'], ['Very little saving or investment', 'No money is set aside for growth yet: traditional society.'], ['Few roads or ports', 'Little infrastructure: traditional society.'], ['Life changes little from one generation to the next', 'Rostow’s first stage is stuck in place: traditional society.']
      ]],
      ['Preconditions for take-off', '', [
        ['Investment in roads, ports, and schools begins', 'Building the base for growth: preconditions for take-off.'], ['A class of entrepreneurs appears', 'People ready to start businesses: preconditions for take-off.'], ['Farming becomes more commercial', 'Farms start selling surplus: preconditions for take-off.'], ['Banks start lending to new businesses', 'Money becomes available for growth: preconditions for take-off.'],
        ['Foreign aid builds the first power plants', 'Infrastructure for future growth: preconditions for take-off.'], ['New ideas from abroad, like science and technology, spread', 'New ideas set the stage: preconditions for take-off.'], ['A stronger central government organizes the economy', 'A government able to support growth: preconditions for take-off.'], ['The first steps toward industry', 'Getting ready to industrialize: preconditions for take-off.']
      ]],
      ['Take-off', '', [
        ['A few key industries, like textiles, grow very fast', 'A few leading industries drive growth: take-off.'], ['Manufacturing booms in one region', 'Fast growth in a few places: take-off.'], ['Workers move from farms to factories', 'Industry takes off and pulls in workers: take-off.'], ['Investment jumps to over 10% of national income', 'Rostow’s test for take-off.'],
        ['Growth becomes normal, year after year', 'Rostow said growth becomes the normal condition at take-off.'], ['A short burst of industrial growth over a few decades', 'Take-off lasts a few decades.'], ['New factories cluster in a few cities', 'Growth is still concentrated: take-off.'], ['Profits from new industries are reinvested in more factories', 'Reinvestment keeps growth going: take-off.']
      ]],
      ['Drive to maturity', '', [
        ['Industry spreads to many different products', 'The economy diversifies: drive to maturity.'], ['Technology spreads across the whole economy', 'Modern technology reaches every industry: drive to maturity.'], ['The country now makes its own machines', 'Less dependent on imports: drive to maturity.'], ['A growing skilled workforce', 'More skills for more complex industry: drive to maturity.'],
        ['Fewer imports needed as industry diversifies', 'The country makes more of what it needs: drive to maturity.'], ['Steel, chemicals, and electrical goods replace early textile mills', 'Heavier, more varied industry: drive to maturity.'], ['Growth spreads beyond the first industrial regions', 'Development spreads across the country: drive to maturity.'], ['Less reliance on one or two industries', 'A diversified economy: drive to maturity.']
      ]],
      ['High mass consumption', '', [
        ['Most workers have service jobs', 'Services dominate in Rostow’s last stage, high mass consumption.'], ['People buy cars, appliances, and luxuries', 'Spending on consumer goods: high mass consumption.'], ['Big spending on welfare and social programs', 'Rostow said rich countries spend more on welfare: high mass consumption.'], ['Suburbs fill with consumer goods', 'Buying goods for comfort is the focus: high mass consumption.'],
        ['Most families own durable goods like refrigerators', 'Durable consumer goods are everywhere: high mass consumption.'], ['High incomes for most people', 'Wealth is widespread: high mass consumption.'], ['Spending focuses on comfort, not survival', 'Rostow’s last stage is about consumer spending: high mass consumption.'], ['A huge market for consumer products', 'Most people can afford consumer goods: high mass consumption.']
      ]]
    ] },
    { u: 7, t: '7.5', q: 'Core, semi-periphery, or periphery (world-systems theory)?', b: [
      ['Core', 'high wages, high tech, control of the world economy', [
        ['The United States', 'Rich, high-tech, home to many global companies: core.'], ['Germany', 'Rich, high-tech, and a major exporter: core.'], ['Japan', 'Rich, high-tech, home to global companies: core.'], ['The United Kingdom', 'Rich and a global finance center: core.'],
        ['Headquarters of global corporations', 'Control of the world economy sits in the core.'], ['High-wage, high-tech jobs', 'A core trait.'], ['Most of the world’s research and design', 'Knowledge and innovation are core traits.'], ['Imports raw materials and sells finished goods', 'The core profits from finished goods: a core trait.']
      ]],
      ['Semi-periphery', 'a mix of core and periphery traits', [
        ['China', 'Huge manufacturing base but many lower-wage jobs: semi-periphery.'], ['Brazil', 'Industrializing, with both modern industry and poverty: semi-periphery.'], ['India', 'Fast-growing industry and services, but many poor workers: semi-periphery.'], ['Mexico', 'Factories make goods for the core, at middle wages: semi-periphery.'],
        ['South Africa', 'The most industrialized economy in Africa, with deep inequality: semi-periphery.'], ['Factories making goods for core markets, at middle wages', 'Industrializing, but not yet core: semi-periphery.'], ['Exploited by the core but exploits the periphery', 'Wallerstein’s description of the semi-periphery.'], ['Fast-growing cities with both modern towers and slums', 'A mix of core and periphery traits: semi-periphery.']
      ]],
      ['Periphery', 'low wages, raw materials, little control', [
        ['Chad', 'Low incomes, exports raw materials, little industry: periphery.'], ['Haiti', 'Low incomes and weak infrastructure: periphery.'], ['Niger', 'Low incomes, exports raw materials: periphery.'], ['Mali', 'Low incomes, exports raw materials: periphery.'],
        ['Afghanistan', 'Low incomes and little industry: periphery.'], ['Exports mostly raw materials or a single cash crop', 'Depends on the core’s buyers: periphery.'], ['Low-wage, labor-intensive jobs', 'A periphery trait.'], ['Weak infrastructure and little industry', 'A periphery trait.']
      ]]
    ] },
    { u: 7, t: '7.2', q: 'Formal or informal economy?', b: [
      ['Formal', 'registered, taxed, and counted in GDP', [
        ['A cashier at a grocery chain paid by paycheck', 'Taxed and recorded: formal.'], ['A worker at a factory with a contract', 'A contract and paycheck are recorded and taxed: formal.'], ['A registered restaurant that pays sales tax', 'Registered and taxed: formal.'], ['A government clerk', 'A recorded, taxed job: formal.'],
        ['A bank teller', 'A recorded, taxed job: formal.'], ['A hospital nurse', 'A recorded, taxed job: formal.'], ['A shop owner with a business license who pays taxes', 'Licensed and taxed: formal.'], ['A teacher at a public school', 'A recorded, taxed job: formal.']
      ]],
      ['Informal', 'unregistered, untaxed, and not counted in GDP', [
        ['A street vendor selling snacks without a license', 'Unlicensed and untaxed: informal.'], ['An unregistered motorcycle taxi', 'Not registered or taxed: informal.'], ['A teen paid cash to babysit, with nothing reported', 'Cash, not reported or taxed: informal.'], ['Waste pickers selling recyclables from a city dump', 'Unregistered work: informal.'],
        ['Selling homemade food at a roadside stand with no permit', 'No permit, no taxes: informal.'], ['A day laborer paid in cash with no contract', 'No contract, nothing recorded: informal.'], ['A shoe shiner in a busy market', 'Unregistered cash work: informal.'], ['Hair braiding at home for cash, with nothing reported', 'Cash, not reported: informal.']
      ]]
    ] },
    { u: 7, t: '7.6', q: 'Where should the factory go (Weber)?', b: [
      ['Near the raw materials', 'weight-losing (bulk-reducing): the product is lighter than its inputs', [
        ['Copper smelting', 'Most of the ore is waste rock, so process it near the mine.'], ['A steel mill (iron ore plus coal)', 'The inputs weigh much more than the steel.'], ['A paper mill', 'Logs weigh more than the paper.'], ['A sugar mill that crushes cane', 'Cane weighs much more than the sugar.'],
        ['A sawmill', 'Logs lose weight as they are cut.'], ['Cheese making', 'Milk weighs much more than the cheese.'], ['Orange juice concentrate in Florida', 'Oranges weigh more than the concentrate.'], ['Crushing ore at the mine', 'Ships less waste rock.']
      ]],
      ['Near the market', 'weight-gaining (bulk-gaining) or perishable products', [
        ['Soft drink bottling', 'Adds water, so the product is heavier than its inputs.'], ['A brewery', 'Adds water: bulk-gaining.'], ['Car assembly', 'Parts become a bulky car: bulk-gaining.'], ['Refrigerator assembly', 'Parts become a bulky product: bulk-gaining.'],
        ['Ready-mix concrete', 'Heavy and hardens fast, so it is made near buyers.'], ['A daily newspaper printing plant', 'Perishable news must reach readers fast.'], ['A fresh bread bakery', 'Perishable, so it is near buyers.'], ['Bagged ice', 'Melts, so it is made near buyers.']
      ]]
    ] },
    { u: 7, t: '7.7', q: 'Fordist or post-Fordist production?', b: [
      ['Fordist', 'mass production of standard goods', [
        ['A moving assembly line making one standard model', 'Mass production of one product: Fordist.'], ['Big warehouses of stockpiled parts', 'Fordist plants kept huge stockpiles (“just in case”).'], ['Each worker repeats one simple task', 'Fordist assembly lines split work into simple steps.'], ['Mass production for a mass market', 'The core idea of Fordism.'],
        ['Ford’s Model T in “any color as long as it’s black”', 'One standard product for everyone: Fordist.'], ['One huge plant does every step in one place', 'Big, all-in-one plants were the Fordist model.'], ['Lifetime jobs at one big plant with a strong union', 'Typical of the Fordist era.'], ['Huge factories in Detroit in the 1920s', 'The birthplace of Fordism.']
      ]],
      ['Post-Fordist', 'flexible production and global supply chains', [
        ['Just-in-time delivery of parts', 'Parts arrive only when needed: post-Fordist.'], ['Small batches for niche markets', 'Flexible production: post-Fordist.'], ['Outsourcing parts to other countries', 'Production spread around the world: post-Fordist.'], ['Teams of workers with many skills', 'Flexible workers: post-Fordist.'],
        ['Products customized for each buyer', 'Flexible production: post-Fordist.'], ['Global supply chains', 'Parts and steps spread across many countries: post-Fordist.'], ['Lean manufacturing, like the Toyota Production System', 'Cuts waste and stock: post-Fordist.'], ['Temporary and contract workers', 'A flexible workforce: post-Fordist.']
      ]]
    ] }
  ];

  function sortItem(s) {
    var bi = s.b.map(function (b, i) { return i; });
    if (s.pick && bi.length > s.pick) bi = shuffle(bi).slice(0, s.pick).sort();
    var bins = bi.map(function (i) { return { n: s.b[i][0], d: s.b[i][1] }; });
    var want = bins.length === 2 ? 6 : (Math.random() < 0.5 ? 5 : 6), ex = [], rest = [];
    bi.forEach(function (i, k) {
      var pool = shuffle(s.b[i][2]);
      ex.push({ b: k, t: pool[0][0], why: pool[0][1] });
      pool.slice(1).forEach(function (p) { rest.push({ b: k, t: p[0], why: p[1] }); });
    });
    ex = shuffle(ex.concat(shuffle(rest).slice(0, Math.max(0, want - ex.length))));
    var right = bins.map(function (b, k) { return b.n + ': ' + ex.filter(function (e) { return e.b === k; }).map(function (e) { return e.t; }).join('; '); }).join('. ');
    return { u: s.u, t: s.t, render: sortRender, sq: s.q, bins: bins, ex: ex, skill: 'sort',
      q: 'Sort it: ' + esc(s.q), ch: [{ t: 'The right sort', ok: true, why: esc(right) + '.' }] };
  }

  function sortRender(el, it, done, opts) {
    var ex = it.ex, bins = it.bins, sel = -1, placed = 0, misses = [], tst = test(opts);
    var sayAll = it.sq + '. The boxes: ' + bins.map(function (b) { return b.n + (b.d ? ', ' + b.d : ''); }).join('. ') + '. The examples: ' + ex.map(function (e) { return e.t; }).join('. ');
    el.innerHTML = '<div class="qtxt">' + esc(it.sq) + ' ' + say(sayAll) + '</div><p class="small" style="margin:4px 0 0">Tap an example, then tap the box it belongs in.</p>' +
      '<div class="sort-pool">' + ex.map(function (e, i) { return '<button class="sort-ex" type="button" data-e="' + i + '">' + esc(e.t) + '</button>'; }).join('') + '</div>' +
      '<div class="sort-bins b' + bins.length + '">' + bins.map(function (b, k) { return '<button class="sort-bin" type="button" data-b="' + k + '"><span class="sort-bn">' + esc(b.n) + '</span>' + (b.d ? '<span class="sort-bd">' + esc(b.d) + '</span>' : '') + '<span class="sort-in"></span></button>'; }).join('') + '</div><div class="fb"></div>';
    var fb = el.querySelector('.fb');
    function binsReady(on) { el.querySelectorAll('.sort-bin').forEach(function (b) { b.classList.toggle('ready', on); }); }
    el.querySelectorAll('.sort-ex').forEach(function (b) {
      b.onclick = function () {
        el.querySelectorAll('.sort-ex').forEach(function (x) { x.classList.remove('picked'); });
        sel = +b.dataset.e; b.classList.add('picked'); binsReady(true);
      };
    });
    el.querySelectorAll('.sort-bin').forEach(function (b) {
      b.onclick = function () {
        if (placed === ex.length) return;
        if (sel < 0) { fb.innerHTML = '<div class="small" style="margin-top:8px">Tap an example first, then tap its box.</div>'; return; }
        var e = ex[sel], k = +b.dataset.b, ok = k === e.b, eb = el.querySelector('[data-e="' + sel + '"]');
        var chip = document.createElement('span'); chip.className = 'sort-chip'; chip.textContent = e.t;
        if (!ok) {
          misses.push({ e: e, k: k });
          b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 450);
        }
        if (tst) { chip.className += ' plain'; b.querySelector('.sort-in').appendChild(chip); }
        else {
          if (!ok) {
            chip.className += ' miss';
            var why = 'Not ' + bins[k].n + '. “' + e.t + '” goes in ' + bins[e.b].n + '. ' + e.why;
            fb.innerHTML = '<div class="msg bad">❌ <b>Not ' + esc(bins[k].n) + '.</b> “' + esc(e.t) + '” goes in <b>' + esc(bins[e.b].n) + '</b>. ' + esc(e.why) + ' ' + say(why) + '</div>';
          } else fb.innerHTML = '';
          el.querySelector('.sort-bin[data-b="' + e.b + '"] .sort-in').appendChild(chip);
        }
        if (eb) eb.remove(); sel = -1; placed++; binsReady(false);
        if (placed === ex.length) {
          var good = misses.length === 0;
          var missTxt = misses.map(function (m) { return '“' + m.e.t + '” is ' + bins[m.e.b].n + ', not ' + bins[m.k].n + '. ' + m.e.why; }).join(' ');
          if (!tst) {
            var sum = good ? 'All sorted with no mistakes!' : 'All sorted, with ' + plural(misses.length, 'mistake') + '. The yellow ones are the examples you missed.';
            fb.innerHTML = (good ? '' : fb.innerHTML) + '<div class="msg ' + (good ? 'good' : 'info') + '">' + (good ? '✅ <b>' + sum + '</b>' : '🔁 <b>' + sum + '</b>') + ' ' + say(sum + ' ' + missTxt) + '</div>';
          }
          done(good, { t: good ? 'Sorted with no mistakes' : plural(misses.length, 'mistake'), why: good ? 'Every example went in the right box.' : esc(missTxt) });
        }
      };
    });
  }

  function uOpen(k) { return !window.ASLF || window.ASLF.show('u' + k); }  // 2026-12-11 Teacher Portal: all-units drills skip closed units
  function setsFor(u) { return SORTS.filter(function (s) { return u ? s.u === u : uOpen(s.u); }); }
  function fill(list, n) {
    // n items from list; reuse (with new examples) when the list is short, never the same set twice in a row
    var out = [], bag = [];
    while (out.length < n && list.length) {
      if (!bag.length) { bag = shuffle(list); if (out.length && list.length > 1 && bag[0] === out[out.length - 1].src) bag.push(bag.shift()); }
      out.push({ src: bag.shift() });
    }
    return out.map(function (o) { return o.src; });
  }
  HG.drill.sort = {
    name: 'Sort it', icon: '🗂️', blurb: 'Which kind is this? Tap each example, then tap its box.',
    make: function (u, n) { return fill(setsFor(u), n).map(sortItem); },
    count: function (u) { return setsFor(u).length; }
  };
  HG.drillOrder.push('sort');

  /* ===================== Put it in order ===================== */
  // [unit, topic, prompt, [steps in order], what to remember]
  var ORD = [
    /* Unit 1 */
    [1, '1.6', 'Put these scales in order, from the largest area to the smallest.', ['The whole world', 'Latin America', 'Brazil', 'The state of São Paulo', 'The city of São Paulo'], 'Global → regional → national → state → local. Each step zooms in.'],
    [1, '1.1', 'Put these maps in order, from smallest scale (most area) to largest scale (most detail).', ['A 1:50,000,000 world map', 'A 1:5,000,000 map of one country', 'A 1:250,000 map of one region', 'A 1:24,000 topographic map', 'A 1:1,000 map of a school campus'], 'The bigger the fraction (1:1,000 is bigger than 1:50,000,000), the larger the scale and the more detail.'],
    [1, '1.4', 'Time-space compression: put the chain in order.', ['Faster transportation and the internet arrive', 'Travel and messages take much less time', 'Distant places feel closer together', 'More trade, ideas, and people move between them', 'Places become more connected and interdependent (globalization)'], 'Better technology shrinks travel time, which weakens distance decay and speeds up globalization.'],
    [1, '1.5', 'The Aral Sea: put the chain in order.', ['Soviet planners divert two rivers to irrigate cotton', 'Much less water reaches the Aral Sea', 'The sea shrinks to a fraction of its old size', 'Fishing towns lose their jobs', 'Salty dust blows off the dry seabed and harms people’s health'], 'A human change to the environment came back to hurt people: human-environment interaction.'],
    [1, '1.2', 'A GIS project: put the steps in order.', ['Ask a geographic question', 'Collect data (GPS, census, satellite images)', 'Load the data into GIS as layers', 'Overlay the layers and look for patterns', 'Make a map and share the results'], 'GIS stacks data layers so you can see how patterns line up.'],
    /* Unit 2 */
    [2, '2.5', 'Put the demographic transition model stages in order.', ['High birth and death rates; little growth', 'Death rate falls fast; birth rate stays high; fast growth', 'Birth rate falls; growth slows', 'Low birth and death rates; slow growth', 'Death rate above birth rate; population shrinks'], 'Stage 1 → 2 (deaths fall) → 3 (births fall) → 4 (both low) → 5 (decline).'],
    [2, '2.5', 'Put the epidemiological transition stages in order.', ['Pestilence and famine', 'Receding pandemics', 'Degenerative and human-created diseases', 'Delayed degenerative diseases', 'Reemergence of infectious diseases'], 'Causes of death shift from infections to chronic diseases as a country develops; Stage 5 adds old and new infections coming back.'],
    [2, '2.10', 'Zelinsky’s migration transition: put the stages in order.', ['Little long-distance migration; moves are local and seasonal', 'Fast population growth pushes people from farms to cities and abroad', 'Emigration slows, but rural-to-urban moves continue', 'The country attracts immigrants, and people move from cities to suburbs'], 'Migration patterns change with the DTM stage: emigration when growth is fast, immigration once the country is developed.'],
    [2, '2.8', 'Women’s education: put the chain in order.', ['Girls stay in school longer', 'Women marry and have a first child later', 'More women work for pay and learn about family planning', 'Couples choose to have fewer children', 'The total fertility rate falls'], 'Education for women is one of the strongest causes of lower TFR.'],
    [2, '2.5', 'The medical revolution: put the chain in order.', ['Vaccines, clean water, and sewers arrive', 'The death rate drops fast, especially for babies', 'The birth rate stays high for a while', 'The natural increase rate jumps', 'Population grows quickly, with a wide-based pyramid'], 'Deaths fall before births do, so Stage 2 brings a population boom.'],
    [2, '2.9', 'An aging population: put the chain in order.', ['Fertility stays below replacement for decades', 'There are fewer young workers and more retirees', 'The dependency ratio rises', 'Pension and health care costs rise', 'The government raises the retirement age or welcomes immigrants'], 'Low TFR plus long lives = an aging population and a rising dependency ratio.'],
    [2, '2.12', 'Chain migration: put the chain in order.', ['One family member moves abroad and finds work', 'He sends money (remittances) and news home', 'Relatives use those ties to join him', 'An ethnic neighborhood grows in the new city', 'New arrivals choose it for jobs, language, and support'], 'Each migrant makes it easier for the next: chain migration builds ethnic enclaves.'],
    [2, '2.10', 'Step migration: put the moves in order.', ['A small farm village', 'A nearby town', 'A regional city', 'The capital city'], 'Step migration moves up the urban hierarchy in stages, not all at once.'],
    [2, '2.7', 'China’s one-child policy: put the chain in order.', ['The policy limits most urban couples to one child (1980)', 'The birth rate falls sharply', 'Many families prefer a son for their only child', 'More boys than girls are born', 'Years later, many men cannot find wives'], 'An antinatalist policy plus son preference created a skewed sex ratio.'],
    [2, '2.6', 'Malthus’s theory: put the chain in order.', ['Population grows geometrically (2, 4, 8, 16)', 'Food supply grows only arithmetically (1, 2, 3, 4)', 'Population outruns the food supply', 'Famine, disease, and war raise the death rate', 'Population falls back to what the food can support'], 'Malthus called famine, disease, and war “positive checks.” Critics say technology raised food output.'],
    /* Unit 3 */
    [3, '3.6', 'Cultural convergence: put the chain in order.', ['Global media and the internet spread the same shows and brands', 'Young people around the world adopt the same styles', 'Local traditions are used less', 'Places start to look and feel alike (placelessness)'], 'Globalization of popular culture can lead to cultural convergence and placelessness.'],
    [3, '3.8', 'A language dies out: put the chain in order.', ['Children go to school only in the national language', 'Parents speak the national language at home to help their kids get jobs', 'Kids grow up hearing less of the old language', 'Only elders speak it fluently', 'The language becomes endangered, then extinct'], 'Languages die when parents stop passing them to children; revival programs try to reverse this.'],
    [3, '3.8', 'The revival of Hebrew: put the steps in order.', ['Hebrew is used mostly for prayer and religious texts', 'In the late 1800s, activists push to speak Hebrew every day', 'Schools begin teaching in Hebrew', 'Israel makes Hebrew an official language (1948)', 'Millions of people speak Hebrew daily'], 'Hebrew is the best-known case of a language brought back into everyday use.'],
    [3, '3.5', 'English becomes a global language: put the chain in order.', ['Britain builds a worldwide empire', 'Colonists, traders, and officials bring English with them', 'English is used in colonial government and schools', 'Many former colonies keep English as an official language or lingua franca'], 'Colonialism (a historical cause) spread English by relocation and hierarchical diffusion.'],
    [3, '3.7', 'The spread of Christianity: put the steps in order.', ['It begins in the eastern Mediterranean (the Levant)', 'Apostles and missionaries carry it around the Roman Empire', 'Emperor Constantine converts (early 300s)', 'It becomes the official religion of the Roman Empire', 'European colonists and missionaries carry it to the Americas and Africa'], 'Relocation by missionaries, then hierarchical diffusion after rulers converted.'],
    [3, '3.7', 'The spread of Buddhism: put the steps in order.', ['Siddhartha Gautama teaches in northern India', 'Emperor Ashoka adopts Buddhism and sends missionaries', 'It spreads along trade routes to Sri Lanka and China', 'It reaches Korea and Japan', 'It becomes rare in India, where it began'], 'Buddhism is universalizing and spread far from its hearth, but it faded in India itself.'],
    [3, '3.7', 'The spread of Islam: put the steps in order.', ['Muhammad begins preaching in Mecca (about 610)', 'He moves to Medina (the Hijra, 622)', 'Islam spreads across the Arabian Peninsula', 'Within about a century it reaches North Africa, Spain, and Persia', 'Traders later carry it to Indonesia'], 'Islam spread by expansion from its hearth and by relocation along trade routes.'],
    /* Unit 4 */
    [4, '4.5', 'Making a boundary: put the steps in order.', ['Definition: a treaty describes where the border goes', 'Delimitation: the line is drawn on a map', 'Demarcation: the line is marked on the ground with posts or fences', 'Administration: the border is managed and enforced'], 'Define → delimit → demarcate → administer.'],
    [4, '4.4', 'Colonial borders in Africa: put the chain in order.', ['European powers meet at the Berlin Conference (1884–85)', 'They divide Africa with little regard for ethnic groups', 'New states keep the colonial borders at independence', 'Some ethnic groups are split and rival groups are joined', 'Conflicts and separatist movements follow'], 'Superimposed boundaries are a lasting centrifugal force in many African states.'],
    [4, '4.8', 'Devolution in Scotland: put the chain in order.', ['Scotland has its own history and identity inside the UK', 'Many Scots feel decisions are made far away in London', 'They push for more self-rule', 'Voters approve a Scottish Parliament (1997)', 'Power over schools and health shifts to Edinburgh'], 'Devolution moves power from the central government to a region.'],
    [4, '4.8', 'The breakup of Yugoslavia: put the chain in order.', ['Tito holds the multinational state together', 'Tito dies (1980) and communism weakens', 'Ethnic nationalism grows among Serbs, Croats, Slovenes, and others', 'Slovenia and Croatia declare independence (1991)', 'War follows, and several new states form'], 'Centrifugal forces split a multinational state: balkanization.'],
    [4, '4.6', 'Redistricting: put the chain in order.', ['The census counts every person every 10 years', 'U.S. House seats are reapportioned among the states', 'State lawmakers redraw district lines', 'A party may gerrymander by packing and cracking voters', 'Seats may not match how people actually voted'], 'Census → reapportionment → redistricting → possible gerrymandering.'],
    [4, '4.3', 'Maritime zones under UNCLOS: put them in order, from the coast outward.', ['The baseline (the coast)', 'Territorial sea (to 12 nautical miles)', 'Contiguous zone (to 24 nautical miles)', 'Exclusive economic zone (to 200 nautical miles)', 'High seas'], 'Control weakens with distance: full control near shore, only resource rights in the EEZ, and no country owns the high seas.'],
    [4, '4.9', 'European integration: put the steps in order.', ['European Coal and Steel Community (1951)', 'European Economic Community (1957)', 'The European Union is created (1993)', 'The euro is launched (1999)', 'The United Kingdom leaves the EU (2020)'], 'Supranationalism grew step by step; Brexit shows a state taking sovereignty back.'],
    [4, '4.8', 'The end of the Soviet Union: put the chain in order.', ['The USSR rules many nations from Moscow', 'Reforms in the late 1980s loosen central control', 'Nationalist movements grow in the republics', 'The USSR breaks into 15 independent states (1991)'], 'A multinational state split apart along national lines.'],
    /* Unit 5 */
    [5, '5.4', 'Put the stages of farming history in order.', ['Hunting and gathering', 'First Agricultural Revolution: domesticating plants and animals', 'Second Agricultural Revolution: new tools, crop rotation, and machines', 'Green Revolution: high-yield seeds and chemical fertilizers', 'Today: biotechnology, GMOs, and precision farming'], 'Each revolution let fewer farmers feed more people.'],
    [5, '5.8', 'Put Von Thünen’s rings in order, from the market outward.', ['The market (city)', 'Market gardening and dairy', 'Forest', 'Grains and field crops', 'Ranching'], 'Land closest to the market costs the most, so it is used for perishable or heavy goods.'],
    [5, '5.5', 'The Green Revolution: put the chain in order.', ['High-yield seeds are introduced', 'The seeds need lots of fertilizer, pesticide, and irrigation', 'Yields of wheat and rice jump', 'Food supply grows faster than population, and famine risk falls', 'Heavy chemical and water use pollute rivers and drain aquifers'], 'The Green Revolution raised food output but brought environmental and debt costs.'],
    [5, '5.9', 'Put the commodity chain in order.', ['Farm inputs (seeds, fertilizer, machines)', 'Farm production', 'Processing', 'Distribution', 'Retail stores', 'Consumers'], 'Agribusiness companies often own several links in the chain (vertical integration).'],
    [5, '5.6', 'Shifting cultivation: put the chain in order.', ['Farmers cut and burn a patch of forest', 'The ash adds nutrients to the soil', 'Crops grow well for a few years', 'The soil wears out', 'Farmers move on and let the plot regrow (fallow)'], 'Slash-and-burn works with low population density but can cause deforestation when too many people farm this way.'],
    [5, '5.10', 'Desertification: put the chain in order.', ['Too many animals graze dry land', 'The plants that hold the soil disappear', 'Wind and rain erode the topsoil', 'The land turns to desert', 'Herders and farmers are forced to move'], 'Overgrazing in dry places like the Sahel can lead to desertification and migration.'],
    [5, '5.10', 'The Gulf of Mexico dead zone: put the chain in order.', ['Farmers in the Midwest use lots of fertilizer', 'Rain washes the extra fertilizer into rivers', 'The Mississippi carries it to the Gulf of Mexico', 'The nutrients cause huge algae blooms', 'Decaying algae use up the oxygen, so fish die or leave'], 'A farm practice in one place harms another place far away.'],
    [5, '5.9', 'The rise of agribusiness: put the chain in order.', ['Small family farms struggle to compete', 'Bigger farms and companies buy them out (consolidation)', 'Fewer, larger farms use more machines', 'Fewer workers are needed on farms', 'Small rural towns lose people, stores, and schools'], 'Consolidation makes farming more efficient but empties rural communities.'],
    [5, '5.3', 'The Irish Potato Famine: put the chain in order.', ['Potatoes reach Europe from the Andes (Columbian Exchange)', 'Many poor Irish families come to depend on potatoes', 'A blight destroys the potato crop (1845)', 'About a million people die in the famine', 'More than a million emigrate, many to the United States'], 'Depending on one crop made people very vulnerable to its failure.'],
    /* Unit 6 */
    [6, '6.5', 'Put the Burgess zones in order, from the center outward.', ['Central business district (CBD)', 'Zone in transition', 'Zone of working-class homes', 'Zone of better residences', 'Commuter zone'], 'In the Burgess model, wealth rises with distance from the CBD.'],
    [6, '6.4', 'Put these places in order, from lowest to highest in the urban hierarchy.', ['Hamlet', 'Village', 'Town', 'City', 'Metropolis'], 'Higher-order places are bigger, fewer, farther apart, and offer more services.'],
    [6, '6.10', 'Redlining: put the chain in order.', ['In the 1930s, federal maps rate many minority neighborhoods as “hazardous”', 'Banks deny home loans to people there', 'Owners cannot buy or fix up homes, and values fall', 'Businesses and services pull out (disinvestment)', 'Concentrated poverty lasts for generations'], 'Redlining is a clear example of a policy that shaped the inside of cities for decades.'],
    [6, '6.10', 'Blockbusting: put the chain in order.', ['Real estate agents warn white owners that Black families are moving in', 'Frightened owners sell their homes cheaply', 'Agents resell the homes at higher prices to Black families', 'The neighborhood changes very quickly (white flight)'], 'Blockbusting made agents money and sped up segregation.'],
    [6, '6.10', 'Gentrification: put the chain in order.', ['An older neighborhood near downtown has cheap rents', 'Artists and young professionals move in', 'New cafés open and old buildings are renovated', 'Property values, rents, and taxes rise', 'Long-time, lower-income residents are pushed out (displacement)'], 'Gentrification brings investment but can displace the people who already lived there.'],
    [6, '6.6', 'Suburbanization in the U.S.: put the chain in order.', ['After World War II, more families own cars', 'Highways are built out from cities', 'Cheap mortgages help families buy new homes', 'Families move to the suburbs', 'Stores and jobs follow, and central cities lose tax money'], 'Cars, highways, and cheap loans drove suburbanization and urban sprawl.'],
    [6, '6.1', 'Fast urbanization in a developing country: put the chain in order.', ['Rural population grows and farmland runs short', 'Young people move to the city for jobs', 'The city grows faster than it can build housing', 'Newcomers build homes on unused land at the edge', 'Squatter settlements grow without water or sewers'], 'Rapid rural-to-urban migration explains the squatter settlements in many city models.'],
    [6, '6.11', 'The urban heat island: put the chain in order.', ['Cities replace trees and fields with pavement and roofs', 'Dark surfaces soak up the sun’s heat', 'The city stays hotter than the countryside, even at night', 'People run air conditioners more', 'Energy use and emissions rise'], 'Green roofs, trees, and light-colored surfaces can cool cities.'],
    /* Unit 7 */
    [7, '7.5', 'Put Rostow’s stages in order.', ['Traditional society', 'Preconditions for take-off', 'Take-off', 'Drive to maturity', 'High mass consumption'], 'Rostow’s ladder: every country climbs the same steps. Critics say it ignores colonialism and the world economy.'],
    [7, '7.1', 'The spread of the Industrial Revolution: put the steps in order.', ['Great Britain (late 1700s)', 'Belgium, France, Germany, and the northeastern U.S. (early to mid 1800s)', 'Japan and Russia (late 1800s)', 'China, India, and Brazil (1900s)'], 'Industry spread from its British hearth outward over about two centuries.'],
    [7, '7.1', 'Industrial Britain: put the chain in order.', ['Steam engines and new machines are invented', 'Factories are built near coal fields', 'People move from farms to factory towns', 'Cities grow fast, with crowded and polluted housing', 'Later, laws improve working and living conditions'], 'Industrialization caused rapid urbanization and, in time, reforms.'],
    [7, '7.7', 'Deindustrialization: put the chain in order.', ['Factories move to countries with cheaper labor', 'Factory jobs disappear in the Rust Belt', 'Unemployment rises and people move away', 'The city loses tax money and buildings sit empty', 'The city shifts to service jobs or keeps declining'], 'Deindustrialization in the core is linked to new industry in the semi-periphery.'],
    [7, '7.4', 'Microloans: put the chain in order.', ['A woman gets a small loan', 'She starts a small business', 'She earns her own income', 'She spends more on her children’s school and health', 'The family and community become better off'], 'Microcredit, like the Grameen Bank, helps women gain income and a stronger voice.'],
    [7, '7.7', 'Outsourcing and the new international division of labor: put the chain in order.', ['A company in a core country wants lower costs', 'It moves assembly to a country with lower wages', 'New factory jobs open there', 'Workers move from farms to cities for those jobs', 'Wages slowly rise and the country industrializes'], 'Core countries keep design and management; assembly moves to the semi-periphery.'],
    [7, '7.6', 'Maquiladoras: put the chain in order.', ['Mexico creates the maquiladora program', 'Foreign companies open assembly plants near the U.S. border', 'Parts come in tax-free, are assembled, and go back out', 'Jobs grow in border cities like Tijuana', 'People move to the border cities for work'], 'Maquiladoras use Mexico’s lower wages and its location next to the U.S. market.'],
    [7, '7.2', 'Jobs shift as a country develops: put the steps in order.', ['Most people work in farming (primary)', 'Manufacturing jobs grow (secondary)', 'Services become most of the jobs (tertiary)', 'Information and research jobs grow (quaternary)'], 'As countries develop, workers move from primary to secondary to tertiary and beyond.'],
    [7, '7.6', 'Containerization: put the chain in order.', ['The standard shipping container is invented (1950s)', 'Loading and unloading ships becomes faster', 'Shipping costs fall', 'Companies spread production across many countries', 'Global supply chains and world trade grow'], 'Cheap shipping is a form of time-space compression that made globalization possible.']
  ];

  function orderRender(el, it, done, opts) {
    var steps = it.steps, order = shuffle(steps.map(function (s, i) { return i; })), next = 0, misses = 0, tst = test(opts);
    if (order.join() === steps.map(function (s, i) { return i; }).join()) order.push(order.shift());
    el.innerHTML = '<div class="qtxt">' + esc(it.prompt) + ' ' + say(it.prompt + ' The steps: ' + order.map(function (i) { return steps[i]; }).join('. ')) + '</div><p class="small" style="margin:4px 0 0">Tap the steps in order, from first to last.</p><ol class="done"></ol><div class="ostack">' +
      order.map(function (i) { return '<button class="ostep" type="button" data-i="' + i + '">' + esc(steps[i]) + '</button>'; }).join('') + '</div><div class="fb"></div>';
    var fb = el.querySelector('.fb'), dn = el.querySelector('.done');
    el.querySelectorAll('.ostep').forEach(function (b) {
      b.onclick = function () {
        if (next === steps.length) return;
        var i = +b.dataset.i;
        if (i === next) {
          var li = document.createElement('li'); li.textContent = steps[i]; if (b.dataset.miss) li.className = 'miss'; dn.appendChild(li); b.remove(); next++; fb.innerHTML = '';
          if (next === steps.length) {
            var ok = misses === 0, sum = 'The right order: ' + steps.join(' → ') + '. ' + it.why;
            if (!tst) fb.innerHTML = '<div class="msg ' + (ok ? 'good' : 'info') + '">' + (ok ? '✅ <b>Perfect order!</b> ' : '🔁 <b>Done, with ' + plural(misses, 'wrong tap') + '.</b> The yellow steps are the ones you missed. ') + esc(it.why) + ' ' + say((ok ? 'Perfect order! ' : '') + it.why) + '</div>';
            done(ok, { t: ok ? 'In order' : plural(misses, 'wrong tap'), why: ok ? 'Every step was in the right place.' : 'Some steps were out of order.' });
          }
        } else {
          misses++; b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 400);
          var nb = el.querySelector('.ostep[data-i="' + next + '"]'); if (nb) nb.dataset.miss = 1;
          if (!tst) {
            var msg = 'Not yet: “' + steps[i] + '” comes later. ' + (next ? 'Right after “' + steps[next - 1] + '” comes: ' : 'The first step is: ') + '“' + steps[next] + '”.';
            fb.innerHTML = '<div class="msg bad">❌ Not yet: “' + esc(steps[i]) + '” comes later. ' + (next ? 'Right after “' + esc(steps[next - 1]) + '” comes ' : 'The first step is ') + '<span class="ord-next">“' + esc(steps[next]) + '”</span>. Tap it. ' + say(msg) + '</div>';
          }
        }
      };
    });
  }
  function ordFor(u) { return ORD.filter(function (c) { return u ? c[0] === u : uOpen(c[0]); }); }
  function ordItem(c) {
    return { u: c[0], t: c[1], render: orderRender, prompt: c[2], steps: c[3], why: c[4], skill: 'order',
      q: esc(c[2]), ch: [{ t: esc(c[3].join(' → ')), ok: true, why: esc(c[4]) }] };
  }
  HG.drill.order = {
    name: 'Put it in order', icon: '⛓️', blurb: 'Tap model stages and cause-and-effect steps in order: the “explain” part of free response.',
    make: function (u, n) { return fill(ordFor(u), n).map(ordItem); },
    count: function (u) { return ordFor(u).length; }
  };
  HG.drillOrder.push('order');

  /* ===================== Match it ===================== */
  function plainText(h) { return String(h).replace(/<[^>]*>/g, ''); }
  function cardPool(k) {
    var U = HG.U && HG.U[k]; if (!U || !U.cards) return [];
    return U.cards.filter(function (c) { return !(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(c[0])) && plainText(c[0]).length <= 45 && plainText(c[1]).length <= 130; });
  }
  function matchRender(el, it, done, opts) {
    var pairs = it.pairs, left = shuffle(pairs.map(function (p, i) { return i; })), right = shuffle(pairs.map(function (p, i) { return i; }));
    var sel = null, matched = 0, misses = 0, tst = test(opts), fb;
    var sayAll = 'Match each term to its meaning. The terms: ' + left.map(function (i) { return pairs[i][0]; }).join('. ') + '. The meanings: ' + right.map(function (i) { return pairs[i][1]; }).join(' ');
    el.innerHTML = '<div class="qtxt">Match each term to its meaning. ' + say(sayAll) + '</div><p class="small" style="margin:4px 0 0">Tap a term on the left, then its meaning on the right.</p><div class="matchgrid"><div>' +
      left.map(function (i) { return '<button class="choice mterm" type="button" data-l="' + i + '">' + pairs[i][0] + '</button>'; }).join('') + '</div><div>' +
      right.map(function (i) { return '<button class="choice" type="button" data-r="' + i + '">' + pairs[i][1] + '</button>'; }).join('') + '</div></div><div class="fb"></div>';
    fb = el.querySelector('.fb');
    function L(i) { return el.querySelector('[data-l="' + i + '"]'); }
    el.querySelectorAll('[data-l]').forEach(function (b) {
      b.onclick = function () { if (b.disabled) return; el.querySelectorAll('[data-l]').forEach(function (x) { x.classList.remove('picked'); }); sel = +b.dataset.l; b.classList.add('picked'); };
    });
    el.querySelectorAll('[data-r]').forEach(function (b) {
      b.onclick = function () {
        if (b.disabled) return;
        if (sel === null) { fb.innerHTML = '<div class="small" style="margin-top:8px">Tap a term on the left first.</div>'; return; }
        var r = +b.dataset.r;
        if (r === sel) {
          b.classList.add('right'); L(sel).classList.remove('picked'); L(sel).classList.add('right'); b.disabled = true; L(sel).disabled = true; sel = null; matched++;
          fb.innerHTML = '';
          if (matched === pairs.length) {
            var ok = misses === 0, all = pairs.map(function (p) { return p[0] + ' = ' + p[1]; }).join('; ');
            if (!tst) fb.innerHTML = '<div class="msg ' + (ok ? 'good' : 'info') + '">' + (ok ? '✅ <b>All matched, no mistakes!</b>' : '🔁 <b>All matched, with ' + plural(misses, 'wrong tap') + '.</b> Read them over once more.') + ' ' + say(ok ? 'All matched, no mistakes!' : all) + '</div>';
            done(ok, { t: ok ? 'No mistakes' : plural(misses, 'wrong match') , why: ok ? 'Every term matched.' : 'Some meanings went with the wrong term.' });
          }
        } else {
          misses++; b.classList.add('wrong'); setTimeout(function () { b.classList.remove('wrong'); }, 450);
          if (!tst) {
            var m = 'Not a match. That meaning goes with ' + pairs[r][0] + '. ' + pairs[sel][0] + ' means something else: look again.';
            fb.innerHTML = '<div class="msg bad">❌ Not a match. That meaning goes with <b>' + pairs[r][0] + '</b>, not <b>' + pairs[sel][0] + '</b>. Try another one. ' + say(m) + '</div>';
          }
        }
      };
    });
  }
  function matchCount(u) {
    var t = 0; [1, 2, 3, 4, 5, 6, 7].forEach(function (k) { if (u ? k === u : uOpen(k)) t += Math.floor(cardPool(k).length / 5); }); return t;
  }
  HG.drill.match = {
    name: 'Match it', icon: '🔗', blurb: 'Match AP vocabulary terms to their meanings, 5 at a time.',
    make: function (u, n) {
      var pools = {}, out = [];
      function refill(k) { pools[k] = shuffle(cardPool(k)); }
      [1, 2, 3, 4, 5, 6, 7].forEach(function (k) { if (u ? k === u : uOpen(k)) refill(k); });
      for (var tries = 0; out.length < n && tries < 400; tries++) {
        var ks = Object.keys(pools).filter(function (k) { return cardPool(+k).length >= 5; }); if (!ks.length) break;
        var k = +ks[Math.floor(Math.random() * ks.length)];
        if (pools[k].length < 5) refill(k);
        var grp = [], seen = {};
        while (grp.length < 5 && pools[k].length) {
          var c = pools[k].shift(), key = plainText(c[0]).toLowerCase(), bk = plainText(c[1]).toLowerCase();
          if (seen[key] || seen['b:' + bk]) continue;
          seen[key] = 1; seen['b:' + bk] = 1; grp.push(c);
        }
        if (grp.length < 5) continue;
        out.push({ u: k, render: matchRender, pairs: grp, skill: 'match',
          q: 'Match it: ' + grp.map(function (c) { return c[0]; }).join(', '),
          ch: [{ t: 'The matches', ok: true, why: grp.map(function (c) { return '<b>' + c[0] + '</b> = ' + c[1]; }).join('<br>') }] });
      }
      return out;
    },
    count: matchCount
  };
  HG.drillOrder.push('match');
})();
