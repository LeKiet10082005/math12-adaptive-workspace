import { useEffect, useState } from "react";
import { errorMessage, topicsApi } from "../api/client.js";
import PdfSplitViewer, { getDocumentUrl } from "../components/PdfSplitViewer.jsx";
import AnswerSheet from "../components/AnswerSheet.jsx";
import { getTopicDisplayTitle } from "../displayTitles.js";

export default function StudentWorkspace({
  user,
  topicId,
  course,
  chapter,
  previousTopic,
  nextTopic,
  onBack,
  onOpenTopic,
  onSubmitted,
}) {
  const [topic, setTopic] = useState(null);
  const [activeDoc, setActiveDoc] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobilePanel, setMobilePanel] = useState("document");

  useEffect(() => {
    let active = true;
    setTopic(null);
    setActiveDoc(null);
    setError("");
    setLoading(true);
    topicsApi.documents(topicId)
      .then((response) => {
        if (!active) return;
        const data = response.data;
        setTopic(data);
        const unlockedAnswer = data.homeworkSubmitted
          ? data.documents.find((document) => document.type.startsWith("dap_an") && !document.locked && document.url)
          : null;
        setActiveDoc(unlockedAnswer || data.documents.find((document) => !document.locked && document.url) || null);
      })
      .catch((requestError) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [topicId, refreshKey]);

  if (loading) return (
    <main className="workspace-page workspace-state-page" aria-busy="true">
      <div className="surface-card workspace-state-card" role="status">
        <span className="loading-spinner" aria-hidden="true" />
        <div><p className="eyebrow">ĐANG TẢI HỌC LIỆU</p><h1>Một chút nữa thôi</h1><p>Đang lấy tài liệu và phiếu trả lời của chuyên đề.</p></div>
      </div>
    </main>
  );
  if (error) return (
    <main className="workspace-page workspace-state-page">
      <section className="surface-card workspace-state-card">
        <span className="workspace-state-icon error-state-icon" aria-hidden="true">!</span>
        <div className="workspace-state-copy">
          <p className="eyebrow">KHÔNG TẢI ĐƯỢC HỌC LIỆU</p>
          <h1>Chưa thể mở chuyên đề</h1>
          <p>Kiểm tra kết nối tới máy chủ rồi thử tải lại.</p>
          <p className="alert alert-error" role="alert">{error}</p>
          <div className="workspace-state-actions">
            <button type="button" className="button button-primary" onClick={() => setRefreshKey((key) => key + 1)}>Thử tải lại</button>
            <button type="button" className="button button-secondary" onClick={onBack}>Quay lại chương</button>
          </div>
        </div>
      </section>
    </main>
  );
  if (!topic) return null;

  const hasAnswerQuestions = ["part1", "part2", "part3"].some(
    (part) => topic.sheet?.[part]?.length > 0
  );

  return (
    <div className="workspace-page">
      <div className="workspace-container w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="workspace-mobile-tabs" role="tablist" aria-label="Chế độ học tập">
          <button type="button" role="tab" id="workspace-tab-document" aria-controls="workspace-panel-document" aria-selected={mobilePanel === "document"} className={mobilePanel === "document" ? "is-active" : ""} onClick={() => setMobilePanel("document")}>Tài liệu</button>
          <button type="button" role="tab" id="workspace-tab-answer" aria-controls="workspace-panel-answer" aria-selected={mobilePanel === "answer"} className={mobilePanel === "answer" ? "is-active" : ""} onClick={() => setMobilePanel("answer")}>Phiếu trả lời</button>
        </div>
        <header className="workspace-toolbar">
          <button type="button" className="back-button workspace-back" onClick={onBack}>
            ← Quay lại chương {chapter?.id || ""}
          </button>
          <div className="topic-switcher">
            <button
              type="button"
              disabled={!previousTopic}
              onClick={() => previousTopic && onOpenTopic(previousTopic.id, course?.id, chapter?.id)}
            >
              ← Bài trước
            </button>
            <button
              type="button"
              disabled={!nextTopic}
              onClick={() => nextTopic && onOpenTopic(nextTopic.id, course?.id, chapter?.id)}
            >
              Bài tiếp theo →
            </button>
          </div>
        </header>

        <section className="workspace-title">
          <div>
            <p className="eyebrow">{topic.topic.id} · BÀI HỌC</p>
            <h1>{getTopicDisplayTitle(topic.topic.id, topic.topic.name)}</h1>
          </div>
          {topic.homeworkSubmitted && (
            <span className="status-tag status-done">
              <span className="status-dot" aria-hidden="true" /> Đã nộp · Đáp án đã mở
            </span>
          )}
        </section>

        <PdfSplitViewer
          documents={topic.documents}
          activeDoc={activeDoc}
          onSelectDoc={setActiveDoc}
          mobilePanel={mobilePanel}
        >
          {user.role === "admin" ? (
            <div className="teacher-workspace-note">
              <span className="metric-icon blue">▤</span>
              <div>
                <strong>Chế độ xem giáo viên</strong>
                <p>Bạn có thể xem các tài liệu của chuyên đề này.</p>
              </div>
            </div>
          ) : hasAnswerQuestions ? (
            <AnswerSheet
              key={`${user.id}-${topic.topic.id}`}
              studentId={user.id}
              topicId={topic.topic.id}
              sheet={topic.sheet}
              onSubmitted={() => {
                setRefreshKey((key) => key + 1);
                onSubmitted?.();
              }}
            />
          ) : (
            <div className="answer-empty answer-unconfigured">
              <span className="metric-icon blue">✎</span>
              <h3>Phiếu trả lời tự động</h3>
              <p>
                Chuyên đề này chưa có bộ câu hỏi trắc nghiệm trực tuyến. Bạn có thể đọc hoặc tải phiếu bài tập PDF ở khung bên trái để tự luyện.
              </p>
              {!activeDoc?.url && <p>Chuyên đề này chưa có tài liệu PDF khả dụng.</p>}
              <div className="answer-empty-actions">
                <a
                  className="button button-primary document-action-link"
                  href={activeDoc?.url ? getDocumentUrl(activeDoc.url) : undefined}
                  download={activeDoc?.name || ""}
                  aria-disabled={!activeDoc?.url}
                  onClick={(event) => {
                    if (!activeDoc?.url) event.preventDefault();
                  }}
                >
                  Tải PDF
                </a>
                <a
                  className="button document-open-link document-action-link"
                  href={activeDoc?.url ? getDocumentUrl(activeDoc.url) : undefined}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!activeDoc?.url}
                  onClick={(event) => {
                    if (!activeDoc?.url) event.preventDefault();
                  }}
                >
                  Mở PDF toàn màn hình
                </a>
              </div>
            </div>
          )}
        </PdfSplitViewer>
      </div>
    </div>
  );
}
