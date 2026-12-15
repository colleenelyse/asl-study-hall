/* asl.cool student kit: "There's a musical for that!" pop-up bubbles (2026-12-14). Colleen: a little tidbit, a nod to the site's creator who loves
   musicals; unobtrusive and cute, like a 90s Pop-Up Video info bubble. Wherever a lesson covers an event a musical portrays: which musical, how it
   shows the event, and a link to listen (the song tied to that event when there is one).

   Data: each site's broadway.js calls KBWAY.add({ '3.5': [ show, ... ] }) keyed by lesson number.
     show = { show, yr, by, blurb (1-2 sentences, no lyrics), truth (one short sentence), songs: [{ t, yt (official YouTube id, checked), who, note, lang: 1 = strong language }] }
   KBWAY.box(num) → html for one lesson ('' if none, or if the Teacher Portal switch 'broadway' is off). KBWAY.wire(root) pops the bubbles in as they scroll into view.
   Logo: kit/img/musical-for-that.png (Colleen’s marquee, added 2026-12-14; -sm for the shrunk tag). The ✕ shrinks every bubble to a small tag (remembered on this device). Plain ES5. */
(function () {
  var DATA = {}, LOGO = '../kit/img/musical-for-that.png?v=1', LOGO_SM = '../kit/img/musical-for-that-sm.png?v=1', KEY = 'kbw-small';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function on() { return !window.ASLF || window.ASLF.show('broadway'); }
  function small() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  var CSS =
    '.kbw{float:right;clear:right;width:300px;max-width:100%;margin:0 0 14px 16px;position:relative;font-size:.9rem;line-height:1.42;color:#3a1018}' +
    '.kbw-logo{display:block;width:100%;height:auto;position:relative;z-index:2;margin-bottom:-6px;filter:drop-shadow(2px 3px 0 rgba(0,0,0,.35))}' +
    '.kbw-b{background:#fff8ea;border:3px solid #7a1a2c;border-radius:14px;padding:12px 13px 10px;box-shadow:4px 4px 0 rgba(0,0,0,.35);position:relative;margin:0 6px}' +
    '.kbw-b:before{content:"";position:absolute;left:8px;right:8px;top:5px;height:3px;background:radial-gradient(circle,#e3a92e 1.4px,transparent 2px) 0 0/11px 3px repeat-x;opacity:.9}' +
    '.kbw-x{position:absolute;top:8px;right:6px;border:0;background:none;font-size:.95rem;line-height:1;cursor:pointer;color:#7a1a2c;padding:4px;border-radius:6px}' +
    '.kbw-x:focus-visible,.kbw a:focus-visible,.kbw-tag:focus-visible{outline:3px solid #e3a92e;outline-offset:2px}' +
    '.kbw-s{padding-right:14px}.kbw-s+.kbw-s{border-top:2px dotted #e3a92e;margin-top:8px;padding-top:8px;padding-right:0}' +
    '.kbw-t{font-weight:900;font-size:1rem;color:#7a1a2c}.kbw-t small{font-weight:600;font-size:.75rem;opacity:.8;margin-left:3px;color:#3a1018}' +
    '.kbw p{margin:3px 0}.kbw .kbw-tr{font-style:italic}' +
    '.kbw-l{display:inline-block;margin-top:4px;font-weight:800;color:#7a1a2c;text-decoration:none;border-bottom:2px solid #e3a92e}' +
    '.kbw-l:hover{border-bottom-color:#7a1a2c}.kbw-sp{font-weight:600;font-size:.8rem;margin-left:6px;color:#6b4b2c}' +
    '.kbw-lang{font-size:.68rem;font-weight:800;background:#7a1a2c;color:#fff8ea;border-radius:5px;padding:1px 5px;margin-left:5px;vertical-align:1px}' +
    '.kbw-tag{float:right;clear:right;margin:0 0 10px 12px;border:0;background:none;padding:0;cursor:pointer;border-radius:10px}' +
    '.kbw-tag img{display:block;width:150px;height:auto;filter:drop-shadow(2px 2px 0 rgba(0,0,0,.3))}' +
    '.kbw-tag:hover img{transform:rotate(-2deg) scale(1.04)}' +
    '.kbw.kbw-wait{transform:scale(.2);opacity:0}' +
    '.kbw.kbw-pop{animation:kbwPop .55s cubic-bezier(.2,1.7,.4,1) both;transform-origin:60% 20%}' +
    '@keyframes kbwPop{0%{transform:scale(.2) rotate(-8deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}' +
    '.kbw .sr-only,.kbw-tag .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}' +
    '@media (max-width:640px){.kbw{float:none;width:auto;max-width:360px;margin:6px auto 18px}.kbw-tag{float:none;margin:4px 0 10px}}' +
    '@media (prefers-reduced-motion: reduce){.kbw.kbw-wait{transform:none;opacity:1}.kbw.kbw-pop{animation:none}}';
  function css() { if (!document.getElementById('kbw-css')) { var s = document.createElement('style'); s.id = 'kbw-css'; s.textContent = CSS; document.head.appendChild(s); } }
  function yt(id) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id); }
  function sp(q) { return 'https://open.spotify.com/search/' + encodeURIComponent(q); }
  function songHtml(sh, s) {
    var q = s.t + ' ' + sh.show + ' ' + (s.who || 'Original Broadway Cast');
    return '<div>' + (s.yt ? '<a class="kbw-l" href="' + yt(s.yt) + '" target="_blank" rel="noopener">▶ Listen: “' + esc(s.t) + '”<span class="sr-only"> on YouTube (opens a new tab)</span></a>' : '<span class="kbw-l">🎵 “' + esc(s.t) + '”</span>') +
      (s.lang ? '<span class="kbw-lang" title="This song has strong language">strong language</span>' : '') +
      '<a class="kbw-sp" href="' + sp(q) + '" target="_blank" rel="noopener">Spotify<span class="sr-only"> search (opens a new tab)</span></a></div>';
  }
  function showHtml(sh) {
    return '<div class="kbw-s"><div class="kbw-t">' + esc(sh.show) + (sh.yr ? '<small>(' + esc(sh.yr) + ')</small>' : '') + '</div><p>' + esc(sh.blurb) + '</p>' +
      (sh.truth ? '<p class="kbw-tr">True story? ' + esc(sh.truth) + '</p>' : '') + (sh.songs || []).map(function (s) { return songHtml(sh, s); }).join('') + '</div>';
  }
  function bubble(num) {
    return '<aside class="kbw kbw-wait" data-kbw="' + esc(num) + '" aria-label="There’s a musical for that! Broadway meets history"><img class="kbw-logo" src="' + LOGO + '" alt="There’s a musical for that! Broadway meets history" width="640" height="258">' +
      '<div class="kbw-b"><button class="kbw-x" type="button" aria-label="Shrink the musical notes">✕</button>' + DATA[num].map(showHtml).join('') + '</div></aside>';
  }
  function tag(num) { return '<button class="kbw-tag" type="button" data-kbw-open="' + esc(num) + '" aria-label="There’s a musical for that! (show)"><img src="' + LOGO_SM + '" alt="" width="240" height="97"></button>'; }
  function popAll(root) {
    var els = (root || document).querySelectorAll('.kbw.kbw-wait');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.remove('kbw-wait'); e.classList.add('kbw-pop'); }); return; }
    var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.remove('kbw-wait'); en.target.classList.add('kbw-pop'); io.unobserve(en.target); } }); }, { threshold: 0.4 });
    els.forEach(function (e) { io.observe(e); });
  }
  document.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('.kbw-x');
    if (x) { var a = x.closest('.kbw'), n = a.getAttribute('data-kbw'); try { localStorage.setItem(KEY, '1'); } catch (er) {} a.outerHTML = tag(n); return; }
    var t = e.target.closest && e.target.closest('.kbw-tag');
    if (t) { var m = t.getAttribute('data-kbw-open'); try { localStorage.removeItem(KEY); } catch (er) {} var d = document.createElement('div'); d.innerHTML = bubble(m); var b = d.firstChild; t.parentNode.replaceChild(b, t); b.classList.remove('kbw-wait'); b.classList.add('kbw-pop'); var bx = b.querySelector('.kbw-x'); if (bx) bx.focus(); }
  });
  window.KBWAY = {
    add: function (o) { for (var k in o) DATA[k] = (DATA[k] || []).concat(o[k]); },
    has: function (num) { return on() && !!(DATA[num] && DATA[num].length); },
    box: function (num) { if (!on() || !DATA[num] || !DATA[num].length) return ''; css(); return small() ? tag(num) : bubble(num); },
    wire: function (root) { css(); popAll(root); },
    data: DATA
  };
})();
