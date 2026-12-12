/* asl.cool/micro: "Watch it step by step" (Colleen 2026-12-12: make explanations as visual and animated as possible,
   with clear explanations, when students are learning and when they make a mistake on a supported problem).
   A walkthrough is a list of steps. Each step adds one piece to the graph (lines draw in, labels fade in) with a plain-words caption.
   MI.explain.mount(el, topic, sceneId?) shows the player. MI.explain.has(topic). MI.explain.forItem(it) picks a scene for a question.
   Uses the drawing kit in graphs.js (MI.Plot) and the animation style of podvis.js. Original drawings and wording. */
window.MI = window.MI || {};
(function () {
  var C = MI.C, F = MI.FILL, K = MI.cost;
  var GOOD = '#3ecf8e', WARN = '#f5c537', BAD = '#ff6b6b', WHITE = '#ffffff';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  /* demand P = 10 + s − Q, supply P = Q − s (s > 0 shifts right). Equilibrium: Q = (10 + sd + ss) / 2 */
  function Dl(p, s, lab, o) { s = s || 0; var a = Math.max(0, s), b = Math.min(10, s + 9); p.line(a, 10 + s - a, b, 10 + s - b, (o && o.col) || C.d, lab === undefined ? 'D' : lab, { w: 3, lx: 4, ly: 14, dash: o && o.dash }); }
  function Sl(p, s, lab, o) { s = s || 0; var a = Math.max(0, s), b = Math.min(10, s + 9.6); p.line(a, a - s, b, b - s, (o && o.col) || C.s, lab === undefined ? 'S' : lab, { w: 3, lx: 4, ly: 4, dash: o && o.dash }); }
  function hl(p, y, col, lab) { p.line(0, y, 9.6, y, col, lab, { w: 2.6, lx: -4, ly: -6, anchor: 'end' }); }
  function hr(p, y, col, lab, xm) { p.line(0, y, xm || 10, y, col, '', { w: 2.6 }); p.text((xm || 10) + 0.15, y - 0.12, lab, col, 'start', 12.5); }
  function rect(p, x1, y1, x2, y2, fill, lab) { p.area([[x1, y1], [x2, y1], [x2, y2], [x1, y2]], fill, lab, (x1 + x2) / 2, (y1 + y2) / 2 - 0.15); }
  function ppcF(r1, r2) { return function (x) { return x >= r1 ? 0 : r2 * Math.sqrt(1 - x * x / (r1 * r1)); }; }

  var S = {
    /* ---------- Unit 1 ---------- */
    ppc: { title: 'The production possibilities curve', y: 'Robots', x: 'Pizza', steps: [
      { cap: 'The PPC shows every best mix of pizza and robots a country can make when it uses all its resources.', draw: function (p) { p.fn(ppcF(8.5, 8.5), 0, 8.5, C.d, 'PPC', { w: 3.2, labAt: 44, lx: 6, ly: -4 }); } },
      { cap: 'A point ON the curve is efficient: every worker and machine is in use.', draw: function (p) { p.dot(5, 6.87, 'A: efficient', GOOD); } },
      { cap: 'A point INSIDE the curve means some resources sit unused, like unemployed workers. That is inefficient.', draw: function (p) { p.dot(3, 3.5, 'B: inefficient', WARN); } },
      { cap: 'A point OUTSIDE the curve cannot be made with today’s resources. It is unattainable for now.', draw: function (p) { p.dot(7.3, 8.3, 'C: unattainable', BAD, -40, -12); } },
      { cap: 'Moving along the curve, more pizza means fewer robots. The robots you give up are the opportunity cost.', draw: function (p) { p.arrow(5.15, 6.75, 6.4, 5.65, WHITE); p.text(5.3, 5.3, '− robots', WHITE, 'end', 12); } },
      { cap: 'More resources or better technology shift the WHOLE curve outward. That is economic growth.', draw: function (p) { p.fn(ppcF(9.8, 9.8), 0, 9.8, GOOD, 'PPC₂', { w: 3, dash: true, labAt: 50, lx: -10, ly: -8 }); p.arrow(2.6, 8.1, 3.1, 9.3, GOOD); } }
    ] },
    compadv: { title: 'Comparative advantage', y: 'Pies', x: 'Cakes', xmax: 8, ymax: 8, steps: [
      { cap: 'In one hour, Ana can bake 6 pies or 3 cakes. Her line shows every mix she can make.', draw: function (p) { p.line(0, 6, 3, 0, C.d, 'Ana', { w: 3, labAt: 0, lx: 8, ly: 4 }); } },
      { cap: 'In one hour, Ben can bake 4 pies or 4 cakes.', draw: function (p) { p.line(0, 4, 4, 0, C.s, 'Ben', { w: 3, labAt: 0, lx: 8, ly: 4 }); } },
      { cap: 'Each cake costs Ana 2 pies (6 ÷ 3). Each cake costs Ben only 1 pie.', draw: function (p) { p.text(2.2, 3.6, 'Ana: 1 cake = 2 pies', C.d, 'start', 12.5); p.text(3.4, 1.9, 'Ben: 1 cake = 1 pie', C.s, 'start', 12.5); } },
      { cap: 'The lower opportunity cost wins: Ben has the comparative advantage in cakes. Each pie costs Ana only half a cake, so she has it in pies.', draw: function (p) { p.text(4.4, 6.9, 'Ana → pies', C.d, 'start', 14); p.text(4.4, 6.1, 'Ben → cakes', C.s, 'start', 14); } },
      { cap: 'They each make what they give up least for, then trade. Together they end up with more than if each made both.', draw: function (p) { p.dot(0, 6, 'Ana: 6 pies', C.d, 8, 4); p.dot(4, 0, 'Ben: 4 cakes', C.s, -30, -10); } }
    ] },
    mu: { title: 'Getting the most for your money', y: 'Extra happiness per $1', x: 'Which item you buy (1st, 2nd, 3rd, 4th)', xmax: 5, ymax: 10, steps: [
      { cap: 'Pizza is $2 a slice. Each slice adds less happiness than the one before (diminishing marginal utility). Here is the happiness per dollar.', draw: function (p) { [8, 6, 4, 2].forEach(function (h, i) { rect(p, i + 0.62, 0, i + 0.98, h, 'rgba(74,176,245,.75)', String(h)); }); p.text(4.3, 8.4, '■ pizza', C.d, 'start', 12.5); } },
      { cap: 'Tacos are $1 each. Their happiness per dollar shrinks too: 7, 6, 5, 4.', draw: function (p) { [7, 6, 5, 4].forEach(function (h, i) { rect(p, i + 1.02, 0, i + 1.38, h, 'rgba(242,102,139,.75)', String(h)); }); p.text(4.3, 7.4, '■ tacos', C.s, 'start', 12.5); } },
      { cap: 'Spend each dollar where it buys the MOST happiness: the tallest bar left. First a slice (8), then a taco (7).', draw: function (p) { p.text(0.8, 8.6, '1st', WHITE, 'middle', 12); p.text(1.2, 7.6, '2nd', WHITE, 'middle', 12); } },
      { cap: 'Keep going until the last dollar on each gives the same happiness per dollar. With $6: 2 slices and 2 tacos, both at 6.', draw: function (p) { p.line(0.3, 6, 4.6, 6, WARN, 'MU ÷ P equal', { w: 2, dash: true, lx: -4, ly: -6, anchor: 'end' }); } }
    ] },
    /* ---------- Unit 2 ---------- */
    demand: { title: 'Demand: moving along vs. shifting', y: 'Price', x: 'Quantity', steps: [
      { cap: 'The demand curve slopes down: at lower prices, buyers want more. That is the law of demand.', draw: function (p) { Dl(p, 0, 'D₁'); } },
      { cap: 'If the price of THIS good falls, buyers move ALONG the curve. That is a change in quantity demanded.', draw: function (p) { p.dot(3, 7, '', WHITE); p.arrow(3.3, 6.7, 5.7, 4.3, WHITE); p.dot(6, 4, 'Price falls → buy more', WHITE, 8, -4); } },
      { cap: 'If something ELSE changes, like income, the whole curve shifts. Shifting right is an increase in demand.', draw: function (p) { Dl(p, 2, 'D₂', { col: GOOD }); p.arrow(5.2, 6.3, 6.9, 6.3, GOOD); } },
      { cap: 'Demand shifters: income, prices of substitutes and complements, tastes, expectations, and the number of buyers. A good’s own price never shifts its own demand.', draw: function () {} }
    ] },
    supply: { title: 'Supply: moving along vs. shifting', y: 'Price', x: 'Quantity', steps: [
      { cap: 'The supply curve slopes up: at higher prices, sellers offer more.', draw: function (p) { Sl(p, 0, 'S₁'); } },
      { cap: 'If the price of THIS good rises, sellers move ALONG the curve. That is a change in quantity supplied.', draw: function (p) { p.dot(3, 3, '', WHITE); p.arrow(3.3, 3.3, 5.7, 5.7, WHITE); p.dot(6, 6, 'Price rises → sell more', WHITE, -150, -8); } },
      { cap: 'If something ELSE changes, like cheaper inputs or better technology, the whole curve shifts. Right is an increase in supply.', draw: function (p) { Sl(p, 2, 'S₂', { col: GOOD }); p.arrow(4.8, 4.2, 6.5, 4.2, GOOD); } },
      { cap: 'Supply shifters: input prices, technology, taxes and subsidies, expectations, and the number of sellers.', draw: function () {} }
    ] },
    ped: { title: 'Elastic vs. inelastic demand', y: 'Price', x: 'Quantity', steps: [
      { cap: 'Two demand curves go through the same point: a price of $5 and a quantity of 5.', draw: function (p) { p.line(3.4, 9.8, 6.6, 0.2, C.mr, 'Steep', { w: 3, lx: 4, ly: 2 }); p.line(0, 7.5, 10, 2.5, C.d, 'Flat', { w: 3, lx: -24, ly: -8 }); p.dot(5, 5, '', WHITE); } },
      { cap: 'Raise the price to $7. On the STEEP curve, quantity falls only a little, to about 4.3. That is inelastic.', draw: function (p) { p.hguide(4.33, 7, '$7', WHITE); p.dot(4.33, 7, 'inelastic', C.mr, 8, -6); } },
      { cap: 'On the FLAT curve, the same price rise makes quantity drop all the way to 1. That is elastic.', draw: function (p) { p.dot(1, 7, 'elastic', C.d, -8, -10); } },
      { cap: 'Total revenue test. Steep: $7 × 4.3 ≈ $30, up from $25, so revenue rises. Flat: $7 × 1 = $7, so revenue falls.', draw: function (p) { p.text(6.3, 8.9, 'Steep: $25 → $30 ⬆', C.mr, 'start', 12.5); p.text(6.3, 8.1, 'Flat: $25 → $7 ⬇', C.d, 'start', 12.5); } }
    ] },
    surplus: { title: 'Equilibrium and surplus', y: 'Price', x: 'Quantity', steps: [
      { cap: 'Demand and supply on one graph.', draw: function (p) { Dl(p, 0); Sl(p, 0); } },
      { cap: 'Where they cross is equilibrium: the price where buyers want exactly what sellers offer.', draw: function (p) { p.guide(5, 5, 'Q*', 'P*', WHITE); p.dot(5, 5, 'E', WHITE); } },
      { cap: 'Consumer surplus: buyers who would have paid more than P* keep the difference. It is the area under demand and above the price.', draw: function (p) { p.area([[0, 10], [5, 5], [0, 5]], F.cs, 'Consumer surplus', 1.8, 6.4); } },
      { cap: 'Producer surplus: sellers who would have sold for less get the extra. It is the area above supply and below the price.', draw: function (p) { p.area([[0, 0], [5, 5], [0, 5]], F.ps, 'Producer surplus', 1.8, 3.4); } },
      { cap: 'If the price is above P*, sellers offer more than buyers want: a surplus, so the price falls. Below P*, a shortage pushes it up.', draw: function (p) { p.line(0, 7, 9.6, 7, WARN, '', { w: 1.6, dash: true }); p.dot(3, 7, '', C.d); p.dot(7, 7, '', C.s); p.text(7.3, 7.25, 'At $7: surplus', WARN, 'start', 12); } }
    ] },
    shiftd: { title: 'Demand increases', y: 'Price', x: 'Quantity', steps: [
      { cap: 'The market starts at equilibrium E₁: price $5, quantity 5.', draw: function (p) { Dl(p, 0, 'D₁'); Sl(p, 0); p.guide(5, 5, 'Q₁', 'P₁'); p.dot(5, 5, 'E₁', WHITE); } },
      { cap: 'Incomes rise, and this is a normal good, so demand shifts RIGHT, from D₁ to D₂.', draw: function (p) { Dl(p, 2, 'D₂', { col: GOOD }); p.arrow(3.4, 6.6, 5.2, 6.6, GOOD); } },
      { cap: 'At the old $5 price, buyers now want 7 but sellers offer only 5. That is a shortage.', draw: function (p) { p.brace(5, 7, 5, 'Shortage', WARN); } },
      { cap: 'The shortage pushes the price up to a new equilibrium E₂: a HIGHER price and a HIGHER quantity.', draw: function (p) { p.guide(6, 6, 'Q₂', 'P₂', GOOD); p.dot(6, 6, 'E₂', GOOD); } }
    ] },
    shifts: { title: 'Supply decreases', y: 'Price', x: 'Quantity', steps: [
      { cap: 'The market starts at equilibrium E₁: price $5, quantity 5.', draw: function (p) { Dl(p, 0); Sl(p, 0, 'S₁'); p.guide(5, 5, 'Q₁', 'P₁'); p.dot(5, 5, 'E₁', WHITE); } },
      { cap: 'Input costs rise, so sellers offer less at every price. Supply shifts LEFT, from S₁ to S₂.', draw: function (p) { Sl(p, -2, 'S₂', { col: BAD }); p.arrow(7.6, 7.2, 6.0, 7.2, BAD); } },
      { cap: 'At the old $5 price, sellers now offer only 3 while buyers still want 5: a shortage.', draw: function (p) { p.brace(3, 5, 5, 'Shortage', WARN); } },
      { cap: 'The price rises to a new equilibrium E₂: a HIGHER price and a LOWER quantity.', draw: function (p) { p.guide(4, 6, 'Q₂', 'P₂', BAD); p.dot(4, 6, 'E₂', BAD); } }
    ] },
    ceiling: { title: 'A price ceiling', y: 'Price', x: 'Quantity', steps: [
      { cap: 'Without rules, this market settles at $5 and a quantity of 5.', draw: function (p) { Dl(p, 0); Sl(p, 0); p.dot(5, 5, 'E', WHITE); } },
      { cap: 'The government sets a price ceiling at $3: a legal MAXIMUM, below equilibrium, so it matters.', draw: function (p) { hl(p, 3, WARN, 'Ceiling $3'); } },
      { cap: 'At $3, buyers want 7 but sellers offer only 3. That is a shortage.', draw: function (p) { p.dot(7, 3, '', C.d); p.dot(3, 3, '', C.s); p.brace(3, 7, 2.75, 'Shortage', WARN); } },
      { cap: 'Only 3 get sold: the quantity SUPPLIED, the smaller amount. Buyers cannot buy what is not offered.', draw: function (p) { p.vguide(3, 3, 'Q sold = 3', WHITE); } },
      { cap: 'The trades from 3 to 5 would have helped buyers and sellers, but they never happen. That lost value is deadweight loss.', draw: function (p) { p.area([[3, 7], [5, 5], [3, 3]], F.dwl, 'DWL', 3.65, 5); } }
    ] },
    floor: { title: 'A price floor', y: 'Price', x: 'Quantity', steps: [
      { cap: 'Without rules, this market settles at $5 and a quantity of 5.', draw: function (p) { Dl(p, 0); Sl(p, 0); p.dot(5, 5, 'E', WHITE); } },
      { cap: 'The government sets a price floor at $7: a legal MINIMUM, above equilibrium, so it matters.', draw: function (p) { hl(p, 7, WARN, 'Floor $7'); } },
      { cap: 'At $7, sellers offer 7 but buyers want only 3. That is a surplus.', draw: function (p) { p.dot(3, 7, '', C.d); p.dot(7, 7, '', C.s); p.text(5, 7.3, 'Surplus', WARN, 'middle', 12.5); } },
      { cap: 'Only 3 get sold: the quantity DEMANDED. Sellers cannot sell more than buyers will buy.', draw: function (p) { p.vguide(3, 7, 'Q sold = 3', WHITE); } },
      { cap: 'The trades from 3 to 5 never happen. That lost value is deadweight loss.', draw: function (p) { p.area([[3, 7], [5, 5], [3, 3]], F.dwl, 'DWL', 3.65, 5); } }
    ] },
    tax: { title: 'A per-unit tax', y: 'Price', x: 'Quantity', steps: [
      { cap: 'Before the tax, the market is at $5 and a quantity of 5.', draw: function (p) { Dl(p, 0); Sl(p, 0); p.dot(5, 5, '', WHITE); } },
      { cap: 'A $2 tax on sellers is an extra cost on every unit, so supply shifts UP by $2.', draw: function (p) { Sl(p, -2, 'S + tax', { col: BAD }); p.arrow(6.5, 6.7, 6.5, 8.3, BAD); } },
      { cap: 'New equilibrium: buyers pay MORE ($6), and FEWER are sold (4).', draw: function (p) { p.guide(4, 6, 'Q = 4', '$6', WHITE); p.dot(4, 6, '', WHITE); p.text(0.2, 6.3, 'Buyers pay $6', WHITE, 'start', 12); } },
      { cap: 'Sellers keep only $6 − $2 = $4. The $2 gap between what buyers pay and what sellers keep is the tax.', draw: function (p) { p.hguide(4, 4, '$4', WHITE); p.dot(4, 4, '', WHITE); p.text(0.2, 3.45, 'Sellers keep $4', WHITE, 'start', 12); } },
      { cap: 'The government collects $2 × 4 = $8 (green box). The lost trades between 4 and 5 are deadweight loss (yellow).', draw: function (p) { rect(p, 0, 4, 4, 6, F.profit, 'Tax revenue $8'); p.area([[4, 6], [5, 5], [4, 4]], F.dwl, '', 0, 0); p.text(5.3, 4.3, 'DWL', WARN, 'start', 12); } }
    ] },
    world: { title: 'Imports and a tariff', y: 'Price', x: 'Quantity', steps: [
      { cap: 'With no trade, the home market price is $5.', draw: function (p) { Dl(p, 0, 'D (home)'); Sl(p, 0, 'S (home)'); p.dot(5, 5, '', WHITE); } },
      { cap: 'Open the border: the world price is only $3, so the home price drops to $3.', draw: function (p) { hl(p, 3, C.p, 'World $3'); } },
      { cap: 'At $3, home sellers make only 3, but buyers want 7. The gap of 4 is filled by imports.', draw: function (p) { p.brace(3, 7, 2.75, 'Imports = 4', C.p); } },
      { cap: 'A $1 tariff raises the price to $4. Home sellers make more (4), buyers buy less (6), and imports shrink to 2.', draw: function (p) { hl(p, 4, WARN, 'With tariff $4'); p.brace(4, 6, 4.25, 'Imports = 2', WARN); } }
    ] },
    /* ---------- Unit 3 ---------- */
    pc: { title: 'Profit in perfect competition', y: 'Price and cost', x: 'Quantity', steps: [
      { cap: 'The firm’s marginal cost (MC) and average total cost (ATC). MC crosses ATC at its lowest point.', draw: function (p) { p.fn(K.MC, 1, 9.6, C.mc, 'MC', { w: 3 }); p.fn(K.ATC, 1.3, 9.8, C.atc, 'ATC', { w: 3, lx: 4, ly: -4 }); } },
      { cap: 'This firm is a price taker: it sells at the market price of $6. So price = marginal revenue: a flat line.', draw: function (p) { hl(p, 6, C.p, 'P = MR = $6'); } },
      { cap: 'Rule: make the quantity where MR = MC. Here that is 8 units.', draw: function (p) { p.vguide(8, 6, 'Q = 8', WHITE); p.dot(8, 6, 'MR = MC', WHITE, 10, 22); } },
      { cap: 'At 8 units, ATC is about $4.05. Each unit earns $6 − $4.05 ≈ $1.95 of profit.', draw: function (p) { p.dot(8, K.ATC(8), '', C.atc); p.hguide(8, K.ATC(8), '$4.05', C.atc); } },
      { cap: 'Profit = (P − ATC) × Q ≈ $1.95 × 8 ≈ $15.60: the green box.', draw: function (p) { rect(p, 0, K.ATC(8), 8, 6, F.profit, 'Profit'); } }
    ] },
    shutdown: { title: 'Profit, loss, or shut down?', y: 'Price and cost', x: 'Quantity', mr: 118, steps: [
      { cap: 'Three cost curves: MC, ATC, and average variable cost (AVC). MC crosses both at their lowest points.', draw: function (p) { p.fn(K.MC, 1, 9.6, C.mc, 'MC', { w: 3 }); p.fn(K.ATC, 1.3, 9.8, C.atc, 'ATC', { w: 3, lx: 4, ly: -4 }); p.fn(K.AVC, 0.5, 9.8, C.avc, 'AVC', { w: 3, lx: 4, ly: 8 }); } },
      { cap: 'Price $6, above the lowest ATC: the firm makes a profit.', draw: function (p) { hr(p, 6, GOOD, '$6: profit'); } },
      { cap: 'Price $3.20, between the lowest AVC ($2.40) and the lowest ATC ($3.93): a loss, but it still covers variable costs, so it KEEPS producing in the short run.', draw: function (p) { hr(p, 3.2, WARN, '$3.20: stay open'); } },
      { cap: 'Price $2, below the lowest AVC: producing loses more than closing, so it SHUTS DOWN. The lowest point of AVC (the purple dot) is the shutdown point.', draw: function (p) { hr(p, 2, BAD, '$2: shut down'); p.dot(6, 2.4, '', C.avc); } }
    ] },
    /* ---------- Unit 4 ---------- */
    monopoly: { title: 'How a monopoly picks price and quantity', y: 'Price', x: 'Quantity', steps: [
      { cap: 'A monopoly is the only seller, so it faces the whole market demand curve.', draw: function (p) { p.line(0, 10, 9.6, 0.4, C.d, 'D', { w: 3, lx: 4, ly: 4 }); } },
      { cap: 'To sell one more unit it must lower the price on EVERY unit, so marginal revenue falls twice as fast and sits below demand.', draw: function (p) { p.line(0, 10, 5, 0, C.mr, 'MR', { w: 3, lx: 4, ly: -2 }); } },
      { cap: 'Its marginal cost is $2 for every unit.', draw: function (p) { hl(p, 2, C.mc, 'MC = $2'); } },
      { cap: 'Rule: make the quantity where MR = MC. That is 4 units.', draw: function (p) { p.dot(4, 2, 'MR = MC', WHITE, 8, 16); p.vguide(4, 6, 'Qm = 4', WHITE); } },
      { cap: 'Then go UP to the demand curve for the price: buyers will pay $6 for 4 units. Price is above MC.', draw: function (p) { p.dot(4, 6, 'Pm = $6', WHITE); p.hguide(4, 6, '$6', WHITE); } },
      { cap: 'An efficient market would make 8 units, where price = MC. The trades from 4 to 8 never happen: deadweight loss.', draw: function (p) { p.area([[4, 6], [8, 2], [4, 2]], F.dwl, 'DWL', 5.2, 3.2); p.dot(8, 2, '', GOOD); p.vguide(8, 2, 'Efficient: 8', GOOD); } }
    ] },
    game: { title: 'Game theory: a dominant strategy', noAxes: true, steps: [
      { cap: 'Two pizza shops each decide: advertise or not. The table shows profits (Shop A, Shop B) in thousands of dollars.', draw: function (p) {
        rect(p, 2, 1, 6, 5, 'rgba(255,255,255,.06)'); rect(p, 6, 1, 10, 5, 'rgba(255,255,255,.06)'); rect(p, 2, 5, 6, 9, 'rgba(255,255,255,.06)'); rect(p, 6, 5, 10, 9, 'rgba(255,255,255,.06)');
        p.path([[2, 9], [10, 9], [10, 1], [2, 1], [2, 9]], C.ax, '', { w: 1.6 }); p.line(6, 9, 6, 1, C.ax, '', { w: 1.6 }); p.line(2, 5, 10, 5, C.ax, '', { w: 1.6 });
        p.text(4, 9.5, 'B advertises', C.s, 'middle', 12.5); p.text(8, 9.5, 'B does not', C.s, 'middle', 12.5); p.text(1.9, 7, 'A advertises', C.d, 'end', 12.5); p.text(1.9, 3, 'A does not', C.d, 'end', 12.5);
        p.text(4, 6.8, '(4, 4)', WHITE, 'middle', 17); p.text(8, 6.8, '(8, 2)', WHITE, 'middle', 17); p.text(4, 2.8, '(2, 8)', WHITE, 'middle', 17); p.text(8, 2.8, '(6, 6)', WHITE, 'middle', 17); } },
      { cap: 'Shop A asks: if B advertises, I get 4 by advertising or 2 by not. Advertise wins.', draw: function (p) { p.path([[2.4, 5.4], [5.6, 5.4], [5.6, 8.6], [2.4, 8.6], [2.4, 5.4]], C.d, '', { w: 3 }); p.text(4, 5.8, 'A: 4 > 2', C.d, 'middle', 12); } },
      { cap: 'If B does NOT advertise, A gets 8 by advertising or 6 by not. Advertise wins again. Best either way = a dominant strategy.', draw: function (p) { p.path([[6.4, 5.4], [9.6, 5.4], [9.6, 8.6], [6.4, 8.6], [6.4, 5.4]], C.d, '', { w: 3 }); p.text(8, 5.8, 'A: 8 > 6', C.d, 'middle', 12); } },
      { cap: 'Shop B faces the same choices, so both advertise and earn (4, 4): the Nash equilibrium. Both would be better off at (6, 6), but neither can trust the other.', draw: function (p) { p.text(4, 7.9, '★ Nash equilibrium', WARN, 'middle', 12.5); p.text(8, 3.8, 'better for both', GOOD, 'middle', 12); } }
    ] },
    /* ---------- Unit 5 ---------- */
    mrp: { title: 'How many workers to hire', y: 'Dollars per hour', x: 'Workers', ymax: 30, xmax: 8, steps: [
      { cap: 'Each worker’s marginal revenue product (MRP) = the extra output they make × the price. It falls because of diminishing returns.', draw: function (p) { p.line(0.5, 28, 7.2, 1.2, C.d, 'MRP = D', { w: 3, lx: 4, ly: 2 }); } },
      { cap: 'The market wage is $14. In a competitive labor market, the firm can hire as many workers as it wants at that wage.', draw: function (p) { p.line(0, 14, 7.6, 14, C.p, 'Wage = $14', { w: 2.6, lx: -4, ly: -6, anchor: 'end' }); } },
      { cap: 'Workers 1 to 3 bring in more than $14 each (MRP > wage), so hiring them adds profit.', draw: function (p) { p.area([[0.5, 28], [4, 14], [0.5, 14]], F.profit, 'Extra profit', 1.6, 17); } },
      { cap: 'Stop where MRP = wage: 4 workers. A 5th worker would bring in only $10 but cost $14.', draw: function (p) { p.dot(4, 14, '', WHITE); p.vguide(4, 14, 'MRP = wage: hire 4', WHITE); p.dot(5, 10, '5th: $10', BAD, 8, 14); } }
    ] },
    /* ---------- Unit 6 ---------- */
    negext: { title: 'A negative externality (pollution)', y: 'Price and cost', x: 'Quantity', steps: [
      { cap: 'Demand shows the benefit to buyers (MSB). Supply shows the factory’s own costs (MPC). The market makes 5.', draw: function (p) { Dl(p, 0, 'D = MSB'); Sl(p, 0, 'S = MPC'); p.dot(5, 5, 'Market: 5', WHITE, 8, 14); } },
      { cap: 'Pollution costs neighbors $2 per unit, and the factory does not pay it. The full cost to society (MSC) is $2 higher.', draw: function (p) { Sl(p, -2, 'MSC', { col: BAD }); p.arrow(7, 7.2, 7, 8.8, BAD); } },
      { cap: 'Best for society is where MSB = MSC: 4 units. The market makes 5, which is TOO MUCH.', draw: function (p) { p.dot(4, 6, 'Best: 4', GOOD, -56, -6); p.vguide(4, 6, 'Q opt', GOOD); p.vguide(5, 5, 'Q mkt', WHITE); } },
      { cap: 'The 5th unit costs society more than it is worth to buyers. That lost value is deadweight loss.', draw: function (p) { p.area([[4, 6], [5, 7], [5, 5]], F.dwl, '', 0, 0); p.text(5.25, 6.1, 'DWL', WHITE, 'start', 11.5); } },
      { cap: 'The fix: a $2 per-unit tax makes the factory pay the full cost, so output falls to the best amount, 4.', draw: function (p) { p.text(5.6, 9.3, 'Tax = harm per unit', WARN, 'start', 12.5); } }
    ] },
    posext: { title: 'A positive externality (flu shots)', y: 'Price and cost', x: 'Quantity', steps: [
      { cap: 'Supply shows the cost of each flu shot (MSC). Demand shows the benefit to the person who gets it (MPB). The market makes 5.', draw: function (p) { Dl(p, 0, 'D = MPB'); Sl(p, 0, 'S = MSC'); p.dot(5, 5, 'Market: 5', WHITE, 8, 14); } },
      { cap: 'Each shot also protects other people, worth $2 per shot. The full benefit to society (MSB) is $2 higher.', draw: function (p) { Dl(p, 2, 'MSB', { col: GOOD }); p.arrow(3, 7.2, 3, 8.8, GOOD); } },
      { cap: 'Best for society is where MSB = MSC: 6 shots. The market makes only 5, which is TOO LITTLE.', draw: function (p) { p.dot(6, 6, 'Best: 6', GOOD, 8, -6); p.vguide(6, 6, 'Q opt', GOOD); p.vguide(5, 5, 'Q mkt', WHITE); } },
      { cap: 'The 6th shot is worth more to society than it costs, but it is never made. That lost value is deadweight loss.', draw: function (p) { p.area([[5, 5], [6, 6], [5, 7]], F.dwl, '', 0, 0); p.text(4.1, 6.1, 'DWL', WHITE, 'end', 11.5); } },
      { cap: 'The fix: a $2 per-shot subsidy lowers the cost, so people get the best amount, 6.', draw: function (p) { p.text(0.4, 9.3, 'Subsidy = outside benefit', WARN, 'start', 12.5); } }
    ] },
    lorenz: { title: 'The Lorenz curve and inequality', y: 'Share of all income (%)', x: 'Share of people, poorest first (%)', steps: [
      { cap: 'Line people up from poorest to richest. If income were shared equally, the poorest 50% would get 50%: the line of equality.', draw: function (p) { p.line(0, 0, 10, 10, WHITE, 'Equality', { w: 2.4, dash: true, lx: -70, ly: -6 }); } },
      { cap: 'Real incomes bend below that line: here the poorest 40% earn only 15% of the income. That curve is the Lorenz curve.', draw: function (p) { p.path([[0, 0], [2, 0.5], [4, 1.5], [6, 3], [8, 5.5], [10, 10]], C.d, 'Lorenz', { w: 3, labAt: 4, lx: 6, ly: 14 }); p.dot(4, 1.5, '40% → 15%', C.d, 8, 18); } },
      { cap: 'The gap between them shows inequality. The bigger the gap, the more unequal the incomes.', draw: function (p) { p.area([[0, 0], [2, 0.5], [4, 1.5], [6, 3], [8, 5.5], [10, 10], [8, 8], [6, 6], [4, 4], [2, 2]], F.dwl, 'Inequality', 5.6, 4.6); } },
      { cap: 'The Gini coefficient measures that gap: 0 = perfect equality, 1 = one person has everything. Progressive taxes and transfers pull the curve toward the line.', draw: function (p) { p.text(0.4, 9.2, 'Gini: 0 (equal) to 1 (unequal)', WARN, 'start', 12.5); } }
    ] }
  };
  /* which walkthroughs go with each topic (first = default), and which go with a question's graph id */
  var TOPIC = { '1.3': ['ppc'], '1.4': ['compadv'], '1.6': ['mu'], '2.1': ['demand'], '2.2': ['supply'], '2.3': ['ped'], '2.6': ['surplus'], '2.7': ['shiftd', 'shifts'],
    '2.8': ['ceiling', 'floor', 'tax'], '2.9': ['world'], '3.5': ['pc'], '3.6': ['shutdown', 'pc'], '3.7': ['pc', 'shutdown'], '4.2': ['monopoly'], '4.5': ['game'],
    '5.2': ['mrp'], '5.3': ['mrp'], '6.1': ['negext', 'posext'], '6.2': ['negext', 'posext'], '6.4': ['tax', 'negext'], '6.5': ['lorenz'] };
  var BYG = { 'sd-d-up': 'shiftd', 'sd-d-down': 'demand', 'sd-s-up': 'supply', 'sd-s-down': 'shifts', 'sd-ceiling': 'ceiling', 'sd-floor': 'floor', 'sd-tax': 'tax', 'sd-world': 'world', 'sd-tariff': 'world',
    'sd-surplus-areas': 'surplus', sd: 'shiftd', elasticity: 'ped', ppc: 'ppc', 'ppc-out': 'ppc', 'pc-profit': 'pc', 'pc-loss': 'shutdown', monopoly: 'monopoly', 'neg-ext': 'negext', 'pos-ext': 'posext', lorenz: 'lorenz', mrp: 'mrp' };
  /* a question about negative or positive externalities, ceilings or floors, gets the matching picture even without a graph id */
  function byWords(it) { var q = String(it.q || '').toLowerCase();
    if (/positive externalit|external benefit|spillover benefit|vaccin|flu shot/.test(q)) return 'posext';
    if (/negative externalit|pollut|external cost|spillover cost/.test(q)) return 'negext';
    if (/price ceiling|rent control|rent cap/.test(q)) return 'ceiling';
    if (/price floor|minimum wage/.test(q)) return 'floor';
    if (/tariff|import|world price/.test(q)) return 'world';
    if (/per-unit tax|excise tax|\btax on sellers/.test(q)) return 'tax';
    if (/shut ?down|average variable cost|\bavc\b/.test(q)) return 'shutdown';
    if (/dominant strategy|nash|payoff/.test(q)) return 'game';
    return null; }

  var CSS = '.xpl{background:#0f1126;border:2px solid #3a3f78;border-radius:14px;padding:10px 12px 12px;margin-top:12px}' +
    '.xpl h4{margin:2px 0 6px;font-size:17px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.xpl .gwrap{margin:0 auto;max-width:520px}' +
    '.xcap{font-size:17px;line-height:1.5;font-weight:600;color:#e7e9fb;min-height:3em;margin:6px 2px 8px}' +
    '.xbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.xbar .btn{min-height:44px}.xdots{display:flex;gap:6px;margin-left:auto}' +
    '.xdots i{width:11px;height:11px;border-radius:50%;background:#3a3f78;display:block}.xdots i.on{background:#8a5ee8}.xchips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 6px}' +
    '.xpl .pvn path[fill="none"]:not([stroke-dasharray]){stroke-dasharray:1;stroke-dashoffset:1;animation:pvdraw 1.1s ease-out forwards;animation-delay:var(--d,0s)}' +
    '.xpl .pvn path[stroke-dasharray],.xpl .pvn path[fill]:not([fill="none"]),.xpl .pvn circle,.xpl .pvn text{opacity:0;animation:pvfade .6s ease-out forwards;animation-delay:calc(var(--d,0s) + .45s)}' +
    '@keyframes pvdraw{to{stroke-dashoffset:0}}@keyframes pvfade{to{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.xpl .pvn *{animation:none!important;stroke-dashoffset:0!important;opacity:1!important}}';
  function css() { if (!document.getElementById('xplcss')) { var st = document.createElement('style'); st.id = 'xplcss'; st.textContent = CSS; document.head.appendChild(st); } }
  function draw(d, k, onlyNew) {
    var p = MI.Plot({ w: 460, h: 340, xmax: d.xmax, ymax: d.ymax, mr: d.mr });
    if (!d.noAxes) p.axes(d.y, d.x);
    for (var j = 0; j <= k; j++) {
      var anim = j === k || !onlyNew, delay = onlyNew ? 0 : j * 0.8;
      p.raw('<g' + (anim ? ' class="pvn" style="--d:' + delay + 's"' : '') + '>'); d.steps[j].draw(p); p.raw('</g>');
    }
    var html = p.html().replace(/<g class="pvn"([^>]*)>([\s\S]*?)<\/g>/g, function (m, a, inner) { return '<g class="pvn"' + a + '>' + inner.replace(/<path (?![^>]*stroke-dasharray)/g, '<path pathLength="1" ') + '</g>'; });
    return MI.svg(html, p.W, p.H, d.title + ': ' + d.steps[k].cap);
  }
  function say(t) { return MI.ui && MI.ui.sayBtn ? MI.ui.sayBtn(t) : ''; }
  function mount(el, list, opts) {
    css(); opts = opts || {};
    var cur = list[0], k = 0, timer = null;
    function render(onlyNew) {
      var d = S[cur], last = k === d.steps.length - 1;
      el.innerHTML = '<div class="xpl"><h4>🎬 ' + (opts.lead ? esc(opts.lead) + ' ' : '') + esc(d.title) + '</h4>' +
        (list.length > 1 ? '<div class="xchips">' + list.map(function (id) { return '<button class="chipbtn' + (id === cur ? ' on' : '') + '" data-x="' + id + '">' + esc(S[id].title) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="gwrap">' + draw(d, k, onlyNew) + '</div><div class="xcap" aria-live="polite">' + esc(d.steps[k].cap) + ' ' + say(d.steps[k].cap) + '</div>' +
        '<div class="xbar"><button class="btn" data-a="back"' + (k ? '' : ' disabled') + '>◀ Back</button>' +
        (last ? '<button class="btn primary" data-a="again">↺ Watch again</button>' : '<button class="btn primary" data-a="next">Next step ▶</button><button class="btn ghost" data-a="play">' + (timer ? '⏸ Pause' : '▶ Play all') + '</button>') +
        '<span class="xdots" aria-label="Step ' + (k + 1) + ' of ' + d.steps.length + '">' + d.steps.map(function (s, i) { return '<i class="' + (i <= k ? 'on' : '') + '"></i>'; }).join('') + '</span></div></div>';
      el.querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () {
        var a = b.dataset.a;
        if (a === 'next') { stop(); k++; render(true); }
        else if (a === 'back') { stop(); k--; render(false); }
        else if (a === 'again') { stop(); k = 0; render(true); }
        else if (a === 'play') { if (timer) { stop(); render(true); } else { timer = 1; tick(); } }
      }; });
      el.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { stop(); cur = b.dataset.x; k = 0; render(true); }; });
    }
    function stop() { if (timer && timer !== 1) clearTimeout(timer); timer = null; }
    function tick() {
      var d = S[cur]; render(true);
      if (k >= d.steps.length - 1) { timer = null; render(true); return; }
      timer = setTimeout(function () { if (!el.isConnected) return stop(); k++; tick(); }, 2600 + d.steps[k].cap.length * 45);
    }
    render(true);
  }
  MI.explain = {
    scenes: S, topics: TOPIC,
    has: function (t) { return !!TOPIC[t]; },
    /* the walkthrough list for a question: its graph first, then words in the question, then its topic */
    forItem: function (it) {
      var first = (it.g && BYG[it.g]) || byWords(it), list = (TOPIC[it.t] || []).slice();
      if (first) list = [first].concat(list.filter(function (x) { return x !== first; }));
      return list.length ? list : null;
    },
    mount: function (el, t, opts) { var list = Array.isArray(t) ? t : TOPIC[t]; if (list && list.length) mount(el, list, opts); }
  };
})();
