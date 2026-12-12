/* asl.cool/chem: Word Quiz. Practice the words and equations of one unit, straight from the Glossary (C.GLOSSARY):
   read a definition and pick the word, read a word and pick what it means, or pick the right equation.
   Accel-only (⚡) words are left out. Opened from "🃏 Unit N word quiz" on each unit page (#/words/N). */
(function () {
  'use strict';
  var C = window.Chem;
  function esc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function base(t) { return t.replace(/\s*\([^)]*\)/g, '').trim(); }
  /* hide the word itself inside its own definition */
  function mask(e) {
    var d = e.d, b = base(e.t);
    if (b.length > 2) d = d.replace(new RegExp(esc(b), 'gi'), '_____');
    return d;
  }
  function pool(n) { return C.GLOSSARY.filter(function (e) { return !e.a && e.u.indexOf(n) >= 0 && !C.qOff(e.t); }); } /* per-question switch (2026-12-11): a word a teacher hid is left out */
  function others(list, e, key, k) {
    var seen = {}, out = []; seen[key(e)] = 1;
    C.shuffle(list.slice()).forEach(function (x) { var v = key(x); if (x !== e && v && !seen[v] && out.length < k) { seen[v] = 1; out.push(x); } });
    return out;
  }
  function fq(q) { return q.replace(/_([a-z]+)/g, '<sub>$1</sub>'); }
  function eqLine(e) { return '<span class="gl-eq">' + fq(e.eq) + '</span>'; }
  function card(e) {
    return '<div class="card" style="margin-top:8px"><div style="font-size:1.25rem;font-weight:800">' + e.t + '</div><p style="margin:6px 0">' + e.d + '</p>' + (e.eq ? '<p style="margin:0">' + eqLine(e) + '</p>' : '') + '</div>';
  }
  function defToWord(e, P) {
    var w = others(P.length >= 4 ? P : C.GLOSSARY.filter(function (x) { return !x.a; }), e, function (x) { return base(x.t).toLowerCase(); }, 3);
    /* a word of the answer that no other choice has would give it away: hide it too */
    var md = mask(e);
    base(e.t).split(/[\s,]+/).forEach(function (x) {
      if (x.length < 4) return;
      var re = new RegExp('\\b' + esc(x), 'i');
      if (!w.some(function (o) { return re.test(o.t); })) md = md.replace(new RegExp('\\b' + esc(x) + '[a-z]*', 'gi'), '_____');
    });
    return {
      intro: '<p class="given-line">Which word means this?</p><div class="final" style="font-size:1.05rem;font-weight:600;text-align:left">' + md + '</div>',
      steps: [{ type: 'choice', label: 'The word:', q: 'Pick the word that matches the meaning.', cols: 2,
        opts: C.opts(e.t, w.map(function (x) { return { h: x.t, fb: '<b>' + x.t + '</b> means: ' + x.d }; })),
        hint: 'Find the key idea in the meaning: “' + mask(e).split(/[.:]/)[0] + '.” The word starts with <b>' + e.t.charAt(0) + '</b>.',
        why: '<b>' + e.t + '</b>: ' + e.d }],
      done: card(e)
    };
  }
  function wordToDef(e, P) {
    var w = others(P.length >= 4 ? P : C.GLOSSARY.filter(function (x) { return !x.a; }), e, function (x) { return x.d; }, 3);
    return {
      intro: '<p class="given-line">What does <b>' + e.t + '</b> mean?</p>',
      steps: [{ type: 'choice', label: 'Meaning:', q: 'Pick the meaning of <b>' + e.t + '</b>.', cols: 1,
        opts: C.opts(mask(e), w.map(function (x) { return { h: mask(x), fb: 'That is <b>' + x.t + '</b>.' }; })),
        hint: 'The right meaning begins: “' + e.d.split(' ').slice(0, 4).join(' ') + ' …”', why: '<b>' + e.t + '</b>: ' + e.d }],
      done: card(e)
    };
  }
  function eqQ(e, P) {
    var src = P.filter(function (x) { return x.eq; }); if (src.length < 4) src = C.GLOSSARY.filter(function (x) { return x.eq && !x.a; });
    /* never offer a wrong choice that is really the same idea: same number or same left side */
    var nums = function (q) { return (q.match(/\d+(\.\d+)?/g) || []).filter(function (d) { return d.length > 1 || /[3-9]/.test(d); }); };
    var lhs = function (q) { return q.split('=')[0].replace(/\s/g, '').toLowerCase(); };
    var mine = nums(e.eq);
    src = src.filter(function (x) { return x === e || (!/^[xy] /.test(x.eq) && lhs(x.eq) !== lhs(e.eq) && !nums(x.eq).some(function (d) { return mine.indexOf(d) >= 0; })); });
    if (src.length < 4) src = src.concat(C.GLOSSARY.filter(function (x) { return x.eq && !x.a && src.indexOf(x) < 0 && !/^[xy] /.test(x.eq) && lhs(x.eq) !== lhs(e.eq) && !nums(x.eq).some(function (d) { return mine.indexOf(d) >= 0; }); }));
    var w = others(src, e, function (x) { return x.eq; }, 3);
    return {
      intro: '<p class="given-line">Which equation goes with <b>' + e.t + '</b>?</p><p class="labnote">' + mask(e) + '</p>',
      steps: [{ type: 'choice', label: 'Equation:', q: 'Pick the equation for <b>' + e.t + '</b>.', cols: 1,
        opts: C.opts(fq(e.eq), w.map(function (x) { return { h: fq(x.eq), fb: 'That one is for <b>' + x.t + '</b>.' }; })),
        hint: 'Think about what <b>' + e.t + '</b> finds, then look for an equation that starts with it or uses those letters. It begins: <b>' + fq(e.eq.split(' ').slice(0, 2).join(' ')) + '</b> …', why: '<b>' + e.t + '</b>: ' + eqLine(e) }],
      done: card(e)
    };
  }
  C._wq = { pool: pool, defToWord: defToWord, wordToDef: wordToDef, eqQ: eqQ };      // 2026-12-11 for the class games (kit/classpack.js)
  C.wordQuiz = function (n, name) {
    var P = pool(n); if (P.length < 4) return null;
    var key = 'aslcool-chem-words', recent = [];
    function next() {
      var e, tries = 0; do { e = C.pick(P); } while (recent.indexOf(e) >= 0 && ++tries < 30);
      recent.push(e); if (recent.length > Math.min(8, P.length - 2)) recent.shift();
      var r = Math.random();
      var p = e.eq && !/^[xy] /.test(e.eq) && r < 0.4 ? eqQ(e, P) : r < 0.7 ? defToWord(e, P) : wordToDef(e, P);
      p._q = e.t; p._ql = 'Unit ' + n + ' word'; return p; /* the word is the card's front: C.flow shows the teacher's hide toggle */
    }
    return { id: 'words' + n, title: 'Unit ' + n + ' Word Quiz', icon: '🃏', unit: [n],
      blurb: 'The words and equations of Unit ' + n + (name ? ' (' + name + ')' : '') + ', from the 📖 Glossary: ' + P.length + ' in all.',
      example: next, make: next,
      ref: '<details class="card help"><summary>How it works</summary><ul><li>Read the meaning and pick the word, read the word and pick its meaning, or pick the equation.</li>' +
        '<li>Stuck? Open the <b>📖 Glossary</b> at the top and look it up, then come back.</li></ul></details>' };
  };
})();
