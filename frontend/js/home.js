/**
 * home.js - Loads restaurants on index.html with debounced search, cuisine, and veg filters.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("home");

  const searchInput = document.getElementById("searchInput");
  const cuisineFilter = document.getElementById("cuisineFilter");
  const vegFilter = document.getElementById("vegFilter");
  const grid = document.getElementById("restaurantsGrid");
  const spinner = document.getElementById("loadingSpinner");
  const countLabel = document.getElementById("restaurantCount");

  let debounceTimer = null;

  async function fetchRestaurants() {
    spinner.classList.remove("d-none");
    grid.innerHTML = "";

    try {
      const params = new URLSearchParams();
      const search = searchInput.value.trim();
      const cuisine = cuisineFilter.value;
      const veg = vegFilter.value;

      if (search) params.set("search", search);
      if (cuisine && cuisine !== "All") params.set("cuisine", cuisine);
      if (veg !== "all") params.set("isVeg", veg);

      const queryString = params.toString();
      const restaurants = await apiRequest(
        `/restaurants${queryString ? `?${queryString}` : ""}`
      );

      renderRestaurants(restaurants);
    } catch (error) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="alert alert-danger">${escapeHtml(error.message)}</div>
        </div>`;
    } finally {
      spinner.classList.add("d-none");
    }
  }

  function renderRestaurants(restaurants) {
    countLabel.textContent = `${restaurants.length} restaurant${
      restaurants.length === 1 ? "" : "s"
    } found`;

    if (restaurants.length === 0) {
      grid.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="bi bi-search fs-1 text-muted"></i>
          <h3 class="h5 fw-bold mt-3">No restaurants match your filters</h3>
          <p class="text-muted">Try clearing your search or choosing another cuisine.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = restaurants
      .map((r) => {
        const vegBadge = r.isVeg
          ? `<span class="badge bg-success-subtle text-success border border-success-subtle">Pure Veg</span>`
          : `<span class="badge bg-light text-secondary border">Veg & Non-Veg</span>`;

        const openBadge = r.isOpen
          ? ""
          : `<span class="badge bg-danger position-absolute top-0 end-0 m-2">Closed</span>`;

        return `
          <div class="col-sm-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm rounded-4 restaurant-card">
              <div class="position-relative">
                <img
                  src="${escapeHtml(r.image)}"
                  alt="${escapeHtml(r.name)}"
                  class="restaurant-card-img"
                />
                ${openBadge}
              </div>
              <div class="card-body d-flex flex-column">
                <div class="d-flex justify-content-between align-items-start mb-1 gap-2">
                  <h3 class="h5 fw-bold mb-0">${escapeHtml(r.name)}</h3>
                  <span class="badge bg-success d-flex align-items-center gap-1">
                    <i class="bi bi-star-fill small"></i> ${Number(r.rating).toFixed(1)}
                  </span>
                </div>
                <p class="text-muted small mb-2">
                  <i class="bi bi-tag me-1"></i>${escapeHtml(r.cuisine)} &bull; ${escapeHtml(r.address)}
                </p>
                <div class="mb-3">${vegBadge}</div>
                <a
                  href="menu.html?id=${encodeURIComponent(r._id)}"
                  class="btn btn-primary-custom mt-auto w-100 fw-semibold"
                >
                  View Menu <i class="bi bi-arrow-right ms-1"></i>
                </a>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Debounce search input by 350ms to avoid firing an API call on every keystroke
  searchInput.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(fetchRestaurants, 350);
  });

  cuisineFilter.addEventListener("change", fetchRestaurants);
  vegFilter.addEventListener("change", fetchRestaurants);

  // Copy Cashback / Promo Code buttons
  document.querySelectorAll(".copy-offer-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const code = btn.dataset.code;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(code);
        }
        const originalText = btn.textContent;
        btn.textContent = "Copied!";
        showToast(`Cashback code "${code}" copied! Apply at checkout.`);
        setTimeout(() => {
          btn.textContent = originalText;
        }, 1500);
      } catch {
        showToast(`Use code "${code}" for cashback!`, "info");
      }
    });
  });

  // Video Showcase quick cuisine filter buttons
  document.querySelectorAll(".filter-cuisine-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      cuisineFilter.value = btn.dataset.cuisine;
      fetchRestaurants();
      document
        .getElementById("restaurantsSection")
        .scrollIntoView({ behavior: "smooth" });
    });
  });

  // Initial load
  fetchRestaurants();
});
