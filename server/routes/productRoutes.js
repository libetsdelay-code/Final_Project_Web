const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, ensureActiveUser } = require('../middleware/auth');

router.get('/categories', productController.getCategories);
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);
router.post('/:id/ratings', authenticateToken, ensureActiveUser, productController.submitRating);
router.get('/:id/ratings', productController.getRatings);

module.exports = router;

