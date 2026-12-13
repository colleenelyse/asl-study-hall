/* asl.cool/anatomy — the whole course (2026-12-12, Colleen: "now that we're building the whole class, it should just be the course name").
   Each unit is its own data file (course-u1.js, course-u2.js, course-u3.js, course-u32.js) that calls AN.addUnit({...}).
   Unit 4 Muscular System is the original site (data.js, questions.js, art.js). app.js turns every unit into sections and activities. */
AN.units = AN.units || [];
AN.addUnit = function (u) { AN.units.push(u); };
