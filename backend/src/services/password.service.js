const argon2 = require('argon2');

/**
 * Password Service
 * Provides secure password hashing and verification using Argon2id algorithm
 * 
 * Requirements: 2.1, 2.2, 2.4, 2.5
 */

/**
 * Hash a plaintext password using Argon2id with secure parameters
 * 
 * @param {string} plainPassword - The plaintext password to hash
 * @returns {Promise<string>} The hashed password with embedded salt
 * @throws {Error} If password is empty or hashing fails
 * 
 * Requirements:
 * - 2.1: Uses Argon2id algorithm
 * - 2.2: Generates unique salt for each password (automatic with Argon2)
 * - 2.5: Uses recommended Argon2 parameters for security
 */
async function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  try {
    // Hash password with Argon2id using secure parameters
    // memory: 65536 KB (64 MB)
    // iterations: 3 (time cost)
    // parallelism: 4 (number of threads)
    const hash = await argon2.hash(plainPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4
    });

    return hash;
  } catch (error) {
    throw new Error(`Password hashing failed: ${error.message}`);
  }
}

/**
 * Verify a plaintext password against a hashed password
 * Uses constant-time comparison to prevent timing attacks
 * 
 * @param {string} plainPassword - The plaintext password to verify
 * @param {string} hashedPassword - The hashed password to compare against
 * @returns {Promise<boolean>} True if password matches, false otherwise
 * @throws {Error} If inputs are invalid or verification fails
 * 
 * Requirements:
 * - 2.4: Uses constant-time comparison to prevent timing attacks
 */
async function verifyPassword(plainPassword, hashedPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  if (!hashedPassword || typeof hashedPassword !== 'string') {
    throw new Error('Hashed password must be a non-empty string');
  }

  try {
    // Argon2 verify uses constant-time comparison internally
    const isValid = await argon2.verify(hashedPassword, plainPassword);
    return isValid;
  } catch (error) {
    // If verification fails (e.g., invalid hash format), return false
    // Don't expose error details to prevent information leakage
    return false;
  }
}

module.exports = {
  hashPassword,
  verifyPassword
};
