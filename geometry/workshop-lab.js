/* asl.cool/geometry: Triangle Workshop (batch 7 zip, 2026-12-16). Five stations (angle relationships, medians and altitudes, midsegments,
   "can a triangle exist?", triangle centers), each with an Explore lab and a practice round of 51 questions. The zip's own files live in
   geometry/workshop/ (loaded only when the lab is opened). It shows only the stations for the student's course (Prep, Accel, Honors). */
(function () {
  var GEO = window.GEO; if (!GEO || !GEO.labs) return;
  var loaded = null;
  function load(src) { return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error(src)); }; document.head.appendChild(s); }); }
  function ready() {
    if (loaded) return loaded;
    if (!document.getElementById('twx-css')) { var l = document.createElement('link'); l.id = 'twx-css'; l.rel = 'stylesheet'; l.href = 'workshop/workshop.css?v=1'; document.head.appendChild(l); }
    loaded = ['geometry-primitives', 'triangle-model', 'bank', 'workshop'].reduce(function (p, f) { return p.then(function () { return load('workshop/' + f + '.js?v=1'); }); }, Promise.resolve());
    loaded.catch(function () { loaded = null; });
    return loaded;
  }
  GEO.labs.workshop = {
    u: 6, lesson: '6.3', also: ['5.1', '5.4', '6.1', '6.2', '6.4', '6.5'], name: 'Triangle Workshop',
    blurb: 'Five stations on triangles: angles, medians and altitudes, midsegments, can a triangle exist, and triangle centers. Explore each one, then practice.',
    render: function (el) {
      el.innerHTML = '<div id="twx"><p class="muted" role="status">Loading the workshop…</p></div>';
      ready().then(function () {
        var host = el.querySelector('#twx'); host.innerHTML = '';
        var api = window.mountTriangleWorkshop(host, window.TriangleModel, window.TriangleBank, window.GeometryLab);
        var lv = { prep: 'Prep', accel: 'Accel', honors: 'Honors' }[GEO.myCourse ? GEO.myCourse() : ''];
        var sel = host.querySelector('#level'); if (lv && sel) { sel.value = lv; sel.dispatchEvent(new Event('change')); }
      }).catch(function () { el.innerHTML = '<p class="muted">The workshop did not load. Check your connection and reload the page.</p>'; });
    }
  };
})();
