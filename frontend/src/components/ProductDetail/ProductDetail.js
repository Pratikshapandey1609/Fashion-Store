import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useCart } from '../../contexts/CartContext';
import { getProductById } from '../../services/productService';
import { getProductReviews } from '../../services/reviewService';
import ImageGallery from './ImageGallery';
import ProductVariants from './ProductVariants';
import ReviewsSection from './ReviewsSection';
import OccasionTags from './OccasionTags';
import StarRating from '../shared/StarRating';
import LoadingSpinner from '../shared/LoadingSpinner';
import Navigation from '../Navigation/Navigation';

const ProductDetail = ({ 
  product: propProduct, 
  loading: propLoading = false
}) => {
  const { id } = useParams();
  const { addToCart, isItemInCart, getItemQuantity } = useCart();
  const [product, setProduct] = useState(propProduct || null);
  const [loading, setLoading] = useState(propLoading);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Load product data
  useEffect(() => {
    if (!propProduct && id) {
      setLoading(true);
      getProductById(id)
        .then(productData => {
          setProduct(productData);
          setLoading(false);
        })
        .catch(error => {
          console.error('Error loading product:', error);
          setError('Failed to load product');
          setLoading(false);
        });
    }
  }, [id, propProduct]);

  // Load reviews
  const loadReviews = async () => {
    if (!id) return;
    
    setReviewsLoading(true);
    try {
      const reviewsData = await getProductReviews(id);
      setReviews(reviewsData.reviews || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [id]);

  // Update selected variant when size or color changes
  useEffect(() => {
    if (product && selectedSize && selectedColor) {
      const variant = product.variants.find(
        v => v.size === selectedSize && v.color === selectedColor
      );
      setSelectedVariant(variant || null);
    }
  }, [product, selectedSize, selectedColor]);

  const handleAddToCart = async () => {
    if (!product || !selectedVariant) {
      setError('Please select size and color');
      return;
    }

    const stock = selectedVariant.stock || selectedVariant.inventory || 0;
    if (stock < quantity) {
      setError('Not enough stock available');
      return;
    }

    setAddingToCart(true);
    setError('');
    
    try {
      addToCart(product, selectedVariant, quantity);
      
      // Show success message
      alert(`Added ${quantity} x ${product.name} (${selectedVariant.size}, ${selectedVariant.color}) to cart!`);
      
      // Reset quantity to 1 after adding
      setQuantity(1);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setError('Failed to add item to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const getAvailableSizes = () => {
    if (!product) return [];
    const uniqueSizes = new Set(product.variants.map(v => v.size));
    const sizes = Array.from(uniqueSizes);
    return sizes.sort((a, b) => {
      const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
      return sizeOrder.indexOf(a) - sizeOrder.indexOf(b);
    });
  };

  const getAvailableColors = () => {
    if (!product) return [];
    const uniqueColors = new Set(product.variants.map(v => v.color));
    return Array.from(uniqueColors);
  };

  const isInStock = selectedVariant ? (selectedVariant.stock || selectedVariant.inventory || 0) > 0 : false;
  const maxQuantity = selectedVariant ? Math.min((selectedVariant.stock || selectedVariant.inventory || 0), 10) : 1;
  const variantId = selectedVariant ? `${selectedVariant.size}-${selectedVariant.color}` : '';
  const itemInCart = selectedVariant ? isItemInCart(product?._id, variantId) : false;
  const cartQuantity = selectedVariant ? getItemQuantity(product?._id, variantId) : 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Product not found</h2>
          <p className="text-gray-600">The product you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <ImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Product Information */}
        <div className="space-y-6">
          {/* Product Title and Rating */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <div className="flex items-center space-x-2 mb-4">
              <StarRating rating={product.rating || product.averageRating || 0} />
              <span className="text-sm text-gray-600">
                ({product.reviewCount || product.totalReviews || 0} {(product.reviewCount || product.totalReviews || 0) === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center space-x-3">
            <span className="text-3xl font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xl text-gray-500 line-through">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Occasion Tags */}
          <OccasionTags occasions={product.occasions} />

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700 leading-relaxed">{product.description}</p>
          </div>

          {/* Product Variants */}
          <ProductVariants
            sizes={getAvailableSizes()}
            colors={getAvailableColors()}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            onSizeChange={setSelectedSize}
            onColorChange={setSelectedColor}
            variants={product.variants}
          />

          {/* Quantity Selector */}
          {selectedVariant && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <div className="flex items-center space-x-4">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-l-lg"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 1;
                      setQuantity(Math.min(Math.max(1, value), maxQuantity));
                    }}
                    min="1"
                    max={maxQuantity}
                    className="w-16 text-center border-x border-gray-300 py-2 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                    disabled={quantity >= maxQuantity}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-r-lg"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{selectedVariant.stock || selectedVariant.inventory || 0}</span> available
                  {cartQuantity > 0 && (
                    <span className="text-purple-600 font-medium ml-2">
                      ({cartQuantity} in cart)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={!selectedVariant || !isInStock || addingToCart}
            className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-colors duration-200 ${
              selectedVariant && isInStock && !addingToCart
                ? 'bg-purple-600 hover:bg-purple-700'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {addingToCart 
              ? 'Adding to Cart...'
              : !selectedVariant 
                ? 'Select Size and Color' 
                : !isInStock 
                  ? 'Out of Stock' 
                  : itemInCart
                    ? `Add More to Cart (${cartQuantity} in cart)`
                    : 'Add to Cart'
            }
          </button>

          {/* Product Details */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Product Details</h3>
            <dl className="space-y-2">
              {product.brand && (
                <div className="flex justify-between">
                  <dt className="text-gray-600">Brand:</dt>
                  <dd className="text-gray-900 font-medium">{product.brand}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-gray-600">Category:</dt>
                <dd className="text-gray-900 font-medium">{product.category}</dd>
              </div>
              {selectedVariant && (
                <div className="flex justify-between">
                  <dt className="text-gray-600">Selected:</dt>
                  <dd className="text-gray-900 font-medium">
                    {selectedVariant.size} - {selectedVariant.color}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12">
        {reviewsLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : (
          <ReviewsSection 
            reviews={reviews} 
            averageRating={product.rating || product.averageRating || 0}
            productId={product._id}
            onReviewSubmitted={loadReviews}
          />
        )}
      </div>
    </div>
    </div>
  );
};

ProductDetail.propTypes = {
  product: PropTypes.object,
  loading: PropTypes.bool
};

export default ProductDetail;