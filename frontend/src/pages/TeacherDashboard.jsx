import { useEffect, useMemo, useState } from "react";
import { adminApi, errorMessage } from "../api/client.js";
import { getTopicDisplayTitle } from "../displayTitles.js";

const GROUP_FILTER_ALL = "";

function getTopics(tree) {
  return tree.flatMap((course) =>
    course.chapters.flatMap((chapter) =>
      chapter.topics.map((topic) => ({
        ...topic,
        path: `${course.name} / ${chapter.name}`,
      }))
    )
  );
}

function SummaryChart({ rows, classGroups }) {
  const summaries = classGroups.map((group) => {
    const students = rows.filter((row) => row.classGroup === group.name);
    const viewed = students.filter((row) => row.viewCount > 0).length;
    const submitted = students.filter((row) => row.submitted);
    const averageScore = submitted.length
      ? Math.round(submitted.reduce((sum, row) => sum + row.scorePercent, 0) / submitted.length)
      : 0;
    return {
      name: group.name,
      viewed: students.length ? Math.round((viewed / students.length) * 100) : 0,
      submitted: students.length ? Math.round((submitted.length / students.length) * 100) : 0,
      averageScore: submitted.length ? averageScore : null,
      count: students.length,
    };
  });

  if (!summaries.length) return <p className="chart-empty">Chưa có nhóm lớp để tổng hợp.</p>;
  return (
    <div className="group-chart">
      {summaries.map((group) => (
        <div className="group-chart-row" key={group.name}>
          <div className="group-chart-label"><strong>{group.name}</strong><span>{group.count} học sinh</span></div>
          {group.count === 0 ? (
            <p className="chart-empty">Nhóm này chưa có học sinh trong bộ lọc.</p>
          ) : (
          <div className="group-chart-metrics">
            <div className="mini-bar-row">
              <span>Đã xem</span><div className="mini-bar"><i className="bar-blue" style={{ width: `${group.viewed}%` }} /></div><strong>{group.viewed}%</strong>
            </div>
            <div className="mini-bar-row">
              <span>Đã nộp</span><div className="mini-bar"><i className="bar-violet" style={{ width: `${group.submitted}%` }} /></div><strong>{group.submitted}%</strong>
            </div>
            <div className="mini-bar-row">
              <span>Điểm TB</span>
              {group.averageScore === null
                ? <><div className="mini-bar"><i className="bar-green" style={{ width: "0%" }} /></div><strong>Chưa có bài nộp</strong></>
                : <><div className="mini-bar"><i className="bar-green" style={{ width: `${group.averageScore}%` }} /></div><strong>{group.averageScore}%</strong></>}
            </div>
          </div>
          )}
        </div>
      ))}
    </div>
  );
}

function KpiCard({ label, value, note, icon, color }) {
  return (
    <article className="metric-card">
      <span className={`metric-icon ${color}`}>{icon}</span>
      <div>
        <span className="metric-label">{label}</span>
        <strong className="metric-value">{value}</strong>
        <span className="metric-detail">{note}</span>
      </div>
    </article>
  );
}

