const { verifyToken } = require('../utils/jwt.util');



/**
 * Middleware to authenticate requests using JWT tokens
 * Expects Authorization header with format: "Bearer <token>"
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function authenticate(req, res, next) {
  try {
    // Extract Authorization header
    const authHeader = req.headers.authorization;

    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Authorization header is required'
        }
      });
    }

    // Check if Authorization header follows Bearer token format
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Authorization header must use Bearer token format'
        }
      });
    }

   
    const token = authHeader.substring(7); // Remove "Bearer " prefix

    // Verify token
    const decoded = verifyToken(token);

    // Check if token is valid
    if (!decoded) {
      return res.status(401).json({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Invalid or expired token'
        }
      });
    }

    // Attach user info to request object
    req.user = {
      userId: decoded.userId,
      role: decoded.role
    };

    // Continue to next middleware
    next();
  } catch (error) {
    // Handle unexpected errors
    return res.status(401).json({
      success: false,
      error: {
        type: 'AuthenticationError',
        message: 'Authentication failed'
      }
    });
  }
}

module.exports = {
  authenticate
};
