const { handleValidationErrors, validationChains, validationRules } = require('../validation.middleware');
const { validationResult } = require('express-validator');
const fc = require('fast-check');

// Mock express-validator
jest.mock('express-validator', () => ({
  body: jest.fn(() => ({
    trim: jest.fn().mockReturnThis(),
    isEmail: jest.fn().mockReturnThis(),
    withMessage: jest.fn().mockReturnThis(),
    normalizeEmail: jest.fn().mockReturnThis(),
    isLength: jest.fn().mockReturnThis(),
    matches: jest.fn().mockReturnThis(),
    notEmpty: jest.fn().mockReturnThis(),
    isMongoId: jest.fn().mockReturnThis(),
    isFloat: jest.fn().mockReturnThis(),
    isInt: jest.fn().mockReturnThis(),
    optional: jest.fn().mockReturnThis(),
    isArray: jest.fn().mockReturnThis(),
    isString: jest.fn().mockReturnThis(),
    isIn: jest.fn().mockReturnThis()
  })),
  param: jest.fn(() => ({
    isMongoId: jest.fn().mockReturnThis(),
    withMessage: jest.fn().mockReturnThis()
  })),
  query: jest.fn(() => ({
    optional: jest.fn().mockReturnThis(),
    isInt: jest.fn().mockReturnThis(),
    withMessage: jest.fn().mockReturnThis()
  })),
  validationResult: jest.fn()
}));

