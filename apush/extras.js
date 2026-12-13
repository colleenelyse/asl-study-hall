window.US = window.US || {}; US.U = US.U || {};
/* asl.cool/apush: tips for every drawing. (The key dates sheet is built from each period's timeline in app.js.) */
US.graphTips = {};
(function () {
  var tips = [
    'Read it top to bottom: earliest first.',
    'For each event, ask the AP questions: What caused it? What did it lead to? Who was affected, and how?',
    'Group events into a few big themes (for example: politics, economy, society, and America in the world). Most AP questions ask about a theme, not one date.',
    'Learn the ORDER more than the exact year. AP questions often ask which event came first or most directly led to another.',
    'Periods overlap on purpose (for example, 1844–1877 and 1865–1898). Overlaps show that history does not stop and start at neat dates.'
  ];
  for (var n = 1; n <= 9; n++) US.graphTips['tl-' + n] = tips;
})();
