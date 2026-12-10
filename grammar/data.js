/* English 3 Grammar practice (asl.cool/grammar). Skills 5-8 from the class scope and sequence.
   All sentences and notes are written fresh for this site (the class slides were read for WHAT to practice, not copied).
   Item formats:
     mc:     [question, rightAnswer, whyRight, [[wrong, whyWrong], ...], context?]
     sort:   [word, 'bin' or 'bin1 bin2', why]
     tap:    'text with {target words} and [highlighted words]', why      -> [text, why]
     clause: 'DC:clause|, |IC:clause|.'  ('|' splits pieces; IC:/DC: pieces get labeled)
     gaps:   'Word^ word^ word.'  (^ = a mark belongs right after that word)  -> [text, why] */
var GR = {};

GR.skills = [
/* ================= SKILL 5 ================= */
{ id: 'trans', num: 5, name: 'Transitions', full: 'Transitions and Transitional Adverbs', icon: '🔗', color: '#4ab0f5',
  blurb: 'Words like however, therefore, and for example that connect ideas.',
  notes: [
    ['What a transition does', [
      'A <b>transition</b> is a word or phrase that connects one idea to the next, so the reader knows how the ideas are related.',
      'Ask yourself: <b>what does the second idea do to the first?</b> Does it add more? Give an example? Show a result? Say the opposite? Come next in time?',
      'Example: <b>The bus was late. As a result,</b> we missed first period. (The late bus <i>caused</i> the missed class.)'
    ]],
    ['The 8 types to know', [
      '<img class="nico" src="img/t-add.webp" alt=""><b>Addition</b> (adds another point): also, in addition, furthermore, moreover, besides, additionally',
      '<img class="nico" src="img/t-illus.webp" alt=""><b>Illustration</b> (gives an example): for example, for instance, such as, namely, to illustrate',
      '<img class="nico" src="img/t-cause.webp" alt=""><b>Cause &amp; Effect</b> (shows a result): therefore, as a result, consequently, thus, hence, accordingly',
      '<img class="nico" src="img/t-comp.webp" alt=""><b>Comparison</b> (shows two things are alike): similarly, likewise, in the same way, just as',
      '<img class="nico" src="img/t-contr.webp" alt=""><b>Contrast</b> (shows a difference or a surprise): however, on the other hand, in contrast, nevertheless, instead, otherwise',
      '<img class="nico" src="img/t-emph.webp" alt=""><b>Emphasis</b> (makes a point stronger): indeed, in fact, of course, certainly, above all, most importantly',
      '<img class="nico" src="img/t-time.webp" alt=""><b>Time &amp; Sequence</b> (shows order): first, next, then, meanwhile, afterward, later, finally, eventually',
      '<img class="nico" src="img/t-place.webp" alt=""><b>Direction &amp; Place</b> (shows where): here, there, nearby, beyond, above, below, next to, in the distance'
    ]],
    ['Transitional adverbs and punctuation', [
      '<img class="nico" src="img/j-adv.webp" alt=""><img class="nico" src="img/pos-adverb.webp" alt="">A <b>transitional adverb</b> (also called a <b>conjunctive adverb</b>) is a transition like however, therefore, furthermore, consequently, meanwhile.',
      '<b>Starting a sentence:</b> put a comma after it. <br>The essay is organized. <b>Furthermore,</b> it has strong evidence.',
      '<b>Joining two complete sentences:</b> semicolon BEFORE, comma AFTER. <br>She studied every night<b>; therefore,</b> her grade went up.',
      '<b>In the middle of one sentence:</b> commas on both sides. <br>The test<b>, however,</b> was easier than we thought.',
      '<b>Never</b> join two complete sentences with just a comma: <i>“She studied, therefore she passed.”</i> is wrong (it is a comma splice). <img class="rnote sm" src="img/r-splice.webp" alt="">Use a semicolon or a period.'
    ]],
    ['Quick tricks', [
      'If the second idea is the <b>opposite</b> or a <b>surprise</b>, you need contrast (however, nevertheless).',
      'If the second idea <b>happened because of</b> the first, you need cause &amp; effect (therefore, as a result).',
      'If the second idea is <b>one case of</b> the first, you need illustration (for example).',
      '<b>Similarly</b> and <b>likewise</b> only work when the two ideas are truly alike.'
    ]]
  ],
  acts: [
    { id: 'pick', type: 'mc', icon: '✏️', title: 'Pick the transition', desc: 'Fill the blank with the word that fits the meaning', prompt: 'Choose the transition that makes the meaning clear.', items: [
      ['The weather was terrible. ____, the soccer game was canceled.', 'As a result', 'The bad weather <b>caused</b> the cancellation, so you need a cause &amp; effect word.', [['However', '“However” signals a surprise or opposite, but canceling a game in bad weather is not a surprise.'], ['For example', 'A canceled game is not an <i>example</i> of bad weather; it is a <i>result</i> of it.']]],
      ['My brother loves scary movies. ____, my sister can’t watch them at all.', 'In contrast', 'The two siblings are <b>opposite</b>, so you need a contrast word.', [['Therefore', 'The brother liking scary movies does not <i>cause</i> the sister to dislike them.'], ['Similarly', '“Similarly” means they are alike, but they are opposite.']]],
      ['He forgot his charger at home; ____, his phone died by lunch.', 'consequently', 'The dead phone is the <b>result</b> of forgetting the charger: cause &amp; effect.', [['likewise', '“Likewise” compares two things that are alike. Nothing is being compared here.'], ['for instance', 'A dead phone is not an <i>example</i> of forgetting a charger; it is what happened <i>because</i> of it.']]],
      ['Our team lost the first three games. ____, we won the championship.', 'Nevertheless', 'Winning after losing is a <b>surprise</b>. “Nevertheless” means “even so” (contrast).', [['Therefore', 'Losing games does not <i>cause</i> a team to win the championship.'], ['Similarly', 'Losing and winning are opposites, not similar.']]],
      ['Exercise is good for your body. ____, it can improve your mood.', 'In addition', 'The second sentence <b>adds</b> another benefit of exercise.', [['However', 'Nothing opposite is happening: both sentences say exercise is good.'], ['Instead', '“Instead” means one thing replaces another. A better mood doesn’t replace a healthy body.']]],
      ['Many fruits are high in vitamin C. ____, oranges and strawberries have plenty.', 'For example', 'Oranges and strawberries are <b>examples</b> of fruits with vitamin C (illustration).', [['In contrast', 'Oranges agree with the first sentence; they are not different from it.'], ['Meanwhile', '“Meanwhile” means “at the same time.” No time is being shown.']]],
      ['First, preheat the oven. ____, mix the flour and the sugar.', 'Next', 'These are steps in order, so you need a time &amp; sequence word.', [['In contrast', 'The steps are not opposites.'], ['For instance', 'Mixing flour is not an example of preheating the oven; it is the next step.']]],
      ['Practice your lines every night. ____, you might forget them on stage.', 'Otherwise', '“Otherwise” means “if you don’t.” If you don’t practice, you might forget.', [['Furthermore', '“Furthermore” adds a second good thing, but forgetting your lines is a warning, not an extra point.'], ['Similarly', 'Practicing and forgetting are not alike.']]],
      ['Dogs need a walk every day. ____, most cats are happy to stay inside.', 'On the other hand', 'Dogs and cats are being shown as <b>different</b> (contrast).', [['Likewise', '“Likewise” would mean cats are the same as dogs, but they are different here.'], ['As a result', 'Dogs needing walks does not <i>cause</i> cats to stay inside.']]],
      ['Lena practiced piano for two hours every day. ____, she won first place at the recital.', 'As a result', 'Winning came <b>because of</b> all that practice: cause &amp; effect.', [['Nevertheless', '“Nevertheless” signals a surprise. Winning after lots of practice is expected, not surprising.'], ['For instance', 'Winning is not an example of practicing; it is a result.']]],
      ['The library was completely silent. ____, the cafeteria next door was loud and crowded.', 'Meanwhile', '“Meanwhile” shows two things happening <b>at the same time</b> in different places.', [['Therefore', 'The quiet library did not <i>cause</i> the loud cafeteria.'], ['For example', 'The cafeteria is not an example of the library.']]],
      ['Volunteering looks great on college applications. ____, it helps you meet new people.', 'Moreover', '“Moreover” <b>adds</b> a second reason volunteering is good.', [['Otherwise', '“Otherwise” means “if not,” which doesn’t fit here.'], ['In contrast', 'Both sentences say good things about volunteering; nothing is opposite.']]],
      ['The trail ends at a wooden bridge. ____, a waterfall drops into the river.', 'Beyond the bridge', 'This tells <b>where</b> the waterfall is: direction &amp; place.', [['Therefore', 'The bridge does not cause the waterfall.'], ['For instance', 'A waterfall is not an example of a bridge.']]],
      ['The new park has a big playground. ____, there is a dog park with benches.', 'Next to it', 'This tells <b>where</b> the dog park is: direction &amp; place.', [['However', 'A dog park is not the opposite of a playground; it is another thing in the park.'], ['As a result', 'The playground did not cause the dog park.']]],
      ['The test was not just hard. ____, it was the hardest test of the year.', 'In fact', '“In fact” makes the point <b>stronger</b> (emphasis).', [['For example', 'The second sentence is not an example; it makes the first idea stronger.'], ['Similarly', 'Nothing is being compared.']]],
      ['Bring water, snacks, and sunscreen. ____, don’t forget your permission slip.', 'Most importantly', 'The permission slip is the <b>most important</b> thing (emphasis).', [['In contrast', 'The slip is not the opposite of the snacks; it is one more, very important item.'], ['Similarly', 'This is not a comparison.']]],
      ['Mr. Lopez gives a quiz every Friday. ____, Ms. Reed tests us at the end of each week.', 'Similarly', 'Both teachers do the <b>same</b> thing, so this is comparison.', [['However', '“However” would mean the teachers do different things, but they do the same thing.'], ['As a result', 'Mr. Lopez’s quizzes don’t cause Ms. Reed’s tests.']]],
      ['Plants need sunlight to grow. ____, people need sleep to stay healthy.', 'In the same way', 'Plants and people are being shown as <b>alike</b>: both need something to stay healthy.', [['Therefore', 'Plants needing sun does not <i>cause</i> people to need sleep.'], ['Instead', 'Sleep does not replace sunlight; the two ideas are being compared.']]],
      ['Some animals are most active at night. ____, owls hunt after dark.', 'For instance', 'Owls are <b>one example</b> of a night animal (illustration).', [['Meanwhile', '“Meanwhile” shows something at the same time, not an example.'], ['However', 'Owls agree with the first sentence; they are not the opposite.']]],
      ['We waited in line for over an hour. ____, the doors opened.', 'Finally', 'The doors opened at the <b>end</b> of a long wait: time &amp; sequence.', [['For example', 'The doors opening is not an example of waiting.'], ['Similarly', 'Nothing is being compared.']]],
      ['I wanted to go to the movies. ____, I stayed home to study.', 'Instead', 'Studying <b>replaced</b> the movies. “Instead” is a contrast word.', [['Likewise', '“Likewise” would mean the two ideas are the same, but studying is the opposite of going out.'], ['For example', 'Staying home is not an example of going to the movies.']]],
      ['The roads were icy; ____, school started two hours late.', 'therefore', 'The late start is the <b>result</b> of icy roads: cause &amp; effect.', [['similarly', 'Nothing is being compared.'], ['for example', 'A late start is not an example of icy roads.']]],
      ['The book was over 400 pages long; ____, I finished it in two days.', 'however', 'Finishing a long book that fast is a <b>surprise</b>, so you need contrast.', [['therefore', 'A long book doesn’t <i>cause</i> you to read it quickly.'], ['for instance', 'Finishing it is not an example of the book being long.']]],
      ['Before the show, the cast warmed up their voices. ____, they put on their costumes.', 'Afterward', 'This shows what happened <b>next</b>: time &amp; sequence.', [['In contrast', 'Putting on costumes is not the opposite of warming up.'], ['For instance', 'Costumes are not an example of warming up.']]],
      ['Our school has many clubs, ____ chess, robotics, and art.', 'such as', '“Such as” introduces <b>examples</b> of clubs (illustration).', [['however', 'Chess and robotics agree with “many clubs”; nothing is opposite.'], ['therefore', 'Chess club is not a result of having many clubs; it is an example.']]],
      ['Sleep is important for teenagers. ____, doctors say it matters as much as healthy food.', 'Indeed', '“Indeed” makes the point <b>stronger</b> (emphasis): sleep isn’t just important, it’s as important as food.', [['Instead', '“Instead” would mean doctors’ advice replaces sleep, which doesn’t make sense.'], ['Meanwhile', '“Meanwhile” shows time, but nothing is happening at the same time.']]]
    ]},
    { id: 'types', type: 'sort', icon: '🗂️', title: 'Name the type', desc: 'Sort each transition into one of the 8 types', prompt: 'Which type of transition is this?',
      bins: [['add', 'Addition'], ['illus', 'Illustration'], ['cause', 'Cause & Effect'], ['comp', 'Comparison'], ['contr', 'Contrast'], ['emph', 'Emphasis'], ['time', 'Time & Sequence'], ['place', 'Direction & Place']],
      items: [
        ['furthermore', 'add', '“Furthermore” adds another point.'],
        ['in addition', 'add', '“In addition” adds another point.'],
        ['moreover', 'add', '“Moreover” adds another point, a little more formally.'],
        ['additionally', 'add', '“Additionally” adds another point.'],
        ['also', 'add emph', '“Also” adds another point (some charts list it under emphasis too).'],
        ['for example', 'illus', '“For example” gives an example.'],
        ['for instance', 'illus', '“For instance” gives an example.'],
        ['such as', 'illus', '“Such as” introduces examples.'],
        ['namely', 'illus', '“Namely” names exactly which ones you mean, like an example.'],
        ['therefore', 'cause', '“Therefore” shows a result.'],
        ['as a result', 'cause', '“As a result” shows a result.'],
        ['consequently', 'cause', '“Consequently” shows a result (a consequence).'],
        ['thus', 'cause', '“Thus” shows a result.'],
        ['hence', 'cause', '“Hence” shows a result.'],
        ['similarly', 'comp', '“Similarly” shows two things are alike.'],
        ['likewise', 'comp', '“Likewise” shows two things are alike.'],
        ['in the same way', 'comp', '“In the same way” shows two things are alike.'],
        ['however', 'contr', '“However” shows a difference or a surprise.'],
        ['on the other hand', 'contr', '“On the other hand” shows the other side, a difference.'],
        ['nevertheless', 'contr', '“Nevertheless” means “even so,” a surprise.'],
        ['in contrast', 'contr', '“In contrast” shows a difference.'],
        ['instead', 'contr', '“Instead” shows one thing replacing another.'],
        ['indeed', 'emph', '“Indeed” makes a point stronger.'],
        ['in fact', 'emph', '“In fact” makes a point stronger.'],
        ['of course', 'emph', '“Of course” stresses that something is obvious or certain.'],
        ['above all', 'emph', '“Above all” points out the most important thing.'],
        ['next', 'time', '“Next” shows order.'],
        ['meanwhile', 'time', '“Meanwhile” means “at the same time.”'],
        ['afterward', 'time', '“Afterward” means “after that.”'],
        ['eventually', 'time', '“Eventually” means “after a while.”'],
        ['finally', 'time', '“Finally” shows the last step in order.'],
        ['nearby', 'place', '“Nearby” tells where.'],
        ['beyond', 'place', '“Beyond” tells where (farther than).'],
        ['in the distance', 'place', '“In the distance” tells where.'],
        ['above', 'place', '“Above” tells where.'],
        ['next to', 'place', '“Next to” tells where.']
      ]},
    { id: 'write', img: 'wr-transitions', type: 'write', noMix: true, icon: '⌨️', title: 'Type it yourself', desc: 'Join two sentences with a transition: you type it', prompt: 'Type one sentence that joins both, with the right transition and punctuation.', items: [
      ['The test was hard.', 'Most of us passed.', 'contr'],
      ['It snowed all night.', 'School was canceled.', 'cause'],
      ['Our team has a great coach.', 'The players work hard.', 'add'],
      ['Some animals sleep all winter.', 'Bears hibernate for months.', 'illus'],
      ['Jada wanted to sleep in.', 'She got up early to walk the dog.', 'contr', ['instead']],
      ['Leo forgot his charger.', 'His phone died before lunch.', 'cause'],
      ['We finished our homework.', 'We watched a movie.', 'time'],
      ['The museum is free on Sundays.', 'It has a great gift shop.', 'add'],
      ['My little brother loves bugs.', 'He keeps a jar of ladybugs on his desk.', 'illus'],
      ['The pizza looked burned.', 'It tasted delicious.', 'contr'],
      ['The bridge was closed.', 'We took the long way home.', 'cause'],
      ['Marcus cleaned his room.', 'He went outside to shoot hoops.', 'time'],
      ['The forecast called for sun.', 'It rained all day.', 'contr'],
      ['Our class raised five hundred dollars.', 'We bought new books for the library.', 'cause'],
      ['Exercise helps your heart.', 'It can improve your mood.', 'add'],
      ['Many fruits are full of vitamin C.', 'Oranges and strawberries have plenty of it.', 'illus'],
      ['Sam finished his chores.', 'He rode his bike to the park.', 'time'],
      ['Mia practiced her speech for weeks.', 'She felt nervous on stage.', 'contr']
    ]},
    { id: 'punct', img: 'u-semi', type: 'mc', icon: '❗', title: 'Punctuate it', desc: 'Semicolons and commas with transitional adverbs', prompt: 'Which sentence is punctuated correctly?', items: [
      ['Which is punctuated correctly?', 'She studied all week; therefore, she passed.', 'Two complete sentences joined by “therefore”: <b>semicolon before, comma after</b>.', [['She studied all week, therefore she passed.', 'A comma can’t join two complete sentences (comma splice), and “therefore” needs a comma after it.'], ['She studied all week; therefore she passed.', 'The semicolon is right, but there needs to be a comma after “therefore.”']]],
      ['Which is punctuated correctly?', 'The bus was late. However, we still made it.', 'A transition starting a sentence gets a <b>comma after it</b>.', [['The bus was late. However we still made it.', 'You need a comma after “However.”'], ['The bus was late, however, we still made it.', 'This joins two complete sentences with only commas (comma splice). Use a period or a semicolon before “however.”']]],
      ['Which is punctuated correctly?', 'The movie, however, was too long.', 'When the transition interrupts the middle of ONE sentence, put <b>commas on both sides</b>.', [['The movie however, was too long.', 'You need a comma on both sides of “however.”'], ['The movie; however, was too long.', 'A semicolon belongs between two complete sentences. “The movie” is not a complete sentence.']]],
      ['Which is punctuated correctly?', 'I love pizza; in fact, I could eat it every day.', 'Two complete sentences + “in fact”: <b>semicolon before, comma after</b>.', [['I love pizza, in fact I could eat it every day.', 'A comma alone can’t join two complete sentences.'], ['I love pizza; in fact I could eat it every day.', 'You need a comma after “in fact.”']]],
      ['Which is punctuated correctly?', 'We missed the bus. As a result, we walked to school.', 'New sentence starting with a transition: <b>comma after</b> “As a result.”', [['We missed the bus, as a result we walked to school.', 'Two complete sentences can’t be joined with just a comma.'], ['We missed the bus. As a result we walked, to school.', 'The comma belongs right after “As a result,” not before “to school.”']]],
      ['Which is punctuated correctly?', 'Bring a jacket; otherwise, you will be cold.', '“Bring a jacket” and “you will be cold” are both complete, so: <b>semicolon, otherwise, comma</b>.', [['Bring a jacket, otherwise, you will be cold.', 'The first comma should be a semicolon; commas alone can’t join two complete sentences.'], ['Bring a jacket; otherwise you will be cold.', 'You need a comma after “otherwise.”']]],
      ['Which is punctuated correctly?', 'Several students, for example, stayed after school to help.', '“For example” interrupts one sentence, so it gets <b>commas on both sides</b>.', [['Several students for example, stayed after school to help.', 'You need a comma before “for example” too.'], ['Several students; for example, stayed after school to help.', '“Several students” is not a complete sentence, so a semicolon can’t go there.']]],
      ['Which is punctuated correctly?', 'It rained all day; nevertheless, the game went on.', 'Two complete sentences + “nevertheless”: <b>semicolon before, comma after</b>.', [['It rained all day, nevertheless the game went on.', 'Comma splice: a comma can’t join two complete sentences.'], ['It rained all day; nevertheless the game, went on.', 'The comma belongs right after “nevertheless.”']]],
      ['Which is punctuated correctly?', 'The cafeteria was packed. Meanwhile, the library was empty.', 'A transition starting a sentence gets a <b>comma after it</b>.', [['The cafeteria was packed, meanwhile the library was empty.', 'Comma splice: use a period or a semicolon.'], ['The cafeteria was packed. Meanwhile the library, was empty.', 'The comma goes right after “Meanwhile.”']]],
      ['Which sentence needs a semicolon to be correct?', 'I finished early, consequently, I helped my friend.', 'Both sides are complete sentences, so the comma before “consequently” must be a <b>semicolon</b>: I finished early; consequently, I helped my friend.', [['I finished early. Consequently, I helped my friend.', 'This one is already correct: a period, then a comma after the transition.'], ['My friend, however, still needed help.', 'This one is already correct: “however” interrupts one sentence, so commas on both sides.']]],
      ['Which is punctuated correctly?', 'The test was hard; however, most of us passed.', 'Two complete sentences joined by “however”: <b>semicolon before, comma after</b>.', [['The test was hard, however most of us passed.', 'A comma can’t join two complete sentences (comma splice), and “however” needs a comma after it.'], ['The test was hard; however most of us passed.', 'The semicolon is right, but you need a comma after “however.”']]],
      ['Which is punctuated correctly?', 'My phone died. Consequently, I missed your text.', 'A transition starting a new sentence gets a <b>comma after it</b>.', [['My phone died, consequently, I missed your text.', 'This joins two complete sentences with only commas (comma splice). Use a period or a semicolon before “consequently.”'], ['My phone died. Consequently I missed your text.', 'You need a comma after “Consequently.”']]],
      ['Which is punctuated correctly?', 'Our coach, on the other hand, stayed calm.', '“On the other hand” interrupts one sentence, so it gets <b>commas on both sides</b>.', [['Our coach on the other hand, stayed calm.', 'You need a comma before “on the other hand” too.'], ['Our coach; on the other hand, stayed calm.', 'A semicolon belongs between two complete sentences. “Our coach” is not a complete sentence.']]],
      ['Which is punctuated correctly?', 'The store was closed; instead, we went to the park.', 'Two complete sentences + “instead”: <b>semicolon before, comma after</b>.', [['The store was closed, instead we went to the park.', 'Comma splice: a comma alone can’t join two complete sentences.'], ['The store was closed; instead we went, to the park.', 'The comma belongs right after “instead,” not in the middle of “went to the park.”']]],
      ['Which is punctuated correctly?', 'Dogs need daily walks; cats, however, are happy indoors.', 'A semicolon joins the two complete sentences, and “however” interrupts the second one, so it gets <b>commas on both sides</b>.', [['Dogs need daily walks, cats, however, are happy indoors.', 'The first comma joins two complete sentences by itself (comma splice). It should be a semicolon.'], ['Dogs need daily walks; cats however are happy indoors.', '“However” interrupts the sentence, so it needs commas on both sides.']]],
      ['Which is punctuated correctly?', 'Maya loves to draw; similarly, her sister paints every weekend.', 'Two complete sentences + “similarly”: <b>semicolon before, comma after</b>.', [['Maya loves to draw, similarly, her sister paints every weekend.', 'Comma splice: the first comma should be a semicolon.'], ['Maya loves to draw; similarly her sister paints every weekend.', 'You need a comma after “similarly.”']]]
    ]}
  ]
},

/* ================= SKILL 6 ================= */
{ id: 'pron', num: 6, name: 'Pronoun–Antecedent', full: 'Pronoun–Antecedent Agreement', icon: '👉', color: '#a685f2',
  blurb: 'Find what a pronoun refers to and make them match.',
  notes: [
    ['Pronoun and antecedent', [
      '<img class="nico" src="img/pos-pronoun.webp" alt="">A <b>pronoun</b> takes the place of a noun (person, place, thing, or idea): he, she, it, they, his, her, its, their, we, our…',
      'The <b>antecedent</b> is the noun the pronoun replaces. (“Ante” means <i>before</i>; it usually comes before the pronoun.)',
      '<b>Marcus</b> forgot <b>his</b> lunch. → “his” is the pronoun; “Marcus” is the antecedent.',
      'To find the antecedent, ask: <b>who or what does this pronoun mean?</b> Then look back for that noun.'
    ]],
    ['Pronoun chart', [
      '<table class="ptab"><tr><th></th><th>Subject</th><th>Object</th><th>Owner</th><th>-self</th></tr>' +
      '<tr><td>I (1st)</td><td>I</td><td>me</td><td>my / mine</td><td>myself</td></tr>' +
      '<tr><td>you (2nd)</td><td>you</td><td>you</td><td>your / yours</td><td>yourself</td></tr>' +
      '<tr><td>he</td><td>he</td><td>him</td><td>his</td><td>himself</td></tr>' +
      '<tr><td>she</td><td>she</td><td>her</td><td>her / hers</td><td>herself</td></tr>' +
      '<tr><td>it (thing)</td><td>it</td><td>it</td><td>its</td><td>itself</td></tr>' +
      '<tr><td>we</td><td>we</td><td>us</td><td>our / ours</td><td>ourselves</td></tr>' +
      '<tr><td>they</td><td>they</td><td>them</td><td>their / theirs</td><td>themselves</td></tr></table>',
      '<img class="nico" src="img/p-itsits.webp" alt=""><b>its</b> = belongs to it. <b>it’s</b> = it is. The tree lost <b>its</b> leaves.'
    ]],
    ['They have to agree', [
      'A pronoun must match its antecedent in:',
      '<b>Number:</b> one → singular (he, she, it, his, her, its). More than one → plural (they, them, their).',
      '<b>Gender:</b> Sarah → she/her. Marcus → he/his. A thing → it/its.',
      '<b>Person:</b> don’t switch from “a student” to “you.” <i>A student</i> should bring <i>his or her</i> notebook (not “your” notebook).',
      '<img class="nico" src="img/p-many.webp" alt=""><b>Sarah and Mia</b> finished <b>their</b> project. (two people joined by <b>and</b> = plural)'
    ]],
    ['The tricky ones', [
      '<img class="nico" src="img/p-group.webp" alt=""><b>Groups acting as one</b> (team, class, jury, committee, band, family, school) → <b>it / its</b>. <br>The jury reached <b>its</b> verdict.',
      '<img class="nico" src="img/p-eachone.webp" alt=""><b>Each of…, One of…, Either of…, Neither of…</b> → the antecedent is “each” or “one,” so it’s <b>singular</b>. <br>Each of the novels has <b>its</b> own theme.',
      '<b>Both, few, many, several</b> → plural. <br>Both of the boys forgot <b>their</b> homework.',
      '<img class="nico" src="img/p-magnet.webp" alt=""><b>or / nor</b> → match the noun <b>closer</b> to the pronoun. <br>Neither the players nor the coach forgot <b>his</b> whistle. <br>Neither the coach nor the players forgot <b>their</b> uniforms.',
      '<b>Everyone, everybody, someone, somebody, anyone:</b> your class slides accept <b>their</b>. <br>Someone left <b>their</b> phone on the desk.',
      '<img class="nico" src="img/p-person.webp" alt=""><b>A singular noun like “a student” or “a person”:</b> your class slides change “they” to <b>“he or she.”</b> <i>Your slides corrected “If a student wants to succeed, they must work hard” to “she or he must work hard.” For this class, use “he or she” after a singular noun, or make the noun plural: “If students want to succeed, they must work hard.”</i>',
      '<b>Things are never “their” when there is only one:</b> The flower lost <b>its</b> petals.'
    ]],
    ['Unclear pronouns', [
      'Sometimes a pronoun could mean two people: “When Maya called Jess, <b>she</b> was upset.” Who was upset? The reader can’t tell, so good writers fix it: “Jess was upset when Maya called.”',
      'In a reading passage, look back for the <b>closest noun that fits</b> in number (one or more than one) and makes sense.'
    ]]
  ],
  acts: [
    { id: 'find', type: 'tap', icon: '👆', title: 'Find the antecedent', desc: 'Tap the word the pronoun refers to', prompt: 'Tap the antecedent of the highlighted pronoun.', items: [
      ['The {players} forgot [their] equipment in the locker room.', '“Their” means the players (more than one, so plural).'],
      ['The {committee} presented [its] final decision.', 'The committee acts as one group, so it gets “its.”'],
      ['{Everyone} in the choir brought [their] music folder.', '“Their” refers to “Everyone.” Your class slides accept “their” for everyone/someone.'],
      ['Either the girls or {Marcus} will bring [his] speaker to the party.', 'With <b>or</b>, the pronoun matches the closer noun: Marcus → his.'],
      ['{Grandma} lost [her] glasses again.', '“Her” means Grandma.'],
      ['After the {dog} ate dinner, [it] fell asleep on the couch.', '“It” means the dog.'],
      ['{Tyler and Ana} finished [their] science project early.', 'Two people joined by <b>and</b> = plural, so “their” means Tyler and Ana.'],
      ['The {band} played [its] last song at midnight.', 'The band acts as one group, so “its.”'],
      ['{Each} of the girls brought [her] own lunch.', 'The antecedent is <b>Each</b> (one girl at a time), not “girls.” That’s why the pronoun is singular.'],
      ['When {Jordan} called, [he] asked about the homework.', '“He” means Jordan.'],
      ['The {books} on the top shelf have dust on [them].', '“Them” means the books, not the shelf (only one shelf would be “it”).'],
      ['Neither the teachers nor the {students} wanted [their] break to end.', 'With <b>nor</b>, match the closer noun: students → their.'],
      ['{My sister and I} cleaned [our] room.', '“Our” includes me, so it means “my sister and I.”'],
      ['The {city} cleaned up [its] parks after the storm.', '“Its” means the city.'],
      ['{Mr. Patel} told the class that [he] would be absent on Friday.', '“He” means Mr. Patel. (The class is “it,” not “he.”)'],
      ['{One} of the boys forgot [his] jacket on the bus.', 'The antecedent is <b>One</b> (one boy), not “boys.”'],
      ['The {phone} rang, but nobody answered [it].', '“It” means the phone.'],
      ['Before {Ava} gave the speech, [she] took a deep breath.', '“She” means Ava.'],
      ['Because [they] were tired, the {hikers} stopped to rest.', 'Tricky! Here the pronoun comes <b>first</b>. “They” means the hikers.'],
      ['The {school} updated [its] website over the summer.', 'A school is one thing → “its.”'],
      ['The {cat} chased [its] tail around the kitchen.', 'One animal (not named) → “its” means the cat.'],
      ['Jamal thanked {Sofia} because [she] lent him a pencil.', '“She” is one girl or woman, and Sofia is the one who lent the pencil.'],
      ['Neither the coach nor the {players} remembered [their] water bottles.', 'With <b>nor</b>, the pronoun matches the closer noun: players → their.'],
      ['Before [she] left for work, {Ms. Diaz} packed a lunch.', 'Tricky! The pronoun comes <b>first</b>. “She” means Ms. Diaz.'],
      ['{Each} of the boys packed [his] own lunch.', 'The antecedent is <b>Each</b> (one boy at a time), not “boys.” That’s why it is “his,” not “their.”'],
      ['The {students} who finished early handed in [their] tests.', '“Their” means the students (more than one, so plural).']
    ]},
    { id: 'agree', type: 'mc', icon: '🧩', title: 'Make it agree', desc: 'Choose the pronoun that matches', prompt: 'Choose the pronoun that agrees with its antecedent.', items: [
      ['The jury announced ____ verdict.', 'its', 'A jury acts as <b>one group</b>, so it is singular: its.', [['their', 'The jury is deciding together as one group, so your class uses “its.”'], ['his', 'A jury is a group, not one man.']]],
      ['Each of the novels has ____ own theme.', 'its', 'The antecedent is <b>Each</b> (one novel at a time) → its.', [['their', '“Novels” is plural, but the real antecedent is “Each,” which is singular.'], ['his', 'A novel is a thing, so it is “its.”']]],
      ['Sarah and Mia finished ____ project.', 'their', 'Two people joined by <b>and</b> = plural → their.', [['her', '“Her” is only one person, but there are two.'], ['its', '“Its” is for a thing, not people.']]],
      ['Neither the coach nor the players forgot ____ uniforms.', 'their', 'With <b>nor</b>, match the <b>closer</b> noun: players (plural) → their.', [['his', '“Coach” is farther away. The closer noun, “players,” is plural.'], ['its', 'People are never “its.”']]],
      ['Neither the players nor the coach forgot ____ whistle.', 'his', 'With <b>nor</b>, match the <b>closer</b> noun: the coach (one person) → his.', [['their', '“Players” is farther away. The closer noun, “coach,” is singular.'], ['its', 'A coach is a person, not “it.”']]],
      ['Someone left ____ phone on the desk.', 'their', 'Your class slides use <b>their</b> with someone/everyone.', [['its', 'A person is never “its.”'], ['our', '“Our” would include the speaker; nothing in the sentence says “we.”']]],
      ['The team celebrated ____ victory with pizza.', 'its', 'The team acts as <b>one group</b> → its.', [['their', 'Your class treats a group noun like team or jury as one thing: “its.”'], ['it’s', '“It’s” means “it is.” “It is victory” doesn’t make sense.']]],
      ['Every girl on the team wore ____ jersey.', 'her', '“Every girl” means one girl at a time → her.', [['its', 'A girl is a person, not “it.”'], ['them', '“Them” is not an owner word; you would need “their.”']]],
      ['My parents said ____ would pick me up at five.', 'they', 'Parents = two people → they.', [['he', '“He” is one person, but there are two parents.'], ['it', 'Parents are people, not “it.”']]],
      ['The oak tree lost all of ____ leaves.', 'its', 'One tree → its (belongs to it).', [['their', 'There is only one tree.'], ['it’s', '“It’s” means “it is.” “All of it is leaves” doesn’t make sense.']]],
      ['Marcus and I studied for ____ test together.', 'our', 'The antecedent includes <b>I</b>, so use the “we” form: our.', [['their', '“Their” leaves me out, but “I” is part of the group.'], ['his', '“His” leaves me out.']]],
      ['Either Jake or Leo will lend you ____ calculator.', 'his', 'With <b>or</b>, only ONE of them will lend it → his.', [['their', '“Or” means one or the other, not both, so it’s singular.'], ['its', 'Jake and Leo are people.']]],
      ['The students turned in ____ essays on time.', 'their', 'Students = more than one → their.', [['his', '“His” is one person.'], ['its', 'Students are people.']]],
      ['One of the girls lost ____ earring.', 'her', 'The antecedent is <b>One</b> (one girl) → her.', [['their', '“Girls” is plural, but the real antecedent is “One.”'], ['its', 'A girl is a person.']]],
      ['The class held ____ fundraiser in the gym.', 'its', 'The class acts as <b>one group</b> → its.', [['their', 'Your class treats a group noun as one thing: “its.”'], ['her', 'A class is a group, not one girl.']]],
      ['If students want to succeed, ____ must work hard.', 'they', '“Students” is plural → they.', [['he or she', '“He or she” is for ONE student. “Students” is more than one.'], ['you', 'Don’t switch from “students” to “you.”']]],
      ['Both of the boys forgot ____ homework.', 'their', '<b>Both</b> is always plural → their.', [['his', '“Both” means two boys, so it’s plural.'], ['its', 'Boys are people.']]],
      ['A student who wants to pass should review ____ notes every night.', 'his or her', '“A student” is <b>one person</b> in the third person. Your class uses “his or her.”', [['your', 'Don’t switch from “a student” to “you.” Stay in the third person.'], ['its', 'A student is a person, not “it.”']]],
      ['Several of the teachers brought ____ dogs to the fundraiser.', 'their', '<b>Several</b> is plural → their.', [['her', '“Several” means more than one teacher.'], ['its', 'Teachers are people.']]],
      ['The dog wagged ____ tail.', 'its', 'One animal (not named) → its.', [['it’s', '“It’s” means “it is.” “The dog wagged it is tail” doesn’t make sense.'], ['their', 'There is only one dog.']]],
      ['Every student must bring ____ own pencil.', 'his or her', '“Every student” means one student at a time, so it is singular. Your class uses <b>his or her</b>.', [['their', 'Your class uses “his or her” after “every student.”'], ['its', 'A student is a person, not a thing.']]],
      ['Either the cats or the dog will eat ____ dinner first.', 'its', 'With <b>or</b>, match the closer noun. “Dog” is closer and singular → its.', [['their', '“Cats” is plural, but the closer noun is “dog,” which is singular.'], ['it’s', '“It’s” means “it is.” “Eat it is dinner” doesn’t make sense.']]],
      ['The band packed up ____ instruments after the concert.', 'its', 'A band acts as <b>one group</b>, so your class uses its.', [['their', 'The band is acting together as one group, so your class uses “its.”'], ['his', 'A band is a group, not one man.']]],
      ['Marcus and his dad fixed ____ car together.', 'their', 'Two people joined by <b>and</b> = plural → their.', [['they’re', '“They’re” means “they are.” “Fixed they are car” doesn’t make sense.'], ['its', '“Its” is for a thing, not people.']]],
      ['The teachers took ____ lunch break together.', 'their', '“Teachers” is plural → their.', [['its', 'Teachers are people, and there are many of them.'], ['her', '“Her” is one person, but there are many teachers.']]],
      ['Neither the boys nor their grandmother forgot ____ umbrella.', 'her', 'With <b>nor</b>, match the closer noun. “Grandmother” is closer: one woman → her.', [['their', '“Boys” is plural, but the closer noun is “grandmother,” which is singular.'], ['his', 'The closer noun is “grandmother,” a woman, so it is “her.”']]]
    ]},
    { id: 'fix', img: 'ed-replace', type: 'mc', icon: '🛠️', title: 'Fix the mistake', desc: 'Is it correct? If not, pick the fix', prompt: 'Find and fix any pronoun mistake.', items: [
      ['“The jury reached their verdict after several hours.”', 'The jury reached its verdict after several hours.', 'A jury acts as one group, so it gets <b>its</b>.', [['Correct as written', 'Your class treats a group like a jury as ONE thing, so “their” is a mistake here.'], ['The jury reached it’s verdict after several hours.', '“It’s” means “it is.” You need “its” (belongs to it).']]],
      ['“Each of the novels has their own theme.”', 'Each of the novels has its own theme.', 'The antecedent is <b>Each</b> (one novel) → its.', [['Correct as written', '“Each” is singular, so “their” doesn’t match.'], ['Each of the novels have their own theme.', 'This changes the verb, but “Each” is still singular, so it needs “has” and “its.”']]],
      ['“Neither the coach nor the players forgot his uniform.”', 'Neither the coach nor the players forgot their uniforms.', 'With <b>nor</b>, match the closer noun: players → their.', [['Correct as written', 'The closer noun is “players,” which is plural, so “his” doesn’t match.'], ['Neither the coach nor the players forgot its uniform.', 'Players are people, not “it.”']]],
      ['“Everybody in the class shared their opinion.”', 'Correct as written', 'Your class slides mark this <b>correct</b>: everybody/everyone/someone can take “their.”', [['Everybody in the class shared its opinion.', 'People are never “its.”'], ['Everybody in the class shared they opinion.', '“They” isn’t an owner word. You need “their.”']]],
      ['“The puppies chased its tail.”', 'The puppies chased their tails.', '“Puppies” is plural → their.', [['Correct as written', '“Puppies” is more than one, so “its” doesn’t match.'], ['The puppies chased it’s tail.', '“It’s” means “it is,” and it’s still singular.']]],
      ['“Jenna and Kim brought her lunches.”', 'Jenna and Kim brought their lunches.', 'Two people joined by <b>and</b> → their.', [['Correct as written', '“Her” is only one of them, but the sentence is about both.'], ['Jenna and Kim brought its lunches.', 'Jenna and Kim are people, not “it.”']]],
      ['“The school updated its website.”', 'Correct as written', 'One school → its. This one is already right.', [['The school updated their website.', 'A school is one thing, so your class uses “its.”'], ['The school updated it’s website.', '“It’s” means “it is.”']]],
      ['“If a student loses their book, they must pay for it.”', 'If students lose their books, they must pay for them.', 'Your class changes “a student … they.” The easy fix: make it <b>plural</b> so “their” and “they” match.', [['Correct as written', 'Your class slides correct “a student … they.” Use “he or she,” or make the noun plural.'], ['If a student loses its book, it must pay for it.', 'A student is a person, not “it.”']]],
      ['“Either Maria or Jess will bring their camera.”', 'Either Maria or Jess will bring her camera.', 'With <b>or</b>, only ONE of them brings it → her.', [['Correct as written', '“Or” means one person, not both, so it should be singular.'], ['Either Maria or Jess will bring its camera.', 'Maria and Jess are people.']]],
      ['“The flowers lost its petals.”', 'The flowers lost their petals.', '“Flowers” is plural → their.', [['Correct as written', '“Flowers” is more than one, so “its” doesn’t match.'], ['The flowers lost it’s petals.', '“It’s” means “it is.”']]],
      ['“My brother and I forgot their tickets.”', 'My brother and I forgot our tickets.', 'The group includes <b>I</b> → our.', [['Correct as written', '“Their” leaves me out, but I am in the group.'], ['My brother and I forgot his tickets.', '“His” leaves me out.']]],
      ['“The committee shared its plan with the principal.”', 'Correct as written', 'One committee acting together → its. Already right!', [['The committee shared their plan with the principal.', 'Your class treats a committee as one group: “its.”'], ['The committee shared it’s plan with the principal.', '“It’s” means “it is.”']]],
      ['“Every student must bring their own pencil.”', 'Every student must bring his or her own pencil.', '“Every student” is one student at a time → <b>his or her</b>.', [['Correct as written', 'Your class uses “his or her” after “every student,” so “their” is a mistake here.'], ['Every student must bring its own pencil.', 'A student is a person, not “it.”']]],
      ['“The band packed up its instruments.”', 'Correct as written', 'One band acting together → its. Already right!', [['The band packed up their instruments.', 'Your class treats a band as one group: “its.”'], ['The band packed up it’s instruments.', '“It’s” means “it is.”']]],
      ['“Either the cats or the dog will eat their dinner first.”', 'Either the cats or the dog will eat its dinner first.', 'With <b>or</b>, match the closer noun: dog → its.', [['Correct as written', 'The closer noun is “dog,” which is singular, so “their” doesn’t match.'], ['Either the cats or the dog will eat there dinner first.', '“There” is a place. It doesn’t show who owns the dinner.']]],
      ['“The students finished its projects early.”', 'The students finished their projects early.', '“Students” is plural, and they are people → <b>their</b>.', [['Correct as written', '“Its” is for one thing. “Students” are many people.'], ['The students finished they’re projects early.', '“They’re” means “they are.”']]],
      ['“Maya and Leo shared their notes.”', 'Correct as written', 'Two people joined by <b>and</b> → their. Already right!', [['Maya and Leo shared its notes.', '“Its” is for a thing, not two people.'], ['Maya and Leo shared there notes.', '“There” is a place. You need “their” (belongs to them).']]],
      ['“A student should always check his or her work.”', 'Correct as written', '“A student” is one person, and your class uses <b>his or her</b>. Already right!', [['A student should always check their work.', 'Your class uses “his or her” for “a student.”'], ['A student should always check its work.', 'A student is a person, not “it.”']]]
    ]},
    { id: 'wfix', img: 'ed-replace', type: 'wfix', noMix: true, icon: '⌨️', title: 'Type it yourself', desc: 'Retype the sentence with the pronoun fixed', prompt: 'Type the sentence again with the pronoun fixed.', items: [
      ['Every student must bring their own pencil.', 'Every student must bring his or her own pencil.', '“Every student” is one person at a time, and your class uses <b>his or her</b>.'],
      ['The team celebrated their big win.', 'The team celebrated its big win.', 'A team acts as one group, so your class uses <b>its</b>.'],
      ['Neither the girls nor Marcus forgot their lunch.', 'Neither the girls nor Marcus forgot his lunch.', 'With <b>nor</b>, match the closer noun: Marcus → <b>his</b>.'],
      ['The students left its backpacks in the hall.', 'The students left their backpacks in the hall.', '“Students” is plural → <b>their</b>.'],
      ['Each of the girls brought their own snack.', 'Each of the girls brought her own snack.', 'The antecedent is <b>Each</b> (one girl at a time) → <b>her</b>.'],
      ['The committee shared their plan with the principal.', 'The committee shared its plan with the principal.', 'A committee acts as one group, so your class uses <b>its</b>.'],
      ['A student who studies will see their grades go up.', 'A student who studies will see his or her grades go up.', '“A student” is one person, and your class uses <b>his or her</b>.'],
      ['Either the twins or Grandma will bring their famous pie.', 'Either the twins or Grandma will bring her famous pie.', 'With <b>or</b>, match the closer noun: Grandma → <b>her</b>.'],
      ['One of the boys lost their glove.', 'One of the boys lost his glove.', 'The antecedent is <b>One</b> (one boy) → <b>his</b>.'],
      ['The band played their best song last.', 'The band played its best song last.', 'A band acts as one group, so your class uses <b>its</b>.'],
      ['Neither the coach nor the players brought his water.', 'Neither the coach nor the players brought their water.', 'With <b>nor</b>, match the closer noun: the players → <b>their</b>.'],
      ['A teacher should always explain their rules.', 'A teacher should always explain his or her rules.', '“A teacher” is one person, and your class uses <b>his or her</b>.'],
      ['My sisters lost her keys.', 'My sisters lost their keys.', '“Sisters” is plural → <b>their</b>.'],
      ['Each of the dogs wagged their tail.', 'Each of the dogs wagged its tail.', 'The antecedent is <b>Each</b> (one dog at a time) → <b>its</b>.']
    ]},
    { id: 'read', type: 'mc', icon: '📖', title: 'Who is it? (reading)', desc: 'Pronouns in a short story', prompt: 'Read the story. Who or what does the pronoun mean?', items: (function () {
      var p = 'Jaylen and his cousin Rosa signed up for the school talent show. They practiced their dance every day after school. One afternoon, Rosa twisted her ankle on the stairs, so Jaylen walked her to the nurse. The nurse wrapped it and told her to rest for a week. Jaylen was worried, but Rosa promised him that she would be ready. On the night of the show, their families sat in the front row and cheered as loudly as they could. When the music started, the two cousins looked at each other and smiled. It was the best night of their year.';
      var p2 = 'Ms. Kim asked Devon and Priya to carry the class plants to the window. Devon grabbed the big fern, but it was heavier than he expected. Priya laughed and helped him lift it. When they set the pots down, she noticed that one of the leaves was turning brown. “It needs more water,” Ms. Kim told them. Priya filled the watering can and handed it to Devon, who watered every plant on the shelf.';
      var p3 = 'Marisol and Theo, her little brother, baked cookies for their neighbor, Mr. Grant. Theo cracked the eggs, but he dropped one on the floor. Marisol cleaned it up and laughed. When the cookies came out of the oven, they smelled amazing. Marisol put them on a plate and carried it next door. Mr. Grant opened the door and smiled at the two kids. “You made these for me?” he asked. Theo nodded and told him that the cookies were still warm.';
      return [
        ['In “They practiced their dance,” who are “They”?', 'Jaylen and Rosa', 'The last people named before “They” are Jaylen and his cousin Rosa.', [['their families', 'The families aren’t mentioned until later in the story.'], ['the talent show judges', 'No judges are mentioned anywhere.']], p],
        ['In “The nurse wrapped it,” what is “it”?', 'Rosa’s ankle', 'Rosa twisted her <b>ankle</b>; that’s what a nurse would wrap.', [['the stairs', '“Stairs” is plural (that would be “them”), and you don’t wrap stairs.'], ['the dance', 'You can’t wrap a dance.']], p],
        ['In “Rosa promised him,” who is “him”?', 'Jaylen', 'Jaylen was the one who was worried, so Rosa promised <b>Jaylen</b>.', [['the nurse', 'The nurse isn’t the one who was worried.'], ['Rosa', 'Rosa is the one making the promise, so she isn’t “him.”']], p],
        ['In “as loudly as they could,” who are “they”?', 'their families', 'The families were sitting in the front row cheering.', [['Jaylen and Rosa', 'Jaylen and Rosa were on stage performing, not cheering.'], ['the nurse', 'The nurse isn’t at the show, and one nurse would be “she,” not “they.”']], p],
        ['In “It was the best night of their year,” what is “It”?', 'the night of the show', '“It” means the <b>night of the show</b>, the best night.', [['the music', 'The music isn’t a night.'], ['Rosa’s ankle', 'The ankle isn’t a night.']], p],
        ['In “it was heavier than he expected,” what is “it”?', 'the big fern', 'Devon grabbed <b>the big fern</b>; that is what was heavy.', [['the window', 'Devon didn’t lift the window.'], ['the class', 'A class isn’t something you carry.']], p2],
        ['In “Priya laughed and helped him lift it,” who is “him”?', 'Devon', 'Devon was struggling with the fern, so Priya helped <b>Devon</b>.', [['Ms. Kim', 'Ms. Kim is a woman, so she wouldn’t be “him.”'], ['Priya', 'Priya is the one helping.']], p2],
        ['In the line “It needs more water,” what is “It”?', 'the plant with the brown leaf', 'Priya just noticed a leaf turning brown, so <b>that plant</b> needs water.', [['the watering can', 'The watering can hasn’t been mentioned yet.'], ['the window', 'A window doesn’t need water.']], p2],
        ['In “handed it to Devon,” what is “it”?', 'the watering can', 'Priya filled <b>the watering can</b> and handed it over.', [['the fern', 'The fern was already set down.'], ['the shelf', 'You can’t hand someone a shelf.']], p2],
        ['In “he dropped one on the floor,” who is “he”?', 'Theo', '<b>Theo</b> was cracking the eggs, so he is the one who dropped one.', [['Mr. Grant', 'Mr. Grant is next door. He isn’t in the kitchen yet.'], ['Marisol', 'Marisol is a girl, so the pronoun would be “she.”']], p3],
        ['In “Marisol cleaned it up,” what is “it”?', 'the dropped egg', 'Theo just dropped an <b>egg</b> on the floor, so that’s what Marisol cleaned up.', [['the cookies', 'The cookies aren’t baked yet. Nothing has happened to them.'], ['Theo', 'Theo is a person, so the pronoun would be “him,” not “it.”']], p3],
        ['In “they smelled amazing,” what are “they”?', 'the cookies', 'The <b>cookies</b> just came out of the oven, and that’s what smelled amazing.', [['Marisol and Theo', 'The sentence is about what came out of the oven, not the kids.'], ['the eggs', 'The eggs went into the dough. What came out of the oven was the cookies.']], p3],
        ['In “carried it next door,” what is “it”?', 'the plate', 'Marisol put the cookies on a <b>plate</b>, then carried the plate. “It” is one thing.', [['the cookies', '“Cookies” is plural, so it would be “them.” She carried the plate with the cookies on it.'], ['the oven', 'You can’t carry an oven next door.']], p3],
        ['In “You made these for me?” who is “me”?', 'Mr. Grant', '<b>Mr. Grant</b> is the one asking (“he asked”), so “me” is Mr. Grant.', [['Theo', 'Theo isn’t talking here. Mr. Grant is.'], ['Marisol', 'Marisol isn’t talking here, and the cookies were made for the neighbor.']], p3],
        ['In “told him that the cookies were still warm,” who is “him”?', 'Mr. Grant', 'Theo is answering <b>Mr. Grant’s</b> question, so he tells Mr. Grant.', [['Theo', 'Theo is the one doing the telling, so he isn’t “him” here.'], ['Marisol', 'Marisol is a girl, so the pronoun would be “her.”']], p3]
      ];
    })() }
  ]
},

/* ================= SKILL 7 ================= */
{ id: 'sent', num: 7, name: 'Sentence Structure', full: 'Sentence Structure: Complex, Compound-Complex, Subordinating Conjunctions', icon: '🧱', color: '#3ecf8e',
  blurb: 'Clauses, the 4 sentence types, and words like because and although.',
  notes: [
    ['Clauses', [
      '<img class="nico" src="img/pos-verb.webp" alt="">A <b>clause</b> is a group of words with a <b>subject</b> and a <b>verb</b>.',
      'An <b>independent clause (IC)</b> is a complete thought. It can stand alone as a sentence. <br><b>Jane ate pasta.</b>',
      'A <b>dependent clause (DC)</b> has a subject and a verb but <b>can’t stand alone</b>. It starts with a marker word like because, when, if, although. <br><b>because she was hungry</b> (because she was hungry… what?)',
      'Test: read the clause out loud by itself. If it sounds unfinished, it’s dependent.'
    ]],
    ['The 4 sentence types', [
      '<img class="stnote" src="img/st-simple.webp" alt=""><b>Simple:</b> 1 IC. <br><i>The dog barked.</i> (Two subjects or two verbs still count as ONE clause: <i>Maria and Jake walked and talked.</i>)',
      '<img class="stnote" src="img/st-compound.webp" alt=""><b>Compound:</b> 2 or more ICs, no DC. <br><i>The dog barked, <b>and</b> the cat hid.</i>',
      '<img class="stnote" src="img/st-complex.webp" alt=""><b>Complex:</b> 1 IC + at least 1 DC. <br><i><b>Because</b> I studied, I passed the test.</i>',
      '<img class="stnote" src="img/st-compound-complex.webp" alt=""><b>Compound-complex:</b> 2 or more ICs + at least 1 DC. <br><i><b>When</b> I got home, nobody was there, <b>so</b> I called Mom.</i>',
      '<img class="nico" src="img/c-ic.webp" alt=""><img class="nico" src="img/c-dc.webp" alt="">Picture it: an <b>independent clause is a pickup truck</b>: it can drive on its own. A <b>dependent clause is a trailer</b>: it can’t go anywhere unless it’s hooked to a truck.'
    ]],
    ['Joining two independent clauses (compound)', [
      'Two independent clauses are two trucks. Each can drive alone, so you need something strong to hook them together. Here are the <b>4 right ways</b>:',
      '<img class="rnote" src="img/f-period.webp" alt=""><b>1. Period:</b> make them two sentences. <br>I studied all night<b>.</b> I passed the exam.',
      '<img class="rnote" src="img/f-and.webp" alt=""><img class="rnote" src="img/f-but.webp" alt=""><img class="nico" src="img/j-fanboys.webp" alt=""><b>2. Comma + FANBOYS:</b> for, and, nor, but, or, yet, so. <br>I was tired<b>, but</b> I finished my homework.',
      '<img class="rnote" src="img/f-semi.webp" alt=""><b>3. Semicolon:</b> I studied all night<b>;</b> I passed the exam.',
      '<img class="rnote" src="img/f-semitrans.webp" alt=""><b>4. Semicolon + transitional adverb + comma</b> (Skill 5): I studied<b>; therefore,</b> I passed.'
    ]],
    ['Run-ons and fragments (the 3 mistakes)', [
      '<img class="rnote" src="img/r-splice.webp" alt=""><b>✗ Comma splice:</b> two trucks with only a comma between them. A comma is too weak to hold them. <br><i>I studied all night, I passed.</i> ✗',
      '<img class="rnote" src="img/r-fused.webp" alt=""><b>✗ Fused sentence (run-on):</b> two trucks crashed together with nothing between them. <br><i>I studied all night I passed.</i> ✗',
      '<img class="rnote" src="img/r-fragment.webp" alt=""><b>✗ Fragment:</b> a trailer with no truck. A dependent clause can’t be a sentence by itself. <br><i>Because I studied all night.</i> ✗ → <i>Because I studied all night, I passed.</i> ✓',
      'Fix a comma splice or fused sentence with any of the 4 right ways above. Fix a fragment by hooking it to a truck (an independent clause).'
    ]],
    ['Subordinating conjunctions', [
      '<img class="nico" src="img/pos-conjunction.webp" alt="">A <b>subordinating conjunction</b> starts a dependent clause and connects it to an independent clause. It makes one clause <b>depend</b> on the other.',
      '<img class="nico" src="img/j-sub.webp" alt="">Your slides call the common ones <b>WASABIE</b> words: <b>W</b>hen/While, <b>A</b>lthough, <b>S</b>ince, <b>A</b>s, <b>B</b>ecause, <b>I</b>f, <b>E</b>ven though.',
      '<b>Time:</b> when, whenever, while, before, after, until, since, as soon as',
      '<b>Cause:</b> because, since, as',
      '<b>Contrast:</b> although, even though, though, whereas',
      '<b>Condition:</b> if, unless, provided that, as long as',
      '<b>Purpose:</b> so that, in order that',
      'Watch out: “and, but, so” are FANBOYS (coordinating), not subordinating. “However” and “therefore” are transitional adverbs, not conjunctions.'
    ]],
    ['The comma rule', [
      '<b>DC first → comma.</b> <br>Because it was late<b>,</b> we went home.',
      '<b>IC first → usually no comma.</b> <br>We went home because it was late.',
      'Pick the conjunction that keeps the <b>meaning</b>: “We’ll go outside <b>if</b> it stops raining” is very different from “<b>unless</b> it stops raining.”',
      '<i>Your slides’ answer for “He didn’t go to practice. He was sick.” is “When he didn’t go to practice, he was sick.” That changes the meaning (it sounds like skipping practice made him sick). A clearer answer is “He didn’t go to practice because he was sick.”</i>'
    ]]
  ],
  acts: [
    { id: 'clauses', type: 'clause', icon: '🏷️', title: 'Label the clauses', desc: 'Tap each part: IC or DC', prompt: 'Tap each colored part to label it IC (independent) or DC (dependent). Then press Check.', items: [
      'DC:Although it was raining|, |IC:the game continued|.',
      'IC:I passed the test| |DC:because I studied all week|.',
      'DC:When the bell rang|, |IC:the students grabbed their bags|, and |IC:they rushed to the bus|.',
      'IC:Mia finished her essay early|, but |IC:she forgot to submit it|.',
      'DC:Before the show started|, |IC:the actors warmed up their voices|.',
      'IC:My dog barks loudly| |DC:whenever the mail carrier comes|.',
      'DC:Since you finished early|, |IC:you may read quietly|, or |IC:you may start your homework|.',
      'IC:The cafeteria was crowded|; |IC:we ate lunch outside|.',
      'IC:Jordan practiced every day| |DC:until he could play the song perfectly|.',
      'DC:If you want better grades|, |IC:you should read more|, and |IC:you should practice every day|.',
      'IC:She couldn’t watch TV| |DC:because her brother was using it|, so |IC:she read a book|.',
      'DC:Even though the hike was long|, |IC:nobody complained|.',
      'IC:We can go to the beach| |DC:if the storm passes|, or |IC:we can watch a movie at home|.',
      'IC:The coach smiled| |DC:when the team scored|.',
      'DC:After the storm passed|, |IC:we walked to the park|.',
      'IC:Lena read a book| |DC:while she waited for the bus|.',
      'DC:Unless you hurry|, |IC:we will miss the movie|.',
      'IC:The lights went out|, so |IC:we lit some candles|.',
      'DC:Whenever it snows|, |IC:school starts late|, but |IC:the buses still run|.',
      'IC:I will help you with math| |DC:as soon as I finish my chores|.',
      'IC:Our team lost the game|, yet |IC:everyone played well|.',
      'DC:Because the library was closing|, |IC:Sam checked out three books|.'
    ]},
    { id: 'type', type: 'stype', icon: '🔍', title: 'Name the sentence type', desc: 'Simple, compound, complex, or compound-complex?', prompt: 'What type of sentence is this?', items: [
      ['The dog barked at the mail carrier.', 1, 0, 'One subject + verb (dog barked). No other clause.'],
      ['The dog barked, and the cat hid under the bed.', 2, 0, '“The dog barked” and “the cat hid under the bed” are both complete, joined by “, and.”'],
      ['The dog barked because the mail carrier knocked.', 1, 1, '“The dog barked” is complete. “because the mail carrier knocked” can’t stand alone.'],
      ['The dog barked because the mail carrier knocked, so the cat hid under the bed.', 2, 1, 'Two complete clauses (dog barked / cat hid) + one dependent clause (because…).'],
      ['Maria and her brother walked to school.', 1, 0, 'Two people, but only ONE clause: a compound subject is still a simple sentence.'],
      ['I wanted to go, but I had too much homework.', 2, 0, 'Two complete clauses joined by “, but.” No dependent clause.'],
      ['After the game ended, we got pizza.', 1, 1, '“After the game ended” can’t stand alone (DC). “we got pizza” can (IC).'],
      ['After the game ended, we got pizza, and Jake paid.', 2, 1, 'DC: after the game ended. ICs: we got pizza / Jake paid.'],
      ['The students laughed and clapped at the end of the play.', 1, 0, 'One subject with two verbs (laughed and clapped) is still ONE clause.'],
      ['We stayed inside; it was too cold.', 2, 0, 'Two complete clauses joined by a semicolon.'],
      ['If you finish early, you may leave.', 1, 1, '“If you finish early” is a DC; “you may leave” is an IC.'],
      ['Although she was nervous, she gave her speech, and everyone cheered.', 2, 1, 'DC: although she was nervous. ICs: she gave her speech / everyone cheered.'],
      ['He waited outside until the store opened.', 1, 1, '“until the store opened” is a DC.'],
      ['My phone died, so I borrowed my friend’s charger.', 2, 0, 'Two ICs joined by “, so.”'],
      ['I will text you when I get home.', 1, 1, '“when I get home” is a DC.'],
      ['The bus was late; however, we made it to class.', 2, 0, 'Two ICs. “However” is a transitional adverb, not a subordinating conjunction.'],
      ['Running down the hallway, Sam dropped his books.', 1, 0, '“Running down the hallway” has no subject doing a verb, so it is a phrase, not a clause. Only one clause: Sam dropped his books.'],
      ['Because of the storm, the game was canceled.', 1, 0, 'Tricky! “Because of the storm” has no verb, so it’s a phrase, not a clause. Only one clause.'],
      ['I like soccer, but my sister likes tennis because it is quieter.', 2, 1, 'ICs: I like soccer / my sister likes tennis. DC: because it is quieter.'],
      ['When the concert ended, the crowd cheered, and the band came back for an encore.', 2, 1, 'DC: when the concert ended. ICs: the crowd cheered / the band came back.'],
      ['My sister plays soccer, but my brother prefers chess.', 2, 0, 'Two complete sentences joined by “, but.” No dependent clause.'],
      ['After the movie ended, we walked home.', 1, 1, 'DC: after the movie ended. IC: we walked home.'],
      ['Tara and Jess baked and decorated a cake.', 1, 0, 'Two subjects (Tara and Jess) and two verbs (baked and decorated), but it is still ONE clause. That makes it simple.'],
      ['I wanted to go, but I had homework because my test was tomorrow.', 2, 1, 'ICs: I wanted to go / I had homework. DC: because my test was tomorrow.'],
      ['The library closes early on Fridays.', 1, 0, 'One subject + verb (library closes). No other clause.'],
      ['We stayed inside because it was raining.', 1, 1, 'IC: we stayed inside. DC: because it was raining.']
    ]},
    { id: 'conj', type: 'tap', icon: '👆', title: 'Find the subordinating conjunction', desc: 'Tap the word that starts the dependent clause', prompt: 'Tap the subordinating conjunction.', items: [
      ['{If} you set an alarm, you won’t be late.', '“If” starts the dependent clause “if you set an alarm.”'],
      ['We waited inside {until} the rain stopped.', '“Until” starts “until the rain stopped” (time).'],
      ['{Although} the movie was long, I loved it.', '“Although” starts the dependent clause (contrast).'],
      ['She studied hard {because} the test was important.', '“Because” starts “because the test was important” (cause).'],
      ['{When} the bell rings, line up at the door.', '“When” starts the dependent clause (time).'],
      ['{Since} you finished early, you may start the next chapter.', '“Since” starts the dependent clause. Here it means “because.”'],
      ['I can’t go out {unless} my room is clean.', '“Unless” starts the dependent clause (condition).'],
      ['{After} the students left, we cleaned the classroom.', '“After” starts the dependent clause (time).'],
      ['{Even though} he was tired, he kept working.', '“Even though” (two words) starts the dependent clause.'],
      ['You may join the team {provided that} you keep your grades up.', '“Provided that” (two words) means “only if.”'],
      ['{While} Mom cooked dinner, I set the table.', '“While” starts the dependent clause (time).'],
      ['Bring a snack {so that} you won’t get hungry.', '“So that” shows purpose. (Plain “so” would be a FANBOYS word, but “so that” is subordinating.)'],
      ['The game almost got canceled, but we played {because} the sun came out.', '“But” is a FANBOYS (coordinating) word. The subordinating conjunction is “because.”'],
      ['I was tired, so I went to bed {before} the movie ended.', '“So” is a FANBOYS word. “Before” starts the dependent clause.'],
      ['{Whenever} it snows, our street turns into a sledding hill.', '“Whenever” starts the dependent clause (time).']
    ]},
    { id: 'wsub', img: 'ed-insert', type: 'wsub', noMix: true, icon: '⌨️', title: 'Type it yourself', desc: 'Join two sentences with because, although, until…: you type it', prompt: 'Type one sentence that joins both, with the right joining word and commas.', items: [
      ['The game was canceled.', 'It rained all afternoon.', ['because', 'since', 'as'], ''],
      ['I finished my essay.', 'I was really tired.', ['although', 'even though', 'though', 'while'], 'MS'],
      ['We will miss the bus.', 'We leave right now.', ['unless'], ''],
      ['Maya brushed her teeth.', 'She went to bed.', ['before'], 'M', ['She brushed her teeth.', 'Maya went to bed.', 'S']],
      ['We stayed on the field.', 'The coach blew the whistle.', ['until'], ''],
      ['Jordan practiced every day.', 'He wanted to make the team.', ['because', 'since', 'as'], 'M', ['He practiced every day.', 'Jordan wanted to make the team.', 'S']],
      ['Lena kept running.', 'Her legs were sore.', ['although', 'even though', 'though', 'while'], 'M', ['She kept running.', 'Lena’s legs were sore.', 'S']],
      ['I couldn’t sleep.', 'My neighbor’s dog barked all night.', ['because', 'since', 'as'], 'M'],
      ['We canceled the picnic.', 'The sky looked stormy.', ['because', 'since', 'as'], ''],
      ['Carlos finished the race.', 'He had a sore ankle.', ['although', 'even though', 'though', 'while'], 'M', ['He finished the race.', 'Carlos had a sore ankle.', 'S']],
      ['Your plant will dry out.', 'You water it.', ['unless'], ''],
      ['Wash the dishes.', 'You go outside.', ['before'], ''],
      ['Ella stayed home.', 'She had a fever.', ['because', 'since', 'as'], 'M', ['She stayed home.', 'Ella had a fever.', 'S']],
      ['Everyone loved the movie.', 'It was very long.', ['although', 'even though', 'though', 'while'], '']
    ]},
    { id: 'comma', img: 'u-comma', type: 'mc', icon: '❗', title: 'Comma or no comma?', desc: 'Where the clauses go decides the comma', prompt: 'Which sentence is punctuated correctly?', items: [
      ['Which is correct?', 'Because it was late, we went home.', 'The <b>DC comes first</b>, so put a comma after it.', [['Because it was late we went home.', 'When the dependent clause comes first, you need a comma after it.'], ['Because, it was late we went home.', 'The comma goes at the END of the dependent clause, not after “Because.”']]],
      ['Which is correct?', 'We went home because it was late.', 'The <b>IC comes first</b>, so no comma is needed.', [['We went home, because it was late.', 'When the independent clause comes first, you usually don’t need a comma.'], ['We went home because, it was late.', 'Never put a comma right after the conjunction.']]],
      ['Which is correct?', 'When the bell rings, line up at the door.', 'DC first → comma after “rings.”', [['When the bell rings line up at the door.', 'The DC comes first, so it needs a comma after it.'], ['When, the bell rings line up at the door.', 'The comma belongs after “rings,” not after “When.”']]],
      ['Which is correct?', 'I will text you when I arrive.', 'IC first → no comma.', [['I will text you, when I arrive.', 'The IC comes first, so no comma.'], ['I will text you when, I arrive.', 'Never put a comma right after the conjunction.']]],
      ['Which is correct?', 'If it stops raining, we will go outside.', 'DC first → comma after “raining.”', [['If it stops raining we will go outside.', 'The DC comes first, so it needs a comma.'], ['If it stops, raining we will go outside.', 'The comma goes after the WHOLE dependent clause: “If it stops raining,”']]],
      ['Which is correct?', 'He waited outside until the store opened.', 'IC first → no comma.', [['He waited outside, until the store opened.', 'The IC comes first, so no comma.'], ['Until the store opened he waited outside.', 'This one moved the DC to the front but forgot the comma after “opened.”']]],
      ['Which is correct?', 'Although the test was hard, most students passed.', 'DC first → one comma at the end of the DC.', [['Although the test was hard most students passed.', 'The DC comes first, so it needs a comma.'], ['Although, the test was hard, most students passed.', 'No comma right after “Although.”']]],
      ['Which is correct?', 'I was tired, but I finished my homework.', 'Two ICs joined by a FANBOYS word: <b>comma before</b> the FANBOYS word.', [['I was tired but, I finished my homework.', 'The comma goes BEFORE “but,” not after it.'], ['I was tired, but, I finished my homework.', 'Only one comma, before “but.”']]],
      ['Which is correct?', 'The bell rang, so the students left.', 'Two ICs + “so” → comma before “so.”', [['The bell rang so, the students left.', 'The comma goes BEFORE “so.”'], ['The bell rang, so, the students left.', 'Only one comma, before “so.”']]],
      ['Which is correct?', 'I studied all night; I passed the exam.', 'Two ICs with no conjunction → use a <b>semicolon</b>.', [['I studied all night, I passed the exam.', 'A comma alone can’t join two complete sentences (comma splice).'], ['I studied all night I passed the exam.', 'Two complete sentences jammed together with nothing between them is a run-on.']]],
      ['Which is correct?', 'If you need help, ask your teacher.', 'The <b>DC comes first</b>, so put a comma after it.', [['If you need help ask your teacher.', 'When the dependent clause comes first, you need a comma after it.'], ['If, you need help ask your teacher.', 'The comma goes at the END of the dependent clause, not after “If.”']]],
      ['Which is correct?', 'Ask your teacher if you need help.', 'The <b>IC comes first</b>, so no comma is needed.', [['Ask your teacher, if you need help.', 'When the independent clause comes first, you usually don’t need a comma.'], ['Ask your teacher if, you need help.', 'Never put a comma right after the conjunction.']]],
      ['Which is correct?', 'Although the test was long, I finished early.', 'DC first → comma after “long.”', [['Although the test was long I finished early.', 'The DC comes first, so it needs a comma after it.'], ['Although, the test was long I finished early.', 'The comma belongs after “long,” not after “Although.”']]],
      ['Which is correct?', 'We waited inside until the rain stopped.', 'IC first → no comma before “until.”', [['We waited inside, until the rain stopped.', 'When the independent clause comes first, “until” doesn’t need a comma in front of it.'], ['We waited inside until, the rain stopped.', 'Never put a comma right after the conjunction.']]],
      ['Which is correct?', 'The game was over, and the fans went home.', 'Two ICs + “and” (FANBOYS) → comma before “and.”', [['The game was over and, the fans went home.', 'The comma goes BEFORE “and.”'], ['The game was over, the fans went home.', 'A comma alone can’t join two complete sentences (comma splice). Add “and” after the comma.']]],
      ['Which is correct?', 'Since the gym was closed, practice moved outside.', 'DC first → comma after “closed.”', [['Since the gym was closed practice moved outside.', 'The DC comes first, so it needs a comma after it.'], ['Since, the gym was closed practice moved outside.', 'The comma belongs after “closed,” not after “Since.”']]]
    ]},
    { id: 'combine', img: 'ed-rearrange', type: 'mc', icon: '🔀', title: 'Combine the sentences', desc: 'Pick the best way to join two sentences', prompt: 'Which sentence combines the two the best?', items: [
      ['Combine: “He didn’t go to practice. He was sick.”', 'He didn’t go to practice because he was sick.', '“Because” shows the real <b>reason</b>: he was sick, so he skipped practice.', [['When he didn’t go to practice, he was sick.', 'This changes the meaning: it sounds like skipping practice made him sick.'], ['He didn’t go to practice, because, he was sick.', 'No commas are needed here (IC first), and never put one right after “because.”']]],
      ['Combine: “I will text you. I arrive at school.”', 'I will text you when I arrive at school.', '“When” shows the <b>time</b> you will text.', [['I will text you although I arrive at school.', '“Although” shows contrast, but there’s nothing surprising here.'], ['When I will text you, I arrive at school.', 'This mixes up which part is the time; it doesn’t make sense.']]],
      ['Combine: “We will go outside. It stops raining.”', 'We will go outside if it stops raining.', '“If” shows the <b>condition</b>: only when the rain stops.', [['We will go outside unless it stops raining.', '“Unless” means you’d go outside only if it KEEPS raining. That’s backwards.'], ['We will go outside, if it stops raining.', 'The IC comes first, so you don’t need a comma.']]],
      ['Combine: “You won’t pass the class. You complete the work.”', 'You won’t pass the class unless you complete the work.', '“Unless” means “if you don’t.” You won’t pass if you don’t do the work.', [['You won’t pass the class because you complete the work.', 'Doing the work isn’t a reason to fail.'], ['You won’t pass the class if you complete the work.', 'This says doing the work makes you fail. Backwards!']]],
      ['Combine: “She was nervous. She gave her presentation.”', 'Although she was nervous, she gave her presentation.', '“Although” shows <b>contrast</b>: nervous, but she did it anyway. DC first → comma.', [['She was nervous, she gave her presentation.', 'Two complete sentences with only a comma = comma splice.'], ['Because she was nervous, she gave her presentation.', 'Being nervous isn’t the reason she gave it.']]],
      ['Combine: “The power went out. We were watching a movie.”', 'The power went out while we were watching a movie.', '“While” shows these happened <b>at the same time</b>.', [['The power went out unless we were watching a movie.', '“Unless” is a condition; it doesn’t make sense here.'], ['While the power went out we were watching a movie.', 'DC first needs a comma, and the meaning gets mixed up.']]],
      ['Combine: “I drank soda late at night. I couldn’t fall asleep.”', 'Because I drank soda late at night, I couldn’t fall asleep.', '“Because” shows the <b>cause</b>. DC first → comma.', [['Although I drank soda late at night, I couldn’t fall asleep.', '“Although” shows a surprise, but not sleeping after soda isn’t surprising.'], ['Because I drank soda late at night I couldn’t fall asleep.', 'DC first needs a comma after “night.”']]],
      ['Combine: “Wait here. The bus arrives.”', 'Wait here until the bus arrives.', '“Until” shows <b>how long</b> to wait.', [['Wait here although the bus arrives.', '“Although” shows contrast; nothing is surprising.'], ['Until the bus arrives wait here.', 'DC first needs a comma after “arrives.”']]],
      ['Combine: “Lena loves to draw. Her brother loves to sing.”', 'Lena loves to draw, but her brother loves to sing.', 'Two ICs showing a difference: comma + <b>but</b>.', [['Lena loves to draw because her brother loves to sing.', 'Her brother’s singing isn’t the reason she draws.'], ['Lena loves to draw, her brother loves to sing.', 'Comma splice: a comma alone can’t join two complete sentences.']]],
      ['Combine: “Practice every day. You want to improve.”', 'If you want to improve, practice every day.', '“If” shows the <b>condition</b>. DC first → comma.', [['Practice every day although you want to improve.', '“Although” shows contrast; wanting to improve and practicing go together.'], ['If you want to improve practice every day.', 'DC first needs a comma after “improve.”']]],
      ['Combine: “I was tired. I stayed up to finish my project.”', 'Although I was tired, I stayed up to finish my project.', '“Although” shows <b>contrast</b>: you’d expect a tired person to go to bed. DC first → comma.', [['Because I was tired, I stayed up to finish my project.', 'Being tired isn’t the reason you stayed up. That changes the meaning.'], ['Although I was tired I stayed up to finish my project.', 'The dependent clause comes first, so it needs a comma after it.']]],
      ['Combine: “The power went out. We played board games.”', 'The power went out, so we played board games.', '“So” shows the <b>result</b>: no power, so board games. Two ICs + so → comma before “so.”', [['The power went out, or we played board games.', '“Or” gives a choice, but both of these really happened.'], ['The power went out so, we played board games.', 'The comma goes BEFORE “so,” not after it.']]],
      ['Combine: “Wash your hands. Then you can eat.”', 'Wash your hands before you eat.', '“Before” shows the <b>time order</b>: hands first, then food.', [['Wash your hands after you eat.', 'This flips the order. The hands come first.'], ['Wash your hands, before you eat.', 'The IC comes first, so you don’t need a comma.']]],
      ['Combine: “Our team practiced hard. We lost the final game.”', 'Our team practiced hard, yet we lost the final game.', '“Yet” shows <b>contrast</b>: you’d expect hard practice to win. Two ICs + yet → comma before “yet.”', [['Our team practiced hard, so we lost the final game.', '“So” means the practice CAUSED the loss. That doesn’t make sense.'], ['Our team practiced hard yet, we lost the final game.', 'The comma goes BEFORE “yet,” not after it.']]],
      ['Combine: “Finish your homework. Then you can watch TV.”', 'Once you finish your homework, you can watch TV.', '“Once” shows the <b>time</b>: homework first, then TV. DC first → comma.', [['Unless you finish your homework, you can watch TV.', '“Unless” makes it backwards: it says you can watch TV as long as you DON’T finish.'], ['Once you finish your homework you can watch TV.', 'The dependent clause comes first, so it needs a comma after it.']]],
      ['Combine: “The museum was free. Many families visited.”', 'Because the museum was free, many families visited.', '“Because” shows the <b>reason</b> so many families came. DC first → comma.', [['Although the museum was free, many families visited.', '“Although” shows contrast, but a free museum is a reason to visit, not a surprise.'], ['Because the museum was free many families visited.', 'The dependent clause comes first, so it needs a comma after it.']]]
    ]},
    (function () {      /* run-ons and fragments (2026-12-09), Colleen's truck pictures */
      var NAME = { ok: 'Correct', splice: 'Comma splice', fused: 'Fused sentence', frag: 'Fragment' };
      var DEF = { ok: '“Correct” means every complete sentence is hooked on the right way.', splice: 'A comma splice is two complete sentences joined by only a comma.', fused: 'A fused sentence is two complete sentences crashed together with nothing between them.', frag: 'A fragment is a piece that can’t stand alone, like a trailer with no truck.' };
      var CLUE = { ok: 'Here, every part is hooked on the right way.', splice: 'Here, look at the comma: is there a complete sentence on BOTH sides of it?', fused: 'Here, read it aloud: one complete sentence runs right into another with no punctuation.', frag: 'Here, read it by itself: it starts with a marker word and never finishes the thought.' };
      var WHY = { splice: 'Two complete sentences are joined by <b>only a comma</b>. That’s a comma splice.', fused: 'Two complete sentences run together with <b>nothing</b> between them. That’s a fused sentence (a run-on).', frag: 'It starts with a marker word, so it <b>can’t stand alone</b>, and there’s no complete sentence to hook onto. That’s a fragment.' };
      function r(s, t, fix, note) {
        return [s, NAME[t], (t === 'ok' ? '✅ ' + note : WHY[t] + (note ? ' ' + note : '') + '<br>One fix: <b>' + fix + '</b>'),
          Object.keys(NAME).filter(function (k) { return k !== t; }).map(function (k) { return [NAME[k], DEF[k] + ' ' + CLUE[t]]; }), '', { kind: t, fix: fix }];
      }
      return { id: 'runon', img: 'e-splice', type: 'mc', icon: '🚚', title: 'Run-on, fragment, or correct?', desc: 'Spot comma splices, fused sentences, and fragments', prompt: 'Is this sentence correct, or which mistake does it have?', cwide: true,
        cimg: { 'Comma splice': 'r-splice', 'Fused sentence': 'r-fused', 'Fragment': 'r-fragment', 'Correct': 'f-period' },
        items: [
          r('Because the bus was late, we missed first period.', 'ok', '', 'A dependent clause hooked to a complete sentence with a comma: a complex sentence.'),
          r('I finished my essay, and then I went to bed.', 'ok', '', 'Two complete sentences joined by a comma + “and.”'),
          r('The gym was packed; nobody could find a seat.', 'ok', '', 'Two complete sentences joined by a semicolon.'),
          r('We stayed after school because rehearsal ran late.', 'ok', '', 'A complete sentence, then a dependent clause. Complete sentence first → no comma needed.'),
          r('Jada loves soccer. Her brother prefers chess.', 'ok', '', 'Two separate sentences, each with its own period.'),
          r('The power went out; therefore, practice was canceled.', 'ok', '', 'Semicolon before “therefore,” comma after it.'),
          r('The bell rang, everyone rushed to the door.', 'splice', 'The bell rang, and everyone rushed to the door.'),
          r('My phone died, I couldn’t call my mom.', 'splice', 'My phone died; I couldn’t call my mom.'),
          r('It was snowing, however, school stayed open.', 'splice', 'It was snowing; however, school stayed open.', '“However” can’t join two sentences with commas.'),
          r('Maya studied for hours, she aced the quiz.', 'splice', 'Maya studied for hours, so she aced the quiz.'),
          r('The cafeteria ran out of pizza, we had sandwiches instead.', 'splice', 'The cafeteria ran out of pizza. We had sandwiches instead.'),
          r('I love this song, it reminds me of summer.', 'splice', 'I love this song; it reminds me of summer.'),
          r('The dog barked all night nobody got any sleep.', 'fused', 'The dog barked all night, so nobody got any sleep.'),
          r('We lost the game we still had fun.', 'fused', 'We lost the game, but we still had fun.'),
          r('Sam forgot his lunch he borrowed money from Eli.', 'fused', 'Sam forgot his lunch. He borrowed money from Eli.'),
          r('The movie was long it was worth it.', 'fused', 'The movie was long; it was worth it.'),
          r('Our team practiced every day we won the championship.', 'fused', 'Our team practiced every day, and we won the championship.'),
          r('It started to rain the picnic moved inside.', 'fused', 'It started to rain. The picnic moved inside.'),
          r('Because I forgot my homework.', 'frag', 'Because I forgot my homework, I lost points.'),
          r('When the game ended.', 'frag', 'When the game ended, we got pizza.'),
          r('Although the test was hard.', 'frag', 'Although the test was hard, I think I passed.'),
          r('If you finish early.', 'frag', 'If you finish early, you can read quietly.'),
          r('Since the store was closed.', 'frag', 'Since the store was closed, we went home.'),
          r('After we ate dinner at Grandma’s house.', 'frag', 'After we ate dinner at Grandma’s house, we played cards.')
        ] };
    })(),
    { id: 'kind', img: 'j-fanboys', type: 'sort', icon: '🗂️', title: 'Which kind of connector?', desc: 'FANBOYS, subordinating, or transitional adverb', prompt: 'What kind of connecting word is this?',
      bins: [['coord', 'FANBOYS (coordinating)'], ['sub', 'Subordinating conjunction'], ['adv', 'Transitional adverb']],
      items: [
        ['for', 'coord', 'F in FANBOYS. Joins two ICs with a comma before it.'], ['and', 'coord', 'A in FANBOYS.'], ['nor', 'coord', 'N in FANBOYS.'], ['but', 'coord', 'B in FANBOYS.'], ['or', 'coord', 'O in FANBOYS.'], ['yet', 'coord', 'Y in FANBOYS.'], ['so', 'coord', 'S in FANBOYS.'],
        ['because', 'sub', 'Starts a dependent clause (cause).'], ['although', 'sub', 'Starts a dependent clause (contrast).'], ['if', 'sub', 'Starts a dependent clause (condition).'], ['unless', 'sub', 'Starts a dependent clause (condition).'], ['when', 'sub', 'Starts a dependent clause (time).'], ['while', 'sub', 'Starts a dependent clause (time or contrast).'], ['since', 'sub', 'Starts a dependent clause (time or cause).'], ['until', 'sub', 'Starts a dependent clause (time).'], ['even though', 'sub', 'Starts a dependent clause (contrast).'], ['whereas', 'sub', 'Starts a dependent clause (contrast).'],
        ['however', 'adv', 'A transitional adverb: needs a semicolon or period before it, and a comma after.'], ['therefore', 'adv', 'A transitional adverb (cause & effect).'], ['moreover', 'adv', 'A transitional adverb (addition).'], ['consequently', 'adv', 'A transitional adverb (cause & effect).'], ['nevertheless', 'adv', 'A transitional adverb (contrast).'], ['furthermore', 'adv', 'A transitional adverb (addition).'], ['meanwhile', 'adv', 'A transitional adverb (time).']
      ]}
  ]
},

/* ================= SKILL 8 ================= */
{ id: 'appo', num: 8, name: 'Appositives & Dashes', full: 'Punctuation: Appositives and Dashes', icon: '➖', color: '#f2668b',
  blurb: 'Renaming a noun, and when to use commas or dashes.',
  notes: [
    ['What an appositive is', [
      '<img class="nico" src="img/a-nametag.webp" alt=""><img class="nico" src="img/pos-noun.webp" alt="">An <b>appositive</b> is a noun or noun phrase that <b>renames</b> (or tells more about) the noun <b>right beside it</b>.',
      'My aunt<b>, a nurse at the hospital,</b> works nights. → “a nurse at the hospital” renames “my aunt.”',
      'It can come <b>after</b> the noun or <b>before</b> it: <br><b>A talented artist,</b> Jade painted the mural.',
      'Test: you could put “who is” or “which is” in front of it. My aunt (who is) a nurse at the hospital…'
    ]],
    ['Why writers use appositives', [
      'To <b>add detail</b>, to <b>vary</b> how sentences start, to <b>combine</b> short sentences, and to <b>avoid repeating</b> words.',
      'Combine: “Saturn has the biggest rings. Saturn is my favorite planet.” → <b>Saturn, the planet with the biggest rings, is my favorite.</b>'
    ]],
    ['Essential (restrictive) vs. extra (nonrestrictive)', [
      '<b>Extra / nonrestrictive:</b> the sentence makes sense without it; it just adds information → <b>use commas</b> (or dashes). <br>My car<b>, a silver Toyota,</b> needs new tires. (You only have one car; you already know which one.)',
      '<img class="nico" src="img/a-which.webp" alt=""><b>Essential / restrictive:</b> you need it to know <b>which one</b> → <b>no commas</b>. <br>The movie <b>Up</b> made me cry. (Which movie? You need the title.)',
      '<img class="nico" src="img/s-hand.webp" alt="">Cover-it-up test: cover the appositive. If you can still tell exactly who or what it is, it’s <b>extra</b> → commas.',
      'Names after a general word (the poet, the singer, the book, my cousin) are usually <b>essential</b>, because there are many poets, books, and cousins.'
    ]],
    ['Always in pairs', [
      '<img class="nico" src="img/s-bookends.webp" alt="">If the appositive is in the <b>middle</b> of the sentence, put a mark on <b>both sides</b>: two commas or two dashes. <br>Mr. Ortiz<b>,</b> the drama teacher<b>,</b> directed the musical.',
      'If it’s at the <b>end</b>, you only need one: I finished my project<b>,</b> a model of the solar system.',
      'Don’t mix them: one comma and one dash is wrong.'
    ]],
    ['Watch out: the Oxford comma', [
      '<img class="nico" src="img/u-comma.webp" alt="">The <b>Oxford comma</b> is the comma before <b>and</b> (or <b>or</b>) at the end of a list of three or more: <br>We need eggs, milk<b>,</b> and bread.',
      'Leaving it out can make a list look like an <b>appositive</b>: <br><i>I had lunch with my cousins, a doctor and a firefighter.</i> Now it sounds like your cousins ARE a doctor and a firefighter!',
      'With the Oxford comma, it’s clearly a list of different people: <br><i>I had lunch with my cousins, a doctor<b>,</b> and a firefighter.</i>',
      'Some style guides skip it, so check what your teacher wants. Every list on this site uses it, because it prevents mix-ups like the one above.'
    ]],
    ['Dashes', [
      'A dash (—) is <b>stronger</b> than a comma. It makes the reader pause and notice.',
      'Use a dash to <b>interrupt</b> a sentence: Everyone<b>—</b>even the teacher<b>—</b>laughed.',
      'Use dashes around an appositive that <b>already has commas</b> inside it: My three cousins<b>—</b>Ella, Max, and Rio<b>—</b>came to my party.',
      'Use one dash to <b>introduce a list or a point</b> at the end: I packed everything<b>—</b>snacks, a blanket, and a flashlight.',
      'Use a dash for a <b>sudden turn</b>: I was about to leave<b>—</b>then my phone rang.',
      'Typing: an em dash (—) or two hyphens (--), with <b>no spaces</b> around it. Your slides use two hyphens.',
      '<i>Your teacher’s note: lots of dashes can be a sign of AI writing, so use them on purpose, not everywhere.</i>'
    ]]
  ],
  acts: [
    { id: 'appfind', img: 'a-nametag', type: 'tap', icon: '👆', title: 'Find the appositive', desc: 'Tap any word of the appositive', prompt: 'Tap the appositive (the words that rename a noun).', items: [
      ['Mr. Grant, {our history teacher}, loves trivia.', '“our history teacher” renames Mr. Grant.'],
      ['We visited Arizona, {a desert state}, last summer.', '“a desert state” renames Arizona.'],
      ['My cat, {a lazy orange tabby}, sleeps all day.', '“a lazy orange tabby” renames my cat.'],
      ['The author {Roald Dahl} wrote Matilda.', '“Roald Dahl” renames “the author.” (It’s essential: which author? So no commas.)'],
      ['{A great listener}, Ms. Ruiz always has time for students.', 'The appositive comes FIRST here: “A great listener” renames Ms. Ruiz.'],
      ['Our mascot, {a giant blue bear}, shows up at every game.', '“a giant blue bear” renames our mascot.'],
      ['My little brother {Leo} broke the vase.', '“Leo” renames “my little brother.”'],
      ['Spanish, {my hardest class}, meets first period.', '“my hardest class” renames Spanish.'],
      ['Jupiter, {the largest planet}, has dozens of moons.', '“the largest planet” renames Jupiter.'],
      ['The novel {Holes} is set at a camp in the desert.', '“Holes” renames “the novel.” (Essential: which novel?)'],
      ['I adopted a puppy, {a fluffy golden retriever}.', 'At the end of the sentence: “a fluffy golden retriever” renames a puppy.'],
      ['Chicago, {the Windy City}, gets very cold in winter.', '“the Windy City” renames Chicago.'],
      ['Ms. Rivera, {the school nurse}, gave me an ice pack.', '“the school nurse” renames Ms. Rivera.'],
      ['Our mascot, {a giant purple owl}, dances at every game.', '“a giant purple owl” renames our mascot.'],
      ['{A strong swimmer}, Kayla won the 100-meter race.', 'At the start of the sentence: “a strong swimmer” renames Kayla.'],
      ['I finally read my brother’s favorite book, {a mystery about a missing painting}.', 'At the end of the sentence: “a mystery about a missing painting” renames the book.'],
      ['Denali, {the tallest mountain in North America}, is in Alaska.', '“the tallest mountain in North America” renames Denali.'],
      ['We ate at Rosa’s, {the new taco place on Main Street}.', 'At the end of the sentence: “the new taco place on Main Street” renames Rosa’s.']
    ]},
    { id: 'appnoun', img: 'a-nametag', type: 'tap', icon: '🎯', title: 'Find the noun it renames', desc: 'The appositive is highlighted; tap its noun', prompt: 'The appositive is highlighted. Tap the noun it renames.', items: [
      ['My {aunt}, [a nurse at the hospital], works nights.', 'The appositive renames “aunt.”'],
      ['{Mars}, [the fourth planet from the sun], looks red.', 'The appositive renames “Mars.”'],
      ['My {cousin} [Leo] never misses a practice.', '“Leo” renames “cousin.”'],
      ['[A champion swimmer], {Katie} trains before school every day.', 'The appositive comes first and renames “Katie.”'],
      ['We read {The Giver}, [a novel about memory], in eighth grade.', 'The appositive renames the book “The Giver.”'],
      ['{Pizza}, [my favorite food], is on the lunch menu today.', 'The appositive renames “Pizza.”'],
      ['The {principal}, [Dr. Lewis], made the announcement.', '“Dr. Lewis” renames “principal.”'],
      ['I adopted a {puppy}, [a fluffy golden retriever].', 'The appositive renames “puppy.”'],
      ['My {friend} [Jada] moved to Texas.', '“Jada” renames “friend.”'],
      ['The {Titanic}, [a huge passenger ship], sank in 1912.', 'The appositive renames “Titanic.”'],
      ['[The oldest student in our class], {Marco} turns eighteen in March.', 'The appositive comes first and renames “Marco.”'],
      ['Our {principal}, [Dr. Patel], spoke at the assembly.', '“Dr. Patel” renames “principal.”'],
      ['{Pizza}, [my favorite food], is on the lunch menu today.', 'The appositive renames “Pizza.”'],
      ['We visited {Chicago}, [the biggest city in Illinois].', 'The appositive renames “Chicago.”'],
      ['My {grandpa}, [a retired mail carrier], walks five miles a day.', 'The appositive renames “grandpa.”'],
      ['[A talented artist], {Ms. Lopez} painted the mural in the hallway.', 'The appositive comes first and renames “Ms. Lopez.”'],
      ['{Saturn}, [the planet with the biggest rings], is easy to spot with a telescope.', 'The appositive renames “Saturn.”']
    ]},
    { id: 'ess', img: 'a-which', type: 'mc', icon: '⚖️', title: 'Essential or extra?', desc: 'Restrictive (no commas) or nonrestrictive (commas)', prompt: 'Is the appositive essential (no commas) or extra (commas)?', items: (function () {
      var E = 'Essential: no commas', X = 'Extra: use commas';
      function ess(s, fixed, why, cov) { return ['“' + s + '”', E, why + '<br>Correct: <b>' + fixed + '</b>', [[X, 'Cover the appositive: you can no longer tell which one, so it’s essential. Commas would make it look like extra information.']]].concat([null, { cover: cov, s: s, ess: true }]); }
      function ext(s, fixed, why) { var cov = fixed.split(', ')[1]; return ['“' + s + '”', X, why + '<br>Correct: <b>' + fixed + '</b>', [[E, 'Cover the appositive: you can still tell exactly who or what it is, so it’s extra and needs commas.']]].concat([null, { cover: cov, s: s, ess: false }]); }
      return [
        ext('My sister a high school senior works at the mall.', 'My sister, a high school senior, works at the mall.', '“My sister” already tells who. “a high school senior” is extra.'),
        ess('The poet Langston Hughes wrote about Harlem.', 'The poet Langston Hughes wrote about Harlem.', 'There are many poets; you need the name to know which one.', 'Langston Hughes'),
        ess('The movie Up made me cry.', 'The movie Up made me cry.', 'Which movie? You need the title.', 'Up'),
        ext('My car a silver Toyota needs new tires.', 'My car, a silver Toyota, needs new tires.', 'You have one car, so “a silver Toyota” is extra.'),
        ext('Mount Everest the tallest mountain in the world is on the border of Nepal and China.', 'Mount Everest, the tallest mountain in the world, is on the border of Nepal and China.', 'The name already tells which mountain; the rest is extra.'),
        ess('My friend Sam is coming over.', 'My friend Sam is coming over.', 'You have more than one friend, so “Sam” tells which one.', 'Sam'),
        ext('Ms. Lee our band director plays the trumpet.', 'Ms. Lee, our band director, plays the trumpet.', 'Her name already tells who; “our band director” is extra.'),
        ext('Pizza my favorite food is on the menu today.', 'Pizza, my favorite food, is on the menu today.', '“Pizza” already tells what; the rest is extra.'),
        ess('The book Wonder is about a boy named Auggie.', 'The book Wonder is about a boy named Auggie.', 'Which book? You need the title.', 'Wonder'),
        ext('My mom a nurse works the night shift.', 'My mom, a nurse, works the night shift.', 'You have one mom, so “a nurse” is extra.'),
        ess('The actor Tom Holland plays Spider-Man.', 'The actor Tom Holland plays Spider-Man.', 'Which actor? You need the name.', 'Tom Holland'),
        ext('Lake Michigan one of the Great Lakes borders Chicago.', 'Lake Michigan, one of the Great Lakes, borders Chicago.', 'The name already tells which lake; the rest is extra.'),
        ess('My cousin Ava lives in Ohio.', 'My cousin Ava lives in Ohio.', 'Most people have more than one cousin, so “Ava” tells which one.', 'Ava'),
        ext('Chicago the third-largest city in the U.S. has great pizza.', 'Chicago, the third-largest city in the U.S., has great pizza.', '“Chicago” already tells which city; the rest is extra.')
      ];
    })() },
    { id: 'wapp', img: 'ed-insert', type: 'wapp', noMix: true, icon: '⌨️', title: 'Type it yourself', desc: 'Turn a sentence into an appositive: you type it', prompt: 'Type one sentence that uses the information from sentence 2 as an appositive.', items: [
      ['Ms. Lopez painted the mural.', 'Ms. Lopez is our art teacher.', 'Ms. Lopez', 'our art teacher'],
      ['Pancakes are easy to make.', 'Pancakes are my favorite breakfast.', 'Pancakes', 'my favorite breakfast'],
      ['We visited Springfield.', 'Springfield is the capital of Illinois.', 'Springfield', 'the capital of Illinois'],
      ['Mr. Ortiz directed the musical.', 'Mr. Ortiz is the drama teacher.', 'Mr. Ortiz', 'the drama teacher'],
      ['Our dog sleeps on my bed.', 'Our dog is a lazy beagle.', 'dog', 'a lazy beagle'],
      ['I just finished my favorite book.', 'My favorite book is a mystery about a missing painting.', 'book', 'a mystery about a missing painting'],
      ['Denali is in Alaska.', 'Denali is the tallest mountain in North America.', 'Denali', 'the tallest mountain in North America'],
      ['The Titanic sank in 1912.', 'The Titanic was a huge passenger ship.', 'Titanic', 'a huge passenger ship'],
      ['Mrs. Kim teaches chemistry.', 'Mrs. Kim is my neighbor.', 'Mrs. Kim', 'my neighbor'],
      ['Tacos are on the menu today.', 'Tacos are my favorite lunch.', 'Tacos', 'my favorite lunch'],
      ['We drove to Austin.', 'Austin is the capital of Texas.', 'Austin', 'the capital of Texas'],
      ['My cat sleeps all day.', 'My cat is a fluffy gray tabby.', 'cat', 'a fluffy gray tabby'],
      ['Jupiter has dozens of moons.', 'Jupiter is the largest planet.', 'Jupiter', 'the largest planet'],
      ['I met Mr. Hill today.', 'Mr. Hill is the new principal.', 'Mr. Hill', 'the new principal']
    ]},
    { id: 'commas', img: 'u-comma', type: 'gaps', mark: ',', icon: '✒️', title: 'Add the commas', desc: 'Tap the spaces where commas belong (some need none!)', prompt: 'Tap between words to add commas around the appositive. If it’s essential, add none.', items: [
      ['Our dog^ a lazy beagle^ sleeps on my bed.', 'Extra information in the middle: two commas.'],
      ['Mr. Ortiz^ the drama teacher^ directed the musical.', 'His name already tells who: commas around “the drama teacher.”'],
      ['The singer Adele has a powerful voice.', 'Essential (which singer?), so <b>no commas</b>.'],
      ['I finally finished my project^ a model of the solar system.', 'The appositive is at the end, so only ONE comma.'],
      ['A talented artist^ Jade painted the mural in the hallway.', 'The appositive comes first: one comma after it.'],
      ['My cousin Liam plays hockey.', 'Essential (which cousin?), so <b>no commas</b>.'],
      ['Saturn^ the planet with the biggest rings^ is my favorite.', 'Extra information in the middle: two commas.'],
      ['We ate at Tony’s^ the new pizza place on Main Street.', 'At the end of the sentence: one comma.'],
      ['The novel Holes was made into a movie.', 'Essential (which novel?), so <b>no commas</b>.'],
      ['Ms. Carter^ my English teacher^ loves poetry.', 'Extra information in the middle: two commas.'],
      ['Thanksgiving^ my favorite holiday^ is next week.', 'Extra information in the middle: two commas.'],
      ['The planet Mars has two small moons.', 'Essential (which planet?), so <b>no commas</b>.'],
      ['Ms. Chen^ the band director^ won a teaching award.', 'Her name already tells who: commas around “the band director.”'],
      ['The author Roald Dahl wrote funny books for kids.', 'Essential (which author?), so <b>no commas</b>.'],
      ['Lake Michigan^ one of the Great Lakes^ is very cold in spring.', 'Extra information in the middle: two commas.'],
      ['Pancakes^ my favorite breakfast^ are easy to make.', 'Extra information in the middle: two commas.'],
      ['My cousin Theo lives in Ohio.', 'Essential (which cousin? you have more than one), so <b>no commas</b>.'],
      ['We visited Springfield^ the capital of Illinois.', 'The appositive is at the end, so only <b>one comma</b>, before it.']
    ]},
    { id: 'dashes', img: 'u-dash', type: 'gaps', mark: '—', icon: '➖', title: 'Add the dashes', desc: 'Tap the spaces where dashes belong', prompt: 'Tap between words to add dashes (—). Some sentences need one, some need two. A dash can replace a comma.', items: [
      ['My three cousins,^ Ella, Max, and Rio,^ came to my birthday party.', 'The appositive already has commas inside it (a list), so dashes go around it: cousins<b>—</b>Ella, Max, and Rio<b>—</b>came. The dashes replace the commas.'],
      ['The brownies^ my grandma’s secret recipe^ disappeared in ten minutes.', 'Dashes around the interruption, like strong commas.'],
      ['His plan was simple, smart, and cheap^ and totally impossible.', 'One dash shows a <b>sudden turn</b>.'],
      ['I packed everything I needed^ snacks, a blanket, and a flashlight.', 'One dash introduces a <b>list at the end</b>.'],
      ['She was so hungry she ate pizza, chips, cookies,^ even a whole pickle.', 'One dash for the surprise at the end. It replaces the comma.'],
      ['Last summer^ and I will never forget it^ I saw a bear.', 'Two dashes around the interruption.'],
      ['Our school colors,^ green, gold, and white,^ are on every jersey.', 'The appositive has commas inside it, so dashes go around it (and replace the commas).'],
      ['I was about to leave^ then my phone rang.', 'One dash for a <b>sudden turn</b>.'],
      ['Everyone^ even the teacher^ laughed at the joke.', 'Two dashes around the interruption.'],
      ['There is only one thing I want for my birthday^ a puppy.', 'One dash sets up the <b>big point at the end</b>.'],
      ['My dog^ who is afraid of everything^ hid under the bed during the storm.', 'Two dashes around the interruption.'],
      ['The answer was right in front of me^ on the board.', 'One dash adds a strong point at the end.'],
      ['Three subjects^ math, science, and history^ are on my schedule today.', 'The appositive is a list with its own commas, so dashes go around it: subjects<b>—</b>math, science, and history<b>—</b>are.'],
      ['I know exactly what I want for my birthday^ a new skateboard.', 'One dash sets up the big reveal at the end.'],
      ['My little brother^ who never cleans his room^ won an award for neatness.', 'Two dashes around the surprising interruption.'],
      ['We waited at the stop for an hour^ for nothing.', 'One dash shows the disappointing turn at the end.'],
      ['Only one thing could make this day better^ pizza.', 'One dash adds a strong point at the end.'],
      ['The weather^ cold, windy, and rainy^ ruined our picnic.', 'The interruption has commas inside it, so dashes go around it.']
    ]},
    { id: 'wdash', img: 'u-dash', type: 'wdash', noMix: true, icon: '⌨️', title: 'Type the dashes', desc: 'Add the dashes yourself, typed as two hyphens (--)', prompt: 'Type the sentence with dashes where they belong. Type a dash as two hyphens (--).', items: [
      ['My favorite foods, pizza, tacos, and pho, are all on this menu.', 'My favorite foods—pizza, tacos, and pho—are all on this menu.', 'The appositive is a list with its own commas, so dashes go around it. They replace the outside commas.', 'dashlist'],
      ['Three states, Ohio, Iowa, and Utah, have only four letters.', 'Three states—Ohio, Iowa, and Utah—have only four letters.', 'The list already has commas inside it, so dashes go around it in place of the outside commas.', 'dashlist'],
      ['My art supplies, paint, brushes, and clay, fit in one bag.', 'My art supplies—paint, brushes, and clay—fit in one bag.', 'The appositive is a list with commas inside, so dashes go around it.', 'dashlist'],
      ['Her pets, two cats, a lizard, and a fish, live in her room.', 'Her pets—two cats, a lizard, and a fish—live in her room.', 'The list has its own commas, so dashes go around it in place of the outside commas.', 'dashlist'],
      ['My grandma and she is 85 years old still runs every morning.', 'My grandma—and she is 85 years old—still runs every morning.', 'The interruption is in the middle, so it needs a dash on <b>both</b> sides.', 'pairs'],
      ['The movie and I am not kidding lasted four hours.', 'The movie—and I am not kidding—lasted four hours.', 'Two dashes go around the interruption in the middle.', 'pairs'],
      ['Everything on my plate even the broccoli was gone in five minutes.', 'Everything on my plate—even the broccoli—was gone in five minutes.', 'The surprise is in the middle, so it needs a dash on <b>both</b> sides.', 'pairs'],
      ['Mr. Reyes and this surprised everyone canceled the quiz.', 'Mr. Reyes—and this surprised everyone—canceled the quiz.', 'Two dashes go around the interruption in the middle.', 'pairs'],
      ['I opened the box and found exactly what I wanted a new phone.', 'I opened the box and found exactly what I wanted—a new phone.', 'One dash sets up the big point at the end.', 'dashend'],
      ['There was only one problem with the plan the bus never came.', 'There was only one problem with the plan—the bus never came.', 'One dash introduces the point at the end.', 'dashend'],
      ['I finally finished my essay then the computer froze.', 'I finally finished my essay—then the computer froze.', 'One dash shows a <b>sudden turn</b>.', 'dashend'],
      ['She needed three things for the hike water, sunscreen, and a map.', 'She needed three things for the hike—water, sunscreen, and a map.', 'One dash introduces the list at the end.', 'dashend'],
      ['The trophy went to the last team we expected us.', 'The trophy went to the last team we expected—us.', 'One dash sets up the surprise at the end.', 'dashend'],
      ['I know who ate the last cookie my dad.', 'I know who ate the last cookie—my dad.', 'One dash sets up the big reveal at the end.', 'dashend']
    ]}
  ]
}
];

