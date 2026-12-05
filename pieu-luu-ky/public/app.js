const $ = s => document.querySelector(s);
const vnd = n => n.toLocaleString("vi-VN") + " ₫";
let catalog = { products: [], combos: [] };
let cart = {};
try { cart = JSON.parse(localStorage.getItem("plk-cart")) || {}; } catch { cart = {}; }

const all = () => [...catalog.products, ...catalog.combos];
const save = () => { try { localStorage.setItem("plk-cart", JSON.stringify(cart)); } catch {} };

function card(p) {
  const art = p.image ? `<img src="${p.image}" alt="${p.name}">` : p.name;
  return `<article class="card">
    <div class="art tone-${p.tone}">${art}</div>
    <div class="info"><h3>${p.name}</h3><p>${p.desc}</p><span class="price">${vnd(p.price)}</span>
    <div class="qty" data-id="${p.id}"></div></div></article>`;
}

function renderQty() {
  document.querySelectorAll(".qty").forEach(el => {
    const q = cart[el.dataset.id] || 0;
    el.innerHTML = q
      ? `<button class="step" data-act="dec" aria-label="Giảm">−</button><b>${q}</b><button class="step" data-act="inc" aria-label="Tăng">+</button>`
      : `<button class="btn" data-act="inc">Thêm vào giỏ</button>`;
  });
}

function renderCart() {
  const items = all().filter(p => cart[p.id]);
  const qty = items.reduce((s, p) => s + cart[p.id], 0);
  const total = items.reduce((s, p) => s + cart[p.id] * p.price, 0);
  $("#cartCount").textContent = qty;
  $("#barQty").textContent = qty;
  $("#barTotal").textContent = vnd(total);
  $("#bar").classList.toggle("show", qty > 0);
  $("#cartList").innerHTML = items.length
    ? items.map(p => `<li><span>${p.name} × ${cart[p.id]}</span><span>${vnd(p.price * cart[p.id])}</span></li>`).join("") +
      `<li class="sum"><span>Tổng thanh toán</span><span>${vnd(total)}</span></li>`
    : `<li class="empty">Bạn chưa chọn món nào. Bấm “Thêm vào giỏ” ở sản phẩm bên trên.</li>`;
  renderQty();
  save();
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const id = b.closest(".qty").dataset.id;
  cart[id] = Math.max(0, Math.min(20, (cart[id] || 0) + (b.dataset.act === "inc" ? 1 : -1)));
  if (!cart[id]) delete cart[id];
  renderCart();
});

$("#orderForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#formError"); err.textContent = "";
  const f = Object.fromEntries(new FormData(e.target));
  const items = Object.entries(cart).map(([id, qty]) => ({ id, qty }));
  if (!items.length) return err.textContent = "Giỏ hàng đang trống. Hãy chọn ít nhất một món.";
  if (!f.name.trim() || !f.address.trim()) return err.textContent = "Vui lòng nhập họ tên và địa chỉ.";
  if (!/^0\d{9}$/.test(f.phone)) return err.textContent = "Số điện thoại cần đủ 10 số, bắt đầu bằng 0.";
  if (!$("#agree").checked) return err.textContent = "Bạn cần tick xác nhận trước khi tạo đơn.";
  const btn = $("#submitBtn"); btn.disabled = true; btn.textContent = "Đang tạo đơn...";
  try {
    const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, items }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Không tạo được đơn.");
    const bank = await (await fetch("/api/bank")).json();
    $("#payCode").textContent = d.code;
    $("#bankName").textContent = bank.name; $("#bankAcc").textContent = bank.account; $("#bankOwner").textContent = bank.owner;
    $("#payAmount").textContent = vnd(d.total); $("#payNote").textContent = d.code + " " + f.phone;
    $("#payBox").hidden = false; $("#payBox").scrollIntoView({ behavior: "smooth" });
    cart = {}; renderCart();
  } catch (x) { err.textContent = x.message; }
  btn.disabled = false; btn.textContent = "Xác nhận và tạo đơn hàng";
});

fetch("/api/catalog").then(r => r.json()).then(c => {
  catalog = c;
  $("#products").innerHTML = c.products.map(card).join("");
  $("#combos").innerHTML = c.combos.map(card).join("");
  for (const id of Object.keys(cart)) if (!all().some(p => p.id === id)) delete cart[id];
  renderCart();
});
