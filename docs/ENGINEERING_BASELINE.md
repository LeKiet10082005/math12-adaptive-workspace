# Engineering baseline - Math12 Adaptive Workspace

## Mục đích và trạng thái

Tài liệu này xác lập cách phát triển dự án theo từng giai đoạn: yêu cầu có tiêu chí nghiệm thu, mô hình phù hợp với nghiệp vụ, kiến trúc đáp ứng quy mô, triển khai theo lát cắt dọc, và kiểm chứng trước khi phát hành.

Đây là ảnh chụp hiện trạng mã nguồn và tài liệu tại ngày 2026-11-15, không phải chứng nhận hệ thống đã hoàn thành hoặc sẵn sàng production. Trạng thái "đã có trong mã" chỉ xác nhận có đường đi tương ứng; vẫn cần kiểm thử ở đúng cấp độ trước khi coi yêu cầu đã đạt.

## 1. Phạm vi sản phẩm hiện được mô tả

**Mục tiêu:** thay thế cách phân phối học liệu tĩnh bằng một workspace cho lớp Toán 12, có cây khóa học, bài tập trực tuyến, chấm điểm, kiểm soát truy cập đáp án và theo dõi tiến độ.

**Vai trò đang được mô tả trong `PROJECT_SPECIFICATION.md`:**

- Học sinh thuộc nhóm VIP 12 hoặc PRO 12.
- Giáo viên/quản trị viên quản lý học liệu và xem tiến độ.

**Luồng nghiệp vụ cốt lõi dự kiến:**

1. Học sinh đăng nhập và duyệt khóa học → chương → chuyên đề.
2. Học sinh mở tài liệu và làm bài trên phiếu trả lời.
3. Backend kiểm tra chuyên đề, chấm bài và lưu kết quả.
4. Học sinh xem điểm; đáp án chép tay chỉ được cấp URL sau khi đạt điều kiện mở khóa.
5. Giáo viên lọc tiến độ theo lớp và chuyên đề.

Phạm vi này là cơ sở hiện tại, cần được xác nhận bằng user stories và tiêu chí nghiệm thu trước khi mở rộng.

## 2. Hiện trạng kỹ thuật đã quan sát

### Kiến trúc hiện tại

```mermaid
flowchart LR
    Browser[React + Vite]
    API[Express REST API]
    Auth[JWT middleware]
    Controllers[Route controllers]
    Grading[Grading service]
    DB[(SQL Server)]
    Files[PDF URLs / external file storage]

    Browser --> API
    API --> Auth
    Auth --> Controllers
    Controllers --> Grading
    Controllers --> DB
    Controllers --> Files
```

Đây là một **modular monolith** phù hợp để tiếp tục phát triển ở quy mô hiện tại. Backend có routes, middleware, controllers và grading service; một số controller đang truy vấn SQL trực tiếp. Chưa nên tách microservices. Nếu độ phức tạp tăng, hãy tách domain/service và data-access boundaries theo nhu cầu thực tế, giữ nguyên API và hành vi đã kiểm thử.

### Mô hình dữ liệu hiện có

`database/schema.sql` định nghĩa 8 bảng:

- Danh tính và lớp: `Students`, `ClassGroups`.
- Taxonomy: `Courses` → `Chapters` → `Topics` → `Documents`.
- Tiến độ: `StudentProgress`, duy nhất một bản ghi cho mỗi cặp học sinh/chuyên đề; `HomeworkSubmissions` lưu từng lần nộp.

Taxonomy hiện có 7 root Courses (`K`, `I`, `E`, `T`, `P2`, `P3`, `DE_SO`). E1–E7 và TK1/TK2 là chapter trực tiếp của E/T. Seed hiện có K sample data và các topic mẫu P2/P3/DE_SO; các tên bài/đề con của E/T và nội dung chi tiết Khóa I chưa có đủ trong repository nên không được bịa thêm.

Đáp án chuẩn nằm trong `Topics.AnswerKeyJson`; URL và thông tin file nằm trong `Documents`. `StudentProgress` lưu `CompletionPercent` của lần nộp mới nhất và `ScorePercent`/`Score` cao nhất. `HomeworkSubmissions` là lịch sử các lần nộp; payload của bản ghi cũ có thể không khả dụng nếu schema cũ không lưu `SubmittedAnswers`.

### Mức kiểm chứng tại baseline

