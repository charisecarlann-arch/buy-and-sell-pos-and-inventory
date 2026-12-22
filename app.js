const products = [
  { id: 1, name: "Organic Whole Milk", sku: "DRK-001", category: "Beverages", stock: 24, price: 4.25, cost: 2.80, emoji: "🥛" },
  { id: 2, name: "Fresh Sourdough", sku: "BKR-012", category: "Bakery", stock: 12, price: 5.50, cost: 2.90, emoji: "🍞" },
  { id: 3, name: "Greek Yogurt", sku: "DRY-024", category: "Dairy", stock: 18, price: 3.75, cost: 2.10, emoji: "🥣" },
  { id: 4, name: "Free Range Eggs", sku: "DRY-031", category: "Grocery", stock: 8, price: 6.25, cost: 4.20, emoji: "🥚" },
  { id: 5, name: "Orange Juice", sku: "DRK-108", category: "Beverages", stock: 32, price: 4.80, cost: 2.75, emoji: "🧃" },
  { id: 6, name: "Columbia Coffee", sku: "DRK-201", category: "Beverages", stock: 15, price: 12.50, cost: 8.10, emoji: "☕" },
  { id: 7, name: "Chocolate Chip Cookies", sku: "SNK-044", category: "Snacks", stock: 3, price: 3.50, cost: 1.75, emoji: "🍪" },
  { id: 8, name: "Avocado", sku: "FRT-118", category: "Grocery", stock: 22, price: 2.25, cost: 1.10, emoji: "🥑" },
  { id: 9, name: "Sparkling Water", sku: "DRK-304", category: "Beverages", stock: 0, price: 1.75, cost: 0.90, emoji: "🥤" },
  { id: 10, name: "Pasta Sauce", sku: "GRY-122", category: "Grocery", stock: 19, price: 5.25, cost: 3.00, emoji: "🍅" },
  { id: 11, name: "Hand Soap", sku: "PCC-051", category: "Personal Care", stock: 5, price: 4.50, cost: 2.25, emoji: "🧴" },
  { id: 12, name: "Potato Chips", sku: "SNK-209", category: "Snacks", stock: 28, price: 3.25, cost: 1.60, emoji: "🥔" }
];

let cart = [];
let currentCategory = "All";

const sales = [
  { id: "TXN-1048", customer: "Maria Santos", items: 4, amount: 42.75, payment: "Card", status: "Completed", date: "Dec 20, 2:34 PM" },
  { id: "TXN-1047", customer: "Walk-in", items: 2, amount: 18.50, payment: "Cash", status: "Completed", date: "Dec 20, 1:52 PM" },
  { id: "TXN-1046", customer: "John Reyes", items: 6, amount: 67.20, payment: "Card", status: "Completed", date: "Dec 20, 12:41 PM" },
  { id: "TXN-1045", customer: "Anna Cruz", items: 3, amount: 23.80, payment: "E-Wallet", status: "Completed", date: "Dec 20, 11:18 AM" }
];

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function renderChart() {
  const values = [55, 72, 48, 84, 66, 92, 78];
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  document.getElementById("salesChart").innerHTML = values.map((value, index) =>
    `<div class="bar-column"><div class="bar" style="height:${value}%"></div><span>${labels[index]}</span></div>`
  ).join("");
}

function renderLowStock() {
  const low = products.filter(p => p.stock <= 8).slice(0, 4);
  document.getElementById("lowStockList").innerHTML = low.map(p =>
    `<div class="stock-row"><div class="product-thumb">${p.emoji}</div><div class="stock-copy"><strong>${p.name}</strong><span>${p.stock} units remaining</span></div></div>`
  ).join("");
  document.getElementById("lowStockCount").textContent = low.length;
  document.getElementById("productCount").textContent = products.length;
}

