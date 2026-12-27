# ONPOINT V2.0+ — Expanded Product Task Queue

Priority order is foundation first, then vertical slices. Independent tasks may run concurrently under the multi-agent branch rules.

## P0 — Engineering foundation
- [ ] Verify current HEAD, CI and local build.
- [ ] Agree shared schemas: Project, Asset, Job, Workflow, Provider, AgentRun, NewsItem, WeeklyIssue.
- [ ] Establish auth, audit events, secret-safe provider config and cost/usage accounting.
- [ ] Keep isolated V2 deployment boundary.

## P1 — Core AI design vertical slice
- [ ] Ark Vision adapter contract and mocked tests.
- [ ] Seedream adapter contract and mocked tests.
- [ ] Durable jobs, polling, retries, idempotency and cancellation.
- [ ] Project + asset persistence and object storage abstraction.
- [ ] End-to-end reference → visual analysis → concept generation → saved result.

## P2 — Professional sketch and design control
- [ ] Define structured SketchDesignSpec: vehicle type, view, package anchors, proportions, design features, locked/editable regions.
- [ ] Define reference roles and weights: geometry/style/detail/material.
- [ ] Implement sketch preprocessing interface (line/edge/segmentation/depth adapters as optional capabilities).
- [ ] Add preserve/change controls, variant compare and design-review rubric.
- [ ] Validate which controls are genuinely supported by the selected model; surface limitations.

## P3 — Node workflow / Weavy-style
- [ ] Define typed graph schema, nodes, ports and validation.
- [ ] Connect graph execution to durable jobs.
- [ ] Add save/load/version/run-selected-node/retry-from-node.
- [ ] Add image, prompt, model, mask, control, asset, evaluator and export node types.
- [ ] Evaluate official Weavy API/MCP integration and document capability/permission gaps.

## P4 — Resource library
- [ ] Define resource taxonomy, source/license metadata and project linking.
- [ ] Implement upload/import, metadata, thumbnail, version and duplicate detection.
- [ ] Add text search and visual/semantic search abstraction.
- [ ] Add collections, tags and reusable prompts/workflow assets.

## P5 — Weekly design intelligence
- [ ] Define trusted source list and source-ingestion adapter.
- [ ] Implement collection, deduplication, publication date and citation/provenance.
- [ ] Generate weekly draft separated into facts, analysis and design implications.
- [ ] Add editorial approval, publish workflow and archive/search.
- [ ] Never auto-publish unreviewed claims.

## P6 — TapNow-style creative interaction
- [ ] Define creative board/storyboard and interactive iteration schema.
- [ ] Prototype task checkpoints and editable intermediate outputs.
- [ ] Verify official TapNow connector/API/MCP availability and permissions.
- [ ] Implement authorized integration and ONPOINT ID mapping only after verification.

## P7 — AI agents
- [ ] Define agent registry, roles, tool allowlists and permission model.
- [ ] Implement run lifecycle, audit trail, cost/latency and approval checkpoints.
- [ ] Add Design Intelligence Editor, Resource Curator, Automotive Design Analyst, Sketch Director, Workflow Builder and Creative Director.
- [ ] Add QA/Release Agent with no self-approval privileges.
- [ ] Require human approval for publishing, spending, deleting, external sharing and production deployment.

## P8 — UI and productization (deferred until core flows work)
- [ ] Design original ONPOINT visual identity and Super Canvas system.
- [ ] Build sketch controls, resource browser, weekly intelligence and agent console.
- [ ] Add onboarding, collaboration, accessibility, responsive behavior and usability tests.
