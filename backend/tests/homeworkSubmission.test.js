import { test } from "node:test";
import assert from "node:assert/strict";
import { submit as submitController } from "../src/controllers/homeworkController.js";
import {
  EmptyHomeworkSubmissionError,
  getCompletionMetrics,
  hasAnyAnswer,
  submitHomework,
} from "../src/services/homeworkSubmission.js";

const answerKey = {
  part1: { 1: "A" },
  part2: { 1: [true, false] },
  part3: { 1: "0" },
};

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("submit endpoint rejects an empty answer payload with HTTP 400 before database access", async () => {
  const req = {
    body: { topicId: "KF3", answers: { part1: {}, part2: {}, part3: {} } },
    user: { id: 1, role: "student" },
  };
  const res = responseRecorder();

  await submitController(req, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /ít nhất một câu/);
});

test("false and zero are valid filled answers and completion counts answer units", () => {
  const answers = {
    part1: {},
    part2: { 1: [false, null] },
    part3: { 1: "0" },
  };

  assert.equal(hasAnyAnswer(answers), true);
  assert.deepEqual(getCompletionMetrics(answerKey, answers), {
    answeredUnits: 2,
    totalUnits: 4,
    percent: 50,
  });
});

test("submitting twice appends two distinct attempts without overwriting history", async () => {
  const attempts = [];
  const persistAttempt = async (attempt) => {
    const submissionId = attempts.length + 1;
    attempts.push({ submissionId, ...attempt });
    return submissionId;
  };

  const firstAnswers = { part1: { 1: "A" }, part2: {}, part3: {} };
  const secondAnswers = { part1: { 1: "B" }, part2: {}, part3: {} };

  const first = await submitHomework({
    studentId: 7,
    topicId: "KF3",
    answerKey,
    answers: firstAnswers,
    persistAttempt,
  });
  const second = await submitHomework({
    studentId: 7,
    topicId: "KF3",
    answerKey,
    answers: secondAnswers,
    persistAttempt,
  });

  assert.equal(attempts.length, 2);
  assert.deepEqual(attempts.map((attempt) => attempt.submissionId), [1, 2]);
  assert.deepEqual(attempts.map((attempt) => JSON.parse(attempt.answersJson)), [firstAnswers, secondAnswers]);
  assert.equal(first.submissionId, 1);
  assert.equal(second.submissionId, 2);
});

test("answers for unknown questions do not create an attempt", async () => {
  let persisted = false;

  await assert.rejects(
    submitHomework({
      studentId: 7,
      topicId: "KF3",
      answerKey,
      answers: { part1: { 99: "A" } },
      persistAttempt: async () => { persisted = true; },
    }),
    EmptyHomeworkSubmissionError
  );
  assert.equal(persisted, false);
});
