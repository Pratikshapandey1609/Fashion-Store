# Fashion Store Backend API

Backend API service for the Fashion Store e-commerce platform built with Express.js, MongoDB, and Argon2 for secure password hashing.

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files (database, environment)
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── middleware/      # Express middleware (auth, validation, errors)
│   ├── utils/           # Helper functions
│   └── server.js        # Express app entry point
├── .env                 # Environment variables (not committed)
├── .env.example         # Example environment variables
└── package.json         # Dependencies and scripts
```

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from example:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/fashion-store
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:3000
```

### Running the Server

**Development mode (with hot reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

**Run tests:**
```bash
npm test
```

**Seed database:**
```bash
npm run seed
```

This will populate the database with:
- An admin user (email: `admin@fashionstore.com`, password: `Admin123!`)
- Sample products across various categories

**Note:** The seed script is idempotent - it won't create duplicate data if run multiple times.

### API Endpoints

The API will be available at `http://localhost:5000`

For detailed API documentation with request/response examples, authentication requirements, and error handling, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

**Quick Reference:**

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (authenticated)

**Users:**
- `GET /api/users/me` - Get user profile (authenticated)
- `PUT /api/users/me` - Update user profile (authenticated)
- `PUT /api/users/me/password` - Change password (authenticated)
- `GET /api/users` - Get all users (admin only)

**Products:**
- `GET /api/products` - Get all products with filtering
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

**Cart:**
- `GET /api/cart` - Get user cart (authenticated)
- `POST /api/cart/items` - Add item to cart (authenticated)
- `PUT /api/cart/items/:productId` - Update cart item (authenticated)
- `DELETE /api/cart/items/:productId` - Remove cart item (authenticated)
- `DELETE /api/cart` - Clear cart (authenticated)

**Orders:**
- `POST /api/orders` - Create order (authenticated)
- `GET /api/orders` - Get user orders (authenticated)
- `GET /api/orders/:id` - Get order by ID (authenticated)
- `GET /api/admin/orders` - Get all orders (admin only)
- `PUT /api/admin/orders/:id/status` - Update order status (admin only)

**Reviews:**
- `POST /api/products/:productId/reviews` - Create review (authenticated)
- `GET /api/products/:productId/reviews` - Get product reviews
- `PUT /api/reviews/:id` - Update review (authenticated)
- `DELETE /api/reviews/:id` - Delete review (authenticated)

## Technology Stack

- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Argon2** - Password hashing
- **JWT** - Authentication tokens
- **express-validator** - Request validation
- **Jest** - Testing framework
- **Supertest** - HTTP testing
- **fast-check** - Property-based testing

## Security Features

- Argon2id password hashing with secure parameters
- JWT-based authentication
- Role-based authorization (customer/admin)
- Input validation and sanitization
- CORS configuration
- Environment-based configuration
- Secure error handling (no sensitive data exposure)

## Development

### Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

### Code Organization

- **Routes**: Define API endpoints and apply middleware
- **Controllers**: Handle HTTP requests/responses
- **Services**: Contain business logic
- **Models**: Define data schemas and database operations
- **Middleware**: Cross-cutting concerns (auth, validation, errors)

## License

ISC
