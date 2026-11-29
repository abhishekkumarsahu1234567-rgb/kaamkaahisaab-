# KaamKaHisaab

A voice-first wage-recording prototype for daily-wage workers in India.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: FastAPI + SQLite + SQLAlchemy
- Voice: Browser Web Speech API (`hi-IN`) with text-entry fallback
- Local run: Docker Compose or separate frontend/backend terminals

## Run locally (without Docker)

### Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
API: http://localhost:8000  
Swagger: http://localhost:8000/docs

### Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173

## Run with Docker
```bash
docker compose up --build
```
Frontend: http://localhost:5173  
API docs: http://localhost:8000/docs

## First demo
1. Open the app in Chrome or Edge.
2. Click **Hindi mein boliye** and allow microphone access.
3. Say something like: "Aaj meri mazdoori 600 rupaye thi aur mujhe 300 rupaye mile."
4. Review the extracted amounts.
5. Click **Confirm and save**. The record is saved to SQLite.

If browser speech recognition is unavailable, type the sentence into the text box and click **Analyze sentence**.

## Important prototype limitations
- Browser speech recognition support varies by browser and may require internet.
- The current parser is a rule-based demo parser, not a legal or payroll verification system.
- Always review and confirm amounts before saving.
- SQLite is used for a simple reproducible hackathon prototype. For public multi-user deployment, add authentication, authorization, backups, rate limiting, HTTPS, and a production database.
- Do not put API secrets in frontend code or commit `.env` files.
