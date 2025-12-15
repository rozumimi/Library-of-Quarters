const express = require('express');

const Anishcontroller = require('../models/AnishBook.model');
const { authenticateToken } = require('../middleware/jwtMiddleware');

const router = express.Router();

// GET /books — Retrieve all books (public)
// router.get('/', async (req, res) => {
//   try {
//     const books = await Anishcontroller.getAllBooks();

//     return res.status(200).json({
//       status: 'success',
//       message: 'Books retrieved successfully.',
//       count: books.length,
//       data: books,
//     });
//   } catch (err) {
//     console.error('Error fetching books:', err);

//     return res.status(500).json({
//       status: 'error',
//       message: 'Failed to retrieve books.',
//       error: err.message,
//     });
//   }
// });

// GET /books/:id — Retrieve one book by ID (protected)
// router.get('/:id', authenticateToken, async (req, res) => {
//   const id = parseInt(req.params.id, 10);

//   try {
//     const book = await Anishcontroller.getBookById(id);

//     if (!book) {
//       return res.status(404).json({
//         status: 'error',
//         message: `Book with ID ${id} not found.`,
//       });
//     }

//     return res.status(200).json({
//       status: 'success',
//       message: 'Book retrieved successfully.',
//       data: book,
//     });
//   } catch (err) {
//     console.error('Error fetching book by ID:', err);

//     return res.status(500).json({
//       status: 'error',
//       message: 'Failed to retrieve book.',
//       error: err.message,
//     });
//   }
// });

// POST /books — Add a new book (protected)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const book = await Anishcontroller.createBook(req.body);

    return res.status(201).json({
      status: 'success',
      message: 'Book created successfully.',
      data: book,
    });
  } catch (err) {
    console.error('Error creating book:', err);

    return res.status(400).json({
      status: 'error',
      message: 'Failed to create book.',
      error: err.message,
    });
  }
});

// PUT /books/:id — Update an existing book (public for borrow)
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    const updatedBook = await Anishcontroller.updateBook(id, req.body);

    return res.status(200).json({
      status: 'success',
      message: `Book with ID ${id} updated successfully.`,
      data: updatedBook,
    });
  } catch (err) {
    console.error('Error updating book:', err);

    return res.status(400).json({
      status: 'error',
      message: `Failed to update book with ID ${id}.`,
      error: err.message,
    });
  }
});

// DELETE /books/:id — Delete a book (protected)
router.delete('/:id', authenticateToken, async (req, res) => {
  const id = parseInt(req.params.id, 10);

  try {
    await Anishcontroller.deleteBook(id);

    return res.status(200).json({
      status: 'success',
      message: `Book with ID ${id} deleted successfully.`,
    });
  } catch (err) {
    console.error('Error deleting book:', err);

    return res.status(400).json({
      status: 'error',
      message: `Failed to delete book with ID ${id}.`,
      error: err.message,
    });
  }
});

module.exports = router;
