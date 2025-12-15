const prisma = require('./prismaClient');

// Get all books
module.exports.getAllBooks = async function getAllBooks() {
  console.log('Fetching all books from database');
  return prisma.book.findMany({
    orderBy: { created_at: 'desc' },
  });
};

// Get a single book by ID
module.exports.getBookById = async function getBookById(id) {
  return prisma.book.findUnique({
    where: { id:Number(id) },
  });
};

// Create a new book
module.exports.createBook = async function createBook(data) {
  return prisma.book.create({
    data: {
      title: data.title,
      author: data.author,
      isbn: data.isbn,
      category: data.category || null,
      publisher: data.publisher || null,
      publication_year: data.publication_year || null,
      description: data.description || null,
    },
  });
};

// Update an existing book (partial safe update)
module.exports.updateBook = async function updateBook(id, data) {
  const updateData = {};

  // Copy only defined fields
  if (data.title !== undefined) updateData.title = data.title;
  if (data.author !== undefined) updateData.author = data.author;
  if (data.isbn !== undefined) updateData.isbn = data.isbn;
  if (data.category !== undefined) updateData.category = data.category;
  if (data.publisher !== undefined) updateData.publisher = data.publisher;
  if (data.publication_year !== undefined) updateData.publication_year = data.publication_year;
  if (data.description !== undefined) updateData.description = data.description;

  // Your availability field
  if (data.available !== undefined) updateData.available = data.available;

  // Increment borrow count if provided
  if (data.times_borrowed !== undefined) updateData.times_borrowed = data.times_borrowed;

  // Timestamp
  updateData.updated_at = new Date();

  return prisma.book.update({
    where: { id },
    data: updateData,
  });
};

// Delete a book
module.exports.deleteBook = async function deleteBook(id) {
  return prisma.book.delete({
    where: { id },
  });
};
   