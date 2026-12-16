/* Biology Study Lab: Flashcards and Put-it-in-order for Units 1 to 3. Terms come from the Match-Up pairs and the lesson key words.
   Progress (cards you know) stays on this device only. */
(function () {
  'use strict';
  var KEY = 'aslcool.biology.cards123.v1', st = { known: {}, best: {} };
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) st = { known: s.known || {}, best: s.best || {} }; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var SEQ = [
    { id: 'mitosis', u: 3, t: 'Stages of the cell cycle', n: 'Start with the stage where the cell grows and copies its DNA.', s: ['Interphase: the cell grows and copies its DNA', 'Prophase: chromosomes condense and the nuclear membrane breaks down', 'Metaphase: chromosomes line up in the middle', 'Anaphase: sister chromatids are pulled apart', 'Telophase: nuclear membranes re-form', 'Cytokinesis: the cytoplasm divides'] },
    { id: 'meiosis', u: 3, t: 'Making gametes by meiosis', n: 'Meiosis has two divisions.', s: ['The cell copies its DNA in interphase', 'Meiosis I: homologous chromosomes separate', 'Two cells form, each with one chromosome from each pair', 'Meiosis II: sister chromatids separate', 'Four different haploid gametes result'] },
    { id: 'fert', u: 3, t: 'From gametes to a new person', n: 'Think egg and sperm first.', s: ['Meiosis makes an egg (23) and sperm (23)', 'Fertilization: the egg and sperm join', 'The zygote has 46 chromosomes', 'Mitosis divides the zygote again and again', 'The embryo grows into a body with many cells'] },
    { id: 'cycle', u: 3, t: 'Inside interphase and M phase', n: 'Interphase has three parts.', s: ['G1: the cell grows', 'S phase: DNA is copied', 'G2: the cell grows and prepares to divide', 'Mitosis: the nucleus divides', 'Cytokinesis: the cytoplasm divides'] },
    { id: 'karyo', u: 3, t: 'Making and reading a karyotype', n: 'You need the picture before you can match anything.', s: ['Photograph the chromosomes of a dividing cell', 'Cut out each chromosome', 'Match pairs by size, banding pattern and centromere position', 'Arrange the pairs from 1 to 22, then the sex chromosomes', 'Count each pair to find an extra or missing chromosome'] },
    { id: 'repl', u: 2, t: 'DNA replication', n: 'The enzyme that unzips comes first.', s: ['Helicase unzips the double helix', 'Each old strand acts as a template', 'DNA polymerase adds matching nucleotides', 'Two identical DNA molecules result, each with one old and one new strand'] },
    { id: 'prot', u: 2, t: 'Protein synthesis', n: 'Transcription happens before translation.', s: ['DNA is copied into mRNA (transcription) in the nucleus', 'The mRNA leaves the nucleus', 'The mRNA attaches to a ribosome', 'tRNA brings amino acids that match each codon (translation)', 'Amino acids join into a protein'] },
    { id: 'dogma', u: 2, t: 'From gene to trait', n: 'Information flows one way.', s: ['A gene in DNA holds instructions', 'The gene is copied into mRNA', 'The mRNA is read to build a protein', 'The protein does a job in the cell', 'The job shows up as a trait'] },
    { id: 'cer', u: 1, t: 'Writing a CER answer', n: 'Start with the question.', s: ['Read the question', 'Make a claim that answers it', 'Give evidence: specific data or observations', 'Give reasoning that links the evidence to the claim'] },
    { id: 'fair', u: 1, t: 'Planning a fair test', n: 'Decide what to change before you measure.', s: ['Ask a testable question', 'Choose the one independent variable to change', 'Keep the controlled variables the same', 'Measure the dependent variable', 'Repeat the trials and compare the data'] },
    { id: 'scope', u: 1, t: 'Using a microscope', n: 'Start on the lowest power.', s: ['Carry the microscope with two hands', 'Start on the lowest power objective', 'Focus with the coarse knob', 'Switch to a higher objective', 'Sharpen with the fine focus knob only'] }
  ];
  var S = { tab: 'cards', unit: 'all', mode: 'all', i: 0, flip: false, deck: null, seq: null, q: null };

  function terms(unit) {
    var P = window.Games123._t.PAIRS, X = window.Lessons123 ? window.Lessons123._t.X : {}, seen = {}, out = [];
    var UK = { cer: 'u1', qual: 'u1', vars: 'u1', scope: 'u1', img: 'u1', dna: 'u2', rep: 'u2', rna: 'u2', prot: 'u2', mut: 'u2', kary: 'u3', gene: 'u3', cycle: 'u3', mito: 'u3', meio: 'u3' };
    function add(u, t, d) { var k = t.toLowerCase().replace(/\s*\(.*\)/, ''); if (seen[k]) return; seen[k] = 1; out.push({ id: u + ':' + k, u: u, t: t, d: d }); }
    ['u1', 'u2', 'u3'].forEach(function (u) { P[u].forEach(function (p) { add(u, p[0], p[1]); }); });
    Object.keys(X).forEach(function (k) { (X[k].terms || []).forEach(function (p) { add(UK[k], p[0], p[1]); }); });
    return out.filter(function (c) { return unit === 'all' || c.u === unit; });
  }

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;
    function unitSel(id) { return '<label for="' + id + '">Unit</label><select id="' + id + '">' + [['all', 'Units 1 to 3'], ['u1', 'Unit 1: science skills'], ['u2', 'Unit 2: DNA and proteins'], ['u3', 'Unit 3: cell division']].map(function (o) { return '<option value="' + o[0] + '"' + (S.unit === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
    function shell(body) {
      setMain(head('Learn', 'Flashcards and Order the Steps: Units 1 to 3', 'Flip cards to learn the words, then put the steps of a process in order. Untimed, and your progress stays on this device.') +
        '<div class="tabs" role="tablist"><button role="tab" class="' + (S.tab === 'cards' ? 'active' : '') + '" aria-selected="' + (S.tab === 'cards') + '" data-t="cards">Flashcards</button><button role="tab" class="' + (S.tab === 'seq' ? 'active' : '') + '" aria-selected="' + (S.tab === 'seq') + '" data-t="seq">Order the steps</button></div>' + body);
      Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { S.tab = b.getAttribute('data-t'); S.deck = null; S.seq = null; S.i = 0; S.flip = false; go(); }; });
    }
    function cards() {
      var all = terms(S.unit), n = all.filter(function (c) { return st.known[c.id]; }).length;
      if (!S.deck) { S.deck = (S.mode === 'learning' ? all.filter(function (c) { return !st.known[c.id]; }) : all); S.deck = shuffled(S.deck); S.i = 0; S.flip = false; }
      var d = S.deck, c = d[S.i];
      var body = '<div class="toolbar">' + unitSel('c-unit') + '<label for="c-mode">Show</label><select id="c-mode"><option value="all"' + (S.mode === 'all' ? ' selected' : '') + '>All cards</option><option value="learning"' + (S.mode === 'learning' ? ' selected' : '') + '>Still learning</option></select></div>' +
        '<p class="counter">You know ' + n + ' of ' + all.length + ' cards.</p><div class="progressbar" role="img" aria-label="' + n + ' of ' + all.length + ' known"><i style="width:' + (all.length ? Math.round(100 * n / all.length) : 0) + '%"></i></div>';
      if (!d.length) body += '<div class="callout"><strong>Nothing left to learn here.</strong>You know every card in this set. Switch to All cards to review them again.</div>';
      else if (S.i >= d.length) body += '<div class="callout"><strong>Deck finished.</strong>You went through ' + d.length + ' cards.</div><div class="row"><button class="primary" id="c-again">Go again</button></div>';
      else body += '<p class="counter">Card ' + (S.i + 1) + ' of ' + d.length + ' · ' + ({ u1: 'Unit 1', u2: 'Unit 2', u3: 'Unit 3' }[c.u]) + '</p>' +
        '<button class="flash" id="c-flip" aria-label="' + (S.flip ? 'Meaning: ' + esc(c.d) + '. Press to see the word.' : 'Word: ' + esc(c.t) + '. Press to see the meaning.') + '">' + (S.flip ? esc(c.d) : '<strong>' + esc(c.t) + '</strong>') + '</button>' +
        '<div class="row" style="margin-top:12px"><button id="c-flip2">' + (S.flip ? 'Show word' : 'Show meaning') + '</button>' + (S.flip ? '<button id="c-learn">Still learning</button><button class="primary" id="c-know">I know it</button>' : '') + '<button class="ghost" id="c-skip">Skip</button></div>';
      shell(body);
      function q(id) { return document.getElementById(id); }
      q('c-unit').onchange = function () { S.unit = this.value; S.deck = null; go(); };
      q('c-mode').onchange = function () { S.mode = this.value; S.deck = null; go(); };
      if (q('c-again')) q('c-again').onclick = function () { S.deck = null; go(); };
      if (q('c-flip')) { q('c-flip').onclick = q('c-flip2').onclick = function () { S.flip = !S.flip; go(); var f = q('c-flip'); if (f) f.focus(); }; }
      if (q('c-know')) q('c-know').onclick = function () { st.known[c.id] = 1; save(); S.i++; S.flip = false; go(); };
      if (q('c-learn')) q('c-learn').onclick = function () { delete st.known[c.id]; save(); S.i++; S.flip = false; go(); };
      if (q('c-skip')) q('c-skip').onclick = function () { S.i++; S.flip = false; go(); };
    }
    function seq() {
      var list = SEQ.filter(function (x) { return S.unit === 'all' || 'u' + x.u === S.unit; });
      if (!S.seq || list.indexOf(S.seq.item) < 0) { S.seq = { item: list[0], placed: [], miss: 0, hint: '', order: null }; S.seq.order = shuffled(list[0].s.map(function (_, i) { return i; })); }
      var q = S.seq, it = q.item, done = q.placed.length === it.s.length;
      var body = '<div class="toolbar">' + unitSel('s-unit') + '<label for="s-pick">Process</label><select id="s-pick">' + list.map(function (x) { return '<option value="' + x.id + '"' + (x === it ? ' selected' : '') + '>' + esc(x.t) + '</option>'; }).join('') + '</select></div>' +
        '<section class="card"><h2>' + esc(it.t) + '</h2><p class="lead">Tap the steps in the right order, first to last. ' + esc(it.n) + '</p>' +
        '<h3>Your order</h3><ol class="teach">' + q.placed.map(function (i) { return '<li>' + esc(it.s[i]) + '</li>'; }).join('') + (done ? '' : '<li class="muted">Step ' + (q.placed.length + 1) + ' goes here</li>') + '</ol>' +
        (done ? '<div class="callout" role="status"><strong>' + (q.miss === 0 ? 'Perfect order, no mistakes.' : 'In order. ' + q.miss + (q.miss === 1 ? ' mistake' : ' mistakes') + ' along the way.') + '</strong>' + (st.best[it.id] !== undefined ? 'Your fewest mistakes: ' + st.best[it.id] + '.' : '') + '</div><div class="row"><button class="primary" id="s-again">Try again</button><button id="s-next">Next process</button></div>'
          : '<h3>Steps left</h3><div class="choice-list">' + q.order.filter(function (i) { return q.placed.indexOf(i) < 0; }).map(function (i) { return '<button data-i="' + i + '">' + esc(it.s[i]) + '</button>'; }).join('') + '</div><div id="s-fb" role="status" aria-live="polite">' + (q.hint ? '<div class="callout err"><strong>Not the next step.</strong>' + esc(q.hint) + '</div>' : '') + '</div>') + '</section>';
      shell(body);
      function g(id) { return document.getElementById(id); }
      function fresh(item) { S.seq = { item: item, placed: [], miss: 0, hint: '', order: shuffled(item.s.map(function (_, i) { return i; })) }; }
      g('s-unit').onchange = function () { S.unit = this.value; S.seq = null; go(); };
      g('s-pick').onchange = function () { fresh(SEQ.filter(function (x) { return x.id === g('s-pick').value; })[0]); go(); };
      if (g('s-again')) g('s-again').onclick = function () { fresh(it); go(); };
      if (g('s-next')) g('s-next').onclick = function () { fresh(list[(list.indexOf(it) + 1) % list.length]); go(); };
      Array.prototype.forEach.call(document.querySelectorAll('[data-i]'), function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-i');
          if (i === q.placed.length) { q.placed.push(i); q.hint = ''; if (q.placed.length === it.s.length && (st.best[it.id] === undefined || q.miss < st.best[it.id])) { st.best[it.id] = q.miss; save(); } }
          else { q.miss++; q.hint = i < q.placed.length ? 'That step is already placed.' : 'Something else happens before that. Think about what has to be finished first.'; }
          go(); var nb = document.querySelector('[data-i]') || g('s-again'); if (nb) nb.focus();
        };
      });
    }
    function go() { (S.tab === 'seq' ? seq : cards)(); }
    go();
  }
  window.Cards123 = { render: render, _t: { SEQ: SEQ, terms: terms, S: S } };
})();
