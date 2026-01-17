import React from 'react';
import PropTypes from 'prop-types';

const ProductVariants = ({
  sizes,
  colors,
  selectedSize,
  selectedColor,
  onSizeChange,
  onColorChange,
  variants
}) => {
  const getVariantInventory = (size, color) => {
    const variant = variants.find(v => v.size === size && v.color === color);
    return variant?.inventory || variant?.stock || 0;
  };

  const isVariantAvailable = (size, color) => {
    return getVariantInventory(size, color) > 0;
  };

  const getColorHex = (colorName) => {
    const colorMap = {
      'Black': '#000000',
      'White': '#FFFFFF',
      'Navy': '#1E3A8A',
      'Gray': '#6B7280',
      'Grey': '#6B7280',
      'Red': '#EF4444',
      'Blue': '#3B82F6',
      'Green': '#10B981',
      'Yellow': '#F59E0B',
      'Purple': '#7C3AED',
      'Pink': '#EC4899',
      'Brown': '#92400E',
      'Beige': '#D2B48C',
      'Cream': '#F5F5DC'
    };
    return colorMap[colorName] || '#6B7280';
  };

  return (
    <div className="space-y-6">
      {/* Size Selection */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Size</h3>
        <div className="grid grid-cols-4 gap-2">
          {sizes.map((size) => {
            const hasAvailableColors = colors.some(color => 
              isVariantAvailable(size, color)
            );
            const isSelected = selectedSize === size;
            const isDisabled = !hasAvailableColors;

            return (
              <button
                key={size}
                onClick={() => !isDisabled && onSizeChange(size)}
                disabled={isDisabled}
                className={`
                  py-3 px-4 border rounded-lg font-medium transition-all duration-200
                  ${isSelected
                    ? 'border-blue-500 bg-blue-500 text-white'
                    : isDisabled
                      ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'border-gray-300 bg-white text-gray-900 hover:border-blue-500 hover:bg-blue-50'
                  }
                `}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Selection */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Color</h3>
        <div className="flex flex-wrap gap-3">
          {colors.map((color) => {
            const hasAvailableSizes = sizes.some(size => 
              isVariantAvailable(size, color)
            );
            const isSelected = selectedColor === color;
            const isDisabled = !hasAvailableSizes;
            const colorHex = getColorHex(color);

            return (
              <button
                key={color}
                onClick={() => !isDisabled && onColorChange(color)}
                disabled={isDisabled}
                className={`
                  relative flex items-center space-x-3 py-2 px-4 border rounded-lg transition-all duration-200
                  ${isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : isDisabled
                      ? 'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50'
                      : 'border-gray-300 bg-white hover:border-blue-500'
                  }
                `}
              >
                {/* Color Swatch */}
                <div
                  className={`w-6 h-6 rounded-full border-2 ${
                    colorHex === '#FFFFFF' ? 'border-gray-300' : 'border-gray-200'
                  }`}
                  style={{ backgroundColor: colorHex }}
                />
                
                {/* Color Name */}
                <span className={`font-medium ${
                  isDisabled ? 'text-gray-400' : 'text-gray-900'
                }`}>
                  {color}
                </span>

                {/* Selected Indicator */}
                {isSelected && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Variant Availability Info */}
      {selectedSize && selectedColor && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">
                {selectedSize} - {selectedColor}
              </p>
              <p className="text-sm text-gray-600">
                {getVariantInventory(selectedSize, selectedColor)} in stock
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              isVariantAvailable(selectedSize, selectedColor)
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {isVariantAvailable(selectedSize, selectedColor) ? 'In Stock' : 'Out of Stock'}
            </div>
          </div>
        </div>
      )}

      {/* Size Guide Link */}
      <div className="text-center">
        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm underline transition-colors duration-200">
          Size Guide
        </button>
      </div>
    </div>
  );
};

ProductVariants.propTypes = {
  sizes: PropTypes.arrayOf(PropTypes.string).isRequired,
  colors: PropTypes.arrayOf(PropTypes.string).isRequired,
  selectedSize: PropTypes.string.isRequired,
  selectedColor: PropTypes.string.isRequired,
  onSizeChange: PropTypes.func.isRequired,
  onColorChange: PropTypes.func.isRequired,
  variants: PropTypes.arrayOf(
    PropTypes.shape({
      size: PropTypes.string.isRequired,
      color: PropTypes.string.isRequired,
      sku: PropTypes.string,
      inventory: PropTypes.number,
      stock: PropTypes.number,
      price: PropTypes.number
    })
  ).isRequired
};

export default ProductVariants;