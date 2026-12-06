// Sample puzzles for the prototype (2026-12-02).
// A category lists EVERY known member (not just the ones on the board), so the
// checker (node game/check-puzzles.js) can prove each board has one answer.
// Puzzle fields: format, type, style ('standard'; 'themed' retired 2026-12-05), overarchingTheme {title, text}, didYouNotice [{heading, text, involvedTiles}], intentionalRedHerrings, theme {title, description,
// revealBefore}, allowRepeatFamilies (+ repeatReason), knowledge (easy/medium/hard),
// status (draft, needs facts, checked, playtested, approved, published, retired).
// Category status: every sample category is 'draft' (written from memory, not yet sourced).
// Members are matched by the text on the tile, so twin names ("Seymour") are
// caught automatically.  A puzzle group names its category and its 3 or 4 tiles.
// SCHOOL-SAFE (2026-12-02): a category may say rating: 'mature' (+ ratingNote), e.g. deaths
// by suicide. A member may say mature: true (+ note), e.g. an explicit song title. A puzzle may
// say rating: 'mature' itself (e.g. a herring note that goes too far). TC.isMature(p) is true if
// ANY of those touch the board; school-safe mode never shows those puzzles.

window.TC = {
  // wrong guesses allowed (Colleen 2026-12-03: harder boards get more): Easy/Matinee 4, Medium/Mainstage 5, Hard/Showstopper 6
  formats: {
    matinee:     { name: 'Matinee',     groups: 3, size: 3, cols: 3, mistakes: 4, levels: ['yellow', 'green', 'purple'] },
    mainstage:   { name: 'Mainstage',   recommended: true, groups: 4, size: 3, cols: 3, mistakes: 5, levels: ['yellow', 'green', 'blue', 'purple'] },
    showstopper: { name: 'Showstopper', groups: 4, size: 4, cols: 4, mistakes: 6, levels: ['yellow', 'green', 'blue', 'purple'] }
  },

  categories: {
    // ---------- CHARACTERS ----------
    'show-music-man': { round: 'characters', family: 'Same-show characters', name: 'Characters in The Music Man', members: [
      { t: 'Harold Hill', show: 'The Music Man', why: 'The "Professor" who sells River City a boys\' band.' },
      { t: 'Marian Paroo', show: 'The Music Man', why: 'River City\'s librarian (and piano teacher).' },
      { t: 'Winthrop Paroo', show: 'The Music Man', why: 'Marian\'s little brother, who has a lisp until "Gary, Indiana".' },
      { t: 'Mayor Shinn', show: 'The Music Man', why: 'River City\'s blustering mayor, George Shinn.' },
      { t: 'Marcellus Washburn', show: 'The Music Man', why: 'Harold\'s old partner, who leads "Shipoopi".' },
      { t: 'Eulalie Mackecknie Shinn', show: 'The Music Man', why: 'The mayor\'s wife.' },
      { t: 'Amaryllis', show: 'The Music Man', why: 'Marian\'s piano pupil.' },
      { t: 'Charlie Cowell', show: 'The Music Man', why: 'The anvil salesman who exposes Harold.' } ] },
    'con-artists': { round: 'characters', family: 'Criminal activity', name: 'Con artists', members: [
      { t: 'Harold Hill', show: 'The Music Man', why: 'Sells band instruments and uniforms, planning to skip town before teaching a note.' },
      { t: 'Max Bialystock', show: 'The Producers', why: 'Oversells shares in a show he plans to flop.' },
      { t: 'Frank Abagnale Jr.', show: 'Catch Me If You Can', why: 'Passes as a pilot, a doctor and a lawyer while cashing fake checks.' },
      { t: 'Thénardier', show: 'Les Misérables', why: 'Innkeeper, swindler and grave robber.' },
      { t: 'Rooster Hannigan', show: 'Annie', why: 'Poses as Annie\'s father to collect the reward.' },
      { t: 'Lawrence Jameson', show: 'Dirty Rotten Scoundrels', why: 'Swindles rich women on the Riviera.' },
      { t: 'Gordy', show: 'Shucked', why: 'A real foot doctor (a "corn doctor") who lets Maizy\'s town think he means corn, so he can cheat them.' },
      { t: 'The King and the Duke', show: 'Big River', why: 'Two swindlers who pose as a dead man\'s brothers to steal his family\'s money.' } ] },
    'raised-another-child': { round: 'characters', family: 'Adoption and guardianship', name: 'Took in a child who isn\'t their own', members: [      // Colleen 2026-12-06: the UMBRELLA (custody, guardianship, adoption, a stepchild); "Raised a child who isn't their own" is now its subgroup (brought-up-another-child)
      { t: 'Jean Valjean', show: 'Les Misérables', why: 'Raises Cosette after promising Fantine he would.' },
      { t: 'Oliver Warbucks', show: 'Annie', why: 'Adopts Annie.' },
      { t: 'Miss Honey', show: 'Matilda', why: 'Takes Matilda in at the end.' },
      { t: 'The Witch', show: 'Into the Woods', why: 'Raised Rapunzel, the baby she took from the Baker\'s parents.' },
      { t: 'Aunt Eller', show: 'Oklahoma!', why: 'Raises her niece Laurey.' },
      { t: 'Archibald Craven', show: 'The Secret Garden', why: 'Takes in his orphaned niece Mary.' },
      { t: 'Mother', show: 'Ragtime', why: 'Takes in Sarah\'s baby, then raises him.' },
      { t: 'Kala', show: 'Tarzan', why: 'The gorilla who raises the orphaned baby Tarzan as her own.' },
      { t: 'Mama Euralie', show: 'Once on This Island', why: 'Adopts the orphaned Ti Moune after the storm.' },
      { t: 'Tonton Julian', show: 'Once on This Island', why: 'Adopts the orphaned Ti Moune with Mama Euralie.' },
      { t: 'Aunt May', show: 'Spider-Man: Turn Off the Dark', why: 'Raises her orphaned nephew, Peter Parker.' },
      { t: 'Uncle Ben', show: 'Spider-Man: Turn Off the Dark', why: 'Raises his orphaned nephew, Peter Parker.' },
      { t: 'Widow Douglas', show: 'Big River', why: 'Takes Huck in and tries to raise him properly.' },
      { t: 'J. M. Barrie', show: 'Finding Neverland', why: 'Looks after the Llewelyn Davies boys after their mother dies.' },
      { t: 'Abuela Claudia', show: 'In the Heights', why: 'Raised Usnavi after his parents died.' },
      { t: 'Aunt Em', show: 'The Wiz', why: 'Raises her niece, Dorothy.' },
      { t: 'Darrel Curtis', show: 'The Outsiders', why: 'Raises his younger brothers after their parents die.' } ] },
    // Colleen 2026-12-06: "a distinction between someone who raised someone else's child like JVJ and someone who was given custody ... but didn't raise them like Frollo".
    // Only people the story shows actually bringing the child up as a parent. All are also in the umbrella above (her umbrella rule).
    'brought-up-another-child': { round: 'characters', family: 'Adoption and guardianship', name: 'Raised a child who isn\'t their own', members: [
      { t: 'Jean Valjean', show: 'Les Misérables', why: 'Raises Cosette after promising Fantine he would.' },
      { t: 'Bulda', show: 'Frozen', why: 'Kristoff’s adoptive mother, who brings him up among the trolls.' },
      { t: 'Maria Rainer', show: 'The Sound of Music', why: 'Becomes the governess of the von Trapp children and mothers them, then marries their father.' },
      { t: 'Aunt Eller', show: 'Oklahoma!', why: 'Raises her niece Laurey.' },
      { t: 'Kala', show: 'Tarzan', why: 'The gorilla who raises the orphaned baby Tarzan as her own.' },
      { t: 'Mama Euralie', show: 'Once on This Island', why: 'Adopts the orphaned Ti Moune after the storm and raises her.' },
      { t: 'Tonton Julian', show: 'Once on This Island', why: 'Adopts the orphaned Ti Moune with Mama Euralie and raises her.' },
      { t: 'Aunt May', show: 'Spider-Man: Turn Off the Dark', why: 'Raises her orphaned nephew, Peter Parker.' },
      { t: 'Uncle Ben', show: 'Spider-Man: Turn Off the Dark', why: 'Raises his orphaned nephew, Peter Parker.' },
      { t: 'Abuela Claudia', show: 'In the Heights', why: 'Raised Usnavi after his parents died.' },
      { t: 'Aunt Em', show: 'The Wiz', why: 'Raises her niece, Dorothy.' },
      { t: 'Darrel Curtis', show: 'The Outsiders', why: 'Raises his younger brothers after their parents die.' },
      { t: 'The Witch', show: 'Into the Woods', why: 'Raised Rapunzel from a baby, the child she took from the Baker’s parents.' },
      { t: 'Mother', show: 'Ragtime', why: 'Takes in Sarah’s baby, cares for him through the story and adopts him.' },
      { t: 'Widow Douglas', show: 'Big River', why: 'Takes Huck in and tries to raise him properly.' } ] },
    'bernadette-peters': { round: 'characters', family: 'Performer and casting history', name: 'Roles opened on Broadway by Bernadette Peters (original or revival)', members: [
      { t: 'The Witch', show: 'Into the Woods', why: 'Original Broadway cast, 1987.' },
      { t: 'Dot', show: 'Sunday in the Park with George', why: 'Original Broadway cast, 1984.' },
      { t: 'Rose', show: 'Gypsy', why: 'Opening cast of the 2003 Broadway revival.' },
      { t: 'Annie Oakley', show: 'Annie Get Your Gun', why: 'Opening cast of the 1999 Broadway revival.' },
      { t: 'Mabel Normand', show: 'Mack & Mabel', why: 'Original Broadway cast, 1974.' } ] },

    'show-little-shop': { round: 'characters', family: 'Same-show characters', name: 'Characters in Little Shop of Horrors', members: [
      { t: 'Seymour', show: 'Little Shop of Horrors', why: 'Seymour Krelborn, the florist\'s assistant.' },
      { t: 'Audrey', show: 'Little Shop of Horrors', why: 'Seymour\'s co-worker, who dreams of "Somewhere That\'s Green".' },
      { t: 'Mushnik', show: 'Little Shop of Horrors', why: 'Owner of Mushnik\'s Skid Row Florists.' },
      { t: 'Orin', show: 'Little Shop of Horrors', why: 'Orin Scrivello, DDS, Audrey\'s sadistic dentist boyfriend.' },
      { t: 'Crystal', show: 'Little Shop of Horrors', why: 'One of the three street urchins who narrate.' },
      { t: 'Ronnette', show: 'Little Shop of Horrors', why: 'One of the three street urchins.' },
      { t: 'Chiffon', show: 'Little Shop of Horrors', why: 'One of the three street urchins.' },
      { t: 'Audrey II', show: 'Little Shop of Horrors', why: 'The plant.' } ] },
    'six-queens': { round: 'characters', family: 'Historical figures', name: 'The queens of Six, by surname', members: [
      { t: 'Aragon', show: 'Six', why: 'Catherine of Aragon.' },
      { t: 'Boleyn', show: 'Six', why: 'Anne Boleyn.' },
      { t: 'Seymour', show: 'Six', why: 'Jane Seymour, the one he "truly loved".' },
      { t: 'Cleves', show: 'Six', why: 'Anna of Cleves.' },
      { t: 'Howard', show: 'Six', why: 'Katherine Howard.' },
      { t: 'Parr', show: 'Six', why: 'Catherine Parr.' } ] },
    'they-fly': { round: 'characters', family: 'Technical theatre and staging', name: 'They fly over the stage', members: [
      { t: 'Peter Pan', show: 'Peter Pan', why: 'Flies the Darling children to Neverland.' },
      { t: 'Wendy', show: 'Peter Pan', why: 'Flies to Neverland with Peter.' },
      { t: 'Mary Poppins', show: 'Mary Poppins', why: 'Flies out over the audience by umbrella at the end.' },
      { t: 'Elphaba', show: 'Wicked', why: 'Rises on her broom at the end of "Defying Gravity".' },
      { t: 'John Darling', show: 'Peter Pan', why: 'Flies to Neverland.' },
      { t: 'Michael Darling', show: 'Peter Pan', why: 'Flies to Neverland.' } ] },
    'sutton-foster': { round: 'characters', family: 'Performer and casting history', name: 'Roles opened on Broadway by Sutton Foster (original or revival)', members: [
      { t: 'Millie Dillmount', show: 'Thoroughly Modern Millie', why: 'Original Broadway cast, 2002.' },
      { t: 'Fiona', show: 'Shrek the Musical', why: 'Original Broadway cast, 2008.' },
      { t: 'Reno Sweeney', show: 'Anything Goes', why: 'Opening cast of the 2011 Broadway revival.' },
      { t: 'Winnifred', show: 'Once Upon a Mattress', why: 'Opening cast of the 2024 Broadway revival.' },
      { t: 'Marian Paroo', show: 'The Music Man', why: 'Opening cast of the 2022 Broadway revival.' },
      { t: 'Jo March', show: 'Little Women', why: 'Original Broadway cast, 2005.' },
      { t: 'Janet Van De Graaff', show: 'The Drowsy Chaperone', why: 'Original Broadway cast, 2006.' },
      { t: 'Inga', show: 'Young Frankenstein', why: 'Original Broadway cast, 2007.' } ] },
    // 2026-12-04 (casting check): original Broadway casts only
    'bernadette-peters-orig': { round: 'characters', family: 'Performer and casting history', name: 'Roles originated on Broadway by Bernadette Peters', members: [
      { t: 'The Witch', show: 'Into the Woods', why: 'Original Broadway cast, 1987.' },
      { t: 'Dot', show: 'Sunday in the Park with George', why: 'Original Broadway cast, 1984.' },
      { t: 'Mabel Normand', show: 'Mack & Mabel', why: 'Original Broadway cast, 1974.' } ] },
    'sutton-foster-orig': { round: 'characters', family: 'Performer and casting history', name: 'Roles originated on Broadway by Sutton Foster', members: [
      { t: 'Millie Dillmount', show: 'Thoroughly Modern Millie', why: 'Original Broadway cast, 2002.' },
      { t: 'Fiona', show: 'Shrek the Musical', why: 'Original Broadway cast, 2008.' },
      { t: 'Jo March', show: 'Little Women', why: 'Original Broadway cast, 2005.' },
      { t: 'Janet Van De Graaff', show: 'The Drowsy Chaperone', why: 'Original Broadway cast, 2006.' },
      { t: 'Inga', show: 'Young Frankenstein', why: 'Original Broadway cast, 2007.' } ] },
    'green-skin': { round: 'characters', family: 'Physical differences', name: 'Green characters', members: [
      { t: 'Elphaba', show: 'Wicked', why: 'Born green.' },
      { t: 'Fiona', show: 'Shrek the Musical', why: 'An ogre after sunset (and at the end).' },
      { t: 'Shrek', show: 'Shrek the Musical', why: 'An ogre.' },
      { t: 'Audrey II', show: 'Little Shop of Horrors', why: 'A plant.' } ] },

    // ---------- 2026-12-02 Colleen's idea: lost their mother (ONE group on standard boards, not a special puzzle) ----------
    // Counts a mother who dies before OR during the show (so Johanna and Jack count). Sources in categories.md.
    'lost-mother': { round: 'characters', family: 'Parents and family', name: 'Their mother has died', members: [
      { t: 'Lydia', show: 'Beetlejuice', why: 'She is grieving her mother; she sings "Dead Mom".' },
      { t: 'Cosette', show: 'Les Misérables', why: 'Her mother, Fantine, dies in Act 1.' },
      { t: 'Ariel', show: 'The Little Mermaid', why: 'On Broadway, King Triton sings "If Only", wishing her late mother were there to guide her.' },
      { t: 'Elphaba', show: 'Wicked', why: 'Her mother died giving birth to Nessarose.' },
      { t: 'Nessarose', show: 'Wicked', why: 'Their mother died giving birth to her.' },
      { t: 'Cinderella', show: 'Into the Woods', why: 'She asks for help at her mother\'s grave.' },
      { t: 'Jack', show: 'Into the Woods', why: 'His mother is killed in Act 2.' },
      { t: 'Anna', show: 'Frozen', why: 'Her parents are lost at sea.' },
      { t: 'Elsa', show: 'Frozen', why: 'Her parents are lost at sea.' },
      { t: 'Aladdin', show: 'Aladdin', why: 'He sings "Proud of Your Boy" to his late mother.' },
      { t: 'Alexander Hamilton', show: 'Hamilton', why: 'His mother dies of fever in the opening number.' },
      { t: 'Mary Lennox', show: 'The Secret Garden', why: 'Cholera kills both her parents.' },
      { t: 'Colin', show: 'The Secret Garden', why: 'His mother, Lily, died when he was born.' },
      { t: 'Billy', show: 'Billy Elliot', why: 'His mum died; her letter is read in "The Letter".' },
      { t: 'Miss Honey', show: 'Matilda', why: 'Her mother, the Acrobat, died.' },
      { t: 'Anya', show: 'Anastasia', why: 'Her family was killed.' },
      { t: 'Usnavi', show: 'In the Heights', why: 'His parents died; Abuela Claudia raised him.' },
      { t: 'Ponyboy', show: 'The Outsiders', why: 'His parents died in a car crash.' },
      { t: 'Sodapop', show: 'The Outsiders', why: 'His parents died in a car crash.' },
      { t: 'Darry', show: 'The Outsiders', why: 'His parents died in a car crash.' },
      { t: 'Oliver', show: 'Oliver!', why: 'His mother died giving birth to him.' },
      { t: 'Kim', show: 'Miss Saigon', why: 'Her parents were killed in the war.' },
      { t: 'Liesl', show: 'The Sound of Music', why: 'The Captain is a widower.' },
      { t: 'Annie', show: 'Annie', why: 'She learns her parents died long ago.' },
      { t: 'Johanna', show: 'Sweeney Todd', why: 'Her mother, the Beggar Woman, is killed in the show.' },
      { t: 'Tarzan', show: 'Tarzan', why: 'His parents are killed by a leopard when he is a baby.' } ] },
    'show-footloose': { round: 'characters', family: 'Same-show characters', name: 'Characters in Footloose', members: [
      { t: 'Ren', show: 'Footloose', why: 'Ren McCormack, the new kid from Chicago.' },
      { t: 'Willard', show: 'Footloose', why: 'Willard Hewitt, who learns to dance.' },
      { t: 'Rusty', show: 'Footloose', why: 'Ariel\'s friend; "Let\'s Hear It for the Boy".' },
      { t: 'Ariel', show: 'Footloose', why: 'Ariel Moore, the minister\'s daughter.' },
      { t: 'Chuck', show: 'Footloose', why: 'Chuck Cranston, Ariel\'s bad-news boyfriend.' },
      { t: 'Wendy Jo', show: 'Footloose', why: 'One of Ariel\'s friends.' },
      { t: 'Urleen', show: 'Footloose', why: 'One of Ariel\'s friends.' },
      { t: 'Reverend Moore', show: 'Footloose', why: 'Shaw Moore, Ariel\'s father.' },
      { t: 'Vi', show: 'Footloose', why: 'Vi Moore, Ariel\'s mother.' },
      { t: 'Ethel', show: 'Footloose', why: 'Ethel McCormack, Ren\'s mother.' } ] },

    // ---------- HOW THEY DIED (special) ----------
    'died-shot': { round: 'characters', family: 'Deaths', name: 'Shot', members: [
      { t: 'Tony', show: 'West Side Story', why: 'Shot by Chino.' },
      { t: 'Éponine', show: 'Les Misérables', why: 'Shot at the barricade.' },
      { t: 'Alexander Hamilton', show: 'Hamilton', why: 'Shot by Burr in their duel.' },
      { t: 'Philip Hamilton', show: 'Hamilton', why: 'Shot in a duel with George Eacker.' },
      { t: 'Enjolras', show: 'Les Misérables', why: 'Shot at the barricade.' },
      { t: 'Gavroche', show: 'Les Misérables', why: 'Shot at the barricade.' },
      // Colleen 2026-12-05: "Add the missing members to the Shot group" (every character the show data has shot and killed)
      { t: 'Grantaire', show: 'Les Misérables', why: 'Shot at the barricade, beside Enjolras.' },
      { t: 'Combeferre', show: 'Les Misérables', why: 'Shot at the barricade.' },
      { t: 'Courfeyrac', show: 'Les Misérables', why: 'Shot at the barricade.' },
      { t: 'Joly', show: 'Les Misérables', why: 'Shot at the barricade.' },
      { t: 'Fred Casely', show: 'Chicago', why: 'Shot by Roxie Hart in the first scene.' },
      { t: 'Bill Sikes', show: 'Oliver!', why: 'Shot by the police after he kills Nancy.' },
      { t: 'Coalhouse Walker Jr.', show: 'Ragtime', why: 'Shot by the police as he walks out of the library.' },
      { t: 'Uncle Ben', show: 'Spider-Man: Turn Off the Dark', why: 'Shot by a thief.' },
      { t: 'Dallas Winston', show: 'The Outsiders', why: 'Shot by the police after he robs a store.' },
      { t: 'Thuy', show: 'Miss Saigon', why: 'Shot by Kim to protect her son.' },
      { t: 'James Garfield', show: 'Assassins', why: 'Shot by Charles Guiteau in 1881; he died weeks later.' },
      { t: 'Hannah Campbell', show: 'Allegiance', why: 'Shot by accident during a scuffle in the camp.' },
      { t: 'Kerchak', show: 'Tarzan', why: 'Shot by Clayton.' } ] },
    'died-blade': { round: 'characters', family: 'Deaths', name: 'Killed with a blade', members: [
      { t: 'Riff', show: 'West Side Story', why: 'Stabbed by Bernardo in the rumble.' },
      { t: 'Bernardo', show: 'West Side Story', why: 'Stabbed by Tony in the rumble.' },
      { t: 'Judge Turpin', show: 'Sweeney Todd', why: 'Throat cut with Sweeney\'s razor.' },
      { t: 'Pirelli', show: 'Sweeney Todd', why: 'Throat cut by Sweeney.' },
      { t: 'Billy Bigelow', show: 'Carousel', why: 'Stabs himself with his own knife rather than be caught after the failed robbery.', mature: true, note: 'suicide' } ] },
    'died-illness': { round: 'characters', family: 'Deaths', name: 'Died of an illness', members: [
      { t: 'Fantine', show: 'Les Misérables', why: 'Dies of illness in Act 1.' },
      { t: 'Angel', show: 'Rent', why: 'Dies of an AIDS-related illness.' },
      { t: 'Eva Perón', show: 'Evita', why: 'Dies of cancer.' } ] },
    'died-eaten': { round: 'characters', family: 'Deaths', name: 'Eaten by Audrey II', members: [
      { t: 'Mushnik', show: 'Little Shop of Horrors', why: 'Seymour leads him into the plant.' },
      { t: 'Audrey', show: 'Little Shop of Horrors', why: 'Dying, she asks Seymour to feed her to the plant.' },
      { t: 'Seymour', show: 'Little Shop of Horrors', why: 'Goes into the plant to kill it, and loses.' },
      { t: 'Orin', show: 'Little Shop of Horrors', why: 'Dies from his laughing gas; Seymour feeds the body to the plant.' } ] },
    'show-west-side-story': { round: 'characters', family: 'Same-show characters', name: 'Characters in West Side Story', members: [
      { t: 'Tony', show: 'West Side Story', why: '' }, { t: 'Riff', show: 'West Side Story', why: '' },
      { t: 'Bernardo', show: 'West Side Story', why: '' }, { t: 'Maria', show: 'West Side Story', why: '' },
      { t: 'Anita', show: 'West Side Story', why: '' }, { t: 'Chino', show: 'West Side Story', why: '' } ] },
    'show-les-mis': { round: 'characters', family: 'Same-show characters', name: 'Characters in Les Misérables', members: [
      { t: 'Fantine', show: 'Les Misérables', why: '' }, { t: 'Éponine', show: 'Les Misérables', why: '' },
      { t: 'Jean Valjean', show: 'Les Misérables', why: '' }, { t: 'Javert', show: 'Les Misérables', why: '' },
      { t: 'Enjolras', show: 'Les Misérables', why: '' }, { t: 'Cosette', show: 'Les Misérables', why: '' } ] },

    // ---------- BUNDLES (gen/apply-bundles.js, 2026-12-05) ----------
    'jailed': { round: 'characters', family: 'Plot events', name: 'Arrested or jailed', members: [
      { t: 'Jean Valjean', show: 'Les Misérables', why: 'Prisoner 24601: nineteen years for stealing a loaf of bread.' },
      { t: 'Joseph', show: 'Joseph and the Amazing Technicolor Dreamcoat', why: 'Thrown in jail after Mrs. Potiphar’s lies.' },
      { t: 'Butler', show: 'Joseph and the Amazing Technicolor Dreamcoat', why: 'Shares Joseph’s cell; Joseph predicts he’ll be freed.' },
      { t: 'Baker', show: 'Joseph and the Amazing Technicolor Dreamcoat', why: 'Shares Joseph’s cell; Joseph predicts he’ll be executed.' },
      { t: 'Leo Frank', show: 'Parade', why: 'Wrongly convicted of Mary Phagan’s murder and held in prison.' },
      { t: 'Frank Abagnale Jr.', show: 'Catch Me If You Can', why: 'Caught by the FBI and sent to prison.' },
      { t: 'Roxie Hart', show: 'Chicago', why: 'Jailed for shooting Fred Casely.' },
      { t: 'Velma Kelly', show: 'Chicago', why: 'Waits in the Cook County Jail for her murder trial.' },
      { t: 'Hunyak', show: 'Chicago', why: 'One of the jailed murderesses of "Cell Block Tango".' },
      { t: 'Liz', show: 'Chicago', why: 'One of the jailed murderesses of "Cell Block Tango".' },
      { t: 'Annie', show: 'Chicago', why: 'One of the jailed murderesses of "Cell Block Tango".' },
      { t: 'June', show: 'Chicago', why: 'One of the jailed murderesses of "Cell Block Tango".' },
      { t: 'Mona', show: 'Chicago', why: 'One of the jailed murderesses of "Cell Block Tango".' },
      { t: 'Max Bialystock', show: 'The Producers', why: 'Sent to prison for the Springtime for Hitler swindle.' },
      { t: 'Leo Bloom', show: 'The Producers', why: 'Joins Max in prison.' },
      { t: 'Tracy Turnblad', show: 'Hairspray', why: 'Arrested after the protest at the TV station.' },
      { t: 'Sweeney Todd', show: 'Sweeney Todd', why: 'As Benjamin Barker, sent to a prison colony on a false charge.' },
      { t: 'Perchik', show: 'Fiddler on the Roof', why: 'Arrested in Kiev and sent to Siberia.' },
      { t: 'Nick Arnstein', show: 'Funny Girl', why: 'Goes to prison for bond theft.' },
      { t: 'Tatsuo Kimura', show: 'Allegiance', why: 'Refuses the loyalty questionnaire and is sent to prison.' },
      { t: 'Miguel de Cervantes', show: 'Man of La Mancha', why: 'Tells his story in a prison, waiting for the Inquisition.' },
      { t: 'Sofia', show: 'The Color Purple', why: 'Jailed for years after hitting back at the mayor.' },
      { t: 'Alice Paul', show: 'Suffs', why: 'Jailed for picketing the White House; goes on a hunger strike.' },
      { t: 'Brooke Wyndham', show: 'Legally Blonde', why: 'Jailed, accused of killing her husband.' } ] },
    'escaped': { round: 'characters', family: 'Plot events', name: 'Escape or are freed from captivity', members: [
      { t: 'Sweeney Todd', show: 'Sweeney Todd', why: 'Escapes the prison colony and sails back to London.' },
      { t: 'Johanna', show: 'Sweeney Todd', why: 'Rescued from Fogg’s asylum.' },
      { t: 'Princess Fiona', show: 'Shrek the Musical', why: 'Rescued from the dragon’s tower by Shrek.' },
      { t: 'Tracy Turnblad', show: 'Hairspray', why: 'Link breaks her out of jail.' },
      { t: 'Aladdin', show: 'Aladdin', why: 'Gets out of the Cave of Wonders with the Genie’s help.' },
      { t: 'Annie', show: 'Annie', why: 'Sneaks out of the orphanage in a laundry cart.' },
      { t: 'Jim', show: 'Big River', why: 'Escapes slavery; Huck and Tom free him from the Phelps farm.' },
      { t: 'Mae Tuck', show: 'Tuck Everlasting', why: 'Winnie and the Tucks break her out of jail.' } ] },
    'street-kids': { round: 'characters', family: 'Plot events', name: 'Street kids', members: [
      { t: 'Aladdin', show: 'Aladdin', why: 'A "street rat" who steals to eat in Agrabah.' },
      { t: 'Gavroche', show: 'Les Misérables', why: 'Lives by his wits on the streets of Paris.' },
      { t: 'The Artful Dodger', show: 'Oliver!', why: 'A London street boy who picks pockets for Fagin.' },
      { t: 'Oliver Twist', show: 'Oliver!', why: 'Runs away and ends up on the streets of London.' },
      { t: 'Jack Kelly', show: 'Newsies', why: 'A newsboy who sleeps on the rooftops of New York.' },
      { t: 'Crutchie', show: 'Newsies', why: 'A newsboy who lives on the streets with Jack.' },
      { t: 'Dmitry', show: 'Anastasia', why: 'Grew up alone on the streets of St. Petersburg.' } ] },
    'ran-away': { round: 'characters', family: 'Plot events', name: 'Run away from home', members: [
      { t: 'Huckleberry Finn', show: 'Big River', why: 'Fakes his own death to get away from Pap and heads down the river.' },
      { t: 'Simba', show: 'The Lion King', why: 'Runs away from the Pride Lands after Mufasa dies.' },
      { t: 'Ariel', show: 'The Little Mermaid', why: 'Leaves the sea without telling her father, to win Eric.' },
      { t: 'Peter Pan', show: 'Peter Pan', why: 'Ran away the day he was born, so he’d never grow up.' },
      { t: 'Ponyboy Curtis', show: 'The Outsiders', why: 'Runs off with Johnny after the fight in the park.' },
      { t: 'Johnny Cade', show: 'The Outsiders', why: 'Runs off with Ponyboy after he kills Bob.' },
      { t: 'Jim', show: 'Big River', why: 'Runs away from Miss Watson rather than be sold.' },
      { t: 'Jasmine', show: 'Aladdin', why: 'Sneaks out of the palace to see Agrabah for herself.' } ] },
    'pregnant': { round: 'characters', family: 'Plot events', name: 'Pregnant during the story', members: [
      { t: 'Jenna Hunterson', show: 'Waitress', why: 'Finds out she’s pregnant at the start, and has her baby at the end.' },
      { t: 'Wendla Bergmann', show: 'Spring Awakening', why: 'Becomes pregnant, and dies from the abortion her mother arranges.' },
      { t: 'The Baker\'s Wife', show: 'Into the Woods', why: 'Has a baby after the curse is broken.' },
      { t: 'Eliza Hamilton', show: 'Hamilton', why: 'Tells Alexander she’s pregnant in "That Would Be Enough".' },
      { t: 'Sally Bowles', show: 'Cabaret', why: 'Becomes pregnant in Berlin.' },
      { t: 'Celie', show: 'The Color Purple', why: 'Pregnant at the very start, by Pa.' },
      { t: 'Julie Jordan', show: 'Carousel', why: 'Tells Billy she’s expecting, which leads to his "Soliloquy".' },
      { t: 'Carole King', show: 'Beautiful: The Carole King Musical', why: 'Pregnant at sixteen, so she and Gerry marry.' },
      { t: 'Josephine Bloom', show: 'Big Fish', why: 'Expecting Will’s baby all through the story.' } ] },
    'affair': { round: 'characters', family: 'Plot events', name: 'In a love affair that breaks a promise', members: [
      { t: 'Alexander Hamilton', show: 'Hamilton', why: 'His affair with Maria Reynolds becomes a public scandal.' },
      { t: 'Maria Reynolds', show: 'Hamilton', why: 'Has an affair with Hamilton while her husband blackmails him.' },
      { t: 'Jenna Hunterson', show: 'Waitress', why: 'Married to Earl, falls for her doctor.' },
      { t: 'Dr. Jim Pomatter', show: 'Waitress', why: 'Married, and has an affair with his patient Jenna.' },
      { t: 'Guenevere', show: 'Camelot', why: 'Arthur’s queen, in love with Lancelot.' },
      { t: 'Lancelot', show: 'Camelot', why: 'Arthur’s best knight, in love with his queen.' },
      { t: 'Roxie Hart', show: 'Chicago', why: 'Cheats on Amos with Fred Casely.' },
      { t: 'Fred Casely', show: 'Chicago', why: 'Roxie’s lover, until she shoots him.' },
      { t: 'Anatole', show: 'Natasha, Pierre & the Great Comet of 1812', why: 'Secretly married, and tries to run away with Natasha.' },
      { t: 'The Baker\'s Wife', show: 'Into the Woods', why: 'Married, and has a moment in the woods with Cinderella’s Prince.' },
      { t: 'Cinderella\'s Prince', show: 'Into the Woods', why: 'Married to Cinderella, and seduces the Baker’s Wife.' },
      { t: 'Becky', show: 'Waitress', why: 'Married, and has an affair with Cal.' },
      { t: 'Cal', show: 'Waitress', why: 'Married, and has an affair with Becky.' },
      { t: 'Shug Avery', show: 'The Color Purple', why: 'Carries on with Mister, Celie’s husband, and later with Celie.' },
      { t: 'Desirée Armfeldt', show: 'A Little Night Music', why: 'Count Carl-Magnus’s mistress.' },
      { t: 'Count Carl-Magnus Malcolm', show: 'A Little Night Music', why: 'Married to Charlotte, and keeps Desirée as his mistress.' } ] },
    'cursed': { round: 'characters', family: 'Plot events', name: 'Cursed or under a spell', members: [
      { t: 'The Beast', show: 'Beauty and the Beast', why: 'The Enchantress turns him into a beast.' },
      { t: 'Lumière', show: 'Beauty and the Beast', why: 'The Enchantress’s spell turns him into a candelabra.' },
      { t: 'Cogsworth', show: 'Beauty and the Beast', why: 'The Enchantress’s spell turns him into a clock.' },
      { t: 'Mrs. Potts', show: 'Beauty and the Beast', why: 'The Enchantress’s spell turns her into a teapot.' },
      { t: 'Chip', show: 'Beauty and the Beast', why: 'The Enchantress’s spell turns him into a teacup.' },
      { t: 'Babette', show: 'Beauty and the Beast', why: 'The Enchantress’s spell turns her into a feather duster.' },
      { t: 'Madame de la Grande Bouche', show: 'Beauty and the Beast', why: 'The Enchantress’s spell turns her into a wardrobe.' },
      { t: 'Princess Fiona', show: 'Shrek the Musical', why: 'A spell makes her an ogre by night.' },
      { t: 'King Sextimus', show: 'Once Upon a Mattress', why: 'Can’t speak until "the mouse devours the hawk".' },
      { t: 'The Witch', show: 'Into the Woods', why: 'Her mother cursed her with ugliness.' },
      { t: 'Boq', show: 'Wicked', why: 'Elphaba’s spell turns him into the Tin Man.' },
      { t: 'Fiyero', show: 'Wicked', why: 'Elphaba’s spell turns him into the Scarecrow.' } ] },
    'bullied': { round: 'characters', family: 'Plot events', name: 'Bullied', members: [
      { t: 'Carrie White', show: 'Carrie', why: 'Tormented by her classmates, all the way to prom night.' },
      { t: 'Jeremy', show: 'Be More Chill', why: 'A loser at his school until the SQUIP takes over.' },
      { t: 'Elphaba', show: 'Wicked', why: 'Mocked at Shiz for her green skin.' },
      { t: 'Quasimodo', show: 'The Hunchback of Notre Dame', why: 'Crowned King of Fools and then pelted by the crowd.' },
      { t: 'Martha Dunnstock', show: 'Heathers', why: 'Picked on and called "Martha Dumptruck".' } ] },
    'fired': { round: 'characters', family: 'Plot events', name: 'Fired from a job', levels: ['medium','hard'], members: [
      { t: 'Fantine', show: 'Les Misérables', why: 'Thrown out of the factory when the other workers find out about Cosette.' },
      { t: 'Effie Melody White', show: 'Dreamgirls', why: 'Pushed out of the Dreams and replaced.' },
      { t: 'Dewey Finn', show: 'School of Rock', why: 'Kicked out of his band, No Vacancy.' },
      { t: 'Billy Bigelow', show: 'Carousel', why: 'Mrs. Mullin fires him from the carousel.' },
      { t: 'Daniel Hillard', show: 'Mrs. Doubtfire', why: 'Fired from his voice-acting job at the start.' },
      { t: 'George Banks', show: 'Mary Poppins', why: 'Dismissed by the bank over a loan decision, then brought back and made a partner.' } ] },
    'business-owners': { round: 'characters', family: 'Jobs', name: 'Business owners', members: [
      { t: 'Mr. Mushnik', show: 'Little Shop of Horrors', why: 'Owns Mushnik’s Skid Row Florists.' },
      { t: 'Willy Wonka', show: 'Charlie and the Chocolate Factory', why: 'Owns the chocolate factory.' },
      { t: 'Charlie Price', show: 'Kinky Boots', why: 'Takes over his father’s shoe factory, Price & Son.' },
      { t: 'Usnavi de la Vega', show: 'In the Heights', why: 'Runs the corner bodega.' },
      { t: 'Kevin Rosario', show: 'In the Heights', why: 'Owns Rosario’s Car Service.' },
      { t: 'Daniela', show: 'In the Heights', why: 'Owns the neighborhood salon.' },
      { t: 'Horace Vandergelder', show: 'Hello, Dolly!', why: 'Owns a hay and feed store in Yonkers.' },
      { t: 'Joe', show: 'Waitress', why: 'Owns the diner where Jenna works.' },
      { t: 'Mrs. Lovett', show: 'Sweeney Todd', why: 'Runs the pie shop on Fleet Street.' },
      { t: 'Joseph Pulitzer', show: 'Newsies', why: 'Owns the New York World.' },
      { t: 'Mr. Krabs', show: 'SpongeBob SquarePants', why: 'Owns the Krusty Krab.' },
      { t: 'Irene Molloy', show: 'Hello, Dolly!', why: 'Owns a hat shop in New York.' },
      { t: 'Harold Zidler', show: 'Moulin Rouge!', why: 'Owns the Moulin Rouge.' },
      { t: 'Georges', show: 'La Cage aux Folles', why: 'Owns La Cage aux Folles, the nightclub.' },
      { t: 'Donna Sheridan', show: 'Mamma Mia!', why: 'Owns and runs a small hotel on a Greek island.' },
      { t: 'Thénardier', show: 'Les Misérables', why: 'Runs the inn at Montfermeil with his wife.' },
      { t: 'Madame Thénardier', show: 'Les Misérables', why: 'Runs the inn at Montfermeil with her husband.' },
      { t: 'Mrs. Mullin', show: 'Carousel', why: 'Owns the carousel.' },
      { t: 'Amos Calloway', show: 'Big Fish', why: 'Owns the circus.' },
      { t: 'Motormouth Maybelle', show: 'Hairspray', why: 'Owns a record shop.' },
      { t: 'Wilbur Turnblad', show: 'Hairspray', why: 'Owns the Har-De-Har Hut joke shop.' } ] },
    'restaurant': { round: 'characters', family: 'Jobs', name: 'Work in a restaurant or diner', members: [
      { t: 'Jenna Hunterson', show: 'Waitress', why: 'Bakes the pies at Joe’s diner.' },
      { t: 'Becky', show: 'Waitress', why: 'A waitress at the diner.' },
      { t: 'Dawn', show: 'Waitress', why: 'A waitress at the diner.' },
      { t: 'Cal', show: 'Waitress', why: 'Manages the diner.' },
      { t: 'Mrs. Lovett', show: 'Sweeney Todd', why: 'Bakes and sells meat pies.' },
      { t: 'Tobias Ragg', show: 'Sweeney Todd', why: 'Works in Mrs. Lovett’s pie shop.' },
      { t: 'SpongeBob', show: 'SpongeBob SquarePants', why: 'Fry cook at the Krusty Krab.' },
      { t: 'Squidward', show: 'SpongeBob SquarePants', why: 'Cashier at the Krusty Krab.' },
      { t: 'Mr. Krabs', show: 'SpongeBob SquarePants', why: 'Runs the Krusty Krab himself.' } ] },
    'scientists': { round: 'characters', family: 'Jobs', name: 'Scientists and inventors', members: [
      { t: 'Doc Brown', show: 'Back to the Future', why: 'Invents the time machine.' },
      { t: 'Dr. Henry Jekyll', show: 'Jekyll & Hyde', why: 'Tests his own formula on himself.' },
      { t: 'Frederick Frankenstein', show: 'Young Frankenstein', why: 'Brings the Monster to life in his grandfather’s lab.' },
      { t: 'Maurice', show: 'Beauty and the Beast', why: 'Belle’s father, an inventor.' },
      { t: 'Frank \'N\' Furter', show: 'The Rocky Horror Show', why: 'Builds Rocky in his laboratory.' },
      { t: 'Green Goblin', show: 'Spider-Man: Turn Off the Dark', why: 'Norman Osborn, a scientist who experiments on himself.' },
      { t: 'Dr. Everett Scott', show: 'The Rocky Horror Show', why: 'A rocket scientist, Brad’s old teacher.' },
      { t: 'Professor Porter', show: 'Tarzan', why: 'Comes to Africa to study the gorillas.' },
      { t: 'Willy Wonka', show: 'Charlie and the Chocolate Factory', why: 'Invents new candy, like the Everlasting Gobstopper.' } ] },
    'politicians': { round: 'characters', family: 'Jobs', name: 'Politicians', members: [
      { t: 'Alexander Hamilton', show: 'Hamilton', why: 'The first Secretary of the Treasury.' },
      { t: 'Aaron Burr', show: 'Hamilton', why: 'A senator, and later Vice President.' },
      { t: 'Thomas Jefferson', show: 'Hamilton', why: 'Secretary of State, then President.' },
      { t: 'George Washington', show: 'Hamilton', why: 'The first President.' },
      { t: 'James Madison', show: 'Hamilton', why: 'A congressman, and Jefferson’s ally.' },
      { t: 'Juan Perón', show: 'Evita', why: 'President of Argentina.' },
      { t: 'Eva Perón', show: 'Evita', why: 'Argentina’s First Lady, a political power in her own right.' },
      { t: 'Franklin D. Roosevelt', show: 'Annie', why: 'The President, who meets Annie.' },
      { t: 'Theodore Roosevelt', show: 'Newsies', why: 'Governor of New York, who helps the newsies.' },
      { t: 'Woodrow Wilson', show: 'Suffs', why: 'The President the suffragists picket.' },
      { t: 'Mayor George Shinn', show: 'The Music Man', why: 'River City’s mayor.' },
      { t: 'Claude', show: 'Come From Away', why: 'The mayor of Gander.' },
      { t: 'Senator Fipp', show: 'Urinetown', why: 'A senator Cladwell pays to keep the toilets private.' },
      { t: 'Governor John Slaton', show: 'Parade', why: 'Governor of Georgia, who reopens Leo Frank’s case.' } ] },
    'clothes-makers': { round: 'characters', family: 'Jobs', name: 'Make clothes, shoes or hats', members: [
      { t: 'Hercules Mulligan', show: 'Hamilton', why: 'A tailor’s apprentice, and later a tailor (and spy).' },
      { t: 'Motel Kamzoil', show: 'Fiddler on the Roof', why: 'The village tailor, who saves up for a sewing machine.' },
      { t: 'Lola', show: 'Kinky Boots', why: 'Designs the thigh-high boots.' },
      { t: 'Charlie Price', show: 'Kinky Boots', why: 'Runs a shoe factory.' },
      { t: 'Lauren', show: 'Kinky Boots', why: 'Makes shoes on the factory floor.' },
      { t: 'Irene Molloy', show: 'Hello, Dolly!', why: 'A milliner: she makes hats.' },
      { t: 'Minnie Fay', show: 'Hello, Dolly!', why: 'Works in Irene’s hat shop.' } ] },
    'newspaper': { round: 'characters', family: 'Jobs', name: 'Work for a newspaper', members: [
      { t: 'Katherine Plumber', show: 'Newsies', why: 'A reporter who writes up the newsboys’ strike.' },
      { t: 'Joseph Pulitzer', show: 'Newsies', why: 'Publishes the New York World.' },
      { t: 'Jack Kelly', show: 'Newsies', why: 'Sells Pulitzer’s papers on the street.' },
      { t: 'Crutchie', show: 'Newsies', why: 'Sells Pulitzer’s papers on the street.' },
      { t: 'Davey Jacobs', show: 'Newsies', why: 'Sells Pulitzer’s papers on the street.' },
      { t: 'J. Jonah Jameson', show: 'Spider-Man: Turn Off the Dark', why: 'Runs the Daily Bugle.' },
      { t: 'Spider-Man', show: 'Spider-Man: Turn Off the Dark', why: 'Takes photos for the Daily Bugle.' },
      { t: 'Mary Sunshine', show: 'Chicago', why: 'The reporter covering the murder trials.' },
      { t: 'Ida B. Wells', show: 'Suffs', why: 'A journalist who writes against lynching.' } ] },
    'nightclub': { round: 'characters', family: 'Jobs', name: 'Work at a nightclub or cabaret', members: [
      { t: 'Sally Bowles', show: 'Cabaret', why: 'Sings at the Kit Kat Klub.' },
      { t: 'The Emcee', show: 'Cabaret', why: 'Hosts the show at the Kit Kat Klub.' },
      { t: 'Satine', show: 'Moulin Rouge!', why: 'The star of the Moulin Rouge.' },
      { t: 'Harold Zidler', show: 'Moulin Rouge!', why: 'Owns and hosts the Moulin Rouge.' },
      { t: 'Lola', show: 'Kinky Boots', why: 'Performs at a London drag club.' },
      { t: 'Albin', show: 'La Cage aux Folles', why: 'Stars at La Cage aux Folles as Zaza.' },
      { t: 'Georges', show: 'La Cage aux Folles', why: 'Owns and hosts La Cage aux Folles.' },
      { t: 'Mimi Marquez', show: 'Rent', why: 'Dances at the Cat Scratch Club.' },
      { t: 'Felicia Farrell', show: 'Memphis', why: 'Sings at her brother’s club on Beale Street.' },
      { t: 'Delray', show: 'Memphis', why: 'Owns the club on Beale Street.' } ] },
    'gamblers': { round: 'characters', family: 'Jobs', name: 'Gamblers and bettors', members: [
      { t: 'Sky Masterson', show: 'Guys and Dolls', why: 'Bets on anything, including whether Sarah will go to Havana.' },
      { t: 'Nathan Detroit', show: 'Guys and Dolls', why: 'Runs the oldest established permanent floating crap game in New York.' },
      { t: 'Big Jule', show: 'Guys and Dolls', why: 'A gangster from Chicago who plays with loaded dice.' },
      { t: 'Nicely-Nicely Johnson', show: 'Guys and Dolls', why: 'A horseplayer and regular at Nathan’s crap game.' },
      { t: 'Benny Southstreet', show: 'Guys and Dolls', why: 'A gambler at Nathan’s crap game.' },
      { t: 'Harry the Horse', show: 'Guys and Dolls', why: 'A gambler at Nathan’s crap game.' },
      { t: 'Nick Arnstein', show: 'Funny Girl', why: 'A professional gambler.' },
      { t: 'Henry Higgins', show: 'My Fair Lady', why: 'Bets Pickering he can pass Eliza off as a duchess.' },
      { t: 'Colonel Pickering', show: 'My Fair Lady', why: 'Takes Higgins’s bet about Eliza.' },
      { t: 'Tommy DeVito', show: 'Jersey Boys', why: 'His gambling debts nearly sink the group.' } ] },
    'rich': { round: 'characters', family: 'Jobs', name: 'Rich', members: [
      { t: 'Oliver Warbucks', show: 'Annie', why: 'A billionaire who takes Annie in for Christmas.' },
      { t: 'Willy Wonka', show: 'Charlie and the Chocolate Factory', why: 'The world’s most famous chocolate maker.' },
      { t: 'Horace Vandergelder', show: 'Hello, Dolly!', why: 'Yonkers’s "well-known half-a-millionaire".' },
      { t: 'Joseph Pulitzer', show: 'Newsies', why: 'A newspaper tycoon.' },
      { t: 'Muzzy Van Hossmere', show: 'Thoroughly Modern Millie', why: 'A wealthy singer and widow.' },
      { t: 'Jimmy Smith', show: 'Thoroughly Modern Millie', why: 'Turns out to be a secret millionaire.' },
      { t: 'J. P. Morgan', show: 'Ragtime', why: 'The banker, one of the richest men in the world.' },
      { t: 'Mrs. Tottendale', show: 'The Drowsy Chaperone', why: 'The wealthy hostess of the wedding.' } ] },
    'mistreated': { round: 'characters', family: 'Parents and family', name: 'Mistreated by a parent or guardian', members: [
      { t: 'Cinderella', show: 'Into the Woods', why: 'Her stepmother and stepsisters treat her like a servant.' },
      { t: 'Ella', show: 'Rodgers + Hammerstein\'s Cinderella', why: 'Her stepmother makes her do all the housework.' },
      { t: 'Matilda Wormwood', show: 'Matilda', why: 'Her parents call her a liar and a "nasty little thing".' },
      { t: 'Carrie White', show: 'Carrie', why: 'Her mother locks her in a closet to pray.' },
      { t: 'Rapunzel', show: 'Into the Woods', why: 'The Witch locks her in a tower.' },
      { t: 'Quasimodo', show: 'The Hunchback of Notre Dame', why: 'Frollo keeps him hidden in the bell tower.' },
      { t: 'Annie', show: 'Annie', why: 'Miss Hannigan makes the orphans scrub the floors.' },
      { t: 'Little Cosette', show: 'Les Misérables', why: 'The Thénardiers work her like a servant.' },
      { t: 'Celie', show: 'The Color Purple', why: 'Pa abuses her, then gives her away to Mister.' },
      { t: 'Johanna', show: 'Sweeney Todd', why: 'Judge Turpin, her guardian, keeps her locked up and plans to marry her.' },
      { t: 'Oliver Twist', show: 'Oliver!', why: 'Starved in the workhouse and sold off by Mr. Bumble.' },
      { t: 'Huckleberry Finn', show: 'Big River', why: 'Pap beats him and locks him in a cabin.' },
      { t: 'Miss Honey', show: 'Matilda', why: 'Raised by her aunt, the Trunchbull, who mistreated her.' } ] },
    'sibling-died': { round: 'characters', family: 'Parents and family', name: 'Their brother or sister has died', levels: ['medium','hard'], members: [
      { t: 'Zoe Murphy', show: 'Dear Evan Hansen', why: 'Her brother Connor dies by suicide.' },
      { t: 'Elphaba', show: 'Wicked', why: 'Her sister Nessarose is killed when the house falls.' },
      { t: 'Natalie Goodman', show: 'Next to Normal', why: 'Her brother Gabe died as a baby.' },
      { t: 'Jo March', show: 'Little Women', why: 'Her sister Beth dies.' },
      { t: 'Meg March', show: 'Little Women', why: 'Her sister Beth dies.' },
      { t: 'Amy March', show: 'Little Women', why: 'Her sister Beth dies.' },
      { t: 'Scar', show: 'The Lion King', why: 'His brother Mufasa dies: Scar kills him.' },
      { t: 'Anya', show: 'Anastasia', why: 'Her brother and sisters are killed with the rest of the Romanovs.' },
      { t: 'Velma Kelly', show: 'Chicago', why: 'Kills her sister Veronica (and her husband).' } ] },
    'child-died': { round: 'characters', family: 'Parents and family', name: 'Their child dies', levels: ['medium','hard'], members: [
      { t: 'Diana Goodman', show: 'Next to Normal', why: 'Her son Gabe died as a baby.' },
      { t: 'Dan Goodman', show: 'Next to Normal', why: 'His son Gabe died as a baby.' },
      { t: 'Alexander Hamilton', show: 'Hamilton', why: 'His son Philip is killed in a duel.' },
      { t: 'Eliza Hamilton', show: 'Hamilton', why: 'Her son Philip is killed in a duel.' },
      { t: 'Cynthia Murphy', show: 'Dear Evan Hansen', why: 'Her son Connor dies by suicide.' },
      { t: 'Larry Murphy', show: 'Dear Evan Hansen', why: 'His son Connor dies by suicide.' },
      { t: 'Marmee', show: 'Little Women', why: 'Her daughter Beth dies.' },
      { t: 'The Witch', show: 'Into the Woods', why: 'Rapunzel, the daughter she raised, is killed by the Giant.' },
      { t: 'Kala', show: 'Tarzan', why: 'Her own baby is killed by the leopard before she finds Tarzan.' },
      { t: 'Kerchak', show: 'Tarzan', why: 'His own baby is killed by the leopard.' },
      { t: 'Mrs. Phagan', show: 'Parade', why: 'Her daughter Mary is murdered.' } ] },
    'widowed': { round: 'characters', family: 'Parents and family', name: 'Widowed', members: [
      { t: 'Captain Georg von Trapp', show: 'The Sound of Music', why: 'His first wife died before the story.' },
      { t: 'Anna Leonowens', show: 'The King and I', why: 'Her husband Tom died before she came to Siam.' },
      { t: 'Dolly Gallagher Levi', show: 'Hello, Dolly!', why: 'Talks to her late husband, Ephraim.' },
      { t: 'Mrs. Lovett', show: 'Sweeney Todd', why: 'Her husband Albert died before the story.' },
      { t: 'Mrs. Paroo', show: 'The Music Man', why: 'Marian’s widowed mother.' },
      { t: 'Lazar Wolf', show: 'Fiddler on the Roof', why: 'The widowed butcher who wants to marry Tzeitel.' },
      { t: 'Eliza Hamilton', show: 'Hamilton', why: 'Outlives Alexander by fifty years.' },
      { t: 'Horace Vandergelder', show: 'Hello, Dolly!', why: 'A widower looking for a new wife.' },
      { t: 'Julie Jordan', show: 'Carousel', why: 'Billy dies, leaving her with their daughter.' },
      { t: 'The Baker', show: 'Into the Woods', why: 'His wife dies in the woods in Act Two.' },
      { t: 'Dad', show: 'Billy Elliot', why: 'Billy’s dad, whose wife has died.' },
      { t: 'Grandma', show: 'Billy Elliot', why: 'Remembers her late husband in "We’d Go Dancing".' } ] },
    'grandparents': { round: 'characters', family: 'Parents and family', name: 'Grandparents and grandparent figures', members: [
      { t: 'Abuela Claudia', show: 'In the Heights', why: 'The whole block’s grandmother, though she has no grandchildren of her own.' },
      { t: 'Grandma', show: 'The Addams Family', why: 'Wednesday and Pugsley’s grandmother.' },
      { t: 'Grandma Georgina', show: 'Charlie and the Chocolate Factory', why: 'One of Charlie’s four grandparents.' },
      { t: 'Grandma Josephine', show: 'Charlie and the Chocolate Factory', why: 'One of Charlie’s four grandparents.' },
      { t: 'Grandpa Joe', show: 'Charlie and the Chocolate Factory', why: 'Charlie’s grandfather, who goes with him to the factory.' },
      { t: 'Grandpa George', show: 'Charlie and the Chocolate Factory', why: 'One of Charlie’s four grandparents.' },
      { t: 'Dowager Empress', show: 'Anastasia', why: 'Anastasia’s grandmother.' },
      { t: 'Grandma Tzeitel', show: 'Fiddler on the Roof', why: 'Tzeitel’s late grandmother, in Tevye’s made-up dream.' },
      { t: 'Grandfather', show: 'Ragtime', why: 'The Little Boy’s grandfather.' },
      { t: 'Ojii-chan', show: 'Allegiance', why: 'Sammy’s grandfather.' },
      { t: 'Grandma', show: 'Billy Elliot', why: 'Billy’s grandmother.' },
      { t: 'Granny', show: 'Into the Woods', why: 'Little Red’s grandmother.' },
      { t: 'Grandma Ida', show: 'First Date', why: 'Aaron’s grandmother, who turns up in his head on the date.' },
      { t: 'Madame Armfeldt', show: 'A Little Night Music', why: 'Fredrika’s grandmother.' },
      { t: 'Berthe', show: 'Pippin', why: 'Pippin’s grandmother.' } ] },
    'kept-from-children': { round: 'characters', family: 'Parents and family', name: 'Separated from their children', members: [
      { t: 'Fantine', show: 'Les Misérables', why: 'Leaves Cosette with the Thénardiers and never sees her again.' },
      { t: 'Sweeney Todd', show: 'Sweeney Todd', why: 'Judge Turpin takes his baby daughter Johanna.' },
      { t: 'Celie', show: 'The Color Purple', why: 'Pa takes both of her babies away.' },
      { t: 'Daniel Hillard', show: 'Mrs. Doubtfire', why: 'Loses custody of his children in the divorce.' } ] },
    'never-knew-parent': { round: 'characters', family: 'Parents and family', name: 'Grew up not knowing a parent', members: [
      { t: 'Sophie Sheridan', show: 'Mamma Mia!', why: 'Has never met her father; she invites three men who might be him.' },
      { t: 'Buddy', show: 'Elf', why: 'Raised by elves; he’s never met his real father.' },
      { t: 'Johanna', show: 'Sweeney Todd', why: 'Taken from her parents as a baby.' },
      { t: 'Cosette', show: 'Les Misérables', why: 'Never knew her father, and barely knew her mother.' },
      { t: 'Tarzan', show: 'Tarzan', why: 'His parents died when he was a baby.' },
      { t: 'Oliver Twist', show: 'Oliver!', why: 'His mother died giving birth to him.' },
      { t: 'Annie', show: 'Annie', why: 'Left at the orphanage as a baby; still hoping her parents will come back.' },
      { t: 'Quasimodo', show: 'The Hunchback of Notre Dame', why: 'Raised by Frollo; he never knew his mother.' } ] },
    'paris': { round: 'characters', family: 'Where they live', name: 'Live in Paris', members: [
      { t: 'Christine Daaé', show: 'The Phantom of the Opera', why: 'Sings at the Paris Opera.' },
      { t: 'The Phantom', show: 'The Phantom of the Opera', why: 'Lives under the Paris Opera.' },
      { t: 'Raoul', show: 'The Phantom of the Opera', why: 'A Paris viscount, the Opera’s new patron.' },
      { t: 'Christian', show: 'Moulin Rouge!', why: 'A young writer who moves to Montmartre.' },
      { t: 'Satine', show: 'Moulin Rouge!', why: 'The star of the Moulin Rouge in Montmartre.' },
      { t: 'Toulouse-Lautrec', show: 'Moulin Rouge!', why: 'The painter of Montmartre.' },
      { t: 'Marius Pontmercy', show: 'Les Misérables', why: 'A student at the Paris barricade.' },
      { t: 'Enjolras', show: 'Les Misérables', why: 'Leads the students at the Paris barricade.' },
      { t: 'Quasimodo', show: 'The Hunchback of Notre Dame', why: 'Rings the bells of Notre Dame.' },
      { t: 'Esmeralda', show: 'The Hunchback of Notre Dame', why: 'Dances in the square in front of Notre Dame.' },
      { t: 'Dom Claude Frollo', show: 'The Hunchback of Notre Dame', why: 'The archdeacon of Notre Dame.' },
      { t: 'Captain Phoebus de Martin', show: 'The Hunchback of Notre Dame', why: 'Captain of the Paris guard.' } ] },
    'london': { round: 'characters', family: 'Where they live', name: 'Live in London', members: [
      { t: 'Sweeney Todd', show: 'Sweeney Todd', why: 'A barber on Fleet Street.' },
      { t: 'Mrs. Lovett', show: 'Sweeney Todd', why: 'Runs the pie shop on Fleet Street.' },
      { t: 'Fagin', show: 'Oliver!', why: 'Runs his gang of boy thieves in London.' },
      { t: 'The Artful Dodger', show: 'Oliver!', why: 'A London pickpocket.' },
      { t: 'Eliza Doolittle', show: 'My Fair Lady', why: 'Sells flowers in Covent Garden.' },
      { t: 'Henry Higgins', show: 'My Fair Lady', why: 'A phonetics professor at 27A Wimpole Street.' },
      { t: 'George Banks', show: 'Mary Poppins', why: 'A banker at 17 Cherry Tree Lane.' },
      { t: 'J. M. Barrie', show: 'Finding Neverland', why: 'A playwright in London.' },
      { t: 'Mr. Darling', show: 'Peter Pan', why: 'Wendy’s father, in Bloomsbury.' } ] },
    'south': { round: 'characters', family: 'Where they live', name: 'Live in the American South', members: [
      { t: 'Jenna Hunterson', show: 'Waitress', why: 'Bakes pies at a diner in the South.' },
      { t: 'Celie', show: 'The Color Purple', why: 'Grows up in rural Georgia.' },
      { t: 'Nettie', show: 'The Color Purple', why: 'Celie’s sister, from rural Georgia.' },
      { t: 'Huckleberry Finn', show: 'Big River', why: 'Grows up on the Mississippi in Missouri.' },
      { t: 'Jim', show: 'Big River', why: 'Escapes down the Mississippi with Huck.' },
      { t: 'Porgy', show: 'Porgy and Bess', why: 'Lives on Catfish Row in Charleston.' },
      { t: 'Bess', show: 'Porgy and Bess', why: 'Lives on Catfish Row in Charleston.' },
      { t: 'Edward Bloom', show: 'Big Fish', why: 'An Alabama storyteller.' },
      { t: 'Leo Frank', show: 'Parade', why: 'Runs a pencil factory in Atlanta.' },
      { t: 'Lucille Frank', show: 'Parade', why: 'Born and raised in Atlanta.' },
      { t: 'Huey Calhoun', show: 'Memphis', why: 'A Memphis DJ.' },
      { t: 'Felicia Farrell', show: 'Memphis', why: 'A singer on Beale Street in Memphis.' } ] },
    'island': { round: 'characters', family: 'Where they live', name: 'Live on a Greek, Caribbean or South Pacific island', members: [
      { t: 'Donna Sheridan', show: 'Mamma Mia!', why: 'Runs a hotel on a small Greek island.' },
      { t: 'Sophie Sheridan', show: 'Mamma Mia!', why: 'Grew up on her mother’s Greek island.' },
      { t: 'Ti Moune', show: 'Once on This Island', why: 'A peasant girl on a Caribbean island.' },
      { t: 'Daniel Beauxhomme', show: 'Once on This Island', why: 'A rich boy from the other side of the Caribbean island.' },
      { t: 'Mama Euralie', show: 'Once on This Island', why: 'Ti Moune’s adoptive mother, on the island.' },
      { t: 'Tonton Julian', show: 'Once on This Island', why: 'Ti Moune’s adoptive father, on the island.' },
      { t: 'Bloody Mary', show: 'South Pacific', why: 'Sells grass skirts to the sailors on a South Pacific island.' },
      { t: 'Liat', show: 'South Pacific', why: 'Bloody Mary’s daughter, from Bali Ha’i.' },
      { t: 'Emile de Becque', show: 'South Pacific', why: 'A French planter who lives on the island.' } ] },
    'has-dog': { round: 'characters', family: 'Fun facts', name: 'Have a dog', members: [
      { t: 'Annie', show: 'Annie', why: 'Sandy.' },
      { t: 'Elle Woods', show: 'Legally Blonde', why: 'Bruiser.' },
      { t: 'Paulette Bonafonté', show: 'Legally Blonde', why: 'Rufus.' },
      { t: 'Dorothy', show: 'The Wiz', why: 'Toto.' },
      { t: 'Bill Sikes', show: 'Oliver!', why: 'Bullseye.' },
      { t: 'Wendy Darling', show: 'Peter Pan', why: 'Nana, the Darlings’ dog, is her nursemaid.' } ] },
    'plays-instrument': { round: 'characters', family: 'Fun facts', name: 'Play an instrument in the story', members: [
      { t: 'Orpheus', show: 'Hadestown', why: 'Plays his guitar (his lyre) to make spring come back.' },
      { t: 'Roger Davis', show: 'Rent', why: 'A guitarist trying to write one great song.' },
      { t: 'Coalhouse Walker Jr.', show: 'Ragtime', why: 'A ragtime pianist.' },
      { t: 'Dewey Finn', show: 'School of Rock', why: 'A rock guitarist.' },
      { t: 'Guy', show: 'Once', why: 'A Dublin street musician with a guitar.' },
      { t: 'Girl', show: 'Once', why: 'Plays the piano in the music shop.' },
      { t: 'Zack Mooneyham', show: 'School of Rock', why: 'The band’s lead guitarist.' },
      { t: 'Freddy Hamilton', show: 'School of Rock', why: 'The band’s drummer.' },
      { t: 'Katie', show: 'School of Rock', why: 'The band’s bass player.' },
      { t: 'Bob Gaudio', show: 'Jersey Boys', why: 'The Four Seasons’ keyboard player and songwriter.' },
      { t: 'Tommy DeVito', show: 'Jersey Boys', why: 'Plays guitar in the Four Seasons.' },
      { t: 'Nick Massi', show: 'Jersey Boys', why: 'Plays bass in the Four Seasons.' },
      { t: 'Carole King', show: 'Beautiful: The Carole King Musical', why: 'Writes her songs at the piano.' },
      { t: 'The Fiddler', show: 'Fiddler on the Roof', why: 'Plays on the roof.' },
      { t: 'Henrik Egerman', show: 'A Little Night Music', why: 'Plays the cello.' } ] },
    'love-dies': { round: 'characters', family: 'Fun facts', name: 'Their true love dies during the show', members: [
      { t: 'Maria', show: 'West Side Story', why: 'Tony is shot.' },
      { t: 'Anita', show: 'West Side Story', why: 'Bernardo is killed in the rumble.' },
      { t: 'Christian', show: 'Moulin Rouge!', why: 'Satine dies of consumption.' },
      { t: 'Tom Collins', show: 'Rent', why: 'Angel dies of AIDS.' },
      { t: 'Marvin', show: 'Falsettos', why: 'Whizzer dies of AIDS.' },
      { t: 'Chris', show: 'Miss Saigon', why: 'Kim shoots herself.' },
      { t: 'Julie Jordan', show: 'Carousel', why: 'Billy dies.' },
      { t: 'Seymour Krelborn', show: 'Little Shop of Horrors', why: 'Audrey is fed to the plant.' },
      { t: 'Eliza Hamilton', show: 'Hamilton', why: 'Alexander is shot in the duel.' },
      { t: 'Sandra Bloom', show: 'Big Fish', why: 'Edward dies.' },
      { t: 'Daniel Beauxhomme', show: 'Once on This Island', why: 'Ti Moune dies.' },
      { t: 'Juan Perón', show: 'Evita', why: 'Eva dies of cancer.' },
      { t: 'The Baker', show: 'Into the Woods', why: 'His wife is killed in the woods.' },
      { t: 'Captain Phoebus de Martin', show: 'The Hunchback of Notre Dame', why: 'Esmeralda dies.' } ] },
    'new-name': { round: 'characters', family: 'Fun facts', name: 'Change their name for good', members: [
      { t: 'Glinda', show: 'Wicked', why: 'Drops the "a" in Galinda, to honor Doctor Dillamond.' },
      { t: 'Louise', show: 'Gypsy', why: 'Becomes the star Gypsy Rose Lee.' },
      { t: 'Lola', show: 'Kinky Boots', why: 'Born Simon.' },
      { t: 'Hedwig', show: 'Hedwig and the Angry Inch', why: 'Born Hansel.' },
      { t: 'Tateh', show: 'Ragtime', why: 'Reinvents himself as the movie-maker Baron Ashkenazy.' } ] },
    'contest': { round: 'characters', family: 'Fun facts', name: 'Compete in a contest', members: [
      { t: 'Olive Ostrovsky', show: 'The 25th Annual Putnam County Spelling Bee', why: 'Competes in the spelling bee.' },
      { t: 'William Morris Barfée', show: 'The 25th Annual Putnam County Spelling Bee', why: 'Competes in the spelling bee (and spells with his "magic foot").' },
      { t: 'Logainne SchwartzandGrubenierre', show: 'The 25th Annual Putnam County Spelling Bee', why: 'Competes in the spelling bee.' },
      { t: 'Marcy Park', show: 'The 25th Annual Putnam County Spelling Bee', why: 'Competes in the spelling bee.' },
      { t: 'Leaf Coneybear', show: 'The 25th Annual Putnam County Spelling Bee', why: 'Competes in the spelling bee.' },
      { t: 'Chip Tolentino', show: 'The 25th Annual Putnam County Spelling Bee', why: 'Last year’s spelling bee champion.' },
      { t: 'Charlie Bucket', show: 'Charlie and the Chocolate Factory', why: 'Wins a Golden Ticket and the contest at the factory.' },
      { t: 'Augustus Gloop', show: 'Charlie and the Chocolate Factory', why: 'Finds a Golden Ticket.' },
      { t: 'Veruca Salt', show: 'Charlie and the Chocolate Factory', why: 'Finds a Golden Ticket.' },
      { t: 'Violet Beauregarde', show: 'Charlie and the Chocolate Factory', why: 'Finds a Golden Ticket.' },
      { t: 'Mike Teavee', show: 'Charlie and the Chocolate Factory', why: 'Finds a Golden Ticket.' },
      { t: 'Tracy Turnblad', show: 'Hairspray', why: 'Runs for Miss Teenage Hairspray.' },
      { t: 'Amber Von Tussle', show: 'Hairspray', why: 'Runs for Miss Teenage Hairspray.' },
      { t: 'Annie Oakley', show: 'Annie Get Your Gun', why: 'Beats Frank in a shooting match.' },
      { t: 'Frank Butler', show: 'Annie Get Your Gun', why: 'Loses a shooting match to Annie.' },
      { t: 'Dewey Finn', show: 'School of Rock', why: 'Takes his class band to the Battle of the Bands.' },
      { t: 'Danny Zuko', show: 'Grease', why: 'Wins the National Bandstand dance contest.' },
      { t: 'Cha-Cha DiGregorio', show: 'Grease', why: 'Wins the dance contest with Danny.' },
      { t: 'Cady Heron', show: 'Mean Girls', why: 'Competes in the Mathletes state finals.' } ] },
    // ---------- END BUNDLES ----------
    // ---------- SONGS ----------
    'show-hamilton-songs': { round: 'songs', family: 'Same-show songs', name: 'Songs from Hamilton', members: [
      { t: 'Helpless', show: 'Hamilton', why: 'Eliza falls for Hamilton.' },
      { t: 'Satisfied', show: 'Hamilton', why: 'Angelica\'s toast, and what she really felt.' },
      { t: 'Burn', show: 'Hamilton', why: 'Eliza burns her letters.' },
      { t: 'Non-Stop', show: 'Hamilton', why: '' }, { t: 'What\'d I Miss', show: 'Hamilton', why: '' },
      { t: 'Wait for It', show: 'Hamilton', why: '' }, { t: 'My Shot', show: 'Hamilton', why: '' } ] },
    'act1-closers': { round: 'songs', family: 'Placement within a musical', name: 'Close Act One', members: [
      { t: 'Defying Gravity', show: 'Wicked', why: 'Elphaba rises as the curtain falls on Act 1.' },
      { t: 'One Day More', show: 'Les Misérables', why: 'The whole company, the night before the barricade.' },
      { t: 'Non-Stop', show: 'Hamilton', why: 'Ends Act 1 (not "Alexander Hamilton" or "My Shot").' },
      { t: 'If I Can\'t Love Her', show: 'Beauty and the Beast', why: 'The Beast\'s solo ends Act 1 on Broadway.' },
      { t: 'And I Am Telling You I\'m Not Going', show: 'Dreamgirls', why: 'Feels like an 11 o\'clock number, but ends Act 1.' },
      { t: 'Don\'t Rain on My Parade', show: 'Funny Girl', why: '' } ] },
    'act2-openers': { round: 'songs', family: 'Placement within a musical', name: 'Open Act Two', members: [
      { t: 'Seasons of Love', show: 'Rent', why: 'Famous enough to feel like the opener of the whole show, but it opens Act 2.' },
      { t: 'Thank Goodness', show: 'Wicked', why: 'Glinda\'s engagement party opens Act 2.' },
      { t: 'What\'d I Miss', show: 'Hamilton', why: 'Jefferson returns from France to open Act 2.' } ] },
    'disney-stage-only': { round: 'songs', family: 'Stage-versus-film differences', name: 'Disney songs heard on Broadway, not in the animated film', members: [
      { t: 'Proud of Your Boy', show: 'Aladdin', why: 'Written for the 1992 film and cut; restored for Broadway.' },
      { t: 'If I Can\'t Love Her', show: 'Beauty and the Beast', why: 'Written for Broadway (1994).' },
      { t: 'Monster', show: 'Frozen', why: 'Written for Broadway; Elsa\'s Act 2 solo.' },
      { t: 'Me', show: 'Beauty and the Beast', why: 'Gaston\'s proposal, written for Broadway.' },
      { t: 'Home', show: 'Beauty and the Beast', why: 'Belle\'s Act 1 solo, written for Broadway.' },
      { t: 'Hans of the Southern Isles', show: 'Frozen', why: 'Written for Broadway.' },
      { t: 'Somebody\'s Got Your Back', show: 'Aladdin', why: 'Written for Broadway.' } ] },

    // ---------- SHOWS ----------
    'disney-shows': { round: 'shows', family: 'Adaptations', name: 'Disney musicals', members: [
      { t: 'The Lion King', show: '', why: 'Disney Theatrical, 1997.' }, { t: 'Aladdin', show: '', why: 'Disney Theatrical, 2014.' },
      { t: 'Frozen', show: '', why: 'Disney Theatrical, 2018.' }, { t: 'Beauty and the Beast', show: '', why: '' },
      { t: 'Newsies', show: '', why: 'Disney Theatrical, 2012 (from the 1992 live-action film).' }, { t: 'Mary Poppins', show: '', why: '' }, { t: 'The Little Mermaid', show: '', why: '' } ] },
    'animated-film-shows': { round: 'shows', family: 'Source material', name: 'Based on animated films', members: [
      { t: 'The Lion King', show: '', why: '' }, { t: 'Aladdin', show: '', why: '' }, { t: 'Frozen', show: '', why: '' },
      { t: 'Shrek the Musical', show: '', why: 'DreamWorks, not Disney.' }, { t: 'Beauty and the Beast', show: '', why: '' }, { t: 'The Little Mermaid', show: '', why: '' } ] },
    'tesori': { round: 'shows', family: 'Composers', name: 'Music by Jeanine Tesori', members: [
      { t: 'Shrek the Musical', show: '', why: 'Music by Tesori, lyrics and book by David Lindsay-Abaire.' },
      { t: 'Fun Home', show: '', why: 'Music by Tesori, book and lyrics by Lisa Kron.' },
      { t: 'Kimberly Akimbo', show: '', why: 'Music by Tesori, book and lyrics by David Lindsay-Abaire.' },
      { t: 'Thoroughly Modern Millie', show: '', why: '' }, { t: 'Caroline, or Change', show: '', why: '' }, { t: 'Violet', show: '', why: '' } ] },
    // 'public-theater' removed 2026-12-05: no groups about specific theatres or venues (Colleen's difficulty guide)
    'best-musical': { round: 'shows', family: 'Tony Best Musical and Best Revival', name: 'Won the Tony for Best Musical', members: [
      { t: 'Hamilton', show: '', why: '2016' }, { t: 'Fun Home', show: '', why: '2015' }, { t: 'Kimberly Akimbo', show: '', why: '2023' },
      { t: 'A Chorus Line', show: '', why: '1976' }, { t: 'The Lion King', show: '', why: '1998' } ] }
  },

  puzzles: [
    { id: 'm-char-1', format: 'mainstage', type: 'characters', style: 'standard', knowledge: 'medium', status: 'draft', title: 'Characters',
      groups: [
        { cat: 'show-music-man', level: 'yellow', tiles: ['Marian Paroo', 'Winthrop Paroo', 'Harold Hill'] },
        { cat: 'con-artists', level: 'green', tiles: ['Rooster Hannigan', 'Max Bialystock', 'Frank Abagnale Jr.'] },
        { cat: 'raised-another-child', level: 'blue', tiles: ['Jean Valjean', 'Oliver Warbucks', 'Miss Honey'] },
        { cat: 'bernadette-peters', level: 'purple', tiles: ['The Witch', 'Dot', 'Rose'] } ],
      herrings: [
        { tile: 'Harold Hill', note: 'He IS a con artist, but The Music Man needs him as its third character.' },
        { tile: 'The Witch', note: 'She raised Rapunzel, who isn\'t hers, so she fits "took in someone else\'s child". But Bernadette Peters needs her: the original Witch in 1987.' },
        { tile: 'Marian Paroo', note: 'Marian has been played on Broadway by Barbara Cook, Rebecca Luker and Sutton Foster, but never by Bernadette Peters.' } ] },

    // m-song-1 removed 2026-12-03: five of its songs are not on Colleen's well-known songs list (gen/famous-songs.json)

    // t-show-1 removed 2026-12-05: its purple group was 'Began at the Public Theater' (a venue)

    { id: 's-char-1', format: 'showstopper', type: 'characters', style: 'standard', knowledge: 'medium', status: 'draft', title: 'Characters',
      groups: [
        { cat: 'show-little-shop', level: 'yellow', tiles: ['Audrey', 'Mushnik', 'Orin', 'Crystal'] },
        { cat: 'they-fly', level: 'green', tiles: ['Peter Pan', 'Wendy', 'Mary Poppins', 'Elphaba'] },
        { cat: 'six-queens', level: 'blue', tiles: ['Boleyn', 'Parr', 'Howard', 'Seymour'] },
        { cat: 'sutton-foster', level: 'purple', tiles: ['Millie Dillmount', 'Fiona', 'Reno Sweeney', 'Winnifred'] } ],
      herrings: [
        { tile: 'Seymour', note: 'Seymour Krelborn runs Little Shop, but Little Shop already has four here. This Seymour is Jane Seymour, Henry VIII\'s third wife.' },
        { tile: 'Elphaba', note: 'Green like Fiona, but there\'s no green group. She flies at the end of Act 1.' },
        { tile: 'Wendy', note: 'Sutton Foster never played Wendy; she flies with Peter.' } ] },

    { id: 'm-char-2', format: 'mainstage', type: 'characters', style: 'standard', knowledge: 'hard', status: 'draft', title: 'Characters',
      groups: [
        { cat: 'show-footloose', level: 'yellow', tiles: ['Ren', 'Willard', 'Rusty'] },
        { cat: 'they-fly', level: 'green', tiles: ['Peter Pan', 'Mary Poppins', 'Elphaba'] },
        { cat: 'sutton-foster', level: 'blue', tiles: ['Millie Dillmount', 'Reno Sweeney', 'Fiona'] },
        { cat: 'lost-mother', level: 'purple', tiles: ['Lydia', 'Cosette', 'Ariel'] } ],
      herrings: [
        { tile: 'Ariel', note: 'Footloose has an Ariel too (Ariel Moore), and her mother Vi is alive. But Footloose already has three here. This is the Little Mermaid\'s Ariel, whose mother has died.' },
        { tile: 'Elphaba', note: 'Her mother died giving birth to Nessarose, so she fits the mothers group too. But the flyers need her: she rises on her broom in "Defying Gravity".' },
        { tile: 'Peter Pan', note: 'He has no mother in Neverland, which is why he wants Wendy, but the show never says his mother died.' },
        { tile: 'Fiona', note: 'Green like Elphaba, but there\'s no green group. Sutton Foster was the original Broadway Fiona.' } ] },

    // 2026-12-05 her brief: no special puzzles. Themed boards are regular Difficult/Expert puzzles; the theme stays hidden and is told in Did You Notice?
    { id: 'm-death-1', format: 'mainstage', type: 'characters', style: 'standard', knowledge: 'hard', status: 'draft', allowRepeatFamilies: true, title: 'Characters',
      overarchingTheme: { title: 'Death Becomes Them', text: 'Every group on this board is a way characters die: eaten by Audrey II, shot, taken by illness, and killed with a blade.' },
      rating: 'all', ratingNote: 'Colleen, 2026-12-02: keep visible in school-safe (school-show deaths, no suicide).',
      groups: [
        { cat: 'died-eaten', level: 'yellow', tiles: ['Mushnik', 'Audrey', 'Seymour'] },
        { cat: 'died-shot', level: 'green', tiles: ['Tony', 'Éponine', 'Alexander Hamilton'] },
        { cat: 'died-illness', level: 'blue', tiles: ['Fantine', 'Angel', 'Eva Perón'] },
        { cat: 'died-blade', level: 'purple', tiles: ['Riff', 'Bernardo', 'Judge Turpin'] } ],
      herrings: [
        { tile: 'Tony', note: 'Tony, Riff and Bernardo look like a West Side Story group, but then nobody is left to be shot with Éponine and Hamilton.' },
        { tile: 'Judge Turpin', note: 'He ends up in Mrs. Lovett\'s pies, but he isn\'t fed to Audrey II. Sweeney\'s razor kills him.' },
        { tile: 'Fantine', note: 'Fantine and Éponine are both from Les Mis, but they die differently.' } ] }
  ]
};

