# Phase 1 — System interaction and state models

## System context

```mermaid
flowchart LR
  Student[Học sinh] --> UI[React learning workspace]
  Teacher[Giáo viên / Admin] --> UI
  UI -->|JSON API + bearer token| API[Express API :5000]
  API -->|SQL queries / transactions| DB[(SQL Server EdtechMath12)]
  UI -->|PDF iframe / direct file| Static[Backend /static]
  Static --> Files[(PDF files)]
```

The browser is the presentation client. Authorization, document URL release, score calculation and persisted progress remain backend responsibilities. The diagram abstracts existing components; it does not introduce new services.

## Use cases

```mermaid
flowchart LR
  HS[Học sinh]
  GV[Giáo viên / Admin]
  subgraph App[EdtechMath12]
    Login[Đăng nhập]
    Browse[Duyệt/tìm phân hệ, chương, chuyên đề]
    Read[Đọc PDF được phép]
    Draft[Tự lưu và sửa đáp án]
    Submit[Nộp và xem kết quả]
    Unlock[Mở tài liệu đáp án nếu được cấp quyền]
    History[Xem lịch sử nộp]
    Analytics[Lọc tiến độ lớp theo chuyên đề]
    Export[Xuất danh sách đang lọc]
  end
  HS --> Login
  HS --> Browse
  HS --> Read
  HS --> Draft
  HS --> Submit
  Submit -. backend authorization .-> Unlock
  HS --> History
  GV --> Login
  GV --> Browse
  GV --> Analytics
  Analytics --> Export
```

`Unlock` is an outcome of backend submission state, not a client-side authorization use case. The teacher analytics API is admin-protected.

## Sequence — submit homework and refresh unlock state

```mermaid
sequenceDiagram
  actor HS as Học sinh
  participant UI as AnswerSheet / StudentWorkspace
  participant API as Express API
  participant DB as SQL Server
  HS->>UI: Chọn Nộp bài
  UI->>UI: Kiểm tra có ít nhất một câu đã trả lời
  UI->>HS: Xác nhận số ý còn trống
  HS->>UI: Xác nhận nộp
  UI->>API: POST /homework/submit {topicId, answers}
  API->>DB: Đọc AnswerKeyJson, chấm và tính coverage
  API->>DB: Transaction: INSERT HomeworkSubmissions + MERGE StudentProgress
  alt transaction thành công
    DB-->>API: Commit, IsHomeworkSubmitted=1
    API-->>UI: 200 {unlocked, result}
    UI->>API: GET /topics/:id/documents
    API->>DB: Đọc trạng thái nộp và tài liệu
    DB-->>API: Documents có URL theo quyền
    API-->>UI: homeworkSubmitted + unlocked document URLs
    UI-->>HS: Hiện score/completion và trạng thái đáp án
  else lỗi ghi dữ liệu
    DB-->>API: Rollback
    API-->>UI: Error response
    UI-->>HS: Thông báo lỗi; bản nháp còn nguyên
  end
```

## Submission state model

```mermaid
stateDiagram-v2
  [*] --> LoadingTopic
  LoadingTopic --> Ready: documents + sheet loaded
  LoadingTopic --> LoadError: API error
  LoadError --> LoadingTopic: retry
  Ready --> Drafting: answer changed
  Drafting --> DraftSaved: local save completed
  DraftSaved --> Drafting: answer changed
  Ready --> Submitting: valid non-empty answer + confirm
  DraftSaved --> Submitting: confirm submit
  Submitting --> SubmitError: API rejected / network error
  SubmitError --> Drafting: edit answers
  SubmitError --> Submitting: retry
  Submitting --> Submitted: API success
  Submitted --> RefreshingAccess: refresh topic documents
  RefreshingAccess --> AnswersAvailable: backend returns unlocked documents
  RefreshingAccess --> Submitted: refresh fails or no answer file
  AnswersAvailable --> [*]
```

`DraftSaved` is a client-side persistence state. `Submitted` is reached only after a successful API response. `AnswersAvailable` additionally requires refreshed, unlocked document data. A failed refresh does not convert into an unlock.

## Data boundary and model notes

- `StudentProgress.ScorePercent` is the best recorded score in the current backend implementation; `CompletionPercent` is coverage answered. Do not merge the two.
- `HomeworkSubmissions` is the submission history source. `StudentProgress` is a per-student/topic summary.
- The admin analytics result has one row per student for the selected topic and optional group; it has no per-question answers or deadline fields.
- The client may sort/search/page/export current returned rows without changing server state.

Sequence/state models use interaction and behavioral modeling concepts from 05-SystemModeling.pdf, p. 7; use cases and sequence diagrams are also described in 04-RequirementsEngineering.pdf, p. 58.
