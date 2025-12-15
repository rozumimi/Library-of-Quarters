const express = require('express');
const { getAllPersons, updatePerson } = require('../models/Person.model');
const { authenticateToken } = require('../middleware/jwtMiddleware');

const router = express.Router();

router.get('/', authenticateToken, (req, res, next) => {
  getAllPersons()
    .then((persons) => res.status(200).json(persons))
    .catch(next);
});

router.put("/update", authenticateToken, async (req, res) => {
  const { name, email } = req.body;
  const userId = req.user && req.user.id;

  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const updated = await updatePerson(userId, name, email);
    console.log("Profile updated:", updated);
    const jwt = require("jsonwebtoken");
    const newToken = jwt.sign(
      { id: updated.id, name: updated.name, email: updated.email },
      process.env.JWT_SECRET,
      { expiresIn: "10h" }
    );

    res.status(200).json({ updated, token: newToken });

  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ error: "Could not update profile" });
  }
});

module.exports = router;
