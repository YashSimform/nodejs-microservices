const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const validateRequest = require('../../../shared/middleware/validateRequest');
const { registerSchema, loginSchema } = require('../validators/authValidator');

router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/login', validateRequest(loginSchema), authController.login);
router.post('/verify', authController.verifyToken);

module.exports = router;

