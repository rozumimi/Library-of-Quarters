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

// Get all events to vote
module.exports.getVoteEvents = async function () {
  const events = await prisma.event.findMany({
    where: { eventType: "vote" },
    include: { Tag: true },
    orderBy: { date: "asc" }
  });

  return events.map(e => ({
    ...e,
    state: getEventState(e)
  }));
};

// Get all events to join
module.exports.getJoinEvents = async function () {
  const events = await prisma.event.findMany({
    where: { eventType: "join" },
    include: { Tag: true },
    orderBy: { date: "asc" }
  });

  return events.map(e => ({
    ...e,
    state: getEventState(e)
  }));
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

// Create event
module.exports.createEvent = async function (eventData, personId) {
  return await prisma.event.create({
    data: {
      name: eventData.name,
      description: eventData.description,
      date: new Date(eventData.date),
      location: eventData.location,
      capacity: eventData.capacity,
      eventType: eventData.eventType,
      personId: personId,  
      tagId: eventData.tagId
    } });
};


// Update event (name + description)
module.exports.updateEvent = async function (eventId, personId, name, description) {
  const event = await prisma.event.findUnique({
    where: { id: eventId }
  });

  if (!event) {
    const err = new Error("Event not found");
    err.status = 404;
    throw err;
  }

  if (event.personId !== personId) {
    console.log(event.personId, personId);
    const err = new Error("Forbidden");
    err.status = 403;
    throw err;
  }

  return await prisma.event.update({
    where: { id: eventId },
    data: {
      name,
      description
    }
  });
};

// Delete event
module.exports.deleteEvent = async function (eventId, personId) {
  const event = await prisma.event.findUnique({
    where: { id: eventId }
  });

  if (!event) {
    const err = new Error("Event not found");
    err.status = 404;
    throw err;
  }

  if (event.personId !== personId) {
    const err = new Error("Forbidden");
    err.status = 403;
    throw err;
  }

  await prisma.event.delete({
    where: { id: eventId }
  });
};

