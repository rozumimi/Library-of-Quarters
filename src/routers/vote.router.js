const express = require("express");
const router = express.Router();
const voteModel = require("../models/vote.model");
const { authenticateToken } = require("../middleware/jwtMiddleware");
userId = 1; // TEMP
// vote
router.post("/:eventId", async (req, res, next) => {
  try {
    const result = await voteModel.voteForEvent(
    //   req.user.id,
      userId,
      parseInt(req.params.eventId)
    );
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

// unvote
router.delete("/:eventId", async (req, res, next) => {
  try {
    await voteModel.unvoteEvent(
    //   req.user.id,
      userId,
      parseInt(req.params.eventId)
    );
    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
});

// check vote
router.get("/:eventId/status", async (req, res, next) => {
  try {
    const voted = await voteModel.hasUserVoted(
      //   req.user.id,
      userId,
      parseInt(req.params.eventId)
    );
    res.json({ voted });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
