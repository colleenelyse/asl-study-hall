/* Class games for the Illinois permit course (asl.cool/dmv #/class and #/join, 2026-12-09, Colleen: "Build all five").
   A separate, simple room (its own Durable Object class, DmvRoom), so ASL Study's live games (rt/live.js) are not touched.
   The teacher's projector runs the game; this room only passes messages along and remembers the last board.
   No names or emails come here: a student is a number (p1, p2...) and a random token their own browser keeps.
   Routes (worker.js sends /rt/dmv/<5-digit code>/... here):
     POST /setup {k}            the projector opens the room; k = its secret (32 hex). 409 if the code is in use.
     POST /peek                 { ok } does this code have a game? (the Join page checks before connecting)
     POST /end   {k}            the teacher closed the game
     GET  /ws?role=host&k=...   the projector
     GET  /ws?role=p&tok=...    a student (tok = 16-40 letters/digits, kept in their browser so a reload keeps their number)
   Messages: host -> {a:'pub', s} (the board every student sees) | {a:'ping'}
             student -> {a:'ans', r, v} (an answer for round r; the newest one counts) | {a:'hi'}
             room -> host {t:'roster', ids, on, ans} | {t:'join', id} | {t:'left', id} | {t:'ans', id, r, v}
             room -> student {t:'me', id} | {t:'s', s} (s.res.ok holds only that student's own result) | {t:'got', r} | {t:'over'} */
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const same = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const MAX_P = 80, LIFE = 8 * 3600e3;

export class DmvRoom {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.s = null;
    ctx.blockConcurrencyWhile(async () => { this.s = (await ctx.storage.get('s')) || null; }); }
  async save() { if (this.s) await this.ctx.storage.put('s', this.s); }
  socks(tag) { return this.ctx.getWebSockets(tag); }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) {} }
  toHost(o) { this.socks('host').forEach(ws => this.send(ws, o)); }
  // each student device gets only its OWN right/wrong (audit 2026-12-10): res.ok is narrowed to { [id]: value }
  view(id) { const p = this.s && this.s.pub; if (!p || !p.res || !p.res.ok || typeof p.res.ok !== 'object') return p;
    const ok = {}; if (id && p.res.ok[id] !== undefined) ok[id] = p.res.ok[id]; return Object.assign({}, p, { res: Object.assign({}, p.res, { ok }) }); }
  online() { const on = {}; this.socks('p').forEach(ws => { const a = ws.deserializeAttachment(); if (a && a.id) on[a.id] = 1; }); return on; }

  async fetch(req) {
    const url = new URL(req.url), op = url.pathname.split('/').pop();
    if (op === 'ws') return this.connect(req, url);
    if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
    let body = {}; try { body = await req.json(); } catch (e) {}
    if (this.s && Date.now() - this.s.made > LIFE) { await this.wipe(); }
    if (op === 'peek') return json({ ok: !!this.s });
    if (op === 'setup') {
      const k = String(body.k || '');
      if (!/^[a-f0-9]{32}$/.test(k)) return json({ error: 'bad key' }, 400);
      if (this.s && this.s.k !== k) return json({ error: 'taken' }, 409);
      if (!this.s) { this.s = { k, made: Date.now(), n: 0, ids: {}, pub: null, r: null, ans: {} }; await this.save(); await this.ctx.storage.setAlarm(Date.now() + LIFE); }
      return json({ ok: true });
    }
    if (op === 'end') {
      if (!this.s || !same(String(body.k || ''), this.s.k)) return json({ error: 'no room' }, 404);
      await this.wipe(); return json({ ok: true });
    }
    return json({ error: 'unknown' }, 404);
  }
  async wipe() { this.socks().forEach(ws => { this.send(ws, { t: 'over' }); try { ws.close(1000, 'over'); } catch (e) {} }); await this.ctx.storage.deleteAll(); this.s = null; }

  async connect(req, url) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('websocket only', { status: 426 });
    if (!this.s) return new Response('no room', { status: 404 });
    const role = url.searchParams.get('role'), pair = new WebSocketPair(), [client, server] = Object.values(pair);
    if (role === 'host') {
      if (!same(url.searchParams.get('k') || '', this.s.k)) return new Response('not allowed', { status: 403 });
      this.ctx.acceptWebSocket(server, ['host']); server.serializeAttachment({ host: 1 });
      this.send(server, { t: 'roster', ids: Object.values(this.s.ids), on: this.online(), r: this.s.r, ans: this.s.ans });
      return new Response(null, { status: 101, webSocket: client });
    }
    const tok = url.searchParams.get('tok') || '';
    if (role !== 'p' || !/^[A-Za-z0-9]{16,40}$/.test(tok)) return new Response('bad join', { status: 400 });
    let id = this.s.ids[tok];
    if (!id) { if (this.s.n >= MAX_P) return new Response('full', { status: 409 }); id = 'p' + (++this.s.n); this.s.ids[tok] = id; await this.save(); }
    this.ctx.acceptWebSocket(server, ['p', id]); server.serializeAttachment({ id });
    this.send(server, { t: 'me', id });
    if (this.s.pub) this.send(server, { t: 's', s: this.view(id) });
    if (this.s.ans[id] !== undefined) this.send(server, { t: 'got', r: this.s.r, v: this.s.ans[id] });
    this.toHost({ t: 'join', id });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    if (!this.s) { this.send(ws, { t: 'over' }); return; }
    const a = ws.deserializeAttachment() || {};
    if (typeof raw !== 'string' || raw.length > (a.host ? 200000 : 4000)) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (a.host) {
      if (m.a === 'pub' && m.s && typeof m.s === 'object') {
        const r = m.s.r == null ? null : String(m.s.r);
        if (r !== this.s.r) { this.s.r = r; this.s.ans = {}; }      // a new round: last round's answers are dropped
        this.s.pub = m.s; await this.save();
        this.socks('p').forEach(x => { const xa = x.deserializeAttachment() || {}; this.send(x, { t: 's', s: this.view(xa.id) }); });
      }
      if (m.a === 'ping') this.send(ws, { t: 'pong' });
      return;
    }
    if (m.a === 'ans') {
      const p = this.s.pub;
      if (!p || !p.open || String(m.r) !== this.s.r) return;      // only while the round is open
      this.s.ans[a.id] = m.v; await this.save();
      this.toHost({ t: 'ans', id: a.id, r: this.s.r, v: m.v });
      this.send(ws, { t: 'got', r: this.s.r, v: m.v });
      return;
    }
    if (m.a === 'hi' && this.s.pub) this.send(ws, { t: 's', s: this.view(a.id) });
  }
  async webSocketClose(ws) { const a = ws.deserializeAttachment() || {}; try { ws.close(); } catch (e) {}
    if (a.id && !this.socks(a.id).some(x => x !== ws && x.readyState === 1)) this.toHost({ t: 'left', id: a.id }); }
  async webSocketError(ws) { try { ws.close(); } catch (e) {} }
  async alarm() { if (this.s && Date.now() - this.s.made >= LIFE - 1000) await this.wipe(); else if (this.s) await this.ctx.storage.setAlarm(this.s.made + LIFE); }
}

/* worker.js: asl.cool/rt/dmv/<code>/<op> -> that room */
export function dmvRoute(req, env, url) {
  const m = url.pathname.match(/^\/rt\/dmv\/(\d{5})\/(setup|peek|end|ws)$/);
  if (!m) return json({ error: 'not found' }, 404);
  return env.DMV.get(env.DMV.idFromName('dmv-' + m[1])).fetch(req);
}
