/* 2026-12-12 Final-prep pack for asl.cool/micro (original content, written for this site):
   1. MI.drill.verbs  "Task words": what a free-response task word asks for, and which answer earns the point.
   2. MI.grade        "Grade this answer": made-up student answers to score with a rubric (page in app.js, #grade).
   Loaded after drills2.js, before app.js. */
(function () {
  var MI = window.MI = window.MI || {};
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function open(u) { return !window.ASLF || window.ASLF.show('u' + u); }

  /* ---------- Task words. [unit, topic, task word, prompt, [[choice, right?, why], ...]]
     The first six (unit 0) teach what each task word means; they show in every unit's round. */
  var V = [
    [0, '', 'Identify', 'On the free-response part, what does <b>Identify</b> ask you to do?', [
      ['Give a specific answer: a label, a number, or a direction. No explanation is needed.', 1, 'Identify wants the answer itself, like “Q₂” or “decrease.” A short, exact answer earns the point.'],
      ['Give the answer plus the economic reason.', 0, 'That is what Explain asks for. Identify only needs the answer.'],
      ['Draw a graph.', 0, 'Drawing is asked for with words like “Draw” or “Show on your graph.”'],
      ['Write a full paragraph about the topic.', 0, 'Long answers waste time on Identify. Give the exact answer and move on.']]],
    [0, '', 'Explain', 'On the free-response part, what does <b>Explain</b> ask you to do?', [
      ['Give the answer plus the economic reason that links the cause to the result (the “because”).', 1, 'Explain needs the why: the step that connects what happened to the result, using an economic idea.'],
      ['Give just the answer.', 0, 'The answer alone is an Identify answer. Explain needs the reason too.'],
      ['Write the definition of the term.', 0, 'A definition is not a reason. Use the idea to show WHY the result happens.'],
      ['Say the question again in other words.', 0, 'Restating the question earns nothing. Graders look for the cause-and-effect step.']]],
    [0, '', 'Calculate', 'A question says <b>Calculate … Show your work.</b> What earns the point?', [
      ['The setup with the numbers, then the answer with units ($ or %).', 1, 'Show the math a grader can follow, like “($20 − $16) × 50 = $200.”'],
      ['Only the final number.', 0, 'When the question says Show your work, the number alone usually does not earn the point.'],
      ['A close estimate.', 0, 'Calculate wants the exact answer, with the work.'],
      ['A graph with the answer marked.', 0, 'A graph is not the work. Write the math out.']]],
    [0, '', 'Draw', 'A question says <b>Draw a correctly labeled graph.</b> What makes it “correctly labeled”?', [
      ['Both axes labeled, every curve labeled, and key points (like P₁ and Q₁) marked.', 1, 'Graders check axes, curve names, and the equilibrium price and quantity. Missing labels lose points even when the shape is right.'],
      ['A neat curve with no labels.', 0, 'Without labels, a grader cannot tell which curve is which. The point is lost.'],
      ['Only the curve that moves.', 0, 'Draw the whole graph: both curves, both axes, and the labels.'],
      ['A table of numbers.', 0, 'A table is not a graph.']]],
    [0, '', 'Show on your graph', 'A question says <b>Show on your graph</b> the effect of a change. What should you do?', [
      ['Change the graph you drew: move or add a curve, label the new one, and mark the new price or quantity.', 1, 'Show means on the graph itself: a new curve (like S₂), an arrow, and the new labels (like P₂ and Q₂).'],
      ['Write a sentence that describes the change.', 0, 'A sentence does not count when the question says Show on your graph.'],
      ['Draw a new, unlabeled graph.', 0, 'Use your labeled graph, and label anything new.'],
      ['Circle the old equilibrium.', 0, 'The grader wants to see the NEW result.']]],
    [0, '', 'Increase, decrease, or stay the same', 'A question asks: <b>Will it increase, decrease, or stay the same?</b> What is the best way to answer?', [
      ['Pick exactly one.', 1, 'Graders give the point for one clear choice. “It could go up or down” earns nothing.'],
      ['Write all three to be safe.', 0, 'Listing every choice is treated as no answer.'],
      ['Say “it changes.”', 0, '“Changes” does not say which way. Pick increase, decrease, or stay the same.'],
      ['Leave it blank if you are not sure.', 0, 'A blank earns nothing. Think it through and pick one.']]],
    [1, '1.2', 'Identify', 'Maya can work a shift for $60 or go to a concert she values at $40. She chooses to work. <b>Identify</b> her opportunity cost of working.', [
      ['The concert (worth $40 to her)', 1, 'Opportunity cost is the next-best choice you gave up. She gave up the concert.'],
      ['$60', 0, '$60 is what she GETS by working. The cost is what she gave up: the concert.'],
      ['$100', 0, 'Do not add the two choices. The cost is only the next-best choice.'],
      ['Nothing, because she earned money', 0, 'Every choice has an opportunity cost: here, the concert she missed.']]],
    [1, '1.3', 'Calculate', 'In one hour, Ava can bake 6 pies or 3 cakes. <b>Calculate</b> Ava’s opportunity cost of baking one cake. Show your work.', [
      ['3 cakes = 6 pies, so 1 cake = 6 ÷ 3 = 2 pies', 1, 'The setup and the answer (2 pies) are both there.'],
      ['2 pies', 0, 'Right number, but the question said Show your work. Write 6 ÷ 3 = 2.'],
      ['6 ÷ 3 = 0.5 pies', 0, '6 ÷ 3 is 2, not 0.5. And 0.5 pies would be the cost of a pie in cakes, flipped.'],
      ['3 cakes', 0, 'The cost of a cake is measured in what she gives up: pies.']]],
    [2, '2.3', 'Calculate', 'Using simple percent change from the starting values: the price rises from $10 to $12, and quantity demanded falls from 100 to 90. <b>Calculate</b> the price elasticity of demand. Show your work.', [
      ['%ΔQ = (90 − 100) ÷ 100 = 10%; %ΔP = (12 − 10) ÷ 10 = 20%; 10% ÷ 20% = 0.5', 1, 'Percent change in quantity on top, percent change in price on the bottom, with the work shown.'],
      ['0.5', 0, 'Right number, no work. When it says Show your work, write the setup.'],
      ['20% ÷ 10% = 2', 0, 'Upside down. Elasticity is %ΔQ ÷ %ΔP.'],
      ['(90 − 100) ÷ (12 − 10) = 5', 0, 'Use PERCENT changes, not the raw changes.']]],
    [2, '2.6', 'Explain', 'A frost destroys part of the orange crop. <b>Explain</b> what happens to the equilibrium price of orange juice.', [
      ['It rises. Oranges are an input, so the supply of orange juice decreases, which creates a shortage at the old price.', 1, 'Answer (rises) plus the reason (input lost → supply decreases → shortage pushes price up).'],
      ['It rises.', 0, 'That is only the answer. Explain needs the because.'],
      ['Supply changes, so the price changes.', 0, 'Too vague: which way does supply move, and which way does the price go?'],
      ['It rises, because demand for orange juice increases.', 0, 'Wrong reason. The frost hits SUPPLY, not demand.']]],
    [2, '2.8', 'Increase, decrease, or stay the same', 'The government sets a binding price floor on milk (above equilibrium). Will the quantity of milk SOLD increase, decrease, or stay the same?', [
      ['Decrease', 1, 'At the higher price, buyers buy less. Sellers can only sell what buyers buy, so quantity sold falls.'],
      ['Increase, because sellers want to sell more', 0, 'Sellers WANT to sell more (quantity supplied rises), but they can only sell what buyers buy.'],
      ['Stay the same', 0, 'A binding floor changes the price, so the quantity bought changes too.'],
      ['It changes', 0, 'Pick one direction: decrease.']]],
    [2, '2.8', 'Show on your graph', 'The government puts a per-unit tax on sellers of sneakers. Which drawing <b>shows</b> the effect on a correctly labeled market graph?', [
      ['Supply shifts left (up) from S₁ to S₂, with the new higher price P₂ and lower quantity Q₂ labeled', 1, 'A tax on sellers raises their cost, so supply shifts up and left. The new price and quantity are labeled.'],
      ['An arrow labeled “tax” with no curve moved', 0, 'The graph must show the change: a new supply curve and the new price and quantity.'],
      ['Demand shifts left from D₁ to D₂', 0, 'The tax is on SELLERS, so it is supply that moves.'],
      ['Supply shifts right from S₁ to S₂', 0, 'A tax raises sellers’ costs, so supply shifts LEFT, not right.']]],
    [3, '3.5', 'Identify', 'On a perfectly competitive firm’s graph, MR = MC at Q₂ and ATC is lowest at Q₁. <b>Identify</b> the profit-maximizing quantity.', [
      ['Q₂', 1, 'Every firm maximizes profit where MR = MC. That is Q₂.'],
      ['Q₁', 0, 'The lowest point of ATC is not the profit rule. Use MR = MC.'],
      ['Where the firm makes the most money', 0, 'True, but not specific. Identify wants the label: Q₂.'],
      ['Where MC is lowest', 0, 'The lowest point of MC is not the rule. Use MR = MC.']]],
    [3, '3.6', 'Calculate', 'At its profit-maximizing quantity of 50, a firm’s price is $20 and its ATC is $16. <b>Calculate</b> the firm’s profit. Show your work.', [
      ['(P − ATC) × Q = ($20 − $16) × 50 = $200', 1, 'Profit per unit times the number of units, with the work shown.'],
      ['$200', 0, 'Right number, no work. Write the setup.'],
      ['$20 × 50 = $1,000', 0, 'That is total revenue. Profit subtracts cost: ($20 − $16) × 50.'],
      ['$20 − $16 = $4', 0, 'That is profit PER UNIT. Multiply by the 50 units.']]],
    [3, '3.7', 'Explain', 'Price is $8. At the best quantity, average variable cost is $10 and ATC is $14. Will the firm shut down in the short run? <b>Explain.</b>', [
      ['Yes. The price ($8) is below average variable cost ($10), so producing loses more than shutting down, which loses only fixed costs.', 1, 'The shutdown rule compares price with AVC, and the answer says why.'],
      ['Yes.', 0, 'That is only the answer. Explain needs the price-versus-AVC reason.'],
      ['Yes, because the price is below ATC ($14).', 0, 'Price below ATC means a loss, not a shutdown. The shutdown rule uses AVC.'],
      ['No, it should keep producing to cover its fixed costs.', 0, 'At $8 it cannot even cover its variable costs, so producing makes the loss bigger.']]],
    [4, '4.2', 'Explain', '<b>Explain</b> why a monopolist’s marginal revenue is less than its price.', [
      ['To sell one more unit, it must lower the price on every unit it sells, so the extra revenue is less than the price.', 1, 'This gives the reason: the price cut on all the other units pulls MR below price.'],
      ['Because the MR curve is below the demand curve.', 0, 'That describes the graph again. Explain WHY it is below.'],
      ['Because the monopolist is a price maker.', 0, 'On the right track, but it does not say how that makes MR smaller than price.'],
      ['MR < P.', 0, 'That restates the question.']]],
    [4, '4.3', 'Explain', 'Is a monopoly’s price higher than, lower than, or the same as a perfectly competitive market’s price? <b>Explain.</b>', [
      ['Higher. It produces where MR = MC, and MR is below demand, so it makes less and charges the higher price on the demand curve.', 1, 'Answer plus the economic reason (MR = MC with MR below demand).'],
      ['Higher.', 0, 'That is only the answer. Explain needs the why.'],
      ['Higher, because monopolies are greedy.', 0, 'Not an economic reason. Use MR = MC and the demand curve.'],
      ['Lower, because a big firm has lower costs.', 0, 'A profit-maximizing monopoly charges MORE and makes less than a competitive market.']]],
    [4, '4.5', 'Identify', 'Firm A earns more by advertising whether Firm B advertises or not. <b>Identify</b> Firm A’s dominant strategy.', [
      ['Advertise', 1, 'A dominant strategy is best no matter what the other player does.'],
      ['Do not advertise', 0, 'Firm A always earns more by advertising.'],
      ['Firm A has no dominant strategy', 0, 'It does: advertising is better in both cases.'],
      ['Do whatever Firm B does', 0, 'A dominant strategy does not depend on the other firm.']]],
    [5, '5.2', 'Explain', '<b>Explain</b> why a firm keeps hiring workers until the marginal revenue product (MRP) equals the wage.', [
      ['If a worker adds more revenue (MRP) than the wage, hiring raises profit. Past that point, a worker costs more than they bring in.', 1, 'This compares the extra revenue with the extra cost: the why behind MRP = wage.'],
      ['Because that is the rule.', 0, 'Naming the rule is not the reason.'],
      ['Because MRP = MR × MP.', 0, 'That is how to find MRP, not why the firm stops there.'],
      ['So that every worker is paid fairly.', 0, 'The rule is about profit, not fairness.']]],
    [5, '5.2', 'Calculate', 'Bread sells for $3 a loaf. The 4th worker adds 6 loaves an hour. <b>Calculate</b> the 4th worker’s MRP per hour. Show your work.', [
      ['MRP = MP × P = 6 × $3 = $18', 1, 'The formula, the numbers, and the answer.'],
      ['$18', 0, 'Right number, no work.'],
      ['6 + $3 = $9', 0, 'Multiply, do not add: MP × P.'],
      ['$3 ÷ 6 = $0.50', 0, 'MRP is MP × P.']]],
    [6, '6.1', 'Identify', 'A factory’s pollution harms people downstream. <b>Identify</b> whether the market quantity is greater than, less than, or equal to the socially optimal quantity.', [
      ['Greater than', 1, 'With a negative externality, the factory does not pay the full cost, so the market makes too much.'],
      ['Less than', 0, 'That happens with a POSITIVE externality. Pollution is negative.'],
      ['Equal to', 0, 'The harm to others is left out of the price, so the market makes too much.'],
      ['It depends on how much pollution there is', 0, 'Any negative externality means the market overproduces.']]],
    [6, '6.2', 'Explain', '<b>Explain</b> how a per-unit tax equal to the harm per unit moves the market to the socially optimal quantity.', [
      ['The tax makes the firm’s private cost equal the full social cost, so supply shifts up to marginal social cost and output falls to where MSC = MSB.', 1, 'This explains the mechanism: the tax makes the firm pay the outside cost.'],
      ['The tax lowers pollution.', 0, 'True, but it does not say HOW.'],
      ['The tax makes the firm pay.', 0, 'Pay what, and what does that do to the quantity? Too vague.'],
      ['The tax shifts demand to the left.', 0, 'A tax on the producer shifts SUPPLY.']]]
  ];
  function items(u) {
    var out = [];
    V.forEach(function (x) {
      if (x[0] && ((u && x[0] !== u) || !open(x[0]))) return;
      out.push({ u: x[0] || u || 1, t: x[1], q: '🔤 <span style="display:inline-block;background:#8a5ee8;color:#fff;border-radius:8px;padding:2px 9px;font-weight:800;font-size:.9em">' + esc(x[2]) + '</span><div style="margin-top:8px">' + x[3] + '</div>',
        ch: x[4].map(function (c) { return { t: c[0], ok: !!c[1], why: (c[1] ? 'Right. ' : 'Not quite. ') + c[2] }; }), dk: 'verbs', basic: !x[0], noX: 1 });
    });
    return out;
  }
  MI.drill.verbs = {
    name: 'Task words', icon: '🔤', blurb: 'Identify, explain, calculate, show on the graph: learn what each free-response task word asks for, and which answer earns the point.',
    make: function (u, n) { var a = items(u); var b = a.filter(function (x) { return x.basic; }), c = shuffle(a.filter(function (x) { return !x.basic; })); return shuffle(shuffle(b).slice(0, u ? 3 : 4).concat(c)).slice(0, n); },
    count: function (u) { return items(u).filter(function (x) { return !x.basic; }).length; }
  };
  if (MI.drillOrder) MI.drillOrder.splice(Math.max(0, MI.drillOrder.indexOf('explain')), 0, 'verbs');
  if (MI.dragSkills) MI.dragSkills.push({ k: 'verbs', name: 'Free-response task words', href: '#drill/verbs' }, { k: 'grade', name: 'Grading answers like an AP reader', href: '#grade' });

  /* ---------- Grade this answer. Each sample: a prompt, a made-up student answer, and rubric points.
     earned: does the student's answer earn that point?  why: what the grader is looking for. */
  MI.grade = [
    { u: 1, t: '1.3', title: 'Bikes and scooters',
      q: 'Riverbend makes bikes and scooters.<br>(a) Draw a correctly labeled production possibilities curve (PPC) with increasing opportunity cost.<br>(b) Identify a point that shows unemployed resources.<br>(c) Explain why the curve has the shape you drew.',
      a: '(a) [Drawing: axes labeled “Bikes” and “Scooters.” A straight line from one axis to the other.]<br>(b) Point U, inside the curve.<br>(c) Resources are not equally good at making both goods, so moving more of them into bikes costs more and more scooters.',
      pts: [
        ['(a) A labeled PPC that is bowed out (increasing opportunity cost)', 0, 'The axes are labeled, but a straight line shows CONSTANT opportunity cost. Increasing cost needs a curve bowed out from the origin.'],
        ['(b) A point inside the curve', 1, 'A point inside the PPC means some resources are unused. Point U, inside the curve, earns it.'],
        ['(c) Explains increasing cost: resources are not equally suited to both goods', 1, 'The answer names the reason (resources are specialized) and the result (each bike costs more scooters). Notice the drawing was wrong, but (c) is graded on its own.']] },
    { u: 2, t: '2.6', title: 'Movie tickets and streaming',
      q: 'The market for movie tickets is in equilibrium. A streaming service cuts its monthly price.<br>(a) Draw a correctly labeled graph of the movie-ticket market showing the effect.<br>(b) Will the equilibrium quantity of tickets increase, decrease, or stay the same?<br>(c) Explain why demand for tickets changed.',
      a: '(a) [Drawing: axes “Price” and “Quantity.” D₁ shifts left to D₂. The new, lower P₂ and Q₂ are labeled.]<br>(b) It changes.<br>(c) Streaming got cheaper.',
      pts: [
        ['(a) Demand shifts left, with the new lower price and quantity labeled', 1, 'Axes, the shift, and the new P₂ and Q₂ are all there.'],
        ['(b) Decrease', 0, '“It changes” does not pick a direction. The answer must say decrease.'],
        ['(c) Streaming is a substitute, so a lower streaming price makes people buy fewer tickets', 0, '“Streaming got cheaper” repeats the event. The point needs the economic idea: streaming is a SUBSTITUTE, so people switch away from tickets.']] },
    { u: 3, t: '3.5', title: 'The notebook firm',
      q: 'A perfectly competitive firm sells notebooks for $5 each. At its current output, marginal cost (MC) is $3.<br>(a) Should the firm make more, fewer, or the same number of notebooks?<br>(b) Explain your answer to (a).<br>(c) Calculate the firm’s total revenue from selling 200 notebooks. Show your work.',
      a: '(a) More.<br>(b) The price ($5) is more than MC ($3), so each extra notebook adds more to revenue than to cost.<br>(c) $1,000',
      pts: [
        ['(a) More', 1, 'P = MR = $5 is above MC = $3, so making more raises profit.'],
        ['(b) Explains with MR (price) greater than MC', 1, 'It compares the extra revenue with the extra cost: a complete reason.'],
        ['(c) $5 × 200 = $1,000, with the work shown', 0, 'The number is right, but the question said Show your work. This rubric gives the point only with the work: $5 × 200 = $1,000.']] },
    { u: 4, t: '4.3', title: 'An unregulated monopoly',
      q: 'A monopoly that is not regulated is maximizing profit.<br>(a) Identify the rule it uses to choose its quantity.<br>(b) Is its quantity greater than, less than, or equal to the allocatively efficient quantity?<br>(c) Explain why there is deadweight loss.',
      a: '(a) It makes the quantity where price equals marginal cost.<br>(b) Less than.<br>(c) It makes fewer units than society wants. Some units that buyers value more than they cost to make are never made.',
      pts: [
        ['(a) MR = MC', 0, 'P = MC is the rule for allocative EFFICIENCY, not for profit. Every profit-maximizing firm uses MR = MC.'],
        ['(b) Less than', 1, 'A monopoly restricts output below the efficient quantity.'],
        ['(c) Units valued above their cost are not made', 1, 'This is the meaning of deadweight loss: trades worth making that never happen.']] },
    { u: 5, t: '5.2', title: 'The bakery hires',
      q: 'A bakery hires in a perfectly competitive labor market at $15 an hour. Bread sells for $3 a loaf. The 4th worker would add 6 loaves an hour.<br>(a) Calculate the 4th worker’s marginal revenue product (MRP). Show your work.<br>(b) Should the bakery hire the 4th worker?<br>(c) Explain your answer to (b).',
      a: '(a) MRP = MP × P = 6 × $3 = $18 an hour.<br>(b) Yes.<br>(c) (left blank)',
      pts: [
        ['(a) 6 × $3 = $18, with the work shown', 1, 'Formula, numbers, and answer.'],
        ['(b) Yes', 1, 'MRP ($18) is above the wage ($15), so yes.'],
        ['(c) The worker’s MRP ($18) is more than the wage ($15), so hiring adds to profit', 0, 'Blank answers earn nothing. Even a short “because MRP $18 > wage $15” would have earned it.']] },
    { u: 6, t: '6.1', title: 'Bees and apple orchards',
      q: 'Bees from a honey farm pollinate nearby apple orchards for free.<br>(a) Identify the type of externality.<br>(b) Is the market quantity of honey greater than, less than, or equal to the socially optimal quantity?<br>(c) Identify one government policy that would move the market toward the socially optimal quantity.',
      a: '(a) A positive externality.<br>(b) Greater than, because the farm makes a lot of honey.<br>(c) A per-unit subsidy for honey farmers.',
      pts: [
        ['(a) Positive externality', 1, 'Neighbors get a benefit they do not pay for.'],
        ['(b) Less than', 0, 'With a positive externality, the market makes TOO LITTLE, because the farm ignores the benefit to the orchards.'],
        ['(c) A per-unit subsidy (or another policy that raises output)', 1, 'A subsidy lowers the farm’s cost, so it makes more honey, closer to the optimal amount.']] },
    { u: 2, t: '2.8', title: 'A rent ceiling',
      q: 'A city sets a price ceiling on apartment rent below the equilibrium rent.<br>(a) Draw a correctly labeled graph of the apartment market showing the ceiling.<br>(b) Identify the quantity of apartments that will be rented.<br>(c) Explain why there is a shortage.',
      a: '(a) [Drawing: axes “Price” and “Quantity,” with D and S labeled. A flat line labeled “Ceiling” is drawn ABOVE the equilibrium price.]<br>(b) The quantity demanded.<br>(c) At the lower rent, more people want apartments than landlords will rent out, so quantity demanded is more than quantity supplied.',
      pts: [
        ['(a) The ceiling is drawn BELOW equilibrium, with the graph labeled', 0, 'The labels are fine, but the prompt says the ceiling is below equilibrium. A ceiling drawn above equilibrium does nothing.'],
        ['(b) The quantity supplied (the smaller amount)', 0, 'Only as many apartments are rented as landlords offer: the quantity SUPPLIED. Renters want more, but they cannot rent what is not offered.'],
        ['(c) Quantity demanded is greater than quantity supplied at the lower price', 1, 'This explains the shortage correctly.']] }
  ];
})();
