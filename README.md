# Claude Code agents and subagents starter

This is a runnable teaching project based on `claude-code-agents-subagents-guide.md`. It combines a small, dependency-free Node.js application with project instructions, reusable skills, least-privilege subagents, scoped rules, and a deterministic protection hook.

The application ranks engineering tasks by priority, impact, effort, and due-date urgency. The application is intentionally small: the interesting part is seeing how the main Claude Code session, skills, subagents, rules, and hooks divide responsibility.

## Run it

Requirements: Node.js 20+ and Claude Code.

```bash
npm run demo
npm test
npm run check
```

No package installation is needed because the project uses only Node.js built-ins.

Expected demo order:

1. `TASK-101` — exposed staging credential
2. `TASK-104` — intermittent session timeouts
3. `TASK-102` — payment retry metrics

## Open it in Claude Code

```bash
cd "/path/to/Claude Agent and Sub-Agents"
claude
```

On first launch, inspect and accept the workspace trust prompt. Then:

1. Run `/agents` and confirm the five project agents appear.
2. Run `/hooks` and confirm the project `PreToolUse` hook appears.
3. Type `/implement-feature` or `/prepare-pr` to confirm project skills appear.
4. Start with: `Use the codebase-researcher to explain how a task moves from JSON input to ranked CLI output. Do not edit files.`

If Claude Code was already running before the `.claude/agents` or `.claude/skills` directory was first created, restart it once. Later changes inside those existing directories are detected automatically.

## What each layer demonstrates

| Layer | Files | Responsibility |
|---|---|---|
| Working app | `src/`, `test/`, `fixtures/` | Something real to run, change, debug, and review |
| Main context | `CLAUDE.md` | Durable project commands, architecture, and completion rules |
| Conditional rules | `.claude/rules/` | Instructions loaded only for matching paths |
| Skills | `.claude/skills/` | Reusable procedures that use the current conversation context |
| Subagents | `.claude/agents/` | Isolated specialists with focused prompts and tool access |
| Settings | `.claude/settings.json` | Shared permission rules and deterministic lifecycle hooks |
| Enforcement | `scripts/validate-protected-files.mjs` | Blocks editing protected paths even if a prompt suggests doing so |

The runtime relationship is:

```text
Developer request
      |
      v
Main Claude Code session <--- CLAUDE.md + matching rules
      |
      +--- optionally loads a skill (shared context/procedure)
      |
      +--- delegates a bounded task ---> subagent (isolated context/tools)
      |                                      |
      |<-------------- concise result -------+
      |
      +--- edits and verifies; hooks enforce hard policies
```

## The five starter agents

- `codebase-researcher`: read-only architecture and data-flow discovery.
- `root-cause-debugger`: reproduces, diagnoses, edits, and tests a bounded fix.
- `correctness-reviewer`: read-only independent regression review.
- `security-reviewer`: read-only trust-boundary and exploitability review.
- `test-reviewer`: read-only test adequacy review with permission to run tests.

Notice that only the debugger receives `Edit` and `Write`. Reviewers can inspect independently without silently changing what they review.

## The three skills

- `/implement-feature`: explore → plan → implement → verify → independent review.
- `/investigate-incident`: bounded, evidence-first diagnosis with competing hypotheses.
- `/prepare-pr`: explicitly invoked final validation and PR-summary procedure; it does not commit or push.

A skill is best when the procedure needs the current conversation. A subagent is best when the work should have separate context, restricted tools, noisy intermediate output, or independent judgment.

## A 15-minute developer demo

1. **Run the app (2 min):** show `npm run demo`, then open `src/triage.js` and `test/triage.test.js`.
2. **Show persistent context (2 min):** explain `CLAUDE.md` and one path-scoped rule.
3. **Show specialization (3 min):** open two agent definitions and compare their `description`, `tools`, procedure, output contract, and stopping condition.
4. **Delegate research (3 min):** invoke `codebase-researcher` with the prompt above and show that only its summary returns.
5. **Run a workflow (3 min):** invoke `/implement-feature Add a --priority CLI filter with tests; preserve existing output when omitted.`
6. **Close with enforcement (2 min):** show the `.env`/generated-file deny rules and the `PreToolUse` hook. Explain that instructions guide judgment while permissions and hooks enforce policy.

Do the feature exercise on a disposable branch if you want to keep this starter pristine:

```bash
git switch -c demo/priority-filter
```

## Important version note

This machine currently has Claude Code `2.1.185`. The project uses features available in that release. Current documentation may describe newer behavior, so check both `claude --version` and the feature's version note before teaching a newly released capability. In particular, modern Claude Code supports nested subagents, but deep coordinator hierarchies still add cost and context loss; this starter intentionally stays at one delegation layer.

Continue with [Developer walkthrough](docs/DEVELOPER_WALKTHROUGH.md) and [Next steps and online searches](docs/NEXT_STEPS_AND_SEARCHES.md).
