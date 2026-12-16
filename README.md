# ShopMini Server · Lab 6

## Chạy trên máy

Dùng Node.js 22 trở lên. Trong PowerShell tại thư mục này, chạy:

```powershell
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Điền DB_USER và DB_PASSWORD trong .env trước khi chạy.
npm run dev
```

Mở http://localhost:4000/api/health hoặc dùng **Send Request** trong `requests.http` với extension REST Client của VS Code.

## Cơ sở dữ liệu

Bật MySQL trong XAMPP. Trên cơ sở dữ liệu mới, nhập lần lượt `database/schema.sql` và `database/seed.sql` bằng phpMyAdmin. CSDL có 5 bảng, 4 danh mục và 12 sản phẩm. Sơ đồ quan hệ nằm ở `docs/shopmini.dbml` (mở bằng dbdiagram.io).

API đọc và ghi trực tiếp vào MySQL. Giao diện gọi /api/products qua Vite. Khi sửa bảng products bằng SQLTools, lưu thay đổi rồi tải lại trang cửa hàng.

## Danh sách API

| Phương thức | Đường dẫn | Chức năng | Kết quả |
| --- | --- | --- | --- |
| GET | /api/health | Trạng thái và thời gian máy chủ | 200 |
| GET | /api/products | Tìm theo keyword, lọc theo categoryId, sort, page và limit | 200 |
| GET | /api/products/:id | Xem chi tiết | 200, 404 |
| POST | /api/products | Thêm sản phẩm | 201, 400 |
| PUT | /api/products/:id | Sửa thông tin sản phẩm | 200, 400, 404 |
| DELETE | /api/products/:id | Xóa sản phẩm | 204, 404 |
| PATCH | /api/products/:id/stock | Cập nhật riêng số lượng tồn | 200, 400, 404 |
| GET | /api/categories | Danh sách danh mục gồm id và name | 200 |
| POST | /api/orders | Đặt hàng và trừ tồn kho | 201, 400, 409 |
| GET | /api/orders/:id | Xem đơn hàng và đơn giá tại thời điểm mua | 200, 400, 404 |
| GET | /api/orders?status=pending | Lọc đơn hàng theo trạng thái | 200, 400 |
| PATCH | /api/orders/:id/status | Cập nhật trạng thái và hoàn kho khi hủy | 200, 400, 404, 409 |

Danh sách sản phẩm trả về `items`, `total`, `page` và `totalPages`. Tham số `sort` nhận `newest`, `price_asc` hoặc `price_desc`. Mỗi trang có tối đa 50 sản phẩm.

Chạy các ví dụ trong `requests.http` bằng REST Client. Ảnh kết quả kiểm thử trên dữ liệu mẫu nằm trong [docs/lab6](docs/lab6).

## Lab 8

Thiết lập JWT_SECRET trong .env bằng một giá trị ngẫu nhiên dài ít nhất 32 ký tự. Node có thể tạo giá trị bằng lệnh:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Tạo tài khoản quản trị bằng `npm run create-admin -- <email> <mật-khẩu> "<họ tên>"`. Dùng email mới và mật khẩu có ít nhất 8 ký tự, có chữ và số. Tài khoản đăng ký qua web có vai trò khách hàng.

| API | Quyền |
| --- | --- |
| POST /api/auth/register, POST /api/auth/login | Công khai |
| GET /api/auth/me | Đã đăng nhập |
| GET /api/products, GET /api/products/:id, GET /api/categories | Công khai |
| POST, PUT, DELETE sản phẩm và PATCH tồn kho | Quản trị viên |
| POST /api/orders, GET /api/orders/my | Đã đăng nhập |
| GET /api/orders/:id | Chủ đơn hoặc quản trị viên |
| GET /api/orders, PATCH /api/orders/:id/status | Quản trị viên |

Client đưa người dùng về trang đăng nhập khi API xác nhận phiên đã hết hạn. Kết quả `npm audit` ngày 16/12/2026 là 0 lỗ hổng báo cáo ở cả frontend và backend. Không cần cập nhật bản vá từ lần kiểm tra này.
