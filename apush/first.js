/* asl.cool/apush — 2026-12-13: Which came first? (Teacher Portal id 'first').
   Two event cards; tap the one that happened first. The earlier event slides onto a growing timeline at the bottom. Gentle streak counter,
   best streak saved per scope. After a miss: both years on a mini timeline and one sentence connecting them.
   Routes: #first (pick a period), #first/<1-9 or 'all'>. Events: exact years, drawn from u1.js–u9.js timelines (tl) and checked.
   Progress: store.acts.first (on this device only). Plain ES5, no libraries. */
(function () {
  window.US = window.US || {};
  var ID = 'first', ROUND = 12;

  /* [year, short name, one-sentence note] by period */
  var EV = {
    1: [
      [1492, 'Columbus reaches the Caribbean', 'Sailing for Spain, Columbus landed in the Bahamas and began lasting contact between Europe and the Americas.'],
      [1494, 'Treaty of Tordesillas', 'Spain and Portugal split newly claimed lands with a line through the Atlantic; Portugal got Brazil.'],
      [1497, 'John Cabot reaches North America for England', 'Cabot’s voyage gave England its later claim to North America.'],
      [1498, 'Vasco da Gama reaches India by sea', 'Portugal found a sea route to Asia around Africa, the goal that also drove Columbus.'],
      [1500, 'Cabral claims Brazil for Portugal', 'Pedro Álvares Cabral landed in Brazil, on Portugal’s side of the Tordesillas line.'],
      [1507, 'A German map first names “America”', 'Martin Waldseemüller’s world map named the new continents after Amerigo Vespucci.'],
      [1513, 'Balboa reaches the Pacific Ocean', 'Vasco Núñez de Balboa crossed Panama and became the first European to see the Pacific from the Americas.'],
      [1517, 'Martin Luther starts the Protestant Reformation', 'Luther’s 95 Theses split Western Christianity and fueled rivalry between Catholic and Protestant powers.'],
      [1519, 'Cortés lands in Mexico', 'Hernán Cortés arrived on the Gulf coast and soon gained Native allies against the Aztec Empire.'],
      [1521, 'Tenochtitlan falls', 'The Aztec capital fell to Cortés and his Native allies after a siege made worse by smallpox.'],
      [1524, 'Verrazzano explores the Atlantic coast for France', 'Giovanni da Verrazzano sailed the coast from the Carolinas to Newfoundland, including New York Harbor.'],
      [1528, 'Narváez expedition reaches Florida', 'This Spanish expedition failed; survivors like Cabeza de Vaca walked across the Southwest for years.'],
      [1532, 'Pizarro captures the Inca ruler Atahualpa', 'Francisco Pizarro’s capture of Atahualpa began Spain’s conquest of the Inca Empire.'],
      [1534, 'Cartier explores the St. Lawrence for France', 'Jacques Cartier’s voyages became the basis for France’s claim to Canada.'],
      [1539, 'De Soto’s expedition lands in Florida', 'Hernando de Soto marched through the Southeast for years, spreading violence and disease.'],
      [1540, 'Coronado’s expedition heads into the Southwest', 'Francisco Vázquez de Coronado searched for golden cities and found Pueblo towns instead.'],
      [1542, 'Spain’s New Laws limit the encomienda', 'Pushed by Las Casas, Spain tried to limit forced Native labor, but colonists resisted.'],
      [1545, 'Silver found at Potosí', 'The silver mountain at Potosí, in the Andes, became one of the richest mines in the world.'],
      [1550, 'Valladolid debate begins', 'Las Casas and Sepúlveda debated how Spain should treat Native peoples.'],
      [1552, 'Las Casas’s Short Account is printed', 'Las Casas’s book described Spanish cruelty and was later used by Spain’s rivals.'],
      [1565, 'Spain founds St. Augustine, Florida', 'St. Augustine is the oldest continuously occupied European-founded city in the continental United States.'],
      [1585, 'First English colony at Roanoke', 'Sir Walter Raleigh’s first Roanoke colonists struggled and went home in 1586.'],
      [1587, 'English settlers land at Roanoke (the “lost colony”)', 'When supply ships finally returned in 1590, the colonists were gone.'],
      [1588, 'England defeats the Spanish Armada', 'The defeat weakened Spain at sea and opened the way for English colonies.'],
      [1598, 'Oñate leads Spanish colonists into New Mexico', 'Juan de Oñate’s colony brought Spanish rule, missions, and harsh treatment to the Pueblo peoples.'],
      [1607, 'English found Jamestown, Virginia', 'Jamestown became the first permanent English settlement in North America.']
    ],
    2: [
      [1608, 'Champlain founds Quebec for France', 'Quebec became the center of New France and its fur trade with Native nations.'],
      [1610, 'Spanish found Santa Fe', 'Santa Fe became the capital of Spanish New Mexico.'],
      [1612, 'John Rolfe grows his first tobacco crop', 'Rolfe’s tobacco became Virginia’s money-making cash crop.'],
      [1614, 'Pocahontas marries John Rolfe', 'Their marriage brought a few years of peace between the Powhatan people and the English.'],
      [1619, 'First recorded Africans arrive in Virginia', 'About twenty Africans were brought to Point Comfort, Virginia, the same year the House of Burgesses first met.'],
      [1620, 'Pilgrims sign the Mayflower Compact', 'Settlers bound for Plymouth agreed to make and obey their own laws.'],
      [1622, 'Powhatan attack on Virginia settlements', 'Powhatan warriors killed about a quarter of the English colonists, and war followed.'],
      [1624, 'Virginia becomes a royal colony', 'The king took over Virginia from the failing Virginia Company.'],
      [1630, 'Puritans found Massachusetts Bay', 'John Winthrop led a large Puritan migration and hoped to build a “city upon a hill.”'],
      [1634, 'Maryland is settled', 'Lord Baltimore founded Maryland as a refuge for English Catholics.'],
      [1636, 'Roger Williams founds Providence (Rhode Island)', 'Banished from Massachusetts, Williams founded a colony with religious freedom.'],
      [1638, 'Anne Hutchinson is forced out of Massachusetts', 'Tried and banished for challenging Puritan ministers, Hutchinson left Massachusetts for Rhode Island.'],
      [1649, 'Maryland Toleration Act', 'Maryland protected religious freedom for Christians.'],
      [1651, 'First Navigation Act', 'England began requiring colonial trade to go through English ships and ports.'],
      [1662, 'Halfway Covenant', 'Puritan churches let children of baptized members be baptized, as church membership fell.'],
      [1664, 'England takes New Netherland', 'England seized the Dutch colony and renamed it New York.'],
      [1670, 'English found Charles Town (Charleston)', 'Charles Town became the center of Carolina, where many early settlers came from Barbados.'],
      [1675, 'King Philip’s War begins', 'Metacom led Native nations against New England colonists in a devastating war.'],
      [1676, 'Bacon’s Rebellion', 'Nathaniel Bacon led poor colonists against Virginia’s governor, and they burned Jamestown.'],
      [1680, 'Pueblo Revolt', 'Led by Popé, the Pueblo peoples drove the Spanish out of New Mexico for twelve years.'],
      [1681, 'William Penn founds Pennsylvania', 'Penn’s Quaker colony offered religious freedom and bought land from the Lenape.'],
      [1686, 'Dominion of New England created', 'James II merged the northern colonies under one governor and ended their assemblies.'],
      [1689, 'English Bill of Rights', 'After the Glorious Revolution, Parliament limited the power of the monarch.'],
      [1692, 'Salem witch trials', 'Twenty people were executed in Salem, Massachusetts, after accusations of witchcraft.'],
      [1705, 'Virginia slave code', 'Virginia’s law defined enslaved people as property and harshly restricted their lives.'],
      [1712, 'Revolt of enslaved people in New York City', 'Enslaved people in New York City rose up; the colony answered with executions and harsher laws.'],
      [1732, 'Georgia is founded', 'Georgia was chartered as a buffer against Spanish Florida and a fresh start for poor English people.'],
      [1733, 'Molasses Act', 'Parliament taxed molasses from the French West Indies, but colonists often smuggled instead.'],
      [1735, 'Zenger trial', 'A jury found printer John Peter Zenger not guilty of libel for criticizing New York’s governor.'],
      [1739, 'Stono Rebellion', 'Enslaved people in South Carolina rose up near the Stono River; the colony passed a harsher slave code.'],
      [1741, 'Edwards preaches “Sinners in the Hands of an Angry God”', 'Jonathan Edwards’s sermon became a famous moment of the First Great Awakening.']
    ],
    3: [
      [1754, 'Albany Plan of Union', 'Benjamin Franklin proposed uniting the colonies for defense, but the colonies rejected it.'],
      [1763, 'Treaty of Paris ends the Seven Years’ War', 'France gave up its North American mainland lands, and Britain was left deep in debt.'],
      [1764, 'Sugar Act', 'Parliament taxed sugar and molasses and enforced trade laws more strictly.'],
      [1765, 'Stamp Act', 'Parliament taxed printed paper in the colonies, setting off protests and the Stamp Act Congress.'],
      [1767, 'Townshend Acts', 'Parliament taxed imported goods like glass, paint, paper, and tea, and colonists boycotted.'],
      [1770, 'Boston Massacre', 'British soldiers fired into a crowd in Boston, killing five people, including Crispus Attucks.'],
      [1773, 'Boston Tea Party', 'Colonists protesting the Tea Act dumped East India Company tea into Boston Harbor.'],
      [1774, 'Coercive (Intolerable) Acts', 'Parliament closed Boston’s port and limited self-government in Massachusetts.'],
      [1775, 'Battles of Lexington and Concord', 'The first shots of the Revolutionary War were fired in April 1775.'],
      [1776, 'Declaration of Independence', 'The Continental Congress adopted the Declaration on July 4, 1776.'],
      [1777, 'Battle of Saratoga', 'The American victory at Saratoga convinced France to join the war.'],
      [1778, 'Alliance with France', 'France signed a treaty of alliance with the United States.'],
      [1781, 'British surrender at Yorktown', 'With French help, Washington trapped Cornwallis’s army and forced its surrender.'],
      [1783, 'Treaty of Paris recognizes independence', 'Britain recognized the United States, with land west to the Mississippi River.'],
      [1785, 'Land Ordinance', 'Congress set up a grid system to survey and sell western land.'],
      [1786, 'Shays’ Rebellion begins', 'Indebted Massachusetts farmers rose up, exposing the weakness of the Articles of Confederation.'],
      [1787, 'Constitutional Convention', 'Delegates in Philadelphia wrote a new plan of government.'],
      [1789, 'Washington is inaugurated', 'George Washington became the first president under the Constitution.'],
      [1791, 'Bill of Rights ratified', 'The first ten amendments protected rights like free speech and a fair trial.'],
      [1793, 'Eli Whitney’s cotton gin', 'The gin made cotton very profitable and led to a huge expansion of slavery.'],
      [1794, 'Whiskey Rebellion', 'Washington led troops to put down a revolt against a federal tax on whiskey.'],
      [1795, 'Treaty of Greenville', 'After their defeat at Fallen Timbers, Native nations gave up most of present-day Ohio.'],
      [1796, 'Washington’s Farewell Address', 'Washington warned against political parties and permanent foreign alliances.'],
      [1798, 'Alien and Sedition Acts', 'The Federalist Congress made it a crime to publish false or malicious criticism of the government.'],
      [1800, 'Jefferson elected president', 'Power passed peacefully from the Federalists to the Democratic-Republicans.']
    ],
    4: [
      [1801, 'John Marshall becomes Chief Justice', 'Marshall led the Supreme Court for 34 years and strengthened federal power.'],
      [1803, 'Louisiana Purchase', 'The United States bought Louisiana from France and doubled its size.'],
      [1804, 'Lewis and Clark set out', 'The Corps of Discovery explored the Louisiana Purchase and the Pacific Northwest.'],
      [1807, 'Embargo Act', 'Jefferson banned trade with foreign nations, which badly hurt American merchants.'],
      [1811, 'Battle of Tippecanoe', 'U.S. troops attacked the confederacy that Tecumseh and his brother had built.'],
      [1812, 'War of 1812 begins', 'The U.S. declared war on Britain over impressment, trade, and conflict in the West.'],
      [1814, 'Treaty of Ghent', 'The treaty ending the War of 1812 was signed in December 1814.'],
      [1816, 'Second Bank of the United States', 'Congress chartered a new national bank after the war.'],
      [1819, 'McCulloch v. Maryland', 'The Supreme Court ruled the national bank was constitutional and states could not tax it.'],
      [1820, 'Missouri Compromise', 'Missouri entered as a slave state, Maine as a free state, and slavery was banned north of 36°30′ in the rest of the Louisiana Purchase.'],
      [1822, 'Denmark Vesey’s planned revolt', 'Authorities in Charleston said they uncovered a plot by Vesey, a free Black man, and executed him and others.'],
      [1823, 'Monroe Doctrine', 'The U.S. warned Europe not to create new colonies in the Americas.'],
      [1825, 'Erie Canal finished', 'The canal linked the Great Lakes to New York City and cut shipping costs.'],
      [1827, 'Cherokee Nation writes a constitution', 'The Cherokee adopted a written constitution modeled partly on the U.S. Constitution.'],
      [1828, 'Andrew Jackson elected president', 'Jackson’s win showed the growing power of ordinary white male voters.'],
      [1830, 'Indian Removal Act', 'Congress gave the president power to negotiate the removal of Native nations to land west of the Mississippi.'],
      [1831, 'Nat Turner’s Rebellion', 'Nat Turner led an uprising of enslaved people in Virginia; Southern states then passed harsher laws.'],
      [1832, 'Worcester v. Georgia', 'The Supreme Court ruled Georgia’s laws did not apply to the Cherokee Nation.'],
      [1833, 'American Anti-Slavery Society founded', 'William Lloyd Garrison and others organized to demand immediate abolition.'],
      [1836, 'Texas declares independence from Mexico', 'Texas declared independence during the siege of the Alamo and won it at the Battle of San Jacinto.'],
      [1837, 'Panic of 1837', 'A financial crisis started a depression that lasted for years.'],
      [1838, 'Trail of Tears begins', 'The U.S. Army forced the Cherokee west; thousands died on the journey.'],
      [1840, 'World Anti-Slavery Convention in London', 'Women delegates were kept from taking part, which inspired Stanton and Mott to organize for women’s rights.'],
      [1844, 'First long-distance telegraph line', 'Samuel Morse sent a message from Washington to Baltimore.'],
      [1848, 'Seneca Falls Convention', 'The Declaration of Sentiments demanded equal rights for women, including the vote.']
    ],
    5: [
      [1844, 'James K. Polk elected president', 'Polk promised to expand the nation to the Pacific.'],
      [1846, 'Mexican–American War begins', 'The war started after a clash in land claimed by both Texas and Mexico.'],
      [1848, 'Treaty of Guadalupe Hidalgo', 'Mexico gave up the Mexican Cession, including California and New Mexico.'],
      [1850, 'Compromise of 1850', 'California entered as a free state, and a tougher Fugitive Slave Act was passed.'],
      [1852, 'Uncle Tom’s Cabin published', 'Harriet Beecher Stowe’s novel turned many Northerners against slavery.'],
      [1853, 'Gadsden Purchase', 'The U.S. bought land from Mexico for a southern railroad route.'],
      [1854, 'Kansas–Nebraska Act', 'Settlers could vote on slavery, ending the Missouri Compromise line.'],
      [1856, 'Senator Sumner is beaten in the Senate', 'Representative Preston Brooks beat Charles Sumner with a cane after an antislavery speech.'],
      [1857, 'Dred Scott v. Sandford', 'The Supreme Court ruled Black Americans were not citizens and Congress could not ban slavery in territories.'],
      [1858, 'Lincoln–Douglas debates', 'Lincoln and Stephen Douglas debated slavery in their Illinois Senate race.'],
      [1859, 'John Brown’s raid on Harpers Ferry', 'Brown tried to start an uprising of enslaved people by seizing a federal armory.'],
      [1860, 'Lincoln elected president', 'Lincoln won without a single Southern electoral vote, and South Carolina seceded.'],
      [1861, 'Attack on Fort Sumter', 'Confederate forces fired on the fort in April, starting the Civil War.'],
      [1862, 'Battle of Antietam', 'The Union stopped Lee’s invasion of Maryland in the bloodiest single day of the war.'],
      [1863, 'Emancipation Proclamation', 'Lincoln declared enslaved people in rebelling areas free and opened the army to Black men.'],
      [1864, 'Sherman takes Atlanta', 'The capture of Atlanta helped Lincoln win reelection.'],
      [1865, 'Lee surrenders at Appomattox', 'Lee’s surrender in April 1865 effectively ended the Civil War.'],
      [1866, 'Civil Rights Act of 1866', 'Congress passed the law over President Johnson’s veto to protect Black citizens’ rights.'],
      [1867, 'Reconstruction Acts', 'Congress put the South under military districts and required new state constitutions.'],
      [1868, '14th Amendment ratified', 'The amendment made everyone born in the U.S. a citizen and promised equal protection of the laws.'],
      [1870, '15th Amendment ratified', 'States could not deny the vote because of race; Hiram Revels became the first Black senator the same year.'],
      [1871, 'Ku Klux Klan Act', 'Congress let the president use the army against Klan violence.'],
      [1873, 'Panic of 1873', 'A financial crisis began a long depression and turned Northern attention away from Reconstruction.'],
      [1875, 'Civil Rights Act of 1875', 'Congress banned racial discrimination in public places; the Supreme Court struck it down in 1883.'],
      [1877, 'Compromise of 1877', 'Hayes became president, and the last federal troops left Southern statehouses.']
    ],
    6: [
      [1866, 'National Labor Union founded', 'One of the first national labor federations pushed for an eight-hour workday.'],
      [1869, 'Transcontinental railroad completed', 'The Union Pacific and Central Pacific met at Promontory Summit, Utah.'],
      [1870, 'Rockefeller founds Standard Oil', 'Standard Oil grew to control most of the nation’s oil refining.'],
      [1873, 'Coinage Act drops the silver dollar', 'Critics called it the “Crime of ’73,” and the silver issue grew for decades.'],
      [1876, 'Battle of the Little Bighorn', 'Lakota, Cheyenne, and Arapaho warriors defeated Custer’s 7th Cavalry.'],
      [1877, 'Great Railroad Strike', 'A nationwide railroad strike was put down by state militias and federal troops.'],
      [1879, 'Carlisle Indian School opens', 'The boarding school tried to erase Native students’ languages and cultures.'],
      [1881, 'Tuskegee Institute founded', 'Booker T. Washington led the Alabama school for Black students.'],
      [1882, 'Chinese Exclusion Act', 'Congress banned Chinese laborers from immigrating, the first major U.S. law to bar immigrants by nationality.'],
      [1883, 'Pendleton Civil Service Act', 'Some federal jobs were filled by exams instead of political loyalty.'],
      [1886, 'Haymarket affair', 'A bomb at a Chicago labor rally led to a public backlash against unions.'],
      [1887, 'Dawes Act', 'Reservation land was broken into family plots, and Native nations lost most of their land.'],
      [1889, 'Hull House opens', 'Jane Addams and Ellen Gates Starr opened a settlement house to serve immigrants in Chicago.'],
      [1890, 'Sherman Antitrust Act', 'Congress outlawed monopolies and trusts that limited trade.'],
      [1892, 'Populist Party’s Omaha Platform', 'Farmers and workers demanded free silver, an income tax, and more.'],
      [1893, 'Panic of 1893', 'A severe depression began, with high unemployment.'],
      [1894, 'Pullman Strike', 'Federal troops and a court order broke a nationwide railroad strike.'],
      [1895, 'Booker T. Washington’s Atlanta speech', 'Washington urged Black Southerners to focus on job skills and economic progress for now.'],
      [1896, 'Plessy v. Ferguson', 'The Supreme Court upheld segregation as “separate but equal.”'],
      [1898, 'Wilmington coup', 'White supremacists overthrew the elected government of Wilmington, North Carolina, and killed Black residents.'],
      [1867, 'The Grange is founded', 'Farmers organized to share knowledge and fight high railroad rates.'],
      [1876, 'Bell patents the telephone', 'Alexander Graham Bell received his patent in March 1876.'],
      [1883, 'Brooklyn Bridge opens', 'The bridge linked Brooklyn and Manhattan and showed off new steel-cable engineering.'],
      [1890, 'Wounded Knee massacre', 'U.S. troops killed more than 250 Lakota men, women, and children in South Dakota.'],
      [1886, 'American Federation of Labor founded', 'Samuel Gompers led the AFL, a union of skilled workers organized by craft.'],
      [1892, 'Ellis Island opens', 'The New York station became the main entry point for immigrants from Europe.']
    ],
    7: [
      [1893, 'Overthrow of Hawaii’s Queen Liliuokalani', 'American planters, backed by U.S. Marines, overthrew the Hawaiian queen.'],
      [1898, 'Spanish–American War', 'The U.S. defeated Spain and gained the Philippines, Puerto Rico, and Guam.'],
      [1899, 'Open Door Notes', 'The U.S. asked other powers to allow equal trade rights in China.'],
      [1901, 'Theodore Roosevelt becomes president', 'Roosevelt took office after President McKinley was assassinated.'],
      [1904, 'Roosevelt Corollary', 'Roosevelt said the U.S. could act as a “police power” in Latin America.'],
      [1906, 'Meat Inspection and Pure Food and Drug Acts', 'Congress acted after Upton Sinclair’s The Jungle exposed meatpacking.'],
      [1909, 'NAACP founded', 'W. E. B. Du Bois, Ida B. Wells, and others organized to fight for civil rights.'],
      [1911, 'Triangle Shirtwaist Factory fire', '146 garment workers, most of them young immigrant women, died in New York City.'],
      [1913, 'Federal Reserve Act', 'Congress created the Federal Reserve to manage the nation’s money and banks.'],
      [1914, 'Panama Canal opens', 'The canal connected the Atlantic and Pacific oceans.'],
      [1915, 'Lusitania sunk', 'A German submarine sank the British liner, killing 128 Americans.'],
      [1917, 'U.S. enters World War I', 'Congress declared war on Germany in April 1917.'],
      [1919, 'Treaty of Versailles', 'The Senate refused to ratify the treaty and join the League of Nations.'],
      [1920, '19th Amendment ratified', 'Women won the right to vote nationwide.'],
      [1921, 'Tulsa Race Massacre', 'A white mob destroyed the Black Greenwood district of Tulsa, Oklahoma.'],
      [1924, 'Immigration Act of 1924', 'National quotas sharply cut immigration from southern and eastern Europe and barred most Asian immigrants.'],
      [1925, 'Scopes Trial', 'A Tennessee teacher was tried for teaching evolution.'],
      [1927, 'Lindbergh flies across the Atlantic', 'Charles Lindbergh flew alone from New York to Paris.'],
      [1929, 'Stock market crash', 'The crash in October 1929 helped begin the Great Depression.'],
      [1932, 'Bonus Army is driven out of Washington', 'Troops forced out World War I veterans who were asking for early payment of a bonus.'],
      [1933, 'FDR’s Hundred Days', 'Congress passed many New Deal laws in Roosevelt’s first months.'],
      [1935, 'Social Security Act', 'The law created pensions for older Americans and unemployment insurance.'],
      [1938, 'Fair Labor Standards Act', 'The law set a national minimum wage and limits on child labor.'],
      [1941, 'Pearl Harbor', 'Japan attacked the U.S. naval base in Hawaii on December 7, 1941.'],
      [1942, 'Executive Order 9066', 'About 120,000 Japanese Americans were forced from their homes into incarceration camps.'],
      [1944, 'D-Day', 'Allied troops landed in Normandy, France, on June 6, 1944.'],
      [1945, 'World War II ends', 'Germany surrendered in May and Japan in August, after the atomic bombings.'],
      [1890, 'Mahan’s book on sea power', 'Alfred Thayer Mahan argued that great nations need strong navies and overseas bases.'],
      [1908, 'Ford’s Model T goes on sale', 'Henry Ford’s affordable car, later built on an assembly line, changed American life.']
    ],
    8: [
      [1947, 'Truman Doctrine', 'Truman promised U.S. help to nations resisting communism, starting with Greece and Turkey.'],
      [1948, 'Berlin Airlift begins', 'U.S. and British planes supplied West Berlin during the Soviet blockade.'],
      [1949, 'NATO formed', 'The U.S., Canada, and Western European nations promised to defend each other.'],
      [1950, 'Korean War begins', 'North Korea invaded South Korea, and U.S.-led UN forces joined the fight.'],
      [1953, 'Korean War armistice', 'The fighting stopped near where the war began, at the 38th parallel.'],
      [1954, 'Brown v. Board of Education', 'The Supreme Court ruled segregated public schools unconstitutional.'],
      [1955, 'Montgomery Bus Boycott begins', 'After Rosa Parks’s arrest, Black residents boycotted the city’s buses for over a year.'],
      [1956, 'Federal-Aid Highway Act', 'The law funded the interstate highway system.'],
      [1957, 'Little Rock Nine', 'Federal troops protected nine Black students integrating Central High School.'],
      [1958, 'NASA created', 'Congress created NASA after the Soviet Sputnik launch.'],
      [1960, 'Greensboro sit-ins', 'Four Black college students sat at a whites-only lunch counter, starting a wave of sit-ins.'],
      [1961, 'Freedom Rides', 'Activists rode buses through the South to challenge segregated bus stations.'],
      [1962, 'Cuban Missile Crisis', 'The U.S. and the Soviet Union came close to nuclear war over missiles in Cuba.'],
      [1963, 'March on Washington', 'About 250,000 people marched for jobs and freedom.'],
      [1964, 'Civil Rights Act of 1964', 'The law banned segregation in public places and job discrimination.'],
      [1965, 'Voting Rights Act', 'The law suspended literacy tests in many Southern states and sent federal examiners to register voters.'],
      [1966, 'National Organization for Women founded', 'Betty Friedan and others organized NOW to fight for women’s equality.'],
      [1968, 'Tet Offensive', 'Attacks across South Vietnam turned many Americans against the war.'],
      [1969, 'Apollo 11 moon landing', 'Neil Armstrong and Buzz Aldrin walked on the moon in July 1969.'],
      [1970, 'First Earth Day', 'Millions of Americans rallied for the environment; the EPA was created the same year.'],
      [1972, 'Nixon visits China', 'Nixon’s trip opened relations with the People’s Republic of China.'],
      [1973, 'Roe v. Wade', 'The Supreme Court ruled that the Constitution protected a right to abortion; it was overturned in 2022.'],
      [1974, 'Nixon resigns', 'Nixon resigned in August 1974 because of the Watergate scandal.'],
      [1975, 'Fall of Saigon', 'North Vietnam took Saigon, and Vietnam was reunited under communist rule.'],
      [1978, 'Camp David Accords', 'President Carter helped Egypt and Israel reach a peace agreement.'],
      [1979, 'Iran hostage crisis begins', 'Iranian students seized the U.S. embassy and held 52 Americans hostage for 444 days.'],
      [1946, 'Kennan’s “Long Telegram”', 'Diplomat George Kennan argued the U.S. should contain Soviet expansion.'],
      [1962, 'Silent Spring published', 'Rachel Carson’s book warned about pesticides and helped start the environmental movement.']
    ],
    9: [
      [1980, 'Ronald Reagan elected president', 'Reagan promised tax cuts, less regulation, and a stronger military.'],
      [1981, 'Reagan fires striking air traffic controllers', 'Reagan fired more than 11,000 PATCO strikers, a blow to labor unions.'],
      [1983, 'Strategic Defense Initiative announced', 'Reagan proposed a missile defense system that critics called “Star Wars.”'],
      [1985, 'Gorbachev becomes the Soviet leader', 'Mikhail Gorbachev began reforms that opened up Soviet society.'],
      [1986, 'Iran-Contra affair revealed', 'Officials had secretly sold arms to Iran and sent the money to Contra rebels in Nicaragua.'],
      [1987, 'INF Treaty signed', 'Reagan and Gorbachev agreed to eliminate a whole class of nuclear missiles.'],
      [1989, 'Berlin Wall opens', 'East Germany opened the wall in November 1989 as communist governments fell.'],
      [1990, 'Americans with Disabilities Act', 'The law banned discrimination against people with disabilities.'],
      [1991, 'Soviet Union dissolves', 'The Soviet Union broke into fifteen independent countries in December 1991.'],
      [1992, 'Bill Clinton elected president', 'Clinton, a centrist “New Democrat,” defeated President George H. W. Bush.'],
      [1994, 'NAFTA takes effect', 'The trade agreement lowered barriers between the U.S., Canada, and Mexico.'],
      [1996, 'Welfare reform', 'Clinton signed a law adding work requirements and time limits to welfare.'],
      [1998, 'House impeaches Clinton', 'The House impeached Clinton; the Senate acquitted him in 1999.'],
      [2000, 'Bush v. Gore', 'The Supreme Court’s ruling ended the Florida recount and decided the election.'],
      [2001, 'September 11 attacks', 'Al-Qaeda terrorists killed nearly 3,000 people in New York, Virginia, and Pennsylvania.'],
      [2003, 'Iraq War begins', 'U.S.-led forces invaded Iraq and toppled Saddam Hussein.'],
      [2005, 'Hurricane Katrina', 'Katrina flooded New Orleans, and the slow government response drew wide criticism.'],
      [2008, 'Financial crisis', 'The collapse of Lehman Brothers set off the worst financial crisis since the Great Depression.'],
      [2010, 'Affordable Care Act signed', 'The law expanded health insurance coverage to millions of Americans.'],
      [2015, 'Obergefell v. Hodges', 'The Supreme Court ruled that same-sex couples have a right to marry.'],
      [1986, 'Immigration Reform and Control Act', 'The law gave legal status to about 3 million undocumented immigrants and penalized employers who hired undocumented workers.'],
      [1991, 'Persian Gulf War', 'A U.S.-led coalition drove Iraq’s army out of Kuwait.'],
      [2002, 'Department of Homeland Security created', 'Congress combined 22 federal agencies to protect against terrorism.'],
      [2008, 'Barack Obama elected president', 'Obama became the first Black president of the United States.'],
      [1979, 'Moral Majority founded', 'Jerry Falwell’s group organized evangelical Christians for conservative politics.']
    ]
  };

  /* ---------- helpers ---------- */
  function C() { return US.core; }
  function E(s) { return C().esc(s); }
  function on() { return !window.ASLF || window.ASLF.show(ID); }
  function open(p) { return C().unitOpen('u' + p); }
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function st() {
    var s = C().store();
    if (!s.acts) { try { var sv = JSON.parse(localStorage.getItem('aslcool-apush-v1')); s.acts = (sv && sv.acts) || {}; } catch (e) { s.acts = {}; } }
    s.acts[ID] = s.acts[ID] || { best: {}, played: 0 };
    return s.acts[ID];
  }
  function UN(p) { return (C().UNITS && C().UNITS[p]) || { color: '#a685f2', name: 'Period ' + p, emoji: '' }; }
  function pool(scope) {
    var ps = scope === 'all' ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(open) : (open(scope) ? [scope] : []), out = [], seen = {};
    ps.forEach(function (p) { EV[p].forEach(function (e) { if (!e[2]) return; var k = e[0] + e[1]; if (seen[k]) return; seen[k] = 1; out.push({ y: e[0], t: e[1], n: e[2], p: p }); }); });
    return out;
  }
  var CSS = '' +
    '.fi-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.fi-streak{display:flex;gap:8px;align-items:center;font-weight:800;font-size:15px}.fi-streak span{background:var(--card2);border:1px solid var(--line);border-radius:999px;padding:4px 12px}' +
    '.fi-streak .fi-s.fi-pop{animation:fiPop .45s ease-out}.fi-streak b{color:var(--yellow)}' +
    '.fi-ask{font-size:22px;font-weight:800;text-align:center;margin:8px 0 12px}' +
    '.fi-pair{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch}' +
    '.fi-or{align-self:center;font-weight:900;color:var(--mute);font-size:15px}' +
    '.fi-card{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;min-height:118px;border:3px solid var(--line);background:var(--card2);border-radius:16px;padding:16px 14px;text-align:center;font-size:19px;font-weight:800;line-height:1.3;transition:transform .2s,border-color .2s}' +
    '.fi-card:hover:not(:disabled){border-color:var(--purple);transform:translateY(-2px)}.fi-card:focus-visible{outline:3px solid var(--yellow);outline-offset:3px}.fi-card:disabled{cursor:default}' +
    '.fi-card .fi-yr{font-size:28px;font-weight:900;color:var(--mute);min-height:34px}.fi-card .fi-yr:empty:before{content:"?";opacity:.5}' +
    '.fi-card.fi-ok{border-color:var(--good);background:var(--goodbg)}.fi-card.fi-ok .fi-yr{color:var(--goodink)}' +
    '.fi-card.fi-no{border-color:var(--bad);background:var(--badbg);animation:shake .35s}.fi-card.fi-no .fi-yr{color:var(--badink)}' +
    '.fi-card .fi-lab{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;min-height:18px}' +
    '.fi-card.fi-in{animation:fiIn .35s ease-out both}.fi-card.fi-in+.fi-or+.fi-card{animation-delay:.08s}' +
    '@media (max-width:560px){.fi-pair{grid-template-columns:1fr}.fi-or{text-align:center}.fi-card{min-height:100px;font-size:18px}}' +
    '.fi-tlbox{background:#15183a;border:1px solid var(--line);border-radius:12px;padding:8px 14px 4px;margin-top:12px}.fi-tl{position:relative;height:100px;margin:0 10px}.fi-tl .fi-axis{position:absolute;left:0;right:0;top:48px;height:4px;border-radius:2px;background:linear-gradient(90deg,var(--pink),var(--yellow),var(--green),var(--blue),var(--purple))}' +
    '.fi-tick{position:absolute;top:56px;font-size:12px;color:var(--mute);transform:translateX(-50%)}' +
    '.fi-mk{position:absolute;top:40px;transform:translateX(-50%);transition:left .5s ease;border:0;background:none;padding:0}' +
    '.fi-mk i{display:block;width:18px;height:18px;border-radius:50%;background:var(--yellow);border:3px solid #12142a;box-shadow:0 0 0 2px var(--yellow)}' +
    '.fi-mk.fi-new i{animation:fiDrop .6s cubic-bezier(.3,1.5,.6,1) both}.fi-mk:focus-visible i,.fi-mk:hover i{box-shadow:0 0 0 3px #fff}' +
    '.fi-mk span{position:absolute;left:50%;transform:translateX(-50%);font-size:12px;pointer-events:none;font-weight:800;white-space:nowrap;color:var(--ink)}.fi-mk span{display:none}.fi-mk.fi-up span{display:block;bottom:24px}.fi-mk:hover span,.fi-mk:focus-visible span{display:block;bottom:24px}' +
    '.fi-cap{min-height:24px;font-size:15px;text-align:center;color:#ffe9a8}' +
    '.fi-mini{width:100%;max-width:640px;display:block;margin:6px auto;color:var(--ink)}.fi-mini .fi-g{opacity:0;animation:fiFade .5s ease-out forwards}.fi-mini .fi-g2{animation-delay:.35s}.fi-mini .fi-g3{animation-delay:.7s}' +
    '.fi-notes{display:grid;gap:6px;margin-top:8px;font-size:15.5px}.fi-notes div{background:rgba(0,0,0,.18);border-radius:10px;padding:7px 10px}' +
    '.fi-hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}' +
    '@keyframes fiIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@keyframes fiPop{40%{transform:scale(1.18)}}' +
    '@keyframes fiDrop{from{transform:translateY(-70px) scale(.4);opacity:0}to{transform:none;opacity:1}}@keyframes fiFade{to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.fi-card,.fi-mk{transition:none}.fi-card.fi-no,.fi-card.fi-in,.fi-mk.fi-new i,.fi-streak .fi-s.fi-pop{animation:none}.fi-mini .fi-g{animation:none;opacity:1}}';
  function css() { if (document.getElementById('act-first-css')) return; var s = document.createElement('style'); s.id = 'act-first-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- hub ---------- */
  function hub() {
    var b = st().best, ps = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(open);
    var intro = 'Two events. Tap the one that happened first. Each right answer lands on your timeline. On the AP exam, knowing the order of events helps you explain causes and effects.';
    var html = '<div class="card"><h2>⏱️ Which came first?</h2><p class="lead">' + intro + ' ' + C().sayBtn(intro) + '</p></div>';
    if (!ps.length) html += '<div class="card">' + C().CLOSED_MSG + '</div>';
    else {
      html += '<div class="sem">Pick a period</div><div class="fi-hub">' + ps.map(function (p) {
        var u = UN(p);
        return '<a class="ptile" href="#first/' + p + '" style="border-left:5px solid ' + u.color + '"><span class="pti">' + (u.emoji || '⏱️') + '</span><b>Period ' + p + '</b><span class="ptp">' + E(u.yrs || '') + '</span>' + (b[p] ? '<span class="ptp">⭐ Best streak: ' + b[p] + '</span>' : '') + '</a>';
      }).join('') + '<a class="ptile" href="#first/all"><span class="pti">🌐</span><b>All periods mixed</b><span class="ptp">Events from every open period</span>' + (b.all ? '<span class="ptp">⭐ Best streak: ' + b.all + '</span>' : '') + '</a></div>';
    }
    html += '<div class="actions"><a class="btn" href="#acts">← Back to activities</a></div>';
    C().page(['#acts', 'Activities'], html);
  }

  /* ---------- the game ---------- */
  function game(scope) {
    var P = pool(scope);
    if (P.length < 4) { C().page(['#first', 'Which came first?'], '<div class="card">' + C().CLOSED_MSG + '</div><div class="actions"><a class="btn" href="#first">Pick another period</a></div>'); return; }
    var S = st(), key = String(scope), streak = 0, best = S.best[key] || 0, n = 0, right = 0, misses = [], onTl = [], used = {};
    var lo = Math.min.apply(null, P.map(function (e) { return e.y; })), hi = Math.max.apply(null, P.map(function (e) { return e.y; }));
    var pad = Math.max(2, Math.round((hi - lo) * 0.04)); lo -= pad; hi += pad;
    var title = scope === 'all' ? 'All periods mixed' : 'Period ' + scope + ': ' + (UN(scope).yrs || '');
    var ask = 'Which came first? Tap the event that happened earlier.';
    C().page(['#first', 'Which came first?'],
      '<div class="card"><div class="fi-top"><div><h2 style="font-size:21px">⏱️ Which came first?</h2><div class="small">' + E(title) + '</div></div>' +
      '<div class="fi-streak" aria-live="polite"><span class="fi-s">Streak <b>0</b></span><span class="fi-b">Best ' + best + '</span></div></div>' +
      '<div class="qtop" style="margin-top:8px"><span class="fi-prog"></span></div><div class="bar"><i class="fi-bar" style="width:0"></i></div>' +
      '<div class="fi-ask">' + ask + ' ' + C().sayBtn(ask) + '</div><div class="fi-area"></div>' +
      '<div class="fi-tlbox"><div class="small" style="font-weight:800">🕰️ Your timeline: the event that came first in each pair lands here (tap a dot to see it)</div><div class="fi-tl" role="list" aria-label="Your timeline"><div class="fi-axis"></div></div><div class="fi-cap" aria-live="polite"></div></div>' +
      '<div class="fi-fb" aria-live="polite"></div></div>');
    var root = document.getElementById('app'), area = root.querySelector('.fi-area'), fb = root.querySelector('.fi-fb'), tl = root.querySelector('.fi-tl'), cap = root.querySelector('.fi-cap');
    function X(y) { return ((y - lo) / (hi - lo) * 100).toFixed(2) + '%'; }
    (function ticks() {
      var span = hi - lo, stp = [5, 10, 20, 25, 50, 100].filter(function (s) { return span / s <= 7; })[0] || 100, h = '';
      for (var t = Math.ceil(lo / stp) * stp; t <= hi; t += stp) h += '<span class="fi-tick" style="left:' + X(t) + '" aria-hidden="true">' + t + '</span>';
      tl.insertAdjacentHTML('beforeend', h);
    })();
    function addTl(e) {
      cap.innerHTML = '<b>' + e.y + ':</b> ' + E(e.t) + ' lands on your timeline.';
      if (onTl.indexOf(e) >= 0) return;
      onTl.push(e);
      var old = tl.querySelector('.fi-mk.fi-up'); if (old) old.classList.remove('fi-up');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'fi-mk fi-new fi-up'; b.style.left = X(e.y);
      b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', e.y + ': ' + e.t);
      b.innerHTML = '<i></i><span>' + e.y + '</span>';
      b.addEventListener('click', function () { var o = tl.querySelector('.fi-mk.fi-up'); if (o) o.classList.remove('fi-up'); b.classList.add('fi-up'); cap.innerHTML = '<b>' + e.y + ':</b> ' + E(e.t) + '. <span class="small">' + E(e.n) + '</span>'; });
      tl.appendChild(b);
      setTimeout(function () { b.classList.remove('fi-new'); }, 800);
    }
    function pickPair() {
      var cand = P.filter(function (e) { return !used[e.y + e.t]; });
      if (cand.length < 6) { used = {}; cand = P.slice(); }
      for (var tries = 0; tries < 200; tries++) {
        var a = cand[Math.floor(Math.random() * cand.length)];
        var bs = cand.filter(function (e) { var d = Math.abs(e.y - a.y); return d >= 2 && (scope !== 'all' || d <= 60); });
        if (!bs.length) continue;
        var b = bs[Math.floor(Math.random() * bs.length)];
        used[a.y + a.t] = used[b.y + b.t] = 1;
        return Math.random() < 0.5 ? [a, b] : [b, a];
      }
      return null;
    }
    function mini(a, b) {   // a = earlier, b = later
      var gap = b.y - a.y, l = a.y - Math.max(2, Math.round(gap * 0.3)), h = b.y + Math.max(2, Math.round(gap * 0.3));
      function x(y) { return Math.round(50 + (y - l) / (h - l) * 540); }
      return '<svg class="fi-mini" viewBox="0 0 640 120" role="img" aria-label="Mini timeline: ' + E(a.t) + ' in ' + a.y + ', then ' + E(b.t) + ' in ' + b.y + '">' +
        '<line x1="30" y1="62" x2="610" y2="62" stroke="currentColor" stroke-width="3" opacity=".5"/>' +
        '<g class="fi-g"><circle cx="' + x(a.y) + '" cy="62" r="11" fill="#6fdc8c"/><text x="' + x(a.y) + '" y="67" text-anchor="middle" font-size="13" font-weight="900" fill="#0b2a16">1</text><text x="' + x(a.y) + '" y="38" text-anchor="middle" font-size="16" font-weight="900" fill="#6fdc8c">' + a.y + '</text><text x="' + x(a.y) + '" y="96" text-anchor="middle" font-size="13" fill="currentColor">first</text></g>' +
        '<g class="fi-g fi-g2"><circle cx="' + x(b.y) + '" cy="62" r="11" fill="#ffb3c6"/><text x="' + x(b.y) + '" y="67" text-anchor="middle" font-size="13" font-weight="900" fill="#3a0b14">2</text><text x="' + x(b.y) + '" y="38" text-anchor="middle" font-size="16" font-weight="900" fill="#ffb3c6">' + b.y + '</text><text x="' + x(b.y) + '" y="96" text-anchor="middle" font-size="13" fill="currentColor">later</text></g>' +
        '<g class="fi-g fi-g3"><path d="M' + (x(a.y) + 16) + ' 62 L' + (x(b.y) - 16) + ' 62" stroke="#ffe49a" stroke-width="3" fill="none"/><text x="' + Math.round((x(a.y) + x(b.y)) / 2) + '" y="112" text-anchor="middle" font-size="14" font-weight="800" fill="#ffe49a">' + gap + ' years</text></g></svg>';
    }
    function setStreak(pop) {
      var s = root.querySelector('.fi-s'); s.innerHTML = 'Streak <b>' + streak + '</b>';
      root.querySelector('.fi-b').textContent = 'Best ' + best;
      if (pop && !reduced()) { s.classList.remove('fi-pop'); void s.offsetWidth; s.classList.add('fi-pop'); }
    }
    function next() {
      C().stopTalk();
      if (n >= ROUND) return results();
      var pr = pickPair(); if (!pr) return results();
      n++;
      root.querySelector('.fi-prog').textContent = 'Pair ' + n + ' of ' + ROUND;
      root.querySelector('.fi-bar').style.width = ((n - 1) / ROUND * 100) + '%';
      fb.innerHTML = '';
      area.innerHTML = '<div class="fi-pair">' + pr.map(function (e, i) { return (i ? '<div class="fi-or" aria-hidden="true">or</div>' : '') + '<button type="button" class="fi-card fi-in" data-i="' + i + '"><span class="fi-lab"></span><span>' + E(e.t) + '</span><span class="fi-yr"></span></button>'; }).join('') + '</div>';
      var btns = area.querySelectorAll('.fi-card');
      btns[0].focus({ preventScroll: true });
      Array.prototype.forEach.call(btns, function (b) {
        b.addEventListener('click', function () {
          var i = +b.getAttribute('data-i'), me = pr[i], other = pr[1 - i], ok = me.y < other.y, early = ok ? me : other, late = ok ? other : me;
          Array.prototype.forEach.call(btns, function (x, j) {
            x.disabled = true; x.classList.remove('fi-in'); x.querySelector('.fi-yr').textContent = pr[j].y;
            x.querySelector('.fi-lab').textContent = pr[j] === early ? '✓ first' : 'later';
            if (pr[j] === early) x.classList.add('fi-ok');
          });
          var gap = late.y - early.y, link = '“' + E(early.t) + '” came first, in ' + early.y + '; “' + E(late.t) + '” followed ' + gap + (gap === 1 ? ' year' : ' years') + ' later, in ' + late.y + '.';
          var notes = '<div class="fi-notes"><div><b>' + early.y + ':</b> ' + E(early.n) + '</div><div><b>' + late.y + ':</b> ' + E(late.n) + '</div></div>';
          if (ok) {
            right++; streak++; if (streak > best) { best = streak; S.best[key] = best; }
            setStreak(true);
            fb.innerHTML = '<div class="msg good"><b>✓ Yes!</b> ' + link + notes + '</div>';
          } else {
            b.classList.add('fi-no');
            var had = streak; streak = 0; setStreak(false);
            misses.push([early, late]);
            fb.innerHTML = '<div class="msg bad"><b>✗ Not quite.</b> You picked “' + E(me.t) + '” (' + me.y + '), but “' + E(other.t) + '” happened first, in ' + other.y + '.' + mini(early, late) + '<div>' + link + '</div>' + notes +
              (had ? '<div class="small" style="margin-top:6px">Your streak starts again. Your best is still ' + best + '.</div>' : '') + '</div>';
          }
          S.played = (S.played || 0) + 1; C().save();
          addTl(early);
          var txt = (ok ? 'Yes! ' : 'Not quite. ') + link.replace(/<[^>]+>/g, '') + ' ' + early.n + ' ' + late.n;
          fb.insertAdjacentHTML('beforeend', '<div class="actions">' + C().sayBtn(txt) + '<button type="button" class="btn primary fi-next">' + (n >= ROUND ? 'See Results' : 'Next Question →') + '</button></div>');
          var nb = fb.querySelector('.fi-next'); nb.addEventListener('click', next); nb.focus({ preventScroll: true });
          root.querySelector('.fi-bar').style.width = (n / ROUND * 100) + '%';
        });
      });
    }
    function results() {
      C().stopTalk();
      var msg = right === n ? 'Perfect round!' : right >= n * 0.75 ? 'Strong work.' : 'Good practice. The misses below are worth a second look.';
      area.innerHTML = '<div class="score"><div class="big">' + right + ' / ' + n + '</div><div>' + msg + ' Best streak: <b>' + best + '</b>.</div></div>' +
        (misses.length ? '<h3>Review the ones you missed</h3>' + misses.map(function (m) { return '<div class="msg info" style="margin-top:6px"><b>' + m[0].y + '</b> ' + E(m[0].t) + ' → <b>' + m[1].y + '</b> ' + E(m[1].t) + '</div>'; }).join('') : '');
      fb.innerHTML = '<div class="actions"><button type="button" class="btn primary fi-again">Play Again</button><a class="btn" href="#first">Try another period</a>' +
        (scope !== 'all' ? '<a class="btn" href="#u/' + scope + '">Return to Period ' + scope + '</a>' : '') + '<a class="btn ghost" href="#acts">Back to activities</a></div>';
      root.querySelector('.fi-prog').textContent = 'Round complete';
      root.querySelector('.fi-ask').style.display = 'none';
      if (right === n && n && C().confetti) C().confetti();
      var ag = fb.querySelector('.fi-again'); ag.addEventListener('click', function () { game(scope); }); ag.focus();
    }
    next();
  }

  /* ---------- register ---------- */
  US.ACTS = US.ACTS || {};
  US.ACTS[ID] = {
    icon: '⏱️', name: 'Which came first?', sub: 'Tap the earlier event and build a timeline as you go', units: [],
    route: function (rest) {
      css();
      if (!on()) { C().page(['#acts', 'Activities'], '<div class="card">Your teacher hasn’t opened this yet.</div>'); return; }
      var r = rest && rest[0];
      if (r === 'all') game('all');
      else if (+r >= 1 && +r <= 9) game(+r);
      else hub();
    },
    unitLinks: function (u) {
      if (!on() || !open(u) || !EV[u]) return [];
      return [{ href: '#first/' + u, icon: '⏱️', name: 'Which came first?', sub: 'Tap the earlier event; build the Period ' + u + ' timeline' }];
    }
  };
  US.ACTS[ID].data = EV;   // for checking
})();
