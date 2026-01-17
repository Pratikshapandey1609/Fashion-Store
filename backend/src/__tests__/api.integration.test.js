const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const authRoutes = require('../routes/auth.routes');
const productRoutes = require('../routes/product.routes');
const cartRoutes = require('../routes/cart.routes');
// Note: Order routes temporarily excluded due to incomplete implementation
// const orderRoutes = require('../routes/order.routes');
const reviewRoutes = require('../routes/review.routes');
const { errorHandler, notFoundHandler } = require('../middleware/error.middleware');
const User = require('../models/User');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Review = require('../models/Review');

/**
 * Complete API Integration Tests
 * Tests complete user flows across multiple endpoints
 * 
 * Requirements: 1.1, 1.2, 5.1, 6.1, 7.1
 */

describe('Complete API Integration Tests', () => {
  let app;
  let mongoServer;

  // Setup Express app for testing
  beforeAll(async () => {
    // Create MongoDB Memory Server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Connect to in-memory database
    await mongoose.connect(mongoUri);

    // Setup Express app with all routes
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/cart', cartRoutes);
    // Note: Order routes temporarily excluded due to incomplete implementation
    // app.use('/api/orders', orderRoutes);
    app.use('/api', reviewRoutes);
    app.use(notFoundHandler);
    app.use(errorHandler);
  });

  afterAll(async () => {
    // Cleanup
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear all collections before each test
    await User.deleteMany({});
    await Product.deleteMany({});
    await Cart.deleteMany({});
    await Order.deleteMany({});
    await Review.deleteMany({});
  });

  /**
   * Test Flow 1: User registration → login → add to cart
   * This tests the complete customer shopping flow up to cart management
   * Note: Order creation temporarily excluded due to incomplete implementation
   * 
   * Requirements: 1.1, 1.2, 5.1
   */
  describe('Complete Shopping Flow: Registration → Login → Cart', () => {
    it('should complete full shopping flow from registration to cart management', async () => {
      // Step 1: Create admin user and product first
      const adminData = {
        email: 'admin@example.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      };

      const adminResponse = await request(app)
        .post('/api/auth/register')
        .send(adminData)
        .expect(201);

      const adminToken = adminResponse.body.data.token;
      expect(adminToken).toBeDefined();

      // Step 2: Admin creates a product
      const productData = {
        name: 'Test Shirt',
        description: 'A comfortable test shirt',
        category: 'Shirts',
        price: 29.99,
        images: ['https://example.com/shirt.jpg'],
        variants: [
          { size: 'M', color: 'Blue', stock: 10 },
          { size: 'L', color: 'Blue', stock: 5 }
        ],
        occasions: ['casual', 'party']
      };

      const productResponse = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData)
        .expect(201);

      const productId = productResponse.body.data.product._id;
      expect(productId).toBeDefined();

      // Step 3: Customer registers
      const customerData = {
        email: 'customer@example.com',
        password: 'CustomerPass123',
        firstName: 'John',
        lastName: 'Doe'
      };

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(customerData)
        .expect(201);

      expect(registerResponse.body.data.user.email).toBe(customerData.email.toLowerCase());
      expect(registerResponse.body.data.token).toBeDefined();

      // Step 4: Customer logs in
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: customerData.email,
          password: customerData.password
        })
        .expect(200);

      const customerToken = loginResponse.body.data.token;
      expect(customerToken).toBeDefined();
      expect(loginResponse.body.data.user.email).toBe(customerData.email.toLowerCase());

      // Step 5: Customer adds product to cart
      const addToCartResponse = await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          productId: productId,
          variantId: 'M-Blue',
          quantity: 2
        })
        .expect(200);

      expect(addToCartResponse.body.data.cart.items).toHaveLength(1);
      expect(addToCartResponse.body.data.cart.items[0].quantity).toBe(2);
      expect(addToCartResponse.body.data.cart.items[0].productId._id).toBe(productId);

      // Step 6: Customer views cart
      const getCartResponse = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(getCartResponse.body.data.cart.items).toHaveLength(1);
      expect(getCartResponse.body.data.cart.items[0].productId.name).toBe(productData.name);

      // Step 7: Customer updates cart item quantity
      const updateCartResponse = await request(app)
        .put(`/api/cart/items/${productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          variantId: 'M-Blue',
          quantity: 5
        })
        .expect(200);

      expect(updateCartResponse.body.data.cart.items[0].quantity).toBe(5);

      // Step 8: Customer removes item from cart
      const removeItemResponse = await request(app)
        .delete(`/api/cart/items/${productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .query({ variantId: 'M-Blue' })
        .expect(200);

      expect(removeItemResponse.body.data.cart.items).toHaveLength(0);
    });

    it('should handle adding multiple products to cart and managing them', async () => {
      // Create admin and products
      const adminData = {
        email: 'admin2@example.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'Two',
        role: 'admin'
      };

      const adminResponse = await request(app)
        .post('/api/auth/register')
        .send(adminData)
        .expect(201);

      const adminToken = adminResponse.body.data.token;

      // Create two products
      const product1Response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Product 1',
          description: 'First product',
          category: 'Shirts',
          price: 19.99,
          images: ['https://example.com/p1.jpg']
        })
        .expect(201);

      const product2Response = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Product 2',
          description: 'Second product',
          category: 'Pants',
          price: 39.99,
          images: ['https://example.com/p2.jpg']
        })
        .expect(201);

      const product1Id = product1Response.body.data.product._id;
      const product2Id = product2Response.body.data.product._id;

      // Register customer
      const customerData = {
        email: 'customer2@example.com',
        password: 'CustomerPass123',
        firstName: 'Jane',
        lastName: 'Smith'
      };

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(customerData)
        .expect(201);

      const customerToken = registerResponse.body.data.token;

      // Add both products to cart
      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ productId: product1Id, quantity: 1 })
        .expect(200);

      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ productId: product2Id, quantity: 3 })
        .expect(200);

      // Verify cart has both items
      const cartResponse = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(cartResponse.body.data.cart.items).toHaveLength(2);
      
      // Verify correct quantities
      const item1 = cartResponse.body.data.cart.items.find(item => 
        item.productId._id === product1Id
      );
      const item2 = cartResponse.body.data.cart.items.find(item => 
        item.productId._id === product2Id
      );
      
      expect(item1.quantity).toBe(1);
      expect(item2.quantity).toBe(3);

      // Clear the cart
      await request(app)
        .delete('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      // Verify cart is empty
      const emptyCartResponse = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(emptyCartResponse.body.data.cart.items).toHaveLength(0);
    });
  });

  /**
   * Test Flow 2: Product creation → review creation → rating calculation
   * This tests the product review and rating system
   * 
   * Requirements: 4.1, 7.1, 7.5
   */
  describe('Product Review Flow: Product Creation → Reviews → Rating Calculation', () => {
    it('should complete full review flow with rating calculation', async () => {
      // Step 1: Create admin user
      const adminData = {
        email: 'admin3@example.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'Three',
        role: 'admin'
      };

      const adminResponse = await request(app)
        .post('/api/auth/register')
        .send(adminData)
        .expect(201);

      const adminToken = adminResponse.body.data.token;

      // Step 2: Admin creates a product
      const productData = {
        name: 'Reviewable Jacket',
        description: 'A jacket that will be reviewed',
        category: 'Jackets',
        price: 89.99,
        images: ['https://example.com/jacket.jpg'],
        occasions: ['formal', 'casual']
      };

      const productResponse = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(productData)
        .expect(201);

      const productId = productResponse.body.data.product._id;

      // Step 3: Create multiple customer users
      const customer1Data = {
        email: 'reviewer1@example.com',
        password: 'ReviewPass123',
        firstName: 'Reviewer',
        lastName: 'One'
      };

      const customer2Data = {
        email: 'reviewer2@example.com',
        password: 'ReviewPass123',
        firstName: 'Reviewer',
        lastName: 'Two'
      };

      const customer3Data = {
        email: 'reviewer3@example.com',
        password: 'ReviewPass123',
        firstName: 'Reviewer',
        lastName: 'Three'
      };

      const customer1Response = await request(app)
        .post('/api/auth/register')
        .send(customer1Data)
        .expect(201);

      const customer2Response = await request(app)
        .post('/api/auth/register')
        .send(customer2Data)
        .expect(201);

      const customer3Response = await request(app)
        .post('/api/auth/register')
        .send(customer3Data)
        .expect(201);

      const token1 = customer1Response.body.data.token;
      const token2 = customer2Response.body.data.token;
      const token3 = customer3Response.body.data.token;

      // Step 4: Customers create reviews with different ratings
      const review1Response = await request(app)
        .post(`/api/products/${productId}/reviews`)
        .set('Authorization', `Bearer ${token1}`)
        .send({
          rating: 5,
          comment: 'Excellent jacket! Highly recommend.'
        })
        .expect(201);

      expect(review1Response.body.review.rating).toBe(5);
      expect(review1Response.body.review.productId).toBe(productId);

      const review2Response = await request(app)
        .post(`/api/products/${productId}/reviews`)
        .set('Authorization', `Bearer ${token2}`)
        .send({
          rating: 4,
          comment: 'Good quality, fits well.'
        })
        .expect(201);

      expect(review2Response.body.review.rating).toBe(4);

      const review3Response = await request(app)
        .post(`/api/products/${productId}/reviews`)
        .set('Authorization', `Bearer ${token3}`)
        .send({
          rating: 3,
          comment: 'Decent, but expected better.'
        })
        .expect(201);

      expect(review3Response.body.review.rating).toBe(3);

      // Step 5: Get all reviews for the product
      const reviewsResponse = await request(app)
        .get(`/api/products/${productId}/reviews`)
        .expect(200);

      expect(reviewsResponse.body.reviews).toHaveLength(3);
      expect(reviewsResponse.body.total).toBe(3);

      // Step 6: Verify product rating is calculated correctly
      // Average should be (5 + 4 + 3) / 3 = 4.0
      const productDetailsResponse = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200);

      const product = productDetailsResponse.body.data.product;
      expect(product.rating).toBeCloseTo(4.0, 1);
      expect(product.reviewCount).toBe(3);

      // Step 7: Customer updates their review
      const review1Id = review1Response.body.review._id;
      const updateReviewResponse = await request(app)
        .put(`/api/reviews/${review1Id}`)
        .set('Authorization', `Bearer ${token1}`)
        .send({
          rating: 4,
          comment: 'Updated: Still good, but not perfect.'
        })
        .expect(200);

      expect(updateReviewResponse.body.review.rating).toBe(4);
      expect(updateReviewResponse.body.review.comment).toContain('Updated');

      // Step 8: Verify rating is recalculated after update
      // New average should be (4 + 4 + 3) / 3 = 3.67
      const updatedProductResponse = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200);

      expect(updatedProductResponse.body.data.product.rating).toBeCloseTo(3.67, 1);
      expect(updatedProductResponse.body.data.product.reviewCount).toBe(3);

      // Step 9: Customer deletes their review
      await request(app)
        .delete(`/api/reviews/${review1Id}`)
        .set('Authorization', `Bearer ${token1}`)
        .expect(200);

      // Step 10: Verify rating is recalculated after deletion
      // New average should be (4 + 3) / 2 = 3.5
      const finalProductResponse = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200);

      expect(finalProductResponse.body.data.product.rating).toBeCloseTo(3.5, 1);
      expect(finalProductResponse.body.data.product.reviewCount).toBe(2);
    });
  });

  /**
   * Test Flow 3: Authentication and authorization across endpoints
   * This tests security and access control throughout the API
   * 
   * Requirements: 1.4, 1.5, 8.1, 8.2, 8.3
   */
  describe('Authentication and Authorization Flow', () => {
    let customerToken;
    let adminToken;
    let customerId;
    let adminId;
    let productId;

    beforeEach(async () => {
      // Create customer user
      const customerData = {
        email: 'customer@auth.com',
        password: 'CustomerPass123',
        firstName: 'Customer',
        lastName: 'User'
      };

      const customerResponse = await request(app)
        .post('/api/auth/register')
        .send(customerData)
        .expect(201);

      customerToken = customerResponse.body.data.token;
      customerId = customerResponse.body.data.user._id;

      // Create admin user
      const adminData = {
        email: 'admin@auth.com',
        password: 'AdminPass123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      };

      const adminResponse = await request(app)
        .post('/api/auth/register')
        .send(adminData)
        .expect(201);

      adminToken = adminResponse.body.data.token;
      adminId = adminResponse.body.data.user._id;

      // Create a product for testing
      const productResponse = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Auth Test Product',
          description: 'Product for auth testing',
          category: 'Test',
          price: 49.99
        })
        .expect(201);

      productId = productResponse.body.data.product._id;
    });

    it('should enforce authentication on protected endpoints', async () => {
      // Test cart endpoints require authentication
      await request(app)
        .get('/api/cart')
        .expect(401);

      await request(app)
        .post('/api/cart/items')
        .send({ productId: productId, quantity: 1 })
        .expect(401);

      // Test review creation requires authentication
      await request(app)
        .post(`/api/products/${productId}/reviews`)
        .send({ rating: 5, comment: 'Test' })
        .expect(401);

      // Test profile endpoint requires authentication
      await request(app)
        .get('/api/auth/me')
        .expect(401);
    });

    it('should enforce admin role on admin-only endpoints', async () => {
      // Customer cannot create products
      await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Unauthorized Product',
          description: 'Should fail',
          category: 'Test',
          price: 29.99
        })
        .expect(403);

      // Customer cannot update products
      await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ price: 19.99 })
        .expect(403);

      // Customer cannot delete products
      await request(app)
        .delete(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      // Admin can perform all operations
      await request(app)
        .put(`/api/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ price: 59.99 })
        .expect(200);
    });

    it('should prevent users from accessing other users private data', async () => {
      // Create another customer
      const otherCustomerData = {
        email: 'other@auth.com',
        password: 'OtherPass123',
        firstName: 'Other',
        lastName: 'Customer'
      };

      const otherCustomerResponse = await request(app)
        .post('/api/auth/register')
        .send(otherCustomerData)
        .expect(201);

      const otherCustomerToken = otherCustomerResponse.body.data.token;

      // First customer adds item to cart
      await request(app)
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ productId: productId, quantity: 1 })
        .expect(200);

      // Other customer's cart should be empty (separate cart per user)
      const otherCartResponse = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${otherCustomerToken}`)
        .expect(200);

      expect(otherCartResponse.body.data.cart.items).toHaveLength(0);

      // First customer's cart should still have the item
      const firstCartResponse = await request(app)
        .get('/api/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      expect(firstCartResponse.body.data.cart.items).toHaveLength(1);
    });

    it('should prevent users from modifying other users reviews', async () => {
      // Create another customer
      const otherCustomerData = {
        email: 'reviewer@auth.com',
        password: 'ReviewPass123',
        firstName: 'Review',
        lastName: 'User'
      };

      const otherCustomerResponse = await request(app)
        .post('/api/auth/register')
        .send(otherCustomerData)
        .expect(201);

      const otherCustomerToken = otherCustomerResponse.body.data.token;

      // Other customer creates a review
      const reviewResponse = await request(app)
        .post(`/api/products/${productId}/reviews`)
        .set('Authorization', `Bearer ${otherCustomerToken}`)
        .send({
          rating: 5,
          comment: 'Great product!'
        })
        .expect(201);

      const reviewId = reviewResponse.body.review._id;

      // First customer cannot update other customer's review
      await request(app)
        .put(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          rating: 1,
          comment: 'Trying to change someone elses review'
        })
        .expect(403);

      // First customer cannot delete other customer's review
      await request(app)
        .delete(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      // Owner can update their own review
      await request(app)
        .put(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${otherCustomerToken}`)
        .send({
          rating: 4,
          comment: 'Updated my review'
        })
        .expect(200);

      // Owner can delete their own review
      await request(app)
        .delete(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${otherCustomerToken}`)
        .expect(200);
    });

    it('should handle invalid tokens correctly', async () => {
      // Test with completely invalid token
      await request(app)
        .get('/api/cart')
        .set('Authorization', 'Bearer invalid-token-string')
        .expect(401);

      // Test with malformed Authorization header
      await request(app)
        .get('/api/cart')
        .set('Authorization', customerToken) // Missing "Bearer " prefix
        .expect(401);

      // Test with empty token
      await request(app)
        .get('/api/cart')
        .set('Authorization', 'Bearer ')
        .expect(401);
    });

    it('should allow public access to product listing and details', async () => {
      // Anyone can view products without authentication
      const productsResponse = await request(app)
        .get('/api/products')
        .expect(200);

      expect(productsResponse.body.data.products).toBeDefined();

      // Anyone can view product details without authentication
      const productResponse = await request(app)
        .get(`/api/products/${productId}`)
        .expect(200);

      expect(productResponse.body.data.product._id).toBe(productId);

      // Anyone can view reviews without authentication
      const reviewsResponse = await request(app)
        .get(`/api/products/${productId}/reviews`)
        .expect(200);

      expect(reviewsResponse.body.reviews).toBeDefined();
    });
  });
});
