/* 2026-12-09 Book Finder (asl.cool/library): the library kiosk's server part. Used by worker.js; never served (.assetsignore).
   KV 'books:db'      = { v, updated, books:[...], settings:{...}, catalogLive:false }. Until the first save: library/seed.json.
   KV 'books:pw'      = the LIBRARY password: { salt, hash } where hash = SHA-256 of PBKDF2(password, salt) made in the browser
                        (the password itself never reaches asl.cool). Colleen sets it on the librarian page (her own password cookie works there too).
   KV 'books:stats:YYYY-MM' = anonymous counts for the month: what students tapped, which books were shown and picked,
                        and which top matches were checked out ("wanted"). Never a name, never anything typed.
   Routes: GET /library/api/catalog (public; hidden books left out)   POST /library/api/event (the kiosk's counts)
           POST /library/api/vote (thumbs from the QR page)   GET /library/api/map?c=North (shelf map picture + spots)
           /library/api/admin/{me,login,logout,password,db,stats}    (library password or Colleen's cookie) */

const MAX_FAILS = 5, FAIL_WINDOW = 600, TZ = 'America/Chicago';
const enc = new TextEncoder();
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function sha256hex(bytes) { const d = await crypto.subtle.digest('SHA-256', bytes); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function same(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function json(o, status, extra) { return new Response(JSON.stringify(o), { status: status || 200, headers: Object.assign({ 'content-type': 'application/json', 'cache-control': 'no-store' }, extra || {}) }); }
const month = d => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' }).format(d || new Date());

export async function booksDb(env, req) {
  try { const d = await env.LOCKS.get('books:db', 'json'); if (d) return d; } catch (e) {}
  const r = await env.ASSETS.fetch(new Request(new URL('/library/seed.json', req.url)));
  return { v: 1, updated: '', seed: true, books: r.ok ? await r.json() : [], settings: {}, catalogLive: false };
}

// ---------- the librarian's sign-in ----------
async function pw(env) { try { return await env.LOCKS.get('books:pw', 'json'); } catch (e) { return null; } }
async function sig(key, exp) { const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode('bk:' + exp)))].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function libOk(req, env) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)aslbk=(\d+)\.([0-9a-f]{64})/); if (!m || +m[1] < Date.now()) return false;
  const p = await pw(env); return !!(p && p.hash) && same(m[2], await sig(p.hash, m[1]));
}
async function cookieFor(env) { const p = await pw(env), exp = String(Date.now() + 30 * 864e5); return 'aslbk=' + exp + '.' + (await sig(p.hash, exp)) + '; Path=/library; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax'; }
const clearCookie = 'aslbk=; Path=/library; Max-Age=0; HttpOnly; Secure; SameSite=Lax';

