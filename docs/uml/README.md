# UML and system architecture

These diagrams distinguish the **current implementation** from **accepted target behavior**. Database/backend behavior is implemented where noted, but the migration and SQL transaction still need integration verification.

## 1. Use-case model

```mermaid
flowchart LR
    student([Học sinh VIP / PRO])
    teacher([Giáo viên])

    subgraph system["Math12 Adaptive Workspace"]
        login([Đăng nhập])
        browse([Duyệt khóa, chương, chuyên đề])
        openDocs([Xem và chọn tài liệu])
        doHomework([Làm và nộp BTVN])
        seeScore([Xem kết quả và tiến độ])
        unlock([Mở đáp án chép tay])
        recommendation([Xem khuyến nghị học tiếp])
        dashboard([Lọc tiến độ học sinh])
        manageContent([Quản lý học liệu và đáp án])
    end

    student --> login
    student --> browse
    student --> openDocs
    student --> doHomework
    student --> seeScore
    student --> unlock
    student -. "MVP target; rule pending" .-> recommendation

    teacher --> login
    teacher --> browse
    teacher --> openDocs
    teacher --> dashboard
    teacher --> manageContent
```

**Implementation note:** the teacher dashboard exists, and admin APIs can create a topic or update a document URL. The frontend does not currently provide a content-management or upload workflow. Adaptive recommendations are accepted for MVP but not implemented.

## 2. Current system architecture

```mermaid
flowchart LR
    subgraph browser["Browser"]
        app["React + Vite<br/>App / Login / StudentWorkspace"]
        components["CourseTree / UnlockBadge<br/>PdfSplitViewer / AnswerSheet"]
        teacherUI["TeacherDashboard"]
        apiClient["Axios client<br/>Bearer token"]
        app --> components
        app --> teacherUI
        components --> apiClient
        teacherUI --> apiClient
    end

    subgraph api["Single Express API process"]
        server["server.js<br/>CORS / JSON / error handler"]
        routes["Routes"]
        public["Public handlers<br/>health / login"]
        guards["JWT / admin guards<br/>where configured"]
        controllers["Controllers"]
        grading["Grading service"]
        server --> routes
        routes --> public
        routes --> guards
        public --> controllers
        guards --> controllers
        controllers --> grading
    end

    db[(SQL Server<br/>EdtechMath12)]
    files["PDF hosting<br/>URLs stored in Documents"]

    apiClient --> server
    controllers --> db
    browser -. "iframe loads unlocked URL" .-> files
```

The API is a modular monolith. Controllers currently contain SQL access; `grading.js` is the primary extracted service. PDF bytes are not served by a storage service in this repository—the database stores a URL consumed by the browser's iframe.

## 3. Current relational model (ERD)

This diagram reflects `database/schema.sql`, including the submission-history table.

```mermaid
erDiagram
    CLASS_GROUPS o|--o{ STUDENTS : groups
    COURSES ||--o{ CHAPTERS : contains
    CHAPTERS ||--o{ TOPICS : contains
    TOPICS ||--o{ DOCUMENTS : has
    STUDENTS ||--o{ STUDENT_PROGRESS : records
    TOPICS ||--o{ STUDENT_PROGRESS : tracks
    STUDENTS ||--o{ HOMEWORK_SUBMISSIONS : submits
    TOPICS ||--o{ HOMEWORK_SUBMISSIONS : receives

    CLASS_GROUPS {
        int ClassGroupID PK
        string GroupName UK
    }
    STUDENTS {
        int StudentID PK
        string FullName
        string Email UK
        string PasswordHash
        string Role
        int ClassGroupID FK
        boolean IsActive
    }
    COURSES {
        string CourseID PK
        string CourseName
        int DisplayOrder
        boolean IsActive
    }
    CHAPTERS {
        string ChapterID PK
        string CourseID FK
        string ChapterName
        int DisplayOrder
        boolean IsActive
    }
    TOPICS {
        string TopicID PK
        string ChapterID FK
        string TopicName
        int DisplayOrder
        string AnswerKeyJson
        boolean IsActive
    }
    DOCUMENTS {
        int DocumentID PK
        string TopicID FK
        string DocType
        string FileName
        string FileURL
        int FileSizeKB
        boolean IsActive
    }
    STUDENT_PROGRESS {
        int ProgressID PK
        int StudentID FK
        string TopicID FK
        int ViewCount
        datetime LastAccessed
        boolean IsHomeworkSubmitted
        decimal CompletionPercent
        decimal ScorePercent
        decimal Score
        datetime SubmittedAt
    }
    HOMEWORK_SUBMISSIONS {
        int SubmissionID PK
        int StudentID FK
        string TopicID FK
        string AnswersJson
        decimal ScorePercent
        datetime SubmittedAt
    }
```

