const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { validationRules } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');

/**
 * Shopping Cart Routes
 * Defines API endpoints for cart management
 * All routes require authentication
 * 
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */

/**
 * GET /api/cart
 * Get user's shopping cart with populated product details
 * Requires valid JWT token in Authorization header
 * 
 * Response:
 * - 200: Cart data with items and populated products
 * - 401: Not authenticated or invalid token
 * 
 * Requirements: 5.4
 */
router.get('/', authenticate, cartController.getCart);

/**
 * POST /api/cart/items
 * Add item to cart
 * If item already exists (same product and variant), quantity is increased (idempotent)
 * Requires valid JWT token in Authorization header
 * 
 * Request body:
 * - productId: string (required, MongoDB ObjectId)
 * - variantId: string (optional)
 * - quantity: number (required, positive integer)
 * 
 * Response:
 * - 200: Updated cart with populated products
 * - 400: Validation error
 * - 401: Not authenticated or invalid token
 * - 404: Product not found
 * 
 * Requirements: 5.1, 5.2
 */
router.post('/items', authenticate, validationRules.addToCart, cartController.addItem);

/**
 * PUT /api/cart/items/:productId
 * Update cart item quantity
 * Requires valid JWT token in Authorization header
 * 
 * URL params:
 * - productId: string (MongoDB ObjectId)
 * 
 * Request body:
 * - variantId: string (optional)
 * - quantity: number (required, positive integer)
 * 
 * Response:
 * - 200: Updated cart with populated products
 * - 400: Validation error
 * - 401: Not authenticated or invalid token
 * - 404: Cart or item not found
 * 
 * Requirements: 5.2
 */
router.put('/items/:productId', authenticate, validationRules.updateCartItem, cartController.updateItem);

/**
 * DELETE /api/cart/items/:productId
 * Remove item from cart
 * Requires valid JWT token in Authorization header
 * 
 * URL params:
 * - productId: string (MongoDB ObjectId)
 * 
 * Query params:
 * - variantId: string (optional)
 * 
 * Response:
 * - 200: Updated cart with populated products
 * - 401: Not authenticated or invalid token
 * - 404: Cart not found
 * 
 * Requirements: 5.3
 */
router.delete('/items/:productId', authenticate, cartController.removeItem);

/**
 * DELETE /api/cart
 * Clear all items from cart
 * Requires valid JWT token in Authorization header
 * 
 * Response:
 * - 200: Success message
 * - 401: Not authenticated or invalid token
 * - 404: Cart not found
 * 
 * Requirements: 5.5
 */
router.delete('/', authenticate, cartController.clearCart);

module.exports = router;
