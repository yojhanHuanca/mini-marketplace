const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.use(authenticateToken);
router.get('/', authorizeRoles('CUSTOMER', 'ADMIN'), productController.getAllProducts);
router.get('/:id', authorizeRoles('CUSTOMER', 'ADMIN'), productController.getProductById);
router.post('/', authorizeRoles('ADMIN'), productController.createProduct);
router.put('/:id', authorizeRoles('ADMIN'), productController.updateProduct);
router.delete('/:id', authorizeRoles('ADMIN'), productController.deleteProduct);

module.exports = router;
