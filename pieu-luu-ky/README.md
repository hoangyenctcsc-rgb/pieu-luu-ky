# Piêu Lưu Ký — web Merchandise

Chạy thử: `npm install && npm start` rồi mở http://localhost:3000

## Chỉnh nội dung
- Sản phẩm, giá, combo: `data/products.json` (điền `image` bằng link ảnh để thay khối màu).
- Thông tin chuyển khoản: biến môi trường `BANK_NAME`, `BANK_ACCOUNT`, `BANK_OWNER`.
- Xem đơn hàng: `https://<tên-web>.onrender.com/admin/orders?key=<ADMIN_KEY>`

## Deploy lên Render
1. Đẩy toàn bộ thư mục này lên GitHub.
2. Render → New → Blueprint (hoặc Web Service) → chọn repo. Build: `npm install`, Start: `npm start`.
3. Vào Environment, điền 3 biến ngân hàng. `ADMIN_KEY` được tự tạo.

## Lưu ý
Đơn hàng đang lưu vào file `data/orders.json`. Ổ đĩa Render miễn phí bị xóa mỗi lần deploy,
nên khi bán thật hãy chuyển sang PostgreSQL (Neon/Render) hoặc gắn Disk.
