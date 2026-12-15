/* asl.cool/apush — Chart stories (2026-12-13). Animated charts built from official numbers: bars grow, lines draw in, and a year
   slider moves a cursor across the chart. "Notice and wonder" notes step through the chart, then 3 questions with teaching feedback.
   Routes: #charts (all charts), #charts/<id>. Teacher Portal id: 'charts'. Period locks: a chart shows if any of its periods is open.
   Saved on this device only: store.acts.charts[id] = { seen, right, of }. Plain ES5, no libraries, no network calls.
   Every number is copied from the official source named on its chart (checked 2026-12-13):
   - Census Bureau, Historical Statistics of the United States, Colonial Times to 1970 (1975): K 554 cotton, U 212 tariffs, D 86 unemployment, D 951 unions
   - Census Bureau working papers 56 (race, 1790-1990) and 29 (foreign born, 1850-1990); 1990 census CPH-2-1 (urban)
   - DHS 2022 Yearbook of Immigration Statistics, Table 2; BLS (union membership; women's labor force databook, Table 2); OMB via FRED (FYONGDA188S) */
(function () {
  US.ACTS = US.ACTS || {};
  function C() { return US.core; }
  function E(t) { return C().esc(t); }
  function S(t, l) { return C().sayBtn(t, l); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var HUB = ['#charts', 'Chart stories'];
  var COL = { pink: '#f2668b', yellow: '#f5c537', green: '#3ecf8e', purple: '#a685f2', blue: '#4ab0f5', orange: '#ff9f43', cyan: '#5ee0e0' };

  function com(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var FMT = {
    pct1: function (v) { return v.toFixed(1) + '%'; },
    pct2: function (v) { return v.toFixed(2) + '%'; },
    kbales: function (v) { return com(v) + ' thousand bales'; },
    people: function (v) { return com(v) + ' people'; },
    mil2: function (v) { return (v / 1e6).toFixed(2) + ' million people'; }
  };
  var TICK = {
    pct: function (v) { return v + '%'; },
    com: function (v) { return com(v); },
    mil: function (v) { return v === 0 ? '0' : (v / 1e6) + 'M'; }
  };
  function pts(xs, ys) { return xs.map(function (x, i) { return [x, ys[i]]; }); }

  /* ---------- data ---------- */
  var IMM_X = [1820, 1830, 1840, 1850, 1860, 1870, 1880, 1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010];
  // DHS 2022 Yearbook, Table 2, by decade (fiscal years): Europe, Asia, America, Africa, Oceania, Not specified
  var IMM = [[99618, 34, 9656, 19, 2, 19173], [422853, 55, 31911, 66, 1, 83495], [1369423, 121, 50527, 67, 3, 7196], [2622617, 36080, 84201, 104, 110, 71442], [1880389, 54408, 130427, 458, 107, 15472],
    [2252050, 134071, 345889, 441, 9094, 592], [4638684, 71152, 529845, 768, 7341, 778], [3576411, 61304, 38756, 432, 3279, 14112], [7572569, 300441, 277882, 6326, 11677, 33493], [4985411, 269736, 1070539, 8867, 12339, 488],
    [2560340, 126740, 1591278, 6362, 9860, 930], [444404, 19292, 230319, 2120, 3240, 0], [472524, 34532, 328435, 6720, 14262, 135], [1404973, 135844, 921644, 13016, 11319, 12472], [1133443, 358563, 1674185, 23780, 23659, 119],
    [826327, 1406526, 1903636, 71405, 39983, 326], [669694, 2391356, 2694504, 141987, 41432, 305406], [1349219, 2859899, 5137142, 346410, 56800, 25928], [1349609, 3470835, 4441529, 759734, 65793, 211930], [906816, 4062777, 4433094, 1037674, 59663, 133422]];
  var IMM_TOT = [128502, 538381, 1427337, 2814554, 2081261, 2742137, 5248568, 3694294, 8202388, 6347380, 4295510, 699375, 856608, 2499268, 3213749, 4248203, 6244379, 9775398, 10299430, 10633446];
  function immSeries(col) { return IMM_X.map(function (x, i) { return [x, col === 'other' ? IMM[i][4] + IMM[i][5] : IMM[i][col]]; }); }

  var MIG_X = [1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970];
  var MIG_US = [8833994, 9827763, 10463131, 11891143, 12865518, 15042286, 18871831, 22580289];   // WP-56 Table 1, Black population (1960 includes Alaska and Hawaii)
  var MIG_S = [7922969, 8749427, 8912231, 9361577, 9904619, 10225407, 11311607, 11969961];       // WP-56 Table 4, South Region, Black population

  var TARIFF = [[1821, 45.00], [1822, 37.16], [1823, 46.04], [1824, 50.26], [1825, 50.54], [1826, 49.26], [1827, 53.76], [1828, 47.59], [1829, 54.17], [1830, 61.69], [1831, 47.38], [1832, 42.96], [1833, 38.25], [1834, 40.19], [1835, 40.38], [1836, 34.94], [1837, 29.19], [1838, 41.33], [1839, 31.77], [1840, 34.39],
    [1841, 34.56], [1842, 25.81], [1844, 36.88], [1845, 34.45], [1846, 33.35], [1847, 28.02], [1848, 26.28], [1849, 26.11], [1850, 27.14], [1851, 26.63], [1852, 27.38], [1853, 25.94], [1854, 25.61], [1855, 26.83], [1856, 26.05], [1857, 22.45], [1858, 22.44], [1859, 19.56], [1860, 19.67],
    [1861, 18.84], [1862, 36.20], [1863, 32.62], [1864, 36.69], [1865, 47.56], [1866, 48.33], [1867, 46.66], [1868, 48.70], [1869, 47.37], [1870, 47.13], [1871, 44.04], [1872, 41.46], [1873, 38.12], [1874, 38.58], [1875, 40.66], [1876, 44.76], [1877, 42.91], [1878, 42.77], [1879, 44.90], [1880, 43.54],
    [1881, 43.23], [1882, 42.71], [1883, 42.61], [1884, 41.67], [1885, 46.05], [1886, 45.78], [1887, 47.57], [1888, 46.15], [1889, 45.49], [1890, 44.63], [1891, 46.50], [1892, 48.98], [1893, 49.75], [1894, 50.29], [1895, 42.19], [1896, 40.18], [1897, 42.41], [1898, 49.20], [1899, 52.38], [1900, 49.46],
    [1901, 49.83], [1902, 49.97], [1903, 49.20], [1904, 48.92], [1905, 45.33], [1906, 44.22], [1907, 42.60], [1908, 42.98], [1909, 43.19], [1910, 41.56], [1911, 41.27], [1912, 40.16], [1913, 40.08], [1914, 37.63], [1915, 33.46], [1916, 28.80], [1917, 26.28], [1918, 23.65], [1919, 21.27], [1920, 16.40],
    [1921, 29.46], [1922, 38.07], [1923, 36.17], [1924, 36.53], [1925, 37.61], [1926, 39.34], [1927, 38.76], [1928, 38.76], [1929, 40.10], [1930, 44.71], [1931, 53.21], [1932, 59.06], [1933, 53.58], [1934, 46.70], [1935, 42.88], [1936, 39.28], [1937, 37.80], [1938, 39.30], [1939, 37.33], [1940, 35.63]];

  // OMB outlays as % of GDP, fiscal years 1930-2024 (FRED FYONGDA188S), rounded to one decimal
  var FED_RAW = [3.60243, 4.62198, 7.82736, 8.04493, 9.79192, 8.63674, 9.69940, 8.15027, 7.83039, 9.78306, 9.20126, 10.55843, 21.17299, 38.68104, 40.67954, 40.66191, 24.27407, 13.81963, 10.84425, 14.25268,
    14.19552, 13.11968, 18.42593, 19.55228, 18.14241, 16.08638, 15.72038, 16.15437, 17.12386, 17.65500, 16.99743, 17.38197, 17.68788, 17.46270, 17.31701, 15.92749, 16.53918, 18.31064, 18.93731, 18.04612,
    18.22868, 18.04284, 18.03449, 17.23805, 17.43150, 19.72409, 19.84571, 19.65669, 19.50783, 19.18402, 20.68175, 21.14850, 22.30233, 22.24424, 21.09675, 21.81029, 21.62580, 20.67915, 20.32710, 20.27345,
    21.01229, 21.50371, 21.18803, 20.54930, 20.05907, 19.84021, 19.32937, 18.66635, 18.23338, 17.67014, 17.45155, 17.60403, 18.39943, 18.85313, 18.76733, 18.95789, 19.21779, 18.85203, 20.19345, 24.29659,
    22.97220, 23.09697, 21.69663, 20.46648, 19.91286, 20.15643, 20.49518, 20.29668, 19.88594, 20.64340, 30.65163, 28.71305, 24.06592, 22.04577, 22.97932];
  var FED = FED_RAW.map(function (v, i) { return [1930 + i, Math.round(v * 10) / 10]; });

  var HSUS = 'U.S. Census Bureau, Historical Statistics of the United States, Colonial Times to 1970 (1975)';
  var CH = [
    { id: 'cotton', icon: '🌱', title: 'Cotton and slavery grew together, 1790–1860', p: [4, 5], kind: 'bar',
      intro: 'By the 1830s cotton was the country’s leading export, and enslaved people were forced to grow most of it. Watch both charts grow, then move the year slider to compare them.',
      x: { min: 1784, max: 1866, ticks: [1790, 1800, 1810, 1820, 1830, 1840, 1850, 1860] },
      panels: [{ label: 'Cotton grown (thousands of 500-pound bales)', sl: 'Cotton (thousands of bales)', yMax: 4000, yTicks: [0, 1000, 2000, 3000, 4000], tick: 'com', series: [{ name: 'Cotton grown', color: COL.yellow, fmt: 'kbales', pts: pts([1790, 1800, 1810, 1820, 1830, 1840, 1850, 1860], [3, 73, 178, 335, 732, 1348, 2136, 3841]) }] },
        { label: 'Enslaved people in the United States', sl: 'Enslaved people', yMax: 4000000, yTicks: [0, 1000000, 2000000, 3000000, 4000000], tick: 'mil', series: [{ name: 'Enslaved people', color: COL.pink, fmt: 'people', pts: pts([1790, 1800, 1810, 1820, 1830, 1840, 1850, 1860], [697681, 893602, 1191362, 1538022, 2009043, 2487355, 3204313, 3953760]) }] }],
      events: [[1793, 'Eli Whitney’s cotton gin'], [1808, 'Congress bans bringing enslaved people from abroad'], [1830, 'Indian Removal Act']],
      src: 'Sources: cotton, ' + HSUS + ', series K 554 (crop years; thousands of 500-pound bales). Enslaved people: decennial censuses 1790–1860, from U.S. Census Bureau Working Paper No. 56 (Gibson and Jung, 2002), Table 1.',
      notes: [{ x: 1800, t: 'Notice: in 1790 the United States grew only about 3,000 bales of cotton. By 1800, seven years after the cotton gin made it fast to pull seeds out of cotton, it grew about 73,000.' },
        { x: 1820, t: 'Notice: Congress banned bringing enslaved people into the country from abroad in 1808, yet the number of enslaved people kept rising, from about 1.2 million in 1810 to 1.5 million in 1820. Most of this growth came from children born into slavery.' },
        { x: 1840, t: 'Notice: the cotton crop almost doubled between 1830 and 1840, from 732 to 1,348 thousand bales. In these years the Cherokee, Muscogee (Creek), Choctaw, Chickasaw, and Seminole nations were forced west, and cotton plantations spread onto their lands.' },
        { x: 1860, t: 'Notice: by 1860, nearly 4 million people were enslaved, and the country grew about 3.8 million bales of cotton. Enslaved people were forced to clear the land, plant, pick, and pack most of it.' }],
      wonder: 'I wonder: how did the domestic slave trade force enslaved people from older states like Virginia onto the new cotton lands? Who in the North and in Britain made money from this cotton?',
      qs: [{ q: 'About how many times larger was the cotton crop in 1860 than in 1820?', c: ['About 2 times', 'About 5 times', 'More than 10 times', 'It got smaller'], a: 2,
        w: ['Look again: 1820 was 335 thousand bales and 1860 was 3,841 thousand bales. That is far more than double.', 'Look again: 3,841 divided by 335 is about 11, not 5.', 'Right: 3,841 ÷ 335 is about 11.5. The cotton crop grew more than tenfold in 40 years.', 'Look again: every bar is taller than the one before it.'] },
        { q: 'Congress banned the Atlantic slave trade in 1808. What does the chart show about the enslaved population after 1808?', c: ['It kept growing every decade.', 'It fell sharply.', 'It stayed about the same.', 'The chart has no numbers after 1808.'], a: 0,
          w: ['Right. It grew from about 1.2 million in 1810 to nearly 4 million in 1860. The ban did not end slavery; slavery grew through children born into it, and the domestic slave trade moved people south and west.', 'Not this. Every bar after 1808 is taller than the one before it.', 'Not this. It more than tripled from 1810 to 1860.', 'Not this. There are bars for 1810 through 1860.'] },
        { q: 'Which conclusion about causation do the two charts best support?', c: ['The growth of cotton and the growth of slavery were tied together.', 'The cotton gin ended the need for enslaved labor.', 'Slavery shrank as cotton grew.', 'Cotton was grown mostly in New England.'], a: 0,
          w: ['Right. As cotton spread, enslavers demanded more enslaved labor to grow it, so both charts rose together.', 'Not this. The gin cleaned cotton faster, which made growing more cotton profitable, so enslavers forced more people into the fields, not fewer.', 'Not this. Both charts rise together.', 'Not this. Cotton was grown in the South. New England built textile mills that used it.'] }] },

    { id: 'urban', icon: '🏙️', title: 'From farms to cities, 1790–1990', p: [4, 6, 7, 8], kind: 'line',
      intro: 'This line shows what share of Americans lived in towns and cities at each census. Watch it climb, then use the slider to find the turning points.',
      x: { min: 1790, max: 1990, ticks: [1790, 1830, 1870, 1910, 1950, 1990] },
      panels: [{ label: 'Percent of Americans living in urban places', sl: 'Percent living in urban places', yMax: 80, yTicks: [0, 20, 40, 60, 80], tick: 'pct', series: [{ name: 'Living in urban places', color: COL.blue, fmt: 'pct1',
        pts: [[1790, 5.1], [1800, 6.1], [1810, 7.3], [1820, 7.2], [1830, 8.8], [1840, 10.8], [1850, 15.4], [1860, 19.8], [1870, 25.7], [1880, 28.2], [1890, 35.1], [1900, 39.6], [1910, 45.6], [1920, 51.2], [1930, 56.1], [1940, 56.5], [1950, 64.0], [1960, 69.9], [1970, 73.6], [1980, 73.7], [1990, 75.2]] }] }],
      events: [[1892, 'Ellis Island opens'], [1929, 'The Great Depression begins'], [1950, 'The Census Bureau widens its definition of urban']],
      src: 'Source: U.S. Census Bureau, 1990 Census of Population and Housing, Population and Housing Unit Counts, United States (CPH-2-1), Table 4, and Urban and Rural Population: 1900 to 1990. Urban means places of 2,500 people or more; from 1950 on, the current definition also counts the built-up areas around big cities.',
      notes: [{ x: 1850, t: 'Notice: in 1790 only about 1 in 20 Americans (5.1%) lived in a town or city. By 1850 it was 15.4%, as factories, canals, and railroads grew during the Market Revolution.' },
        { x: 1920, t: 'Notice: 1920 was the first census in which more than half of Americans (51.2%) lived in urban places. Industry, immigration, and the Great Migration all fed the cities.' },
        { x: 1940, t: 'Notice: the line almost flattens between 1930 (56.1%) and 1940 (56.5%). During the Depression, factory jobs vanished and immigration slowed to a trickle.' },
        { x: 1990, t: 'Notice: by 1990, three out of four Americans lived in urban areas. After World War II, much of the growth was in suburbs, which count as urban. The new definition in 1950 also adds a few points.' }],
      wonder: 'I wonder: how did daily life change for families who moved from farms to cities? Which problems did fast-growing cities face, and how did Progressives respond?',
      qs: [{ q: 'In which census did urban Americans first become a majority?', c: ['1870', '1900', '1920', '1950'], a: 2,
        w: ['Not yet: in 1870 only 25.7% lived in urban places.', 'Close, but in 1900 it was 39.6%, still less than half.', 'Right: 51.2% in 1920, the first time more than half.', 'By 1950 it was already 64.0%. The line crossed 50% earlier, in 1920.'] },
        { q: 'Which development best explains the steep rise from 1870 to 1910?', c: ['Industrialization and immigration', 'The Homestead Act moving people onto farms', 'The Dust Bowl', 'The end of the Cold War'], a: 0,
          w: ['Right. Factory jobs drew people from farms, and millions of immigrants settled in industrial cities.', 'Not this. The Homestead Act pulled people onto farms, which would slow city growth, not speed it up.', 'Not this. The Dust Bowl happened in the 1930s.', 'Not this. The Cold War ended around 1991.'] },
        { q: 'Why did the line nearly flatten from 1930 to 1940?', c: ['The Great Depression cut factory jobs and slowed moves to cities.', 'Cities were destroyed in World War II.', 'A new law banned moving to cities.', 'The census stopped counting cities.'], a: 0,
          w: ['Right. With few jobs in cities and immigration very low, the urban share barely changed: 56.1% to 56.5%.', 'Not this. American cities were not bombed in World War II, and the United States entered the war in December 1941.', 'Not this. There was no such law.', 'Not this. The 1940 census counted cities as usual.'] }] },

    { id: 'foreignborn', icon: '🌍', title: 'Americans born in another country, 1850–2010', p: [5, 6, 7, 9], kind: 'line',
      intro: 'This line shows what share of all the people living in the United States were born in another country. Watch how laws and events bend the line.',
      x: { min: 1850, max: 2010, ticks: [1850, 1870, 1890, 1910, 1930, 1950, 1970, 1990, 2010] },
      panels: [{ label: 'Percent of the population born in another country', sl: 'Percent born in another country', yMax: 16, yTicks: [0, 4, 8, 12, 16], tick: 'pct', series: [{ name: 'Born in another country', color: COL.green, fmt: 'pct1',
        pts: [[1850, 9.7], [1860, 13.2], [1870, 14.4], [1880, 13.3], [1890, 14.8], [1900, 13.6], [1910, 14.7], [1920, 13.2], [1930, 11.6], [1940, 8.8], [1950, 6.9], [1960, 5.4], [1970, 4.7], [1980, 6.2], [1990, 7.9], [2000, 11.1], [2010, 12.9]] }] }],
      events: [[1882, 'Chinese Exclusion Act'], [1924, 'Immigration Act of 1924 sets quotas'], [1965, 'Immigration and Nationality Act ends the quotas']],
      src: 'Sources: U.S. Census Bureau. 1850–1990: Working Paper No. 29 (Gibson and Lennon, 1999), Table 1. 2000: Census 2000. 2010: 2010 American Community Survey. For 1850 and 1860, birthplace was not recorded for enslaved people, and the Census Bureau counts them as born in the United States.',
      notes: [{ x: 1890, t: 'Notice: from 1860 to 1920, about 13 to 15 out of every 100 people in the United States were born in another country. The highest point on this chart is 1890, at 14.8%.' },
        { x: 1970, t: 'Notice: after the Immigration Act of 1924 set strict quotas, the share fell for decades, to a low of 4.7% in 1970. The Depression and World War II also slowed immigration.' },
        { x: 2010, t: 'Notice: after the Immigration and Nationality Act of 1965 ended the national-origins quotas, the share climbed again, to 12.9% in 2010, close to the levels of 1900 to 1920.' }],
      wonder: 'I wonder: how did Americans’ arguments about immigration in the 1920s compare with the arguments in the 2000s?',
      qs: [{ q: 'Which year on the chart has the lowest share of people born in another country?', c: ['1850', '1920', '1970', '2010'], a: 2,
        w: ['Not this: 1850 was 9.7%.', 'Not this: 1920 was 13.2%, still high.', 'Right: 4.7% in 1970, after decades of strict quotas.', 'Not this: 2010 was 12.9%, near the old highs.'] },
        { q: 'Which law best explains the long decline after 1930?', c: ['The Immigration Act of 1924', 'The Homestead Act of 1862', 'The Immigration and Nationality Act of 1965', 'The Civil Rights Act of 1964'], a: 0,
          w: ['Right. Its national-origins quotas sharply cut immigration, especially from southern and eastern Europe, and banned immigration from Asia.', 'Not this. The Homestead Act gave out farmland. It did not limit immigration.', 'Not this. The 1965 law ended the quotas, and the line goes up after it.', 'Not this. The Civil Rights Act was about discrimination, not immigration.'] },
        { q: 'Compare 1910 and 2010. Which statement is accurate?', c: ['The shares were similar (14.7% and 12.9%), but most immigrants in 2010 came from Latin America and Asia instead of Europe.', 'The share in 2010 was more than twice the share in 1910.', 'Both years had almost no immigrants.', 'In both years, most immigrants came from Europe.'], a: 0,
          w: ['Right. The share was similar, but where people came from changed, a key continuity-and-change point for Period 9.', 'Not this. 12.9% is a little lower than 14.7%.', 'Not this. Both years are near the highest points on the chart.', 'Not this. In 2010 most people born abroad came from Latin America and Asia.'] }] },

    { id: 'immigration', icon: '🚢', title: 'Where immigrants came from, by decade, 1820s–2010s', p: [4, 5, 6, 7, 8, 9], kind: 'stack',
      intro: 'Each bar shows how many people became legal permanent residents in one decade. The colors show the region they last lived in. Watch the colors change over time.',
      x: { min: 1820, max: 2020, ticks: [1820, 1860, 1900, 1940, 1980, 2010], bar: 'decade' },
      panels: [{ label: 'New legal permanent residents per decade', sl: 'New permanent residents per decade', yMax: 12000000, yTicks: [0, 3000000, 6000000, 9000000, 12000000], tick: 'mil', stack: true, series: [
        { name: 'Europe', color: COL.blue, fmt: 'people', pts: immSeries(0) },
        { name: 'The Americas', color: COL.yellow, fmt: 'people', pts: immSeries(2) },
        { name: 'Asia', color: COL.pink, fmt: 'people', pts: immSeries(1) },
        { name: 'Africa', color: COL.green, fmt: 'people', pts: immSeries(3) },
        { name: 'Oceania and not recorded', color: COL.purple, fmt: 'people', pts: immSeries('other') }] }],
      total: IMM_TOT,
      events: [[1882, 'Chinese Exclusion Act'], [1924, 'Immigration Act of 1924'], [1965, 'Immigration and Nationality Act'], [1986, 'Immigration Reform and Control Act']],
      src: 'Source: U.S. Department of Homeland Security, 2022 Yearbook of Immigration Statistics, Table 2 (persons obtaining lawful permanent resident status by region of last residence, fiscal years). Before 1906 the records show country of origin. No data were recorded for Canada or Mexico from 1886 to 1893, and land arrivals were not fully counted until 1908, so some Americas bars are too short.',
      notes: [{ x: 1850, t: 'Notice: in the 1840s and 1850s, Irish families fleeing the famine and Germans fleeing hard times and failed revolutions made Europe almost the only source.' },
        { x: 1900, t: 'Notice: the 1900s bar is the tallest before the 1990s: about 8.2 million people, most of them “new immigrants” from southern and eastern Europe, such as Italians, Poles, and Jewish families from the Russian Empire.' },
        { x: 1930, t: 'Notice: only about 700,000 people came in the whole 1930s, after the 1924 quotas and during the Great Depression.' },
        { x: 1990, t: 'Notice: after 1965 ended the quotas, most newcomers came from the Americas and Asia. The 1990s bar is extra tall partly because about 2.7 million people already living here gained legal status under the 1986 Immigration Reform and Control Act.' }],
      wonder: 'I wonder: why did the region people came from change so much after 1965? How did each wave of immigrants change American cities and culture?',
      qs: [{ q: 'In which decade did the most immigrants come from Europe?', c: ['1850s', '1880s', '1900s', '1990s'], a: 2,
        w: ['Not this: about 2.6 million came from Europe in the 1850s.', 'Close: about 4.6 million came from Europe in the 1880s, but the 1900s were higher.', 'Right: about 7.6 million people came from Europe in the 1900s, the peak of the “new immigration.”', 'Not this: about 1.3 million came from Europe in the 1990s. Most newcomers then came from the Americas and Asia.'] },
        { q: 'After 1965, which regions sent the most immigrants?', c: ['The Americas and Asia', 'Europe and Africa', 'Europe only', 'Oceania'], a: 0,
          w: ['Right. Look at the yellow and pink parts of the bars from the 1970s on. The 1965 law ended quotas that had favored northern and western Europe.', 'Not this. Africa grew, but the Americas and Asia were much larger.', 'Not this. Europe’s share became small after 1965.', 'Not this. Oceania is a tiny slice of every bar.'] },
        { q: 'Why is the 1930s bar so short?', c: ['The 1924 quotas and the Great Depression', 'The Chinese Exclusion Act was repealed', 'World War I was being fought', 'The 1965 law closed the borders'], a: 0,
          w: ['Right. Strict quotas were in place, and with few jobs during the Depression, fewer people tried to come.', 'Not this. Repealing exclusion (in 1943) would have allowed more immigrants, not fewer.', 'Not this. World War I ended in 1918.', 'Not this. The 1965 law came 30 years later and opened immigration up.'] }] },

    { id: 'tariff', icon: '🧾', title: 'Tariff rates, 1821–1940', p: [4, 5, 6, 7], kind: 'line',
      intro: 'A tariff is a tax on imported goods. This line shows the average tax on imports that were taxed, year by year. Watch it rise and fall with each new tariff law.',
      x: { min: 1821, max: 1940, ticks: [1821, 1840, 1860, 1880, 1900, 1920, 1940] },
      panels: [{ label: 'Average tariff on taxed imports (percent of their value)', sl: 'Average tariff on taxed imports', yMax: 70, yTicks: [0, 10, 20, 30, 40, 50, 60, 70], tick: 'pct', series: [{ name: 'Average tariff on taxed imports', color: COL.purple, fmt: 'pct2', pts: TARIFF }] }],
      events: [[1828, 'Tariff of 1828 (“Tariff of Abominations”)'], [1833, 'Compromise Tariff'], [1846, 'Walker Tariff lowers rates'], [1861, 'Morrill Tariff; the Civil War'], [1890, 'McKinley Tariff'], [1913, 'Underwood Tariff and the federal income tax'], [1922, 'Fordney-McCumber Tariff'], [1930, 'Hawley-Smoot Tariff'], [1934, 'Reciprocal Trade Agreements Act']],
      src: 'Source: ' + HSUS + ', series U 212: duties as a percent of the value of dutiable imports. Years end September 30 (1821–1842) and June 30 (1844–1915); calendar years from 1916. 1843 (a 9-month year) is left out. Many imports came in free, so the average on all imports was lower.',
      notes: [{ x: 1830, t: 'Notice: the highest point on the chart is 1830, at about 62%, right after the Tariff of 1828. Southern critics called it the Tariff of Abominations, and South Carolina tried to nullify the tariffs of 1828 and 1832.' },
        { x: 1860, t: 'Notice: after the Compromise Tariff of 1833 and the Walker Tariff of 1846, rates fell to below 20% by 1860.' },
        { x: 1866, t: 'Notice: during and after the Civil War, Republicans raised tariffs to pay for the war and to protect Northern industry. From 1865 to 1912, rates stayed between about 38% and 52%.' },
        { x: 1920, t: 'Notice: rates fell after the Underwood Tariff of 1913, when the new federal income tax (16th Amendment) replaced the lost money. The 1920 low also comes from high wartime prices, because many duties were a set amount per pound or per item.' },
        { x: 1932, t: 'Notice: after the Hawley-Smoot Tariff of 1930, the rate hit 59% in 1932. Other countries struck back with their own tariffs, and world trade shrank. Falling prices also pushed the percent up.' }],
      wonder: 'I wonder: why did farmers in the South and West often oppose high tariffs, while factory owners in the Northeast supported them?',
      qs: [{ q: 'Which year on the chart has the highest average tariff rate?', c: ['1830', '1861', '1899', '1932'], a: 0,
        w: ['Right: 61.69% in 1830, just after the Tariff of 1828, the tariff that led to the Nullification Crisis.', 'Not this: 1861 was one of the lowest, at 18.84%.', 'Close: 1899 was 52.38%, the high point of the Gilded Age, but 1830 was higher.', 'Close: 1932 was 59.06%, but 1830 was a little higher.'] },
        { q: 'Which group most strongly supported high tariffs from 1861 to 1912?', c: ['Republicans, to protect Northern factories', 'Southern planters who sold cotton abroad', 'Populists, to help farmers', 'Anti-imperialists, to stop trade with colonies'], a: 0,
          w: ['Right. High protective tariffs were a key Republican policy from the Morrill Tariff to the Payne-Aldrich Tariff of 1909.', 'Not this. Planters sold cotton overseas and bought imported goods, so tariffs hurt them.', 'Not this. Populists wanted lower tariffs, because tariffs raised the prices farmers paid.', 'Not this. The tariff debate was mostly about protecting American industry.'] },
        { q: 'What replaced tariff money when rates dropped after 1913?', c: ['The federal income tax', 'A national sales tax', 'Selling public land', 'The whiskey tax'], a: 0,
          w: ['Right. The 16th Amendment (1913) allowed a federal income tax, and the Underwood Tariff created one while lowering tariffs.', 'Not this. The United States has never had a national sales tax.', 'Not this. Land sales were never big enough to replace tariffs.', 'Not this. The whiskey tax was repealed in 1802.'] }] },

    { id: 'unemployment', icon: '📉', title: 'Unemployment in the Great Depression and World War II, 1929–1945', p: [7], kind: 'bar',
      intro: 'Each bar shows the percent of workers who wanted a job but could not find one. Watch the bars grow, then step through the notes.',
      x: { min: 1928.4, max: 1945.6, ticks: [1929, 1931, 1933, 1935, 1937, 1939, 1941, 1943, 1945] },
      panels: [{ label: 'Unemployment rate (percent of the civilian labor force)', sl: 'Unemployment rate', yMax: 30, yTicks: [0, 5, 10, 15, 20, 25, 30], tick: 'pct', series: [{ name: 'Unemployment rate', color: COL.orange, fmt: 'pct1',
        pts: pts([1929, 1930, 1931, 1932, 1933, 1934, 1935, 1936, 1937, 1938, 1939, 1940, 1941, 1942, 1943, 1944, 1945], [3.2, 8.7, 15.9, 23.6, 24.9, 21.7, 20.1, 16.9, 14.3, 19.0, 17.2, 14.6, 9.9, 4.7, 1.9, 1.2, 1.9]) }] }],
      events: [[1929, 'Stock market crash (October)'], [1933, 'Roosevelt takes office; the New Deal begins'], [1937, 'Spending cuts; recession of 1937–38'], [1941, 'Pearl Harbor; the U.S. enters World War II']],
      src: 'Source: ' + HSUS + ', series D 86 (Stanley Lebergott’s estimates, people 14 and older). In this series, people in government work-relief jobs, such as the WPA, count as unemployed; another estimate counts them as employed and shows lower rates in the mid-1930s.',
      notes: [{ x: 1933, t: 'Notice: unemployment jumped from 3.2% in 1929 to 24.9% in 1933, when about one out of every four workers had no job.' },
        { x: 1937, t: 'Notice: unemployment fell every year from 1933 to 1937 during the New Deal, but it was still 14.3% in 1937.' },
        { x: 1938, t: 'Notice: then it jumped back up to 19.0% in 1938, after Roosevelt cut government spending to try to balance the budget.' },
        { x: 1944, t: 'Notice: as factories turned to war production and millions joined the military, unemployment fell to 1.2% in 1944.' }],
      wonder: 'I wonder: did the New Deal end the Depression, or did World War II? What would each side point to on this chart?',
      qs: [{ q: 'In which year was unemployment highest?', c: ['1929', '1932', '1933', '1938'], a: 2,
        w: ['Not this: 1929 was 3.2%, before the worst of the Depression.', 'Close: 1932 was 23.6%, but 1933 was higher.', 'Right: 24.9% in 1933, the worst year of the Depression.', 'Not this: 1938 rose to 19.0%, but that is lower than 1933.'] },
        { q: 'What best explains the rise from 1937 to 1938?', c: ['Cuts in government spending and tighter money', 'The stock market crash of 1929', 'The start of World War II', 'The end of the Dust Bowl'], a: 0,
          w: ['Right. Roosevelt cut spending to balance the budget, and the Federal Reserve tightened money, so the recovery stalled. This “Roosevelt recession” is used to argue that government spending was helping.', 'Not this. The crash was eight years earlier.', 'Not this. War production lowered unemployment; it did not raise it.', 'Not this. The Dust Bowl affected farm regions; it does not explain a sudden national jump in 1938.'] },
        { q: 'What finally brought unemployment below 5 percent?', c: ['War production and the draft during World War II', 'The first New Deal laws of 1933', 'The Social Security Act', 'The Hawley-Smoot Tariff'], a: 0,
          w: ['Right. It fell to 4.7% in 1942 and 1.2% in 1944, as factories made weapons and millions served in the military.', 'Not this. Unemployment was still above 14% through 1940.', 'Not this. Social Security (1935) gave pensions and unemployment insurance; it did not create millions of jobs.', 'Not this. Hawley-Smoot (1930) came as unemployment was rising.'] }] },

    { id: 'unions', icon: '✊', title: 'Union membership, 1930–2024', p: [7, 8, 9], kind: 'line',
      intro: 'These lines show what share of workers belonged to labor unions. Two different measures are shown, so watch the direction of each line.',
      x: { min: 1930, max: 2024, ticks: [1930, 1945, 1960, 1975, 1990, 2005, 2020] },
      panels: [{ label: 'Percent of workers in unions', yMax: 40, yTicks: [0, 10, 20, 30, 40], tick: 'pct', series: [
        { name: 'Union members, percent of nonfarm workers (1930–1970)', color: COL.green, fmt: 'pct1', pts: [[1930, 11.6], [1933, 11.3], [1934, 11.9], [1935, 13.2], [1936, 13.7], [1937, 22.6], [1938, 27.5], [1939, 28.6], [1940, 26.9], [1945, 35.5], [1950, 31.5], [1954, 34.7], [1955, 33.2], [1960, 31.4], [1965, 28.4], [1970, 27.4]] },
        { name: 'Union members, percent of wage and salary workers (1983–2024)', color: COL.yellow, dash: true, fmt: 'pct1', pts: [[1983, 20.1], [1985, 18.0], [1990, 16.0], [1995, 14.9], [2000, 13.4], [2005, 12.5], [2010, 11.9], [2014, 11.1], [2024, 9.9]] }] }],
      events: [[1935, 'Wagner Act protects the right to organize'], [1947, 'Taft-Hartley Act limits unions'], [1981, 'Reagan fires striking air traffic controllers']],
      src: 'Sources: 1930–1970, ' + HSUS + ', series D 951 (Bureau of Labor Statistics data; members as a percent of nonagricultural employment, not counting Canadian members). 1983–2024, U.S. Bureau of Labor Statistics, Current Population Survey, union members as a percent of employed wage and salary workers (annual averages; 1983 is the first comparable year).',
      notes: [{ x: 1938, t: 'Notice: after the Wagner Act of 1935 and the sit-down strikes of 1936 and 1937, the share of nonfarm workers in unions about doubled in two years, from 13.7% in 1936 to 27.5% in 1938.' },
        { x: 1945, t: 'Notice: union membership reached 35.5% of nonfarm workers in 1945, at the end of World War II, the highest point on this chart.' },
        { x: 1983, t: 'Notice: the second line uses a different measure from a survey that began in 1983, so compare the direction of the two lines, not their exact heights. Both lines fall.' },
        { x: 2024, t: 'Notice: by 2024, fewer than 1 in 10 wage and salary workers (9.9%) belonged to a union, as factory jobs declined and many companies moved to states with weaker union laws or overseas.' }],
      wonder: 'I wonder: how did union membership affect wages and the growth of the middle class after World War II?',
      qs: [{ q: 'When did the biggest jump in union membership happen?', c: ['1936 to 1938', '1945 to 1950', '1960 to 1970', '2000 to 2010'], a: 0,
        w: ['Right: from 13.7% to 27.5%, after the Wagner Act protected the right to organize and the CIO organized steel and auto workers.', 'Not this: the line fell a little from 1945 (35.5%) to 1950 (31.5%).', 'Not this: the line slowly fell in the 1960s.', 'Not this: membership fell from 13.4% to 11.9%.'] },
        { q: 'Why should you be careful comparing 1970 with 1983?', c: ['The two lines use different measures and sources.', 'Unions were illegal between 1970 and 1983.', 'There were no unions in 1983.', 'The 1983 number is a prediction.'], a: 0,
          w: ['Right. The first line divides by nonfarm workers, using union reports; the second divides by wage and salary workers, using a household survey. Compare trends, not exact levels.', 'Not this. Unions were legal the whole time.', 'Not this. About 1 in 5 wage and salary workers belonged to a union in 1983.', 'Not this. 1983 is a measured number from a government survey.'] },
        { q: 'Which development helps explain the decline after 1980?', c: ['The loss of factory jobs (deindustrialization) and stronger opposition to unions', 'The Wagner Act', 'World War II production', 'The Pullman Strike'], a: 0,
          w: ['Right. Many unionized factory jobs moved overseas or to the Sun Belt, and employers and some leaders, including Reagan in the 1981 air traffic controllers’ strike, took a harder line against unions.', 'Not this. The Wagner Act (1935) helped unions grow.', 'Not this. World War II production raised union membership.', 'Not this. The Pullman Strike was in 1894.'] }] },

    { id: 'migration', icon: '🚂', title: 'The Great Migration, 1900–1970', p: [7, 8], kind: 'line',
      intro: 'The top line shows what share of all Black Americans lived in the South. The bottom bars show how many lived outside the South. Watch the two move in opposite directions.',
      x: { min: 1895, max: 1975, ticks: [1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970] },
      panels: [{ label: 'Percent of Black Americans living in the South', sl: 'Percent living in the South', yMax: 100, yTicks: [0, 25, 50, 75, 100], tick: 'pct', series: [{ name: 'Living in the South', color: COL.pink, fmt: 'pct1', pts: MIG_X.map(function (x, i) { return [x, Math.round(MIG_S[i] / MIG_US[i] * 1000) / 10]; }) }] },
        { label: 'Black Americans living outside the South', sl: 'Living outside the South', yMax: 12000000, yTicks: [0, 4000000, 8000000, 12000000], tick: 'mil', type: 'bar', series: [{ name: 'Living outside the South', color: COL.cyan, fmt: 'mil2', type: 'bar', pts: MIG_X.map(function (x, i) { return [x, MIG_US[i] - MIG_S[i]]; }) }] }],
      events: [[1917, 'The U.S. enters World War I; factories recruit Southern workers'], [1941, 'World War II defense jobs open']],
      src: 'Source: U.S. Census Bureau, Working Paper No. 56 (Gibson and Jung, 2002), Tables 1 and 4: Black population of the United States and of the South Region, 1900–1970. The South is the Census Bureau’s South Region (16 states and D.C., from Delaware and Maryland to Texas and Oklahoma). Percents and outside-the-South counts are calculated from those tables.',
      notes: [{ x: 1910, t: 'Notice: in 1900 and 1910, about 9 out of every 10 Black Americans lived in the South, most of them in rural areas.' },
        { x: 1930, t: 'Notice: between 1910 and 1930, the share living in the South fell from 89.0% to 78.7%. Factory jobs during and after World War I, and escape from Jim Crow laws and lynching, drew people to cities such as Chicago, Detroit, and New York.' },
        { x: 1970, t: 'Notice: a second, larger wave came during and after World War II, including moves to the West, to cities such as Los Angeles and Oakland. By 1970, only 53.0% of Black Americans lived in the South, and more than 10 million lived outside it.' }],
      wonder: 'I wonder: how did the Great Migration change Northern cities, politics, and culture, such as the Harlem Renaissance?',
      qs: [{ q: 'About what share of Black Americans lived in the South in 1900?', c: ['About 50%', 'About 70%', 'About 90%', 'About 100%'], a: 2,
        w: ['Not this: about 50% is close to 1970, not 1900.', 'Not this: about 70% is close to 1950.', 'Right: 89.7% in 1900.', 'Not quite: about 1 in 10 already lived outside the South.'] },
        { q: 'Between which two censuses did the share living in the South drop the most?', c: ['1910 to 1920', '1930 to 1940', '1940 to 1950', '1960 to 1970'], a: 2,
          w: ['Not this: it fell from 89.0% to 85.2%, about 4 points.', 'Not this: it fell only from 78.7% to 77.0% during the Depression.', 'Right: from 77.0% to 68.0%, a 9-point drop, as World War II defense jobs drew people north and west.', 'Not this: it fell from 59.9% to 53.0%, about 7 points.'] },
        { q: 'Which pair of causes best explains the Great Migration?', c: ['Jobs in Northern and Western cities, and escape from Jim Crow segregation and violence', 'The Homestead Act and free land in the West', 'The Dust Bowl and factories closing in the North', 'The end of the Cold War'], a: 0,
          w: ['Right. Historians describe “pull” factors, such as factory jobs, and “push” factors, such as segregation, lynching, and few chances to get ahead in the South.', 'Not this. Most migrants moved to cities, not farms.', 'Not this. Northern factories were hiring, which pulled people north.', 'Not this. The Cold War ended around 1991, long after 1970.'] }] },

    { id: 'federal', icon: '🏛️', title: 'Federal spending as a share of the economy, 1930–2024', p: [7, 8, 9], kind: 'line',
      intro: 'This line compares everything the federal government spent each year with the size of the whole economy (GDP). Watch how depression, war, and crisis move it.',
      x: { min: 1930, max: 2024, ticks: [1930, 1945, 1960, 1975, 1990, 2005, 2020] },
      panels: [{ label: 'Federal spending (percent of GDP)', sl: 'Federal spending, % of GDP', yMax: 45, yTicks: [0, 10, 20, 30, 40], tick: 'pct', series: [{ name: 'Federal spending', color: COL.purple, fmt: 'pct1', pts: FED }] }],
      events: [[1933, 'The New Deal begins'], [1941, 'The U.S. enters World War II'], [1965, 'Great Society programs; Vietnam'], [1981, 'Reagan’s budget and tax cuts'], [2009, 'The Great Recession'], [2020, 'The COVID-19 pandemic']],
      src: 'Source: U.S. Office of Management and Budget, Historical Tables (federal outlays and GDP, fiscal years), as published by the Federal Reserve Bank of St. Louis, FRED series FYONGDA188S, rounded to one decimal.',
      notes: [{ x: 1934, t: 'Notice: in 1930, federal spending was only about 3.6% of the economy. The New Deal more than doubled it, to about 9.8% in 1934.' },
        { x: 1944, t: 'Notice: World War II sent spending to about 41% of the economy in 1944 and 1945, the highest on this chart.' },
        { x: 1953, t: 'Notice: spending fell after the war but never went back to 1930s levels. Cold War defense and programs such as Social Security, and later Medicare, kept it between about 16% and 24% from 1952 to 2019.' },
        { x: 2020, t: 'Notice: the COVID-19 pandemic pushed spending to 30.7% in 2020, the highest since World War II.' }],
      wonder: 'I wonder: which parts of the budget grew the most after 1965, defense or programs like Medicare and Social Security?',
      qs: [{ q: 'Which event pushed federal spending highest on this chart?', c: ['World War II', 'The New Deal', 'The Great Society', 'The COVID-19 pandemic'], a: 0,
        w: ['Right: about 41% of GDP in 1944 and 1945.', 'Not this: New Deal spending peaked under 10% of GDP.', 'Not this: Great Society spending kept the line near 17% to 19%.', 'Close: 30.7% in 2020, but World War II was higher.'] },
        { q: 'Which statement best describes continuity and change after 1945?', c: ['Spending fell after the war but stayed far higher than in the 1930s.', 'Spending went back to 1930 levels within five years.', 'Spending rose every single year after 1945.', 'Federal spending stopped growing after 1950.'], a: 0,
          w: ['Right. The federal government stayed much bigger than before the war, because of Cold War defense and new social programs.', 'Not this. The lowest point after the war was 10.8% in 1948, three times the 1930 level.', 'Not this. The line goes up and down.', 'Not this. It rose again in the 1960s, 1980s, 2009, and 2020.'] },
        { q: 'Spending jumped in 2009 and again in 2020. What do the two years have in common?', c: ['Both were economic crises, and the government spent more to fight them.', 'Both were years the United States entered a world war.', 'Both were years when taxes were ended.', 'Both were during the Great Depression.'], a: 0,
          w: ['Right. In the Great Recession and the pandemic, the government spent more on relief and recovery, as it did in the 1930s.', 'Not this. Neither year began a world war.', 'Not this. Taxes were not ended.', 'Not this. The Great Depression was in the 1930s.'] }] },

    { id: 'women', icon: '👩‍💼', title: 'Women in the labor force, 1948–2020', p: [8, 9], kind: 'line',
      intro: 'This line shows what share of women 16 and older were working or looking for work. Watch it climb for 50 years.',
      x: { min: 1948, max: 2020, ticks: [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020] },
      panels: [{ label: 'Women in the labor force (percent of women 16 and older)', sl: 'Women in the labor force', yMax: 70, yTicks: [0, 10, 20, 30, 40, 50, 60, 70], tick: 'pct', series: [{ name: 'Women in the labor force', color: COL.pink, fmt: 'pct1',
        pts: [[1948, 32.7], [1950, 33.9], [1960, 37.7], [1970, 43.3], [1980, 51.5], [1990, 57.5], [1999, 60.0], [2000, 59.9], [2010, 58.6], [2020, 56.2]] }] }],
      events: [[1963, 'Equal Pay Act'], [1964, 'Civil Rights Act (Title VII)']],
      src: 'Source: U.S. Bureau of Labor Statistics, Current Population Survey, annual averages, as published in Women in the Labor Force: A Databook (2022), Table 2. The labor force is people working or looking for work.',
      notes: [{ x: 1950, t: 'Notice: even in 1950, about one in three women (33.9%) was working or looking for work. Many women who took factory jobs in World War II were laid off after the war, but women’s paid work did not disappear.' },
        { x: 1970, t: 'Notice: the rate kept rising in the 1950s and 1960s. In 1963 the Equal Pay Act, and in 1964 Title VII of the Civil Rights Act, banned some kinds of discrimination against women workers.' },
        { x: 1980, t: 'Notice: by 1980, more than half of women (51.5%) were in the labor force. The women’s movement, more college degrees, and families needing two incomes in the 1970s all played a part.' },
        { x: 2020, t: 'Notice: the rate peaked at 60.0% in 1999, then slowly fell, to 56.2% in 2020, the first year of the COVID-19 pandemic.' }],
      wonder: 'I wonder: how did women’s paid work change family life and politics, and how did the debate over the Equal Rights Amendment connect to it?',
      qs: [{ q: 'Which is the first year on the chart when more than half of women were in the labor force?', c: ['1950', '1960', '1980', '2020'], a: 2,
        w: ['Not this: 33.9% in 1950.', 'Not this: 37.7% in 1960.', 'Right: 51.5% in 1980.', 'Not this: by 2020 it had been over half for 40 years.'] },
        { q: 'Which laws from the 1960s connect to this trend?', c: ['The Equal Pay Act and Title VII of the Civil Rights Act', 'The Wagner Act and the Social Security Act', 'The Taft-Hartley Act', 'The Immigration Act of 1924'], a: 0,
          w: ['Right. Both laws banned some kinds of sex discrimination at work.', 'Not this. Those are New Deal laws from 1935.', 'Not this. Taft-Hartley (1947) limited unions.', 'Not this. That law limited immigration.'] },
        { q: 'Which statement best describes the change from 1950 to 2000?', c: ['It rose from about one in three women to about six in ten.', 'It fell by half.', 'It stayed about the same.', 'It rose to almost 100%.'], a: 0,
          w: ['Right: 33.9% in 1950 to 59.9% in 2000.', 'Not this. The line rises.', 'Not this. It rose by 26 percentage points.', 'Not this. It peaked at 60.0%.'] }] }
  ];
  var BY = {}; CH.forEach(function (c) { BY[c.id] = c; });

  /* ---------- styles ---------- */
  function css() {
    if (document.getElementById('act-charts-css')) return;
    var s = document.createElement('style'); s.id = 'act-charts-css';
    s.textContent = '' +
      '.cs-svg{width:100%;height:auto;display:block;background:#0f1126;border:1px solid var(--line);border-radius:12px}' +
      '.cs-svg text{fill:#c9cde6;font:13px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.cs-svg .cs-pl{font-weight:700;fill:#eef0fa;font-size:14.5px}.cs-sm text{font-size:17px}.cs-sm .cs-pl{font-size:17px}.cs-sm .cs-ev text{font-size:13px}' +
      '.cs-grid{stroke:#2b3058;stroke-width:1}.cs-axis{stroke:#6a70a0;stroke-width:1.5}' +
      '.cs-line{fill:none;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}.cs-dash{stroke-dasharray:8 5}' +
      '.cs-bar{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);transition:transform .7s cubic-bezier(.2,.8,.3,1)}.cs-bar.up{transform:scaleY(1)}' +
      '.cs-cur{stroke:#fff;stroke-width:2;stroke-dasharray:4 3;transition:transform .35s ease}.cs-dot{stroke:#0f1126;stroke-width:2;transition:transform .35s ease}' +
      '.cs-band{fill:rgba(245,197,55,.13);transition:opacity .3s}.cs-ev line{stroke:#8a8fbf;stroke-width:1;stroke-dasharray:2 3}.cs-ev circle{fill:#232749;stroke:#c9cde6}.cs-ev text{font-weight:800;fill:#eef0fa;font-size:11px}' +
      '.cs-ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px}.cs-ctl label{font-weight:800;font-size:15px}.cs-range{flex:1;min-width:180px;accent-color:var(--purple);height:32px}' +
      '.cs-read{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin:6px 0;font-size:16px;min-height:44px}.cs-read b{color:var(--yellow);font-size:18px}' +
      '.cs-read .cs-sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px;border:1px solid rgba(255,255,255,.35)}' +
      '.cs-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px;margin:6px 0}.cs-legend span{display:inline-flex;align-items:center;gap:6px}.cs-legend i{display:inline-block;width:22px;height:12px;border-radius:3px}.cs-legend i.d{height:0;border-top:3px dashed}' +
      '.cs-evlist{font-size:14px;color:var(--mute);margin:6px 0;padding-left:0;list-style:none;display:flex;flex-wrap:wrap;gap:4px 14px}.cs-evlist b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#232749;border:1px solid #c9cde6;color:var(--ink);font-size:11px;margin-right:4px}' +
      '.cs-src{font-size:13px;color:var(--mute);border-left:3px solid var(--line);padding-left:8px;margin:8px 0}' +
      '.cs-note{border:2px solid var(--yellow);background:rgba(245,197,55,.10);border-radius:12px;padding:10px 14px;margin:10px 0;font-size:17px;line-height:1.5;color:#fde9a8}' +
      '.cs-note .cs-k{font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--yellow)}.cs-wonder{border-color:var(--blue);background:rgba(74,176,245,.10);color:#d6ecff}.cs-wonder .cs-k{color:var(--blue)}' +
      '@keyframes chDraw{from{stroke-dashoffset:var(--cs-len)}to{stroke-dashoffset:0}}.cs-in{animation:chIn .45s ease-out both}@keyframes chIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
      '.cs-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.cs-tile{display:flex;flex-direction:column;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;text-decoration:none;color:var(--ink);transition:transform .15s,border-color .15s}' +
      '.cs-tile:hover{border-color:var(--purple);transform:translateY(-2px)}.cs-tile b{font-size:15.5px}.cs-tile .ap{font-size:12.5px;color:var(--mute)}.cs-tile .lt{align-self:flex-start;font-size:12px;font-weight:800;color:var(--goodink);background:var(--goodbg);border-radius:999px;padding:2px 8px}' +
      '.cs-spark{width:100%;height:56px;display:block}' +
      'details.cs-tbl summary{cursor:pointer;font-weight:700;padding:6px 0}details.cs-tbl table{font-size:14px}.cs-tblwrap{overflow-x:auto;max-height:320px;overflow-y:auto}' +
      '.cs-wrap .btn:focus-visible,.cs-wrap .choice:focus-visible,.cs-range:focus-visible,.cs-tile:focus-visible,.cs-wrap summary:focus-visible{outline:3px solid var(--yellow);outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){.cs-bar{transition:none}.cs-cur,.cs-dot{transition:none}.cs-in{animation:none}}';
    document.head.appendChild(s);
  }

  /* ---------- helpers ---------- */
  function on() { return !window.ASLF || window.ASLF.show('charts'); }
  function open(c) { return c.p.some(function (u) { return C().unitOpen('u' + u); }); }
  function list() { return CH.filter(open); }
  function st() { var s = C().store(); s.acts = s.acts || {}; s.acts.charts = s.acts.charts || {}; return s.acts.charts; }
  function rec(id, o) { var s = st(); s[id] = s[id] || {}; for (var k in o) s[id][k] = o[k]; C().save(); }
  function got(id) { return st()[id] || {}; }
  function L(i) { return 'ABCD'.charAt(i); }
  function allX(c) { var m = {}; c.panels.forEach(function (p) { p.series.forEach(function (s) { s.pts.forEach(function (q) { m[q[0]] = 1; }); }); }); return Object.keys(m).map(Number).sort(function (a, b) { return a - b; }); }
  function xLabel(c, x) { return c.x.bar === 'decade' ? x + 's' : String(x); }
  function valAt(s, x) { for (var i = 0; i < s.pts.length; i++) if (s.pts[i][0] === x) return s.pts[i][1]; return null; }

  /* ---------- drawing ---------- */
  var W, ML, MR = 18, PH, PT = 50, GAP = 30, XB = 34, SM;
  function chartSvg(c) {
    var cw = (document.getElementById('app') || document.body).clientWidth || 1000;
    SM = cw < 620; W = SM ? 400 : 960; ML = SM ? 50 : 64; GAP = SM ? 44 : 34;
    var n = c.panels.length; PH = SM ? (n > 1 ? 170 : 250) : (n > 1 ? 165 : 270);
    var H = PT + n * PH + (n - 1) * GAP + XB, pw = W - ML - MR;
    function X(x) { return ML + (x - c.x.min) / (c.x.max - c.x.min) * pw; }
    var o = '<svg class="cs-svg' + (SM ? ' cs-sm' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="cs-t cs-d"><title id="cs-t">' + E(c.title) + '</title><desc id="cs-d">' + E(c.intro + ' The numbers are in the table below the chart.') + '</desc>';
    o += '<rect class="cs-band" id="cs-band" x="0" y="' + PT + '" width="0" height="' + (n * PH + (n - 1) * GAP) + '" opacity="0"/>';
    var dots = '';
    c.panels.forEach(function (p, pi) {
      var top = PT + pi * (PH + GAP), bot = top + PH;
      function Y(v) { return bot - v / p.yMax * PH; }
      o += '<text class="cs-pl" x="' + (SM ? 4 : ML) + '" y="' + (top - (SM ? 18 : 12)) + '">' + E(SM && p.sl ? p.sl : p.label) + '</text>';
      p.yTicks.forEach(function (t) { o += '<line class="cs-grid" x1="' + ML + '" x2="' + (W - MR) + '" y1="' + Y(t) + '" y2="' + Y(t) + '"/><text x="' + (ML - 6) + '" y="' + (Y(t) + 4) + '" text-anchor="end">' + TICK[p.tick](t) + '</text>'; });
      o += '<line class="cs-axis" x1="' + ML + '" x2="' + (W - MR) + '" y1="' + bot + '" y2="' + bot + '"/>';
      var xs = allX(c), step = xs.length > 1 ? Math.min.apply(null, xs.slice(1).map(function (x, i) { return x - xs[i]; })) : 1;
      var dec = c.x.bar === 'decade', bw = Math.max(4, (dec ? 10 : step) / (c.x.max - c.x.min) * pw * (dec ? 0.72 : 0.62));
      var stackBase = {};
      p.series.forEach(function (s, si) {
        var type = s.type || p.type || (c.kind === 'line' ? 'line' : 'bar');
        if (type === 'line') {
          var d = s.pts.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); }).join(' ');
          o += '<path class="cs-line' + (s.dash ? ' cs-dash' : '') + '" data-dash="' + (s.dash ? 1 : 0) + '" d="' + d + '" stroke="' + s.color + '"/>';
        } else {
          s.pts.forEach(function (q, i) {
            var cx = X(q[0] + (dec ? 5 : 0)), base = p.stack ? (stackBase[q[0]] || 0) : 0, y0 = Y(base), y1 = Y(base + q[1]);
            if (p.stack) stackBase[q[0]] = base + q[1];
            o += '<rect class="cs-bar" data-k="' + i + '" x="' + (cx - bw / 2).toFixed(1) + '" y="' + y1.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, y0 - y1).toFixed(1) + '" fill="' + s.color + '" style="transition-delay:' + (RM ? 0 : (i * 0.08 + si * 0.12)).toFixed(2) + 's"/>';
          });
        }
        dots += '<circle class="cs-dot" data-p="' + pi + '" data-s="' + si + '" r="6" cx="0" cy="0" fill="' + s.color + '" opacity="0"/>';
      });
    });
    var bot = PT + n * PH + (n - 1) * GAP;
    c.x.ticks.filter(function (t, i) { return !SM || c.x.ticks.length < 7 || i % 2 === 0; }).forEach(function (t) { var cx = X(t + (c.x.bar === 'decade' ? 5 : 0)); o += '<text x="' + cx + '" y="' + (bot + 20) + '" text-anchor="middle">' + xLabel(c, t) + '</text>'; });
    (c.events || []).forEach(function (e, i) { var ex = X(e[0]); o += '<g class="cs-ev"><line x1="' + ex + '" x2="' + ex + '" y1="20" y2="' + bot + '"/><circle cx="' + ex + '" cy="12" r="9"/><text x="' + ex + '" y="16" text-anchor="middle">' + (i + 1) + '</text></g>'; });
    o += '<line class="cs-cur" id="cs-cur" x1="0" x2="0" y1="' + PT + '" y2="' + bot + '" opacity="0"/>' + dots + '</svg>';
    return { svg: o, X: X, Y: function (pi, v) { var p = c.panels[pi], top = PT + pi * (PH + GAP); return top + PH - v / p.yMax * PH; } };
  }
  function legend(c) {
    var ss = []; c.panels.forEach(function (p) { p.series.forEach(function (s) { ss.push(s); }); });
    return '<div class="cs-legend" aria-hidden="true">' + ss.map(function (s) { var line = (s.type || (c.panels.filter(function (p) { return p.series.indexOf(s) >= 0; })[0].type) || (c.kind === 'line' ? 'line' : 'bar')) === 'line'; return '<span><i class="' + (s.dash ? 'd' : '') + '" style="' + (s.dash ? 'border-color:' + s.color : 'background:' + s.color) + (line && !s.dash ? ';height:4px' : '') + '"></i>' + E(s.name) + (s.dash ? ' (dashed)' : '') + '</span>'; }).join('') + '</div>';
  }
  function table(c) {
    var xs = allX(c), ss = []; c.panels.forEach(function (p) { p.series.forEach(function (s) { ss.push(s); }); });
    return '<details class="cs-tbl"><summary>📋 See the numbers in a table</summary><div class="cs-tblwrap"><table class="dt"><thead><tr><th scope="col">' + (c.x.bar === 'decade' ? 'Decade' : 'Year') + '</th>' + ss.map(function (s) { return '<th scope="col">' + E(s.name) + '</th>'; }).join('') + (c.total ? '<th scope="col">Total</th>' : '') + '</tr></thead><tbody>' +
      xs.map(function (x, i) { return '<tr><th scope="row">' + xLabel(c, x) + '</th>' + ss.map(function (s) { var v = valAt(s, x); return '<td>' + (v == null ? '—' : FMT[s.fmt](v).replace(/ (people|thousand bales|million people)$/, '')) + '</td>'; }).join('') + (c.total ? '<td>' + com(c.total[i]) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></details>';
  }
  function spark(c) {
    var s = c.panels[0].series[0], p = c.panels[0], xs = s.pts, w = 240, h = 56;
    var X = function (x) { return 4 + (x - c.x.min) / (c.x.max - c.x.min) * (w - 8); }, Y = function (v) { return h - 4 - v / p.yMax * (h - 8); };
    if (c.kind === 'line') return '<svg class="cs-spark" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path d="' + xs.map(function (q, i) { return (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1); }).join(' ') + '" fill="none" stroke="' + s.color + '" stroke-width="3"/></svg>';
    var tot = {}; p.series.forEach(function (ss) { ss.pts.forEach(function (q) { tot[q[0]] = (p.stack ? (tot[q[0]] || 0) : 0) + q[1]; }); });
    var bw = Math.max(3, (w - 8) / xs.length * 0.6);
    return '<svg class="cs-spark" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + xs.map(function (q) { var v = tot[q[0]], cx = X(q[0] + (c.x.bar === 'decade' ? 5 : 0)); return '<rect x="' + (cx - bw / 2) + '" y="' + Y(v) + '" width="' + bw + '" height="' + (h - 4 - Y(v)) + '" fill="' + s.color + '"/>'; }).join('') + '</svg>';
  }

  /* ---------- hub ---------- */
  function hub() {
    css();
    var c = C(), cs = list(), t = 'Each chart tells a story from official government numbers. Watch it draw itself, step through what to notice, then answer three questions. Reading charts like these is a skill on the AP exam.';
    var done = cs.filter(function (x) { return got(x.id).of; }).length;
    c.page(['#acts', 'Activities'], '<div class="card cs-wrap"><h2>📈 Chart stories</h2><p class="lead">' + t + ' ' + S(t) + '</p>' +
      (cs.length ? '<div class="prow"><span>' + done + ' of ' + cs.length + ' charts done</span></div><div class="pbar"><i style="width:' + Math.round(done / cs.length * 100) + '%"></i></div>' +
        '<div class="cs-gal">' + cs.map(function (x) { var r = got(x.id); return '<a class="cs-tile" href="#charts/' + x.id + '">' + spark(x) + '<b>' + x.icon + ' ' + E(x.title) + '</b><span class="ap">Periods ' + x.p.join(', ') + '</span>' + (r.of ? '<span class="lt">✓ ' + r.right + ' of ' + r.of + ' right</span>' : '') + '</a>'; }).join('') + '</div>'
        : '<p>' + c.CLOSED_MSG + '</p>') + '</div>');
  }

  /* ---------- one chart ---------- */
  function show(id) {
    css();
    var c = C(), ch = BY[id];
    if (!ch) return hub();
    if (!open(ch)) { c.page(HUB, '<div class="card"><h2>📈 Chart stories</h2><p>Your teacher hasn’t opened the periods for this chart yet.</p><div class="actions"><a class="btn primary" href="#charts">See the charts you can do</a></div></div>'); return; }
    var cs = list(), k = cs.indexOf(ch), g = chartSvg(ch), xs = allX(ch);
    var html = '<div class="card cs-wrap">' +
      '<div class="qtop"><span>Periods ' + ch.p.join(', ') + '</span><span>Chart ' + (k + 1) + ' of ' + cs.length + '</span></div>' +
      '<h2>' + ch.icon + ' ' + E(ch.title) + '</h2><p class="lead">' + E(ch.intro) + ' ' + S(ch.intro) + '</p>' +
      legend(ch) + g.svg +
      '<div class="cs-ctl"><button type="button" class="btn" id="cs-play">▶ Play the years</button><label for="cs-range">Year:</label><input type="range" class="cs-range" id="cs-range" min="0" max="' + (xs.length - 1) + '" step="1" value="0"></div>' +
      '<div class="cs-read" id="cs-read" aria-live="polite"></div><div id="cs-step"></div>' +
      (ch.events && ch.events.length ? '<ul class="cs-evlist" aria-label="Events marked on the chart">' + ch.events.map(function (e, i) { return '<li><b>' + (i + 1) + '</b>' + e[0] + ': ' + E(e[1]) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="cs-src">' + E(ch.src) + '</p>' + table(ch) + '</div>';
    c.page(HUB, html);
    var root = document.querySelector('.cs-wrap'), svg = root.querySelector('.cs-svg'), range = root.querySelector('#cs-range'), read = root.querySelector('#cs-read');
    var cur = svg.querySelector('#cs-cur'), band = svg.querySelector('#cs-band'), dots = svg.querySelectorAll('.cs-dot');
    function setX(idx, silent) {
      idx = Math.max(0, Math.min(xs.length - 1, idx)); range.value = idx;
      var x = xs[idx], px = g.X(x + (ch.x.bar === 'decade' ? 5 : 0));
      cur.setAttribute('opacity', '1'); cur.setAttribute('x1', px); cur.setAttribute('x2', px);
      var parts = [], tot = {};
      Array.prototype.forEach.call(dots, function (dt) {
        var pi = +dt.getAttribute('data-p'), si = +dt.getAttribute('data-s'), p = ch.panels[pi], s = p.series[si], v = valAt(s, x);
        if (v == null) { dt.setAttribute('opacity', '0'); return; }
        var y = p.stack ? (tot[pi] = (tot[pi] || 0) + v) : v;
        dt.setAttribute('opacity', '1'); dt.setAttribute('cx', px); dt.setAttribute('cy', g.Y(pi, y));
        parts.push('<span class="cs-sw" style="background:' + s.color + '"></span>' + E(s.name) + ': <b>' + FMT[s.fmt](v) + '</b>');
      });
      if (ch.total) parts.push('Total: <b>' + com(ch.total[idx]) + ' people</b>');
      range.setAttribute('aria-valuetext', xLabel(ch, x));
      if (!silent) read.innerHTML = '<b>' + xLabel(ch, x) + '</b> · ' + (parts.length ? parts.join(' · ') : 'No number for this year on this chart.');
    }
    function nearest(x) { var b = 0; xs.forEach(function (v, i) { if (Math.abs(v - x) < Math.abs(xs[b] - x)) b = i; }); return b; }
    range.oninput = function () { stopPlay(); setX(+range.value); };
    var timer = null;
    function stopPlay() { if (timer) { clearInterval(timer); timer = null; root.querySelector('#cs-play').textContent = '▶ Play the years'; } }
    root.querySelector('#cs-play').onclick = function () {
      if (timer) return stopPlay();
      var i = +range.value >= xs.length - 1 ? 0 : +range.value; this.textContent = '⏸ Pause';
      if (RM) { setX(xs.length - 1); stopPlay(); return; }
      setX(i);
      timer = setInterval(function () { i++; if (i >= xs.length) return stopPlay(); setX(i); }, Math.max(90, Math.min(600, 7000 / xs.length)));
    };
    function bandAt(x) { var px = g.X(x + (ch.x.bar === 'decade' ? 5 : 0)), w = Math.max(16, (g.X(ch.x.min + (ch.x.max - ch.x.min) / 24) - g.X(ch.x.min))); band.setAttribute('x', px - w / 2); band.setAttribute('width', w); band.setAttribute('opacity', '1'); }
    /* draw-in animation */
    var lines = svg.querySelectorAll('.cs-line'), bars = svg.querySelectorAll('.cs-bar');
    if (RM) { Array.prototype.forEach.call(bars, function (b) { b.classList.add('up'); }); }
    else {
      Array.prototype.forEach.call(lines, function (pth) {
        var len = pth.getTotalLength ? pth.getTotalLength() : 0, dash = pth.getAttribute('data-dash') === '1';
        if (!len || dash) { pth.style.opacity = '0'; pth.style.transition = 'opacity 1.2s'; setTimeout(function () { pth.style.opacity = '1'; }, 60); return; }
        pth.style.strokeDasharray = len; pth.style.setProperty('--cs-len', len); pth.style.animation = 'chDraw 2.2s ease-in-out both';
      });
      setTimeout(function () { Array.prototype.forEach.call(bars, function (b) { b.classList.add('up'); }); }, 60);
    }
    setX(0);

    /* notice → wonder → questions */
    var step = root.querySelector('#cs-step'), ni = -1;
    function notice() {
      ni++;
      if (ni < ch.notes.length) {
        var nt = ch.notes[ni]; stopPlay(); setX(nearest(nt.x)); bandAt(xs[nearest(nt.x)]);
        step.innerHTML = '<div class="cs-note cs-in"><div class="cs-k">Notice ' + (ni + 1) + ' of ' + ch.notes.length + '</div>' + E(nt.t) + ' ' + S(nt.t) + '</div>' +
          '<div class="actions"><button type="button" class="btn primary" id="cs-next">' + (ni + 1 < ch.notes.length ? 'Next notice →' : 'Now wonder →') + '</button>' + (ni ? '' : '<button type="button" class="btn ghost" id="cs-skip">Skip to the questions</button>') + '</div>';
        step.querySelector('#cs-next').onclick = notice;
        var sk = step.querySelector('#cs-skip'); if (sk) sk.onclick = function () { ni = ch.notes.length; quiz(0, 0); };
        step.querySelector('#cs-next').focus({ preventScroll: true });
        if (!RM) step.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      band.setAttribute('opacity', '0');
      step.innerHTML = '<div class="cs-note cs-wonder cs-in"><div class="cs-k">Wonder</div>' + E(ch.wonder) + ' ' + S(ch.wonder) + '<p class="small" style="margin:6px 0 0;color:inherit">Think about it, or talk it over with a partner. There is no wrong answer here.</p></div>' +
        '<div class="actions"><button type="button" class="btn primary" id="cs-q">Answer 3 questions →</button></div>';
      step.querySelector('#cs-q').onclick = function () { quiz(0, 0); };
      step.querySelector('#cs-q').focus({ preventScroll: true });
    }
    function quiz(qi, right) {
      var q = ch.qs[qi];
      step.innerHTML = '<div class="card inner cs-in"><div class="qtop"><span>Question ' + (qi + 1) + ' of ' + ch.qs.length + '</span><span>' + right + ' right so far</span></div>' +
        '<div class="bar"><i style="width:' + Math.round(qi / ch.qs.length * 100) + '%"></i></div><div class="qq" id="cs-qq">' + E(q.q) + '</div>' + S(q.q + ' ' + q.c.map(function (x, i) { return L(i) + '. ' + x; }).join(' ')) +
        '<div class="choices one" role="group" aria-labelledby="cs-qq">' + q.c.map(function (x, i) { return '<button type="button" class="choice" data-i="' + i + '"><b>' + L(i) + '</b><span>' + E(x) + '</span></button>'; }).join('') + '</div><div id="cs-fb" aria-live="polite"></div></div>';
      var bs = step.querySelectorAll('.choice');
      bs[0].focus({ preventScroll: true });
      if (!RM) step.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      Array.prototype.forEach.call(bs, function (b) {
        b.onclick = function () {
          var i = +b.getAttribute('data-i'), ok = i === q.a; if (ok) right++;
          Array.prototype.forEach.call(bs, function (x, j) { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); else x.classList.add('dim'); });
          var msg = ok ? '✅ ' + q.w[i] : '❌ You chose ' + L(i) + ': “' + q.c[i].replace(/\.$/, '') + '.” ' + q.w[i] + '<div class="rightans">The answer is ' + L(q.a) + ': “' + q.c[q.a].replace(/\.$/, '') + '.” ' + q.w[q.a] + '</div>';
          var last = qi + 1 >= ch.qs.length;
          step.querySelector('#cs-fb').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + ' cs-in">' + msg + ' ' + S(msg) + '</div><div class="actions"><button type="button" class="btn primary" id="cs-go">' + (last ? 'See my results →' : 'Next question →') + '</button></div>';
          var go = step.querySelector('#cs-go'); go.focus({ preventScroll: true });
          go.onclick = function () { if (last) done(right); else quiz(qi + 1, right); };
        };
      });
    }
    function done(right) {
      var of = ch.qs.length, prev = got(ch.id); rec(ch.id, { seen: 1, right: right, of: of, best: Math.max(prev.best || 0, right) });
      var nx = cs[k + 1], t = right === of ? 'All ' + of + ' right. You read this chart like a historian.' : right + ' of ' + of + ' right. Look back at the chart and the notes for the ones you missed, then try again.';
      if (right === of && C().confetti && !RM) C().confetti();
      step.innerHTML = '<div class="card inner cs-in"><div class="score"><div class="big">' + right + ' / ' + of + '</div><p>' + E(t) + ' ' + S(t) + '</p></div>' +
        '<div class="actions">' + (nx ? '<a class="btn primary" href="#charts/' + nx.id + '">Next chart: ' + E(nx.title) + ' →</a>' : '<a class="btn primary" href="#charts">See all charts →</a>') +
        '<button type="button" class="btn" id="cs-again">↺ Try this chart again</button><a class="btn ghost" href="#charts">All charts</a><a class="btn ghost" href="#acts">Activities</a></div></div>';
      step.querySelector('#cs-again').onclick = function () { show(ch.id); };
      step.querySelector('.actions .btn').focus({ preventScroll: true });
    }
    step.innerHTML = '<div class="actions"><button type="button" class="btn primary" id="cs-start">Step through what to notice →</button></div>';
    step.querySelector('#cs-start').onclick = notice;
  }

  /* ---------- register ---------- */
  US.ACTS.charts = {
    icon: '📈', name: 'Chart stories', sub: 'Animated charts from official numbers: notice, wonder, then answer', units: [4, 5, 6, 7, 8, 9],
    route: function (rest) {
      if (!on()) { css(); C().page(['#acts', 'Activities'], '<div class="card"><h2>📈 Chart stories</h2><p>Your teacher hasn’t opened this yet.</p><div class="actions"><a class="btn primary" href="#acts">Back to activities</a></div></div>'); return; }
      rest = rest || [];
      if (rest[0]) show(rest[0]); else hub();
    },
    unitLinks: function (u) {
      if (!on() || !C().unitOpen('u' + u)) return [];
      return CH.filter(function (c) { return c.p.indexOf(u) >= 0; }).map(function (c) { return { href: '#charts/' + c.id, icon: '📈', name: 'Chart story: ' + c.title, sub: 'Animated chart with what to notice and 3 questions' }; });
    },
    list: CH
  };
})();
