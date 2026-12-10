# Phase 1 — Product and quality requirements

## Scope and assumptions

This phase specifies the presentation and interaction upgrade for EdtechMath12. Existing API endpoints, request/response shapes, authentication, grading, draft persistence, submission history, answer-key authorization, and `/static` delivery are fixed interfaces. New screens may only use fields already supplied by these APIs. When data is unavailable, the UI must say so rather than infer it.

The active course tree is dynamic and includes the seven IDs `K`, `I`, `E`, `T`, `P2`, `P3`, `DE_SO`. The brief describes a current curriculum with six chapters; display that count only when the loaded `K` course actually supplies six chapters. Do not display Complex Numbers (already filtered in `App.jsx`). The teacher group examples `VIP 12` / `PRO 12` are scenario examples; class-group controls must use `GET /admin/class-groups` as their source of truth.

## User stories and acceptance criteria

| ID | User story | Acceptance criteria |
| --- | --- | --- |
| US-HS-01 | As a student, I want a clear next step when I sign in so I can resume learning quickly. | For an authenticated student, the home screen shows the latest unfinished/available topic when the course tree has content, identifies its strand and chapter, and opens it with one action. If no topic is available, show an explicit empty state and a catalog action. |
| US-HS-02 | As a student, I want to understand my progress without misleading statistics. | Show the source and sample size for each aggregate. Score chart shows a data-empty state with fewer than 3 comparable submitted topic scores; it does not draw a one- or two-point trend. Progress values are clamped to 0–100 and have text equivalents. |
| US-HS-03 | As a student, I want to read the PDF and enter answers without losing context. | On desktop (≥1280 px), document and answer panels are visible together with a resizable/collapsible divider. At 360/768 px, use explicit “Đề” and “Phiếu trả lời” selection with no horizontal page overflow. |
| US-HS-04 | As a student, I want to answer all three exam formats and recover from mistakes. | Part I has ABCD selection; Part II has four independently selectable Đ/S items; Part III accepts short text. Each choice can be cleared/changed; answers remain in the student/topic draft key after refresh. |
| US-HS-05 | As a student, I want to know what remains before submitting and what happens next. | Empty submission is blocked. Confirmation reports the unanswered count. Failed submission retains the draft and exposes retry guidance. Success shows score and completion as separate values, refreshes the topic and progress, and the answer documents unlock only when the API reports they are unlocked. |
| US-HS-06 | As a student, I want to find a strand, chapter or topic from any page. | Search can match topic ID/name and its course/chapter context. Results show strand and chapter. Search is keyboard accessible and `Ctrl+K` / `⌘K` focuses it without intercepting typing in a form field. |
| US-HS-07 | As a student, I want to see my past submissions and understand score context. | If the existing `/student/submissions` API is available, list its records using returned topic, score, percentage and time. Do not claim a chronological score trend from one aggregate per topic. Handle no history, loading, and API failure separately. |
| US-GV-01 | As a teacher, I want to see who viewed and submitted a selected topic. | The admin dashboard uses only group options returned by `/admin/class-groups` and rows returned by `/admin/analytics`. Selected topic/group is visible; viewer, submission and score KPIs state their denominator/sample. |
| US-GV-02 | As a teacher, I want to find a student in a large class list. | Provide text search and deterministic sorting/pagination on the returned rows in the client. Search and pagination do not alter API parameters or counts. CSV export includes only the current API result and selected filter context. |
| US-GV-03 | As a teacher, I want mobile-friendly student status without losing column labels. | On 360/768 px the table becomes readable labeled rows/cards or an accessible horizontal table; every value retains a visible or programmatic label and no page-level horizontal overflow occurs. |
| US-GV-04 | As a teacher, I want analytics to distinguish “no activity” from “not loaded”. | During load, show skeleton/status. On API failure, show a retry action. On an empty result, show a message scoped to the selected topic/group. Never display an empty-data zero as a measured average. |
| US-AD-01 | As an administrator, I want clear access boundaries. | Teacher analytics is shown only for `user.role === "admin"`; student route handling remains unchanged. The UI does not reveal answer URLs or answer keys beyond fields already returned by the backend. |

