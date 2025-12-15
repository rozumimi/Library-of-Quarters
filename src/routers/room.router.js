const express = require('express');
const controller = require('../models/Room.model');
const router = express.Router();

router.get('/', (req, res, next) => {
  controller.getAllRoom()
    .then((room) => res.status(200).json(room))
    .catch(next);
});

module.exports = router;
