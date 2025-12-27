const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

module.exports.voteForEvent = async function (personId, eventId) {
  // Check event exists + is votable
  const event = await prisma.event.findUnique({
    where: { id: eventId }
  });


  if (!event || event.eventType != "vote") {
    const err = new Error("Invalid votable event");
    err.status = 400;
    throw err;
  }

  // Create vote
  try {
    await prisma.eventVote.create({
      data: {
        personId,
        eventId
      }
    });
  } catch (err) {
    // Already voted
    if (err.code === "P2002") {
      const e = new Error("You have already voted for this event");
      e.status = 409;
      throw e;
    }
    throw err;
  }

  // Increment vote count
  await prisma.event.update({
    where: { id: eventId },
    data: {
      voteCount: { increment: 1 }
    }
  });

  return { success: true };
};

module.exports.unvoteEvent = async function (personId, eventId) {

  const vote = await prisma.eventVote.findUnique({
    where: {
      personId_eventId: {
        personId,
        eventId
      }
    }
  });

  if (!vote) {
    const err = new Error("No vote found to remove");
    err.status = 404;
    throw err;
  }

  return await prisma.eventVote.delete({
    where: {
      personId_eventId: {
        personId,
        eventId
      }
    }
  });
};

module.exports.getVoteCounts = async function () {
  return await prisma.event.findMany({
    where: { eventType: "vote" },
    include: {
      _count: {
        select: { EventVote: true }
      }
    }
  });
};

module.exports.hasUserVoted = async function (personId, eventId) {
  const vote = await prisma.eventVote.findUnique({
    where: {
      personId_eventId: {
        personId,
        eventId
      }
    }
  });

  return !!vote; // get boolean result
};