function renderRecentTransactions() {
  const tbody = document.getElementById("recentTransactions");
  tbody.innerHTML = sales.map(s => `
    <tr><td><strong>${s.id}</strong></td><td>${s.customer}</td><td>${s.items}</td><td><strong>${money(s.amount)}</strong></td><td>${s.payment}</td><td><span class="status">${s.status}</span></td><td>${s.date}</td></tr>
  `).join("");
  document.getElementById("salesTable").innerHTML = tbody.innerHTML;
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map(p => p.category))];
  document.getElementById("categoryTabs").innerHTML = categories.map(category =>
    `<button class="${category === currentCategory ? "active" : ""}" data-category="${category}">${category}</button>`
  ).join("");
  document.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => {
    currentCategory = button.dataset.category;
    renderCategories();
    renderProducts();
  }));
}

function renderProducts() {
  const search = document.getElementById("globalSearch").value.trim().toLowerCase();
  const visible = products.filter(p =>
    (currentCategory === "All" || p.category === currentCategory) &&
    (!search || p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search))
  );
  document.getElementById("productGrid").innerHTML = visible.map(p => `
    <button class="product-card" data-product-id="${p.id}">
      <div class="product-thumb">${p.emoji}</div>
      <strong>${p.name}</strong>
      <span>${money(p.price)}</span>
    </button>
  `).join("") || `<div class="empty-cart"><strong>No products found</strong></div>`;
  document.querySelectorAll("[data-product-id]").forEach(button => button.addEventListener("click", () => addToCart(Number(button.dataset.productId))));
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product || product.stock < 1) {
    showToast("This product is out of stock");
    return;
  }
  const line = cart.find(item => item.id === productId);
  if (line) line.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  renderCart();
}

function changeQuantity(productId, change) {
  const line = cart.find(item => item.id === productId);
  if (!line) return;
  line.quantity += change;
  if (line.quantity <= 0) cart = cart.filter(item => item.id !== productId);
  renderCart();
}

