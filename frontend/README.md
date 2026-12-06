# RetinaAI Frontend

React + TypeScript + Vite + Tailwind CSS dashboard for the RetinaAI diabetic retinopathy screening prototype.

## Prerequisites

- Node.js 20+ (verified with Node v22.19.0)
- Running RetinaAI FastAPI backend (`uvicorn drdetect.serve.api:app --host 127.0.0.1 --port 8000`)

## Configuration

Copy `.env.example` to `.env` if you need to override the backend URL:

```powershell
Copy-Item .env.example .env
```

Default API base URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Commands

```powershell
npm install
npm run dev
npm run typecheck
npm run build
```

Local development URL: `http://127.0.0.1:5173` (or `http://localhost:5173`).
