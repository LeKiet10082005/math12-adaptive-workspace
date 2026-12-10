import { getPool, sql } from "../config/db.js";

/** GET /admin/class-groups: nhóm lớp đang có để bộ lọc dashboard không phụ thuộc ID seed. */
export async function classGroups(_req, res) {
  const pool = await getPool();
  const { recordset } = await pool.request()
    .query("SELECT ClassGroupID AS id, GroupName AS name FROM ClassGroups ORDER BY GroupName");
  res.json(recordset);
}

/** GET /admin/analytics?classGroupId=1&topicId=KF3: ai đã xem, đã nộp, điểm bao nhiêu. */
export async function analytics(req, res) {
  const { classGroupId, topicId } = req.query;
  if (!topicId) return res.status(400).json({ message: "Cần topicId" });

  const pool = await getPool();
  const rq = pool.request().input("t", sql.VarChar(25), String(topicId));
  let where = "s.Role = 'student' AND s.IsActive = 1";
  if (classGroupId) {
    rq.input("g", sql.Int, Number(classGroupId));
    where += " AND s.ClassGroupID = @g";
  }
  const { recordset } = await rq.query(`
    SELECT s.StudentID, s.FullName, g.GroupName,
           ISNULL(p.ViewCount, 0) AS ViewCount, p.LastAccessed,
           ISNULL(p.IsHomeworkSubmitted, 0) AS IsHomeworkSubmitted,
           ISNULL(p.CompletionPercent, 0) AS CompletionPercent,
           ISNULL(p.ScorePercent, 0) AS ScorePercent, p.Score
    FROM Students s
    LEFT JOIN ClassGroups g ON g.ClassGroupID = s.ClassGroupID
    LEFT JOIN StudentProgress p ON p.StudentID = s.StudentID AND p.TopicID = @t
    WHERE ${where}
    ORDER BY g.GroupName, s.FullName`);

  res.json(recordset.map((r) => ({
    studentId: r.StudentID, fullName: r.FullName, classGroup: r.GroupName,
    viewCount: r.ViewCount, lastAccessed: r.LastAccessed,
    submitted: !!r.IsHomeworkSubmitted, completionPercent: Number(r.CompletionPercent),
    scorePercent: Number(r.ScorePercent), score: r.Score,
  })));
}

/** POST /admin/topics  body: { topicId, chapterId, topicName, displayOrder?, answerKey? } */
export async function createTopic(req, res) {
  const { topicId, chapterId, topicName, displayOrder = 0, answerKey = null } = req.body || {};
  if (!topicId || !chapterId || !topicName) return res.status(400).json({ message: "Thiếu topicId, chapterId hoặc topicName" });
  const pool = await getPool();
  await pool.request()
    .input("id", sql.VarChar(25), topicId)
    .input("ch", sql.VarChar(15), chapterId)
    .input("name", sql.NVarChar(250), topicName)
    .input("ord", sql.Int, displayOrder)
    .input("key", sql.NVarChar(sql.MAX), answerKey ? JSON.stringify(answerKey) : null)
    .query(`INSERT INTO Topics (TopicID, ChapterID, TopicName, DisplayOrder, AnswerKeyJson)
            VALUES (@id, @ch, @name, @ord, @key)`);
  res.status(201).json({ topicId });
}

/** PUT /admin/documents/:id  body: { fileUrl, fileSizeKB? } sau khi nén PDF xong. */
export async function updateDocument(req, res) {
  const { fileUrl, fileSizeKB = null } = req.body || {};
  if (!fileUrl) return res.status(400).json({ message: "Thiếu fileUrl" });
  const pool = await getPool();
  const r = await pool.request()
    .input("id", sql.Int, Number(req.params.id))
    .input("url", sql.NVarChar(600), fileUrl)
    .input("size", sql.Int, fileSizeKB)
    .query("UPDATE Documents SET FileURL = @url, FileSizeKB = @size, UpdatedAt = SYSUTCDATETIME() WHERE DocumentID = @id");
  if (!r.rowsAffected[0]) return res.status(404).json({ message: "Không tìm thấy tài liệu" });
  res.json({ updated: true });
}
