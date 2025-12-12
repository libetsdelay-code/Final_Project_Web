const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, ensureActiveUser } = require('../middleware/auth');

router.post('/', authenticateToken, ensureActiveUser, orderController.createOrder);
router.get('/', authenticateToken, orderController.getOrders);
router.get('/:id', authenticateToken, orderController.getOrderById);

module.exports = router;

