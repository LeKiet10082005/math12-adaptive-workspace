# Phase 1 — User analysis and scenarios

## Personas

### Học sinh ôn Toán 12 — Minh Anh

- **Context:** Uses a phone between classes and a laptop at home. Navigates by strand/topic code and often reopens the same worksheet.
- **Needs:** Resume quickly, read a PDF while answering, know what is saved, and see a clear reason when an answer key is locked.
- **Pain points:** Small controls on mobile, confusing repeated “Chương 1” labels, and uncertainty about whether a weak score means incomplete work or incorrect answers.
- **Design response:** Keep strand/chapter context visible, separate document from answer-entry areas, label `CompletionPercent` and `ScorePercent` distinctly, and make draft/submission status persistent and textual.

### Giáo viên Toán — Cô Hạnh

- **Context:** Checks topic progress before class on a laptop, sometimes on a phone. Needs to find students who have not opened or submitted a worksheet.
- **Needs:** Filter by the currently configured class group and topic; scan view count, last access, submission status and score with a clear sample size.
- **Pain points:** High-density tables, zeros that may mean “no data”, and filters that do not match current classes.
- **Design response:** Keep filters tied to `/admin/class-groups`, use labeled responsive rows, provide client-side search/sort/page/export, and separate loading, empty and error states.
- **Data note:** The requested walkthrough uses VIP/PRO as example class names, but the current database examples return `ADMIN` and `TOÁN 12`. This is a data mismatch, not a reason to hardcode either pair.

### Quản trị viên kiêm giáo viên — Thầy Kiệt

- **Context:** Maintains course materials and checks student analytics while using the admin account.
- **Needs:** Move between the course catalog and class analytics without losing context; verify that locked answer documents stay protected.
- **Pain points:** Different page navigation patterns and unclear access boundaries.
- **Design response:** One shell and breadcrumb pattern, role-aware navigation, and UI states driven by backend authorization/data.

## Scenario HS — KF3 → bài tập → nộp → mở đáp án

**Starting situation:** Minh Anh is authenticated, the API course tree includes `KF3`, and the topic has its practice PDF, an answer key, and a three-part `AnswerKeyJson`.

1. From the dashboard, she selects the continuation card or searches for `KF3`; the result gives course/chapter context.
2. The topic opens with the PDF and response sheet clearly separated. The practice PDF is available; answer PDFs show a lock explanation.
3. She answers an ABCD question, four Đ/S items, and a short-answer question. The draft indicator confirms local save.
4. She selects submit. If no response is present, submit is disabled. If some items remain unanswered, confirmation states how many and asks her to continue or submit.
5. On API success, the result shows score and completion as separate measures. The page refreshes topic documents/progress; answer PDFs become selectable only if the API now returns them unlocked.
6. If the network fails, the app preserves the draft, displays an error and allows retry. It does not optimistically unlock answer PDFs.

**End state:** `IsHomeworkSubmitted = 1` is represented only through the refreshed backend response. The student can review the returned score and open any answer document the backend has authorized.

## Scenario GV — theo dõi nhóm VIP/PRO theo chuyên đề

**Starting situation:** Cô Hạnh is authenticated as admin. She wants to inspect one topic for a target class, as in the supplied VIP/PRO example.

1. She opens the teacher dashboard and chooses a topic.
2. She selects a group from the options returned by `GET /admin/class-groups` (currently the seeded environment uses `ADMIN` and `TOÁN 12`; VIP/PRO appears only if those groups are actually configured).
3. KPIs and the student list update from `GET /admin/analytics`; all totals identify the number of students in the selected result.
4. She searches/sorts the returned rows, changes page size, or exports that filtered result as CSV.
5. If the server fails, a retry action appears. If there are no rows, the message preserves the topic/group context instead of showing a false 0% class average.

**End state:** Teacher can identify follow-up students using existing view/submission/score fields. No answer-level heatmap is shown because the endpoint does not return answer-by-item data.

## HTA — student learning task

```mermaid
flowchart TD
  A[0. Học và theo dõi tiến độ] --> B[1. Chọn nội dung]
  A --> C[2. Đọc và làm bài]
  A --> D[3. Kiểm tra kết quả]
  B --> B1[1.1 Tiếp tục bài gần nhất]
  B --> B2[1.2 Duyệt phân hệ > chương > chuyên đề]
  B --> B3[1.3 Tìm bằng mã/tên]
  C --> C1[2.1 Chọn tài liệu được phép xem]
  C --> C2[2.2 Đọc PDF]
  C --> C3[2.3 Điền I / II / III]
  C --> C4[2.4 Xác nhận bản nháp đã lưu]
  C --> C5[2.5 Nộp bài]
  D --> D1[3.1 Xem điểm và độ hoàn thành]
  D --> D2[3.2 Mở đáp án nếu backend đã cấp quyền]
  D --> D3[3.3 Xem lịch sử lần nộp]
```

**Plan 0:** Resume from dashboard, or search/browse the course tree.

**Plan 1:** Choose the learning item and preserve its full strand/chapter/topic context.

**Plan 2:** Read, answer, confirm draft save, then submit. On network error, retry with the draft intact.
**Plan 3:** Review the separate score and completion values, then open authorized answer materials or submission history.

The scenario and task hierarchy follow the use of structured scenarios and actor goals described in 04-RequirementsEngineering.pdf, p. 41; UI feedback and recovery are grounded in 08-UIDesign.pdf, pp. 9–11.
