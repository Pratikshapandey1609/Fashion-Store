// Utility functions for generating placeholder images

export const generateProductImage = (productName, color = '#6366f1', textColor = 'white', width = 600, height = 800) => {
  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="${color}"/>
      <text x="${width/2}" y="${height/2}" fill="${textColor}" font-size="24" font-family="Arial, sans-serif" text-anchor="middle" dominant-baseline="middle">
        ${productName}
      </text>
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};

export const generateCategoryImage = (categoryName, color = '#8b5cf6') => {
  return generateProductImage(categoryName, color, 'white', 400, 300);
};

// Predefined product images for better performance
export const productImages = {
  'dress-black': generateProductImage('Elegant Black Dress', '#000000'),
  'dress-floral': generateProductImage('Floral Summer Dress', '#ec4899'),
  'blazer-navy': generateProductImage('Professional Blazer', '#1e40af'),
  'dress-boho': generateProductImage('Bohemian Maxi Dress', '#a855f7'),
  'shirt-white': generateProductImage('White Button Shirt', '#f3f4f6', '#000000'),
  'dress-cocktail': generateProductImage('Vintage Cocktail Dress', '#dc2626'),
  'jacket-denim': generateProductImage('Denim Jacket', '#3b82f6'),
  'dress-graduation': generateProductImage('Graduation Dress', '#1e40af')
};

// Fast loading placeholder while images load
export const getLoadingPlaceholder = (width = 600, height = 800) => {
  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="#f3f4f6"/>
      <circle cx="${width/2}" cy="${height/2}" r="20" fill="#d1d5db">
        <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite"/>
      </circle>
    </svg>
  `;
  
  return `data:image/svg+xml;base64,${btoa(svg)}`;
};