# ONPOINT AI — Deployment & Gemini Model Integration

## Deployment target
The repository includes a Render Blueprint with two services:
- Static frontend: Vite build output in `dist`.
- FastAPI backend: authenticated API for reference-image analysis and concept image generation.

The blueprint is a deployment definition, not a completed deployment. A Render account must be connected and the blueprint must be created by an account owner.

## Required setup
1. Open Render and create a new Blueprint deployment from this GitHub repository and branch.
2. Set the Gemini API key as the backend-only `GEMINI_API_KEY` secret.
3. Set a strong unique `ONPOINT_ACCESS_PASSWORD`; this protects the prototype workspace.
4. Keep the generated `ONPOINT_SESSION_SECRET` private. Render generates this value from the blueprint.
5. After Render assigns service URLs, update the frontend `VITE_API_BASE_URL` to the actual backend URL.
6. Update backend `CORS_ORIGINS` to the exact frontend URL, then redeploy both services.

Do not put Gemini API keys in Vite variables, browser code, GitHub commits, or public issue comments.

## Model adapter
The first provider adapter uses Google's official `google-genai` Python SDK:
- Vision analysis: configurable `GEMINI_TEXT_MODEL`.
- Image generation: configurable `GEMINI_IMAGE_MODEL`.
- Default image model: `gemini-2.5-flash-image`.

Model availability, regional access, quotas, and pricing depend on the Google AI project and account. Validate access with a real key before treating generation as production-ready.

## API
- `GET /health` — deployment and configuration status.
- `POST /api/auth/login` — password login; returns a 12-hour bearer token.
- `POST /api/v1/references/analyze` — analyze up to four reference images.
- `POST /api/v1/concepts/generate` — generate 1–4 candidate images from the brief and references.

## Security / production gaps
This is an authenticated early-stage prototype, not an enterprise production service. Before inviting external users, add persistent user accounts, per-user rate limits and quotas, database-backed task history, object storage, audit logs, upload malware scanning, abuse monitoring, and cost budgets. The current API keeps outputs in the response and does not persist generated images.
