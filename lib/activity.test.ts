import { test } from "node:test";
import assert from "node:assert/strict";
import { activity, localDay, pickProblem } from "./activity.ts";
import { emptyProgress } from "./progress.ts";

const now = new Date(2026, 11, 27, 12);
function solved(day: number, hour = 12) {
  return { ...emptyProgress(String(day) + hour), solved: true, solved_at: new Date(2026, 11, day, hour).toISOString() };
}
test("empty history", () => {
  const result = activity([], now);
  assert.equal(result.current, 0);
  assert.equal(result.longest, 0);
});
test("gaps break streaks", () => {
  const result = activity([solved(20), solved(21), solved(24)], now);
  assert.equal(result.current, 0);
  assert.equal(result.longest, 2);
});
test("yesterday keeps current streak alive", () => {
  assert.equal(activity([solved(26)], now).current, 1);
});
test("local midnight creates separate days", () => {
  const result = activity([solved(26, 23), solved(27, 0)], now);
  assert.equal(result.current, 2);
  assert.equal(result.counts.get(localDay(now)), 1);
});
test("duplicates count once for streak and unticked solves disappear", () => {
  const result = activity([solved(27, 1), solved(27, 2), { ...solved(26), solved: false }], now);
  assert.equal(result.current, 1);
  assert.equal(result.counts.get(localDay(now)), 2);
});
test("picker uses supplied filtered matches, eligibility and last pick", () => {
  const rows = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const progress = { b: { ...emptyProgress("b"), solved: true } };
  assert.equal(pickProblem(rows, progress, "a", () => 0)?.id, "c");
  assert.equal(pickProblem([rows[1]], progress, null), null);
  assert.equal(pickProblem([rows[1]], { b: { ...progress.b, revise: true } }, "b")?.id, "b");
  assert.equal(pickProblem([], {}, null), null);
});
