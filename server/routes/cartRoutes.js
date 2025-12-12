const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticateToken, ensureActiveUser } = require('../middleware/auth');

router.get('/', authenticateToken, cartController.getCart);
router.post('/', authenticateToken, ensureActiveUser, cartController.addToCart);
router.put('/:id', authenticateToken, ensureActiveUser, cartController.updateCartItem);
router.delete('/:id', authenticateToken, cartController.removeFromCart);

module.exports = router;

