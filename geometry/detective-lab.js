/* asl.cool/geometry: Geometry Error Detective (batch 9 zip, 2026-12-16). Students read the givens and a claim, then decide whether the claim is
   guaranteed, impossible, or not enough information, and pick the reasoning. The zip's files live in geometry/detective/ (loaded when the
   lab opens). It starts on the student's course (Prep, Accel, Honors). Nothing is saved or sent. */
(function () {
  var GEO = window.GEO; if (!GEO || !GEO.labs) return;
  var loaded = null;
  function load(src) { return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error(src)); }; document.head.appendChild(s); }); }
  function ready() {
    if (loaded) return loaded;
    if (!document.getElementById('dtx-css')) { var l = document.createElement('link'); l.id = 'dtx-css'; l.rel = 'stylesheet'; l.href = 'detective/detective.css?v=1'; document.head.appendChild(l); }
    loaded = ['bank', 'detective', 'detective-ui'].reduce(function (p, f) { return p.then(function () { return load('detective/' + f + '.js?v=1'); }); }, Promise.resolve());
    loaded.catch(function () { loaded = null; });
    return loaded;
  }
  GEO.labs.detective = {
    u: 5, lesson: '5.1', also: ['1.6', '3.2', '3.7', '5.2', '5.3', '5.4', '5.5', '5.6', '6.1', '6.2', '6.3', '6.4', '6.5', '7.1', '7.2', '7.3', '7.4', '7.5', '7.6'], name: 'Error Detective',
    blurb: 'A drawing can fool you. Read only the givens, then decide: is the claim guaranteed, impossible, or not enough information? Pick the reasoning, then see the evidence.',
    render: function (el) {
      el.innerHTML = '<div id="dtx"><p class="muted" role="status">Loading the cases…</p></div>';
      ready().then(function () {
        var host = el.querySelector('#dtx');
        host.innerHTML = '<main class="wrap"><header class="header"><div><h1>Geometry Error Detective</h1></div><div class="filters"><label>Course<select id="level"><option>All</option><option>Prep</option><option>Accel</option><option>Honors</option></select></label><label>Topic<select id="topic"></select></label><button id="restart" type="button">Restart</button></div></header><div id="progress" class="progress"></div><div id="work"></div></main>';
        var lv = { prep: 'Prep', accel: 'Accel', honors: 'Honors' }[GEO.myCourse ? GEO.myCourse() : ''];
        window.mountDetective(host, window.GEODET_BANK, { level: lv || 'All' });
      }).catch(function () { el.innerHTML = '<p class="muted">The cases did not load. Check your connection and reload the page.</p>'; });
    }
  };
})();
