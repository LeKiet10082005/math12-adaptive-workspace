# UI/UX overview and wireframes

These sketches describe the current screen structure from `frontend/src/`, not a redesign proposal. They are for review before any frontend changes. The implementation uses responsive Tailwind layouts; ASCII proportions are illustrative.

## 1. User flow

```mermaid
flowchart TD
    start([Mở ứng dụng]) --> hasToken{Có token?}
    hasToken -- Không --> login[Login]
    hasToken -- Có --> restore[GET /auth/me]
    restore -- Hợp lệ --> role{Vai trò}
    restore -- Hết hạn / lỗi --> login
    login --> authOK{Đăng nhập thành công?}
    authOK -- Không --> login
    authOK -- Có --> role

    role -- Học sinh --> catalog[StudentWorkspace<br/>CourseTree]
    catalog --> loadTree[GET /courses/tree]
    loadTree --> chooseTopic[Chọn Course > Chapter > Topic]
    chooseTopic --> loadDocs[GET /topics/:id/documents]
    loadDocs --> selectDoc[Chọn tài liệu mở khóa]
    selectDoc --> split[PdfSplitViewer<br/>PDF + AnswerSheet]
    split --> submit[Nộp bài]
    submit --> grade[POST /homework/submit]
    grade --> refresh[Hiển thị điểm và tải lại tài liệu]
    refresh --> unlock[Đáp án được mở nếu đủ điều kiện]
    unlock --> split

    role -- Giáo viên --> workspace[Học liệu]
    role -- Giáo viên --> dashboard[Thống kê học tập]
    dashboard --> filters[Nhập Topic ID<br/>Chọn Tất cả / VIP 12 / PRO 12]
    filters --> analytics[GET /admin/analytics]
    analytics --> table[Bảng lượt xem, thời điểm,<br/>trạng thái nộp, hoàn thành]
```

**Behavior note:** the backend rejects empty submissions and preserves valid attempts. SQL Server integration remains unverified. The adaptive recommendation flow is not shown as implemented; its ranking rules still need to be designed.

## 2. Course catalog and topic tree

**Components:** `App.jsx` (header/session), `StudentWorkspace.jsx` (page layout and data loading), `CourseTree.jsx` (expand/collapse navigation).

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Math12 Adaptive Workspace   [Học liệu] [Thống kê*]     Họ tên · VIP 12 [Thoát]│
├───────────────────────┬──────────────────────────────────────────────────────┤
│ CÂY HỌC LIỆU          │ KHU VỰC NỘI DUNG                                    │
│                       │                                                      │
│ ▾ KHÓA K              │  Chọn một chuyên đề ở cây thư mục bên trái.         │
│   ▾ Chương KA         │                                                      │
│       KA1 - ...       │  * Khi chọn Topic: hiển thị tên Topic,               │
│       KA2 - ...       │    các loại Documents và khu vực học tập.            │
│   ▸ Chương KB         │                                                      │
│ ▸ KHÓA I              │                                                      │
│ ▾ KHÓA E              │                                                      │
│   E1 - Tổng ôn Hàm số │                                                      │
│   E2 - Tổng ôn Thống kê│                                                     │
│   E3 ... E7           │                                                      │
│ ▾ KHÓA T              │                                                      │
│   TK1 - Mức 8–8,5     │                                                      │
│   TK2 - Mức 9–9,5     │                                                      │
│ ▸ DỰ ĐOÁN PHẦN II (P2)│                                                      │
│ ▸ DỰ ĐOÁN PHẦN III(P3)│                                                      │
│ ▸ CHỮA ĐỀ TRƯỜNG-SỞ   │                                                      │
│                       │                                                      │
└───────────────────────┴──────────────────────────────────────────────────────┘
* Tab thống kê chỉ hiển thị với role admin.
```

`CourseTree` renders three levels: Course → Chapter → Topic. The seven root Courses come from the API, not frontend constants. E1–E7 and TK1/TK2 are Chapter nodes; the topic list under each appears when real nested items are seeded. Documents are not tree nodes; they appear in `StudentWorkspace` after selecting a topic. On smaller screens the sidebar/content columns stack at the Tailwind `lg` breakpoint.

The canonical E/T chapter labels are E1 “TỔNG ÔN CHƯƠNG 1: HÀM SỐ”, E2 “TỔNG ÔN CHƯƠNG 2: THỐNG KÊ”, E3 “TỔNG ÔN GÓC TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN”, E4 “TỔNG ÔN KHOẢNG CÁCH TRONG HÌNH HỌC KHÔNG GIAN CỔ ĐIỂN”, E5 “TỔNG ÔN DÃY SỐ, CẤP SỐ CỘNG & CẤP SỐ NHÂN”, E6 “TỔNG ÔN LƯỢNG GIÁC”, E7 “TỔNG ÔN MŨ, LOGARIT”; TK1 and TK2 carry the two score-band folder names from the SRS.

## 3. Student learning workspace

**Components:** `StudentWorkspace.jsx`, `CourseTree.jsx`, `UnlockBadge.jsx`, `PdfSplitViewer.jsx`, `AnswerSheet.jsx`.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Math12 Adaptive Workspace   [Học liệu]                  Họ tên · VIP 12 [Thoát]│
├───────────────────────┬──────────────────────────────────────────────────────┤
│ COURSE TREE           │ KF3: Công thức tính góc trong không gian             │
│ ▾ KHÓA K              │                                                      │
│   ▾ Chương KF         │ [📄 Nền tảng] [📄 Luyện tập]                         │
│      ● KF3            │ [🔒 Đáp án nền tảng] [🔒 Đáp án luyện tập]           │
│                       ├──────────────────────────┬───────────────────────────┤
│                       │ PDF VIEWER               │ PHIẾU TRẢ LỜI BTVN        │
│                       │                          │                           │
│                       │                          │ Phần I: chọn A/B/C/D      │
│                       │     Tài liệu PDF         │ Phần II: chọn Đ/S         │
│                       │                          │ Phần III: nhập số         │
│                       │                          │                           │
│                       │                          │ [Nộp bài]                 │
│                       │                          │ Điểm: ...                 │
│                       │                          │                           │
└───────────────────────┴──────────────────────────┴───────────────────────────┘
```

