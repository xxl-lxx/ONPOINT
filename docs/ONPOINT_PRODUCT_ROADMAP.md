# ONPOINT V2.0+ — Product Platform Roadmap

## Product vision
ONPOINT is a continuously evolving AI-native automotive design workbench, not a single image-generation canvas. It connects automotive design intelligence, curated knowledge/resources, controlled visual generation, interoperable visual workflows and task-oriented AI agents.

## Product principles
1. Automotive-design-native: outputs must reflect vehicle proportions, stance, surfacing, brand language, engineering constraints and design review logic.
2. Evidence and traceability: news, references, prompts, model versions, workflow runs and generated assets carry source/provenance metadata.
3. Human-in-the-loop control: designers retain control over geometry, references, masks, regions, parameters, variants and approval gates.
4. Modular and provider-agnostic: ONPOINT owns project data, orchestration, design semantics and workflow history; external tools/providers are integrated through adapters where permitted.
5. Continuous delivery: weekly content cadence, versioned workflows, measurable quality, user feedback and staged releases.
6. Build foundations before visual polish, but the product experience must ultimately be coherent and design-led.

## Core product domains

### D1 — Weekly Design Intelligence / 设计资讯
Purpose: publish a weekly automotive design intelligence briefing.
Capabilities:
- Scheduled collection of automotive design, mobility, material/CMF, AI tooling and interaction-design sources.
- Deduplication, source credibility/provenance, publication date and original links.
- AI summaries with explicit separation of fact, analysis and design implication.
- Tagging by brand, model, market, design theme, technology and discipline.
- Weekly editorial review, approval and publication; never auto-publish unreviewed generated claims.
- Archive, search, topic subscriptions and links into projects/resource library.
Acceptance:
- A weekly issue can be generated from traceable sources, edited, approved and published.
- Each claim can be traced to source URLs and dates.
- No fabricated sources; stale information visibly labeled.

### D2 — Design Resource Library / 专业资源库
Purpose: accumulate reusable automotive-design knowledge and production assets.
Resource types:
- Vehicle references, multi-view images, sketches, design boards, CMF/material references, lighting details, 3D/blockout files, prompts, workflows, benchmark studies, reports and tutorials.
Capabilities:
- Metadata, taxonomy, tags, full-text/visual search, collections and project linking.
- Rights/source/license metadata and access controls.
- Versioning, duplicate detection, thumbnails and asset lineage.
- Embedding/search index abstraction; do not lock into a single vector database prematurely.
Acceptance:
- Upload/import, tag, search, preview, link to project, version and export.
- Every externally sourced asset has source and usage-rights fields.

### D3 — Vizcom-style Image Generation / 视觉生成模块
Purpose: designer-first image generation and iteration inspired by established sketch-to-render workflows, not copying proprietary UI or implementation.
Capabilities:
- Text-to-image, image-to-image, sketch-to-render, reference-guided generation and controlled variations.
- Preserve original sketch/geometry intent with strength/denoise controls, reference weights and seed/version tracking.
- Region/mask-based editing, material/color/light/camera controls where supported by providers.
- Compare variants, pin preferred results, branch iterations and save full lineage.
- Provider adapter layer for current enabled image models; Seedream is current provider, other providers optional.
Acceptance:
- Reproducible generation records include model, endpoint alias, parameters, references, prompt, cost/latency and result.
- Clear controls for fidelity vs creativity; safe fallback/error state.

### D4 — Sketch-to-Design and Professional Design Controls / 草图生成与专业设计控制
Purpose: turn sketches into controlled automotive design exploration.
Capabilities:
- Sketch ingestion and quality checks.
- View/vehicle region recognition; optional segmentation/line extraction/depth/edge preprocessing.
- Explicit controls for vehicle category, package/proportion anchors, wheelbase/overhang, greenhouse, beltline, shoulder, wheel/tire, lighting, front/rear identity and surface language.
- Preserve-lock regions vs editable regions.
- Reference roles: geometry reference, style reference, detail reference, material reference.
- Before/after overlay, deviation warnings and iteration history.
- Human approval before a generated output becomes a design direction.
Acceptance:
- User can state what must remain unchanged and what may change.
- System reports control limitations instead of claiming exact geometry preservation.
- Output can be evaluated against a structured automotive design rubric.

### D5 — Weavy-style Professional Node Workflow / 专业节点工作流
Purpose: provide a graph-based visual workflow engine inspired by node-based creative tools.
Capabilities:
- Typed nodes, typed ports, graph validation, dependency execution and data lineage.
- Image, text, model, prompt, mask, control, asset, evaluator and export nodes.
- Save reusable workflow templates, version graphs, run selected nodes and resume failed nodes.
- Streaming job state, logs, costs, retries and output previews.
- Import/export through documented neutral workflow schema where possible; integrate with Weavy only through official APIs/MCP/authorized interfaces.
Acceptance:
- Graph can be saved, reopened, validated and executed deterministically where providers permit.
- Node outputs and parameters are auditable.
- No claim of Weavy compatibility until an actual integration is verified.

