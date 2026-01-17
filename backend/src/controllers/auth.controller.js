const authService = require('../services/auth.service');

/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 * 
 * Requirements: 1.1, 1.2, 3.1
 */

/**
 * Register a new user
 * POST /api/auth/register
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User's email
 * @param {string} req.body.password - User's password
 * @param {string} req.body.firstName - User's first name
 * @param {string} req.body.lastName - User's last name
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 1.1: Handles user registration requests
 */
async function register(req, res, next) {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    // Call auth service to register user
    const result = await authService.register({
      email,
      password,
      firstName,
      lastName,
      role
    });

    // Return success response with user and token
    res.status(201).json({
      success: true,
      data: {
        user: result.user,
        token: result.token
      },
      message: 'User registered successfully'
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

/**
 * Login user
 * POST /api/auth/login
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.email - User's email
 * @param {string} req.body.password - User's password
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 1.2: Handles user login requests
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Call auth service to login user
    const result = await authService.login(email, password);

    // Return success response with user and token
    res.status(200).json({
      success: true,
      data: {
        user: result.user,
        token: result.token
      },
      message: 'Login successful'
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

/**
 * Get current authenticated user
 * GET /api/auth/me
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.user - User object attached by auth middleware
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 3.1: Returns authenticated user's profile data
 */
async function getCurrentUser(req, res, next) {
  try {
    // User is already attached to req by auth middleware
    // Get fresh user data from database
    const user = await authService.getUserById(req.user.userId);

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Return user data
    res.status(200).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

module.exports = {
  register,
  login,
  getCurrentUser
};
