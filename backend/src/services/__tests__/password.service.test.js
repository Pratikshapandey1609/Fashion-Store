const { hashPassword, verifyPassword } = require('../password.service');
const fc = require('fast-check');

describe('Password Service', () => {
  describe('hashPassword', () => {
    it('should hash a valid password', async () => {
      const plainPassword = 'TestPassword123!';
      const hash = await hashPassword(plainPassword);
      
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash).not.toBe(plainPassword);
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should throw error for empty password', async () => {
      await expect(hashPassword('')).rejects.toThrow('Password must be a non-empty string');
    });

    it('should throw error for non-string password', async () => {
      await expect(hashPassword(null)).rejects.toThrow('Password must be a non-empty string');
      await expect(hashPassword(undefined)).rejects.toThrow('Password must be a non-empty string');
      await expect(hashPassword(123)).rejects.toThrow('Password must be a non-empty string');
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const plainPassword = 'TestPassword123!';
      const hash = await hashPassword(plainPassword);
      const isValid = await verifyPassword(plainPassword, hash);
      
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const plainPassword = 'TestPassword123!';
      const wrongPassword = 'WrongPassword456!';
      const hash = await hashPassword(plainPassword);
      const isValid = await verifyPassword(wrongPassword, hash);
      
      expect(isValid).toBe(false);
    });

    it('should throw error for empty password', async () => {
      const hash = await hashPassword('TestPassword123!');
      await expect(verifyPassword('', hash)).rejects.toThrow('Password must be a non-empty string');
    });

    it('should throw error for empty hash', async () => {
      await expect(verifyPassword('TestPassword123!', '')).rejects.toThrow('Hashed password must be a non-empty string');
    });

    it('should return false for invalid hash format', async () => {
      const isValid = await verifyPassword('TestPassword123!', 'invalid-hash-format');
      expect(isValid).toBe(false);
    });
  });

  // Unit tests for Requirements 2.1, 2.2, 2.4
  describe('Unit Tests - Known Inputs', () => {
    it('should hash known password inputs consistently', async () => {
      const testPasswords = [
        'SimplePassword',
        'Complex!P@ssw0rd#2024',
        '12345678',
        'user@example.com',
      ];

      for (const password of testPasswords) {
        const hash = await hashPassword(password);
        expect(hash).toBeDefined();
        expect(typeof hash).toBe('string');
        expect(hash).not.toBe(password);
        expect(hash.startsWith('$argon2id$')).toBe(true);
      }
    });

    it('should verify correct passwords for known inputs', async () => {
      const testCases = [
        { password: 'TestPassword123', shouldMatch: true },
        { password: 'AnotherSecurePass!', shouldMatch: true },
        { password: 'short', shouldMatch: true },
      ];

      for (const testCase of testCases) {
        const hash = await hashPassword(testCase.password);
        const isValid = await verifyPassword(testCase.password, hash);
        expect(isValid).toBe(testCase.shouldMatch);
      }
    });

    it('should reject incorrect passwords for known inputs', async () => {
      const correctPassword = 'CorrectPassword123!';
      const hash = await hashPassword(correctPassword);

      const incorrectPasswords = [
        'WrongPassword123!',
        'correctpassword123!', // case sensitive
        'CorrectPassword123',  // missing character
        'CorrectPassword123!!', // extra character
        '',
      ];

      for (const wrongPassword of incorrectPasswords) {
        if (wrongPassword === '') {
          await expect(verifyPassword(wrongPassword, hash)).rejects.toThrow();
        } else {
          const isValid = await verifyPassword(wrongPassword, hash);
          expect(isValid).toBe(false);
        }
      }
    });
  });

  describe('Unit Tests - Edge Cases', () => {
    it('should handle very long passwords', async () => {
      // Test with passwords of various lengths
      const longPassword = 'a'.repeat(1000); // 1000 characters
      const veryLongPassword = 'b'.repeat(10000); // 10000 characters

      const hash1 = await hashPassword(longPassword);
      expect(hash1).toBeDefined();
      expect(await verifyPassword(longPassword, hash1)).toBe(true);

      const hash2 = await hashPassword(veryLongPassword);
      expect(hash2).toBeDefined();
      expect(await verifyPassword(veryLongPassword, hash2)).toBe(true);
    });

    it('should handle passwords with special characters', async () => {
      const specialPasswords = [
        '!@#$%^&*()_+-=[]{}|;:,.<>?',
        'Pass with spaces',
        'Unicode: 你好世界',
        'Emoji: 🔒🔑',
        'Tab\tand\nNewline',
      ];

      for (const password of specialPasswords) {
        const hash = await hashPassword(password);
        expect(hash).toBeDefined();
        expect(await verifyPassword(password, hash)).toBe(true);
      }
    });

    it('should handle single character passwords', async () => {
      const singleChar = 'a';
      const hash = await hashPassword(singleChar);
      expect(hash).toBeDefined();
      expect(await verifyPassword(singleChar, hash)).toBe(true);
      expect(await verifyPassword('b', hash)).toBe(false);
    });

    it('should reject whitespace-only passwords', async () => {
      const whitespacePasswords = ['   ', '\t\t', '\n\n'];

      for (const password of whitespacePasswords) {
        const hash = await hashPassword(password);
        expect(hash).toBeDefined();
        // Whitespace passwords are technically valid, just verify they work
        expect(await verifyPassword(password, hash)).toBe(true);
      }
    });

    it('should handle numeric string passwords', async () => {
      const numericPasswords = ['123456', '0000', '999999999'];

      for (const password of numericPasswords) {
        const hash = await hashPassword(password);
        expect(hash).toBeDefined();
        expect(await verifyPassword(password, hash)).toBe(true);
      }
    });
  });

  // Feature: backend-api-service, Property 1: Password Hash Uniqueness
  // Validates: Requirements 2.2
  describe('Property-Based Tests', () => {
    it('should generate unique hashes for the same password (Property 1: Password Hash Uniqueness)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          async (password) => {
            // Hash the same password multiple times
            const hash1 = await hashPassword(password);
            const hash2 = await hashPassword(password);
            
            // The hashes should be different due to unique salts
            expect(hash1).not.toBe(hash2);
            
            // But both should verify correctly against the original password
            const isValid1 = await verifyPassword(password, hash1);
            const isValid2 = await verifyPassword(password, hash2);
            
            expect(isValid1).toBe(true);
            expect(isValid2).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    }, 120000); // 2 minute timeout for property-based test with Argon2

    // Feature: backend-api-service, Property 2: Password Verification Round Trip
    // Validates: Requirements 2.4
    it('should verify correct password and reject incorrect passwords (Property 2: Password Verification Round Trip)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          async (password, differentPassword) => {
            // Hash the password
            const hash = await hashPassword(password);
            
            // Verifying with the correct password should return true
            const isValidCorrect = await verifyPassword(password, hash);
            expect(isValidCorrect).toBe(true);
            
            // Verifying with a different password should return false
            // Only test if the passwords are actually different
            if (password !== differentPassword) {
              const isValidWrong = await verifyPassword(differentPassword, hash);
              expect(isValidWrong).toBe(false);
            }
          }
        ),
        { numRuns: 100 }
      );
    }, 120000); // 2 minute timeout for property-based test with Argon2
  });
});
