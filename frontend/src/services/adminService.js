/**
 * Admin Service
 * Handles admin-specific API calls
 */

import { get, post, put, del } from './api';

// ============= PRODUCTS =============

/**
 * Get all products (admin view with full details)
 */
export async function getAllProducts(params = {}) {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const response = await get(`/products${queryParams ? `?${queryParams}` : ''}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    return { products: [], pagination: {} };
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
}

/**
 * Create a new product
 */
export async function createProduct(productData) {
  try {
    const response = await post('/products', productData);
    
    if (response.success && response.data) {
      return response.data.product;
    }
    
    throw new Error('Failed to create product');
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
}

/**
 * Update a product
 */
export async function updateProduct(productId, productData) {
  try {
    const response = await put(`/products/${productId}`, productData);
    
    if (response.success && response.data) {
      return response.data.product;
    }
    
    throw new Error('Failed to update product');
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

/**
 * Delete a product
 */
export async function deleteProduct(productId) {
  try {
    const response = await del(`/products/${productId}`);
    
    if (response.success) {
      return true;
    }
    
    throw new Error('Failed to delete product');
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

// ============= USERS =============

/**
 * Get all users
 */
export async function getAllUsers(params = {}) {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const response = await get(`/users${queryParams ? `?${queryParams}` : ''}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    return { users: [], pagination: {} };
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

// ============= ORDERS =============

/**
 * Get all orders (admin view)
 */
export async function getAllOrders(params = {}) {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const response = await get(`/orders${queryParams ? `?${queryParams}` : ''}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    return { orders: [], pagination: {} };
  } catch (error) {
    console.error('Error fetching orders:', error);
    // Return empty if endpoint doesn't exist yet
    return { orders: [], pagination: {} };
  }
}

/**
 * Update order status
 */
export async function updateOrderStatus(orderId, status) {
  try {
    const response = await put(`/orders/${orderId}/status`, { status });
    
    if (response.success && response.data) {
      return response.data.order;
    }
    
    throw new Error('Failed to update order status');
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
}

// ============= ANALYTICS =============

/**
 * Get dashboard statistics
 */
export async function getDashboardStats() {
  try {
    // Fetch all data in parallel
    const [productsData, usersData, ordersData] = await Promise.all([
      getAllProducts({ limit: 1 }),
      getAllUsers({ limit: 1 }),
      getAllOrders({ limit: 1 })
    ]);

    return {
      totalProducts: productsData.pagination?.total || 0,
      totalUsers: usersData.pagination?.total || 0,
      totalOrders: ordersData.pagination?.total || 0,
      totalRevenue: ordersData.orders?.reduce((sum, order) => sum + (order.totalAmount || 0), 0) || 0
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return {
      totalProducts: 0,
      totalUsers: 0,
      totalOrders: 0,
      totalRevenue: 0
    };
  }
}

export default {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllUsers,
  getAllOrders,
  updateOrderStatus,
  getDashboardStats,
};
