require('dotenv').config();

const REQUIRED_ENV_VARS = [
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'PORT',
  'NODE_ENV'
];

/**
 * Validate that all required environment variables are present
 * @throws {Error} If any required environment variable is missing
 */
function validateEnvironment() {
  const missingVars = [];

  for (const varName of REQUIRED_ENV_VARS) {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  }

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}\n` +
      `Please ensure these variables are set in your .env file or environment.`
    );
  }
}

/**
 * Validate specific environment variable formats
 * @throws {Error} If any environment variable has invalid format
 */
function validateEnvironmentFormats() {
  // Validate PORT is a number
  const port = parseInt(process.env.PORT, 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid number between 1 and 65535');
  }

  // Validate NODE_ENV is one of the allowed values
  const allowedEnvs = ['development', 'test', 'production'];
  if (!allowedEnvs.includes(process.env.NODE_ENV)) {
    throw new Error(
      `NODE_ENV must be one of: ${allowedEnvs.join(', ')}. Got: ${process.env.NODE_ENV}`
    );
  }

  // Validate JWT_SECRET has minimum length
  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long for security');
  }

  // Validate MONGODB_URI format
  if (!process.env.MONGODB_URI.startsWith('mongodb://') && 
      !process.env.MONGODB_URI.startsWith('mongodb+srv://')) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://');
  }
}

/**
 * Load and validate environment configuration
 * @returns {Object} Configuration object
 * @throws {Error} If validation fails
 */
function loadConfig() {
  try {
    validateEnvironment();
    validateEnvironmentFormats();

    return {
      mongodb: {
        uri: process.env.MONGODB_URI
      },
      jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_EXPIRES_IN
      },
      server: {
        port: parseInt(process.env.PORT, 10),
        env: process.env.NODE_ENV
      },
      cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
      }
    };
  } catch (error) {
    console.error('Environment configuration error:', error.message);
    throw error;
  }
}

/**
 * Get configuration (validates on first call)
 */
let config = null;

function getConfig() {
  if (!config) {
    config = loadConfig();
  }
  return config;
}

/**
 * Check if running in development mode
 * @returns {boolean}
 */
function isDevelopment() {
  return process.env.NODE_ENV === 'development';
}

/**
 * Check if running in production mode
 * @returns {boolean}
 */
function isProduction() {
  return process.env.NODE_ENV === 'production';
}

/**
 * Check if running in test mode
 * @returns {boolean}
 */
function isTest() {
  return process.env.NODE_ENV === 'test';
}

module.exports = {
  getConfig,
  validateEnvironment,
  isDevelopment,
  isProduction,
  isTest
};
