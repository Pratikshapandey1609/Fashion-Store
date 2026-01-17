// AI Service for generating outfit recommendations
// Fetches real products from backend and generates AI-powered recommendations

import { getAllProducts } from './productService';

const stylingTips = {
  elegant: [
    'Pair with classic heels and minimal jewelry',
    'Add a structured handbag for sophistication',
    'Keep makeup polished and hair styled'
  ],
  casual: [
    'Layer with a denim jacket or cardigan',
    'Comfortable sneakers or flats work great',
    'Add a crossbody bag for practicality'
  ],
  bohemian: [
    'Accessorize with layered jewelry and scarves',
    'Pair with strappy sandals or ankle boots',
    'Add a fringe bag or woven tote'
  ],
  vintage: [
    'Complete with retro accessories and shoes',
    'Try victory rolls or finger waves for hair',
    'Bold red lipstick adds authentic flair'
  ],
  minimalist: [
    'Keep accessories simple and geometric',
    'Choose neutral colors and clean lines',
    'Focus on quality over quantity'
  ],
  trendy: [
    'Mix with current fashion accessories',
    'Experiment with bold colors or patterns',
    'Stay updated with seasonal trends'
  ]
};

// Enhanced occasion mapping for better recommendations
const occasionCategoryMapping = {
  'casual meeting': {
    primary: ['shirts', 'jackets', 'dresses', 'pants'],
    secondary: ['special occasion'],
    occasions: ['business', 'casual', 'formal'],
    styles: ['professional', 'smart-casual', 'polished']
  },
  'business meeting': {
    primary: ['shirts', 'jackets', 'dresses', 'pants'],
    secondary: ['special occasion'],
    occasions: ['business', 'formal', 'interview'],
    styles: ['professional', 'formal', 'conservative']
  },
  'wedding': {
    primary: ['dresses', 'jackets', 'shirts'],
    secondary: ['pants'],
    occasions: ['wedding', 'formal', 'party'],
    styles: ['elegant', 'formal', 'festive']
  },
  'party': {
    primary: ['dresses', 'jackets', 'shirts'],
    secondary: ['pants'],
    occasions: ['party', 'casual', 'trendy'],
    styles: ['trendy', 'fun', 'stylish']
  },
  'formal event': {
    primary: ['dresses', 'jackets', 'shirts'],
    secondary: ['pants', 'special occasion'],
    occasions: ['formal', 'business', 'wedding'],
    styles: ['elegant', 'sophisticated', 'classic']
  },
  'casual': {
    primary: ['shirts', 'pants', 'dresses', 'jackets'],
    secondary: [],
    occasions: ['casual', 'everyday'],
    styles: ['relaxed', 'comfortable', 'effortless']
  },
  'graduation': {
    primary: ['special occasion', 'dresses', 'shirts', 'jackets'],
    secondary: ['pants'],
    occasions: ['graduation', 'formal', 'celebration'],
    styles: ['celebratory', 'formal', 'memorable']
  }
};