## Functional requirements

| ID | Requirement | Verification |
| --- | --- | --- |
| FR-01 | Shared shell supplies brand, role-aware navigation, course tree, breadcrumbs, global topic search, account identity and sign-out. | Route walkthrough for every existing route, keyboard and narrow viewport check. |
| FR-02 | Course list, chapter list and topic list retain the seven IDs and show parent context wherever chapter names can repeat. | Inspect all tree routes with duplicate chapter labels. |
| FR-03 | Student dashboard presents continue-learning, progress by strand/chapter where data exists, submission history, and action-oriented empty/loading/error states. | API fixtures for populated, empty and failed responses; no fabricated deadline. |
| FR-04 | Workspace preserves PDF selection, lock state, responsive document/answer panel, three answer formats, local draft, empty-submit guard, submit result and refresh behavior. | Integration scenario from topic open through successful and failed submission. |
| FR-05 | Teacher dashboard adds client-side search, sort, pagination and CSV export over the existing analytics response. | Verify row counts, keyboard operation, CSV quoting and filter changes; no API contract changes. |
| FR-06 | Status is conveyed with an icon or text label in addition to color. | Keyboard/screen-reader pass and grayscale spot check. |
| FR-07 | All user-facing strings introduced by this phase are Vietnamese and centralized by feature where repeated. | Search new components for duplicated literal status/action strings; review copy. |
| FR-08 | Existing routes and API method signatures remain unchanged. | Compare route list and `frontend/src/api/client.js` endpoint paths before/after. |

## Non-functional requirements and targets

These are release targets, not claims that have already been measured.

| ID | Target | Measurement / acceptance |
| --- | --- | --- |
| NFR-01 Accessibility | WCAG 2.2 AA contrast: 4.5:1 for normal text; 3:1 for large text and essential UI graphics. | Automated contrast audit plus manual focus, labels, errors, reduced motion and keyboard review. |
| NFR-02 Touch | Interactive targets are at least 44×44 CSS px where layout allows. | Inspect touch controls at 360 px viewport. |
| NFR-03 Responsive | Layout usable at 360, 768, 1280 and 1920 CSS px. | Browser viewport checklist; no page-level overflow; PDF and answer areas remain reachable. |
| NFR-04 Typography | Primary reading and form text is at least 14 px; metadata may be smaller only when still comfortably legible and nonessential. | Computed-style review and visual spot checks. |
| NFR-05 Performance | Lighthouse Performance ≥90 and LCP ≤2.5 s on a documented local production-build profile. | Capture Lighthouse version, device preset, network settings and result in `06-test-report.md`; do not claim this target based on Vite build alone. |
| NFR-06 Accessibility score | Lighthouse Accessibility ≥95, with no known critical keyboard trap or unlabeled form control. | Same documented production-build profile plus manual checks. |
| NFR-07 Task efficiency | Student can go from dashboard to a topic in ≤3 deliberate actions; from completed answers to submit result ≤3 actions, excluding answer entry. | Moderated/unmoderated usability checklist with action count. |
| NFR-08 Reduced motion | Essential behavior remains available with `prefers-reduced-motion: reduce`; transitions become minimal. | OS/browser preference check. |
| NFR-09 Integrity | UI redesign does not modify scoring, unlock authorization, persistence rules or SQL/API response semantics. | Diff review and end-to-end submission/unlock scenario against API. |

## Evidence and known limits

Current frontend has no test runner, Playwright, axe, or Lighthouse script. Phase 5 must distinguish executed checks from targets not measured and must not invent test outcomes. The course slides distinguish functional/non-functional requirements and scenario validation (04-RequirementsEngineering.pdf, pp. 2, 41, 58); accessibility and usability thresholds here are product acceptance targets supplied by the project brief.
