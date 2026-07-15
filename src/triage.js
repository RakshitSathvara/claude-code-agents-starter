const PRIORITY_WEIGHT = Object.freeze({
  low: 0,
  medium: 10,
  high: 20,
  critical: 30,
});

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Validate and normalize a task at the system boundary.
 *
 * @param {unknown} input
 * @returns {{id: string, title: string, priority: keyof typeof PRIORITY_WEIGHT, impact: number, effort: number, dueDate: string}}
 */
export function normalizeTask(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Each task must be an object");
  }

  const task = /** @type {Record<string, unknown>} */ (input);
  const id = requireText(task.id, "id");
  const title = requireText(task.title, "title");
  const priority = requirePriority(task.priority);
  const impact = requireInteger(task.impact, "impact", 1, 5);
  const effort = requireInteger(task.effort, "effort", 1, 5);
  const dueDate = requireDate(task.dueDate);

  return { id, title, priority, impact, effort, dueDate };
}

/**
 * Score a task. Higher numbers should be handled first.
 *
 * @param {ReturnType<typeof normalizeTask>} task
 * @param {Date} [now]
 */
export function scoreTask(task, now = new Date()) {
  const daysUntilDue = daysBetweenUtc(now, task.dueDate);
  const urgency = daysUntilDue < 0 ? 15 : daysUntilDue <= 1 ? 10 : daysUntilDue <= 7 ? 5 : 0;

  return PRIORITY_WEIGHT[task.priority] + task.impact * 4 - task.effort * 2 + urgency;
}

/**
 * Validate, score, and order tasks without mutating the caller's array.
 *
 * @param {unknown} input
 * @param {{now?: Date, limit?: number}} [options]
 */
export function rankTasks(input, options = {}) {
  if (!Array.isArray(input)) {
    throw new TypeError("Task input must be an array");
  }

  const now = options.now ?? new Date();
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError("now must be a valid Date");
  }

  const limit = options.limit ?? input.length;
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RangeError("limit must be a non-negative integer");
  }

  const tasks = input.map(normalizeTask);
  ensureUniqueIds(tasks);

  return tasks
    .map((task) => ({ ...task, score: scoreTask(task, now) }))
    .sort((left, right) => {
      return (
        right.score - left.score ||
        left.dueDate.localeCompare(right.dueDate) ||
        left.id.localeCompare(right.id)
      );
    })
    .slice(0, limit);
}

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return value.trim();
}

function requirePriority(value) {
  if (typeof value !== "string" || !Object.hasOwn(PRIORITY_WEIGHT, value)) {
    throw new RangeError(`priority must be one of: ${Object.keys(PRIORITY_WEIGHT).join(", ")}`);
  }
  return /** @type {keyof typeof PRIORITY_WEIGHT} */ (value);
}

function requireInteger(value, field, minimum, maximum) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new RangeError(`${field} must be an integer from ${minimum} to ${maximum}`);
  }
  return value;
}

function requireDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError("dueDate must use YYYY-MM-DD");
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new RangeError("dueDate must be a real calendar date");
  }
  return value;
}

function daysBetweenUtc(now, dueDate) {
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueUtc = Date.parse(`${dueDate}T00:00:00.000Z`);
  return Math.ceil((dueUtc - todayUtc) / DAY_MS);
}

function ensureUniqueIds(tasks) {
  const seen = new Set();
  for (const task of tasks) {
    if (seen.has(task.id)) {
      throw new Error(`Duplicate task id: ${task.id}`);
    }
    seen.add(task.id);
  }
}

