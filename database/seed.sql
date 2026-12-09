USE shopmini;
SET NAMES utf8mb4;
START TRANSACTION;
INSERT INTO categories (id, name) VALUES
  (1, 'Thời trang'), (2, 'Điện tử'), (3, 'Gia dụng'), (4, 'Phụ kiện');
INSERT INTO products (name, price, image_url, description, stock, category_id) VALUES
  ('Áo thun basic', 150000, '/images/ao-thun.jpg', 'Áo thun cotton dáng regular, dễ phối đồ.', 12, 1),
  ('Quần jean slim', 420000, '/images/quan-jean.jpg', 'Quần jean dáng slim, co giãn nhẹ.', 5, 1),
  ('Tai nghe Bluetooth', 690000, '/images/tai-nghe.jpg', 'Tai nghe không dây kết nối Bluetooth.', 0, 2),
  ('Bình giữ nhiệt 500ml', 185000, '/images/binh-giu-nhiet.jpg', 'Bình giữ nhiệt inox dung tích 500 ml.', 20, 3),
  ('Balo laptop 15 inch', 550000, '/images/balo.jpg', 'Balo nhiều ngăn với ngăn đựng laptop.', 8, 4),
  ('Chuột không dây', 245000, '/images/chuot.jpg', 'Chuột không dây gọn nhẹ cho bàn làm việc.', 15, 2),
  ('Mũ lưỡi trai cotton', 129000, '/images/mu-luoi-trai.jpg', 'Mũ cotton có lưỡi trai cong.', 18, 4),
  ('Túi tote canvas', 159000, '/images/tui-tote.jpg', 'Túi tote canvas với hai quai dài.', 14, 4),
  ('Áo khoác nhẹ', 350000, 'https://placehold.co/400x300?text=Ao+khoac', 'Áo khoác có khóa kéo.', 6, 1),
  ('Loa Bluetooth mini', 320000, 'https://placehold.co/400x300?text=Loa', 'Loa nhỏ gọn dùng pin sạc.', 10, 2),
  ('Ly sứ', 85000, 'https://placehold.co/400x300?text=Ly', 'Ly sứ có quai cầm.', 16, 3),
  ('Ví da nam', 280000, 'https://placehold.co/400x300?text=Vi+da', 'Ví da bò thật, nhiều ngăn đựng thẻ.', 9, 4);
COMMIT;
