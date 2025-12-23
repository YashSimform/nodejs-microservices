const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const validateRequest = require('../../../shared/middleware/validateRequest');
const { createProductSchema, updateProductSchema } = require('../validators/productValidator');

router.post('/', validateRequest(createProductSchema), productController.createProduct);
router.get('/:productId', productController.getProduct);
router.get('/', productController.getAllProducts);
router.put('/:productId', validateRequest(updateProductSchema), productController.updateProduct);
router.delete('/:productId', productController.deleteProduct);

module.exports = router;
