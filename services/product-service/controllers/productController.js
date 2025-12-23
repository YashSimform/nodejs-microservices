const logger = require('../../../shared/utils/logger');

// Helper function to ensure table exists
const ensureTableExists = async (pool) => {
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
  } catch (error) {
    logger.error('Failed to create products table:', error);
    throw error;
  }
};

// Helper function to handle table missing errors
const handleTableError = async (pool, error, operation) => {
  // PostgreSQL error code for "relation does not exist"
  if (error.code === '42P01' || error.message.includes('does not exist')) {
    logger.warn('Products table does not exist, creating it...');
    await ensureTableExists(pool);
    // Retry the operation after creating the table
    return await operation();
  }
  throw error;
};

const createProduct = async (req, res, next) => {
  const pool = req.app.locals.pool;
  try {
    const { productId, name, description, price, stock } = req.body;

    const operation = async () => {
      return await pool.query(
        `INSERT INTO products (product_id, name, description, price, stock) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
        [productId, name, description, price, stock || 0]
      );
    };

    let result;
    try {
      result = await operation();
    } catch (error) {
      // If table doesn't exist, create it and retry
      result = await handleTableError(pool, error, operation);
    }

    logger.info(`Product created: ${productId}`);
    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: {
          message: 'Product already exists'
        }
      });
    }
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  const pool = req.app.locals.pool;
  try {
    const { productId } = req.params;

    const operation = async () => {
      return await pool.query(
        'SELECT * FROM products WHERE product_id = $1',
        [productId]
      );
    };

    let result;
    try {
      result = await operation();
    } catch (error) {
      // If table doesn't exist, create it and retry
      result = await handleTableError(pool, error, operation);
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  const pool = req.app.locals.pool;
  try {
    const operation = async () => {
      return await pool.query(
        'SELECT * FROM products ORDER BY created_at DESC'
      );
    };

    let result;
    try {
      result = await operation();
    } catch (error) {
      // If table doesn't exist, create it and retry
      result = await handleTableError(pool, error, operation);
    }

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  const pool = req.app.locals.pool;
  try {
    const { productId } = req.params;
    const { name, description, price, stock } = req.body;

    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(name);
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(description);
    }
    if (price !== undefined) {
      updates.push(`price = $${paramCount++}`);
      values.push(price);
    }
    if (stock !== undefined) {
      updates.push(`stock = $${paramCount++}`);
      values.push(stock);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'No fields to update'
        }
      });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(productId);

    const operation = async () => {
      return await pool.query(
        `UPDATE products 
         SET ${updates.join(', ')} 
         WHERE product_id = $${paramCount} 
         RETURNING *`,
        values
      );
    };

    let result;
    try {
      result = await operation();
    } catch (error) {
      // If table doesn't exist, create it and retry
      result = await handleTableError(pool, error, operation);
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    logger.info(`Product updated: ${productId}`);
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  const pool = req.app.locals.pool;
  try {
    const { productId } = req.params;

    const operation = async () => {
      return await pool.query(
        'DELETE FROM products WHERE product_id = $1 RETURNING *',
        [productId]
      );
    };

    let result;
    try {
      result = await operation();
    } catch (error) {
      // If table doesn't exist, create it and retry
      result = await handleTableError(pool, error, operation);
    }

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    logger.info(`Product deleted: ${productId}`);
    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getProduct,
  getAllProducts,
  updateProduct,
  deleteProduct
};

