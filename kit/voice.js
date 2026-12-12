/* asl.cool student kit: a better read-aloud voice (2026-12-12, Colleen: "overall, the current voice is bad for the read aloud button").
   Every site's 🔊 button uses the device's own voices (speechSynthesis: free, nothing is sent to us). The old code took the first
   American English voice stored on the device, which is often the most robotic one (on a Mac it can even be a joke voice like "Albert").

   Load this before the site's own scripts. It:
   1. ranks the device's voices and picks the most natural one for the language being read
      (Natural/Neural voices in Edge and on new Chromebooks, Google US English in Chrome, Premium/Enhanced voices on Apple devices),
      skipping joke and robot voices;
   2. puts that voice on every utterance the page speaks (it wraps speechSynthesis.speak, so no site code has to change);
   3. reads long text in sentence-sized pieces when the voice is an online one (Chrome's online voices stop after about 15 seconds),
      while the page still gets one start and one end event;
   4. adds a small "🗣️ Reading voice" button above the "For teachers" line, where a student can try the good voices and keep one
      (saved on this device only).
   A site that has its own voice setting (Adulting) sets window.KVOICE_SITE_PICKS = true and uses KVOICE.pick() itself.
   KVOICE.pick(lang) → best SpeechSynthesisVoice or null.   KVOICE.list(lang) → good voices, best first.   KVOICE.open() → the picker. */
