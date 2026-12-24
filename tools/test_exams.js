// Run with node tools/test_exams.js after regenerating the question bank.
const assert = require("node:assert/strict");
global.window = global;
global.document = {getElementById:()=>null};
require("../assets/lessons.js");
require("../assets/exam-bank.js");
require("../assets/assessment.js");
require("../assets/exams.js");

assert.deepEqual(Object.keys(EXAM_BANK), LESSONS.map(l=>l.id));
const progress = {_exams:{}};
for (const [i,mod] of MODULES.entries()) {
  for (const lesson of mod.lessons) {
    assert(!PVExam.canTake(mod.id,progress));
    assert(!PVExam.canTake("final",progress));
    assert.equal(PVExam.nextStep(progress).lesson.id,lesson.id);
    assert(PVExam.unlocked(lesson.id,progress));
    assert(!("solution" in lesson));
    assert(PVTasks[lesson.id].hint.every(h=>h.length>40));
    progress[lesson.id] = {done:true};
  }
  assert(PVExam.canTake(mod.id,progress));
  assert.equal(PVExam.nextStep(progress).exam,mod.id);
  assert(!PVExam.canTake("final",progress));
  const next = MODULES[i+1];
  if (next) {
    assert(!PVExam.unlocked(next.lessons[0].id,progress));
    assert(!PVExam.canTake(next.id,progress));
  }
  const old = structuredClone(progress);
  for (const lesson of mod.lessons) old._exams[lesson.id] = 1;
  assert(PVExam.submitted(mod,old));
  delete old._exams[mod.lessons[0].id];
  assert(!PVExam.submitted(mod,old));
  progress._exams[mod.id] = 0;
  assert(PVExam.canTake(mod.id,progress));
}
assert.equal(PVExam.nextStep(progress).exam,"final");
assert(PVExam.canTake("final",progress));
assert(!PVExam.canTake("m0_l1",progress));
for (const en of [false,true]) {
  for (const {id,lessons} of [...MODULES,{id:"final",lessons:LESSONS}]) {
    const versions = new Set();
    for (let model=0;model<3;model++) {
      const list = PVExam.build(id,model,en);
      assert.equal(list.length,PVExam.size(id));
      const coding = list.pop();
      assert(coding.coding && coding.cases.length && coding.prompt && !coding.prompt.includes("@"));
      assert(list.some(q=>q.theory));
      for (const lesson of lessons) {
        const questions = list.filter(q=>q.topic===(en ? lesson.titleEn : lesson.title));
        assert.equal(questions.length,id==="final"?1:2);
        if(id!=="final") assert.equal(questions.filter(q=>q.theory).length,1);
      }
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
console.log("All modules, legacy scores, unlocks and exam models verified in both languages.");
