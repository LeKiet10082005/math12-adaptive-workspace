/**
 * Chấm điểm BTVN theo cấu trúc THPTQG: 3 phần.
 *
 * Đáp án chuẩn (key) và bài làm (answers) có cùng dạng:
 *   {
 *     part1: { "1": "A", "2": "C" },                 // Trắc nghiệm ABCD
 *     part2: { "1": [true, false, true, true] },     // Đúng/Sai, 4 ý mỗi câu
 *     part3: { "1": "3.5" }                          // Trả lời ngắn (số)
 *   }
 *
 * Điểm mỗi câu: Phần I = POINTS.part1, Phần III = POINTS.part3,
 * Phần II tính lũy tiến theo số ý đúng (xem PART2_TABLE). Chỉnh ở đây nếu thầy đổi thang điểm.
 */
export const POINTS = { part1: 0.25, part3: 0.5 };
export const PART2_TABLE = [0, 0.1, 0.25, 0.5, 1.0];

const ANSWER_EPS = 1e-6;

function toNumber(v) {
  if (v === undefined || v === null) return NaN;
  return Number(String(v).trim().replace(",", "."));
}

export function gradePart1(key = {}, answers = {}) {
  let correct = 0;
  const total = Object.keys(key).length;
  for (const q of Object.keys(key)) {
    const given = String(answers[q] ?? "").trim().toUpperCase();
    if (given && given === String(key[q]).trim().toUpperCase()) correct++;
  }
  return { correct, total, points: correct * POINTS.part1, max: total * POINTS.part1 };
}

export function gradePart2(key = {}, answers = {}) {
  let points = 0;
  let correctItems = 0;
  const total = Object.keys(key).length;
  for (const q of Object.keys(key)) {
    const expected = key[q];
    const given = Array.isArray(answers[q]) ? answers[q] : [];
    const right = expected.reduce((n, v, i) => n + (given[i] === v ? 1 : 0), 0);
    correctItems += right;
    points += PART2_TABLE[Math.min(right, PART2_TABLE.length - 1)];
  }
  return { correct: correctItems, total, points, max: total * PART2_TABLE[PART2_TABLE.length - 1] };
}

export function gradePart3(key = {}, answers = {}) {
  let correct = 0;
  const total = Object.keys(key).length;
  for (const q of Object.keys(key)) {
    const a = toNumber(answers[q]);
    const b = toNumber(key[q]);
    if (!Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) < ANSWER_EPS) correct++;
  }
  return { correct, total, points: correct * POINTS.part3, max: total * POINTS.part3 };
}

export function gradeSubmission(key = {}, answers = {}) {
  const part1 = gradePart1(key.part1, answers.part1);
  const part2 = gradePart2(key.part2, answers.part2);
  const part3 = gradePart3(key.part3, answers.part3);
  const earned = part1.points + part2.points + part3.points;
  const max = part1.max + part2.max + part3.max;
  const percent = max > 0 ? Math.round((earned / max) * 10000) / 100 : 0;
  return { part1, part2, part3, earned: Math.round(earned * 100) / 100, max: Math.round(max * 100) / 100, percent };
}
