let cartItems = [];
const categoryFilter = document.getElementById("categoryFilter");

const navButtons = document.getElementById('nav-buttons');

  let items = [];
  let current = 0;

  // Helper to get cookie by name
  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  // Show Login/Register buttons only if token is missing
  function updateNavbar() {
    const token = getCookie('token'); // Assuming your JWT is stored in a cookie named 'token'
    navButtons.innerHTML = ''; // Clear existing buttons

    if (!token) {
      console.log("No token found in cookies");
      // User not logged in → show login/register
      const loginBtn = document.createElement('a');
      loginBtn.href = 'login.html';
      loginBtn.classList.add('login-btn');
      loginBtn.textContent = 'Login in';

      navButtons.appendChild(loginBtn);
    } else {
      console.log("Token found in cookies");

      const cartBtn = document.createElement('a');
      cartBtn.href = 'cart.html';
      cartBtn.classList.add('nav-btn');
      cartBtn.textContent = 'Cart';

      const profileBtn = document.createElement('a');
      profileBtn.href = 'profile.html';
      profileBtn.classList.add('nav-btn');
      profileBtn.textContent = 'Profile';

      const logoutBtn = document.createElement('a');
      logoutBtn.classList.add('login-btn');
      logoutBtn.textContent = 'logout';

      // On click, call logout route
      logoutBtn.addEventListener('click', async () => {
        try {
          const res = await fetch('/auth/logout', {
            method: 'POST',
            credentials: 'include', // ensures cookies are sent
          });

          if (res.ok) {
            console.log("Logged out successfully");
            location.reload();
          } else {
            console.error("Logout failed");
          }
        } catch (err) {
          console.error("Logout error:", err);
        }
      });

      navButtons.appendChild(cartBtn);
      navButtons.appendChild(profileBtn);
      navButtons.appendChild(logoutBtn);
    }
  }

// Load cart items for logged-in user
function loadCartData(categoryId = 0) {
  fetch(`/cart/${categoryId}`)
    .then(res => {
      if (!res.ok) throw new Error("Failed to fetch cart items: " + res.status);
      return res.json();
    })
    .then(items => {
      cartItems = items;
      renderCartItems();
    })
    .catch(err => {
      console.error("Error loading cart:", err);
      alert("Failed to load cart: " + err.message);
    });
}

// Category filter change
categoryFilter.addEventListener("change", () => {
  loadCartData(Number(categoryFilter.value));
});

// Render cart items
function renderCartItems() {
  const tbody = document.querySelector("#cart-items-tbody");
  tbody.innerHTML = "";

  // Group items by category
  const grouped = cartItems.reduce((acc, item) => {
    if (!acc[item.categoryName]) acc[item.categoryName] = [];
    acc[item.categoryName].push(item);
    return acc;
  }, {});

  Object.keys(grouped).forEach(category => {
    grouped[category].forEach(item => {
      const row = document.createElement("tr");

      let name = "", description = "", extra = "";

      switch (category.toLowerCase()) {
        case "book":
          name = item.details.title;
          description = item.details.author;
          extra = item.details.genre || "";
          break;

        case "room":
          name = item.details.roomName;
          description = item.details.roomLocation;
          break;

        case "event":
          name = item.details.name;
          description = item.details.description;
          const eventDate = new Date(item.details.date);
          extra = `Date: ${eventDate.toLocaleDateString()} | Time: ${eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
          break;

        default:
          name = "Unknown";
      }

      row.innerHTML = `
        <td>${category}</td>
        <td>${name}</td>
        <td>${description}</td>
        <td>${extra}</td>
        <td><input type="text" class="notes-input" value="${item.notes || ''}"></td>
        <td><button class="update-btn" data-id="${item.cartItemId}">Update</button></td>
        <td><button class="delete-btn" data-id="${item.cartItemId}">Cancel</button></td>
      `;

      tbody.appendChild(row);
    });
  });

  attachListeners();
}

// Attach update/delete listeners
function attachListeners() {
  document.querySelectorAll(".update-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const row = btn.closest("tr");
      const notes = row.querySelector(".notes-input").value;

      fetch(`/cart/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes })
      })
        .then(res => {
          if (!res.ok) throw new Error("Failed to update item");
          return res.json();
        })
        .then(() => {
          alert("Notes updated!");
          loadCartData(Number(categoryFilter.value));
        })
        .catch(err => {
          console.error("Update failed:", err);
          alert("Failed to update item notes.");
        });
    });
  });

  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      if (!confirm("Delete this item?")) return;

      fetch(`/cart/${id}`, {
        method: "DELETE"
      })
        .then(res => {
          if (!res.ok) throw new Error("Failed to delete");
          loadCartData(Number(categoryFilter.value));
        })
        .catch(console.error);
    });
  });
}

// Initial load
loadCartData(0);
updateNavbar();