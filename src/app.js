import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import express from "express";
import cors from "cors";
import { z } from "zod";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

// Thông báo lỗi kiểm tra dữ liệu bằng tiếng Việt
z.config(z.locales.vi());

if ((process.env.JWT_SECRET?.length ?? 0) < 32) throw new Error("Thiếu JWT_SECRET trong .env (cần ít nhất 32 ký tự)");

const app = express();
app.use(helmet());

app.use(cors({ origin: (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(url => url.trim()) }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFound); // sau tất cả route
app.use(errorHandler); // luôn đặt cuối cùng

export default app;
