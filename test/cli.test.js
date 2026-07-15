import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("CLI ranks the fixture and honors --limit", () => {
  const result = spawnSync(process.execPath, ["src/cli.js", "fixtures/tasks.json", "--limit", "2"], {
    cwd: process.cwd(),
    encoding: "utf8",
  });

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /TASK-101/);
  assert.match(result.stdout, /TASK-104/);
  assert.doesNotMatch(result.stdout, /TASK-103/);
});

test("CLI returns a useful error for invalid arguments", () => {
  const result = spawnSync(process.execPath, ["src/cli.js", "fixtures/tasks.json", "--limit", "many"], {
    cwd: process.cwd(),
    encoding: "utf8",
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /--limit must be a non-negative integer/);
});

