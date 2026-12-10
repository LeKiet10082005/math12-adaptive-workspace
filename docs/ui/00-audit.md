# Phase 0 — Repository and UX audit

**Date:** 2026-12-10  
**Branch:** `feat/ui-full-overhaul`  
**Scope:** Read-only survey before the design and implementation phases. No application code was changed during this phase.

## Product and repository snapshot

EdtechMath12 is a Vietnamese Grade 12 mathematics learning workspace. Its active course taxonomy is served as a `Courses → Chapters → Topics → Documents` tree. The seven course IDs are `K`, `I`, `E`, `T`, `P2`, `P3`, and `DE_SO`. `App.jsx` filters names containing “số phức” from that API tree. The catalog is database-backed; the client should not assume that every course has six chapters or that a particular deadline exists.

The frontend is React 18 with JavaScript/JSX, Vite 5, Tailwind CSS 3, Axios, and custom CSS. It uses a small hand-written History API router in `frontend/src/App.jsx`; there is no React Router. The current route families are `/`, `/progress`, `/class`, `/course/:id`, `/chapter/:course/:chapter`, and `/topic/:topic[/course/chapter]`. The `courses` alias redirects to the home route. Login state is restored through `GET /auth/me`; the bearer token is kept in `localStorage`. The API client is centralized in `frontend/src/api/client.js` and defaults to `http://localhost:5000/api`.

There are no frontend lint, typecheck, component-test, or end-to-end-test scripts in `frontend/package.json`. The existing frontend verification command is `npm run build`. Backend tests use Node's built-in test runner (`node --test`), but API tests requiring SQL Server need a database environment.

## Current screen and state inventory

| Area | Current implementation and data source | Local state / behavior |
| --- | --- | --- |
| Shared navigation | `TopNavbar.jsx` renders brand, route tabs, topic search and user identity; course tree comes from `GET /courses/tree`. | Search/menu open state lives in the component. No persistent course tree sidebar, notification center, role switch, or keyboard shortcut is present. |
| Course catalog | `CourseHubPage.jsx`, `CourseDetailPage.jsx`, and `ChapterTopicsPage.jsx` render the course hierarchy. | Route is encoded in the URL; list filtering is primarily by selecting a course/chapter. Chapter names are not guaranteed globally unique. |
| Student dashboard | `StudentDashboard.jsx` receives the course tree and `GET /student/progress`; it derives view/submission counts, a highest-score average and a score chart. | Progress is loaded in `App.jsx`. The score series is built from per-topic progress and sorted by `LastAccessed`, not from a time-series submission history. |
| Teacher dashboard | `TeacherDashboard.jsx` calls `GET /admin/class-groups` and `GET /admin/analytics?topicId&classGroupId`. Rows contain student, group, views, latest access, submission flag, completion and score. | Filters are held locally. The group choices are backend-driven; the table is currently read-only and has no sort, pagination, CSV export, student-detail view, or item-level answer data. |
| Learning workspace | `StudentWorkspace.jsx` calls `GET /topics/:id/documents`, then composes `PdfSplitViewer.jsx` and `AnswerSheet.jsx`. | Selected PDF and retry state are local. The current desktop grid is 7/12 PDF and 5/12 answer sheet. On mobile it stacks the panels. |
| Answer sheet | `AnswerSheet.jsx` renders the three answer forms from the backend's `sheet` shape. | Drafts are debounced into `localStorage`, keyed by student and topic. Empty submission is disabled; submit result is shown after `POST /homework/submit`. The backend controls scoring and answer-file release. |
| Login | `Login.jsx` calls the existing auth endpoint and passes the authenticated user into the app. | Form state is local; `api/client.js` handles bearer tokens and generic API errors. |

## Integration contract to preserve

- Existing endpoints and payloads: `/auth/login`, `/auth/me`, `/courses/tree`, `/topics/:id/documents`, `/homework/submit`, `/student/progress`, `/student/submissions`, `/admin/class-groups`, and `/admin/analytics`.
- `GET /topics/:id/documents` returns document metadata and the three answer-ID lists. The backend omits answer `FileURL`s until the submission flag is true. The UI may display lock state but must not infer or bypass authorization.
- The answer payload remains `{ topicId, answers: { part1, part2, part3 } }`. `POST /homework/submit` saves a submission and updates `StudentProgress`; `ScorePercent` is score while `CompletionPercent` is answered coverage. UI work must not recalculate grading or change these semantics.
- Drafts remain device-local and scoped to student and topic. Do not clear them on a failed request. A successful submission refreshes topic documents and progress.
- Static PDF paths are resolved through the current PDF URL helper and `/static`; keep that route behavior intact.

