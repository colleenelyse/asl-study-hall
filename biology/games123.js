/* Biology Study Lab: three games for Units 1 to 3. Untimed and replayable. Each uses a different mechanic:
   Bank or Bust (push your luck), Match-Up (memory pairs), Cell Cycle Race (dice board).
   Questions come from the Units 1 to 3 bank in units.js (window.UnitsReview.bank). Solo games: nobody can sink a team. */
(function () {
  'use strict';
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var KEY = 'aslcool.biology.games123.v1';
  var best = {}; try { best = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function saveBest(k, v, higher) { if (best[k] === undefined || (higher ? v > best[k] : v < best[k])) { best[k] = v; try { localStorage.setItem(KEY, JSON.stringify(best)); } catch (e) {} return true; } return false; }

  var UNITS = [['all', 'Units 1 to 3'], ['u1', 'Unit 1: science skills'], ['u2', 'Unit 2: DNA and proteins'], ['u3', 'Unit 3: cell division']];
  function bank(u) { return window.UnitsReview && window.UnitsReview.bank ? window.UnitsReview.bank(u) : []; }

  var PAIRS = {
    u1: [['Claim', 'A statement that answers the question'], ['Evidence', 'Data or observations that support the claim'], ['Reasoning', 'The science idea that explains why the evidence supports the claim'], ['Independent variable', 'What you change on purpose'], ['Dependent variable', 'What you measure to see the effect'], ['Controlled variable', 'Kept the same in every group'], ['Qualitative', 'Describes with words, not numbers'], ['Quantitative', 'A measurement or count with a number'], ['Diaphragm', 'Controls how much light reaches the specimen'], ['Fine focus knob', 'Sharpens the image on high power'], ['Objective lens', 'The lens near the slide that gives the main magnification'], ['Total magnification', 'Eyepiece power times objective power']],
    u2: [['Nucleotide', 'The building block of DNA: phosphate, sugar and base'], ['Deoxyribose', 'The sugar in DNA'], ['Ribose', 'The sugar in RNA'], ['Uracil', 'The base in RNA that takes the place of thymine'], ['Replication', 'Copying DNA before a cell divides'], ['Helicase', 'Unzips the double helix'], ['DNA polymerase', 'Adds new nucleotides to each strand'], ['Transcription', 'DNA is copied into mRNA'], ['Translation', 'mRNA is read at a ribosome to build a protein'], ['Codon', 'Three mRNA bases that call for one amino acid'], ['Silent mutation', 'A change that does not change the amino acid'], ['Frameshift mutation', 'An insertion or deletion that shifts the reading frame']],
    u3: [['Karyotype', 'A picture of chromosomes arranged in pairs'], ['Homologous chromosomes', 'A pair, one from each parent'], ['Gamete', 'An egg or sperm cell'], ['Diploid', 'Two sets of chromosomes (2n)'], ['Haploid', 'One set of chromosomes (n)'], ['Interphase', 'The cell grows and copies its DNA'], ['Metaphase', 'Chromosomes line up in the middle of the cell'], ['Anaphase', 'Sister chromatids are pulled apart'], ['Cytokinesis', 'The cytoplasm divides into two cells'], ['Crossing over', 'Homologous chromosomes swap pieces in prophase I'], ['Trisomy', 'Three copies of one chromosome, such as trisomy 21'], ['Fertilization', 'An egg and sperm join and restore the diploid number']]
  };

  var S = { game: 'bank', unit: 'all', bank: null, match: null, race: null };

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead, g = S.game;
    function shell(inner) {
      var tab = function (m, l) { return '<button role="tab" aria-selected="' + (S.game === m) + '" class="' + (S.game === m ? 'active' : '') + '" data-g="' + m + '">' + l + '</button>'; };
      var sel = '<div class="toolbar"><label for="g-unit">Questions from</label><select id="g-unit">' + UNITS.map(function (u) { return '<option value="' + u[0] + '"' + (S.unit === u[0] ? ' selected' : '') + '>' + u[1] + '</option>'; }).join('') + '</select></div>';
      setMain(head('Games', 'Review Games: Units 1 to 3', 'Three different games on Units 1 to 3. They are untimed and replayable, and every answer is explained. Your best scores stay on this device.') +
        '<div class="tabs" role="tablist">' + tab('bank', 'Bank or Bust') + tab('match', 'Match-Up') + tab('race', 'Cell Cycle Race') + '</div>' + sel + inner);
      Array.prototype.slice.call(document.querySelectorAll('.tabs [data-g]')).forEach(function (b) { b.onclick = function () { S.game = b.getAttribute('data-g'); go(); }; });
      document.getElementById('g-unit').onchange = function () { S.unit = this.value; S.bank = null; S.match = null; S.race = null; go(); };
    }
    function go() { if (S.game === 'bank') bankGame(); else if (S.game === 'match') matchGame(); else raceGame(); }

    /* ---------- shared: one multiple-choice question ---------- */
    function askHtml(q, opts) { return '<h2 id="gq">' + esc(q.p) + '</h2><p class="small muted">' + esc(q.t) + '</p><div class="quiz-options" role="group" aria-labelledby="gq">' + opts.map(function (o, k) { return '<button class="option" data-a="' + esc(o) + '"><span class="letter">' + 'ABCD'[k] + '</span>' + esc(o) + '</button>'; }).join('') + '</div>'; }
    function wire(q, opts, onDone) {
      var btns = Array.prototype.slice.call(document.querySelectorAll('.quiz-options .option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-a') === q.a;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-a') === q.a) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect';
          onDone(ok);
        };
      });
    }
    function fb(ok, q, extra) { return '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. The answer is: ' + esc(q.a)) + '</strong>' + esc(q.e) + (extra ? '<br>' + extra : '') + '</div>'; }
    function deck() { var b = shuffled(bank(S.unit)); return b; }

    /* ---------- Bank or Bust ---------- */
    function bankGame() {
      var r = S.bank;
      if (!r) r = S.bank = { deck: deck(), i: 0, pot: 0, streak: 0, banked: 0, over: false, phase: 'ask', double: false, log: '' };
      if (r.i >= 12 || r.over) {
        if (!r.fin) { r.fin = true; r.last = r.pot; r.banked += r.pot; r.pot = 0; }
        var isBest = saveBest('bank-' + S.unit, r.banked, true);
        shell('<section class="card"><h2>Final bank: ' + r.banked + ' points</h2><p>' + (r.last ? 'Your last pot of ' + r.last + ' points was banked for you at the end.' : 'You banked everything you earned.') + (isBest ? ' New best score for this set.' : '') + ' Best for this set: ' + best['bank-' + S.unit] + '.</p><p class="muted">Tip: the pot grows faster the longer your streak, but one wrong answer empties it. Bank when your next question feels risky.</p><button id="b-new" class="primary">Play again</button></section>');
        document.getElementById('b-new').onclick = function () { S.bank = null; bankGame(); }; return;
      }
      var q = r.deck[r.i], opts = shuffled([q.a].concat(q.w)), mystery = r.i % 5 === 4 && r.pot > 0;
      shell('<p class="counter">Question ' + (r.i + 1) + ' of 12 · Banked: <strong>' + r.banked + '</strong> · Pot: <strong>' + r.pot + '</strong> · Streak: ' + r.streak + '</p><div class="progressbar" aria-hidden="true"><i style="width:' + (100 * r.i / 12) + '%"></i></div><section class="card">' +
        (mystery ? '<div class="callout info"><strong>Double or nothing.</strong> If you get this one right, your pot doubles. If you miss it, you lose the pot.</div>' : '') +
        askHtml(q, opts) + '<div id="g-fb" aria-live="polite"></div></section>');
      wire(q, opts, function (ok) {
        var gain = 0;
        if (ok) { r.streak++; gain = 10 * r.streak; r.pot += gain; if (mystery) r.pot *= 2; }
        else { r.pot = 0; r.streak = 0; }
        r.i++;
        var more = r.i < 12;
        document.getElementById('g-fb').innerHTML = fb(ok, q, ok ? '+' + gain + ' to the pot' + (mystery ? ', then doubled' : '') + '. Pot: ' + r.pot + '.' : 'The pot is empty.') +
          '<div class="row">' + (ok && r.pot && more ? '<button id="b-bank">Bank ' + r.pot + ' points</button>' : '') + '<button id="b-go" class="primary">' + (more ? (ok ? 'Keep going' : 'Next question') : 'See my score') + '</button></div>';
        var bb = document.getElementById('b-bank'); if (bb) bb.onclick = function () { r.banked += r.pot; r.pot = 0; r.streak = 0; bankGame(); };
        var bg = document.getElementById('b-go'); bg.focus(); bg.onclick = function () { bankGame(); };
      });
    }

    /* ---------- Match-Up ---------- */
    function matchGame() {
      var m = S.match;
      if (!m) {
        var pool = S.unit === 'all' ? [].concat(PAIRS.u1, PAIRS.u2, PAIRS.u3) : PAIRS[S.unit], pick = shuffled(pool).slice(0, 6), cards = [];
        pick.forEach(function (p, i) { cards.push({ id: i, kind: 'term', text: p[0] }); cards.push({ id: i, kind: 'def', text: p[1] }); });
        m = S.match = { cards: shuffled(cards), open: [], done: {}, moves: 0, lock: false };
      }
      var won = Object.keys(m.done).length === 6;
      if (won) { var nb = saveBest('match-' + S.unit, m.moves, false); }
      shell('<p class="counter">Moves: ' + m.moves + ' · Pairs found: ' + Object.keys(m.done).length + ' of 6' + (best['match-' + S.unit] ? ' · Best: ' + best['match-' + S.unit] + ' moves' : '') + '</p><section class="card"><p>Turn over two cards. A pair is a <strong>term</strong> and its <strong>meaning</strong>. Find all six pairs in as few moves as you can.</p><div class="mu-grid" role="group" aria-label="Cards">' +
        m.cards.map(function (c, k) { var show = m.open.indexOf(k) >= 0 || m.done[c.id]; return '<button class="mu-card ' + c.kind + (m.done[c.id] ? ' done' : '') + (show ? ' open' : '') + '" data-k="' + k + '" aria-label="' + (show ? esc((c.kind === 'term' ? 'Term: ' : 'Meaning: ') + c.text) : 'Card ' + (k + 1) + ', face down') + '"' + (m.done[c.id] ? ' disabled' : '') + '>' + (show ? esc(c.text) : '?') + '</button>'; }).join('') +
        '</div><div id="g-fb" aria-live="polite">' + (won ? '<div role="status" class="callout"><strong>All six pairs found in ' + m.moves + ' moves.</strong>' + (nb ? ' New best for this set.' : '') + '</div>' : '') + '</div><div class="row"><button id="m-new" class="' + (won ? 'primary' : '') + '">' + (won ? 'Play again' : 'New cards') + '</button></div></section>');
      document.getElementById('m-new').onclick = function () { S.match = null; matchGame(); };
      Array.prototype.slice.call(document.querySelectorAll('.mu-card')).forEach(function (b) {
        b.onclick = function () {
          if (m.lock) return; var k = +b.getAttribute('data-k'); if (m.open.indexOf(k) >= 0) return;
          m.open.push(k);
          if (m.open.length === 2) {
            m.moves++; var a = m.cards[m.open[0]], c = m.cards[m.open[1]];
            if (a.id === c.id && a.kind !== c.kind) { m.done[a.id] = true; m.open = []; ctx.announce.textContent = 'Match'; matchGame(); }
            else { m.lock = true; matchGame(); document.getElementById('g-fb').innerHTML = '<div role="status" class="callout err">Not a pair. These cards will turn back over.</div><button id="m-ok" class="primary">Turn them back</button>'; var ok = document.getElementById('m-ok'); ok.focus(); ok.onclick = function () { m.open = []; m.lock = false; matchGame(); }; }
          } else matchGame();
          var nf = document.querySelector('.mu-card[data-k="' + k + '"]'); if (nf) nf.focus();
        };
      });
    }

    /* ---------- Cell Cycle Race ---------- */
    var SPACES = (function () { var s = []; for (var i = 0; i <= 24; i++) s.push('q'); s[0] = 'start'; s[24] = 'finish'; [4, 11, 18].forEach(function (i) { s[i] = 'bonus'; }); [7, 14, 21].forEach(function (i) { s[i] = 'back'; }); return s; })();
    var STAGE = ['Start', 'Interphase', 'Interphase', 'Interphase', 'Prophase', 'Prophase', 'Prophase', 'Prophase', 'Metaphase', 'Metaphase', 'Metaphase', 'Metaphase', 'Anaphase', 'Anaphase', 'Anaphase', 'Anaphase', 'Telophase', 'Telophase', 'Telophase', 'Telophase', 'Cytokinesis', 'Cytokinesis', 'Cytokinesis', 'Cytokinesis', 'Finish'];
    function raceGame() {
      var r = S.race; if (!r) r = S.race = { deck: deck(), qi: 0, pos: 0, turns: 0, roll: 0, phase: 'roll', msg: '' };
      var board = '<div class="race" role="img" aria-label="Board of 25 spaces, from Start to Finish. You are on space ' + r.pos + '.">' + SPACES.map(function (t, i) { return '<span class="sp ' + t + (i === r.pos ? ' me' : '') + '" title="' + esc(STAGE[i]) + '">' + (i === r.pos ? '●' : (t === 'bonus' ? '+2' : t === 'back' ? '−2' : t === 'finish' ? '⚑' : i)) + '</span>'; }).join('') + '</div><p class="small muted">Space ' + r.pos + ' of 24 · ' + esc(STAGE[r.pos]) + ' · Turns: ' + r.turns + (best['race-' + S.unit] ? ' · Best: ' + best['race-' + S.unit] + ' turns' : '') + '. +2 spaces move you ahead two. −2 spaces send you back two.</p>';
      if (r.pos >= 24) {
        var nb = saveBest('race-' + S.unit, r.turns, false);
        shell('<section class="card">' + board + '<h2>You crossed the finish line in ' + r.turns + ' turns.</h2><p>' + (nb ? 'New best for this set. ' : '') + 'Each time you answer right, you move the number you rolled. A wrong answer moves you just one space, so you always keep going.</p><button id="r-new" class="primary">Race again</button></section>');
        document.getElementById('r-new').onclick = function () { S.race = null; raceGame(); }; return;
      }
      if (r.phase === 'roll') {
        shell('<section class="card">' + board + (r.msg ? '<div role="status" class="callout">' + esc(r.msg) + '</div>' : '') + '<p>Roll the die, then answer a question to move that many spaces.</p><button id="r-roll" class="primary">Roll the die</button></section>');
        document.getElementById('r-roll').onclick = function () { r.roll = 1 + rnd(6); r.phase = 'ask'; r.msg = ''; raceGame(); };
        return;
      }
      var q = r.deck[r.qi % r.deck.length], opts = shuffled([q.a].concat(q.w));
      shell('<section class="card">' + board + '<div class="callout info"><strong>You rolled a ' + r.roll + '.</strong> Answer correctly to move ' + r.roll + ' spaces.</div>' + askHtml(q, opts) + '<div id="g-fb" aria-live="polite"></div></section>');
      wire(q, opts, function (ok) {
        r.qi++; r.turns++;
        var step = ok ? r.roll : 1, np = Math.min(24, r.pos + step), note = '';
        if (np < 24) { if (SPACES[np] === 'bonus') { np = Math.min(24, np + 2); note = ' You landed on a +2 space and moved ahead two more.'; } else if (SPACES[np] === 'back') { np = Math.max(0, np - 2); note = ' You landed on a −2 space and moved back two.'; } }
        r.pos = np; r.msg = (ok ? 'Correct: you moved ' + step + '.' : 'You moved 1 space.') + note;
        document.getElementById('g-fb').innerHTML = fb(ok, q, r.msg) + '<button id="r-go" class="primary">' + (r.pos >= 24 ? 'Finish' : 'Next roll') + '</button>';
        var rg = document.getElementById('r-go'); rg.focus(); rg.onclick = function () { r.phase = 'roll'; raceGame(); };
      });
    }
    go();
  }
  window.Games123 = { render: render, _t: { S: S, PAIRS: PAIRS } };
})();
