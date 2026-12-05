// Sample puzzles for the prototype (2026-12-02).
// A category lists EVERY known member (not just the ones on the board), so the
// checker (node game/check-puzzles.js) can prove each board has one answer.
// Puzzle fields: format, type, style ('standard' or 'themed'), theme {title, description,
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
    'raised-another-child': { round: 'characters', family: 'Adoption and guardianship', name: 'Raised a child who isn\'t their own', members: [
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
      { t: 'Gavroche', show: 'Les Misérables', why: 'Shot at the barricade.' } ] },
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
    'public-theater': { round: 'shows', family: 'Production history', name: 'Began at the Public Theater', members: [
      { t: 'Hamilton', show: '', why: 'The Public, early 2015.' }, { t: 'A Chorus Line', show: '', why: 'The Public, 1975.' },
      { t: 'Hair', show: '', why: 'Opened the Public\'s first home on Lafayette Street, 1967.' },
      { t: 'Fun Home', show: '', why: 'The Public, 2013.' }, { t: 'Caroline, or Change', show: '', why: '' } ] },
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
        { tile: 'The Witch', note: 'She raised Rapunzel, who isn\'t hers, so she fits "raised a child who isn\'t their own". But Bernadette Peters needs her: the original Witch in 1987.' },
        { tile: 'Marian Paroo', note: 'Marian has been played on Broadway by Barbara Cook, Rebecca Luker and Sutton Foster, but never by Bernadette Peters.' } ] },

    // m-song-1 removed 2026-12-03: five of its songs are not on Colleen's well-known songs list (gen/famous-songs.json)

    { id: 't-show-1', format: 'matinee', type: 'shows', style: 'standard', knowledge: 'hard', status: 'draft', title: 'Shows',
      groups: [
        { cat: 'disney-shows', level: 'yellow', tiles: ['Newsies', 'Aladdin', 'Frozen'] },
        { cat: 'tesori', level: 'green', tiles: ['Shrek the Musical', 'Fun Home', 'Kimberly Akimbo'] },
        { cat: 'public-theater', level: 'purple', tiles: ['Hamilton', 'A Chorus Line', 'Hair'] } ],
      herrings: [
        { tile: 'Shrek the Musical', note: 'Based on an animated film like Aladdin and Frozen, but it\'s DreamWorks. If Shrek joined them, Newsies would have no Disney partners left.' },
        { tile: 'Fun Home', note: 'It began at the Public too, but Tesori needs it.' },
        { tile: 'Hamilton', note: 'Hamilton, Fun Home, Kimberly Akimbo and A Chorus Line all won Best Musical, but any three of them leaves the other groups unsolvable.' } ] },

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

    { id: 'm-death-1', format: 'mainstage', type: 'characters', style: 'themed', knowledge: 'medium', status: 'draft', allowRepeatFamilies: true,
      theme: { title: 'Death Becomes Them', description: 'Every group is a way characters die.', revealBefore: true }, title: 'Death Becomes Them',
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
window.TC.LEVELS = [['kid', 'Not a Theatre Kid'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Difficult']];      // she says Difficult, not Hard (2026-12-03)      // kid (2026-12-03): all wordplay, no theatre knowledge needed
window.TC.LEVEL_SIZE = { kid: 'showstopper', easy: 'matinee', medium: 'mainstage', hard: 'showstopper' };      // the daily board size for each level (Colleen 2026-12-03)
window.TC.dayNumber = function (date) {
  var a = TC.LAUNCH.split('-').map(Number), b = date.split('-').map(Number);
  return Math.round((Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5) + 1;
};
window.TC.daily = function (date, safeMode) {
  // Colleen 2026-12-03: no repeats. A day has a puzzle only if she approved one on her calendar; otherwise players see "no puzzle".
  var TC = window.TC, n = TC.dayNumber(date), set = TC.calendar[date] || {}, out = { no: n, date: date, picks: {}, hidden: {} };
  var ok = function (p) { return p && TC.formats[p.format] && p.style !== 'themed' && p.status !== 'retired'; };      // any size: Easy 3x3, Medium 4x3, Hard 4x4 (2026-12-03)
  TC.LEVELS.forEach(function (L) {
    var lv = L[0], byId = TC.puzzles.filter(function (p) { return p.id === set[lv]; })[0];
    if (!ok(byId)) return;
    if (safeMode && TC.isMature(byId)) { out.hidden[lv] = true; return; }      // school-safe: this one is not shown
    out.picks[lv] = { p: byId, repeat: false };
  });
  return out;
};

// A generated board carries its own categories (board.cats). Add it once; used by her calendar, previews, and the approved days players receive.
window.TC.addBoard = function (b) {
  var TC = window.TC; if (!b || !b.id || !b.groups) return null;
  // Colleen 2026-12-03: the f-word is always shown as f**k (a board saved on her calendar earlier may still spell it out)
  b = JSON.parse(JSON.stringify(b).replace(/Fuck/g, 'F**k').replace(/fuck/g, 'f**k').replace(/Porn/g, 'P**n').replace(/Bitch/g, 'B**ch').replace(/bitch/g, 'b**ch').replace(/\bShit/g, 'Sh*t').replace(/\bshit/g, 'sh*t').replace(/\bAsshole/g, 'A**hole').replace(/\basshole/g, 'a**hole'));      // 2026-12-04: no student mode, so every curse word is starred instead      // and P**n, B**ch (her ask, 2026-12-03)
  if (b.cats) Object.keys(b.cats).forEach(function (k) { TC.categories[k] = b.cats[k]; });
  var have = TC.puzzles.filter(function (p) { return p.id === b.id; })[0];
  if (have) return have; TC.puzzles.push(b); return b;
};
