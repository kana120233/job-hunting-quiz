"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const data = require("../quiz-data.js");
const { calculateScores, getPriorityCategory, getResultContent, createInitialState } = require("../quiz.js");
const keys = data.priorityOrder;
function answersWithCounts(counts) {
  const used = Object.fromEntries(keys.map(key => [key, 0]));
  return Object.fromEntries(data.questions.map(q => [q.id, used[q.category]++ < counts[keys.indexOf(q.category)] ? 1 : 0]));
}

test("fixed 10 unique questions; 4/3/3 categories and binary answers", () => {
  assert.equal(data.questions.length, 10);
  assert.equal(new Set(data.questions.map(q => q.id)).size, 10);
  assert.deepEqual(keys.map(key => data.questions.filter(q => q.category === key).length), [4, 3, 3]);
  assert.deepEqual(data.options.map(o => o.value), [1, 0]);
  assert.deepEqual(data.options.map(o => o.label), ["はい", "いいえ"]);
});
for (const [name, counts, expected, priority] of [
  ["A", [1, 2, 2], [25, 67, 67], "selfAnalysis"],
  ["B", [3, 1, 2], [75, 33, 67], "companyResearch"],
  ["C", [3, 2, 1], [75, 67, 33], "selectionPrep"]
]) {
  test(`case ${name}: normalized score and result`, () => {
    const scores = calculateScores(data.questions, answersWithCounts(counts), keys);
    assert.deepEqual(keys.map(key => Math.round(scores[key])), expected);
    assert.equal(getPriorityCategory(scores, keys), priority);
    assert.equal(getResultContent(priority, data.categories, scores).action, data.categories[priority].action);
  });
}
// With 4 self-analysis questions, 33/67 are not possible for that category.
// D/E therefore test the specified score inputs directly, independently of the schema.
for (const [name, values, expected] of [
  ["D", [33, 33, 67], "selfAnalysis"],
  ["E", [67, 33, 33], "companyResearch"],
  ["all zero", [0, 0, 0], "selfAnalysis"],
  ["all complete", [100, 100, 100], "selfAnalysis"]
]) {
  test(`case ${name}: explicit tie-break`, () => {
    const scores = Object.fromEntries([...keys].reverse().map(key => [key, values[keys.indexOf(key)]]));
    assert.equal(getPriorityCategory(scores, keys), expected);
  });
}

test("priority comparison uses unrounded percentages", () => {
  assert.equal(getPriorityCategory({selfAnalysis:33.4, companyResearch:33.3, selectionPrep:67}, keys), "companyResearch");
});
test("all 1024 answer combinations match independent fraction/rank oracle", () => {
  const rank = {selfAnalysis:0, companyResearch:1, selectionPrep:2};
  for (let mask = 0; mask < 1024; mask++) {
    const answers = Object.fromEntries(data.questions.map((q, index) => [q.id, (mask >> index) & 1]));
    const expected = keys.map(key => {
      const questions = data.questions.filter(q => q.category === key);
      return {key, yes:questions.filter(q => answers[q.id] === 1).length, total:questions.length};
    });
    const scores = calculateScores(data.questions, answers, keys);
    expected.forEach(item => assert.equal(scores[item.key], item.yes / item.total * 100));
    expected.sort((a,b) => a.yes * b.total - b.yes * a.total || rank[a.key] - rank[b.key]);
    assert.equal(getPriorityCategory(scores, keys), expected[0].key);
  }
});
test("incomplete and invalid data cannot produce a result", () => {
  assert.throws(() => calculateScores(data.questions, {}, keys));
  const answers = answersWithCounts([0,0,0]);
  answers["self-01"] = 2;
  assert.throws(() => calculateScores(data.questions, answers, keys));
  assert.throws(() => calculateScores([], {}, keys));
  assert.throws(() => getPriorityCategory({selfAnalysis:NaN,companyResearch:0,selectionPrep:0}, keys));
});
test("new sessions do not share state and all-complete copy is encouraging", () => {
  const first = createInitialState();
  first.answers["self-01"] = 1;
  first.currentQuestionIndex = 9;
  first.screen = "RESULT";
  assert.deepEqual(createInitialState(), {screen:"START", currentQuestionIndex:0, answers:{}});
  assert.match(getResultContent("selfAnalysis", data.categories, {selfAnalysis:100,companyResearch:100,selectionPrep:100}).title, /もう一歩深めよう/);
});
