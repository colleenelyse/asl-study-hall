/* AP Micro: My Common Traps (2026-12-16). Many wrong answers come from the same mix-up. Each trap below lists the wrong choices that fall into it
   ('unit:question:choice', checked by hand), so the site can say "this is the same mix-up as before" and help fix THAT, not just one question.
   Row: id, lesson (walkthrough), name, the trap, the fix, tool ('lab:x' or 'try:x' or ''), tags.
   A trap is beaten after right answers on 3 different questions that set it, with no new slip. Counts live in the site's own saved progress (store.traps). */
(function () {
  var MI = window.MI = window.MI || {};
  var T = [
    ['sunk', '1.5', 'Letting sunk costs decide', 'I already paid for it, so I should finish.', 'That money is gone either way. Compare only the extra benefit and the extra cost from now on.', 'try:sunk', '1:35:1 1:38:1 1:38:3'],
    ['abs', '1.4', 'Absolute vs. comparative advantage', 'Whoever is faster or makes more should do it.', 'Find each side’s opportunity cost. The lower opportunity cost has the comparative advantage.', 'lab:trade', '1:23:2 1:27:3 1:30:1 1:30:2 1:31:1 1:32:3'],
    ['flip', '1.4', 'Flipping the opportunity cost', 'Dividing the wrong way around.', 'Cost of 1 X = what you give up ÷ how many X you get. Say it out loud: “One X costs me…”', 'lab:trade', '1:24:1 1:25:2 1:28:1 1:31:2'],
    ['ppcin', '1.3', 'Shifting the PPC for unemployment', 'People lost jobs, so the curve moves.', 'The curve shows what is possible. Unused workers put you at a point inside it. Only resources or technology move the curve.', '', '1:16:3 1:18:1 1:20:1 1:20:3 1:21:3'],
    ['perdol', '1.6', 'Forgetting “per dollar”', 'Buy more of whatever has the bigger marginal utility.', 'Divide by the price first. Compare MU ÷ P (or MP ÷ P for inputs), then buy more of the bigger one.', 'try:budget', '1:45:1 1:45:2 1:46:1 1:47:1 1:47:2 1:48:1 1:48:2 5:41:3 5:42:1'],
    ['move', '2.1', 'Shift or movement along the curve?', 'Anything that changes the amount shifts the curve.', 'Did this good’s OWN price change? Then move along the curve. Did something else change? Then shift it.', 'lab:shift', '2:0:1 2:1:1 2:1:2 2:2:2 2:3:3 2:4:2 2:6:3 2:8:3 2:13:3 2:49:3 2:79:2 5:29:3'],
    ['goods', '2.5', 'Normal, inferior, substitutes, complements', 'Guessing the label or the sign.', 'Income: positive = normal, negative = inferior. Other good’s price: positive = substitutes, negative = complements.', 'try:income', '2:2:1 2:3:1 2:4:1 2:5:1 2:28:1 2:29:1 2:29:3 2:30:1 2:31:1 2:32:1 2:73:1 2:74:1 2:76:1 2:76:2 2:77:1 2:77:3'],
    ['upside', '2.5', 'Dividing an elasticity upside down', 'Putting the income or price change on top.', '% change in QUANTITY always goes on top.', 'lab:elastic', '2:29:2 2:31:2 2:31:3 2:73:2 2:77:2'],
    ['mid', '2.3', 'Skipping the midpoint', 'Dividing by the starting (or ending) number.', 'Divide each change by the average of the two numbers: (old + new) ÷ 2.', 'lab:elastic', '2:15:1 2:15:2 2:16:3 2:24:2'],
    ['trtest', '2.3', 'Total revenue test backward', 'Price and revenue move together, so it’s elastic.', 'Opposite directions = elastic. Same direction = inelastic. Revenue doesn’t change = unit elastic.', 'lab:elastic', '2:17:1 2:17:2 2:21:2 2:23:3'],
    ['double', '2.7', 'Guessing on two shifts at once', 'Picking up or down for both price and quantity.', 'Write what each shift does alone. If they agree, you know. If they disagree, it is indeterminate.', 'lab:twoshift', '2:43:1 2:44:1 2:44:3 2:45:1 2:45:2 2:47:1 2:47:2 2:47:3'],
    ['bind', '2.8', 'Ceilings and floors in the wrong place', 'A floor goes below and a ceiling goes above.', 'A ceiling binds BELOW equilibrium (shortage). A floor binds ABOVE equilibrium (surplus).', 'lab:controls', '2:50:1 2:50:3 2:51:3 2:52:1 2:52:3 2:53:2 2:53:3 5:19:1 5:19:2 6:37:1 6:37:2 6:38:1 6:38:2 6:38:3 6:40:2'],
    ['half', '2.8', 'Forgetting the ½', 'Base × height for a triangle.', 'Surplus and deadweight loss triangles are ½ × base × height.', 'lab:money', '2:35:1 2:36:1 2:56:1 4:13:1 6:4:1 6:18:1 6:35:1 6:60:1 6:60:3'],
    ['mcavg', '3.2', 'Using an average for “marginal”', 'Total ÷ quantity.', 'Marginal means the CHANGE: new total − old total, divided by how many more you made.', 'lab:costs', '1:42:2 3:0:1 3:7:1 3:10:1 3:11:1 3:22:1 3:22:2'],
    ['dim', '3.3', 'Diminishing returns vs. diseconomies of scale', 'Both mean “getting too big.”', 'One input stays fixed? Short run: diminishing returns. Every input grows? Long run: economies or diseconomies of scale.', '', '3:4:2 3:23:1 3:24:3 3:26:1 3:29:1 3:29:2 3:73:1 3:73:2 3:73:3 3:75:2'],
    ['acct', '3.4', 'Accounting vs. economic profit', 'Revenue minus the bills is the whole story.', 'Accounting profit subtracts explicit costs. Economic profit subtracts implicit costs, too.', 'try:profittypes', '1:33:1 1:33:2 1:33:3 1:34:1 3:31:1 3:31:2 3:32:1 3:32:2 3:34:1 3:76:1'],
    ['zero', '3.4', '“Zero economic profit means earning nothing”', 'Zero profit is bad, so the firm should leave.', 'Zero economic profit = normal profit. The owner earns exactly as much as in the next best choice.', 'try:profittypes', '3:33:1 3:36:1 3:78:1 3:78:2 3:78:3 4:34:1'],
    ['minatc', '3.5', 'Chasing the lowest average cost', 'Produce where ATC is lowest.', 'Produce where MR = MC. The lowest ATC is not the same as the most profit.', 'lab:firm', '3:38:1 3:39:1 3:45:3 4:11:2'],
    ['timesq', '3.5', 'Stopping at “per unit”', 'P − ATC is the profit.', 'P − ATC is the profit on ONE unit. Multiply by the quantity for the total.', 'lab:firm', '3:18:1 3:40:3 3:44:1 4:8:2 4:15:3 4:21:3'],
    ['shut', '3.6', 'Shutting down too soon', 'The firm is losing money, so it should shut down.', 'Short run: shut down only if P is below AVC. Between AVC and ATC, keep going. It loses less that way.', 'lab:firm', '3:46:1 3:46:2 3:47:1 3:50:1 3:52:1 3:52:2 3:55:1 3:55:3 3:71:1'],
    ['mprice', '4.2', 'Reading a monopoly’s price off MR or MC', 'MR = MC gives the price.', 'MR = MC gives the QUANTITY. Go straight up to the demand curve for the price.', 'lab:mono', '4:7:1 4:11:1 4:12:2'],
    ['likepc', '4.2', 'Treating every firm like perfect competition', 'P = MC, so it’s efficient.', 'If demand slopes down, MR is below the price. The firm makes less, and P is above MC.', 'lab:mono', '4:1:2 4:5:1 4:7:2 4:12:1 4:23:2 4:33:2 4:34:2 4:37:2 4:39:1 4:39:2 4:64:3'],
    ['lump', '4.2', 'Lump-sum vs. per-unit tax', 'Any tax changes the output.', 'A lump sum acts like a fixed cost: MC stays, so P and Q stay. A per-unit tax raises MC, so Q falls and P rises.', 'lab:mono', '3:20:1 4:16:1 4:16:3 4:17:1 6:42:1'],
    ['nash', '4.5', 'Nash equilibrium isn’t the best total', 'Pick the box where both do best.', 'Check each player alone: “If the other one stays put, would I switch?” If nobody would, it’s a Nash equilibrium.', 'lab:game', '4:42:2 4:45:1 4:51:2 4:53:3 4:58:1'],
    ['mrp', '5.1', 'Mixing up MP and MRP', 'A worker who adds 6 shirts is worth 6.', 'MP is in units. Multiply by MR to get MRP in dollars, then compare that to the wage.', 'lab:hire', '5:1:1 5:2:3 5:3:3 5:24:2 5:35:1 5:36:2 5:36:3 5:51:2'],
    ['mrc', '5.4', 'Reading the monopsony wage off the wrong curve', 'The wage is where MRP = MRC.', 'MRP = MRC gives the number of WORKERS. Go down to the labor supply curve for the wage.', '', '5:12:1 5:12:2 5:13:3 5:17:1 5:17:2 5:17:3'],
    ['over', '6.2', 'Too much or too little?', 'Mixing up which externality does what.', 'A cost to others: the market makes too MUCH (tax it). A benefit to others: the market makes too LITTLE (subsidize it).', 'lab:ext', '6:7:1 6:8:1 6:8:2 6:8:3 6:11:1'],
    ['rival', '6.3', 'Rival vs. excludable', 'Public good = something the government runs.', 'Ask two questions. Does my using it leave less for you? (rival) Can non-payers be kept out? (excludable)', 'try:freeride', '6:23:1 6:23:2 6:23:3 6:24:1 6:24:2 6:24:3 6:25:1 6:25:2 6:25:3 6:26:1 6:26:2 6:26:3 6:27:1 6:27:2 6:27:3 6:29:2 6:31:2 6:64:1 6:64:3 6:65:1 6:65:2 6:65:3'],
    ['rate', '6.5', 'Judging a tax by dollars, not percent', 'The rich pay more dollars, so it’s progressive.', 'Compare the PERCENT of income. Percent rises with income = progressive. Percent falls = regressive.', 'lab:pie', '6:49:3 6:50:1 6:56:1 6:56:2 6:57:1']
  ].map(function (r) { var tags = r[6].split(' '), qs = []; tags.forEach(function (t) { var k = t.replace(/:\d+$/, ''); if (qs.indexOf(k) < 0) qs.push(k); }); return { id: r[0], l: r[1], u: +r[1].charAt(0), n: r[2], bad: r[3], fix: r[4], tool: r[5], tags: tags, qs: qs, need: Math.min(3, qs.length) }; });
  var byTag = {}, byId = {}; T.forEach(function (t) { byId[t.id] = t; t.tags.forEach(function (g) { byTag[g] = t; }); });
  /* Number crunch questions (new numbers each time): which wrong choice of each kind is which trap. Right answers there count once per kind. */
  var GEN = { ppc: { 1: 'flip' }, perdollar: { 2: 'perdol' }, elas: { 1: 'upside', 2: 'mid' }, surplus: { 1: 'half' }, tax: { 1: 'half' }, extdwl: { 1: 'half' }, shortage: { 2: 'bind' }, incel: { 1: 'goods', 2: 'upside', 3: 'goods' }, profit: { 3: 'timesq' }, mc: { 1: 'mcavg', 3: 'mcavg' }, fc: { 1: 'timesq' }, econ: { 1: 'acct' }, mrp: { 2: 'mrp' }, taxtype: { 1: 'rate', 2: 'rate' } };
  Object.keys(GEN).forEach(function (k) { Object.keys(GEN[k]).forEach(function (j) { var t = byId[GEN[k][j]]; byTag['x:' + k + ':' + j] = t; (t.gen || (t.gen = [])).push('x:' + k); }); });
  function genKey(w) { return GEN[w.k] && !(w.k === 'tax' && w.rev) ? 'x:' + w.k : ''; }
  var box = function () { return {}; }, save = function () {};

  function today() { var d = new Date(); return (d.getMonth() + 1) + '/' + d.getDate(); }
  /* every answered question comes through here: j = the picked choice (0 is right) */
  function note(key, j) {
    var S = box(), t = j > 0 ? byTag[key + ':' + j] : null, won = null;
    if (t) { var s = S[t.id] || (S[t.id] = { n: 0 }); s.n++; s.r = {}; s.b = 0; s.d = today(); }
    if (j === 0) T.forEach(function (x) { var s = S[x.id]; if (!s || s.b || (x.qs.indexOf(key) < 0 && (x.gen || []).indexOf(key) < 0)) return; s.r = s.r || {}; s.r[key] = 1; if (Object.keys(s.r).length >= x.need) { s.b = today(); won = x; } });
    if (t || j === 0) save();
    return t ? { t: t, n: S[t.id].n } : won ? { won: won } : null;
  }
  function flag(f) {
    if (!f) return '';
    if (f.won) return '<div class="trflag win">🏆 <b>Trap beaten: ' + f.won.n + '.</b> You got ' + f.won.need + ' different questions right since your last slip.</div>';
    var say = f.t.n + '. The fix: ' + f.t.fix;
    return '<div class="trflag">🪤 <b>' + (f.n > 1 ? 'Same trap again (' + f.n + ' times now)' : 'Trap') + ': ' + f.t.n + '.</b> ' + f.t.fix + ' ' + MI.ui.sayBtn(say) + (f.n > 1 ? ' <a href="#traps/' + f.t.id + '">Fix this trap →</a>' : '') + '</div>';
  }
  function open(o) { return T.filter(function (t) { return o('u' + t.u); }); }
  function mine(o) { var S = box(); return open(o).filter(function (t) { return S[t.id] && S[t.id].n; }).sort(function (a, b) { var x = S[a.id], y = S[b.id]; return (x.b ? 1 : 0) - (y.b ? 1 : 0) || y.n - x.n; }); }
  function top(o) { var m = mine(o).filter(function (t) { var s = box()[t.id]; return !s.b && s.n >= 3; }); return m[0] || null; }

  function card(t, big) {
    var s = box()[t.id] || { n: 0 }, got = s.r ? Object.keys(s.r).length : 0, dots = '';
    for (var i = 0; i < t.need; i++) dots += '<i class="' + (s.b || i < got ? 'on' : '') + '"></i>';
    var lab = /^lab:/.test(t.tool) ? t.tool.slice(4) : '', tr = /^try:/.test(t.tool) ? t.tool.slice(4) : '';
    return '<div class="card trcard' + (s.b ? ' beat' : '') + '" id="trap-' + t.id + '"><div class="trh"><h3>' + (s.b ? '🏆' : '🪤') + ' ' + t.n + '</h3><span class="tag">Lesson ' + t.l + '</span></div>' +
      (s.n ? '<p class="small">' + (s.b ? 'Beaten on ' + s.b + '. You slipped here ' + s.n + (s.n === 1 ? ' time' : ' times') + ' before.' : 'You’ve slipped here <b>' + s.n + (s.n === 1 ? ' time' : ' times') + '</b>, last on ' + s.d + '.') + '</p>' : '') +
      '<div class="trvs"><div class="trbad"><b>✗ The trap</b><span>' + t.bad + '</span></div><div class="trarr" aria-hidden="true">➜</div><div class="trfix"><b>✓ The fix</b><span>' + t.fix + '</span></div></div>' +
      '<div class="actions"><button class="btn primary trgo" type="button" data-trap="' + t.id + '">💪 ' + (s.b ? 'Practice it again' : 'Beat this trap') + '</button>' + MI.ui.sayBtn(t.n + '. The trap: ' + t.bad + ' The fix: ' + t.fix, 'Read it to me') + '</div>' +
      (s.n && !s.b ? '<div class="trdots"><span class="small">Right since your last slip: ' + got + ' of ' + t.need + '</span>' + dots + '</div>' : '') +
      (MI.explain && MI.explain.has(t.l) ? '<div class="xslot" data-t="' + t.l + '"><button class="btn xopen" type="button">🎬 Watch it step by step</button></div>' : '') +
      (tr && MI.tryit && MI.tryit.has(tr) ? '<div class="lmoveslot"><button class="btn lmove" type="button" data-g="' + tr + '">🎛️ Try it yourself</button></div>' : '') +
      (lab && MI.labs && MI.labs[lab] && !MI.traps.shut(lab) ? '<div class="llabslot"><button class="btn llab" type="button" data-lab="' + lab + '">' + MI.labs[lab].icon + ' Open the lab here: ' + MI.labs[lab].name + '</button></div>' : '') + '</div>';
  }
  function page(o, one) {
    var S = box(), m = mine(o), act = m.filter(function (t) { return !S[t.id].b; }), beat = m.filter(function (t) { return S[t.id].b; }), rest = open(o).filter(function (t) { return !S[t.id] || !S[t.id].n; });
    if (one && byId[one] && o('u' + byId[one].u)) return '<p><a href="#traps">← All my traps</a></p>' + card(byId[one], true);
    return '<div class="card"><h2>🪤 My common traps</h2><p class="lead">' + (act.length ? 'These are the mix-ups behind your wrong answers, with the most frequent first. Fix one and several kinds of questions get easier.' : beat.length ? 'You’ve beaten every trap you fell into. Nice work!' : 'Nothing here yet. When you miss a question, the site checks if it was a common mix-up and keeps count here.') + '</p>' +
      (act.length ? '<p class="small">To beat a trap, get different questions about it right, with no new slips, until its circles fill up.</p>' : '<div class="actions"><a class="btn primary" href="#daily">Try the Daily 10</a></div>') + '</div>' +
      act.map(function (t) { return card(t); }).join('') +
      (beat.length ? '<h3 class="ch">🏆 Beaten</h3>' + beat.map(function (t) { return card(t); }).join('') : '') +
      (rest.length ? '<details class="card trall"><summary>👀 Other traps to watch for (' + rest.length + ')</summary>' + rest.map(function (t) { return '<a class="trrow" href="#traps/' + t.id + '"><b>' + t.n + '</b><span>' + t.fix + '</span></a>'; }).join('') + '</details>' : '');
  }
  MI.traps = { list: T, byId: byId, bind: function (g, s) { box = g; save = s; }, note: note, genKey: genKey, tagOf: function (key, j) { return byTag[key + ':' + j] || null; }, flag: flag, mine: mine, top: top, page: page, shut: function () { return false; } };
})();
