import { test } from "node:test";
import assert from "node:assert/strict";
import { gradePart1, gradePart2, gradePart3, gradeSubmission } from "../src/services/grading.js";

test("Phần I: đếm câu đúng, không phân biệt hoa thường", () => {
  const r = gradePart1({ 1: "A", 2: "C" }, { 1: "a", 2: "B" });
  assert.equal(r.correct, 1);
  assert.equal(r.points, 0.25);
  assert.equal(r.max, 0.5);
});

test("Phần II: điểm lũy tiến 0 / 0.1 / 0.25 / 0.5 / 1.0", () => {
  const key = { 1: [true, true, true, true] };
  const pts = (given) => gradePart2(key, { 1: given }).points;
  assert.equal(pts([false, false, false, false]), 0);
  assert.equal(pts([true, false, false, false]), 0.1);
  assert.equal(pts([true, true, false, false]), 0.25);
  assert.equal(pts([true, true, true, false]), 0.5);
  assert.equal(pts([true, true, true, true]), 1);
});

test("Phần III: nhận dấu phẩy thập phân và số âm", () => {
  const r = gradePart3({ 1: "3.5", 2: "-2" }, { 1: "3,5", 2: "-2" });
  assert.equal(r.correct, 2);
  assert.equal(r.points, 1);
});

test("Phần III: bỏ trống hoặc sai thì không có điểm", () => {
  const r = gradePart3({ 1: "3.5", 2: "-2" }, { 2: "abc" });
  assert.equal(r.correct, 0);
});

test("Tổng hợp: tính phần trăm hoàn thành", () => {
  const key = { part1: { 1: "A" }, part2: { 1: [true, false, true, true] }, part3: { 1: "4" } };
  const answers = { part1: { 1: "A" }, part2: { 1: [true, false, true, true] }, part3: { 1: "4" } };
  const r = gradeSubmission(key, answers);
  assert.equal(r.earned, r.max);
  assert.equal(r.percent, 100);
});
