const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function authenticate(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) {
    return res.status(401).json({ message: 'Sign in to continue.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Your session is invalid or has expired. Please sign in again.' });
  }

  const user = await User.findById(payload.sub).select('name email role pharmacyName phone address');
  if (!user) {
    return res.status(401).json({ message: 'Your account is no longer available. Please sign in again.' });
  }
  req.user = user;
  return next();
}

function requireRole(role) {
  return function checkRole(req, res, next) {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'You do not have permission to access this feature.' });
    }
    return next();
  };
}

module.exports = { authenticate, requireRole };
