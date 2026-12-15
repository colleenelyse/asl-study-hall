/* asl.cool/apush — Decision points (2026-12-13). A real leader faces a real choice: the situation, the options they really
   considered, your advice and your main reason (one tap), an animated "What really happened" reveal, a "What happened next"
   timeline, and one question tying it to an AP theme.
   Routes: #decide (all decisions), #decide/<id>. Teacher Portal id: 'decide'. Period locks: US.core.unitOpen('u' + period).
   Saved on this device only: store.acts.decide[id] = { pick, why, q }. Plain ES5, no libraries, no network calls.
   Rules followed: options are ones the leader or people around them really proposed; students advise leaders on public choices
   (never play an enslaver or an attacker); quotes only where exact (the 15th Amendment, 14th Amendment, Executive Order 8802,
   UN Resolution 678); no Martin Luther King Jr. quotes. */
(function () {
  US.ACTS = US.ACTS || {};
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function S(t, l) { return C().sayBtn(t, l); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var HUB = ['#decide', 'Decision points'];

  /* ---------- reasons (one tap) ---------- */
  var VAL = [
    { k: 'law', i: '⚖️', t: 'It follows the law and the Constitution' },
    { k: 'peace', i: '🕊️', t: 'It avoids violence and saves lives' },
    { k: 'strength', i: '💪', t: 'It shows strength so the other side backs down' },
    { k: 'unity', i: '🤝', t: 'It keeps the public and allies on our side' },
    { k: 'rights', i: '🗽', t: 'It protects people’s rights and freedom' },
    { k: 'econ', i: '💵', t: 'It helps the economy, land, or trade' }];
  function vIdx(k) { for (var i = 0; i < VAL.length; i++) if (VAL[i].k === k) return i; return 0; }

  /* ---------- the decisions ----------
     o: options { t: text, by: who argued for it, n: what became of it }; real: index of what really happened; also: other options also used;
     lv: the leader's main reason (VAL key) + lw: why; next: [date, event]; q: AP question { q, c, a, w } */
  var D = [
    { id: 'zenger', p: 2, yr: '1735', title: 'The Zenger trial', who: 'Andrew Hamilton', role: 'Andrew Hamilton, the Philadelphia lawyer defending printer John Peter Zenger', date: 'August 1735', place: 'New York City', art: 'press', theme: 'Politics and Power',
      sit: 'John Peter Zenger printed the New-York Weekly Journal, a newspaper that criticized and mocked the royal governor of New York, William Cosby. Zenger was arrested and charged with seditious libel: printing words that stirred up anger against the government. Under English law at the time, it did not matter whether the words were true, and Zenger had clearly printed them. His first lawyers were thrown off the case, so Andrew Hamilton came from Philadelphia to defend him.',
      ask: 'What should Hamilton argue to the jury?',
      o: [{ t: 'Deny that Zenger printed the articles and make the prosecution prove it.', by: 'The usual defense in a libel case.', n: 'Everyone knew Zenger printed the paper. Hamilton admitted it at the start of the trial.' },
        { t: 'Admit it, plead guilty, and ask the judge for mercy.', by: 'The safe choice under the law as judges read it.', n: 'The chief justice, James DeLancey, was an ally of the governor, so mercy was unlikely. It would also have given up the bigger argument about a free press.' },
        { t: 'Admit Zenger printed the articles, but argue that printing the truth is not a crime, and ask the jury to decide.', by: 'Hamilton’s own strategy.', n: 'This is what Hamilton did. The judge told the jury the law said otherwise, but the jury decided for Zenger anyway.' }],
      real: 2, lv: 'rights', lw: 'Hamilton argued that colonists had a right to criticize officials who abused their power.',
      happened: 'Hamilton admitted that Zenger printed the newspapers and argued that true statements should not be punished. The judge disagreed with him, but the jury quickly found Zenger not guilty. The case did not change the law right away, but it became a famous example of colonists standing up to royal officials, and an early step toward freedom of the press.',
      next: [['November 1734', 'Zenger is arrested. He spends months in jail before his trial.'], ['August 1735', 'A jury finds Zenger not guilty.'], ['1765', 'Colonial newspapers fill with protests against the Stamp Act, which taxed printed papers.'], ['1791', 'The First Amendment protects freedom of the press.']],
      q: { q: 'Which development does the Zenger case connect to most directly?', c: ['Colonists claiming rights against royal officials', 'The growth of the Atlantic slave trade', 'Conflicts with American Indians over land', 'The spread of the Great Awakening'], a: 0,
        w: ['Right. A colonial jury refused to punish criticism of a royal governor. That fits the growing colonial belief in self-government and rights, which later fed the Revolution.', 'Not this one. The slave trade did grow in this period, but the Zenger case was about a newspaper criticizing a royal governor.', 'Not this one. The case had nothing to do with land. It was about whether colonists could criticize their governor in print.', 'Not this one. The Great Awakening was a religious revival. The Zenger case was a political trial about freedom of the press.'] } },

    { id: 'whiskey', p: 3, yr: '1794', title: 'Washington and the Whiskey Rebellion', who: 'George Washington', role: 'President George Washington', date: 'August 1794', place: 'Western Pennsylvania', pic: 'P3-43', theme: 'Politics and Power',
      sit: 'In 1791 Congress, urged on by Treasury Secretary Alexander Hamilton, passed a tax on whiskey to help pay the national debt. Farmers in western Pennsylvania turned extra grain into whiskey because it was easier to carry over the mountains, and many saw the tax as unfair. By the summer of 1794, armed protesters had attacked tax collectors and burned the home of a federal tax inspector, and thousands of people had gathered near Pittsburgh.',
      ask: 'What would you advise Washington to do?',
      o: [{ t: 'Call out the militia and march an army west to enforce federal law.', by: 'Pushed by Alexander Hamilton.', n: 'Washington did this, after talks failed. About 13,000 militia from four states marched west.' },
        { t: 'Send peace commissioners to talk with the protesters and offer pardons first.', by: 'Pennsylvania’s governor, Thomas Mifflin, doubted force was needed.', n: 'Washington also did this, first. Too few protesters promised to obey the law.' },
        { t: 'Ask Congress to repeal the whiskey tax.', by: 'Wanted by western farmers and many of Jefferson’s supporters.', n: 'Washington refused. Giving in to armed protest, he believed, would show the new government could not enforce its laws.' }],
      real: 0, also: [1], lv: 'law', lw: 'Washington believed the new federal government had to prove it could enforce the laws Congress passed.',
      happened: 'Washington did both, in order. In August 1794 he sent commissioners to offer pardons to people who promised to obey the law. When too few agreed, he called up about 13,000 militia and rode with them into Pennsylvania as far as Bedford. The rebels scattered without a battle. A few men were arrested; two were convicted of treason, and Washington pardoned both.',
      next: [['1786–1787', 'Under the Articles of Confederation, Congress had no army of its own to put down Shays’ Rebellion.'], ['Fall 1794', 'The militia marches west, and the rebellion ends without a battle.'], ['1795', 'Washington pardons the two men convicted of treason.'], ['1802', 'With Jefferson as president, Congress repeals the whiskey tax.']],
      q: { q: 'How did the Whiskey Rebellion show a change from the Articles of Confederation?', c: ['The new federal government could enforce its own laws and taxes.', 'States could now cancel federal laws they disliked.', 'Congress now needed every state to agree to a tax.', 'The president could no longer call out the militia.'], a: 0,
        w: ['Right. Under the Articles, Congress could not tax or raise an army on its own (think of Shays’ Rebellion). In 1794 the federal government collected its own tax and enforced it.', 'Not this. Washington’s response showed the opposite: federal law applied everywhere. The idea of states canceling federal laws (nullification) came later.', 'Not this. That was the problem under the Articles. The Constitution let Congress tax directly.', 'Not this. Washington did call out the militia, using power Congress gave him in 1792.'] } },

    { id: 'louisiana', p: 4, yr: '1803', title: 'Jefferson and the Louisiana Purchase', who: 'Thomas Jefferson', role: 'President Thomas Jefferson', date: 'Summer 1803', place: 'Washington, D.C.', pic: 'P4-01', theme: 'Geography and the Environment',
      sit: 'Jefferson sent diplomats to France to buy New Orleans, the port that western farmers needed to ship their crops down the Mississippi River. Instead, France offered all of Louisiana, about 828,000 square miles, for $15 million. Jefferson had always argued for a strict reading of the Constitution, and the Constitution says nothing about the government buying new land. The land was also home to many American Indian nations. France was selling only its claim to it.',
      ask: 'What would you advise Jefferson to do?',
      o: [{ t: 'Approve the deal right away as a treaty, using the president’s treaty power.', by: 'Urged by Jefferson’s cabinet and allies in Congress.', n: 'This is what happened. The Senate approved the treaty 24 to 7.' },
        { t: 'Pass a constitutional amendment first, then complete the purchase.', by: 'Jefferson’s own first idea. He wrote a draft amendment himself.', n: 'His advisers warned that waiting could give Napoleon time to change his mind, so Jefferson dropped the amendment.' },
        { t: 'Turn down the offer and buy only New Orleans, as first planned.', by: 'Many New England Federalists opposed the purchase.', n: 'Federalists feared new western states would weaken their region, but they did not have the votes to stop it.' }],
      real: 0, lv: 'econ', lw: 'Jefferson wanted land for farmers and control of the Mississippi River, and he did not want to lose the chance.',
      happened: 'Jefferson put his doubts aside. The Senate approved the treaty in October 1803, and the United States took control of New Orleans in December. The purchase about doubled the size of the country. Jefferson, the strict constructionist, had used a loose reading of the Constitution to do it.',
      next: [['April 30, 1803', 'American diplomats Robert Livingston and James Monroe sign the treaty in Paris.'], ['October 20, 1803', 'The Senate approves the treaty, 24 to 7.'], ['1804–1806', 'Lewis and Clark explore the land, with help from Native people, including Sacagawea.'], ['1820', 'The Missouri Compromise draws a line across the Purchase to decide where slavery is allowed.']],
      q: { q: 'Why do historians call the Louisiana Purchase an irony of Jefferson’s presidency?', c: ['Jefferson, a strict constructionist, used broad federal power to make it.', 'Jefferson, a Federalist, gave up land to France.', 'Jefferson paid for it by raising the whiskey tax.', 'Jefferson bought the land from the American Indian nations who lived there.'], a: 0,
        w: ['Right. Jefferson had argued the government could do only what the Constitution clearly allowed, yet he made a huge purchase the Constitution did not mention.', 'Not this. Jefferson led the Democratic-Republicans, not the Federalists, and he gained land.', 'Not this. Jefferson’s side ended the whiskey tax in 1802.', 'Not this. The United States bought France’s claim. Native nations were not part of the deal, and their land was taken later through treaties and force.'] } },

    { id: 'seneca', p: 4, yr: '1848', title: 'Stanton at Seneca Falls', who: 'Elizabeth Cady Stanton', role: 'Elizabeth Cady Stanton, an organizer of the first women’s rights convention', date: 'July 1848', place: 'Seneca Falls, New York', pic: 'P4-49', theme: 'American and National Identity',
      sit: 'Elizabeth Cady Stanton, Lucretia Mott, and three other women called the first women’s rights convention. Stanton wrote a Declaration of Sentiments, modeled on the Declaration of Independence, listing the ways women were denied equal rights. One resolution was the most controversial: that women should have the right to vote. Even Mott worried that asking for the vote would make the whole movement look ridiculous.',
      ask: 'What would you advise Stanton to do with the voting resolution?',
      o: [{ t: 'Keep it, and argue for it at the convention.', by: 'Stanton’s own plan. Frederick Douglass spoke up for it.', n: 'This is what happened. It passed, though it was the only resolution that did not pass unanimously.' },
        { t: 'Drop it, and focus on property, education, and work rights that more people supported.', by: 'Lucretia Mott and Stanton’s husband, Henry Stanton, urged caution.', n: 'Stanton refused. She believed the vote was the right that would protect all the others.' }],
      real: 0, lv: 'rights', lw: 'Stanton believed the vote was the key right that would protect women’s other rights.',
      happened: 'Stanton kept the resolution. It passed after Frederick Douglass spoke strongly in favor of it. About 100 people, 68 women and 32 men, signed the Declaration of Sentiments. Many newspapers mocked the convention, and some signers later took their names off, but the demand for the vote became the center of the movement.',
      next: [['July 19–20, 1848', 'About 100 people sign the Declaration of Sentiments.'], ['1869', 'Wyoming Territory gives women the right to vote.'], ['1869', 'The movement splits over the 15th Amendment (see the Douglass decision).'], ['1920', 'The 19th Amendment protects women’s right to vote, 72 years after Seneca Falls.']],
      q: { q: 'Why did Stanton model the Declaration of Sentiments on the Declaration of Independence?', c: ['To claim the nation’s founding ideals of equality for women, too', 'To declare women’s independence from the United States', 'To ask Britain for help winning women’s rights', 'Because the Constitution already gave women the vote'], a: 0,
        w: ['Right. By borrowing the famous words of 1776, Stanton argued that the nation’s own promise of equality should include women.', 'Not this. The convention asked for equal rights inside the United States, not separation from it.', 'Not this. The convention had nothing to do with Britain.', 'Not this. The Constitution did not protect women’s right to vote until the 19th Amendment in 1920.'] } },

    { id: 'sumter', p: 5, yr: '1861', title: 'Lincoln and Fort Sumter', who: 'Abraham Lincoln', role: 'President Abraham Lincoln', date: 'April 1861', place: 'Charleston Harbor, South Carolina', pic: 'P5-30', theme: 'Politics and Power',
      sit: 'Lincoln took office on March 4, 1861, and seven states had already seceded. Major Robert Anderson and fewer than 100 U.S. soldiers held Fort Sumter in Charleston Harbor, and they were running out of food. If Lincoln gave up the fort, it would look like he accepted secession. If he sent warships to fight their way in, he might start a war and push more states to leave.',
      ask: 'What would you advise Lincoln to do?',
      o: [{ t: 'Pull the soldiers out and give up the fort.', by: 'General Winfield Scott advised this, and in mid-March most of the cabinet agreed.', n: 'Lincoln decided that giving up the fort would make the Union look weak and accept secession.' },
        { t: 'Send warships and troops to reinforce the fort by force.', by: 'Postmaster General Montgomery Blair wanted a strong response.', n: 'Lincoln held back. He did not want the Union to fire the first shot.' },
        { t: 'Send only food, and tell South Carolina’s governor ahead of time.', by: 'Lincoln’s own plan.', n: 'This is what Lincoln did. It put the choice of starting a war on the Confederacy.' }],
      real: 2, lv: 'unity', lw: 'Lincoln wanted Northerners united behind him, so he made sure that if fighting started, the Confederacy would fire first.',
      happened: 'Lincoln sent a supply fleet and told Governor Francis Pickens it would bring only food unless it was attacked. Confederate leaders decided not to wait. On April 12, before the supplies arrived, Confederate guns opened fire. After about 34 hours, Anderson surrendered. No soldier on either side was killed by the bombardment.',
      next: [['April 12–13, 1861', 'Confederates bombard Fort Sumter, and Anderson surrenders.'], ['April 15, 1861', 'Lincoln calls for 75,000 militia to put down the rebellion.'], ['April–June 1861', 'Virginia, Arkansas, North Carolina, and Tennessee secede.'], ['1861', 'Delaware, Maryland, Kentucky, and Missouri, all slave states, stay in the Union.']],
      q: { q: 'Why was sending only food a smart political choice?', c: ['It made the Confederacy fire first, which united many Northerners behind the war.', 'It ended the chance of war completely.', 'It convinced South Carolina to rejoin the Union.', 'It kept Virginia from seceding.'], a: 0,
        w: ['Right. When Confederates fired on a mission to feed hungry soldiers, many Northerners who had wanted compromise rallied to defend the Union.', 'Not this. The Confederates attacked anyway, and the war began.', 'Not this. South Carolina stayed in the Confederacy until it was defeated in 1865.', 'Not this. Virginia seceded days after Lincoln called for troops.'] } },

    { id: 'emancipation', p: 5, yr: '1862', title: 'Lincoln and the timing of emancipation', who: 'Abraham Lincoln', role: 'President Abraham Lincoln', date: 'July 1862', place: 'The White House', pic: 'P5-38', theme: 'Politics and Power',
      sit: 'Thousands of enslaved people were escaping to Union army lines, and Congress had passed laws letting the army keep them free from Confederate enslavers. On July 22, 1862, Lincoln read his cabinet a draft order freeing enslaved people in the states in rebellion. But the Union army had just lost a string of battles near Richmond, and four slave states were still loyal to the Union.',
      ask: 'What would you advise Lincoln to do with his draft?',
      o: [{ t: 'Issue it now.', by: 'Lincoln’s plan when he read it to the cabinet.', n: 'Lincoln put it off on Seward’s advice.' },
        { t: 'Wait for a big Union victory, so it does not look like a desperate move.', by: 'Secretary of State William Seward.', n: 'This is what Lincoln did. He waited for the Battle of Antietam.' },
        { t: 'Keep pushing the loyal border states to end slavery slowly, with payment from the government.', by: 'Lincoln had proposed this for months.', n: 'Border-state leaders turned it down in July 1862, so Lincoln moved ahead with emancipation as a war measure.' }],
      real: 1, lv: 'unity', lw: 'Lincoln and Seward wanted emancipation to look like a step toward victory, so Northerners and foreign powers would take it seriously.',
      happened: 'Lincoln waited. After the Union stopped Robert E. Lee’s invasion of Maryland at Antietam on September 17, Lincoln announced the preliminary proclamation on September 22. The final Emancipation Proclamation took effect on January 1, 1863. It freed people only in areas still in rebellion, but it made ending slavery a Union war aim and opened the army and navy to Black men.',
      next: [['September 22, 1862', 'The preliminary proclamation, five days after Antietam.'], ['January 1, 1863', 'The Emancipation Proclamation takes effect.'], ['1863–1865', 'Nearly 180,000 Black men serve in the Union army.'], ['December 1865', 'The 13th Amendment ends slavery in the whole United States.']],
      q: { q: 'Which statement best describes how the proclamation changed the war?', c: ['It made ending slavery a Union war aim.', 'It freed every enslaved person in the United States at once.', 'It ended the war within a month.', 'It applied only to the loyal border states.'], a: 0,
        w: ['Right. After 1863, a Union victory meant the end of slavery, and Black soldiers joined the fight for their own freedom.', 'Not this. It did not apply to the loyal border states or areas already under Union control. The 13th Amendment ended slavery everywhere in 1865.', 'Not this. The war went on until 1865.', 'Not this. It was the opposite: it applied only to areas in rebellion, not to the loyal border states.'] } },

    { id: 'rights1866', p: 5, yr: '1866', title: 'Congress and the Civil Rights Act of 1866', who: 'Republicans in Congress', role: 'Republican leaders in Congress, such as Senator Lyman Trumbull, who wrote the bill', date: 'Spring 1866', place: 'U.S. Capitol', pic: 'P5-46', theme: 'Politics and Power',
      sit: 'After the war, Southern state governments set up under President Andrew Johnson passed Black Codes that limited where freedpeople could work, live, and travel. Black Southerners held conventions and sent petitions demanding equal rights. Congress passed a Civil Rights Act saying that people born in the United States were citizens with equal rights to make contracts, own property, and use the courts. On March 27, 1866, Johnson vetoed it, arguing it went beyond the federal government’s power.',
      ask: 'What would you advise Republicans in Congress to do?',
      o: [{ t: 'Override the veto with a two-thirds vote in each house.', by: 'Trumbull and most Republicans.', n: 'This is what happened, in April 1866.' },
        { t: 'Accept Johnson’s plan, seat the Southern states’ new members of Congress, and let the states decide.', by: 'Johnson and the Democrats.', n: 'Republicans refused. Many of the South’s newly elected members were former Confederate leaders.' },
        { t: 'Write equal citizenship into the Constitution, so a later Congress or court cannot easily undo it.', by: 'Republicans worried the law could be repealed or struck down.', n: 'Congress did this too: it passed the 14th Amendment in June 1866.' }],
      real: 0, also: [2], lv: 'rights', lw: 'Republicans believed the federal government had to protect the rights of freedpeople when Southern states would not.',
      happened: 'Congress did both. It overrode Johnson’s veto in April 1866, the first time a major law was passed over a president’s veto. Then, worried that a future Congress or court could undo the law, it passed the 14th Amendment in June 1866, which made birthright citizenship and the “equal protection of the laws” part of the Constitution.',
      next: [['April 9, 1866', 'The Civil Rights Act becomes law over Johnson’s veto.'], ['March 1867', 'The Reconstruction Acts place most former Confederate states under military districts.'], ['1868', 'The House impeaches Johnson. The Senate falls one vote short of removing him.'], ['July 1868', 'The 14th Amendment is ratified.']],
      q: { q: 'Why did Congress also want a constitutional amendment?', c: ['An amendment is much harder to repeal or strike down than a regular law.', 'Only an amendment could override a presidential veto.', 'Amendments do not need the states’ approval.', 'The Supreme Court had asked Congress for one.'], a: 0,
        w: ['Right. A future Congress could repeal a law with a simple majority, and courts could rule it unconstitutional. An amendment is part of the Constitution itself.', 'Not this. Congress overrode the veto with two-thirds votes. Amendments do not involve the president at all.', 'Not this. Amendments need three-fourths of the states to ratify them.', 'Not this. The Court had not asked for one.'] } },

    { id: 'fifteenth', p: 5, yr: '1869', title: 'Douglass and the Fifteenth Amendment', who: 'Frederick Douglass', role: 'Frederick Douglass, abolitionist and longtime supporter of women’s rights', date: 'May 1869', place: 'New York City', pic: 'P4-54', theme: 'American and National Identity',
      sit: 'Congress had sent the 15th Amendment to the states. It said the right to vote could not be denied “on account of race, color, or previous condition of servitude.” It said nothing about sex. At the meeting of the American Equal Rights Association, Elizabeth Cady Stanton and Susan B. Anthony said they could not support an amendment that left women out. Douglass had supported women’s suffrage since Seneca Falls.',
      ask: 'What would you advise Douglass to do?',
      o: [{ t: 'Support the 15th Amendment now, even though it leaves women out.', by: 'Douglass’s position.', n: 'This is what Douglass did, while he kept working for women’s suffrage.' },
        { t: 'Oppose it unless women are included.', by: 'Elizabeth Cady Stanton and Susan B. Anthony.', n: 'Some of Stanton’s arguments used racist language about Black men and immigrants, which deepened the split.' },
        { t: 'Support it, and start a new campaign for women’s suffrage state by state.', by: 'Lucy Stone and the American Woman Suffrage Association.', n: 'This became the plan of the American Woman Suffrage Association, the side Douglass agreed with.' }],
      real: 0, also: [2], lv: 'peace', lw: 'Douglass argued that Black men in the South faced violence and murder and needed the vote right away to protect themselves.',
      happened: 'Douglass supported the 15th Amendment. He argued that Black men in the South faced violence and murder and needed the vote right away, and he kept supporting women’s suffrage for the rest of his life. The movement split. Stanton and Anthony formed the National Woman Suffrage Association, and Lucy Stone and others formed the American Woman Suffrage Association, which backed the amendment.',
      next: [['1869', 'The two women’s suffrage groups form in May and November.'], ['February 1870', 'The 15th Amendment is ratified.'], ['1890', 'The two suffrage groups unite.'], ['1890s–1900s', 'Southern states use poll taxes, literacy tests, and violence to keep most Black men from voting.'], ['1920', 'The 19th Amendment is ratified.']],
      q: { q: 'Which statement best explains the 1869 split in the women’s rights movement?', c: ['Reformers disagreed about whether to support Black men’s voting rights before women’s.', 'Reformers disagreed about whether slavery should end.', 'Women’s groups opposed the 14th and 15th Amendments because they were too weak on states’ rights.', 'The movement split over whether to support the Union in the Civil War.'], a: 0,
        w: ['Right. Former allies split over priorities: Douglass and Stone accepted the 15th Amendment first, while Stanton and Anthony refused to support it without women.', 'Not this. Slavery had already ended with the 13th Amendment in 1865, and all of these reformers had opposed it.', 'Not this. The argument was about who got the vote, not states’ rights.', 'Not this. The war was over by 1865. The split came in 1869.'] } },

    { id: 'bearpaw', p: 6, yr: '1877', title: 'Chief Joseph at the Bear Paw Mountains', who: 'Chief Joseph', role: 'Chief Joseph (Hinmatóowyalahtq̓it), a leader of the Nez Perce (Nimiipuu)', date: 'October 1877', place: 'Bear Paw Mountains, Montana Territory', pic: 'P6-14', theme: 'Migration and Settlement',
      sit: 'In 1877 the U.S. government ordered Nez Perce bands who had never sold their homeland in Oregon’s Wallowa Valley to move onto a much smaller reservation in Idaho. After fighting broke out, about 750 Nez Perce men, women, and children fled, traveling about 1,170 miles toward safety in Canada. At the Bear Paw Mountains, about 40 miles from the border, the U.S. Army surrounded their camp. It was cold and snowing, several leaders had been killed, and the people were hungry.',
      ask: 'What would you advise Joseph to do?',
      o: [{ t: 'Surrender, after Colonel Nelson Miles promises the people can go home to the Northwest.', by: 'Joseph’s choice, to protect the elderly, the sick, and the children.', n: 'This is what Joseph did. The army did not keep the promise.' },
        { t: 'Keep fighting from the camp.', by: 'Some warriors wanted to hold out.', n: 'After days of siege, with little food and many wounded, Joseph believed holding out would cost more lives.' },
        { t: 'Try to slip through the army’s lines and reach Canada.', by: 'Chief White Bird.', n: 'White Bird and some others did escape to Canada, where they joined Sitting Bull’s Lakota.' }],
      real: 0, also: [2], lv: 'peace', lw: 'Joseph chose to protect the people who could not keep running.',
      happened: 'After almost a week of fighting and siege, Joseph surrendered on October 5, 1877. The army broke Miles’s promise. The Nez Perce were sent to Kansas and then to Indian Territory (now Oklahoma), where many died of disease. Joseph spent the rest of his life speaking out and traveling to Washington, D.C., to argue for his people’s return.',
      next: [['June–October 1877', 'The Nez Perce flee about 1,170 miles.'], ['1878–1885', 'The Nez Perce are held in Kansas and Indian Territory.'], ['1879', 'Joseph travels to Washington, D.C., to speak for his people.'], ['1885', 'Survivors return to the Northwest, but Joseph is sent to the Colville Reservation in Washington, not the Wallowa Valley.'], ['1904', 'Joseph dies on the Colville Reservation.']],
      q: { q: 'This decision is part of which larger pattern in Period 6?', c: ['The federal government forcing American Indian nations onto smaller reservations as settlers moved west', 'The federal government buying land from American Indian nations at fair prices', 'American Indian nations moving east to find factory jobs', 'The government granting citizenship to all American Indians in 1877'], a: 0,
        w: ['Right. Railroads, mining, and settlers brought pressure for land, and the government used treaties, the army, and broken promises to confine Native nations to reservations.', 'Not this. The Nez Perce were ordered off land they had never sold, and the promise made at their surrender was broken.', 'Not this. The conflict was over Native homelands in the West.', 'Not this. Congress did not make all American Indians citizens until 1924.'] } },

    { id: 'pullman', p: 6, yr: '1894', title: 'Cleveland and the Pullman Strike', who: 'Grover Cleveland', role: 'President Grover Cleveland', date: 'July 1894', place: 'Chicago, Illinois', pic: 'P6-30', theme: 'Work, Exchange, and Technology',
      sit: 'During the depression of 1893, the Pullman Palace Car Company cut workers’ wages but did not lower the rents it charged in its company town. Workers went on strike. Eugene Debs’s American Railway Union backed them by refusing to handle trains that carried Pullman cars, and rail traffic stopped across much of the country, including trains carrying U.S. mail. Illinois Governor John Peter Altgeld had not asked for federal help.',
      ask: 'What would you advise Cleveland to do?',
      o: [{ t: 'Get a federal court order against the strike, and send U.S. Army troops to keep the trains and mail moving.', by: 'Attorney General Richard Olney.', n: 'This is what happened.' },
        { t: 'Leave it to Illinois and its governor.', by: 'Governor Altgeld, who protested when federal troops came.', n: 'Cleveland said the federal government had the duty to protect the mail and trade between states.' },
        { t: 'Push both sides to accept a neutral arbitrator.', by: 'The union asked for arbitration. George Pullman refused.', n: 'Cleveland did not force arbitration. A federal commission studied the strike afterward and criticized the company.' }],
      real: 0, lv: 'law', lw: 'Cleveland said the federal government had to protect the U.S. mail and trade between the states.',
      happened: 'Attorney General Olney got a court injunction ordering the union to stop interfering with the mail and interstate trade, and Cleveland sent federal troops to Chicago on July 4. Altgeld protested. Violence broke out, railcars were burned, and the strike collapsed. Debs was jailed for disobeying the injunction.',
      next: [['June 28, 1894', 'Cleveland signs a law making Labor Day a national holiday.'], ['July 1894', 'Federal troops arrive, and the strike is broken.'], ['1895', 'In re Debs: the Supreme Court upholds the injunction.'], ['1900–1920', 'Debs leads the Socialist Party and runs for president five times.']],
      q: { q: 'What does the Pullman Strike show about government and labor in the Gilded Age?', c: ['Courts and the federal government often sided with business against strikes.', 'The federal government usually forced companies to raise wages.', 'Unions had the legal right to strike protected by federal law.', 'Presidents refused to get involved in labor conflicts.'], a: 0,
        w: ['Right. Injunctions and troops broke the Pullman Strike, like the Great Railroad Strike of 1877. Federal protection for unions came later, with the Wagner Act of 1935.', 'Not this. The government broke the strike. The wage cuts stayed.', 'Not this. That protection did not come until the New Deal.', 'Not this. Cleveland sent troops, which is about as involved as a president can get.'] } },

    { id: 'philippines', p: 7, yr: '1898', title: 'McKinley and the Philippines', who: 'William McKinley', role: 'President William McKinley', date: 'Fall 1898', place: 'The White House', pic: 'P7-12', theme: 'America in the World',
      sit: 'In the Spanish-American War, Commodore George Dewey’s fleet destroyed Spain’s ships at Manila Bay. Filipino revolutionaries led by Emilio Aguinaldo had been fighting Spain and declared independence in June 1898. Now American diplomats in Paris were working out a peace treaty with Spain, and McKinley had to decide what to do with the islands.',
      ask: 'What would you advise McKinley to do?',
      o: [{ t: 'Take all of the Philippines as a U.S. colony.', by: 'Expansionists such as Senator Henry Cabot Lodge and Theodore Roosevelt.', n: 'This is what McKinley decided.' },
        { t: 'Keep only Manila or the island of Luzon as a naval base and coaling station.', by: 'McKinley considered this.', n: 'McKinley decided a base alone would be hard to defend if other powers took the rest of the islands.' },
        { t: 'Leave the islands and let the Filipinos govern themselves.', by: 'Anti-imperialists, including Andrew Carnegie and Jane Addams, and Aguinaldo’s government.', n: 'McKinley rejected this. Anti-imperialists kept fighting the treaty in the Senate.' }],
      real: 0, lv: 'econ', lw: 'Supporters pointed to trade with Asia, a naval base in the Pacific, and keeping rival powers out. Many also claimed that Filipinos were not ready to govern themselves, a racist idea that Filipinos rejected.',
      happened: 'McKinley decided to take all the islands. In the Treaty of Paris, signed in December 1898, Spain gave up the Philippines, Puerto Rico, and Guam, and the United States paid Spain $20 million. Many Filipinos fought back. The Philippine-American War began on February 4, 1899, two days before the Senate approved the treaty with just one vote more than the two-thirds it needed.',
      next: [['February 1899', 'The Philippine-American War begins.'], ['1902', 'The United States declares the war over, though fighting goes on in some areas. More than 4,200 American and over 20,000 Filipino soldiers have died, and as many as 200,000 Filipino civilians have died from violence, famine, and disease.'], ['1934', 'The Tydings-McDuffie Act promises independence in ten years.'], ['July 4, 1946', 'The Philippines becomes independent.']],
      q: { q: 'Anti-imperialists said taking the Philippines betrayed an American ideal. Which one?', c: ['Government by the consent of the governed', 'Separation of church and state', 'Free public education', 'The right to bear arms'], a: 0,
        w: ['Right. The Declaration of Independence says governments get their power from the consent of the governed. Filipinos had not agreed to American rule.', 'Not this. The debate was about ruling people without their consent, not religion.', 'Not this. Education was not the center of the debate.', 'Not this. The debate was about ruling another people without their consent.'] } },

    { id: 'banks', p: 7, yr: '1933', title: 'FDR and the bank crisis', who: 'Franklin D. Roosevelt', role: 'President Franklin D. Roosevelt', date: 'March 1933', place: 'Washington, D.C.', pic: 'P7-40', theme: 'Work, Exchange, and Technology',
      sit: 'When Roosevelt took office on March 4, 1933, thousands of banks had failed since 1930, and frightened people were lining up to pull out their cash. Many states had already closed their banks or limited withdrawals. If the panic kept spreading, even healthy banks could collapse.',
      ask: 'What would you advise Roosevelt to do?',
      o: [{ t: 'Close every bank for a few days, check which ones are sound, and reopen only those.', by: 'Roosevelt’s Treasury team, working with officials from the outgoing Hoover administration.', n: 'This is what happened.' },
        { t: 'Have the federal government take over the banks.', by: 'Some progressives in Congress.', n: 'Roosevelt wanted to rescue the private banking system, not replace it.' },
        { t: 'Leave it to the states, which were already declaring their own bank holidays.', by: 'The approach in place before Roosevelt took office.', n: 'Roosevelt believed only national action could stop a national panic.' }],
      real: 0, lv: 'econ', lw: 'Roosevelt wanted to restore trust so people would put their money back into banks.',
      happened: 'On March 6, Roosevelt declared a national bank holiday. Congress passed the Emergency Banking Act on March 9, the same day he sent it. On Sunday, March 12, he gave his first fireside chat on the radio and explained in plain words that reopened banks would be safe. Banks began reopening the next day, and many people brought their money back.',
      next: [['March 9, 1933', 'Congress passes the Emergency Banking Act.'], ['March 12, 1933', 'Roosevelt’s first fireside chat.'], ['June 1933', 'The Banking Act of 1933 (Glass-Steagall) creates the FDIC to insure bank deposits.'], ['1934', 'The FDIC begins insuring deposits, and bank failures drop sharply.']],
      q: { q: 'The FDIC, which insures bank deposits, is best described as which kind of New Deal program?', c: ['Reform: changing the system to prevent another crisis', 'Relief: direct help for the hungry and jobless', 'A program that was later ruled unconstitutional', 'A program that ended when the Depression ended'], a: 0,
        w: ['Right. Historians sort the New Deal into relief, recovery, and reform. The FDIC is reform: it changed banking so a panic would be less likely to start.', 'Not this. Relief programs, like FERA and the WPA, gave money or jobs. The FDIC protects savings.', 'Not this. The Supreme Court struck down the NRA and the first AAA, not the FDIC.', 'Not this. The FDIC still insures deposits today.'] } },

    { id: 'mow1941', p: 7, yr: '1941', title: 'A. Philip Randolph and the 1941 march', who: 'A. Philip Randolph', role: 'A. Philip Randolph, president of the Brotherhood of Sleeping Car Porters, a Black labor union', date: 'June 1941', place: 'New York City and Washington, D.C.', art: 'dome', theme: 'American and National Identity',
      sit: 'Factories were hiring huge numbers of workers to build weapons as World War II raged in Europe, but many defense plants refused to hire Black workers or gave them only the lowest jobs, and the armed forces were segregated. Randolph called for 100,000 Black Americans to march on Washington on July 1, 1941. President Roosevelt did not want a march that would embarrass the nation, and he asked Randolph to call it off.',
      ask: 'What would you advise Randolph to do?',
      o: [{ t: 'March anyway, as planned.', by: 'Many supporters of the March on Washington Movement.', n: 'Randolph was ready to march, and the threat is what moved Roosevelt.' },
        { t: 'Call it off only if Roosevelt signs an order banning job discrimination in defense industries.', by: 'Randolph’s demand.', n: 'This is what happened.' },
        { t: 'Call it off in return for Roosevelt’s promise to look into the problem.', by: 'Roosevelt and his aides first tried to settle for talks.', n: 'Randolph refused to accept a promise without an order.' }],
      real: 1, lv: 'rights', lw: 'Randolph wanted a real federal order, not a promise, to protect Black workers’ right to fair jobs.',
      happened: 'Randolph held firm until Roosevelt acted. On June 25, 1941, Roosevelt signed Executive Order 8802, which banned discrimination in defense industries and government “because of race, creed, color, or national origin” and created the Fair Employment Practice Committee. Randolph called off the march but kept his movement going. The order did not end segregation in the military.',
      next: [['June 25, 1941', 'Executive Order 8802. The march is called off.'], ['1942', 'Black newspapers start the Double V campaign: victory over fascism abroad and racism at home.'], ['July 26, 1948', 'After more pressure from Randolph, President Truman orders equal treatment in the armed forces (Executive Order 9981).'], ['August 28, 1963', 'Randolph leads the March on Washington for Jobs and Freedom.']],
      q: { q: 'Randolph’s 1941 victory best shows which strategy?', c: ['Using the threat of mass protest to win federal action', 'Winning a Supreme Court case', 'Electing Black candidates to Congress', 'Moving to the North to find better jobs'], a: 0,
        w: ['Right. The threat of 100,000 marchers in the capital pushed Roosevelt to sign an order. Civil rights leaders used mass protest again in the 1950s and 1960s.', 'Not this. Executive Order 8802 came from the president, not a court.', 'Not this. The change came from an executive order, not new members of Congress.', 'Not this. Many people did move north (the Great Migration), but this victory came from organized pressure on the president.'] } },

    { id: 'berlin', p: 8, yr: '1948', title: 'Truman and the Berlin Blockade', who: 'Harry S. Truman', role: 'President Harry S. Truman', date: 'June 1948', place: 'Berlin, Germany', art: 'plane', theme: 'America in the World',
      sit: 'After World War II, Germany and its capital, Berlin, were divided among the United States, Britain, France, and the Soviet Union. Berlin sat deep inside the Soviet zone. When the Western powers brought a new currency into their zones, the Soviets cut off every road, railway, and canal into West Berlin. More than two million people there had food and coal for only a few weeks.',
      ask: 'What would you advise Truman to do?',
      o: [{ t: 'Send an armed convoy down the highway to break through.', by: 'General Lucius Clay, the American commander in Germany.', n: 'Truman feared a convoy could lead to shooting and a new war with the Soviet Union.' },
        { t: 'Pull out of Berlin.', by: 'Some officials believed the city could not be held.', n: 'Truman refused. He believed leaving would tell Europe the United States could not be trusted.' },
        { t: 'Fly in supplies by air.', by: 'American and British leaders, including General Clay.', n: 'This is what happened.' }],
      real: 2, lv: 'peace', lw: 'Truman wanted to stay in Berlin without firing the first shot. The Soviets would have to shoot down unarmed cargo planes to stop the airlift.',
      happened: 'Truman refused to leave Berlin but avoided a shooting war. The Berlin Airlift began on June 26, 1948. American and British planes flew in food, coal, and medicine around the clock, more than 2.3 million tons in all. In May 1949 the Soviets lifted the blockade.',
      next: [['June 1948', 'The airlift begins.'], ['April 1949', 'The United States and its allies form NATO.'], ['May 1949', 'The Soviets lift the blockade. West Germany is created that month.'], ['1961', 'East Germany builds the Berlin Wall.'], ['1989', 'The Berlin Wall falls.']],
      q: { q: 'The Berlin Airlift is a good example of which Cold War policy?', c: ['Containment: stopping Soviet expansion without starting a war', 'Isolationism: staying out of other countries’ problems', 'Détente: easing tensions with trade and arms deals', 'Rollback: using force to free Soviet-controlled countries'], a: 0,
        w: ['Right. The United States held its ground in Berlin without attacking, which is containment.', 'Not this. Isolationism would have meant leaving Berlin.', 'Not this. Détente came in the 1970s, under Nixon.', 'Not this. Rollback would have meant pushing the Soviets out by force, which Truman avoided.'] } },

    { id: 'montgomery', p: 8, yr: '1955', title: 'The Montgomery bus boycott', who: 'Montgomery’s Black community', role: 'Leaders of Montgomery’s Black community, at a mass meeting', date: 'December 5, 1955', place: 'Montgomery, Alabama', pic: 'P8-24', theme: 'Politics and Power',
      sit: 'On December 1, 1955, Rosa Parks, a local NAACP leader, was arrested for refusing to give up her seat on a city bus to a white man. Jo Ann Robinson and the Women’s Political Council printed thousands of flyers overnight calling for a one-day bus boycott on Monday, December 5. That day the buses ran nearly empty. That evening, thousands of people filled Holt Street Baptist Church and the streets outside to decide what to do next.',
      ask: 'What would you advise the community to do?',
      o: [{ t: 'Declare victory and end the boycott after one successful day.', by: 'Some leaders worried people could not keep walking for long.', n: 'The crowd voted to keep going.' },
        { t: 'Keep boycotting until the city and the bus company meet the community’s demands.', by: 'The new Montgomery Improvement Association.', n: 'This is what happened. The boycott lasted 381 days.' },
        { t: 'Stop the boycott and fight segregation only in court.', by: 'Some wondered whether a lawsuit alone would be enough. Lawyer Fred Gray was already preparing a court challenge.', n: 'They did both: the boycott went on, and in February 1956 Gray also filed a federal lawsuit.' }],
      real: 1, also: [2], lv: 'unity', lw: 'Leaders saw that the community was united and that staying off the buses gave them real economic power.',
      happened: 'The crowd voted to continue. A new group, the Montgomery Improvement Association, led the boycott, with a young minister, Martin Luther King Jr., as its president. Its first demands were modest: polite treatment, first-come, first-served seating, and Black drivers on mostly Black routes. People walked and organized carpools for more than a year. In February 1956, lawyer Fred Gray also filed a federal lawsuit, Browder v. Gayle, for four Black women.',
      next: [['February 1, 1956', 'Browder v. Gayle is filed.'], ['June 1956', 'A federal court rules that segregated buses are unconstitutional.'], ['November 13, 1956', 'The Supreme Court upholds that ruling.'], ['December 21, 1956', 'After 381 days, Montgomery’s buses are integrated.']],
      q: { q: 'Which factor best explains why the boycott succeeded?', c: ['Black riders were a large share of the bus company’s customers, and the community stayed united.', 'The city government supported the boycott from the start.', 'President Eisenhower sent troops to integrate the buses.', 'The boycott ended after one day, so it cost little.'], a: 0,
        w: ['Right. Without Black riders, the bus company lost money, and the community kept it up with carpools and walking, while the lawsuit worked its way to the Supreme Court.', 'Not this. City leaders fought the boycott, and many boycott leaders were arrested.', 'Not this. Federal troops were sent to Little Rock in 1957, not to Montgomery’s buses.', 'Not this. The boycott lasted 381 days.'] } },

    { id: 'littlerock', p: 8, yr: '1957', title: 'Eisenhower and Little Rock', who: 'Dwight D. Eisenhower', role: 'President Dwight D. Eisenhower', date: 'September 1957', place: 'Little Rock, Arkansas', pic: 'P8-23', theme: 'Politics and Power',
      sit: 'In 1954 the Supreme Court ruled in Brown v. Board of Education that segregated public schools were unconstitutional. In September 1957, nine Black students were set to enter Central High School in Little Rock, guided by Daisy Bates, president of the Arkansas NAACP. Governor Orval Faubus sent the Arkansas National Guard to keep them out. After a federal judge ordered the Guard removed, an angry white mob surrounded the school on September 23, and the students had to be taken out for their safety.',
      ask: 'What would you advise Eisenhower to do?',
      o: [{ t: 'Send federal troops to protect the students and enforce the court order.', by: 'The choice Eisenhower made after the mob.', n: 'This is what happened.' },
        { t: 'Keep negotiating with Governor Faubus.', by: 'Eisenhower had met Faubus in Newport, Rhode Island, on September 14.', n: 'Faubus did not keep the students safe, and Eisenhower decided talks had failed.' },
        { t: 'Stay out, and leave enforcement to the courts and local officials.', by: 'Many Southern politicians, and Eisenhower’s own early reluctance.', n: 'After the mob, Eisenhower decided the federal government had to act.' }],
      real: 0, lv: 'law', lw: 'Eisenhower told the nation on television that he was acting to enforce the orders of federal courts.',
      happened: 'On September 24, Eisenhower sent soldiers of the 101st Airborne Division to Little Rock and placed the Arkansas National Guard under federal control. That night he explained on national television that he was enforcing the orders of federal courts. The next day, soldiers escorted the Little Rock Nine into Central High. Inside, the students still faced harassment every day.',
      next: [['September 25, 1957', 'The Little Rock Nine enter Central High with soldiers as escorts.'], ['May 1958', 'Ernest Green becomes the first Black graduate of Central High.'], ['September 1958', 'In Cooper v. Aaron, the Supreme Court rules that states must obey its rulings.'], ['1958–1959', 'Little Rock’s public high schools are closed for a year rather than integrated.']],
      q: { q: 'The Little Rock crisis was mainly a conflict between which two ideas?', c: ['Federal power and states’ rights', 'Isolationism and internationalism', 'Free trade and protective tariffs', 'Urban and rural voters'], a: 0,
        w: ['Right. A governor used state troops to defy a federal court, and the president used federal troops to enforce it.', 'Not this. Those ideas are about foreign policy.', 'Not this. Tariffs had nothing to do with it.', 'Not this. The conflict was between the state of Arkansas and the federal government.'] } },

    { id: 'cuba', p: 8, yr: '1962', title: 'Kennedy and the Cuban Missile Crisis', who: 'John F. Kennedy', role: 'President John F. Kennedy', date: 'October 1962', place: 'The White House', pic: 'P8-06', theme: 'America in the World',
      sit: 'On October 16, 1962, Kennedy learned that photos from a U-2 spy plane showed the Soviet Union building nuclear missile sites in Cuba, about 90 miles from Florida. Once ready, the missiles could reach much of the United States within minutes. For days, Kennedy met in secret with a group of advisers called the ExComm.',
      ask: 'What would you advise Kennedy to do?',
      o: [{ t: 'Bomb the missile sites in a surprise air strike, and maybe invade Cuba.', by: 'The Joint Chiefs of Staff, including Air Force General Curtis LeMay.', n: 'Kennedy feared an attack could kill Soviet soldiers and start a nuclear war.' },
        { t: 'Set up a naval “quarantine” to stop more Soviet weapons from reaching Cuba, and demand the missiles be removed.', by: 'Defense Secretary Robert McNamara and others.', n: 'This is what Kennedy chose.' },
        { t: 'Negotiate a trade, such as removing U.S. missiles from Turkey, and talk before any military action.', by: 'UN Ambassador Adlai Stevenson.', n: 'Kennedy rejected this at first, but a secret version became part of the final deal.' }],
      real: 1, also: [2], lv: 'peace', lw: 'Kennedy wanted to force the missiles out while giving Khrushchev time and room to back down without war.',
      happened: 'Kennedy announced the quarantine on television on October 22. For days the world feared nuclear war, and on October 27 a U.S. pilot was shot down and killed over Cuba. On October 28, Soviet leader Nikita Khrushchev agreed to remove the missiles in return for a U.S. promise not to invade Cuba. In secret, the United States also agreed to remove its missiles from Turkey.',
      next: [['October 22, 1962', 'Kennedy announces the quarantine.'], ['October 28, 1962', 'Khrushchev agrees to remove the missiles.'], ['1963', 'A hotline links Washington and Moscow, and the United States removes its missiles from Turkey.'], ['August 1963', 'The United States, the Soviet Union, and Britain sign the Limited Test Ban Treaty.']],
      q: { q: 'What changed in U.S.-Soviet relations right after the crisis?', c: ['The two sides set up a hotline and signed a treaty limiting nuclear tests.', 'The two sides went to war in Cuba.', 'The Soviet Union and the United States became allies.', 'The United States removed all its troops from Europe.'], a: 0,
        w: ['Right. Coming so close to nuclear war pushed both sides to talk more directly and to limit nuclear testing.', 'Not this. War was avoided.', 'Not this. The Cold War went on for almost 30 more years.', 'Not this. American troops stayed in Europe through the Cold War.'] } },

    { id: 'gulf1990', p: 9, yr: '1990', title: 'Bush and the invasion of Kuwait', who: 'George H. W. Bush', role: 'President George H. W. Bush', date: 'Fall 1990', place: 'Washington, D.C.', art: 'desert', theme: 'America in the World',
      sit: 'On August 2, 1990, Iraq’s army, under the dictator Saddam Hussein, invaded and took over its small, oil-rich neighbor, Kuwait. Iraqi troops were near the border of Saudi Arabia, a key U.S. partner and the world’s largest oil exporter. Bush quickly sent troops to defend Saudi Arabia. The Cold War was ending, and the Soviet Union was no longer blocking action at the United Nations.',
      ask: 'What would you advise Bush to do about Kuwait?',
      o: [{ t: 'Rely on economic sanctions and give them time to force Iraq out.', by: 'Senator Sam Nunn, many Democrats in Congress, and some former military leaders.', n: 'Bush believed sanctions alone would take too long, if they worked at all.' },
        { t: 'Build an international coalition, get approval from the United Nations and a vote in Congress, then use force if Iraq will not leave.', by: 'Bush and Secretary of State James Baker.', n: 'This is what happened.' },
        { t: 'Use force without asking Congress to vote.', by: 'Defense Secretary Dick Cheney argued the president did not need Congress’s approval.', n: 'Bush asked Congress for a vote anyway, and won it.' }],
      real: 1, lv: 'unity', lw: 'Bush wanted wide support at home and abroad, so the war would be seen as the world’s response, not just America’s.',
      happened: 'Bush built a coalition of dozens of countries. In November 1990, the UN Security Council authorized “all necessary means” if Iraq did not leave Kuwait by January 15, 1991. Bush also asked Congress to vote. In January 1991, the Senate approved 52 to 47 and the House 250 to 183. The air war began in mid-January, and a ground war of about 100 hours drove Iraq’s army out of Kuwait.',
      next: [['August 2, 1990', 'Iraq invades Kuwait.'], ['November 29, 1990', 'UN Security Council Resolution 678 authorizes force.'], ['January 12, 1991', 'Congress votes to authorize force.'], ['February 28, 1991', 'The fighting stops. Kuwait is freed, but Saddam Hussein stays in power.'], ['2003', 'The United States invades Iraq and removes Saddam Hussein.']],
      q: { q: 'How did the Gulf War show a change in U.S. foreign policy after the Cold War?', c: ['The United States led a broad coalition with UN approval, and the Soviet Union did not block it.', 'The United States fought alone after the UN refused to act.', 'The United States fought the Soviet Union directly for the first time.', 'The United States went back to isolationism.'], a: 0,
        w: ['Right. With the Cold War ending, the UN Security Council could act together, and the United States led a wide coalition.', 'Not this. The UN approved the use of force in Resolution 678.', 'Not this. The Soviet Union did not fight; it was close to breaking apart.', 'Not this. Sending hundreds of thousands of troops to the Persian Gulf is the opposite of isolationism.'] } }
  ];
  var BY = {}; D.forEach(function (d) { BY[d.id] = d; });

  /* ---------- styles ---------- */
  function css() {
    if (document.getElementById('act-decide-css')) return;
    var s = document.createElement('style'); s.id = 'act-decide-css';
    s.textContent = '' +
      '.dc-steps{display:flex;gap:6px;list-style:none;padding:0;margin:0 0 12px;flex-wrap:wrap}.dc-steps li{flex:1;min-width:120px;font-size:13px;font-weight:800;color:var(--mute);border-top:6px solid var(--card2);padding-top:5px;transition:border-color .4s,color .4s}' +
      '.dc-steps li.on{color:var(--ink);border-color:var(--purple)}.dc-steps li.done{color:var(--goodink);border-color:var(--good)}' +
      '.dc-scene{display:grid;grid-template-columns:minmax(0,300px) 1fr;gap:16px;align-items:start}@media (max-width:720px){.dc-scene{grid-template-columns:1fr}.dc-opt{flex-wrap:wrap}.dc-opt>b{order:-2}.dc-opt .dc-badge{order:-1;margin-left:4px;flex:0 0 auto}.dc-opt>span{flex:1 1 calc(100% - 50px)}}' +
      '.dc-fig{margin:0;background:#0f1126;border:1px solid var(--line);border-radius:12px;overflow:hidden}.dc-fig img{display:block;width:100%;max-height:260px;object-fit:cover}.dc-fig figcaption{font-size:12.5px;color:var(--mute);padding:6px 8px;line-height:1.4}.dc-fig a{color:inherit}' +
      '.dc-art{display:block;width:100%;height:auto}' +
      '.dc-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.dc-chip{background:var(--card2);border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-weight:800;font-size:14px}' +
      '.dc-role{color:#ffe49a;font-weight:700;margin:4px 0 8px}.dc-sit{font-size:17px;line-height:1.55;max-width:70ch}' +
      '.dc-in{animation:dcIn .55s ease-out both}.dc-in2{animation:dcIn .55s .15s ease-out both}.dc-in3{animation:dcIn .55s .3s ease-out both}' +
      '@keyframes dcIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
      '.dc-opts{display:grid;gap:10px;margin-top:8px}.dc-opt{width:100%}.dc-opt[aria-pressed=true]{border-color:var(--yellow);background:rgba(245,197,55,.14)}' +
      '.dc-opt .dc-badge{margin-left:auto;font-size:13px;font-weight:800;border-radius:999px;padding:2px 10px;white-space:nowrap}' +
      '.dc-real{border-color:var(--good)!important;background:var(--goodbg)!important}.dc-real .dc-badge{background:var(--good);color:#06301c}' +
      '.dc-also{border-color:var(--blue)!important}.dc-also .dc-badge{background:var(--blue);color:#06233a}.dc-not .dc-badge{background:#353a62;color:var(--ink)}' +
      '.dc-note{display:block;font-size:14.5px;color:var(--mute);margin-top:4px;line-height:1.45}.dc-note strong{color:var(--ink)}' +
      '.dc-why{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-top:8px}.dc-why .choice{font-size:15.5px;padding:10px 12px}' +
      '.dc-reveal{border:2px solid var(--good);border-radius:14px;padding:14px 16px;margin-top:14px;background:linear-gradient(180deg,rgba(62,207,142,.10),transparent 70%)}' +
      '.dc-reveal h3{margin:0 0 6px;font-size:21px}.dc-stamp{display:inline-block;font-weight:900;letter-spacing:.04em;text-transform:uppercase;font-size:13px;border:3px solid var(--good);color:var(--goodink);border-radius:8px;padding:2px 10px;transform:rotate(-3deg);margin-bottom:8px}' +
      '.dc-pop{animation:dcPop .5s cubic-bezier(.2,1.4,.4,1) both}@keyframes dcPop{from{opacity:0;transform:scale(.6) rotate(-10deg)}to{opacity:1;transform:rotate(-3deg)}}' +
      '.dc-you{background:var(--card2);border-radius:12px;padding:10px 12px;margin:10px 0;font-size:16px;line-height:1.5}' +
      '.dc-tl{list-style:none;margin:10px 0 4px;padding:0 0 0 6px;position:relative}.dc-tl:before{content:"";position:absolute;left:14px;top:6px;bottom:6px;width:4px;border-radius:2px;background:var(--line)}' +
      '.dc-tl .dc-bar{position:absolute;left:14px;top:6px;width:4px;border-radius:2px;background:var(--purple);height:0;transition:height 1.6s ease-out}' +
      '.dc-tl li{position:relative;padding:4px 0 10px 34px;opacity:0;transform:translateX(-8px);transition:opacity .45s,transform .45s}.dc-tl li.on{opacity:1;transform:none}' +
      '.dc-tl li:before{content:"";position:absolute;left:8px;top:8px;width:16px;height:16px;border-radius:50%;background:var(--purple);border:3px solid var(--bg)}' +
      '.dc-tl b{display:block;color:#e2d6ff;font-size:14.5px}.dc-tl span{font-size:16px;line-height:1.45}' +
      '.dc-plane{animation:dcFly 5s ease-in-out infinite alternate}@keyframes dcFly{from{transform:translateX(-30px)}to{transform:translateX(30px)}}' +
      '.dc-sun{animation:dcGlow 3s ease-in-out infinite alternate}@keyframes dcGlow{to{opacity:.65}}' +
      '.dc-hub .act .lt.dc-mid{color:#ffe49a;background:rgba(245,197,55,.14)}' +
      '.dc-opt:focus-visible,.dc-why .choice:focus-visible,.dc-q .choice:focus-visible,.dc-wrap .btn:focus-visible,.dc-wrap a:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){.dc-in,.dc-in2,.dc-in3,.dc-pop,.dc-plane,.dc-sun{animation:none}.dc-tl li{transition:none}.dc-tl .dc-bar{transition:none}.dc-steps li{transition:none}}';
    document.head.appendChild(s);
  }

  /* ---------- helpers ---------- */
  function on() { return !window.ASLF || window.ASLF.show('decide'); }
  function open(d) { return C().unitOpen('u' + d.p); }
  function list() { return D.filter(open); }
  function st() { var s = C().store(); s.acts = s.acts || {}; s.acts.decide = s.acts.decide || {}; return s.acts.decide; }
  function rec(id, k, v) { var s = st(); s[id] = s[id] || {}; s[id][k] = v; C().save(); }
  function got(id) { return st()[id] || {}; }
  function L(i) { return 'ABCD'.charAt(i); }

  function pic(d) {
    var p = d.pic && (US.pics || {})[d.pic];
    if (p && p.src && !p.link && !(p.warn && p.warn.length)) {
      return '<figure class="dc-fig dc-in"><img src="' + E(p.src) + '" alt="' + E(p.alt) + '"><figcaption>' + E(p.cap) + ' <span>' + E(p.cred || '') + (p.lic ? ' ' + E(p.lic) : '') + (p.page ? ' <a href="' + E(p.page) + '" target="_blank" rel="noopener">Source ↗</a>' : '') + '</span></figcaption></figure>';
    }
    return '<figure class="dc-fig dc-in">' + art(d.art || 'dome', d) + '<figcaption>Drawing for this activity: ' + E(d.place) + ', ' + E(d.date) + '.</figcaption></figure>';
  }
  /* simple drawings (no emoji) for decisions without a fitting picture */
  function art(k, d) {
    var sky = '<defs><linearGradient id="dcSky' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f63"/><stop offset="1" stop-color="#5a4a8a"/></linearGradient></defs><rect width="320" height="200" fill="url(#dcSky' + k + ')"/>';
    var g = '';
    if (k === 'press') g = '<rect y="160" width="320" height="40" fill="#3a2f2a"/><rect x="95" y="60" width="130" height="18" fill="#8a6a3a"/><rect x="105" y="78" width="12" height="82" fill="#6b4f2a"/><rect x="203" y="78" width="12" height="82" fill="#6b4f2a"/><rect x="154" y="40" width="12" height="60" fill="#b8893b"/><rect x="120" y="100" width="80" height="14" fill="#b8893b"/><rect x="112" y="128" width="96" height="10" fill="#f6efdc"/><rect x="128" y="20" width="64" height="8" rx="4" fill="#b8893b"/>' +
      '<g class="dc-in2"><rect x="232" y="104" width="62" height="56" fill="#f6efdc"/><rect x="238" y="112" width="50" height="5" fill="#2a2116"/><rect x="238" y="122" width="40" height="3" fill="#5b4a32"/><rect x="238" y="129" width="46" height="3" fill="#5b4a32"/><rect x="238" y="136" width="36" height="3" fill="#5b4a32"/><rect x="238" y="143" width="44" height="3" fill="#5b4a32"/></g>';
    if (k === 'dome') g = '<rect y="165" width="320" height="35" fill="#2f4a3a"/><rect x="70" y="120" width="180" height="45" fill="#e8e4d8"/><rect x="60" y="112" width="200" height="10" fill="#d4cfbf"/>' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<rect x="' + (82 + i * 22) + '" y="124" width="7" height="38" fill="#c9c3b0"/>'; }).join('') +
      '<rect x="125" y="88" width="70" height="26" fill="#e8e4d8"/><path d="M125 88 Q160 30 195 88 Z" fill="#f2efe6"/><rect x="157" y="30" width="6" height="16" fill="#f2efe6"/>' +
      '<g class="dc-in2">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<circle cx="' + (20 + i * 28) + '" cy="182" r="6" fill="#1b1e3a"/><rect x="' + (15 + i * 28) + '" y="187" width="10" height="13" fill="#1b1e3a"/>'; }).join('') + '<rect x="34" y="150" width="70" height="20" fill="#f6efdc"/><rect x="40" y="156" width="58" height="4" fill="#2a2116"/><rect x="36" y="170" width="3" height="16" fill="#6b4f2a"/><rect x="216" y="150" width="70" height="20" fill="#f6efdc"/><rect x="222" y="156" width="58" height="4" fill="#2a2116"/><rect x="282" y="170" width="3" height="16" fill="#6b4f2a"/></g>';
    if (k === 'plane') g = '<rect y="160" width="320" height="40" fill="#3b3f4f"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (10 + i * 52) + '" y="' + (128 + (i % 2) * 10) + '" width="40" height="' + (32 - (i % 2) * 10) + '" fill="#262a3d"/>'; }).join('') +
      '<g class="dc-plane"><g transform="translate(110 70)"><rect x="0" y="14" width="110" height="16" rx="8" fill="#c9ced9"/><path d="M40 16 L70 -14 L82 -14 L64 16 Z" fill="#aeb4c2"/><path d="M40 28 L70 58 L82 58 L64 28 Z" fill="#aeb4c2"/><path d="M0 16 L-6 0 L8 0 L14 16 Z" fill="#aeb4c2"/><rect x="88" y="17" width="16" height="6" rx="2" fill="#3b4a6b"/></g></g>' +
      '<rect class="dc-in2" x="132" y="150" width="56" height="10" fill="#8a6a3a"/>';
    if (k === 'desert') g = '<circle class="dc-sun" cx="250" cy="52" r="26" fill="#f5c537"/><path d="M0 150 Q80 120 160 148 T320 140 V200 H0 Z" fill="#c99a5b"/><path d="M0 172 Q100 150 200 170 T320 166 V200 H0 Z" fill="#b5844a"/>' +
      '<g class="dc-in2"><rect x="40" y="128" width="8" height="30" fill="#6b5a3a"/><rect x="30" y="122" width="28" height="8" fill="#6b5a3a"/><rect x="66" y="132" width="6" height="26" fill="#6b5a3a"/><rect x="58" y="128" width="22" height="6" fill="#6b5a3a"/></g>';
    return '<svg class="dc-art" viewBox="0 0 320 200" role="img" aria-label="Simple drawing of ' + E(d.place) + '">' + sky + g + '</svg>';
  }
  function steps(n) {
    var names = ['The situation', 'Your advice', 'What really happened', 'Connect it'];
    return '<ol class="dc-steps" aria-label="Steps">' + names.map(function (x, i) { return '<li class="' + (i < n ? 'done' : i === n ? 'on' : '') + '"' + (i === n ? ' aria-current="step"' : '') + '>' + (i < n ? '✓ ' : (i + 1) + '. ') + x + '</li>'; }).join('') + '</ol>';
  }

  /* ---------- hub ---------- */
  function hub() {
    css();
    var c = C(), ds = list(), done = ds.filter(function (d) { return got(d.id).q != null; }).length;
    var t = 'Step into a real turning point. Read the situation, pick what you would advise the leader to do and why, then see what really happened and what came next. Every choice here is one that leaders or the people around them really argued about.';
    var nextD = ds.filter(function (d) { return got(d.id).q == null; })[0] || ds[0];
    var body = '<div class="card dc-hub"><h2>🧭 Decision points</h2><p class="lead">' + t + ' ' + S(t) + '</p>' +
      (ds.length ? '<div class="prow"><span>' + done + ' of ' + ds.length + ' decisions done</span></div><div class="pbar"><i style="width:' + Math.round(done / ds.length * 100) + '%"></i></div>' +
        '<div class="actions"><a class="btn primary" href="#decide/' + nextD.id + '">' + (done ? 'Next decision: ' : 'Start: ') + E(nextD.title) + ' →</a></div>' : '<p>' + c.CLOSED_MSG + '</p>') + '</div>';
    for (var p = 2; p <= 9; p++) {
      var dp = ds.filter(function (d) { return d.p === p; }); if (!dp.length) continue;
      body += '<div class="sem">Period ' + p + ' · ' + E((c.UNITS[p] || {}).yrs || '') + '</div><div class="card dc-hub">' + dp.map(tile).join('') + '</div>';
    }
    c.page(['#acts', 'Activities'], body);
  }
  function tile(d) {
    var r = got(d.id), tag = r.q != null ? '<span class="lt">✓ Done</span>' : r.pick != null ? '<span class="lt dc-mid">Started</span>' : '';
    return '<a class="act" href="#decide/' + d.id + '"><span class="ai" aria-hidden="true">🧭</span><span><div class="an">' + d.yr + ': ' + E(d.title) + '</div><div class="ap">' + E(d.ask) + '</div></span>' + tag + '</a>';
  }

  /* ---------- one decision ---------- */
  function play(id) {
    css();
    var c = C(), d = BY[id];
    if (!d) return hub();
    if (!open(d)) { c.page(HUB, '<div class="card"><h2>🧭 Decision points</h2><p>Your teacher hasn’t opened Period ' + d.p + ' yet.</p><div class="actions"><a class="btn primary" href="#decide">See the decisions you can do</a></div></div>'); return; }
    var ds = list(), k = ds.indexOf(d), prev = got(d.id);
    var html = '<div class="card dc-wrap">' +
      '<div class="qtop"><span>Period ' + d.p + ' · ' + E(d.theme) + '</span><span>Decision ' + (k + 1) + ' of ' + ds.length + '</span></div>' +
      '<div id="dc-steps">' + steps(0) + '</div>' +
      '<div class="dc-scene">' + pic(d) + '<div><div class="dc-chips"><span class="dc-chip dc-in">📅 ' + E(d.date) + '</span><span class="dc-chip dc-in2">📍 ' + E(d.place) + '</span></div>' +
      '<h2 class="dc-in2">' + E(d.title) + '</h2><div class="dc-role dc-in3">You are advising: ' + E(d.role) + '</div>' +
      '<p class="dc-sit dc-in3">' + E(d.sit) + '</p>' + S(d.sit, 'Read the situation') + '</div></div>' +
      '<h3 class="qq" id="dc-ask">' + E(d.ask) + '</h3>' + S(d.ask + ' ' + d.o.map(function (o, i) { return 'Choice ' + L(i) + '. ' + o.t; }).join(' '), 'Read the choices') +
      (prev.pick != null ? '<p class="small">Last time you chose ' + L(prev.pick) + '. You can choose again.</p>' : '') +
      '<div class="dc-opts" role="group" aria-labelledby="dc-ask">' + d.o.map(function (o, i) { return '<button type="button" class="choice dc-opt" data-i="' + i + '" aria-pressed="false"><b>' + L(i) + '</b><span>' + E(o.t) + '<span class="dc-note" hidden></span></span><span class="dc-badge" hidden></span></button>'; }).join('') + '</div>' +
      '<div id="dc-why" hidden></div><div id="dc-out" aria-live="polite"></div></div>';
    c.page(HUB, html);
    var root = document.querySelector('.dc-wrap'), pick = null;
    var opts = root.querySelectorAll('.dc-opt');
    function setStep(n) { root.querySelector('#dc-steps').innerHTML = steps(n); }
    Array.prototype.forEach.call(opts, function (b) {
      b.onclick = function () {
        if (root.classList.contains('dc-revealed')) return;
        pick = +b.getAttribute('data-i');
        Array.prototype.forEach.call(opts, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        setStep(1); askWhy();
      };
    });
    function askWhy() {
      var w = root.querySelector('#dc-why'), t = 'You chose ' + L(pick) + '. What is your main reason? Tap one.';
      w.hidden = false;
      w.innerHTML = '<div class="msg info dc-in"><b>' + E(t) + '</b> ' + S(t + ' ' + VAL.map(function (v) { return v.t; }).join('. ')) +
        '<div class="dc-why">' + VAL.map(function (v, i) { return '<button type="button" class="choice" data-v="' + i + '"><span aria-hidden="true">' + v.i + '</span> <span>' + E(v.t) + '</span></button>'; }).join('') + '</div>' +
        '<p class="small" style="margin:8px 0 0">You can still change your choice above before you pick a reason.</p></div>';
      var first = w.querySelector('.choice'); if (first) first.focus({ preventScroll: true });
      Array.prototype.forEach.call(w.querySelectorAll('.choice'), function (vb) { vb.onclick = function () { reveal(+vb.getAttribute('data-v')); }; });
    }
    function reveal(why) {
      root.classList.add('dc-revealed');
      rec(d.id, 'pick', pick); rec(d.id, 'why', why);
      root.querySelector('#dc-why').hidden = true;
      setStep(2);
      var also = d.also || [];
      Array.prototype.forEach.call(opts, function (b, i) {
        var o = d.o[i], cls = i === d.real ? 'dc-real' : also.indexOf(i) >= 0 ? 'dc-also' : 'dc-not';
        b.classList.add(cls); b.disabled = true;
        var bd = b.querySelector('.dc-badge'); bd.hidden = false; bd.textContent = i === d.real ? '✓ What happened' : also.indexOf(i) >= 0 ? '＋ Also done' : 'Not chosen';
        var n = b.querySelector('.dc-note'); n.hidden = false; n.innerHTML = '<strong>Who wanted it:</strong> ' + E(o.by) + ' <strong>What became of it:</strong> ' + E(o.n);
      });
      var match = pick === d.real || also.indexOf(pick) >= 0, lv = vIdx(d.lv);
      var you = (match ? 'Your advice matched what ' + d.who + ' did. ' : 'You advised ' + L(pick) + '. ' + d.who + ' chose ' + L(d.real) + '. That is not wrong: your choice was one real people argued for, and history might have gone differently. ') +
        'Your main reason: “' + VAL[why].t + '.” ' + (why === lv ? 'That was the main reason behind the real decision, too. ' : 'The main reason behind the real decision was different: “' + VAL[lv].t + '.” ') + d.lw;
      var out = root.querySelector('#dc-out');
      out.innerHTML = '<div class="dc-reveal dc-in"><div class="dc-stamp dc-pop">What really happened</div><h3>' + E(d.who) + '’s choice</h3>' +
        '<p class="dc-sit">' + E(d.happened) + '</p>' + S(d.happened, 'Read it to me') +
        '<div class="dc-you">' + (match ? '✅ ' : '🤔 ') + E(you) + ' ' + S(you) + '</div>' +
        '<h3>What happened next</h3><ol class="dc-tl"><i class="dc-bar" aria-hidden="true"></i>' + d.next.map(function (x) { return '<li><b>' + E(x[0]) + '</b><span>' + E(x[1]) + '</span></li>'; }).join('') + '</ol>' +
        S(d.next.map(function (x) { return x[0] + ': ' + x[1]; }).join('. '), 'Read the timeline') +
        '<div class="actions"><button type="button" class="btn primary" id="dc-go">Connect it to the AP course →</button></div></div><div id="dc-q"></div>';
      runTimeline(out.querySelector('.dc-tl'));
      out.querySelector('.dc-reveal').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      out.querySelector('#dc-go').onclick = function () { this.parentNode.remove(); askQ(); };
    }
    function runTimeline(ol) {
      var lis = ol.querySelectorAll('li'), bar = ol.querySelector('.dc-bar');
      if (RM) { Array.prototype.forEach.call(lis, function (li) { li.classList.add('on'); }); bar.style.height = 'calc(100% - 12px)'; return; }
      setTimeout(function () { bar.style.height = 'calc(100% - 12px)'; }, 60);
      Array.prototype.forEach.call(lis, function (li, i) { setTimeout(function () { li.classList.add('on'); }, 250 + i * 380); });
    }
    function askQ() {
      setStep(3);
      var q = d.q, box = root.querySelector('#dc-q'), t = q.q;
      box.innerHTML = '<div class="card inner dc-q dc-in"><div class="small">AP theme: ' + E(d.theme) + '</div><div class="qq" id="dc-qq">' + E(t) + '</div>' + S(t + ' ' + q.c.map(function (x, i) { return L(i) + '. ' + x; }).join(' ')) +
        '<div class="choices one" role="group" aria-labelledby="dc-qq">' + q.c.map(function (x, i) { return '<button type="button" class="choice" data-i="' + i + '"><b>' + L(i) + '</b><span>' + E(x) + '</span></button>'; }).join('') + '</div><div id="dc-fb" aria-live="polite"></div></div>';
      box.querySelector('.dc-q').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
      var bs = box.querySelectorAll('.choice');
      Array.prototype.forEach.call(bs, function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-i'), ok = i === q.a;
          Array.prototype.forEach.call(bs, function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); else x.classList.add('dim'); });
          rec(d.id, 'q', ok ? 1 : 0); setStepDone();
          var msg = ok ? '✅ ' + q.w[i] : '❌ You chose ' + L(i) + ': “' + q.c[i].replace(/\.$/, '') + '.” ' + q.w[i] + '<div class="rightans">The answer is ' + L(q.a) + ': “' + q.c[q.a].replace(/\.$/, '') + '.” ' + q.w[q.a] + '</div>';
          var nx = ds[k + 1];
          box.querySelector('#dc-fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + ' dc-in">' + msg + ' ' + S(msg) + '</div>' +
            '<div class="actions">' + (nx ? '<a class="btn primary" href="#decide/' + nx.id + '">Next decision: ' + E(nx.title) + ' →</a>' : '<a class="btn primary" href="#decide">See all decisions →</a>') +
            '<a class="btn" href="#decide">All decisions</a><button type="button" class="btn ghost" id="dc-again">↺ Try this one again</button>' + (c.UNITS[d.p] ? '<a class="btn ghost" href="#u/' + d.p + '">Period ' + d.p + ' page</a>' : '') + '</div>';
          box.querySelector('#dc-again').onclick = function () { play(d.id); };
          var f = box.querySelector('.actions .btn'); if (f) f.focus({ preventScroll: true });
        };
      });
    }
    function setStepDone() { root.querySelector('#dc-steps').innerHTML = steps(4); }
  }

  /* ---------- register ---------- */
  US.ACTS.decide = {
    icon: '🧭', name: 'Decision points', sub: 'Advise a real leader at a turning point, then see what really happened', units: [2, 3, 4, 5, 6, 7, 8, 9],
    route: function (rest) {
      if (!on()) { css(); C().page(['#acts', 'Activities'], '<div class="card"><h2>🧭 Decision points</h2><p>Your teacher hasn’t opened this yet.</p><div class="actions"><a class="btn primary" href="#acts">Back to activities</a></div></div>'); return; }
      rest = rest || [];
      if (rest[0]) play(rest[0]); else hub();
    },
    unitLinks: function (u) {
      if (!on() || !C().unitOpen('u' + u)) return [];
      return D.filter(function (d) { return d.p === u; }).map(function (d) { return { href: '#decide/' + d.id, icon: '🧭', name: 'Decision point: ' + d.title, sub: d.ask }; });
    },
    list: D
  };
})();
