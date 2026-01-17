const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const fc = require('fast-check');
const { addItem, getCart, clearCart, updateItemQuantity, removeItem } = require('../cart.service');
const Cart = require('../../models/Cart');
const Product = require('../../models/Product');
const User = require('../../models/User');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Cart.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({});
});

describe('Cart Service - Property-Based Tests', () => {
  // Feature: backend-api-service, Property 5: Cart Item Idempotence
  // Validates: Requirements 5.1, 5.2
  describe('Property 5: Cart Item Idempotence', () => {
    it('should increase quantity when adding the same product twice, not create duplicate items', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 10 }), // First quantity
          fc.integer({ min: 1, max: 10 }), // Second quantity
          fc.option(fc.string({ minLength: 1, maxLength: 20 }), { nil: null }), // Optional variantId
          async (quantity1, quantity2, variantId) => {
            // Create a test user
            const user = await User.create({
              email: `test-${Date.now()}-${Math.random()}@example.com`,
              password: 'hashedpassword123',
              firstName: 'Test',
              lastName: 'User',
              role: 'customer'
            });

            // Create a test product
            const product = await Product.create({
              name: 'Test Product',
              description: 'Test Description',
              category: 'Test Category',
              price: 99.99,
              images: ['test.jpg'],
              variants: [],
              occasions: ['casual']
            });

            // Add the same product twice
            await addItem(user._id.toString(), product._id.toString(), variantId, quantity1);
            await addItem(user._id.toString(), product._id.toString(), variantId, quantity2);

            // Get the cart
            const cart = await getCart(user._id.toString());

            // Property: There should be exactly ONE item in the cart
            expect(cart.items.length).toBe(1);

            // Property: The quantity should be the sum of both additions
            expect(cart.items[0].quantity).toBe(quantity1 + quantity2);

            // Property: The productId should match
            expect(cart.items[0].productId._id.toString()).toBe(product._id.toString());

            // Property: The variantId should match
            expect(cart.items[0].variantId).toBe(variantId);
          }
        ),
        { numRuns: 100 }
      );
    }, 60000); // 60 second timeout

    it('should create separate items for different variants of the same product', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 10 }), // Quantity for variant 1
          fc.integer({ min: 1, max: 10 }), // Quantity for variant 2
          fc.string({ minLength: 1, maxLength: 20 }), // Variant 1 ID
          fc.string({ minLength: 1, maxLength: 20 }), // Variant 2 ID
          async (quantity1, quantity2, variantId1, variantId2) => {
            // Only test when variants are different
            fc.pre(variantId1 !== variantId2);

            // Create a test user
            const user = await User.create({
              email: `test-${Date.now()}-${Math.random()}@example.com`,
              password: 'hashedpassword123',
              firstName: 'Test',
              lastName: 'User',
              role: 'customer'
            });

            // Create a test product
            const product = await Product.create({
              name: 'Test Product',
              description: 'Test Description',
              category: 'Test Category',
              price: 99.99,
              images: ['test.jpg'],
              variants: [],
              occasions: ['casual']
            });

            // Add the same product with different variants
            await addItem(user._id.toString(), product._id.toString(), variantId1, quantity1);
            await addItem(user._id.toString(), product._id.toString(), variantId2, quantity2);

            // Get the cart
            const cart = await getCart(user._id.toString());

            // Property: There should be TWO items in the cart (different variants)
            expect(cart.items.length).toBe(2);

            // Property: Each item should have its own quantity (not combined)
            const item1 = cart.items.find(item => item.variantId === variantId1);
            const item2 = cart.items.find(item => item.variantId === variantId2);

            expect(item1).toBeDefined();
            expect(item2).toBeDefined();
            expect(item1.quantity).toBe(quantity1);
            expect(item2.quantity).toBe(quantity2);

            // Property: Both items should reference the same product
            expect(item1.productId._id.toString()).toBe(product._id.toString());
            expect(item2.productId._id.toString()).toBe(product._id.toString());
          }
        ),
        { numRuns: 100 }
      );
    }, 60000); // 60 second timeout

    it('should handle multiple additions of the same product maintaining idempotence', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 2, maxLength: 10 }), // Array of quantities
          fc.option(fc.string({ minLength: 1, maxLength: 20 }), { nil: null }), // Optional variantId
          async (quantities, variantId) => {
            // Create a test user
            const user = await User.create({
              email: `test-${Date.now()}-${Math.random()}@example.com`,
              password: 'hashedpassword123',
              firstName: 'Test',
              lastName: 'User',
              role: 'customer'
            });

            // Create a test product
            const product = await Product.create({
              name: 'Test Product',
              description: 'Test Description',
              category: 'Test Category',
              price: 99.99,
              images: ['test.jpg'],
              variants: [],
              occasions: ['casual']
            });

            // Add the same product multiple times
            for (const quantity of quantities) {
              await addItem(user._id.toString(), product._id.toString(), variantId, quantity);
            }

            // Get the cart
            const cart = await getCart(user._id.toString());

            // Property: There should be exactly ONE item in the cart
            expect(cart.items.length).toBe(1);

            // Property: The quantity should be the sum of all additions
            const expectedQuantity = quantities.reduce((sum, q) => sum + q, 0);
            expect(cart.items[0].quantity).toBe(expectedQuantity);

            // Property: The productId should match
            expect(cart.items[0].productId._id.toString()).toBe(product._id.toString());

            // Property: The variantId should match
            expect(cart.items[0].variantId).toBe(variantId);
          }
        ),
        { numRuns: 100 }
      );
    }, 60000); // 60 second timeout
  });
});

