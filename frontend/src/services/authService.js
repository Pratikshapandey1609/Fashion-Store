/**
 * Authentication Service
 * Handles user authentication with the backend API
 */

import { post, get } from './api';

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User's email
 * @param {string} userData.password - User's password
 * @param {string} userData.firstName - User's first name
 * @param {string} userData.lastName - User's last name
 * @returns {Promise<Object>} User data and token
 */
export async function register(userData) {
  try {
    const response = await post('/auth/register', userData);
    
    if (response.success && response.data) {
      // Store token in localStorage
      localStorage.setItem('token', response.data.token);
      // Store user data
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      return response.data;
    }
    
    throw new Error('Registration failed');
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

/**
 * Login user
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} User data and token
 */
export async function login(email, password) {
  try {
    const response = await post('/auth/login', { email, password });
    
    if (response.success && response.data) {
      // Store token in localStorage
      localStorage.setItem('token', response.data.token);
      // Store user data
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      return response.data;
    }
    
    throw new Error('Login failed');
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

/**
 * Logout user
 */
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

/**
 * Get current user from localStorage
 * @returns {Object|null} User data or null
 */
export function getCurrentUser() {
  const userStr = localStorage.getItem('user');
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }
  return null;
}

/**
 * Get current user from backend
 * @returns {Promise<Object>} User data
 */
export async function fetchCurrentUser() {
  try {
    const response = await get('/auth/me');
    
    if (response.success && response.data) {
      // Update stored user data
      localStorage.setItem('user', JSON.stringify(response.data.user));
      return response.data.user;
    }
    
    throw new Error('Failed to fetch user');
  } catch (error) {
    console.error('Fetch user error:', error);
    // Clear invalid token
    logout();
    throw error;
  }
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export function isAuthenticated() {
  return !!localStorage.getItem('token');
}

export default {
  register,
  login,
  logout,
  getCurrentUser,
  fetchCurrentUser,
  isAuthenticated,
};
