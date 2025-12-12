const jwt = require('jsonwebtoken');
const { queryOne } = require('../db');
const config = require('../config/app');

/**
 * Authenticate JWT token from cookie or Authorization header
 */
async function authenticateToken(req, res, next) {
  const bearerToken = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : undefined;
  const token = req.cookies.token || bearerToken;
  
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await queryOne(
      `SELECT id, email, nickname, first_name, last_name, is_admin, is_banned, created_at
       FROM users WHERE id = ?`,
      [payload.userId]
    );
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }
    
    req.user = user;
    req.tokenPayload = payload;
    return next();
  } catch (error) {
    console.error('Token validation error:', error);
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

/**
 * Require admin privileges
 */
function requireAdmin(req, res, next) {
  if (!req.user?.is_admin) {
    return res.status(403).json({ message: 'Administrator access required' });
  }
  return next();
}

/**
 * Ensure user account is not banned
 */
function ensureActiveUser(req, res, next) {
  if (req.user?.is_banned) {
    return res.status(403).json({ message: 'Account is banned. Contact support for assistance.' });
  }
  return next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
  ensureActiveUser
};