| Yêu cầu | Bằng chứng hiện tại | Việc còn thiếu trước khi xác nhận đạt |
| --- | --- | --- |
| FR1 - Cây học liệu động | Có endpoint `GET /courses/tree`. | Kiểm thử API với taxonomy rỗng, không hoạt động và dữ liệu nhiều cấp. |
| FR2 - Telemetry | Endpoint tài liệu cập nhật `ViewCount` và `LastAccessed`. | Chốt "lượt xem" là mở chuyên đề hay mở từng tài liệu; kiểm thử cập nhật và ghi nhận trùng. |
| FR3 - Chấm bài | Có grading service và 5 unit tests; thang điểm và dung sai số đã được xác nhận. | Kiểm thử dữ liệu không hợp lệ và luồng lưu kết quả qua API/DB. |
| FR4 - Mở khóa đáp án | API từ chối bài rỗng, chấm bài và append `HomeworkSubmissions` cùng cập nhật progress trong transaction. | Unit tests đạt; cần integration test/SQL Server và xác nhận URL không lộ sau khi submit rỗng. |
| FR7 - Tách progress/score | Schema có `CompletionPercent`, `ScorePercent`; API progress/analytics trả riêng hai trường, giữ điểm cao nhất. | Frontend chưa dùng riêng hai chỉ số; kiểm tra migration/backfill và integration. |
| FR5 - Dashboard giáo viên | Có API analytics với lọc theo `topicId` và tùy chọn nhóm lớp. | Xác nhận hành vi UI, quyền truy cập và kết quả trên dữ liệu đại diện. |
| FR6 - Adaptive MVP | Chấp nhận mục tiêu khuyến nghị chuyên đề/luyện tập theo điểm và lịch sử; chưa có cơ chế trong code. | Đặc tả cách xếp hạng, lý do khuyến nghị, quyền giáo viên và kiểm thử chất lượng khuyến nghị. |
| NFR1 - Nén PDF | Có script nén và mục tiêu dung lượng trong tài liệu. | Đo toàn bộ tập PDF thực tế, kiểm tra chất lượng đọc được và ghi nhận dung lượng trước/sau. |
| NFR2 - Hiệu năng/không lộ URL | Có ngưỡng < 1 giây; backend từ chối payload rỗng trước khi lưu và cấp URL đáp án theo trạng thái đã nộp. | Định nghĩa phép đo/môi trường/tải; thêm integration test cho URL và luồng mở khóa. |

Validation hiện tại: `npm.cmd test --prefix backend` đạt 9/9 tests; frontend build thành công ở lần baseline trước và frontend không thay đổi trong increment này. Unit tests không thay thế integration test trên SQL Server, UAT hay kiểm thử NFR.

## 3. Quyết định nghiệp vụ đã xác nhận và điểm còn mở

Các lựa chọn dưới đây do chủ dự án xác nhận ngày 2026-11-15; trạng thái thực hiện và kiểm chứng được ghi riêng trong bảng bên trên.

### Đã xác nhận

- Thang điểm phần I, II, III đang ghi trong SRS là quy tắc chính thức.
- Chỉ bài nộp có ít nhất một câu trả lời mới mở khóa đáp án chép tay.
- Cho phép nộp lại và phải giữ lịch sử từng lần nộp, không chỉ ghi đè.
- Theo dõi riêng phần trăm hoàn thành và phần trăm điểm.
- MVP dùng 4 loại tài liệu: `nen_tang`, `luyen_tap`, `dap_an_nen_tang`, `dap_an_luyen_tap`. `co_bia` không thuộc bộ loại MVP đã xác nhận.
- Bài nộp rỗng bị từ chối, không tạo attempt. Một giá trị `false` ở ý Đúng/Sai hoặc `0` ở câu trả lời số vẫn là câu trả lời hợp lệ.
- Tỷ lệ hoàn thành tính theo số ô trả lời đã điền / tổng ô trả lời; mỗi ý Đúng/Sai là một ô riêng. Tỷ lệ điểm tính riêng.
- So sánh câu trả lời số dùng sai số tuyệt đối `< 1e-6`; tiếp tục hỗ trợ dấu phẩy thập phân như hiện tại.
- MVP khuyến nghị chuyên đề/luyện tập tiếp theo dựa trên điểm và lịch sử làm bài.

### Còn cần đặc tả trước khi thiết kế hoặc triển khai

1. **Adaptive:** chốt ngưỡng/thuật toán xếp hạng khuyến nghị, giải thích lý do đề xuất, và quyền giáo viên can thiệp.
2. **Telemetry:** xác định sự kiện được đếm (mở chuyên đề hay từng tài liệu), thời điểm ghi nhận và phạm vi sử dụng dữ liệu học tập.
3. **Migration:** chạy cả ba migration trên database staging/backup và rà soát các bản ghi lịch sử không có payload câu trả lời cùng nhánh T_DE được archive; không chạy trực tiếp trên production trước khi xác nhận backup/kết quả backfill.

## 4. Quy trình và cổng kiểm soát theo giai đoạn

Phát triển theo vòng lặp ngắn và tăng trưởng từng phần. Các giai đoạn là cổng chất lượng, không phải waterfall cứng; phản hồi UAT có thể đưa yêu cầu về giai đoạn trước.

