/**
 * orders.js - Displays the logged-in user's order history with color-coded status badges.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("orders");

  if (!requireAuth()) return;

  const ordersList = document.getElementById("ordersList");
  const spinner = document.getElementById("loadingSpinner");
  const refreshBtn = document.getElementById("refreshOrdersBtn");

  const STATUS_BADGES = {
    Placed: "bg-primary",
    Preparing: "bg-warning text-dark",
    "Out for Delivery": "bg-info text-dark",
    Delivered: "bg-success",
    Cancelled: "bg-danger",
  };

  async function fetchOrders() {
    spinner.classList.remove("d-none");
    ordersList.innerHTML = "";

    try {
      const orders = await apiRequest("/orders");
      renderOrders(orders);
    } catch (error) {
      ordersList.innerHTML = `
        <div class="col-12">
          <div class="alert alert-danger">${escapeHtml(error.message)}</div>
        </div>
      `;
    } finally {
      spinner.classList.add("d-none");
    }
  }

  function renderOrders(orders) {
    if (orders.length === 0) {
      ordersList.innerHTML = `
        <div class="col-12">
          <div class="card border-0 shadow-sm rounded-4 p-5 text-center">
            <i class="bi bi-bag display-3 text-muted mb-3"></i>
            <h2 class="h4 fw-bold">No orders yet</h2>
            <p class="text-muted mb-4">Once you place an order, it will appear here.</p>
            <div>
              <a href="index.html" class="btn btn-primary-custom px-4">Order Food Now</a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    ordersList.innerHTML = orders
      .map((order) => {
        const badgeClass = STATUS_BADGES[order.status] || "bg-secondary";
        const restaurantName = order.restaurantId?.name || "Restaurant";
        const placedDate = new Date(order.createdAt).toLocaleString();
        const addr = order.deliveryAddress || {};

        return `
          <div class="col-12">
            <div class="card border-0 shadow-sm rounded-4 p-4">
              <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 border-bottom pb-3 mb-3">
                <div>
                  <h2 class="h5 fw-bold mb-1">${escapeHtml(restaurantName)}</h2>
                  <div class="small text-muted">
                    Order ID: <span class="fw-semibold">${escapeHtml(order._id)}</span>
                    &bull; ${escapeHtml(placedDate)}
                  </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="badge bg-light text-dark border">${escapeHtml(order.paymentMethod || "COD")}</span>
                  <span class="badge ${badgeClass} px-3 py-2">${escapeHtml(order.status)}</span>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-md-7">
                  <h3 class="h6 fw-semibold text-muted mb-2">Items Ordered</h3>
                  <ul class="list-unstyled mb-0">
                    ${order.items
                      .map(
                        (item) => `
                      <li class="d-flex justify-content-between py-1 border-bottom border-light">
                        <span>${escapeHtml(item.name)} &times; ${item.quantity}</span>
                        <span class="fw-medium">${formatCurrency(item.price * item.quantity)}</span>
                      </li>
                    `
                      )
                      .join("")}
                  </ul>
                </div>

                <div class="col-md-5">
                  <h3 class="h6 fw-semibold text-muted mb-2">Delivery Address</h3>
                  <p class="small mb-2">
                    ${escapeHtml(addr.street)}, ${escapeHtml(addr.city)} - ${escapeHtml(addr.pincode)}<br />
                    Phone: ${escapeHtml(addr.phone)}
                  </p>
                  <div class="fs-5 fw-bold text-primary-custom">
                    Total Paid: ${formatCurrency(order.totalAmount)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  refreshBtn.addEventListener("click", fetchOrders);
  fetchOrders();
});
