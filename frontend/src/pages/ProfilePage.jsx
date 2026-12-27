import { useMemo, useState } from "react";
import { getCourseDisplayTitle, getTopicDisplayTitle } from "../displayTitles.js";

const COURSE_ORDER = ["K", "I", "E", "T", "P2", "P3", "DE_SO"];
const COURSE_HINTS = {
  K: "Kiến thức nền tảng",
  I: "Chuyên đề nâng cao",
  E: "Tổng ôn trọng điểm",
  T: "Luyện đề thực chiến",
  P2: "Trọng tâm Đúng / Sai",
  P3: "Trọng tâm Trả lời ngắn",
  DE_SO: "Chữa đề Trường / Sở",
};

function topicCount(course) {
  return (course?.chapters || []).reduce((count, chapter) => count + (chapter.topics || []).length, 0);
}

function formatDate(value) {
  if (!value) return "Chưa có thời gian cập nhật";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có thời gian cập nhật";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function MetricCard({ label, value, detail, index, loading }) {
  return (
    <article className={`profile-kpi-card${loading ? " is-loading" : ""}`} aria-busy={loading || undefined}>
      <span className="profile-kpi-index" aria-hidden="true">{String(index).padStart(2, "0")}</span>
      <div className="profile-kpi-copy">
        <span className="profile-kpi-label">{label}</span>
        {loading ? <span className="profile-skeleton profile-skeleton-value" aria-hidden="true" /> : <strong className="profile-kpi-value tabular-nums">{value}</strong>}
        {loading ? <span className="profile-skeleton profile-skeleton-detail" aria-hidden="true" /> : <span className="profile-kpi-detail">{detail}</span>}
      </div>
    </article>
  );
}

