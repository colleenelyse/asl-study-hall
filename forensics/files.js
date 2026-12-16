/* Practice Case Files (2026-12-15): made-up cases and extra labs, each its own page in inv/ shown inside the site.
   Built by forensics-materials/inv-src/build-inv.py. Only "steps done" is saved, on this device. */
(function () {
  'use strict';
  var FS = window.FS, KEY = 'aslcool-forensics-files-v1';
  FS.files = [
    { id: 'h1', g: 'case', name: 'The Missing Trophy', blurb: 'A trophy is gone from the display case. Was it stolen?', tag: 'Start here', img: 'hallway' },
    { id: 'h2', g: 'case', name: 'The Anonymous Letter', blurb: 'Run the ink and compare the pens. Can ink tell you who wrote a note?', img: 'office' },
    { id: 'h3', g: 'case', name: 'The Broken Window', blurb: 'Glass, a muddy shoe print, and three witnesses.', img: 'scene-storefront' },
    { id: 'h4', g: 'case', name: 'The Parking Lot Collision', blurb: 'Measure the scene, move the car, and compare the tire marks.', img: 'parking-lot' },
    { id: 'h5', g: 'case', name: 'The Missing Exam', blurb: '20 exams were printed, but only 19 are in the cabinet. Build the timeline.', img: 'classroom' },
    { id: 'h6', g: 'case', name: 'The Museum Theft', blurb: 'Compare a blue fiber and a glass chip to everything nearby.', img: 'museum-gallery' },
    { id: 'h7', g: 'case', name: 'Evidence Contamination', blurb: 'The lab’s blank sample was not blank. Trace what went wrong.', img: 'lab' },
    { id: 'h8', g: 'case', name: 'The Unsolved Case', blurb: 'Not every case gets solved. Show what the evidence can and cannot say.', tag: 'Challenge', img: 'workshop' },
    { id: 'board', g: 'case', name: 'Evidence Board', blurb: 'Link each claim to its evidence for two cases, then write the reports.', tag: 'After the Museum and Unsolved cases' },
    { id: 'mystery', g: 'case', name: 'Mystery Case Files', blurb: 'Twelve different cases. Play again for new evidence.', tag: 'Play again' },
    { id: 'scene', g: 'lab', name: 'Scene Search and Sketch', blurb: 'Search a grid, measure from fixed points, and sketch where the evidence was.', img: 'classroom' },
    { id: 'quality', g: 'lab', name: 'Lab Quality Check', blurb: 'Check the receipt and the controls first. Then decide what the pattern can say.', img: 'lab' },
    { id: 'testimony', g: 'lab', name: 'Testimony Practice', blurb: 'Say what the evidence shows, and what it does not, even when a question pushes you.', img: 'office' },
    { id: 'weight', g: 'lab', name: 'Evidence Weight', blurb: 'Watch a made-up group of 1,000 records to see how much a feature really tells you.', img: 'lab' },
    { id: 'camera', g: 'lab', name: 'Evidence Camera', blurb: 'Line up the camera, add the scale, and measure the evidence.' },
    { id: 'custody', g: 'lab', name: 'Collect, Seal, Transfer', blurb: 'Keep the chain of custody unbroken from the scene to the lab.' },
    { id: 'transfer', g: 'lab', name: 'Evidence Transfer', blurb: 'See how traces move between gloves, tools, and evidence.' },
    { id: 'footwear', g: 'lab', name: 'Shoe Print Match', blurb: 'Flip, overlay, and compare three shoes with one print.' },
    { id: 'tires', g: 'lab', name: 'Tire Track Match', blurb: 'Same tread pattern or same tire? Look for the damage.' }
  ];
  function all() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  FS.fileDone = function (id) { var p = all()[id]; return p && p.of ? (p.n >= p.of ? 'Done' : p.n + ' of ' + p.of + ' steps') : ''; };
  FS.fileFrame = function (el, f) {
    el.innerHTML = '<iframe class="inv-frame" title="' + f.name + '" src="inv/' + f.id + '/index.html" scrolling="no"></iframe>';
  };
  window.addEventListener('message', function (e) {
    var d = e.data, fr = document.querySelector('.inv-frame'); if (!fr || e.source !== fr.contentWindow || !d || d.ch !== 'asl-inv') return;
    if (d.t === 'h') fr.style.height = Math.max(300, Math.min(30000, +d.h || 0)) + 'px';
    if (d.t === 'p') {
      var n = +d.n, of = +d.of, id = String(d.id); if (!(of > 0 && n >= 0 && n <= of) || !FS.files.some(function (f) { return f.id === id; })) return;
      var a = all(); if (!a[id] || a[id].of !== of || n > a[id].n) { a[id] = { n: n, of: of }; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (x) {} }
    }
  });
})();
