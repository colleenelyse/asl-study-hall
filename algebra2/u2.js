/* asl.cool/algebra2 — Unit 2: Graphs of Quadratic Functions (2026-12-11). Format: algebra2-materials/FORMAT.md. Generated and checked by a build script; every numeric answer was computed. */
GEO.U[2] = {
  lessons: [
    {
      id: '2.1',
      h: 'Vertex and Intercept Forms',
      goal: 'Read the key features of a parabola from its graph, and write its equation in vertex form and intercept form.',
      f: {
        alt: 'A parabola that opens up. Its lowest point is 1 unit left of the y-axis and 4 units below the x-axis. It crosses the x-axis at −3 and 1 and the y-axis at −3.',
        grid: [-5, 4, -5, 5],
        fn: [{ e: '(x + 1)*(x + 1) - 4', c: 'a' }],
        pt: [
          [-1, -4, 'closed', 'vertex', 'b', 'w'],
          [-3, 0, 'closed', 'x-int', 'b', 'nw'],
          [1, 0, 'closed', 'x-int', 'b', 'ne'],
          [0, -3, 'closed', 'y-int', 'b', 'e']
        ],
        vx: [[-1, 'AOS']]
      },
      b: [
        'The graph of a quadratic is a U-shaped curve called a <b>parabola</b>. It opens <b>up</b> (like a smile) or <b>down</b> (like a frown).',
        'The <b>vertex</b> is the turning point: the lowest point of an up parabola (a <b>minimum</b>) or the highest point of a down parabola (a <b>maximum</b>).',
        {
          t: 'The <b>axis of symmetry (AOS)</b> is the dashed vertical line through the vertex. It splits the parabola into two mirror halves. Write it as <b>x = </b>the vertex\'s x.',
          f: {
            alt: 'A parabola that opens down with its highest point at (1, 4). A dashed vertical line goes through x = 1. The two x-intercepts, (−1, 0) and (3, 0), sit at the same height, one on each side, 2 units from the line.',
            grid: [-3, 5, -3, 6],
            fn: [{ e: '-(x - 1)*(x - 1) + 4', c: 'a' }],
            pt: [
              [-1, 0, 'closed', '(−1, 0)', 'b', 'nw'],
              [3, 0, 'closed', '(3, 0)', 'b', 'ne'],
              [1, 4, 'closed', '(1, 4)', 'c', 'e']
            ],
            vx: [[1, 'x = 1']]
          }
        },
        'The <b>x-intercepts</b> are where the parabola crosses the x-axis (y = 0). There can be 2, 1, or 0 of them. The <b>y-intercept</b> is where it crosses the y-axis (x = 0).',
        '<b>Symmetric points</b> are mirror pairs: same height, same distance from the AOS on opposite sides. On y = x², (−2, 4) and (2, 4) are symmetric points.',
        '<b>Domain</b> (the x-values) of every parabola: all real numbers, (−∞, ∞). <b>Range</b> (the y-values) starts at the vertex\'s <b>y</b>: y ≥ k if it opens up, y ≤ k if it opens down.',
        '<b>Increasing / decreasing</b> use <b>x</b>-values and split at the vertex\'s <b>x</b>. Read left to right: an up parabola goes down (decreasing) until the vertex, then up (increasing).',
        '<b>Vertex form:</b> y = a(x − h)² + k, vertex (h, k). <b>Intercept form:</b> y = a(x − p)(x − q), x-intercepts p and q. Inside the ( ), the sign flips: (x + 2) means −2. If the parabola opens down, a is negative.'
      ],
      tc: [
        'Your teacher lists the key features in the same order every time: vertex, AOS, domain, range, increasing, decreasing, x-intercepts, y-intercept.',
        'She highlights the sign trap: <b>(x + 4)</b> means h = <b>−4</b>. A minus sign in front means <b>"reflection: down"</b> or <b>"facing down!"</b>',
        'Domain and the intervals of increasing and decreasing go with <b>x</b>. Range goes with <b>y</b>.',
        'Symmetric point: start at a point, count the steps to the AOS, then go the same number of steps past it.'
      ],
      dz: 'Type the equation (like y = (x + 2)^2 − 1) in Desmos and click the curve. Desmos shows gray dots at the vertex and intercepts; click them to see their coordinates. If your graph sits right on top of the picture, your equation is right.',
      ex: [
        {
          q: 'Use the graph. Find the vertex, AOS, range, and where it is decreasing.',
          f: {
            alt: 'A parabola that opens down. Its highest point is 1 unit left of the y-axis and 9 units up. It crosses the x-axis at −4 and 2.',
            grid: [-7, 5, -3, 10],
            fn: [{ e: '-(x + 1)*(x + 1) + 9', c: 'a' }],
            pt: [[-4, 0, 'closed', '', 'b', 'ne'], [2, 0, 'closed', '', 'b', 'ne']]
          },
          steps: [
            'The highest point is at x = −1, y = 9. Vertex: (−1, 9).',
            'The AOS is the vertical line through the vertex: x = −1.',
            'It opens down, so the vertex is the top. Range: y ≤ 9, or (−∞, 9].',
            'Read left to right: it goes up until x = −1, then down. Decreasing for x > −1, or (−1, ∞).'
          ],
          a: 'Vertex (−1, 9); AOS x = −1; range y ≤ 9; decreasing for x > −1'
        },
        {
          q: 'Write the graph above in vertex form and in intercept form. (a = −1.)',
          steps: [
            'Vertex form: y = a(x − h)² + k with h = −1, k = 9, a = −1 (it faces down).',
            'x − (−1) = x + 1, so y = −(x + 1)² + 9.',
            'Intercept form: the x-intercepts are −4 and 2, so p = −4 and q = 2.',
            'x − (−4) = x + 4, so y = −(x + 4)(x − 2).'
          ],
          a: 'y = −(x + 1)² + 9 and y = −(x + 4)(x − 2)'
        },
        {
          q: 'The parabola y = (x − 2)² − 3 has y-intercept (0, 1). What point is symmetric to the y-intercept?',
          f: {
            alt: 'A parabola that opens up with its lowest point at (2, −3). A dashed line goes through x = 2. The y-intercept (0, 1) is marked.',
            grid: [-2, 6, -4, 6],
            fn: [{ e: '(x - 2)*(x - 2) - 3', c: 'a' }],
            pt: [[0, 1, 'closed', '(0, 1)', 'b', 'w']],
            vx: [[2, 'AOS x = 2']]
          },
          steps: [
            'The vertex is (2, −3), so the AOS is x = 2.',
            'From x = 0 to the AOS is 2 steps to the right.',
            'Go 2 more steps past the AOS: x = 4. The height stays 1.'
          ],
          a: '(4, 1)'
        }
      ],
      tips: [
        'Up or down? Look at the sign in front: + opens up (min), − opens down (max).',
        'Range: y-values, starting at the vertex\'s y. Increasing/decreasing: x-values, split at the vertex\'s x.'
      ]
    },
    {
      id: '2.2',
      h: 'Sketching Graphs',
      goal: 'Name the form of a quadratic, find its key points, and sketch it with at least 3 labeled points.',
      b: [
        '<table class="dt"><tr><th></th><th>Vertex form<br>y = a(x − h)² + k</th><th>Intercept form<br>y = a(x − p)(x − q)</th></tr><tr><td>What we know</td><td>vertex (h, k)</td><td>x-intercepts (p, 0) and (q, 0)</td></tr><tr><td>What we can find</td><td>y-intercept, symmetric point</td><td>vertex</td></tr></table>',
        'Many books call intercept form <b>factored form</b>. Same thing. The third form, y = ax² + bx + c, is <b>standard form</b> (lessons 2.3 and 2.4).',
        'In every form, <b>a</b> tells the direction: a > 0 opens up, a < 0 opens down ("reflection: down"). A bigger |a| makes it skinnier.',
        {
          t: '<b>Vertex form steps:</b> [1] vertex (h, k). [2] y-intercept: plug in x = 0. [3] symmetric point: mirror the y-intercept across the AOS.',
          f: {
            alt: 'The parabola y = (x − 2)² − 3 with three labeled points: the vertex (2, −3), the y-intercept (0, 1), and the symmetric point (4, 1).',
            grid: [-2, 6, -4, 6],
            fn: [{ e: '(x - 2)*(x - 2) - 3', c: 'a' }],
            pt: [
              [2, -3, 'closed', '[1] (2, −3)', 'c', 'e'],
              [0, 1, 'closed', '[2] (0, 1)', 'b', 'w'],
              [4, 1, 'closed', '[3] (4, 1)', 'b', 'e']
            ],
            vx: [[2, '']]
          }
        },
        {
          t: '<b>Intercept form steps:</b> [1] x-intercept. [2] x-intercept. [3] <b>vertex in the middle</b>: the vertex x is halfway between the intercepts (add them, divide by 2); plug that x in to get the vertex y.',
          f: {
            alt: 'The parabola y = (x + 1)(x − 3) with three labeled points: x-intercepts (−1, 0) and (3, 0), and the vertex (1, −4) halfway between them.',
            grid: [-3, 5, -5, 4],
            fn: [{ e: '(x + 1)*(x - 3)', c: 'a' }],
            pt: [
              [-1, 0, 'closed', '[1] (−1, 0)', 'b', 'nw'],
              [3, 0, 'closed', '[2] (3, 0)', 'b', 'ne'],
              [1, -4, 'closed', '[3] (1, −4)', 'c', 'e']
            ],
            vx: [[1, '']]
          }
        },
        'When you plug in x = 0, do the <b>( )² first</b>, then the number in front. In y = −(x − 3)² + 7: −(0 − 3)² = −(9) = −9, so the y-intercept is −9 + 7 = −2. It is NOT +9.',
        'A sketch should show the direction, the vertex, and at least 3 labeled points. Connect them with a smooth U, not a V.'
      ],
      tc: [
        '"What form is this?" Look at the shape: a squared ( )² plus a number is vertex form; two ( )( ) multiplied is intercept form; x², x, and a number is standard form.',
        'Vertex form: [1] vertex, [2] y-int (plug in 0), [3] symmetric point.',
        'Intercept form: [1] x-int, [2] x-int, [3] <b>"vertex in the middle"</b>.',
        'Your teacher says "Graph and label at least 3 points."'
      ],
      dz: 'Type the equation in Desmos. Click the curve to see the vertex and intercepts as gray dots. Compare them to the 3 points you labeled.',
      ex: [
        {
          q: 'Find 3 points to sketch y = −(x + 1)² + 4.',
          steps: [
            '[1] Vertex: (x + 1) means h = −1, so the vertex is (−1, 4). The minus in front: it faces down.',
            '[2] y-int: plug in 0. −(0 + 1)² + 4 = −(1) + 4 = 3. So (0, 3).',
            '[3] Symmetric point: from x = 0 to the AOS x = −1 is 1 step left. Go 1 more step: x = −2. So (−2, 3).'
          ],
          f: {
            alt: 'The parabola y = −(x + 1)² + 4, opening down, with the vertex (−1, 4), the y-intercept (0, 3), and the symmetric point (−2, 3) labeled.',
            grid: [-5, 3, -3, 6],
            fn: [{ e: '-(x + 1)*(x + 1) + 4', c: 'a' }],
            pt: [
              [-1, 4, 'closed', '(−1, 4)', 'c', 'n'],
              [0, 3, 'closed', '(0, 3)', 'b', 'e'],
              [-2, 3, 'closed', '(−2, 3)', 'b', 'w']
            ],
            vx: [[-1, '']]
          },
          a: 'Vertex (−1, 4), y-int (0, 3), symmetric point (−2, 3)'
        },
        {
          q: 'Find 3 points to sketch y = (x + 2)(x − 4).',
          steps: [
            '[1] x-int: (x + 2) = 0 when x = −2. So (−2, 0).',
            '[2] x-int: (x − 4) = 0 when x = 4. So (4, 0).',
            '[3] Vertex in the middle: (−2 + 4) ÷ 2 = 1.',
            'Plug in 1: (1 + 2)(1 − 4) = (3)(−3) = −9. Vertex (1, −9).'
          ],
          a: 'x-ints (−2, 0) and (4, 0); vertex (1, −9)'
        },
        {
          q: 'Find the vertex of y = −2(x − 1)(x − 5).',
          steps: ['x-intercepts: 1 and 5.', 'Middle: (1 + 5) ÷ 2 = 3.', 'Plug in 3: −2(3 − 1)(3 − 5) = −2(2)(−2) = 8.'],
          a: '(3, 8). It faces down, so 8 is the maximum.'
        }
      ],
      tips: ['Sign flip: (x − 5) gives +5; (x + 5) gives −5.', 'Square first, then multiply by a: −(−3)² = −9.']
    },
    {
      id: '2.3',
      h: 'Converting to Standard Form',
      goal: 'Change vertex form and intercept form into standard form, y = ax² + bx + c.',
      b: [
        '<b>Standard form</b> is y = ax² + bx + c: an x² term, then an x term, then a number. All three forms can describe the same parabola.',
        'Squaring means multiplying by itself: 3² = 3 · 3 = 9. So (x − 4)² = (x − 4)(x − 4). It is NOT x² + 16.',
        '<b>FOIL</b> multiplies two ( ): <b>F</b>irst, <b>O</b>uter, <b>I</b>nner, <b>L</b>ast. Then add the two middle terms (O and I).',
        '<table class="dt"><tr><th>(x + 3)(x − 5)</th><th>x</th><th>−5</th></tr><tr><td><b>x</b></td><td>x²</td><td>−5x</td></tr><tr><td><b>+3</b></td><td>3x</td><td>−15</td></tr></table>A <b>box</b> (area model) does the same work: fill in the 4 boxes, then combine −5x + 3x = −2x. Answer: x² − 2x − 15.',
        'The number in front (a) goes in <b>after</b> you square or FOIL, or into the <b>first</b> ( ) only. Never into both ( ).',
        'A minus sign in front is −1. It changes the sign of EVERY term: −(x² − 2x + 1) = −x² + 2x − 1.',
        'Do not forget the <b>constant at the end</b> (the + k in vertex form). Combine it with the last number.'
      ],
      tc: [
        'Vertex form to standard form: [1] <b>rewrite the ( )² TWICE</b>, [2] distribute the # in front to the first ( ), [3] FOIL!, [4] combine like terms.',
        'Intercept form to standard form: [1] distribute the # in front, [2] FOIL, [3] combine like terms.',
        'Your teacher writes FOIL as a list (F: x · x = x², O: ..., I: ..., L: ...) and brackets the two middle terms. A box works too.',
        'A lone minus becomes −1: −(x − 2)(x − 2) becomes (−1x + 2)(x − 2).'
      ],
      dz: 'Graph your original equation and your standard-form answer in Desmos on two lines. If you did it right, the two graphs land exactly on top of each other (one curve).',
      ex: [
        {
          q: 'Write y = 2(x − 3)² + 1 in standard form.',
          steps: [
            '[1] Rewrite the ( )² twice: y = 2(x − 3)(x − 3) + 1.',
            '[2] Distribute 2 to the first ( ): y = (2x − 6)(x − 3) + 1.',
            '[3] FOIL: F 2x², O −6x, I −6x, L +18. So 2x² − 12x + 18.',
            '[4] Combine like terms with the + 1: 2x² − 12x + 19.'
          ],
          a: 'y = 2x² − 12x + 19'
        },
        {
          q: 'Write y = −(x + 4)(x − 2) in standard form.',
          steps: [
            '[1] Distribute the −1 to the first ( ): (−x − 4)(x − 2).',
            '[2] FOIL: F −x², O +2x, I −4x, L +8.',
            '[3] Combine: 2x − 4x = −2x.'
          ],
          a: 'y = −x² − 2x + 8'
        },
        {
          q: 'Write y = (3x + 1)(x − 2) in standard form.',
          steps: [
            'FOIL: F 3x · x = 3x², O 3x · (−2) = −6x, I 1 · x = x, L 1 · (−2) = −2.',
            'Combine the middle: −6x + x = −5x.'
          ],
          a: 'y = 3x² − 5x − 2'
        }
      ],
      tips: ['Squared? Write it twice.', 'Check: plug in x = 0 to both forms. They must give the same y-intercept.']
    },
    {
      id: '2.4',
      h: 'Sketching Standard Form',
      goal: 'Find the y-intercept, vertex, and symmetric point of y = ax² + bx + c and sketch it.',
      b: [
        'In standard form y = ax² + bx + c, the <b>y-intercept is (0, c)</b>. Plug in x = 0 and everything but c disappears.',
        'The <b>AOS</b> is <b>x = −b/2a</b> (negative b, over 2 times a). This is also the vertex\'s x.',
        'To get the vertex\'s <b>y</b>, plug that x back into the equation. Show every step, and square before you multiply.',
        {
          t: 'Then mirror the y-intercept across the AOS to get the <b>symmetric point</b>. Now you have 3 points to sketch.',
          f: {
            alt: 'The parabola y = x² − 4x + 1 with the y-intercept (0, 1), the vertex (2, −3), and the symmetric point (4, 1) labeled. A dashed line goes through x = 2.',
            grid: [-2, 6, -4, 6],
            fn: [{ e: 'x*x - 4*x + 1', c: 'a' }],
            pt: [
              [0, 1, 'closed', '(0, 1)', 'b', 'w'],
              [2, -3, 'closed', '(2, −3)', 'c', 'e'],
              [4, 1, 'closed', '(4, 1)', 'b', 'e']
            ],
            vx: [[2, 'x = 2']]
          }
        },
        'Watch the sign of b: if b = −6, then −b = −(−6) = 6.',
        'a > 0: opens up, the vertex is a minimum. a < 0: opens down, the vertex is a maximum.',
        'If the vertex is above the x-axis and the parabola opens up (or below and it opens down), it has <b>no x-intercepts</b>.'
      ],
      tc: [
        'Your teacher circles <b>c</b>: that is the y-intercept (0, c).',
        'Vertex: <b>x = −b/2a</b>, written as a fraction, like x = −(−6)/2(1) = 6/2 = 3. Then plug 3 back in for the y with every step: 3² − 6(3) + 3 = 9 − 18 + 3 = −6.',
        'Sketch with 3 labeled points: y-int, vertex, symmetric point.'
      ],
      dz: 'Type y = x^2 − 4x + 1 in Desmos and click the lowest (or highest) point to see the vertex. Click where it crosses the y-axis to check c.',
      ex: [
        {
          q: 'Find the y-intercept, vertex, and symmetric point of y = x² − 6x + 5.',
          steps: [
            'y-int: c = 5, so (0, 5).',
            'x = −b/2a = −(−6)/2(1) = 6/2 = 3.',
            'y: 3² − 6(3) + 5 = 9 − 18 + 5 = −4. Vertex (3, −4).',
            'Symmetric point: from 0 to 3 is 3 steps; 3 more steps is 6. So (6, 5).'
          ],
          a: 'y-int (0, 5); vertex (3, −4); symmetric point (6, 5)'
        },
        {
          q: 'Find the vertex of y = −2x² − 8x + 1. Is it a max or a min?',
          steps: [
            'a = −2, b = −8.',
            'x = −b/2a = −(−8)/2(−2) = 8/(−4) = −2.',
            'y: −2(−2)² − 8(−2) + 1 = −2(4) + 16 + 1 = −8 + 16 + 1 = 9.',
            'a is negative, so it opens down and the vertex is a maximum.'
          ],
          a: 'Vertex (−2, 9), a maximum'
        }
      ],
      tips: ['−b/2a: the "negative" belongs to b, the "2" multiplies a.', 'Plug in carefully: −2(−2)² = −2(4) = −8.']
    },
    {
      id: '2.5',
      h: 'Applications of Quadratics',
      goal: 'Use a quadratic model or its graph to find a starting height, a maximum height, the time it takes, and when an object lands.',
      b: [
        'Something thrown, kicked, or launched follows a parabola. Its height is h(t) = −16t² + bt + c in <b>feet</b>, or h(t) = −4.9t² + bt + c in <b>meters</b>. t is the time in seconds.',
        '<b>x is time</b> (across) and <b>y is height</b> (up). Label the axes Time and Height.',
        {
          t: 'The <b>y-intercept</b> is the <b>starting height</b> (when t = 0). The <b>vertex</b> is the top: its x is <b>when</b> it is highest; its y is <b>how high</b>. The positive <b>x-intercept</b> is when it <b>hits the ground</b>.',
          f: {
            alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
            grid: [-0.5, 8, -20, 220],
            step: [1, 20],
            ax: ['t (seconds)', 'h (feet)'],
            fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
            pt: [
              [0, 96, 'closed', '(0, 96)', 'b', 'e'],
              [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
              [6, 0, 'closed', '(6, 0)', 'b', 'nw']
            ]
          }
        },
        '"Height at 2 seconds" means plug in t = 2. "When is the height 50?" means set h = 50; there are usually TWO answers (once going up, once coming down).',
        'Only times from launch to landing make sense. Ignore a negative x-intercept.',
        'Round the way the question asks: a tenth (one decimal place) or a hundredth (two). Always give units: seconds, feet, meters.',
        'Not every parabola is a ball in the air: a fountain\'s path, a bridge cable, or a store\'s profit can be parabolas too. The vertex is still the maximum (or minimum).'
      ],
      tc: [
        'Your teacher underlines the key phrase and writes what it means under it:',
        '"1 second" → x = 1. "height of 30" → y = 30. "maximum height" → <b>vertex → y</b>. "when ... maximum" → <b>vertex → x</b>. "hits the ground" → <b>x-int</b>.',
        'From a graph: launch height = y-int, max = vertex, lands = x-int.'
      ],
      dz: 'Type h(t) as y = −16x^2 + 64x + 5 in Desmos (use x for t). Click the top for the vertex and where it crosses the x-axis to see when it lands. For "when is it 50 feet high," also type y = 50 and click where the lines cross.',
      ex: [
        {
          q: 'A ball is thrown up from a 5-foot height: h(t) = −16t² + 32t + 5. When is it highest, and how high does it go?',
          steps: [
            '"Maximum height" → vertex → y. "When" → vertex → x.',
            'x = −b/2a = −32/2(−16) = −32/(−32) = 1.',
            'h(1) = −16(1)² + 32(1) + 5 = −16 + 32 + 5 = 21.'
          ],
          a: 'At 1 second, 21 feet high'
        },
        {
          q: 'Use the graph of the rocket. Find the launch height, the maximum height, and when it lands.',
          f: {
            alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
            grid: [-0.5, 8, -20, 220],
            step: [1, 20],
            ax: ['t (seconds)', 'h (feet)'],
            fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
            pt: [
              [0, 96, 'closed', '(0, 96)', 'b', 'e'],
              [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
              [6, 0, 'closed', '(6, 0)', 'b', 'nw']
            ]
          },
          steps: [
            'Launch height = y-int: (0, 96), so 96 feet.',
            'Maximum = vertex: (2.5, 196), so 196 feet, at 2.5 seconds.',
            'Lands = x-int: (6, 0), so at 6 seconds.'
          ],
          a: '96 ft; 196 ft at 2.5 s; lands at 6 s'
        },
        {
          q: 'A volleyball\'s height is h(t) = −4.9t² + 9.8t + 1.5 (meters). Find h(0.4) to the nearest hundredth and say what it means.',
          steps: [
            'Plug in t = 0.4: −4.9(0.4)² + 9.8(0.4) + 1.5.',
            '= −4.9(0.16) + 3.92 + 1.5 = −0.784 + 3.92 + 1.5 = 4.636.',
            'Round to the hundredth: 4.64.'
          ],
          a: 'h(0.4) ≈ 4.64: 0.4 seconds after it is hit, the volleyball is about 4.64 meters high.'
        }
      ],
      tips: [
        '"When" → x (time). "How high" → y (height).',
        'Starting height is NOT the maximum (unless it starts at the top).'
      ]
    }
  ],
  traps: [
    [
      'The sign inside the ( )',
      '(x + 4) means h = −4 (left 4), and (x − 5)(x − 9) has x-intercepts +5 and +9. Flip the sign of the number inside every ( ).'
    ],
    [
      'Forgetting the minus in front',
      'A minus in front means "reflection: down." If the parabola faces down, the equation needs a negative a, like y = −(x − 2)² + 5.'
    ],
    [
      '−(−3)² is NOT +9',
      'Square first, then use the minus in front: −(−3)² = −(9) = −9. This shows up every time you plug in 0 to find a y-intercept.'
    ],
    [
      'Squaring each term',
      '(x − 4)² is NOT x² + 16. Rewrite the ( )² TWICE, (x − 4)(x − 4), and FOIL to get x² − 8x + 16.'
    ],
    [
      'Putting the number in front into both ( )',
      '2(x − 3)(x + 1): the 2 goes into the FIRST ( ) only. Putting it in both multiplies by 4.'
    ],
    [
      'Losing the constant at the end',
      'In y = 2(x + 3)² − 5, the − 5 still has to be combined after you FOIL. Carry it down.'
    ],
    [
      'Mixing up x and y in key features',
      'Domain and increasing/decreasing use x-values. Range and max/min values use y-values. The range starts at the vertex\'s y, not its x.'
    ],
    [
      'Dropping the negative in −b/2a',
      'For y = x² − 6x + 5, x = −(−6)/2(1) = +3. Write −(−6) on paper so you do not lose a sign. Also divide by 2a, not just 2.'
    ],
    [
      'The vertex is not always below the x-axis',
      'Plug in carefully: for y = x² − 6x + 10, the vertex is (3, 1). It opens up from above the x-axis, so it has NO x-intercepts.'
    ],
    [
      '"When" vs. "how high"',
      'In word problems, "when" is the vertex\'s x (time) and "how high" is the vertex\'s y (height). "Hits the ground" is the positive x-intercept, not double the time of the top (unless it starts on the ground).'
    ],
    [
      'Evaluate vs. solve',
      'f(3) means plug in x = 3 and get ONE height. f(x) = 5 means find the x-values where the height is 5, and there are usually TWO.'
    ]
  ],
  cards: [
    ['Parabola', 'The U-shaped graph of a quadratic. It opens up or down.'],
    [
      'Vertex',
      'The turning point (h, k): the lowest point (minimum) or highest point (maximum).',
      {
        alt: 'A parabola that opens up with its vertex (1, −2) marked.',
        grid: [-3, 5, -3, 5],
        fn: [{ e: '(x - 1)*(x - 1) - 2', c: 'a' }],
        pt: [[1, -2, 'closed', 'vertex', 'c', 's']]
      }
    ],
    [
      'Axis of symmetry (AOS)',
      'The vertical line through the vertex: x = h. It splits the parabola into mirror halves.'
    ],
    ['x-intercepts', 'Where the graph crosses the x-axis (y = 0). There can be 2, 1, or 0.'],
    ['y-intercept', 'Where the graph crosses the y-axis (x = 0). Written (0, y).'],
    [
      'Symmetric point',
      'A mirror point across the AOS: same height, same distance on the other side. Mirror of (0, 5) across x = 3 is (6, 5).'
    ],
    ['Domain of a parabola', 'All real numbers, (−∞, ∞). Domain goes with x.'],
    ['Range of a parabola', 'Starts at the vertex\'s y. Opens up: y ≥ k. Opens down: y ≤ k. Range goes with y.'],
    ['Increasing / decreasing', 'Written with x-values, split at the vertex\'s x. Read left to right.'],
    ['Vertex form', 'y = a(x − h)² + k. Vertex (h, k). Example: y = (x + 2)² − 1 has vertex (−2, −1).'],
    [
      'Intercept form (factored form)',
      'y = a(x − p)(x − q). x-intercepts p and q. Example: y = (x − 1)(x + 3) crosses at 1 and −3.'
    ],
    ['Standard form', 'y = ax² + bx + c. Example: y = x² − 4x + 3.'],
    ['What a tells you', 'a > 0: opens up (minimum). a < 0: opens down (maximum), "reflection: down."'],
    ['Vertex form steps', '[1] vertex, [2] y-int (plug in 0), [3] symmetric point.'],
    ['Intercept form steps', '[1] x-int, [2] x-int, [3] vertex in the middle.'],
    [
      'Vertex in the middle',
      'The vertex x is halfway between the x-intercepts: (p + q) ÷ 2. Plug it in for the y.'
    ],
    ['y-intercept of standard form', '(0, c). For y = x² − 4x + 3, it is (0, 3).'],
    ['x = −b/2a', 'The AOS (and vertex x) for y = ax² + bx + c. For y = x² − 6x + 5: x = 6/2 = 3.'],
    ['Squaring a binomial', 'Rewrite the ( )² TWICE: (x + 3)² = (x + 3)(x + 3) = x² + 6x + 9.'],
    ['FOIL', 'First, Outer, Inner, Last. (x + 2)(x − 5): x² − 5x + 2x − 10 = x² − 3x − 10.'],
    [
      'Vertex → standard form',
      '[1] rewrite the ( )² twice, [2] distribute the # in front to the first ( ), [3] FOIL, [4] combine like terms.'
    ],
    ['Intercept → standard form', '[1] distribute the # in front, [2] FOIL, [3] combine like terms.'],
    ['Projectile model', 'h(t) = −16t² + bt + c (feet) or −4.9t² + bt + c (meters). t is time in seconds.'],
    ['Starting (launch) height', 'The y-intercept: the height at t = 0.'],
    ['Maximum height', 'Vertex → y. "When is it highest?" is vertex → x.'],
    ['Hits the ground', 'The positive x-intercept (height = 0).'],
    [
      'f(a) vs. f(x) = a',
      'f(2) = ? plug in x = 2 (one answer). f(x) = 2: find the x-values with height 2 (usually two).'
    ],
    [
      'No x-intercepts',
      'If the vertex is above the x-axis and it opens up (or below and opens down), it never crosses: no intercept form.',
      {
        alt: 'A parabola that opens up with its lowest point above the x-axis, so it never touches the x-axis.',
        grid: [-3, 5, -2, 6],
        fn: [{ e: '(x - 1)*(x - 1) + 1', c: 'a' }]
      }
    ]
  ],
  q: [
    {
      t: '2.1',
      q: 'Use the graph. What are the vertex and the axis of symmetry?',
      f: {
        alt: 'A parabola that opens up. Its lowest point is left of the y-axis and just below the x-axis. It crosses the x-axis twice, both times left of the y-axis.',
        grid: [-6, 3, -3, 7],
        fn: [{ e: '(x + 2)*(x + 2) - 1', c: 'a' }]
      },
      c: [
        'Vertex (−2, −1); AOS x = −2',
        'Vertex (−1, −2); AOS x = −1',
        'Vertex (2, −1); AOS x = 2',
        'Vertex (−2, −1); AOS y = −1'
      ],
      w: [
        'The lowest point is at x = −2, y = −1. The AOS is the vertical line through it, x = −2.',
        'The coordinates are swapped. A point is (x, y): across first, then up or down.',
        'The vertex is LEFT of the y-axis, so its x is negative.',
        'The AOS is a vertical line, so it is written x = (the vertex\'s x).'
      ],
      h: 'Find the lowest point first. The AOS is the up-and-down line through it.',
      sol: ['The lowest point is 2 left and 1 down: (−2, −1).', 'AOS: x = −2.'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. What are the range and the interval where the function is decreasing?',
      f: {
        alt: 'A parabola that opens up. Its lowest point is left of the y-axis and just below the x-axis. It crosses the x-axis twice, both times left of the y-axis.',
        grid: [-6, 3, -3, 7],
        fn: [{ e: '(x + 2)*(x + 2) - 1', c: 'a' }]
      },
      c: [
        'Range y ≥ −1; decreasing for x < −2',
        'Range y ≥ −2; decreasing for x < −1',
        'Range y ≥ −1; decreasing for x > −2',
        'Range y ≤ −1; decreasing for x < −2'
      ],
      w: [
        'Range uses y and starts at the vertex\'s y (−1). Decreasing uses x: going left to right, it falls until x = −2.',
        'This swaps the vertex\'s x and y. Range uses the vertex\'s y; decreasing uses the vertex\'s x.',
        'Right of the vertex, the graph goes UP, so x > −2 is increasing.',
        'The parabola opens up, so the y-values are −1 and higher: y ≥ −1.'
      ],
      h: 'Range: y-values (vertex\'s y). Decreasing: x-values (vertex\'s x), reading left to right.',
      sol: [
        'Vertex (−2, −1). It opens up, so the lowest y is −1: range y ≥ −1, or [−1, ∞).',
        'Left of x = −2 the curve goes down: decreasing for x < −2, or (−∞, −2).'
      ],
      lvl: 2
    },
    {
      t: '2.1',
      q: 'Use the graph. Which equation in vertex form matches the graph? (a = 1)',
      f: {
        alt: 'A parabola that opens up. Its lowest point is left of the y-axis and just below the x-axis. It crosses the x-axis twice, both times left of the y-axis.',
        grid: [-6, 3, -3, 7],
        fn: [{ e: '(x + 2)*(x + 2) - 1', c: 'a' }]
      },
      c: ['y = (x + 2)² − 1', 'y = (x − 2)² − 1', 'y = −(x + 2)² − 1', 'y = (x + 1)² − 2'],
      w: [
        'Vertex (−2, −1): h = −2, k = −1. x − (−2) = x + 2.',
        'Sign error: (x − 2) would move the vertex RIGHT 2. This vertex is left 2.',
        'The minus sign in front flips it to open down. This graph opens up.',
        'This uses the vertex (−1, −2), with x and y swapped.'
      ],
      h: 'Vertex form is y = a(x − h)² + k. Read (h, k) from the graph, then flip the sign inside the ( ).',
      sol: ['Vertex (−2, −1), opens up, a = 1.', 'y = (x − (−2))² + (−1) = (x + 2)² − 1.'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. Which equation in intercept form matches the graph? (a = 1)',
      f: {
        alt: 'A parabola that opens up. Its lowest point is left of the y-axis and just below the x-axis. It crosses the x-axis twice, both times left of the y-axis.',
        grid: [-6, 3, -3, 7],
        fn: [{ e: '(x + 2)*(x + 2) - 1', c: 'a' }]
      },
      c: ['y = (x + 3)(x + 1)', 'y = (x − 3)(x − 1)', 'y = −(x + 3)(x + 1)', 'y = (x + 3)(x − 1)'],
      w: [
        'The x-intercepts are −3 and −1. x − (−3) = x + 3 and x − (−1) = x + 1.',
        'The signs were not flipped. (x − 3) = 0 when x = +3, but this graph crosses at −3.',
        'The minus in front would make it open down.',
        'Only one sign was flipped. Both x-intercepts are negative.'
      ],
      h: 'Find where the graph crosses the x-axis. Each crossing p gives a factor (x − p).',
      sol: ['x-intercepts: −3 and −1.', 'y = (x − (−3))(x − (−1)) = (x + 3)(x + 1).'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. What is the y-intercept?',
      f: {
        alt: 'A parabola that opens up. Its lowest point is left of the y-axis and just below the x-axis. It crosses the x-axis twice, both times left of the y-axis.',
        grid: [-6, 3, -3, 7],
        fn: [{ e: '(x + 2)*(x + 2) - 1', c: 'a' }]
      },
      c: ['(0, 3)', '(3, 0)', '(0, −1)', '(−3, 0)'],
      w: [
        'The curve crosses the y-axis (where x = 0) at y = 3.',
        'Swapped: a y-intercept always has x = 0, so it is written (0, y).',
        '−1 is the vertex\'s y, not where the curve crosses the y-axis.',
        'That is an x-intercept (where it crosses the x-axis).'
      ],
      h: 'The y-intercept is on the y-axis, where x = 0.',
      sol: ['Follow the y-axis up to where the curve crosses it: y = 3.', 'y-int: (0, 3).'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. Which equation in vertex form matches the graph? (It has a = −1.)',
      f: {
        alt: 'A parabola that opens down. Its highest point is right of the y-axis and high above the x-axis. It crosses the x-axis once on each side of the y-axis.',
        grid: [-5, 7, -3, 10],
        fn: [{ e: '-(x - 1)*(x - 1) + 9', c: 'a' }]
      },
      c: ['y = −(x − 1)² + 9', 'y = −(x + 1)² + 9', 'y = (x − 1)² + 9', 'y = −(x − 9)² + 1'],
      w: [
        'Vertex (1, 9) and it faces down: y = −(x − 1)² + 9.',
        'Sign error: (x + 1) puts the vertex at x = −1. This vertex is at x = +1.',
        'Missing the minus sign: this one opens up.',
        'The vertex numbers are swapped: this puts the vertex at (9, 1).'
      ],
      h: 'Read the vertex. It faces down, so a = −1.',
      sol: ['Vertex (1, 9). Facing down: a = −1.', 'y = −(x − 1)² + 9.'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. Which equation in intercept form matches the graph? (It has a = −1.)',
      f: {
        alt: 'A parabola that opens down. Its highest point is right of the y-axis and high above the x-axis. It crosses the x-axis once on each side of the y-axis.',
        grid: [-5, 7, -3, 10],
        fn: [{ e: '-(x - 1)*(x - 1) + 9', c: 'a' }]
      },
      c: ['y = −(x + 2)(x − 4)', 'y = −(x − 2)(x + 4)', 'y = (x + 2)(x − 4)', 'y = −(x − 1)² + 9'],
      w: [
        'The x-intercepts are −2 and 4, and it faces down.',
        'The signs were not flipped: this crosses at 2 and −4.',
        'Right intercepts, but no minus sign, so it would open up.',
        'This is the vertex form, not intercept form. Intercept form has two ( ) multiplied.'
      ],
      h: 'Find the two x-intercepts, then flip each sign inside its ( ).',
      sol: ['x-intercepts: −2 and 4.', 'y = −(x − (−2))(x − 4) = −(x + 2)(x − 4).'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. Find the x-value(s) where f(x) = 5.',
      f: {
        alt: 'A parabola that opens down. Its highest point is right of the y-axis and high above the x-axis. It crosses the x-axis once on each side of the y-axis.',
        grid: [-5, 7, -3, 10],
        fn: [{ e: '-(x - 1)*(x - 1) + 9', c: 'a' }]
      },
      c: ['x = −1 and x = 3', 'x = 3 only', 'x = −2 and x = 4', 'x = 0 and x = 2'],
      w: [
        'Draw a flat line at y = 5. It hits the parabola twice: at x = −1 and x = 3.',
        'A parabola is symmetric, so a height below the vertex is reached twice. Don\'t forget x = −1.',
        'Those are where f(x) = 0 (the x-intercepts), not 5.',
        'At x = 0 and x = 2, the height is 8, not 5.'
      ],
      h: 'f(x) = 5 means the height is 5. Look across at y = 5.',
      sol: [
        'Go up to y = 5 and look across.',
        'The line y = 5 crosses the parabola at x = −1 and x = 3.',
        'Check: −(−1 − 1)² + 9 = −4 + 9 = 5. ✓'
      ],
      lvl: 2
    },
    {
      t: '2.1',
      q: 'Use the graph. Evaluate f(3).',
      f: {
        alt: 'A parabola that opens down. Its highest point is right of the y-axis and high above the x-axis. It crosses the x-axis once on each side of the y-axis.',
        grid: [-5, 7, -3, 10],
        fn: [{ e: '-(x - 1)*(x - 1) + 9', c: 'a' }]
      },
      c: ['5', '−1 and 3', '3', '9'],
      w: [
        'Go to x = 3, then up to the curve: the height is 5.',
        'This answers a different question (where f(x) = 5). f(3) is one height.',
        '3 is the input. f(3) asks for the output (the height) at x = 3.',
        '9 is the highest point (the vertex), at x = 1, not x = 3.'
      ],
      h: 'f(3) means: start at x = 3 and find the height of the graph.',
      sol: ['At x = 3, the curve is at y = 5.', 'f(3) = 5.'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. On which interval is the function increasing?',
      f: {
        alt: 'A parabola that opens down. Its highest point is right of the y-axis and high above the x-axis. It crosses the x-axis once on each side of the y-axis.',
        grid: [-5, 7, -3, 10],
        fn: [{ e: '-(x - 1)*(x - 1) + 9', c: 'a' }]
      },
      c: ['x < 1, or (−∞, 1)', 'x > 1, or (1, ∞)', '(−2, 4)', 'y < 9'],
      w: [
        'Reading left to right, the graph goes up until the vertex at x = 1.',
        'Right of the vertex, the graph goes DOWN. That is decreasing.',
        'Those are the x-intercepts. The graph goes up AND down between them.',
        'Increasing is written with x-values, not y-values.'
      ],
      h: 'Read left to right like a book. Where is the graph going uphill?',
      sol: ['Vertex (1, 9).', 'Left of x = 1 it rises: increasing for x < 1.'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. What is the maximum or minimum value?',
      f: {
        alt: 'A parabola that opens down. Its highest point is right of the y-axis and high above the x-axis. It crosses the x-axis once on each side of the y-axis.',
        grid: [-5, 7, -3, 10],
        fn: [{ e: '-(x - 1)*(x - 1) + 9', c: 'a' }]
      },
      c: ['Maximum value 9', 'Minimum value 9', 'Maximum value 1', 'Maximum value 8'],
      w: [
        'It faces down, so the vertex (1, 9) is the highest point. The max value is the y: 9.',
        'This parabola faces down, so its vertex is a maximum, not a minimum.',
        '1 is the vertex\'s x. The max VALUE is the height, the y.',
        '8 is the y-intercept, not the highest point.'
      ],
      h: 'Up parabola: minimum. Down parabola: maximum. The value is the vertex\'s y.',
      sol: ['It opens down, so the vertex is a maximum.', 'Vertex (1, 9): the maximum value is 9.'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. What point is symmetric to the y-intercept?',
      f: {
        alt: 'A parabola that opens up with its lowest point at (3, −2). A dashed line goes down through x = 3. The y-intercept (0, 7) is marked.',
        grid: [-2, 8, -3, 9],
        fn: [{ e: '(x - 3)*(x - 3) - 2', c: 'a' }],
        pt: [[0, 7, 'closed', '(0, 7)', 'b', 'e']],
        vx: [[3, 'AOS']]
      },
      c: ['(6, 7)', '(−6, 7)', '(3, 7)', '(7, 6)'],
      w: [
        'From x = 0 to the AOS (x = 3) is 3 steps. Go 3 more: x = 6. Same height, 7.',
        'The mirror point is on the OTHER side of the AOS, which is to the right here.',
        'x = 3 is the AOS itself. The mirror point is just as far past it.',
        'The numbers are swapped. The height stays 7.'
      ],
      h: 'Count the steps from the y-intercept to the AOS, then go that many steps past it.',
      sol: [
        'AOS: x = 3. From 0 to 3 is 3 steps.',
        '3 steps past the AOS: x = 6.',
        'Symmetric points have the same y: (6, 7).'
      ],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. How many x-intercepts does it have, and can you write it in intercept form?',
      f: {
        alt: 'A parabola that opens up. Its lowest point is right of the y-axis and above the x-axis.',
        grid: [-2, 6, -2, 8],
        fn: [{ e: '(x - 2)*(x - 2) + 1', c: 'a' }]
      },
      c: ['None, so it has no intercept form', 'One: (2, 1)', 'Two: (1, 0) and (3, 0)', 'One: (0, 5)'],
      w: [
        'Its lowest point is ABOVE the x-axis and it opens up, so it never crosses. With no x-intercepts, there is nothing to put in the ( )( ).',
        '(2, 1) is the vertex. It is above the x-axis, so it is not an x-intercept.',
        'At x = 1 and x = 3 the graph is at y = 2, not 0. It never touches the x-axis.',
        '(0, 5) is the y-intercept, not an x-intercept.'
      ],
      h: 'An x-intercept is where the graph touches the x-axis. Does it ever?',
      sol: [
        'The vertex is (2, 1), above the x-axis, and it opens up.',
        'So it never reaches y = 0: no x-intercepts, and no intercept form. (Its vertex form is y = (x − 2)² + 1.)'
      ],
      lvl: 2
    },
    {
      t: '2.1',
      q: 'A parabola has its axis of symmetry at x = −1. The point (2, 6) is on it. Which point must also be on it?',
      c: ['(−4, 6)', '(−2, 6)', '(2, −6)', '(−1, 6)'],
      w: [
        'From 2 to −1 is 3 steps left. Go 3 more steps left: −4. Same height, 6.',
        'This just flips the sign of 2. That mirrors across x = 0, not across x = −1.',
        'Symmetric points keep the same y. This flips the height instead.',
        '−1 is the AOS. The mirror point is as far past the AOS as (2, 6) is before it.'
      ],
      h: 'Symmetric points: same height, same distance from the AOS, opposite sides.',
      sol: ['Distance from 2 to the AOS −1: 3 steps.', '3 steps past −1: −1 − 3 = −4.', 'Point: (−4, 6).'],
      lvl: 1
    },
    {
      t: '2.1',
      q: 'Use the graph. What are the domain and range?',
      f: {
        alt: 'A parabola that opens down. Its highest point is left of the y-axis and above the x-axis.',
        grid: [-7, 2, -6, 4],
        fn: [{ e: '-(x + 3)*(x + 3) + 2', c: 'a' }]
      },
      c: [
        'Domain: all real numbers; range: y ≤ 2',
        'Domain: y ≤ 2; range: all real numbers',
        'Domain: x ≤ −3; range: y ≤ 2',
        'Domain: all real numbers; range: y ≥ 2'
      ],
      w: [
        'A parabola goes on forever left and right, so every x works. It faces down from the vertex (−3, 2), so y is 2 or less.',
        'Domain and range are swapped. Domain goes with x, range goes with y.',
        'The arrows show the parabola keeps going left AND right, so the domain is all x.',
        'It faces down, so the y-values are at most 2, not at least 2.'
      ],
      h: 'Domain: x-values. Range: y-values, starting at the vertex\'s y.',
      sol: ['Domain: all real numbers, (−∞, ∞).', 'Vertex (−3, 2), facing down: range y ≤ 2, or (−∞, 2].'],
      lvl: 2
    },
    {
      t: '2.1',
      q: 'Which absolute value function has the same vertex and opens the same way as y = −(x − 4)² + 3?',
      c: ['y = −|x − 4| + 3', 'y = |x + 4| + 3', 'y = −|x + 4| + 3', 'y = |x − 4| − 3'],
      w: [
        'Same shifts (right 4, up 3) and the same reflection (down). Only the shape changes: a V instead of a U.',
        'Two mistakes: (x + 4) moves LEFT 4, and there is no minus sign, so it opens up.',
        'Sign error: (x − 4) means right 4, so it should be |x − 4|.',
        'The vertex would be (4, −3) and it would open up.'
      ],
      h: 'Shifts work the same way for parabolas and absolute value graphs.',
      sol: ['y = −(x − 4)² + 3: vertex (4, 3), facing down.', 'Absolute value with the same changes: y = −|x − 4| + 3.'],
      lvl: 2
    },
    {
      t: '2.1',
      q: 'The points (−3, 5) and (5, 5) are symmetric points on a parabola. What is the axis of symmetry?',
      c: ['x = 1', 'x = 4', 'x = 8', 'y = 5'],
      w: [
        'The AOS is halfway between symmetric points: (−3 + 5) ÷ 2 = 1.',
        '4 is the distance from each point to the AOS (half of 8), not where the AOS is.',
        '8 is the distance between the two points.',
        '5 is their height. The AOS is a vertical line, x = ___.'
      ],
      h: 'The AOS is exactly in the middle of two symmetric points.',
      sol: ['Middle of −3 and 5: (−3 + 5) ÷ 2 = 2 ÷ 2 = 1.', 'AOS: x = 1.'],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'What form is f(x) = 3(x − 1)(x + 5)?',
      c: ['Intercept (factored) form', 'Vertex form', 'Standard form', 'It is not a quadratic'],
      w: [
        'Two ( ) multiplied: a(x − p)(x − q). The x-intercepts are 1 and −5.',
        'Vertex form has ONE squared ( )² plus a number.',
        'Standard form is multiplied out: ax² + bx + c.',
        'Multiplying x by x makes x², so it is a quadratic.'
      ],
      h: 'Look at the shape: ( )², ( )( ), or x² + x + number?',
      sol: ['It is a number times two ( ).', 'That is intercept form, a(x − p)(x − q).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'Name the form of each: f(x) = x² − 7x + 10, g(x) = −2(x + 4)² + 1, h(x) = (x − 3)(x + 6).',
      c: [
        'f standard, g vertex, h intercept',
        'f standard, g intercept, h vertex',
        'f vertex, g vertex, h intercept',
        'f intercept, g vertex, h standard'
      ],
      w: [
        'f is multiplied out; g has a ( )² plus a number; h is two ( ) multiplied.',
        'g has a square ( )², which is vertex form. h has two different ( ), which is intercept form.',
        'f has no ( ) at all. Multiplied-out x² + x + number is standard form.',
        'f can be factored, but it is WRITTEN in standard form. h is written with two ( ), so it is intercept form.'
      ],
      h: 'Name the form by how it is written right now.',
      sol: ['ax² + bx + c → standard.', 'a(x − h)² + k → vertex.', 'a(x − p)(x − q) → intercept.'],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'What is the vertex of y = (x + 5)² − 8?',
      c: ['(−5, −8)', '(5, −8)', '(−8, −5)', '(5, 8)'],
      w: [
        '(x + 5) means h = −5. The + k part is −8.',
        'Sign error: (x + 5) gives h = −5, not 5.',
        'The coordinates are swapped. The ( ) gives x; the number at the end gives y.',
        'Only the number inside the ( ) flips sign. k = −8 stays −8.'
      ],
      h: 'Vertex form: y = a(x − h)² + k. The sign flips inside the ( ) only.',
      sol: ['x + 5 = x − (−5), so h = −5.', 'k = −8.', 'Vertex: (−5, −8).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'Find the y-intercept of y = −(x − 3)² + 7.',
      c: ['(0, −2)', '(0, 16)', '(0, 7)', '(0, 4)'],
      w: [
        '−(0 − 3)² + 7 = −(9) + 7 = −2. Square first, then the minus.',
        'This treats −(−3)² as +9. The square happens first (9), then the minus makes it −9.',
        '7 is k, the vertex\'s y. You still have to plug in x = 0.',
        'This used −3 + 7 = 4, so the ( ) was never squared. (0 − 3)² = 9 first; then the minus makes it −9.'
      ],
      h: 'Plug in x = 0. Do the ( )² first, then the minus sign in front.',
      sol: ['y = −(0 − 3)² + 7.', '= −(−3)² + 7 = −(9) + 7.', '= −2. y-int (0, −2).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'Find the y-intercept of y = 2(x + 1)² − 5.',
      c: ['(0, −3)', '(0, −1)', '(0, −5)', '(−3, 0)'],
      w: [
        '2(0 + 1)² − 5 = 2(1) − 5 = −3.',
        'This squared the 2 too: (2 · 1)² = 4. Only the ( ) is squared, then multiply by 2.',
        '−5 is k. You still need the 2(0 + 1)² part, which is 2.',
        'Swapped: the y-intercept is (0, y).'
      ],
      h: 'Plug in 0 for x. Square the ( ), then multiply by 2, then subtract 5.',
      sol: ['y = 2(0 + 1)² − 5.', '= 2(1) − 5 = 2 − 5 = −3.', 'y-int: (0, −3).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'The graph of y = (x + 1)² − 6 is shown with its y-intercept. What is the symmetric point?',
      f: {
        alt: 'The parabola y = (x + 1)² − 6. It opens up with its lowest point at (−1, −6). A dashed line goes through x = −1, and the y-intercept (0, −5) is marked.',
        grid: [-5, 3, -7, 4],
        fn: [{ e: '(x + 1)*(x + 1) - 6', c: 'a' }],
        pt: [[0, -5, 'closed', '(0, −5)', 'b', 'e']],
        vx: [[-1, '']]
      },
      c: ['(−2, −5)', '(2, −5)', '(−1, −5)', '(−5, −2)'],
      w: [
        'AOS x = −1. From 0 to −1 is 1 step left; 1 more step left is −2.',
        'Sign error on the AOS: (x + 1) gives x = −1, so the mirror point is to the LEFT.',
        'x = −1 is the AOS. The symmetric point is past it.',
        'The coordinates are swapped.'
      ],
      h: 'Find the AOS from the vertex, then mirror the y-intercept across it.',
      sol: [
        'Vertex (−1, −6), so the AOS is x = −1.',
        'y-int (0, −5) is 1 step right of the AOS.',
        'Mirror: 1 step left of the AOS, (−2, −5).'
      ],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'What are the x-intercepts of y = (x − 2)(x − 8)?',
      c: ['(2, 0) and (8, 0)', '(−2, 0) and (−8, 0)', '(0, 2) and (0, 8)', '(0, 16) only'],
      w: [
        '(x − 2) = 0 when x = 2, and (x − 8) = 0 when x = 8.',
        'Sign error: (x − 2) is zero at POSITIVE 2.',
        'x-intercepts are on the x-axis, so they look like (x, 0).',
        '(0, 16) is the y-intercept (2 · 8 = 16).'
      ],
      h: 'Each ( ) is zero when x is the number with the sign flipped.',
      sol: ['x − 2 = 0 → x = 2.', 'x − 8 = 0 → x = 8.', 'x-ints: (2, 0) and (8, 0).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'What is the vertex of y = −(x + 1)(x − 5)?',
      c: ['(2, 9)', '(2, −9)', '(−2, −7)', '(3, 8)'],
      w: [
        'x-ints −1 and 5. Middle: (−1 + 5) ÷ 2 = 2. Then −(2 + 1)(2 − 5) = −(3)(−3) = 9.',
        'The minus sign in front was dropped: −(3)(−3) = +9.',
        'The signs were not flipped: this used intercepts 1 and −5.',
        'The middle of −1 and 5 is 2, not 3.'
      ],
      h: 'Vertex in the middle: average the x-intercepts, then plug that x in.',
      sol: [
        'x-intercepts: −1 and 5.',
        'Middle: (−1 + 5) ÷ 2 = 2.',
        'y = −(2 + 1)(2 − 5) = −(3)(−3) = 9.',
        'Vertex (2, 9).'
      ],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'What is the vertex of y = 2(x − 1)(x − 5)?',
      c: ['(3, −8)', '(3, −4)', '(3, 8)', '(−3, 64)'],
      w: [
        'Middle of 1 and 5 is 3. 2(3 − 1)(3 − 5) = 2(2)(−2) = −8.',
        'The 2 in front was forgotten: (2)(−2) = −4, then times 2 is −8.',
        'Sign slip: 2(2)(−2) is negative.',
        'The signs were flipped the wrong way. (x − 1)(x − 5) crosses at +1 and +5.'
      ],
      h: 'x-intercepts first, then the middle, then plug in (keep the 2).',
      sol: ['x-ints: 1 and 5. Middle: 3.', 'y = 2(3 − 1)(3 − 5) = 2(2)(−2) = −8.', 'Vertex (3, −8).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'What is the vertex of y = (x + 6)(x − 2)?',
      c: ['(−2, −16)', '(2, 0)', '(−2, 16)', '(−4, −12)'],
      w: [
        'x-ints −6 and 2. Middle: −2. (−2 + 6)(−2 − 2) = (4)(−4) = −16.',
        'Using 6 and −2 (signs not flipped) gives a middle of 2. But (2, 0) is an x-intercept, not the vertex.',
        'Sign slip: (4)(−4) is −16.',
        'The middle of −6 and 2 is −2, not −4.'
      ],
      h: 'Add the x-intercepts and divide by 2.',
      sol: ['x-intercepts: −6 and 2.', 'Middle: (−6 + 2) ÷ 2 = −2.', 'y = (−2 + 6)(−2 − 2) = (4)(−4) = −16.'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'The graph of y = (x − 1)(x − 5) is shown. Use "vertex in the middle" to find the vertex.',
      f: {
        alt: 'The parabola y = (x − 1)(x − 5). It opens up and crosses the x-axis at (1, 0) and (5, 0), which are marked.',
        grid: [-2, 7, -5, 6],
        fn: [{ e: '(x - 1)*(x - 5)', c: 'a' }],
        pt: [[1, 0, 'closed', '(1, 0)', 'b', 'nw'], [5, 0, 'closed', '(5, 0)', 'b', 'ne']]
      },
      c: ['(3, −4)', '(−3, −4)', '(3, 5)', '(−4, 3)'],
      w: [
        'Middle of 1 and 5 is 3. (3 − 1)(3 − 5) = (2)(−2) = −4.',
        'Sign error: the intercepts are +1 and +5, so the middle is +3.',
        '5 is the y-intercept, (0 − 1)(0 − 5). Plug in x = 3 instead.',
        'The coordinates are swapped.'
      ],
      h: 'The vertex x is halfway between 1 and 5.',
      sol: ['Middle: (1 + 5) ÷ 2 = 3.', 'y = (3 − 1)(3 − 5) = 2(−2) = −4.', 'Vertex (3, −4).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'Which describes the graph of f(x) = (x − 3)² − 2?',
      c: [
        'Opens up, vertex (3, −2)',
        'Opens up, vertex (−3, −2)',
        'Opens down, vertex (3, −2)',
        'Opens up, vertex (−2, 3)'
      ],
      w: [
        'a = 1 is positive (up), h = 3, k = −2.',
        'Sign error: (x − 3) moves RIGHT 3, so h = 3.',
        'There is no minus in front, so it opens up.',
        'The coordinates are swapped.'
      ],
      h: 'Check the sign in front (direction), then read (h, k).',
      sol: ['No minus in front: opens up.', '(x − 3) → h = 3; − 2 → k = −2.', 'Vertex (3, −2).'],
      lvl: 1
    },
    {
      t: '2.2',
      q: 'Which 3 points should you label to sketch y = (x − 2)² − 9?',
      c: [
        'Vertex (2, −9), y-int (0, −5), symmetric point (4, −5)',
        'Vertex (−2, −9), y-int (0, −5), symmetric point (−4, −5)',
        'Vertex (2, −9), y-int (0, −13), symmetric point (4, −13)',
        'Vertex (2, −9), y-int (0, −5), symmetric point (−4, −5)'
      ],
      w: [
        '[1] vertex (2, −9). [2] (0 − 2)² − 9 = 4 − 9 = −5. [3] mirror (0, −5) across x = 2: (4, −5).',
        'Sign error: (x − 2) gives h = +2, so everything is mirrored the wrong way.',
        '(0 − 2)² is +4, not −4. A square is never negative.',
        'The AOS is x = 2. The point 2 steps left of it mirrors to 2 steps right: x = 4.'
      ],
      h: 'Vertex form steps: [1] vertex, [2] y-int, [3] symmetric point.',
      sol: [
        '[1] Vertex: (2, −9).',
        '[2] y-int: (0 − 2)² − 9 = 4 − 9 = −5 → (0, −5).',
        '[3] From 0 to the AOS (2) is 2 steps; 2 more: (4, −5).'
      ],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'Which 3 points should you label to sketch y = −(x + 3)(x − 1)?',
      c: [
        'x-ints (−3, 0) and (1, 0); vertex (−1, 4)',
        'x-ints (−3, 0) and (1, 0); vertex (−1, −4)',
        'x-ints (3, 0) and (−1, 0); vertex (1, 4)',
        'x-ints (−3, 0) and (1, 0); vertex (−1, 3)'
      ],
      w: [
        'Middle of −3 and 1 is −1. −(−1 + 3)(−1 − 1) = −(2)(−2) = 4.',
        'The minus in front was dropped. It faces down, so the vertex is above the x-axis.',
        'The signs were not flipped: (x + 3) = 0 at x = −3.',
        '3 is the y-intercept. Plug in the middle, x = −1.'
      ],
      h: 'Intercept form steps: [1] x-int, [2] x-int, [3] vertex in the middle.',
      sol: [
        '[1] x + 3 = 0 → (−3, 0). [2] x − 1 = 0 → (1, 0).',
        '[3] Middle: (−3 + 1) ÷ 2 = −1.',
        'y = −(2)(−2) = 4 → vertex (−1, 4).'
      ],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'A parabola crosses the x-axis at x = −5 and x = 1. It opens up, and a = 1. What is its vertex?',
      c: ['(−2, −9)', '(−2, 9)', '(2, 7)', '(−3, −8)'],
      w: [
        'y = (x + 5)(x − 1). Middle: −2. (3)(−3) = −9.',
        'It opens up, so the vertex is below the x-axis: (3)(−3) is −9.',
        'Sign error: the middle of −5 and 1 is −2, not 2.',
        'The middle of −5 and 1 is (−5 + 1) ÷ 2 = −2, not −3.'
      ],
      h: 'Write it in intercept form first, then use "vertex in the middle."',
      sol: ['y = (x + 5)(x − 1).', 'Middle: (−5 + 1) ÷ 2 = −2.', 'y = (−2 + 5)(−2 − 1) = (3)(−3) = −9.'],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'Which point is NOT on the graph of y = −(x + 2)² + 3?',
      c: ['(0, 7)', '(−2, 3)', '(0, −1)', '(−4, −1)'],
      w: [
        'At x = 0: −(0 + 2)² + 3 = −4 + 3 = −1, not 7. (7 comes from treating −(2)² as +4.)',
        'This IS on the graph: it is the vertex.',
        'This IS on the graph: it is the y-intercept, −(2)² + 3 = −1.',
        'This IS on the graph: it is the symmetric point of (0, −1) across x = −2.'
      ],
      h: 'Find the vertex, the y-intercept, and the symmetric point. Which choice is left over?',
      sol: [
        'Vertex (−2, 3).',
        'y-int: −(0 + 2)² + 3 = −4 + 3 = −1 → (0, −1).',
        'Symmetric point: (−4, −1).',
        'So (0, 7) is not on the graph.'
      ],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'Use the graph. Which equation matches it?',
      f: {
        alt: 'A parabola that opens down. It crosses the x-axis at (1, 0) and (3, 0), which are marked. Its highest point is 2 units above the x-axis, halfway between them.',
        grid: [-1, 5, -4, 4],
        fn: [{ e: '-2*(x - 1)*(x - 3)', c: 'a' }],
        pt: [
          [1, 0, 'closed', '(1, 0)', 'b', 'nw'],
          [3, 0, 'closed', '(3, 0)', 'b', 'ne'],
          [2, 2, 'closed', '(2, 2)', 'c', 'n']
        ]
      },
      c: ['y = −2(x − 1)(x − 3)', 'y = −(x − 1)(x − 3)', 'y = 2(x − 1)(x − 3)', 'y = −2(x + 1)(x + 3)'],
      w: [
        'x-ints 1 and 3, and at the middle x = 2: −2(1)(−1) = 2. ✓',
        'Right intercepts, but at x = 2 this gives −(1)(−1) = 1, not 2. The graph is taller, so |a| is bigger.',
        'a = 2 would open UP.',
        'The signs were not flipped: this crosses at −1 and −3.'
      ],
      h: 'Use the x-intercepts for the ( ). Then use the vertex to check a.',
      sol: [
        'x-intercepts 1 and 3: y = a(x − 1)(x − 3).',
        'Plug in the vertex (2, 2): a(1)(−1) = 2, so −a = 2 and a = −2.',
        'y = −2(x − 1)(x − 3).'
      ],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'Use the graph. Which equation matches it?',
      f: {
        alt: 'A parabola that opens up. Its lowest point (−1, −3) is marked. The points (0, −1) and (−2, −1) are also marked.',
        grid: [-5, 3, -4, 5],
        fn: [{ e: '2*(x + 1)*(x + 1) - 3', c: 'a' }],
        pt: [
          [-1, -3, 'closed', '(−1, −3)', 'c', 's'],
          [0, -1, 'closed', '(0, −1)', 'b', 'e'],
          [-2, -1, 'closed', '(−2, −1)', 'b', 'w']
        ]
      },
      c: ['y = 2(x + 1)² − 3', 'y = (x + 1)² − 3', 'y = 2(x − 1)² − 3', 'y = −2(x + 1)² − 3'],
      w: [
        'Vertex (−1, −3). At x = 0: 2(1)² − 3 = −1. ✓',
        'Right vertex, but at x = 0 this gives 1 − 3 = −2, not −1.',
        'Sign error: (x − 1) puts the vertex at x = +1.',
        'The minus makes it open down. This graph opens up.'
      ],
      h: 'Read the vertex, then plug in another point to find a.',
      sol: ['Vertex (−1, −3): y = a(x + 1)² − 3.', 'Use (0, −1): a(1)² − 3 = −1, so a = 2.', 'y = 2(x + 1)² − 3.'],
      lvl: 2
    },
    {
      t: '2.2',
      q: 'The graph of y = −(x − 2)² + 1 is shown. Which point is symmetric to (0, −3)?',
      f: {
        alt: 'The parabola y = −(x − 2)² + 1. It opens down with its highest point at (2, 1). A dashed line goes through x = 2, and the point (0, −3) is marked.',
        grid: [-2, 6, -6, 3],
        fn: [{ e: '-(x - 2)*(x - 2) + 1', c: 'a' }],
        pt: [[0, -3, 'closed', '(0, −3)', 'b', 'w']],
        vx: [[2, '']]
      },
      c: ['(4, −3)', '(−4, −3)', '(2, −3)', '(0, 3)'],
      w: [
        'AOS x = 2. (0, −3) is 2 steps left of it, so its mirror is 2 steps right: (4, −3).',
        'The mirror point is across the AOS (to the right), not across the y-axis.',
        'x = 2 is the AOS. Go past it.',
        'Symmetric points keep the same y. This flipped the height.'
      ],
      h: 'Mirror across the dashed line x = 2.',
      sol: ['AOS: x = 2.', '0 is 2 steps left of 2; 2 steps right is 4.', 'Point: (4, −3).'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = (x − 4)² + 3 in standard form.',
      c: ['y = x² − 8x + 19', 'y = x² + 19', 'y = x² + 8x + 19', 'y = x² − 8x + 16'],
      w: [
        '(x − 4)(x − 4) = x² − 8x + 16. Then + 3: x² − 8x + 19.',
        'This squared each term: (x − 4)² is NOT x² + 16. Rewrite the ( )² twice and FOIL.',
        'Sign error: −4x − 4x = −8x.',
        'The + 3 at the end was forgotten. Combine it with 16.'
      ],
      h: 'Rewrite the ( )² twice, FOIL, then combine with the + 3.',
      sol: [
        'y = (x − 4)(x − 4) + 3.',
        'FOIL: x² − 4x − 4x + 16 = x² − 8x + 16.',
        'Combine: x² − 8x + 16 + 3 = x² − 8x + 19.'
      ],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = 2(x + 3)² − 5 in standard form.',
      c: ['y = 2x² + 12x + 13', 'y = x² + 6x + 4', 'y = 4x² + 24x + 31', 'y = 2x² + 12x + 4'],
      w: [
        '2(x² + 6x + 9) − 5 = 2x² + 12x + 18 − 5 = 2x² + 12x + 13.',
        'The 2 in front was forgotten.',
        'The 2 was put inside the square: (2x + 6)² is not the same as 2(x + 3)².',
        'The 2 was not multiplied by the 9: 2 · 9 = 18.'
      ],
      h: 'Rewrite twice: 2(x + 3)(x + 3) − 5. Distribute the 2 to the first ( ) only.',
      sol: [
        '[1] y = 2(x + 3)(x + 3) − 5.',
        '[2] y = (2x + 6)(x + 3) − 5.',
        '[3] FOIL: 2x² + 6x + 6x + 18.',
        '[4] 2x² + 12x + 18 − 5 = 2x² + 12x + 13.'
      ],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = −(x − 1)² + 6 in standard form.',
      c: ['y = −x² + 2x + 5', 'y = x² − 2x + 7', 'y = −x² + 2x + 7', 'y = −x² − 2x + 5'],
      w: [
        '−(x² − 2x + 1) + 6 = −x² + 2x − 1 + 6 = −x² + 2x + 5.',
        'The minus in front was dropped. It must change the sign of every term.',
        'The minus was not given to the + 1: −(+1) = −1, so −1 + 6 = 5.',
        'Sign error in the middle: −(−2x) = +2x.'
      ],
      h: 'Rewrite twice, distribute −1 to the first ( ), FOIL, combine.',
      sol: [
        '[1] y = −(x − 1)(x − 1) + 6.',
        '[2] y = (−x + 1)(x − 1) + 6.',
        '[3] FOIL: −x² + x + x − 1.',
        '[4] −x² + 2x − 1 + 6 = −x² + 2x + 5.'
      ],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = −3(x + 2)² + 4 in standard form.',
      c: ['y = −3x² − 12x − 8', 'y = −3x² − 12x + 8', 'y = −3x² − 8', 'y = 9x² + 36x + 40'],
      w: [
        '−3(x² + 4x + 4) + 4 = −3x² − 12x − 12 + 4 = −3x² − 12x − 8.',
        'The −3 was not multiplied by the last 4: −3 · 4 = −12, and −12 + 4 = −8.',
        'This squared each term: (x + 2)² is x² + 4x + 4, not x² + 4.',
        'The −3 was squared along with the ( ). Only the ( ) is squared.'
      ],
      h: 'Square the ( ) first by writing it twice. Then multiply by −3, then add 4.',
      sol: [
        '[1] y = −3(x + 2)(x + 2) + 4.',
        '[2] y = (−3x − 6)(x + 2) + 4.',
        '[3] FOIL: −3x² − 6x − 6x − 12.',
        '[4] −3x² − 12x − 12 + 4 = −3x² − 12x − 8.'
      ],
      lvl: 2
    },
    {
      t: '2.3',
      q: 'Write y = (x + 5)(x − 2) in standard form.',
      c: ['y = x² + 3x − 10', 'y = x² − 3x − 10', 'y = x² − 10', 'y = x² + 7x − 10'],
      w: [
        'FOIL: x² − 2x + 5x − 10 = x² + 3x − 10.',
        'Sign error: −2x + 5x = +3x.',
        'Only First and Last were multiplied. Don\'t skip Outer and Inner.',
        'The middle terms are −2x and +5x. They add to 3x, not 7x.'
      ],
      h: 'FOIL, then combine the two middle terms.',
      sol: [
        'F: x · x = x². O: x · (−2) = −2x. I: 5 · x = 5x. L: 5 · (−2) = −10.',
        'Combine: −2x + 5x = 3x.',
        'y = x² + 3x − 10.'
      ],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = 2(x − 3)(x + 1) in standard form.',
      c: ['y = 2x² − 4x − 6', 'y = 4x² − 8x − 12', 'y = x² − 2x − 3', 'y = 2x² + 4x − 6'],
      w: [
        '(2x − 6)(x + 1) = 2x² + 2x − 6x − 6 = 2x² − 4x − 6.',
        'The 2 was distributed into BOTH ( ). It goes into the first ( ) only.',
        'The 2 in front was forgotten.',
        'Sign error: 2x − 6x = −4x.'
      ],
      h: 'Distribute the 2 to the first ( ) only, then FOIL.',
      sol: ['[1] y = (2x − 6)(x + 1).', '[2] FOIL: 2x² + 2x − 6x − 6.', '[3] y = 2x² − 4x − 6.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = −(x + 4)(x − 1) in standard form.',
      c: ['y = −x² − 3x + 4', 'y = x² + 3x − 4', 'y = −x² + 3x − 4', 'y = −x² + 3x + 4'],
      w: [
        '(−x − 4)(x − 1) = −x² + x − 4x + 4 = −x² − 3x + 4.',
        'The minus in front was dropped.',
        'The minus was given to x² only. It changes the sign of every term.',
        'Sign error in the middle: x − 4x = −3x.'
      ],
      h: 'A lone minus is −1. Distribute it to the first ( ), then FOIL.',
      sol: ['[1] y = (−x − 4)(x − 1).', '[2] FOIL: −x² + x − 4x + 4.', '[3] y = −x² − 3x + 4.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Write y = (2x + 1)(x − 3) in standard form.',
      c: ['y = 2x² − 5x − 3', 'y = 2x² − 7x − 3', 'y = 2x² − 3', 'y = 2x² + 5x − 3'],
      w: [
        'F 2x², O −6x, I +x, L −3. −6x + x = −5x.',
        'The Inner term is +1 · x = +x, so −6x + x = −5x, not −7x.',
        'Outer and Inner were skipped.',
        'Sign error: −6x + x is negative.'
      ],
      h: 'FOIL carefully. Watch the 2 in the first ( ).',
      sol: ['F: 2x · x = 2x². O: 2x · (−3) = −6x.', 'I: 1 · x = x. L: 1 · (−3) = −3.', 'y = 2x² − 5x − 3.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Which is equal to (x − 6)²?',
      c: ['x² − 12x + 36', 'x² + 36', 'x² − 36', 'x² − 6x + 36'],
      w: [
        '(x − 6)(x − 6) = x² − 6x − 6x + 36 = x² − 12x + 36.',
        'This squared each term and lost the middle. Write it twice and FOIL.',
        'This squared each term and kept the minus. (−6)(−6) = +36, and there is a middle term.',
        'The middle term is −6x − 6x = −12x.'
      ],
      h: 'Squared? Write it twice.',
      sol: ['(x − 6)(x − 6).', 'F x², O −6x, I −6x, L +36.', 'x² − 12x + 36.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'What is the FIRST step to write y = −2(x − 5)² + 1 in standard form?',
      c: [
        'Rewrite it as y = −2(x − 5)(x − 5) + 1',
        'Square each term: y = −2(x² + 25) + 1',
        'Put −2 in both ( ): y = (−2x + 10)(−2x + 10) + 1',
        'Combine −2 and 1 first: y = −1(x − 5)²'
      ],
      w: [
        'Your teacher\'s step [1]: rewrite the ( )² twice.',
        'Squaring a ( ) is NOT squaring each term. You would lose the middle term.',
        'That multiplies by −2 twice (by 4 in all). The −2 goes into the first ( ) only.',
        'The + 1 is added at the end. It cannot be combined with the −2 in front.'
      ],
      h: 'Remember her step [1].',
      sol: [
        '[1] Rewrite the ( )² twice.',
        '[2] Distribute the # in front to the first ( ).',
        '[3] FOIL. [4] Combine like terms.'
      ],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'You use a box to multiply (x + 3)(x − 7). What goes in the two middle boxes, and what is the middle term?',
      c: [
        '−7x and 3x, so the middle term is −4x',
        '7x and 3x, so the middle term is 10x',
        '−7x and 3x, so the middle term is −21x',
        '−7x and −3x, so the middle term is −10x'
      ],
      w: [
        'x · (−7) = −7x and 3 · x = 3x. Add them: −4x.',
        'x times −7 is −7x. Keep the sign.',
        'The middle terms are ADDED, not multiplied.',
        '3 · x = +3x. The 3 is positive.'
      ],
      h: 'Each box is one row times one column.',
      sol: ['Boxes: x², −7x, 3x, −21.', 'Middle: −7x + 3x = −4x.', 'So (x + 3)(x − 7) = x² − 4x − 21.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Use the graph. The parabola has a = −1. Which is its equation in standard form?',
      f: {
        alt: 'A parabola that opens down with its highest point (−2, 1) marked.',
        grid: [-6, 2, -6, 3],
        fn: [{ e: '-(x + 2)*(x + 2) + 1', c: 'a' }],
        pt: [[-2, 1, 'closed', '(−2, 1)', 'c', 'n']]
      },
      c: ['y = −x² − 4x − 3', 'y = −x² + 4x − 3', 'y = x² + 4x + 5', 'y = −x² − 4x + 5'],
      w: [
        'Vertex form: −(x + 2)² + 1. Then −(x² + 4x + 4) + 1 = −x² − 4x − 3.',
        'Sign error: (x + 2)(x + 2) has a middle term of +4x, and the minus makes it −4x.',
        'This is (x + 2)² + 1, which opens up. The graph opens down, so a = −1.',
        'The minus was not given to the 4: −(+4) = −4, and −4 + 1 = −3.'
      ],
      h: 'Write the vertex form first, then convert.',
      sol: [
        'Vertex (−2, 1), a = −1: y = −(x + 2)² + 1.',
        'y = −(x + 2)(x + 2) + 1 = (−x − 2)(x + 2) + 1.',
        'FOIL: −x² − 2x − 2x − 4, then + 1.',
        'y = −x² − 4x − 3. Check: the y-int is −3, and the graph crosses the y-axis at −3. ✓'
      ],
      lvl: 2
    },
    {
      t: '2.3',
      q: 'Use the graph. The parabola has a = −1. Which is its equation in standard form?',
      f: {
        alt: 'A parabola that opens down and crosses the x-axis at (2, 0) and (6, 0), which are marked.',
        grid: [-1, 8, -5, 6],
        fn: [{ e: '-(x - 2)*(x - 6)', c: 'a' }],
        pt: [[2, 0, 'closed', '(2, 0)', 'b', 'nw'], [6, 0, 'closed', '(6, 0)', 'b', 'ne']]
      },
      c: ['y = −x² + 8x − 12', 'y = x² − 8x + 12', 'y = −x² − 8x − 12', 'y = −x² + 8x + 12'],
      w: [
        'Intercept form: −(x − 2)(x − 6) = −(x² − 8x + 12) = −x² + 8x − 12.',
        'This is (x − 2)(x − 6) without the minus, which opens up.',
        'The signs were not flipped: this is −(x + 2)(x + 6), which crosses at −2 and −6.',
        'The minus was not given to the +12: −(+12) = −12.'
      ],
      h: 'Write intercept form from the x-intercepts, then convert.',
      sol: ['y = −(x − 2)(x − 6).', '[1] (−x + 2)(x − 6). [2] FOIL: −x² + 6x + 2x − 12.', '[3] y = −x² + 8x − 12.'],
      lvl: 2
    },
    {
      t: '2.3',
      q: 'Which equation is the SAME parabola as y = (x + 1)(x − 5)?',
      c: ['y = (x − 2)² − 9', 'y = (x + 2)² − 9', 'y = (x − 2)² − 5', 'y = (x − 3)² − 5'],
      w: [
        'Both become x² − 4x − 5 in standard form.',
        'Sign error: (x + 2)² − 9 = x² + 4x − 5. The middle term is +4x, not −4x.',
        '(x − 2)² − 5 = x² − 4x − 1. The −5 here is a number reused from the problem.',
        '(x − 3)² − 5 = x² − 6x + 4. Not the same.'
      ],
      h: 'Put both in standard form and compare.',
      sol: ['(x + 1)(x − 5) = x² − 5x + x − 5 = x² − 4x − 5.', '(x − 2)² − 9 = x² − 4x + 4 − 9 = x² − 4x − 5. Same! ✓'],
      lvl: 2
    },
    {
      t: '2.3',
      q: 'Write y = −2(x − 1)(x + 3) in standard form.',
      c: ['y = −2x² − 4x + 6', 'y = −2x² + 4x + 6', 'y = 4x² + 8x − 12', 'y = −2x² − 4x − 3'],
      w: [
        '(−2x + 2)(x + 3) = −2x² − 6x + 2x + 6 = −2x² − 4x + 6.',
        'Sign error: −6x + 2x = −4x.',
        'The −2 went into BOTH ( ). It goes into the first one only.',
        'The −2 was not multiplied by the −3 at the end: −2 · −3 = +6.'
      ],
      h: 'Distribute −2 to the first ( ), then FOIL.',
      sol: ['[1] (−2x + 2)(x + 3).', '[2] FOIL: −2x² − 6x + 2x + 6.', '[3] y = −2x² − 4x + 6.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'A bakery\'s daily profit is P(x) = −5(x − 4)² + 80. Which is P(x) in standard form?',
      c: ['P(x) = −5x² + 40x', 'P(x) = −5x² + 40x + 160', 'P(x) = −5x² − 40x', 'P(x) = −5x²'],
      w: [
        '−5(x² − 8x + 16) + 80 = −5x² + 40x − 80 + 80 = −5x² + 40x. The constant is 0.',
        'The −5 · 16 is −80, not +80. Then −80 + 80 = 0.',
        'Sign error: −5 · (−8x) = +40x.',
        'This squared each term, (x − 4)² as x² + 16, and lost the middle term.'
      ],
      h: 'Rewrite twice, distribute −5, FOIL, combine with + 80.',
      sol: ['P = −5(x − 4)(x − 4) + 80.', '(x − 4)(x − 4) = x² − 8x + 16.', '−5x² + 40x − 80 + 80 = −5x² + 40x.'],
      lvl: 2
    },
    {
      t: '2.3',
      q: 'Use the graph. The parabola has a = 1. Which is its equation in standard form?',
      f: {
        alt: 'A parabola that opens up with its lowest point (1, −4) marked.',
        grid: [-3, 5, -5, 5],
        fn: [{ e: '(x - 1)*(x - 1) - 4', c: 'a' }],
        pt: [[1, -4, 'closed', '(1, −4)', 'c', 's']]
      },
      c: ['y = x² − 2x − 3', 'y = x² + 2x − 3', 'y = x² − 2x + 5', 'y = x² − 3'],
      w: [
        'y = (x − 1)² − 4 = x² − 2x + 1 − 4 = x² − 2x − 3.',
        'Sign error: the vertex is at x = +1, so the ( ) is (x − 1), and the middle term is −2x.',
        'This is (x − 1)² + 4. The vertex is 4 BELOW the x-axis, so k = −4.',
        'This squared each term: (x − 1)² is not x² + 1.'
      ],
      h: 'Write the vertex form from the graph, then convert.',
      sol: ['Vertex (1, −4): y = (x − 1)² − 4.', '(x − 1)(x − 1) = x² − 2x + 1.', 'x² − 2x + 1 − 4 = x² − 2x − 3.'],
      lvl: 1
    },
    {
      t: '2.3',
      q: 'Use the graph. The parabola has a = −1. Which is its equation in standard form?',
      f: {
        alt: 'A parabola that opens down with its highest point (3, 4) marked.',
        grid: [-1, 7, -6, 6],
        fn: [{ e: '-(x - 3)*(x - 3) + 4', c: 'a' }],
        pt: [[3, 4, 'closed', '(3, 4)', 'c', 'n']]
      },
      c: ['y = −x² + 6x − 5', 'y = −x² − 6x − 5', 'y = −x² + 6x + 13', 'y = x² − 6x + 13'],
      w: [
        'y = −(x − 3)² + 4 = −(x² − 6x + 9) + 4 = −x² + 6x − 5.',
        'Sign error: the vertex is at x = +3, so the ( ) is (x − 3), and −(−6x) = +6x.',
        'The minus was not given to the 9: −(+9) = −9, and −9 + 4 = −5.',
        'The minus in front was dropped; this one opens up.'
      ],
      h: 'Vertex form first: y = −(x − h)² + k.',
      sol: [
        'Vertex (3, 4), a = −1: y = −(x − 3)² + 4.',
        '(−x + 3)(x − 3) = −x² + 3x + 3x − 9.',
        '−x² + 6x − 9 + 4 = −x² + 6x − 5.'
      ],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'Which 3 points should you label to sketch y = x² − 6x + 7?',
      c: [
        'y-int (0, 7), vertex (3, −2), symmetric point (6, 7)',
        'y-int (0, 7), vertex (−3, 34), symmetric point (−6, 7)',
        'y-int (7, 0), vertex (3, −2), symmetric point (6, 7)',
        'y-int (0, 7), vertex (3, −2), symmetric point (3, 7)'
      ],
      w: [
        'c = 7. x = −(−6)/2(1) = 3. 9 − 18 + 7 = −2. Mirror (0, 7) across x = 3: (6, 7).',
        'Sign error: −b = −(−6) = +6, so x = +3.',
        'The y-intercept is on the y-axis: (0, 7), not (7, 0).',
        'x = 3 is the AOS. The mirror of x = 0 is 3 steps past it: x = 6.'
      ],
      h: 'y-int is (0, c). Vertex: x = −b/2a, then plug in. Mirror the y-int.',
      sol: [
        'y-int: (0, 7).',
        'x = −(−6)/2(1) = 6/2 = 3. y = 3² − 6(3) + 7 = 9 − 18 + 7 = −2.',
        'Symmetric point: (6, 7).'
      ],
      lvl: 2
    },
    {
      t: '2.4',
      q: 'Find the vertex of y = x² + 4x − 1.',
      c: ['(−2, −5)', '(2, 11)', '(−2, 11)', '(−4, −1)'],
      w: [
        'x = −4/2(1) = −2. (−2)² + 4(−2) − 1 = 4 − 8 − 1 = −5.',
        'The negative in −b/2a was left off: x = −4/2 = −2, not 2.',
        'Plug-in slip: 4(−2) = −8, so 4 − 8 − 1 = −5.',
        'This used −b as the x without dividing by 2a.'
      ],
      h: 'x = −b/2a. Then plug that x in.',
      sol: ['a = 1, b = 4.', 'x = −4/2(1) = −2.', 'y = (−2)² + 4(−2) − 1 = 4 − 8 − 1 = −5.'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'What is the axis of symmetry of y = 2x² − 12x + 5?',
      c: ['x = 3', 'x = −3', 'x = 6', 'x = 5'],
      w: [
        'x = −(−12)/2(2) = 12/4 = 3.',
        'Sign error: −(−12) = +12.',
        'This divided by 2 instead of 2a = 4.',
        '5 is c, the y-intercept\'s y. It is not the AOS.'
      ],
      h: 'AOS: x = −b/2a. Here a = 2.',
      sol: ['a = 2, b = −12.', 'x = −(−12)/2(2) = 12/4 = 3.'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'Find the vertex of y = −x² + 6x − 4.',
      c: ['(3, 5)', '(3, 23)', '(−3, −31)', '(6, −4)'],
      w: [
        'x = −6/2(−1) = −6/(−2) = 3. −(3)² + 6(3) − 4 = −9 + 18 − 4 = 5.',
        '−(3)² is −9, not +9. Square first, then apply the minus.',
        'Sign error: −6 divided by −2 is +3.',
        'This used b = 6 as the x. Use −b/2a.'
      ],
      h: 'a = −1. Be careful: −x² at x = 3 is −9.',
      sol: ['x = −6/2(−1) = −6/(−2) = 3.', 'y = −(3)² + 6(3) − 4 = −9 + 18 − 4 = 5.', 'Vertex (3, 5).'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'Find the vertex of y = 3x² + 6x + 1.',
      c: ['(−1, −2)', '(1, 10)', '(−2, 1)', '(−1, 10)'],
      w: [
        'x = −6/2(3) = −1. 3(−1)² + 6(−1) + 1 = 3 − 6 + 1 = −2.',
        'The negative in −b/2a was left off.',
        'This divided by 3 instead of 2a = 6.',
        'Plug-in slip: 6(−1) = −6, so 3 − 6 + 1 = −2.'
      ],
      h: 'x = −b/2a with a = 3, b = 6.',
      sol: ['x = −6/2(3) = −6/6 = −1.', 'y = 3(−1)² + 6(−1) + 1 = 3(1) − 6 + 1 = −2.'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'For y = x² − 8x + 10, what point is symmetric to the y-intercept?',
      c: ['(8, 10)', '(−8, 10)', '(4, 10)', '(10, 8)'],
      w: [
        'y-int (0, 10). AOS x = −(−8)/2(1) = 4. Mirror: 4 steps past 4 is 8.',
        'Sign error on the AOS: −(−8) = +8, so the AOS is x = +4.',
        'x = 4 is the AOS. The symmetric point is past it.',
        'The coordinates are swapped.'
      ],
      h: 'Find the y-int (0, c) and the AOS, then mirror.',
      sol: ['y-int: (0, 10).', 'AOS: x = 8/2 = 4.', 'From 0 to 4 is 4 steps; 4 more is 8: (8, 10).'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'The graph of y = x² + 4x − 5 is shown. What are the axis of symmetry and the vertex?',
      f: {
        alt: 'A parabola that opens up. Its lowest point is left of the y-axis and far below the x-axis.',
        grid: [-7, 4, -10, 4],
        fn: [{ e: 'x*x + 4*x - 5', c: 'a' }]
      },
      c: [
        'AOS x = −2; vertex (−2, −9)',
        'AOS x = 2; vertex (2, −9)',
        'AOS x = −2; vertex (−2, −5)',
        'AOS y = −9; vertex (−9, −2)'
      ],
      w: [
        'x = −4/2(1) = −2. 4 − 8 − 5 = −9. The graph\'s lowest point matches.',
        'Sign error: −b/2a = −4/2 = −2. The graph\'s vertex is left of the y-axis.',
        '−5 is c, the y-intercept. The vertex is lower.',
        'The AOS is a vertical line x = ___, and the vertex coordinates are swapped.'
      ],
      h: 'Use x = −b/2a, then check with the graph.',
      sol: ['x = −4/2(1) = −2.', 'y = (−2)² + 4(−2) − 5 = 4 − 8 − 5 = −9.', 'AOS x = −2, vertex (−2, −9).'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'Does y = −2x² + 8x − 3 have a maximum or a minimum? What is the value?',
      c: ['Maximum value 5', 'Minimum value 5', 'Maximum value 2', 'Maximum value −27'],
      w: [
        'a = −2 is negative, so it opens down (max). x = −8/2(−2) = 2. −2(4) + 16 − 3 = 5.',
        'a is negative, so it opens down: the vertex is a maximum.',
        '2 is the x of the vertex. The value is the y.',
        'Sign error: x = −8/(−4) = +2, not −2.'
      ],
      h: 'The sign of a tells max or min. The value is the vertex\'s y.',
      sol: [
        'a = −2 < 0: opens down, maximum.',
        'x = −8/2(−2) = −8/(−4) = 2.',
        'y = −2(2)² + 8(2) − 3 = −8 + 16 − 3 = 5.'
      ],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'What is the range of y = x² − 10x + 20?',
      c: ['y ≥ −5', 'y ≥ 5', 'y ≤ −5', 'x ≥ 5'],
      w: [
        'Vertex: x = 10/2 = 5, y = 25 − 50 + 20 = −5. It opens up, so y ≥ −5.',
        '5 is the vertex\'s x. Range uses the vertex\'s y.',
        'a = 1 is positive, so it opens up and y goes UP from −5.',
        'Range is about y-values, not x-values.'
      ],
      h: 'Find the vertex first. Range starts at its y.',
      sol: ['x = −(−10)/2(1) = 5.', 'y = 5² − 10(5) + 20 = 25 − 50 + 20 = −5.', 'Opens up: range y ≥ −5, or [−5, ∞).'],
      lvl: 2
    },
    {
      t: '2.4',
      q: 'Which describes the graph of y = −x² − 2x + 3?',
      c: [
        'Opens down; vertex (−1, 4); y-intercept (0, 3)',
        'Opens down; vertex (1, 0); y-intercept (0, 3)',
        'Opens up; vertex (−1, 4); y-intercept (0, 3)',
        'Opens down; vertex (−1, 4); y-intercept (0, −3)'
      ],
      w: [
        'a = −1 (down). x = −(−2)/2(−1) = 2/(−2) = −1. −1 + 2 + 3 = 4. c = 3.',
        'Sign error: 2/(−2) = −1, not 1.',
        'a = −1 is negative, so it opens down.',
        'The y-intercept is (0, c) = (0, 3).'
      ],
      h: 'Check a, then −b/2a, then c.',
      sol: [
        'a = −1: opens down.',
        'x = −(−2)/2(−1) = 2/(−2) = −1. y = −(−1)² − 2(−1) + 3 = −1 + 2 + 3 = 4.',
        'y-int: (0, 3).'
      ],
      lvl: 2
    },
    {
      t: '2.4',
      q: 'For f(x) = −x² − 4x + 2, what point is symmetric to the y-intercept?',
      c: ['(−4, 2)', '(4, 2)', '(−2, 2)', '(−4, −2)'],
      w: [
        'AOS: x = −(−4)/2(−1) = 4/(−2) = −2. (0, 2) mirrors to (−4, 2).',
        'Sign error on the AOS: 4/(−2) = −2, so the mirror point is to the left.',
        'x = −2 is the AOS. Go past it.',
        'Symmetric points keep the same y, 2.'
      ],
      h: 'AOS first: x = −b/2a, with a = −1 and b = −4.',
      sol: [
        'y-int: (0, 2).',
        'AOS: x = −(−4)/2(−1) = 4/(−2) = −2.',
        '0 is 2 steps right of −2; 2 steps left is −4: (−4, 2).'
      ],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'How many x-intercepts does y = x² − 6x + 10 have?',
      c: [
        'None: the vertex (3, 1) is above the x-axis and it opens up',
        'Two, because the vertex is (3, −1)',
        'One, at (3, 0)',
        'Two, at (0, 10) and (6, 10)'
      ],
      w: [
        'x = 3, y = 9 − 18 + 10 = 1. The lowest point is above the axis, so it never crosses.',
        'Plug-in slip: 9 − 18 + 10 = +1, not −1.',
        'The vertex is (3, 1), not (3, 0).',
        'Those are the y-intercept and its symmetric point, not x-intercepts.'
      ],
      h: 'Find the vertex. Is it above or below the x-axis? Which way does it open?',
      sol: [
        'x = −(−6)/2(1) = 3.',
        'y = 9 − 18 + 10 = 1. Vertex (3, 1).',
        'Opens up from a point above the x-axis: no x-intercepts.'
      ],
      lvl: 2
    },
    {
      t: '2.4',
      q: 'Use the graph. Which equation in standard form matches the graph?',
      f: {
        alt: 'A parabola that opens up. It crosses the y-axis above the x-axis and crosses the x-axis twice, both right of the y-axis.',
        grid: [-2, 6, -3, 6],
        fn: [{ e: 'x*x - 4*x + 3', c: 'a' }]
      },
      c: ['y = x² − 4x + 3', 'y = x² + 4x + 3', 'y = x² − 4x − 3', 'y = −x² + 4x + 3'],
      w: [
        'c = 3 matches the y-intercept. Vertex: x = 4/2 = 2, y = 4 − 8 + 3 = −1, which matches the lowest point.',
        'This has its vertex at x = −2, LEFT of the y-axis.',
        'The y-intercept would be −3. The graph crosses the y-axis at +3.',
        'a = −1 would open down.'
      ],
      h: 'Check the y-intercept (c), the direction (a), then the vertex.',
      sol: [
        'Opens up: a > 0. y-int 3: c = 3.',
        'The vertex is at (2, −1): x = −b/2a = 2 means b = −4.',
        'y = x² − 4x + 3.'
      ],
      lvl: 2
    },
    {
      t: '2.4',
      q: 'The graph of f(x) = x² + bx + c is shown. What is c?',
      f: {
        alt: 'A parabola that opens up. It crosses the x-axis at −1 and 3, and its lowest point is right of the y-axis.',
        grid: [-3, 5, -5, 4],
        fn: [{ e: 'x*x - 2*x - 3', c: 'a' }]
      },
      c: ['−3', '−1 and 3', '−4', '1'],
      w: [
        'c is the y-intercept. The graph crosses the y-axis at −3.',
        'Those are the x-intercepts, not c.',
        '−4 is the vertex\'s y (the lowest point), not the y-intercept.',
        '1 is the vertex\'s x.'
      ],
      h: 'In standard form, the y-intercept is (0, c).',
      sol: ['Find where the graph crosses the y-axis: y = −3.', 'So c = −3.'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'Find the vertex of y = 2x² − 8x + 3.',
      c: ['(2, −5)', '(−2, 27)', '(4, 3)', '(2, 3)'],
      w: [
        'x = 8/2(2) = 2. 2(2)² − 8(2) + 3 = 8 − 16 + 3 = −5.',
        'Sign error: −(−8) = +8, so x = +2.',
        'This divided by 2, not 2a = 4.',
        '2(2)² is 2 · 4 = 8, not (2 · 2)² = 16. Square first, then multiply.'
      ],
      h: 'x = −b/2a; then plug in. 2(2)² means 2 times 4.',
      sol: ['x = −(−8)/2(2) = 8/4 = 2.', 'y = 2(2)² − 8(2) + 3 = 2(4) − 16 + 3 = 8 − 16 + 3 = −5.'],
      lvl: 2
    },
    {
      t: '2.4',
      q: 'The graph of y = x² + 2x − 8 is shown. On which interval is it increasing?',
      f: {
        alt: 'A parabola that opens up. It crosses the x-axis at −4 and 2, and its lowest point is left of the y-axis.',
        grid: [-6, 4, -10, 4],
        fn: [{ e: 'x*x + 2*x - 8', c: 'a' }]
      },
      c: ['x > −1, or (−1, ∞)', 'x < −1, or (−∞, −1)', 'x > −9', '(−4, 2)'],
      w: [
        'Vertex x = −2/2 = −1. Right of the vertex, an up parabola rises.',
        'Left of the vertex, this graph goes DOWN. That is decreasing.',
        '−9 is the vertex\'s y. Intervals use the vertex\'s x.',
        'Those are the x-intercepts. The graph goes down and then up between them.'
      ],
      h: 'Find the vertex x with −b/2a, then read left to right.',
      sol: ['x = −2/2(1) = −1.', 'It opens up, so it rises to the right of x = −1.', 'Increasing for x > −1.'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'The graph of y = −x² + 4x + 1 is shown with its y-intercept. What is the symmetric point?',
      f: {
        alt: 'The parabola y = −x² + 4x + 1. It opens down, and the y-intercept (0, 1) is marked.',
        grid: [-2, 6, -4, 6],
        fn: [{ e: '-x*x + 4*x + 1', c: 'a' }],
        pt: [[0, 1, 'closed', '(0, 1)', 'b', 'w']]
      },
      c: ['(4, 1)', '(−4, 1)', '(2, 1)', '(1, 4)'],
      w: [
        'AOS x = −4/2(−1) = 2. (0, 1) is 2 steps left of it; mirror is 2 steps right: (4, 1).',
        'Sign error: −4/(−2) = +2, so the AOS is right of the y-axis.',
        'x = 2 is the AOS. The symmetric point is past it.',
        'The coordinates are swapped.'
      ],
      h: 'AOS: x = −b/2a. Then mirror (0, 1).',
      sol: ['x = −4/2(−1) = −4/(−2) = 2.', 'From 0 to 2 is 2 steps; 2 more: x = 4.', 'Symmetric point (4, 1).'],
      lvl: 1
    },
    {
      t: '2.4',
      q: 'The graph of y = ax² + bx + c is shown. Which is true?',
      f: {
        alt: 'A parabola that opens up. Its lowest point is right of the y-axis and below the x-axis, and it crosses the y-axis just below the x-axis.',
        grid: [-2, 4, -4, 5],
        fn: [{ e: '2*x*x - 4*x - 1', c: 'a' }]
      },
      c: [
        'a is positive and c = −1',
        'a is negative and c = −1',
        'a is positive and c = −3',
        'a is negative and c = 1'
      ],
      w: [
        'It opens up, so a > 0. It crosses the y-axis at −1, so c = −1.',
        'It opens up, so a is positive.',
        '−3 is the vertex\'s y. c is where the graph crosses the y-axis.',
        'It opens up (a > 0) and crosses the y-axis below 0.'
      ],
      h: 'Direction tells the sign of a. The y-intercept is c.',
      sol: ['Opens up: a > 0.', 'Crosses the y-axis at (0, −1): c = −1.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A rocket is launched from a roof. Use the graph. How high is the roof?',
      f: {
        alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
        grid: [-0.5, 8, -20, 220],
        step: [1, 20],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
        pt: [
          [0, 96, 'closed', '(0, 96)', 'b', 'e'],
          [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
          [6, 0, 'closed', '(6, 0)', 'b', 'nw']
        ]
      },
      c: ['96 feet', '2.5 feet', '196 feet', '0 feet'],
      w: [
        'The launch height is the y-intercept (0, 96): at t = 0 the rocket is 96 feet up.',
        '2.5 is a TIME (the x of the vertex), not a height.',
        '196 feet is the maximum height (the vertex), not where it started.',
        'The rocket starts on a roof, not on the ground. Look at t = 0.'
      ],
      h: 'Launch height = y-intercept.',
      sol: ['At t = 0, the height is 96.', 'The roof is 96 feet high.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A rocket is launched from a roof. Use the graph. What is its maximum height, and when does it get there?',
      f: {
        alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
        grid: [-0.5, 8, -20, 220],
        step: [1, 20],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
        pt: [
          [0, 96, 'closed', '(0, 96)', 'b', 'e'],
          [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
          [6, 0, 'closed', '(6, 0)', 'b', 'nw']
        ]
      },
      c: ['196 feet, at 2.5 seconds', '2.5 feet, at 196 seconds', '96 feet, at 0 seconds', '196 feet, at 6 seconds'],
      w: [
        'Maximum = vertex (2.5, 196): vertex → y is how high, vertex → x is when.',
        'The x and y were mixed up. x is time; y is height.',
        'That is the launch height (y-intercept), not the top.',
        'At 6 seconds it hits the ground. The top is at 2.5 seconds.'
      ],
      h: 'Maximum height → vertex.',
      sol: ['The vertex is (2.5, 196).', 'Highest point: 196 feet, at 2.5 seconds.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A rocket is launched from a roof. Use the graph. When does it hit the ground?',
      f: {
        alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
        grid: [-0.5, 8, -20, 220],
        step: [1, 20],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
        pt: [
          [0, 96, 'closed', '(0, 96)', 'b', 'e'],
          [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
          [6, 0, 'closed', '(6, 0)', 'b', 'nw']
        ]
      },
      c: ['At 6 seconds', 'At 5 seconds', 'At 2.5 seconds', 'At 96 seconds'],
      w: [
        'Hits the ground → x-int. The curve reaches height 0 at t = 6.',
        'Doubling 2.5 only works if it starts on the ground. It started on a roof, so it falls farther.',
        'That is when it is highest.',
        '96 is the starting height in feet, not a time.'
      ],
      h: '"Hits the ground" means height = 0.',
      sol: ['Find where the curve meets the t-axis: (6, 0).', 'It lands at 6 seconds.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A rocket is launched from a roof. Use the graph. At what times is the rocket 96 feet high?',
      f: {
        alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
        grid: [-0.5, 8, -20, 220],
        step: [1, 20],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
        pt: [
          [0, 96, 'closed', '(0, 96)', 'b', 'e'],
          [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
          [6, 0, 'closed', '(6, 0)', 'b', 'nw']
        ]
      },
      c: ['At 0 seconds and 5 seconds', 'At 0 seconds only', 'At 0 seconds and 6 seconds', 'At 2.5 seconds'],
      w: [
        '(0, 96) is 2.5 seconds left of the vertex, so its symmetric point is 2.5 seconds right: t = 5.',
        'It passes 96 feet again on the way down. Use symmetry around t = 2.5.',
        'At 6 seconds it is on the ground (height 0).',
        'At 2.5 seconds it is at the top, 196 feet.'
      ],
      h: 'A height below the top happens twice: going up and coming down.',
      sol: ['It is 96 feet at t = 0.', 'AOS t = 2.5. Symmetric point: 2.5 + 2.5 = 5.', 'Times: 0 s and 5 s.'],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A rocket is launched from a roof. Use the graph. Which times make sense for this model?',
      f: {
        alt: 'A graph of a rocket\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 96), rises to its highest point at (2.5, 196), and comes down to the time axis at (6, 0).',
        grid: [-0.5, 8, -20, 220],
        step: [1, 20],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 80*x + 96', c: 'a', d: [0, 6], l: 'none', r: 'none' }],
        pt: [
          [0, 96, 'closed', '(0, 96)', 'b', 'e'],
          [2.5, 196, 'closed', '(2.5, 196)', 'b', 'n'],
          [6, 0, 'closed', '(6, 0)', 'b', 'nw']
        ]
      },
      c: ['0 ≤ t ≤ 6', 'All real numbers', '0 ≤ t ≤ 196', 't ≥ 0'],
      w: [
        'The rocket\'s flight starts at t = 0 and ends when it lands at t = 6.',
        'Negative times (before launch) and times after it lands do not make sense here.',
        '196 is a height, not a time.',
        'After 6 seconds it is on the ground, and the model would give negative heights.'
      ],
      h: 'From launch to landing.',
      sol: ['Launch: t = 0. Landing: t = 6.', 'Times that make sense: 0 ≤ t ≤ 6.'],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A ball is thrown up. Its height is h(t) = −16t² + 64t + 5, in feet, t seconds after it is thrown. When does it reach its maximum height?',
      c: ['At 2 seconds', 'At 4 seconds', 'At 69 seconds', 'At 5 seconds'],
      w: [
        '"When ... maximum" → vertex → x. t = −64/2(−16) = −64/(−32) = 2.',
        '4 seconds is close to when it lands, not when it is highest.',
        '69 is the maximum HEIGHT in feet (vertex → y), not the time.',
        '5 is c, the starting height in feet.'
      ],
      h: 'When → vertex → x. Use x = −b/2a.',
      sol: ['a = −16, b = 64.', 't = −64/2(−16) = −64/(−32) = 2 seconds.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A ball is thrown up. Its height is h(t) = −16t² + 64t + 5, in feet, t seconds after it is thrown. What is its maximum height?',
      c: ['69 feet', '2 feet', '197 feet', '5 feet'],
      w: [
        'Vertex → y: h(2) = −16(4) + 128 + 5 = −64 + 128 + 5 = 69.',
        '2 is the time of the maximum (vertex → x). The question asks how high.',
        '−16(2)² is −64, not +64. Square first, then multiply by −16.',
        '5 feet is where it started (the y-intercept).'
      ],
      h: 'Maximum height → vertex → y. Find t first, then h(t).',
      sol: ['t = −64/2(−16) = 2.', 'h(2) = −16(2)² + 64(2) + 5 = −16(4) + 128 + 5.', '= −64 + 128 + 5 = 69 feet.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A ball is thrown up. Its height is h(t) = −16t² + 64t + 5, in feet, t seconds after it is thrown. How high is the ball after 1 second?',
      c: ['53 feet', '85 feet', '69 feet', '1 foot'],
      w: [
        '"1 second" → x = 1. h(1) = −16 + 64 + 5 = 53.',
        '−16(1)² is −16, not +16.',
        '69 feet is the maximum, at 2 seconds, not at 1 second.',
        '1 is the time. The answer is h(1), a height.'
      ],
      h: 'Plug in t = 1.',
      sol: ['h(1) = −16(1)² + 64(1) + 5.', '= −16 + 64 + 5 = 53 feet.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A ball is thrown up. Its height is h(t) = −16t² + 64t + 5, in feet, t seconds after it is thrown. When does it hit the ground? Round to the nearest hundredth.',
      c: ['At about 4.08 seconds', 'At 4.00 seconds', 'At 2.00 seconds', 'At about −0.08 seconds'],
      w: [
        '"Hits the ground" → x-int. Graph it in Desmos and click where it crosses the positive x-axis: about 4.08.',
        'h(4) = −256 + 256 + 5 = 5. At 4 seconds it is still 5 feet up.',
        'That is when it is highest.',
        'This is the negative x-intercept. Time before the throw does not make sense.'
      ],
      h: 'Hits the ground: h = 0. Use the positive x-intercept.',
      sol: [
        'Graph y = −16x² + 64x + 5 in Desmos.',
        'Click the x-intercepts: about −0.08 and 4.08.',
        'Only the positive one makes sense: about 4.08 seconds.'
      ],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A ball is thrown up. Its height is h(t) = −16t² + 64t + 5, in feet, t seconds after it is thrown. When is the ball 50 feet high? Round to the nearest hundredth.',
      c: ['At about 0.91 s and 3.09 s', 'At about 0.91 s only', 'At about 1.06 s and 2.94 s', 'At 50 seconds'],
      w: [
        '"Height of 50" → y = 50. In Desmos, graph y = 50 too and click both crossings: once going up and once coming down.',
        'It is 50 feet high twice: on the way up and on the way down.',
        'This left off the + 5 (the starting height).',
        '50 is the height. The answer is the time(s).'
      ],
      h: 'Set h(t) = 50. There should be two times.',
      sol: [
        'In Desmos: y = −16x² + 64x + 5 and y = 50.',
        'Click where they cross: x ≈ 0.91 and x ≈ 3.09.',
        'It is 50 feet high at about 0.91 s (going up) and 3.09 s (coming down).'
      ],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A soccer ball is kicked up from a 2-meter-high wall. Its height is h(t) = −4.9t² + 12t + 2, in meters, after t seconds. Find h(0.4) and say what it means. Round to the nearest hundredth.',
      c: [
        'h(0.4) ≈ 6.02: 0.4 seconds after the kick, the ball is about 6.02 meters high',
        'h(0.4) ≈ 6.02: the ball is 0.4 meters high after 6.02 seconds',
        'h(0.4) ≈ 7.58: 0.4 seconds after the kick, the ball is about 7.58 meters high',
        'h(0.4) ≈ 6.02: the ball lands 6.02 meters away'
      ],
      w: [
        '−4.9(0.16) + 12(0.4) + 2 = −0.784 + 4.8 + 2 = 6.016 ≈ 6.02. The input is a time; the output is a height.',
        'The time and the height are swapped. t = 0.4 is the time.',
        '−4.9(0.4)² is −0.784, not +0.784.',
        'h(t) gives a height, not a distance or a landing spot.'
      ],
      h: 'Plug in t = 0.4. t is the time in seconds; h is the height in meters.',
      sol: [
        'h(0.4) = −4.9(0.4)² + 12(0.4) + 2.',
        '= −4.9(0.16) + 4.8 + 2 = −0.784 + 4.8 + 2 = 6.016.',
        'About 6.02 meters high at 0.4 seconds.'
      ],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A soccer ball is kicked up from a 2-meter-high wall. Its height is h(t) = −4.9t² + 12t + 2, in meters, after t seconds. What is its maximum height, and when? Round to the nearest hundredth.',
      c: [
        'About 9.35 meters, at about 1.22 seconds',
        'About 1.22 meters, at about 9.35 seconds',
        '2 meters, at 0 seconds',
        'About 9.35 meters, at about 2.61 seconds'
      ],
      w: [
        't = −12/2(−4.9) = 12/9.8 ≈ 1.2245. h(1.2245) ≈ 9.3469 ≈ 9.35.',
        'The height and the time are swapped. Vertex → x is when; vertex → y is how high.',
        'That is the starting height (the y-intercept).',
        'About 2.61 seconds is when it lands. The top is at about 1.22 seconds.'
      ],
      h: 'Maximum → vertex. x = −b/2a for the time, then plug in.',
      sol: [
        't = −12/2(−4.9) = −12/(−9.8) ≈ 1.2245 seconds.',
        'Plug in (or click the top in Desmos): h ≈ 9.3469.',
        'About 9.35 meters at about 1.22 seconds.'
      ],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A soccer ball is kicked up from a 2-meter-high wall. Its height is h(t) = −4.9t² + 12t + 2, in meters, after t seconds. When does it hit the ground? Round to the nearest hundredth.',
      c: ['At about 2.61 seconds', 'At about 1.22 seconds', 'At about 2.45 seconds', 'At 2 seconds'],
      w: [
        'Hits the ground → x-int. In Desmos, the positive x-intercept is about 2.61.',
        'That is when it is highest.',
        'Doubling the time of the top only works if it starts on the ground. It starts 2 m up, so it lands a little later.',
        '2 is the starting height in meters.'
      ],
      h: 'Set h = 0 and use the positive answer.',
      sol: [
        'Graph y = −4.9x² + 12x + 2 in Desmos.',
        'Click the positive x-intercept: about 2.61.',
        'It lands at about 2.61 seconds.'
      ],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A ball is kicked from the ground. The graph shows its path. How high does it go, and how far away does it land?',
      f: {
        alt: 'The path of a kicked ball. Distance in meters is across the bottom and height in meters goes up the side. The path starts at the origin, rises to its highest point, and comes back down to the ground.',
        grid: [-1, 10, -1, 5],
        ax: ['distance (m)', 'height (m)'],
        fn: [{ e: '-0.25*(x - 4)*(x - 4) + 4', c: 'a', d: [0, 8], l: 'none', r: 'none' }],
        pt: [[0, 0, 'closed', '', 'b', 'ne'], [4, 4, 'closed', '', 'b', 'ne'], [8, 0, 'closed', '', 'b', 'ne']]
      },
      c: [
        '4 m high; it lands 8 m away',
        '8 m high; it lands 4 m away',
        '4 m high; it lands 4 m away',
        '4 m high; it lands 0 m away'
      ],
      w: [
        'The vertex (4, 4) gives the top: 4 m high. The other x-intercept (8, 0) is where it lands.',
        'Height is the y (up). Distance is the x (across). These are swapped.',
        '4 m away is where it is highest. It lands at the x-intercept, 8 m.',
        '(0, 0) is where it was kicked.'
      ],
      h: 'Highest → vertex → y. Lands → x-intercept.',
      sol: ['Vertex: (4, 4), so 4 m high.', 'x-intercepts: 0 (the kick) and 8 (the landing).', 'It lands 8 m away.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A water balloon is tossed from a balcony. Use the graph. How high is the balcony?',
      f: {
        alt: 'A water balloon\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 32), rises a little to (0.5, 36), and comes down to the time axis at (2, 0).',
        grid: [-0.5, 3, -4, 40],
        step: [0.5, 4],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 16*x + 32', c: 'a', d: [0, 2], l: 'none', r: 'none' }],
        pt: [
          [0, 32, 'closed', '(0, 32)', 'b', 'e'],
          [0.5, 36, 'closed', '(0.5, 36)', 'b', 'ne'],
          [2, 0, 'closed', '(2, 0)', 'b', 'nw']
        ]
      },
      c: ['32 feet', '36 feet', '0.5 feet', '2 feet'],
      w: [
        'The starting height is the y-intercept (0, 32).',
        '36 feet is the highest point, a little after the toss.',
        '0.5 is a time (seconds), the vertex\'s x.',
        '2 is the time it lands.'
      ],
      h: 'Starting height → y-intercept.',
      sol: ['At t = 0, h = 32.', 'The balcony is 32 feet high.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A water balloon is tossed from a balcony. Use the graph. How long is it in the air?',
      f: {
        alt: 'A water balloon\'s height over time. Time in seconds is across the bottom and height in feet goes up the side. The curve starts on the y-axis at (0, 32), rises a little to (0.5, 36), and comes down to the time axis at (2, 0).',
        grid: [-0.5, 3, -4, 40],
        step: [0.5, 4],
        ax: ['t (seconds)', 'h (feet)'],
        fn: [{ e: '-16*x*x + 16*x + 32', c: 'a', d: [0, 2], l: 'none', r: 'none' }],
        pt: [
          [0, 32, 'closed', '(0, 32)', 'b', 'e'],
          [0.5, 36, 'closed', '(0.5, 36)', 'b', 'ne'],
          [2, 0, 'closed', '(2, 0)', 'b', 'nw']
        ]
      },
      c: ['2 seconds', '0.5 seconds', '1 second', '36 seconds'],
      w: [
        'It is tossed at t = 0 and lands (x-int) at t = 2.',
        'At 0.5 seconds it is at the top, not landing.',
        'Doubling 0.5 only works when it starts on the ground. It starts 32 feet up.',
        '36 is the maximum height in feet.'
      ],
      h: 'In the air from launch (t = 0) until it hits the ground (x-int).',
      sol: ['Lands at (2, 0).', 'In the air for 2 seconds.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'A school store\'s weekly profit from hoodies is P(x) = −2x² + 40x − 50 dollars, where x is the price in dollars. What price gives the most profit?',
      c: ['$10', '$150', '$20', '$40'],
      w: [
        'The most profit is at the vertex. Price → vertex → x: x = −40/2(−2) = 10.',
        '$150 is the most PROFIT (vertex → y). The question asks for the price.',
        'This divided by 2 instead of 2a = −4. (Then forgot the sign.)',
        '40 is b. Use x = −b/2a.'
      ],
      h: 'Most profit → vertex. "Which price" is the x.',
      sol: ['x = −40/2(−2) = −40/(−4) = 10.', 'A price of $10 gives the most profit.'],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A school store\'s weekly profit from hoodies is P(x) = −2x² + 40x − 50 dollars, where x is the price in dollars. What is the most profit the store can make in a week?',
      c: ['$150', '$550', '$200', '$10'],
      w: [
        'P(10) = −2(100) + 400 − 50 = −200 + 400 − 50 = 150.',
        '−2(10)² is −200, not +200.',
        'The − 50 at the end was left off.',
        '$10 is the best price (vertex → x), not the profit.'
      ],
      h: 'Find the price first (x = −b/2a), then plug it in.',
      sol: ['Best price: x = 10.', 'P(10) = −2(10)² + 40(10) − 50 = −200 + 400 − 50 = 150.', 'The most profit is $150.'],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'A word problem asks, "When does the ball hit the ground?" Which key feature answers it?',
      c: ['The x of the positive x-intercept', 'The x of the vertex', 'The y of the vertex', 'The y-intercept'],
      w: [
        '"Hits the ground" → x-int. Its x is the time.',
        'The vertex x tells when it is HIGHEST.',
        'The vertex y tells HOW HIGH it goes.',
        'The y-intercept is the starting height.'
      ],
      h: 'On the ground, the height is 0.',
      sol: ['Height 0 means the graph is on the x-axis.', 'The positive x-intercept tells when it lands.'],
      lvl: 1
    },
    {
      t: '2.5',
      q: 'On the moon, an astronaut tosses a rock up. Its height is h(t) = −2.7t² + 13.5t + 4, in feet. What is its maximum height, to the nearest tenth?',
      c: ['20.9 feet', '2.5 feet', '54.6 feet', '4 feet'],
      w: [
        't = −13.5/2(−2.7) = 2.5. h(2.5) = −16.875 + 33.75 + 4 = 20.875 ≈ 20.9.',
        '2.5 is the time of the maximum (vertex → x), not the height.',
        '−2.7(2.5)² is −16.875, not +16.875.',
        '4 feet is the starting height.'
      ],
      h: 'Maximum height → vertex → y.',
      sol: [
        't = −13.5/2(−2.7) = −13.5/(−5.4) = 2.5.',
        'h(2.5) = −2.7(6.25) + 13.5(2.5) + 4 = −16.875 + 33.75 + 4 = 20.875.',
        'About 20.9 feet.'
      ],
      lvl: 2
    },
    {
      t: '2.5',
      q: 'The graph shows the water from a fountain jet. How far from the nozzle does the water land, and how high does it get?',
      f: {
        alt: 'The path of water from a fountain jet. Distance from the nozzle in feet is across the bottom, and height in feet goes up the side. The water leaves the nozzle at ground level, arcs up, and comes back down to the ground.',
        grid: [-1, 11, -1, 10],
        ax: ['distance (ft)', 'height (ft)'],
        fn: [{ e: '-0.5*x*x + 4*x', c: 'a', d: [0, 8], l: 'none', r: 'none' }],
        pt: [[0, 0, 'closed', '', 'b', 'ne'], [4, 8, 'closed', '', 'b', 'ne'], [8, 0, 'closed', '', 'b', 'ne']]
      },
      c: [
        'It lands 8 ft away and gets 8 ft high',
        'It lands 4 ft away and gets 8 ft high',
        'It lands 8 ft away and gets 4 ft high',
        'It lands 16 ft away and gets 8 ft high'
      ],
      w: [
        'The x-intercept (8, 0) is where it lands. The vertex (4, 8) is the top: 8 ft high.',
        '4 ft away is where the water is highest. It lands at the x-intercept.',
        '4 is the vertex\'s x (distance). The height is the vertex\'s y.',
        'Read where the curve meets the ground: x = 8.'
      ],
      h: 'Lands → x-intercept. How high → vertex → y.',
      sol: ['x-intercepts: 0 (the nozzle) and 8 (where it lands).', 'Vertex (4, 8): 8 ft high.'],
      lvl: 1
    }
  ]
};
