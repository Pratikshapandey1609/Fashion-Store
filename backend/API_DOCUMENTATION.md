# Fashion Store API Documentation

## Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [API Endpoints](#api-endpoints)
  - [Authentication Endpoints](#authentication-endpoints)
  - [User Management Endpoints](#user-management-endpoints)
  - [Product Management Endpoints](#product-management-endpoints)
  - [Shopping Cart Endpoints](#shopping-cart-endpoints)
  - [Order Management Endpoints](#order-management-endpoints)
  - [Review Management Endpoints](#review-management-endpoints)

---

## Overview

The Fashion Store API is a RESTful API service built with Express.js and MongoDB. It provides endpoints for user authentication, product management, shopping cart operations, order processing, and product reviews.

**Base URL:** `http://localhost:5000`

**API Version:** v1

**Content Type:** All requests and responses use `application/json`

---

## Authentication

Most endpoints require authentication using JWT (JSON Web Tokens).

### How to Authenticate

1. Register a new user or login with existing credentials
2. Receive a JWT token in the response
3. Include the token in the `Authorization` header for protected endpoints

**Header Format:**
```
Authorization: Bearer <your-jwt-token>
```

### Token Expiration

Tokens expire after 24 hours by default (configurable via `JWT_EXPIRES_IN` environment variable).

### Roles

- **customer**: Regular user with access to shopping features
- **admin**: Administrator with access to management features

---

## Error Handling

### Error Response Format

All errors follow a consistent format:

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


### Error Types

| Error Type | Status Code | Description |
|------------|-------------|-------------|
| ValidationError | 400 | Request validation failed |
| AuthenticationError | 401 | Missing or invalid authentication token |
| AuthorizationError | 403 | User lacks required permissions |
| NotFoundError | 404 | Requested resource not found |
| ConflictError | 409 | Resource already exists |
| DatabaseError | 500 | Database operation failed |
| InternalError | 500 | Unexpected server error |

### Validation Error Example

```json
{
  "success": false,
  "error": {
    "type": "ValidationError",
    "message": "Validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters"
      }
    ]
  }
}
```

---

## API Endpoints

### Authentication Endpoints

#### Register New User

Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Authentication:** Not required

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `409 Conflict`: Email already exists


---

#### Login User

Authenticate a user and receive a JWT token.

**Endpoint:** `POST /api/auth/login`

**Authentication:** Not required

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Invalid credentials

---

#### Get Current User

Get the authenticated user's profile.

**Endpoint:** `GET /api/auth/me`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token

---

### User Management Endpoints

#### Get User Profile

Get the authenticated user's profile (same as GET /api/auth/me).

**Endpoint:** `GET /api/users/me`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "customer",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```


---

#### Update User Profile

Update the authenticated user's profile information.

**Endpoint:** `PUT /api/users/me`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "firstName": "Jane",
  "lastName": "Smith"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "role": "customer",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Missing or invalid token

---

#### Change Password

Change the authenticated user's password.

**Endpoint:** `PUT /api/users/me/password`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "oldPassword": "SecurePass123!",
  "newPassword": "NewSecurePass456!"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Invalid old password or missing token

---

#### Get All Users (Admin Only)

Get a list of all users with filtering and pagination.

**Endpoint:** `GET /api/users`

**Authentication:** Required (Admin role)

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `role` (optional): Filter by role (customer/admin)

**Example:** `GET /api/users?page=1&limit=20&role=customer`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "email": "user1@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "role": "customer",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "pages": 3,
      "limit": 20
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an admin


---

### Product Management Endpoints

#### Get All Products

Get a list of products with filtering, sorting, and pagination.

**Endpoint:** `GET /api/products`

**Authentication:** Not required

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `category` (optional): Filter by category
- `occasion` (optional): Filter by occasion
- `minPrice` (optional): Minimum price filter
- `maxPrice` (optional): Maximum price filter
- `sort` (optional): Sort field (e.g., "price", "-price", "name")

**Example:** `GET /api/products?category=Dresses&occasion=wedding&minPrice=100&maxPrice=500&sort=-price&page=1&limit=20`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Black Evening Gown",
        "description": "Elegant black evening gown...",
        "category": "Dresses",
        "price": 299.99,
        "images": ["https://example.com/image1.jpg"],
        "variants": [
          {
            "_id": "507f1f77bcf86cd799439013",
            "size": "M",
            "color": "Black",
            "stock": 12
          }
        ],
        "occasions": ["formal", "wedding", "party"],
        "rating": 4.5,
        "reviewCount": 23,
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 100,
      "page": 1,
      "pages": 5,
      "limit": 20
    }
  }
}
```

---

#### Get Product by ID

Get detailed information about a specific product.

**Endpoint:** `GET /api/products/:id`

**Authentication:** Not required

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "product": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Black Evening Gown",
      "description": "Elegant black evening gown for formal events...",
      "category": "Dresses",
      "price": 299.99,
      "images": [
        "https://example.com/image1.jpg",
        "https://example.com/image2.jpg"
      ],
      "variants": [
        {
          "_id": "507f1f77bcf86cd799439013",
          "size": "S",
          "color": "Black",
          "stock": 8
        },
        {
          "_id": "507f1f77bcf86cd799439014",
          "size": "M",
          "color": "Black",
          "stock": 12
        }
      ],
      "occasions": ["formal", "wedding", "party"],
      "rating": 4.5,
      "reviewCount": 23,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `404 Not Found`: Product not found


---

#### Create Product (Admin Only)

Create a new product.

**Endpoint:** `POST /api/products`

**Authentication:** Required (Admin role)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Summer Floral Dress",
  "description": "Beautiful floral print dress perfect for summer...",
  "category": "Dresses",
  "price": 129.99,
  "images": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ],
  "variants": [
    {
      "size": "S",
      "color": "Floral",
      "stock": 18
    },
    {
      "size": "M",
      "color": "Floral",
      "stock": 20
    }
  ],
  "occasions": ["party", "casual", "summer"]
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "product": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Summer Floral Dress",
      "description": "Beautiful floral print dress perfect for summer...",
      "category": "Dresses",
      "price": 129.99,
      "images": ["https://example.com/image1.jpg"],
      "variants": [
        {
          "_id": "507f1f77bcf86cd799439016",
          "size": "S",
          "color": "Floral",
          "stock": 18
        }
      ],
      "occasions": ["party", "casual", "summer"],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an admin

---

#### Update Product (Admin Only)

Update an existing product.

**Endpoint:** `PUT /api/products/:id`

**Authentication:** Required (Admin role)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "price": 149.99,
  "variants": [
    {
      "size": "S",
      "color": "Floral",
      "stock": 25
    }
  ]
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "product": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "Summer Floral Dress",
      "price": 149.99,
      "variants": [
        {
          "_id": "507f1f77bcf86cd799439016",
          "size": "S",
          "color": "Floral",
          "stock": 25
        }
      ],
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an admin
- `404 Not Found`: Product not found


---

#### Delete Product (Admin Only)

Delete a product.

**Endpoint:** `DELETE /api/products/:id`

**Authentication:** Required (Admin role)

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an admin
- `404 Not Found`: Product not found

---

### Shopping Cart Endpoints

#### Get User Cart

Get the authenticated user's shopping cart.

**Endpoint:** `GET /api/cart`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cart": {
      "_id": "507f1f77bcf86cd799439020",
      "userId": "507f1f77bcf86cd799439011",
      "items": [
        {
          "_id": "507f1f77bcf86cd799439021",
          "productId": {
            "_id": "507f1f77bcf86cd799439012",
            "name": "Black Evening Gown",
            "price": 299.99,
            "images": ["https://example.com/image1.jpg"]
          },
          "variantId": "507f1f77bcf86cd799439013",
          "quantity": 2,
          "addedAt": "2024-01-15T10:30:00.000Z"
        }
      ],
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token

---

#### Add Item to Cart

Add a product to the shopping cart.

**Endpoint:** `POST /api/cart/items`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "productId": "507f1f77bcf86cd799439012",
  "variantId": "507f1f77bcf86cd799439013",
  "quantity": 2
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cart": {
      "_id": "507f1f77bcf86cd799439020",
      "userId": "507f1f77bcf86cd799439011",
      "items": [
        {
          "_id": "507f1f77bcf86cd799439021",
          "productId": "507f1f77bcf86cd799439012",
          "variantId": "507f1f77bcf86cd799439013",
          "quantity": 2,
          "addedAt": "2024-01-15T10:30:00.000Z"
        }
      ],
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed or product not found
- `401 Unauthorized`: Missing or invalid token


---

#### Update Cart Item

Update the quantity of a cart item.

**Endpoint:** `PUT /api/cart/items/:productId`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "variantId": "507f1f77bcf86cd799439013",
  "quantity": 3
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cart": {
      "_id": "507f1f77bcf86cd799439020",
      "userId": "507f1f77bcf86cd799439011",
      "items": [
        {
          "_id": "507f1f77bcf86cd799439021",
          "productId": "507f1f77bcf86cd799439012",
          "variantId": "507f1f77bcf86cd799439013",
          "quantity": 3,
          "addedAt": "2024-01-15T10:30:00.000Z"
        }
      ],
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Cart item not found

---

#### Remove Cart Item

Remove an item from the cart.

**Endpoint:** `DELETE /api/cart/items/:productId`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `variantId` (optional): Specific variant to remove

**Example:** `DELETE /api/cart/items/507f1f77bcf86cd799439012?variantId=507f1f77bcf86cd799439013`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "cart": {
      "_id": "507f1f77bcf86cd799439020",
      "userId": "507f1f77bcf86cd799439011",
      "items": [],
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Cart item not found

---

#### Clear Cart

Remove all items from the cart.

**Endpoint:** `DELETE /api/cart`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Cart cleared successfully"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token


---

### Order Management Endpoints

#### Create Order

Create a new order from the user's cart.

**Endpoint:** `POST /api/orders`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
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

**Success Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "order": {
      "_id": "507f1f77bcf86cd799439030",
      "userId": "507f1f77bcf86cd799439011",
      "orderNumber": "ORD-20240115-001",
      "items": [
        {
          "_id": "507f1f77bcf86cd799439031",
          "productId": "507f1f77bcf86cd799439012",
          "productSnapshot": {
            "name": "Black Evening Gown",
            "price": 299.99,
            "image": "https://example.com/image1.jpg"
          },
          "variantId": "507f1f77bcf86cd799439013",
          "quantity": 2,
          "price": 299.99
        }
      ],
      "totalAmount": 599.98,
      "shippingAddress": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zipCode": "10001",
        "country": "USA"
      },
      "status": "pending",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed or cart is empty
- `401 Unauthorized`: Missing or invalid token

---

#### Get User Orders

Get all orders for the authenticated user.

**Endpoint:** `GET /api/orders`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `GET /api/orders?page=1&limit=20`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "_id": "507f1f77bcf86cd799439030",
        "orderNumber": "ORD-20240115-001",
        "totalAmount": 599.98,
        "status": "pending",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 5,
      "page": 1,
      "pages": 1,
      "limit": 20
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token


---

#### Get Order by ID

Get detailed information about a specific order.

**Endpoint:** `GET /api/orders/:id`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "order": {
      "_id": "507f1f77bcf86cd799439030",
      "userId": "507f1f77bcf86cd799439011",
      "orderNumber": "ORD-20240115-001",
      "items": [
        {
          "_id": "507f1f77bcf86cd799439031",
          "productId": "507f1f77bcf86cd799439012",
          "productSnapshot": {
            "name": "Black Evening Gown",
            "price": 299.99,
            "image": "https://example.com/image1.jpg"
          },
          "variantId": "507f1f77bcf86cd799439013",
          "quantity": 2,
          "price": 299.99
        }
      ],
      "totalAmount": 599.98,
      "shippingAddress": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zipCode": "10001",
        "country": "USA"
      },
      "status": "pending",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: Order does not belong to user
- `404 Not Found`: Order not found

---

#### Get All Orders (Admin Only)

Get all orders with filtering and pagination.

**Endpoint:** `GET /api/admin/orders`

**Authentication:** Required (Admin role)

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (pending/processing/shipped/delivered/cancelled)

**Example:** `GET /api/admin/orders?status=pending&page=1&limit=20`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "_id": "507f1f77bcf86cd799439030",
        "userId": {
          "_id": "507f1f77bcf86cd799439011",
          "email": "user@example.com",
          "firstName": "John",
          "lastName": "Doe"
        },
        "orderNumber": "ORD-20240115-001",
        "totalAmount": 599.98,
        "status": "pending",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 100,
      "page": 1,
      "pages": 5,
      "limit": 20
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an admin


---

#### Update Order Status (Admin Only)

Update the status of an order.

**Endpoint:** `PUT /api/admin/orders/:id/status`

**Authentication:** Required (Admin role)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "shipped"
}
```

**Valid Status Values:**
- `pending`
- `processing`
- `shipped`
- `delivered`
- `cancelled`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "order": {
      "_id": "507f1f77bcf86cd799439030",
      "orderNumber": "ORD-20240115-001",
      "status": "shipped",
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid status value
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not an admin
- `404 Not Found`: Order not found

---

### Review Management Endpoints

#### Create Review

Create a review for a product.

**Endpoint:** `POST /api/products/:productId/reviews`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Absolutely love this dress! Perfect fit and beautiful quality."
}
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "review": {
      "_id": "507f1f77bcf86cd799439040",
      "userId": "507f1f77bcf86cd799439011",
      "productId": "507f1f77bcf86cd799439012",
      "rating": 5,
      "comment": "Absolutely love this dress! Perfect fit and beautiful quality.",
      "verifiedPurchase": false,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed (rating must be 1-5)
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Product not found
- `409 Conflict`: User already reviewed this product


---

#### Get Product Reviews

Get all reviews for a specific product.

**Endpoint:** `GET /api/products/:productId/reviews`

**Authentication:** Not required

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Example:** `GET /api/products/507f1f77bcf86cd799439012/reviews?page=1&limit=20`

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "_id": "507f1f77bcf86cd799439040",
        "userId": {
          "_id": "507f1f77bcf86cd799439011",
          "firstName": "John",
          "lastName": "Doe"
        },
        "productId": "507f1f77bcf86cd799439012",
        "rating": 5,
        "comment": "Absolutely love this dress! Perfect fit and beautiful quality.",
        "verifiedPurchase": false,
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 23,
      "page": 1,
      "pages": 2,
      "limit": 20
    }
  }
}
```

**Error Responses:**
- `404 Not Found`: Product not found

---

#### Update Review

Update an existing review (only by the review author).

**Endpoint:** `PUT /api/reviews/:id`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "rating": 4,
  "comment": "Updated review: Still great, but found a small issue with the zipper."
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "review": {
      "_id": "507f1f77bcf86cd799439040",
      "userId": "507f1f77bcf86cd799439011",
      "productId": "507f1f77bcf86cd799439012",
      "rating": 4,
      "comment": "Updated review: Still great, but found a small issue with the zipper.",
      "verifiedPurchase": false,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T11:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not the review author
- `404 Not Found`: Review not found

---

#### Delete Review

Delete a review (only by the review author).

**Endpoint:** `DELETE /api/reviews/:id`

**Authentication:** Required

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Review deleted successfully"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `403 Forbidden`: User is not the review author
- `404 Not Found`: Review not found

---

## Additional Notes

### Rate Limiting

Consider implementing rate limiting on authentication endpoints to prevent brute force attacks.

### CORS Configuration

The API supports CORS for frontend integration. Configure allowed origins via the `CORS_ORIGIN` environment variable.

### Data Validation

All request bodies are validated using express-validator. Validation errors return detailed field-level error messages.

### Security Best Practices

- All passwords are hashed using Argon2id with secure parameters
- JWT tokens expire after 24 hours (configurable)
- Sensitive data is never exposed in error responses
- Role-based access control enforces authorization
- Input sanitization prevents injection attacks

### Testing

Use tools like Postman, Insomnia, or curl to test the API endpoints. Remember to include the JWT token in the Authorization header for protected endpoints.

**Example curl request:**
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer your-jwt-token-here"
```

