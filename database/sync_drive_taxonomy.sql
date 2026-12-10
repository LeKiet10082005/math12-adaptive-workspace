USE EdtechMath12;
GO

SET XACT_ABORT ON;
GO

IF OBJECT_ID(N'dbo.Courses', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Chapters', N'U') IS NULL
   OR OBJECT_ID(N'dbo.Topics', N'U') IS NULL
BEGIN
    ;THROW 51020, 'Required taxonomy tables are missing. Run database/schema.sql first.', 1;
END;
GO

BEGIN TRY
    BEGIN TRANSACTION;

    MERGE dbo.Courses AS target
    USING (VALUES
        ('K', N'KHÓA K: KIẾN THỨC NỀN TẢNG', 1),
        ('I', N'KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO', 2),
        ('E', N'KHÓA E: TỔNG ÔN TRỌNG ĐIỂM', 3),
        ('T', N'KHÓA T: LUYỆN ĐỀ THỰC CHIẾN PHÒNG THI', 4),
        ('P2', N'DỰ ĐOÁN TRỌNG TÂM PHẦN II: ĐÚNG SAI TRONG ĐỀ THI THPTQG', 5),
        ('P3', N'DỰ ĐOÁN TRỌNG TÂM PHẦN III: TRẢ LỜI NGẮN TRONG ĐỀ THI THPTQG', 6),
        ('DE_SO', N'CHỮA ĐỀ THI THPTQG CÁC TRƯỜNG - SỞ', 7)
    ) AS source (CourseID, CourseName, DisplayOrder)
    ON target.CourseID = source.CourseID
    WHEN MATCHED THEN
        UPDATE SET
            CourseName = source.CourseName,
            DisplayOrder = source.DisplayOrder,
            IsActive = 1
    WHEN NOT MATCHED THEN
        INSERT (CourseID, CourseName, DisplayOrder, IsActive)
        VALUES (source.CourseID, source.CourseName, source.DisplayOrder, 1);

    UPDATE dbo.Courses
       SET IsActive = 0
     WHERE CourseID NOT IN ('K', 'I', 'E', 'T', 'P2', 'P3', 'DE_SO')
       AND IsActive <> 0;

    MERGE dbo.Chapters AS target
    USING (VALUES
        ('KA', 'K', N'CHƯƠNG 1: ỨNG DỤNG ĐẠO HÀM ĐỂ KHẢO SÁT VÀ VẼ ĐỒ THỊ HÀM SỐ', 1, 1),
        ('KB', 'K', N'CHƯƠNG 2: CÁC SỐ ĐẶC TRƯNG ĐO MỨC ĐỘ PHÂN TÁN CỦA MẪU SỐ LIỆU GHÉP NHÓM', 2, 1),
        ('KC', 'K', N'CHƯƠNG 3: NGUYÊN HÀM - TÍCH PHÂN', 3, 1),
        ('KD', 'K', N'CHƯƠNG 4: XÁC SUẤT CÓ ĐIỀU KIỆN - XÁC SUẤT TOÀN PHẦN VÀ CÔNG THỨC BAYES', 4, 1),
        ('KE', 'K', N'CHƯƠNG 1: VECTƠ VÀ HỆ TRỤC TỌA ĐỘ TRONG KHÔNG GIAN', 5, 1),
        ('KF', 'K', N'CHƯƠNG 2: PHƯƠNG PHÁP TỌA ĐỘ TRONG KHÔNG GIAN', 6, 1),
        ('IA', 'I', N'CHƯƠNG 1: ỨNG DỤNG ĐẠO HÀM ĐỂ KHẢO SÁT VÀ VẼ ĐỒ THỊ HÀM SỐ', 1, 1),
        ('IB', 'I', N'CHƯƠNG 2: CÁC SỐ ĐẶC TRƯNG ĐO MỨC ĐỘ PHÂN TÁN CỦA MẪU SỐ LIỆU GHÉP NHÓM', 2, 1),
        ('IC', 'I', N'CHƯƠNG 3: NGUYÊN HÀM - TÍCH PHÂN', 3, 1),
        ('ID', 'I', N'CHƯƠNG 4: XÁC SUẤT CÓ ĐIỀU KIỆN - XÁC SUẤT TOÀN PHẦN VÀ CÔNG THỨC BAYES', 4, 1),
        ('I_THXS', 'I', N'CHINH PHỤC TỔ HỢP & XÁC SUẤT LỚP 10 - 11', 5, 1),
        ('IE', 'I', N'CHƯƠNG 1: VECTƠ VÀ HỆ TRỤC TỌA ĐỘ TRONG KHÔNG GIAN', 6, 1),
        ('IF', 'I', N'CHƯƠNG 2: PHƯƠNG PHÁP TỌA ĐỘ TRONG KHÔNG GIAN', 7, 1),
        ('E1', 'E', N'TỔNG ÔN CHƯƠNG 1: HÀM SỐ', 1, 1),
        ('E2', 'E', N'TỔNG ÔN CHƯƠNG 2: THỐNG KÊ', 2, 1),
        ('E3', 'E', N'TỔNG ÔN GÓC TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN', 3, 1),
        ('E4', 'E', N'TỔNG ÔN KHOẢNG CÁCH TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN', 4, 1),
        ('E5', 'E', N'TỔNG ÔN DÃY SỐ, CẤP SỐ CỘNG & CẤP SỐ NHÂN', 5, 1),
        ('E6', 'E', N'TỔNG ÔN LƯỢNG GIÁC', 6, 1),
        ('E7', 'E', N'TỔNG ÔN MŨ, LOGARIT', 7, 1),
        ('TK1', 'T', N'BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 8 - 8,5 ĐIỂM', 1, 1),
        ('TK2', 'T', N'BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 9 - 9,5 ĐIỂM', 2, 1),
        ('E_P2', 'P2', N'DỰ ĐOÁN TRỌNG TÂM PHẦN II: ĐÚNG SAI TRONG ĐỀ THI THPTQG', 1, 1),
        ('E_P3', 'P3', N'DỰ ĐOÁN TRỌNG TÂM PHẦN III: TRẢ LỜI NGẮN TRONG ĐỀ THI THPTQG', 1, 1),
        ('T_SO', 'DE_SO', N'CHỮA ĐỀ THI THPTQG CÁC TRƯỜNG - SỞ', 1, 1),
        ('T_DE', 'T', N'Bộ đề luyện thi thực chiến chuẩn cấu trúc phòng thi', 1, 0)
    ) AS source (ChapterID, CourseID, ChapterName, DisplayOrder, IsActive)
    ON target.ChapterID = source.ChapterID
    WHEN MATCHED THEN
        UPDATE SET
            CourseID = source.CourseID,
            ChapterName = source.ChapterName,
            DisplayOrder = source.DisplayOrder,
            IsActive = source.IsActive
    WHEN NOT MATCHED THEN
        INSERT (ChapterID, CourseID, ChapterName, DisplayOrder, IsActive)
        VALUES (source.ChapterID, source.CourseID, source.ChapterName, source.DisplayOrder, source.IsActive);

    MERGE dbo.Topics AS target
    USING (VALUES
        ('KA1', 'KA', N'TÍNH ĐƠN ĐIỆU VÀ CỰC TRỊ CỦA HÀM SỐ', 1, 1),
        ('KA2', 'KA', N'GIÁ TRỊ LỚN NHẤT VÀ GIÁ TRỊ NHỎ NHẤT CỦA HÀM SỐ', 2, 1),
        ('KA3', 'KA', N'ĐƯỜNG TIỆM CẬN CỦA ĐỒ THỊ HÀM SỐ', 3, 1),
        ('KA4', 'KA', N'KHẢO SÁT SỰ BIẾN THIÊN VÀ VẼ ĐỒ THỊ CỦA HÀM SỐ', 4, 1),
        ('KA5', 'KA', N'ỨNG DỤNG ĐẠO HÀM ĐỂ GIẢI QUYẾT MỘT SỐ VẤN ĐỀ LIÊN QUAN ĐẾN THỰC TIỄN', 5, 1),
        ('KB1', 'KB', N'KHOẢNG BIẾN THIÊN VÀ KHOẢNG TỨ PHÂN VỊ', 1, 1),
        ('KB2', 'KB', N'PHƯƠNG SAI VÀ ĐỘ LỆCH CHUẨN', 2, 1),
        ('KC1', 'KC', N'NGUYÊN HÀM', 1, 1),
        ('KC2', 'KC', N'TÍCH PHÂN', 2, 1),
        ('KC3', 'KC', N'ỨNG DỤNG TÍCH PHÂN TÍNH DIỆN TÍCH HÌNH PHẲNG', 3, 1),
        ('KC4', 'KC', N'ỨNG DỤNG TÍCH PHÂN TÍNH THỂ TÍCH', 4, 1),
        ('KD1', 'KD', N'XÁC SUẤT CÓ ĐIỀU KIỆN', 1, 1),
        ('KD2', 'KD', N'CÔNG THỨC XÁC SUẤT TOÀN PHẦN VÀ CÔNG THỨC BAYES', 2, 1),
        ('KE1', 'KE', N'VECTƠ TRONG KHÔNG GIAN', 1, 1),
        ('KE2', 'KE', N'HỆ TRỤC TỌA ĐỘ TRONG KHÔNG GIAN', 2, 1),
        ('KE3', 'KE', N'BIỂU THỨC TỌA ĐỘ CỦA CÁC PHÉP TOÁN VECTƠ', 3, 1),
        ('KF1', 'KF', N'PHƯƠNG TRÌNH MẶT PHẲNG', 1, 1),
        ('KF2', 'KF', N'PHƯƠNG TRÌNH ĐƯỜNG THẲNG TRONG KHÔNG GIAN', 2, 1),
        ('KF3', 'KF', N'CÔNG THỨC TÍNH GÓC TRONG KHÔNG GIAN', 3, 1),
        ('KF4', 'KF', N'PHƯƠNG TRÌNH MẶT CẦU', 4, 1),
        ('EP2_01', 'E_P2', N'Chuyên đề Đúng/Sai trọng tâm 01', 1, 1),
        ('EP3_01', 'E_P3', N'Chuyên đề Trả lời ngắn trọng tâm 01', 1, 1),
        ('TDE_01', 'T_DE', N'Đề luyện thi thực chiến 01', 1, 1),
        ('TSO_01', 'T_SO', N'Chữa đề thi thử Sở / Trường 01', 1, 1),
        ('IA1', 'IA', N'CÁC BÀI TOÁN TỐI ƯU HÓA VỀ KINH TẾ', 1, 1),
        ('IA2', 'IA', N'CÁC BÀI TOÁN TỐI ƯU HÓA VỀ TỐC ĐỘ THAY ĐỔI CỦA MỘT ĐẠI LƯỢNG', 2, 1),
        ('IA3', 'IA', N'CÁC BÀI TOÁN TỐI ƯU HÓA VỀ HÌNH HỌC', 3, 1),
        ('IA4', 'IA', N'CÁC BÀI TOÁN THỰC TẾ VỀ KHẢO SÁT ĐỒ THỊ HÀM SỐ', 4, 1),
        ('IB1', 'IB', N'MẪU SỐ LIỆU BỊ KHUYẾT', 1, 1),
        ('IB2', 'IB', N'XÁC SUẤT CỔ ĐIỂN LỒNG GHÉP TRONG CÁC CÂU HỎI THỐNG KÊ', 2, 1),
        ('IC1', 'IC', N'ỨNG DỤNG CỦA NGUYÊN HÀM & TÍCH PHÂN TRONG CÁC BÀI TOÁN CHUYỂN ĐỘNG', 1, 1),
        ('IC2', 'IC', N'ỨNG DỤNG CỦA NGUYÊN HÀM & TÍCH PHÂN TRONG CÁC BÀI TOÁN VỀ TỐC ĐỘ THAY ĐỔI CỦA MỘT ĐẠI LƯỢNG', 2, 1),
        ('IC3', 'IC', N'ỨNG DỤNG THỰC TẾ CỦA TÍCH PHÂN TRONG VIỆC TÍNH DIỆN TÍCH HÌNH PHẲNG', 3, 1),
        ('IC4', 'IC', N'ỨNG DỤNG THỰC TẾ CỦA TÍCH PHÂN TRONG VIỆC TÍNH THỂ TÍCH VẬT THỂ', 4, 1),
        ('ID1', 'ID', N'CÁC BÀI TOÁN VỀ DI CHUYỂN ĐỒ VẬT', 1, 1),
        ('ID2', 'ID', N'CÁC BÀI TOÁN NHIỀU BIẾN CỐ LỒNG GHÉP PHỨC TẠP', 2, 1),
        ('IE1', 'IE', N'CÁC BÀI TOÁN VỀ TỔNG HỢP LỰC', 1, 1),
        ('IE2', 'IE', N'VECTƠ VẬN TỐC TRONG CÁC BÀI TOÁN CHUYỂN ĐỘNG', 2, 1),
        ('IE3', 'IE', N'GẮN TRỤC TỌA ĐỘ GIẢI QUYẾT CÁC BÀI TOÁN THỰC TẾ', 3, 1),
        ('IE4', 'IE', N'TÂM TỈ CỰ TRONG KHÔNG GIAN', 4, 1),
        ('IE5', 'IE', N'CÁC BÀI TOÁN CỰC TRỊ VỀ TỔNG MIN & HIỆU MAX', 5, 1),
        ('IF1', 'IF', N'CỰC TRỊ THUẦN TÚY VỀ GÓC - KHOẢNG CÁCH TRONG OXYZ', 1, 1)
    ) AS source (TopicID, ChapterID, TopicName, DisplayOrder, IsActive)
    ON target.TopicID = source.TopicID
    WHEN MATCHED THEN
        UPDATE SET
            ChapterID = source.ChapterID,
            TopicName = source.TopicName,
            DisplayOrder = source.DisplayOrder,
            IsActive = source.IsActive
    WHEN NOT MATCHED THEN
        INSERT (TopicID, ChapterID, TopicName, DisplayOrder, IsActive)
        VALUES (source.TopicID, source.ChapterID, source.TopicName, source.DisplayOrder, source.IsActive);

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO

SELECT
    c.CourseID,
    c.CourseName,
    ch.ChapterID,
    ch.ChapterName,
    t.TopicID,
    t.TopicName
FROM dbo.Courses AS c
LEFT JOIN dbo.Chapters AS ch
    ON ch.CourseID = c.CourseID AND ch.IsActive = 1
LEFT JOIN dbo.Topics AS t
    ON t.ChapterID = ch.ChapterID AND t.IsActive = 1
WHERE c.IsActive = 1
ORDER BY c.DisplayOrder, ch.DisplayOrder, t.DisplayOrder;
GO
