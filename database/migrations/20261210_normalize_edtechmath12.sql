-- Upgrade an existing EdtechMath12 database to the columns and constraints
-- required by the current backend. Run this in SSMS against EdtechMath12,
-- then run database/seed_data.sql.
USE EdtechMath12;
GO

SET XACT_ABORT ON;
GO

IF OBJECT_ID(N'dbo.ClassGroups', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Students', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Courses', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Chapters', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Topics', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Documents', N'U') IS NULL
BEGIN
    ;THROW 51020, 'Core EdtechMath12 tables are missing. Restore the legacy database before upgrading.', 1;
END;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    -- Add columns absent from the original schema and intermediate deployments.
    IF COL_LENGTH(N'dbo.Students', N'Username') IS NULL
        ALTER TABLE dbo.Students ADD Username NVARCHAR(50) NULL;
    IF COL_LENGTH(N'dbo.Students', N'Role') IS NULL
        ALTER TABLE dbo.Students ADD Role VARCHAR(20) NOT NULL
            CONSTRAINT DF_Students_Role_Migration DEFAULT ('student') WITH VALUES;
    IF COL_LENGTH(N'dbo.Students', N'ClassGroupID') IS NULL
        ALTER TABLE dbo.Students ADD ClassGroupID INT NULL;
    IF COL_LENGTH(N'dbo.Students', N'IsActive') IS NULL
        ALTER TABLE dbo.Students ADD IsActive BIT NOT NULL
            CONSTRAINT DF_Students_IsActive_Migration DEFAULT (1) WITH VALUES;
    IF COL_LENGTH(N'dbo.Students', N'CreatedAt') IS NULL
        ALTER TABLE dbo.Students ADD CreatedAt DATETIME2(0) NOT NULL
            CONSTRAINT DF_Students_CreatedAt_Migration DEFAULT (SYSUTCDATETIME()) WITH VALUES;

    IF COL_LENGTH(N'dbo.Courses', N'Description') IS NULL
        ALTER TABLE dbo.Courses ADD Description NVARCHAR(MAX) NULL;
    IF COL_LENGTH(N'dbo.Courses', N'IsActive') IS NULL
        ALTER TABLE dbo.Courses ADD IsActive BIT NOT NULL
            CONSTRAINT DF_Courses_IsActive_Migration DEFAULT (1) WITH VALUES;
    IF COL_LENGTH(N'dbo.Chapters', N'IsActive') IS NULL
        ALTER TABLE dbo.Chapters ADD IsActive BIT NOT NULL
            CONSTRAINT DF_Chapters_IsActive_Migration DEFAULT (1) WITH VALUES;
    IF COL_LENGTH(N'dbo.Topics', N'AnswerKeyJson') IS NULL
        ALTER TABLE dbo.Topics ADD AnswerKeyJson NVARCHAR(MAX) NULL;
    IF COL_LENGTH(N'dbo.Topics', N'IsActive') IS NULL
        ALTER TABLE dbo.Topics ADD IsActive BIT NOT NULL
            CONSTRAINT DF_Topics_IsActive_Migration DEFAULT (1) WITH VALUES;

    DECLARE @topicIdDefinition NVARCHAR(50);
    SELECT @topicIdDefinition = TYPE_NAME(c.user_type_id) +
        CASE WHEN c.max_length = -1 THEN N'(MAX)'
             WHEN TYPE_NAME(c.user_type_id) IN (N'nvarchar', N'nchar')
               THEN N'(' + CONVERT(NVARCHAR(10), c.max_length / 2) + N')'
             ELSE N'(' + CONVERT(NVARCHAR(10), c.max_length) + N')' END
    FROM sys.columns AS c
    WHERE c.object_id = OBJECT_ID(N'dbo.Topics') AND c.name = N'TopicID';
    IF @topicIdDefinition IS NULL
    BEGIN
        ;THROW 51022, 'dbo.Topics.TopicID is missing; restore the legacy schema before upgrading.', 1;
    END;

    IF COL_LENGTH(N'dbo.Documents', N'FileName') IS NULL
        ALTER TABLE dbo.Documents ADD FileName NVARCHAR(300) NULL;
    IF COL_LENGTH(N'dbo.Documents', N'FileURL') IS NULL
        ALTER TABLE dbo.Documents ADD FileURL NVARCHAR(600) NULL;
    IF COL_LENGTH(N'dbo.Documents', N'FileSizeKB') IS NULL
        ALTER TABLE dbo.Documents ADD FileSizeKB INT NULL;
    IF COL_LENGTH(N'dbo.Documents', N'IsActive') IS NULL
        ALTER TABLE dbo.Documents ADD IsActive BIT NOT NULL
            CONSTRAINT DF_Documents_IsActive_Migration DEFAULT (1) WITH VALUES;
    IF COL_LENGTH(N'dbo.Documents', N'UpdatedAt') IS NULL
        ALTER TABLE dbo.Documents ADD UpdatedAt DATETIME2(0) NOT NULL
            CONSTRAINT DF_Documents_UpdatedAt_Migration DEFAULT (SYSUTCDATETIME()) WITH VALUES;

    IF OBJECT_ID(N'dbo.StudentProgress', N'U') IS NULL
    BEGIN
        DECLARE @createProgress NVARCHAR(MAX) = N'CREATE TABLE dbo.StudentProgress (
            ProgressID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StudentProgress_Migration PRIMARY KEY,
            StudentID INT NOT NULL, TopicID ' + @topicIdDefinition + N' NOT NULL,
            ViewCount INT NOT NULL CONSTRAINT DF_StudentProgress_ViewCount_Migration DEFAULT 0,
            LastAccessed DATETIME2(0) NOT NULL CONSTRAINT DF_StudentProgress_LastAccessed_Migration DEFAULT SYSUTCDATETIME(),
            IsHomeworkSubmitted BIT NOT NULL CONSTRAINT DF_StudentProgress_IsHomeworkSubmitted_Migration DEFAULT 0,
            CompletionPercent DECIMAL(5,2) NOT NULL CONSTRAINT DF_StudentProgress_CompletionPercent_Migration DEFAULT 0,
            ScorePercent DECIMAL(5,2) NOT NULL CONSTRAINT DF_StudentProgress_ScorePercent_Migration DEFAULT 0,
            Score DECIMAL(6,2) NULL, SubmittedAnswers NVARCHAR(MAX) NULL, SubmittedAt DATETIME2(0) NULL
        );';
        EXEC sys.sp_executesql @createProgress;
    END;
    IF COL_LENGTH(N'dbo.StudentProgress', N'CompletionPercent') IS NULL
        ALTER TABLE dbo.StudentProgress ADD CompletionPercent DECIMAL(5,2) NOT NULL
            CONSTRAINT DF_StudentProgress_CompletionPercent_Migration DEFAULT (0) WITH VALUES;
    IF COL_LENGTH(N'dbo.StudentProgress', N'ScorePercent') IS NULL
        ALTER TABLE dbo.StudentProgress ADD ScorePercent DECIMAL(5,2) NOT NULL
            CONSTRAINT DF_StudentProgress_ScorePercent_Migration DEFAULT (0) WITH VALUES;
    IF COL_LENGTH(N'dbo.StudentProgress', N'Score') IS NULL
        ALTER TABLE dbo.StudentProgress ADD Score DECIMAL(6,2) NULL;
    IF COL_LENGTH(N'dbo.StudentProgress', N'SubmittedAnswers') IS NULL
        ALTER TABLE dbo.StudentProgress ADD SubmittedAnswers NVARCHAR(MAX) NULL;
    IF COL_LENGTH(N'dbo.StudentProgress', N'SubmittedAt') IS NULL
        ALTER TABLE dbo.StudentProgress ADD SubmittedAt DATETIME2(0) NULL;
    UPDATE dbo.StudentProgress SET CompletionPercent = 0 WHERE CompletionPercent IS NULL;
    UPDATE dbo.StudentProgress SET ScorePercent = 0 WHERE ScorePercent IS NULL;
    ALTER TABLE dbo.StudentProgress ALTER COLUMN CompletionPercent DECIMAL(5,2) NOT NULL;
    ALTER TABLE dbo.StudentProgress ALTER COLUMN ScorePercent DECIMAL(5,2) NOT NULL;
    IF NOT EXISTS (
        SELECT 1 FROM sys.default_constraints AS dc
        WHERE dc.parent_object_id = OBJECT_ID(N'dbo.StudentProgress')
          AND dc.parent_column_id = COLUMNPROPERTY(OBJECT_ID(N'dbo.StudentProgress'), N'CompletionPercent', 'ColumnId')
    )
        ALTER TABLE dbo.StudentProgress ADD CONSTRAINT DF_StudentProgress_CompletionPercent_Migration DEFAULT (0) FOR CompletionPercent;
    IF NOT EXISTS (
        SELECT 1 FROM sys.default_constraints AS dc
        WHERE dc.parent_object_id = OBJECT_ID(N'dbo.StudentProgress')
          AND dc.parent_column_id = COLUMNPROPERTY(OBJECT_ID(N'dbo.StudentProgress'), N'ScorePercent', 'ColumnId')
    )
        ALTER TABLE dbo.StudentProgress ADD CONSTRAINT DF_StudentProgress_ScorePercent_Migration DEFAULT (0) FOR ScorePercent;

    IF OBJECT_ID(N'dbo.HomeworkSubmissions', N'U') IS NULL
    BEGIN
        DECLARE @createSubmissions NVARCHAR(MAX) = N'CREATE TABLE dbo.HomeworkSubmissions (
            SubmissionID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_HomeworkSubmissions PRIMARY KEY,
            StudentID INT NOT NULL, TopicID ' + @topicIdDefinition + N' NOT NULL,
            AnswersJson NVARCHAR(MAX) NULL,
            Score DECIMAL(6,2) NOT NULL CONSTRAINT DF_HomeworkSubmissions_Score_Migration DEFAULT 0,
            ScorePercent DECIMAL(5,2) NOT NULL CONSTRAINT DF_HomeworkSubmissions_ScorePercent_Migration DEFAULT 0,
            SubmittedAt DATETIME2(0) NOT NULL CONSTRAINT DF_HomeworkSubmissions_SubmittedAt_Migration DEFAULT SYSUTCDATETIME()
        );';
        EXEC sys.sp_executesql @createSubmissions;
    END;
    IF COL_LENGTH(N'dbo.HomeworkSubmissions', N'AnswersJson') IS NULL
        ALTER TABLE dbo.HomeworkSubmissions ADD AnswersJson NVARCHAR(MAX) NULL;
    IF COL_LENGTH(N'dbo.HomeworkSubmissions', N'Score') IS NULL
        ALTER TABLE dbo.HomeworkSubmissions ADD Score DECIMAL(6,2) NOT NULL
            CONSTRAINT DF_HomeworkSubmissions_Score_Migration DEFAULT (0) WITH VALUES;
    IF COL_LENGTH(N'dbo.HomeworkSubmissions', N'ScorePercent') IS NULL
        ALTER TABLE dbo.HomeworkSubmissions ADD ScorePercent DECIMAL(5,2) NOT NULL
            CONSTRAINT DF_HomeworkSubmissions_ScorePercent_Migration DEFAULT (0) WITH VALUES;
    IF COL_LENGTH(N'dbo.HomeworkSubmissions', N'SubmittedAt') IS NULL
        ALTER TABLE dbo.HomeworkSubmissions ADD SubmittedAt DATETIME2(0) NOT NULL
            CONSTRAINT DF_HomeworkSubmissions_SubmittedAt_Migration DEFAULT (SYSUTCDATETIME()) WITH VALUES;
    UPDATE dbo.HomeworkSubmissions SET AnswersJson = N'{}' WHERE AnswersJson IS NULL;
    ALTER TABLE dbo.HomeworkSubmissions ALTER COLUMN AnswersJson NVARCHAR(MAX) NOT NULL;
    UPDATE dbo.HomeworkSubmissions SET Score = 0 WHERE Score IS NULL;
    UPDATE dbo.HomeworkSubmissions SET ScorePercent = 0 WHERE ScorePercent IS NULL;
    UPDATE dbo.HomeworkSubmissions SET SubmittedAt = SYSUTCDATETIME() WHERE SubmittedAt IS NULL;
    ALTER TABLE dbo.HomeworkSubmissions ALTER COLUMN Score DECIMAL(6,2) NOT NULL;
    ALTER TABLE dbo.HomeworkSubmissions ALTER COLUMN ScorePercent DECIMAL(5,2) NOT NULL;
    ALTER TABLE dbo.HomeworkSubmissions ALTER COLUMN SubmittedAt DATETIME2(0) NOT NULL;

    -- Remove legacy foreign keys on these core relationships before replacing them.
    DECLARE @dropFk NVARCHAR(4000);
    WHILE 1 = 1
    BEGIN
        SET @dropFk = NULL;
        SELECT TOP (1) @dropFk =
            N'ALTER TABLE ' + QUOTENAME(OBJECT_SCHEMA_NAME(fk.parent_object_id)) + N'.' +
            QUOTENAME(OBJECT_NAME(fk.parent_object_id)) + N' DROP CONSTRAINT ' + QUOTENAME(fk.name)
        FROM sys.foreign_keys AS fk
        WHERE (fk.parent_object_id = OBJECT_ID(N'dbo.Students') AND fk.referenced_object_id = OBJECT_ID(N'dbo.ClassGroups'))
           OR (fk.parent_object_id = OBJECT_ID(N'dbo.Chapters') AND fk.referenced_object_id = OBJECT_ID(N'dbo.Courses'))
           OR (fk.parent_object_id = OBJECT_ID(N'dbo.Topics') AND fk.referenced_object_id = OBJECT_ID(N'dbo.Chapters'))
           OR (fk.parent_object_id = OBJECT_ID(N'dbo.Documents') AND fk.referenced_object_id = OBJECT_ID(N'dbo.Topics'))
           OR (fk.parent_object_id = OBJECT_ID(N'dbo.StudentProgress') AND fk.referenced_object_id IN (OBJECT_ID(N'dbo.Students'), OBJECT_ID(N'dbo.Topics')))
           OR (fk.parent_object_id = OBJECT_ID(N'dbo.HomeworkSubmissions') AND fk.referenced_object_id IN (OBJECT_ID(N'dbo.Students'), OBJECT_ID(N'dbo.Topics')));
        IF @dropFk IS NULL BREAK;
        EXEC sys.sp_executesql @dropFk;
    END;

    -- Ensure the two canonical groups exist, then consolidate legacy class memberships.
    IF NOT EXISTS (SELECT 1 FROM dbo.ClassGroups WHERE GroupName = N'ADMIN')
        INSERT INTO dbo.ClassGroups (GroupName) VALUES (N'ADMIN');
    IF NOT EXISTS (SELECT 1 FROM dbo.ClassGroups WHERE GroupName = N'TOÁN 12')
        INSERT INTO dbo.ClassGroups (GroupName) VALUES (N'TOÁN 12');

    UPDATE dbo.Students SET Role = 'student' WHERE Role IS NULL OR Role NOT IN ('admin', 'student');
    UPDATE s SET ClassGroupID = g.ClassGroupID
    FROM dbo.Students AS s
    JOIN dbo.ClassGroups AS g ON g.GroupName = CASE WHEN s.Role = 'admin' THEN N'ADMIN' ELSE N'TOÁN 12' END;
    DELETE FROM dbo.ClassGroups WHERE GroupName NOT IN (N'ADMIN', N'TOÁN 12');

    ;WITH MissingUsernames AS (
        SELECT StudentID,
               CASE WHEN Email IS NOT NULL AND CHARINDEX(N'@', Email) > 1
                    THEN LEFT(Email, CHARINDEX(N'@', Email) - 1)
                    ELSE CONCAT(N'student', StudentID) END AS BaseName
        FROM dbo.Students
        WHERE Username IS NULL OR LTRIM(RTRIM(Username)) = N''
    ), Numbered AS (
        SELECT StudentID, BaseName,
               ROW_NUMBER() OVER (PARTITION BY BaseName ORDER BY StudentID) AS DuplicateNumber
        FROM MissingUsernames
    )
    UPDATE s SET Username = CASE WHEN n.DuplicateNumber = 1
                                 THEN LEFT(n.BaseName, 50)
                                 ELSE CONCAT(LEFT(n.BaseName, 40), N'.', n.StudentID) END
    FROM dbo.Students AS s
    JOIN Numbered AS n ON n.StudentID = s.StudentID;

    IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.Students') AND name = N'ClassGroupID' AND is_nullable = 1)
        ALTER TABLE dbo.Students ALTER COLUMN ClassGroupID INT NOT NULL;
    IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'dbo.Students') AND name = N'Username' AND is_nullable = 1)
        ALTER TABLE dbo.Students ALTER COLUMN Username NVARCHAR(50) NOT NULL;
    IF NOT EXISTS (
        SELECT 1 FROM sys.indexes AS i
        JOIN sys.index_columns AS ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id AND ic.key_ordinal = 1
        JOIN sys.columns AS c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
        WHERE i.object_id = OBJECT_ID(N'dbo.Students') AND i.is_unique = 1 AND c.name = N'Username'
          AND (SELECT COUNT(*) FROM sys.index_columns AS keys
               WHERE keys.object_id = i.object_id AND keys.index_id = i.index_id AND keys.key_ordinal > 0) = 1
    )
        ALTER TABLE dbo.Students ADD CONSTRAINT UQ_Students_Username UNIQUE (Username);
    IF NOT EXISTS (
        SELECT 1 FROM sys.indexes AS i
        JOIN sys.index_columns AS ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id AND ic.key_ordinal = 1
        JOIN sys.columns AS c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
        WHERE i.object_id = OBJECT_ID(N'dbo.ClassGroups') AND i.is_unique = 1 AND c.name = N'GroupName'
          AND (SELECT COUNT(*) FROM sys.index_columns AS keys
               WHERE keys.object_id = i.object_id AND keys.index_id = i.index_id AND keys.key_ordinal > 0) = 1
    )
        ALTER TABLE dbo.ClassGroups ADD CONSTRAINT UQ_ClassGroups_Name UNIQUE (GroupName);

    -- Keep legacy document rows but map the retired category into an allowed type.
    DECLARE @dropCheck NVARCHAR(4000);
    WHILE 1 = 1
    BEGIN
        SET @dropCheck = NULL;
        SELECT TOP (1) @dropCheck = N'ALTER TABLE dbo.Documents DROP CONSTRAINT ' + QUOTENAME(name)
        FROM sys.check_constraints
        WHERE parent_object_id = OBJECT_ID(N'dbo.Documents')
          AND definition LIKE N'%DocType%';
        IF @dropCheck IS NULL BREAK;
        EXEC sys.sp_executesql @dropCheck;
    END;

    UPDATE dbo.Documents
       SET DocType = 'nen_tang'
     WHERE DocType IS NULL
        OR DocType NOT IN ('nen_tang', 'luyen_tap', 'dap_an_nen_tang', 'dap_an_luyen_tap');
    UPDATE dbo.Documents
       SET FileName = CONCAT(TopicID, N'_', DocType, N'.pdf')
     WHERE FileName IS NULL OR LTRIM(RTRIM(FileName)) = N'';
    UPDATE dbo.Documents
       SET FileURL = CONCAT(N'/storage/migrated/', TopicID, N'/', DocType, N'.pdf')
     WHERE FileURL IS NULL OR LTRIM(RTRIM(FileURL)) = N'';
    ALTER TABLE dbo.Documents ALTER COLUMN FileName NVARCHAR(300) NOT NULL;
    ALTER TABLE dbo.Documents ALTER COLUMN FileURL NVARCHAR(600) NOT NULL;
    ALTER TABLE dbo.Documents ADD CONSTRAINT CK_Documents_DocType_Migration CHECK (DocType IN (
        'nen_tang', 'luyen_tap', 'dap_an_nen_tang', 'dap_an_luyen_tap'
    ));

    -- Recreate foreign keys with cascading key updates and the backend's delete behavior.
    ALTER TABLE dbo.Students ADD CONSTRAINT FK_Students_ClassGroups
        FOREIGN KEY (ClassGroupID) REFERENCES dbo.ClassGroups(ClassGroupID) ON UPDATE CASCADE;
    ALTER TABLE dbo.Chapters ADD CONSTRAINT FK_Chapters_Courses
        FOREIGN KEY (CourseID) REFERENCES dbo.Courses(CourseID) ON UPDATE CASCADE;
    ALTER TABLE dbo.Topics ADD CONSTRAINT FK_Topics_Chapters
        FOREIGN KEY (ChapterID) REFERENCES dbo.Chapters(ChapterID) ON UPDATE CASCADE;
    ALTER TABLE dbo.Documents ADD CONSTRAINT FK_Documents_Topics
        FOREIGN KEY (TopicID) REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE;
    ALTER TABLE dbo.StudentProgress ADD CONSTRAINT FK_StudentProgress_Students
        FOREIGN KEY (StudentID) REFERENCES dbo.Students(StudentID) ON DELETE CASCADE ON UPDATE CASCADE;
    ALTER TABLE dbo.StudentProgress ADD CONSTRAINT FK_StudentProgress_Topics
        FOREIGN KEY (TopicID) REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE;
    ALTER TABLE dbo.HomeworkSubmissions ADD CONSTRAINT FK_HomeworkSubmissions_Students
        FOREIGN KEY (StudentID) REFERENCES dbo.Students(StudentID) ON DELETE CASCADE ON UPDATE CASCADE;
    ALTER TABLE dbo.HomeworkSubmissions ADD CONSTRAINT FK_HomeworkSubmissions_Topics
        FOREIGN KEY (TopicID) REFERENCES dbo.Topics(TopicID) ON UPDATE CASCADE;

    IF NOT EXISTS (
        SELECT 1 FROM sys.indexes AS i
        WHERE i.object_id = OBJECT_ID(N'dbo.StudentProgress') AND i.is_unique = 1
          AND (SELECT COUNT(*) FROM sys.index_columns AS keys
               WHERE keys.object_id = i.object_id AND keys.index_id = i.index_id AND keys.key_ordinal > 0) = 2
          AND EXISTS (SELECT 1 FROM sys.index_columns AS ic JOIN sys.columns AS c
                      ON c.object_id = ic.object_id AND c.column_id = ic.column_id
                      WHERE ic.object_id = i.object_id AND ic.index_id = i.index_id
                        AND ic.key_ordinal = 1 AND c.name = N'StudentID')
          AND EXISTS (SELECT 1 FROM sys.index_columns AS ic JOIN sys.columns AS c
                      ON c.object_id = ic.object_id AND c.column_id = ic.column_id
                      WHERE ic.object_id = i.object_id AND ic.index_id = i.index_id
                        AND ic.key_ordinal = 2 AND c.name = N'TopicID')
    )
        ALTER TABLE dbo.StudentProgress ADD CONSTRAINT UQ_StudentProgress_StudentTopic UNIQUE (StudentID, TopicID);
    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.StudentProgress') AND name = N'IX_StudentProgress_Lookup')
        CREATE INDEX IX_StudentProgress_Lookup ON dbo.StudentProgress(StudentID, TopicID, IsHomeworkSubmitted);
    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.HomeworkSubmissions') AND name = N'IX_HomeworkSubmissions_StudentTopic_SubmittedAt')
        CREATE INDEX IX_HomeworkSubmissions_StudentTopic_SubmittedAt
            ON dbo.HomeworkSubmissions(StudentID, TopicID, SubmittedAt DESC);

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO
