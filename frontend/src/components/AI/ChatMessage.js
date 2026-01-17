import React from 'react';
import PropTypes from 'prop-types';

const ChatMessage = ({ message, recommendations }) => {
  const isAssistant = message.type === 'assistant';
  
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
      <div className={`max-w-xs lg:max-w-md ${isAssistant ? 'order-2' : 'order-1'}`}>
        {/* Avatar */}
        {isAssistant && (
          <div className="flex items-center space-x-2 mb-1">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <span className="text-xs font-medium text-gray-600">AI Assistant</span>
          </div>
        )}
        
        {/* Message Bubble */}
        <div
          className={`px-4 py-3 rounded-2xl ${
            isAssistant
              ? 'bg-gray-100 text-gray-900'
              : 'bg-purple-600 text-white'
          }`}
        >
          <p className="text-sm leading-relaxed">{message.message}</p>
          
          {/* Show occasion data if present */}
          {message.data && !recommendations && (
            <div className="mt-2 pt-2 border-t border-gray-200 text-xs">
              <div className="space-y-1">
                {message.data.eventType && (
                  <div>Event: <span className="font-medium">{message.data.eventType}</span></div>
                )}
                {message.data.style && (
                  <div>Style: <span className="font-medium">{message.data.style}</span></div>
                )}
                {message.data.budget && (
                  <div>Budget: <span className="font-medium">${message.data.budget}</span></div>
                )}
                {message.data.preferredColors && message.data.preferredColors.length > 0 && (
                  <div>Colors: <span className="font-medium">{message.data.preferredColors.join(', ')}</span></div>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* Timestamp */}
        <div className={`text-xs text-gray-500 mt-1 ${isAssistant ? 'text-left' : 'text-right'}`}>
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
};

ChatMessage.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.number.isRequired,
    type: PropTypes.oneOf(['user', 'assistant']).isRequired,
    message: PropTypes.string.isRequired,
    timestamp: PropTypes.string.isRequired,
    data: PropTypes.object
  }).isRequired,
  recommendations: PropTypes.array
};

export default ChatMessage;