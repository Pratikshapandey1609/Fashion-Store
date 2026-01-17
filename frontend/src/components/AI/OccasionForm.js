import React, { useState } from 'react';
import PropTypes from 'prop-types';

const OccasionForm = ({ onSubmit, onCancel }) => {
  const [occasionData, setOccasionData] = useState({
    eventType: '',
    season: '',
    timeOfDay: '',
    style: '',
    budget: '',
    size: '',
    preferredColors: [],
    bodyType: '',
    personalStyle: ''
  });

  const [errors, setErrors] = useState({});

  const eventTypes = [
    { value: 'wedding', label: 'Wedding', icon: '💒' },
    { value: 'party', label: 'Party/Night Out', icon: '🎉' },
    { value: 'work', label: 'Work/Business', icon: '💼' },
    { value: 'casual', label: 'Casual/Everyday', icon: '👕' },
    { value: 'date', label: 'Date Night', icon: '💕' },
    { value: 'formal', label: 'Formal Event', icon: '🎭' },
    { value: 'vacation', label: 'Vacation/Travel', icon: '✈️' },
    { value: 'graduation', label: 'Graduation', icon: '🎓' }
  ];

  const seasons = [
    { value: 'spring', label: 'Spring', icon: '🌸' },
    { value: 'summer', label: 'Summer', icon: '☀️' },
    { value: 'fall', label: 'Fall/Autumn', icon: '🍂' },
    { value: 'winter', label: 'Winter', icon: '❄️' }
  ];

  const timesOfDay = [
    { value: 'morning', label: 'Morning', icon: '🌅' },
    { value: 'afternoon', label: 'Afternoon', icon: '☀️' },
    { value: 'evening', label: 'Evening', icon: '🌆' },
    { value: 'night', label: 'Night', icon: '🌙' }
  ];

  const styles = [
    { value: 'elegant', label: 'Elegant & Sophisticated', icon: '✨' },
    { value: 'casual', label: 'Casual & Comfortable', icon: '😊' },
    { value: 'trendy', label: 'Trendy & Fashion-Forward', icon: '🔥' },
    { value: 'classic', label: 'Classic & Timeless', icon: '👑' },
    { value: 'bohemian', label: 'Bohemian & Free-Spirited', icon: '🌻' },
    { value: 'minimalist', label: 'Minimalist & Clean', icon: '⚪' }
  ];

  const colors = [
    { value: 'black', label: 'Black', hex: '#000000' },
    { value: 'white', label: 'White', hex: '#FFFFFF' },
    { value: 'navy', label: 'Navy', hex: '#1E3A8A' },
    { value: 'red', label: 'Red', hex: '#EF4444' },
    { value: 'pink', label: 'Pink', hex: '#EC4899' },
    { value: 'blue', label: 'Blue', hex: '#3B82F6' },
    { value: 'green', label: 'Green', hex: '#10B981' },
    { value: 'purple', label: 'Purple', hex: '#7C3AED' },
    { value: 'yellow', label: 'Yellow', hex: '#F59E0B' },
    { value: 'brown', label: 'Brown', hex: '#92400E' },
    { value: 'gray', label: 'Gray', hex: '#6B7280' },
    { value: 'beige', label: 'Beige', hex: '#D2B48C' }
  ];

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  const handleChange = (field, value) => {
    setOccasionData(prev => ({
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
    setOccasionData(prev => ({
      ...prev,
      preferredColors: prev.preferredColors.includes(colorValue)
        ? prev.preferredColors.filter(c => c !== colorValue)
        : [...prev.preferredColors, colorValue]
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!occasionData.eventType) {
      newErrors.eventType = 'Please select an event type';
    }
    
    if (!occasionData.budget) {
      newErrors.budget = 'Please enter your budget';
    } else if (isNaN(occasionData.budget) || occasionData.budget <= 0) {
      newErrors.budget = 'Please enter a valid budget amount';
    }
    
    if (!occasionData.size) {
      newErrors.size = 'Please select your size';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(occasionData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Tell me about your occasion
        </h3>
        <p className="text-sm text-gray-600">
          The more details you provide, the better I can personalize your recommendations
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Event Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            What's the occasion? *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {eventTypes.map((event) => (
              <button
                key={event.value}
                type="button"
                onClick={() => handleChange('eventType', event.value)}
                className={`p-3 border rounded-lg text-center transition-all ${
                  occasionData.eventType === event.value
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-300 hover:border-purple-300'
                }`}
              >
                <div className="text-lg mb-1">{event.icon}</div>
                <div className="text-xs font-medium">{event.label}</div>
              </button>
            ))}
          </div>
          {errors.eventType && (
            <p className="mt-1 text-sm text-red-600">{errors.eventType}</p>
          )}
        </div>

        {/* Season & Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Season
            </label>
            <div className="grid grid-cols-2 gap-2">
              {seasons.map((season) => (
                <button
                  key={season.value}
                  type="button"
                  onClick={() => handleChange('season', season.value)}
                  className={`p-2 border rounded-lg text-center transition-all ${
                    occasionData.season === season.value
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-300 hover:border-purple-300'
                  }`}
                >
                  <div className="text-sm mb-1">{season.icon}</div>
                  <div className="text-xs font-medium">{season.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Time of Day
            </label>
            <div className="grid grid-cols-2 gap-2">
              {timesOfDay.map((time) => (
                <button
                  key={time.value}
                  type="button"
                  onClick={() => handleChange('timeOfDay', time.value)}
                  className={`p-2 border rounded-lg text-center transition-all ${
                    occasionData.timeOfDay === time.value
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-300 hover:border-purple-300'
                  }`}
                >
                  <div className="text-sm mb-1">{time.icon}</div>
                  <div className="text-xs font-medium">{time.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Style Preference */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            What's your style vibe?
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {styles.map((style) => (
              <button
                key={style.value}
                type="button"
                onClick={() => handleChange('style', style.value)}
                className={`p-3 border rounded-lg text-left transition-all ${
                  occasionData.style === style.value
                    ? 'border-purple-500 bg-purple-50 text-purple-700'
                    : 'border-gray-300 hover:border-purple-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{style.icon}</span>
                  <span className="text-sm font-medium">{style.label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Size & Budget */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Your Size *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleChange('size', size)}
                  className={`p-2 border rounded-lg text-center transition-all ${
                    occasionData.size === size
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-300 hover:border-purple-300'
                  }`}
                >
                  <div className="text-sm font-medium">{size}</div>
                </button>
              ))}
            </div>
            {errors.size && (
              <p className="mt-1 text-sm text-red-600">{errors.size}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Budget Range *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                value={occasionData.budget}
                onChange={(e) => handleChange('budget', e.target.value)}
                placeholder="100"
                className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  errors.budget ? 'border-red-300' : 'border-gray-300'
                }`}
              />
            </div>
            {errors.budget && (
              <p className="mt-1 text-sm text-red-600">{errors.budget}</p>
            )}
          </div>
        </div>

        {/* Preferred Colors */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Preferred Colors (optional)
          </label>
          <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
            {colors.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => handleColorToggle(color.value)}
                className={`p-2 border rounded-lg text-center transition-all ${
                  occasionData.preferredColors.includes(color.value)
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full mx-auto mb-1 border-2 ${
                    color.hex === '#FFFFFF' ? 'border-gray-300' : 'border-gray-200'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
                <div className="text-xs font-medium">{color.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Personal Style Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Any specific preferences or requirements? (optional)
          </label>
          <textarea
            value={occasionData.personalStyle}
            onChange={(e) => handleChange('personalStyle', e.target.value)}
            placeholder="e.g., I prefer longer sleeves, need something that's comfortable for dancing, want to highlight my waist..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="submit"
            className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            Get My Recommendations ✨
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

OccasionForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired
};

export default OccasionForm;