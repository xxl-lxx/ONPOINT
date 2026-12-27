# ONPOINT V2.0 — Live Development Tracker

Last verified: 2026-12-27
Branch: `rebuild/onpoint-platform-v2`
Verified HEAD: `78b1ff780cc0d19ef805259958d78c166eb772f3`

## Current snapshot
- Latest GitHub Actions run for verified HEAD: **success** (run 52118986259).
- Prior failed CI runs were superseded by successful runs 52118175931, 52118497201 and 52118986259.
- No verified V2 isolated deployment or live end-to-end provider test yet.
- User-confirmed account state: Ark Vision endpoint reports healthy; Seedream quota normal; Gemini disabled.
- Existing legacy Render service must remain untouched until V2 acceptance.

## Workstream status

| Workstream | Status | Evidence / blocker | Exit criteria |
|---|---|---|---|
| V2 branch / docs / CI baseline | Verified baseline | Branch exists; latest CI success at HEAD above | Keep CI green on every commit |
| Model registry | Initial implementation | `backend/app/model_registry.py` | Adapter tests, capability routing, secret redaction |
| Ark Vision | Not live-verified | Console health is not proof of request compatibility | Real authorized reference-image analysis on isolated V2 |
| Seedream | Not live-verified | Quota normal; request schema/response persistence need verification | Real authorized image generation, fetch and persist output |
| Gemini | Disabled | Explicit owner decision | Remains optional and non-blocking |
| Durable job engine | Not implemented | No verified DB-backed queue/status lifecycle | Restart-safe jobs, retries, idempotency |
| Projects/assets persistence | Not implemented | No verified durable project/asset store | Reload projects and assets after restart |
| Workflow executor | Not implemented | No V2 graph execution verified | Persisted graph and dependency-based node execution |
| Automotive workflow | Not end-to-end | No accepted full-chain run | Reference → analysis → strategy → concepts → review → archive |
| Isolated V2 deployment | Not started | Legacy service remains on old branch | Dedicated preview + smoke tests |
| Canvas visual polish | Deferred | Owner prioritizes engine first | Build after engine acceptance |

## Current blockers
1. Provider request contracts must be verified against the actual Ark endpoint/model type; do not infer compatibility from console status alone.
2. Paid live calls require explicit owner approval. Mock provider responses in CI.
3. Database, worker and object storage design must be selected/implemented before claiming durable jobs or asset persistence.
4. No production deployment or migration without explicit approval.

## Next actions
Follow `docs/V2_TASK_QUEUE.md` from Q0. Use `AGENTS.md` as the Codex operating contract.

## Update protocol
For each active development run, update this file and task queue with:
- UTC timestamp and commit SHA;
- completed tasks and file paths;
- exact test commands and pass/fail output;
- newly discovered blockers and required owner action;
- next task.
Do not imply background work between active runs.


## Multi-agent development organization (2026-12-27)
- Confirmed product-owner choice: one orchestrator + six specialist agents; parallelism C (all independent tasks concurrently).
- Added Codex specialist configurations under `.codex/agents/`: model_engineer, backend_architect, workflow_engineer, asset_engineer, qa_engineer, frontend_experience.
- Added `.codex/config.toml` with bounded agent concurrency (8 threads, depth 2).
- Added `docs/V2_MULTI_AGENT_BRANCHING.md` defining isolated worktrees, task branches, file ownership, integration and dependency rules.
- Added `docs/V2_ACCEPTANCE_GATES.md` defining per-task, integration, live acceptance and release gates.
- Updated `AGENTS.md` and `docs/V2_TASK_QUEUE.md` to require the orchestrator and parallel lanes.
- GitHub commits created for this setup: `cc736ad`, `9d4f2c6`, `4b786e8`, `4523d2e`, `ce61181`, `0bde120`, `17ea50f`, `3e0a984`, `af6fcea`, `7e9bdaa`, `43dbf20`.
- Status: configuration and role instructions are committed to the repository. They are **not yet proof that Codex has launched six running agents**. The user must open the repository in Codex and start the orchestrator task; Codex support for custom agent discovery should be confirmed in the installed version.
- No production deployment, paid live model calls or legacy service changes were performed.


## Expanded product direction (2026-12-27)
- Product owner clarified that ONPOINT's long-term platform scenarios include weekly design intelligence publishing, automotive design resource library, Vizcom-style image generation, sketch generation with professional design controls, Weavy-style node workflows, TapNow-style creative interaction/workflows, and AI agents.
- Added `docs/ONPOINT_PRODUCT_ROADMAP.md`, `docs/ONPOINT_DOMAIN_OWNERSHIP.md`, and `docs/ONPOINT_PRODUCT_TASK_QUEUE.md`.
- These are roadmap/specification artifacts, not implemented features. Capability status must remain planned until code, tests and acceptance evidence exist.
