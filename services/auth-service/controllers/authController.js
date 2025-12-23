const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const logger = require('../../../shared/utils/logger');
const AuthUser = require('../models/AuthUser');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://localhost:3002';

const register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    // Check if user already exists
    const existingUser = await AuthUser.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          message: 'User already exists'
        }
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate unique userId
    const userId = Date.now().toString() + Math.random().toString(36).substr(2, 9);

    // Create auth user in MongoDB
    const authUser = new AuthUser({
      userId,
      email,
      password: hashedPassword,
      name
    });

    await authUser.save();
    logger.info(`Auth user created in MongoDB: ${userId}`);

    // Create user profile in User Service (MongoDB)
    try {
      const internalServiceKey = process.env.INTERNAL_SERVICE_KEY || 'internal-service-key-change-in-production';
      await axios.post(`${USER_SERVICE_URL}/api/users`, {
        userId: authUser.userId,
        email: authUser.email,
        name: authUser.name
      }, {
        headers: {
          'x-internal-service-key': internalServiceKey
        }
      });
      logger.info(`User profile created in User Service: ${authUser.userId}`);
    } catch (error) {
      logger.error('Failed to create user in User Service:', error.message);
      // Continue even if User Service fails - auth user is already created
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: authUser.userId, email: authUser.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: authUser.userId,
          email: authUser.email,
          name: authUser.name
        }
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: {
          message: 'User already exists'
        }
      });
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user in MongoDB
    const authUser = await AuthUser.findOne({ email });
    if (!authUser) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid credentials'
        }
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, authUser.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid credentials'
        }
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: authUser.userId, email: authUser.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: authUser.userId,
          email: authUser.email,
          name: authUser.name
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token required'
        }
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({
      success: true,
      data: {
        user: decoded
      }
    });
  } catch (error) {
    res.status(403).json({
      success: false,
      error: {
        message: 'Invalid or expired token'
      }
    });
  }
};

module.exports = {
  register,
  login,
  verifyToken
};

