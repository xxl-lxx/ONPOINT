# ONPOINT V2.0 — Automated Acceptance and Release Gates

## Per-task gate
- Scope matches one task ID and declared file ownership.
- Tests cover happy path, validation and relevant failure modes.
- No secrets, personal data or customer assets in commits/logs.
- API contracts and docs updated when behavior changes.
- Specialist report contains commit SHA and exact test commands/results.

## Integration gate
- Current integration branch CI green.
- Backend unit/integration tests pass.
- Frontend build and typecheck pass for UI changes.
- Provider contract tests use mocks and cover 401/403/404/429, timeout, malformed payload and provider 5xx.
- Job engine tests cover idempotency, bounded retries, cancellation, duplicate submission and worker restart recovery.
- Persistence tests cover migration, reload, access isolation and asset lineage.
- Workflow tests cover graph validation, cycle detection, dependency ordering, failed-node retry and result propagation.
- Security checks cover auth, upload validation, path traversal, SSRF controls, secret redaction and dependency vulnerabilities.

## Live acceptance gate (manual owner approval)
- Owner approves each paid Vision/Seedream test, with expected cost and data handling described first.
- Test on isolated V2 preview only.
- Verify actual reference image analysis, image generation, output retrieval and durable persistence.
- Record provider request IDs with secrets and sensitive payloads redacted.

## Release gate
- V2 preview deployment succeeds and smoke tests pass.
- Product owner accepts automotive design workflow end-to-end.
- Rollback plan and data migration plan reviewed.
- Explicit owner approval required before production cutover.
