# TypeForm

**A full-stack, Typeform-style form builder.** Creators design forms in a drag-and-drop builder, publish them at a shareable link, and collect answers through a polished one-question-at-a-time experience. Results come with analytics, drop-off charts and CSV export.

![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=flat&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat&logo=sqlite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-55_passing-2EA44F?style=flat)

> Student assignment project. Not affiliated with Typeform.

## Live demo

| | |
| --- | --- |
| **Application** | https://typeform-clone-pi-blond.vercel.app |
| **API health check** | https://typeform-api-pqmd.onrender.com/api/health |
| **Source code** | https://github.com/AashnaTyagi/typeform-clone |

On the login page, click **Continue as demo account** (or sign in with `creator@example.com` / `demo1234`). The demo comes with two published forms, each holding 16 submitted responses, and one draft.

> **Free hosting notice.** The backend runs on Render's free plan. It goes to sleep when idle, so the first request can take around a minute to wake it. Its storage is temporary: when the service restarts or redeploys, the database is reset and the demo data is created again. Anything you create in the live demo is not kept permanently.

## Highlights

- **Complete creator-to-respondent loop:** build a form, publish it at a shareable link, collect answers, then analyse and export them.
- **Server-authoritative validation:** every answer is re-validated on the backend, and the branching path is traced again before a submission is accepted.
- **Safe publishing:** respondents see a frozen snapshot, so editing a draft never breaks a live form.
- **Analytics built in:** views, starts, submissions, completion rate, a conversion funnel and a per-question drop-off chart.
- **Tested end to end:** 55 automated tests across the API, branching logic and the respondent flow.

## Assignment coverage

How each requirement of the brief is met, and where to find it.

