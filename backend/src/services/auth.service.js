const User = require('../models/User');
const { hashPassword, verifyPassword } = require('./password.service');
const { generateToken } = require('../utils/jwt.util');

/**
 * Authentication Service
 * Handles user registration, login, and user retrieval
 * 
 * Requirements: 1.1, 1.2, 1.3, 1.6
 */

/**
 * Register a new user with hashed password
 * 
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User's email address
 * @param {string} userData.password - User's plaintext password
 * @param {string} userData.firstName - User's first name
 * @param {string} userData.lastName - User's last name
 * @param {string} [userData.role='customer'] - User's role (customer or admin)
 * @returns {Promise<Object>} Object containing user and token
 * @throws {Error} If registration fails or email already exists
 * 
 * Requirements:
 * - 1.1: Creates new user account with hashed password
 * - 1.6: Handles duplicate email errors
 */
async function register(userData) {
  try {
    const { email, password, firstName, lastName, role = 'customer' } = userData;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      throw new Error('Email, password, firstName, and lastName are required');
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      const error = new Error('Email already registered');
      error.code = 'DUPLICATE_EMAIL';
      error.statusCode = 409;
      throw error;
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const user = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
      role
    });

    await user.save();

    // Generate JWT token
    const token = generateToken(user._id.toString(), user.role);

    // Return user (password excluded by toJSON) and token
    return {
      user: user.toJSON(),
      token
    };
  } catch (error) {
    // Re-throw with appropriate error handling
    if (error.code === 11000) {
      // MongoDB duplicate key error
      const duplicateError = new Error('Email already registered');
      duplicateError.code = 'DUPLICATE_EMAIL';
      duplicateError.statusCode = 409;
      throw duplicateError;
    }
    throw error;
  }
}

/**
 * Login user with email and password
 * 
 * @param {string} email - User's email address
 * @param {string} password - User's plaintext password
 * @returns {Promise<Object>} Object containing user and token
 * @throws {Error} If credentials are invalid
 * 
 * Requirements:
 * - 1.2: Verifies credentials and returns JWT token
 * - 1.3: Rejects invalid passwords with authentication error
 */
async function login(email, password) {
  try {
    // Validate inputs
    if (!email || !password) {
      const error = new Error('Email and password are required');
      error.statusCode = 400;
      throw error;
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      const error = new Error('Invalid email or password');
      error.code = 'INVALID_CREDENTIALS';
      error.statusCode = 401;
      throw error;
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      const error = new Error('Invalid email or password');
      error.code = 'INVALID_CREDENTIALS';
      error.statusCode = 401;
      throw error;
    }

    // Generate JWT token
    const token = generateToken(user._id.toString(), user.role);

    // Return user (password excluded by toJSON) and token
    return {
      user: user.toJSON(),
      token
    };
  } catch (error) {
    throw error;
  }
}

/**
 * Get user by ID for token validation
 * 
 * @param {string} userId - User's ID
 * @returns {Promise<Object|null>} User object or null if not found
 * 
 * Requirements:
 * - 1.4: Supports token validation by retrieving user info
 */
async function getUserById(userId) {
  try {
    if (!userId) {
      return null;
    }

    const user = await User.findById(userId);
    if (!user) {
      return null;
    }

    // Return user without password (handled by toJSON)
    return user.toJSON();
  } catch (error) {
    // If invalid ObjectId format or other error, return null
    return null;
  }
}

module.exports = {
  register,
  login,
  getUserById
};
