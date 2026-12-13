/* asl.cool/apgov: mistake replays (2026-12-12, Colleen asked for these on every study site; shared look from kit/mistake.js).
   After a wrong pick, show where the student's pick really sits next to the right answer, and the spot where they split:
     - amendments: the pick and the right amendment on the amendment strip, with what each protects
     - powers: who holds each power (House, Senate, both houses, president, courts) on a branch row
     - federalism: national (delegated), state (reserved), or both (concurrent)
     - required cases: each case's year, clause, and ruling side by side (from GV.cases)
   GV.replay(it, pick, right) → html or ''. Only when BOTH choices map to a place we know; otherwise nothing.
   Every fact is in the tables below (checked by scratchpad/replaycheck.js). Nothing is saved or sent. */
(function () {
  var ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth', 'seventeenth', 'eighteenth', 'nineteenth', 'twentieth', 'twenty-first', 'twenty-second', 'twenty-third', 'twenty-fourth', 'twenty-fifth', 'twenty-sixth', 'twenty-seventh'];
  /* what each amendment protects or does (short) */
  var AM = { 1: 'speech, press, religion, assembly, petition', 2: 'keep and bear arms', 3: 'no soldiers housed in homes in peacetime', 4: 'no unreasonable searches and seizures', 5: 'grand jury, no double jeopardy or self-incrimination, due process, takings', 6: 'speedy public trial, jury, a lawyer', 7: 'jury in civil cases', 8: 'no excessive bail or cruel and unusual punishment', 9: 'rights not listed are still kept by the people', 10: 'powers not given to the national government are reserved to the states or the people',
    11: 'limits lawsuits against states in federal court', 12: 'separate electoral votes for president and vice president', 13: 'ended slavery', 14: 'citizenship, due process, equal protection (applies to states)', 15: 'voting not denied by race', 16: 'federal income tax', 17: 'senators elected directly by voters', 18: 'banned alcohol', 19: 'women’s right to vote', 20: 'new terms start in January (lame-duck period shortened)', 21: 'ended the ban on alcohol', 22: 'president limited to two terms', 23: 'electoral votes for Washington, D.C.', 24: 'no poll taxes in federal elections', 25: 'presidential succession and disability', 26: 'voting age 18', 27: 'congressional pay raises take effect after the next election' };
  function amendsIn(t) {      // every amendment a choice names
    t = strip(t).toLowerCase(); var out = [], m, re = /\b(\d{1,2})(?:st|nd|rd|th) amendment/g;
    while ((m = re.exec(t))) if (AM[+m[1]] && out.indexOf(+m[1]) < 0) out.push(+m[1]);
    for (var i = ORD.length - 1; i > 0; i--) { var k = t.indexOf(ORD[i] + ' amendment'); if (k >= 0 && (i > 19 || t.slice(Math.max(0, k - 7), k) !== 'twenty-') && out.indexOf(i) < 0) out.push(i); }
    return out;
  }
  function amendOf(t) { var a = amendsIn(t); return a.length === 1 ? a[0] : 0; }
  function many(t) { return /,.* and |; /.test(strip(t)); }      // a list of several things: no replay
  /* powers: [pattern, holder]. Holders: house, senate, congress, pres, courts */
  var WHO = { house: 'House', senate: 'Senate', congress: 'Congress (both houses)', pres: 'President', courts: 'Federal courts' };
  var POW = [
    [/\bimpeach(es|ing)?\b(?! trial)|bring(s)? (formal )?charges of impeachment|vote(s)? to impeach/, 'house'],
    [/\btr(y|ies) (impeachment|impeached)|impeachment trial|remove(s)? .*(official|president).* from office|convict/, 'senate'],
    [/originat\w* (revenue|tax|spending)|revenue bills|tax bills (must )?start/, 'house'],
    [/(ratif|approv|consent)\w* (to )?(a |all )?treat/, 'senate'],
    [/confirm\w* .*(appoint|judge|justice|cabinet|nominee|ambassador)|(advice and consent)(?! .*treat)/, 'senate'],
    [/\bveto(es)? (a |the )?(bill|law|legislation)|\bveto power\b/, 'pres'],
    [/override\w* (a |the )?(president.s )?veto/, 'congress'],
    [/\bpardon/, 'pres'],
    [/commander in chief/, 'pres'],
    [/declar\w* war/, 'congress'],
    [/(negotiat|make)\w* (a |the )?treat/, 'pres'],
    [/nominat\w* (federal )?(judge|justice)|appoint\w* (federal )?(judge|justice)/, 'pres'],
    [/judicial review|declar\w* (a |the )?(law|act|laws)\w* unconstitutional|strike(s)? down (a |the )?law/, 'courts'],
    [/power of the purse|appropriat\w* (money|funds)|(set|pass)\w* the (federal )?budget/, 'congress']
  ];
  function powOf(t) { t = strip(t).toLowerCase(); for (var i = 0; i < POW.length; i++) if (POW[i][0].test(t)) return POW[i][1]; return ''; }
  /* federalism: delegated (national), reserved (state), concurrent (both) */
  var FWHO = { nat: 'National government (delegated power)', state: 'State governments (reserved power)', both: 'Both (concurrent power)' };
  var FED = [
    [/coin(s|ing)? money|print(s|ing)? money/, 'nat'], [/declar\w* war/, 'nat'], [/(regulat\w* )?(interstate|foreign) (commerce|trade)/, 'nat'], [/(make|sign)\w* treat/, 'nat'], [/maintain\w* (an )?(army|navy|military)|rais\w* (an )?army/, 'nat'], [/post offices?/, 'nat'], [/naturaliz/, 'nat'],
    [/(run|conduct|hold)\w* elections|set(s|ting)? up (local )?elections/, 'state'], [/(establish|run)\w* (public )?schools/, 'state'], [/(issu|grant)\w* (driver|marriage|professional)\w* licens/, 'state'], [/intrastate|within (the |a )?state/, 'state'], [/(establish|create)\w* local governments/, 'state'], [/ratif\w* (constitutional )?amendments/, 'state'],
    [/(collect|lev(y|ies)|impos)\w* taxes/, 'both'], [/borrow\w* money/, 'both'], [/(establish|create)\w* courts/, 'both'], [/(make|enforce)\w* laws/, 'both']
  ];
  function fedOf(t) { t = strip(t).toLowerCase(); for (var i = 0; i < FED.length; i++) if (FED[i][0].test(t)) return FED[i][1]; return ''; }
  function strip(h) { return String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return GV.ui && GV.ui.esc ? GV.ui.esc(s) : String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function caseOf(t) { t = strip(t); var cs = GV.cases || [], hit = []; for (var i = 0; i < cs.length; i++) { var n = cs[i].name.split(/ v\. /)[0]; if (t.indexOf(cs[i].name) >= 0 || (n.length > 4 && t.indexOf(n + ' v.') >= 0)) hit.push(cs[i]); } return hit.length === 1 ? hit[0] : null; }      // only a choice that names ONE case
  function clip(s, n) { s = strip(s); if (s.length <= n) return s; var c = s.slice(0, n); var d = c.lastIndexOf('. '); return (d > n * .5 ? c.slice(0, d + 1) : c.replace(/\s\S*$/, '') + '…'); }
  function row(kind, tag, main, res) { return '<div class="kmx-row ' + kind + '"><span><span class="kmx-tag">' + tag + '</span><b>' + main[0] + '</b></span><span class="kmx-math">' + main[1] + '</span><span class="kmx-res">' + res + '</span></div>'; }
  function box(title, sub, body) { if (window.KMIST) KMIST.css(); return '<div class="kmx gvrp" role="group" aria-label="Where your answer went wrong"><h4>🔎 ' + title + '</h4><p class="kmx-sub">' + sub + '</p>' + body + '</div>'; }
  function strip3(items, pick, right) {      // a row of chips: places, with pick ✗ and right ✓
    return '<div class="gvrp-strip">' + items.map(function (x) { var c = x[0] === pick ? ' no' : x[0] === right ? ' ok' : ''; return '<span class="gvrp-chip' + c + '" title="' + esc(x[2] || '') + '">' + (c === ' no' ? '✗ ' : c === ' ok' ? '✓ ' : '') + x[1] + '</span>'; }).join('') + '</div>';
  }

  function replay(it, pick, right) {
    if (!pick || !right || pick === right) return '';
    var q = strip(it.q), pt = pick.t, rt = right.t;
    if (many(pt) || many(rt)) return '';
    /* 1. amendments */
    var ap = amendOf(pt), ar = amendOf(rt);
    if (ap && ar && ap !== ar && amendsIn(rt).indexOf(ap) < 0 && amendsIn(pt).indexOf(ar) < 0) {
      var lo = Math.min(ap, ar), hi = Math.max(ap, ar), list = [];
      if (hi <= 10) for (var i = 1; i <= 10; i++) list.push([i, i, AM[i]]); else { list.push([ap, ap, AM[ap]]); list.push([ar, ar, AM[ar]]); list.sort(function (a, b) { return a[0] - b[0]; }); }
      return box('Where your pick sits', hi <= 10 ? 'The Bill of Rights, amendments 1 to 10. Your pick is pink; the right one is green.' : 'Your pick is pink; the right one is green.',
        strip3(list, ap, ar) +
        row('no', 'Your pick', [ord(ap) + ' Amendment', AM[ap]], '✗') + row('ok', 'Right answer', [ord(ar) + ' Amendment', AM[ar]], '✓'));
    }
    /* 2. federalism (when the question is about levels of government) */
    if (/\bstates?\b|federal(ism)?\b|national government|reserved|concurrent|delegated|enumerated/i.test(q)) {
      var fp = fedOf(pt), fr = fedOf(rt);
      if (fp && fr && fp !== fr) return box('Who holds each power', 'Your pick belongs to a different level of government.', strip3([['nat', '🏛️ National'], ['both', '🤝 Both'], ['state', '🏠 States']], fp, fr) +
        row('no', 'Your pick', [esc(clip(pt, 60)), FWHO[fp]], '✗') + row('ok', 'Right answer', [esc(clip(rt, 60)), FWHO[fr]], '✓'));
    }
    /* 3. powers of the branches */
    var pp = powOf(pt), pr = powOf(rt);
    if (pp && pr && pp !== pr) return box('Who holds each power', 'You picked a power of the ' + WHO[pp] + '; the right answer is a power of the ' + WHO[pr] + '.',
      strip3([['house', '🏛️ House'], ['senate', '🏛️ Senate'], ['congress', '🏛️🏛️ Both houses'], ['pres', '🦅 President'], ['courts', '⚖️ Courts']], pp, pr) +
      row('no', 'Your pick', [esc(clip(pt, 60)), WHO[pp]], '✗') + row('ok', 'Right answer', [esc(clip(rt, 60)), WHO[pr]], '✓'));
    /* 4. required cases */
    var cp = caseOf(pt), cr = caseOf(rt);
    if (cp && cr && cp !== cr) return box('The two cases side by side', 'Your pick is a real required case, but it is about something else.',
      row('no', 'Your pick · ' + cp.year, [esc(cp.name), '<b>' + esc(cp.clause) + '.</b> ' + esc(cp.clue || clip(cp.why, 150))], '✗') +
      row('ok', 'Right answer · ' + cr.year, [esc(cr.name), '<b>' + esc(cr.clause) + '.</b> ' + esc(cr.clue || clip(cr.why, 150))], '✓'));
    return '';
  }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  var st = document.createElement('style');
  st.textContent = '.gvrp-strip{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.gvrp-chip{min-width:34px;text-align:center;padding:5px 10px;border-radius:999px;background:var(--k-surface,#1b1e3a);border:2px solid transparent;font-weight:800;opacity:.55}.gvrp-chip.no{border-color:var(--k-bad,#ff7b8f);color:var(--k-bad,#ff7b8f);opacity:1;animation:gvrpp .6s ease-out}.gvrp-chip.ok{border-color:var(--k-good,#6fdc8c);color:var(--k-good,#6fdc8c);opacity:1;animation:gvrpp .6s ease-out .3s both}@keyframes gvrpp{0%{transform:scale(.7)}60%{transform:scale(1.15)}to{transform:none}}@media (prefers-reduced-motion:reduce){.gvrp-chip{animation:none!important}}details.gvrpd{margin-top:10px}details.gvrpd summary{cursor:pointer;font-weight:800;min-height:32px}';
  document.head.appendChild(st);
  GV.replay = replay;
  GV.replayParts = { amendOf: amendOf, powOf: powOf, fedOf: fedOf, caseOf: caseOf, AM: AM };
})();
