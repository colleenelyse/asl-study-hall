/* asl.cool/apush — Historical evidence bank, periods 7 to 9. See ev1.js for the entry format. */
(function () {
  window.US = window.US || {};
  var D = US.EVD = US.EVD || [];
  function e(p, yr, n, th, ar, what, use, care) { D.push({ p: p, yr: yr, n: n, th: th.split(','), ar: ar.split(','), what: what, use: use, care: care || '' }); }

  /* ---------- Period 7: 1890 to 1945 ---------- */
  e(7, '1898', 'The Spanish-American War and the Philippines', 'wor,pce', 'world,back',
    'The United States went to war with Spain after the sinking of the Maine and Cuban calls for independence. It gained Puerto Rico, Guam, and the Philippines, and Filipino fighters who wanted independence then fought a long war against U.S. rule. The Anti-Imperialist League argued against taking colonies.',
    'Argue that the U.S. became a world power with overseas colonies, and that Americans disagreed about whether that fit their values.');
  e(7, '1904', 'The Roosevelt Corollary and the Panama Canal', 'wor,geo', 'world,gov',
    'Theodore Roosevelt said the U.S. could act as an international police power in Latin America when countries could not pay their debts. He supported Panama’s break from Colombia, which let the U.S. build and control the canal.',
    'Argue that U.S. foreign policy grew more forceful in its own hemisphere, justified as order and trade.');
  e(7, '1906', 'The Meat Inspection and Pure Food and Drug Acts', 'pce,wxt', 'gov,reform',
    'Upton Sinclair’s novel The Jungle shocked readers with its picture of meatpacking, and Congress responded with laws requiring federal inspection of meat and honest labels on food and drugs.',
    'Argue that muckraking journalism built public pressure for Progressive regulation and widened the federal government’s role in protecting consumers.');
  e(7, '1911', 'The Triangle Shirtwaist Fire', 'wxt,soc', 'reform,gov',
    'A fire in a New York City garment factory with locked exit doors and no safe escape killed many young immigrant women. Public outrage led New York to pass new factory safety and labor laws.',
    'Argue that industrial dangers and organized pressure from unions and reformers led to state-level Progressive regulation.');
  e(7, '1913 to 1920', 'The Seventeenth and Nineteenth Amendments', 'pce,nat', 'rights,reform',
    'The Seventeenth Amendment made Senators directly elected, and the Nineteenth Amendment guaranteed women the right to vote. The suffrage movement used parades, lobbying, and picketing, and wartime service helped win public support.',
    'Argue that Progressives expanded democracy through the Constitution, and that suffrage took decades of organizing.',
    'The Nineteenth Amendment did not remove barriers for most Black women in the South, or for many Native and Asian American women.');
  e(7, '1910 to 1970', 'The Great Migration', 'mig,soc,wxt', 'econ,deny,rights',
    'Millions of Black Southerners moved to Northern and Western cities to find factory jobs and escape Jim Crow and racial violence. They built new communities, and they also met housing discrimination and tension.',
    'Argue that migration changed American cities and politics and laid the groundwork for later civil rights organizing.');
  e(7, '1917 to 1919', 'The Espionage and Sedition Acts', 'pce,nat', 'deny,back',
    'During World War I, Congress made it a crime to interfere with the draft or criticize the war effort. Antiwar activists, including Eugene Debs, were jailed. In Schenck v. United States the Supreme Court upheld such limits, using the “clear and present danger” test.',
    'Argue that wartime fear led to restrictions on free speech, a pattern that repeated in later conflicts.');
  e(7, '1919 and 1920', 'The First Red Scare', 'pce,nat', 'back,deny',
    'After the Russian Revolution, a wave of strikes, and a few bombings, officials arrested thousands of suspected radicals in the Palmer Raids, and many immigrants were deported.',
    'Argue that fear of radicalism and immigrants led to the violation of civil liberties.');
  e(7, '1924', 'The Immigration Act of 1924', 'mig,nat', 'deny,back',
    'Congress set quotas based on national origin that sharply limited immigration from southern and eastern Europe and banned nearly all immigration from Asia.',
    'Argue that nativism and racial theories shaped immigration policy in the 1920s, and that the quotas lasted until 1965.');
  e(7, '1925', 'The Scopes Trial', 'arc,nat', 'back',
    'A Tennessee teacher, John Scopes, was tried for teaching evolution in violation of a state law. Newspapers covered it nationwide as a clash between modern science and traditional religion.',
    'Argue that the 1920s were a time of cultural conflict between urban and rural, modern and traditional values.');
  e(7, '1920s', 'The Harlem Renaissance', 'arc,nat', 'rights,reform',
    'Black writers, artists, and musicians, including Langston Hughes, Zora Neale Hurston, and Duke Ellington, created an outpouring of culture in New York’s Harlem. Many used it to express pride and challenge racism.',
    'Argue that the Great Migration produced a new cultural and political voice among Black Americans.');
  e(7, '1933', 'The FDIC and the banking laws', 'wxt,pce', 'gov,econ',
    'After thousands of banks failed, Congress created the Federal Deposit Insurance Corporation to insure savings, and separated commercial and investment banking.',
    'Argue that the New Deal gave the federal government a lasting role in regulating the economy and rebuilding trust in banks.');
  e(7, '1935', 'The Wagner Act', 'wxt,pce', 'gov,rights,econ',
    'The law guaranteed workers the right to join unions and bargain collectively, and created the National Labor Relations Board to enforce it. Union membership grew sharply afterward.',
    'Argue that the federal government shifted toward supporting organized labor and that the New Deal changed the balance of power in the workplace.');
  e(7, '1935', 'The Social Security Act', 'pce,soc', 'gov,deny',
    'The law created national retirement pensions and unemployment insurance. It excluded farm and household workers, which left out most Black and Mexican American workers.',
    'Argue that the New Deal created a lasting national safety net, and that it also reproduced racial inequality.');
  e(7, '1937', 'The court-packing plan', 'pce', 'gov,fed,back',
    'After the Supreme Court struck down New Deal laws, Franklin Roosevelt proposed adding justices. Both parties in Congress opposed it, and the plan failed, although the Court soon began upholding New Deal laws.',
    'Argue that there were limits on the New Deal and presidential power, and that critics saw it as a threat to the balance of powers.');
  e(7, '1930s', 'Mexican repatriation', 'mig,soc', 'deny,back',
    'During the Depression, local and federal officials pressured or forced many Mexicans and Mexican Americans, including U.S. citizens, to leave the country.',
    'Argue that economic crisis fed scapegoating of immigrants and that the government took part in it.');
  e(7, '1935 to 1941', 'The Neutrality Acts and Lend-Lease', 'wor,pce', 'world,gov',
    'Congress passed Neutrality Acts in the 1930s to keep the U.S. out of another war. As war spread, Roosevelt moved step by step toward helping Britain, and the Lend-Lease Act of 1941 let the U.S. supply allies without immediate payment.',
    'Argue that the U.S. moved from isolationism to supporting allies before Pearl Harbor, and that Roosevelt expanded presidential power in foreign policy.');
  e(7, '1941', 'Executive Order 8802', 'soc,pce,wxt', 'rights,reform',
    'A. Philip Randolph threatened a march on Washington of thousands of Black workers. Roosevelt then issued an order banning discrimination in defense industries and created a committee to enforce it.',
    'Argue that organized protest pressured the federal government to act on civil rights, an early example of tactics used by the later movement.');
  e(7, '1942 to 1945', 'Japanese American incarceration', 'soc,pce,nat', 'deny,back',
    'After Pearl Harbor, Executive Order 9066 let the military remove Japanese Americans from the West Coast and hold them in camps, mostly without trial. About two-thirds of them were U.S. citizens. In Korematsu v. United States (1944), the Supreme Court upheld the policy.',
    'Argue that wartime fear and racism led the government to violate civil liberties, a policy later recognized as a grave injustice.');

  /* ---------- Period 8: 1945 to 1980 ---------- */
  e(8, '1947 to 1948', 'The Truman Doctrine and the Marshall Plan', 'wor,pce', 'world,gov',
    'The U.S. pledged aid to Greece and Turkey to resist communism and then gave billions of dollars to rebuild Western Europe. It created a pattern of containment.',
    'Argue that the U.S. took on a permanent global role and used economic aid as a tool in the Cold War.');
  e(8, '1944 and after', 'The GI Bill', 'soc,wxt,pce', 'gov,econ,deny',
    'Passed in 1944 and used mostly after the war, it paid for college and gave low-cost home loans to veterans. Millions used it and the middle class grew. Black veterans, however, were often shut out of schools and bank loans by discrimination.',
    'Argue that the federal government built postwar prosperity and that its benefits were unequal.');
  e(8, '1930s to 1960s', 'Suburbs, the FHA, and redlining', 'geo,soc,wxt', 'econ,deny,gov',
    'Federal housing agencies backed mortgages that helped millions of white families buy suburban homes, such as in Levittown. The agencies marked many Black and mixed neighborhoods as high risk, a practice called redlining, and most suburbs barred Black buyers.',
    'Argue that federal policy shaped where Americans lived and built wealth, creating lasting racial segregation.');
  e(8, '1956', 'The Interstate Highway Act', 'geo,wxt,pce', 'gov,econ',
    'Congress funded a national system of highways, justified partly as defense. It boosted trucking and suburbs, and highways often cut through Black and poor neighborhoods in cities.',
    'Argue that the federal government invested heavily in infrastructure that reshaped the economy and cities.');
  e(8, '1950 to 1954', 'McCarthyism', 'pce,nat', 'back,deny',
    'Senator Joseph McCarthy charged that communists were hiding in the government and the army, often without proof. Loyalty programs and congressional hearings ruined careers, and thousands of people lost jobs.',
    'Argue that Cold War fear led to attacks on civil liberties and that it took a public turn against McCarthy to end them.');
  e(8, '1948', 'Executive Order 9981', 'pce,soc', 'rights,gov',
    'President Truman ordered the end of segregation in the armed forces. The military was integrated slowly, and fully only after the Korean War began.',
    'Argue that the presidency could advance civil rights before Congress or the courts did.');
  e(8, '1954', 'Brown v. Board of Education', 'pce,soc', 'rights,fed',
    'The Supreme Court ruled unanimously that segregated public schools were unconstitutional. Many Southern officials resisted for years, and schools remained segregated in practice in much of the country.',
    'Argue that the Court overturned the Plessy ruling, and that real change depended on enforcement and local activism.');
  e(8, '1955 to 1956', 'The Montgomery Bus Boycott', 'soc,pce', 'reform,rights',
    'After Rosa Parks was arrested for refusing to give up her seat, Black residents of Montgomery stayed off the buses for more than a year, using carpools and mass meetings. The Supreme Court ruled bus segregation unconstitutional.',
    'Argue that sustained, organized, nonviolent protest could succeed and that local organizing, not only famous leaders, drove the movement.');
  e(8, '1957', 'The Little Rock Nine', 'pce,soc', 'fed,rights,back',
    'When Arkansas’s governor used the National Guard to block nine Black students from entering Central High School, President Eisenhower sent federal troops to protect them.',
    'Argue that the federal government enforced court orders against state resistance, though the president acted reluctantly.');
  e(8, '1964 and 1965', 'The Civil Rights Act and the Voting Rights Act', 'pce,soc', 'rights,fed,gov',
    'The Civil Rights Act of 1964 banned discrimination in public places and employment. After the Selma marches, the Voting Rights Act of 1965 banned literacy tests and let federal officials oversee elections in areas with a history of discrimination.',
    'Argue that grassroots protest and national events pushed Congress to act, and that federal power over the states grew in order to protect rights.');
  e(8, '1964', 'The Gulf of Tonkin Resolution', 'wor,pce', 'world,gov',
    'After reports of attacks on U.S. ships off Vietnam, Congress gave President Johnson broad power to use force in Southeast Asia. It was not a declaration of war. Later evidence cast doubt on the second reported attack.',
    'Argue that presidents gained wide power over war and that a lack of full information from the government fed distrust.');
  e(8, '1965', 'The Great Society, Medicare, and Medicaid', 'pce,soc', 'gov',
    'Johnson’s programs created Medicare for older Americans and Medicaid for people with low incomes, funded federal aid to schools, and launched a “war on poverty.”',
    'Argue that the federal government expanded its role in health and education, and that liberal reform reached a peak in the 1960s.');
  e(8, '1965', 'The Immigration and Nationality Act', 'mig,nat', 'rights,gov',
    'Congress ended the national-origins quotas and created a system based on family ties and skills. Immigration from Asia and Latin America grew sharply in the following decades.',
    'Argue that the civil rights era changed immigration law and, over time, the makeup of the U.S. population.');
  e(8, '1962 to 1970', 'Silent Spring and the environmental movement', 'geo,pce,arc', 'reform,gov',
    'Rachel Carson’s Silent Spring warned about pesticide damage and helped start a mass movement. Congress passed the Clean Air Act and the Clean Water Act, and President Nixon created the Environmental Protection Agency in 1970.',
    'Argue that public concern and activism led to federal regulation to protect the environment.');
  e(8, '1963 to 1973', 'The women’s movement', 'soc,pce', 'rights,reform,back',
    'Betty Friedan’s The Feminine Mystique spoke to educated women who felt trapped at home. The National Organization for Women formed in 1966, Title IX banned sex discrimination in education in 1972, and Roe v. Wade (1973) protected abortion rights. The Equal Rights Amendment passed Congress but was never ratified, and a conservative movement organized against it.',
    'Argue that women made big legal gains while a backlash grew.');
  e(8, '1973 and 1974', 'The War Powers Resolution and Watergate', 'pce,wor', 'gov,fed,back',
    'Congress passed a law over Nixon’s veto to limit a president’s ability to send troops into war without its approval. A year later, the Watergate scandal led Nixon to resign.',
    'Argue that Vietnam and Watergate led to distrust of government and to efforts by Congress to limit the presidency.');

  /* ---------- Period 9: 1980 to the present ---------- */
  e(9, '1981', 'The Reagan tax cuts and deregulation', 'pce,wxt', 'gov,econ,back',
    'Reagan cut income taxes and loosened business regulations, arguing that government was too big and slowed growth. Federal deficits grew, and conservatives built a lasting political movement around the ideas.',
    'Argue that a conservative turn challenged the New Deal and Great Society’s approach to government, and that economic inequality grew afterward.');
  e(9, '1989 to 1991', 'The end of the Cold War', 'wor', 'world',
    'The Berlin Wall fell in 1989, Eastern European countries left communist rule, and the Soviet Union dissolved in 1991. The U.S. became the sole superpower.',
    'Argue that the end of the Cold War changed American foreign policy and raised questions about the nation’s role in the world.');
  e(9, '1990', 'The Americans with Disabilities Act', 'pce,soc', 'rights,gov',
    'The law banned discrimination against people with disabilities in jobs, public services, and public places, and required reasonable accommodations. Disability rights activists had pushed for it for years.',
    'Argue that the rights revolution expanded to new groups and that activism drove federal law.');
  e(9, '1986', 'The Immigration Reform and Control Act', 'mig,pce', 'gov,rights,deny',
    'Congress offered legal status to millions of immigrants who were already in the country, and also made it illegal to hire workers without legal status. Illegal immigration continued to be an issue.',
    'Argue that immigration policy remained contested and that attempts to solve it by compromise had limited results.');
  e(9, '1994', 'NAFTA', 'wxt,wor', 'econ,world',
    'The North American Free Trade Agreement removed most trade barriers among the U.S., Canada, and Mexico. Supporters expected growth and cheaper goods, while critics warned of lost manufacturing jobs.',
    'Argue that globalization reshaped the American economy and became a major political issue.');
  e(9, '1996', 'Welfare reform', 'pce,soc', 'gov,back',
    'President Clinton signed a law that ended the old welfare entitlement, set time limits, and required work. It reflected a bipartisan turn against some federal programs.',
    'Argue that the political center moved toward limiting federal assistance after the 1980s.');
  e(9, '2001', 'September 11 and the Patriot Act', 'wor,pce,nat', 'world,gov,deny',
    'After the 2001 terrorist attacks, the U.S. began wars in Afghanistan and later Iraq, created the Department of Homeland Security, and passed the USA PATRIOT Act, which expanded surveillance powers.',
    'Argue that a national security crisis expanded federal and presidential power, and that Americans debated the balance between safety and liberty.');
  e(9, '2008 to 2010', 'The Great Recession and the response', 'wxt,pce', 'gov,econ',
    'A housing and banking crisis led to a deep recession. The federal government rescued banks and automakers, passed a stimulus bill, and then passed the Dodd-Frank financial reforms.',
    'Argue that economic crisis again led to expanded federal action and that the response divided Americans, helping fuel the Tea Party.');
  e(9, '2010', 'The Affordable Care Act', 'pce,soc', 'gov,back',
    'Congress passed a law that expanded health insurance coverage through subsidies, state exchanges, and an expansion of Medicaid, and barred insurers from denying coverage for existing conditions. Republicans opposed it, and the Supreme Court upheld its main provisions in 2012.',
    'Argue that the federal government’s role in health care grew, and that it deepened partisan division.');
  e(9, '2013', 'Shelby County v. Holder', 'pce,soc', 'fed,deny',
    'The Supreme Court struck down the part of the Voting Rights Act that decided which states had to get federal approval before changing voting rules. Several states then changed their voting laws.',
    'Argue that the balance of power between the federal government and the states in voting rights continued to shift.');
  e(9, '2015', 'Obergefell v. Hodges', 'soc,pce', 'rights',
    'The Supreme Court ruled that same-sex couples have a constitutional right to marry. It followed years of activism that began before the 1969 Stonewall protests, and a rapid shift in public opinion.',
    'Argue that civil rights movements continued to expand protections and that court rulings and activism worked together.');
})();
