import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client.js";

const DOCUMENT_TABS = [
  { type: "nen_tang", label: "Nền tảng", icon: "▤" },
  { type: "luyen_tap", label: "Luyện tập", icon: "✎" },
  { type: "dap_an_nen_tang", label: "Đáp án nền tảng", icon: "✦", answer: true },
  { type: "dap_an_luyen_tap", label: "Đáp án luyện tập", icon: "✦", answer: true },
];

export function getDocumentUrl(url) {
  if (!url) return url;

  const backendOrigin = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
  const normalizedUrl = url.startsWith("/storage/")
    ? `/static/${url.slice("/storage/".length)}`
    : url;

  if (!normalizedUrl.startsWith("/static/")) return normalizedUrl;
  return new URL(normalizedUrl, `${backendOrigin.replace(/\/+$/, "")}/`).toString();
}

export default function PdfSplitViewer({ documents, activeDoc, onSelectDoc, children, mobilePanel = "document" }) {
  const [pdfError, setPdfError] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const docsByType = new Map(documents.map((document) => [document.type, document]));
  const activeDocumentUrl = getDocumentUrl(activeDoc?.url);
  const hasAvailablePdf = documents.some((document) => document.url && !document.locked);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";
    setPdfError("");
    setPdfUrl("");
    setPdfLoading(Boolean(activeDocumentUrl));
    if (!activeDocumentUrl) return undefined;

    const backendOrigin = (import.meta.env.VITE_BACKEND_URL || "http://localhost:5000").replace(/\/+$/, "");
    const isLocalDocument = activeDocumentUrl.startsWith(`${backendOrigin}/static/`);
    if (!isLocalDocument) {
      setPdfUrl(activeDocumentUrl);
      setPdfLoading(false);
      return undefined;
    }

    api.get(activeDocumentUrl, { responseType: "blob" })
      .then(({ data }) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(data);
        setPdfUrl(objectUrl);
      })
      .catch((error) => {
        if (!cancelled) setPdfError(errorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setPdfLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeDocumentUrl, reloadKey]);

  return (
    <section className={`workspace-content mobile-panel-${mobilePanel} grid grid-cols-1 lg:grid-cols-12 gap-5 w-full`}>
      <div id="workspace-panel-document" role="tabpanel" aria-labelledby="workspace-tab-document" className="pdf-panel lg:col-span-7 min-h-[75vh]">
        <div className="pdf-panel-heading">
          <div className="workspace-panel-title">
            <span className="workspace-panel-number" aria-hidden="true">01</span>
            <div><p className="eyebrow">ĐỌC TÀI LIỆU</p><h3 id="document-panel-title">Đề bài và đáp án</h3></div>
          </div>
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
                <span aria-hidden="true">{locked ? (
                  <svg className="locked-icon" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 018 0v3" /></svg>
                ) : tab.icon}</span>
                <span className="document-tab-label">{tab.label}</span>
                {locked && <small>Đang khóa · Nộp bài để mở</small>}
                {!document && <small>Chưa có tài liệu</small>}
              </button>
            );
          })}
        </div>
        {!hasAvailablePdf && (
          <div className="pdf-notice" role="status">
            <strong>Chưa có file PDF khả dụng</strong>
            <span>Kiểm tra đường dẫn tài liệu hoặc liên hệ giáo viên. Đáp án chép tay sẽ xuất hiện sau khi nộp bài.</span>
          </div>
        )}
        <div className="pdf-viewer-frame">
          {activeDocumentUrl ? (
            pdfError ? (
              <div className="pdf-empty-state pdf-error-state" role="alert">
                <span aria-hidden="true">!</span>
                <strong>Không mở được tài liệu PDF</strong>
                <p>{pdfError}</p>
                <button type="button" className="button button-secondary" onClick={() => setReloadKey((key) => key + 1)}>Thử tải lại</button>
              </div>
            ) : pdfLoading ? (
              <div className="pdf-empty-state" role="status" aria-live="polite">
                <span className="loading-spinner" aria-hidden="true" />
                <strong>Đang tải tài liệu</strong>
                <p>PDF sẽ hiện ở đây trong giây lát.</p>
              </div>
            ) : (
              <iframe title={activeDoc.name || "Tài liệu PDF"} src={pdfUrl} />
            )
          ) : (
            <div className="pdf-empty-state">
              <span>▤</span>
              <strong>Chọn tài liệu để bắt đầu</strong>
              <p>{hasAvailablePdf ? "Chọn một trong các tài liệu đang mở để xem PDF." : "Chưa có PDF được cấp cho chuyên đề này."}</p>
            </div>
          )}
        </div>
        {activeDoc && <p className="active-document-name">{activeDoc.name}</p>}
      </div>

      <aside id="workspace-panel-answer" role="tabpanel" aria-labelledby="workspace-tab-answer" className="answer-panel lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 shadow-sm" aria-label="Khu vực làm bài và nộp bài">
        {children}
      </aside>
    </section>
  );
}
