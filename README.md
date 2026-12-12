# TypeForm

A fullstack conversational form builder and one-question-at-a-time respondent application built with Next.js, TypeScript, Tailwind CSS, FastAPI, SQLAlchemy 2, and SQLite.

> Student assignment project. Not affiliated with Typeform.

---

## Features

- **Creator Workspace (`/workspace`)**:
  - Manage draft and published forms with search, sorting (`Last updated`, `Date created`, `Alphabetical`), List/Grid views, rename, duplicate, publish/unpublish, and delete.
  - Pre-seeded with two published sample forms (each with 16 submitted responses + 2 partial starts) and one draft form.
- **3-Column Form Builder (`/forms/[id]/create`)**:
  - Add, edit, duplicate, reorder (`dnd-kit`), and delete questions across 8 types: **Short Text**, **Long Text**, **Multiple Choice** (single/multi-select), **Dropdown**, **Email**, **Number**, **Yes/No**, and **Rating** (3–10 stars).
  - Customize welcome screen, thank-you ending, form settings (progress bar, navigation arrows, question numbers, confirm button label), theme presets, fonts (`Inter`, `Newsreader`, `DM Sans`, `JetBrains Mono`), and custom colors.
  - Interactive desktop/mobile draft preview modal without polluting live analytics.
- **Share & Publishing (`/forms/[id]/share`)**:
  - Publish, unpublish, or republish frozen form snapshots, customize public `/to/[slug]` URLs, copy share links, and copy iframe embed snippets.
- **Public Respondent Flow (`/to/[slug]`)**:
  - No authentication required.
  - One-question-at-a-time layout with Framer Motion transitions, progress bar, keyboard shortcuts (`Enter`, `ArrowUp`/`ArrowDown`, `A–Z`, `Y/N`, `1–0` rating), searchable dropdown, client + server validation, lazy response session creation on first answer, and `409 Conflict` lock after submission.
- **Results & CSV Export (`/forms/[id]/results`)**:
  - **Form performance**: Views, Starts, Submissions, Completion rate, Time to complete, and conversion funnel.
  - **Response summary**: Per-question breakdowns across all 8 types (option bars, star distributions, numeric min/avg/max, recent text answers) with archived-question preservation.
  - **Responses & CSV**: Searchable, paginated submissions table, full individual response modal, and formula-injection-safe CSV export.
- **Public Pages & Placeholders**:
  - Marketing landing page (`/`), simplified demo auth (`/login`, `/signup`), `/pricing`, and workspace placeholder tabs (`Contacts`, `Automations`, `Insights`, `Pages`, `Research Flow`).

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript (strict), Tailwind CSS, `@dnd-kit/core` & `@dnd-kit/sortable`, `framer-motion`, `lucide-react`
- **Backend**: Python 3.12, FastAPI, SQLAlchemy 2, Pydantic v2, Uvicorn
- **Database**: SQLite (with `PRAGMA foreign_keys=ON`)
- **Testing**: `pytest` + FastAPI `TestClient`

---

## Local Setup

### Prerequisites
- Node.js 20+ (tested on Node 22.14)
- Python 3.11+ (tested on Python 3.12.8)

### 1. Environment Variables
Copy `.env.example` as a reference:
- **Backend (`backend/.env` optional)**:
  - `DATABASE_URL=sqlite:///./typeform.db`
  - `CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000`
  - `APP_ENV=development`
- **Frontend (`frontend/.env.local` optional)**:
  - `NEXT_PUBLIC_API_URL=http://localhost:8000/api`

### 2. Start the Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
On first startup, the backend creates the SQLite tables and seeds demo forms and responses automatically if the `forms` table is empty.

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### 4. Run Checks & Tests
```bash
# Backend API & integrity tests
cd backend
pytest -q

# Frontend TypeScript & ESLint checks
cd frontend
npm run typecheck
npm run lint
```

---

## Architecture Overview

- **Backend Layers (`backend/app/`)**:
  - `routers/`: Thin HTTP endpoints (`health.py`, `forms.py`, `questions.py`, `public.py`, `results.py`).
  - `services/`: Business logic, transaction boundaries, snapshot publishing, validation (`validation.py`), analytics/CSV escaping (`results_service.py`), and idempotent seeding (`seed_service.py`).
  - `models/` & `schemas/`: SQLAlchemy 2 ORM models and Pydantic v2 request/response contracts.