// ---------- cleaning what the librarian page saves ----------
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const tags = (v, n) => (Array.isArray(v) ? v : []).map(x => str(x, 24).replace(/[^a-z]/g, '')).filter(Boolean).slice(0, n);
function cleanBook(b) {
  const out = { id: str(b.id, 80).toLowerCase().replace(/[^a-z0-9-]/g, ''), t: str(b.t, 200).trim(), a: str(b.a, 200).trim(), nf: !!b.nf, gn: !!b.gn, es: !!b.es,
    g: tags(b.g, 6), i: tags(b.i, 8), feel: ['light', 'emotional', 'intense'].includes(b.feel) ? b.feel : 'light', p: Math.max(0, Math.min(5000, parseInt(b.p, 10) || 0)), s: !!b.s,
    call: str(b.call, 60).trim(), sum: str(b.sum, 1200), sumEs: str(b.sumEs, 1200), cn: str(b.cn, 200), cnEs: str(b.cnEs, 200), img: '', isbn: str(b.isbn, 20).replace(/[^0-9Xx]/g, ''), pick: !!b.pick, hide: !!b.hide, gb: /^[\w-]{6,20}$/.test(b.gb || '') ? b.gb : '',      // 📖 Google Books volume with a free preview ("Read the first pages" on the phone page)
    fmt: ['prose', 'graphic', 'manga', 'verse', 'illus'].includes(b.fmt) ? b.fmt : (b.gn ? 'graphic' : 'prose'),      // format, separate from fiction/true
    chap: ['short', 'long'].includes(b.chap) ? b.chap : '',      // chapters: short / long / '' = not known yet (never guessed)
    disp: str(b.disp, 120).trim(), dispAt: str(b.dispAt, 30).trim(),      // 📍 on display right now (e.g. the New Arrivals table); dispAt = which building, '' = both
    line: str(b.line, 200), lineEs: str(b.lineEs, 220),      // one-line hook (original)
    back: str(b.back, 1400), backEs: str(b.backEs, 1600),      // 📖 back-cover summary (original, written for the Book Finder)
    pickNote: str(b.pickNote, 220).trim(), pickBy: str(b.pickBy, 60).trim(), pickT: !!b.pickT, mk: /^[0-9a-f]{32}$/.test(b.mk || '') ? b.mk : '',      // 📲 the book's Mackin VISION record (hold QR goes straight to it)
      // pickT: a teacher's pick (🍎) instead of the library's (⭐)      // 💬 staff pick note: one sentence + who said it (typed by library staff)
   
    lvl: ['easy', 'mid', 'hard'].includes(b.lvl) ? b.lvl : 'mid', teen: !!b.teen, pics: !!b.pics, buzz: !!b.buzz, screen: !!b.screen, hook: !!b.hook, chk: !!b.chk,
    added: /^\d{4}-\d{2}-\d{2}$/.test(b.added || '') ? b.added : '',      // 🆕 new arrival: the day it was marked new (new for settings.newDays days)
    ser: str(b.ser, 120).trim(), no: Math.max(0, Math.min(999, parseInt(b.no, 10) || 0)), next: str(b.next, 200).trim(),      // series name, number, the next book's title      // facts for the honest questions (reading level, about teens, pictures, everyone's talking about it, movie/show, hooks you fast)
    own: (Array.isArray(b.own) ? b.own : []).map(c => str(c, 30).trim()).filter(Boolean).slice(0, 4) };      // own = which campuses have a copy (from a catalog import); empty = not known
  const img = str(b.img, 400); if (/^(https:\/\/|covers\/)[^\s"'<>]+$/.test(img)) out.img = img;
  out.gn = out.fmt === 'graphic' || out.fmt === 'manga';      // gn always follows the format
  return out.id && out.t ? out : null;
}
// Every save of the book list goes through here. The first save of each day keeps a copy of what was there before
// (KV 'books:bak:YYYY-MM-DD', 35 days), so a bad edit or a bad import can be undone from Settings › Backups.
async function putDb(env, db) {
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()), k = 'books:bak:' + day;
  if (!(await env.LOCKS.get(k))) { const old = await env.LOCKS.get('books:db'); if (old) await env.LOCKS.put(k, old, { expirationTtl: 35 * 86400 }); }
  await env.LOCKS.put('books:db', JSON.stringify(db));
}
const PEER_WHY = ['hooked', 'laugh', 'cry', 'twist', 'think', 'newreader', 'world'];      // tap-only reasons (tags.js BF_PEER_WHY); never typed
function cleanAssign(a) {
  a = a || {}; const n = v => Math.max(0, Math.min(5000, parseInt(v, 10) || 0));
  return { id: str(a.id, 40).replace(/[^a-z0-9-]/g, '') || ('a' + Math.random().toString(36).slice(2, 8)), name: str(a.name, 80).trim(), note: str(a.note, 300).trim(),
    fic: a.fic !== false, nf: !!a.nf, gn: !!a.gn, es: !!a.es, noManga: !!a.noManga, noVerse: !!a.noVerse, minP: n(a.minP), maxP: n(a.maxP), genres: tags(a.genres, 19),
    until: /^\d{4}-\d{2}-\d{2}$/.test(a.until || '') ? a.until : '' };
}
// ---------- teacher requests (library/request.html): a teacher asks for a class assignment; the librarian adds or declines it ----------
// KV 'books:requests' = [{ id, at, by, a: assignment }] (30 at most). Teachers type their own name; no student names, no emails sent.
async function addRequest(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown', rk = 'bkreq:' + ip, n = +(await env.LOCKS.get(rk) || 0);
  if (n >= 5) return json({ ok: false, error: 'That is a lot of requests from here. Try again in an hour, or ask the library in person.' }, 429);
  let e = {}; try { e = JSON.parse((await req.text()).slice(0, 4000)); } catch (x) { return json({ ok: false, error: 'That request was not readable.' }, 400); }
  if (e.website) return json({ ok: true });      // a robot filled the hidden box
  const by = str(e.by, 60).trim(), a = cleanAssign(Object.assign({}, e.a, { id: '' }));
  if (!by || !a.name) return json({ ok: false, error: 'Please fill in your name and what students will tap.' }, 400);
  if (!a.fic && !a.nf && !a.gn && !a.es) return json({ ok: false, error: 'Please tick at least one kind of book that counts.' }, 400);
  const list = (await env.LOCKS.get('books:requests', 'json')) || [];
  if (list.length >= 30) return json({ ok: false, error: 'The library has a lot of requests waiting. Please ask in person.' }, 429);
  list.push({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: new Date().toISOString(), by, a });
  await env.LOCKS.put('books:requests', JSON.stringify(list));
  await env.LOCKS.put(rk, String(n + 1), { expirationTtl: 3600 });
  return json({ ok: true });
}

function cleanSettings(s) {
  s = s || {}; const out = {};
  if (Array.isArray(s.campuses)) out.campuses = s.campuses.map(c => str(c, 30).trim()).filter(Boolean).slice(0, 4);
  if (s.travelNote != null) out.travelNote = str(s.travelNote, 400);
  if (s.idleSeconds != null) out.idleSeconds = Math.max(30, Math.min(600, parseInt(s.idleSeconds, 10) || 75));
  if (Array.isArray(s.assignments)) out.assignments = s.assignments.slice(0, 40).map(cleanAssign).filter(a => a.name);      // class assignment rules (kiosk: "I have to read one for class")
  if (s.newDays != null) out.newDays = Math.max(7, Math.min(180, parseInt(s.newDays, 10) || 30));
  if (s.peerMax != null) out.peerMax = Math.max(1, Math.min(60, parseInt(s.peerMax, 10) || 20));      // 🙌 how many books fit on the Peer Picks bookcase
  if (s.peerWeeks != null) out.peerWeeks = Math.max(1, Math.min(26, parseInt(s.peerWeeks, 10) || 4));      // weeks before a pick is flagged to go back
  if (s.lovedMin != null) out.lovedMin = Math.max(1, Math.min(100, parseInt(s.lovedMin, 10) || 5));
  if (s.sections && typeof s.sections === 'object') { out.sections = {}; Object.keys(s.sections).slice(0, 20).forEach(k => { out.sections[str(k, 10).replace(/[^A-Z]/g, '')] = str(s.sections[k], 200); }); }
  return out;
}

// ---------- the kiosk's anonymous counts ----------
const bump = (o, k, n) => { if (!k) return; o[k] = (o[k] || 0) + (n || 1); };
async function addEvent(req, env) {
  const text = await req.text(); if (text.length > 6000) return json({ ok: false }, 413);
  let e; try { e = JSON.parse(text); } catch (x) { return json({ ok: false }, 400); }
  const id = v => str(v, 80).replace(/[^a-z0-9-]/g, ''), ids = v => (Array.isArray(v) ? v : []).map(id).filter(Boolean).slice(0, 30);
  const key = 'books:stats:' + month(), st = (await env.LOCKS.get(key, 'json')) || { sessions: 0, searches: 0, noResult: 0, campus: {}, kind: {}, genres: {}, interests: {}, feel: {}, len: {}, series: {}, reader: {}, wants: {}, shown: {}, picked: {}, wanted: {}, days: {} };
  st.sessions++; st.searches += Math.min(50, +e.searches || 0); st.noResult += Math.min(50, +e.noResult || 0);
  bump(st.campus, str(e.campus, 30)); bump(st.kind, str(e.kind, 20).replace(/[^a-z]/g, ''));
  tags(e.genres, 6).forEach(g => bump(st.genres, g)); tags(e.interests, 25).forEach(i => bump(st.interests, i));
  bump(st.feel, str(e.feel, 12).replace(/[^a-z]/g, '')); bump(st.len, str(e.len, 12).replace(/[^a-z]/g, '')); bump(st.series, str(e.series, 12).replace(/[^a-z]/g, ''));
  st.reader = st.reader || {}; st.wants = st.wants || {}; bump(st.reader, str(e.reader, 12).replace(/[^a-z]/g, '')); tags(e.wants, 10).forEach(w => bump(st.wants, w)); st.used = st.used || {}; if (e.es) bump(st.used, 'spanish'); if (e.big) bump(st.used, 'bigtext'); if (e.kind === 'loved') bump(st.used, 'loved'); if (e.card) bump(st.used, 'shelfcard'); if (e.started) { st.unfinished = (st.unfinished || 0) + 1; }
  if (e.unmet) { st.unmet = st.unmet || {}; bump(st.unmet, str(e.unmet, 80).replace(/[^a-z:+]/g, '')); }
  if (Array.isArray(e.nmt)) { st.nmt = st.nmt || {}; e.nmt.slice(0, 8).forEach(x => bump(st.nmt, str(x, 12).replace(/[^a-z]/g, ''))); }
  if (e.aqr) bump(st.used, 'assignqr'); if (e.topic) bump(st.used, 'topiccard'); if (e.herenow) bump(st.used, 'herenow');
  if (e.lang) { st.blang = st.blang || {}; bump(st.blang, str(e.lang, 4).replace(/[^a-z]/g, '')); } if (e.quick) { st.quick = st.quick || {}; bump(st.quick, str(e.quick, 20).replace(/[^a-z]/g, '')); } if (e.back) bump(st.used, 'back'); if (e.pages) bump(st.used, 'pages');
  st.assign = st.assign || {}; bump(st.assign, str(e.assign, 40).replace(/[^a-z0-9-]/g, ''));
  ids(e.shown).forEach(b => bump(st.shown, b)); ids(e.picked).forEach(b => bump(st.picked, b)); ids(e.wantedOut).forEach(b => bump(st.wanted, b));
  bump(st.days, new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()));
  await env.LOCKS.put(key, JSON.stringify(st), { expirationTtl: 3 * 365 * 86400 });
  return json({ ok: true });
}

