# Next steps and online searches

## Do these next

1. Run `npm run check` and `npm run demo` yourself so you can explain the expected baseline.
2. Start `claude` from the repository root and accept the workspace only after reviewing `.claude/settings.json`.
3. Use `/agents`, `/hooks`, and skill autocomplete to verify discovery.
4. Run the read-only `codebase-researcher` demo before attempting an edit.
5. Create a disposable branch and run the `--priority` feature exercise from the walkthrough.
6. Inspect the diff manually, then compare your review with `correctness-reviewer` and `test-reviewer`.
7. Run `/prepare-pr main` and assess whether its output is concise enough for your team.
8. Customize one agent description and output contract based on a real recurring task in your own repository.
9. Add agents only when a role has a distinct scope, permission set, or verification purpose.
10. Pin and document the Claude Code version your team uses; retest configuration when upgrading.

## Search official documentation first

Use these exact searches. The `site:` filter avoids outdated reposts and generic agent-framework articles.

| Learning goal | Search query |
|---|---|
| Custom agent files and frontmatter | `site:code.claude.com/docs/en/sub-agents "Supported frontmatter fields"` |
| Automatic versus explicit delegation | `site:code.claude.com/docs/en/sub-agents "Invoke subagents explicitly"` |
| Skills versus subagents | `site:code.claude.com/docs/en/slash-commands "context: fork" skills` |
| Project memory and rules | `site:code.claude.com/docs/en memory CLAUDE.md .claude/rules paths` |
| Permission syntax and precedence | `site:code.claude.com/docs/en/permissions "deny -> ask -> allow"` |
| Hook input, output, and blocking | `site:code.claude.com/docs/en/hooks PreToolUse "exit code 2"` |
| Parallelism choices | `site:code.claude.com/docs/en/agents subagents agent view teams worktrees` |
| Worktree isolation | `site:code.claude.com/docs/en worktrees Claude Code parallel sessions` |
| Agent teams and limitations | `site:code.claude.com/docs/en agent teams experimental shared task list` |
| MCP security | `site:code.claude.com/docs/en/mcp security scope credentials prompt injection` |
| Programmatic agents | `site:code.claude.com/docs/en/agent-sdk subagents TypeScript query` |
| Version changes | `site:github.com/anthropics/claude-code releases subagents hooks skills` |

## Recommended reading order

1. [Create custom subagents](https://code.claude.com/docs/en/sub-agents)
2. [Extend Claude with skills](https://code.claude.com/docs/en/slash-commands)
3. [Configure permissions](https://code.claude.com/docs/en/permissions)
4. [Hooks reference](https://code.claude.com/docs/en/hooks)
5. [Run agents in parallel](https://code.claude.com/docs/en/agents)
6. [Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)

## What to verify when reading online

- Publication or update date and the minimum Claude Code version.
- Whether a feature is stable, research preview, or experimental.
- Whether a setting applies to the main session, a named subagent, a plugin agent, or managed organization policy.
- Whether an example is guidance (prompt), capability control (tools/permissions), or deterministic enforcement (hook/sandbox).
- Whether parallel workers share a checkout, use worktrees, or only return summaries.
- Whether an article discusses Claude Code itself or the separate Claude Agent SDK.

Avoid copying third-party agent collections directly into a real project. Read every prompt, tool allowlist, hook, shell command, MCP server, and permission rule before trusting it.

