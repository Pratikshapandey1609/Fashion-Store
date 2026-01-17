const fc = require('fast-check');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Order = require('../../models/Order');
const Cart = require('../../models/Cart');
const Product = require('../../models/Product');
const User = require('../../models/User');
const { createOrder, getOrderById } = require('../order.service');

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
  await Order.deleteMany({});
  await Cart.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({});
});

describe('Order Service - Property-Based Tests', () => {
  // Feature: backend-api-service, Property 6: Order Immutability
  // Validates: Requirements 6.2
  describe('Property 6: Order Immutability', () => {
    it('should preserve product snapshot even when product is modified', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate random product data
          fc.record({
            originalName: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length >= 5),
            originalPrice: fc.float({ min: 1, max: 1000, noNaN: true }),
            originalImage: fc.webUrl(),
            modifiedName: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length >= 5),
            modifiedPrice: fc.float({ min: 1, max: 1000, noNaN: true }),
            modifiedImage: fc.webUrl(),
            quantity: fc.integer({ min: 1, max: 10 })
          }),
          async ({ originalName, originalPrice, originalImage, modifiedName, modifiedPrice, modifiedImage, quantity }) => {
            // Generate unique timestamp for this test run to avoid collisions
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(7);

            // Create a test user
            const user = await User.create({
              email: `testuser${timestamp}_${randomSuffix}@example.com`,
              password: 'hashedpassword',
              firstName: 'Test',
              lastName: 'User',
              role: 'customer'
            });

            // Create a product with original data
            const product = await Product.create({
              name: originalName,
              description: 'Test Description',
              category: 'Test Category',
              price: originalPrice,
              images: [originalImage]
            });

            // Get the trimmed name that was actually saved
            const savedOriginalName = product.name;
            const savedOriginalPrice = product.price;
            const savedOriginalImage = product.images[0];

            // Create a cart with the product
            await Cart.create({
              userId: user._id,
              items: [{
                productId: product._id,
                quantity: quantity
              }]
            });

            // Create an order (this captures the product snapshot)
            const shippingAddress = {
              street: '123 Main St',
              city: 'Test City',
              state: 'TS',
              zipCode: '12345',
              country: 'Test Country'
            };

            const order = await createOrder(user._id.toString(), shippingAddress);

            // Verify the order captured the original product data (as saved, with trimming applied)
            expect(order.items[0].productSnapshot.name).toBe(savedOriginalName);
            expect(order.items[0].productSnapshot.price).toBe(savedOriginalPrice);
            expect(order.items[0].productSnapshot.image).toBe(savedOriginalImage);

            // Now modify the product
            product.name = modifiedName;
            product.price = modifiedPrice;
            product.images = [modifiedImage];
            await product.save();

            // Get the trimmed modified name
            const savedModifiedName = product.name;

            // Retrieve the order again
            const retrievedOrder = await getOrderById(order._id.toString());

            // Verify the order still has the original product data (immutability)
            expect(retrievedOrder.items[0].productSnapshot.name).toBe(savedOriginalName);
            expect(retrievedOrder.items[0].productSnapshot.price).toBe(savedOriginalPrice);
            expect(retrievedOrder.items[0].productSnapshot.image).toBe(savedOriginalImage);

            // Verify the product was actually modified
            const modifiedProduct = await Product.findById(product._id);
            expect(modifiedProduct.name).toBe(savedModifiedName);
            expect(modifiedProduct.price).toBe(modifiedPrice);
            expect(modifiedProduct.images[0]).toBe(modifiedImage);
          }
        ),
        { numRuns: 100 }
      );
    }, 120000); // 120 second timeout for property-based test

    it('should preserve product snapshot even when product is deleted', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate random product data
          fc.record({
            productName: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length >= 5),
            productPrice: fc.float({ min: 1, max: 1000, noNaN: true }),
            productImage: fc.webUrl(),
            quantity: fc.integer({ min: 1, max: 10 })
          }),
          async ({ productName, productPrice, productImage, quantity }) => {
            // Generate unique timestamp for this test run to avoid collisions
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(7);

            // Create a test user
            const user = await User.create({
              email: `testuser${timestamp}_${randomSuffix}@example.com`,
              password: 'hashedpassword',
              firstName: 'Test',
              lastName: 'User',
              role: 'customer'
            });

            // Create a product
            const product = await Product.create({
              name: productName,
              description: 'Test Description',
              category: 'Test Category',
              price: productPrice,
              images: [productImage]
            });

            // Get the trimmed values that were actually saved
            const savedProductName = product.name;
            const savedProductPrice = product.price;
            const savedProductImage = product.images[0];

            // Create a cart with the product
            await Cart.create({
              userId: user._id,
              items: [{
                productId: product._id,
                quantity: quantity
              }]
            });

            // Create an order (this captures the product snapshot)
            const shippingAddress = {
              street: '123 Main St',
              city: 'Test City',
              state: 'TS',
              zipCode: '12345',
              country: 'Test Country'
            };

            const order = await createOrder(user._id.toString(), shippingAddress);

            // Verify the order captured the product data (as saved, with trimming applied)
            expect(order.items[0].productSnapshot.name).toBe(savedProductName);
            expect(order.items[0].productSnapshot.price).toBe(savedProductPrice);
            expect(order.items[0].productSnapshot.image).toBe(savedProductImage);

            // Store the product ID before deletion
            const productId = product._id;

            // Delete the product
            await Product.findByIdAndDelete(productId);

            // Verify the product is deleted
            const deletedProduct = await Product.findById(productId);
            expect(deletedProduct).toBeNull();

            // Retrieve the order again
            const retrievedOrder = await getOrderById(order._id.toString());

            // Verify the order still has the product data (immutability)
            expect(retrievedOrder.items[0].productSnapshot.name).toBe(savedProductName);
            expect(retrievedOrder.items[0].productSnapshot.price).toBe(savedProductPrice);
            expect(retrievedOrder.items[0].productSnapshot.image).toBe(savedProductImage);
          }
        ),
        { numRuns: 100 }
      );
    }, 120000); // 120 second timeout for property-based test

    it('should preserve all product snapshots in multi-item orders', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate an array of product data (2-5 products)
          fc.array(
            fc.record({
              name: fc.string({ minLength: 5, maxLength: 50 }).filter(s => s.trim().length >= 5),
              price: fc.float({ min: 1, max: 1000, noNaN: true }),
              image: fc.webUrl(),
              quantity: fc.integer({ min: 1, max: 5 })
            }),
            { minLength: 2, maxLength: 5 }
          ),
          async (productsData) => {
            // Generate unique timestamp for this test run to avoid collisions
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(7);

            // Create a test user
            const user = await User.create({
              email: `testuser${timestamp}_${randomSuffix}@example.com`,
              password: 'hashedpassword',
              firstName: 'Test',
              lastName: 'User',
              role: 'customer'
            });

            // Create products
            const products = await Promise.all(
              productsData.map((data, index) =>
                Product.create({
                  name: data.name,
                  description: `Test Description ${index}`,
                  category: 'Test Category',
                  price: data.price,
                  images: [data.image]
                })
              )
            );

            // Create a cart with all products
            const cartItems = products.map((product, index) => ({
              productId: product._id,
              quantity: productsData[index].quantity
            }));

            await Cart.create({
              userId: user._id,
              items: cartItems
            });

            // Create an order
            const shippingAddress = {
              street: '123 Main St',
              city: 'Test City',
              state: 'TS',
              zipCode: '12345',
              country: 'Test Country'
            };

            const order = await createOrder(user._id.toString(), shippingAddress);

            // Store original snapshots
            const originalSnapshots = order.items.map(item => ({
              name: item.productSnapshot.name,
              price: item.productSnapshot.price,
              image: item.productSnapshot.image
            }));

            // Modify all products
            await Promise.all(
              products.map(product =>
                Product.findByIdAndUpdate(product._id, {
                  name: `Modified ${product.name}`,
                  price: product.price * 2,
                  images: ['https://modified.example.com/image.jpg']
                })
              )
            );

            // Retrieve the order again
            const retrievedOrder = await getOrderById(order._id.toString());

            // Verify all snapshots are unchanged
            retrievedOrder.items.forEach((item, index) => {
              expect(item.productSnapshot.name).toBe(originalSnapshots[index].name);
              expect(item.productSnapshot.price).toBe(originalSnapshots[index].price);
              expect(item.productSnapshot.image).toBe(originalSnapshots[index].image);
            });

            // Verify products were actually modified
            const modifiedProducts = await Product.find({ _id: { $in: products.map(p => p._id) } });
            modifiedProducts.forEach(product => {
              expect(product.name).toContain('Modified');
            });
          }
        ),
        { numRuns: 50 }
      );
    }, 120000); // 120 second timeout for property-based test
  });
});
