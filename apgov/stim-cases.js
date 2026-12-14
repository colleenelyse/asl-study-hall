/* asl.cool/apgov: Supreme Court opinion excerpts for the required cases (2026-12-13). Loaded after stim-more.js, before exam.js.
   Tinker, Brown, and Gideon are in stim-more.js. Opinions of the Supreme Court are public domain. Ids are permanent. */
(function () {
  function op(id, u, name, year, who, html, note, qs) {
    return { id: id, u: u, kind: 'text', title: name + ' (' + year + '): ' + who, html: html + (note ? '<p style="font-size:14px">' + note + '</p>' : ''), qs: qs };
  }
  GV.STIM = (GV.STIM || []).concat([
  op('mccop', 1, 'McCulloch v. Maryland', 1819, 'from the unanimous opinion by Chief Justice John Marshall',
    '<p>“Let the end be legitimate, let it be within the scope of the constitution, and all means which are appropriate, which are plainly adapted to that end, which are not prohibited, but consist with the letter and spirit of the constitution, are constitutional.”</p><p>“…the power to tax involves the power to destroy…”</p>',
    'Maryland had taxed the Second Bank of the United States, a bank created by Congress.',
    [['The first quotation is an interpretation of which part of the Constitution?', ['The necessary and proper clause', 'The commerce clause', 'The Tenth Amendment', 'The equal protection clause'],
      ['Right. Marshall read “necessary and proper” broadly: Congress may use any reasonable means to carry out its listed powers, such as creating a bank.', 'No. The ruling rested on implied powers, not commerce.', 'No. Maryland relied on reserved powers, but the Court rejected that argument.', 'No. That clause came with the 14th Amendment in 1868.']],
     ['Marshall says “the power to tax involves the power to destroy” to support which conclusion?', ['A state may not tax a federal institution, because national law is supreme', 'States may tax anything inside their borders', 'Congress may not tax the states', 'Banks must pay taxes to every state'],
      ['Right. If states could tax the bank, they could tax it out of existence, so the supremacy clause forbids it.', 'No. The Court said states cannot tax the national bank.', 'No. The case was about a state taxing a federal bank.', 'No. The ruling protected the bank from state taxes.']],
     ['What was the long-term effect of the decision?', ['It expanded the powers of the national government relative to the states', 'It ended the national bank', 'It limited Congress to only its listed (enumerated) powers', 'It created judicial review'],
      ['Right. Implied powers and national supremacy became foundations of a stronger national government.', 'No. The Court upheld the bank.', 'No. It said Congress also has implied powers.', 'No. Judicial review came from Marbury v. Madison (1803).']]]),

  op('lopop', 1, 'United States v. Lopez', 1995, 'from the majority opinion by Chief Justice William Rehnquist',
    '<p>“To uphold the Government’s contentions here, we would have to pile inference upon inference in a manner that would bid fair to convert congressional authority under the Commerce Clause to a general police power of the sort retained by the States.”</p>',
    'A high school student was charged under the federal Gun-Free School Zones Act of 1990 for bringing a gun to school in Texas.',
    [['Which statement best summarizes the excerpt?', ['If carrying a gun near a school counted as interstate commerce, Congress could regulate almost anything, taking powers that belong to the states', 'Congress has a general police power over the states', 'Guns are not dangerous in schools', 'States may not pass gun laws'],
      ['Right. The Court refused to stretch the commerce clause so far that it erased the line between national and state power.', 'No. The excerpt says the police power is “retained by the States.”', 'No. The Court did not say that; it said the issue was which government may act.', 'No. States kept the power to pass their own laws.']],
     ['The decision is most consistent with which principle?', ['Federalism, with limits on national power', 'Selective incorporation', 'Judicial restraint toward Congress', 'Executive privilege'],
      ['Right. Lopez was the first time in nearly 60 years the Court said a law went beyond the commerce power.', 'No. Incorporation applies the Bill of Rights to the states.', 'No. The Court struck down an act of Congress, the opposite of deferring to it.', 'No. That concerns the president.']]]),

  op('marbop', 2, 'Marbury v. Madison', 1803, 'from the unanimous opinion by Chief Justice John Marshall',
    '<p>“It is emphatically the province and duty of the judicial department to say what the law is.”</p><p>“…a law repugnant to the constitution is void…”</p>',
    'William Marbury was appointed a justice of the peace at the end of John Adams’s term, but the new administration refused to deliver his commission.',
    [['The excerpt establishes which power?', ['Judicial review: courts may strike down laws that conflict with the Constitution', 'The president’s power to appoint judges', 'Congress’s power to impeach judges', 'The power of states to cancel federal laws'],
      ['Right. Marbury made the courts the final word on what the Constitution means.', 'No. Appointment is in Article II; this is about the courts.', 'No. Impeachment is a congressional power.', 'No. The Court rejected the idea that states can nullify federal law.']],
     ['Which later argument does the excerpt most directly support?', ['Hamilton’s claim in Federalist No. 78 that courts must declare void any law contrary to the Constitution', 'Brutus’s claim that a large republic cannot work', 'Madison’s argument about factions in Federalist No. 10', 'The Articles of Confederation’s rule that states keep their sovereignty'],
      ['Right. Federalist No. 78 (1788) argued for judicial review 15 years before Marbury put it into practice.', 'No. Brutus No. 1 is about the size of the republic.', 'No. Federalist No. 10 is about controlling factions.', 'No. The Articles had no national courts.']]]),

  op('shawop', 2, 'Shaw v. Reno', 1993, 'from the majority opinion by Justice Sandra Day O’Connor',
    '<p>“Racial gerrymandering, even for remedial purposes, may balkanize us into competing racial factions; it threatens to carry us further from the goal of a political system in which race no longer matters…”</p>',
    'North Carolina drew a long, narrow majority-Black congressional district that followed a highway for about 160 miles.',
    [['Which constitutional provision did the Court rely on in this case?', ['The equal protection clause of the 14th Amendment', 'The free speech clause of the First Amendment', 'The Fifteenth Amendment’s ban on poll taxes', 'The commerce clause'],
      ['Right. Districts drawn mainly by race must pass strict scrutiny under equal protection.', 'No. The case was not about speech.', 'No. The 15th Amendment bans denying the vote by race; poll taxes were banned by the 24th.', 'No. Commerce has nothing to do with district lines.']],
     ['Which statement best describes the Court’s concern in the excerpt?', ['Drawing districts mainly by race, even to help minority voters, can divide people by race', 'Districts must be exactly equal in population', 'States may not draw any districts at all', 'Gerrymandering for party advantage is unconstitutional'],
      ['Right. O’Connor worried that racial districts treat voters as racial groups instead of individuals.', 'No. That is “one person, one vote,” from Baker v. Carr and later cases.', 'No. States draw districts after every census.', 'No. In Rucho v. Common Cause (2019), the Court said federal courts cannot decide partisan gerrymandering claims.']]]),

  op('engop', 3, 'Engel v. Vitale', 1962, 'from the majority opinion by Justice Hugo Black',
    '<p>“…it is no part of the business of government to compose official prayers for any group of the American people to recite as a part of a religious program carried on by government.”</p>',
    'New York public schools began each day with a short prayer written by state officials. Students could stay silent or leave the room.',
    [['The decision was based on which clause?', ['The establishment clause', 'The free exercise clause', 'The free speech clause', 'The due process clause of the Fifth Amendment'],
      ['Right. Government may not set up or sponsor religion, even with a short, voluntary prayer.', 'No. Students were not stopped from praying; the problem was the government writing the prayer.', 'No. The case was about religion, not speech.', 'No. The establishment clause was the basis.']],
     ['Under the reasoning in the excerpt, which would most likely be allowed?', ['Students praying on their own during free time at a public school', 'A principal leading a daily prayer over the loudspeaker', 'A state writing a prayer for teachers to read aloud', 'A public school requiring students to attend a worship service'],
      ['Right. Private, student-led prayer is protected; what is banned is government-sponsored prayer.', 'No. That is school-sponsored prayer.', 'No. That is exactly what Engel struck down.', 'No. That clearly establishes religion.']]]),

  op('schop', 3, 'Schenck v. United States', 1919, 'from the unanimous opinion by Justice Oliver Wendell Holmes',
    '<p>“The most stringent protection of free speech would not protect a man in falsely shouting fire in a theatre and causing a panic.”</p><p>“The question in every case is whether the words used are used in such circumstances and are of such a nature as to create a clear and present danger…”</p>',
    'During World War I, Charles Schenck mailed leaflets urging men to resist the military draft.',
    [['Which statement best reflects the reasoning in the excerpt?', ['Free speech has limits, and the government may punish speech that creates a clear and present danger', 'All speech is protected, no matter the circumstances', 'Only spoken words, not written ones, can be punished', 'The First Amendment does not apply during wartime'],
      ['Right. Holmes argued that context matters, especially in wartime.', 'No. The excerpt says even the strongest protection has limits.', 'No. Schenck’s leaflets were written, and he was punished.', 'No. The Court applied the First Amendment, but found the speech unprotected.']],
     ['How did a later case change the test in the excerpt?', ['Brandenburg v. Ohio (1969) protected speech unless it is meant and likely to cause imminent lawless action', 'Tinker v. Des Moines (1969) banned all speech in schools', 'Engel v. Vitale (1962) applied the test to prayer', 'Gideon v. Wainwright (1963) overturned Schenck'],
      ['Right. The stricter Brandenburg test protects far more speech than “clear and present danger.”', 'No. Tinker protected student speech.', 'No. Engel was about the establishment clause.', 'No. Gideon was about the right to a lawyer.']]]),

  op('nytop', 3, 'New York Times Co. v. United States', 1971, 'from the unsigned opinion (per curiam) and a concurring opinion',
    '<p>From the Court: “Any system of prior restraints of expression comes to this Court bearing a heavy presumption against its constitutional validity.”</p><p>Justice Hugo Black, concurring: “Only a free and unrestrained press can effectively expose deception in government.”</p>',
    'The government tried to stop newspapers from printing the Pentagon Papers, a secret study of the Vietnam War.',
    [['What is a prior restraint?', ['The government stopping something from being published in the first place', 'Punishing a newspaper after it publishes something false', 'A court order to reveal a news source', 'A tax on newspapers'],
      ['Right. Prior restraint is censorship before publication, which the Court treats as almost never allowed.', 'No. That is punishment after the fact, such as a libel case.', 'No. That is a different issue.', 'No. That is a tax, not a restraint.']],
     ['Justice Black’s view supports which function of the media?', ['Watchdog: investigating and exposing wrongdoing by government officials', 'Gatekeeper: deciding which bills Congress votes on', 'Scorekeeper: tracking who is ahead in a campaign', 'Agenda for the courts: choosing which cases the Supreme Court hears'],
      ['Right. Black argued the press holds government accountable by exposing what officials hide.', 'No. The media do not decide congressional votes, and that is not what Black describes.', 'No. Scorekeeping is horse-race coverage of campaigns.', 'No. The Supreme Court chooses its own cases.']]]),

  op('yodop', 3, 'Wisconsin v. Yoder', 1972, 'from the majority opinion by Chief Justice Warren Burger',
    '<p>“…only those interests of the highest order and those not otherwise served can overbalance legitimate claims to the free exercise of religion.”</p>',
    'Amish parents refused to send their children to school after eighth grade, as Wisconsin law required.',
    [['Which statement best summarizes the excerpt?', ['A state needs a very strong reason before it can burden a sincere religious practice', 'States may never pass laws about schooling', 'Religious groups do not have to follow any laws', 'The establishment clause bans the Amish from schools'],
      ['Right. Wisconsin’s interest in two more years of school did not outweigh the burden on the Amish way of life.', 'No. Wisconsin may still require school for most students.', 'No. The Court weighed the interests; it did not exempt religion from all laws.', 'No. The case was about free exercise, not establishment.']],
     ['A later case, Employment Division v. Smith (1990), differed from Yoder because it held that', ['a neutral law that applies to everyone does not need a religious exception', 'the Amish must attend high school', 'religious practices can never be limited', 'states must pay for religious schools'],
      ['Right. Smith said general laws (like a drug ban) apply to everyone, even if they burden religious practice.', 'No. Smith did not involve the Amish.', 'No. Smith allowed the limit.', 'No. Smith said nothing about paying for schools.']]]),

  op('mcdop', 3, 'McDonald v. Chicago', 2010, 'from the opinion by Justice Samuel Alito',
    '<p>“…it is clear that the Framers and ratifiers of the Fourteenth Amendment counted the right to keep and bear arms among those fundamental rights necessary to our system of ordered liberty.”</p>',
    'Chicago had a law that effectively banned handguns in the home.',
    [['The decision in the excerpt is an example of', ['selective incorporation: applying a Bill of Rights protection to state and local governments', 'judicial review of an act of Congress', 'a state nullifying a federal law', 'the necessary and proper clause expanding national power'],
      ['Right. The Court applied the Second Amendment to state and local governments through the 14th Amendment.', 'No. Chicago’s law was a city law, not an act of Congress.', 'No. No state canceled a federal law.', 'No. The case was about individual rights, not Congress’s powers.']],
     ['Which earlier case had found an individual right to keep a handgun at home, but only against the federal government in Washington, D.C.?', ['District of Columbia v. Heller (2008)', 'Gideon v. Wainwright (1963)', 'Baker v. Carr (1962)', 'Schenck v. United States (1919)'],
      ['Right. Heller found the individual right; McDonald extended it to the states.', 'No. Gideon was about the right to a lawyer.', 'No. Baker was about redistricting.', 'No. Schenck was about wartime speech.']]]),

  op('cuop', 5, 'Citizens United v. FEC', 2010, 'majority and dissent',
    '<p>Justice Anthony Kennedy, for the majority: “If the First Amendment has any force, it prohibits Congress from fining or jailing citizens, or associations of citizens, for simply engaging in political speech.”</p><p>Justice John Paul Stevens, dissenting: “A democracy cannot function effectively when its constituent members believe laws are being bought and sold.”</p>',
    'A nonprofit group wanted to air a film criticizing a candidate shortly before a primary election, which a federal law banned corporations from paying for.',
    [['Which statement best describes the disagreement between the two justices?', ['Kennedy sees spending on political messages as protected speech; Stevens worries that large spending makes people believe government is for sale', 'Both justices want to ban all political ads', 'Kennedy wants to ban corporations; Stevens wants no limits', 'They disagree about whether the president can veto campaign laws'],
      ['Right. The majority focused on free speech; the dissent focused on corruption and public trust.', 'No. Kennedy struck down a limit on ads.', 'No. It is the other way around.', 'No. Neither excerpt mentions a veto.']],
     ['What was one result of the majority’s ruling?', ['Super PACs that may raise and spend unlimited amounts, as long as they do not coordinate with candidates', 'A ban on corporations donating directly to candidates being lifted', 'Public funding for all campaigns', 'A limit on how much individuals may spend on their own ads'],
      ['Right. After Citizens United and a lower-court case that followed it, Super PACs grew quickly.', 'No. Direct corporate contributions to candidates are still banned.', 'No. There is no such program.', 'No. The ruling removed limits on independent spending.']],
     ['Supporters of Stevens’s view would most likely favor which action?', ['A constitutional amendment allowing limits on campaign spending', 'Removing all disclosure rules for donors', 'Ending the Federal Election Commission’s ability to enforce limits on direct contributions to candidates', 'Letting candidates coordinate with Super PACs'],
      ['Right. Because the ruling rests on the First Amendment, only an amendment (or a later Court) could fully undo it.', 'No. That would make the concern worse.', 'No. That would weaken limits.', 'No. That would add to the problem Stevens describes.']]])
  ]);
})();
