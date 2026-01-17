const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const {
  createOrder,
  getOrderById,
  getUserOrders,
  getAllOrders,
  updateOrderStatus
} = require('../order.service');
const Order = require('../../models/Order');
const Cart = require('../../models/Cart');
const Product = require('../../models/Product');
const User = require('../../models/User');

describe('Order Service Unit Tests', () => {
  let mongoServer;
  let testUser;
  let testProduct1;
  let testProduct2;

  beforeAll(async () => {
    // Create MongoDB Memory Server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Connect to in-memory database
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    // Cleanup
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear database before each test
    await Order.deleteMany({});
    await Cart.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});

    // Create test user
    testUser = await User.create({
      email: 'test@example.com',
      password: 'hashedpassword123',
      firstName: 'Test',
      lastName: 'User',
      role: 'customer'
    });

    // Create test products
    testProduct1 = await Product.create({
      name: 'Test Product 1',
      description: 'First test product',
      category: 'Test',
      price: 50.00,
      images: ['image1.jpg', 'image2.jpg'],
      variants: [{ size: 'M', color: 'Blue', stock: 10 }]
    });

    testProduct2 = await Product.create({
      name: 'Test Product 2',
      description: 'Second test product',
      category: 'Test',
      price: 75.00,
      images: ['image3.jpg'],
      variants: [{ size: 'L', color: 'Red', stock: 5 }]
    });
  });

  describe('createOrder', () => {
    /**
     * Test order creation from cart
     * Requirements: 6.1
     */
    it('should create order from cart with valid data', async () => {
      // Create cart with items
      const cart = await Cart.create({
        userId: testUser._id,
        items: [
          {
            productId: testProduct1._id,
            variantId: 'variant-1',
            quantity: 2
          },
          {
            productId: testProduct2._id,
            variantId: 'variant-2',
            quantity: 1
          }
        ]
      });

      const shippingAddress = {
        street: '123 Main St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Test Country'
      };

      const order = await createOrder(testUser._id.toString(), shippingAddress);

      expect(order).toBeDefined();
      expect(order._id).toBeDefined();
      expect(order.userId.toString()).toBe(testUser._id.toString());
      expect(order.orderNumber).toBeDefined();
      expect(order.orderNumber).toMatch(/^ORD-\d+-\d{4}$/);
      expect(order.items).toHaveLength(2);
      expect(order.totalAmount).toBe(175.00); // (50 * 2) + (75 * 1)
      expect(order.shippingAddress.street).toBe(shippingAddress.street);
      expect(order.shippingAddress.city).toBe(shippingAddress.city);
      expect(order.shippingAddress.state).toBe(shippingAddress.state);
      expect(order.shippingAddress.zipCode).toBe(shippingAddress.zipCode);
      expect(order.shippingAddress.country).toBe(shippingAddress.country);
      expect(order.status).toBe('pending');
      expect(order.createdAt).toBeDefined();
    });

    /**
     * Test cart clearing after order creation
     * Requirements: 6.1
     */
    it('should clear cart after order creation', async () => {
      // Create cart with items
      await Cart.create({
        userId: testUser._id,
        items: [
          {
            productId: testProduct1._id,
            quantity: 1
          }
        ]
      });

      const shippingAddress = {
        street: '123 Main St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Test Country'
      };

      await createOrder(testUser._id.toString(), shippingAddress);

      // Verify cart is cleared
      const cart = await Cart.findOne({ userId: testUser._id });
      expect(cart).toBeDefined();
      expect(cart.items).toHaveLength(0);
    });

    /**
     * Test product snapshot capture
     * Requirements: 6.2
     */
    it('should capture product snapshots at time of order', async () => {
      // Create cart with items
      await Cart.create({
        userId: testUser._id,
        items: [
          {
            productId: testProduct1._id,
            variantId: 'variant-1',
            quantity: 1
          }
        ]
      });

      const shippingAddress = {
        street: '123 Main St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Test Country'
      };

      const order = await createOrder(testUser._id.toString(), shippingAddress);

      // Verify product snapshot
      expect(order.items[0].productSnapshot).toBeDefined();
      expect(order.items[0].productSnapshot.name).toBe('Test Product 1');
      expect(order.items[0].productSnapshot.price).toBe(50.00);
      expect(order.items[0].productSnapshot.image).toBe('image1.jpg');
      expect(order.items[0].productId.toString()).toBe(testProduct1._id.toString());
      expect(order.items[0].variantId).toBe('variant-1');
      expect(order.items[0].quantity).toBe(1);
      expect(order.items[0].price).toBe(50.00);

    });

    /**
     * Test order creation with empty cart
     * Requirements: 6.1
     */
    it('should throw error when cart is empty', async () => {
      // Create empty cart
      await Cart.create({
        userId: testUser._id,
        items: []
      });

      const shippingAddress = {
        street: '123 Main St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Test Country'
      };

      await expect(createOrder(testUser._id.toString(), shippingAddress))
        .rejects
        .toThrow('Cart is empty');
    });
  });

  describe('getOrderById', () => {
    /**
     * Test order retrieval by ID
     * Requirements: 6.4
     */
    it('should retrieve order by ID', async () => {
      // Create an order
      const order = await Order.create({
        userId: testUser._id,
        orderNumber: 'ORD-123-4567',
        items: [{
          productId: testProduct1._id,
          productSnapshot: {
            name: testProduct1.name,
            price: testProduct1.price,
            image: testProduct1.images[0]
          },
          quantity: 1,
          price: testProduct1.price
        }],
        totalAmount: testProduct1.price,
        shippingAddress: {
          street: '123 Main St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'Test Country'
        },
        status: 'pending'
      });

      const retrievedOrder = await getOrderById(order._id.toString());

      expect(retrievedOrder).toBeDefined();
      expect(retrievedOrder._id.toString()).toBe(order._id.toString());
      expect(retrievedOrder.orderNumber).toBe('ORD-123-4567');
    });

    /**
     * Test order retrieval with invalid ID
     * Requirements: 6.4
     */
    it('should return null for non-existent order', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const order = await getOrderById(fakeId.toString());
      expect(order).toBeNull();
    });
  });

  describe('getUserOrders', () => {
    /**
     * Test retrieving user orders
     * Requirements: 6.3
     */
    it('should retrieve all orders for a user', async () => {
      // Create multiple orders with slight delay to ensure different timestamps
      const order1 = await Order.create({
        userId: testUser._id,
        orderNumber: 'ORD-123-0001',
        items: [{
          productId: testProduct1._id,
          productSnapshot: {
            name: testProduct1.name,
            price: testProduct1.price,
            image: testProduct1.images[0]
          },
          quantity: 1,
          price: testProduct1.price
        }],
        totalAmount: testProduct1.price,
        shippingAddress: {
          street: '123 Main St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'Test Country'
        },
        status: 'pending'
      });

      // Small delay to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));

      const order2 = await Order.create({
        userId: testUser._id,
        orderNumber: 'ORD-123-0002',
        items: [{
          productId: testProduct2._id,
          productSnapshot: {
            name: testProduct2.name,
            price: testProduct2.price,
            image: testProduct2.images[0]
          },
          quantity: 1,
          price: testProduct2.price
        }],
        totalAmount: testProduct2.price,
        shippingAddress: {
          street: '456 Oak Ave',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'Test Country'
        },
        status: 'shipped'
      });

      const result = await getUserOrders(testUser._id.toString(), { page: 1, limit: 10 });

      expect(result.orders).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.orders[0].orderNumber).toBe('ORD-123-0002'); // Most recent first
      expect(result.orders[1].orderNumber).toBe('ORD-123-0001');
    });

    /**
     * Test pagination
     * Requirements: 6.3
     */
    it('should paginate user orders', async () => {
      // Create 3 orders
      for (let i = 0; i < 3; i++) {
        await Order.create({
          userId: testUser._id,
          orderNumber: `ORD-123-000${i + 1}`,
          items: [{
            productId: testProduct1._id,
            productSnapshot: {
              name: testProduct1.name,
              price: testProduct1.price,
              image: testProduct1.images[0]
            },
            quantity: 1,
            price: testProduct1.price
          }],
          totalAmount: testProduct1.price,
          shippingAddress: {
            street: '123 Main St',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'Test Country'
          },
          status: 'pending'
        });
      }

      const result = await getUserOrders(testUser._id.toString(), { page: 1, limit: 2 });

      expect(result.orders).toHaveLength(2);
      expect(result.total).toBe(3);
    });
  });

  describe('getAllOrders', () => {
    /**
     * Test retrieving all orders (admin)
     * Requirements: 6.5
     */
    it('should retrieve all orders with pagination', async () => {
      // Create orders for different users
      const user2 = await User.create({
        email: 'user2@example.com',
        password: 'hashedpassword123',
        firstName: 'User',
        lastName: 'Two',
        role: 'customer'
      });

      await Order.create([
        {
          userId: testUser._id,
          orderNumber: 'ORD-123-0001',
          items: [{
            productId: testProduct1._id,
            productSnapshot: {
              name: testProduct1.name,
              price: testProduct1.price,
              image: testProduct1.images[0]
            },
            quantity: 1,
            price: testProduct1.price
          }],
          totalAmount: testProduct1.price,
          shippingAddress: {
            street: '123 Main St',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'Test Country'
          },
          status: 'pending'
        },
        {
          userId: user2._id,
          orderNumber: 'ORD-124-0001',
          items: [{
            productId: testProduct2._id,
            productSnapshot: {
              name: testProduct2.name,
              price: testProduct2.price,
              image: testProduct2.images[0]
            },
            quantity: 1,
            price: testProduct2.price
          }],
          totalAmount: testProduct2.price,
          shippingAddress: {
            street: '456 Oak Ave',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'Test Country'
          },
          status: 'shipped'
        }
      ]);

      const result = await getAllOrders({}, { page: 1, limit: 10 });

      expect(result.orders).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    /**
     * Test filtering by status
     * Requirements: 6.5
     */
    it('should filter orders by status', async () => {
      await Order.create([
        {
          userId: testUser._id,
          orderNumber: 'ORD-123-0001',
          items: [{
            productId: testProduct1._id,
            productSnapshot: {
              name: testProduct1.name,
              price: testProduct1.price,
              image: testProduct1.images[0]
            },
            quantity: 1,
            price: testProduct1.price
          }],
          totalAmount: testProduct1.price,
          shippingAddress: {
            street: '123 Main St',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'Test Country'
          },
          status: 'pending'
        },
        {
          userId: testUser._id,
          orderNumber: 'ORD-123-0002',
          items: [{
            productId: testProduct2._id,
            productSnapshot: {
              name: testProduct2.name,
              price: testProduct2.price,
              image: testProduct2.images[0]
            },
            quantity: 1,
            price: testProduct2.price
          }],
          totalAmount: testProduct2.price,
          shippingAddress: {
            street: '456 Oak Ave',
            city: 'Test City',
            state: 'TS',
            zipCode: '12345',
            country: 'Test Country'
          },
          status: 'shipped'
        }
      ]);

      const result = await getAllOrders({ status: 'shipped' }, { page: 1, limit: 10 });

      expect(result.orders).toHaveLength(1);
      expect(result.orders[0].status).toBe('shipped');
    });
  });

  describe('updateOrderStatus', () => {
    /**
     * Test order status updates
     * Requirements: 6.5
     */
    it('should update order status', async () => {
      const order = await Order.create({
        userId: testUser._id,
        orderNumber: 'ORD-123-0001',
        items: [{
          productId: testProduct1._id,
          productSnapshot: {
            name: testProduct1.name,
            price: testProduct1.price,
            image: testProduct1.images[0]
          },
          quantity: 1,
          price: testProduct1.price
        }],
        totalAmount: testProduct1.price,
        shippingAddress: {
          street: '123 Main St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'Test Country'
        },
        status: 'pending'
      });

      const updatedOrder = await updateOrderStatus(order._id.toString(), 'shipped');

      expect(updatedOrder.status).toBe('shipped');
    });

    /**
     * Test invalid status update
     * Requirements: 6.5
     */
    it('should throw error for invalid status', async () => {
      const order = await Order.create({
        userId: testUser._id,
        orderNumber: 'ORD-123-0001',
        items: [{
          productId: testProduct1._id,
          productSnapshot: {
            name: testProduct1.name,
            price: testProduct1.price,
            image: testProduct1.images[0]
          },
          quantity: 1,
          price: testProduct1.price
        }],
        totalAmount: testProduct1.price,
        shippingAddress: {
          street: '123 Main St',
          city: 'Test City',
          state: 'TS',
          zipCode: '12345',
          country: 'Test Country'
        },
        status: 'pending'
      });

      await expect(updateOrderStatus(order._id.toString(), 'invalid-status'))
        .rejects
        .toThrow();
    });
  });
});
