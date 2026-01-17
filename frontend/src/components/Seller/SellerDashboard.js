import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import ProductManagement from '../Admin/ProductManagement';

const SellerDashboard = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  // Check if user is a seller
  if (!user || user.role !== 'seller') {
    return <Navigate to="/" replace />;
  }

  const navigation = [
    { name: 'Dashboard', href: '/seller', icon: '📊' },
    { name: 'My Products', href: '/seller/products', icon: '👗' },
    { name: 'Orders', href: '/seller/orders', icon: '📦' },
    { name: 'Analytics', href: '/seller/analytics', icon: '📈' }
  ];

  const isActive = (path) => {
    if (path === '/seller') {
      return location.pathname === '/seller';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Seller Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                Seller Dashboard
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                Welcome, {user?.firstName} {user?.lastName}
              </span>
              <Link
                to="/"
                className="text-blue-600 hover:text-blue-800"
              >
                Back to Store
              </Link>
              <button
                onClick={logout}
                className="text-red-600 hover:text-red-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white shadow-sm min-h-[calc(100vh-4rem)]">
          <div className="p-4">
            <ul className="space-y-2">
              {navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<SellerDashboardHome />} />
            <Route path="/products" element={<ProductManagement />} />
            <Route path="/orders" element={<SellerOrders />} />
            <Route path="/analytics" element={<SellerAnalytics />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const SellerDashboardHome = () => {
  const { user } = useAuth();

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>
      
      {!user?.sellerInfo?.isApproved ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            ⏳ Seller Account Pending Approval
          </h3>
          <p className="text-yellow-700">
            Your seller account is currently under review. You'll be able to list products once an admin approves your account.
          </p>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-green-800 mb-2">
            ✅ Seller Account Approved
          </h3>
          <p className="text-green-700">
            Your seller account is active! You can now list products and start selling.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">My Products</h3>
          <p className="text-3xl font-bold text-blue-600">0</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">Total Sales</h3>
          <p className="text-3xl font-bold text-green-600">$0</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">Orders</h3>
          <p className="text-3xl font-bold text-purple-600">0</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900">Pending</h3>
          <p className="text-3xl font-bold text-orange-600">0</p>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Getting Started</h3>
        <div className="space-y-3">
          <div className="flex items-start">
            <span className="text-2xl mr-3">1️⃣</span>
            <div>
              <h4 className="font-medium">Complete Your Profile</h4>
              <p className="text-sm text-gray-600">Add your business information and contact details</p>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-2xl mr-3">2️⃣</span>
            <div>
              <h4 className="font-medium">List Your Products</h4>
              <p className="text-sm text-gray-600">Add products with images, descriptions, and pricing</p>
            </div>
          </div>
          <div className="flex items-start">
            <span className="text-2xl mr-3">3️⃣</span>
            <div>
              <h4 className="font-medium">Start Selling</h4>
              <p className="text-sm text-gray-600">Manage orders and grow your business</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SellerOrders = () => (
  <div>
    <h2 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h2>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">No orders yet. Start listing products to receive orders!</p>
    </div>
  </div>
);

const SellerAnalytics = () => (
  <div>
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h2>
    <div className="bg-white p-6 rounded-lg shadow">
      <p className="text-gray-600">Analytics will be available once you start selling.</p>
    </div>
  </div>
);

export default SellerDashboard;
