/* Biology Study Lab: Protein Decoder (Unit 2). Two untimed activities with randomized rounds:
   1) Decode a gene: DNA template -> mRNA -> amino acids (with the codon wheel table beside you).
   2) Mutation detective: compare an original and a changed DNA sequence and name the mutation.
   Everything is computed from the standard genetic code, so the answers are always consistent. */
(function () {
  'use strict';
  var BASES = 'TCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  var NAMES = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop' };
  var COMP = { T: 'A', A: 'U', C: 'G', G: 'C' };
  function codonAA(rna) { var d = rna.replace(/U/g, 'T'); return AA[16 * BASES.indexOf(d[0]) + 4 * BASES.indexOf(d[1]) + BASES.indexOf(d[2])]; }
  function toRNA(dna) { return dna.split('').map(function (b) { return COMP[b]; }).join(''); }
  function triplets(s) { var o = []; for (var i = 0; i + 3 <= s.length; i += 3) o.push(s.slice(i, i + 3)); return o; }
  function protein(dna) { var out = [], t = triplets(toRNA(dna)); for (var i = 0; i < t.length; i++) { var a = codonAA(t[i]); out.push(a); if (a === '*') break; } return out; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(s) { return s[rnd(s.length)]; }
  var STOPT = ['ATT', 'ATC', 'ACT'];      /* DNA template triplets that read as UAA, UAG, UGA */
  function randTriplet() { var t; do { t = pick('TCAG') + pick('TCAG') + pick('TCAG'); } while (STOPT.indexOf(t) >= 0 || t === 'TAC'); return t; }
  function gene(n) { var a = ['TAC']; for (var i = 0; i < n; i++) a.push(randTriplet()); a.push(STOPT[rnd(3)]); return a; }
  function nm(a) { return NAMES[a]; }
  function span(s) { return '<span class="nowrap" style="font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px">' + s + '</span>'; }

  var CODON_TABLE = (function () {
    var rows = '', firsts = 'UCAG';
    var head = '<tr><th scope="col">1st</th>' + 'UCAG'.split('').map(function (x) { return '<th scope="col">2nd ' + x + '</th>'; }).join('') + '</tr>';
    for (var a = 0; a < 4; a++) {
      var tds = '';
      for (var b = 0; b < 4; b++) {
        var items = [];
        for (var c3 = 0; c3 < 4; c3++) { var cod = firsts[a] + firsts[b] + firsts[c3]; var aa = codonAA(cod); items.push(cod + ' ' + nm(aa)); }
        tds += '<td>' + items.join('<br>') + '</td>';
      }
      rows += '<tr><th scope="row">' + firsts[a] + '</th>' + tds + '</tr>';
    }
    return '<div class="chart-table" style="max-height:none"><table><caption class="small muted" style="text-align:left;padding:8px 12px">mRNA codon chart. Find the first base in the left column, the second base across the top, then the third base in the cell.</caption><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
  })();

  var st = { mode: 'decode', g: null, m: null, done: false };

  function render(ctx) {
    var esc = ctx.esc, setMain = ctx.setMain, head = ctx.pageHead;

    function shell(inner) {
      setMain(head('Earlier units', 'Protein Decoder', 'Practice what Unit 2 is about: turn a gene into a protein, then find out how a mutation changes it. Every round is new, untimed and explained.') +
        '<div class="tabs" role="tablist"><button role="tab" aria-selected="' + (st.mode === 'decode') + '" class="' + (st.mode === 'decode' ? 'active' : '') + '" id="t-dec">Decode a gene</button><button role="tab" aria-selected="' + (st.mode === 'mut') + '" class="' + (st.mode === 'mut' ? 'active' : '') + '" id="t-mut">Mutation detective</button></div>' + inner +
        '<details class="card" style="margin-top:16px"><summary><strong>Codon chart</strong> (open it any time)</summary>' + CODON_TABLE + '<p class="small muted">The chart reads the mRNA codon, so use it after you have written the mRNA. AUG is the start codon and also codes for methionine (Met).</p></details>');
      document.getElementById('t-dec').onclick = function () { st.mode = 'decode'; st.g = null; decode(); };
      document.getElementById('t-mut').onclick = function () { st.mode = 'mut'; st.m = null; mutate(); };
    }

    /* ---- 1. Decode a gene ---- */
    function decode() {
      st.g = st.g || gene(3 + rnd(2));
      var g = st.g, n = g.length;
      var aaOpts = '<option value="">Choose</option>' + 'ACDEFGHIKLMNPQRSTVWY*'.split('').map(function (a) { return '<option value="' + a + '">' + (a === '*' ? 'Stop' : nm(a)) + '</option>'; }).join('');
      var rows = g.map(function (t, i) {
        return '<tr><th scope="row">' + (i + 1) + '</th><td>' + span(t) + '</td><td><label class="sr-only" for="m' + i + '">mRNA codon ' + (i + 1) + '</label><input id="m' + i + '" type="text" maxlength="3" autocomplete="off" autocapitalize="characters" style="width:84px;min-height:40px;text-transform:uppercase;font-family:ui-monospace,Menlo,monospace"></td><td><label class="sr-only" for="a' + i + '">Amino acid ' + (i + 1) + '</label><select id="a' + i + '">' + aaOpts + '</select></td></tr>';
      }).join('');
      var picT = g.join(''), nmsOf = function (dna) { return triplets(toRNA(dna)).map(function (c) { var a = codonAA(c); return a === '*' ? 'Stop' : nm(a); }); };
      shell('<section class="card"><h2>Decode this gene</h2><p>This is the DNA <strong>template strand</strong>, read in groups of three. Step 1 (transcription): write the matching mRNA codon for each group. Remember RNA uses <strong>U</strong> instead of T. Step 2 (translation): choose the amino acid each codon calls for.</p>' +
        '<div id="d-pic" style="margin:12px 0">' + window.Pieces.groups(picT, '') + '<p class="small muted">Your DNA template strand. Work out the mRNA and the amino acids from what you know about base pairing and the genetic code. The matching pieces appear after you check.</p></div>' +
        '<div class="chart-table" style="max-height:none"><table class="mini-table"><thead><tr><th scope="col">#</th><th scope="col">DNA template</th><th scope="col">mRNA codon</th><th scope="col">Amino acid</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="row" style="margin-top:12px"><button id="d-check" class="primary">Check my answers</button><button id="d-new">New gene</button></div><div id="d-fb" aria-live="polite"></div></section>');
      document.getElementById('d-new').onclick = function () { st.g = null; decode(); };
      document.getElementById('d-check').onclick = function () {
        var right = 0, lines = [], total = n * 2;
        g.forEach(function (t, i) {
          var want = toRNA(t), wa = codonAA(want);
          var got = (document.getElementById('m' + i).value || '').trim().toUpperCase(), ga = document.getElementById('a' + i).value;
          var okm = got === want, oka = ga === wa; if (okm) right++; if (oka) right++;
          var inp = document.getElementById('m' + i), sel = document.getElementById('a' + i);
          inp.style.borderColor = okm ? '#6bd5aa' : '#f493a6'; sel.style.borderColor = oka ? '#6bd5aa' : '#f493a6';
          if (!okm || !oka) lines.push('<li>Codon ' + (i + 1) + ': DNA ' + span(t) + ' pairs to mRNA ' + span(want) + ', which calls for <strong>' + nm(wa) + '</strong>.' + (!okm && got.indexOf('T') >= 0 ? ' (RNA has no T. Use U.)' : '') + (wa === '*' ? ' A stop codon ends the protein.' : '') + '</li>');
        });
        var all = right === total;
        document.getElementById('d-pic').innerHTML = window.Pieces.groups(picT, toRNA(picT), { bottomKind: 'rna', names: nmsOf(picT) }) + '<p class="small muted">Here is the correct fit: the mRNA pieces snap under the DNA, and each codon calls for the amino acid named below it. The shapes only confirm the pairing (A with U, C with G). On a test there are no shapes, so answer from what you know about the bases and the codon chart.</p>';
        document.getElementById('d-fb').innerHTML = '<div role="status" class="callout ' + (all ? '' : 'err') + '"><strong>' + right + ' of ' + total + ' correct.' + (all ? ' The protein is: ' + protein(g.join('')).filter(function (a) { return a !== '*'; }).map(nm).join(' → ') + '.' : '') + '</strong>' + (all ? 'Nice work. DNA pairs with mRNA (A with U, T with A, C with G, G with C), and the ribosome reads three bases at a time.' : '<ul>' + lines.join('') + '</ul>') + '</div>';
        ctx.announce.textContent = right + ' of ' + total + ' correct';
      };
    }

    /* ---- 2. Mutation detective ---- */
    function classify(o, m) {
      if (m.length > o.length) return 'insertion'; if (m.length < o.length) return 'deletion';
      var po = protein(o), pm = protein(m);
      if (po.join('') === pm.join('')) return 'silent';
      if (pm.length < po.length && pm[pm.length - 1] === '*') return 'nonsense';
      return 'missense';
    }
    function makeMutation() {
      var want = pick(['silent', 'missense', 'missense', 'nonsense', 'insertion', 'deletion']);
      for (var tries = 0; tries < 400; tries++) {
        var g = gene(3 + rnd(2)), o = g.join(''), m = o, ci = 1 + rnd(g.length - 2), pos = ci * 3 + rnd(3);
        if (want === 'insertion') m = o.slice(0, pos) + pick('TCAG') + o.slice(pos);
        else if (want === 'deletion') m = o.slice(0, pos) + o.slice(pos + 1);
        else { var nb = pick('TCAG'); if (nb === o[pos]) continue; m = o.slice(0, pos) + nb + o.slice(pos + 1); }
        if (classify(o, m) === want) return { o: o, m: m, pos: pos, type: want };
      }
      return null;
    }
    function fmt(s, mark) { return triplets(s).map(function (t, i) { return t; }).join(' ') + (s.length % 3 ? ' ' + s.slice(s.length - (s.length % 3)) : ''); }
    function mutate() {
      st.m = st.m || makeMutation();
      var M = st.m, po = protein(M.o), pm = protein(M.m);
      var opts = [['silent', 'Silent substitution'], ['missense', 'Missense substitution'], ['nonsense', 'Nonsense substitution'], ['insertion', 'Insertion (frameshift)'], ['deletion', 'Deletion (frameshift)']];
      shell('<section class="card"><h2>What kind of mutation is this?</h2><p>Compare the <strong>original</strong> DNA template with the <strong>mutated</strong> one. Use the codon chart to see what each version builds.</p>' +
        '<div id="m-pic" style="margin:12px 0"><p class="label">Original</p>' + window.Pieces.groups(M.o, '') + '<p class="label" style="margin-top:10px">Mutated</p>' + window.Pieces.groups(M.m, '') + '</div>' +
        '<div class="readout" style="grid-template-columns:1fr"><div><small>Original DNA template</small><strong style="font-size:17px;letter-spacing:1px;font-family:ui-monospace,Menlo,monospace">' + esc(fmt(M.o)) + '</strong></div><div><small>Mutated DNA template</small><strong style="font-size:17px;letter-spacing:1px;font-family:ui-monospace,Menlo,monospace">' + esc(fmt(M.m)) + '</strong></div></div>' +
        '<div class="quiz-options" role="group" aria-label="Mutation type">' + opts.map(function (o, k) { return '<button class="option" data-k="' + o[0] + '"><span class="letter">' + 'ABCDE'[k] + '</span>' + esc(o[1]) + '</button>'; }).join('') + '</div><div id="m-fb" aria-live="polite"></div><button id="m-new">New mutation</button></section>');
      document.getElementById('m-new').onclick = function () { st.m = null; mutate(); };
      var btns = Array.prototype.slice.call(document.querySelectorAll('.option'));
      btns.forEach(function (b) {
        b.onclick = function () {
          var ok = b.getAttribute('data-k') === M.type;
          btns.forEach(function (x) { x.disabled = true; if (x.getAttribute('data-k') === M.type) x.classList.add('correct'); else if (x === b) x.classList.add('wrong'); });
          var ci = Math.floor(M.pos / 3) + 1, list = function (p) { return p.map(nm).join(' → '); };
          var ev;
          if (M.type === 'insertion') ev = 'A nucleotide was <strong>added</strong> inside DNA triplet ' + ci + '. Every triplet after it shifts, so the reading frame changes.';
          else if (M.type === 'deletion') ev = 'A nucleotide was <strong>removed</strong> in DNA triplet ' + ci + '. Every triplet after it shifts, so the reading frame changes.';
          else ev = 'In DNA triplet ' + ci + ', the letter <strong>' + M.o[M.pos] + '</strong> changed to <strong>' + M.m[M.pos] + '</strong>.';
          var hlO = M.type === 'deletion' ? [M.pos] : (M.type === 'insertion' ? [] : [M.pos]), hlM = M.type === 'insertion' ? [M.pos] : (M.type === 'deletion' ? [] : [M.pos]);
          document.getElementById('m-pic').innerHTML = '<p class="label">Original</p>' + window.Pieces.groups(M.o, '', { hl: hlO }) + '<p class="label" style="margin-top:10px">Mutated</p>' + window.Pieces.groups(M.m, '', { hl: hlM }) + '<p class="small muted">' + (M.type === 'deletion' ? 'The outlined piece in the original is the one that was removed.' : 'The outlined piece is the one that changed or was added.') + '</p>';
          var why = { silent: 'The new codon still calls for the same amino acid, so the protein is unchanged.', missense: 'One amino acid in the chain is different, so the protein may fold differently.', nonsense: 'A codon became a stop codon, so the protein stops early.', insertion: 'The amino acids after the change are mostly different.', deletion: 'The amino acids after the change are mostly different.' }[M.type];
          document.getElementById('m-fb').innerHTML = '<div role="status" class="callout ' + (ok ? '' : 'err') + '"><strong>' + (ok ? 'Correct.' : 'Not quite. This is a ' + M.type + ' mutation.') + '</strong>' + ev + ' ' + why +
            '<br><span class="small">Original protein: ' + esc(list(po.filter(function (a) { return a !== '*'; }))) + (po[po.length - 1] === '*' ? ' (then stop)' : '') + '<br>Mutated protein: ' + esc(list(pm.filter(function (a) { return a !== '*'; })) || 'none') + (pm[pm.length - 1] === '*' ? ' (then stop)' : '') + '</span></div>';
          ctx.announce.textContent = ok ? 'Correct' : 'Incorrect. It is a ' + M.type + ' mutation.';
        };
      });
    }

    if (st.mode === 'mut') mutate(); else decode();
  }
  window.ProteinDecoder = { render: render, _t: { toRNA: toRNA, protein: protein, codonAA: codonAA, nm: nm, classify: null } };
})();
