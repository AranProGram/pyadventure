// Run with node tools/test_exams.js after regenerating the question bank.
const assert = require("node:assert/strict");
global.window = global;
global.document = {getElementById:()=>null};
require("../assets/lessons.js");
require("../assets/exam-bank.js");
require("../assets/exams.js");

assert.deepEqual(Object.keys(EXAM_BANK), LESSONS.map(l=>l.id));
for (const en of [false,true]) {
  const titles = LESSONS.map(l=>en ? l.titleEn : l.title).sort();
  for (const id of [...Object.keys(EXAM_BANK),"final"]) {
    const versions = new Set();
    for (let model=0;model<3;model++) {
      const list = PVExam.build(id,model,en);
      assert.equal(list.length,id==="final" ? titles.length : 3);
      if (id==="final") assert.deepEqual(list.map(q=>q.topic).sort(),titles);
      for (const q of list) {
        assert(q.explanation && q.prompt && q.sample && q.correct);
        assert.equal(q.options.length,3);
        assert.equal(new Set(q.options).size,3);
        assert(q.options.includes(q.correct));
      }
      versions.add(list.map(q=>q.sample+q.correct).sort().join("|"));
    }
    assert.equal(versions.size,3,id);
  }
}
console.log("All lesson and final exam models verified in both languages.");
