import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllProducts } from '../../services/productService';
import Navigation from '../Navigation/Navigation';
import LoadingSpinner from '../shared/LoadingSpinner';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryStats, setCategoryStats] = useState({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const result = await getAllProducts();
      const uniqueCategories = [...new Set(result.products.map(p => p.category))];
      
      // Calculate stats for each category
      const stats = {};
      uniqueCategories.forEach(category => {
        const categoryProducts = result.products.filter(p => p.category === category);
        stats[category] = {
          count: categoryProducts.length,
          priceRange: {
            min: Math.min(...categoryProducts.map(p => p.price)),
            max: Math.max(...categoryProducts.map(p => p.price))
          },
          featuredCount: categoryProducts.filter(p => p.featured).length,
          sampleImage: categoryProducts[0]?.images[0] || 'https://via.placeholder.com/400x300/E5E7EB/9CA3AF?text=No+Image'
        };
      });
      
      setCategories(uniqueCategories);
      setCategoryStats(stats);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryDescription = (category) => {
    const descriptions = {
      'Dresses': 'Elegant dresses for every occasion - from casual day wear to formal evening events',
      'Tops': 'Stylish tops and blouses perfect for work, casual outings, and special occasions',
      'Sets': 'Coordinated outfit sets that take the guesswork out of getting dressed',
      'Jackets': 'Outerwear and jackets to complete your look in any season',
      'Bottoms': 'Pants, skirts, and shorts for every style and occasion',
      'Accessories': 'The perfect finishing touches to elevate any outfit'
    };
    return descriptions[category] || `Discover our collection of ${category.toLowerCase()}`;
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Dresses': '👗',
      'Tops': '👚',
      'Sets': '👔',
      'Jackets': '🧥',
      'Bottoms': '👖',
      'Accessories': '👜'
    };
    return icons[category] || '🛍️';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" text="Loading categories..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Shop by Category</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover our carefully curated collections designed to help you find exactly what you're looking for
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category) => {
            const stats = categoryStats[category];
            
            return (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="group"
              >
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                  {/* Category Image */}
                  <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 relative overflow-hidden">
                    <img
                      src={stats?.sampleImage}
                      alt={category}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/400x300/E5E7EB/9CA3AF?text=${category}`;
                      }}
                    />
                    
                    {/* Category Icon Overlay */}
                    <div className="absolute top-4 left-4 w-12 h-12 bg-white bg-opacity-90 rounded-full flex items-center justify-center text-2xl">
                      {getCategoryIcon(category)}
                    </div>

                    {/* Featured Badge */}
                    {stats?.featuredCount > 0 && (
                      <div className="absolute top-4 right-4 bg-purple-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        {stats.featuredCount} Featured
                      </div>
                    )}
                  </div>

                  {/* Category Info */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                        {category}
                      </h3>
                      <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {stats?.count} items
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {getCategoryDescription(category)}
                    </p>

                    {/* Price Range */}
                    {stats?.priceRange && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">Price range:</span>
                        <span className="font-semibold text-gray-900">
                          ${stats.priceRange.min.toFixed(0)} - ${stats.priceRange.max.toFixed(0)}
                        </span>
                      </div>
                    )}

                    {/* View Category Button */}
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-purple-600 font-medium group-hover:text-purple-700">
                          Shop {category}
                        </span>
                        <svg className="w-5 h-5 text-purple-600 group-hover:text-purple-700 group-hover:translate-x-1 transition-all duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Popular Categories Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Popular This Season</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="group text-center"
              >
                <div className="bg-white rounded-lg p-6 shadow-sm border hover:shadow-md transition-all duration-200 group-hover:scale-105">
                  <div className="text-3xl mb-2">{getCategoryIcon(category)}</div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                    {category}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {categoryStats[category]?.count} items
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">Can't Find What You're Looking For?</h2>
          <p className="text-lg mb-6 opacity-90">
            Browse all our products or use our AI assistant to get personalized recommendations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              View All Products
            </Link>
            <Link
              to="/ai-assistant"
              className="bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-800 transition-colors"
            >
              Get AI Recommendations
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;