/* asl.cool/carcare: every picture is drawn here in code (SVG), so nothing is copied from the class slides.
   Diagrams: each named part is a <g data-p="key">; the Part ID games light up or ask for one part.
   CC.diagrams[i] = { id, unit, title, vb, svg, parts: [[key, name, what it does]] } */
window.CC = window.CC || {};
(function () {
  var M = '#c9ced9', MD = '#8d94a8', OL = '#1c2033', RUB = '#2b2b33';
  function g(k, inner) { return '<g data-p="' + k + '">' + inner + '</g>'; }
  function hit(d, w) { return '<path d="' + d + '" fill="none" stroke="transparent" stroke-width="' + (w || 16) + '" class="hit"/>'; }

  /* ---------- Under the hood (top view, front of car at the top) ---------- */
  var hood =
    '<rect x="20" y="20" width="560" height="380" rx="40" fill="#272b45" stroke="#3b4170" stroke-width="3"/>' +
    '<text x="300" y="16" fill="#a4aaca" font-size="13" text-anchor="middle">FRONT BUMPER</text>' +
    '<text x="300" y="418" fill="#a4aaca" font-size="13" text-anchor="middle">FIREWALL / WINDSHIELD</text>' +
    '<text x="10" y="215" fill="#a4aaca" font-size="12" transform="rotate(-90 10 215)" text-anchor="middle">DRIVER (LEFT)</text>' +
    '<text x="592" y="215" fill="#a4aaca" font-size="12" transform="rotate(90 592 215)" text-anchor="middle">PASSENGER (RIGHT)</text>' +
    g('radiator', '<rect x="110" y="34" width="380" height="44" rx="6" fill="#4a5068" stroke="' + OL + '" stroke-width="2"/>' + (function () { var s = ''; for (var x = 120; x < 485; x += 12) s += '<line x1="' + x + '" y1="38" x2="' + x + '" y2="74" stroke="#2c3148" stroke-width="2"/>'; return s; })()) +
    g('radcap', '<circle cx="455" cy="56" r="15" fill="#9aa1b5" stroke="' + OL + '" stroke-width="2"/><circle cx="455" cy="56" r="8" fill="#6c7389"/><text x="455" y="60" font-size="10" text-anchor="middle" fill="#1c2033">⚠</text>') +
    g('overflow', '<rect x="500" y="80" width="56" height="74" rx="8" fill="rgba(230,240,255,.35)" stroke="' + OL + '" stroke-width="2"/><rect x="502" y="112" width="52" height="40" rx="6" fill="#3ecf8e" opacity=".8"/><circle cx="528" cy="82" r="9" fill="#e8e8e8" stroke="' + OL + '"/>') +
    g('washer', '<rect x="44" y="86" width="56" height="64" rx="10" fill="rgba(230,240,255,.3)" stroke="' + OL + '" stroke-width="2"/><rect x="46" y="110" width="52" height="38" rx="8" fill="#4ab0f5" opacity=".85"/><circle cx="72" cy="88" r="10" fill="#2f7fe0" stroke="' + OL + '"/>') +
    g('battery', '<rect x="52" y="176" width="96" height="70" rx="5" fill="#1a1a1a" stroke="#555" stroke-width="2"/><rect x="62" y="166" width="16" height="12" fill="#c0392b"/><rect x="122" y="166" width="16" height="12" fill="#333" stroke="#777"/><text x="70" y="200" fill="#ff6b6b" font-size="20" font-weight="900" text-anchor="middle">+</text><text x="130" y="200" fill="#ddd" font-size="22" font-weight="900" text-anchor="middle">−</text><rect x="70" y="214" width="60" height="16" rx="3" fill="#333"/>') +
    '<rect x="190" y="120" width="220" height="200" rx="14" fill="#5a6078" stroke="' + OL + '" stroke-width="3"/>' +
    '<rect x="210" y="138" width="180" height="70" rx="10" fill="#6d7490" stroke="' + OL + '" stroke-width="2"/><text x="300" y="178" fill="#2a2f45" font-size="13" font-weight="700" text-anchor="middle">ENGINE</text>' +
    g('oilcap', '<circle cx="250" cy="160" r="16" fill="#f5c537" stroke="' + OL + '" stroke-width="2"/><path d="M240 164 q6 -9 14 -4 l5 -3 1 4 -4 2 q-2 6 -10 6 z" fill="#2a2f45"/>') +
    g('dipstick', '<line x1="340" y1="300" x2="340" y2="240" stroke="#c9ced9" stroke-width="4"/><circle cx="340" cy="232" r="11" fill="none" stroke="#f5c537" stroke-width="6"/>' + hit('M340 300 L340 222', 20)) +
    g('airbox', '<rect x="430" y="180" width="110" height="80" rx="10" fill="#33384f" stroke="' + OL + '" stroke-width="2"/><path d="M430 220 h-20" stroke="#33384f" stroke-width="18"/><line x1="445" y1="195" x2="525" y2="195" stroke="#4a5068" stroke-width="3"/><line x1="445" y1="245" x2="525" y2="245" stroke="#4a5068" stroke-width="3"/>') +
    g('psres', '<circle cx="470" cy="300" r="20" fill="#9aa1b5" stroke="' + OL + '" stroke-width="2"/><circle cx="470" cy="300" r="10" fill="#e8e8e8" stroke="' + OL + '"/><path d="M462 300 a8 8 0 0 1 16 0" fill="none" stroke="#2a2f45" stroke-width="2"/>') +
    g('atfstick', '<line x1="380" y1="345" x2="380" y2="300" stroke="#c9ced9" stroke-width="4"/><circle cx="380" cy="292" r="10" fill="none" stroke="#e0452b" stroke-width="6"/>' + hit('M380 345 L380 282', 20)) +
    g('brakeres', '<rect x="80" y="320" width="90" height="34" rx="6" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><rect x="92" y="290" width="60" height="34" rx="6" fill="rgba(255,250,215,.55)" stroke="' + OL + '" stroke-width="2"/><rect x="94" y="304" width="56" height="18" rx="4" fill="#f2e7a3"/><circle cx="122" cy="290" r="10" fill="#f5c537" stroke="' + OL + '"/>') +
    '<rect x="20" y="370" width="560" height="30" rx="0" fill="#20243a"/>';
  var hoodParts = [
    ['radiator', 'Radiator', 'Cools the engine’s coolant with air as it passes through the fins. At the very front.'],
    ['radcap', 'Radiator cap', 'Holds the cooling system under pressure. Never open it hot.'],
    ['overflow', 'Coolant overflow tank', 'See-through tank where you check and add coolant (green or orange).'],
    ['washer', 'Windshield washer reservoir', 'Holds blue washer fluid. Cap has a windshield symbol.'],
    ['battery', 'Battery', 'Stores power to start the car. + is red, − is black.'],
    ['oilcap', 'Oil fill cap', 'On top of the engine, where you pour in new oil. Has an oil-can symbol.'],
    ['dipstick', 'Oil dipstick', 'Usually a yellow handle. Pull it to check the oil level.'],
    ['airbox', 'Air filter box', 'Holds the air filter that cleans air going into the engine.'],
    ['psres', 'Power steering reservoir', 'Holds power steering fluid; makes the wheel easy to turn.'],
    ['atfstick', 'Transmission dipstick', 'Usually a red or orange handle. Checks automatic transmission fluid.'],
    ['brakeres', 'Brake fluid reservoir', 'On top of the master cylinder, near the firewall on the driver’s side.']
  ];

  /* ---------- Disc brake: face view + cut-away ---------- */
  var disc =
    '<text x="170" y="22" fill="#a4aaca" font-size="14" text-anchor="middle">Wheel off, looking at it</text>' +
    '<text x="420" y="22" fill="#a4aaca" font-size="14" text-anchor="middle">Cut in half from the top</text>' +
    g('rotor', '<circle cx="170" cy="200" r="150" fill="#a7adbb" stroke="' + OL + '" stroke-width="3"/><circle cx="170" cy="200" r="138" fill="none" stroke="#8d94a8" stroke-width="2"/>' + (function () { var s = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<circle cx="' + (170 + 110 * Math.cos(a)).toFixed(1) + '" cy="' + (200 + 110 * Math.sin(a)).toFixed(1) + '" r="5" fill="#5c6274"/>'; } return s; })() +
      '<rect x="400" y="70" width="40" height="260" fill="#a7adbb" stroke="' + OL + '" stroke-width="3"/><line x1="420" y1="72" x2="420" y2="328" stroke="#5c6274" stroke-width="2" stroke-dasharray="6 5"/>') +
    g('hub', '<circle cx="170" cy="200" r="62" fill="#7b8296" stroke="' + OL + '" stroke-width="3"/><circle cx="170" cy="200" r="22" fill="#5c6274" stroke="' + OL + '" stroke-width="2"/>') +
    g('studs', (function () { var s = ''; for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; s += '<circle cx="' + (170 + 42 * Math.cos(a)).toFixed(1) + '" cy="' + (200 + 42 * Math.sin(a)).toFixed(1) + '" r="8" fill="#e8e8e8" stroke="' + OL + '" stroke-width="2"/>'; } return s; })()) +
    g('caliper', '<path d="M228 58 q70 -8 104 50 l22 40 -40 22 -20 -36 q-22 -36 -70 -34 z" fill="#d1453b" stroke="' + OL + '" stroke-width="3"/>' +
      '<path d="M360 110 h40 v-30 h40 v30 h40 v190 h-40 v30 h-40 v-30 h-40 z" fill="none"/>' +
      '<path d="M352 104 h58 v12 h-34 v168 h34 v12 h-58 z" fill="#d1453b" stroke="' + OL + '" stroke-width="3"/>' +
      '<path d="M488 104 h-58 v12 h24 v168 h-24 v12 h58 z" fill="#d1453b" stroke="' + OL + '" stroke-width="3"/>' +
      '<rect x="352" y="104" width="136" height="14" fill="#d1453b" stroke="' + OL + '" stroke-width="3"/>') +
    g('piston', '<rect x="372" y="150" width="14" height="100" rx="3" fill="#e6e6e6" stroke="' + OL + '" stroke-width="2"/><rect x="356" y="160" width="16" height="80" fill="#f0b3ab" opacity=".6"/>') +
    g('pads', '<rect x="392" y="140" width="8" height="120" fill="' + RUB + '"/><rect x="440" y="140" width="8" height="120" fill="' + RUB + '"/><rect x="386" y="140" width="6" height="120" fill="#777"/><rect x="448" y="140" width="6" height="120" fill="#777"/>') +
    g('hose', '<path d="M352 200 q-40 0 -50 50 t-30 90" fill="none" stroke="#111" stroke-width="9"/>' + hit('M352 200 q-40 0 -50 50 t-30 90', 22) + '<path d="M318 140 q30 30 10 70" fill="none" stroke="#111" stroke-width="7"/>') +
    g('bleeder', '<rect x="360" y="86" width="10" height="20" fill="#d8c27a" stroke="' + OL + '" stroke-width="2"/><rect x="356" y="80" width="18" height="8" fill="#d8c27a" stroke="' + OL + '" stroke-width="2"/>') +
    g('pins', '<circle cx="260" cy="66" r="7" fill="#e8e8e8" stroke="' + OL + '" stroke-width="2"/><circle cx="342" cy="130" r="7" fill="#e8e8e8" stroke="' + OL + '" stroke-width="2"/>');
  var discParts = [
    ['rotor', 'Rotor (disc)', 'The metal disc that spins with the wheel. The pads squeeze it.'],
    ['caliper', 'Caliper', 'The clamp that holds the pads and squeezes them on the rotor.'],
    ['piston', 'Caliper piston', 'Pushed out by brake fluid; presses the pad against the rotor.'],
    ['pads', 'Brake pads', 'Friction material on a steel backing plate. They wear out; class minimum 1/8".'],
    ['hose', 'Brake hose', 'Flexible rubber line that brings fluid to the caliper so the wheel can move.'],
    ['bleeder', 'Bleeder screw', 'Opened to let air out of the brake fluid ("bleeding the brakes").'],
    ['pins', 'Slide pins', 'Let a floating caliper slide in and out.'],
    ['hub', 'Hub', 'The center the rotor and wheel bolt to.'],
    ['studs', 'Lug studs', 'The bolts the lug nuts screw onto.']
  ];

  /* ---------- Drum brake (drum off) ---------- */
  var drum =
    g('drum', '<circle cx="250" cy="210" r="190" fill="none" stroke="#a7adbb" stroke-width="14" stroke-dasharray="20 10"/>' + hit('M250 20 a190 190 0 1 1 -0.1 0', 20)) +
    g('backing', '<circle cx="250" cy="210" r="165" fill="#5a6078" stroke="' + OL + '" stroke-width="3"/>') +
    '<circle cx="250" cy="210" r="46" fill="#3d4258" stroke="' + OL + '" stroke-width="2"/>' +
    g('shoes', '<path d="M228 72 A142 142 0 0 0 150 330" fill="none" stroke="#c9ced9" stroke-width="14"/><path d="M220 80 A132 132 0 0 0 158 320" fill="none" stroke="#3a2e26" stroke-width="12"/>' +
      '<path d="M272 72 A142 142 0 0 1 350 330" fill="none" stroke="#c9ced9" stroke-width="14"/><path d="M280 80 A132 132 0 0 1 342 320" fill="none" stroke="#3a2e26" stroke-width="12"/>') +
    g('wheelcyl', '<rect x="206" y="60" width="88" height="28" rx="6" fill="#9aa1b5" stroke="' + OL + '" stroke-width="2"/><rect x="198" y="64" width="12" height="20" fill="#e6e6e6" stroke="' + OL + '"/><rect x="290" y="64" width="12" height="20" fill="#e6e6e6" stroke="' + OL + '"/><circle cx="250" cy="56" r="6" fill="#d8c27a" stroke="' + OL + '"/>') +
    g('springs', '<path d="M196 110 l8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8 8 8 8 -8" fill="none" stroke="#3ecf8e" stroke-width="4"/>' + '<path d="M180 300 l10 -6 10 6 10 -6 10 6 10 -6 10 6 10 -6 10 6 10 -6 10 6 10 -6 10 6 10 -6 10 6" fill="none" stroke="#3ecf8e" stroke-width="4"/>') +
    g('adjuster', '<rect x="178" y="330" width="144" height="12" rx="4" fill="#d8c27a" stroke="' + OL + '" stroke-width="2"/><circle cx="262" cy="336" r="15" fill="#e8d18a" stroke="' + OL + '" stroke-width="2"/>' + (function () { var s = ''; for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; s += '<line x1="262" y1="336" x2="' + (262 + 15 * Math.cos(a)).toFixed(1) + '" y2="' + (336 + 15 * Math.sin(a)).toFixed(1) + '" stroke="' + OL + '" stroke-width="1"/>'; } return s; })()) +
    g('pbrake', '<path d="M336 120 l-10 160" stroke="#f5c537" stroke-width="6"/><path d="M326 280 q40 60 120 100" fill="none" stroke="#999" stroke-width="5" stroke-dasharray="4 3"/>' + hit('M336 120 l-10 160 q40 60 120 100', 18));
  var drumParts = [
    ['drum', 'Brake drum', 'The round "can" that spins with the wheel (shown dashed; it covers everything).'],
    ['backing', 'Backing plate', 'The flat plate everything mounts to. It doesn’t spin.'],
    ['shoes', 'Brake shoes', 'Curved pieces with lining that push out against the drum. Class minimum 1/16".'],
    ['wheelcyl', 'Wheel cylinder', 'Brake fluid pushes its two pistons out, which push the shoes into the drum.'],
    ['springs', 'Return springs', 'Pull the shoes back away from the drum when you let off the brake.'],
    ['adjuster', 'Star adjuster (self-adjuster)', 'Turns out a little as the shoes wear so they stay close to the drum.'],
    ['pbrake', 'Parking brake lever and cable', 'A cable pulls this lever to push the shoes out mechanically.']
  ];

  /* ---------- Brake system (top view of the car) ---------- */
  function wheel(x, y) { return '<rect x="' + (x - 18) + '" y="' + (y - 38) + '" width="36" height="76" rx="8" fill="#1d1d24" stroke="#555" stroke-width="2"/>'; }
  var sys =
    '<rect x="120" y="30" width="360" height="380" rx="60" fill="#272b45" stroke="#3b4170" stroke-width="3"/>' +
    '<text x="300" y="22" fill="#a4aaca" font-size="13" text-anchor="middle">FRONT</text>' +
    wheel(110, 110) + wheel(490, 110) + wheel(110, 340) + wheel(490, 340) +
    g('pedal', '<rect x="196" y="196" width="22" height="34" rx="4" fill="#9aa1b5" stroke="' + OL + '" stroke-width="2"/><line x1="207" y1="196" x2="207" y2="178" stroke="#9aa1b5" stroke-width="5"/>') +
    g('booster', '<circle cx="207" cy="152" r="26" fill="#2f3346" stroke="#9aa1b5" stroke-width="3"/>') +
    g('master', '<rect x="196" y="98" width="22" height="30" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><rect x="190" y="104" width="34" height="14" rx="3" fill="#f2e7a3" stroke="' + OL + '"/>') +
    g('abs', '<rect x="262" y="92" width="44" height="34" rx="5" fill="#4ab0f5" stroke="' + OL + '" stroke-width="2"/><text x="284" y="114" font-size="12" font-weight="800" text-anchor="middle" fill="#0b2033">ABS</text>') +
    g('lines', '<path d="M218 112 H262" stroke="#c9ced9" stroke-width="4" fill="none"/><path d="M262 104 H150 V110" stroke="#c9ced9" stroke-width="4" fill="none"/><path d="M306 104 H450 V110" stroke="#c9ced9" stroke-width="4" fill="none"/><path d="M290 126 V300 H150 V330" stroke="#c9ced9" stroke-width="4" fill="none"/><path d="M290 300 H450 V330" stroke="#c9ced9" stroke-width="4" fill="none"/>' +
      hit('M262 104 H150 M306 104 H450 M290 126 V300 H150 V330 M290 300 H450 V330', 14)) +
    g('hose', '<path d="M150 110 q-6 10 -18 6" stroke="#111" stroke-width="7" fill="none"/><path d="M450 110 q6 10 18 6" stroke="#111" stroke-width="7" fill="none"/><path d="M150 330 q-6 10 -18 6" stroke="#111" stroke-width="7" fill="none"/><path d="M450 330 q6 10 18 6" stroke="#111" stroke-width="7" fill="none"/>') +
    g('frontdisc', '<rect x="122" y="96" width="12" height="28" rx="3" fill="#d1453b" stroke="' + OL + '"/><rect x="466" y="96" width="12" height="28" rx="3" fill="#d1453b" stroke="' + OL + '"/>') +
    g('reardrum', '<circle cx="128" cy="340" r="12" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><circle cx="472" cy="340" r="12" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/>');
  var sysParts = [
    ['pedal', 'Brake pedal', 'Where the driver pushes.'],
    ['booster', 'Brake booster', 'Uses engine vacuum to make the pedal easier to push.'],
    ['master', 'Master cylinder (with reservoir)', 'On the firewall: stores fluid and turns your push into hydraulic pressure.'],
    ['abs', 'ABS unit', 'Anti-lock brake module: pulses pressure so wheels don’t lock.'],
    ['lines', 'Brake lines', 'Rigid steel tubes that carry fluid along the car.'],
    ['hose', 'Brake hoses', 'Flexible rubber lines at each wheel.'],
    ['frontdisc', 'Front disc brakes (calipers)', 'Do about 80% of the stopping.'],
    ['reardrum', 'Rear drum brakes', 'Do about 20%; easy to use as the parking brake.']
  ];

  /* ---------- Oil system (engine cut-away) ---------- */
  var oil =
    '<path d="M150 60 h300 l40 60 v150 h-380 v-150 z" fill="#5a6078" stroke="' + OL + '" stroke-width="3"/>' +
    '<rect x="230" y="120" width="70" height="120" rx="6" fill="#3d4258" stroke="' + OL + '" stroke-width="2"/><rect x="310" y="120" width="70" height="120" rx="6" fill="#3d4258" stroke="' + OL + '" stroke-width="2"/>' +
    '<text x="305" y="102" fill="#d0d4e4" font-size="13" text-anchor="middle">ENGINE</text>' +
    g('pan', '<path d="M130 270 h340 l-30 90 h-280 z" fill="#7b8296" stroke="' + OL + '" stroke-width="3"/><path d="M152 320 h296 l-14 36 h-268 z" fill="#c78a1e" opacity=".9"/>') +
    g('drain', '<rect x="290" y="358" width="24" height="16" rx="3" fill="#e8e8e8" stroke="' + OL + '" stroke-width="2"/>') +
    g('pickup', '<path d="M260 340 v-30 h40 v-50" fill="none" stroke="#e8e8e8" stroke-width="8"/><rect x="240" y="338" width="44" height="12" rx="3" fill="#b7bccb" stroke="' + OL + '"/>' + hit('M260 340 v-30 h40 v-50', 18)) +
    g('pump', '<circle cx="300" cy="252" r="18" fill="#f5c537" stroke="' + OL + '" stroke-width="2"/><path d="M290 252 a10 10 0 1 1 20 0" fill="none" stroke="' + OL + '" stroke-width="2"/>') +
    g('filter', '<rect x="470" y="190" width="56" height="80" rx="10" fill="#2f7fe0" stroke="' + OL + '" stroke-width="3"/><rect x="474" y="190" width="48" height="10" fill="#1d5fb0"/><path d="M318 252 h120 v-30 h32" fill="none" stroke="#c78a1e" stroke-width="6"/>') +
    g('passages', '<path d="M470 236 h-20 v-160 h-260 v60 M330 76 v50 M260 76 v50" fill="none" stroke="#c78a1e" stroke-width="5" stroke-dasharray="10 6"/>' + hit('M450 236 v-160 h-260 v60', 16)) +
    g('dipstick', '<line x1="160" y1="340" x2="120" y2="70" stroke="#e8e8e8" stroke-width="4"/><circle cx="118" cy="58" r="12" fill="none" stroke="#f5c537" stroke-width="6"/>' + hit('M160 340 L118 50', 18)) +
    g('fillcap', '<rect x="270" y="40" width="50" height="22" rx="6" fill="#f5c537" stroke="' + OL + '" stroke-width="2"/>');
  var oilParts = [
    ['pan', 'Oil pan', 'Bottom of the engine; holds the oil.'],
    ['drain', 'Drain plug', 'Removed to drain old oil.'],
    ['pickup', 'Oil pickup tube', 'Sucks oil up from the pan through a screen.'],
    ['pump', 'Oil pump', 'Pushes oil through the engine under pressure.'],
    ['filter', 'Oil filter', 'Traps dirt. Replace it at every oil change.'],
    ['passages', 'Oil passages (galleries)', 'Carry oil to the moving parts; then it drains back to the pan.'],
    ['dipstick', 'Dipstick', 'Pull it out to check the oil level.'],
    ['fillcap', 'Oil fill cap', 'Where you add oil, on top of the engine.']
  ];

  /* ---------- Tire cut in half ---------- */
  var tire =
    g('rim', '<path d="M150 330 h300 v-30 l-30 -10 v-30 h-50 v26 h-140 v-26 h-50 v30 l-30 10 z" fill="#b7bccb" stroke="' + OL + '" stroke-width="3"/>') +
    g('dropcenter', '<rect x="234" y="286" width="132" height="22" fill="#9aa1b5" stroke="' + OL + '" stroke-width="2"/>') +
    g('valve', '<rect x="290" y="300" width="14" height="70" fill="#111" stroke="#555" stroke-width="2"/><rect x="288" y="368" width="18" height="12" rx="2" fill="#3ecf8e"/>') +
    g('sidewall', '<path d="M150 300 C 80 260, 70 130, 140 80 L170 96 C 120 140, 125 250, 180 290 Z" fill="#2a2a30" stroke="#555" stroke-width="2"/><path d="M450 300 C 520 260, 530 130, 460 80 L430 96 C 480 140, 475 250, 420 290 Z" fill="#2a2a30" stroke="#555" stroke-width="2"/>') +
    g('tread', '<path d="M140 80 Q300 20 460 80 L470 60 Q300 -2 130 60 Z" fill="#1d1d22" stroke="#555" stroke-width="2"/>' + (function () { var s = ''; for (var x = 170; x < 440; x += 40) s += '<rect x="' + x + '" y="' + (40 + Math.abs(300 - x) * 0.1) + '" width="10" height="16" fill="#3b3b44"/>'; return s; })()) +
    g('belts', '<path d="M150 92 Q300 40 450 92" fill="none" stroke="#c9ced9" stroke-width="5"/><path d="M155 100 Q300 50 445 100" fill="none" stroke="#c9ced9" stroke-width="5"/>' + hit('M150 96 Q300 44 450 96', 18)) +
    g('plies', '<path d="M175 112 Q300 66 425 112 C 470 150, 470 250, 424 282 M175 112 C 130 150, 130 250, 176 282" fill="none" stroke="#e0a21a" stroke-width="4"/>' + hit('M175 112 Q300 66 425 112', 14)) +
    g('liner', '<path d="M182 124 Q300 82 418 124 C 455 160, 455 240, 414 274 M182 124 C 145 160, 145 240, 186 274" fill="none" stroke="#6c6c78" stroke-width="7"/>') +
    g('bead', '<circle cx="182" cy="288" r="11" fill="#c9ced9" stroke="' + OL + '" stroke-width="2"/><circle cx="418" cy="288" r="11" fill="#c9ced9" stroke="' + OL + '" stroke-width="2"/>');
  var tireParts = [
    ['tread', 'Tread', 'The part that touches the road. Grooves move water away.'],
    ['sidewall', 'Sidewall', 'The side of the tire, where the size code is printed. Never repair it.'],
    ['belts', 'Steel belts', 'Steel layers under the tread that keep it flat and strong (radial tires).'],
    ['plies', 'Body plies', 'Cord layers that make up the tire’s body.'],
    ['liner', 'Inner liner', 'The airtight rubber layer inside (no inner tube).'],
    ['bead', 'Bead', 'The steel-wire edge that seals against the rim.'],
    ['rim', 'Rim (wheel)', 'The metal wheel the tire sits on.'],
    ['dropcenter', 'Drop center', 'The low middle of the rim. The bead drops in here so it can go on and off.'],
    ['valve', 'Valve stem', 'Where you add air. The valve core inside lets air out when removed.']
  ];

  CC.diagrams = [
    { id: 'hood', unit: 'vin', title: 'Under the hood', vb: '0 0 600 425', svg: hood, parts: hoodParts },
    { id: 'disc', unit: 'brakes', title: 'Disc brake', vb: '0 0 540 380', svg: disc, parts: discParts },
    { id: 'drum', unit: 'brakes', title: 'Drum brake', vb: '40 10 420 410', svg: drum, parts: drumParts },
    { id: 'bsys', unit: 'brakes', title: 'The brake system', vb: '60 10 480 410', svg: sys, parts: sysParts },
    { id: 'oil', unit: 'oil', title: 'Oiling system', vb: '80 30 470 360', svg: oil, parts: oilParts },
    { id: 'tire', unit: 'tires', title: 'Tire, cut in half', vb: '60 0 480 390', svg: tire, parts: tireParts }
  ];

  /* ---------- Tools (one picture each, viewBox 0 0 160 100) ---------- */
  function st(extra) { return ' fill="' + M + '" stroke="' + OL + '" stroke-width="2.5"' + (extra || ''); }
  var openEnd = function (x, y, r, rot) { var d = rot < 0 ? -1 : 1; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + st() + '/><rect x="' + (d < 0 ? x - r - 3 : x - r * 0.05) + '" y="' + (y - r * 0.45) + '" width="' + (r * 1.05 + 3) + '" height="' + (r * 0.9) + '" fill="#e9ecf3" stroke="' + OL + '" stroke-width="2.5"/><rect x="' + (d < 0 ? x - r - 4 : x + r - 1) + '" y="' + (y - r * 0.45 + 1.5) + '" width="5" height="' + (r * 0.9 - 3) + '" fill="#e9ecf3"/>'; };
  CC.tools = [
    ['combo', 'Combination wrench', 'Open-end on one side, box-end on the other, same size.',
      '<rect x="34" y="44" width="92" height="12" rx="5"' + st() + '/>' + openEnd(24, 50, 16, -90) + '<circle cx="136" cy="50" r="15"' + st() + '/><circle cx="136" cy="50" r="7" fill="#1b1e3a" stroke="' + OL + '" stroke-width="2"/>'],
    ['openend', 'Open-end wrench', 'U-shaped openings on both ends; slides onto a nut from the side.',
      '<rect x="34" y="44" width="92" height="12" rx="5"' + st() + '/>' + openEnd(24, 50, 16, -90) + openEnd(136, 50, 14, 90)],
    ['line', 'Line (flare-nut) wrench', 'A box end with a slot, for brake line fittings.',
      '<rect x="40" y="44" width="90" height="12" rx="5"' + st() + '/><path d="M30 34 a18 18 0 1 0 0.1 0 z M24 50 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0" fill-rule="evenodd"' + st() + '/><rect x="10" y="46" width="14" height="8" fill="#1b1e3a"/><circle cx="140" cy="50" r="14"' + st() + '/><rect x="126" y="46" width="10" height="8" fill="#1b1e3a"/>'],
    ['adjustable', 'Adjustable wrench', 'Thumb wheel opens and closes the jaw to fit many sizes.',
      '<rect x="50" y="44" width="96" height="13" rx="6"' + st() + '/><path d="M18 30 h30 l8 14 v14 l-8 12 h-30 v-12 h18 v-16 h-18 z"' + st() + '/><rect x="40" y="54" width="14" height="10" rx="2" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><line x1="43" y1="55" x2="43" y2="63" stroke="' + OL + '"/><line x1="47" y1="55" x2="47" y2="63" stroke="' + OL + '"/><line x1="51" y1="55" x2="51" y2="63" stroke="' + OL + '"/>'],
    ['ratchet', 'Ratchet', 'Clicks so you can turn a socket without lifting it off. Small lever switches direction.',
      '<rect x="40" y="45" width="100" height="12" rx="6" fill="#d33" stroke="' + OL + '" stroke-width="2.5"/><rect x="40" y="45" width="40" height="12" rx="4"' + st() + '/><circle cx="28" cy="51" r="18"' + st() + '/><rect x="22" y="45" width="12" height="12" fill="#5c6274"/><path d="M20 33 l6 -8 6 8" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/>'],
    ['socket', 'Socket', 'Snaps onto a ratchet. 6-point grips best.',
      '<rect x="50" y="22" width="60" height="62" rx="8"' + st() + '/><ellipse cx="80" cy="22" rx="30" ry="10"' + st() + '/><path d="M70 22 l5 -7 h10 l5 7 l-5 7 h-10 z" fill="#1b1e3a"/><text x="80" y="62" text-anchor="middle" font-size="14" font-weight="800" fill="#2a2f45">10mm</text>'],
    ['extension', 'Extension', 'Goes between the ratchet and the socket to reach farther.',
      '<rect x="20" y="45" width="120" height="10" rx="3"' + st() + '/><rect x="12" y="41" width="16" height="18" rx="3"' + st() + '/><rect x="136" y="42" width="16" height="16" rx="2" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/>'],
    ['ujoint', 'Universal joint (swivel)', 'Lets the socket turn at an angle.',
      '<rect x="28" y="38" width="44" height="24" rx="4"' + st() + '/><rect x="88" y="38" width="44" height="24" rx="4"' + st(' transform="rotate(30 88 50)"') + '/><circle cx="80" cy="50" r="10" fill="#8d94a8" stroke="' + OL + '" stroke-width="2.5"/><line x1="72" y1="50" x2="88" y2="50" stroke="' + OL + '" stroke-width="2"/>'],
    ['breaker', 'Breaker bar', 'Extra-long handle with a pivot head, no ratchet, for very tight bolts.',
      '<rect x="30" y="46" width="126" height="9" rx="4"' + st() + '/><circle cx="20" cy="50" r="10"' + st() + '/><rect x="16" y="46" width="8" height="8" fill="#5c6274"/><rect x="120" y="44" width="36" height="13" rx="5" fill="#333"/>'],
    ['torque', 'Torque wrench', 'Set to a number (ft-lb); clicks when the bolt is exactly that tight.',
      '<rect x="36" y="44" width="80" height="13" rx="6"' + st() + '/><rect x="112" y="42" width="40" height="17" rx="6" fill="#222" stroke="' + OL + '" stroke-width="2"/><circle cx="26" cy="50" r="14"' + st() + '/>' + (function () { var s = ''; for (var x = 72; x < 112; x += 6) s += '<line x1="' + x + '" y1="44" x2="' + x + '" y2="' + (x % 12 ? 49 : 52) + '" stroke="' + OL + '" stroke-width="1.5"/>'; return s; })() + '<text x="92" y="40" font-size="10" text-anchor="middle" fill="#a4aaca">ft-lb</text>'],
    ['impact', 'Impact gun (air)', 'Air-powered; fast and strong for lug nuts. Use black impact sockets.',
      '<rect x="30" y="26" width="86" height="34" rx="12" fill="#2f3346" stroke="' + OL + '" stroke-width="2.5"/><rect x="112" y="36" width="20" height="14" rx="3"' + st() + '/><rect x="130" y="39" width="10" height="9" fill="#5c6274"/><path d="M60 58 l-8 34 h20 l8 -34 z" fill="#2f3346" stroke="' + OL + '" stroke-width="2.5"/><rect x="76" y="60" width="8" height="14" rx="3" fill="#f5c537"/><rect x="56" y="90" width="12" height="8" fill="#c9ced9"/>'],
    ['flat', 'Flat (slotted) screwdriver', 'One straight blade.',
      '<rect x="18" y="38" width="50" height="24" rx="10" fill="#f5c537" stroke="' + OL + '" stroke-width="2.5"/><rect x="68" y="46" width="60" height="8"' + st() + '/><path d="M128 44 h12 v12 h-12 z"' + st() + '/><circle cx="140" cy="22" r="14" fill="#1b1e3a" stroke="#a4aaca"/><rect x="128" y="20" width="24" height="4" fill="' + M + '"/>'],
    ['phillips', 'Phillips screwdriver', 'Cross (+) tip.',
      '<rect x="18" y="38" width="50" height="24" rx="10" fill="#e0452b" stroke="' + OL + '" stroke-width="2.5"/><rect x="68" y="46" width="60" height="8"' + st() + '/><path d="M128 46 l12 4 l-12 4 z"' + st() + '/><circle cx="140" cy="22" r="14" fill="#1b1e3a" stroke="#a4aaca"/><rect x="129" y="20" width="22" height="4" fill="' + M + '"/><rect x="138" y="11" width="4" height="22" fill="' + M + '"/>'],
    ['torx', 'Torx driver', 'Six-point star tip.',
      '<rect x="18" y="38" width="50" height="24" rx="10" fill="#3ecf8e" stroke="' + OL + '" stroke-width="2.5"/><rect x="68" y="46" width="60" height="8"' + st() + '/><circle cx="140" cy="22" r="14" fill="#1b1e3a" stroke="#a4aaca"/><path d="M140 12 l3 6 6 -1 -3 6 3 5 -6 0 -3 5 -3 -5 -6 0 3 -5 -3 -6 6 1 z" fill="' + M + '"/>'],
    ['slipjoint', 'Slip-joint pliers', 'Two jaw sizes; the pivot slips to open wider.',
      '<path d="M20 44 q20 -10 50 2 l70 -14 v8 l-66 14 z"' + st() + '/><path d="M20 56 q20 10 50 -2 l70 14 v-8 l-66 -14 z"' + st() + '/><circle cx="68" cy="50" r="6" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><rect x="100" y="30" width="44" height="10" rx="4" fill="#d33" transform="rotate(-10 100 30)"/><rect x="100" y="62" width="44" height="10" rx="4" fill="#d33" transform="rotate(10 100 62)"/>'],
    ['needlenose', 'Needle-nose pliers', 'Long, thin jaws for small parts and tight spots.',
      '<path d="M8 48 l62 -4 l70 -14 v8 l-66 14 z"' + st() + '/><path d="M8 52 l62 4 l70 14 v-8 l-66 -14 z"' + st() + '/><circle cx="72" cy="50" r="6" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><rect x="100" y="30" width="44" height="10" rx="4" fill="#2f7fe0" transform="rotate(-10 100 30)"/><rect x="100" y="62" width="44" height="10" rx="4" fill="#2f7fe0" transform="rotate(10 100 62)"/>'],
    ['locking', 'Locking pliers (Vise-Grips)', 'Clamp down and lock in place. Screw at the end adjusts.',
      '<path d="M14 36 q16 -6 30 8 l8 6 -8 6 q-14 14 -30 8 z"' + st() + '/><path d="M44 46 l90 -12 v14 l-88 6 z"' + st() + '/><path d="M50 56 l78 18 v-10 l-74 -12 z" fill="#8d94a8" stroke="' + OL + '" stroke-width="2.5"/><rect x="134" y="36" width="18" height="10" rx="3" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/>'],
    ['dikes', 'Diagonal cutters', 'Cut wire, zip ties and cotter pins.',
      '<path d="M18 50 q10 -16 34 -8 l6 6 -6 6 q-24 8 -34 -4 z"' + st() + '/><line x1="20" y1="50" x2="54" y2="50" stroke="' + OL + '" stroke-width="2"/><circle cx="60" cy="50" r="6" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/><rect x="66" y="36" width="76" height="11" rx="5" fill="#d33" transform="rotate(-8 66 36)"/><rect x="66" y="54" width="76" height="11" rx="5" fill="#d33" transform="rotate(8 66 54)"/>'],
    ['ballpeen', 'Ball-peen hammer', 'Flat face on one end, round ball on the other.',
      '<rect x="72" y="34" width="12" height="62" rx="4" fill="#b8865b" stroke="' + OL + '" stroke-width="2.5"/><rect x="44" y="18" width="70" height="20" rx="4"' + st() + '/><circle cx="118" cy="28" r="11"' + st() + '/><rect x="38" y="16" width="10" height="24" rx="2"' + st() + '/>'],
    ['deadblow', 'Dead-blow hammer', 'Filled with shot so it doesn’t bounce back.',
      '<rect x="72" y="36" width="14" height="60" rx="5" fill="#f5c537" stroke="' + OL + '" stroke-width="2.5"/><rect x="38" y="14" width="82" height="28" rx="12" fill="#f5c537" stroke="' + OL + '" stroke-width="2.5"/><rect x="38" y="14" width="16" height="28" rx="6" fill="#e0a21a" stroke="' + OL + '" stroke-width="2"/><rect x="104" y="14" width="16" height="28" rx="6" fill="#e0a21a" stroke="' + OL + '" stroke-width="2"/>'],
    ['filterwrench', 'Oil filter wrench', 'Grips the oil filter to remove it.',
      '<circle cx="56" cy="50" r="30" fill="none" stroke="' + M + '" stroke-width="8"/><circle cx="56" cy="50" r="30" fill="none" stroke="' + OL + '" stroke-width="1"/><rect x="84" y="44" width="66" height="12" rx="5"' + st() + '/><rect x="80" y="40" width="12" height="20" rx="3" fill="#8d94a8" stroke="' + OL + '" stroke-width="2"/>'],
    ['floorjack', 'Floor jack', 'Lifts the car at a lift point. Never work under it without stands.',
      '<rect x="20" y="66" width="100" height="18" rx="4" fill="#d33" stroke="' + OL + '" stroke-width="2.5"/><circle cx="34" cy="88" r="7" fill="#333"/><circle cx="106" cy="88" r="7" fill="#333"/><path d="M60 66 l40 -40" stroke="#d33" stroke-width="12"/><rect x="92" y="16" width="26" height="10" rx="3"' + st() + '/><line x1="20" y1="72" x2="0" y2="40" stroke="' + M + '" stroke-width="6"/>'],
    ['jackstand', 'Jack stand', 'Holds the car up safely after the jack lifts it.',
      '<path d="M40 90 l30 -50 h20 l30 50 z" fill="#d33" stroke="' + OL + '" stroke-width="2.5"/><rect x="74" y="12" width="12" height="34" fill="' + M + '" stroke="' + OL + '" stroke-width="2"/><path d="M66 12 h28 l-4 -8 h-20 z" fill="' + M + '" stroke="' + OL + '" stroke-width="2"/><circle cx="80" cy="50" r="5" fill="#f5c537"/>'],
    ['creeper', 'Creeper', 'Rolling board to lie on under a car.',
      '<rect x="14" y="44" width="132" height="18" rx="8" fill="#2f3346" stroke="' + OL + '" stroke-width="2.5"/><rect x="18" y="38" width="28" height="12" rx="6" fill="#d33"/><circle cx="30" cy="70" r="7" fill="#333"/><circle cx="130" cy="70" r="7" fill="#333"/><circle cx="80" cy="70" r="7" fill="#333"/>'],
    ['gauge', 'Tire pressure gauge', 'Measures the air pressure (psi) in a tire.',
      '<rect x="44" y="42" width="96" height="16" rx="7"' + st() + '/><path d="M44 42 l-24 4 v8 l24 4 z" fill="#8d94a8" stroke="' + OL + '" stroke-width="2.5"/><rect x="120" y="46" width="34" height="8" fill="#fff" stroke="' + OL + '"/><text x="137" y="53" font-size="7" text-anchor="middle" fill="#222">30 psi</text>'],
    ['treadgauge', 'Tread depth gauge', 'Measures how deep the tread is (in 32nds of an inch).',
      '<rect x="40" y="30" width="70" height="36" rx="6"' + st() + '/><rect x="72" y="66" width="6" height="26" fill="#8d94a8" stroke="' + OL + '"/>' + (function () { var s = ''; for (var x = 48; x < 104; x += 6) s += '<line x1="' + x + '" y1="30" x2="' + x + '" y2="' + (x % 12 ? 38 : 44) + '" stroke="' + OL + '" stroke-width="1.5"/>'; return s; })() + '<text x="75" y="58" font-size="10" text-anchor="middle" fill="#2a2f45">/32</text>'],
    ['multimeter', 'Multimeter', 'Measures volts, ohms and amps.',
      '<rect x="48" y="8" width="64" height="86" rx="10" fill="#f5c537" stroke="' + OL + '" stroke-width="2.5"/><rect x="56" y="16" width="48" height="22" rx="3" fill="#cfe7c8" stroke="' + OL + '"/><text x="80" y="32" font-size="12" text-anchor="middle" font-family="monospace" fill="#222">12.6</text><circle cx="80" cy="60" r="14" fill="#333"/><line x1="80" y1="60" x2="90" y2="50" stroke="#fff" stroke-width="3"/><circle cx="62" cy="86" r="4" fill="#d33"/><circle cx="98" cy="86" r="4" fill="#111" stroke="#666"/><path d="M62 90 q-20 8 -40 0" stroke="#d33" stroke-width="3" fill="none"/><path d="M98 90 q20 8 40 0" stroke="#111" stroke-width="3" fill="none"/>'],
    ['prybar', 'Pry bar', 'Leverage to move or separate parts.',
      '<path d="M18 40 l8 -10 l120 22 v8 l-120 -12 z"' + st() + '/><rect x="96" y="44" width="54" height="14" rx="5" fill="#d33" stroke="' + OL + '" stroke-width="2" transform="rotate(7 96 44)"/>']
  ];

  /* ---------- Dashboard lights (viewBox 0 0 100 70) ---------- */
  var R = '#ff4b4b', Y = '#ffb21a', G = '#3ecf8e', B = '#4a9bff';
  CC.dash = [
    ['checkengine', 'Check engine', Y, 'The computer found an engine or emissions problem. Steady = get it checked soon. Flashing = serious misfire, stop driving.',
      '<path d="M18 30 h8 v-6 h10 v-6 h22 v6 h8 l6 6 h6 v-6 h6 v26 h-6 v-6 h-6 l-6 8 h-30 l-6 -6 h-12 v6 h-6 v-26 h6 z" fill="none" stroke="C" stroke-width="4" stroke-linejoin="round"/>'],
    ['oil', 'Oil pressure', R, 'Low oil pressure. Pull over and shut the engine off right away.',
      '<path d="M14 38 h10 l6 -6 h30 l24 -8 -6 12 -10 14 h-44 z" fill="none" stroke="C" stroke-width="4" stroke-linejoin="round"/><path d="M84 26 l6 -6 M90 34 q2 6 -2 8 q-4 -2 -2 -8 q2 -2 4 0" fill="C" stroke="C" stroke-width="3"/><path d="M30 32 v-8 h10 v8" fill="none" stroke="C" stroke-width="4"/>'],
    ['battery', 'Battery / charging', R, 'The battery isn’t being recharged (often the alternator or belt). The car will die soon.',
      '<rect x="18" y="20" width="64" height="36" rx="4" fill="none" stroke="C" stroke-width="4"/><rect x="26" y="12" width="10" height="8" fill="C"/><rect x="64" y="12" width="10" height="8" fill="C"/><path d="M26 38 h12 M32 32 v12 M62 38 h12" stroke="C" stroke-width="4"/>'],
    ['temp', 'Engine temperature', R, 'The engine is overheating. Pull over and let it cool. Don’t open the radiator cap hot.',
      '<rect x="44" y="8" width="12" height="34" rx="6" fill="none" stroke="C" stroke-width="4"/><circle cx="50" cy="48" r="9" fill="C"/><path d="M56 16 h10 M56 24 h8 M56 32 h10" stroke="C" stroke-width="3"/><path d="M14 60 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="C" stroke-width="4"/>'],
    ['fuel', 'Low fuel', Y, 'Almost out of gas. Fill up soon.',
      '<rect x="28" y="14" width="30" height="44" rx="3" fill="none" stroke="C" stroke-width="4"/><rect x="33" y="19" width="20" height="12" fill="C"/><path d="M58 24 h8 l6 8 v18 q0 6 -5 6 q-5 0 -5 -6 v-12 h-4" fill="none" stroke="C" stroke-width="4"/><rect x="22" y="58" width="42" height="5" fill="C"/>'],
    ['brake', 'Brake warning', R, 'Parking brake is on, or brake fluid is low / brake problem. If the parking brake is off, get it checked before driving.',
      '<circle cx="50" cy="35" r="20" fill="none" stroke="C" stroke-width="4"/><path d="M24 15 a30 30 0 0 0 0 40 M76 15 a30 30 0 0 1 0 40" fill="none" stroke="C" stroke-width="4"/><rect x="47" y="22" width="6" height="16" fill="C"/><circle cx="50" cy="45" r="3.5" fill="C"/>'],
    ['abs', 'ABS', Y, 'Problem with the anti-lock brakes. Regular brakes still work; ABS may not. Get it checked.',
      '<circle cx="50" cy="35" r="22" fill="none" stroke="C" stroke-width="4"/><path d="M22 13 a32 32 0 0 0 0 44 M78 13 a32 32 0 0 1 0 44" fill="none" stroke="C" stroke-width="4"/><text x="50" y="42" font-size="18" font-weight="900" text-anchor="middle" fill="C" font-family="Arial">ABS</text>'],
    ['tpms', 'Tire pressure (TPMS)', Y, 'At least one tire is low. Check and fill all tires to the door sticker pressure.',
      '<path d="M24 20 q-6 12 -2 26 q2 8 6 10 h44 q4 -2 6 -10 q4 -14 -2 -26" fill="none" stroke="C" stroke-width="4"/><path d="M26 60 h48" stroke="C" stroke-width="4" stroke-dasharray="6 4"/><rect x="47" y="22" width="6" height="18" fill="C"/><circle cx="50" cy="48" r="3.5" fill="C"/>'],
    ['airbag', 'Airbag', R, 'Problem with the airbag system. It may not work in a crash. Get it checked.',
      '<circle cx="36" cy="16" r="6" fill="C"/><path d="M34 26 l-6 18 h14 l4 14" fill="none" stroke="C" stroke-width="5" stroke-linejoin="round"/><path d="M20 30 l8 14" stroke="C" stroke-width="4"/><circle cx="66" cy="38" r="16" fill="C"/>'],
    ['seatbelt', 'Seat belt', R, 'Someone isn’t buckled. Buckle up.',
      '<circle cx="50" cy="14" r="7" fill="C"/><path d="M38 26 h24 l4 22 h-32 z" fill="C"/><path d="M36 24 l30 30" stroke="#12142a" stroke-width="5"/><path d="M36 24 l30 30" stroke="C" stroke-width="2"/><path d="M40 50 v12 M60 50 v12" stroke="C" stroke-width="5"/>'],
    ['highbeam', 'High beams on', B, 'Just information: your high beams are on. Dim them for oncoming cars.',
      '<path d="M40 14 q-24 0 -24 21 q0 21 24 21 z" fill="none" stroke="C" stroke-width="4"/><path d="M50 18 h36 M50 28 h36 M50 38 h36 M50 48 h36" stroke="C" stroke-width="4"/>'],
    ['headlight', 'Headlights on', G, 'Just information: your headlights or parking lights are on.',
      '<path d="M58 14 q24 0 24 21 q0 21 -24 21 z" fill="none" stroke="C" stroke-width="4"/><path d="M48 20 l-30 -6 M48 30 l-30 -4 M48 40 l-30 -2 M48 50 l-30 0" stroke="C" stroke-width="4"/>']
  ];
  CC.dashSvg = function (d, size) { return '<svg viewBox="0 0 100 70" width="' + (size || 90) + '" height="' + Math.round((size || 90) * 0.7) + '" class="dashic" role="img" aria-label="' + d[1] + ' light">' + d[4].replace(/"C"/g, '"' + d[2] + '"') + '</svg>'; };
  CC.toolSvg = function (t, w) { return '<svg viewBox="0 0 160 100" width="' + (w || 200) + '" class="toolic" role="img" aria-label="tool picture">' + t[3] + '</svg>'; };
})();
