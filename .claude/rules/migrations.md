---
paths:
  - "migrations/**/*"
  - "schema/**/*"
---

# Migration rules

- This starter has no database. If one is added, migrations must be forward-only, reviewable, and paired with rollback or recovery notes.
- Never edit an already-applied migration.
- Separate schema changes from backfills and make long-running operations explicit.