### D6 — TapNow-style Creative Interaction / 创意交互与工作流
Purpose: accelerate creative exploration and multi-modal interaction.
Capabilities:
- Interactive creative boards, prompt-to-board, reference clustering, moodboard/storyboard and visual iteration.
- Multi-step creative tasks with user checkpoints and editable intermediate outputs.
- Integration with TapNow via official connector/API/MCP when available and authorized.
- Keep ONPOINT project/assets and run history as source of truth; external service IDs mapped to ONPOINT records.
Acceptance:
- Users can start a creative task, inspect intermediate steps, adjust direction and bring results back into ONPOINT.
- Connector availability, permissions, quota and failure states are explicit.

### D7 — AI Agent System / AI 智能体
Purpose: task-oriented agents for automotive design research and production.
Initial agents:
- Design Intelligence Editor: weekly news research, source validation, summaries and editorial drafts.
- Resource Curator: classify, tag, deduplicate and link design assets.
- Automotive Design Analyst: evaluate stance, proportion, surfacing, brand fit, feasibility and design quality.
- Sketch Director: translate user intent and design controls into structured generation plans.
- Workflow Builder: compose and validate node workflows from natural-language goals.
- Creative Director: propose distinct concept directions and manage critique/iteration.
- QA/Release Agent: test workflows, verify provenance and check regressions.
Agent governance:
- Each agent has a bounded role, tools, inputs/outputs, permissions and audit trail.
- Read-only by default for external sources; publishing, spending, deleting, public sharing and production deployment require human approval.
- Agents must distinguish sourced facts, model inference and creative proposals.
Acceptance:
- Every agent task has status, inputs, outputs, tool trace, cost/latency and approval state.
- No unapproved public publication, paid action or destructive operation.

## Cross-platform foundations
- Identity, project/workspace permissions and audit logs.
- Provider/model registry with capability metadata and secret-safe config.
- Durable job queue, retries, idempotency, cancellation and event streaming.
- Relational metadata store + object storage + searchable index abstraction.
- Observability: logs, metrics, traces, token/image cost and latency.
- Evaluation harness: reference test sets, quality rubric, regression tracking and human feedback.
- API/connector gateway for authorized external integrations.
- Exportability and data portability.

## Delivery sequence

### Phase 0 — Foundation and governance
- Confirm architecture/API contracts and CI baseline.
- Define project, asset, job, workflow, provider and agent entities.
- Define auth, audit, secret management and cost controls.
- Keep legacy service untouched; use isolated V2 preview.

### Phase 1 — Core vertical slice
- Real Ark Vision analysis and Seedream generation (owner-approved paid smoke tests).
- Durable jobs and output persistence.
- Basic project and resource library.
- End-to-end: reference → analysis → controlled concept generation → saved asset.

### Phase 2 — Design control and professional workflow
- Sketch-to-design controls and reference-role system.
- Mask/region controls where provider supports them.
- Node graph execution, templates, retries and lineage.
- Automotive design evaluation rubric.

### Phase 3 — Intelligence and agent layer
- Weekly design intelligence collection/editorial/publishing workflow.
- Resource curation/search and project knowledge.
- Specialist agents with approval gates and audit trail.

### Phase 4 — External creative ecosystem
- Weavy integration feasibility and official connector/API integration.
- TapNow integration feasibility and official connector/API integration.
- External workflow/asset import-export and identity mapping.
- Never reverse-engineer private APIs or claim integration without successful tests.

### Phase 5 — Product experience and scale
- High-quality ONPOINT Super Canvas visual system and interaction design.
- Performance, collaboration, permissions, usage/cost controls and release automation.
- User acceptance and production rollout.

## KPIs
- Weekly intelligence issue: source coverage, editorial approval rate, time-to-publish, correction rate.
- Resource library: indexed assets, metadata completeness, search success, reuse rate.
- Generation: success rate, median latency, cost per accepted result, iteration count, sketch fidelity feedback.
- Workflow: successful run rate, node reuse, recovery rate, time saved.
- Agents: task completion rate, human override rate, source accuracy, cost per completed task.
- Product: active projects, weekly active designers, accepted outputs and user satisfaction.

## Current status discipline
Each domain must be marked separately as planned, specified, implemented, tested, deployed or accepted. Do not present roadmap scope as implemented capability.
