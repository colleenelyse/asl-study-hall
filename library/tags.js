/* Book Finder: the tags. Shared by the kiosk (index.html) and the librarian page (admin.html).
   Adding a tag here makes it a choice on both. Removing one hides it from students but books keep it. */
var BF_GENRES = {
  mystery:{em:'🔍',label:'Mystery'}, thriller:{em:'⚡',label:'Thriller'}, fantasy:{em:'🐉',label:'Fantasy'},
  scifi:{em:'🚀',label:'Sci-fi'}, dystopian:{em:'🏚️',label:'Dystopian',sub:'Futures gone wrong'},
  romance:{em:'💕',label:'Romance'}, horror:{em:'👻',label:'Scary'}, funny:{em:'😂',label:'Funny'},
  historical:{em:'🏛️',label:'Historical',sub:'Set in the past'}, realistic:{em:'🏙️',label:'Real-world stories',sub:'Could really happen'},
  adventure:{em:'🧭',label:'Adventure'}, verse:{em:'✍️',label:'Told in poems',sub:'Fast reads'},
  memoir:{em:'🪪',label:'Memoirs',sub:'People tell their own story'}, truestory:{em:'📰',label:'Amazing true stories'},
  history:{em:'🎖️',label:'History'}, science:{em:'🔬',label:'Science'}, truecrime:{em:'🕵️',label:'True crime'},
  sportsnf:{em:'🏅',label:'Sports stories'}, selfhelp:{em:'🌱',label:'Help for real life',sub:'School, friends, goals'}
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
  {id:'light', em:'☀️', label:'Fun & light', sub:'Easy to enjoy'},
  {id:'emotional', em:'🥹', label:'Make me feel things', sub:'Big feelings'},
  {id:'intense', em:'😱', label:'Edge of my seat', sub:'Can\'t put it down'}
];
var BF_KINDS = [
  {id:'fiction', em:'📖', label:'A story', sub:'Fiction'},
  {id:'nonfiction', em:'🌍', label:'Real life', sub:'True stories and facts'},
  {id:'graphic', em:'💬', label:'Graphic novels & manga', sub:'Stories in pictures'},
  {id:'spanish', em:'📗', label:'Libros en español', sub:'Books in Spanish'},
  {id:'any', em:'🎲', label:'Surprise me', sub:'Any of these'}
];
var BF_LENGTHS = [
  {id:'short', em:'🐇', label:'Quick read', sub:'Under 260 pages'},
  {id:'medium', em:'🐢', label:'Medium', sub:'260 to 400 pages'},
  {id:'long', em:'🐘', label:'Big book', sub:'Over 400 pages'}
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
