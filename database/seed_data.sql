/* =====================================================================
   EdtechMath12 - seed_data.sql
   Nạp cây học liệu mẫu. Tài khoản demo được tạo bằng: npm run seed:users (trong backend)
   vì mật khẩu cần băm bcrypt. Chạy lại an toàn (dùng MERGE).
   ===================================================================== */
USE EdtechMath12;
GO

MERGE dbo.ClassGroups AS t
USING (VALUES (N'VIP 12'), (N'PRO 12')) AS s(GroupName) ON t.GroupName = s.GroupName
WHEN NOT MATCHED THEN INSERT (GroupName) VALUES (s.GroupName);
GO

MERGE dbo.Courses AS t
USING (VALUES
  ('K', N'KHÓA K: KIẾN THỨC NỀN TẢNG', 1),
  ('I', N'KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO', 2),
  ('E', N'KHÓA E: TỔNG ÔN TRỌNG ĐIỂM', 3),
  ('T', N'KHÓA T: LUYỆN ĐỀ THỰC CHIẾN PHÒNG THI', 4)
) AS s(CourseID, CourseName, DisplayOrder) ON t.CourseID = s.CourseID
WHEN NOT MATCHED THEN INSERT (CourseID, CourseName, DisplayOrder) VALUES (s.CourseID, s.CourseName, s.DisplayOrder);
GO

/* TODO: thêm IA..IF khi có tên chương Khóa I */
MERGE dbo.Chapters AS t
USING (VALUES
  ('KA', 'K', N'Chương 1: Ứng dụng đạo hàm', 1),
  ('KB', 'K', N'Chương 2: Mẫu số liệu ghép nhóm', 2),
  ('KC', 'K', N'Chương 3: Nguyên hàm - Tích phân', 3),
  ('KD', 'K', N'Chương 4: Xác suất có điều kiện và công thức Bayes', 4),
  ('KE', 'K', N'Chương 1 (Hình học): Vectơ trong không gian', 5),
  ('KF', 'K', N'Chương 2 (Hình học): Phương pháp tọa độ Oxyz', 6),
  ('E_P2','E', N'Dự đoán trọng tâm phần II: Đúng sai trong đề thi THPTQG', 1),
  ('E_P3','E', N'Dự đoán trọng tâm phần III: Trả lời ngắn trong đề thi THPTQG', 2),
  ('T_DE','T', N'Bộ đề thực chiến chuẩn cấu trúc phòng thi', 1),
  ('T_SO','T', N'Chữa đề thi THPTQG các trường - sở', 2)
) AS s(ChapterID, CourseID, ChapterName, DisplayOrder) ON t.ChapterID = s.ChapterID
WHEN NOT MATCHED THEN INSERT (ChapterID, CourseID, ChapterName, DisplayOrder)
     VALUES (s.ChapterID, s.CourseID, s.ChapterName, s.DisplayOrder);
GO

MERGE dbo.Topics AS t
USING (VALUES
  ('KA1','KA',N'Đồng biến, nghịch biến và cực trị',1),
  ('KA2','KA',N'GTLN và GTNN',2),
  ('KA3','KA',N'Đường tiệm cận',3),
  ('KA4','KA',N'Khảo sát và vẽ đồ thị',4),
  ('KA5','KA',N'Bài toán tối ưu thực tiễn',5),
  ('KB1','KB',N'Khoảng biến thiên và tứ phân vị',1),
  ('KB2','KB',N'Phương sai và độ lệch chuẩn',2),
  ('KC1','KC',N'Mở đầu nguyên hàm',1),
  ('KC2','KC',N'Mở đầu tích phân',2),
  ('KC3','KC',N'Ứng dụng tính diện tích',3),
  ('KC4','KC',N'Ứng dụng tính thể tích',4),
  ('KD1','KD',N'Xác suất có điều kiện',1),
  ('KD2','KD',N'Xác suất toàn phần và công thức Bayes',2),
  ('KE1','KE',N'Vectơ và các phép toán',1),
  ('KE2','KE',N'Hệ trục tọa độ',2),
  ('KE3','KE',N'Biểu thức tọa độ',3),
  ('KF1','KF',N'Phương trình mặt phẳng',1),
  ('KF2','KF',N'Phương trình đường thẳng',2),
  ('KF3','KF',N'Công thức tính góc trong không gian',3),
  ('KF4','KF',N'Phương trình mặt cầu',4),
  ('EP2_01','E_P2',N'Đúng sai trọng điểm 01',1),
  ('EP3_01','E_P3',N'Trả lời ngắn trọng điểm 01',1),
  ('TDE_01','T_DE',N'Đề thực chiến 01',1),
  ('TSO_01','T_SO',N'Đề thi thử Sở GD&ĐT 01',1)
) AS s(TopicID, ChapterID, TopicName, DisplayOrder) ON t.TopicID = s.TopicID
WHEN NOT MATCHED THEN INSERT (TopicID, ChapterID, TopicName, DisplayOrder)
     VALUES (s.TopicID, s.ChapterID, s.TopicName, s.DisplayOrder);
GO

/* Đáp án chuẩn MINH HỌA cho KF3 để thử chấm điểm. Thầy thay bằng đáp án thật. */
UPDATE dbo.Topics SET AnswerKeyJson = N'{
  "part1": { "1": "A", "2": "C", "3": "B" },
  "part2": { "1": [true, false, true, true] },
  "part3": { "1": "3.5", "2": "-2" }
}' WHERE TopicID = 'KF3' AND AnswerKeyJson IS NULL;
GO

/* Tệp mẫu cho KF3 với đường dẫn giả. Thay bằng file thật sau khi nén. */
IF NOT EXISTS (SELECT 1 FROM dbo.Documents WHERE TopicID = 'KF3')
INSERT INTO dbo.Documents (TopicID, DocType, FileName, FileURL, FileSizeKB) VALUES
 ('KF3','nen_tang',N'NỀN TẢNG KF3_Góc trong không gian.pdf','/files/K/KF/KF3/nen_tang.pdf',400),
 ('KF3','luyen_tap',N'LUYỆN TẬP KF3_Góc trong không gian.pdf','/files/K/KF/KF3/luyen_tap.pdf',210),
 ('KF3','dap_an_nen_tang',N'(Đáp án chép tay) NỀN TẢNG KF3_Góc trong không gian.pdf','/files/K/KF/KF3/dap_an_nen_tang.pdf',4800),
 ('KF3','dap_an_luyen_tap',N'(Đáp án chép tay) LUYỆN TẬP KF3_Góc trong không gian.pdf','/files/K/KF/KF3/dap_an_luyen_tap.pdf',4600);
GO
