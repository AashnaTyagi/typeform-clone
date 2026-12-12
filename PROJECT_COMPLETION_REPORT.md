# TypeForm — Project Completion Report

_Report date: 12 December 2026. Describes the code as it stands after Task 3 and the follow-up round: progress bar, preview parity, frontend tests, accessibility, abuse protection and the credit footer. Every result below was run and observed on the development machine (Windows 11, Node 22.14, Python venv). Nothing is projected. **Browser testing by the project owner is still required** for the items listed in §4.6._

---

## 1. Project Overview

| | |
|---|---|
| **Project** | TypeForm — a Typeform-style conversational form builder (student assignment, not affiliated with Typeform) |
| **Purpose** | Creators build forms with a drag-and-drop builder, publish them at a public link, collect responses through a one-question-at-a-time flow, and analyse results |
| **Frontend** | Next.js 15 (App Router), TypeScript, Tailwind CSS, framer-motion, @dnd-kit, lucide-react |
| **Backend** | Python, FastAPI, SQLAlchemy 2, Pydantic v2, PyJWT, bcrypt |
| **Database** | SQLite with `PRAGMA foreign_keys=ON` |
| **Tests** | Backend: pytest + FastAPI TestClient. Frontend: Vitest + jsdom + React Testing Library (dev dependencies only). |

### Architecture

```
frontend/ (Next.js)                          backend/ (FastAPI)
  app/             pages (routes)              routers/   thin HTTP layer (+ public rate limiting)
  components/      builder, respondent,        services/  business rules, validation, logic jumps,
                   results, dashboard, ui                 uploads, analytics, rate_limit
  lib/api.ts       typed fetch client ──────▶ schemas/   Pydantic contracts
  lib/logic.ts     branching path + progress   models/    SQLAlchemy ORM (8 tables)
  lib/respondent.ts shared respondent rules    database.py additive SQLite migrations
```

- **Publish snapshot:** publishing freezes the form into `forms.published_snapshot`. Respondents always see, and are validated against, that snapshot, so draft edits never change a live form until it is republished.
- **Server is the source of truth:** the server re-validates every answer, re-traces the branching path, enforces close dates and response limits, and locks submissions.
- **One set of respondent rules:** `lib/logic.ts` (path tracing and progress) mirrors the server's `services/logic.py`. `lib/respondent.ts` (keyboard shortcuts, file checks, "is this the last step", list reordering) is used by both the public `RespondentFlow` and the builder preview, so the two cannot drift apart.

---

## 2. Original Assignment Requirements

Source: `docs/Assignment.md`, plus the extra areas requested for this audit and `HANDOFF.md`.

**Status meanings**
- **COMPLETE:** implemented and verified by an automated test, or by the user's own browser check recorded in `HANDOFF.md`.
- **PARTIALLY COMPLETE:** works, but part of the requirement is missing.
- **NOT IMPLEMENTED:** missing.
- **NOT VERIFIED:** the code exists but has not been exercised.

Rows marked **¹** are COMPLETE at the logic level (automated tests) but their changed UI has **not been clicked through in a browser**; see §4.6.

### 2.1 Core features (must have)

