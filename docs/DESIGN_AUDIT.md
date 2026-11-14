# Design dossier audit

**Snapshot:** 2026-11-15
**Scope reviewed:** `README.md`, `docs/`, `database/`, `backend/src/`, `backend/tests/`, and `frontend/src/`. No frontend source was changed.

## 1. Audit of the design dossier before this update

| Artifact | Before audit | Result |
| --- | --- | --- |
| SRS | `docs/PROJECT_SPECIFICATION.md` existed with FR/NFR and score rules. | Present, but some accepted behaviors were not implemented; acceptance criteria and verification status needed to be explicit. |
| Use Case | No use-case diagram was present. | Missing; added as Mermaid in [UML models](./uml/README.md). |
| Class / ERD | `database/schema.sql` and a table summary in README existed, but there was no relationship diagram. | Missing in the initial audit; current ERD, including submission history, is now documented in [UML models](./uml/README.md). |
| Sequence | README contained a text-only submit/unlock sequence. | Partial; replaced/supplemented with Mermaid, including validation, persistence, and re-fetch. |
| State Diagram | No submission/unlock state model was present. | Missing; added in [UML models](./uml/README.md). |
| System Architecture | README and engineering baseline described a modular monolith and showed a small component flow. | Partial, without a complete code-aligned as-is view. A fuller diagram is now in [UML models](./uml/README.md). |
| UI/UX flow and wireframes | Components existed, but there was no screen map or user-flow/wireframe document. | Missing; added in [UI/UX overview](./UI_UX_OVERVIEW.md). |

## 2. What the code currently does

| Area | Observed implementation | Design implication / mismatch |
| --- | --- | --- |
| Authentication | `Login` calls `/auth/login`; `App` restores `/auth/me`; JWT is attached by the Axios client. | Role controls the dashboard tab. There is no registration or password-reset flow in the current UI. |
| Course catalog | `GET /courses/tree` returns active Courses → Chapters → Topics. Seed/migration now define seven peer root Courses; Documents are fetched after selecting a topic. | The UI tree is data-driven and three levels; the four-level taxonomy includes Documents outside the tree. E/T child Topics still need real Drive entries before they can be browsed as lessons/exams. |
| Learning workspace | `StudentWorkspace` lists documents, renders `PdfSplitViewer`, `UnlockBadge`, and `AnswerSheet`. | The desktop composition is a course-tree sidebar plus a content area whose PDF/answer panel is split again. |
| Grading/unlock | `/homework/submit` rejects empty/unmatched answers, grades the submission, inserts `HomeworkSubmissions`, and updates progress in one SQL transaction. | Unit tests cover rejection and repeated appends; SQL Server integration/rollback has not been run. |
| Completion metrics | Schema/API now separate `CompletionPercent` from `ScorePercent`; the latter retains the best score percentage. | Frontend has not been changed: `AnswerSheet` still displays `result.percent` as completion, and the dashboard does not display score percentage. |
| Student progress | `GET /student/progress` returns separate completion and score percentages. | No current frontend page calls this endpoint; the student sees only the latest grading result in `AnswerSheet`. |
| Teacher dashboard | `TeacherDashboard` filters by a typed Topic ID and hard-coded class-group IDs, displays submitted count and a table. | It is a basic table, not a charting/analytics dashboard. Class-group IDs depend on seed ordering. |
| Adaptive learning | No recommendation component, endpoint or recommendation model was found. | SRS target is a recommendation based on score and attempt history; the ranking rule remains to be designed. |
| Documents | The schema now accepts four MVP document types. PDFs are referenced by `FileURL`; no PDF-upload screen exists in the frontend. | File hosting/upload and admin content-management workflows are not represented by the current UI. |
| Telemetry | Loading topic documents increments `ViewCount`; submitting triggers a re-fetch of that endpoint. | A submission re-fetch also increments the view count, so `ViewCount` is not currently a pure PDF-open count. Define the event before relying on analytics. |

## 3. Architecture and implementation map

| Concern | Current files |
| --- | --- |
| App shell, session restoration, role tabs | `frontend/src/App.jsx`, `frontend/src/api/client.js` |
| Login | `frontend/src/pages/Login.jsx` |
| Course navigation and student workspace | `frontend/src/pages/StudentWorkspace.jsx`, `frontend/src/components/CourseTree.jsx` |
| PDF/document selection and answer form | `frontend/src/components/UnlockBadge.jsx`, `frontend/src/components/PdfSplitViewer.jsx`, `frontend/src/components/AnswerSheet.jsx` |
| Teacher dashboard | `frontend/src/pages/TeacherDashboard.jsx` |
| API bootstrap and database pool | `backend/src/server.js`, `backend/src/config/db.js` |
| Authentication and authorization | `backend/src/controllers/authController.js`, `backend/src/middleware/auth.js`, `backend/src/routes/` |
| Catalog, documents, homework, progress, analytics | `backend/src/controllers/`, `backend/src/routes/` |
| Grading rules | `backend/src/services/grading.js`, `backend/tests/grading.test.js` |
| Current relational model, migration and seed | `database/schema.sql`, `database/migrations/`, `database/seed_data.sql` |

The backend is one Express application with route → middleware → controller boundaries. Controllers issue SQL queries directly; grading is the main separated domain service. This is a small modular monolith, not a set of independently deployable services.

## 4. Deliverables added by this audit

- Mermaid use-case, current architecture, current ERD, target sequence, and submission-state diagrams: [UML models](./uml/README.md).
- User flow, ASCII wireframes, and existing-component mapping: [UI/UX overview](./UI_UX_OVERVIEW.md).
- Existing requirements and implementation gaps remain tracked in [SRS](./PROJECT_SPECIFICATION.md) and [Engineering baseline](./ENGINEERING_BASELINE.md).

These are design artifacts, not implementation claims. Submission history and separate completion metrics are implemented in database/backend code but still need SQL Server integration verification and frontend adoption. Adaptive recommendations remain unimplemented.
