const path = require('path');
const express = require('express');
const createError = require('http-errors');
const cookieParser = require('cookie-parser');

// Routers
const bookRouter = require('./routers/book.router');
const personRouter = require('./routers/Person.router');
const cartRouter = require('./routers/cart.router');
const eventRouter = require('./routers/event.router');
const roomRouter = require('./routers/room.router');
const reservationRouter = require('./routers/reservation.router');
const authRouter = require('./routers/Auth.router');
const voteRouter = require('./routers/vote.router');

const app = express();

app.use(express.json());
app.use(cookieParser());

// Serve all files inside src/public (including subfolders like /js, /css)
app.use(express.static(path.join(__dirname, 'public')));

// Route to show catalogue page directly
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'catalogue.html'));
});

// Routers
app.use('/books', bookRouter);
app.use('/persons', personRouter);
app.use('/cart', cartRouter);
app.use('/event', eventRouter);
app.use('/reservation', reservationRouter);
app.use('/room', roomRouter);
app.use('/auth', authRouter);
app.use('/vote', voteRouter);

// disable annoying Chrome DevTools message
app.get("/.well-known/appspecific/com.chrome.devtools.json", (req, res) => {
  res.status(204).end(); // no content, no error
});

// 404 handler
app.use((req, res, next) => {
  next(createError(404, `Unknown resource ${req.method} ${req.originalUrl}`));
});

// Global error handler
app.use((error, req, res, next) => {
  console.error(error);
  res
    .status(error.status || 500)
    .json({ error: error.message || 'Unknown Server Error!' });
});

module.exports = app;