- **Frontend Architecture (`frontend/src/`)**:
  - `lib/question-registry.ts`: Single source of truth for all 8 question types (labels, icons, default settings/options, client validation, and results display mode).
  - `lib/api.ts`: Typed fetch client with `ApiError` handling for FastAPI `detail` and `field_errors`.
  - `components/`: Reusable UI primitives (`ui/`), workspace dashboard (`dashboard/`), 3-column builder (`builder/`), respondent runner (`respondent/`), results views (`results/`), and marketing chrome (`marketing/`).

---

## Database Schema

Six normalized SQLite tables with `PRAGMA foreign_keys=ON`:

1. **`users`**: Default demo creator (`id`, `name`, `email`, `created_at`).
2. **`forms`**: Form metadata, `slug` (unique), `status` (`draft` | `published`), JSON configs (`theme`, `welcome_screen`, `thankyou`, `settings`), frozen `published_snapshot` JSON, `views`, timestamps.
3. **`questions`**: Ordered per form (`id`, `form_id`, `type`, `title`, `description`, `required`, `position`, `settings` JSON, `deleted_at`).
4. **`question_options`**: Choice/dropdown options (`id`, `question_id`, `label`, `position`, `deleted_at`).
5. **`responses`**: Respondent sessions (`id`, `form_id`, `started_at`, `submitted_at`). Created lazily on first answer.
6. **`answers`**: Individual question answers (`id`, `response_id`, `question_id`, `value` JSON, `updated_at`).

**Integrity rules**:
- `published_snapshot` isolates draft builder edits from live `/to/[slug]` respondents until republished.
- Questions and options are soft-deleted (`deleted_at`), and `answers.question_id` uses `ON DELETE NO ACTION` so deleting or replacing an answered question preserves historical responses. Deleting an entire form deletes its `responses` first before removing the `form`.

---

## API Overview

| Group | Endpoint | Description |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Service status check |
| Forms | `GET /api/forms` | List forms with `search`, `sort`, `order` |
| Forms | `POST /api/forms` | Create a new draft form |
| Forms | `GET / PATCH / DELETE /api/forms/{id}` | Read, update config/slug, or delete form |
| Forms | `POST /api/forms/{id}/duplicate` | Clone form and questions as a draft |
| Forms | `POST /api/forms/{id}/publish` & `/unpublish` | Freeze/clear `published_snapshot` |
| Questions | `POST / PATCH / DELETE /api/forms/{id}/questions` | Create, edit, or soft-delete questions |
| Questions | `PUT /api/forms/{id}/questions/reorder` | Persist drag-and-drop question ordering |
| Public | `GET /api/public/forms/{slug}` | Read live `published_snapshot` (no view increment) |
| Public | `POST /api/public/forms/{slug}/view` | Increment form view count |
| Public | `POST /api/public/forms/{slug}/responses` | Create response session on first answer |
| Public | `PATCH /api/public/responses/{id}/answers` | Save partial answers (`409` if submitted) |
| Public | `POST /api/public/responses/{id}/submit` | Validate and lock submission (`409` on repeat) |
| Results | `GET /api/forms/{id}/results/summary` | KPIs, funnel counts, per-question stats |
| Results | `GET /api/forms/{id}/results/responses` | Paginated, searchable responses table |
| Results | `GET /api/forms/{id}/results/responses/{rid}` | Full individual response breakdown |
| Results | `GET /api/forms/{id}/results/export.csv` | Formula-safe CSV download |

---

## Deployment Notes

- **Frontend (`frontend/`) — Vercel**:
  - Set Root Directory to `frontend`.
  - Set environment variable `NEXT_PUBLIC_API_URL` to your deployed backend API URL (e.g. `https://your-backend.onrender.com/api`).
- **Backend (`backend/`) — Render or Railway**:
  - Set Root Directory to `backend`.
  - Build command: `pip install -r requirements.txt`
  - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  - Set `CORS_ORIGINS` to your Vercel frontend origin (e.g. `https://your-app.vercel.app`).
  - **Important SQLite persistence note**: On free/ephemeral container tiers (such as Render free web services or Railway containers without a mounted volume), the local `typeform.db` SQLite file resets to the seeded state whenever the service restarts or redeploys. To persist user-created forms and submissions across restarts, attach a persistent disk/volume (e.g. pointing `DATABASE_URL=sqlite:////data/typeform.db`) or switch `DATABASE_URL` to PostgreSQL.

---

## Assumptions & Coming Soon Features

- A single default creator (`Demo Creator`) is always active; `/login`, `/signup`, and `/pricing` are visual placeholders without passwords, OAuth, or payment forms.
- Logic jumps/branching, webhooks/integrations, team sharing/invites, Payment & File Upload question blocks, and cross-form Insights are presented as UI previews with "Coming Soon" notifications.
