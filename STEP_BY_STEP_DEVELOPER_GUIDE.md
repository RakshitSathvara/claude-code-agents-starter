# Claude Code Agents and Subagents: My Step-by-Step Developer Guide

This is a self-contained guide for explaining and demonstrating this project to another developer. It includes the speaking points, commands, prompts, expected results, troubleshooting, and follow-up research in one file.

---

## 1. What this project teaches

This project demonstrates how to use Claude Code effectively with:

- A main Claude Code session
- Persistent project instructions in `CLAUDE.md`
- Path-specific project rules
- Reusable skills
- Specialized subagents
- Least-privilege tool access
- Permission rules and deterministic hooks
- Independent implementation review

The most important principle is:

> Do not add agents just because a task has multiple steps. Add a subagent when separate context, specialized instructions, restricted permissions, noisy output, parallel investigation, or independent verification provides clear value.

---

## 2. Mental model

Use this table when introducing the concepts:

| Mechanism | Meaning | When to use it |
|---|---|---|
| Main session | The primary Claude Code conversation | Planning, coding, testing, and user discussion need shared context |
| `CLAUDE.md` | Persistent project knowledge | Commands, architecture, conventions, and completion rules should apply across sessions |
| Rule | Instructions loaded for matching paths | Different parts of the repository need different guidance |
| Skill | A reusable procedure | A repeated workflow needs the current conversation context |
| Subagent | A specialist with separate context and tools | Work is focused, noisy, independently reviewable, or requires restricted permissions |
| Hook | Deterministic code triggered by an event | A policy must be enforced rather than merely suggested |
| Worktree | A separate Git working directory | Multiple workers may edit code concurrently |
| Agent team | Coordinated workers with shared tasks and messaging | Workers must communicate and coordinate directly |
| Agent SDK | Programmatic agent runtime | Agents need to become part of an application or automated service |

The project follows this flow:

```text
Developer request
      |
      v
Main Claude Code session <--- CLAUDE.md + matching rules
      |
      +--- optionally loads a skill
      |
      +--- delegates focused work to a subagent
      |                         |
      |<----- concise result ---+
      |
      +--- implements and verifies the change
      |
      +--- permissions and hooks enforce hard policies
```

---

## 3. Before the demonstration

Open a terminal and enter the repository:

```bash
cd "/Users/rakshit/Documents/Claude Agent and Sub-Agents"
```

Confirm that the working tree is clean or understand any existing changes:

```bash
git status
```

Run the complete baseline validation:

```bash
npm run check
```

Run the application:

```bash
npm run demo
```

The project has no third-party runtime dependencies, so `npm install` is not required. It uses Node.js built-ins and the built-in `node:test` runner.

The demo should display three ranked tasks, beginning with:

1. `TASK-101` — Rotate an exposed staging credential
2. `TASK-104` — Investigate intermittent session timeouts
3. `TASK-102` — Add retry metrics to the payment worker

If `npm run check` fails, resolve the failure before presenting. The working baseline contains seven passing tests.

---

## 4. Suggested 25–30 minute presentation

### Step 1: Introduce the purpose — 2 minutes

Say:

> This is a small, working Node.js project for teaching Claude Code agent architecture. The application is intentionally simple so we can focus on how instructions, skills, subagents, permissions, and hooks divide responsibility.

Then say:

> The goal is not to maximize the number of agents. The goal is to use the smallest number of agents with clear responsibilities, minimal permissions, measurable verification, and explicit stopping conditions.

### Step 2: Run the working application — 3 minutes

Run:

```bash
npm run demo
npm run check
```

Explain:

- `npm run demo` ranks engineering tasks.
- `npm run check` checks JavaScript syntax and runs all tests.
- The application is dependency-free.
- A working baseline is important before asking an agent to modify anything.

### Step 3: Explain the application architecture — 3 minutes

Open these files:

- `src/cli.js`
- `src/triage.js`
- `fixtures/tasks.json`
- `test/triage.test.js`
- `test/cli.test.js`

Explain the execution flow:

```text
fixtures/tasks.json
        |
        v
src/cli.js reads and parses JSON
        |
        v
normalizeTask validates every task
        |
        v
scoreTask calculates its score
        |
        v
rankTasks sorts and limits results
        |
        v
src/cli.js displays the table
```

