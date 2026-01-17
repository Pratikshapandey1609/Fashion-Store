const mongoose = require('mongoose');

let isConnected = false;
let connectionAttempts = 0;
const MAX_RETRY_ATTEMPTS = 5;
const INITIAL_RETRY_DELAY = 1000; // 1 second

/**
 * Calculate exponential backoff delay
 * @param {number} attempt - Current attempt number
 * @returns {number} Delay in milliseconds
 */
function getRetryDelay(attempt) {
  return INITIAL_RETRY_DELAY * Math.pow(2, attempt);
}

/**
 * Connect to MongoDB with connection pool configuration
 * Implements exponential backoff retry logic
 * @returns {Promise<void>}
 */
async function connectDatabase() {
  if (isConnected) {
    console.log('Database already connected');
    return;
  }

  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  // Connection pool configuration
  const options = {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    family: 4 // Use IPv4, skip trying IPv6
  };

  try {
    await mongoose.connect(mongoUri, options);
    isConnected = true;
    connectionAttempts = 0;
    console.log('MongoDB connected successfully');
    
    // Set up connection event handlers
    setupConnectionHandlers();
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    
    // Implement retry logic with exponential backoff
    if (connectionAttempts < MAX_RETRY_ATTEMPTS) {
      connectionAttempts++;
      const delay = getRetryDelay(connectionAttempts - 1);
      console.log(`Retrying connection in ${delay}ms (attempt ${connectionAttempts}/${MAX_RETRY_ATTEMPTS})...`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      return connectDatabase();
    } else {
      throw new Error(`Failed to connect to MongoDB after ${MAX_RETRY_ATTEMPTS} attempts: ${error.message}`);
    }
  }
}

/**
 * Set up MongoDB connection event handlers
 */
function setupConnectionHandlers() {
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected');
    isConnected = false;
  });

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error);
    isConnected = false;
  });

  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected');
    isConnected = true;
  });
}

/**
 * Gracefully close database connection
 * @returns {Promise<void>}
 */
async function disconnectDatabase() {
  if (!isConnected) {
    return;
  }

  try {
    await mongoose.connection.close();
    isConnected = false;
    console.log('MongoDB connection closed gracefully');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
    throw error;
  }
}

/**
 * Check if database is connected
 * @returns {boolean}
 */
function isDatabaseConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

/**
 * Set up graceful shutdown handlers
 */
function setupGracefulShutdown() {
  // Handle SIGINT (Ctrl+C)
  process.on('SIGINT', async () => {
    console.log('\nReceived SIGINT, closing database connection...');
    await disconnectDatabase();
    process.exit(0);
  });

  // Handle SIGTERM (termination signal)
  process.on('SIGTERM', async () => {
    console.log('\nReceived SIGTERM, closing database connection...');
    await disconnectDatabase();
    process.exit(0);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', async (error) => {
    console.error('Uncaught Exception:', error);
    await disconnectDatabase();
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', async (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    await disconnectDatabase();
    process.exit(1);
  });
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  isDatabaseConnected,
  setupGracefulShutdown
};
