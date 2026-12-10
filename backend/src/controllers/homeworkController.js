import { getPool, sql } from "../config/db.js";
import { gradeSubmission } from "../services/grading.js";

/** POST /homework/submit  body: { topicId, answers: { part1, part2, part3 } } */
export async function submit(req, res) {
  const { topicId, answers } = req.body || {};
  if (!topicId || typeof answers !== "object" || answers === null)
    return res.status(400).json({ message: "Thiếu topicId hoặc answers" });
  if (req.user.role === "admin") return res.status(403).json({ message: "Tài khoản giáo viên không nộp bài" });

  const pool = await getPool();
  const topic = await pool.request().input("t", sql.VarChar(25), topicId)
    .query("SELECT AnswerKeyJson FROM Topics WHERE TopicID = @t AND IsActive = 1");
  const row = topic.recordset[0];
  if (!row) return res.status(404).json({ message: "Không tìm thấy chuyên đề" });
  if (!row.AnswerKeyJson) return res.status(409).json({ message: "Chuyên đề này chưa có đáp án chuẩn để chấm" });

  const answerKey = JSON.parse(row.AnswerKeyJson);
  const result = gradeSubmission(answerKey, answers);
  const completion = completionPercent(answerKey, answers);
  if (completion === 0) return res.status(400).json({ message: "Cần trả lời ít nhất một ý trước khi nộp bài" });

  // Ghi lịch sử và cập nhật tiến độ trong cùng transaction để không mất lần nộp.
  const transaction = new sql.Transaction(pool);
  let transactionStarted = false;
  try {
    await transaction.begin();
    transactionStarted = true;
    await new sql.Request(transaction)
      .input("s", sql.Int, req.user.id)
      .input("t", sql.VarChar(25), topicId)
      .input("pct", sql.Decimal(5, 2), result.percent)
      .input("completion", sql.Decimal(5, 2), completion)
      .input("score", sql.Decimal(6, 2), result.earned)
      .input("ans", sql.NVarChar(sql.MAX), JSON.stringify(answers))
      .query(`
        INSERT INTO dbo.HomeworkSubmissions
          (StudentID, TopicID, AnswersJson, Score, ScorePercent, SubmittedAt)
        VALUES (@s, @t, @ans, @score, @pct, SYSUTCDATETIME());

        MERGE dbo.StudentProgress WITH (HOLDLOCK) AS p
        USING (SELECT @s AS StudentID, @t AS TopicID) AS src
          ON p.StudentID = src.StudentID AND p.TopicID = src.TopicID
        WHEN MATCHED THEN UPDATE SET
          IsHomeworkSubmitted = 1,
          CompletionPercent = CASE WHEN p.CompletionPercent < @completion THEN @completion ELSE p.CompletionPercent END,
          ScorePercent = CASE WHEN p.ScorePercent < @pct THEN @pct ELSE p.ScorePercent END,
          Score = CASE WHEN p.Score IS NULL OR p.Score < @score THEN @score ELSE p.Score END,
          SubmittedAnswers = @ans,
          SubmittedAt = SYSUTCDATETIME()
        WHEN NOT MATCHED THEN INSERT
          (StudentID, TopicID, IsHomeworkSubmitted, CompletionPercent, ScorePercent,
           Score, SubmittedAnswers, SubmittedAt)
        VALUES
          (src.StudentID, src.TopicID, 1, @completion, @pct, @score, @ans, SYSUTCDATETIME());
      `);
    await transaction.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        throw new AggregateError(
          [error, rollbackError],
          "Nộp bài thất bại và transaction rollback cũng gặp lỗi",
          { cause: error }
        );
      }
    }
    throw error;
  }

  res.json({ unlocked: true, result });
}

function completionPercent(key, answers) {
  let total = 0;
  let answered = 0;

  for (const questionId of Object.keys(key.part1 || {})) {
    total += 1;
    if (String(answers.part1?.[questionId] ?? "").trim() !== "") answered += 1;
  }

  for (const [questionId, expected] of Object.entries(key.part2 || {})) {
    const given = Array.isArray(answers.part2?.[questionId]) ? answers.part2[questionId] : [];
    for (let index = 0; index < expected.length; index += 1) {
      total += 1;
      if (typeof given[index] === "boolean") answered += 1;
    }
  }

  for (const questionId of Object.keys(key.part3 || {})) {
    total += 1;
    if (String(answers.part3?.[questionId] ?? "").trim() !== "") answered += 1;
  }

  return total > 0 ? Math.round((answered / total) * 10000) / 100 : 0;
}
