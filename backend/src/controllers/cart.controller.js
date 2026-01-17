const cartService = require('../services/cart.service');

/**
 * Get user's cart
 * GET /api/cart
 */
async function getCart(req, res, next) {
  try {
    const userId = req.user.userId;
    const cart = await cartService.getCart(userId);
    
    res.status(200).json({
      success: true,
      data: { cart }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Add item to cart
 * POST /api/cart/items
 */
async function addItem(req, res, next) {
  try {
    const userId = req.user.userId;
    const { productId, variantId, quantity } = req.body;
    
    const cart = await cartService.addItem(userId, productId, variantId, quantity);
    
    res.status(200).json({
      success: true,
      data: { cart }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update cart item quantity
 * PUT /api/cart/items/:productId
 */
async function updateItem(req, res, next) {
  try {
    const userId = req.user.userId;
    const { productId } = req.params;
    const { variantId, quantity } = req.body;
    
    const cart = await cartService.updateItemQuantity(userId, productId, variantId, quantity);
    
    res.status(200).json({
      success: true,
      data: { cart }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Remove item from cart
 * DELETE /api/cart/items/:productId
 */
async function removeItem(req, res, next) {
  try {
    const userId = req.user.userId;
    const { productId } = req.params;
    const { variantId } = req.query;
    
    const cart = await cartService.removeItem(userId, productId, variantId);
    
    res.status(200).json({
      success: true,
      data: { cart }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Clear cart
 * DELETE /api/cart
 */
async function clearCart(req, res, next) {
  try {
    const userId = req.user.userId;
    
    await cartService.clearCart(userId);
    
    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart
};
