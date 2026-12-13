/* asl.cool/aphg — 2026-12-12: from the class APHG Survival Guide.
   #espen = sort effects into Economic, Social, Political, eNvironmental (ESPeN). #context = world events and empires background (for DBQ contextualization).
   Uses HG.core (app.js) at page time. */
(function () {
  function C() { return HG.core; }
  var CAT = { E: { n: 'Economic', i: '💰', h: 'money, jobs, trade, resources, businesses' }, S: { n: 'Social', i: '👥', h: 'culture, religion, language, identity, people and communities' },
    P: { n: 'Political', i: '🏛️', h: 'governments, laws, policies, conflicts between regions or countries' }, N: { n: 'eNvironmental', i: '🌿', h: 'humans and the natural world: pollution, land use, climate, resources running out' } };
  // [unit, effect, category, why]
  var IT = [
    [2, 'Remittances sent home by migrants help families pay for school and start small businesses.', 'E', 'It is about money and businesses.'],
    [2, 'Young adults leave rural villages, so mostly older people are left to keep local traditions alive.', 'S', 'It is about people, communities, and culture.'],
    [2, 'A country passes a quota limiting how many immigrants can enter each year.', 'P', 'A law about who may enter is political.'],
    [2, 'Rapid population growth puts pressure on water supplies and forests near a growing city.', 'N', 'It is about humans using up natural resources.'],
    [2, 'An aging population means fewer workers paying taxes to support pensions.', 'E', 'Workers, taxes, and pensions are about money and jobs.'],
    [2, 'Refugees form a new neighborhood where their language and food become part of the city.', 'S', 'Language, food, and neighborhoods are culture and community.'],
    [3, 'A global coffee chain replaces several family-owned cafés on a main street.', 'E', 'It is about businesses and who earns the money.'],
    [3, 'Teenagers start using English slang from streaming shows instead of their local dialect.', 'S', 'Language and identity are social.'],
    [3, 'A government makes one language the only language allowed in public schools.', 'P', 'A government rule about language is political (even though it affects culture).'],
    [3, 'A pilgrimage site receives so many visitors that trails erode and litter piles up.', 'N', 'Erosion and litter are human impacts on the land.'],
    [3, 'A religious holiday brings families together and shapes the town’s cultural landscape.', 'S', 'Religion, families, and landscape traditions are social.'],
    [4, 'A region gains its own parliament with control over schools and health care.', 'P', 'Who governs and makes laws is political.'],
    [4, 'Two countries argue over an island because of the oil under the seabed around it.', 'P', 'A territorial dispute between states is political (oil is the motive).'],
    [4, 'Joining a supranational organization lets a country trade with members without tariffs.', 'E', 'Tariffs and trade are economic.'],
    [4, 'A new border splits an ethnic group, separating relatives and communities.', 'S', 'It is about people, families, and group identity.'],
    [4, 'A dam built on a river shared by two countries reduces the water flowing downstream.', 'N', 'Changing a river’s flow is human-environment interaction.'],
    [5, 'Farmers who adopt high-yield seeds sell more grain and earn more income.', 'E', 'Selling crops and income are economic.'],
    [5, 'Heavy irrigation lowers the water table and leaves salt in the soil.', 'N', 'Water tables and soil salinization are environmental.'],
    [5, 'The government pays subsidies to corn farmers.', 'P', 'A government policy is political (though it moves money).'],
    [5, 'Slash-and-burn farming clears tropical rainforest.', 'N', 'Clearing forest is a human impact on ecosystems.'],
    [5, 'Food deserts mean families without cars have a harder time buying fresh food.', 'S', 'It is about people and communities, and equity.'],
    [5, 'Fair-trade coffee pays growers a guaranteed minimum price.', 'E', 'Prices and income for growers are economic.'],
    [5, 'A local-food movement brings neighbors together at weekly farmers markets.', 'S', 'Community and how people interact are social.'],
    [6, 'Gentrification raises rents, pushing longtime residents out of a neighborhood.', 'E', 'Rents and housing costs are economic (the displacement also has social effects).'],
    [6, 'Gentrification changes which shops, churches, and festivals a neighborhood has.', 'S', 'The neighborhood’s culture and community are social.'],
    [6, 'Urban sprawl paves farmland and increases air pollution from long commutes.', 'N', 'Land use and air pollution are environmental.'],
    [6, 'A city passes an urban growth boundary and new zoning rules.', 'P', 'Laws and land-use regulations are political.'],
    [6, 'Squatter settlements grow on steep hillsides where landslides are a danger.', 'N', 'Settlement patterns and physical hazards are environmental.'],
    [6, 'A new light-rail line connects workers to jobs downtown.', 'E', 'Getting workers to jobs is economic.'],
    [6, 'Redlining kept some groups out of certain neighborhoods for decades.', 'S', 'It is about groups of people, segregation, and equity (it began as a lending practice).'],
    [7, 'A factory closes and moves overseas, and hundreds of local workers lose their jobs.', 'E', 'Jobs and factories are economic.'],
    [7, 'A special economic zone is created by a national government with lower taxes for companies.', 'P', 'A government policy creating the zone is political.'],
    [7, 'Factories in an export zone dump waste into a nearby river.', 'N', 'Water pollution is environmental.'],
    [7, 'Microloans help women start businesses and gain more say in family decisions.', 'S', 'Gender roles and empowerment are social (the loans themselves are economic).'],
    [7, 'A country that depends on one export suffers when that crop’s price falls.', 'E', 'Commodity dependence and prices are economic.'],
    [7, 'Ecotourism protects a forest because it earns more standing than cut down.', 'N', 'Protecting a forest is environmental (the reason is economic).'],
    [7, 'Countries sign a free trade agreement that removes tariffs between them.', 'P', 'A treaty between governments is political (its effects are economic).'],
    [1, 'Time-space compression lets a company manage factories on three continents.', 'E', 'Running factories and businesses is economic.'],
    [1, 'Satellite images show a glacier shrinking over 30 years.', 'N', 'Glaciers and climate are environmental.']
  ];
  function items(n) {
    var c = C(), us = [1, 2, 3, 4, 5, 6, 7].filter(function (u) { return c.unitOpen('u' + u); });
    return c.shuffle(IT.filter(function (x) { return us.indexOf(x[0]) >= 0; })).slice(0, n).map(function (x) {
      return { u: x[0], t: 'ESPeN', q: '<b>Which kind of effect is this?</b><div class="yours">' + x[1] + '</div>',
        ch: ['E', 'S', 'P', 'N'].map(function (k) { return { t: CAT[k].i + ' ' + CAT[k].n, ok: k === x[2], why: k === x[2] ? x[3] : CAT[k].n + ' effects are about ' + CAT[k].h + '.' }; }) };
    });
  }
  function espenPage() {
    var c = C(), t = 'ESPeN is a way to sort the effects of anything in human geography: Economic, Social, Political, and eNvironmental. When an FRQ asks for an effect or a consequence, ESPeN helps you think of one quickly. Many effects touch more than one; pick the one that fits best and explain it.';
    c.page(['#write', 'Writing practice'], '<div class="card"><h2>🧭 ESPeN</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p><table class="sheet gtab">' + ['E', 'S', 'P', 'N'].map(function (k) { return '<tr><th>' + CAT[k].i + ' ' + CAT[k].n + '</th><td>' + CAT[k].h + '</td></tr>'; }).join('') + '</table>' +
      '<div class="actions"><a class="btn primary" href="#espen/quiz">Sort 10 effects →</a></div></div>');
  }
  /* background from the class guide: dates and empires (summarized) */
  var EV = [
    ['about 10,000–2000 BCE', 'Agricultural Revolution and early civilizations', 'People shift from hunting and gathering to farming and settle down. Early civilizations grow in Mesopotamia, Egypt, the Indus River Valley, and China.', 'Unit 5 (hearths of domestication), Unit 6 (first cities)'],
    ['1492–1650', 'Columbian Exchange', 'After Columbus’s voyages, plants, animals, people, technology, and diseases move between the Americas, Africa, and Europe and Asia, changing populations and ecosystems.', 'Unit 5 (crops spread), Unit 2 (population change)'],
    ['1500s–1800s', 'Atlantic slave trade', 'Millions of Africans are forcibly taken to the Americas to work on plantations, part of the triangular trade. It devastated African societies and built wealth in the Americas and Europe.', 'Unit 2 (forced migration), Unit 3 (diffusion of cultures)'],
    ['1500s–1900s', 'Colonialism and imperialism', 'European powers take control of much of Africa, Asia, and the Americas, taking resources and imposing languages, religions, and governments. Imperialism also includes control without settling a colony.', 'Unit 3 (language, religion), Unit 4 (boundaries), Unit 7 (dependency)'],
    ['about 1760–1840', 'Industrial Revolution', 'Machines and steam power transform work, starting in Great Britain and spreading. Cities grow fast and labor changes.', 'Unit 2 (DTM stage 2), Unit 6 (urbanization), Unit 7 (industry)'],
    ['1884–1885', 'Berlin Conference', 'European powers set rules for dividing Africa among themselves (the “Scramble for Africa”), ignoring the cultures and borders already there.', 'Unit 4 (superimposed boundaries)'],
    ['1914–1918', 'World War I', 'A global war centered in Europe. Empires collapse afterward and new borders are drawn.', 'Unit 4 (new states, boundaries)'],
    ['1939–1945', 'World War II', 'The deadliest war in history, including the Holocaust. The United States and the Soviet Union emerge as superpowers.', 'Unit 2 (refugees), Unit 4 (UN founded 1945)'],
    ['1947–1991', 'Cold War', 'Tension between the United States and its allies and the Soviet Union and its allies, with an arms race and proxy wars. It ends when the Soviet Union breaks up in 1991.', 'Unit 4 (shatterbelts, new states after 1991), Unit 7 (world systems)']
  ];
  var EMP = [
    ['French Empire', 'Much of West and North Africa (for example Senegal, Mali, Algeria, Morocco, Côte d’Ivoire), Madagascar, Vietnam, Cambodia, Laos, Lebanon, Syria, Haiti, parts of Canada (Quebec) and the US (Louisiana), and Pacific islands like French Polynesia.'],
    ['British Empire', 'India, Pakistan, Bangladesh, Sri Lanka, Myanmar, Malaysia, Singapore, much of East and Southern Africa (for example Kenya, Nigeria, Ghana, South Africa, Egypt), Canada, Australia, New Zealand, Caribbean islands like Jamaica, Ireland, and the 13 Colonies.'],
    ['Spanish Empire', 'Mexico, Central America, most of South America (except Brazil), Cuba, the Dominican Republic, the Philippines, and the US Southwest and Florida.'],
    ['Portuguese Empire', 'Brazil, Angola, Mozambique, Cape Verde, Guinea-Bissau, East Timor, Goa (India), and Macau (China).']
  ];
  function contextPage() {
    var c = C(), t = 'Contextualization means describing the bigger situation around a topic. These are the big events and empires your class guide lists. Knowing them helps you write the context sentence in a DBQ and explain why places look the way they do today.';
    c.page(['#write', 'Writing practice'], '<div class="card"><h2>🕰️ Background: world events and empires</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' +
      '<p class="small"><b>Telling time:</b> BCE (or BC) years count down to year 1; CE (or AD) years count up. There is no year 0. The 1400s are the 15th century. “c.” means about.</p>' +
      '<table class="sheet gtab"><tr><th>When</th><th>What happened</th><th>Where it shows up</th></tr>' + EV.map(function (e) { return '<tr><td style="white-space:nowrap">' + e[0] + '</td><td><b>' + e[1] + '.</b> ' + e[2] + '</td><td class="small">' + e[3] + '</td></tr>'; }).join('') + '</table>' +
      '<h3>Former European empires today</h3><p class="small">Colonial history explains many official languages, religions, boundaries, and trade ties today.</p>' +
      EMP.map(function (e) { return '<details class="nsec"><summary>' + e[0] + '</summary><div class="nbody">' + e[1] + '</div></details>'; }).join('') +
      '<div class="actions"><a class="btn primary" href="#dbq">📜 DBQ workshop</a><button class="btn noprint" onclick="print()">🖨️ Print</button></div></div>');
  }
  HG.espenRoute = function (p) {
    var c = C();
    if (p[0] === 'context') return contextPage();
    if (p[1] === 'quiz') return c.runQuiz({ title: '🧭 ESPeN: sort the effects', key: 'espen', back: ['#espen', 'ESPeN'], items: items(10), remake: function () { return items(10); } });
    espenPage();
  };
})();
