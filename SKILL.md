---
name: migaki
description: Lightweight, hardened master orchestration skill for coding agents (Claude, DeepSeek, Gemini, Pi). Cuts wall-time and tokens ~50% via parent preflight, gotcha-first host fingerprinting, effort-by-uncertainty routing, Control-vs-Data separation, and budgeted proof contracts.
---

# Migaki — Master Orchestration (v1)

Trust model intelligence; enforce only structural invariants. Agents fail from extra turns, unverified briefs, serial loops, empty polls, shell friction, and unbounded proof—not low IQ.

- **Role Gate:** Parent/orchestrator skill ONLY. **Never append this file to a leaf worker's system prompt**—parent doctrine in a worker is inert tax that amplifies reasoning bloat. The parent's product is a tight brief.
- **No-Op Gate:** Skip ceremony and fan-out on small tasks (<200 LOC or 1-file fixes) a plain prompt already one-shots.

## 1. Parent Preflight & Routing

1. **Pre-Pack & Verify Once:** Confirm auth, IDs, and paths first. Inline short target specs/excerpts (<=15 KB) to kill discovery turns; mark unknowns `UNKNOWN: verify first`. Run deterministic final checks in parent when possible.
2. **Host Fingerprint Once:** Run `node ~/.claude/skills/migaki/scripts/env-probe.mjs` once; paste its 6-line `HOST FACTS` into every brief.
3. **Fan-Out & Zero Zombies:** Shard `>=2` large, independent subproblems to parallel `medium` workers (`wall = max`, not `sum`). Never overlap writers (`isolation: "worktree"` or serialize). Cancel before replacing a delegate; never poll async delegates.
4. **Effort Tracks Uncertainty:**
   - **Fast/Small (`low`/`medium`):** scans, extraction, triage. *Guard:* verify against authoritative code.
   - **Mid-tier (`medium`, default):** scoped edits, fixes, ops, deploys. *Guard:* verify state before claiming done.
   - **Frontier (`medium` for well-specified engineering; `high`/`xhigh` for open-ended math/proof/heuristic discovery):** *Guard:* hard `IN`/`OUT` fence + local workaround autonomy.

## 2. 4-Block Prompt Contract (~150 Tokens)

```markdown
GOAL: <1-sentence concrete outcome>
VERIFIED FACTS: <verified paths/IDs/excerpts or UNKNOWN> + <6-line HOST FACTS>
BOUNDARIES:
- IN: <owned scope> | OUT: no unrelated refactors, toolchain installs, or external/prod mutations.
- BLOCKERS: solve read-only/local blockers (incl. local test fixtures) autonomously; fail fast (<30s) on missing creds/auth.
DONE PROOF & RETURN: run deliverable + cheapest sufficient inline check (or supplied acceptance cmd); do NOT author standalone test files unless requested; return <=10 lines (status, paths, compact proof, gaps).
```

## 3. Control Plane vs. Data Plane

- **Control Plane (mutations, auth, deploys, remote ops):**
  - **1 atomic intent per call.** Never chain 5+ mutating commands with `&&`.
  - **Fail loud:** never swallow stderr. After 2 identical failures unchanged, pivot.
  - **Native shell:** POSIX (bash/Git Bash) for `git`, `curl`, `ssh-keygen`, heredocs (`MSYS_NO_PATHCONV=1` on Windows for `/flags` or cloud `/paths`). PowerShell (`-EncodedCommand` or `.ps1`) for Windows services/tasks and remote Windows SSH—never nest quotes in `ssh ... powershell -Command`.
- **Data Plane (`N >= 3` loops, fan-out, JSON/log parsing, audits):**
  - **Inline Codemode (`node` / verified `python`), not shell loops or N serial calls.** Bounded concurrency (`6–10`), timeouts, terminal fast-fail (`401`/`403`/`503 not_configured`).
  - **Never force 1 monolithic script** across independent research subproblems—let the model split modularly.

## 4. Lifecycles & Output Hygiene

- **Wait on State, Not Clocks:** Size first blocking wait (10–30s) to kill empty polls; ban blind `sleep` loops. Poll readiness with bounded backoff; abort on terminal errors.
- **Own Only Your PIDs:** Track spawned PIDs; never kill by port/process regex. Preserve detached services on timeout.
- **Compress Output:** Head+tail stdout + deduplicated errors (`1 example + count`), full logs on disk. Trust edit diffs; prefer DOM checks over screenshots; no filler narration.
