import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const RecommendationResults = ({ 
  recommendations, 
  occasionData, 
  onStartOver, 
  onRefine, 
  isLoading 
}) => {
  const [selectedRecommendation, setSelectedRecommendation] = useState(null);
  const [showRefinement, setShowRefinement] = useState(false);

  const handleViewProduct = (productId) => {
    // In a real app, this would navigate to the product page
    window.open(`/product/${productId}`, '_blank');
  };

  const handleRefineClick = () => {
    setShowRefinement(true);
  };

  const handleRefinementSubmit = (refinementData) => {
    setShowRefinement(false);
    onRefine(refinementData);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Your Perfect Outfit Recommendations ✨
        </h2>
        <p className="text-gray-600 text-lg">
          Based on your {occasionData.eventType} event preferences, here are our AI-curated suggestions
        </p>
      </div>

      {/* Occasion Summary */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Occasion Details</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Event:</span>
            <span className="ml-2 font-medium capitalize">{occasionData.eventType}</span>
          </div>
          <div>
            <span className="text-gray-600">Season:</span>
            <span className="ml-2 font-medium capitalize">{occasionData.season}</span>
          </div>
          <div>
            <span className="text-gray-600">Time:</span>
            <span className="ml-2 font-medium capitalize">{occasionData.timeOfDay}</span>
          </div>
          <div>
            <span className="text-gray-600">Style:</span>
            <span className="ml-2 font-medium capitalize">{occasionData.style}</span>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-12">
          <div className="animate-spin w-12 h-12 border-4 border-purple-200 border-t-purple-600 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Refining your recommendations...</p>
        </div>
      )}

      {/* Recommendations Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
          {recommendations.map((recommendation, index) => (
            <RecommendationCard
              key={index}
              recommendation={recommendation}
              index={index}
              onViewProduct={handleViewProduct}
              onSelect={() => setSelectedRecommendation(recommendation)}
              isSelected={selectedRecommendation?.id === recommendation.id}
            />
          ))}
        </div>
      )}

      {/* Action Buttons */}
      {!isLoading && (
        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
          <button
            onClick={handleRefineClick}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            🎯 Refine Results
          </button>
          <button
            onClick={onStartOver}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            🔄 Start Over
          </button>
          <Link
            to="/"
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-center"
          >
            🛍️ Browse All Products
          </Link>
        </div>
      )}

      {/* Refinement Modal */}
      {showRefinement && (
        <RefinementModal
          occasionData={occasionData}
          onSubmit={handleRefinementSubmit}
          onClose={() => setShowRefinement(false)}
        />
      )}

      {/* Selected Recommendation Details */}
      {selectedRecommendation && (
        <RecommendationDetails
          recommendation={selectedRecommendation}
          onClose={() => setSelectedRecommendation(null)}
        />
      )}
    </div>
  );
};

const RecommendationCard = ({ recommendation, index, onViewProduct, onSelect, isSelected }) => {
  return (
    <div className={`bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-200 hover:shadow-xl ${
      isSelected ? 'ring-2 ring-purple-500' : ''
    }`}>
      {/* Recommendation Badge */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Recommendation #{index + 1}</span>
          <div className="flex items-center">
            <span className="text-sm">Match: </span>
            <span className="ml-1 font-bold">{recommendation.matchScore}%</span>
          </div>
        </div>
      </div>

      {/* Product Image */}
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        <img
          src={recommendation.image}
          alt={recommendation.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 right-2 bg-white bg-opacity-90 rounded-full px-2 py-1 text-xs font-semibold text-gray-700">
          {recommendation.category}
        </div>
      </div>

      {/* Product Info */}
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{recommendation.name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{recommendation.description}</p>
        
        {/* Price */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-gray-900">${recommendation.price}</span>
            {recommendation.originalPrice && (
              <span className="text-lg text-gray-500 line-through">${recommendation.originalPrice}</span>
            )}
          </div>
          {recommendation.discount && (
            <span className="bg-red-100 text-red-800 text-xs font-semibold px-2 py-1 rounded">
              {recommendation.discount}% OFF
            </span>
          )}
        </div>

        {/* Why Recommended */}
        <div className="bg-purple-50 rounded-lg p-3 mb-4">
          <h4 className="text-sm font-semibold text-purple-900 mb-1">Why we recommend this:</h4>
          <p className="text-sm text-purple-700">{recommendation.reason}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onViewProduct(recommendation.id)}
            className="flex-1 bg-gray-900 text-white py-2 px-4 rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
          >
            View Product
          </button>
          <button
            onClick={onSelect}
            className="px-4 py-2 border border-purple-300 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors text-sm font-medium"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  );
};

const RefinementModal = ({ occasionData, onSubmit, onClose }) => {
  const [refinementData, setRefinementData] = useState({
    priceRange: '',
    style: '',
    color: '',
    feedback: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(refinementData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Refine Your Recommendations</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adjust Price Range
            </label>
            <select
              value={refinementData.priceRange}
              onChange={(e) => setRefinementData(prev => ({ ...prev, priceRange: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Keep current range</option>
              <option value="lower">Show cheaper options</option>
              <option value="higher">Show premium options</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Different Style
            </label>
            <select
              value={refinementData.style}
              onChange={(e) => setRefinementData(prev => ({ ...prev, style: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Keep current style</option>
              <option value="more-casual">More casual</option>
              <option value="more-formal">More formal</option>
              <option value="more-trendy">More trendy</option>
              <option value="more-classic">More classic</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Feedback on current recommendations
            </label>
            <textarea
              value={refinementData.feedback}
              onChange={(e) => setRefinementData(prev => ({ ...prev, feedback: e.target.value }))}
              placeholder="e.g., too formal, need more color options, prefer different necklines..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Refine Results
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const RecommendationDetails = ({ recommendation, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-2xl font-bold text-gray-900">{recommendation.name}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <img
                src={recommendation.image}
                alt={recommendation.name}
                className="w-full aspect-square object-cover rounded-lg"
              />
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Why Perfect for You</h4>
                <p className="text-gray-700">{recommendation.detailedReason}</p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Styling Tips</h4>
                <ul className="text-gray-700 space-y-1">
                  {recommendation.stylingTips.map((tip, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-purple-600 mr-2">•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Occasion Match</h4>
                <div className="flex flex-wrap gap-2">
                  {recommendation.occasions.map((occasion, index) => (
                    <span
                      key={index}
                      className="bg-purple-100 text-purple-800 text-xs font-medium px-2 py-1 rounded"
                    >
                      {occasion}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-2xl font-bold text-gray-900">${recommendation.price}</span>
                    {recommendation.originalPrice && (
                      <span className="ml-2 text-lg text-gray-500 line-through">
                        ${recommendation.originalPrice}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">AI Match Score</div>
                    <div className="text-lg font-bold text-purple-600">{recommendation.matchScore}%</div>
                  </div>
                </div>

                <button
                  onClick={() => window.open(`/product/${recommendation.id}`, '_blank')}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-semibold"
                >
                  View Full Product Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

RecommendationResults.propTypes = {
  recommendations: PropTypes.array.isRequired,
  occasionData: PropTypes.object.isRequired,
  onStartOver: PropTypes.func.isRequired,
  onRefine: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired
};

RecommendationCard.propTypes = {
  recommendation: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  onViewProduct: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
  isSelected: PropTypes.bool.isRequired
};

RefinementModal.propTypes = {
  occasionData: PropTypes.object.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired
};

RecommendationDetails.propTypes = {
  recommendation: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired
};

export default RecommendationResults;