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


## Super Canvas V1.0 — Node Engine (active development)

Development branch: `feat/super-canvas-v1-node-engine`

Entry: `/node-studio.html`

### V1.0 foundation delivered in this branch
- Dark infinite-workspace canvas with pan/zoom-ready world coordinates.
- Node library: Prompt, Image Input, AI Analysis, Image Model, Output.
- Draggable nodes, input/output port connection, SVG edge rendering, selection and deletion.
- Node inspector for labels and model generation controls.
- Workflow save/restore in browser localStorage.
- Real backend calls reuse `services/onpointApi.ts`: authenticated reference analysis and Gemini image generation.
- Generated outputs are placed back onto the canvas with download links.
- Existing Workbench / Studio / Super Canvas entry remains available; the legacy Super Canvas links to the V1 node workspace.

### Current V1.0 scope boundaries
- The current executor invokes the existing reference-analysis and concept-generation endpoints; it is not yet a general-purpose arbitrary DAG scheduler.
- Node positions, edges and image payloads persist in the current browser only; cloud sync and multi-user collaboration are not included.
- Crop, Painter/Mask, Router, reusable workflow templates, undo/redo and server-side job queue are planned follow-on work.
- Validate the build and Render preview before merging this development branch into the deployed branch.


### Isolated Render preview deployment
- A separate blueprint file is provided at `render-v1-preview.yaml`.
- Create a **new** Render Blueprint using this file and branch `feat/super-canvas-v1-node-engine`; do not apply it to the existing production Blueprint.
- It provisions only the static frontend service `onpoint-super-canvas-v1-preview` and points it at the existing API `https://onpoint-ai-api.onrender.com`.
- Expected preview URL after Render provisions the service: `https://onpoint-super-canvas-v1-preview.onrender.com`.
- No production service, production branch, API secret, or existing Render environment variable is changed by this preview blueprint.
- Render dashboard access is required to create the Blueprint and start the first deployment. This repository integration cannot directly operate the user's Render account.
