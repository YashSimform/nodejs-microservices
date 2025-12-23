const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

// Middleware to verify internal service calls OR JWT token
// In production, use a more secure method like API keys or service mesh
const internalServiceAuth = (req, res, next) => {
  const internalKey = req.headers['x-internal-service-key'];
  const expectedKey = process.env.INTERNAL_SERVICE_KEY || 'internal-service-key-change-in-production';
  const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

  // Check for internal service key first
  if (internalKey === expectedKey) {
    req.isInternalService = true;
    return next();
  }

  // If no internal key, check for JWT token
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({
          success: false,
          error: {
            message: 'Invalid or expired token'
          }
        });
      }
      req.user = user;
      req.isInternalService = false;
      next();
    });
  } else {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Authentication required: Provide internal service key or JWT token'
      }
    });
  }
};

module.exports = { internalServiceAuth };

