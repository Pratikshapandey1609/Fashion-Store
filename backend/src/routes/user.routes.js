const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { validationRules, validationChains } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

router.get('/me', authenticate, userController.getProfile);

/**
 * PUT /api/users/me
 * Update current authenticated user's profile
 * Requires valid JWT token in Authorization header
 * 
 * Request body:
 * - firstName: string (optional)
 * - lastName: string (optional)
 * - email: string (optional)
 * 
 * Response:
 * - 200: Profile updated successfully with updated user object
 * - 400: Validation error
 * - 401: Not authenticated or invalid token
 * - 404: User not found
 * - 409: Email already in use
 * 
 * Requirements: 3.2
 */
router.put('/me', authenticate, validationRules.updateProfile, userController.updateProfile);

/**
 * PUT /api/users/me/password
 * Change current authenticated user's password
 * Requires valid JWT token in Authorization header
 * 
 * Request body:
 * - oldPassword: string (required)
 * - password: string (required, min 8 chars with uppercase, lowercase, and number)
 * 
 * Response:
 * - 200: Password changed successfully
 * - 400: Validation error
 * - 401: Not authenticated, invalid token, or incorrect old password
 * - 404: User not found
 * 
 * Requirements: 3.3
 */
router.put('/me/password', authenticate, validationRules.changePassword, userController.changePassword);

/**
 * GET /api/users
 * Get all users (admin only)
 * Requires valid JWT token with admin role in Authorization header
 * 
 * Query parameters:
 * - role: string (optional) - Filter by user role
 * - search: string (optional) - Search by name or email
 * - page: number (optional) - Page number (default: 1)
 * - limit: number (optional) - Items per page (default: 10)
 * 
 * Response:
 * - 200: List of users with pagination info
 * - 401: Not authenticated or invalid token
 * - 403: Insufficient permissions (not admin)
 * 
 * Requirements: 3.4
 */
router.get('/', authenticate, requireRole('admin'), userController.getAllUsers);

module.exports = router;
