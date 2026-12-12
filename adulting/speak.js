/* Adulting of the Day: read-aloud (the browser's own voices, Web Speech API: free, nothing sent to us).
   Speak.el(element) reads one section; Speak.queue([elements]) reads several in order (Read the whole page); Speak.say(text) reads a string.
   Text is read in short pieces because Chrome stops long utterances after about 15 seconds. Words are highlighted with the CSS Custom
   Highlight API when the voice reports word positions; otherwise the whole section is outlined. Only one thing plays at a time. */
(function () {
  var syn = window.speechSynthesis, KEY = 'adulting-a11y';
  var S = { rate: 1, voice: '', highlight: true, autoflip: false };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); ['rate', 'voice', 'highlight', 'autoflip'].forEach(function (k) { if (saved[k] !== undefined) S[k] = saved[k]; }); } catch (e) {}
  var SKIP = '.spk,.tiny,.flipbtn,[data-noread],script,style,svg,[aria-hidden="true"],select,input,textarea';
  var BLOCK = /^(P|LI|DIV|H1|H2|H3|H4|UL|OL|TD|TH|TR|SECTION|ARTICLE|BLOCKQUOTE|BUTTON|LABEL|DT|DD)$/;
  var gen = 0, items = [], idx = 0, chunks = [], ci = 0, curEl = null, paused = false, listeners = [];
  var canHL = !!(window.CSS && CSS.highlights && window.Highlight);

  function emit() { listeners.forEach(function (f) { try { f(state()); } catch (e) {} }); }
  function state() { return { on: items.length > 0, paused: paused, label: items[idx] && items[idx].label || '' }; }
  window.KVOICE_SITE_PICKS = true;      // 2026-12-12: kit/voice.js leaves Adulting's own voice setting alone; its ranking picks the default and hides joke voices
  function voices() { return syn ? (window.KVOICE ? KVOICE.list('en-US') : syn.getVoices().filter(function (v) { return /^en/i.test(v.lang); })) : []; }
  function pickVoice() {
    var vs = voices(); if (!vs.length) return null;
    return vs.find(function (v) { return v.voiceURI === S.voice; }) || (window.KVOICE && KVOICE.pick('en-US')) || vs.find(function (v) { return /Google US English/.test(v.name); }) || vs.find(function (v) { return /en-US/i.test(v.lang) && v.localService; }) || vs.find(function (v) { return /en-US/i.test(v.lang); }) || vs[0];
  }
  function hidden(n) { for (var e = n; e && e !== document.body; e = e.parentElement) { if (e.hasAttribute && (e.hasAttribute('inert') || e.hidden)) return true; var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return true; } return false; }
  // the element's readable text, and where each piece of it came from (for word highlighting)
  function collect(el) {
    var segs = [], text = '', lastBlock = null;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentElement; if (!p || p.closest(SKIP) || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      return hidden(p) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    for (var n = w.nextNode(); n; n = w.nextNode()) {
      var b = n.parentElement; while (b && b !== el && !BLOCK.test(b.tagName)) b = b.parentElement;
      if (text && b !== lastBlock && !/\s$/.test(text)) text += /[.!?:]$/.test(text.trim()) ? ' ' : '. ';
      lastBlock = b; segs.push({ node: n, start: text.length }); text += n.nodeValue;
    }
    return { text: text, segs: segs };
  }
  function split(text, base) {
    var out = [], re = /[^.!?\n]+[.!?]*["”’')]*\s*|\n+/g, m, cur = '', curStart = base;
    while ((m = re.exec(text))) {
      if (cur && (cur + m[0]).length > 220) { out.push({ t: cur, s: curStart }); cur = ''; curStart = base + m.index; }
      if (!cur) curStart = base + m.index; cur += m[0];
    }
    if (cur.trim()) out.push({ t: cur, s: curStart });
    return out.filter(function (c) { return c.t.trim(); });
  }
  function clearHL() { if (canHL) CSS.highlights.delete('speak'); if (curEl) curEl.classList.remove('speaking'); }
  function hlWord(it, abs, len) {
    if (!canHL || !S.highlight || !it.segs) return;
    var seg = null; for (var i = it.segs.length - 1; i >= 0; i--) if (it.segs[i].start <= abs) { seg = it.segs[i]; break; }
    if (!seg) return; var off = abs - seg.start, v = seg.node.nodeValue; if (off >= v.length) return;
    if (!len) { var mm = /^\S+/.exec(v.slice(off)); len = mm ? mm[0].length : 1; }
    try { var r = new Range(); r.setStart(seg.node, off); r.setEnd(seg.node, Math.min(v.length, off + len)); CSS.highlights.set('speak', new Highlight(r)); } catch (e) {}
  }
  function startItem() {
    var it = items[idx]; if (!it) { stop(); return; }
    clearHL(); curEl = it.el || null;
    if (curEl) { curEl.classList.add('speaking'); var r = curEl.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) curEl.scrollIntoView({ block: 'center', behavior: document.documentElement.dataset.rm ? 'auto' : 'smooth' }); }
    chunks = split(it.text, 0); ci = 0; paused = false; emit(); speakChunk();
  }
  function speakChunk() {
    var my = gen, it = items[idx], c = chunks[ci];
    if (!c) { idx++; if (idx < items.length) startItem(); else stop(); return; }
    var u = new SpeechSynthesisUtterance(c.t), v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = S.rate;
    u.onboundary = function (e) { if (my === gen && e.name === 'word') hlWord(it, c.s + e.charIndex, e.charLength); };
    u.onend = function () { if (my !== gen || paused) return; ci++; speakChunk(); };
    u.onerror = function (e) { if (my !== gen || e.error === 'interrupted' || e.error === 'canceled') return; ci++; speakChunk(); };
    syn.speak(u);
  }
  function run(list) {
    if (!syn) { alert('Sorry, this browser can\'t read aloud. Try Chrome or Edge.'); return; }
    gen++; syn.cancel(); clearHL();
    items = list.filter(function (x) { return x.text && x.text.trim(); }); idx = 0;
    if (!items.length) { stop(); return; }
    setTimeout(startItem, 60);      // Chrome needs a moment after cancel()
  }
  function itemFor(el, label) { var c = collect(el); return { el: el, text: c.text, segs: c.segs, label: label || '' }; }
  function stop() { gen++; if (syn) syn.cancel(); clearHL(); items = []; chunks = []; paused = false; curEl = null; emit(); }

  window.Speak = {
    settings: S,
    save: function () { var all = {}; try { all = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {} Object.assign(all, S); localStorage.setItem(KEY, JSON.stringify(all)); },
    voices: voices,
    supported: !!syn,
    wordHighlight: canHL,
    el: function (el, label) { run([itemFor(el, label)]); },
    queue: function (els, label) { run(els.map(function (e) { return itemFor(e, label); })); },
    say: function (text, label) { run([{ el: null, text: text, label: label || '' }]); },
    pause: function () { if (!items.length) return; paused = true; syn.pause(); emit(); },
    resume: function () {
      if (!items.length) return; paused = false; syn.resume(); emit();
      var my = gen; setTimeout(function () { if (my === gen && !paused && !syn.speaking) { gen++; syn.cancel(); setTimeout(speakChunk, 60); } }, 400);      // some voices can't resume: start that piece again
    },
    restart: function () { if (!items.length) return; gen++; syn.cancel(); setTimeout(function () { ci = 0; paused = false; emit(); speakChunk(); }, 60); },
    stop: stop,
    setRate: function (r) { S.rate = r; this.save(); if (items.length && !paused) { gen++; syn.cancel(); setTimeout(speakChunk, 60); } },
    on: function (f) { listeners.push(f); },
    text: function (el) { return collect(el).text; }
  };
  if (syn && syn.onvoiceschanged !== undefined) syn.onvoiceschanged = function () { emit(); };
})();
