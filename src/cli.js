#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { rankTasks } from "./triage.js";

export async function main(args = process.argv.slice(2)) {
  const { file, limit } = parseArgs(args);
  const absolutePath = resolve(file);
  const source = await readFile(absolutePath, "utf8");
  const tasks = JSON.parse(source);
  const ranked = rankTasks(tasks, { limit });

  console.table(
    ranked.map(({ id, title, priority, dueDate, score }) => ({
      id,
      title,
      priority,
      due: dueDate,
      score,
    })),
  );
}

function parseArgs(args) {
  let file;
  let limit;

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === "--limit") {
      const rawLimit = args[index + 1];
      limit = Number(rawLimit);
      index += 1;
      continue;
    }
    if (argument.startsWith("--")) {
      throw new Error(`Unknown option: ${argument}`);
    }
    if (file) {
      throw new Error("Provide exactly one task JSON file");
    }
    file = argument;
  }

  if (!file) {
    throw new Error("Usage: node src/cli.js <tasks.json> [--limit N]");
  }
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 0)) {
    throw new Error("--limit must be a non-negative integer");
  }

  return { file, limit };
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  main().catch((error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}

