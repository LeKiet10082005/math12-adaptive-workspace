import { useState } from "react";
import { api, errorMessage } from "../api/client.js";

const LETTERS = ["A", "B", "C", "D"];

/** Phiếu trả lời BTVN 3 phần. `sheet` = { part1: ["1","2"], part2: ["1"], part3: ["1"] } từ backend. */
export default function AnswerSheet({ topicId, sheet, onSubmitted }) {
  const [part1, setPart1] = useState({});
  const [part2, setPart2] = useState({});
  const [part3, setPart3] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!sheet) return <p className="text-sm text-slate-500">Chuyên đề này chưa có phiếu trả lời.</p>;

  const setItem = (i, q, v) =>
    setPart2((s) => {
      const arr = [...(s[q] || [null, null, null, null])];
      arr[i] = v;
      return { ...s, [q]: arr };
    });

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/homework/submit", { topicId, answers: { part1, part2, part3 } });
      setResult(data.result);
      onSubmitted?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 text-sm">
      <h3 className="font-semibold">Phiếu trả lời BTVN</h3>

      {sheet.part1.length > 0 && (
        <section>
          <h4 className="mb-2 font-medium">Phần I: Trắc nghiệm</h4>
          {sheet.part1.map((q) => (
            <div key={q} className="mb-1 flex items-center gap-3">
              <span className="w-12">Câu {q}</span>
              {LETTERS.map((l) => (
                <label key={l} className="flex items-center gap-1">
                  <input type="radio" name={`p1-${q}`} checked={part1[q] === l} onChange={() => setPart1((s) => ({ ...s, [q]: l }))} /> {l}
                </label>
              ))}
            </div>
          ))}
        </section>
      )}

      {sheet.part2.length > 0 && (
        <section>
          <h4 className="mb-2 font-medium">Phần II: Đúng / Sai</h4>
          {sheet.part2.map((q) => (
            <div key={q} className="mb-2">
              <span className="mr-3">Câu {q}</span>
              {["a", "b", "c", "d"].map((label, i) => (
                <span key={label} className="mr-4 inline-flex items-center gap-1">
                  {label})
                  <button type="button" className={`rounded border px-2 ${part2[q]?.[i] === true ? "bg-slate-900 text-white" : ""}`} onClick={() => setItem(i, q, true)}>Đ</button>
                  <button type="button" className={`rounded border px-2 ${part2[q]?.[i] === false ? "bg-slate-900 text-white" : ""}`} onClick={() => setItem(i, q, false)}>S</button>
                </span>
              ))}
            </div>
          ))}
        </section>
      )}

      {sheet.part3.length > 0 && (
        <section>
          <h4 className="mb-2 font-medium">Phần III: Trả lời ngắn</h4>
          {sheet.part3.map((q) => (
            <label key={q} className="mb-1 flex items-center gap-3">
              <span className="w-12">Câu {q}</span>
              <input className="w-32 rounded border px-2 py-1" inputMode="decimal" value={part3[q] ?? ""} onChange={(e) => setPart3((s) => ({ ...s, [q]: e.target.value }))} />
            </label>
          ))}
        </section>
      )}

      {error && <p className="text-red-600" role="alert">{error}</p>}
      <button className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50" disabled={busy} onClick={submit}>
        {busy ? "Đang chấm..." : "Nộp bài"}
      </button>

      {result && (
        <p className="rounded bg-emerald-50 p-3 text-emerald-800">
          Điểm: {result.earned}/{result.max} ({result.percent}% hoàn thành). Đáp án chép tay đã được mở khóa 🔓
        </p>
      )}
    </div>
  );
}
