---
name: investigate-incident
description: Investigate a reproducible failure or incident using evidence, bounded hypotheses, and explicit stopping conditions.
argument-hint: "[symptom, command, or error]"
---

Investigate `$ARGUMENTS`:

1. Record the observed behavior, expected behavior, time window, and known scope.
2. Reproduce with the smallest safe command.
3. Maintain at most three competing hypotheses.
4. For each hypothesis, name supporting evidence, contradicting evidence, and the next discriminating check.
5. Delegate noisy logs or isolated code-path research when only a summary is needed.
6. Do not edit until the root cause is supported by evidence and the user requested a fix.
7. Stop after two checks produce no new evidence and return the blocker.

Return confirmed facts, likely root cause, ruled-out hypotheses, impact, recommended next action, and unverified questions.

