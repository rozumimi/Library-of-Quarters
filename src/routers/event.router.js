const express = require('express');
const controller = require('../models/event.model');
const { authenticateToken } = require('../middleware/jwtMiddleware');
const router = express.Router();

// Get all events
router.get('/', async (req, res, next) => {
  try {
    const events = await controller.getEvents();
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

module.exports = router;
