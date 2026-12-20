/* asl.cool/four: Four of a Kind, the ASL 2 sorting game (2026-12-19). Her puzzles are one KV value; anyone may read them
   (the game needs them), saving takes her password (same cookie as /colleen). Editor: asl.cool/four/edit. No student data. */
const reply = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clip = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

/* 4 groups of 4 filled tiles each, or the puzzle is refused */
export function clean(list) {
  if (!Array.isArray(list) || list.length > 100) return null;
  const out = [];
  for (const p of list) {
    const groups = (p && Array.isArray(p.groups) ? p.groups : []).map(g => ({ link: clip(g && g.link, 80), tiles: (g && Array.isArray(g.tiles) ? g.tiles : []).map(t => clip(t, 500)).filter(Boolean) }));
    if (!clip(p && p.name, 60) || groups.length !== 4 || groups.some(g => g.tiles.length !== 4)) return null;
    out.push({ name: clip(p.name, 60), groups });
  }
  return out;
}

export async function fourRoute(req, env, url, p, { qOk, qGate }) {
  if (p === '/four/puzzles.json') return reply(JSON.parse(await env.LOCKS.get('four-puzzles') || '[]'));
  if (p === '/four/edit' || p.startsWith('/four/edit/')) {
    if (!(await qOk(req, env))) return qGate();
    if (p === '/four/edit') return Response.redirect(url.origin + '/four/edit/', 301);
    if (p === '/four/edit/save') {
      if (req.method !== 'POST') return reply({ error: 'POST only' }, 405);
      const list = clean(await req.json().catch(() => null));
      if (!list) return reply({ error: 'Each puzzle needs a name and 4 groups of 4.' }, 400);
      await env.LOCKS.put('four-puzzles', JSON.stringify(list));
      return reply({ ok: true });
    }
    const r = await env.ASSETS.fetch(new Request(new URL('/_colleen/four-edit', url), req));
    const h = new Headers(r.headers); h.set('cache-control', 'no-store'); h.set('x-robots-tag', 'noindex, nofollow');
    return new Response(r.body, { status: r.status, headers: h });
  }
  return null;
}
