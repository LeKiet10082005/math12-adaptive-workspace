import { getPool, sql } from "../config/db.js";

const ANSWER_TYPES = new Set(["dap_an_nen_tang", "dap_an_luyen_tap"]);

/** Từ đáp án chuẩn, chỉ lấy danh sách số câu của từng phần để frontend vẽ phiếu trả lời. */
function sheetShape(json) {
  if (!json) return null;
  const key = JSON.parse(json);
  const ids = (o) => Object.keys(o || {});
  return { part1: ids(key.part1), part2: ids(key.part2), part3: ids(key.part3) };
}

/**
 * FR2 + FR4: ghi nhận lượt xem, rồi trả danh sách tệp của chuyên đề.
 * Học sinh chưa nộp BTVN sẽ không nhận được FileURL của đáp án chép tay.
 */
export async function documents(req, res) {
  const { topicId } = req.params;
  const pool = await getPool();
  const isAdmin = req.user.role === "admin";
  let submitted = isAdmin;

  const topic = await pool.request().input("t", sql.VarChar(20), topicId)
    .query("SELECT TopicID, TopicName, AnswerKeyJson FROM Topics WHERE TopicID = @t AND IsActive = 1");
  if (!topic.recordset[0]) return res.status(404).json({ message: "Không tìm thấy chuyên đề" });

  if (!isAdmin) {
    const prog = await pool.request()
      .input("s", sql.Int, req.user.id)
      .input("t", sql.VarChar(20), topicId)
      .query(`MERGE StudentProgress AS p
              USING (SELECT @s AS StudentID, @t AS TopicID) AS src
                 ON p.StudentID = src.StudentID AND p.TopicID = src.TopicID
              WHEN MATCHED THEN UPDATE SET ViewCount = p.ViewCount + 1, LastAccessed = SYSUTCDATETIME()
              WHEN NOT MATCHED THEN INSERT (StudentID, TopicID, ViewCount, LastAccessed)
                   VALUES (src.StudentID, src.TopicID, 1, SYSUTCDATETIME())
              OUTPUT inserted.IsHomeworkSubmitted, inserted.ViewCount, inserted.CompletionPercent;`);
    submitted = !!prog.recordset[0].IsHomeworkSubmitted;
  }

  const docs = await pool.request().input("t", sql.VarChar(20), topicId)
    .query(`SELECT DocumentID, DocType, FileName, FileURL, FileSizeKB
            FROM Documents WHERE TopicID = @t AND IsActive = 1 ORDER BY DocumentID`);

  res.json({
    topic: { id: topic.recordset[0].TopicID, name: topic.recordset[0].TopicName },
    homeworkSubmitted: submitted,
    sheet: sheetShape(topic.recordset[0].AnswerKeyJson), // chỉ số câu, không lộ đáp án
    documents: docs.recordset.map((d) => {
      const locked = ANSWER_TYPES.has(d.DocType) && !submitted;
      return {
        id: d.DocumentID,
        type: d.DocType,
        name: d.FileName,
        sizeKB: d.FileSizeKB,
        locked,
        url: locked ? null : d.FileURL, // NFR2: không lộ URL đáp án khi chưa nộp bài
      };
    }),
  });
}