Key architecture boundary:

- `src/cli.js` handles file and console input/output.
- `src/triage.js` contains domain logic and performs no file or console I/O.
- Tests inject a fixed date so time-dependent behavior is deterministic.

### Step 4: Explain `CLAUDE.md` — 2 minutes

Open `CLAUDE.md`.

Say:

> Claude Code automatically loads CLAUDE.md as persistent project context. It should contain concise and durable information that Claude needs across normal sessions.

Point out that this file defines:

- Project commands
- Architecture boundaries
- Public API expectations
- Validation requirements
- Required tests
- Protected areas

Important distinction:

> CLAUDE.md guides the model, but it is not a hard security boundary. Hard restrictions belong in permissions, hooks, sandboxes, or external policies.

### Step 5: Explain path-specific rules — 2 minutes

Open `.claude/rules/`.

The project contains:

- `testing.md`
- `security.md`
- `migrations.md`

Say:

> Rules provide instructions only when Claude works with matching paths. This prevents every specialized instruction from consuming context during unrelated tasks.

Examples:

- Testing rules apply to source and test files.
- Security rules apply to source code, scripts, and fixtures.
- Migration rules apply only if database migration paths are introduced.

### Step 6: Explain subagents — 4 minutes

Open:

```text
.claude/agents/review/correctness-reviewer.md
```

Walk through the frontmatter:

- `name`: stable identity used to invoke the agent.
- `description`: tells Claude what the agent does and when to delegate.
- `tools`: an allowlist of capabilities.
- `model: inherit`: uses the parent session's available model.
- `permissionMode`: controls how permissions are handled.
- `maxTurns`: bounds autonomous exploration and cost.

Then explain the Markdown body:

- Mission
- Ordered review procedure
- Evidence standard
- Output contract
- Prohibition against editing
- Clear success response: `No material findings`

Compare it with:

```text
.claude/agents/debugging/root-cause-debugger.md
```

Say:

> The correctness reviewer can read and test but cannot edit. The debugger can edit because a bounded repair is part of its job. This demonstrates least privilege.

The five included agents are:

| Agent | Responsibility | Can edit? |
|---|---|---:|
| `codebase-researcher` | Trace architecture, callers, data flow, and tests | No |
| `root-cause-debugger` | Reproduce, diagnose, repair, and verify failures | Yes |
| `correctness-reviewer` | Find defects, regressions, and API changes | No |
| `security-reviewer` | Inspect trust boundaries and exploitable weaknesses | No |
| `test-reviewer` | Assess test adequacy and missing cases | No |

### Step 7: Explain skills — 3 minutes

Open:

```text
.claude/skills/implement-feature/SKILL.md
```

Say:

> A skill is a reusable procedure. It normally runs in the main conversation context, so planning, decisions, implementation, tests, and user feedback remain connected.

The three skills are:

- `/implement-feature`: explore, plan, implement, verify, and independently review.
- `/investigate-incident`: investigate with bounded competing hypotheses.
- `/prepare-pr`: validate a completed change and prepare a PR summary.

`prepare-pr` uses `disable-model-invocation: true`, which means it should be invoked deliberately by the user instead of being selected automatically.

The important distinction is:

> A skill defines how to perform a reusable procedure. A subagent creates an isolated worker configured for a specialized role.

### Step 8: Explain permissions and hooks — 3 minutes

Open:

```text
.claude/settings.json
```

Show the permission rules that protect:

- `.env`
- `src/generated/`
- Sensitive publishing and pushing operations

Then open:

```text
scripts/validate-protected-files.mjs
```

Explain:

> Before an Edit or Write tool executes, the PreToolUse hook receives structured JSON describing the request. The hook exits with status 2 when the target is protected, which blocks the operation.

Test the hook without asking Claude to edit a file:

```bash
printf '%s' '{"tool_input":{"file_path":"/tmp/project/.env"}}' \
  | node scripts/validate-protected-files.mjs
echo $?
```

Expected result:

```text
2
```

Now test a normal path:

```bash
printf '%s' '{"tool_input":{"file_path":"/tmp/project/src/triage.js"}}' \
  | node scripts/validate-protected-files.mjs
echo $?
```

