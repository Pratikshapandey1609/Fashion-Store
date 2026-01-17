const reviewService = require('../services/review.service');

/**
 * Create a new review for a product
 * POST /api/products/:productId/reviews
 */
async function createReview(req, res, next) {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.userId;

    const review = await reviewService.createReview(userId, productId, rating, comment);

    res.status(201).json({
      success: true,
      review
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all reviews for a product
 * GET /api/products/:productId/reviews
 */
async function getProductReviews(req, res, next) {
  try {
    const { productId } = req.params;
    const { page, limit } = req.query;

    const result = await reviewService.getProductReviews(productId, { page, limit });

    res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update a review
 * PUT /api/reviews/:id
 */
async function updateReview(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { rating, comment } = req.body;

    const review = await reviewService.updateReview(id, userId, { rating, comment });

    res.status(200).json({
      success: true,
      review
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a review
 * DELETE /api/reviews/:id
 */
async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    await reviewService.deleteReview(id, userId);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview
};
