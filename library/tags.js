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
// Format is its own fact (a true story can be a graphic novel). gn on a book always follows it.
var BF_FORMATS = [['prose','Regular book (prose)'],['graphic','Graphic novel or comic'],['manga','Manga'],['verse','Novel in verse (told in poems)'],['illus','Illustrated novel']];
// Content notes: the same wording every time (librarians tap these on the book editor). [English, Spanish]
var BF_CN_TERMS = [['Violence','Violencia'],['Death','Muerte'],['Grief','Duelo'],['War','Guerra'],['Racism','Racismo'],['Discrimination','Discriminación'],
  ['Bullying','Acoso escolar'],['Abuse','Abuso'],['Self-harm','Autolesiones'],['Suicide','Suicidio'],['Depression','Depresión'],['Anxiety','Ansiedad'],
  ['Eating disorders','Trastornos alimentarios'],['Substance use','Consumo de drogas o alcohol'],['Sexual content','Contenido sexual'],['Sexual assault','Agresión sexual'],
  ['Strong language','Lenguaje fuerte'],['Animal death','Muerte de un animal'],['Serious illness','Enfermedad grave'],['Gore','Escenas sangrientas']];
// ⚡ Quick Find: one tap, then books. Each button is a plain test on the book's facts (a button with no books is hidden).
var BF_QUICK = [
  {id:'funny', em:'😂', label:'Something funny', test:function(b){return hasG(b,'funny');}},
  {id:'scary', em:'👻', label:'Something scary', test:function(b){return hasG(b,'horror');}},
  {id:'mystery', em:'🔍', label:'A great mystery', test:function(b){return hasG(b,'mystery')||hasG(b,'thriller')||hasG(b,'truecrime');}},
  {id:'romance', em:'💕', label:'Something romantic', test:function(b){return hasG(b,'romance');}},
  {id:'fantasy', em:'🐉', label:'Magic & fantasy', test:function(b){return hasG(b,'fantasy');}},
  {id:'action', em:'💥', label:'Lots of action', test:function(b){return hasG(b,'adventure')||hasG(b,'thriller');}},
  {id:'true', em:'📰', label:'Something true', test:function(b){return !!b.nf;}},
  {id:'sports', em:'🏅', label:'Sports', test:function(b){return (b.i||[]).indexOf('sports')>-1||hasG(b,'sportsnf');}},
  {id:'quick', em:'🐇', label:'A quick read', test:function(b){return (b.p&&b.p<230)||fmtOf(b)==='verse';}},
  {id:'graphic', em:'💬', label:'Graphic novels', test:function(b){return fmtOf(b)==='graphic';}},
  {id:'manga', em:'🍥', label:'Manga', test:function(b){return fmtOf(b)==='manga';}},
  {id:'verse', em:'✍️', label:'Told in poems', test:function(b){return fmtOf(b)==='verse';}},
  {id:'spanish', em:'📗', label:'Libros en español', test:function(b){return !!b.es;}, es:true}
];
// 📲 Holds: the library sends a book between campuses through a Hold in Mackin VISION, placed by the student under their own
// school Google sign-in (pickup = their building). The Book Finder never places holds or asks who you are: it only links to the book.
// b.mk = its Mackin record (librarian page), else a title search in the catalog.
var BF_MACKIN = 'https:' + '//' + 'lths.mackinvision.com';
function bfHoldLink(b){
  if(b && b.mk) return BF_MACKIN+'/library/home/resources/details/'+encodeURIComponent(b.mk);
  var t=String((b&&b.t)||'').replace(/\s*\([^)]*\)\s*/g,' ').replace(/:.*$/,'').trim();
  return BF_MACKIN+'/library/home/search?search=%5B%5D&facets='+encodeURIComponent(JSON.stringify([{field:'title',terms:[],uuids:[],advancedSearchTerm:t}]))+
    '&useListInput=false&isReloadFacets=true&isFromMainSearchBox=true&isFederated=false&searchField=title&searchTerm='+encodeURIComponent(t)+'&origin=';
}
function hasG(b,g){ return (b.g||[]).indexOf(g)>-1; }
function fmtOf(b){ return b.fmt || (b.gn ? 'graphic' : 'prose'); }
// 🙌 Peer Picks: why a classmate loved it (tap-only, so nothing needs moderating). Same ids as PEER_WHY in books-worker.js.
var BF_PEER_WHY = [
  {id:'hooked', em:'📖', label:'Couldn\'t put it down'}, {id:'laugh', em:'😂', label:'Made me laugh'}, {id:'cry', em:'🥹', label:'Made me cry'},
  {id:'twist', em:'🤯', label:'Didn\'t see that twist coming'}, {id:'think', em:'💭', label:'Made me think'},
  {id:'newreader', em:'🌱', label:'Great if you don\'t usually read'}, {id:'world', em:'🌍', label:'Took me somewhere new'}
];
var BF_LENGTHS = [
  {id:'short', em:'🐇', label:'Short', sub:'Under 260 pages'},
  {id:'medium', em:'🐢', label:'Normal', sub:'260 to 400 pages'},
  {id:'long', em:'🐘', label:'Big book. I\'m in.', sub:'Over 400 pages'}
];
// Default settings; the librarian page can change them (saved on asl.cool).
var BF_DEFAULT_SETTINGS = {
  campuses: ['North', 'South'],
  travelNote: 'It takes a little time to come from the other campus, so plan ahead.',
  idleSeconds: 75,
  sections: {
    FIC: 'the Fiction shelves (A to Z by the author\'s last name)',
    GN:  'the Graphic Novels and Manga shelves (A to Z by the author\'s last name)',
    B:   'the Biography shelves (A to Z by the last name of the person the book is about)',
    SPA: 'the Spanish shelves (Libros en español)',
    NUM: 'the Nonfiction shelves (in number order)'
  }
};
