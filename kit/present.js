/* asl.cool student kit: Present the cards (2026-12-11). One big flashcard at a time, for the projector in class.
   First built for Adulting (#/present); this is the shared version every site can use.
   KPRES.mount(el, o)
     o.cards     [[front, back], ...]  (html allowed)
     o.title     e.g. 'Unit 3 flashcards'
     o.back      ['#u/3', 'Unit 3']  where Return goes
     o.labels    ['Term', 'Definition'] (optional names for the two sides)
     o.readAloud true = show a 🔊 Read Aloud button (the browser's own voice)
     o.strings   (2026-12-11) words in another language: { key: text } for any key of S0 in mount; o.lang 'es-US' etc. for the read-aloud voice
   Keys: ← → move, space flips, Home / End jump, F = full screen. Nothing is saved or sent anywhere. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h).replace(/<br\s*\/?>/gi, '. '); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var voice = null;
  function pv() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); }); voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null; }
  if (window.speechSynthesis) { pv(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', pv); }
  function say(t, lang) { if (!window.speechSynthesis) return; if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; } var u = new SpeechSynthesisUtterance(t), v = voice;
    if (lang && !/^en/i.test(lang)) { u.lang = lang; v = speechSynthesis.getVoices().filter(function (x) { return x.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2).toLowerCase(); })[0] || null; }
    if (v) u.voice = v; u.rate = 0.92; speechSynthesis.speak(u); }

  var CSS = '' +
    '.kp{--kp-card:var(--k-surface,var(--card,#1b1e3a));--kp-card2:var(--k-surface2,var(--card2,var(--bg2,#232749)));--kp-ink:var(--k-ink,var(--ink,#eef0fa));--kp-mute:var(--k-mute,var(--mute,#a4aaca));--kp-line:var(--k-line,var(--line,#353a62));' +
    '--kp-acc:var(--k-accent,var(--accent,var(--acc,var(--purple,#a685f2))));--kp-accink:var(--k-accent-ink,var(--accink,#140c2e));--kp-bg:var(--k-bg,var(--bg,#12142a));color:var(--kp-ink);max-width:1200px;margin:0 auto}' +
    '.kp:fullscreen{max-width:none;background:var(--kp-bg);padding:24px;display:flex;flex-direction:column;overflow:auto}.kp:fullscreen .kp-stage{flex:1 1 auto;min-height:0}' +
    '.kp-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px}.kp-top h2{margin:0;font-size:clamp(20px,2.6vw,26px);flex:1 1 220px}.kp-n{font-size:17px;font-weight:800;color:var(--kp-mute);white-space:nowrap}' +
    '.kp-bar{height:8px;border-radius:999px;background:var(--kp-card2);overflow:hidden;margin:0 0 12px}.kp-bar i{display:block;height:100%;background:var(--kp-acc);transition:width .2s}' +
    '.kp-stage{min-height:min(56vh,540px);display:flex}' +
    '.kp-card{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;cursor:pointer;background:var(--kp-card);border:3px solid var(--kp-line);border-radius:22px;padding:clamp(18px,4vw,48px);color:var(--kp-ink);font:inherit;width:100%}' +
    '.kp-card:hover{border-color:var(--kp-acc)}.kp-card:focus-visible{outline:4px solid var(--kp-acc);outline-offset:3px}.kp-card.back{border-color:var(--kp-acc);background:color-mix(in srgb,var(--kp-acc) 10%,var(--kp-card))}' +
    '.kp-side{font-size:15px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--kp-mute)}' +
    '.kp-txt{font-size:clamp(30px,5vw,64px);font-weight:800;line-height:1.25;max-width:28ch}.kp-txt.m{font-size:clamp(24px,3.4vw,44px);font-weight:700;max-width:36ch}.kp-txt.l{font-size:clamp(20px,2.4vw,32px);font-weight:600;max-width:52ch;line-height:1.4}' +
    '.kp-txt img{max-width:100%;max-height:40vh}.kp-hint{font-size:15px;color:var(--kp-mute)}' +
    '.kp-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-top:14px}' +
    '.kp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;min-width:48px;padding:10px 20px;border-radius:12px;font-weight:700;font-size:18px;line-height:1.2;font-family:inherit;text-decoration:none;cursor:pointer;border:2px solid var(--kp-line);background:transparent;color:var(--kp-ink)}' +
    '.kp-btn:hover:not([disabled]){border-color:var(--kp-acc)}.kp-btn[disabled]{opacity:.4;cursor:default}.kp-btn.pri{background:var(--kp-acc);border-color:var(--kp-acc);color:var(--kp-accink)}' +
    '.kp-btn.ter{border-color:transparent;color:var(--kp-mute);font-size:16px}.kp-btn.ter:hover{color:var(--kp-ink);text-decoration:underline}.kp-btn:focus-visible{outline:3px solid var(--kp-acc);outline-offset:2px}' +
    '.kp-btn[aria-pressed=true]{border-color:var(--kp-acc);background:color-mix(in srgb,var(--kp-acc) 18%,transparent)}' +
    '.kp-keys{font-size:14px;color:var(--kp-mute);text-align:center;margin:10px 0 0}.kp-keys kbd{font-weight:700;font-size:13px;line-height:1;font-family:inherit;border:1px solid var(--kp-line);border-radius:5px;padding:2px 6px;background:var(--kp-card2)}' +
    '.kp:fullscreen .kp-ret{display:none}' +
    '@media (max-width:640px){.kp-stage{min-height:52vh}.kp-btn{flex:1 1 auto;padding:10px 12px}}' +
    '@media (prefers-reduced-motion:reduce){.kp-bar i{transition:none}}';
  function css() { if (document.getElementById('kp-css')) return; var s = document.createElement('style'); s.id = 'kp-css'; s.textContent = CSS; document.head.appendChild(s); }

  function mount(el, o) {
    css(); o = o || {};
    var S0 = { title: 'Present the cards', none: 'There are no cards here yet.', ret: 'Return to', prev: '‹ Back', prevL: 'Previous card', flip: 'Flip ↻', next: 'Next ›', nextL: 'Next card', shuffle: '🔀 Shuffle', first: 'Show {side} first',
      read: '🔊 Read Aloud', readL: 'Read aloud', full: '⛶ Full screen', move: 'move', flipK: 'flip', fullK: 'full screen', space: 'Space', card: 'Card {n} of {t}', hint: 'Click or press Space to flip', hintBack: 'Click or press Space to flip back',
      aria: '{side}: {text}. Card {n} of {t}. Press to flip.', front: 'Front', back: 'Back' };
    var SS = o.strings || {};      // 2026-12-11: other languages (dmv in Spanish)
    function S(k, v) { var t = SS[k] != null ? SS[k] : S0[k]; for (var x in (v || {})) t = t.split('{' + x + '}').join(v[x]); return t; }
    var all = (o.cards || []).filter(function (c) { return c && c[0] != null && c[1] != null; }), back = o.back || ['#', 'Home'], lab = o.labels || [S('front'), S('back')];
    if (!all.length) { el.innerHTML = '<div class="kp"><h2>🖥️ ' + S('title') + '</h2><p>' + S('none') + '</p><a class="kp-btn ter" href="' + esc(back[0]) + '">← ' + S('ret') + ' ' + esc(back[1]) + '</a></div>'; return; }
    var cards = all.slice(), n = 0, flipped = false, backFirst = false, shuf = false;
    el.innerHTML = '<div class="kp" tabindex="-1"><div class="kp-top"><h2>🖥️ ' + esc(o.title || S('title')) + '</h2><span class="kp-n" aria-live="polite"></span></div><div class="kp-bar" aria-hidden="true"><i></i></div>' +
      '<div class="kp-stage"><button type="button" class="kp-card" aria-describedby="kp-hint"></button></div>' +
      '<div class="kp-row"><button type="button" class="kp-btn" data-k="prev" aria-label="' + S('prevL') + '">' + S('prev') + '</button><button type="button" class="kp-btn pri" data-k="flip">' + S('flip') + '</button><button type="button" class="kp-btn" data-k="next" aria-label="' + S('nextL') + '">' + S('next') + '</button></div>' +
      '<div class="kp-row"><button type="button" class="kp-btn" data-k="shuf" aria-pressed="false">' + S('shuffle') + '</button><button type="button" class="kp-btn" data-k="side" aria-pressed="false">' + esc(S('first', { side: lab[1].toLowerCase() })) + '</button>' +
      (o.readAloud && window.speechSynthesis ? '<button type="button" class="kp-btn" data-k="say" aria-label="' + S('readL') + '">' + S('read') + '</button>' : '') +
      (document.fullscreenEnabled ? '<button type="button" class="kp-btn" data-k="full">' + S('full') + '</button>' : '') + '</div>' +
      '<p class="kp-keys" id="kp-hint"><kbd>←</kbd> <kbd>→</kbd> ' + S('move') + ' · <kbd>' + S('space') + '</kbd> ' + S('flipK') + (document.fullscreenEnabled ? ' · <kbd>F</kbd> ' + S('fullK') : '') + '</p>' +
      '<div class="kp-row kp-ret"><a class="kp-btn ter" href="' + esc(back[0]) + '">← ' + S('ret') + ' ' + esc(back[1]) + '</a></div></div>';
    var root = el.querySelector('.kp'), card = el.querySelector('.kp-card');
    function size(t) { var L = plain(t).length; return L > 160 ? ' l' : L > 60 ? ' m' : ''; }
    function draw() {
      var c = cards[n], showBack = flipped !== backFirst, t = showBack ? c[1] : c[0];
      card.classList.toggle('back', showBack);
      card.innerHTML = '<span class="kp-side">' + esc(showBack ? lab[1] : lab[0]) + '</span><span class="kp-txt' + size(t) + '">' + t + '</span><span class="kp-hint">' + S(flipped ? 'hintBack' : 'hint') + '</span>';
      card.setAttribute('aria-label', S('aria', { side: showBack ? lab[1] : lab[0], text: plain(t), n: n + 1, t: cards.length }));
      el.querySelector('.kp-n').textContent = S('card', { n: n + 1, t: cards.length });
      el.querySelector('.kp-bar i').style.width = ((n + 1) / cards.length * 100) + '%';
      el.querySelector('[data-k=prev]').disabled = n === 0; el.querySelector('[data-k=next]').disabled = n >= cards.length - 1;
    }
    function go(d) { var m = Math.max(0, Math.min(cards.length - 1, n + d)); if (m === n) return; n = m; flipped = false; if (window.speechSynthesis) speechSynthesis.cancel(); draw(); }
    function flip() { flipped = !flipped; draw(); }
    function full() { if (!document.fullscreenEnabled) return; if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(function () {}); }
    card.onclick = flip;
    el.querySelector('[data-k=prev]').onclick = function () { go(-1); };
    el.querySelector('[data-k=next]').onclick = function () { go(1); };
    el.querySelector('[data-k=flip]').onclick = flip;
    el.querySelector('[data-k=shuf]').onclick = function () { shuf = !shuf; this.setAttribute('aria-pressed', String(shuf)); cards = shuf ? shuffle(all) : all.slice(); n = 0; flipped = false; draw(); };
    el.querySelector('[data-k=side]').onclick = function () { backFirst = !backFirst; this.setAttribute('aria-pressed', String(backFirst)); flipped = false; draw(); };
    var sb = el.querySelector('[data-k=say]'); if (sb) sb.onclick = function () { var c = cards[n]; say(plain(flipped !== backFirst ? c[1] : c[0]), o.lang); };
    var fb = el.querySelector('[data-k=full]'); if (fb) fb.onclick = full;
    function key(e) {
      if (!root.isConnected) { document.removeEventListener('keydown', key); if (document.fullscreenElement === root) document.exitFullscreen(); return; }
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) return;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); go(1); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(-1); }
      else if (k === ' ' || k === 'Spacebar') { e.preventDefault(); flip(); }
      else if (k === 'Home') { e.preventDefault(); go(-n); }
      else if (k === 'End') { e.preventDefault(); go(cards.length); }
      else if (k === 'f' || k === 'F') { e.preventDefault(); full(); }
    }
    document.addEventListener('keydown', key);
    draw();
    setTimeout(function () { if (card.isConnected) try { card.focus({ preventScroll: true }); } catch (e) {} }, 120);      // after the site's own focus-the-heading step
  }
  window.KPRES = { mount: mount };
})();
