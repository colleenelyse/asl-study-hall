/* AP Gov class games, set 2 (2026-12-11, Colleen: "New games first"). Our own scenarios and wording.
   Party names are made up (🟣 Purple and 🟠 Orange): no real parties. Budget shares are rounded, approximate recent figures (labeled on screen). */
window.GV = window.GV || {};
GV.CG2 = {
  // 🗺️ Draw the Lines: a 5 × 4 state (20 voters, read row by row), 4 districts of 5 voters each. A district goes to the party with 3 or more of its 5 voters.
  // Every goal was checked against all 501 legal maps (how many maps meet it is in the note).
  lines: [
    { m: 'PPOOOPPOOOPPOOOPPPPO', goal: 2, t: 'Draw a FAIR map', d: 'Purple and Orange each have half the voters. Draw a map where each party wins 2 districts.', y: 'A fair map gives each party about the same share of seats as its share of votes: 50% of the votes, 2 of 4 seats. (417 of the 501 legal maps do this.)' },
    { m: 'PPOOOPPOOOPPOOOPPPPO', goal: 3, t: 'Gerrymander for Purple', d: 'Same state, same voters. Now draw a map where Purple wins 3 of the 4 districts.', y: 'Purple wins 75% of the seats with 50% of the votes by CRACKING Orange voters (splitting them so they fall just short in several districts) and PACKING the rest into one district. Only 33 of 501 legal maps do it.' },
    { m: 'OOPOOOPPPOOOPOOOOPOO', goal: 2, t: 'Win with fewer votes', d: 'Purple has only 6 of 20 voters (30%). Draw a map where Purple still wins 2 of the 4 districts.', y: 'With smart lines, 30% of the votes can win 50% of the seats: give Purple exactly 3 voters in two districts and waste none. Just 24 of 501 legal maps manage it. Courts hear cases about unequal district populations (Baker v. Carr) and districts drawn by race (Shaw v. Reno), but in Rucho v. Common Cause (2019) the Supreme Court said partisan gerrymandering is for states and Congress to fix.' },
    { m: 'OOPOOOPPPOOOPOOOOPOO', goal: 1, t: 'Draw a FAIR map', d: 'Same state: Purple has 30% of the voters. Draw the fair map: Purple wins 1 district, Orange wins 3.', y: '30% of the votes is closest to 1 of 4 seats (25%). Most legal maps (337 of 501) give that result.' },
    { m: 'PPOPPOPPOPPOPPOOOOPP', goal: 4, t: 'Shut Orange out', d: 'Purple has 12 of 20 voters (60%). Draw a map where Purple wins ALL 4 districts.', y: 'Purple needs exactly 3 voters in every district: CRACK Orange so it is a loser everywhere. With 60% of the votes Purple takes 100% of the seats. Only 16 of 501 legal maps do it.' },
    { m: 'PPOPPOPPOPPOPPOOOOPP', goal: 2, t: 'Pack Purple', d: 'Same state, Purple still has 60%. Now draw a map where Orange (40%) wins 2 of the 4 districts.', y: 'PACK Purple voters into two districts (5 of 5 and 4 of 5 Purple) so their extra votes are wasted, and Orange wins the other two. 28 of 501 legal maps do it.' }
  ],
  linesRules: 'A legal map: 4 districts, exactly 5 voters each, and every district must be connected (squares touching side to side, not just at corners). Equal populations are required by “one person, one vote,” which followed Baker v. Carr, and districts drawn mainly by race can be challenged (Shaw v. Reno).',
  // 📊 Poll Lab: { t: topic, truth: the real share who agree (made up), w: [neutral wording, wording that pushes up, wording that pushes down], hall: how far the school-hallway sample is off, rally: [which rally, how far off] }
  poll: [
    { t: 'Should the school day start later?', truth: 58, w: ['Do you support or oppose starting the school day one hour later?', 'Don’t you agree that tired students deserve a later start to the school day?', 'Should schools give up after-school time to start the day later?'], hall: 25, rally: ['a rally for later start times', 18] },
    { t: 'Should the city build a new park downtown?', truth: 47, w: ['Do you support or oppose building a new park downtown?', 'Would you like a beautiful new park where families can play downtown?', 'Should the city spend millions of your tax dollars on a new park?'], hall: 10, rally: ['a rally for the park', 20] },
    { t: 'Should the state raise the gas tax to fix roads?', truth: 41, w: ['Do you support or oppose raising the gas tax by 10 cents to pay for road repairs?', 'Should we fix our dangerous, crumbling roads with a small gas tax?', 'Should the state make you pay more at the pump with a higher gas tax?'], hall: -6, rally: ['a rally against higher taxes', -22] },
    { t: 'Should voting be allowed by text message?', truth: 36, w: ['Do you support or oppose letting people vote by text message?', 'Should voting be as easy as sending a text?', 'Should we risk election security by letting people vote by text?'], hall: 30, rally: ['a rally for online voting', 25] },
    { t: 'Should the town ban leaf blowers in summer?', truth: 52, w: ['Do you support or oppose banning gas leaf blowers in the summer?', 'Should the town stop noisy, polluting leaf blowers in summer?', 'Should the town tell homeowners how they can take care of their own yards?'], hall: -4, rally: ['a rally of landscaping workers', -24] },
    { t: 'Should the state add a required civics class?', truth: 64, w: ['Do you support or oppose requiring a civics class to graduate?', 'Should every student learn how our democracy works before graduating?', 'Should the state force students to take yet another required class?'], hall: -18, rally: ['a rally for civics education', 16] }
  ],
  pollMethods: [['r', '🎲 A random sample of adults (everyone has an equal chance)'], ['o', '💻 An online poll anyone can click'], ['h', '🏫 Students in your school hallway'], ['y', '📣 People at a rally']],
  pollSizes: [[50, '50 people (±14 points)'], [400, '400 people (±5 points)'], [1500, '1,500 people (±2.5 points)']],
  pollWords: [['n', '⚖️ Neutral wording'], ['u', '👍 Wording that pushes people to agree'], ['d', '👎 Wording that pushes people to disagree']],
  // 💵 Budget Battle: [program, kind (m mandatory, d discretionary, i interest), approximate share of federal spending, size (t tiny < 2%, m 2–10%, h > 10%), a fact]
  budget: [
    ['Social Security', 'm', 21, 'h', 'Social Security is the single largest program. Its benefits are set by law, so they are paid automatically: mandatory spending (an entitlement).'],
    ['Medicare (health care for people 65 and older)', 'm', 13, 'h', 'Medicare is an entitlement: anyone who qualifies gets it, so the cost isn’t voted on each year.'],
    ['Medicaid (health care for low-income people)', 'm', 9, 'm', 'Medicaid is mandatory spending shared with the states, which run the program (cooperative federalism).'],
    ['National defense (the military)', 'd', 13, 'h', 'Defense is the largest part of DISCRETIONARY spending: Congress decides the amount every year in appropriations bills.'],
    ['Interest on the national debt', 'i', 13, 'h', 'Interest must be paid on money the government has borrowed. It has grown quickly as the debt and interest rates rose.'],
    ['Foreign aid', 'd', 1, 't', 'Many people guess foreign aid is a huge share of the budget. It’s about 1%, so cutting it can’t balance the budget.'],
    ['NASA (space exploration)', 'd', 0.4, 't', 'NASA gets less than half of one percent of federal spending, and it’s discretionary.'],
    ['Food assistance (SNAP)', 'm', 1.5, 't', 'SNAP is mandatory: anyone who qualifies gets benefits, so spending rises automatically in a recession.'],
    ['Federal retirement and disability for civilian and military workers', 'm', 3, 'm', 'Pensions promised to federal workers and veterans are mandatory: they are set by law.'],
    ['National parks', 'd', 0.05, 't', 'The National Park Service gets less than one tenth of one percent. Congress sets it each year (discretionary).'],
    ['Unemployment insurance', 'm', 0.5, 't', 'Unemployment benefits are mandatory and grow automatically when many people lose jobs, which helps steady the economy.']
  ],
  budgetKinds: [['m', '📌 Mandatory: set by existing law'], ['d', '🗳️ Discretionary: Congress decides each year'], ['i', '💳 Interest on the debt: must be paid']],
  budgetSizes: [['t', '🤏 Tiny: under 2%'], ['m', '📦 Medium: 2% to 10%'], ['h', '🐘 Huge: over 10%']],
  // 🔺 Iron Triangle: { i: issue, g: interest group, c: congressional committee, a: agency }
  triangle: [
    { i: 'Farm subsidies (payments to farmers)', g: 'Farmers’ and ranchers’ groups', c: 'House and Senate Agriculture Committees', a: 'Department of Agriculture' },
    { i: 'Veterans’ health care', g: 'Veterans’ organizations', c: 'Veterans’ Affairs Committees', a: 'Department of Veterans Affairs' },
    { i: 'Buying new fighter jets', g: 'Defense contractors', c: 'Armed Services Committees', a: 'Department of Defense' },
    { i: 'Building highways', g: 'Road builders and trucking companies', c: 'Transportation and Infrastructure Committee', a: 'Department of Transportation' },
    { i: 'Approving new medicines', g: 'Drug companies', c: 'Health committees (like Energy and Commerce)', a: 'Food and Drug Administration (FDA)' },
    { i: 'Airline safety rules', g: 'Airlines and pilots’ unions', c: 'Aviation and transportation committees', a: 'Federal Aviation Administration (FAA)' },
    { i: 'Funding public schools', g: 'Teachers’ unions and school groups', c: 'Education committees', a: 'Department of Education (and the agencies that run its programs)' },
    { i: 'Rules for power plant pollution', g: 'Energy companies and environmental groups', c: 'Energy and environment committees', a: 'Environmental Protection Agency (EPA)' }
  ],
  triangleWhy: 'An iron triangle links an interest group, a congressional committee, and an agency. The group gives the committee members election support, the committee gives the agency money and friendly oversight, and the agency writes rules that help the group.',
  // 🧱 Rights Map: Bill of Rights protections. [name, amendment, applies to the states?, what to know]
  rights: [
    ['Freedom of speech', 1, true, 'Applies to the states since 1925, through the 14th Amendment’s due process clause.'],
    ['No official state religion', 1, true, 'Applies to the states (1947). Engel v. Vitale (1962) used it to strike down school-sponsored prayer.'],
    ['Free exercise of religion', 1, true, 'Applies to the states (1940). Wisconsin v. Yoder (1972) protected Amish families’ free exercise.'],
    ['Freedom of the press', 1, true, 'Applies to the states since 1931. New York Times v. U.S. (1971) set a heavy burden for prior restraint.'],
    ['Keep and bear arms', 2, true, 'Applied to the states in McDonald v. Chicago (2010), a required case.'],
    ['No soldiers housed in homes', 3, false, 'NOT applied to the states. It almost never comes up in court.'],
    ['No unreasonable searches', 4, true, 'Applies to the states; illegally found evidence is excluded from state trials (1961).'],
    ['No forced self-incrimination', 5, true, 'Applies to the states since 1964.'],
    ['Grand jury for serious crimes', 5, false, 'NOT applied to the states: states may charge people without a grand jury.'],
    ['Right to a lawyer', 6, true, 'Applied to the states in Gideon v. Wainwright (1963), a required case.'],
    ['Jury trial in criminal cases', 6, true, 'Applies to the states since 1968.'],
    ['Jury trial in civil lawsuits', 7, false, 'NOT applied to the states: each state decides.'],
    ['No cruel and unusual punishment', 8, true, 'Applies to the states since 1962.'],
    ['No excessive fines', 8, true, 'Applied to the states in 2019, one of the most recent.']
  ],
  rightsWhy: 'Selective incorporation: the Supreme Court has applied most, but not all, of the Bill of Rights to the states one right at a time, through the 14th Amendment’s due process clause.',
  // ⚖️ Federalism Slider: [situation, kind, answer key, why]   kinds: who = whose power; tool = federal money/rules tool; clause = which part of the Constitution
  fed: [
    ['Declaring war', 'who', 'N', 'Declaring war is an enumerated (delegated) power of Congress.'],
    ['Coining money', 'who', 'N', 'Only the national government can coin money (states could under the Articles, which caused chaos).'],
    ['Making treaties with other countries', 'who', 'N', 'Foreign affairs belong to the national government: the President makes treaties with the Senate’s approval.'],
    ['Running elections and setting up local governments', 'who', 'S', 'States run elections and create cities and counties: reserved powers (10th Amendment), though Congress can set some rules for federal elections.'],
    ['Issuing driver’s licenses and marriage licenses', 'who', 'S', 'Licensing is a reserved state power.'],
    ['Collecting taxes', 'who', 'B', 'Both levels can tax: a concurrent power.'],
    ['Setting up courts and borrowing money', 'who', 'B', 'Both national and state governments have their own courts and can borrow: concurrent powers.'],
    ['Punishing someone for an act that was legal when they did it (an ex post facto law)', 'who', 'X', 'The Constitution denies this power to BOTH the national government and the states.'],
    ['Federal money for school lunches that must follow federal nutrition rules', 'tool', 'cat', 'A categorical grant: money for a specific purpose, with strings attached.'],
    ['Federal money for “community development” that states may spend as they choose', 'tool', 'blk', 'A block grant: money for a broad area, and the states decide the details.'],
    ['A federal law that requires states to make polling places accessible but sends no money', 'tool', 'unf', 'An unfunded mandate: a federal requirement with no money to pay for it.'],
    ['Highway money only for states that set the drinking age at 21', 'tool', 'cond', 'Conditions of aid: the national government uses money to get states to follow its policy.'],
    ['Congress regulates trade between the states', 'clause', 'com', 'The commerce clause. United States v. Lopez (1995) set a limit: carrying a gun near a school isn’t commerce.'],
    ['Congress creates a national bank to carry out its money powers', 'clause', 'nap', 'The necessary and proper (elastic) clause, upheld in McCulloch v. Maryland (1819).'],
    ['A state says a power is its own because the Constitution never gave it to Congress', 'clause', 'ten', 'The 10th Amendment reserves powers not delegated to the national government to the states or the people.'],
    ['A federal law wins over a state law that conflicts with it', 'clause', 'sup', 'The supremacy clause (Article VI) makes federal law the supreme law of the land.']
  ],
  fedOpts: {
    who: [['N', '🇺🇸 National (enumerated)'], ['B', '🤝 Both (concurrent)'], ['S', '🏠 State (reserved)'], ['X', '🚫 Neither (denied to both)']],
    tool: [['cat', '🎯 Categorical grant'], ['blk', '🧱 Block grant'], ['unf', '📋 Unfunded mandate'], ['cond', '🔗 Conditions of aid (strings to change a policy)']],
    clause: [['com', '🚚 Commerce clause'], ['nap', '🧩 Necessary and proper clause'], ['ten', '🔟 10th Amendment'], ['sup', '👑 Supremacy clause']]
  },
  fedQ: { who: 'Who has this power?', tool: 'Which federalism tool is this?', clause: 'Which part of the Constitution is this about?' }
};
