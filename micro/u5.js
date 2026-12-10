/* AP Microeconomics, Unit 5: Factor Markets (asl.cool/micro). Our own questions. */
MI.U[5] = (function () {
  /* Table A: perfectly competitive firm, product price $10 */
  var TA = '<table class="dt"><tr><th>Workers</th><th>Total product</th></tr>' +
    '<tr><td>0</td><td>0</td></tr><tr><td>1</td><td>10</td></tr><tr><td>2</td><td>18</td></tr>' +
    '<tr><td>3</td><td>24</td></tr><tr><td>4</td><td>28</td></tr><tr><td>5</td><td>30</td></tr>' +
    '<tr><td>6</td><td>31</td></tr></table>';
  var PA = 'A firm sells its product in a perfectly competitive market for <b>$10</b> each and hires workers in a perfectly competitive labor market.<br>' + TA;

  /* Table B: a firm that is a monopoly seller (price falls as it sells more) */
  var TB = '<table class="dt"><tr><th>Workers</th><th>Total product</th><th>Price of the product</th></tr>' +
    '<tr><td>0</td><td>0</td><td>-</td></tr><tr><td>1</td><td>5</td><td>$20</td></tr>' +
    '<tr><td>2</td><td>9</td><td>$18</td></tr><tr><td>3</td><td>12</td><td>$16</td></tr>' +
    '<tr><td>4</td><td>14</td><td>$15</td></tr><tr><td>5</td><td>15</td><td>$14</td></tr></table>';
  var PB = 'A firm is the only seller of its product, so it must lower its price to sell more. It hires workers in a perfectly competitive labor market.<br>' + TB;

  /* Table M: a monopsony */
  var TM = '<table class="dt"><tr><th>Workers</th><th>Wage needed to hire this many</th><th>MRP</th></tr>' +
    '<tr><td>1</td><td>$6</td><td>$30</td></tr><tr><td>2</td><td>$8</td><td>$26</td></tr>' +
    '<tr><td>3</td><td>$10</td><td>$22</td></tr><tr><td>4</td><td>$12</td><td>$18</td></tr>' +
    '<tr><td>5</td><td>$14</td><td>$14</td></tr><tr><td>6</td><td>$16</td><td>$10</td></tr></table>';
  var PM = 'A clinic is the only employer of nurses in a small town (a monopsony). It must pay every nurse the same wage. The wage column is the labor supply curve.<br>' + TM;

  /* Table C: two inputs */
  var TC = '<table class="dt"><tr><th>Units of the input</th><th>MP of labor</th><th>MP of capital</th></tr>' +
    '<tr><td>1</td><td>10</td><td>12</td></tr><tr><td>2</td><td>8</td><td>9</td></tr>' +
    '<tr><td>3</td><td>6</td><td>6</td></tr><tr><td>4</td><td>4</td><td>3</td></tr>' +
    '<tr><td>5</td><td>2</td><td>1</td></tr></table>';
  var PC = 'A firm sells its output in a perfectly competitive market for <b>$2</b> each. It hires labor at <b>$8</b> per unit and rents capital at <b>$12</b> per unit, both in perfectly competitive markets. The marginal product of each input does not depend on how much of the other input is used.<br>' + TC;

  /* Table D: perfectly competitive firm, product price $3 */
  var TD = '<table class="dt"><tr><th>Workers</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>' +
    '<tr><td>Marginal product</td><td>10</td><td>8</td><td>6</td><td>4</td><td>3</td><td>2</td></tr></table>';
  var PD = 'A bakery sells loaves in a perfectly competitive market for <b>$3</b> each and hires in a perfectly competitive labor market.<br>' + TD;

  return {
    notes: [
      { h: '5.1 Introduction to Factor Markets', b: [
        'Factor markets are where firms <b>buy</b> (hire) the factors of production: labor, capital, land, and entrepreneurship. Households are the sellers here.',
        '<b>Derived demand:</b> firms want workers only because people want the product the workers make. More demand for pizza → more demand for pizza cooks.',
        '<b>Marginal product (MP):</b> the extra output from one more worker. It falls as you add workers (diminishing marginal returns).',
        '<b>Marginal revenue product (MRP):</b> the extra <i>revenue</i> from one more worker.<br>In general: <b>MRP = MP × MR</b>.<br>If the firm sells in a perfectly competitive product market, MR = P, so <b>MRP = MP × P</b>.',
        'If the firm is a monopoly seller, it must lower its price to sell more, so MR &lt; P and its MRP is lower than MP × P. Easiest way: MRP = change in total revenue ÷ change in workers.',
        '<b>Marginal resource cost (MRC)</b>, also called marginal factor cost (MFC): the extra cost of hiring one more worker = change in total labor cost ÷ change in workers.',
        'The firm’s <b>MRP curve is its demand curve for labor</b>. It slopes down because MP falls (and, for a monopoly seller, MR falls too).'
      ] },
      { h: '5.2 Changes in Factor Demand and Factor Supply', b: [
        'A change in the <b>wage</b> moves you <b>along</b> the labor demand curve (change in quantity demanded). It does not shift it.',
        '<b>Labor demand (MRP) shifts right</b> when: the product price rises (or demand for the product rises), workers become more productive (training, better tools), or the price of a <b>complement</b> in production falls (cheaper machines that workers run).',
        '<b>Substitutes in production:</b> if robots that replace workers get cheaper, firms switch to robots, so labor demand <b>decreases</b> (AP assumes the substitution effect wins).',
        '<b>Labor supply shifts right</b> with: population growth or immigration, more people wanting to work, better working conditions or benefits (nonwage factors), lower wages in other jobs these workers could do, or easier entry (fewer licensing rules).',
        '<b>Labor supply shifts left</b> with: tougher licensing or training requirements, more dangerous or unpleasant work, or higher wages in similar jobs elsewhere.',
        'After a shift, read the new market wage and quantity where the new curves cross, just like supply and demand for goods.'
      ], g: 'labor-shift' },
      { h: '5.3 Profit-Maximizing Behavior in Perfectly Competitive Factor Markets', b: [
        'In a perfectly competitive labor market, the firm is a <b>wage taker</b>. The market sets the wage where market supply meets market demand.',
        'The firm can hire as many workers as it wants at that wage, so the labor supply to the firm is <b>horizontal at the market wage</b>, and <b>MRC = wage</b>.',
        '<b>Hiring rule:</b> hire until <b>MRP = MRC</b>. For a wage taker that is <b>MRP = W</b>. In a table, keep hiring as long as the worker’s MRP is at least the wage; stop before a worker whose MRP is below the wage.',
        '<b>Side-by-side graphs:</b> left = the market (upward S, downward D, market wage W and quantity). Right = one firm (horizontal line at W labeled S = MRC, downward MRP = D; firm hires where they cross).',
        'If the market wage falls (for example, market supply increases), the firm’s horizontal line drops and it hires <b>more</b> workers.',
        '<b>Least-cost rule</b> (producing any output at the lowest cost): <b>MP<sub>L</sub>/P<sub>L</sub> = MP<sub>K</sub>/P<sub>K</sub></b>. If MP<sub>L</sub>/P<sub>L</sub> is bigger, labor gives more output per dollar: use more labor and less capital.',
        '<b>Profit-maximizing combination:</b> <b>MRP<sub>L</sub>/P<sub>L</sub> = MRP<sub>K</sub>/P<sub>K</sub> = 1</b> (that is, MRP<sub>L</sub> = P<sub>L</sub> and MRP<sub>K</sub> = P<sub>K</sub>). If a ratio is above 1, hire more of that input.',
        'The profit-maximizing combination is always a least-cost combination, but a least-cost combination is not always profit-maximizing.'
      ], g: 'labor-pc' },
      { h: '5.4 Monopsonistic Markets', b: [
        'A <b>monopsony</b> is a market with a <b>single buyer</b> of a factor, like the one big employer in a small town.',
        'The monopsonist faces the <b>upward-sloping market labor supply curve</b>. To hire one more worker it must raise the wage for <b>everyone</b>, so <b>MRC is above the supply curve</b>.',
        '<b>Rule:</b> hire where <b>MRP = MRC</b>, then go <b>down to the supply curve</b> to find the wage it pays.',
        'Compared with a competitive labor market (where MRP meets supply), a monopsony hires <b>fewer workers</b> and pays a <b>lower wage</b>. The wage is below the MRP of the last worker, and there is deadweight loss.',
        '<b>Minimum wage in monopsony:</b> a minimum wage set between the monopsony wage and the competitive wage makes MRC flat (= the minimum wage) up to the supply curve. It can <b>raise both the wage and employment</b>. Set at the competitive wage, it gives the competitive outcome.',
        'Contrast: in a <b>perfectly competitive</b> labor market, a minimum wage above equilibrium <b>lowers</b> employment and causes a surplus of labor (unemployment).'
      ], g: 'monopsony' },
      { h: 'How to read a hiring table', b: [
        '1. Find MP: change in total product for each extra worker.',
        '2. Find MRP: MP × P (competitive seller), or change in total revenue (monopoly seller).',
        '3. Find MRC: the wage (wage taker), or change in total labor cost (monopsony: total labor cost = wage × workers).',
        '4. Hire the last worker whose MRP ≥ MRC. Do not hire a worker whose MRP is below MRC.',
        '5. Wage paid: the market wage (wage taker) or the supply-curve wage at that quantity (monopsony).'
      ], g: 'min-wage' }
    ],

    traps: [
      ['Mixing up MP and MRP', 'MP is extra <i>output</i> (units). MRP is extra <i>revenue</i> (dollars). Compare MRP, not MP, with the wage.'],
      ['Using P instead of MR for a monopoly seller', 'MRP = MP × P only when the firm sells in a perfectly competitive market. A monopoly seller uses MR (or the change in total revenue), so its MRP is smaller.'],
      ['Thinking MRC always equals the wage', 'MRC = wage only for a wage taker. A monopsonist must raise everyone’s wage to hire one more, so its MRC is above the wage.'],
      ['Reading the monopsony wage off MRC or MRP', 'The monopsonist chooses the quantity where MRP = MRC, then pays the wage on the <b>supply curve</b> at that quantity, which is lower.'],
      ['Calling a wage change a shift', 'A change in the wage is a movement along the labor demand (MRP) curve. Only things like product price, productivity, and other input prices shift it.'],
      ['Stopping one worker too early (or too late)', 'Hire every worker whose MRP is at least the wage. If MRP = wage exactly, AP counts that worker as hired. Stop before the first worker whose MRP is below the wage.'],
      ['Least-cost is not the same as profit-maximizing', 'MP<sub>L</sub>/P<sub>L</sub> = MP<sub>K</sub>/P<sub>K</sub> only means the output is made as cheaply as possible. Profit is maximized only when MRP<sub>L</sub>/P<sub>L</sub> = MRP<sub>K</sub>/P<sub>K</sub> = 1.'],
      ['Saying a minimum wage always cuts jobs', 'That is true in a perfectly competitive labor market. In a monopsony, a minimum wage between the monopsony wage and the competitive wage raises employment.']
    ],

    cards: [
      ['Factor market', 'A market where firms buy (hire) resources: labor, capital, land, and entrepreneurship.'],
      ['Derived demand', 'The demand for a factor comes from the demand for the product it helps make.'],
      ['Marginal product (MP)', 'The extra output from hiring one more unit of a factor.'],
      ['Marginal revenue product (MRP)', 'The extra revenue from hiring one more unit of a factor. MRP = MP × MR.'],
      ['MRP for a perfectly competitive seller', 'MRP = MP × P, because MR = P.'],
      ['Why is a monopoly seller’s MRP lower than MP × P?', 'It must cut its price to sell the extra output, so MR &lt; P.'],
      ['Marginal resource cost (MRC) or marginal factor cost (MFC)', 'The extra cost of hiring one more unit of a factor: change in total cost of the factor ÷ change in quantity.'],
      ['The firm’s labor demand curve', 'Its MRP curve.'],
      ['Profit-maximizing hiring rule', 'Hire where MRP = MRC.'],
      ['Wage taker', 'A firm in a perfectly competitive labor market: it can hire all it wants at the market wage.'],
      ['Labor supply curve facing a wage taker', 'Horizontal at the market wage; it is also the firm’s MRC.'],
      ['MRC for a wage taker', 'Equal to the market wage.'],
      ['What shifts labor demand?', 'Product price or demand for the product, worker productivity, and prices of other inputs (substitutes and complements in production).'],
      ['Price of the product rises: labor demand?', 'Increases (MRP shifts right).'],
      ['Price of a complement input (machines workers run) falls', 'Labor demand increases.'],
      ['Price of a substitute input (robots that replace workers) falls', 'Labor demand decreases.'],
      ['What shifts labor supply?', 'Population and immigration, preferences for work vs. leisure, nonwage job features, wages in other jobs, and licensing or training rules.'],
      ['Wage rises: what happens on the labor demand graph?', 'A movement up along the demand curve: quantity of labor demanded falls. No shift.'],
      ['Least-cost rule', 'MP<sub>L</sub>/P<sub>L</sub> = MP<sub>K</sub>/P<sub>K</sub>.'],
      ['MP<sub>L</sub>/P<sub>L</sub> &gt; MP<sub>K</sub>/P<sub>K</sub>: what should the firm do?', 'Use more labor and less capital.'],
      ['Profit-maximizing combination of inputs', 'MRP<sub>L</sub>/P<sub>L</sub> = MRP<sub>K</sub>/P<sub>K</sub> = 1.'],
      ['Monopsony', 'A market with only one buyer of a factor, like the only employer in town.'],
      ['Monopsony: where is MRC?', 'Above the labor supply curve, because the higher wage goes to all workers.'],
      ['Monopsony: how many workers and what wage?', 'Hire where MRP = MRC; pay the wage on the supply curve at that quantity.'],
      ['Monopsony vs. competitive labor market', 'Monopsony hires fewer workers at a lower wage.'],
      ['Minimum wage in a monopsony', 'If set between the monopsony wage and the competitive wage, it raises both the wage and employment.'],
      ['Minimum wage in a perfectly competitive labor market', 'If set above equilibrium, employment falls and there is a surplus of labor (unemployment).'],
      ['Total labor cost', 'Wage × number of workers (everyone gets the same wage).']
    ],

    q: [
      { t: '5.1', lvl: 1, q: 'What does “derived demand” mean for labor?',
        c: ['The demand for workers comes from the demand for the goods and services they produce', 'The demand for workers comes from the supply of workers', 'Workers decide how many jobs there will be', 'Firms hire workers based only on the wage, not on the product'],
        w: ['Right: firms want workers because consumers want what the workers make.', 'Supply and demand are separate; demand for labor does not come from labor supply.', 'Firms, not workers, demand labor.', 'The product matters a lot: if no one buys the product, no one hires the workers.'] },
      { t: '5.1', lvl: 1, q: 'Marginal revenue product (MRP) is the',
        c: ['extra revenue from hiring one more worker', 'extra output from hiring one more worker', 'extra cost of hiring one more worker', 'total revenue divided by the number of workers'],
        w: ['Right: MRP is measured in dollars of revenue.', 'That is marginal product (MP), measured in units.', 'That is marginal resource cost (MRC).', 'That is an average, not a marginal, number.'] },
      { t: '5.1', lvl: 1, q: PA + 'What is the marginal product of the 3rd worker?',
        c: ['6 units', '24 units', '8 units', '$60'],
        w: ['Right: 24 − 18 = 6.', '24 is total product with 3 workers, not the extra output.', '8 is the marginal product of the 2nd worker (18 − 10).', '$60 is the 3rd worker’s MRP (6 × $10), not the MP.'] },
      { t: '5.1', lvl: 1, q: PA + 'What is the marginal revenue product of the 4th worker?',
        c: ['$40', '$280', '$70', '$4'],
        w: ['Right: MP = 28 − 24 = 4 units, and 4 × $10 = $40.', '$280 is total revenue with 4 workers (28 × $10).', '$70 is the average product (28 ÷ 4 = 7) times $10, not the marginal.', '4 is the MP in units; multiply by the $10 price to get MRP.'] },
      { t: '5.3', lvl: 1, q: PA + 'If the market wage is $40, how many workers will the firm hire to maximize profit?',
        c: ['4', '3', '5', '6'],
        w: ['Right: MRPs are $100, $80, $60, $40, $20, $10. The 4th worker’s MRP ($40) equals the wage, so hire 4.', 'The 4th worker still covers the wage ($40 = $40), so stopping at 3 is too early.', 'The 5th worker adds only $20 but costs $40, so profit falls.', 'Hiring until MP is small ignores the wage; workers 5 and 6 cost more than they bring in.'] },
      { t: '5.3', lvl: 1, q: PA + 'If the market wage is $25, how many workers will the firm hire?',
        c: ['4', '5', '3', '2'],
        w: ['Right: the 4th worker’s MRP is $40 ≥ $25, but the 5th worker’s MRP is $20 &lt; $25.', 'The 5th worker brings in $20 and costs $25, so hiring her loses $5.', 'The 4th worker adds $40 of revenue for a $25 cost, so stopping at 3 leaves profit on the table.', 'Workers 3 and 4 both have MRP above $25.'] },
      { t: '5.2', lvl: 2, q: PA + 'The wage is $30. Then the price of the product rises from $10 to $15. How does the profit-maximizing number of workers change?',
        c: ['From 4 to 5', 'It stays at 4', 'From 4 to 6', 'From 3 to 4'],
        w: ['Right: at $10, MRP5 = $20 &lt; $30, so hire 4. At $15, MRPs are $150, $120, $90, $60, $30, $15, so MRP5 = $30 = W: hire 5.', 'A higher product price raises MRP (derived demand), so the firm hires more.', 'At $15 the 6th worker’s MRP is only $15, below the $30 wage.', 'At $10 and a $30 wage the firm already hires 4 (MRP4 = $40 ≥ $30).'] },
      { t: '5.1', lvl: 1, q: 'For a firm selling in a perfectly competitive product market, why does MRP fall as it hires more workers?',
        c: ['Marginal product falls because of diminishing marginal returns', 'The firm must lower its price to sell more output', 'The wage rises as the firm hires more', 'Fixed costs rise as the firm hires more'],
        w: ['Right: the price stays the same, so MRP = MP × P falls only because MP falls.', 'A perfectly competitive seller is a price taker: it sells all it wants at the same price.', 'The wage is a cost; it does not change MRP, which is about revenue.', 'Fixed costs do not change with hiring, and they are not part of MRP.'] },
      { t: '5.1', lvl: 2, q: PB + 'What is the marginal revenue product of the 3rd worker?',
        c: ['$30', '$48', '$192', '$16'],
        w: ['Right: total revenue goes from 9 × $18 = $162 to 12 × $16 = $192, so MRP = $192 − $162 = $30.', '$48 is MP × P (3 × $16). That ignores the lower price on the first 9 units, so it is too high for a monopoly seller.', '$192 is total revenue with 3 workers, not the change.', '$16 is the price, not the extra revenue.'] },
      { t: '5.3', lvl: 2, q: PB + 'If the wage is $25, how many workers will the firm hire?',
        c: ['3', '4', '2', '5'],
        w: ['Right: total revenue is $0, $100, $162, $192, $210, $210, so MRPs are $100, $62, $30, $18, $0. The 3rd worker’s $30 covers $25; the 4th worker’s $18 does not.', 'The 4th worker adds only $18 of revenue but costs $25.', 'The 3rd worker adds $30 for a $25 wage, so stopping at 2 is too early.', 'The 5th worker adds $0 of revenue.'] },
      { t: '5.1', lvl: 2, q: 'Two firms have the same marginal product for every worker and charge the same price today. Firm X sells in a perfectly competitive market; Firm Y is a monopoly seller. Compared with Firm X, Firm Y’s MRP curve is',
        c: ['lower, because Firm Y’s marginal revenue is less than its price', 'higher, because a monopoly earns more profit', 'the same, because MP and today’s price are the same', 'perfectly horizontal, because Firm Y sets its own price'],
        w: ['Right: MRP = MP × MR, and for a monopoly seller MR &lt; P, so each worker adds less revenue.', 'Profit level does not decide MRP; MR does, and the monopolist’s MR is lower.', 'MRP uses MR, not P. Only for the competitive firm are they equal.', 'MRP still slopes down because MP falls (and MR falls too).'] },
      { t: '5.4', lvl: 1, q: PM + 'What is the marginal resource cost (MRC) of the 3rd nurse?',
        c: ['$14', '$10', '$30', '$2'],
        w: ['Right: total labor cost goes from 2 × $8 = $16 to 3 × $10 = $30, so MRC = $14.', '$10 is the wage, but hiring the 3rd nurse also raises the first two nurses’ pay by $2 each.', '$30 is the total labor cost of 3 nurses.', '$2 is only the raise per nurse; you must add the new nurse’s $10 too.'] },
      { t: '5.4', lvl: 2, q: PM + 'To maximize profit, how many nurses does the clinic hire, and what wage does it pay?',
        c: ['4 nurses at $12', '4 nurses at $18', '5 nurses at $14', '3 nurses at $10'],
        w: ['Right: total labor costs are $6, $16, $30, $48, $70, $96, so MRCs are $6, $10, $14, $18, $22, $26. MRP = MRC = $18 at 4 nurses, and the supply column says 4 nurses work for $12.', '$18 is the MRC (and MRP) of the 4th nurse; the clinic only has to pay the supply-curve wage, $12.', '5 nurses at $14 is the competitive outcome (MRP = supply). For the monopsonist, the 5th nurse’s MRC ($22) is above her MRP ($14).', 'The 4th nurse’s MRP ($18) still covers her MRC ($18), so stopping at 3 is too early.'] },
      { t: '5.4', lvl: 1, q: PM + 'If this labor market were perfectly competitive instead, how many nurses would be hired, and at what wage?',
        c: ['5 nurses at $14', '4 nurses at $12', '6 nurses at $16', '4 nurses at $18'],
        w: ['Right: in a competitive market, hiring goes to where MRP (demand) meets supply: MRP = wage = $14 at 5 nurses.', 'That is the monopsony outcome, which has fewer workers and a lower wage.', 'The 6th nurse’s MRP ($10) is below the $16 wage needed.', 'At 4 nurses the supply wage is $12, not $18; $18 is the MRP there.'] },
      { t: '5.4', lvl: 2, q: PM + 'The town sets a minimum wage of $14. How many nurses does the clinic now hire?',
        c: ['5, more than before', '3, fewer than before', '4, the same as before', '6, more than before'],
        w: ['Right: with a $14 floor, the cost of each nurse up to 5 is just $14 (MRC = $14). MRP ≥ $14 through the 5th nurse, so it hires 5, up from 4.', 'In a monopsony, a minimum wage up to the competitive wage does not cut jobs; it removes the reason to hold hiring down.', 'The minimum wage flattens MRC, so the 5th nurse (MRP $14) is now worth hiring.', 'The 6th nurse needs $16, and her MRP is only $10.'] },
      { t: '5.4', lvl: 1, q: 'Why is a monopsonist’s marginal resource cost curve above the labor supply curve?',
        c: ['To hire one more worker it must raise the wage for all of its workers', 'It must pay a minimum wage', 'Its workers become less productive', 'It sells its product in a monopoly market'],
        w: ['Right: the extra cost is the new worker’s wage plus the raise for everyone already hired.', 'MRC is above supply even with no minimum wage.', 'Productivity affects MRP (demand), not MRC.', 'The product market affects MRP, not the cost of hiring.'] },
      { t: '5.4', lvl: 1, q: 'Compared with a perfectly competitive labor market with the same supply and MRP, a monopsony',
        c: ['hires fewer workers and pays a lower wage', 'hires fewer workers and pays a higher wage', 'hires more workers and pays a lower wage', 'hires the same number of workers and pays a lower wage'],
        w: ['Right: hiring where MRP = MRC gives a smaller quantity, and the wage comes from the supply curve at that smaller quantity.', 'Fewer workers on an upward supply curve means a lower wage, not a higher one.', 'The monopsonist holds hiring down to keep the wage low.', 'Quantity is lower too, because MRC rises faster than the wage.'] },
      { t: '5.4', lvl: 2, q: 'On a monopsony graph, the profit-maximizing monopsonist finds its wage by',
        c: ['going from the quantity where MRP = MRC down to the labor supply curve', 'reading the MRC curve where MRP = MRC', 'finding where MRC crosses the labor supply curve', 'finding where MRP crosses the labor supply curve'],
        w: ['Right: quantity from MRP = MRC, wage from the supply curve at that quantity.', 'That height is the MRC (= MRP), which is above the wage the firm actually pays.', 'MRC starts at the supply curve and rises above it; that point is not the hiring choice.', 'That is the competitive outcome, not the monopsony outcome.'] },
      { t: '5.4', lvl: 1, q: 'Which is the best example of a monopsony?',
        c: ['A mining company that is the only employer in a remote town', 'A wheat farmer selling in a national market', 'A fast-food restaurant hiring in a big city', 'A drug company that holds the only patent on a medicine'],
        w: ['Right: one buyer of labor in the market is a monopsony.', 'That farmer is a price taker in a product market.', 'A big city has many employers, so the labor market is close to competitive.', 'That is a monopoly: a single <i>seller</i> of a product.'] },
      { t: '5.4', lvl: 1, q: 'In a perfectly competitive labor market, a minimum wage set above the equilibrium wage will',
        c: ['decrease employment and create a surplus of labor', 'increase employment and create a shortage of labor', 'have no effect on employment', 'increase both the wage and employment'],
        w: ['Right: firms hire fewer workers (move up the demand curve) while more people want to work, so there is unemployment.', 'A price floor above equilibrium causes a surplus, not a shortage.', 'A binding floor (above equilibrium) does change employment.', 'That can happen in a monopsony, not in a perfectly competitive labor market.'], g: 'min-wage' },
      { t: '5.3', lvl: 1, q: 'A firm hiring in a perfectly competitive labor market faces a labor supply curve that is',
        c: ['horizontal at the market wage', 'upward sloping', 'vertical at the number of workers it hires', 'the same as its MRP curve'],
        w: ['Right: it is a wage taker and can hire all it wants at the market wage.', 'The market supply curve slopes up, but one small firm faces a flat line.', 'A vertical line would mean a fixed number of workers at any wage.', 'MRP is the firm’s demand for labor, not supply.'], g: 'labor-pc' },
      { t: '5.3', lvl: 1, q: 'The market wage is $15 and the labor market is perfectly competitive. A firm’s marginal resource cost of hiring one more worker is',
        c: ['$15', 'more than $15', 'less than $15', 'impossible to tell without the MRP'],
        w: ['Right: a wage taker pays the same wage to each new worker without raising anyone else’s pay, so MRC = W.', 'MRC is above the wage only for a monopsonist.', 'The firm must pay at least the market wage for every worker.', 'MRC depends on cost, not on MRP.'] },
      { t: '5.3', lvl: 2, q: 'The market supply of farm workers increases because of immigration. For one farm in this perfectly competitive labor market, what happens?',
        c: ['The wage falls and the farm hires more workers', 'The wage falls and the farm hires the same number of workers', 'The wage rises and the farm hires fewer workers', 'The wage falls and the farm hires fewer workers'],
        w: ['Right: market supply shifts right, the market wage falls, the farm’s horizontal MRC line drops, and it slides down its MRP curve to hire more.', 'At a lower wage, more workers have MRP ≥ W, so the farm hires more.', 'More supply lowers the wage.', 'A lower wage makes extra workers worth hiring, not fewer.'], g: 'labor-pc' },
      { t: '5.3', lvl: 1, q: 'A firm hires in a perfectly competitive labor market at a wage of $15. The last worker it hired has an MRP of $18. To maximize profit, the firm should',
        c: ['hire more workers until MRP falls to $15', 'fire workers until MRP rises to $18', 'keep the same number of workers', 'raise the wage to $18'],
        w: ['Right: that worker adds $3 more than she costs, so more workers add profit until MRP = W.', 'Firing workers would give up profitable workers.', 'MRP &gt; W means profit can still go up.', 'A wage taker cannot gain by paying more than the market wage.'] },
      { t: '5.3', lvl: 1, q: 'Every profit-maximizing firm, in any labor market, hires labor up to the point where',
        c: ['MRP = MRC', 'MRP = the wage', 'MP = the wage', 'MRP is as large as possible'],
        w: ['Right: MRP = MRC is the general rule (MRC = wage only for a wage taker).', 'That works only when MRC = wage. A monopsonist pays a wage below MRP.', 'MP is in units and the wage is in dollars; they cannot be compared.', 'The highest MRP is the first worker. Stopping there gives up profit from other workers.'] },
      { t: '5.2', lvl: 1, q: 'Demand for pizza rises across the country. What happens in the market for pizza cooks?',
        c: ['Demand for pizza cooks increases', 'Supply of pizza cooks increases', 'Demand for pizza cooks decreases', 'Nothing, because the cooks’ wage has not changed'],
        w: ['Right: derived demand. The pizza price rises, so each cook’s MRP rises and labor demand shifts right.', 'Pizza demand changes what firms want (demand), not how many people want to be cooks (supply).', 'More pizza demand means more cooks are needed, not fewer.', 'The wage changes as a result; the cause is the shift in demand.'] },
      { t: '5.2', lvl: 1, q: 'A new training program makes warehouse workers more productive. What happens to the demand for warehouse workers?',
        c: ['It increases, because MP and MRP rise', 'It decreases, because fewer workers are needed', 'It does not change; only the wage changes', 'Supply increases instead'],
        w: ['Right: higher MP raises MRP = MP × P, shifting labor demand right.', 'AP treats higher productivity as raising MRP, which increases labor demand.', 'Productivity is a shifter of labor demand.', 'Training changes how much each worker adds (demand), not how many people want the job.'] },
      { t: '5.2', lvl: 2, q: 'Delivery drivers use vans to do their jobs, so vans and drivers are complements in production. The price of vans falls. What happens to the demand for drivers?',
        c: ['It increases', 'It decreases', 'It does not change', 'Supply of drivers decreases'],
        w: ['Right: cheaper vans mean firms use more vans, and each van needs a driver, so demand for drivers rises.', 'That would be true for a substitute input, not a complement.', 'A change in the price of a related input shifts labor demand.', 'The van price affects firms (demand), not workers’ willingness to drive (supply).'] },
      { t: '5.2', lvl: 2, q: 'Self-checkout machines can do the same work as cashiers (substitutes in production). The price of these machines falls. Assume the substitution effect is larger than the output effect. Demand for cashiers',
        c: ['decreases', 'increases', 'does not change', 'becomes perfectly elastic'],
        w: ['Right: firms swap cashiers for cheaper machines, shifting cashier demand left.', 'Demand for labor rises when a <i>complement</i> input gets cheaper, not a substitute.', 'A change in the price of a substitute input shifts labor demand.', 'Nothing here makes demand perfectly elastic.'] },
      { t: '5.2', lvl: 1, q: 'Which of these shifts the <b>supply</b> of labor in a market (not the demand)?',
        c: ['An increase in immigration of workers', 'An increase in the price of the product workers make', 'Better tools that raise worker productivity', 'An increase in the wage in this market'],
        w: ['Right: more people available to work shifts labor supply right.', 'Product price changes labor demand (MRP).', 'Productivity changes labor demand (MRP).', 'A change in this market’s wage is a movement along the curves, not a shift.'] },
      { t: '5.2', lvl: 1, q: 'The wage in a labor market rises. On the labor demand curve this is shown as',
        c: ['a movement along the demand curve to a smaller quantity of labor demanded', 'a shift of the demand curve to the left', 'a shift of the demand curve to the right', 'a movement along the demand curve to a larger quantity of labor demanded'],
        w: ['Right: the wage is the price of labor, so a change in it moves along the curve.', 'Only non-wage factors shift labor demand.', 'Only non-wage factors shift labor demand, and a higher wage lowers quantity demanded.', 'Demand slopes down: a higher wage means fewer workers demanded.'] },
      { t: '5.2', lvl: 1, q: 'A state adds a requirement that hair stylists complete an extra 500 hours of training. In the market for hair stylists, what happens to the wage and the number of stylists employed?',
        c: ['The wage rises and employment falls', 'The wage falls and employment rises', 'The wage rises and employment rises', 'The wage falls and employment falls'],
        w: ['Right: harder entry shifts labor supply left, raising the wage and lowering the quantity.', 'That is an increase in supply.', 'That is an increase in demand.', 'That is a decrease in demand.'] },
      { t: '5.2', lvl: 2, q: 'Wages for medical lab technicians rise a lot. Many chemistry lab workers could do that job instead. In the market for chemistry lab workers,',
        c: ['supply decreases, so the wage rises and employment falls', 'demand increases, so the wage and employment rise', 'supply increases, so the wage falls and employment rises', 'nothing changes, because it is a different market'],
        w: ['Right: better pay in a similar job pulls workers away, shifting supply left in this market.', 'Chemistry firms’ MRP did not change, so demand does not shift.', 'Workers leave this market; they do not join it.', 'Wages in other jobs workers could do are a labor supply shifter.'] },
      { t: '5.2', lvl: 1, q: 'A job becomes more dangerous, but the wage offered at first stays the same. What happens to the labor supply for this job?',
        c: ['It decreases, because nonwage conditions got worse', 'It increases, because people want a challenge', 'It does not change, because the wage did not change', 'Labor demand increases instead'],
        w: ['Right: worse working conditions make fewer people willing to work at each wage.', 'AP treats worse conditions as reducing supply.', 'Nonwage features of a job shift labor supply.', 'Danger affects workers’ willingness to work (supply), not the firm’s MRP.'] },
      { t: '5.2', lvl: 1, q: 'The price of the corn that farm workers harvest falls. Demand for these farm workers',
        c: ['decreases, because MRP falls', 'increases, because labor is cheaper', 'does not change, because MP is the same', 'decreases, because MP falls'],
        w: ['Right: MRP = MP × P, so a lower P lowers MRP and shifts demand left.', 'A lower product price makes workers less valuable, not cheaper.', 'MP is the same, but MRP depends on price too.', 'MP did not change; P did.'] },
      { t: '5.1', lvl: 1, q: 'A firm’s demand curve for labor is its',
        c: ['marginal revenue product curve', 'marginal product curve', 'marginal resource cost curve', 'total product curve'],
        w: ['Right: at each wage, the firm hires until MRP = W, so the MRP curve shows the quantity demanded at each wage.', 'MP is in units of output, not dollars, so it cannot be a demand curve against the wage.', 'MRC is the cost side (supply facing the firm).', 'Total product shows output, not the dollar value of workers.'] },
      { t: '5.1', lvl: 1, q: 'A worker adds 6 shirts per hour. Shirts sell for $5 each in a perfectly competitive market. The worker’s MRP per hour is',
        c: ['$30', '$11', '$6', '$5'],
        w: ['Right: MRP = MP × P = 6 × $5 = $30.', 'MRP multiplies MP by price; it does not add them.', '6 is the MP in shirts, not in dollars.', '$5 is the price of one shirt.'] },
      { t: '5.3', lvl: 2, q: PD + 'If the wage is $12, how many workers does the bakery hire?',
        c: ['4', '3', '5', '6'],
        w: ['Right: MRPs are $30, $24, $18, $12, $9, $6. The 4th worker’s MRP ($12) equals the wage; the 5th worker’s ($9) is below it.', 'The 4th worker covers her $12 wage, so stopping at 3 is too early.', 'The 5th worker adds only $9 but costs $12.', 'Workers 5 and 6 each lose money for the bakery.'] },
      { t: '5.3', lvl: 1, q: PD + 'The wage falls from $12 to $8. How many workers does the bakery hire now?',
        c: ['5', '4', '6', '7'],
        w: ['Right: MRP5 = 3 × $3 = $9 ≥ $8, but MRP6 = 2 × $3 = $6 &lt; $8.', 'At $8 the 5th worker ($9 MRP) adds profit, so hiring rises.', 'The 6th worker’s MRP is $6, below the $8 wage.', 'The table only goes to 6, and the 6th is already not worth hiring.'] },
      { t: '5.3', lvl: 2, q: PD + 'The wage stays at $12, but the price of a loaf rises from $3 to $4. How many workers does the bakery hire now?',
        c: ['5', '4', '6', '3'],
        w: ['Right: new MRPs are $40, $32, $24, $16, $12, $8. The 5th worker’s MRP ($12) equals the wage.', 'A higher product price raises MRP, so the bakery hires more than before.', 'The 6th worker’s MRP is $8, below $12.', 'Hiring goes up, not down, when the product price rises.'] },
      { t: '5.3', lvl: 2, q: 'A firm sells in a perfectly competitive product market for $4 per unit and hires in a perfectly competitive labor market at $20 per worker. At the profit-maximizing level of hiring, the marginal product of the last worker is',
        c: ['5 units', '80 units', '16 units', '24 units'],
        w: ['Right: hire where MRP = W, so MP × $4 = $20 and MP = 5.', '80 comes from multiplying $20 × $4; you need to divide.', '16 comes from subtracting $4 from $20.', '24 comes from adding $20 and $4.'] },
      { t: '5.3', lvl: 1, q: 'The least-cost rule for using labor (L) and capital (K) says a firm produces its output at the lowest cost when',
        c: ['MP<sub>L</sub>/P<sub>L</sub> = MP<sub>K</sub>/P<sub>K</sub>', 'MP<sub>L</sub> = MP<sub>K</sub>', 'P<sub>L</sub> = P<sub>K</sub>', 'MRP<sub>L</sub> = MRP<sub>K</sub>'],
        w: ['Right: the last dollar spent on each input buys the same extra output.', 'Equal MPs ignore that one input may cost much more than the other.', 'Input prices are set by the market; the firm adjusts how much it uses.', 'Equal MRPs also ignore the different prices of the inputs.'] },
      { t: '5.3', lvl: 2, q: 'A firm’s last worker has MP<sub>L</sub> = 20 units and earns $5. Its last machine has MP<sub>K</sub> = 60 units and rents for $20. To produce the same output at a lower cost, the firm should',
        c: ['use more labor and less capital', 'use more capital and less labor', 'keep the same mix; it is already least-cost', 'use less of both inputs'],
        w: ['Right: labor gives 20/5 = 4 units per dollar; capital gives 60/20 = 3 units per dollar. Labor is the better deal.', 'Capital has a bigger MP, but per dollar it gives less (3 vs. 4).', '4 ≠ 3, so the mix is not least-cost.', 'Using less of both would lower output; the goal is the same output for less money.'] },
      { t: '5.3', lvl: 2, q: 'A firm hires in perfectly competitive input markets. Its MP<sub>L</sub> = 30 with a wage of $15, and its MP<sub>K</sub> = 40 with a rental price of $20. Which statement is true?',
        c: ['The firm is using the least-cost combination, but we cannot tell whether it is maximizing profit', 'The firm is maximizing profit', 'The firm should use more labor and less capital', 'The firm should use more capital and less labor'],
        w: ['Right: 30/15 = 2 and 40/20 = 2, so cost is minimized. Profit-max also needs MRP/P = 1 for each input, and we do not know the product price.', 'Profit-max needs MRP<sub>L</sub>/P<sub>L</sub> = MRP<sub>K</sub>/P<sub>K</sub> = 1; we have no MRP information.', 'Each input gives 2 units per dollar, so switching does not lower cost.', 'Each input gives 2 units per dollar, so switching does not lower cost.'] },
      { t: '5.3', lvl: 2, q: PC + 'Which combination of inputs is the profit-maximizing combination?',
        c: ['4 labor and 3 capital', '3 labor and 2 capital', '5 labor and 4 capital', '2 labor and 1 capital'],
        w: ['Right: MRP<sub>L</sub> = MP × $2 = $20, $16, $12, $8, $4, so MRP<sub>L</sub> = $8 = P<sub>L</sub> at 4 labor. MRP<sub>K</sub> = $24, $18, $12, $6, $2, so MRP<sub>K</sub> = $12 = P<sub>K</sub> at 3 capital. Both ratios = 1.', 'This is least-cost (6/8 = 9/12 = 0.75), but MRP/P = 12/8 = 1.5 for labor and 18/12 = 1.5 for capital, so the firm should hire more of both.', 'The 5th unit of labor has MRP $4 &lt; $8, and the 4th unit of capital has MRP $6 &lt; $12.', 'Least-cost (1 = 1), but both ratios are above 1 (16/8 = 2, 24/12 = 2): hire more.'] },
      { t: '5.3', lvl: 2, q: PC + 'Which combination satisfies the least-cost rule?',
        c: ['3 labor and 2 capital', '3 labor and 3 capital', '2 labor and 2 capital', '4 labor and 2 capital'],
        w: ['Right: MP<sub>L</sub>/P<sub>L</sub> = 6/8 = 0.75 and MP<sub>K</sub>/P<sub>K</sub> = 9/12 = 0.75.', '6/8 = 0.75 but 6/12 = 0.5, so labor is the better deal here.', '8/8 = 1 but 9/12 = 0.75, so these are not equal.', '4/8 = 0.5 but 9/12 = 0.75, so these are not equal.'] },
      { t: '5.3', lvl: 2, q: PC + 'The firm is using 3 labor and 2 capital. Which is true?',
        c: ['It is producing at least cost, but it should hire more of both inputs to maximize profit', 'It is maximizing profit', 'It should hire less labor and more capital', 'It should hire fewer of both inputs'],
        w: ['Right: 6/8 = 9/12 = 0.75 (least-cost), but MRP<sub>L</sub>/P<sub>L</sub> = 12/8 = 1.5 and MRP<sub>K</sub>/P<sub>K</sub> = 18/12 = 1.5. Both are above 1, so more of each adds profit.', 'Profit-max needs both ratios = 1, but they are 1.5.', 'The per-dollar MPs are already equal, so switching does not lower cost.', 'Each input brings in more revenue than it costs, so cutting back lowers profit.'] },
      { t: '5.3', lvl: 1, q: 'A firm is using the least-cost combination of labor and capital. Then the wage rises and nothing else changes. To minimize cost, the firm will',
        c: ['use less labor and more capital', 'use more labor and less capital', 'keep the same combination', 'use more of both inputs'],
        w: ['Right: MP<sub>L</sub>/W falls below MP<sub>K</sub>/r, so capital is now the better deal per dollar.', 'Labor just became more expensive; the firm moves away from it.', 'The ratios are no longer equal, so the mix changes.', 'A higher input price does not make the firm use more of everything.'] },
      { t: '5.3', lvl: 1, q: 'A firm hires in perfectly competitive input markets. Right now MRP<sub>L</sub>/P<sub>L</sub> = 1.5 and MRP<sub>K</sub>/P<sub>K</sub> = 1. To maximize profit, the firm should',
        c: ['hire more labor', 'hire less labor', 'rent more capital', 'make no changes'],
        w: ['Right: the last worker brings in $1.50 for every $1 she costs, so more labor adds profit until the ratio falls to 1.', 'Cutting labor gives up workers whose MRP is above their wage.', 'Capital is already at MRP<sub>K</sub> = P<sub>K</sub>, so more capital would not add profit.', 'Profit-max needs both ratios = 1; labor’s is 1.5.'] },
      { t: '5.4', lvl: 2, q: 'A monopsonist pays $10 per hour to 9 workers. To hire a 10th worker it must pay $11 per hour to all 10. What is the marginal resource cost of the 10th worker?',
        c: ['$20', '$11', '$110', '$1'],
        w: ['Right: total labor cost goes from 9 × $10 = $90 to 10 × $11 = $110, so MRC = $20.', '$11 is the new wage, but the other 9 workers each get a $1 raise too.', '$110 is the total labor cost, not the change.', '$1 is only the raise for each worker; add the new worker’s $11 and the $9 of raises.'] }
    ],

    frq: [
      { title: 'Apple pickers: side-by-side labor graphs',
        setup: 'The market for apple pickers is perfectly competitive. Sunny Hill Orchard hires pickers in this market and sells apples in a perfectly competitive market for <b>$3 per bushel</b>. The market wage is <b>$15 per hour</b>.<br>' +
          '<table class="dt"><tr><th>Pickers</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>' +
          '<tr><td>Marginal product (bushels per hour)</td><td>8</td><td>7</td><td>5</td><td>3</td><td>2</td></tr></table>',
        g: 'labor-pc',
        parts: [
          { q: '(a) Draw correctly labeled side-by-side graphs for the labor market for apple pickers and for Sunny Hill Orchard. Label the market wage W<sub>M</sub> and market quantity Q<sub>M</sub>, and the number of pickers the orchard hires, Q<sub>F</sub>.',
            a: '<b>Market graph (left):</b> axes “Wage” (vertical) and “Quantity of labor” (horizontal). A downward-sloping D and an upward-sloping S cross at W<sub>M</sub> and Q<sub>M</sub>.<br><b>Orchard graph (right):</b> axes “Wage” and “Quantity of labor.” A horizontal line at W<sub>M</sub>, extended from the market graph, labeled S = MRC. A downward-sloping MRP (= D) curve. Q<sub>F</sub> is where MRP crosses the horizontal line.',
            pts: '1 point: correct market graph with W<sub>M</sub> and Q<sub>M</sub>. 1 point: horizontal firm supply/MRC at the market wage with Q<sub>F</sub> where MRP = MRC.' },
          { q: '(b) Calculate the marginal revenue product of the 3rd picker. Show your work.',
            a: 'MRP = MP × P = 5 × $3 = <b>$15</b>.',
            pts: '1 point: $15 with work shown.' },
          { q: '(c) How many pickers will the orchard hire to maximize profit? Explain using marginal analysis.',
            a: '<b>3 pickers.</b> MRPs are $24, $21, $15, $9, $6. The orchard hires as long as MRP ≥ MRC ($15). The 3rd picker’s MRP equals $15; the 4th picker would add only $9 of revenue but cost $15.',
            pts: '1 point: 3 pickers. 1 point: explains MRP = MRC (wage), or that the 4th picker’s MRP is less than the wage.' },
          { q: '(d) Many new workers move into the area, increasing the supply of apple pickers. On your graphs, show the effect on the market wage and on the number of pickers the orchard hires.',
            a: 'Market: S shifts right; the new wage W<sub>2</sub> is lower and Q<sub>M</sub> rises. Orchard: the horizontal S = MRC line moves down to W<sub>2</sub>, and the orchard hires <b>more</b> pickers, where MRP meets the lower line.',
            pts: '1 point: market wage falls. 1 point: the orchard hires more pickers.' },
          { q: '(e) Explain why the orchard’s marginal resource cost equals the wage.',
            a: 'The orchard is a wage taker in a perfectly competitive labor market. It can hire one more picker at the market wage without raising the pay of the pickers it already has, so each extra picker adds exactly the wage to total cost.',
            pts: '1 point: wage taker / no need to raise everyone’s wage to hire one more.' }
        ] },
      { title: 'The only employer in town: monopsony',
        setup: 'Ridge Mine is the only employer in a small mountain town, so it is a monopsonist in the labor market. It must pay all miners the same wage. The table shows the wage it must pay to hire each number of miners and each miner’s marginal revenue product.<br>' +
          '<table class="dt"><tr><th>Miners</th><th>Wage</th><th>MRP</th></tr>' +
          '<tr><td>1</td><td>$6</td><td>$30</td></tr><tr><td>2</td><td>$8</td><td>$26</td></tr>' +
          '<tr><td>3</td><td>$10</td><td>$22</td></tr><tr><td>4</td><td>$12</td><td>$18</td></tr>' +
          '<tr><td>5</td><td>$14</td><td>$14</td></tr><tr><td>6</td><td>$16</td><td>$10</td></tr></table>',
        g: 'monopsony',
        parts: [
          { q: '(a) Calculate the marginal resource cost of the 4th miner. Show your work.',
            a: 'Total labor cost with 3 miners = 3 × $10 = $30. With 4 miners = 4 × $12 = $48. MRC = $48 − $30 = <b>$18</b>.',
            pts: '1 point: $18 with work shown.' },
          { q: '(b) How many miners does Ridge Mine hire to maximize profit, and what wage does it pay?',
            a: 'MRCs are $6, $10, $14, $18, $22, $26. MRP = MRC = $18 at <b>4 miners</b>. The wage is read from the supply (wage) column at 4 miners: <b>$12</b>.',
            pts: '1 point: 4 miners. 1 point: $12 wage.' },
          { q: '(c) Draw a correctly labeled graph of the monopsony labor market. Show the labor supply curve, MRC, and MRP. Label the quantity hired L<sub>M</sub> and the wage paid W<sub>M</sub>.',
            a: 'Axes: “Wage” (vertical), “Quantity of labor” (horizontal). An upward-sloping supply curve S. An MRC curve that starts at the same point on the vertical axis and rises more steeply, above S. A downward-sloping MRP (= D) curve. L<sub>M</sub> is where MRP crosses MRC. W<sub>M</sub> is found by going straight down from that crossing to S, then across to the wage axis.',
            pts: '1 point: MRC above S and MRP downward. 1 point: L<sub>M</sub> at MRP = MRC and W<sub>M</sub> on the supply curve.' },
          { q: '(d) If this labor market were perfectly competitive, how many miners would be hired and at what wage? Compare with your answer to (b).',
            a: 'Competitive outcome: MRP = supply wage at <b>5 miners and $14</b>. The monopsony hires fewer miners (4 vs. 5) and pays a lower wage ($12 vs. $14).',
            pts: '1 point: 5 miners at $14, with the comparison.' },
          { q: '(e) The town sets a minimum wage of $14. Will employment at Ridge Mine increase, decrease, or stay the same? Explain.',
            a: '<b>Increase</b>, from 4 to 5. With a $14 minimum, the mine can hire up to 5 miners at $14 each without raising anyone’s pay, so MRC = $14 for those miners. It hires while MRP ≥ $14: the 5th miner’s MRP is $14, so it hires 5. (The 6th miner would need $16 and has an MRP of only $10.)',
            pts: '1 point: increase. 1 point: explains that the minimum wage makes MRC = $14, so the 5th miner’s MRP ($14) now covers MRC.' }
        ] },
      { title: 'Labor and capital: least-cost and profit-maximizing',
        setup: 'Bright Lamp Co. sells lamps in a perfectly competitive market for <b>$2</b> each. It hires labor for <b>$8</b> per unit and rents capital for <b>$12</b> per unit, both in perfectly competitive markets. The marginal product of each input does not depend on how much of the other input is used.<br>' + TC,
        parts: [
          { q: '(a) Calculate the marginal revenue product of the 3rd unit of labor.',
            a: 'MRP = MP × P = 6 × $2 = <b>$12</b>.',
            pts: '1 point: $12.' },
          { q: '(b) The firm is using 2 units of labor and 2 units of capital. Is it producing its output at the lowest possible cost? Explain using numbers.',
            a: '<b>No.</b> MP<sub>L</sub>/P<sub>L</sub> = 8/$8 = 1 unit per dollar, but MP<sub>K</sub>/P<sub>K</sub> = 9/$12 = 0.75 units per dollar. The ratios are not equal. Labor gives more output per dollar, so the firm should use more labor and less capital.',
            pts: '1 point: no, with both ratios compared. 1 point: more labor, less capital.' },
          { q: '(c) Identify the profit-maximizing quantities of labor and capital. Explain.',
            a: '<b>4 units of labor and 3 units of capital.</b> MRP<sub>L</sub> = $20, $16, $12, $8, $4, and MRP<sub>K</sub> = $24, $18, $12, $6, $2. At 4 labor, MRP<sub>L</sub> = $8 = P<sub>L</sub>; at 3 capital, MRP<sub>K</sub> = $12 = P<sub>K</sub>. So MRP<sub>L</sub>/P<sub>L</sub> = MRP<sub>K</sub>/P<sub>K</sub> = 1.',
            pts: '1 point: 4 labor and 3 capital. 1 point: MRP/P = 1 for both (or MRP = input price for both).' },
          { q: '(d) The price of labor rises to $12, and nothing else changes. How many units of labor will the firm now hire to maximize profit?',
            a: '<b>3 units.</b> The 3rd unit of labor has MRP $12 = the new price of labor; the 4th unit’s MRP ($8) is now below $12.',
            pts: '1 point: 3 units.' },
          { q: '(e) Is the profit-maximizing combination you found in (c) also a least-cost combination? Explain.',
            a: '<b>Yes.</b> At 4 labor and 3 capital, MP<sub>L</sub>/P<sub>L</sub> = 4/$8 = 0.5 and MP<sub>K</sub>/P<sub>K</sub> = 6/$12 = 0.5, which are equal. (Any profit-maximizing combination is least-cost, but not every least-cost combination maximizes profit.)',
            pts: '1 point: yes, with the equal ratios (0.5 = 0.5).' }
        ] }
    ]
  };
})();
