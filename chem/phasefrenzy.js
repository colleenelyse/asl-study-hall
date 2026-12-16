/* 🌡️ Phase Change Frenzy (2026-12-16): idea 2 on dev/chem-game-ideas-2026-12-16.html, a Unit 2 states-of-matter game for the class pack + solo.
   - Every round: a substance with a melting and a boiling point, heated or cooled from one temperature to another. Teams vote WHAT HAPPENS (melting, boiling, sublimation, and so on, or nothing),
     and which kind of energy changes while the substance is changing state (potential energy, because the particles move apart or together, with the temperature flat).
   - Reveal: the particles in the box move from the start state to the end state, and a number line shows the solid, liquid, and gas zones.
   - Scoring: right change = 50, right energy = 30, plus up to 20 for answers.
   - Chance: ⛰️ a pressure card lowers the boiling point (a mountaintop). 🕵️ a mystery card hides the substance's name, so only the two numbers are given.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // name, melting point °C, boiling point °C (sublimes: no liquid at normal pressure)
  var SUB = [['water', 0, 100], ['ethanol', -114, 78], ['mercury', -39, 357], ['nitrogen', -210, -196], ['oxygen', -218, -183], ['ammonia', -78, -33], ['acetone', -95, 56], ['bromine', -7, 59], ['methanol', -98, 65], ['lead', 327, 1749], ['carbon dioxide (dry ice)', -78, -78, true]].map(function (x) { return { n: x[0], mp: x[1], bp: x[2], sub: !!x[3] }; });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '2' } : null; }
  var NAME = { s: 'solid', l: 'liquid', g: 'gas' };
  function stateAt(S, T, bp) { if (S.sub) return T < S.mp ? 's' : 'g'; return T < S.mp ? 's' : T < bp ? 'l' : 'g'; }
  function change(S, a, b) { if (a === b) return 'No phase change'; if (S.sub) return a === 's' ? 'Sublimation' : 'Deposition'; var k = a + '>' + b; return { 's>l': 'Melting', 'l>g': 'Boiling', 's>g': 'Melting, then boiling', 'l>s': 'Freezing', 'g>l': 'Condensing', 'g>s': 'Condensing, then freezing' }[k]; }
  var LABS = ['Melting', 'Freezing', 'Boiling', 'Condensing', 'Sublimation', 'Deposition', 'Melting, then boiling', 'Condensing, then freezing', 'No phase change'];
  function whyChange(S, a, b, ch) { if (ch === 'No phase change') return 'It stays a ' + NAME[a] + ' the whole time, so only its temperature changes.'; return 'It starts as a ' + NAME[a] + ' and ends as a ' + NAME[b] + (S.sub ? '. Dry ice goes straight between solid and gas at normal pressure' : '') + ': <b>' + ch.toLowerCase() + '</b>.'; }
  function build(i) {
    for (var t = 0; t < 300; t++) {
      var S = pick(SUB), card = i > 0 ? pick([null, null, null, 'press', 'mystery']) : null, bp = S.bp, drop = 0;
      if (card === 'press' && !S.sub) { drop = pick([5, 10, 15, 20]); if (bp - drop <= S.mp + 8) continue; bp = bp - drop; } else if (card === 'press') continue;
      var same = Math.random() < 0.2, sa = pick(S.sub ? ['s', 'g'] : ['s', 'l', 'g']), sb = same ? sa : pick((S.sub ? ['s', 'g'] : ['s', 'l', 'g']).filter(function (x) { return x !== sa; }));
      function tempIn(st, oth) { if (st === 's') return S.mp - ri(15, 70); if (st === 'g') return bp + ri(15, 70); if (S.sub) return null; var span = bp - S.mp; return span < 16 ? Math.round((S.mp + bp) / 2) : S.mp + Math.round(span * (0.2 + Math.random() * 0.6)); }
      var T0 = tempIn(sa), T1 = tempIn(sb); if (T0 === null || T1 === null) continue; if (same && T0 === T1) continue;
      if (S.sub && sa === 'g' && sb === 'g') { } if (stateAt(S, T0, bp) !== sa || stateAt(S, T1, bp) !== sb) continue;
      var ch = change(S, sa, sb), c = [{ v: ch, w: '' }], seen = {}; seen[ch] = 1;
      shuffle(LABS.filter(function (x) { return x !== ch; })).forEach(function (x) { if (c.length < 5) { c.push({ v: x, w: wrongWhy(x, ch) }); } });
      var en = ch === 'No phase change' ? 'ke' : 'pe';
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), S: S, bp: bp, drop: drop, card: card, T0: T0, T1: T1, sa: sa, sb: sb, ch: ch, opts: c, en: en };
    }
    return null;
  }
  function wrongWhy(x, ch) { var rev = { 'Melting': 'Freezing', 'Freezing': 'Melting', 'Boiling': 'Condensing', 'Condensing': 'Boiling', 'Sublimation': 'Deposition', 'Deposition': 'Sublimation' }; if (rev[x] === ch) return 'That is the REVERSE. Check which way the temperature moves: heating melts and boils, cooling freezes and condenses.'; if (x === 'No phase change') return 'The temperature crosses a melting or boiling point, so the state changes.'; if (ch === 'No phase change') return 'Both temperatures are in the same state zone.'; return 'Compare the start and end states: where are the two temperatures on the melting/boiling number line?'; }
  function numTxt(r) { return r.S.sub ? '' : ''; }
  function what(r) { return (r.card === 'mystery' ? 'A mystery substance' : '<b>' + r.S.n + '</b>') + ' (' + (r.S.sub ? 'sublimes at <b>' + r.S.mp + ' °C</b>, no liquid at normal pressure' : 'melts at <b>' + r.S.mp + ' °C</b> and boils at <b>' + r.bp + ' °C</b>') + ')'; }
  function title(r) { return what(r) + ' is taken from <b>' + r.T0 + ' °C</b> to <b>' + r.T1 + ' °C</b>.'; }

  function qChange() { var r = build(0); if (!r) return null; var wr = r.opts.filter(function (x) { return x.v !== r.ch; }).slice(0, 3); return item(title(r) + ' What happens?', [r.ch].concat(wr.map(function (x) { return x.v; })), [''].concat(wr.map(function (x) { return x.w; })), whyChange(r.S, r.sa, r.sb, r.ch)); }
  function qState() { var S = pick(SUB.filter(function (x) { return !x.sub; })), st = pick(['s', 'l', 'g']), T = st === 's' ? S.mp - ri(10, 50) : st === 'g' ? S.bp + ri(10, 50) : Math.round((S.mp + S.bp) / 2); return item('<b>' + S.n + '</b> melts at ' + S.mp + ' °C and boils at ' + S.bp + ' °C. What state is it at <b>' + T + ' °C</b>?', [NAME[st], NAME[st] === 'solid' ? 'liquid' : 'solid', NAME[st] === 'gas' ? 'liquid' : 'gas', 'plasma'].filter(function (x, i, a) { return a.indexOf(x) === i; }), ['', 'Compare the temperature with the melting point first.', 'Compare the temperature with the boiling point.', 'Plasma is far hotter than anything on this scale.'].slice(0, 4), 'Below ' + S.mp + ' °C it is a solid, between ' + S.mp + ' and ' + S.bp + ' °C a liquid, above ' + S.bp + ' °C a gas. ' + T + ' °C: <b>' + NAME[st] + '</b>.'); }
  var NAMES = [['solid → liquid', 'Melting'], ['liquid → solid', 'Freezing'], ['liquid → gas', 'Boiling (vaporization)'], ['gas → liquid', 'Condensation'], ['solid → gas', 'Sublimation'], ['gas → solid', 'Deposition']];
  function qName() { var x = pick(NAMES), o = shuffle(NAMES.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return y[1]; }); return item('What is the name for <b>' + x[0] + '</b>?', [x[1]].concat(o), ['', 'Check the direction of the arrow.', 'Check the direction of the arrow.', 'Check the direction of the arrow.'], x[0] + ' is <b>' + x[1].toLowerCase() + '</b>.'); }
  var FACTS = [['While ice is melting at 0 °C, the temperature…', ['stays at 0 °C', 'keeps rising', 'drops below 0 °C', 'jumps to 100 °C'], 'The energy goes into pulling particles apart (potential energy), so the temperature stays flat.'], ['What happens to the kinetic energy of the particles when a substance melts?', ['It stays the same', 'It increases', 'It decreases', 'It becomes zero'], 'Temperature measures average kinetic energy, and temperature is flat during melting.'],
    ['Which state has particles that are close together and can slide past each other?', ['liquid', 'solid', 'gas', 'none of them'], 'In a liquid particles touch but move around; in a solid they vibrate in place; in a gas they are far apart.'], ['The flat parts of a heating curve show…', ['a phase change, where potential energy changes', 'the temperature rising', 'the substance cooling', 'a chemical reaction'], 'Energy goes into the attractions between particles, not into faster motion.'], ['Which has the most kinetic energy at the same temperature?', ['They all have the same average kinetic energy', 'the gas', 'the liquid', 'the solid'], 'Temperature is average kinetic energy, so equal temperatures mean equal average KE.'],
    ['What is the opposite of melting?', ['freezing', 'boiling', 'condensing', 'sublimation'], 'Melting is solid to liquid, freezing is liquid to solid.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about particles and energy.', 'Think about particles and energy.', 'Think about particles and energy.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qChange, qChange, qChange, qState, qName, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_PHASE = function (api) {
    var TEAMS = api.TEAMS, COL = { s: '#60a5fa', l: '#34d399', g: '#fbbf24' };
    function card(r) { return '<div class="cpcard2">🌡️ ' + title(r) + ' What happens, and which energy changes while it is changing state?</div>' + (r.card === 'press' ? '<div class="cpsm" style="text-align:center;margin:4px 0">⛰️ Pressure card: this is a mountaintop, so the boiling point is lower: <b>' + r.bp + ' °C</b>.</div>' : r.card === 'mystery' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕵️ Mystery card: use only the two temperatures given.</div>' : ''); }
    function box(st, x0, still) {
      var s = '<rect x="' + x0 + '" y="26" width="150" height="110" rx="10" fill="#0f1226" stroke="' + COL[st] + '" stroke-width="2"/>', n = 14, k;
      for (k = 0; k < n; k++) {
        var cx, cy, amp = st === 's' ? 2 : st === 'l' ? 5 : 14;
        if (st === 's') { cx = x0 + 22 + (k % 5) * 26; cy = 70 + Math.floor(k / 5) * 26; if (k >= 10) { cx = x0 + 22 + ((k - 10) % 5) * 26; cy = 122; } }
        else if (st === 'l') { cx = x0 + 18 + ((k * 37) % 114); cy = 88 + ((k * 53) % 40); }
        else { cx = x0 + 14 + ((k * 61) % 124); cy = 38 + ((k * 47) % 92); }
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="' + COL[st] + '" stroke="#0b1020">' + (still ? '' : '<animate attributeName="cx" values="' + cx + ';' + (cx + (k % 2 ? amp : -amp)) + ';' + cx + '" dur="' + (st === 'g' ? 0.9 : st === 'l' ? 1.6 : 0.5) + 's" begin="' + (k * 0.07).toFixed(2) + 's" repeatCount="indefinite"/><animate attributeName="cy" values="' + cy + ';' + (cy + (k % 3 ? amp : -amp)) + ';' + cy + '" dur="' + (st === 'g' ? 1.1 : st === 'l' ? 1.9 : 0.6) + 's" begin="' + (k * 0.05).toFixed(2) + 's" repeatCount="indefinite"/>') + '</circle>';
      }
      return s + '<text x="' + (x0 + 75) + '" y="156" text-anchor="middle" font-size="14" font-weight="800" fill="' + COL[st] + '">' + NAME[st] + '</text>';
    }
    function pic(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 270" role="img" aria-label="Particles before and after, and the temperature line" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += box(r.sa, 20, still) + '<text x="300" y="86" text-anchor="middle" font-size="30">➜</text>';
      if (show) s += box(r.sb, 430, still); else s += '<rect x="430" y="26" width="150" height="110" rx="10" fill="#0f1226" stroke="#334155" stroke-dasharray="4 5"/><text x="505" y="92" text-anchor="middle" font-size="40" fill="#6b7299">?</text>';
      var lo = Math.min(r.T0, r.T1, r.S.mp) - 40, hi = Math.max(r.T0, r.T1, r.S.sub ? r.S.mp : r.bp) + 40, X = function (T) { return 30 + 540 * (T - lo) / (hi - lo); };
      if (r.S.sub) s += '<rect x="30" y="196" width="' + (X(r.S.mp) - 30) + '" height="14" fill="' + COL.s + '"/><rect x="' + X(r.S.mp) + '" y="196" width="' + (570 - X(r.S.mp)) + '" height="14" fill="' + COL.g + '"/>';
      else s += '<rect x="30" y="196" width="' + (X(r.S.mp) - 30) + '" height="14" fill="' + COL.s + '"/><rect x="' + X(r.S.mp) + '" y="196" width="' + (X(r.bp) - X(r.S.mp)) + '" height="14" fill="' + COL.l + '"/><rect x="' + X(r.bp) + '" y="196" width="' + (570 - X(r.bp)) + '" height="14" fill="' + COL.g + '"/>';
      s += '<text x="' + X(r.S.mp) + '" y="228" text-anchor="middle" font-size="12" fill="#e2e8f0">' + (r.S.sub ? 'sublimes ' : 'melts ') + r.S.mp + '°</text>' + (r.S.sub ? '' : '<text x="' + X(r.bp) + '" y="228" text-anchor="middle" font-size="12" fill="#e2e8f0">boils ' + r.bp + '°</text>');
      s += '<text x="' + X(r.T0) + '" y="188" text-anchor="middle" font-size="18" fill="#fff">▼</text><text x="' + X(r.T0) + '" y="176" text-anchor="middle" font-size="12" fill="#fff">' + r.T0 + '° start</text>';
      if (show) s += '<text x="' + X(r.T1) + '" y="188" text-anchor="middle" font-size="18" fill="#fde047">▼</text><text x="' + X(r.T1) + '" y="176" text-anchor="middle" font-size="12" fill="#fde047">' + r.T1 + '° end</text>';
      return s + '<text x="300" y="258" text-anchor="middle" font-size="12" fill="#a4aaca">blue = solid · green = liquid · yellow = gas</text></svg>';
    }
    function lines(G, it) { var r = it.pf, res = (G.pf || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + whyChange(r.S, r.sa, r.sb, r.ch) + ' ' + (r.en === 'pe' ? 'While it changes state the temperature is flat: the energy goes into <b>potential energy</b> (particles moving apart or together).' : 'There is no change of state, so the energy goes into <b>kinetic energy</b> (the temperature changes).') + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.c + (o.okC ? ' ✅' : ' ❌') + ', ' + ({ pe: 'potential energy', ke: 'kinetic energy', both: 'both', none: 'neither' }[o.e]) + (o.okE ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { phase: {
      title: 'Phase Change Frenzy', icon: '🌡️', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 2 (states of matter, phase changes, kinetic and potential energy), fresh every game.',
      blurb: 'Heat or cool a substance. Name the phase change, and which energy changes while it happens.',
      soloNote: 'Use the melting and boiling points to find the states. During a change of state the temperature is flat.',
      how: ['Every round: a substance with a melting and a boiling point is heated or cooled between two temperatures. Vote WHAT HAPPENS (melting, boiling, sublimation, and so on, or nothing), and which energy changes while it is changing state.', 'During a change of state the temperature is flat, so the energy goes into potential energy. With no change of state, the energy goes into kinetic energy.', 'Right change pays 50, right energy 30, plus up to 20 for right answers.',
        '⛰️ A pressure card lowers the boiling point (a mountaintop). 🕵️ A mystery card hides the substance’s name.'],
      solo: ['Every round: a substance is heated or cooled between two temperatures. Pick what happens and which energy changes.', 'During a change of state the temperature is flat: potential energy. With no change of state: kinetic energy.', 'Change = 50, energy = 30, plus 20 for a right answer.', '⛰️ Pressure card: lower boiling point. 🕵️ Mystery card: no name.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.pf = r; },
      rows: function (q) { var r = q.pf; return r ? [{ key: 'c', title: '🌡️ What happens?', def: r.opts[2].v, opts: r.opts.map(function (x) { return [x.v, x.v]; }) }, { key: 'e', title: '⚡ While it is changing, what energy changes?', def: 'ke', opts: [['pe', 'Potential energy (particles pull apart or together)'], ['ke', 'Kinetic energy (particles speed up or slow down)'], ['both', 'Both'], ['none', 'Neither']] }] : []; },
      pubx: function (q, it) { var r = it.pf; q.pf = { S: r.S, bp: r.bp, card: r.card, T0: r.T0, T1: r.T1, sa: r.sa, sb: r.sb, opts: r.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.pf ? card(q.pf) : ''; },
      score: function (G, it, st) {
        var r = it.pf; G.pf = G.pf || {};
        if (!G.pf[r.id]) G.pf[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var c = String(api.vote(s, 'c', r.opts[2].v)), e = String(api.vote(s, 'e', 'ke')), okC = c === r.ch, okE = e === r.en;
          return { c: c, e: e, okC: okC, okE: okE, pts: (okC ? 50 : 0) + (okE ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.pf[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okC ? ' ✅' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.pf, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