// true if the puzzle should never appear in school-safe mode
window.TC.isMature = function (p) {
  var TC = window.TC;
  if (p.rating === 'mature') return true;
  return p.groups.some(function (g) {
    var c = TC.categories[g.cat] || {};
    if (c.rating === 'mature') return true;
    return g.tiles.some(function (t) { return (c.members || []).some(function (m) { return m.t === t && m.mature; }); });
  });
};

// ---------- DAILY PUZZLES (2026-12-02, Colleen: one Easy, one Medium, one Hard every day, like Connections; all three Mainstage) ----------
// No. 1 is the launch day. A new set starts at midnight on the player's own clock.
// TC.calendar['YYYY-MM-DD'] = { easy: 'id', medium: 'id', hard: 'id' } schedules a day by hand (an approved puzzle).
// A day with no entry REPEATS existing boards in rotation: standard Mainstage boards of that knowledge level.
window.TC.LAUNCH = '2026-12-03';
window.TC.calendar = {};
window.TC.LEVELS = [['kid', 'Not a Theatre Kid'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Difficult'], ['expert', 'Expert']];      // Expert added 2026-12-05 (her difficulty guide)      // she says Difficult, not Hard (2026-12-03)      // kid (2026-12-03): all wordplay, no theatre knowledge needed
window.TC.LEVEL_SIZE = { kid: 'matinee', easy: 'matinee', medium: 'mainstage', hard: 'showstopper', expert: 'showstopper' };      // the daily board size for each level (Colleen 2026-12-03; Not a Theatre Kid 3x3 since 2026-12-06)
window.TC.dayNumber = function (date) {
  var a = TC.LAUNCH.split('-').map(Number), b = date.split('-').map(Number);
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5) + 1;
};
window.TC.daily = function (date, safeMode) {
  // Colleen 2026-12-03: no repeats. A day has a puzzle only if she approved one on her calendar; otherwise players see "no puzzle".
  var TC = window.TC, n = TC.dayNumber(date), set = TC.calendar[date] || {}, out = { no: n, date: date, picks: {}, hidden: {} };
  var ok = function (p) { return p && TC.formats[p.format] && p.status !== 'retired'; };      // any size: Easy 3x3, Medium 4x3, Hard 4x4 (2026-12-03)
  TC.LEVELS.forEach(function (L) {
    var lv = L[0], byId = TC.puzzles.filter(function (p) { return p.id === set[lv]; })[0];
    if (!ok(byId)) return;
    if (safeMode && TC.isMature(byId)) { out.hidden[lv] = true; return; }      // school-safe: this one is not shown
    out.picks[lv] = { p: byId, repeat: false };
  });
  return out;
};

// A generated board carries its own categories (board.cats). Add it once; used by her calendar, previews, and the approved days players receive.
// Colleen 2026-12-05: renamed groups. Boards saved earlier (her calendar, practice list) keep their old copy of each group, so rename them as they load.
// Colleen 2026-12-05 (Puzzle Quality brief): the PLAYER-FACING title is kept apart from the group's internal name, which tools,
// saved boards, hints and Whys use as its key. Only renames that keep the same members are here; the others wait for her review
// (theater-connections/WORDING-REVIEW.md).
window.TC.TITLES = {
 "A color in the name": "A Color in Their Name",
 "A three-letter name": "Three-Letter Names",
 "Alliterative names (same first sound)": "Alliterative Names",
 "An animal in the name": "An Animal in Their Name",
 "Known by just one name": "Known by a Single Name",
 "Starts with \"The\"": "Begins With \"The\"",
 "The name ends in \"ie\"": "Names Ending in \"IE\"",
 "Dr., Doctor or Doc in the name": "Characters Titled Doctor",
 "Rank or position in the name": "Has a Title of Rank or Authority",
 "Sailors and pirates": "Seafaring Characters",
 "The queens of Six, by surname": "The Six Wives of Henry VIII",
 "Animals": "Animal Characters",
 "Con artists": "The Art of the Con",
 "Crooks and con artists": "On the Wrong Side of the Law",
 "Die offstage": "Die Offstage",
 "Real people": "Based on Real People",
 "Their mother has died": "Have Lost Their Mothers",
 "They fly over the stage": "Characters Who Fly on Stage",
 "Title characters": "Title Characters",
 "Villains": "The Bad Guys"
};
Object.assign(window.TC.TITLES, {"Sun, moon, star or sky in the title": "Celestial Words in the Title", "Not human: objects, plants and creatures": "Not Quite Human", "Performers in the story": "Performers Within the Story", "Played by kids": "Roles Played by Children", "Raised a child who isn't their own": "Raise Children Who Aren't Biologically Theirs", "Took in a child who isn't their own": "Took In Someone Else's Child"});      // round 2 (2026-12-05)
// Colleen 2026-12-06: list-style names become grouped names ("celestial things not a list"; "still want things like this grouped")
Object.assign(window.TC.TITLES, {"\"And\" or \"&\" in the title":"And in the Title","\"Big\" or \"little\" in the title":"Size Words in the Title","\"Girl,\" \"boy\" or \"guy\" in the title":"Boys and Girls in the Title","\"Good\" or \"bad\" in the title":"Good and Bad in the Title","\"Home\" or \"house\" in the title":"Home in the Title","\"New\" or \"old\" in the title":"Old and New in the Title","A day, month or season in the title":"Calendar Words in the Title","Another rank or position in the name":"Ranks and Positions in the Name","Boy, girl, man or woman in the title":"People in the Title","Jr., Sr. or a Roman numeral in the name":"Name Suffixes","King, Queen, Prince or Princess in the name":"Royal Titles in the Name","King, queen, prince or princess in the title":"Royalty in the Title","Mother, father, aunt or another family word in the name":"Family Words in the Name","Mr., Mrs., Miss or Ms. in the name":"Courtesy Titles in the Name","Sir, Lord or Lady in the name":"Noble Titles in the Name","Song or sing in the title":"Singing in the Title","Young, little, old or big in the name":"Age and Size Words in the Name"});
window.TC.SUBTITLES = { 'Con artists': 'Swindlers and con men' };
// performer groups (round 2): natural possessive wording; the internal name keeps the exact rule (originated / opening cast / any credit)
window.TC.poss = function (who) { return who + (/s$/.test(who) ? '\u2019' : '\u2019s'); };
window.TC.PERF_TITLES = [
  [/^Roles originated on Broadway by (.+)$/, function (w) { return window.TC.poss(w) + ' Original Broadway Roles'; }],
  [/^Roles opened on Broadway by (.+) \(original or revival\)$/, function (w) { return window.TC.poss(w) + ' Broadway Roles'; }, 'Original casts and revival opening casts'],
  [/^Sung on Broadway by (.+)$/, function (w) { return window.TC.poss(w) + ' Broadway Numbers'; }, function (w) { return 'Songs ' + w + ' sang on Broadway'; }],
  [/^(.+) was in the Broadway cast$/, function (w) { return window.TC.poss(w) + ' Broadway Shows'; }]];
window.TC.title = function (c) { if (!c) return ''; var TC = window.TC; if (TC.TITLES[c.name]) return TC.TITLES[c.name];
  for (var i = 0; i < TC.PERF_TITLES.length; i++) { var m = TC.PERF_TITLES[i][0].exec(c.name); if (m) return TC.PERF_TITLES[i][1](m[1]); } return c.name; };
window.TC.subtitle = function (c) { if (!c) return ''; var TC = window.TC; if (TC.SUBTITLES[c.name]) return TC.SUBTITLES[c.name];
  for (var i = 0; i < TC.PERF_TITLES.length; i++) { var P = TC.PERF_TITLES[i], m = P[0].exec(c.name); if (m) return typeof P[2] === 'function' ? P[2](m[1]) : (P[2] || ''); } return ''; };
window.TC.RENAME = { 'Captain, Professor, Officer or another rank in the name': 'Rank or position in the name' };
// Colleen 2026-12-06 (raised vs. custody split; "Yes, start 1 and 2"): scheduled boards keep their own copy of each group, so a fact fixed
// later is corrected here, board by board. Each pair is [old text, new text] inside that board's saved copy.
window.TC.BOARD_FIXES = {
  'g261206ez-ch96': [      // No. 4 Difficult, 2026-12-06: Frollo and Turpin had custody but didn't raise the child
    ["Raised a child who isn't their own", "Took in a child who isn't their own"],
    ["Johanna's guardian, who raised her as his ward.", "Johanna's guardian, who keeps her shut away as his ward."],
    ["Takes in the baby Quasimodo and raises him in the cathedral.", "Takes in the baby Quasimodo and keeps him hidden in the cathedral bell tower."]],
  'g261206ez-ch92': [      // No. 5 Difficult, 2026-12-07 (Colleen 2026-12-06): Billy is a dancer but not a professional; nobody knows Maggie Jones
    ['"Velma Kelly","Billy Elliot","Mrs. Wilkinson"]', '"Velma Kelly","Cassie","Mrs. Wilkinson"]'],
    ['{"t":"Billy Elliot","show":"Billy Elliot","why":"Billy trains in ballet with Mrs. Wilkinson for, and is accepted to, the Royal Ballet School."}', '{"t":"Cassie","show":"A Chorus Line","why":"Cassie is a professional dancer, once a featured star, auditioning for a Broadway chorus line."}'],
    ['"tiles":["Karen","Maggie Jones","Frankie Valli"', '"tiles":["Karen","Nick Bottom","Frankie Valli"'],
    ['{"t":"Maggie Jones","show":"42nd Street","why":"Maggie and Bert Barry are co-writers and co-producers of Pretty Lady."}', '{"t":"Nick Bottom","show":"Something Rotten!","why":"Nick runs a struggling theatre troupe with his brother Nigel."}']]
};
window.TC.addBoard = function (b) {
  var TC = window.TC; if (!b || !b.id || !b.groups) return null;
  // a correction to a board already on her calendar (TC.BOARD_FIXES): the same board, with the wrong words replaced
  var fx = (TC.BOARD_FIXES || {})[b.id]; if (fx) b = JSON.parse(fx.reduce(function (s, r) { return s.split(r[0]).join(r[1]); }, JSON.stringify(b)));
  // Colleen 2026-12-03: the f-word is always shown as f**k (a board saved on her calendar earlier may still spell it out)
  b = JSON.parse(JSON.stringify(b).replace(/Fuck/g, 'F**k').replace(/fuck/g, 'f**k').replace(/Porn/g, 'P**n').replace(/Bitch/g, 'B**ch').replace(/bitch/g, 'b**ch').replace(/\bShit/g, 'Sh*t').replace(/\bshit/g, 'sh*t').replace(/\bAsshole/g, 'A**hole').replace(/\basshole/g, 'a**hole'));      // 2026-12-04: no student mode, so every curse word is starred instead      // and P**n, B**ch (her ask, 2026-12-03)
  if (b.cats) Object.keys(b.cats).forEach(function (k) { var c = b.cats[k]; if (c && TC.RENAME[c.name]) c.name = TC.RENAME[c.name]; TC.categories[k] = c; });
  var have = TC.puzzles.filter(function (p) { return p.id === b.id; })[0];
  if (have) return have; TC.puzzles.push(b); return b;
};
