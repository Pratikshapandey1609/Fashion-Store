# Design Document: Backend API Service

## Overview

This design specifies a Node.js backend service using Express.js framework, MongoDB database, and Argon2 password hashing. The service provides RESTful APIs for authentication, user management, product catalog, shopping cart, orders, and reviews. The architecture follows a clean separation of concerns with distinct layers for routing, business logic, data access, and authentication middleware.

The backend will be organized in a separate `backend/` directory, completely independent from the React frontend in `frontend/`. This enables independent development, testing, and deployment of each service.

## Architecture

### High-Level Architecture

```
┌─────────────────┐
│  React Frontend │
│  (Port 3000)    │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│  Express API    │
│  (Port 5000)    │
│  ┌───────────┐  │
│  │  Routes   │  │
│  └─────┬─────┘  │
│        │        │
│  ┌─────▼─────┐  │
│  │Controllers│  │
│  └─────┬─────┘  │
│        │        │
│  ┌─────▼─────┐  │
│  │ Services  │  │
│  └─────┬─────┘  │
│        │        │
│  ┌─────▼─────┐  │
│  │  Models   │  │
│  └─────┬─────┘  │
└────────┼────────┘
         │
         ▼
┌─────────────────┐
│    MongoDB      │
│   Database      │
└─────────────────┘
```

### Project Structure

```
project-root/
├── frontend/                 # React application (existing code moved here)
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
└── backend/                  # Express API service (new)
    ├── src/
    │   ├── config/          # Configuration files
    │   │   ├── database.js  # MongoDB connection
    │   │   └── env.js       # Environment variables
    │   ├── models/          # Mongoose schemas
    │   │   ├── User.js
    │   │   ├── Product.js
    │   │   ├── Cart.js
    │   │   ├── Order.js
    │   │   └── Review.js
    │   ├── routes/          # Express route definitions
    │   │   ├── auth.routes.js
    │   │   ├── user.routes.js
    │   │   ├── product.routes.js
    │   │   ├── cart.routes.js
    │   │   ├── order.routes.js
    │   │   └── review.routes.js
    │   ├── controllers/     # Request handlers
    │   │   ├── auth.controller.js
    │   │   ├── user.controller.js
    │   │   ├── product.controller.js
    │   │   ├── cart.controller.js
    │   │   ├── order.controller.js
    │   │   └── review.controller.js
    │   ├── services/        # Business logic
    │   │   ├── auth.service.js
    │   │   ├── password.service.js
    │   │   ├── user.service.js
    │   │   ├── product.service.js
    │   │   ├── cart.service.js
    │   │   ├── order.service.js
    │   │   └── review.service.js
    │   ├── middleware/      # Express middleware
    │   │   ├── auth.middleware.js
    │   │   ├── role.middleware.js
    │   │   ├── validation.middleware.js
    │   │   └── error.middleware.js
    │   ├── utils/           # Helper functions
    │   │   ├── jwt.util.js
    │   │   └── response.util.js
    │   └── server.js        # Express app entry point
    ├── package.json
    └── .env.example
```

### Layer Responsibilities

**Routes Layer**: Defines API endpoints and maps them to controllers. Applies middleware for authentication, validation, and authorization.

**Controllers Layer**: Handles HTTP requests and responses. Validates input, calls service layer, and formats responses.

**Services Layer**: Contains business logic. Interacts with models and implements core functionality.

**Models Layer**: Defines Mongoose schemas and data access methods. Encapsulates database operations.

**Middleware Layer**: Provides cross-cutting concerns like authentication, authorization, validation, and error handling.

## Components and Interfaces

### Authentication Module

**JWT Token Service** (`utils/jwt.util.js`):
```javascript
generateToken(userId, role) → string
verifyToken(token) → { userId, role } | null
```

**Password Service** (`services/password.service.js`):
```javascript
hashPassword(plainPassword) → Promise<string>
verifyPassword(plainPassword, hashedPassword) → Promise<boolean>
```
- Uses Argon2id algorithm
- Configuration: memory=65536 KB, iterations=3, parallelism=4
- Generates unique salt per password automatically

**Auth Middleware** (`middleware/auth.middleware.js`):
```javascript
authenticate(req, res, next) → void
```
- Extracts JWT from Authorization header (Bearer token)
- Verifies token validity
- Attaches user info to req.user
- Returns 401 if token invalid/missing

**Role Middleware** (`middleware/role.middleware.js`):
```javascript
requireRole(...roles) → middleware
```
- Checks if req.user.role matches allowed roles
- Returns 403 if unauthorized

### User Management Module

