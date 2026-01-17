const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * Create order from user's cart
 * Captures product snapshots and clears cart after order creation
 * @param {string} userId - User ID
 * @param {Object} shippingAddress - Shipping address details
 * @returns {Promise<Object>} Created order
 */
async function createOrder(userId, shippingAddress) {
  // Get user's cart
  const cart = await Cart.findOne({ userId }).populate('items.productId');
  
  if (!cart || cart.items.length === 0) {
    throw new Error('Cart is empty');
  }
  
  // Build order items with product snapshots
  const orderItems = [];
  let totalAmount = 0;
  
  for (const cartItem of cart.items) {
    const product = cartItem.productId;
    
    if (!product) {
      throw new Error('Product not found in cart');
    }
    
    const itemPrice = product.price * cartItem.quantity;
    totalAmount += itemPrice;
    
    orderItems.push({
      productId: product._id,
      productSnapshot: {
        name: product.name,
        price: product.price,
        image: product.images && product.images.length > 0 ? product.images[0] : ''
      },
      variantId: cartItem.variantId || null,
      quantity: cartItem.quantity,
      price: itemPrice
    });
  }
  
  // Generate unique order number
  const orderNumber = await Order.generateOrderNumber();
  
  // Create order
  const order = await Order.create({
    userId,
    orderNumber,
    items: orderItems,
    totalAmount,
    shippingAddress,
    status: 'pending'
  });
  
  // Clear cart after successful order creation
  cart.items = [];
  await cart.save();
  
  return order;
}

/**
 * Get order by ID
 * @param {string} orderId - Order ID
 * @returns {Promise<Object|null>} Order or null if not found
 */
async function getOrderById(orderId) {
  return await Order.findById(orderId)
    .populate('userId', 'firstName lastName email')
    .populate('items.productId');
}

/**
 * Get all orders for a user
 * @param {string} userId - User ID
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Orders with pagination info
 */
async function getUserOrders(userId, pagination = {}) {
  const page = parseInt(pagination.page) || 1;
  const limit = parseInt(pagination.limit) || 20;
  const skip = (page - 1) * limit;
  
  const [orders, total] = await Promise.all([
    Order.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('items.productId'),
    Order.countDocuments({ userId })
  ]);
  
  return {
    orders,
    total,
    page,
    pages: Math.ceil(total / limit)
  };
}

/**
 * Get all orders (admin)
 * @param {Object} filters - Filter options
 * @param {Object} pagination - Pagination options
 * @returns {Promise<Object>} Orders with pagination info
 */
async function getAllOrders(filters = {}, pagination = {}) {
  const page = parseInt(pagination.page) || 1;
  const limit = parseInt(pagination.limit) || 20;
  const skip = (page - 1) * limit;
  
  const query = {};
  
  // Apply status filter if provided
  if (filters.status) {
    query.status = filters.status;
  }
  
  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'firstName lastName email')
      .populate('items.productId'),
    Order.countDocuments(query)
  ]);
  
  return {
    orders,
    total,
    page,
    pages: Math.ceil(total / limit)
  };
}

/**
 * Update order status (admin)
 * @param {string} orderId - Order ID
 * @param {string} status - New status
 * @returns {Promise<Object>} Updated order
 */
async function updateOrderStatus(orderId, status) {
  const order = await Order.findById(orderId);
  
  if (!order) {
    throw new Error('Order not found');
  }
  
  order.status = status;
  await order.save();
  
  return order;
}

module.exports = {
  createOrder,
  getOrderById,
  getUserOrders,
  getAllOrders,
  updateOrderStatus
};
