/* asl.cool/geometry: Transformation and Similarity Lab (batch 10 zip, 2026-12-16). Seven explorers (translation, reflection, rotation, dilation,
   composition, similarity, shadow survey) with practice questions. The zip's files live in geometry/transform/ (loaded when the lab opens).
   The diagrams are drawn live from the numbers, so no picture files are needed. Nothing is saved or sent. */
(function () {
  var GEO = window.GEO; if (!GEO || !GEO.labs) return;
  var loaded = null;
  function load(src) { return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error(src)); }; document.head.appendChild(s); }); }
  function ready() {
    if (loaded) return loaded;
    if (!document.getElementById('trx-css')) { var l = document.createElement('link'); l.id = 'trx-css'; l.rel = 'stylesheet'; l.href = 'transform/transform.css?v=1'; document.head.appendChild(l); }
    loaded = ['geometry', 'bank', 'lab', 'practice', 'transform-ui'].reduce(function (p, f) { return p.then(function () { return load('transform/' + f + '.js?v=1'); }); }, Promise.resolve());
    loaded.catch(function () { loaded = null; });
    return loaded;
  }
  GEO.labs.tlab = {
    u: 4, lesson: '4.1', also: ['4.2', '4.3', '4.4', '4.5', '4.6'], name: 'Transformation Lab',
    blurb: 'Slide, flip, turn, and resize a triangle. Watch the coordinates, lengths, and area change (or stay the same), then try practice questions.',
    render: function (el) {
      el.innerHTML = '<div id="trx"><p class="muted" role="status">Loading the lab…</p></div>';
      ready().then(function () {
        var host = el.querySelector('#trx');
        host.innerHTML = '<main class="wrap"><header class="header"><div><p class="muted">Move the controls and inspect how the corresponding measurements change.</p></div></header><div class="modebar"><div><button id="explore" type="button" aria-pressed="true">Explore</button><button id="practice" type="button" aria-pressed="false">Mixed practice</button></div></div><nav id="tabs" class="tabs" aria-label="Explore topics"></nav><div id="work"></div></main>';
        window.mountTransform(host, {});
      }).catch(function () { el.innerHTML = '<p class="muted">The lab did not load. Check your connection and reload the page.</p>'; });
    }
  };
})();
