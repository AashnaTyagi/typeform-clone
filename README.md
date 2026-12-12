# TypeForm

A fullstack conversational form builder and one-question-at-a-time respondent application built with Next.js, TypeScript, Tailwind CSS, FastAPI, SQLAlchemy 2, and SQLite.

> Student assignment project. Not affiliated with Typeform.

---

## Features

- **Creator Workspace (`/workspace`)**:
  - Manage draft and published forms with search, sorting (`Last updated`, `Date created`, `Alphabetical`), List/Grid views, rename, duplicate, publish/unpublish, and delete.
  - Pre-seeded with two published sample forms (each with 16 submitted responses + 2 partial starts) and one draft form.
- **3-Column Form Builder (`/forms/[id]/create`)**:
  - Add, edit, duplicate, reorder (`dnd-kit`), and delete questions across 9 types: **Short Text**, **Long Text**, **Multiple Choice** (single/multi-select), **Dropdown**, **Email**, **Number**, **Yes/No**, **Rating** (3–10 stars), and **File Upload** (configurable max MB and allowed extensions).
  - Configure per-question **Logic Jumps** (`equals`, `not_equals`, `contains`) to jump to a later question or ending, validated server-side against backward jumps and loops.
  - Customize welcome screen, thank-you ending, form settings (progress bar, navigation arrows, question numbers, confirm button label, close date, response limit), creator light/dark/system theme, fonts (`Inter`, `Newsreader`, `DM Sans`, `JetBrains Mono`), and custom form colors.
  - Interactive desktop/mobile draft preview modal without polluting live analytics.
- **Share & Publishing (`/forms/[id]/share`)**:
  - Publish, unpublish, or republish frozen form snapshots, customize public `/to/[slug]` URLs, copy share links, and copy iframe embed snippets.
- **Public Respondent Flow (`/to/[slug]`)**:
  - No authentication required.
  - One-question-at-a-time layout with Framer Motion transitions, progress bar, keyboard shortcuts (`Enter`, `ArrowUp`/`ArrowDown`, `A–Z`, `Y/N`, `1–0` rating), searchable dropdown, client + server validation, lazy response session creation on first answer, and `409 Conflict` lock after submission.
