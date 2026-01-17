require('dotenv').config();
const mongoose = require('mongoose');
const { connectDatabase, disconnectDatabase } = require('../config/database');
const { hashPassword } = require('../services/password.service');
const User = require('../models/User');
const Product = require('../models/Product');

/**
 * Database Seed Script
 * Populates the database with initial data for development and testing
 * 
 * Requirements: 1.1, 4.1
 */

/**
 * Create admin user with hashed password
 */
async function seedAdminUser() {
  console.log('Seeding admin user...');
  
  const adminEmail = 'admin@fashionstore.com';
  
  // Check if admin already exists
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (existingAdmin) {
    console.log('Admin user already exists, skipping...');
    return existingAdmin;
  }
  
  // Hash the admin password
  const hashedPassword = await hashPassword('Admin123!');
  
  // Create admin user
  const admin = await User.create({
    email: adminEmail,
    password: hashedPassword,
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  });
  
  console.log(`Admin user created: ${admin.email}`);
  return admin;
}

/**
 * Create sample products
 */
async function seedProducts() {
  console.log('Seeding sample products...');
  
  // Check if products already exist
  const existingProducts = await Product.countDocuments();
  if (existingProducts > 0) {
    console.log(`${existingProducts} products already exist, skipping...`);
    return;
  }
  
  const sampleProducts = [
    {
      name: 'Classic White Dress Shirt',
      description: 'Elegant white dress shirt perfect for formal occasions and business meetings. Made from premium cotton with a tailored fit.',
      category: 'Shirts',
      price: 79.99,
      images: [
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800',
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=80'
      ],
      variants: [
        { size: 'S', color: 'White', stock: 15 },
        { size: 'M', color: 'White', stock: 20 },
        { size: 'L', color: 'White', stock: 18 },
        { size: 'XL', color: 'White', stock: 12 }
      ],
      occasions: ['formal', 'business', 'wedding', 'interview']
    },
    {
      name: 'Navy Blue Blazer',
      description: 'Sophisticated navy blue blazer with a modern slim fit. Perfect for business meetings, interviews, and formal events.',
      category: 'Jackets',
      price: 199.99,
      images: [
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800',
        'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80'
      ],
      variants: [
        { size: 'S', color: 'Navy', stock: 10 },
        { size: 'M', color: 'Navy', stock: 15 },
        { size: 'L', color: 'Navy', stock: 12 },
        { size: 'XL', color: 'Navy', stock: 8 }
      ],
      occasions: ['formal', 'business', 'interview', 'wedding']
    },
    {
      name: 'Casual Denim Jeans',
      description: 'Comfortable and stylish denim jeans for everyday wear. Classic fit with a modern touch.',
      category: 'Pants',
      price: 89.99,
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800',
        'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80'
      ],
      variants: [
        { size: '28', color: 'Blue', stock: 20 },
        { size: '30', color: 'Blue', stock: 25 },
        { size: '32', color: 'Blue', stock: 22 },
        { size: '34', color: 'Blue', stock: 18 },
        { size: '36', color: 'Blue', stock: 15 }
      ],
      occasions: ['casual', 'everyday']
    },
    {
      name: 'Summer Floral Dress',
      description: 'Beautiful floral print dress perfect for summer parties and outdoor events. Light and breathable fabric.',
      category: 'Dresses',
      price: 129.99,
      images: [
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800',
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Floral', stock: 12 },
        { size: 'S', color: 'Floral', stock: 18 },
        { size: 'M', color: 'Floral', stock: 20 },
        { size: 'L', color: 'Floral', stock: 15 }
      ],
      occasions: ['party', 'casual', 'summer', 'wedding']
    },
    {
      name: 'Black Evening Gown',
      description: 'Elegant black evening gown for formal events and special occasions. Sophisticated design with a flattering silhouette.',
      category: 'Dresses',
      price: 299.99,
      images: [
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800',
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Black', stock: 8 },
        { size: 'S', color: 'Black', stock: 10 },
        { size: 'M', color: 'Black', stock: 12 },
        { size: 'L', color: 'Black', stock: 8 }
      ],
      occasions: ['formal', 'wedding', 'party']
    },
    {
      name: 'Casual Cotton T-Shirt',
      description: 'Comfortable cotton t-shirt for everyday wear. Available in multiple colors with a relaxed fit.',
      category: 'Shirts',
      price: 29.99,
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800',
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'
      ],
      variants: [
        { size: 'S', color: 'White', stock: 30 },
        { size: 'M', color: 'White', stock: 35 },
        { size: 'L', color: 'White', stock: 28 },
        { size: 'XL', color: 'White', stock: 20 },
        { size: 'S', color: 'Black', stock: 30 },
        { size: 'M', color: 'Black', stock: 35 },
        { size: 'L', color: 'Black', stock: 28 },
        { size: 'XL', color: 'Black', stock: 20 }
      ],
      occasions: ['casual', 'everyday']
    },
    {
      name: 'Leather Jacket',
      description: 'Premium leather jacket with a timeless design. Perfect for adding edge to any outfit.',
      category: 'Jackets',
      price: 349.99,
      images: [
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80'
      ],
      variants: [
        { size: 'S', color: 'Black', stock: 8 },
        { size: 'M', color: 'Black', stock: 12 },
        { size: 'L', color: 'Black', stock: 10 },
        { size: 'XL', color: 'Black', stock: 6 }
      ],
      occasions: ['casual', 'party']
    },
    {
      name: 'Graduation Cap and Gown Set',
      description: 'Traditional graduation cap and gown set for your special day. Available in classic black.',
      category: 'Special Occasion',
      price: 89.99,
      images: [
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800',
        'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80'
      ],
      variants: [
        { size: 'S', color: 'Black', stock: 15 },
        { size: 'M', color: 'Black', stock: 20 },
        { size: 'L', color: 'Black', stock: 18 },
        { size: 'XL', color: 'Black', stock: 12 }
      ],
      occasions: ['graduation']
    },
    // Additional diverse products for better recommendations
    {
      name: 'Professional Pencil Skirt',
      description: 'Classic pencil skirt in charcoal grey. Perfect for business meetings and professional settings.',
      category: 'Skirts',
      price: 69.99,
      images: [
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800',
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Charcoal', stock: 12 },
        { size: 'S', color: 'Charcoal', stock: 18 },
        { size: 'M', color: 'Charcoal', stock: 20 },
        { size: 'L', color: 'Charcoal', stock: 15 },
        { size: 'XL', color: 'Charcoal', stock: 10 }
      ],
      occasions: ['business', 'formal', 'interview']
    },
    {
      name: 'Midi Wrap Dress',
      description: 'Versatile wrap dress that works for both casual meetings and dinner dates. Flattering fit for all body types.',
      category: 'Dresses',
      price: 95.99,
      images: [
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800',
        'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Navy', stock: 14 },
        { size: 'S', color: 'Navy', stock: 20 },
        { size: 'M', color: 'Navy', stock: 22 },
        { size: 'L', color: 'Navy', stock: 18 },
        { size: 'XL', color: 'Navy', stock: 12 }
      ],
      occasions: ['business', 'casual', 'party', 'wedding']
    },
    {
      name: 'Smart Casual Chinos',
      description: 'Comfortable chino pants that bridge the gap between casual and formal. Perfect for smart-casual occasions.',
      category: 'Pants',
      price: 75.99,
      images: [
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800',
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80'
      ],
      variants: [
        { size: '28', color: 'Khaki', stock: 16 },
        { size: '30', color: 'Khaki', stock: 22 },
        { size: '32', color: 'Khaki', stock: 25 },
        { size: '34', color: 'Khaki', stock: 20 },
        { size: '36', color: 'Khaki', stock: 15 }
      ],
      occasions: ['business', 'casual', 'interview']
    },
    {
      name: 'Silk Blouse',
      description: 'Luxurious silk blouse with a relaxed fit. Elevates any outfit from casual to sophisticated.',
      category: 'Shirts',
      price: 145.99,
      images: [
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800',
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Cream', stock: 10 },
        { size: 'S', color: 'Cream', stock: 15 },
        { size: 'M', color: 'Cream', stock: 18 },
        { size: 'L', color: 'Cream', stock: 12 },
        { size: 'XL', color: 'Cream', stock: 8 }
      ],
      occasions: ['business', 'formal', 'wedding', 'party']
    },
    {
      name: 'Cocktail Dress',
      description: 'Stunning cocktail dress perfect for evening parties and special events. Features elegant detailing.',
      category: 'Dresses',
      price: 189.99,
      images: [
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800',
        'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Burgundy', stock: 8 },
        { size: 'S', color: 'Burgundy', stock: 12 },
        { size: 'M', color: 'Burgundy', stock: 15 },
        { size: 'L', color: 'Burgundy', stock: 10 },
        { size: 'XL', color: 'Burgundy', stock: 6 }
      ],
      occasions: ['party', 'formal', 'wedding']
    },
    {
      name: 'Cardigan Sweater',
      description: 'Soft knit cardigan perfect for layering. Adds warmth and style to any casual or business casual outfit.',
      category: 'Jackets',
      price: 65.99,
      images: [
        'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800',
        'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80'
      ],
      variants: [
        { size: 'S', color: 'Grey', stock: 20 },
        { size: 'M', color: 'Grey', stock: 25 },
        { size: 'L', color: 'Grey', stock: 22 },
        { size: 'XL', color: 'Grey', stock: 18 }
      ],
      occasions: ['casual', 'business']
    },
    {
      name: 'A-Line Skirt',
      description: 'Classic A-line skirt that flatters every figure. Perfect for both professional and casual settings.',
      category: 'Skirts',
      price: 55.99,
      images: [
        'https://images.unsplash.com/photo-1583496661160-fb5886a13d77?w=800',
        'https://images.unsplash.com/photo-1583496661160-fb5886a13d77?w=800&q=80'
      ],
      variants: [
        { size: 'XS', color: 'Black', stock: 15 },
        { size: 'S', color: 'Black', stock: 20 },
        { size: 'M', color: 'Black', stock: 22 },
        { size: 'L', color: 'Black', stock: 18 },
        { size: 'XL', color: 'Black', stock: 12 }
      ],
      occasions: ['business', 'casual', 'formal']
    }
  ];
  
  const products = await Product.insertMany(sampleProducts);
  console.log(`${products.length} sample products created (including diverse options for better AI recommendations)`);
  
  return products;
}

/**
 * Main seed function
 */
async function seed() {
  try {
    console.log('Starting database seed...');
    console.log('Environment:', process.env.NODE_ENV);
    
    // Connect to database
    await connectDatabase();
    
    // Seed admin user
    await seedAdminUser();
    
    // Seed products
    await seedProducts();
    
    console.log('Database seed completed successfully!');
    console.log('\nAdmin credentials:');
    console.log('  Email: admin@fashionstore.com');
    console.log('  Password: Admin123!');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  } finally {
    // Disconnect from database
    await disconnectDatabase();
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  seed();
}

module.exports = { seed, seedAdminUser, seedProducts };
