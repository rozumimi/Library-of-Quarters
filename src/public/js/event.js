// =========================
// EVENT PAGE SCRIPT
// =========================

async function loadEvents() {
  try {
    // Fetch all data in parallel
    const [eventsRes, joinedRes, recommendedRes] = await Promise.all([
      fetch("/event/join").then(r => r.json()),
      fetch("/cart/2", { credentials: "include" }).then(r => r.json()),
      fetch("/event/recommend").then(r => r.json())
    ]);

    console.log("Events:", eventsRes);
    console.log("Joined Events:", joinedRes);
    console.log("Recommended:", recommendedRes);

    const eventList = document.getElementById("eventList");
    const tagFilter = document.getElementById("tagFilter");

    // Extract joined event IDs
    const joinedEventIds = joinedRes.map(item => item.itemId);

    // Populate tag filter dropdown
    const uniqueTags = new Map();
    eventsRes.forEach(ev => {
      if (ev.Tag) uniqueTags.set(ev.tagId, ev.Tag.name);
    });
    uniqueTags.forEach((name, id) => {
      const opt = document.createElement("option");
      opt.value = id;
      opt.textContent = name;
      tagFilter.appendChild(opt);
    });

    // Render events
    function render(filteredTag = "all") {
      eventList.innerHTML = "";

      // --- Recommended Events ---
      const now = new Date();
      if (recommendedRes && recommendedRes.length > 0) {
        const recHeader = document.createElement("h3");
        recHeader.textContent = "Recommended Events";
        eventList.appendChild(recHeader);

        recommendedRes
          .sort((a, b) => (b.recommendationScore || 0) - (a.recommendationScore || 0))
          .forEach(ev => {
            if (!joinedEventIds.includes(ev.id) && new Date(ev.date) > now && ev.totalJoins >= (ev.capacity)) {
              const card = createEventCard(ev);
              eventList.appendChild(card);
            }
          });
      }

      // --- Regular Events grouped by month ---
      const filteredEvents = eventsRes
        .filter(ev => 
          (filteredTag === "all" || ev.tagId == filteredTag) && // tag filter 
          !joinedEventIds.includes(ev.id) && // exclude joined 
          new Date(ev.date) > now // only upcoming events
        );

      const eventsByMonth = filteredEvents.reduce((acc, ev) => {
        const month = new Date(ev.date).toLocaleString('default', { month: 'long', year: 'numeric' });
        if (!acc[month]) acc[month] = [];
        acc[month].push(ev);
        return acc;
      }, {});

      Object.keys(eventsByMonth).forEach(month => {
        const monthHeader = document.createElement("h4");
        monthHeader.textContent = month;
        eventList.appendChild(monthHeader);

        eventsByMonth[month].forEach(ev => {
          const card = createEventCard(ev);
          eventList.appendChild(card);
        });
      });
    }

    // Helper: create event card
    function createEventCard(event) {
      const eventCard = document.createElement("div");
      eventCard.className = "col-md-4 mb-4";

      const eventDate = new Date(event.date);
      const date = eventDate.toLocaleDateString();
      const time = eventDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });


    const alreadyJoined = joinedEventIds.includes(event.id);
    const isFull = event.totalJoins >= (event.capacity); 

    eventCard.innerHTML = `
      <div class="card h-100 shadow-sm">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${event.name}</h5>
          <span class="badge tag-${event.tagId} mb-2">${event.Tag?.name || "General"}</span>
          <p class="card-text">${event.description || ""}</p>
          <ul class="list-group list-group-flush mb-3">
            <li class="list-group-item"><strong>Date:</strong> ${date}</li>
            <li class="list-group-item"><strong>Time:</strong> ${time}</li>
            <li class="list-group-item"><strong>Location:</strong> ${event.location}</li>
          </ul>
          <button class="btn btn-${alreadyJoined || isFull ? "secondary" : "primary"} mt-auto join-btn" 
            ${alreadyJoined || isFull ? "disabled" : ""}>
            ${alreadyJoined ? "Joined" : isFull ? "Full" : "Join"}
          </button>
        </div>
      </div>
    `;

    if (!alreadyJoined && !isFull) {
      const joinBtn = eventCard.querySelector(".join-btn");
      joinBtn.addEventListener("click", async () => {
        try {
          const res = await fetch("/cart/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ categoryId: 2, itemId: event.id })
          });
          if (!res.ok) throw new Error("Failed to add event");
          alert("Event added to cart!");
          window.location.reload();
        } catch (err) {
          console.error(err);
          alert("Failed to add event to cart.");
        }
      });
    }

    return eventCard;
    }

    // Initial render
    render();

    // Filter change
    tagFilter.addEventListener("change", () => render(tagFilter.value));

  } catch (err) {
    console.error("Error loading events:", err);
  }
}

// =========================
// NAVBAR SCRIPT
// =========================

window.addEventListener("DOMContentLoaded", () => {
  const navButtons = document.getElementById("nav-buttons");

  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return null;
  }

  async function updateNavbar() {
    const token = getCookie("token");
    navButtons.innerHTML = "";

    if (!token) {
      const loginBtn = document.createElement("a");
      loginBtn.href = "login.html";
      loginBtn.classList.add("login-btn");
      loginBtn.textContent = "Login";
      navButtons.appendChild(loginBtn);
    } else {
      const cartBtn = document.createElement("a");
      cartBtn.href = "cart.html";
      cartBtn.classList.add("nav-btn");
      cartBtn.textContent = "Cart";

      const profileBtn = document.createElement("a");
      profileBtn.href = "profile.html";
      profileBtn.classList.add("nav-btn");
      profileBtn.textContent = "Profile";

      const logoutBtn = document.createElement("a");
      logoutBtn.classList.add("login-btn");
      logoutBtn.textContent = "Logout";
      logoutBtn.addEventListener("click", async () => {
        try {
          const res = await fetch("/auth/logout", { method: "POST", credentials: "include" });
          if (res.ok) location.reload();
        } catch (err) {
          console.error(err);
        }
      });

      navButtons.appendChild(cartBtn);
      navButtons.appendChild(profileBtn);
      navButtons.appendChild(logoutBtn);
    }
  }

  updateNavbar();
  loadEvents();
});
