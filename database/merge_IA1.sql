-- Optional, idempotent IA1 sample repair. The canonical install uses seed_data.sql.
USE EdtechMath12;
GO

IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Chapters', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Topics', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Documents', N'U') IS NULL
BEGIN
    ;THROW 51021, 'Run database/schema.sql (or the database migration) before this helper.', 1;
END;
GO

MERGE dbo.Courses AS target
USING (VALUES ('I', N'KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO', 2, 1))
    AS source (CourseID, CourseName, DisplayOrder, IsActive)
ON target.CourseID = source.CourseID
WHEN MATCHED THEN UPDATE SET
    CourseName = source.CourseName, DisplayOrder = source.DisplayOrder, IsActive = source.IsActive
WHEN NOT MATCHED THEN INSERT (CourseID, CourseName, DisplayOrder, IsActive)
    VALUES (source.CourseID, source.CourseName, source.DisplayOrder, source.IsActive);
GO

MERGE dbo.Chapters AS target
USING (VALUES ('IA', 'I', N'CHƯƠNG 1: ỨNG DỤNG ĐẠO HÀM ĐỂ KHẢO SÁT VÀ VẼ ĐỒ THỊ HÀM SỐ', 1, 1))
    AS source (ChapterID, CourseID, ChapterName, DisplayOrder, IsActive)
ON target.ChapterID = source.ChapterID
WHEN MATCHED THEN UPDATE SET
    CourseID = source.CourseID, ChapterName = source.ChapterName,
    DisplayOrder = source.DisplayOrder, IsActive = source.IsActive
WHEN NOT MATCHED THEN INSERT (ChapterID, CourseID, ChapterName, DisplayOrder, IsActive)
    VALUES (source.ChapterID, source.CourseID, source.ChapterName, source.DisplayOrder, source.IsActive);
GO

MERGE dbo.Topics AS target
USING (VALUES ('IA1', 'IA', N'CÁC BÀI TOÁN TỐI ƯU HÓA VỀ KINH TẾ', 1, 1))
    AS source (TopicID, ChapterID, TopicName, DisplayOrder, IsActive)
ON target.TopicID = source.TopicID
WHEN MATCHED THEN UPDATE SET
    ChapterID = source.ChapterID, TopicName = source.TopicName,
    DisplayOrder = source.DisplayOrder, IsActive = source.IsActive
WHEN NOT MATCHED THEN INSERT (TopicID, ChapterID, TopicName, DisplayOrder, IsActive)
    VALUES (source.TopicID, source.ChapterID, source.TopicName, source.DisplayOrder, source.IsActive);
GO

UPDATE dbo.Topics
SET AnswerKeyJson = N'{
  "part1": { "1": "A", "2": "C" },
  "part2": { "1": [true, false, true, true] },
  "part3": { "1": "3.5" }
}'
WHERE TopicID = 'IA1' AND AnswerKeyJson IS NULL;
GO

INSERT INTO dbo.Documents (TopicID, DocType, FileName, FileURL, FileSizeKB, IsActive)
SELECT source.TopicID, source.DocType, source.FileName, source.FileURL, source.FileSizeKB, 1
FROM (VALUES
    ('IA1', 'nen_tang', N'NỀN TẢNG IA1.pdf', '/storage/I/IA/IA1/NEN_TANG_IA1.pdf', 300),
    ('IA1', 'luyen_tap', N'LUYỆN TẬP IA1.pdf', '/storage/I/IA/IA1/LUYEN_TAP_IA1.pdf', 220),
    ('IA1', 'dap_an_nen_tang', N'ĐÁP ÁN NỀN TẢNG IA1.pdf', '/storage/I/IA/IA1/COMPRESSED_DAP_AN_NEN_TANG_IA1.pdf', 3500),
    ('IA1', 'dap_an_luyen_tap', N'ĐÁP ÁN LUYỆN TẬP IA1.pdf', '/storage/I/IA/IA1/COMPRESSED_DAP_AN_LUYEN_TAP_IA1.pdf', 3100)
) AS source (TopicID, DocType, FileName, FileURL, FileSizeKB)
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.Documents AS existing
    WHERE existing.TopicID = source.TopicID AND existing.DocType = source.DocType
);
GO