// ---------- students' thumbs up / down (from the QR page on their phone; one per book per phone, kept on the phone) ----------
// 📭 "It wasn't on the shelf" from the kiosk. Anonymous: just the book and the building. It NEVER changes the book's status;
// it waits in KV 'books:missing' = { 'id|campus': { id, campus, n, first, last } } for the librarians (What students tap).
async function addMissing(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown', rk = 'bkmiss:' + ip, n = +(await env.LOCKS.get(rk) || 0);
  if (n >= 10) return json({ ok: false, error: 'Thanks! We already have that.' }, 429);
  let e = {}; try { e = JSON.parse((await req.text()).slice(0, 500)); } catch (x) { return json({ ok: false }, 400); }
  const id = str(e.id, 80).replace(/[^a-z0-9-]/g, ''), campus = str(e.campus, 30).replace(/[^A-Za-z ]/g, '').trim();
  const db = await booksDb(env, req); if (!id || !campus || !(db.books || []).some(b => b.id === id)) return json({ ok: false }, 400);
  await env.LOCKS.put(rk, String(n + 1), { expirationTtl: 3600 });
  const list = (await env.LOCKS.get('books:missing', 'json')) || {}, k = id + '|' + campus, now = new Date().toISOString();
  list[k] = list[k] ? Object.assign(list[k], { n: list[k].n + 1, last: now }) : { id, campus, n: 1, first: now, last: now };
  const keys = Object.keys(list); if (keys.length > 200) keys.sort((a, b) => list[a].last < list[b].last ? -1 : 1).slice(0, keys.length - 200).forEach(x => delete list[x]);
  await env.LOCKS.put('books:missing', JSON.stringify(list));
  return json({ ok: true });
}
// KV 'books:votes' = { id: [up, down] }. A book is "loved" with at least settings.lovedMin thumbs up (default 5) and 75% or more of them up.
function lovedIds(votes, min) { return Object.keys(votes || {}).filter(id => { const [u, d] = votes[id]; return u >= min && u / (u + d) >= 0.75; }); }
async function addVote(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown', rk = 'bkvote:' + ip, n = +(await env.LOCKS.get(rk) || 0);
  if (n >= 60) return json({ ok: false, error: 'Too many taps. Try again later.' }, 429);
  let e = {}; try { e = JSON.parse((await req.text()).slice(0, 500)); } catch (x) { return json({ ok: false }, 400); }
  const id = str(e.id, 80).replace(/[^a-z0-9-]/g, ''), v = [1, -1, 0].includes(e.v) ? e.v : null, prev = [1, -1, 0].includes(e.prev) ? e.prev : 0;
  if (!id || v === null || v === prev) return json({ ok: false }, 400);
  const db = await booksDb(env, req); if (!(db.books || []).some(b => b.id === id && !b.hide)) return json({ ok: false }, 404);
  const votes = (await env.LOCKS.get('books:votes', 'json')) || {}, c = votes[id] || [0, 0];
  if (prev === 1) c[0] = Math.max(0, c[0] - 1); if (prev === -1) c[1] = Math.max(0, c[1] - 1);
  if (v === 1) c[0]++; if (v === -1) c[1]++;
  votes[id] = c; await env.LOCKS.put('books:votes', JSON.stringify(votes));
  await env.LOCKS.put(rk, String(n + 1), { expirationTtl: 3600 });
  return json({ ok: true });
}
// ---------- shelf maps: KV 'books:map:<campus>' = { img (a JPEG made small in the librarian's browser), spots: { FIC: {x, y} ... } in percent } ----------
const mapKey = c => 'books:map:' + str(c, 30).replace(/[^A-Za-z0-9 ]/g, '');

