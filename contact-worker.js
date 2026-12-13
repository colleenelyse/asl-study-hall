/* 2026-12-12 "Contact the creator" (Colleen: a small, subtle area at the bottom of each page for comments, questions, recommendations and thanks,
   emailed to her school address). kit/contact.js sends POST /contact { site, page, kind, text, reply }.
   - Email: through the MAIL binding (wrangler.jsonc send_email, her verified school address). A copy is kept in KV for 1 year (ccn:) in case the email fails.
   - No names are asked for. "reply" is an optional email the visitor chooses to type so she can answer; it becomes the Reply-To.
   - 2026-12-12 Thanks (Colleen: "a menu tab on the left for thanks that collects thank yous … which class … a comment, a first name and or an email"):
     kind 'thanks' may come with no words at all and an optional first name (b.name). Thanks are kept with no end date; admin > Thanks lists them.
   - At most 10 a day from one visitor (a one-way hash of their address, never the address). Never sent to any AI. */
const TO = 'cgibbons@d204.lths.net';      // must match the MAIL binding in wrangler.jsonc
const KINDS = { comment: 'Comment', question: 'Question', idea: 'Recommendation', thanks: 'Thanks' };
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const enc8 = s => '=?UTF-8?B?' + btoa(unescape(encodeURIComponent(s))) + '?=';

export async function contactRoute(req, env) {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  let b = {}; try { b = await req.json(); } catch (e) { return json({ error: 'Something went wrong. Please try again.' }, 400); }
  const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]+/g, ' ').trim().slice(0, n);
  const kind = KINDS[b.kind] ? b.kind : 'comment', text = s(b.text, 3000); if (kind !== 'thanks' && text.length < 2) return json({ error: 'Write a few words first.' }, 400);
  const name = kind === 'thanks' ? s(b.name, 40).replace(/[^\p{L}\p{M} .'’-]/gu, '').trim() : '', site = s(b.site, 60).replace(/[^\w .&-]/g, ''), page = s(b.page, 120);
  let reply = s(b.reply, 120); if (reply && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(reply)) return json({ error: 'That email address doesn’t look right. Fix it or leave it blank.' }, 400);
  const ip = req.headers.get('cf-connecting-ip') || '', d = new Date().toISOString().slice(0, 10);
  const hb = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ccn|' + ip + '|' + d)), who = [...new Uint8Array(hb)].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
  const rk = 'ccnn:' + who, n = Number(await env.LOCKS.get(rk) || 0); if (n >= 10) return json({ error: 'Thank you! That is a lot of notes for one day. Please try again tomorrow.' }, 429);
  await env.LOCKS.put(rk, String(n + 1), { expirationTtl: 86400 });
  const id = Date.now().toString(36) + '-' + who, item = { at: new Date().toISOString(), site, page, kind, text, reply };
  if (name) item.name = name;
  let mail = 'off';
  if (env.MAIL) {
    const subj = '[asl.cool] ' + KINDS[kind] + (name ? ' from ' + name : '') + ' · ' + (site || 'a site');
    const body = ['Someone sent a ' + KINDS[kind].toLowerCase() + ' from the "Contact the creator" box.', '', 'Site: ' + (site || '?'), page ? 'Page: ' + page : '', 'Type: ' + KINDS[kind], '',
      kind === 'thanks' && name ? 'From: ' + name : null, kind === 'thanks' && !text ? '(No comment, just a thank you.)' : text, '', reply ? 'They gave this email for a reply: ' + reply + ' (hit Reply to answer).' : 'They did not leave an email, so there is no way to reply.'].filter(x => x !== null).join('\r\n');
    const raw = ['From: ' + enc8('asl.cool Contact') + ' <contact@asl.cool>', 'To: ' + TO, reply ? 'Reply-To: ' + reply : '', 'Subject: ' + enc8(subj), 'Message-ID: <' + id + '@asl.cool>', 'Date: ' + new Date().toUTCString(),
      'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', btoa(unescape(encodeURIComponent(body))).replace(/.{76}/g, '$&\r\n')].filter((x, i, a) => x !== '' || i === a.length - 2).join('\r\n');
    try { const { EmailMessage } = await import('cloudflare:email'); await env.MAIL.send(new EmailMessage('contact@asl.cool', TO, raw)); mail = 'sent'; }
    catch (e) { mail = 'failed: ' + String((e && e.message) || e).slice(0, 120); }
  }
  item.mail = mail;
  await env.LOCKS.put('ccn:' + id, JSON.stringify(item), kind === 'thanks' ? {} : { expirationTtl: 365 * 86400 });      // thanks are kept for good
  return json({ ok: true });
}

/* 2026-12-12 Colleen: "add the saved notes list to admin". asl.cool/admin > Contact notes, called by worker.js /admin/contact after her password proof.
   list: every saved note (ccn:), newest first. update: mark handled or not. delete: remove it. Notes still disappear by themselves after 1 year. */
const expOf = id => Math.floor(parseInt(String(id).split('-')[0], 36) / 1000) + 365 * 86400;
export async function contactAdmin(env, b) {
  if (b.action === 'list') {
    const keys = []; let cursor;
    do { const l = await env.LOCKS.list({ prefix: 'ccn:', cursor }); keys.push(...l.keys.map(k => k.name)); cursor = l.list_complete ? null : l.cursor; } while (cursor && keys.length < 2000);
    keys.sort().reverse();
    const notes = (await Promise.all(keys.slice(0, 500).map(async k => { const v = await env.LOCKS.get(k, 'json'); return v ? Object.assign({ id: k.slice(4) }, v) : null; }))).filter(Boolean);
    return json({ notes, kinds: KINDS });
  }
  const id = String(b.id || '').replace(/[^\w-]/g, '').slice(0, 40), v = id && await env.LOCKS.get('ccn:' + id, 'json');
  if (!v) return json({ error: 'That note isn’t there any more.' }, 404);
  if (b.action === 'update') {
    v.done = !!b.done;
    const exp = expOf(id), now = Math.floor(Date.now() / 1000);
    await env.LOCKS.put('ccn:' + id, JSON.stringify(v), v.kind === 'thanks' ? {} : exp > now + 60 ? { expiration: exp } : { expirationTtl: 86400 });
    return json({ ok: true, note: Object.assign({ id }, v) });
  }
  if (b.action === 'delete') { await env.LOCKS.delete('ccn:' + id); return json({ ok: true }); }
  return json({ error: 'Unknown action' }, 400);
}