describe('Cart Service - Unit Tests', () => {
  let testUser;
  let testProduct;

  beforeEach(async () => {
    // Create a test user for all unit tests
    testUser = await User.create({
      email: `test-${Date.now()}@example.com`,
      password: 'hashedpassword123',
      firstName: 'Test',
      lastName: 'User',
      role: 'customer'
    });

    // Create a test product for all unit tests
    testProduct = await Product.create({
      name: 'Test Product',
      description: 'Test Description',
      category: 'Test Category',
      price: 99.99,
      images: ['test.jpg'],
      variants: [
        { size: 'M', color: 'Blue', stock: 10 },
        { size: 'L', color: 'Red', stock: 5 }
      ],
      occasions: ['casual']
    });
  });

  describe('addItem', () => {
    it('should add item to empty cart', async () => {
      // Add item to cart
      const cart = await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);

      // Verify cart has one item
      expect(cart.items.length).toBe(1);
      expect(cart.items[0].productId._id.toString()).toBe(testProduct._id.toString());
      expect(cart.items[0].quantity).toBe(2);
      expect(cart.items[0].variantId).toBeNull();
    });

    it('should add duplicate items by increasing quantity', async () => {
      // Add item twice
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);
      const cart = await addItem(testUser._id.toString(), testProduct._id.toString(), null, 3);

      // Verify only one item exists with combined quantity
      expect(cart.items.length).toBe(1);
      expect(cart.items[0].quantity).toBe(5); // 2 + 3
    });

    it('should add item with variant to cart', async () => {
      const variantId = 'variant-123';
      const cart = await addItem(testUser._id.toString(), testProduct._id.toString(), variantId, 1);

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].variantId).toBe(variantId);
      expect(cart.items[0].quantity).toBe(1);
    });

    it('should throw error when product does not exist', async () => {
      const fakeProductId = new mongoose.Types.ObjectId();
      
      await expect(
        addItem(testUser._id.toString(), fakeProductId.toString(), null, 1)
      ).rejects.toThrow('Product not found');
    });

    it('should create cart if it does not exist', async () => {
      // Verify no cart exists initially
      let cart = await Cart.findOne({ userId: testUser._id });
      expect(cart).toBeNull();

      // Add item
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 1);

      // Verify cart was created
      cart = await Cart.findOne({ userId: testUser._id });
      expect(cart).not.toBeNull();
      expect(cart.items.length).toBe(1);
    });
  });

  describe('updateItemQuantity', () => {
    it('should update item quantity in cart', async () => {
      // Add item first
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);

      // Update quantity
      const cart = await updateItemQuantity(testUser._id.toString(), testProduct._id.toString(), null, 5);

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].quantity).toBe(5);
    });

    it('should update quantity for specific variant', async () => {
      const variantId = 'variant-123';
      
      // Add items with different variants
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);
      await addItem(testUser._id.toString(), testProduct._id.toString(), variantId, 3);

      // Update quantity for specific variant
      const cart = await updateItemQuantity(testUser._id.toString(), testProduct._id.toString(), variantId, 10);

      expect(cart.items.length).toBe(2);
      
      const itemWithoutVariant = cart.items.find(item => !item.variantId);
      const itemWithVariant = cart.items.find(item => item.variantId === variantId);
      
      expect(itemWithoutVariant.quantity).toBe(2); // Unchanged
      expect(itemWithVariant.quantity).toBe(10); // Updated
    });

    it('should throw error when cart does not exist', async () => {
      const fakeUserId = new mongoose.Types.ObjectId();
      
      await expect(
        updateItemQuantity(fakeUserId.toString(), testProduct._id.toString(), null, 5)
      ).rejects.toThrow('Cart not found');
    });

    it('should throw error when item not found in cart', async () => {
      // Create empty cart
      await Cart.create({ userId: testUser._id, items: [] });

      await expect(
        updateItemQuantity(testUser._id.toString(), testProduct._id.toString(), null, 5)
      ).rejects.toThrow('Item not found in cart');
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', async () => {
      // Add item first
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);

      // Remove item
      const cart = await removeItem(testUser._id.toString(), testProduct._id.toString(), null);

      expect(cart.items.length).toBe(0);
    });

    it('should remove only the specified variant', async () => {
      const variantId1 = 'variant-123';
      const variantId2 = 'variant-456';
      
      // Add items with different variants
      await addItem(testUser._id.toString(), testProduct._id.toString(), variantId1, 2);
      await addItem(testUser._id.toString(), testProduct._id.toString(), variantId2, 3);

      // Remove one variant
      const cart = await removeItem(testUser._id.toString(), testProduct._id.toString(), variantId1);

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].variantId).toBe(variantId2);
      expect(cart.items[0].quantity).toBe(3);
    });

    it('should throw error when cart does not exist', async () => {
      const fakeUserId = new mongoose.Types.ObjectId();
      
      await expect(
        removeItem(fakeUserId.toString(), testProduct._id.toString(), null)
      ).rejects.toThrow('Cart not found');
    });

    it('should handle removing non-existent item gracefully', async () => {
      // Create cart with one item
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);

      // Try to remove a different product
      const fakeProductId = new mongoose.Types.ObjectId();
      const cart = await removeItem(testUser._id.toString(), fakeProductId.toString(), null);

      // Original item should still be there
      expect(cart.items.length).toBe(1);
      expect(cart.items[0].productId._id.toString()).toBe(testProduct._id.toString());
    });
  });

  describe('clearCart', () => {
    it('should clear all items from cart', async () => {
      // Add multiple items
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);
      await addItem(testUser._id.toString(), testProduct._id.toString(), 'variant-123', 3);

      // Clear cart
      await clearCart(testUser._id.toString());

      // Verify cart is empty
      const cart = await getCart(testUser._id.toString());
      expect(cart.items.length).toBe(0);
    });

    it('should throw error when cart does not exist', async () => {
      const fakeUserId = new mongoose.Types.ObjectId();
      
      await expect(
        clearCart(fakeUserId.toString())
      ).rejects.toThrow('Cart not found');
    });

    it('should handle clearing already empty cart', async () => {
      // Create empty cart
      await Cart.create({ userId: testUser._id, items: [] });

      // Clear cart (should not throw error)
      await clearCart(testUser._id.toString());

      // Verify cart is still empty
      const cart = await getCart(testUser._id.toString());
      expect(cart.items.length).toBe(0);
    });
  });

  describe('getCart', () => {
    it('should return cart with populated product details', async () => {
      // Add item
      await addItem(testUser._id.toString(), testProduct._id.toString(), null, 2);

      // Get cart
      const cart = await getCart(testUser._id.toString());

      expect(cart.items.length).toBe(1);
      expect(cart.items[0].productId).toBeDefined();
      expect(cart.items[0].productId.name).toBe('Test Product');
      expect(cart.items[0].productId.price).toBe(99.99);
    });

    it('should create empty cart if it does not exist', async () => {
      // Get cart for user without cart
      const cart = await getCart(testUser._id.toString());

      expect(cart).toBeDefined();
      expect(cart.items.length).toBe(0);
      expect(cart.userId.toString()).toBe(testUser._id.toString());
    });
  });
});