| Requirement | Status | Where |
| --- | --- | --- |
| Form builder: title, ordered questions, add, edit, delete, drag-and-drop reorder | Done | `/forms/[id]/create`, `PagesSidebar.tsx` (`@dnd-kit`) |
| Question types: short text, long text, multiple choice, dropdown, email, number, yes/no, rating | Done, plus file upload | `frontend/src/lib/question-registry.ts` |
| Per-question settings: required toggle, description | Done | Builder inspector |
| Live preview | Done, desktop and phone | `BuilderPreviewModal.tsx` |
| Form management: list with status and response count, create, rename, duplicate, delete | Done | `/workspace` |
| Publish and unpublish with a shareable public link | Done | `/forms/[id]/share` |
| Respondent flow: full-screen, one question at a time, animated transitions | Done | `/to/[slug]`, `RespondentFlow.tsx` |
| Keyboard navigation and progress indicator | Done | `Enter`, arrow keys, letter and number shortcuts, progress bar |
| Client and server validation | Done | `lib/respondent.ts` and `services/validation.py` |
| No login to fill a published form | Done | Public routes under `/api/public` |
| Responses table, single-response view, summary statistics | Done | `/forms/[id]/results` |
| Typeform-style modals, inline editing and toasts | Done | `components/ui`, `components/builder` |
| Settings placeholders for theme and thank-you screen | Done, fully working | Builder design panel and form settings |
| Seed data: published forms with responses | Done | 2 published forms with 16 responses each, plus 1 draft |
| Database design | Done | See [Database schema](#database-schema) |
| README with setup, stack, architecture, schema, API and assumptions | Done | This document |
| Bonus: logic jumps and branching | Done | `services/logic.py`, `lib/logic.ts` |
| Bonus: custom themes (colours and fonts) | Done | Builder Design tab |
| Bonus: CSV export | Done | `GET /api/forms/{id}/results/export.csv` |
| Bonus: partial responses and completion rate | Done | Results performance tab |
| Bonus: file-upload question | Done | `services/upload_service.py` |
| Bonus: dark mode | Done | Creator app, plus the pricing, login and signup pages |
| Placeholders allowed by the brief: integrations, webhooks, team sharing, payments | Placeholders | See [Assumptions and limitations](#assumptions-and-limitations) |

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Assignment coverage](#assignment-coverage)
- [Architecture overview](#architecture-overview)
- [Database schema](#database-schema)
- [API overview](#api-overview)
- [Getting started](#getting-started)
- [Testing](#testing)
- [Deployment](#deployment)
- [Design decisions](#design-decisions)
- [Assumptions and limitations](#assumptions-and-limitations)
- [Future improvements](#future-improvements)

## Features

### Form builder (`/forms/[id]/create`)

- Three-column layout: pages list, live canvas with inline editing, and a settings inspector.
- Nine question types: short text, long text, multiple choice (single or multiple selection), dropdown, email, number, yes/no, rating (3 to 10 stars) and file upload.
- Add, edit, duplicate, delete and **drag-and-drop reorder** questions (`dnd-kit`).
- Per-question settings: required toggle, description, choices, rating scale, and file size and type limits.
- **Logic jumps** (`equals`, `not_equals`, `contains`) that send a respondent to a later question or ending. The server rejects backward jumps and loops.
- Welcome screen, thank-you screen, form settings (progress bar, navigation arrows, question numbers, button label, close date, response limit), custom colours and fonts, and a creator light/dark/system theme.
- **Live preview** in desktop and phone frames. Preview never creates real responses or uploads.

### Publishing and sharing (`/forms/[id]/share`)

- Publish, unpublish and republish. Publishing freezes the form into a snapshot, so later edits never change a live form until you republish.
- Editable public link, copy-to-clipboard, embed code, QR code, and email and social share links.

### Respondent flow (`/to/[slug]`)

- No login required.
- Full-screen, one question at a time, with animated transitions and a progress bar that follows the branching path.
- Keyboard navigation: `Enter` to continue, `Arrow Up/Down` to move, letter keys for choices, `Y/N` for yes/no, number keys for ratings.
- Client and server validation, partial answers saved as the respondent goes, and a lock after submission.

### Results (`/forms/[id]/results`)

- **Form performance:** views, starts, submissions, completion rate, time to complete, a conversion funnel and a per-question drop-off chart.
- **Response summary:** per-question statistics for every type, such as option bars, star distributions, and numeric minimum, average and maximum.
- **Responses:** a searchable, paginated table, a full single-response view, file downloads and a formula-injection-safe CSV export.

### Workspace and account

- Forms list with status, response count and completion rate; search, sort, list and grid views; create, rename, duplicate, publish and delete.
- Email and password accounts (bcrypt, JWT), with per-user data isolation.
- Organization page with workspace rename, members and plan usage.
- Public landing page with mega-menu navigation, scroll-reveal sections, an integrations carousel and a full footer.
- Pricing, login and signup pages, each with a light and dark theme toggle. The landing page itself always stays light, like the reference.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 18, TypeScript (strict), Tailwind CSS, `@dnd-kit`, `framer-motion`, `lucide-react` |
| Backend | Python, FastAPI, SQLAlchemy 2, Pydantic v2, Uvicorn, PyJWT, bcrypt |
| Database | SQLite, with foreign keys enforced |
| Testing | `pytest` with FastAPI `TestClient`; Vitest, jsdom and React Testing Library |
| Hosting | Vercel (frontend), Render (backend) |

## Architecture overview

```mermaid
flowchart LR
    C[Creator] -->|JWT| W
    R[Respondent] -->|no login| W
    W["Next.js app<br/>(Vercel)"] -->|REST / JSON| A["FastAPI<br/>(Render)"]
    A --> D[("SQLite")]
    A --> F[("Uploaded files")]
```

### Project structure

```
typeform-clone/
├── backend/
│   ├── app/
│   │   ├── routers/     Thin HTTP layer: auth, account, forms, questions, public, results, health
│   │   ├── services/    Business rules: validation, branching logic, publishing, uploads, analytics, rate limiting, seeding
│   │   ├── models/      SQLAlchemy ORM models (8 tables)
│   │   ├── schemas/     Pydantic request and response contracts
│   │   ├── config.py    Environment-driven settings
│   │   ├── database.py  Engine, sessions and additive migrations
│   │   └── main.py      App factory, CORS and startup
│   └── tests/           26 pytest tests
├── frontend/
│   ├── src/
│   │   ├── app/         Routes: /, /login, /signup, /pricing, /workspace, /organization, /forms/[id]/*, /to/[slug]
│   │   ├── components/  builder, respondent, results, dashboard, marketing and shared UI
│   │   └── lib/         API client, question registry, branching logic, respondent rules
│   ├── public/          Marketing images and icons
│   └── scripts/         Test runner helper
├── render.yaml          Render configuration
└── README.md
```

### How the layers fit together

- **Routers** only parse the request and call a service. **Services** hold the rules and transactions. This keeps endpoints short and the logic testable.
- `frontend/src/lib/question-registry.ts` is the single source of truth for the nine question types: label, icon, defaults, client validation and how results are displayed.
- `frontend/src/lib/logic.ts` mirrors the server's branching code, so the client and the server always agree on which questions a respondent should see.
- `frontend/src/lib/respondent.ts` holds the keyboard and file rules shared by the public form and the builder preview, so the two behave the same.
- `frontend/src/lib/api.ts` is a typed fetch client that turns FastAPI error details into field-level messages.

## Database schema

```mermaid
erDiagram
    USERS ||--o{ FORMS : owns
    FORMS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ QUESTION_OPTIONS : offers
    FORMS ||--o{ RESPONSES : receives
    RESPONSES ||--o{ ANSWERS : holds
    QUESTIONS ||--o{ ANSWERS : answered_in
    FORMS ||--o{ UPLOADED_FILES : stores
```

| Table | Purpose | Key columns |
| --- | --- | --- |
| `users` | Creator accounts | `id`, `name`, `email` (unique), `password_hash`, `workspace_name`, `created_at` |
| `forms` | Form definition and state | `id`, `user_id` (FK), `title`, `slug` (unique), `status` (`draft` or `published`), `theme`, `welcome_screen`, `thankyou`, `settings` (JSON), `published_snapshot` (JSON), `views`, `created_at`, `updated_at`, `published_at` |
| `questions` | Ordered questions of a form | `id`, `form_id` (FK), `type`, `title`, `description`, `required`, `position`, `settings` (JSON), `logic` (JSON), `deleted_at` |
| `question_options` | Choices for choice and dropdown questions | `id`, `question_id` (FK), `label`, `position`, `deleted_at` |
| `responses` | One respondent session | `id`, `form_id` (FK), `started_at`, `submitted_at` |
| `answers` | One answer to one question | `id`, `response_id` (FK), `question_id` (FK), `value` (JSON), `updated_at`; unique on (`response_id`, `question_id`) |
| `uploaded_files` | Files sent with file-upload answers | `id`, `form_id` (FK), `question_id`, `original_filename`, `stored_filename`, `content_type`, `size_bytes`, `created_at` |
| `app_meta` | Internal flags, such as "demo data already seeded" | `key`, `value` |

**Integrity rules**

- Deleting a user or form cascades to its questions, responses and files.
- Questions and options are **soft-deleted** (`deleted_at`), and `answers.question_id` does not cascade, so removing a question never erases past responses.
- `published_snapshot` holds the exact form that respondents see. It is replaced only when the creator publishes again.
- Indexes cover the common lookups: forms by user and update time, active questions by position, responses by submission time.
- New columns are added through additive `ALTER TABLE` migrations, so an existing database keeps working after an upgrade.

## API overview

All creator routes need `Authorization: Bearer <token>` and return `403` for forms that belong to another user. Public routes need no login and only serve published forms. Interactive documentation is available at `/docs` on the backend.

| Group | Endpoint | Description |
| --- | --- | --- |
| Health | `GET /api/health` | Service status |
| Auth | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` | Email and password accounts with JWT |
| Account | `PATCH /api/account/workspace` | Rename the workspace |
| Account | `GET /api/account/members`, `GET /api/account/usage` | Members and plan usage |
| Forms | `GET /api/forms` | List forms, with `search`, `sort` and `order` |
| Forms | `POST /api/forms` | Create a draft |
| Forms | `GET`, `PATCH`, `DELETE /api/forms/{id}` | Read, update or delete a form |
| Forms | `POST /api/forms/{id}/duplicate` | Copy a form as a draft |
| Forms | `POST /api/forms/{id}/publish`, `POST /api/forms/{id}/unpublish` | Create or clear the published snapshot |
| Questions | `POST /api/forms/{id}/questions` | Add a question |
| Questions | `PATCH`, `DELETE /api/forms/{id}/questions/{qid}` | Edit or soft-delete a question |
| Questions | `PUT /api/forms/{id}/questions/reorder` | Save drag-and-drop order |
| Public | `GET /api/public/forms/{slug}` | Fetch the published form |
| Public | `POST /api/public/forms/{slug}/view` | Count a view |
| Public | `POST /api/public/forms/{slug}/responses` | Start a response on the first answer |
| Public | `PATCH /api/public/responses/{id}/answers` | Save partial answers (`409` once submitted) |
| Public | `POST /api/public/responses/{id}/submit` | Validate and submit (`409` on a repeat) |
| Public | `POST /api/public/forms/{slug}/upload` | Upload a file for a file-upload question |
| Results | `GET /api/forms/{id}/results/summary` | KPIs, funnel and per-question statistics |
| Results | `GET /api/forms/{id}/results/responses` | Paginated, searchable responses |
| Results | `GET /api/forms/{id}/results/responses/{rid}` | One response in full |
| Results | `GET /api/forms/{id}/results/export.csv` | CSV export |
| Results | `GET /api/forms/{id}/results/files/{file_id}` | Download an uploaded file (owner only) |

Public write routes are rate limited per client and answer `429` with a `Retry-After` header. Upload bodies above 26 MB are rejected with `413` while streaming.

## Getting started

### Prerequisites

- Node.js 20 or newer
- Python 3.11 or newer

### 1. Backend

```bash
cd backend
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# Windows Command Prompt
# .venv\Scripts\activate
# macOS or Linux
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

On first start the backend creates the tables and seeds the demo creator, two published forms with responses, and one draft. API docs: http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 and choose **Continue as demo account**.

### Environment variables

Both apps run with defaults for local development. Copy `.env.example` files only if you want to change something.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `sqlite:///./typeform.db` | Database location |
| `UPLOAD_DIR` | `./uploads` | Where uploaded files are stored |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated allowed frontend origins |
| `APP_ENV` | `development` | Environment name |
| `JWT_SECRET` | development value | **Set a long random value in production** |
| `JWT_EXPIRE_MINUTES` | `10080` | Token lifetime (seven days) |
| `SEED_ON_START` | `true` | Create demo data when the database is empty |
| `PUBLIC_RATE_LIMIT_PER_MINUTE` | `120` | Public write requests per client per minute; `0` disables |
| `TRUST_PROXY_HEADERS` | `false` | Set `true` only behind a proxy that appends the client IP, such as Render |
| `NEXT_PUBLIC_API_URL` (frontend) | `http://localhost:8000/api` | Backend base URL |

## Testing

```bash
# Backend: 26 tests
cd backend
pytest -q

# Frontend: typecheck, lint, 29 tests, production build
cd frontend
npm run typecheck
npm run lint
npm test
npm run build
```

- **Backend:** form CRUD and publishing, every question type from creation to CSV, authorization and data isolation, validation, file-upload hardening, duplicate-submission prevention, close dates and response limits, account endpoints, and rate limiting.
- **Frontend:** branching and progress logic, keyboard and file rules, and the respondent flow rendered with a mocked API, including back navigation, skipped required questions and preview mode.

## Deployment

The app is deployed as two services: the **backend on Render** and the **frontend on Vercel**.

### Backend on Render

1. In Render, choose **New, Web Service** and connect the repository.
2. Set **Root Directory** to `backend`.
3. **Build command:** `pip install -r requirements.txt`
4. **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. **Health check path:** `/api/health`
6. Add these environment variables:

| Variable | Value |
| --- | --- |
| `APP_ENV` | `production` |
| `DATABASE_URL` | `sqlite:////tmp/typeform.db` |
| `UPLOAD_DIR` | `/tmp/uploads` |
| `JWT_SECRET` | a long random string |
| `JWT_EXPIRE_MINUTES` | `10080` |
| `SEED_ON_START` | `true` |
| `TRUST_PROXY_HEADERS` | `true` |
| `PUBLIC_RATE_LIMIT_PER_MINUTE` | `120` |
| `CORS_ORIGINS` | the exact Vercel URL, with no trailing slash |

A [`render.yaml`](./render.yaml) with these settings is included for Render Blueprints.

> **Storage.** The free plan has no persistent disk, so `/tmp` is cleared whenever the service restarts or redeploys. For permanent data, use a paid instance with a disk and set `DATABASE_URL=sqlite:////var/data/typeform.db` and `UPLOAD_DIR=/var/data/uploads`.

### Frontend on Vercel

1. In Vercel, import the repository.
2. Set **Root Directory** to `frontend`. Vercel may offer a multi-service setup because the repository has two apps; choose the standalone `frontend` project instead.
3. Add `NEXT_PUBLIC_API_URL` set to `https://<your-service>.onrender.com/api`.
4. Deploy, then copy the Vercel URL into Render's `CORS_ORIGINS` and let Render redeploy.

`NEXT_PUBLIC_API_URL` is baked in at build time, so redeploy the frontend if you change it.

## Design decisions

- **Publish snapshots.** Respondents are always served, and validated against, the frozen snapshot. Creators can keep editing a draft without breaking a live form.
- **The server is the source of truth.** Every answer is re-validated on the server, the branching path is traced again, and close dates, response limits and submission locks are enforced there. The client checks exist for speed and feedback.
- **Lazy response sessions.** A response is created when the first answer is saved, so views and starts are tracked separately. This is what makes the completion rate and drop-off chart possible.
- **Soft deletes.** Removing a question hides it from the builder but keeps past answers readable in results and CSV.
- **Layered backend.** Routers stay thin, services own the rules, and tests exercise the API end to end.
- **Shared rules between client and preview.** One module drives keyboard and file behaviour for both the public form and the builder preview.
- **Abuse protection without extra services.** A per-client, in-memory sliding-window limiter guards public writes, and uploads are size-capped while streaming.

## Assumptions and limitations

- A single demo creator is seeded on first start. Email and password sign-up also works, and each account sees only its own forms.
- Google and Microsoft sign-in buttons are visible but show a "not available" message.
- Integrations, webhooks, team sharing and invites, payment questions and the workspace Contacts, Automations and Pages tabs are placeholders.
- The Free plan shows a limit of 35 responses a month (`FREE_PLAN_RESPONSE_LIMIT` in the backend and `monthlyLimit` in `frontend/src/lib/constants.ts`). It is shown for information and is not enforced. Per-form response limits and close dates are enforced.
- The rate limiter keeps its counters in memory for one process. That suits a single instance but is not shared across several.
- The sign-in token is stored in `localStorage`. An httpOnly cookie would be stronger against script injection.
- The pricing page is a visual preview with no checkout.
- The look and feel follows Typeform closely but is not pixel-identical.

## Future improvements

- Move from SQLite to PostgreSQL with persistent file storage, so data survives restarts and redeploys.
- Replace the `localStorage` token with an httpOnly cookie, and add real Google and Microsoft sign-in.
- Share rate-limit counters across instances with Redis.
- Enforce plan limits and add team sharing, webhooks and integrations.
- Add end-to-end browser tests for the builder and the respondent flow.

---

Built by [Aashna Tyagi](https://github.com/AashnaTyagi). Student assignment project, not affiliated with Typeform.