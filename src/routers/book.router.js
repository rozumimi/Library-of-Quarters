const express = require('express');
const controller = require('../models/book.model');
const Anishcontroller = require('../models/AnishBook.model');
const { authenticateToken } = require('../middleware/jwtMiddleware');
const router = express.Router();


// Get all books
router.get('/', async (req, res, next) => {
  try {
    const books = await Anishcontroller.getAllBooks();
    res.status(200).json({
      status: 'success',
      message: 'Books retrieved successfully.',
      count: books.length,
      data: books,
    });
  } catch (err) {
    console.error('Error fetching books:', err);
    res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve books.',
    });
  }
});

// Get book using ?book_id=
router.get('/id', async (req, res, next) => {
  const bookID = req.query.book_id;
  if (!bookID) return res.status(400).json({ error: "No bookID provided" });

  try {
    const book = await controller.getBookFrmId(bookID);
    if (!book) return res.status(404).json({ error: "Book not found" });

    res.status(200).json(book);
  } catch (err) {
    next(err);
  }
});

// Top borrowed books (public)
router.get('/top', async (req, res, next) => {
  try {
    const books = await controller.getTopBorrowedBooks(5);
    res.status(200).json(books);
  } catch (err) {
    next(err);
  }
});


// Get book by ID (requires auth)
router.get('/:id', authenticateToken, async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const book = await Anishcontroller.getBookById(id);
    if (!book) {
      return res.status(404).json({
        status: 'error',
        message: `Book with ID ${id} not found.`,
      });
    }
    res.status(200).json({
      status: 'success',
      data: book,
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// Create a book (auth needed)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const book = await Anishcontroller.createBook(req.body);
    res.status(201).json({
      status: 'success',
      message: 'Book created successfully.',
      data: book,
    });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
});

// Update book (auth needed)
router.put('/:id', authenticateToken, async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const updatedBook = await Anishcontroller.updateBook(id, req.body);
    res.status(200).json({
      status: 'success',
      message: `Book with ID ${id} updated successfully.`,
      data: updatedBook,
    });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
});

// Delete book (auth needed)
router.delete('/:id', authenticateToken, async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    await Anishcontroller.deleteBook(id);
    res.status(200).json({
      status: 'success',
      message: `Book with ID ${id} deleted successfully.`,
    });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
});

module.exports = router;
