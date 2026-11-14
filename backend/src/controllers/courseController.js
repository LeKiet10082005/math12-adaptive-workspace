import { getPool } from "../config/db.js";

/** Trả về cây Courses > Chapters > Topics đang hoạt động (IsActive = 1). */
export async function tree(_req, res) {
  const pool = await getPool();
  const { recordset } = await pool.request().query(`
    SELECT c.CourseID, c.CourseName, c.DisplayOrder AS CourseOrder,
           ch.ChapterID, ch.ChapterName, ch.DisplayOrder AS ChapterOrder,
           t.TopicID, t.TopicName, t.DisplayOrder AS TopicOrder
    FROM Courses c
    LEFT JOIN Chapters ch ON ch.CourseID = c.CourseID AND ch.IsActive = 1
    LEFT JOIN Topics t ON t.ChapterID = ch.ChapterID AND t.IsActive = 1
    WHERE c.IsActive = 1
    ORDER BY c.DisplayOrder, ch.DisplayOrder, t.DisplayOrder`);

  const courses = new Map();
  for (const r of recordset) {
    if (!courses.has(r.CourseID)) courses.set(r.CourseID, { id: r.CourseID, name: r.CourseName, chapters: new Map() });
    const course = courses.get(r.CourseID);
    if (!r.ChapterID) continue;
    if (!course.chapters.has(r.ChapterID)) course.chapters.set(r.ChapterID, { id: r.ChapterID, name: r.ChapterName, topics: [] });
    if (r.TopicID) course.chapters.get(r.ChapterID).topics.push({ id: r.TopicID, name: r.TopicName });
  }
  res.json([...courses.values()].map((c) => ({ ...c, chapters: [...c.chapters.values()] })));
}
