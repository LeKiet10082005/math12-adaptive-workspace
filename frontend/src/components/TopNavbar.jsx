import { useEffect, useMemo, useRef, useState } from "react";
import BrandMark from "./BrandMark.jsx";
import { getCourseDisplayTitle, getChapterDisplayTitle, getTopicDisplayTitle } from "../displayTitles.js";

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleUpperCase("vi-VN");
}

function SearchField({ query, setQuery, results, onOpenTopic, inputRef }) {
  return (
    <div className="navbar-search-wrap">
      <label className="navbar-search" htmlFor="global-topic-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
        <input
          id="global-topic-search"
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm phân hệ, chương, chuyên đề..."
          aria-label="Tìm phân hệ, chương hoặc chuyên đề"
          autoComplete="off"
        />
        <kbd aria-hidden="true">Ctrl K</kbd>
      </label>
      {query.trim() && (
        <div id="global-topic-search-results" className="navbar-search-results" role="region" aria-label="Kết quả tìm kiếm">
          {results.map(({ topic, course, chapter }) => (
            <button
              type="button"
              key={`${course.id}-${chapter.id}-${topic.id}`}
              onClick={() => {
                setQuery("");
                onOpenTopic(topic.id, course.id, chapter.id);
              }}
            >
              <span>{topic.id}</span>
              <strong>{getTopicDisplayTitle(topic.id, topic.name)}</strong>
              <small>{getCourseDisplayTitle(course.id, course.name)} · {getChapterDisplayTitle(chapter.id, chapter.name)}</small>
            </button>
          ))}
          {!results.length && <p>Không tìm thấy nội dung phù hợp.</p>}
        </div>
      )}
    </div>
  );
}

export default function TopNavbar({
  tree,
  user,
  sidebarExpanded,
  onToggleSidebar,
  onNavigateHome,
  onNavigate,
  onOpenTopic,
  onLogout,
}) {
  const [query, setQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const inputRef = useRef(null);
  const accountTriggerRef = useRef(null);
  const accountMenuRef = useRef(null);
  const isAdmin = user.role === "admin";
  const groupName = user.classGroup || (isAdmin ? "ADMIN" : "TOÁN 12");

  const results = useMemo(() => {
    const needle = normalize(query.trim());
    if (!needle) return [];
    return tree.flatMap((course) =>
      (course.chapters || []).flatMap((chapter) =>
        (chapter.topics || [])
          .filter((topic) => normalize(`${topic.id} ${topic.name} ${chapter.name} ${course.name}`).includes(needle))
          .map((topic) => ({ topic, course, chapter }))
      )
    ).slice(0, 8);
  }, [query, tree]);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLocaleUpperCase("vi-VN") === "K") {
        event.preventDefault();
        setMobileSearchOpen(true);
        window.requestAnimationFrame(() => inputRef.current?.focus());
      }
      if (event.key === "Escape") {
        setQuery("");
        setMobileSearchOpen(false);
        inputRef.current?.blur();
        setAccountMenuOpen(false);
        accountTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const handleOutside = (event) => {
      if (!accountMenuRef.current?.contains(event.target) && !accountTriggerRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.requestAnimationFrame(() => accountMenuRef.current?.querySelector("[role='menuitem']")?.focus());
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [accountMenuOpen]);

  const handleAccountKeyDown = (event) => {
    const items = [...(accountMenuRef.current?.querySelectorAll("[role='menuitem']") || [])];
    const currentIndex = items.indexOf(document.activeElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setAccountMenuOpen(false);
      accountTriggerRef.current?.focus();
    }
  };

  return (
    <header className={`top-navbar ${mobileSearchOpen ? "is-search-open" : ""}`}>
      <div className="navbar-brand-group">
        <button
          className="navbar-menu-toggle"
          type="button"
          aria-label={sidebarExpanded ? "Thu gọn điều hướng" : "Mở điều hướng"}
          aria-expanded={sidebarExpanded}
          onClick={onToggleSidebar}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <button
          className="navbar-brand"
          type="button"
          onClick={onNavigateHome}
        >
          <BrandMark className="navbar-brand-mark" />
          <span className="navbar-brand-copy"><strong>Toán 12</strong><small>EDTECHMATH12</small></span>
        </button>
      </div>

      <div className="navbar-nav-search-group">
        <nav className="navbar-pills" aria-label="Điều hướng chính">
          <button type="button" aria-current={window.location.pathname === "/" ? "page" : undefined} onClick={onNavigateHome}>Kho học liệu</button>
          <button type="button" aria-current={window.location.pathname === "/progress" || window.location.pathname === "/class" ? "page" : undefined} onClick={() => onNavigate(isAdmin ? "/class" : "/progress")}>{isAdmin ? "Quản lý lớp" : "Tiến độ"}</button>
          <button type="button" aria-current={window.location.pathname === "/course/T" ? "page" : undefined} onClick={() => onNavigate("/course/T")}>Thi thử</button>
        </nav>

        <SearchField
          query={query}
          setQuery={setQuery}
          results={results}
          onOpenTopic={(...args) => {
            setMobileSearchOpen(false);
            onOpenTopic(...args);
          }}
          inputRef={inputRef}
        />
        <button
          type="button"
          className={`navbar-search-toggle ${mobileSearchOpen ? "is-active" : ""}`}
          aria-label={mobileSearchOpen ? "Đóng tìm kiếm" : "Mở tìm kiếm chuyên đề"}
          aria-expanded={mobileSearchOpen}
          onClick={() => {
            if (mobileSearchOpen) {
              setQuery("");
              setMobileSearchOpen(false);
              inputRef.current?.blur();
            } else {
              setMobileSearchOpen(true);
              window.requestAnimationFrame(() => inputRef.current?.focus());
            }
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
        </button>
      </div>
      <div className="navbar-user">
        <button
          type="button"
          className="navbar-account-trigger"
          ref={accountTriggerRef}
          aria-haspopup="menu"
          aria-expanded={accountMenuOpen}
          onClick={() => setAccountMenuOpen((open) => !open)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setAccountMenuOpen(true);
            }
          }}
          title={user.fullName}
        >
          <span className="navbar-avatar" aria-hidden="true">{(user.fullName || "U").slice(0, 1).toLocaleUpperCase("vi-VN")}</span>
          <span className="navbar-account-label">
            <strong>{user.fullName}</strong>
            <small>{groupName} · {isAdmin ? "Giáo viên" : "Học sinh"}</small>
          </span>
        </button>
        {accountMenuOpen && (
          <div className="navbar-account-menu" ref={accountMenuRef} role="menu" aria-label="Tài khoản" onKeyDown={handleAccountKeyDown}>
            <button type="button" role="menuitem" onClick={() => {
              setAccountMenuOpen(false);
              onNavigate("/profile");
            }}>Hồ sơ</button>
            <button type="button" role="menuitem" onClick={() => {
              setAccountMenuOpen(false);
              onLogout();
            }}>Đăng xuất</button>
          </div>
        )}
      </div>
    </header>
  );
}
