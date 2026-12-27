# UI/UX overview

This document describes the current frontend layout in `frontend/src/`. The interface uses a deep navy course sidebar, a pale-gray canvas, rounded white cards, and blue action accents. Course, student-progress, and teacher-analytics content are loaded from the API; screen examples below describe layout, not fixture data.

## 1. User flow

```mermaid
flowchart TD
    start([Mở ứng dụng]) --> hasToken{Có token?}
    hasToken -- Không --> login[Đăng nhập]
    hasToken -- Có --> restore[GET /auth/me]
    restore -- Hợp lệ --> shell[App shell + Course sidebar]
    restore -- Hết hạn / lỗi --> login
    login --> authOK{Đăng nhập thành công?}
    authOK -- Không --> login
    authOK -- Có --> shell

    shell --> role{Vai trò}
    role -- Học sinh --> home[StudentDashboard]
    home --> progress[GET /student/progress]
    home --> browse[Chọn Course > Chapter > Topic]
    shell --> profile[Hồ sơ cá nhân]
    profile --> profileProgress[GET /student/progress]
    profile --> submissions[GET /student/submissions]
    role -- Giáo viên --> analytics[TeacherDashboard]
    analytics --> groupList[GET /admin/class-groups]
    analytics --> filter[Chọn chuyên đề + nhóm lớp]
    filter --> analyticsApi[GET /admin/analytics]

    browse --> documents[GET /topics/:id/documents]
    documents --> split[PDF tabs + AnswerSheet]
    split --> saveDraft[Tự lưu nháp trên thiết bị]
    split --> submit[POST /homework/submit]
    submit --> refresh[Tải lại trạng thái tài liệu]
    refresh --> unlock[Hiện đáp án nếu bài nộp hợp lệ]
```

The client uses the real API methods in `frontend/src/api/client.js`. The backend still decides whether answer-file URLs are returned. The frontend refreshes the topic after submission; local answer drafts are keyed by student and topic.

## 2. Application shell and course navigation

**Components:** `App.jsx`, `AppSidebar.jsx`, `CourseTree.jsx`.

The persistent left sidebar includes the dashboard link, an admin-only teacher dashboard link, a searchable Course → Chapter → Topic tree, and the signed-in user/logout control. The seven root Courses are sourced from `GET /courses/tree`, not duplicated as hard-coded course data:

- K — Kiến thức nền tảng
- I — Chuyên đề nâng cao
- E — Tổng ôn trọng điểm
- T — Luyện đề thực chiến
- P2 — Dự đoán Phần II: Đúng/Sai
- P3 — Dự đoán Phần III: Trả lời ngắn
- DE_SO — Chữa đề Trường - Sở

The K tree displays its six current curriculum chapters. Legacy items named “Số phức” are omitted from the visible course tree and chapter-progress summary. Empty branches remain visible as folders without invented lesson names. On narrow screens the sidebar moves above the content and the searchable tree remains available.

## 3. Student home

**Component:** `StudentDashboard.jsx`.

```text
┌──────────────────────┬──────────────────┐
│ Continue learning    │ Average score    │
├──────────┬───────────┴───────────────┬──┤
│ Viewed   │ Submitted                 │… │
├──────────────────────┬──────────────────┤
│ Progress across K's  │ Scores by topic  │
│ six chapters         │ (API progress)   │
├──────────────────────┴──────────────────┤
│ Mock-exam format + link to available T  │
└─────────────────────────────────────────┘
```

Progress metrics and score plots are derived from `GET /student/progress`; chapter completion is aggregated from real topics in Course K. The exam card shows the requested format: **22 câu · 90 phút (12 Trắc nghiệm - 4 Đúng/Sai - 6 Trả lời ngắn)**. Its action opens the first available topic in Course T (or DE_SO); when no exam topic exists, the action is disabled rather than linking to placeholder content.

## 4. Split-screen learning workspace

**Components:** `StudentWorkspace.jsx`, `PdfSplitViewer.jsx`, `AnswerSheet.jsx`.

Selecting a topic calls `GET /topics/:topicId/documents`. Desktop layout uses an approximately 60/40 split: PDF and document tabs on the left, answer sheet on the right. Small screens stack the panels.

| Document type | Tab | Behavior |
| --- | --- | --- |
| `nen_tang` | Đề Nền tảng | Selectable when returned by the API |
| `luyen_tap` | Đề Luyện tập | Selectable when returned by the API |
| `dap_an_nen_tang` | 🔒 Đáp án chép tay Nền tảng | Locked until an eligible submission |
| `dap_an_luyen_tap` | 🔒 Đáp án chép tay Luyện tập | Locked until an eligible submission |

Unavailable files are identified as missing; locked answers explain that homework submission is required. Tabs never construct or reveal a URL. `AnswerSheet` supports ABCD, four true/false statements, and short numeric answers, saves drafts locally, submits through `homeworkApi`, and displays score percentage separately from completion percentage. On successful submission it reloads the document state from the backend.

## 5. Teacher dashboard

**Components:** `TeacherDashboard.jsx` and the admin methods in `frontend/src/api/client.js`.

The topic dropdown is populated from the course tree. Class filters are loaded from the admin-only `GET /admin/class-groups` endpoint, with All plus the groups returned by the database. `GET /admin/analytics` supplies the class rows and KPIs:

- percentage of students with a recorded topic view;
- homework-submission rate;
- average best score percentage among submitters;
- total `ViewCount`, per-student submission status, and best score.

The class comparison chart is calculated from the filtered student rows; no chart fixture data is embedded in the frontend.

## 6. API and component map

| Screen / region | File | Responsibility |
| --- | --- | --- |
| Session restore, app shell and page routing | `frontend/src/App.jsx` | Auth, real course-tree fetch, role-specific pages. |
| Sidebar and search | `frontend/src/components/AppSidebar.jsx` | Main navigation, identity, logout and search UI. |
| Course tree | `frontend/src/components/CourseTree.jsx` | Seven API-backed roots and nested topic selection. |
| Student home | `frontend/src/pages/StudentDashboard.jsx` | Progress KPIs, six-chapter view, score chart, exam entry point. |
| Split-screen study | `frontend/src/pages/StudentWorkspace.jsx` | Topic loading and composing document/answer panels. |
| PDF viewer and document tabs | `frontend/src/components/PdfSplitViewer.jsx` | Four document types and backend-controlled lock states. |
| Answer sheet and draft | `frontend/src/components/AnswerSheet.jsx` | Three answer formats, local draft, grading feedback. |
| Teacher analytics | `frontend/src/pages/TeacherDashboard.jsx` | Topic/group filters, API-derived charts, KPIs and roster. |
| Student profile and submission history | `frontend/src/pages/ProfilePage.jsx` | Account summary, course progress, submission history, and account actions. |
| API client and endpoint methods | `frontend/src/api/client.js` | Axios session token and typed-by-convention endpoint groups, including student progress and submission history. |
| Theme and responsive layout | `frontend/src/index.css` | Navy sidebar, cards, charts, workspace, mobile behavior. |

Adaptive recommendations, PDF upload/content authoring, and submission-history browsing remain outside this UI increment.
