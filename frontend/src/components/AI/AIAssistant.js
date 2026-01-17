import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import OccasionForm from './OccasionForm';
import RecommendationCard from './RecommendationCard';
import ChatMessage from './ChatMessage';
import aiRecommendationService from '../../services/aiRecommendationService';

const AIAssistant = () => {
  const { isAuthenticated } = useAuth();
  const [conversation, setConversation] = useState([
    {
      id: 1,
      type: 'assistant',
      message: "Hi! I'm your AI Style Assistant. I can help you find the perfect outfit for any occasion. What event are you shopping for?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [showOccasionForm, setShowOccasionForm] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const addMessage = (type, message, data = null) => {
    const newMessage = {
      id: Date.now(),
      type,
      message,
      data,
      timestamp: new Date().toISOString()
    };
    setConversation(prev => [...prev, newMessage]);
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isProcessing) return;

    const message = userInput.trim();
    setUserInput('');
    
    // Add user message
    addMessage('user', message);
    
    setIsProcessing(true);

    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Simple keyword-based responses for demo
      const response = generateAIResponse(message);
      
      if (response.showForm) {
        setShowOccasionForm(true);
      }
      
      addMessage('assistant', response.message, response.data);
      
    } catch (error) {
      addMessage('assistant', "I'm sorry, I'm having trouble processing your request right now. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const generateAIResponse = (message) => {
    const lowerMessage = message.toLowerCase();
    
    // Occasion-related keywords
    if (lowerMessage.includes('wedding') || lowerMessage.includes('bride') || lowerMessage.includes('formal')) {
      return {
        message: "Perfect! I'd love to help you find something elegant for a wedding. Let me gather some details to give you the best recommendations.",
        showForm: true
      };
    }
    
    if (lowerMessage.includes('party') || lowerMessage.includes('night out') || lowerMessage.includes('club')) {
      return {
        message: "Great choice! Party outfits are so fun to put together. I'll help you find something that makes you feel confident and stylish.",
        showForm: true
      };
    }
    
    if (lowerMessage.includes('work') || lowerMessage.includes('office') || lowerMessage.includes('business') || lowerMessage.includes('professional')) {
      return {
        message: "Professional attire is all about looking polished and confident. Let me help you find the perfect business look.",
        showForm: true
      };
    }
    
    if (lowerMessage.includes('casual') || lowerMessage.includes('everyday') || lowerMessage.includes('comfortable')) {
      return {
        message: "Casual doesn't have to mean boring! I'll help you find comfortable pieces that still look put-together.",
        showForm: true
      };
    }
    
    if (lowerMessage.includes('date') || lowerMessage.includes('romantic') || lowerMessage.includes('dinner')) {
      return {
        message: "How exciting! Date night outfits should make you feel amazing. Let me help you find something perfect.",
        showForm: true
      };
    }
    
    // Size or fit related
    if (lowerMessage.includes('size') || lowerMessage.includes('fit') || lowerMessage.includes('measurements')) {
      return {
        message: "I can definitely help with sizing! Our size guide includes detailed measurements, and I can recommend styles that work well for different body types. What specific concerns do you have about fit?"
      };
    }
    
    // Color related
    if (lowerMessage.includes('color') || lowerMessage.includes('colour')) {
      return {
        message: "Color is so important for creating the right look! I can suggest colors that work well for different occasions and skin tones. What colors do you usually gravitate toward?"
      };
    }
    
    // Budget related
    if (lowerMessage.includes('budget') || lowerMessage.includes('price') || lowerMessage.includes('affordable') || lowerMessage.includes('cheap')) {
      return {
        message: "I understand budget is important! I can help you find stylish options at different price points. What's your budget range for this shopping trip?"
      };
    }
    
    // General help
    if (lowerMessage.includes('help') || lowerMessage.includes('start') || lowerMessage.includes('begin')) {
      return {
        message: "I'm here to help you find the perfect outfit! You can tell me about a specific event you're shopping for, or I can ask you some questions to understand your style preferences. What would you prefer?"
      };
    }
    
    // Default response
    return {
      message: "That's interesting! To give you the best style recommendations, could you tell me more about the occasion you're shopping for? For example, is it for work, a special event, or everyday wear?"
    };
  };

  const handleOccasionSubmit = async (occasionData) => {
    setIsProcessing(true);
    setShowOccasionForm(false);
    
    addMessage('user', `I'm looking for: ${occasionData.eventType} outfit, ${occasionData.style} style, budget: $${occasionData.budget}`, occasionData);
    
    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const recommendations = await generateRecommendations(occasionData);
      setRecommendations(recommendations);
      
      addMessage('assistant', `Perfect! Based on your preferences, I've found ${recommendations.length} great options for you. Here are my top recommendations:`, { recommendations });
      
    } catch (error) {
      addMessage('assistant', "I'm sorry, I had trouble generating recommendations. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const generateRecommendations = async (occasionData) => {
    try {
      return await aiRecommendationService.generateRecommendations(occasionData);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      // Fallback to simple mock data
      return [
        {
          id: 'fallback-1',
          name: 'Elegant Dress',
          price: 89.99,
          image: '/api/placeholder/300/400',
          reason: 'A versatile choice for your occasion',
          matchScore: 85,
          tags: ['elegant', 'versatile']
        }
      ];
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const startNewConversation = () => {
    setConversation([
      {
        id: 1,
        type: 'assistant',
        message: "Hi! I'm your AI Style Assistant. I can help you find the perfect outfit for any occasion. What event are you shopping for?",
        timestamp: new Date().toISOString()
      }
    ]);
    setRecommendations([]);
    setShowOccasionForm(false);
    setFeedbackMode(false);
  };

  const handleRefineRecommendations = async () => {
    setFeedbackMode(true);
    addMessage('assistant', "I'd love to improve these recommendations! Could you tell me what you like or don't like about these options? For example, do you prefer a different style, color, or price range?");
  };

  const handleFeedbackSubmit = async (feedbackText) => {
    setIsProcessing(true);
    addMessage('user', feedbackText);
    
    try {
      // Simple feedback processing - in a real app, this would be more sophisticated
      const feedback = parseFeedback(feedbackText);
      const refinedRecommendations = await aiRecommendationService.refineRecommendations(recommendations, feedback);
      
      setRecommendations(refinedRecommendations);
      addMessage('assistant', `Great feedback! I've updated your recommendations based on your preferences. Here are some better options:`);
      setFeedbackMode(false);
      
    } catch (error) {
      addMessage('assistant', "I had trouble processing your feedback, but I'm always learning! Feel free to try describing your preferences differently.");
      setFeedbackMode(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const parseFeedback = (feedbackText) => {
    const feedback = {};
    const lowerText = feedbackText.toLowerCase();
    
    // Parse style preferences
    if (lowerText.includes('more casual') || lowerText.includes('less formal')) {
      feedback.stylePreference = 'casual';
    } else if (lowerText.includes('more formal') || lowerText.includes('more elegant')) {
      feedback.stylePreference = 'elegant';
    } else if (lowerText.includes('more trendy') || lowerText.includes('more fashionable')) {
      feedback.stylePreference = 'trendy';
    }
    
    // Parse price feedback
    if (lowerText.includes('cheaper') || lowerText.includes('less expensive') || lowerText.includes('lower price')) {
      feedback.priceRange = { min: 0, max: Math.min(...recommendations.map(r => r.price)) - 10 };
    } else if (lowerText.includes('higher quality') || lowerText.includes('more expensive')) {
      feedback.priceRange = { min: Math.max(...recommendations.map(r => r.price)) + 10, max: 1000 };
    }
    
    return feedback;
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Style Assistant</h2>
            <p className="text-gray-600">
              Get personalized outfit recommendations powered by AI
            </p>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Please sign in to access your personal AI style assistant
            </p>
            <div className="flex flex-col space-y-2">
              <a
                href="/login"
                className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors"
              >
                Sign In
              </a>
              <a
                href="/signup"
                className="text-purple-600 hover:text-purple-800 text-sm"
              >
                Don't have an account? Sign up
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AI Style Assistant</h1>
                <p className="text-sm text-gray-600">Powered by AI • Personal Stylist</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={startNewConversation}
                className="text-gray-600 hover:text-gray-900 text-sm"
              >
                New Chat
              </button>
              <a
                href="/"
                className="text-purple-600 hover:text-purple-800 text-sm"
              >
                Back to Store
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Chat Area */}
          <div className="h-96 overflow-y-auto p-6 space-y-4">
            {conversation.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                recommendations={message.data?.recommendations}
              />
            ))}
            
            {isProcessing && (
              <div className="flex items-center space-x-2 text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                <span className="text-sm">AI is thinking...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Occasion Form */}
          {showOccasionForm && (
            <div className="border-t bg-gray-50 p-6">
              <OccasionForm
                onSubmit={handleOccasionSubmit}
                onCancel={() => {
                  setShowOccasionForm(false);
                  addMessage('assistant', "No problem! Feel free to tell me about your occasion in your own words, or ask me anything else about fashion and styling.");
                }}
              />
            </div>
          )}

          {/* Input Area */}
          {!showOccasionForm && (
            <div className="border-t p-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={feedbackMode ? 
                    "Tell me what you'd like to change about these recommendations..." :
                    "Ask me about fashion, occasions, or describe what you're looking for..."
                  }
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  disabled={isProcessing}
                />
                <button
                  onClick={feedbackMode ? () => handleFeedbackSubmit(userInput) : handleSendMessage}
                  disabled={!userInput.trim() || isProcessing}
                  className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  {feedbackMode ? 'Refine' : 'Send'}
                </button>
              </div>
              
              {/* Quick Actions */}
              {!feedbackMode && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => setUserInput("I need something for a wedding")}
                    className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-colors"
                  >
                    Wedding Guest
                  </button>
                  <button
                    onClick={() => setUserInput("Looking for work outfits")}
                    className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-colors"
                  >
                    Work Attire
                  </button>
                  <button
                    onClick={() => setUserInput("Need a party outfit")}
                    className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-colors"
                  >
                    Party Look
                  </button>
                  <button
                    onClick={() => setUserInput("Casual everyday style")}
                    className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-full hover:bg-purple-200 transition-colors"
                  >
                    Casual Style
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Recommendations Section */}
        {recommendations.length > 0 && (
          <div className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Your Personalized Recommendations</h3>
              <button
                onClick={handleRefineRecommendations}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium"
              >
                Refine Results ✨
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendations.map((product) => (
                <RecommendationCard
                  key={product.id}
                  product={product}
                  onAddToCart={() => {
                    addMessage('assistant', `Great choice! I've added the ${product.name} to your cart. Would you like to see more similar items or explore other styles?`);
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistant;