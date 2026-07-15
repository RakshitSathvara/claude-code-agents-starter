# Project instructions

This repository is a teaching project for Claude Code agents and subagents. Keep examples small enough to explain live.

## Commands

- Run the demo: `npm run demo`
- Run tests: `npm test`
- Run all validation: `npm run check`

## Architecture

- `src/triage.js` is the domain layer. It must not perform file or console I/O.
- `src/cli.js` is the CLI boundary. It parses input, calls the domain layer, and renders output.
- `test/` uses only Node's built-in test runner.
- `.claude/agents/` contains isolated specialist roles.
- `.claude/skills/` contains reusable procedures that run in the current context unless configured otherwise.

## Change rules

- Preserve the public exports from `src/triage.js` unless the task explicitly changes the API.
- Validate untrusted input at the boundary and never include secrets in logs or fixtures.
- Add or update focused tests for behavior changes.
- Run `npm run check` before declaring implementation complete.
- Do not edit `.env`, generated files, or unrelated files.

