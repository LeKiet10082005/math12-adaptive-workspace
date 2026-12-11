import { useEffect, useState } from "react";
import { getCourseDisplayTitle, getChapterDisplayTitle } from "../displayTitles.js";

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

  function chapterGroups(courseId, chapters) {
    if (courseId !== "K") return [{ title: "", chapters }];
    const calculus = chapters.filter((chapter) => ["KA", "KB", "KC", "KD"].includes(chapter.id));
    const geometry = chapters.filter((chapter) => ["KE", "KF"].includes(chapter.id));
    return [
      { title: "Giải tích – Thống kê & Xác suất", chapters: calculus },
      { title: "Hình học không gian Oxyz", chapters: geometry },
    ].filter((group) => group.chapters.length);
  }

  return (
    <aside className={`course-sidebar ${collapsed ? "is-collapsed" : ""}`} aria-label="Điều hướng học tập">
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
                  title={`${course.id} · ${course.name}`}
                  onClick={() => {
                    setExpandedCourseId(expanded ? "" : course.id);
                    onOpenCourse(course.id);
                  }}
                >
                  <span className="sidebar-course-code">{course.id}</span>
                  <span className="sidebar-course-name">{getCourseDisplayTitle(course.id, course.name)}</span>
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
                  {chapterGroups(course.id, chapters).map((group) => (
                    <div className="sidebar-chapter-group" key={group.title || course.id}>
                      {group.title && <p className="sidebar-chapter-group-title">{group.title}</p>}
                      {group.chapters.map((chapter) => (
                        <button
                          type="button"
                          className={`sidebar-chapter-link ${route.chapterId === chapter.id ? "is-active" : ""}`}
                          aria-current={(route.kind === "chapter" || route.kind === "topic") && route.chapterId === chapter.id ? "page" : undefined}
                          title={`${chapter.id} · ${chapter.name}`}
                          key={chapter.id}
                          onClick={() => onOpenChapter(course.id, chapter.id)}
                        >
                          <span className="sidebar-chapter-code">{chapter.id}</span>
                          <span>{getChapterDisplayTitle(chapter.id, chapter.name)}</span>
                        </button>
                      ))}
                    </div>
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
