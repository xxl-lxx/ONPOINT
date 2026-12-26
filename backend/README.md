# ONPOINT AI API

## Local development
```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
# Copy backend/.env.example to backend/.env and fill secrets
uvicorn app.main:app --app-dir backend --reload --port 8000
```

Set `GEMINI_API_KEY`, `ONPOINT_ACCESS_PASSWORD`, and `ONPOINT_SESSION_SECRET` in the process environment. Never expose these values to the frontend.

## Endpoints
- `GET /health`
- `POST /api/auth/login`
- `POST /api/v1/references/analyze`
- `POST /api/v1/concepts/generate`

Image generation currently uses the Google Gen AI SDK and a configurable image model. Validate model availability, account quota, and billing before production use.
