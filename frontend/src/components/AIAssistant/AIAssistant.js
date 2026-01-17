import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import OccasionForm from './OccasionForm';
import RecommendationResults from './RecommendationResults';
import { generateRecommendations } from '../../services/aiService';

const AIAssistant = () => {
  const [currentStep, setCurrentStep] = useState('welcome'); // welcome, form, results
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [occasionData, setOccasionData] = useState(null);

  const handleStartAssistant = () => {
    setCurrentStep('form');
  };

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    setOccasionData(formData);
    
    try {
      // Generate AI recommendations based on form data
      const suggestions = await generateRecommendations(formData);
      setRecommendations(suggestions);
      setCurrentStep('results');
    } catch (error) {
      console.error('Error generating recommendations:', error);
      // Fallback to default recommendations
      const fallbackSuggestions = await generateRecommendations(formData, true);
      setRecommendations(fallbackSuggestions);
      setCurrentStep('results');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartOver = () => {
    setCurrentStep('welcome');
    setRecommendations([]);
    setOccasionData(null);
  };

  const handleRefineResults = async (refinementData) => {
    setIsLoading(true);
    
    try {
      const refinedSuggestions = await generateRecommendations({
        ...occasionData,
        ...refinementData,
        isRefinement: true
      });
      setRecommendations(refinedSuggestions);
    } catch (error) {
      console.error('Error refining recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-xl font-bold text-gray-900">
                Fashion Store
              </Link>
              <span className="ml-2 text-gray-400">|</span>
              <span className="ml-2 text-purple-600 font-semibold">AI Style Assistant</span>
            </div>
            <Link
              to="/"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              ← Back to Store
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentStep === 'welcome' && (
          <WelcomeScreen onStart={handleStartAssistant} />
        )}

        {currentStep === 'form' && (
          <OccasionForm 
            onSubmit={handleFormSubmit}
            onBack={() => setCurrentStep('welcome')}
            isLoading={isLoading}
          />
        )}

        {currentStep === 'results' && (
          <RecommendationResults
            recommendations={recommendations}
            occasionData={occasionData}
            onStartOver={handleStartOver}
            onRefine={handleRefineResults}
            isLoading={isLoading}
          />
        )}
      </main>
    </div>
  );
};

const WelcomeScreen = ({ onStart }) => {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI Style Assistant
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Get personalized outfit recommendations powered by artificial intelligence. 
          Tell us about your occasion, and we'll suggest the perfect look for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Tell Us Your Occasion</h3>
          <p className="text-gray-600 text-sm">
            Describe your event, style preferences, and any specific requirements
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Analysis</h3>
          <p className="text-gray-600 text-sm">
            Our AI analyzes your preferences and matches them with our product catalog
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Perfect Recommendations</h3>
          <p className="text-gray-600 text-sm">
            Get curated outfit suggestions with explanations for each recommendation
          </p>
        </div>
      </div>

      <button
        onClick={onStart}
        className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
      >
        Start Style Assistant
      </button>

      <div className="mt-8 text-sm text-gray-500">
        <p>✨ Powered by advanced AI • 🎯 Personalized recommendations • 🛍️ Curated from our catalog</p>
      </div>
    </div>
  );
};

export default AIAssistant;