import React, { useState } from 'react';
import PropTypes from 'prop-types';

const OccasionForm = ({ onSubmit, onBack, isLoading }) => {
  const [formData, setFormData] = useState({
    eventType: '',
    season: '',
    timeOfDay: '',
    style: '',
    budget: '',
    size: '',
    preferredColors: [],
    bodyType: '',
    personalStyle: '',
    specificRequirements: ''
  });

  const [errors, setErrors] = useState({});

  const eventTypes = [
    { value: 'wedding', label: 'Wedding', icon: '💒' },
    { value: 'party', label: 'Party', icon: '🎉' },
    { value: 'formal', label: 'Formal Event', icon: '🎩' },
    { value: 'casual', label: 'Casual Outing', icon: '👕' },
    { value: 'business', label: 'Business Meeting', icon: '💼' },
    { value: 'date', label: 'Date Night', icon: '💕' },
    { value: 'vacation', label: 'Vacation', icon: '🏖️' },
    { value: 'graduation', label: 'Graduation', icon: '🎓' },
    { value: 'interview', label: 'Job Interview', icon: '📋' },
    { value: 'festival', label: 'Festival', icon: '🎪' }
  ];

  const seasons = [
    { value: 'spring', label: 'Spring', icon: '🌸' },
    { value: 'summer', label: 'Summer', icon: '☀️' },
    { value: 'fall', label: 'Fall', icon: '🍂' },
    { value: 'winter', label: 'Winter', icon: '❄️' }
  ];

  const timesOfDay = [
    { value: 'morning', label: 'Morning', icon: '🌅' },
    { value: 'afternoon', label: 'Afternoon', icon: '☀️' },
    { value: 'evening', label: 'Evening', icon: '🌆' },
    { value: 'night', label: 'Night', icon: '🌙' }
  ];

  const styles = [
    { value: 'elegant', label: 'Elegant', icon: '✨' },
    { value: 'casual', label: 'Casual', icon: '👕' },
    { value: 'trendy', label: 'Trendy', icon: '🔥' },
    { value: 'classic', label: 'Classic', icon: '👔' },
    { value: 'bohemian', label: 'Bohemian', icon: '🌻' },
    { value: 'minimalist', label: 'Minimalist', icon: '⚪' },
    { value: 'vintage', label: 'Vintage', icon: '📻' },
    { value: 'edgy', label: 'Edgy', icon: '⚡' }
  ];

  const budgetRanges = [
    { value: 'under-50', label: 'Under $50', icon: '💰' },
    { value: '50-100', label: '$50 - $100', icon: '💵' },
    { value: '100-200', label: '$100 - $200', icon: '💸' },
    { value: '200-500', label: '$200 - $500', icon: '💳' },
    { value: 'over-500', label: 'Over $500', icon: '💎' }
  ];

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const colors = [
    { value: 'black', label: 'Black', hex: '#000000' },
    { value: 'white', label: 'White', hex: '#FFFFFF' },
    { value: 'navy', label: 'Navy', hex: '#1E3A8A' },
    { value: 'gray', label: 'Gray', hex: '#6B7280' },
    { value: 'red', label: 'Red', hex: '#EF4444' },
    { value: 'blue', label: 'Blue', hex: '#3B82F6' },
    { value: 'green', label: 'Green', hex: '#10B981' },
    { value: 'yellow', label: 'Yellow', hex: '#F59E0B' },
    { value: 'purple', label: 'Purple', hex: '#7C3AED' },
    { value: 'pink', label: 'Pink', hex: '#EC4899' },
    { value: 'brown', label: 'Brown', hex: '#92400E' },
    { value: 'beige', label: 'Beige', hex: '#D2B48C' }
  ];

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user makes a selection
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleColorToggle = (colorValue) => {
    setFormData(prev => ({
      ...prev,
      preferredColors: prev.preferredColors.includes(colorValue)
        ? prev.preferredColors.filter(c => c !== colorValue)
        : [...prev.preferredColors, colorValue]
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.eventType) {
      newErrors.eventType = 'Please select an event type';
    }
    if (!formData.season) {
      newErrors.season = 'Please select a season';
    }
    if (!formData.timeOfDay) {
      newErrors.timeOfDay = 'Please select time of day';
    }
    if (!formData.style) {
      newErrors.style = 'Please select a style preference';
    }
    if (!formData.budget) {
      newErrors.budget = 'Please select a budget range';
    }
    if (!formData.size) {
      newErrors.size = 'Please select your size';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const renderOptionGrid = (options, selectedValue, field, columns = 2) => (
    <div className={`grid grid-cols-1 md:grid-cols-${columns} gap-3`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => handleChange(field, option.value)}
          className={`p-4 border-2 rounded-lg transition-all duration-200 text-left ${
            selectedValue === option.value
              ? 'border-purple-500 bg-purple-50 text-purple-700'
              : 'border-gray-200 hover:border-purple-300 hover:bg-purple-25'
          }`}
        >
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{option.icon}</span>
            <span className="font-medium">{option.label}</span>
          </div>
        </button>
      ))}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Tell Us About Your Occasion</h2>
          <p className="text-gray-600">
            The more details you provide, the better our AI can recommend the perfect outfit for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Event Type */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              What's the occasion? *
            </label>
            {renderOptionGrid(eventTypes, formData.eventType, 'eventType', 2)}
            {errors.eventType && (
              <p className="mt-2 text-sm text-red-600">{errors.eventType}</p>
            )}
          </div>

          {/* Season */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              What season is it? *
            </label>
            {renderOptionGrid(seasons, formData.season, 'season', 4)}
            {errors.season && (
              <p className="mt-2 text-sm text-red-600">{errors.season}</p>
            )}
          </div>

          {/* Time of Day */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              What time of day? *
            </label>
            {renderOptionGrid(timesOfDay, formData.timeOfDay, 'timeOfDay', 4)}
            {errors.timeOfDay && (
              <p className="mt-2 text-sm text-red-600">{errors.timeOfDay}</p>
            )}
          </div>

          {/* Style Preference */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              What's your style preference? *
            </label>
            {renderOptionGrid(styles, formData.style, 'style', 2)}
            {errors.style && (
              <p className="mt-2 text-sm text-red-600">{errors.style}</p>
            )}
          </div>

          {/* Budget */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              What's your budget? *
            </label>
            {renderOptionGrid(budgetRanges, formData.budget, 'budget', 1)}
            {errors.budget && (
              <p className="mt-2 text-sm text-red-600">{errors.budget}</p>
            )}
          </div>

          {/* Size */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              What's your size? *
            </label>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleChange('size', size)}
                  className={`py-3 px-4 border-2 rounded-lg font-medium transition-all duration-200 ${
                    formData.size === size
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {errors.size && (
              <p className="mt-2 text-sm text-red-600">{errors.size}</p>
            )}
          </div>

          {/* Preferred Colors */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              Preferred colors (optional)
            </label>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
              {colors.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => handleColorToggle(color.value)}
                  className={`p-3 border-2 rounded-lg transition-all duration-200 ${
                    formData.preferredColors.includes(color.value)
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div
                      className={`w-8 h-8 rounded-full border-2 ${
                        color.hex === '#FFFFFF' ? 'border-gray-300' : 'border-gray-200'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="text-xs font-medium">{color.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Specific Requirements */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-4">
              Any specific requirements? (optional)
            </label>
            <textarea
              value={formData.specificRequirements}
              onChange={(e) => handleChange('specificRequirements', e.target.value)}
              placeholder="e.g., need to be comfortable for dancing, prefer modest necklines, looking for something unique..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              rows={4}
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-between pt-6 border-t">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              ← Back
            </button>
            
            <button
              type="submit"
              disabled={isLoading}
              className={`px-8 py-3 rounded-lg font-semibold text-white transition-all duration-200 ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transform hover:scale-105'
              }`}
            >
              {isLoading ? 'Generating Recommendations...' : 'Get My Recommendations ✨'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

OccasionForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired
};

export default OccasionForm;