const generateMatchScore = (product, occasionData) => {
  let score = 0;
  let maxScore = 0;

  const eventType = occasionData.eventType.toLowerCase();
  const category = (product.category || '').toLowerCase();
  const productOccasions = (product.occasions || []).map(o => 
    typeof o === 'string' ? o.toLowerCase() : o.name?.toLowerCase() || ''
  );

  // Get occasion mapping
  const mapping = occasionCategoryMapping[eventType] || occasionCategoryMapping['casual'];

  // Enhanced occasion match (35 points)
  maxScore += 35;
  
  // Direct occasion match
  if (productOccasions.some(occ => mapping.occasions.includes(occ))) {
    score += 35;
  }
  // Category-based occasion inference
  else if (mapping.primary.some(cat => category.includes(cat))) {
    score += 25;
  }
  // Secondary category match
  else if (mapping.secondary.some(cat => category.includes(cat))) {
    score += 15;
  }
  // Fallback for versatile items
  else if (category.includes('shirt') || category.includes('dress')) {
    score += 10;
  }

  // Enhanced category versatility (30 points)
  maxScore += 30;
  
  // Smart category scoring based on occasion
  if (eventType.includes('meeting') || eventType.includes('business')) {
    if (category.includes('shirt') || category.includes('jacket')) {
      score += 30;
    } else if (category.includes('dress') && !category.includes('casual')) {
      score += 25;
    } else if (category.includes('pants')) {
      score += 20;
    }
  } else if (eventType.includes('party') || eventType.includes('wedding')) {
    if (category.includes('dress') || category.includes('gown')) {
      score += 30;
    } else if (category.includes('jacket') || category.includes('shirt')) {
      score += 20;
    }
  } else if (eventType.includes('casual')) {
    if (category.includes('shirt') || category.includes('pants')) {
      score += 30;
    } else if (category.includes('dress')) {
      score += 25;
    } else if (category.includes('jacket')) {
      score += 15;
    }
  } else {
    // Default scoring for other occasions
    if (category.includes('dress') || category.includes('shirt')) {
      score += 25;
    } else if (category.includes('jacket') || category.includes('pants')) {
      score += 20;
    }
  }

  // Price appropriateness (20 points)
  maxScore += 20;
  const price = product.price || 0;
  if (price > 0) {
    if (eventType.includes('formal') || eventType.includes('wedding')) {
      // Higher prices acceptable for formal events
      if (price >= 150) score += 20;
      else if (price >= 100) score += 18;
      else if (price >= 50) score += 15;
      else score += 10;
    } else if (eventType.includes('casual')) {
      // Lower prices preferred for casual events
      if (price <= 100) score += 20;
      else if (price <= 200) score += 15;
      else score += 10;
    } else {
      // Balanced pricing for other events
      if (price >= 50 && price <= 200) score += 20;
      else if (price < 50) score += 15;
      else score += 12;
    }
  }

  // Size availability (10 points)
  maxScore += 10;
  const variants = product.variants || [];
  const hasSize = variants.some(v => 
    v.size?.toUpperCase() === occasionData.size?.toUpperCase()
  );
  if (hasSize) {
    score += 10;
  } else if (variants.length > 0) {
    score += 5;
  }

  // Stock availability (5 points)
  maxScore += 5;
  const hasStock = variants.some(v => (v.stock || v.inventory || 0) > 0);
  if (hasStock) {
    score += 5;
  }

  return Math.round((score / maxScore) * 100);
};

const generateRecommendationReason = (product, occasionData, matchScore) => {
  const reasons = [];
  const eventType = occasionData.eventType.toLowerCase();
  const category = (product.category || '').toLowerCase();
  const productOccasions = (product.occasions || []).map(o => 
    typeof o === 'string' ? o : o.name || ''
  );

  // Smart reasoning based on occasion and category
  if (eventType.includes('meeting') || eventType.includes('business')) {
    if (category.includes('shirt')) {
      reasons.push('Professional shirt perfect for business settings');
    } else if (category.includes('jacket')) {
      reasons.push('Sophisticated blazer adds authority to your look');
    } else if (category.includes('dress')) {
      reasons.push('Elegant dress suitable for professional meetings');
    } else if (category.includes('pants')) {
      reasons.push('Smart trousers for a polished business appearance');
    }
  } else if (eventType.includes('wedding')) {
    if (category.includes('dress') || category.includes('gown')) {
      reasons.push('Elegant attire perfect for wedding celebrations');
    } else if (category.includes('jacket')) {
      reasons.push('Sophisticated jacket for formal wedding events');
    } else if (category.includes('shirt')) {
      reasons.push('Refined shirt suitable for wedding occasions');
    }
  } else if (eventType.includes('party')) {
    if (category.includes('dress')) {
      reasons.push('Stylish dress perfect for party occasions');
    } else if (category.includes('jacket')) {
      reasons.push('Trendy jacket to make a statement at parties');
    } else if (category.includes('shirt')) {
      reasons.push('Fashionable shirt for a party-ready look');
    }
  } else if (eventType.includes('casual')) {
    if (category.includes('shirt')) {
      reasons.push('Comfortable shirt for relaxed casual wear');
    } else if (category.includes('pants')) {
      reasons.push('Versatile pants perfect for casual occasions');
    } else if (category.includes('dress')) {
      reasons.push('Easy-going dress for casual comfort');
    }
  } else if (eventType.includes('graduation')) {
    if (category.includes('special occasion')) {
      reasons.push('Traditional graduation attire for your special day');
    } else if (category.includes('dress')) {
      reasons.push('Celebratory dress perfect for graduation ceremonies');
    } else if (category.includes('shirt')) {
      reasons.push('Formal shirt suitable for graduation events');
    }
  }

  // Add occasion-specific reasons
  if (productOccasions.some(occ => occ.toLowerCase().includes(eventType))) {
    reasons.push(`Specifically designed for ${eventType} events`);
  }

  // Add size and stock information
  const variants = product.variants || [];
  const hasSize = variants.some(v => 
    v.size?.toUpperCase() === occasionData.size?.toUpperCase()
  );
  if (hasSize) {
    reasons.push(`Available in your size (${occasionData.size})`);
  }

  const hasStock = variants.some(v => (v.stock || v.inventory || 0) > 0);
  if (hasStock) {
    reasons.push('In stock and ready to ship');
  }

  // Add value proposition
  if (product.price < 100) {
    reasons.push('Great value for money');
  } else if (product.price > 200) {
    reasons.push('Premium quality investment piece');
  }

  return reasons.slice(0, 3).join(', ') || 'Recommended based on your preferences';
};

