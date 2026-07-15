# Developer walkthrough

## 1. Understand the sample application

`src/cli.js` is the boundary. It parses a file path and optional limit, reads JSON, calls `rankTasks`, and formats the result.

`src/triage.js` is the domain layer. Its flow is:

1. `normalizeTask` validates each untrusted object and removes unsupported fields.
2. `scoreTask` combines priority, impact, effort, and due-date urgency.
3. `rankTasks` rejects duplicate IDs, sorts deterministically, and applies the limit.

The domain layer does no file or console I/O, so tests can inject a fixed date and remain deterministic. `test/cli.test.js` adds a small process-level check around the boundary.

## 2. Explain the agent architecture

Start with the decision, not the file tree:

- Keep small, context-heavy work in the main session.
- Use a skill for a reusable procedure that benefits from the current context.
- Use a subagent for a bounded investigation, separate permissions, noisy output, or independent review.
- Use a hook or deny rule when a policy must be enforced rather than remembered.

Then show one file from each layer:

1. `CLAUDE.md`: concise knowledge every normal session should know.
2. `.claude/skills/implement-feature/SKILL.md`: an ordered reusable workflow.
3. `.claude/agents/review/correctness-reviewer.md`: a fresh reviewer with read/test tools but no editing tools.
4. `.claude/settings.json`: project-level permission and hook configuration.
5. `scripts/validate-protected-files.mjs`: deterministic policy code.

## 3. How to read an agent definition

Use `correctness-reviewer.md` as the example:

- `name` is the stable identity Claude invokes.
- `description` is routing metadata: it says what the agent does and when to use it.
- `tools` is an allowlist. Omitting `Edit` and `Write` makes this role read-only even if its prompt is manipulated.
- `model: inherit` avoids assuming a model that may be unavailable in another organization.
- `maxTurns` bounds cost and prevents endless exploration.
- The Markdown body defines mission, process, evidence standard, result schema, and stopping behavior.

The system prompt should be operational, not merely a persona. “You are an expert” does not define scope, evidence, or completion.

## 4. How to read a skill

Use `implement-feature/SKILL.md`:

- Its description lets Claude select it when a feature request matches.
- `$ARGUMENTS` contains the feature text supplied after the slash command.
- The workflow runs in the main context, where planning, editing, test evidence, and user discussion remain connected.
- It delegates only the independent final review, where context separation adds value.

`prepare-pr` sets `disable-model-invocation: true`, making it an explicit user action. This is appropriate because preparing a PR is a deliberate workflow boundary.

## 5. Permissions versus hooks

The settings file demonstrates two layers:

- Permission deny rules remove access to `.env` and generated paths.
- The `PreToolUse` hook inspects each edit request and exits with status `2` for those protected paths.

The duplication is intentional defense in depth for teaching. The prompt explains the rule, permissions restrict capability, and the hook makes the protected-path decision deterministic and auditable.

To test the hook without asking Claude to edit anything:

```bash
printf '%s' '{"tool_input":{"file_path":"/tmp/project/.env"}}' \
  | node scripts/validate-protected-files.mjs
echo $?
```

The exit code should be `2`. A normal source path should return `0`.

## 6. Suggested demo prompts

Architecture research:

```text
Use the codebase-researcher to trace how untrusted task JSON becomes ranked CLI output. Return only the flow, validation boundaries, relevant files, and open questions. Do not edit.
```

Independent parallel review:

```text
Run the correctness-reviewer and test-reviewer independently on the current diff. They must not edit files. Synthesize and deduplicate their evidence.
```

Bounded debugging:

```text
Use the root-cause-debugger to investigate this failing command: npm test. Reproduce first, test at most three hypotheses, and make the smallest fix only after proving the cause.
```

Skill-driven implementation:

```text
/implement-feature Add a --priority CLI filter. Accept low, medium, high, or critical; reject other values; preserve behavior when omitted; add unit and CLI tests.
```

Explicit handoff:

```text
/prepare-pr main
```

## 7. What not to claim in the explanation

- More agents are not automatically faster or better; they repeat exploration and consume separate tokens.
- Prompt text alone is not a hard security boundary.
- Worktrees isolate concurrent edits but do not coordinate reasoning.
- A successful test run is not the same as independent review.
- Subagents do not receive the complete parent conversation by default; the parent must delegate enough task context.

