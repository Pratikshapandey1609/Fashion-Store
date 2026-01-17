# Fashion Store - Complete Technical Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Backend API Documentation](#backend-api-documentation)
6. [Frontend Architecture](#frontend-architecture)
7. [Database Schema](#database-schema)
8. [Authentication & Authorization](#authentication--authorization)
9. [Development Setup](#development-setup)
10. [Testing Strategy](#testing-strategy)
11. [Deployment](#deployment)
12. [API Reference](#api-reference)
13. [Security Considerations](#security-considerations)
14. [Performance Optimization](#performance-optimization)
15. [Monitoring & Logging](#monitoring--logging)

---

## Project Overview

Fashion Store is a full-stack AI-powered e-commerce platform for clothing and fashion items. The application provides intelligent outfit recommendations, occasion-based shopping, and comprehensive e-commerce functionality.

### Key Features

- **AI Style Assistant**: Personalized outfit recommendations based on user preferences and occasions
- **Occasion-Based Shopping**: Products tagged with specific occasions (wedding, party, formal, casual, etc.)
- **Smart Product Discovery**: Advanced filtering, search, and categorization
- **User Authentication**: Role-based access control (customer, admin, seller)
- **Shopping Cart & Checkout**: Full e-commerce functionality with order management
- **Product Reviews**: User ratings and verified purchase reviews
- **Admin Panel**: Comprehensive product and user management
- **Wishlist & Orders**: User account features for saved items and order history

### User Roles

- **Customer**: Browse products, make purchases, use AI assistant, manage profile
- **Admin**: Full access to admin panel for product and user management
- **Seller**: (Future feature) Manage own products and orders

---

## Architecture

### System Architecture

The Fashion Store follows a modern microservices-inspired architecture with clear separation between frontend and backend:

```
┌─────────────────┐    HTTP/REST API    ┌─────────────────┐
│                 │◄──────────────────►│                 │
│   React SPA     │                    │   Express.js    │
│   (Frontend)    │                    │   API Server    │
│   Port: 3000    │                    │   Port: 5000    │
│                 │                    │                 │
└─────────────────┘                    └─────────────────┘
                                                │
                                                │ Mongoose ODM
                                                ▼
                                       ┌─────────────────┐
                                       │                 │
                                       │   MongoDB       │
                                       │   Database      │
                                       │                 │
                                       └─────────────────┘
```

### Design Patterns

- **MVC Pattern**: Backend follows Model-View-Controller architecture
- **Repository Pattern**: Data access layer abstraction through Mongoose models
- **Service Layer Pattern**: Business logic separated into service modules
- **Context Pattern**: Frontend state management using React Context API
- **Component Composition**: Reusable UI components with clear separation of concerns

---

## Technology Stack

### Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 16+ | Runtime environment |
| **Express.js** | ^4.18.2 | Web framework |
| **MongoDB** | 5.0+ | NoSQL database |
| **Mongoose** | ^7.6.3 | MongoDB ODM |
| **Argon2** | ^0.31.1 | Password hashing |
| **JWT** | ^9.0.2 | Authentication tokens |
| **Jest** | ^29.7.0 | Testing framework |
| **Supertest** | ^6.3.3 | API testing |
| **Fast-check** | ^3.13.2 | Property-based testing |

### Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | ^18.3.1 | UI library |
| **React Router DOM** | ^6.8.0 | Client-side routing |
| **Tailwind CSS** | ^3.2.0 | Utility-first CSS framework |
| **Context API** | Built-in | State management |
| **PropTypes** | ^15.8.1 | Runtime type checking |

### Development Tools

- **Nodemon**: Development server with hot reload
- **Create React App**: Frontend build tooling
- **PostCSS**: CSS processing
- **ESLint**: Code linting
- **Prettier**: Code formatting

---

## Project Structure

### Monorepo Structure

```
fashion-store/
├── backend/                    # Express.js API server
│   ├── src/
│   │   ├── config/            # Configuration files
│   │   ├── controllers/       # Route handlers
│   │   ├── middleware/        # Express middleware
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   ├── utils/            # Utility functions
│   │   ├── scripts/          # Database scripts
│   │   └── server.js         # Application entry point
│   ├── coverage/             # Test coverage reports
│   ├── package.json
│   ├── jest.config.js
│   └── .env.example
├── frontend/                  # React application
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── contexts/         # React contexts
│   │   ├── services/         # API services
│   │   ├── types/            # Type definitions
│   │   ├── utils/            # Utility functions
│   │   ├── App.js            # Main app component
│   │   └── index.js          # Application entry point
│   ├── public/               # Static assets
│   ├── build/                # Production build
│   ├── package.json
│   └── tailwind.config.js
├── .kiro/                    # Kiro specifications
│   ├── specs/                # Feature specifications
│   └── steering/             # Development guidelines
└── README.md
```

### Backend Structure Details

```
backend/src/
├── config/
│   ├── database.js           # MongoDB connection
│   └── env.js               # Environment configuration
├── controllers/
│   ├── auth.controller.js    # Authentication endpoints
│   ├── user.controller.js    # User management
│   ├── product.controller.js # Product management
│   ├── cart.controller.js    # Shopping cart
│   ├── order.controller.js   # Order management
│   └── review.controller.js  # Product reviews
├── middleware/
│   ├── auth.middleware.js    # JWT authentication
│   ├── role.middleware.js    # Role-based access
│   ├── validation.middleware.js # Request validation
│   └── error.middleware.js   # Error handling
├── models/
│   ├── User.js              # User schema
│   ├── Product.js           # Product schema
│   ├── Cart.js              # Shopping cart schema
│   ├── Order.js             # Order schema
│   └── Review.js            # Review schema
├── routes/
│   ├── auth.routes.js       # Authentication routes
│   ├── user.routes.js       # User routes
│   ├── product.routes.js    # Product routes
│   ├── cart.routes.js       # Cart routes
│   ├── order.routes.js      # Order routes
│   └── review.routes.js     # Review routes
├── services/
│   ├── auth.service.js      # Authentication logic
│   ├── user.service.js      # User business logic
│   ├── product.service.js   # Product business logic
│   ├── cart.service.js      # Cart business logic
│   ├── order.service.js     # Order business logic
│   ├── review.service.js    # Review business logic
│   └── password.service.js  # Password hashing
└── utils/
    └── jwt.util.js          # JWT utilities
```

### Frontend Structure Details

```
frontend/src/
├── components/
│   ├── Admin/               # Admin panel components
│   ├── AI/                  # AI assistant (legacy)
│   ├── AIAssistant/         # AI assistant (current)
│   ├── Auth/                # Authentication components
│   ├── Cart/                # Shopping cart components
│   ├── Categories/          # Category browsing
│   ├── Checkout/            # Checkout flow
│   ├── HomePage/            # Landing page
│   ├── Navigation/          # Navigation components
│   ├── Orders/              # Order history
│   ├── ProductDetail/       # Product detail page
│   ├── Products/            # Product listing
│   ├── Profile/             # User profile
│   ├── Seller/              # Seller dashboard
│   ├── Wishlist/            # Wishlist management
│   └── shared/              # Reusable components
├── contexts/
│   ├── AuthContext.js       # Authentication state
│   └── CartContext.js       # Shopping cart state
├── services/
│   ├── api.js               # Base API service
│   ├── authService.js       # Authentication API
│   ├── productService.js    # Product API
│   ├── orderService.js      # Order API
│   ├── reviewService.js     # Review API
│   ├── adminService.js      # Admin API
│   └── aiService.js         # AI recommendation API
├── types/
│   └── index.js             # Type definitions
└── utils/
    ├── imageUtils.js        # Image handling
    └── permissions.js       # Permission utilities
```

---

## Backend API Documentation

### API Base Configuration

- **Base URL**: `http://localhost:5000/api`
- **Content Type**: `application/json`
- **Authentication**: JWT Bearer tokens
- **CORS**: Configured for frontend origin

### Environment Configuration

Required environment variables:

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/fashion-store

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

### API Response Format

All API responses follow a consistent format:

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "type": "ErrorType",
    "message": "Human-readable error message",
    "details": []
  }
}
```

### Authentication Flow

1. **Registration**: `POST /api/auth/register`
2. **Login**: `POST /api/auth/login`
3. **Token Validation**: Include `Authorization: Bearer <token>` header
4. **User Profile**: `GET /api/auth/me`

### Core API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/register` | POST | No | Register new user |
| `/api/auth/login` | POST | No | User login |
| `/api/auth/me` | GET | Yes | Get current user |
| `/api/products` | GET | No | List products |
| `/api/products/:id` | GET | No | Get product details |
| `/api/products` | POST | Admin | Create product |
| `/api/cart` | GET | Yes | Get user cart |
| `/api/cart/items` | POST | Yes | Add to cart |
| `/api/orders` | GET | Yes | Get user orders |
| `/api/orders` | POST | Yes | Create order |
| `/api/products/:id/reviews` | GET | No | Get product reviews |
| `/api/products/:id/reviews` | POST | Yes | Create review |

---

## Frontend Architecture

### Component Architecture

The frontend follows a feature-based component organization:

```
components/
├── Feature Components/      # Domain-specific components
│   ├── Auth/               # Authentication flow
│   ├── Products/           # Product browsing
│   ├── Cart/               # Shopping cart
│   └── Admin/              # Admin panel
├── Shared Components/       # Reusable UI components
│   ├── LoadingSpinner.js
│   └── StarRating.js
└── Layout Components/       # Page structure
    └── Navigation/
```

### State Management

**React Context API** is used for global state management:

- **AuthContext**: User authentication state and methods
- **CartContext**: Shopping cart state and operations

### Routing Structure

```javascript
// Public Routes
/                           # Home page
/login                      # User login
/signup                     # User registration
/products                   # Product listing
/product/:id                # Product details
/categories                 # Category browsing

// Protected Routes (Authenticated Users)
/profile                    # User profile
/orders                     # Order history
/wishlist                   # Saved items
/checkout                   # Checkout process

// Admin Routes (Admin Role Required)
/admin/*                    # Admin panel

// AI Assistant
/ai-assistant               # AI recommendation interface
```

### Styling Architecture

**Tailwind CSS** provides utility-first styling with custom theme extensions:

```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      primary: { DEFAULT: '#2563EB', dark: '#1D4ED8', light: '#DBEAFE' },
      secondary: { DEFAULT: '#7C3AED', dark: '#5B21B6', light: '#EDE9FE' },
      occasion: {
        wedding: '#F59E0B',
        party: '#7C3AED',
        formal: '#1E40AF',
        casual: '#059669'
      }
    }
  }
}
```

---

## Database Schema

### MongoDB Collections

#### Users Collection

```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  firstName: String (required),
  lastName: String (required),
  role: String (enum: ['customer', 'seller', 'admin'], default: 'customer'),
  sellerInfo: {
    businessName: String,
    businessAddress: String,
    phoneNumber: String,
    taxId: String,
    isApproved: Boolean (default: false),
    approvedAt: Date,
    approvedBy: ObjectId (ref: User)
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### Products Collection

```javascript
{
  _id: ObjectId,
  name: String (required),
  description: String (required),
  category: String (required),
  price: Number (required, min: 0),
  images: [String],
  variants: [{
    _id: ObjectId,
    size: String (required),
    color: String (required),
    stock: Number (required, min: 0)
  }],
  occasions: [String],
  rating: Number (default: 0),
  reviewCount: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

#### Orders Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, required),
  orderNumber: String (unique, required),
  items: [{
    productId: ObjectId (ref: Product, required),
    productSnapshot: {
      name: String (required),
      price: Number (required),
      image: String
    },
    variantId: String,
    quantity: Number (required, min: 1),
    price: Number (required, min: 0)
  }],
  totalAmount: Number (required, min: 0),
  shippingAddress: {
    street: String (required),
    city: String (required),
    state: String (required),
    zipCode: String (required),
    country: String (required)
  },
  status: String (enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  createdAt: Date,
  updatedAt: Date
}
```

#### Carts Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, required, unique),
  items: [{
    _id: ObjectId,
    productId: ObjectId (ref: Product, required),
    variantId: String,
    quantity: Number (required, min: 1),
    addedAt: Date (default: Date.now)
  }],
  updatedAt: Date
}
```

#### Reviews Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, required),
  productId: ObjectId (ref: Product, required),
  rating: Number (required, min: 1, max: 5),
  comment: String,
  verifiedPurchase: Boolean (default: false),
  createdAt: Date,
  updatedAt: Date
}
```

### Database Indexes

```javascript
// Users
{ email: 1 } // Unique index for fast lookups

// Products
{ category: 1 }
{ occasions: 1 }
{ price: 1 }
{ rating: -1 }
{ createdAt: -1 }

// Orders
{ userId: 1 }
{ orderNumber: 1 } // Unique index
{ createdAt: -1 }
{ status: 1 }

// Carts
{ userId: 1 } // Unique index

// Reviews
{ productId: 1 }
{ userId: 1, productId: 1 } // Compound unique index
{ createdAt: -1 }
```

---

## Authentication & Authorization

### JWT Authentication

The application uses JSON Web Tokens (JWT) for stateless authentication:

```javascript
// Token Structure
{
  "userId": "507f1f77bcf86cd799439011",
  "role": "customer",
  "iat": 1642694400,
  "exp": 1642780800
}
```

### Password Security

- **Hashing Algorithm**: Argon2id with secure parameters
- **Salt**: Automatically generated per password
- **Memory Cost**: 65536 KB
- **Time Cost**: 3 iterations
- **Parallelism**: 4 threads

### Role-Based Access Control

| Role | Permissions |
|------|-------------|
| **Customer** | Browse products, manage cart, place orders, write reviews, manage profile |
| **Admin** | All customer permissions + manage products, manage users, view all orders |
| **Seller** | Customer permissions + manage own products (future feature) |

### Protected Routes

```javascript
// Middleware chain example
app.get('/api/admin/users', 
  authenticateToken,      // Verify JWT token
  requireRole('admin'),   // Check admin role
  userController.getAllUsers
);
```

---

## Development Setup

### Prerequisites

- **Node.js**: Version 16 or higher
- **MongoDB**: Version 5.0 or higher (local or MongoDB Atlas)
- **npm**: Version 8 or higher

### Backend Setup

1. **Clone and navigate to backend:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment configuration:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Run tests:**
   ```bash
   npm test
   npm run test:watch
   ```

### Frontend Setup

1. **Navigate to frontend:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server:**
   ```bash
   npm start
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

### Database Setup

1. **Local MongoDB:**
   ```bash
   # Install MongoDB locally or use Docker
   docker run -d -p 27017:27017 --name mongodb mongo:5.0
   ```

2. **Seed database:**
   ```bash
   cd backend
   npm run seed
   ```

### Development Workflow

1. **Start backend server:** `cd backend && npm run dev`
2. **Start frontend server:** `cd frontend && npm start`
3. **Access application:** `http://localhost:3000`
4. **API health check:** `http://localhost:5000/health`

---

## Testing Strategy

### Backend Testing

**Testing Framework**: Jest with Supertest for API testing

**Test Types:**
- **Unit Tests**: Service layer and utility functions
- **Integration Tests**: API endpoints with database
- **Property-Based Tests**: Using fast-check for edge cases

**Test Structure:**
```
src/
├── controllers/__tests__/
├── services/__tests__/
├── middleware/__tests__/
├── utils/__tests__/
└── __tests__/
    └── api.integration.test.js
```

**Running Tests:**
```bash
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # Coverage report
```

**Test Configuration:**
```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  coveragePathIgnorePatterns: ['/node_modules/'],
  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/server.js',
    '!src/scripts/**'
  ],
  testTimeout: 10000
};
```

### Frontend Testing

**Testing Framework**: React Testing Library with Jest

**Test Types:**
- **Component Tests**: UI component behavior
- **Integration Tests**: Component interactions
- **E2E Tests**: Full user workflows (future)

### Property-Based Testing

The application uses property-based testing for critical business logic:

```javascript
// Example: Order service property test
const fc = require('fast-check');

test('Order total calculation property', () => {
  fc.assert(fc.property(
    fc.array(fc.record({
      price: fc.float({ min: 0.01, max: 1000 }),
      quantity: fc.integer({ min: 1, max: 10 })
    })),
    (items) => {
      const total = calculateOrderTotal(items);
      const expectedTotal = items.reduce((sum, item) => 
        sum + (item.price * item.quantity), 0
      );
      expect(total).toBeCloseTo(expectedTotal, 2);
    }
  ));
});
```

---

## Deployment

### Production Environment Variables

```bash
# Production .env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fashion-store
JWT_SECRET=your-production-jwt-secret-minimum-32-characters
JWT_EXPIRES_IN=24h
CORS_ORIGIN=https://your-frontend-domain.com
```

### Backend Deployment

**Docker Deployment:**
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 5000
CMD ["npm", "start"]
```

**Build Commands:**
```bash
# Production build
npm ci --only=production
npm start
```

### Frontend Deployment

**Build for Production:**
```bash
npm run build
```

**Static File Serving:**
- Deploy `build/` directory to CDN or static hosting
- Configure environment variables for API endpoints
- Set up proper routing for SPA

### Database Deployment

**MongoDB Atlas (Recommended):**
1. Create MongoDB Atlas cluster
2. Configure network access and database users
3. Update `MONGODB_URI` in production environment

**Self-Hosted MongoDB:**
1. Install MongoDB on production server
2. Configure replica set for high availability
3. Set up automated backups
4. Configure monitoring and alerting

---

## API Reference

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Product Endpoints

#### Get Products
```http
GET /api/products?category=Dresses&occasion=wedding&page=1&limit=20
```

#### Get Product Details
```http
GET /api/products/:id
```

#### Create Product (Admin)
```http
POST /api/products
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Summer Dress",
  "description": "Beautiful summer dress",
  "category": "Dresses",
  "price": 129.99,
  "images": ["https://example.com/image.jpg"],
  "variants": [
    {
      "size": "M",
      "color": "Blue",
      "stock": 10
    }
  ],
  "occasions": ["casual", "summer"]
}
```

### Cart Endpoints

#### Get Cart
```http
GET /api/cart
Authorization: Bearer <token>
```

#### Add to Cart
```http
POST /api/cart/items
Authorization: Bearer <token>
Content-Type: application/json

{
  "productId": "507f1f77bcf86cd799439012",
  "variantId": "507f1f77bcf86cd799439013",
  "quantity": 2
}
```

### Order Endpoints

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}
```

#### Get User Orders
```http
GET /api/orders
Authorization: Bearer <token>
```

---

## Security Considerations

### Authentication Security

- **JWT Secret**: Minimum 32 characters, stored securely
- **Token Expiration**: 24-hour default, configurable
- **Password Hashing**: Argon2id with secure parameters
- **Rate Limiting**: Implement on authentication endpoints

### API Security

- **CORS Configuration**: Restrict to known origins
- **Input Validation**: All endpoints validate input data
- **SQL Injection Prevention**: MongoDB with Mongoose ODM
- **XSS Prevention**: Input sanitization and output encoding

### Data Protection

- **Sensitive Data**: Never expose passwords or internal IDs
- **User Privacy**: Implement data anonymization for analytics
- **GDPR Compliance**: User data deletion and export capabilities

### Infrastructure Security

- **HTTPS**: Enforce SSL/TLS in production
- **Environment Variables**: Secure storage of secrets
- **Database Security**: Authentication and network restrictions
- **Monitoring**: Log security events and anomalies

---

## Performance Optimization

### Backend Optimization

- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: MongoDB connection pool configuration
- **Caching**: Implement Redis for frequently accessed data
- **Compression**: Gzip compression for API responses

### Frontend Optimization

- **Code Splitting**: React lazy loading for route-based splitting
- **Image Optimization**: Responsive images and lazy loading
- **Bundle Analysis**: Regular bundle size monitoring
- **CDN**: Static asset delivery via CDN

### Database Optimization

- **Query Optimization**: Efficient MongoDB queries
- **Aggregation Pipelines**: Complex data processing
- **Index Strategy**: Compound indexes for common queries
- **Data Archiving**: Archive old orders and reviews

---

## Monitoring & Logging

### Application Monitoring

- **Health Checks**: `/health` endpoint for service monitoring
- **Error Tracking**: Centralized error logging and alerting
- **Performance Metrics**: Response time and throughput monitoring
- **User Analytics**: Track user behavior and conversion rates

### Logging Strategy

```javascript
// Structured logging example
const logger = {
  info: (message, meta) => console.log(JSON.stringify({
    level: 'info',
    message,
    timestamp: new Date().toISOString(),
    ...meta
  })),
  error: (message, error, meta) => console.error(JSON.stringify({
    level: 'error',
    message,
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    ...meta
  }))
};
```

### Database Monitoring

- **Connection Monitoring**: Track database connection health
- **Query Performance**: Monitor slow queries and optimization
- **Storage Metrics**: Database size and growth tracking
- **Backup Verification**: Automated backup testing

---

## Conclusion

This technical documentation provides a comprehensive overview of the Fashion Store application architecture, implementation details, and operational considerations. The application follows modern development practices with clear separation of concerns, comprehensive testing, and security best practices.

For additional information or specific implementation details, refer to the individual component documentation and API specifications within the codebase.

---

*Last Updated: January 17, 2026*
*Version: 1.0.0*