(function () {
  var syn = window.speechSynthesis; if (!syn || window.KVOICE) return;
  var KEY = 'kvoice-';
  var JOKE = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Pipe Organ|Princess)\b/i;
  var OLDROBOT = /\b(Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley|eSpeak|espeak)\b/i;
  var APPLE_GOOD = /\b(Samantha|Ava|Allison|Zoe|Evan|Nathan|Tom|Susan|Joelle|Noelle|Nicky|Aaron|Paulina|Monica|M[oó]nica|Juan|Diego|Isabela|Marisol|Angelica|Angélica)\b/i;
  function lang2(l) { return String(l || 'en').slice(0, 2).toLowerCase(); }
  function score(v, want) {
    var n = v.name || '', s = 0, l = String(v.lang || '').replace('_', '-').toLowerCase();
    if (JOKE.test(n)) return -1000;
    if (/natural|neural/i.test(n)) s += 100;                          // Edge "Microsoft Aria Online (Natural)", ChromeOS "(Natural)"
    else if (/^Google /i.test(n)) s += /US English|español de Estados Unidos/i.test(n) ? 90 : 75;
    else if (/Premium/i.test(n)) s += 88;
    else if (/Enhanced/i.test(n)) s += 82;
    else if (/Online/i.test(n)) s += 80;
    else if (APPLE_GOOD.test(n)) s += /Samantha|Paulina|M[oó]nica/i.test(n) ? 55 : 50;
    else if (/Microsoft/i.test(n)) s += 30;                           // Zira, David: plain but clear
    else if (/Chrome OS/i.test(n)) s += 15;
    if (OLDROBOT.test(n)) s -= 200;
    if (want && l === want.toLowerCase()) s += 20;                    // en-US over en-GB when the page asks for en-US
    else if (lang2(want) === 'en' && /^en-us/.test(l)) s += 15;
    else if (lang2(want) === 'es' && /^es-(us|mx|419)/.test(l)) s += 10;
    return s;
  }
  function all(lang) { var L = lang2(lang); return (syn.getVoices() || []).filter(function (v) { return lang2(v.lang) === L; }); }
  function list(lang) { return all(lang).map(function (v) { return { v: v, s: score(v, lang) }; }).filter(function (x) { return x.s > -100; }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.v; }); }
  function saved(lang) { try { return localStorage.getItem(KEY + lang2(lang)) || ''; } catch (e) { return ''; } }
  function pick(lang) {
    lang = lang || 'en-US'; var vs = all(lang); if (!vs.length) return null;
    var mine = saved(lang); if (mine) { var m = vs.filter(function (v) { return v.voiceURI === mine || v.name === mine; })[0]; if (m) return m; }
    return list(lang)[0] || null;
  }
  syn.getVoices(); if (syn.addEventListener) syn.addEventListener('voiceschanged', function () {});

  /* long text in pieces for online voices */
  function pieces(t) {
    var out = [], parts = String(t).match(/[^.!?;:\n]+[.!?;:]*[\s\n]*|[\n]+/g) || [t], cur = '';
    parts.forEach(function (p) { if ((cur + p).length > 200 && cur) { out.push(cur); cur = ''; } cur += p; });
    if (cur.trim()) out.push(cur);
    return out.filter(function (x) { return x.trim(); });
  }
  var orig = syn.speak.bind(syn);
  syn.speak = function (u) {
    try {
      if (window.KVOICE_SITE_PICKS || !u || u.__kv) return orig(u);
      var lang = u.lang || (u.voice && u.voice.lang) || document.documentElement.lang || 'en-US';
      var v = pick(lang); if (v) { u.voice = v; u.lang = v.lang; }
      var text = u.text || '';
      if (v && !v.localService && text.length > 220) {
        var ps = pieces(text);
        if (ps.length > 1) {
          var errored = false, fire = function (type) { try { u.dispatchEvent(new Event(type)); } catch (e) {} };
          ps.forEach(function (t, i) {
            var c = new SpeechSynthesisUtterance(t); c.__kv = 1; c.voice = v; c.lang = v.lang; c.rate = u.rate; c.pitch = u.pitch; c.volume = u.volume;
            if (i === 0) c.onstart = function () { fire('start'); };
            if (i === ps.length - 1) c.onend = function () { fire('end'); };
            c.onerror = function () { if (!errored) { errored = true; fire('error'); } };
            orig(c);
          });
          return;
        }
      }
    } catch (e) {}
    return orig(u);
  };

  /* the picker */
  var CSS = '.kv-btn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid var(--k-line,var(--line,rgba(128,128,160,.45)));background:transparent;color:inherit;font:inherit;font-size:15px;font-weight:700;cursor:pointer;opacity:.9}' +
    '.kv-btn:hover{opacity:1;text-decoration:underline}.kv-wrap{text-align:center;margin:10px 16px 0}' +
    '.kv-dlg{border:0;border-radius:18px;padding:0;max-width:min(520px,94vw);width:520px;background:var(--k-surface,var(--card,#1b1e3a));color:var(--k-ink,var(--ink,#eef0fa));box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
    '.kv-dlg::backdrop{background:rgba(5,6,15,.6)}.kv-in{padding:18px 18px 14px}.kv-in h2{margin:0 0 4px;font-size:21px}.kv-in p{margin:0 0 12px;opacity:.85;font-size:15px;line-height:1.4}' +
    '.kv-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1px solid var(--k-line,var(--line,rgba(128,128,160,.35)));margin:0 0 8px}' +
    '.kv-row.on{border-color:var(--k-accent,var(--purple,#a685f2));box-shadow:inset 0 0 0 1px var(--k-accent,var(--purple,#a685f2))}.kv-row b{flex:1;font-size:15.5px;min-width:0;overflow-wrap:anywhere}.kv-row small{display:block;font-weight:400;opacity:.75;font-size:13px}' +
    '.kv-row button,.kv-foot button{min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--k-line,var(--line,rgba(128,128,160,.45)));background:var(--k-surface2,var(--card2,rgba(128,128,160,.12)));color:inherit;font:inherit;font-weight:700;cursor:pointer}' +
    '.kv-row button.use{background:var(--k-accent,var(--purple,#a685f2));color:#0d0f20;border-color:transparent}.kv-list{max-height:min(52vh,420px);overflow:auto}.kv-foot{display:flex;justify-content:space-between;gap:8px;margin-top:10px}';
  function css() { if (document.getElementById('kv-css')) return; var s = document.createElement('style'); s.id = 'kv-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nice(v) { return v.name.replace(/^Microsoft\s+/, '').replace(/\s*Online\s*/, ' ').replace(/\s*-\s*English.*$/, '').replace(/\s+/g, ' ').trim(); }
  function open() {
    css(); var lang = 'en-US', d = document.getElementById('kv-dlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'kv-dlg'; d.className = 'kv-dlg'; d.setAttribute('aria-labelledby', 'kv-h'); document.body.appendChild(d); }
    function draw() {
      var vs = list(lang).slice(0, 8), cur = pick(lang), mine = saved(lang);
      d.innerHTML = '<div class="kv-in"><h2 id="kv-h">🗣️ Reading voice</h2><p>Pick the voice the 🔊 buttons use. These are the voices on this device, best first. Your choice is saved on this device only.</p>' +
        (vs.length ? '<div class="kv-list">' + vs.map(function (v, i) { var on = cur && v.voiceURI === cur.voiceURI;
          return '<div class="kv-row' + (on ? ' on' : '') + '"><b>' + esc(nice(v)) + (i === 0 ? ' <small>Best on this device</small>' : '') + (on ? ' <small>✓ In use</small>' : '') + '</b><button type="button" data-try="' + i + '">▶ Try</button>' + (on ? '' : '<button type="button" class="use" data-use="' + i + '">Use</button>') + '</div>'; }).join('') + '</div>'
          : '<p>This device has no reading voices yet. Try again in a moment, or check the device’s speech settings.</p>') +
        '<div class="kv-foot"><button type="button" data-reset' + (mine ? '' : ' disabled style="opacity:.6;cursor:default"') + '>' + (mine ? 'Go back to the best voice' : 'Best voice is picked for you') + '</button><button type="button" data-close>Done</button></div></div>';
      d.querySelectorAll('[data-try]').forEach(function (b) { b.onclick = function () { syn.cancel(); var u = new SpeechSynthesisUtterance('Hi! This is how I sound when I read to you.'); u.__kv = 1; u.voice = vs[+b.dataset.try]; u.lang = u.voice.lang; u.rate = 0.95; orig(u); }; });
      d.querySelectorAll('[data-use]').forEach(function (b) { b.onclick = function () { try { localStorage.setItem(KEY + 'en', vs[+b.dataset.use].voiceURI); } catch (e) {} draw(); }; });
      d.querySelector('[data-reset]').onclick = function () { try { localStorage.removeItem(KEY + 'en'); } catch (e) {} draw(); };
      d.querySelector('[data-close]').onclick = function () { syn.cancel(); d.close(); };
    }
    draw(); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function addButton() {
    if (document.getElementById('kv-open') || window.KVOICE_SITE_PICKS) return;
    var t = document.querySelector('.for-teachers'); if (!t) return;
    css(); var w = document.createElement('div'); w.className = 'kv-wrap'; w.innerHTML = '<button type="button" class="kv-btn" id="kv-open">🗣️ Reading voice</button>';
    t.parentNode.insertBefore(w, t); w.firstChild.onclick = open;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton); else addButton();
  window.KVOICE = { pick: pick, list: list, open: open, score: score };
})();
