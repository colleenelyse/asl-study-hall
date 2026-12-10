/* asl.cool/micro: more AP-level questions (2026-12-10) for the topics that had only 1 or 2, plus exporting countries (2.9).
   Appended to each unit's q list at load, so saved question keys ("unit:index") stay matched. Our own questions. */
(function () {
  var Q = function (t, q, c, w, g) { var o = { t: t, lvl: 2, q: q, c: c, w: w }; if (g) o.g = g; return o; };
  var NEW = {
    1: [
      Q('1.1', 'Ravi quits a job that pays $40,000 a year to go to school full-time. Tuition and books cost $15,000 a year. His rent and food cost $10,000 a year whether he works or goes to school. What is the yearly opportunity cost of going to school?',
        ['$55,000', '$65,000', '$15,000', '$40,000'],
        ['Right. He gives up $40,000 of pay and spends $15,000 on tuition and books. Rent and food are paid either way, so they are not part of the cost of choosing school.', 'Rent and food cost $10,000 whether or not he goes to school, so they are not a cost of the choice.', 'This leaves out the $40,000 of pay he gives up: the biggest part of the opportunity cost.', 'This leaves out the $15,000 he spends on tuition and books.']),
      Q('1.1', 'Which of these is NOT capital as a factor of production?',
        ['$50,000 sitting in a company’s bank account', 'A delivery van a bakery uses', 'The building a factory makes shoes in', 'A drill a dentist uses'],
        ['Right. Money (financial capital) is not a factor of production by itself. Capital means human-made tools, machines, and buildings used to make other goods.', 'The van is a human-made tool used to provide a service, so it is capital.', 'A factory building is capital.', 'The drill is a tool used to produce dental care, so it is capital.']),
      Q('1.1', 'Lena can spend Saturday working at a café for $80, babysitting for $60, or going to a concert. She already paid $40 for a concert ticket, and it cannot be refunded. She chooses the concert. What is her opportunity cost?',
        ['$80: the café pay, her next-best choice', '$140: both jobs', '$40: the ticket price', '$120: the café pay plus the ticket'],
        ['Right. Opportunity cost is the value of the single next-best choice given up, which is the $80 café job. The $40 ticket is a sunk cost: she paid it no matter what she does now.', 'She could only have done one job, so she gives up only the best one.', 'The ticket was paid before the choice and cannot be refunded: a sunk cost, not the cost of choosing the concert.', 'The ticket is sunk, so it does not count. Only the next-best choice counts.'])
    ],
    2: [
      Q('2.2', 'Wages for bicycle factory workers rise. At the same time, a new robot cuts the time it takes to build each bicycle. What happens to the supply of bicycles?',
        ['It can’t be determined without knowing which change is bigger', 'It increases', 'It decreases', 'It stays exactly the same'],
        ['Right. Higher wages decrease supply (shift left), and better technology increases supply (shift right). The two effects pull in opposite directions, so the overall change depends on their sizes.', 'Better technology alone would increase supply, but the higher wages pull the other way.', 'Higher wages alone would decrease supply, but the robot pulls the other way.', 'They could exactly cancel, but nothing tells us that. We can’t say for sure.']),
      Q('2.2', 'The government pays solar panel makers $20 for each panel they produce. In the market for solar panels,',
        ['supply increases: the supply curve shifts right (down by $20)', 'demand increases', 'quantity supplied rises, but the supply curve does not shift', 'supply decreases'],
        ['Right. A per-unit subsidy lowers each producer’s cost, so sellers will offer more at every price: supply shifts right (down by the subsidy).', 'The subsidy goes to producers, so it changes supply, not demand.', 'The subsidy changes producers’ costs, which shifts the whole supply curve. Only a change in the good’s own price moves along the curve.', 'A per-unit TAX would decrease supply. A subsidy does the opposite.']),
      Q('2.2', 'Which event causes a movement ALONG the supply curve for gasoline, not a shift of it?',
        ['Demand for gasoline rises, which pushes up its price', 'Refineries get a faster way to turn oil into gasoline', 'The price of crude oil, the main input, rises', 'Several new refineries open'],
        ['Right. When the price of gasoline itself changes, sellers move along their supply curve to a new quantity supplied.', 'Better technology shifts supply to the right.', 'A higher input price shifts supply to the left.', 'More sellers shift supply to the right.'])
    ],
    3: [
      Q('3.4', 'Sam’s bakery earns $150,000 in revenue. He pays $100,000 for ingredients, rent, and wages. Sam could earn $45,000 a year at another job, and the savings he put into the bakery could earn him $5,000 a year in interest. What is Sam’s economic profit?',
        ['$0: he earns a normal profit', '$50,000', '$5,000', '−$45,000'],
        ['Right. Economic profit = $150,000 − $100,000 (explicit) − $45,000 − $5,000 (implicit) = $0. He earns exactly what he could earn elsewhere: a normal profit.', '$50,000 is accounting profit (revenue minus explicit costs only).', 'This subtracts the $45,000 of lost pay but forgets the $5,000 of lost interest.', 'This subtracts the lost pay from zero instead of from accounting profit.']),
      Q('3.4', 'A firm has a positive accounting profit but an economic loss. Which must be true?',
        ['Its implicit costs are larger than its accounting profit', 'Its explicit costs are larger than its revenue', 'It must shut down right away', 'It has no implicit costs'],
        ['Right. Economic profit = accounting profit − implicit costs. It can be negative only if implicit costs are bigger than accounting profit.', 'If explicit costs were larger than revenue, accounting profit would be negative, not positive.', 'An economic loss does not mean shutting down now. In the short run a firm keeps producing as long as price covers AVC.', 'With no implicit costs, economic profit would equal the positive accounting profit.']),
      Q('3.4', 'In long-run equilibrium in perfect competition, firms earn zero economic profit. This means the owners',
        ['earn exactly what they could earn in their next-best use of their time and money', 'earn no money at all', 'will leave the industry soon', 'have zero accounting profit'],
        ['Right. Zero economic profit is a normal profit: revenue covers all explicit AND implicit costs, so owners earn just enough to stay.', 'Owners still earn an accounting profit that covers what they gave up.', 'With zero economic profit, no one has a reason to leave or to enter.', 'Accounting profit is positive. It equals the implicit costs.'])
    ],
    4: [
      Q('4.1', 'Which is true of a monopoly, an oligopoly firm, AND a monopolistically competitive firm?',
        ['Each faces a downward-sloping demand curve, so its marginal revenue is less than its price', 'Each is protected by high barriers to entry', 'Each sells a product identical to its rivals’ products', 'Each earns an economic profit in the long run'],
        ['Right. All imperfectly competitive firms must lower their price to sell more, so MR is below price (P > MR).', 'Monopolistic competition has easy entry.', 'Identical products describe perfect competition (and some oligopolies), not all three.', 'Monopolistically competitive firms earn zero economic profit in the long run.']),
      Q('4.1', 'Compared with a perfectly competitive industry with the same costs, an imperfectly competitive firm that produces where MR = MC usually',
        ['produces less and charges a higher price, so P > MC', 'produces more and charges a lower price', 'produces the same amount but charges more', 'charges a price equal to marginal cost'],
        ['Right. Because MR is below demand, the firm stops at a smaller quantity and charges the higher price on the demand curve. P > MC means it is not allocatively efficient.', 'The firm restricts output to keep its price up.', 'Since MR is below price, MR = MC happens at a smaller quantity.', 'Only perfectly competitive firms produce where P = MC.']),
      Q('4.1', 'Which barrier to entry comes from economies of scale?',
        ['One firm’s average cost keeps falling across all of market demand, so a small new firm could not match its costs', 'A drug company holds a patent', 'A city gives only one company a license to collect trash', 'One company owns the only source of a key mineral'],
        ['Right. When average cost keeps falling as output grows, a big existing firm has much lower costs than any newcomer: this is how a natural monopoly forms.', 'A patent is a legal barrier, not economies of scale.', 'A government license is a legal barrier.', 'Owning a key resource is a barrier from control of resources.'])
    ],
    5: [
      Q('5.1', 'The demand for carpenters increases when',
        ['people want to build more new houses', 'carpenters’ wages fall', 'more people train to become carpenters', 'carpenters become less productive'],
        ['Right. The demand for labor is derived from the demand for what the workers make. More demand for houses means more demand for carpenters.', 'A lower wage moves along the demand curve for carpenters; it does not shift it.', 'More trained carpenters increase the SUPPLY of carpenters.', 'Lower productivity lowers MRP, which DECREASES the demand for carpenters.']),
      Q('5.1', 'A shirt maker sells in a perfectly competitive market at $10 a shirt. Hiring a 4th worker raises output from 30 to 36 shirts a day. What is the 4th worker’s marginal revenue product?',
        ['$60', '$360', '$6', '$36'],
        ['Right. MRP = MP × P = (36 − 30) × $10 = 6 × $10 = $60.', '$360 is total revenue with 4 workers, not the 4th worker’s added revenue.', '6 is the marginal product in shirts; multiply by the $10 price.', '36 is total output, not the change in output.']),
      Q('5.1', 'A firm hires workers in a perfectly competitive labor market. Why is its MRP curve also its demand curve for labor?',
        ['At any wage, it hires every worker whose MRP is at least that wage, so the MRP curve shows how many workers it will hire', 'Because every worker’s MRP equals the wage', 'Because workers offer more hours when MRP rises', 'Because MRP rises as more workers are hired'],
        ['Right. The firm hires up to where MRP = wage. Read the MRP curve at each wage, and you get the number of workers demanded.', 'Only the LAST worker hired has MRP equal to the wage. Earlier workers add more.', 'That describes labor supply, not the firm’s demand.', 'MRP falls as more workers are hired, because of diminishing marginal returns.'])
    ],
    6: [
      Q('6.1', 'In a market with no externalities, demand is P = 20 − Q and supply is P = 4 + Q. If the government limits output to 6 units, what is the deadweight loss?',
        ['$4', '$8', '$2', '$16'],
        ['Right. Equilibrium: 20 − Q = 4 + Q, so Q = 8. At Q = 6, demand is $14 and supply is $10. DWL = ½ × (8 − 6) × ($14 − $10) = ½ × 2 × 4 = $4.', 'This forgets the ½ in the triangle formula.', 'This halves twice. DWL = ½ × base (2 units) × height ($4) = $4.', 'This doubles 2 × 4 instead of halving it. DWL is a triangle: ½ × 2 × 4 = $4.']),
      Q('6.1', 'In a market with no externalities, the government sets a binding price ceiling. Compared with the free-market equilibrium, total surplus',
        ['falls, because fewer units are traded than the efficient quantity', 'rises, because buyers pay a lower price', 'stays the same, because surplus only moves from sellers to buyers', 'rises, because sellers make more'],
        ['Right. A binding ceiling cuts the quantity supplied, so some trades worth making do not happen: that lost surplus is deadweight loss.', 'Some buyers gain, but trades are lost, so total surplus falls.', 'Part of the change is a transfer, but the lost trades are a true loss (DWL).', 'At a lower price, sellers make LESS.']),
      Q('6.1', 'A market is allocatively efficient when',
        ['the marginal social benefit of the last unit equals its marginal social cost', 'firms produce at the lowest point of their ATC', 'total revenue is as large as possible', 'consumer surplus is as large as possible'],
        ['Right. At MSB = MSC, every unit worth more to society than it costs is made, and no unit that costs more than it is worth is made. Total surplus is as large as possible.', 'That is productive efficiency, a different idea.', 'Maximizing revenue is not the same as maximizing society’s total surplus.', 'Efficiency maximizes TOTAL surplus (consumer + producer), not consumer surplus alone.']),
      Q('6.3', 'Three neighbors value a new streetlight at $30, $25, and $20. It costs $60 to put up. Which is true?',
        ['It is worth building (total benefit $75 > $60), but the market may not provide it, because each neighbor may hope the others pay', 'It is not worth building, because no single neighbor values it at $60', 'It is worth building only if one neighbor pays the whole $60', 'It is not worth building, because each neighbor’s share would be more than $20'],
        ['Right. A streetlight is nonrival, so add everyone’s benefit: $75 > $60. But it is nonexcludable, so free riders may not pay, and the market underprovides it.', 'For a public good, compare the SUM of benefits ($75) with the cost.', 'Who pays does not change whether the light is worth building.', 'The test for a public good is total benefit vs. total cost: $75 > $60.']),
      Q('6.3', 'A lake that anyone can fish in is being overfished. This is an example of',
        ['the tragedy of the commons: a rival, nonexcludable resource gets overused', 'the free-rider problem with a public good', 'a positive externality', 'a club good being underused'],
        ['Right. Fish are rival (each catch leaves fewer) but nonexcludable (no one is kept out), so each person takes too much.', 'Public goods are nonrival. Fish are rival.', 'Overfishing harms others: a negative effect, not a positive one.', 'Club goods are excludable. Anyone can fish this lake.']),
      Q('6.3', 'Which is the best example of a good that is nonrival but excludable (a club good)?',
        ['A movie in a mostly empty theater that charges admission', 'National defense', 'Fish in the open ocean', 'An apple'],
        ['Right. One more viewer does not use up the movie (nonrival), but people without tickets are kept out (excludable).', 'National defense is nonrival AND nonexcludable: a public good.', 'Ocean fish are rival and nonexcludable: a common resource.', 'An apple is rival and excludable: a private good.'])
    ]
  };
  NEW[2].push(
    Q('2.9', 'Before trade, the price of wheat in a country is $5 a bushel. The world price is $7. With free trade, at $7 the country’s farmers grow 80 million bushels, and its buyers buy 30 million. The country',
      ['exports 50 million bushels; its farmers gain and its buyers lose', 'imports 50 million bushels', 'exports 50 million bushels; its buyers gain and its farmers lose', 'exports 80 million bushels'],
      ['Right. The world price is above the home price, so the country sells abroad: exports = Qs − Qd = 80 − 30 = 50 million. The home price rises to $7, which helps farmers and hurts buyers.', 'A world price ABOVE the home price means the country exports, not imports.', 'The home price rises to $7, so buyers lose and farmers gain.', 'Home buyers still buy 30 million, so exports are 80 − 30 = 50 million.'], 'sd-export'),
    Q('2.9', 'A country starts exporting a good because the world price is above its own no-trade price. In that country, total surplus',
      ['rises, because producers gain more than consumers lose', 'falls, because consumers now pay more', 'stays the same, because surplus only moves from consumers to producers', 'rises, because consumer surplus rises'],
      ['Right. Consumers lose some surplus, but producers gain all of that plus a triangle from the extra units sold abroad. Total surplus rises: a gain from trade.', 'Consumers lose, but producers gain even more.', 'Part is a transfer, but the extra exported units add new surplus.', 'Consumer surplus FALLS because the home price rises.'], 'sd-export')
  );
  Object.keys(NEW).forEach(function (u) { if (MI.U[u]) MI.U[u].q = (MI.U[u].q || []).concat(NEW[u]); });
})();
