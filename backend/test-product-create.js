const mongoose = require('mongoose');
const Product = require('./src/models/Product');

async function testProductCreation() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/fashion-store');
    console.log('Connected to MongoDB');

    // Create a test product
    const testProduct = new Product({
      name: 'Test Product',
      description: 'This is a test product to verify database connection',
      category: 'Test Category',
      price: 99.99,
      images: ['https://via.placeholder.com/400'],
      variants: [
        { size: 'M', color: 'Blue', stock: 10 }
      ],
      occasions: ['casual'],
      isApproved: true
    });

    await testProduct.save();
    console.log('Product created successfully!');
    console.log(JSON.stringify(testProduct, null, 2));

    // Verify it's in the database
    const products = await Product.find({});
    console.log(`\nTotal products in database: ${products.length}`);

    mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    mongoose.connection.close();
  }
}

testProductCreation();
