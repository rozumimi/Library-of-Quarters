const express = require('express');
const controller = require('../models/event.model');
const { authenticateToken } = require('../middleware/jwtMiddleware');
const router = express.Router();

// Get all events to vote
router.get('/vote', async (req, res, next) => {
  try {
    const events = await controller.getVoteEvents();
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
});

// Get all events to join
router.get('/join', async (req, res, next) => {
  try {
    const events = await controller.getJoinEvents();
    res.status(200).json(events);
  } catch (err) {
    next(err);
  }
});

// Get recommendations for logged-in user
router.get('/recommend', authenticateToken, async (req, res, next) => {
  try {
    const recs = await controller.getRecommendationsForMember(req.user.id);
    res.status(200).json(recs);
  } catch (err) {
    next(err);
  }
});

// Create event
router.post("/", authenticateToken, async (req, res, next) => {
  try {
    const event = await controller.createEvent(req.body, req.user.id);
    res.status(201).json(event);
  } catch (err) {
    // duplicate event (name + location)
    if (err.code === "P2002") {
      return res.status(400).json({
        error: "Event with same name or location already exists"
      });
    }
    next(err);
  }
});

// Update event
router.put("/:id", authenticateToken, async (req, res, next) => {
  try {
    const updated = await controller.updateEvent(
      parseInt(req.params.id),
      req.user.id,
      req.body.name,
      req.body.description
    );
    res.status(200).json(updated);
  } catch (err) {
    next(err);
  }
});

// Delete event
router.delete("/:id", authenticateToken, async (req, res, next) => {
  try {
    await controller.deleteEvent(
      parseInt(req.params.id),
      req.user.id
    );
    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