Expected result:

```text
0
```

Summarize the layers:

```text
Prompt or CLAUDE.md = guidance
Tool allowlist       = capability restriction
Permission rule      = access policy
Hook                 = deterministic event-time enforcement
Sandbox              = operating-system isolation
```

### Step 9: Start Claude Code — 2 minutes

Run:

```bash
claude
```

On first launch, review `.claude/settings.json` before accepting workspace trust.

Inside Claude Code, run:

```text
/agents
```

Confirm that the five agents appear.

Then run:

```text
/hooks
```

Confirm that the project `PreToolUse` hook appears.

Type `/implement-feature` and `/prepare-pr` to confirm the project skills appear in command completion.

If this is the first time the `.claude/agents` or `.claude/skills` directory has existed and the items do not appear, restart Claude Code once.

### Step 10: Demonstrate isolated research — 3 minutes

Send this prompt:

```text
Use the codebase-researcher to trace how untrusted task JSON becomes ranked CLI output.

Return only:
- execution flow
- validation boundaries
- relevant files and symbols
- constraints
- open questions

Do not edit files.
```

After it finishes, explain:

> The subagent performed its exploration in a fresh context. Its detailed searches stayed out of the parent conversation, and only its concise result returned.

### Step 11: Demonstrate skill-driven implementation — optional 5–10 minutes

Create a disposable branch before changing the starter:

```bash
git switch -c demo/priority-filter
```

Inside Claude Code, invoke:

```text
/implement-feature Add a --priority CLI filter.

Acceptance criteria:
- Accept low, medium, high, or critical.
- Reject unsupported values.
- Preserve existing behavior when the option is omitted.
- Add unit and CLI tests.
```

Ask the developer to observe this sequence:

```text
Explore
  ↓
State assumptions
  ↓
Create a small plan
  ↓
Implement incrementally
  ↓
Run focused tests
  ↓
Run npm run check
  ↓
Inspect the final diff
  ↓
Request independent review
```

### Step 12: Demonstrate independent review — 3 minutes

After an implementation, send:

```text
Run the correctness-reviewer and test-reviewer independently on the current diff.

They must not edit files.
Require evidence for every finding.
Synthesize and deduplicate their results.
```

Explain:

> The implementation agent has already formed assumptions about its solution. A fresh reviewer receives a separate context and is better positioned to challenge those assumptions.

For security-sensitive changes, add:

```text
Also run the security-reviewer. Identify attacker-controlled inputs and report only exploitable or high-impact findings supported by a concrete code path.
```

### Step 13: Prepare the handoff — 2 minutes

Run:

```text
/prepare-pr main
```

The skill should:

- Inspect Git status and the focused diff
- Avoid unrelated changes
- Run `npm run check`
- Request independent review
- Produce a proposed PR title and summary
- Report tests, risks, and reviewer notes

It must not commit, push, or create a pull request unless the user explicitly requests those actions.

---

## 5. Reusable demonstration prompts

### Explain an unfamiliar module

```text
Use the codebase-researcher to explain src/triage.js.

Trace:
- public entry points
- input validation
- scoring behavior
- sorting behavior
- errors
- relevant tests

Do not edit files. Separate confirmed facts from assumptions.
```

### Investigate a test failure

```text
Use the root-cause-debugger to investigate this failing command: npm test.

Reproduce the failure first.
Test at most three distinct hypotheses.
Do not edit until the root cause is supported by evidence.
Make the smallest fix and run focused then complete validation.
```

### Review correctness

```text
Use the correctness-reviewer to inspect the current diff for functional defects, regressions, edge cases, and accidental public API changes.

Do not edit files.
For every finding, include the file, symbol, reproduction, evidence, minimal fix, and verification test.
```

### Review security

```text
Use the security-reviewer to inspect the current diff.

Identify trust boundaries and attacker-controlled inputs.
Check validation, secret handling, command execution, path traversal, logging, and unsafe defaults.
Do not report speculative findings without a concrete code path.
Do not edit files.
```

### Review tests

```text
Use the test-reviewer to map every acceptance criterion and changed branch to a test.

Run the smallest relevant test command.
Report required missing tests separately from optional hardening.
Do not edit files.
```

