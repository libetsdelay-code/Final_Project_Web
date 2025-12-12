const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// User management
router.get('/users', authenticateToken, requireAdmin, adminController.getUsers);
router.patch('/users/:id/ban', authenticateToken, requireAdmin, adminController.toggleUserBan);

// Product management
router.get('/products', authenticateToken, requireAdmin, adminController.getProducts);
router.post('/products', authenticateToken, requireAdmin, adminController.createProduct);
router.put('/products/:id', authenticateToken, requireAdmin, adminController.updateProduct);
router.delete('/products/:id', authenticateToken, requireAdmin, adminController.deleteProduct);

module.exports = router;

