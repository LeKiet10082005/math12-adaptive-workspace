import { gradeSubmission } from "./grading.js";

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isFilled = (value) =>
  (typeof value === "string" && value.trim() !== "") ||
  (typeof value === "number" && Number.isFinite(value));

export class EmptyHomeworkSubmissionError extends Error {
  constructor() {
    super("Cần trả lời ít nhất một câu trước khi nộp bài");
    this.name = "EmptyHomeworkSubmissionError";
  }
}

export function hasAnyAnswer(answers) {
  if (!isRecord(answers)) return false;

  const part1 = isRecord(answers.part1) ? answers.part1 : {};
  if (Object.values(part1).some(isFilled)) return true;

  const part2 = isRecord(answers.part2) ? answers.part2 : {};
  if (Object.values(part2).some((items) => Array.isArray(items) && items.some((item) => typeof item === "boolean")))
    return true;

  const part3 = isRecord(answers.part3) ? answers.part3 : {};
  return Object.values(part3).some(isFilled);
}

export function getCompletionMetrics(answerKey, answers) {
  const key = isRecord(answerKey) ? answerKey : {};
  const given = isRecord(answers) ? answers : {};
  const keyPart1 = isRecord(key.part1) ? key.part1 : {};
  const keyPart2 = isRecord(key.part2) ? key.part2 : {};
  const keyPart3 = isRecord(key.part3) ? key.part3 : {};
  const answerPart1 = isRecord(given.part1) ? given.part1 : {};
  const answerPart2 = isRecord(given.part2) ? given.part2 : {};
  const answerPart3 = isRecord(given.part3) ? given.part3 : {};

  let totalUnits = Object.keys(keyPart1).length + Object.keys(keyPart3).length;
  let answeredUnits = 0;

  for (const questionId of Object.keys(keyPart1)) {
    if (isFilled(answerPart1[questionId])) answeredUnits++;
  }

  for (const [questionId, expected] of Object.entries(keyPart2)) {
    if (!Array.isArray(expected)) continue;
    totalUnits += expected.length;
    const provided = Array.isArray(answerPart2[questionId]) ? answerPart2[questionId] : [];
    for (let index = 0; index < expected.length; index++) {
      if (typeof provided[index] === "boolean") answeredUnits++;
    }
  }

  for (const questionId of Object.keys(keyPart3)) {
    if (isFilled(answerPart3[questionId])) answeredUnits++;
  }

  const percent = totalUnits > 0
    ? Math.round((answeredUnits / totalUnits) * 10000) / 100
    : 0;

  return { answeredUnits, totalUnits, percent };
}

export async function submitHomework({ studentId, topicId, answerKey, answers, persistAttempt }) {
  const completion = getCompletionMetrics(answerKey, answers);
  if (completion.answeredUnits === 0) throw new EmptyHomeworkSubmissionError();

  const result = gradeSubmission(answerKey, answers);
  const submissionId = await persistAttempt({
    studentId,
    topicId,
    answersJson: JSON.stringify(answers),
    completionPercent: completion.percent,
    scorePercent: result.percent,
    score: result.earned,
  });

  return {
    submissionId,
    result,
    completionPercent: completion.percent,
    scorePercent: result.percent,
  };
}
