/**
 * Tạo 3 tài khoản demo (mục 8 README) và tiến độ mẫu. Chạy sau database/seed_data.sql:
 *   npm run seed:users
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { getPool, sql } from "../config/db.js";

const USERS = [
  { name: "Thầy Kiệt", email: "thaykiet@math12.local", password: "Admin@123456", role: "admin", group: null },
  { name: "Học viên VIP", email: "vip.hocvien@math12.local", password: "Demo@123456", role: "student", group: "VIP 12" },
  { name: "Học viên PRO", email: "pro.hocvien@math12.local", password: "Demo@123456", role: "student", group: "PRO 12" },
];

const pool = await getPool();

for (const u of USERS) {
  const hash = await bcrypt.hash(u.password, 10);
  await pool.request()
    .input("name", sql.NVarChar(100), u.name)
    .input("email", sql.NVarChar(150), u.email)
    .input("hash", sql.NVarChar(200), hash)
    .input("role", sql.VarChar(10), u.role)
    .input("group", sql.NVarChar(50), u.group)
    .query(`MERGE Students AS t
            USING (SELECT @email AS Email) AS s ON t.Email = s.Email
            WHEN MATCHED THEN UPDATE SET PasswordHash = @hash, FullName = @name, Role = @role,
                 ClassGroupID = (SELECT ClassGroupID FROM ClassGroups WHERE GroupName = @group)
            WHEN NOT MATCHED THEN INSERT (FullName, Email, PasswordHash, Role, ClassGroupID)
                 VALUES (@name, @email, @hash, @role, (SELECT ClassGroupID FROM ClassGroups WHERE GroupName = @group));`);
}

// Tiến độ mẫu: VIP đã xem KA1 ba lần; PRO đã xem KE1 hai lần.
await pool.request().query(`
  DELETE h FROM HomeworkSubmissions h JOIN Students s ON s.StudentID = h.StudentID
  WHERE s.Email IN ('vip.hocvien@math12.local','pro.hocvien@math12.local');

  DELETE p FROM StudentProgress p JOIN Students s ON s.StudentID = p.StudentID
  WHERE s.Email IN ('vip.hocvien@math12.local','pro.hocvien@math12.local');

  INSERT INTO StudentProgress (StudentID, TopicID, ViewCount, LastAccessed, CompletionPercent, ScorePercent)
  SELECT StudentID, 'KA1', 3, SYSUTCDATETIME(), 0, 0 FROM Students WHERE Email = 'vip.hocvien@math12.local';

  INSERT INTO StudentProgress (StudentID, TopicID, ViewCount, LastAccessed)
  SELECT StudentID, 'KE1', 2, SYSUTCDATETIME() FROM Students WHERE Email = 'pro.hocvien@math12.local';`);

console.log("Đã tạo tài khoản demo và tiến độ mẫu.");
await pool.close();
