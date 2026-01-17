const { generateToken, verifyToken } = require('../jwt.util');
const fc = require('fast-check');

describe('JWT Utility', () => {
  describe('generateToken', () => {
    it('should generate a valid JWT token', () => {
      const userId = 'user123';
      const role = 'customer';
      
      const token = generateToken(userId, role);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    it('should generate token with customer role', () => {
      const userId = 'customer-user-456';
      const role = 'customer';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(userId);
      expect(decoded.role).toBe('customer');
    });

    it('should generate token with admin role', () => {
      const userId = 'admin-user-789';
      const role = 'admin';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(userId);
      expect(decoded.role).toBe('admin');
    });

    it('should generate different tokens for different user IDs', () => {
      const token1 = generateToken('user1', 'customer');
      const token2 = generateToken('user2', 'customer');
      
      expect(token1).not.toBe(token2);
    });

    it('should generate different tokens for different roles', () => {
      const token1 = generateToken('user123', 'customer');
      const token2 = generateToken('user123', 'admin');
      
      expect(token1).not.toBe(token2);
    });

    it('should generate token with numeric user ID', () => {
      const userId = '12345';
      const role = 'customer';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded.userId).toBe(userId);
    });

    it('should generate token with UUID-style user ID', () => {
      const userId = '550e8400-e29b-41d4-a716-446655440000';
      const role = 'admin';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded.userId).toBe(userId);
    });

    it('should throw error for missing userId', () => {
      expect(() => generateToken(null, 'customer')).toThrow('userId is required');
      expect(() => generateToken(undefined, 'customer')).toThrow('userId is required');
      expect(() => generateToken('', 'customer')).toThrow('userId is required');
    });

    it('should throw error for missing role', () => {
      expect(() => generateToken('user123', null)).toThrow('role is required');
      expect(() => generateToken('user123', undefined)).toThrow('role is required');
      expect(() => generateToken('user123', '')).toThrow('role is required');
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', () => {
      const userId = 'user123';
      const role = 'customer';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(userId);
      expect(decoded.role).toBe(role);
    });

    it('should verify token with customer role', () => {
      const userId = 'customer-user-001';
      const role = 'customer';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded).not.toBeNull();
      expect(decoded.userId).toBe(userId);
      expect(decoded.role).toBe('customer');
    });

    it('should verify token with admin role', () => {
      const userId = 'admin-user-001';
      const role = 'admin';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded).not.toBeNull();
      expect(decoded.userId).toBe(userId);
      expect(decoded.role).toBe('admin');
    });

    it('should return null for invalid token', () => {
      const result = verifyToken('invalid-token-string');
      expect(result).toBeNull();
    });

    it('should return null for malformed token', () => {
      const result = verifyToken('not.a.valid.jwt.token.at.all');
      expect(result).toBeNull();
    });

    it('should return null for token with invalid signature', () => {
      // Create a token-like string with invalid signature
      const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyMTIzIiwicm9sZSI6ImN1c3RvbWVyIn0.invalid_signature';
      const result = verifyToken(fakeToken);
      expect(result).toBeNull();
    });

    it('should return null for empty token', () => {
      const result = verifyToken('');
      expect(result).toBeNull();
    });

    it('should return null for null token', () => {
      const result = verifyToken(null);
      expect(result).toBeNull();
    });

    it('should return null for undefined token', () => {
      const result = verifyToken(undefined);
      expect(result).toBeNull();
    });
  });

  describe('Token Expiration', () => {
    it('should create token that is initially valid', () => {
      const userId = 'user123';
      const role = 'customer';
      
      const token = generateToken(userId, role);
      const decoded = verifyToken(token);
      
      expect(decoded).not.toBeNull();
      expect(decoded.userId).toBe(userId);
    });

    it('should reject expired token', async () => {
      const jwt = require('jsonwebtoken');
      const { getConfig } = require('../../config/env');
      const config = getConfig();
      
      // Create a token that expires immediately (1 millisecond)
      const expiredToken = jwt.sign(
        { userId: 'user123', role: 'customer' },
        config.jwt.secret,
        { expiresIn: '1ms' }
      );
      
      // Wait for token to expire
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const decoded = verifyToken(expiredToken);
      expect(decoded).toBeNull();
    });

    it('should handle token expiration gracefully', async () => {
      const jwt = require('jsonwebtoken');
      const { getConfig } = require('../../config/env');
      const config = getConfig();
      
      // Create a short-lived token (2 seconds)
      const shortToken = jwt.sign(
        { userId: 'test-user', role: 'admin' },
        config.jwt.secret,
        { expiresIn: '2s' }
      );
      
      // Verify it's valid initially
      const decodedBefore = verifyToken(shortToken);
      expect(decodedBefore).not.toBeNull();
      expect(decodedBefore.userId).toBe('test-user');
      
      // Wait for expiration (2.5 seconds to be safe)
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      // Verify it's now invalid
      const decodedAfter = verifyToken(shortToken);
      expect(decodedAfter).toBeNull();
    });
  });

  // Feature: backend-api-service, Property 3: JWT Token Round Trip
  // Validates: Requirements 1.4
  describe('Property-Based Tests', () => {
    it('should maintain userId and role through token generation and verification (Property 3: JWT Token Round Trip)', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.constantFrom('customer', 'admin'),
          (userId, role) => {
            // Generate token with userId and role
            const token = generateToken(userId, role);
            
            // Verify the token
            const decoded = verifyToken(token);
            
            // The decoded payload should match the original values
            expect(decoded).not.toBeNull();
            expect(decoded.userId).toBe(userId);
            expect(decoded.role).toBe(role);
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: backend-api-service, Property 4: Expired Token Rejection
    // Validates: Requirements 1.5
    it('should reject expired tokens (Property 4: Expired Token Rejection)', async () => {
      const jwt = require('jsonwebtoken');
      const { getConfig } = require('../../config/env');
      
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.constantFrom('customer', 'admin'),
          async (userId, role) => {
            const config = getConfig();
            
            // Create a token that expires in 1 second
            const shortLivedToken = jwt.sign(
              { userId, role },
              config.jwt.secret,
              { expiresIn: '1s' }
            );
            
            // Wait for the token to expire (1.5 seconds to be safe)
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Verify the expired token
            const decoded = verifyToken(shortLivedToken);
            
            // The expired token should be rejected (return null)
            expect(decoded).toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    }, 180000); // Set timeout to 3 minutes (100 runs * 1.5s each)
  });
});