- **Results & CSV Export (`/forms/[id]/results`)**:
  - **Form performance**: Views, Starts, Submissions, Completion rate, Time to complete, conversion funnel, and per-question drop-off chart (including partial answers).
  - **Response summary**: Per-question breakdowns across all 9 types (option bars, star distributions, numeric min/avg/max, recent text answers, downloadable uploaded files) with archived-question preservation.
  - **Responses & CSV**: Searchable, paginated submissions table, full individual response modal with file downloads, and formula-injection-safe CSV export.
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
Copy `.env.example` (or `backend/.env.example` and `frontend/.env.example`) as a reference:
- **Backend (`backend/.env` optional)**:
  - `DATABASE_URL=sqlite:///./typeform.db`
  - `UPLOAD_DIR=./uploads`
  - `CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000`
  - `APP_ENV=development`
  - `JWT_SECRET=change-this-secret-in-production`
  - `JWT_EXPIRE_MINUTES=10080`
  - `SEED_ON_START=true`
  - `PUBLIC_RATE_LIMIT_PER_MINUTE=120` (public write requests per client per minute; `0` disables)
  - `TRUST_PROXY_HEADERS=false` (set `true` only behind a proxy that appends the client IP to `X-Forwarded-For`, such as Render)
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
npm test        # Vitest + React Testing Library (logic, respondent flow, choice reordering)
npm run build
```

---

## Architecture Overview

- **Backend Layers (`backend/app/`)**:
  - `routers/`: Thin HTTP endpoints (`health.py`, `auth.py`, `account.py`, `forms.py`, `questions.py`, `public.py`, `results.py`).
  - `services/`: Business logic, transaction boundaries, snapshot publishing, validation (`validation.py`), analytics/CSV escaping (`results_service.py`), and idempotent seeding (`seed_service.py`).
  - `models/` & `schemas/`: SQLAlchemy 2 ORM models and Pydantic v2 request/response contracts.
- **Frontend Architecture (`frontend/src/`)**:
  - `lib/question-registry.ts`: Single source of truth for all 9 question types (labels, icons, default settings/options, client validation, and results display mode).
  - `lib/api.ts`: Typed fetch client with `ApiError` handling for FastAPI `detail` and `field_errors`.
  - `components/`: Reusable UI primitives (`ui/`), workspace dashboard (`dashboard/`), 3-column builder (`builder/`), respondent runner (`respondent/`), results views (`results/`), and marketing chrome (`marketing/`).

---

## Database Schema

Eight SQLite tables with `PRAGMA foreign_keys=ON`:

1. **`users`**: Creator accounts (`id`, `name`, `email` unique, `password_hash` bcrypt, `workspace_name` nullable, `created_at`).
2. **`forms`**: Form metadata, `slug` (unique), `status` (`draft` | `published`), JSON configs (`theme`, `welcome_screen`, `thankyou`, `settings`), frozen `published_snapshot` JSON, `views`, timestamps.
3. **`questions`**: Ordered per form (`id`, `form_id`, `type`, `title`, `description`, `required`, `position`, `settings` JSON, `logic` JSON, `deleted_at`).
4. **`question_options`**: Choice/dropdown options (`id`, `question_id`, `label`, `position`, `deleted_at`).
5. **`responses`**: Respondent sessions (`id`, `form_id`, `started_at`, `submitted_at`). Created lazily on first answer.
6. **`answers`**: Individual question answers (`id`, `response_id`, `question_id`, `value` JSON, `updated_at`).
7. **`uploaded_files`**: Respondent uploads (`id`, `form_id`, `question_id`, `original_filename`, `stored_filename`, `content_type`, `size_bytes`, `created_at`). File answers store only a reference; name/size/type are always taken from this table.
8. **`app_meta`**: Key/value flags such as "demo data already seeded".

New columns are added by `ensure_sqlite_migrations` with additive `ALTER TABLE ... ADD COLUMN`, so existing databases keep working.

**Integrity rules**:
- `published_snapshot` isolates draft builder edits from live `/to/[slug]` respondents until republished.
- Questions and options are soft-deleted (`deleted_at`), and `answers.question_id` uses `ON DELETE NO ACTION` so deleting or replacing an answered question preserves historical responses. Deleting an entire form deletes its `responses` first before removing the `form`.

---

## API Overview

| Group | Endpoint | Description |
| :--- | :--- | :--- |
| Health | `GET /api/health` | Service status check |
| Auth | `POST /api/auth/signup` & `/login`, `GET /api/auth/me` | Email/password accounts with JWT bearer tokens |
| Account | `PATCH /api/account/workspace` | Rename the signed-in user's workspace |
| Account | `GET /api/account/members` & `/usage` | Members list (owner only) and Free-plan response usage |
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
| Public | `POST /api/public/forms/{slug}/upload?question_id=` | Upload a file for a file-upload question |
| Results | `GET /api/forms/{id}/results/summary` | KPIs, funnel counts, per-question stats |
| Results | `GET /api/forms/{id}/results/responses` | Paginated, searchable responses table |
| Results | `GET /api/forms/{id}/results/responses/{rid}` | Full individual response breakdown |
| Results | `GET /api/forms/{id}/results/export.csv` | Formula-safe CSV download |
| Results | `GET /api/forms/{id}/results/files/{file_id}` | Owner-only download of an uploaded file |

All `/api/forms/...` and `/api/account/...` routes require a bearer token and return `403` for forms owned by another user. `/api/public/...` routes need no login and only work for published forms. Public write routes (view, start, save, submit, upload) are rate limited per client and return `429` with `Retry-After` when exceeded; upload bodies over 26 MB are rejected with `413` while streaming.

---

## Deployment (Vercel + Render)

### 1. Deploy the Backend to Render (`render.yaml`)
The repository includes a root [`render.yaml`](./render.yaml) Blueprint configured with a persistent disk (`mountPath: /var/data`, `sizeGB: 1`) so SQLite data and uploaded files persist across deploys and restarts.

1. Push the repository to GitHub/GitLab.
2. In Render, click **New + -> Blueprint** and select this repository (or create a **Web Service** with **Root Directory** = `backend`).
3. Verify settings:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/api/health`
   - **Persistent Disk**: mounted at `/var/data`
4. Set environment variables:
   - `APP_ENV=production`
   - `DATABASE_URL=sqlite:////var/data/typeform.db`
   - `UPLOAD_DIR=/var/data/uploads`
   - `JWT_SECRET` (auto-generated by `render.yaml` or set a strong random string)
   - `SEED_ON_START=true` (seeds demo forms once on first boot; recorded in `app_meta` so deleting demo forms later will not re-seed)
   - `CORS_ORIGINS=https://<your-vercel-app>.vercel.app` (update after deploying Vercel)
   - `TRUST_PROXY_HEADERS=true` and `PUBLIC_RATE_LIMIT_PER_MINUTE=120` (already in `render.yaml`)
5. Deploy and note the service URL, e.g. `https://typeform-api.onrender.com`.

### 2. Deploy the Frontend to Vercel
1. In Vercel, import the repository and set **Root Directory** to `frontend`.
2. Add the environment variable:
   - `NEXT_PUBLIC_API_URL=https://<your-render-service>.onrender.com/api`
3. Deploy and copy your production Vercel URL (e.g. `https://typeform-student.vercel.app`).
4. Go back to Render and set `CORS_ORIGINS=https://typeform-student.vercel.app` (comma-separated if you also keep a preview domain), then trigger a redeploy or environment sync.

---

## Assumptions & Coming Soon Features

- A single default demo creator (`creator@example.com`) is seeded on first boot alongside JWT email/password auth (`/login`, `/signup`); `/pricing` is a visual preview without card/checkout processing.
- Webhooks/integrations, team sharing/invites, Payment question blocks, and workspace CRM/Pages placeholders show "Coming Soon" notifications.
