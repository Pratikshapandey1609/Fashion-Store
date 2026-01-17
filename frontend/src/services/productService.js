/**
 * Product Service
 * Handles all product-related API calls to the backend
 */

import api from './api';

/**
 * Get all products with filtering, sorting, and pagination
 * @param {Object} filters - Filter options
 * @returns {Promise<Object>} Products data with pagination
 */
export const getAllProducts = async (filters = {}) => {
  try {
    // Build query parameters
    const params = new URLSearchParams();
    
    if (filters.category) params.append('category', filters.category);
    if (filters.subcategory) params.append('subcategory', filters.subcategory);
    if (filters.occasion) params.append('occasion', filters.occasion);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.search) params.append('search', filters.search);
    
    // Handle sorting
    if (filters.sortBy) {
      let sortParam = '';
      switch (filters.sortBy) {
        case 'price-low':
          sortParam = 'price';
          break;
        case 'price-high':
          sortParam = '-price';
          break;
        case 'rating':
          sortParam = '-averageRating';
          break;
        case 'newest':
          sortParam = '-createdAt';
          break;
        case 'name':
          sortParam = 'name';
          break;
        default:
          sortParam = '-createdAt';
      }
      params.append('sort', sortParam);
    }
    
    const queryString = params.toString();
    const endpoint = queryString ? `/products?${queryString}` : '/products';
    
    const response = await api.get(endpoint);
    
    // Backend returns: { success: true, data: { products, total, page, pages }, message }
    const data = response.data || {};
    
    return {
      products: data.products || [],
      total: data.total || 0,
      page: data.page || 1,
      pages: data.pages || 1,
      categories: data.categories || [],
      brands: data.brands || []
    };
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

/**
 * Get a single product by ID
 * @param {string} id - Product ID
 * @returns {Promise<Object>} Product data
 */
export const getProductById = async (id) => {
  try {
    const response = await api.get(`/products/${id}`);
    // Backend returns: { success: true, data: { product }, message }
    return response.data.product;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
};

/**
 * Get featured products
 * @param {number} limit - Maximum number of products to return
 * @returns {Promise<Array>} Array of featured products
 */
export const getFeaturedProducts = async (limit = 4) => {
  try {
    const response = await api.get(`/products?featured=true&limit=${limit}`);
    // Backend returns: { success: true, data: { products, total, page, pages }, message }
    return response.data.products || [];
  } catch (error) {
    console.error('Error fetching featured products:', error);
    throw error;
  }
};

/**
 * Get products by category
 * @param {string} category - Category name
 * @param {number} limit - Maximum number of products to return
 * @returns {Promise<Array>} Array of products
 */
export const getProductsByCategory = async (category, limit = 8) => {
  try {
    const response = await api.get(`/products?category=${category}&limit=${limit}`);
    // Backend returns: { success: true, data: { products, total, page, pages }, message }
    return response.data.products || [];
  } catch (error) {
    console.error('Error fetching products by category:', error);
    throw error;
  }
};

/**
 * Search products
 * @param {string} query - Search query
 * @param {Object} filters - Additional filters
 * @returns {Promise<Object>} Search results
 */
export const searchProducts = async (query, filters = {}) => {
  try {
    return getAllProducts({ ...filters, search: query });
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
};