`StudentProgress` is unique by `(StudentID, TopicID)`: it stores the latest attempt's `CompletionPercent` and the best `ScorePercent`/`Score`. Each submission is appended to `HomeworkSubmissions`.

### Current domain taxonomy

The root workspace has seven peer Courses. E1–E7 and TK1/TK2 are direct Chapter children; topics beneath them are populated only when the real lesson/exam names are available.

```mermaid
flowchart TD
    root["Math12 Root Workspace"]
    root --> K["K · KHÓA K: KIẾN THỨC NỀN TẢNG"]
    root --> I["I · KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO"]
    root --> E["E · KHÓA E: TỔNG ÔN TRỌNG ĐIỂM"]
    root --> T["T · KHÓA T: LUYỆN ĐỀ THỰC CHIẾN PHÒNG THI"]
    root --> P2["P2 · DỰ ĐOÁN PHẦN II: ĐÚNG SAI"]
    root --> P3["P3 · DỰ ĐOÁN PHẦN III: TRẢ LỜI NGẮN"]
    root --> DE_SO["DE_SO · CHỮA ĐỀ THI CÁC TRƯỜNG - SỞ"]

    K --> KA["KA"]
    K --> KB["KB"]
    K --> KC["KC"]
    K --> KD["KD"]
    K --> KE["KE"]
    K --> KF["KF"]
    E --> E1["E1 · Tổng ôn chương 1: Hàm số"]
    E --> E2["E2 · Tổng ôn chương 2: Thống kê"]
    E --> E3["E3 · Tổng ôn góc hình học không gian cổ điển"]
    E --> E4["E4 · Tổng ôn khoảng cách hình học không gian cổ điển"]
    E --> E5["E5 · Dãy số, cấp số cộng & cấp số nhân"]
    E --> E6["E6 · Tổng ôn lượng giác"]
    E --> E7["E7 · Tổng ôn mũ, logarit"]
    T --> TK1["TK1 · Bộ 10 đề mức 8–8,5"]
    T --> TK2["TK2 · Bộ 10 đề mức 9–9,5"]
    P2 --> P2CH["E_P2 · legacy chapter key"]
    P3 --> P3CH["E_P3 · legacy chapter key"]
    DE_SO --> SOCH["T_SO · legacy chapter key"]
```

In the relational schema `CourseID VARCHAR(5)` accommodates the longest current root code `DE_SO`; `ChapterID VARCHAR(10)` accommodates the current chapter codes. Existing topic IDs are retained when legacy chapter rows are moved to their new root Courses.

Canonical E/T chapter names:

| Course | Chapter | Name |
| --- | --- | --- |
| E | E1 | TỔNG ÔN CHƯƠNG 1: HÀM SỐ |
| E | E2 | TỔNG ÔN CHƯƠNG 2: THỐNG KÊ |
| E | E3 | TỔNG ÔN GÓC TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN |
| E | E4 | TỔNG ÔN KHOẢNG CÁCH TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN |
| E | E5 | TỔNG ÔN DÃY SỐ, CẤP SỐ CỘNG & CẤP SỐ NHÂN |
| E | E6 | TỔNG ÔN LƯỢNG GIÁC |
| E | E7 | TỔNG ÔN MŨ, LOGARIT |
| T | TK1 | BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 8 - 8,5 ĐIỂM |
| T | TK2 | BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 9 - 9,5 ĐIỂM |

