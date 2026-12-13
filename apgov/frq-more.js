/* asl.cool/apgov: more free-response questions (2026-12-12). Appended to each unit's frq list so every AP type has about 12.
   Loaded right after u5.js. Appending keeps the old questions' positions (writing-rep keys 'u:i:k' stay the same).
   Scenarios, states, and data are made up; required cases and documents are real. Nonpartisan: no real parties or people today. */
(function () {
  function add(u, list) { GV.U[u].frq = (GV.U[u].frq || []).concat(list); }
  var ARG = function (prompt, docs) {
    return prompt + '<br>In your essay, you must:<br>• Articulate a defensible claim or thesis that responds to the prompt and establishes a line of reasoning.<br>• Support your claim with at least TWO pieces of specific and relevant evidence. One piece must come from one of these documents: ' + docs.map(function (d) { return '<b>' + d + '</b>'; }).join(', ') + '. A second piece can come from another listed document or your own knowledge.<br>• Use reasoning to explain why your evidence supports your claim.<br>• Respond to an opposing or alternative perspective using refutation, concession, or rebuttal.';
  };
  var P = {
    claim: 'A defensible claim that takes one position and sets up a line of reasoning; restating the prompt does not count.',
    ev2: 'A second accurate, relevant piece of evidence (another listed document or outside knowledge) that supports the claim.',
    reason: 'Explains HOW or WHY the evidence supports the claim, not just repeating the evidence.',
    resp: 'Responds to an opposing view with refutation, concession, or rebuttal that is consistent with the claim.'
  };

  /* ===================== UNIT 1 ===================== */
  add(1, [
    { kind: 'concept', title: 'A push for a new amendment',
      setup: 'A national student group wants a constitutional amendment that would let 16-year-olds vote in federal elections. The group collects millions of signatures and holds rallies in many state capitals. A member of Congress introduces the amendment, but supporters admit it has little chance of passing soon. Meanwhile, two cities let 16-year-olds vote in their own local school board elections.',
      parts: [
        { q: '(A) Describe the formal process most often used to amend the Constitution.',
          a: 'An amendment is <b>proposed</b> by a two-thirds vote in both the House and the Senate, then <b>ratified</b> by three-fourths of the states (38 of 50), through their legislatures or state conventions.',
          pts: 'Describes proposal by two-thirds of both houses of Congress AND ratification by three-fourths of the states.' },
        { q: '(B) In the context of the scenario, explain why the amendment has little chance of passing soon.',
          a: 'The amendment process requires <b>supermajorities</b> at two levels, so even a popular idea must win broad support across the country. Signatures and rallies do not count in the formal process: the student group would need two-thirds of Congress and 38 states to agree, and lawmakers from states where most voters oppose it can block it.',
          pts: 'Explains that the supermajority requirements (two-thirds of Congress, three-fourths of the states) make the amendment hard to pass, tied to the scenario.' },
        { q: '(C) Explain how the cities’ actions in the scenario reflect the principle of federalism.',
          a: 'Under <b>federalism</b>, states and their local governments run elections and set many voting rules for their own offices. The cities can let 16-year-olds vote in local school board elections without any change to the U.S. Constitution, which shows how lower levels of government can try new ideas (“laboratories of democracy”) while federal elections stay under a national minimum age of 18 set by the 26th Amendment.',
          pts: 'Explains federalism (states and localities set rules for their own elections, laboratories of democracy) and connects it to the cities’ choice.' }
      ] },
    { kind: 'quant', title: 'Unfunded mandates and state budgets',
      setup: 'The table shows made-up data about one state’s spending to follow federal requirements over 15 years.<table class="dt"><tr><th>Year</th><th>Cost of federal mandates to the state (millions)</th><th>Federal money sent to cover those mandates (millions)</th><th>Uncovered cost (millions)</th></tr><tr><td>2010</td><td>$400</td><td>$300</td><td>$100</td></tr><tr><td>2013</td><td>$480</td><td>$310</td><td>$170</td></tr><tr><td>2016</td><td>$560</td><td>$330</td><td>$230</td></tr><tr><td>2019</td><td>$610</td><td>$360</td><td>$250</td></tr><tr><td>2022</td><td>$700</td><td>$380</td><td>$320</td></tr><tr><td>2025</td><td>$760</td><td>$400</td><td>$360</td></tr></table>',
      parts: [
        { q: '(A) Identify the uncovered cost to the state in 2019.',
          a: '$250 million.',
          pts: '$250 million.' },
        { q: '(B) Describe the trend in the uncovered cost from 2010 to 2025.',
          a: 'The uncovered cost rose every time period shown, from $100 million in 2010 to $360 million in 2025, because the cost of the mandates grew much faster than the federal money sent to pay for them.',
          pts: 'Describes a steady increase in the uncovered cost (from $100 million to $360 million).' },
        { q: '(C) Draw a conclusion about the relationship between the national government and this state, based on the data.',
          a: 'The national government is requiring more of the state without paying for most of the growth, so the state must use more of its own money to follow federal rules. This shifts power toward the national government, which sets policy while the state pays a growing share of the bill.',
          pts: 'A conclusion tied to the data, such as: the national government sets more requirements but pays a shrinking share, so the state carries more of the cost.' },
        { q: '(D) Explain how a state could respond to the trend shown in the table.',
          a: 'The state’s members of Congress could push for laws that limit <b>unfunded mandates</b> or add funding, like the Unfunded Mandates Reform Act of 1995 tried to do. The state could also sue, arguing a mandate goes beyond Congress’s powers or forces the state to carry out federal policy (commandeering), or join with other states to lobby Congress.',
          pts: 'Explains a realistic response (lobbying Congress, a lawsuit, joining other states, pushing to limit unfunded mandates) connected to the data.' }
      ] },
    { kind: 'scotus', title: 'Heart of Atlanta Motel and Lopez',
      setup: 'The Heart of Atlanta Motel was a large motel near two interstate highways in Atlanta, Georgia. About 75 percent of its guests came from other states. The owner refused to rent rooms to Black guests, even after Congress passed the Civil Rights Act of 1964, which banned racial discrimination in hotels and other public places that serve travelers. The owner sued, arguing that Congress had no power to tell a private business whom to serve. In <b>Heart of Atlanta Motel v. United States</b> (1964), the Supreme Court unanimously upheld the law. The Court said that discrimination by businesses serving travelers made it harder for Black Americans to travel between states, so it affected interstate commerce.',
      parts: [
        { q: '(A) Identify the constitutional clause that is common to both <i>Heart of Atlanta Motel v. United States</i> (1964) and <i>United States v. Lopez</i> (1995).',
          a: 'The <b>commerce clause</b> (Article I, Section 8): Congress may regulate commerce among the several states.',
          pts: 'Commerce clause.' },
        { q: '(B) Based on the clause identified in part A, explain why the facts of <i>United States v. Lopez</i> led to a different holding than the facts in <i>Heart of Atlanta Motel v. United States</i>.',
          a: 'In Lopez, a high school student in Texas brought a gun to school and was charged under the federal Gun-Free School Zones Act. The Court ruled 5–4 that having a gun near a school is not economic activity and does not substantially affect interstate commerce, so the law went beyond Congress’s power. In Heart of Atlanta, renting rooms to travelers from other states is economic activity tied directly to interstate travel and trade, so Congress could regulate it. The difference is economic activity connected to interstate commerce (the motel) versus non-economic activity (carrying a gun near a school).',
          pts: 'Describes Lopez’s facts or holding AND explains the difference: economic activity tied to interstate commerce vs non-economic gun possession.' },
        { q: '(C) Explain how the holding in <i>Heart of Atlanta Motel v. United States</i> affected the power of the national government.',
          a: 'The ruling confirmed a broad reading of the commerce clause, so Congress could use it to reach private businesses and protect civil rights across the country, even in states that resisted. This expanded national power relative to the states until cases like Lopez (1995) began to set limits.',
          pts: 'Explains an effect on national power (broad commerce power, enforcing civil rights nationwide, more national power over states).' }
      ] },
    { kind: 'argument', title: 'Is federalism the best way to govern a large, diverse country?',
      setup: ARG('Develop an argument that explains whether dividing power between the national government and the states (federalism) is the best way to govern a large and diverse country.', ['Federalist No. 10', 'Brutus No. 1', 'the Constitution']),
      parts: [
        { q: '(A) Claim or thesis',
          a: 'Model position: Federalism is the best way to govern a large, diverse country, because it lets states fit policies to local needs while the national government protects shared interests and basic rights. (The other position, that a stronger national approach works better, is also acceptable if it is defended well.)',
          pts: P.claim },
        { q: '(B) Evidence 1 (from a listed document)',
          a: 'The <b>Constitution</b> divides power: it lists powers for Congress in Article I, Section 8, makes national law supreme in Article VI, and the <b>10th Amendment</b> reserves other powers to the states or the people. <b>Brutus No. 1</b> warned that one government could not fairly represent people across such a huge country, which is why keeping power in the states matters.',
          pts: 'Accurate, relevant evidence from Federalist No. 10, Brutus No. 1, or the Constitution that supports the claim.' },
        { q: '(C) Evidence 2',
          a: 'States act as “laboratories of democracy”: for example, states set their own minimum wages, and many raised them above the federal level, letting voters in each state choose. At the same time, national power was needed when some states denied rights, as when Congress passed the Civil Rights Act of 1964.',
          pts: P.ev2 },
        { q: '(D) Reasoning',
          a: 'A country with very different regions needs a way for people to govern themselves closer to home, and federalism gives them that, while the supremacy clause and the national government stand behind basic rights. That balance lets the country handle diversity without breaking apart or forcing one rule on everyone.',
          pts: P.reason },
        { q: '(E) Respond to an opposing perspective',
          a: 'Some argue federalism creates unequal rights from state to state, as when some states kept segregation laws. That is a real problem, but the answer was not to abolish federalism: the 14th Amendment, court rulings, and national laws set a floor of rights that every state must meet, while states still decide many other questions.',
          pts: P.resp }
      ] }
  ]);

  /* ===================== UNIT 2 ===================== */
  add(2, [
    { kind: 'concept', title: 'A Supreme Court vacancy',
      setup: 'A Supreme Court justice retires. The president nominates a federal appeals court judge known for interpreting the Constitution by its original meaning. Some senators praise the nominee’s experience; others say the nominee would shift the Court’s rulings for decades. The Senate Judiciary Committee holds several days of hearings before the full Senate votes.',
      parts: [
        { q: '(A) Describe the process for filling a vacancy on the Supreme Court.',
          a: 'The <b>president nominates</b> a person, the Senate Judiciary Committee holds hearings, and the full <b>Senate confirms</b> or rejects the nominee by a majority vote (advice and consent).',
          pts: 'Describes presidential nomination AND Senate confirmation (advice and consent).' },
        { q: '(B) In the context of the scenario, explain why senators pay close attention to the nominee’s views.',
          a: 'Federal judges serve for life during good behavior, so a new justice may shape rulings for decades. Because the justice’s views (like using original meaning) affect how the Court reads the Constitution, senators know the choice can change policy long after the president who made it leaves office.',
          pts: 'Explains that life tenure means a justice affects rulings for decades, tied to the nominee’s judicial philosophy.' },
        { q: '(C) Explain how one other branch could check the Supreme Court after the new justice joins it.',
          a: 'Congress could pass a new law or propose a constitutional amendment to undo a ruling, change the Court’s appellate jurisdiction, or impeach and remove a justice for serious misconduct. The president could decline to strongly enforce a ruling or choose future nominees when other seats open.',
          pts: 'Explains a real check on the Court by Congress or the president (new law, amendment, jurisdiction, impeachment, future appointments, enforcement).' }
      ] },
    { kind: 'quant', title: 'Presidential approval and midterm elections',
      setup: 'The table shows made-up data for six midterm elections: the president’s approval rating just before the election and the change in House seats for the president’s party.<table class="dt"><tr><th>Midterm</th><th>President’s approval rating</th><th>Change in House seats for the president’s party</th></tr><tr><td>Midterm 1</td><td>63%</td><td>+5</td></tr><tr><td>Midterm 2</td><td>57%</td><td>−8</td></tr><tr><td>Midterm 3</td><td>50%</td><td>−20</td></tr><tr><td>Midterm 4</td><td>45%</td><td>−30</td></tr><tr><td>Midterm 5</td><td>41%</td><td>−45</td></tr><tr><td>Midterm 6</td><td>38%</td><td>−60</td></tr></table>',
      parts: [
        { q: '(A) Identify the midterm in which the president’s party gained House seats.',
          a: 'Midterm 1, when the president’s party gained 5 seats (approval 63 percent).',
          pts: 'Midterm 1 (+5 seats).' },
        { q: '(B) Describe the relationship between the president’s approval rating and the change in House seats.',
          a: 'As the approval rating goes down, the president’s party loses more House seats: from a gain of 5 seats at 63 percent approval to a loss of 60 seats at 38 percent.',
          pts: 'Describes a positive relationship: lower approval goes with bigger seat losses.' },
        { q: '(C) Draw a conclusion about how midterm elections serve as a check on the president, based on the data.',
          a: 'Voters appear to use midterm elections to judge the president: when they are unhappy, they elect more members of the other party, which can lead to <b>divided government</b> and make it harder for the president to pass an agenda.',
          pts: 'A conclusion tied to the data, such as: unpopular presidents lose House seats, so midterms let voters check the president, possibly creating divided government.' },
        { q: '(D) Explain how a large loss of House seats could affect the president’s ability to carry out policy.',
          a: 'If the other party wins the House, it controls committees and the floor schedule, so it can block the president’s bills, refuse funding through the power of the purse, and hold oversight hearings. The president may rely more on vetoes and executive orders, which can increase gridlock.',
          pts: 'Explains an effect (lost control of the House, blocked bills, budget fights, oversight, more vetoes or executive orders, gridlock).' }
      ] },
    { kind: 'scotus', title: 'United States v. Nixon and Marbury v. Madison',
      setup: 'In 1972, people connected to President Richard Nixon’s reelection campaign broke into the Democratic National Committee offices at the Watergate building. During the investigation, a special prosecutor learned that the president had recorded conversations in the White House and asked a federal court to order him to turn over the tapes. Nixon refused, claiming executive privilege: the right to keep the president’s private conversations secret. In <b>United States v. Nixon</b> (1974), the Supreme Court ruled 8–0 that executive privilege is not absolute and cannot be used to withhold evidence needed in a criminal trial. Nixon turned over the tapes and resigned about two weeks later.',
      parts: [
        { q: '(A) Identify the power of the Supreme Court that is shared by both <i>United States v. Nixon</i> (1974) and <i>Marbury v. Madison</i> (1803).',
          a: '<b>Judicial review</b>: the power of the courts to decide whether actions of the other branches follow the Constitution.',
          pts: 'Judicial review.' },
        { q: '(B) Based on the power identified in part A, explain how the facts of <i>Marbury v. Madison</i> are similar to the facts of <i>United States v. Nixon</i>.',
          a: 'In Marbury, William Marbury was appointed a justice of the peace at the end of John Adams’s term, but the new administration would not deliver his commission. The Court, led by John Marshall, ruled that part of the Judiciary Act of 1789 was unconstitutional, which established judicial review. In both cases the Court checked another branch: in Marbury it struck down an act of Congress, and in Nixon it ruled that the president had to obey a court order. Both show that the Court decides what the Constitution allows and that no branch is above the law.',
          pts: 'Describes Marbury’s facts or holding AND explains the similarity: in both, the Court used judicial review to check another branch.' },
        { q: '(C) Explain how the decision in <i>United States v. Nixon</i> affected the balance of power among the branches.',
          a: 'The ruling limited the president’s claim of executive privilege, so the executive branch cannot use secrecy to block a criminal investigation. It strengthened the courts and Congress as checks on the presidency, since the tapes helped lead Nixon toward impeachment before he resigned.',
          pts: 'Explains an effect on checks and balances (limits on executive privilege, stronger judicial or congressional checks on the president).' }
      ] },
    { kind: 'scotus', title: 'Miller v. Johnson and Shaw v. Reno',
      setup: 'After the 1990 census, Georgia drew a new map of its congressional districts. Under pressure from the U.S. Justice Department, the state created a third district where most voters were Black. The district stretched about 260 miles, linking Black neighborhoods in different cities. White voters in the district sued, arguing that race was the main reason for its shape. In <b>Miller v. Johnson</b> (1995), the Supreme Court ruled 5–4 that because race was the main factor in drawing the district, it had to pass strict scrutiny, and Georgia’s plan did not.',
      parts: [
        { q: '(A) Identify the constitutional clause that is common to both <i>Miller v. Johnson</i> (1995) and <i>Shaw v. Reno</i> (1993).',
          a: 'The <b>equal protection clause</b> of the 14th Amendment.',
          pts: 'Equal protection clause (14th Amendment).' },
        { q: '(B) Based on the clause identified in part A, explain why the facts of <i>Shaw v. Reno</i> led to a similar holding as the facts in <i>Miller v. Johnson</i>.',
          a: 'In Shaw, North Carolina drew an oddly shaped, snake-like majority-Black congressional district along a highway. The Court ruled that districts drawn mainly on the basis of race must pass strict scrutiny under the equal protection clause. In Miller, Georgia also drew a long district mainly by race, so the Court applied the same test and ruled against it. In both, race was the main reason for the lines, which triggers strict scrutiny.',
          pts: 'Describes Shaw’s facts or holding AND explains the similarity: in both, race was the predominant factor, so strict scrutiny applied.' },
        { q: '(C) Explain how state legislatures could respond to the holding in <i>Miller v. Johnson</i> when they redraw districts after the next census.',
          a: 'Legislatures could draw districts using traditional factors like keeping communities and counties together and making compact shapes, so race is not the main factor. Some states could hand the job to independent redistricting commissions, and lawmakers could document their reasons in case the map is challenged in court.',
          pts: 'Explains a realistic response (use traditional districting principles, independent commissions, avoid race as the predominant factor) tied to the ruling.' }
      ] },
    { kind: 'argument', title: 'Should federal judges practice judicial restraint?',
      setup: ARG('Develop an argument that explains whether federal judges should practice judicial restraint or judicial activism when deciding cases.', ['Federalist No. 78', 'Brutus No. 1', 'the Constitution']),
      parts: [
        { q: '(A) Claim or thesis',
          a: 'Model position: Federal judges should mostly practice judicial restraint, because unelected judges with life tenure should leave policy choices to elected branches unless a law clearly breaks the Constitution. (The other position, that judicial activism is sometimes needed to protect rights, is also acceptable if it is defended well.)',
          pts: P.claim },
        { q: '(B) Evidence 1 (from a listed document)',
          a: 'In <b>Federalist No. 78</b>, Hamilton calls the judiciary the “least dangerous” branch because it has “neither force nor will, but merely judgment.” <b>Brutus No. 1</b> warned that a powerful national judiciary could expand federal power with no one to check it.',
          pts: 'Accurate, relevant evidence from Federalist No. 78, Brutus No. 1, or the Constitution that supports the claim.' },
        { q: '(C) Evidence 2',
          a: 'When courts overturn precedent or strike down laws often, they can be accused of making policy. For example, in <b>United States v. Lopez</b> (1995) the Court limited Congress’s commerce power, and critics on one side called it activism; other rulings, like those expanding rights, drew the same charge from the other side.',
          pts: P.ev2 },
        { q: '(D) Reasoning',
          a: 'Restraint keeps the Court legitimate: judges who are not elected protect democracy best when they defer to the choices voters make through Congress and the states, stepping in only when the Constitution clearly requires it. That keeps policy debates with officials who can be voted out.',
          pts: P.reason },
        { q: '(E) Respond to an opposing perspective',
          a: 'Some argue activism is needed when majorities deny rights, as in <b>Brown v. Board of Education</b> (1954). That is true, but Brown can be seen as enforcing the equal protection clause’s clear promise, not inventing policy, so even a judge who practices restraint can strike down laws that plainly violate the Constitution.',
          pts: P.resp }
      ] },
    { kind: 'argument', title: 'Who should decide when the U.S. uses military force?',
      setup: ARG('Develop an argument that explains whether Congress or the president should have the greater role in deciding when the United States uses military force.', ['Federalist No. 70', 'Federalist No. 51', 'the Constitution']),
      parts: [
        { q: '(A) Claim or thesis',
          a: 'Model position: Congress should have the greater role, because the Constitution gives it the power to declare war and fund the military, and decisions this serious need debate and broad support. (The other position, that the president should have the greater role because of the need for quick action, is also acceptable if it is defended well.)',
          pts: P.claim },
        { q: '(B) Evidence 1 (from a listed document)',
          a: 'The <b>Constitution</b> gives Congress the power to declare war and to raise and support armies (Article I, Section 8), while making the president commander in chief (Article II). In <b>Federalist No. 51</b>, Madison says “ambition must be made to counteract ambition,” so each branch can check the others.',
          pts: 'Accurate, relevant evidence from Federalist No. 70, Federalist No. 51, or the Constitution that supports the claim.' },
        { q: '(C) Evidence 2',
          a: 'Congress has not formally declared war since World War II, yet presidents have sent troops into long conflicts. After the Vietnam War, Congress passed the <b>War Powers Resolution</b> (1973), requiring the president to notify Congress within 48 hours and to end action within 60 days without congressional approval.',
          pts: P.ev2 },
        { q: '(D) Reasoning',
          a: 'Giving Congress the bigger role spreads a life-and-death decision across hundreds of elected members, which forces public debate and makes it more likely the country is united before it fights. That is exactly the kind of check Madison described, so one person cannot take the country to war alone.',
          pts: P.reason },
        { q: '(E) Respond to an opposing perspective',
          a: 'Some argue, like Hamilton in <b>Federalist No. 70</b>, that “energy in the executive” means one president can act with speed and secrecy in an emergency. I concede that a president must be able to respond to a sudden attack, but longer conflicts still need Congress’s approval and funding, which is why the War Powers Resolution sets a time limit.',
          pts: P.resp }
      ] }
  ]);

  /* ===================== UNIT 3 ===================== */
  add(3, [
    { kind: 'concept', title: 'Police and a locked phone',
      setup: 'Police in a made-up city arrest a man for a minor traffic offense. During the arrest, an officer takes his phone, scrolls through his photos and messages without a warrant, and finds evidence of a different crime. At trial, the man’s lawyer asks the judge to keep that evidence out.',
      parts: [
        { q: '(A) Describe the constitutional protection the lawyer would rely on in the scenario.',
          a: 'The <b>4th Amendment</b> protects people against unreasonable searches and seizures and generally requires a warrant based on probable cause.',
          pts: 'Describes the 4th Amendment’s protection against unreasonable searches and seizures (warrants, probable cause).' },
        { q: '(B) In the context of the scenario, explain how the exclusionary rule could affect the trial.',
          a: 'Under the <b>exclusionary rule</b>, evidence gathered in an illegal search cannot be used in court. If the judge rules that searching the phone without a warrant was unreasonable, the evidence found on it would be kept out, and the case for the other crime could fall apart. (The Supreme Court applied this to the states in Mapp v. Ohio, 1961, and ruled in Riley v. California, 2014, that police generally need a warrant to search a phone.)',
          pts: 'Explains that illegally obtained evidence can be excluded, tied to the warrantless phone search.' },
        { q: '(C) Explain why the protection in part A applies to city police, not only to federal officers.',
          a: 'Through <b>selective incorporation</b>, the Supreme Court has used the due process clause of the 14th Amendment to apply most of the Bill of Rights, including the 4th Amendment, to state and local governments. So city police must follow it too.',
          pts: 'Explains selective incorporation through the 14th Amendment’s due process clause.' }
      ] },
    { kind: 'quant', title: 'Women in a state legislature',
      setup: 'The table shows made-up data on the share of seats held by women in one state legislature.<table class="dt"><tr><th>Year</th><th>Women in the state house</th><th>Women in the state senate</th></tr><tr><td>1975</td><td>6%</td><td>2%</td></tr><tr><td>1985</td><td>13%</td><td>8%</td></tr><tr><td>1995</td><td>21%</td><td>15%</td></tr><tr><td>2005</td><td>24%</td><td>22%</td></tr><tr><td>2015</td><td>26%</td><td>24%</td></tr><tr><td>2025</td><td>34%</td><td>31%</td></tr></table>',
      parts: [
        { q: '(A) Identify the share of state senate seats held by women in 1995.',
          a: '15 percent.',
          pts: '15%.' },
        { q: '(B) Describe the trend in the share of seats held by women from 1975 to 2025.',
          a: 'The share grew in both chambers, from 6 percent to 34 percent in the house and from 2 percent to 31 percent in the senate. Growth was fastest from 1975 to 1995, slowed from 1995 to 2015, then rose again by 2025.',
          pts: 'Describes an increase in both chambers (a detail about the pace is a bonus, not required).' },
        { q: '(C) Draw a conclusion about descriptive representation in this state, based on the data.',
          a: 'Women are better represented than in 1975, but they still hold about a third of seats, well below their roughly half share of the population, so the legislature still does not look like the people it represents.',
          pts: 'A conclusion tied to the data, such as: representation of women has grown but remains below their share of the population.' },
        { q: '(D) Explain how a federal law or constitutional amendment helped expand the political participation of women.',
          a: 'The <b>19th Amendment</b> (1920) guaranteed women the right to vote, giving them a voice in choosing lawmakers. Later laws like <b>Title IX</b> (1972), which bans sex discrimination in schools that receive federal money, opened up education and leadership opportunities that helped more women run for office.',
          pts: 'Explains a relevant amendment or law (19th Amendment, Title IX, Civil Rights Act of 1964) and how it expanded women’s participation.' }
      ] },
    { kind: 'scotus', title: 'Brandenburg v. Ohio and Schenck v. United States',
      setup: 'In 1964, a leader of the Ku Klux Klan spoke at a rally on a farm in Ohio, which a TV crew filmed. He said that if the government kept “suppressing” white Americans, “revengeance” might be taken. Ohio convicted him under a law against advocating violence as a way to bring about political change. In <b>Brandenburg v. Ohio</b> (1969), the Supreme Court unanimously reversed his conviction. The Court ruled that the government may punish speech that advocates force or lawbreaking only if it is meant to stir up imminent lawless action and is likely to do so.',
      parts: [
        { q: '(A) Identify the constitutional clause that is common to both <i>Brandenburg v. Ohio</i> (1969) and <i>Schenck v. United States</i> (1919).',
          a: 'The <b>free speech clause</b> of the First Amendment.',
          pts: 'Free speech clause (First Amendment).' },
        { q: '(B) Based on the clause identified in part A, explain why the facts of <i>Schenck v. United States</i> led to a different holding than the facts in <i>Brandenburg v. Ohio</i>.',
          a: 'In Schenck, Charles Schenck mailed leaflets during World War I urging men to resist the draft. The Court upheld his conviction, ruling that speech creating a “clear and present danger” during wartime could be punished. In Brandenburg, the speech was a general call for possible future violence, not a call to immediate lawbreaking, and the Court used a stricter test: speech is protected unless it incites imminent lawless action. The wartime setting and the older, looser test explain why Schenck lost and Brandenburg won.',
          pts: 'Describes Schenck’s facts or holding AND explains the difference: wartime “clear and present danger” vs the stricter imminent-lawless-action test.' },
        { q: '(C) Explain how the holding in <i>Brandenburg v. Ohio</i> affects what governments can do about speech that many people find hateful.',
          a: 'Because of Brandenburg, governments generally cannot punish speech just because it is hateful or advocates violence in general. They can act only when speech is meant to cause, and likely to cause, immediate lawbreaking, or when it falls into another unprotected category like true threats. So people opposed to hateful speech often respond with counter-speech and protest instead.',
          pts: 'Explains an effect (hateful speech is usually protected; only incitement to imminent lawless action or true threats can be punished; counter-speech).' }
      ] },
    { kind: 'scotus', title: 'Hazelwood v. Kuhlmeier and New York Times v. United States',
      setup: 'At Hazelwood East High School in Missouri, students in a journalism class wrote and edited the school newspaper as part of the course. The principal removed two pages before printing: one story about students’ experiences with pregnancy and one about the effects of divorce. He said the stories could identify students and were not right for younger readers. The students sued. In <b>Hazelwood School District v. Kuhlmeier</b> (1988), the Supreme Court ruled 5–3 for the school, holding that schools may control the content of school-sponsored publications for reasons related to teaching.',
      parts: [
        { q: '(A) Identify the constitutional clause that is common to both <i>Hazelwood School District v. Kuhlmeier</i> (1988) and <i>New York Times Co. v. United States</i> (1971).',
          a: 'The <b>free press clause</b> of the First Amendment.',
          pts: 'Free press clause (First Amendment).' },
        { q: '(B) Based on the clause identified in part A, explain why the facts of <i>New York Times Co. v. United States</i> led to a different holding than the facts in <i>Hazelwood</i>.',
          a: 'In New York Times v. United States, the government tried to stop two newspapers from publishing the Pentagon Papers, a secret study of the Vietnam War. The Court ruled 6–3 against this <b>prior restraint</b> because the government had not shown that publishing would cause grave and immediate harm. The New York Times was an independent newspaper, so it got the strongest protection. In Hazelwood, the newspaper was part of a class the school sponsored, so the school acted as the publisher and could edit it for teaching reasons.',
          pts: 'Describes the Pentagon Papers facts or holding AND explains the difference: independent press vs a school-sponsored publication.' },
        { q: '(C) Explain how student journalists or state legislatures could respond to the holding in <i>Hazelwood</i>.',
          a: 'Student journalists could publish independent newspapers or websites that the school does not sponsor. Some states have responded by passing “New Voices” laws that give student journalists more press freedom than Hazelwood requires, which states are allowed to do.',
          pts: 'Explains a realistic response (independent student publications, state laws protecting student press, lobbying) tied to the ruling.' }
      ] },
    { kind: 'scotus', title: 'Employment Division v. Smith and Wisconsin v. Yoder',
      setup: 'Alfred Smith and Galen Black worked as counselors at a drug treatment center in Oregon. They were fired after they took peyote, a drug banned by Oregon law, as part of a Native American Church ceremony. The state denied them unemployment benefits because they were fired for breaking the law. They sued, saying the state punished their religious practice. In <b>Employment Division v. Smith</b> (1990), the Supreme Court ruled 6–3 against them, holding that a neutral law that applies to everyone does not violate the free exercise clause just because it burdens a religious practice.',
      parts: [
        { q: '(A) Identify the constitutional clause that is common to both <i>Employment Division v. Smith</i> (1990) and <i>Wisconsin v. Yoder</i> (1972).',
          a: 'The <b>free exercise clause</b> of the First Amendment.',
          pts: 'Free exercise clause (First Amendment).' },
        { q: '(B) Based on the clause identified in part A, explain why the facts of <i>Wisconsin v. Yoder</i> led to a different holding than the facts in <i>Employment Division v. Smith</i>.',
          a: 'In Yoder, Amish parents refused to send their children to school after eighth grade, as Wisconsin law required, because high school conflicted with their religious way of life. The Court ruled for the families, weighing the state’s interest in two more years of schooling against a serious burden on Amish religious practice. In Smith, the law was a general criminal ban on a dangerous drug, and the Court said such neutral laws need no religious exception. The difference is that Yoder involved weighing a school attendance rule against a whole religious way of life, while Smith involved a criminal law that applies to everyone.',
          pts: 'Describes Yoder’s facts or holding AND explains the difference: weighing a burden on religious practice vs a neutral, generally applicable criminal law.' },
        { q: '(C) Explain how Congress responded to the holding in <i>Employment Division v. Smith</i>.',
          a: 'Congress passed the <b>Religious Freedom Restoration Act</b> (1993) almost unanimously, requiring the government to show a compelling interest before substantially burdening religious practice. In 1997 the Court ruled the law could not be applied to the states (City of Boerne v. Flores), but it still applies to the federal government, and many states passed their own versions.',
          pts: 'Explains a response (Religious Freedom Restoration Act, state laws, exemptions) tied to the ruling.' }
      ] },
    { kind: 'argument', title: 'Can rights be limited to protect public safety?',
      setup: ARG('Develop an argument that explains whether the government should be allowed to limit individual rights to protect public safety.', ['the Constitution', 'Letter from Birmingham Jail', 'Federalist No. 10']),
      parts: [
        { q: '(A) Claim or thesis',
          a: 'Model position: The government should be allowed to limit rights only in narrow cases where there is a real, immediate danger, because broad limits in the name of safety are easily used against unpopular people. (The position that wider limits are justified to protect public safety is also acceptable if it is defended well.)',
          pts: P.claim },
        { q: '(B) Evidence 1 (from a listed document)',
          a: 'In the <b>Letter from Birmingham Jail</b>, Martin Luther King Jr. describes how officials used a parade permit rule and claims of keeping order to block peaceful civil rights marches. He argues that a law that is just on its face can be unjust when it is “used to maintain segregation and to deny citizens the First Amendment privilege of peaceful assembly and protest.”',
          pts: 'Accurate, relevant evidence from the Constitution, the Letter from Birmingham Jail, or Federalist No. 10 that supports the claim.' },
        { q: '(C) Evidence 2',
          a: 'The Supreme Court has narrowed when speech can be punished: in Schenck (1919) it allowed punishing antidraft leaflets as a “clear and present danger,” but in Brandenburg v. Ohio (1969) it protected speech unless it incites imminent lawless action, showing the Court moved toward narrow limits.',
          pts: P.ev2 },
        { q: '(D) Reasoning',
          a: 'Both examples show that “public safety” can become a reason to silence people with unpopular views. Allowing limits only for real, immediate danger protects safety in true emergencies while keeping the government from using fear to take away rights that the Bill of Rights was written to protect.',
          pts: P.reason },
        { q: '(E) Respond to an opposing perspective',
          a: 'Some argue that in wartime or emergencies the government needs broad power to keep people safe. I concede that some limits, like rules on true threats or time, place, and manner limits on protests, are reasonable. But history shows broad limits often target minorities and dissenters, so narrow limits that courts can review protect both safety and liberty.',
          pts: P.resp }
      ] }
  ]);

  /* ===================== UNIT 4 ===================== */
  add(4, [
    { kind: 'argument', title: 'How much should government regulate the economy?',
      setup: ARG('Develop an argument that explains whether the national government should take a larger or a smaller role in regulating the economy.', ['the Constitution', 'Federalist No. 10', 'Brutus No. 1']),
      parts: [
        { q: '(A) Claim or thesis',
          a: 'Model position: The national government should take a limited role, setting fair rules and protecting consumers but leaving most decisions to markets, because free markets create wealth and too much regulation concentrates power. (The position that the government should take a larger role to protect workers, consumers, and the environment is also acceptable if it is defended well.)',
          pts: P.claim },
        { q: '(B) Evidence 1 (from a listed document)',
          a: 'The <b>Constitution</b> gives Congress specific economic powers, like regulating interstate commerce and coining money (Article I, Section 8), and the <b>10th Amendment</b> reserves other powers to the states. <b>Brutus No. 1</b> warned that the national government’s broad powers, like the necessary and proper clause, could grow without limit.',
          pts: 'Accurate, relevant evidence from the Constitution, Federalist No. 10, or Brutus No. 1 that supports the claim.' },
        { q: '(C) Evidence 2',
          a: 'Libertarian and many conservative thinkers point to periods of lower regulation and economic growth, and argue that rules on businesses raise prices and costs. Economists who favor markets note that competition, not central planning, usually sets prices most efficiently.',
          pts: P.ev2 },
        { q: '(D) Reasoning',
          a: 'A limited role keeps economic power spread among millions of buyers and sellers, instead of concentrating it in Washington, which matches the founders’ worry about unchecked national power. Fair rules still protect people from fraud, but markets make most choices.',
          pts: P.reason },
        { q: '(E) Respond to an opposing perspective',
          a: 'Some argue that markets alone leave workers and the environment unprotected, pointing to laws like minimum wage rules and the Clean Air Act. I concede that some rules are needed when harm spreads to people who did not choose it, like pollution. But those cases call for targeted rules, not a large government role in every part of the economy.',
          pts: P.resp }
      ] },
    { kind: 'concept', title: 'Where people get their news',
      setup: 'A new survey in a made-up state finds that most adults under 30 get their political news mainly from social media feeds, while most adults over 60 rely on local TV news. A state lawmaker proposes a high school course on judging news sources. A tech company says its feeds show people the stories they are most likely to click.',
      parts: [
        { q: '(A) Describe how the news source a person uses can affect political socialization.',
          a: 'The <b>media</b> are an agent of political socialization: the sources people rely on shape which issues they see, how those issues are framed, and the political views they form.',
          pts: 'Describes media as an agent of political socialization that shapes views and the issues people see.' },
        { q: '(B) In the context of the scenario, explain how social media feeds could contribute to political polarization.',
          a: 'If feeds show people the stories they are most likely to click, users mostly see news and opinions they already agree with (an <b>echo chamber</b>). Over time, people on different sides see different facts and grow further apart, which increases polarization.',
          pts: 'Explains echo chambers or selective exposure from feed algorithms leading to polarization, tied to the scenario.' },
        { q: '(C) Explain how the lawmaker’s proposed course could affect democracy.',
          a: 'Teaching students to judge sources could help them spot false or biased stories and seek out several views, making them better-informed voters. A better-informed public can hold officials accountable, though critics might worry about who decides which sources are “reliable.”',
          pts: 'Explains an effect on democracy (better-informed voters, media literacy, accountability, or a fair concern about the course).' }
      ] },
    { kind: 'quant', title: 'Where different age groups get political news',
      setup: 'The table shows made-up survey data: the percent of adults in each age group who say each source is their main source of political news.<table class="dt"><tr><th>Main news source</th><th>Ages 18–29</th><th>Ages 30–49</th><th>Ages 50–64</th><th>Ages 65+</th></tr><tr><td>Social media</td><td>48%</td><td>30%</td><td>15%</td><td>8%</td></tr><tr><td>TV news</td><td>14%</td><td>27%</td><td>45%</td><td>62%</td></tr><tr><td>News websites or apps</td><td>26%</td><td>31%</td><td>25%</td><td>17%</td></tr><tr><td>Print newspapers</td><td>2%</td><td>4%</td><td>9%</td><td>11%</td></tr><tr><td>Other</td><td>10%</td><td>8%</td><td>6%</td><td>2%</td></tr></table>',
      parts: [
        { q: '(A) Identify the main news source for the largest share of adults ages 65 and older.',
          a: 'TV news, at 62 percent.',
          pts: 'TV news (62%).' },
        { q: '(B) Describe how the use of social media for political news changes across the age groups.',
          a: 'Use of social media as a main source drops as age rises: from 48 percent of adults 18–29 to 30 percent, 15 percent, and only 8 percent of those 65 and older.',
          pts: 'Describes a decrease in social media use as age increases, using data.' },
        { q: '(C) Draw a conclusion about how candidates might reach different age groups, based on the data.',
          a: 'Candidates who want young voters would spend more on social media ads and online content, while candidates focused on older voters would put more money into TV ads, since that is where each group gets its news.',
          pts: 'A conclusion tied to the data about targeting each age group through the source it uses most.' },
        { q: '(D) Explain one limitation of the data in drawing conclusions about how informed each age group is.',
          a: 'The table shows only where people get news, not how much they read or whether the sources are accurate. A young person using social media might follow many reliable outlets, while an older TV viewer might watch only one channel, so the data cannot show which group is better informed.',
          pts: 'Explains a real limitation (source is not the same as quality or amount, self-reported data, one survey, made-up categories).' }
      ] }
  ]);

  /* ===================== UNIT 5 ===================== */
  add(5, [
    { kind: 'quant', title: 'Incumbents and reelection',
      setup: 'The table shows made-up data for five election years: the percent of incumbents who ran and won, and the percent of adults who approve of Congress.<table class="dt"><tr><th>Election year</th><th>House incumbents reelected</th><th>Senate incumbents reelected</th><th>Approval of Congress</th></tr><tr><td>Year 1</td><td>95%</td><td>88%</td><td>35%</td></tr><tr><td>Year 2</td><td>94%</td><td>79%</td><td>25%</td></tr><tr><td>Year 3</td><td>90%</td><td>84%</td><td>18%</td></tr><tr><td>Year 4</td><td>97%</td><td>91%</td><td>21%</td></tr><tr><td>Year 5</td><td>96%</td><td>83%</td><td>24%</td></tr></table>',
      parts: [
        { q: '(A) Identify the year in which the smallest share of Senate incumbents were reelected.',
          a: 'Year 2, at 79 percent.',
          pts: 'Year 2 (79%).' },
        { q: '(B) Describe how House incumbents’ reelection rates compare with approval of Congress.',
          a: 'House incumbents won at very high rates, 90 to 97 percent, every year, even though approval of Congress stayed low, between 18 and 35 percent.',
          pts: 'Describes high reelection rates despite low approval of Congress.' },
        { q: '(C) Draw a conclusion about why House incumbents keep winning even when Congress is unpopular.',
          a: 'Voters seem to dislike Congress as a whole but like their own representative. Incumbents benefit from name recognition, casework and pork-barrel projects for their districts, easier fundraising, and districts drawn to be safe for their party.',
          pts: 'A conclusion tied to the data (voters like their own member but not Congress) with a reason (incumbency advantage: name recognition, casework, fundraising, safe districts).' },
        { q: '(D) Explain why Senate incumbents are reelected at lower rates than House incumbents.',
          a: 'Senators represent whole states, which usually have a wider mix of voters than House districts, and no gerrymandering can make a state safer. Senate races also draw stronger, better-funded challengers and more media attention, so incumbents face tougher competition.',
          pts: 'Explains a real reason (statewide, more diverse electorates; no redistricting; stronger, better-funded challengers; more media attention).' }
      ] },
    { kind: 'concept', title: 'A campaign built on social media',
      setup: 'A first-time candidate for the U.S. House in a made-up district has little money and no support from party leaders. She builds a large following by posting short videos about local issues and holding live question-and-answer sessions online. She wins the party’s primary election over a longtime local official who relied on TV ads and endorsements.',
      parts: [
        { q: '(A) Describe the role of a primary election in choosing a party’s candidate.',
          a: 'In a <b>primary election</b>, voters choose which candidate will represent a party in the general election. Depending on the state, primaries may be open to all voters or closed to registered party members.',
          pts: 'Describes primaries as elections in which voters pick a party’s nominee for the general election.' },
        { q: '(B) In the context of the scenario, explain how social media changed the candidate’s chances.',
          a: 'Social media let the candidate reach voters directly without paying for expensive TV ads or needing party leaders’ help. By talking about local issues and answering questions live, she built name recognition and trust cheaply, which helped her beat a better-known official.',
          pts: 'Explains that social media lowered costs and let her reach voters directly, bypassing parties and traditional media, tied to the scenario.' },
        { q: '(C) Explain how the scenario reflects a change in the role of political parties in elections.',
          a: 'Parties once controlled who ran and how campaigns were funded. Today, <b>candidate-centered campaigns</b>, primaries, and social media let candidates build their own following and win without party leaders’ support, which weakens parties’ control over nominations.',
          pts: 'Explains the shift toward candidate-centered campaigns and weaker party control over nominations.' }
      ] },
    { kind: 'argument', title: 'Do elections give citizens enough control over government?',
      setup: ARG('Develop an argument that explains whether elections give citizens enough control over the government.', ['Federalist No. 10', 'Brutus No. 1', 'Federalist No. 51']),
      parts: [
        { q: '(A) Claim or thesis',
          a: 'Model position: Elections give citizens real control over the government, because regular elections let voters reward or replace officials, and the system of representation and checks keeps power answerable to the people. (The position that elections alone do not give enough control is also acceptable if it is defended well.)',
          pts: P.claim },
        { q: '(B) Evidence 1 (from a listed document)',
          a: 'In <b>Federalist No. 10</b>, Madison argues that a republic, where elected representatives “refine and enlarge the public views,” works better than direct democracy, because representatives can weigh interests carefully while still depending on voters. In <b>Federalist No. 51</b>, he calls “a dependence on the people” the primary control on the government.',
          pts: 'Accurate, relevant evidence from Federalist No. 10, Brutus No. 1, or Federalist No. 51 that supports the claim.' },
        { q: '(C) Evidence 2',
          a: 'Midterm elections often shift control of Congress when voters are unhappy, creating divided government. The 17th Amendment (1913) also let voters elect senators directly instead of state legislatures, and the 26th Amendment (1971) gave 18-year-olds the vote.',
          pts: P.ev2 },
        { q: '(D) Reasoning',
          a: 'Because officials must face voters again, they have a strong reason to listen to the public, and the examples show voters using that power to change who governs. Amendments expanding who votes and how senators are chosen have made that control stronger over time.',
          pts: P.reason },
        { q: '(E) Respond to an opposing perspective',
          a: 'Some argue, like <b>Brutus No. 1</b>, that representatives in a large republic are too far from ordinary people, and today critics point to low turnout and the advantage incumbents have. I concede that turnout is a problem, but that is a reason for more citizens to participate, not proof that elections lack power, since high-turnout elections regularly change who controls government.',
          pts: P.resp }
      ] }
  ]);
})();
