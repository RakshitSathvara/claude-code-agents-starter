---
name: implement-feature
description: Implement a bounded feature using explore, plan, implement, and verify. Use when acceptance criteria and scope are known.
argument-hint: "[feature and acceptance criteria]"
---

Implement `$ARGUMENTS` with this workflow:

1. Read `CLAUDE.md`, relevant rules, code, and tests.
2. State assumptions, architecture impact, and the smallest viable plan before editing.
3. Preserve existing public behavior outside the explicit acceptance criteria.
4. Add or update focused tests with the implementation.
5. Run the narrowest test first, then `npm run check`.
6. Inspect the final diff for unrelated changes.
7. Ask the `correctness-reviewer` for an independent read-only review.
8. Return files changed, verification evidence, and residual risks.

Stop and report a blocker when a missing decision would materially change the public API or data model.

