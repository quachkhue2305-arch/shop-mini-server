import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

// Tạo đơn hàng trong một TRANSACTION: hoặc tất cả thành công, hoặc không có gì thay đổi
export async function create({ customerName, phone, address, items, userId = null }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    const lines = [];
    const quantities = new Map();
    for (const { productId, quantity } of items) {
      quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
    }
    // Mọi giao dịch khóa sản phẩm theo cùng thứ tự.
    for (const [productId, quantity] of [...quantities].sort(([a], [b]) => a - b)) {
      // FOR UPDATE: khóa dòng sản phẩm cho tới khi commit, tránh hai người mua cùng lúc
      const [rows] = await conn.query(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      const product = rows[0];
      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }
      total += product.price * quantity; // giá lấy từ CSDL, không tin giá client gửi lên
      if (total > 4294967295) throw new HttpError(400, "Tổng tiền vượt giới hạn đơn hàng");
      lines.push({ ...product, quantity });
    }

    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total]
    );
    const orderId = result.insertId;

    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderId, line.id, line.quantity, line.price]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [line.quantity, line.id]);
    }

    const order = await findById(orderId, conn);
    await conn.commit();
    return order;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function findById(id, conn = pool) {
  const [orders] = await conn.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders WHERE id = ?`,
    [id]
  );
  const order = orders[0];
  if (!order) return undefined;

  const [items] = await conn.query(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id]
  );
  return { ...order, items };
}

export async function findAll(status) {
  const [rows] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt FROM orders
     WHERE (? IS NULL OR status = ?) ORDER BY id DESC`, [status ?? null, status ?? null]);
  return rows;
}

export function cancelOwnOrder(id, userId) {
  return changeStatus(id, "cancelled", userId);
}

export async function changeStatus(id, status, ownerId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[order]] = await conn.execute("SELECT status, user_id FROM orders WHERE id=? FOR UPDATE", [id]);
    if (!order || (ownerId !== undefined && order.user_id !== ownerId)) {
      throw new HttpError(404, "Không tìm thấy đơn hàng");
    }
    if (ownerId !== undefined && !["pending", "confirmed", "cancelled"].includes(order.status)) {
      throw new HttpError(409, "Đơn đã được giao cho đơn vị vận chuyển hoặc đã hoàn tất, nên không thể hủy.");
    }
    if (order.status === "cancelled" && status !== "cancelled") {
      throw new HttpError(409, "Đơn đã hủy và đã hoàn kho");
    }
    if (status === "cancelled" && order.status !== status) {
      const [lines] = await conn.execute(
        "SELECT product_id, quantity FROM order_items WHERE order_id=? ORDER BY product_id", [id]);
      for (const line of lines) {
        await conn.execute("UPDATE products SET stock=stock+? WHERE id=?", [line.quantity, line.product_id]);
      }
    }
    await conn.execute("UPDATE orders SET status=? WHERE id=?", [status, id]);
    const result = await findById(id, conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function findByUser(userId) {
  const [rows] = await pool.execute("SELECT id, total, status, created_at AS createdAt FROM orders WHERE user_id = ? ORDER BY id DESC", [userId]);
  return rows;
}
