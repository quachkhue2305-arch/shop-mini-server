import { products, generateId } from "../data/products.js";

const validNumber = value => Number.isSafeInteger(value) && value >= 0;
const validText = value => typeof value === "string" && value.trim().length > 0;
function validProduct({ name, price, stock, category }) {
  return validText(name) && validText(category) && validNumber(price) && validNumber(stock);
}

export function getCategories(req, res) {
  res.json([...new Set(products.map(p => p.category))]);
}

// GET /api/products?keyword=thun&category=Thời trang
export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  if (typeof keyword !== "string" || (category !== undefined && typeof category !== "string")) {
    return res.status(400).json({ message: "Bộ lọc không hợp lệ" });
  }
  const kw = keyword.toLowerCase();
  const result = products.filter(
    (p) => p.name.toLowerCase().includes(kw) && (!category || p.category === category)
  );
  res.json(result);
}

// GET /api/products/:id
export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(product);
}

// POST /api/products
export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body ?? {};
  if (!validProduct({name, price, category, stock})) {
    return res.status(400).json({ message: "Thiếu name, category hoặc price không hợp lệ" });
  }
  const product = { id: generateId(), name, price, category, stock };
  products.push(product);
  res.status(201).json(product); // 201 Created
}

// PUT /api/products/:id
export function update(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  const fields = ["name", "price", "stock", "category"];
  const changes = Object.entries(req.body ?? {}).filter(([key]) => fields.includes(key));
  const updated = { ...products[index], ...Object.fromEntries(changes) };
  if (!changes.length || !validProduct(updated)) {
    return res.status(400).json({ message: "Dữ liệu sản phẩm không hợp lệ" });
  }
  products[index] = updated;
  res.json(products[index]);
}

// DELETE /api/products/:id
export function updateStock(req, res) {
  if (!validNumber(req.body?.stock) || Object.keys(req.body).length !== 1) {
    return res.status(400).json({ message: "Chỉ gửi stock là số nguyên không âm" });
  }
  return update(req, res);
}

export function remove(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  products.splice(index, 1);
  res.status(204).end(); // 204 No Content
}
