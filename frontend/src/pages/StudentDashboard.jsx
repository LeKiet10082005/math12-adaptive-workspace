import { useMemo } from "react";
import { getTopicDisplayTitle, getChapterDisplayTitle } from "../displayTitles.js";

function collectTopics(tree) {
  return (tree || []).flatMap((course) =>
    (course.chapters || []).flatMap((chapter) =>
      (chapter.topics || []).map((topic) => ({ ...topic, courseId: course.id, chapterId: chapter.id }))
    )
  );
}

function ScoreChart({ data }) {
  if (data.length < 3) {
    const remaining = 3 - data.length;
    const message = data.length
      ? `Làm thêm ${remaining} bài để xem xu hướng điểm của bạn.`
      : "Nộp bài ở một chuyên đề để xem biểu đồ điểm của bạn.";
    return (
      <div className="chart-empty">
        <svg viewBox="0 0 160 112" aria-hidden="true" focusable="false">
          <path d="M23 91.5h116M34 82V60m31 22V43m31 39V54m31 28V25" />
          <path d="m29 52 34-19 31 12 37-27" />
          <circle cx="29" cy="52" r="3.5" />
          <circle cx="63" cy="33" r="3.5" />
          <circle cx="94" cy="45" r="3.5" />
          <circle cx="131" cy="18" r="3.5" />
        </svg>
        <strong>Biểu đồ điểm đang chờ bạn</strong>
        <span>{message}</span>
      </div>
    );
  }
  const width = 560;
  const height = 190;
  const padding = { top: 18, right: 20, bottom: 32, left: 36 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const points = data.map((item, index) => ({
    ...item,
    x: padding.left + (data.length === 1 ? chartWidth / 2 : (index * chartWidth) / (data.length - 1)),
    y: padding.top + chartHeight - (item.scorePercent / 100) * chartHeight,
  }));
  const path = points.map((point, index) => `${index ? "L" : "M"} ${point.x} ${point.y}`).join(" ");

  return (
    <div className="score-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Điểm cao nhất theo chuyên đề">
        {[0, 50, 100].map((value) => {
          const y = padding.top + chartHeight - (value / 100) * chartHeight;
          return (
            <g key={value}>
              <line x1={padding.left} x2={width - padding.right} y1={y} y2={y} className="chart-gridline" />
              <text x={padding.left - 10} y={y + 4} textAnchor="end" className="chart-axis-label">{value}</text>
            </g>
          );
        })}
        <path d={path} className="chart-line" />
        {points.map((point) => (
          <g key={point.topicId}>
            <circle cx={point.x} cy={point.y} r="5" className="chart-point">
              <title>{point.topicName}: {point.scorePercent}%</title>
            </circle>
            <text x={point.x} y={height - 8} textAnchor="middle" className="chart-topic-label">
              {point.topicId}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function MetricCard({ label, value, detail, icon, accent }) {
  return (
    <article className="metric-card">
      <span className={`metric-icon ${accent || ""}`}>{icon}</span>
      <div>
        <span className="metric-label">{label}</span>
        <strong className="metric-value tabular-nums">{value}</strong>
        <span className="metric-detail">{detail}</span>
      </div>
    </article>
  );
}

export default function StudentDashboard({ user, tree, progress, progressLoading: loading, onOpenTopic, onOpenHome }) {
  const allTopics = useMemo(() => collectTopics(tree), [tree]);
  const progressByTopic = useMemo(
    () => new Map(progress.map((item) => [item.topicId, item])),
    [progress]
  );
  const continueTopic = allTopics.find((topic) => !progressByTopic.get(topic.id)?.submitted) || allTopics[0];
  const viewedCount = progress.filter((item) => item.viewCount > 0).length;
  const submittedCount = progress.filter((item) => item.submitted).length;
  const submittedScores = progress.filter((item) => item.submitted);
  const averageScore = submittedScores.length
    ? Math.round(submittedScores.reduce((sum, item) => sum + item.scorePercent, 0) / submittedScores.length)
    : null;
  const scoreData = [...submittedScores]
    .sort((a, b) => new Date(a.lastAccessed || 0) - new Date(b.lastAccessed || 0))
    .slice(-6);
  const foundations = tree.find((course) => course.id === "K");
  const foundationChapters = Array.isArray(foundations?.chapters) ? foundations.chapters : [];
  const examTopic = allTopics.find((topic) => topic.courseId === "T")
    || allTopics.find((topic) => topic.courseId === "DE_SO");

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">TỔNG QUAN TIẾN ĐỘ HỌC TẬP</p>
          <h1>Chào {user.fullName}, hôm nay mình học gì nào?</h1>
          <p className="muted-copy">Theo dõi tiến độ và tiếp tục hành trình chinh phục Toán 12.</p>
        </div>
      </section>

      <section className="dashboard-hero-grid">
        <article className="continue-card">
          <div className="continue-card-top">
            <span className="pill pill-light">LỘ TRÌNH CỦA BẠN</span>
            {continueTopic && <span className="continue-course">{continueTopic.courseId} · {continueTopic.chapterId}</span>}
          </div>
          <h3>{continueTopic ? `${continueTopic.id}: ${getTopicDisplayTitle(continueTopic.id, continueTopic.name)}` : "Chọn một khóa học để bắt đầu"}</h3>
          <p>{continueTopic ? "Tiếp tục chuyên đề gần nhất hoặc chọn khóa học trong Kho học liệu để bắt đầu." : "Các chuyên đề sẽ xuất hiện khi dữ liệu học liệu được nạp vào hệ thống."}</p>
          <div className="continue-progress">
            <div className="progress-caption">
              <span>Chuyên đề đã hoàn thành</span>
              <strong>{allTopics.length ? `${submittedCount}/${allTopics.length}` : "—"}</strong>
            </div>
            <div className="progress-track"><span style={{ width: `${allTopics.length ? (submittedCount / allTopics.length) * 100 : 0}%` }} /></div>
          </div>
          <button className="button button-white" disabled={!continueTopic} onClick={() => continueTopic && onOpenTopic(continueTopic.id)}>
            Tiếp tục học <span aria-hidden="true">→</span>
          </button>
        </article>
        <article className="focus-card">
          <span className="focus-overline">Điểm trung bình</span>
          <div className="focus-score tabular-nums">{averageScore === null ? "—" : averageScore}<small>{averageScore === null ? "" : "%"}</small></div>
          <p>{loading ? "Đang đồng bộ tiến độ..." : averageScore === null ? "Nộp bài để xem kết quả học tập." : `Tính trên ${submittedScores.length} bài đã nộp.`}</p>
          <div className="focus-progress" role="progressbar" aria-label="Điểm trung bình" aria-valuemin={0} aria-valuemax={100} aria-valuenow={averageScore === null ? 0 : averageScore}>
            <span style={{ width: `${averageScore === null ? 0 : averageScore}%` }} />
          </div>
        </article>
      </section>

      <section className="student-overview-section" aria-labelledby="student-overview-title">
        <div className="dashboard-section-heading">
          <div><p className="eyebrow">TỔNG QUAN</p><h2 id="student-overview-title">Các chỉ số học tập</h2></div>
          <span>{allTopics.length} chuyên đề trong lộ trình</span>
        </div>
        <div className="metric-grid">
          <MetricCard label="Chuyên đề đã xem" value={viewedCount} detail={`trên ${allTopics.length} chuyên đề`} icon="◉" accent="blue" />
          <MetricCard label="Bài tập đã nộp" value={submittedCount} detail={`trên ${allTopics.length} chuyên đề`} icon="✓" accent="green" />
          <MetricCard label="Điểm trung bình" value={averageScore === null ? "—" : `${averageScore}%`} detail={submittedScores.length ? `tính trên ${submittedScores.length} bài đã nộp` : "chưa có bài đã nộp"} icon="↗" accent="violet" />
          <MetricCard label="Khóa học" value={tree.length} detail="phân hệ đang mở" icon="▤" accent="orange" />
        </div>
      </section>

      <section className="dashboard-content-grid">
        <article className="surface-card chapter-progress-card">
          <div className="card-heading">
            <div><p className="eyebrow">KHÓA K · KIẾN THỨC NỀN TẢNG</p><h3>Tiến độ theo {foundationChapters.length || "—"} chương Toán 12</h3></div>
            <span className="heading-badge tabular-nums">{foundationChapters.length || "—"} CHƯƠNG</span>
          </div>
          {foundationChapters.length ? (
            <div className="chapter-progress-list">
              {foundationChapters.slice(0, 6).map((chapter, index) => {
                const chapterTopics = Array.isArray(chapter.topics) ? chapter.topics : [];
                const chapterProgress = chapterTopics.length
                  ? Math.round(chapterTopics.reduce((sum, topic) => sum + (progressByTopic.get(topic.id)?.completionPercent || 0), 0) / chapterTopics.length)
                  : 0;
                return (
                  <div className="chapter-progress-row" key={chapter.id}>
                    <div className="chapter-progress-meta">
                      <span className="chapter-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="chapter-name">{getChapterDisplayTitle(chapter.id, chapter.name)}</span>
                      <strong>{chapterProgress}%</strong>
                    </div>
                    <div className="progress-track progress-track-muted"><span style={{ width: `${chapterProgress}%` }} /></div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="chart-empty">Khóa K chưa có dữ liệu chương học.</div>
          )}
        </article>

        <article className="surface-card chart-card">
          <div className="card-heading">
            <div><p className="eyebrow">KẾT QUẢ CỦA BẠN</p><h3>Điểm theo chuyên đề</h3></div>
            <span className="chart-key"><i /> Điểm cao nhất</span>
          </div>
          <ScoreChart data={scoreData.map((item) => ({ ...item, topicId: item.topicId }))} />
          <p className="chart-footnote">Dữ liệu tính trên {submittedScores.length} bài đã nộp{submittedScores.length < 3 ? " · chưa đủ để tạo xu hướng" : " · sắp theo lần truy cập gần nhất"}.</p>
        </article>
      </section>

      <section className="exam-banner">
        <div className="exam-icon">◷</div>
        <div className="exam-copy">
          <span className="eyebrow">LUYỆN TẬP · CẤU TRÚC ĐỀ THI</span>
          <h3>Đề thi thử Toán 12</h3>
          <p>22 câu · 90 phút (12 Trắc nghiệm - 4 Đúng/Sai - 6 Trả lời ngắn)</p>
        </div>
        <button className="button button-primary" disabled={!examTopic} onClick={() => examTopic && onOpenTopic(examTopic.id)}>
          {examTopic ? "Xem đề" : "Chưa có đề"} <span aria-hidden="true">→</span>
        </button>
      </section>
    </div>
  );
}
