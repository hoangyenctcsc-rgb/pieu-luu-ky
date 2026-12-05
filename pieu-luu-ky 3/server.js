const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "doi-khoa-nay";
const ORDERS_FILE = path.join(__dirname, "data", "orders.json");
const catalog = () => JSON.parse(fs.readFileSync(path.join(__dirname, "data", "products.json"), "utf8"));

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const readOrders = () => { try { return JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8")); } catch { return []; } };

app.get("/api/catalog", (req, res) => res.json(catalog()));

app.get("/api/bank", (req, res) => res.json({
  name: process.env.BANK_NAME || "Tên ngân hàng",
  account: process.env.BANK_ACCOUNT || "0000000000",
  owner: process.env.BANK_OWNER || "TEN CHU TAI KHOAN"
}));

// Giá luôn tính lại ở server, không tin giá từ trình duyệt
app.post("/api/orders", (req, res) => {
  const { name, phone, address, note, items } = req.body || {};
  if (!name || !/^0\d{9}$/.test(String(phone || "")) || !address)
    return res.status(400).json({ error: "Vui lòng nhập đủ họ tên, số điện thoại (10 số) và địa chỉ." });
  if (!Array.isArray(items) || !items.length)
    return res.status(400).json({ error: "Giỏ hàng đang trống." });

  const c = catalog();
  const all = [...c.products, ...c.combos];
  let total = 0;
  const lines = [];
  for (const it of items) {
    const p = all.find(x => x.id === it.id);
    const qty = Math.floor(Number(it.qty));
    if (!p || !(qty > 0) || qty > 20) return res.status(400).json({ error: "Sản phẩm không hợp lệ." });
    total += p.price * qty;
    lines.push({ id: p.id, name: p.name, price: p.price, qty });
  }
  const code = "PLK" + Date.now().toString(36).toUpperCase().slice(-6);
  const orders = readOrders();
  orders.push({ code, name, phone, address, note: note || "", lines, total, status: "chờ chuyển khoản", createdAt: new Date().toISOString() });
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  res.json({ code, total });
});

// Xem đơn: /admin/orders?key=ADMIN_KEY
app.get("/admin/orders", (req, res) => {
  if (req.query.key !== ADMIN_KEY) return res.status(401).send("Sai khóa quản trị.");
  res.json(readOrders().reverse());
});

app.listen(PORT, () => console.log("Piêu Lưu Ký chạy ở cổng " + PORT));
