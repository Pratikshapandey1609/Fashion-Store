const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { validationRules, validationChains } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

/**
 * Order Management Routes
 * Defines API endpoints for order creation and management
 * Customer routes require authentication
 * Admin routes require authentication and admin role
 * 
 * Requirements: 6.1, 6.3, 6.4, 6.5
 */

/**
 * POST /api/orders
 * Create a new order from user's cart
 * Captures cart items with product snapshots and clears cart
 * Requires valid JWT token in Authorization header
 * 
 * Request body:
 * - shippingAddress: object (required)
 *   - street: string (required)
 *   - city: string (required)
 *   - state: string (required)
 *   - zipCode: string (required, format: 12345 or 12345-6789)
 *   - country: string (required)
 * 
 * Response:
 * - 201: Order created successfully with order details
 * - 400: Validation error or empty cart
 * - 401: Not authenticated or invalid token
 * - 404: Cart not found
 * 
 * Requirements: 6.1
 */
router.post('/', authenticate, validationRules.createOrder, orderController.createOrder);

/**
 * GET /api/orders
 * Get authenticated user's order history
 * Requires valid JWT token in Authorization header
 * Supports pagination
 * 
 * Query params:
 * - page: number (optional, default: 1, min: 1)
 * - limit: number (optional, default: 10, min: 1, max: 100)
 * 
 * Response:
 * - 200: List of user's orders with pagination metadata
 * - 401: Not authenticated or invalid token
 * 
 * Requirements: 6.3
 */
router.get('/', authenticate, ...validationChains.pagination(), orderController.getUserOrders);

/**
 * GET /api/orders/:id
 * Get specific order details by order ID
 * User can only access their own orders (unless admin)
 * Requires valid JWT token in Authorization header
 * 
 * URL params:
 * - id: string (MongoDB ObjectId)
 * 
 * Response:
 * - 200: Order details with items and shipping information
 * - 401: Not authenticated or invalid token
 * - 403: Order belongs to different user
 * - 404: Order not found
 * 
 * Requirements: 6.4
 */
router.get('/:id', authenticate, validationChains.objectId('id'), orderController.getOrderById);

/**
 * GET /api/admin/orders
 * Get all orders (admin only)
 * Requires valid JWT token with admin role
 * Supports filtering and pagination
 * 
 * Query params:
 * - status: string (optional, filter by order status)
 * - page: number (optional, default: 1, min: 1)
 * - limit: number (optional, default: 10, min: 1, max: 100)
 * 
 * Response:
 * - 200: List of all orders with pagination metadata
 * - 401: Not authenticated or invalid token
 * - 403: User is not an admin
 * 
 * Requirements: 6.5
 */
router.get('/admin/orders', authenticate, requireRole('admin'), ...validationChains.pagination(), orderController.getAllOrders);

/**
 * PUT /api/admin/orders/:id/status
 * Update order status (admin only)
 * Requires valid JWT token with admin role
 * 
 * URL params:
 * - id: string (MongoDB ObjectId)
 * 
 * Request body:
 * - status: string (required, one of: pending, processing, shipped, delivered, cancelled)
 * 
 * Response:
 * - 200: Updated order with new status
 * - 400: Validation error or invalid status
 * - 401: Not authenticated or invalid token
 * - 403: User is not an admin
 * - 404: Order not found
 * 
 * Requirements: 6.5
 */
router.put('/admin/orders/:id/status', authenticate, requireRole('admin'), validationRules.updateOrderStatus, orderController.updateOrderStatus);

module.exports = router;
