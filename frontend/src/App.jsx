import { useEffect, useState } from "react";
import { api } from "./api/client.js";
import Login from "./pages/Login.jsx";
import StudentWorkspace from "./pages/StudentWorkspace.jsx";
import TeacherDashboard from "./pages/TeacherDashboard.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));
  const [tab, setTab] = useState("workspace");

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api.get("/auth/me")
      .then((r) => setUser(r.data))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  if (loading) return <p className="p-6 text-slate-500">Đang tải...</p>;
  if (!user) return <Login onLoggedIn={setUser} />;

  const isAdmin = user.role === "admin";
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b bg-white px-4 py-3">
        <div className="flex items-center gap-4">
          <h1 className="font-semibold">Math12 Adaptive Workspace</h1>
          <nav className="flex gap-1 text-sm">
            <button className={`rounded px-3 py-1 ${tab === "workspace" ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`} onClick={() => setTab("workspace")}>
              Học liệu
            </button>
            {isAdmin && (
              <button className={`rounded px-3 py-1 ${tab === "stats" ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`} onClick={() => setTab("stats")}>
                📊 Thống kê học tập
              </button>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-600">{user.fullName}{user.classGroup ? ` · ${user.classGroup}` : ""}</span>
          <button className="rounded border px-3 py-1 hover:bg-slate-100" onClick={logout}>Đăng xuất</button>
        </div>
      </header>
      {tab === "stats" && isAdmin ? <TeacherDashboard /> : <StudentWorkspace user={user} />}
    </div>
  );
}
