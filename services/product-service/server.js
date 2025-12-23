require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const logger = require('../../shared/utils/logger');
const errorHandler = require('../../shared/middleware/errorHandler');
const { authenticateToken } = require('../../shared/middleware/auth');
const productRoutes = require('./routes/productRoutes');

const app = express();
const PORT = process.env.PRODUCT_SERVICE_PORT || 3003;

// PostgreSQL connection pool
const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: process.env.POSTGRES_PORT || 5432,
  database: process.env.POSTGRES_DB || 'microservices_db',
  user: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Initialize database tables
const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        product_id VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        stock INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    logger.info('Products table initialized');
    return true;
  } catch (error) {
    logger.error('Database initialization error:', error);
    return false;
  }
};

// Ensure table exists (can be called as fallback)
const ensureTableExists = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        product_id VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10, 2) NOT NULL,
        stock INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    logger.info('Products table ensured');
    return true;
  } catch (error) {
    logger.error('Error ensuring products table exists:', error);
    return false;
  }
};

// Make ensureTableExists available to controllers
app.locals.ensureTableExists = ensureTableExists;

// Make pool available to routes
app.locals.pool = pool;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/products', authenticateToken, productRoutes);

// Health check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ 
      status: 'OK', 
      service: 'product-service',
      database: 'connected'
    });
  } catch (error) {
    res.json({ 
      status: 'ERROR', 
      service: 'product-service',
      database: 'disconnected'
    });
  }
});

// Error handling
app.use(errorHandler);

// Start server after database initialization
const startServer = async () => {
  try {
    // Test connection
    await pool.query('SELECT NOW()');
    logger.info('Connected to PostgreSQL');
    
    // Initialize products table
    await initializeDatabase();
    
    // Start listening
    app.listen(PORT, () => {
      logger.info(`Product Service running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;

