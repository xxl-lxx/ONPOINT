# ONPOINT AI — Automotive Creative Design Platform

ONPOINT AI is being developed as an automotive-native creative design workspace. The first product module is **Concept Creation Studio**.

## Current development
- Seven-stage automotive concept workflow UI.
- Project brief, design opportunity hypotheses, inspiration reference upload, theme translation, concept task setup, refinement and evaluation.
- FastAPI backend foundation with authenticated endpoints for Gemini reference-image analysis and concept image generation.
- Provider credentials remain server-side.
- Render Blueprint for a separate static frontend and API service.
- GitHub Actions workflow for frontend build and backend compile checks.

## Repository structure
- `concept-studio.html`, `concept-studio.tsx`, `concept-studio.css`: Concept Creation Studio UI.
- `services/onpointApi.ts`: typed frontend API client foundation.
- `backend/app/main.py`: FastAPI and Gemini service.
- `backend/.env.example`: backend-only environment template.
- `render.yaml`: Render deployment blueprint.
- `docs/`: PRD, architecture, deployment, and model evaluation protocol.

## Local development
Frontend:
```bash
npm ci
npm run dev
```
Open `http://localhost:3000/concept-studio.html`.

Backend (Python 3.11+):
```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --port 8000
```
Set the following server-side environment variables before using the API:
- `GEMINI_API_KEY`
- `ONPOINT_ACCESS_PASSWORD`
- `ONPOINT_SESSION_SECRET`
- `CORS_ORIGINS`

Do not put provider API keys in browser code or any `VITE_*` variable.

## Deployment
See [Deployment & Model Integration](docs/deployment-and-model-integration.md). The Render Blueprint is prepared but has not been deployed. A Render account owner must create the Blueprint deployment and add the Gemini API key and access password as secrets.

## Important status
This repository is an active prototype. Cloud deployment, live provider credentials, end-to-end browser-to-model validation, persistent storage, and production security review are not yet complete. Do not treat the presence of API routes as proof that model generation is already live.
