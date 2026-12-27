import { useEffect, useMemo, useState } from "react";
import { authApi, coursesApi, errorMessage, studentApi } from "./api/client.js";
import TopNavbar from "./components/TopNavbar.jsx";
import BrandMark from "./components/BrandMark.jsx";
import { getCourseDisplayTitle, getChapterDisplayTitle, getTopicDisplayTitle } from "./displayTitles.js";
import CourseSidebar from "./components/CourseSidebar.jsx";
import AppBreadcrumbs from "./components/AppBreadcrumbs.jsx";
import Login from "./pages/Login.jsx";
import StudentDashboard from "./pages/StudentDashboard.jsx";
import StudentWorkspace from "./pages/StudentWorkspace.jsx";
import TeacherDashboard from "./pages/TeacherDashboard.jsx";
import CourseHubPage from "./pages/CourseHubPage.jsx";
import CourseDetailPage from "./pages/CourseDetailPage.jsx";
import ChapterTopicsPage from "./pages/ChapterTopicsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";

function withoutComplexNumbers(tree) {
  const normalize = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("vi-VN");
  return tree
    .filter((course) => !normalize(course.name).includes("so phuc"))
    .map((course) => ({
      ...course,
      chapters: course.chapters
        .filter((chapter) => !normalize(chapter.name).includes("so phuc"))
        .map((chapter) => ({
          ...chapter,
          topics: chapter.topics.filter((topic) => !normalize(topic.name).includes("so phuc")),
        })),
    }));
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));
  const [tree, setTree] = useState([]);
  const [treeError, setTreeError] = useState("");
  const [treeLoading, setTreeLoading] = useState(false);
  const [treeVersion, setTreeVersion] = useState(0);
  const [progress, setProgress] = useState([]);
  const [progressError, setProgressError] = useState("");
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressVersion, setProgressVersion] = useState(0);
  const [submissions, setSubmissions] = useState([]);
  const [submissionsError, setSubmissionsError] = useState("");
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [submissionsVersion, setSubmissionsVersion] = useState(0);
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const handlePopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (route.kind === "topic") {
      setSidebarCollapsed(true);
      setMobileSidebarOpen(false);
    }
  }, [route.kind]);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    authApi.me()
      .then((response) => setUser(response.data))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setTreeLoading(true);
    setTreeError("");
    coursesApi.tree()
      .then((response) => {
        if (active) {
          setTree(withoutComplexNumbers(response.data));
          setTreeError("");
        }
      })
      .catch((error) => {
        if (active) setTreeError(errorMessage(error));
      })
      .finally(() => {
        if (active) setTreeLoading(false);
      });
    return () => { active = false; };
  }, [user, treeVersion]);

  useEffect(() => {
    if (!user || user.role === "admin") {
      setProgress([]);
      setProgressError("");
      setProgressLoading(false);
      return;
    }
    let active = true;
    setProgressLoading(true);
    setProgressError("");
    studentApi.progress()
      .then((response) => {
        if (active) setProgress(response.data);
      })
      .catch((error) => {
        if (active) setProgressError(errorMessage(error));
      })
      .finally(() => {
        if (active) setProgressLoading(false);
      });
    return () => { active = false; };
  }, [user, progressVersion]);

  useEffect(() => {
    if (!user || user.role === "admin" || route.kind !== "profile") {
      if (!user || user.role === "admin") {
        setSubmissions([]);
        setSubmissionsError("");
      }
      setSubmissionsLoading(false);
      return;
    }
    let active = true;
    setSubmissionsLoading(true);
    setSubmissionsError("");
    studentApi.submissions()
      .then((response) => {
        if (active) setSubmissions(response.data);
      })
      .catch((error) => {
        if (active) setSubmissionsError(errorMessage(error));
      })
      .finally(() => {
        if (active) setSubmissionsLoading(false);
      });
    return () => { active = false; };
  }, [user, route.kind, submissionsVersion]);

  const navigate = (path) => {
    if (window.location.pathname !== path) window.history.pushState({}, "", path);
    setRoute(parseRoute(path));
  };

  const navigateFromSidebar = (path) => {
    navigate(path);
    setMobileSidebarOpen(false);
  };

  const toggleSidebar = () => {
    if (window.matchMedia("(max-width: 900px)").matches) {
      setMobileSidebarOpen((open) => !open);
    } else {
      setSidebarCollapsed((collapsed) => !collapsed);
    }
  };

  const openTopic = (topicId, courseId, chapterId) => {
    const location = `/topic/${encodeURIComponent(topicId)}${courseId && chapterId ? `/${encodeURIComponent(courseId)}/${encodeURIComponent(chapterId)}` : ""}`;
    navigate(location);
  };

  const openChapter = (courseId, chapterId) => {
    navigate(`/chapter/${encodeURIComponent(courseId)}/${encodeURIComponent(chapterId)}`);
  };

  const navigationContext = useMemo(() => {
    for (const course of tree) {
      for (const chapter of course.chapters || []) {
        for (const topic of chapter.topics || []) {
          if (topic.id === route.topicId) return { course, chapter, topic };
        }
      }
    }
    if (route.courseId) {
      const course = tree.find((item) => item.id === route.courseId);
      const chapter = course?.chapters?.find((item) => item.id === route.chapterId);
      return { course, chapter };
    }
    return {};
  }, [tree, route]);

  const siblingTopics = useMemo(() => navigationContext.chapter?.topics || [], [navigationContext]);
  const activeTopicIndex = siblingTopics.findIndex((topic) => topic.id === route.topicId);
  const previousTopic = activeTopicIndex > 0 ? siblingTopics[activeTopicIndex - 1] : null;
  const nextTopic = activeTopicIndex >= 0 && activeTopicIndex < siblingTopics.length - 1 ? siblingTopics[activeTopicIndex + 1] : null;

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setTree([]);
    navigate("/");
  };

  if (loading) return (
    <main className="app-loading-screen" role="status" aria-busy="true">
      <BrandMark className="loading-mark" />
      <span>Đang tải không gian học tập...</span>
    </main>
  );
  if (!user) return <Login onLoggedIn={setUser} />;

  const isAdmin = user.role === "admin";
  const breadcrumbs = getBreadcrumbs(route, navigationContext, isAdmin);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Bỏ qua điều hướng đến nội dung chính</a>
      <TopNavbar
        tree={tree}
        user={user}
        sidebarExpanded={window.matchMedia("(max-width: 900px)").matches ? mobileSidebarOpen : !sidebarCollapsed}
        onToggleSidebar={toggleSidebar}
        onNavigateHome={() => navigateFromSidebar("/")}
        onNavigate={navigateFromSidebar}
        onOpenTopic={(...args) => {
          setMobileSidebarOpen(false);
          openTopic(...args);
        }}
        onLogout={logout}
      />
      <div className={`app-layout ${sidebarCollapsed ? "is-sidebar-collapsed" : ""} ${mobileSidebarOpen ? "is-sidebar-open" : ""}`}>
        {mobileSidebarOpen && (
          <button className="sidebar-backdrop" type="button" aria-label="Đóng điều hướng" onClick={() => setMobileSidebarOpen(false)} />
        )}
        <CourseSidebar
          tree={tree}
          route={route}
          isAdmin={isAdmin}
          collapsed={sidebarCollapsed}
          onNavigate={navigateFromSidebar}
          onOpenCourse={(courseId) => navigateFromSidebar(`/course/${encodeURIComponent(courseId)}`)}
          onOpenChapter={(courseId, chapterId) => navigateFromSidebar(`/chapter/${encodeURIComponent(courseId)}/${encodeURIComponent(chapterId)}`)}
          onOpenTopic={openTopic}
        />
        <main id="main-content" className="app-main w-full min-w-0" tabIndex="-1">
          <AppBreadcrumbs items={breadcrumbs} onNavigate={navigateFromSidebar} />
          {treeError && route.kind !== "profile" && <p className="alert alert-error route-alert" role="alert">Không tải được cây khóa học: {treeError}</p>}
          {progressError && route.kind !== "profile" && <p className="alert alert-error route-alert" role="alert">Không tải được tiến độ học tập: {progressError}</p>}

          {route.kind === "topic" && route.topicId ? (
            <StudentWorkspace
              user={user}
              topicId={route.topicId}
              course={navigationContext.course}
              chapter={navigationContext.chapter}
              previousTopic={previousTopic}
              nextTopic={nextTopic}
              onBack={() => navigationContext.chapter
                ? openChapter(navigationContext.course?.id || route.courseId, navigationContext.chapter.id)
                : navigate("/")}
              onOpenTopic={openTopic}
              onSubmitted={() => {
                setProgressVersion((version) => version + 1);
                setSubmissionsVersion((version) => version + 1);
              }}
            />
          ) : route.kind === "chapter" ? (
            <ChapterTopicsPage
              course={navigationContext.course}
              chapter={navigationContext.chapter}
              progress={progress}
              onBack={() => navigationContext.course
                ? navigate(`/course/${encodeURIComponent(navigationContext.course.id)}`)
                : navigate("/")}
              onOpenHome={() => navigate("/")}
              onOpenTopic={openTopic}
            />
          ) : route.kind === "course" ? (
            <CourseDetailPage
              course={navigationContext.course}
              progress={progress}
              onBack={() => navigate("/")}
              onOpenChapter={openChapter}
            />
          ) : route.kind === "profile" ? (
            <ProfilePage
              user={user}
              tree={tree}
              progress={progress}
              submissions={submissions}
              treeLoading={treeLoading}
              progressLoading={progressLoading}
              submissionsLoading={submissionsLoading}
              treeError={treeError}
              progressError={progressError}
              submissionsError={submissionsError}
              onNavigate={navigateFromSidebar}
              onRetryTree={() => setTreeVersion((version) => version + 1)}
              onRetryProgress={() => setProgressVersion((version) => version + 1)}
              onRetrySubmissions={() => setSubmissionsVersion((version) => version + 1)}
              onLogout={logout}
            />
          ) : route.kind === "progress" ? (
            isAdmin
              ? <TeacherDashboard tree={tree} />
              : <StudentDashboard
                  user={user}
                  tree={tree}
                  progress={progress}
                  progressLoading={progressLoading}
                  onOpenTopic={openTopic}
                  onOpenHome={() => navigate("/")}
                />
          ) : route.kind === "class" && isAdmin ? (
            <TeacherDashboard tree={tree} />
          ) : (
            <CourseHubPage
              tree={tree}
              progress={progress}
              onOpenCourse={(courseId) => navigate(`/course/${encodeURIComponent(courseId)}`)}
              onOpenTopic={openTopic}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function getBreadcrumbs(route, context, isAdmin) {
  const items = [{ label: "Kho học liệu", path: "/" }];
  if (route.kind === "profile") return [...items, { label: "Hồ sơ cá nhân" }];
  if (route.kind === "progress") return [...items, { label: isAdmin ? "Quản lý lớp" : "Tiến độ học tập" }];
  if (route.kind === "class") return [...items, { label: "Quản lý lớp" }];
  if (route.kind === "course") {
    return [...items, { label: context.course ? getCourseDisplayTitle(context.course.id, context.course.name) : route.courseId }];
  }
  if (route.kind === "chapter") {
    return [
      ...items,
      { label: context.course ? getCourseDisplayTitle(context.course.id, context.course.name) : route.courseId, path: `/course/${encodeURIComponent(route.courseId)}` },
      { label: context.chapter ? getChapterDisplayTitle(context.chapter.id, context.chapter.name) : route.chapterId },
    ];
  }
  if (route.kind === "topic") {
    return [
      ...items,
      ...(context.course ? [{ label: getCourseDisplayTitle(context.course.id, context.course.name), path: `/course/${encodeURIComponent(context.course.id)}` }] : []),
      ...(context.chapter ? [{ label: getChapterDisplayTitle(context.chapter.id, context.chapter.name), path: `/chapter/${encodeURIComponent(context.course?.id || route.courseId)}/${encodeURIComponent(context.chapter.id)}` }] : []),
      { label: context.topic ? getTopicDisplayTitle(context.topic.id, context.topic.name) : route.topicId },
    ];
  }
  return items;
}

function parseRoute(pathname) {
  const segments = String(pathname || "/").split("/").filter(Boolean).map(decodeURIComponentSafe);
  if (segments[0] === "courses") return { kind: "home" };
  if (segments[0] === "profile") return { kind: "profile" };
  if (segments[0] === "progress") return { kind: "progress" };
  if (segments[0] === "class") return { kind: "class" };
  if (segments[0] === "chapter" && segments.length >= 3) {
    return { kind: "chapter", courseId: segments[1], chapterId: segments[2] };
  }
  if (segments[0] === "topic" && segments[1]) {
    return { kind: "topic", topicId: segments[1], courseId: segments[2], chapterId: segments[3] };
  }
  if (segments[0] === "course" && segments[1]) return { kind: "course", courseId: segments[1] };
  return { kind: "home" };
}

function decodeURIComponentSafe(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}
