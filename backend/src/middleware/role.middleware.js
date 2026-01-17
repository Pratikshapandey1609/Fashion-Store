/**
 * Role-based authorization middleware
 * Validates that authenticated users have the required role(s) to access a resource
 */

/**
 * Creates middleware that requires user to have one of the specified roles
 * @param {...string} roles - One or more role names that are allowed
 * @returns {Function} Express middleware function
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    // Check if user is authenticated (should be set by auth middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Authentication required'
        }
      });
    }

    // Check if user has a role defined
    if (!req.user.role) {
      return res.status(403).json({
        success: false,
        error: {
          type: 'AuthorizationError',
          message: 'User role not found'
        }
      });
    }

    // Check if user has one of the required roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          type: 'AuthorizationError',
          message: 'Insufficient permissions'
        }
      });
    }

    // User has required role, proceed to next middleware
    next();
  };
};

module.exports = {
  requireRole
};
