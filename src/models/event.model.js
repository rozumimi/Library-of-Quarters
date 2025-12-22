// models/event.model.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

function getEventState(e) {
  const capacity = e.capacity ?? 100;
  const joined = e.totalJoins ?? 0;
  if (joined >= capacity) return "FULL";
  if (capacity - joined <= 5) return "LOW_CAPACITY";
  return "OPEN";
}

// Get all events 
module.exports.getEvents = async function getEvents() {
  const events = await prisma.event.findMany({
    include: { Tag: true }, 
    orderBy: { date: 'asc' }
  });

  return events.map(e => ({ ...e, state: getEventState(e) }));
};

// Recommendation
module.exports.getRecommendationsForMember = async function (personId, topN = 3) {
  // fetch member's joined event IDs from cart
  const cart = await prisma.cart.findUnique({
    where: { personId },
    include: { CartItem: true }
  });

  const joinedIds = cart ? cart.CartItem.filter(i => i.categoryId === 2).map(i => i.itemId) : [];

  // count tag preferences
  const tagCount = {};
  if (joinedIds.length) {
    const joinedEvents = await prisma.event.findMany({
      where: { id: { in: joinedIds } },
      include: { Tag: true }
    });
    joinedEvents.forEach(e => {
      if (e.Tag?.name) tagCount[e.Tag.name] = (tagCount[e.Tag.name] || 0) + 1;
    });
  }

  // candidate events: include all events except exactly joined ones
  const candidates = await prisma.event.findMany({
    where: { id: { notIn: joinedIds } },
    include: { Tag: true }
  });

  // scoring
  const scored = candidates.map(e => {
    let score = 0;

    // tag preference weight
    if (e.Tag?.name && tagCount[e.Tag.name]) {
      score += tagCount[e.Tag.name] * 5;
    }

    // popularity
    score += (e.totalJoins || 0) * 2;

    // recency bonus: events within next 7 days
    const daysUntil = (new Date(e.date) - new Date()) / (1000 * 60 * 60 * 24);
    if (daysUntil >= 0 && daysUntil <= 7) score += 3;

    return { ...e, recommendationScore: score, state: getEventState(e) };
  });

  // sort by recommendation score descending
  scored.sort((a, b) => b.recommendationScore - a.recommendationScore);

  return scored.slice(0, topN);
};