| # | Requirement | Status | Evidence | Remaining gap |
|---|---|---|---|---|
| 1 | Create a form with a title and an ordered list of questions | COMPLETE | `POST /api/forms`; `test_every_question_type_round_trips_to_results_and_csv` | — |
| 2 | Add, edit and delete questions | COMPLETE | `question_service.py`; tests in `test_api.py` and `test_workflows.py` | — |
| 3 | Reorder questions with drag and drop | COMPLETE | @dnd-kit in `PagesSidebar.tsx`; `PUT /questions/reorder` checks the full ID set and logic-jump direction; reorder persistence asserted; builder checked by the user (HANDOFF) | — |
| 4 | Question types: short/long text, multiple choice, dropdown, email, number, yes/no, rating | COMPLETE | All 8, plus file upload, go create → publish → answer → summary/detail/CSV in one backend test | — |
| 5 | Per-question settings: required toggle and description | COMPLETE | `required` is enforced server-side on the visited path; client required checks are tested in `RespondentFlow.test.tsx` | — |
| 6 | Live preview of the form | COMPLETE¹ | `BuilderPreviewModal.tsx` now uses the shared respondent rules: path-based progress, free navigation, A–Z/Y/N/1–9 and Enter/↑/↓ shortcuts, auto-advance, the "Submit" label on logic endings, client file checks, and whole-path validation on finish. It makes no API calls. | It is still a separate renderer (kept to preserve its layout), so visual details can differ from `/to/[slug]`. Its new behaviour has not been browser-checked. |
| 7 | Forms list with status and response count | COMPLETE | `GET /api/forms`; response count asserted | — |
| 8 | Create, rename, duplicate and delete forms | COMPLETE | `test_form_crud_duplicate_publish_unpublish_and_delete_with_responses` | — |
| 9 | Publish/unpublish with a shareable link | COMPLETE | Stable slug across republishing; unpublish blocks new and in-progress responses (tested); the share page copies `origin/to/{slug}` | — |
| 10 | Form definitions persist | COMPLETE | SQLite; live smoke test against a copy of the real DB (§4.5) | — |
| 11 | One question at a time, full screen, transitions | COMPLETE | framer-motion `AnimatePresence`; checked by the user (HANDOFF) | — |
| 12 | Keyboard navigation and progress indicator | COMPLETE | Progress follows the traced branching path: it re-plans after back navigation or a changed answer, and skipped questions are removed from the total. Tested in `logic.test.ts` and `RespondentFlow.test.tsx` (25 % → 67 % → 50 % scenarios). Shortcuts are tested. | — |
| 13 | Client and server validation | COMPLETE | `question-registry.ts`; `validation.py`; settings validation; tests on both sides | — |
| 14 | Submit stores the response and shows a thank-you screen | COMPLETE | Backend tests; component tests reach the thank-you screen | — |
| 15 | No login needed to fill a published form | COMPLETE | `anon_client` tests | — |
| 16 | Per-form responses table | COMPLETE | `GET /results/responses` (paginated, searchable) | — |
| 17 | View one response in full | COMPLETE | Display values asserted for every type | — |
| 18 | Summary stats per question | COMPLETE | Choice, yes/no, rating and number stats asserted | — |
| 19 | Responses persist | COMPLETE | SQLite; smoke test | — |
| 20 | Looks and feels like Typeform | PARTIALLY COMPLETE | Builder, workspace, respondent and results follow Typeform's layout and were checked by the user | The pricing page is intentionally not an exact match (HANDOFF decision); no pixel comparison done |
| 21 | Forms, modals, inline editing, toasts | COMPLETE | `Modal`, `ToastProvider`, inline title editing | — |
| 22 | Settings for theme and thank-you screen | COMPLETE | Fully implemented rather than placeholders | — |

### 2.2 Bonus features

| # | Requirement | Status | Evidence | Remaining gap |
|---|---|---|---|---|
| 23 | Logic jumps / branching | COMPLETE | Server re-traces the path (backend test). Client: the stale auto-advance bug and the stale-path bug are fixed and covered by component tests, with a mutation check (§4.2). | Browser click-through still recommended |
| 24 | Custom themes | COMPLETE | Persisted in the form and its snapshot (tested) | — |
| 25 | CSV export | COMPLETE | Formula-safe; rows and columns asserted | — |
| 26 | Partial responses / completion rate | COMPLETE | Starts, submissions, drop-off (tested) | — |
| 27 | File upload question | COMPLETE | Type, size and empty checks; owner-only download; metadata taken from the server; streaming body cap (tested) | — |
| 28 | Dark mode | COMPLETE | Creator and marketing pages; manually tested by the user (Task 1) | — |

### 2.3 Notes and deliverables

| # | Requirement | Status | Evidence | Remaining gap |
|---|---|---|---|---|
| 29 | Seeded sample data | COMPLETE | 2 published forms (8 types, 16 and 17 responses) plus a draft; seeding runs once | — |
| 30 | Own database schema | COMPLETE | 8 tables with FKs, soft deletes and a snapshot | — |
| 31 | README with setup, architecture, schema, API, assumptions | COMPLETE | Updated: schema, API, test commands, rate-limit settings | The live URL still has to be added |
| 32 | Public GitHub repo with `frontend/` and `backend/` | NOT VERIFIED | Remote exists per HANDOFF | Public visibility not checked; latest work not committed or pushed |
| 33 | Hosted working demo | NOT IMPLEMENTED | `render.yaml` and deploy steps exist | Not deployed |

### 2.4 Extra audit areas

