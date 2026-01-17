// Mock AI Recommendation Service
// In a real implementation, this would connect to an AI/ML service

class AIRecommendationService {
  constructor() {
    // Mock product database
    this.products = [
      {
        id: 'prod-1',
        name: 'Elegant Black Midi Dress',
        price: 89.99,
        category: 'dresses',
        image: '/api/placeholder/300/400',
        colors: ['black', 'navy'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        occasions: ['wedding', 'formal', 'work', 'date'],
        styles: ['elegant', 'classic'],
        seasons: ['spring', 'summer', 'fall', 'winter'],
        timeOfDay: ['Morning','afternoon', 'evening' , 'Night' , 'MidNight'],
        tags: ['elegant', 'versatile', 'comfortable', 'professional'],
        description: 'A timeless midi dress perfect for any formal occasion'
      },
      {
        id: 'prod-2',
        name: 'Flowy Maxi Dress',
        price: 69.99,
        category: 'dresses',
        image: '/api/placeholder/300/400',
        colors: ['white', 'pink', 'blue', 'green'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        occasions: ['casual', 'vacation', 'party'],
        styles: ['bohemian', 'casual'],
        seasons: ['spring', 'summer'],
        timeOfDay: ['morning', 'afternoon'],
        tags: ['comfortable', 'flowy', 'romantic', 'vacation-ready'],
        description: 'Perfect for beach days and casual summer events'
      },
      {
        id: 'prod-3',
        name: 'Classic Blazer Set',
        price: 129.99,
        category: 'sets',
        image: '/api/placeholder/300/400',
        colors: ['black', 'navy', 'gray'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        occasions: ['work', 'formal', 'graduation'],
        styles: ['classic', 'elegant', 'minimalist'],
        seasons: ['spring', 'fall', 'winter'],
        timeOfDay: ['morning', 'afternoon'],
        tags: ['professional', 'timeless', 'quality', 'versatile'],
        description: 'A sophisticated blazer set for the modern professional'
      },
      {
        id: 'prod-4',
        name: 'Sequin Party Dress',
        price: 149.99,
        category: 'dresses',
        image: '/api/placeholder/300/400',
        colors: ['black', 'gold', 'silver', 'red'],
        sizes: ['XS', 'S', 'M', 'L'],
        occasions: ['party', 'formal', 'date'],
        styles: ['trendy', 'elegant'],
        seasons: ['fall', 'winter'],
        timeOfDay: ['evening', 'night'],
        tags: ['glamorous', 'party-ready', 'eye-catching', 'festive'],
        description: 'Make a statement at your next party or special event'
      },
      {
        id: 'prod-5',
        name: 'Casual Cotton Jumpsuit',
        price: 59.99,
        category: 'jumpsuits',
        image: '/api/placeholder/300/400',
        colors: ['white', 'beige', 'green', 'blue'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        occasions: ['casual', 'vacation', 'work'],
        styles: ['casual', 'minimalist'],
        seasons: ['spring', 'summer'],
        timeOfDay: ['morning', 'afternoon'],
        tags: ['comfortable', 'easy-wear', 'versatile', 'cotton'],
        description: 'Effortless style for everyday comfort'
      },
      {
        id: 'prod-6',
        name: 'Silk Wrap Dress',
        price: 199.99,
        category: 'dresses',
        image: '/api/placeholder/300/400',
        colors: ['red', 'navy', 'green', 'purple'],
        sizes: ['XS', 'S', 'M', 'L'],
        occasions: ['date', 'formal', 'party'],
        styles: ['elegant', 'classic'],
        seasons: ['spring', 'summer', 'fall'],
        timeOfDay: ['afternoon', 'evening'],
        tags: ['luxurious', 'flattering', 'silk', 'wrap-style'],
        description: 'Luxurious silk wrap dress that flatters every figure'
      },
      {
        id: 'prod-7',
        name: 'Denim Jacket & Skirt Set',
        price: 79.99,
        category: 'sets',
        image: '/api/placeholder/300/400',
        colors: ['blue', 'black', 'white'],
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        occasions: ['casual', 'college'],
        styles: ['casual', 'trendy'],
        seasons: ['spring', 'fall'],
        timeOfDay: ['morning', 'afternoon'],
        tags: ['denim', 'trendy', 'youthful', 'coordinated'],
        description: 'Perfect coordinated set for casual outings'
      },
      {
        id: 'prod-8',
        name: 'Cocktail Dress',
        price: 119.99,
        category: 'dresses',
        image: '/api/placeholder/300/400',
        colors: ['black', 'red', 'navy', 'pink'],
        sizes: ['XS', 'S', 'M', 'L'],
        occasions: ['party', 'date', 'formal'],
        styles: ['elegant', 'trendy'],
        seasons: ['fall', 'winter', 'spring'],
        timeOfDay: ['evening', 'night'],
        tags: ['cocktail', 'sophisticated', 'party-perfect', 'chic'],
        description: 'Sophisticated cocktail dress for special occasions'
      }
    ];
  }

  async generateRecommendations(occasionData) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // Filter products based on occasion data
      let filteredProducts = this.products.filter(product => {
        return this.matchesOccasionCriteria(product, occasionData);
      });

      // Score and rank products
      const scoredProducts = filteredProducts.map(product => {
        const score = this.calculateMatchScore(product, occasionData);
        return {
          ...product,
          matchScore: score,
          reason: this.generateReason(product, occasionData, score)
        };
      });

      // Sort by score and filter by budget
      const recommendations = scoredProducts
        .filter(product => product.price <= (occasionData.budget || 1000))
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 6); // Return top 6 recommendations

      return recommendations;
    } catch (error) {
      console.error('Error generating recommendations:', error);
      throw new Error('Failed to generate recommendations');
    }
  }

  matchesOccasionCriteria(product, occasionData) {
    // Check if product matches the basic criteria
    const matchesEvent = !occasionData.eventType || product.occasions.includes(occasionData.eventType);
    const matchesStyle = !occasionData.style || product.styles.includes(occasionData.style);
    const matchesSeason = !occasionData.season || product.seasons.includes(occasionData.season);
    const matchesTime = !occasionData.timeOfDay || product.timeOfDay.includes(occasionData.timeOfDay);
    const matchesSize = !occasionData.size || product.sizes.includes(occasionData.size);
    
    // Check color preferences
    const matchesColor = !occasionData.preferredColors || 
      occasionData.preferredColors.length === 0 || 
      occasionData.preferredColors.some(color => product.colors.includes(color));

    return matchesEvent && matchesStyle && matchesSeason && matchesTime && matchesSize && matchesColor;
  }

  calculateMatchScore(product, occasionData) {
    let score = 0;
    let maxScore = 0;

    // Event type match (30 points)
    maxScore += 30;
    if (occasionData.eventType && product.occasions.includes(occasionData.eventType)) {
      score += 30;
    } else if (occasionData.eventType) {
      // Partial match for related occasions
      const relatedOccasions = this.getRelatedOccasions(occasionData.eventType);
      if (product.occasions.some(occ => relatedOccasions.includes(occ))) {
        score += 15;
      }
    }

    // Style match (25 points)
    maxScore += 25;
    if (occasionData.style && product.styles.includes(occasionData.style)) {
      score += 25;
    } else if (occasionData.style) {
      const relatedStyles = this.getRelatedStyles(occasionData.style);
      if (product.styles.some(style => relatedStyles.includes(style))) {
        score += 12;
      }
    }

    // Season match (15 points)
    maxScore += 15;
    if (occasionData.season && product.seasons.includes(occasionData.season)) {
      score += 15;
    }

    // Time of day match (10 points)
    maxScore += 10;
    if (occasionData.timeOfDay && product.timeOfDay.includes(occasionData.timeOfDay)) {
      score += 10;
    }

    // Color preference match (15 points)
    maxScore += 15;
    if (occasionData.preferredColors && occasionData.preferredColors.length > 0) {
      const colorMatches = occasionData.preferredColors.filter(color => 
        product.colors.includes(color)
      ).length;
      score += (colorMatches / occasionData.preferredColors.length) * 15;
    } else {
      score += 15; // No preference means full points
    }

    // Budget efficiency (5 points) - higher score for better value
    maxScore += 5;
    if (occasionData.budget) {
      const budgetRatio = product.price / occasionData.budget;
      if (budgetRatio <= 0.5) score += 5;
      else if (budgetRatio <= 0.7) score += 4;
      else if (budgetRatio <= 0.9) score += 3;
      else score += 1;
    } else {
      score += 3; // Default score if no budget specified
    }

    // Convert to percentage
    return Math.round((score / maxScore) * 100);
  }

  getRelatedOccasions(eventType) {
    const relationMap = {
      'wedding': ['formal', 'party'],
      'party': ['date', 'formal'],
      'work': ['formal', 'graduation'],
      'casual': ['vacation'],
      'date': ['party', 'formal'],
      'formal': ['wedding', 'work', 'graduation'],
      'vacation': ['casual'],
      'graduation': ['formal', 'work']
    };
    return relationMap[eventType] || [];
  }

  getRelatedStyles(style) {
    const relationMap = {
      'elegant': ['classic', 'minimalist'],
      'casual': ['bohemian'],
      'trendy': ['elegant'],
      'classic': ['elegant', 'minimalist'],
      'bohemian': ['casual'],
      'minimalist': ['classic', 'elegant']
    };
    return relationMap[style] || [];
  }

  generateReason(product, occasionData, score) {
    const reasons = [];

    // Event-specific reasons
    if (occasionData.eventType && product.occasions.includes(occasionData.eventType)) {
      const eventReasons = {
        'wedding': 'Perfect for wedding guest attire with elegant sophistication',
        'party': 'Great for making a stylish impression at parties',
        'work': 'Professional and polished for the workplace',
        'casual': 'Comfortable and effortless for everyday wear',
        'date': 'Romantic and flattering for special date nights',
        'formal': 'Sophisticated and appropriate for formal events',
        'vacation': 'Perfect for travel with comfort and style',
        'graduation': 'Celebrates your achievement with classic elegance'
      };
      reasons.push(eventReasons[occasionData.eventType]);
    }

    // Style-specific reasons
    if (occasionData.style && product.styles.includes(occasionData.style)) {
      const styleReasons = {
        'elegant': 'Matches your elegant style preference perfectly',
        'casual': 'Fits your casual and comfortable style',
        'trendy': 'On-trend and fashion-forward as you requested',
        'classic': 'Timeless classic that never goes out of style',
        'bohemian': 'Free-spirited bohemian vibe you love',
        'minimalist': 'Clean, minimalist design that\'s effortlessly chic'
      };
      reasons.push(styleReasons[occasionData.style]);
    }

    // Color match reason
    if (occasionData.preferredColors && occasionData.preferredColors.length > 0) {
      const matchingColors = product.colors.filter(color => 
        occasionData.preferredColors.includes(color)
      );
      if (matchingColors.length > 0) {
        reasons.push(`Available in your preferred ${matchingColors.join(' and ')} color${matchingColors.length > 1 ? 's' : ''}`);
      }
    }

    // Budget reason
    if (occasionData.budget) {
      const budgetRatio = product.price / occasionData.budget;
      if (budgetRatio <= 0.7) {
        reasons.push('Great value within your budget');
      } else if (budgetRatio <= 0.9) {
        reasons.push('Fits comfortably in your budget range');
      }
    }

    // Quality/feature reasons based on tags
    if (product.tags.includes('comfortable')) {
      reasons.push('designed for all-day comfort');
    }
    if (product.tags.includes('versatile')) {
      reasons.push('versatile piece you can style multiple ways');
    }
    if (product.tags.includes('quality')) {
      reasons.push('made with premium quality materials');
    }

    // Combine reasons into a coherent sentence
    if (reasons.length === 0) {
      return 'A stylish choice that matches your preferences';
    } else if (reasons.length === 1) {
      return reasons[0];
    } else {
      const mainReason = reasons[0];
      const additionalReasons = reasons.slice(1);
      return `${mainReason}, plus it's ${additionalReasons.join(' and ')}`;
    }
  }

  async refineRecommendations(originalRecommendations, feedback) {
    // Simulate processing feedback to improve recommendations
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      // Simple feedback processing - in real implementation, this would use ML
      let refinedProducts = [...originalRecommendations];

      if (feedback.likedProducts && feedback.likedProducts.length > 0) {
        // Boost similar products
        const likedFeatures = this.extractFeaturesFromLikedProducts(feedback.likedProducts);
        refinedProducts = this.boostSimilarProducts(refinedProducts, likedFeatures);
      }

      if (feedback.dislikedProducts && feedback.dislikedProducts.length > 0) {
        // Reduce score for similar products
        const dislikedFeatures = this.extractFeaturesFromDislikedProducts(feedback.dislikedProducts);
        refinedProducts = this.penalizeSimilarProducts(refinedProducts, dislikedFeatures);
      }

      if (feedback.priceRange) {
        // Filter by new price range
        refinedProducts = refinedProducts.filter(product => 
          product.price >= feedback.priceRange.min && 
          product.price <= feedback.priceRange.max
        );
      }

      if (feedback.stylePreference) {
        // Boost products matching new style preference
        refinedProducts = refinedProducts.map(product => {
          if (product.styles.includes(feedback.stylePreference)) {
            return {
              ...product,
              matchScore: Math.min(100, product.matchScore + 10),
              reason: `${product.reason} Updated based on your style feedback.`
            };
          }
          return product;
        });
      }

      return refinedProducts
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 6);

    } catch (error) {
      console.error('Error refining recommendations:', error);
      throw new Error('Failed to refine recommendations');
    }
  }

  extractFeaturesFromLikedProducts(likedProducts) {
    // Extract common features from liked products
    const features = {
      colors: [],
      styles: [],
      occasions: [],
      tags: [],
      priceRange: { min: Infinity, max: 0 }
    };

    likedProducts.forEach(product => {
      features.colors.push(...product.colors);
      features.styles.push(...product.styles);
      features.occasions.push(...product.occasions);
      features.tags.push(...product.tags);
      features.priceRange.min = Math.min(features.priceRange.min, product.price);
      features.priceRange.max = Math.max(features.priceRange.max, product.price);
    });

    // Remove duplicates
    features.colors = [...new Set(features.colors)];
    features.styles = [...new Set(features.styles)];
    features.occasions = [...new Set(features.occasions)];
    features.tags = [...new Set(features.tags)];

    return features;
  }

  extractFeaturesFromDislikedProducts(dislikedProducts) {
    // Similar to liked products but for features to avoid
    return this.extractFeaturesFromLikedProducts(dislikedProducts);
  }

  boostSimilarProducts(products, likedFeatures) {
    return products.map(product => {
      let boost = 0;

      // Boost for matching colors
      const colorMatches = product.colors.filter(color => likedFeatures.colors.includes(color)).length;
      boost += colorMatches * 2;

      // Boost for matching styles
      const styleMatches = product.styles.filter(style => likedFeatures.styles.includes(style)).length;
      boost += styleMatches * 3;

      // Boost for matching tags
      const tagMatches = product.tags.filter(tag => likedFeatures.tags.includes(tag)).length;
      boost += tagMatches * 1;

      return {
        ...product,
        matchScore: Math.min(100, product.matchScore + boost),
        reason: boost > 0 ? `${product.reason} Similar to items you liked.` : product.reason
      };
    });
  }

  penalizeSimilarProducts(products, dislikedFeatures) {
    return products.map(product => {
      let penalty = 0;

      // Penalty for matching disliked colors
      const colorMatches = product.colors.filter(color => dislikedFeatures.colors.includes(color)).length;
      penalty += colorMatches * 3;

      // Penalty for matching disliked styles
      const styleMatches = product.styles.filter(style => dislikedFeatures.styles.includes(style)).length;
      penalty += styleMatches * 5;

      return {
        ...product,
        matchScore: Math.max(0, product.matchScore - penalty)
      };
    });
  }
}

// Create and export singleton instance
const aiRecommendationServiceInstance = new AIRecommendationService();
export default aiRecommendationServiceInstance;