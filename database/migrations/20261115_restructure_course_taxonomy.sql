USE EdtechMath12;
GO

SET XACT_ABORT ON;
GO

IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL OR OBJECT_ID(N'dbo.Chapters', N'U') IS NULL
BEGIN
    ;THROW 51020, 'dbo.Courses or dbo.Chapters does not exist. Run database/schema.sql first.', 1;
END;

BEGIN TRANSACTION;

MERGE dbo.Courses AS t
USING (VALUES
    ('P2', N'DỰ ĐOÁN TRỌNG TÂM PHẦN II: ĐÚNG SAI TRONG ĐỀ THI THPTQG', 5),
    ('P3', N'DỰ ĐOÁN TRỌNG TÂM PHẦN III: TRẢ LỜI NGẮN TRONG ĐỀ THI THPTQG', 6),
    ('DE_SO', N'CHỮA ĐỀ THI THPTQG CÁC TRƯỜNG - SỞ', 7)
) AS s(CourseID, CourseName, DisplayOrder)
ON t.CourseID = s.CourseID
WHEN MATCHED THEN
    UPDATE SET CourseName = s.CourseName, DisplayOrder = s.DisplayOrder, IsActive = 1
WHEN NOT MATCHED THEN
    INSERT (CourseID, CourseName, DisplayOrder)
    VALUES (s.CourseID, s.CourseName, s.DisplayOrder);

UPDATE dbo.Chapters SET CourseID = 'P2' WHERE ChapterID = 'E_P2';
UPDATE dbo.Chapters SET CourseID = 'P3' WHERE ChapterID = 'E_P3';
UPDATE dbo.Chapters SET CourseID = 'DE_SO' WHERE ChapterID = 'T_SO';

UPDATE dbo.Chapters SET IsActive = 0 WHERE ChapterID = 'T_DE';

COMMIT TRANSACTION;
GO