| # | Requirement | Status | Evidence | Remaining gap |
|---|---|---|---|---|
| 34 | Authentication and authorization | COMPLETE | bcrypt + JWT; 401/403 tested | — |
| 35 | User data isolation | COMPLETE | 403 on another user's form, results, CSV, files, publish and delete (tested) | — |
| 36 | Organization workspace | COMPLETE¹ | `/api/account/*` (5 tests); `/organization` page; help modal | Page not browser-checked |
| 37 | Marketing pages and dark mode | COMPLETE | Manually tested by the user | — |
| 38 | Responsive / mobile experience | NOT VERIFIED | Code review: responsive Tailwind classes throughout; the preview's phone frame now fits narrow screens (`max-w-full`) | No real-device or viewport testing |
| 39 | Loading, empty and error states | NOT VERIFIED | Code review: skeletons, session checks, unavailable-form card, empty search, toasts; a 429 surfaces as an inline error on submit | Not exercised in a browser |
| 40 | Security and input validation | COMPLETE | Settings validation, file hardening, CSV escaping, `nosniff`, rate limiting (all tested) | See §7 |
| 41 | Deployment configuration and production readiness | PARTIALLY COMPLETE | `render.yaml` (disk, generated secret, health check, proxy/rate-limit env); build passes; `npm ci` works from the lockfile | Not deployed; CORS origin must be set |
| 42 | Branching with back navigation and validation | COMPLETE | Server test, plus component tests: skipped required question, back then changed answer, jump to ending with fresh answer | — |
| 43 | Duplicate submission prevention | COMPLETE | 409 on a second submit (tested) | — |
| 44 | Close date and maximum responses | COMPLETE | Tested | — |
| 45 | Preview creates no real responses or uploads | COMPLETE | Component test: `previewMode` makes zero API calls. `BuilderPreviewModal` imports no API client and keeps picked files local. | — |
| 46 | Choice options: add, edit, delete, reorder | COMPLETE¹ | `moveListItem` unit-tested (order, renumbering, edges, no mutation); `_sync_options` saves the order | The ▲/▼ buttons are not browser-checked |
| 47 | Public endpoints expose only what they need | COMPLETE | No owner ID or email in the public payload (tested) | — |
| 48 | HANDOFF Task 3: "Built by Aashna" credit beside the disclaimer | PARTIALLY COMPLETE | Added next to the unchanged disclaimer in the landing footer (also used by /pricing) and the /login and /signup footers | The workspace sidebar footer has no disclaimer to place it next to; placement awaits the owner's decision (§7) |
| 49 | Abuse protection on public endpoints | COMPLETE | Per-client sliding-window limit on view/start/save/submit/upload (429 + `Retry-After`); `X-Forwarded-For` trusted only when configured, using the last hop; upload bodies capped while streaming (413). 4 tests in `test_public_protection.py`. | In-memory, per process (§7) |
| 50 | Frontend automated tests | COMPLETE | 29 Vitest tests (§4.2) | No end-to-end browser tests |
| 51 | Accessibility | PARTIALLY COMPLETE | Fixed: Enter on focused navigation buttons no longer hijacked (tested); `aria-pressed` on choice, yes/no, rating and dropdown buttons (tested); labels on text inputs, dropdown search and progress bars; a key-event crash on non-element targets fixed (found by the tests) | No screen-reader or automated axe audit |
| 52 | Free-plan response limit | COMPLETE (decision) | Not required by the assignment. Enforcing it would block the seeded demo (33 responses against a limit of 10). Kept as information only, and the plan page now says so. | — |

---

## 3. Feature Implementation Report

