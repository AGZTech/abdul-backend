const express = require('express');
const router = express.Router();
const productController = require('./controllers/product.controller');
const { protect } = require('../../middlewares/auth');

/**
 * Product Routes
 * Base path: /api/products
 */

router.post('/', protect, productController.createProduct);
router.get('/', protect, productController.getAllProducts);
router.get('/:id', protect, productController.getProductById);
router.put('/:id', protect, productController.updateProduct);
router.delete('/:id', protect, productController.deleteProduct);

module.exports = router;
