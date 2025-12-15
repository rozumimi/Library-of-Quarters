const express = require('express');
const controller = require('../models/Reservation.model');
const router = express.Router();

router.get('/', (req, res, next) => {
  controller.getAllReservation()
    .then((reservation) => res.status(200).json(reservation))
    .catch(next);
});

router.get('/dates', (req, res, next) => {
  const roomId = req.query.room_id;

  if (!roomId) {
    return res.status(400).json({ error: "room_id is required" });
  }

  controller.getReservationsByRoom(roomId)
    .then((reservations) => res.status(200).json(reservations))
    .catch(next);


});

module.exports = router;
