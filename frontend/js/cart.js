/**
 * cart.js - Renders cart items from localStorage, handles quantity +/-/remove,
 * calculates subtotal, delivery fee, and total, and links to checkout.html.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("cart");

  const cartContent = document.getElementById("cartContent");

  function renderCart() {
    const cart = getCart();

    if (cart.items.length === 0) {
      cartContent.innerHTML = `
        <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
          <i class="bi bi-cart-x display-3 text-muted mb-3"></i>
          <h2 class="h4 fw-bold">Your cart is empty</h2>
          <p class="text-muted mb-4">Add delicious dishes from a restaurant to get started.</p>
          <div>
            <a href="index.html" class="btn btn-primary-custom px-4">Browse Restaurants</a>
          </div>
        </div>
      `;
      return;
    }

    const subtotal = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const total = subtotal + DELIVERY_FEE;

    cartContent.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm rounded-4 p-4">
            <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3 flex-wrap gap-2">
              <div>
                <span class="text-muted small">Ordering from</span>
                <h2 class="h5 fw-bold mb-0">${escapeHtml(cart.restaurantName)}</h2>
              </div>
              <button id="clearCartBtn" class="btn btn-outline-danger btn-sm">
                <i class="bi bi-trash me-1"></i>Clear Cart
              </button>
            </div>

            <div class="vstack gap-3">
              ${cart.items
                .map(
                  (item) => `
                <div class="d-flex align-items-center justify-content-between gap-3 border-bottom pb-3 flex-wrap">
                  <div class="d-flex align-items-center gap-3">
                    <img
                      src="${escapeHtml(item.image)}"
                      alt="${escapeHtml(item.name)}"
                      class="rounded-3"
                      style="width: 64px; height: 64px; object-fit: cover;"
                    />
                    <div>
                      <div class="d-flex align-items-center gap-2">
                        <span class="diet-dot ${item.isVeg ? "veg" : "non-veg"}"></span>
                        <h3 class="h6 fw-bold mb-0">${escapeHtml(item.name)}</h3>
                      </div>
                      <div class="text-muted small">${formatCurrency(item.price)} each</div>
                    </div>
                  </div>

                  <div class="d-flex align-items-center gap-3">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-secondary qty-btn" data-id="${item.menuItemId}" data-delta="-1">-</button>
                      <span class="btn btn-light fw-bold px-3 disabled text-dark">${item.quantity}</span>
                      <button class="btn btn-outline-secondary qty-btn" data-id="${item.menuItemId}" data-delta="1">+</button>
                    </div>

                    <div class="fw-bold text-end" style="min-width: 65px;">
                      ${formatCurrency(item.price * item.quantity)}
                    </div>

                    <button class="btn btn-sm btn-link text-danger p-0 remove-btn" data-id="${item.menuItemId}" title="Remove item">
                      <i class="bi bi-x-circle fs-5"></i>
                    </button>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        </div>

        <div class="col-lg-4">
          <div class="card border-0 shadow-sm rounded-4 p-4">
            <h2 class="h5 fw-bold mb-3">Bill Summary</h2>
            <div class="d-flex justify-content-between mb-2">
              <span class="text-muted">Item Subtotal</span>
              <span>${formatCurrency(subtotal)}</span>
            </div>
            <div class="d-flex justify-content-between mb-3">
              <span class="text-muted">Delivery Fee</span>
              <span>${formatCurrency(DELIVERY_FEE)}</span>
            </div>
            <hr />
            <div class="d-flex justify-content-between fw-bold fs-5 mb-4">
              <span>Total</span>
              <span class="text-primary-custom">${formatCurrency(total)}</span>
            </div>

            <a href="checkout.html" class="btn btn-primary-custom btn-lg w-100 fw-semibold">
              Proceed to Checkout <i class="bi bi-arrow-right ms-1"></i>
            </a>
          </div>
        </div>
      </div>
    `;

    document.getElementById("clearCartBtn").addEventListener("click", () => {
      clearCart();
      showToast("Cart cleared", "info");
      renderCart();
    });

    cartContent.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateQuantity(btn.dataset.id, Number(btn.dataset.delta));
      });
    });

    cartContent.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeItem(btn.dataset.id);
      });
    });
  }

  function updateQuantity(itemId, delta) {
    const cart = getCart();
    const index = cart.items.findIndex((i) => i.menuItemId === itemId);
    if (index === -1) return;

    cart.items[index].quantity += delta;
    if (cart.items[index].quantity <= 0) {
      cart.items.splice(index, 1);
    }

    if (cart.items.length === 0) {
      clearCart();
    } else {
      saveCart(cart);
    }
    renderCart();
  }

  function removeItem(itemId) {
    const cart = getCart();
    cart.items = cart.items.filter((i) => i.menuItemId !== itemId);

    if (cart.items.length === 0) {
      clearCart();
    } else {
      saveCart(cart);
    }
    showToast("Item removed from cart", "info");
    renderCart();
  }

  renderCart();
});
