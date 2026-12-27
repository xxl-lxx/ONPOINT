# ONPOINT V2.0 Multi-Agent Branch and Integration Strategy

## Organization
- One Codex orchestrator (main agent) owns task assignment, interface decisions, integration and progress reporting.
- Six specialists: model_engineer, backend_architect, workflow_engineer, asset_engineer, qa_engineer, frontend_experience.
- Parallelism policy: C — launch all independent workstreams concurrently, subject to the dependency and file-ownership rules below. Parallelism does not mean multiple agents edit the same files.

## Branch and worktree rules
- Integration branch: `rebuild/onpoint-platform-v2`.
- Each task runs in an isolated Codex worktree and branch:
  `codex/<role>/<short-task>`.
- One task/one branch/one focused PR. Never push directly to the integration branch from specialist agents.
- Use exact base SHA in each task report. Rebase or merge only after the orchestrator confirms the base is current.
- Do not share a mutable worktree between agents.
- Avoid concurrent edits to shared files: `AGENTS.md`, `.codex/config.toml`, API schemas, dependency manifests, migrations, progress tracker and task queue are integration-owner files.
- For shared contracts, the orchestrator creates a contract change first; specialists branch from that commit.
- QA reviews specialist PRs independently and does not approve its own implementation.
- The orchestrator resolves conflicts, runs full CI and updates progress/task queue.

## Parallel work lanes
Lane A — model_engineer: Ark Vision and Seedream adapters, provider contract tests.
Lane B — backend_architect: durable job schema/API and migration design, after agreeing contracts with workflow/asset.
Lane C — workflow_engineer: graph schema/validator/execution interface, initially independent using agreed interfaces.
Lane D — asset_engineer: asset metadata/storage abstraction and lineage, coordinate migration ownership with backend.
Lane E — qa_engineer: baseline CI, security checks, test matrix and regression tests against current integration HEAD.
Lane F — frontend_experience: audit current UI/API compatibility only; defer visual redesign until core workflow acceptance.

## Dependency gates
1. Q0 baseline and shared contracts must be green before parallel implementation.
2. Job API contract must be agreed by backend + workflow before their implementations merge.
3. Asset metadata/migration ownership must be agreed by backend + asset before either adds overlapping migrations.
4. Model adapter interface must be agreed by model + backend before integration.
5. Merge specialists one at a time; after each merge run focused tests, then full CI.
6. No public V2 deployment, paid live calls, DNS change, production migration, or legacy service changes without owner approval.

## Pull request acceptance
Every PR must include: task ID, base SHA, changed paths, API/schema impact, tests run with results, risks, screenshots only when relevant, and tracker update proposal.
Required checks: formatting/lint, backend tests, frontend build/typecheck where relevant, secret scan, dependency/security checks, integration tests.
No direct merge when checks fail or required review is missing.
