import React from 'react';
import PropTypes from 'prop-types';
import { OccasionType } from '../../types';

const OccasionTags = ({ occasions }) => {
  const getOccasionStyles = (occasionSlug) => {
    const styleMap = {
      [OccasionType.WEDDING]: {
        bg: 'bg-yellow-50',
        text: 'text-yellow-800',
        border: 'border-yellow-200'
      },
      [OccasionType.PARTY]: {
        bg: 'bg-purple-50',
        text: 'text-purple-800',
        border: 'border-purple-200'
      },
      [OccasionType.FORMAL]: {
        bg: 'bg-blue-50',
        text: 'text-blue-800',
        border: 'border-blue-200'
      },
      [OccasionType.CASUAL]: {
        bg: 'bg-green-50',
        text: 'text-green-800',
        border: 'border-green-200'
      },
      [OccasionType.COLLEGE]: {
        bg: 'bg-orange-50',
        text: 'text-orange-800',
        border: 'border-orange-200'
      },
      [OccasionType.SCHOOL]: {
        bg: 'bg-indigo-50',
        text: 'text-indigo-800',
        border: 'border-indigo-200'
      },
      [OccasionType.BUSINESS]: {
        bg: 'bg-gray-50',
        text: 'text-gray-800',
        border: 'border-gray-200'
      },
      [OccasionType.DATE_NIGHT]: {
        bg: 'bg-pink-50',
        text: 'text-pink-800',
        border: 'border-pink-200'
      },
      [OccasionType.VACATION]: {
        bg: 'bg-cyan-50',
        text: 'text-cyan-800',
        border: 'border-cyan-200'
      },
      [OccasionType.SPORTS]: {
        bg: 'bg-red-50',
        text: 'text-red-800',
        border: 'border-red-200'
      },
      [OccasionType.FESTIVAL]: {
        bg: 'bg-amber-50',
        text: 'text-amber-800',
        border: 'border-amber-200'
      },
      [OccasionType.GRADUATION]: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-800',
        border: 'border-emerald-200'
      }
    };

    return styleMap[occasionSlug] || {
      bg: 'bg-gray-50',
      text: 'text-gray-800',
      border: 'border-gray-200'
    };
  };

  const getOccasionIcon = (occasionSlug) => {
    const iconMap = {
      [OccasionType.WEDDING]: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
        </svg>
      ),
      [OccasionType.PARTY]: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
        </svg>
      ),
      [OccasionType.FORMAL]: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
          <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
        </svg>
      ),
      [OccasionType.CASUAL]: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-.464 5.535a1 1 0 10-1.415-1.414 3 3 0 01-4.242 0 1 1 0 00-1.415 1.414 5 5 0 007.072 0z" clipRule="evenodd" />
        </svg>
      ),
      [OccasionType.COLLEGE]: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
        </svg>
      ),
      [OccasionType.SCHOOL]: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H6zm1 2a1 1 0 000 2h6a1 1 0 100-2H7zm6 7a1 1 0 011 1v3a1 1 0 11-2 0v-3a1 1 0 011-1zm-3 3a1 1 0 100 2h.01a1 1 0 100-2H10zm-4 1a1 1 0 011-1h.01a1 1 0 110 2H7a1 1 0 01-1-1zm1-4a1 1 0 100 2h.01a1 1 0 100-2H7zm2 0a1 1 0 100 2h.01a1 1 0 100-2H9zm2 0a1 1 0 100 2h.01a1 1 0 100-2H11z" clipRule="evenodd" />
        </svg>
      )
    };

    return iconMap[occasionSlug] || (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
    );
  };

  if (!occasions || occasions.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Perfect for:</h3>
      <div className="flex flex-wrap gap-2">
        {occasions.map((occasion, index) => {
          const styles = getOccasionStyles(occasion.slug);
          const icon = getOccasionIcon(occasion.slug);
          
          return (
            <span
              key={index}
              className={`
                inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-sm font-medium border
                ${styles.bg} ${styles.text} ${styles.border}
                transition-all duration-200 hover:shadow-sm
              `}
            >
              {icon}
              <span>{occasion.name}</span>
            </span>
          );
        })}
      </div>
      
      {/* Occasion Descriptions */}
      {occasions.some(o => o.description) && (
        <div className="mt-3 space-y-1">
          {occasions
            .filter(o => o.description)
            .map((occasion, index) => (
              <p key={index} className="text-xs text-gray-600">
                <span className="font-medium">{occasion.name}:</span> {occasion.description}
              </p>
            ))}
        </div>
      )}
    </div>
  );
};

OccasionTags.propTypes = {
  occasions: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      slug: PropTypes.string.isRequired,
      description: PropTypes.string
    })
  ).isRequired
};

export default OccasionTags;