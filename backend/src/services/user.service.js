const User = require('../models/User');
const { hashPassword, verifyPassword } = require('./password.service');

/**
 * Update user profile information
 * 
 * @param {string} userId - User's ID
 * @param {Object} updates - Fields to update
 * @param {string} [updates.firstName] - User's first name
 * @param {string} [updates.lastName] - User's last name
 * @param {string} [updates.email] - User's email address
 * @returns {Promise<Object>} Updated user object
 * @throws {Error} If user not found or update fails
 * 
 * Requirements:
 * - 3.2: Validates and saves profile changes to database
 */
async function updateUser(userId, updates) {
  try {
    if (!userId) {
      const error = new Error('User ID is required');
      error.statusCode = 400;
      throw error;
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Only allow updating specific fields
    const allowedUpdates = ['firstName', 'lastName', 'email', 'role', 'sellerInfo'];
    const updateFields = {};

    for (const key of allowedUpdates) {
      if (updates[key] !== undefined) {
        updateFields[key] = updates[key];
      }
    }

    // If email is being updated, check for duplicates
    if (updateFields.email && updateFields.email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ 
        email: updateFields.email.toLowerCase(),
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        const error = new Error('Email already in use');
        error.code = 'DUPLICATE_EMAIL';
        error.statusCode = 409;
        throw error;
      }
      
      updateFields.email = updateFields.email.toLowerCase();
    }

    // Update user
    Object.assign(user, updateFields);
    await user.save();

    // Return updated user (password excluded by toJSON)
    return user.toJSON();
  } catch (error) {
    // Re-throw with appropriate error handling
    if (error.code === 11000) {
      // MongoDB duplicate key error
      const duplicateError = new Error('Email already in use');
      duplicateError.code = 'DUPLICATE_EMAIL';
      duplicateError.statusCode = 409;
      throw duplicateError;
    }
    throw error;
  }
}

/**
 * Change user password
 * 
 * @param {string} userId - User's ID
 * @param {string} oldPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Promise<void>}
 * @throws {Error} If old password is incorrect or update fails
 * 
 * Requirements:
 * - 3.3: Verifies old password before hashing and storing new password
 */
async function changePassword(userId, oldPassword, newPassword) {
  try {
    if (!userId || !oldPassword || !newPassword) {
      const error = new Error('User ID, old password, and new password are required');
      error.statusCode = 400;
      throw error;
    }

    // Find user (need password field)
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Verify old password
    const isOldPasswordValid = await verifyPassword(oldPassword, user.password);
    if (!isOldPasswordValid) {
      const error = new Error('Current password is incorrect');
      error.code = 'INVALID_PASSWORD';
      error.statusCode = 401;
      throw error;
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    user.password = hashedPassword;
    await user.save();
  } catch (error) {
    throw error;
  }
}

/**
 * Get all users with filtering and pagination (admin only)
 * 
 * @param {Object} filters - Filter criteria
 * @param {string} [filters.role] - Filter by user role
 * @param {string} [filters.search] - Search by name or email
 * @param {Object} pagination - Pagination options
 * @param {number} [pagination.page=1] - Page number
 * @param {number} [pagination.limit=10] - Items per page
 * @returns {Promise<Object>} Object containing users array and total count
 * 
 * Requirements:
 * - 3.4: Returns all users with role-based filtering and pagination
 */
async function getAllUsers(filters = {}, pagination = {}) {
  try {
    const { role, search } = filters;
    const { page = 1, limit = 10 } = pagination;

    // Build query
    const query = {};

    // Filter by role if provided
    if (role) {
      query.role = role;
    }

    // Search by name or email if provided
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate skip value for pagination
    const skip = (page - 1) * limit;

    // Execute query with pagination
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    return {
      users,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    };
  } catch (error) {
    throw error;
  }
}

module.exports = {
  updateUser,
  changePassword,
  getAllUsers
};
