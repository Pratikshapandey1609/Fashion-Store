const userService = require('../user.service');
const User = require('../../models/User');
const { hashPassword } = require('../password.service');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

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

describe('User Service', () => {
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

  describe('updateUser', () => {
    // Requirements: 3.2
    it('should update user profile with valid data', async () => {
      const user = await createTestUser();
      
      const updates = {
        firstName: 'Updated',
        lastName: 'Name'
      };
      
      const updatedUser = await userService.updateUser(user._id.toString(), updates);
      
      expect(updatedUser.firstName).toBe('Updated');
      expect(updatedUser.lastName).toBe('Name');
      expect(updatedUser.email).toBe('test@example.com');
      expect(updatedUser.password).toBeUndefined(); // Password should be excluded
    });

    it('should update email if not already in use', async () => {
      const user = await createTestUser();
      
      const updates = {
        email: 'newemail@example.com'
      };
      
      const updatedUser = await userService.updateUser(user._id.toString(), updates);
      
      expect(updatedUser.email).toBe('newemail@example.com');
    });

    it('should throw error if email already in use by another user', async () => {
      const user1 = await createTestUser({ email: 'user1@example.com' });
      const user2 = await createTestUser({ email: 'user2@example.com' });
      
      const updates = {
        email: 'user1@example.com'
      };
      
      await expect(
        userService.updateUser(user2._id.toString(), updates)
      ).rejects.toThrow('Email already in use');
    });

    it('should allow updating to same email (no change)', async () => {
      const user = await createTestUser({ email: 'test@example.com' });
      
      const updates = {
        email: 'test@example.com',
        firstName: 'Updated'
      };
      
      const updatedUser = await userService.updateUser(user._id.toString(), updates);
      
      expect(updatedUser.email).toBe('test@example.com');
      expect(updatedUser.firstName).toBe('Updated');
    });

    it('should throw error if user not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      
      await expect(
        userService.updateUser(fakeId, { firstName: 'Test' })
      ).rejects.toThrow('User not found');
    });

    it('should throw error if userId is missing', async () => {
      await expect(
        userService.updateUser(null, { firstName: 'Test' })
      ).rejects.toThrow('User ID is required');
    });

    it('should only update allowed fields', async () => {
      const user = await createTestUser();
      const originalRole = user.role;
      
      const updates = {
        firstName: 'Updated',
        role: 'admin', // Should not be updated
        password: 'newpassword' // Should not be updated
      };
      
      const updatedUser = await userService.updateUser(user._id.toString(), updates);
      
      expect(updatedUser.firstName).toBe('Updated');
      expect(updatedUser.role).toBe(originalRole); // Role should not change
      
      // Verify password wasn't changed by checking the database
      const userFromDb = await User.findById(user._id);
      expect(userFromDb.password).toBe(user.password);
    });

    it('should normalize email to lowercase', async () => {
      const user = await createTestUser();
      
      const updates = {
        email: 'NewEmail@EXAMPLE.COM'
      };
      
      const updatedUser = await userService.updateUser(user._id.toString(), updates);
      
      expect(updatedUser.email).toBe('newemail@example.com');
    });
  });

  describe('changePassword', () => {
    // Requirements: 3.3
    it('should change password with correct old password', async () => {
      const oldPassword = 'OldPassword123!';
      const newPassword = 'NewPassword456!';
      const hashedOldPassword = await hashPassword(oldPassword);
      
      const user = await createTestUser({ password: hashedOldPassword });
      
      await userService.changePassword(user._id.toString(), oldPassword, newPassword);
      
      // Verify password was changed by checking the database
      const updatedUser = await User.findById(user._id);
      expect(updatedUser.password).not.toBe(hashedOldPassword);
      
      // Verify new password works
      const { verifyPassword } = require('../password.service');
      const isValid = await verifyPassword(newPassword, updatedUser.password);
      expect(isValid).toBe(true);
    });

    it('should throw error with incorrect old password', async () => {
      const oldPassword = 'OldPassword123!';
      const wrongOldPassword = 'WrongPassword123!';
      const newPassword = 'NewPassword456!';
      const hashedOldPassword = await hashPassword(oldPassword);
      
      const user = await createTestUser({ password: hashedOldPassword });
      
      await expect(
        userService.changePassword(user._id.toString(), wrongOldPassword, newPassword)
      ).rejects.toThrow('Current password is incorrect');
    });

    it('should throw error if user not found', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      
      await expect(
        userService.changePassword(fakeId, 'OldPassword123!', 'NewPassword456!')
      ).rejects.toThrow('User not found');
    });

    it('should throw error if required fields are missing', async () => {
      const user = await createTestUser();
      
      await expect(
        userService.changePassword(null, 'OldPassword123!', 'NewPassword456!')
      ).rejects.toThrow('User ID, old password, and new password are required');
      
      await expect(
        userService.changePassword(user._id.toString(), null, 'NewPassword456!')
      ).rejects.toThrow('User ID, old password, and new password are required');
      
      await expect(
        userService.changePassword(user._id.toString(), 'OldPassword123!', null)
      ).rejects.toThrow('User ID, old password, and new password are required');
    });

    it('should allow changing to a password similar to old one', async () => {
      const oldPassword = 'Password123!';
      const newPassword = 'Password456!';
      const hashedOldPassword = await hashPassword(oldPassword);
      
      const user = await createTestUser({ password: hashedOldPassword });
      
      await expect(
        userService.changePassword(user._id.toString(), oldPassword, newPassword)
      ).resolves.not.toThrow();
    });
  });

  describe('getAllUsers', () => {
    // Requirements: 3.4
    it('should return all users with pagination', async () => {
      // Create multiple test users
      await createTestUser({ email: 'user1@example.com', firstName: 'User', lastName: 'One' });
      await createTestUser({ email: 'user2@example.com', firstName: 'User', lastName: 'Two' });
      await createTestUser({ email: 'user3@example.com', firstName: 'User', lastName: 'Three' });
      
      const result = await userService.getAllUsers({}, { page: 1, limit: 10 });
      
      expect(result.users).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.page).toBe(1);
      expect(result.pages).toBe(1);
    });

    it('should filter users by role', async () => {
      await createTestUser({ email: 'customer1@example.com', role: 'customer' });
      await createTestUser({ email: 'customer2@example.com', role: 'customer' });
      await createTestUser({ email: 'admin1@example.com', role: 'admin' });
      
      const result = await userService.getAllUsers({ role: 'admin' }, {});
      
      expect(result.users).toHaveLength(1);
      expect(result.users[0].role).toBe('admin');
      expect(result.total).toBe(1);
    });

    it('should search users by name', async () => {
      await createTestUser({ email: 'john@example.com', firstName: 'John', lastName: 'Doe' });
      await createTestUser({ email: 'jane@example.com', firstName: 'Jane', lastName: 'Smith' });
      await createTestUser({ email: 'bob@example.com', firstName: 'Bob', lastName: 'Johnson' });
      
      const result = await userService.getAllUsers({ search: 'john' }, {});
      
      expect(result.users.length).toBeGreaterThanOrEqual(1);
      // Should find both "John Doe" and "Bob Johnson"
      const names = result.users.map(u => `${u.firstName} ${u.lastName}`);
      expect(names.some(name => name.includes('John') || name.includes('Johnson'))).toBe(true);
    });

    it('should search users by email', async () => {
      await createTestUser({ email: 'john.doe@example.com', firstName: 'John', lastName: 'Doe' });
      await createTestUser({ email: 'jane.smith@example.com', firstName: 'Jane', lastName: 'Smith' });
      
      const result = await userService.getAllUsers({ search: 'john.doe' }, {});
      
      expect(result.users).toHaveLength(1);
      expect(result.users[0].email).toBe('john.doe@example.com');
    });

    it('should paginate results correctly', async () => {
      // Create 15 users
      for (let i = 1; i <= 15; i++) {
        await createTestUser({ 
          email: `user${i}@example.com`,
          firstName: `User${i}`,
          lastName: 'Test'
        });
      }
      
      // Get first page
      const page1 = await userService.getAllUsers({}, { page: 1, limit: 5 });
      expect(page1.users).toHaveLength(5);
      expect(page1.total).toBe(15);
      expect(page1.page).toBe(1);
      expect(page1.pages).toBe(3);
      
      // Get second page
      const page2 = await userService.getAllUsers({}, { page: 2, limit: 5 });
      expect(page2.users).toHaveLength(5);
      expect(page2.total).toBe(15);
      expect(page2.page).toBe(2);
      expect(page2.pages).toBe(3);
      
      // Get third page
      const page3 = await userService.getAllUsers({}, { page: 3, limit: 5 });
      expect(page3.users).toHaveLength(5);
      expect(page3.total).toBe(15);
      expect(page3.page).toBe(3);
      expect(page3.pages).toBe(3);
      
      // Verify no duplicate users across pages
      const allEmails = [
        ...page1.users.map(u => u.email),
        ...page2.users.map(u => u.email),
        ...page3.users.map(u => u.email)
      ];
      const uniqueEmails = new Set(allEmails);
      expect(uniqueEmails.size).toBe(15);
    });

    it('should return empty array when no users match filters', async () => {
      await createTestUser({ email: 'user@example.com', role: 'customer' });
      
      const result = await userService.getAllUsers({ role: 'admin' }, {});
      
      expect(result.users).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('should use default pagination values', async () => {
      await createTestUser({ email: 'user@example.com' });
      
      const result = await userService.getAllUsers({}, {});
      
      expect(result.page).toBe(1);
      expect(result.users.length).toBeLessThanOrEqual(10); // Default limit
    });

    it('should not include password in returned users', async () => {
      await createTestUser({ email: 'user@example.com' });
      
      const result = await userService.getAllUsers({}, {});
      
      expect(result.users[0].password).toBeUndefined();
    });

    it('should sort users by creation date (newest first)', async () => {
      // Create users with slight delays to ensure different timestamps
      const user1 = await createTestUser({ email: 'user1@example.com' });
      await new Promise(resolve => setTimeout(resolve, 10));
      const user2 = await createTestUser({ email: 'user2@example.com' });
      await new Promise(resolve => setTimeout(resolve, 10));
      const user3 = await createTestUser({ email: 'user3@example.com' });
      
      const result = await userService.getAllUsers({}, {});
      
      // Should be sorted by createdAt descending (newest first)
      expect(result.users[0].email).toBe('user3@example.com');
      expect(result.users[1].email).toBe('user2@example.com');
      expect(result.users[2].email).toBe('user1@example.com');
    });
  });
});
