const STORE_KEYS = {
  products: "cr_ai_products",
  orders: "cr_ai_orders",
  session: "cr_ai_session",
  cart: "cr_ai_cart"
};

const seedProducts = [
  {
    id: "course-ai-foundation",
    name: "AI Foundation cho người đi làm",
    type: "course",
    price: 1490000,
    badge: "Khóa nền tảng",
    description: "Học cách dùng AI để viết, tóm tắt tài liệu, lập kế hoạch, phân tích dữ liệu và kiểm chứng đầu ra.",
    duration: "6 tuần",
    level: "Beginner",
    status: "Đang bán",
    lessons: 28,
    points: 100
  },
  {
    id: "course-ai-marketing",
    name: "AI Marketing Automation",
    type: "course",
    price: 1990000,
    originalPrice: 2990000,
    badge: "Best seller",
    description: "Xây workflow tạo nội dung, phân tích insight, viết quảng cáo và tự động hóa báo cáo marketing.",
    duration: "8 tuần",
    level: "Intermediate",
    status: "Đang bán",
    lessons: 36,
    points: 140
  },
  {
    id: "service-business-audit",
    name: "Audit workflow AI cho doanh nghiệp",
    type: "service",
    price: 9900000,
    badge: "Tư vấn",
    description: "Khảo sát quy trình, xác định điểm có thể tự động hóa và đề xuất roadmap triển khai AI an toàn.",
    duration: "10 ngày",
    level: "Business",
    status: "Đang bán",
    lessons: 6,
    points: 60
  },
  {
    id: "service-agent-setup",
    name: "Setup AI Agent chăm sóc khách hàng",
    type: "service",
    price: 15900000,
    badge: "Automation",
    description: "Thiết kế chatbot/agent trả lời khách hàng, lấy dữ liệu FAQ, tạo ticket và báo cáo hiệu suất.",
    duration: "14 ngày",
    level: "Advanced",
    status: "Đang bán",
    lessons: 8,
    points: 80
  },
  {
    id: "account-ai-toolkit",
    name: "Gói tài khoản AI Toolkit",
    type: "account",
    price: 890000,
    badge: "License",
    description: "Gói hỗ trợ thiết lập tài khoản, hướng dẫn sử dụng công cụ AI phổ biến và checklist bảo mật.",
    duration: "30 ngày",
    level: "Starter",
    status: "Đang bán",
    lessons: 4,
    points: 40
  },
  {
    id: "template-prompt-pack",
    name: "Prompt Pack 200 mẫu theo nghề",
    type: "account",
    price: 490000,
    badge: "Digital",
    description: "Bộ prompt cho marketing, sales, HR, giáo viên, chủ shop và freelancer kèm hướng dẫn chỉnh prompt.",
    duration: "Trọn đời",
    level: "All levels",
    status: "Đang bán",
    lessons: 12,
    points: 50
  }
];

const typeLabels = {
  course: "Khóa học",
  service: "Dịch vụ",
  account: "Tài khoản"
};

let state = {
  products: [],
  orders: [],
  cart: [],
  session: null,
  activeFilter: "all",
  activeQrProductId: null
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function readStore(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(value);
}

function hydrateProducts(products) {
  const seedById = Object.fromEntries(seedProducts.map((product) => [product.id, product]));

  return products.map((product) => {
    const seed = seedById[product.id] || {};
    return {
      ...seed,
      ...product,
      lessons: product.lessons || seed.lessons || 8,
      points: product.points || seed.points || 50,
      duration: product.duration || seed.duration || "Linh hoạt",
      level: product.level || seed.level || "All levels",
      status: product.status || seed.status || "Đang bán"
    };
  });
}

function init() {
  state.products = hydrateProducts(readStore(STORE_KEYS.products, seedProducts));
  state.orders = readStore(STORE_KEYS.orders, []);
  state.cart = readStore(STORE_KEYS.cart, []);
  state.session = readStore(STORE_KEYS.session, null);

  if (!localStorage.getItem(STORE_KEYS.products)) {
    writeStore(STORE_KEYS.products, seedProducts);
  } else {
    writeStore(STORE_KEYS.products, state.products);
  }

  bindEvents();
  renderAll();
}

function bindEvents() {
  $$("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => showSection(button.dataset.nav));
  });

  $$(".filter-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeFilter = button.dataset.filter;
      $$(".filter-button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      renderCatalog();
    });
  });

  $("#cartButton").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#checkoutButton").addEventListener("click", openCheckout);
  $("#sidebarCheckout").addEventListener("click", openCheckout);
  $("#loginButton").addEventListener("click", () => openLogin());
  $("#accountLoginCta").addEventListener("click", () => openLogin());
  $("#adminLoginCta").addEventListener("click", () => openLogin("admin"));
  $("#adminLoginButton").addEventListener("click", () => openLogin("admin"));
  $("#qrAddToCart").addEventListener("click", addQrProductToCart);
  $("#modalBackdrop").addEventListener("click", closeModals);

  document.addEventListener("click", (event) => {
    const faqButton = event.target.closest("[data-faq-toggle]");
    if (faqButton) {
      faqButton.closest(".faq-item")?.classList.toggle("open");
      return;
    }

    const addButton = event.target.closest("[data-add-cart]");
    if (addButton) {
      addToCart(addButton.dataset.addCart);
      return;
    }

    const qrButton = event.target.closest("[data-open-qr]");
    if (qrButton) {
      openProductQr(qrButton.dataset.openQr);
    }
  });

  $$(".modal-close").forEach((button) => {
    button.addEventListener("click", () => closeModal(button.dataset.closeModal));
  });

  $("#loginForm").addEventListener("submit", handleLogin);
  $("#checkoutForm").addEventListener("submit", handleCheckout);
  $("#productForm").addEventListener("submit", handleProductSubmit);
  $("#resetProductForm").addEventListener("click", resetProductForm);
}

