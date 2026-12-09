# ShopMini Server · Lab 5

## Chạy trên máy

Dùng Node.js 22 trở lên. Trong PowerShell tại thư mục này, chạy:

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Mở http://localhost:4000/api/health hoặc dùng **Send Request** trong `requests.http` với extension REST Client của VS Code.

## Cơ sở dữ liệu

Bật MySQL trong XAMPP. Trên cơ sở dữ liệu mới, nhập lần lượt `database/schema.sql` và `database/seed.sql` bằng phpMyAdmin. CSDL có 5 bảng, 4 danh mục và 12 sản phẩm. Sơ đồ quan hệ nằm ở `docs/shopmini.dbml` (mở bằng dbdiagram.io).

API của Lab 5 dùng 6 sản phẩm trong bộ nhớ. Khởi động lại tiến trình để khôi phục dữ liệu mẫu của API.

## Danh sách API

| Phương thức | Đường dẫn | Chức năng | Kết quả |
| --- | --- | --- | --- |
| GET | /api/health | Trạng thái và thời gian máy chủ | 200 |
| GET | /api/products | Danh sách, lọc theo keyword và category | 200 |
| GET | /api/products/:id | Xem chi tiết | 200, 404 |
| POST | /api/products | Thêm sản phẩm | 201, 400 |
| PUT | /api/products/:id | Sửa thông tin sản phẩm | 200, 400, 404 |
| DELETE | /api/products/:id | Xóa sản phẩm | 204, 404 |
| PATCH | /api/products/:id/stock | Cập nhật riêng số lượng tồn | 200, 400, 404 |
| GET | /api/categories | Danh sách tên danh mục duy nhất | 200 |
