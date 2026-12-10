# 📐 Math12 Adaptive Workspace (EdtechMath12 LMS)

**Hệ thống Quản lý Học tập, Phân phối Học liệu Thích ứng & Thẩm định Năng lực Môn Toán 12**  
Nền tảng EdTech cá nhân hóa được thiết kế và xây dựng dành riêng cho **Lớp Toán 12 Thầy Kiệt**, thay thế hoàn toàn phương thức lưu trữ tĩnh trên Google Drive và đồng hành cùng học sinh trong suốt lộ trình chinh phục kỳ thi THPT Quốc gia.

![License](https://img.shields.io/badge/License-MIT-green.svg)
![Database](https://img.shields.io/badge/Database-SQL_Server-red.svg)
![Backend](https://img.shields.io/badge/Backend-Node.js_%7C_Express-blue.svg)
![Pipeline](https://img.shields.io/badge/PDF_Pipeline-Python_%2B_Ghostscript-yellow.svg)
![Frontend](https://img.shields.io/badge/Frontend-React_%7C_Vite_%7C_Tailwind-black.svg)
![SDLC](https://img.shields.io/badge/SDLC-Agile_%26_Incremental-orange.svg)

> Quy trình phát triển, cổng kiểm soát theo giai đoạn và backlog nền tảng: [Engineering baseline](docs/ENGINEERING_BASELINE.md).
> Audit hồ sơ thiết kế, sơ đồ Mermaid và phác thảo luồng/màn hình: [Design audit](docs/DESIGN_AUDIT.md) · [UML/System architecture](docs/uml/README.md) · [UI/UX overview](docs/UI_UX_OVERVIEW.md).

---

## 📑 Mục lục

1. [Chạy nhanh (5 phút)](#1-chạy-nhanh-5-phút)
2. [Bài toán thực tế & Giới thiệu hệ thống](#2-bài-toán-thực-tế--giới-thiệu-hệ-thống)
3. [Cấu trúc học liệu & Quy ước mã hóa (Domain Taxonomy)](#3-cấu-trúc-học-liệu--quy-ước-mã-hóa-domain-taxonomy)
4. [Vòng đời phát triển (SDLC) & Đặc tả yêu cầu (SRS)](#4-vòng-đời-phát-triển-sdlc--đặc-tả-yêu-cầu-srs)
5. [Kiến trúc hệ thống & Cơ sở dữ liệu (`EdtechMath12`)](#5-kiến-trúc-hệ-thống--cơ-sở-dữ-liệu-edtechmath12)
6. [Yêu cầu cài đặt](#6-yêu-cầu-cài-đặt)
7. [Hướng dẫn cài đặt & Chạy chi tiết](#7-hướng-dẫn-cài-đặt--chạy-chi-tiết)
8. [Tài khoản để thử (Demo Accounts)](#8-tài-khoản-để-thử-demo-accounts)
9. [Luồng thử nhanh cho người mới (Walkthrough)](#9-luồng-thử-nhanh-cho-người-mới-walkthrough)
10. [Cấu trúc thư mục dự án](#10-cấu-trúc-thư-mục-dự-án)
11. [Danh sách API (API Endpoints)](#11-danh-sách-api-api-endpoints)
12. [Lỗi thường gặp & Cách xử lý (Troubleshooting)](#12-lỗi-thường-gặp--cách-xử-lý-troubleshooting)
13. [Hạn chế hiện tại & Hướng phát triển](#13-hạn-chế-hiện-tại--hướng-phát-triển)

---

## 1. Chạy nhanh (5 phút)

Đã cài sẵn **Node.js** và **SQL Server**? Mở **2 terminal** và thực hiện theo thứ tự:

**Bước 0: Khởi tạo Database SQL Server**
Trong SSMS, chạy `database/schema.sql`, rồi `database/seed_data.sql`. Sau đó vào `backend/`, cài dependencies, cấu hình kết nối SQL Server và chạy `npm run seed:users` để tạo tài khoản demo.

**Terminal 1: Chạy Backend API (Cổng 5000)**
```bash
cd backend
npm install
# Tạo backend/.env từ .env.example nếu file chưa tồn tại; xem mục 7.3.
npm run seed:users
npm run dev
```

**Terminal 2: Chạy Frontend Web (Cổng 5173)**
```bash
cd frontend
npm install
# Tạo file frontend/.env (xem mẫu ở mục 7.4) rồi chạy:
npm run dev
```

Mở trình duyệt truy cập **http://localhost:5173** và đăng nhập bằng các tài khoản mẫu ở [Mục 8](#8-tài-khoản-để-thử-demo-accounts).

---

## 2. Bài toán thực tế & Giới thiệu hệ thống

### 2.1. Ba điểm nghẽn của Google Drive tĩnh (Problem Statement)
Trong quá trình trực tiếp biên soạn học liệu bằng LaTeX, giảng dạy và viết lời giải chi tiết trên iPad cho học sinh lớp 12, việc quản lý tài liệu bằng Google Drive tĩnh phát sinh 3 vấn đề lớn:
1. **Thiếu dữ liệu theo dõi hành vi học tập (Lack of Learning Telemetry):** Giáo viên không biết học sinh nào đã mở thư mục chuyên đề để xem bài, xem bao nhiêu lần và tần suất học tập có đều đặn hay không.
2. **Không thẩm định được năng lực thực chất & Tình trạng xem đáp án trước (Uncontrolled Solution Access):** File **Đáp án chép tay** nằm chung thư mục với file đề bài khiến nhiều học sinh mở xem lời giải ngay mà không tự đặt bút làm Bài tập về nhà (BTVN).
3. **Quá tải dung lượng lưu trữ (Storage Bottleneck):** Mỗi tệp PDF **`(Đáp án chép tay)`** xuất từ iPad nặng từ **15 MB – 31 MB/file**, làm bộ nhớ đám mây nhanh chóng cạn kiệt khi sang giai đoạn chuyên đề nâng cao và luyện đề.

### 2.2. Ba nhóm vai trò người dùng trên hệ thống

| Vai trò | Quyền hạn & Chức năng chính |
| :--- | :--- |
| **Giáo viên / Quản trị viên (Thầy Kiệt)** | Quản lý cây học liệu động gồm 7 phân hệ gốc (`K, I, E, T, P2, P3, DE_SO`), upload & chạy pipeline nén PDF chép tay, cấu hình đáp án chuẩn cho từng chuyên đề, xem Dashboard thống kê lượt xem và các chỉ số hoàn thành/điểm của nhóm học sinh **TOÁN 12**. |
| **Học sinh nhóm TOÁN 12** | Truy cập cây thư mục khóa học, xem/tải đề bài (`Nền tảng`, `Luyện tập`), làm bài trên giao diện chia đôi màn hình (Split-Screen), nộp đáp án để chấm điểm tự động và **mở khóa file Đáp án chép tay** tương ứng, theo dõi tiến độ cá nhân. |

---

## 3. Cấu trúc học liệu & Quy ước mã hóa (Domain Taxonomy)

Hệ thống tổ chức học liệu theo cấu trúc phân cấp 4 tầng: **`Courses` (phân hệ gốc) $\rightarrow$ `Chapters` (thư mục con/chương) $\rightarrow$ `Topics` (chuyên đề hoặc đề thi) $\rightarrow$ `Documents` (4 loại học liệu MVP)**.

```text
LỚP TOÁN 12 THẦY KIỆT (ROOT WORKSPACE)
├── K: KHÓA K: KIẾN THỨC NỀN TẢNG (KA–KF)
├── I: KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO (IA–ID, I_THXS, IE, IF)
├── E: KHÓA E: TỔNG ÔN TRỌNG ĐIỂM (E1–E7)
├── T: KHÓA T: LUYỆN ĐỀ THỰC CHIẾN PHÒNG THI (TK1–TK2)
├── P2: DỰ ĐOÁN TRỌNG TÂM PHẦN II: ĐÚNG SAI TRONG ĐỀ THI THPTQG
├── P3: DỰ ĐOÁN TRỌNG TÂM PHẦN III: TRẢ LỜI NGẮN TRONG ĐỀ THI THPTQG
└── DE_SO: CHỮA ĐỀ THI THPTQG CÁC TRƯỜNG - SỞ
```

`Courses` chứa đúng 7 phân hệ cấp 1. `E1`–`E7` và `TK1`/`TK2` là `Chapters` trực tiếp; P2, P3 và DE_SO là Courses độc lập. Tên chương được đồng bộ từ `database/sync_drive_taxonomy.sql`.

### 3.1. Phân cấp `Courses` → `Chapters` → `Topics`
`CourseID VARCHAR(10)` và `ChapterID VARCHAR(15)` lưu các mã hiện tại, gồm `DE_SO` và `I_THXS`. Các chương lịch sử `E_P2`, `E_P3`, `T_SO` vẫn được giữ để bảo toàn Topic hiện hữu và thuộc các Courses P2, P3, DE_SO. Nhánh `T_DE` lịch sử được giữ nhưng ẩn vì chưa xác định đề thuộc TK1 hay TK2.

| Course | Tên Course | ChapterID | Tên Chapter |
| :--- | :--- | :--- | :--- |
| K | KHÓA K: KIẾN THỨC NỀN TẢNG | KA | CHƯƠNG 1: ỨNG DỤNG ĐẠO HÀM ĐỂ KHẢO SÁT VÀ VẼ ĐỒ THỊ HÀM SỐ |
| K | KHÓA K: KIẾN THỨC NỀN TẢNG | KB | CHƯƠNG 2: CÁC SỐ ĐẶC TRƯNG ĐO MỨC ĐỘ PHÂN TÁN CỦA MẪU SỐ LIỆU GHÉP NHÓM |
| K | KHÓA K: KIẾN THỨC NỀN TẢNG | KC | CHƯƠNG 3: NGUYÊN HÀM - TÍCH PHÂN |
| K | KHÓA K: KIẾN THỨC NỀN TẢNG | KD | CHƯƠNG 4: XÁC SUẤT CÓ ĐIỀU KIỆN - XÁC SUẤT TOÀN PHẦN VÀ CÔNG THỨC BAYES |
| K | KHÓA K: KIẾN THỨC NỀN TẢNG | KE | CHƯƠNG 1: VECTƠ VÀ HỆ TRỤC TỌA ĐỘ TRONG KHÔNG GIAN |
| K | KHÓA K: KIẾN THỨC NỀN TẢNG | KF | CHƯƠNG 2: PHƯƠNG PHÁP TỌA ĐỘ TRONG KHÔNG GIAN |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | IA | CHƯƠNG 1: ỨNG DỤNG ĐẠO HÀM ĐỂ KHẢO SÁT VÀ VẼ ĐỒ THỊ HÀM SỐ |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | IB | CHƯƠNG 2: CÁC SỐ ĐẶC TRƯNG ĐO MỨC ĐỘ PHÂN TÁN CỦA MẪU SỐ LIỆU GHÉP NHÓM |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | IC | CHƯƠNG 3: NGUYÊN HÀM - TÍCH PHÂN |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | ID | CHƯƠNG 4: XÁC SUẤT CÓ ĐIỀU KIỆN - XÁC SUẤT TOÀN PHẦN VÀ CÔNG THỨC BAYES |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | I_THXS | CHINH PHỤC TỔ HỢP & XÁC SUẤT LỚP 10 - 11 |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | IE | CHƯƠNG 1: VECTƠ VÀ HỆ TRỤC TỌA ĐỘ TRONG KHÔNG GIAN |
| I | KHÓA I: CÁC CHUYÊN ĐỀ NÂNG CAO | IF | CHƯƠNG 2: PHƯƠNG PHÁP TỌA ĐỘ TRONG KHÔNG GIAN |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E1 | TỔNG ÔN CHƯƠNG 1: HÀM SỐ |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E2 | TỔNG ÔN CHƯƠNG 2: THỐNG KÊ |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E3 | TỔNG ÔN GÓC TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E4 | TỔNG ÔN KHOẢNG CÁCH TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E5 | TỔNG ÔN DÃY SỐ, CẤP SỐ CỘNG & CẤP SỐ NHÂN |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E6 | TỔNG ÔN LƯỢNG GIÁC |
| E | KHÓA E: TỔNG ÔN TRỌNG ĐIỂM | E7 | TỔNG ÔN MŨ, LOGARIT |
| T | KHÓA T: LUYỆN ĐỀ THỰC CHIẾN PHÒNG THI | TK1 | BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 8 - 8,5 ĐIỂM |
| T | KHÓA T: LUYỆN ĐỀ THỰC CHIẾN PHÒNG THI | TK2 | BỘ 10 ĐỀ ÔN THI THPTQG 2027 MỨC 9 - 9,5 ĐIỂM |
| P2 | DỰ ĐOÁN TRỌNG TÂM PHẦN II: ĐÚNG SAI TRONG ĐỀ THI THPTQG | E_P2 | Chapter lịch sử, giữ để bảo toàn Topic hiện hữu |
| P3 | DỰ ĐOÁN TRỌNG TÂM PHẦN III: TRẢ LỜI NGẮN TRONG ĐỀ THI THPTQG | E_P3 | Chapter lịch sử, giữ để bảo toàn Topic hiện hữu |
| DE_SO | CHỮA ĐỀ THI THPTQG CÁC TRƯỜNG - SỞ | T_SO | Chapter lịch sử, giữ để bảo toàn Topic hiện hữu |

`database/sync_drive_taxonomy.sql` chỉ đồng bộ các Topic đã có tên được xác minh: `IA1` — `CÁC BÀI TOÁN TỐI ƯU HÓA VỀ KINH TẾ` và `IA3` — `CÁC BÀI TOÁN TỐI ƯU HÓA VỀ HÌNH HỌC`; các mã chưa có nguồn được để nguyên.

### 3.2. Bộ 4 Loại Học liệu trong MVP (`Documents`)

| STT | Mã `DocType` | Quy ước tên file gốc | Dung lượng gốc | Cơ chế Truy cập trên Hệ thống |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `nen_tang` | `NỀN TẢNG [Mã]_[Tên bài].pdf` | ~250 – 500 KB | 🔓 **Public:** Mở tự do cho học sinh xem & tải |
| 2 | `luyen_tap` | `LUYỆN TẬP [Mã]_[Tên bài].pdf` | ~195 – 235 KB | 🔓 **Public:** Phiếu bài tập tự luyện / Đề thi |
| 3 | `dap_an_nen_tang` | `(Đáp án chép tay) NỀN TẢNG [Mã]_[Tên bài].pdf` | 15 – 31 MB *(Nén < 5MB)* | 🔒 **Conditional Lock:** Mở khóa sau khi nộp BTVN |
| 4 | `dap_an_luyen_tap` | `(Đáp án chép tay) LUYỆN TẬP [Mã]_[Tên bài].pdf` | 14 – 18 MB *(Nén < 5MB)* | 🔒 **Conditional Lock:** Mở khóa sau khi nộp BTVN |

---

## 4. Vòng đời phát triển (SDLC) & Đặc tả yêu cầu (SRS)

### 4.1. Vòng đời Phát triển Phần mềm (Software Development Lifecycle)
Hệ thống được phát triển dài hạn theo mô hình **Incremental Development & Iterative Evolution**, đi qua 4 hoạt động nền tảng:
1. **Specification (Đặc tả):** Xác định rõ Functional Requirements (Telemetry, Chấm điểm 3 phần THPTQG, Mở khóa có điều kiện) và Verifiable Non-Functional Requirements.
2. **Design & Implementation (Thiết kế & Hiện thực hóa):** Phát triển modular monolith theo module nghiệp vụ, mô hình hóa UML, xây dựng CSDL `EdtechMath12` và pipeline nén Ghostscript.
3. **Validation (Kiểm chứng & Thẩm định):** Kiểm thử đơn vị (*Unit Testing*) cho thuật toán chấm điểm và kiểm thử chấp nhận (*UAT*) trực tiếp với học sinh lớp TOÁN 12.
4. **Evolution (Tiến hóa):** Tích hợp cờ xóa mềm (`IsActive`) và `ON UPDATE CASCADE` giúp dễ dàng thay đổi cấu trúc chuyên đề, bổ sung kho đề Trường/Sở qua từng năm học mà không phải viết lại code.

### 4.2. Đặc tả Yêu cầu Chức năng & Phi chức năng (SRS Summary)
* **FR1 (Dynamic Taxonomy):** Quản lý và hiển thị động cây học liệu 4 cấp từ SQL Server.
* **FR2 (Learning Telemetry):** Tự động tăng `ViewCount` và cập nhật `LastAccessed` mỗi khi học sinh mở xem tài liệu.
* **FR3 (THPTQG Split-Screen Assessment):** Giao diện chia đôi màn hình (Trái: Đề PDF, Phải: Phiếu trả lời) hỗ trợ chấm tự động 3 dạng thức: **Phần I (Trắc nghiệm ABCD)**, **Phần II (Đúng/Sai 4 ý tính điểm lũy tiến: 1 ý = $0.1$, 2 ý = $0.25$, 3 ý = $0.5$, 4 ý = $1.0$)**, và **Phần III (Trả lời ngắn điền số)**.
* **FR4 (Conditional Unlocking):** Chỉ mở đáp án sau bài nộp có ít nhất một câu trả lời; cho phép nộp lại và lưu lịch sử từng lần nộp. Backend phải kiểm tra điều kiện trước khi trả về `FileURL`.
* **FR6 (Adaptive Learning):** MVP khuyến nghị chuyên đề/luyện tập tiếp theo dựa trên điểm và lịch sử làm bài; ngưỡng và cách giải thích khuyến nghị đang được đặc tả.
* **NFR1 (Space Efficiency):** Nén 100% file PDF chép tay từ 15–31 MB xuống **$\le 5\text{ MB}$/file** ở chế độ `/printer` (giữ nguyên độ nét vector chữ viết tay).
* **NFR2 (Performance & Security):** Thời gian phản hồi API chấm bài **$< 1.0\text{ giây}$**; ẩn URL gốc của file Đáp án chép tay cho đến khi bài nộp đủ điều kiện mở khóa.

---

## 5. Kiến trúc hệ thống & Cơ sở dữ liệu (`EdtechMath12`)

### 5.1. Luồng Tuần tự Nộp BTVN & Mở khóa Đáp án (UML Sequence Diagram)
```text
[Học sinh]               [Frontend UI]              [Backend API]            [SQL Server DB]
    |                          |                          |                         |
    |--- 1. Mở chuyên đề KF3 ->|                          |                         |
    |                          |--- 2. GET /topics/KF3 -->|                         |
    |                          |                          |-- 3. Tăng ViewCount --->|
    |                          |                          |   & Check IsSubmitted   |
    |                          |                          |<-- 4. IsSubmitted = 0 --|
    |                          |<-- 5. Trả về PDF Đề bài -|                         |
    |                          |    (Ẩn URL file Đáp án)  |                         |
    |                          |                          |                         |
    |--- 6. Điền & Nộp BTVN -->|                          |                         |
    |   (P.I, P.II Đ/S, P.III) |--- 7. POST /submit ----->|                         |
    |                          |    (studentAnswers)      |-- 8. Chấm điểm & Update |
    |                          |                          |   IsHomeworkSubmitted=1 |
    |                          |                          |<-- 9. Update OK --------|
    |                          |<-- 10. Điểm số + Mở khóa |                         |
    |<-- 11. Hiển thị nút Xem -|    FileURL Đáp án        |                         |
    |    Đáp án chép tay KF3   |                          |                         |
```

### 5.2. Danh sách 8 Bảng Quan hệ trong SQL Server (`EdtechMath12`)
Toàn bộ dữ liệu được quản lý tập trung tại CSDL **`EdtechMath12`** (khởi tạo bằng `database/schema.sql`):

| Tên Bảng | Khóa chính (PK) | Mô tả nội dung lưu trữ |
| :--- | :--- | :--- |
| **`ClassGroups`** | `ClassGroupID` | Hai nhóm duy nhất: `ADMIN` cho giáo viên và `TOÁN 12` cho học sinh. |
| **`Students`** | `StudentID` | Thông tin tài khoản, họ tên, email và nhóm lớp của học sinh. |
| **`Courses`** | `CourseID` | 7 phân hệ gốc (`K`, `I`, `E`, `T`, `P2`, `P3`, `DE_SO`) và thứ tự hiển thị. |
| **`Chapters`** | `ChapterID` | Các chương Khóa K/I, `E1`..`E7`, `TK1`/`TK2` và các nhánh học liệu của P2/P3/DE_SO. |
| **`Topics`** | `TopicID` | Các bài học / chuyên đề / đề thi cụ thể (`KA1`, `KF3`, `IC3`, `EP2_01`, `TSO_01`...). |
| **`Documents`** | `DocumentID` | Quản lý 4 loại PDF MVP (`nen_tang`, `luyen_tap`, `dap_an_nen_tang`, `dap_an_luyen_tap`) và `FileURL`. |
| **`StudentProgress`** | `ProgressID` | Lưu telemetry, trạng thái nộp, `CompletionPercent`, `ScorePercent` cao nhất và điểm cao nhất theo từng học sinh/chuyên đề. |
| **`HomeworkSubmissions`** | `SubmissionID` | Lưu từng lần nộp với `AnswersJson`, điểm, `ScorePercent` và thời điểm nộp. |

---

## 6. Yêu cầu cài đặt

| Công cụ | Phiên bản khuyến nghị | Mục đích sử dụng |
| :--- | :--- | :--- |
| **Node.js** | Bản **LTS** (tối thiểu `v20.x` hoặc `v22.x`) | Chạy Backend API (Express) và Frontend (React + Vite) |
| **SQL Server** | SQL Server 2019 / 2022 (hoặc Express) + **SSMS** | Lưu trữ cơ sở dữ liệu quan hệ `EdtechMath12` |
| **Python** | `3.10+` | Chạy các tập lệnh tự động hóa trong thư mục `scripts/` |
| **Ghostscript** | `10.x+` (Tùy chọn khi chạy script nén PDF) | Công cụ dòng lệnh `gs` để nén file PDF Đáp án chép tay |

Kiểm tra nhanh trên terminal trước khi cài đặt:
```bash
node -v
npm -v
python --version
```

---

## 7. Hướng dẫn cài đặt & Chạy chi tiết

### 7.1. Lấy mã nguồn
```bash
git clone [https://github.com/LeKiet10082005/math12-adaptive-workspace.git](https://github.com/LeKiet10082005/math12-adaptive-workspace.git)
cd math12-adaptive-workspace
```

### 7.2. Khởi tạo Cơ sở dữ liệu SQL Server
1. Mở **SQL Server Management Studio (SSMS)** và kết nối tới Server của bạn.
2. Mở `database/schema.sql` và nhấn **Execute (F5)** để tạo database `EdtechMath12` cùng 8 bảng.
3. Mở `database/seed_data.sql` và nhấn **Execute (F5)** để nạp 7 phân hệ, taxonomy chương/chuyên đề, hai nhóm lớp và dữ liệu mẫu cho `KA1`/`IA1`.
4. Trong terminal, vào `backend/`, chạy `npm install`, cấu hình kết nối database rồi chạy `npm run seed:users` để tạo tài khoản có mật khẩu bcrypt.

> Với database cũ, hãy backup trước, chạy `database/migrations/20261210_normalize_edtechmath12.sql`, sau đó chạy lại `database/seed_data.sql` và `npm run seed:users` trong `backend/`.
>
> `database/sync_drive_taxonomy.sql` là script đồng bộ lại tên cây taxonomy theo Google Drive; `database/merge_IA1.sql` chỉ bổ sung chuyên đề mẫu IA1. Cả hai là tiện ích tùy chọn, không nằm trong luồng cài mới chuẩn.

### 7.3. Cấu hình & Chạy Backend (Cổng 5000)
**Bước 1:** Cài đặt thư viện Backend:
```bash
cd backend
npm install
```

**Bước 2:** Nếu `backend/.env` chưa tồn tại, sao chép `.env.example` thành `.env`. Nếu đã có file, cập nhật các giá trị kết nối trong file hiện có để không ghi đè cấu hình cục bộ:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=chuoi-bi-mat-ky-token-edtech-toan12-thay-kiet-2026
JWT_EXPIRES_IN=7d

# Cấu hình kết nối SQL Server
DB_SERVER=localhost
DB_NAME=EdtechMath12
DB_USER=sa
DB_PASSWORD=MatKhauSQLCuaBan123!
DB_ENCRYPT=false
```

**Bước 3:** Tạo hoặc cập nhật idempotent các tài khoản demo:
```bash
npm run seed:users
```
Có thể chạy lại lệnh này; tài khoản được cập nhật theo email ổn định và không xóa tiến độ hay lịch sử nộp bài.

**Bước 4:** Khởi động server Backend:
```bash
npm run dev
```
Khi terminal hiện `🚀 Backend EdtechMath12 đang chạy tại http://localhost:5000` là thành công.

### 7.4. Cấu hình & Chạy Frontend (Cổng 5173)
**Bước 1:** Mở một terminal mới, di chuyển vào thư mục `frontend` và cài đặt thư viện:
```bash
cd frontend
npm install
```

**Bước 2:** Tạo file **`frontend/.env`** với nội dung:
```env
VITE_API_URL=http://localhost:5000/api
VITE_BACKEND_URL=http://localhost:5000
```

**Bước 3:** Chạy giao diện Frontend:
```bash
npm run dev
```
Truy cập **http://localhost:5173** trên trình duyệt để sử dụng hệ thống.

### 7.5. Chạy Pipeline Nén PDF Đáp án chép tay (Dành cho Giáo viên)
Khi có các file PDF viết tay mới xuất từ iPad (nặng 15–31 MB), đặt chúng vào thư mục học liệu và chạy lệnh:
```bash
python scripts/compress_pdf.py
```
Script sẽ tự động tìm các file có chữ `"đáp án chép tay"` và nén xuống `< 5 MB` với chất lượng chữ viết tay sắc nét chuẩn `/printer`.

---

## 8. Tài khoản để thử (Demo Accounts)

Các tài khoản sau được tạo sau khi chạy `database/seed_data.sql` và `npm run seed:users`:

| Username | Email | Role | Nhóm lớp | Mật khẩu đăng nhập |
| :--- | :--- | :--- | :--- | :--- |
| `thaykiet` | `thaykiet@math12.local` | `admin` | `ADMIN` | `Admin@123456` |
| `hocvien.1` | `hocvien.1@math12.local` | `student` | `TOÁN 12` | `Demo@123456` |
| `hocvien.2` | `hocvien.2@math12.local` | `student` | `TOÁN 12` | `Demo@123456` |

API đăng nhập hiện nhận email và mật khẩu. Tiến độ và lịch sử nộp bắt đầu được ghi khi học sinh sử dụng hệ thống.

---

## 9. Luồng thử nhanh cho người mới (Walkthrough)

Thực hiện theo 5 bước sau để kiểm chứng toàn bộ các tính năng cốt lõi của hệ thống:

1. **Trải nghiệm Học sinh (Kiểm tra khóa Đáp án):** Đăng nhập bằng tài khoản `hocvien.1@math12.local`, mở phân hệ **K** → chương **KA** → chuyên đề **`KA1: Tính đơn điệu và cực trị của hàm số`**. Bốn loại tài liệu mẫu hiển thị; hai file đáp án bị khóa trước lần nộp đầu tiên.
2. **Làm bài & Mở khóa Đáp án:** Tại `KA1`, nhập đáp án ở cả ba phần (Phần I: Trắc nghiệm, Phần II: Đúng/Sai, Phần III: Trả lời ngắn) rồi bấm **Nộp bài**. Bài có ít nhất một câu trả lời sẽ được chấm và mở khóa đáp án; mỗi lần nộp được lưu vào lịch sử. Tỷ lệ hoàn thành và tỷ lệ điểm được theo dõi riêng, điểm cao nhất được giữ trong tiến độ.
3. **Thử nghiệm các phân hệ độc lập:** Chọn Course **P2** (Dự đoán Đúng/Sai), **P3** (Dự đoán Trả lời ngắn) hoặc **DE_SO** (Chữa đề Trường - Sở); ba mục này nằm ngang hàng với K/I/E/T.
4. **Kiểm tra Telemetry & Bảng điều khiển Giáo viên:** Đăng xuất và đăng nhập lại bằng tài khoản Giáo viên (`thaykiet@math12.local`), vào tab **📊 Thống kê Học tập**. Lọc nhóm **`TOÁN 12`** để xem lượt truy cập, trạng thái nộp, tỷ lệ hoàn thành và tỷ lệ điểm của học sinh.
5. **Làm lại từ đầu (Reset tiến độ thử nghiệm):** Nếu muốn xóa lịch sử nộp và tiến độ để thử lại, chạy `DELETE FROM HomeworkSubmissions; DELETE FROM StudentProgress;` trong SSMS.

---

## 10. Cấu trúc thư mục dự án

```text
math12-adaptive-workspace/
├── README.md                        # Tài liệu tổng quan, kiến trúc & hướng dẫn chạy
├── LICENSE                          # Giấy phép mã nguồn mở MIT License
├── .gitignore                       # Bỏ qua node_modules/, venv/, .env, file PDF nén tạm
│
├── docs/                            # Hồ sơ Kỹ nghệ Phần mềm (Software Engineering Artifacts)
│   ├── PROJECT_SPECIFICATION.md     # Đặc tả yêu cầu phần mềm (SRS) chi tiết
│   └── uml/                         # Sơ đồ Context, Use Case, Sequence, Class/ERD, State
│
├── database/                        # Tầng Cơ sở dữ liệu (SQL Server)
│   ├── schema.sql                   # Script tạo 8 bảng CSDL EdtechMath12 (có Soft Delete & Cascade)
│   └── seed_data.sql                # Dữ liệu mẫu Khóa K, I, E (Đúng/Sai, TLN), T (Đề Trường/Sở)
│
├── scripts/                         # Pipeline Tối ưu hóa Học liệu (Pipe & Filter)
│   ├── compress_pdf.py              # Script Python + Ghostscript nén hàng loạt PDF chép tay
│   └── requirements.txt             # Thư viện Python cần thiết
│
├── backend/                         # Tầng Xử lý Nghiệp vụ & Bảo mật Tài liệu (Node.js + Express)
│   ├── .env                         # Biến môi trường Backend (tự tạo theo mục 7.3)
│   ├── package.json
│   ├── src/
│   │   ├── server.js                # Điểm khởi động server
│   │   ├── config/db.js             # Kết nối SQL Server (thư viện mssql)
│   │   ├── routes/                  # Định tuyến API (/auth, /courses, /topics, /homework, /admin)
│   │   ├── controllers/             # Xử lý ghi nhận ViewCount & Kiểm tra điều kiện mở khóa PDF
│   │   ├── middleware/              # Xác thực JWT & Phân quyền Giáo viên / Học sinh
│   │   └── services/grading.js      # Thuật toán chấm điểm Phần I (ABCD), Phần II (Đ/S), Phần III (TLN)
│   └── tests/                       # Bộ Unit Tests kiểm thử hàm chấm điểm & bảo mật tài liệu
│
└── frontend/                        # Tầng Giao diện Người dùng (React + Vite + Tailwind CSS)
    ├── .env                         # Địa chỉ kết nối API (tự tạo theo mục 7.4)
    ├── package.json
    └── src/
        ├── api/                     # Cấu hình Axios tự động đính kèm Bearer Token
        ├── components/              # CourseTree, PdfSplitViewer, AnswerSheet, UnlockBadge
        └── pages/                   # StudentWorkspace (Học sinh) & TeacherDashboard (Giáo viên)
```

---

## 11. Danh sách API (API Endpoints)

Gốc API: `http://localhost:5000/api`. Các đường dẫn có ký hiệu 🔒 yêu cầu gửi kèm JWT Token qua header `Authorization: Bearer <token>`.

| Nhóm | Phương thức & Đường dẫn | Mô tả chức năng |
| :--- | :--- | :--- |
| **Hệ thống & Xác thực** | `GET /health`<br>`POST /auth/login`<br>🔒 `GET /auth/me` | Kiểm tra trạng thái server & kết nối SQL Server.<br>Đăng nhập học sinh / giáo viên, nhận JWT Token.<br>Lấy thông tin người dùng hiện tại và nhóm lớp (`ADMIN` / `TOÁN 12`). |
| **Cây Học liệu & Telemetry** | 🔒 `GET /courses/tree`<br>🔒 `GET /topics/:topicId/documents` | Lấy toàn bộ cây thư mục `Courses` $\rightarrow$ `Chapters` $\rightarrow$ `Topics` đang hoạt động (`IsActive = 1`).<br>Tự động cộng `+1 ViewCount`, kiểm tra điều kiện mở khóa và trả về 4 loại tài liệu MVP (ẩn `FileURL` đáp án khi chưa đủ điều kiện). |
| **Nộp BTVN & Chấm điểm** | 🔒 `POST /homework/submit`<br>🔒 `GET /student/progress`<br>🔒 `GET /student/submissions` | Từ chối bài chưa có câu trả lời; chấm bài và lưu từng lần nộp vào `HomeworkSubmissions` trong cùng transaction với cập nhật tiến độ.<br>Tiến độ trả riêng `completionPercent` và `scorePercent`; điểm cao nhất được giữ trong `StudentProgress`. Endpoint submissions trả lịch sử của học sinh hiện tại. |
| **Quản trị Giáo viên (Admin)** | 🔒 `GET /admin/class-groups`<br>🔒 `GET /admin/analytics`<br>🔒 `POST /admin/topics`<br>🔒 `PUT /admin/documents/:id` | Lấy danh sách nhóm lớp để lọc Dashboard.<br>Thống kê lượt xem, trạng thái nộp và điểm theo `ClassGroupID` / `TopicID`.<br>Thêm/cập nhật chuyên đề mới hoặc đề thi các Trường/Sở.<br>Cập nhật đường dẫn file PDF sau khi nén. |

---

## 12. Lỗi thường gặp & Cách xử lý (Troubleshooting)

| Hiện tượng lỗi | Nguyên nhân & Cách xử lý |
| :--- | :--- |
| Chạy `compress_pdf.py` báo `[LỖI] Chưa cài đặt Ghostscript trên hệ thống!` | Máy tính chưa cài Ghostscript hoặc chưa thêm `gs` (`gswin64c` trên Windows) vào biến môi trường `PATH`. Tải Ghostscript, thêm vào `PATH` rồi mở lại terminal. |
| Backend báo `ConnectionError: Failed to connect to localhost:1433` | Dịch vụ SQL Server chưa bật hoặc chưa bật giao thức **TCP/IP** trong *SQL Server Configuration Manager*, hoặc sai mật khẩu `DB_PASSWORD` trong `backend/.env`. |
| Trình duyệt báo lỗi **CORS policy** khi gọi API | Kiểm tra lại biến `CLIENT_URL` trong `backend/.env` phải khớp chính xác với địa chỉ chạy Frontend (`http://localhost:5173`), sau đó khởi động lại Backend. |
| Đã nộp BTVN nhưng nút **Đáp án chép tay** vẫn hiện biểu tượng khóa 🔒 | Kiểm tra xem chuyên đề đó đã được nạp bản ghi `dap_an_nen_tang` / `dap_an_luyen_tap` trong bảng `Documents` chưa, hoặc làm mới (F5) lại dữ liệu trạng thái của chuyên đề. |
| Chỉnh sửa file `.env` nhưng hệ thống không nhận cấu hình mới | Nhấn `Ctrl + C` tại terminal đang chạy Backend/Frontend để tắt hẳn tiến trình cũ, sau đó chạy lại `npm run dev`. |

---

## 13. Hạn chế hiện tại & Hướng phát triển

**Hạn chế ở phiên bản hiện tại:**
- Học sinh nhập đáp án BTVN qua phiếu trả lời (Trắc nghiệm, Đúng/Sai, Trả lời ngắn); đối với các bài toán yêu cầu trình bày tự luận hoặc vẽ hình không gian, hệ thống hiện mới kiểm tra được kết quả số cuối cùng.
- Các tệp PDF sau khi mở khóa có thể tải về máy cá nhân, chưa có lớp đóng dấu bản quyền động theo từng tài khoản học sinh.

**Hướng phát triển trong các chu kỳ (Evolutions) tiếp theo:**
- **Tích hợp AI Gia sư Toán 12 (RAG Pedagogical Assistant):** Kết nối mô hình ngôn ngữ lớn (LLM) truy xuất trực tiếp từ nguồn file LaTeX `Nền tảng` của từng chuyên đề (`KA1`, `KF3`...) để gợi ý từng bước giải (*Chain-of-Thought*) cho học sinh mà không bịa đặt kiến thức ngoài chương trình.
- **Đóng dấu Watermark động (Dynamic PDF Watermarking):** Tự động chèn ngầm tên và mã học sinh (`FullName + Username`) vào nền trang PDF `Đáp án chép tay` khi học sinh bấm xem/tải để bảo vệ bản quyền tài liệu.
- **Phân tích Ma trận Điểm yếu (Adaptive Recommendation):** Tự động gợi ý các phiếu bài tập trong phân hệ *Dự đoán Đúng/Sai (`P2`)* và *Dự đoán Trả lời ngắn (`P3`)* dựa trên những chuyên đề mà học sinh có tỷ lệ làm đúng thấp.

---

## 👤 Tác giả (Author)
* **Lê Phan Tuấn Kiệt** – Giáo viên Toán 12 & Software Engineering Student.
* **GitHub:** [@LeKiet10082005](https://github.com/LeKiet10082005)
* **License:** Dự án được phân phối dưới giấy phép [MIT License](LICENSE).