### Run independent investigations in parallel

```text
Use separate read-only subagents to investigate:
1. input validation
2. scoring and sorting behavior
3. test coverage

Run them independently and synthesize one deduplicated report.
Do not edit files.
```

---

## 6. How to decide which mechanism to use

Use this sequence for real development work:

1. **Can the main session handle the task cleanly?** Keep it in the main session.
2. **Is it a reusable procedure needing current context?** Create or use a skill.
3. **Is it focused, noisy, specialized, or independently reviewable?** Use a subagent.
4. **Does it need the complete current conversation?** Use a fork when supported and appropriate.
5. **Will multiple workers edit concurrently?** Give them separate Git worktrees.
6. **Are there unrelated long-running tasks?** Use separate background sessions or Agent View.
7. **Must workers communicate or share tasks?** Consider an agent team.
8. **Is orchestration large-scale and repeatable?** Consider a dynamic workflow.
9. **Must the agent loop become part of a product?** Use the Agent SDK.

---

## 7. Common mistakes to explain

### Creating too many agents

Each agent needs context, repository exploration, tokens, and result synthesis. More agents can increase latency and cost without improving quality.

### Giving agents overlapping roles

Roles such as “clean code reviewer,” “quality reviewer,” and “maintainability reviewer” are likely to duplicate findings. Prefer distinct roles such as correctness, security, performance, and testing.

### Giving every agent editing and Bash access

Research and review agents usually do not need to modify files. Tool access should match the actual responsibility.

### Using vague prompts

“Review the code” does not define scope, evidence, output format, or completion. Include acceptance criteria and require concrete file and symbol evidence.

### Treating prompt text as enforcement

“Never edit production files” is guidance. Use deny rules, hooks, worktrees, sandboxing, and environment isolation when the restriction must hold.

### Returning raw logs to the parent

Ask subagents to return failing test names, the first relevant error, likely shared causes, and exact file locations instead of full logs.

### Parallel editing in one checkout

Agents can overwrite changes or reason from inconsistent state. Use Git worktrees when workers edit simultaneously.

### Allowing unlimited retries

Define stopping conditions, such as three distinct repair attempts or stopping after two attempts produce no new evidence.

---

## 8. Questions a developer may ask

### Is the main Claude Code session already an agent?

Yes. It can inspect files, run commands, edit code, test, and iterate. A subagent is an additional isolated worker, not a requirement for agentic behavior.

### Does a subagent see the complete parent conversation?

Normally, a named subagent starts with fresh context. The parent provides a delegation message, and project instructions may also load according to Claude Code's configuration and version. The delegated task must include enough scope and acceptance criteria.

### Why use a subagent for tests?

Large test runs can produce verbose output. Keeping raw output in the subagent's context prevents it from filling the main conversation; only the relevant failures and likely causes need to return.

### Why use an independent reviewer?

The implementation agent has already committed to a design. A fresh context reduces anchoring and gives the reviewer a better chance of finding missing requirements or regressions.

### What is the difference between a skill and an agent?

A skill provides reusable instructions, usually in the current conversation. An agent provides a separate configured worker with its own context and tool access.

### Are hooks the same as prompts?

No. Prompts guide model behavior. Command hooks execute deterministic code at lifecycle events and can block actions.

### When should we use worktrees?

Use worktrees when multiple sessions or agents may edit files concurrently. A worktree isolates their file states and Git branches.

### Should every repository use these five agents?

No. This is a starter suite. Keep only roles tied to recurring engineering needs, improve their descriptions and output contracts, and add new roles only when existing roles cannot be made sufficiently focused.

---

## 9. Troubleshooting

### Agents do not appear in `/agents`

1. Confirm the files exist under `.claude/agents/`.
2. Confirm every file has valid YAML frontmatter with `name` and `description`.
3. Restart Claude Code if the agents directory was created after the session started.
4. Check the installed version:

```bash
claude --version
```

### Skills do not appear

1. Confirm each skill has `.claude/skills/<skill-name>/SKILL.md`.
2. Check the YAML frontmatter.
3. Restart once if the top-level skills directory was created after session start.

### The protection hook does not appear

