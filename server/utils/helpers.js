const jwt = require('jsonwebtoken');
const config = require('../config/app');

/**
 * Issue an authentication cookie with JWT token
 */
function issueAuthCookie(res, payload) {
  const token = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
  res.cookie('token', token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return token;
}

/**
 * Present user data in API response format
 */
function presentUser(user) {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    firstName: user.first_name,
    lastName: user.last_name,
    isAdmin: !!user.is_admin,
    isBanned: !!user.is_banned,
    createdAt: user.created_at
  };
}

/**
 * Build pagination parameters from query string
 */
function buildPagination({ page = 1, limit = 12 }) {
  const currentPage = Math.max(parseInt(page, 10) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 100);
  const offset = (currentPage - 1) * perPage;
  return { currentPage, perPage, offset };
}

module.exports = {
  issueAuthCookie,
  presentUser,
  buildPagination
};

