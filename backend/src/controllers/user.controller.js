const userService = require('../services/user.service');
const authService = require('../services/auth.service');

/**
 * User Controller
 * Handles HTTP requests for user management endpoints
 * 
 * Requirements: 3.1, 3.2, 3.3, 3.4
 */

/**
 * Get current user's profile
 * GET /api/users/me
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.user - User object attached by auth middleware
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 3.1: Returns authenticated user's profile data
 */
async function getProfile(req, res, next) {
  try {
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

/**
 * Update current user's profile
 * PUT /api/users/me
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.user - User object attached by auth middleware
 * @param {Object} req.body - Request body
 * @param {string} [req.body.firstName] - User's first name
 * @param {string} [req.body.lastName] - User's last name
 * @param {string} [req.body.email] - User's email
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 3.2: Validates and saves profile changes
 */
async function updateProfile(req, res, next) {
  try {
    const userId = req.user.userId;
    const updates = req.body;

    // Call user service to update profile
    const user = await userService.updateUser(userId, updates);

    // Return success response with updated user
    res.status(200).json({
      success: true,
      data: {
        user
      },
      message: 'Profile updated successfully'
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

/**
 * Change current user's password
 * PUT /api/users/me/password
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.user - User object attached by auth middleware
 * @param {Object} req.body - Request body
 * @param {string} req.body.oldPassword - Current password
 * @param {string} req.body.password - New password
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 3.3: Verifies old password before updating to new password
 */
async function changePassword(req, res, next) {
  try {
    const userId = req.user.userId;
    const { oldPassword, password: newPassword } = req.body;

    // Call user service to change password
    await userService.changePassword(userId, oldPassword, newPassword);

    // Return success response
    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

/**
 * Get all users (admin only)
 * GET /api/users
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.query - Query parameters
 * @param {string} [req.query.role] - Filter by role
 * @param {string} [req.query.search] - Search by name or email
 * @param {number} [req.query.page] - Page number
 * @param {number} [req.query.limit] - Items per page
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 3.4: Returns all users with filtering and pagination
 */
async function getAllUsers(req, res, next) {
  try {
    const { role, search, page, limit } = req.query;

    // Build filters and pagination
    const filters = {};
    if (role) filters.role = role;
    if (search) filters.search = search;

    const pagination = {};
    if (page) pagination.page = parseInt(page);
    if (limit) pagination.limit = parseInt(limit);

    // Call user service to get all users
    const result = await userService.getAllUsers(filters, pagination);

    // Return success response with users
    res.status(200).json({
      success: true,
      data: {
        users: result.users,
        pagination: {
          total: result.total,
          page: result.page,
          pages: result.pages
        }
      }
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getAllUsers
};
