# ONPOINT V2 API Contract (Foundation)

All endpoints except `/health` and `/api/auth/login` require a bearer session token.

## Health and authentication
- `GET /health` — process health only; does not imply provider connectivity.
- `POST /api/auth/login` — exchanges the configured access password for a short-lived bearer token.

## Model Hub
- `GET /api/v2/models` — provider-neutral catalog. Returns model key, provider, display name, model/endpoint ID, capabilities and configured flag. Never returns credentials.
- `GET /api/v2/capabilities` — configured model keys grouped by capability.
- `POST /api/v2/models/{model_key}/test` — performs a low-cost text connectivity check for supported Ark chat-completions endpoints. Vision/image/video capability-specific tests are separate future acceptance tasks.

## Existing generation APIs (legacy compatibility only)
- `POST /api/v1/references/analyze`
- `POST /api/v1/concepts/generate`
- `POST /api/v1/videos`
- `GET /api/v1/videos/{task_id}`

These v1 routes are retained temporarily to avoid breaking existing clients. V2 clients should use the V2 Model Hub and job contracts when released.

## Error contract
Errors should include a stable machine-readable `code` and human-readable `message` where possible. Important provider classes:
- `AUTH_FAILED` (401)
- `PERMISSION_DENIED` (403)
- `MODEL_OR_ENDPOINT_NOT_FOUND` (404)
- `RATE_LIMITED` (429)
- `PROVIDER_ERROR` (other upstream errors)
- `NETWORK_OR_TIMEOUT`

Provider secrets must never be returned in model catalog responses, API payloads, or logs.

## Known implementation boundary
The current V2 branch contains the first model registry and Ark text connectivity probe. It does not yet include durable job storage, database-backed projects/assets, provider-specific image/vision adapters, or the new Canvas UI. These are explicit remaining implementation milestones, not implied by the presence of the health endpoint.
