# Đặc tả yêu cầu phần mềm (SRS) - Math12 Adaptive Workspace

Tài liệu này là bản chi tiết của mục 4.2 trong README. Cập nhật mỗi chu kỳ phát triển.

## 1. Phạm vi
Hệ thống quản lý học tập cho Lớp Toán 12 Thầy Kiệt: cây học liệu 4 cấp, theo dõi hành vi học, chấm BTVN tự động, mở khóa đáp án chép tay có điều kiện.

## 2. Yêu cầu chức năng
| Mã | Nội dung | Trạng thái |
| :-- | :-- | :-- |
| FR1 | Cây học liệu động Courses > Chapters > Topics > Documents | Khung đã có (`GET /courses/tree`) |
| FR2 | Telemetry: tăng `ViewCount`, cập nhật `LastAccessed` | Khung đã có (`GET /topics/:id/documents`) |
| FR3 | Chấm 3 phần THPTQG (ABCD, Đúng/Sai lũy tiến, Trả lời ngắn) | Hàm chấm + unit test đã có |
| FR4 | Mở khóa đáp án chép tay sau khi nộp BTVN (kiểm tra ở backend) | Khung đã có |
| FR5 | Dashboard giáo viên lọc theo lớp VIP 12 / PRO 12 | Khung đã có (`GET /admin/analytics`) |

## 3. Yêu cầu phi chức năng
- NFR1: PDF đáp án chép tay nén còn <= 5 MB/file (`scripts/compress_pdf.py`).
- NFR2: API chấm bài < 1.0 giây; không lộ `FileURL` đáp án khi chưa nộp bài.

## 4. Quy tắc chấm điểm (cần thầy xác nhận)
- Phần I: mỗi câu đúng được `0.25` điểm (cấu hình ở `backend/src/services/grading.js`).
- Phần II: mỗi câu 4 ý, đúng 1 ý = 0.1, 2 ý = 0.25, 3 ý = 0.5, 4 ý = 1.0.
- Phần III: mỗi câu đúng được `0.5` điểm.
- `CompletionPercent` = điểm đạt / điểm tối đa của đề đó.

## 5. Việc cần làm tiếp
- Nạp danh sách chuyên đề Khóa I (IA..IF) vào `database/seed_data.sql`.
- Nạp đáp án chuẩn (`AnswerKeyJson`) cho từng chuyên đề.
- Trang đăng nhập học sinh thật, thay tài khoản demo.
