# ONPOINT Product Domain Ownership Matrix

| Domain | Accountable specialist | Supporting roles | First deliverable |
|---|---|---|---|
| Weekly Design Intelligence | model_engineer (research/model adapters) + orchestrator | qa_engineer, asset_engineer | source ingestion and editorial issue schema |
| Resource Library | asset_engineer | backend_architect, qa_engineer | project-linked asset metadata/storage/search |
| Vizcom-style Generation | model_engineer | backend_architect, qa_engineer | sketch/image generation adapter and lineage |
| Sketch Design Controls | workflow_engineer | model_engineer, frontend_experience, qa_engineer | structured control schema and reference roles |
| Weavy-style Node Workflow | workflow_engineer | backend_architect, asset_engineer, qa_engineer | versioned graph + durable node execution |
| TapNow-style Creative Interaction | workflow_engineer | model_engineer, frontend_experience | connector feasibility and creative board flow |
| AI Agent System | orchestrator (agent governance) | all specialists, qa_engineer | agent registry, bounded tools, approvals and audit |
| Product UI / Super Canvas | frontend_experience | workflow_engineer, asset_engineer | UI built on stable APIs after engine milestones |

## Important distinction
"Vizcom-style", "Weavy-style" and "TapNow-style" describe product capability references and desired user outcomes. ONPOINT should implement its own original experience and integrate external services only through authorized, documented APIs/connectors. It must not copy proprietary source code, private APIs or protected UI assets.
