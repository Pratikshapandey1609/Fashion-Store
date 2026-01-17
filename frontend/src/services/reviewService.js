import api from './api';

/**
 * Create a new review for a product
 * @param {string} productId - Product ID
 * @param {number} rating - Rating (1-5)
 * @param {string} comment - Review comment
 * @returns {Promise<Object>} Created review
 */
export const createReview = async (productId, rating, comment) => {
  const response = await api.post(`/products/${productId}/reviews`, {
    rating,
    comment
  });
  return response.data.review;
};

/**
 * Get all reviews for a product
 * @param {string} productId - Product ID
 * @param {Object} params - Query parameters (page, limit)
 * @returns {Promise<Object>} Reviews data with pagination
 */
export const getProductReviews = async (productId, params = {}) => {
  const response = await api.get(`/products/${productId}/reviews`, { params });
  return response.data;
};

/**
 * Update a review
 * @param {string} reviewId - Review ID
 * @param {Object} data - Update data (rating, comment)
 * @returns {Promise<Object>} Updated review
 */
export const updateReview = async (reviewId, data) => {
  const response = await api.put(`/reviews/${reviewId}`, data);
  return response.data.review;
};

/**
 * Delete a review
 * @param {string} reviewId - Review ID
 * @returns {Promise<Object>} Success message
 */
export const deleteReview = async (reviewId) => {
  const response = await api.delete(`/reviews/${reviewId}`);
  return response.data;
};
