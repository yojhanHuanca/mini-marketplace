const express = require('express');
const categoryController = require('../controllers/category.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, authorizeRoles('CUSTOMER', 'ADMIN'), categoryController.getAllCategories);

module.exports = router;
