const productService = require('../services/product.service');

/**
 * Product Controller
 * Handles HTTP requests for product endpoints
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */

/**
 * Get all products with filtering, sorting, and pagination
 * GET /api/products
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.query - Query parameters
 * @param {string} req.query.category - Filter by category
 * @param {string} req.query.occasion - Filter by occasion
 * @param {number} req.query.minPrice - Minimum price filter
 * @param {number} req.query.maxPrice - Maximum price filter
 * @param {number} req.query.page - Page number
 * @param {number} req.query.limit - Items per page
 * @param {string} req.query.sort - Sort field and order
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 4.4: Returns products with filtering, sorting, and pagination support
 */
async function getProducts(req, res, next) {
  try {
    const { category, occasion, minPrice, maxPrice, page, limit, sort, search } = req.query;
    
    // Build filters
    const filters = {};
    if (category) filters.category = category;
    if (occasion) filters.occasion = occasion;
    if (minPrice) filters.minPrice = parseFloat(minPrice);
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
    if (search) filters.search = search;
    
    // Only show approved products to non-admin users
    // If user is not authenticated or not an admin, filter by isApproved
    if (!req.user || req.user.role !== 'admin') {
      filters.isApproved = true;
    }
    
    // Build sort
    const sortOptions = {};
    if (sort) {
      // Parse sort string (e.g., "price" or "-price" for descending)
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      const sortOrder = sort.startsWith('-') ? -1 : 1;
      sortOptions[sortField] = sortOrder;
    }
    
    // Build pagination
    const pagination = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20
    };
    
    // Get products from service
    const result = await productService.getProducts(filters, sortOptions, pagination);
    
    // Return success response
    res.status(200).json({
      success: true,
      data: result,
      message: 'Products retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get a single product by ID
 * GET /api/products/:id
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - Product ID
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 4.5: Returns complete product details including variants and reviews
 */
async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    
    // Get product from service
    const product = await productService.getProductById(id);
    
    if (!product) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }
    
    // Return success response
    res.status(200).json({
      success: true,
      data: {
        product
      },
      message: 'Product retrieved successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new product (admin or seller)
 * POST /api/products
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.body - Product data
 * @param {Object} req.user - Authenticated user
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 4.1: Validates and stores product data in database
 */
async function createProduct(req, res, next) {
  try {
    const productData = req.body;
    
    // If user is a seller, set sellerId and mark as pending approval
    if (req.user.role === 'seller') {
      productData.sellerId = req.user.userId;
      productData.isApproved = false; // Seller products need approval
    } else if (req.user.role === 'admin') {
      // Admin products are auto-approved
      productData.isApproved = true;
      productData.approvedAt = new Date();
      productData.approvedBy = req.user.userId;
    }
    
    // Create product via service
    const product = await productService.createProduct(productData);
    
    // Return success response
    res.status(201).json({
      success: true,
      data: {
        product
      },
      message: 'Product created successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update an existing product (admin or seller)
 * PUT /api/products/:id
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - Product ID
 * @param {Object} req.body - Updated product data
 * @param {Object} req.user - Authenticated user
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 4.2: Validates changes and updates database
 */
async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // If user is a seller, verify they own the product
    if (req.user.role === 'seller') {
      const product = await productService.getProductById(id);
      
      if (!product) {
        const error = new Error('Product not found');
        error.statusCode = 404;
        throw error;
      }
      
      // Check if seller owns this product
      if (product.sellerId?.toString() !== req.user.userId) {
        const error = new Error('You can only update your own products');
        error.statusCode = 403;
        throw error;
      }
      
      // Mark as pending approval after edit
      updates.isApproved = false;
    }
    
    // Update product via service
    const product = await productService.updateProduct(id, updates);
    
    // Return success response
    res.status(200).json({
      success: true,
      data: {
        product
      },
      message: 'Product updated successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a product (admin only)
 * DELETE /api/products/:id
 * 
 * @param {Object} req - Express request object
 * @param {string} req.params.id - Product ID
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * Requirements:
 * - 4.3: Removes product from database
 */
async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    
    // Delete product via service
    await productService.deleteProduct(id);
    
    // Return success response
    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
