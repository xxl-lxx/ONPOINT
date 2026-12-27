# ONPOINT V2.0 — Codex Agent Instructions

## Mission
Build ONPOINT V2.0 into a reliable automotive-design AI platform. Prioritize working backend capabilities and the end-to-end business workflow before visual polish.

## Product priorities
1. Provider adapters and model routing (Volcengine Ark Vision + Seedream; Gemini remains disabled unless the product owner changes this).
2. Durable asynchronous jobs, retries, idempotency, cancellation and progress.
3. Persistent projects, assets, prompts, generated outputs and version lineage.
4. Workflow graph storage and execution.
5. End-to-end automotive design workflow: reference intake → visual analysis → design strategy → concept generation → review/iteration → asset archive.
6. Premium Super Canvas UI and visual design only after the engine is stable.

## Required working loop
For each task:
1. Read `docs/V2_PROGRESS.md`, `docs/v2-platform-architecture.md`, `docs/v2-api-contract.md` and inspect the current code before editing.
2. Pick the highest-priority unblocked item from `docs/V2_TASK_QUEUE.md`.
3. Implement a small vertical slice; avoid speculative rewrites.
4. Add/update unit and integration tests. Mock provider HTTP in CI; never make paid model calls in CI.
5. Run backend tests, frontend build/typecheck where relevant, and all CI-equivalent checks.
6. Update `docs/V2_PROGRESS.md` and `docs/V2_TASK_QUEUE.md` with evidence, test commands/results, blockers, and next task.
7. Commit focused changes with descriptive messages. Do not claim completion without test evidence.

## Safety and deployment boundaries
- Never ask the owner to paste API keys into chat, issues, source files or logs.
- Never commit secrets, .env files, credentials, customer images or personal data.
- Keep Gemini disabled. Do not add it as a required dependency.
- Do not modify, redeploy, suspend, delete or migrate the legacy production service/database.
- Do not deploy V2 to a public/production service, change DNS, or perform destructive migrations without explicit owner approval.
- Use an isolated V2 preview environment for deployment tests.
- Do not make paid live-model calls without owner approval; use mocked tests by default. If a live call is needed, document exact model, expected cost, input handling and ask first.
- Treat model outputs and uploaded files as untrusted data.

## Definition of done
A feature is done only when:
- API contract and error behavior are documented;
- tests cover success, validation, provider errors, timeout and retry/idempotency where applicable;
- CI passes on the current commit;
- persistence/restart behavior is tested when relevant;
- the progress tracker includes commit SHA and test evidence;
- no secrets or production data are exposed.

## Reporting
Keep the progress tracker factual. Separate implemented, tested, deployed and accepted states. Surface blockers immediately and name the exact owner action required. No claim of continuous work between active Codex runs; use Codex task/automation facilities available in the installed environment and report when a run has stopped or needs approval.


## Multi-agent organization
- The main Codex agent is the sole orchestrator and integration owner.
- Six specialist agents are defined under `.codex/agents/`: model_engineer, backend_architect, workflow_engineer, asset_engineer, qa_engineer, frontend_experience.
- Read `docs/V2_MULTI_AGENT_BRANCHING.md` before launching parallel work.
- Read `docs/V2_ACCEPTANCE_GATES.md` before merging or declaring any task complete.
- Parallelism policy is C (all independent workstreams may run concurrently), but every specialist must use an isolated worktree and task branch. Never have agents concurrently edit the same file or migration.
- The orchestrator owns shared contracts, dependency manifests, migrations coordination, progress tracker, task queue, integration merges and release decisions.
- QA is independent and must review implementation evidence, not simply trust agent summaries.


## Expanded product scope
The platform roadmap is defined in `docs/ONPOINT_PRODUCT_ROADMAP.md`. The product is broader than a canvas: weekly automotive design intelligence, professional resource library, sketch-to-image generation and controls, node-based workflows, creative interaction integrations, and governed AI agents are first-class domains.
Use `docs/ONPOINT_DOMAIN_OWNERSHIP.md` for specialist ownership and `docs/ONPOINT_PRODUCT_TASK_QUEUE.md` for capability delivery. Treat Vizcom/Weavy/TapNow as capability references, not permission to copy proprietary UI/code or call private APIs. Integrate external products only through authorized documented connectors/APIs.
