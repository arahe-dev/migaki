<div align="center">

<p align="center">
  <img src="assets/wordmark-light.svg#gh-light-mode-only" alt="Migaki — Master Orchestration" width="380" />
  <img src="assets/wordmark-dark.svg#gh-dark-mode-only" alt="Migaki — Master Orchestration" width="380" />
</p>

**Parent-only orchestration. ~800 tokens.**

Migaki is a lightweight master orchestration skill and one-shot host probe (`env-probe.mjs`)
for coding agents. It keeps parent coordination sharp, gives workers a tight 4-block brief
with zero leaked doctrine, and steps aside on small single-file tasks.

Works with Claude Code, Pi, OpenCode, Codex, and Antigravity on Linux and Windows.

</div>

---

## Contents

- [Why Migaki](#why-migaki)
- [Architecture](#architecture)
- [Role Gate](#role-gate)
- [Measured savings](#measured-savings)
- [Install](#install)
- [What Migaki is not](#what-migaki-is-not)
- [Brand identity](#brand-identity)
- [License](#license)

---

## Why Migaki

Most agent runs do not fail from weak models. They stall on repeated host discovery,
sprawling prompt doctrine copied into every worker, serial shell loops, blind sleep polling,
and unbounded self-test scripts.

**Migaki (磨)** means honing a rough stone down to a clean edge. The skill removes that
friction with five structural rules:

| Rule | What it does |
|---|---|
| **Role Gate** | Keeps `SKILL.md` in the parent. Leaf workers receive zero orchestration prose. |
| **No-Op Gate** | Steps aside on 1-file edits or small tasks (<200 LOC) a plain prompt one-shots. |
| **Host Fingerprint (1×)** | Runs `scripts/env-probe.mjs` once per session and passes 6 gotcha-first lines of `HOST FACTS`. |
| **4-Block Brief (~150 tok)** | Hands each worker `GOAL`, `VERIFIED FACTS`, `BOUNDARIES`, and `DONE PROOF & RETURN`. |
| **Control vs. Data Plane** | Atomic fail-loud shell calls for mutations; inline `node`/`python` codemode for `N >= 3` loops and audits. |

---

## Architecture

<p align="center">
  <img src="assets/arch-light.svg#gh-light-mode-only" alt="Migaki execution architecture: No-Op Gate, Control Plane with Parent and env-probe, cinnabar Role Gate boundary, and Data Plane workers" width="760" />
  <img src="assets/arch-dark.svg#gh-dark-mode-only" alt="Migaki execution architecture: No-Op Gate, Control Plane with Parent and env-probe, cinnabar Role Gate boundary, and Data Plane workers" width="760" />
</p>

```mermaid
flowchart LR
    Task --> Gate{"1-file edit?"}
    Gate -- yes --> Direct["Direct edit (0 overhead)"]
    Gate -- no --> Parent["Parent · SKILL.md (~800 tok)"]
    Parent --> Probe["env-probe.mjs (1x)"]
    Probe --> Brief["4-block brief (~150 tok)"]
    Brief --> Workers["Leaf workers (no doctrine)"]
    Workers --> Proof["Budgeted inline proof"]
```

---

## Role Gate

Appending parent orchestration rules into leaf workers backfires on reasoning models:
the routing prose is inert inside a worker, inflates cached context, and amplifies thinking
tokens. Migaki draws a hard line between planes.

<p align="center">
  <img src="assets/role-gate-light.svg#gh-light-mode-only" alt="Comparison: Without Role Gate coarse noise repeated per worker versus Migaki Role Gate keeping doctrine in parent" width="760" />
  <img src="assets/role-gate-dark.svg#gh-dark-mode-only" alt="Comparison: Without Role Gate coarse noise repeated per worker versus Migaki Role Gate keeping doctrine in parent" width="760" />
</p>

---

## Measured savings

Abstracted across **192 live runs** spanning **Ubuntu 24.04 Linux and Windows**, Claude Opus 5.5 / 5.6,
DeepSeek 1214, and unedited official **Terminal-Bench 2.1** tasks:

<p align="center">
  <img src="assets/metrics-light.svg#gh-light-mode-only" alt="Migaki verified savings across 192 live runs: 55-60% faster median wall time, ~55% fewer output tokens and cost, 1.49x faster same-effort on Opus 5.6 medium (4.00x vs xhigh), 0% vs 40% timeouts, 0 overhead on 1-file tasks" width="760" />
  <img src="assets/metrics-dark.svg#gh-dark-mode-only" alt="Migaki verified savings across 192 live runs: 55-60% faster median wall time, ~55% fewer output tokens and cost, 1.49x faster same-effort on Opus 5.6 medium (4.00x vs xhigh), 0% vs 40% timeouts, 0 overhead on 1-file tasks" width="760" />
</p>

- **55–60% faster** median wall time on multi-step systems tasks (including a 3-arm Linux ablation proving the gain holds without Windows shell friction).
- **~55% fewer output tokens and lower cost** by budgeting inline proof instead of letting workers author throwaway test suites.
- **1.49× faster (-32.8% wall time) and 20.7% fewer items at identical effort** across a **4-arm, 30-task hard multi-path span** (120 live runs across 6 domains: algorithms, numerical/math, compilers/types, systems/storage, compression/indexing, protocols/verification — 100% pass rate on all four arms):

| Arm (30 hard tasks · 120 runs) | Pass | Total wall | Median | Activity items | vs `5.6 Plain med` | vs `5.6 xhigh` |
|---|---|---|---|---|---|---|
| **Opus 5.6 Migaki** (`medium`) | 30/30 | **3,898.5s** | 126.6s | **260** (8.7/task) | **1.49× faster · -20.7% items** | **4.00× faster · 2.76× fewer items** |
| **Opus 5.5 Migaki** (`medium`) | 30/30 | **3,537.9s** | 110.0s | **339** (11.3/task) | **1.64× faster** | **4.41× faster · 2.12× fewer items** |
| **Opus 5.6 Plain** (`medium`) | 30/30 | 5,797.1s | 130.0s | 328 (10.9/task) | baseline | 2.69× faster |
| **Opus 5.6 Plain** (`xhigh`) | 30/30 | 15,587.4s | 328.7s | 717 (23.9/task) | — | baseline |

- **Speedup decomposition** (`Opus 5.6 Plain xhigh` → `Opus 5.6 Migaki medium`): **2.69×** from right-sizing effort (`xhigh` → `medium`) × **1.49×** from Migaki structure (`Plain med` → `Migaki med`) = **4.00× combined** with zero pass-rate drop.
- **4.85×–5.24× faster total wall time** across the **10-task stdlib engineering span** (30 live runs, 62/62 assertions on all three arms):

| Arm (10 tasks · 62 assertions) | Pass | Total wall | Median | Activity items | vs `5.6 xhigh` |
|---|---|---|---|---|---|
| **Opus 5.6 Migaki** (`medium`) | 10/10 | **913.6s** | 99.3s | **84** (8.4/task) | **4.85× faster · 2.54× fewer items** |
| **Opus 5.5 Migaki** (`medium`) | 10/10 | **844.4s** | 66.4s | **92** (9.2/task) | **5.24× faster · 2.32× fewer items** |
| **Opus 5.6 Plain** (`xhigh`) | 10/10 | 4,426.9s | 364.9s | 213 (21.3/task) | baseline |

- **0% timeout rate** across multi-step runs (40% baseline timeout rate on the same tasks).
- **Zero added overhead** on small 1-file fixes under the No-Op Gate.

---

## Install

Clone directly into your agent skills directory:

```bash
git clone https://github.com/arahe-dev/migaki ~/.claude/skills/migaki
```

Fingerprint the host once at the start of a session:

```bash
node ~/.claude/skills/migaki/scripts/env-probe.mjs
```

Paste the 6-line `HOST FACTS` output into every worker brief. Keep [SKILL.md](SKILL.md) loaded only in the parent orchestrator.

---

## What Migaki is not

- **Not an IQ multiplier.** Migaki removes execution waste and timeout failures; it does not solve problems beyond the base model's reasoning ceiling.
- **Not a framework runtime.** Zero npm dependencies, zero background daemon, zero lock-in—just [SKILL.md](SKILL.md) and [scripts/env-probe.mjs](scripts/env-probe.mjs).
- **Not for tiny edits.** On small multi-file tasks (<200 LOC), a solo frontier model finishes faster than subagent fan-out due to spawn overhead. Let the No-Op Gate skip ceremony.

---

## Brand identity

Migaki uses a **dithered physical-material visual system** built on ordered Bayer 4×4 grit
progression (coarse 400-grit noise for unhoned baseline context → solid 8000-grit edge for
finished execution), paired with unbleached washi paper (`#F4F1EA`), dry basalt (`#141311`),
sumi/linen ink, and a single iron-oxide cinnabar seal (`#A3341D` / `#DC6449`).

| Asset | Purpose |
|---|---|
| [`assets/wordmark-{light,dark}.svg`](assets/wordmark-dark.svg) | Dual-theme dithered whetstone lockup and cinnabar `磨` seal. |
| [`assets/{arch,role-gate,metrics}-{light,dark}.svg`](assets/metrics-dark.svg) | Dual-theme README architecture and benchmark visualizations. |

---

## License

[MIT](LICENSE)
