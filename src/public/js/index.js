(async function () {
  const track = document.querySelector('#carousel-track');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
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
      loginBtn.classList.add('nav-btn');
      loginBtn.textContent = 'Login';

      const registerBtn = document.createElement('a');
      registerBtn.href = 'register.html';
      registerBtn.classList.add('nav-btn');
      registerBtn.textContent = 'Register';

      navButtons.appendChild(loginBtn);
      navButtons.appendChild(registerBtn);
    } else {
      console.log("Token found in cookies");
      const profileBtn = document.createElement('a');
      profileBtn.href = 'profile.html';
      profileBtn.classList.add('nav-btn');
      profileBtn.textContent = 'Profile';

      const logoutBtn = document.createElement('button');
      logoutBtn.classList.add('nav-btn');
      logoutBtn.textContent = 'Logout';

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

      navButtons.appendChild(profileBtn);
      navButtons.appendChild(logoutBtn);
    }
  }


  // Fetch top books from backend
  async function loadBooks() {
    try {
      const response = await fetch('/books/top');
      const data = await response.json();
      console.log('Books fetched:', data);
      renderCarousel(data);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  }

  // Render carousel items
  function renderCarousel(books) {
    track.innerHTML = ""; // clear previous

    books.forEach((book) => {
      const item = document.createElement('div');
      item.classList.add('carousel-item');

      item.innerHTML = `
        <div class="carousel-item-container">
          <div class="carousel-left">
            <img src="${book.cover}" alt="Book Cover" class="book-cover" />
            <p class="borrow-count">Borrowed: ${book.times_borrowed} times</p>
          </div>
          <div class="carousel-right">
            <h2 class="book-title">${book.title}</h2>
            <p class="synopsis">${book.synopsis}</p>
          </div>
        </div>
      `;

      track.appendChild(item);
    });

    items = Array.from(document.querySelectorAll('.carousel-item'));
    show(0);
  }

  function show(index) {
    track.style.transform = `translateX(-${index * 100}%)`;
    current = index;
  }

  function next() {
    if (items.length === 0) return;
    let newIndex = (current + 1) % items.length;
    show(newIndex);
  }

  function prev() {
    if (items.length === 0) return;
    let newIndex = (current - 1 + items.length) % items.length;
    show(newIndex);
  }

  // Button Listeners
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  // Autoplay
  let autoplayMs = 6000;
  let autoplayHandle = setInterval(next, autoplayMs);

  // Hover pause
  const container = document.querySelector('.carousel-container');
  container.addEventListener('mouseenter', () => clearInterval(autoplayHandle));
  container.addEventListener('mouseleave', () =>
    autoplayHandle = setInterval(next, autoplayMs)
  );

  // Load books on page start
  loadBooks();
  updateNavbar();
})();
