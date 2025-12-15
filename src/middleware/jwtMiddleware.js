const jwt = require('jsonwebtoken');

module.exports.authenticateToken = (req, res, next) => {
  const token = req.cookies.token; // Get token from cookie
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Attach user data to request
    next();
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};
