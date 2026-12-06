/**
 * auth.js - Handles login.html and register.html form validation and submission.
 */

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("auth");

  // If already logged in, redirect to home
  if (isLoggedIn()) {
    window.location.href = isAdmin() ? "admin.html" : "index.html";
    return;
  }

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const errorAlert = document.getElementById("authErrorAlert");
  const submitBtn = document.getElementById("authSubmitBtn");

  const showError = (msg) => {
    errorAlert.textContent = msg;
    errorAlert.classList.remove("d-none");
  };

  const hideError = () => {
    errorAlert.classList.add("d-none");
  };

  const setLoading = (isLoading, defaultLabel) => {
    submitBtn.disabled = isLoading;
    submitBtn.innerHTML = isLoading
      ? `<span class="spinner-border spinner-border-sm me-2"></span>Please wait...`
      : defaultLabel;
  };

  const handleSuccessRedirect = (user) => {
    const params = new URLSearchParams(window.location.search);
    const redirect = params.get("redirect");

    if (redirect) {
      window.location.href = redirect;
    } else if (user.role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "index.html";
    }
  };

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      hideError();

      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      if (!email || !password) {
        showError("Please enter both your email and password.");
        return;
      }

      try {
        setLoading(true, "Log In");
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });

        setAuth(data.token, data.user);
        showToast("Welcome back!");
        handleSuccessRedirect(data.user);
      } catch (error) {
        showError(error.message);
        setLoading(false, "Log In");
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      hideError();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const password = document.getElementById("password").value;

      if (!name || !email || !password) {
        showError("Name, email, and password are required.");
        return;
      }

      if (password.length < 6) {
        showError("Password must be at least 6 characters long.");
        return;
      }

      try {
        setLoading(true, "Create Account");
        const data = await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, phone, password }),
        });

        setAuth(data.token, data.user);
        showToast("Account created successfully!");
        handleSuccessRedirect(data.user);
      } catch (error) {
        showError(error.message);
        setLoading(false, "Create Account");
      }
    });
  }
});
