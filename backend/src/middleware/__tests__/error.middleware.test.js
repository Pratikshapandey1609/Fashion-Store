const {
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
} = require('../error.middleware');
const fc = require('fast-check');

describe('Error Middleware', () => {
  // Helper function to create mock request object
  const createMockRequest = (method = 'GET', path = '/test') => ({
    method,
    path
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

  // Suppress console.error during tests
  beforeAll(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterAll(() => {
    console.error.mockRestore();
  });

  describe('Error Classes', () => {
    it('should create ValidationError with correct properties', () => {
      const error = new ValidationError('Test validation error', [
        { field: 'email', message: 'Invalid email' }
      ]);
      
      expect(error.message).toBe('Test validation error');
      expect(error.statusCode).toBe(400);
      expect(error.type).toBe('ValidationError');
      expect(error.details).toEqual([{ field: 'email', message: 'Invalid email' }]);
      expect(error.isOperational).toBe(true);
    });

    it('should create AuthenticationError with correct properties', () => {
      const error = new AuthenticationError('Invalid token');
      
      expect(error.message).toBe('Invalid token');
      expect(error.statusCode).toBe(401);
      expect(error.type).toBe('AuthenticationError');
      expect(error.isOperational).toBe(true);
    });

    it('should create AuthorizationError with correct properties', () => {
      const error = new AuthorizationError('Access denied');
      
      expect(error.message).toBe('Access denied');
      expect(error.statusCode).toBe(403);
      expect(error.type).toBe('AuthorizationError');
      expect(error.isOperational).toBe(true);
    });

    it('should create NotFoundError with correct properties', () => {
      const error = new NotFoundError('Resource not found');
      
      expect(error.message).toBe('Resource not found');
      expect(error.statusCode).toBe(404);
      expect(error.type).toBe('NotFoundError');
      expect(error.isOperational).toBe(true);
    });

    it('should create ConflictError with correct properties', () => {
      const error = new ConflictError('Resource already exists');
      
      expect(error.message).toBe('Resource already exists');
      expect(error.statusCode).toBe(409);
      expect(error.type).toBe('ConflictError');
      expect(error.isOperational).toBe(true);
    });

    it('should create DatabaseError with correct properties', () => {
      const error = new DatabaseError('Database operation failed');
      
      expect(error.message).toBe('Database operation failed');
      expect(error.statusCode).toBe(500);
      expect(error.type).toBe('DatabaseError');
      expect(error.isOperational).toBe(true);
    });

    it('should create InternalError with correct properties', () => {
      const error = new InternalError('Internal server error');
      
      expect(error.message).toBe('Internal server error');
      expect(error.statusCode).toBe(500);
      expect(error.type).toBe('InternalError');
      expect(error.isOperational).toBe(true);
    });
  });

  describe('errorHandler', () => {
    it('should handle ValidationError correctly', () => {
      const error = new ValidationError('Validation failed', [
        { field: 'email', message: 'Invalid email' }
      ]);
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Validation failed',
          details: [{ field: 'email', message: 'Invalid email' }]
        }
      });
    });

    it('should handle AuthenticationError correctly', () => {
      const error = new AuthenticationError('Invalid token');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Invalid token'
        }
      });
    });

    it('should handle AuthorizationError correctly', () => {
      const error = new AuthorizationError('Access denied');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthorizationError',
          message: 'Access denied'
        }
      });
    });

    it('should handle NotFoundError correctly', () => {
      const error = new NotFoundError('Resource not found');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'NotFoundError',
          message: 'Resource not found'
        }
      });
    });

    it('should handle ConflictError correctly', () => {
      const error = new ConflictError('Resource already exists');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ConflictError',
          message: 'Resource already exists'
        }
      });
    });

    it('should handle Mongoose validation errors', () => {
      const error = {
        name: 'ValidationError',
        errors: {
          email: { path: 'email', message: 'Email is required' },
          password: { path: 'password', message: 'Password is required' }
        }
      };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Validation failed',
          details: [
            { field: 'email', message: 'Email is required' },
            { field: 'password', message: 'Password is required' }
          ]
        }
      });
    });

    it('should handle Mongoose duplicate key errors', () => {
      const error = {
        code: 11000,
        keyPattern: { email: 1 }
      };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ConflictError',
          message: 'email already exists',
          details: [{ field: 'email', message: 'This email is already in use' }]
        }
      });
    });

    it('should handle Mongoose cast errors', () => {
      const error = {
        name: 'CastError',
        path: 'productId',
        message: 'Cast to ObjectId failed'
      };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'ValidationError',
          message: 'Invalid ID format',
          details: [{ field: 'productId', message: 'Invalid ID format' }]
        }
      });
    });

    it('should handle JWT errors', () => {
      const error = {
        name: 'JsonWebTokenError',
        message: 'invalid signature'
      };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Invalid token'
        }
      });
    });

    it('should handle JWT expiration errors', () => {
      const error = {
        name: 'TokenExpiredError',
        message: 'jwt expired'
      };
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'AuthenticationError',
          message: 'Token expired'
        }
      });
    });

    it('should handle unknown errors as internal server errors', () => {
      const error = new Error('Something went wrong');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          type: 'InternalError',
          message: 'Internal server error'
        }
      });
    });

    it('should not expose stack traces in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const error = new Error('Test error');
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      errorHandler(error, req, res, next);

      const response = res.json.mock.calls[0][0];
      expect(response.error.stack).toBeUndefined();

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('notFoundHandler', () => {
    it('should create NotFoundError for undefined routes', () => {
      const req = createMockRequest('GET', '/api/undefined');
      const res = createMockResponse();
      const next = createMockNext();

      notFoundHandler(req, res, next);

      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error).toBeInstanceOf(NotFoundError);
      expect(error.message).toBe('Route GET /api/undefined not found');
    });
  });

  describe('asyncHandler', () => {
    it('should handle successful async operations', async () => {
      const asyncFn = jest.fn().mockResolvedValue('success');
      const handler = asyncHandler(asyncFn);
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      await handler(req, res, next);

      expect(asyncFn).toHaveBeenCalledWith(req, res, next);
      expect(next).not.toHaveBeenCalled();
    });

    it('should catch and forward async errors', async () => {
      const error = new Error('Async error');
      const asyncFn = jest.fn().mockRejectedValue(error);
      const handler = asyncHandler(asyncFn);
      const req = createMockRequest();
      const res = createMockResponse();
      const next = createMockNext();

      await handler(req, res, next);

      expect(asyncFn).toHaveBeenCalledWith(req, res, next);
      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // Feature: backend-api-service, Property 10: Error Response Format
  // Validates: Requirements 9.1
  describe('Property-Based Tests', () => {
    it('should return consistent error response format for all error types (Property 10: Error Response Format)', () => {
      fc.assert(
        fc.property(
          fc.constantFrom(
            new ValidationError('Validation failed'),
            new AuthenticationError('Auth failed'),
            new AuthorizationError('Access denied'),
            new NotFoundError('Not found'),
            new ConflictError('Conflict'),
            new DatabaseError('DB error'),
            new InternalError('Internal error')
          ),
          (error) => {
            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            errorHandler(error, req, res, next);

            // Verify response was sent
            expect(res.status).toHaveBeenCalled();
            expect(res.json).toHaveBeenCalled();

            // Get the response object
            const response = res.json.mock.calls[0][0];

            // Verify consistent structure
            expect(response).toHaveProperty('success', false);
            expect(response).toHaveProperty('error');
            expect(response.error).toHaveProperty('type');
            expect(response.error).toHaveProperty('message');
            
            // Verify types are strings
            expect(typeof response.error.type).toBe('string');
            expect(typeof response.error.message).toBe('string');
            
            // Verify status code is a number
            expect(typeof res.status.mock.calls[0][0]).toBe('number');
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should include status code, message, and error type for all errors', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // error message
          fc.integer({ min: 400, max: 599 }), // status code
          fc.constantFrom('ValidationError', 'AuthenticationError', 'AuthorizationError', 'NotFoundError', 'ConflictError', 'DatabaseError', 'InternalError'), // error type
          (message, statusCode, type) => {
            // Create error based on type
            let error;
            switch (type) {
              case 'ValidationError':
                error = new ValidationError(message);
                break;
              case 'AuthenticationError':
                error = new AuthenticationError(message);
                break;
              case 'AuthorizationError':
                error = new AuthorizationError(message);
                break;
              case 'NotFoundError':
                error = new NotFoundError(message);
                break;
              case 'ConflictError':
                error = new ConflictError(message);
                break;
              case 'DatabaseError':
                error = new DatabaseError(message);
                break;
              case 'InternalError':
                error = new InternalError(message);
                break;
            }

            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            errorHandler(error, req, res, next);

            // Get the response
            const response = res.json.mock.calls[0][0];

            // Verify all required fields are present
            expect(response.success).toBe(false);
            expect(response.error.type).toBe(type);
            expect(response.error.message).toBe(message);
            expect(res.status).toHaveBeenCalledWith(error.statusCode);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should never expose sensitive information in error responses', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 200 }), // error message
          (message) => {
            const error = new Error(message);
            error.sensitiveData = 'SECRET_API_KEY';
            error.password = 'user_password';
            error.token = 'jwt_token';

            const req = createMockRequest();
            const res = createMockResponse();
            const next = createMockNext();

            // Set to production mode
            const originalEnv = process.env.NODE_ENV;
            process.env.NODE_ENV = 'production';

            errorHandler(error, req, res, next);

            const response = res.json.mock.calls[0][0];

            // Verify sensitive fields are not exposed
            expect(response.error.sensitiveData).toBeUndefined();
            expect(response.error.password).toBeUndefined();
            expect(response.error.token).toBeUndefined();
            expect(response.error.stack).toBeUndefined();

            process.env.NODE_ENV = originalEnv;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
