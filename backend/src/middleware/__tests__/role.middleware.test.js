const { requireRole } = require('../role.middleware');
const fc = require('fast-check');

describe('Role Middleware', () => {
  // Helper function to create mock request object
  const createMockRequest = (user = null) => ({
    user
  });

  // Helper function to create mock response object
  const createMockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  // Helper function to create mock next function
  const createMockNext = () => jest.fn();

  describe('requireRole', () => {
    it('should allow access when user has required role', () => {
      const req = createMockRequest({ userId: 'user123', role: 'admin' });
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('should allow access when user has one of multiple required roles', () => {
      const req = createMockRequest({ userId: 'user123', role: 'customer' });
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin', 'customer');
      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('should reject access when user lacks required role', () => {
      const req = createMockRequest({ userId: 'user123', role: 'customer' });
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthorizationError',
          message: 'Insufficient permissions'
        }
      });
    });

    it('should reject access when user is not authenticated', () => {
      const req = createMockRequest(null);
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Authentication required'
        }
      });
    });

    it('should reject access when user has no role', () => {
      const req = createMockRequest({ userId: 'user123' });
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthorizationError',
          message: 'User role not found'
        }
      });
    });

    it('should allow admin to access admin-only endpoint', () => {
      const req = createMockRequest({ userId: 'admin-user', role: 'admin' });
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject customer from admin-only endpoint', () => {
      const req = createMockRequest({ userId: 'customer-user', role: 'customer' });
      const res = createMockResponse();
      const next = createMockNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should allow both admin and customer to access shared endpoint', () => {
      const reqAdmin = createMockRequest({ userId: 'admin-user', role: 'admin' });
      const reqCustomer = createMockRequest({ userId: 'customer-user', role: 'customer' });
      const resAdmin = createMockResponse();
      const resCustomer = createMockResponse();
      const nextAdmin = createMockNext();
      const nextCustomer = createMockNext();

      const middleware = requireRole('admin', 'customer');
      
      middleware(reqAdmin, resAdmin, nextAdmin);
      expect(nextAdmin).toHaveBeenCalled();
      
      middleware(reqCustomer, resCustomer, nextCustomer);
      expect(nextCustomer).toHaveBeenCalled();
    });
  });

  // Feature: backend-api-service, Property 7: Authorization Enforcement
  // Validates: Requirements 8.1, 8.3
  describe('Property-Based Tests', () => {
    it('should reject non-admin users from admin-only endpoints (Property 7: Authorization Enforcement)', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // userId
          fc.constantFrom('customer', 'guest', 'moderator', 'user'), // non-admin roles (excluding empty string)
          (userId, role) => {
            // Create request with non-admin role
            const req = createMockRequest({ userId, role });
            const res = createMockResponse();
            const next = createMockNext();

            // Create admin-only middleware
            const middleware = requireRole('admin');
            
            // Execute middleware
            middleware(req, res, next);

            // Should reject with 403 status
            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({
              success: false,
              error: {
                type: 'AuthorizationError',
                message: 'Insufficient permissions'
              }
            });
            
            // Should not call next()
            expect(next).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should allow admin users to access admin-only endpoints', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // userId
          (userId) => {
            // Create request with admin role
            const req = createMockRequest({ userId, role: 'admin' });
            const res = createMockResponse();
            const next = createMockNext();

            // Create admin-only middleware
            const middleware = requireRole('admin');
            
            // Execute middleware
            middleware(req, res, next);

            // Should allow access by calling next()
            expect(next).toHaveBeenCalled();
            
            // Should not send error response
            expect(res.status).not.toHaveBeenCalled();
            expect(res.json).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should enforce role requirements regardless of authentication status', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // userId
          fc.constantFrom('customer', 'guest', 'moderator'), // non-admin roles
          fc.array(fc.constantFrom('admin', 'superadmin'), { minLength: 1, maxLength: 3 }), // required roles
          (userId, userRole, requiredRoles) => {
            // Create authenticated request with non-admin role
            const req = createMockRequest({ userId, role: userRole });
            const res = createMockResponse();
            const next = createMockNext();

            // Create middleware requiring admin roles
            const middleware = requireRole(...requiredRoles);
            
            // Execute middleware
            middleware(req, res, next);

            // Should reject with 403 (not 401) since user is authenticated
            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({
              success: false,
              error: {
                type: 'AuthorizationError',
                message: 'Insufficient permissions'
              }
            });
            
            // Should not call next()
            expect(next).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
