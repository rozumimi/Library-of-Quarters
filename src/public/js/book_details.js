function getBookIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('book_id');
}

async function loadBook() {
  const bookId = getBookIdFromUrl();

  try {
    const response = await fetch(`http://localhost:3000/book/id?book_id=${bookId}`);
    const bookData = await response.json();
    const book = Array.isArray(bookData) ? bookData[0] : bookData;

    if (!book) {
      document.getElementById('bookCard').innerHTML = '<p>Book not found.</p>';
      return;
    }

    const card = document.getElementById('bookCard');
    card.innerHTML = `
      <div class="book-info">
        <h1>${book.title}</h1>
        <h3>by ${book.author}</h3>
        <p>${book.description || 'No description available.'}</p>
        <ul class="book-meta">
          <li><strong>Category:</strong> ${book.category || 'Unknown'}</li>
          <li><strong>Publisher:</strong> ${book.publisher || 'N/A'}</li>
          <li><strong>Publication Year:</strong> ${book.publication_year || 'N/A'}</li>
          <li><strong>ISBN:</strong> ${book.isbn || 'N/A'}</li>
          <li><strong>Status:</strong> ${book.status || 'Available'}</li>
        </ul>
        <div class="actions">
          <button id="borrowBtn">Borrow Book</button>
          <button id="reserveBtn">Reserve Book</button>
        </div>
      </div>
    `;

    const borrowBtn = document.getElementById('borrowBtn');
    const reserveBtn = document.getElementById('reserveBtn');

    if (book.status.toLowerCase() === 'reserved') {
      borrowBtn.disabled = true;
      reserveBtn.disabled = true;
      borrowBtn.style.backgroundColor = 'red'; 
      reserveBtn.style.backgroundColor = 'red';
    }

      if (book.status.toLowerCase() === 'borrowed') {
      borrowBtn.disabled = true;
      borrowBtn.style.backgroundColor = 'red'; 
    }

    borrowBtn.addEventListener('click', () => {
      alert(`You have added "${book.title}" to the cart!`);
    });

    reserveBtn.addEventListener('click', () => {
      alert(`You have reserved "${book.title}"!`);
    });

  } catch (err) {
    console.error('Error loading book:', err);
  }
}

window.addEventListener('DOMContentLoaded', loadBook);
