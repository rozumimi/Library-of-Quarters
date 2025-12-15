// models/cart.model.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

let eventCategoryId = null;

async function getEventCategoryId() {
  if (eventCategoryId) return eventCategoryId;

  const category = await prisma.cartCategory.findFirst({
    where: { name: "event" }
  });

  if (!category) throw new Error("Event category not found in cartCategory table");

  eventCategoryId = category.id;
  return eventCategoryId;
}

let bookCategoryId = null;

async function getBookCategoryId() {
  if (bookCategoryId) return bookCategoryId;

  const category = await prisma.cartCategory.findFirst({
    where: { name: "book" }  // MUST match your DB
  });

  if (!category) throw new Error("Book category not found in cartCategory table");

  bookCategoryId = category.id;
  return bookCategoryId;
}


// Create item -> enforces event capacity and updates Event.totalJoins atomically
module.exports.createCartItem = async function (personId, categoryId, itemId) {
  if (!personId) return Promise.reject(new Error("personId is required"));
  if (!categoryId) return Promise.reject(new Error("categoryId is required"));
  if (!itemId) return Promise.reject(new Error("itemId is required"));

  // find or create cart
  const cart = await prisma.cart.findFirst({ where: { personId } }) ??
               await prisma.cart.create({ data: { personId } });

  // check existing
  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, categoryId, itemId }
  });
  if (existing) throw new Error("Item already in cart.");

  const eventCategoryId = await getEventCategoryId();

  // If it's an event, check capacity and update Event.totalJoins in a transaction
  if (categoryId === eventCategoryId) {
    const event = await prisma.event.findUnique({ where: { id: itemId } });
    if (!event) throw new Error("Event not found.");

    const capacity = event.capacity ?? 100;
    const joined = event.totalJoins ?? 0;

    if (joined >= capacity) {
      return { status: 'FULL' };
    }

    // create cartItem and increment totalJoins atomically
    const result = await prisma.$transaction(async (tx) => {
      const created = await tx.cartItem.create({
        data: {
          cartId: cart.id,
          categoryId,
          itemId,
          quantity: 1,
          notes: ""
        }
      });

      await tx.event.update({
        where: { id: itemId },
        data: { totalJoins: { increment: 1 } }
      });

      return created;
    });

    return { status: 'JOINED', item: result };
  } else {
    // Non-event items: simple create
    const created = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        categoryId,
        itemId,
        quantity: 1,
        notes: ""
      }
    });
    return { status: 'OK', item: created };
  }
};

// Update cart item: only notes
module.exports.updateCartItem = function (cartItemId, personId, notes) {
  if (!personId) throw new Error("personId is required");

  return prisma.cartItem.findFirst({
    where: { id: parseInt(cartItemId), cart: { personId } }
  })
    .then(item => {
      if (!item) throw new Error("Item not found or unauthorized");

      if (!notes) {
        throw new Error("Nothing to update. Only notes can be changed.");
      }

      return prisma.cartItem.update({
        where: { id: parseInt(cartItemId) },
        data: { notes }
      });
    });
};

// Delete -> if deleting an event cartItem, decrement Event.totalJoins in a transaction
module.exports.deleteCartItem = async function (personId, cartItemId) {
  const id = parseInt(cartItemId);

  const item = await prisma.cartItem.findFirst({
    where: { id, cart: { personId } }
  });
  if (!item) throw new Error("Item not found or unauthorized");

  const eventCategoryId = await getEventCategoryId();
  const bookCategoryId = await getBookCategoryId(); // ← add this

  // ───────────────────────────────
  // CASE 1 — Event cancellation
  // ───────────────────────────────
  if (item.categoryId === eventCategoryId) {
    const deleted = await prisma.$transaction(async (tx) => {
      await tx.cartItem.delete({ where: { id } });
      await tx.event.update({
        where: { id: item.itemId },
        data: { totalJoins: { decrement: 1 } }
      });
      return true;
    });
    return deleted;
  }

  // ───────────────────────────────
  // CASE 2 — Book borrowing cancellation
  // ───────────────────────────────
  if (item.categoryId === bookCategoryId) {
    const result = await prisma.$transaction(async (tx) => {
      // make book available again
      await tx.book.update({
        where: { id: item.itemId },
        data: { available: true }
      });

      // remove from cart
      await tx.cartItem.delete({ where: { id } });

      return true;
    });
    return result;
  }

  // ───────────────────────────────
  // CASE 3 — Other categories
  // ───────────────────────────────
  const result = await prisma.cartItem.deleteMany({
    where: { id, cart: { personId } }
  });
  if (result.count === 0) throw new Error("Item not found or unauthorized");
  return result;
};


// Get cart items by category
module.exports.getCartItems = async function (personId, categoryId) {
  const items = await prisma.cartItem.findMany({
    where: {
      cart: { personId },
      ...(categoryId != 0 ? { categoryId } : {})
    },
    include: {
      category: true,
      cart: true
    }
  });

    const enriched = await Promise.all(
      items.map(async (i) => {
        let details = null;

        if (i.categoryId === 1) {
          details = await prisma.book.findUnique({ where: { id: i.itemId } });
        } else {
          const eventCategoryId = await getEventCategoryId();
          if (i.categoryId === eventCategoryId) {
            details = await prisma.event.findUnique({ where: { id: i.itemId } });
          } else if (i.categoryId === 3) {
            details = await prisma.room.findUnique({ where: { id: i.itemId } });
          }
        }

        return {
          cartItemId: i.id,
          categoryId: i.categoryId,
          categoryName: i.category.name,
          itemId: i.itemId,
          quantity: i.quantity,
          notes: i.notes,
          details
        };
      })
    );

    return enriched;
  };
