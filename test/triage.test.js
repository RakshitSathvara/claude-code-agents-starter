import assert from "node:assert/strict";
import test from "node:test";
import { normalizeTask, rankTasks, scoreTask } from "../src/triage.js";

const NOW = new Date("2026-07-15T12:00:00.000Z");

function task(overrides = {}) {
  return {
    id: "TASK-1",
    title: "Example task",
    priority: "medium",
    impact: 3,
    effort: 2,
    dueDate: "2026-07-16",
    ...overrides,
  };
}

test("normalizeTask trims text and returns only supported fields", () => {
  assert.deepEqual(normalizeTask({ ...task(), id: "  TASK-1 ", title: "  Example task  ", ignored: true }), task());
});

test("scoreTask combines priority, impact, effort, and due-date urgency", () => {
  assert.equal(scoreTask(normalizeTask(task()), NOW), 28);
  assert.equal(scoreTask(normalizeTask(task({ dueDate: "2026-07-14" })), NOW), 33);
});

test("rankTasks orders deterministically and does not mutate its input", () => {
  const input = [
    task({ id: "B", title: "Lower score", priority: "low", dueDate: "2026-08-01" }),
    task({ id: "A", title: "Highest score", priority: "critical" }),
    task({ id: "C", title: "Middle score", priority: "high" }),
  ];
  const original = structuredClone(input);

  const ranked = rankTasks(input, { now: NOW, limit: 2 });

  assert.deepEqual(ranked.map(({ id }) => id), ["A", "C"]);
  assert.deepEqual(input, original);
});

test("rankTasks rejects duplicate ids", () => {
  assert.throws(() => rankTasks([task(), task()], { now: NOW }), /Duplicate task id/);
});

test("normalization rejects malformed boundary values", () => {
  assert.throws(() => normalizeTask(task({ priority: "urgent" })), /priority must be one of/);
  assert.throws(() => normalizeTask(task({ impact: 6 })), /impact must be an integer/);
  assert.throws(() => normalizeTask(task({ dueDate: "2026-02-30" })), /real calendar date/);
});

