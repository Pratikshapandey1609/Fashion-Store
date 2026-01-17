import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import ProductDetail from './components/ProductDetail/ProductDetail';
import ProductsPage from './components/Products/ProductsPage';
import CategoriesPage from './components/Categories/CategoriesPage';
import CheckoutPage from './components/Checkout/CheckoutPage';
import CartSidebar from './components/Cart/CartSidebar';
import HomePage from './components/HomePage/HomePage';
import LoginPage from './components/Auth/LoginPage';
import SignupPage from './components/Auth/SignupPage';
import AdminPanel from './components/Admin/AdminPanel';
import SellerDashboard from './components/Seller/SellerDashboard';
import BecomeSellerPage from './components/Seller/BecomeSellerPage';
import AIAssistant from './components/AIAssistant/AIAssistant';
import ProfilePage from './components/Profile/ProfilePage';
import OrdersPage from './components/Orders/OrdersPage';
import WishlistPage from './components/Wishlist/WishlistPage';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import { UserRole } from './types';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="App min-h-screen bg-gray-50">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              
              {/* AI Assistant Route */}
              <Route path="/ai-assistant" element={<AIAssistant />} />
              
              {/* Protected User Routes */}
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/orders" 
                element={
                  <ProtectedRoute>
                    <OrdersPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/wishlist" 
                element={
                  <ProtectedRoute>
                    <WishlistPage />
                  </ProtectedRoute>
                } 
              />
              
              {/* Protected Admin Routes */}
              <Route 
                path="/admin/*" 
                element={
                  <ProtectedRoute requiredRole={UserRole.ADMIN}>
                    <AdminPanel />
                  </ProtectedRoute>
                } 
              />
              
              {/* Seller Routes */}
              <Route path="/become-seller" element={<BecomeSellerPage />} />
              <Route 
                path="/seller/*" 
                element={
                  <ProtectedRoute>
                    <SellerDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Fallback Route */}
              <Route 
                path="*" 
                element={
                  <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                      <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        404 - Page Not Found
                      </h1>
                      <p className="text-gray-600 mb-8">
                        The page you're looking for doesn't exist.
                      </p>
                      <a 
                        href="/" 
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Go Home
                      </a>
                    </div>
                  </div>
                } 
              />
            </Routes>
            
            {/* Global Cart Sidebar */}
            <CartSidebar />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;