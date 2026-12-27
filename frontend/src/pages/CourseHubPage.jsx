import { getCourseDisplayTitle, getChapterDisplayTitle, getTopicDisplayTitle } from "../displayTitles.js";

const CORE_COURSE_IDS = ["K", "I", "E", "T"];
const EXAM_COURSE_IDS = ["P2", "P3", "DE_SO"];

const COURSE_DESCRIPTIONS = {
  K: "Củng cố kiến thức nền tảng và các dạng bài trọng tâm theo chương trình Toán 12.",
  I: "Rèn luyện chuyên đề nâng cao, bài toán vận dụng và vận dụng cao.",
  E: "Hệ thống kiến thức trọng điểm, tập trung vào các dạng câu hỏi trong đề thi.",
  T: "Luyện đề theo cấu trúc kỳ thi và thực hành trong điều kiện phòng thi.",
  P2: "Ôn tập chuyên sâu dạng câu hỏi Đúng / Sai của kỳ thi tốt nghiệp THPT.",
  P3: "Rèn kỹ năng xử lý câu hỏi trả lời ngắn theo cấu trúc đề thi.",
  DE_SO: "Luyện tập và xem lời giải đề thi từ các trường, sở giáo dục.",
};

function getProgress(progress, topicId) {
  return progress.find((item) => item.topicId === topicId);
}

function collectTopics(tree) {
  return tree.flatMap((course) =>
    (course.chapters || []).flatMap((chapter) =>
      (chapter.topics || []).map((topic) => ({ ...topic, courseId: course.id, chapterId: chapter.id }))
    )
  );
}

function courseMetrics(course, progress) {
  const chapters = Array.isArray(course.chapters) ? course.chapters : [];
  const topics = chapters.flatMap((chapter) => Array.isArray(chapter.topics) ? chapter.topics : []);
  const completed = topics.filter((topic) => getProgress(progress, topic.id)?.submitted).length;
  return {
    chapters: chapters.length,
    topics: topics.length,
    completed,
    percent: topics.length ? Math.round((completed / topics.length) * 100) : 0,
  };
}

