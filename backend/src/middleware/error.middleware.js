const { isDevelopment } = require('../config/env');

/**
 * Base custom error class for application errors
 */
class AppError extends Error {
  constructor(message, statusCode, type) {
    super(message);
    this.statusCode = statusCode;
    this.type = type;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error class (400)
 */
class ValidationError extends AppError {
  constructor(message, details = []) {
    super(message, 400, 'ValidationError');
    this.details = details;
  }
}

/**
 * Authentication error class (401)
 */
class AuthenticationError extends AppError {
  constructor(message) {
    super(message, 401, 'AuthenticationError');
  }
}

/**
 * Authorization error class (403)
 */
class AuthorizationError extends AppError {
  constructor(message) {
    super(message, 403, 'AuthorizationError');
  }
}

/**
 * Not found error class (404)
 */
class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404, 'NotFoundError');
  }
}

/**
 * Conflict error class (409)
 */
class ConflictError extends AppError {
  constructor(message) {
    super(message, 409, 'ConflictError');
  }
}

/**
 * Database error class (500)
 */
class DatabaseError extends AppError {
  constructor(message) {
    super(message, 500, 'DatabaseError');
  }
}

/**
 * Internal error class (500)
 */
class InternalError extends AppError {
  constructor(message) {
    super(message, 500, 'InternalError');
  }
}

/**
 * Map error types to HTTP status codes
 * @param {Error} error - The error object
 * @returns {number} HTTP status code
 */
function getStatusCode(error) {
  // If error already has a status code, use it
  if (error.statusCode) {
    return error.statusCode;
  }

  // Map common error types to status codes
  const errorTypeMap = {
    'ValidationError': 400,
    'AuthenticationError': 401,
    'AuthorizationError': 403,
    'NotFoundError': 404,
    'ConflictError': 409,
    'DatabaseError': 500,
    'InternalError': 500
  };

  // Check if error has a type property
  if (error.type && errorTypeMap[error.type]) {
    return errorTypeMap[error.type];
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError') {
    return 400;
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (error.name === 'CastError') {
    return 400;
  }

  // Handle MongoDB duplicate key errors
  if (error.code === 11000) {
    return 409;
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return 401;
  }

  // Default to 500 for unknown errors
  return 500;
}

/**
 * Get error type from error object
 * @param {Error} error - The error object
 * @returns {string} Error type
 */
function getErrorType(error) {
  // If error already has a type, use it
  if (error.type) {
    return error.type;
  }

  // Map common error names to types
  if (error.name === 'ValidationError') {
    return 'ValidationError';
  }

  if (error.name === 'CastError') {
    return 'ValidationError';
  }

  if (error.code === 11000) {
    return 'ConflictError';
  }

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return 'AuthenticationError';
  }

  // Default to InternalError
  return 'InternalError';
}

/**
 * Format error message for client
 * @param {Error} error - The error object
 * @param {number} statusCode - HTTP status code
 * @returns {string} Formatted error message
 */
function getErrorMessage(error, statusCode) {
  // For operational errors, return the actual message
  if (error.isOperational) {
    return error.message;
  }

  // For Mongoose validation errors, return a generic message
  if (error.name === 'ValidationError') {
    return 'Validation failed';
  }

  // For Mongoose cast errors
  if (error.name === 'CastError') {
    return 'Invalid ID format';
  }

  // For MongoDB duplicate key errors
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    return field ? `${field} already exists` : 'Duplicate entry';
  }

  // For JWT errors
  if (error.name === 'JsonWebTokenError') {
    return 'Invalid token';
  }

  if (error.name === 'TokenExpiredError') {
    return 'Token expired';
  }

  // For 5xx errors, return generic message to avoid exposing internals
  if (statusCode >= 500) {
    return 'Internal server error';
  }

  // For other errors, return the message if available
  return error.message || 'An error occurred';
}

/**
 * Extract validation error details from Mongoose ValidationError
 * @param {Error} error - The error object
 * @returns {Array|undefined} Array of validation error details
 */
function getValidationDetails(error) {
  // Handle custom ValidationError with details
  if (error instanceof ValidationError && error.details) {
    return error.details;
  }

  // Handle Mongoose validation errors
  if (error.name === 'ValidationError' && error.errors) {
    return Object.keys(error.errors).map(field => ({
      field: field,
      message: error.errors[field].message
    }));
  }

  // Handle Mongoose cast errors
  if (error.name === 'CastError') {
    return [{
      field: error.path,
      message: 'Invalid ID format'
    }];
  }

  // Handle MongoDB duplicate key errors
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    if (field) {
      return [{
        field: field,
        message: `This ${field} is already in use`
      }];
    }
  }

  // Handle express-validator errors (already formatted)
  if (error.details && Array.isArray(error.details)) {
    return error.details;
  }

  return undefined;
}

/**
 * Log error with appropriate detail level
 * @param {Error} error - The error object
 * @param {Object} req - Express request object
 */
function logError(error, req) {
  const isDev = isDevelopment();

  // In development, log full error details
  if (isDev) {
    console.error('=== Error Details ===');
    console.error('Timestamp:', new Date().toISOString());
    console.error('Method:', req.method);
    console.error('Path:', req.path);
    console.error('Error Type:', error.type || error.name);
    console.error('Error Message:', error.message);
    console.error('Stack Trace:', error.stack);
    
    if (req.user) {
      console.error('User ID:', req.user.userId);
      console.error('User Role:', req.user.role);
    }
    
    console.error('===================');
  } else {
    // In production, log minimal information
    // Only log 5xx errors (server errors) to avoid noise
    if (getStatusCode(error) >= 500) {
      console.error(JSON.stringify({
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.path,
        errorType: error.type || error.name,
        errorMessage: error.message,
        userId: req.user?.userId
      }));
    }
  }
}

/**
 * Global error handling middleware
 * Catches all errors and formats them into consistent responses
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function errorHandler(err, req, res, next) {
  // Log the error
  logError(err, req);

  // Get status code and error type
  const statusCode = getStatusCode(err);
  const errorType = getErrorType(err);
  const errorMessage = getErrorMessage(err, statusCode);

  // Build error response
  const errorResponse = {
    success: false,
    error: {
      type: errorType,
      message: errorMessage
    }
  };

  // Add validation details if available
  const validationDetails = getValidationDetails(err);
  if (validationDetails) {
    errorResponse.error.details = validationDetails;
  }

  // In development, include stack trace for debugging
  // NEVER include stack trace in production
  if (isDevelopment() && err.stack) {
    errorResponse.error.stack = err.stack;
  }

  // Send error response
  res.status(statusCode).json(errorResponse);
}

/**
 * Handle 404 errors for undefined routes
 * Creates a NotFoundError and passes it to the next middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function notFoundHandler(req, res, next) {
  const error = new NotFoundError(`Route ${req.method} ${req.path} not found`);
  next(error);
}

/**
 * Async handler wrapper to catch errors in async route handlers
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  DatabaseError,
  InternalError,
  errorHandler,
  notFoundHandler,
  asyncHandler
};
