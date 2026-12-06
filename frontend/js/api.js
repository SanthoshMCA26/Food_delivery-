/**
 * api.js - Shared API wrapper, Auth helpers, Cart storage, Navbar renderer, and UI utilities.
 * Loaded on every HTML page before the page-specific JS file.
 */

// If opened via file:// or a separate local static server (e.g., VS Code Live Server on port 5500/5501),
// point API calls to Express on port 5000. When served directly by Express or Render, use "/api".
const isLocalSeparateServer =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
    window.location.port !== "" &&
    window.location.port !== "5000");

const API_BASE = (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
  ? "http://localhost:5000/api"
  : "https://quickbite-api-9ub2.onrender.com/api";

const DELIVERY_FEE = 40;
const CART_STORAGE_KEY = "quickbite_cart";
const TOKEN_STORAGE_KEY = "quickbite_token";
const USER_STORAGE_KEY = "quickbite_user";

// ==================== Auth Storage Helpers ====================

function getToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

function getUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setAuth(token, user) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

function isLoggedIn() {
  return Boolean(getToken() && getUser());
}

function isAdmin() {
  const user = getUser();
  return Boolean(user && user.role === "admin");
}

function logout() {
  clearAuth();
  window.location.href = "index.html";
}

// Route guards for protected pages
function requireAuth() {
  if (!isLoggedIn()) {
    const current = window.location.pathname.split("/").pop() || "index.html";
    window.location.href = `login.html?redirect=${encodeURIComponent(current)}`;
    return false;
  }
  return true;
}

function requireAdmin() {
  if (!isLoggedIn()) {
    window.location.href = "login.html?redirect=admin.html";
    return false;
  }
  if (!isAdmin()) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

// ==================== Reusable Fetch Wrapper ====================

/**
 * Wrapper around fetch() that automatically attaches the JWT Authorization header,
 * sends JSON payloads, and throws readable Error messages on non-2xx responses.
 */
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (networkError) {
    throw new Error(
      "Cannot connect to the backend server. Please make sure the Node.js server is running on http://localhost:5000."
    );
  }

  // Safely parse JSON response
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    // If token expired or invalid on a protected call, clear stale auth
    if (response.status === 401 && token && !endpoint.startsWith("/auth/")) {
      clearAuth();
    }
    throw new Error((data && data.message) || `Request failed (${response.status})`);
  }

  return data;
}

// ==================== Cart Storage Helpers ====================

/**
 * Cart structure in localStorage:
 * {
 *   restaurantId: string | null,
 *   restaurantName: string,
 *   items: [{ menuItemId, name, price, image, isVeg, quantity }]
 * }
 */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return { restaurantId: null, restaurantName: "", items: [] };
    const parsed = JSON.parse(raw);
    return {
      restaurantId: parsed.restaurantId || null,
      restaurantName: parsed.restaurantName || "",
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { restaurantId: null, restaurantName: "", items: [] };
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateNavbarCartBadge();
}

function clearCart() {
  localStorage.removeItem(CART_STORAGE_KEY);
  updateNavbarCartBadge();
}

function getCartCount() {
  const cart = getCart();
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

// ==================== UI & Formatting Helpers ====================

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toFixed(0)}`;
}

// Escape user/database strings before inserting into HTML templates to prevent XSS
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const bgClass =
    type === "danger"
      ? "text-bg-danger"
      : type === "warning"
      ? "text-bg-warning"
      : type === "info"
      ? "text-bg-info"
      : "text-bg-success";

  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center ${bgClass} border-0`;
  toastEl.setAttribute("role", "alert");
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body fw-medium">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;

  container.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
  toast.show();

  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

// ==================== Dynamic Navbar Renderer ====================

function updateNavbarCartBadge() {
  const badge = document.getElementById("navCartBadge");
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.classList.toggle("d-none", count === 0);
}

function renderNavbar(activePage = "") {
  const container = document.getElementById("navbarContainer");
  if (!container) return;

  const user = getUser();
  const loggedIn = isLoggedIn();
  const admin = isAdmin();
  const cartCount = getCartCount();

  container.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
      <div class="container">
        <a class="navbar-brand fw-bold fs-4 text-primary-custom" href="index.html">
          <i class="bi bi-bag-heart-fill me-1"></i>QuickBite
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNavbar">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <a class="nav-link ${activePage === "home" ? "active fw-semibold text-primary-custom" : ""}" href="index.html">
                Restaurants
              </a>
            </li>
            ${
              loggedIn
                ? `
              <li class="nav-item">
                <a class="nav-link ${activePage === "orders" ? "active fw-semibold text-primary-custom" : ""}" href="orders.html">
                  My Orders
                </a>
              </li>`
                : ""
            }
            ${
              admin
                ? `
              <li class="nav-item">
                <a class="nav-link ${activePage === "admin" ? "active fw-semibold text-primary-custom" : ""}" href="admin.html">
                  <i class="bi bi-shield-lock me-1"></i>Admin Panel
                </a>
              </li>`
                : ""
            }
          </ul>

          <div class="d-flex align-items-center gap-2 flex-wrap">
            <a href="cart.html" class="btn btn-outline-dark position-relative">
              <i class="bi bi-cart3 me-1"></i>Cart
              <span
                id="navCartBadge"
                class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger ${
                  cartCount === 0 ? "d-none" : ""
                }"
              >
                ${cartCount}
              </span>
            </a>

            ${
              loggedIn
                ? `
              <span class="text-muted small px-2 d-none d-md-inline">
                Hi, <strong>${escapeHtml(user.name)}</strong>
              </span>
              <button id="logoutBtn" class="btn btn-outline-danger btn-sm">
                <i class="bi bi-box-arrow-right me-1"></i>Logout
              </button>`
                : `
              <a href="login.html" class="btn btn-outline-secondary btn-sm">Log In</a>
              <a href="register.html" class="btn btn-primary-custom btn-sm">Sign Up</a>`
            }
          </div>
        </div>
      </div>
    </nav>
  `;

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
}
