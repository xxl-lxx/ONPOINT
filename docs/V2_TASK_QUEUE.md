# ONPOINT V2.0 — Codex Task Queue

Work from top to bottom. Do not start a lower-priority task while a higher-priority task is failing.

## Q0 — Verify current baseline
- [ ] Confirm current branch and clean/dirty worktree.
- [ ] Confirm CI is green on current remote HEAD.
- [ ] Run backend tests and frontend build locally.
- [ ] Fix any reproducible failures and update the progress tracker.

## Q1 — Provider adapter correctness
- [ ] Audit Ark Vision endpoint type and exact image request schema from official Ark docs.
- [ ] Audit Seedream 5.0 Pro model/endpoint identifier, image input schema, supported size/response fields and URL lifetime.
- [ ] Implement provider adapters behind a common interface with timeouts, safe error mapping and request IDs.
- [ ] Add mocked contract tests for success, 401, 403, 404, 429, timeout and malformed responses.
- [ ] Add a manually triggered, authenticated smoke-test path that never exposes credentials.
- [ ] Do not run paid live tests without owner approval.

## Q2 — Durable job engine
- [ ] Add database-backed job model: queued/running/succeeded/failed/cancelled.
- [ ] Add idempotency keys, bounded retries/backoff, provider request IDs and timestamps.
- [ ] Add job create/status/cancel endpoints and progress polling.
- [ ] Add worker execution and recovery after process restart.
- [ ] Test concurrency limits and duplicate submissions.

## Q3 — Persistence and assets
- [ ] Add database migrations and repository layer.
- [ ] Persist projects, references, analysis, prompts, jobs, generated assets and versions.
- [ ] Use object storage for image binaries; store metadata/checksums in DB.
- [ ] Enforce file type/size validation and access control.
- [ ] Test project reload and asset lineage.

## Q4 — Workflow engine
- [ ] Define versioned workflow graph schema and node types.
- [ ] Validate graph connections and detect cycles/invalid ports.
- [ ] Persist graph versions.
- [ ] Execute selected nodes through durable jobs with dependency ordering.
- [ ] Support retry-from-failed-node and result binding.
- [ ] Add an automotive workflow template for reference → analysis → strategy → generation → review → archive.

## Q5 — Isolated V2 preview and acceptance
- [ ] Add isolated preview deployment without touching legacy production.
- [ ] Configure secrets directly in Render environment settings.
- [ ] Run smoke tests against deployed V2.
- [ ] Owner approves paid live Vision/Seedream tests and reviews results.
- [ ] Complete acceptance checklist and rollback plan.

## Q6 — Super Canvas visual/product layer (deferred)
- [ ] Define ONPOINT visual design system.
- [ ] Build polished canvas/node interactions on stable workflow APIs.
- [ ] Add project/asset navigation and responsive layouts.
- [ ] Run usability and regression testing.
