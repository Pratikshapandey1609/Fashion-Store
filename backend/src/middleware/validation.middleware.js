const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware to handle validation results
 * Returns 400 with detailed validation errors if validation fails
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        type: 'ValidationError',
        message: 'Validation failed',
        details: errors.array().map(err => ({
          field: err.path || err.param,
          message: err.msg
        }))
      }
    });
  }
  
  next();
};

/**
 * Reusable validation chains for common fields
 */
const validationChains = {
  // Email validation
  email: () => 
    body('email')
      .trim()
      .isEmail()
      .withMessage('Invalid email format')
      .normalizeEmail(),
  
  // Password validation (for registration/change password)
  password: () =>
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  
  // Password validation (for login - less strict)
  loginPassword: () =>
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
  
  // Name validation
  firstName: () =>
    body('firstName')
      .trim()
      .notEmpty()
      .withMessage('First name is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('First name must be between 2 and 50 characters'),
  
  lastName: () =>
    body('lastName')
      .trim()
      .notEmpty()
      .withMessage('Last name is required')
      .isLength({ min: 2, max: 50 })
      .withMessage('Last name must be between 2 and 50 characters'),
  
  // MongoDB ObjectId validation
  objectId: (paramName = 'id') =>
    param(paramName)
      .isMongoId()
      .withMessage(`Invalid ${paramName} format`),
  
  // Product validation
  productName: () =>
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Product name is required')
      .isLength({ min: 3, max: 200 })
      .withMessage('Product name must be between 3 and 200 characters'),
  
  productDescription: () =>
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Product description is required')
      .isLength({ min: 10, max: 2000 })
      .withMessage('Product description must be between 10 and 2000 characters'),
  
  productCategory: () =>
    body('category')
      .trim()
      .notEmpty()
      .withMessage('Product category is required'),
  
  productPrice: () =>
    body('price')
      .isFloat({ min: 0.01 })
      .withMessage('Price must be a positive number'),
  
  // Cart validation
  quantity: () =>
    body('quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be a positive integer'),
  
  // Review validation
  rating: () =>
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
  
  reviewComment: () =>
    body('comment')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Comment must not exceed 1000 characters'),
  
  // Order validation
  shippingAddress: () => [
    body('shippingAddress.street')
      .trim()
      .notEmpty()
      .withMessage('Street address is required'),
    body('shippingAddress.city')
      .trim()
      .notEmpty()
      .withMessage('City is required'),
    body('shippingAddress.state')
      .trim()
      .notEmpty()
      .withMessage('State is required'),
    body('shippingAddress.zipCode')
      .trim()
      .notEmpty()
      .withMessage('Zip code is required')
      .matches(/^\d{5}(-\d{4})?$/)
      .withMessage('Invalid zip code format'),
    body('shippingAddress.country')
      .trim()
      .notEmpty()
      .withMessage('Country is required')
  ],
  
  // Pagination validation
  pagination: () => [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ],
  
  // Order status validation
  orderStatus: () =>
    body('status')
      .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
      .withMessage('Invalid order status')
};

/**
 * Validation rule sets for common operations
 */
const validationRules = {
  // Auth validations
  register: [
    validationChains.email(),
    validationChains.password(),
    validationChains.firstName(),
    validationChains.lastName(),
    handleValidationErrors
  ],
  
  login: [
    validationChains.email(),
    validationChains.loginPassword(),
    handleValidationErrors
  ],
  
  changePassword: [
    body('oldPassword')
      .notEmpty()
      .withMessage('Old password is required'),
    validationChains.password(),
    handleValidationErrors
  ],
  
  updateProfile: [
    validationChains.firstName().optional(),
    validationChains.lastName().optional(),
    validationChains.email().optional(),
    handleValidationErrors
  ],
  
  // Product validations
  createProduct: [
    validationChains.productName(),
    validationChains.productDescription(),
    validationChains.productCategory(),
    validationChains.productPrice(),
    body('images')
      .optional()
      .isArray()
      .withMessage('Images must be an array'),
    body('variants')
      .optional()
      .isArray()
      .withMessage('Variants must be an array'),
    body('occasions')
      .optional()
      .isArray()
      .withMessage('Occasions must be an array'),
    handleValidationErrors
  ],
  
  updateProduct: [
    validationChains.objectId('id'),
    validationChains.productName().optional(),
    validationChains.productDescription().optional(),
    validationChains.productCategory().optional(),
    validationChains.productPrice().optional(),
    handleValidationErrors
  ],
  
  // Cart validations
  addToCart: [
    body('productId')
      .isMongoId()
      .withMessage('Invalid product ID'),
    validationChains.quantity(),
    body('variantId')
      .optional()
      .isString()
      .withMessage('Variant ID must be a string'),
    handleValidationErrors
  ],
  
  updateCartItem: [
    validationChains.objectId('productId'),
    validationChains.quantity(),
    body('variantId')
      .optional()
      .isString()
      .withMessage('Variant ID must be a string'),
    handleValidationErrors
  ],
  
  // Review validations
  createReview: [
    validationChains.objectId('productId'),
    validationChains.rating(),
    validationChains.reviewComment(),
    handleValidationErrors
  ],
  
  updateReview: [
    validationChains.objectId('id'),
    validationChains.rating().optional(),
    validationChains.reviewComment(),
    handleValidationErrors
  ],
  
  // Order validations
  createOrder: [
    ...validationChains.shippingAddress(),
    handleValidationErrors
  ],
  
  updateOrderStatus: [
    validationChains.objectId('id'),
    validationChains.orderStatus(),
    handleValidationErrors
  ]
};

module.exports = {
  handleValidationErrors,
  validationChains,
  validationRules
};
