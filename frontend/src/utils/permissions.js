import { UserRole } from '../types';

// Permission definitions
export const Permissions = {
  // Admin permissions
  MANAGE_PRODUCTS: 'manage_products',
  MANAGE_USERS: 'manage_users',
  MANAGE_ORDERS: 'manage_orders',
  VIEW_ANALYTICS: 'view_analytics',
  MANAGE_INVENTORY: 'manage_inventory',
  
  // Customer permissions
  VIEW_PRODUCTS: 'view_products',
  MANAGE_CART: 'manage_cart',
  PLACE_ORDERS: 'place_orders',
  VIEW_PROFILE: 'view_profile',
  USE_AI_ASSISTANT: 'use_ai_assistant'
};

// Role-based permissions mapping
const rolePermissions = {
  [UserRole.CUSTOMER]: [
    Permissions.VIEW_PRODUCTS,
    Permissions.MANAGE_CART,
    Permissions.PLACE_ORDERS,
    Permissions.VIEW_PROFILE,
    Permissions.USE_AI_ASSISTANT
  ],
  [UserRole.ADMIN]: [
    Permissions.VIEW_PRODUCTS,
    Permissions.MANAGE_CART,
    Permissions.PLACE_ORDERS,
    Permissions.VIEW_PROFILE,
    Permissions.USE_AI_ASSISTANT,
    Permissions.MANAGE_PRODUCTS,
    Permissions.MANAGE_ORDERS,
    Permissions.VIEW_ANALYTICS,
    Permissions.MANAGE_INVENTORY
  ],
  [UserRole.SUPER_ADMIN]: [
    ...Object.values(Permissions) // All permissions
  ]
};

export const hasPermission = (userRole, permission) => {
  if (!userRole || !permission) return false;
  
  const permissions = rolePermissions[userRole] || [];
  return permissions.includes(permission);
};

export const hasAnyPermission = (userRole, permissionList) => {
  if (!userRole || !Array.isArray(permissionList)) return false;
  
  return permissionList.some(permission => hasPermission(userRole, permission));
};

export const getUserPermissions = (userRole) => {
  return rolePermissions[userRole] || [];
};

export const canAccessAdminPanel = (userRole) => {
  return hasAnyPermission(userRole, [
    Permissions.MANAGE_PRODUCTS,
    Permissions.MANAGE_USERS,
    Permissions.MANAGE_ORDERS,
    Permissions.VIEW_ANALYTICS
  ]);
};