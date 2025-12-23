const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const validateRequest = require('../../../shared/middleware/validateRequest');
const { authenticateToken } = require('../../../shared/middleware/auth');
const { internalServiceAuth } = require('../../../shared/middleware/internalServiceAuth');
const { createUserSchema, updateUserSchema } = require('../validators/userValidator');

// POST /api/users - Allow internal service calls (from Auth Service) or authenticated users
router.post('/', 
  internalServiceAuth,
  validateRequest(createUserSchema), 
  userController.createUser
);

// All other routes require authentication
router.use(authenticateToken);

router.get('/:userId', userController.getUser);
router.get('/', userController.getAllUsers);
router.put('/:userId', validateRequest(updateUserSchema), userController.updateUser);
router.delete('/:userId', userController.deleteUser);

module.exports = router;

