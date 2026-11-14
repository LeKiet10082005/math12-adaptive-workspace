import { getPool, sql } from "../config/db.js";
import {
  EmptyHomeworkSubmissionError,
  hasAnyAnswer,
  submitHomework,
} from "../services/homeworkSubmission.js";

/** POST /homework/submit  body: { topicId, answers: { part1, part2, part3 } } */
export async function submit(req, res) {
  const { topicId, answers } = req.body || {};
  if (!topicId || answers === null || typeof answers !== "object" || Array.isArray(answers))
    return res.status(400).json({ message: "Thiếu topicId hoặc answers" });
  if (req.user.role === "admin") return res.status(403).json({ message: "Tài khoản giáo viên không nộp bài" });
  if (!hasAnyAnswer(answers))
    return res.status(400).json({ message: "Cần trả lời ít nhất một câu trước khi nộp bài" });

  const pool = await getPool();
  const topic = await pool.request().input("t", sql.VarChar(20), topicId)
    .query("SELECT AnswerKeyJson FROM Topics WHERE TopicID = @t AND IsActive = 1");
  const row = topic.recordset[0];
  if (!row) return res.status(404).json({ message: "Không tìm thấy chuyên đề" });
  if (!row.AnswerKeyJson) return res.status(409).json({ message: "Chuyên đề này chưa có đáp án chuẩn để chấm" });

  let submission;
  try {
    submission = await submitHomework({
      studentId: req.user.id,
      topicId,
      answerKey: JSON.parse(row.AnswerKeyJson),
      answers,
      persistAttempt: (attempt) => persistSubmission(pool, sql, attempt),
    });
  } catch (error) {
    if (error instanceof EmptyHomeworkSubmissionError)
      return res.status(400).json({ message: error.message });
    throw error;
  }

  res.json({
    unlocked: true,
    submissionId: submission.submissionId,
    result: submission.result,
    progress: {
      completionPercent: submission.completionPercent,
      scorePercent: submission.scorePercent,
    },
  });
}

async function persistSubmission(pool, sql, attempt) {
  const transaction = new sql.Transaction(pool);
  await transaction.begin();

  try {
    const saved = await new sql.Request(transaction)
      .input("s", sql.Int, attempt.studentId)
      .input("t", sql.VarChar(20), attempt.topicId)
      .input("answers", sql.NVarChar(sql.MAX), attempt.answersJson)
      .input("scorePct", sql.Decimal(5, 2), attempt.scorePercent)
      .query(`INSERT INTO dbo.HomeworkSubmissions
                  (StudentID, TopicID, AnswersJson, ScorePercent, SubmittedAt)
              OUTPUT inserted.SubmissionID, inserted.SubmittedAt
              VALUES (@s, @t, @answers, @scorePct, SYSUTCDATETIME());`);

    const savedSubmission = saved.recordset?.[0];
    const submissionId = savedSubmission?.SubmissionID;
    if (submissionId === undefined)
      throw new Error("Homework submission insert did not return a SubmissionID");

    await new sql.Request(transaction)
      .input("s", sql.Int, attempt.studentId)
      .input("t", sql.VarChar(20), attempt.topicId)
      .input("completionPct", sql.Decimal(5, 2), attempt.completionPercent)
      .input("scorePct", sql.Decimal(5, 2), attempt.scorePercent)
      .input("score", sql.Decimal(6, 2), attempt.score)
      .input("submittedAt", sql.DateTime2, savedSubmission.SubmittedAt)
      .query(`MERGE dbo.StudentProgress WITH (HOLDLOCK) AS p
              USING (SELECT @s AS StudentID, @t AS TopicID) AS src
                 ON p.StudentID = src.StudentID AND p.TopicID = src.TopicID
              WHEN MATCHED THEN UPDATE SET
                   IsHomeworkSubmitted = 1,
                   CompletionPercent = @completionPct,
                   ScorePercent = CASE WHEN @scorePct > p.ScorePercent THEN @scorePct ELSE p.ScorePercent END,
                   Score = CASE WHEN @scorePct > p.ScorePercent THEN @score ELSE p.Score END,
                   SubmittedAt = @submittedAt
              WHEN NOT MATCHED THEN INSERT
                   (StudentID, TopicID, IsHomeworkSubmitted, CompletionPercent, ScorePercent, Score, SubmittedAt)
                   VALUES (src.StudentID, src.TopicID, 1, @completionPct, @scorePct, @score, @submittedAt);`);

    await transaction.commit();
    return submissionId;
  } catch (error) {
    try {
      await transaction.rollback();
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        "Failed to save homework submission and roll back its transaction"
      );
    }
    throw error;
  }
}
