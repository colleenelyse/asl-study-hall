/* Case Files helper: talks to the forensics page (height + progress), reads aloud, shows a sample report, prints.
   Nothing a student writes is saved or sent. Only "steps done out of total" goes to the page around it. */
(function () {
  'use strict';
  var C = window.INV || {}, top = window.parent !== window, $ = function (i) { return document.getElementById(i); };
  function say(o) { if (top) { o.ch = 'asl-inv'; o.id = C.id; window.parent.postMessage(o, '*'); } }
  var lastH = 0, lastP = '', typed = false;
  function size() { var h = Math.ceil(document.body.getBoundingClientRect().height) + 16; if (Math.abs(h - lastH) > 2) { lastH = h; say({ t: 'h', h: h }); } }
  function prog(n, t) { var k = n + '/' + t; if (t && n && k !== lastP) { lastP = k; say({ t: 'p', n: n, of: t }); } }
  var A = window.ForensicsCaseAdapter;
  function look() {
    if (A) {
      try {
        var s = A.snapshot(); prog(s.completed, s.total);
        var r = A.review();
        if (r.supported && C.sample && !$('invSample')) {
          var d = document.createElement('div'); d.id = 'invSample'; d.className = 'inv-sample'; d.setAttribute('role', 'status');
          var h = document.createElement('h3'), p = document.createElement('p'), q = document.createElement('p');
          h.textContent = 'A sample report'; p.textContent = C.sample;
          q.textContent = 'Compare it with yours. Did you name specific evidence, and did you say what the evidence cannot tell us? Your words can be different.';
          d.append(h, p, q);
          var ta = $('reason') || $('report') || $('submit'), sec = ta && ta.closest('section'); (sec || document.body).append(d);
        }
      } catch (e) {}
    }
    size();
  }
  // labs that report their own progress (they think they are standing alone, so they post to themselves)
  window.addEventListener('message', function (e) { var d = e.data; if (d && d.type === 'labSnapshot' && d.payload) prog(d.payload.completed, d.payload.total); });
  document.addEventListener('input', function (e) { if (e.target.tagName === 'TEXTAREA') typed = true; });
  window.addEventListener('beforeunload', function (e) { if (typed) { e.preventDefault(); e.returnValue = ''; } });
  // read aloud
  var syn = window.speechSynthesis;
  function words() { return [].slice.call(document.querySelectorAll('main h1,main h2,main h3,main p,main li,main legend')).filter(function (n) { return n.offsetParent && !n.closest('.inv-bar'); }).map(function (n) { return n.textContent.trim(); }).filter(Boolean).join('. '); }
  function report() {
    var out = [document.querySelector('h1').textContent, ''], sels = document.querySelectorAll('select#choice,select#conclusion');
    sels.forEach(function (s) { if (s.value) out.push('My conclusion: ' + s.selectedOptions[0].textContent, ''); });
    document.querySelectorAll('textarea').forEach(function (t) {
      if (!t.value.trim()) return; var l = t.id && document.querySelector('label[for="' + t.id + '"]') || t.closest('label');
      var head = l ? [].slice.call(l.childNodes).filter(function (n) { return n !== t; }).map(function (n) { return n.textContent; }).join(' ').trim() : '';
      out.push(head, t.value.trim(), '');
    });
    return out.join('\n');
  }
  function bar() {
    var m = document.querySelector('main') || document.body, b = document.createElement('div'); b.className = 'inv-bar';
    function add(txt, fn) { var x = document.createElement('button'); x.type = 'button'; x.textContent = txt; x.onclick = fn; b.append(x); return x; }
    if (syn) { var r = add('🔊 Read Aloud', function () { if (syn.speaking) { syn.cancel(); r.textContent = '🔊 Read Aloud'; return; } var u = new SpeechSynthesisUtterance(words()); u.onend = function () { r.textContent = '🔊 Read Aloud'; }; r.textContent = '⏹ Stop Reading'; syn.speak(u); }); }
    if (document.querySelector('textarea') || C.report) add('🖨️ Print My Report', function () { var p = $('invPrint') || document.createElement('div'); p.id = 'invPrint'; p.style.display = 'none'; p.textContent = report(); document.body.append(p); window.print(); });
    m.prepend(b);
    var n = document.createElement('p'); n.className = 'inv-note'; n.textContent = C.tip; if (C.tip) b.after(n);
  }
  window.addEventListener('pagehide', function () { if (syn) syn.cancel(); });
  bar();
  new MutationObserver(function () { setTimeout(look, 0); }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  ['click', 'input', 'change'].forEach(function (n) { document.addEventListener(n, function () { setTimeout(look, 0); }); });
  if (window.ResizeObserver) new ResizeObserver(size).observe(document.body);
  window.addEventListener('load', look); look();
})();
