const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../../server');
const User = require('../../models/User');
const { hashPassword } = require('../../services/password.service');
const { generateToken } = require('../../utils/jwt.util');

let mongoServer;

// Setup in-memory MongoDB for testing
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Clear database between tests
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('User Routes Integration Tests', () => {
  // Helper function to create a test user
  const createTestUser = async (overrides = {}) => {
    const hashedPassword = await hashPassword('TestPassword123!');
    const user = new User({
      email: 'test@example.com',
      password: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      role: 'customer',
      ...overrides
    });
    await user.save();
    return user;
  };

  describe('GET /api/users/me', () => {
    it('should return current user profile', async () => {
      const user = await createTestUser();
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('test@example.com');
      expect(response.body.data.user.firstName).toBe('Test');
      expect(response.body.data.user.password).toBeUndefined();
    });

    it('should return 401 without token', async () => {
      const response = await request(app)
        .get('/api/users/me');

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/users/me', () => {
    it('should update user profile', async () => {
      const user = await createTestUser();
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({
          firstName: 'Updated',
          lastName: 'Name'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.firstName).toBe('Updated');
      expect(response.body.data.user.lastName).toBe('Name');
    });

    it('should return 400 for invalid data', async () => {
      const user = await createTestUser();
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .put('/api/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({
          firstName: 'A', // Too short
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 without token', async () => {
      const response = await request(app)
        .put('/api/users/me')
        .send({
          firstName: 'Updated'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/users/me/password', () => {
    it('should change password with correct old password', async () => {
      const oldPassword = 'OldPassword123!';
      const hashedOldPassword = await hashPassword(oldPassword);
      const user = await createTestUser({ password: hashedOldPassword });
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .put('/api/users/me/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          oldPassword: oldPassword,
          password: 'NewPassword456!'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Password changed successfully');
    });

    it('should return 401 with incorrect old password', async () => {
      const oldPassword = 'OldPassword123!';
      const hashedOldPassword = await hashPassword(oldPassword);
      const user = await createTestUser({ password: hashedOldPassword });
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .put('/api/users/me/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          oldPassword: 'WrongPassword123!',
          password: 'NewPassword456!'
        });

      expect(response.status).toBe(401);
    });

    it('should return 400 for invalid new password', async () => {
      const oldPassword = 'OldPassword123!';
      const hashedOldPassword = await hashPassword(oldPassword);
      const user = await createTestUser({ password: hashedOldPassword });
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .put('/api/users/me/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          oldPassword: oldPassword,
          password: 'short' // Too short and missing requirements
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/users', () => {
    it('should return all users for admin', async () => {
      const admin = await createTestUser({ 
        email: 'admin@example.com',
        role: 'admin' 
      });
      await createTestUser({ email: 'user1@example.com' });
      await createTestUser({ email: 'user2@example.com' });
      
      const token = generateToken(admin._id.toString(), admin.role);

      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.users.length).toBe(3);
      expect(response.body.data.pagination.total).toBe(3);
    });

    it('should return 403 for non-admin users', async () => {
      const user = await createTestUser({ role: 'customer' });
      const token = generateToken(user._id.toString(), user.role);

      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(403);
    });

    it('should filter users by role', async () => {
      const admin = await createTestUser({ 
        email: 'admin@example.com',
        role: 'admin' 
      });
      await createTestUser({ email: 'customer1@example.com', role: 'customer' });
      await createTestUser({ email: 'customer2@example.com', role: 'customer' });
      
      const token = generateToken(admin._id.toString(), admin.role);

      const response = await request(app)
        .get('/api/users?role=customer')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.users.length).toBe(2);
      expect(response.body.data.users.every(u => u.role === 'customer')).toBe(true);
    });

    it('should search users by name', async () => {
      const admin = await createTestUser({ 
        email: 'admin@example.com',
        role: 'admin' 
      });
      await createTestUser({ 
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe'
      });
      await createTestUser({ 
        email: 'jane@example.com',
        firstName: 'Jane',
        lastName: 'Smith'
      });
      
      const token = generateToken(admin._id.toString(), admin.role);

      const response = await request(app)
        .get('/api/users?search=john')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.users.length).toBeGreaterThanOrEqual(1);
    });

    it('should paginate results', async () => {
      const admin = await createTestUser({ 
        email: 'admin@example.com',
        role: 'admin' 
      });
      
      // Create 5 more users
      for (let i = 1; i <= 5; i++) {
        await createTestUser({ email: `user${i}@example.com` });
      }
      
      const token = generateToken(admin._id.toString(), admin.role);

      const response = await request(app)
        .get('/api/users?page=1&limit=3')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.data.users.length).toBe(3);
      expect(response.body.data.pagination.total).toBe(6);
      expect(response.body.data.pagination.pages).toBe(2);
    });
  });
});
