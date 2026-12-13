/* 2026-12-12 "Contact the creator" (Colleen: a small, subtle area at the bottom of each page for comments, questions, recommendations and thanks,
   emailed to her school address). kit/contact.js sends POST /contact { site, page, kind, text, reply }.
   - Email: through the MAIL binding (wrangler.jsonc send_email, her verified school address). A copy is kept in KV for 1 year (ccn:) in case the email fails.
   - No names are asked for. "reply" is an optional email the visitor chooses to type so she can answer; it becomes the Reply-To.
   - At most 10 a day from one visitor (a one-way hash of their address, never the address). Never sent to any AI. */
const TO = 'cgibbons@d204.lths.net';      // must match the MAIL binding in wrangler.jsonc
const KINDS = { comment: 'Comment', question: 'Question', idea: 'Recommendation', thanks: 'Thanks' };
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const enc8 = s => '=?UTF-8?B?' + btoa(unescape(encodeURIComponent(s))) + '?=';

export async function contactRoute(req, env) {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  let b = {}; try { b = await req.json(); } catch (e) { return json({ error: 'Something went wrong. Please try again.' }, 400); }
  const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000b-\u001f]+/g, ' ').trim().slice(0, n);
  const text = s(b.text, 3000); if (text.length < 2) return json({ error: 'Write a few words first.' }, 400);
  const kind = KINDS[b.kind] ? b.kind : 'comment', site = s(b.site, 60).replace(/[^\w .&-]/g, ''), page = s(b.page, 120);
  let reply = s(b.reply, 120); if (reply && !/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/i.test(reply)) return json({ error: 'That email address doesn’t look right. Fix it or leave it blank.' }, 400);
  const ip = req.headers.get('cf-connecting-ip') || '', d = new Date().toISOString().slice(0, 10);
  const hb = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ccn|' + ip + '|' + d)), who = [...new Uint8Array(hb)].slice(0, 6).map(x => x.toString(16).padStart(2, '0')).join('');
  const rk = 'ccnn:' + who, n = Number(await env.LOCKS.get(rk) || 0); if (n >= 10) return json({ error: 'Thank you! That is a lot of notes for one day. Please try again tomorrow.' }, 429);
  await env.LOCKS.put(rk, String(n + 1), { expirationTtl: 86400 });
  const id = Date.now().toString(36) + '-' + who, item = { at: new Date().toISOString(), site, page, kind, text, reply };
  let mail = 'off';
  if (env.MAIL) {
    const subj = '[asl.cool] ' + KINDS[kind] + ' · ' + (site || 'a site');
    const body = ['Someone sent a ' + KINDS[kind].toLowerCase() + ' from the "Contact the creator" box.', '', 'Site: ' + (site || '?'), page ? 'Page: ' + page : '', 'Type: ' + KINDS[kind], '',
      text, '', reply ? 'They gave this email for a reply: ' + reply + ' (hit Reply to answer).' : 'They did not leave an email, so there is no way to reply.'].filter(x => x !== null).join('\r\n');
    const raw = ['From: ' + enc8('asl.cool Contact') + ' <contact@asl.cool>', 'To: ' + TO, reply ? 'Reply-To: ' + reply : '', 'Subject: ' + enc8(subj), 'Message-ID: <' + id + '@asl.cool>', 'Date: ' + new Date().toUTCString(),
      'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', btoa(unescape(encodeURIComponent(body))).replace(/.{76}/g, '$&\r\n')].filter((x, i, a) => x !== '' || i === a.length - 2).join('\r\n');
    try { const { EmailMessage } = await import('cloudflare:email'); await env.MAIL.send(new EmailMessage('contact@asl.cool', TO, raw)); mail = 'sent'; }
    catch (e) { mail = 'failed: ' + String((e && e.message) || e).slice(0, 120); }
  }
  item.mail = mail;
  await env.LOCKS.put('ccn:' + id, JSON.stringify(item), { expirationTtl: 365 * 86400 });
  return json({ ok: true });
}