function showSection(id) {
  $$(".section").forEach((section) => section.classList.toggle("active", section.id === id));
  $$(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.nav === id));
  $$(".sidebar-buy").forEach((link) => link.classList.toggle("active", link.dataset.nav === id));

  if (id === "admin") {
    renderAdmin();
  }

  if (id === "account") {
    renderAccount();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAll() {
  renderCatalog();
  renderCart();
  renderAccount();
  renderAdmin();
  updateSessionUi();
  updateHomeMetrics();
  renderStaticQr();
}

function renderCatalog() {
  const grid = $("#catalogGrid");
  const products = state.activeFilter === "all"
    ? state.products
    : state.products.filter((product) => product.type === state.activeFilter);

  grid.innerHTML = products.map((product) => `
    <article class="product-card">
      <div class="card-top">
        <span class="type-pill">${typeLabels[product.type]}</span>
        <span class="tag">${product.badge || "AI"}</span>
      </div>
      <h3>${escapeHtml(product.name)}</h3>
      <p>${escapeHtml(product.description)}</p>
      <div class="product-meta">
        <span>${escapeHtml(product.duration || "Linh hoạt")}</span>
        <span>${escapeHtml(product.level || "All levels")}</span>
        <span>${escapeHtml(product.status || "Đang bán")}</span>
      </div>
      <div class="price-row">
        <strong>${formatCurrency(product.price)}</strong>
        <div class="card-actions">
          ${product.type === "course" ? `<button class="secondary-button qr-button" data-open-qr="${product.id}">QR</button>` : ""}
          <button class="primary-button" data-add-cart="${product.id}">Thêm vào giỏ</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  $("#cartCount").textContent = String(state.cart.length);
  const cartItems = $("#cartItems");

  if (!state.cart.length) {
    cartItems.innerHTML = `<div class="empty-state">Giỏ hàng đang trống.</div>`;
  } else {
    cartItems.innerHTML = state.cart.map((itemId) => {
      const product = state.products.find((item) => item.id === itemId);
      if (!product) return "";
      return `
        <div class="cart-line">
          <div>
            <strong>${escapeHtml(product.name)}</strong>
            <span>${typeLabels[product.type]} - ${formatCurrency(product.price)}</span>
          </div>
          <button class="danger-button" data-remove-cart="${product.id}">Xóa</button>
        </div>
      `;
    }).join("");
  }

  $("#cartTotal").textContent = formatCurrency(getCartTotal());
  $("#checkoutTotal").textContent = formatCurrency(getCartTotal());
  $("#sidebarCartTotal").textContent = formatCurrency(getCartTotal());
  $("#sidebarCourseCount").textContent = String(state.products.filter((product) => product.type === "course").length);
  $("#sidebarServiceCount").textContent = String(state.products.filter((product) => product.type === "service").length);

  $$("[data-remove-cart]").forEach((button) => {
    button.addEventListener("click", () => removeFromCart(button.dataset.removeCart));
  });
}

function renderAccount() {
  const panel = $("#accountPanel");

  if (!state.session || state.session.role !== "user") {
    panel.innerHTML = `
      <div class="empty-state">
        <div>
          <h3>Chưa đăng nhập học viên</h3>
          <p>Đăng nhập bằng email bất kỳ, sau đó mua thử một khóa học để thấy thư viện sản phẩm đã mua.</p>
        </div>
      </div>
    `;
    return;
  }

  const purchases = state.orders
    .filter((order) => order.email === state.session.email)
    .flatMap((order, orderIndex) => order.items.map((item, itemIndex) => ({
      ...item,
      orderId: order.id,
      method: order.paymentMethod,
      orderIndex,
      itemIndex,
      progress: item.progress ?? (item.type === "course" ? 35 : 100),
      earnedPoints: item.earnedPoints ?? (item.type === "course" ? 30 : item.points || 20),
      maxPoints: item.points || 100
    })));

  if (!purchases.length) {
    panel.innerHTML = `
      <div class="empty-state">
        <div>
          <h3>Xin chào ${escapeHtml(state.session.name)}</h3>
          <p>Tài khoản này chưa có sản phẩm đã mua. Hãy chọn khóa học hoặc dịch vụ trong catalog.</p>
        </div>
      </div>
    `;
    return;
  }

  panel.innerHTML = `
    <div class="section-heading">
      <div>
        <p class="eyebrow">Đã đăng nhập</p>
        <h3>${escapeHtml(state.session.name)}</h3>
      </div>
      <button class="ghost-button" id="logoutUser">Đăng xuất</button>
    </div>
    <div class="purchase-grid">
      ${purchases.map((item) => `
        <article class="purchase-card">
          <span>${typeLabels[item.type]} - ${item.method}</span>
          <strong>${escapeHtml(item.name)}</strong>
          <div class="student-progress" aria-label="Tiến độ học">
            <span style="width: ${Math.min(item.progress, 100)}%"></span>
          </div>
          <div class="student-score">
            <span>${Math.min(item.progress, 100)}% hoàn thành</span>
            <span>${Math.min(item.earnedPoints, item.maxPoints)}/${item.maxPoints} điểm</span>
          </div>
          <small>Mã đơn: ${item.orderId}</small>
          <small>Trạng thái: Đã kích hoạt</small>
          ${item.type === "course" && item.progress < 100 ? `<button class="small-button full-button" data-complete-course="${item.orderId}:${item.itemIndex}">Hoàn thành bài +10 điểm</button>` : ""}
        </article>
      `).join("")}
    </div>
  `;

  $("#logoutUser").addEventListener("click", logout);
  $$("[data-complete-course]").forEach((button) => {
    button.addEventListener("click", () => completeCourseStep(button.dataset.completeCourse));
  });
}

function renderAdmin() {
  const isAdmin = state.session?.role === "admin";
  $("#adminLocked").classList.toggle("hidden", isAdmin);
  $("#adminDashboard").classList.toggle("hidden", !isAdmin);

  if (!isAdmin) {
    return;
  }

  const revenue = state.orders.reduce((sum, order) => sum + order.total, 0);
  const aov = state.orders.length ? revenue / state.orders.length : 0;

  $("#statRevenue").textContent = formatCurrency(revenue);
  $("#statOrders").textContent = String(state.orders.length);
  $("#statProducts").textContent = String(state.products.length);
  $("#statAov").textContent = formatCurrency(aov);

  renderProductTable();
  renderOrderTable();
  renderRevenueChart();
}

function renderProductTable() {
  $("#productTable").innerHTML = state.products.map((product) => `
    <tr>
      <td>${escapeHtml(product.name)}</td>
      <td>${typeLabels[product.type]}</td>
      <td>${formatCurrency(product.price)}</td>
      <td><span class="status-pill">${escapeHtml(product.status || "Đang bán")}</span></td>
      <td>
        <div class="table-actions">
          <button class="small-button" data-edit-product="${product.id}">Sửa</button>
          <button class="danger-button" data-delete-product="${product.id}">Xóa</button>
        </div>
      </td>
    </tr>
  `).join("");

  $$("[data-edit-product]").forEach((button) => {
    button.addEventListener("click", () => editProduct(button.dataset.editProduct));
  });

  $$("[data-delete-product]").forEach((button) => {
    button.addEventListener("click", () => deleteProduct(button.dataset.deleteProduct));
  });
}

function renderOrderTable() {
  const rows = [...state.orders].reverse().map((order) => `
    <tr>
      <td>${order.id}</td>
      <td>${escapeHtml(order.name)}<br><small>${escapeHtml(order.email)}</small></td>
      <td>${order.items.map((item) => escapeHtml(item.name)).join("<br>")}</td>
      <td>${order.paymentMethod}</td>
      <td>${formatCurrency(order.total)}</td>
    </tr>
  `).join("");

  $("#orderTable").innerHTML = rows || `
    <tr>
      <td colspan="5">Chưa có đơn hàng.</td>
    </tr>
  `;
}

function renderRevenueChart() {
  const canvas = $("#revenueChart");
  const context = canvas.getContext("2d");
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = 220;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.scale(ratio, ratio);
  context.clearRect(0, 0, width, height);

  const recentOrders = state.orders.slice(-7);
  const values = recentOrders.length ? recentOrders.map((order) => order.total) : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(...values, 1000000);
  const padding = 28;
  const barGap = 12;
  const barWidth = (width - padding * 2 - barGap * (values.length - 1)) / values.length;

  context.fillStyle = "rgba(255,255,255,0.06)";
  context.fillRect(0, 0, width, height);
  context.strokeStyle = "rgba(255,255,255,0.12)";
  context.lineWidth = 1;

  for (let i = 0; i < 4; i += 1) {
    const y = padding + ((height - padding * 2) / 3) * i;
    context.beginPath();
    context.moveTo(padding, y);
    context.lineTo(width - padding, y);
    context.stroke();
  }

  values.forEach((value, index) => {
    const x = padding + index * (barWidth + barGap);
    const barHeight = Math.max(8, ((height - padding * 2) * value) / max);
    const y = height - padding - barHeight;
    const gradient = context.createLinearGradient(0, y, 0, height - padding);
    gradient.addColorStop(0, "#31d3a2");
    gradient.addColorStop(1, "#f4c542");
    context.fillStyle = gradient;
    roundedRect(context, x, y, barWidth, barHeight, 6);
    context.fill();
  });

  context.fillStyle = "#aab4bd";
  context.font = "12px Inter, Arial";
  context.fillText("Revenue", padding, 18);
}

function updateSessionUi() {
  const loginButton = $("#loginButton");
  if (!state.session) {
    loginButton.textContent = "Đăng nhập";
    return;
  }

  loginButton.textContent = state.session.role === "admin"
    ? "Admin: Đăng xuất"
    : `${state.session.name}: Đăng xuất`;
}

function updateHomeMetrics() {
  const revenue = state.orders.reduce((sum, order) => sum + order.total, 0);
  $("#homeRevenue").textContent = formatCurrency(revenue);
  $("#homeOrders").textContent = String(state.orders.length);
}

function renderStaticQr() {
  const target = $("#ldpMiniQr");
  if (!target) return;

  let canvas = target.querySelector("canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = 126;
    canvas.height = 126;
    target.appendChild(canvas);
  }

  drawDemoQr(canvas, "CAMRANHAI|COURSE|AI-MARKETING|1990000");
}

function openProductQr(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  state.activeQrProductId = productId;
  $("#qrProductName").textContent = product.name;
  $("#qrProductPrice").textContent = formatCurrency(product.price);
  drawDemoQr($("#productQr"), `CAMRANHAI|${product.type}|${product.id}|${product.price}`);
  openModal("qrModal");
}

function addQrProductToCart() {
  if (!state.activeQrProductId) return;
  addToCart(state.activeQrProductId);
  closeModal("qrModal");
}

function drawDemoQr(canvas, payload) {
  const context = canvas.getContext("2d");
  const size = canvas.width;
  const modules = 29;
  const cell = Math.floor(size / modules);
  const offset = Math.floor((size - cell * modules) / 2);
  let seed = hashPayload(payload);

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, size, size);
  context.fillStyle = "#07110d";

  drawFinder(context, offset, offset, cell);
  drawFinder(context, offset + cell * 22, offset, cell);
  drawFinder(context, offset, offset + cell * 22, cell);

  for (let row = 0; row < modules; row += 1) {
    for (let col = 0; col < modules; col += 1) {
      if (isFinderArea(row, col, modules)) continue;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const bit = ((seed >>> 28) ^ row ^ col) & 1;
      const timing = row === 6 || col === 6;
      if (bit || timing) {
        context.fillRect(offset + col * cell, offset + row * cell, cell - 1, cell - 1);
      }
    }
  }

  context.fillStyle = "#31d3a2";
  context.fillRect(offset + cell * 13, offset + cell * 13, cell * 3, cell * 3);
}

function drawFinder(context, x, y, cell) {
  context.fillStyle = "#07110d";
  context.fillRect(x, y, cell * 7, cell * 7);
  context.fillStyle = "#ffffff";
  context.fillRect(x + cell, y + cell, cell * 5, cell * 5);
  context.fillStyle = "#07110d";
  context.fillRect(x + cell * 2, y + cell * 2, cell * 3, cell * 3);
}

function isFinderArea(row, col, modules) {
  const inTopLeft = row < 8 && col < 8;
  const inTopRight = row < 8 && col > modules - 9;
  const inBottomLeft = row > modules - 9 && col < 8;
  return inTopLeft || inTopRight || inBottomLeft;
}

function hashPayload(payload) {
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function addToCart(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  state.cart.push(productId);
  writeStore(STORE_KEYS.cart, state.cart);
  renderCart();
  showToast("Đã thêm vào giỏ hàng.");
}

function removeFromCart(productId) {
  const index = state.cart.indexOf(productId);
  if (index >= 0) {
    state.cart.splice(index, 1);
    writeStore(STORE_KEYS.cart, state.cart);
    renderCart();
  }
}

function getCartTotal() {
  return state.cart.reduce((sum, productId) => {
    const product = state.products.find((item) => item.id === productId);
    return sum + (product?.price || 0);
  }, 0);
}

function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
}

function openLogin(mode = "user") {
  if (state.session && mode !== "admin") {
    logout();
    return;
  }

  if (state.session?.role === "admin" && mode === "admin") {
    logout();
    return;
  }

  $("#loginEmail").value = mode === "admin" ? "admin@camranhai.vn" : state.session?.email || "";
  $("#loginPassword").value = mode === "admin" ? "admin123" : "";
  openModal("loginModal");
}

function openCheckout() {
  if (!state.cart.length) {
    showToast("Vui lòng thêm sản phẩm trước khi thanh toán.");
    return;
  }

  closeCart();
  $("#checkoutEmail").value = state.session?.email || "";
  $("#checkoutName").value = state.session?.name || "";
  $("#checkoutTotal").textContent = formatCurrency(getCartTotal());
  $("#checkoutQrText").textContent = `Tổng ${formatCurrency(getCartTotal())} - quét QR để thanh toán demo.`;
  drawDemoQr($("#checkoutQr"), `CAMRANHAI|CART|${getCartTotal()}|${state.cart.join(",")}`);
  openModal("checkoutModal");
}

function openModal(id) {
  $("#modalBackdrop").classList.remove("hidden");
  $(`#${id}`).classList.remove("hidden");
}

function closeModal(id) {
  $(`#${id}`).classList.add("hidden");
  if ($$(".modal:not(.hidden)").length === 0) {
    $("#modalBackdrop").classList.add("hidden");
  }
}

function closeModals() {
  $$(".modal").forEach((modal) => modal.classList.add("hidden"));
  $("#modalBackdrop").classList.add("hidden");
}

function handleLogin(event) {
  event.preventDefault();
  const email = $("#loginEmail").value.trim().toLowerCase();
  const password = $("#loginPassword").value.trim();

  if (email === "admin@camranhai.vn") {
    if (password !== "admin123") {
      showToast("Sai mật khẩu admin demo.");
      return;
    }

    state.session = {
      role: "admin",
      email,
      name: "Admin"
    };
    writeStore(STORE_KEYS.session, state.session);
    closeModals();
    renderAll();
    showSection("admin");
    showToast("Đã đăng nhập admin.");
    return;
  }

  state.session = {
    role: "user",
    email,
    name: email.split("@")[0]
  };
  writeStore(STORE_KEYS.session, state.session);
  closeModals();
  renderAll();
  showToast("Đã đăng nhập học viên.");
}

function handleCheckout(event) {
  event.preventDefault();

  if (!state.cart.length) {
    showToast("Giỏ hàng đang trống.");
    return;
  }

  const name = $("#checkoutName").value.trim();
  const email = $("#checkoutEmail").value.trim().toLowerCase();
  const paymentMethod = $("#paymentMethod").value;
  const items = state.cart
    .map((productId) => state.products.find((product) => product.id === productId))
    .filter(Boolean)
    .map((product) => ({
      id: product.id,
      name: product.name,
      type: product.type,
      price: product.price,
      lessons: product.lessons || 8,
      points: product.points || 50,
      progress: product.type === "course" ? 0 : 100,
      earnedPoints: product.type === "course" ? 0 : product.points || 50
    }));

  const order = {
    id: `ORD-${Date.now().toString().slice(-8)}`,
    name,
    email,
    paymentMethod,
    items,
    total: items.reduce((sum, item) => sum + item.price, 0),
    createdAt: new Date().toISOString(),
    status: "paid"
  };

  state.orders.push(order);
  state.cart = [];
  state.session = {
    role: "user",
    name,
    email
  };

  writeStore(STORE_KEYS.orders, state.orders);
  writeStore(STORE_KEYS.cart, state.cart);
  writeStore(STORE_KEYS.session, state.session);

  closeModals();
  renderAll();
  showSection("account");
  showToast("Thanh toán demo thành công. Sản phẩm đã được kích hoạt.");
}

function completeCourseStep(token) {
  const [orderId, itemIndexText] = token.split(":");
  const itemIndex = Number(itemIndexText);
  const order = state.orders.find((entry) => entry.id === orderId);
  const item = order?.items[itemIndex];

  if (!item || item.type !== "course") {
    return;
  }

  item.progress = Math.min((item.progress || 0) + 20, 100);
  item.earnedPoints = Math.min((item.earnedPoints || 0) + 10, item.points || 100);

  if (item.progress === 100) {
    item.earnedPoints = item.points || 100;
  }

  writeStore(STORE_KEYS.orders, state.orders);
  renderAll();
  showToast(item.progress === 100 ? "Khóa học đã hoàn thành. Đã cộng đủ điểm." : "Đã cập nhật tiến độ và cộng điểm.");
}

function handleProductSubmit(event) {
  event.preventDefault();

  const existingId = $("#productId").value;
  const product = {
    id: existingId || slugify($("#productName").value),
    name: $("#productName").value.trim(),
    type: $("#productType").value,
    price: Number($("#productPrice").value),
    badge: $("#productBadge").value.trim() || "AI",
    description: $("#productDescription").value.trim(),
    lessons: Number($("#productLessons").value) || 8,
    points: Number($("#productPoints").value) || 50,
    duration: existingId ? state.products.find((item) => item.id === existingId)?.duration || "Linh hoạt" : "Linh hoạt",
    level: existingId ? state.products.find((item) => item.id === existingId)?.level || "All levels" : "All levels",
    status: "Đang bán"
  };

  if (existingId) {
    state.products = state.products.map((item) => item.id === existingId ? product : item);
    showToast("Đã cập nhật sản phẩm.");
  } else {
    const idExists = state.products.some((item) => item.id === product.id);
    product.id = idExists ? `${product.id}-${Date.now().toString().slice(-4)}` : product.id;
    state.products.push(product);
    showToast("Đã thêm sản phẩm mới.");
  }

  writeStore(STORE_KEYS.products, state.products);
  resetProductForm();
  renderAll();
}

function editProduct(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  $("#productId").value = product.id;
  $("#productName").value = product.name;
  $("#productType").value = product.type;
  $("#productPrice").value = product.price;
  $("#productBadge").value = product.badge || "";
  $("#productLessons").value = product.lessons || "";
  $("#productPoints").value = product.points || "";
  $("#productDescription").value = product.description;
  $("#productName").focus();
}

function deleteProduct(productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) return;

  const confirmed = window.confirm(`Xóa sản phẩm "${product.name}"?`);
  if (!confirmed) return;

  state.products = state.products.filter((item) => item.id !== productId);
  state.cart = state.cart.filter((itemId) => itemId !== productId);
  writeStore(STORE_KEYS.products, state.products);
  writeStore(STORE_KEYS.cart, state.cart);
  renderAll();
  showToast("Đã xóa sản phẩm.");
}

function resetProductForm() {
  $("#productForm").reset();
  $("#productId").value = "";
}

function logout() {
  state.session = null;
  writeStore(STORE_KEYS.session, null);
  renderAll();
  showToast("Đã đăng xuất.");
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    || `product-${Date.now()}`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function roundedRect(context, x, y, width, height, radius) {
  const size = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + size, y);
  context.arcTo(x + width, y, x + width, y + height, size);
  context.arcTo(x + width, y + height, x, y + height, size);
  context.arcTo(x, y + height, x, y, size);
  context.arcTo(x, y, x + width, y, size);
  context.closePath();
}

window.addEventListener("resize", () => {
  if (state.session?.role === "admin") {
    renderRevenueChart();
  }
});

init();
