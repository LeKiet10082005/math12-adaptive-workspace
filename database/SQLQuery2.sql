-- Read-only verification helper. Run seed_data.sql to load canonical taxonomy and sample data.
USE EdtechMath12;
GO

SELECT CourseID, CourseName, DisplayOrder, IsActive
FROM dbo.Courses
ORDER BY DisplayOrder;

SELECT GroupName
FROM dbo.ClassGroups
ORDER BY GroupName;

SELECT t.TopicID, t.TopicName,
       MAX(ISJSON(t.AnswerKeyJson)) AS HasValidAnswerKeyJson,
       COUNT(d.DocumentID) AS DocumentCount,
       SUM(CASE WHEN d.DocType = 'nen_tang' THEN 1 ELSE 0 END) AS FoundationCount,
       SUM(CASE WHEN d.DocType = 'luyen_tap' THEN 1 ELSE 0 END) AS PracticeCount,
       SUM(CASE WHEN d.DocType = 'dap_an_nen_tang' THEN 1 ELSE 0 END) AS FoundationAnswerCount,
       SUM(CASE WHEN d.DocType = 'dap_an_luyen_tap' THEN 1 ELSE 0 END) AS PracticeAnswerCount
FROM dbo.Topics AS t
LEFT JOIN dbo.Documents AS d ON d.TopicID = t.TopicID AND d.IsActive = 1
WHERE t.TopicID IN ('KA1', 'IA1')
GROUP BY t.TopicID, t.TopicName
ORDER BY t.TopicID;
GO
