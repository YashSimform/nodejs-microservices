require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const logger = require('../shared/utils/logger');
const errorHandler = require('../shared/middleware/errorHandler');

const app = express();
const PORT = process.env.GATEWAY_PORT || 3000;

// Service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3002';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3003';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'api-gateway',
    timestamp: new Date().toISOString()
  });
});

// Proxy to Auth Service
app.use('/api/auth', createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth': '/api/auth'
  },
  onError: (err, req, res) => {
    logger.error('Auth Service proxy error:', err.message);
    res.status(503).json({
      success: false,
      error: {
        message: 'Auth service unavailable'
      }
    });
  }
}));

// Proxy to User Service
app.use('/api/users', createProxyMiddleware({
  target: USER_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/users': '/api/users'
  },
  onError: (err, req, res) => {
    logger.error('User Service proxy error:', err.message);
    res.status(503).json({
      success: false,
      error: {
        message: 'User service unavailable'
      }
    });
  }
}));

// Proxy to Product Service
app.use('/api/products', createProxyMiddleware({
  target: PRODUCT_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/products': '/api/products'
  },
  onError: (err, req, res) => {
    logger.error('Product Service proxy error:', err.message);
    res.status(503).json({
      success: false,
      error: {
        message: 'Product service unavailable'
      }
    });
  }
}));

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
  logger.info(`Proxying to:`);
  logger.info(`  - Auth Service: ${AUTH_SERVICE_URL}`);
  logger.info(`  - User Service: ${USER_SERVICE_URL}`);
  logger.info(`  - Product Service: ${PRODUCT_SERVICE_URL}`);
});

module.exports = app;

