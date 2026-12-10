import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getPool, sql } from "../config/db.js";

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "Thiếu email hoặc mật khẩu" });

  const pool = await getPool();
  const { recordset } = await pool
    .request()
    .input("email", sql.NVarChar(150), String(email).trim().toLowerCase())
    .query(`SELECT s.StudentID, s.FullName, s.Email, s.PasswordHash, s.Role, s.ClassGroupID, g.GroupName
            FROM Students s LEFT JOIN ClassGroups g ON g.ClassGroupID = s.ClassGroupID
            WHERE s.Email = @email AND s.IsActive = 1`);
  const user = recordset[0];
  const ok = user?.PasswordHash && (await bcrypt.compare(String(password), user.PasswordHash));
  if (!ok) return res.status(401).json({ message: "Sai email hoặc mật khẩu" });

  const token = jwt.sign(
    { sub: user.StudentID, role: user.Role, classGroupId: user.ClassGroupID },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
  res.json({ token, user: publicUser(user) });
}

export async function me(req, res) {
  const pool = await getPool();
  const { recordset } = await pool
    .request()
    .input("id", sql.Int, req.user.id)
    .query(`SELECT s.StudentID, s.FullName, s.Email, s.Role, s.ClassGroupID, g.GroupName
            FROM Students s LEFT JOIN ClassGroups g ON g.ClassGroupID = s.ClassGroupID
            WHERE s.StudentID = @id AND s.IsActive = 1`);
  if (!recordset[0]) return res.status(404).json({ message: "Không tìm thấy tài khoản" });
  res.json(publicUser(recordset[0]));
}

function publicUser(u) {
  return { id: u.StudentID, fullName: u.FullName, email: u.Email, role: u.Role, classGroup: u.GroupName ?? null };
}
