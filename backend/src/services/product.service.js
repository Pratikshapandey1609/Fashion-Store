const Product = require('../models/Product');

/**
 * Create a new product (admin only)
 * @param {Object} productData - Product data
 * @returns {Promise<Object>} Created product
 */
async function createProduct(productData) {
  const product = new Product(productData);
  await product.save();
  return product;
}

/**
 * Update an existing product (admin only)
 * @param {string} productId - Product ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated product
 */
async function updateProduct(productId, updates) {
  const product = await Product.findByIdAndUpdate(
    productId,
    updates,
    { new: true, runValidators: true }
  );
  
  if (!product) {
    throw new Error('Product not found');
  }
  
  return product;
}

/**
 * Delete a product (admin only)
 * @param {string} productId - Product ID
 * @returns {Promise<void>}
 */
async function deleteProduct(productId) {
  const product = await Product.findByIdAndDelete(productId);
  
  if (!product) {
    throw new Error('Product not found');
  }
}

/**
 * Get a product by ID with populated reviews
 * @param {string} productId - Product ID
 * @returns {Promise<Object|null>} Product or null if not found
 */
async function getProductById(productId) {
  const Review = require('./review.service');
  
  const product = await Product.findById(productId)
    .populate({
      path: 'reviews',
      select: 'rating comment userId createdAt verifiedPurchase',
      populate: {
        path: 'userId',
        select: 'firstName lastName'
      }
    });
  
  if (!product) {
    return null;
  }
  
  // Calculate and attach rating
  const ratingData = await Review.calculateProductRating(productId);
  product._rating = ratingData.rating;
  product._reviewCount = ratingData.count;
  
  return product;
}

/**
 * Get products with filtering, sorting, and pagination
 * @param {Object} filters - Filter criteria (category, occasion, minPrice, maxPrice, featured, search, isApproved)
 * @param {Object} sort - Sort criteria
 * @param {Object} pagination - Pagination options (page, limit)
 * @returns {Promise<Object>} Products and metadata
 */
async function getProducts(filters = {}, sort = {}, pagination = {}) {
  const { category, occasion, minPrice, maxPrice, featured, search, isApproved } = filters;
  const { page = 1, limit = 20 } = pagination;
  
  // Build query
  const query = {};
  
  if (category) {
    query.category = category;
  }
  
  if (occasion) {
    query.occasions = occasion;
  }
  
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) {
      query.price.$gte = minPrice;
    }
    if (maxPrice !== undefined) {
      query.price.$lte = maxPrice;
    }
  }
  
  // Filter by approval status
  if (isApproved !== undefined) {
    query.isApproved = isApproved;
  }
  
  // Search functionality
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Calculate pagination
  const skip = (page - 1) * limit;
  
  // Execute query with pagination
  const [products, total] = await Promise.all([
    Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(query)
  ]);
  
  return {
    products,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / limit)
  };
}

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  getProducts
};
