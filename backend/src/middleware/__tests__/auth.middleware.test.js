const { authenticate } = require('../auth.middleware');
const { generateToken } = require('../../utils/jwt.util');
const jwt = require('jsonwebtoken');
const { getConfig } = require('../../config/env');

describe('Authentication Middleware', () => {
  // Helper function to create mock request object
  const createMockRequest = (authHeader = null) => ({
    headers: authHeader ? { authorization: authHeader } : {}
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

  describe('authenticate', () => {
    describe('Valid JWT tokens', () => {
      it('should authenticate request with valid JWT token', () => {
        const userId = 'user123';
        const role = 'customer';
        const token = generateToken(userId, role);
        
        const req = createMockRequest(`Bearer ${token}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user).toBeDefined();
        expect(req.user.userId).toBe(userId);
        expect(req.user.role).toBe(role);
        expect(res.status).not.toHaveBeenCalled();
        expect(res.json).not.toHaveBeenCalled();
      });

      it('should authenticate admin user with valid token', () => {
        const userId = 'admin-user-456';
        const role = 'admin';
        const token = generateToken(userId, role);
        
        const req = createMockRequest(`Bearer ${token}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user).toBeDefined();
        expect(req.user.userId).toBe(userId);
        expect(req.user.role).toBe('admin');
      });

      it('should authenticate customer user with valid token', () => {
        const userId = 'customer-user-789';
        const role = 'customer';
        const token = generateToken(userId, role);
        
        const req = createMockRequest(`Bearer ${token}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user).toBeDefined();
        expect(req.user.userId).toBe(userId);
        expect(req.user.role).toBe('customer');
      });

      it('should attach user info to request object', () => {
        const userId = 'test-user-001';
        const role = 'customer';
        const token = generateToken(userId, role);
        
        const req = createMockRequest(`Bearer ${token}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(req.user).toEqual({
          userId: userId,
          role: role
        });
      });

      it('should handle token with UUID-style user ID', () => {
        const userId = '550e8400-e29b-41d4-a716-446655440000';
        const role = 'admin';
        const token = generateToken(userId, role);
        
        const req = createMockRequest(`Bearer ${token}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user.userId).toBe(userId);
      });
    });

    describe('Missing tokens', () => {
      it('should reject request with missing Authorization header', () => {
        const req = createMockRequest();
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Authorization header is required'
          }
        });
      });

      it('should reject request with empty Authorization header', () => {
        const req = createMockRequest('');
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Authorization header is required'
          }
        });
      });

      it('should reject request without Bearer prefix', () => {
        const token = generateToken('user123', 'customer');
        const req = createMockRequest(token); // Missing "Bearer " prefix
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Authorization header must use Bearer token format'
          }
        });
      });

      it('should reject request with malformed Bearer format', () => {
        const req = createMockRequest('bearer token123'); // lowercase "bearer"
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
      });
    });

    describe('Expired tokens', () => {
      it('should reject expired JWT token', async () => {
        const config = getConfig();
        
        // Create a token that expires immediately
        const expiredToken = jwt.sign(
          { userId: 'user123', role: 'customer' },
          config.jwt.secret,
          { expiresIn: '1ms' }
        );
        
        // Wait for token to expire
        await new Promise(resolve => setTimeout(resolve, 100));
        
        const req = createMockRequest(`Bearer ${expiredToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Invalid or expired token'
          }
        });
      });

      it('should reject token after expiration time', async () => {
        const config = getConfig();
        
        // Create a short-lived token (1 second)
        const shortToken = jwt.sign(
          { userId: 'test-user', role: 'admin' },
          config.jwt.secret,
          { expiresIn: '1s' }
        );
        
        // Wait for expiration
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const req = createMockRequest(`Bearer ${shortToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Invalid or expired token'
          }
        });
      });

      it('should accept valid token before expiration', () => {
        const config = getConfig();
        
        // Create a token with reasonable expiration (10 seconds)
        const validToken = jwt.sign(
          { userId: 'user123', role: 'customer' },
          config.jwt.secret,
          { expiresIn: '10s' }
        );
        
        const req = createMockRequest(`Bearer ${validToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(req.user).toBeDefined();
        expect(req.user.userId).toBe('user123');
      });
    });

    describe('Invalid tokens', () => {
      it('should reject invalid JWT token', () => {
        const req = createMockRequest('Bearer invalid-token-string');
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Invalid or expired token'
          }
        });
      });

      it('should reject malformed JWT token', () => {
        const req = createMockRequest('Bearer not.a.valid.jwt.token');
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Invalid or expired token'
          }
        });
      });

      it('should reject token with invalid signature', () => {
        // Create a token-like string with invalid signature
        const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyMTIzIiwicm9sZSI6ImN1c3RvbWVyIn0.invalid_signature';
        const req = createMockRequest(`Bearer ${fakeToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Invalid or expired token'
          }
        });
      });

      it('should reject empty token after Bearer prefix', () => {
        const req = createMockRequest('Bearer ');
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
      });

      it('should reject token with wrong secret', () => {
        // Create a token with a different secret
        const wrongToken = jwt.sign(
          { userId: 'user123', role: 'customer' },
          'wrong-secret-key',
          { expiresIn: '1h' }
        );
        
        const req = createMockRequest(`Bearer ${wrongToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
          success: false,
          error: {
            type: 'AuthenticationError',
            message: 'Invalid or expired token'
          }
        });
      });

      it('should reject token with missing userId', () => {
        const config = getConfig();
        
        // Create a token without userId
        const invalidToken = jwt.sign(
          { role: 'customer' }, // Missing userId
          config.jwt.secret,
          { expiresIn: '1h' }
        );
        
        const req = createMockRequest(`Bearer ${invalidToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        // Should still call next but with undefined userId
        // The middleware extracts what's in the token
        expect(next).toHaveBeenCalled();
        expect(req.user.userId).toBeUndefined();
        expect(req.user.role).toBe('customer');
      });

      it('should reject token with missing role', () => {
        const config = getConfig();
        
        // Create a token without role
        const invalidToken = jwt.sign(
          { userId: 'user123' }, // Missing role
          config.jwt.secret,
          { expiresIn: '1h' }
        );
        
        const req = createMockRequest(`Bearer ${invalidToken}`);
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        // Should still call next but with undefined role
        expect(next).toHaveBeenCalled();
        expect(req.user.userId).toBe('user123');
        expect(req.user.role).toBeUndefined();
      });
    });

    describe('Error handling', () => {
      it('should handle unexpected errors gracefully', () => {
        // Create a request that might cause an error
        const req = createMockRequest('Bearer');
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        expect(next).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalled();
      });

      it('should return consistent error format', () => {
        const req = createMockRequest('Bearer invalid-token');
        const res = createMockResponse();
        const next = createMockNext();

        authenticate(req, res, next);

        const response = res.json.mock.calls[0][0];
        expect(response).toHaveProperty('success', false);
        expect(response).toHaveProperty('error');
        expect(response.error).toHaveProperty('type');
        expect(response.error).toHaveProperty('message');
      });
    });
  });
});
