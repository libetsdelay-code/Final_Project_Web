const bcrypt = require('bcryptjs');
const { queryOne, execute } = require('../db');
const { issueAuthCookie, presentUser } = require('../utils/helpers');

/**
 * Register a new user
 */
async function register(req, res) {
  try {
    const {
      email,
      password,
      nickname,
      firstName,
      lastName,
      phone,
      addressLine,
      city,
      postalCode,
      country
    } = req.body;

    if (!email || !password || !nickname) {
      return res.status(400).json({ message: 'Email, password, and nickname are required' });
    }

    const existingUser = await queryOne('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(409).json({ message: 'Account already exists for this email' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await execute(
      `INSERT INTO users (
        email, password_hash, nickname, first_name, last_name,
        phone, address_line, city, postal_code, country
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email,
        passwordHash,
        nickname,
        firstName || null,
        lastName || null,
        phone || null,
        addressLine || null,
        city || null,
        postalCode || null,
        country || null
      ]
    );

    const user = await queryOne(
      'SELECT id, email, nickname, first_name, last_name, is_admin, is_banned, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    issueAuthCookie(res, { userId: user.id, isAdmin: !!user.is_admin });
    return res.status(201).json({
      message: 'Registration successful',
      user: presentUser(user)
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Login user
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const user = await queryOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    issueAuthCookie(res, { userId: user.id, isAdmin: !!user.is_admin });
    return res.json({
      message: 'Login successful',
      user: presentUser(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Logout user
 */
function logout(req, res) {
  res.clearCookie('token');
  return res.json({ message: 'Logout successful' });
}

/**
 * Get current user
 */
async function getCurrentUser(req, res) {
  try {
    const user = await queryOne(
      'SELECT id, email, nickname, first_name, last_name, is_admin, is_banned, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ user: presentUser(user) });
  } catch (error) {
    console.error('Get current user error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  register,
  login,
  logout,
  getCurrentUser
};

