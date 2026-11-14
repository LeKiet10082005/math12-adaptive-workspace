import { getPool, sql } from "../config/db.js";
import { gradeSubmission } from "../services/grading.js";

/** POST /homework/submit  body: { topicId, answers: { part1, part2, part3 } } */
export async function submit(req, res) {
  const { topicId, answers } = req.body || {};
  if (!topicId || typeof answers !== "object" || answers === null)
    return res.status(400).json({ message: "Thiếu topicId hoặc answers" });
  if (req.user.role === "admin") return res.status(403).json({ message: "Tài khoản giáo viên không nộp bài" });

  const pool = await getPool();
  const topic = await pool.request().input("t", sql.VarChar(20), topicId)
    .query("SELECT AnswerKeyJson FROM Topics WHERE TopicID = @t AND IsActive = 1");
  const row = topic.recordset[0];
  if (!row) return res.status(404).json({ message: "Không tìm thấy chuyên đề" });
  if (!row.AnswerKeyJson) return res.status(409).json({ message: "Chuyên đề này chưa có đáp án chuẩn để chấm" });

  const result = gradeSubmission(JSON.parse(row.AnswerKeyJson), answers);

  // Cho phép nộp lại: lần sau ghi đè điểm. IsHomeworkSubmitted giữ = 1 để đáp án đã mở không bị khóa lại.
  await pool.request()
    .input("s", sql.Int, req.user.id)
    .input("t", sql.VarChar(20), topicId)
    .input("pct", sql.Decimal(5, 2), result.percent)
    .input("score", sql.Decimal(6, 2), result.earned)
    .input("ans", sql.NVarChar(sql.MAX), JSON.stringify(answers))
    .query(`MERGE StudentProgress AS p
            USING (SELECT @s AS StudentID, @t AS TopicID) AS src
               ON p.StudentID = src.StudentID AND p.TopicID = src.TopicID
            WHEN MATCHED THEN UPDATE SET IsHomeworkSubmitted = 1, CompletionPercent = @pct,
                 Score = @score, SubmittedAnswers = @ans, SubmittedAt = SYSUTCDATETIME()
            WHEN NOT MATCHED THEN INSERT (StudentID, TopicID, IsHomeworkSubmitted, CompletionPercent, Score, SubmittedAnswers, SubmittedAt)
                 VALUES (src.StudentID, src.TopicID, 1, @pct, @score, @ans, SYSUTCDATETIME());`);

  res.json({ unlocked: true, result });
}