function CourseCard({ course, progress, onOpenCourse }) {
  const metrics = courseMetrics(course, progress);
  const upcoming = metrics.topics === 0;
  const countLabel = [
    metrics.chapters > 0 ? `${metrics.chapters} chương` : "",
    metrics.topics > 0 ? `${metrics.topics} chuyên đề` : "",
  ].filter(Boolean).join(" · ") || "Nội dung đang cập nhật";
  return (
    <button className={`course-card course-card-${course.id === "DE_SO" ? "de_so" : course.id === "P2" ? "p2" : course.id === "P3" ? "p3" : course.id === "K" ? "k" : course.id === "I" ? "i" : course.id === "E" ? "e" : "t"} ${upcoming ? "is-upcoming" : ""}`} type="button" onClick={() => onOpenCourse(course.id)}>
      <div className="course-card-top">
        <span className="course-code-badge">KHÓA {course.id}</span>
        <span className="course-count-label">{countLabel}</span>
      </div>
      <h3>{getCourseDisplayTitle(course.id, course.name)}</h3>
      <p>{COURSE_DESCRIPTIONS[course.id] || "Khám phá lộ trình học tập và các chuyên đề của khóa học."}</p>
      <div className="course-card-progress">
        {upcoming ? <div><span>Nội dung học</span><strong>Sắp ra mắt</strong></div> :
        <div><span>Tiến độ khóa học</span><strong>{metrics.percent}%</strong></div>}
        {!upcoming &&
        <div className="course-progress-track" role="progressbar" aria-label={`Tiến độ khóa học`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={metrics.percent}>
          <span style={{ width: `${metrics.percent}%` }} />
        </div>}
      </div>
      <span className="course-card-action">Khám phá lộ trình <b aria-hidden="true">→</b></span>
    </button>
  );
}

function orderedCourses(tree, ids) {
  return ids.map((id) => tree.find((course) => course.id === id)).filter(Boolean);
}

export default function CourseHubPage({ tree, progress, onOpenCourse, onOpenTopic }) {
  const allTopics = collectTopics(tree);
  const progressByTopic = new Map(progress.map((item) => [item.topicId, item]));
  const latestActiveProgress = [...progress]
    .filter((item) => !item.submitted && (item.viewCount > 0 || item.completionPercent > 0))
    .sort((a, b) => new Date(b.lastAccessed || 0) - new Date(a.lastAccessed || 0))[0];
  const latestActiveTopic = latestActiveProgress
    ? allTopics.find((topic) => topic.id === latestActiveProgress.topicId)
    : null;
  const firstUnfinishedTopic = allTopics.find((topic) => !progressByTopic.get(topic.id)?.submitted);
  const continueTopic = latestActiveTopic || firstUnfinishedTopic || allTopics[0];
  const completedCount = allTopics.filter((topic) => progressByTopic.get(topic.id)?.submitted).length;
  const overallPercent = allTopics.length ? Math.round((completedCount / allTopics.length) * 100) : 0;
  const coreCourses = orderedCourses(tree, CORE_COURSE_IDS);
  const examCourses = orderedCourses(tree, EXAM_COURSE_IDS);
  const listedIds = new Set([...CORE_COURSE_IDS, ...EXAM_COURSE_IDS]);
  const otherCourses = tree.filter((course) => !listedIds.has(course.id));

  if (!tree.length) {
    return (
      <main className="hub-page">
        <div className="surface-card empty-course-hub">
          <h1>Chưa có dữ liệu khóa học</h1>
          <p>Kho học liệu sẽ hiển thị tại đây khi dữ liệu khóa học được tải thành công.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="hub-page">
      <header className="hub-page-heading">
        <div>
          <p className="eyebrow">LỚP TOÁN 12 THẦY KIỆT</p>
          <h1>Kho học liệu</h1>
          <p>Chọn phân hệ, theo dõi lộ trình và tiếp tục học theo tiến độ của bạn.</p>
        </div>
        <div className="hub-overview-stats" aria-label="Quy mô kho học liệu">
          <span><strong>{tree.length}</strong> phân hệ</span>
          <span><strong>{allTopics.length}</strong> chuyên đề</span>
        </div>
      </header>

      <section className="continue-banner" aria-label="Tiếp tục học gần nhất">
        <div className="continue-banner-copy">
          <p className="eyebrow">LỘ TRÌNH ĐANG TIẾP TỤC</p>
          <h2>{continueTopic ? `${continueTopic.id}: ${getTopicDisplayTitle(continueTopic.id, continueTopic.name)}` : "Chọn một khóa học để bắt đầu"}</h2>
          <p>{continueTopic ? `${continueTopic.courseId} · ${continueTopic.chapterId}` : "Khám phá lộ trình học Toán 12 của bạn."}</p>
        </div>
        <div className="continue-banner-progress">
          <div><span>Tiến độ toàn khóa học</span><strong>{overallPercent}%</strong></div>
          <div className="course-progress-track" role="progressbar" aria-label="Tiến độ toàn khóa học" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallPercent}>
            <span style={{ width: `${overallPercent}%` }} />
          </div>
        </div>
        <button
          className="button button-primary"
          type="button"
          disabled={!continueTopic}
          onClick={() => continueTopic && onOpenTopic(continueTopic.id, continueTopic.courseId, continueTopic.chapterId)}
        >
          Tiếp tục học <span aria-hidden="true">→</span>
        </button>
      </section>

      <section className="course-section" aria-labelledby="core-courses-title">
        <div className="course-section-heading">
          <div>
            <p className="eyebrow">LỘ TRÌNH HỌC TẬP</p>
            <h2 id="core-courses-title">4 khóa học cốt lõi</h2>
          </div>
          <span>KHÓA K · I · E · T</span>
        </div>
        <div className="course-grid-core">
          {coreCourses.map((course) => (
            <CourseCard key={course.id} course={course} progress={progress} onOpenCourse={onOpenCourse} />
          ))}
        </div>
      </section>

      <section className="course-section exam-course-section" aria-labelledby="exam-courses-title">
        <div className="course-section-heading">
          <div>
            <p className="eyebrow">LUYỆN TẬP THEO CẤU TRÚC ĐỀ THI</p>
            <h2 id="exam-courses-title">CHUYÊN ĐỀ TRỌNG TÂM &amp; LUYỆN ĐỀ THPTQG 2027</h2>
          </div>
        </div>
        <div className="course-grid-exam">
          {examCourses.map((course) => (
            <CourseCard key={course.id} course={course} progress={progress} onOpenCourse={onOpenCourse} />
          ))}
        </div>
      </section>

      {otherCourses.length > 0 && (
        <section className="course-section" aria-labelledby="other-courses-title">
          <div className="course-section-heading"><h2 id="other-courses-title">Khóa học khác</h2></div>
          <div className="course-grid-exam">
            {otherCourses.map((course) => (
              <CourseCard key={course.id} course={course} progress={progress} onOpenCourse={onOpenCourse} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

