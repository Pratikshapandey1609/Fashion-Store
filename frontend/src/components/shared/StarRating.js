import React from 'react';
import PropTypes from 'prop-types';

const StarRating = ({
  rating,
  maxRating = 5,
  size = 'md',
  showRating = false,
  interactive = false,
  onRatingChange
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const handleStarClick = (starRating) => {
    if (interactive && onRatingChange) {
      onRatingChange(starRating);
    }
  };

  const renderStar = (index) => {
    const starRating = index + 1;
    const isFilled = starRating <= rating;
    const isPartiallyFilled = starRating > rating && starRating - 1 < rating;
    const fillPercentage = isPartiallyFilled ? ((rating - (starRating - 1)) * 100) : 0;

    return (
      <button
        key={index}
        type="button"
        onClick={() => handleStarClick(starRating)}
        disabled={!interactive}
        className={`
          relative ${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'}
          transition-transform duration-150 focus:outline-none
          ${interactive ? 'focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded' : ''}
        `}
      >
        {/* Background star (empty) */}
        <svg
          className={`${sizeClasses[size]} text-gray-300`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>

        {/* Foreground star (filled) */}
        {(isFilled || isPartiallyFilled) && (
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              width: isPartiallyFilled ? `${fillPercentage}%` : '100%'
            }}
          >
            <svg
              className={`${sizeClasses[size]} text-yellow-400`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="flex items-center space-x-1">
      <div className="flex items-center">
        {Array.from({ length: maxRating }, (_, index) => renderStar(index))}
      </div>
      
      {showRating && (
        <span className="text-sm text-gray-600 ml-2">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

StarRating.propTypes = {
  rating: PropTypes.number.isRequired,
  maxRating: PropTypes.number,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  showRating: PropTypes.bool,
  interactive: PropTypes.bool,
  onRatingChange: PropTypes.func
};

export default StarRating;