describe('Validation Middleware', () => {
  // Helper function to create mock request object
  const createMockRequest = () => ({
    body: {},
    params: {},
    query: {}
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

  describe('handleValidationErrors', () => {
    it('should call next() when there are no validation errors', () => {
      validationResult.mockReturnValue({
        isEmpty: () => true,
        array: () => []
      });

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      handleValidationErrors(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });

    it('should return 400 with error details when validation fails', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          { path: 'email', msg: 'Invalid email format' },
          { path: 'password', msg: 'Password too short' }
        ]
      });

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      handleValidationErrors(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Validation failed',
          details: [
            { field: 'email', message: 'Invalid email format' },
            { field: 'password', message: 'Password too short' }
          ]
        }
      });
    });

    it('should handle validation errors with param field', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          { param: 'userId', msg: 'Invalid user ID' }
        ]
      });

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Validation failed',
          details: [
            { field: 'userId', message: 'Invalid user ID' }
          ]
        }
      });
    });

    it('should handle single validation error', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          { path: 'email', msg: 'Email is required' }
        ]
      });

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Validation failed',
          details: [
            { field: 'email', message: 'Email is required' }
          ]
        }
      });
    });

    it('should handle multiple validation errors for different fields', () => {
      validationResult.mockReturnValue({
        isEmpty: () => false,
        array: () => [
          { path: 'email', msg: 'Invalid email format' },
          { path: 'password', msg: 'Password must be at least 8 characters' },
          { path: 'firstName', msg: 'First name is required' },
          { path: 'lastName', msg: 'Last name is required' }
        ]
      });

      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      handleValidationErrors(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Validation failed',
          details: [
            { field: 'email', message: 'Invalid email format' },
            { field: 'password', message: 'Password must be at least 8 characters' },
            { field: 'firstName', message: 'First name is required' },
            { field: 'lastName', message: 'Last name is required' }
          ]
        }
      });
    });
  });

  describe('Validation Chains', () => {
    it('should provide email validation chain', () => {
      const chain = validationChains.email();
      expect(chain).toBeDefined();
    });

    it('should provide password validation chain', () => {
      const chain = validationChains.password();
      expect(chain).toBeDefined();
    });

    it('should provide firstName validation chain', () => {
      const chain = validationChains.firstName();
      expect(chain).toBeDefined();
    });

    it('should provide lastName validation chain', () => {
      const chain = validationChains.lastName();
      expect(chain).toBeDefined();
    });

    it('should provide objectId validation chain', () => {
      const chain = validationChains.objectId();
      expect(chain).toBeDefined();
    });

    it('should provide quantity validation chain', () => {
      const chain = validationChains.quantity();
      expect(chain).toBeDefined();
    });

    it('should provide rating validation chain', () => {
      const chain = validationChains.rating();
      expect(chain).toBeDefined();
    });
  });

  describe('Validation Rules', () => {
    it('should provide register validation rules', () => {
      expect(validationRules.register).toBeDefined();
      expect(Array.isArray(validationRules.register)).toBe(true);
    });

    it('should provide login validation rules', () => {
      expect(validationRules.login).toBeDefined();
      expect(Array.isArray(validationRules.login)).toBe(true);
    });

    it('should provide createProduct validation rules', () => {
      expect(validationRules.createProduct).toBeDefined();
      expect(Array.isArray(validationRules.createProduct)).toBe(true);
    });

    it('should provide addToCart validation rules', () => {
      expect(validationRules.addToCart).toBeDefined();
      expect(Array.isArray(validationRules.addToCart)).toBe(true);
    });

    it('should provide createReview validation rules', () => {
      expect(validationRules.createReview).toBeDefined();
      expect(Array.isArray(validationRules.createReview)).toBe(true);
    });

    it('should provide createOrder validation rules', () => {
      expect(validationRules.createOrder).toBeDefined();
      expect(Array.isArray(validationRules.createOrder)).toBe(true);
    });
  });

  // Feature: backend-api-service, Property 11: Validation Error Details
  // Validates: Requirements 9.2
  describe('Property-Based Tests', () => {
    it('should include specific error messages for each invalid field (Property 11: Validation Error Details)', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              field: fc.constantFrom('email', 'password', 'firstName', 'lastName', 'productId', 'quantity', 'rating'),
              message: fc.string({ minLength: 5, maxLength: 100 })
            }),
            { minLength: 1, maxLength: 10 }
          ),
          (validationErrors) => {
            // Mock validation result with generated errors
            validationResult.mockReturnValue({
              isEmpty: () => false,
              array: () => validationErrors.map(err => ({
                path: err.field,
                msg: err.message
              }))
            });

            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            handleValidationErrors(req, res, next);

            // Verify response structure
            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalled();

            const response = res.json.mock.calls[0][0];

            // Verify error response format
            expect(response.success).toBe(false);
            expect(response.error.type).toBe('ValidationError');
            expect(response.error.message).toBe('Validation failed');
            expect(response.error.details).toBeDefined();
            expect(Array.isArray(response.error.details)).toBe(true);

            // Verify each validation error has field and message
            response.error.details.forEach((detail, index) => {
              expect(detail).toHaveProperty('field');
              expect(detail).toHaveProperty('message');
              expect(detail.field).toBe(validationErrors[index].field);
              expect(detail.message).toBe(validationErrors[index].message);
            });

            // Verify all errors are included
            expect(response.error.details.length).toBe(validationErrors.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should return detailed validation errors for multiple field failures', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 10 }), // number of validation errors
          (errorCount) => {
            // Generate multiple validation errors
            const fields = ['email', 'password', 'firstName', 'lastName', 'productId', 'quantity', 'rating', 'comment', 'price', 'name'];
            const validationErrors = [];
            
            for (let i = 0; i < errorCount && i < fields.length; i++) {
              validationErrors.push({
                path: fields[i],
                msg: `${fields[i]} validation failed`
              });
            }

            validationResult.mockReturnValue({
              isEmpty: () => false,
              array: () => validationErrors
            });

            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            handleValidationErrors(req, res, next);

            const response = res.json.mock.calls[0][0];

            // Verify all errors are present
            expect(response.error.details.length).toBe(errorCount);

            // Verify each error has required structure
            response.error.details.forEach((detail) => {
              expect(typeof detail.field).toBe('string');
              expect(typeof detail.message).toBe('string');
              expect(detail.field.length).toBeGreaterThan(0);
              expect(detail.message.length).toBeGreaterThan(0);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain consistent error format regardless of validation error count', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              field: fc.string({ minLength: 1, maxLength: 50 }),
              message: fc.string({ minLength: 1, maxLength: 200 })
            }),
            { minLength: 1, maxLength: 20 }
          ),
          (errors) => {
            validationResult.mockReturnValue({
              isEmpty: () => false,
              array: () => errors.map(err => ({
                path: err.field,
                msg: err.message
              }))
            });

            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            handleValidationErrors(req, res, next);

            const response = res.json.mock.calls[0][0];

            // Verify consistent structure
            expect(response).toMatchObject({
              success: false,
              error: {
                type: 'ValidationError',
                message: 'Validation failed',
                details: expect.any(Array)
              }
            });

            // Verify details array matches input
            expect(response.error.details.length).toBe(errors.length);

            // Verify each detail has correct structure
            response.error.details.forEach((detail, index) => {
              expect(detail.field).toBe(errors[index].field);
              expect(detail.message).toBe(errors[index].message);
            });
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle validation errors with both path and param fields', () => {
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              fieldName: fc.string({ minLength: 1, maxLength: 50 }),
              message: fc.string({ minLength: 1, maxLength: 200 }),
              useParam: fc.boolean()
            }),
            { minLength: 1, maxLength: 10 }
          ),
          (errors) => {
            validationResult.mockReturnValue({
              isEmpty: () => false,
              array: () => errors.map(err => 
                err.useParam 
                  ? { param: err.fieldName, msg: err.message }
                  : { path: err.fieldName, msg: err.message }
              )
            });

            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            handleValidationErrors(req, res, next);

            const response = res.json.mock.calls[0][0];

            // Verify all errors are captured correctly
            expect(response.error.details.length).toBe(errors.length);

            response.error.details.forEach((detail, index) => {
              expect(detail.field).toBe(errors[index].fieldName);
              expect(detail.message).toBe(errors[index].message);
            });
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
