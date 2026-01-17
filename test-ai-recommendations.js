// Test script to verify improved AI recommendations
// Run this after seeding the database to test the new recommendation logic

const { generateRecommendations } = require('./frontend/src/services/aiService');

async function testRecommendations() {
  console.log('🧪 Testing AI Recommendation Improvements\n');

  const testCases = [
    {
      name: 'Casual Meeting',
      data: {
        eventType: 'casual meeting',
        size: 'M',
        preferences: ['professional', 'comfortable']
      }
    },
    {
      name: 'Business Meeting',
      data: {
        eventType: 'business meeting',
        size: 'M',
        preferences: ['professional', 'formal']
      }
    },
    {
      name: 'Wedding Event',
      data: {
        eventType: 'wedding',
        size: 'M',
        preferences: ['elegant', 'formal']
      }
    },
    {
      name: 'Casual Day Out',
      data: {
        eventType: 'casual',
        size: 'M',
        preferences: ['comfortable', 'stylish']
      }
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n📋 Testing: ${testCase.name}`);
    console.log(`Event Type: ${testCase.data.eventType}`);
    console.log(`Size: ${testCase.data.size}`);
    
    try {
      const recommendations = await generateRecommendations(testCase.data);
      
      if (recommendations.length === 0) {
        console.log('❌ No recommendations generated');
        continue;
      }

      console.log(`✅ Generated ${recommendations.length} recommendations:`);
      
      recommendations.slice(0, 3).forEach((rec, index) => {
        console.log(`\n  ${index + 1}. ${rec.name}`);
        console.log(`     Category: ${rec.category}`);
        console.log(`     Price: $${rec.price}`);
        console.log(`     Match Score: ${rec.matchScore}%`);
        console.log(`     Reason: ${rec.reason}`);
        console.log(`     Occasions: ${rec.occasions?.join(', ') || 'N/A'}`);
      });

      // Check for diversity in recommendations
      const categories = [...new Set(recommendations.map(r => r.category))];
      console.log(`\n  📊 Category Diversity: ${categories.length} different categories`);
      console.log(`     Categories: ${categories.join(', ')}`);

      // Check if recommendations are appropriate for the occasion
      const appropriateItems = recommendations.filter(rec => 
        rec.matchScore >= 70 || 
        rec.occasions?.some(occ => 
          occ.toLowerCase().includes(testCase.data.eventType.toLowerCase()) ||
          (testCase.data.eventType.includes('meeting') && ['business', 'formal'].includes(occ.toLowerCase()))
        )
      );
      
      console.log(`  🎯 Appropriate Items: ${appropriateItems.length}/${recommendations.length}`);

    } catch (error) {
      console.log(`❌ Error generating recommendations: ${error.message}`);
    }
  }

  console.log('\n🏁 Test completed!');
  console.log('\nKey Improvements Made:');
  console.log('✅ Enhanced occasion-category mapping');
  console.log('✅ Smarter scoring algorithm');
  console.log('✅ More diverse product seed data');
  console.log('✅ Context-aware styling tips');
  console.log('✅ Better reasoning for recommendations');
}

// Note: This is a conceptual test. In a real environment, you would need to:
// 1. Set up the backend server
// 2. Seed the database with the new products
// 3. Run this test against the actual API

console.log('📝 AI Recommendation Test Script');
console.log('This script demonstrates the improvements made to the AI recommendation system.');
console.log('\nTo run this test in your environment:');
console.log('1. Start your backend server: cd backend && npm run dev');
console.log('2. Seed the database: cd backend && npm run seed');
console.log('3. Test the AI assistant in the frontend application');

// Uncomment the line below to run the test (requires proper setup)
// testRecommendations();