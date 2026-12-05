# Piêu Lưu Ký — web 3 phần (Tổng quan, Phỗng Trên Bản, Sự kiện)

Chạy thử: `npm install && npm start` rồi mở http://localhost:3000

## Chỉnh nội dung
- Giá hộp phỗng: `data/products.json` (đang để 99.000 ₫ tạm, hãy sửa lại). Ảnh 3 phiên bản: thay khối màu trong `public/index.html` bằng thẻ `<img src="assets/ten-anh.jpg">` (bỏ ảnh vào `public/assets`).
- Thông tin chuyển khoản: biến môi trường `BANK_NAME`, `BANK_ACCOUNT`, `BANK_OWNER`.
- Xem đơn hàng: `https://<tên-web>.onrender.com/admin/orders?key=<ADMIN_KEY>`

## Deploy lên Render
1. Đẩy toàn bộ thư mục này lên GitHub.
2. Render → New → Blueprint (hoặc Web Service) → chọn repo. Build: `npm install`, Start: `npm start`.
3. Vào Environment, điền 3 biến ngân hàng. `ADMIN_KEY` được tự tạo.

## Lưu ý
Đơn hàng đang lưu vào file `data/orders.json`. Ổ đĩa Render miễn phí bị xóa mỗi lần deploy,
nên khi bán thật hãy chuyển sang PostgreSQL (Neon/Render) hoặc gắn Disk.