function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartItemCount").textContent = `${itemCount} item${itemCount === 1 ? "" : "s"}`;
  document.getElementById("cartItems").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-row">
      <div class="product-thumb">${item.emoji}</div>
      <div class="cart-row-copy"><strong>${item.name}</strong><span>${money(item.price)}</span></div>
      <div class="qty"><button data-qty="-1" data-id="${item.id}">−</button><span>${item.quantity}</span><button data-qty="1" data-id="${item.id}">＋</button></div>
    </div>
  `).join("") : `<div class="empty-cart"><div>▱</div><strong>No items yet</strong><span>Tap a product to add it</span></div>`;
  document.querySelectorAll("[data-qty]").forEach(button => button.addEventListener("click", () => changeQuantity(Number(button.dataset.id), Number(button.dataset.qty))));
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("tax").textContent = money(tax);
  document.getElementById("total").textContent = money(total);
  document.getElementById("checkoutTotal").textContent = money(total);
  document.getElementById("checkoutButton").disabled = cart.length === 0;
}

function renderInventory(filter = "all") {
  let visible = [...products];
  if (filter === "low") visible = visible.filter(p => p.stock > 0 && p.stock <= 8);
  if (filter === "out") visible = visible.filter(p => p.stock === 0);
  document.getElementById("inventoryTable").innerHTML = visible.map(p => {
    const status = p.stock === 0 ? "Out of Stock" : p.stock <= 8 ? "Low Stock" : "In Stock";
    const statusClass = p.stock === 0 ? "out" : p.stock <= 8 ? "low" : "";
    return `<tr><td><div style="display:flex;align-items:center;gap:9px"><div class="product-thumb">${p.emoji}</div><strong>${p.name}</strong></div></td><td>${p.sku}</td><td>${p.category}</td><td>${p.stock}</td><td><strong>${money(p.price)}</strong></td><td>${money(p.cost)}</td><td><span class="status ${statusClass}">${status}</span></td><td><button class="icon-button">⋯</button></td></tr>`;
  }).join("");
}

function renderPeople() {
  const customers = [
    ["Maria Santos", "maria@example.com", "MS"],
    ["John Reyes", "john@example.com", "JR"],
    ["Anna Cruz", "anna@example.com", "AC"],
    ["Daniel Kim", "daniel@example.com", "DK"]
  ];
  document.getElementById("customerGrid").innerHTML = customers.map(([name, email, initials]) =>
    `<div class="person-card"><div class="avatar">${initials}</div><div><strong>${name}</strong><span>${email}</span></div></div>`
  ).join("");
  const suppliers = [
    ["Fresh Farms Inc.", "Produce supplier", "FF"],
    ["Metro Foods", "Grocery supplier", "MF"],
    ["Daily Drinks Co.", "Beverage supplier", "DD"]
  ];
  document.getElementById("supplierGrid").innerHTML = suppliers.map(([name, type, initials]) =>
    `<div class="person-card"><div class="avatar">${initials}</div><div><strong>${name}</strong><span>${type}</span></div></div>`
  ).join("");
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach(view => view.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
  document.getElementById(`${viewName}View`).classList.add("active");
  document.querySelectorAll(`[data-view="${viewName}"]`).forEach(item => item.classList.add("active"));
  const title = viewName === "pos" ? "Point of Sale" : viewName.charAt(0).toUpperCase() + viewName.slice(1);
  document.getElementById("pageTitle").textContent = title;
  document.querySelector(".sidebar").classList.remove("open");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll("[data-view]").forEach(item => item.addEventListener("click", () => switchView(item.dataset.view)));
document.querySelectorAll("[data-view-link]").forEach(item => item.addEventListener("click", () => switchView(item.dataset.viewLink)));
document.getElementById("newSaleButton").addEventListener("click", () => switchView("pos"));
document.getElementById("mobileMenu").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("open"));
document.getElementById("clearCart").addEventListener("click", () => { cart = []; renderCart(); });
document.getElementById("globalSearch").addEventListener("input", () => {
  if (document.getElementById("posView").classList.contains("active")) renderProducts();
});
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) return;
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.08;
  sales.unshift({ id: `TXN-${1049 + (sales.length - 3)}`, customer: document.getElementById("customerSelect").value, items: cart.reduce((sum, item) => sum + item.quantity, 0), amount: total, payment: "Cash", status: "Completed", date: "Just now" });
  cart.forEach(line => { const product = products.find(p => p.id === line.id); if (product) product.stock = Math.max(0, product.stock - line.quantity); });
  cart = [];
  renderCart();
  renderInventory();
  renderLowStock();
  renderRecentTransactions();
  showToast("Sale completed successfully");
});

document.querySelectorAll("[data-inventory-filter]").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll("[data-inventory-filter]").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  renderInventory(button.dataset.inventoryFilter);
}));

const modalBackdrop = document.getElementById("modalBackdrop");
document.getElementById("addProductButton").addEventListener("click", () => modalBackdrop.classList.add("open"));
document.getElementById("closeModal").addEventListener("click", () => modalBackdrop.classList.remove("open"));
document.getElementById("cancelModal").addEventListener("click", () => modalBackdrop.classList.remove("open"));
modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) modalBackdrop.classList.remove("open"); });
document.getElementById("productForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  products.push({
    id: products.length + 1,
    name: data.get("name"),
    sku: data.get("sku"),
    category: data.get("category"),
    stock: Number(data.get("stock")),
    price: Number(data.get("price")),
    cost: Number(data.get("cost")),
    emoji: "📦"
  });
  event.currentTarget.reset();
  modalBackdrop.classList.remove("open");
  renderInventory();
  renderCategories();
  renderLowStock();
  showToast("Product added");
});

document.getElementById("scanButton").addEventListener("click", () => showToast("Barcode scanner ready"));
document.getElementById("exportSales").addEventListener("click", () => {
  const csv = ["Transaction,Customer,Items,Amount,Payment,Status,Date", ...sales.map(s => [s.id,s.customer,s.items,s.amount,s.payment,s.status,s.date].join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sales.csv";
  link.click();
  URL.revokeObjectURL(url);
});

renderChart();
renderLowStock();
renderRecentTransactions();
renderCategories();
renderProducts();
renderCart();
renderInventory();
renderPeople();
