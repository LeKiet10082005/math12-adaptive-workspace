import { useMemo, useState } from "react";
import { getChapterDisplayTitle, getTopicDisplayTitle } from "../displayTitles.js";

const FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "not-started", label: "Chưa học" },
  { id: "learning", label: "Đang học" },
  { id: "done", label: "Đã hoàn thành" },
];

function topicStatus(progressItem) {
  if (progressItem?.submitted) return { id: "done", label: "Đã hoàn thành" };
  if (progressItem?.viewCount > 0 || progressItem?.completionPercent > 0) {
    return { id: "learning", label: "Đang học" };
  }
  return { id: "not-started", label: "Chưa học" };
}

export default function ChapterTopicsPage({ course, chapter, progress, onBack, onOpenHome, onOpenTopic }) {
  const [filter, setFilter] = useState("all");
  const progressMap = useMemo(() => new Map(progress.map((item) => [item.topicId, item])), [progress]);

  if (!course || !chapter) {
    return (
      <main className="topic-page chapter-top-spacing">
        <button type="button" className="back-button" onClick={onBack}>← Quay lại khóa học</button>
        <div className="surface-card"><p>Không tìm thấy chương học.</p></div>
      </main>
    );
  }

  const topics = chapter.topics || [];
  const completed = topics.filter((topic) => progressMap.get(topic.id)?.submitted).length;
  const percent = topics.length ? Math.round((completed / topics.length) * 100) : 0;
  const filteredTopics = topics.filter((topic) => filter === "all" || topicStatus(progressMap.get(topic.id)).id === filter);

  return (
    <main className="topic-page chapter-top-spacing">
      <button type="button" className="back-button" onClick={onBack}>← Quay lại lộ trình khóa học</button>

      <section className="chapter-summary">
        <div>
          <p className="eyebrow">CHƯƠNG {chapter.id}</p>
          <h1>{getChapterDisplayTitle(chapter.id, chapter.name)}</h1>
          <p>{topics.length} chuyên đề · {completed} đã hoàn thành</p>
        </div>
        <div className="chapter-summary-progress">
          <strong>{percent}%</strong>
          <div className="course-progress-track" role="progressbar" aria-label="Tiến độ chương" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
            <span style={{ width: `${percent}%` }} />
          </div>
        </div>
      </section>

      <section className="topic-list-section" aria-label="Danh sách chuyên đề">
        <div className="topic-list-heading">
          <div>
            <p className="eyebrow">NỘI DUNG CHƯƠNG {chapter.id}</p>
            <h2>Danh sách chuyên đề</h2>
            <p>Chọn một chuyên đề để xem học liệu và làm bài.</p>
          </div>
          <span className="heading-badge">{filteredTopics.length}/{topics.length} CHUYÊN ĐỀ</span>
        </div>

        <div className="topic-list-toolbar">
          <span className="topic-filter-label">Lọc theo tiến độ</span>
          <div className="topic-filter-row" role="group" aria-label="Lọc chuyên đề theo trạng thái">
            {FILTERS.map((item) => {
              const count = item.id === "all"
                ? topics.length
                : topics.filter((topic) => topicStatus(progressMap.get(topic.id)).id === item.id).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`filter-chip ${filter === item.id ? "is-selected" : ""}`}
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label} <span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="topic-list">
          {filteredTopics.map((topic) => {
            const item = progressMap.get(topic.id);
            const status = topicStatus(item);
            return (
              <article className="topic-card" key={topic.id}>
                <div className="topic-card-code">{topic.id}</div>
                <div className="topic-card-main">
                  <h2>{getTopicDisplayTitle(topic.id, topic.name)}</h2>
                  <div className="topic-card-meta">
                    <span className="tabular-nums">{item?.viewCount || 0} lượt xem</span>
                    <span className={`topic-status ${status.id}`}>
                      <span className="status-dot" aria-hidden="true" />{status.label}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => onOpenTopic(topic.id, course.id, chapter.id)}
                >
                  Vào học &amp; Làm bài <span aria-hidden="true">→</span>
                </button>
              </article>
            );
          })}
          {filteredTopics.length === 0 && (
            <div className="surface-card chart-empty">
              {topics.length ? "Không có chuyên đề nào thuộc trạng thái này." : "Chương này chưa có chuyên đề."}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
