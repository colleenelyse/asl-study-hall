/* Book Finder: is a book on a shelf right now? Shared by the kiosk (index.html) and the hallway TV (tv.html).
   Uses the page's DATA (DATA.live) and campuses(). THE ONE RULE: a book checked out everywhere is never suggested or shown. */
// ===================== Availability =====================
// The ONE place the kiosk asks "is this book on a shelf right now?".  Answer per book: { North:'in'|'out'|'none', South:... }
function checkShelves(books){
  // If the book list came from the backup file (asl.cool couldn't be reached), there is NO shelf status we can trust: refuse.
  if (DATA.fallback) return Promise.reject(new Error('Book list is the backup copy'));
  if (!DATA.live) return Promise.resolve(books.map(sampleShelves));
  // The live catalog (Mackin VISION, school network only) plugs in here.
  return Promise.reject(new Error('Catalog not connected'));
}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function sampleShelves(b){
  if (b.at) return b.at;
  var r={}, owned=0, cs=campuses(), own=(b.own&&b.own.length)?b.own:null;      // own: which buildings have a copy (from a catalog import)
  cs.forEach(function(c){ var h=hash(b.t+'|'+c); r[c] = (own ? own.indexOf(c)<0 : h%10<2) ? 'none' : (((h>>>8)%100)<25 ? 'out' : 'in'); if(r[c]!=='none') owned++; });
  if(!owned) r[(own||cs)[hash(b.a)%(own||cs).length]]='in';
  return r;
}
function inAt(sh){ return campuses().filter(function(c){ return sh[c]==='in'; }); }


// 🆕 New arrivals: a book marked new on the librarian page (b.added = the day) stays new for settings().newDays days (30 unless changed).
function isNew(b){
  if(!b || !b.added) return false;
  var d=Date.parse(b.added+'T12:00:00'); if(isNaN(d)) return false;
  return (Date.now()-d) <= ((settings().newDays||30)*864e5);
}

// 📚 Next in the series: find book.next in the list and say where it is (checked out is said plainly; it is never offered as a suggestion).
function seriesNext(b){
  if(!b || !b.next) return Promise.resolve(null);
  var norm=function(t){return String(t||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}, key=norm(b.next);
  var nb=(DATA.books||[]).filter(function(x){return norm(x.t)===key && !x.hide;})[0];
  if(!nb) return Promise.resolve({title:b.next, known:false});
  return checkShelves([nb]).then(function(sh){ return {title:nb.t, known:true, book:nb, inAt:inAt(sh[0])}; }).catch(function(){ return {title:b.next, known:false}; });
}
