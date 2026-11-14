# Đặc tả yêu cầu phần mềm (SRS) - Math12 Adaptive Workspace

Tài liệu này là bản chi tiết của mục 4.2 trong README. Cập nhật mỗi chu kỳ phát triển.

## 1. Phạm vi
Hệ thống quản lý học tập cho Lớp Toán 12 Thầy Kiệt: cây học liệu 4 cấp, theo dõi hành vi học, chấm BTVN tự động, mở khóa đáp án chép tay có điều kiện.

### 1.1. Domain Taxonomy đã xác nhận

`Courses` là 7 thư mục cấp 1 ngang hàng: `K`, `I`, `E`, `T`, `P2`, `P3`, `DE_SO`. P2/P3/DE_SO không nằm bên trong E hoặc T. `E1`..`E7` là các `Chapters` trực tiếp của E; `TK1` và `TK2` là các `Chapters` trực tiếp của T. Topics là cấp kế tiếp khi danh sách bài/đề thực tế được cung cấp. Các mã lịch sử `E_P2`, `E_P3`, `T_SO` được giữ làm khóa chapter nội bộ khi chuyển dữ liệu sang Course gốc tương ứng; `T_DE` cũ được ẩn, không xóa, vì chưa xác định thuộc TK1 hay TK2.

Mã Course dài nhất hiện tại là `DE_SO` (5 ký tự), phù hợp với `CourseID VARCHAR(5)`; `ChapterID VARCHAR(10)` đủ cho các mã chapter hiện tại.

| Course | Chapter | Tên thư mục/chương |
| --- | --- | --- |
| E | E1 | TỔNG ÔN CHƯƠNG 1: HÀM SỐ |
| E | E2 | TỔNG ÔN CHƯƠNG 2: THỐNG KÊ |
| E | E3 | TỔNG ÔN GÓC TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN |
| E | E4 | TỔNG ÔN KHOẢNG CÁCH TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN |
| E | E5 | TỔNG ÔN DÃY SỐ, CẤP SỐ CỘNG & CẤP SỐ NHÂN |
| E | E6 | TỔNG ÔN LƯỢNG GIÁC |
| E | E7 | TỔNG ÔN MŨ, LOGARIT |
| T | TK1 | BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 8 - 8,5 ĐIỂM |
| T | TK2 | BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 9 - 9,5 ĐIỂM |

## 2. Yêu cầu chức năng

Trạng thái sử dụng: `Accepted` = quy tắc được xác nhận; `Implemented` = đã có trong code/schema nhưng còn mức kiểm chứng được ghi rõ; `Implemented, unverified` = có đường đi trong mã nhưng chưa có đủ kiểm thử nghiệm thu; `Needs definition` = chưa đủ chi tiết để triển khai.

| Mã | Nội dung | Trạng thái |
| :-- | :-- | :-- |
| FR1 | Cây học liệu động Courses > Chapters > Topics > Documents | Implemented, unverified (`GET /courses/tree`) |
| FR2 | Ghi nhận lượt xem và lần truy cập gần nhất | Implemented, unverified (`GET /topics/:id/documents`); định nghĩa sự kiện telemetry cần chốt |
| FR3 | Chấm 3 phần THPTQG (ABCD, Đúng/Sai lũy tiến, Trả lời ngắn) | Implemented; grading unit tests đạt, API/DB chưa nghiệm thu integration |
| FR4 | Từ chối bài nộp rỗng; chỉ mở đáp án sau bài có ít nhất một câu trả lời; cho nộp lại và giữ lịch sử từng lần nộp | Implemented; unit tests đạt, cần kiểm thử integration với SQL Server |
| FR5 | Dashboard giáo viên lọc theo lớp VIP 12 / PRO 12 | Implemented, unverified (`GET /admin/analytics`) |
| FR6 | Khuyến nghị chuyên đề/luyện tập tiếp theo dựa trên điểm và lịch sử làm bài | Accepted behavior; Needs definition (ngưỡng/xếp hạng, giải thích và quyền kiểm soát giáo viên) |
| FR7 | Lưu riêng tỷ lệ điền câu trả lời và tỷ lệ điểm; giữ ScorePercent cao nhất trong StudentProgress | Implemented trong schema/API; UI chưa dùng riêng hai chỉ số |

## 3. Yêu cầu phi chức năng
- NFR1: PDF đáp án chép tay nén còn <= 5 MB/file (`scripts/compress_pdf.py`); cần đo trên toàn bộ PDF thật và kiểm tra khả năng đọc.
- NFR2: API chấm bài < 1.0 giây; không lộ `FileURL` đáp án khi chưa đủ điều kiện mở khóa. Thời gian và luồng mở khóa chưa được kiểm thử integration/tải.

## 4. Quy tắc chấm điểm (đã xác nhận)

Các quy tắc dưới đây được chủ dự án xác nhận là chính thức ngày 2026-11-15.

- Phần I: mỗi câu đúng được `0.25` điểm (cấu hình ở `backend/src/services/grading.js`).
- Phần II: mỗi câu 4 ý, đúng 1 ý = 0.1, 2 ý = 0.25, 3 ý = 0.5, 4 ý = 1.0.
- Phần III: mỗi câu đúng được `0.5` điểm.
- Câu trả lời số đúng khi sai số tuyệt đối `< 1e-6`; hỗ trợ dấu phẩy thập phân.
- Từ chối bài nộp rỗng. Bài có ít nhất một câu trả lời hợp lệ mới mở khóa đáp án; cho phép nộp lại và giữ lịch sử tất cả các lần nộp. `false` ở ý Đúng/Sai và giá trị `0` là câu trả lời hợp lệ.
- Theo dõi riêng tỷ lệ hoàn thành và tỷ lệ điểm. `CompletionPercent` = số ô trả lời đã điền / tổng ô trả lời của lần nộp mới nhất (mỗi ý Đúng/Sai là một ô); `ScorePercent` = điểm cao nhất / điểm tối đa.
- Mỗi lần nộp hợp lệ được append vào `HomeworkSubmissions`; cập nhật `StudentProgress` và ghi attempt trong cùng transaction.
- MVP khuyến nghị chuyên đề/luyện tập tiếp theo dựa trên điểm và lịch sử làm bài; ngưỡng, giải thích khuyến nghị và quyền giáo viên cần thiết kế.
- Bộ loại tài liệu MVP gồm `nen_tang`, `luyen_tap`, `dap_an_nen_tang`, `dap_an_luyen_tap`; chạy `database/migrations/20261115_remove_co_bia_doc_type.sql` để cập nhật database hiện hữu. Migration dừng nếu còn bản ghi `co_bia`, không xóa dữ liệu âm thầm.

## 5. Việc cần làm tiếp
- Chốt ngưỡng và giải thích khuyến nghị adaptive; xác định sự kiện telemetry được đếm.
- Chạy cả ba migration trên database staging/backup; xác nhận backfill `ScorePercent`, `CompletionPercent`, lịch sử submission cũ và việc archive T_DE.
- Thêm integration tests với SQL Server cho transaction, rollback, điều kiện mở khóa và bảo toàn attempt; kiểm thử dashboard.
- Nạp danh sách chuyên đề Khóa I (IA..IF) và đáp án chuẩn (`AnswerKeyJson`) sau khi quy trình quản trị học liệu được chốt.
- Hoàn thiện vòng đời tài khoản học sinh thật và thay tài khoản demo.
