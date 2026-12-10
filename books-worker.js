/* 2026-12-09 Book Finder (asl.cool/library): the library kiosk's server part. Used by worker.js; never served (.assetsignore).
   KV 'books:db'      = { v, updated, books:[...], settings:{...}, catalogLive:false }. Until the first save: library/seed.json.
   KV 'books:pw'      = the LIBRARY password: { salt, hash } where hash = SHA-256 of PBKDF2(password, salt) made in the browser
                        (the password itself never reaches asl.cool). Colleen sets it on the librarian page (her own password cookie works there too).
   KV 'books:stats:YYYY-MM' = anonymous counts for the month: what students tapped, which books were shown and picked,
                        and which top matches were checked out ("wanted"). Never a name, never anything typed.
   Routes: GET /library/api/catalog (public; hidden books left out)   POST /library/api/event (the kiosk's counts)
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
    call: str(b.call, 60).trim(), sum: str(b.sum, 1200), sumEs: str(b.sumEs, 1200), cn: str(b.cn, 200), img: '', isbn: str(b.isbn, 20).replace(/[^0-9Xx]/g, ''), pick: !!b.pick, hide: !!b.hide };
  const img = str(b.img, 400); if (/^(https:\/\/|covers\/)[^\s"'<>]+$/.test(img)) out.img = img;
  return out.id && out.t ? out : null;
}
function cleanSettings(s) {
  s = s || {}; const out = {};
  if (Array.isArray(s.campuses)) out.campuses = s.campuses.map(c => str(c, 30).trim()).filter(Boolean).slice(0, 4);
  if (s.travelNote != null) out.travelNote = str(s.travelNote, 400);
  if (s.idleSeconds != null) out.idleSeconds = Math.max(30, Math.min(600, parseInt(s.idleSeconds, 10) || 75));
  if (s.sections && typeof s.sections === 'object') { out.sections = {}; Object.keys(s.sections).slice(0, 20).forEach(k => { out.sections[str(k, 10).replace(/[^A-Z]/g, '')] = str(s.sections[k], 200); }); }
  return out;
}

// ---------- the kiosk's anonymous counts ----------
const bump = (o, k, n) => { if (!k) return; o[k] = (o[k] || 0) + (n || 1); };
async function addEvent(req, env) {
  const text = await req.text(); if (text.length > 6000) return json({ ok: false }, 413);
  let e; try { e = JSON.parse(text); } catch (x) { return json({ ok: false }, 400); }
  const id = v => str(v, 80).replace(/[^a-z0-9-]/g, ''), ids = v => (Array.isArray(v) ? v : []).map(id).filter(Boolean).slice(0, 30);
  const key = 'books:stats:' + month(), st = (await env.LOCKS.get(key, 'json')) || { sessions: 0, searches: 0, noResult: 0, campus: {}, kind: {}, genres: {}, interests: {}, feel: {}, len: {}, series: {}, shown: {}, picked: {}, wanted: {}, days: {} };
  st.sessions++; st.searches += Math.min(50, +e.searches || 0); st.noResult += Math.min(50, +e.noResult || 0);
  bump(st.campus, str(e.campus, 30)); bump(st.kind, str(e.kind, 20).replace(/[^a-z]/g, ''));
  tags(e.genres, 6).forEach(g => bump(st.genres, g)); tags(e.interests, 25).forEach(i => bump(st.interests, i));
  bump(st.feel, str(e.feel, 12).replace(/[^a-z]/g, '')); bump(st.len, str(e.len, 12).replace(/[^a-z]/g, '')); bump(st.series, str(e.series, 12).replace(/[^a-z]/g, ''));
  ids(e.shown).forEach(b => bump(st.shown, b)); ids(e.picked).forEach(b => bump(st.picked, b)); ids(e.wantedOut).forEach(b => bump(st.wanted, b));
  bump(st.days, new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()));
  await env.LOCKS.put(key, JSON.stringify(st), { expirationTtl: 3 * 365 * 86400 });
  return json({ ok: true });
}

export async function booksRoute(req, env, url, p, h) {
  if (p === '/library/api/catalog') {
    const db = await booksDb(env, req);
    return json({ updated: db.updated, catalogLive: !!db.catalogLive, settings: db.settings || {}, books: (db.books || []).filter(b => !b.hide) }, 200, { 'cache-control': 'public, max-age=60' });
  }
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
    await env.LOCKS.put('books:db', JSON.stringify(db));
    return json({ ok: true, updated: db.updated, count: books.length });
  }
  if (what === 'stats') {
    const m = /^\d{4}-\d{2}$/.test(url.searchParams.get('m') || '') ? url.searchParams.get('m') : month();
    const months = []; let cursor;
    do { const r = await env.LOCKS.list({ prefix: 'books:stats:', cursor }); r.keys.forEach(k => months.push(k.name.slice(12))); cursor = r.list_complete ? null : r.cursor; } while (cursor);
    return json({ month: m, months: months.sort().reverse(), stats: await env.LOCKS.get('books:stats:' + m, 'json') });
  }
  return json({ error: 'Not found' }, 404);
}
