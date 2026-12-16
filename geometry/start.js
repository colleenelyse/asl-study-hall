/* asl.cool/geometry: Scratch Paper "Show Me How to Start" setups (2026-12-15, Colleen: "let students choose if they want just the problem
   written or if they want more support with a 'show me how to start the setup'").
   GEO.start(it) → { html } the blank frame for this question (formula with empty boxes, the equation to fill in, the steps to follow), or null.
   It sets the work up. It never fills in the answer. Plain ES5. */
(function (root) {
  var GEO = root.GEO = root.GEO || {};
  function pl(t) { return String(t == null ? '' : t).replace(/\u2060/g, '').replace(/<table.*?<\/table>/g, ' ').replace(/<sup>([^<]*)<\/sup>/g, '^$1').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
  var B = '<span class="bl"></span>', fr = function (a, b) { return '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function li(a) { return '<ol>' + a.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>'; }
  function big(s) { return '<p class="big">' + s + '</p>'; }
  var isDia = function (it) { return !!(it.f && (it.f.P || it.f.grid || it.f.tv)); };
  GEO.start = function (it) {
    var q = pl(it.q), t = String(it.t || ''), m, hasX = /\bx\b/.test(q), fig = !!it.f;
    /* ---- Unit 1 ---- */
    if (/Find the (midpoint|coordinate of the midpoint)|is the midpoint of AB, and A is at|midpoint of the segment from/.test(q) && (/\(/.test(q) || (it.f && it.f.grid)) && !/AM =|MB =/.test(q))
      return { html: li(['Point 1: ( ' + B + ' , ' + B + ' ) &nbsp; Point 2: ( ' + B + ' , ' + B + ' )', 'Add the x\'s, then halve. Add the y\'s, then halve.']) + big('M = ( ' + fr('x₁ + x₂', '2') + ' , ' + fr('y₁ + y₂', '2') + ' ) = ( ' + B + ' , ' + B + ' )') };
    if (/Find the coordinate of the midpoint/.test(q)) return { html: li(['The two ends: ' + B + ' and ' + B]) + big('midpoint = ' + fr(B + ' + ' + B, '2') + ' = ' + B) };
    if ((/distance (from|between)|Find (AB|CD|PQ|AC|the length of the segment)\b/.test(q) && (/\(/.test(q) || (it.f && it.f.grid)) && !/to the line/.test(q)) || (t === '5.8' && /Find AC/.test(q)))
      return { html: li(['Point 1: ( ' + B + ' , ' + B + ' ) &nbsp; Point 2: ( ' + B + ' , ' + B + ' )', 'Run: x₂ − x₁ = ' + B + ' &nbsp; Rise: y₂ − y₁ = ' + B]) + big('d = √( ( ' + B + ' )² + ( ' + B + ' )² ) = ' + B) };
    if (/distance from point .* to the line/.test(q)) return { html: li(['Draw the <b>perpendicular</b> from the point to the line.', 'Count the squares along it, or subtract the matching coordinates.']) + big('distance = ' + B + ' units') };
    if (t === '1.2' && /between/.test(q) && hasX || (/is between/.test(q) && /[+−-]/.test(q) && hasX)) return { html: li(['Segment Addition: <b>part + part = whole</b>.', 'Write it with the pieces: ( ' + B + ' ) + ( ' + B + ' ) = ( ' + B + ' )', 'Solve for x: x = ' + B, 'Plug x back in for the piece they asked about: ' + B]) };
    if (/is between/.test(q) && /Find/.test(q) && !hasX) return { html: li(['Segment Addition: <b>part + part = whole</b>.']) + big(B + ' + ' + B + ' = ' + B) };
    if (/midpoint of/.test(q) && hasX && /AM|MB|AB/.test(q)) return { html: li(['A midpoint cuts the segment into <b>two equal parts</b>: ( ' + B + ' ) = ( ' + B + ' )', 'Solve for x: x = ' + B, 'Whole = part + part (or 2 · part): AB = ' + B]) };
    if ((t === '1.5' || /interior of ∠/.test(q)) && /Find m∠/.test(q) && !hasX && !/bisects/.test(q)) return { html: li(['Angle Addition: <b>part + part = whole</b>.']) + big('( ' + B + ' ) + ( ' + B + ' ) = ( ' + B + ' )') };
    if ((t === '1.6' || t === '2.6') && /Find m∠|measure of the angle|marked/.test(q) && /(cross|on a line|linear)/.test(q) && !/Which/.test(q)) return { html: li(['Look at the two angles. Are they a <b>linear pair</b> (next to each other on a line: add to 180°) or <b>vertical</b> (across from each other: equal)?', 'Write it: ' + B + ' ' + B + ' ' + B]) + big('answer = ' + B + '°') };
    if (t === '3.7' && /Find|Solve/.test(q)) return { html: li(['Draw a <b>third line</b> through the bend, parallel to the other two.', 'Top piece = the top angle (alternate interior): ' + B + '°', 'Bottom piece = the bottom angle (alternate interior): ' + B + '°', 'Bend = top piece + bottom piece']) + big(B + ' + ' + B + ' = ' + B) };
    if (t === '3.4' && /right angle/.test(q) && hasX) return { html: li(['A right angle is <b>90°</b>. The two parts add up to it.']) + big('( ' + B + ' ) + ( ' + B + ' ) = 90<br>x = ' + B) };
    if (t === '4.1' && /(What is the rule|Which rule|What vector)/.test(q)) return { html: li(['Pick one point and its image.', 'x moved: new x − old x = ' + B, 'y moved: new y − old y = ' + B]) + big('(x, y) → ( x ' + B + ' , y ' + B + ' )') };
    if (/dilated by a scale factor/.test(q) && /′/.test(q)) return { html: li(['Scale factor k = ' + B, 'Multiply <b>both</b> coordinates by k (or divide to go back).']) + big('( ' + B + ' , ' + B + ' )') };
    if (t === '4.6' && /Find/.test(q) && fig) return { html: li(['Match the sides that correspond (same position in the names).', 'Write a proportion: small ÷ big = small ÷ big']) + big(fr(B, B) + ' = ' + fr(B, B)) + '<p>Cross multiply, then solve.</p>' };
    if ((t === '5.3' || t === '5.5') && /For what value of x/.test(q)) return { html: li(['Which two sides (or angles) are <b>marked as matching</b>?', 'Matching parts are equal: ( ' + B + ' ) = ( ' + B + ' )', 'Solve: x = ' + B]) };
    if (t === '5.7' && /Find/.test(q)) return { html: li(['First, which triangles are <b>congruent</b>, and why? ' + B, 'CPCTC: matching parts of congruent triangles are <b>equal</b>.', 'Write it: ( ' + B + ' ) = ( ' + B + ' )']) };
    if (t === '5.9' && /Find/.test(q)) return { html: li(['What is <b>equal</b> in the figure? (marks, or two radii of the same circle)', 'Equal sides make equal <b>base angles</b>.', 'Triangle angles add to 180: ( ' + B + ' ) + ( ' + B + ' ) + ( ' + B + ' ) = 180']) };
    if (t === '6.2' && /Find/.test(q)) return { html: li(['<b>Circumcenter</b>: the same distance from all three <b>corners</b>.', '<b>Incenter</b>: the same distance from all three <b>sides</b> (and it sits on the angle bisectors).', 'Write what is equal: ' + B + ' = ' + B]) };
    if (/bisects ∠/.test(q) && /Find/.test(q) && hasX) return { html: li(['A bisector makes <b>two equal</b> angles: ( ' + B + ' ) = ( ' + B + ' )', 'Solve for x: x = ' + B, 'Whole angle = part + part = ' + B + '°']) };
    if (/bisects ∠/.test(q) && /Find/.test(q)) return { html: li(['A bisector cuts the angle into <b>two equal</b> parts.']) + big('whole = 2 · ' + B + ' = ' + B + '°') };
    if (/interior of ∠|Angle Addition/.test(q) && hasX) return { html: li(['Angle Addition: <b>part + part = whole</b>.', 'Write it: ( ' + B + ' ) + ( ' + B + ' ) = ( ' + B + ' )', 'Solve for x: x = ' + B, 'Plug x back in for the angle they asked about: ' + B + '°']) };
    if (/complement/.test(q) && !/supplement/.test(q) && /Find/.test(q)) return { html: li(['Complementary angles add to <b>90°</b>.']) + big('( ' + B + ' ) + ( ' + B + ' ) = 90' + (hasX ? '<br>x = ' + B : '')) };
    if (/supplement|linear pair/.test(q) && /Find/.test(q) && !/complement|Which|What is a|^True/.test(q)) return { html: li(['Supplementary angles and linear pairs add to <b>180°</b>.']) + big('( ' + B + ' ) + ( ' + B + ' ) = 180' + (hasX ? '<br>x = ' + B : '')) };
    if (/vertical angles/.test(q) && hasX) return { html: li(['Vertical angles are <b>equal</b>: ( ' + B + ' ) = ( ' + B + ' )', 'Solve for x: x = ' + B, 'Plug x back in for the angle they asked about.']) };
    if (t === '1.4' && /perimeter|area/i.test(q) && /Find/.test(q)) {
      var sh = /circle/.test(q) ? 'circle' : /triangle/.test(q) ? 'triangle' : /square/.test(q) ? 'square' : 'rectangle', per = /perimeter/i.test(q) && !/area/i.test(q);
      return { html: li(['Write the formula for the ' + sh + ' ' + (per ? 'perimeter' : 'area') + ': ' + B, 'Plug in the numbers: ' + B, 'Answer with units (' + (per ? 'units' : 'square units') + '): ' + B]) };
    }
    /* ---- Unit 3: parallel lines, slope, equations ---- */
    if (it.f && it.f.tv && /Find m∠\d|Find x|m∠\d = \(|m∠\d+ = /.test(q) && /∥/.test(q)) return { html: li(['Name the pair: ∠' + B + ' and ∠' + B + ' are ' + B, 'Are they <b>equal</b> or do they <b>add to 180°</b>? ' + B, 'Write the equation: ' + B + ' = ' + B + (hasX ? '<br>Solve: x = ' + B : ''), 'Answer: ' + B + '°']) };
    if (/What kind of angle pair|Which angle corresponds|alternate (interior|exterior)/.test(q) && it.f && it.f.tv) return { html: li(['Find the <b>transversal</b> (the line that crosses both).', 'Are the two angles <b>inside</b> or <b>outside</b> the parallel lines? ' + B, 'Same side of the transversal, or opposite sides? ' + B]) + big('They are ' + B + ' angles.') };
    if (/slope of (line AB|the line through)|What is the slope/.test(q) && !/horizontal|parallel to it|perpendicular to it/.test(q)) return { html: li(['Point 1: ( ' + B + ' , ' + B + ' ) &nbsp; Point 2: ( ' + B + ' , ' + B + ' )']) + big('m = ' + fr('y₂ − y₁', 'x₂ − x₁') + ' = ' + fr(B + ' − ' + B, B + ' − ' + B) + ' = ' + B) };
    if (/How are the (two )?lines related|parallel.*perpendicular|Line .* goes through .* How are/.test(q)) return { html: li(['Find <b>slope 1</b>: ' + B, 'Find <b>slope 2</b>: ' + B, 'Same slope = <b>parallel</b>. Multiply to −1 (flip and negate) = <b>perpendicular</b>.']) + big('m₁ · m₂ = ' + B) };
    if (/(parallel|perpendicular) to (the line|y =|a line)|Write the line (parallel|perpendicular)|Which line is (parallel|perpendicular)/.test(q)) return { html: li(['Slope of the given line: ' + B, 'The new slope (' + (/perpendicular/.test(q) ? 'flip and negate' : 'the same') + '): ' + B, 'Plug in the point to find b: ' + B + ' = ( ' + B + ' )( ' + B + ' ) + b']) + big('y = ( ' + B + ' ) x + ( ' + B + ' )') };
    if (/point-slope|equation of line AB|slope-intercept|Write the line/.test(q)) return { html: li(['Slope: m = ' + B + ' &nbsp; A point on the line: ( ' + B + ' , ' + B + ' )', 'Use y = mx + b, or y − y₁ = m(x − x₁).']) + big('y = ( ' + B + ' ) x + ( ' + B + ' )') };
    /* ---- Unit 4: transformations ---- */
    if (/translat/i.test(q) && /(Find|What is|Where|image)/.test(q) && /\(/.test(q)) return { html: li(['The rule moves every point: (x, y) → ( x ' + B + ' , y ' + B + ' )', 'Plug in the point: ( ' + B + ' , ' + B + ' )']) + big('image = ( ' + B + ' , ' + B + ' )') };
    if (/^Reflect|reflected in/.test(q) && /\(/.test(q)) return { html: li(['Which line is the mirror? ' + B, 'Write the rule: (x, y) → ( ' + B + ' , ' + B + ' )', 'Plug in the point.']) + big('image = ( ' + B + ' , ' + B + ' )') };
    if (/^Rotate|rotated/.test(q) && /\(/.test(q)) return { html: li(['How many degrees, and which way? ' + B, 'Write the rule: (x, y) → ( ' + B + ' , ' + B + ' )', 'Plug in the point.']) + big('image = ( ' + B + ' , ' + B + ' )') };
    if (/^Dilate|dilated/.test(q) && /\(/.test(q)) return { html: li(['Scale factor k = ' + B, 'Multiply <b>both</b> coordinates by k: (x, y) → ( k·x , k·y )']) + big('image = ( ' + B + ' , ' + B + ' )') };
    if (/How long is the image|perimeter of the image|length of the image/.test(q)) return { html: li(['Every length is multiplied by the scale factor.']) + big('image = ' + B + ' × ' + B + ' = ' + B) };
    if (/What is the scale factor/.test(q) && /\d/.test(q)) return { html: li(['scale factor k = ' + fr('new length', 'old length')]) + big('k = ' + fr(B, B) + ' = ' + B) };
    if (t === '4.6' && /~/.test(q) && /Find|What is/.test(q) && /\b[A-Z]{2} ?= ?\d/.test(q)) return { html: li(['Match the sides that correspond (same position in the names).', 'Write a proportion: small ÷ big = small ÷ big']) + big(fr(B, B) + ' = ' + fr(B, B)) + '<p>Cross multiply, then solve.</p>' };
    /* ---- Unit 5: triangles ---- */
    if (t === '5.1' && /Find|angle/.test(q) && !/Which|Can a|classify|Classify|What does/.test(q) && (fig || /triangle/.test(q))) return { html: li(['The angles of a triangle add to <b>180°</b>.', 'Write them: ( ' + B + ' ) + ( ' + B + ' ) + ( ' + B + ' ) = 180', 'Exterior angle? It equals the <b>two far-away</b> inside angles added.']) + big('x = ' + B) };
    if (t === '5.2' && /Find/.test(q)) return { html: li(['Which parts <b>match</b>? (same position in ≅ △ names)', 'Matching parts are <b>equal</b>: ( ' + B + ' ) = ( ' + B + ' )', 'Solve: x = ' + B]) };
    if (t === '5.4' && /Find|base angle/.test(q) && !/Which|Every/.test(q)) return { html: li(['<b>Equal sides</b> → the angles across from them are <b>equal</b> (base angles).', 'Triangle angles add to 180: ( ' + B + ' ) + ( ' + B + ' ) + ( ' + B + ' ) = 180', 'Solve: ' + B]) };
    if (/Which postulate or theorem proves|What else do you need to prove/.test(q)) return { html: li(['List what the marks give you, in order around the triangle:', 'Sides marked: ' + B + ' &nbsp; Angles marked: ' + B, 'Which shortcut fits the pattern? S ___ A ___ S ___ (is the angle <b>between</b> the sides?)']) };
    /* ---- Unit 6 ---- */
    if (t === '6.1' && /Find/.test(q)) return { html: li(['On a <b>perpendicular bisector</b>, a point is the same distance from both ends.', 'On an <b>angle bisector</b>, a point is the same distance from both sides.', 'Write what is equal: ' + B + ' = ' + B + (hasX ? '<br>Solve for x: ' + B : '')]) };
    if (t === '6.3' && /centroid|median/.test(q) && /Find/.test(q)) return { html: li(['The centroid cuts every median in a <b>2 : 1</b> ratio.', 'The <b>long</b> piece (vertex to G) is twice the <b>short</b> piece (G to midpoint).']) + big(B + ' = 2 · ' + B) };
    if (t === '6.4' && /Find/.test(q) && /DE|midsegment|midpoints/.test(q)) return { html: li(['A midsegment is <b>half</b> the third side, and parallel to it.']) + big('DE = ½ · ' + B + ' &nbsp; or &nbsp; ' + B + ' = 2 · DE') };
    return null;
  };
})(typeof window !== 'undefined' ? window : this);