/* Pronoun visuals: antecedent and what kind of thing it is, for Make it agree (key = question) and Fix the mistake (key = question; + right pronoun, pronoun in the sentence) */
GR.ante = {
  'The jury announced ____ verdict.': ['The jury', 'group'],
  'Each of the novels has ____ own theme.': ['Each (one novel)', 'thing'],
  'Sarah and Mia finished ____ project.': ['Sarah and Mia', 'many'],
  'Neither the coach nor the players forgot ____ uniforms.': ['the players (the closer noun)', 'many'],
  'Neither the players nor the coach forgot ____ whistle.': ['the coach (the closer noun)', 'he'],
  'Someone left ____ phone on the desk.': ['Someone', 'someone'],
  'The team celebrated ____ victory with pizza.': ['The team', 'group'],
  'Every girl on the team wore ____ jersey.': ['Every girl', 'she'],
  'My parents said ____ would pick me up at five.': ['My parents', 'many'],
  'The oak tree lost all of ____ leaves.': ['The oak tree', 'thing'],
  'Marcus and I studied for ____ test together.': ['Marcus and I', 'we'],
  'Either Jake or Leo will lend you ____ calculator.': ['Jake or Leo (just one of them)', 'he'],
  'The students turned in ____ essays on time.': ['The students', 'many'],
  'One of the girls lost ____ earring.': ['One (one girl)', 'she'],
  'The class held ____ fundraiser in the gym.': ['The class', 'group'],
  'If students want to succeed, ____ must work hard.': ['students', 'many'],
  'Both of the boys forgot ____ homework.': ['Both of the boys', 'many'],
  'A student who wants to pass should review ____ notes every night.': ['A student', 'person'],
  'Several of the teachers brought ____ dogs to the fundraiser.': ['Several of the teachers', 'many'],
  'The dog wagged ____ tail.': ['The dog', 'thing'],
  '“The jury reached their verdict after several hours.”': ['The jury', 'group', 'its', 'their'],
  '“Each of the novels has their own theme.”': ['Each (one novel)', 'thing', 'its', 'their'],
  '“Neither the coach nor the players forgot his uniform.”': ['the players (the closer noun)', 'many', 'their', 'his'],
  '“Everybody in the class shared their opinion.”': ['Everybody', 'someone', 'their', 'their'],
  '“The puppies chased its tail.”': ['The puppies', 'many', 'their', 'its'],
  '“Jenna and Kim brought her lunches.”': ['Jenna and Kim', 'many', 'their', 'her'],
  '“The school updated its website.”': ['The school', 'thing', 'its', 'its'],
  '“If a student loses their book, they must pay for it.”': ['a student', 'person', 'he or she', 'their / they'],
  '“Either Maria or Jess will bring their camera.”': ['Maria or Jess (just one of them)', 'she', 'her', 'their'],
  '“The flowers lost its petals.”': ['The flowers', 'many', 'their', 'its'],
  '“My brother and I forgot their tickets.”': ['My brother and I', 'we', 'our', 'their'],
  '“The committee shared its plan with the principal.”': ['The committee', 'group', 'its', 'its']
};