**User Model** (`models/User.js`):
```javascript
{
  email: String (unique, required),
  password: String (required, hashed),
  firstName: String (required),
  lastName: String (required),
  role: String (enum: ['customer', 'admin'], default: 'customer'),
  createdAt: Date,
  updatedAt: Date
}
```

**User Service** (`services/user.service.js`):
```javascript
createUser(userData) → Promise<User>
getUserById(userId) → Promise<User | null>
updateUser(userId, updates) → Promise<User>
changePassword(userId, oldPassword, newPassword) → Promise<void>
getAllUsers(filters, pagination) → Promise<{ users, total }>
```

**Auth Controller** (`controllers/auth.controller.js`):
```javascript
POST /api/auth/register
  Body: { email, password, firstName, lastName }
  Response: { user, token }

POST /api/auth/login
  Body: { email, password }
  Response: { user, token }

GET /api/auth/me (authenticated)
  Response: { user }
```

### Product Management Module

**Product Model** (`models/Product.js`):
```javascript
{
  name: String (required),
  description: String (required),
  category: String (required),
  price: Number (required),
  images: [String],
  variants: [{
    size: String,
    color: String,
    stock: Number
  }],
  occasions: [String],
  rating: Number (computed),
  reviewCount: Number (computed),
  createdAt: Date,
  updatedAt: Date
}
```

**Product Service** (`services/product.service.js`):
```javascript
createProduct(productData) → Promise<Product>
updateProduct(productId, updates) → Promise<Product>
deleteProduct(productId) → Promise<void>
getProductById(productId) → Promise<Product | null>
getProducts(filters, sort, pagination) → Promise<{ products, total }>
```

**Product Controller** (`controllers/product.controller.js`):
```javascript
GET /api/products
  Query: { category, occasion, minPrice, maxPrice, page, limit, sort }
  Response: { products, total, page, pages }

GET /api/products/:id
  Response: { product }

POST /api/products (admin only)
  Body: { name, description, category, price, images, variants, occasions }
  Response: { product }

PUT /api/products/:id (admin only)
  Body: { updates }
  Response: { product }

DELETE /api/products/:id (admin only)
  Response: { message }
```

### Shopping Cart Module

**Cart Model** (`models/Cart.js`):
```javascript
{
  userId: ObjectId (ref: 'User', required),
  items: [{
    productId: ObjectId (ref: 'Product', required),
    variantId: String,
    quantity: Number (required, min: 1),
    addedAt: Date
  }],
  updatedAt: Date
}
```

**Cart Service** (`services/cart.service.js`):
```javascript
getCart(userId) → Promise<Cart>
addItem(userId, productId, variantId, quantity) → Promise<Cart>
updateItemQuantity(userId, productId, variantId, quantity) → Promise<Cart>
removeItem(userId, productId, variantId) → Promise<Cart>
clearCart(userId) → Promise<void>
```

**Cart Controller** (`controllers/cart.controller.js`):
```javascript
GET /api/cart (authenticated)
  Response: { cart }

POST /api/cart/items (authenticated)
  Body: { productId, variantId, quantity }
  Response: { cart }

PUT /api/cart/items/:productId (authenticated)
  Body: { variantId, quantity }
  Response: { cart }

DELETE /api/cart/items/:productId (authenticated)
  Query: { variantId }
  Response: { cart }

DELETE /api/cart (authenticated)
  Response: { message }
```

### Order Management Module

**Order Model** (`models/Order.js`):
```javascript
{
  userId: ObjectId (ref: 'User', required),
  orderNumber: String (unique, auto-generated),
  items: [{
    productId: ObjectId (ref: 'Product'),
    productSnapshot: {
      name: String,
      price: Number,
      image: String
    },
    variantId: String,
    quantity: Number,
    price: Number
  }],
  totalAmount: Number (required),
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  status: String (enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  createdAt: Date,
  updatedAt: Date
}
```

**Order Service** (`services/order.service.js`):
```javascript
createOrder(userId, shippingAddress) → Promise<Order>
getOrderById(orderId) → Promise<Order | null>
getUserOrders(userId, pagination) → Promise<{ orders, total }>
getAllOrders(filters, pagination) → Promise<{ orders, total }>
updateOrderStatus(orderId, status) → Promise<Order>
```

**Order Controller** (`controllers/order.controller.js`):
```javascript
POST /api/orders (authenticated)
  Body: { shippingAddress }
  Response: { order }

GET /api/orders (authenticated)
  Query: { page, limit }
  Response: { orders, total, page, pages }

GET /api/orders/:id (authenticated)
  Response: { order }

GET /api/admin/orders (admin only)
  Query: { status, page, limit }
  Response: { orders, total, page, pages }

PUT /api/admin/orders/:id/status (admin only)
  Body: { status }
  Response: { order }
```

