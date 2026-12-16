/* asl.cool/apgov: How the exam works (2026-12-16)
   #examday: the shape of the AP exam, a pacing plan for each section (80 minutes for 55 multiple-choice; 100 minutes for four free-response questions: 20 / 20 / 20 / 40),
   and a one-minute start plan, point count, and common trap for each free-response question. Points match the rubrics in exam.js (3, 4, 4, 6).
   Checked 2026-12-16 against the College Board exam page: Section I 55 questions / 80 minutes / 50%; Section II 4 questions / 100 minutes / 50%; question types. The 20/20/20/40 split is OUR suggestion, not the College Board's; the 30 stand-alone + 25 set-based count is from a third-party guide (Albert), not checked on collegeboard.org.
   Links to the mock exam, writing practice, free-response practice, and skills when those are on. No data is stored. Needs GV.ui (page, on, esc, sayBtn). */
(function () {
  function ui() { return GV.ui; }
  var FRQ = [
    { n: 1, icon: '🧩', name: 'Concept application', pts: 3, min: 20, color: '#ff9f43',
      start: 'Underline who did what in the scenario. Then name the course idea it shows.',
      parts: 'A: identify or describe the concept. B: explain how it fits the scenario. C: explain a related effect, response, or check.',
      trap: 'Retelling the scenario without ever naming the concept.' },
    { n: 2, icon: '📊', name: 'Quantitative analysis', pts: 4, min: 20, color: '#4ab0f5',
      start: 'Read the title, labels, and units first. Circle the highest and lowest values.',
      parts: 'A: identify or describe what the data show. B: describe a pattern or trend. C: draw a conclusion. D: connect it to a course idea.',
      trap: 'Using facts from outside the data, or saying the data prove one thing caused another.' },
    { n: 3, icon: '⚖️', name: 'SCOTUS comparison', pts: 4, min: 20, color: '#3ecf8e',
      start: 'Name the clause or amendment both cases share before you write anything else.',
      parts: 'A: identify the shared clause or principle. B: describe the required case and explain why the outcomes are alike or different (2 points). C: explain a response, effect, or connection.',
      trap: 'Describing the case you know best without comparing it to the new one.' },
    { n: 4, icon: '🗣️', name: 'Argument essay', pts: 6, min: 40, color: '#a685f2',
      start: 'Spend 3 minutes planning: a claim, two pieces of evidence (one from a listed document), and one opposing view.',
      parts: 'A claim (1), evidence (up to 3), reasoning (1), and a response to the other side (1).',
      trap: 'Listing evidence without explaining how it supports the claim.' }
  ];
  function bar(items, total) {
    return '<div role="img" aria-label="' + items.map(function (x) { return x.label + ' ' + x.v + ' minutes'; }).join(', ') + '" style="display:flex;border-radius:10px;overflow:hidden;margin:8px 0;min-height:34px">' + items.map(function (x) {
      return '<div style="flex:' + x.v + ';background:' + x.c + ';color:#14102b;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;padding:6px 2px;text-align:center">' + x.label + '</div>'; }).join('') + '</div>';
  }
  function page() {
    var U = ui(), e = U.esc;
    var intro = 'Knowing how the exam works saves minutes and points. Here is the shape of it, how to pace each part, and how to start each free-response question.';
    var mc = [['20 min', 'about question 14'], ['40 min', 'about question 27'], ['60 min', 'about question 41'], ['80 min', 'question 55, done']];
    var links = [U.on('mock') ? '<a class="btn primary" href="#mock">📝 Take a mock exam</a>' : '', U.on('write') ? '<a class="btn" href="#write">✍️ Writing practice</a>' : '', U.on('frq') ? '<a class="btn" href="#frq">✍️ Free-response practice</a>' : '', U.on('skills') ? '<a class="btn" href="#skills">📈 My AP skills</a>' : ''].join('');
    U.page(['#', 'Home'], '<div class="card setup"><h2>🧭 How the exam works</h2><p class="lead">' + e(intro) + ' ' + U.sayBtn(intro) + '</p>' +
      '<div class="card" style="margin:10px 0"><h3 style="margin-top:0">🔘 Section I: multiple choice</h3><p><b>55 questions in 80 minutes</b>, which is about 87 seconds each. Worth half of your score. About 25 of the 55 come in sets built around a chart, map, reading, or cartoon, and about 30 stand alone.</p>' +
      '<div class="small"><b>Checkpoints</b> (if you are on pace):</div><div class="skgrid" style="margin:6px 0">' + mc.map(function (m) { return '<div class="card" style="text-align:center;margin:0"><b>' + m[0] + '</b><div class="small">' + m[1] + '</div></div>'; }).join('') + '</div>' +
      '<ul class="small"><li><b>Two passes.</b> Answer what you know right away. Mark the slow ones and come back.</li><li><b>Spend less on facts</b> so you have more time for charts and readings.</li><li><b>Read the title and labels</b> of every chart before you read the question. For a cartoon, name every label and symbol first.</li><li><b>Cross out</b> choices that are true but do not answer the question.</li><li><b>Never leave one blank.</b> A wrong answer does not cost you points, so make your best guess.</li></ul></div>' +
      '<div class="card" style="margin:10px 0"><h3 style="margin-top:0">✍️ Section II: free response</h3><p><b>4 questions in 100 minutes.</b> Worth the other half of your score. A good plan is 20, 20, 20, and 40 minutes. (That split is our suggestion. The College Board does not set a time for each question, and the essay has the most to write.)</p>' +
      bar(FRQ.map(function (f) { return { label: f.n + ' · ' + f.min + ' min', v: f.min, c: f.color }; })) +
      '<p class="small">This site\u2019s practice rubrics give 17 points in all: ' + FRQ.map(function (f) { return f.pts; }).join(' + ') + '. Every question asks you to do something with a task word (identify, describe, explain). Match your answer to the word. The words are in <a href="#write/verbs">the task-word drill</a>.</p></div>' +
      FRQ.map(function (f) {
        return '<div class="card" style="margin:10px 0;border-left:6px solid ' + f.color + '"><h3 style="margin-top:0">' + f.icon + ' Question ' + f.n + ': ' + e(f.name) + ' <span class="small">· ' + f.pts + ' points · about ' + f.min + ' minutes</span></h3>' +
          '<p><b>First minute:</b> ' + e(f.start) + '</p><p class="small"><b>Parts:</b> ' + e(f.parts) + '</p><p class="small"><b>Watch out:</b> ' + e(f.trap) + '</p></div>';
      }).join('') +
      '<p class="small">Your teacher or AP coordinator confirms the date, time, and room. The AP U.S. Government and Politics exam is on Tuesday, May 4, 2027, in the morning.</p>' +
      '<div class="actions">' + links + '<a class="btn" href="#">← Home</a></div></div>');
  }
  GV.examday = { page: page };
})();
