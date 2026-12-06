/**
 * menu.js - Displays restaurant details, menu items grouped by category,
 * quantity controls, and enforces the single-restaurant cart rule.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("home");

  const params = new URLSearchParams(window.location.search);
  const restaurantId = params.get("id");

  const spinner = document.getElementById("loadingSpinner");
  const headerEl = document.getElementById("restaurantHeader");
  const menuEl = document.getElementById("menuContainer");

  const replaceModalEl = document.getElementById("replaceCartModal");
  const replaceModal = new bootstrap.Modal(replaceModalEl);
  const replaceMsg = document.getElementById("replaceCartMessage");
  const confirmReplaceBtn = document.getElementById("confirmReplaceCartBtn");

  let currentRestaurant = null;
  let menuItems = [];
  let pendingAddItem = null;

  if (!restaurantId) {
    spinner.classList.add("d-none");
    menuEl.innerHTML = `<div class="alert alert-warning">No restaurant selected. <a href="index.html">Go back</a>.</div>`;
    return;
  }

  async function loadPage() {
    try {
      const [restaurant, items] = await Promise.all([
        apiRequest(`/restaurants/${encodeURIComponent(restaurantId)}`),
        apiRequest(`/menu/${encodeURIComponent(restaurantId)}`),
      ]);

      currentRestaurant = restaurant;
      menuItems = items;

      renderRestaurantHeader(restaurant);
      renderMenuItems();
    } catch (error) {
      menuEl.innerHTML = `<div class="alert alert-danger">${escapeHtml(error.message)}</div>`;
    } finally {
      spinner.classList.add("d-none");
    }
  }

  function renderRestaurantHeader(r) {
    headerEl.classList.remove("d-none");
    headerEl.innerHTML = `
      <div class="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div class="row g-0 align-items-center">
          <div class="col-md-4">
            <img src="${escapeHtml(r.image)}" alt="${escapeHtml(r.name)}" class="restaurant-banner-img" />
          </div>
          <div class="col-md-8 p-4">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span class="badge bg-primary-custom text-white" style="background-color: var(--primary);">
                ${escapeHtml(r.cuisine)}
              </span>
              <span class="badge bg-success">
                <i class="bi bi-star-fill me-1"></i>${Number(r.rating).toFixed(1)}
              </span>
              ${
                r.isVeg
                  ? `<span class="badge bg-success-subtle text-success border">Pure Veg</span>`
                  : ""
              }
              ${
                !r.isOpen
                  ? `<span class="badge bg-danger">Currently Closed</span>`
                  : `<span class="badge bg-light text-success border">Open Now</span>`
              }
            </div>
            <h1 class="h2 fw-bold mb-2">${escapeHtml(r.name)}</h1>
            <p class="text-muted mb-0">
              <i class="bi bi-geo-alt-fill text-primary-custom me-1"></i>${escapeHtml(r.address)}
            </p>
          </div>
        </div>
      </div>
    `;
  }

  function getItemQuantityInCart(itemId) {
    const cart = getCart();
    if (cart.restaurantId !== restaurantId) return 0;
    const found = cart.items.find((i) => i.menuItemId === itemId);
    return found ? found.quantity : 0;
  }

  function addItemToCart(item) {
    if (!currentRestaurant.isOpen) {
      showToast("This restaurant is currently closed.", "warning");
      return;
    }

    const cart = getCart();

    // Enforce single-restaurant cart rule
    if (
      cart.items.length > 0 &&
      cart.restaurantId &&
      cart.restaurantId !== currentRestaurant._id
    ) {
      pendingAddItem = item;
      replaceMsg.textContent = `Your cart currently has items from "${cart.restaurantName}". Clear it and start a new cart from "${currentRestaurant.name}"?`;
      replaceModal.show();
      return;
    }

    const nextCart = {
      restaurantId: currentRestaurant._id,
      restaurantName: currentRestaurant.name,
      items: [...cart.items],
    };

    const existing = nextCart.items.find((i) => i.menuItemId === item._id);
    if (existing) {
      existing.quantity += 1;
    } else {
      nextCart.items.push({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        image: item.image,
        isVeg: item.isVeg,
        quantity: 1,
      });
    }

    saveCart(nextCart);
    showToast(`Added "${item.name}" to cart`);
    renderMenuItems();
  }

  function updateCartQuantity(itemId, delta) {
    const cart = getCart();
    if (cart.restaurantId !== restaurantId) return;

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

    renderMenuItems();
  }

  confirmReplaceBtn.addEventListener("click", () => {
    if (!pendingAddItem || !currentRestaurant) return;
    const item = pendingAddItem;
    pendingAddItem = null;
    clearCart();
    replaceModal.hide();
    addItemToCart(item);
  });

  function renderMenuItems() {
    if (menuItems.length === 0) {
      menuEl.innerHTML = `<div class="alert alert-info">No menu items available for this restaurant yet.</div>`;
      return;
    }

    // Group items by category
    const grouped = menuItems.reduce((acc, item) => {
      const cat = item.category || "Other";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    }, {});

    menuEl.innerHTML = Object.entries(grouped)
      .map(
        ([category, items]) => `
        <section class="mb-5">
          <h2 class="h4 fw-bold border-bottom pb-2 mb-3">${escapeHtml(category)}</h2>
          <div class="row g-3">
            ${items
              .map((item) => {
                const qty = getItemQuantityInCart(item._id);
                const controlsHtml = !item.isAvailable
                  ? `<span class="badge bg-secondary">Unavailable</span>`
                  : qty > 0
                  ? `
                    <div class="btn-group btn-group-sm" role="group">
                      <button class="btn btn-outline-danger qty-btn" data-id="${item._id}" data-delta="-1">-</button>
                      <span class="btn btn-light fw-bold px-3 disabled text-dark">${qty}</span>
                      <button class="btn btn-outline-success qty-btn" data-id="${item._id}" data-delta="1">+</button>
                    </div>
                  `
                  : `
                    <button class="btn btn-primary-custom btn-sm px-3 add-btn" data-id="${item._id}">
                      <i class="bi bi-plus-lg me-1"></i>Add to Cart
                    </button>
                  `;

                return `
                  <div class="col-md-6">
                    <div class="card border-0 shadow-sm rounded-4 h-100 p-3">
                      <div class="d-flex gap-3 align-items-center">
                        <img
                          src="${escapeHtml(item.image)}"
                          alt="${escapeHtml(item.name)}"
                          class="menu-item-img rounded-3"
                        />
                        <div class="flex-grow-1">
                          <div class="d-flex align-items-center gap-2 mb-1">
                            <span class="diet-dot ${item.isVeg ? "veg" : "non-veg"}"></span>
                            <h3 class="h6 fw-bold mb-0">${escapeHtml(item.name)}</h3>
                          </div>
                          <p class="text-muted small mb-2">${escapeHtml(item.description)}</p>
                          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <span class="fw-bold fs-6">${formatCurrency(item.price)}</span>
                            ${controlsHtml}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </section>
      `
      )
      .join("");

    // Attach click listeners after rendering
    menuEl.querySelectorAll(".add-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = menuItems.find((m) => m._id === btn.dataset.id);
        if (item) addItemToCart(item);
      });
    });

    menuEl.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateCartQuantity(btn.dataset.id, Number(btn.dataset.delta));
      });
    });
  }

  loadPage();
});
