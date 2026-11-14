/* =====================================================================
   EdtechMath12 - schema.sql
   Chạy trong SSMS (F5). Có thể chạy lại nhiều lần: chỉ tạo bảng nếu chưa có.
   ===================================================================== */
IF DB_ID(N'EdtechMath12') IS NULL
    CREATE DATABASE EdtechMath12;
GO
USE EdtechMath12;
GO

/* 1. Nhóm lớp */
IF OBJECT_ID(N'dbo.ClassGroups', N'U') IS NULL
CREATE TABLE dbo.ClassGroups (
    ClassGroupID INT IDENTITY(1,1) CONSTRAINT PK_ClassGroups PRIMARY KEY,
    GroupName    NVARCHAR(50) NOT NULL CONSTRAINT UQ_ClassGroups_Name UNIQUE
);
GO

/* 2. Tài khoản (học sinh và giáo viên) */
IF OBJECT_ID(N'dbo.Students', N'U') IS NULL
CREATE TABLE dbo.Students (
    StudentID    INT IDENTITY(1,1) CONSTRAINT PK_Students PRIMARY KEY,
    FullName     NVARCHAR(100) NOT NULL,
    Email        NVARCHAR(150) NOT NULL CONSTRAINT UQ_Students_Email UNIQUE,
    PasswordHash NVARCHAR(200) NOT NULL,
    Role         VARCHAR(10)   NOT NULL CONSTRAINT DF_Students_Role DEFAULT 'student'
                 CONSTRAINT CK_Students_Role CHECK (Role IN ('student','admin')),
    ClassGroupID INT NULL CONSTRAINT FK_Students_ClassGroups
                 REFERENCES dbo.ClassGroups(ClassGroupID) ON UPDATE CASCADE,
    IsActive     BIT NOT NULL CONSTRAINT DF_Students_Active DEFAULT 1,
    CreatedAt    DATETIME2 NOT NULL CONSTRAINT DF_Students_Created DEFAULT SYSUTCDATETIME()
);
GO

/* 3. Phân hệ cấp 1 (Courses): K, I, E, T, P2, P3, DE_SO.
   CourseID VARCHAR(5) chứa được mã dài nhất hiện tại: DE_SO (5 ký tự). */
IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL
CREATE TABLE dbo.Courses (
    CourseID     VARCHAR(5) NOT NULL CONSTRAINT PK_Courses PRIMARY KEY,
    CourseName   NVARCHAR(150) NOT NULL,
    DisplayOrder INT NOT NULL CONSTRAINT DF_Courses_Order DEFAULT 0,
    IsActive     BIT NOT NULL CONSTRAINT DF_Courses_Active DEFAULT 1
);
GO

/* 4. Chương / thư mục con: KA..KF, IA..IF, E1..E7, TK1..TK2 và nhánh chuyên đề độc lập.
   ChapterID VARCHAR(10) đủ cho các mã hiện tại, gồm DE_SO. */
IF OBJECT_ID(N'dbo.Chapters', N'U') IS NULL
CREATE TABLE dbo.Chapters (
    ChapterID    VARCHAR(10) NOT NULL CONSTRAINT PK_Chapters PRIMARY KEY,
    CourseID     VARCHAR(5)  NOT NULL CONSTRAINT FK_Chapters_Courses
                 REFERENCES dbo.Courses(CourseID) ON UPDATE CASCADE,
    ChapterName  NVARCHAR(250) NOT NULL,
    DisplayOrder INT NOT NULL CONSTRAINT DF_Chapters_Order DEFAULT 0,
    IsActive     BIT NOT NULL CONSTRAINT DF_Chapters_Active DEFAULT 1
);
GO

