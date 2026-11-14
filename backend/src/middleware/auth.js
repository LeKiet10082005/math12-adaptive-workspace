import jwt from "jsonwebtoken";

/** Xác thực JWT trong header Authorization: Bearer <token>. Gắn req.user = { id, role, classGroupId }. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Chưa đăng nhập" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, role: payload.role, classGroupId: payload.classGroupId ?? null };
    next();
  } catch {
    res.status(401).json({ message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn" });
  }
}

/** Chỉ cho giáo viên (role = admin). Dùng sau requireAuth. */
export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Không có quyền truy cập" });
  next();
}
