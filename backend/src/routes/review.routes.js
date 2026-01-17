const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { body, param, query } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation.middleware');

// Validation rules
const createReviewValidation = [
  param('productId').isMongoId().withMessage('Invalid product ID'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
  handleValidationErrors
];

const updateReviewValidation = [
  param('id').isMongoId().withMessage('Invalid review ID'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment')
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
  handleValidationErrors
];

const getReviewsValidation = [
  param('productId').isMongoId().withMessage('Invalid product ID'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

const deleteReviewValidation = [
  param('id').isMongoId().withMessage('Invalid review ID'),
  handleValidationErrors
];

// Routes for product reviews
router.post(
  '/products/:productId/reviews',
  authenticate,
  createReviewValidation,
  reviewController.createReview
);

router.get(
  '/products/:productId/reviews',
  getReviewsValidation,
  reviewController.getProductReviews
);

// Routes for individual reviews
router.put(
  '/reviews/:id',
  authenticate,
  updateReviewValidation,
  reviewController.updateReview
);

router.delete(
  '/reviews/:id',
  authenticate,
  deleteReviewValidation,
  reviewController.deleteReview
);

module.exports = router;
