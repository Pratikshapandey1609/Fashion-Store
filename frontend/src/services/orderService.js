/**
 * Order Service
 * Handles order-related API calls
 */

import { get } from './api';

/**
 * Get all orders for the current user
 * @returns {Promise<Array>} List of orders
 */
export async function getUserOrders() {
  try {
    const response = await get('/orders');
    
    if (response.success && response.data) {
      return response.data.orders || [];
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching orders:', error);
    // Return empty array if orders endpoint doesn't exist yet
    return [];
  }
}

/**
 * Get a single order by ID
 * @param {string} orderId - Order ID
 * @returns {Promise<Object>} Order details
 */
export async function getOrderById(orderId) {
  try {
    const response = await get(`/orders/${orderId}`);
    
    if (response.success && response.data) {
      return response.data.order;
    }
    
    throw new Error('Order not found');
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error;
  }
}

export default {
  getUserOrders,
  getOrderById,
};
