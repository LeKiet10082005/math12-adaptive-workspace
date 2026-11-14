/**
 * Khung chia đôi màn hình: trái là PDF đề bài, phải là phiếu trả lời (children).
 * Khi chưa chọn tài liệu, khung trái hiện gợi ý.
 */
export default function PdfSplitViewer({ pdfUrl, children }) {
  return (
    <div className="grid min-h-[70vh] gap-4 lg:grid-cols-2">
      <div className="overflow-hidden rounded border bg-white">
        {pdfUrl ? (
          <iframe title="Tài liệu PDF" src={pdfUrl} className="h-full min-h-[70vh] w-full" />
        ) : (
          <p className="p-6 text-sm text-slate-500">Chọn một tài liệu ở danh sách bên trên để xem.</p>
        )}
      </div>
      <div className="rounded border bg-white p-4">{children}</div>
    </div>
  );
}
