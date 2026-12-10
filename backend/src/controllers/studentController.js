import { getPool, sql } from "../config/db.js";

/** GET /student/progress: tiến độ cá nhân theo từng chuyên đề. */
export async function progress(req, res) {
  const pool = await getPool();
  const { recordset } = await pool.request().input("s", sql.Int, req.user.id)
    .query(`SELECT p.TopicID, t.TopicName, p.ViewCount, p.LastAccessed,
                   p.IsHomeworkSubmitted, p.CompletionPercent, p.ScorePercent, p.Score
            FROM StudentProgress p JOIN Topics t ON t.TopicID = p.TopicID
            WHERE p.StudentID = @s ORDER BY p.LastAccessed DESC`);
  res.json(recordset.map((r) => ({
    topicId: r.TopicID, topicName: r.TopicName, viewCount: r.ViewCount, lastAccessed: r.LastAccessed,
    submitted: !!r.IsHomeworkSubmitted, completionPercent: Number(r.CompletionPercent),
    scorePercent: Number(r.ScorePercent), score: r.Score,
  })));
}

/** GET /student/submissions: lịch sử các lần nộp của học sinh hiện tại. */
export async function submissions(req, res) {
  const pool = await getPool();
  const { recordset } = await pool.request().input("s", sql.Int, req.user.id)
    .query(`SELECT h.SubmissionID, h.TopicID, t.TopicName, h.AnswersJson,
                   h.Score, h.ScorePercent, h.SubmittedAt
            FROM HomeworkSubmissions h
            JOIN Topics t ON t.TopicID = h.TopicID
            WHERE h.StudentID = @s
            ORDER BY h.SubmittedAt DESC, h.SubmissionID DESC`);
  res.json(recordset.map((r) => ({
    submissionId: r.SubmissionID,
    topicId: r.TopicID,
    topicName: r.TopicName,
    answers: JSON.parse(r.AnswersJson),
    score: Number(r.Score),
    scorePercent: Number(r.ScorePercent),
    submittedAt: r.SubmittedAt,
  })));
}
