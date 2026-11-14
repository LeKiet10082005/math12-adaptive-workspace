USE EdtechMath12;
GO

SET XACT_ABORT ON;
GO

IF OBJECT_ID(N'dbo.StudentProgress', N'U') IS NULL
BEGIN
    ;THROW 51010, 'dbo.StudentProgress does not exist. Run database/schema.sql first.', 1;
END;

IF OBJECT_ID(N'dbo.Topics', N'U') IS NULL OR OBJECT_ID(N'dbo.Students', N'U') IS NULL
BEGIN
    ;THROW 51011, 'dbo.Topics or dbo.Students does not exist. Run database/schema.sql first.', 1;
END;

BEGIN TRANSACTION;

IF COL_LENGTH(N'dbo.StudentProgress', N'ScorePercent') IS NULL
BEGIN
    ALTER TABLE dbo.StudentProgress
        ADD ScorePercent DECIMAL(5,2) NOT NULL
            CONSTRAINT DF_Progress_ScorePct DEFAULT 0 WITH VALUES;

    UPDATE dbo.StudentProgress
    SET ScorePercent = CompletionPercent;

    ;WITH AnswerMetrics AS (
        SELECT
            p.ProgressID,
            TotalUnits =
                (SELECT COUNT(*)
                 FROM OPENJSON(COALESCE(JSON_QUERY(t.AnswerKeyJson, '$.part1'), N'{}')))
              + (SELECT COUNT(*)
                 FROM OPENJSON(COALESCE(JSON_QUERY(t.AnswerKeyJson, '$.part2'), N'{}')) q
                 CROSS APPLY OPENJSON(q.value) item)
              + (SELECT COUNT(*)
                 FROM OPENJSON(COALESCE(JSON_QUERY(t.AnswerKeyJson, '$.part3'), N'{}'))),
            AnsweredUnits =
                (SELECT COUNT(*)
                 FROM OPENJSON(COALESCE(JSON_QUERY(t.AnswerKeyJson, '$.part1'), N'{}')) k
                 INNER JOIN OPENJSON(COALESCE(JSON_QUERY(p.SubmittedAnswers, '$.part1'), N'{}')) a
                     ON a.[key] = k.[key]
                 WHERE a.type IN (1, 2) AND NULLIF(LTRIM(RTRIM(a.value)), N'') IS NOT NULL)
              + (SELECT COUNT(*)
                 FROM OPENJSON(COALESCE(JSON_QUERY(t.AnswerKeyJson, '$.part2'), N'{}')) k
                 CROSS APPLY OPENJSON(k.value) expected
                 CROSS APPLY OPENJSON(COALESCE(JSON_QUERY(p.SubmittedAnswers, '$.part2'), N'{}')) q
                 CROSS APPLY OPENJSON(q.value) a
                 WHERE q.[key] = k.[key]
                   AND a.[key] = expected.[key]
                   AND a.type = 3)
              + (SELECT COUNT(*)
                 FROM OPENJSON(COALESCE(JSON_QUERY(t.AnswerKeyJson, '$.part3'), N'{}')) k
                 INNER JOIN OPENJSON(COALESCE(JSON_QUERY(p.SubmittedAnswers, '$.part3'), N'{}')) a
                     ON a.[key] = k.[key]
                 WHERE a.type IN (1, 2) AND NULLIF(LTRIM(RTRIM(a.value)), N'') IS NOT NULL)
        FROM dbo.StudentProgress p
        LEFT JOIN dbo.Topics t ON t.TopicID = p.TopicID
    )
    UPDATE p
    SET CompletionPercent = CASE
        WHEN m.TotalUnits > 0 THEN ROUND(100.0 * m.AnsweredUnits / m.TotalUnits, 2)
        ELSE 0
    END
    FROM dbo.StudentProgress p
    INNER JOIN AnswerMetrics m ON m.ProgressID = p.ProgressID;
END;

IF OBJECT_ID(N'dbo.HomeworkSubmissions', N'U') IS NULL
BEGIN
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
END;

IF COL_LENGTH(N'dbo.StudentProgress', N'SubmittedAnswers') IS NOT NULL
BEGIN
    INSERT INTO dbo.HomeworkSubmissions
        (StudentID, TopicID, AnswersJson, ScorePercent, SubmittedAt)
    SELECT p.StudentID, p.TopicID, p.SubmittedAnswers, p.ScorePercent, p.SubmittedAt
    FROM dbo.StudentProgress p
    WHERE p.IsHomeworkSubmitted = 1
      AND NOT EXISTS (
          SELECT 1
          FROM dbo.HomeworkSubmissions h
          WHERE h.StudentID = p.StudentID
            AND h.TopicID = p.TopicID
            AND (h.SubmittedAt = p.SubmittedAt OR (h.SubmittedAt IS NULL AND p.SubmittedAt IS NULL))
            AND (h.AnswersJson = p.SubmittedAnswers OR (h.AnswersJson IS NULL AND p.SubmittedAnswers IS NULL))
      );

    ALTER TABLE dbo.StudentProgress DROP COLUMN SubmittedAnswers;
END;

IF NOT EXISTS (
    SELECT 1 FROM sys.indexes
    WHERE object_id = OBJECT_ID(N'dbo.HomeworkSubmissions')
      AND name = N'IX_HomeworkSubmissions_StudentTopic_SubmittedAt'
)
BEGIN
    CREATE INDEX IX_HomeworkSubmissions_StudentTopic_SubmittedAt
        ON dbo.HomeworkSubmissions (StudentID, TopicID, SubmittedAt DESC);
END;

COMMIT TRANSACTION;
GO