const generateDetailedReason = (product, occasionData) => {
  const eventType = occasionData.eventType.toLowerCase();
  const productName = product.name || 'item';
  const category = product.category || 'piece';
  
  const detailedReasons = {
    'casual meeting': `This ${productName.toLowerCase()} is ideal for casual meetings because it strikes the perfect balance between professional and approachable. The ${category.toLowerCase()} offers a polished look that's not overly formal, helping you appear competent while remaining relatable and comfortable during discussions.`,
    
    'business meeting': `For business meetings, this ${productName.toLowerCase()} projects confidence and professionalism. The ${category.toLowerCase()} design conveys authority and attention to detail, essential for making a strong impression in corporate environments while maintaining comfort throughout long meetings.`,
    
    'wedding': `This ${productName.toLowerCase()} is perfect for wedding celebrations because it offers elegance without competing with the bridal party. The ${category.toLowerCase()} design ensures you'll look sophisticated and festive while respecting wedding etiquette and dress codes.`,
    
    'party': `For party occasions, this ${productName.toLowerCase()} combines style with comfort for socializing. The ${category.toLowerCase()} design helps you stand out in a crowd while remaining comfortable for dancing, mingling, and enjoying the celebration throughout the evening.`,
    
    'formal event': `This ${productName.toLowerCase()} exemplifies formal wear excellence. The ${category.toLowerCase()} design elements create a distinguished, elegant appearance that's perfect for galas, award ceremonies, and other prestigious events where making a refined impression is crucial.`,
    
    'casual': `For casual occasions, this ${productName.toLowerCase()} offers effortless style and all-day comfort. The ${category.toLowerCase()} design makes it easy to look put-together without being overdressed, perfect for relaxed social gatherings, shopping, or weekend activities.`,
    
    'graduation': `This ${productName.toLowerCase()} is perfect for graduation ceremonies, combining celebration-worthy style with the formality the occasion deserves. The ${category.toLowerCase()} design ensures you'll look distinguished in photos while being comfortable during the lengthy ceremony and celebrations that follow.`
  };

  // Fallback for unmapped occasions
  const fallbackReason = `This ${productName.toLowerCase()} is an excellent choice for your ${eventType} occasion. The ${category.toLowerCase()} design offers the right combination of style, comfort, and appropriateness for the event, ensuring you'll feel confident and look great.`;

  return detailedReasons[eventType] || fallbackReason;
};

