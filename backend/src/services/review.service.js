const Review = require('../models/Review');
const Product = require('../models/Product');

/**
 * Create a new review for a product
 * @param {string} userId - ID of the user creating the review
 * @param {string} productId - ID of the product being reviewed
 * @param {number} rating - Rating value (1-5)
 * @param {string} comment - Review comment text
 * @returns {Promise<Object>} Created review with populated user data
 */
async function createReview(userId, productId, rating, comment) {
  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }

  // Check if user already reviewed this product
  const existingReview = await Review.findOne({ userId, productId });
  if (existingReview) {
    const error = new Error('You have already reviewed this product');
    error.statusCode = 409;
    throw error;
  }

  // Create the review
  const review = new Review({
    userId,
    productId,
    rating,
    comment,
    verifiedPurchase: false // TODO: Check if user purchased this product
  });

  await review.save();

  // Populate user information
  await review.populate('userId', 'firstName lastName');

  return review;
}

/**
 * Update an existing review
 * @param {string} reviewId - ID of the review to update
 * @param {string} userId - ID of the user attempting the update
 * @param {Object} updates - Fields to update (rating, comment)
 * @returns {Promise<Object>} Updated review
 */
async function updateReview(reviewId, userId, updates) {
  const review = await Review.findById(reviewId);

  if (!review) {
    const error = new Error('Review not found');
    error.statusCode = 404;
    throw error;
  }

  // Check ownership
  if (review.userId.toString() !== userId) {
    const error = new Error('You can only update your own reviews');
    error.statusCode = 403;
    throw error;
  }

  // Update allowed fields
  if (updates.rating !== undefined) {
    review.rating = updates.rating;
  }
  if (updates.comment !== undefined) {
    review.comment = updates.comment;
  }

  await review.save();
  await review.populate('userId', 'firstName lastName');

  return review;
}

/**
 * Delete a review
 * @param {string} reviewId - ID of the review to delete
 * @param {string} userId - ID of the user attempting the deletion
 * @returns {Promise<void>}
 */
async function deleteReview(reviewId, userId) {
  const review = await Review.findById(reviewId);

  if (!review) {
    const error = new Error('Review not found');
    error.statusCode = 404;
    throw error;
  }

  // Check ownership
  if (review.userId.toString() !== userId) {
    const error = new Error('You can only delete your own reviews');
    error.statusCode = 403;
    throw error;
  }

  await Review.findByIdAndDelete(reviewId);
}

/**
 * Get all reviews for a product with pagination
 * @param {string} productId - ID of the product
 * @param {Object} pagination - Pagination options { page, limit }
 * @returns {Promise<Object>} Reviews and pagination info
 */
async function getProductReviews(productId, pagination = {}) {
  const page = parseInt(pagination.page) || 1;
  const limit = parseInt(pagination.limit) || 10;
  const skip = (page - 1) * limit;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }

  const [reviews, total] = await Promise.all([
    Review.find({ productId })
      .populate('userId', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ productId })
  ]);

  return {
    reviews,
    total,
    page,
    pages: Math.ceil(total / limit)
  };
}

/**
 * Calculate average rating for a product
 * @param {string} productId - ID of the product
 * @returns {Promise<Object>} Rating statistics { rating, count }
 */
async function calculateProductRating(productId) {
  const reviews = await Review.find({ productId });

  if (reviews.length === 0) {
    return {
      rating: 0,
      count: 0
    };
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  return {
    rating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
    count: reviews.length
  };
}

module.exports = {
  createReview,
  updateReview,
  deleteReview,
  getProductReviews,
  calculateProductRating
};
