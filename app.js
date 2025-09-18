// ==== utils ====
const $ = (s, r = document) => r.querySelector(s);
const CART_KEY = "bagshop.cart";
const formatVND = n => n.toLocaleString("vi-VN") + " ₫";

// ==== data ====
let _cacheProducts = null;
async function loadProducts() {
  if (_cacheProducts) return _cacheProducts;
  _cacheProducts = await fetch("products.json").then(r => r.json());
  return _cacheProducts;
}

// ==== CART helpers ====
const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || "[]");
const setCart = (c) => localStorage.setItem(CART_KEY, JSON.stringify(c));
function updateCartCount() {
  const el = $("#cartCount");
  if (!el) return;
  const n = getCart().reduce((s, x) => s + x.qty, 0);
  el.textContent = n;
}
async function addToCartById(id) {
  const products = await loadProducts();
  const p = products.find(x => x.id === id);
  if (!p) return;
  const cart = getCart();
  const f = cart.find(x => x.id === id);
  if (f) f.qty += 1; else cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 });
  setCart(cart);
  updateCartCount();
}

// ==== home (index.html) – 3 sản phẩm nổi bật ====
async function renderHomeFeatured() {
  const grid = $("#grid");
  if (!grid) return;
  const products = await loadProducts();
  grid.innerHTML = products.map(p => `
    <article class="product-card">
      <figure class="thumb">
        <img src="${p.img}" alt="${p.name}">
      </figure>
      <div class="info">
        <h3 class="name">${p.name}</h3>
        <div class="meta">
          <span class="price">${formatVND(p.price)}</span>
          <a class="link" href="product.html?id=${encodeURIComponent(p.id)}">Xem chi tiết</a>
        </div>
      </div>
    </article>
  `).join("");
}

// ==== products.html – tất cả sản phẩm ====
async function renderAllProducts() {
  const wrap = $("#allProducts");
  if (!wrap) return;
  const products = await loadProducts();
  wrap.innerHTML = products.map(p => `
    <article class="product-card">
      <figure class="thumb">
        <img src="${p.img}" alt="${p.name}">
      </figure>
      <div class="info">
        <h3 class="name">${p.name}</h3>
        <div class="meta">
          <span class="price">${formatVND(p.price)}</span>
          <a class="link" href="product.html?id=${encodeURIComponent(p.id)}">Xem chi tiết</a>
        </div>
      </div>
    </article>
  `).join("");
}

// ==== product.html – chi tiết 1 sản phẩm ====
async function renderProductDetail() {
  const host = $("#product");
  if (!host) return;
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const products = await loadProducts();
  const p = products.find(x => x.id === id) || products[0];

  host.innerHTML = `
    <div class="product-detail card">
      <div class="detail-media"><img src="${p.img}" alt="${p.name}"></div>
      <div class="detail-info">
        <h2>${p.name}</h2>
        <p class="price-lg">${formatVND(p.price)}</p>
        <p class="muted">Chất liệu cao cấp, bảo hành 12 tháng.</p>
        <ul class="muted">
          <li>Đổi trả 7 ngày</li>
          <li>Freeship từ 499.000₫</li>
        </ul>
        <div class="actions">
          <button class="btn" id="btnAddToCart">Thêm vào giỏ</button>
          <a class="btn-outline" href="products.html">Quay lại danh sách</a>
        </div>
      </div>
    </div>
  `;

  $("#btnAddToCart").onclick = async () => {
    await addToCartById(p.id);
    location.href = "cart.html"; // chuyển sang giỏ hàng sau khi thêm
  };
}

// ==== cart.html – hiển thị giỏ ====
function renderCart() {
  const table = $("#cartTable");
  if (!table) return;

  let cart = getCart();
  if (cart.length === 0) {
    table.innerHTML = "<tr><td>Giỏ hàng trống</td></tr>";
    const checkout = $("#checkoutLink");
    if (checkout) checkout.style.display = "none";
    updateCartCount();
    return;
  }

  const total = cart.reduce((s, x) => s + x.price * x.qty, 0);
  table.innerHTML = `
    <tr><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th></th></tr>
    ${cart.map(x => `
      <tr>
        <td style="display:flex; gap:10px; align-items:center">
          <img src="${x.img}" alt="${x.name}" style="width:56px; height:56px; object-fit:cover; border-radius:8px">
          ${x.name}
        </td>
        <td>
          <button data-dec="${x.id}">–</button>
          <strong>${x.qty}</strong>
          <button data-inc="${x.id}">+</button>
        </td>
        <td>${formatVND(x.price)}</td>
        <td>${formatVND(x.price * x.qty)}</td>
        <td><button data-del="${x.id}">Xoá</button></td>
      </tr>
    `).join("")}
    <tr><td colspan="3" style="text-align:right;"><strong>Tổng:</strong></td><td><strong>${formatVND(total)}</strong></td><td></td></tr>
  `;

  table.onclick = (e) => {
    const idInc = e.target.getAttribute?.("data-inc");
    const idDec = e.target.getAttribute?.("data-dec");
    const idDel = e.target.getAttribute?.("data-del");
    cart = getCart();
    if (idInc) cart.find(x => x.id === idInc).qty++;
    if (idDec) {
      const it = cart.find(x => x.id === idDec);
      it.qty = Math.max(1, it.qty - 1);
    }
    if (idDel) cart = cart.filter(x => x.id !== idDel);
    setCart(cart);
    renderCart();
    updateCartCount();
  };

  // Nút thanh toán -> xoá giỏ + chuyển trang cảm ơn
  const checkout = $("#checkoutLink");
  if (checkout) {
    checkout.href = "#";
    checkout.onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem(CART_KEY);
      updateCartCount();
      location.href = "thankyou.html"; // trang cảm ơn
    };
  }
}

updateCartCount();
renderHomeFeatured();
renderAllProducts();
renderProductDetail();
renderCart();