## UX and technical debt observed

1. **A single per-topic score can look like a trend.** `StudentDashboard.jsx` draws a line chart from one score record per submitted topic; a single point is centered and connected as if it were a trend. The endpoint supplies progress aggregates, not a longitudinal time series. The dashboard should name the metric accurately, show its sample size, and use an empty/insufficient-data state for fewer than three comparable points.
2. **Course/chapter labels can be ambiguous.** Chapter names such as “Chương 1” recur under different strands. Context should include the course/strand ID and breadcrumbs rather than treating chapter names as globally unique.
3. **Navigation context is not shared consistently.** Breadcrumbs are present in some pages, but there is no single shell/sidebar that communicates current course, chapter and topic across the workspace.
4. **Some controls and secondary text are visually small.** Existing CSS includes 10–12px text for labels, table details and supporting copy. Long study sessions need a readable minimum size, clear focus feedback and adequately sized touch targets.
5. **Empty space does not always lead to an action.** Empty progress, missing PDFs and unconfigured answer sheets need distinct recovery actions (choose a course, retry, or download/open an available worksheet) instead of a blank metric or generic message.
6. **The teacher table is hard to use on a narrow viewport.** It switches to labeled rows on mobile, but there is no search, sorting, pagination, export, or student detail drill-down; large data sets remain hard to scan.
7. **Analytics can imply broader evidence than the API provides.** Admin analytics is scoped to one selected topic and reports aggregate student progress. It does not return item-level answers, homework deadlines, or a full submission timeline. Do not display fabricated deadlines or answer heatmaps.
8. **Loading/error states differ by page.** Workspace has dedicated loading and retry states; other API-backed screens need consistent explicit loading, error and empty treatments.
9. **Requirements and current seeded groups conflict.** The project brief mentions teacher examples for `VIP 12` / `PRO 12`, while the current database/seed flow and demo accounts use `ADMIN` and `TOÁN 12`. Keep class filters driven by `/admin/class-groups`; do not hardcode either example in navigation or analytics.
10. **Testing coverage is uneven.** Frontend build is available, but there is no frontend test runner or accessibility audit dependency. User-facing outcomes should receive focused tests/checks; adding a new test stack requires a small dependency/maintenance decision.

## Phase 1–5 design constraints

- Keep the existing JavaScript/JSX and Tailwind stack, routes, API client and response shapes.
- Keep the 7-strand hierarchy data-driven. Display strand IDs alongside repeated chapter labels. Do not hardcode curriculum content or assessment deadlines that the API does not supply.
- Treat the learning workspace as a focused two-panel task: document selection/PDF on one side, three-part answer and submit flow on the other. Mobile needs a clear way to switch between “Đề” and “Phiếu trả lời”.
- Use backend-provided class groups and analytics fields. No UI-only feature should imply an API capability that is absent.
- Use shared visual tokens and reusable interaction states, and keep visible text in Vietnamese.

## Reference notes from the supplied course material

These are design references, not additional product instructions. Requirements should be measurable and validated (04-RequirementsEngineering.pdf, pp. 2, 41, 58); system interaction and state changes are suited to sequence/state models (05-SystemModeling.pdf, p. 7); the architecture can be documented through the 4+1 views (06-ArchitecturalDesign.pdf, p. 18); consistency, predictable behavior and useful recovery feedback are core UI principles (08-UIDesign.pdf, pp. 9–11); testing should distinguish unit, component and system coverage (09-SoftwareTesting.pdf, p. 16). The risk register should be revisited as phases evolve (10-ProjectManagement.pdf, p. 33).

## Open questions

No blocking product question is needed to establish the design direction. The VIP/PRO scenario is documented as a requirement-to-data mismatch; the interface will remain data-driven so it works for the groups the backend returns.