1. Inspect `.claude/settings.json` for valid JSON.
2. Run `/hooks` inside Claude Code.
3. Confirm `scripts/validate-protected-files.mjs` exists.
4. Run the manual hook tests from Step 8.
5. Start Claude Code with debug logging if configuration errors remain.

### Claude asks for permission to run tests

This is expected when the command is not already allowed. Review the command carefully and approve only the required scope. Do not use bypass-permissions mode on a normal development machine merely to avoid prompts.

### GitHub push reports “Repository not found”

Inspect the configured remote:

```bash
git remote -v
```

Make sure the repository exists and replace any placeholder with the actual GitHub owner and repository:

```bash
git remote set-url origin https://github.com/ACTUAL-USERNAME/ACTUAL-REPOSITORY.git
git push -u origin main
```

Also confirm that the authenticated GitHub account has access to private or organization repositories.

---

## 10. Next steps after the demonstration

1. Run the baseline and presentation once without an audience.
2. Practice the read-only codebase-researcher example.
3. Perform the priority-filter feature exercise on a disposable branch.
4. Compare a manual code review with the correctness and test reviewers.
5. Replace one generic agent with a specialist for a recurring problem in your own repository.
6. Tighten its description, tool allowlist, evidence standard, and stopping condition.
7. Add a project hook only for a deterministic rule that genuinely needs enforcement.
8. Use worktrees before trying parallel implementation.
9. Track agent usefulness, latency, false findings, and token cost.
10. Pin and document the Claude Code version used by the team.

---

## 11. What to search online

Search official documentation first. These queries can be copied directly into a search engine:

| Learning goal | Search query |
|---|---|
| Custom subagents | `site:code.claude.com/docs/en/sub-agents "Supported frontmatter fields"` |
| Explicit agent invocation | `site:code.claude.com/docs/en/sub-agents "Invoke subagents explicitly"` |
| Skills and forked context | `site:code.claude.com/docs/en/slash-commands "context: fork"` |
| Project memory and rules | `site:code.claude.com/docs/en CLAUDE.md .claude/rules paths` |
| Permission precedence | `site:code.claude.com/docs/en/permissions "deny" "ask" "allow"` |
| Blocking hooks | `site:code.claude.com/docs/en/hooks PreToolUse "exit code 2"` |
| Parallel agent choices | `site:code.claude.com/docs/en/agents subagents agent view teams worktrees` |
| Worktree isolation | `site:code.claude.com/docs/en worktrees parallel sessions` |
| Agent teams | `site:code.claude.com/docs/en agent teams experimental shared task list` |
| MCP security | `site:code.claude.com/docs/en/mcp security credentials prompt injection` |
| Programmatic agents | `site:code.claude.com/docs/en/agent-sdk subagents TypeScript query` |
| Release changes | `site:github.com/anthropics/claude-code releases subagents hooks skills` |

Recommended official reading order:

1. [Create custom subagents](https://code.claude.com/docs/en/sub-agents)
2. [Extend Claude with skills](https://code.claude.com/docs/en/slash-commands)
3. [Configure permissions](https://code.claude.com/docs/en/permissions)
4. [Hooks reference](https://code.claude.com/docs/en/hooks)
5. [Run agents in parallel](https://code.claude.com/docs/en/agents)
6. [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)

When reading online, verify:

- The documentation update date
- Minimum Claude Code version
- Whether a feature is stable, preview, or experimental
- Whether settings apply to the main session, subagents, plugins, or managed policy
- Whether a restriction is prompt guidance, a permission rule, a hook, or sandbox enforcement
- Whether parallel workers share a checkout or use separate worktrees
- Whether the article discusses Claude Code or the separate Agent SDK

Do not copy third-party agents, hooks, plugins, or MCP configurations into a real repository without reviewing every prompt, tool permission, command, credential requirement, and data destination.

---

## 12. Final summary to give the developer

Finish the presentation with this statement:

> Claude Code's main session should handle work that benefits from shared context. Skills make repeated procedures consistent. Subagents isolate focused or noisy work and make independent review possible. Permissions restrict capabilities, while hooks enforce deterministic rules. The best setup is not the one with the most agents; it is the one with clear responsibilities, least privilege, measurable verification, and explicit stopping conditions.

