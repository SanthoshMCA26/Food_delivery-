/**
 * admin.js - Admin Dashboard for managing Restaurants, Menu Items, and Orders.
 * Redirects non-admin users away immediately.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("admin");

  if (!requireAdmin()) return;

  const ORDER_STATUSES = [
    "Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  // State
  let restaurants = [];
  let currentMenuItems = [];

  // DOM References
  const restaurantsTableBody = document.getElementById("adminRestaurantsTableBody");
  const restaurantSelect = document.getElementById("adminRestaurantSelect");
  const menuTableBody = document.getElementById("adminMenuTableBody");
  const ordersTableBody = document.getElementById("adminOrdersTableBody");

  const restaurantModal = new bootstrap.Modal(document.getElementById("restaurantModal"));
  const menuModal = new bootstrap.Modal(document.getElementById("menuModal"));

  const restaurantForm = document.getElementById("restaurantForm");
  const menuForm = document.getElementById("menuForm");

  // ==================== 1. Manage Restaurants ====================

  async function loadRestaurants() {
    try {
      restaurants = await apiRequest("/restaurants");
      renderRestaurantsTable();
      populateRestaurantDropdown();
    } catch (error) {
      showToast(error.message, "danger");
    }
  }

  function renderRestaurantsTable() {
    if (restaurants.length === 0) {
      restaurantsTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No restaurants found.</td></tr>`;
      return;
    }

    restaurantsTableBody.innerHTML = restaurants
      .map(
        (r) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(r.name)}</td>
        <td>${escapeHtml(r.cuisine)}</td>
        <td><span class="badge bg-success">${Number(r.rating).toFixed(1)} ★</span></td>
        <td>${r.isVeg ? '<span class="badge bg-success-subtle text-success">Pure Veg</span>' : '<span class="badge bg-light text-dark border">Mixed</span>'}</td>
        <td>${r.isOpen ? '<span class="badge bg-success">Open</span>' : '<span class="badge bg-danger">Closed</span>'}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1 edit-rest-btn" data-id="${r._id}">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger delete-rest-btn" data-id="${r._id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `
      )
      .join("");

    restaurantsTableBody.querySelectorAll(".edit-rest-btn").forEach((btn) => {
      btn.addEventListener("click", () => openEditRestaurantModal(btn.dataset.id));
    });

    restaurantsTableBody.querySelectorAll(".delete-rest-btn").forEach((btn) => {
      btn.addEventListener("click", () => deleteRestaurant(btn.dataset.id));
    });
  }

  document.getElementById("openAddRestaurantBtn").addEventListener("click", () => {
    document.getElementById("restaurantModalTitle").textContent = "Add Restaurant";
    restaurantForm.reset();
    document.getElementById("restId").value = "";
    document.getElementById("restRating").value = "4.2";
    document.getElementById("restIsOpen").checked = true;
    restaurantModal.show();
  });

  function openEditRestaurantModal(id) {
    const r = restaurants.find((item) => item._id === id);
    if (!r) return;

    document.getElementById("restaurantModalTitle").textContent = "Edit Restaurant";
    document.getElementById("restId").value = r._id;
    document.getElementById("restName").value = r.name;
    document.getElementById("restCuisine").value = r.cuisine;
    document.getElementById("restRating").value = r.rating;
    document.getElementById("restAddress").value = r.address;
    document.getElementById("restImage").value = r.image || "";
    document.getElementById("restIsVeg").checked = Boolean(r.isVeg);
    document.getElementById("restIsOpen").checked = Boolean(r.isOpen);
    restaurantModal.show();
  }

  restaurantForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("restId").value;

    const payload = {
      name: document.getElementById("restName").value.trim(),
      cuisine: document.getElementById("restCuisine").value.trim(),
      rating: Number(document.getElementById("restRating").value),
      address: document.getElementById("restAddress").value.trim(),
      image: document.getElementById("restImage").value.trim() || undefined,
      isVeg: document.getElementById("restIsVeg").checked,
      isOpen: document.getElementById("restIsOpen").checked,
    };

    try {
      if (id) {
        await apiRequest(`/restaurants/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Restaurant updated");
      } else {
        await apiRequest("/restaurants", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Restaurant added");
      }
      restaurantModal.hide();
      await loadRestaurants();
    } catch (error) {
      showToast(error.message, "danger");
    }
  });

  async function deleteRestaurant(id) {
    if (!confirm("Delete this restaurant and all of its menu items?")) return;
    try {
      await apiRequest(`/restaurants/${id}`, { method: "DELETE" });
      showToast("Restaurant deleted", "info");
      await loadRestaurants();
    } catch (error) {
      showToast(error.message, "danger");
    }
  }

  // ==================== 2. Manage Menu Items ====================

  function populateRestaurantDropdown() {
    const previousSelection = restaurantSelect.value;
    restaurantSelect.innerHTML = restaurants
      .map((r) => `<option value="${r._id}">${escapeHtml(r.name)}</option>`)
      .join("");

    if (restaurants.length === 0) {
      menuTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">Add a restaurant first.</td></tr>`;
      return;
    }

    if (previousSelection && restaurants.some((r) => r._id === previousSelection)) {
      restaurantSelect.value = previousSelection;
    }
    loadMenuForSelectedRestaurant();
  }

  async function loadMenuForSelectedRestaurant() {
    const restaurantId = restaurantSelect.value;
    if (!restaurantId) return;

    try {
      currentMenuItems = await apiRequest(`/menu/${restaurantId}`);
      renderMenuTable();
    } catch (error) {
      showToast(error.message, "danger");
    }
  }

  function renderMenuTable() {
    if (currentMenuItems.length === 0) {
      menuTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No menu items for this restaurant yet.</td></tr>`;
      return;
    }

    menuTableBody.innerHTML = currentMenuItems
      .map(
        (item) => `
      <tr>
        <td class="fw-semibold">${escapeHtml(item.name)}</td>
        <td>${escapeHtml(item.category)}</td>
        <td>${formatCurrency(item.price)}</td>
        <td>${item.isVeg ? '<span class="badge bg-success-subtle text-success">Veg</span>' : '<span class="badge bg-danger-subtle text-danger">Non-Veg</span>'}</td>
        <td>${item.isAvailable ? '<span class="badge bg-success">Yes</span>' : '<span class="badge bg-secondary">No</span>'}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1 edit-menu-btn" data-id="${item._id}">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger delete-menu-btn" data-id="${item._id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `
      )
      .join("");

    menuTableBody.querySelectorAll(".edit-menu-btn").forEach((btn) => {
      btn.addEventListener("click", () => openEditMenuModal(btn.dataset.id));
    });

    menuTableBody.querySelectorAll(".delete-menu-btn").forEach((btn) => {
      btn.addEventListener("click", () => deleteMenuItem(btn.dataset.id));
    });
  }

  restaurantSelect.addEventListener("change", loadMenuForSelectedRestaurant);

  document.getElementById("openAddMenuBtn").addEventListener("click", () => {
    if (!restaurantSelect.value) {
      showToast("Please select a restaurant first.", "warning");
      return;
    }
    document.getElementById("menuModalTitle").textContent = "Add Menu Item";
    menuForm.reset();
    document.getElementById("menuItemId").value = "";
    document.getElementById("menuIsVeg").checked = true;
    document.getElementById("menuIsAvailable").checked = true;
    menuModal.show();
  });

  function openEditMenuModal(id) {
    const item = currentMenuItems.find((m) => m._id === id);
    if (!item) return;

    document.getElementById("menuModalTitle").textContent = "Edit Menu Item";
    document.getElementById("menuItemId").value = item._id;
    document.getElementById("menuName").value = item.name;
    document.getElementById("menuCategory").value = item.category;
    document.getElementById("menuPrice").value = item.price;
    document.getElementById("menuDescription").value = item.description || "";
    document.getElementById("menuImage").value = item.image || "";
    document.getElementById("menuIsVeg").checked = Boolean(item.isVeg);
    document.getElementById("menuIsAvailable").checked = Boolean(item.isAvailable);
    menuModal.show();
  }

  menuForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("menuItemId").value;

    const payload = {
      restaurantId: restaurantSelect.value,
      name: document.getElementById("menuName").value.trim(),
      category: document.getElementById("menuCategory").value.trim(),
      price: Number(document.getElementById("menuPrice").value),
      description: document.getElementById("menuDescription").value.trim(),
      image: document.getElementById("menuImage").value.trim() || undefined,
      isVeg: document.getElementById("menuIsVeg").checked,
      isAvailable: document.getElementById("menuIsAvailable").checked,
    };

    try {
      if (id) {
        await apiRequest(`/menu/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Menu item updated");
      } else {
        await apiRequest("/menu", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Menu item added");
      }
      menuModal.hide();
      await loadMenuForSelectedRestaurant();
    } catch (error) {
      showToast(error.message, "danger");
    }
  });

  async function deleteMenuItem(id) {
    if (!confirm("Delete this menu item?")) return;
    try {
      await apiRequest(`/menu/${id}`, { method: "DELETE" });
      showToast("Menu item deleted", "info");
      await loadMenuForSelectedRestaurant();
    } catch (error) {
      showToast(error.message, "danger");
    }
  }

  // ==================== 3. Manage Orders ====================

  async function loadAllOrders() {
    try {
      const orders = await apiRequest("/orders");
      renderOrdersTable(orders);
    } catch (error) {
      showToast(error.message, "danger");
    }
  }

  function renderOrdersTable(orders) {
    if (orders.length === 0) {
      ordersTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No orders placed yet.</td></tr>`;
      return;
    }

    ordersTableBody.innerHTML = orders
      .map((order) => {
        const customerName = order.userId?.name || "Customer";
        const customerEmail = order.userId?.email || "";
        const restName = order.restaurantId?.name || "Restaurant";
        const itemsSummary = order.items
          .map((i) => `${escapeHtml(i.name)} ×${i.quantity}`)
          .join(", ");

        return `
          <tr>
            <td class="small text-muted">${escapeHtml(order._id.slice(-8))}</td>
            <td>
              <div class="fw-semibold">${escapeHtml(customerName)}</div>
              <div class="small text-muted">${escapeHtml(customerEmail)}</div>
            </td>
            <td>
              <div class="fw-semibold">${escapeHtml(restName)}</div>
              <div class="small text-muted">${itemsSummary}</div>
            </td>
            <td class="fw-bold">${formatCurrency(order.totalAmount)}</td>
            <td class="small text-muted">${new Date(order.createdAt).toLocaleDateString()}</td>
            <td>
              <select class="form-select form-select-sm order-status-select" data-id="${order._id}" style="min-width: 155px;">
                ${ORDER_STATUSES.map(
                  (s) =>
                    `<option value="${s}" ${order.status === s ? "selected" : ""}>${s}</option>`
                ).join("")}
              </select>
            </td>
          </tr>
        `;
      })
      .join("");

    ordersTableBody.querySelectorAll(".order-status-select").forEach((select) => {
      select.addEventListener("change", async () => {
        try {
          await apiRequest(`/orders/${select.dataset.id}/status`, {
            method: "PUT",
            body: JSON.stringify({ status: select.value }),
          });
          showToast(`Order status updated to "${select.value}"`);
        } catch (error) {
          showToast(error.message, "danger");
          loadAllOrders();
        }
      });
    });
  }

  document.getElementById("refreshAdminOrdersBtn").addEventListener("click", loadAllOrders);

  // Initial load for all admin sections
  loadRestaurants();
  loadAllOrders();
});
