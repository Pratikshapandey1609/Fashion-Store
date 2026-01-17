const fc = require('fast-check');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Review = require('../../models/Review');
const Product = require('../../models/Product');
const User = require('../../models/User');
const { calculateProductRating, createReview } = require('../review.service');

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
  await Review.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({});
});

describe('Review Service - Property-Based Tests', () => {
  // Feature: backend-api-service, Property 9: Product Rating Consistency
  // Validates: Requirements 7.5
  describe('Property 9: Product Rating Consistency', () => {
    it('should calculate average rating equal to sum of ratings divided by count', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate an array of ratings (1-5) with length between 1 and 20
          fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 1, maxLength: 20 }),
          async (ratings) => {
            // Generate unique timestamp for this test run to avoid collisions
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(7);
            
            // Create a test product
            const product = await Product.create({
              name: `Test Product ${timestamp}`,
              description: 'Test Description',
              category: 'Test Category',
              price: 99.99
            });

            // Create a test user for each review
            const users = await Promise.all(
              ratings.map((_, index) =>
                User.create({
                  email: `testuser${timestamp}_${randomSuffix}_${index}@example.com`,
                  password: 'hashedpassword',
                  firstName: 'Test',
                  lastName: `User${index}`,
                  role: 'customer'
                })
              )
            );

            // Create reviews with the generated ratings
            await Promise.all(
              ratings.map((rating, index) =>
                Review.create({
                  userId: users[index]._id,
                  productId: product._id,
                  rating: rating,
                  comment: `Test review ${index}`,
                  verifiedPurchase: false
                })
              )
            );

            // Calculate the product rating using the service
            const result = await calculateProductRating(product._id.toString());

            // Calculate expected average
            const expectedSum = ratings.reduce((sum, rating) => sum + rating, 0);
            const expectedAverage = expectedSum / ratings.length;
            const expectedRounded = Math.round(expectedAverage * 10) / 10;

            // Verify the rating matches the expected average
            expect(result.rating).toBe(expectedRounded);
            expect(result.count).toBe(ratings.length);

            // Additional verification: the calculated rating should be between 1 and 5
            expect(result.rating).toBeGreaterThanOrEqual(1);
            expect(result.rating).toBeLessThanOrEqual(5);

            // Verify the count matches the number of reviews
            const actualReviewCount = await Review.countDocuments({ productId: product._id });
            expect(result.count).toBe(actualReviewCount);
          }
        ),
        { numRuns: 100 }
      );
    }, 60000); // 60 second timeout for property-based test

    it('should return zero rating and count for products with no reviews', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 50 }),
          async (productName) => {
            // Create a product with no reviews
            const product = await Product.create({
              name: productName,
              description: 'Test Description',
              category: 'Test Category',
              price: 99.99
            });

            // Calculate rating for product with no reviews
            const result = await calculateProductRating(product._id.toString());

            // Should return zero rating and count
            expect(result.rating).toBe(0);
            expect(result.count).toBe(0);
          }
        ),
        { numRuns: 100 }
      );
    }, 30000); // 30 second timeout

    it('should maintain rating consistency when reviews are added incrementally', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(fc.integer({ min: 1, max: 5 }), { minLength: 2, maxLength: 10 }),
          async (ratings) => {
            // Generate unique timestamp for this test run to avoid collisions
            const timestamp = Date.now();
            const randomSuffix = Math.random().toString(36).substring(7);
            
            // Create a test product
            const product = await Product.create({
              name: `Test Product ${timestamp}`,
              description: 'Test Description',
              category: 'Test Category',
              price: 99.99
            });

            // Add reviews incrementally and verify consistency at each step
            let cumulativeSum = 0;
            
            for (let i = 0; i < ratings.length; i++) {
              // Create a user for this review
              const user = await User.create({
                email: `testuser${timestamp}_${randomSuffix}_${i}@example.com`,
                password: 'hashedpassword',
                firstName: 'Test',
                lastName: `User${i}`,
                role: 'customer'
              });

              // Add the review
              await Review.create({
                userId: user._id,
                productId: product._id,
                rating: ratings[i],
                comment: `Test review ${i}`,
                verifiedPurchase: false
              });

              // Update cumulative sum
              cumulativeSum += ratings[i];
              const expectedAverage = cumulativeSum / (i + 1);
              const expectedRounded = Math.round(expectedAverage * 10) / 10;

              // Calculate rating
              const result = await calculateProductRating(product._id.toString());

              // Verify consistency
              expect(result.rating).toBe(expectedRounded);
              expect(result.count).toBe(i + 1);
            }
          }
        ),
        { numRuns: 50 }
      );
    }, 60000); // 60 second timeout
  });
});
