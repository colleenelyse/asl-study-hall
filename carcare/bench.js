/* asl.cool/carcare: the tool workbench (2026-12-09).
   Colleen's idea: tools lie on a workbench; the student clicks one and it lifts off the bench into the foreground
   with its information. Her pictures (transparent PNGs, top-down, lying flat) go in carcare/img/tools/tool-<key>.png;
   list each one in CC.toolImgs below as it arrives, and it replaces the drawing everywhere (bench, Tool ID quiz, See them all).
   CC.toolInfo[key] = [use it for, tip, size on the bench (1 = a normal wrench)] */
window.CC = window.CC || {};
CC.toolImgs = { adjustable: 1, ballpeen: 1, breaker: 1, combo: 1, creeper: 1, deadblow: 1, dikes: 1, extension: 1, filterwrench: 1, flat: 1, floorjack: 1, gauge: 1, impact: 1, jackstand: 1, line: 1, locking: 1, multimeter: 1, needlenose: 1, openend: 1, phillips: 1, prybar: 1, ratchet: 1, slipjoint: 1, socket: 1, torque: 1, torx: 1, treadgauge: 1, ujoint: 1 };
CC.toolInfo = {
  combo: ['Most nuts and bolts. The box end breaks a bolt loose; the open end spins it off fast.', 'Pull the wrench toward you so a slip doesn’t bang your knuckles.', 1],
  openend: ['Nuts you can only reach from the side, like fittings and tight spaces.', 'It grips only two sides, so it can slip on a very tight bolt.', 0.95],
  line: ['Brake line and fuel line fittings.', 'Use it instead of an open-end on brake lines so the soft fitting doesn’t round off.', 0.85],
  adjustable: ['An odd-size nut when you don’t have the right wrench.', 'It slips more than a fixed wrench; snug the jaw tight every time.', 0.9],
  ratchet: ['Turning sockets quickly without lifting the tool off the bolt.', 'Flip the little lever to switch between tightening and loosening.', 0.9],
  socket: ['Snaps onto the ratchet, extension, breaker bar or torque wrench to grab the nut.', 'Match the size exactly (10 mm, 19 mm…). Use black impact sockets on an impact gun.', 0.3],
  extension: ['Reaching bolts that are deep or hidden behind other parts.', 'It goes between the ratchet and the socket.', 0.8],
  ujoint: ['Bolts you can’t reach straight on.', 'It works at an angle, but don’t force it at a very sharp angle.', 0.5],
  breaker: ['Very tight bolts, like stuck lug nuts or axle nuts.', 'No ratchet: the long handle gives you leverage. Pull smoothly.', 1.35],
  torque: ['The final tightening of lug nuts and any bolt with a spec.', 'Set the number, pull smoothly until it clicks, then stop. Never use it to loosen bolts.', 1.35],
  impact: ['Taking off and putting on lug nuts fast.', 'Impact (black) sockets only. Tighten with a torque stick, then finish with a torque wrench.', 0.62],
  flat: ['Slotted screws, and gently popping some clips.', 'Use a blade that fits the slot so it doesn’t slip.', 0.8],
  phillips: ['Cross-head screws on interior panels and light housings.', 'Push in while you turn so it doesn’t slip out of the screw.', 0.8],
  torx: ['Star-shaped screws, common on newer cars (lights, panels, some brakes).', 'Match the size (T20, T30…) exactly.', 0.8],
  slipjoint: ['Grabbing and holding parts, hose clamps.', 'Not for nuts and bolts: pliers round them off.', 0.75],
  needlenose: ['Small parts in tight spots: clips, cotter pins, wires.', 'The thin tips bend if you twist too hard.', 0.75],
  locking: ['Clamping something so it stays put, or grabbing a stripped bolt.', 'Adjust with the screw in the handle; let go with the release lever.', 0.8],
  dikes: ['Cutting wire, zip ties and cotter pins.', 'Safety glasses on: cut pieces can fly.', 0.65],
  ballpeen: ['General metal hammering, and hitting punches and chisels.', 'Hit with the flat face. Safety glasses on.', 0.75],
  deadblow: ['Tapping parts loose without bouncing or denting them.', 'The shot inside stops the bounce.', 0.85],
  filterwrench: ['Unscrewing a tight oil filter.', 'Only for taking the old one off. Tighten the new filter by hand.', 0.7],
  floorjack: ['Lifting the car at a lift point.', 'A jack only lifts. Put jack stands under the car before you go under it.', 1.15],
  jackstand: ['Holding the car up after the floor jack lifts it.', 'Under a strong point, on flat, solid ground, with the pin locked.', 0.48],
  creeper: ['Rolling under the car while you work.', 'Keep it out of walkways when you’re not on it; it’s a trip hazard.', 1.55],
  gauge: ['Checking tire air pressure.', 'Check when the tires are cold, and fill to the door sticker.', 0.55],
  treadgauge: ['Measuring tread depth in 32nds of an inch.', '2/32 of an inch or less means the tire is bald.', 0.3],
  multimeter: ['Checking battery voltage and testing circuits.', 'A healthy battery reads about 12.6 volts with the car off.', 0.6],
  prybar: ['Leverage to move or separate parts.', 'Never use a screwdriver as a pry bar.', 1.2]
};
CC.toolPic = function (t, w) {
  if (CC.toolImgs[t[0]]) return '<img class="toolimg" src="img/tools/tool-' + t[0] + '.png" alt="' + t[1].replace(/"/g, '') + '" width="' + (w || 200) + '" draggable="false">';
  return CC.toolSvg(t, w);
};
