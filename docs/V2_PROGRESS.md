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
