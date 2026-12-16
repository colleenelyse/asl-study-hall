/* asl.cool/chem: Scratch Paper for the step-by-step problems (2026-12-16).
   Every Chem calculation runs on the step engine (C.flow in core.js). This file tells the shared Scratch Paper what the problem on
   screen is (its intro, with its picture) and, for "Show Me How to Start", lists the step names as blank lines
   (for example "Moles: ____ mol") so a student can set the work up. It never shows an answer. Not offered on Test Day.
   Loaded right after core.js. Plain ES5. */
(function () {
  var C = window.Chem; if (!C || !C.flow || C.flow.__scr) return;
  var orig = C.flow, cur = null;
  C.flow = function (box, prob, o) { cur = { box: box, prob: prob, o: o || {} }; return orig.apply(this, arguments); };
  C.flow.__scr = 1;
  function live() { return cur && cur.box && cur.box.isConnected && cur.box.offsetParent !== null ? cur : null; }
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  window.KSCRATCH_PROBLEM = function () {
    var c = live(); if (!c || !c.prob || !c.prob.intro) return null;
    var d = document.createElement('div'); d.innerHTML = c.prob.intro;
    var shown = c.box.querySelector('.prob-intro svg, .prob-intro .art svg'), junk = d.querySelectorAll('svg, canvas, .art, .tag, button, script, style, .clar'), i;
    for (i = 0; i < junk.length; i++) if (junk[i].parentNode) junk[i].parentNode.removeChild(junk[i]);
    var html = d.innerHTML.trim(); if (!txt(html) && !shown) return null;
    return { html: html || '<span>Use the picture.</span>', fig: shown || null };
  };
  window.KSCRATCH_START = function () {
    var c = live(); if (!c || c.o.test || !c.prob || !c.prob.steps || !c.prob.steps.length) return null;
    var rows = [], st = c.prob.steps, i;
    for (i = 0; i < st.length && rows.length < 8; i++) {
      var s = st[i], lab = txt(s.label || '').replace(/:$/, ''); if (!lab) { var qq = txt(s.q).match(/^[^?]{3,70}\?/); if (qq) lab = qq[0].replace(/\?$/, ''); } if (!lab) continue;
      var u = s.type === 'num' && s.unit ? ' <span class="u">' + txt(s.unit) + '</span>' : '';
      rows.push('<li>' + lab + ': <span class="bl"></span>' + u + '</li>');
    }
    if (rows.length < 2) return null;
    return { html: '<p>Set it up. Fill in each step as you go:</p><ol>' + rows.join('') + '</ol>' };
  };
})();
