---
paths:
  - "src/**/*.js"
  - "scripts/**/*.mjs"
  - "fixtures/**/*.json"
---

# Security rules

- Treat files, CLI arguments, JSON, hook input, and environment values as untrusted.
- Validate at the boundary before passing values into domain logic.
- Do not log secrets or put real credentials, tokens, or personal data in fixtures.
- Avoid shell construction from user-controlled strings.
- Keep `.env` and `src/generated/` protected; the project hook enforces this for editing tools.

