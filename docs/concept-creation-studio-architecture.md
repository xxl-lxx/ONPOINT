# Concept Creation Studio — Technical Architecture

## Current repository baseline
The existing repository is a Vite + React + TypeScript application with a Gemini SDK dependency. The Concept Creation Studio is added as a separate Vite multi-page entry so the existing AutoRender workflow remains intact.

## Frontend boundary
- `concept-studio.html`: dedicated entry page.
- `concept-studio.tsx`: workflow UI and local prototype state.
- `concept-studio.css`: isolated dark-workspace styling.
- Existing application entry and components remain unchanged.

## Recommended production services
- API: FastAPI (Python), versioned REST endpoints.
- Database: PostgreSQL for projects, briefs, themes, generation tasks, outputs, evaluations, and versions.
- Object storage: S3-compatible bucket for references and generated assets.
- Queue: Redis-backed worker queue for long-running vision and generation jobs.
- Model gateway: provider-neutral adapters for LLM, vision, image generation, image editing, and segmentation.
- Observability: structured task logs, provider latency/cost, retries, and failure reasons.

## Core domain entities
- Project
- ProjectBrief
- ReferenceAsset
- DesignOpportunity
- DesignTheme
- ConceptDirection
- GenerationTask
- DesignOutput
- Evaluation
- VersionLineage

## Generation lifecycle
1. Validate brief, constraints, and reference permissions.
2. Build a structured design intent object.
3. Create distinct creative hypotheses.
4. Route each hypothesis to a compatible image model.
5. Submit asynchronous jobs and return task IDs.
6. Persist provider, model, prompt, parameters, reference asset IDs, and parent version.
7. Store output assets and job status.
8. Collect designer selection and evaluation feedback.

## Security and reliability
- Provider API keys remain server-side; never expose secrets in Vite client bundles.
- Uploads require MIME/type and size validation, malware scanning, and access checks.
- Use signed object URLs for private assets.
- Record source/licensing metadata for reference images.
- Add rate limits, idempotency keys, retry policy, and provider cost controls.

## Current prototype limitations
The committed front end is a local-interaction prototype. Image upload uses browser object URLs; project save uses localStorage. No remote database, model API, image generation, or deployment pipeline is configured in this change.
