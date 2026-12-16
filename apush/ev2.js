/* asl.cool/apush — Historical evidence bank, periods 4 to 6. See ev1.js for the entry format. */
(function () {
  window.US = window.US || {};
  var D = US.EVD = US.EVD || [];
  function e(p, yr, n, th, ar, what, use, care) { D.push({ p: p, yr: yr, n: n, th: th.split(','), ar: ar.split(','), what: what, use: use, care: care || '' }); }

  /* ---------- Period 4: 1800 to 1848 ---------- */
  e(4, '1803', 'The Louisiana Purchase', 'geo,wor,pce', 'world,land,gov',
    'The United States bought the Louisiana Territory from France, roughly doubling its size. Jefferson doubted that the Constitution gave him the power to buy land but went ahead. The land was home to many Native nations.',
    'Argue that the purchase opened a path to westward expansion, strengthened presidential power in practice, and raised the question of whether slavery would spread west.',
    'France sold what it claimed, not land it controlled. Native nations were not part of the deal.');
  e(4, '1803', 'Marbury v. Madison', 'pce', 'fed,gov',
    'In a small dispute over a government appointment, Chief Justice John Marshall wrote that the Supreme Court could strike down laws that conflict with the Constitution. This is called judicial review.',
    'Argue that the Supreme Court became an equal branch of government and that its power grew from its own decisions, not from the Constitution’s text alone.');
  e(4, '1793 and after', 'The cotton gin and the cotton boom', 'wxt,soc,geo', 'econ,deny,slav',
    'Eli Whitney’s cotton gin made it easy to separate the seeds from short-staple cotton, which grew across the Deep South. Cotton became the nation’s top export, and slaveholders moved west and south with the people they enslaved. The domestic slave trade forced many families apart.',
    'Argue that new technology made slavery more profitable and helped it spread, and that the whole country, including Northern mills and banks, was tied to it.');
  e(4, '1820', 'The Missouri Compromise', 'pce,geo', 'slav,fed',
    'Congress admitted Missouri as a slave state and Maine as a free state to keep the Senate balanced. It banned slavery in the rest of the Louisiana Purchase north of the 36°30′ line.',
    'Argue that slavery in new territory was already a national crisis by 1820 and that compromises only delayed the conflict.');
  e(4, '1823', 'The Monroe Doctrine', 'wor', 'world',
    'President Monroe warned European powers not to create new colonies in the Americas or interfere with new independent nations there. The United States said it would stay out of European affairs.',
    'Argue that the United States claimed a leading role in the Western Hemisphere, a claim it could not yet enforce on its own.',
    'In 1823 the U.S. had little ability to back it up. Britain’s navy mattered more.');
  e(4, '1825', 'The Erie Canal and the market revolution', 'wxt,geo', 'econ',
    'The Erie Canal linked the Great Lakes to the Atlantic by water and cut shipping costs sharply. Farmers could sell crops far away, New York City grew into the nation’s main port, and towns along the route boomed.',
    'Argue that transportation changes tied regions together in a national market and reshaped where people lived and worked.');
  e(4, '1830s', 'The Lowell mills', 'wxt,soc', 'econ,reform',
    'Textile mills in Lowell, Massachusetts hired young unmarried farm women, housed them in company boardinghouses, and paid wages. When owners cut pay and raised rents, workers organized protests.',
    'Argue that early industrialization changed women’s work and brought the first labor organizing, while the cotton the mills used came from enslaved labor.');
  e(4, '1828 to 1836', 'Jacksonian democracy and the Bank War', 'pce,nat', 'rights,deny,gov',
    'Most states dropped property requirements for white men to vote, and campaigns became more popular. President Jackson vetoed the recharter of the Second Bank of the United States and portrayed himself as the champion of ordinary people against elites.',
    'Argue that political participation grew for white men and that Jackson expanded presidential power.',
    'Democracy expanded only for white men. Black men lost voting rights in several states during this period, and women could not vote.');
  e(4, '1830 to 1838', 'Indian Removal and the Trail of Tears', 'geo,pce,soc', 'land,deny,fed',
    'Congress passed the Indian Removal Act in 1830. The Supreme Court ruled in Worcester v. Georgia (1832) that Georgia had no power over the Cherokee Nation, but President Jackson’s administration did not enforce it. The U.S. army forced the Cherokee on a march to Indian Territory in 1838, and many died on the way.',
    'Argue that national policy removed Native nations from their land by force and that the executive branch could ignore the courts.');
  e(4, '1832 to 1833', 'The Nullification Crisis', 'pce,wxt', 'fed,slav',
    'South Carolina declared a federal tariff null and void within the state. Jackson threatened force, and Congress passed both a Force Act and a lower tariff, which ended the standoff.',
    'Argue that states’ rights arguments tied to Southern economic interests, and slavery in particular, shaped sectional conflict long before 1861.');
  e(4, '1820s to 1840s', 'The Second Great Awakening and reform', 'arc,nat,soc', 'reform,rights',
    'Revival preachers such as Charles Finney taught that people could improve themselves and society. That energy fed movements for temperance, public schools, prison and mental health reform, women’s rights, and the end of slavery.',
    'Argue that religious ideas pushed ordinary people into political action and shaped the era’s many reform movements.');
  e(4, '1831 to 1844', 'Abolitionists and the gag rule', 'soc,pce', 'reform,slav,rights',
    'William Lloyd Garrison started The Liberator in 1831, and Black and white abolitionists formed the American Anti-Slavery Society. In 1831 Nat Turner led an uprising in Virginia, and Southern states tightened their laws. The House passed a gag rule in 1836 to block anti-slavery petitions until it was ended in 1844.',
    'Argue that the movement against slavery grew despite fierce resistance and that fighting it led to attacks on civil liberties, even for Northerners.');
  e(4, '1848', 'The Seneca Falls Convention', 'soc,nat', 'rights,reform',
    'Elizabeth Cady Stanton, Lucretia Mott, and others organized a convention on women’s rights. Its Declaration of Sentiments copied the Declaration of Independence’s form, adding women, and demanded the vote and equal treatment in education, work, and marriage law.',
    'Argue that women reformers adapted the nation’s founding language to demand rights and that the women’s rights movement grew out of other reform movements, especially abolition.',
    'Many of its leaders were white and middle class. Do not suggest it spoke for all women.');

  /* ---------- Period 5: 1844 to 1877 ---------- */
  e(5, '1846 to 1848', 'The Mexican-American War and Manifest Destiny', 'wor,geo,pce', 'world,land,slav',
    'The United States annexed Texas in 1845 and then went to war with Mexico. In the Treaty of Guadalupe Hidalgo, Mexico gave up about half its territory, including California and much of the Southwest. Many Americans believed expansion was destined, and others opposed the war as a push to spread slavery.',
    'Argue that expansion brought new land and also reopened the argument over slavery’s spread, and that it left Mexican residents with uncertain rights.');
  e(5, '1849', 'The California Gold Rush', 'mig,wxt,geo', 'econ,land,deny',
    'Gold was discovered in 1848, and migrants from across the country and the world rushed to California, including Chinese, Latin American, and European miners. Native Californians were pushed off their land and many were killed or enslaved by newcomers. California entered the Union in 1850 as a free state.',
    'Argue that migration and economic opportunity changed the West quickly, and that settlement came at a high cost to Native peoples.');
  e(5, '1850', 'The Compromise of 1850 and the Fugitive Slave Act', 'pce,soc', 'slav,fed,deny',
    'California entered as a free state, and the Fugitive Slave Act required citizens of every state to help return people who escaped slavery. Free Black people in the North were in danger of being kidnapped. Many Northerners who had ignored slavery were angered by the law.',
    'Argue that the law brought slavery into Northern communities and deepened Northern opposition to the slave power.');
  e(5, '1854', 'The Kansas-Nebraska Act', 'pce,geo', 'slav,fed,back',
    'Stephen Douglas’s bill repealed the Missouri Compromise line and let settlers in each territory vote on slavery. Armed groups from both sides rushed into Kansas, and fighting broke out. The Republican Party formed in opposition to the spread of slavery.',
    'Argue that the act destroyed an earlier compromise, led to violence, and realigned parties.');
  e(5, '1857', 'Dred Scott v. Sandford', 'pce,soc', 'deny,slav,fed',
    'The Supreme Court ruled that Black people, free or enslaved, could not be American citizens and that Congress had no power to ban slavery in the territories.',
    'Argue that the federal courts sided with slavery’s expansion, and that the ruling pushed many Northerners toward the Republican Party.');
  e(5, '1860 to 1861', 'The secession declarations', 'pce,soc', 'slav,fed',
    'After Lincoln’s election, Southern states left the Union. Several wrote declarations explaining why, and those documents named the protection of slavery as their central reason.',
    'Argue that slavery was the main cause of secession by using the secessionists’ own words, not later “states’ rights” explanations.');
  e(5, '1862 to 1863', 'The Emancipation Proclamation', 'pce,soc', 'rights,slav,gov',
    'Lincoln announced that enslaved people in Confederate-held areas were free as of January 1, 1863, and allowed Black men to serve in the Union army. It did not apply to the border states, and the Thirteenth Amendment ended slavery in 1865.',
    'Argue that Lincoln used war powers to turn the war into a fight against slavery, and that Black soldiers and the enslaved who escaped to Union lines helped force the change.',
    'Do not say it freed all enslaved people. The Thirteenth Amendment did that.');
  e(5, '1862', 'The Homestead, Morrill, and Pacific Railway Acts', 'wxt,geo,pce', 'gov,econ,land',
    'With Southern members absent from Congress, the Republicans passed laws that gave free western land to settlers, gave land to fund state colleges, and subsidized a transcontinental railroad.',
    'Argue that the wartime federal government took an active role in economic development and settlement, which came at the expense of Native lands.');
  e(5, '1865', 'The Freedmen’s Bureau', 'soc,pce', 'gov,rights',
    'Congress created an agency to help formerly enslaved people with food, schools, labor contracts, and legal help. Congress and white Southern resistance limited what it could do. Black communities also built schools and churches themselves.',
    'Argue that the federal government took on a new role in social welfare and that freed people pushed for education and land.');
  e(5, '1865 and 1866', 'The Black Codes', 'soc,pce', 'deny,back',
    'Southern states passed laws that limited where Black people could work and live, made unemployment a crime, and forced many into labor contracts. Northern outrage helped push Congress to pass the Civil Rights Act of 1866 and the Fourteenth Amendment.',
    'Argue that white Southern leaders tried to reestablish control after emancipation, and that Congress responded by expanding federal protection.');
  e(5, '1865 to 1870', 'The Thirteenth, Fourteenth, and Fifteenth Amendments', 'pce,soc,nat', 'rights,fed',
    'The amendments ended slavery, defined citizenship and promised equal protection of the laws, and said states could not deny the vote based on race. They gave the federal government new power over the states.',
    'Argue that Reconstruction changed the Constitution and the balance between nation and states, even though those rights were not enforced for decades.',
    'The Fifteenth Amendment did not give women the vote and did not stop poll taxes and literacy tests later.');
  e(5, '1866 to 1872', 'The Ku Klux Klan and the Enforcement Acts', 'soc,pce', 'back,deny,fed',
    'White terrorist groups such as the Klan attacked Black voters, officeholders, and their white allies to take back control of Southern politics. Congress passed laws in 1870 and 1871 to prosecute them, and the federal government made many arrests.',
    'Argue that violence undermined Reconstruction and that the federal government could act against it when it chose to, though that effort faded.');
  e(5, '1865 to 1877', 'Sharecropping', 'wxt,soc', 'econ,deny',
    'Freed people wanted their own land but most were not given any. Landowners instead rented plots to families in return for a share of the crop. Debts at plantation stores often kept families in poverty and tied to the land.',
    'Argue that emancipation did not bring economic independence and that the new labor system limited Black freedom in practice.');
  e(5, '1877', 'The Compromise of 1877', 'pce', 'back,fed',
    'After a disputed presidential election, Republicans accepted a deal that put Rutherford Hayes in the White House and withdrew the last federal troops from the South. Southern Democrats took control of state governments.',
    'Argue that national leaders chose political peace over protecting Black rights, which ended Reconstruction.');

  /* ---------- Period 6: 1865 to 1898 ---------- */
  e(6, '1869', 'The transcontinental railroad', 'wxt,geo,mig', 'econ,land',
    'The Union Pacific and Central Pacific railroads met in Utah in 1869. Irish and Chinese workers did much of the hardest construction, and the government gave huge amounts of land to the companies. The railroad ended months-long overland trips and brought settlers and the army onto Native land.',
    'Argue that the railroad linked national markets, helped industry grow, and sped up the loss of Native land.');
  e(6, '1880s', 'The rise of big business', 'wxt', 'econ',
    'Andrew Carnegie bought up every stage of steel making, from ore to railroads, which is called vertical integration. John D. Rockefeller bought up competitors in oil, which is horizontal integration. Both built enormous companies that could drive out smaller ones.',
    'Argue that new technology and new business methods concentrated wealth and power and set off the debate about whether the government should rein it in.');
  e(6, '1887 and 1890', 'The Interstate Commerce Act and the Sherman Antitrust Act', 'pce,wxt', 'gov,econ',
    'Congress created the Interstate Commerce Commission to regulate railroad rates and then passed the Sherman Act to stop monopolies. Both were weakly enforced at first, and the Sherman Act was used against labor unions early on.',
    'Argue that the federal government began to regulate business in response to public anger, but that its early efforts were limited.');
  e(6, '1886 and 1892', 'Haymarket and Homestead', 'wxt,soc', 'reform,econ,back',
    'After a bomb exploded at a rally in Chicago’s Haymarket Square in 1886, the public turned against the Knights of Labor and the eight-hour day movement. In 1892 steelworkers fought Carnegie’s company at Homestead, Pennsylvania, and the state militia helped the company break the union.',
    'Argue that organized labor faced strong opposition from employers, courts, and the government, and that public opinion often sided with business.');
  e(6, '1894', 'The Pullman Strike', 'wxt,pce', 'reform,gov,econ',
    'Railroad workers across the country stopped work to support Pullman Palace Car Company workers, whose wages had been cut. President Cleveland sent in federal troops and a court order, and the union’s leader, Eugene Debs, went to jail.',
    'Argue that the federal government sided with business against a major strike.');
  e(6, '1892', 'The Populists and the Omaha Platform', 'pce,wxt', 'reform,econ,gov',
    'Farmers in debt, angry at railroads and banks, formed the People’s Party. Its platform called for a graduated income tax, government ownership of railroads, and more currency in circulation. The party collapsed after supporting William Jennings Bryan in 1896, but later reformers adopted many of its ideas.',
    'Argue that farmers organized politically to demand a bigger government role in the economy, which anticipated Progressive reforms.');
  e(6, '1879 and 1887', 'The Dawes Act and Indian boarding schools', 'geo,soc,nat', 'land,deny,gov',
    'The Carlisle Indian School opened in 1879 to separate Native children from their families and culture. The Dawes Act of 1887 split tribal land into small individual plots and sold the rest to non-Native settlers. Native nations lost tens of millions of acres.',
    'Argue that federal policy aimed to erase Native cultures and take their land by calling it assimilation.',
    'Do not describe these policies as helping Native Americans. The goal was assimilation, and the results were loss of land and culture.');
  e(6, '1890', 'Wounded Knee', 'soc,geo', 'land,deny',
    'U.S. soldiers killed many Lakota men, women, and children at Wounded Knee Creek in South Dakota. It followed the army’s fear of the Ghost Dance religious movement. It is often seen as the end of armed conflict on the Plains.',
    'Argue that the federal government used military force to end Native resistance and control reservations.',
    'It was a massacre, not a battle. Name it plainly.');
  e(6, '1882', 'The Chinese Exclusion Act', 'mig,pce,soc', 'deny,back',
    'Congress banned most Chinese immigration for ten years and later renewed and extended the ban. It was the first major federal law to bar a group of immigrants by nationality. It was not repealed until 1943.',
    'Argue that economic anxiety and racism fueled nativism and led the federal government to restrict immigration for the first time.');
  e(6, '1890 to 1910', 'Disfranchisement in the South', 'pce,soc', 'deny,back',
    'Southern states wrote new constitutions with poll taxes, literacy tests, and other rules that kept most Black men from voting, while exemptions such as the grandfather clause protected poor white voters. Booker T. Washington urged patience and job training, while W.E.B. Du Bois demanded full political rights.',
    'Argue that white Southerners rebuilt a system of racial control after Reconstruction, using law, and that Black leaders responded with different strategies.');
  e(6, '1896', 'Plessy v. Ferguson', 'pce,soc', 'deny,fed',
    'The Supreme Court upheld a Louisiana law that required separate train cars, ruling that “separate but equal” facilities were constitutional. In practice, separate facilities for Black people were nearly always unequal.',
    'Argue that the federal courts allowed Jim Crow segregation to spread.');
  e(6, '1890s', 'Immigration, tenements, and settlement houses', 'mig,soc,pce', 'reform,gov',
    'Millions of immigrants from southern and eastern Europe arrived through Ellis Island, which opened in 1892, and crowded into city tenements. Jacob Riis’s photographs in How the Other Half Lives showed the conditions, and Jane Addams’s Hull House offered classes, childcare, and help to immigrant neighborhoods.',
    'Argue that rapid urban growth created new problems and that private reformers came up with solutions that later became government programs.');
})();
