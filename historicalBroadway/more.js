/* Shows on asl.cool/historicalBroadway that are not on a study-site lesson: pop-culture history and older eras.
   Same fields as <site>/broadway.js plus fame (5 household name … 1 obscure even to theatre people). Key "page" is just a bucket.
   fun: true = a true story that history classes do not usually teach. play: false = a film, not a stage musical.
   Every yt id was checked with YouTube oEmbed and its "Provided to YouTube by" label, or comes from the show's or label's own channel (2026-12-14). */
KBWAY.add({ page: [

  /* ---------- The Ancient World ---------- */
  { show: 'Joseph and the Amazing Technicolor Dreamcoat', yr: 1982, by: 'Andrew Lloyd Webber and Tim Rice', when: -1700, fame: 4,
    blurb: 'A comic, all-sung retelling of the Bible’s story of Joseph: sold into slavery in Egypt by his jealous brothers, he is jailed, then rises to power by explaining Pharaoh’s dreams of fat and thin cows. Written in 1968 as a short piece for a London boys’ school; it reached Broadway in 1982.',
    truth: 'This is religious tradition from the Book of Genesis, not documented history. No Egyptian record names Joseph, and there is no agreed date; the year here is only a rough placement before the Exodus story, as the tradition orders them. Pharaoh as an Elvis-style rock star is pure comedy.',
    songs: [
      { t: 'Close Every Door', yt: 'WtJu-o2_cMc', who: 'Original Broadway Cast (Bill Hutton)', note: 'Alone in an Egyptian prison, Joseph sings a slow, serious ballad about holding on to hope.',
        ties: 'In the story Joseph is enslaved and then jailed in a foreign land. Slavery and forced labor were real parts of the ancient world, including Egypt, even though Joseph himself cannot be confirmed.' },
      { t: 'Pharaoh’s Dream Explained', yt: 'jXz_iyNkVuY', who: 'Original Broadway Cast', note: 'Joseph explains that Pharaoh’s dream means seven years of plenty followed by seven years of famine, and that Egypt should store grain now.',
        ties: 'Egypt’s farms depended on the yearly Nile flood, and a low flood could mean hunger. Storing grain in good years was a real way ancient states protected themselves, which is the idea behind Joseph’s plan.' }
    ] },

  { show: 'The Prince of Egypt', yr: 2020, by: 'Stephen Schwartz and Philip LaZebnik', when: -1250, fame: 2,
    blurb: 'The stage version of the DreamWorks film follows Moses and Ramses, raised as brothers in Pharaoh’s palace, until Moses learns he was born to an enslaved Hebrew family. It premiered in California in 2017 and opened in London’s West End in 2020; it has not played Broadway.',
    truth: 'The Exodus is religious tradition from the Bible. Historians have found no Egyptian record of it, and many doubt it happened as told. Ramses II (ruled about 1279–1213 BCE) was real, and the story is often set in his reign, which is why it is placed here.',
    songs: [
      { t: 'Deliver Us', yt: 'Gzb83iDgucQ', who: 'Original West End Cast', note: 'The opening number: enslaved Hebrews haul stone and pray for rescue, and Moses’s mother sends her baby down the river to save him.',
        ties: 'Ancient Egypt’s great building projects needed huge amounts of labor. Archaeology shows many of the pyramid builders were paid workers, but forced labor and slavery also existed in Egypt and across the ancient world.' },
      { t: 'When You Believe', yt: '5q8Vt77lwd4', who: 'Original West End Cast', note: 'Miriam and Tzipporah lead the Hebrews in a song of hope as they set out for freedom.',
        ties: 'The song is about a people leaving slavery for a promised land. The Exodus story has been retold for centuries, including by enslaved African Americans in spirituals like “Go Down, Moses.”' }
    ] },

  /* ---------- The Medieval World ---------- */
  { show: 'Camelot', yr: 1960, by: 'Alan Jay Lerner and Frederick Loewe', when: 500, fame: 4,
    double: 'A legend about a king who dreams of a just kingdom, it became an echo of the Kennedy years after Jacqueline Kennedy told Life magazine in 1963 that the President loved the show; his time in office has been called “Camelot” ever since.',
    blurb: 'King Arthur dreams of a kingdom ruled by law instead of force, and founds the Round Table. Richard Burton and Julie Andrews starred in the original Broadway production, with Robert Goulet as Lancelot.',
    truth: 'Legend, not history. Stories place Arthur around 500 CE, fighting Anglo-Saxon invaders after Rome left Britain, but no record from that time names him, and many historians doubt he existed. Camelot and Lancelot first appear in French poems by Chrétien de Troyes in the 1100s.',
    songs: [
      { t: 'Camelot', yt: 'jihycjN0VjU', who: 'Original Broadway Cast (Richard Burton)', note: 'Arthur tells Guenevere about his kingdom, where even the weather follows the law.',
        ties: 'Arthur’s perfect kingdom is a medieval dream of good kingship. Real early medieval Britain, after the Romans left around 410, was a patchwork of small, often warring kingdoms.' },
      { t: 'C’est Moi', yt: 'FtB4Zi1EJJU', who: 'Original Broadway Cast (Robert Goulet)', note: 'Lancelot arrives from France and boasts that he is the perfect knight: strong, pure, and humble.',
        ties: 'Lancelot was added to the Arthur stories by French writers centuries later. He reflects the ideals of chivalry, the code of conduct that medieval knights were expected to follow.' }
    ] },

  { show: 'Pippin', yr: 1972, by: 'Stephen Schwartz and Roger O. Hirson', when: 792, fame: 4,
    double: 'On the surface it is about Charlemagne’s restless son; in 1972 it was really about young Americans of the Vietnam era looking for meaning and questioning war, as critics noted at the time.',
    blurb: 'A troupe of players tells the story of Pippin, the restless son of the emperor Charlemagne, who looks for meaning in war, love, and power. Bob Fosse directed and choreographed the original Broadway production.',
    truth: 'Charlemagne was real (king of the Franks from 768, crowned emperor in 800), and so was his son Pepin the Hunchback, who joined a failed plot against his father in 792 and was sent to a monastery. The show gives no exact year; the date here is the real plot. The rest is invented, and the show is really about 1970s America.',
    songs: [
      { t: 'War Is a Science', yt: 'vEP9A_ZxGqs', who: 'Original Broadway Cast (Eric Berry)', note: 'Charlemagne lectures his eager son on how to win a battle, in a brisk patter song.',
        ties: 'Charlemagne spent much of his reign at war, building an empire across much of Western Europe. The show plays his love of war for comedy, and audiences in 1972 heard it as a comment on Vietnam.' },
      { t: 'Magic to Do', yt: 's_EteZ6oBFM', who: 'Original Broadway Cast (Ben Vereen)', note: 'The Leading Player and the troupe invite the audience in and promise a story full of wonders.',
        ties: 'The players announce that they will tell an old story their own way. That is a good warning for any history musical: the show borrows real names from the Middle Ages but makes up nearly everything else.' }
    ] },

  { show: 'Joan of Arc: Into the Fire', yr: 2017, by: 'David Byrne', when: 1429, fame: 1,
    blurb: 'David Byrne’s rock musical about Joan of Arc, the teenage peasant who said saints told her to drive the English out of France. It played Off-Broadway at the Public Theater in 2017.',
    ties: 'Joan’s story takes place in the Hundred Years’ War between England and France, when a teenage peasant girl became a military leader and later a symbol of French national identity.',
    truth: 'Real: in 1429, during the Hundred Years’ War, Joan convinced the future Charles VII to let her join the army, helped lift the siege of Orléans, and stood beside him at his coronation in Reims. Her trial was run by churchmen working with the English, and its records survive. She was declared a saint in 1920.',
    songs: [] },

  /* ---------- Renaissance and Reformation ---------- */
  { show: 'History of the World: Part I (film)', yr: 1981, by: 'Mel Brooks', when: 1492, fame: 3, play: false,
    blurb: 'Not a stage musical: a 1981 Mel Brooks film comedy made of historical sketches. In its Spanish Inquisition segment, Brooks plays the Grand Inquisitor Torquemada and turns the Inquisition into a big, absurd song-and-dance number.',
    truth: 'The Spanish Inquisition was real: it began in 1478, Tomás de Torquemada led it from 1483, and in 1492 Spain ordered all Jews who would not convert to leave the country. The film is rated R and the full movie is not for class; preview the clip first.',
    songs: [
      { t: 'The Inquisition', who: 'Mel Brooks and cast', note: 'In a dungeon, Torquemada leads a Busby Berkeley-style production number, with monks dancing around prisoners, comic torture devices, and even a water ballet of nuns.', lang: 1,
        ties: 'The Inquisition persecuted Jews, Muslims, and conversos (converts and their descendants accused of secretly keeping their old faith), and Spain expelled its Jews in 1492. Brooks uses parody to mock the persecutors as ridiculous and cruel, never the victims.' }
    ] },

  { show: 'Six', yr: 2021, by: 'Toby Marlow and Lucy Moss', when: 1509, fame: 4,
    blurb: 'The six wives of Henry VIII take the stage as a pop girl group and compete to decide who had it worst. It began as a student show in Edinburgh in 2017, reached London’s West End in 2019, and opened on Broadway in 2021.',
    truth: 'The wives and the basic facts are real: Henry married Catherine of Aragon in 1509, broke with the Pope to end that marriage, and had two of his wives, Anne Boleyn and Katherine Howard, executed. The concert setting, modern slang, and the queens’ friendship are invented.',
    songs: [
      { t: 'No Way', yt: 'daa_SdJHWfc', who: 'Original Studio Cast (Renée Lamb)', note: 'Catherine of Aragon refuses to step aside quietly when Henry tries to end their marriage.', lang: 1,
        ties: 'Catherine really refused to accept that her marriage was invalid. When the Pope would not grant an annulment, Henry broke with the Catholic Church and made himself head of the Church of England, a key step in the English Reformation.' },
      { t: 'Don’t Lose Ur Head', yt: 'kAthQG1aKho', who: 'Original Studio Cast (Millie O’Connell)', note: 'Anne Boleyn tells her story as a cheeky, carefree pop song, up to the trouble that ends her marriage.', lang: 1,
        ties: 'Henry’s marriage to Anne in 1533 was the reason for the break with Rome. She was executed in 1536 on charges most historians consider false.' },
      { t: 'Heart of Stone', yt: 'wMY7nZHNp7U', who: 'Original Studio Cast (Natalie Paris)', note: 'Jane Seymour sings a power ballad about her love for Henry and her son.',
        ties: 'Jane gave Henry the male heir he wanted, the future Edward VI, in 1537, and died days after the birth. Henry’s hunt for a son drove many of the era’s political and religious changes.' }
    ] },

  { show: 'The Pirate Queen', yr: 2007, by: 'Claude-Michel Schönberg, Alain Boublil, and Richard Maltby Jr.', when: 1548, fame: 2,
    blurb: 'From the writers of Les Misérables: Grace O’Malley, an Irish chieftain’s daughter, disguises herself to go to sea, becomes a captain and clan leader, and clashes with Queen Elizabeth I. The show opens when Grace is 18.',
    ties: 'The show is set during England’s push to conquer Ireland under Elizabeth I, when Irish clan leaders like Grace resisted English control of their lands and seas.',
    truth: 'Grace O’Malley (Gráinne Ní Mháille, born about 1530) was a real Irish sea captain and clan leader. In 1593 she really did sail to England and meet Elizabeth I face to face to ask for her son’s release. Her childhood sweetheart Tiernan is invented.',
    songs: [] },

  { show: 'Something Rotten!', yr: 2015, by: 'Karey Kirkpatrick, Wayne Kirkpatrick, and John O’Farrell', when: 1595, fun: true, fame: 3,
    blurb: 'London, 1595: struggling playwrights Nick and Nigel Bottom are sick of losing out to William Shakespeare, a strutting celebrity. A fortune-teller predicts that the next big thing in theatre will be the musical.',
    truth: 'Shakespeare was real and was already a popular playwright in London by the 1590s, and theatres then were packed and noisy. The Bottom brothers are invented (Nick Bottom is a character in A Midsummer Night’s Dream), and Shakespeare as a rock star is a joke.',
    songs: [
      { t: 'Welcome to the Renaissance', yt: '1em3cNBkH8s', who: 'Original Broadway Cast (Michael James Scott)', note: 'The Minstrel opens the show by showing off 1590s London and everything new in it.', lang: 1,
        ties: 'The Renaissance brought new ideas in art, science, and religion to England. The song’s point, that it felt like an exciting new age, is true to how many Londoners saw their own time.' },
      { t: 'Hard to Be the Bard', yt: 'SphWbBN3YzM', who: 'Original Broadway Cast (Christian Borle)', note: 'Shakespeare complains, rock-star style, about how tough it is to be a genius everyone expects so much from.', lang: 1,
        ties: 'Shakespeare wrote about 37 plays and was the star writer of his acting company. Theatre was a real business in 1590s London, and playwrights competed hard for audiences.' }
    ] },

  { show: 'Man of La Mancha', yr: 1965, by: 'Mitch Leigh, Joe Darion, and Dale Wasserman', when: 1597, fame: 4,
    blurb: 'Miguel de Cervantes, thrown into a dungeon to await the Spanish Inquisition, defends himself before the other prisoners by acting out the story of Don Quixote, the old man who believes he is a knight. It opened Off-Broadway in 1965 and moved to Broadway in 1968.',
    truth: 'Cervantes was real and was a tax collector who really was jailed in Seville in 1597 over money problems, where he may have begun Don Quixote (published 1605). The show’s Inquisition charge is invented; the setting is “the late sixteenth century,” and the year here is his real jailing.',
    songs: [
      { t: 'Man of La Mancha (I, Don Quixote)', yt: 'bt6RYf5ocfo', who: 'Original Broadway Cast (Richard Kiley, Irving Jacobson)', note: 'Cervantes transforms into Don Quixote in front of the prisoners and rides off with his squire, Sancho.',
        ties: 'Don Quixote mocked the old tales of knights that Spaniards still loved, at a time when real knights were long gone. It is often called the first modern novel.' },
      { t: 'The Impossible Dream (The Quest)', yt: 'ZxpMe_bF1Sc', who: 'Original Broadway Cast (Richard Kiley)', note: 'Quixote explains his quest: to fight for what is right, even when he cannot win.',
        ties: 'Spain in the 1590s was the most powerful empire in Europe but was starting to decline. Cervantes, a wounded war veteran who never got rich, wrote a hero whose ideals do not fit the real world.' }
    ] },

  /* ---------- Colonial Era ---------- */
  { show: 'Cyrano', yr: 1973, by: 'Michael J. Lewis and Anthony Burgess', when: 1640, fun: true, fame: 1,
    blurb: 'Christopher Plummer won a Tony as Cyrano de Bergerac, a brilliant soldier-poet with an enormous nose who secretly writes love letters for a handsome cadet to the woman they both love, Roxana. It closed after 49 performances.',
    truth: 'Cyrano de Bergerac (1619–1655) was a real French writer and soldier who was wounded at the siege of Arras in 1640, the battle in the story. The love triangle comes from Edmond Rostand’s 1897 play, not from his life.',
    songs: [
      { t: 'No, Thank You', yt: 'ko5B4clygic', who: 'Original Broadway Cast (Christopher Plummer)', note: 'Cyrano refuses to flatter a rich patron, saying he would rather stay poor and free.',
        ties: 'Writers in 1600s France often depended on rich nobles to support them. The real Cyrano was known for his independence and his sharp, satirical writing.' }
    ] },

  /* ---------- Age of Revolutions ---------- */
  { show: '1789, Les Amants de la Bastille', on: ['apush:3.6'], yr: 2012, by: 'Dove Attia and Albert Cohen', when: 1788, fame: 1,
    blurb: 'A French-language pop musical first staged in Paris in 2012. A peasant, Ronan, joins the revolutionaries in Paris and falls for Olympe, who serves the royal family, as France moves toward the storming of the Bastille.',
    truth: 'Ronan and Olympe are invented, but real figures appear, including Louis XVI, Marie Antoinette, Robespierre, Danton, and Camille Desmoulins. The Bastille really fell on July 14, 1789.',
    songs: [
      { t: 'Ça ira mon amour', yt: '6Om4EIUWrYQ', who: 'Rod Janois (Ronan), official video', note: 'Ronan promises Olympe that things will work out for them, in French.',
        ties: 'The title borrows “Ça ira” (“It will be fine”), a real revolutionary song from 1790 that crowds sang in the streets of Paris.' }
    ] },

  /* ---------- A Growing Nation ---------- */
  { show: 'Les Misérables', yr: 1987, by: 'Claude-Michel Schönberg, Alain Boublil, and Herbert Kretzmer', when: 1832,
    blurb: 'Paris, June 1832: students led by Enjolras meet at the ABC Café, then build barricades in the streets, hoping the people of Paris will rise up with them.',
    truth: 'The June Rebellion of 1832 was real. Republicans rose up in Paris after the funeral of General Lamarque, and the army crushed it within two days. Victor Hugo was in Paris that day, and the students in the story are invented.',
    songs: [
      { t: 'Red and Black', yt: 'PT8N98UdBbA', who: 'Original Broadway Cast (Michael Maguire)', note: 'At the café, Enjolras pushes his friends to stop daydreaming and prepare for the uprising.',
        ties: 'In 1830 France had replaced one king with another, and many young republicans felt cheated. The students plan around General Lamarque, a real popular hero whose death set off the 1832 rising.' },
      { t: 'Do You Hear the People Sing?', yt: 'V2NsOOkwWow', who: 'Original London Cast (David Burt)', note: 'The students march through the streets, calling on the people of Paris to join them.',
        ties: 'The rebels hoped the poor of Paris would rise with them, as they had in 1789 and 1830. In 1832 most did not, which is why the real rebellion was small and short.' }
    ] },

  { show: 'Barnum', on: ['apush:6.10'], yr: 1980, by: 'Cy Coleman, Michael Stewart, and Mark Bramble', when: 1835, fun: true, fame: 3,
    blurb: 'Showman P. T. Barnum “humbugs” his way to fame with a museum of oddities, Tom Thumb, the singer Jenny Lind, and finally a circus, while his practical wife, Charity, tries to keep him grounded. The cast performs circus skills on stage.',
    truth: 'Barnum, Charity, Tom Thumb (Charles Stratton), and Jenny Lind’s 1850 American tour were all real. His first exhibit, in 1835, was Joice Heth, an elderly enslaved Black woman he falsely billed as George Washington’s 161-year-old nurse. The show plays her as a comic number; the real Heth was exploited.',
    songs: [
      { t: 'There Is a Sucker Born Ev’ry Minute', yt: 'Un2WAq9_Pm8', who: 'Original Broadway Cast (Jim Dale)', note: 'Barnum explains his business plan: people will pay to be fooled, as long as it is fun.',
        ties: 'Barnum helped invent American mass entertainment and advertising in the 1800s. Ironically, there is no good evidence he ever said the title line.' },
      { t: 'The Colors of My Life', yt: 'mp33Bc_dtPg', who: 'Original Broadway Cast (Jim Dale)', note: 'Barnum and Charity sing about how differently they see the world: he loves bright, loud colors, and she prefers quiet ones.',
        ties: 'Charity Barnum was a real person who disliked her husband’s showy schemes. Their marriage is one of the few parts of the show drawn closely from his life.' },
      { t: 'Thank God I’m Old', yt: 'FbC-vzuescA', who: 'Original Broadway Cast (Terri White as Joice Heth)', note: 'Barnum’s first attraction, Joice Heth, sings a bright, upbeat number about the joys of being very old. The show stages it as comedy; before playing it, explain who the real Joice Heth was.',
        ties: 'The real Joice Heth was an enslaved Black woman. In 1835 Barnum paid for the right to exhibit her and toured the Northeast, billing her as George Washington’s 161-year-old nurse. When she died in 1836, he sold tickets to a public autopsy, which showed she was likely around 80. Her story shows how slavery and racist spectacle were part of popular entertainment, even in the North.' }
    ] },

  /* ---------- Gilded Age and Progressive Era ---------- */
  { show: 'Lizzie', yr: 2009, by: 'Steven Cheslik-deMeyer, Tim Maner, and Alan Stevens Hewitt', when: 1892, fun: true, fame: 2,
    blurb: 'A rock reimagining of the Borden murders for four women: Lizzie, her sister Emma, the maid Bridget, and their neighbor Alice. It premiered in New York in 2009 and has had many productions since. The show is written for adults.',
    truth: 'Real: on August 4, 1892, Andrew and Abby Borden were killed with a hatchet in their home in Fall River, Massachusetts. Lizzie Borden was charged with the murders and acquitted by a jury in 1893, and no one else was ever charged. The show’s rock concert style and many of its scenes are invented.',
    songs: [
      { t: 'Forty Whacks (Prologue)', yt: 'tsW_BY_9jtI', who: 'Lizzie cast recording (2024)', note: 'The opening chant, built on the famous jump-rope rhyme about Lizzie Borden.', lang: 1,
        ties: 'The rhyme spread after the trial and is wrong on the facts: the real number of blows was far fewer, and Lizzie was found not guilty. It shows how a sensational case became folklore.' },
      { t: 'The House of Borden', yt: 'FGfUMAf-W4E', who: 'Lizzie cast recording (2024)', note: 'The four women describe life inside the tense, gloomy Borden household.', lang: 1,
        ties: 'Andrew Borden was a wealthy, famously tight-fisted businessman, and the family was quarreling over money and property. Newspapers across the country covered the case, one of the first media sensations of its kind.' }
    ] },

  { show: 'Ragtime', yr: 1998, by: 'Stephen Flaherty, Lynn Ahrens, and Terrence McNally', when: 1906, fun: true,
    blurb: 'Evelyn Nesbit, a real model and showgirl, sings about the “crime of the century”: her husband, millionaire Harry K. Thaw, shot the famous architect Stanford White, and the trial made her a vaudeville star.',
    truth: 'True: Thaw shot White in June 1906 at the rooftop theatre of Madison Square Garden, a building White designed. Newspapers called the trial the “trial of the century,” and Nesbit did later perform in vaudeville. Thaw was eventually found not guilty by reason of insanity.',
    songs: [
      { t: 'The Crime of the Century', yt: 'AEhldhEsKsQ', who: 'Original Broadway Cast (Lynnette Perry)', note: 'Evelyn, on a swing, cheerfully sells her scandal to the public.',
        ties: 'The case was one of the first celebrity trials fed by mass-circulation newspapers. It shows how the new popular press could turn a crime into entertainment.' }
    ] },

  { show: 'Funny Girl', on: ['apush:6.10'], yr: 1964, by: 'Jule Styne, Bob Merrill, and Isobel Lennart', when: 1910, fun: true, fame: 5,
    blurb: 'Fanny Brice, a gawky girl from New York’s Lower East Side, refuses to believe she is not pretty enough for the stage and becomes a star comic of the Ziegfeld Follies. Barbra Streisand starred on Broadway and in the 1968 film.',
    truth: 'Fanny Brice was real and joined the Ziegfeld Follies in 1910. She married the gambler Nick Arnstein, who really did go to prison in the 1920s for his part in a bond-theft scheme. Her son-in-law, Ray Stark, produced the show, and many details are softened.',
    songs: [
      { t: 'I’m the Greatest Star', yt: 'sHtwosluRJw', who: 'Original Broadway Cast (Barbra Streisand)', note: 'Young Fanny insists, to anyone who will listen, that she has talent nobody has noticed yet.',
        ties: 'Vaudeville and revues like the Follies were the biggest popular entertainment of the early 1900s. They gave performers from immigrant neighborhoods, like Brice, a way to become national stars.' }
    ] },

  /* ---------- World War I and the Twenties ---------- */
  { show: 'A Wonderful World: The Louis Armstrong Musical', on: ['apush:7.7'], yr: 2024, by: 'Aurin Squire (book), songs recorded by Louis Armstrong', when: 1918, fame: 2,
    blurb: 'Louis Armstrong’s life told through his four marriages, from New Orleans to Chicago and New York. James Monroe Iglehart played Armstrong on Broadway in 2024.',
    truth: 'Armstrong’s four wives, Daisy Parker (married 1918), Lil Hardin, Alpha Smith, and Lucille Wilson, were all real. His rise from New Orleans poverty to world fame, and the racism he met on the road, are true; the scenes and dialogue are dramatized.',
    songs: [
      { t: 'Heebie Jeebies', who: 'Original Broadway Cast', note: 'One of the early hits that made Armstrong famous, staged in the show’s Chicago years.',
        ties: 'Armstrong’s 1926 recording of “Heebie Jeebies” helped make scat singing popular. Records and radio carried jazz from Black neighborhoods to the whole country in the 1920s.' }
    ] },

  { show: 'Gypsy', yr: 1959, by: 'Jule Styne, Stephen Sondheim, and Arthur Laurents', when: 1921, fun: true, fame: 4,
    blurb: 'Mama Rose drags her daughters, June and Louise, around the vaudeville circuit in the early 1920s, determined to make them stars, whatever it costs. Louise grows up to become the burlesque star Gypsy Rose Lee.',
    truth: 'Loosely based on Gypsy Rose Lee’s 1957 memoir. Rose Hovick, June Havoc, and Gypsy were real, and June really was a child vaudeville star. The show compresses and changes many events, and June disliked how it portrayed her.',
    songs: [
      { t: 'Some People', yt: 'U_r5SizITAE', who: 'Original Broadway Cast (Ethel Merman)', note: 'Rose tells her father she refuses to sit at home and will take the girls on the road.',
        ties: 'Vaudeville sent traveling acts from town to town across the country. Families like the Hovicks lived out of suitcases chasing bookings, and child acts were common.' },
      { t: 'Everything’s Coming Up Roses', yt: 'mPPAtQ9FpMY', who: 'Original Broadway Cast (Ethel Merman)', note: 'Rose refuses to give up and promises Louise she will be the new star.',
        ties: 'By the late 1920s, movies with sound were killing vaudeville. Performers who once toured the big circuits had to find other work, which is how some ended up in burlesque.' }
    ] },

  /* ---------- Depression and World War II ---------- */
  { show: 'Bonnie & Clyde', on: ['apush:7.9'], yr: 2011, by: 'Frank Wildhorn, Don Black, and Ivan Menchell', when: 1930, fun: true, fame: 3,
    blurb: 'Bonnie Parker, a bored diner waitress in Depression-era West Texas who dreams of movie fame, meets Clyde Barrow, a small-time crook. It ran only a month on Broadway but became popular through its recording.',
    truth: 'Bonnie and Clyde really met in Texas in January 1930. Their gang robbed banks and stores, and they killed at least nine police officers and several civilians. Newspapers turned them into celebrities, a fame the show explores.',
    songs: [
      { t: 'Picture Show', yt: 'ckVSkPUzIu4', who: 'Original Broadway Cast', note: 'Young Bonnie and young Clyde dream of being famous like the movie stars and outlaws they admire.',
        ties: 'In the Depression, movies were a cheap escape, and gangster films were hugely popular. Some Americans who had lost farms and jobs to banks saw outlaws as folk heroes.' },
      { t: 'Raise a Little Hell', yt: 'WWJx26ElYIQ', who: 'Original Broadway Cast (Jeremy Jordan)', note: 'Clyde, locked in prison, rages that he will never go back to being nobody.', lang: 1,
        ties: 'Clyde Barrow was brutally treated in a Texas prison farm in the early 1930s. Historians often point to that time as the moment he turned violent.' }
    ] },

  { show: 'The Sound of Music', on: ['apush:7.11', 'aphg:2.11'], yr: 1959, by: 'Richard Rodgers, Oscar Hammerstein II, Howard Lindsay, and Russel Crouse', when: 1938, fame: 5,
    blurb: 'Salzburg, 1938: Maria, a young woman studying to be a nun, becomes governess to the seven children of Captain Georg von Trapp, while Nazi Germany prepares to take over Austria.',
    truth: 'The von Trapps were real. Maria came to their home in 1926 to tutor one child and married Georg in 1927, so the show compresses years. The family did leave Austria in 1938 after the Nazi takeover, but by train to Italy, not by hiking over the mountains. The children’s names and ages were changed.',
    songs: [
      { t: 'Edelweiss', yt: '_g-HAO8Fmzo', who: 'Original Broadway Cast (Theodore Bikel)', note: 'The captain sings a gentle song about a mountain flower, a quiet farewell to the Austria he loves.',
        ties: 'In March 1938 Germany annexed Austria (the Anschluss). The song stands for Austrian pride against the Nazis, but it is not a real folk song or anthem: Rodgers and Hammerstein wrote it for the show.' },
      { t: 'No Way to Stop It', yt: 'dgf5g3NMQlw', who: 'Original Broadway Cast (Marion Marlowe, Kurt Kasznar, Theodore Bikel)', note: 'Elsa and Max urge the captain to go along with the Nazis to protect himself. It was cut from the film.',
        ties: 'Many Austrians did go along with or welcome the Nazi takeover. Georg von Trapp really did refuse a command in the German navy.' }
    ] },

  { show: 'Grey Gardens', yr: 2006, by: 'Scott Frankel, Michael Korie, and Doug Wright', when: 1941, fun: true, fame: 2,
    blurb: 'Act I: 1941, a glamorous party at the Beale family estate in East Hampton. Act II: 1973, when “Big Edie” Beale and her daughter “Little Edie” live in the same house, now crumbling. Based on the 1975 documentary film. It opened Off-Broadway and moved to Broadway in 2006.',
    truth: 'The Beales were real relatives of Jacqueline Kennedy Onassis, and Act II is drawn closely from the documentary Grey Gardens. Act I is mostly invented, including Little Edie’s engagement to Joseph Kennedy Jr. Health officials really did inspect the house in the early 1970s, which made national news.',
    songs: [
      { t: 'The Revolutionary Costume for Today', yt: 'Rf13Myevgzw', who: 'Original Broadway Cast (Christine Ebersole)', note: 'Act II opens with Little Edie showing off the outfit she has put together from scarves and odds and ends.',
        ties: 'The song recreates the famous first scene of the 1975 documentary. Little Edie’s outfits later became fashion icons.' },
      { t: 'Another Winter in a Summer Town', yt: '_9-dyGRwZDk', who: 'Original Broadway Cast (Christine Ebersole, Mary Louise Wilson)', note: 'Little Edie longs to escape the decaying house and start a life of her own.',
        ties: 'East Hampton was a summer playground for wealthy New Yorkers. The Beales went from high society to near poverty, living on in a resort town long after the summer people left.' }
    ] },

  /* ---------- Cold War and Civil Rights ---------- */
  { show: 'Tina: The Tina Turner Musical', yr: 2019, by: 'Katori Hall, Frank Ketelaar, and Kees Prins', when: 1949, fun: true, fame: 3,
    blurb: 'Anna Mae Bullock grows up singing in church in Nutbush, Tennessee, joins Ike Turner’s band, and becomes Tina Turner, until she has to escape his abuse and rebuild her career. It opened in London in 2018 and on Broadway in 2019.',
    truth: 'Real: Anna Mae Bullock was born in 1939 near Nutbush, Tennessee. Ike Turner’s violence against her is documented in her 1986 memoir I, Tina. She left him in 1976 and became a solo superstar in the 1980s. The show depicts domestic violence.',
    songs: [
      { t: 'Nutbush City Limits', yt: 'lCV5CRi3BRA', who: 'Original Broadway Cast (Adrienne Warren), show’s official channel', note: 'The opening number: young Anna Mae sings at a church gathering in her hometown.',
        ties: 'Tina wrote this 1973 hit about her small hometown in rural, segregated Tennessee. Many Black musicians of her generation, like her, started out singing in church.' },
      { t: 'River Deep – Mountain High', yt: 'TNuJDQYwpi4', who: 'Original London Cast (Adrienne Warren)', note: 'Tina records the huge 1966 single with producer Phil Spector.',
        ties: 'The real record was a flop in America but a hit in Britain. Tina later found her biggest success abroad, part of a long story of Black American artists finding audiences overseas.' }
    ] },

  { show: 'Million Dollar Quartet', on: ['apush:8.5'], yr: 2010, by: 'Colin Escott and Floyd Mutrux', when: 1956, fun: true, fame: 3,
    blurb: 'Memphis, December 4, 1956: Elvis Presley, Johnny Cash, Jerry Lee Lewis, and Carl Perkins end up jamming together at Sun Records, while producer Sam Phillips faces a big decision. The actors play their own instruments.',
    truth: 'The jam session really happened on December 4, 1956, and Sun’s engineer recorded much of it; the tapes were released decades later. The show adds drama around Sam Phillips’s business choices and its song list is not the real one; the real session was mostly gospel songs.',
    songs: [
      { t: 'Blue Suede Shoes', yt: 'WuaN5hSM1k0', who: 'Chicago cast, show’s official channel', note: 'Carl Perkins plays the hit he wrote, and complains that Elvis made it even more famous.',
        ties: 'Perkins released “Blue Suede Shoes” on Sun in early 1956, and Elvis’s version followed. Rock and roll grew out of blues, country, and gospel, mixing Black and white musical traditions.' },
      { t: 'Great Balls of Fire', yt: '7nXXB8PURT0', who: 'Chicago cast, show’s official channel', note: 'Jerry Lee Lewis shows off his wild piano playing.',
        ties: 'Lewis recorded this for Sun in 1957 and it became a huge hit. Small labels like Sun helped bring rock and roll to teenagers nationwide in the 1950s.' }
    ] },

  { show: 'Beautiful: The Carole King Musical', yr: 2014, by: 'Douglas McGrath (book), songs by Gerry Goffin, Carole King, Barry Mann, and Cynthia Weil', when: 1958, fun: true, fame: 3,
    blurb: 'Brooklyn, 1958: 16-year-old Carole Klein takes the subway to Manhattan to sell a song, and soon she and her husband Gerry Goffin are writing hits for other singers. Jessie Mueller won a Tony as Carole.',
    truth: 'Real: King and Goffin wrote hits like “Will You Love Me Tomorrow” and “(You Make Me Feel Like) A Natural Woman” for other artists, then King became a star herself with the album Tapestry (1971). Their friendly rivalry with Barry Mann and Cynthia Weil was real.',
    songs: [
      { t: 'Will You Love Me Tomorrow', yt: 'c_0QCkkO3SU', who: 'Original Broadway Cast (Jessie Mueller)', note: 'Carole writes the song and plays it for her producer, Don Kirshner.',
        ties: 'Recorded by the Shirelles, it became a No. 1 hit in 1961, one of the first by a Black girl group. Teams of young songwriters in New York wrote many of the hits of the early 1960s.' },
      { t: '(You Make Me Feel Like) A Natural Woman', yt: 'TiLkrKLi4kA', who: 'Original Broadway Cast (Jessie Mueller)', note: 'Late in the show, Carole sings one of her most famous songs herself.',
        ties: 'Aretha Franklin made it a hit in 1967. King’s move from behind-the-scenes writer to performer reflected the rise of the singer-songwriter in the 1970s.' }
    ] },

  { show: 'Jersey Boys', yr: 2005, by: 'Bob Gaudio, Bob Crewe, Marshall Brickman, and Rick Elice', when: 1951, fun: true, fame: 4,
    blurb: 'Four working-class guys from New Jersey become Frankie Valli and the Four Seasons. Each band member narrates one “season” of the story, starting on a Belleville street corner in the early 1950s. It won the Tony for Best Musical. The script has strong language; the songs are clean.',
    truth: 'Based on the real band, with input from Valli and Gaudio. Their early brushes with the law and money trouble were real, though the show takes liberties with timing and details.',
    songs: [
      { t: 'Sherry', yt: 'Wmxe6ZjqmJ4', who: 'Original Broadway Cast', note: 'The group records the song that finally makes them stars.',
        ties: '“Sherry” was the Four Seasons’ first No. 1 hit, in 1962. Their tight harmonies grew out of doo-wop, a style young singers practiced on city street corners.' },
      { t: 'December, 1963 (Oh, What a Night)', yt: 'ESBGY8v9-iQ', who: 'Original Broadway Cast (Daniel Reichard and company)', note: 'Bob Gaudio remembers a big night in his life as the band’s songwriter.',
        ties: 'The real song was a hit in 1975 and 1976, when the band had new members. Few early-1960s groups survived the British Invasion, and their comeback is part of the story.' }
    ] },

  { show: 'Ain’t Too Proud', yr: 2019, by: 'Dominique Morisseau (book), songs from the Motown catalog', when: 1960, fun: true, fame: 3,
    blurb: 'The story of the Temptations, narrated by founding member Otis Williams, from Detroit street corners to Motown stardom, through changing members and the turmoil of the 1960s and 1970s.',
    truth: 'Based on Otis Williams’s memoir. The group formed in Detroit in 1960 and signed with Motown in 1961. The members’ struggles with fame, addiction, and Motown’s control over them were real; some events are compressed.',
    songs: [
      { t: 'My Girl', yt: 'fbS99RxPtGY', who: 'Original Broadway Cast', note: 'David Ruffin takes the lead on the group’s breakthrough hit.',
        ties: '“My Girl” reached No. 1 in 1965. Motown’s Detroit hit factory sold Black music to white and Black teenagers alike, crossing lines that segregation had drawn.' },
      { t: 'Ball of Confusion (That’s What the World Is Today)', yt: 'kQRxyXM3kB8', who: 'Original Broadway Cast', note: 'The group turns to protest music as the country is torn apart.',
        ties: 'This 1970 hit lists the problems of its time: war, riots, and segregation. It shows how Motown artists began speaking about politics after Detroit’s 1967 uprising and the Vietnam War.' }
    ] },

  { show: 'The Cher Show', yr: 2018, by: 'Rick Elice (book), songs recorded by Cher', when: 1962, fun: true, fame: 2,
    blurb: 'Three actresses play Cher at different ages, Babe, Lady, and Star, arguing over her life story: meeting Sonny Bono at 16, their TV show, and her comebacks in music and movies. Stephanie J. Block won a Tony.',
    truth: 'Real: Cherilyn Sarkisian met Sonny Bono in 1962, when she was 16, and Sonny & Cher hit No. 1 with “I Got You Babe” in 1965. Their 1970s variety show and Bob Mackie’s costumes were real. The show starts with her childhood; the year here is when she met Sonny.',
    songs: [
      { t: 'I Got You Babe', yt: 'ZTHmLJhxg7o', who: 'Original Broadway Cast (Micaela Diamond, Jarrod Spector)', note: 'Young Cher and Sonny sing their first big hit.',
        ties: 'The song topped the charts in 1965, the year of the British Invasion and the rise of folk rock. Sonny and Cher’s hippie-style look helped bring the counterculture into the mainstream.' },
      { t: 'Believe', yt: 'uG4YvUWxIWw', who: 'Original Broadway Cast', note: 'The three Chers join together in the finale.',
        ties: 'Cher’s 1998 dance hit was famous for its use of Auto-Tune, then a brand-new studio tool. It made her the oldest woman to have a No. 1 single in the U.S. at that time.' }
    ] },

  { show: 'Catch Me If You Can', yr: 2011, by: 'Marc Shaiman, Scott Wittman, and Terrence McNally', when: 1964, fun: true, fame: 3,
    blurb: 'Cornered by the FBI at the Miami airport, teen con man Frank Abagnale Jr. tells his story as a flashy 1960s TV variety show: posing as an airline pilot, a doctor, and a lawyer while Agent Carl Hanratty chases him. Based on the 2002 film.',
    truth: 'Frank Abagnale was real and was convicted of check fraud, but many of his famous stories have been questioned. A 2020 book by researcher Alan C. Logan used records to argue that much of it was exaggerated or invented. Agent Hanratty is a fictional character.',
    songs: [
      { t: 'Live in Living Color', yt: 'B-OfRSAKSbU', who: 'Original Broadway Cast (Aaron Tveit)', note: 'Frank kicks off his life story as the star of his own TV special.',
        ties: 'Color television was spreading into American homes in the 1960s. The show uses the style of 1960s TV to tell a story about image and fooling people.' },
      { t: 'Jet Set', yt: 'ENJmk6l3M_U', who: 'Original Broadway Cast (Aaron Tveit)', note: 'Frank, dressed as an airline pilot, enjoys the glamorous life of air travel.',
        ties: 'In the 1960s jet travel was new and glamorous, and pilots and flight attendants were celebrities of a sort. Weak security of the time made stories like Frank’s seem believable.' }
    ] },

  { show: 'On Your Feet!', yr: 2015, by: 'Alexander Dinelaris (book), songs by Gloria and Emilio Estefan', when: 1975, fun: true, fame: 3,
    blurb: 'Gloria Fajardo, a shy Cuban American teenager in Miami, joins Emilio Estefan’s band and becomes the star of Miami Sound Machine, bringing Latin music to the pop charts, until a terrible accident changes everything.',
    truth: 'Real: Gloria’s family left Cuba after the 1959 revolution. She joined Emilio’s band in 1975, and “Conga” (1985) became a crossover hit. In 1990 their tour bus was hit by a truck in Pennsylvania and Gloria broke her back. The show includes scenes from her childhood.',
    songs: [
      { t: 'Conga', yt: 'ToKC_U4x_f8', who: 'Original Broadway Cast', note: 'The band wins over a crowd that did not expect to dance to Latin music.',
        ties: 'Record labels told the Estefans their sound was too Latin for American radio. “Conga” proved them wrong and helped open the pop charts to Latin artists.' }
    ] },

  /* ---------- Modern America ---------- */
  { show: 'Diana: The Musical', yr: 2021, by: 'David Bryan and Joe DiPietro', when: 1980, fun: true, fame: 2,
    blurb: 'Diana Spencer, 19, is courted by Prince Charles and marries into the royal family, then struggles with the palace and the press. A filmed version was released on Netflix before the Broadway opening in 2021; critics panned it.',
    truth: 'Diana was 19 when her courtship with Charles began in 1980, and they married in 1981 in a wedding watched around the world. Her troubled marriage and the press’s obsession with her were real. The show’s dialogue and private scenes are invented.',
    songs: [
      { t: 'The World Fell in Love', yt: '4ROsr3XQeOg', who: 'Original Broadway Cast (Jeanna de Waal)', note: 'The public falls for the shy new princess as she is pushed into the spotlight.',
        ties: 'The 1981 royal wedding drew a TV audience estimated at 750 million. Diana became one of the most photographed people in the world, an early example of today’s celebrity media culture.' }
    ] },

  { show: '42 Balloons', yr: 2024, by: 'Jack Godfrey', when: 1982, fun: true, fame: 1,
    blurb: 'A truck driver named Larry Walters has dreamed of flying since he was a boy. With his girlfriend, Carol, he ties weather balloons to a lawn chair and takes off over Los Angeles. It premiered at the Lowry in Salford, England, in 2024, and in Chicago in 2025.',
    truth: 'True: on July 2, 1982, Walters rose to about 16,000 feet over San Pedro, California, in a lawn chair lifted by weather balloons, drifting near Los Angeles airport’s airspace. He came down in power lines and was fined by the Federal Aviation Administration. The show also covers the harder years that followed.',
    songs: [
      { t: '1982', yt: 'AxqcN3Zq9TU', who: 'Studio Cast Recording (Charlie McCullagh, Lejaun Sheppard)', note: 'The cast sets the scene in the world of 1982, with an ’80s pop sound.',
        ties: 'The song places the story in early-1980s Southern California. Walters’s flight made headlines worldwide and he became a talk-show guest, including on Late Night with David Letterman.' },
      { t: 'Big Balloon', yt: 'TciVgelc2Bg', who: 'Studio Cast Recording (Charlie McCullagh)', note: 'Larry explains his dream of flying.',
        ties: 'Walters had wanted to be a pilot, but poor eyesight kept him from becoming a military pilot. His homemade flight broke aviation rules, which is why the FAA fined him.' }
    ] },

  { show: 'MJ the Musical', yr: 2022, by: 'Lynn Nottage (book), songs recorded by Michael Jackson', when: 1992, fun: true, fame: 4,
    blurb: 'June 1992: Michael Jackson rehearses for his Dangerous World Tour while a reporter and her cameraman follow him. Flashbacks show his childhood in the Jackson 5, his Motown years, and his albums with Quincy Jones. Myles Frost won a Tony as Jackson.',
    truth: 'The Dangerous World Tour was real and opened in Munich on June 27, 1992. The rehearsal setting is a framing device for flashbacks across his career; the albums, collaborators, and 1984 Pepsi commercial accident shown are real.',
    songs: [
      { t: 'Beat It', yt: 'qJk6sgZPP4c', who: 'Original Broadway Cast (Myles Frost), show’s official channel', note: 'The opening number, staged as a full tour rehearsal.',
        ties: '“Beat It” (1983) was on Thriller, the best-selling album of all time. Thriller’s videos helped break down MTV’s early reluctance to play Black artists.' },
      { t: 'Man in the Mirror', yt: '3AmF9tjvyIk', who: 'Original Broadway Cast', note: 'Michael sings about changing the world by starting with himself.',
        ties: 'The 1988 hit is about making a difference by changing yourself first. Jackson also co-wrote “We Are the World” (1985), a famous example of musicians raising money for famine relief in Africa.' }
    ] },

  { show: 'Kinky Boots', on: ['aphg:7.7'], yr: 2013, by: 'Cyndi Lauper and Harvey Fierstein', when: 1999, fun: true, fame: 4,
    blurb: 'In Northampton, England, Charlie Price inherits his family’s failing shoe factory and saves it by teaming up with Lola, a drag performer, to make sturdy high-heeled boots. It won six Tonys, including Best Musical.',
    truth: 'Inspired by W. J. Brooks, a real family shoe factory in Earls Barton, near Northampton, where owner Steve Pateman tried to save the business by making women’s-style boots for men. A 1999 BBC documentary told his story, which led to the 2005 film. The show gives no exact year; the date here is the documentary. Lola and the Price family are invented.',
    songs: [
      { t: 'Not My Father’s Son', yt: 'd0icHRJmfmM', who: 'Original Broadway Cast (Billy Porter, Stark Sands)', note: 'Lola and Charlie discover they both feel they let their fathers down.',
        ties: 'Many old family factories in England struggled in the 1990s as cheaper shoes came from overseas. Charlie is torn between his father’s way of doing business and saving the factory.' },
      { t: 'Everybody Say Yeah', yt: '-zicQum_cko', who: 'Original Broadway Cast', note: 'The factory gets its new boots ready, and the workers start to believe they can make it.',
        ties: 'The real factory turned to a niche product to compete with cheap imports. It bought time but closed about a year and a half later, a small example of how globalization hit traditional manufacturing.' }
    ] },

  /* ---------- Plays, not musicals (added 2026-12-14). No songs, so each entry has its own ties ("How it connects"). ---------- */
  { show: 'Julius Caesar', yr: 1599, by: 'William Shakespeare', when: -44, play: true, fame: 5,
    blurb: 'Roman senators led by Cassius and Brutus fear that Julius Caesar will make himself king, and they plot to kill him on the Ides of March. Afterward, Mark Antony turns the crowd against the conspirators. First staged at the Globe Theatre in London in 1599.',
    truth: 'Fairly close to the history, which Shakespeare took from Plutarch’s Lives. Caesar really was stabbed to death in the Senate on March 15, 44 BCE, by senators including Brutus and Cassius. Shakespeare squeezes years of events into a few days, and the famous speeches are his own invention.',
    double: 'A play about ancient Rome, it was also about Shakespeare’s own England, where people feared civil war because the aging Queen Elizabeth I had no heir; scholars often read it as a warning about what happens when a ruler falls.',
    ties: 'Caesar’s death did not save the Roman Republic: it led to civil wars and to his heir Octavian becoming Augustus, the first Roman emperor. America’s founders studied this history closely when they designed a republic meant to avoid one-man rule.',
    songs: [] },

  { show: 'The Lion in Winter', yr: 1966, by: 'James Goldman', when: 1183, play: true, fun: true, fame: 3,
    blurb: 'Christmas 1183: King Henry II of England lets his wife, Eleanor of Aquitaine, out of the prison where he keeps her for a holiday at his castle in Chinon, France. Their three sons scheme to be named heir, while the young King Philip of France plays them against each other. It became a 1968 film with Katharine Hepburn.',
    truth: 'The people and the fight over who would inherit the throne are real: Henry’s eldest son had died in 1183, and Henry had kept Eleanor confined since she backed a revolt by their sons. The Christmas gathering and all of the conversations are invented.',
    ties: 'Two of the sons became famous kings: Richard the Lionheart, who led the Third Crusade, and John, who was forced to accept Magna Carta in 1215. Magna Carta’s idea that even a king must follow the law later shaped the colonists’ claims to the rights of Englishmen.',
    songs: [] },

  { show: 'Henry V', yr: 1599, by: 'William Shakespeare', when: 1415, play: true, fame: 4,
    blurb: 'Young King Henry V, once a wild prince, invades France to claim its throne. A narrator called the Chorus asks the audience to imagine the battlefields, and Henry rallies his tired, outnumbered army before the Battle of Agincourt. It has been filmed by Laurence Olivier (1944) and Kenneth Branagh (1989).',
    truth: 'The invasion and the English victory at Agincourt on October 25, 1415, are real, and so is Henry’s marriage to the French princess Catherine. Shakespeare compresses the timeline, invents most of the dialogue, and turns the king into an ideal hero; historians still argue over how badly the English were outnumbered.',
    double: 'Set in 1415, it also spoke to Shakespeare’s audience in 1599, when the Earl of Essex had just led an English army to Ireland; the Chorus even mentions a general returning from Ireland, one of the few times Shakespeare refers to a current event.',
    ties: 'Agincourt was one of the great English victories of the Hundred Years’ War between England and France. Within a few years of Henry’s death, Joan of Arc helped turn the war in France’s favor.',
    songs: [] },

  { show: 'Saint Joan', yr: 1923, by: 'George Bernard Shaw', when: 1429, play: true, fame: 3,
    blurb: 'A confident peasant girl named Joan convinces a French captain, and then the uncrowned King Charles, to let her lead an army against the English. The play follows her rise, her capture, and her trial by church leaders who see her as a threat. It premiered on Broadway in December 1923, before London.',
    truth: 'Shaw drew on the real trial records. Joan really did help lift the siege of Orléans in 1429, was captured in 1430, and was burned at the stake in Rouen in 1431. A later church court cleared her name in 1456, and she was declared a saint in 1920, three years before the play.',
    ties: 'Joan’s story comes from the end of the Hundred Years’ War and shows how religion and politics were tangled together in medieval Europe. Shaw presents her as an early sign of two big forces in later history: nationalism and individual conscience.',
    songs: [] },

  { show: 'Richard III', yr: 1593, by: 'William Shakespeare', when: 1483, play: true, fame: 4,
    blurb: 'Richard, Duke of Gloucester, tells the audience his plan to become king, then lies, flatters, and murders his way to the throne, including his two young nephews, the princes in the Tower. Enemies gather to challenge him at the Battle of Bosworth. First performed around 1593.',
    truth: 'Loose history. Richard really took the throne in 1483 and died at Bosworth in 1485, and his nephews really disappeared, but whether he had them killed is still debated. Shakespeare relied on histories written under the Tudors, the family that overthrew Richard. His skeleton, found under a parking lot in Leicester in 2012, showed a curved spine but not the monster Shakespeare described.',
    double: 'Written under Queen Elizabeth I, granddaughter of the man who defeated Richard, it works as Tudor-friendly history: by making Richard a villain, it makes the Tudor family’s rise look like a rescue.',
    ties: 'Richard’s death at Bosworth ended the Wars of the Roses and started the Tudor dynasty: Henry VII, then Henry VIII and Elizabeth I. That is the England that later sent colonists to America.',
    songs: [] },

  { show: 'A Man for All Seasons', yr: 1961, by: 'Robert Bolt', when: 1529, play: true, fame: 3,
    blurb: 'Sir Thomas More, a respected lawyer and Henry VIII’s Lord Chancellor, will not approve the king’s plan to end his marriage and break with the pope. He tries to stay silent and safe, but Thomas Cromwell and the ambitious young Richard Rich are working against him. It opened in London in 1960 and on Broadway in 1961, then became a 1966 film.',
    truth: 'The main events are real: More resigned in 1532, refused the oath that accepted Henry’s new marriage and break with Rome, and was beheaded in 1535 after Rich testified against him. Bolt’s More is a hero of conscience; historians point out that the real More also strongly supported punishing Protestants as heretics.',
    ties: 'Henry VIII’s break with the pope created the Church of England, part of the Protestant Reformation. Arguments over that church later drove Pilgrims and Puritans to New England.',
    songs: [] },

  { show: 'The Crucible', on: ['apush:2.8'], yr: 1953, by: 'Arthur Miller', when: 1692, play: true, fame: 5,
    blurb: 'In Salem, Massachusetts, a group of girls led by Abigail Williams accuse neighbors of witchcraft, and the panic spreads. Farmer John Proctor, who has his own reasons to doubt Abigail, tries to expose the lies as judges led by Deputy Governor Danforth demand confessions.',
    truth: 'The trials and most of the names are real: in 1692, about 200 people were accused, 19 were hanged, and one man was pressed to death with stones. Miller made changes: the real Abigail was about 11 or 12 and John Proctor about 60, so the romance between them is invented, and several judges are combined into Danforth.',
    double: 'On the surface it is about the Salem witch trials of 1692; Arthur Miller wrote it in 1953 as a comment on McCarthyism, when people were pressured to name names and accusations alone could ruin lives.',
    ties: 'The Salem trials grew out of a tense Puritan community facing war on the frontier, disputes between neighbors, and fear of the Devil. They are still the classic American example of a moral panic.',
    songs: [] },

  { show: 'Amadeus', yr: 1980, by: 'Peter Shaffer', when: 1781, play: true, fun: true, fame: 4,
    blurb: 'In Vienna, the respected court composer Antonio Salieri meets the young genius Wolfgang Amadeus Mozart, who is brilliant but rude and childish. Furious that God gave such talent to such a person, Salieri secretly works against him. The story is told by the old Salieri looking back. It opened in London in 1979 and on Broadway in 1980, and the 1984 film won Best Picture.',
    truth: 'Mozart, Salieri, Mozart’s wife Constanze, and Emperor Joseph II were real, and Mozart moved to Vienna in 1781. The bitter rivalry is mostly invented. The rumor that Salieri poisoned Mozart, who died in 1791, spread in the 1820s, but there is no evidence for it, and Salieri was a respected teacher of Beethoven, Schubert, and Liszt.',
    ties: 'Vienna in the 1780s was a center of the Enlightenment and of classical music, and composers depended on rich patrons such as the emperor. Mozart was one of the first composers to try to make a living as a freelancer instead of as a court servant.',
    songs: [] },

  { show: 'The Madness of George III', yr: 1991, by: 'Alan Bennett', when: 1788, play: true, fun: true, fame: 2,
    blurb: 'In 1788, King George III of Britain begins acting strangely: talking without stopping, losing his temper, and confusing those around him. His doctors argue over harsh treatments while his son, the Prince of Wales, and his allies push to rule in his place. It premiered at the National Theatre in London in 1991 and became the 1994 film The Madness of King George.',
    truth: 'Real: the king’s illness in 1788 and 1789 set off the Regency Crisis, a fight in Parliament over whether the Prince of Wales should rule for him, and Dr. Francis Willis was the doctor brought in to treat him. The cause is still debated; the play suggested the blood disease porphyria, but many historians now think a mental illness is more likely.',
    ties: 'This is the same King George the American colonists had just fought. In the same year Britain worried about a king who could not rule, Americans were ratifying a Constitution with an elected president and a peaceful way to replace one.',
    songs: [] },

  { show: 'Abe Lincoln in Illinois', on: ['apush:5.6'], yr: 1938, by: 'Robert E. Sherwood', when: 1858, play: true, fame: 1,
    blurb: 'The play follows Abraham Lincoln from a shy young man in New Salem in the 1830s to a lawyer in Springfield, and then into the 1858 Senate race against Stephen Douglas, where he speaks out against the spread of slavery. Raymond Massey starred on Broadway in 1938, and the play won the Pulitzer Prize.',
    truth: 'The big events are real: New Salem, Springfield, his marriage to Mary Todd, the 1858 debates, and his 1861 farewell to Springfield. Sherwood invents private scenes and dialogue and adds some legends, like the romance with Ann Rutledge, that historians doubt. The play covers 1831 to 1861; the year here is the debate scene.',
    ties: 'In the 1858 Lincoln–Douglas debates, Lincoln argued that slavery was wrong and must not spread into the territories. He lost the Senate race but became a national figure and won the presidency two years later.',
    songs: [] },

  { show: 'The Elephant Man', yr: 1979, by: 'Bernard Pomerance', when: 1884, play: true, fun: true, fame: 4,
    blurb: 'In London, the young surgeon Frederick Treves finds John Merrick, a man with severe physical deformities, being shown for money in a sideshow. Treves brings him to live at the London Hospital, where Merrick turns out to be thoughtful and artistic, and high society starts visiting him. Traditionally the actor uses no makeup and shows Merrick’s body through posture alone.',
    truth: 'Based on the real Joseph Merrick (Treves wrote “John” in his memoir), who lived at the London Hospital from 1886 until his death in 1890 and was visited by famous people. The play premiered in London in 1977 and won the Tony Award for Best Play in 1979. It is not based on the 1980 film of the same name.',
    ties: 'Victorian “freak shows” made money by displaying people with disabilities and differences as entertainment. Merrick’s story is often used to talk about how society treats people with disabilities, a theme that leads to the disability rights movement.',
    songs: [] },

  { show: 'The Miracle Worker', yr: 1959, by: 'William Gibson', when: 1887, play: true, fun: true, fame: 4,
    blurb: 'In Tuscumbia, Alabama, the Keller family hires Annie Sullivan, a stubborn 20-year-old teacher from Boston, to work with their daughter Helen, who is deaf and blind and has never been taught to communicate. Helen’s parents spoil her, and Annie has to fight them as well as Helen. Anne Bancroft and Patty Duke starred on Broadway and in the 1962 film.',
    truth: 'True to the history. Anne Sullivan, who was partly blind herself and trained at the Perkins Institution in Boston, arrived in March 1887. Within about a month, Helen connected the word “water,” spelled into her hand, with the water itself. The play is based on Helen Keller’s own autobiography.',
    ties: 'Helen Keller went on to graduate from Radcliffe College and became a famous writer and activist for people with disabilities, women’s suffrage, and workers’ rights. Her education helped change how Americans thought about what people with disabilities could do.',
    songs: [] },

  { show: 'The Great White Hope', yr: 1968, by: 'Howard Sackler', when: 1910, play: true, fame: 2,
    blurb: 'Jack Jefferson, a Black boxer, becomes heavyweight champion of the world, and white America searches for a “great white hope” to beat him. His relationship with a white woman, Eleanor, brings government persecution that drives him out of the country. James Earl Jones starred, and it won the Pulitzer Prize and the Tony Award for Best Play.',
    truth: 'Based on the real Jack Johnson, with names changed. Johnson became the first Black heavyweight champion in 1908 and beat the former champion Jim Jeffries in 1910, which set off white mob attacks in many cities. He was convicted in 1913 under the Mann Act by an all-white jury, fled abroad, and was pardoned after his death, in 2018. Eleanor is a fictional character based on his real partners.',
    double: 'Set in Jack Johnson’s time, it opened in 1967, the year boxing champion Muhammad Ali was stripped of his title for refusing the draft, and critics immediately drew the parallel between two Black champions punished by the government.',
    ties: 'Johnson’s fame and refusal to “know his place” challenged Jim Crow America. The violence after his 1910 win shows how sports became a battleground over race in the early 1900s.',
    songs: [] },

  { show: 'Inherit the Wind', on: ['apush:7.8'], yr: 1955, by: 'Jerome Lawrence and Robert E. Lee', when: 1925, play: true, fame: 4,
    blurb: 'In a small Southern town, science teacher Bertram Cates is arrested for teaching evolution. Famous politician Matthew Harrison Brady comes to prosecute, famous lawyer Henry Drummond comes to defend, and a sharp-tongued reporter, E. K. Hornbeck, covers the circus. It opened on Broadway in 1955 and became a 1960 film.',
    truth: 'Based on the 1925 Scopes trial in Dayton, Tennessee, with all the names changed: Cates is John Scopes, Brady is William Jennings Bryan, Drummond is Clarence Darrow, and Hornbeck is H. L. Mencken. The authors said openly that it was not history. Scopes was convicted and fined $100, a verdict later overturned on a technicality.',
    double: 'On the surface it is about the 1925 Scopes trial; the authors wrote it in 1955 as a defense of freedom of thought during the McCarthy era, and said so.',
    ties: 'The Scopes trial was one of the great clashes of the 1920s between religious fundamentalism and modern science, and one of the first trials broadcast live on radio.',
    songs: [] },

  { show: 'Sunrise at Campobello', yr: 1958, by: 'Dore Schary', when: 1921, play: true, fun: true, fame: 2,
    blurb: 'In August 1921, rising politician Franklin D. Roosevelt is struck by polio at his family’s summer home on Campobello Island in Canada and loses the use of his legs. With his wife, Eleanor, and his adviser Louis Howe, he fights to rebuild his strength and his political career, while his mother wants him to retire. Ralph Bellamy starred, and it won the Tony Award for Best Play.',
    truth: 'True to the history. Roosevelt was 39 when he became paralyzed on Campobello in 1921, and the play follows him to the 1924 Democratic convention. Doctors at the time said polio; some modern researchers think it may have been Guillain-Barré syndrome. As president, he usually hid how much he depended on a wheelchair.',
    ties: 'The illness changed FDR and pushed Eleanor Roosevelt into public life, where she became his eyes and ears. Eleven years later he was elected president and launched the New Deal.',
    songs: [] },

  { show: 'Copenhagen', yr: 2000, by: 'Michael Frayn', when: 1941, play: true, fun: true, fame: 2,
    blurb: 'After their deaths, the physicists Niels Bohr and Werner Heisenberg and Bohr’s wife, Margrethe, meet again to figure out what really happened in 1941, when Heisenberg, now working for Nazi Germany, visited Bohr in German-occupied Copenhagen. They replay the visit again and again, each time differently. It opened in London in 1998 and won the Tony Award for Best Play in 2000.',
    truth: 'The 1941 visit was real, and no one knows exactly what was said; Heisenberg and Bohr later remembered it differently. Bohr, whose mother was Jewish, escaped occupied Denmark in 1943 and later worked as a consultant to the Manhattan Project.',
    ties: 'Both sides in World War II knew that splitting the atom could make a bomb. Heisenberg led part of Germany’s nuclear research, which never built one, while the United States built the atomic bombs used on Hiroshima and Nagasaki.',
    songs: [] },

  { show: 'The Diary of Anne Frank', on: ['apush:7.13'], yr: 1955, by: 'Frances Goodrich and Albert Hackett', when: 1942, play: true, fame: 4,
    blurb: 'In Nazi-occupied Amsterdam, 13-year-old Anne Frank, her family, and four other Jewish people hide in a secret annex behind her father’s business. Anne writes in her diary about fear, hope, arguments, and growing up while helpers bring food and the war goes on outside. It won the Pulitzer Prize and the Tony Award for Best Play.',
    truth: 'Based on Anne’s real diary. The family went into hiding in July 1942 and was discovered in August 1944. Anne died at the Bergen-Belsen concentration camp in early 1945; her father, Otto, was the only one of the eight to survive, and he published her diary. The 1955 play was criticized for downplaying her Jewish identity; Wendy Kesselman’s 1997 revision restored more of it.',
    ties: 'Anne was one of about six million Jews murdered by Nazi Germany in the Holocaust. Her diary is one of the most-read first-hand accounts of the Holocaust, and her family had tried and failed to get visas to the United States.',
    songs: [] },

  { show: 'The Crucible', on: ['apush:8.3'], yr: 1953, by: 'Arthur Miller', when: 1953, play: true, fame: 5,
    blurb: 'The Crucible is set in Salem in 1692, but Arthur Miller wrote it during the Red Scare. When it opened on Broadway in January 1953, audiences saw the witch trials, where the accused could save themselves only by naming others, as a picture of the anticommunist hearings of their own day.',
    truth: 'Miller said the hearings inspired the play. In 1956 he was called before the House Un-American Activities Committee and refused to name people he had seen at meetings; he was convicted of contempt of Congress, and the conviction was overturned in 1958. His friend, the director Elia Kazan, had named names in 1952.',
    double: 'On the surface it is about the Salem witch trials of 1692; Arthur Miller wrote it in 1953 as a comment on McCarthyism, when people were pressured to name names and accusations alone could ruin lives.',
    ties: 'During the Red Scare, Senator Joseph McCarthy and the House Un-American Activities Committee accused people of being communists, often with little evidence. Many lost their jobs or were blacklisted, and “witch hunt” became the common word for it.',
    songs: [] },

  { show: 'Thurgood', on: ['apush:8.6', 'apgov:3.11'], yr: 2008, by: 'George Stevens Jr.', when: 1954, play: true, fame: 2,
    blurb: 'A one-man play: an older Thurgood Marshall talks to the audience about his life, from growing up in Baltimore and being turned away from the University of Maryland’s law school to his work as the NAACP’s lead lawyer and his appointment to the Supreme Court. Laurence Fishburne starred on Broadway in 2008.',
    truth: 'True to Marshall’s life, told in his voice with invented wording. He argued Brown v. Board of Education before the Supreme Court and won in 1954, and in 1967 he became the first African American justice. The play covers his whole life; the year here is Brown, the case at its center.',
    ties: 'Marshall and the NAACP Legal Defense Fund attacked segregation case by case in the courts, building toward Brown v. Board of Education, which ruled that separate schools for Black and white students were unconstitutional.',
    songs: [] },

  { show: 'A Raisin in the Sun', on: ['apush:8.4'], yr: 1959, by: 'Lorraine Hansberry', when: 1959, play: true, fame: 5,
    blurb: 'On Chicago’s South Side, the Younger family shares a cramped apartment and waits for a life-insurance check. Lena, the mother, wants a house; her son Walter Lee wants to invest in a business; her daughter Beneatha wants to become a doctor. The house Lena chooses is in Clybourne Park, an all-white neighborhood. It was the first play by a Black woman produced on Broadway.',
    truth: 'The Youngers are fictional, but the story is grounded in Hansberry’s own family. In 1937 her father bought a house in a white Chicago neighborhood covered by a racially restrictive covenant; white neighbors sued, and an angry white mob gathered outside. The case, Hansberry v. Lee, reached the Supreme Court, which ruled for the Hansberrys in 1940. Hansberry did not give an exact year, only a time after World War II, so the year here is its 1959 opening.',
    ties: 'After World War II, federal loans helped millions of white families buy homes, while redlining, restrictive covenants, and threats kept Black families out of many neighborhoods. The play shows what that meant for one family.',
    songs: [] },

  { show: 'All the Way', on: ['apush:8.10', 'apgov:3.11'], yr: 2014, by: 'Robert Schenkkan', when: 1963, play: true, fame: 2,
    blurb: 'After President Kennedy is killed in November 1963, Lyndon B. Johnson suddenly becomes president and has less than a year before the next election. He bargains, flatters, and threatens to pass a civil rights bill, while Dr. Martin Luther King Jr. and other leaders push him and Southern senators fight him. Bryan Cranston won a Tony for playing Johnson. Expect strong language.',
    truth: 'True to the history, with invented private conversations. Johnson signed the Civil Rights Act on July 2, 1964, after a record-long filibuster in the Senate, and won the 1964 election in a landslide. The play also shows Freedom Summer and the Mississippi Freedom Democratic Party’s challenge at the 1964 convention.',
    ties: 'The Civil Rights Act of 1964 banned segregation in public places and discrimination in jobs. The play shows the politics behind it: a president using every tool he had and a movement pushing him to go further.',
    songs: [] },

  { show: 'The Mountaintop', on: ['apush:8.10'], yr: 2011, by: 'Katori Hall', when: 1968, play: true, fame: 3,
    blurb: 'April 3, 1968: Dr. Martin Luther King Jr. returns to Room 306 of the Lorraine Motel in Memphis after giving a speech. Tired and worried, he orders coffee, and a bold young motel maid named Camae brings it. Their long conversation turns to his fears, his family, and the future of the movement. It opened in London in 2009 and on Broadway in 2011. Expect some strong language.',
    truth: 'King really was in Memphis to support striking Black sanitation workers, and he gave his last speech at Mason Temple that night. He was shot on the motel balcony the next evening. Camae and the whole conversation are invented, and the play shows King as a tired, very human man rather than a statue.',
    ties: 'King’s last campaign was about economic justice: the Memphis sanitation strike and the Poor People’s Campaign. His assassination led to riots in many cities, and Congress passed the Fair Housing Act a week later.',
    songs: [] },

  { show: 'The Trial of the Catonsville Nine', on: ['apush:8.8'], yr: 1971, by: 'Daniel Berrigan', when: 1968, play: true, fame: 1,
    blurb: 'Nine Catholic activists, including the priests Daniel and Philip Berrigan, stand trial in a federal court in Baltimore for taking draft records from a draft board office and burning them in protest of the Vietnam War. Each defendant explains to the court why they did it. It played Off-Broadway and then on Broadway in 1971.',
    truth: 'Very close to the history: Daniel Berrigan, one of the defendants, wrote it from the real trial record. On May 17, 1968, the nine burned draft files with homemade napalm in the parking lot of the draft board in Catonsville, Maryland. They were convicted that October.',
    ties: 'The antiwar movement used teach-ins, marches, draft card burning, and civil disobedience. The Catonsville Nine inspired many similar raids on draft boards and raised hard questions about breaking the law to protest a war.',
    songs: [] },

  { show: 'Frost/Nixon', on: ['apush:8.14', 'apgov:2.5'], yr: 2007, by: 'Peter Morgan', when: 1977, play: true, fun: true, fame: 3,
    blurb: 'In 1977, British talk-show host David Frost risks his own money to land a series of TV interviews with former President Richard Nixon, who resigned over Watergate. Nixon plans to use the interviews to rescue his reputation, and Frost’s team fears their host is no match for him. Frank Langella won a Tony as Nixon, and it became a 2008 film.',
    truth: 'The interviews were real: taped in the spring of 1977 and watched by about 45 million Americans. Nixon was paid $600,000 plus a share of the profits. The play compresses hours of taping, and some scenes are invented, including a late-night phone call from Nixon to Frost.',
    ties: 'Nixon resigned in 1974 rather than face impeachment, and President Ford pardoned him, so he never stood trial. For many Americans, the Frost interviews were the closest thing to hearing Nixon answer for Watergate.',
    songs: [] },

  { show: 'Twilight: Los Angeles, 1992', yr: 1994, by: 'Anna Deavere Smith', when: 1992, play: true, fame: 2,
    blurb: 'A documentary play about the 1992 Los Angeles uprising. Anna Deavere Smith interviewed hundreds of people, from residents and store owners to police, politicians, and she performs dozens of them herself, using their own words. It played in Los Angeles in 1993 and on Broadway in 1994.',
    truth: 'Everything comes from real interviews. In April 1992, a jury acquitted four Los Angeles police officers who had been videotaped beating Rodney King, a Black motorist. Days of unrest followed: more than 60 people died, thousands were hurt, and many Korean American-owned businesses were destroyed. The play includes painful subjects and some strong language.',
    ties: 'The uprising grew out of long-standing anger over police treatment of Black residents, poverty, and tension between communities in Los Angeles. The play shows how differently people living in the same city experienced the same events.',
    songs: [] },

  { show: 'Oslo', yr: 2017, by: 'J. T. Rogers', when: 1993, play: true, fame: 2,
    blurb: 'Norwegian diplomats Mona Juul and her husband, Terje Rød-Larsen, secretly bring Israeli and Palestinian negotiators together in Norway, away from the official peace talks. Over months of meetings, meals, and arguments, the two sides try to find a deal. It opened Off-Broadway in 2016, moved to Broadway in 2017, and won the Tony Award for Best Play.',
    truth: 'The secret talks and the main people are real, and they led to the Oslo Accords, signed at the White House in September 1993 by Israeli Prime Minister Yitzhak Rabin and PLO Chairman Yasser Arafat. Rogers based it on interviews with Juul and Larsen but wrote the dialogue himself.',
    ties: 'The Oslo Accords created the Palestinian Authority and were meant to lead to a final peace agreement, but the conflict continued. The play is a look at how diplomacy works when people from enemy sides finally sit down together.',
    songs: [] },

  { show: 'The Laramie Project', yr: 2000, by: 'Moisés Kaufman and the members of Tectonic Theater Project', when: 1998, play: true, fame: 4,
    blurb: 'After Matthew Shepard, a gay college student, is beaten and left tied to a fence outside Laramie, Wyoming, a New York theater company travels to the town. Actors play the residents they interviewed, from friends and police officers to ministers and students, as the town wrestles with what happened. It premiered in Denver and Off-Broadway in 2000 and is one of the most performed plays in American high schools.',
    truth: 'Everything comes from real interviews and public records. Shepard was attacked in October 1998 and died in a hospital six days later. Two men were convicted. His parents, Judy and Dennis Shepard, became advocates, and in 2009 Congress passed the Matthew Shepard and James Byrd Jr. Hate Crimes Prevention Act.',
    ties: 'Shepard’s death became a turning point in the national debate over hate crimes and LGBTQ rights. The 2009 federal law named for him and James Byrd Jr., a Black man murdered in Texas in 1998, expanded hate crime protections.',
    songs: [] },

  /* ---------- More musicals (added 2026-12-14, Colleen's decisions): true stories she chose to include, and era songs from fictional stories (fiction: true) ---------- */
  { show: 'Aida (Elton John and Tim Rice)', yr: 2000, by: 'Elton John, Tim Rice, Linda Woolverton, Robert Falls, and David Henry Hwang', when: -1500, fiction: true, fame: 4,
    blurb: 'Based on Verdi’s opera, this pop musical follows Aida, a Nubian princess captured and enslaved by Egypt, who falls in love with the Egyptian captain Radames. Only its song about the captured Nubians is listed here, because that part reflects real history.',
    truth: 'The characters are invented (the story was written in the 1800s for Verdi’s 1871 opera). The era detail is real: Egypt and Nubia (the kingdom of Kush, in what is now Sudan) fought for centuries, Egypt conquered Nubia around 1500 BCE and took captives, and later Nubian kings ruled Egypt as its 25th Dynasty.',
    songs: [
      { t: 'The Gods Love Nubia', yt: 'TU9d8KX7fFg', who: 'Original Broadway Cast (Heather Headley)', note: 'At the end of Act One, Aida, now accepting that she is their princess, leads her captured people in a song of hope for their homeland.',
        ties: 'Ancient Egypt took Nubian prisoners as forced laborers, but Nubia was a rich, powerful civilization of its own, known for gold, archers, and more pyramids than Egypt. It later conquered Egypt for about a century.' }
    ] },

  { show: 'Jesus Christ Superstar', yr: 1971, by: 'Andrew Lloyd Webber and Tim Rice', when: 30, fame: 5,
    blurb: 'A rock opera about the last week of Jesus’s life, told largely through the eyes of Judas, who worries that Jesus’s growing fame will bring down the Roman authorities on everyone. It began as a 1970 concept album and opened on Broadway in 1971.',
    truth: 'The story comes from the Gospels, religious texts, not from Roman records. Historians agree that Jesus of Nazareth was a real Jewish teacher crucified under the Roman governor Pontius Pilate around 30 to 33 CE. In 1971, Jewish organizations criticized the show’s portrayal of the Jewish priests as responsible for his death, and some Christian groups protested it as disrespectful.',
    double: 'A story from about 30 CE, it treats Jesus like a modern pop celebrity mobbed by fans, which critics in 1970 and 1971 read as a comment on rock-star fame and on the young “Jesus Movement” of the time.',
    songs: [
      { t: 'Superstar', yt: 'SKicGSYSwKY', who: 'Murray Head (1970 concept album; official video on the composer’s channel)', note: 'Near the end of the story, Judas asks Jesus who he really is and why he came when and where he did.',
        ties: 'Crucifixion was a Roman punishment used against rebels and enslaved people. Judea was a Roman province, and its leaders were under pressure to keep order during crowded festivals like Passover.' }
    ] },

  { show: 'Amazing Grace', on: ['apush:2.4'], yr: 2015, by: 'Christopher Smith and Arthur Giron', when: 1744, fame: 2,
    blurb: 'Young John Newton, the rebellious son of an English ship captain, is forced into the Royal Navy, works in the slave trade off West Africa, and is himself held captive there. A storm at sea starts to change him. Mary Catlett, the woman he loves, takes a stand against slavery. It played on Broadway in 2015.',
    truth: 'Newton was real: he was pressed into the navy in 1744, held captive in Sierra Leone, and felt a religious conversion during a storm in 1748. But he kept working as a slave-ship captain until 1754. Years later he wrote the hymn “Amazing Grace” (published 1779) and in 1788 published a pamphlet against the slave trade. Some reviewers criticized the musical for centering a slave trader’s redemption; his servant Thomas is invented.',
    songs: [
      { t: 'Amazing Grace', yt: '4SPM-kqi6Ng', who: 'Original Broadway Cast (Josh Young)', note: 'The finale, built around Newton’s famous hymn.',
        ties: 'Britain was a leading slave-trading nation in the 1700s, carrying millions of Africans across the Atlantic. Newton’s later testimony about what he saw helped the movement that ended Britain’s slave trade in 1807.' }
    ] },

  { show: 'The Scarlet Pimpernel', yr: 1997, by: 'Frank Wildhorn and Nan Knighton', when: 1794, fiction: true, fame: 3,
    blurb: 'During the French Revolution’s Reign of Terror, an English nobleman pretends to be a silly fop while secretly rescuing French aristocrats from the guillotine. Only its song about the Terror is listed here, because that part reflects real history.',
    truth: 'Sir Percy Blakeney is invented, from Baroness Orczy’s 1905 novel. The era detail is real: during the Reign of Terror, in 1793 and 1794, revolutionary courts sent thousands of people to the guillotine, and some aristocrats did escape to Britain.',
    songs: [
      { t: 'Madame Guillotine', yt: 'MYR6qmRq6aM', who: 'Original Broadway Cast', note: 'The people of Paris celebrate the guillotine as the hero of the Revolution.',
        ties: 'About 17,000 people were officially executed during the Terror, and many more died in prison. Executions were public events in Paris, which is why the song treats the guillotine like a celebrity.' }
    ] },

  { show: 'Candide', yr: 1956, by: 'Leonard Bernstein, Lillian Hellman, and Richard Wilbur', when: 1755, fiction: true, fame: 3,
    blurb: 'Based on Voltaire’s 1759 satire: young Candide is taught that this is the best of all possible worlds, then suffers wars, an earthquake, and the Inquisition around the globe. Only its song about Enlightenment optimism is listed here, because that part reflects real history.',
    truth: 'Candide and his friends are invented. The era detail is real: Voltaire wrote the book after the 1755 Lisbon earthquake killed tens of thousands of people, to mock the philosopher Leibniz’s idea that everything happens for the best, and the Inquisition’s public punishments in Portugal were real.',
    double: 'On the surface it is Voltaire’s satire of the 1700s; the 1956 Broadway version, with a book by blacklisted writer Lillian Hellman, was also an attack on McCarthyism, especially in its Inquisition scene.',
    songs: [
      { t: 'The Best of All Possible Worlds', yt: '5DTl7x-uHZw', who: 'Original Broadway Cast (Max Adrian)', note: 'Dr. Pangloss teaches his students that everything happens for a reason and nothing could be better.',
        ties: 'Voltaire was one of the leading writers of the Enlightenment, which questioned tradition and religious authority. His mockery of blind optimism made Candide one of the most famous books of the 1700s.' }
    ] },

  { show: 'The Great Gatsby', yr: 2024, by: 'Jason Howland, Nathan Tysen, and Kait Kerrigan', when: 1922, fiction: true, fame: 4,
    blurb: 'Based on F. Scott Fitzgerald’s novel: on Long Island in the summer of 1922, the mysterious millionaire Jay Gatsby throws huge parties in hopes of winning back Daisy Buchanan. Only its song about Jazz Age money is listed here, because that part reflects real history.',
    truth: 'Gatsby, Daisy, and Nick are invented. The era detail is real: the early 1920s brought a boom in stocks, cars, and consumer goods, new fortunes (some made from bootlegging during Prohibition), and tension between “old money” families and the newly rich.',
    songs: [
      { t: 'New Money', yt: 'LJTUckGi9JQ', who: 'Original Broadway Cast (Samantha Pauly), show’s official channel', note: 'Jordan Baker and the partygoers celebrate the wild spending of the newly rich.',
        ties: 'In the 1920s, buying on credit and playing the stock market made many people feel rich. Fitzgerald’s novel showed the emptiness behind the glitter, and the boom ended in the 1929 crash.' }
    ] },

  { show: 'Dreamgirls', yr: 1981, by: 'Henry Krieger and Tom Eyen', when: 1962, fiction: true, fame: 4,
    blurb: 'Three young singers from Chicago, the Dreamettes, are discovered at a talent show and rise to fame under an ambitious manager who will do anything to cross over to white audiences. Only its song about the 1960s record business is listed here, because that part reflects real history.',
    truth: 'The Dreams and their manager are invented, though the story loosely echoes the Supremes and Motown. The era detail is real: Black artists’ songs were often re-recorded by white singers who got more radio play, and in 1959 and 1960 Congress investigated “payola,” record companies paying DJs to play their records.',
    songs: [
      { t: 'Cadillac Car', yt: 'PubGvxcT10c', who: 'Original Broadway Cast', note: 'The singers record a new song about a Cadillac, and their manager pays DJs to play it, only to see it copied by a white group.',
        ties: 'In the 1950s, white singers like Pat Boone had big hits with cleaned-up covers of songs by Black artists such as Little Richard and Fats Domino. It is one reason Black musicians fought for control of their own music.' }
    ] },

  { show: 'Motown: The Musical', yr: 2013, by: 'Berry Gordy (book), songs from the Motown catalog', when: 1959, fame: 4,
    blurb: 'Berry Gordy, founder of Motown Records, looks back on how he started a small Detroit label and turned the Supremes, Smokey Robinson, Marvin Gaye, Stevie Wonder, and the Jackson 5 into stars. It is framed by a 1983 TV special celebrating Motown’s 25th anniversary.',
    truth: 'Based on Gordy’s own memoir, and he wrote the book. Motown’s founding in Detroit in 1959 with an $800 family loan, its hit-making system, and its stars are real. Some critics said the show tells Gordy’s side of the story and moves too quickly through dozens of hits to go deep.',
    songs: [
      { t: 'War / What’s Going On', yt: 'v5Xn37vKPow', who: 'Original Broadway Cast (Bryan Terrell Clark as Marvin Gaye)', note: 'Marvin Gaye pushes to record a protest song about the war and the troubles at home, against Motown’s wish to stay away from politics.',
        ties: 'Gaye’s 1971 album What’s Going On was inspired in part by his brother’s letters from Vietnam. It showed that soul music could speak about war, poverty, and racism.' }
    ] },

  { show: 'Here Lies Love', yr: 2023, by: 'David Byrne and Fatboy Slim', when: 1972, fame: 3,
    blurb: 'A disco musical about Imelda Marcos, from a poor girl in the Philippines to First Lady beside President Ferdinand Marcos, and the opposition leader Ninoy Aquino who challenges them. The audience stands and moves around the dance floor. It opened Off-Broadway in 2013 and on Broadway in 2023 with the first all-Filipino cast in Broadway history.',
    truth: 'The people and events are real: Marcos declared martial law in September 1972 under Proclamation 1081, Aquino was jailed and later assassinated in 1983, and the People Power Revolution drove the Marcoses from power in 1986. Some Filipino Americans criticized the show for making the regime look glamorous; others praised it for teaching the history. The show covers her life from childhood; the year here is martial law.',
    songs: [
      { t: 'Order 1081', yt: 'McBKmLHquKg', who: 'Original Cast Recording (2013)', note: 'A song about the declaration of martial law and what it meant for ordinary Filipinos.',
        ties: 'Under martial law, thousands of people were jailed and many were tortured or killed, while the Marcoses stayed close to the United States during the Cold War. Their fall in 1986 was a famous example of a peaceful mass uprising.' }
    ] },

  /* ---------- Double meanings: a second entry at the era a show was really commenting on (added 2026-12-14) ---------- */
  { show: 'Inherit the Wind', on: ['apush:8.3'], yr: 1955, by: 'Jerome Lawrence and Robert E. Lee', when: 1955, play: true, fame: 4,
    blurb: 'Inherit the Wind is set at a 1920s trial over teaching evolution, but it opened on Broadway in 1955, at the end of the McCarthy era. Its hero is a lawyer defending a teacher’s right to think and teach freely, and audiences in 1955 heard the play as a warning about the fear of ideas in their own time.',
    truth: 'Lawrence and Lee said they used the Scopes trial to write about McCarthyism and freedom of thought. The play was written in 1950 but waited years for a producer; it premiered in Dallas in January 1955 and on Broadway that April.',
    double: 'On the surface it is about the 1925 Scopes trial; the authors wrote it in 1955 as a defense of freedom of thought during the McCarthy era, and said so.',
    ties: 'In the early 1950s, teachers, writers, and government workers were investigated and fired over their beliefs or associations. The Senate censured Senator McCarthy in December 1954, just before the play opened.',
    songs: [] },

  { show: 'Candide', on: ['apush:8.3'], yr: 1956, by: 'Leonard Bernstein, Lillian Hellman, and Richard Wilbur', when: 1956, fiction: true, fame: 3,
    blurb: 'Candide is Voltaire’s 1759 satire, but the 1956 Broadway version was written by Lillian Hellman, who had been blacklisted after refusing to name names before the House Un-American Activities Committee in 1952. Its scene of the Inquisition putting people on public trial was meant to remind audiences of the hearings of the 1950s.',
    truth: 'Hellman and Bernstein both wanted the show to attack McCarthyism, and Hellman’s 1952 letter to the committee, saying she would not change her conscience to fit the fashions of the time, became famous. The original production closed after two months, but its score became a classic.',
    double: 'On the surface it is Voltaire’s satire of the 1700s; the 1956 Broadway version, with a book by blacklisted writer Lillian Hellman, was also an attack on McCarthyism, especially in its Inquisition scene.',
    ties: 'During the Red Scare, Hollywood and Broadway writers were called before Congress and asked to name others; those who refused could be blacklisted and unable to work. Candide used an old satire to talk back.',
    songs: [] },

  { show: 'Camelot', yr: 1960, by: 'Alan Jay Lerner and Frederick Loewe', when: 1963, fame: 4,
    blurb: 'A week after President Kennedy was assassinated in November 1963, Jacqueline Kennedy told Life magazine that he loved listening to the Camelot cast album at night, especially the end of the title song. She compared his presidency to Arthur’s court, and the name stuck.',
    truth: 'Real: the interview with journalist Theodore White appeared in Life in December 1963. Historians point out that the “Camelot” image was created after Kennedy’s death and makes his presidency look more perfect than it was. The musical was not written about Kennedy.',
    double: 'A legend about a king who dreams of a just kingdom, it became an echo of the Kennedy years after Jacqueline Kennedy told Life magazine in 1963 that the President loved the show; his time in office has been called “Camelot” ever since.',
    songs: [
      { t: 'Camelot', yt: 'jihycjN0VjU', who: 'Original Broadway Cast (Richard Burton)', note: 'Arthur describes his perfect kingdom; the song’s closing lines are the ones Jacqueline Kennedy said the President loved.',
        ties: 'Kennedy’s youth, style, and sudden death made his short presidency feel like a lost golden age to many Americans, and the Camelot image shaped how he was remembered.' }
    ] },

  { show: 'The Great White Hope', yr: 1968, by: 'Howard Sackler', when: 1967, play: true, fame: 2,
    blurb: 'The Great White Hope tells the story of boxer Jack Johnson in the 1910s, but it premiered at Arena Stage in Washington, D.C., in December 1967. That spring, heavyweight champion Muhammad Ali had been stripped of his title for refusing to be drafted, and audiences saw two Black champions punished by the government.',
    truth: 'Ali refused induction into the Army in April 1967, citing his religious beliefs as a Muslim minister and his opposition to the Vietnam War. He was convicted and banned from boxing, and the Supreme Court overturned his conviction in 1971. Critics noted the parallel right away.',
    double: 'Set in Jack Johnson’s time, it opened in 1967, the year boxing champion Muhammad Ali was stripped of his title for refusing the draft, and critics immediately drew the parallel between two Black champions punished by the government.',
    ties: 'Ali’s refusal made him a symbol of the antiwar and Black freedom movements. Like Johnson before him, he was punished for refusing to act the way white America expected.',
    songs: [] },

  { show: '1776', yr: 1969, by: 'Sherman Edwards and Peter Stone', when: 1969, fame: 4,
    blurb: '1776 is about the Continental Congress, but it opened on Broadway in March 1969, during the Vietnam War. Audiences heard its arguments about dissent, patriotism, and what a country stands for as arguments about their own time.',
    truth: 'Real: President Nixon invited the cast to perform at the White House in 1970, and for the 1972 film, producer Jack Warner cut the song about conservative “considerate men” after Nixon asked him to. The song was restored in later releases of the film.',
    double: 'A musical about declaring independence in 1776, it opened in 1969 amid Vietnam-era fights over dissent and patriotism, and a song mocking cautious conservatives was cut from the 1972 film at President Nixon’s request.',
    songs: [
      { t: 'Cool, Cool, Considerate Men', yt: 'ydAYWAQtqeo', who: 'Original Broadway Cast', note: 'The conservative delegates, led by John Dickinson, dance a stiff minuet about protecting property and avoiding change.',
        ties: 'In 1969, Nixon spoke of a “silent majority” that opposed the antiwar protests. A song poking fun at men who resist change felt pointed enough that the President wanted it out of the movie.' }
    ] },

  { show: 'Pippin', yr: 1972, by: 'Stephen Schwartz and Roger O. Hirson', when: 1972, fame: 4,
    blurb: 'Pippin is set in Charlemagne’s empire, but it opened on Broadway in October 1972, as the Vietnam War dragged on. A young man searching for meaning, who goes to war and finds it ugly, spoke directly to the college students of the time; Stephen Schwartz began writing it as a student himself.',
    truth: 'Critics in 1972 saw the show as a comment on Vietnam-era youth, and its comic war scenes as antiwar satire. The last U.S. combat troops left Vietnam in 1973.',
    double: 'On the surface it is about Charlemagne’s restless son; in 1972 it was really about young Americans of the Vietnam era looking for meaning and questioning war, as critics noted at the time.',
    ties: 'By 1972, many young Americans distrusted the government and the war, and the draft lottery made the war personal. Pippin’s search for something meaningful, beyond war and power, matched that mood.',
    songs: [] },

  { show: 'Shenandoah', yr: 1975, by: 'Gary Geld, Peter Udell, James Lee Barrett, and Philip Rose', when: 1975, fame: 3,
    blurb: 'Shenandoah is about a Virginia farmer who wants to keep his sons out of the Civil War, but it opened on Broadway in January 1975, just as the Vietnam War was ending. Audiences heard a father’s refusal to send his sons to a war he did not believe in as a comment on Vietnam.',
    truth: 'Based on the 1965 film of the same name. Reviewers in 1975 noted how strongly its antiwar message spoke to Americans after Vietnam; Saigon fell that April.',
    double: 'Set in the Civil War, it opened in 1975 as the Vietnam War ended, and audiences heard its antiwar father as a voice for Americans who had come to oppose Vietnam.',
    ties: 'By the mid-1970s, most Americans had come to see the Vietnam War as a mistake. Shenandoah used an older war to ask what a family owes its country.',
    songs: [] },

  { show: 'Hamilton', on: ['apush:9.5'], yr: 2015, by: 'Lin-Manuel Miranda', when: 2015, fame: 5,
    blurb: 'Hamilton is about the founding era, but it opened in 2015 with a cast made up mostly of actors of color playing the founders, and it celebrates Alexander Hamilton as an immigrant. Lin-Manuel Miranda has described it as America then, told by America now.',
    truth: 'Miranda has spoken often about the show as a story of immigrants and about casting that looks like America today. Historians praised its energy and also criticized how little it shows of slavery and enslaved people, including slavery in the Schuyler family.',
    double: 'A story of the founders, it was also about 2015 America: debates over immigration and over who gets to tell the nation’s story, with actors of color playing the founders.',
    ties: 'In the 2010s, Americans argued over immigration and over whose stories are told in history. Hamilton put an immigrant at the center of the founding and became part of those debates.',
    songs: [] },

  { show: 'Motown: The Musical', yr: 2013, by: 'Berry Gordy (book); songs from the Motown catalog', when: 1959, fame: 3, on: ['apush:8.8'],
    blurb: 'Berry Gordy looks back on borrowing $800 to start Motown in Detroit in 1959 and building the hit factory behind the Supremes, the Temptations, Stevie Wonder, and Marvin Gaye. In one scene, Marvin Gaye fights Gordy to release a protest album about the Vietnam War.',
    truth: 'Gordy really founded Motown in 1959 with an $800 family loan, and he wrote the show himself, so it tells the story from his side. Gordy did resist releasing “What’s Going On” as too political in 1971; it became one of Motown’s biggest hits.',
    songs: [
      { t: 'War / What’s Going On', yt: 'v5Xn37vKPow', who: 'Original Broadway Cast (Bryan Terrell Clark as Marvin Gaye)', note: 'Marvin Gaye turns to the news of the Vietnam War and unrest at home and asks the country what is happening.',
        ties: 'In 1971, Marvin Gaye’s song asked why young men were dying in Vietnam and why Americans were fighting each other at home. It shows how the war and the protest movement reached into popular music.' }
    ] },

  /* ---------- 2026-12-15: ChatGPT audits 04, 05 and Disney 01, 03, plus the shows Colleen made window cards for ---------- */
  { show: 'Mulan (film)', yr: 1998, by: 'Matthew Wilder and David Zippel', when: 450, fiction: true, fame: 5,
    blurb: 'A young woman in long-ago China disguises herself as a man and joins the army so that her father will not have to fight.',
    truth: 'Mulan comes from a Chinese ballad first written down about 1,500 years ago. Historians have not been able to prove she was a real person. The film mixes buildings, clothing, and enemies from many different centuries.',
    songs: [ { t: 'I’ll Make a Man Out of You', yt: 'elBKil5zE2g', who: 'Film soundtrack (Donny Osmond)', note: 'Captain Shang trains a hopeless group of new soldiers, not knowing that one of them is a woman.',
      ties: 'The old ballad and the song both play with the idea that war was men’s work. The ballad says the army drafted one man from each family, which is how many early states filled their armies.' } ] },

  { show: 'Moana (film)', yr: 2016, by: 'Lin-Manuel Miranda, Opetaia Foa‘i, and Mark Mancina', when: 1, on: ['aphg:3.5'], fiction: true, fame: 5,
    blurb: 'On the island of Motunui, a chief’s daughter learns that her people were once great ocean voyagers, and she sets out beyond the reef herself.',
    truth: 'Moana and her island are invented. The studio sets the story about 2,000 years ago. The voyaging is real: Pacific Islanders settled islands across the world’s largest ocean, finding their way by stars, swells, winds, and birds. The film’s long pause in voyaging is based on a real gap that archaeologists have studied.',
    songs: [ { t: 'We Know the Way', yt: 'ubZrAmRxy_M', who: 'Film soundtrack (Opetaia Foa‘i and Lin-Manuel Miranda)', note: 'Moana sees a vision of her ancestors crossing the ocean. Part of it is sung in Samoan and Tokelauan.',
      ties: 'Voyagers carried plants, animals, languages, and beliefs from island to island. It is one of the greatest examples in history of people spreading a culture by moving.' } ] },

  { show: 'The Hunchback of Notre Dame (film)', yr: 1996, by: 'Alan Menken and Stephen Schwartz', when: 1482, fiction: true, fame: 4,
    blurb: 'In Paris in 1482, the lonely bell ringer Quasimodo befriends Esmeralda, a Romani dancer, while a powerful judge tries to drive her people out of the city.',
    truth: 'The characters come from Victor Hugo’s 1831 novel. The cathedral is real, and Hugo’s book helped save it: it made the French care about a building that was falling apart. Romani people really did face harsh laws and expulsion across Europe from the late 1400s on.',
    songs: [ { t: 'God Help the Outcasts', yt: 'bdIR6-6BMyA', who: 'Film soundtrack (Heidi Mollenhauer)', note: 'Inside the cathedral, Esmeralda prays for everyone who is treated as an outsider.',
      ties: 'Churches in medieval Europe could give sanctuary, which meant protection from arrest. The song also shows how Romani people were treated as outsiders wherever they went.' } ] },

  { show: 'Pocahontas (film)', yr: 1995, by: 'Alan Menken and Stephen Schwartz', when: 1607, on: ['apush:2.5'], fame: 5,
    blurb: 'A Powhatan chief’s daughter meets the English colonist John Smith as their people move closer to war in Virginia.',
    truth: 'Pocahontas was real, but the film’s love story is not. Her private name was Matoaka, and she was about 11 when the English arrived in 1607. Smith wrote about her saving his life only years later, and many historians doubt it. In 1613 the English kidnapped her. Many Native people have criticized how the film tells her story.',
    songs: [ { t: 'Colors of the Wind', yt: 'hcmpj5HPue0', who: 'Film soundtrack (Judy Kuhn)', note: 'Pocahontas challenges John Smith’s belief that land is something to claim and own.',
      ties: 'The English treated land as private property, and the Powhatan shared its use. That difference led to fighting in Virginia. The words are by modern songwriters, not by the Powhatan people.' } ] },

  { show: 'Pocahontas II: Journey to a New World (film)', yr: 1998, by: 'Marty Panzer and Larry Grossman', when: 1616, fame: 2,
    blurb: 'Pocahontas travels to London with John Rolfe to speak to the king and try to prevent a war against her people.',
    truth: 'She really did sail to England in 1616, with her husband John Rolfe and their baby son. The Virginia Company used the trip to advertise the colony. The film leaves out that she was already married and a mother, and that she died in England in 1617 without ever getting home.',
    songs: [ { t: 'What a Day in London', yt: '3N5-dKYi6Ig', who: 'Film soundtrack (Judy Kuhn)', note: 'Pocahontas steps off the ship and is amazed by the crowds and noise of London.',
      ties: 'The Virginia Company hoped that her visit would bring in money and settlers. A portrait made from life during this trip is the only one we have of her.' } ] },

  { show: 'Johnny Tremain (film)', yr: 1957, by: 'George Bruns and Tom Blackburn', when: 1773, on: ['apush:3.3'], fiction: true, fame: 2,
    blurb: 'In Boston in 1773, a young silversmith’s apprentice falls in with the Sons of Liberty just as they plan the Boston Tea Party.',
    truth: 'Johnny is invented, but Paul Revere, Samuel Adams, and Joseph Warren were real. So was the Liberty Tree, an elm in Boston where colonists met to protest British taxes. British soldiers and loyalists cut it down in 1775.',
    ties: 'The film’s song “The Liberty Tree” is named for a real gathering place. From the Stamp Act protests of 1765 on, towns across the colonies named liberty trees and raised liberty poles as symbols of resistance.',
    songs: [] },

  { show: 'Hamilton', yr: 2015, by: 'Lin-Manuel Miranda', when: 1780, on: ['apush:2.7'], fame: 5,
    blurb: 'Aaron Burr explains why he is so careful: he comes from a famous family, and he has a lot to lose.',
    truth: 'The preacher in Burr’s family was real. His grandfather was Jonathan Edwards, the most famous preacher of the First Great Awakening. Burr’s parents and grandparents all died before he was three.',
    songs: [ { t: 'Wait for It', yt: 'vZH8TyHUzRQ', who: 'Original Broadway Cast (Leslie Odom Jr.)', note: 'Burr sings about love, loss, and his choice to be patient while Hamilton rushes ahead.',
      ties: 'Burr mentions a grandfather who was a fire-and-brimstone preacher. That was Jonathan Edwards, whose 1741 sermon “Sinners in the Hands of an Angry God” is the best-known sermon of the First Great Awakening.' } ] },

  { show: 'Hamilton', yr: 2015, by: 'Lin-Manuel Miranda', when: 1790, fame: 5,
    blurb: 'Two more moments about slavery: Jefferson comes home from France in 1789, and Congress argues over slavery in 1790 in a song that was cut from the show.',
    truth: 'Sally Hemings was a real person whom Jefferson enslaved. She was with his household in Paris, and most historians agree that he was the father of her children. The antislavery petitions of 1790 were also real, and Benjamin Franklin signed one just before he died. The cabinet debate about them is invented.',
    songs: [
      { t: 'What’d I Miss', yt: 'gEXV60TZ144', who: 'Original Broadway Cast (Daveed Diggs)', note: 'Jefferson bounces back to Monticello and asks Sally Hemings to open a letter for him.',
        ties: 'The cheerful tune hides something serious. The man who wrote that all men are created equal is welcomed home by people he enslaves. The show gives Sally Hemings only a moment, so look up more of her story.' },
      { t: 'Cabinet Battle 3 (Demo)', yt: 'xFhwDu9-8rM', who: 'Demo by Lin-Manuel Miranda (cut from the show)', note: 'The cabinet argues about whether the new government should act against slavery.', lang: 1,
        ties: 'The Constitution kept Congress from banning the slave trade until 1808. In 1790 Congress used that rule to turn the petitions away, and the fight was pushed onto later generations.' } ] },

  { show: 'Hamilton', yr: 2015, by: 'Lin-Manuel Miranda', when: 1804, on: ['apush:4.2'], fame: 5,
    blurb: 'After years as rivals, Hamilton and Burr meet with pistols in Weehawken, New Jersey.',
    truth: 'The duel took place on July 11, 1804, while Burr was vice president. Hamilton died the next day. Witnesses disagreed about who fired first, so the show has to choose its own version.',
    songs: [ { t: 'The World Was Wide Enough', yt: 'xcqQy4eOZvQ', who: 'Original Broadway Cast', note: 'Burr tells how the duel happened, and time slows down as Hamilton thinks about what he will leave behind.', lang: 1,
      ties: 'The duel ended the life of the leading Federalist and ruined Burr’s career. It shows how personal and bitter politics had become between the first political parties.' } ] },

  { show: 'Davy Crockett, King of the Wild Frontier (film)', yr: 1955, by: 'George Bruns and Tom Blackburn', when: 1836, on: ['apush:4.8'], fame: 3,
    blurb: 'Frontiersman Davy Crockett fights in the Creek War, goes to Congress, and heads to Texas, where he joins the defenders of the Alamo.',
    truth: 'Crockett was a real Tennessee congressman who died at the Alamo in 1836. He broke with President Jackson and voted against the Indian Removal Act of 1830. The song’s tall tales are just that, and the film shows Native people through 1950s stereotypes.',
    double: 'It is a story about the 1830s frontier, but it is also a piece of 1950s history. The show set off one of the first big television crazes, and children bought millions of coonskin caps.',
    songs: [ { t: 'The Ballad of Davy Crockett', yt: '16o4Ua1kCaM', who: 'Fess Parker, who played Crockett', note: 'A folk-style ballad that mixes real events from Crockett’s life with legend.',
      ties: 'Jackson’s Indian Removal Act passed the House by only a few votes. Crockett voted no, and he lost his seat in the next election.' } ] },

  { show: 'The Muppet Christmas Carol (film)', yr: 1992, by: 'Paul Williams', when: 1843, fiction: true, fame: 5,
    blurb: 'The Muppets tell Charles Dickens’s story of Ebenezer Scrooge, a rich and stingy man who is visited by three spirits on Christmas Eve.',
    truth: 'Scrooge is invented, but the poverty around him was real. Dickens wrote the story in 1843 after reading reports about children working in mines and factories. Under England’s New Poor Law of 1834, poor people could be sent to harsh workhouses.',
    songs: [ { t: 'Scrooge', yt: 'syh_OSkzfOA', who: 'Film soundtrack', note: 'The people of London warn one another as Scrooge walks by.',
      ties: 'Industrial cities made some people very rich while many workers lived in crowded, dirty housing. Dickens wanted well-off readers to feel responsible for the poor.' } ] },

  { show: 'The Greatest Showman (film)', yr: 2017, by: 'Benj Pasek and Justin Paul', when: 1850, on: ['apush:4.9'], fame: 5,
    blurb: 'P. T. Barnum builds a show around unusual performers and then risks everything on a concert tour with the famous singer Jenny Lind.',
    truth: 'Barnum, his American Museum, and Jenny Lind were real, and her 1850 tour drew huge crowds. The romance hinted at between them is invented. The film also makes Barnum much kinder than he was. He made money by displaying people with disabilities, and in 1835 he exhibited Joice Heth, an elderly enslaved woman.',
    songs: [ { t: 'Never Enough', yt: 'fKEMBn_JdCE', who: 'Film soundtrack (Loren Allred)', note: 'Jenny Lind stuns a New York audience at her first concert. The real Lind sang opera and folk songs, not pop.',
      ties: 'Newspapers, railroads, and growing cities made national celebrities possible for the first time. Barnum’s advertising created “Lindomania” before most Americans had heard her sing a note.' } ] },

  { show: 'Love Me Tender (film)', yr: 1956, by: 'Songs credited to Elvis Presley and Vera Matson', when: 1865, on: ['apush:5.8'], fiction: true, fame: 4,
    blurb: 'A Texas family is torn apart when a Confederate soldier whom everyone thought was dead comes home at the end of the Civil War. It was Elvis Presley’s first film.',
    truth: 'The family is invented. The tune is real Civil War music: it comes from “Aura Lee,” published in 1861 and sung by soldiers on both sides.',
    songs: [ { t: 'Love Me Tender', yt: 'v5SkY9WHekg', who: 'Elvis Presley', note: 'A quiet love song with new words from 1956 set to the 1861 melody.',
      ties: 'Soldiers on both sides sang sentimental songs like “Aura Lee” in camp. Music was one of the few things that Union and Confederate soldiers still had in common.' } ] },

  { show: 'John Henry (short film)', yr: 2000, by: 'Disney, with songs sung by Sounds of Blackness', when: 1870, on: ['apush:6.5'], fiction: true, fame: 2,
    blurb: 'A powerful railroad worker named John Henry races a steam drill through a mountain to prove what people can do.',
    truth: 'John Henry is a legend, and historians still argue over whether he was a real man. The work was real. Thousands of Black men laid track and blasted tunnels after the Civil War. Some were free workers, and some were prisoners whom southern states rented out to railroads.',
    ties: 'The race between a man and a steam drill is about a real question of the Gilded Age: what happens to workers when a machine can do their jobs? Black workers turned the story into one of the most famous American folk songs.',
    songs: [] },

  { show: 'H.M.S. Pinafore', yr: 1878, by: 'W. S. Gilbert and Arthur Sullivan', when: 1878, fiction: true, fame: 4,
    blurb: 'A sailor and his captain’s daughter are in love, but the captain wants her to marry Sir Joseph Porter, the head of the Royal Navy, who knows nothing about ships.',
    truth: 'The characters are invented, but audiences knew who Sir Joseph was making fun of. In 1877 the prime minister put W. H. Smith, a bookseller with no naval experience, in charge of the navy. People began calling him “Pinafore Smith.”',
    double: 'It looks like a silly love story at sea, but it was also a joke about the real British government, where family and party connections could matter more than skill.',
    songs: [ { t: 'When I Was a Lad', yt: 'C3tlzNjQxsE', who: 'D’Oyly Carte Opera Company', note: 'Sir Joseph explains how he rose to the top of the navy by polishing doorknobs and voting with his party.',
      ties: 'Britain had the most powerful navy in the world, and it held a global empire together. The song makes fun of how the people who ran it got their jobs.' } ] },

  { show: 'The Pirates of Penzance', yr: 1879, by: 'W. S. Gilbert and Arthur Sullivan', when: 1879, fiction: true, fame: 5,
    blurb: 'Young Frederic has finished his time as a pirate’s apprentice, but the pirates do not want to let him go, and then he meets the daughters of a very proud major-general.',
    truth: 'The story is pure nonsense, but there is real history behind the title. American theatres had staged H.M.S. Pinafore without paying its creators, because U.S. law did not protect foreign works. Gilbert and Sullivan opened this show in New York to beat those “pirates.”',
    songs: [ { t: 'I Am the Very Model of a Modern Major-General', yt: '6CrTwwl3khI', who: '1981 Broadway cast', note: 'The Major-General brags about knowing everything except how to fight a modern war.',
      ties: 'The joke is aimed at the British army. Many officers had bought their positions until the practice ended in 1871, so a general could be well educated and still know little about war.' } ] },

  { show: 'Sunday in the Park with George', yr: 1984, by: 'Stephen Sondheim and James Lapine', when: 1884, fame: 4,
    blurb: 'In Paris in 1884, the painter George Seurat works on a huge picture of people in a park while his relationship with his model, Dot, falls apart.',
    truth: 'Seurat and his painting, A Sunday on La Grande Jatte, are real, and you can see it at the Art Institute of Chicago. Dot and most of the other characters are invented.',
    songs: [ { t: 'Sunday', yt: 'WcrP0a5UfzQ', who: '2017 Broadway Cast', note: 'George moves the arguing people in the park into place until they become the finished painting.',
      ties: 'Seurat painted with thousands of tiny dots, using new ideas about how the eye sees color. His subject was new too: ordinary city people with a day off.' } ] },

  { show: 'Annie Get Your Gun', yr: 1946, by: 'Irving Berlin, Herbert Fields, and Dorothy Fields', when: 1885, on: ['apush:6.3'], fun: true, fame: 4,
    blurb: 'Annie Oakley, a sharpshooter from the Ohio backwoods, joins Buffalo Bill’s Wild West show and falls for the star she keeps outshooting, Frank Butler.',
    truth: 'Oakley, Butler, Buffalo Bill, and Sitting Bull were all real, and Sitting Bull really did befriend Oakley. The long rivalry is invented: Butler lost a match to her, married her, and became her manager. The original script’s jokes about Native people are offensive, and they were rewritten for the 1999 revival.',
    songs: [ { t: 'Anything You Can Do', yt: 'gse_bv37I-k', who: 'Ethel Merman, the original Annie', note: 'Annie and Frank try to top each other in a musical argument.',
      ties: 'Wild West shows sold a thrilling, made-up version of the frontier just as it was closing. Oakley was one of the few women of her time who earned her living as a star athlete.' } ] },

  { show: 'An American Tail (film)', yr: 1986, by: 'James Horner, Barry Mann, and Cynthia Weil', when: 1885, on: ['apush:6.8'], fiction: true, fame: 4,
    blurb: 'Fievel Mousekewitz and his family of Jewish mice leave Russia after an attack on their village and sail for America, where he gets separated from them.',
    truth: 'The mice are invented, but the reason they leave is real. Violent attacks on Jewish communities in the Russian Empire, called pogroms, began in 1881 and pushed about two million Jewish people to leave over the next 30 years or so, mostly for the United States.',
    songs: [ { t: 'There Are No Cats in America', yt: 'TZn7LQ0d4Ro', who: 'Film soundtrack (Nehemiah Persoff)', note: 'Mice from different countries share the sad reasons they left home and the wild promises they have heard about America.',
      ties: 'The song shows both push factors (violence and poverty) and pull factors (safety and opportunity). It also shows how stories about America did not always match what immigrants found.' } ] },

  { show: 'Miss Liberty', yr: 1949, by: 'Irving Berlin and Robert E. Sherwood', when: 1885, on: ['apush:6.9'], fiction: true, fame: 2,
    blurb: 'In 1885 two New York newspapers compete to find the woman who modeled for the Statue of Liberty, and a young photographer brings home the wrong one.',
    truth: 'The search is invented, but Joseph Pulitzer was real, and his newspaper really did raise the money for the statue’s base from thousands of small gifts. Emma Lazarus wrote “The New Colossus” in 1883, and it was placed on the base in 1903.',
    songs: [ { t: 'Give Me Your Tired, Your Poor', yt: 'W6noZnHKcgg', who: 'Original Broadway Cast', note: 'The finale sets the last lines of Emma Lazarus’s poem to music. Irving Berlin was himself a Jewish immigrant from the Russian Empire.',
      ties: 'France meant the statue as a gift about liberty. The poem changed its meaning into a welcome for immigrants, just as many Americans were calling for limits on immigration.' } ] },

  { show: 'The One and Only, Genuine, Original Family Band (film)', yr: 1968, by: 'Richard M. Sherman and Robert B. Sherman', when: 1888, on: ['apush:6.13'], fun: true, fame: 2,
    blurb: 'A musical family moves to Dakota Territory during the 1888 election, where Grandpa’s loud support for Grover Cleveland divides the town and the family.',
    truth: 'It is based on the memoir of Laura Bower Van Nuys, whose family really did play together in a band. In 1888 Cleveland won more votes, but Benjamin Harrison won the Electoral College. The film says very little about the Lakota people whose land was being taken.',
    songs: [ { t: 'Dakota', yt: '82iJbRFbVyY', who: 'John Davidson, who starred in the film', note: 'A young man tries to convince the family to move west by describing how beautiful Dakota is.',
      ties: 'Boosters used bright promises like these to attract settlers. Politics mattered too: Republicans split the territory into North and South Dakota in 1889, which gave them more senators.' } ] },

  { show: 'Moulin Rouge! The Musical', yr: 2019, by: 'John Logan, with songs by many pop writers', when: 1899, fiction: true, fame: 5,
    blurb: 'In Paris in 1899, a young American songwriter falls in love with Satine, the star of a famous nightclub that is running out of money.',
    truth: 'The Moulin Rouge is a real nightclub that opened in 1889, and the artist Henri de Toulouse-Lautrec, a character in the show, really painted its dancers and posters. Satine and Christian are invented, and the songs are modern pop hits.',
    songs: [ { t: 'Welcome to the Moulin Rouge!', yt: 'J7aPCbsyVBk', who: 'Original Broadway Cast', note: 'The host and his dancers welcome the audience with a mix of modern songs.', lang: 1,
      ties: 'Paris in these years is called the Belle Époque, or “beautiful era.” New electric lights, city crowds, and cheap posters made big public nightlife possible, and people of different classes mixed there.' } ] },

  { show: 'The Wizard of Oz (film)', yr: 1939, by: 'Harold Arlen and E. Y. Harburg', when: 1900, on: ['apush:6.13'], fiction: true, fame: 5,
    blurb: 'A Kansas farm girl is carried by a tornado to a magical land and follows a yellow brick road to find a wizard who can send her home.',
    truth: 'The story is a fantasy based on L. Frank Baum’s book of 1900. Baum never said that it was about politics.',
    double: 'In 1964 a high school teacher, Henry Littlefield, suggested that the story matches the Populist fight of the 1890s. The yellow brick road is the gold standard, Dorothy’s silver shoes (silver in the book) stand for free silver, and the Scarecrow and Tin Man are farmers and factory workers. It is a fun way to remember the issues, but most historians do not think that Baum planned it.',
    songs: [ { t: 'Follow the Yellow Brick Road / You’re Off to See the Wizard', yt: 'A3W9Se4RWAE', who: 'Film soundtrack (Judy Garland and the Munchkins)', note: 'The Munchkins send Dorothy on her way to the Emerald City.',
      ties: 'In the 1890s, farmers in debt wanted silver money added to gold so that there would be more money and prices would rise. William Jennings Bryan ran for president on that idea in 1896 and lost.' } ] },

  { show: 'Ragtime', yr: 1998, by: 'Stephen Flaherty, Lynn Ahrens, and Terrence McNally', when: 1906, on: ['apush:6.4'], fame: 4,
    blurb: 'Booker T. Washington and Coalhouse Walker Jr., a Black pianist, argue about how to answer injustice.',
    truth: 'Washington was real, but Coalhouse and this meeting are invented. Washington did argue that Black Americans should build economic strength first. W. E. B. Du Bois and others said that equal rights could not wait.',
    songs: [ { t: 'Look What You’ve Done', yt: 'JctCsXk5KBs', who: 'Original Broadway Cast (Tommy Hollis and Brian Stokes Mitchell)', note: 'Washington tells Coalhouse that his actions will hurt the people who come after him.', lang: 1,
      ties: 'Washington laid out his ideas in the Atlanta Exposition speech of 1895. The scene turns a real argument about how to answer Jim Crow into a face-to-face debate.' } ] },

  { show: 'Mary Poppins (film)', yr: 1964, by: 'Richard M. Sherman and Robert B. Sherman', when: 1910, on: ['aphg:4.2'], fiction: true, fame: 5,
    blurb: 'Mr. Banks takes his children to the London bank where he works, and the directors try to talk young Michael into investing his two pennies.',
    truth: 'The bank is invented, but the investments that the bankers sing about are real ones. British money paid for railroads across Africa and a large dam on the Nile, finished in 1902 while Britain controlled Egypt.',
    songs: [ { t: 'Fidelity Fiduciary Bank', yt: '_cerBB6nVHM', who: 'Film soundtrack (Dick Van Dyke and David Tomlinson)', note: 'The stuffy bankers describe all the faraway projects that Michael’s tuppence could pay for.',
      ties: 'The song makes the British Empire sound like a safe savings account. It shows how ordinary people at home could make money from colonies, and it leaves out the Africans and Asians whose land and labor paid for it.' } ] },

  { show: 'The Music Man', yr: 1957, by: 'Meredith Willson', when: 1912, on: ['apush:6.10'], fame: 5,
    blurb: 'Harold Hill, a con man, gets a whole Iowa town excited about the boys’ band that he promises to lead.',
    truth: 'Hill is invented, but several bandleaders he names were real, including John Philip Sousa, Patrick Gilmore, and W. C. Handy. They never all marched into one town on the same day.',
    songs: [ { t: 'Seventy Six Trombones', yt: 'rYxNbEos2O4', who: 'Original Broadway Cast (Robert Preston)', note: 'Hill describes the greatest parade anyone has ever seen until the whole town can picture it.',
      ties: 'Before radio, the town band was how most Americans heard live music. Sousa toured the country with his own band, and Handy, a Black bandleader, published “The Memphis Blues” in 1912.' } ] },

  { show: 'The Happiest Millionaire (film)', yr: 1967, by: 'Richard M. Sherman and Robert B. Sherman', when: 1916, on: ['apush:7.6'], fun: true, fame: 2,
    blurb: 'A cheerful Philadelphia millionaire who keeps pet alligators and runs a boxing Bible class tries to adjust when his daughter falls in love.',
    truth: 'Anthony J. Drexel Biddle was a real person, and he really did teach boxing and keep alligators. His daughter Cordelia married Angier Duke, from the family that Duke University is named for. The film is based on her book.',
    songs: [ { t: 'Detroit', yt: 'INt_fRrKsic', who: 'Film soundtrack (John Davidson and Lesley Ann Warren)', note: 'Angie dreams of skipping the family business and building cars in Detroit.',
      ties: 'Factories in Detroit grew so fast that the city’s population doubled between 1910 and 1920. Those jobs pulled in immigrants and thousands of Black southerners in the Great Migration.' } ] },

  { show: 'The Princess and the Frog (film)', yr: 2009, by: 'Randy Newman', when: 1926, on: ['apush:7.8'], fiction: true, fame: 5,
    blurb: 'In 1920s New Orleans, Tiana works two jobs to save for a restaurant of her own until a kiss with an enchanted prince turns her into a frog.',
    truth: 'Tiana is invented, but she was inspired by Leah Chase, the real “Queen of Creole Cuisine.” Chase’s restaurant, Dooky Chase’s, fed civil rights leaders in the 1960s when it was against the law for Black and white people to eat together there. The film shows very little of the segregation that Tiana would have faced.',
    songs: [ { t: 'Almost There', yt: 'ThMwHKfzz1I', who: 'Film soundtrack (Anika Noni Rose)', note: 'Tiana shows her mother the empty building she wants to buy and imagines it full of guests.',
      ties: 'New Orleans was a birthplace of jazz, created by Black musicians. Black women in the 1920s who wanted to own a business faced segregation and banks that would not lend to them, so Tiana’s goal was a bold one.' } ] },

  { show: 'The Drowsy Chaperone', yr: 2006, by: 'Lisa Lambert, Greg Morrison, Bob Martin, and Don McKellar', when: 1928, fiction: true, fame: 3,
    blurb: 'A lonely musical theatre fan plays a record of his favorite 1928 show, and it comes to life in his apartment: a star is giving up the stage to get married.',
    truth: 'The 1928 show is made up, but it copies real 1920s musicals very closely: thin plots, big stars, and lots of gags. Those shows also used racist stereotypes, and one number makes fun of that by showing a white star playing an Asian character.',
    songs: [ { t: 'Show Off', yt: '7Axh5juJg0k', who: 'Original Broadway Cast (Sutton Foster)', note: 'Janet says that she is tired of showing off while doing one stunt after another.',
      ties: 'The 1920s turned performers into celebrities through records, radio, movies, and magazines. More than 200 shows a year opened on Broadway at the peak, just before the 1929 crash.' } ] },

  { show: '42nd Street', yr: 1980, by: 'Harry Warren, Al Dubin, Michael Stewart, and Mark Bramble', when: 1933, on: ['apush:7.9'], fiction: true, fame: 5,
    blurb: 'During the Great Depression, a nervous newcomer from Allentown gets a job in the chorus of a Broadway show that has to be a hit.',
    truth: 'The people are invented, but the pressure is real: the Depression closed theatres and put thousands of performers out of work. The songs come from real 1930s films.',
    songs: [ { t: 'We’re in the Money', yt: 'kwJ0YMAoivw', who: 'Original Broadway Cast', note: 'Chorus dancers tap on giant dimes and sing as if hard times were over.',
      ties: 'The song was written for a 1933 film, when about one in four workers had no job. Cheerful musicals gave people a cheap escape, and everyone in the audience knew that the words were not true.' } ] },

  { show: 'Anything Goes', yr: 1934, by: 'Cole Porter', when: 1934, fiction: true, fame: 5,
    blurb: 'An ocean liner sails from New York to London carrying a nightclub singer, a stowaway in love, and a gangster disguised as a minister.',
    truth: 'The passengers are invented, but the jokes are about real life in 1934: celebrities, gangsters, and rich people losing their money.',
    songs: [ { t: 'Anything Goes', yt: 'ifxfS5PvUC8', who: '1987 Broadway revival cast (Patti LuPone)', note: 'Reno Sweeney lists all the ways that modern people have thrown out the old rules.',
      ties: 'The opening joke imagines how shocked the Pilgrims would be. Porter was making fun of how fast manners had changed since the 1920s: shorter skirts, slang, jazz, and divorce.' } ] },

  { show: 'Mary Poppins Returns (film)', yr: 2018, by: 'Marc Shaiman and Scott Wittman', when: 1935, fiction: true, fame: 4,
    blurb: 'In London during the 1930s slump, Michael Banks is about to lose the family house, and Mary Poppins comes back to help.',
    truth: 'The family is invented, but Britain really was in a depression that people called the Great Slump. Lamplighters like Jack were real too, and London still has a few of them today.',
    songs: [ { t: 'Trip a Little Light Fantastic', yt: 'oZ9WKQmcX2k', who: 'Film soundtrack (Lin-Manuel Miranda)', note: 'Jack and the lamplighters lead the lost children home through the fog.',
      ties: 'Gas streetlights had made city nights safer in the 1800s, and by the 1930s electric lights were replacing them. New technology often ends old jobs, and that is a pattern you can find in every era.' } ] },

  { show: 'Me and My Girl', yr: 1937, by: 'Noel Gay, Douglas Furber, and L. Arthur Rose', when: 1937, fun: true, fame: 3,
    blurb: 'A cheeky working-class Londoner finds out that he is the heir to an earl, but his new relatives want him to give up his manners and his girlfriend, Sally.',
    truth: 'The plot is invented. What happened to its hit song is real: in 1941 a British filmmaker edited film of marching Nazi soldiers so that they seemed to dance to “The Lambeth Walk.” It was shown in theatres to make people laugh at Hitler’s army.',
    double: 'In the show, the song makes fun of the British upper class. In the war, the same tune was used to make fun of the Nazis, who had already called the dance a Jewish and animal-like one.',
    songs: [ { t: 'The Lambeth Walk', yt: 'CqNqouKTG38', who: '1986 Broadway Cast (Robert Lindsay and Maryann Plunkett)', note: 'Bill gets a room full of rich guests to strut like people from his old neighborhood.',
      ties: 'Propaganda does not have to be frightening. Both sides in World War II used film and music, and the British found that laughing at the enemy could raise spirits.' } ] },

  { show: 'Bedknobs and Broomsticks (film)', yr: 1971, by: 'Richard M. Sherman and Robert B. Sherman', when: 1940, fiction: true, fame: 4,
    blurb: 'In 1940 three children sent away from London are taken in by Miss Price, who is secretly learning magic to help Britain win the war.',
    truth: 'The magic is invented, but the children’s trip is real. Britain moved well over a million people, mostly schoolchildren, out of its cities to protect them from bombs. The Home Guard was real too: volunteers, many too old for the army, who trained in case Germany invaded.',
    songs: [ { t: 'Overture / The Old Home Guard', yt: 'sf-MWgbw2Vk', who: 'Film soundtrack', note: 'The village’s older volunteers march along proudly.',
      ties: 'In 1940 Germany controlled most of western Europe, and Britain expected to be next. Around 1.5 million volunteers joined the Home Guard in the first few months.' } ] },

  { show: 'Zoot Suit', yr: 1979, by: 'Luis Valdez', when: 1942, on: ['apush:7.12'], play: true, fame: 3,
    blurb: 'Henry Reyna, a young Mexican American in Los Angeles, is about to join the Navy when he and his friends are arrested for a murder that they say they did not commit.',
    truth: 'It is based on the real Sleepy Lagoon case: in 1943, 12 young men were convicted of murder after an unfair trial, and a higher court threw out the convictions in 1944. The names are changed, and El Pachuco, who talks to Henry, is a spirit, not a real person. The play includes songs and dances.',
    ties: 'In June 1943, sailors and soldiers in Los Angeles attacked young Mexican Americans wearing zoot suits, and the police mostly arrested the victims. These Zoot Suit Riots happened while hundreds of thousands of Mexican Americans were serving in the war.',
    songs: [] },

  { show: 'South Pacific', yr: 1949, by: 'Richard Rodgers, Oscar Hammerstein II, and Joshua Logan', when: 1943, on: ['apush:8.6'], fiction: true, fame: 5,
    blurb: 'On a Pacific island during World War II, a Navy nurse and a young Marine officer each fall in love and have to face their own prejudice.',
    truth: 'The characters come from James Michener’s stories, which grew out of his Navy service there. The argument about the show was real: in 1953 two Georgia lawmakers attacked its song about prejudice and called its message dangerous. Rodgers and Hammerstein had already refused to cut the song.',
    double: 'It is set in World War II, but audiences in 1949 knew that it was about segregation at home. President Truman had ordered an end to segregation in the armed forces just the year before.',
    songs: [ { t: 'You’ve Got to Be Carefully Taught', yt: 'ZBktwR-3W_k', who: 'Original Broadway Cast (William Tabbert)', note: 'Lieutenant Cable says that nobody is born with prejudice and that children learn it.',
      ties: 'Laws in many states still banned marriage between people of different races when this opened. The Supreme Court ended those laws in 1967, in Loving v. Virginia.' } ] },

  { show: 'Shuffle Along', yr: 1921, by: 'Eubie Blake and Noble Sissle', when: 1948, on: ['apgov:5.10'], fun: true, fame: 3,
    blurb: 'A love song from a 1921 Broadway hit by Black artists got a second life as a presidential campaign song.',
    truth: 'In 1948 President Harry Truman’s campaign used “I’m Just Wild About Harry” as its theme. The song was written long before anyone outside Missouri had heard of him.',
    double: 'In 1921 it was a love song about a man named Harry who was running for mayor. In 1948 it was about a real Harry who was running for president.',
    songs: [ { t: 'I’m Just Wild About Harry', yt: 'YJ7g2kraQ5Y', who: 'Avon Long and Thelma Carpenter', note: 'A bouncy love song that fit the candidate’s name perfectly.',
      ties: 'Campaigns have used catchy songs for a very long time, because a tune people already love is free advertising. Truman was expected to lose in 1948, and he won.' } ] },

  { show: 'Sunset Boulevard', yr: 1994, by: 'Andrew Lloyd Webber, Don Black, and Christopher Hampton', when: 1949, on: ['apush:7.7'], fiction: true, fame: 4,
    blurb: 'A broke Hollywood writer meets Norma Desmond, a forgotten star of silent movies who is planning her comeback.',
    truth: 'Norma is invented, but director Cecil B. DeMille, a character in the show, was real. Sound films took over after The Jazz Singer in 1927. Some silent stars lost their careers, and others did just fine.',
    songs: [ { t: 'With One Look', yt: '2EmOAaKnHgY', who: 'Glenn Close', note: 'Norma remembers when she could move an audience without saying a word.',
      ties: 'In the silent era, movies crossed languages easily because there was nothing to hear. Sound changed who could be a star and turned the studios into an even bigger business.' } ] },

  { show: 'Call Me Madam', yr: 1950, by: 'Irving Berlin, Howard Lindsay, and Russel Crouse', when: 1950, on: ['apush:8.2'], fiction: true, fame: 3,
    blurb: 'Sally Adams, a rich party hostess with no experience, is made ambassador to the tiny country of Lichtenburg and offers it American money.',
    truth: 'Lichtenburg is invented, but Sally is based on Perle Mesta, the Washington hostess whom President Truman sent to Luxembourg in 1949. The money jokes are about the Marshall Plan, which gave about 13 billion dollars to rebuild Western Europe.',
    double: 'A song in the show joked that Dwight Eisenhower might run for president. He did, in 1952, and Berlin reworked the song as “I Like Ike” for his campaign.',
    songs: [
      { t: 'Can You Use Any Money Today?', yt: 'ZXcp3C76B94', who: 'Ethel Merman, the original star', note: 'Sally cheerfully tries to hand a large sum of money to a surprised prime minister.',
        ties: 'The United States sent aid so that Western Europe could recover and would not turn to communism. That was containment, carried out with money instead of soldiers.' },
      { t: 'They Like Ike', yt: '7kWuxdDv6_0', who: '1995 concert cast recording', note: 'Politicians argue over who should run in 1952.',
        ties: 'Eisenhower was so popular after World War II that both parties had hoped he would be their candidate. His 1952 campaign also used some of the first presidential television ads.' } ] },

  { show: 'Show Boat', yr: 1927, by: 'Jerome Kern and Oscar Hammerstein II', when: 1950, on: ['apush:8.3'], fame: 4,
    blurb: 'Paul Robeson, the actor and singer most closely linked with the show’s most famous song, turned it into a protest.',
    truth: 'Robeson played Joe on stage and in the 1936 film. He spoke out for civil rights and for workers, and he praised the Soviet Union. In 1950 the State Department took away his passport, and he could not travel abroad until 1958.',
    double: 'In the show, the song is about a man who is tired and gives in. Robeson changed the words in his concerts so that the singer keeps fighting instead.',
    songs: [ { t: 'Ol’ Man River', yt: 'GKf1xlrPzmQ', who: 'Paul Robeson, live concert recording', note: 'A bass ballad about a river that keeps rolling while people suffer beside it.',
      ties: 'The Red Scare reached performers as well as government workers. Robeson’s concerts were canceled and his income fell sharply, partly because he linked racism at home to the Cold War.' } ] },

  { show: 'Encanto (film)', yr: 2021, by: 'Lin-Manuel Miranda', when: 1950, on: ['aphg:2.11'], fiction: true, fame: 5,
    blurb: 'In the mountains of Colombia, everyone in the Madrigal family has a magical gift except Mirabel, who starts to see that the magic is in danger.',
    truth: 'The family is invented, and the film never names the violence that drove them from home. Colombia has had several periods of conflict, and millions of Colombians have been displaced inside their own country.',
    songs: [ { t: 'Dos Oruguitas', yt: 'ELsgRAGIgw0', who: 'Film soundtrack (Sebastián Yatra), in Spanish', note: 'As Abuela remembers fleeing her home, a gentle song in Spanish tells of two caterpillars who have to let each other go.',
      ties: 'People who are forced to leave home but stay in their own country are called internally displaced persons. Colombia has one of the largest groups of them in the world.' } ] },

  { show: 'Bye Bye Birdie', yr: 1960, by: 'Charles Strouse, Lee Adams, and Michael Stewart', when: 1958, on: ['apush:8.5'], fiction: true, fame: 4,
    blurb: 'An ordinary Ohio family finds out that they are going to be on The Ed Sullivan Show.',
    truth: 'The family is invented, but Ed Sullivan was real. His Sunday night show introduced millions of Americans to Elvis Presley in 1956 and the Beatles in 1964.',
    songs: [ { t: 'Hymn for a Sunday Evening', yt: 'majAm_plXUo', who: 'Original Broadway Cast (Paul Lynde)', note: 'The whole family sings about Ed Sullivan as if they were in church.',
      ties: 'By 1960 almost nine out of ten American homes had a television. With only three big networks, a huge part of the country watched the same show on the same night.' } ] },

  { show: 'Little Shop of Horrors', yr: 1982, by: 'Alan Menken and Howard Ashman', when: 1960, on: ['apush:8.4'], fiction: true, fame: 5,
    blurb: 'On Skid Row, a shy flower shop worker raises a strange plant that makes him famous but has a frightening appetite.',
    truth: 'The plant is invented, but Audrey’s dream is a real one. After World War II, builders put up huge suburbs of matching houses. Many of them, including Levittown, would not sell to Black families.',
    songs: [ { t: 'Somewhere That’s Green', yt: 'O5pLlQaVJI8', who: 'Original Off-Broadway Cast (Ellen Greene)', note: 'Audrey imagines a little house with a fence, plastic on the furniture, and frozen dinners in front of the TV.',
      ties: 'Her list is the American Dream as 1950s magazines and TV sold it: a tract house, new appliances, and a husband and children. The GI Bill and cheap loans made it possible for many white families.' } ] },

  { show: 'Assassins', yr: 1990, by: 'Stephen Sondheim and John Weidman', when: 1963, fame: 3,
    blurb: 'After the show’s assassins have told their stories, ordinary Americans remember where they were when they heard that a president had been killed.',
    truth: 'Four presidents have been assassinated: Lincoln, Garfield, McKinley, and Kennedy. The people in this song are invented, but their shock is based on how real Americans described it.',
    songs: [ { t: 'Something Just Broke', yt: 'IsmU7Tzuv5c', who: '2022 Off-Broadway Cast', note: 'Ordinary people stop what they are doing when the news reaches them.',
      ties: 'On November 22, 1963, most Americans heard about President Kennedy’s death within an hour or so, on radio and television. People who lived through it usually remember exactly where they were.' } ] },

  { show: 'Caroline, or Change', yr: 2004, by: 'Jeanine Tesori and Tony Kushner', when: 1963, on: ['apush:8.10'], fiction: true, fame: 3,
    blurb: 'Caroline works as a maid in Lake Charles, Louisiana, while her teenage daughter Emmie is drawn to the civil rights movement.',
    truth: 'Emmie and the Confederate statue in this story are invented. The writer imagined the statue being taken down in 1963, long before cities really began to remove such monuments.',
    songs: [ { t: 'Epilogue', yt: 'iZ1-mUoFkmA', who: 'Original Broadway Cast (Anika Noni Rose)', note: 'Emmie tells what she knows about the missing statue and what her mother means to her. This is the last song, so save it if you plan to see the show.',
      ties: 'Young people led much of the movement, sometimes against the advice of their worried parents. Most Confederate statues went up decades after the war, during Jim Crow, which is why they were about the present as well as the past.' } ] },

  { show: 'Hair', yr: 1968, by: 'Galt MacDermot, James Rado, and Gerome Ragni', when: 1967, on: ['apush:8.13'], fame: 4,
    blurb: 'A tribe of young people in New York sings about everything wrong with the world, including the air.',
    truth: 'The characters are invented, but the dirty air was real. In November 1966, smog settled over New York City for several days, and researchers linked it to well over 100 deaths.',
    songs: [ { t: 'Air', yt: '2Fyj1lH_UnY', who: 'Original Broadway Cast (Sally Eaton)', note: 'A pregnant member of the tribe sings a sweet tune about poisonous gases.',
      ties: 'Worry about pollution grew quickly in the late 1960s. In 1970 came the first Earth Day, the Environmental Protection Agency, and a much stronger Clean Air Act.' } ] },

  { show: 'Follies', yr: 1971, by: 'Stephen Sondheim and James Goldman', when: 1971, fiction: true, fame: 3,
    blurb: 'Former showgirls meet one last time in the crumbling theatre where they performed between the wars.',
    truth: 'The women are invented, but their show is modeled on the real Ziegfeld Follies. The people and events in this song are real ones.',
    songs: [ { t: 'I’m Still Here', yt: '7SRl89aEvUQ', who: 'Original Broadway Cast (Yvonne De Carlo)', note: 'Carlotta lists everything that she has lived through, from breadlines to blacklists.', lang: 1,
      ties: 'It works as a speed tour of about 40 years: the Depression, the New Deal’s WPA, the J. Edgar Hoover era, and the Red Scare. One thing she names, the radio show Amos ’n’ Andy, had white actors playing Black characters in an insulting way.' } ] },

  { show: 'Schoolhouse Rock Live!', yr: 1993, by: 'Songs by Lynn Ahrens, Bob Dorough, Dave Frishberg, and others', when: 1975, on: ['apgov:2.2'], fun: true, fame: 4,
    blurb: 'A nervous new teacher calms down by watching cartoons, and the songs come to life around him, with lessons on grammar, math, and government.',
    truth: 'The stage show uses songs from the real Schoolhouse Rock! cartoons that ran on ABC on Saturday mornings. The history ones, called America Rock, came out around the country’s 200th birthday in 1976.',
    songs: [ { t: 'I’m Just a Bill', who: 'Schoolhouse Rock!', note: 'A sad little scroll of paper explains what has to happen before he can become a law.',
      ties: 'The song gets the main steps right: an idea, a committee, votes in the House and Senate, and the president’s signature or veto. It leaves out the filibuster, the conference committee, and the fact that most bills never get out of committee.' } ] },

  { show: 'Yellow Face', yr: 2007, by: 'David Henry Hwang', when: 1990, play: true, fame: 3,
    blurb: 'A playwright named DHH protests when a white actor is cast as an Asian character, and then by mistake he casts a white actor as an Asian character in his own play.',
    truth: 'Hwang wrote himself into a mix of fact and fiction. Asian American actors really did protest the casting of Miss Saigon in 1990. The investigations of his father’s bank and of scientist Wen Ho Lee in the late 1990s were real too. Marcus, the actor whom he casts, is invented.',
    ties: 'The title refers to yellowface, when white performers wear makeup to play Asian characters. Asian Americans have often been treated as outsiders in their own country, from the Chinese Exclusion Act of 1882 to the suspicion shown in this play.',
    songs: [] },

  { show: 'Les Misérables', yr: 1987, by: 'Claude-Michel Schönberg, Alain Boublil, and Herbert Kretzmer', when: 2019, on: ['aphg:3.6'], fun: true, fame: 5,
    blurb: 'A song about a student uprising in Paris in 1832 became a real protest song in Hong Kong.',
    truth: 'In 2019, huge crowds in Hong Kong marched against a plan to let people be sent to mainland China for trial. Protesters sang this song in the streets and in shopping malls, as others had in Hong Kong in 2014.',
    double: 'In the show, it is sung by French students on a barricade in 1832. In Hong Kong it was about people’s own fight for democracy.',
    songs: [ { t: 'Do You Hear the People Sing?', yt: 'V2NsOOkwWow', who: 'Original London Cast (David Burt)', note: 'Students call on the people of Paris to join their uprising.',
      ties: 'A song written in French, made famous in London, and sung in Hong Kong is a good example of modern diffusion. Recordings and the internet can carry a culture’s ideas across the world in seconds.' } ] },

  { show: 'Come From Away', yr: 2017, by: 'Irene Sankoff and David Hein', when: 2001, on: ['apush:9.6'], fame: 5,
    blurb: 'As stranded passengers wait in Newfoundland after September 11, some of them begin to look at a Muslim passenger with suspicion.',
    truth: 'The show is built from interviews with real people, and some characters combine several of them. The fear was real: reported hate crimes against Muslims in the United States jumped sharply in 2001, and Sikhs and Arab Americans were attacked too.',
    songs: [ { t: 'On the Edge', yt: 'ocgHA7ip26c', who: 'Original Broadway Cast', note: 'Tired and afraid, the passengers start to turn on one another.',
      ties: 'After the attacks, many Americans came together, but some blamed people who had nothing to do with it. It belongs next to other times when fear led to unfair treatment, such as the removal of Japanese Americans in 1942.' } ] },

  { show: 'Lilo & Stitch (film)', yr: 2002, by: 'Mark Keali‘i Ho‘omalu and Alan Silvestri', when: 2002, on: ['apush:7.2'], fiction: true, fame: 5,
    blurb: 'On the island of Kaua‘i, a lonely girl adopts a strange “dog” who is really a runaway experiment from outer space.',
    truth: 'Lilo is invented, but the opening hula song honors two real rulers of Hawai‘i. King Kalākaua brought hula back into public life after missionaries had pushed to ban it. His sister, Queen Lili‘uokalani, was the last ruler.',
    songs: [ { t: 'He Mele No Lilo', yt: 'kvznYJEFh1w', who: 'Film soundtrack (Mark Keali‘i Ho‘omalu and the Kamehameha Schools Children’s Chorus)', note: 'Lilo’s hula class dances to a chant in Hawaiian that names the king and the queen.',
      ties: 'In 1893, American sugar planters and businessmen, backed by U.S. Marines, overthrew Queen Lili‘uokalani. The United States annexed Hawai‘i in 1898, against the wishes of most Native Hawaiians.' } ] },

  { show: 'Coco (film)', yr: 2017, by: 'Kristen Anderson-Lopez and Robert Lopez', when: 2017, on: ['aphg:3.3'], fiction: true, fame: 5,
    blurb: 'Miguel, a Mexican boy whose family has banned music, ends up in the Land of the Dead on Día de Muertos and looks for his great-great-grandfather.',
    truth: 'The family and the Land of the Dead are invented. Día de Muertos is real: families build altars called ofrendas with photos, food, candles, and marigolds. It mixes Indigenous Mexican traditions with Catholic holy days, and customs differ from place to place.',
    songs: [ { t: 'Remember Me (Reunion)', yt: 'KTy2MpmQFSY', who: 'Film soundtrack (Anthony Gonzalez and Ana Ofelia Murguía)', note: 'Miguel sings softly to his great-grandmother. This scene comes near the end of the film.',
      ties: 'Traditions last when older people pass them to younger ones. Día de Muertos has also spread and changed as people move: Mexico City’s big parade began in 2016, after a James Bond film showed one.' } ] },

  { show: 'John Proctor Is the Villain', yr: 2025, by: 'Kimberly Belflower', when: 2018, play: true, fiction: true, fame: 4,
    blurb: 'In a small Georgia town in 2018, girls in a high school English class read The Crucible while the #MeToo movement reaches their own community.',
    truth: 'The school and the students are invented. #MeToo is real: activist Tarana Burke started using the phrase in 2006, and it spread around the world in October 2017. The play deals with sexual misconduct, so it is for mature readers.',
    double: 'It is a play about a play. The Crucible used the Salem trials of 1692 to talk about the 1950s, and this one uses The Crucible to ask who gets believed today.',
    ties: 'It shows how each generation rereads the past. Earlier readers usually saw John Proctor as a hero, and these students look again at how he treats Abigail, a teenage girl who worked for him.',
    songs: [] },

  { show: 'Galileo', yr: 2024, by: 'Michael Weiner, Zoe Sarnak, and Danny Strong', when: 1633, fame: 1,
    blurb: 'In Italy in the 1600s, the astronomer Galileo publishes proof that shakes the old idea of the universe, and he has to face the Catholic Church. This newer musical was first staged in Berkeley, California, in 2024.',
    truth: 'Galileo was real. In 1633 the Roman Inquisition made him take back his claim that Earth moves around the sun, and he spent the rest of his life under house arrest. The show’s songs and private scenes are invented.',
    ties: 'It is the best-known clash of the Scientific Revolution: evidence from a new tool, the telescope, against an authority that people had trusted for centuries. The Church formally admitted its mistake in 1992.',
    songs: [] },
  { show: 'Slam Frank', yr: 2025, by: 'Andrew Fox (music and lyrics) and Joel Sinensky (book)', when: 1942, fame: 1,
    double: 'The story it tells is set in 1942 to 1944, in the Amsterdam hiding place where Anne Frank wrote her diary. What it makes fun of is the 2020s: a community theatre group that retells her story to fit today’s arguments about identity, and the way people argue about it online.',
    blurb: 'Adult satire with strong language, so preview it before using it in class. A very progressive theatre company stages Anne Frank’s story as a hip-hop musical, changing who the characters are, and the show’s jokes are about the people retelling the story as much as the story itself.',
    truth: 'Anne Frank was real. Her family went into hiding in Amsterdam in July 1942, and they were arrested in August 1944. Anne died in the Bergen-Belsen camp in early 1945, when she was 15. Her father, Otto, the only family member to survive, published her diary in 1947. In the musical, Anne is a Latina girl called Anita from a Frankfurt neighborhood, so many of the historical facts are changed on purpose, and the people who made it say its target is political correctness and the theatre world, not Anne Frank. The show is controversial, and critics disagree about whether it succeeds.',
    ties: 'It raises a real history question: who gets to retell the story of the Holocaust, and what is lost when the facts are changed? The Frank family’s real story is that of Jewish Germans who fled to the Netherlands in 1933–34. They were trapped there after Germany invaded in 1940. Pair this with Anne Frank’s real diary and with a survivor’s own account.',
    songs: [] },
  { show: 'The Rocky Horror Picture Show (film)', yr: 1975, by: 'Richard O’Brien', when: 1975, fiction: true, double: 'The film imitates and jokes about the sci-fi and horror B-movies of the 1930s to 1950s, but it belongs to the 1970s, a time of glam rock and the gay liberation movement, which began to bring gay and gender-nonconforming people out into public life.', fame: 4,
    blurb: 'Adult content: it is rated R and has sexual themes, including scenes that many viewers today find disturbing, so preview any clip before using it in class. A cheerful couple is stranded in a storm and meets a flamboyant scientist in a castle. It began as a small London stage show in 1973 and became a film in 1975.',
    truth: 'The characters and the story are invented. The real history is how the film was received. It did poorly at first, then became a hit at midnight screenings that began in New York in 1976, where fans dressed as the characters, called out lines, and danced along. It became one of the longest-running releases in film history. LGBTQ+ audiences in particular treated those screenings as a rare place to be themselves.',
    songs: [ { t: 'Time Warp', yt: '3bew3OxFVF0', who: 'Original film soundtrack (Little Nell, Patricia Quinn, and Richard O’Brien)', note: 'A dance-instruction song that guests teach the newcomers: a jump to the left, a step to the right.',
      ties: 'It is built on the dance-craze songs of the 1950s and 1960s, such as the Twist. Those songs spread dance steps across the country through records and TV, and the film’s fans later turned this one into a ritual that audiences perform together.' } ] },

] });