### 3.1 Frontend
- **Workspace:** list, search, sort, create, rename, duplicate, delete, quota banner, insights, dark mode.
- **Builder:** three columns (drag-and-drop pages, inline-editing canvas, inspector for type, settings, choices with ▲/▼ reordering, theme and logic jumps). Autosave with a debounce, save-state indicator, error toasts.
- **Preview:** desktop/phone frames, now following the same rules as the live flow (see #6).
- **Share:** publish/unpublish, copy link, embed code, QR code, email and social share links.
- **Respondent:** welcome screen, animated one-question flow, progress along the branching path, keyboard shortcuts, partial saves, uploads, free navigation, closed-form handling, thank-you screen.
- **Results:** KPIs, per-question breakdowns, drop-off chart, responses table, detail modal, file downloads, CSV.
- **Organization:** rename workspace, members, plan usage (limit shown but not enforced), help modal.
- **Marketing:** landing, pricing, login and signup with a theme toggle, dark mode and the credit footer.

### 3.2 Backend
Thin routers over services: `form_service`, `question_service` (now with settings validation), `public_service` (server-side file metadata), `logic`, `upload_service`, `results_service`, `auth_service`, and the new `rate_limit`.

### 3.3 Database
8 tables with FKs, soft deletes and a frozen snapshot. Migrations only add columns. A copy of the real DB was migrated and served successfully (§4.5).

### 3.4 Changes in this round

| Area | Change |
|---|---|
| **Progress bar** | `computeProgressPercent` (in `lib/logic.ts`) measures position along the path traced from the current answers. It is used by both `RespondentFlow` and the preview. |
| **Preview parity** | New shared module `lib/respondent.ts`. The preview gains free navigation, keyboard shortcuts, auto-advance, whole-path validation on finish, file checks, the logic-aware "Submit" label and path progress. Its layout is unchanged. |
| **Submit label** | The real flow and the preview both show "Submit" when a logic jump ends the form, not only on the last question. |
| **Accessibility** | Native Enter on navigation and toolbar buttons (`data-keyboard-native`); `aria-pressed`; input and progress-bar labels; a safe key-target check. |
| **Mobile** | The preview's phone frame fits narrow screens. |
| **Abuse protection** | `services/rate_limit.py` (no new dependency); a streaming upload cap in `routers/public.py`; `TRUST_PROXY_HEADERS` and `PUBLIC_RATE_LIMIT_PER_MINUTE` settings, also set in `render.yaml`. |
| **Free-plan limit** | Kept as information only, with honest wording on the plan page. |
| **Credit footer** | `FOOTER_CREDIT` added next to the disclaimer (landing/pricing, login, signup). |
| **Frontend tests** | Vitest setup (`vitest.config.mts`, `scripts/run-vitest.mjs`, `npm test`) and 3 test files. |

Task 3 changes from the earlier round are preserved: branching submit fixes, settings validation, the publish guard for choice questions without options, server-side file metadata, `nosniff`, choice reordering, and the README update.

---

## 4. Testing Report

### 4.1 Backend automated tests — observed
`cd backend; .\.venv\Scripts\python -m pytest -q` → **26 passed, 16 warnings**.

The warnings are deprecation notices only (Starlette's `HTTP_422_UNPROCESSABLE_ENTITY` rename and the httpx test-client notice).

| Suite | Tests |
|---|---|
| `test_api.py` | 10 |
| `test_account.py` | 5 |
| `test_workflows.py` | 7 |
| `test_public_protection.py` (new) | 4: limiter window and recovery; per-client 429 on public writes while reads and creator routes stay open; `X-Forwarded-For` trusted only when configured (last hop); oversized upload body → 413 while a small one still succeeds |

### 4.2 Frontend automated tests — observed
`cd frontend; npm test` → **3 files, 29 passed**.

- **`src/lib/logic.test.ts`** (10): rule evaluation; path tracing (skips, endings, re-planning after a changed answer, leftover answers on an abandoned branch, empty form); path-based progress (skips, changed answers, welcome/thank-you, off-path fallback).
- **`src/lib/respondent.test.ts`** (9): shortcuts (single and multi choice, Y/N, rating including 0 = 10, ignored keys); file validation; `isFinalStep`; `moveListItem` for choice reordering.
- **`src/components/respondent/RespondentFlow.test.tsx`** (10, rendered with the API mocked):
  - required blocking
  - skipped required question on an untaken branch, checking the exact submit payload
  - fresh answer on an auto-advanced jump to the ending
  - back navigation plus a changed branching answer (progress 67 % → 50 %, newly required question enforced)
  - path progress
  - keyboard answering and Enter
  - Enter on a focused Previous button
  - free navigation deferring required checks to submit
  - `aria-pressed`
  - preview mode making no API calls

**Mutation check (observed).** I temporarily re-introduced the stale-answer bug and removed the Enter-on-button guard. Exactly the two matching tests failed. After restoring the fixes, all 29 passed.

**Tooling notes (observed)**
- Vitest 4.1.12 was installed with `--legacy-peer-deps`, because npm 10's resolver crashed (`edgesOut`) on Vitest's optional peers. A plain `npm install` and `npm ci --dry-run` both succeed from the resulting lockfile.
- Vitest 5 was tried first and dropped.
- On Windows, a lowercase drive letter in the working directory makes Vitest load its runner twice ("reading 'config'"). `npm test` goes through `scripts/run-vitest.mjs`, which normalises this. Verified from both `c:\…` and `C:\…`.

### 4.3 Type checking — observed
`npm run typecheck` (`tsc --noEmit`): no errors.

### 4.4 Lint and production build — observed
- `npm run lint`: `✔ No ESLint warnings or errors`.
- `npm run build`: `✓ Compiled successfully`, `✓ Generating static pages (9/9)`.

### 4.5 Additional integration checks — observed (earlier in Task 3, still valid)
`uvicorn` was run against a copy of `backend/typeform.db`:
- health and login OK
- the new `workspace_name` column migrated
- 4 forms intact (16 and 17 responses)
- public form 200; summary 18 starts / 16 submissions; CSV 200; usage 33/10

That run was before the rate-limit change. The rate limiter is covered by the automated tests in §4.1.

### 4.6 Browser checks the project owner must still do (not automated)
1. Respondent: a branching form. Answer, go back, change the branching answer, submit. Watch the progress bar shrink and grow. Also try a Yes/No that jumps to the ending.
2. Builder preview: the same form. Keyboard shortcuts, free navigation, a file pick with a wrong type, the "Submit" label on a logic ending, the Restart button.
3. Builder inspector: ▲/▼ on choices, then reload to confirm the order persisted.
4. Footer credit on the landing page, /pricing, /login and /signup, in light and dark mode.
5. A phone or narrow viewport for `/to/[slug]`, the workspace, and the preview's phone frame.
6. `/organization`: rename the workspace, members, and the plan text.
7. Keyboard-only and screen-reader spot check on the respondent flow.

---

## 5. Security and Data Integrity

- **Authentication:** bcrypt and expiring HS256 JWTs. `JWT_SECRET` comes from the environment and is generated by `render.yaml`.
- **Authorization:** every creator route checks `form.user_id`, returning 403 otherwise (tested). Question IDs are scoped by form.
- **Public access:** only published forms are served, and only their snapshot. No owner data in the payload (tested).
- **Validation:** Pydantic limits, per-type answer validation, settings validation, forward-only logic jumps, full-set reorder.
- **Files:**
  - extension, size and non-empty checks
  - sanitized names and path containment
  - owner-only download with `nosniff`
  - metadata taken from the DB
  - request body capped at 26 MB while streaming (413)
- **Abuse protection:**
  - 120 public writes per client per minute by default (configurable; `0` disables)
  - reads and creator routes are not limited
  - the client is identified by the socket address, or by the last `X-Forwarded-For` hop only when `TRUST_PROXY_HEADERS=true`, so clients cannot rotate a spoofed header to dodge the limit (tested)
- **Integrity:** FKs on, soft deletes, snapshot isolation, locked submissions, close/limit checks on every public write, formula-safe CSV, additive migrations.
- **Dependency audit (observed):** `npm audit --omit=dev` reports 2 issues (1 high, 1 moderate) in the PostCSS copy **bundled inside Next.js 15**. They predate this work, affect build-time CSS processing of the project's own stylesheets, and the only fix offered is a breaking upgrade to Next 16, which was not done. The test dev dependencies add no audit findings.

---

## 6. Deployment Readiness

| Area | State |
|---|---|
| **Backend** | `render.yaml`: `rootDir: backend`, uvicorn on `$PORT`, health check `/api/health`, 1 GB disk at `/var/data`. |
| **Frontend** | Vercel, root `frontend`. The build passes and `npm ci` works from the lockfile. Test dependencies are dev-only and not shipped. |
| **Environment variables** | `APP_ENV=production`, `JWT_SECRET` (generated), `DATABASE_URL=sqlite:////var/data/typeform.db`, `UPLOAD_DIR=/var/data/uploads`, `SEED_ON_START=true`, `TRUST_PROXY_HEADERS=true`, `PUBLIC_RATE_LIMIT_PER_MINUTE=120`, `CORS_ORIGINS` (manual). Frontend: `NEXT_PUBLIC_API_URL=https://<backend>.onrender.com/api`. |
| **CORS** | An exact allow-list from `CORS_ORIGINS`. |
| **Persistence** | SQLite and uploads live on the Render disk. That needs a paid instance; the free plan loses data on redeploy. |
| **Blockers** | 1. Not deployed. 2. `CORS_ORIGINS` has to be set to the Vercel URL. 3. The live URL must be added to the README. 4. Commit, push, and make the repo public. |

**The application is not deployed.** No live URL has been verified.

---

## 7. Known Limitations

1. **Not deployed.** No hosted demo yet, which is a required deliverable.
2. **Preview is a separate renderer.** Its behaviour now uses the shared respondent rules, but its markup is separate from `/to/[slug]`, so visual details can differ.
3. **Workspace sidebar credit is pending.** HANDOFF asks for "Built by Aashna" next to the disclaimer in the workspace sidebar footer, but that footer has no disclaimer. It is left for the owner to decide (add both the disclaimer and the credit there, or skip it) rather than guessing a placement.
4. **The rate limiter is in-memory and per process.** It resets on restart and is not shared across instances, which is fine for one Render instance. It does not stop distributed abuse from many IPs, and there is no CAPTCHA.
5. **Free-plan limit is information only, by decision.** Not enforced; usage is all-time, not monthly.
6. **Placeholders allowed by the assignment:** integrations and webhooks, team invites, question media, "Account settings" in the avatar menu, Google/Microsoft sign-in, payments.
7. **JWT in `localStorage`.** An httpOnly cookie would resist XSS better.
8. **Scalability.** Response listing and search load all of a form's responses into memory.
9. **No end-to-end browser tests.** The frontend tests use jsdom, and real-browser checks are manual (§4.6).
10. **Pre-existing audit findings in Next.js's bundled PostCSS** (§5).
11. **Deprecation warnings** from Starlette in the backend tests.
12. **Visual parity** with Typeform is not pixel-verified.

---

## 8. Final Assignment Completion Summary

Counted from the 52 rows in §2. Rows marked ¹ (#6, #36, #46) are counted as COMPLETE, because their logic is tested; they still need the browser checks in §4.6.

| Status | Count |
|---|---:|
| Requirements identified | 52 |
| COMPLETE | 44 |
| PARTIALLY COMPLETE | 4 (#20 visual similarity, #41 deployment readiness, #48 credit footer placement, #51 accessibility audit) |
| NOT IMPLEMENTED | 1 (#33 hosted demo) |
| NOT VERIFIED | 3 (#32 public repo, #38 responsive, #39 loading/empty/error states) |

---

## 9. Final Project Rating

| Category | Score / 10 | Reason |
|---|---:|---|
| Assignment compliance | 7.5 | Every must-have and bonus feature is implemented and tested. The hosted demo, a required deliverable, is still missing. |
| Frontend UI/UX | 7.5 | A Typeform-like builder and respondent flow, now with honest path progress and a preview that behaves like the live form. The latest UI changes are not browser-verified; no pixel parity. |
| Backend architecture | 8.5 | Clean layers, the snapshot model, server-authoritative branching, rate limiting without new dependencies. |
| Functionality | 8.5 | The full loop works for all 9 types. Branching, back navigation and progress are now consistent between client and server, with tests. |
| Database and persistence | 8.5 | Normalised schema, FKs, soft deletes that keep history, tested additive migrations. |
| Security | 8.0 | Ownership checks, validation, file hardening, rate limiting with proxy-aware IPs, upload body cap. Remaining: in-memory limiter, JWT in localStorage, Next's bundled PostCSS advisory. |
| Testing | 8.0 | 26 backend + 29 frontend tests, including component tests of the respondent flow that were mutation-checked. No end-to-end browser suite. |
| Code quality | 8.0 | Shared respondent rules removed duplicated logic between the preview and the live flow. `RespondentFlow.tsx` and `RightInspector.tsx` are still large. |
| Responsive design | 6.5 | Responsive classes throughout and one preview fix, but no device testing. |
| Deployment readiness | 4.5 | Config is complete, including proxy and rate-limit settings; the build and `npm ci` pass. Not deployed. |
| **Overall project rating** | **7.6** | Strong, well-tested core. Submission is held back mainly by the missing deployment and the outstanding browser checks. |

### Overall assessment

- **Ready for an SDE full-stack submission?** Not yet. The code is submission-quality, but the assignment requires a hosted demo and a public repo.
- **Strongest areas:**
  - Server-authoritative design: snapshot publishing, re-traced branching, locked submissions.
  - Data integrity.
  - Breadth: all bonus features.
  - Branching logic tested on both client and server.
- **Weakest areas:**
  - No deployment.
  - No real-browser or end-to-end tests.
  - Responsive and accessibility work verified only by code review and jsdom.
- **Before submitting, in order:**
  1. Do the browser checks in §4.6.
  2. Decide on the sidebar credit.
  3. Commit, push, and make the repo public.
  4. Deploy to Render and Vercel, set `CORS_ORIGINS`, and add the live URL to the README.
- **What stands out compared with an average submission:**
  - Server-side branching validation that never flags skipped questions.
  - Progress that follows the real path.
  - Owner-only, metadata-safe file handling.
  - Proxy-aware rate limiting with no extra service.
  - Mutation-checked component tests for the respondent flow.
