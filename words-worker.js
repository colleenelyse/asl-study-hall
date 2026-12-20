/* asl.cool/words: students preview sentences and tap the words they don't know (Colleen, 2026-12-19).
   Student page: words/index.html + words/sentences.json (plain files, so it loads fast).
   Her results: asl.cool/words/teacher (her password, same cookie as /colleen).
   Stored in the WordsRoom Durable Object. No names or emails: a random device code and a class period only. */
export const TAGS = ['none', 'heard', 'say', 'meaning', 'other', 'multi', 'peers'];

const reply = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clip = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

export class WordsRoom {
  constructor(ctx) {
    this.sql = ctx.storage.sql;
    this.ctx = ctx;
    this.sql.exec('CREATE TABLE IF NOT EXISTS setup (k TEXT PRIMARY KEY, v TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS seen (dev TEXT, sentence INTEGER, period TEXT, ts INTEGER, PRIMARY KEY (dev, sentence))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS flags (dev TEXT, sentence INTEGER, at INTEGER, phrase TEXT, tags TEXT, note TEXT, PRIMARY KEY (dev, sentence, at))');
  }
  setup() {
    const o = { code: '', open: '' };
    for (const r of this.sql.exec('SELECT k, v FROM setup').toArray()) o[r.k] = r.v;
    return { code: o.code, open: o.open === '1' };
  }
  async fetch(req) {
    const op = new URL(req.url).pathname.slice(1), b = req.method === 'POST' ? await req.json().catch(() => null) : {};
    if (!b) return reply({ error: 'That did not send. Try again.' }, 400);
    if (op === 'join' || op === 'answer') {
      const s = this.setup();
      if (!s.open) return reply({ error: 'This activity is closed right now.' }, 403);
      if (clip(b.code, 20).toLowerCase() !== s.code.toLowerCase()) return reply({ error: 'That class code is not right.' }, 403);
      if (op === 'join') return reply({ ok: true });
      return this.answer(b);
    }
    if (op === 'setup') {
      if (req.method === 'POST') {
        const code = clip(b.code, 20);
        if (b.open && !code) return reply({ error: 'Type a class code before you open it.' }, 400);
        for (const [k, v] of [['code', code], ['open', b.open ? '1' : '']]) this.sql.exec('INSERT OR REPLACE INTO setup VALUES (?, ?)', k, v);
      }
      return reply(this.setup());
    }
    if (op === 'data') return reply({
      seen: this.sql.exec('SELECT dev, sentence, period, ts FROM seen').toArray(),
      flags: this.sql.exec('SELECT dev, sentence, at, phrase, tags, note FROM flags').toArray()
    });
    return reply({ error: 'Not found' }, 404);
  }
  /* one sentence from one device; sending it again replaces the earlier answer */
  answer(b) {
    const dev = clip(b.dev, 40), sentence = Math.floor(Number(b.sentence)), period = clip(b.period, 2);
    if (!/^[a-z0-9]{8,40}$/.test(dev) || !(sentence >= 1 && sentence <= 999) || !/^[1-9]$/.test(period) || !Array.isArray(b.flags)) return reply({ error: 'That did not send. Try again.' }, 400);
    this.ctx.storage.transactionSync(() => {
      this.sql.exec('INSERT OR REPLACE INTO seen VALUES (?, ?, ?, ?)', dev, sentence, period, Date.now());
      this.sql.exec('DELETE FROM flags WHERE dev = ? AND sentence = ?', dev, sentence);
      for (const f of b.flags.slice(0, 60)) {
        const phrase = clip(f && f.phrase, 80), at = Math.floor(Number(f && f.at)), tags = TAGS.filter(t => Array.isArray(f.tags) && f.tags.includes(t));
        if (phrase && at >= 0 && at < 200 && tags.length) this.sql.exec('INSERT OR REPLACE INTO flags VALUES (?, ?, ?, ?, ?, ?)', dev, sentence, at, phrase, tags.join(' '), clip(f.note, 200));
      }
    });
    return reply({ ok: true });
  }
}

export async function wordsRoute(req, env, url, p, { qOk, qGate }) {
  const room = () => env.WORDS.get(env.WORDS.idFromName('words'));
  const pass = async op => room().fetch(new Request('https://words/' + op, req.method === 'POST' ? { method: 'POST', body: await req.text() } : {}));
  if (p === '/words/api/join' || p === '/words/api/answer') {
    if (req.method !== 'POST') return reply({ error: 'POST only' }, 405);
    if (+req.headers.get('content-length') > 20000) return reply({ error: 'Too long.' }, 413);
    return pass(p.slice('/words/api/'.length));
  }
  if (p === '/words/teacher' || p.startsWith('/words/teacher/')) {
    if (!(await qOk(req, env))) return qGate();
    if (p === '/words/teacher') return Response.redirect(url.origin + '/words/teacher/', 301);
    if (p === '/words/teacher/setup.json') return pass('setup');
    if (p === '/words/teacher/data.json') return pass('data');
    const r = await env.ASSETS.fetch(new Request(new URL('/_colleen/words-results', url), req));
    const h = new Headers(r.headers); h.set('cache-control', 'no-store'); h.set('x-robots-tag', 'noindex, nofollow');
    return new Response(r.body, { status: r.status, headers: h });
  }
  return null;
}