export async function booksRoute(req, env, url, p, h) {
  if (p === '/library/api/hold') {      // 📲 short address for the kiosk's Hold QR: forwards to the book in Mackin VISION (its record, else a title search)
    const id = str(url.searchParams.get('id'), 80).replace(/[^a-z0-9-]/g, ''), db = await booksDb(env, req), b = (db.books || []).find(x => x.id === id);
    const M = 'https://lths.mackinvision.com';
    if (!b) return Response.redirect(M + '/library/', 302);
    if (b.mk) return Response.redirect(M + '/library/home/resources/details/' + b.mk, 302);
    const t = String(b.t).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/:.*$/, '').trim();
    return Response.redirect(M + '/library/home/search?search=%5B%5D&facets=' + encodeURIComponent(JSON.stringify([{ field: 'title', terms: [], uuids: [], advancedSearchTerm: t }])) +
      '&useListInput=false&isReloadFacets=true&isFromMainSearchBox=true&isFederated=false&searchField=title&searchTerm=' + encodeURIComponent(t) + '&origin=', 302);
  }
  if (p === '/library/api/catalog') {
    const db = await booksDb(env, req), votes = (await env.LOCKS.get('books:votes', 'json')) || {};
    const st = db.settings || {}, maps = {};
    for (const c of (st.campuses || ['North', 'South'])) { const m = await env.LOCKS.get(mapKey(c), 'json'); if (m && m.img) maps[c] = { v: m.updated || '1', spots: m.spots || {} }; }
    return json({ updated: db.updated, catalogLive: !!db.catalogLive, settings: st, maps, loved: lovedIds(votes, st.lovedMin || 5), peer: (await env.LOCKS.get('books:peer', 'json')) || {}, books: (db.books || []).filter(b => !b.hide) }, 200, { 'cache-control': 'public, max-age=60' });
  }
  if (p === '/library/api/vote') return req.method === 'POST' ? addVote(req, env) : json({ error: 'POST only' }, 405);
  if (p === '/library/api/map') {      // the picture itself (big, so it is not in the catalog answer)
    const m = await env.LOCKS.get(mapKey(url.searchParams.get('c') || ''), 'json');
    return json(m && m.img ? { img: m.img, spots: m.spots || {}, updated: m.updated } : { img: '' }, 200, { 'cache-control': 'public, max-age=300' });
  }
  if (p === '/library/api/request') return req.method === 'POST' ? addRequest(req, env) : json({ error: 'POST only' }, 405);
  if (p === '/library/api/missing') return req.method === 'POST' ? addMissing(req, env) : json({ error: 'POST only' }, 405);
  if (p === '/library/api/event') return req.method === 'POST' ? addEvent(req, env) : json({ error: 'POST only' }, 405);
  if (!p.startsWith('/library/api/admin/')) return null;

  const what = p.slice('/library/api/admin/'.length), colleen = h && h.qOk ? await h.qOk(req, env) : false, lib = await libOk(req, env), P = await pw(env);
  if (what === 'me') return json({ colleen, librarian: lib, pwSet: !!(P && P.hash), salt: P ? P.salt : '' });
  if (what === 'login') {
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    const ip = req.headers.get('cf-connecting-ip') || 'unknown', failKey = 'bkfail:' + ip, fails = +(await env.LOCKS.get(failKey) || 0);
    if (fails >= MAX_FAILS) return json({ error: 'Too many wrong passwords. Wait 10 minutes and try again.' }, 429);
    let body = {}; try { body = JSON.parse(await req.text()); } catch (e) {}
    let ok = false; try { ok = !!(P && P.hash) && same(await sha256hex(b64(body.proof || '')), P.hash); } catch (e) {}
    if (!ok) { await env.LOCKS.put(failKey, String(fails + 1), { expirationTtl: FAIL_WINDOW }); return json({ error: 'That password is not right.' }, 403); }
    await env.LOCKS.delete(failKey);
    return json({ ok: true }, 200, { 'set-cookie': await cookieFor(env) });
  }
  if (what === 'logout') return json({ ok: true }, 200, { 'set-cookie': clearCookie });
  if (!colleen && !lib) return json({ error: 'Please sign in.' }, 401);

  if (what === 'password') {
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    let body = {}; try { body = JSON.parse(await req.text()); } catch (e) {}
    if (!/^[A-Za-z0-9+/=]{16,100}$/.test(body.salt || '') || !body.proof) return json({ error: 'That request was not readable.' }, 400);
    let hash; try { hash = await sha256hex(b64(body.proof)); } catch (e) { return json({ error: 'That request was not readable.' }, 400); }
    await env.LOCKS.put('books:pw', JSON.stringify({ salt: body.salt, hash, set: new Date().toISOString() }));
    return json({ ok: true }, 200, lib ? { 'set-cookie': await cookieFor(env) } : {});      // the librarian stays signed in after changing it
  }
  if (what === 'db') {
    if (req.method === 'GET') return json(await booksDb(env, req));
    if (req.method !== 'POST') return json({ error: 'GET or POST' }, 405);
    const text = await req.text(); if (text.length > 4e6) return json({ error: 'That is too big to save.' }, 413);
    let body; try { body = JSON.parse(text); } catch (e) { return json({ error: 'That request was not readable.' }, 400); }
    const cur = await booksDb(env, req);
    if (!cur.seed && (body.base || '') !== (cur.updated || '')) return json({ error: 'Someone else saved changes since you opened this page. Reload to see them, then make your change again.', conflict: true }, 409);
    const seen = new Set(), books = [];
    (Array.isArray(body.books) ? body.books : []).slice(0, 5000).forEach(b => { const c = cleanBook(b || {}); if (c && !seen.has(c.id)) { seen.add(c.id); books.push(c); } });
    const db = { v: 1, updated: new Date().toISOString(), books, settings: cleanSettings(body.settings), catalogLive: !!cur.catalogLive };
    await putDb(env, db);
    return json({ ok: true, updated: db.updated, count: books.length });
  }
  if (what === 'missing') {      // GET: the 📭 list · POST {key}: a librarian dealt with it (removes it)
    const list = (await env.LOCKS.get('books:missing', 'json')) || {};
    if (req.method === 'GET') return json({ missing: Object.keys(list).map(k => Object.assign({ key: k }, list[k])).sort((a, b) => a.last < b.last ? 1 : -1) });
    let e = {}; try { e = JSON.parse((await req.text()).slice(0, 300)); } catch (x) { return json({ error: 'That request was not readable.' }, 400); }
    delete list[str(e.key, 120)]; await env.LOCKS.put('books:missing', JSON.stringify(list)); return json({ ok: true });
  }
  if (what === 'peer') {      // 🙌 Peer Picks (the bookcase under the kiosk). GET: { North:[{id, why, at}], ... }
    // POST {campus, id, why, act:'add'|'remove'}: a librarian adds a returned book a student loved, or takes one off. Instant (no Save changes).
    const all = (await env.LOCKS.get('books:peer', 'json')) || {};
    if (req.method === 'GET') return json({ peer: all });
    let e = {}; try { e = JSON.parse((await req.text()).slice(0, 500)); } catch (x) { return json({ error: 'That request was not readable.' }, 400); }
    const db = await booksDb(env, req), st = db.settings || {}, campus = str(e.campus, 30).trim(), id = str(e.id, 80).replace(/[^a-z0-9-]/g, '');
    if (!(st.campuses || ['North', 'South']).includes(campus)) return json({ error: 'Which building?' }, 400);
    const list = (all[campus] || []).filter(x => x.id !== id);
    if (e.act === 'add') {
      if (!(db.books || []).some(b => b.id === id)) return json({ error: 'That book is not on the list.' }, 400);
      if (list.length >= (st.peerMax || 20)) return json({ error: 'The Peer Picks shelf is full (' + (st.peerMax || 20) + ' books). Take one off first.', full: true }, 409);
      list.push({ id, why: PEER_WHY.includes(e.why) ? e.why : '', at: new Date().toISOString() });
    } else if (e.act !== 'remove') return json({ error: 'add or remove' }, 400);
    all[campus] = list; await env.LOCKS.put('books:peer', JSON.stringify(all));
    return json({ ok: true, peer: all });
  }
  if (what === 'backups') {      // GET: the saved days · POST {day, base}: put that day's copy back (today's state is backed up first)
    if (req.method === 'GET') {
      const out = []; let cursor;
      do { const r = await env.LOCKS.list({ prefix: 'books:bak:', cursor }); r.keys.forEach(k => out.push(k.name.slice(10))); cursor = r.list_complete ? null : r.cursor; } while (cursor);
      const days = [];
      for (const d of out.sort().reverse().slice(0, 35)) { const b = await env.LOCKS.get('books:bak:' + d, 'json'); if (b) days.push({ day: d, books: (b.books || []).length, updated: b.updated || '' }); }
      return json({ backups: days });
    }
    let e = {}; try { e = JSON.parse((await req.text()).slice(0, 500)); } catch (x) { return json({ error: 'That request was not readable.' }, 400); }
    const cur = await booksDb(env, req);
    if (!cur.seed && (e.base || '') !== (cur.updated || '')) return json({ error: 'Someone else saved changes since you opened this page. Reload, then try again.', conflict: true }, 409);
    const b = /^\d{4}-\d{2}-\d{2}$/.test(e.day || '') ? await env.LOCKS.get('books:bak:' + e.day, 'json') : null;
    if (!b) return json({ error: 'That backup is gone.' }, 404);
    const db = Object.assign({}, b, { updated: new Date().toISOString(), catalogLive: !!cur.catalogLive });
    await putDb(env, db);
    return json({ ok: true, updated: db.updated, count: (db.books || []).length });
  }
  if (what === 'requests') {      // GET: waiting teacher requests · POST {id, act:'add'|'decline', base}: add puts it in Assignments (saved), decline drops it
    const list = (await env.LOCKS.get('books:requests', 'json')) || [];
    if (req.method === 'GET') return json({ requests: list });
    let e = {}; try { e = JSON.parse((await req.text()).slice(0, 2000)); } catch (x) { return json({ error: 'That request was not readable.' }, 400); }
    const r = list.find(x => x.id === e.id); if (!r) return json({ error: 'That request is gone already.' }, 404);
    if (e.act === 'add') {
      const cur = await booksDb(env, req);
      if (!cur.seed && (e.base || '') !== (cur.updated || '')) return json({ error: 'Someone else saved changes since you opened this page. Reload, then try again.', conflict: true }, 409);
      const st = cur.settings || {}, as = (st.assignments || []).slice(0, 39); as.push(Object.assign({}, r.a, { id: '' }));
      const db = { v: 1, updated: new Date().toISOString(), books: cur.books || [], settings: cleanSettings(Object.assign({}, st, { assignments: as })), catalogLive: !!cur.catalogLive };
      await putDb(env, db);
    } else if (e.act !== 'decline') return json({ error: 'add or decline' }, 400);
    await env.LOCKS.put('books:requests', JSON.stringify(list.filter(x => x.id !== e.id)));
    return json({ ok: true });
  }
  if (what === 'map') {
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    const text = await req.text(); if (text.length > 3e6) return json({ error: 'That picture is too big. Try a smaller one.' }, 413);
    let body = {}; try { body = JSON.parse(text); } catch (e) { return json({ error: 'That request was not readable.' }, 400); }
    const key = mapKey(body.campus || ''); if (key === 'books:map:') return json({ error: 'Which building?' }, 400);
    const cur = (await env.LOCKS.get(key, 'json')) || {}, spots = {};
    Object.keys(body.spots || {}).slice(0, 30).forEach(k => { const v = body.spots[k] || {}, x = +v.x, y = +v.y; if (x >= 0 && x <= 100 && y >= 0 && y <= 100) spots[str(k, 10).replace(/[^A-Z]/g, '')] = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }; });
    let img = cur.img || '';
    if (body.img === '') img = '';
    else if (typeof body.img === 'string') { if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(body.img)) return json({ error: 'That picture could not be read.' }, 400); img = body.img; }
    const m = { img, spots, updated: new Date().toISOString() };
    await env.LOCKS.put(key, JSON.stringify(m));
    return json({ ok: true, updated: m.updated });
  }
  if (what === 'stats') {
    const m = /^\d{4}-\d{2}$/.test(url.searchParams.get('m') || '') ? url.searchParams.get('m') : month();
    const months = []; let cursor;
    do { const r = await env.LOCKS.list({ prefix: 'books:stats:', cursor }); r.keys.forEach(k => months.push(k.name.slice(12))); cursor = r.list_complete ? null : r.cursor; } while (cursor);
    return json({ month: m, months: months.sort().reverse(), stats: await env.LOCKS.get('books:stats:' + m, 'json'), votes: (await env.LOCKS.get('books:votes', 'json')) || {} });
  }
  return json({ error: 'Not found' }, 404);
}