### Progress summary and submission attempt

This class view summarizes the implemented database model.

```mermaid
classDiagram
    class StudentProgress {
        +ProgressID
        +StudentID
        +TopicID
        +IsHomeworkSubmitted
        +CompletionPercent
        +ScorePercent
        +LatestScore
        +LatestSubmittedAt
    }
    class HomeworkSubmission {
        +SubmissionID
        +StudentID
        +TopicID
        +AnswersJson
        +ScorePercent
        +SubmittedAt
    }
    StudentProgress "1" --> "0..*" HomeworkSubmission : same student-topic
```

Each valid non-empty submission appends an attempt and updates the progress summary in one SQL transaction. The diagram shows a logical association by `(StudentID, TopicID)`; the schema does not declare a foreign key from `HomeworkSubmissions` to `StudentProgress`. The history table stores each attempt's score; completion is summarized as the latest attempt's completion in `StudentProgress`.

## 4. Target sequence: submit, grade, unlock

```mermaid
sequenceDiagram
    actor Student as Học sinh
    participant UI as StudentWorkspace / AnswerSheet
    participant API as Express API
    participant Grade as Grading service
    participant DB as SQL Server

    Student->>UI: Chọn chuyên đề
    UI->>API: GET /topics/:topicId/documents
    API->>DB: Ghi nhận lượt truy cập, đọc Documents và trạng thái
    DB-->>API: Tài liệu + trạng thái mở khóa
    API-->>UI: URL tài liệu công khai; URL đáp án chỉ khi đã mở khóa
    UI-->>Student: Hiển thị danh sách tài liệu và trạng thái khóa

    Student->>UI: Điền và nộp câu trả lời
    UI->>API: POST /homework/submit
    API->>API: Kiểm tra payload có ít nhất một câu trả lời hợp lệ
    alt Bài rỗng hoặc payload không hợp lệ
        API-->>UI: 400; không ghi attempt, không mở khóa
    else Bài hợp lệ
        API->>DB: Đọc AnswerKeyJson
        DB-->>API: Đáp án chuẩn
        API->>Grade: Chấm ba phần
        Grade-->>API: Điểm và tỷ lệ hoàn thành
        API->>DB: Transaction: append attempt + cập nhật StudentProgress
        DB-->>API: Commit
        API-->>UI: Kết quả chấm
        UI->>API: GET /topics/:topicId/documents
        API->>DB: Đọc trạng thái mới
        DB-->>API: Đã có bài nộp hợp lệ
        API-->>UI: Trả URL đáp án
        UI-->>Student: Hiển thị điểm và nút xem đáp án đã mở
    end
```

**Verification note:** the backend now enforces this flow and unit tests cover empty rejection and repeated appends. SQL Server integration/rollback and migration backfill remain unverified.

## 5. Target submission and unlock state

```mermaid
stateDiagram-v2
    [*] --> NotStarted
    NotStarted --> InProgress: Mở chuyên đề
    InProgress --> InProgress: Bài rỗng hoặc không hợp lệ bị từ chối; không lưu
    InProgress --> SubmittedUnlocked: Nộp hợp lệ có ít nhất một câu trả lời
    SubmittedUnlocked --> SubmittedUnlocked: Nộp lại hợp lệ; lưu attempt, cập nhật kết quả mới nhất
    SubmittedUnlocked --> SubmittedUnlocked: Mở tài liệu

    note right of SubmittedUnlocked
        URL đáp án được cấp.
        Lịch sử các lần nộp được giữ lại.
    end note
```

The database represents unlock eligibility with `IsHomeworkSubmitted` and stores each valid attempt in `HomeworkSubmissions`.

## Related documents

- [Design audit](../DESIGN_AUDIT.md)
- [UI/UX flow and wireframes](../UI_UX_OVERVIEW.md)
- [SRS](../PROJECT_SPECIFICATION.md)
- [Database schema](../../database/schema.sql)
