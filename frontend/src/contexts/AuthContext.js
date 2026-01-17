import React, { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { UserRole } from '../types';
import * as authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on app start
  useEffect(() => {
    const loadUser = async () => {
      if (authService.isAuthenticated()) {
        try {
          const userData = await authService.fetchCurrentUser();
          setUser(userData);
          setIsAuthenticated(true);
        } catch (error) {
          console.error('Error loading user:', error);
          authService.logout();
        }
      }
      setIsLoading(false);
    };
    
    loadUser();
  }, []);

  const login = async (email, password) => {
    try {
      const { user: userData, token } = await authService.login(email, password);
      
      setUser(userData);
      setIsAuthenticated(true);

      // Log activity
      logActivity('login', { userId: userData._id, email: userData.email });

      return { success: true, user: userData };
    } catch (error) {
      logActivity('login_failed', { email, error: error.message });
      throw error;
    }
  };

  const signup = async (userData) => {
    try {
      const { email, password, firstName, lastName } = userData;
      
      const { user: newUser, token } = await authService.register({
        email,
        password,
        firstName,
        lastName
      });

      setUser(newUser);
      setIsAuthenticated(true);
      
      logActivity('signup', { userId: newUser._id, email: newUser.email });
      
      return { success: true, user: newUser };
    } catch (error) {
      logActivity('signup_failed', { email: userData.email, error: error.message });
      throw error;
    }
  };

  const logout = () => {
    const userId = user?._id;
    
    authService.logout();
    
    setUser(null);
    setIsAuthenticated(false);

    if (userId) {
      logActivity('logout', { userId });
    }
  };

  const resetPassword = async (email) => {
    try {
      // Mock password reset - in real app, this would send an email
      const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const user = existingUsers.find(u => u.email === email);
      
      if (!user) {
        throw new Error('No user found with this email address');
      }

      // In real app, would send reset email
      console.log(`Password reset email sent to ${email}`);
      
      logActivity('password_reset_requested', { email });
      
      return { success: true, message: 'Password reset email sent' };
    } catch (error) {
      logActivity('password_reset_failed', { email, error: error.message });
      throw error;
    }
  };

  const updateUser = (updatedUserData) => {
    const updatedUser = { ...user, ...updatedUserData };
    
    // Update localStorage
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    // Update state
    setUser(updatedUser);
    
    // Log activity
    logActivity('profile_updated', { userId: updatedUser._id, fields: Object.keys(updatedUserData) });
    
    return updatedUser;
  };

  const logActivity = (action, details) => {
    const activities = JSON.parse(localStorage.getItem('userActivities') || '[]');
    const activity = {
      id: `activity_${Date.now()}`,
      action,
      details,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent
    };
    
    activities.push(activity);
    
    // Keep only last 1000 activities
    if (activities.length > 1000) {
      activities.splice(0, activities.length - 1000);
    }
    
    localStorage.setItem('userActivities', JSON.stringify(activities));
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    signup,
    logout,
    updateUser,
    resetPassword,
    logActivity
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired
};