| Giai đoạn | Hoạt động và sản phẩm bàn giao | Cổng kiểm soát |
| --- | --- | --- |
| 0. Khám phá | Problem statement, người dùng, quy trình hiện tại, giả định và rủi ro. | Người dùng mục tiêu và vấn đề cần giải quyết được xác nhận. |
| 1. Đặc tả yêu cầu | SRS, user stories, FR/NFR có ID, tiêu chí nghiệm thu và traceability. | Mỗi yêu cầu ưu tiên cao có cách kiểm chứng; quyết định nghiệp vụ có chủ sở hữu. |
| 2. Mô hình hóa | Use case/activity cho luồng chính; state model cho nộp/mở khóa; ERD và quy tắc nghiệp vụ. | Mô hình thống nhất với SRS và dữ liệu; ngoại lệ chính được bao phủ. |
| 3. Kiến trúc và trải nghiệm | Sơ đồ context/container, hợp đồng API, ADR khi có lựa chọn khó đảo ngược, wireframe/prototype. | Quyết định kiến trúc đáp ứng yêu cầu chất lượng; UI được rà soát với người dùng. |
| 4. Phát triển tăng dần | Lát cắt dọc nhỏ qua UI → API → dữ liệu; code review; cập nhật tài liệu liên quan. | Build, lint nếu đã cấu hình, unit và integration tests liên quan đều đạt. |
| 5. Kiểm chứng | Kiểm thử chức năng/NFR, UAT với học sinh và giáo viên, xử lý lỗi theo mức độ. | Tiêu chí nghiệm thu đạt; lỗi nghiêm trọng không còn mở; có quyết định chấp nhận phát hành. |
| 6. Phát hành và tiến hóa | Hướng dẫn triển khai/khôi phục, backup, theo dõi vận hành, thu thập phản hồi, ưu tiên backlog mới. | Có người chịu trách nhiệm vận hành và đường lui khi phát hành thất bại. |

### Nguyên tắc thiết kế và triển khai

- Mỗi yêu cầu có ID, nguồn gốc, tiêu chí nghiệm thu và ít nhất một phép kiểm chứng tương ứng.
- Ưu tiên giải quyết một luồng người dùng hoàn chỉnh hơn là xây nhiều lớp kỹ thuật chưa nối với nhau.
- Thiết kế module theo domain (identity, catalog, homework, progress, analytics); không tạo abstraction nếu chưa có nhu cầu thật.
- Giữ đáp án chuẩn ở backend; UI không phải ranh giới bảo mật cho quyền truy cập đáp án.
- Tách rõ trạng thái đã nộp, điểm đạt và tiến độ học; chỉ gộp khi nghiệp vụ xác nhận chúng đồng nghĩa.
- Mọi thay đổi schema cần script/migration có thể lặp lại có kiểm soát, dữ liệu mẫu tương ứng và kế hoạch backup/rollback.
- Kiểm thử từ rẻ đến đắt: unit → integration/API + database → end-to-end/UAT → NFR.
- Không xem số lượng test hay coverage là bằng chứng thay thế cho tiêu chí nghiệm thu.

## 5. Backlog nền tảng đề xuất

Thứ tự dưới đây phản ánh phụ thuộc nghiệp vụ/kỹ thuật; cần cập nhật sau khi xác nhận quyết định ở mục 3.

1. **Đặc tả phần còn mở P0:** ngưỡng/giải thích khuyến nghị adaptive, telemetry và tiêu chí nghiệm thu cho các quy tắc đã xác nhận.
2. **Chuẩn hóa yêu cầu P0:** chuyển FR/NFR thành user stories và tiêu chí nghiệm thu có thể kiểm thử; dùng trạng thái `proposed / accepted / implemented / verified`.
3. **Xác minh migration P1:** chạy schema/migrations trên database staging có dữ liệu cũ, kiểm tra backfill score/completion/history và rollback khi lỗi.
4. **Xây lát cắt dọc P1:** thêm integration tests cho quyền truy cập, transaction/rollback và giữ từng attempt; cập nhật UI sau khi được duyệt.
5. **Xây vertical slice adaptive P1:** triển khai hành vi cá nhân hóa đã được đặc tả, có tiêu chí nghiệm thu và khả năng giải thích/kiểm soát cho giáo viên.
6. **Hoàn thiện quản trị P2:** xác nhận use cases cho tạo/cập nhật học liệu, dashboard theo lớp, quản lý tài khoản và xử lý lỗi dữ liệu.
7. **Nghiệm thu NFR và phát hành P2:** đo hiệu năng có phương pháp, kiểm kê/nén PDF, rà soát khả năng sử dụng và accessibility, backup/restore, UAT và hướng dẫn phát hành.

## 6. Traceability và quản lý thay đổi

Giữ một đường dẫn hai chiều:

`Problem / stakeholder → Requirement ID → Model / API / UI → Code → Test case → UAT result / release`

Khi sửa phạm vi hoặc quy tắc điểm, cập nhật SRS trước hoặc cùng thay đổi code; ghi quyết định kiến trúc đáng kể dưới dạng ADR ngắn; mỗi increment có mục tiêu, tiêu chí hoàn thành và ghi chú phát hành. Không đánh dấu yêu cầu "verified" chỉ vì endpoint/component đã tồn tại.

## Tài liệu liên quan

- [Đặc tả yêu cầu hiện tại](./PROJECT_SPECIFICATION.md)
- [Thư mục mô hình UML](./uml/README.md)
- [Schema cơ sở dữ liệu](../database/schema.sql)
