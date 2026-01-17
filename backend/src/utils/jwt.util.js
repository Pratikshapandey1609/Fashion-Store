const jwt = require('jsonwebtoken');
const { getConfig } = require('../config/env');

/**
 * JWT Token Utility Module
 * Provides functions for generating and verifying JWT tokens
 */

/**
 * Generate a JWT token for a user
 * @param {string} userId - The user's ID
 * @param {string} role - The user's role (customer or admin)
 * @returns {string} Signed JWT token
 * @throws {Error} If token generation fails
 */
function generateToken(userId, role) {
  try {
    const config = getConfig();
    
    // Validate inputs
    if (!userId) {
      throw new Error('userId is required for token generation');
    }
    
    if (!role) {
      throw new Error('role is required for token generation');
    }

    // Create token payload
    const payload = {
      userId,
      role
    };

    // Sign and return token
    const token = jwt.sign(
      payload,
      config.jwt.secret,
      {
        expiresIn: config.jwt.expiresIn
      }
    );

    return token;
  } catch (error) {
    throw new Error(`Token generation failed: ${error.message}`);
  }
}

/**
 * Verify a JWT token and return the decoded payload
 * @param {string} token - The JWT token to verify
 * @returns {Object|null} Decoded payload with userId and role, or null if invalid
 */
function verifyToken(token) {
  try {
    const config = getConfig();
    
    // Validate input
    if (!token) {
      return null;
    }

    // Verify and decode token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Return payload with userId and role
    return {
      userId: decoded.userId,
      role: decoded.role
    };
  } catch (error) {
    // Token is invalid, expired, or malformed
    // Return null instead of throwing to allow graceful handling
    return null;
  }
}

module.exports = {
  generateToken,
  verifyToken
};
