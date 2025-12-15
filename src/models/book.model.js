const prisma = require('./prismaClient');

module.exports.getAllbooks = async function getAllbooks() {
    return prisma.book.findMany();
}

module.exports.getBookFrmId = async function getBookFrmId(bookId) {

    const book = await prisma.book.findMany({
        where: { id: Number(id) }
    })
    
    return book;
}
module.exports.getTopBorrowedBooks = function getTopBorrowedBooks(limit = 5) {
  return prisma.book
    .findMany({
      orderBy: {
        times_borrowed: 'desc'
      },
      take: limit
    })
    .then((books) => {
      return books;
    });
};
