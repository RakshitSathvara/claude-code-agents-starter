---
name: prepare-pr
description: Validate the current change and prepare a concise pull-request summary after implementation is complete.
disable-model-invocation: true
argument-hint: "[optional target branch]"
---

Prepare the current work for review:

1. Read `CLAUDE.md` and inspect `git status` plus the focused diff.
2. Identify unrelated changes; do not alter or discard them.
3. Run `npm run check`.
4. Ask the `correctness-reviewer` to independently inspect the diff.
5. If trust boundaries changed, also ask the `security-reviewer`.
6. Resolve confirmed findings only when they are within the requested scope.
7. Return a proposed PR title, summary, test evidence, risks, and reviewer notes.

Do not commit, push, or create a PR unless the user explicitly requests it. Optional target branch: `$ARGUMENTS`.

