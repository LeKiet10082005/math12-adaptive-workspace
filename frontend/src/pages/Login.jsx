import { useState } from "react";
import { authApi, errorMessage } from "../api/client.js";
import BrandMark from "../components/BrandMark.jsx";

export default function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await authApi.login({ email, password });
      localStorage.setItem("token", data.token);
      onLoggedIn(data.user);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <section className="login-intro">
          <div className="login-brand">
            <BrandMark className="login-brand-icon" />
            <div className="login-brand-copy">
              <strong>Lớp Toán 12 – Thầy Kiệt</strong>
              <small>Không gian học tập cá nhân</small>
            </div>
          </div>
          <div className="login-intro-copy">
            <p className="eyebrow">HỌC CÓ LỘ TRÌNH · LUYỆN CÓ PHẢN HỒI</p>
            <h1>Vững kiến thức.<br />Tự tin chinh phục kỳ thi.</h1>
            <p>Theo dõi tiến độ, học theo chuyên đề và luyện tập ngay trong một không gian tập trung.</p>
          </div>
          <div className="login-course-list" aria-label="7 phân hệ khóa học">
            {[
              ["K", "Kiến thức nền tảng"],
              ["I", "Chuyên đề nâng cao"],
              ["E", "Tổng ôn trọng điểm"],
              ["T", "Luyện đề thực chiến"],
              ["P2", "Trọng tâm Đúng / Sai"],
              ["P3", "Trọng tâm Trả lời ngắn"],
              ["DE_SO", "Chữa đề Trường / Sở"],
            ].map(([code, name]) => (
              <div className="login-course-item" key={code}><span>{code}</span><strong>{name}</strong></div>
            ))}
          </div>
          <p className="login-intro-footnote">Dành cho học sinh Lớp Toán 12</p>
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <span className="login-step">CHÀO MỪNG BẠN TRỞ LẠI</span>
          <h2 id="login-title">Đăng nhập</h2>
          <p className="login-description">Đăng nhập để tiếp tục hành trình học Toán 12.</p>
          <form onSubmit={submit} className="login-form" aria-busy={busy}>
            <label className="login-field">
              <span>Email</span>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tenban@email.com"
                required
              />
            </label>
            <label className="login-field">
              <span>Mật khẩu</span>
              <span className="password-input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 5.2A10.7 10.7 0 0112 5c5.5 0 9 7 9 7a15.7 15.7 0 01-3 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a10.8 10.8 0 004.1-.8" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" /><circle cx="12" cy="12" r="2.5" /></svg>
                  )}
                </button>
              </span>
            </label>
            {error && <p className="alert alert-error login-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary login-submit" disabled={busy}>
              {busy ? "Đang đăng nhập..." : "Đăng nhập"} <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="login-help">Gặp khó khăn khi đăng nhập? Hãy liên hệ giáo viên để được hỗ trợ.</p>
        </section>
      </div>
    </main>
  );
}