Document controls are above the split viewer. `UnlockBadge` renders locked answers as non-clickable lock labels; unlocked answer documents become selectable controls. Selecting a document sets the `pdfUrl` for the left iframe. The answer form is on the right for students; teachers see an explanatory message instead of the form.

After a valid submission, the target UX should refresh the document list so the answer labels change to unlocked, show the result, and retain access to prior submission results if submission history is approved in the final data model. Currently, the frontend displays one result and refetches the topic.

## 4. Teacher dashboard

**Components:** `App.jsx` (admin-only tab), `TeacherDashboard.jsx`.

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Math12 Adaptive Workspace   [Học liệu] [📊 Thống kê học tập]  Giáo viên [Thoát]│
├──────────────────────────────────────────────────────────────────────────────┤
│ Chuyên đề [ KF3      ]   [Tất cả] [VIP 12] [PRO 12]       Đã nộp 8/20        │
│                                                                              │
│ HỌC SINH             LỚP       LƯỢT XEM    LẦN CUỐI       NỘP BÀI   HOÀN THÀNH│
│ ──────────────────────────────────────────────────────────────────────────── │
│ Nguyễn ...           VIP 12       3        15/11 09:20    Đã nộp      80%    │
│ Trần ...             PRO 12       1        14/11 20:10    Chưa nộp     0%    │
│ ...                                                                          │
└──────────────────────────────────────────────────────────────────────────────┘
```

The wireframe mirrors the current component: free-text Topic ID, three class-group buttons, submitted count, and a table. There are no charts or date filters. The API now returns separate `completionPercent` and `scorePercent`; this existing table currently shows only completion. The dashboard UI can adopt the score metric in a later approved frontend change.

## 5. Screen-to-component map

| Screen / region | Existing frontend files | Current responsibility |
| --- | --- | --- |
| Header, identity, logout, role-specific tab | `frontend/src/App.jsx` | Restores session, chooses student/admin view, displays navigation. |
| Login | `frontend/src/pages/Login.jsx` | Email/password submission and inline error. |
| Course tree | `frontend/src/components/CourseTree.jsx` | Expand/collapse Course → Chapter → Topic and select topic. |
| Catalog/workspace page | `frontend/src/pages/StudentWorkspace.jsx` | Loads tree/topic documents and composes document controls plus content area. |
| Document lock/unlock control | `frontend/src/components/UnlockBadge.jsx` | Shows locked state or selects an available document. |
| PDF/answer split | `frontend/src/components/PdfSplitViewer.jsx` | PDF iframe on left, child content on right. |
| Answer sheet and result | `frontend/src/components/AnswerSheet.jsx` | Three-part form, submit, feedback and result. |
| Teacher analytics | `frontend/src/pages/TeacherDashboard.jsx` | Topic/group filters, submitted count and table. |
| API/session token | `frontend/src/api/client.js` | Axios base URL, bearer token, 401 session reset. |
| Global styling | `frontend/src/index.css`, Tailwind classes | Background, text and responsive layout utilities. |

No frontend source has been changed in this audit. The course tree is data-driven and will render the seven roots returned by the API. Adaptive recommendations, PDF upload/content authoring, submission history, and a distinct score-vs-completion display are not currently represented by components.
