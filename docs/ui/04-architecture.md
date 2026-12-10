# Phase 1 — Frontend architecture and decisions

## Current baseline

The application is a single React application in JavaScript/JSX. `App.jsx` coordinates authentication restoration, course tree and student progress requests, route parsing, and page selection. Pages call the shared Axios API client and own local component state. `AnswerSheet.jsx` is a stateful form with localStorage draft persistence; the backend owns grading and release authorization. This is a small application and does not need a new framework or state-management dependency.

## Target structure

Use feature-oriented folders around existing responsibilities, with a light layered boundary. Keep the current public API module and routes stable while moving/adding pieces incrementally.

```text
frontend/src/
  app/                 # route parsing, auth session, shared shell
  features/
    catalog/           # course tree navigation, search, course/chapter/topic views
    student/           # dashboard, workspace, answer sheet, submission history
    teacher/            # analytics filters, table, export
    auth/               # login and session UI
  components/           # small cross-feature UI primitives
  api/                  # existing Axios instance and endpoint methods
  i18n/                 # Vietnamese labels and repeated status/action strings
  styles/               # tokens and global interaction styles
```

This is the intended responsibility map; avoid moving all existing files in one pass. A component should move only when it simplifies ownership or testability.

### Layer responsibilities

| Layer | Responsibility | Example in this product |
| --- | --- | --- |
| Presentation | Render accessible screen, forms, loading/error/empty states. | Topic cards, KPI card, answer section, teacher table. |
| Application | Coordinate navigation, request lifecycle, selected filters, submit refresh. | `StudentWorkspace` topic loading; dashboard filter state. |
| Domain | Pure display rules that do not perform I/O. | Coverage labels, topic context, client-side table filtering, CSV escaping. Grading remains backend-only. |
| Data access | HTTP requests, auth header, response/error mapping. | `frontend/src/api/client.js`; keep endpoint paths and payloads stable. |

The existing Express API remains the server-side controller layer: routes/middleware provide access control; controllers coordinate database work; services hold grading. The browser should not duplicate server rules.

## MVC equivalent

- **Model:** API payloads and backend persistence (`Courses`, `Chapters`, `Topics`, `Documents`, `StudentProgress`, `HomeworkSubmissions`). The UI may derive view models but cannot mutate the server model directly.
- **View:** React pages and reusable components.
- **Controller:** page-level hooks/event handlers that coordinate API calls, route changes, local draft, and rendering state.

This is a conceptual mapping, not a proposal to add a frontend MVC framework.

## 4+1 views

| View | EdtechMath12 mapping |
| --- | --- |
| Logical | Catalog tree; student progress/submissions; teacher analytics; three-part answer model; four document types. |
| Process | Browser request lifecycle; answer draft debounce; submit transaction at the API; post-submit document refresh. |
| Development | Vite/React source grouped by application, auth, catalog, student, teacher, shared UI, data access and styles. |
| Physical | Student/teacher browser → Vite development or static production bundle → Express API on localhost:5000 → SQL Server `EdtechMath12` and backend `/static` files. |
| Scenarios (+1) | Login, find a topic, submit an answer sheet, refresh answer authorization, and filter class analytics. |

## Small ADRs

### ADR-UI-01 — Keep JavaScript, existing router and APIs

- **Decision:** Implement UI improvements in JavaScript/JSX, continue using the History API route handling, and keep the existing Axios endpoints/payloads.
- **Reason:** The repository is JavaScript, routes and API contracts already support the product flows, and replacing them would increase regression risk without solving the identified UX issues.
- **Tradeoff:** Navigation and runtime data contracts remain less statically checked; keep route tests and focused validation around route parsing and pure helpers.

### ADR-UI-02 — Prefer client-side analytics utilities over new API capability

- **Decision:** Search, sort, paginate and export the returned admin rows in the browser. Render answer heatmaps/deadlines only if an existing API later supplies those data.
- **Reason:** Current analytics is topic-scoped and has no answer-item or due-date fields.
- **Tradeoff:** Browser only processes the server-returned result; this is not server pagination and does not remove API result-size limits.

### ADR-UI-03 — Use accessible HTML/CSS primitives before a component dependency

- **Decision:** Build cards, tabs, dialog confirmation and responsive table states from project-native React/CSS, adding a dependency only when an identified gap justifies it.
- **Reason:** The UI has a small component surface and adding a large framework would increase bundle and maintenance cost.
- **Tradeoff:** Keyboard, focus, semantics and state styling are the project's responsibility and must be verified.

### ADR-UI-04 — Bundle Vietnamese Be Vietnam Pro subset

- **Decision:** Keep the Be Vietnam Pro Vietnamese font subsets in the frontend bundle and load only 400/500/600/700/800 weights.
- **Reason:** The UI is Vietnamese-first and web-safe fallbacks can misrender diacritics or change line metrics.
- **Tradeoff:** Several small font files add bundle weight, but the glyph coverage and local rendering are more predictable.

The 4+1 view framing follows the architectural views described in 06-ArchitecturalDesign.pdf, p. 18. The small, stable interfaces reflect the course material's layered-architecture tradeoffs (pp. 15, 28).