export default function TeacherDashboard({ tree }) {
  const topics = useMemo(() => getTopics(tree), [tree]);
  const [classGroups, setClassGroups] = useState([]);
  const [topicId, setTopicId] = useState("");
  const [groupId, setGroupId] = useState(GROUP_FILTER_ALL);
  const [rows, setRows] = useState([]);
  const [groupsError, setGroupsError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    adminApi.classGroups()
      .then((response) => {
        setClassGroups(response.data);
        setGroupsError("");
      })
      .catch((requestError) => setGroupsError(errorMessage(requestError)));
  }, []);

  useEffect(() => {
    if (!topicId && topics.length) setTopicId(topics[0].id);
  }, [topicId, topics]);

  useEffect(() => {
    if (!topicId) {
      setRows([]);
      return undefined;
    }
    let active = true;
    setLoading(true);
    adminApi.analytics({ topicId, classGroupId: groupId || undefined })
      .then((response) => {
        if (!active) return;
        setRows(response.data);
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [topicId, groupId]);

  const viewedCount = rows.filter((row) => row.viewCount > 0).length;
  const submittedRows = rows.filter((row) => row.submitted);
  const viewedPercent = rows.length ? Math.round((viewedCount / rows.length) * 100) : 0;
  const submittedPercent = rows.length ? Math.round((submittedRows.length / rows.length) * 100) : 0;
  const averageScore = submittedRows.length
    ? Math.round(submittedRows.reduce((sum, row) => sum + row.scorePercent, 0) / submittedRows.length)
    : null;
  const visibleGroups = classGroups.filter((group) => !groupId || String(group.id) === groupId);

  return (
    <div className="dashboard-page teacher-dashboard">
      <section className="dashboard-page-heading">
        <div>
          <p className="eyebrow">PHÂN TÍCH HỌC TẬP</p>
          <h1>Theo dõi tiến độ lớp học</h1>
          <p className="muted-copy">Dữ liệu tổng hợp trực tiếp theo chuyên đề và nhóm lớp.</p>
        </div>
        <span className="heading-badge">LIVE DATA</span>
      </section>

      <section className="filter-toolbar" aria-label="Bộ lọc tiến độ học tập">
        <label className="filter-field">
          <span>Chuyên đề</span>
          <select value={topicId} onChange={(event) => setTopicId(event.target.value)} disabled={!topics.length}>
            {topics.length ? topics.map((topic) => (
              <option key={topic.id} value={topic.id}>{topic.id} · {getTopicDisplayTitle(topic.id, topic.name)}</option>
            )) : <option value="">Chưa có chuyên đề</option>}
          </select>
        </label>
        <div className="group-filter" role="group" aria-label="Lọc theo nhóm lớp">
          <button type="button" className={`filter-chip ${groupId === GROUP_FILTER_ALL ? "is-selected" : ""}`} aria-pressed={groupId === GROUP_FILTER_ALL} onClick={() => setGroupId(GROUP_FILTER_ALL)}>Tất cả</button>
          {classGroups.map((group) => (
            <button
              type="button"
              className={`filter-chip ${groupId === String(group.id) ? "is-selected" : ""}`}
              key={group.id}
              aria-pressed={groupId === String(group.id)}
              onClick={() => setGroupId(String(group.id))}
            >
              {group.name}
            </button>
          ))}
        </div>
      </section>

      {groupsError && <p className="alert alert-error" role="alert">{groupsError}</p>}
      {error && <p className="alert alert-error" role="alert">{error}</p>}

      <section className="teacher-summary-section" aria-labelledby="teacher-summary-title">
        <div className="dashboard-section-heading">
          <div><p className="eyebrow">KẾT QUẢ THEO BỘ LỌC</p><h2 id="teacher-summary-title">Chỉ số tổng quan</h2></div>
          <span>{rows.length} học sinh</span>
        </div>
        <div className="metric-grid" aria-label="Chỉ số tiến độ">
          <KpiCard label="Tỷ lệ đã xem tài liệu" value={`${viewedPercent}%`} note={`${viewedCount}/${rows.length} học sinh`} icon="◉" color="blue" />
          <KpiCard label="Tỷ lệ đã nộp BTVN" value={`${submittedPercent}%`} note={`${submittedRows.length}/${rows.length} học sinh`} icon="✓" color="green" />
          <KpiCard label="Điểm trung bình" value={averageScore === null ? "—" : `${averageScore}%`} note={submittedRows.length ? `trên ${submittedRows.length} bài đã nộp` : "chưa có bài nộp"} icon="↗" color="violet" />
          <KpiCard label="Lượt mở tài liệu" value={rows.reduce((sum, row) => sum + row.viewCount, 0)} note="tổng lượt xem của chuyên đề" icon="▤" color="orange" />
        </div>
      </section>

      <section className="surface-card teacher-chart-card" aria-busy={loading}>
        <div className="card-heading">
          <div><p className="eyebrow">TỔNG QUAN NHÓM LỚP</p><h3>Tình hình học tập theo lớp</h3></div>
          <div className="chart-legend">
            <span><i className="legend-blue" /> Đã xem</span>
            <span><i className="legend-violet" /> Đã nộp</span>
            <span><i className="legend-green" /> Điểm TB</span>
          </div>
        </div>
        {loading ? <p className="chart-empty" role="status">Đang tải dữ liệu phân tích...</p> : <SummaryChart rows={rows} classGroups={visibleGroups} />}
      </section>

      <section className="surface-card table-card" aria-busy={loading}>
        <div className="card-heading">
          <div><p className="eyebrow">CHI TIẾT HỌC SINH</p><h3>{getTopicDisplayTitle(topicId, topics.find((topic) => topic.id === topicId)?.name || "Danh sách học sinh")}</h3></div>
          <span className="heading-badge">{rows.length} HỌC SINH</span>
        </div>
        {loading && <p className="table-loading" role="status">Đang cập nhật dữ liệu theo bộ lọc...</p>}
        <div className="table-scroll">
          <table className="data-table">
            <caption className="visually-hidden">Tiến độ xem tài liệu và nộp bài theo từng học sinh</caption>
            <thead>
              <tr>
                <th>Học sinh</th><th>Nhóm lớp</th><th>Lượt mở PDF</th><th>Trạng thái BTVN</th><th>Điểm cao nhất</th><th>Lần truy cập cuối</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.studentId}>
                  <td data-label="Học sinh"><strong>{row.fullName}</strong></td>
                  <td data-label="Nhóm lớp"><span className="class-tag">{row.classGroup || "—"}</span></td>
                  <td data-label="Lượt mở PDF"><span className="view-count">{row.viewCount}</span></td>
                  <td data-label="Trạng thái BTVN"><span className={`status-tag ${row.submitted ? "status-done" : "status-pending"}`}><span className="status-dot" aria-hidden="true" /> {row.submitted ? "Đã nộp" : "Chưa nộp"}</span></td>
                  <td data-label="Điểm cao nhất">{row.submitted ? `${row.scorePercent}%` : "—"}</td>
                  <td data-label="Lần truy cập cuối">{row.lastAccessed ? new Date(row.lastAccessed).toLocaleString("vi-VN") : "Chưa mở"}</td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr className="empty-row"><td className="empty-table" colSpan={6}>{topicId ? "Chưa có dữ liệu học sinh cho chuyên đề này." : "Chưa có chuyên đề để hiển thị."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
