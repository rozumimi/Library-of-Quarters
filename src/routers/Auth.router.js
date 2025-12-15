const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser');
const { registerPerson, findPersonByEmail } = require('../models/Person.model');

const router = express.Router();
router.use(cookieParser());

// REGISTER
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existing = await findPersonByEmail(email);
    if (existing) {
      return res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'Email already exists',
      });
    }

    await registerPerson(name, email, password);
    res.status(201).json({
      status: 201,
      message: 'Registered successfully',
    });
  } catch (err) {
    console.error('Registration error:', err);

    res.status(500).json({
      status: 500,
      error: 'Internal Server Error',
      message: 'Failed to register user',
      details: err.message || err, // include actual error message for debugging
    });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const person = await findPersonByEmail(email);
    if (!person) {
      return res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'User not found',
      });
    }

    const match = await bcrypt.compare(password, person.password);
    if (!match) {
      return res.status(401).json({
        status: 401,
        error: 'Unauthorized',
        message: 'Invalid credentials',
      });
    }

    const token = jwt.sign(
      { id: person.id, name: person.name, email: person.email },
      process.env.JWT_SECRET,
      { expiresIn: '10h' }
    );

    res.cookie('token', token, { maxAge: 3600000 });
    res.status(200).json({
      status: 200,
      message: 'Login successful',
      token, // for Postman tests
    });
  } catch (err) {
    console.error('Login error:', err);

    res.status(500).json({
      status: 500,
      error: 'Internal Server Error',
      message: 'Login failed',
      details: err.message || err,
    });
  }
});

// LOGOUT
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.status(200).json({
    status: 200,
    message: 'Logged out successfully',
  });
});

module.exports = router;
