const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const {
  createReview,
  updateReview,
  deleteReview,
  getProductReviews,
  calculateProductRating
} = require('../review.service');
const Review = require('../../models/Review');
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
  await Review.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({});
});

describe('Review Service - Unit Tests', () => {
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
      variants: [],
      occasions: ['casual']
    });
  });

  describe('createReview', () => {
    it('should create a review with valid data', async () => {
      // Create review
      const review = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        5,
        'Great product!'
      );

      // Verify review was created
      expect(review).toBeDefined();
      expect(review.userId._id.toString()).toBe(testUser._id.toString());
      expect(review.productId.toString()).toBe(testProduct._id.toString());
      expect(review.rating).toBe(5);
      expect(review.comment).toBe('Great product!');
      expect(review.verifiedPurchase).toBe(false);

      // Verify user information is populated
      expect(review.userId.firstName).toBe('Test');
      expect(review.userId.lastName).toBe('User');
    });

    it('should create a review without comment', async () => {
      // Create review without comment
      const review = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        4,
        undefined
      );

      expect(review).toBeDefined();
      expect(review.rating).toBe(4);
      expect(review.comment).toBeUndefined();
    });

    it('should throw error when product does not exist', async () => {
      const fakeProductId = new mongoose.Types.ObjectId();

      await expect(
        createReview(testUser._id.toString(), fakeProductId.toString(), 5, 'Great!')
      ).rejects.toThrow('Product not found');
    });

    it('should throw error when user already reviewed the product', async () => {
      // Create first review
      await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        5,
        'First review'
      );

      // Try to create second review for same product
      await expect(
        createReview(testUser._id.toString(), testProduct._id.toString(), 4, 'Second review')
      ).rejects.toThrow('You have already reviewed this product');
    });

    it('should allow different users to review the same product', async () => {
      // Create second user
      const testUser2 = await User.create({
        email: `test2-${Date.now()}@example.com`,
        password: 'hashedpassword123',
        firstName: 'Test2',
        lastName: 'User2',
        role: 'customer'
      });

      // Create reviews from both users
      const review1 = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        5,
        'User 1 review'
      );

      const review2 = await createReview(
        testUser2._id.toString(),
        testProduct._id.toString(),
        4,
        'User 2 review'
      );

      expect(review1.userId._id.toString()).toBe(testUser._id.toString());
      expect(review2.userId._id.toString()).toBe(testUser2._id.toString());
      expect(review1.comment).toBe('User 1 review');
      expect(review2.comment).toBe('User 2 review');
    });
  });

  describe('updateReview', () => {
    let testReview;

    beforeEach(async () => {
      // Create a review for update tests
      testReview = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        4,
        'Original comment'
      );
    });

    it('should update review by owner', async () => {
      // Update review
      const updatedReview = await updateReview(
        testReview._id.toString(),
        testUser._id.toString(),
        { rating: 5, comment: 'Updated comment' }
      );

      expect(updatedReview.rating).toBe(5);
      expect(updatedReview.comment).toBe('Updated comment');
      expect(updatedReview._id.toString()).toBe(testReview._id.toString());
    });

    it('should update only rating', async () => {
      // Update only rating
      const updatedReview = await updateReview(
        testReview._id.toString(),
        testUser._id.toString(),
        { rating: 3 }
      );

      expect(updatedReview.rating).toBe(3);
      expect(updatedReview.comment).toBe('Original comment'); // Unchanged
    });

    it('should update only comment', async () => {
      // Update only comment
      const updatedReview = await updateReview(
        testReview._id.toString(),
        testUser._id.toString(),
        { comment: 'New comment only' }
      );

      expect(updatedReview.rating).toBe(4); // Unchanged
      expect(updatedReview.comment).toBe('New comment only');
    });

    it('should throw error when review does not exist', async () => {
      const fakeReviewId = new mongoose.Types.ObjectId();

      await expect(
        updateReview(fakeReviewId.toString(), testUser._id.toString(), { rating: 5 })
      ).rejects.toThrow('Review not found');
    });

    it('should throw error when non-owner tries to update', async () => {
      // Create another user
      const otherUser = await User.create({
        email: `other-${Date.now()}@example.com`,
        password: 'hashedpassword123',
        firstName: 'Other',
        lastName: 'User',
        role: 'customer'
      });

      // Try to update review as different user
      await expect(
        updateReview(testReview._id.toString(), otherUser._id.toString(), { rating: 1 })
      ).rejects.toThrow('You can only update your own reviews');
    });

    it('should populate user information after update', async () => {
      const updatedReview = await updateReview(
        testReview._id.toString(),
        testUser._id.toString(),
        { rating: 5 }
      );

      // Verify user information is populated
      expect(updatedReview.userId.firstName).toBe('Test');
      expect(updatedReview.userId.lastName).toBe('User');
    });
  });

  describe('deleteReview', () => {
    let testReview;

    beforeEach(async () => {
      // Create a review for delete tests
      testReview = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        4,
        'Review to delete'
      );
    });

    it('should delete review by owner', async () => {
      // Delete review
      await deleteReview(testReview._id.toString(), testUser._id.toString());

      // Verify review was deleted
      const deletedReview = await Review.findById(testReview._id);
      expect(deletedReview).toBeNull();
    });

    it('should throw error when review does not exist', async () => {
      const fakeReviewId = new mongoose.Types.ObjectId();

      await expect(
        deleteReview(fakeReviewId.toString(), testUser._id.toString())
      ).rejects.toThrow('Review not found');
    });

    it('should throw error when non-owner tries to delete', async () => {
      // Create another user
      const otherUser = await User.create({
        email: `other-${Date.now()}@example.com`,
        password: 'hashedpassword123',
        firstName: 'Other',
        lastName: 'User',
        role: 'customer'
      });

      // Try to delete review as different user
      await expect(
        deleteReview(testReview._id.toString(), otherUser._id.toString())
      ).rejects.toThrow('You can only delete your own reviews');
    });

    it('should allow deleting review and creating a new one', async () => {
      // Delete review
      await deleteReview(testReview._id.toString(), testUser._id.toString());

      // Create new review for same product
      const newReview = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        5,
        'New review after deletion'
      );

      expect(newReview).toBeDefined();
      expect(newReview._id.toString()).not.toBe(testReview._id.toString());
      expect(newReview.comment).toBe('New review after deletion');
    });
  });

  describe('getProductReviews', () => {
    it('should return reviews for a product', async () => {
      // Create multiple reviews
      await createReview(testUser._id.toString(), testProduct._id.toString(), 5, 'Review 1');

      const user2 = await User.create({
        email: `user2-${Date.now()}@example.com`,
        password: 'hashedpassword123',
        firstName: 'User2',
        lastName: 'Test',
        role: 'customer'
      });
      await createReview(user2._id.toString(), testProduct._id.toString(), 4, 'Review 2');

      // Get reviews
      const result = await getProductReviews(testProduct._id.toString());

      expect(result.reviews.length).toBe(2);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.pages).toBe(1);
    });

    it('should return empty array for product with no reviews', async () => {
      const result = await getProductReviews(testProduct._id.toString());

      expect(result.reviews.length).toBe(0);
      expect(result.total).toBe(0);
      expect(result.page).toBe(1);
      expect(result.pages).toBe(0);
    });

    it('should throw error when product does not exist', async () => {
      const fakeProductId = new mongoose.Types.ObjectId();

      await expect(
        getProductReviews(fakeProductId.toString())
      ).rejects.toThrow('Product not found');
    });

    it('should paginate reviews correctly', async () => {
      // Create 15 reviews
      for (let i = 0; i < 15; i++) {
        const user = await User.create({
          email: `user${i}-${Date.now()}@example.com`,
          password: 'hashedpassword123',
          firstName: `User${i}`,
          lastName: 'Test',
          role: 'customer'
        });
        await createReview(user._id.toString(), testProduct._id.toString(), 5, `Review ${i}`);
      }

      // Get first page (default limit is 10)
      const page1 = await getProductReviews(testProduct._id.toString(), { page: 1, limit: 10 });
      expect(page1.reviews.length).toBe(10);
      expect(page1.total).toBe(15);
      expect(page1.page).toBe(1);
      expect(page1.pages).toBe(2);

      // Get second page
      const page2 = await getProductReviews(testProduct._id.toString(), { page: 2, limit: 10 });
      expect(page2.reviews.length).toBe(5);
      expect(page2.total).toBe(15);
      expect(page2.page).toBe(2);
      expect(page2.pages).toBe(2);
    });

    it('should populate user information in reviews', async () => {
      await createReview(testUser._id.toString(), testProduct._id.toString(), 5, 'Test review');

      const result = await getProductReviews(testProduct._id.toString());

      expect(result.reviews[0].userId).toBeDefined();
      expect(result.reviews[0].userId.firstName).toBe('Test');
      expect(result.reviews[0].userId.lastName).toBe('User');
    });

    it('should sort reviews by creation date (newest first)', async () => {
      // Create reviews with delays to ensure different timestamps
      const review1 = await createReview(
        testUser._id.toString(),
        testProduct._id.toString(),
        5,
        'First review'
      );

      // Wait a bit to ensure different timestamp
      await new Promise(resolve => setTimeout(resolve, 10));

      const user2 = await User.create({
        email: `user2-${Date.now()}@example.com`,
        password: 'hashedpassword123',
        firstName: 'User2',
        lastName: 'Test',
        role: 'customer'
      });

      const review2 = await createReview(
        user2._id.toString(),
        testProduct._id.toString(),
        4,
        'Second review'
      );

      const result = await getProductReviews(testProduct._id.toString());

      // Newest review should be first
      expect(result.reviews[0]._id.toString()).toBe(review2._id.toString());
      expect(result.reviews[1]._id.toString()).toBe(review1._id.toString());
    });
  });

  describe('calculateProductRating', () => {
    it('should calculate average rating correctly', async () => {
      // Create reviews with ratings: 5, 4, 3
      const users = [];
      for (let i = 0; i < 3; i++) {
        const user = await User.create({
          email: `user${i}-${Date.now()}@example.com`,
          password: 'hashedpassword123',
          firstName: `User${i}`,
          lastName: 'Test',
          role: 'customer'
        });
        users.push(user);
      }

      await createReview(users[0]._id.toString(), testProduct._id.toString(), 5, 'Great');
      await createReview(users[1]._id.toString(), testProduct._id.toString(), 4, 'Good');
      await createReview(users[2]._id.toString(), testProduct._id.toString(), 3, 'OK');

      const result = await calculateProductRating(testProduct._id.toString());

      // Average: (5 + 4 + 3) / 3 = 4.0
      expect(result.rating).toBe(4.0);
      expect(result.count).toBe(3);
    });

    it('should return zero rating for product with no reviews', async () => {
      const result = await calculateProductRating(testProduct._id.toString());

      expect(result.rating).toBe(0);
      expect(result.count).toBe(0);
    });

    it('should round rating to one decimal place', async () => {
      // Create reviews with ratings that produce non-round average
      const users = [];
      for (let i = 0; i < 3; i++) {
        const user = await User.create({
          email: `user${i}-${Date.now()}@example.com`,
          password: 'hashedpassword123',
          firstName: `User${i}`,
          lastName: 'Test',
          role: 'customer'
        });
        users.push(user);
      }

      await createReview(users[0]._id.toString(), testProduct._id.toString(), 5, 'Great');
      await createReview(users[1]._id.toString(), testProduct._id.toString(), 4, 'Good');
      await createReview(users[2]._id.toString(), testProduct._id.toString(), 4, 'Good');

      const result = await calculateProductRating(testProduct._id.toString());

      // Average: (5 + 4 + 4) / 3 = 4.333... → 4.3
      expect(result.rating).toBe(4.3);
      expect(result.count).toBe(3);
    });

    it('should handle single review', async () => {
      await createReview(testUser._id.toString(), testProduct._id.toString(), 5, 'Excellent');

      const result = await calculateProductRating(testProduct._id.toString());

      expect(result.rating).toBe(5.0);
      expect(result.count).toBe(1);
    });

    it('should calculate rating with all minimum ratings', async () => {
      const users = [];
      for (let i = 0; i < 3; i++) {
        const user = await User.create({
          email: `user${i}-${Date.now()}@example.com`,
          password: 'hashedpassword123',
          firstName: `User${i}`,
          lastName: 'Test',
          role: 'customer'
        });
        users.push(user);
      }

      await createReview(users[0]._id.toString(), testProduct._id.toString(), 1, 'Bad');
      await createReview(users[1]._id.toString(), testProduct._id.toString(), 1, 'Bad');
      await createReview(users[2]._id.toString(), testProduct._id.toString(), 1, 'Bad');

      const result = await calculateProductRating(testProduct._id.toString());

      expect(result.rating).toBe(1.0);
      expect(result.count).toBe(3);
    });

    it('should calculate rating with all maximum ratings', async () => {
      const users = [];
      for (let i = 0; i < 3; i++) {
        const user = await User.create({
          email: `user${i}-${Date.now()}@example.com`,
          password: 'hashedpassword123',
          firstName: `User${i}`,
          lastName: 'Test',
          role: 'customer'
        });
        users.push(user);
      }

      await createReview(users[0]._id.toString(), testProduct._id.toString(), 5, 'Perfect');
      await createReview(users[1]._id.toString(), testProduct._id.toString(), 5, 'Perfect');
      await createReview(users[2]._id.toString(), testProduct._id.toString(), 5, 'Perfect');

      const result = await calculateProductRating(testProduct._id.toString());

      expect(result.rating).toBe(5.0);
      expect(result.count).toBe(3);
    });
  });
});
