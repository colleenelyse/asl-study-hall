/* asl.cool/chem: 🔊 Read Aloud (2026-12-10, her design standards, section 18). One button in the same place on every
   step card (top right), in "Show me how", and on the glossary word cards. It reads what is on the screen: the problem,
   the question, the answer choices and any feedback. It uses the device's own voice (speechSynthesis), so nothing is
   sent anywhere, and the words always stay on the screen too (read aloud supplements, never replaces).
   speakable() teaches the voice chemistry: H₂O → "H 2 O", Mg²⁺ → "M g 2 plus", ΔT → "change in T", → "yields". */
(function () {
  'use strict';
  var C = window.Chem, S = window.speechSynthesis, on = null;
  if (!S || !window.SpeechSynthesisUtterance) { C.sayBtn = function () { return ''; }; return; }
  C.sayBtn = function (kind) {
    return kind === 'card' ? '<button type="button" class="saybtn mini" data-say="card" aria-label="Read this word aloud">🔊</button>'
      : '<button type="button" class="saybtn" data-say="' + kind + '" aria-label="Read aloud">🔊 Read Aloud</button>';
  };
  function plain(el) {
    if (!el) return '';
    var d = el.cloneNode(true);
    d.querySelectorAll('svg,style,script,button,.steptag,.eqstrip,.zm-b,[aria-hidden="true"],.testnote,.mathhelp').forEach(function (x) { x.remove(); });
    d.querySelectorAll('sub').forEach(function (x) { x.textContent = ' ' + x.textContent + ' '; });
    d.querySelectorAll('sup').forEach(function (x) { var pv = x.previousSibling && x.previousSibling.textContent || ''; if (/10\s*$/.test(pv) && /^[−-]?\d+$/.test(x.textContent.trim())) { x.textContent = ' to the ' + x.textContent.trim().replace(/^[−-]/, 'negative ') + ' '; return; } x.textContent = ' ' + x.textContent.replace(/\+/g, ' plus').replace(/[−-]/g, ' minus') + ' '; });
    d.querySelectorAll('li, p, div, tr, h1, h2, h3, h4, .q, .dt-l').forEach(function (x) { x.insertAdjacentText('beforeend', '. '); });
    return d.textContent;
  }
  var SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function speakable(t) {
    t = String(t || '');
    /* powers of ten: 10²³ → "10 to the 23rd", 10⁻⁴ → "10 to the negative 4" */
    t = t.replace(/10([⁻]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, function (m, neg, d) { var n = d.split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }).join(''); return '10 to the ' + (neg ? 'negative ' : '') + n + (neg ? '' : /1\d$/.test(n) ? 'th' : /1$/.test(n) ? 'st' : /2$/.test(n) ? 'nd' : /3$/.test(n) ? 'rd' : 'th'); });
    t = t.replace(/[₀-₉]/g, function (c) { return ' ' + SUB.indexOf(c) + ' '; }).replace(/[⁰-⁹¹²³]/g, function (c) { return ' ' + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); })
      .replace(/⁺/g, ' plus ').replace(/⁻/g, ' minus ');
    t = t.replace(/\bcal\/g·°C/g, 'calories per gram degree Celsius').replace(/\bJ\/g·°C/g, 'joules per gram degree Celsius');
    /* ions: Cl minus → "C l minus", Mg 2 plus → "M g 2 plus" */
    t = t.replace(/\b([A-Z][a-z]?)\s?(\d*)\s+(plus|minus)\b/g, function (m, el, n, pm) { return ' ' + el.split('').join(' ') + ' ' + (n ? n + ' ' : '') + pm; });
    t = t.replace(/[①②③④⑤⑥]/g, function (c) { return ' line ' + ('①②③④⑤⑥'.indexOf(c) + 1) + ': '; });
    t = t.replace(/\bpOH\b/g, 'p O H').replace(/\bpH\b/g, 'p H').replace(/Δ\s?/g, 'change in ');
    /* chemical formulas: element symbols and numbers spoken one at a time (NaCl → "N a C l", CO2 → "C O 2") */
    t = t.replace(/\b(?:[A-Z][a-z]?\s?\d*\s?)+/g, function (m) {
      var core = m.trim(), caps = (core.match(/[A-Z]/g) || []).length;
      if (!/\d/.test(core) && (caps < 2 || /^[A-Z]{3,}$/.test(core) || /^[A-Z][a-z]+$/.test(core))) return m;
      if (/^[A-Z][a-z]+$/.test(core)) return m;
      return ' ' + core.replace(/\s+/g, '').replace(/([A-Z][a-z]?)/g, function (x) { return ' ' + x.split('').join(' ') + ' '; }).replace(/(\d+)/g, ' $1 ') + ' ';
    });
    t = t.replace(/(\d)\s?°C/g, '$1 degrees Celsius').replace(/(\d)\s?°F/g, '$1 degrees Fahrenheit').replace(/°C/g, 'degrees Celsius').replace(/°/g, ' degrees ')
      .replace(/(\d)\s?K\b/g, '$1 kelvin').replace(/(\d)\s?kJ\b/g, '$1 kilojoules').replace(/(\d)\s?J\b/g, '$1 joules').replace(/(\d)\s?cal\b/g, '$1 calories')
      .replace(/(\d)\s?mL\b/g, '$1 milliliters').replace(/(\d)\s?L\b/g, '$1 liters').replace(/(\d)\s?g\b/g, '$1 grams').replace(/(\d)\s?mol\b/g, '$1 moles')
      .replace(/(\d)\s?atm\b/g, '$1 atmospheres').replace(/(\d)\s?amu\b/g, '$1 a m u').replace(/(\d)\s?M\b/g, '$1 molar').replace(/\bg\/mL\b/g, 'grams per milliliter');
    t = t.replace(/\s?→\s?/g, ' yields ').replace(/\s?⇌\s?/g, ' is in equilibrium with ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ')
      .replace(/≈/g, ' about ').replace(/≥/g, ' at least ').replace(/≤/g, ' at most ').replace(/=/g, ' equals ').replace(/·/g, ' ').replace(/%/g, ' percent')
      .replace(/…/g, ' blank ').replace(/_{2,}/g, ' blank ').replace(/[★☆✓✗△]/g, ' ');
    try { t = t.replace(/\p{Extended_Pictographic}/gu, ' '); } catch (e) {}
    return t.replace(/\s*\.\s*(\.\s*)+/g, '. ').replace(/\s+/g, ' ').trim();
  }
  C.speakable = speakable;
  function stop() { try { S.cancel(); } catch (e) {} if (on) { on.textContent = on.classList.contains('mini') ? '🔊' : '🔊 Read Aloud'; on.setAttribute('aria-label', on.classList.contains('mini') ? 'Read this word aloud' : 'Read aloud'); on.classList.remove('talking'); on = null; } }
  function textFor(b) {
    var k = b.dataset.say;
    if (k === 'card') return plain(b.closest('.gl-card'));
    if (k === 'coach') return plain(b.closest('.coach') || b.parentElement.parentElement);
    var card = b.closest('.step-card'), box = b.closest('.probbox'), out = [];
    if (box) out.push(plain(box.querySelector('.prob-intro')));
    if (card) {
      out.push(plain(card.querySelector('.q')));
      var ch = [].slice.call(card.querySelectorAll('.choice:not([disabled])'));
      if (ch.length) out.push('The choices are: ' + ch.map(function (c, i) { return 'Choice ' + (i + 1) + ': ' + plain(c); }).join('. '));
      var u = card.querySelector('.numrow .unit'); if (card.querySelector('.numin')) out.push('Type your answer' + (u && u.textContent.trim() ? ' in ' + u.textContent.trim() : '') + '.');
      var ex = card.querySelector('.exans'); if (ex) out.push('The answer: ' + plain(ex));
      var why = card.querySelector('.why'); if (why) out.push(plain(why));
      var fb = card.querySelector('.fb.show'); if (fb) out.push(plain(fb));
    }
    return out.join('. ');
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (on === b) return stop();
    stop();
    var u = new SpeechSynthesisUtterance(speakable(textFor(b)));
    u.lang = 'en-US'; u.rate = 0.95;
    var vs = S.getVoices ? S.getVoices() : [], v = vs.filter(function (x) { return /^en-US/i.test(x.lang) && x.localService; })[0] || vs.filter(function (x) { return /^en/i.test(x.lang); })[0];
    if (v) u.voice = v;
    u.onend = u.onerror = function () { if (on === b) stop(); };
    on = b; b.classList.add('talking'); b.textContent = b.classList.contains('mini') ? '⏹' : '⏹ Stop'; b.setAttribute('aria-label', 'Stop reading');
    S.speak(u);
  }, true);
  addEventListener('hashchange', stop);
  var css = document.createElement('style');
  css.textContent = '.stephead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}.stephead .steptag{margin:0}' +
    '.saybtn{background:transparent;border:2px solid var(--line);color:var(--ink);border-radius:999px;padding:6px 14px;min-height:44px;font:700 15px system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.saybtn:hover{border-color:var(--accent)}.saybtn:focus-visible{outline:3px solid #f5c537;outline-offset:2px}.saybtn.talking{background:var(--accent2);border-color:var(--accent)}' +
    '.saybtn.mini{min-height:36px;min-width:36px;padding:2px 8px;font-size:15px;margin-left:8px;vertical-align:middle}' +
    '.coach-head .saybtn{min-height:36px;padding:3px 10px;font-size:14px;margin-left:auto}.coach-head .saybtn + .coach-x{margin-left:4px}' +
    '@media print{.saybtn{display:none}}';
  document.head.appendChild(css);
})();
