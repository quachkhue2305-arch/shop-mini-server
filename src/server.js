import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 4000;

// Thử kết nối CSDL trước khi mở cổng
try {
  await pool.query("SELECT 1");
  console.log(`Đã kết nối MySQL: ${process.env.DB_NAME}`);
} catch (err) {
  console.error("Không kết nối được MySQL:", err.message);
  process.exit(1);
}

app.listen(PORT, "127.0.0.1", (error) => {
  if (error) { console.error(error.message); process.exit(1); }
  console.log(`ShopMini API đang chạy tại http://localhost:${PORT}`);
});

