/* Book Finder: the tags. Shared by the kiosk (index.html) and the librarian page (admin.html).
   Adding a tag here makes it a choice on both. Removing one hides it from students but books keep it. */
var BF_GENRES = {
  mystery:{em:'🔍',label:'Mystery'}, thriller:{em:'⚡',label:'Thriller'}, fantasy:{em:'🐉',label:'Fantasy'},
  scifi:{em:'🚀',label:'Sci-fi'}, dystopian:{em:'🏚️',label:'Dystopian',sub:'Futures gone wrong'},
  romance:{em:'💕',label:'Romance'}, horror:{em:'👻',label:'Scary'}, funny:{em:'😂',label:'Make me laugh'},
  historical:{em:'🏛️',label:'Historical',sub:'Set in the past'}, realistic:{em:'🏙️',label:'Real-life drama',sub:'Could really happen'},
  adventure:{em:'🧭',label:'Adventure'}, verse:{em:'✍️',label:'Told in poems',sub:'Fast reads, lots of white space'},
  memoir:{em:'🪪',label:'Memoirs',sub:'People tell their own story'}, truestory:{em:'📰',label:'Amazing true stories'},
  history:{em:'🎖️',label:'History'}, science:{em:'🔬',label:'Science'}, truecrime:{em:'🕵️',label:'True crime'},
  sportsnf:{em:'🏅',label:'Sports stories'}, selfhelp:{em:'🌱',label:'Help with real life',sub:'School, friends, stress, goals'}
};
var BF_INTERESTS = {
  sports:{em:'⚽',label:'Sports'}, music:{em:'🎵',label:'Music'}, animals:{em:'🐾',label:'Animals'},
  tech:{em:'💻',label:'Tech & hacking'}, games:{em:'🎮',label:'Video games'}, art:{em:'🎨',label:'Art & writing'},
  space:{em:'🔭',label:'Space'}, friendship:{em:'🤝',label:'Friendship'}, family:{em:'🏠',label:'Family'},
  justice:{em:'✊',label:'Standing up for what\'s right'}, identity:{em:'🪞',label:'Figuring out who you are'},
  mental:{em:'💭',label:'Mental health'}, myths:{em:'🔱',label:'Myths & legends'}, survival:{em:'🏕️',label:'Survival'},
  crime:{em:'🗝️',label:'Crime & secrets'}, war:{em:'🪖',label:'War'}, school:{em:'🎒',label:'School life'},
  cultures:{em:'🌎',label:'Cultures & immigration'}, health:{em:'🩺',label:'Health & medicine'},
  nature:{em:'🌲',label:'The outdoors'}, food:{em:'🍕',label:'Food'}
};
var BF_FEELS = [
  {id:'light', em:'☀️', label:'Something chill', sub:'Fun, not heavy'},
  {id:'emotional', em:'🥹', label:'Make me feel things', sub:'Might cry. That\'s fine.'},
  {id:'intense', em:'😱', label:'I can\'t put it down', sub:'Edge of my seat'}
];
var BF_KINDS = [
  {id:'fiction', em:'📖', label:'A story', sub:'Made up, but good'},
  {id:'nonfiction', em:'🌍', label:'Real stuff', sub:'True stories that actually happened'},
  {id:'graphic', em:'💬', label:'Graphic novels & manga', sub:'Pictures, please'},
  {id:'spanish', em:'📗', label:'Libros en español', sub:'Books in Spanish'},
  {id:'any', em:'🎲', label:'I\'m open to anything', sub:'Any of these'}
];
// 2026-12-09 Colleen: "I want some honesty in this kiosk... things actual teenagers would say."
var BF_READER = [
  {id:'love', em:'📚', label:'I love reading', sub:'Give me the good stuff'},
  {id:'ok', em:'🙂', label:'It\'s fine', sub:'If the book is actually good'},
  {id:'meh', em:'😐', label:'Honestly? Not really my thing', sub:'It has to be worth it'},
  {id:'have', em:'😩', label:'I have to read one for class', sub:'Help me out'}
];
// "What would make a book work for you?" Each matches a fact the librarian sets on the book (lvl, teen, pics, buzz, screen, hook, pages).
var BF_WANTS = {
  pics:{em:'🖼️',label:'It has pictures'},
  easy:{em:'🧩',label:'Easy to read, but not a little-kid book'},
  teen:{em:'🧑‍🤝‍🧑',label:'It\'s about people my age'},
  buzz:{em:'🔥',label:'Everyone\'s been talking about it'},
  screen:{em:'🎬',label:'There\'s a movie or show'},
  hook:{em:'⚡',label:'It hooks me right away'},
  short:{em:'🐇',label:'Short. Like, actually short.'},
  deep:{em:'🧠',label:'Challenge me'}
};
var BF_LENGTHS = [
  {id:'short', em:'🐇', label:'Short', sub:'Under 260 pages'},
  {id:'medium', em:'🐢', label:'Normal', sub:'260 to 400 pages'},
  {id:'long', em:'🐘', label:'Big book. I\'m in.', sub:'Over 400 pages'}
];
// Default settings; the librarian page can change them (saved on asl.cool).
var BF_DEFAULT_SETTINGS = {
  campuses: ['North', 'South'],
  travelNote: 'Ask at the library desk to have it sent over. It takes a little time to arrive, so plan ahead.',
  idleSeconds: 75,
  sections: {
    FIC: 'the Fiction shelves (A to Z by the author\'s last name)',
    GN:  'the Graphic Novels and Manga shelves (A to Z by the author\'s last name)',
    B:   'the Biography shelves (A to Z by the last name of the person the book is about)',
    SPA: 'the Spanish shelves (Libros en español)',
    NUM: 'the Nonfiction shelves (in number order)'
  }
};
