-- Read-only verification helper. The canonical installation scripts are schema.sql and seed_data.sql.
USE EdtechMath12;
GO

SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'dbo'
  AND TABLE_NAME IN ('ClassGroups', 'Students', 'Courses', 'Chapters', 'Topics', 'Documents', 'StudentProgress', 'HomeworkSubmissions')
ORDER BY TABLE_NAME;

SELECT TABLE_NAME, COLUMN_NAME, IS_NULLABLE, DATA_TYPE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'dbo'
  AND ((TABLE_NAME = 'Topics' AND COLUMN_NAME = 'AnswerKeyJson')
    OR (TABLE_NAME = 'Documents' AND COLUMN_NAME IN ('DocType', 'FileName', 'FileURL', 'IsActive'))
    OR (TABLE_NAME = 'StudentProgress' AND COLUMN_NAME IN ('CompletionPercent', 'ScorePercent'))
    OR (TABLE_NAME = 'Students' AND COLUMN_NAME IN ('Username', 'IsActive')))
ORDER BY TABLE_NAME, ORDINAL_POSITION;

SELECT DocType, COUNT(*) AS InvalidDocumentCount
FROM dbo.Documents
WHERE DocType NOT IN ('nen_tang', 'luyen_tap', 'dap_an_nen_tang', 'dap_an_luyen_tap')
GROUP BY DocType;
GO