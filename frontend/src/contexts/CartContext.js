import { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage on app start
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartData = JSON.parse(savedCart);
        setCartItems(cartData);
      } catch (error) {
        console.error('Error parsing saved cart data:', error);
        localStorage.removeItem('cart');
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, variant, quantity = 1) => {
    const cartItem = {
      id: `${product._id}-${variant.sku}`,
      productId: product._id,
      productName: product.name,
      productImage: product.images[0],
      brand: product.brand,
      variant: variant,
      quantity: quantity,
      price: variant.price || product.price,
      addedAt: new Date().toISOString()
    };

    setCartItems(prevItems => {
      const existingItemIndex = prevItems.findIndex(item => item.id === cartItem.id);
      
      if (existingItemIndex >= 0) {
        // Update quantity if item already exists
        const updatedItems = [...prevItems];
        updatedItems[existingItemIndex].quantity += quantity;
        return updatedItems;
      } else {
        // Add new item
        return [...prevItems, cartItem];
      }
    });

    // Show success message or notification
    console.log(`Added ${quantity} x ${product.name} (${variant.size}, ${variant.color}) to cart`);
  };

  const removeFromCart = (itemId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTaxAmount = () => {
    const subtotal = getCartTotal();
    return subtotal * 0.08; // 8% tax rate
  };

  const getShippingCost = () => {
    const subtotal = getCartTotal();
    return subtotal >= 100 ? 0 : 9.99; // Free shipping over $100
  };

  const getFinalTotal = () => {
    return getCartTotal() + getTaxAmount() + getShippingCost();
  };

  const isItemInCart = (productId, variantSku) => {
    const itemId = `${productId}-${variantSku}`;
    return cartItems.some(item => item.id === itemId);
  };

  const getItemQuantity = (productId, variantSku) => {
    const itemId = `${productId}-${variantSku}`;
    const item = cartItems.find(item => item.id === itemId);
    return item ? item.quantity : 0;
  };

  const value = {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
    getTaxAmount,
    getShippingCost,
    getFinalTotal,
    isItemInCart,
    getItemQuantity
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

CartProvider.propTypes = {
  children: PropTypes.node.isRequired
};