/* 5. Chuyên đề / đề thi: KA1, KF3, EP2_01, TSO_01... */
IF OBJECT_ID(N'dbo.Topics', N'U') IS NULL
CREATE TABLE dbo.Topics (
    TopicID       VARCHAR(20) NOT NULL CONSTRAINT PK_Topics PRIMARY KEY,
    ChapterID     VARCHAR(10) NOT NULL CONSTRAINT FK_Topics_Chapters
                  REFERENCES dbo.Chapters(ChapterID) ON UPDATE CASCADE,
    TopicName     NVARCHAR(250) NOT NULL,
    DisplayOrder  INT NOT NULL CONSTRAINT DF_Topics_Order DEFAULT 0,
    AnswerKeyJson NVARCHAR(MAX) NULL,  -- đáp án chuẩn để chấm, xem backend/src/services/grading.js
    IsActive      BIT NOT NULL CONSTRAINT DF_Topics_Active DEFAULT 1
);
GO

/* 6. Tệp PDF của mỗi chuyên đề (4 loại học liệu MVP) */
IF OBJECT_ID(N'dbo.Documents', N'U') IS NULL
CREATE TABLE dbo.Documents (
    DocumentID INT IDENTITY(1,1) CONSTRAINT PK_Documents PRIMARY KEY,
    TopicID    VARCHAR(20) NOT NULL CONSTRAINT FK_Documents_Topics
               REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE,
    DocType    VARCHAR(30) NOT NULL
               CONSTRAINT CK_Documents_Type CHECK (DocType IN
               ('nen_tang','luyen_tap','dap_an_nen_tang','dap_an_luyen_tap')),
    FileName   NVARCHAR(300) NOT NULL,
    FileURL    NVARCHAR(600) NOT NULL,
    FileSizeKB INT NULL,
    IsActive   BIT NOT NULL CONSTRAINT DF_Documents_Active DEFAULT 1
);
GO

/* 7. Tiến độ học: telemetry + trạng thái và kết quả tốt nhất */
IF OBJECT_ID(N'dbo.StudentProgress', N'U') IS NULL
CREATE TABLE dbo.StudentProgress (
    ProgressID          INT IDENTITY(1,1) CONSTRAINT PK_StudentProgress PRIMARY KEY,
    StudentID           INT NOT NULL CONSTRAINT FK_Progress_Students
                        REFERENCES dbo.Students(StudentID) ON DELETE CASCADE,
    TopicID             VARCHAR(20) NOT NULL CONSTRAINT FK_Progress_Topics
                        REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE,
    ViewCount           INT NOT NULL CONSTRAINT DF_Progress_Views DEFAULT 0,
    LastAccessed        DATETIME2 NULL,
    IsHomeworkSubmitted BIT NOT NULL CONSTRAINT DF_Progress_Submitted DEFAULT 0,
    CompletionPercent   DECIMAL(5,2) NOT NULL CONSTRAINT DF_Progress_CompletionPct DEFAULT 0,
    ScorePercent        DECIMAL(5,2) NOT NULL CONSTRAINT DF_Progress_ScorePct DEFAULT 0,
    Score               DECIMAL(6,2) NULL,
    SubmittedAt         DATETIME2 NULL,
    CONSTRAINT UQ_Progress_StudentTopic UNIQUE (StudentID, TopicID)
);
GO

/* 8. Lịch sử từng lần nộp BTVN */
IF OBJECT_ID(N'dbo.HomeworkSubmissions', N'U') IS NULL
CREATE TABLE dbo.HomeworkSubmissions (
    SubmissionID INT IDENTITY(1,1) CONSTRAINT PK_HomeworkSubmissions PRIMARY KEY,
    StudentID    INT NOT NULL CONSTRAINT FK_Submissions_Students
                 REFERENCES dbo.Students(StudentID) ON DELETE CASCADE,
    TopicID      VARCHAR(20) NOT NULL CONSTRAINT FK_Submissions_Topics
                 REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE,
    AnswersJson  NVARCHAR(MAX) NULL,
    ScorePercent DECIMAL(5,2) NOT NULL,
    SubmittedAt  DATETIME2 NULL
);
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID(N'dbo.HomeworkSubmissions')
      AND name = N'IX_HomeworkSubmissions_StudentTopic_SubmittedAt'
)
CREATE INDEX IX_HomeworkSubmissions_StudentTopic_SubmittedAt
    ON dbo.HomeworkSubmissions (StudentID, TopicID, SubmittedAt DESC);
GO
