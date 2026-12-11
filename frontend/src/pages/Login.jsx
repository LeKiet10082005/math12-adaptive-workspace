import { useState } from "react";
import { authApi, errorMessage } from "../api/client.js";
import BrandMark from "../components/BrandMark.jsx";

export default function Login({ onLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ email: "", password: "" });

  async function submit(e) {
    e.preventDefault();
    const nextErrors = {
      email: !email.trim() ? "Hãy nhập email của bạn." : !email.includes("@") ? "Email chưa đúng định dạng." : "",
      password: !password ? "Hãy nhập mật khẩu." : "",
    };
    setFieldErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;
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
      <svg className="login-math-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M0 690 C260 620 390 760 620 650 S1060 540 1440 620" />
          <path d="M110 760 V150 M110 760 H740" />
          <path d="M250 680 L250 570 L340 570 L340 680 Z M250 570 L310 520 L400 520 L340 570 M340 680 L400 630 L400 520" />
          <path d="M970 220 c110-90 220 30 150 130-70 100-220 100-260 10" />
          <path d="M900 730 C1000 540 1160 560 1280 340" />
          <circle cx="1280" cy="340" r="8" fill="currentColor" stroke="none" />
        </g>
      </svg>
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
          <form onSubmit={submit} className="login-form" aria-busy={busy} noValidate>
            <div className="login-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tenban@email.com"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
                onBlur={() => setFieldErrors((current) => ({ ...current, email: !email.trim() ? "Hãy nhập email của bạn." : !email.includes("@") ? "Email chưa đúng định dạng." : "" }))}
              />
              {fieldErrors.email && <p className="field-error" id="login-email-error" role="alert">{fieldErrors.email}</p>}
            </div>
            <div className="login-field">
              <label htmlFor="login-password">Mật khẩu</label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Nhập mật khẩu"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                  onBlur={() => setFieldErrors((current) => ({ ...current, password: !password ? "Hãy nhập mật khẩu." : "" }))}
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
              </div>
              {fieldErrors.password && <p className="field-error" id="login-password-error" role="alert">{fieldErrors.password}</p>}
            </div>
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
