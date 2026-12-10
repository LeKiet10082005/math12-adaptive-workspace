const DOCUMENT_TABS = [
  { type: "nen_tang", label: "Nền tảng", icon: "▤" },
  { type: "luyen_tap", label: "Luyện tập", icon: "✎" },
  { type: "dap_an_nen_tang", label: "Đáp án nền tảng", icon: "✦", answer: true },
  { type: "dap_an_luyen_tap", label: "Đáp án luyện tập", icon: "✦", answer: true },
];

export function getDocumentUrl(url) {
  if (!url?.startsWith("/static/")) return url;

  const backendOrigin = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  return new URL(url, backendOrigin).toString();
}

export default function PdfSplitViewer({ documents, activeDoc, onSelectDoc, children }) {
  const docsByType = new Map(documents.map((document) => [document.type, document]));
  const activeDocumentUrl = getDocumentUrl(activeDoc?.url);

  return (
    <section className="workspace-content grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
      <div className="pdf-panel lg:col-span-7 min-h-[75vh]">
        <div className="pdf-panel-heading">
          <div><p className="eyebrow">TÀI LIỆU HỌC TẬP</p><h3>Nền tảng & luyện tập</h3></div>
          <span className="document-count">{documents.length} FILE</span>
        </div>
        <div className="document-tabs" role="tablist" aria-label="Chọn tài liệu">
          {DOCUMENT_TABS.map((tab) => {
            const document = docsByType.get(tab.type);
            const locked = Boolean(tab.answer && (!document || document.locked));
            const selected = activeDoc?.type === tab.type;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={selected}
                aria-disabled={!document || locked}
                className={`document-tab ${selected ? "is-active" : ""} ${locked ? "is-locked" : ""}`}
                key={tab.type}
                disabled={!document || locked}
                title={locked ? "Nộp BTVN để mở khóa đáp án chép tay" : document?.name || "Chưa có tài liệu"}
                onClick={() => document && !locked && onSelectDoc(document)}
              >
                <span aria-hidden="true">{locked ? "🔒" : tab.icon}</span>
                <span className="document-tab-label">{tab.label}</span>
                {locked && <small>Đang khóa · Nộp bài để mở</small>}
                {!document && <small>Chưa có tài liệu</small>}
              </button>
            );
          })}
        </div>
        <div className="pdf-viewer-frame">
          {activeDocumentUrl ? (
            <iframe title={activeDoc.name || "Tài liệu PDF"} src={activeDocumentUrl} />
          ) : (
            <div className="pdf-empty-state">
              <span>▤</span>
              <strong>Chọn tài liệu để bắt đầu</strong>
              <p>Đáp án chép tay sẽ khả dụng sau khi nộp bài tập.</p>
            </div>
          )}
        </div>
        {activeDoc && <p className="active-document-name">{activeDoc.name}</p>}
      </div>

      <aside className="answer-panel lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        {children}
      </aside>
    </section>
  );
}
