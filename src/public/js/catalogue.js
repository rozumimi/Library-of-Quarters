const apiUrl = '.';
let allBooks = [];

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

// Load all books
function loadBooks() {
  fetch(`${apiUrl}/books`, { headers: { 'Content-Type': 'application/json' } })
    .then(res => res.json())
    .then(resData => {
      allBooks = resData.data || [];
      renderBooks(allBooks);
      console.log('Fetched books successfully:', resData);
    })
    .catch(err => {
      console.error('Error loading books:', err);
      document.getElementById('bookGrid').innerHTML =
        '<p class="no-books">Failed to load books.</p>';
    });
}

// Render book cards
function renderBooks(books) {
  const bookGrid = document.getElementById('bookGrid');
  bookGrid.innerHTML = '';

  if (!books.length) {
    bookGrid.innerHTML = '<p class="no-books">No books found.</p>';
    return;
  }

  books.forEach(book => {
    const card = document.createElement('div');
    card.className = 'book-card';

    // Derive readable status from boolean field
    const status = book.available ? 'available' : 'borrowed';
    const statusClass = status === 'available' ? 'status-available' : 'status-borrowed';

    card.innerHTML = `
      <div class="book-title">${book.title}</div>
      <div class="book-author">by ${book.author}</div>
      <div class="book-category">${book.category || 'Uncategorized'}</div>
      <div class="book-status ${statusClass}">${status}</div>
    `;

    card.addEventListener('click', () => openModal(book));
    bookGrid.appendChild(card);
  });
}

// Filter + Search
function applyFilters() {
  const searchText = document.getElementById('searchInput').value.toLowerCase();
  const statusValue = document.getElementById('statusFilter').value;

  const filtered = allBooks.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchText) ||
      book.author.toLowerCase().includes(searchText);

    const status = book.available ? 'available' : 'borrowed';
    const matchesStatus = statusValue === 'all' || status === statusValue;

    return matchesSearch && matchesStatus;
  });

  renderBooks(filtered);
}

function resetFilters() {
  document.getElementById('searchInput').value = '';
  document.getElementById('statusFilter').value = 'all';
  renderBooks(allBooks);
}

// Modal controls
function openModal(book) {
  const modal = document.getElementById('bookModal');
  document.getElementById('modalTitle').textContent = book.title;
  document.getElementById('modalAuthor').textContent = book.author;
  document.getElementById('modalCategory').textContent = book.category || 'N/A';
  document.getElementById('modalPublisher').textContent = book.publisher || 'N/A';
  document.getElementById('modalYear').textContent = book.publication_year || 'N/A';
  document.getElementById('modalDescription').textContent =
    book.description || 'No description available.';

  const status = book.available ? 'available' : 'borrowed';
  document.getElementById('modalStatus').textContent = status;

  const borrowBtn = document.getElementById('borrowBtn');
  borrowBtn.disabled = !book.available;
  borrowBtn.textContent = book.available ? 'Borrow Book' : 'Not Available';

  // Safely determine the ID field (book_id or id)
  const bookId = book.book_id ?? book.id;
  console.log('Borrowing book with id:', bookId, book);

  borrowBtn.onclick = () => borrowBook(bookId);

  modal.style.display = 'flex';
}

function closeModal() {
  document.getElementById('bookModal').style.display = 'none';
}

function borrowBook(bookId) {
  // 1. Add book to cart
  console.log(bookId);
  fetch(`/cart/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ categoryId: 1, itemId: bookId })
  })
    .then(res => {
      if (!res.ok) throw new Error("Failed to add book to cart.");
      return res.json();
    })
    .then(() => {
      // 2. Update book availability
      return fetch(`${apiUrl}/books/${bookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ available: false }),
      });
    })
    .then(res => {
      if (!res.ok) {
        return res.json().then(body => {
          throw new Error(`Failed to borrow: ${res.status} ${JSON.stringify(body)}`);
        });
      }
      return res.json();
    })
    .then(() => {
      // 3. UI updates
      alert('Book borrowed successfully!');
      closeModal();
      loadBooks();
    })
    .catch(err => {
      console.error("Error:", err);
      alert(err.message || "Something went wrong during borrowing.");
    });
}



// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  loadBooks();
  updateNavbar(); 
  document.getElementById('searchInput').addEventListener('input', applyFilters);
  document.getElementById('statusFilter').addEventListener('change', applyFilters);
  document.getElementById('resetBtn').addEventListener('click', resetFilters);
  document.getElementById('closeModal').addEventListener('click', closeModal);
  window.addEventListener('click', e => {
    if (e.target.id === 'bookModal') closeModal();
  });
});


