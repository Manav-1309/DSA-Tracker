import { test } from "node:test";
import assert from "node:assert/strict";
import problems from "../data/problems.json" with { type: "json" };
import original from "../problems.json" with { type: "json" };
import { problemResources } from "./problem-resources.ts";

function resources(id: string) {
  const problem = problems.find((row) => row.id === id);
  assert.ok(problem, id);
  return problemResources(problem);
}

test("all sheet rows have a single practice destination and never select a premium LeetCode URL", () => {
  for (const problem of problems) {
    const { practice } = problemResources(problem);
    assert.ok(practice, problem.id);
    if (problem.leetcodeUrl && !problem.leetcodePremium) assert.equal(practice.href, problem.leetcodeUrl);
    else assert.notEqual(practice.provider, "LeetCode", problem.id);
  }
  assert.equal(resources("find-the-celebrity").practice?.provider, "NeetCode");
  assert.equal(resources("heapify-algorithm").practice?.provider, "Take U Forward");
});

test("Striver videos take priority and unverified solutions stay unavailable", () => {
  assert.equal(resources("two-sum").solution?.provider, "Take U Forward");
  assert.equal(resources("shortest-palindrome").solution?.provider, "NeetCode");
  assert.equal(resources("heapify-algorithm").solution, null);
});

test("Interview 150 adds 64 entries and preserves the original 269 progress IDs", () => {
  const planSource = "leetcode-interview150";
  assert.equal(problems.length, 333);
  assert.equal(new Set(problems.map(({ id }) => id)).size, problems.length);
  assert.equal(problems.filter(({ sources }) => sources.includes(planSource)).length, 150);
  assert.equal(problems.slice(0, original.length).filter(({ sources }) => sources.includes(planSource)).length, 86);
  assert.deepEqual(problems.slice(0, original.length).map((row) => ({
    ...row, sources: row.sources.filter((source) => source !== planSource),
  })), original);
  assert.equal(resources("triangle").solution?.provider, "Take U Forward");
  assert.equal(resources("add-binary").solution?.provider, "NeetCode");
});
