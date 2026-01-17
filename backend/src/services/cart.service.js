const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * Get user's cart with populated product details
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Cart with populated products
 */
async function getCart(userId) {
  let cart = await Cart.findOne({ userId }).populate('items.productId');
  
  // Create empty cart if it doesn't exist
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  
  return cart;
}

/**
 * Add item to cart with idempotent behavior
 * If item already exists, increase quantity instead of creating duplicate
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @param {string} variantId - Variant ID (optional)
 * @param {number} quantity - Quantity to add
 * @returns {Promise<Object>} Updated cart
 */
async function addItem(userId, productId, variantId, quantity) {
  // Verify product exists
  const product = await Product.findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }
  
  // Get or create cart
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  
  // Check if item already exists (idempotent behavior)
  const existingItemIndex = cart.items.findIndex(
    item => item.productId.toString() === productId && 
            (item.variantId || null) === (variantId || null)
  );
  
  if (existingItemIndex !== -1) {
    // Item exists, increase quantity
    cart.items[existingItemIndex].quantity += quantity;
  } else {
    // Item doesn't exist, add new item
    cart.items.push({
      productId,
      variantId: variantId || null,
      quantity,
      addedAt: new Date()
    });
  }
  
  await cart.save();
  
  // Return cart with populated products
  return await Cart.findOne({ userId }).populate('items.productId');
}

/**
 * Update item quantity in cart
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @param {string} variantId - Variant ID (optional)
 * @param {number} quantity - New quantity
 * @returns {Promise<Object>} Updated cart
 */
async function updateItemQuantity(userId, productId, variantId, quantity) {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  // Find the item
  const itemIndex = cart.items.findIndex(
    item => item.productId.toString() === productId && 
            (item.variantId || null) === (variantId || null)
  );
  
  if (itemIndex === -1) {
    throw new Error('Item not found in cart');
  }
  
  // Update quantity
  cart.items[itemIndex].quantity = quantity;
  
  await cart.save();
  
  // Return cart with populated products
  return await Cart.findOne({ userId }).populate('items.productId');
}

/**
 * Remove item from cart
 * @param {string} userId - User ID
 * @param {string} productId - Product ID
 * @param {string} variantId - Variant ID (optional)
 * @returns {Promise<Object>} Updated cart
 */
async function removeItem(userId, productId, variantId) {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  // Filter out the item
  cart.items = cart.items.filter(
    item => !(item.productId.toString() === productId && 
              (item.variantId || null) === (variantId || null))
  );
  
  await cart.save();
  
  // Return cart with populated products
  return await Cart.findOne({ userId }).populate('items.productId');
}

/**
 * Clear all items from cart
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
async function clearCart(userId) {
  const cart = await Cart.findOne({ userId });
  if (!cart) {
    throw new Error('Cart not found');
  }
  
  cart.items = [];
  await cart.save();
}

module.exports = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart
};