/* ---------- more questions (2026-12-09): bigger banks so rounds and same-idea follow-ups don't repeat ---------- */
(function () {
  function act(sid, aid) { var s = GR.skills.filter(function (x) { return x.id === sid; })[0]; return s.acts.filter(function (a) { return a.id === aid; })[0]; }
  function add(sid, aid, list) { var a = act(sid, aid); list.forEach(function (x) { a.items.push(x); }); }
  var W = 'Which is punctuated correctly?';
  add('trans', 'punct', [
    [W, 'The game was canceled; consequently, we went bowling.', 'Two complete sentences joined by “consequently”: <b>semicolon before, comma after</b>.', [['The game was canceled, consequently, we went bowling.', 'This joins two complete sentences with only commas (comma splice).'], ['The game was canceled; consequently we went bowling.', 'The semicolon is right, but “consequently” needs a comma after it.']]],
    [W, 'I answered the phone. Meanwhile, the soup boiled over.', 'A transition starting a sentence gets a <b>comma after it</b>.', [['I answered the phone. Meanwhile the soup boiled over.', 'You need a comma after “Meanwhile.”'], ['I answered the phone, meanwhile, the soup boiled over.', 'This joins two complete sentences with only commas (comma splice).']]],
    [W, 'My little brother, for example, hates broccoli.', '“For example” interrupts ONE sentence, so it gets <b>commas on both sides</b>.', [['My little brother for example, hates broccoli.', 'You need a comma on both sides of “for example.”'], ['My little brother; for example, hates broccoli.', 'A semicolon belongs between two complete sentences. “My little brother” isn’t one.']]],
    [W, 'The test was hard; nevertheless, most of us passed.', 'Two complete sentences + “nevertheless”: <b>semicolon before, comma after</b>.', [['The test was hard, nevertheless, most of us passed.', 'A comma alone can’t join two complete sentences (comma splice).'], ['The test was hard nevertheless, most of us passed.', 'Nothing separates the two complete sentences. Put a semicolon before “nevertheless.”']]],
    [W, 'Our team lost the game. Therefore, practice was longer on Monday.', 'A transition starting a sentence gets a <b>comma after it</b>.', [['Our team lost the game. Therefore practice was longer on Monday.', 'You need a comma after “Therefore.”'], ['Our team lost the game, therefore, practice was longer on Monday.', 'This joins two complete sentences with only commas (comma splice).']]],
    [W, 'The library, on the other hand, was quiet.', 'The transition interrupts ONE sentence: <b>commas on both sides</b>.', [['The library on the other hand, was quiet.', 'You need a comma on both sides of “on the other hand.”'], ['The library; on the other hand, was quiet.', '“The library” isn’t a complete sentence, so no semicolon.']]],
    [W, 'I forgot my lunch; however, my friend shared hers.', 'Two complete sentences + “however”: <b>semicolon before, comma after</b>.', [['I forgot my lunch, however, my friend shared hers.', 'This joins two complete sentences with only commas (comma splice).'], ['I forgot my lunch however, my friend shared hers.', 'Nothing separates the two complete sentences. Put a semicolon before “however.”']]],
    [W, 'Preheat the oven. Next, mix the flour and sugar.', 'A transition starting a sentence gets a <b>comma after it</b>.', [['Preheat the oven, next, mix the flour and sugar.', 'This joins two complete sentences with only commas (comma splice).'], ['Preheat the oven. Next mix the flour and sugar.', 'You need a comma after “Next.”']]]
  ]);
  var C = 'Correct as written';
  add('pron', 'fix', [
    ['“The band played their best song last.”', 'The band played its best song last.', 'A band acts as <b>one group</b> → its.', [[C, 'Your class treats a group like a band as ONE thing, so “their” is a mistake here.'], ['The band played it’s best song last.', '“It’s” means “it is.” You need “its” (belongs to it).']]],
    ['“One of the girls lost their backpack.”', 'One of the girls lost her backpack.', 'The antecedent is <b>One</b> (one girl) → her.', [[C, '“One” is singular, so “their” doesn’t match.'], ['One of the girls lost they backpack.', '“They” isn’t an owner word, and “One” is singular anyway.']]],
    ['“The students turned in his essays.”', 'The students turned in their essays.', '“Students” is plural → their.', [[C, '“His” is one boy, but the sentence is about all the students.'], ['The students turned in its essays.', 'Students are people, not “it.”']]],
    ['“Someone forgot their jacket in the gym.”', C, 'Your class slides mark this <b>correct</b>: someone/everyone can take “their.”', [['Someone forgot its jacket in the gym.', 'A person is never “its.”'], ['Someone forgot they jacket in the gym.', '“They” isn’t an owner word. You need “their.”']]],
    ['“Neither Ana nor her sisters finished her chores.”', 'Neither Ana nor her sisters finished their chores.', 'With <b>nor</b>, match the closer noun: sisters → their.', [[C, 'The closer noun is “sisters,” which is plural, so “her” doesn’t match.'], ['Neither Ana nor her sisters finished its chores.', 'Sisters are people, not “it.”']]],
    ['“The class voted on their field trip.”', 'The class voted on its field trip.', 'A class voting together is <b>one group</b> → its.', [[C, 'Your class treats a group like a class as ONE thing, so “their” is a mistake here.'], ['The class voted on it’s field trip.', '“It’s” means “it is.”']]],
    ['“My mom and I cleaned their garage.”', 'My mom and I cleaned our garage.', 'The group includes <b>I</b> → our.', [[C, '“Their” leaves me out, but I am in the group.'], ['My mom and I cleaned her garage.', '“Her” leaves me out.']]],
    ['“The phone fell off it’s charger.”', 'The phone fell off its charger.', 'One phone, and it owns the charger → <b>its</b> (no apostrophe).', [[C, '“It’s” means “it is”: “fell off it is charger” doesn’t make sense.'], ['The phone fell off their charger.', 'One phone → its.']]]
  ]);
  GR.ante['“The band played their best song last.”'] = ['The band', 'group', 'its', 'their'];
  GR.ante['“One of the girls lost their backpack.”'] = ['One (one girl)', 'she', 'her', 'their'];
  GR.ante['“The students turned in his essays.”'] = ['The students', 'many', 'their', 'his'];
  GR.ante['“Someone forgot their jacket in the gym.”'] = ['Someone', 'someone', 'their', 'their'];
  GR.ante['“Neither Ana nor her sisters finished her chores.”'] = ['her sisters (the closer noun)', 'many', 'their', 'her'];
  GR.ante['“The class voted on their field trip.”'] = ['The class', 'group', 'its', 'their'];
  GR.ante['“My mom and I cleaned their garage.”'] = ['My mom and I', 'we', 'our', 'their'];
  GR.ante['“The phone fell off it’s charger.”'] = ['The phone', 'thing', 'its', 'it’s'];
  var p3 = 'Marcus and his little sister, Talia, built a robot for the science fair. He wrote the code, and she painted the robot bright green. The night before the fair, it stopped working. Talia found a loose wire and showed it to Marcus. He fixed it in five minutes. At the fair, the judges asked them how the robot worked. Marcus let Talia explain because she knew the answer better than anyone.';
  add('pron', 'read', [
    ['In “she painted the robot bright green,” who is “she”?', 'Talia', 'The only girl named is Talia, Marcus’s little sister.', [['the judges', 'The judges aren’t in the story yet, and “she” means one person.'], ['the robot', 'A robot is a thing (“it”), not “she.”']], p3],
    ['In “it stopped working,” what is “it”?', 'the robot', 'The robot is the thing that can work or stop working.', [['the science fair', 'The fair hadn’t started yet: it was “the night before the fair.”'], ['the paint', 'Paint doesn’t “work.” The robot does.']], p3],
    ['In “showed it to Marcus,” what is “it”?', 'the loose wire', 'Talia found a loose wire and showed IT: the closest noun that makes sense.', [['the code', 'Marcus wrote the code; Talia found a wire.'], ['the fair', 'The fair hadn’t happened yet.']], p3],
    ['In “the judges asked them,” who are “them”?', 'Marcus and Talia', 'The judges asked the two kids who built the robot.', [['the judges', 'The judges are the ones asking.'], ['the winners', 'No winners have been named in the story.']], p3],
    ['In “because she knew the answer,” who is “she”?', 'Talia', 'Marcus let Talia explain because SHE knew it best.', [['a judge', '“She” is the person Marcus let explain: Talia.'], ['Marcus', '“He” would mean Marcus. “She” means Talia.']], p3]
  ]);
  var Wc = 'Which is correct?';
  add('sent', 'comma', [
    [Wc, 'If you need help, ask Mr. Lee.', 'The <b>DC comes first</b>, so put a comma after it.', [['If you need help ask Mr. Lee.', 'When the dependent clause comes first, you need a comma after it.'], ['If, you need help ask Mr. Lee.', 'The comma goes at the END of the dependent clause, not after “If.”']]],
    [Wc, 'Ask Mr. Lee if you need help.', 'The <b>IC comes first</b>, so no comma is needed.', [['Ask Mr. Lee, if you need help.', 'When the independent clause comes first, you don’t need a comma.'], ['Ask Mr. Lee if, you need help.', 'Never put a comma right after the conjunction.']]],
    [Wc, 'Although it was cold, we swam in the lake.', 'DC first → comma after “cold.”', [['Although it was cold we swam in the lake.', 'The DC comes first, so it needs a comma after it.'], ['Although it was cold we, swam in the lake.', 'The comma goes at the end of the dependent clause, right after “cold.”']]],
    [Wc, 'We swam in the lake until it got dark.', 'IC first → no comma before “until.”', [['We swam in the lake, until it got dark.', 'When the independent clause comes first, “until” doesn’t need a comma in front of it.'], ['We swam in the lake until, it got dark.', 'Never put a comma right after the conjunction.']]],
    [Wc, 'I finished my homework, so I watched a movie.', 'Two complete sentences + “so” (FANBOYS): <b>comma before “so.”</b>', [['I finished my homework so I watched a movie.', 'Two complete sentences joined by “so” need a comma before “so.”'], ['I finished my homework, I watched a movie.', 'A comma alone can’t join two complete sentences (comma splice).']]],
    [Wc, 'The power went out; we lit candles.', 'Two complete sentences and no joining word → <b>semicolon</b>.', [['The power went out, we lit candles.', 'A comma alone can’t join two complete sentences (comma splice).'], ['The power went out we lit candles.', 'Nothing separates the two complete sentences (fused sentence).']]],
    [Wc, 'After the game ended, we went out for tacos.', 'DC first → comma after “ended.”', [['After the game ended we went out for tacos.', 'The DC comes first, so it needs a comma after it.'], ['After the game, ended we went out for tacos.', 'The comma goes at the end of the whole dependent clause, after “ended.”']]],
    [Wc, 'We went out for tacos after the game ended.', 'IC first → no comma.', [['We went out for tacos, after the game ended.', 'The IC comes first, so no comma.'], ['We went out for tacos after, the game ended.', 'Never put a comma right after the conjunction.']]]
  ]);
  add('sent', 'combine', [
    ['Combine: “I was tired. I finished my essay.”', 'Although I was tired, I finished my essay.', '“Although” shows <b>contrast</b>: tired, but I did it anyway. DC first → comma.', [['Because I was tired, I finished my essay.', 'Being tired isn’t the reason you finished. That changes the meaning.'], ['Although I was tired I finished my essay.', 'The DC comes first, so it needs a comma after “tired.”']]],
    ['Combine: “The store was closed. We went home.”', 'The store was closed, so we went home.', '“So” shows the <b>result</b>. Comma before the FANBOYS word.', [['The store was closed, we went home.', 'A comma alone can’t join two complete sentences (comma splice).'], ['The store was closed, but we went home.', '“But” shows contrast, but going home is the expected result.']]],
    ['Combine: “You can play video games. You finish your homework.”', 'You can play video games after you finish your homework.', '“After” shows the <b>time order</b>: homework first.', [['You can play video games before you finish your homework.', 'That’s backwards: games first, homework later.'], ['You can play video games, after you finish your homework.', 'The IC comes first, so you don’t need a comma.']]],
    ['Combine: “Maya practiced every day. She made the team.”', 'Maya practiced every day; therefore, she made the team.', '“Therefore” shows the <b>result</b>: semicolon before, comma after.', [['Maya practiced every day, therefore she made the team.', 'A comma can’t join two complete sentences (comma splice).'], ['Maya practiced every day; however, she made the team.', '“However” shows contrast, but making the team is the expected result.']]],
    ['Combine: “It was sunny. It was freezing.”', 'It was sunny, but it was freezing.', '“But” shows the <b>surprise</b>: sunny, yet cold. Comma before “but.”', [['It was sunny, so it was freezing.', 'Sunshine doesn’t cause cold. That changes the meaning.'], ['It was sunny but it was freezing.', 'Two complete sentences + “but” need a comma before “but.”']]],
    ['Combine: “We can’t start the game. Everyone is here.”', 'We can’t start the game until everyone is here.', '“Until” shows <b>time</b>: we wait for everyone.', [['We can’t start the game because everyone is here.', 'Everyone being here isn’t a reason NOT to start. Backwards!'], ['We can’t start the game, until everyone is here.', 'The IC comes first, so you don’t need a comma.']]],
    ['Combine: “The dog barked. The mail carrier came to the door.”', 'The dog barked when the mail carrier came to the door.', '“When” shows the <b>time</b> the dog barked.', [['The dog barked although the mail carrier came to the door.', '“Although” shows contrast, but nothing here is surprising.'], ['The dog barked, the mail carrier came to the door.', 'A comma alone can’t join two complete sentences (comma splice).']]],
    ['Combine: “I like cats. My brother likes dogs.”', 'I like cats; my brother likes dogs.', 'Two related complete sentences → <b>semicolon</b>.', [['I like cats, my brother likes dogs.', 'A comma alone can’t join two complete sentences (comma splice).'], ['I like cats because my brother likes dogs.', 'His liking dogs isn’t the reason you like cats.']]]
  ]);
  add('sent', 'conj', [
    ['We stayed inside {since} it was raining.', '“Since” starts “since it was raining” (cause).'],
    ['{While} Dad cooked dinner, I set the table.', '“While” starts the dependent clause (time).'],
    ['You can’t go {unless} you finish your chores.', '“Unless” starts “unless you finish your chores” (condition).'],
    ['{Once} the bell rang, everyone ran outside.', '“Once” starts the dependent clause (time).'],
    ['The crowd cheered {when} the team scored.', '“When” starts “when the team scored” (time).'],
    ['Lock the door {before} you leave.', '“Before” starts “before you leave” (time).'],
    ['{Whenever} it snows, school starts late.', '“Whenever” starts the dependent clause (time).'],
    ['I read a book {while} I waited for the bus.', '“While” starts “while I waited for the bus.”']
  ]);
  add('appo', 'appfind', [
    ['Lake Michigan, {one of the Great Lakes}, borders Chicago.', '“one of the Great Lakes” renames Lake Michigan.'],
    ['My best friend, {a talented artist}, painted the mural.', '“a talented artist” renames my best friend.'],
    ['The novel {The Outsiders} is about two rival groups.', '“The Outsiders” renames “the novel.” (Essential: which novel? So no commas.)'],
    ['Coach Ramos, {a former college player}, runs our practices.', '“a former college player” renames Coach Ramos.'],
    ['Our principal, {Dr. Patel}, spoke at the assembly.', '“Dr. Patel” renames “our principal.”'],
    ['{A big fan of pizza}, my uncle orders it every Friday.', 'The appositive comes first and renames “my uncle.”'],
    ['I adopted a puppy, {a tiny brown dachshund}.', 'The appositive is at the end and renames “a puppy.”'],
    ['My neighbor {Mrs. Lopez} grows tomatoes.', '“Mrs. Lopez” renames “my neighbor.” (Essential: which neighbor?)']
  ]);
  add('appo', 'appnoun', [
    ['My {neighbor} [Mrs. Lopez] grows tomatoes.', '“Mrs. Lopez” renames “neighbor.”'],
    ['Our {principal}, [Dr. Patel], spoke at the assembly.', 'The appositive renames “principal.”'],
    ['I adopted a {puppy}, [a tiny brown dachshund].', 'The appositive renames “puppy.”'],
    ['[A big fan of pizza], my {uncle} orders it every Friday.', 'The appositive comes first and renames “uncle.”'],
    ['The {novel} [The Outsiders] is about two rival groups.', '“The Outsiders” renames “novel.”'],
    ['{Chicago}, [a city on Lake Michigan], is famous for deep-dish pizza.', 'The appositive renames “Chicago.”'],
    ['My {sister}, [a senior at our school], drives me to practice.', 'The appositive renames “sister.”'],
    ['We watched a {documentary}, [a film about sea turtles], in science class.', 'The appositive renames “documentary.”']
  ]);
  var E = 'Essential: no commas', X = 'Extra: use commas';
  function ess(s, fixed, why, cov) { return ['“' + s + '”', E, why + '<br>Correct: <b>' + fixed + '</b>', [[X, 'Cover the appositive: you can no longer tell which one, so it’s essential. Commas would make it look like extra information.']]].concat([null, { cover: cov, s: s, ess: true }]); }
  function ext(s, fixed, why) { var cov = fixed.split(', ')[1]; return ['“' + s + '”', X, why + '<br>Correct: <b>' + fixed + '</b>', [[E, 'Cover the appositive: you can still tell exactly who or what it is, so it’s extra and needs commas.']]].concat([null, { cover: cov, s: s, ess: false }]); }
  add('appo', 'ess', [
    ext('Our principal Dr. Patel spoke at the assembly.', 'Our principal, Dr. Patel, spoke at the assembly.', 'A school has one principal, so the name is extra.'),
    ess('My cousin Jordan lives in Texas.', 'My cousin Jordan lives in Texas.', 'Most people have more than one cousin; “Jordan” tells which one.', 'Jordan'),
    ext('Chicago a city on Lake Michigan is famous for deep-dish pizza.', 'Chicago, a city on Lake Michigan, is famous for deep-dish pizza.', 'The name already tells which city; the rest is extra.'),
    ess('The novel The Outsiders is about two rival groups.', 'The novel The Outsiders is about two rival groups.', 'There are many novels; you need the title to know which one.', 'The Outsiders'),
    ext('Lake Michigan one of the Great Lakes borders Chicago.', 'Lake Michigan, one of the Great Lakes, borders Chicago.', 'The name tells which lake; “one of the Great Lakes” is extra.'),
    ess('My teacher Mr. Hall assigns a lot of reading.', 'My teacher Mr. Hall assigns a lot of reading.', 'You have several teachers; the name tells which one.', 'Mr. Hall'),
    ext('My mom a nurse works night shifts.', 'My mom, a nurse, works night shifts.', 'You have one mom, so “a nurse” is extra.'),
    ess('The game Minecraft is popular at our school.', 'The game Minecraft is popular at our school.', 'There are many games; you need the name to know which one.', 'Minecraft')
  ]);
  add('appo', 'commas', [
    ['Lake Michigan^ one of the Great Lakes^ borders Chicago.', 'Extra information in the middle: two commas.'],
    ['My cousin Jordan lives in Texas.', 'Essential (which cousin?), so <b>no commas</b>.'],
    ['Our principal^ Dr. Patel^ spoke at the assembly.', 'A school has one principal: commas around the name.'],
    ['I adopted a puppy^ a tiny brown dachshund.', 'The appositive is at the end, so only ONE comma.'],
    ['A big fan of pizza^ my uncle orders it every Friday.', 'The appositive is at the start, so only ONE comma, right after it.'],
    ['The game Minecraft is popular at our school.', 'Essential (which game?), so <b>no commas</b>.'],
    ['My mom^ a nurse^ works night shifts.', 'Extra information in the middle: two commas.'],
    ['We visited my grandparents in Denver^ a city near the Rocky Mountains.', 'The appositive is at the end, so only ONE comma.']
  ]);
  add('appo', 'dashes', [
    ['The best part of the trip^ the roller coasters^ lasted only two minutes.', 'Dashes around the interruption, like strong commas.'],
    ['I knew exactly what I wanted for my birthday^ a new skateboard.', 'One dash sets up the <b>big reveal at the end</b>.'],
    ['There was only one problem with the plan^ we had no money.', 'One dash sets up the <b>surprise at the end</b>.'],
    ['My favorite foods,^ tacos, pasta, and sushi,^ are all on the menu.', 'The appositive already has commas inside it (a list), so dashes go around it. The dashes replace the commas.'],
    ['We finally got to the beach^ and it started to rain.', 'One dash shows a <b>sudden turn</b>.'],
    ['Three students,^ Ava, Ben, and Kai,^ won the art contest.', 'A list inside the appositive → dashes around it, replacing the commas.'],
    ['The answer was right in front of me^ on the back of the page.', 'One dash adds a <b>punch at the end</b>.'],
    ['Our science teacher^ the one with the pet snake^ gave us extra credit.', 'Dashes around the interruption, like strong commas.']
  ]);
})();
