const express = require('express');
const cors = require('cors');
const { getConfig } = require('./config/env');
const { connectDatabase, setupGracefulShutdown } = require('./config/database');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');

// Import route modules
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
// TODO: Order controller is empty - uncomment when task 14.2 is properly completed
// const orderRoutes = require('./routes/order.routes');
const reviewRoutes = require('./routes/review.routes');

// Load and validate environment configuration
let config;
try {
  config = getConfig();
} catch (error) {
  console.error('Failed to load configuration:', error.message);
  process.exit(1);
}

// Create Express app
const app = express();

// Middleware
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (simple logger for development)
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Fashion Store API is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
// TODO: Order controller is empty - uncomment when task 14.2 is properly completed
// app.use('/api/orders', orderRoutes);
app.use('/api', reviewRoutes); // Review routes include both /api/products/:productId/reviews and /api/reviews/:id

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.server.port;

const startServer = async () => {
  try {
    // Connect to database before starting server
    await connectDatabase();
    
    // Set up graceful shutdown handlers
    setupGracefulShutdown();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${config.server.env}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`💾 Database connected`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Only start server if not in test environment
if (config.server.env !== 'test') {
  startServer();
}

// Export app for testing
module.exports = app;
