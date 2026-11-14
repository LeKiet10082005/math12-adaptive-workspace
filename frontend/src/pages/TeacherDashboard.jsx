import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client.js";

// ClassGroupID theo thứ tự seed_data.sql: 1 = VIP 12, 2 = PRO 12.
const GROUPS = [
  { id: "", label: "Tất cả" },
  { id: "1", label: "VIP 12" },
  { id: "2", label: "PRO 12" },
];

export default function TeacherDashboard() {
  const [topicId, setTopicId] = useState("KF3");
  const [group, setGroup] = useState("");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!topicId.trim()) return;
    api.get("/admin/analytics", { params: { topicId: topicId.trim(), classGroupId: group || undefined } })
      .then((r) => { setRows(r.data); setError(""); })
      .catch((e) => setError(errorMessage(e)));
  }, [topicId, group]);

  const submitted = rows.filter((r) => r.submitted).length;

  return (
    <main className="space-y-4 p-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Chuyên đề
          <input className="mt-1 block rounded border px-3 py-1.5 font-mono" value={topicId} onChange={(e) => setTopicId(e.target.value.toUpperCase())} />
        </label>
        <div className="flex gap-1 text-sm">
          {GROUPS.map((g) => (
            <button key={g.id} className={`rounded px-3 py-1.5 ${group === g.id ? "bg-slate-900 text-white" : "border hover:bg-slate-100"}`} onClick={() => setGroup(g.id)}>
              {g.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-500">Đã nộp {submitted}/{rows.length}</p>
      </div>

      {error && <p className="text-red-600" role="alert">{error}</p>}

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-3 py-2">Học sinh</th><th className="px-3 py-2">Lớp</th><th className="px-3 py-2">Lượt xem</th>
              <th className="px-3 py-2">Lần cuối</th><th className="px-3 py-2">Nộp bài</th><th className="px-3 py-2">Hoàn thành</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.studentId} className="border-t">
                <td className="px-3 py-2">{r.fullName}</td>
                <td className="px-3 py-2">{r.classGroup}</td>
                <td className="px-3 py-2">{r.viewCount}</td>
                <td className="px-3 py-2">{r.lastAccessed ? new Date(r.lastAccessed).toLocaleString("vi-VN") : "-"}</td>
                <td className="px-3 py-2">{r.submitted ? "Đã nộp" : "Chưa nộp"}</td>
                <td className="px-3 py-2">{r.completionPercent}%</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td className="px-3 py-4 text-slate-500" colSpan={6}>Chưa có dữ liệu.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
