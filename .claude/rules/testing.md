---
paths:
  - "src/**/*.js"
  - "test/**/*.js"
---

# Testing rules

- Use `node:test` and `node:assert/strict`; do not add a test framework for this demo.
- Prefer observable behavior over private implementation details.
- Make time-dependent tests deterministic by injecting a fixed `Date`.
- Cover success, boundary, and rejection behavior for changed code.
- Run `npm run check` before completion.

