const test = require("node:test");
const assert = require("node:assert/strict");
const checkAnswerKey = require("../src/lib/answerKey");

const choices = { optionA: "2x", optionB: "2y", optionC: "3x", optionD: "3y" };

test("single-choice alternatives accept either letter, not a multi-select set", () => {
  const question = { ...choices, correctOption: "A or C" };
  assert.equal(checkAnswerKey(question, "A"), true);
  assert.equal(checkAnswerKey(question, "C"), true);
  assert.equal(checkAnswerKey(question, "B"), false);
  assert.equal(checkAnswerKey(question, "A;C"), false);
  assert.equal(checkAnswerKey({ ...choices, correctOption: "A;C" }, "A"), undefined);
});

test("choices with matching leading numbers still use the letter key", () => {
  const question = { ...choices, correctOption: "B" };
  assert.equal(checkAnswerKey(question, "B"), true);
  assert.equal(checkAnswerKey(question, "A"), false);
});

test("dropped questions receive credit even if skipped", () => {
  const question = { ...choices, correctOption: "Dropped" };
  for (const response of [undefined, "", "A", "D"]) {
    assert.equal(checkAnswerKey(question, response), true);
  }
});

test("numerical alternatives and non-negative integers require valid responses", () => {
  const either = { correctOption: "41 or 42" };
  const integer = { correctOption: "Any non-negative integer" };
  for (const answer of ["41", "42", "42.0"]) assert.equal(checkAnswerKey(either, answer), true);
  for (const answer of ["40", "41.5", "42abc"]) assert.equal(checkAnswerKey(either, answer), false);
  for (const answer of ["0", "9", "100.0"]) assert.equal(checkAnswerKey(integer, answer), true);
  for (const answer of ["-1", "3.1", "NaN"]) assert.equal(checkAnswerKey(integer, answer), false);
  assert.equal(checkAnswerKey(integer, ""), undefined);
});
