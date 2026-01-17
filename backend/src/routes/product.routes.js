const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { validationRules, validationChains, handleValidationErrors } = require('../middleware/validation.middleware');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');
const { query, param } = require('express-validator');

/**
 * Product Routes
 * Defines API endpoints for product management
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */

/**
 * GET /api/products
 * Get all products with filtering, sorting, and pagination
 * 
 * Query parameters:
 * - category: string (optional) - Filter by category
 * - occasion: string (optional) - Filter by occasion
 * - minPrice: number (optional) - Minimum price filter
 * - maxPrice: number (optional) - Maximum price filter
 * - page: number (optional, default: 1) - Page number
 * - limit: number (optional, default: 20) - Items per page
 * - sort: string (optional) - Sort field (prefix with '-' for descending)
 * 
 * Response:
 * - 200: Products retrieved successfully with pagination metadata
 * - 400: Validation error
 * 
 * Requirements: 4.4
 */
router.get(
  '/',
  [
    query('category')
      .optional()
      .trim()
      .isString()
      .withMessage('Category must be a string'),
    query('occasion')
      .optional()
      .trim()
      .isString()
      .withMessage('Occasion must be a string'),
    query('minPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Minimum price must be a non-negative number'),
    query('maxPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Maximum price must be a non-negative number'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('sort')
      .optional()
      .isString()
      .withMessage('Sort must be a string'),
    query('search')
      .optional()
      .trim()
      .isString()
      .withMessage('Search must be a string'),
    handleValidationErrors
  ],
  productController.getProducts
);

/**
 * GET /api/products/:id
 * Get a single product by ID
 * 
 * Path parameters:
 * - id: string (required) - Product ID
 * 
 * Response:
 * - 200: Product retrieved successfully
 * - 400: Invalid product ID format
 * - 404: Product not found
 * 
 * Requirements: 4.5
 */
router.get(
  '/:id',
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid product ID format'),
    handleValidationErrors
  ],
  productController.getProductById
);

/**
 * POST /api/products
 * Create a new product (admin or seller)
 * 
 * Request body:
 * - name: string (required) - Product name
 * - description: string (required) - Product description
 * - category: string (required) - Product category
 * - price: number (required) - Product price
 * - images: array (optional) - Array of image URLs
 * - variants: array (optional) - Array of product variants
 * - occasions: array (optional) - Array of occasions
 * 
 * Response:
 * - 201: Product created successfully
 * - 400: Validation error
 * - 401: Not authenticated
 * - 403: Not authorized (admin or seller only)
 * 
 * Requirements: 4.1
 */
router.post(
  '/',
  authenticate,
  requireRole('admin', 'seller'),
  validationRules.createProduct,
  productController.createProduct
);

/**
 * PUT /api/products/:id
 * Update an existing product (admin or seller - sellers can only update their own products)
 * 
 * Path parameters:
 * - id: string (required) - Product ID
 * 
 * Request body:
 * - name: string (optional) - Product name
 * - description: string (optional) - Product description
 * - category: string (optional) - Product category
 * - price: number (optional) - Product price
 * - images: array (optional) - Array of image URLs
 * - variants: array (optional) - Array of product variants
 * - occasions: array (optional) - Array of occasions
 * 
 * Response:
 * - 200: Product updated successfully
 * - 400: Validation error
 * - 401: Not authenticated
 * - 403: Not authorized (admin or seller only)
 * - 404: Product not found
 * 
 * Requirements: 4.2
 */
router.put(
  '/:id',
  authenticate,
  requireRole('admin', 'seller'),
  validationRules.updateProduct,
  productController.updateProduct
);

/**
 * DELETE /api/products/:id
 * Delete a product (admin only)
 * 
 * Path parameters:
 * - id: string (required) - Product ID
 * 
 * Response:
 * - 200: Product deleted successfully
 * - 400: Invalid product ID format
 * - 401: Not authenticated
 * - 403: Not authorized (admin only)
 * - 404: Product not found
 * 
 * Requirements: 4.3
 */
router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid product ID format'),
    handleValidationErrors
  ],
  productController.deleteProduct
);

module.exports = router;
