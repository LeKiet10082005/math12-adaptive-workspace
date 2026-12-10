import { useEffect, useState } from "react";
import { errorMessage, homeworkApi } from "../api/client.js";

const LETTERS = ["A", "B", "C", "D"];
const TRUTH_LABELS = ["a", "b", "c", "d"];

function readDraft(storageKey) {
  try {
    const saved = localStorage.getItem(storageKey);
    const draft = saved ? JSON.parse(saved) : {};
    if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
      return { draft: {}, error: "Bản nháp cũ không hợp lệ và đã được bỏ qua." };
    }
    return { draft, error: "" };
  } catch {
    return { draft: {}, error: "Không đọc được bản nháp cũ trên thiết bị này." };
  }
}

export default function AnswerSheet({ studentId, topicId, sheet, onSubmitted }) {
  const storageKey = `math12:answer-draft:${studentId}:${topicId}`;
  const [storedDraft] = useState(() => readDraft(storageKey));
  const [part1, setPart1] = useState(storedDraft.draft.part1 || {});
  const [part2, setPart2] = useState(storedDraft.draft.part2 || {});
  const [part3, setPart3] = useState(storedDraft.draft.part3 || {});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [draftStatus, setDraftStatus] = useState(storedDraft.error || "Bản nháp được lưu tự động trên thiết bị này.");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ part1, part2, part3 }));
        setDraftStatus("Đã tự lưu bản nháp");
      } catch {
        setDraftStatus("Không thể lưu nháp trên thiết bị này.");
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [storageKey, part1, part2, part3]);

  if (!sheet) {
    return (
      <div className="answer-empty">
        <span className="metric-icon blue">✎</span>
        <h3>Chưa có phiếu trả lời</h3>
        <p>Chuyên đề này chưa được cấu hình đáp án để chấm tự động.</p>
      </div>
    );
  }

  const setTruthAnswer = (questionId, index, value) => {
    setPart2((current) => {
      const values = [...(current[questionId] || [null, null, null, null])];
      values[index] = value;
      return { ...current, [questionId]: values };
    });
  };

  const clearAnswer = (part, questionId) => {
    if (part === "part1") {
      setPart1((current) => {
        const next = { ...current };
        delete next[questionId];
        return next;
      });
    } else if (part === "part2") {
      setPart2((current) => {
        const next = { ...current };
        delete next[questionId];
        return next;
      });
    } else {
      setPart3((current) => {
        const next = { ...current };
        delete next[questionId];
        return next;
      });
    }
    setResult(null);
  };

  function clearDraft() {
    if (!window.confirm("Bạn có chắc muốn xóa toàn bộ lựa chọn và bản nháp của chuyên đề này không? Thao tác này không thể hoàn tác.")) return;
    setPart1({});
    setPart2({});
    setPart3({});
    setResult(null);
    setError("");
    setDraftStatus("Đã xóa bản nháp trên thiết bị này.");
  }

  async function submit() {
    setBusy(true);
    setError("");
    try {
      const { data } = await homeworkApi.submit({
        topicId,
        answers: { part1, part2, part3 },
      });
      setResult({
        ...data.result,
        completionPercent: data.progress.completionPercent,
        scorePercent: data.progress.scorePercent,
      });
      onSubmitted?.();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="answer-sheet">
      <div className="answer-sheet-heading">
        <div>
          <p className="eyebrow">BÀI TẬP VỀ NHÀ</p>
          <h3>Phiếu trả lời</h3>
        </div>
        <span className="answer-count">{sheet.part1.length + sheet.part2.length * 4 + sheet.part3.length} ý</span>
      </div>
      <p className="draft-status"><span className="autosave-dot" />{draftStatus}</p>
      <button className="button button-quiet clear-draft-button" type="button" onClick={clearDraft}>
        Xóa toàn bộ bản nháp
      </button>

      {sheet.part1.length > 0 && (
        <section className="answer-section">
          <div className="answer-section-title"><span className="section-index">I</span><h4>Trắc nghiệm</h4></div>
          <div className="answer-question-list">
            {sheet.part1.map((questionId) => (
              <div className="answer-question" key={questionId}>
                <span className="question-label">Câu {questionId}</span>
                <div className="choice-row">
                  {LETTERS.map((letter) => (
                    <label className={`choice-option ${part1[questionId] === letter ? "is-chosen" : ""}`} key={letter}>
                      <input
                        type="radio"
                        name={`part1-${topicId}-${questionId}`}
                        value={letter}
                        checked={part1[questionId] === letter}
                        onChange={() => setPart1((current) => ({ ...current, [questionId]: letter }))}
                      />
                      <span>{letter}</span>
                    </label>
                  ))}
                </div>
                {part1[questionId] && (
                  <button className="clear-answer-button" type="button" onClick={() => clearAnswer("part1", questionId)}>
                    Xóa
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {sheet.part2.length > 0 && (
        <section className="answer-section">
          <div className="answer-section-title"><span className="section-index">II</span><h4>Đúng / Sai</h4></div>
          <div className="answer-question-list">
            {sheet.part2.map((questionId) => (
              <div className="truth-question" key={questionId}>
                <span className="question-label">Câu {questionId}</span>
                <div className="truth-grid">
                  {TRUTH_LABELS.map((label, index) => (
                    <div className="truth-item" key={label}>
                      <span>{label})</span>
                      <button
                        type="button"
                        className={part2[questionId]?.[index] === true ? "is-true" : ""}
                        aria-pressed={part2[questionId]?.[index] === true}
                        onClick={() => setTruthAnswer(questionId, index, true)}
                      >Đ</button>
                      <button
                        type="button"
                        className={part2[questionId]?.[index] === false ? "is-false" : ""}
                        aria-pressed={part2[questionId]?.[index] === false}
                        onClick={() => setTruthAnswer(questionId, index, false)}
                      >S</button>
                    </div>
                  ))}
                </div>
                {part2[questionId]?.some((answer) => answer !== null && answer !== undefined) && (
                  <button className="clear-answer-button clear-truth-answer" type="button" onClick={() => clearAnswer("part2", questionId)}>
                    Xóa lựa chọn câu
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {sheet.part3.length > 0 && (
        <section className="answer-section">
          <div className="answer-section-title"><span className="section-index">III</span><h4>Trả lời ngắn</h4></div>
          <div className="answer-question-list">
            {sheet.part3.map((questionId) => (
              <label className="short-answer-row" key={questionId}>
                <span className="question-label">Câu {questionId}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="Nhập đáp số"
                  value={part3[questionId] ?? ""}
                  onChange={(event) => setPart3((current) => ({ ...current, [questionId]: event.target.value }))}
                />
                {part3[questionId] && (
                  <button className="clear-answer-button" type="button" onClick={() => clearAnswer("part3", questionId)}>
                    Xóa
                  </button>
                )}
              </label>
            ))}
          </div>
        </section>
      )}

      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <button className="button button-primary submit-homework" disabled={busy} onClick={submit}>
        {busy ? "Đang chấm bài..." : "Nộp bài"} <span aria-hidden="true">→</span>
      </button>

      {result && (
        <div className="submission-result" role="status">
          <div className="result-check">✓</div>
          <div>
            <strong>Đã nộp bài thành công</strong>
            <p>Điểm: {result.earned}/{result.max} · {result.scorePercent}%</p>
            <small>Đã hoàn thành {result.completionPercent}% số ý. Đáp án chép tay đã mở khóa.</small>
          </div>
        </div>
      )}
    </div>
  );
}