### Review Management Module

**Review Model** (`models/Review.js`):
```javascript
{
  userId: ObjectId (ref: 'User', required),
  productId: ObjectId (ref: 'Product', required),
  rating: Number (required, min: 1, max: 5),
  comment: String,
  verifiedPurchase: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

**Review Service** (`services/review.service.js`):
```javascript
createReview(userId, productId, rating, comment) → Promise<Review>
updateReview(reviewId, userId, updates) → Promise<Review>
deleteReview(reviewId, userId) → Promise<void>
getProductReviews(productId, pagination) → Promise<{ reviews, total }>
calculateProductRating(productId) → Promise<{ rating, count }>
```

**Review Controller** (`controllers/review.controller.js`):
```javascript
POST /api/products/:productId/reviews (authenticated)
  Body: { rating, comment }
  Response: { review }

GET /api/products/:productId/reviews
  Query: { page, limit }
  Response: { reviews, total, page, pages }

PUT /api/reviews/:id (authenticated)
  Body: { rating, comment }
  Response: { review }

DELETE /api/reviews/:id (authenticated)
  Response: { message }
```

## Data Models

### MongoDB Schema Definitions

All models use Mongoose ODM with the following common patterns:

**Timestamps**: All models include `createdAt` and `updatedAt` fields managed by Mongoose timestamps option.

**Indexes**: 
- User: unique index on email
- Product: indexes on category, occasions, price
- Cart: unique compound index on userId
- Order: index on userId, orderNumber (unique)
- Review: compound index on (userId, productId) for uniqueness

**Virtuals and Methods**:
- User model excludes password field in JSON serialization
- Product model includes virtual for computed rating
- Order model includes method to generate unique order numbers

**Population**:
- Cart items populate product details
- Order items store product snapshots (denormalized for historical accuracy)
- Reviews populate user information (firstName, lastName only)

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Password Hash Uniqueness

*For any* two users with the same password, their stored password hashes should be different due to unique salts.

**Validates: Requirements 2.2**

### Property 2: Password Verification Round Trip

*For any* valid password, hashing then verifying should return true, while verifying with any different password should return false.

**Validates: Requirements 2.4**

### Property 3: JWT Token Round Trip

*For any* valid user ID and role, generating a JWT token then verifying it should return the same user ID and role.

**Validates: Requirements 1.4**

### Property 4: Expired Token Rejection

*For any* JWT token that has exceeded its expiration time, verification should fail and return null.

**Validates: Requirements 1.5**

### Property 5: Cart Item Idempotence

*For any* cart and product, adding the same product twice should result in quantity increase, not duplicate items.

**Validates: Requirements 5.1, 5.2**

### Property 6: Order Immutability

*For any* completed order, the product details (name, price, image) should remain unchanged even if the product is later modified or deleted.

**Validates: Requirements 6.2**

### Property 7: Authorization Enforcement

*For any* admin-only endpoint, requests without admin role should be rejected with 403 status, regardless of authentication.

**Validates: Requirements 8.1, 8.3**

### Property 8: User Data Privacy

*For any* user requesting another user's private data (profile, orders, cart), the request should be rejected unless the requester is an admin.

**Validates: Requirements 8.2**

### Property 9: Product Rating Consistency

*For any* product, the computed average rating should equal the sum of all review ratings divided by the review count.

**Validates: Requirements 7.5**

### Property 10: Error Response Format

*For any* API error, the response should include status code, message, and error type fields in a consistent structure.

**Validates: Requirements 9.1**

### Property 11: Validation Error Details

*For any* request with multiple validation failures, the error response should include specific error messages for each invalid field.

**Validates: Requirements 9.2**

### Property 12: Database Connection Resilience

*For any* database operation, if the connection is lost, the system should attempt reconnection before failing the operation.

**Validates: Requirements 10.3**

## Error Handling

### Error Types

**ValidationError**: Input data fails schema validation (400 Bad Request)

**AuthenticationError**: Missing or invalid JWT token (401 Unauthorized)

**AuthorizationError**: User lacks required permissions (403 Forbidden)

**NotFoundError**: Requested resource doesn't exist (404 Not Found)

**ConflictError**: Resource already exists (409 Conflict)

**DatabaseError**: Database operation failure (500 Internal Server Error)

**InternalError**: Unexpected server error (500 Internal Server Error)

### Error Response Format

```javascript
{
  success: false,
  error: {
    type: "ValidationError",
    message: "Validation failed",
    details: [
      { field: "email", message: "Invalid email format" },
      { field: "password", message: "Password must be at least 8 characters" }
    ]
  }
}
```

### Error Middleware

Global error handler catches all errors and formats them consistently:

```javascript
errorHandler(err, req, res, next) {
  // Log error details (stack trace in development only)
  // Map error to appropriate HTTP status code
  // Format error response
  // Never expose sensitive information
}
```

### Validation Strategy

Use express-validator for request validation:
- Validate all request bodies, params, and query strings
- Define validation schemas for each endpoint
- Return detailed validation errors
- Sanitize inputs to prevent injection attacks

## Testing Strategy

### Unit Testing

**Framework**: Jest with supertest for HTTP testing

**Coverage Areas**:
- Password hashing and verification (Argon2)
- JWT token generation and verification
- Service layer business logic
- Model validation and methods
- Utility functions

**Example Unit Tests**:
- Test password service with known inputs
- Test JWT expiration handling
- Test cart item quantity updates
- Test order number generation uniqueness
- Test review rating calculations

### Property-Based Testing

**Framework**: fast-check (JavaScript property-based testing library)

**Configuration**: Minimum 100 iterations per property test

**Property Test Implementation**:

Each correctness property will be implemented as a property-based test with the following tag format:

```javascript
// Feature: backend-api-service, Property 1: Password Hash Uniqueness
```

**Property Test Examples**:

1. **Password Hash Uniqueness**: Generate random passwords, hash them multiple times, verify all hashes are unique
2. **Password Verification Round Trip**: Generate random passwords, hash and verify, ensure correctness
3. **JWT Token Round Trip**: Generate random user IDs and roles, create and verify tokens
4. **Cart Item Idempotence**: Generate random cart operations, verify no duplicate items
5. **Authorization Enforcement**: Generate random user roles, test admin endpoint access

### Integration Testing

**Test Database**: Use MongoDB Memory Server for isolated testing

**Coverage Areas**:
- Complete API endpoint flows
- Authentication and authorization chains
- Database operations with real MongoDB
- Error handling across layers

**Test Scenarios**:
- User registration → login → access protected resource
- Add to cart → create order → verify cart cleared
- Create review → verify product rating updated
- Admin creates product → customer views product

### API Testing

**Framework**: Supertest with Jest

**Coverage**:
- All REST endpoints
- Request/response formats
- Status codes
- CORS headers
- Error responses

### Testing Best Practices

- Use test fixtures for consistent test data
- Mock external dependencies (email services, payment gateways)
- Test both success and failure paths
- Verify database state changes
- Test concurrent operations (race conditions)
- Property tests validate universal correctness
- Unit tests validate specific examples and edge cases
- Both testing approaches are complementary and necessary

## Security Considerations

### Password Security

- Argon2id with recommended parameters (memory=65536KB, iterations=3, parallelism=4)
- Unique salt per password (automatic with Argon2)
- Constant-time password comparison
- Never log or expose plaintext passwords

### JWT Security

- Use strong secret key (minimum 256 bits)
- Set reasonable expiration (e.g., 24 hours)
- Include only necessary claims (userId, role)
- Validate token signature and expiration on every request

### Input Validation

- Validate all inputs using express-validator
- Sanitize inputs to prevent injection attacks
- Use Mongoose schema validation as second layer
- Reject requests with invalid or missing required fields

### CORS Configuration

- Configure allowed origins (frontend URL)
- Allow credentials for cookie-based auth (if needed)
- Restrict allowed methods and headers
- Don't use wildcard (*) in production

### Rate Limiting

- Implement rate limiting on authentication endpoints
- Prevent brute force attacks
- Use express-rate-limit middleware

### Environment Variables

- Store sensitive config in environment variables
- Never commit .env files to version control
- Validate required environment variables on startup
- Use different configs for dev/test/prod

## Deployment Considerations

### Environment Setup

**Development**:
- Local MongoDB instance or MongoDB Atlas free tier
- Hot reload with nodemon
- Detailed error logging
- CORS allowing localhost:3000

**Production**:
- MongoDB Atlas or managed MongoDB service
- Process manager (PM2) for reliability
- Minimal error logging (no stack traces)
- CORS restricted to production frontend domain
- HTTPS only
- Environment-based configuration

### Database Migration

Since this is a new backend replacing mock data:
1. No existing data to migrate
2. Seed initial admin user
3. Optionally seed sample products for testing

### API Versioning

- Use `/api/v1/` prefix for all routes
- Allows future API versions without breaking changes

### Monitoring and Logging

- Log all errors with context
- Log authentication failures
- Monitor database connection health
- Track API response times
- Use structured logging (JSON format)
