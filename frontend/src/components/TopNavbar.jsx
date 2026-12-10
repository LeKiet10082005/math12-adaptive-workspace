import { useMemo, useState } from "react";

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function SearchField({ query, setQuery, results, onOpenTopic, className }) {
  return (
    <label className={`navbar-search ${className}`}>
      <span aria-hidden="true">⌕</span>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Tìm chuyên đề..."
        aria-label="Tìm chuyên đề"
      />
      {query && (
        <div className="navbar-search-results">
          {results.map(({ topic, course, chapter }) => (
            <button
              type="button"
              key={topic.id}
              onClick={() => {
                setQuery("");
                onOpenTopic(topic.id, course.id, chapter.id);
              }}
            >
              <span>{topic.id}</span>
              <strong>{topic.name}</strong>
              <small>{course.id} · {chapter.id}</small>
            </button>
          ))}
          {results.length === 0 && <p>Không tìm thấy chuyên đề phù hợp.</p>}
        </div>
      )}
    </label>
  );
}

export default function TopNavbar({ user, tree, active, onNavigate, onOpenTopic, onLogout }) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const isAdmin = user.role === "admin";
  const results = useMemo(() => {
    const needle = normalize(query.trim());
    if (!needle) return [];
    return tree.flatMap((course) =>
      (course.chapters || []).flatMap((chapter) =>
        (chapter.topics || [])
          .filter((topic) => normalize(`${topic.id} ${topic.name} ${chapter.name} ${course.name}`).includes(needle))
          .map((topic) => ({ topic, course, chapter }))
      )
    ).slice(0, 7);
  }, [query, tree]);

  return (
    <header className="top-navbar">
      <button
        className="navbar-brand"
        type="button"
        onClick={() => onNavigate("home")}
        aria-label="Về trang kho học liệu"
      >
        <span><strong>Toán 12</strong><small>ADAPTIVE WORKSPACE</small></span>
      </button>

      <nav className="navbar-tabs" aria-label="Điều hướng chính">
        <button
          type="button"
          className={active === "home" ? "is-active" : ""}
          aria-current={active === "home" ? "page" : undefined}
          onClick={() => onNavigate("home")}
        >
          Kho học liệu
        </button>
        <button
          type="button"
          className={active === "progress" ? "is-active" : ""}
          aria-current={active === "progress" ? "page" : undefined}
          onClick={() => onNavigate("progress")}
        >
          Tổng quan tiến độ
        </button>
        {isAdmin && (
          <button
            type="button"
            className={`navbar-admin-tab ${active === "class" ? "is-active" : ""}`}
            onClick={() => onNavigate("class")}
          >
            Quản lý lớp học
          </button>
        )}
      </nav>

      <SearchField
        query={query}
        setQuery={setQuery}
        results={results}
        onOpenTopic={onOpenTopic}
        className="navbar-search-desktop"
      />
      <button
        type="button"
        className="navbar-search-toggle"
        aria-label={searchOpen ? "Đóng tìm kiếm" : "Mở tìm kiếm chuyên đề"}
        aria-expanded={searchOpen}
        onClick={() => setSearchOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
      </button>
      {searchOpen && (
        <SearchField
          query={query}
          setQuery={setQuery}
          results={results}
          onOpenTopic={(...args) => {
            setSearchOpen(false);
            onOpenTopic(...args);
          }}
          className="navbar-search-mobile"
        />
      )}

      <div className="navbar-user">
        <span className="navbar-avatar">{(user.fullName || "U").slice(0, 1).toUpperCase()}</span>
        <div>
          <strong>{user.fullName}</strong>
          <small>{user.classGroup || (isAdmin ? "Quản trị viên" : "Học sinh")}</small>
        </div>
        <button type="button" onClick={onLogout} aria-label="Đăng xuất" title="Đăng xuất">⇥</button>
      </div>
    </header>
  );
}
