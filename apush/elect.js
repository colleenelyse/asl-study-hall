/* asl.cool/apush — Election night (2026-12-13). Teacher Portal id: 'elect'. Routes: #elect (all elections), #elect/<year>.
   Each election: meet the candidates (platforms) → predict (tap states, or pick an answer) → the real results fill in state by state
   with a running electoral vote tally → why it matters (realignment, significance) → 2 questions with teaching feedback.
   Map: a tile map (one square per state, same layout as apgov/exam.js). States not yet admitted show as not voting.
   Electoral votes: National Archives, Electoral College results by year (archives.gov/electoral-college/<year>), checked state by state.
   Popular votes: rounded; early years are estimates. Plain ES5, no libraries, nothing sent anywhere. Progress: store.acts.elect. */
(function () {
  var ID = 'elect';
  US.ACTS = US.ACTS || {};
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function R(t) { return String(t).replace(/^Right\.\s*/, ''); }   // the feedback box already says right or wrong
  function RM() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* ---------- states ---------- */
  var NAMES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  var TILES = { AK: [0, 0], ME: [10, 0], VT: [9, 1], NH: [10, 1], WA: [0, 2], ID: [1, 2], MT: [2, 2], ND: [3, 2], MN: [4, 2], IL: [5, 2], WI: [6, 2], MI: [7, 2], NY: [8, 2], RI: [9, 2], MA: [10, 2],
    OR: [0, 3], NV: [1, 3], WY: [2, 3], SD: [3, 3], IA: [4, 3], IN: [5, 3], OH: [6, 3], PA: [7, 3], NJ: [8, 3], CT: [9, 3], CA: [0, 4], UT: [1, 4], CO: [2, 4], NE: [3, 4], MO: [4, 4], KY: [5, 4], WV: [6, 4], VA: [7, 4], MD: [8, 4], DE: [9, 4],
    AZ: [1, 5], NM: [2, 5], KS: [3, 5], AR: [4, 5], TN: [5, 5], NC: [6, 5], SC: [7, 5], DC: [8, 5], OK: [3, 6], LA: [4, 6], MS: [5, 6], AL: [6, 6], GA: [7, 6], HI: [0, 7], TX: [3, 7], FL: [8, 7] };
  /* U.S. Census Bureau regions */
  var REG = [
    { k: 'NE', n: 'Northeast', s: 'ME NH VT MA RI CT NY NJ PA' },
    { k: 'MW', n: 'Midwest', s: 'OH IN IL MI WI MN IA MO ND SD NE KS' },
    { k: 'S', n: 'South', s: 'DE MD DC VA WV NC SC GA FL KY TN AL MS AR LA OK TX' },
    { k: 'W', n: 'West', s: 'MT ID WY CO NM AZ UT NV WA OR CA AK HI' }];
  /* Places that voted as part of another state before they were states */
  var PARTOF = { ME: { until: 1820, of: 'Massachusetts' }, WV: { until: 1863, of: 'Virginia' } };
  /* Electoral votes per state by apportionment (House seats + 2 Senators; DC 3 from 1964, 23rd Amendment). Each set sums to the official total. */
  var APP = {
    '1790': 'NH6 VT4 MA16 RI4 CT9 NY12 NJ7 PA15 DE3 MD10 VA21 NC12 SC8 GA4 KY4 TN3',
    '1820': 'ME9 NH8 VT7 MA15 RI4 CT8 NY36 NJ8 PA28 DE3 MD11 VA24 NC15 SC11 GA9 KY14 TN11 OH16 LA5 IN5 MS3 IL3 AL5 MO3',
    '1830': 'ME10 NH7 VT7 MA14 RI4 CT8 NY42 NJ8 PA30 DE3 MD10 VA23 NC15 SC11 GA11 KY15 TN15 OH21 LA5 IN9 MS4 IL5 AL7 MO4 AR3 MI3',
    '1850': 'ME8 NH5 VT5 MA13 RI4 CT6 NY35 NJ7 PA27 DE3 MD8 VA15 NC10 SC8 GA10 FL3 AL9 MS7 LA6 TX4 AR4 TN12 KY12 MO9 OH23 IN13 IL11 MI6 WI5 IA4 MN4 CA4 OR3',
    '1870': 'ME7 NH5 VT5 MA13 RI4 CT6 NY35 NJ9 PA29 DE3 MD8 VA11 WV5 NC10 SC7 GA11 FL4 AL10 MS8 LA8 TX8 AR6 TN12 KY12 MO15 OH22 IN15 IL21 MI11 WI10 IA11 MN5 KS5 NE3 CO3 CA6 OR3 NV3',
    '1890': 'ME6 NH4 VT4 MA15 RI4 CT6 NY36 NJ10 PA32 DE3 MD8 VA12 WV6 NC11 SC9 GA13 FL4 AL11 MS9 LA8 TX15 AR8 TN12 KY13 MO17 OH23 IN15 IL24 MI14 WI12 IA13 MN9 KS10 NE8 SD4 ND3 MT3 WY3 CO4 UT3 ID3 WA4 OR4 CA9 NV3',
    '1910': 'AL12 AZ3 AR9 CA13 CO6 CT7 DE3 FL6 GA14 ID4 IL29 IN15 IA13 KS10 KY13 LA10 ME6 MD8 MA18 MI15 MN12 MS10 MO18 MT4 NE8 NV3 NH4 NJ14 NM3 NY45 NC12 ND5 OH24 OK10 OR5 PA38 RI5 SC9 SD5 TN12 TX20 UT4 VT4 VA12 WA7 WV8 WI13 WY3',
    '1930': 'AL11 AZ3 AR9 CA22 CO6 CT8 DE3 FL7 GA12 ID4 IL29 IN14 IA11 KS9 KY11 LA10 ME5 MD8 MA17 MI19 MN11 MS9 MO15 MT4 NE7 NV3 NH4 NJ16 NM3 NY47 NC13 ND4 OH26 OK11 OR5 PA36 RI4 SC8 SD4 TN11 TX23 UT4 VT3 VA11 WA8 WV8 WI12 WY3',
    '1940': 'AL11 AZ4 AR9 CA25 CO6 CT8 DE3 FL8 GA12 ID4 IL28 IN13 IA10 KS8 KY11 LA10 ME5 MD8 MA16 MI19 MN11 MS9 MO15 MT4 NE6 NV3 NH4 NJ16 NM4 NY47 NC14 ND4 OH25 OK10 OR6 PA35 RI4 SC8 SD4 TN12 TX23 UT4 VT3 VA11 WA8 WV8 WI12 WY3',
    '1950': 'AL11 AK3 AZ4 AR8 CA32 CO6 CT8 DE3 FL10 GA12 HI3 ID4 IL27 IN13 IA10 KS8 KY10 LA10 ME5 MD9 MA16 MI20 MN11 MS8 MO13 MT4 NE6 NV3 NH4 NJ16 NM4 NY45 NC14 ND4 OH25 OK8 OR6 PA32 RI4 SC8 SD4 TN11 TX24 UT4 VT3 VA12 WA9 WV8 WI12 WY3',
    '1960': 'AL10 AK3 AZ5 AR6 CA40 CO6 CT8 DE3 DC3 FL14 GA12 HI4 ID4 IL26 IN13 IA9 KS7 KY9 LA10 ME4 MD10 MA14 MI21 MN10 MS7 MO12 MT4 NE5 NV3 NH4 NJ17 NM4 NY43 NC13 ND4 OH26 OK8 OR6 PA29 RI4 SC8 SD4 TN11 TX25 UT4 VT3 VA12 WA9 WV7 WI12 WY3',
    '1970': 'AL9 AK3 AZ6 AR6 CA45 CO7 CT8 DE3 DC3 FL17 GA12 HI4 ID4 IL26 IN13 IA8 KS7 KY9 LA10 ME4 MD10 MA14 MI21 MN10 MS7 MO12 MT4 NE5 NV3 NH4 NJ17 NM4 NY41 NC13 ND3 OH25 OK8 OR6 PA27 RI4 SC8 SD4 TN10 TX26 UT4 VT3 VA12 WA9 WV6 WI11 WY3',
    '1990': 'AL9 AK3 AZ8 AR6 CA54 CO8 CT8 DE3 DC3 FL25 GA13 HI4 ID4 IL22 IN12 IA7 KS6 KY8 LA9 ME4 MD10 MA12 MI18 MN10 MS7 MO11 MT3 NE5 NV4 NH4 NJ15 NM5 NY33 NC14 ND3 OH21 OK8 OR7 PA23 RI4 SC8 SD3 TN11 TX32 UT5 VT3 VA13 WA11 WV5 WI11 WY3'
  };
  /* colors: blue = Democrats, red = Republicans (today's TV colors); other parties get their own colors. Every candidate also gets a texture. */
  var PAL = { D: ['#5aa7f0', '#04182b'], R: ['#f07272', '#2b0505'], F: ['#f5b94a', '#2a1900'], DR: ['#4fd18b', '#04281a'], P: ['#b48af5', '#1a0838'],
    Y: ['#efe06a', '#262200'], T: ['#45d0d0', '#032626'], O: ['#ff9a52', '#2e1200'], K: ['#f58ac0', '#33061c'], G: ['#4fd18b', '#04281a'] };
  var TEX = ['', 'repeating-linear-gradient(45deg,rgba(0,0,0,.2) 0 3px,transparent 3px 8px)', 'radial-gradient(rgba(0,0,0,.28) 1.4px,transparent 1.9px) 0 0/7px 7px',
    'repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 2px,transparent 2px 7px)', 'repeating-linear-gradient(-45deg,rgba(0,0,0,.2) 0 3px,transparent 3px 8px)'];
  var Q_BG = 'repeating-linear-gradient(45deg,#cfd2e6 0 6px,#9da2c4 6px 12px)';

  var SRC_NA = function (y) { return 'Electoral votes: National Archives, Electoral College results, ' + y + ' (archives.gov/electoral-college/' + y + ').'; };
  var PV_OLD = ' Popular vote: The American Presidency Project, UC Santa Barbara (presidency.ucsb.edu); early totals are estimates, rounded.';
  var PV_NEW = ' Popular vote: The American Presidency Project, UC Santa Barbara (presidency.ucsb.edu), rounded.';

  /* ---------- the elections ----------
     cands: k = key used in res; c = color; ev = official electoral votes (checked against res when the page loads).
     res: 'ST:K' = all of that state's electors; 'ST:K8,A7' = a split state. '?' = disputed; 'x' = an elector who cast a blank ballot.
     leg: states whose legislature chose the electors (no popular vote for president). */
  var EL = [
    { y: 1800, p: 4, ap: '1790', t: 'The “Revolution of 1800”', sub: 'Power changes parties for the first time, and a tie goes to the House',
      cands: [
        { k: 'J', n: 'Thomas Jefferson', vp: 'Aaron Burr', pt: 'Democratic-Republican', c: 'DR', ev: 73, pv: 'No national count', pl: 'A small, low-cost federal government and a strict reading of the Constitution. Farmers first. Friendly to France. Against the Alien and Sedition Acts.' },
        { k: 'A', n: 'John Adams', vp: 'Charles C. Pinckney', pt: 'Federalist', c: 'F', ev: 65, pv: 'No national count', pl: 'The sitting president. A strong national government, Hamilton’s financial plan, and trade with Britain. Signed the Alien and Sedition Acts during the Quasi-War with France.' }],
      res: 'NH:A VT:A MA:A RI:A CT:A NY:J NJ:A PA:J8,A7 DE:A MD:J5,A5 VA:J NC:J8,A4 SC:J GA:J KY:J TN:J',
      leg: 'NH VT MA CT NY NJ PA DE SC GA',
      unit: 'electors', tallyNote: 'Before 1804, each elector cast TWO votes for president. The tally counts electors: all 73 Democratic-Republican electors voted for both Jefferson and Burr, so the two men tied at 73 votes each. Adams got 65 votes, Pinckney 64, and John Jay 1 (one Rhode Island elector).',
      banner: 'Jefferson’s party wins, but Jefferson and Burr are TIED at 73 votes each.',
      pvNote: 'There is no national popular vote for 1800: in 10 of the 16 states, the state legislature chose the electors. Tennessee used another method: the legislature named people in each county, and they chose the electors.',
      pred: { type: 'mc', ask: 'Predict: where do you think Jefferson’s Democratic-Republicans were strongest?',
        c: ['The South and the new western states (Kentucky and Tennessee)', 'New England', 'About the same everywhere', 'Only in the big port cities'],
        w: ['Right. Southern planters and western farmers liked Jefferson’s small, cheap government and his support for farming. Notice that Jefferson also won New York, the swing state.',
          'New England was the Federalists’ home base. Its merchants and bankers liked Hamilton’s plans and trade with Britain, so every New England state voted for Adams.',
          'The map shows a clear split by region: New England for Adams, the South and West for Jefferson. Party politics in 1800 was strongly regional.',
          'Port cities were mixed, and the Federalists did well with merchants. Jefferson’s strength was farmers in the South and on the frontier.'] },
      why: [
        'Jefferson’s Democratic-Republicans swept the South and the new western states, Kentucky and Tennessee, where farmers liked a small government. Adams swept New England.',
        'New York was the swing state. In the spring of 1800, Aaron Burr’s organization in New York City helped Democratic-Republicans win the state legislature, and that legislature then chose all 12 of New York’s electors.',
        'Each elector cast two votes for president, so Jefferson and his running mate Burr tied at 73. The House of Representatives broke the tie, voting by state, and chose Jefferson on the 36th ballot on February 17, 1801.',
        'To stop this from happening again, the Twelfth Amendment (1804) made electors cast one vote for president and a separate vote for vice president.',
        'Southern states had extra electoral votes because the Constitution’s three-fifths clause counted enslaved people, who could not vote, toward House seats. Some historians argue Adams would have won without those extra votes.',
        'Most important: power passed peacefully from one party to another for the first time. Jefferson later called it a revolution in the principles of government.'],
      tag: 'First peaceful transfer between parties', pic: 'P4-06',
      qs: [
        { q: 'Why did Jefferson and Burr tie in 1800?', c: ['Each elector cast two votes for president, and every Democratic-Republican elector voted for both men.', 'The national popular vote came out exactly even.', 'Federalist electors switched their votes to Burr.', 'The House of Representatives voted to make it a tie.'],
          w: ['Right. Under the original Constitution, electors cast two votes and did not say which was for president. The party’s plan to have one elector skip Burr did not happen.', 'There was no national popular vote in 1800: most state legislatures chose the electors.', 'Federalist electors voted for Adams and Pinckney (plus one vote for John Jay), not Burr.', 'The tie came from the electors. The House BROKE the tie, choosing Jefferson on the 36th ballot.'] },
        { q: 'Which change came directly out of the 1800 election?', c: ['The Twelfth Amendment: separate electoral votes for president and vice president', 'The Bill of Rights', 'A popular vote for president in every state', 'Political parties were banned'],
          w: ['Right. Ratified in 1804, it fixed the problem that caused the Jefferson-Burr tie.', 'The Bill of Rights was ratified in 1791, before this election.', 'States moved to popular voting slowly; South Carolina’s legislature still chose its electors until after the Civil War.', 'Parties grew stronger after 1800, not weaker.'] }],
      src: SRC_NA(1800) + ' How electors were chosen: each state’s laws for 1800.' },

    { y: 1824, p: 4, ap: '1820', t: 'The “Corrupt Bargain”', sub: 'Four candidates, no majority, and the House decides',
      cands: [
        { k: 'J', n: 'Andrew Jackson', pt: 'Democratic-Republican', c: 'D', ev: 99, pv: 'about 151,000 (41%)', pl: 'Hero of the Battle of New Orleans (1815). Ran as an outsider and a man of the common people, against Washington insiders.' },
        { k: 'A', n: 'John Quincy Adams', pt: 'Democratic-Republican', c: 'F', ev: 84, pv: 'about 113,000 (31%)', pl: 'Secretary of State from Massachusetts. Supported national projects such as roads and canals.' },
        { k: 'W', n: 'William H. Crawford', pt: 'Democratic-Republican', c: 'P', ev: 41, pv: 'about 41,000 (11%)', pl: 'Treasury Secretary from Georgia. States’ rights and a strict reading of the Constitution. Weakened by a stroke in 1823.' },
        { k: 'C', n: 'Henry Clay', pt: 'Democratic-Republican', c: 'T', ev: 37, pv: 'about 48,000 (13%)', pl: 'Speaker of the House from Kentucky. His “American System”: a protective tariff, a national bank, and internal improvements.' }],
      res: 'ME:A NH:A VT:A MA:A RI:A CT:A NY:A26,W5,C4,J1 NJ:J PA:J DE:W2,A1 MD:J7,A3,W1 VA:W NC:J SC:J GA:W KY:C TN:J OH:C LA:J3,A2 IN:J MS:J IL:J2,A1 AL:J MO:C',
      leg: 'VT NY DE SC GA LA',
      banner: 'No one has a majority (131 needed). The House of Representatives will choose.',
      pvNote: 'Popular votes are estimates. Six of the 24 states had no popular vote: their legislatures chose the electors.',
      pred: { type: 'mc', ask: 'Predict: where do you think John Quincy Adams won most of his electoral votes?',
        c: ['New England and New York', 'The Deep South', 'The western states along the Ohio River', 'Pennsylvania and New Jersey'],
        w: ['Right. Adams, from Massachusetts, swept New England and won most of New York’s electors (chosen by its legislature).',
          'The South went mostly to Jackson (a Tennessean) and to Crawford (from Georgia), not Adams.',
          'Ohio, Kentucky, and Missouri went to Henry Clay, the westerner from Kentucky. Indiana and Illinois leaned to Jackson.',
          'Pennsylvania (28) and New Jersey (8) both voted for Jackson.'] },
      why: [
        'All four candidates belonged to the same party, the Democratic-Republicans. The one-party “Era of Good Feelings” was breaking into rival groups.',
        'Jackson won the most electoral votes and the most popular votes, but not a majority of electoral votes (131). Under the Twelfth Amendment, the House chose from the top three, with one vote per state.',
        'Henry Clay came in fourth, so he was out. As Speaker of the House, he backed Adams. On February 9, 1825, the House elected Adams on the first ballot, with 13 of the 24 states.',
        'Adams then made Clay his Secretary of State. Jackson’s supporters called it a “corrupt bargain.” No proof of a deal was ever found, but the charge stuck.',
        'Jackson’s supporters spent four years building a new party, the Democrats, and won big in 1828. The fight helped start the Second Party System: Democrats against National Republicans, later the Whigs.'],
      tag: 'One party splits apart',
      qs: [
        { q: 'Why did the House of Representatives choose the president in 1824?', c: ['No candidate won a majority of the electoral votes.', 'Jackson lost the popular vote.', 'The Constitution lets the House overrule the voters.', 'The electors could not meet because of bad weather.'],
          w: ['Right. Jackson led with 99, but 131 was a majority. The Twelfth Amendment sends that kind of election to the House.', 'Jackson actually won the most popular votes (about 41 percent).', 'The House only decides when no one wins an electoral majority.', 'The electors met and voted. The votes were just spread among four candidates.'] },
        { q: 'Jackson’s supporters called the result a “corrupt bargain” because…', c: ['Clay helped Adams win in the House, and Adams then made Clay Secretary of State.', 'Adams paid electors to vote for him.', 'Crawford dropped out in exchange for money.', 'The Supreme Court picked Adams.'],
          w: ['Right. It looked like a trade: the presidency for a top job. It made Jackson’s supporters furious and fired up the 1828 campaign.', 'There is no evidence Adams paid anyone. The charge was about Clay’s appointment.', 'Crawford stayed in, finishing third in the House vote with 4 states.', 'The Supreme Court had no role. The House of Representatives voted.'] }],
      src: SRC_NA(1824) + PV_OLD },

    { y: 1828, p: 4, ap: '1820', t: 'Jackson and the “common man”', sub: 'A new Democratic Party and a big jump in voters',
      cands: [
        { k: 'J', n: 'Andrew Jackson', vp: 'John C. Calhoun', pt: 'Democratic', c: 'D', ev: 178, pv: 'about 643,000 (56%)', pl: 'The people’s candidate. Angry about the “corrupt bargain.” Limited federal government, suspicious of the national bank and East Coast elites.' },
        { k: 'A', n: 'John Quincy Adams', vp: 'Richard Rush', pt: 'National Republican', c: 'F', ev: 83, pv: 'about 501,000 (44%)', pl: 'The sitting president. A national bank, a protective tariff, and federal money for roads and canals.' }],
      res: 'ME:A8,J1 NH:A VT:A MA:A RI:A CT:A NY:J20,A16 NJ:A PA:J DE:A MD:A6,J5 VA:J NC:J SC:J GA:J KY:J TN:J OH:J LA:J IN:J MS:J IL:J AL:J MO:J',
      leg: 'DE SC',
      banner: 'Jackson wins in a landslide: 178 to 83.',
      pvNote: 'Popular votes are estimates. Delaware and South Carolina had no popular vote: their legislatures chose the electors.',
      pred: { type: 'tap', k: 'J', ask: 'Predict: tap the states you think Jackson won. (Tip: use the region buttons to pick several at once.)', why: 'Jackson swept the South and the West, where his image as a frontier war hero and a man of the people was strongest. Adams held his home region, New England, plus New Jersey and Delaware. New York, Maryland, and Maine split because they chose electors by district.' },
      why: [
        'By 1828, most states had dropped property requirements for voting, so many more white men could vote. About three times as many people voted for president as in 1824.',
        'Jackson swept the South and the West. Adams held New England. New York, Maryland, and Maine split their electors because they voted by district.',
        'Martin Van Buren and others built the new Democratic Party: local committees, party newspapers, rallies, and loyalty rewarded with government jobs (the “spoils system”).',
        'The growth of democracy had limits. It was for white men. Women could not vote, several states took the vote away from free Black men in these years, and Jackson’s Indian Removal Act (1830) forced Native nations such as the Cherokee from their homelands.',
        'The 1828 election started the Second Party System: Jackson’s Democrats against the National Republicans, who became the Whigs in the 1830s.'],
      tag: 'Mass democracy for white men', pic: 'P4-33',
      qs: [
        { q: 'What helped Jackson win in 1828 compared with 1824?', c: ['Many more white men could vote, and his supporters built a strong party organization.', 'Women voted for the first time.', 'The House of Representatives chose him.', 'Adams refused to run.'],
          w: ['Right. Wider voting rights for white men plus the new Democratic Party organization turned Jackson’s popularity into a landslide.', 'Women could not vote in national elections until the 19th Amendment (1920).', 'Jackson won a clear electoral majority (178 of 261), so the House had no role.', 'Adams ran and lost, 178 to 83.'] },
        { q: 'Which group gained the most political power in the “Age of the Common Man”?', c: ['White men who did not own property', 'Women', 'Free Black men', 'American Indian nations'],
          w: ['Right. Dropping property requirements opened voting to most white men.', 'Women still could not vote. The Seneca Falls Convention (1848) began the organized fight for women’s suffrage.', 'Free Black men LOST the vote in several states in this era, such as Pennsylvania in 1838.', 'Native nations lost land and power: the Indian Removal Act (1830) led to forced removals like the Trail of Tears.'] }],
      src: SRC_NA(1828) + PV_OLD },

    { y: 1840, p: 4, ap: '1830', t: '“Tippecanoe and Tyler too”', sub: 'Slogans, songs, and log cabins: the first modern campaign',
      cands: [
        { k: 'H', n: 'William Henry Harrison', vp: 'John Tyler', pt: 'Whig', c: 'F', ev: 234, pv: 'about 1,275,000 (53%)', pl: 'A national bank, a tariff, and internal improvements. Sold as a humble “log cabin and hard cider” frontier hero of the Battle of Tippecanoe, though he came from a wealthy Virginia family.' },
        { k: 'V', n: 'Martin Van Buren', pt: 'Democratic', c: 'D', ev: 60, pv: 'about 1,129,000 (47%)', pl: 'The sitting president. An independent treasury instead of a national bank. Blamed for the Panic of 1837 and the hard times that followed.' }],
      res: 'ME:H NH:V VT:H MA:H RI:H CT:H NY:H NJ:H PA:H DE:H MD:H VA:V NC:H SC:V GA:H KY:H TN:H OH:H LA:H IN:H MS:H IL:V AL:V MO:V AR:V MI:H',
      leg: 'SC',
      banner: 'Harrison wins, 234 to 60.',
      pvNote: 'Popular votes are estimates. South Carolina had no popular vote: its legislature chose the electors.',
      pred: { type: 'tap', k: 'V', ask: 'Predict: Van Buren won only 7 states. Tap the ones you think he won.', why: 'Van Buren’s 7 states were scattered: New Hampshire, Virginia, South Carolina, Illinois, Alabama, Missouri, and Arkansas. Hard times after the Panic of 1837 cost him nearly everywhere, even in his home state of New York.' },
      why: [
        'The Panic of 1837 brought years of hard times, and voters blamed the party in power. Van Buren even lost his home state, New York.',
        'The Whigs ran the first campaign built on image: log cabins, hard cider, parades, songs, and the slogan “Tippecanoe and Tyler too.” They said little about issues.',
        'About 80 percent of eligible voters (white men) turned out, one of the highest rates in American history. The Second Party System was at its peak.',
        'Harrison died of illness on April 4, 1841, a month after taking office. John Tyler became the first vice president to take over as president, and he soon broke with the Whigs over the national bank.'],
      tag: 'Image politics begins',
      qs: [
        { q: 'Why did Van Buren lose in 1840?', c: ['Voters blamed him for the hard times after the Panic of 1837.', 'He was not on the ballot in most states.', 'He supported a national bank, which voters hated.', 'The House chose Harrison.'],
          w: ['Right. Economic depression usually hurts the party in power, and the Panic of 1837 started months after Van Buren took office.', 'He was on the ballot and won 7 states.', 'Van Buren OPPOSED a national bank and set up an independent treasury. The Whigs were the pro-bank party.', 'Harrison won a clear electoral majority, 234 of 294.'] },
        { q: 'The 1840 campaign is best remembered for…', c: ['Slogans, songs, rallies, and log cabin symbols that sold a candidate’s image', 'The first televised debates', 'Women voting for the first time', 'A tie in the Electoral College'],
          w: ['Right. Both parties learned that image and excitement could bring huge numbers of voters to the polls.', 'Televised debates began in 1960.', 'Women won the national vote in 1920.', 'Harrison won easily; there was no tie.'] }],
      src: SRC_NA(1840) + PV_OLD },

    { y: 1860, p: 5, ap: '1850', t: 'Lincoln and the road to secession', sub: 'A split Democratic Party and a purely regional victory',
      cands: [
        { k: 'L', n: 'Abraham Lincoln', vp: 'Hannibal Hamlin', pt: 'Republican', c: 'R', ev: 180, pv: 'about 1,867,000 (40%)', pl: 'Stop slavery from spreading into the western territories (but no plan to end it where it already existed). A protective tariff, free homesteads, and a railroad to the Pacific.' },
        { k: 'B', n: 'John C. Breckinridge', vp: 'Joseph Lane', pt: 'Southern Democratic', c: 'T', ev: 72, pv: 'about 854,000 (18%)', pl: 'Federal protection for slavery in all the territories, as the Dred Scott decision (1857) allowed.' },
        { k: 'E', n: 'John Bell', vp: 'Edward Everett', pt: 'Constitutional Union', c: 'Y', ev: 39, pv: 'about 592,000 (13%)', pl: 'Save the Union by avoiding the slavery question: stand by the Constitution, the Union, and the laws.' },
        { k: 'D', n: 'Stephen A. Douglas', vp: 'Herschel V. Johnson', pt: 'Northern Democratic', c: 'D', ev: 12, pv: 'about 1,379,000 (29%)', pl: 'Popular sovereignty: let the settlers of each territory vote on whether to allow slavery.' }],
      res: 'ME:L NH:L VT:L MA:L RI:L CT:L NY:L NJ:L4,D3 PA:L DE:B MD:B VA:E NC:B SC:B GA:B FL:B AL:B MS:B LA:B TX:B AR:B TN:E KY:E MO:D OH:L IN:L IL:L MI:L WI:L IA:L MN:L CA:L OR:L',
      leg: 'SC',
      banner: 'Lincoln wins with 180 electoral votes, all from free states.',
      pvNote: 'Popular votes are rounded. Lincoln was not on the ballot in 10 Southern states. South Carolina had no popular vote: its legislature chose the electors.',
      pred: { type: 'tap', k: 'L', ask: 'Predict: tap the states you think Lincoln won.', why: 'Lincoln won every free state (New Jersey split, 4 electors to 3) and not one slave state. The North had more people, so it had more electoral votes: enough to win without a single Southern vote.' },
      why: [
        'The Democratic Party split in two: Northern Democrats chose Douglas, and Southern Democrats chose Breckinridge. Bell’s new party tried to avoid the slavery issue entirely.',
        'Lincoln won every free state except 3 of New Jersey’s 7 electors, and not one slave state. He was not even on the ballot in 10 Southern states.',
        'He won only about 40 percent of the popular vote, but the free states had a majority of the electoral votes. Even if all his opponents’ votes had been combined, he still would have won the Electoral College.',
        'Many white Southerners believed a president elected only by the North would threaten slavery. South Carolina seceded on December 20, 1860. By February 1, 1861, six more Deep South states had left, and they formed the Confederacy that month.',
        'The election showed the country had split along sectional lines. Lincoln took office on March 4, 1861, and the Civil War began at Fort Sumter in April.'],
      tag: 'The sectional crisis', pic: 'P5-30',
      qs: [
        { q: 'How did Lincoln win with only about 40 percent of the popular vote?', c: ['His opponents split the vote, and he won nearly all the free states, which had most of the electoral votes.', 'He won the Deep South by large margins.', 'The House of Representatives chose him.', 'Southern states did not vote.'],
          w: ['Right. Electoral votes are won state by state. Lincoln carried the populous free states, which gave him 180 of 303.', 'Lincoln won no Southern states and was not even on the ballot in 10 of them.', 'He won a clear electoral majority (180; 152 needed).', 'Southern states voted, mostly for Breckinridge or Bell. Lincoln simply did not need them.'] },
        { q: 'How did South Carolina respond to Lincoln’s election?', c: ['It seceded from the Union in December 1860, before Lincoln took office.', 'It asked the Supreme Court to overturn the election.', 'It waited to see what Lincoln would do in his first year.', 'It voted to join the Republican Party.'],
          w: ['Right. South Carolina left on December 20, 1860, and six more Deep South states followed by February 1, 1861.', 'There was no court challenge; South Carolina chose secession instead.', 'It did not wait: it seceded more than two months before Lincoln’s inauguration.', 'The Republican Party had almost no support in the South in 1860.'] }],
      src: SRC_NA(1860) + PV_OLD },

    { y: 1876, p: 5, ap: '1870', t: 'A disputed election ends Reconstruction', sub: 'Three Southern states, rival vote counts, and the Compromise of 1877',
      cands: [
        { k: 'H', n: 'Rutherford B. Hayes', vp: 'William A. Wheeler', pt: 'Republican', c: 'R', ev: 185, pv: 'about 4,033,000 (48%)', pl: 'Governor of Ohio. Civil service reform and “honest government” after the scandals of the Grant years.' },
        { k: 'T', n: 'Samuel J. Tilden', vp: 'Thomas A. Hendricks', pt: 'Democratic', c: 'D', ev: 184, pv: 'about 4,288,000 (51%)', pl: 'Reform governor of New York who fought the corrupt Tweed Ring. Promised to end Reconstruction and bring back “home rule” in the South.' }],
      res: 'ME:H NH:H VT:H MA:H RI:H CT:T NY:T NJ:T PA:H DE:T MD:T VA:T WV:T NC:T SC:? GA:T FL:? AL:T MS:T LA:? TX:T AR:T TN:T KY:T MO:T OH:H IN:T IL:H MI:H WI:H IA:H MN:H KS:H NE:H CO:H CA:H OR:H2,?1 NV:H',
      leg: 'CO',
      qLabel: 'Disputed',
      banner: 'Tilden has 184, one short of 185. Twenty electoral votes are disputed!',
      after: { to: 'H', btn: '⚖️ What happened next?', head: 'The Electoral Commission decides',
        text: 'Florida, Louisiana, and South Carolina each sent Congress two different sets of electoral votes, and one Oregon elector was challenged. Congress created a 15-member Electoral Commission (5 senators, 5 representatives, and 5 Supreme Court justices). It voted 8 to 7, along party lines, to give all 20 disputed votes to Hayes. Hayes was declared the winner on March 2, 1877, two days before the inauguration.',
        banner: 'Hayes wins, 185 to 184, after the Electoral Commission gives him all 20 disputed votes.' },
      pvNote: 'Popular votes are rounded. Colorado, admitted in August 1876, had no popular vote: its new legislature chose the electors.',
      pred: { type: 'mc', ask: 'Predict: three states sent in two different sets of results. Which three do you think they were?',
        c: ['Florida, Louisiana, and South Carolina', 'New York, Ohio, and Indiana', 'California, Oregon, and Nevada', 'Virginia, Tennessee, and Kentucky'],
        w: ['Right. These were the last three Southern states that still had Republican Reconstruction governments, with federal troops nearby. Both parties charged fraud, but white Democrats used violence and threats to keep Black Republicans from voting.',
          'These big Northern states were close but not disputed. New York and Indiana went to Tilden; Ohio went to Hayes.',
          'California and Nevada went to Hayes without a fight. Oregon had one challenged elector, but the big disputes were in the South.',
          'These states had already returned to Democratic control, and they went to Tilden without a dispute.'] },
      why: [
        'Tilden won the popular vote and had 184 electoral votes, one short of a majority. Hayes needed every one of the 20 disputed votes.',
        'In Florida, Louisiana, and South Carolina, Republican election boards threw out votes they said were won by fraud and intimidation. White Democrats had used violence to stop Black citizens from voting, as in the Hamburg Massacre in South Carolina that July. Black voters and officeholders kept organizing and voting anyway.',
        'Congress set up an Electoral Commission. It voted 8 to 7, along party lines, for Hayes on every disputed vote.',
        'In the Compromise of 1877, an informal deal, Southern Democrats accepted Hayes. In April 1877, Hayes withdrew federal troops from the statehouses of South Carolina and Louisiana, and the last Republican governments in the South fell.',
        'This ended Reconstruction. With federal protection gone, white “Redeemer” Democrats took control of every Southern state. Over the next decades they took away most Black men’s voting rights and built Jim Crow segregation.'],
      tag: 'The end of Reconstruction', pic: 'P5-51',
      qs: [
        { q: 'What did Southern Democrats get in the Compromise of 1877?', c: ['Federal troops left Southern statehouses, ending Reconstruction.', 'Tilden became president.', 'A new amendment protecting voting rights.', 'The right to secede.'],
          w: ['Right. In return for accepting Hayes, Democrats got “home rule”: the end of federal enforcement in the South.', 'Hayes, the Republican, became president.', 'The 15th Amendment (1870) already protected voting rights on paper; after 1877 it was not enforced in the South for decades.', 'The Civil War settled that states cannot secede.'] },
        { q: 'Who lost the most when Reconstruction ended?', c: ['Black Southerners, who lost federal protection for their voting and civil rights', 'Northern factory owners', 'Western farmers', 'Former Confederate leaders'],
          w: ['Right. Without federal troops and enforcement, Black Southerners faced violence, segregation laws, and voting restrictions such as poll taxes and literacy tests.', 'Northern business interests were mostly happy with Republican control of the presidency.', 'Western farmers were not the main issue in 1877.', 'Former Confederate leaders GAINED power as Redeemer governments took over the South.'] }],
      src: SRC_NA(1876) + PV_OLD },

    { y: 1896, p: 6, ap: '1890', t: 'Gold against silver', sub: 'Farmers against factories, and a Republican era begins',
      cands: [
        { k: 'M', n: 'William McKinley', vp: 'Garret Hobart', pt: 'Republican', c: 'R', ev: 271, pv: 'about 7.1 million (51%)', pl: 'The gold standard (“sound money”) and high protective tariffs. Backed by business and run by Mark Hanna with record amounts of money. Campaigned from his front porch in Ohio.' },
        { k: 'B', n: 'William Jennings Bryan', vp: 'Arthur Sewall', pt: 'Democratic and Populist', c: 'D', ev: 176, pv: 'about 6.5 million (47%)', pl: 'Free coinage of silver to put more money in circulation, raise crop prices, and ease farmers’ debts. Attacked banks and railroads. Famous for his “Cross of Gold” speech.' }],
      res: 'ME:M NH:M VT:M MA:M RI:M CT:M NY:M NJ:M PA:M DE:M MD:M VA:B WV:M NC:B SC:B GA:B FL:B AL:B MS:B LA:B TX:B AR:B TN:B KY:M12,B1 MO:B OH:M IN:M IL:M MI:M WI:M IA:M MN:M KS:B NE:B SD:B ND:M MT:B WY:B CO:B UT:B ID:B WA:B OR:M CA:M8,B1 NV:B',
      leg: '',
      banner: 'McKinley wins, 271 to 176.',
      pvNote: 'Popular votes are rounded estimates. Bryan’s total counts his votes on both the Democratic and the Populist ballot lines; the Democratic line alone was about 6.4 million (46%).',
      pred: { type: 'mc', ask: 'Predict: where do you think Bryan won?',
        c: ['The South and most of the West: farm and silver-mining states', 'The big cities of the Northeast', 'The factory states of the Midwest, like Ohio and Illinois', 'Every region about equally'],
        w: ['Right. Indebted farmers and silver miners wanted more money in circulation. Bryan swept the South and most of the Plains and Mountain West.',
          'Northeastern cities voted for McKinley. Many workers feared free silver would raise prices and hurt their wages.',
          'The industrial Midwest voted for McKinley, who promised tariffs to protect factory jobs.',
          'The map split sharply by region and economy: industry and cities for McKinley, farms and mines for Bryan.'] },
      why: [
        'The Panic of 1893 caused a deep depression. Farmers blamed falling crop prices and heavy debts on the gold standard, which kept money scarce.',
        'The Populists (the People’s Party) also nominated Bryan. Joining with the Democrats cost them their separate identity, and the party soon faded.',
        'McKinley won the Northeast and the industrial Midwest. Many factory workers and city voters, including many immigrants, feared free silver would raise prices and believed tariffs protected their jobs.',
        'This was a realigning election. Republicans won 7 of the 9 presidential elections from 1896 through 1928. Democrats won only when the Republicans split in 1912 and narrowly in 1916.',
        'Bryan traveled thousands of miles by train giving speeches, a new style of campaigning, while McKinley’s campaign spent far more money than any before it.'],
      tag: 'Realignment', pic: 'P6-54', pic2: 'P6-53',
      qs: [
        { q: 'Why did many factory workers vote for McKinley in 1896?', c: ['They feared free silver would raise prices, and McKinley promised tariffs to protect industry.', 'McKinley promised free silver.', 'Bryan wanted to end labor unions.', 'Factory workers could not vote for Bryan.'],
          w: ['Right. Inflation helps people in debt, like farmers, but can hurt wage workers whose pay buys less.', 'McKinley stood for the gold standard (“sound money”). Bryan was the free silver candidate.', 'Bryan attacked banks and railroads; he did not run against unions.', 'Everyone could vote for either candidate. Most city workers simply chose McKinley.'] },
        { q: 'What happened to the Populist Party after 1896?', c: ['By backing Bryan, it lost its separate identity and faded.', 'It became the largest party in the country.', 'It won the presidency in 1900.', 'It merged with the Republicans.'],
          w: ['Right. Many of its ideas lived on, though: a graduated income tax and the direct election of senators later became the 16th and 17th Amendments.', 'It shrank after 1896.', 'McKinley beat Bryan again in 1900.', 'The Populists joined with the Democrats behind Bryan, not the Republicans.'] }],
      src: SRC_NA(1896) + PV_OLD },

    { y: 1912, p: 7, ap: '1910', t: 'Four progressives and a split party', sub: 'Roosevelt’s Bull Moose run hands Wilson the White House',
      cands: [
        { k: 'W', n: 'Woodrow Wilson', vp: 'Thomas R. Marshall', pt: 'Democratic', c: 'D', ev: 435, pv: 'about 6.3 million (42%)', pl: '“New Freedom”: break up big trusts, lower tariffs, and reform banking.' },
        { k: 'T', n: 'Theodore Roosevelt', vp: 'Hiram Johnson', pt: 'Progressive (“Bull Moose”)', c: 'P', ev: 88, pv: 'about 4.1 million (27%)', pl: '“New Nationalism”: regulate big business instead of breaking it up. Women’s suffrage, a minimum wage for women, and social insurance.' },
        { k: 'F', n: 'William Howard Taft', vp: 'James S. Sherman', pt: 'Republican', c: 'R', ev: 8, pv: 'about 3.5 million (23%)', pl: 'The sitting president. A conservative Republican who brought many antitrust suits, but angered progressives with a high tariff.' },
        { k: 'S', n: 'Eugene V. Debs', pt: 'Socialist', c: 'K', ev: 0, pv: 'about 0.9 million (6%)', pl: 'Public ownership of major industries and railroads, and strong rights for workers.' }],
      res: 'AL:W AZ:W AR:W CA:W2,T11 CO:W CT:W DE:W FL:W GA:W ID:W IL:W IN:W IA:W KS:W KY:W LA:W ME:W MD:W MA:W MI:T MN:T MS:W MO:W MT:W NE:W NV:W NH:W NJ:W NM:W NY:W NC:W ND:W OH:W OK:W OR:W PA:T RI:W SC:W SD:T TN:W TX:W UT:F VT:F VA:W WA:T WV:W WI:W WY:W',
      leg: '',
      banner: 'Wilson wins 435 electoral votes with only 42 percent of the popular vote.',
      pvNote: 'Popular votes are rounded estimates. Taft’s running mate, James Sherman, died six days before the election, so Republican electors gave their 8 vice-presidential votes to Nicholas Murray Butler.',
      pred: { type: 'mc', ask: 'Predict: Republican voters split between Taft and Roosevelt. Who do you think won?',
        c: ['Woodrow Wilson, the Democrat', 'Theodore Roosevelt, the Progressive', 'William Howard Taft, the Republican', 'No one: the House decided'],
        w: ['Right. With the Republican vote divided, Wilson won 40 of the 48 states, though he got only about 42 percent of the popular vote.',
          'Roosevelt had the best result of any third-party candidate ever (88 electoral votes, 27 percent), but he split the Republican vote rather than winning.',
          'Taft, the sitting president, finished third and won only Utah and Vermont (8 electoral votes).',
          'Wilson won a huge electoral majority, so the House had no role.'] },
      why: [
        'Roosevelt lost the Republican nomination to Taft and started the Progressive Party. The Republican vote split almost in half.',
        'Wilson won 40 states and 435 electoral votes with about 42 percent of the popular vote. Roosevelt’s 88 electoral votes are still the most ever for a third-party candidate.',
        'Progressivism dominated: Wilson, Roosevelt, and Debs all promised reform, and Taft had brought many antitrust suits. Debs won about 6 percent, the Socialists’ best share ever.',
        'Wilson’s first term brought the Underwood Tariff with a new income tax (1913), the Federal Reserve (1913), the Clayton Antitrust Act, and the Federal Trade Commission (1914). His administration also expanded racial segregation in federal offices.'],
      tag: 'The Progressive Era',
      qs: [
        { q: 'Why did Wilson win in 1912?', c: ['The Republican vote split between Taft and Roosevelt.', 'He won a majority of the popular vote.', 'The Republicans did not run a candidate.', 'He was the sitting president.'],
          w: ['Right. Taft and Roosevelt together got about half the popular vote, but neither could win most states alone.', 'Wilson got about 42 percent, not a majority.', 'Taft was the Republican nominee.', 'Taft was the sitting president. Wilson was governor of New Jersey.'] },
        { q: 'Which 1912 platform supported women’s suffrage?', c: ['Roosevelt’s Progressive Party', 'Taft’s Republican Party', 'Wilson’s Democratic Party', 'None of them'],
          w: ['Right. The Progressive (“Bull Moose”) platform endorsed votes for women, and reformer Jane Addams seconded Roosevelt’s nomination.', 'The 1912 Republican platform did not endorse women’s suffrage.', 'The 1912 Democratic platform did not endorse it; Wilson came to support the 19th Amendment only in 1918.', 'The Progressive platform did support it.'] }],
      src: SRC_NA(1912) + PV_OLD },

    { y: 1916, p: 7, ap: '1910', t: '“He kept us out of war”', sub: 'A close race decided in California',
      cands: [
        { k: 'W', n: 'Woodrow Wilson', vp: 'Thomas R. Marshall', pt: 'Democratic', c: 'D', ev: 277, pv: 'about 9.1 million (49%)', pl: 'The sitting president. Campaigned on keeping America out of the war in Europe, plus progressive laws like the eight-hour day for railroad workers (Adamson Act).' },
        { k: 'C', n: 'Charles Evans Hughes', vp: 'Charles W. Fairbanks', pt: 'Republican', c: 'R', ev: 254, pv: 'about 8.5 million (46%)', pl: 'Former Supreme Court justice who reunited the Republicans. Said Wilson was too weak toward Germany and Mexico.' }],
      res: 'AL:W AZ:W AR:W CA:W CO:W CT:C DE:C FL:W GA:W ID:W IL:C IN:C IA:C KS:W KY:W LA:W ME:C MD:W MA:C MI:C MN:C MS:W MO:W MT:W NE:W NV:W NH:W NJ:C NM:W NY:C NC:W ND:W OH:W OK:W OR:C PA:C RI:C SC:W SD:C TN:W TX:W UT:W VT:C VA:W WA:W WV:C7,W1 WI:C WY:W',
      leg: '',
      banner: 'Wilson wins, 277 to 254. California’s 13 votes made the difference.',
      pvNote: 'Popular votes are rounded estimates.',
      pred: { type: 'mc', ask: 'Predict: Hughes won most of the big Northeastern and Midwestern states. Where do you think Wilson’s winning votes came from?',
        c: ['The South and the West', 'New England', 'The Great Lakes states', 'New York and Pennsylvania'],
        w: ['Right. Wilson won the Solid South and nearly all the West, including California by fewer than 4,000 votes.',
          'New England went for Hughes, except New Hampshire, which Wilson won very narrowly.',
          'Illinois, Indiana, Michigan, Wisconsin, and Minnesota all went to Hughes.',
          'New York and Pennsylvania, the two biggest prizes, both went to Hughes.'] },
      why: [
        'Hughes reunited most Progressives with the Republicans and won almost all of the Northeast and the Great Lakes states.',
        'Wilson won by sweeping the South and the West. Many Western states already let women vote by 1916, and the peace message was popular there.',
        'California decided the election. Wilson won it by fewer than 4,000 votes, and with it the presidency.',
        'The irony: in April 1917, a month after Wilson began his second term, the United States entered World War I, after Germany restarted unrestricted submarine warfare and the Zimmermann Telegram became public.'],
      tag: 'On the edge of World War I',
      qs: [
        { q: 'Which state decided the 1916 election?', c: ['California', 'New York', 'Ohio', 'Pennsylvania'],
          w: ['Right. Its 13 electoral votes gave Wilson 277 (266 needed), and he won it by fewer than 4,000 votes.', 'New York (45) went to Hughes. It was big, but it was not the deciding state.', 'Ohio (24) went to Wilson, but the final count came down to California.', 'Pennsylvania (38) went to Hughes.'] },
        { q: 'What happened soon after Wilson won with “He kept us out of war”?', c: ['The U.S. entered World War I in April 1917.', 'The U.S. stayed neutral until 1941.', 'Wilson resigned.', 'Congress declared war on Mexico.'],
          w: ['Right. German submarine attacks and the Zimmermann Telegram pushed the country into war a month after his second inauguration.', 'That was World War II: the U.S. entered after Pearl Harbor in December 1941.', 'Wilson served his full second term, until 1921.', 'U.S. troops chased Pancho Villa in Mexico in 1916 and 1917, but Congress never declared war on Mexico.'] }],
      src: SRC_NA(1916) + PV_OLD },

    { y: 1932, p: 7, ap: '1930', t: 'The New Deal landslide', sub: 'The Great Depression builds a new Democratic majority',
      cands: [
        { k: 'F', n: 'Franklin D. Roosevelt', vp: 'John Nance Garner', pt: 'Democratic', c: 'D', ev: 472, pv: 'about 22.8 million (57%)', pl: 'Governor of New York. Promised “a new deal for the American people”: relief for the jobless, bold experiments to fight the Depression, and an end to Prohibition.' },
        { k: 'H', n: 'Herbert Hoover', vp: 'Charles Curtis', pt: 'Republican', c: 'R', ev: 59, pv: 'about 15.8 million (40%)', pl: 'The sitting president. Believed in limited federal help, given through businesses, banks, and local charity (his Reconstruction Finance Corporation lent money to banks and businesses). Blamed for the Depression and for the army’s removal of the Bonus Army.' }],
      res: 'AL:F AZ:F AR:F CA:F CO:F CT:H DE:H FL:F GA:F ID:F IL:F IN:F IA:F KS:F KY:F LA:F ME:H MD:F MA:F MI:F MN:F MS:F MO:F MT:F NE:F NV:F NH:H NJ:F NM:F NY:F NC:F ND:F OH:F OK:F OR:F PA:H RI:F SC:F SD:F TN:F TX:F UT:F VT:H VA:F WA:F WV:F WI:F WY:F',
      leg: '',
      banner: 'Roosevelt wins 42 of 48 states, 472 to 59.',
      pvNote: 'Popular votes are rounded.',
      pred: { type: 'tap', k: 'H', ask: 'Predict: Hoover won only 6 states. Tap the ones you think he kept.', why: 'Hoover kept only Pennsylvania, Connecticut, Delaware, and three small New England states (Maine, New Hampshire, and Vermont): old Republican strongholds in the Northeast.' },
      why: [
        'About one in four workers was unemployed by early 1933. Voters blamed Hoover and the Republicans for doing too little to help people directly.',
        'Roosevelt won 42 of 48 states. Hoover kept only six Republican strongholds in the Northeast.',
        'This began the New Deal coalition: white Southerners, city workers, union members, immigrants and their children, and many farmers. Black voters, who had voted Republican since the Civil War, moved to Roosevelt by 1936.',
        'The coalition made Democrats the majority party for decades. They won 7 of the 9 presidential elections from 1932 through 1964.',
        'Roosevelt was the last president inaugurated in March. The 20th Amendment (1933) moved later inaugurations to January 20.'],
      tag: 'Realignment', pic: 'P7-48',
      qs: [
        { q: 'Why did Hoover lose so badly in 1932?', c: ['Voters blamed him for the Great Depression and thought he did too little to help people directly.', 'He was not on the ballot in most states.', 'He supported Prohibition repeal, which voters disliked.', 'The Republican Party split, as in 1912.'],
          w: ['Right. Hoover did more than earlier presidents, but he refused direct federal relief to individuals, and the economy kept getting worse.', 'Hoover was on the ballot everywhere and won 6 states.', 'Roosevelt’s Democrats were the ones calling for repeal of Prohibition.', 'There was no major Republican split in 1932.'] },
        { q: 'Which group moved to the Democrats by 1936 as part of the New Deal coalition?', c: ['Many Black voters, who had voted Republican since the Civil War', 'Northeastern bankers', 'Most business owners', 'Former Bull Moose leaders who became Socialists'],
          w: ['Right. New Deal jobs and relief programs, and leaders like Mary McLeod Bethune in Roosevelt’s “Black Cabinet,” drew Black voters to the Democrats.', 'Bankers and big business were mostly AGAINST the New Deal.', 'Many business owners opposed the New Deal’s regulations and taxes.', 'This is not a real pattern from the period.'] }],
      src: SRC_NA(1932) + PV_NEW },

    { y: 1936, p: 7, ap: '1930', t: 'Voters judge the New Deal', sub: '46 of 48 states, and a famous polling failure',
      cands: [
        { k: 'F', n: 'Franklin D. Roosevelt', vp: 'John Nance Garner', pt: 'Democratic', c: 'D', ev: 523, pv: 'about 27.8 million (61%)', pl: 'The sitting president. Ran on the New Deal: Social Security, the Works Progress Administration, and the Wagner Act protecting unions.' },
        { k: 'L', n: 'Alf Landon', vp: 'Frank Knox', pt: 'Republican', c: 'R', ev: 8, pv: 'about 16.7 million (37%)', pl: 'Governor of Kansas. Accepted some New Deal goals but called the programs wasteful and said they gave Washington too much power.' }],
      res: 'AL:F AZ:F AR:F CA:F CO:F CT:F DE:F FL:F GA:F ID:F IL:F IN:F IA:F KS:F KY:F LA:F ME:L MD:F MA:F MI:F MN:F MS:F MO:F MT:F NE:F NV:F NH:F NJ:F NM:F NY:F NC:F ND:F OH:F OK:F OR:F PA:F RI:F SC:F SD:F TN:F TX:F UT:F VT:L VA:F WA:F WV:F WI:F WY:F',
      leg: '',
      banner: 'Roosevelt wins 46 of 48 states, 523 to 8.',
      pvNote: 'Popular votes are rounded.',
      pred: { type: 'mc', ask: 'Predict: a famous magazine poll said Landon would win. How many states do you think Landon actually won?',
        c: ['2', '12', '24', '30'],
        w: ['Right. Landon won only Maine and Vermont. Even his home state of Kansas voted for Roosevelt.', 'Far fewer. Landon won only Maine and Vermont.', 'Far fewer. Landon won only 2 states.', 'The Literary Digest poll predicted a Landon win, but he won only 2 states.'] },
      why: [
        'Roosevelt won every state except Maine and Vermont. Voters approved the New Deal, including Social Security (1935) and the Wagner Act (1935).',
        'The New Deal coalition was now complete. Black voters, union members, city dwellers, and the white South all voted heavily Democratic.',
        'The Literary Digest poll predicted Landon would win. Its sample came largely from lists of car owners and telephone users, who were wealthier than average during the Depression, and most people who got its ballots did not send them back. Polls by George Gallup, using smaller but more representative samples, correctly predicted a Roosevelt win.',
        'Feeling powerful after the landslide, Roosevelt proposed adding justices to the Supreme Court in 1937. The “court-packing” plan failed and cost him support in Congress.'],
      tag: 'The New Deal coalition',
      qs: [
        { q: 'Why was the Literary Digest poll so wrong in 1936?', c: ['Its sample was mostly wealthier people, such as car and telephone owners, who leaned Republican.', 'It asked only Democrats.', 'Roosevelt’s supporters lied to the pollsters.', 'It was taken in 1932.'],
          w: ['Right. A big sample does not help if it does not represent everyone. This is a good sourcing lesson: always ask who was asked.', 'It mailed ballots widely, but its lists overrepresented wealthier Americans.', 'There is no evidence of that; the problem was who was in the sample.', 'It was taken during the 1936 campaign.'] },
        { q: 'What did the 1936 landslide show?', c: ['Most voters approved of the New Deal.', 'Most voters wanted to end Social Security.', 'The Republican Party had disappeared.', 'Roosevelt had lost the South.'],
          w: ['Right. Winning 46 of 48 states was a clear vote of support for New Deal programs.', 'Social Security had just passed and was popular; Roosevelt ran on it.', 'Republicans still got about 37 percent of the vote and stayed a major party.', 'Roosevelt won every Southern state.'] }],
      src: SRC_NA(1936) + PV_NEW },

    { y: 1948, p: 8, ap: '1940', t: 'Truman’s upset and the Dixiecrat revolt', sub: 'The first crack in the Solid South',
      cands: [
        { k: 'T', n: 'Harry S. Truman', vp: 'Alben W. Barkley', pt: 'Democratic', c: 'D', ev: 303, pv: 'about 24.1 million (49.5%)', pl: 'The sitting president. The “Fair Deal”; a civil rights plank in the party platform; ordered the desegregation of the armed forces (July 1948); attacked the “do-nothing” Republican Congress.' },
        { k: 'D', n: 'Thomas E. Dewey', vp: 'Earl Warren', pt: 'Republican', c: 'R', ev: 189, pv: 'about 22.0 million (45%)', pl: 'Governor of New York. A moderate who ran a careful, cautious campaign because the polls said he would win.' },
        { k: 'S', n: 'Strom Thurmond', vp: 'Fielding Wright', pt: 'States’ Rights Democratic (“Dixiecrats”)', c: 'O', ev: 39, pv: 'about 1.2 million (2.4%)', pl: 'Southern Democrats who walked out over their party’s civil rights plank. Defended racial segregation.' },
        { k: 'W', n: 'Henry A. Wallace', vp: 'Glen H. Taylor', pt: 'Progressive', c: 'G', ev: 0, pv: 'about 1.2 million (2.4%)', pl: 'Better relations with the Soviet Union, more New Deal programs, and an end to segregation.' }],
      res: 'AL:S AZ:T AR:T CA:T CO:T CT:D DE:D FL:T GA:T ID:T IL:T IN:D IA:T KS:D KY:T LA:S ME:D MD:D MA:T MI:D MN:T MS:S MO:T MT:T NE:D NV:T NH:D NJ:D NM:T NY:D NC:T ND:D OH:T OK:T OR:D PA:D RI:T SC:S SD:D TN:T11,S1 TX:T UT:T VT:D VA:T WA:T WV:T WI:T WY:T',
      leg: '',
      banner: 'Truman wins, 303 to 189, with 39 for Thurmond. The polls were wrong.',
      pvNote: 'Popular votes are rounded. Truman’s name was not on the ballot in Alabama. In Tennessee, one elector pledged to Truman voted for Thurmond.',
      pred: { type: 'mc', ask: 'Predict: where do you think Strom Thurmond, the Dixiecrat, won states?',
        c: ['The Deep South', 'The border states, like Kentucky and Missouri', 'The Mountain West', 'Nowhere: third parties never win states'],
        w: ['Right. Thurmond won South Carolina, Alabama, Mississippi, and Louisiana, where white Democrats most strongly opposed civil rights.',
          'Kentucky and Missouri stayed with Truman.',
          'The Mountain West voted for Truman.',
          'Thurmond won 4 states and 39 electoral votes.'] },
      why: [
        'Polls and newspapers expected Dewey to win; one newspaper even printed the headline “Dewey Defeats Truman.” Truman campaigned hard by train across the country and won.',
        'Truman’s civil rights moves, including Executive Order 9981 desegregating the armed forces, helped him with Black voters in Northern cities, who were becoming an important part of the Democratic coalition.',
        'Southern Democrats who opposed civil rights walked out and ran Strom Thurmond. He won four Deep South states: an early crack in the “Solid South.”',
        'The revolt pointed to the future. Over the next decades, many white Southerners left the Democratic Party; Thurmond himself became a Republican in 1964.'],
      tag: 'Civil rights splits the Democrats', pic: 'P8-20',
      qs: [
        { q: 'Why did Strom Thurmond run for president in 1948?', c: ['To protest the Democratic Party’s support for civil rights and defend segregation.', 'To demand better relations with the Soviet Union.', 'Because Truman refused to run again.', 'To end the New Deal.'],
          w: ['Right. His States’ Rights Democrats formed after the national convention adopted a civil rights plank.', 'That was Henry Wallace’s Progressive campaign.', 'Truman ran and won.', 'The Dixiecrats’ main issue was segregation, not the New Deal.'] },
        { q: 'Why is 1948 seen as an early sign of the Solid South breaking up?', c: ['White Southern Democrats left their party’s nominee over civil rights and won four Deep South states.', 'The South voted for Dewey.', 'Southern states stopped voting.', 'Black Southerners elected Thurmond.'],
          w: ['Right. For decades the white South had voted solidly Democratic. Civil rights began to pull it away, a shift that grew in 1964 and after.', 'The South voted for Truman and Thurmond. Dewey won no Southern state.', 'All the Southern states voted.', 'Most Black Southerners were kept from voting by poll taxes, literacy tests, and intimidation in 1948. Thurmond’s voters were white segregationists.'] }],
      src: SRC_NA(1948) + PV_NEW },

    { y: 1960, p: 8, ap: '1950', t: 'Kennedy, Nixon, and television', sub: 'The closest popular vote of the century',
      cands: [
        { k: 'K', n: 'John F. Kennedy', vp: 'Lyndon B. Johnson', pt: 'Democratic', c: 'D', ev: 303, pv: 'about 34.2 million (49.7%)', pl: 'Senator from Massachusetts. Promised to get the country “moving again” and to build up defense against the Soviet Union. Would be the first Catholic president.' },
        { k: 'N', n: 'Richard M. Nixon', vp: 'Henry Cabot Lodge Jr.', pt: 'Republican', c: 'R', ev: 219, pv: 'about 34.1 million (49.5%)', pl: 'Vice President under Eisenhower. Ran on experience and on continuing Eisenhower’s policies, tough on communism.' },
        { k: 'B', n: 'Harry F. Byrd (did not run)', pt: 'Unpledged and faithless electors', c: 'Y', ev: 15, pv: '—', pl: 'A Virginia senator who was not a candidate. Unpledged electors from Mississippi and Alabama, plus one Oklahoma elector, voted for him to protest both parties’ support for civil rights.' }],
      res: 'AL:K5,B6 AK:N AZ:N AR:K CA:N CO:N CT:K DE:K FL:N GA:K HI:K ID:N IL:K IN:N IA:N KS:N KY:N LA:K ME:N MD:K MA:K MI:K MN:K MS:B MO:K MT:N NE:N NV:K NH:N NJ:K NM:K NY:K NC:K ND:N OH:N OK:N7,B1 OR:N PA:K RI:K SC:K SD:N TN:N TX:K UT:N VT:N VA:N WA:N WV:K WI:N WY:N',
      leg: '',
      banner: 'Kennedy wins, 303 to 219. Fifteen electors vote for Harry Byrd.',
      pvNote: 'The popular vote is rounded. Counts differ slightly depending on how Alabama’s mix of Kennedy and unpledged electors is counted. D.C. could not vote for president until 1964 (23rd Amendment, 1961).',
      pred: { type: 'mc', ask: 'Predict: which change shows up on the 1960 map for the first time?',
        c: ['Alaska and Hawaii vote for president', 'Washington, D.C., votes for president', 'Every Southern state votes Republican', 'Women vote for the first time'],
        w: ['Right. Both became states in 1959, bringing the Electoral College to 537 for this one election.',
          'Not yet. The 23rd Amendment (1961) gave D.C. 3 electoral votes starting in 1964.',
          'Kennedy won most of the South: Texas, Georgia, North Carolina, South Carolina, Louisiana, and Arkansas.',
          'Women have voted for president since 1920 (19th Amendment).'] },
      why: [
        'The four televised debates were a first. Many viewers thought the calm, confident Kennedy looked better than Nixon, who was recovering from an illness.',
        'Kennedy’s Catholic faith was a major issue. He told a group of Protestant ministers that he believed in the separation of church and state.',
        'When Martin Luther King Jr. was jailed in Georgia in October 1960, Kennedy phoned Coretta Scott King, and his brother Robert helped win King’s release. The calls helped Kennedy with Black voters.',
        'Kennedy won the popular vote by about two-tenths of one percent, one of the closest results ever. Some Republicans charged fraud in Illinois and Texas, but Nixon did not contest the result.',
        'Fifteen electors voted for Senator Harry Byrd, who was not running: a protest by white Southern segregationists against both parties’ civil rights positions.'],
      tag: 'The TV age',
      qs: [
        { q: 'Why did 15 electors vote for Harry Byrd, who was not even running?', c: ['Southern segregationists were protesting both parties’ support for civil rights.', 'Byrd won the popular vote in those states as a write-in.', 'Kennedy asked them to.', 'Byrd was the Republican vice-presidential nominee.'],
          w: ['Right. Mississippi and part of Alabama chose “unpledged” electors who were free to vote for anyone, and one Oklahoma elector broke his pledge to Nixon.', 'Voters chose unpledged electors, not Byrd himself.', 'Kennedy did not; those votes came from his opponents within the South.', 'Nixon’s running mate was Henry Cabot Lodge Jr.'] },
        { q: 'What new factor shaped the 1960 campaign?', c: ['Televised debates between the candidates', 'Radio ads', 'Women voting', 'Primary elections in every state'],
          w: ['Right. Some 60 to 70 million people watched the first debate, and image on television became part of politics from then on.', 'Radio had been used in campaigns since the 1920s.', 'Women had voted since 1920.', 'Only some states held primaries in 1960; party leaders still had great power over nominations.'] }],
      src: SRC_NA(1960) + PV_NEW },

    { y: 1964, p: 8, ap: '1960', t: 'Johnson’s landslide and the Deep South flips', sub: 'The Civil Rights Act and the start of a Southern realignment',
      cands: [
        { k: 'J', n: 'Lyndon B. Johnson', vp: 'Hubert H. Humphrey', pt: 'Democratic', c: 'D', ev: 486, pv: 'about 43.1 million (61%)', pl: 'The sitting president after Kennedy’s assassination. Signed the Civil Rights Act of 1964. Promised a “Great Society” and a War on Poverty.' },
        { k: 'G', n: 'Barry Goldwater', vp: 'William E. Miller', pt: 'Republican', c: 'R', ev: 52, pv: 'about 27.2 million (38%)', pl: 'Conservative senator from Arizona. A smaller federal government and strong anti-communism. Voted against the Civil Rights Act, saying parts of it went beyond the Constitution.' }],
      res: 'AL:G AK:J AZ:G AR:J CA:J CO:J CT:J DE:J DC:J FL:J GA:G HI:J ID:J IL:J IN:J IA:J KS:J KY:J LA:G ME:J MD:J MA:J MI:J MN:J MS:G MO:J MT:J NE:J NV:J NH:J NJ:J NM:J NY:J NC:J ND:J OH:J OK:J OR:J PA:J RI:J SC:G SD:J TN:J TX:J UT:J VT:J VA:J WA:J WV:J WI:J WY:J',
      leg: '',
      banner: 'Johnson wins 486 to 52, the biggest share of the popular vote since 1820.',
      pvNote: 'Popular votes are rounded. Johnson’s name was not on the ballot in Alabama. D.C. voted for president for the first time.',
      pred: { type: 'tap', k: 'G', ask: 'Predict: Goldwater won only 6 states. Tap where you think he won.', why: 'Besides his home state of Arizona, Goldwater won only five Deep South states: Louisiana, Mississippi, Alabama, Georgia, and South Carolina. Most of those had not voted Republican since Reconstruction.' },
      why: [
        'Johnson won about 61 percent of the popular vote, the largest share since 1820. Voters were still mourning Kennedy, and many feared Goldwater would be reckless with nuclear weapons.',
        'Goldwater won five Deep South states. Many white Southern voters were angry about the Civil Rights Act, which Goldwater had voted against. In Mississippi, he won about 87 percent.',
        'This was the start of a long realignment: the white South moved from the Democrats toward the Republicans over the next 30 years.',
        'Johnson’s landslide brought big Democratic majorities in Congress. In 1965 they passed Medicare, Medicaid, the Voting Rights Act, and aid to schools: the heart of the Great Society.',
        'Goldwater lost, but his young volunteers (and a TV speech for him by Ronald Reagan) built the modern conservative movement that won in 1980.'],
      tag: 'Realignment begins', pic: 'P8-37',
      qs: [
        { q: 'Why did Goldwater win Deep South states that had voted Democratic for decades?', c: ['Many white Southern voters opposed the Civil Rights Act, which Goldwater voted against.', 'Black Southern voters strongly supported Goldwater.', 'Johnson was from New England.', 'Goldwater promised to expand the New Deal.'],
          w: ['Right. Civil rights was pulling white Southern voters away from the national Democratic Party, as in 1948.', 'Black voters, where they could vote, overwhelmingly chose Johnson. The Voting Rights Act came the next year.', 'Johnson was from Texas.', 'Goldwater wanted to SHRINK the federal government.'] },
        { q: 'How did the 1964 landslide affect the Great Society?', c: ['Big Democratic majorities in Congress helped pass Medicare, Medicaid, and the Voting Rights Act in 1965.', 'It ended the Great Society.', 'Republicans took control of Congress.', 'It had no effect on laws.'],
          w: ['Right. Elections shape policy: the 89th Congress passed more major laws than almost any other.', 'It made the Great Society possible.', 'Democrats gained seats and held large majorities in both houses.', 'The landslide led to a flood of new laws in 1965.'] }],
      src: SRC_NA(1964) + PV_NEW },

    { y: 1968, p: 8, ap: '1960', t: 'A year of turmoil', sub: 'Law and order, Vietnam, and the New Deal coalition breaks',
      cands: [
        { k: 'N', n: 'Richard M. Nixon', vp: 'Spiro T. Agnew', pt: 'Republican', c: 'R', ev: 301, pv: 'about 31.8 million (43.4%)', pl: '“Law and order” after riots and protests. Promised to end the war in Vietnam, without saying how.' },
        { k: 'H', n: 'Hubert H. Humphrey', vp: 'Edmund Muskie', pt: 'Democratic', c: 'D', ev: 191, pv: 'about 31.3 million (42.7%)', pl: 'Vice President under Johnson, tied to the unpopular Vietnam War. A longtime champion of civil rights and the Great Society.' },
        { k: 'W', n: 'George C. Wallace', vp: 'Curtis LeMay', pt: 'American Independent', c: 'O', ev: 46, pv: 'about 9.9 million (13.5%)', pl: 'Former governor of Alabama who had fought school desegregation. Attacked protesters, intellectuals, and federal power.' }],
      res: 'AL:W AK:N AZ:N AR:W CA:N CO:N CT:H DE:N DC:H FL:N GA:W HI:H ID:N IL:N IN:N IA:N KS:N KY:N LA:W ME:H MD:H MA:H MI:H MN:H MS:W MO:N MT:N NE:N NV:N NH:N NJ:N NM:N NY:H NC:N12,W1 ND:N OH:N OK:N OR:N PA:H RI:H SC:N SD:N TN:N TX:H UT:N VT:N VA:N WA:H WV:H WI:N WY:N',
      leg: '',
      banner: 'Nixon wins, 301 to 191, with 46 for Wallace.',
      pvNote: 'Popular votes are rounded. In North Carolina, one elector pledged to Nixon voted for Wallace.',
      pred: { type: 'mc', ask: 'Predict: where do you think George Wallace won states?',
        c: ['The Deep South', 'The industrial Midwest', 'The Pacific Coast', 'New England'],
        w: ['Right. Wallace won Alabama, Arkansas, Georgia, Louisiana, and Mississippi. He is the last third-party candidate to win any state.',
          'Wallace drew many votes from white working-class voters in the North, but he won no Northern state.',
          'The Pacific Coast went to Nixon and Humphrey.',
          'New England went to Humphrey, except New Hampshire and Vermont, which went to Nixon.'] },
      why: [
        '1968 was a year of shocks: the Tet Offensive in January, Johnson’s decision not to run in March, the assassinations of Martin Luther King Jr. in April and Robert Kennedy in June, and violence between police and protesters at the Democratic convention in Chicago in August.',
        'Nixon promised “law and order” and appealed to voters tired of protests and riots. His campaign worked to win white Southern and suburban voters, later called the “Southern strategy.”',
        'Wallace won five Deep South states and about 13.5 percent of the popular vote. No third-party candidate has won a state since.',
        'The New Deal coalition was breaking apart: the white South and many white working-class voters in the North left the Democrats over civil rights, crime, and the war.'],
      tag: 'The New Deal coalition breaks',
      qs: [
        { q: 'Which message helped Nixon win in 1968?', c: ['“Law and order” after a year of riots, protests, and assassinations', 'A promise to expand the Vietnam War', 'A plan to end Social Security', 'Ending the space program'],
          w: ['Right. Many voters wanted stability after the chaos of 1968.', 'Nixon promised to END the war, though he did not say how.', 'Nixon did not run against Social Security.', 'The space program was not a major campaign issue; the Moon landing came in July 1969.'] },
        { q: 'What does Wallace’s 1968 result show?', c: ['Many white Southern voters were leaving the Democratic Party over civil rights.', 'The South supported Humphrey strongly.', 'Third parties often win many states.', 'Wallace won the presidency.'],
          w: ['Right. Wallace’s five states, plus Nixon’s wins in other Southern states, showed the Democrats losing the white South.', 'Humphrey won only one of the 11 former Confederate states, Texas.', 'Third parties rarely win any states at all; Wallace was the last to do it.', 'Wallace finished third.'] }],
      src: SRC_NA(1968) + PV_NEW },

    { y: 1972, p: 8, ap: '1970', t: 'Nixon’s 49-state landslide', sub: 'Eighteen-year-olds vote, and Watergate begins',
      cands: [
        { k: 'N', n: 'Richard M. Nixon', vp: 'Spiro T. Agnew', pt: 'Republican', c: 'R', ev: 520, pv: 'about 47.2 million (61%)', pl: 'The sitting president. Détente with the Soviet Union, his visit to China (February 1972), winding down the Vietnam War, and “law and order.”' },
        { k: 'M', n: 'George McGovern', vp: 'Sargent Shriver', pt: 'Democratic', c: 'D', ev: 17, pv: 'about 29.2 million (38%)', pl: 'Senator from South Dakota. Bring all troops home from Vietnam quickly, cut military spending, and help the poor. Nominated under new, more open party rules.' },
        { k: 'L', n: 'John Hospers', vp: 'Tonie Nathan', pt: 'Libertarian', c: 'Y', ev: 1, pv: 'under 0.1 million', pl: 'The new Libertarian Party: very small government. His one electoral vote came from a faithless Virginia elector.' }],
      res: 'AL:N AK:N AZ:N AR:N CA:N CO:N CT:N DE:N DC:M FL:N GA:N HI:N ID:N IL:N IN:N IA:N KS:N KY:N LA:N ME:N MD:N MA:M MI:N MN:N MS:N MO:N MT:N NE:N NV:N NH:N NJ:N NM:N NY:N NC:N ND:N OH:N OK:N OR:N PA:N RI:N SC:N SD:N TN:N TX:N UT:N VT:N VA:N11,L1 WA:N WV:N WI:N WY:N',
      leg: '',
      banner: 'Nixon wins 49 states, 520 to 17.',
      pvNote: 'Popular votes are rounded. One Virginia elector pledged to Nixon voted for Hospers and Nathan, making Tonie Nathan the first woman to receive an electoral vote.',
      pred: { type: 'mc', ask: 'Predict: how many states do you think McGovern won?',
        c: ['1 (plus D.C.)', '6', '12', '20'],
        w: ['Right. McGovern won only Massachusetts and the District of Columbia. He even lost his home state, South Dakota.', 'Fewer: McGovern won just Massachusetts and D.C.', 'Fewer: just Massachusetts and D.C.', 'Far fewer: just Massachusetts and D.C.'] },
      why: [
        'This was the first presidential election after the 26th Amendment (1971) lowered the voting age to 18, partly because young men were being drafted to fight in Vietnam.',
        'Nixon’s foreign policy successes, détente with the Soviet Union and the opening to China, plus the winding down of the war, made him hard to beat. Many white Southern and working-class voters who had chosen Wallace in 1968 voted for Nixon.',
        'McGovern was nominated under new Democratic rules that gave primary voters, women, young people, and minorities more say. Many older party leaders and union officials did not back him.',
        'In June 1972, men tied to Nixon’s reelection committee were caught breaking into the Democratic offices at the Watergate building. The cover-up led Nixon to resign on August 9, 1974, less than two years after his landslide.'],
      tag: 'Landslide, then scandal',
      qs: [
        { q: 'What happened after Nixon’s 1972 landslide?', c: ['The Watergate scandal led him to resign in August 1974.', 'He served two full terms.', 'He lost the 1976 election to McGovern.', 'He was removed by the Supreme Court.'],
          w: ['Right. The cover-up of the Watergate break-in, revealed partly by his own tapes, forced Nixon to resign before the House could impeach him.', 'He resigned partway through his second term.', 'Nixon could not run again; Gerald Ford lost the 1976 election to Jimmy Carter.', 'The Supreme Court ordered him to turn over the tapes (United States v. Nixon), but Nixon resigned; he was not removed by the Court.'] },
        { q: 'Which group voted in a presidential election for the first time in 1972?', c: ['Citizens aged 18 to 20, under the 26th Amendment', 'Women, under the 19th Amendment', 'Residents of Alaska and Hawaii', 'Residents of Washington, D.C.'],
          w: ['Right. The 26th Amendment was ratified in 1971.', 'Women have voted since 1920.', 'Alaska and Hawaii first voted in 1960.', 'D.C. first voted in 1964, under the 23rd Amendment.'] }],
      src: SRC_NA(1972) + PV_NEW },

    { y: 1980, p: 9, ap: '1970', t: 'The Reagan Revolution', sub: 'Inflation, hostages, and a new conservative majority',
      cands: [
        { k: 'R', n: 'Ronald Reagan', vp: 'George H. W. Bush', pt: 'Republican', c: 'R', ev: 489, pv: 'about 43.9 million (51%)', pl: 'Former governor of California. Cut taxes and government spending, reduce regulation, and build a stronger military against the Soviet Union. Asked voters whether they were better off than four years earlier.' },
        { k: 'C', n: 'Jimmy Carter', vp: 'Walter Mondale', pt: 'Democratic', c: 'D', ev: 49, pv: 'about 35.5 million (41%)', pl: 'The sitting president. Facing high inflation and the Iran hostage crisis. Stressed human rights in foreign policy and energy conservation.' },
        { k: 'A', n: 'John B. Anderson', vp: 'Patrick Lucey', pt: 'Independent', c: 'P', ev: 0, pv: 'about 5.7 million (7%)', pl: 'A moderate Republican congressman from Illinois who left the party to run as an independent.' }],
      res: 'AL:R AK:R AZ:R AR:R CA:R CO:R CT:R DE:R DC:C FL:R GA:C HI:C ID:R IL:R IN:R IA:R KS:R KY:R LA:R ME:R MD:C MA:R MI:R MN:C MS:R MO:R MT:R NE:R NV:R NH:R NJ:R NM:R NY:R NC:R ND:R OH:R OK:R OR:R PA:R RI:C SC:R SD:R TN:R TX:R UT:R VT:R VA:R WA:R WV:C WI:R WY:R',
      leg: '',
      banner: 'Reagan wins 44 states, 489 to 49.',
      pvNote: 'Popular votes are rounded.',
      pred: { type: 'tap', k: 'C', ask: 'Predict: Carter won only 6 states plus D.C. Tap where you think he won.', why: 'Carter won his home state of Georgia, his running mate Mondale’s home state of Minnesota, plus Maryland, West Virginia, Rhode Island, Hawaii, and D.C. Reagan won everywhere else, including the big industrial states.' },
      why: [
        '“Stagflation” (high inflation plus unemployment) hurt Carter: prices rose about 13.5 percent in 1980. Since November 1979, 52 Americans had been held hostage in Iran, and a rescue mission failed in April 1980.',
        'Reagan built a new conservative coalition: economic conservatives who wanted lower taxes, anti-communists, evangelical Christians organized by groups like the Moral Majority, and many white working-class “Reagan Democrats.”',
        'Republicans also won control of the Senate for the first time since the 1950s.',
        'The hostages were released on January 20, 1981, minutes after Reagan was sworn in, after 444 days in captivity.',
        'The election began a conservative era in Period 9: tax cuts, deregulation, and a military buildup (“Reaganomics” and “peace through strength”).'],
      tag: 'Realignment', pic: 'P9-04',
      qs: [
        { q: 'Which problems hurt Carter most in 1980?', c: ['High inflation and the Iran hostage crisis', 'The Watergate scandal', 'The Vietnam War draft', 'The Great Depression'],
          w: ['Right. Rising prices and the hostages in Tehran made Carter look unable to solve the country’s problems.', 'Watergate was Nixon’s scandal; Carter benefited from it in 1976.', 'The draft ended in 1973.', 'The Great Depression was in the 1930s.'] },
        { q: 'Which groups helped build Reagan’s 1980 coalition?', c: ['Evangelical Christians, economic conservatives, and many white working-class Democrats', 'Mostly union leaders and civil rights groups', 'Mostly Northeastern liberals', 'Only voters in the West'],
          w: ['Right. These groups made up the New Right and the “Reagan Democrats.”', 'Most union leaders and civil rights organizations supported Carter.', 'Reagan’s support was broad, but the Northeast was not its center.', 'Reagan won 44 states in every region.'] }],
      src: SRC_NA(1980) + PV_NEW },

    { y: 2000, p: 9, ap: '1990', t: 'Bush v. Gore', sub: 'Florida, recounts, and the Supreme Court',
      cands: [
        { k: 'B', n: 'George W. Bush', vp: 'Dick Cheney', pt: 'Republican', c: 'R', ev: 271, pv: '50,456,002 (47.9%)', pl: 'Governor of Texas. “Compassionate conservatism”: tax cuts, school testing and accountability, and a stronger military.' },
        { k: 'G', n: 'Al Gore', vp: 'Joe Lieberman', pt: 'Democratic', c: 'D', ev: 266, pv: '50,999,897 (48.4%)', pl: 'Vice President under Clinton. Ran on the strong 1990s economy: protect Social Security and Medicare, and protect the environment.' },
        { k: 'N', n: 'Ralph Nader', vp: 'Winona LaDuke', pt: 'Green', c: 'G', ev: 0, pv: '2,882,955 (2.7%)', pl: 'Consumer advocate who said both major parties served big corporations.' }],
      res: 'AL:B AK:B AZ:B AR:B CA:G CO:B CT:G DE:G DC:G2,x1 FL:? GA:B HI:G ID:B IL:G IN:B IA:G KS:B KY:B LA:B ME:G MD:G MA:G MI:G MN:G MS:B MO:B MT:B NE:B NV:B NH:B NJ:G NM:G NY:G NC:B ND:B OH:B OK:B OR:G PA:G RI:G SC:B SD:B TN:B TX:B UT:B VT:G VA:B WA:G WV:B WI:G WY:B',
      leg: '',
      qLabel: 'Too close to call',
      banner: 'Gore 266, Bush 246. Florida’s 25 votes are too close to call!',
      after: { to: 'B', btn: '⚖️ What happened in Florida?', head: 'Five weeks of recounts',
        text: 'Bush led Florida by a few hundred votes out of nearly 6 million. Machine recounts and hand recounts began, with fights over punch-card ballots (“hanging chads”) and a confusing “butterfly ballot.” The Florida Supreme Court ordered a statewide hand recount of certain ballots. On December 12, 2000, the U.S. Supreme Court stopped it in Bush v. Gore, ruling that the recount had no uniform standard. Bush won Florida by 537 votes, and Gore conceded the next day.',
        banner: 'Bush wins, 271 to 266, after the Supreme Court ends the Florida recount.' },
      pvNote: 'Popular votes: Federal Election Commission, Federal Elections 2000. In D.C., one elector cast a blank ballot to protest D.C.’s lack of voting members in Congress.',
      pred: { type: 'mc', ask: 'Predict: which state do you think ended up deciding the 2000 election?',
        c: ['Florida', 'California', 'Texas', 'New York'],
        w: ['Right. Florida’s 25 votes went to Bush by just 537 votes, after five weeks of recounts and court fights.', 'California (54) went clearly to Gore. It was big but not close.', 'Texas (32), Bush’s home state, went clearly to Bush.', 'New York (33) went clearly to Gore.'] },
      why: [
        'Gore won the national popular vote by about 540,000 votes, but Bush won the Electoral College, 271 to 266. It was the fourth time the popular-vote winner lost (after 1824, 1876, and 1888).',
        'Florida decided everything. Its count was so close that state law required a machine recount, and Gore asked for hand recounts in several counties.',
        'In Bush v. Gore (December 12, 2000), the Supreme Court ruled 7 to 2 that the recount’s uneven standards raised equal protection problems, and 5 to 4 to stop the recount. Gore conceded the next day.',
        'Ralph Nader won about 97,000 votes in Florida. Some argue he cost Gore the state; others note that many Nader voters would not have voted for Gore or at all.',
        'Afterward, Congress passed the Help America Vote Act (2002) to replace punch-card machines and improve voting. Since 2000, TV maps have shown Republicans in red and Democrats in blue.'],
      tag: 'The Electoral College tested',
      qs: [
        { q: 'How did the 2000 election finally end?', c: ['The Supreme Court stopped the Florida recount in Bush v. Gore, and Gore conceded.', 'The House of Representatives chose Bush.', 'Gore won a final hand recount.', 'Florida held a new election.'],
          w: ['Right. The December 12 ruling left Bush ahead in Florida by 537 votes.', 'The House never voted; Bush had an electoral majority once Florida was settled.', 'The recount was stopped before it finished.', 'There was no new election.'] },
        { q: 'How could Bush win with fewer popular votes than Gore?', c: ['Electoral votes are won state by state, and Bush won enough states to reach 270.', 'Popular votes from big states are not counted.', 'The Supreme Court added votes for Bush.', 'Gore was not on the ballot in some states.'],
          w: ['Right. In 48 states and D.C., the statewide winner takes all the electors, so a candidate can win the Electoral College while losing the national vote.', 'Every vote was counted toward its state’s result; big states like California simply went heavily for Gore.', 'The Court stopped a recount; it did not add votes.', 'Gore was on the ballot in every state.'] }],
      src: SRC_NA(2000) }
  ];

  /* ---------- parsing ---------- */
  function parseApp(s) { var o = {}; s.split(' ').forEach(function (t) { var m = /^([A-Z]{2})(\d+)$/.exec(t); if (m) o[m[1]] = +m[2]; }); return o; }
  function prep(e) {
    if (e._ok) return e;
    e._ap = parseApp(APP[e.ap]); e._res = {}; e._tot = {}; e._total = 0; e._leg = e.leg ? e.leg.split(' ') : [];
    Object.keys(e._ap).forEach(function (st) { e._total += e._ap[st]; });
    e._maj = Math.floor(e._total / 2) + 1;
    e.res.split(' ').forEach(function (tok) {
      var a = tok.split(':'), st = a[0], o = {};
      a[1].split(',').forEach(function (p) { var m = /^([A-Za-z?]+)(\d*)$/.exec(p); o[m[1]] = m[2] ? +m[2] : e._ap[st]; });
      e._res[st] = o;
      for (var k in o) e._tot[k] = (e._tot[k] || 0) + o[k];
    });
    e._ci = {}; e.cands.forEach(function (c, i) { e._ci[c.k] = i; });
    e.cands.forEach(function (c) { var got = (e._tot[c.k] || 0) + (e.after && e.after.to === c.k ? (e._tot['?'] || 0) : 0); if (got !== c.ev) console.warn('elect ' + e.y + ': ' + c.n + ' has ' + got + ', expected ' + c.ev); });
    e._ok = true; return e;
  }
  function find(y) { for (var i = 0; i < EL.length; i++) if (EL[i].y === +y) return prep(EL[i]); return null; }
  function open(e) { return C().unitOpen('u' + e.p); }
  function list() { return EL.filter(open); }
  function winnerKey(e, st, resolved) {
    var o = e._res[st], sum = {}, best = null, bv = -1;
    for (var k in o) { var q = (resolved && k === '?') ? e.after.to : k; if (q !== 'x') sum[q] = (sum[q] || 0) + o[k]; }
    for (var k2 in sum) if (sum[k2] > bv) { bv = sum[k2]; best = k2; }
    return best;
  }
  function pal(e, k) { if (k === '?' || k === 'x') return ['#c9cce0', '#14162b']; var c = e.cands[e._ci[k]]; return PAL[c.c]; }
  function bgFor(e, k) { if (k === '?') return Q_BG; var p = pal(e, k), tx = TEX[e._ci[k] % TEX.length]; return (tx ? tx + ',' : '') + p[0]; }
  function shortName(c) { return c.n.replace(/ \(did not run\)/, '').split(' ').slice(-1)[0]; }
  function resWords(e, st, resolved) {
    var o = e._res[st], parts = [];
    Object.keys(o).forEach(function (k) {
      var kk = resolved && k === '?' ? e.after.to : k;
      if (kk === 'x') parts.push(o[k] + ' blank ballot');
      else if (kk === '?') parts.push(o[k] + ' ' + (e.qLabel || 'disputed').toLowerCase());
      else parts.push(o[k] + ' for ' + e.cands[e._ci[kk]].n.replace(/ \(did not run\)/, ''));
    });
    return parts.join(', ');
  }

  /* ---------- progress ---------- */
  function rec() { var s = C().store(); s.acts = s.acts || {}; s.acts[ID] = s.acts[ID] || {}; return s.acts[ID]; }
  function setRec(y, k, v) { var r = rec(); r[y] = r[y] || {}; r[y][k] = v; C().save(); }

  /* ---------- CSS ---------- */
  function css() {
    if (document.getElementById('act-elect-css')) return;
    var s = document.createElement('style'); s.id = 'act-elect-css';
    s.textContent = '' +
      '.el-steps{display:flex;gap:6px;margin:4px 0 12px;flex-wrap:wrap}.el-steps span{flex:1;min-width:0;font-size:12.5px;font-weight:800;color:var(--mute);border-top:5px solid var(--line);padding-top:4px;transition:border-color .4s,color .4s}.el-steps span.on{border-color:var(--purple);color:var(--ink)}.el-steps span.done{border-color:var(--green)}' +
      '#el-h:focus{outline:none}.el-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.el-yr{font-size:40px;font-weight:900;line-height:1;color:var(--yellow);font-variant-numeric:tabular-nums}.el-head h2{font-size:22px}.el-head .small{display:block}' +
      '.el-cands{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin:10px 0}' +
      '.el-cand{background:var(--card2);border:1px solid var(--line);border-top:6px solid var(--cc);border-radius:12px;padding:10px 12px;animation:el-up .45s both}.el-cand b{font-size:17px;display:block}.el-cand .el-pt{font-size:13px;font-weight:800;color:var(--cc)}.el-cand p{margin:6px 0 0;font-size:15px;line-height:1.45}.el-cand .el-vp{font-size:13px;color:var(--mute)}' +
      '@keyframes el-up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
      '.el-map{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:3px;max-width:600px;margin:8px auto 4px}' +
      '.el-t{position:relative;aspect-ratio:1;border:1px solid #4a5080;border-radius:6px;background:#2a2e55;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;font-size:clamp(9px,2.4vw,13px);line-height:1.1;transition:background .35s,transform .2s,box-shadow .2s}' +
      '.el-t b{font-weight:800}.el-t i{font-style:normal;font-size:.9em;font-variant-numeric:tabular-nums;opacity:.95}' +
      '.el-t.el-off{background:transparent;border:1px dashed #3d426c;color:#7b81a8;cursor:default}' +
      '.el-t.el-in{animation:el-pop .45s}@keyframes el-pop{0%{transform:scale(.6)}60%{transform:scale(1.12)}100%{transform:scale(1)}}' +
      '.el-t.el-pick{box-shadow:0 0 0 3px var(--yellow);z-index:1}.el-t.el-pick:after{content:"★";position:absolute;top:-2px;right:1px;font-size:.85em;color:var(--yellow);text-shadow:0 0 3px #000}' +
      '.el-t.el-leg:before{content:"🏛";position:absolute;bottom:0;left:1px;font-size:.7em}' +
      '.el-t:focus-visible{outline:3px solid #fff;outline-offset:2px;z-index:2}.el-t.el-sel{outline:3px solid #fff;outline-offset:1px;z-index:2}' +
      'button.el-t:not(.el-off):hover{transform:translateY(-1px);filter:brightness(1.12)}' +
      '.el-tv{background:linear-gradient(180deg,#0c0e24,#161a3c);border:2px solid #353a62;border-radius:14px;padding:10px 14px;margin:8px 0}' +
      '.el-live{display:flex;align-items:center;gap:8px;font-weight:900;letter-spacing:.06em;font-size:13px;text-transform:uppercase;color:#ffd0dc}.el-live i{width:10px;height:10px;border-radius:50%;background:var(--pink);animation:el-blink 1s infinite}.el-live.el-end i{animation:none;background:var(--green)}' +
      '@keyframes el-blink{50%{opacity:.25}}' +
      '.el-row{display:grid;grid-template-columns:minmax(90px,150px) 1fr 52px;align-items:center;gap:8px;margin:6px 0;font-weight:800;font-size:15px}.el-row .el-n{text-align:right;font-size:20px;font-variant-numeric:tabular-nums}' +
      '.el-track{position:relative;height:18px;background:#24284c;border-radius:9px;overflow:visible}.el-track i{display:block;height:100%;border-radius:9px;width:0;transition:width .35s}' +
      '.el-maj{position:absolute;top:-5px;bottom:-5px;width:0;border-left:2px dashed #fff;opacity:.8}' +
      '.el-majlab{font-size:12.5px;color:var(--mute);text-align:right;margin-top:2px}' +
      '.el-tick{min-height:24px;font-size:15px;color:#d6ecff;margin-top:4px}' +
      '.el-ban{font-size:20px;font-weight:900;text-align:center;padding:10px;border-radius:12px;margin:8px 0;background:rgba(245,197,55,.14);border:2px solid var(--yellow);color:#ffe9a8;animation:el-up .5s both}' +
      '.el-legend{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:13px;color:var(--mute);margin:6px 0}.el-legend span{display:inline-flex;align-items:center;gap:5px}.el-legend s{display:inline-block;width:16px;height:16px;border-radius:4px;border:1px solid #666;text-decoration:none}' +
      '.el-src{font-size:12.5px;color:var(--mute);margin-top:8px}' +
      '.el-regs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}' +
      '.el-info{background:#0f1126;border:2px solid var(--blue);border-radius:12px;padding:8px 12px;margin:8px auto;max-width:600px;min-height:44px;font-size:15px}' +
      '.el-why{list-style:none;padding:0;margin:8px 0;display:grid;gap:8px}.el-why li{background:var(--card2);border-left:5px solid var(--purple);border-radius:10px;padding:10px 12px;line-height:1.5;animation:el-slide .45s both}.el-why li[hidden]{display:none}' +
      '@keyframes el-slide{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}' +
      '.el-tag{display:inline-block;background:rgba(166,133,242,.18);border:1px solid var(--purple);color:#e2d6ff;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:800}' +
      '.el-fig{margin:10px auto;max-width:520px}.el-fig img{width:100%;border-radius:10px;display:block}.el-fig figcaption{font-size:14px;color:var(--mute);margin-top:4px}.el-figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}' +
      '.el-hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}' +
      '.el-card{display:flex;flex-direction:column;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;text-decoration:none;color:var(--ink);transition:transform .15s,border-color .15s}.el-card:hover,.el-card:focus-visible{border-color:var(--purple);transform:translateY(-2px)}' +
      '.el-card .el-cy{font-size:26px;font-weight:900;color:var(--yellow)}.el-card .el-ct{font-weight:800;font-size:15px}.el-card .el-cw{font-size:13px;color:var(--mute)}' +
      '.el-mini{display:grid;grid-template-columns:repeat(11,1fr);gap:1.5px;margin:4px 0}.el-mini i{aspect-ratio:1;border-radius:2px}' +
      '.el-done{font-size:12px;font-weight:800;color:var(--goodink);background:var(--goodbg);border-radius:999px;padding:2px 8px;align-self:flex-start}' +
      '.el-table{max-width:600px;margin:6px auto}.el-table summary{cursor:pointer;font-weight:700;padding:6px 0}.el-table table{width:100%}' +
      '@media (max-width:560px){.el-steps span{font-size:10.5px;line-height:1.2}.el-map{margin:8px -12px 4px}.el-pop td,.el-pop th{font-size:13.5px;padding:4px 5px}.el-row{grid-template-columns:78px 1fr 40px;font-size:13px}.el-row .el-n{font-size:16px}.el-yr{font-size:32px}.el-ban{font-size:17px}.el-map{gap:2px}.el-t{border-radius:4px}}' +
      '@media (prefers-reduced-motion:reduce){.el-cand,.el-ban,.el-why li,.el-t.el-in{animation:none}.el-live i{animation:none}.el-t,.el-track i{transition:none}}';
    document.head.appendChild(s);
  }

  /* ---------- shared bits ---------- */
  var timers = [];
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(f, ms) { timers.push(setTimeout(f, ms)); }
  var STEPS = ['Meet the candidates', 'Predict', 'Election night', 'Why it matters', 'Check yourself'];
  function stepBar(n) { return '<div class="el-steps" aria-label="Step ' + (n + 1) + ' of 5: ' + STEPS[n] + '">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? 'done' : i === n ? 'on' : '') + '">' + s + '</span>'; }).join('') + '</div>'; }
  function head(e) { return '<div class="el-head"><div class="el-yr">' + e.y + '</div><div><h2 tabindex="-1" id="el-h">' + E(e.t) + '</h2><span class="small">' + E(e.sub) + ' · Period ' + e.p + '</span></div></div>'; }
  function offLabel(e, st) {
    if (st === 'DC') return 'District of Columbia: no electoral votes until 1964';
    var po = PARTOF[st]; if (po && e.y < po.until) return NAMES[st] + ': part of ' + po.of + ' in ' + e.y;
    return NAMES[st] + ': not a state yet in ' + e.y;
  }
  function mapHTML(e, mode) {   // mode: 'pick' | 'show'
    var h = '<div class="el-map" role="group" aria-label="Tile map of the states in ' + e.y + '. Each square is one state.">';
    Object.keys(TILES).forEach(function (st) {
      var p = TILES[st], pos = 'grid-column:' + (p[0] + 1) + ';grid-row:' + (p[1] + 1);
      if (!e._ap[st]) { h += '<span class="el-t el-off" style="' + pos + '" title="' + E(offLabel(e, st)) + '" aria-label="' + E(offLabel(e, st)) + '" role="img"><b>' + st + '</b></span>'; return; }
      var lg = e._leg.indexOf(st) >= 0;
      h += '<button type="button" class="el-t' + (lg ? ' el-leg' : '') + '" data-st="' + st + '" style="' + pos + '"' + (mode === 'pick' ? ' aria-pressed="false"' : '') + ' aria-label="' + E(NAMES[st] + ', ' + e._ap[st] + ' electoral votes' + (lg ? ', chosen by the legislature' : '')) + '"><b>' + st + '</b><i>' + e._ap[st] + '</i></button>';
    });
    return h + '</div>';
  }
  function legend(e) {
    var h = '<div class="el-legend">';
    e.cands.forEach(function (c) { if (!e._tot[c.k] && !(e.after && e.after.to === c.k)) return; h += '<span><s style="background:' + bgFor(e, c.k) + '"></s>' + E(shortName(c)) + ' (' + E(c.pt.replace(/ \(.*\)/, '')) + ')</span>'; });
    if (e._tot['?']) h += '<span><s style="background:' + Q_BG + '"></s>' + E(e.qLabel || 'Disputed') + '</span>';
    if (e._leg.length) h += '<span>🏛 Legislature chose the electors</span>';
    h += '<span><s style="border:1px dashed #3d426c;background:transparent"></s>Not voting (not a state yet)</span>';
    var dr = e.cands.some(function (c) { return c.c === 'D' || c.c === 'R'; });
    return h + '</div><div class="small" style="text-align:center">' + (dr ? 'Blue = Democrats and red = Republicans, as on TV maps today. ' : '') + 'Each square shows its electoral votes. Tap a state for details.</div>';
  }
  function tableHTML(e, resolved) {
    var rows = Object.keys(e._ap).sort(function (a, b) { return NAMES[a] < NAMES[b] ? -1 : 1; }).map(function (st) {
      return '<tr><td>' + NAMES[st] + '</td><td>' + e._ap[st] + '</td><td>' + E(resWords(e, st, resolved)) + '</td><td>' + (e._leg.indexOf(st) >= 0 ? 'Legislature' : 'Voters') + '</td></tr>';
    }).join('');
    return '<details class="el-table"><summary>📋 Results by state (table)</summary><div style="overflow-x:auto"><table class="sheet"><tr><th>State</th><th>Electoral votes</th><th>Result</th><th>Electors chosen by</th></tr>' + rows + '</table></div></details>';
  }
  function picHTML(id) {
    var p = US.pics && US.pics[id]; if (!p || !p.src) return '';
    return '<figure class="el-fig">' + (p.warn ? '<div class="hint">⚠️ ' + E(p.warn) + '</div>' : '') + '<img src="' + E(p.src) + '" alt="' + E(p.alt || '') + '" loading="lazy"><figcaption>' + E(p.cap || '') + ' <span class="pcred">' + E(p.cred || '') + '</span></figcaption></figure>';
  }
  function closed() { return '<div class="card"><p>Your teacher hasn’t opened this yet.</p><div class="actions"><a class="btn primary" href="#acts">Back to activities</a></div></div>'; }

  /* ---------- hub ---------- */
  function mini(e) {
    prep(e); var cells = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 11; c++) cells.push('<i></i>');
    Object.keys(TILES).forEach(function (st) {
      var p = TILES[st], i = p[1] * 11 + p[0], bg;
      if (!e._ap[st]) bg = 'background:transparent;outline:1px dashed #3d426c;outline-offset:-1px';
      else bg = 'background:' + pal(e, winnerKey(e, st, true))[0];
      cells[i] = '<i style="' + bg + '"></i>';
    });
    return '<div class="el-mini" aria-hidden="true">' + cells.join('') + '</div>';
  }
  function hub() {
    var r = rec(), L = list();
    var intro = 'Pick an election. Meet the candidates, predict the map, then watch the real results come in state by state, like election night on TV. Then find out why the election mattered.';
    var h = '<div class="card"><h2>🗳️ Election night</h2><p class="lead">' + intro + ' ' + C().sayBtn(intro) + '</p></div>';
    if (!L.length) return C().page(['#acts', 'Activities'], h + '<div class="card">' + C().CLOSED_MSG + '</div>');
    var per = {};
    L.forEach(function (e) { (per[e.p] = per[e.p] || []).push(e); });
    Object.keys(per).sort(function (a, b) { return a - b; }).forEach(function (p) {
      var U = C().UNITS[p];
      h += '<div class="sem">' + E(U ? U.name : 'Period ' + p) + '</div><div class="el-hub">';
      per[p].forEach(function (e) {
        prep(e); var w = e.cands.filter(function (c) { return c.ev === Math.max.apply(null, e.cands.map(function (x) { return x.ev; })); })[0];
        var d = r[e.y] && r[e.y].done;
        h += '<a class="el-card" href="#elect/' + e.y + '" aria-label="' + e.y + ': ' + E(e.t) + (d ? ', done' : '') + '"><span class="el-cy">' + e.y + '</span>' + mini(e) + '<span class="el-ct">' + E(e.t) + '</span><span class="el-cw">' + E(w.n) + ' (' + E(w.pt.replace(/ \(.*\)/, '')) + ') wins</span>' + (d ? '<span class="el-done">✓ Done · ' + r[e.y].q + '/2</span>' : '') + '</a>';
      });
      h += '</div>';
    });
    h += '<p class="small" style="margin-top:14px">Electoral votes in every election come from the National Archives’ Electoral College records. Popular votes are rounded, and early ones are estimates.</p>';
    C().page(['#acts', 'Activities'], h);
  }

  /* ---------- one election ---------- */
  var S = null;   // { e, step, picks:{}, mc, qi, right }
  function focusHead() { var h = document.getElementById('el-h'); if (h) try { h.focus({ preventScroll: true }); } catch (x) { h.focus(); } }
  function back() { return ['#elect', 'Election night']; }

  function meet() {
    var e = S.e;
    var intro = e.y + ': ' + e.t + '. Meet the candidates. Read each platform, then make your prediction.';
    var cards = e.cands.map(function (c, i) {
      return '<div class="el-cand" style="--cc:' + PAL[c.c][0] + ';animation-delay:' + (RM() ? 0 : i * 0.12) + 's"><span class="el-pt">' + E(c.pt) + '</span><b>' + E(c.n) + '</b>' + (c.vp ? '<span class="el-vp">Running mate: ' + E(c.vp) + '</span>' : '') + '<p>' + E(c.pl) + '</p></div>';
    }).join('');
    var pr = e.pred, ph;
    if (pr.type === 'tap') {
      var regs = REG.filter(function (g) { return g.s.split(' ').some(function (st) { return e._ap[st]; }); });
      ph = '<p class="qq">' + E(pr.ask) + ' ' + C().sayBtn(pr.ask) + '</p>' +
        '<div class="el-regs" role="group" aria-label="Select a whole region">' + regs.map(function (g) { return '<button type="button" class="chipbtn" data-reg="' + g.k + '">+ ' + g.n + '</button>'; }).join('') + '<button type="button" class="chipbtn" data-reg="clear">Clear</button></div>' +
        mapHTML(e, 'pick') + '<p class="small" style="text-align:center" id="el-count" aria-live="polite">0 states picked</p>' +
        '<div class="actions"><button class="btn primary" id="el-lock" disabled>🔒 Lock in my prediction</button></div>';
    } else {
      ph = '<p class="qq">' + E(pr.ask) + ' ' + C().sayBtn(pr.ask) + '</p><div class="choices">' + pr.c.map(function (t, i) { return '<button type="button" class="choice" data-mc="' + i + '"><b>' + 'ABCD'[i] + '</b><span>' + E(t) + '</span></button>'; }).join('') + '</div>' +
        '<div class="actions"><button class="btn primary" id="el-lock" disabled>🔒 Lock in my prediction</button></div>' + mapHTML(e, 'show');
    }
    C().page(back(), '<div class="card">' + stepBar(1) + head(e) + '<p class="lead">' + E('Meet the candidates. Read each platform, then make your prediction.') + ' ' + C().sayBtn(intro + ' ' + e.cands.map(function (c) { return c.n + ', ' + c.pt + '. ' + c.pl; }).join(' ')) + '</p><div class="el-cands">' + cards + '</div></div>' +
      '<div class="card"><h3 class="ch">🔮 Your prediction</h3>' + ph + '<div class="el-info" id="el-info" aria-live="polite">' + (pr.type === 'tap' ? 'Tap a state to pick it. Tap it again to unpick it.' : 'The map shows the states that voted in ' + e.y + '. Tap a state to see its electoral votes.') + '</div><div class="el-src">' + E(e.src) + '</div></div>');
    focusHead();
    var app = document.getElementById('app'), lock = document.getElementById('el-lock');
    S.picks = {}; S.mc = null;
    function count() { var n = Object.keys(S.picks).length; var c = document.getElementById('el-count'); if (c) c.textContent = n + (n === 1 ? ' state' : ' states') + ' picked'; lock.disabled = !n; }
    function toggle(st, on) { var b = app.querySelector('.el-t[data-st="' + st + '"]'); if (!b) return; if (on === undefined) on = !S.picks[st]; if (on) S.picks[st] = 1; else delete S.picks[st]; b.classList.toggle('el-pick', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    app.querySelectorAll('button.el-t').forEach(function (b) {
      b.addEventListener('click', function () {
        var st = b.getAttribute('data-st');
        if (pr.type === 'tap') { toggle(st); count(); document.getElementById('el-info').textContent = NAMES[st] + ' (' + e._ap[st] + ' electoral votes) ' + (S.picks[st] ? 'picked ★' : 'unpicked'); }
        else document.getElementById('el-info').textContent = NAMES[st] + ': ' + e._ap[st] + ' electoral votes' + (e._leg.indexOf(st) >= 0 ? '. The state legislature chose the electors.' : '.');
      });
    });
    app.querySelectorAll('[data-reg]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-reg');
        if (k === 'clear') { Object.keys(S.picks).forEach(function (st) { toggle(st, false); }); count(); return; }
        var g = REG.filter(function (x) { return x.k === k; })[0], sts = g.s.split(' ').filter(function (st) { return e._ap[st]; });
        var all = sts.every(function (st) { return S.picks[st]; });
        sts.forEach(function (st) { toggle(st, !all); }); count();
        document.getElementById('el-info').textContent = (all ? 'Unpicked the ' : 'Picked the ') + g.n + ' (' + sts.length + ' states).';
      });
    });
    app.querySelectorAll('[data-mc]').forEach(function (b) {
      b.addEventListener('click', function () {
        app.querySelectorAll('[data-mc]').forEach(function (x) { x.classList.remove('picked'); x.setAttribute('aria-pressed', 'false'); });
        b.classList.add('picked'); b.setAttribute('aria-pressed', 'true'); S.mc = +b.getAttribute('data-mc'); lock.disabled = false;
      });
    });
    lock.addEventListener('click', function () { S.step = 2; night(); });
  }

  function predFeedback() {
    var e = S.e, pr = e.pred;
    if (pr.type === 'tap') {
      var K = pr.k, won = Object.keys(e._ap).filter(function (st) { return winnerKey(e, st, true) === K; });
      var picked = Object.keys(S.picks), hit = picked.filter(function (st) { return won.indexOf(st) >= 0; }), miss = won.filter(function (st) { return !S.picks[st]; }), wrong = picked.filter(function (st) { return won.indexOf(st) < 0; });
      var total = Object.keys(e._ap).length, okCount = total - miss.length - wrong.length, nm = shortName(e.cands[e._ci[K]]);
      var good = okCount / total >= 0.8;
      setRec(e.y, 'pred', okCount + '/' + total);
      var txt = 'You called ' + okCount + ' of ' + total + ' states correctly. You picked ' + hit.length + ' of ' + nm + '’s ' + won.length + ' states' + (wrong.length ? ', plus ' + wrong.length + ' that went another way (' + wrong.map(function (s) { return NAMES[s]; }).join(', ') + ')' : '') + '.' + (miss.length ? ' You missed: ' + miss.map(function (s) { return NAMES[s]; }).join(', ') + '.' : '');
      return '<div class="msg ' + (good ? 'good' : 'info') + '"><b>' + (good ? '🎯 Great prediction! ' : '🔮 Your prediction: ') + '</b>' + E(txt) + ' Your picks have a ★.<div class="rightans">' + E(pr.why) + ' ' + C().sayBtn(txt + ' ' + pr.why) + '</div></div>';
    }
    var ok = S.mc === 0; setRec(e.y, 'pred', ok ? '1/1' : '0/1');
    var why = R(pr.w[S.mc]), right = ok ? '' : '<div class="rightans"><b>The answer: ' + E(pr.c[0]) + '.</b> ' + E(R(pr.w[0])) + '</div>';
    return '<div class="msg ' + (ok ? 'good' : 'bad') + '"><b>' + (ok ? '🎯 You called it! ' : '🔮 Not this time. ') + '</b>You predicted: ' + E(pr.c[S.mc]) + '. ' + E(why) + right + ' ' + C().sayBtn((ok ? 'You called it. ' : 'Not this time. ') + why + (ok ? '' : ' The answer: ' + pr.c[0] + '. ' + R(pr.w[0]))) + '</div>';
  }

  function night() {
    var e = S.e, keys = e.cands.filter(function (c) { return e._tot[c.k] || (e.after && e.after.to === c.k); }).map(function (c) { return c.k; });
    if (e._tot['?']) keys.push('?');
    var unit = e.unit === 'electors' ? 'electors' : 'electoral votes';
    var rows = keys.map(function (k) {
      var nm = k === '?' ? (e.qLabel || 'Disputed') : shortName(e.cands[e._ci[k]]);
      var col = k === '?' ? Q_BG : bgFor(e, k);
      return '<div class="el-row"><span>' + E(nm) + '</span><div class="el-track"><i id="el-bar-' + (k === '?' ? 'Q' : k) + '" style="background:' + col + '"></i><span class="el-maj" style="left:' + (100 * e._maj / e._total) + '%"></span></div><span class="el-n" id="el-n-' + (k === '?' ? 'Q' : k) + '">0</span></div>';
    }).join('');
    var tv = '<div class="el-tv" role="region" aria-label="Electoral vote tally"><div class="el-live" id="el-live"><i></i><span id="el-livetxt">Live · Election night ' + e.y + '</span></div>' + rows +
      '<div class="el-majlab">Dashed line: ' + e._maj + ' ' + unit + ' needed to win (a majority of ' + e._total + ')</div><div class="el-tick" id="el-tick" aria-hidden="true"></div></div>';
    C().page(back(), '<div class="card">' + stepBar(2) + head(e) + tv + mapHTML(e, 'show') + legend(e) +
      '<div class="el-info" id="el-info" aria-live="polite">Results are coming in…</div><div id="el-end"></div>' +
      '<div class="actions" id="el-acts"><button class="btn" id="el-skip">⏩ Skip to the final results</button></div>' +
      '<div class="el-src">' + E(e.src) + '</div></div>');
    focusHead();
    var app = document.getElementById('app');
    Object.keys(S.picks || {}).forEach(function (st) { var b = app.querySelector('.el-t[data-st="' + st + '"]'); if (b) b.classList.add('el-pick'); });
    var tally = {}; keys.forEach(function (k) { tally[k] = 0; });
    function paint(st, resolved) {
      var b = app.querySelector('.el-t[data-st="' + st + '"]'), o = e._res[st], ks = Object.keys(o);
      if (resolved) { var m = {}; ks.forEach(function (k) { var q = k === '?' ? e.after.to : k; m[q] = (m[q] || 0) + o[k]; }); o = m; ks = Object.keys(o); }
      ks = ks.filter(function (k) { return k !== 'x'; }).sort(function (a, b2) { return o[b2] - o[a]; });
      if (ks.length === 1) b.style.background = bgFor(e, ks[0]);
      else { var tot = 0, acc = 0, stops = []; ks.forEach(function (k) { tot += o[k]; }); ks.forEach(function (k) { var p0 = 100 * acc / tot; acc += o[k]; stops.push(pal(e, k)[0] + ' ' + p0 + '% ' + (100 * acc / tot) + '%'); }); b.style.background = 'linear-gradient(90deg,' + stops.join(',') + ')'; }
      var top = ks[0]; b.style.color = pal(e, top)[1];
      b.querySelector('i').textContent = ks.length > 1 ? ks.map(function (k) { return o[k]; }).join('·') : (top === '?' ? '?' : e._ap[st]);
      b.setAttribute('aria-label', NAMES[st] + ', ' + e._ap[st] + ' electoral votes: ' + resWords(e, st, resolved) + (e._leg.indexOf(st) >= 0 ? '. Chosen by the legislature' : '') + (b.classList.contains('el-pick') ? '. You picked this state' : ''));
      if (!RM()) { b.classList.remove('el-in'); void b.offsetWidth; b.classList.add('el-in'); }
    }
    function bars() {
      keys.forEach(function (k) { var id = k === '?' ? 'Q' : k; document.getElementById('el-bar-' + id).style.width = (100 * tally[k] / e._total) + '%'; document.getElementById('el-n-' + id).textContent = tally[k]; });
    }
    var order = Object.keys(e._res).sort(function (a, b) {
      var qa = e._res[a]['?'] ? 1 : 0, qb = e._res[b]['?'] ? 1 : 0; if (qa !== qb) return qa - qb;
      return TILES[b][0] - TILES[a][0] || TILES[a][1] - TILES[b][1];
    });
    var i = 0, done = false, step = Math.max(110, Math.min(260, 7000 / order.length));
    function land(st) { var o = e._res[st]; for (var k in o) if (k !== 'x') tally[k] += o[k]; paint(st, false); }
    function next() {
      if (done) return;
      if (i >= order.length) return finish();
      var st = order[i++]; land(st); bars();
      var t = document.getElementById('el-tick'); if (t) t.textContent = '📺 ' + NAMES[st] + ': ' + resWords(e, st, false);
      later(next, step);
    }
    function finish() {
      if (done) return; done = true; clearTimers();
      while (i < order.length) land(order[i++]);
      bars();
      var lv = document.getElementById('el-live'); lv.classList.add('el-end'); document.getElementById('el-livetxt').textContent = 'Final results · ' + e.y;
      document.getElementById('el-tick').textContent = '';
      document.getElementById('el-info').textContent = 'Tap any state to see its result.';
      var end = document.getElementById('el-end');
      end.innerHTML = '<div class="el-ban" role="status">' + E(e.banner) + '</div>' + (e.tallyNote ? '<p class="small">' + E(e.tallyNote) + '</p>' : '') + (e.pvNote ? '<p class="small">' + E(e.pvNote) + '</p>' : '') + popTable(e) + predFeedback() + tableHTML(e, false);
      var acts = document.getElementById('el-acts');
      if (e.after) {
        acts.innerHTML = '<button class="btn primary" id="el-after">' + E(e.after.btn) + '</button>';
        document.getElementById('el-after').addEventListener('click', resolve);
      } else nextBtn();
    }
    function nextBtn() {
      var acts = document.getElementById('el-acts');
      acts.innerHTML = '<button class="btn primary" id="el-go">Next: why it matters →</button><button class="btn" id="el-replay">↺ Watch again</button>';
      document.getElementById('el-go').addEventListener('click', function () { S.step = 3; whyStep(); });
      document.getElementById('el-replay').addEventListener('click', function () { clearTimers(); night(); });
    }
    function resolve() {
      var qs = order.filter(function (st) { return e._res[st]['?']; }), j = 0;
      var box = document.createElement('div'); box.className = 'msg info'; box.innerHTML = '<b>' + E(e.after.head) + '.</b> ' + E(e.after.text) + ' ' + C().sayBtn(e.after.head + '. ' + e.after.text);
      var end = document.getElementById('el-end'); end.insertBefore(box, end.firstChild.nextSibling);
      document.getElementById('el-acts').innerHTML = '';
      function one() {
        if (j >= qs.length) {
          var ban = document.createElement('div'); ban.className = 'el-ban'; ban.setAttribute('role', 'status'); ban.textContent = e.after.banner; end.insertBefore(ban, box.nextSibling);
          var tb = end.querySelector('.el-table'); if (tb) tb.outerHTML = tableHTML(e, true);
          nextBtn(); return;
        }
        var st = qs[j++], q = e._res[st]['?']; tally['?'] -= q; tally[e.after.to] += q; paint(st, true); bars();
        document.getElementById('el-info').textContent = NAMES[st] + ': ' + q + ' to ' + e.cands[e._ci[e.after.to]].n;
        if (RM()) one(); else later(one, 700);
      }
      if (RM()) one(); else later(one, 400);
    }
    app.querySelectorAll('button.el-t').forEach(function (b) {
      b.addEventListener('click', function () {
        var st = b.getAttribute('data-st'), info = document.getElementById('el-info');
        app.querySelectorAll('.el-t.el-sel').forEach(function (x) { x.classList.remove('el-sel'); }); b.classList.add('el-sel');
        info.textContent = b.getAttribute('aria-label') + '.';
      });
    });
    document.getElementById('el-skip').addEventListener('click', finish);
    if (RM()) finish(); else later(next, 500);
  }
  function popTable(e) {
    return '<div style="overflow-x:auto"><table class="sheet el-pop" style="max-width:600px;margin:8px auto"><tr><th>Candidate</th><th>Electoral votes</th><th>Popular vote</th></tr>' + e.cands.map(function (c) {
      return '<tr><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + PAL[c.c][0] + ';margin-right:6px"></span>' + E(c.n) + '<br><span class="small">' + E(c.pt) + '</span></td><td>' + c.ev + '</td><td>' + E(c.pv) + '</td></tr>';
    }).join('') + '</table></div>';
  }

  function whyStep() {
    var e = S.e, pts = e.why;
    var pics = (e.pic ? picHTML(e.pic) : '') + (e.pic2 ? picHTML(e.pic2) : '');
    C().page(back(), '<div class="card">' + stepBar(3) + head(e) + '<p><span class="el-tag">' + E(e.tag) + '</span></p>' +
      '<p class="lead">Why did this election matter? ' + C().sayBtn(pts.join(' '), 'Read all') + '</p>' +
      '<ol class="el-why" id="el-why">' + pts.map(function (t, i) { return '<li' + (i ? ' hidden' : '') + '>' + E(t) + ' ' + C().sayBtn(t) + '</li>'; }).join('') + '</ol>' +
      '<div class="actions" id="el-wacts"><button class="btn primary" id="el-more">Next point (1 of ' + pts.length + ') →</button><button class="btn ghost" id="el-all">Show all</button></div>' +
      (pics ? '<div class="el-figs">' + pics + '</div>' : '') + '</div>');
    focusHead();
    var shown = 1, list = document.getElementById('el-why').children;
    function upd() {
      if (shown >= pts.length) {
        document.getElementById('el-wacts').innerHTML = '<button class="btn primary" id="el-quiz">Check yourself: 2 questions →</button><button class="btn" id="el-back">← Back to the map</button>';
        document.getElementById('el-quiz').addEventListener('click', function () { S.step = 4; S.qi = 0; S.right = 0; S.order = e.qs.map(function (q) { return C().shuffle(q.c.map(function (_, j) { return j; })); }); quiz(); });
        document.getElementById('el-back').addEventListener('click', function () { S.step = 2; night(); });
      } else document.getElementById('el-more').textContent = 'Next point (' + shown + ' of ' + pts.length + ') →';
    }
    document.getElementById('el-more').addEventListener('click', function () { list[shown].hidden = false; shown++; upd(); var b = list[shown - 1]; if (b) { b.setAttribute('tabindex', '-1'); b.focus(); } });
    document.getElementById('el-all').addEventListener('click', function () { for (var i = 0; i < list.length; i++) list[i].hidden = false; shown = pts.length; upd(); });
    upd();
  }

  function quiz() {
    var e = S.e, q = e.qs[S.qi], ord = S.order[S.qi];
    C().page(back(), '<div class="card">' + stepBar(4) + head(e) + '<div class="qtop"><span>Question ' + (S.qi + 1) + ' of 2</span><span>' + S.right + ' right so far</span></div><div class="bar"><i style="width:' + (50 * S.qi) + '%"></i></div>' +
      '<p class="qq">' + E(q.q) + ' ' + C().sayBtn(q.q + ' ' + ord.map(function (j, n) { return 'ABCD'[n] + '. ' + q.c[j]; }).join('. ')) + '</p><div class="choices">' +
      ord.map(function (j, n) { return '<button type="button" class="choice" data-j="' + j + '"><b>' + 'ABCD'[n] + '</b><span>' + E(q.c[j]) + '</span></button>'; }).join('') + '</div><div id="el-fb" aria-live="polite"></div><div class="actions" id="el-qacts"></div></div>');
    focusHead();
    var app = document.getElementById('app');
    app.querySelectorAll('[data-j]').forEach(function (b) {
      b.addEventListener('click', function () {
        var j = +b.getAttribute('data-j'), ok = j === 0;
        app.querySelectorAll('[data-j]').forEach(function (x) { x.disabled = true; var jj = +x.getAttribute('data-j'); if (jj === 0) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); else x.classList.add('dim'); });
        if (ok) S.right++;
        var t = (ok ? 'Correct! ' : 'Not quite. ') + R(q.w[j]) + (ok ? '' : ' The answer: ' + q.c[0] + '. ' + R(q.w[0]));
        document.getElementById('el-fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '"><b>' + (ok ? '✅ Correct! ' : '❌ Not quite. ') + '</b>' + E(R(q.w[j])) + (ok ? '' : '<div class="rightans"><b>The answer: ' + E(q.c[0]) + '.</b> ' + E(R(q.w[0])) + '</div>') + ' ' + C().sayBtn(t) + '</div>';
        var last = S.qi === 1;
        document.getElementById('el-qacts').innerHTML = '<button class="btn primary" id="el-qn">' + (last ? 'See my results →' : 'Next question →') + '</button>';
        var n = document.getElementById('el-qn'); n.focus();
        n.addEventListener('click', function () { if (last) finishAll(); else { S.qi++; quiz(); } });
      });
    });
  }

  function finishAll() {
    var e = S.e, L = list(), idx = L.indexOf(e), nx = L[idx + 1], r = rec();
    var best = r[e.y] && r[e.y].done ? Math.max(r[e.y].q || 0, S.right) : S.right;
    setRec(e.y, 'q', best); setRec(e.y, 'done', 1);
    if (S.right === 2) C().confetti();
    var msg = S.right === 2 ? 'Both right! You understand why ' + e.y + ' mattered.' : S.right === 1 ? 'One of two. Read the explanations again, then try another election.' : 'Keep going: watch the results again and re-read why it mattered.';
    C().page(back(), '<div class="card">' + stepBar(4) + head(e) + '<div class="score"><div class="big">' + S.right + ' / 2</div><p>' + E(msg) + ' ' + C().sayBtn(msg) + '</p></div>' +
      '<div class="actions">' + (nx ? '<a class="btn primary" href="#elect/' + nx.y + '">Next election: ' + nx.y + ' →</a>' : '<a class="btn primary" href="#elect">All elections</a>') +
      '<a class="btn" href="#elect/' + e.y + '">↺ Try ' + e.y + ' again</a>' + (nx ? '<a class="btn ghost" href="#elect">All elections</a>' : '') + '<a class="btn ghost" href="#acts">Back to activities</a></div></div>');
    focusHead();
  }

  function route(rest) {
    css(); clearTimers(); if (C().stopTalk) C().stopTalk();
    if (window.ASLF && !window.ASLF.show(ID)) return C().page(['#acts', 'Activities'], closed());
    var y = rest && rest[0], e = y ? find(y) : null;
    if (!e || !open(e)) return hub();
    S = { e: e, step: 0, picks: {}, mc: null }; meet();
  }
  window.addEventListener('hashchange', function () { if (!/^#elect(\/|$)/.test(location.hash)) clearTimers(); });

  US.ACTS[ID] = { icon: '🗳️', name: 'Election night', sub: 'Predict the map, watch the results come in state by state, then learn why it mattered', units: [4, 5, 6, 7, 8, 9],
    route: route,
    unitLinks: function (u) {
      return EL.filter(function (e) { return e.p === u; }).map(function (e) { return { href: '#elect/' + e.y, icon: '🗳️', name: 'Election night: ' + e.y, sub: e.t }; });
    },
    _data: EL, _prep: prep };
})();
