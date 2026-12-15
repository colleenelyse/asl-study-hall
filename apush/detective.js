/* asl.cool/apush — 2026-12-13: Picture detective (#detective, #detective/p<period>, #detective/<picid>, #detective/<picid>/hipp, #detective/<picid>/dbq).
   Students study a real primary-source picture from US.pics (pics.js): zoom and pan, find 3-5 hidden clue spots (each zooms in and opens a short note),
   then answer 2-3 HIPP questions (Historical situation, Intended audience, Purpose, Point of view) with teaching feedback, then a DBQ one-liner.
   Only real sources of the time (no recreations, no AI or colorized pictures). Clue spots are placed by percent (x, y) of the picture, checked by eye.
   Pictures with a content warning stay hidden until the student taps "Show the picture". No graphic violence in this activity.
   Teacher Portal id: 'detective'. Period locks: US.core.unitOpen('u' + period). Progress: store.acts.detective[picid] = { c: [clue indexes found], q: {i: 1 or 0}, done }.
   Plain ES5. Uses US.core and US.ui.mc (app.js) and US.pics (pics.js). */
(function () {
  if (!window.US) return;
  var ID = 'detective', KEY = 'aslcool-apush-v1';
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function on() { return !window.ASLF || window.ASLF.show(ID); }
  function RM() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  var HIPP = { H: ['H', 'Historical situation'], I: ['I', 'Intended audience'], P: ['P', 'Purpose'], V: ['P', 'Point of view'] };

  /* ---------- the cases: [x %, y %, title, note] for each clue ---------- */
  var CASES = [
    /* ===== Period 1 ===== */
    { id: 'P1-TILE', p: 1, kind: 'Watercolor', name: 'The Town of Secoton', yr: 'about 1585',
      look: 'An English colonist painted a Secotan town in what is now North Carolina. Look for signs of how the town was planned and fed.',
      clues: [
        [80, 42, 'Three cornfields', 'White labeled three fields: “Their rype corne,” “Their greene corne,” and “Corne newly sprong.” Planting at different times gave the Secotan people food over many months. This was a settled farming town.'],
        [77, 14, 'A hut in the field', 'A small shelter sits on a raised platform in the ripe corn. The 1590 printed version of this picture explains that a watcher sat there to keep birds and animals away from the crop.'],
        [38, 32, 'Longhouses along a street', 'Long houses covered with bark or woven mats line a main street. Homes, fields, and ceremony grounds each have their own place: the town was planned.'],
        [52, 62, '“Their sitting at meate”', 'White’s label says “Their sitting at meate” (meat then meant any meal). People share food on mats along the street.'],
        [76, 74, 'A ceremony', 'Dancers circle posts carved with faces. White’s label calls it a ceremony of prayer with “strange” gestures and songs. He was an outsider describing what he saw, not what it meant to the Secotan.']],
      qs: [
        { k: 'H', q: 'What was happening when John White painted this town, about 1585?',
          c: ['English colonists, sponsored by Sir Walter Raleigh, were trying to start a colony at Roanoke Island.', 'The Jamestown colony had been growing tobacco for decades.', 'The Spanish had conquered the Secotan and built missions in their town.', 'Britain and France were fighting the French and Indian War.'],
          w: ['White came with the Roanoke voyages of the 1580s. His job included drawing the land and its people for the English backers of the colony.', 'Jamestown was not founded until 1607, more than 20 years after this picture.', 'The Spanish did not conquer the coast of North Carolina. The town in this picture is under Secotan control.', 'The French and Indian War began in 1754, about 170 years later.'] },
        { k: 'P', q: 'What was the most likely PURPOSE of White’s pictures?',
          c: ['To show leaders and investors in England what the land and people were like, to support building a colony.', 'To warn England that the land was too poor for farming.', 'To help the Secotan people keep a record of their own history.', 'To sell as souvenirs to tourists.'],
          w: ['White was sent to record what he saw, and his pictures were printed in Europe in 1590 to promote English colonization.', 'The picture shows rich, well-planted fields. It argues the opposite: this land could feed people.', 'White was an English colonist, and his labels are in English. His audience was English, not Secotan.', 'There were no tourists. This was a report for colony backers.'] },
        { k: 'V', q: 'Which detail best shows White’s point of view as an outsider?',
          c: ['His English label calls a ceremony “strange” and describes it as he saw it.', 'He drew the cornfields in three stages of growth.', 'He drew bark covering on the houses.', 'He showed a main street through the town.'],
          w: ['Calling a ceremony “strange” tells us how it looked to an English visitor. The Secotan would have explained it very differently.', 'This is careful observation of farming, not a sign of his outsider view.', 'This is a careful record of building materials, not his opinion.', 'This is a fact about the town’s layout, not his point of view.'] }],
      dbq: 'Use it as evidence that Native peoples of the Southeast lived in settled farming towns before English colonization. Source it: White worked for the backers of the colony, so he had reasons to make the land look rich and promising.' },

    { id: 'P1-19', p: 1, kind: 'Painted book page', name: 'The founding of Tenochtitlan (Codex Mendoza)', yr: 'about 1541',
      look: 'Mexica artists painted this page about 20 years after the Spanish conquest, for the Spanish king. Look for the city, its leaders, and its wars.',
      clues: [
        [48, 33, 'Eagle on a cactus', 'An eagle stands on a prickly pear cactus growing from a stone. In Mexica tradition, this was the sign that showed where to build their city. The same image is on Mexico’s flag today.'],
        [25, 14, 'Blue bands of water', 'The blue bands are water. Tenochtitlan was built on an island in Lake Texcoco, and canals divided the city into four parts.'],
        [31, 42, 'Tenoch and the founders', 'Seated leaders surround the eagle. The man just left of the cactus is labeled “tenuch”: Tenoch, a founding leader. The small handwritten words are Spanish notes, added so Spanish readers could follow the Mexica pictures.'],
        [7, 50, 'A border of years', 'The blue border is a count of years, drawn with Mexica year signs. It records the time of Tenoch’s rule. The Mexica kept careful records of time.'],
        [40, 76, 'Conquered towns', 'Warriors defeat two nearby towns, labeled in Spanish “colhuacan pueblo” and “tenayucan pueblo.” A tilted, smoking temple was the Mexica sign for a conquered town. The Mexica grew powerful by conquest and tribute.']],
      qs: [
        { k: 'I', q: 'The Codex Mendoza was made for the Spanish viceroy to send to King Charles V. Who was its intended audience?',
          c: ['Spanish officials and the king, who wanted to understand the people they now ruled.', 'Mexica priests in Tenochtitlan.', 'English colonists in Virginia.', 'Ordinary readers who bought copies in bookstores.'],
          w: ['That is why Spanish notes explain the pictures. The book was a report about the empire Spain had conquered.', 'It was made to be sent to Spain, and its notes are in Spanish, not Nahuatl.', 'There were no English colonies in Virginia until 1607.', 'It was a single handmade book, not a printed one for sale.'] },
        { k: 'V', q: 'Native artists painted the pictures. Why does that matter for a historian?',
          c: ['The page shows how the Mexica told their own founding story, even though it was made under Spanish rule.', 'It means the page has no connection to the Spanish.', 'It proves the Spanish never changed Mexica life.', 'It means the dates must be wrong.'],
          w: ['The style and symbols are Mexica. But the book was made for Spanish rulers, so historians read it as both a Native source and a colonial report.', 'The Spanish notes and the purpose (a gift for the king) tie it closely to Spanish rule.', 'The book was made after the conquest, when Spanish rule was changing Mexica life a great deal.', 'Mexica artists kept careful year counts. Who made a source does not make its dates wrong.'] }],
      dbq: 'Use it as evidence that the Mexica built a complex empire with a planned capital, records, and conquests. Source it: Native artists made it for the Spanish king after the conquest, so it is both a Mexica story and a colonial report.' },

    { id: 'P1-21', p: 1, kind: 'Painting', name: 'A casta painting', yr: 'about 1763',
      look: 'Miguel Cabrera painted this as part of a numbered series about the people of New Spain (Mexico). Look at the labels and at how each person is shown.',
      clues: [
        [55, 3, 'The label and number', 'The title reads “De Español y Mulata, Morisca”: a Spaniard and a mulata (a woman of African and Spanish ancestry) have a “morisca” daughter. The number 5 shows this is one painting in a ranked series of 16.'],
        [62, 30, 'The Spanish father', 'The father wears a wide hat and a dark cape. In casta series, Spaniards were placed at the top of the ranking.'],
        [27, 32, 'The mother', 'The mother wears a fine shawl and dress. Cabrera shows a comfortable family, which made the system of mixing look calm and orderly.'],
        [42, 52, 'The daughter’s label', 'The daughter’s casta is decided by her parents’ ancestry. In New Spain, casta could affect taxes, jobs, and social standing, though in daily life the lines were not always strict.'],
        [65, 95, 'Avocados', 'Cut avocados, a food native to the Americas, lie at the bottom. Many casta paintings showed local foods, because they were made to show New Spain to curious viewers, many of them in Spain.']],
      qs: [
        { k: 'P', q: 'What was the main purpose of casta paintings like this one?',
          c: ['To show and sort the mixed population of New Spain into ranked groups by ancestry.', 'To argue that everyone in New Spain was equal.', 'To make a portrait of a specific, named family.', 'To recruit settlers to the English colonies.'],
          w: ['The numbered labels place each mix of Spanish, Native, and African ancestry in a ranked order.', 'The numbers and labels rank people, which is the opposite of equality.', 'Casta paintings show types of people with labels, not named individuals.', 'This is Spanish colonial art about New Spain. It has nothing to do with English colonies.'] },
        { k: 'I', q: 'Many casta series were sent to Spain. What does that suggest about their audience?',
          c: ['Wealthy Europeans who were curious about life in Spain’s American colonies.', 'Enslaved Africans working on sugar plantations.', 'Native farmers in rural villages.', 'Leaders of the American Revolution.'],
          w: ['These expensive paintings were made for elite viewers, often in Spain, which is why they show an orderly, exotic picture of New Spain.', 'Enslaved workers did not buy expensive paintings. The paintings were about them, not for them.', 'Rural villagers were not the buyers of costly painting sets.', 'The American Revolution came later, and this was Spanish colonial art.'] }],
      dbq: 'Use it as evidence that Spain built a racial hierarchy in its colonies (the casta system). Source it: it was painted for elite viewers, so it shows an orderly ideal more than real daily life.' },

    /* ===== Period 2 ===== */
    { id: 'P2-14', p: 2, kind: 'Printed diagram', name: 'Description of a Slave Ship', yr: '1789',
      look: 'British abolitionists printed this plan of the slave ship Brookes. Look at how the people are drawn and at the words printed with them.',
      clues: [
        [60, 50, 'The lower deck', 'This bird’s-eye view shows the lower deck. Each tiny figure is a captive African, drawn lying side by side with almost no space between them.'],
        [15, 13, 'The end view', 'This cut-away view shows the ship from the end. Shelves called platforms were built between the decks so even more people could be packed in.'],
        [20, 78, 'Exact measurements', 'The text gives the ship’s measurements in feet and inches. Abolitionists used exact numbers so readers and lawmakers could not wave the picture away as exaggeration.'],
        [50, 4, 'A calm title', 'The plain title, “Description of a Slave Ship,” sounds like a technical report. That calm style makes the horror in the drawing even stronger.'],
        [88, 97, 'The printer', 'The bottom line says it was printed in London by James Phillips, a Quaker printer who worked for the Society for Effecting the Abolition of the Slave Trade.']],
      qs: [
        { k: 'P', q: 'Why did British abolitionists print this diagram in 1789?',
          c: ['To turn the public and Parliament against the Atlantic slave trade.', 'To teach ship captains how to load cargo.', 'To advertise voyages to the Americas.', 'To celebrate Britain’s trade with Africa.'],
          w: ['It was printed by an antislavery society and copied widely in Britain and the United States to build support for ending the trade.', 'It was printed by an antislavery society, not shipping companies. Its goal was to shock readers.', 'Nothing in it invites travel. It shows the suffering of captives.', 'Its makers wanted to END the slave trade, not celebrate it.'] },
        { k: 'H', q: 'Campaigns that used images like this helped lead to which result?',
          c: ['In 1807, Britain’s Parliament voted to abolish the British slave trade.', 'In 1789, Britain freed every enslaved person in its colonies.', 'The U.S. Civil War began in 1789.', 'The U.S. Constitution banned slavery in 1787.'],
          w: ['Parliament banned the British slave trade in 1807, and the U.S. banned bringing in enslaved people in 1808. Slavery itself went on longer.', 'Britain did not free enslaved people in most of its colonies until an 1833 law.', 'The Civil War began in 1861.', 'The Constitution protected the slave trade until 1808 and did not ban slavery. The 13th Amendment did that in 1865.'] }],
      dbq: 'Use it as evidence of the brutal conditions of the Middle Passage and of the transatlantic movement to end the slave trade. Source it: abolitionists made it to persuade, but its exact measurements were meant to show facts. It shows captives only as packed bodies, so it leaves out how Africans resisted, such as revolts on board ships.' },

    { id: 'P2-21', p: 2, kind: 'Watercolor', name: 'The Old Plantation', yr: 'about 1785 to 1795',
      look: 'This rare picture shows enslaved people in South Carolina at a gathering of their own. Look for music, dance, and dress.',
      clues: [
        [80, 62, 'An early banjo', 'This instrument with a gourd body is an early banjo. The banjo came from West African stringed instruments that enslaved people rebuilt in the Americas.'],
        [93, 63, 'A drum', 'A small drum, another link to West Africa. After the Stono Rebellion (1739), South Carolina’s Negro Act of 1740 banned enslaved people from using drums and horns, because enslavers feared they could signal a revolt.'],
        [48, 60, 'Dancers with a stick and scarves', 'A man and women dance with a stick and scarves. Historians still debate whether this shows a wedding or another celebration, but the dance has roots in West African traditions.'],
        [27, 27, 'The big house and the river', 'In the background are the planter’s house and a river. Large South Carolina plantations along rivers grew rice and indigo with the labor of enslaved people.'],
        [35, 37, 'Headwraps', 'Many people wear headwraps with European-style clothes. Enslaved people blended African and European ways into a culture of their own.']],
      qs: [
        { k: 'V', q: 'What makes this watercolor a rare source?',
          c: ['It shows enslaved people’s own culture and community, not only their work for enslavers.', 'It was painted by an enslaved person who signed it.', 'It is a photograph.', 'It shows a plantation in New England.'],
          w: ['Most pictures of slavery show labor or were made to sell or attack slavery. This one shows music, dance, and community.', 'It is not signed. Historians think it was probably painted by John Rose, a white plantation owner.', 'Photography was not invented until the 1830s. This is a watercolor painting.', 'It shows South Carolina, where rice and indigo plantations depended on enslaved labor.'] },
        { k: 'H', q: 'What does this scene suggest about life for enslaved people in South Carolina in the late 1700s?',
          c: ['Even under slavery, people kept and rebuilt African traditions in music, dance, and dress.', 'Enslaved people had no culture of their own.', 'Slavery in South Carolina had ended by 1785.', 'Most enslaved people in South Carolina had been born in England.'],
          w: ['Enslaved Africans and their children built a distinct African American culture, shown here by the banjo, drum, dance, and headwraps.', 'The painting shows the opposite: a strong culture with African roots.', 'Slavery in South Carolina lasted until the end of the Civil War in 1865.', 'Enslaved people in South Carolina came from West and Central Africa or were born in the colonies.'] }],
      dbq: 'Use it as evidence that enslaved Africans built a distinct African American culture. Source it: the painter was probably a white slaveholder, so ask what he chose to show and what he left out, such as the hard labor of the rice fields.' },

    { id: 'P2-TILE', p: 2, kind: 'Map', name: 'John Smith’s map of Virginia', yr: '1612',
      look: 'Captain John Smith of Jamestown published this map in England. Look at who is shown living on the land and who claims it.',
      clues: [
        [10, 18, 'Powhatan in his longhouse', 'Powhatan, the paramount chief, sits in state. The caption says he “Held this state & fashion when Capt. Smith was delivered to him prisoner 1607.” The English arrived in a land with powerful leaders.'],
        [86, 35, 'A Susquehannock man', 'A note beside him calls the Susquehannocks “a Gyant like people.” Smith mixed real information with wonder to excite English readers.'],
        [60, 22, 'The royal coat of arms', 'The coat of arms of King James I claims Virginia for England, even though the map is full of Native nations.'],
        [89, 7, 'The map key', 'The key shows marks for “Kings howses” and “Ordinary howses.” Smith marked dozens of Native towns, because the English depended on them for food and trade.'],
        [40, 40, 'POWHATAN across the land', 'The name POWHATAN stretches across the map. It names the Powhatan paramount chiefdom, about 30 Algonquian-speaking groups under one leader.']],
      qs: [
        { k: 'P', q: 'Smith published this map in England in 1612. What was its most likely purpose?',
          c: ['To promote the Virginia colony by showing English readers and investors its land, rivers, and peoples.', 'To help the Powhatan defend their land from the English.', 'To mark where Spanish gold mines were.', 'To set the border between Virginia and New France.'],
          w: ['The Virginia Company needed money and settlers. Smith’s map and book made the colony look promising, and made Smith look important.', 'Smith was an English colony leader. The map helped the English, not the Powhatan.', 'The map shows Chesapeake rivers and Native towns, not Spanish mines.', 'The map does not set a border with New France.'] },
        { k: 'H', q: 'The map shows many Native towns. What does that tell us about Jamestown’s situation?',
          c: ['The English settled inside a land already full of organized Native nations that they had to deal with.', 'The land was empty when the English arrived.', 'The Powhatan had already been conquered by Spain.', 'Native towns were only on the far western edge of the map.'],
          w: ['Jamestown (1607) sat inside the Powhatan chiefdom. Trade, conflict, and the marriage of Pocahontas and John Rolfe all came from that situation.', 'The many town marks show the land was not empty.', 'Spain never conquered the Powhatan.', 'Native towns appear all over the map, especially along the rivers near Jamestown.'] }],
      dbq: 'Use it as evidence that Jamestown was founded inside the powerful Powhatan chiefdom. Source it: Smith was promoting Virginia and himself, so he made the land look rich and his adventures look grand.' },

    /* ===== Period 3 ===== */
    { id: 'P3-TILE', p: 3, kind: 'Political cartoon', name: 'Join, or Die', yr: '1754',
      look: 'Benjamin Franklin printed this woodcut in the Pennsylvania Gazette. Look at the labels on the snake and at what is missing.',
      clues: [
        [68, 40, 'The head: N.E.', 'The head is labeled N.E., New England, as one piece. The other pieces are single colonies: N.Y., N.J., P. (Pennsylvania), M. (Maryland), V. (Virginia), N.C., and S.C.'],
        [16, 37, 'What is missing?', 'Georgia and Delaware are not shown. Delaware was then governed together with Pennsylvania, and Georgia was the newest and smallest colony.'],
        [45, 42, 'A cut-up snake', 'A popular belief said a cut snake could come back to life if its pieces were joined before sunset. Franklin’s message: united, the colonies survive.'],
        [48, 61, 'JOIN, or DIE.', 'In 1754 Franklin was not talking about independence. He wanted the colonies to unite against France and its Native allies.'],
        [40, 21, 'The news story above', 'The article above warns of French moves that would end “in the Destruction of the British Interest, Trade and Plantations in America.” The cartoon ran with Franklin’s report about the French on the Ohio frontier.']],
      qs: [
        { k: 'H', q: 'What was happening when Franklin printed this in May 1754?',
          c: ['France and Britain were competing for the Ohio Valley, and the French and Indian War was beginning.', 'Parliament had just passed the Stamp Act.', 'The colonies had declared independence.', 'The states were debating the Constitution.'],
          w: ['Fighting in the Ohio Valley began in 1754, and that summer colonial delegates met at the Albany Congress, where Franklin proposed a plan of union.', 'The Stamp Act came in 1765, eleven years later.', 'Independence was declared in 1776.', 'The Constitution was debated in 1787 and 1788.'] },
        { k: 'P', q: 'What did Franklin want the colonies to do?',
          c: ['Unite for defense, as in his Albany Plan of Union.', 'Break away from Britain.', 'Stop trading with Britain.', 'Each defend itself alone.'],
          w: ['The Albany Plan would have joined the colonies under one council for defense. The colonial assemblies rejected it.', 'That came later. In 1754 Franklin wanted the colonies to unite as loyal British subjects against France.', 'Boycotts of British goods began in the 1760s, against British taxes.', 'The cartoon says the opposite: divided, the colonies die.'] },
        { k: 'V', q: 'Patriots reprinted the snake in the 1760s and 1770s. Why did it still work?',
          c: ['The message, unite or be destroyed, now fit resistance against British taxes and laws.', 'Franklin had changed the labels to names of British cities.', 'The French had taken over the colonies.', 'It was now used to sell newspapers about sports.'],
          w: ['The same image took on a new meaning: unity against Britain itself. That is a good example of change over time.', 'The colonial labels stayed. What changed was the enemy.', 'Britain won the French and Indian War in 1763, and France lost its North American mainland lands.', 'The snake was a political symbol of colonial unity.'] }],
      dbq: 'Use it as evidence of early attempts at colonial unity (the Albany Plan, 1754), and show change over time: the same image later stood for unity against Britain.' },

    { id: 'P3-09', p: 3, kind: 'Political cartoon', name: 'A Society of Patriotic Ladies at Edenton', yr: '1775',
      look: 'A London print shop made fun of women in Edenton, North Carolina, who joined the boycott of British tea. Look at how the artist shows them.',
      clues: [
        [47, 70, 'The pledge', 'A woman signs the pledge. In October 1774, 51 women in Edenton signed a statement supporting the boycott of British tea and goods.'],
        [8, 48, 'Emptying the tea', 'Women empty tea canisters. The cartoon mocks the boycott, but boycotts were a real weapon: they hurt British merchants.'],
        [54, 46, 'A man flirts', 'A man leans in to flirt with one of the women. The British artist suggests women in politics would be distracted and easy to fool.'],
        [62, 80, 'A child left on the floor', 'A child is left on the floor under the table, with a dog nearby. The joke: women who take part in politics neglect their homes and children.'],
        [76, 43, 'Who is serving?', 'A Black woman, probably enslaved, stands behind the table serving the signers. She is part of the scene but not part of the protest: a reminder of who was left out of “liberty.”']],
      qs: [
        { k: 'V', q: 'This cartoon was printed in London in 1775. What was the artist’s point of view?',
          c: ['A British critic mocking colonial women who joined the boycott.', 'A Patriot from Edenton praising the women.', 'A neutral reporter with no opinion.', 'A French ally cheering the colonists.'],
          w: ['The messy room, the neglected child, and the flirting man are all meant to make the women look foolish.', 'A Patriot would not draw the women as foolish and neglectful.', 'The jokes show a strong opinion against the women.', 'It was printed in London, and it mocks the colonists.'] },
        { k: 'H', q: 'What were the women of Edenton supporting?',
          c: ['The boycott of British goods that colonial leaders, including the First Continental Congress, called for in 1774.', 'The repeal of the Stamp Act in 1766.', 'The Declaration of Independence.', 'Ratifying the Constitution.'],
          w: ['North Carolina’s leaders (August 1774) and the Continental Association (October 1774) asked colonists to stop buying British goods. Women ran households, so their choices made boycotts work.', 'The Edenton pledge came in 1774, eight years after the Stamp Act was repealed.', 'The Declaration came in 1776, two years after the pledge.', 'The Constitution was ratified in 1787 and 1788.'] }],
      dbq: 'Use it as evidence that women took part in resistance through boycotts. Source it: the British artist meant to mock them, so even a hostile source shows the protest was real enough to notice.' },

    { id: 'P3-35', p: 3, kind: 'Newspaper cartoon', name: 'The Federal Pillars', yr: '1788',
      look: 'A Boston newspaper ran this woodcut while the states were voting on the Constitution. Look at the pillars and the words around them.',
      clues: [
        [25, 62, 'Five standing pillars', 'The pillars are labeled DEL., PEN., N.JER., GEOR., and CON.: the first five states to ratify, in order, from December 1787 to January 1788.'],
        [75, 50, 'A hand from the clouds', 'A hand from the clouds raises the MASS. pillar, as if heaven approves. Massachusetts, where this paper was printed, ratified on February 6, 1788, by a close vote of 187 to 168.'],
        [32, 41, 'Arches and stars', 'Arches with stars join the pillars. Each state that ratifies makes the whole building stronger.'],
        [22, 88, 'The motto', '“UNITED THEY STAND—DIVIDED FALL.” Supporters of the Constitution argued that the Articles of Confederation left the states weak and divided.'],
        [72, 94, 'News by ship', 'The news below says a ship arriving at Cape Ann brought word from Georgia. In 1788, news of each state’s vote traveled by ship and horse.']],
      qs: [
        { k: 'H', q: 'How many states had to ratify before the Constitution could take effect?',
          c: ['Nine of the thirteen.', 'All thirteen.', 'Seven.', 'A majority of all voters in the country.'],
          w: ['Article VII said nine states. New Hampshire became the ninth in June 1788.', 'Changing the Articles needed all 13 states. The Constitution’s writers chose nine on purpose so one state could not block it.', 'Seven was not enough. Article VII required nine.', 'Each state voted in a special convention. There was no national popular vote.'] },
        { k: 'V', q: 'What was this newspaper’s point of view?',
          c: ['Federalist: it supported ratifying the Constitution.', 'Anti-Federalist: it opposed the Constitution.', 'Loyalist: it wanted to return to British rule.', 'It had no opinion about the Constitution.'],
          w: ['The rising pillars, the hand from heaven, and the motto all cheer the Constitution on.', 'An Anti-Federalist paper would not celebrate each state that ratified.', 'By 1788 the Revolution was over, and the cartoon is about the new national government.', 'The motto and the hand from the clouds show strong support.'] }],
      dbq: 'Use it as evidence of the ratification debate and of Federalist arguments for a stronger union. Source it: a pro-Constitution Boston paper printed it to build momentum while states, including Massachusetts, were still deciding.' },

    /* ===== Period 4 ===== */
    { id: 'P4-33', p: 4, kind: 'Political cartoon', name: 'King Andrew the First', yr: 'about 1833',
      look: 'Andrew Jackson’s opponents made this cartoon. Look at what he wears, what he holds, and what he stands on.',
      clues: [
        [52, 14, 'A crown and royal robes', 'Jackson wears a crown and robes. Americans had fought a revolution against a king, so calling a president a king was a serious charge.'],
        [78, 41, 'VETO', 'He holds a paper labeled VETO. Jackson vetoed more bills than all six presidents before him combined, including the 1832 bill to recharter the Second Bank of the United States.'],
        [38, 84, 'The torn Constitution', 'He stands on a torn “Constitution of the United States.” His critics said he ignored the limits on a president’s power.'],
        [72, 86, 'More torn papers', 'Other papers under his feet say “Internal Improvements” and “U.S. Bank.” Jackson vetoed the Maysville Road bill (1830) and the Bank recharter (1832).'],
        [50, 3, '“Born to Command”', 'The words around him, “Born to Command,” “Of Veto Memory,” and “Had I Been Consulted,” mock him as a man who thought nothing could happen without him.']],
      qs: [
        { k: 'V', q: 'Who most likely made this cartoon?',
          c: ['Jackson’s opponents, who soon formed the Whig Party.', 'Jackson’s Democratic supporters.', 'The Federalist Party.', 'The British government.'],
          w: ['The Whigs took their name from British Whigs, who had opposed the power of kings. Calling Jackson “King Andrew” fit that idea.', 'His supporters showed him as a hero of the common man, not a king.', 'The Federalist Party had faded away by the 1820s.', 'This is an American cartoon about American politics.'] },
        { k: 'H', q: 'Which action by Jackson does this cartoon most directly attack?',
          c: ['His veto of the bill to recharter the Second Bank of the United States.', 'His signing of the Missouri Compromise.', 'His purchase of Louisiana.', 'His support for the Tariff of 1816.'],
          w: ['The 1832 Bank veto, and his use of the veto in general, made opponents call him a tyrant.', 'The Missouri Compromise (1820) came before Jackson was president.', 'Jefferson bought Louisiana in 1803.', 'The Tariff of 1816 was passed under President Madison.'] }],
      dbq: 'Use it as evidence of growing opposition to Jackson’s use of executive power and the rise of the Whig Party. Source it: it was made by his political enemies, so it shows their fears, not a neutral view.' },

    { id: 'P4-34', p: 4, kind: 'Political cartoon', name: 'General Jackson Slaying the Many Headed Monster', yr: '1836',
      look: 'This cartoon shows the “Bank War.” Look at the monster’s heads and at who is fighting it.',
      clues: [
        [57, 33, 'The biggest head', 'The largest head, in a top hat, is Nicholas Biddle, president of the Second Bank of the United States.'],
        [35, 42, 'Heads with state names', 'Smaller heads have state labels, like “Delaware” and “N. York.” They stand for the Bank’s branches around the country.'],
        [18, 35, 'Jackson attacks', 'Jackson swings his cane at the heads. To his supporters, he was a hero fighting a dangerous “money power” for ordinary people.'],
        [46, 49, 'A helper', 'Martin Van Buren, Jackson’s vice president, helps fight the snake. Van Buren won the presidency in 1836, the year of this cartoon.']],
      qs: [
        { k: 'V', q: 'Compare this cartoon with “King Andrew the First.” What is THIS cartoon’s point of view?',
          c: ['Pro-Jackson: it shows him as a hero slaying a monster.', 'Anti-Jackson: it shows him as a tyrant.', 'Pro-Bank: it shows the Bank as a helpful friend.', 'Neutral: it shows no opinion.'],
          w: ['A monster is something to destroy. The same Bank War looks heroic here and tyrannical in “King Andrew.”', 'That is “King Andrew the First.” Here Jackson is the hero.', 'Drawing the Bank as a many-headed monster is an attack on it.', 'A hero fighting a monster is a strong opinion.'] },
        { k: 'H', q: 'What happened to the Second Bank after Jackson’s veto?',
          c: ['Jackson moved federal money to state “pet banks,” and the Bank’s national charter ran out in 1836.', 'Congress overrode the veto.', 'The Bank became the Federal Reserve.', 'The Supreme Court ordered the Bank closed.'],
          w: ['Without the Bank’s control, state banks lent freely, which helped lead to the Panic of 1837.', 'Congress did not have the two-thirds vote needed to override.', 'The Federal Reserve was created much later, in 1913.', 'The Supreme Court had upheld the Bank in McCulloch v. Maryland (1819).'] }],
      dbq: 'Pair it with “King Andrew the First” to show both sides of the Bank War. Sourcing point: two cartoons of the same events give opposite views, because each reflects its maker’s party.' },

    { id: 'P4-24', p: 4, kind: 'Print', name: 'Uncle Sam’s Youngest Son, Citizen Know Nothing', yr: '1854',
      look: 'This print shows the ideal member of the Know-Nothing Party. Look at the words and symbols around him.',
      clues: [
        [50, 12, '“Uncle Sam’s Youngest Son”', 'The title calls him Uncle Sam’s son. The Know-Nothings said only native-born Americans were the country’s true sons.'],
        [50, 40, 'The ideal American', 'He is drawn young, handsome, and serious. In this print, the ideal American is native-born, white, and Protestant.'],
        [14, 55, 'The flag', 'The American flag drapes the frame. The party wrapped its anti-immigrant message in patriotism.'],
        [50, 74, 'CITIZEN', 'The word CITIZEN matters: the Know-Nothings wanted immigrants to wait 21 years, instead of 5, to become citizens and vote.']],
      qs: [
        { k: 'H', q: 'Why did the Know-Nothing Party grow in the 1850s?',
          c: ['Large numbers of Irish and German immigrants, many of them Catholic, arrived in the 1840s and 1850s.', 'Chinese immigrants were the largest group arriving on the East Coast.', 'The Civil War had just ended.', 'Immigration had stopped completely.'],
          w: ['The Irish famine and unrest in Germany brought millions. Many native-born Protestants feared Catholic immigrants’ votes and competition for jobs.', 'Chinese immigrants came mainly to California, and the big target of 1850s nativism was Irish and German Catholics.', 'The Civil War began in 1861, years after this print.', 'Immigration was booming, which is what the Know-Nothings were reacting to.'] },
        { k: 'P', q: 'What was the purpose of this print?',
          c: ['To celebrate the Know-Nothing ideal of a native-born, Protestant American citizen.', 'To welcome Irish immigrants.', 'To argue against slavery.', 'To advertise a clothing store.'],
          w: ['Everything in it, from the title to the flag, presents the native-born man as the true American.', 'The Know-Nothings opposed Irish Catholic immigration.', 'The print is about immigration and citizenship, not slavery.', 'It is political art about a party’s ideal citizen.'] }],
      dbq: 'Use it as evidence of 1850s nativism against Irish and German Catholic immigrants, and connect it to later nativism, like the Chinese Exclusion Act (1882) and the 1924 quota law.' },

    /* ===== Period 5 ===== */
    { id: 'P5-BAN', p: 5, kind: 'Painting', name: 'American Progress', yr: '1872',
      look: 'John Gast painted this picture of westward expansion. Look at who moves west, who flees, and where the light falls.',
      clues: [
        [44, 28, 'Columbia and her book', 'The giant woman, Columbia, stands for the United States. She carries a schoolbook: the painter links expansion with education and “civilization.”'],
        [86, 55, 'Railroads and telegraph', 'Railroads, a stagecoach, and telegraph wires (which Columbia strings as she flies) move west. The first transcontinental railroad was finished in 1869.'],
        [15, 68, 'Native people fleeing', 'Native Americans flee ahead of her into darkness. The painting shows them only as disappearing, not as nations with homelands and choices of their own.'],
        [12, 48, 'Bison running', 'Bison run ahead of the settlers. Within about 15 years of this painting, hunters had nearly wiped out the great herds that Plains nations depended on.'],
        [20, 15, 'Light and dark', 'The east (right) is bright and the west (left) is dark and stormy. To the painter, light means “civilization” arriving.']],
      qs: [
        { k: 'P', q: 'George Crofutt, who published travel guides to the West, paid for this painting and sold prints of it. What was its most likely purpose?',
          c: ['To celebrate westward expansion and encourage Americans to travel and settle in the West.', 'To protest the treatment of Native Americans.', 'To warn settlers that the West was too dangerous.', 'To record one real battle.'],
          w: ['A guidebook publisher wanted people excited about the West. The painting shows expansion as bright, modern, and destined.', 'The painting shows Native people fleeing as part of “progress.” It does not protest it.', 'Everything moving west is drawn as bright and successful.', 'Columbia is a symbol. This is not a picture of one real event.'] },
        { k: 'V', q: 'Whose point of view does the painting leave out?',
          c: ['Native Americans, who appear only as fleeing, not as nations defending their homelands.', 'White settlers.', 'Railroad builders.', 'Farmers.'],
          w: ['In the 1870s, Plains nations such as the Lakota were fighting to keep their land. The painting turns that struggle into a picture of people simply getting out of the way.', 'Settlers are at the center of the painting.', 'Trains and tracks are a big part of the picture.', 'Farmers plowing the land are shown on the right.'] }],
      dbq: 'Use it as evidence of Manifest Destiny. Source it: it was made to sell western travel, so it celebrates expansion and leaves out Native resistance, like the wars on the Plains in the 1870s.' },

    { id: 'P5-32', p: 5, kind: 'Cartoon map', name: 'Scott’s Great Snake', yr: '1861',
      look: 'This map from Cincinnati, Ohio, shows the Union’s first plan to win the Civil War. Follow the snake.',
      clues: [
        [82, 55, 'The Atlantic coast', 'The snake wraps the Atlantic coast. This is the Union blockade: Navy ships would stop the South from selling cotton abroad and buying weapons.'],
        [57, 80, 'The Gulf of Mexico', 'The snake also circles the Gulf of Mexico, blocking ports like New Orleans and Mobile.'],
        [39, 41, 'The Mississippi River', 'The snake’s head reaches the Mississippi River. Controlling the river would split the Confederacy in two. The Union finished that job in July 1863, when Vicksburg surrendered.'],
        [57, 40, '“Armed Neutrality”', 'Kentucky is labeled “Armed Neutrality.” Border states that allowed slavery but stayed in the Union were key to Lincoln’s plans.'],
        [55, 29, 'The industrial North', 'Northern states show trains and factories. The North’s industry and railroads gave it a big advantage in a long war.']],
      qs: [
        { k: 'H', q: 'What did General Winfield Scott’s plan aim to do?',
          c: ['Squeeze the Confederacy with a naval blockade and control of the Mississippi River.', 'Capture Richmond in one quick battle.', 'Get Britain to join the war on the Union side.', 'Buy the Southern states’ cotton fields.'],
          w: ['Newspapers mocked it as the “Anaconda Plan,” a snake that slowly squeezes its prey. In the end, the blockade and the Mississippi were key to Union victory.', 'Many Northerners wanted a quick march on Richmond, but Scott’s plan was slow pressure.', 'Britain stayed neutral. The plan was about Union military strategy.', 'The plan was military, not a purchase.'] },
        { k: 'V', q: 'This cartoon was published in Cincinnati, Ohio, in 1861. What view does it show?',
          c: ['A Northern view that the Union could surround and strangle the Confederacy.', 'A Confederate view of victory.', 'A British view of the cotton trade.', 'A view that the war would end in a draw.'],
          w: ['A Union-state publisher showed the snake tightening around the South.', 'Ohio was a Union state, and the snake is crushing the South.', 'It was made in Ohio about Union strategy.', 'The snake squeezing its prey suggests a Union win.'] }],
      dbq: 'Use it as evidence of Union strategy, and connect it to results: the blockade and the fall of Vicksburg (1863) slowly weakened the Confederacy.' },

    { id: 'P5-43', p: 5, kind: 'Magazine engraving', name: 'The First Vote', yr: '1867',
      look: 'Harper’s Weekly put this on its front page. Look at the three men in line and how the artist shows them.',
      clues: [
        [40, 50, 'The first voter', 'An older man in work clothes drops in his ballot: a working craftsman. The artist shows Black voters as hardworking citizens.'],
        [60, 45, 'A well-dressed voter', 'Next in line is a well-dressed man, perhaps a businessman from the city. Black voters came from many walks of life.'],
        [77, 52, 'A Union soldier', 'A Union soldier waits his turn. About 180,000 Black men served in the Union army, and many said that fighting for the nation had earned them the vote.'],
        [16, 55, 'The ballot boxes', 'Glass ballot boxes sit on a table, watched by a white election official.'],
        [50, 15, 'Harper’s Weekly', 'Harper’s Weekly, a popular Northern magazine that supported the Republicans, ran this on November 16, 1867.']],
      qs: [
        { k: 'H', q: 'What made it possible for Black men to vote across the South in 1867?',
          c: ['The Reconstruction Acts of 1867, which required Southern states to let Black men vote.', 'The 15th Amendment, ratified in 1870.', 'The Emancipation Proclamation of 1863.', 'The Compromise of 1877.'],
          w: ['Congress’s Reconstruction Acts put the South under military districts and required new state constitutions with Black men’s right to vote.', 'The 15th Amendment came three years after this picture.', 'The Emancipation Proclamation freed enslaved people in Confederate areas. It did not give anyone the vote.', 'The Compromise of 1877 ended Reconstruction, and Black voting rights were soon taken away.'] },
        { k: 'I', q: 'Who was the main audience for this picture?',
          c: ['Northern readers of a national magazine.', 'Confederate veterans.', 'Members of the Ku Klux Klan.', 'Voters in Britain.'],
          w: ['Harper’s Weekly was read mostly in the North. The picture asked those readers to see Black men as worthy citizens.', 'The magazine was a Northern, pro-Republican paper.', 'The Klan fought Black voting. This picture celebrates it.', 'It is an American magazine about American voting.'] }],
      dbq: 'Use it as evidence of the expansion of political rights during Reconstruction. Source it: a pro-Republican Northern magazine chose to show Black voters as dignified citizens.' },

    /* ===== Period 6 ===== */
    { id: 'P6-02', p: 6, kind: 'Political cartoon', name: 'The Bosses of the Senate', yr: '1889',
      look: 'Joseph Keppler drew this for Puck magazine. Look at the doors, the signs, and who is bigger than whom.',
      clues: [
        [21, 23, 'The People’s Entrance', 'The “People’s Entrance” is marked CLOSED. Ordinary Americans are locked out.'],
        [88, 10, 'Entrance for Monopolists', 'The other door is wide open: “Entrance for Monopolists.”'],
        [52, 20, 'The sign', 'The sign says “This is a Senate of the Monopolists, by the Monopolists and for the Monopolists!” It twists Lincoln’s Gettysburg Address: government “of the people, by the people, for the people.”'],
        [60, 46, 'Giant money bags', 'Huge money bags in top hats are labeled with trusts: Standard Oil, Copper, Steel Beam, Sugar, Coal, and more. A trust joined many companies under one control to end competition.'],
        [40, 70, 'Tiny senators', 'The senators are small and busy at their desks while the trusts watch over them.']],
      qs: [
        { k: 'H', q: 'In 1889, how were U.S. senators chosen?',
          c: ['By state legislatures, which made it easier for big business to influence them.', 'By direct popular vote.', 'By the president.', 'By the House of Representatives.'],
          w: ['Until the 17th Amendment (1913), state legislatures chose senators. Reformers said this let rich interests buy seats.', 'Direct election of senators began with the 17th Amendment in 1913.', 'Presidents do not choose senators.', 'The House has never chosen senators.'] },
        { k: 'P', q: 'What does Keppler want readers to believe?',
          c: ['Big business trusts controlled the Senate, and ordinary people had no voice.', 'Senators worked hard for ordinary voters.', 'Trusts were good for small businesses.', 'The Senate should have more power.'],
          w: ['The closed People’s Entrance and the giant trusts say the Senate served monopolies.', 'The cartoon shows the senators serving the trusts instead.', 'The trusts are drawn as greedy giants.', 'The cartoon attacks the Senate as it was.'] },
        { k: 'H', q: 'Which reforms responded to the problem in this cartoon?',
          c: ['The Sherman Antitrust Act (1890) and, later, the 17th Amendment (1913).', 'The Homestead Act (1862).', 'The Chinese Exclusion Act (1882).', 'The Monroe Doctrine (1823).'],
          w: ['The Sherman Act outlawed trusts that restrained trade, and the 17th Amendment gave voters the power to elect senators directly.', 'The Homestead Act gave out western land. It did not deal with trusts.', 'That law banned Chinese immigration. It was not about trusts.', 'The Monroe Doctrine was about Europe and the Americas.'] }],
      dbq: 'Use it as evidence of Gilded Age fears about big business and corruption, and connect it to Populist and Progressive reforms like the Sherman Act and the 17th Amendment.' },

    { id: 'P6-31', p: 6, kind: 'Photograph', name: 'Bandits’ Roost, Mulberry Street', yr: '1888',
      look: 'Reformer Jacob Riis took this photo of an alley in a crowded immigrant neighborhood of New York. Look at the space, the light, and the people.',
      clues: [
        [40, 24, 'Laundry overhead', 'Laundry hangs across the alley. In crowded tenements there was nowhere else to dry clothes, and little light or fresh air reached the alley.'],
        [25, 50, 'Men facing the camera', 'Men stand and stare at the camera. Riis set up many of his scenes, and his title, “Bandits’ Roost” (the alley’s local nickname), tells viewers to see these men as dangerous.'],
        [35, 69, 'Trash in the alley', 'Garbage is piled in the alley. Cities had poor garbage collection and sanitation, which helped diseases spread.'],
        [76, 45, 'Faces in the windows', 'People lean out of the windows above. Many families crowded into each building.']],
      qs: [
        { k: 'P', q: 'Why did Jacob Riis take photos like this?',
          c: ['To show middle-class readers how the poor lived and push for housing reform.', 'To advertise apartments for rent.', 'To make the neighborhood look attractive to tourists.', 'To help police arrest the men.'],
          w: ['Riis used these photos in How the Other Half Lives (1890) to shock readers into supporting reform.', 'Nothing in the photo makes the housing look appealing.', 'Riis wanted to show problems, not attract tourists.', 'He was a reporter and reformer, not a police photographer.'] },
        { k: 'V', q: 'Riis titled this photo with the alley’s nickname, “Bandits’ Roost.” How does that title affect the photo?',
          c: ['It pushes viewers to see the men as criminals, showing Riis’s outsider view of the neighborhood.', 'It proves every man in the alley was a criminal.', 'It has no effect on how people see the photo.', 'It shows that the men chose the title.'],
          w: ['Riis, a Danish immigrant himself, wanted reform, but his captions often used stereotypes about the people he photographed.', 'A title is the photographer’s opinion, not proof.', 'Titles strongly shape how viewers read a photo.', 'Riis chose to use that nickname as the title. The men did not.'] },
        { k: 'H', q: 'Which law came after reformers like Riis exposed tenement conditions?',
          c: ['New York’s Tenement House Act of 1901, which required light, air, and toilets in new tenements.', 'The Pendleton Act of 1883.', 'The Dawes Act of 1887.', 'The Interstate Commerce Act of 1887.'],
          w: ['The 1901 law set rules for new buildings, such as windows in every room and indoor toilets.', 'The Pendleton Act created the civil service exam. It was not about housing.', 'The Dawes Act divided American Indian reservation land.', 'That law regulated railroads.'] }],
      dbq: 'Use it as evidence of urban poverty and the rise of reform journalism. Source it: Riis was a reformer who wanted to shock readers, and his captions sometimes used stereotypes.' },

    { id: 'P6-24', p: 6, kind: 'Political cartoon', name: 'The Modern Colossus of (Rail) Roads', yr: '1879',
      look: 'Joseph Keppler drew railroad owner William H. Vanderbilt for Puck. Look at his size, his hands, and the sign by the tracks.',
      clues: [
        [50, 20, 'A colossus', 'Vanderbilt, who controlled the New York Central Railroad, is drawn as a colossus: a giant like the legendary Colossus of Rhodes, standing over everything.'],
        [19, 47, 'Pulling the strings', 'He holds strings tied to the trains below, like a puppet master. Smaller tycoons Cyrus Field and Jay Gould stand on his feet, working strings of their own. A few men could pull the strings of a whole industry.'],
        [52, 82, 'Jay Gould’s Union Pacific', 'One track is labeled “Jay Gould’s Union Pacific.” A handful of rich men controlled the main railroad lines across the country.'],
        [32, 88, 'The toll sign', 'The sign says all freight to the seaboard must pass here and “pay any tolls we demand.” Railroads could charge what they liked, which hurt farmers and small businesses.']],
      qs: [
        { k: 'H', q: 'What problem did many farmers have with railroads in the 1870s and 1880s?',
          c: ['Railroads charged high and unfair rates, especially where there was no competition.', 'Railroads refused to carry any farm goods.', 'The government owned all the railroads.', 'There were no railroads west of the Mississippi.'],
          w: ['Farmers organized the Grange and pushed for state “Granger laws,” and Congress passed the Interstate Commerce Act in 1887.', 'Railroads carried farm goods. The problem was the price.', 'Railroads were owned by private companies like Vanderbilt’s.', 'The first transcontinental railroad was finished in 1869.'] },
        { k: 'P', q: 'What does Keppler want readers to think about Vanderbilt?',
          c: ['That he had too much power over the nation’s transportation.', 'That he was a kind public servant.', 'That railroads were too small to matter.', 'That he should run for president.'],
          w: ['The giant body, the strings, and the toll sign all show monopoly power.', 'Nothing in the cartoon makes him look kind.', 'The cartoon shows railroads as huge and powerful.', 'The cartoon attacks him. It does not endorse him.'] }],
      dbq: 'Use it as evidence of monopoly power in the railroads, a cause of the Granger movement and the Interstate Commerce Act of 1887.' },

    { id: 'P6-38', p: 6, kind: 'Political cartoon', name: 'Welcome to All!', yr: '1880',
      look: 'Joseph Keppler, himself an immigrant from Austria, drew this for Puck. Look at the signs and at what is happening in the sky over Europe.',
      clues: [
        [22, 15, 'U.S. Ark of Refuge', 'The United States is drawn as a Noah’s Ark: a safe place from a flood of trouble in Europe.'],
        [10, 34, 'What America offers', 'The sign lists Free Education, Free Land, Free Speech, Free Ballot, and “Free Lunch.” Most were real reasons people came. “Free Lunch” is Keppler’s joke.'],
        [49, 23, 'What America does not have', 'The sign says no oppressive taxes, no expensive kings, no forced military service, and “no knouts or dungeons” (a knout was a whip used for punishment in Russia).'],
        [75, 12, 'Storm clouds over Europe', 'Dark storm clouds over Europe carry the word WAR. Wars and the threat of being drafted pushed many people to leave.'],
        [60, 62, 'Newcomers', 'Immigrants in clothing from many countries carry bags and bundles, and Uncle Sam waves them in.']],
      qs: [
        { k: 'V', q: 'How might Keppler’s own life shape this cartoon?',
          c: ['As an immigrant, he shows immigration as good for America and for immigrants.', 'As a nativist, he wants to keep immigrants out.', 'As a Southern planter, he wants more farm workers.', 'It has nothing to do with his life.'],
          w: ['Keppler came from Austria in the 1860s and founded Puck. His cartoon welcomes newcomers.', 'The cartoon welcomes immigrants, the opposite of nativism.', 'Keppler was a New York cartoonist, not a planter.', 'An author’s background often shapes point of view, which is why we source documents.'] },
        { k: 'H', q: 'Which pair shows the “push” and “pull” factors in this cartoon?',
          c: ['Push: war, kings, and forced army service in Europe. Pull: free land, free speech, and voting in the U.S.', 'Push: free land in the U.S. Pull: war in Europe.', 'Push: the Dust Bowl. Pull: factory jobs in Europe.', 'Push: the Gold Rush. Pull: kings in Europe.'],
          w: ['Push factors drive people out of a place, and pull factors draw them to a new one.', 'This mixes them up: free land pulls people in, and war pushes them out.', 'The Dust Bowl was in the 1930s, in the U.S.', 'This mixes up the factors, and nobody moved to America for kings.'] },
        { k: 'H', q: 'Two years later, Congress passed the Chinese Exclusion Act (1882). What does that show?',
          c: ['The welcome in this cartoon was not offered to everyone, and nativism was growing.', 'All immigrants were welcomed equally.', 'Chinese immigrants were given free land.', 'Immigration from Europe was banned in 1882.'],
          w: ['Chinese workers were the first group banned by name. Later cartoons in Puck and other magazines called for keeping immigrants out.', 'The Chinese Exclusion Act banned Chinese laborers, so the welcome was not equal.', 'The law kept Chinese workers out. It did not give them land.', 'European immigration grew after 1882. Quotas on Europeans came in the 1920s.'] }],
      dbq: 'Use it as evidence of push-pull factors and pro-immigration views around 1880, and contrast it with nativist sources like the Chinese Exclusion Act (1882).' },

    /* ===== Period 7 ===== */
    { id: 'P7-TILE', p: 7, kind: 'Photograph', name: 'Migrant Mother', yr: '1936',
      look: 'Dorothea Lange took this photo for the Farm Security Administration, a New Deal agency. Look at faces, hands, and clothing.',
      clues: [
        [38, 45, 'A hand at her chin', 'Florence Owens Thompson touches her chin and looks into the distance. Her worried face became a symbol of the Great Depression.'],
        [20, 40, 'Faces turned away', 'Two children turn their faces away, so all eyes go to the mother. Lange took several pictures, moving closer each time, and this one became famous.'],
        [60, 85, 'A baby in her lap', 'A baby sleeps in her lap. Lange’s title calls her a “Mother of seven children.”'],
        [31, 80, 'Worn clothing', 'Her sleeve is frayed and her clothes are worn. The family had very little.'],
        [91, 62, 'The edge of a tent', 'The edge of a tent: the family was staying at a pea pickers’ camp in Nipomo, California, where the pea crop had frozen and there was little work.']],
      qs: [
        { k: 'P', q: 'What was the purpose of Farm Security Administration photos like this?',
          c: ['To show Americans the suffering of poor farm workers and build support for New Deal aid.', 'To sell clothing.', 'To show that the Depression was over.', 'To record a criminal investigation.'],
          w: ['The FSA paid photographers to document rural poverty. Newspapers printed Lange’s photos, and help was sent to the camp.', 'The photos show poverty, not products.', 'The photo shows the Depression at its hardest.', 'Lange was documenting poverty for a government agency.'] },
        { k: 'V', q: 'Thompson later said she wished the photo had helped her family more. What does that show about this source?',
          c: ['The photographer’s purpose and the subject’s experience can be different.', 'The photo was faked.', 'Thompson asked Lange to take it.', 'Photos always tell the whole story.'],
          w: ['The photo helped the New Deal’s cause and Lange’s career, while Thompson felt it did not change her own life. Good historians ask whose story a source tells.', 'The photo is real. The question is whose purpose it served.', 'Thompson did not plan the photo. Lange found the family at the camp.', 'A photo shows one moment, chosen and framed by the photographer.'] }],
      dbq: 'Use it as evidence of Depression hardship and of how the New Deal used photography. Source it: an FSA photographer chose a powerful, sympathetic image to win public support for relief.' },

    { id: 'P7-03', p: 7, kind: 'Photograph', name: 'Breaker boys, Pennsylvania', yr: '1911',
      look: 'Lewis Hine photographed boys who worked at a coal breaker. Look at their faces, hands, and clothes.',
      clues: [
        [34, 30, 'Coal-dust faces', 'Their faces are smeared with coal dust. Breaker boys picked slate and rock out of the coal by hand, bent over chutes for long hours.'],
        [45, 61, 'Work gloves', 'Several boys hold work gloves. Sharp coal and slate cut their hands.'],
        [52, 41, 'How young?', 'Many look 12 or younger. Hine recorded names, ages, and places, so no one could say his photos were made up.'],
        [33, 78, 'Torn clothes', 'Their pants are torn and patched at the knees.'],
        [60, 15, 'So many boys', 'Hine lined up dozens of boys from one breaker, so viewers could see how many children worked at a single mine.']],
      qs: [
        { k: 'P', q: 'Hine worked for the National Child Labor Committee. What was his purpose?',
          c: ['To push for laws against child labor by showing the public the children who worked.', 'To advertise jobs for children in the mines.', 'To show that mining was safe.', 'To help the mine owners hire more boys.'],
          w: ['His photos were used in reports and exhibits to win support for child labor laws.', 'He wanted to end child labor, not promote it.', 'The dirty faces and torn clothes show hard, dangerous work.', 'He was working against the mine owners’ use of child labor.'] },
        { k: 'H', q: 'Which law finally set a national minimum age for most child labor?',
          c: ['The Fair Labor Standards Act of 1938, part of the New Deal.', 'The Keating-Owen Act of 1916, which stayed in force.', 'The Sherman Antitrust Act of 1890.', 'The 19th Amendment of 1920.'],
          w: ['The 1938 law set minimum ages for most jobs, along with a minimum wage.', 'Keating-Owen was passed in 1916, but the Supreme Court struck it down in 1918.', 'The Sherman Act was about trusts.', 'The 19th Amendment gave women the right to vote.'] }],
      dbq: 'Use it as evidence of Progressive Era reform and reform photography. Source it: Hine was a reformer, so he chose scenes that would move the public.' },

    { id: 'P7-04', p: 7, kind: 'Political cartoon', name: 'School Begins', yr: '1899',
      look: 'This Puck cartoon shows Uncle Sam as a teacher of the lands the U.S. took in 1898. Look at the blackboard and at where each student is placed.',
      clues: [
        [82, 27, 'The blackboard', 'The blackboard argues that Britain ruled colonies without their consent, and ends: “The U.S. must govern its new territories with or without their consent until they can govern themselves.”'],
        [60, 68, 'The new students', 'Four children labeled Philippines, Hawaii, Porto Rico (the spelling then), and Cuba sit up front, drawn as racist caricatures of unruly children. The cartoon claims they must be “taught” to govern themselves.'],
        [78, 52, 'The good students', 'Well-behaved students in back read books with the names of states, such as Texas: lands the U.S. took earlier, now shown as model pupils.'],
        [14, 25, 'Washing the windows', 'A Black child washes the windows instead of studying, showing how African Americans were pushed to the edges of American life in 1899.'],
        [62, 44, 'Left out', 'An American Indian child sits apart in a corner, and a Chinese child stands outside the door. Chinese immigrants had been excluded by law since 1882.']],
      qs: [
        { k: 'H', q: 'What had just happened when this cartoon appeared in January 1899?',
          c: ['The U.S. had won the Spanish-American War and was about to take Puerto Rico, Guam, and the Philippines; it had annexed Hawaii in 1898.', 'The U.S. had just lost a war with Spain.', 'World War I had just ended.', 'The U.S. had given independence to all its territories.'],
          w: ['The peace treaty with Spain was signed in December 1898, and the Senate was debating it as this cartoon appeared.', 'The U.S. won the war quickly in 1898.', 'World War I ended in 1918.', 'The cartoon is about the U.S. TAKING territories, not freeing them.'] },
        { k: 'V', q: 'What is the cartoon’s point of view about empire?',
          c: ['It supports U.S. rule over the new lands, claiming their peoples needed to be governed and “taught.”', 'It opposes empire, like the Anti-Imperialist League.', 'It argues that the new lands should become states right away.', 'It has no opinion.'],
          w: ['The blackboard says the U.S. must govern “with or without their consent.” Racist ideas about who could govern themselves were part of the argument for empire.', 'Anti-imperialists, such as Mark Twain, argued against ruling people without their consent. This cartoon argues for it.', 'The cartoon says the new lands are not ready to govern themselves.', 'The blackboard states a clear opinion.'] }],
      dbq: 'Use it as evidence of the imperialist argument, and the racist ideas behind it, in the debate over the Philippines. Contrast it with the Anti-Imperialist League and with Filipinos who fought U.S. rule in the Philippine-American War, which began in February 1899.' },

    { id: 'P7-15', p: 7, kind: 'Program cover', name: 'Woman Suffrage Procession program', yr: '1913',
      look: 'This was the official program for a huge march for women’s right to vote. Look at the rider, the building, and the date.',
      clues: [
        [35, 30, 'A herald on a white horse', 'A herald on a white horse blows a trumpet. In the real parade, lawyer Inez Milholland rode a white horse at the front.'],
        [48, 22, '“Votes for Women”', 'The banner says “Votes for Women.” In 1913, women could vote in only a few states, mostly in the West.'],
        [85, 25, 'The Capitol', 'The U.S. Capitol: marchers wanted Congress to pass a national suffrage amendment. The parade went down Pennsylvania Avenue.'],
        [78, 76, 'March 3, 1913', 'The day before Woodrow Wilson’s inauguration, when Washington was full of visitors and reporters. Organizer Alice Paul picked the date to get attention.'],
        [7, 62, 'Marchers following', 'More than 5,000 marchers took part. Crowds of men blocked and attacked them, and news of the attacks won the movement sympathy.']],
      qs: [
        { k: 'P', q: 'Why did organizers make the program look like a grand pageant with a herald?',
          c: ['To present woman suffrage as noble and dignified, to win public respect.', 'To show that suffragists wanted a king.', 'To sell horses.', 'To make fun of the suffrage movement.'],
          w: ['Pageantry made the cause look serious, beautiful, and patriotic.', 'The herald is a symbol announcing a cause, not support for a king.', 'The horse is a symbol, not a product.', 'This was the official program, made by the marchers themselves.'] },
        { k: 'H', q: 'Organizers told Black suffragists to march at the back. What did Ida B. Wells do?',
          c: ['She refused and marched with the Illinois delegation.', 'She left the movement forever.', 'She led the parade on the white horse.', 'She organized a counter-protest against suffrage.'],
          w: ['Wells stepped out of the crowd and joined the Illinois women. The parade shows both the movement’s power and its racism.', 'Wells kept working for both women’s rights and civil rights.', 'Inez Milholland led the parade on the white horse.', 'Wells supported woman suffrage.'] }],
      dbq: 'Use it as evidence of new public protest tactics that helped lead to the 19th Amendment (1920). Source it: the organizers made it to persuade, so it does not show the attacks on the marchers or the segregation of Black marchers.' },

    { id: 'P7-56', p: 7, kind: 'Poster', name: 'We Can Do It!', yr: 'about 1943',
      look: 'J. Howard Miller made this poster for Westinghouse factories during World War II. Read the small print as well as the big words.',
      clues: [
        [50, 8, '“We Can Do It!”', 'The speech bubble says “We Can Do It!” The “we” means the workers in the factory: the poster was about effort and teamwork.'],
        [28, 52, 'A factory badge', 'She wears a factory ID badge on her collar, like the real workers who would see this poster.'],
        [12, 30, 'The bandanna', 'The polka-dot bandanna kept long hair out of machines.'],
        [60, 50, 'Rolling up a sleeve', 'She rolls up her sleeve and makes a muscle: women can do industrial work that had been called “men’s work.”'],
        [11, 96, 'The fine print', '“Post Feb. 15 to Feb. 28”: it hung for just two weeks (historians date it to 1943) inside Westinghouse plants. The logo at the right shows it was made by the company’s War Production Co-ordinating Committee.']],
      qs: [
        { k: 'I', q: 'The poster says “Post Feb. 15 to Feb. 28” and was made by a Westinghouse committee. Who was its intended audience?',
          c: ['Workers already inside Westinghouse factories, to keep up morale and production.', 'Young women across the nation, to recruit them.', 'Members of Congress.', 'Soldiers fighting overseas.'],
          w: ['It was an in-house poster for a short time. It was not a national recruiting poster.', 'Many people think so today, but it hung only inside Westinghouse plants for two weeks.', 'It was posted in factories, not in Congress.', 'It was made for factory workers at home.'] },
        { k: 'V', q: 'Few people saw this poster in 1943. Why is it famous today?',
          c: ['It was rediscovered in the 1980s and became a symbol of women’s strength and wartime work.', 'It was the most printed poster of World War II.', 'It was used to end the war.', 'It was painted on every warship.'],
          w: ['Today it is linked with “Rosie the Riveter,” but that link, and its fame, came decades later. A source’s meaning can change over time.', 'It was posted only briefly inside one company’s plants.', 'A factory poster did not end the war.', 'It was a factory poster, not ship art.'] },
        { k: 'H', q: 'How did women’s work change during World War II?',
          c: ['Millions of women took jobs in war industries, though many were pushed out of them when the war ended.', 'Women were banned from factory work.', 'Women gained equal pay by law in 1942.', 'Women stopped working outside the home.'],
          w: ['Wartime work changed many women’s ideas about what they could do, even when the jobs did not last.', 'War industries actively hired women.', 'The Equal Pay Act was not passed until 1963.', 'The number of women working for wages rose sharply.'] }],
      dbq: 'Use it as evidence of women’s wartime work, but source it carefully: it was a company morale poster in 1943, and its fame as a symbol came decades later.' },

    /* ===== Period 8 ===== */
    { id: 'P8-16', p: 8, kind: 'Map', name: 'Redlining map of Denver', yr: '1938',
      look: 'A New Deal agency, the Home Owners’ Loan Corporation, graded every neighborhood in Denver for loan risk. Read the legend, then look at the colors.',
      clues: [
        [69, 72, 'The legend', 'The legend grades areas from A to D: green “First Grade,” blue “Second Grade,” yellow “Third Grade,” and red “Fourth Grade.”'],
        [38, 50, 'Red areas', 'Red “D” areas, rated most risky, were often where Black, Latino, and immigrant families lived. The race of residents was part of the grade.'],
        [70, 46, 'Green areas', 'Green “A” areas were newer, mostly white neighborhoods that lenders saw as the safest investments.'],
        [85, 10, 'A city guide map', 'The agency colored over an ordinary city street map from a private map company. A simple map became a tool that decided who could get a home loan.']],
      qs: [
        { k: 'H', q: 'What did maps like this lead to?',
          c: ['For decades, banks and the Federal Housing Administration rarely lent in red areas, so families there could not get home loans.', 'The government built new parks in every red area.', 'Red areas got lower taxes.', 'Nothing: the maps were never used.'],
          w: ['This practice, called redlining, kept many Black families from buying homes and building wealth.', 'The red grade meant less investment, not more.', 'The grades were about loans, not taxes.', 'Lenders and the FHA used similar ratings for years.'] },
        { k: 'V', q: 'The map rated neighborhoods partly by who lived there. What does that show?',
          c: ['Government policy built racial discrimination into housing.', 'The grades were based only on the age of houses.', 'All neighborhoods were treated the same.', 'Only private companies discriminated, never the government.'],
          w: ['A federal agency made these maps, so this discrimination was official policy, not just private choices.', 'Appraisers also wrote about the race and ethnicity of residents.', 'The four colors show neighborhoods were treated very differently.', 'This map came from a federal agency.'] },
        { k: 'H', q: 'How did redlining shape life after 1945?',
          c: ['FHA and GI Bill home loans went mostly to white families in new suburbs, widening the wealth gap.', 'Redlining ended in 1945.', 'It moved most Black families to the suburbs.', 'It only affected Denver.'],
          w: ['Postwar suburbs like Levittown often barred Black buyers, and homes became most families’ main source of wealth.', 'Redlining was not banned until the Fair Housing Act of 1968.', 'Redlining kept most Black families out of the new suburbs.', 'Maps like this were made for more than 200 cities.'] }],
      dbq: 'Use it as evidence that New Deal and postwar housing policies helped create segregated suburbs and the racial wealth gap.' },

    { id: 'P8-08', p: 8, kind: 'Photograph', name: 'A “take cover” drill in Brooklyn', yr: '1962',
      look: 'A newspaper photographer visited this classroom during a drill. Look at the children and at the marks on the photo itself.',
      clues: [
        [55, 62, 'Under the desks', 'Children crouch under their desks with their hands on the floor. Drills like this taught children to “take cover” from a nuclear attack.'],
        [37, 45, 'One classroom', 'Children of different backgrounds share one classroom and one drill: the fear of nuclear war touched everyone.'],
        [76, 55, 'Smiles for the camera', 'Some children smile at the camera. A newspaper photographer was there, so the drill was also a photo opportunity.'],
        [60, 91, 'Blue pencil lines', 'The blue pencil lines are crop marks: an editor marked which part to print. This print comes from the files of the New York World-Telegram newspaper.']],
      qs: [
        { k: 'H', q: 'Why were schools holding drills like this in 1962?',
          c: ['Americans feared nuclear war with the Soviet Union, and October 1962 brought the Cuban Missile Crisis.', 'They were practicing for earthquakes only.', 'World War II was still going on.', 'The U.S. was the only country with nuclear weapons.'],
          w: ['The Soviet Union had tested its first atomic bomb in 1949. By 1962 both sides had many nuclear weapons.', 'The caption calls it a “take cover” drill, part of Cold War civil defense.', 'World War II ended in 1945.', 'The Soviets had had nuclear weapons since 1949, which is why Americans feared attack.'] },
        { k: 'P', q: 'What was one purpose of drills like this?',
          c: ['To prepare people for an attack and give them a feeling that they could do something to survive.', 'To prove desks could stop a nuclear blast.', 'To train children to become soldiers.', 'To prepare for a Soviet invasion by land.'],
          w: ['Civil defense drills and films like “Duck and Cover” (1951) made the danger feel real while promising some protection.', 'A desk could not stop a nuclear blast. The drills were about readiness and morale.', 'The drills were civil defense for civilians.', 'The fear was of bombs and missiles, not an invasion by land.'] }],
      dbq: 'Use it as evidence of how the Cold War shaped everyday life at home, along with civil defense, fallout shelters, and the Red Scare.' },

    { id: 'P8-05', p: 8, kind: 'Poster', name: 'Marshall Plan poster', yr: '1950',
      look: 'This poster was made for the U.S. agency that ran the Marshall Plan. Each sail of the windmill is a flag. Look at whose flags are there, and whose are not.',
      clues: [
        [10, 50, 'The tail is the U.S. flag', 'The windmill’s tail, which keeps it turned into the wind, is the American flag: the U.S. steadies Europe’s recovery.'],
        [75, 30, 'West Germany', 'The black, red, and gold flag of West Germany. A former enemy is now one of the partners.'],
        [17, 28, 'Greece and Turkey', 'Greece and Turkey. In 1947 the U.S. had already sent them aid under the Truman Doctrine to resist communism.'],
        [50, 33, 'Who is missing?', 'There are no flags of the Soviet Union, Poland, or Czechoslovakia. The Soviet Union refused Marshall Plan aid and kept Eastern Europe out.'],
        [50, 82, 'The motto', '“Whatever the weather we only reach welfare together.” Cooperation, with American help, is the way to recovery.']],
      qs: [
        { k: 'P', q: 'What was the main goal of the Marshall Plan?',
          c: ['To rebuild Western Europe’s economies so communism would be less appealing.', 'To pay the Soviet Union for its losses in the war.', 'To build U.S. army bases in Africa.', 'To punish Germany.'],
          w: ['From 1948 to 1952, the U.S. gave about 13 billion dollars in aid. Strong economies were part of containment.', 'The Soviet Union refused the aid.', 'The plan sent economic aid to Europe.', 'West Germany received aid as a partner.'] },
        { k: 'H', q: 'Why are no Eastern European flags on the windmill?',
          c: ['The Soviet Union refused the aid and kept Eastern European countries from joining.', 'Eastern Europe was not damaged in the war.', 'The U.S. had not heard of those countries.', 'Eastern Europe was already rich.'],
          w: ['Europe was dividing into two blocs, an early sign of the Cold War’s “iron curtain.”', 'Eastern Europe was badly damaged.', 'The U.S. offered aid to all of Europe, including the Soviet Union.', 'Eastern Europe was poor after the war.'] }],
      dbq: 'Use it as evidence of containment through economic aid. Source it: it was made for a U.S. agency to promote cooperation, so it shows unity and leaves out problems.' },

    { id: 'P8-23', p: 8, kind: 'Photograph', name: 'Soldiers at Central High School, Little Rock', yr: '1957',
      look: 'U.S. Army soldiers escort Black students to Central High School. Read the markings on the vehicles.',
      clues: [
        [35, 52, 'The jeep bumper', 'The bumper says 101AB: the 101st Airborne Division, which President Eisenhower sent to Little Rock in September 1957.'],
        [70, 57, '“For Official Use Only”', 'The car is a U.S. Army vehicle. The students needed a military escort just to get to class.'],
        [16, 30, 'Helmets and rifles', 'Soldiers in helmets carry rifles. Federal troops were enforcing a federal court order to integrate the school.'],
        [45, 46, 'A student', 'A student in an everyday skirt walks between the Army vehicles. The Little Rock Nine were teenagers who faced angry crowds to integrate Central High.'],
        [85, 14, 'At Central High', 'The Army photographed this scene at Central High School. Three years after Brown v. Board of Education (1954), many Southern leaders still resisted integration.']],
      qs: [
        { k: 'H', q: 'Why did President Eisenhower send federal troops to Little Rock?',
          c: ['Governor Orval Faubus used the Arkansas National Guard, and mobs blocked the students, defying federal court orders.', 'The students asked to join the army.', 'Congress declared war on Arkansas.', 'The school had been closed by a hurricane.'],
          w: ['Eisenhower sent the 101st Airborne and put the Arkansas National Guard under federal control to enforce the courts.', 'The soldiers were there to protect the students.', 'Congress declared no war. The president used his power to enforce federal law.', 'The crisis was about integration, not weather.'] },
        { k: 'V', q: 'This photo was taken by the U.S. Army. How might that affect what it shows?',
          c: ['It shows the Army calmly doing its duty, not the angry crowds or the harassment inside the school.', 'It proves there was no conflict at Little Rock.', 'The Army wanted to show the students as a threat.', 'It has no point of view.'],
          w: ['An official photo shows the government enforcing the law. Other sources show the mobs and the abuse the students faced all year.', 'Other photos and accounts show serious conflict.', 'The Army was protecting the students, not portraying them as a threat.', 'Every photographer chooses what to show.'] }],
      dbq: 'Use it as evidence of federal enforcement of Brown v. Board of Education and of massive resistance in the South.' },

    /* ===== Period 9 ===== */
    { id: 'P9-BAN', p: 9, kind: 'Photograph', name: 'Reagan at the Brandenburg Gate', yr: '1987',
      look: 'President Reagan speaks in West Berlin, in front of the wall that divided the city. Look behind him and around him.',
      clues: [
        [65, 30, 'The Brandenburg Gate', 'The Brandenburg Gate stood just inside East Berlin. The wall cut it off from the West from 1961 to 1989.'],
        [44, 74, 'The sign', 'The sign on the wall says “ACHTUNG! SIE VERLASSEN JETZT WEST BERLIN”: German for “Attention! You are now leaving West Berlin.”'],
        [64, 67, 'Glass behind him', 'Bulletproof glass stands behind the speaker, a sign of how tense the border was.'],
        [33, 70, 'Flags', 'American flags stand beside the black, red, and gold flags of West Germany, a U.S. ally.'],
        [54, 80, 'Reagan speaks', 'Here Reagan said, “Mr. Gorbachev, tear down this wall!” Some of his advisers had wanted the line cut, but he kept it.']],
      qs: [
        { k: 'I', q: 'Reagan spoke in West Berlin, but the speech was broadcast widely. Who was his intended audience?',
          c: ['West Berliners, East Germans who might hear it, Soviet leader Gorbachev, and Americans at home.', 'Only the people standing in front of the stage.', 'Only the U.S. Congress.', 'Only the people of Japan.'],
          w: ['A speech at the wall spoke to many audiences at once, which is why the setting mattered.', 'The speech was broadcast to many more people.', 'He spoke in Berlin, not to Congress.', 'The speech was about divided Berlin and the Soviet Union.'] },
        { k: 'H', q: 'What was happening in the Soviet Union in 1987?',
          c: ['Gorbachev was making reforms called glasnost (openness) and perestroika (restructuring).', 'Stalin was building the Berlin Wall.', 'The Soviet Union had already broken apart.', 'The Soviet Union had just launched Sputnik.'],
          w: ['Gorbachev’s reforms opened space for change in Eastern Europe.', 'Stalin died in 1953. East Germany built the wall in 1961.', 'The Soviet Union broke apart in December 1991.', 'Sputnik was launched in 1957.'] }],
      dbq: 'Use it as evidence of Reagan’s firm anti-communist stance late in the Cold War. For complexity, weigh it against other causes of the wall’s fall, like Gorbachev’s reforms and protests by East Germans themselves.' },

    { id: 'P9-10', p: 9, kind: 'Photograph', name: 'On top of the Berlin Wall', yr: 'November 1989',
      look: 'Just after East Germany opened its border, Berliners climbed onto the wall near the Brandenburg Gate. Look at the people, the sign, and the wall itself.',
      clues: [
        [40, 40, 'People on the wall', 'People stand on top of the wall. For 28 years, guards had shot people trying to cross, and at least 140 people died at the Berlin Wall.'],
        [64, 68, 'The sign', 'The sign says “Achtung! Sie verlassen West-Berlin” (“Attention! You are leaving West Berlin”). Someone spray-painted “wie denn” (“how, then?”) on it.'],
        [50, 55, 'Graffiti', 'The west side of the wall was covered in graffiti, like the word “freedom” here. The east side was kept bare, behind a guarded death strip.'],
        [40, 12, 'The Brandenburg Gate', 'Behind them is the Brandenburg Gate, inside what had been East Berlin’s closed border zone.'],
        [63, 51, 'Helping hands', 'People pull each other up onto the wall.']],
      qs: [
        { k: 'H', q: 'What led East Germany to open the border on November 9, 1989?',
          c: ['Mass protests and people fleeing through other countries, then a confused announcement that sent crowds to the crossings.', 'A U.S. invasion of East Germany.', 'A vote by the U.S. Congress.', 'The end of World War II.'],
          w: ['East Germans protested and fled by the thousands. When an official announced looser travel rules, crowds rushed the crossings and the guards opened them.', 'There was no invasion. East Germans themselves pushed for change.', 'Congress had no power over East Germany’s border.', 'World War II ended in 1945. The wall went up in 1961.'] },
        { k: 'H', q: 'What happened within about two years after this photo?',
          c: ['Germany reunited in 1990, and the Soviet Union broke apart in December 1991.', 'The wall was rebuilt.', 'The Cold War began.', 'NATO was dissolved.'],
          w: ['The fall of the wall became the symbol of the end of the Cold War in Europe.', 'The wall was torn down, not rebuilt.', 'The Cold War began after 1945. This was its end.', 'NATO continued and later grew.'] }],
      dbq: 'Use it as evidence of the end of the Cold War in Europe. For complexity, show that ordinary East Germans helped bring the wall down, not only leaders’ decisions.' },

    { id: 'P9-30', p: 9, kind: 'Photograph', name: 'Signing the Americans with Disabilities Act', yr: '1990',
      look: 'President George H. W. Bush signs the ADA on the White House lawn. Look at who is beside him and who is behind him.',
      clues: [
        [80, 44, 'Justin Dart Jr.', 'Justin Dart Jr., in the cowboy hat, traveled to every state to gather support for the law. He is often called a father of the ADA. He wears an ADA button.'],
        [20, 52, 'Evan Kemp', 'Evan Kemp, chairman of the Equal Employment Opportunity Commission, the agency that would enforce the ADA’s rules about jobs.'],
        [62, 30, 'Sandra Parrino', 'Sandra Parrino chaired the National Council on Disability, which first proposed the law.'],
        [50, 64, 'The law', 'The ADA bans discrimination against people with disabilities in jobs, public places, transportation, and communication.'],
        [60, 11, 'The crowd', 'A large crowd of disability rights activists fills the lawn. Their years of organizing pushed the law through Congress.']],
      qs: [
        { k: 'H', q: 'What did activists do in March 1990 to push Congress to pass the ADA?',
          c: ['In the “Capitol Crawl,” dozens left their wheelchairs and crutches and climbed the Capitol steps.', 'They marched from Selma to Montgomery.', 'They held a sit-in at a Greensboro lunch counter.', 'They occupied Alcatraz Island.'],
          w: ['The protest showed how buildings shut people out, and it put pressure on Congress.', 'The Selma march (1965) was for Black voting rights.', 'The Greensboro sit-ins (1960) protested segregated lunch counters.', 'The Alcatraz occupation (1969 to 1971) was an American Indian protest.'] },
        { k: 'H', q: 'The ADA built on which earlier laws?',
          c: ['The Civil Rights Act of 1964 and Section 504 of the Rehabilitation Act of 1973.', 'The Taft-Hartley Act of 1947.', 'NAFTA, in 1994.', 'The Patriot Act of 2001.'],
          w: ['The ADA used the civil rights model of banning discrimination, and Section 504 had already banned it in programs that got federal money.', 'Taft-Hartley limited labor unions.', 'NAFTA was a trade agreement, and it came after the ADA.', 'The Patriot Act came after the ADA and was about security after 9/11.'] }],
      dbq: 'Use it as evidence that civil rights ideas spread to new groups after 1980. Source it: an official White House photo centers the president, but the activists beside him did decades of organizing.' }
  ];
  var BY = {}; CASES.forEach(function (x, i) { x.i = i; BY[x.id] = x; });

  /* ---------- progress ---------- */
  function all() {
    var s = C().store();
    if (!s.acts) { try { var sv = JSON.parse(localStorage.getItem(KEY)); s.acts = (sv && sv.acts) || {}; } catch (e) { s.acts = {}; } }
    return s.acts;
  }
  function peek(id) { var a = all()[ID]; return (a && a[id]) || { c: [], q: {} }; }
  function rec(id) { var a = all(); a[ID] = a[ID] || {}; a[ID][id] = a[ID][id] || { c: [], q: {} }; return a[ID][id]; }
  function save() { C().save(); }
  function nRight(r) { var n = 0; for (var k in r.q) if (r.q[k]) n++; return n; }
  function nAns(r) { return Object.keys(r.q || {}).length; }
  function openCases() { return CASES.filter(function (x) { return C().unitOpen('u' + x.p) && US.pics && US.pics[x.id] && US.pics[x.id].src; }); }
  function nextCase(fromId) {
    var L = openCases(), at = -1; L.forEach(function (x, j) { if (x.id === fromId) at = j; });
    for (var k = 1; k <= L.length; k++) { var x = L[(at + k) % L.length]; if (x.id !== fromId && !peek(x.id).done) return x; }
    return null;
  }

  /* ---------- CSS (once) ---------- */
  function css() {
    if (document.getElementById('act-detective-css')) return;
    var st = document.createElement('style'); st.id = 'act-detective-css';
    st.textContent =
      '.dt-steps{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px;padding:0;list-style:none}' +
      '.dt-steps li{border:2px solid var(--line);border-radius:999px;padding:3px 12px;font-size:14px;font-weight:700;color:var(--mute)}' +
      '.dt-steps li.on{border-color:var(--yellow);color:#ffe49a;background:rgba(245,197,55,.12)}.dt-steps li.ok{border-color:var(--green);color:var(--goodink)}' +
      '.dt-row{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:14px;align-items:start}' +
      '@media (max-width:860px){.dt-row{grid-template-columns:1fr}}' +
      '.dt-frame{position:relative;overflow:hidden;background:#090a18;border:1px solid var(--line);border-radius:12px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;height:420px}' +
      '.dt-frame.drag{cursor:grabbing}.dt-frame:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
      '.dt-stage{position:absolute;left:0;top:0;transform-origin:0 0;--inv:1}' +
      '.dt-stage.anim{transition:transform .7s cubic-bezier(.2,.75,.25,1)}' +
      '.dt-stage img{width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}' +
      '.dt-hot{position:absolute;width:34px;height:34px;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.9);background:rgba(245,197,55,.28);box-shadow:0 0 0 2px rgba(0,0,0,.6),inset 0 0 0 2px rgba(0,0,0,.35);transform:translate(-50%,-50%) scale(var(--inv));cursor:pointer;font-size:15px;font-weight:900;color:#06301c;line-height:1}' +
      '.dt-hot::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:3px solid var(--yellow);opacity:0;animation:dtpulse 2.6s ease-out infinite;pointer-events:none}' +
      '.dt-hot:nth-child(3n)::after{animation-delay:.9s}.dt-hot:nth-child(3n+1)::after{animation-delay:1.7s}' +
      '@keyframes dtpulse{0%{transform:scale(.9);opacity:.85}80%,100%{transform:scale(2.1);opacity:0}}' +
      '.dt-hot:hover{background:rgba(245,197,55,.55)}.dt-hot:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
      '.dt-hot.found{background:var(--green);border-color:#fff}.dt-hot.found::after{animation:none;opacity:0}' +
      '.dt-hot.on{box-shadow:0 0 0 3px var(--yellow),0 0 14px 4px rgba(245,197,55,.7)}' +
      '.dt-hot.hint::after{animation:dtpulse 1s ease-out infinite;border-color:#fff}.dt-hot.hint{background:rgba(245,197,55,.75)}' +
      '.dt-ctrl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.dt-ctrl .btn{padding:6px 12px;font-size:15px}' +
      '.dt-found{margin-left:auto;font-weight:800;font-size:15px}' +
      '.dt-bar{height:8px;background:var(--card2);border-radius:9px;margin:6px 0 2px;overflow:hidden}.dt-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--yellow),var(--green));transition:width .6s ease}' +
      '.dt-note{background:var(--card2);border:1px solid var(--line);border-left:6px solid var(--yellow);border-radius:12px;padding:12px 14px;animation:dtin .45s ease-out}' +
      '.dt-note h3{margin:2px 0 6px;font-size:19px;color:#ffe49a}.dt-note p{margin:6px 0}' +
      '@keyframes dtin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
      '.dt-clist{list-style:none;padding:0;margin:10px 0 0}.dt-clist li{display:flex;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid #ffffff12;font-size:15px}' +
      '.dt-clist .n{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:50%;background:#353a62;font-size:13px;font-weight:900}' +
      '.dt-clist li.ok .n{background:var(--green);color:#06301c}.dt-clist li.q{color:var(--mute)}' +
      '.dt-clist button{background:none;border:0;padding:0;text-align:left;color:var(--ink);text-decoration:underline;text-underline-offset:3px}' +
      '.dt-cap{font-size:13.5px;color:var(--mute);margin-top:8px;line-height:1.4}.dt-cap a{color:var(--blue)}' +
      '.dt-th{width:58px;height:58px;border-radius:8px;object-fit:cover;flex:none;background:#0b0c1c;border:1px solid var(--line)}' +
      '.dt-thi{width:58px;height:58px;border-radius:8px;flex:none;display:grid;place-items:center;font-size:26px;background:#0b0c1c;border:1px solid var(--line)}' +
      '.dt-badge{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:9px;background:var(--purple);color:#14102b;font-weight:900;font-size:19px;margin-right:8px;vertical-align:middle}' +
      '.dt-qhead{display:flex;align-items:center;gap:4px;font-weight:800;margin:6px 0 4px}' +
      '.dt-qrow{display:grid;grid-template-columns:200px minmax(0,1fr);gap:16px;align-items:start}' +
      '@media (max-width:700px){.dt-qrow{grid-template-columns:1fr}.dt-qrow .dt-mini{max-width:220px}}' +
      '.dt-mini{display:block;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#0b0c1c;padding:0;position:relative;width:100%}' +
      '.dt-mini img{display:block;width:100%;height:auto}.dt-mini span{position:absolute;right:6px;bottom:6px;background:#000a;border-radius:8px;padding:2px 6px;font-size:13px;color:#fff}' +
      '.dt-stamp{display:inline-block;border:4px double var(--green);color:var(--green);border-radius:10px;padding:6px 16px;font-weight:900;letter-spacing:.12em;font-size:24px;transform:rotate(-6deg);animation:dtstamp .55s cubic-bezier(.3,1.6,.5,1) both}' +
      '@keyframes dtstamp{from{transform:rotate(-6deg) scale(2.4);opacity:0}to{transform:rotate(-6deg) scale(1);opacity:1}}' +
      '.dt-sum{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}.dt-sum div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:8px 14px;text-align:center;font-size:14px}.dt-sum b{display:block;font-size:22px}' +
      '.dt-dbq{background:rgba(166,133,242,.12);border:2px solid var(--purple);border-radius:12px;padding:12px 14px;animation:dtin .5s ease-out}' +
      '.dt-cw{padding:18px}.dt-cw .cwbox{max-width:520px;margin:20px auto}' +
      '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
      '@media (prefers-reduced-motion:reduce){.dt-stage.anim{transition:none}.dt-hot::after{animation:none!important;opacity:0}.dt-hot.hint{outline:4px dashed #fff}.dt-note,.dt-dbq,.dt-stamp{animation:none}.dt-bar i{transition:none}}';
    document.head.appendChild(st);
  }

  /* ---------- shared bits ---------- */
  var HUB = ['#detective', 'Picture detective'];
  function closedPage(msg) { C().page(['#acts', 'Explore history'], '<div class="card"><h2>🔍 Picture detective</h2><p>' + msg + '</p><div class="actions"><a class="btn primary" href="#acts">Back to activities</a></div></div>'); }
  function stepper(n, r, c) {
    var names = ['1. Find the clues', '2. HIPP questions', '3. Use it in a DBQ'];
    var ok = [r.c.length >= c.clues.length, nAns(r) >= c.qs.length, !!r.done];
    return '<ol class="dt-steps" aria-label="Steps">' + names.map(function (t, j) { return '<li class="' + (j === n ? 'on' : ok[j] ? 'ok' : '') + '"' + (j === n ? ' aria-current="step"' : '') + '>' + (ok[j] && j !== n ? '✓ ' : '') + t + '</li>'; }).join('') + '</ol>';
  }
  function credit(p) { return E(p.cred || '') + (p.lic ? ' ' + E(p.lic) : '') + (p.page ? ' <a href="' + E(p.page) + '" target="_blank" rel="noopener">Source ↗</a>' : ''); }
  function head(c) { var u = C().UNITS[c.p]; return '<div class="small">Period ' + c.p + (u ? ' · ' + E(u.yrs) : '') + ' · ' + E(c.kind) + ', ' + E(c.yr) + '</div><h2>🔍 ' + E(c.name) + '</h2>'; }

  /* ---------- hub ---------- */
  function tag(c) { var r = peek(c.id); if (r.done) return '✓ Case closed · ' + nRight(r) + '/' + c.qs.length; if (r.c.length || nAns(r)) return r.c.length + '/' + c.clues.length + ' clues'; return ''; }
  function tileFor(c) {
    var p = US.pics[c.id];
    var th = p.warn ? '<span class="dt-thi" aria-hidden="true">⚠️</span>' : '<img class="dt-th" src="' + E(p.src) + '" alt="" loading="lazy">';
    var t = tag(c);
    return '<a class="act" href="#detective/' + c.id + '">' + th + '<span><div class="an">' + E(c.name) + '</div><div class="ap">' + E(c.kind) + ', ' + E(c.yr) + ' · ' + c.clues.length + ' clues' + (p.warn ? ' · has a content warning' : '') + '</div></span>' + (t ? '<span class="lt">' + t + '</span>' : '') + '</a>';
  }
  function hub(only) {
    var c = C(), L = openCases();
    if (!L.length) { closedPage(c.CLOSED_MSG); return; }
    var done = L.filter(function (x) { return peek(x.id).done; }).length, nx = nextCase('') || null;
    var t = 'Historians read pictures like detectives. Pick a real picture from the time. Zoom in, find the hidden clues, then answer HIPP questions: Historical situation, Intended audience, Purpose, and Point of view. That is the sourcing skill you need for the DBQ.';
    var periods = []; L.forEach(function (x) { if (periods.indexOf(x.p) < 0) periods.push(x.p); });
    if (only && periods.indexOf(only) < 0) only = 0;
    var body = '<div class="card"><h2>🔍 Picture detective</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' +
      '<div class="small"><b>' + done + ' of ' + L.length + '</b> cases closed</div><div class="dt-bar" role="progressbar" aria-label="Cases closed" aria-valuemin="0" aria-valuemax="' + L.length + '" aria-valuenow="' + done + '"><i data-w="' + Math.round(100 * done / L.length) + '"></i></div>' +
      '<div class="actions">' + (nx ? '<a class="btn primary" href="#detective/' + nx.id + '">' + (done || peek(nx.id).c.length ? 'Continue: ' : 'Start: ') + E(nx.name) + ' →</a>' : '<span class="msg good" style="margin:0">🎉 You closed every case!</span>') +
      (only ? '<a class="btn" href="#detective">See all periods</a>' : '') + '</div></div>';
    periods.forEach(function (n) {
      if (only && n !== only) return;
      var u = c.UNITS[n];
      body += '<div class="sem">' + E(u ? u.name : 'Period ' + n) + '</div><div class="card">' + L.filter(function (x) { return x.p === n; }).map(tileFor).join('') + '</div>';
    });
    body += '<p class="small">All pictures are real sources from their time, held by libraries and archives. Pictures with a content warning stay hidden until you choose to show them.</p>';
    c.page(only ? ['#detective', 'Picture detective'] : ['#acts', 'Explore history'], body);
    setTimeout(function () { var i = document.querySelector('.dt-bar i'); if (i) i.style.width = i.getAttribute('data-w') + '%'; }, RM() ? 0 : 60);
  }

  /* ---------- step 1: find the clues ---------- */
  function caseView(cs) {
    var c = C(), p = US.pics[cs.id], r = peek(cs.id);
    var t = cs.look + ' Glowing circles hide ' + cs.clues.length + ' clues. Tap or click one to zoom in and read what it tells us. Drag to move around, and use the zoom buttons to look closer.';
    var viewer = '<div class="dt-frame" tabindex="0" role="group" aria-roledescription="zoomable picture" aria-label="' + E(p.alt) + '. Use the arrow keys to move and the plus and minus keys to zoom.">' +
      (p.warn ? '<div class="dt-cw"><div class="cwbox"><div class="cwl">⚠️ Content warning</div><div>' + p.warn.map(function (w) { return '<span class="cwchip">Shows: ' + E(w) + '</span>'; }).join('') + '</div><p>' + E(p.wtext || '') + '</p>' + c.sayBtn('Content warning. ' + (p.wtext || '')) + '<button class="btn dt-show" type="button">Show the picture</button></div></div>' : '') +
      '<div class="dt-stage"' + (p.warn ? ' hidden' : '') + '><img src="' + E(p.src) + '" alt="' + E(p.alt) + '" draggable="false">' +
      cs.clues.map(function (k, j) { return '<button type="button" class="dt-hot" data-j="' + j + '" style="left:' + k[0] + '%;top:' + k[1] + '%"></button>'; }).join('') + '</div></div>';
    var ctrl = '<div class="dt-ctrl"><button class="btn" type="button" data-z="in" aria-label="Zoom in">➕ Zoom in</button><button class="btn" type="button" data-z="out" aria-label="Zoom out">➖ Zoom out</button><button class="btn" type="button" data-z="fit">⤢ Whole picture</button><button class="btn" type="button" data-z="hint">💡 Hint</button>' +
      '<span class="dt-found" aria-live="polite"></span></div><div class="dt-bar"><i></i></div>';
    c.page(HUB, '<div class="card">' + head(cs) + stepper(0, r, cs) + '<p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' +
      '<div class="dt-row"><div>' + viewer + ctrl + '<div class="dt-cap">' + E(p.cap) + ' ' + credit(p) + '</div></div><div><div id="dt-panel" aria-live="polite"></div><ul class="dt-clist" aria-label="Clues"></ul><div class="actions" id="dt-go"></div></div></div></div>');
    wireViewer(cs, p);
  }

  function wireViewer(cs, p) {
    var frame = document.querySelector('.dt-frame'), stage = frame.querySelector('.dt-stage'), img = stage.querySelector('img');
    var hots = [].slice.call(stage.querySelectorAll('.dt-hot'));
    var V = { s: 1, x: 0, y: 0, fw: 0, fh: 0, sw: 0, sh: 0 }, active = -1, shown = !p.warn || peek(cs.id).shown;
    var MAX = 4;
    function layout() {
      var a = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : 4 / 3;
      var fw = frame.clientWidth, maxH = Math.max(260, Math.min(window.innerHeight * (window.innerWidth < 700 ? 0.58 : 0.7), 640));
      var fh = Math.min(fw / a, maxH);
      if (!shown) { frame.style.height = 'auto'; return; }
      frame.style.height = fh + 'px';
      V.fw = fw; V.fh = fh;
      if (fw / a > fh) { V.sh = fh; V.sw = fh * a; } else { V.sw = fw; V.sh = fw / a; }
      stage.style.width = V.sw + 'px'; stage.style.height = V.sh + 'px';
      fit(false);
    }
    function clamp() {
      var w = V.sw * V.s, h = V.sh * V.s;
      V.x = w <= V.fw ? (V.fw - w) / 2 : Math.min(0, Math.max(V.fw - w, V.x));
      V.y = h <= V.fh ? (V.fh - h) / 2 : Math.min(0, Math.max(V.fh - h, V.y));
    }
    function apply(anim) {
      clamp();
      stage.classList.toggle('anim', !!anim && !RM());
      stage.style.transform = 'translate(' + V.x + 'px,' + V.y + 'px) scale(' + V.s + ')';
      stage.style.setProperty('--inv', (1 / V.s).toFixed(4));
    }
    function fit(anim) { V.s = 1; V.x = 0; V.y = 0; apply(anim); }
    function zoomAt(fx, fy, ns, anim) { ns = Math.max(1, Math.min(MAX, ns)); var ix = (fx - V.x) / V.s, iy = (fy - V.y) / V.s; V.s = ns; V.x = fx - ix * ns; V.y = fy - iy * ns; apply(anim); }
    function zoomTo(px, py, ns) { V.s = Math.max(1, Math.min(MAX, ns)); V.x = V.fw / 2 - px / 100 * V.sw * V.s; V.y = V.fh / 2 - py / 100 * V.sh * V.s; apply(true); }
    function paint() {
      var r = peek(cs.id), n = r.c.length, all = n >= cs.clues.length;
      hots.forEach(function (h, j) {
        var f = r.c.indexOf(j) >= 0; h.classList.toggle('found', f); h.classList.toggle('on', j === active);
        h.textContent = f ? String(j + 1) : ''; h.setAttribute('aria-label', f ? 'Clue ' + (j + 1) + ': ' + cs.clues[j][2] : 'Hidden clue ' + (j + 1) + ', not found yet');
        h.setAttribute('aria-pressed', j === active ? 'true' : 'false');
      });
      document.querySelector('.dt-found').textContent = '🔍 Clues found: ' + n + ' of ' + cs.clues.length;
      document.querySelector('.dt-ctrl + .dt-bar i').style.width = Math.round(100 * n / cs.clues.length) + '%';
      document.querySelector('.dt-clist').innerHTML = cs.clues.map(function (k, j) { var f = r.c.indexOf(j) >= 0; return '<li class="' + (f ? 'ok' : 'q') + '"><span class="n">' + (f ? '✓' : j + 1) + '</span>' + (f ? '<button type="button" data-open="' + j + '">' + k[2] + '</button>' : '<span>Not found yet</span>') + '</li>'; }).join('');
      document.getElementById('dt-go').innerHTML = all ? '<a class="btn primary" href="#detective/' + cs.id + '/hipp">Next: HIPP questions →</a>' : '<a class="btn" href="#detective/' + cs.id + '/hipp">Skip to the questions</a>';
    }
    function intro() {
      var r = peek(cs.id);
      document.getElementById('dt-panel').innerHTML = '<div class="dt-note"><h3>' + (r.c.length ? 'Keep looking' : 'Start investigating') + '</h3><p>' + (shown ? 'Find the glowing circles on the picture. Each one hides a clue.' : 'This picture has a content warning. Read it first, then choose whether to show the picture.') + '</p></div>';
    }
    function open(j, viaKey) {
      var r = rec(cs.id), k = cs.clues[j]; active = j;
      if (r.c.indexOf(j) < 0) { r.c.push(j); save(); }
      zoomTo(k[0], k[1], Math.min(MAX, Math.max(2.2, V.s)));
      hots.forEach(function (h) { h.classList.remove('hint'); });
      var all = r.c.length >= cs.clues.length, nxt = -1;
      for (var q = 1; q < cs.clues.length; q++) { var t = (j + q) % cs.clues.length; if (r.c.indexOf(t) < 0) { nxt = t; break; } }
      document.getElementById('dt-panel').innerHTML = '<div class="dt-note"><div class="small">Clue ' + (j + 1) + ' of ' + cs.clues.length + '</div><h3>' + k[2] + '</h3><p>' + k[3] + '</p>' + C().sayBtn(k[2] + '. ' + k[3]) +
        '<div class="actions"><button class="btn" type="button" data-z="fit">⤢ Zoom out</button>' + (all ? '<a class="btn primary" href="#detective/' + cs.id + '/hipp">All clues found! Next: HIPP →</a>' : '<button class="btn" type="button" data-z="hint">💡 Find the next clue</button>') + '</div></div>';
      paint();
      if (window.innerWidth < 860) { var pn = document.getElementById('dt-panel'); if (pn.scrollIntoView) pn.scrollIntoView({ block: 'nearest', behavior: RM() ? 'auto' : 'smooth' }); }
      if (viaKey) { var h3 = document.querySelector('#dt-panel h3'); if (h3) { h3.tabIndex = -1; h3.focus(); } }
    }
    function hint() {
      var r = peek(cs.id), j = -1;
      for (var q = 0; q < cs.clues.length; q++) if (r.c.indexOf(q) < 0) { j = q; break; }
      if (j < 0) { document.getElementById('dt-panel').innerHTML = '<div class="dt-note"><h3>You found them all!</h3><p>Tap any numbered circle to read a clue again, or go on to the HIPP questions.</p></div>'; return; }
      fit(true); hots.forEach(function (h, q) { h.classList.toggle('hint', q === j); });
      document.getElementById('dt-panel').innerHTML = '<div class="dt-note"><h3>💡 Hint</h3><p>Look for the circle that is pulsing faster and brighter (clue ' + (j + 1) + '). Tap or click it.</p></div>';
      hots[j].focus({ preventScroll: true });
    }
    function reveal() {
      shown = true; var r = rec(cs.id); r.shown = 1; save();
      var cw = frame.querySelector('.dt-cw'); if (cw) cw.remove(); stage.hidden = false; layout(); intro();
    }
    /* events */
    frame.parentNode.parentNode.addEventListener('click', function (e) {
      var z = e.target.closest('[data-z]'), o = e.target.closest('[data-open]'), h = e.target.closest('.dt-hot'), sh = e.target.closest('.dt-show');
      if (sh) { reveal(); return; }
      if (!shown && (z || h)) return;
      if (h) { if (moved) return; open(+h.getAttribute('data-j'), e.detail === 0); return; }
      if (o) { open(+o.getAttribute('data-open'), e.detail === 0); return; }
      if (!z) return;
      var m = z.getAttribute('data-z');
      if (m === 'in') zoomAt(V.fw / 2, V.fh / 2, V.s * 1.5, true);
      else if (m === 'out') zoomAt(V.fw / 2, V.fh / 2, V.s / 1.5, true);
      else if (m === 'fit') { active = -1; fit(true); paint(); }
      else if (m === 'hint') hint();
    });
    var ptrs = {}, last = null, pinch = null, moved = false;
    frame.addEventListener('pointerdown', function (e) {
      if (!shown || (e.pointerType === 'mouse' && e.button !== 0)) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = false;
      var ids = Object.keys(ptrs);
      if (ids.length === 1) last = { x: e.clientX, y: e.clientY };
      if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: V.s }; }
      stage.classList.remove('anim');
    });
    frame.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs), R = frame.getBoundingClientRect();
      if (ids.length >= 2 && pinch) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAt((a.x + b.x) / 2 - R.left, (a.y + b.y) / 2 - R.top, pinch.s * d / (pinch.d || 1), false); moved = true; return;
      }
      if (last) {
        var dx = e.clientX - last.x, dy = e.clientY - last.y;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        if (!moved) { moved = true; try { frame.setPointerCapture(e.pointerId); } catch (er) {} frame.classList.add('drag'); }
        V.x += dx; V.y += dy; last = { x: e.clientX, y: e.clientY }; apply(false);
      }
    });
    function up(e) { delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; if (!Object.keys(ptrs).length) { last = null; frame.classList.remove('drag'); setTimeout(function () { moved = false; }, 0); } }
    frame.addEventListener('pointerup', up); frame.addEventListener('pointercancel', up);
    frame.addEventListener('wheel', function (e) {
      if (!shown || !e.ctrlKey) return;   /* trackpad pinch and Ctrl + wheel zoom; a plain wheel still scrolls the page */
      e.preventDefault(); var R = frame.getBoundingClientRect();
      zoomAt(e.clientX - R.left, e.clientY - R.top, V.s * Math.exp(-e.deltaY / 220), false);
    }, { passive: false });
    frame.addEventListener('keydown', function (e) {
      if (!shown || e.target !== frame) return;
      var k = e.key, step = 50;
      if (k === 'ArrowLeft') V.x += step; else if (k === 'ArrowRight') V.x -= step; else if (k === 'ArrowUp') V.y += step; else if (k === 'ArrowDown') V.y -= step;
      else if (k === '+' || k === '=') { zoomAt(V.fw / 2, V.fh / 2, V.s * 1.5, true); e.preventDefault(); return; }
      else if (k === '-' || k === '_') { zoomAt(V.fw / 2, V.fh / 2, V.s / 1.5, true); e.preventDefault(); return; }
      else if (k === '0') { fit(true); e.preventDefault(); return; }
      else return;
      e.preventDefault(); apply(true);
    });
    var rz; function onResize() { if (!document.body.contains(frame)) { window.removeEventListener('resize', onResize); return; } clearTimeout(rz); rz = setTimeout(layout, 120); }
    window.addEventListener('resize', onResize);
    if (img.complete && img.naturalWidth) layout(); else img.addEventListener('load', layout);
    if (shown && p.warn) { var cw = frame.querySelector('.dt-cw'); if (cw) cw.remove(); stage.hidden = false; }
    layout(); paint(); intro();
  }

  /* ---------- step 2: HIPP questions ---------- */
  function mini(cs, p, r) {
    if (p.warn && !r.shown) return '<a class="btn" href="#detective/' + cs.id + '">🔍 Back to the picture</a>';
    return '<button class="dt-mini pzoom" type="button" data-pid="' + E(cs.id) + '" aria-label="Enlarge the picture: ' + E(p.alt) + '"><img src="' + E(p.src) + '" alt="' + E(p.alt) + '"><span>🔍 Enlarge</span></button>';
  }
  function hippView(cs, i) {
    var c = C(), p = US.pics[cs.id], r = peek(cs.id), x = cs.qs[i], hp = HIPP[x.k];
    var t = 'HIPP is how historians source a document: Historical situation, Intended audience, Purpose, and Point of view. Use the picture and the clues you found.';
    c.page(['#detective/' + cs.id, 'The picture'], '<div class="card">' + head(cs) + stepper(1, r, cs) +
      '<p class="lead">' + t + ' ' + c.sayBtn(t) + '</p>' +
      '<div class="qtop"><span>Question ' + (i + 1) + ' of ' + cs.qs.length + '</span><span>' + nRight(r) + ' right so far</span></div><div class="bar"><i style="width:' + Math.round(100 * i / cs.qs.length) + '%"></i></div>' +
      '<div class="dt-qrow"><div>' + mini(cs, p, r) + '</div><div><div class="dt-qhead"><span class="dt-badge" aria-hidden="true">' + hp[0] + '</span><span>' + hp[1] + '</span></div><div id="dt-q"></div><div class="actions" id="dt-next"></div></div></div></div>');
    US.ui.mc(document.getElementById('dt-q'), x, function (ok) {
      var R = rec(cs.id); R.q[i] = ok ? 1 : 0; save();
      var last = i + 1 >= cs.qs.length;
      document.getElementById('dt-next').innerHTML = last ? '<a class="btn primary" href="#detective/' + cs.id + '/dbq">Next: use it in a DBQ →</a>' : '<a class="btn primary" href="#detective/' + cs.id + '/hipp/' + (i + 1) + '">Next question →</a>';
      var b = document.querySelector('#dt-next a'); if (b) b.focus({ preventScroll: true });
    });
  }

  /* ---------- step 3: DBQ and case closed ---------- */
  function dbqView(cs) {
    var c = C(), p = US.pics[cs.id], R = rec(cs.id), fin = nAns(R) >= cs.qs.length; if (fin && !R.done) { R.done = 1; save(); }
    var nx = nextCase(cs.id), right = nRight(R), all = R.c.length >= cs.clues.length;
    var praise = right === cs.qs.length ? 'Every question right. Sharp sourcing!' : right ? 'Read the feedback on the ones you missed, then try again for a perfect case.' : 'Sourcing takes practice. Try the questions again after rereading the clues.';
    var t = 'How would you use this in a DBQ? ' + cs.dbq;
    c.page(HUB, '<div class="card">' + head(cs) + stepper(2, R, cs) +
      (fin ? '<div style="text-align:center;margin:10px 0 6px"><span class="dt-stamp">CASE CLOSED</span></div>' : '<p class="msg bad">This case is still open: answer the HIPP questions to close it.</p>') +
      '<div class="dt-sum"><div><b>' + R.c.length + '/' + cs.clues.length + '</b>clues found</div><div><b>' + right + '/' + cs.qs.length + '</b>HIPP questions right</div></div>' +
      '<div class="dt-qrow"><div>' + mini(cs, p, R) + '</div><div class="dt-dbq"><h3 style="margin-top:0">✍️ How would you use this in a DBQ?</h3><p>' + cs.dbq + '</p>' + c.sayBtn(t) +
      '<p class="small">Remember: for the sourcing point, explain HOW the historical situation, audience, purpose, or point of view matters for your argument, not just what it is.</p></div></div>' +
      (fin ? '<p>' + praise + '</p>' : '') +
      '<div class="actions">' + (!fin ? '<a class="btn primary" href="#detective/' + cs.id + '/hipp">Answer the HIPP questions →</a>' : '') + (nx ? '<a class="btn' + (fin ? ' primary' : '') + '" href="#detective/' + nx.id + '">Next case: ' + E(nx.name) + ' →</a>' : '<a class="btn' + (fin ? ' primary' : '') + '" href="#detective">🎉 All cases closed: see them all</a>') +
      (!all ? '<a class="btn" href="#detective/' + cs.id + '">Find the clues you missed</a>' : '') +
      '<button class="btn" type="button" id="dt-again">Try the questions again</button><a class="btn ghost" href="#detective">All pictures</a>' +
      (US.ESS && US.ESS.dbqs && US.ESS.dbqs.length ? '<a class="btn ghost" href="#dbq">📜 DBQ workshop</a>' : '') + '</div></div>');
    document.getElementById('dt-again').onclick = function () { var r = rec(cs.id); r.q = {}; save(); location.hash = '#detective/' + cs.id + '/hipp'; };
    if (fin && right === cs.qs.length && all && c.confetti && !RM()) c.confetti();
  }

  /* ---------- routing ---------- */
  function route(rest) {
    rest = rest || [];
    css();
    if (!on()) { closedPage('Your teacher hasn’t opened this yet.'); return; }
    var a = rest[0] || '';
    if (!a) { hub(0); return; }
    var pm = /^p([1-9])$/.exec(a); if (pm) { hub(+pm[1]); return; }
    var cs = BY[a];
    if (!cs || !US.pics || !US.pics[cs.id] || !US.pics[cs.id].src) { hub(0); return; }
    if (!C().unitOpen('u' + cs.p)) { closedPage('Your teacher hasn’t opened Period ' + cs.p + ' yet. <a href="#detective">See the open pictures</a>.'); return; }
    if (rest[1] === 'hipp') { var i = Math.max(0, Math.min(cs.qs.length - 1, parseInt(rest[2], 10) || 0)); hippView(cs, i); return; }
    if (rest[1] === 'dbq') { dbqView(cs); return; }
    caseView(cs);
  }

  US.ACTS = US.ACTS || {};
  US.ACTS[ID] = {
    icon: '🔍', name: 'Picture detective', sub: 'Zoom into real pictures from the past, find the hidden clues, and source them with HIPP.',
    units: [1, 2, 3, 4, 5, 6, 7, 8, 9], route: route,
    unitLinks: function (u) {
      if (!on() || !C().unitOpen('u' + u)) return [];
      var L = CASES.filter(function (x) { return x.p === u && US.pics && US.pics[x.id] && US.pics[x.id].src; });
      if (!L.length) return [];
      var d = L.filter(function (x) { return peek(x.id).done; }).length;
      return [{ href: '#detective/p' + u, icon: '🔍', name: 'Picture detective', sub: L.length + ' real pictures from this period: find the clues, then source them with HIPP' + (d ? ' (' + d + ' closed)' : '') }];
    },
    cases: CASES
  };
})();
