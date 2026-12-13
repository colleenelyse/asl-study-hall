/* 2026-12-12 "Contact the creator": a small, quiet link at the bottom of the page that opens a short note form
   (Comment, Question, Recommendation, Thanks). Sent to POST /contact (contact-worker.js), which emails Colleen's school address.
   Use: <script src="../kit/contact.js" data-site="Human Anatomy & Physiology" defer></script>  (optional data-into="#someId" to choose where it goes) */
(function () {
  var me = document.currentScript, site = (me && me.getAttribute('data-site')) || document.title.replace(/\s*·.*$/, '');
  // 2026-12-12 Spanish: when the page is in Spanish (<html lang="es">, e.g. asl.cool/dmv with Español on), the box is in Spanish too.
  var ES = /^es/i.test(document.documentElement.lang || ''), T = function (en, es) { return ES ? es : en; };
  var SERVER_ES = { 'Write a few words first.': 'Primero escribe unas palabras.', 'That email address doesn’t look right. Fix it or leave it blank.': 'Ese correo electrónico no parece correcto. Corrígelo o déjalo en blanco.',
    'Thank you! That is a lot of notes for one day. Please try again tomorrow.': '¡Gracias! Son muchas notas para un día. Inténtalo de nuevo mañana.', 'Something went wrong. Please try again.': 'Algo salió mal. Inténtalo de nuevo.' };
  function el(t, a, h) { var e = document.createElement(t); for (var k in a || {}) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e; }
  var css = '.cc{margin:18px auto 8px;max-width:520px;text-align:center;font-size:.85rem;opacity:.75}.cc:focus-within,.cc.open{opacity:1}' +
    '.cc>button.cc-l{background:none;border:0;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:6px 8px;min-height:24px}' +
    '.cc-f{margin-top:8px;text-align:left;border:1px solid rgba(127,127,127,.35);border-radius:12px;padding:12px 14px}.cc-f p{margin:0 0 8px}' +
    '.cc-k{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;border:0;padding:0}.cc-k legend{padding:0;margin-bottom:6px}.cc-k label{border:1px solid rgba(127,127,127,.45);border-radius:999px;padding:4px 11px;cursor:pointer;min-height:24px;display:inline-flex;align-items:center}' +
    '.cc-k input{position:absolute;opacity:0;width:1px;height:1px}.cc-k input:checked+span{font-weight:700}.cc-k label:has(input:checked){background:rgba(127,127,127,.22);border-color:currentColor}.cc-k label:has(input:focus-visible){outline:2px solid currentColor;outline-offset:2px}' +
    '.cc-f textarea,.cc-f input[type=email],.cc-f input[type=text]{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;color:inherit;background:rgba(127,127,127,.12);border:1px solid rgba(127,127,127,.45);border-radius:8px;padding:8px 10px;margin:2px 0 8px}' +
    '.cc-f textarea{min-height:84px;resize:vertical}.cc-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cc-row button{font:inherit;font-weight:700;color:inherit;background:rgba(127,127,127,.2);border:1px solid rgba(127,127,127,.5);border-radius:8px;padding:7px 14px;cursor:pointer;min-height:36px}' +
    '.cc-row .cc-x{font-weight:400;background:none;border-color:transparent;text-decoration:underline}.cc-s{min-height:1.2em;margin-top:4px}.cc small{opacity:.8}@media print{.cc{display:none}}';
  var OPT = T('(optional)', '(opcional)'), SENT = T('Sent. Thank you!', 'Enviado. ¡Gracias!');
  function build() {
    if (document.querySelector('.cc')) return;
    document.head.appendChild(el('style', {}, css));
    var box = el('div', { 'class': 'cc' }), id = 'cc' + Math.random().toString(36).slice(2, 7);
    box.innerHTML = '<button type="button" class="cc-l" aria-expanded="false" aria-controls="' + id + '">💬 ' + T('Contact the creator', 'Contacta a la creadora') + '</button> · <button type="button" class="cc-l cc-ty" aria-controls="' + id + '">💛 ' + T('Say thanks', 'Da las gracias') + '</button>' +
      '<form class="cc-f" id="' + id + '" hidden novalidate><p>' + T('Questions, ideas, or thanks? I read every note.', '¿Preguntas, ideas o agradecimientos? Leo cada nota.') + '</p>' +
      '<fieldset class="cc-k"><legend>' + T('What kind of note?', '¿Qué tipo de nota?') + '</legend>' +
      [['comment', T('Comment', 'Comentario')], ['question', T('Question', 'Pregunta')], ['idea', T('Recommendation', 'Sugerencia')], ['thanks', T('Thanks', 'Gracias')]].map(function (k, i) {
        return '<label><input type="radio" name="cck" value="' + k[0] + '"' + (i ? '' : ' checked') + '><span>' + k[1] + '</span></label>'; }).join('') + '</fieldset>' +
      '<label for="' + id + 't" class="cc-tl">' + T('Your note', 'Tu nota') + '</label><textarea id="' + id + 't" maxlength="3000"></textarea>' +
      '<div class="cc-nm" hidden><label for="' + id + 'n">' + T('Your first name', 'Tu nombre') + ' <small>' + OPT + '</small></label><input type="text" id="' + id + 'n" maxlength="40" autocomplete="given-name"></div>' +
      '<label for="' + id + 'e" class="cc-el">' + T('Your email, only if you want an answer', 'Tu correo electrónico, solo si quieres una respuesta') + ' <small>' + OPT + '</small></label><input type="email" id="' + id + 'e" maxlength="120" autocomplete="email">' +
      '<div class="cc-row"><button type="submit">' + T('Send', 'Enviar') + '</button><button type="button" class="cc-x">' + T('Cancel', 'Cancelar') + '</button></div><div class="cc-s" role="status" aria-live="polite"></div></form>';
    var into = me && me.getAttribute('data-into'), host = (into && document.querySelector(into)) || document.querySelector('footer') || document.body;
    host.appendChild(box);
    var btn = box.querySelector('.cc-l'), f = box.querySelector('form'), ta = f.querySelector('textarea'), em = f.querySelector('input[type=email]'), st = f.querySelector('.cc-s'), go = f.querySelector('[type=submit]');
    var nm = f.querySelector('input[type=text]'), kindOf = function () { return (f.querySelector('input[name=cck]:checked') || {}).value; };
    function mode() { var ty = kindOf() === 'thanks'; f.querySelector('.cc-nm').hidden = !ty; f.querySelector('.cc-tl').innerHTML = ty ? T('A comment', 'Un comentario') + ' <small>' + OPT + '</small>' : T('Your note', 'Tu nota');
      f.querySelector('.cc-el').innerHTML = (ty ? T('Your email', 'Tu correo electrónico') : T('Your email, only if you want an answer', 'Tu correo electrónico, solo si quieres una respuesta')) + ' <small>' + OPT + '</small>'; }
    f.querySelector('.cc-k').addEventListener('change', mode);
    function show(on) { f.hidden = !on; box.classList.toggle('open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) ta.focus(); }
    btn.onclick = function () { show(f.hidden); };
    box.querySelector('.cc-ty').onclick = function () { f.querySelector('input[value=thanks]').checked = true; mode(); show(true); };      // 2026-12-12 thanks: comment, first name and email are all optional
    f.querySelector('.cc-x').onclick = function () { show(false); btn.focus(); };
    f.onsubmit = function (e) {
      e.preventDefault(); var text = ta.value.trim(), ty = kindOf() === 'thanks';
      if (!ty && text.length < 2) { st.textContent = T('Write a few words first.', 'Primero escribe unas palabras.'); ta.focus(); return; }
      go.disabled = true; st.textContent = T('Sending…', 'Enviando…');
      fetch('/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ site: site, page: location.pathname + location.hash, kind: (f.querySelector('input[name=cck]:checked') || {}).value, text: text, reply: em.value.trim(), name: ty ? nm.value.trim() : '' }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error ? (ES && SERVER_ES[j.error]) || j.error : T('Could not send. Please try again.', 'No se pudo enviar. Inténtalo de nuevo.')); }); })
        .then(function () { ta.value = ''; em.value = ''; nm.value = ''; st.textContent = SENT; setTimeout(function () { if (st.textContent === SENT) { show(false); st.textContent = ''; } }, 2500); })
        .catch(function (err) { st.textContent = (err && err.message && !/fetch/i.test(err.message)) ? err.message : T('Could not send. Check your internet and try again.', 'No se pudo enviar. Revisa tu conexión a internet e inténtalo de nuevo.'); })
        .then(function () { go.disabled = false; });
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
