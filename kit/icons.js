/* asl.cool student kit: activity-type icons (2026-12-10, Colleen's design standards, section 15).
   One drawn icon per KIND of activity, the same on every site, instead of emoji.
   KICON(name, label?)  returns an inline SVG string (24×24 line drawing in the text color).
   With a label the icon is read by screen readers; without one it is hidden from them.
   Names: practice (checked answer choices), example (watch a worked example), lab (hands-on lab or simulator),
   cards (flashcards), game, test (practice test), review (review and missed questions), book (glossary, notes),
   table (periodic table or chart), path (learning path), match (matching). */
(function () {
  var P = {
    practice: '<rect x="3" y="3" width="18" height="5" rx="2.5"/><circle cx="6.5" cy="5.5" r="1"/><path d="M10 5.5h7.5"/><rect x="3" y="9.5" width="18" height="5" rx="2.5" fill="currentColor" fill-opacity=".2"/><path d="M5.2 12.1l1.3 1.2 2.2-2.6"/><path d="M10.5 12h7"/><rect x="3" y="16" width="18" height="5" rx="2.5"/><circle cx="6.5" cy="18.5" r="1"/><path d="M10 18.5h7.5"/>',
    example: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    lab: '<path d="M9 3h6M10 3v6.2L4.6 18.3A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.7-2.7L14 9.2V3"/><path d="M7 15h10"/><circle cx="11" cy="18" r=".6" fill="currentColor"/><circle cx="14" cy="17.2" r=".6" fill="currentColor"/>',
    cards: '<rect x="7.5" y="4" width="13" height="16" rx="2"/><path d="M5.5 6.5H5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h8.5"/><path d="M11 10h6M11 13.5h4"/>',
    game: '<path d="M7 8h10a4 4 0 0 1 4 4l.4 3.6a2.4 2.4 0 0 1-4.2 1.8L15.5 15h-7l-1.7 2.4a2.4 2.4 0 0 1-4.2-1.8L3 12a4 4 0 0 1 4-4z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11.2" r=".8" fill="currentColor"/><circle cx="17.3" cy="13" r=".8" fill="currentColor"/>',
    test: '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M8.2 11.2l1.2 1.2 2-2.2M8.2 16.2l1.2 1.2 2-2.2"/><path d="M13.5 11.5h2.5M13.5 16.5h2.5"/>',
    review: '<path d="M20 11a8 8 0 0 0-14.3-4.6M4 13a8 8 0 0 0 14.3 4.6"/><path d="M5.2 3.2v3.6h3.6M18.8 20.8v-3.6h-3.6"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5V20"/>',
    table: '<path d="M3 4h3v3h3v3h6V7h3V4h3v11H3z"/><path d="M7 19h10"/>',
    path: '<circle cx="5" cy="18" r="2"/><circle cx="12" cy="11" r="2"/><circle cx="19" cy="5" r="2"/><path d="M6.5 16.5l4-4M13.5 9.5l4-3"/>',
    match: '<path d="M3 7h6v3a2 2 0 1 1 0 4v3H3z"/><path d="M12 7h9v10h-9v-3a2 2 0 1 0 0-4z"/>'
  };
  window.KICON = function (name, label) {
    var d = P[name] || P.practice;
    return '<svg class="k-ic k-ic-' + (P[name] ? name : 'practice') + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"' +
      (label ? ' role="img" aria-label="' + String(label).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + '>' + d + '</svg>';
  };
  window.KICON.names = Object.keys(P);
})();