function CourseRow({ code, course, progress, onNavigate }) {
  const total = topicCount(course);
  const topics = (course?.chapters || []).flatMap((chapter) => chapter.topics || []);
  const submitted = topics.filter((topic) => progress.some((item) => item.topicId === topic.id && item.submitted)).length;
  const percent = total ? Math.round((submitted / total) * 100) : 0;
  const status = !total ? "Sắp ra mắt" : percent === 100 ? "Hoàn thành" : submitted ? "Đang học" : "Đang mở";
  const statusKey = !total ? "upcoming" : percent === 100 ? "done" : submitted ? "learning" : "open";

  return (
    <button type="button" className="profile-course-row" disabled={!course} onClick={() => onNavigate(`/course/${encodeURIComponent(code)}`)}>
      <span className={`profile-course-code profile-course-code-${code.toLowerCase()}`}>{code}</span>
      <div className="profile-course-main">
        <div className="profile-course-heading">
          <div>
            <h3>{getCourseDisplayTitle(code, course?.name || COURSE_HINTS[code])}</h3>
            <p>{total ? `${course.chapters.length} chương · ${total} chuyên đề` : COURSE_HINTS[code]}</p>
          </div>
          <span className={`profile-course-status is-${statusKey}`}>{status}</span>
        </div>
        <div className="profile-course-progress-meta">
          <span>{total ? `${submitted}/${total} chuyên đề hoàn thành` : "Nội dung đang được chuẩn bị"}</span>
          <strong className="tabular-nums">{total ? `${percent}%` : "—"}</strong>
        </div>
        <div className="profile-course-track" role="progressbar" aria-label={`Tiến độ ${code}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          <span style={{ width: `${percent}%` }} />
        </div>
      </div>
    </button>
  );
}

function CourseSkeletons() {
  return (
    <div className="profile-course-grid" aria-label="Đang tải danh sách phân hệ" aria-busy="true">
      {COURSE_ORDER.map((code) => (
        <div className="profile-course-skeleton" key={code}>
          <span className="profile-skeleton profile-skeleton-code" />
          <div><span className="profile-skeleton profile-skeleton-title" /><span className="profile-skeleton profile-skeleton-detail" /><span className="profile-skeleton profile-skeleton-bar" /></div>
        </div>
      ))}
    </div>
  );
}

function SubmissionHistory({ items, tree, loading, error, onRetry, isAdmin }) {
  const topicById = useMemo(() => new Map(
    tree.flatMap((course) => (course.chapters || []).flatMap((chapter) =>
      (chapter.topics || []).map((topic) => [topic.id, { ...topic, courseId: course.id, chapterId: chapter.id }])
    ))
  ), [tree]);

  if (loading) {
    return (
      <div className="profile-history-list" aria-label="Đang tải lịch sử nộp bài" aria-busy="true">
        {[0, 1, 2, 3].map((item) => <div className="profile-history-skeleton" key={item}><span className="profile-skeleton profile-skeleton-code" /><span className="profile-skeleton profile-skeleton-title" /><span className="profile-skeleton profile-skeleton-detail" /></div>)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-feedback profile-feedback-error" role="alert">
        <span className="profile-feedback-mark" aria-hidden="true">!</span>
        <div><strong>Chưa tải được lịch sử nộp bài</strong><p>{error}</p></div>
        <button type="button" className="button button-secondary" onClick={onRetry}>Thử lại</button>
      </div>
    );
  }

  if (isAdmin || items.length === 0) {
    return (
      <div className="profile-empty-state">
        <span className="profile-empty-art" aria-hidden="true">
          <svg viewBox="0 0 96 80"><path d="M17 65h62M25 58V42m16 16V28m16 30V37m16 21V17" /><path d="m21 36 20-13 16 9 20-17" /><circle cx="21" cy="36" r="3" /><circle cx="41" cy="23" r="3" /><circle cx="57" cy="32" r="3" /><circle cx="77" cy="15" r="3" /></svg>
        </span>
        <h3>{isAdmin ? "Lịch sử nộp bài dành cho học sinh" : "Chưa có bài nộp"}</h3>
        <p>{isAdmin ? "Tài khoản quản trị không có lịch sử bài nộp cá nhân." : "Khi bạn nộp bài ở một chuyên đề, kết quả sẽ được lưu tại đây."}</p>
      </div>
    );
  }

  return (
    <div className="profile-history-list">
      {items.map((item) => {
        const topic = topicById.get(item.topicId);
        const courseCode = topic?.courseId || item.courseId || "TOÁN 12";
        return (
          <article className="profile-history-row" key={item.submissionId}>
            <span className="profile-history-code">{item.topicId}</span>
            <div className="profile-history-main">
              <h3>{getTopicDisplayTitle(item.topicId, topic?.name || item.topicName || item.topicId)}</h3>
              <p>{courseCode} · {formatDate(item.submittedAt)}</p>
            </div>
            <div className="profile-history-result">
              <span>Điểm số</span>
              <strong className="tabular-nums">{Number.isFinite(Number(item.scorePercent)) ? `${Math.round(Number(item.scorePercent))}%` : "—"}</strong>
            </div>
            <span className="profile-history-state"><span aria-hidden="true">✓</span> Đã nộp</span>
          </article>
        );
      })}
    </div>
  );
}

export default function ProfilePage({
  user,
  tree,
  progress,
  submissions,
  treeLoading,
  progressLoading,
  submissionsLoading,
  treeError,
  progressError,
  submissionsError,
  onNavigate,
  onRetryTree,
  onRetryProgress,
  onRetrySubmissions,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [showEditHint, setShowEditHint] = useState(false);
  const isAdmin = user.role === "admin";
  const submitted = useMemo(() => progress.filter((item) => item.submitted), [progress]);
  const allTopics = useMemo(() => tree.flatMap((course) => (course.chapters || []).flatMap((chapter) => chapter.topics || [])), [tree]);
  const averageScore = submitted.length
    ? Math.round(submitted.reduce((total, item) => total + (Number(item.scorePercent) || 0), 0) / submitted.length)
    : null;
  const historyItems = useMemo(() => submissions || [], [submissions]);
  const coursesById = useMemo(() => new Map(tree.map((course) => [course.id, course])), [tree]);
  const groupLabel = isAdmin ? "ADMIN" : user.classGroup || "TOÁN 12";
  const fullName = user.fullName || "Học viên";
  const initial = fullName.trim().slice(0, 1).toLocaleUpperCase("vi-VN") || "H";

  return (
    <section className="profile-page">
      <header className="profile-hero">
        <div className="profile-cover" aria-hidden="true">
          <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMid slice">
            <path d="M0 156C180 70 300 216 485 122s280-74 430-24 205 66 285-6v128H0z" />
            <path d="M0 183c180-86 300 60 485-34s280-74 430-24 205 66 285-6" />
            <circle cx="1015" cy="64" r="33" /><circle cx="1068" cy="64" r="33" /><circle cx="1041" cy="109" r="33" />
          </svg>
        </div>
        <div className="profile-identity">
          <div className="profile-avatar" aria-hidden="true">{initial}</div>
          <div className="profile-identity-copy">
            <div className="profile-name-row"><h1>{fullName}</h1><span className={`profile-group-badge${isAdmin ? " is-admin" : ""}`}>{groupLabel}</span></div>
            <p>{user.email || "Tài khoản học tập EdtechMath12"}</p>
            {showEditHint && <p className="profile-edit-hint" role="status">Để cập nhật tên hoặc nhóm lớp, bạn vui lòng liên hệ quản trị viên.</p>}
          </div>
          <button type="button" className="profile-edit-button" aria-expanded={showEditHint} onClick={() => setShowEditHint((visible) => !visible)}>
            {showEditHint ? "Đóng" : "Cách cập nhật"}
          </button>
        </div>
      </header>

      <div className="profile-tabs" role="tablist" aria-label="Các mục hồ sơ">
        <button id="profile-tab-overview" type="button" role="tab" aria-selected={activeTab === "overview"} aria-controls="profile-panel" className={activeTab === "overview" ? "is-active" : ""} onClick={() => setActiveTab("overview")}>Tổng quan & Phân hệ</button>
        <button id="profile-tab-history" type="button" role="tab" aria-selected={activeTab === "history"} aria-controls="profile-panel" className={activeTab === "history" ? "is-active" : ""} onClick={() => setActiveTab("history")}>Lịch sử nộp bài</button>
        <button id="profile-tab-security" type="button" role="tab" aria-selected={activeTab === "security"} aria-controls="profile-panel" className={activeTab === "security" ? "is-active" : ""} onClick={() => setActiveTab("security")}>Bảo mật & Tài khoản</button>
      </div>

      <section className="profile-tab-panel" id="profile-panel" role="tabpanel" aria-labelledby={`profile-tab-${activeTab}`}>
        {activeTab === "overview" && (
          <>
            <div className="profile-section-heading"><div><p className="eyebrow">TỔNG QUAN HỌC TẬP</p><h2>Hồ sơ và tiến độ của bạn</h2></div><span className="profile-updated-label">Dữ liệu từ không gian học tập</span></div>
            {treeError && <div className="profile-inline-error" role="alert"><strong>Không tải được danh sách phân hệ.</strong><span>{treeError}</span><button type="button" className="profile-inline-retry" onClick={onRetryTree}>Thử lại</button></div>}
            {progressError && <div className="profile-inline-error" role="alert"><strong>Chưa tải được tiến độ học tập.</strong><span>{progressError}</span><button type="button" className="profile-inline-retry" onClick={onRetryProgress}>Thử lại</button></div>}
            <div className="profile-kpi-grid">
              <MetricCard index={1} label="Phân hệ" value={treeLoading || treeError ? "—" : tree.length} detail={treeError ? "không tải được dữ liệu" : "trong lộ trình học"} loading={treeLoading} />
              <MetricCard index={2} label="Chuyên đề" value={treeLoading || treeError ? "—" : allTopics.length} detail={treeError ? "không tải được dữ liệu" : "đang có trong kho"} loading={treeLoading} />
              <MetricCard index={3} label="Bài đã nộp" value={isAdmin ? "—" : progressLoading ? "—" : submitted.length} detail={isAdmin ? "tài khoản quản trị" : "lượt nộp được ghi nhận"} loading={progressLoading && !isAdmin} />
              <MetricCard index={4} label="Điểm trung bình" value={isAdmin || progressLoading || averageScore === null ? "—" : `${averageScore}%`} detail={isAdmin ? "dành cho học sinh" : submitted.length ? `từ ${submitted.length} bài đã nộp` : "chưa có bài đã nộp"} loading={progressLoading && !isAdmin} />
            </div>
            <div className="profile-section-heading profile-course-section-heading"><div><p className="eyebrow">LỘ TRÌNH HỌC TẬP</p><h2>7 phân hệ</h2></div><span>Mở phân hệ để tiếp tục học</span></div>
            {treeLoading ? <CourseSkeletons /> : treeError ? (
              <div className="profile-course-unavailable">Danh sách phân hệ sẽ hiện lại sau khi kết nối được khôi phục.</div>
            ) : (
              <div className="profile-course-grid">
                {COURSE_ORDER.map((code) => <CourseRow key={code} code={code} course={coursesById.get(code)} progress={progress} onNavigate={onNavigate} />)}
              </div>
            )}
          </>
        )}

        {activeTab === "history" && (
          <section className="profile-history-panel">
            <div className="profile-section-heading"><div><p className="eyebrow">HOẠT ĐỘNG GẦN ĐÂY</p><h2>Lịch sử nộp bài</h2></div><span>{isAdmin ? "Tài khoản quản trị" : `${historyItems.length} bài đã nộp`}</span></div>
            <SubmissionHistory items={historyItems} tree={tree} loading={submissionsLoading} error={submissionsError} onRetry={onRetrySubmissions} isAdmin={isAdmin} />
          </section>
        )}

        {activeTab === "security" && (
          <section className="profile-security-panel">
            <div className="profile-section-heading"><div><p className="eyebrow">THÔNG TIN ĐĂNG NHẬP</p><h2>Bảo mật & Tài khoản</h2></div><span>Phiên đăng nhập hiện tại</span></div>
            <div className="profile-account-card">
              <div className="profile-account-card-heading"><span className="profile-account-icon" aria-hidden="true">AT</span><div><h3>Thông tin tài khoản</h3><p>Thông tin dùng để nhận diện bạn trong lớp học.</p></div></div>
              <dl className="profile-account-details">
                <div><dt>Họ và tên</dt><dd>{fullName}</dd></div>
                <div><dt>Email</dt><dd>{user.email || "Chưa cập nhật"}</dd></div>
                <div><dt>Nhóm lớp</dt><dd>{groupLabel}</dd></div>
                <div><dt>Vai trò</dt><dd>{isAdmin ? "Quản trị viên" : "Học sinh"}</dd></div>
              </dl>
              <p className="profile-account-note">Để thay đổi tên hoặc nhóm lớp, bạn vui lòng liên hệ quản trị viên.</p>
            </div>
            <div className="profile-logout-card">
              <div><p className="eyebrow">KẾT THÚC PHIÊN</p><h3>Đăng xuất khỏi tài khoản</h3><p>Thiết bị này sẽ quay về màn hình đăng nhập.</p></div>
              <button type="button" className="profile-logout-button" onClick={onLogout}>Đăng xuất <span aria-hidden="true">↗</span></button>
            </div>
          </section>
        )}
      </section>
    </section>
  );
}
