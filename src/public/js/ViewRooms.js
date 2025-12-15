const apiUrl = '.'; // Adjust this URL if your API is hosted elsewhere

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


function populateRoomsCards() {
  fetch(`${apiUrl}/room`)
    .then((response) => response.json())
    .then((rooms) => {
      const container = document.getElementById('roomsContainer');
      container.innerHTML = ''; // Clear existing cards

      rooms.forEach((room) => {
        // Create card element
        const card = document.createElement('div');
        card.className = 'room-card';

        // Room image (placeholder if none)
        const roomImage = document.createElement('div');
        roomImage.className = 'room-image';
        // Optionally: set background image if room.image exists
        if (room.image) {
          roomImage.style.background = `url(${room.image}) center/cover no-repeat`;
        }
        card.appendChild(roomImage);

        // Room title
        const title = document.createElement('h3');
        title.textContent = room.name;
        card.appendChild(title);

        // Room description
        const desc = document.createElement('p');
        desc.textContent = room.description ?? "No description available.";
        card.appendChild(desc);

        // Booking button
        const btn = document.createElement('button');
        btn.className = 'book-btn';
        btn.textContent = 'Book';
        btn.addEventListener('click', () => {
          window.location.href = `/reservation_booking.html?room_Id=${room.id}`;
        });
        card.appendChild(btn);

        // Append card to container
        container.appendChild(card);
      });
    })
    .catch((error) => console.error('Error fetching rooms:', error));
}

window.onload = populateRoomsCards;
updateNavbar();