export const generateRecommendations = async (occasionData, useFallback = false) => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  try {
    // Fetch real products from backend
    const result = await getAllProducts({ limit: 50 });
    let products = result.products || [];

    if (products.length === 0) {
      throw new Error('No products available');
    }

    // Transform backend products to include necessary fields
    products = products.map(product => ({
      ...product,
      id: product._id,
      image: product.images && product.images[0] ? product.images[0] : '/api/placeholder/400/600',
      originalPrice: product.compareAtPrice,
      discount: product.compareAtPrice ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100) : 0
    }));

    // Filter products based on occasion data
    let filteredProducts = products.filter(product => {
      // Check if product has the requested size
      const variants = product.variants || [];
      const hasSize = variants.some(v => 
        v.size?.toUpperCase() === occasionData.size?.toUpperCase()
      );
      
      // Check if product has stock
      const hasStock = variants.some(v => (v.stock || v.inventory || 0) > 0);
      
      return hasSize && hasStock;
    });

    // If no products match size/stock, use all products
    if (filteredProducts.length === 0 || useFallback) {
      filteredProducts = products;
    }

    // Generate recommendations with scores
    const recommendations = filteredProducts.map(product => {
      const matchScore = generateMatchScore(product, occasionData);
      const reason = generateRecommendationReason(product, occasionData, matchScore);
      const detailedReason = generateDetailedReason(product, occasionData);
      
      // Generate styling tips based on occasion and category
      const category = (product.category || '').toLowerCase();
      const eventType = occasionData.eventType.toLowerCase();
      let productStylingTips = [];
      
      // Smart styling tips based on occasion and category
      if (eventType.includes('meeting') || eventType.includes('business')) {
        if (category.includes('shirt')) {
          productStylingTips = [
            'Pair with tailored trousers or a pencil skirt',
            'Add a structured blazer for extra authority',
            'Choose classic pumps or oxford shoes'
          ];
        } else if (category.includes('jacket')) {
          productStylingTips = [
            'Wear over a crisp white shirt or blouse',
            'Pair with matching or coordinating trousers',
            'Add minimal, professional jewelry'
          ];
        } else if (category.includes('dress')) {
          productStylingTips = [
            'Add a blazer for a more professional look',
            'Choose closed-toe shoes in neutral colors',
            'Keep accessories minimal and sophisticated'
          ];
        } else {
          productStylingTips = stylingTips.elegant || [];
        }
      } else if (eventType.includes('wedding')) {
        if (category.includes('dress')) {
          productStylingTips = [
            'Pair with elegant heels and a clutch',
            'Add delicate jewelry that complements the dress',
            'Choose a wrap or shawl for ceremony coverage'
          ];
        } else if (category.includes('jacket')) {
          productStylingTips = [
            'Layer over a silk blouse or elegant top',
            'Pair with dress pants or a midi skirt',
            'Add statement jewelry for festive flair'
          ];
        } else {
          productStylingTips = stylingTips.elegant || [];
        }
      } else if (eventType.includes('party')) {
        if (category.includes('dress')) {
          productStylingTips = [
            'Add statement jewelry and bold accessories',
            'Choose fun heels or stylish boots',
            'Consider a bold lip color or eye makeup'
          ];
        } else if (category.includes('jacket')) {
          productStylingTips = [
            'Layer over a trendy top or bodysuit',
            'Pair with fashionable jeans or leather pants',
            'Add bold accessories and statement shoes'
          ];
        } else {
          productStylingTips = stylingTips.trendy || [];
        }
      } else if (eventType.includes('casual')) {
        if (category.includes('shirt')) {
          productStylingTips = [
            'Layer with a cardigan or denim jacket',
            'Pair with comfortable jeans or chinos',
            'Add sneakers or casual loafers'
          ];
        } else if (category.includes('pants')) {
          productStylingTips = [
            'Pair with a comfortable t-shirt or blouse',
            'Add a casual jacket or sweater',
            'Choose comfortable sneakers or flats'
          ];
        } else {
          productStylingTips = stylingTips.casual || [];
        }
      } else {
        // Default styling based on category
        if (category.includes('dress') || category.includes('gown')) {
          productStylingTips = stylingTips.elegant || [];
        } else if (category.includes('casual') || category.includes('shirt')) {
          productStylingTips = stylingTips.casual || [];
        } else {
          productStylingTips = stylingTips.trendy || [];
        }
      }

      return {
        ...product,
        matchScore,
        reason,
        detailedReason,
        stylingTips: productStylingTips.slice(0, 3).length > 0 ? productStylingTips.slice(0, 3) : [
          'Style with confidence and make it your own',
          'Choose accessories that reflect your personality',
          'Comfort is key - make sure you feel great wearing it'
        ]
      };
    });

    // Sort by match score and return top 6
    const sortedRecommendations = recommendations
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 6);

    // Ensure we have at least 3 recommendations
    if (sortedRecommendations.length < 3 && products.length >= 3) {
      // Add more products with lower scores if needed
      const additionalProducts = products
        .filter(p => !sortedRecommendations.find(r => r.id === p.id))
        .slice(0, 3 - sortedRecommendations.length)
        .map(product => ({
          ...product,
          matchScore: Math.max(60, generateMatchScore(product, occasionData)),
          reason: 'Alternative option that might work for your occasion',
          detailedReason: `While not a perfect match, this ${product.name.toLowerCase()} could work well for your ${occasionData.eventType} with the right styling.`,
          stylingTips: [
            'Consider this as an alternative option',
            'Style creatively to match your occasion',
            'Mix and match with other pieces'
          ]
        }));
      
      sortedRecommendations.push(...additionalProducts);
    }

    return sortedRecommendations;

  } catch (error) {
    console.error('Error generating recommendations:', error);
    
    // Return empty array if no products available
    return [];
  }
};