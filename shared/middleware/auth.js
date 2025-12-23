const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  console.log('authHeader', authHeader);
  const token = authHeader || authHeader.split(' ')[1];
  console.log('token', token);

  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Access token required'
      }
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      logger.error('JWT verification failed:', err);
      return res.status(403).json({
        success: false,
        error: {
          message: 'Invalid or expired token'
        }
      });
    }

    req.user = user;
    next();
  });
};

module.exports = { authenticateToken };

