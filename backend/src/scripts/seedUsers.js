/** Seed demo users after database/seed_data.sql; reruns update by stable email. */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { getPool, sql } from "../config/db.js";

const USERS = [
  {
    username: "thaykiet",
    name: "Thầy Lê Phan Tuấn Kiệt",
    email: "thaykiet@math12.local",
    password: "Admin@123456",
    role: "admin",
    group: "ADMIN",
  },
  {
    username: "hocvien.1",
    name: "Học viên Toán 12 - 01",
    email: "hocvien.1@math12.local",
    password: "Demo@123456",
    role: "student",
    group: "TOÁN 12",
  },
  {
    username: "hocvien.2",
    name: "Học viên Toán 12 - 02",
    email: "hocvien.2@math12.local",
    password: "Demo@123456",
    role: "student",
    group: "TOÁN 12",
  },
];

const pool = await getPool();

try {
  const groupCheck = await pool.request().query(`
    SELECT GroupName FROM dbo.ClassGroups
    WHERE GroupName IN (N'ADMIN', N'TOÁN 12');
  `);
  const existingGroups = new Set(groupCheck.recordset.map((row) => row.GroupName));
  for (const groupName of ["ADMIN", "TOÁN 12"]) {
    if (!existingGroups.has(groupName)) {
      throw new Error(`Thiếu nhóm ${groupName}; hãy chạy database/seed_data.sql trước.`);
    }
  }

  for (const user of USERS) {
    const hash = await bcrypt.hash(user.password, 10);
    await pool
      .request()
      .input("username", sql.NVarChar(50), user.username)
      .input("name", sql.NVarChar(100), user.name)
      .input("email", sql.NVarChar(150), user.email)
      .input("hash", sql.NVarChar(255), hash)
      .input("role", sql.VarChar(20), user.role)
      .input("group", sql.NVarChar(50), user.group)
      .query(`
        MERGE dbo.Students AS target
        USING (
          SELECT @username AS Username, @name AS FullName, @email AS Email,
                 @hash AS PasswordHash, @role AS Role,
                 (SELECT ClassGroupID FROM dbo.ClassGroups WHERE GroupName = @group) AS ClassGroupID
        ) AS source
          ON target.Email = source.Email
        WHEN MATCHED THEN UPDATE SET
          Username = source.Username,
          FullName = source.FullName,
          PasswordHash = source.PasswordHash,
          Role = source.Role,
          ClassGroupID = source.ClassGroupID,
          IsActive = 1
        WHEN NOT MATCHED THEN INSERT
          (Username, FullName, Email, PasswordHash, Role, ClassGroupID, IsActive)
        VALUES
          (source.Username, source.FullName, source.Email, source.PasswordHash,
           source.Role, source.ClassGroupID, 1);
      `);
  }

  console.log("Đã tạo hoặc cập nhật 3 tài khoản demo.");
} finally {
  await pool.close();
}
