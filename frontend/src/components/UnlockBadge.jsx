/** Nút mở một tài liệu; tài liệu khóa hiện biểu tượng 🔒 và không có liên kết. */
export default function UnlockBadge({ doc, active, onOpen }) {
  if (doc.locked) {
    return (
      <span className="flex items-center gap-2 rounded border border-dashed px-3 py-2 text-sm text-slate-400" title="Nộp BTVN để mở khóa">
        🔒 <span className="truncate">{doc.name}</span>
      </span>
    );
  }
  const isAnswer = doc.type.startsWith("dap_an");
  return (
    <button
      className={`flex w-full items-center gap-2 rounded border px-3 py-2 text-left text-sm ${active ? "border-slate-900 bg-slate-900 text-white" : "hover:bg-slate-100"}`}
      onClick={() => onOpen(doc)}
    >
      {isAnswer ? "🔓" : "📄"} <span className="truncate">{doc.name}</span>
    </button>
  );
}
