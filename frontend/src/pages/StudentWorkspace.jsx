import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "../api/client.js";
import CourseTree from "../components/CourseTree.jsx";
import PdfSplitViewer from "../components/PdfSplitViewer.jsx";
import AnswerSheet from "../components/AnswerSheet.jsx";
import UnlockBadge from "../components/UnlockBadge.jsx";

export default function StudentWorkspace({ user }) {
  const [tree, setTree] = useState([]);
  const [topicId, setTopicId] = useState(null);
  const [topic, setTopic] = useState(null);
  const [activeDoc, setActiveDoc] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/courses/tree").then((r) => setTree(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  // Mỗi lần mở chuyên đề: backend cộng ViewCount (telemetry).
  const loadTopic = useCallback(async (id) => {
    setError("");
    try {
      const { data } = await api.get(`/topics/${id}/documents`);
      setTopic(data);
      setActiveDoc((cur) => data.documents.find((d) => cur && d.id === cur.id && !d.locked) || data.documents.find((d) => !d.locked) || null);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    if (topicId) loadTopic(topicId);
  }, [topicId, loadTopic]);

  return (
    <div className="grid gap-4 p-4 lg:grid-cols-[320px_1fr]">
      <aside className="rounded border bg-white p-3">
        <CourseTree tree={tree} selectedId={topicId} onSelect={setTopicId} />
      </aside>

      <main className="min-w-0 space-y-4">
        {error && <p className="text-red-600" role="alert">{error}</p>}
        {!topic && !error && <p className="text-slate-500">Chọn một chuyên đề ở cây thư mục bên trái.</p>}
        {topic && (
          <>
            <h2 className="text-lg font-semibold">{topic.topic.id}: {topic.topic.name}</h2>
            <div className="grid gap-2 md:grid-cols-2">
              {topic.documents.map((d) => (
                <UnlockBadge key={d.id} doc={d} active={activeDoc?.id === d.id} onOpen={setActiveDoc} />
              ))}
            </div>
            <PdfSplitViewer pdfUrl={activeDoc?.url}>
              {user.role === "admin" ? (
                <p className="text-sm text-slate-500">Tài khoản giáo viên xem được toàn bộ tài liệu và không nộp bài.</p>
              ) : (
                <AnswerSheet key={topic.topic.id} topicId={topic.topic.id} sheet={topic.sheet} onSubmitted={() => loadTopic(topic.topic.id)} />
              )}
            </PdfSplitViewer>
          </>
        )}
      </main>
    </div>
  );
}
