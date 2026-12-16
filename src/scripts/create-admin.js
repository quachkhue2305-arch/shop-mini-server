import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { create } from "../models/user.model.js";
import { registerSchema } from "../validators/auth.schema.js";

try {
  const [email, password, fullName = "Quản trị viên"] = process.argv.slice(2);
  const result = registerSchema.safeParse({ email, password, fullName });
  if (!result.success) throw new Error("Dùng npm run create-admin -- <email> <mật khẩu hợp lệ> [họ tên]");
  const { password: secret, ...fields } = result.data;
  await create({ ...fields, role: "admin", passwordHash: await bcrypt.hash(secret, 10) });
  console.log("Đã tạo admin:", fields.email);
} catch (error) {
  console.error(error.code === "ER_DUP_ENTRY" ? "Email đã tồn tại" : error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
