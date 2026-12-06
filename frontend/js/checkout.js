/**
 * checkout.js - Handles delivery address validation, order summary, and COD order placement.
 * Redirects unauthenticated users to login.html.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("cart");

  if (!requireAuth()) return;

  const cart = getCart();
  const checkoutContainer = document.getElementById("checkoutContainer");
  const summaryCard = document.getElementById("orderSummaryCard");
  const checkoutForm = document.getElementById("checkoutForm");
  const placeOrderBtn = document.getElementById("placeOrderBtn");
  const successCard = document.getElementById("orderSuccessCard");
  const placedOrderIdEl = document.getElementById("placedOrderId");

  if (cart.items.length === 0) {
    checkoutContainer.innerHTML = `
      <div class="col-12">
        <div class="alert alert-warning">
          Your cart is empty. <a href="index.html" class="alert-link">Browse restaurants</a> to add items first.
        </div>
      </div>
    `;
    return;
  }

  // Pre-fill user phone if stored
  const user = getUser();
  if (user && user.phone) {
    document.getElementById("phone").value = user.phone;
  }

  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const total = subtotal + DELIVERY_FEE;

  summaryCard.innerHTML = `
    <h2 class="h5 fw-bold mb-1">Order Summary</h2>
    <p class="text-muted small mb-3">From <strong>${escapeHtml(cart.restaurantName)}</strong></p>

    <ul class="list-group list-group-flush mb-3">
      ${cart.items
        .map(
          (item) => `
        <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
          <div>
            <span class="fw-medium">${escapeHtml(item.name)}</span>
            <span class="text-muted small"> &times; ${item.quantity}</span>
          </div>
          <span>${formatCurrency(item.price * item.quantity)}</span>
        </li>
      `
        )
        .join("")}
    </ul>

    <div class="d-flex justify-content-between mb-2">
      <span class="text-muted">Subtotal</span>
      <span>${formatCurrency(subtotal)}</span>
    </div>
    <div class="d-flex justify-content-between mb-3">
      <span class="text-muted">Delivery Fee</span>
      <span>${formatCurrency(DELIVERY_FEE)}</span>
    </div>
    <hr />
    <div class="d-flex justify-content-between fw-bold fs-5">
      <span>Grand Total (COD)</span>
      <span class="text-primary-custom">${formatCurrency(total)}</span>
    </div>
  `;

  checkoutForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const street = document.getElementById("street").value.trim();
    const city = document.getElementById("city").value.trim();
    const pincode = document.getElementById("pincode").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!street || !city || !pincode || !phone) {
      showToast("Please fill in all delivery address fields.", "warning");
      return;
    }

    try {
      placeOrderBtn.disabled = true;
      placeOrderBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Placing Order...`;

      const order = await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          restaurantId: cart.restaurantId,
          items: cart.items.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
          })),
          deliveryAddress: { street, city, pincode, phone },
        }),
      });

      clearCart();
      checkoutContainer.classList.add("d-none");
      placedOrderIdEl.textContent = order._id;
      successCard.classList.remove("d-none");
      showToast("Order placed successfully!");
    } catch (error) {
      showToast(error.message, "danger");
      placeOrderBtn.disabled = false;
      placeOrderBtn.textContent = "Place Order";
    }
  });
});
