/* AP Government: hands-on labs (2026-12-15), from Colleen's ChatGPT interactives. Each is its own file in labs/, shown in a frame on #lab/<id>.
   Teacher Portal switch: feature id 'labs'. Progress stays on the student's device. Loaded before app.js, so app.js lists them. */
(function () {
  var F = window.ASLF || null;
  if (F && !F.show('labs')) return;
  GV.labs = GV.labs || {}; GV.labOrder = GV.labOrder || [];
  function lab(id, unit, icon, name, file, blurb) {
    GV.labs[id] = { unit: unit, icon: icon, name: name, blurb: blurb, render: function (el) {
      el.style.padding = '10px'; el.innerHTML = '<iframe title="' + name + '" src="labs/' + file + '.html?v=5" style="display:block;width:100%;height:900px;border:0" scrolling="no" allowtransparency="true"></iframe>';
      var f = el.firstChild;
      f.onload = function () { var d = f.contentDocument, b = d && (d.querySelector('main') || d.body); if (!b) return;
        var fit = function () { if (b.offsetHeight) f.style.height = Math.ceil(b.getBoundingClientRect().height + 12) + 'px'; };
        fit(); new f.contentWindow.ResizeObserver(fit).observe(b); };
    } };
    GV.labOrder.push(id);
  }
  lab('federalism', 1, '🏛️', 'Federalism Challenge', 'federalism', 'Decide which level of government has the authority, settle federalism disputes, and spend restricted grants.');
  lab('gerry', 2, '🧩', 'Gerrymandering Lab', 'gerrymandering', 'Same voters, different lines. Compare three maps of the same made-up state, see packing and cracking, then draw your own.');
  lab('bill', 2, '📜', 'Get Your Bill Passed', 'bill', 'Sponsor a bill. Choose the wording, win the votes, get past a filibuster, and see if the president signs it.');
  lab('checks', 2, '⚖️', 'Checks and Balances Challenge', 'checks', 'Pick the branch, then pick the power it can use. Try the vote simulator to see what two-thirds really takes.');
  lab('budget', 2, '💵', 'Federal Budget Builder', 'budget', 'Build a made-up federal budget. Change taxes and spending, pick an economy, and watch the deficit and five-year debt.');
  lab('poll', 4, '📊', 'Public Opinion and Polling Simulator', 'polling', 'Run made-up polls, compare sampling methods and question wording, and see how sample size changes the margin of error.');
  lab('office', 5, '🗳️', 'Run for Office', 'office', 'Run a made-up House campaign. Spend limited credits, read polls, and compare turnout with the final vote count.');
  lab('electoral', 5, '🗳️', 'Electoral College Simulator', 'electoral', 'Change the votes in any state and watch the count to 270. Can you make a tie, or have one candidate win the most votes and still lose?');
})();
