# ONPOINT V2.0 — Live Development Tracker

Last verified baseline: 2026-12-27
Branch: `rebuild/onpoint-platform-v2`
Current HEAD: `7057024d5d9bf1f664863593538f2e1725b338e9`

> This tracker records verified repository/deployment state only. A code change is not considered complete until CI passes and the feature is exercised end-to-end in the isolated V2 environment.

## Product priority

1. Backend/model/workflow capability and end-to-end automotive-design workflow.
2. Persistence, jobs, asset lineage, reliability and security.
3. Node execution and workflow composition.
4. Visual design polish of the canvas and front-end, after the engine is stable.

## Workstream status

| Workstream | Status | Evidence / blocker | Exit criteria |
|---|---|---|---|
| V2 branch and architecture baseline | In progress | Branch exists; architecture docs committed | Reviewed, versioned architecture and API contracts |
| Model registry / provider config | Initial code | `backend/app/model_registry.py`; env-based Ark and optional Gemini | Unit tests, secret redaction, capability routing |
| Ark Vision adapter | Code draft, not verified | Endpoint ID is configured by environment; real image request not yet proven | Real reference image analyzed; structured result returned |
| Seedream adapter | Code draft, not verified | Generation route added; request schema and image retrieval need provider-spec verification | Real image generated and persisted from V2 |
| Gemini | Disabled by user decision | Must not be required for core flow | No Gemini dependency in baseline workflow |
| CI / automated tests | Previous run passed | Run 52118175931 passed; latest canvas commit run needs checking | Current HEAD CI green and regression tests |
| Async job engine | Not implemented | No durable queue/status model yet | Queued/running/succeeded/failed, retries, idempotency |
| Database / asset persistence | Not implemented | No V2 durable data model verified | Projects, assets, jobs and versions survive sessions |
| Canvas node execution | Partial legacy UI only | UI controls exist; V2 execution backend not complete | Save/load graph, connect nodes, selective execution |
| Automotive design workflow | Not implemented end-to-end | Requirements documented, no accepted full-chain run | Reference → analysis → strategy → concepts → review → archive |
| V2 isolated deployment | Not started | Current Render API still runs legacy branch | Dedicated preview deploy and smoke tests |
| Visual design polish | Deferred by priority | Explicitly scheduled after engine stability | Premium ONPOINT visual system and interaction QA |

## Blockers and risks

- Verify the exact Ark Vision endpoint request format for this endpoint type; a healthy console endpoint does not prove compatibility with the chat-completions image payload.
- Verify Seedream 5.0 Pro model identifier, supported request fields, reference-image format and response URL lifetime against the current Ark API contract before treating the adapter as complete.
- Add durable async jobs before attempting multi-image generation or long-running video tasks.
- Keep production/legacy services and data intact until V2 has passed isolated deployment and migration acceptance.
- Never place provider API keys in the repository, browser bundle, logs or chat.

## Reporting protocol

At each active development session:
1. Read latest branch HEAD and CI result.
2. Update this tracker with completed work, tests, current blockers and next actions.
3. Report newly discovered blockers immediately, including the exact action needed from the user (if any).
4. Do not claim background execution between sessions; work resumes when the development session is active.

## User input currently required

None. User has confirmed Ark Vision healthy, Seedream quota normal, Gemini disabled. Do not request keys in chat. If endpoint permissions or a new credential rotation becomes necessary, ask the user to configure it directly in Render.

## Next engineering actions

1. Check CI for HEAD `7057024`; repair any failure before adding more code.
2. Audit Vision and Seedream request/response schemas against the official Ark API documentation.
3. Add provider adapter tests with mocked HTTP responses and sanitized error handling.
4. Add durable job model and polling/status endpoints.
5. Add database-backed projects/assets and image object storage.
6. Build the V2 workflow executor and end-to-end tests.
7. Deploy an isolated V2 preview only after CI is green.
