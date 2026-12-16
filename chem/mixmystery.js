/* 🧪 Mix and Mystery (2026-12-15): idea 2 on dev/chem-game-ideas-2026-12-15.html, a Unit 8 predict-the-products game for the class pack + solo.
   - Every round: two chemicals are poured into a beaker (an element + a solution, or two solutions). Teams vote what happens: the products, or "No reaction".
   - Reveal: the beaker does it. 🫧 H₂ bubbles, a metal plates out, a solid (precipitate) sinks, or nothing at all.
   - Scoring: right outcome 80; a right guess at reacting with wrong formulas 30; plus up to 20 for answers.
   - Chance: about 1 round in 5 is "no reaction" (read the activity series or solubility rules). 💥 A fizz-over card (1 in 4 rounds, shown on the board):
     right outcome pays ×1.5, a wrong one costs 20. Under half right = the beaker is dirty: the fizz-over card isn't allowed to help (no ×1.5).
   - Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var C = window.Chem;
  var METALS = ['Mg', 'Al', 'Zn', 'Cu', 'Ag'], SALT_CAT = ['Zn', 'Cu', 'Ag', 'Mg', 'Al', 'Fe', 'Pb', 'H'], SALT_AN = ['Cl', 'NO3', 'SO4'], HAL = ['F', 'Cl', 'Br', 'I'];
  var COLOR = { Cu: '#3b82f6', Fe: '#d97706', Ag: '#e2e8f0', Zn: '#cbd5e1', Mg: '#cbd5e1', Al: '#cbd5e1', Pb: '#e2e8f0', H: '#cbd5e1', Na: '#cbd5e1', K: '#cbd5e1', Ba: '#cbd5e1', Ca: '#cbd5e1', Li: '#cbd5e1' };
  var PPT = { PbI2: '#facc15', AgCl: '#f1f5f9', AgBr: '#fef9c3', AgI: '#fde68a', BaSO4: '#f8fafc', PbSO4: '#f8fafc', PbCl2: '#f1f5f9', CaCO3: '#f8fafc', Ag2CO3: '#fef9c3', Ag2SO4: '#f8fafc', Fe: '#b45309' };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function f(x) { return C.fmt ? C.fmt(x) : x; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '8' } : null; }
  var SER = C.METAL_SERIES, NAME = { Cl: 'chloride', NO3: 'nitrate', SO4: 'sulfate', Br: 'bromide', I: 'iodide', F: 'fluoride', CO3: 'carbonate' };

  // ---------- build one mix ----------
  function srMetal(forceNo) {
    for (var t = 0; t < 200; t++) {
      var A = pick(METALS), B = pick(SALT_CAT), an = pick(SALT_AN); if (Math.random() < 0.22) { B = 'H'; an = 'Cl'; } if (A === B || (B === 'H' && an !== 'Cl') || !C.soluble(B, an) && B !== 'H' || !C.soluble(A, an) || (B === 'Fe' && (A === 'Cu' || A === 'Ag'))) continue;
      var goes = SER.indexOf(A) < SER.indexOf(B); if (forceNo === goes) continue;
      var comp = C.compound(B, an), newC = C.compound(A, an), out = B === 'H' ? 'H2' : B, right = goes ? A + ' + ' + comp + ' → ' + newC + ' + ' + out : 'No reaction';
      var wrong = [goes ? 'No reaction' : A + ' + ' + comp + ' → ' + newC + ' + ' + out];
      if (goes) { wrong.push(A + ' + ' + comp + ' → ' + comp.replace(B, A) + ' + ' + out); wrong.push(A + ' + ' + comp + ' → ' + A + C.compound('H', an).slice(1) + ' + ' + B); wrong.push(A + ' + ' + comp + ' → ' + A + B + ' + ' + an); }
      else { wrong.push(A + ' + ' + comp + ' → ' + comp.replace(B, A) + ' + ' + out); wrong.push(A + ' + ' + comp + ' → ' + A + C.compound('H', an).slice(1) + ' + ' + B); }
      return { kind: 'sr', left: A, right: comp, A: A, B: B, an: an, goes: goes, rightTxt: right, wrong: wrong, eq: goes ? { out: out } : null, lr: [A + ' (metal strip)', f(comp) + ' (solution)'], type: 'single replacement',
        see: goes ? (B === 'H' ? 'bubbles' : 'plate') : 'nothing', tint: COLOR[B] || '#cbd5e1', why: goes ? A + ' is more active than ' + (B === 'H' ? 'hydrogen' : B) + ', so it replaces it: ' + newC + (B === 'H' ? ' and H₂ gas bubbles off.' : ' forms and ' + B + ' metal plates out.') : A + ' is less active than ' + (B === 'H' ? 'hydrogen' : B) + ': nothing happens.' };
    }
    return null;
  }
  function srHal(forceNo) {
    for (var t = 0; t < 100; t++) {
      var X = pick(HAL.slice(0, 3)), Y = pick(HAL.slice(1)); if (X === Y) continue; var goes = HAL.indexOf(X) < HAL.indexOf(Y); if (forceNo === goes) continue;
      var cat = pick(['Na', 'K', 'Li']), comp = C.compound(cat, Y), nc = C.compound(cat, X), right = goes ? X + '2 + ' + comp + ' → ' + nc + ' + ' + Y + '2' : 'No reaction';
      var wrong = [goes ? 'No reaction' : X + '2 + ' + comp + ' → ' + nc + ' + ' + Y + '2', X + '2 + ' + comp + ' → ' + cat + X + Y + ' + ' + X + Y, X + '2 + ' + comp + ' → ' + nc + ' + ' + Y];
      return { kind: 'sr', A: X, B: Y, goes: goes, rightTxt: right, wrong: wrong, lr: [X + '₂ (halogen)', f(comp) + ' (solution)'], type: 'single replacement', see: goes ? 'halogen' : 'nothing', tint: { Cl: '#bef264', Br: '#f97316', I: '#7c3aed', F: '#fef08a' }[Y] || '#cbd5e1', halo: goes ? { Cl: '#bef264', Br: '#f97316', I: '#7c3aed' }[Y] : null,
        why: goes ? X + ' is higher in the halogen series than ' + Y + ', so it takes ' + Y + '’s place: ' + nc + ' + ' + Y + '₂.' : X + ' is lower than ' + Y + ' in the halogen series: no reaction.' };
    }
    return null;
  }
  function dr(forceNo) {
    for (var t = 0; t < 300; t++) {
      var c1 = pick(['Na', 'K', 'Ba', 'Pb', 'Ag', 'Ca', 'Cu', 'Fe']), a1 = pick(['Cl', 'NO3', 'SO4', 'I', 'CO3']), c2 = pick(['Na', 'K', 'Ba', 'Pb', 'Ag', 'Ca', 'Cu', 'Fe']), a2 = pick(['Cl', 'NO3', 'SO4', 'I', 'CO3']);
      if (c1 === c2 || a1 === a2) continue; if (!C.soluble(c1, a1) || !C.soluble(c2, a2)) continue;
      var p1 = C.compound(c1, a2), p2 = C.compound(c2, a1), s1 = !C.soluble(c1, a2), s2 = !C.soluble(c2, a1), goes = s1 || s2; if (forceNo === goes) continue;
      var L = C.compound(c1, a1), R = C.compound(c2, a2), ps = [s1 ? p1 : null, s2 ? p2 : null].filter(Boolean), eq = L + ' + ' + R + ' → ' + p1 + (s1 ? '(s)' : '') + ' + ' + p2 + (s2 ? '(s)' : '');
      var wrong = [goes ? 'No reaction' : eq, L + ' + ' + R + ' → ' + C.compound(c1, a1).replace(a1, a2) + ' + ' + C.compound(c2, a2).replace(a2, a1), L + ' + ' + R + ' → ' + c1 + c2 + ' + ' + a1 + a2];
      var tint = ps.length ? (PPT[ps[0]] || '#f8fafc') : '#cbd5e1';
      return { kind: 'dr', goes: goes, rightTxt: goes ? eq : 'No reaction', wrong: wrong, lr: [f(L) + ' (solution)', f(R) + ' (solution)'], type: 'double replacement', see: goes ? 'solid' : 'nothing', tint: tint, ppt: tint,
        mixTint: (COLOR[c1] !== '#cbd5e1' ? COLOR[c1] : COLOR[c2]) || '#cbd5e1', why: goes ? 'The partners swap: ' + eq + '. The ' + ps.map(f).join(' and ') + ' is insoluble, so it sinks as a solid (precipitate).' : 'Swapping gives ' + p1 + ' and ' + p2 + ', and both are soluble: all the ions stay dissolved, so <b>no reaction</b>.' };
    }
    return null;
  }
  function round(i) {
    var no = Math.random() < 0.2, ks = [srMetal, srHal, dr, dr, srMetal], mk = null;
    for (var t = 0; t < 12 && !mk; t++) { mk = pick(ks)(no); if (mk && no && mk.goes) mk = null; }
    if (!mk) mk = srMetal();
    var opts = [mk.rightTxt].concat(shuffle(mk.wrong)).filter(function (x, k, a) { return a.indexOf(x) === k; }).slice(0, 4);
    var fill = ['No reaction', 'Synthesis: only one product forms'];
    fill.forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
    if (opts.length < 4) opts.push('Decomposition: it breaks apart');
    var oo = shuffle(opts.map(function (x, k) { return { h: x, ok: k === 0 }; }));
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), mk: mk, opts: oo, fizz: Math.random() < 0.25 };
  }
  function disp(s) { return f(s).replace(/ → /g, ' → ').replace(/H2(?!O)/g, 'H<sub>2</sub>').replace(/(Br|Cl|I)2/g, '$1<sub>2</sub>'); }

  // ---------- Unit 8 questions ----------
  function qWill() { var m = null; for (var t = 0; t < 10 && !m; t++) m = srMetal(); if (!m) return null; var yes = 'Yes: ' + m.A + ' is more active, so it reacts', no = 'No: ' + m.A + ' is less active, so nothing happens';
    return item('Will <b>' + m.A + '</b> react with <b>' + f(m.right) + '</b> solution? (Activity series: ' + SER.join(' &gt; ') + ')', m.goes ? [yes, no, 'Yes, any metal reacts with any salt', 'It depends on the temperature only'] : [no, yes, 'Yes, any metal reacts with any salt', 'It depends on the temperature only'],
      ['', 'Compare the two metals on the list: a metal only replaces a LOWER (less active) one.', 'No. Only a more active metal replaces a less active one.', 'The activity series decides, not temperature.'], m.why); }
  function qSolid() { var d = null; for (var t = 0; t < 10 && !d; t++) { d = dr(false); } if (!d) return null; var p = d.rightTxt.replace(/\(s\)/g, '').split('→')[1].split('+').map(function (s) { return s.trim(); });
    var sol = p.filter(function (x, k) { return d.rightTxt.split('→')[1].split('+')[k].indexOf('(s)') >= 0; })[0]; if (!sol) return null; var other = p.filter(function (x) { return x !== sol; })[0];
    return item('Two solutions are mixed and the partners swap to make <b>' + f(p[0]) + '</b> and <b>' + f(p[1]) + '</b>. Using the solubility rules, which one is the solid (precipitate)?', [f(sol), f(other), 'Both are solids', 'Neither: it is a gas'], ['', 'That one is soluble: the ions stay dissolved.', 'Check each against the solubility rules, one at a time.', 'Gases come from other reactions. Here a solid forms.'], f(sol) + ' is insoluble, so it sinks as a precipitate. ' + f(other) + ' stays dissolved.'); }
  function qType() { var mk = pick([srMetal, srHal, dr])(); if (!mk) return null; var T = ['single replacement', 'double replacement', 'synthesis', 'decomposition'], o = T.filter(function (x) { return x !== mk.type; });
    return item('An <b>' + (mk.kind === 'sr' ? 'element' : 'compound') + '</b> is mixed with a <b>compound</b>. What kind of reaction could this be?', [mk.type, o[0], o[1], o[2]], ['', 'Count the reactants: is one an element alone?', 'Count the reactants: is one an element alone?', 'Count the reactants: is one an element alone?'],
      mk.kind === 'sr' ? 'An element + a compound: <b>single replacement</b> (A + BC → AC + B).' : 'Two compounds that swap partners: <b>double replacement</b> (AB + CD → AD + CB).'); }
  function qSpect() { var d = null; for (var u = 0; u < 20 && !d; u++) { var x = dr(false); if (x && x.rightTxt.indexOf('(s)') >= 0) d = x; } if (!d) return null;
    var P = d.rightTxt.split('→')[1].split('+').map(function (s) { return s.trim(); }), solid = P.filter(function (s) { return s.indexOf('(s)') >= 0; })[0].replace('(s)', ''), aq = P.filter(function (s) { return s.indexOf('(s)') < 0; })[0];
    return aq ? item('In this reaction, ' + disp(d.rightTxt) + ', which stays dissolved (aqueous) and does NOT take part in the solid forming?', [f(aq), f(solid), 'Both stay dissolved', 'Neither: water forms'], ['', 'That one is the solid that sinks.', 'One of them is the precipitate: it does not stay dissolved.', 'No water forms here.'], f(aq) + ' stays dissolved (its ions are spectators). ' + f(solid) + ' is the solid.') : null; }
  var FACTS = [['If a single-replacement reaction has “no reaction,” what is the reason?', ['The lone element is less active than the one in the compound', 'The compound is too big', 'It is too cold', 'The elements are both metals'], 'A more active element replaces a less active one, never the other way around.'],
    ['What do you see when a precipitate forms?', ['A cloudy solid appears and sinks', 'The solution gets lighter', 'Bubbles escape as gas', 'Nothing changes'], 'A precipitate is an insoluble solid made when two solutions are mixed.'],
    ['Zinc is added to hydrochloric acid and bubbles form. What is the gas?', ['Hydrogen, H₂', 'Oxygen, O₂', 'Chlorine, Cl₂', 'Carbon dioxide, CO₂'], 'Zn replaces H in HCl, so ZnCl₂ forms and H₂ gas bubbles off.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the activity series or solubility.', 'Think about the activity series or solubility.', 'Think about the activity series or solubility.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 6; k++) [qWill, qWill, qSolid, qType, qSpect, fact].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_MIX = function (api) {
    var TEAMS = api.TEAMS;
    function beaker(r, show, still) {
      var mk = r.mk, W = 600, H = 250, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Two chemicals poured into a beaker" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      var liq = mk.kind === 'dr' ? (mk.mixTint || '#cbd5e1') : mk.tint, beg = 0.4;
      s += '<g transform="translate(60 20)"><rect x="0" y="0" width="120" height="70" rx="8" fill="#1b2140" stroke="#64748b"/><text x="60" y="28" text-anchor="middle" font-size="13" fill="#e2e8f0">' + disp(mk.lr[0].split(' (')[0]) + '</text><text x="60" y="48" text-anchor="middle" font-size="11" fill="#94a3b8">' + mk.lr[0].replace(/^[^(]*/, '') + '</text></g>' +
        '<g transform="translate(420 20)"><rect x="0" y="0" width="120" height="70" rx="8" fill="#1b2140" stroke="#64748b"/><text x="60" y="28" text-anchor="middle" font-size="13" fill="#e2e8f0">' + disp(mk.lr[1].split(' (')[0]) + '</text><text x="60" y="48" text-anchor="middle" font-size="11" fill="#94a3b8">' + mk.lr[1].replace(/^[^(]*/, '') + '</text></g>';
      s += '<g transform="translate(250 90)"><path d="M0 0 L8 140 Q10 150 20 150 L80 150 Q90 150 92 140 L100 0" fill="none" stroke="#cbd5e1" stroke-width="3"/>' +
        '<path d="M5 70 L12 138 Q14 146 22 146 L78 146 Q86 146 88 138 L95 70 Z" fill="' + liq + '" opacity="' + (show ? '.5' : '.25') + '">' + (show && !still ? '<animate attributeName="opacity" from=".25" to=".5" dur="1.2s" begin="' + beg + 's" fill="freeze"/>' : '') + '</path>';
      if (show) {
        if (mk.see === 'bubbles') for (var b = 0; b < 8; b++) s += '<circle cx="' + (20 + b * 9) + '" cy="130" r="' + (3 + b % 3) + '" fill="#e2f4ff" opacity="' + (still ? '.8' : '0') + '">' + (still ? '' : '<animate attributeName="cy" from="135" to="60" dur="1.4s" begin="' + (beg + b * 0.2).toFixed(1) + 's" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="1.4s" begin="' + (beg + b * 0.2).toFixed(1) + 's" repeatCount="indefinite"/>') + '</circle>';
        else if (mk.see === 'plate') s += '<rect x="42" y="30" width="16" height="110" rx="3" fill="#94a3b8"/><rect x="40" y="' + (still ? 90 : 138) + '" width="20" height="' + (still ? 50 : 2) + '" rx="3" fill="' + (mk.B === 'Cu' ? '#c2410c' : mk.B === 'Ag' ? '#e2e8f0' : mk.B === 'Fe' ? '#b45309' : '#6b7280') + '">' + (still ? '' : '<animate attributeName="height" from="2" to="50" dur="1.8s" begin="' + beg + 's" fill="freeze"/><animate attributeName="y" from="138" to="90" dur="1.8s" begin="' + beg + 's" fill="freeze"/>') + '</rect>';
        else if (mk.see === 'solid') for (var d = 0; d < 14; d++) s += '<circle cx="' + (18 + d * 5.5) + '" cy="' + (still ? 140 - (d % 3) * 4 : 85) + '" r="4" fill="' + mk.ppt + '" stroke="#475569" stroke-width=".5">' + (still ? '' : '<animate attributeName="cy" from="' + (80 + (d % 4) * 6) + '" to="' + (140 - (d % 3) * 4) + '" dur="1.6s" begin="' + (beg + d * 0.08).toFixed(2) + 's" fill="freeze"/>') + '</circle>';
        else if (mk.see === 'halogen') s += '<path d="M5 70 L12 138 Q14 146 22 146 L78 146 Q86 146 88 138 L95 70 Z" fill="' + mk.halo + '" opacity="' + (still ? '.55' : '0') + '">' + (still ? '' : '<animate attributeName="opacity" from="0" to=".55" dur="2s" begin="' + beg + 's" fill="freeze"/>') + '</path>';
        else s += '<text x="50" y="108" text-anchor="middle" font-size="14" fill="#94a3b8">nothing happens</text>';
      }
      if (!show && !still) s += '<path d="M-110 -50 Q-40 -10 20 60" fill="none" stroke="' + (COLOR[mk.A] || '#cbd5e1') + '" stroke-width="3" opacity=".5"/><path d="M210 -50 Q140 -10 80 60" fill="none" stroke="#94a3b8" stroke-width="3" opacity=".5"/>';
      s += '</g>' + (r.fizz ? '<text x="560" y="150" text-anchor="end" font-size="14" font-weight="800" fill="#fbbf24">💥 Fizz-over card</text>' : '');
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.mx, res = (G.mx || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ <b>' + disp(r.mk.rightTxt) + '</b> (' + r.mk.type + '). ' + r.mk.why + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
        if (o.none) return '<div><b>' + who + '</b>: no answers.</div>'; return '<div><b>' + who + '</b>: ' + disp(o.txt) + ' → ' + (o.ok ? '✅' : '❌') + (o.fizz ? (o.ok ? ' · 💥 fizz-over ×1.5' : ' · 💥 fizz-over −20') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { mix: {
      title: 'Mix and Mystery', icon: '🧪', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 8 (will it react? the activity series, solubility rules, precipitates, types of reactions), fresh every game.',
      blurb: 'Two chemicals go into a beaker. Predict what happens, then watch. Sometimes the answer is nothing.',
      soloNote: 'Pick what happens in the beaker. Watch the reveal, and remember that “No reaction” is a real answer.',
      how: ['Every round: two chemicals are poured into a beaker. Vote what happens: the products, or “No reaction.”', 'Use the activity series (single replacement) and the solubility rules (double replacement).',
        'Then the beaker does it: bubbles, a metal plating out, a solid sinking, or nothing.', 'Right outcome = 80. Right idea but wrong formulas = 30. Plus up to 20 for right answers.',
        '💥 A fizz-over card (some rounds): right pays ×1.5, wrong costs 20. Under half right: the beaker is dirty, so the fizz-over bonus does not apply.'],
      solo: ['Every round: two chemicals are poured into a beaker. Pick what happens: the products, or “No reaction.”', 'Use the activity series and the solubility rules.', 'Then watch the beaker do it.',
        'Right outcome = 80, right idea but wrong formulas = 30, plus 20 for a right answer.', '💥 A fizz-over card: right pays ×1.5, wrong costs 20.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.mx = round(i); },
      rows: function (q) { var r = q.mx; if (!r) return []; return [{ key: 'o', title: '🧪 What happens?', def: '0', opts: r.opts.map(function (o, k) { return [String(k), disp(o.h)]; }) }]; },
      pubx: function (q, it) { var r = it.mx; q.mx = { fizz: r.fizz, opts: r.opts.map(function (o) { return { h: o.h }; }), lr: r.mk.lr }; },
      pad: function (q) { var r = q.mx; return r ? '<div class="cpcard2">🧪 Mix: <b>' + disp(r.lr[0]) + '</b> + <b>' + disp(r.lr[1]) + '</b></div>' + (r.fizz ? '<div class="cpsm" style="text-align:center">💥 Fizz-over card</div>' : '') : ''; },
      score: function (G, it, st) {
        var r = it.mx; G.mx = G.mx || {};
        if (!G.mx[r.id]) G.mx[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var k = +api.vote(s, 'o', '0') || 0, ch = r.opts[k] || r.opts[0], ok = !!ch.ok, partial = !ok && r.mk.goes && ch.h !== 'No reaction' && /→/.test(ch.h) && ch.h.split('→')[0].replace(/\s/g, '') === r.mk.rightTxt.split('→')[0].replace(/\s/g, '');
          var pts = (ok ? 80 : partial ? 30 : 0) + Math.round(20 * s.mult), fz = r.fizz && s.mult >= 0.5 - 1e-9;
          if (fz) pts = ok ? Math.round(pts * 1.5) : Math.max(0, pts - 20); return { txt: ch.h, ok: ok, fizz: fz, pts: pts };
        });
        var res = G.mx[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok ? ' ✅' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.mx; return '<div class="cpcard2">🧪 Mix: <b>' + disp(r.mk.lr[0]) + '</b> + <b>' + disp(r.mk.lr[1]) + '</b></div>' + beaker(r, ph === 'show', api.calm()) + (ph === 'show' ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Vote what happens. “No reaction” is a real answer.</div>'); }
    } };
  };
})();
