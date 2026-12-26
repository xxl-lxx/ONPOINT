# ONPOINT AI — Automotive Creative Intelligence Platform

ONPOINT AI is an automotive-native creative environment. Product direction: **Canvas-first unified workspace**. Workbench, Studio workflow, and Super Canvas are integrated into one application rather than separate disconnected tools.

## Current product experience (v0.2)
- **Workbench:** project creation, local project list, project context and saved project metadata.
- **Studio workflow:** seven automotive design stages (brief, opportunity, inspiration, translation, concept generation, refinement, evaluation) embedded in the same project context.
- **Super Canvas:** draggable reference/generated image objects, visual workspace, sticky-note objects, selection and download.
- **Real AI gateway integration:** password login, health check, reference image analysis, and concept image generation call the existing FastAPI endpoints through `services/onpointApi.ts`.
- **Canvas generation loop:** uploaded references can be analyzed; generated concept images are placed back onto the same canvas for continued review.
- **Legacy routes retained:** `/concept-studio.html` and `/ai-console.html` remain available while the unified canvas becomes the primary entry.

## Repository structure
- `super-canvas.html`, `super-canvas.tsx`, `super-canvas.css`: unified canvas-first application.
- `concept-studio.html`, `concept-studio.tsx`, `concept-studio.css`: legacy seven-stage Studio UI.
- `ai-console.html`, `ai-console.tsx`: standalone model console.
- `services/onpointApi.ts`: typed frontend API client.
- `backend/app/main.py`: FastAPI and Gemini service.
- `render.yaml`: Render deployment blueprint.

## Local development
Frontend:
```bash
npm ci
npm run dev
```
Open `http://localhost:3000/` or `http://localhost:3000/super-canvas.html`.

Backend (Python 3.11+):
```bash
python -m venv .venv
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --port 8000
```

Required server-side environment variables:
- `GEMINI_API_KEY`
- `ONPOINT_ACCESS_PASSWORD`
- `ONPOINT_SESSION_SECRET`
- `CORS_ORIGINS`

Never put provider API keys in browser code or a `VITE_*` variable.

## Deployment
Render serves the Vite `dist` directory and the FastAPI backend as separate services. The unified app uses the existing backend base URL configured by `VITE_API_BASE_URL`. Verify the latest static-site deploy and backend `/health` endpoint after each release.

## Known prototype boundaries
- Project metadata currently persists in browser localStorage, not a multi-user cloud database.
- Canvas positions and current visual assets are in-memory; generated/reference image assets are not yet synchronized across devices.
- Canvas interactions currently include image placement, drag, selection, delete and download. This is not yet a full node-graph editor or collaborative infinite canvas.
- Model generation depends on valid Render secrets and Gemini model availability. The frontend reports API errors rather than simulating successful output.
- Authentication is a shared access-password prototype, not production identity/roles/quotas.
