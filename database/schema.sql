-- =====================================================================
-- EdtechMath12 - SQL Server database schema
-- Chạy file này trước database/seed_data.sql trên một database trống.
-- =====================================================================

IF DB_ID(N'EdtechMath12') IS NULL
    CREATE DATABASE EdtechMath12;
GO

USE EdtechMath12;
GO

CREATE TABLE dbo.ClassGroups (
    ClassGroupID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_ClassGroups PRIMARY KEY,
    GroupName NVARCHAR(50) NOT NULL CONSTRAINT UQ_ClassGroups_Name UNIQUE
);
GO

CREATE TABLE dbo.Students (
    StudentID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Students PRIMARY KEY,
    Username NVARCHAR(50) NOT NULL CONSTRAINT UQ_Students_Username UNIQUE,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150) NULL CONSTRAINT UQ_Students_Email UNIQUE,
    PasswordHash NVARCHAR(255) NULL,
    Role VARCHAR(20) NOT NULL CONSTRAINT DF_Students_Role DEFAULT 'student'
        CONSTRAINT CK_Students_Role CHECK (Role IN ('admin', 'student')),
    ClassGroupID INT NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Students_IsActive DEFAULT 1,
    CreatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Students_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Students_ClassGroups FOREIGN KEY (ClassGroupID)
        REFERENCES dbo.ClassGroups(ClassGroupID) ON UPDATE CASCADE
);
GO

CREATE TABLE dbo.Courses (
    CourseID VARCHAR(10) NOT NULL CONSTRAINT PK_Courses PRIMARY KEY,
    CourseName NVARCHAR(150) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    DisplayOrder INT NOT NULL CONSTRAINT DF_Courses_DisplayOrder DEFAULT 1,
    IsActive BIT NOT NULL CONSTRAINT DF_Courses_IsActive DEFAULT 1
);
GO

CREATE TABLE dbo.Chapters (
    ChapterID VARCHAR(15) NOT NULL CONSTRAINT PK_Chapters PRIMARY KEY,
    CourseID VARCHAR(10) NOT NULL,
    ChapterName NVARCHAR(250) NOT NULL,
    DisplayOrder INT NOT NULL CONSTRAINT DF_Chapters_DisplayOrder DEFAULT 1,
    IsActive BIT NOT NULL CONSTRAINT DF_Chapters_IsActive DEFAULT 1,
    CONSTRAINT FK_Chapters_Courses FOREIGN KEY (CourseID)
        REFERENCES dbo.Courses(CourseID) ON UPDATE CASCADE
);
GO

CREATE TABLE dbo.Topics (
    TopicID VARCHAR(25) NOT NULL CONSTRAINT PK_Topics PRIMARY KEY,
    ChapterID VARCHAR(15) NOT NULL,
    TopicName NVARCHAR(250) NOT NULL,
    DisplayOrder INT NOT NULL CONSTRAINT DF_Topics_DisplayOrder DEFAULT 1,
    AnswerKeyJson NVARCHAR(MAX) NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Topics_IsActive DEFAULT 1,
    CONSTRAINT FK_Topics_Chapters FOREIGN KEY (ChapterID)
        REFERENCES dbo.Chapters(ChapterID) ON UPDATE CASCADE
);
GO

CREATE TABLE dbo.Documents (
    DocumentID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Documents PRIMARY KEY,
    TopicID VARCHAR(25) NOT NULL,
    DocType VARCHAR(30) NOT NULL,
    FileName NVARCHAR(300) NOT NULL,
    FileURL NVARCHAR(600) NOT NULL,
    FileSizeKB INT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Documents_IsActive DEFAULT 1,
    UpdatedAt DATETIME2(0) NOT NULL CONSTRAINT DF_Documents_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CK_Documents_DocType CHECK (DocType IN (
        'nen_tang', 'luyen_tap', 'dap_an_nen_tang', 'dap_an_luyen_tap'
    )),
    CONSTRAINT FK_Documents_Topics FOREIGN KEY (TopicID)
        REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE
);
GO

CREATE TABLE dbo.StudentProgress (
    ProgressID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StudentProgress PRIMARY KEY,
    StudentID INT NOT NULL,
    TopicID VARCHAR(25) NOT NULL,
    ViewCount INT NOT NULL CONSTRAINT DF_StudentProgress_ViewCount DEFAULT 0,
    LastAccessed DATETIME2(0) NOT NULL CONSTRAINT DF_StudentProgress_LastAccessed DEFAULT SYSUTCDATETIME(),
    IsHomeworkSubmitted BIT NOT NULL CONSTRAINT DF_StudentProgress_IsHomeworkSubmitted DEFAULT 0,
    CompletionPercent DECIMAL(5,2) NOT NULL CONSTRAINT DF_StudentProgress_CompletionPercent DEFAULT 0,
    ScorePercent DECIMAL(5,2) NOT NULL CONSTRAINT DF_StudentProgress_ScorePercent DEFAULT 0,
    Score DECIMAL(6,2) NULL,
    SubmittedAnswers NVARCHAR(MAX) NULL,
    SubmittedAt DATETIME2(0) NULL,
    CONSTRAINT UQ_StudentProgress_StudentTopic UNIQUE (StudentID, TopicID),
    CONSTRAINT FK_StudentProgress_Students FOREIGN KEY (StudentID)
        REFERENCES dbo.Students(StudentID) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT FK_StudentProgress_Topics FOREIGN KEY (TopicID)
        REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE
);
GO

CREATE TABLE dbo.HomeworkSubmissions (
    SubmissionID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_HomeworkSubmissions PRIMARY KEY,
    StudentID INT NOT NULL,
    TopicID VARCHAR(25) NOT NULL,
    AnswersJson NVARCHAR(MAX) NOT NULL,
    Score DECIMAL(6,2) NOT NULL,
    ScorePercent DECIMAL(5,2) NOT NULL,
    SubmittedAt DATETIME2(0) NOT NULL CONSTRAINT DF_HomeworkSubmissions_SubmittedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_HomeworkSubmissions_Students FOREIGN KEY (StudentID)
        REFERENCES dbo.Students(StudentID) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT FK_HomeworkSubmissions_Topics FOREIGN KEY (TopicID)
        REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE
);
GO

CREATE INDEX IX_StudentProgress_Lookup
    ON dbo.StudentProgress(StudentID, TopicID, IsHomeworkSubmitted);
GO

CREATE INDEX IX_HomeworkSubmissions_StudentTopic_SubmittedAt
    ON dbo.HomeworkSubmissions(StudentID, TopicID, SubmittedAt DESC);
GO
