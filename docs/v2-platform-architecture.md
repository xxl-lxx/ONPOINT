# ONPOINT Platform V2.0 — Architecture & Migration Baseline

**Status:** Approved direction / implementation baseline  
**Branch:** `rebuild/onpoint-platform-v2`  
**Base:** Super Canvas node-engine commit `244becd681373095a6e9d6cf34d9ae64d7cc642d`

## 1. Product definition

ONPOINT is an automotive-design creative intelligence platform, not a generic image-generation page. The primary user journey is project/task driven; the node canvas is the execution and composition layer.

Core loop:

Project → Design brief → Reference assets → Design analysis → Strategy/direction → Generation/editing → Review/compare → Versioned archive.

## 2. Product surfaces

1. **Project Studio** — projects, vehicle programs, design brief, stages, milestones, permissions and activity.
2. **Super Canvas** — infinite canvas, nodes, connections, groups, reusable workflows, selective execution and result inspection.
3. **Model Hub** — provider credentials, model catalog, endpoint IDs, capability declarations, default routing, health tests and cost metadata.
4. **Asset Library** — reference/generated images, masks, prompts, analysis, versions, tags, provenance and project linkage.
5. **Workflow Library** — publishable reusable node graphs and task-specific automotive workflows.
6. **Admin & Observability** — users/roles, provider status, job queue, logs, usage/cost, failure diagnosis and audit trail.

## 3. Roles

- **Designer:** create projects, use published workflows, upload assets, execute jobs, review and version results.
- **Workflow/AI specialist:** author nodes and workflows, configure model routing within permitted policy, publish workflow versions.
- **Administrator:** manage providers/secrets, model catalog, user access, budgets, system policy and observability.
- **External agent/API client:** invoke explicitly published workflows through scoped API/MCP credentials.

## 4. Architecture boundaries

### Frontend
React + TypeScript application. Feature modules: projects, canvas, workflow editor, model hub, assets, review, admin. UI must not contain provider-specific API logic or secrets.

### API gateway / application backend
One stable API surface for auth/session, projects, assets, workflows, jobs, model catalog and usage. Validate inputs, enforce permissions, apply quotas and emit structured errors.

### Provider adapters
A common adapter contract with provider-specific implementations. Initial provider: Volcengine Ark. Future providers: Google Gemini and other compatible providers. Never hardwire provider/model IDs into UI components.

Each model registry entry declares:
- provider and model/endpoint identifier
- capabilities: text, vision, image generation, video, editing
- accepted input/output modalities and limits
- async/sync execution mode
- region/base URL and version
- cost/rate-limit metadata when known
- health/test status and enabled state

### Job orchestration
All long-running image/video tasks use asynchronous jobs:
- create job → queued → running → succeeded/failed/cancelled
- provider task ID, retry policy, timeout, heartbeat and progress
- idempotency key and concurrency/rate-limit controls
- bounded retries only for retryable errors (429, transient 5xx/network)
- exponential backoff with jitter and Retry-After support
- preserve provider error code/message without exposing secrets
- result callback/polling and durable output persistence

Vision/text calls may be synchronous initially where latency and payload limits permit, but must use the same adapter and telemetry layer.

### Persistence and storage
Use a durable database for users, projects, briefs, workflow definitions/versions, node runs, jobs, assets, provider/model metadata and audit records. Store image/video binaries in object storage; database stores metadata and signed object references. Browser localStorage may be used only for UI preferences/cache, never as the source of truth.

## 5. Automotive design domain model

- Project / VehicleProgram
- DesignBrief (market, user, segment, package/hardpoints, brand, goals, constraints)
- DesignStage (definition, opportunity research, inspiration, theme translation, concept, refinement, evaluation)
- Asset (reference, generated, mask, render, sketch, CAD/3D, document)
- ReferenceRole (proportion, stance, hardpoints, lamp, surface, structure, CMF, style, detail)
- Node / Edge / Workflow / WorkflowVersion
- Job / NodeRun / Output / Review / Version
- ModelProvider / Model / CredentialRef / RoutingPolicy

Reference assets must carry explicit role and intended use. Support object-level locks and edit masks. Five-view consistency and hardpoint checks should be explicit review gates. Generated imagery is not evidence of geometric feasibility or manufacturability; require human review and, where appropriate, 3D/package validation.

## 6. Model routing principles

- Route by capability and task, not by a hardcoded model name.
- Default initial configuration: Volcengine Vision endpoint for reference understanding; Seedream image model/endpoint for concept image generation; optional Doubao text model for reasoning/prompt refinement.
- Seedance is a video capability, not a replacement for image vision.
- Gemini remains an optional provider, not a mandatory dependency.
- Keep secrets in Render environment variables or a managed secret store; never commit keys or return them to clients.
- Store only secret references/metadata in the application database.
- Add a provider/model self-test that reports auth, endpoint, capability, quota/rate-limit and latency separately.

## 7. Reliability, security and observability

- Structured logs with request_id, job_id, provider, model, stage, latency, status and provider error code; redact keys and sensitive image payloads.
- Distinguish app health, provider auth, endpoint availability, quota and successful end-to-end generation.
- Enforce file type/size limits, content validation, signed uploads and scoped access.
- Add per-user/project concurrency and spend limits.
- Add circuit breaker for sustained provider failures.
- Retain job history and outputs for replay/debugging.
- Do not claim a model is connected solely because /health returns 200.

## 8. Migration and cutover

The old UI/product flow is superseded by V2.0 and must not receive further feature development. The V2 branch is the new source of truth.

Migration sequence:
1. Implement the V2 foundation on this branch.
2. Keep the current Render services available only as a temporary migration/rollback path; do not add features to the old UI.
3. Build the new frontend and API against the new contracts.
4. Verify provider self-tests and end-to-end automotive reference-analysis → image-generation → persisted-result workflow.
5. Verify project/asset migration and backup any durable data.
6. Point the production domain/services to V2 only after acceptance checks pass.
7. After cutover, retire old static sites and obsolete routes/services. Do not delete shared API credentials or persistent data before confirming V2 ownership and migration.

## 9. Acceptance gates

- Model Hub can configure and test a vision model and image model independently.
- A reference image can be analyzed through the configured vision endpoint and returns structured automotive-design analysis.
- An image-generation job can be queued, tracked, retried safely on transient errors and return a persisted image.
- Project, brief, source assets, prompt, model/version, job status and outputs survive refresh and new sessions.
- Canvas nodes can be connected, selectively executed, grouped, saved and versioned.
- Provider failures are actionable and distinguish 401/403, 404, 429, timeout and 5xx.
- No API key appears in browser code, logs, repository or user-facing errors.

## 10. Explicit non-goals for initial V2 foundation

- Do not attempt to build every model provider at once.
- Do not promise automatic CAD/manufacturing validation from images.
- Do not make the browser the durable job queue or asset store.
- Do not remove the current production service before V2 has passed the cutover gates.
