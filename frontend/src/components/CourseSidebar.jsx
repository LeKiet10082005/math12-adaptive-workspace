import { useEffect, useState } from "react";
import { toSentenceCase } from "../utils/text.js";

export default function CourseSidebar({
  tree,
  route,
  isAdmin,
  collapsed,
  onNavigate,
  onOpenCourse,
  onOpenChapter,
}) {
  const [expandedCourseId, setExpandedCourseId] = useState(route.courseId || "");

  useEffect(() => {
    if (route.courseId) setExpandedCourseId(route.courseId);
  }, [route.courseId]);

  const isActive = (kind) => route.kind === kind;

  return (
    <aside className={`course-sidebar ${collapsed ? "is-collapsed" : ""}`} aria-label="Điều hướng học tập">
      <nav className="sidebar-primary-nav" aria-label="Khu vực chính">
        <button
          type="button"
          className={`sidebar-nav-link ${isActive("home") || isActive("course") || isActive("chapter") || isActive("topic") ? "is-active" : ""}`}
          aria-current={isActive("home") ? "page" : undefined}
          aria-label="Kho học liệu"
          title={collapsed ? "Kho học liệu" : undefined}
          onClick={() => onNavigate("/")}
        >
          <span className="sidebar-nav-icon" aria-hidden="true">▤</span><span>Kho học liệu</span>
        </button>
        <button
          type="button"
          className={`sidebar-nav-link ${isActive(isAdmin ? "class" : "progress") || (isAdmin && isActive("progress")) ? "is-active" : ""}`}
          aria-current={isActive(isAdmin ? "class" : "progress") || (isAdmin && isActive("progress")) ? "page" : undefined}
          aria-label={isAdmin ? "Quản lý lớp" : "Tiến độ học tập"}
          title={collapsed ? (isAdmin ? "Quản lý lớp" : "Tiến độ học tập") : undefined}
          onClick={() => onNavigate(isAdmin ? "/class" : "/progress")}
        >
          <span className="sidebar-nav-icon" aria-hidden="true">{isAdmin ? "▥" : "◷"}</span>
          <span>{isAdmin ? "Quản lý lớp" : "Tiến độ học tập"}</span>
        </button>
      </nav>

      <div className="sidebar-section-heading"><span>Phân hệ học tập</span></div>
      <nav className="sidebar-course-nav" aria-label="Phân hệ và chương học">
        {tree.map((course) => {
          const expanded = expandedCourseId === course.id;
          const selected = route.courseId === course.id;
          const chapters = course.chapters || [];
          return (
            <section className={`sidebar-course-group ${selected ? "is-current" : ""}`} key={course.id}>
              <div className="sidebar-course-row">
                <button
                  type="button"
                  className="sidebar-course-link"
                  aria-current={selected && route.kind === "course" ? "page" : undefined}
                  aria-label={`${course.id} — ${course.name}`}
                  title={`${course.id} · ${course.name}`}
                  onClick={() => {
                    setExpandedCourseId(expanded ? "" : course.id);
                    onOpenCourse(course.id);
                  }}
                >
                  <span className="sidebar-course-code">{course.id}</span>
                  <span className="sidebar-course-name">{toSentenceCase(course.name)}</span>
                </button>
                {!collapsed && chapters.length > 0 && (
                  <button
                    type="button"
                    className="sidebar-disclosure"
                    aria-label={`${expanded ? "Thu gọn" : "Mở rộng"} ${course.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedCourseId(expanded ? "" : course.id)}
                  >
                    <span aria-hidden="true">{expanded ? "⌄" : "›"}</span>
                  </button>
                )}
              </div>
              {!collapsed && expanded && chapters.length > 0 && (
                <div className="sidebar-chapters">
                  {chapters.map((chapter) => (
                    <button
                      type="button"
                      className={`sidebar-chapter-link ${route.chapterId === chapter.id ? "is-active" : ""}`}
                      aria-current={route.kind === "chapter" && route.chapterId === chapter.id ? "page" : undefined}
                      aria-label={`${course.id} · ${chapter.id} — ${chapter.name}`}
                      title={`${chapter.id} · ${chapter.name}`}
                      key={chapter.id}
                      onClick={() => onOpenChapter(course.id, chapter.id)}
                    >
                      <span className="sidebar-chapter-code">{chapter.id}</span>
                      <span>{toSentenceCase(chapter.name)}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {!tree.length && <p className="sidebar-empty">Chưa tải được danh sách phân hệ.</p>}
      </nav>
    </aside>
  );
}
