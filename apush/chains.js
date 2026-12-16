/* asl.cool/apush — 2026-12-13: Cause and effect chains (Teacher Portal id 'chains').
   Students build a causal chain one step at a time: tap a card (or drag it onto the chain, or press Enter on it) to make it the next step.
   A wrong card shakes and says why it is not the next step; a distractor card says why it does not belong at all. When the chain is
   complete, arrows draw in one at a time, each with a one-sentence "because". Then a complexity bonus (a second cause or a longer-term effect).
   Routes: #chains (all chains by period), #chains/<id>. Progress: store.acts.chains (on this device only). Plain ES5, no libraries. */
(function () {
  window.US = window.US || {};
  var ID = 'chains';

  /* ---------- the chains ----------
     c: the cards in causal order [name, date shown after it is placed]; y: the "because" for each link (c[i] → c[i+1]);
     x: optional distractor [name, date, why it does not belong]; b: complexity bonus, first choice is right, w = why for each choice. */
  var CH = [
    /* ---- Period 1 ---- */
    { id: 'maize', p: 1, t: 'Maize and settled societies',
      c: [['Maize farming spreads north from Mexico', 'before 1492'], ['Farmers grow a dependable food surplus', 'before 1492'], ['People settle in permanent villages and populations grow', 'before 1492'], ['Large, complex societies like Cahokia and the Pueblo towns develop', 'before 1492']],
      y: ['Maize stores well and yields a lot of food per acre, so farmers who grew it could count on extra food.',
          'With a steady food supply, people no longer had to move with the seasons to hunt and gather.',
          'Bigger, settled populations could support leaders, trade networks, and big building projects like Cahokia’s mounds and the Pueblo towns.'],
      x: ['Horses arrive with the Spanish', 'after 1492', 'Horses came with Europeans after 1492. They changed life on the Great Plains, but they had nothing to do with how maize farming built settled societies before contact.'],
      b: { c: ['Where dry land made maize hard to grow, like the Great Basin, many peoples stayed mobile hunters and gatherers, so environment also shaped how societies lived.',
               'Spanish settlers brought maize to the Americas from Europe.',
               'Cahokia was built by the Aztecs as a northern capital.'],
           w: ['Right. This adds a second cause: the environment. It explains why some Native societies became large farming towns while others did not.',
               'Not true. Maize was first grown in Mexico thousands of years before Europeans arrived. It went from the Americas to Europe, not the other way.',
               'Not true. Cahokia was built by Mississippian peoples near present-day St. Louis. It had no connection to the Aztec Empire.'] } },
    { id: 'disease', p: 1, t: 'Contact, disease, and forced labor',
      c: [['Columbus reaches the Caribbean', '1492'], ['Smallpox and other European diseases spread among Native peoples', '1500s'], ['Native populations collapse', '1500s'], ['Spanish colonists bring more and more enslaved Africans to labor', '1500s']],
      y: ['Contact brought Europeans, and the germs they carried, across the Atlantic for good.',
          'Native peoples had never been exposed to diseases like smallpox and measles, so they had no immunity, and epidemics killed huge numbers.',
          'With so many Native workers dead, Spanish colonists turned more and more to enslaved Africans for labor on plantations and in mines.'],
      x: ['Treaty of Tordesillas', '1494', 'The Treaty of Tordesillas divided land claims between Spain and Portugal. It was about who could claim land, not about disease or labor.'],
      b: { c: ['Spanish forced-labor systems like the encomienda worked many Native people to death, which added to the population collapse.',
               'Native peoples had already built up immunity to smallpox before 1492.',
               'The population collapse made Spain lose interest in the Americas.'],
           w: ['Right. Disease was the biggest killer, but war and brutal forced labor were a second cause of the collapse.',
               'Not true. Smallpox did not exist in the Americas before contact, which is exactly why it was so deadly.',
               'Not true. Spain kept expanding its empire and its mines for centuries.'] } },
    { id: 'silver', p: 1, t: 'Conquest, silver, and rival empires',
      c: [['Spanish conquistadors, with Native allies, defeat the Aztec and Inca empires', '1521 and 1532'], ['Spain takes over huge silver mines like Potosí', '1545'], ['American silver makes Spain the richest power in Europe', 'later 1500s'], ['England, France, and the Netherlands look for American colonies of their own', 'late 1500s–1600s']],
      y: ['Conquering the two great empires gave Spain control of the lands where the richest silver deposits were found.',
          'Ships carried tons of silver to Spain every year, paying for its armies and navy.',
          'Spain’s rivals saw how much wealth the Americas produced and wanted a share for themselves.'],
      x: ['Martin Luther begins the Protestant Reformation', '1517', 'The Reformation began in Germany in 1517 for religious reasons. It deepened rivalry with Catholic Spain, but it was not caused by American silver.'],
      b: { c: ['Native workers forced to labor under the mita system dug the silver at Potosí, so Spain’s wealth rested on forced labor.',
               'England founded Jamestown in order to capture Mexico’s silver mines.',
               'Spain’s silver kept its economy strong forever without any problems.'],
           w: ['Right. This adds who paid the price: the silver boom depended on forced Native labor.',
               'Not true. Jamestown (1607) was in Virginia. Its backers hoped to find gold there, not to attack Mexico.',
               'Not true. So much silver caused rising prices (inflation) in Spain, and Spain went bankrupt several times.'] } },
    { id: 'encom', p: 1, t: 'Debating how to treat Native peoples',
      c: [['The encomienda system forces Native people to work for Spanish colonists', 'early 1500s'], ['Bartolomé de las Casas condemns the abuse to the Spanish crown', '1510s–1540s'], ['Spain’s New Laws try to limit the encomienda', '1542'], ['Colonists push back, and forced labor continues in new forms like the repartimiento', 'later 1500s']],
      y: ['Las Casas saw the cruelty of the encomienda firsthand, gave up his own grant, and spent decades protesting it.',
          'His reports helped convince King Charles I (Holy Roman Emperor Charles V) to issue the New Laws in 1542.',
          'Colonists depended on Native labor and fought the New Laws, so Spain weakened them and forced labor went on under new names.'],
      x: ['Jacques Cartier explores the St. Lawrence River', '1534', 'Cartier explored Canada for France. It had nothing to do with Spain’s labor system or the debate over it.'],
      b: { c: ['Las Casas at first suggested using enslaved Africans in place of Native workers, an idea he later regretted, so the debate may also have encouraged the growth of African slavery.',
               'The New Laws ended all forced labor in Spanish America for good.',
               'Juan Ginés de Sepúlveda argued that Native peoples were fully equal to Europeans.'],
           w: ['Right. This is a longer-term effect: protecting Native people without questioning slavery helped push the Spanish toward African slavery.',
               'Not true. Colonists resisted, Spain backed down on key parts, and forced labor continued.',
               'Not true. In the Valladolid debate (1550–1551), Sepúlveda argued the opposite and Las Casas defended Native peoples.'] } },

    /* ---- Period 2 ---- */
    { id: 'tobacco', p: 2, t: 'Tobacco, labor, and slavery in Virginia',
      c: [['John Rolfe grows a tobacco that sells well in England', '1612'], ['A tobacco boom creates a huge demand for land and workers', '1610s–1620s'], ['Planters bring thousands of indentured servants from England', '1600s'], ['Former servants who can’t get good land join Bacon’s Rebellion', '1676'], ['Planters turn more and more to enslaved Africans for labor', 'late 1600s']],
      y: ['Once Virginia had a crop that made money, planters wanted as much land and as many workers as they could get.',
          'Most early workers were poor English people who agreed to work for several years in exchange for the trip to America.',
          'When their terms ended, many freed servants found the best land already taken, and their anger exploded in Bacon’s Rebellion.',
          'After the rebellion, planters saw armed, landless freedmen as a danger and relied more on enslaved Africans, who could be held for life.'],
      x: ['Pilgrims sign the Mayflower Compact', '1620', 'The Mayflower Compact was signed by settlers heading for Plymouth in New England. It had nothing to do with tobacco or labor in Virginia.'],
      b: { c: ['Fewer English people were willing to come as servants after the 1680s, as wages rose in England, which also pushed planters toward slavery.',
               'Tobacco needed very little land, so Virginia stayed small.',
               'Bacon’s rebels were fighting to end slavery.'],
           w: ['Right. This adds a second cause: the supply of servants was shrinking at the same time.',
               'Not true. Tobacco wore out the soil fast, so planters kept needing new land.',
               'Not true. Bacon’s Rebellion was mostly about land and attacks on Native peoples. Some enslaved and indentured people did join the rebels, but the rebellion was not about ending slavery.'] } },
    { id: 'dominion', p: 2, t: 'The Dominion of New England',
      c: [['King James II combines northern colonies into the Dominion of New England and ends their assemblies', '1686'], ['The Glorious Revolution overthrows James II in England', '1688'], ['Boston colonists overthrow Governor Andros, and the Dominion ends', '1689'], ['Colonial assemblies return and grow stronger', '1690s–1700s']],
      y: ['James II wanted more control over the colonies, but many in England also opposed his rule and his Catholic faith.',
          'When news arrived that James had been overthrown, Bostonians jailed his governor, Edmund Andros.',
          'With the Dominion gone, colonists got their assemblies back, and they guarded that self-government closely afterward.'],
      x: ['Pueblo Revolt', '1680', 'The Pueblo Revolt drove the Spanish out of New Mexico. It was a Spanish colonial story, not part of England’s fight over colonial self-government.'],
      b: { c: ['The English Bill of Rights (1689) and John Locke’s writings gave colonists ideas about limits on rulers that they used again in the 1760s and 1770s.',
               'The Dominion of New England made the colonies more democratic.',
               'Andros was overthrown by Spanish troops.'],
           w: ['Right. This is a longer-term effect: the ideas of 1688–1689 came back during the American Revolution.',
               'Not true. The Dominion shut down elected assemblies, which is why colonists hated it.',
               'Not true. Andros was overthrown by Boston colonists in April 1689.'] } },
    { id: 'philip', p: 2, t: 'King Philip’s War',
      c: [['English settlers spread onto Wampanoag and other Native lands', '1620s–1670s'], ['Metacom (called King Philip by the English) leads Native nations in war', '1675'], ['The war kills far more Native people than colonists, hundreds of captives are sold into slavery, and Native power in southern New England is broken', '1676'], ['English settlement spreads across southern New England', 'late 1600s']],
      y: ['As settlers took more land and pushed English laws on Native peoples, the Wampanoag leader Metacom decided to fight back.',
          'It was one of the deadliest wars in American history for its size: thousands died and many towns were destroyed.',
          'With Native nations defeated, and many survivors killed, sold into slavery, or forced away, English colonists moved onto their lands.'],
      x: ['William Penn founds Pennsylvania', '1681', 'Penn founded Pennsylvania as a Quaker colony far from New England. It was not part of this war or what caused it.'],
      b: { c: ['Some Native nations, like the Mohegans and many Pequots, fought on the English side, showing that Native nations made their own choices and alliances.',
               'King Philip’s War was fought between England and France.',
               'The war ended with the Wampanoag taking back most of New England.'],
           w: ['Right. This adds complexity: it was not simply “colonists against Native peoples.” Native nations made their own decisions.',
               'Not true. It was fought between New England colonists (with some Native allies) and a group of Native nations led by Metacom.',
               'Not true. The war ended in defeat for Metacom’s side in 1676.'] } },
    { id: 'pueblo', p: 2, t: 'The Pueblo Revolt',
      c: [['Spanish missionaries suppress Pueblo religion and colonists demand labor', '1600s'], ['Drought, hunger, and Apache raids make life even harder', '1660s–1670s'], ['Popé leads the Pueblo Revolt and drives the Spanish out of New Mexico', '1680'], ['When Spain returns, it allows more Pueblo religious practice and eases labor demands', '1692 and after']],
      y: ['Years of having their ceremonies banned and their labor taken built deep anger among the Pueblo peoples.',
          'Hard times made Spanish demands even harder to bear, and the Pueblo blamed the loss of their traditions.',
          'The revolt showed the Spanish they could not rule by force alone, so after reconquest they allowed more Pueblo religious practice and eased labor demands.'],
      x: null,
      b: { c: ['The Pueblo Revolt shows Native peoples resisting colonization and forcing a colonial power to change its policies.',
               'The Pueblo Revolt took place in English Virginia.',
               'After 1680, the Spanish never came back to New Mexico.'],
           w: ['Right. This is the bigger meaning: Native resistance changed how Spain ruled in the Southwest.',
               'Not true. It took place in Spanish New Mexico, around Santa Fe.',
               'Not true. Spain returned and retook New Mexico in 1692.'] } },
    { id: 'awake', p: 2, t: 'The First Great Awakening',
      c: [['Many colonists feel their churches have grown formal and distant', 'early 1700s'], ['Preachers like Jonathan Edwards and George Whitefield lead emotional revivals', '1730s–1740s'], ['Churches split into “New Lights” and “Old Lights,” and new churches grow', '1740s'], ['Colonists grow used to choosing their own faith and questioning authority', 'mid-1700s']],
      y: ['People hungry for a more personal faith flocked to revival preachers who spoke with passion.',
          'Revivals divided congregations between supporters (New Lights) and critics (Old Lights), and churches like the Baptists grew.',
          'When people could reject their minister and pick a new church, they got practice questioning those in charge.'],
      x: ['Zenger trial', '1735', 'The Zenger trial was about printing criticism of New York’s governor. It also challenged authority, but it came from politics, not from the revivals.'],
      b: { c: ['New colleges like the College of New Jersey (later Princeton) were founded partly to train ministers for the new churches.',
               'The Great Awakening made the colonies all join one official church.',
               'The Great Awakening happened after the American Revolution.'],
           w: ['Right. This is another effect: the revivals led to new colleges.',
               'Not true. It did the opposite: it split churches and made colonial religion more varied.',
               'Not true. The First Great Awakening was in the 1730s and 1740s, decades before the Revolution.'] } },

    /* ---- Period 3 ---- */
    { id: 'debt', p: 3, t: 'Paying for the war',
      c: [['The French and Indian War (Seven Years’ War)', '1754–1763'], ['Britain is left deep in debt', '1763'], ['Parliament passes the Stamp Act to raise money in the colonies', '1765'], ['Colonists protest with boycotts and the Stamp Act Congress: “no taxation without representation”', '1765'], ['Parliament repeals the Stamp Act but passes the Declaratory Act', '1766']],
      y: ['Winning a world war was very expensive, and Britain also planned to keep troops in North America.',
          'British leaders thought the colonists should help pay for the war fought partly to protect them.',
          'Colonists argued that only their own elected assemblies could tax them, and they had no members in Parliament.',
          'Boycotts hurt British merchants, so Parliament repealed the tax, but it insisted it could still make laws for the colonies “in all cases whatsoever.”'],
      x: ['Northwest Ordinance', '1787', 'The Northwest Ordinance set up how western territories would become states. It came after independence and was not part of the Stamp Act crisis.'],
      b: { c: ['The Proclamation of 1763, which barred settlement west of the Appalachians, angered colonists around the same time and added a second grievance.',
               'The Stamp Act was a tax on tea only.',
               'The colonists won seats in Parliament after the Stamp Act Congress.'],
           w: ['Right. This adds a second cause of anger: Britain was also limiting where colonists could settle.',
               'Not true. The Stamp Act taxed printed paper: newspapers, legal documents, playing cards, and more.',
               'Not true. Colonists never got seats in Parliament.'] } },
    { id: 'tea', p: 3, t: 'From tea to independence',
      c: [['Parliament passes the Tea Act', '1773'], ['Colonists dump tea in Boston Harbor: the Boston Tea Party', '1773'], ['Parliament punishes Massachusetts with the Coercive (Intolerable) Acts', '1774'], ['The First Continental Congress meets and organizes resistance', '1774'], ['Fighting breaks out at Lexington and Concord', '1775'], ['The Second Continental Congress declares independence', '1776']],
      y: ['The Tea Act gave the East India Company a monopoly and kept a tax on tea, so colonists saw it as a trick to get them to accept Parliament’s right to tax them.',
          'Parliament wanted to make an example of Boston, so it closed the port and limited Massachusetts self-government.',
          'Other colonies saw the punishment of Massachusetts as a threat to them all, so they sent delegates to work together.',
          'The Congress backed a boycott and urged colonies to prepare militias, and British troops marched to seize militia weapons at Concord.',
          'Once blood was shed, and with Thomas Paine’s Common Sense spreading the case for independence, many colonists gave up on reconciling with Britain.'],
      x: null,
      b: { c: ['Not all colonists agreed: about one in five stayed loyal to Britain, so independence divided Americans.',
               'The Boston Tea Party happened because the Tea Act raised the price of tea very high.',
               'The Declaration of Independence was signed before the fighting at Lexington and Concord.'],
           w: ['Right. This adds complexity: Loyalists, and many undecided colonists, show the Revolution was not unanimous.',
               'Not true. The Tea Act actually made legal tea cheaper. Colonists objected to the tax and the monopoly, not the price.',
               'Not true. Lexington and Concord were in April 1775; the Declaration came in July 1776.'] } },
    { id: 'articles', p: 3, t: 'From the Articles to the Constitution',
      c: [['The Articles of Confederation create a weak central government', '1781'], ['Congress can’t tax, so debts pile up and states struggle', '1780s'], ['Indebted farmers rise up in Shays’ Rebellion', '1786–1787'], ['Delegates meet at the Constitutional Convention', '1787'], ['The Constitution is ratified', '1788']],
      y: ['Fearing a powerful government like Britain’s, the states gave Congress no power to tax or regulate trade.',
          'Massachusetts raised taxes to pay its war debts, and farmers who could not pay faced losing their farms.',
          'Congress could not raise an army to stop the rebellion, which convinced many leaders that the national government needed more power.',
          'After months of compromise, the new plan went to the states, and the ninth state, New Hampshire, ratified it in June 1788.'],
      x: ['Whiskey Rebellion', '1794', 'The Whiskey Rebellion came after the Constitution, under President Washington. It showed the new government could enforce its laws, but it was not a cause of the Constitution.'],
      b: { c: ['The Articles did have a success: the Northwest Ordinance (1787) set up how new states would join and banned slavery in the Northwest Territory.',
               'The Articles of Confederation gave Congress too much power to tax.',
               'Shays’ Rebellion happened in Virginia.'],
           w: ['Right. This adds complexity: the Articles were weak, but not a total failure.',
               'Not true. The problem was the opposite: Congress could not tax at all.',
               'Not true. Shays’ Rebellion was in western Massachusetts.'] } },
    { id: 'parties', p: 3, t: 'The first political parties',
      c: [['Hamilton’s financial plan creates a national bank', '1790–1791'], ['Jefferson and Madison organize opposition, and the first parties form', '1790s'], ['The Federalist Congress passes the Alien and Sedition Acts', '1798'], ['The Virginia and Kentucky Resolutions protest the Acts', '1798'], ['Jefferson wins the election of 1800', '1800']],
      y: ['Jefferson and Madison believed the bank was unconstitutional and favored Northern merchants over farmers, so they built an opposing party.',
          'During a crisis with France (the Quasi-War), Federalists passed laws that made it a crime to publish false or malicious criticism of the government.',
          'Jefferson and Madison secretly wrote resolutions arguing that states could judge whether federal laws were constitutional.',
          'Anger at the Acts helped Democratic-Republicans win in 1800, and power passed peacefully from one party to another.'],
      x: null,
      b: { c: ['The idea in the Virginia and Kentucky Resolutions, that states can judge federal laws, came back in the Nullification Crisis of 1832.',
               'Washington’s Farewell Address praised political parties.',
               'The Alien and Sedition Acts were passed by Jefferson’s party.'],
           w: ['Right. This is a longer-term effect: states’ rights arguments returned again and again.',
               'Not true. Washington warned against the dangers of parties.',
               'Not true. They were passed by the Federalists under President John Adams.'] } },

    /* ---- Period 4 ---- */
    { id: 'cotton', p: 4, t: 'Cotton and the expansion of slavery',
      c: [['Eli Whitney’s cotton gin makes cleaning cotton fast', '1793'], ['Cotton farming spreads across the Deep South', '1800s–1810s'], ['Slavery expands west as enslaved people are forced to new cotton lands', '1800s–1810s'], ['Missouri asks to join the Union as a slave state', '1819'], ['Congress passes the Missouri Compromise', '1820']],
      y: ['The gin made short-staple cotton, which grows in much of the South, very profitable to grow.',
          'Planters needed huge numbers of workers to plant and pick cotton, so slavery grew with every new cotton field.',
          'As slavery moved west, the question came up of whether new states would allow it.',
          'Missouri’s request threatened the balance of free and slave states in the Senate, so Congress made Missouri a slave state, Maine a free state, and banned slavery north of 36°30′ in the rest of the Louisiana Purchase.'],
      x: ['Erie Canal finished', '1825', 'The Erie Canal linked the Great Lakes to New York City. It was a Northern transportation project, not part of the story of cotton and slavery.'],
      b: { c: ['After Congress banned importing enslaved Africans in 1808, the domestic slave trade forced about a million enslaved people from the Upper South to the Deep South by 1860.',
               'The cotton gin reduced the need for enslaved labor.',
               'The Missouri Compromise banned slavery everywhere west of the Mississippi River.'],
           w: ['Right. This is a longer-term effect: families were torn apart as slavery moved west.',
               'Not true. This is a common mistake. The gin made cotton so profitable that slavery grew much larger.',
               'Not true. Missouri itself became a slave state; the ban applied only north of 36°30′ in the rest of the Louisiana Purchase.'] } },
    { id: 'canal', p: 4, t: 'The Erie Canal and the Market Revolution',
      c: [['The Erie Canal is finished', '1825'], ['The cost of shipping goods between the Great Lakes and New York City drops sharply', '1820s–1830s'], ['Western farmers sell crops in Eastern markets, and New York City pulls far ahead as the nation’s busiest port', '1830s'], ['The North and the West become tied together by trade', '1840s–1850s']],
      y: ['Moving goods by canal boat was far cheaper and faster than by wagon over rough roads.',
          'Cheap shipping let farmers in Ohio and beyond sell wheat and corn in the East, and it made New York City a trading giant.',
          'As trade grew, the economies of the Northeast and the Old Northwest depended on each other, more than on the South.'],
      x: ['Nat Turner’s Rebellion', '1831', 'Nat Turner’s Rebellion was a revolt by enslaved people in Virginia. It was an important event, but it was not part of the canal and trade story.'],
      b: { c: ['Factories in New England, like the Lowell mills, grew at the same time, so Eastern workers needed Western food and Western farmers had buyers.',
               'The Erie Canal connected the Mississippi River to the Pacific Ocean.',
               'The canal made the South the center of Northern trade.'],
           w: ['Right. This adds a second cause: industry in the Northeast grew along with canal trade.',
               'Not true. It connected Lake Erie to the Hudson River, and through it to New York City.',
               'Not true. It tied the North and the West together, not the North and the South.'] } },
    { id: 'removal', p: 4, t: 'Cherokee removal',
      c: [['Gold is found on Cherokee land in Georgia, and settlers demand the land', '1829'], ['Congress passes the Indian Removal Act', '1830'], ['A small group of Cherokee signs the Treaty of New Echota without the nation’s approval', '1835'], ['The U.S. Army forces the Cherokee west on the Trail of Tears', '1838']],
      y: ['Georgia and its settlers pressured the federal government, and President Jackson supported moving Native nations west of the Mississippi.',
          'The law let the president make removal treaties, and U.S. officials signed one with a minority faction even though the Cherokee government rejected it.',
          'The Senate approved the treaty anyway, and when most Cherokee refused to leave, soldiers rounded them up; thousands died on the journey.'],
      x: ['Seneca Falls Convention', '1848', 'Seneca Falls was a women’s rights meeting in New York. It had nothing to do with Cherokee removal.'],
      b: { c: ['The Cherokee fought removal in court and won Worcester v. Georgia (1832), but President Jackson did not act to enforce it.',
               'The Cherokee had refused to adopt farming or written laws.',
               'The Trail of Tears happened before the Indian Removal Act.'],
           w: ['Right. This adds complexity: the Cherokee resisted through the U.S. legal system and won, but the ruling was not enforced.',
               'Not true. The Cherokee had farms, a written language (Sequoyah’s syllabary), a newspaper, and a written constitution (1827).',
               'Not true. The Removal Act was 1830; the Trail of Tears began in 1838.'] } },
    { id: 'reform', p: 4, t: 'From revivals to women’s rights',
      c: [['The Second Great Awakening spreads revivals across the country', '1800s–1830s'], ['Reform movements grow: temperance, abolition, and better schools', '1820s–1830s'], ['Women abolitionists are kept from taking part at the World Anti-Slavery Convention in London', '1840'], ['Elizabeth Cady Stanton and Lucretia Mott hold the Seneca Falls Convention', '1848']],
      y: ['Revival preachers taught that people could choose to be saved and should work to make society better, so many joined reform causes.',
          'Women did much of the work of abolition, but men in charge often refused to let them speak or vote at meetings.',
          'Stanton and Mott met in London when they were shut out, and that experience led them to organize the first women’s rights convention.'],
      x: ['Monroe Doctrine', '1823', 'The Monroe Doctrine warned Europe not to set up new colonies in the Americas. It was foreign policy, not part of the reform movements.'],
      b: { c: ['Frederick Douglass spoke for women’s right to vote at Seneca Falls, showing how the abolition and women’s rights movements were linked.',
               'The Seneca Falls Convention won women the right to vote in 1848.',
               'The Second Great Awakening discouraged people from joining reform movements.'],
           w: ['Right. This adds a connection: the abolition movement shaped the women’s rights movement.',
               'Not true. It demanded the vote; women did not win it nationally until the 19th Amendment in 1920.',
               'Not true. It inspired many people to join reform movements.'] } },

    /* ---- Period 5 ---- */
    { id: 'mexwar', p: 5, t: 'Land from Mexico and a new crisis',
      c: [['The United States annexes Texas', '1845'], ['The Mexican–American War begins', '1846'], ['The Treaty of Guadalupe Hidalgo gives the United States the Mexican Cession', '1848'], ['The gold rush fills California, and it asks to join as a free state', '1849'], ['Congress passes the Compromise of 1850', '1850']],
      y: ['Mexico had never accepted Texas independence, and the two countries disagreed over the border, so annexation led to war.',
          'The U.S. won the war and took a huge area from Mexico, including California and New Mexico.',
          'Gold had just been found in California in 1848, and the rush of settlers soon wanted statehood.',
          'A free California would upset the balance of free and slave states, so Congress made a package deal: California free, and a tougher Fugitive Slave Act for the South.'],
      x: ['Gadsden Purchase', '1853', 'The Gadsden Purchase bought a strip of land for a southern railroad route in 1853, after the Compromise of 1850. It was not a cause of the crisis.'],
      b: { c: ['The Wilmot Proviso (1846), which tried to ban slavery in any land won from Mexico, shows the fight over the new land started even before the war ended.',
               'The Compromise of 1850 settled the slavery question for good.',
               'The Mexican Cession included the Oregon Country.'],
           w: ['Right. This adds a second cause: the slavery fight over the new land was already underway in 1846.',
               'Not true. Within four years the Kansas–Nebraska Act reopened the fight.',
               'Not true. Oregon was settled with Britain in the Oregon Treaty of 1846.'] } },
    { id: 'kansas', p: 5, t: 'From Kansas to secession',
      c: [['The Kansas–Nebraska Act lets settlers vote on slavery and repeals the Missouri Compromise line', '1854'], ['Pro- and antislavery settlers clash in “Bleeding Kansas”', '1855–1856'], ['The new Republican Party grows fast in the North', '1856'], ['Abraham Lincoln is elected president', '1860'], ['South Carolina secedes from the Union', '1860']],
      y: ['Popular sovereignty meant whoever got to Kansas first could decide, so both sides rushed in settlers, and violence followed.',
          'Bleeding Kansas convinced many Northerners that slavery had to be stopped from spreading, and the Republican Party gave them a home.',
          'Republicans won almost every Northern state in 1860, which was enough to win without any Southern votes.',
          'Southern leaders believed a Republican president would threaten slavery, so South Carolina left the Union in December 1860.'],
      x: ['Homestead Act', '1862', 'The Homestead Act gave free western land to settlers in 1862, during the Civil War. It came after secession, so it could not have caused it.'],
      b: { c: ['The Dred Scott decision (1857) said Congress could not ban slavery in the territories, which made many Northerners fear slavery would spread everywhere.',
               'Lincoln campaigned in 1860 on ending slavery in the Southern states right away.',
               'Bleeding Kansas happened in Nebraska.'],
           w: ['Right. This adds a second cause of the North–South split.',
               'Not true. Lincoln and the Republicans promised to stop slavery’s spread into the territories, not to end it where it already existed.',
               'Not true. The violence was in Kansas Territory.'] } },
    { id: 'emanc', p: 5, t: 'The road to emancipation',
      c: [['The Union stops Lee’s army at Antietam', '1862'], ['Lincoln issues the Emancipation Proclamation', '1863'], ['About 180,000 Black men serve in the Union Army', '1863–1865'], ['The 13th Amendment abolishes slavery', '1865']],
      y: ['Lincoln had been waiting for a victory, so the Proclamation would not look desperate, and Antietam gave him one.',
          'The Proclamation opened the Union Army to Black men, and many who had been enslaved joined up.',
          'Black soldiers’ service, and the fact that the Proclamation did not free everyone, strengthened the case for ending slavery everywhere in the Constitution.'],
      x: ['Pacific Railway Act', '1862', 'The Pacific Railway Act funded the transcontinental railroad. It passed the same year as Antietam but was not part of the road to emancipation.'],
      b: { c: ['Enslaved people who escaped to Union lines from 1861 on pushed the government toward emancipation, showing they helped free themselves.',
               'The Emancipation Proclamation freed enslaved people in the border states, like Kentucky.',
               'The 13th Amendment was ratified before the war started.'],
           w: ['Right. This adds a second cause: the actions of enslaved people themselves.',
               'Not true. It applied only to areas in rebellion. The loyal border states were left out.',
               'Not true. It was ratified in December 1865, after the war ended.'] } },
    { id: 'recon', p: 5, t: 'Congress takes over Reconstruction',
      c: [['Southern states pass Black Codes to control freedpeople', '1865–1866'], ['Congress passes the Civil Rights Act of 1866 over Johnson’s veto', '1866'], ['Congress proposes the 14th Amendment, and most Southern states reject it', '1866'], ['The Reconstruction Acts put the South under military rule and require ratifying the 14th Amendment', '1867'], ['The 14th Amendment is ratified', '1868']],
      y: ['The Black Codes looked like slavery under a new name, so Republicans in Congress passed a law to protect Black citizens’ rights.',
          'Republicans worried a later Congress or the courts could undo the law, so they wrote citizenship and equal protection into the Constitution.',
          'When the South refused, Congress made ratifying the amendment a condition for Southern states to rejoin the Union.',
          'New Southern governments, elected with Black men voting, ratified the amendment, and it became part of the Constitution in July 1868.'],
      x: ['Panic of 1873', '1873', 'The Panic of 1873 came years later and helped end Reconstruction. It was not part of how Congress took control of it.'],
      b: { c: ['The 14th Amendment’s equal protection clause was later used in Brown v. Board of Education (1954) to end legal school segregation.',
               'President Johnson strongly supported the 14th Amendment.',
               'The 14th Amendment gave women the right to vote.'],
           w: ['Right. This is a longer-term effect: the amendment shaped civil rights cases nearly a century later.',
               'Not true. Johnson opposed it and urged Southern states to reject it.',
               'Not true. Women won the vote nationally with the 19th Amendment in 1920.'] } },
    { id: 'endrecon', p: 5, t: 'The end of Reconstruction',
      c: [['The Panic of 1873 starts a long depression', '1873'], ['Northern voters turn away from Reconstruction, and Democrats win the House', '1874'], ['White Democrats retake Southern state governments, often with violence', '1870s'], ['The election of 1876 is disputed', '1876'], ['The Compromise of 1877 ends Reconstruction', '1877']],
      y: ['With jobs and businesses failing, many Northerners cared more about the economy than about protecting rights in the South.',
          'With less Northern support, white Democrats calling themselves “Redeemers” used fraud and violence by groups like the White League to win back power.',
          'Disputed results from Southern states, including Florida, Louisiana, and South Carolina, left the 1876 election undecided.',
          'Democrats accepted Republican Rutherford B. Hayes as president, and the last federal troops were withdrawn from Southern statehouses.'],
      x: ['Transcontinental railroad completed', '1869', 'The transcontinental railroad was finished in 1869. It was a story about the West, not part of how Reconstruction ended.'],
      b: { c: ['Supreme Court rulings like the Slaughterhouse Cases (1873) narrowed the 14th Amendment, weakening federal protection of Black rights.',
               'Reconstruction ended because all Southern states voted to end segregation.',
               'The Compromise of 1877 made Samuel Tilden president.'],
           w: ['Right. This adds a second cause: the courts also weakened Reconstruction.',
               'Not true. After Reconstruction, Southern states built Jim Crow segregation.',
               'Not true. Tilden, the Democrat, lost; Hayes, the Republican, became president.'] } },

    /* ---- Period 6 ---- */
    { id: 'plains', p: 6, t: 'Railroads and the Great Plains',
      c: [['Congress passes the Pacific Railway Act', '1862'], ['The transcontinental railroad is completed', '1869'], ['Settlers, ranchers, and hunters pour onto the Great Plains', '1870s–1880s'], ['Bison herds are nearly wiped out', '1870s–1880s'], ['Plains nations are forced onto reservations', '1870s–1880s']],
      y: ['The law gave railroad companies land and loans, and workers, many of them Chinese and Irish immigrants, built the line.',
          'Railroads made the trip west fast and cheap, and they carried bison hides and cattle back east.',
          'Hide hunters killed bison by the millions, and by 1889 only about a thousand were left.',
          'Plains nations depended on the bison for food, shelter, and much more, so losing them made it very hard to resist U.S. pressure to move to reservations.'],
      x: ['Pendleton Civil Service Act', '1883', 'The Pendleton Act made some federal jobs depend on exams instead of political connections. It had nothing to do with the Plains.'],
      b: { c: ['Plains nations resisted, as when Lakota and Cheyenne warriors defeated Custer at the Little Bighorn (1876), showing they fought to keep their land.',
               'The railroad was built mostly by enslaved workers.',
               'The bison population grew because of the railroad.'],
           w: ['Right. This adds complexity: Native nations fought back and won battles, even though they lost the larger struggle.',
               'Not true. Slavery had been abolished in 1865. The railroad was built by paid workers, many of them immigrants.',
               'Not true. The railroad helped hunters and markets nearly destroy the herds.'] } },
    { id: 'labor', p: 6, t: 'Workers organize',
      c: [['Factory and railroad work brings long hours, low pay, and danger', '1870s–1890s'], ['Workers form national unions like the Knights of Labor and the AFL', '1869 and 1886'], ['Major strikes break out, like the Homestead and Pullman strikes', '1892 and 1894'], ['Owners and the government break strikes with guards, court orders, and federal troops', '1890s']],
      y: ['One worker alone had no power against a giant company, so workers joined together to demand better pay and hours.',
          'When companies cut wages, unions called strikes that shut down steel mills and railroads.',
          'Companies hired private guards, and in the Pullman Strike a federal court order and federal troops ended the strike, which weakened unions for years.'],
      x: ['Hull House opens', '1889', 'Hull House was a settlement house that helped immigrants in Chicago. It was a reform effort, not part of the union and strike story.'],
      b: { c: ['The Haymarket bombing (1886) made many Americans link unions with violence, which badly hurt the Knights of Labor.',
               'The government usually sided with strikers in the 1890s.',
               'The AFL organized all workers, skilled and unskilled, into one big union.'],
           w: ['Right. This adds another cause: public fear after Haymarket hurt the labor movement.',
               'Not true. Courts and troops usually sided with owners.',
               'Not true. The AFL organized mostly skilled workers by craft. The Knights of Labor were the ones open to almost all workers.'] } },
    { id: 'populist', p: 6, t: 'Farmers and the Populists',
      c: [['Farmers face falling crop prices, high railroad rates, and debt', '1870s–1890s'], ['Farmers organize the Grange and the Farmers’ Alliances', '1867 and 1870s–1880s'], ['The Populist Party writes the Omaha Platform', '1892'], ['Democrats adopt free silver and nominate William Jennings Bryan', '1896'], ['McKinley wins, and the Populist Party fades', '1896']],
      y: ['Farmers felt railroads, banks, and middlemen were squeezing them, so they banded together.',
          'The alliances went into politics, forming the People’s (Populist) Party with demands like free silver and government ownership of railroads.',
          'The Populists’ ideas, especially free silver, became so popular that Democrats took them over in 1896.',
          'When the Democrats and Populists both backed Bryan and he lost to McKinley, the Populists lost their separate identity.'],
      x: ['Plessy v. Ferguson', '1896', 'Plessy v. Ferguson upheld segregation in 1896. It was a major event that year, but it was not part of the farmers’ movement.'],
      b: { c: ['Many Populist ideas, like a graduated income tax and the direct election of senators, became law in 1913 with the 16th and 17th Amendments.',
               'The Populists wanted to put the country on a strict gold standard.',
               'The Populist Party was made up mostly of factory owners.'],
           w: ['Right. This is a longer-term effect: the Populists lost elections but many of their ideas won later.',
               'Not true. They wanted free silver to put more money in circulation.',
               'Not true. It was made up mostly of farmers, with some workers.'] } },
    { id: 'jimcrow', p: 6, t: 'Jim Crow and the fight against it',
      c: [['Federal troops leave the South', '1877'], ['Southern states pass segregation laws and voting barriers like poll taxes and literacy tests', '1880s–1890s'], ['The Supreme Court upholds “separate but equal” in Plessy v. Ferguson', '1896'], ['Black activists organize to fight back and found the NAACP', '1909']],
      y: ['Without federal protection, white Democrats in the South were free to pass laws that took away Black rights.',
          'Homer Plessy deliberately challenged a Louisiana train segregation law, but the Court ruled that separate facilities were legal.',
          'With the courts backing segregation, activists like W. E. B. Du Bois and Ida B. Wells helped found the NAACP to fight it, especially in court.'],
      x: ['Dawes Act', '1887', 'The Dawes Act broke up reservation land into individual plots. It was federal American Indian policy, not part of the Jim Crow story.'],
      b: { c: ['Black Southerners also responded by moving away, from the Exodusters to Kansas (1879) to the Great Migration north.',
               'Plessy v. Ferguson ended segregation on trains.',
               'Jim Crow laws were passed by Congress for the whole country.'],
           w: ['Right. This adds another response: leaving the South.',
               'Not true. Plessy upheld segregation.',
               'Not true. They were state and local laws, mostly in the South.'] } },

    /* ---- Period 7 ---- */
    { id: 'empire', p: 7, t: 'The Spanish–American War and empire',
      c: [['Cubans rise up against Spanish rule', '1895'], ['Yellow journalism and the explosion of the USS Maine stir up Americans', '1898'], ['The United States fights Spain in the Spanish–American War', '1898'], ['The United States takes the Philippines, Puerto Rico, and Guam', '1898'], ['The Philippine–American War begins', '1899']],
      y: ['Newspapers like Hearst’s and Pulitzer’s printed shocking, often exaggerated stories about Spanish cruelty in Cuba.',
          'When the Maine blew up in Havana harbor, many Americans blamed Spain, and Congress declared war in April 1898.',
          'The U.S. won quickly, and in the peace treaty Spain gave up those islands.',
          'Filipinos had fought for independence from Spain, and when the U.S. took control instead, they fought the United States.'],
      x: ['Panama Canal construction begins', '1904', 'The Panama Canal was started in 1904, after this chain. It was part of later U.S. power in Latin America.'],
      b: { c: ['The Anti-Imperialist League (1898) argued that ruling colonies broke American ideals of self-government, so the nation was divided.',
               'Cuba became a U.S. state after the war.',
               'Investigators in 1898 proved Spain blew up the Maine.'],
           w: ['Right. This adds complexity: many Americans opposed building an empire.',
               'Not true. Cuba became independent, but under the Platt Amendment (1901) the U.S. kept the right to intervene.',
               'Not true. The cause of the explosion was never proven; a later study suggested it was likely an accident inside the ship.'] } },
    { id: 'progress', p: 7, t: 'From factories to Progressive reform',
      c: [['Industrialization builds huge factories', '1870s–1900s'], ['Cities grow fast as immigrants and rural Americans move in for jobs', '1880s–1910s'], ['Crowded tenements, unsafe food and factories, and city corruption spread', '1890s–1900s'], ['Muckrakers expose the problems, like Upton Sinclair in The Jungle', '1906'], ['Congress passes the Meat Inspection Act and the Pure Food and Drug Act', '1906']],
      y: ['Factories needed many workers, and they were built in and near cities.',
          'Cities grew faster than housing, water, and safety rules could keep up.',
          'Journalists called muckrakers investigated and published what was going wrong.',
          'Readers were horrified by The Jungle’s descriptions of meatpacking plants, and President Theodore Roosevelt pushed Congress to act.'],
      x: ['Scopes Trial', '1925', 'The Scopes Trial was about teaching evolution in 1925. It was a cultural conflict of the 1920s, not part of Progressive reform.'],
      b: { c: ['The Triangle Shirtwaist Factory fire (1911), which killed 146 workers, led New York to pass new factory safety laws.',
               'Progressives believed government should stay out of the economy.',
               'Most Americans lived in cities by 1880.'],
           w: ['Right. This adds another cause of reform: a disaster that showed what unsafe workplaces could do.',
               'Not true. Progressives wanted government to act to fix social problems.',
               'Not true. The 1920 census was the first to count more Americans in urban areas than rural ones.'] } },
    { id: 'migration', p: 7, t: 'World War I and the Great Migration',
      c: [['World War I begins in Europe, and immigration from Europe drops', '1914'], ['Northern factories need workers for war production', '1915–1918'], ['Hundreds of thousands of Black Southerners move north in the Great Migration', '1910s–1920s'], ['Racial violence breaks out in many cities during the Red Summer', '1919']],
      y: ['With fewer European immigrants arriving, and orders for war goods growing, Northern factories were short of workers.',
          'Factory jobs paid more than Southern farm work, and Black newspapers like the Chicago Defender encouraged people to come north.',
          'White residents in some cities competed with Black newcomers for jobs and housing, and in 1919 white mobs attacked Black neighborhoods in many cities, while Black residents fought back.'],
      x: ['19th Amendment ratified', '1920', 'The 19th Amendment gave women the right to vote in 1920. It was a major change, but it was not part of the Great Migration story.'],
      b: { c: ['Jim Crow laws, lynching, and the boll weevil’s damage to cotton also pushed Black Southerners to leave.',
               'The Great Migration ended segregation in the North.',
               'Most Black Americans moved west to California during World War I.'],
           w: ['Right. This adds the “push” causes to go with the “pull” of jobs.',
               'Not true. Black migrants still faced discrimination and segregation in housing and jobs in the North.',
               'Not true. Most moved to Northern cities like Chicago, Detroit, and New York.'] } },
    { id: 'newdeal', p: 7, t: 'The Great Depression and the New Deal',
      c: [['The stock market crashes', '1929'], ['Banks fail, and unemployment reaches about 25 percent', '1930–1933'], ['Franklin D. Roosevelt is elected, promising a “new deal”', '1932'], ['Congress passes New Deal laws like Social Security and the Wagner Act', '1933–1935'], ['The federal government takes on a much bigger role in the economy', '1930s']],
      y: ['The crash wiped out savings and confidence, and people rushed to pull money out of banks.',
          'Many voters blamed President Hoover for doing too little, so they elected Roosevelt by a landslide.',
          'Roosevelt and Congress passed laws for relief, recovery, and reform, starting with the Hundred Days of 1933.',
          'Programs like Social Security and protections for unions made the federal government responsible for parts of Americans’ lives it had never handled before.'],
      x: ['Immigration Act sets national quotas', '1924', 'The Immigration Act of 1924 limited immigration years before the Depression. It was not part of this chain.'],
      b: { c: ['Overproduction and unequal wealth in the 1920s were deeper causes, so the crash was a trigger, not the only cause of the Depression.',
               'The New Deal ended the Depression by 1934.',
               'The New Deal ended segregation in federal programs.'],
           w: ['Right. This adds deeper causes: weaknesses in the 1920s economy.',
               'Not true. Unemployment stayed high through the 1930s; World War II spending finally ended the Depression.',
               'Not true. Many New Deal programs were segregated or left out jobs held by many Black workers, like farm and domestic work.'] } },
    { id: 'ww2home', p: 7, t: 'Pearl Harbor and Japanese American incarceration',
      c: [['Japan attacks Pearl Harbor', '1941'], ['The United States enters World War II, and fear and racism toward Japanese Americans grow', '1941–1942'], ['Executive Order 9066 leads to the forced removal of about 120,000 Japanese Americans', '1942'], ['The Supreme Court upholds the removal in Korematsu v. United States', '1944']],
      y: ['The surprise attack on December 7, 1941, brought the U.S. into the war and set off fear, especially on the West Coast.',
          'Although there was no evidence of disloyalty, President Roosevelt signed the order, and families were sent to incarceration camps.',
          'Fred Korematsu refused to go and challenged the order, but the Court ruled it was justified by wartime need.'],
      x: ['Bretton Woods conference', '1944', 'Bretton Woods set up the postwar money system and the World Bank. It was not part of this chain.'],
      b: { c: ['In 1988, Congress formally apologized and paid $20,000 to each surviving incarceree under the Civil Liberties Act.',
               'Most Japanese Americans in Hawaii were also sent to camps.',
               'Japanese Americans were not allowed to serve in the military during the war.'],
           w: ['Right. This is a longer-term effect: the nation later admitted the incarceration was wrong.',
               'Not true. In Hawaii, where Japanese Americans were a large part of the population, most were not removed.',
               'Not true. Thousands served, including in the 442nd Regimental Combat Team, one of the most decorated units of the war.'] } },

    /* ---- Period 8 ---- */
    { id: 'gibill', p: 8, t: 'World War II, the GI Bill, and the suburbs',
      c: [['About 16 million Americans serve in World War II', '1941–1945'], ['Congress passes the GI Bill', '1944'], ['Veterans buy homes with low-cost loans and go to college', 'late 1940s–1950s'], ['Builders like William Levitt mass-produce suburbs, and millions move out of cities', '1947–1950s']],
      y: ['Leaders wanted to reward veterans and avoid the mass unemployment that followed World War I.',
          'The law offered veterans low-interest home loans, college tuition, and job help.',
          'With so many new buyers, builders put up whole neighborhoods of nearly identical houses, like Levittown, New York (begun 1947).'],
      x: ['Brown v. Board of Education', '1954', 'Brown ended legal school segregation. It was a key civil rights decision, but it was not part of how the suburbs grew.'],
      b: { c: ['Many Black veterans were shut out of GI Bill home loans and suburbs like Levittown by redlining and whites-only rules, which widened the racial wealth gap.',
               'The GI Bill was passed after the Korean War.',
               'Suburbs grew mostly because cities banned new apartment buildings.'],
           w: ['Right. This adds complexity: the benefits were not shared equally, with long-term effects.',
               'Not true. It was passed in 1944, during World War II.',
               'Not true. Suburbs grew because of cheap loans, cars, highways, and new building methods.'] } },
    { id: 'contain', p: 8, t: 'Containment in Europe',
      c: [['The Soviet Union sets up communist governments in Eastern Europe', '1945–1948'], ['Truman announces the Truman Doctrine: containment', '1947'], ['The Marshall Plan sends aid to rebuild Western Europe', '1948'], ['The Soviets blockade West Berlin, and the Berlin Airlift begins', '1948'], ['The United States and its allies form NATO', '1949']],
      y: ['Truman feared communism would keep spreading, so he promised to help countries like Greece and Turkey resist it.',
          'Leaders believed poor, war-torn countries were more likely to turn to communism, so the U.S. paid to rebuild Western Europe.',
          'As the Western powers rebuilt their zones of Germany and planned a new West German state, Stalin cut off roads and rails to West Berlin.',
          'The crisis convinced the U.S. and Western Europe to promise to defend each other, the first peacetime military alliance the U.S. joined outside the Western Hemisphere.'],
      x: ['Korean War armistice', '1953', 'The Korean armistice ended the fighting in Korea in 1953. It came later and in Asia, not part of containment in Europe.'],
      b: { c: ['George Kennan’s “Long Telegram” (1946) argued for containing Soviet power, giving Truman the idea behind his policy.',
               'NATO was formed by the Soviet Union and Eastern Europe.',
               'The Berlin Airlift ended when U.S. troops forced their way into Berlin.'],
           w: ['Right. This adds a cause behind the policy: Kennan’s ideas.',
               'Not true. NATO was formed by the U.S., Canada, and Western European nations. The Soviet side formed the Warsaw Pact in 1955.',
               'Not true. Stalin lifted the blockade in May 1949 after the airlift kept the city supplied.'] } },
    { id: 'crlaw', p: 8, t: 'Birmingham to the Civil Rights Act',
      c: [['Protesters in Birmingham, Alabama, face police dogs and fire hoses on national TV', '1963'], ['President Kennedy proposes a major civil rights bill', '1963'], ['The March on Washington builds support for the bill', '1963'], ['After Kennedy is assassinated, President Johnson pushes the bill through Congress', '1963–1964'], ['The Civil Rights Act of 1964 bans segregation in public places and job discrimination', '1964']],
      y: ['The images from Birmingham shocked the nation, and in June 1963 Kennedy went on TV to call civil rights a moral issue and proposed a bill.',
          'About 250,000 people marched in Washington in August 1963 to press Congress to pass civil rights and jobs laws.',
          'After Kennedy’s death in November 1963, Johnson used his skill with Congress, and the nation’s grief, to push the bill.',
          'Congress broke a long Southern filibuster in the Senate, and Johnson signed the law in July 1964.'],
      x: ['Sputnik launched', '1957', 'Sputnik started the space race in 1957. It was a Cold War event, not part of this civil rights chain.'],
      b: { c: ['The 1964 law did not fully protect voting, so the Selma marches (1965) led to the Voting Rights Act of 1965.',
               'The Civil Rights Act of 1964 was passed by a unanimous vote.',
               'Birmingham’s protests were led by the city government.'],
           w: ['Right. This is the next effect: activists kept pushing for voting rights.',
               'Not true. Many Southern members of Congress voted against it and filibustered for weeks.',
               'Not true. They were led by activists, including students and the SCLC, against the city government.'] } },
    { id: 'vietnam', p: 8, t: 'Escalation in Vietnam',
      c: [['Congress passes the Gulf of Tonkin Resolution', '1964'], ['Johnson sends in more troops, over 500,000 by 1968', '1965–1968'], ['The Tet Offensive shocks Americans', '1968'], ['Public support falls, and Johnson decides not to run again', '1968'], ['Nixon begins Vietnamization and slowly withdraws troops', '1969–1973']],
      y: ['The resolution let the president use military force in Vietnam without a declaration of war.',
          'Officials said the war was being won, but in early 1968 North Vietnamese and Viet Cong forces attacked cities all across South Vietnam.',
          'Tet made many Americans doubt what leaders were telling them (the “credibility gap”), and in March 1968 Johnson announced he would not seek reelection.',
          'Nixon promised “peace with honor,” and he handed more of the fighting to South Vietnam while pulling U.S. troops out.'],
      x: ['Camp David Accords', '1978', 'The Camp David Accords were a peace deal between Egypt and Israel in 1978. They had nothing to do with Vietnam.'],
      b: { c: ['The draft and TV coverage helped fuel a large antiwar movement, especially on college campuses.',
               'Congress declared war on North Vietnam in 1964.',
               'The Tet Offensive was a major military victory for North Vietnam that captured Saigon.'],
           w: ['Right. This adds another cause of falling support: the antiwar movement.',
               'Not true. Congress never declared war; the Gulf of Tonkin Resolution gave the president power instead.',
               'Not true. Militarily, Tet failed to hold territory, but it was a huge political blow to U.S. support. Saigon fell in 1975.'] } },
    { id: 'sputnik', p: 8, t: 'Sputnik and the space race',
      c: [['The Soviet Union launches Sputnik, the first artificial satellite', '1957'], ['Americans fear they are falling behind in science and missiles', '1957–1958'], ['Congress creates NASA and passes the National Defense Education Act', '1958'], ['Americans land on the moon', '1969']],
      y: ['A rocket that could put a satellite into orbit could also carry a nuclear weapon, so many Americans worried.',
          'Leaders answered with money for science, math, and world language education and a new space agency.',
          'Years of funding, and Kennedy’s 1961 goal of reaching the moon, led to Apollo 11’s landing in July 1969.'],
      x: ['Little Rock Nine', '1957', 'The Little Rock Nine integrated Central High School the same year as Sputnik. It was a civil rights event, not part of the space race.'],
      b: { c: ['The Cold War also shaped schools: the National Defense Education Act paid for student loans and science teaching for years afterward.',
               'The United States launched the first satellite.',
               'The space race ended in 1958.'],
           w: ['Right. This is a longer-term effect on American education.',
               'Not true. The Soviet Union launched the first satellite, Sputnik, in October 1957.',
               'Not true. It continued through the 1960s and the moon landing in 1969.'] } },

    /* ---- Period 9 ---- */
    { id: 'distrust', p: 9, t: 'Distrust and the conservative turn',
      c: [['The Vietnam War and the Watergate scandal', '1964–1974'], ['Americans’ trust in the federal government falls sharply', '1970s'], ['A tax revolt spreads, starting with California’s Proposition 13', '1978'], ['Ronald Reagan is elected, promising smaller government', '1980']],
      y: ['Officials had misled the public about the war, and a president resigned over a cover-up, so many people stopped trusting Washington.',
          'If government could not be trusted, many voters asked why they should pay so much in taxes, and California voters slashed property taxes.',
          'Reagan said “government is not the solution to our problem; government is the problem,” and promised tax cuts and less regulation.'],
      x: ['Americans with Disabilities Act', '1990', 'The ADA came ten years after Reagan’s election. It came later, so it could not be a cause of it.'],
      b: { c: ['Evangelical Christians organized in groups like the Moral Majority (1979), adding a religious cause to the rise of conservatism.',
               'Reagan was elected mainly because of the end of the Cold War.',
               'Watergate made Americans trust the presidency more.'],
           w: ['Right. This adds a second cause: the religious right.',
               'Not true. The Cold War ended after Reagan’s presidency, around 1989–1991.',
               'Not true. Watergate badly damaged trust in the presidency.'] } },
    { id: 'reagan', p: 9, t: 'Reaganomics and the deficit',
      c: [['Stagflation: high inflation and high unemployment at the same time', '1970s'], ['Ronald Reagan is elected, promising tax cuts', '1980'], ['Congress passes large income tax cuts, and military spending rises', '1981'], ['Federal deficits grow, and the national debt nearly triples', '1981–1989']],
      y: ['Many voters blamed big government and high taxes for the bad economy and turned to Reagan.',
          'Reagan argued that lower taxes would spur growth (supply-side economics), and he also built up the military to face the Soviet Union.',
          'Lower taxes plus higher military spending meant the government borrowed much more, and the debt rose from about $1 trillion to about $2.9 trillion.'],
      x: ['Camp David Accords', '1978', 'The Camp David Accords were a Middle East peace deal under President Carter. They were not part of the story of Reagan’s economic plan.'],
      b: { c: ['The Federal Reserve’s high interest rates under Paul Volcker broke inflation by the mid-1980s, so tax cuts were not the only reason the economy changed.',
               'Reagan cut military spending to balance the budget.',
               'The national debt went down during the 1980s.'],
           w: ['Right. This adds a second cause of the economic change: the Federal Reserve.',
               'Not true. Military spending rose sharply in the 1980s.',
               'Not true. It nearly tripled.'] } },
    { id: 'coldend', p: 9, t: 'The end of the Cold War',
      c: [['Mikhail Gorbachev becomes the Soviet leader', '1985'], ['Gorbachev’s reforms, glasnost and perestroika, open up Soviet society', '1986–1988'], ['Eastern Europeans overthrow communist governments, and the Berlin Wall opens', '1989'], ['The Soviet Union breaks apart', '1991']],
      y: ['The Soviet economy was struggling, and Gorbachev believed the system had to change to survive.',
          'More openness let people criticize the government, and Gorbachev signaled he would not send troops to keep Eastern Europe communist.',
          'With Eastern Europe gone and its own republics demanding independence, the Soviet Union dissolved in December 1991.'],
      x: ['Iran-Contra affair revealed', '1986', 'The Iran-Contra affair was a scandal over secret arms sales in the Reagan administration. It was not a cause of the Soviet collapse.'],
      b: { c: ['Reagan’s military buildup put pressure on the Soviet budget, though historians debate how much it mattered compared to the Soviets’ own problems.',
               'The Soviet Union broke apart because the United States invaded it.',
               'The Berlin Wall was built in 1989.'],
           w: ['Right. This adds a second possible cause, and it honestly notes the debate.',
               'Not true. There was no U.S. invasion; the Soviet Union fell apart from within.',
               'Not true. It was built in 1961 and opened in 1989.'] } },
    { id: 'crisis08', p: 9, t: 'The 2008 financial crisis',
      c: [['Risky “subprime” home loans spread', 'early 2000s'], ['Housing prices fall, and many borrowers can’t make payments', '2006–2007'], ['Lehman Brothers collapses, and a financial crisis hits', '2008'], ['Congress passes TARP to rescue banks', '2008'], ['The Dodd–Frank Act tightens rules on banks', '2010']],
      y: ['Lenders made loans to borrowers who could not afford them and bundled the loans into investments sold around the world.',
          'When the loans went bad, banks that held the investments lost huge amounts, and Lehman Brothers went bankrupt in September 2008.',
          'Fearing the whole banking system would fail, Congress approved $700 billion to stabilize banks in October 2008.',
          'To prevent another crisis, Congress passed new rules for banks and created a consumer financial protection agency.'],
      x: ['Bush v. Gore', '2000', 'Bush v. Gore decided the 2000 presidential election. It was not part of the financial crisis.'],
      b: { c: ['The crisis cost millions of Americans their jobs and homes, and unemployment reached 10 percent in 2009.',
               'The crisis was caused by a sudden war.',
               'TARP was passed in 1998.'],
           w: ['Right. This is a longer-term effect: the Great Recession hurt families for years.',
               'Not true. It came from risky lending and investments in housing.',
               'Not true. TARP was passed in October 2008.'] } }
  ];

  /* ---------- helpers ---------- */
  function C() { return US.core; }
  function E(s) { return C().esc(s); }
  function on() { return !window.ASLF || window.ASLF.show(ID); }
  function open(p) { return C().unitOpen('u' + p); }
  function st() {
    var s = C().store();
    if (!s.acts) { try { var sv = JSON.parse(localStorage.getItem('aslcool-apush-v1')); s.acts = (sv && sv.acts) || {}; } catch (e) { s.acts = {}; } }
    s.acts[ID] = s.acts[ID] || { done: {} };
    return s.acts[ID];
  }
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function shuffle(a) { return C().shuffle(a); }
  function byId(id) { return CH.filter(function (c) { return c.id === id; })[0]; }
  function list() { return CH.filter(function (c) { return open(c.p); }); }
  var HUB = ['#chains', 'Cause and effect chains'];
  var UN = function (p) { return (C().UNITS && C().UNITS[p]) || { color: '#a685f2', name: 'Period ' + p, emoji: '' }; };

  var CSS = '' +
    '.ch-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ch-tag{font-size:12.5px;font-weight:800;border-radius:999px;padding:2px 10px;color:#14102b}' +
    '.ch-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:16px;align-items:start}@media (max-width:760px){.ch-grid{grid-template-columns:1fr}}' +
    '.ch-zone{list-style:none;margin:0;padding:10px;border:2px dashed var(--line);border-radius:14px;background:#15183a;transition:border-color .2s,background .2s}' +
    '.ch-zone.ch-over{border-color:var(--yellow);background:rgba(245,197,55,.08)}' +
    '.ch-slot{display:flex;align-items:center;gap:10px;min-height:54px;border:2px dashed var(--line);border-radius:12px;padding:8px 12px;color:var(--mute);font-size:15px}' +
    '.ch-slot.ch-next{border-color:var(--purple);color:#e2d6ff;box-shadow:0 0 0 3px rgba(166,133,242,.18)}' +
    '.ch-slot.ch-full{border:2px solid var(--good);background:var(--goodbg);color:var(--ink);animation:chIn .45s ease-out}' +
    '.ch-num{flex:none;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--line);color:var(--ink);font-weight:900;font-size:14px}' +
    '.ch-slot.ch-full .ch-num{background:var(--good);color:#06301c}' +
    '.ch-slot .ch-t{font-weight:700;font-size:16px;line-height:1.35}.ch-slot .ch-d{display:block;font-size:13px;font-weight:800;color:var(--goodink)}' +
    '.ch-link{display:flex;gap:10px;align-items:stretch;padding:2px 0 2px 6px;min-height:14px}' +
    '.ch-link svg{flex:none;width:22px;overflow:visible}.ch-link .ch-ln{stroke:var(--yellow);stroke-width:3;fill:none;stroke-dasharray:100;stroke-dashoffset:100}' +
    '.ch-link .ch-hd{fill:var(--yellow);opacity:0}.ch-because{opacity:0;font-size:15px;line-height:1.45;padding:4px 0 6px;color:#ffe9a8}' +
    '.ch-link.ch-on .ch-ln{animation:chDraw .7s ease-out forwards}.ch-link.ch-on .ch-hd{animation:chFade .2s .6s forwards}.ch-link.ch-on .ch-because{animation:chFade .5s .5s forwards}' +
    '.ch-because b{color:var(--yellow)}' +
    '.ch-pool{display:grid;gap:8px}.ch-card{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:2px solid var(--line);background:var(--card2);border-radius:12px;padding:11px 12px;font-size:16px;line-height:1.35;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.ch-card:hover:not(:disabled){border-color:var(--purple)}.ch-card:focus-visible,.ch-zone:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
    '.ch-card .ch-grip{flex:none;color:var(--mute);font-size:18px;letter-spacing:-3px}.ch-card.ch-shake{animation:shake .35s;border-color:var(--bad);background:var(--badbg)}' +
    '.ch-card.ch-out{opacity:.55;text-decoration:line-through;border-style:dashed;cursor:default}.ch-card .ch-x{margin-left:auto;font-size:12px;font-weight:800;color:var(--badink);text-decoration:none;white-space:nowrap}' +
    '.ch-card.ch-used{display:none}.ch-ghost{position:fixed;z-index:300;pointer-events:none;opacity:.92;transform:rotate(-2deg);box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:340px}' +
    '.ch-bonus .choice{width:100%}.ch-bonus .choices{grid-template-columns:1fr}' +
    '.ch-list .act .lt.ch-star{color:#ffe49a;background:rgba(245,197,55,.14)}' +
    '@keyframes chIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}' +
    '@keyframes chDraw{to{stroke-dashoffset:0}}@keyframes chFade{to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.ch-slot.ch-full,.ch-card.ch-shake{animation:none}.ch-link.ch-on .ch-ln{animation:none;stroke-dashoffset:0}.ch-link.ch-on .ch-hd,.ch-link.ch-on .ch-because{animation:none;opacity:1}}';
  function css() { if (document.getElementById('act-chains-css')) return; var s = document.createElement('style'); s.id = 'act-chains-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- hub ---------- */
  function hub() {
    var d = st().done, L = list(), periods = [];
    L.forEach(function (c) { if (periods.indexOf(c.p) < 0) periods.push(c.p); });
    var intro = 'History is a chain of causes and effects. Put the cards in order, from the first cause to the final result. Then watch the arrows explain each link.';
    var html = '<div class="card"><h2>🔗 Cause and effect chains</h2><p class="lead">' + intro + ' ' + C().sayBtn(intro) + '</p>' +
      '<div class="small">' + Object.keys(d).filter(function (k) { return byId(k); }).length + ' of ' + CH.length + ' chains done</div></div>';
    if (!periods.length) html += '<div class="card">' + C().CLOSED_MSG + '</div>';
    periods.forEach(function (p) {
      var u = UN(p);
      html += '<div class="sem" style="color:' + u.color + '">' + (u.emoji || '') + ' ' + E(u.name) + '</div><div class="ch-list">' +
        L.filter(function (c) { return c.p === p; }).map(function (c) {
          var r = d[c.id];
          return '<a class="act" href="#chains/' + c.id + '"><span class="ai">🔗</span><span><span class="an">' + E(c.t) + '</span><br><span class="ap">' + c.c.length + ' steps' + (c.x ? ' + one card that doesn’t belong' : '') + '</span></span>' +
            (r ? '<span class="lt' + (r.m === 0 ? ' ch-star' : '') + '">' + (r.m === 0 ? '★ no mistakes' : '✓ done') + '</span>' : '') + '</a>';
        }).join('') + '</div>';
    });
    html += '<div class="actions"><a class="btn" href="#acts">← Back to activities</a></div>';
    C().page(['#acts', 'Activities'], html);
  }

  /* ---------- one chain ---------- */
  function play(c) {
    var L = list(), idx = L.indexOf(c), nxt = L[idx + 1] || null, u = UN(c.p);
    var cards = c.c.map(function (k, i) { return { t: k[0], d: k[1], i: i }; });
    if (c.x) cards.push({ t: c.x[0], d: c.x[1], i: -1, why: c.x[2] });
    cards = shuffle(cards);
    var n = c.c.length, placed = 0, mistakes = 0, done = false;
    var intro = 'Build the chain from the first cause to the final result. Tap a card to make it the next step, or drag it onto the chain. ' + (c.x ? 'One card does not belong in this chain at all.' : 'Every card belongs somewhere.');
    var slots = '';
    for (var i = 0; i < n; i++) {
      slots += '<li class="ch-slot' + (i === 0 ? ' ch-next' : '') + '" data-s="' + i + '"><span class="ch-num" aria-hidden="true">' + (i + 1) + '</span><span class="ch-t">' + (i === 0 ? 'Step 1: the first cause' : i === n - 1 ? 'Step ' + n + ': the final result' : 'Step ' + (i + 1)) + '</span></li>';
      if (i < n - 1) slots += '<li class="ch-link" data-l="' + i + '" aria-hidden="true"></li>';
    }
    var html = '<div class="card"><div class="ch-head"><span class="ch-tag" style="background:' + u.color + '">Period ' + c.p + '</span><span class="small">Chain ' + (idx + 1) + ' of ' + L.length + '</span></div>' +
      '<h2 style="margin-top:6px">🔗 ' + E(c.t) + '</h2><p class="lead">' + intro + ' ' + C().sayBtn(intro) + '</p>' +
      '<div class="ch-grid"><div><div class="small" id="ch-zl" style="font-weight:800;margin-bottom:6px">The chain</div><ol class="ch-zone" aria-labelledby="ch-zl" aria-live="polite">' + slots + '</ol></div>' +
      '<div><div class="small" style="font-weight:800;margin-bottom:6px" id="ch-pl">Cards: which comes next?</div><div class="ch-pool" role="group" aria-labelledby="ch-pl">' +
      cards.map(function (k, j) { return '<button type="button" class="ch-card" data-k="' + j + '"><span class="ch-grip" aria-hidden="true">⋮⋮</span><span>' + E(k.t) + '</span></button>'; }).join('') +
      '</div><div class="ch-fb" aria-live="polite"></div></div></div></div><div class="ch-after"></div>';
    C().page(HUB, html);
    var root = document.getElementById('app'), zone = root.querySelector('.ch-zone'), pool = root.querySelector('.ch-pool'), fb = root.querySelector('.ch-fb');

    function slotName(i) { return i === 0 ? 'the first cause' : 'what “' + E(c.c[i - 1][0]) + '” led to next'; }
    function choose(j) {
      if (done) return;
      var k = cards[j], btn = pool.querySelector('[data-k="' + j + '"]');
      if (!btn || btn.disabled) return;
      if (k.i === placed) {
        var s = zone.querySelector('[data-s="' + placed + '"]');
        s.className = 'ch-slot ch-full';
        s.querySelector('.ch-t').innerHTML = E(k.t) + '<span class="ch-d">' + E(k.d) + '</span>';
        btn.classList.add('ch-used'); btn.disabled = true;
        placed++;
        if (placed < n) {
          zone.querySelector('[data-s="' + placed + '"]').classList.add('ch-next');
          fb.innerHTML = '<div class="msg good">✓ Yes. “' + E(k.t) + '” is step ' + placed + '. Now: what did it lead to?</div>';
          var nb = pool.querySelector('.ch-card:not(:disabled)'); if (nb && document.activeElement === btn) nb.focus();
        } else finish();
      } else {
        mistakes++;
        btn.classList.remove('ch-shake'); void btn.offsetWidth; btn.classList.add('ch-shake');
        var msg;
        if (k.i < 0) {
          msg = '<b>✗ “' + E(k.t) + '” (' + E(k.d) + ') doesn’t belong in this chain at all.</b> ' + E(k.why);
          btn.classList.add('ch-out'); btn.disabled = true; btn.insertAdjacentHTML('beforeend', '<span class="ch-x">✗ not in this chain</span>');
          var nb2 = pool.querySelector('.ch-card:not(:disabled)'); if (nb2) nb2.focus();
        } else {
          msg = '<b>✗ Not the next step.</b> “' + E(k.t) + '” (' + E(k.d) + ') is part of this chain, but it comes later in the story. ' +
            (placed === 0 ? 'It is a result, not the first cause. Look for the event that set everything in motion.' : 'It is a result further down the line, not ' + slotName(placed) + '. Look for the step that comes right after.');
        }
        fb.innerHTML = '<div class="msg bad">' + msg + ' ' + C().sayBtn(msg) + '</div>';
      }
    }
    pool.addEventListener('click', function (e) { var b = e.target.closest('.ch-card'); if (!b || b._drag) { if (b) b._drag = false; return; } choose(+b.getAttribute('data-k')); });

    /* drag onto the chain (pointer events, works with mouse, touch, and pen); tapping still works */
    var drag = null;
    pool.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.ch-card'); if (!b || b.disabled || done) return;
      drag = { b: b, x: e.clientX, y: e.clientY, g: null, id: e.pointerId };
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.g) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 10) return;
        drag.g = drag.b.cloneNode(true); drag.g.classList.add('ch-ghost'); drag.g.style.width = drag.b.offsetWidth + 'px'; document.body.appendChild(drag.g);
      }
      drag.g.style.left = (e.clientX - 20) + 'px'; drag.g.style.top = (e.clientY - 20) + 'px';
      var r = zone.getBoundingClientRect(), over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      zone.classList.toggle('ch-over', over); e.preventDefault();
    });
    function endDrag(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null; zone.classList.remove('ch-over');
      if (!d.g) return;
      d.g.remove(); d.b._drag = true; setTimeout(function () { d.b._drag = false; }, 50);
      if (!e) return;
      var r = zone.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) choose(+d.b.getAttribute('data-k'));
    }
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', function () { endDrag(null); });

    function finish() {
      done = true;
      var xnote = '';
      pool.querySelectorAll('.ch-card').forEach(function (b) {
        var k = cards[+b.getAttribute('data-k')];
        if (k.i < 0 && !b.disabled) { b.classList.add('ch-out'); b.insertAdjacentHTML('beforeend', '<span class="ch-x">✗ not in this chain</span>'); xnote = '<div class="msg info"><b>The card left over, “' + E(k.t) + '” (' + E(k.d) + '), doesn’t belong.</b> ' + E(k.why) + ' ' + C().sayBtn(k.why) + '</div>'; }
        b.disabled = true;
      });
      var rec = st().done[c.id], wasBest = rec && rec.m === 0;
      st().done[c.id] = { m: wasBest ? 0 : mistakes, b: rec ? rec.b : false };
      C().save();
      fb.innerHTML = '<div class="msg good">🎉 The chain is complete' + (mistakes ? ' (' + mistakes + (mistakes === 1 ? ' mistake' : ' mistakes') + ' along the way)' : ' with no mistakes') + '. Watch each link explain itself, then try the bonus question below.</div>' + xnote;
      var links = zone.querySelectorAll('.ch-link'), whole = [];
      for (var i = 0; i < links.length; i++) {
        var because = '<b>Because:</b> ' + E(c.y[i]);
        whole.push(c.c[i][0] + ' led to ' + c.c[i + 1][0] + ', because ' + c.y[i]);
        links[i].removeAttribute('aria-hidden');
        links[i].innerHTML = '<svg viewBox="0 0 22 60" preserveAspectRatio="none" aria-hidden="true"><path class="ch-ln" pathLength="100" d="M11 0 L11 50"/><path class="ch-hd" d="M3 46 L11 60 L19 46 Z"/></svg><div class="ch-because">' + because + ' ' + C().sayBtn(c.y[i]) + '</div>';
      }
      var step = reduced() ? 0 : 1100;
      Array.prototype.forEach.call(links, function (l, i) { setTimeout(function () { l.classList.add('ch-on'); }, step * i + (step ? 200 : 0)); });
      setTimeout(function () { bonus(whole); }, step * links.length + (step ? 400 : 0));
    }

    function bonus(whole) {
      var after = root.querySelector('.ch-after');
      var ch = shuffle(c.b.c.map(function (t, i) { return { t: t, ok: i === 0, w: c.b.w[i] }; }));
      var q = 'Complexity bonus: historians look for more than one cause, and for effects that last. Which statement best adds a second cause or a longer-term effect to this chain?';
      after.innerHTML = '<div class="card ch-bonus" style="animation:chIn .45s ease-out"><div class="actions" style="margin:0 0 6px">' + C().sayBtn(whole.join('. '), 'Read the whole chain') + '</div>' +
        '<h3 style="margin-top:4px">⭐ ' + q + ' ' + C().sayBtn(q + ' ' + ch.map(function (x, i) { return 'ABC'[i] + '. ' + x.t; }).join(' ')) + '</h3>' +
        '<div class="choices">' + ch.map(function (x, i) { return '<button type="button" class="choice" data-i="' + i + '"><b>' + 'ABC'[i] + '</b><span>' + E(x.t) + '</span></button>'; }).join('') + '</div><div class="ch-bfb" aria-live="polite"></div></div>';
      var bfb = after.querySelector('.ch-bfb');
      after.querySelectorAll('.choice').forEach(function (b) {
        b.addEventListener('click', function () {
          var pick = ch[+b.getAttribute('data-i')], right = ch.filter(function (x) { return x.ok; })[0];
          after.querySelectorAll('.choice').forEach(function (o, i) { o.disabled = true; if (ch[i].ok) o.classList.add('right'); else if (o === b) o.classList.add('wrong'); else o.classList.add('dim'); });
          var r = st().done[c.id]; if (pick.ok) { r.b = true; C().save(); }
          var m = pick.ok ? '<div class="msg good"><b>✓ ' + E(pick.w) + '</b></div>'
            : '<div class="msg bad"><b>✗ You picked:</b> ' + E(pick.t) + '<br>' + E(pick.w) + '<div class="rightans"><b>✓ Best answer:</b> ' + E(right.t) + '<br>' + E(right.w) + '</div></div>';
          var txt = pick.ok ? pick.w : 'You picked: ' + pick.t + '. ' + pick.w + ' Best answer: ' + right.t + '. ' + right.w;
          bfb.innerHTML = m + '<div class="actions">' + C().sayBtn(txt) +
            (nxt ? '<a class="btn primary" href="#chains/' + nxt.id + '">Next chain →</a>' : '<a class="btn primary" href="#chains">All chains done here: see the list</a>') +
            '<a class="btn" href="#chains/' + c.id + '" data-again="1">Try this chain again</a><a class="btn" href="#chains">All chains</a><a class="btn ghost" href="#acts">Back to activities</a></div>';
          var again = bfb.querySelector('[data-again]');
          again.addEventListener('click', function (e) { e.preventDefault(); C().stopTalk(); play(c); });
          var pb = bfb.querySelector('.btn.primary'); if (pb) pb.focus();
        });
      });
    }
  }

  /* ---------- register ---------- */
  US.ACTS = US.ACTS || {};
  US.ACTS[ID] = {
    icon: '🔗', name: 'Cause and effect chains', sub: 'Put causes and effects in order, then watch the arrows explain each link', units: [],
    route: function (rest) {
      css();
      if (!on()) { C().page(['#acts', 'Activities'], '<div class="card">Your teacher hasn’t opened this yet.</div>'); return; }
      var c = rest && rest[0] ? byId(rest[0]) : null;
      if (c && open(c.p)) play(c);
      else hub();
    },
    unitLinks: function (u) {
      if (!on() || !open(u)) return [];
      var n = CH.filter(function (c) { return c.p === u; }).length;
      return n ? [{ href: '#chains/' + CH.filter(function (c) { return c.p === u; })[0].id, icon: '🔗', name: 'Cause and effect chains', sub: n + ' chains for Period ' + u + ': put the causes in order' }] : [];
    }
  };
  US.ACTS[ID].data = CH;   // for checking
})();
