/* asl.cool/apush — Historical evidence bank, periods 1 to 3. Entries: e(period, year, name, themes, arguments, what happened, how to use it, careful).
   Themes: nat wxt geo mig pce wor arc soc. Arguments: gov fed rights deny reform econ land world back slav.
   Written in our words. No quotes, no casualty counts. Plain ES5. */
(function () {
  window.US = window.US || {};
  var D = US.EVD = US.EVD || [];
  function e(p, yr, n, th, ar, what, use, care) { D.push({ p: p, yr: yr, n: n, th: th.split(','), ar: ar.split(','), what: what, use: use, care: care || '' }); }

  /* ---------- Period 1: 1491 to 1607 ---------- */
  e(1, 'Starting in 1492', 'The Columbian Exchange', 'geo,wxt,mig', 'econ,land',
    'Crops, animals, and diseases crossed the Atlantic in both directions. Horses, cattle, and wheat came to the Americas, while corn, potatoes, and tobacco went to Europe. Diseases from Europe spread through Native communities that had no earlier exposure and caused huge losses.',
    'Argue that contact reshaped economies and populations on both sides of the ocean, or that disease was a major reason European colonies gained a foothold.',
    'Do not use it to say Native peoples were simply defeated. Many nations adapted, traded, and fought back.');
  e(1, 'Early 1500s', 'The encomienda system', 'wxt,soc', 'econ,deny',
    'The Spanish crown gave colonists the right to demand labor and payments from Native communities in a region, supposedly in return for protecting and converting them. In practice, colonists forced Native people to work, often in mines and fields, under harsh conditions.',
    'Argue that Spanish colonization rested on coerced Native labor. It also works as a contrast with English colonies, which relied more on indentured servants and enslaved Africans.');
  e(1, '1519 to 1521', 'The fall of Tenochtitlan', 'wor,pce', 'world,land',
    'Hernán Cortés and a small Spanish force reached the Aztec capital with thousands of Native allies who resented Aztec rule. A smallpox outbreak then weakened the city’s defenders, and the Spanish and their allies took it.',
    'Argue that Spanish success depended on Native allies, local rivalries, and disease, not only on weapons.',
    'Avoid saying that a few hundred Spaniards conquered an empire alone. That leaves out the Native allies who did much of the fighting.');
  e(1, 'About 1050 to 1350', 'Cahokia and the Mississippian cities', 'geo,nat,wxt', 'econ,land',
    'Cahokia, near present-day St. Louis, was a large city with huge earthen mounds and trade links across much of the continent. It had declined well before Europeans arrived.',
    'Argue that Native societies before 1492 were varied and complex, with cities, farming, and long-distance trade, which answers the idea of an empty continent.',
    'Its decline came before European contact, so do not blame Europeans for it.');
  e(1, '1400s and 1500s', 'Sugar plantations and the early Atlantic slave trade', 'wxt,soc', 'econ,deny',
    'Portuguese and Spanish planters grew sugar on Atlantic islands using enslaved African labor. The same plantation model spread to Brazil and the Caribbean, and millions of Africans were kidnapped, enslaved, and forcibly transported across the Atlantic.',
    'Argue that demand for cheap labor to grow cash crops drove the Atlantic slave trade, and that plantation slavery was an economic system, not an accident.');
  e(1, '1494', 'The Treaty of Tordesillas', 'wor,pce', 'world,land',
    'With the pope’s approval, Spain and Portugal agreed on a line that divided their claims to lands outside Europe. Neither asked the people who already lived there.',
    'Argue that European powers treated other peoples’ lands as theirs to divide, and that rivalry among them pushed colonization forward.',
    'England, France, and the Netherlands later ignored the line, so it did not control the whole continent.');

  /* ---------- Period 2: 1607 to 1754 ---------- */
  e(2, '1607 to 1620s', 'Jamestown and tobacco', 'wxt,geo', 'econ,land',
    'Jamestown nearly failed until colonists found that tobacco sold well in Europe. Tobacco farming spread fast, needed large amounts of land and labor, and brought conflict with the Powhatan people. The headright system gave land to anyone who paid for a servant’s passage.',
    'Argue that the profit motive and a cash crop shaped Chesapeake society, including its demand for labor and its hunger for Native land.');
  e(2, '1619', 'The House of Burgesses', 'pce,nat', 'rights',
    'Virginia’s colonists began meeting in an elected assembly. Only white landowning men could vote for it.',
    'Argue that habits of self-government grew in the colonies early, and that those habits later fed resistance to Parliament. It also shows how limited that self-government was.',
    'It was not democracy by our standards. Women, enslaved people, free Black men, and Native people were shut out.');
  e(2, '1660s to 1705', 'Virginia’s slave codes', 'soc,wxt', 'deny,econ',
    'Virginia passed laws that made enslavement lifelong and passed it to children through the mother. Later codes limited the movement, assembly, and rights of enslaved people and treated them as property.',
    'Argue that racial slavery was built by law, step by step, and was not a natural or unavoidable result of the colonies’ labor needs.');
  e(2, '1676', 'Bacon’s Rebellion', 'pce,soc,geo', 'land,back,deny',
    'Frontier settlers in Virginia, many of them poor and former servants, were angry that Governor Berkeley would not support attacks on Native peoples and that good land was out of reach. They attacked Native communities and then turned on the governor’s government, burning Jamestown.',
    'Argue that elites feared unrest among poor whites and servants, and that planters then leaned harder on enslaved African labor and on white racial solidarity.',
    'Historians debate how much the rebellion caused that shift. Say “contributed to,” not “caused.”');
  e(2, '1630s to 1640s', 'Puritan Massachusetts and its dissenters', 'nat,arc,pce', 'rights,deny',
    'Puritans built towns around a church, a town meeting, and a duty to educate children to read the Bible. They also banished dissenters. Roger Williams went on to found Rhode Island, and Anne Hutchinson was forced out for her religious views.',
    'Argue that New England combined local self-government with strict religious control, and that dissent shaped other colonies.');
  e(2, '1680', 'The Pueblo Revolt', 'wor,soc,pce', 'land,back',
    'Pueblo peoples in New Mexico, resisting forced labor and attacks on their religion, drove the Spanish out of the region. The Spanish returned in the 1690s and allowed somewhat more room for Pueblo religious practice.',
    'Argue that Native peoples organized successful resistance to colonization and that colonial rulers sometimes changed policy because of it.');
  e(2, '1730s and 1740s', 'The First Great Awakening', 'arc,nat', 'reform,rights',
    'Traveling preachers such as George Whitefield and Jonathan Edwards held huge emotional revivals. Many colonists began to trust their own religious experience over the authority of established ministers.',
    'Argue that the Awakening created a shared colonial experience and a habit of questioning authority that helped prepare the ground for the Revolution.',
    'Historians disagree about how directly it led to independence. Treat it as one influence.');
  e(2, '1651 to 1673', 'The Navigation Acts', 'wxt,pce', 'gov,econ',
    'Parliament required that colonial trade go through English ships and ports and that certain goods, like tobacco and sugar, be sent only to England. The goal, mercantilism, was to make the colonies serve the mother country’s wealth.',
    'Argue that Britain treated the colonies as an economic resource, which set up later conflicts over trade and taxes.',
    'Enforcement was weak for decades, a policy called salutary neglect. Do not say the colonists felt crushed by these laws in 1700.');
  e(2, '1739', 'The Stono Rebellion', 'soc,pce', 'deny,back',
    'In South Carolina, enslaved people rose up, seized weapons, and marched toward Spanish Florida, where the Spanish had offered freedom. The militia stopped them. South Carolina then passed a harsher slave code.',
    'Argue that enslaved people resisted openly and often, and that white colonists answered with tighter control.');

  /* ---------- Period 3: 1754 to 1800 ---------- */
  e(3, '1763', 'The Proclamation of 1763', 'geo,pce', 'land,gov',
    'After the French and Indian War, Britain banned colonial settlement west of the Appalachians to avoid expensive wars with Native nations after Pontiac’s War. Many colonists who wanted western land were angry, and many ignored it.',
    'Argue that the end of the war created new tensions between Britain and its colonists. It also shows Native nations as a force Britain had to deal with.');
  e(3, '1765', 'The Stamp Act and the colonial response', 'pce,wxt', 'reform,gov',
    'Parliament taxed paper goods, such as newspapers and legal documents, to help pay for the war’s debt. Colonists argued that only their own assemblies could tax them. Protesters formed the Sons of Liberty, boycotted British goods, and sent delegates to the Stamp Act Congress. Parliament repealed the tax in 1766 but claimed the right to make laws for the colonies.',
    'Argue that colonial resistance grew out of a constitutional argument about who could tax, and that colonists learned to organize across colonies.');
  e(3, '1773 to 1774', 'The Boston Tea Party and the Coercive Acts', 'pce', 'reform,gov,back',
    'Protesters destroyed a large shipment of tea in Boston Harbor. Parliament answered by closing the port and cutting back Massachusetts’s self-government. Other colonies saw this as a threat to all of them and called the First Continental Congress.',
    'Argue that British punishment widened the resistance and turned a local protest into an intercolonial movement.');
  e(3, '1776', 'Common Sense', 'nat,arc', 'reform',
    'Thomas Paine’s pamphlet argued in plain language that monarchy was unjust and that America should be independent. It sold widely and was read aloud in taverns and public places.',
    'Argue that printed words and plain language helped win ordinary people to the idea of independence.');
  e(3, '1776', 'The Declaration of Independence', 'nat,pce', 'rights,deny',
    'The Declaration used Enlightenment ideas of natural rights and government by consent to justify separating from Britain. It did not end slavery, and Thomas Jefferson, its main author, enslaved people his whole life.',
    'Argue that the founding ideals were powerful and that later reformers, from abolitionists to the Seneca Falls delegates, used them against the nation’s own failures.',
    'Do not leave out the contradiction. The rights it named were not extended to enslaved people or to women.');
  e(3, '1775', 'Dunmore’s Proclamation', 'soc,wor', 'rights,deny',
    'Virginia’s royal governor, Lord Dunmore, promised freedom to enslaved people of rebel owners who joined the British side. Many escaped to British lines in response.',
    'Argue that the war opened paths to freedom for enslaved people and that both sides saw their labor as a weapon.',
    'Dunmore’s goal was military, not moral. Also, the British did not free everyone.');
  e(3, '1783', 'The Treaty of Paris', 'wor,geo', 'land,world',
    'Britain recognized American independence and gave up land east of the Mississippi River. No Native nation took part in the talks, though many had fought in the war.',
    'Argue that independence opened the West to American settlers and put Native nations in a weaker position.');
  e(3, '1787', 'The Northwest Ordinance', 'pce,geo', 'gov,land,slav',
    'Congress under the Articles of Confederation set a process for new states north of the Ohio River to enter the Union as equals. It banned slavery in that territory and promised schools and basic rights. It also opened Native land to settlement.',
    'Argue that the Confederation Congress could create lasting government policy, and that slavery was already a sectional question.',
    'The ban did not free people already enslaved in the area, and settlement led to conflicts with Native nations.');
  e(3, '1787', 'The three-fifths compromise', 'pce,soc', 'deny,slav,fed',
    'At the Constitutional Convention, delegates agreed that three-fifths of the enslaved population would count for representation and taxes. That gave slaveholding states more seats in the House and more electoral votes. Delegates also agreed that Congress could not end the Atlantic slave trade before 1808.',
    'Argue that the Constitution protected slavery and that compromises over it shaped national politics for decades.');
  e(3, '1790 to 1791', 'Hamilton’s financial plan', 'pce,wxt', 'gov,fed,econ',
    'Alexander Hamilton convinced Congress to have the federal government take over state war debts and create a national bank. Jefferson and Madison argued the Constitution did not allow it. The split helped create the first political parties.',
    'Argue that early debates about the Constitution’s meaning, loose or strict, shaped party politics and federal power.');
  e(3, '1794', 'The Whiskey Rebellion', 'pce', 'fed,gov,back',
    'Farmers in western Pennsylvania resisted a federal tax on whiskey. President Washington led a large militia force to the region and the protest collapsed.',
    'Argue that the new national government was willing to enforce its laws, and that it handled protest very differently than the weak Confederation had.');
  e(3, '1798', 'The Alien and Sedition Acts', 'pce,nat', 'deny,back,fed',
    'The Federalist Congress made it harder for immigrants to become citizens, allowed the president to expel noncitizens seen as dangerous, and made criticism of the government a crime. Several Republican newspaper editors were prosecuted. Jefferson and Madison answered with the Kentucky and Virginia Resolutions, claiming states could judge such laws.',
    'Argue that early parties fought over free speech and federal power, and that the First Amendment was tested almost at once.');
})();
