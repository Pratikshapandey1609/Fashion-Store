const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validationRules } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * Authentication Routes
 * Defines API endpoints for user authentication
 * 
 * Requirements: 1.1, 1.2, 3.1
 */

/**
 * POST /api/auth/register
 * Register a new user
 * 
 * Request body:
 * - email: string (required)
 * - password: string (required, min 8 chars)
 * - firstName: string (required)
 * - lastName: string (required)
 * - role: string (optional, defaults to 'customer')
 * 
 * Response:
 * - 201: User registered successfully with user object and JWT token
 * - 400: Validation error
 * - 409: Email already registered
 * 
 * Requirements: 1.1
 */
router.post('/register', validationRules.register, authController.register);

router.post('/login', validationRules.login, authController.login);

/**
 * GET /api/auth/me
 * Get current authenticated user's profile
 * Requires valid JWT token in Authorization header
 * 
 * Response:
 * - 200: User profile data
 * - 401: Not authenticated or invalid token
 * - 404: User not found
 * 
 * Requirements: 3.1
 */


router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;

