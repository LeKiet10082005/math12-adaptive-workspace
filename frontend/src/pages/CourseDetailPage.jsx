import { getCourseDisplayTitle, getChapterDisplayTitle } from "../displayTitles.js";

function courseStats(course, progress) {
  const chapters = Array.isArray(course.chapters) ? course.chapters : [];
  const topics = chapters.flatMap((chapter) => Array.isArray(chapter.topics) ? chapter.topics : []);
  const completed = topics.filter((topic) => progress.some((item) => item.topicId === topic.id && item.submitted)).length;
  return {
    chapterCount: chapters.length,
    topicCount: topics.length,
    completed,
    percent: topics.length ? Math.round((completed / topics.length) * 100) : 0,
  };
}

function progressForChapter(chapter, progress) {
  const topics = Array.isArray(chapter.topics) ? chapter.topics : [];
  const completed = topics.filter((topic) => progress.some((item) => item.topicId === topic.id && item.submitted)).length;
  return {
    topicCount: topics.length,
    completed,
    percent: topics.length ? Math.round((completed / topics.length) * 100) : 0,
  };
}

function ChapterCard({ course, chapter, progress, onOpenChapter }) {
  const stats = progressForChapter(chapter, progress);
  return (
    <button
      type="button"
      className="chapter-card"
      key={chapter.id}
      onClick={() => onOpenChapter(course.id, chapter.id)}
    >
      <div className="chapter-card-top">
        <span className="chapter-code">{chapter.id}</span>
        <span className={`chapter-status ${stats.completed === stats.topicCount && stats.topicCount > 0
          ? "done"
          : stats.completed > 0 ? "learning" : "not-started"}`}>
          <span className="status-dot" aria-hidden="true" />
          {stats.completed === stats.topicCount && stats.topicCount > 0
            ? "Đã hoàn thành"
            : stats.completed > 0 ? "Đang học" : "Chưa học"}
        </span>
      </div>
      <h3>{getChapterDisplayTitle(chapter.id, chapter.name)}</h3>
      <p>{stats.topicCount ? `${stats.topicCount} chuyên đề` : "Chưa có chuyên đề"}</p>
      <div className="chapter-card-progress">
        <div><span>Tiến độ</span><strong>{stats.percent}%</strong></div>
        <div className="course-progress-track"><span style={{ width: `${stats.percent}%` }} /></div>
      </div>
      <span className="chapter-card-action">Xem chuyên đề <b aria-hidden="true">→</b></span>
    </button>
  );
}

function ChapterGroup({ title, chapters, course, progress, onOpenChapter }) {
  if (!chapters.length) return null;
  return (
    <section className="chapter-group" aria-label={title}>
      <div className="course-section-heading chapter-group-heading">
        <h2>{title}</h2>
        <span>{chapters.length} chương</span>
      </div>
      <div className="chapter-group-grid">
        {chapters.map((chapter) => (
          <ChapterCard key={chapter.id} course={course} chapter={chapter} progress={progress} onOpenChapter={onOpenChapter} />
        ))}
      </div>
    </section>
  );
}

function chapterGroups(course) {
  const chapters = course.chapters || [];
  if (course.id !== "K") return [{ title: "Lộ trình chương", chapters }];

  const calculus = [];
  const geometry = [];
  const other = [];
  for (const chapter of chapters) {
    const code = String(chapter.id || "").toUpperCase();
    if (["A", "B", "C", "D"].some((suffix) => code.endsWith(suffix)) || code.endsWith("THXS")) {
      calculus.push(chapter);
    } else if (code.endsWith("E") || code.endsWith("F")) {
      geometry.push(chapter);
    } else {
      other.push(chapter);
    }
  }

  return [
    { title: "Phân môn Giải tích – Thống kê & Xác suất", chapters: calculus },
    { title: "Phân môn Hình học không gian Oxyz", chapters: geometry },
    ...(other.length ? [{ title: "Nội dung khác", chapters: other }] : []),
  ];
}

export default function CourseDetailPage({ course, progress, onBack, onOpenChapter }) {
  if (!course) {
    return (
      <main className="course-detail-page">
        <button type="button" className="back-button" onClick={onBack}>← Tất cả khóa học</button>
        <div className="surface-card"><p>Không tìm thấy khóa học này.</p></div>
      </main>
    );
  }

  const stats = courseStats(course, progress);
  const groups = chapterGroups(course);

  return (
    <main className="course-detail-page">
      <button type="button" className="back-button" onClick={onBack}>← Tất cả khóa học</button>

      <header className="course-detail-header">
        <div className="course-detail-title">
          <span className="course-code-badge">KHÓA {course.id}</span>
          <h1>{getCourseDisplayTitle(course.id, course.name)}</h1>
          <p>Chọn một chương để xem danh sách chuyên đề và tiếp tục lộ trình học của bạn.</p>
        </div>
        <div className="course-detail-stats">
          <div><strong>{stats.chapterCount || "—"}</strong><span>{stats.chapterCount ? "chương" : "Chưa có chương"}</span></div>
          <div><strong>{stats.topicCount || "—"}</strong><span>{stats.topicCount ? "chuyên đề" : "Chưa có chuyên đề"}</span></div>
          <div><strong>{stats.percent}%</strong><span>hoàn thành</span></div>
        </div>
        <div className="course-detail-progress" role="progressbar" aria-label="Tiến độ khóa học" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.percent}>
          <span style={{ width: `${stats.percent}%` }} />
        </div>
      </header>

      <div className="course-chapter-groups">
        {groups.map((group) => (
          <ChapterGroup
            key={group.title}
            title={group.title}
            chapters={group.chapters}
            course={course}
            progress={progress}
            onOpenChapter={onOpenChapter}
          />
        ))}
      </div>
    </main>
  );
}

