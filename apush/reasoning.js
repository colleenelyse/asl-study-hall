/* asl.cool/apush — 2026-12-16: Historical reasoning lab (Teacher Portal id 'reasoning'). Activities that teach how historians think, not trivia.
   Registers US.ACTS.reasoning; routes: #reasoning (hub), #reasoning/<activity>. Activities: dominoes (links to #chains), change (Change or Continuity?), evidence (Stronger Evidence),
   thesis (Fix the Thesis), context (Context Builder), historians (Historian vs. Historian), perspective (Which Perspective?), cause (Correlation or Causation?),
   anachro (Spot the Anachronism). Four engines: mc (pick one), tag (label each row), multi (check all that apply), flag (tap the lines that do not belong).
   Sources are described in our words, never quoted. No casualty counts. Progress: store.acts.reasoning (this device only). Plain ES5. */
(function () {
  window.US = window.US || {};
  var ID = 'reasoning';
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function on() { return !window.ASLF || window.ASLF.show(ID); }
  function open(p) { return C().unitOpen('u' + p); }

  /* ---------- the activities ----------
     mc:    { p, q, c: [right, wrong, wrong, ...], w: [why for each, same order] }
     tag:   { p, t, intro, a: ['Changed', 'Stayed the same'], rows: [{ s, a: 0|1, w }] }
     multi: { p, t, intro, opts: [{ s, ok, w }] }
     flag:  { p, t, intro, lines: [{ s, bad, w }] } */
  var ACT = [
    { k: 'dominoes', icon: '🎲', name: 'Historical Dominoes', sub: 'Build a cause-and-effect chain that holds up', link: '#chains', kind: 'link' },
    { k: 'change', icon: '🔄', name: 'Change or Continuity?', sub: 'Decide what changed and what stayed the same', kind: 'tag',
      lead: 'Historians rarely say “everything changed.” For each statement, decide: did this change over the years shown, or did it stay the same?', items: [
      { p: 4, t: 'Voting rights, 1820 to 1870', intro: 'Who could vote, and who could not?', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Most states dropped property requirements for white men who wanted to vote.', a: 0, w: 'This changed. In the 1820s and 1830s, most white men gained the vote whether or not they owned property.' },
        { s: 'Women could not vote in national elections.', a: 1, w: 'This stayed the same. Women did not win the national vote until the Nineteenth Amendment in 1920.' },
        { s: 'The Fifteenth Amendment said a state could not deny the vote because of a man’s race.', a: 0, w: 'This changed. Ratified in 1870, it was a major change in law, though many states later found ways around it.' },
        { s: 'Most Native Americans were not treated as U.S. citizens.', a: 1, w: 'This stayed the same. Congress did not grant citizenship to all Native Americans until 1924.' }] },
      { p: 4, t: 'The economy, 1800 to 1860', intro: 'Work and money in the early republic.', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Most Americans still lived on farms.', a: 1, w: 'This stayed the same. Even in 1860, a majority of Americans lived in the countryside.' },
        { s: 'Factories like the Lowell mills hired young women to work for wages.', a: 0, w: 'This changed. Factory work was new in the early 1800s and began to reshape work and family life in the North.' },
        { s: 'Enslaved people did the labor that grew most of the South’s cotton.', a: 1, w: 'This stayed the same, and slavery grew larger. Cotton demand made slavery more central to the Southern economy, not less.' },
        { s: 'Canals and railroads made it cheaper to ship goods across long distances.', a: 0, w: 'This changed. Better transportation connected farms to distant markets, which is part of the market revolution.' }] },
      { p: 7, t: 'Women and work, 1940 to 1960', intro: 'Wartime brought sudden shifts. What lasted?', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Millions of women took factory and defense jobs during World War II.', a: 0, w: 'This changed. Wartime labor needs opened jobs that had been closed to most women.' },
        { s: 'Women were still expected to be the main caretakers at home.', a: 1, w: 'This stayed the same. Even women who worked outside the home were expected to run the household too.' },
        { s: 'Women usually earned less than men for similar work.', a: 1, w: 'This stayed the same. Employers openly paid women less, and it was legal until the Equal Pay Act of 1963.' },
        { s: 'Many women were pushed out of wartime jobs when soldiers came home.', a: 0, w: 'This was a change back. Wartime opportunity did not last for most women, though more women worked for pay in the 1950s than before the war.' }] },
      { p: 7, t: 'The role of the federal government, 1920s and 1930s', intro: 'Compare the decade before the Depression with the New Deal years.', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'The federal government created programs for relief, jobs, and retirement.', a: 0, w: 'This changed. Programs like the Works Progress Administration and Social Security were new in the 1930s.' },
        { s: 'Most Americans still believed in private property and a market economy.', a: 1, w: 'This stayed the same. The New Deal regulated and supported capitalism; it did not replace it.' },
        { s: 'Segregation remained legal in much of the country.', a: 1, w: 'This stayed the same. New Deal programs often left segregation in place and sometimes treated Black workers unequally.' },
        { s: 'The government began insuring bank deposits.', a: 0, w: 'This changed. The Federal Deposit Insurance Corporation, created in 1933, protected people’s savings.' }] }] },

    { k: 'evidence', icon: '🧩', name: 'Stronger Evidence', sub: 'Pick the example that best backs up the claim', kind: 'mc',
      lead: 'Strong evidence is specific, accurate, from the right time, and actually supports the claim. Pick the best piece of evidence for each claim.', items: [
      { p: 4, q: '<b>Claim:</b> In the early 1800s, many Americans believed society could be improved.', c: ['Dorothea Dix’s campaign in the 1840s to build state hospitals for people with mental illness.', 'The Louisiana Purchase doubled the size of the country in 1803.', 'Many Americans lived on farms.', 'The Pilgrims signed the Mayflower Compact in 1620.'],
        w: ['Best. It is specific, from the right time, and shows reformers working to fix a problem.', 'True, but it is about expansion, not about improving society.', 'Too vague. It does not name an example, and it does not support the claim.', 'Wrong time. This happened more than 200 years earlier.'] },
      { p: 7, q: '<b>Claim:</b> During the Great Depression, the federal government took on a bigger role in people’s economic security.', c: ['The Social Security Act of 1935 created national insurance for retirement and unemployment.', 'The Pure Food and Drug Act of 1906 set rules for food and medicine.', 'Many banks failed in the early 1930s.', 'Herbert Hoover was president when the stock market crashed.'],
        w: ['Best. It is a specific federal program, from the right time, that gave people economic security.', 'The right idea, but the wrong time. This was a Progressive Era law, not a Depression response.', 'True, but this shows the problem, not a federal response.', 'True, but it does not show anything the government did to create economic security.'] },
      { p: 3, q: '<b>Claim:</b> In the 1760s and 1770s, colonists organized to resist British taxes.', c: ['The Stamp Act Congress of 1765, where delegates from several colonies protested the Stamp Act.', 'Parliament passed the Stamp Act in 1765.', 'The Salem witch trials took place in 1692.', 'Most colonists were farmers.'],
        w: ['Best. It is a specific example of colonists acting together against a tax.', 'This is what the colonists were resisting. It shows British action, not colonial resistance.', 'Wrong time and wrong topic.', 'Too vague, and it does not show resistance.'] },
      { p: 6, q: '<b>Claim:</b> Industrialization increased conflict between workers and business owners in the late 1800s.', c: ['The Homestead Strike of 1892, when steelworkers fought Carnegie Steel and the company brought in armed guards.', 'The transcontinental railroad was completed in 1869.', 'Steel made it possible to build skyscrapers.', 'The cotton gin was invented in 1793.'],
        w: ['Best. It is a specific, dated example of workers and an owner in direct conflict.', 'This is part of industrialization, but it does not show conflict between workers and owners.', 'True, but it shows a result of industrialization, not conflict.', 'Wrong time. This was an invention of the 1790s.'] },
      { p: 8, q: '<b>Claim:</b> After World War II, the United States tried to stop the spread of communism.', c: ['The Truman Doctrine of 1947 promised aid to Greece and Turkey to resist communist pressure.', 'The Monroe Doctrine of 1823 warned European powers to stay out of the Americas.', 'The United States used atomic bombs on Japan in 1945.', 'Many families moved to the suburbs in the 1950s.'],
        w: ['Best. It is a specific policy, from the right time, aimed at containing communism.', 'Wrong time. This was a policy from the early 1800s.', 'This helped end World War II. It was not a policy of stopping communism.', 'True, but it is about home life, not foreign policy.'] },
      { p: 6, q: '<b>Claim:</b> After Reconstruction, the federal government often failed to protect African Americans’ rights.', c: ['Plessy v. Ferguson (1896), when the Supreme Court allowed “separate but equal” segregation.', 'The Thirteenth Amendment ended slavery in 1865.', 'The Freedmen’s Bureau helped formerly enslaved people find work and schools.', 'Brown v. Board of Education (1954) ruled that school segregation was unconstitutional.'],
        w: ['Best. It is a specific ruling, from the right time, that let segregation stand.', 'This protected rights, and it happened during Reconstruction, not after it.', 'This protected rights, and it happened during Reconstruction.', 'This protected rights, and it came decades later.'] }] },

    { k: 'thesis', icon: '🎯', name: 'Fix the Thesis', sub: 'Turn a weak thesis into one that earns the point', kind: 'mc',
      lead: 'A strong thesis answers the question with a claim and a line of reasoning, and it is accurate. Pick the best rewrite of each weak thesis.', items: [
      { p: 5, q: '<b>Prompt:</b> Evaluate the extent to which the Civil War transformed the U.S. economy.<br><b>Weak thesis:</b> “The Civil War changed the economy a lot.” <i>(It restates the prompt and gives no reasons.)</i>', c: ['To a great extent, the Civil War transformed the economy because the end of slavery changed Southern labor, wartime laws like the Homestead Act and the Pacific Railway Act encouraged Western settlement, and Northern industry grew, although the South stayed mostly agricultural.', 'The Civil War had many effects on the economy, both good and bad.', 'The Civil War ended in 1865 after the Confederacy surrendered at Appomattox.', 'The Civil War did not change the economy because the South stayed poor.'],
        w: ['Best. It answers with an extent, gives reasons, and shows complexity with “although.”', 'Still vague. It makes no claim about how much changed and gives no reasons.', 'A fact, not an argument. It does not answer the prompt.', 'It oversimplifies. It ignores the end of slavery and the North’s growth, and it gives no line of reasoning.'] },
      { p: 7, q: '<b>Prompt:</b> Evaluate the extent to which the New Deal expanded the federal government’s role in American life.<br><b>Weak thesis:</b> “The New Deal helped some people but not everyone.” <i>(It never answers “to what extent,” and it gives no reasons.)</i>', c: ['The New Deal greatly expanded the federal government’s role because Social Security, bank deposit insurance, and the Wagner Act made Washington responsible for retirement, savings, and workers’ rights, although it did little to end segregation and left many farm and domestic workers out of Social Security.', 'The New Deal was a set of programs created by Franklin Roosevelt.', 'The New Deal expanded the government because Roosevelt was a good president.', 'The New Deal had good parts and bad parts.'],
        w: ['Best. It answers the extent, names specific programs as reasons, and qualifies its claim accurately.', 'A description, not an argument.', 'It gives a reason, but a vague opinion, not evidence-based reasoning.', 'Too vague. It makes no claim and gives no reasons.'] },
      { p: 3, q: '<b>Prompt:</b> Evaluate the extent to which British policies after 1763 caused colonial opposition.<br><b>Weak thesis:</b> “The American Revolution started because the colonists hated King George and wanted to be free from all government.” <i>(It is inaccurate and oversimplified.)</i>', c: ['To a great extent, British policies after 1763 caused colonial opposition because the Proclamation of 1763 limited settlement, new taxes like the Stamp Act were passed without colonial representation in Parliament, and the Coercive Acts punished Massachusetts, although colonial ideas about liberty also shaped how colonists responded.', 'British policies after 1763 made the colonists angry.', 'The colonists opposed Britain because they wanted lower taxes.', 'The colonists fought the French and Indian War and then the Revolution.'],
        w: ['Best. It names the extent, gives specific reasons, and adds a second cause (ideas) for complexity.', 'Too vague. It makes a claim but offers no reasons or examples.', 'Too narrow. It names one reason and ignores representation, western settlement, and the Coercive Acts.', 'A list of events, not an argument.'] },
      { p: 8, q: '<b>Prompt:</b> Evaluate the extent of change in women’s roles in the workforce from 1940 to 1980.<br><b>Weak thesis:</b> “Women worked in World War II and later too.” <i>(It is a fact with no claim and no reasons.)</i>', c: ['Women’s roles in the paid workforce changed greatly because wartime labor needs brought millions of women into factories, and later the women’s movement and laws like the Equal Pay Act and Title VII pushed for equal pay and opportunity, although many women stayed in low-paid jobs and faced discrimination.', 'Women had more rights in 1980 than in 1940.', 'Women’s roles did not change because they always worked at home.', 'World War II changed the roles of many people.'],
        w: ['Best. It gives an extent, specific reasons from both ends of the time period, and a limit on the claim.', 'Too vague. It does not say how or why.', 'Inaccurate. Millions of women worked for pay, and the laws and the economy changed a great deal.', 'Off target. It is not about women in the workforce from 1940 to 1980.'] }] },

    { k: 'context', icon: '🌎', name: 'Context Builder', sub: 'Choose the developments that help explain an event', kind: 'multi',
      lead: 'Contextualization means describing the broader situation before or during an event that helps explain it. Check every development that helps explain the event, and leave the rest blank.', items: [
      { p: 4, t: 'The rise of the abolition movement in the 1830s', intro: 'Which developments help explain it?', opts: [
        { s: 'The Second Great Awakening taught that people could reform society and fight sin.', ok: 1, w: 'Yes. Many abolitionists were religious reformers who saw slavery as a sin.' },
        { s: 'Cotton farming spread, and slavery grew larger and more profitable in the South.', ok: 1, w: 'Yes. As slavery expanded, opponents saw it as a growing national problem.' },
        { s: 'Northern states had ended slavery after the Revolution, and ideas of liberty were widely shared.', ok: 1, w: 'Yes. This gave abolitionists a model and a language to use.' },
        { s: 'The attack on Pearl Harbor in 1941.', ok: 0, w: 'No. It happened more than a century later.' },
        { s: 'The transcontinental railroad was completed in 1869.', ok: 0, w: 'No. It came decades after the 1830s.' },
        { s: 'The Spanish-American War of 1898.', ok: 0, w: 'No. It came much later and has nothing to do with this movement.' }] },
      { p: 7, t: 'The Progressive Era reforms of the early 1900s', intro: 'Which developments help explain them?', opts: [
        { s: 'Rapid industrialization created giant corporations with great power.', ok: 1, w: 'Yes. Reformers wanted to limit corporate power.' },
        { s: 'Crowded cities with poor housing and unsafe factories alarmed many Americans.', ok: 1, w: 'Yes. Urban problems drove demands for reform.' },
        { s: 'Muckraking journalists exposed problems in meatpacking, politics, and factories.', ok: 1, w: 'Yes. Their reporting built public pressure for change.' },
        { s: 'The Truman Doctrine of 1947.', ok: 0, w: 'No. It came about 40 years later and is about foreign policy.' },
        { s: 'The Embargo Act of 1807.', ok: 0, w: 'No. It happened a century earlier.' },
        { s: 'The Interstate Highway Act of 1956.', ok: 0, w: 'No. It came decades after the Progressive Era.' }] },
      { p: 7, t: 'The Great Migration of African Americans (1910s to 1940s)', intro: 'Which developments help explain it?', opts: [
        { s: 'Jim Crow laws and racial violence made life dangerous and unequal in the South.', ok: 1, w: 'Yes. Many Black families left to escape discrimination and violence.' },
        { s: 'World War I created factory jobs in the North while immigration slowed.', ok: 1, w: 'Yes. Northern employers needed workers, and wages were higher than in the South.' },
        { s: 'The boll weevil destroyed cotton crops, hurting farm income.', ok: 1, w: 'Yes. Crop losses made farm work in the South even harder to survive on.' },
        { s: 'The Supreme Court decided Brown v. Board of Education in 1954.', ok: 0, w: 'No. It came after the migration was well under way.' },
        { s: 'The Homestead Act of 1862.', ok: 0, w: 'No. It was about settling western land and happened earlier.' },
        { s: 'The Interstate Highway Act of 1956.', ok: 0, w: 'No. It came after the main waves of the Great Migration.' }] },
      { p: 8, t: 'The Civil Rights Movement of the 1950s', intro: 'Which developments help explain it?', opts: [
        { s: 'Black veterans returned from World War II and wanted the rights they had fought to defend.', ok: 1, w: 'Yes. Many veterans became leaders and organizers.' },
        { s: 'The NAACP’s legal campaign against segregation, leading to Brown v. Board of Education (1954).', ok: 1, w: 'Yes. The legal victory and the resistance to it energized the movement.' },
        { s: 'During the Cold War, segregation hurt America’s image abroad.', ok: 1, w: 'Yes. Leaders worried the world was watching, which added pressure for change.' },
        { s: 'The Indian Removal Act of 1830.', ok: 0, w: 'No. It is from more than a century earlier and about a different issue.' },
        { s: 'The Sedition Act of 1918.', ok: 0, w: 'No. It restricted speech in World War I and does not explain this movement.' },
        { s: 'President Reagan’s tax cuts of 1981.', ok: 0, w: 'No. They came after the movement’s main victories.' }] },
      { p: 4, t: 'The Indian Removal Act of 1830', intro: 'Which developments help explain it?', opts: [
        { s: 'Cotton farming expanded, and white planters wanted Native land in Georgia, Alabama, and Mississippi.', ok: 1, w: 'Yes. Demand for farmland was a driving force.' },
        { s: 'Andrew Jackson’s rise to the presidency, backed by settlers who wanted Native land opened.', ok: 1, w: 'Yes. Jackson supported removal, and settlers pressed the government to act.' },
        { s: 'Southern states passed laws trying to end Native nations’ self-government within their borders.', ok: 1, w: 'Yes. States like Georgia pressured Native nations and demanded federal action.' },
        { s: 'The Dawes Act of 1887.', ok: 0, w: 'No. It came more than 50 years later.' },
        { s: 'The Mexican-American War of 1846 to 1848.', ok: 0, w: 'No. It came after the Removal Act.' },
        { s: 'The Granger laws of the 1870s.', ok: 0, w: 'No. They were about railroad rates and came decades later.' }] },
      { p: 7, t: 'The Immigration Act of 1924', intro: 'Which developments help explain it?', opts: [
        { s: 'Fear of radicals and foreigners after World War I and the Russian Revolution (the Red Scare).', ok: 1, w: 'Yes. Fear and nativism made restriction popular.' },
        { s: 'Nativism grew, and the Ku Klux Klan gained members in the 1920s.', ok: 1, w: 'Yes. Anti-immigrant and anti-Catholic feeling pushed Congress toward limits.' },
        { s: 'Large numbers of immigrants had come from southern and eastern Europe since the 1880s.', ok: 1, w: 'Yes. Many native-born Americans were alarmed by this change, and the law set quotas to limit these groups.' },
        { s: 'The Mexican-American War of 1846.', ok: 0, w: 'No. It happened long before.' },
        { s: 'The Marshall Plan of 1948.', ok: 0, w: 'No. It came after.' },
        { s: 'The Dust Bowl of the 1930s.', ok: 0, w: 'No. It came after the law.' }] }] },

    { k: 'historians', icon: '⚖️', name: 'Historian vs. Historian', sub: 'Compare competing interpretations of the same events', kind: 'mc',
      lead: 'Historians study the same past and sometimes tell different stories. These are our own short summaries of different interpretations, written for practice. Read both and answer.', items: [
      { p: 8, q: '<b>The origins of the Cold War</b><br><b>Historian A:</b> The Soviet Union’s ideology and its takeover of Eastern Europe made conflict unavoidable. The United States responded to a real threat.<br><b>Historian B:</b> American economic power and its push for open markets alarmed the Soviets and made conflict worse. Both sides shaped the conflict.<br><br>Which evidence best supports Historian A?', c: ['Soviet-backed communist governments took power across Eastern Europe in the late 1940s.', 'The Marshall Plan tied Western Europe’s economies to American markets.', 'The United States was the only country with the atomic bomb in 1945.', 'American businesses wanted to sell goods overseas after the war.'],
        w: ['Best. This is Soviet action in Eastern Europe, which is the kind of evidence Historian A uses.', 'This supports Historian B, who focuses on American economic goals.', 'This could support either. It does not point to Soviet aggression.', 'This supports Historian B.'] },
      { p: 8, q: '<b>The origins of the Cold War</b><br><b>Historian A:</b> The Soviet Union’s ideology and its takeover of Eastern Europe made conflict unavoidable. The United States responded to a real threat.<br><b>Historian B:</b> American economic power and its push for open markets alarmed the Soviets and made conflict worse. Both sides shaped the conflict.<br><br>What do the two historians mainly disagree about?', c: ['Which country’s actions and goals were the main cause of the conflict.', 'Whether the Cold War took place.', 'The dates of the Cold War.', 'Whether the United States won World War II.'],
        w: ['Best. They use similar facts but disagree about whose goals mattered most.', 'They both agree it happened. Historians disagree about why.', 'The dates are not what they dispute.', 'Neither mentions this, and no one disputes it.'] },
      { p: 5, q: '<b>Reconstruction</b><br><b>Historian A (early 1900s):</b> Reconstruction failed because corrupt Northern outsiders and uneducated Black officials ruined the South.<br><b>Historian B (today):</b> Reconstruction was a hopeful attempt to build equal citizenship. It was defeated by white violence and by Northern loss of interest.<br><br>Why do most historians today accept Historian B’s view over Historian A’s?', c: ['Historian B uses evidence Historian A ignored, including the voices of Black Americans, and Historian A’s claims rested on racist assumptions.', 'Historian B is more recent, and newer books are always right.', 'Historian A was a bad writer.', 'Historians today avoid taking sides.'],
        w: ['Best. Strong interpretations rest on a wider range of evidence. Historian A’s view reflected the racism of his time.', 'Newer is not automatically better. What matters is the evidence and the reasoning.', 'Writing style is not the reason. The evidence and assumptions are.', 'Historians do take positions and defend them with evidence.'] },
      { p: 7, q: '<b>The New Deal</b><br><b>Historian A:</b> The New Deal brought the country out of the Depression and permanently changed how Americans expected the government to help them.<br><b>Historian B:</b> The New Deal was too limited. Heavy spending for World War II, not New Deal programs, ended the Depression, and many people were left out of its benefits.<br><br>Which evidence best supports Historian B?', c: ['Unemployment stayed high through the late 1930s, even after a sharp downturn in 1937, and fell quickly once war production began.', 'The Social Security Act created national insurance for the elderly in 1935.', 'The Civilian Conservation Corps put young men to work on public lands.', 'Bank deposits were insured after 1933.'],
        w: ['Best. This suggests the war, more than the New Deal, ended the Depression.', 'This shows the New Deal making lasting changes, which supports Historian A.', 'This shows New Deal programs helping people, which supports Historian A.', 'This shows lasting reform, which supports Historian A.'] },
      { p: 7, q: '<b>The New Deal</b><br><b>Historian A:</b> The New Deal brought the country out of the Depression and permanently changed how Americans expected the government to help them.<br><b>Historian B:</b> The New Deal was too limited. Heavy spending for World War II, not New Deal programs, ended the Depression, and many people were left out of its benefits.<br><br>Which evidence best supports the part of Historian B’s claim about people left out?', c: ['The original Social Security Act did not cover most farm workers and domestic workers, who were disproportionately Black and Latino.', 'The Works Progress Administration employed millions of people.', 'Roosevelt won four elections.', 'The Tennessee Valley Authority built dams that produced electricity.'],
        w: ['Best. It is a specific example of a program that excluded groups of workers.', 'This shows people being helped, so it does not support the claim.', 'This does not address who was left out.', 'This shows a program with benefits, not people left out.'] },
      { p: 6, q: '<b>The American West</b><br><b>Historian A (1890s):</b> The frontier shaped American democracy and individualism. Settlers moved west and built a new society.<br><b>Historian B (recent):</b> The West was a place of conquest and many cultures, not an empty frontier. Native nations, Mexican Americans, and Chinese workers were central to its story.<br><br>Which evidence best supports Historian B?', c: ['Native nations lived across the West, and Mexican Americans and Chinese immigrants built its ranches, mines, and railroads.', 'The Homestead Act gave land to settlers.', 'Many families traveled west in covered wagons.', 'Farmers on the Great Plains grew wheat.'],
        w: ['Best. It shows the West was already populated and shaped by many peoples.', 'This is evidence about settlers, which fits Historian A’s focus.', 'This fits Historian A’s focus on settlers.', 'This fits Historian A’s story of settlement.'] }] },

    { k: 'perspective', icon: '🔭', name: 'Which Perspective?', sub: 'Work out how an author’s background shapes a source', kind: 'mc',
      lead: 'Every source comes from someone with a background, a purpose, and an audience. That does not make a source useless. It tells you how to use it. Sources here are described in our words.', items: [
      { p: 3, q: '<b>Source:</b> A letter from a wealthy Virginia planter who held enslaved people, written in 1787, arguing that the new Constitution should protect property.<br><br>How might his background shape the source?', c: ['He had a personal stake in protecting property, including enslaved people, so we should ask whether his arguments serve his own interests.', 'His wealth makes him more accurate than ordinary people.', 'His view is useless because he was rich.', 'His background has no effect on what he wrote.'],
        w: ['Best. A source’s author may benefit from the position he argues for.', 'Wealth does not make someone more accurate.', 'The source is not useless. It shows what wealthy slaveholders wanted protected. Historians use it with care.', 'Background always matters. Here it explains why property was his priority.'] },
      { p: 4, q: '<b>Source:</b> Frederick Douglass’s 1852 Fourth of July speech in Rochester, New York. Douglass had escaped slavery and was an abolitionist speaking to a mostly white audience.<br><br>What does his background add?', c: ['His own experience of slavery gives strong evidence about its reality, and his purpose was to persuade, so he chose his words to move his listeners.', 'Because he was an abolitionist, nothing he said can be trusted.', 'Because he was formerly enslaved, he could not understand American government.', 'His audience does not matter for understanding the speech.'],
        w: ['Best. First-hand experience adds evidence, and knowing his purpose helps you read his choices.', 'Having a point of view does not make a source untrustworthy. Historians check claims against other evidence.', 'This is untrue and unfair. Douglass was a skilled writer and thinker about American law and politics.', 'The audience matters a great deal. He chose arguments for listeners who celebrated the holiday.'] },
      { p: 6, q: '<b>Source:</b> A newspaper editorial from the 1890s urging war with Spain. The paper was owned by a man whose newspaper competed with others for readers.<br><br>How might the newspaper’s business shape the source?', c: ['Papers sold more copies with dramatic war stories, so we should expect exaggeration and check other sources.', 'Newspapers always report only the plain facts.', 'Business has no effect on journalism.', 'The editorial is useless to historians.'],
        w: ['Best. Competition for readers gave editors a reason to exaggerate. This is called yellow journalism.', 'Newspapers have audiences, owners, and goals.', 'Business goals often shaped what was printed.', 'It is useful. It shows how the press stirred up support for war.'] },
      { p: 7, q: '<b>Source:</b> A photograph of a struggling farm family from the 1930s, taken by a photographer working for a federal agency that wanted to build support for aid programs.<br><br>What is the best way to use it?', c: ['It shows real conditions, but it was taken to build support for aid, so ask what the photographer chose to show.', 'It is a perfect, unbiased record of every family.', 'It cannot be used because it was government work.', 'It shows nothing about the Depression.'],
        w: ['Best. A photograph is real evidence, and the photographer’s purpose shapes what is shown.', 'Photographs show one moment, chosen by the photographer.', 'Government sources are still valuable. Check the purpose.', 'It shows hardship, though not the whole picture.'] },
      { p: 4, q: '<b>Source:</b> A petition from the 1830s by the leader of the Cherokee Nation to the U.S. Congress, asking it not to force the Cherokee from their land.<br><br>What does his perspective help explain?', c: ['He spoke for a people whose land was at stake and addressed lawmakers who could stop removal, so he stressed treaties and legal rights.', 'He wrote only for Cherokee readers.', 'He wanted to help the government move the Cherokee.', 'His position makes the petition untrustworthy.'],
        w: ['Best. His purpose and audience explain his arguments.', 'The audience was Congress, not only the Cherokee people.', 'He opposed removal.', 'The petition is valuable evidence of Cherokee resistance and legal arguments.'] },
      { p: 8, q: '<b>Source:</b> An FBI memo from the 1960s about Martin Luther King Jr. The FBI was then trying to discredit him.<br><br>What is the best way to read it?', c: ['It tells us at least as much about the FBI’s goals as it does about King, so read it with those goals in mind.', 'It is a neutral report that tells the whole truth about King.', 'It proves King was a danger to the country.', 'It cannot teach us anything.'],
        w: ['Best. The author’s purpose shapes the memo. It is evidence of government surveillance and efforts to harm King.', 'The FBI had a purpose. It was not neutral.', 'The memo does not prove that. It reflects the FBI’s own aims.', 'It teaches a lot about government surveillance and the FBI’s goals.'] }] },

    { k: 'cause', icon: '🧪', name: 'Correlation or Causation?', sub: 'Decide whether the evidence really shows one thing caused another', kind: 'mc',
      lead: 'Two things happening together does not prove that one caused the other. Decide how well each conclusion is supported.', items: [
      { p: 6, q: 'Cities grew fast in the late 1800s, and so did immigration. <b>Conclusion:</b> “Immigration alone caused city growth.”', c: ['Not fully supported. Immigration helped, but cities also grew because factories offered jobs and farm machines pushed rural Americans off the land.', 'Fully supported, because both happened at the same time.', 'Unsupported, because immigration had nothing to do with it.', 'Fully supported, because immigrants lived in cities.'],
        w: ['Best. It recognizes a real link and other causes.', 'Happening at the same time is not enough. Other causes matter too.', 'Too far the other way. Immigration was a real cause.', 'Where people lived does not prove it was the only cause.'] },
      { p: 8, q: 'Car ownership and suburbs boomed in the 1950s, and the interstate highway system was started then. <b>Conclusion:</b> “Highways were the only cause of the suburban boom.”', c: ['Not fully supported. Highways helped, but GI Bill loans, cheap new housing, and rising incomes also drove it.', 'Fully supported, because highways connect suburbs to cities.', 'Unsupported, because highways had no effect.', 'Fully supported, because suburbs grew in the 1950s.'],
        w: ['Best. It credits highways without ignoring other causes.', 'Highways mattered, but they were not the only cause.', 'Too far. Highways did make suburban commuting easier.', 'Timing alone does not show a single cause.'] },
      { p: 7, q: 'The stock market crashed in October 1929, and the Great Depression followed. <b>Conclusion:</b> “The crash alone caused the Depression.”', c: ['Not fully supported. The crash was a trigger, but bank failures, overproduction, unequal wealth, and falling demand also deepened the Depression.', 'Fully supported, because the crash came first.', 'Unsupported, because the crash was not important at all.', 'Fully supported, because stock prices fell.'],
        w: ['Best. The crash mattered, and other causes were at work.', 'Coming first does not make something the only cause.', 'The crash did matter. It shook confidence and the banking system.', 'Falling stock prices were a result of deeper problems as well as a cause.'] },
      { p: 6, q: 'Black men’s voting in the South dropped sharply in the 1890s, right after states passed poll taxes and literacy tests. <b>Conclusion:</b> “These laws helped cause the drop.”', c: ['Well supported. The timing fits, and the people who wrote the laws openly said their goal was to keep Black men from voting.', 'Unsupported, because the laws did not mention race.', 'Unsupported, because correlation never shows causation.', 'Unsupported, because Black men did not want to vote.'],
        w: ['Best. Timing plus direct evidence of intent makes a strong case for cause.', 'The laws did not name race, but their authors’ own statements and the results show their purpose.', 'Correlation alone is not proof, but here there is more than correlation: direct evidence of the laws’ purpose.', 'False. Black men voted in large numbers when they could, and many risked violence to do so.'] },
      { p: 4, q: 'Cotton production rose sharply in the early 1800s, and so did the number of enslaved people in the Deep South. <b>Conclusion:</b> “Cotton demand helped drive the expansion of slavery.”', c: ['Well supported. Cotton planters wanted more labor, and the domestic slave trade forcibly moved large numbers of enslaved people to the Deep South.', 'Unsupported, because the two just happened at the same time.', 'Unsupported, because the cotton gin ended slavery.', 'Unsupported, because cotton was grown only in the North.'],
        w: ['Best. There is a direct mechanism: planters bought and moved enslaved people to grow cotton.', 'There is more than timing. Records show the connection.', 'The cotton gin made slavery more profitable and expanded it.', 'Cotton was grown mostly in the South.'] },
      { p: 8, q: 'The birth rate rose after World War II (the baby boom), and so did television sales. <b>Conclusion:</b> “Television caused the baby boom.”', c: ['Not supported. Both rose because of postwar prosperity and optimism, and there is no sign that television caused births.', 'Fully supported, because both rose together.', 'Well supported, because television was new.', 'Fully supported, because families watched television together.'],
        w: ['Best. A shared cause, not a link between the two, explains both trends.', 'Rising together does not show that one caused the other.', 'Being new does not make something a cause.', 'Watching together does not explain births.'] }] },

    { k: 'anachro', icon: '🕵️', name: 'Spot the Anachronism', sub: 'Find what does not belong in the time period', kind: 'flag',
      lead: 'An anachronism is something placed in the wrong time. Tap each line that could not have happened in the scene’s time, then check.', items: [
      { p: 2, t: 'A colonial farmer’s diary, 1750s', intro: 'Two lines do not belong.', lines: [
        { s: 'I rose before dawn to milk the cows.' },
        { s: 'Then I read news from London in the Pennsylvania Gazette.' },
        { s: 'At noon I took the railroad to the market in town.', bad: 1, w: 'Railroads did not run in the colonies. They arrived in the United States in the 1830s.' },
        { s: 'In the evening we lit candles and ate bread and salted pork.' },
        { s: 'I listened to the radio for word of French troops near the Ohio River.', bad: 1, w: 'Radio was not invented until the late 1800s and was not common in homes until the 1920s.' }] },
      { p: 5, t: 'A Union soldier’s letter, 1863', intro: 'Two lines do not belong.', lines: [
        { s: 'We marched all day with rifles on our shoulders.' },
        { s: 'We heard that President Lincoln’s Emancipation Proclamation took effect on New Year’s Day.' },
        { s: 'Please write soon. The mail may reach me by airplane.', bad: 1, w: 'Airplanes did not exist until 1903.' },
        { s: 'We eat hardtack and coffee almost every day.' },
        { s: 'Today I saw a tank rolling through the field.', bad: 1, w: 'Tanks were first used in World War I, in 1916.' }] },
      { p: 6, t: 'An immigrant arriving in New York, 1895', intro: 'Two lines do not belong.', lines: [
        { s: 'The steamship from Italy took about two weeks.' },
        { s: 'Inspectors checked us at Ellis Island.' },
        { s: 'I took the subway to the Bronx.', bad: 1, w: 'New York’s subway did not open until 1904.' },
        { s: 'My cousin found me work in a garment shop.' },
        { s: 'I was told the new quota law of 1924 might limit my relatives from coming.', bad: 1, w: 'The quota law came in 1924, almost thirty years later.' }] },
      { p: 7, t: 'A family during the Depression, 1930s', intro: 'Two lines do not belong.', lines: [
        { s: 'We listened to President Roosevelt’s fireside chats on the radio.' },
        { s: 'My uncle found work in the Civilian Conservation Corps.' },
        { s: 'We watched the evening news on our television every night.', bad: 1, w: 'Television was not in most homes until the 1950s.' },
        { s: 'Our bank closed during the bank holiday of 1933.' },
        { s: 'My brother joined the Peace Corps.', bad: 1, w: 'The Peace Corps was created in 1961.' },
        { s: 'Dust storms ruined farms across the Great Plains.' }] },
      { p: 3, t: 'Boston, 1773', intro: 'Two lines do not belong.', lines: [
        { s: 'Colonists protested the Tea Act by dumping tea into Boston Harbor.' },
        { s: 'Samuel Adams helped organize the Sons of Liberty.' },
        { s: 'Congress in Washington passed a new tax on the colonies.', bad: 1, w: 'There was no United States Congress or Washington, D.C. in 1773. Britain’s Parliament made the tax laws.' },
        { s: 'British soldiers in red coats stood guard in the city.' },
        { s: 'The president told the colonists to obey the law.', bad: 1, w: 'There was no American president in 1773. The king and his governors ruled the colonies.' }] },
      { p: 8, t: 'A suburban family in the 1950s', intro: 'Two lines do not belong.', lines: [
        { s: 'Dad bought our house in the new suburb with a GI Bill loan.' },
        { s: 'We drove on the new interstate highway.' },
        { s: 'He also bought a personal computer for the family to use.', bad: 1, w: 'Personal computers did not reach homes until the late 1970s and 1980s.' },
        { s: 'The kids watched television shows after school.' },
        { s: 'My sister texted her friends from her bedroom.', bad: 1, w: 'Text messaging came to ordinary people in the 1990s and 2000s.' }] }] }
  ];
  /* ---------- more rounds (2026-12-16): fills in Periods 1, 2, 5, and 9 ---------- */
  var MORE = {
    change: [
      { p: 1, t: 'Native America before and after 1492', intro: 'Contact with Europeans began in 1492. What changed by 1607, and what did not?', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Native peoples lived in many different societies with their own governments, languages, and ways of life.', a: 1, w: 'This stayed the same. Native America remained diverse across North America.' },
        { s: 'Diseases from Europe spread through Native communities.', a: 0, w: 'This changed. Native people had no earlier exposure to diseases like smallpox, and they spread widely.' },
        { s: 'New crops and animals crossed the Atlantic in both directions (the Columbian Exchange).', a: 0, w: 'This changed. Horses, cattle, and wheat came to the Americas, and maize, potatoes, and tomatoes went to Europe.' },
        { s: 'In most of North America, Native nations still farmed, traded, and governed themselves.', a: 1, w: 'This stayed the same. Spanish colonies had begun, but most Native nations still controlled their own lands.' }] },
      { p: 2, t: 'Colonial labor and society, 1607 to 1754', intro: 'What changed in the English colonies, and what lasted?', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Southern planters relied more and more on enslaved Africans instead of indentured servants.', a: 0, w: 'This changed. By the early 1700s, slavery had become the main source of labor in the Southern colonies.' },
        { s: 'Most colonists made their living by farming.', a: 1, w: 'This stayed the same. Even as ports grew, most people lived and worked on farms.' },
        { s: 'Married women had few legal rights over property or earnings.', a: 1, w: 'This stayed the same. Under English law, a married woman’s property generally belonged to her husband.' },
        { s: 'The colonial population grew rapidly, and new colonies were founded.', a: 0, w: 'This changed. Immigration, enslaved people forced into the colonies, and natural growth increased the population.' }] },
      { p: 5, t: 'The lives of African Americans, 1860 to 1877', intro: 'The Civil War and Reconstruction changed the law. What changed in practice, and what did not?', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Slavery was abolished by the Thirteenth Amendment.', a: 0, w: 'This changed. Slavery was ended in law throughout the United States in 1865.' },
        { s: 'Black men gained the legal right to vote and held public office in the South.', a: 0, w: 'This changed. The Fifteenth Amendment and Reconstruction governments opened politics to Black men for the first time.' },
        { s: 'White supremacist violence against Black Americans continued, led by groups like the Ku Klux Klan.', a: 1, w: 'This continued. Violence was used to stop Black Americans from voting and to take back political control.' },
        { s: 'Many Black Southerners still worked land owned by white landowners, often through sharecropping.', a: 1, w: 'This largely stayed the same. Most freedpeople had no land of their own, and sharecropping kept many in debt.' }] },
      { p: 6, t: 'Native nations in the West, 1865 to 1890', intro: 'The U.S. government pushed west. What changed, and what lasted?', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'The federal government confined most Native nations to reservations, often on poor land.', a: 0, w: 'This changed. Native nations lost most of their homelands and the freedom to move across them.' },
        { s: 'Native peoples resisted through warfare, negotiation, and the courts.', a: 1, w: 'This stayed the same. Native nations had resisted since the first European contact and kept doing so.' },
        { s: 'The Dawes Act of 1887 tried to break up shared tribal land into individual plots.', a: 0, w: 'This changed. The law aimed to force assimilation, and Native nations lost millions of acres.' },
        { s: 'Settlers and the government wanted Native land.', a: 1, w: 'This stayed the same. Demand for land had driven policy since colonial times.' }] },
      { p: 9, t: 'Immigration to the United States, 1980 to 2020', intro: 'Compare immigration before and after the Immigration Act of 1965 had its full effect.', a: ['Changed', 'Stayed the same'], rows: [
        { s: 'Most new immigrants came from Latin America and Asia rather than from Europe.', a: 0, w: 'This changed. The 1965 law ended national-origin quotas that had favored Europe.' },
        { s: 'Immigration remained hotly debated, and many people called for limits.', a: 1, w: 'This stayed the same. Debate over who should be allowed to come has run through American history.' },
        { s: 'The Hispanic and Asian American populations grew much larger.', a: 0, w: 'This changed. These groups became a much larger share of the population.' },
        { s: 'Many immigrants came seeking work, safety, or family reunion.', a: 1, w: 'This stayed the same. These reasons have brought people to the United States for centuries.' }] }],

    evidence: [
      { p: 1, q: '<b>Claim:</b> Before 1492, Native American societies built large, organized communities.', c: ['Cahokia, near present-day St. Louis, had huge earthen mounds and thousands of residents around the year 1100.', 'Columbus landed in the Bahamas in 1492.', 'Spanish missionaries built missions in California in the 1700s.', 'Many Native people hunted deer.'],
        w: ['Best. It is a specific example from before contact that shows a large, planned community.', 'True, but this was a European arrival, not evidence of Native societies before 1492.', 'Wrong time. It happened centuries after 1492.', 'Too vague. Hunting does not show large, organized communities.'] },
      { p: 2, q: '<b>Claim:</b> English colonial governments in the 1600s gave some colonists a voice in decisions.', c: ['Virginia’s House of Burgesses, created in 1619, was an elected assembly (though only some white men could vote for it).', 'The Navigation Acts of the 1650s controlled colonial trade.', 'The Salem witch trials took place in 1692.', 'Most colonists were Protestant.'],
        w: ['Best. It is a specific example of elected representation, from the right time.', 'This shows England controlling the colonies, not colonists having a voice.', 'This is a historical event, but it does not show colonists taking part in government.', 'Too vague. A religious group says nothing about government.'] },
      { p: 5, q: '<b>Claim:</b> Reconstruction expanded the legal rights of African Americans.', c: ['The Fourteenth Amendment (1868) defined citizenship and promised equal protection of the laws.', 'The Black Codes of 1865 and 1866 limited the freedom of formerly enslaved people.', 'Plessy v. Ferguson (1896) allowed segregation.', 'Sharecropping kept many Black farmers in debt.'],
        w: ['Best. It is a specific constitutional change that expanded rights.', 'This shows Southern states limiting rights, the opposite of the claim.', 'Wrong time, and it limited rights.', 'This shows limits on freedom, not expanded rights.'] },
      { p: 5, q: '<b>Claim:</b> Fights over the spread of slavery pushed the nation toward war in the 1850s.', c: ['The Kansas-Nebraska Act of 1854 let settlers vote on slavery, which led to violence in “Bleeding Kansas.”', 'The Missouri Compromise of 1820 drew a line for slavery in the Louisiana Territory.', 'Cotton exports increased during the 1850s.', 'Abraham Lincoln was born in Kentucky in 1809.'],
        w: ['Best. It is a specific event from the right decade that shows violence over slavery’s expansion.', 'This was an earlier compromise, from the 1820s, not the 1850s.', 'True, but it does not show a conflict that pushed the nation toward war.', 'True, but it is a fact about Lincoln’s life, not about the conflict.'] },
      { p: 9, q: '<b>Claim:</b> Since 1980, Americans have argued about how big a role the federal government should play in the economy.', c: ['The Affordable Care Act (2010) created a major federal role in health insurance, and opponents challenged it in Congress and the courts.', 'The Sherman Antitrust Act was passed in 1890.', 'Many Americans use smartphones.', 'The Cold War ended in 1991.'],
        w: ['Best. It is a specific, recent law that sparked a national argument about government’s role.', 'Wrong time. It is more than 90 years earlier.', 'True, but it says nothing about the debate over government.', 'This is about foreign policy, not the economy.'] }],

    thesis: [
      { p: 2, q: '<b>Prompt:</b> Evaluate the extent to which the Great Awakening changed colonial society.<br><b>Weak thesis:</b> “The Great Awakening was a religious revival.” <i>(It describes the event but makes no argument.)</i>', c: ['The First Great Awakening changed colonial society to a moderate extent because it challenged traditional church authority, encouraged ordinary people to judge preachers for themselves, and linked colonists across regions, although local governments and the slave economy stayed largely the same.', 'The Great Awakening changed everything in the colonies.', 'Many colonists went to church in the 1700s.', 'Jonathan Edwards was a famous preacher.'],
        w: ['Best. It gives an extent, specific reasons, and what stayed the same.', 'Too extreme. Many parts of colonial life did not change.', 'A fact, not an argument.', 'A fact about one person. It does not answer the prompt.'] },
      { p: 6, q: '<b>Prompt:</b> Evaluate the extent to which industrialization changed American society from 1865 to 1900.<br><b>Weak thesis:</b> “Industrialization changed society in many ways.” <i>(It is vague and gives no reasons.)</i>', c: ['Industrialization changed American society to a great extent because factories drew millions of people into cities, immigrants and women entered the industrial workforce, and a few owners built huge fortunes while workers organized unions, although many Americans, especially in the rural South, still farmed.', 'Industrialization was good for the economy.', 'Industrialization caused cities to grow, and cities were crowded.', 'Industrialization did not change society because most people were farmers.'],
        w: ['Best. It answers the extent, gives three specific reasons, and adds a limit.', 'It names a single vague effect and ignores society.', 'This is only one effect, with no extent and no reasoning.', 'Inaccurate. Farming continued, but cities, work, and wealth changed greatly.'] },
      { p: 8, q: '<b>Prompt:</b> Evaluate the extent to which the Civil Rights Movement changed American society from 1954 to 1968.<br><b>Weak thesis:</b> “The Civil Rights Movement helped African Americans.” <i>(It makes no claim about extent and gives no reasons.)</i>', c: ['To a great extent, the Civil Rights Movement changed American society because court rulings, protests, and federal laws like the Civil Rights Act of 1964 and the Voting Rights Act of 1965 ended legal segregation and protected the right to vote, although economic inequality and discrimination in housing and jobs continued.', 'The Civil Rights Movement involved many marches and speeches.', 'The Civil Rights Movement changed nothing because racism still existed.', 'Martin Luther King Jr. was the leader of the Civil Rights Movement.'],
        w: ['Best. It names the extent, gives specific reasons, and acknowledges what did not change.', 'Describes activity but makes no argument.', 'Too extreme. Legal segregation ended and voting rights were protected.', 'A fact about one leader. It does not answer the question.'] },
      { p: 9, q: '<b>Prompt:</b> Evaluate the extent to which the end of the Cold War changed U.S. foreign policy.<br><b>Weak thesis:</b> “The Cold War ended and U.S. foreign policy changed.” <i>(It restates the prompt.)</i>', c: ['The end of the Cold War changed U.S. foreign policy to a moderate extent because the Soviet threat that had guided policy since 1947 disappeared and attention shifted toward terrorism and interventions abroad, although the United States kept large military commitments and alliances like NATO.', 'The end of the Cold War changed U.S. foreign policy completely.', 'The Soviet Union broke apart in 1991.', 'The United States stopped caring about the world after 1991.'],
        w: ['Best. It gives an extent, reasons tied to the time period, and a limit.', 'Too extreme. Many alliances and commitments continued.', 'A fact, not an argument.', 'Inaccurate. The United States remained deeply involved around the world.'] }],

    context: [
      { p: 1, t: 'The Spanish voyages across the Atlantic in 1492', intro: 'Which developments help explain them?', opts: [
        { s: 'European rulers and merchants wanted new trade routes to Asia and its wealth.', ok: 1, w: 'Yes. Asian goods like spices and silk were highly valued, and land routes were costly.' },
        { s: 'Spain had just completed the Reconquista, and its monarchs wanted to build power and wealth.', ok: 1, w: 'Yes. A stronger Spanish crown was ready to fund overseas ventures.' },
        { s: 'Portuguese explorers had been improving navigation and sailing along Africa’s coast.', ok: 1, w: 'Yes. Advances in ships and navigation made long ocean voyages possible.' },
        { s: 'The Boston Tea Party of 1773.', ok: 0, w: 'No. It happened almost 300 years later.' },
        { s: 'The invention of the telegraph in the 1840s.', ok: 0, w: 'No. It came centuries later.' },
        { s: 'The American Civil War.', ok: 0, w: 'No. It came more than 350 years later.' }] },
      { p: 2, t: 'The Salem witch trials of 1692', intro: 'Which developments help explain them?', opts: [
        { s: 'Puritans strongly believed that the devil was active in the world.', ok: 1, w: 'Yes. Religious beliefs shaped how people explained misfortune.' },
        { s: 'Fear and stress after frontier wars with Native peoples hit Massachusetts communities.', ok: 1, w: 'Yes. Refugees and anxiety from the wars added to tension.' },
        { s: 'Conflicts over land, status, and church leadership divided neighbors in Salem.', ok: 1, w: 'Yes. Many accusations followed old local rivalries.' },
        { s: 'The Stamp Act of 1765.', ok: 0, w: 'No. It came about 70 years later.' },
        { s: 'The Declaration of Independence in 1776.', ok: 0, w: 'No. It came more than 80 years later.' },
        { s: 'The Louisiana Purchase of 1803.', ok: 0, w: 'No. It came more than a century later.' }] },
      { p: 5, t: 'The secession of Southern states in 1860 and 1861', intro: 'Which developments help explain it?', opts: [
        { s: 'Abraham Lincoln was elected president on a platform that opposed the spread of slavery into the territories.', ok: 1, w: 'Yes. Southern leaders said this threatened slavery’s future.' },
        { s: 'Violence over slavery in Kansas and the Fugitive Slave Act deepened the divide between North and South in the 1850s.', ok: 1, w: 'Yes. Years of conflict made compromise harder.' },
        { s: 'The Supreme Court’s Dred Scott decision (1857) said Congress could not ban slavery in the territories, which angered many Northerners.', ok: 1, w: 'Yes. It intensified the fight over slavery’s expansion.' },
        { s: 'The Spanish-American War of 1898.', ok: 0, w: 'No. It came almost 40 years later.' },
        { s: 'The Great Depression of the 1930s.', ok: 0, w: 'No. It came 70 years later.' },
        { s: 'The launch of Sputnik in 1957.', ok: 0, w: 'No. It came almost a century later.' }] },
      { p: 9, t: 'The September 11, 2001 attacks and the response', intro: 'Which developments help explain the setting?', opts: [
        { s: 'With the Cold War over, the United States was the world’s only superpower, with military bases in the Middle East after the Gulf War of 1991.', ok: 1, w: 'Yes. The U.S. presence in the region was a major grievance for al-Qaeda.' },
        { s: 'Al-Qaeda had attacked American targets before, including the 1993 World Trade Center bombing and the 1998 embassy bombings.', ok: 1, w: 'Yes. These earlier attacks showed the group’s intentions and gave warnings.' },
        { s: 'The United States had long been involved in Middle Eastern politics and oil.', ok: 1, w: 'Yes. This history shaped how the region saw U.S. actions.' },
        { s: 'The Marshall Plan of 1948.', ok: 0, w: 'No. It was about rebuilding Europe more than 50 years earlier.' },
        { s: 'The Spanish-American War of 1898.', ok: 0, w: 'No. It happened a century earlier.' },
        { s: 'The Great Society programs of the 1960s.', ok: 0, w: 'No. They were domestic programs and do not explain these attacks.' }] }],

    historians: [
      { p: 3, q: '<b>The American Revolution</b><br><b>Historian A:</b> The Revolution was mainly a struggle over ideas. Colonists believed deeply in liberty and natural rights and defended them against British rule.<br><b>Historian B:</b> The Revolution was driven by economic interests and by conflicts among colonists. Ordinary people, women, enslaved people, and Native peoples each had their own reasons to join or resist it.<br><br>Which evidence best supports Historian A?', c: ['Colonial writers and speakers repeatedly argued about natural rights and “no taxation without representation.”', 'Many enslaved people escaped to British lines after the British offered freedom.', 'Merchants joined boycotts that protected their business.', 'Native nations chose sides based on which side seemed more likely to protect their land.'],
        w: ['Best. It points to the role of ideas, the heart of Historian A’s argument.', 'This supports Historian B. Enslaved people had their own stake in the war.', 'This supports Historian B’s focus on economic interests.', 'This supports Historian B’s focus on different groups with different goals.'] },
      { p: 3, q: '<b>The American Revolution</b><br><b>Historian A:</b> The Revolution was mainly a struggle over ideas. Colonists believed deeply in liberty and natural rights and defended them against British rule.<br><b>Historian B:</b> The Revolution was driven by economic interests and by conflicts among colonists. Ordinary people, women, enslaved people, and Native peoples each had their own reasons to join or resist it.<br><br>Which evidence best supports Historian B?', c: ['Many enslaved people escaped to British lines after the British promised freedom, showing they saw the war’s meaning for liberty differently.', 'The Declaration of Independence declared that all men are created equal.', 'Thomas Paine’s Common Sense argued against monarchy.', 'Colonial leaders debated the nature of liberty in pamphlets.'],
        w: ['Best. It shows groups with different stakes and goals, as Historian B argues.', 'This is evidence about the ideas of the Revolution, which supports Historian A.', 'This supports Historian A’s focus on ideas.', 'This supports Historian A’s focus on ideas.'] },
      { p: 6, q: '<b>Business leaders of the late 1800s</b><br><b>Historian A:</b> Business leaders like Carnegie and Rockefeller were “captains of industry.” They built efficient companies that lowered prices and powered economic growth.<br><b>Historian B:</b> They were “robber barons.” They gained power by crushing competitors, bribing officials, and paying workers poorly.<br><br>Which evidence best supports Historian B?', c: ['At Homestead in 1892, Carnegie Steel brought in armed guards to break a strike by its workers.', 'Steel prices fell as production grew more efficient.', 'Carnegie gave money to build public libraries.', 'American factories produced more goods than ever before.'],
        w: ['Best. It shows an owner using force against workers, which fits Historian B’s portrait.', 'This supports Historian A’s focus on efficiency.', 'This supports Historian A’s focus on contributions.', 'This supports Historian A’s focus on growth.'] },
      { p: 6, q: '<b>Business leaders of the late 1800s</b><br><b>Historian A:</b> Business leaders like Carnegie and Rockefeller were “captains of industry.” They built efficient companies that lowered prices and powered economic growth.<br><b>Historian B:</b> They were “robber barons.” They gained power by crushing competitors, bribing officials, and paying workers poorly.<br><br>Which statement best describes why historians now often combine the two views?', c: ['Both views are partly supported by evidence: these men built enormous businesses and also used harsh and sometimes unfair methods.', 'Historians cannot decide between any interpretations.', 'One of the views was proven completely false.', 'Historians stopped studying business leaders.'],
        w: ['Best. Strong interpretations account for evidence on both sides without ignoring real harm.', 'Historians do weigh evidence, and they often agree on key facts.', 'Neither view is entirely false. Each highlights real evidence.', 'Business history is still actively studied.'] }],

    perspective: [
      { p: 1, q: '<b>Source:</b> An account from the 1500s by a Spanish priest who saw the treatment of Native people in the Caribbean, written to persuade the Spanish king to protect them.<br><br>How should we use it?', c: ['He saw events first-hand and wrote to persuade the king, so he stressed Spanish cruelty. It is valuable evidence, and we should compare it with other sources.', 'It is worthless because he was Spanish.', 'It proves every detail is exact.', 'His purpose does not matter.'],
        w: ['Best. First-hand experience and a clear purpose both shape the source.', 'Being Spanish did not make him unreliable. He criticized his own countrymen.', 'No source proves every detail. Compare it with other evidence.', 'Purpose and audience always matter.'] },
      { p: 2, q: '<b>Source:</b> A sermon from 1630 by a Puritan leader to settlers sailing to Massachusetts, describing their colony as a community that the world would watch.<br><br>What does his role help explain?', c: ['He was a leader trying to unite settlers around a religious mission, so the sermon shows the ideals he wanted them to share, not necessarily how everyone behaved.', 'Because he was a leader, he knew every settler’s real beliefs.', 'The sermon was written by a government official who disliked Puritans.', 'His role has nothing to do with the sermon’s message.'],
        w: ['Best. A leader’s speech reveals goals and ideals, not the whole community’s experience.', 'A leader’s view is not the same as everyone’s view.', 'He was a Puritan leader himself.', 'His role shaped what he said and why.'] },
      { p: 5, q: '<b>Source:</b> An 1865 letter by a formerly enslaved man, answering his former enslaver’s request that he return to work. It was published in a newspaper.<br><br>What should a historian keep in mind?', c: ['It comes from someone who lived under slavery and was now free. It was published, so it may have been written with a wider audience in mind, yet it still shows how freedpeople thought.', 'It must be fake because the writer was formerly enslaved.', 'It tells us nothing about freedpeople.', 'Publication does not matter.'],
        w: ['Best. Both the author’s experience and the source’s audience matter.', 'Many formerly enslaved people were skilled writers. Do not assume it is fake.', 'It gives direct evidence about how freed people saw their new lives.', 'Publication suggests a public audience, which can shape how a writer speaks.'] },
      { p: 6, q: '<b>Source:</b> A brochure from the 1880s by a railroad company, describing the Great Plains as an easy place for farmers to get rich.<br><br>What is the best way to read it?', c: ['The company wanted to sell land and tickets, so expect exaggeration and check other sources.', 'A company would always tell the full truth about conditions.', 'It is useful only for learning the weather.', 'It has no purpose besides giving information.'],
        w: ['Best. The company’s business goal shaped what it said.', 'Companies selling something often stress the positives.', 'It is useful for understanding how the West was advertised.', 'It was an advertisement with a clear goal.'] },
      { p: 9, q: '<b>Source:</b> A television ad run by a political candidate’s campaign.<br><br>What does the source’s purpose tell us?', c: ['Campaign ads aim to persuade voters, so they highlight strengths and attack opponents. They show what the campaign wanted voters to think.', 'Political ads give a neutral summary of the issues.', 'Ads are never useful to historians.', 'The candidate paid for it, so every claim is accurate.'],
        w: ['Best. Knowing the purpose helps a historian use the ad as evidence of the campaign’s message.', 'Ads are persuasive, not neutral.', 'They are good evidence of campaign strategy.', 'Paying for an ad does not make it accurate.'] }],

    cause: [
      { p: 2, q: 'After Europeans arrived, smallpox and other diseases spread through Native communities, and Native populations fell sharply. <b>Conclusion:</b> “European diseases helped cause the decline.”', c: ['Well supported. Native peoples had no earlier exposure, and historical records and scientific evidence show how the diseases spread.', 'Unsupported, because the two events only happened at the same time.', 'Unsupported, because disease has never affected populations.', 'Unsupported, because Native peoples died only from war.'],
        w: ['Best. There is a clear mechanism, strong records, and scientific evidence.', 'There is much more than timing. Records show the link.', 'Disease has shaped populations throughout history.', 'War, enslavement, and loss of land also took a toll, but disease was a major cause.'] },
      { p: 3, q: 'Colonists boycotted British goods in 1765 and 1766, and Parliament repealed the Stamp Act in 1766. <b>Conclusion:</b> “The boycotts alone caused the repeal.”', c: ['Not fully supported. The boycotts hurt British merchants, who pressed Parliament to repeal, but political arguments in Britain also mattered, and Parliament passed the Declaratory Act at the same time.', 'Fully supported, because the repeal came after the boycotts.', 'Unsupported, because the boycotts had no effect.', 'Fully supported, because colonists were angry.'],
        w: ['Best. It credits the boycotts without ignoring other causes.', 'Coming after is not enough to prove a single cause.', 'Too far. Merchants did feel the boycotts.', 'Anger alone does not prove what caused a decision in Parliament.'] },
      { p: 7, q: 'Many Americans bought cars in the 1920s, and the economy boomed. <b>Conclusion:</b> “Cars alone caused the economic boom of the 1920s.”', c: ['Not fully supported. The auto industry mattered, but so did electricity, mass production, radio, and easy credit for consumers.', 'Fully supported, because both happened in the same decade.', 'Unsupported, because the auto industry did not matter.', 'Fully supported, because cars were popular.'],
        w: ['Best. It recognizes a real link and other causes.', 'Sharing a decade does not make one the only cause.', 'The auto industry was a major part of the boom.', 'Popularity alone does not show it was the only cause.'] },
      { p: 8, q: 'The number of Black Southerners registered to vote rose sharply in the years after the Voting Rights Act of 1965. <b>Conclusion:</b> “The act helped cause the rise.”', c: ['Well supported. The act banned literacy tests and sent federal officials to register voters in places that had kept Black citizens off the rolls.', 'Unsupported, because laws never change behavior.', 'Unsupported, because the rise began before the act.', 'Unsupported, because only the Civil Rights Act of 1964 mattered.'],
        w: ['Best. There is a direct mechanism, and the timing fits.', 'Laws can change behavior, and here the details show how.', 'The big rise followed the act, and the act’s provisions explain why.', 'The 1964 act mattered, but the 1965 act directly targeted voting.'] }],

    anachro: [
      { p: 1, t: 'A sailor on Columbus’s 1492 voyage', intro: 'Two lines do not belong.', lines: [
        { s: 'We sailed from Spain with three ships.' },
        { s: 'We steered by compass and the stars.' },
        { s: 'A steam engine pushed us across the ocean.', bad: 1, w: 'Steamships did not cross the Atlantic until the 1800s.' },
        { s: 'We hoped to reach Asia by sailing west.' },
        { s: 'We offered the people we met payment in dollars.', bad: 1, w: 'The dollar did not exist until the United States created it in 1792.' }] },
      { p: 4, t: 'A young woman working in a Lowell mill, 1840s', intro: 'Two lines do not belong.', lines: [
        { s: 'I tend power looms in a mill run by water power.' },
        { s: 'I live in a boardinghouse with other young women who work here.' },
        { s: 'Last night I called my family on the telephone.', bad: 1, w: 'The telephone was not invented until 1876.' },
        { s: 'I earn wages and send some home to my family’s farm.' },
        { s: 'The newspaper says President Lincoln is giving a speech.', bad: 1, w: 'Abraham Lincoln did not become president until 1861.' }] },
      { p: 6, t: 'A cowboy on a cattle drive, 1880s', intro: 'Two lines do not belong.', lines: [
        { s: 'We drove the herd north toward the railroad in Kansas.' },
        { s: 'More ranchers were fencing their land with barbed wire.' },
        { s: 'The trail ran alongside the new interstate highway.', bad: 1, w: 'The interstate highway system was started in 1956.' },
        { s: 'I wore a pair of sturdy denim jeans.' },
        { s: 'At camp I checked the weather forecast on my phone.', bad: 1, w: 'Cell phones did not exist until the late 1900s.' }] },
      { p: 9, t: 'A high school student in the 1990s', intro: 'Two lines do not belong.', lines: [
        { s: 'We rented movies on VHS tapes.' },
        { s: 'I used email and the new World Wide Web at the library.' },
        { s: 'I posted a dance video on TikTok.', bad: 1, w: 'TikTok launched in the 2010s.' },
        { s: 'My family watched the Gulf War on cable news.' },
        { s: 'My iPhone gave me turn-by-turn directions.', bad: 1, w: 'The iPhone was released in 2007.' }] }]
  };
  Object.keys(MORE).forEach(function (k) { var a = ACT.filter(function (x) { return x.k === k; })[0]; if (a) a.items = a.items.concat(MORE[k]); });
  function act(k) { return ACT.filter(function (a) { return a.k === k; })[0]; }
  function items(a) { return a.items.filter(function (x) { return open(x.p); }); }

  /* ---------- styles ---------- */
  var CSS = '#lab-next[hidden],.lab-why[hidden]{display:none!important}.lab-ch{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border-radius:10px;border:2px solid rgba(128,140,160,.45);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
    '.lab-ch:hover:not([disabled]){border-color:#6aa3e8}.lab-ch.ok{border-color:#2e9e5b;background:rgba(46,158,91,.16)}.lab-ch.no{border-color:#d0504a;background:rgba(208,80,74,.16)}.lab-ch[aria-pressed=true]{border-color:#6aa3e8;background:rgba(106,163,232,.18)}' +
    '.lab-row{padding:8px 0;border-bottom:1px solid rgba(128,140,160,.3)}.lab-row .lab-b{display:inline-block;margin:6px 8px 0 0;padding:6px 12px;border-radius:999px;border:2px solid rgba(128,140,160,.5);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
    '.lab-row .lab-b[aria-pressed=true]{border-color:#6aa3e8;background:rgba(106,163,232,.22)}.lab-row.ok .lab-b[aria-pressed=true]{border-color:#2e9e5b}.lab-row.no .lab-b[aria-pressed=true]{border-color:#d0504a}' +
    '.lab-why{font-size:.92em;margin:6px 0 0;padding:6px 10px;border-radius:8px;background:rgba(128,140,160,.14)}.lab-prog{height:6px;border-radius:4px;background:rgba(128,140,160,.3);margin:8px 0}.lab-prog i{display:block;height:100%;border-radius:4px;background:#6aa3e8}';
  function css() { if (document.getElementById('act-lab-css')) return; var s = document.createElement('style'); s.id = 'act-lab-css'; s.textContent = CSS; document.head.appendChild(s); }
  function mark(k, pct) { var s = C().store(); s.acts = s.acts || {}; var o = s.acts.reasoning = s.acts.reasoning || {}; var r = o[k] = o[k] || { runs: 0, best: 0 }; r.runs++; r.best = Math.max(r.best, pct); C().save(); }
  function bestOf(k) { var o = (C().store().acts || {}).reasoning || {}; return o[k]; }

  /* ---------- pages ---------- */
  function hub() {
    var c = C(), t = 'These activities teach how historians think: judging evidence, building arguments, and weighing sources. There is no timer. Each answer comes with a reason.';
    c.page(['#acts', 'Explore history'], '<div class="card"><h2>🔬 Historical reasoning lab</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' + ACT.map(function (a) {
      var n = a.kind === 'link' ? 0 : items(a).length, b = bestOf(a.k);
      return '<a class="act" href="' + (a.link || '#reasoning/' + a.k) + '"><span class="ai">' + a.icon + '</span><span><div class="an">' + E(a.name) + '</div><div class="ap">' + E(a.sub) + (a.kind === 'link' ? '' : ' · ' + n + ' rounds') + (b ? ' · Best ' + b.best + '%' : '') + '</div></span></a>';
    }).join('') + '</div>');
  }
  function play(a) {
    var c = C(), its = c.shuffle(items(a).slice()), i = 0, got = 0, max = 0, log = [];
    if (!its.length) { c.page(['#reasoning', 'Reasoning lab'], '<div class="card">Your teacher hasn’t opened these periods yet.</div>'); return; }
    function head() { return '<div class="qtop"><span>' + a.icon + ' ' + E(a.name) + '</span><span>Round ' + (i + 1) + ' of ' + its.length + '</span></div><div class="lab-prog" aria-hidden="true"><i style="width:' + Math.round(i / its.length * 100) + '%"></i></div>'; }
    function finish(g, m, why) {
      got += g; max += m; log.push(g + '/' + m);
      var nx = document.getElementById('lab-next'); nx.hidden = false; nx.focus && nx.focus();
      document.getElementById('lab-score').textContent = g === m ? 'Right!' : g + ' of ' + m + ' right.';
      nx.onclick = function () { i++; if (i < its.length) round(); else end(); };
      nx.textContent = i < its.length - 1 ? 'Next round →' : 'See my score';
    }
    function end() {
      var pct = max ? Math.round(got / max * 100) : 0; mark(a.k, pct);
      var nxt = ACT.filter(function (x) { return x.kind !== 'link'; }), at = nxt.indexOf(a), nx = nxt[(at + 1) % nxt.length];
      c.page(['#reasoning', 'Reasoning lab'], '<div class="card score"><div class="big">' + pct + '%</div><h2>' + (pct >= 85 ? '🌟 You are reasoning like a historian.' : pct >= 60 ? '👍 Solid. Read the reasons on the ones you missed.' : '💪 Good practice. Try it again and read each reason.') + '</h2><p class="small">' + got + ' of ' + max + ' decisions right.</p><div class="actions" style="justify-content:center"><a class="btn primary" href="#reasoning/' + a.k + '" id="again">Play again</a><a class="btn" href="#reasoning/' + nx.k + '">Next: ' + E(nx.name) + '</a><a class="btn" href="#reasoning">Lab home</a></div></div>');
      document.getElementById('again').onclick = function (e) { e.preventDefault(); play(a); };
      if (pct >= 85 && c.confetti) c.confetti();
    }
    function frame(body) { return '<div class="card">' + head() + body + '<div class="lab-why" id="lab-fb" role="status" aria-live="polite" hidden></div><div class="actions"><button class="btn primary" id="lab-next" hidden>Next</button><span id="lab-score" class="small" aria-live="polite"></span></div></div>'; }
    function round() {
      var x = its[i];
      if (a.kind === 'mc') mc(x); else if (a.kind === 'tag') tag(x); else if (a.kind === 'multi') multi(x); else flag(x);
    }
    function lead() { return i === 0 ? '<p class="lead">' + a.lead + '</p>' : ''; }
    function mc(x) {
      var ch = c.shuffle(x.c.map(function (t, j) { return { t: t, w: x.w[j], ok: j === 0 }; }));
      c.page(['#reasoning', 'Reasoning lab'], frame(lead() + '<div class="qtxt">' + x.q + '</div><div id="lab-ch">' + ch.map(function (o, j) { return '<button class="lab-ch" data-j="' + j + '">' + o.t + '</button>'; }).join('') + '</div>'));
      [].forEach.call(document.querySelectorAll('.lab-ch'), function (b) {
        b.onclick = function () {
          var o = ch[+b.dataset.j]; [].forEach.call(document.querySelectorAll('.lab-ch'), function (z, j) { z.disabled = true; if (ch[j].ok) z.classList.add('ok'); });
          if (!o.ok) b.classList.add('no');
          var fb = document.getElementById('lab-fb'); fb.hidden = false;
          fb.innerHTML = (o.ok ? '✅ ' : '❌ ') + o.w + (o.ok ? '' : '<br><br><b>The best answer:</b> ' + ch.filter(function (z) { return z.ok; })[0].w);
          finish(o.ok ? 1 : 0, 1);
        };
      });
    }
    function tag(x) {
      var pick = x.rows.map(function () { return -1; });
      c.page(['#reasoning', 'Reasoning lab'], frame(lead() + '<h3>' + E(x.t) + '</h3><p>' + E(x.intro) + '</p><div id="lab-rows">' + x.rows.map(function (r, j) { return '<div class="lab-row" data-j="' + j + '"><div>' + E(r.s) + '</div><button class="lab-b" data-v="0" aria-pressed="false">' + E(x.a[0]) + '</button><button class="lab-b" data-v="1" aria-pressed="false">' + E(x.a[1]) + '</button><div class="lab-why" hidden></div></div>'; }).join('') + '</div><div class="actions"><button class="btn primary" id="lab-chk" disabled>Check my answers</button></div>'));
      var chk = document.getElementById('lab-chk');
      [].forEach.call(document.querySelectorAll('.lab-b'), function (b) {
        b.onclick = function () { var row = b.parentNode, j = +row.dataset.j; pick[j] = +b.dataset.v; [].forEach.call(row.querySelectorAll('.lab-b'), function (z) { z.setAttribute('aria-pressed', z === b ? 'true' : 'false'); }); chk.disabled = pick.indexOf(-1) >= 0; };
      });
      chk.onclick = function () {
        var g = 0; chk.hidden = true;
        [].forEach.call(document.querySelectorAll('.lab-row'), function (row, j) { var ok = pick[j] === x.rows[j].a; if (ok) g++; row.classList.add(ok ? 'ok' : 'no'); [].forEach.call(row.querySelectorAll('.lab-b'), function (z) { z.disabled = true; }); var w = row.querySelector('.lab-why'); w.hidden = false; w.innerHTML = (ok ? '✅ ' : '❌ ') + x.rows[j].w; });
        finish(g, x.rows.length);
      };
    }
    function multi(x) {
      var on2 = x.opts.map(function () { return false; }), opts = x.opts.map(function (o, j) { return { o: o, j: j }; }); opts = c.shuffle(opts);
      c.page(['#reasoning', 'Reasoning lab'], frame(lead() + '<h3>' + E(x.t) + '</h3><p>' + E(x.intro) + ' Check all that apply.</p><div id="lab-rows">' + opts.map(function (p) { return '<div class="lab-row" data-j="' + p.j + '"><label class="ck"><input type="checkbox"> <span>' + E(p.o.s) + '</span></label><div class="lab-why" hidden></div></div>'; }).join('') + '</div><div class="actions"><button class="btn primary" id="lab-chk">Check my answers</button></div>'));
      var chk = document.getElementById('lab-chk');
      chk.onclick = function () {
        var g = 0; chk.hidden = true;
        [].forEach.call(document.querySelectorAll('.lab-row'), function (row) { var j = +row.dataset.j, box = row.querySelector('input'), o = x.opts[j], ok = !!box.checked === !!o.ok; if (ok) g++; box.disabled = true; row.classList.add(ok ? 'ok' : 'no'); var w = row.querySelector('.lab-why'); w.hidden = false; w.innerHTML = (ok ? '✅ ' : '❌ ') + (o.ok ? 'This helps explain it. ' : 'This does not help explain it. ') + o.w; });
        finish(g, x.opts.length);
      };
    }
    function flag(x) {
      var fl = x.lines.map(function () { return false; });
      c.page(['#reasoning', 'Reasoning lab'], frame(lead() + '<h3>' + E(x.t) + '</h3><p>' + E(x.intro) + ' Tap a line to flag it.</p><div id="lab-rows">' + x.lines.map(function (l, j) { return '<div class="lab-row" data-j="' + j + '"><button class="lab-ch" aria-pressed="false">' + E(l.s) + '</button><div class="lab-why" hidden></div></div>'; }).join('') + '</div><div class="actions"><button class="btn primary" id="lab-chk">Check</button></div>'));
      var chk = document.getElementById('lab-chk');
      [].forEach.call(document.querySelectorAll('.lab-row .lab-ch'), function (b) { b.onclick = function () { var j = +b.parentNode.dataset.j; fl[j] = !fl[j]; b.setAttribute('aria-pressed', fl[j] ? 'true' : 'false'); }; });
      chk.onclick = function () {
        var g = 0; chk.hidden = true;
        [].forEach.call(document.querySelectorAll('.lab-row'), function (row, j) { var l = x.lines[j], ok = !!fl[j] === !!l.bad; if (ok) g++; var b = row.querySelector('.lab-ch'); b.disabled = true; b.classList.add(ok ? 'ok' : 'no'); var w = row.querySelector('.lab-why'); if (l.bad) { w.hidden = false; w.innerHTML = (ok ? '✅ Found it. ' : '❌ You missed this one. ') + l.w; } else if (!ok) { w.hidden = false; w.innerHTML = '❌ This line fits the time. It did not need a flag.'; } });
        finish(g, x.lines.length);
      };
    }
    round();
  }

  /* ---------- register ---------- */
  US.ACTS = US.ACTS || {};
  US.ACTS[ID] = {
    icon: '🔬', name: 'Historical reasoning lab', sub: 'Practice how historians think: evidence, theses, context, sources, and cause', units: [],
    route: function (rest) {
      css();
      if (!on()) { C().page(['#acts', 'Explore history'], '<div class="card">Your teacher hasn’t opened this yet.</div>'); return; }
      var a = rest && rest[0] ? act(rest[0]) : null;
      if (a && a.kind !== 'link') play(a); else hub();
    },
    unitLinks: function (u) {
      if (!on() || !open(u)) return [];
      var n = 0; ACT.forEach(function (a) { if (a.items) n += a.items.filter(function (x) { return x.p === u; }).length; });
      return n ? [{ href: '#reasoning', icon: '🔬', name: 'Historical reasoning lab', sub: n + ' reasoning rounds touch this period' }] : [];
    }
  };
  US.ACTS[ID].data = ACT;   // for checking
})();
