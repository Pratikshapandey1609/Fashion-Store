const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  getProducts
} = require('../product.service');
const Product = require('../../models/Product');
const Review = require('../../models/Review');

/**
 * Unit tests for Product Service
 * Tests product creation, updates, deletion, filtering, and pagination
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */

describe('Product Service Unit Tests', () => {
  let mongoServer;

  beforeAll(async () => {
    // Create MongoDB Memory Server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Connect to in-memory database
    await mongoose.connect(mongoUri);
    
    // Ensure Review model is registered (needed for population in getProductById)
    // This prevents "Schema hasn't been registered for model 'Review'" error
    if (!mongoose.models.Review) {
      require('../../models/Review');
    }
  });

  afterAll(async () => {
    // Cleanup
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear database before each test
    await Product.deleteMany({});
  });

  describe('createProduct', () => {
    /**
     * Test product creation with valid data
     * Requirements: 4.1
     */
    it('should create a product with valid data', async () => {
      const productData = {
        name: 'Classic T-Shirt',
        description: 'A comfortable cotton t-shirt',
        category: 'Tops',
        price: 29.99,
        images: ['image1.jpg', 'image2.jpg'],
        variants: [
          { size: 'M', color: 'Blue', stock: 10 },
          { size: 'L', color: 'Blue', stock: 5 }
        ],
        occasions: ['casual', 'everyday']
      };

      const product = await createProduct(productData);

      expect(product).toBeDefined();
      expect(product._id).toBeDefined();
      expect(product.name).toBe(productData.name);
      expect(product.description).toBe(productData.description);
      expect(product.category).toBe(productData.category);
      expect(product.price).toBe(productData.price);
      expect(product.images).toEqual(productData.images);
      expect(product.variants).toHaveLength(2);
      expect(product.occasions).toEqual(productData.occasions);
      expect(product.createdAt).toBeDefined();
      expect(product.updatedAt).toBeDefined();
    });

    it('should create a product with minimal required fields', async () => {
      const productData = {
        name: 'Simple Product',
        description: 'A simple product',
        category: 'Accessories',
        price: 15.00
      };

      const product = await createProduct(productData);

      expect(product).toBeDefined();
      expect(product.name).toBe(productData.name);
      expect(product.images).toEqual([]);
      expect(product.variants).toEqual([]);
      expect(product.occasions).toEqual([]);
    });

    it('should reject product creation with missing required fields', async () => {
      const invalidData = {
        name: 'Incomplete Product',
        // Missing description, category, price
      };

      await expect(createProduct(invalidData)).rejects.toThrow();
    });

    it('should reject product creation with negative price', async () => {
      const invalidData = {
        name: 'Invalid Product',
        description: 'Product with negative price',
        category: 'Test',
        price: -10.00
      };

      await expect(createProduct(invalidData)).rejects.toThrow();
    });

    it('should create product with multiple variants', async () => {
      const productData = {
        name: 'Multi-Variant Shirt',
        description: 'Available in multiple sizes and colors',
        category: 'Tops',
        price: 39.99,
        variants: [
          { size: 'S', color: 'Red', stock: 5 },
          { size: 'M', color: 'Red', stock: 10 },
          { size: 'L', color: 'Red', stock: 8 },
          { size: 'S', color: 'Blue', stock: 3 },
          { size: 'M', color: 'Blue', stock: 7 }
        ]
      };

      const product = await createProduct(productData);

      expect(product.variants).toHaveLength(5);
      expect(product.variants[0].size).toBe('S');
      expect(product.variants[0].color).toBe('Red');
      expect(product.variants[0].stock).toBe(5);
    });
  });

  describe('updateProduct', () => {
    let existingProduct;

    beforeEach(async () => {
      // Create a product to update
      existingProduct = await createProduct({
        name: 'Original Product',
        description: 'Original description',
        category: 'Original Category',
        price: 50.00,
        occasions: ['casual']
      });
    });

    /**
     * Test product updates
     * Requirements: 4.2
     */
    it('should update product with valid data', async () => {
      const updates = {
        name: 'Updated Product',
        price: 60.00,
        occasions: ['casual', 'formal']
      };

      const updatedProduct = await updateProduct(existingProduct._id.toString(), updates);

      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.name).toBe(updates.name);
      expect(updatedProduct.price).toBe(updates.price);
      expect(updatedProduct.occasions).toEqual(updates.occasions);
      // Unchanged fields should remain the same
      expect(updatedProduct.description).toBe(existingProduct.description);
      expect(updatedProduct.category).toBe(existingProduct.category);
    });

    it('should update only specified fields', async () => {
      const updates = {
        price: 75.00
      };

      const updatedProduct = await updateProduct(existingProduct._id.toString(), updates);

      expect(updatedProduct.price).toBe(75.00);
      expect(updatedProduct.name).toBe(existingProduct.name);
      expect(updatedProduct.description).toBe(existingProduct.description);
    });

    it('should throw error when updating non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const updates = { name: 'Updated Name' };

      await expect(updateProduct(fakeId, updates)).rejects.toThrow('Product not found');
    });

    it('should reject update with invalid data', async () => {
      const invalidUpdates = {
        price: -50.00 // Negative price
      };

      await expect(updateProduct(existingProduct._id.toString(), invalidUpdates)).rejects.toThrow();
    });

    it('should update product variants', async () => {
      const updates = {
        variants: [
          { size: 'XL', color: 'Black', stock: 20 }
        ]
      };

      const updatedProduct = await updateProduct(existingProduct._id.toString(), updates);

      expect(updatedProduct.variants).toHaveLength(1);
      expect(updatedProduct.variants[0].size).toBe('XL');
      expect(updatedProduct.variants[0].color).toBe('Black');
      expect(updatedProduct.variants[0].stock).toBe(20);
    });

    it('should update product images', async () => {
      const updates = {
        images: ['new-image1.jpg', 'new-image2.jpg', 'new-image3.jpg']
      };

      const updatedProduct = await updateProduct(existingProduct._id.toString(), updates);

      expect(updatedProduct.images).toEqual(updates.images);
    });
  });

  describe('deleteProduct', () => {
    let existingProduct;

    beforeEach(async () => {
      // Create a product to delete
      existingProduct = await createProduct({
        name: 'Product to Delete',
        description: 'This product will be deleted',
        category: 'Test',
        price: 25.00
      });
    });

    /**
     * Test product deletion
     * Requirements: 4.3
     */
    it('should delete an existing product', async () => {
      await deleteProduct(existingProduct._id.toString());

      // Verify product is deleted
      const deletedProduct = await Product.findById(existingProduct._id);
      expect(deletedProduct).toBeNull();
    });

    it('should throw error when deleting non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      await expect(deleteProduct(fakeId)).rejects.toThrow('Product not found');
    });

    it('should successfully delete product and return void', async () => {
      const result = await deleteProduct(existingProduct._id.toString());

      expect(result).toBeUndefined();
    });
  });

  describe('getProductById', () => {
    let existingProduct;

    beforeEach(async () => {
      existingProduct = await createProduct({
        name: 'Test Product',
        description: 'Product for retrieval test',
        category: 'Test Category',
        price: 45.00,
        images: ['test-image.jpg'],
        occasions: ['test']
      });
    });

    it('should retrieve product by ID', async () => {
      const product = await getProductById(existingProduct._id.toString());

      expect(product).toBeDefined();
      expect(product._id.toString()).toBe(existingProduct._id.toString());
      expect(product.name).toBe(existingProduct.name);
      expect(product.description).toBe(existingProduct.description);
    });

    it('should return null for non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const product = await getProductById(fakeId);

      expect(product).toBeNull();
    });
  });

  describe('getProducts - Filtering', () => {
    beforeEach(async () => {
      // Create multiple products for filtering tests
      await createProduct({
        name: 'Casual Shirt',
        description: 'A casual shirt',
        category: 'Tops',
        price: 30.00,
        occasions: ['casual', 'everyday']
      });

      await createProduct({
        name: 'Formal Dress',
        description: 'An elegant dress',
        category: 'Dresses',
        price: 120.00,
        occasions: ['formal', 'wedding']
      });

      await createProduct({
        name: 'Party Dress',
        description: 'A party dress',
        category: 'Dresses',
        price: 80.00,
        occasions: ['party', 'formal']
      });

      await createProduct({
        name: 'Casual Pants',
        description: 'Comfortable pants',
        category: 'Bottoms',
        price: 45.00,
        occasions: ['casual']
      });

      await createProduct({
        name: 'Formal Blazer',
        description: 'Professional blazer',
        category: 'Tops',
        price: 150.00,
        occasions: ['formal', 'business']
      });
    });

    /**
     * Test product filtering by category
     * Requirements: 4.4
     */
    it('should filter products by category', async () => {
      const result = await getProducts({ category: 'Tops' });

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.products.every(p => p.category === 'Tops')).toBe(true);
    });

    it('should filter products by category - Dresses', async () => {
      const result = await getProducts({ category: 'Dresses' });

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.products.every(p => p.category === 'Dresses')).toBe(true);
    });

    /**
     * Test product filtering by occasion
     * Requirements: 4.4
     */
    it('should filter products by occasion', async () => {
      const result = await getProducts({ occasion: 'casual' });

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.products.every(p => p.occasions.includes('casual'))).toBe(true);
    });

    it('should filter products by occasion - formal', async () => {
      const result = await getProducts({ occasion: 'formal' });

      expect(result.products).toHaveLength(3);
      expect(result.total).toBe(3);
      expect(result.products.every(p => p.occasions.includes('formal'))).toBe(true);
    });

    it('should filter products by occasion - wedding', async () => {
      const result = await getProducts({ occasion: 'wedding' });

      expect(result.products).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.products[0].occasions).toContain('wedding');
    });

    /**
     * Test product filtering by price range
     * Requirements: 4.4
     */
    it('should filter products by minimum price', async () => {
      const result = await getProducts({ minPrice: 100 });

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.products.every(p => p.price >= 100)).toBe(true);
    });

    it('should filter products by maximum price', async () => {
      const result = await getProducts({ maxPrice: 50 });

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.products.every(p => p.price <= 50)).toBe(true);
    });

    it('should filter products by price range', async () => {
      const result = await getProducts({ minPrice: 40, maxPrice: 100 });

      expect(result.products).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.products.every(p => p.price >= 40 && p.price <= 100)).toBe(true);
    });

    it('should filter products with exact price boundaries', async () => {
      const result = await getProducts({ minPrice: 30, maxPrice: 45 });

      expect(result.products).toHaveLength(2);
      expect(result.products.some(p => p.price === 30)).toBe(true);
      expect(result.products.some(p => p.price === 45)).toBe(true);
    });

    it('should return empty array when no products match price range', async () => {
      const result = await getProducts({ minPrice: 200, maxPrice: 300 });

      expect(result.products).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('should combine multiple filters', async () => {
      const result = await getProducts({
        category: 'Tops',
        occasion: 'formal',
        minPrice: 100
      });

      expect(result.products).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.products[0].name).toBe('Formal Blazer');
      expect(result.products[0].category).toBe('Tops');
      expect(result.products[0].occasions).toContain('formal');
      expect(result.products[0].price).toBeGreaterThanOrEqual(100);
    });

    it('should return all products when no filters applied', async () => {
      const result = await getProducts({});

      expect(result.products).toHaveLength(5);
      expect(result.total).toBe(5);
    });
  });

  describe('getProducts - Pagination', () => {
    beforeEach(async () => {
      // Create 25 products for pagination tests
      const products = [];
      for (let i = 1; i <= 25; i++) {
        products.push({
          name: `Product ${i}`,
          description: `Description for product ${i}`,
          category: 'Test',
          price: i * 10
        });
      }

      await Product.insertMany(products);
    });

    /**
     * Test pagination
     * Requirements: 4.4
     */
    it('should paginate products with default page and limit', async () => {
      const result = await getProducts({}, {}, {});

      expect(result.products).toHaveLength(20); // Default limit is 20
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.pages).toBe(2); // Math.ceil(25 / 20) = 2
    });

    it('should return first page with custom limit', async () => {
      const result = await getProducts({}, {}, { page: 1, limit: 10 });

      expect(result.products).toHaveLength(10);
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.pages).toBe(3); // Math.ceil(25 / 10) = 3
    });

    it('should return second page with custom limit', async () => {
      const result = await getProducts({}, {}, { page: 2, limit: 10 });

      expect(result.products).toHaveLength(10);
      expect(result.total).toBe(25);
      expect(result.page).toBe(2);
      expect(result.pages).toBe(3);
    });

    it('should return last page with remaining items', async () => {
      const result = await getProducts({}, {}, { page: 3, limit: 10 });

      expect(result.products).toHaveLength(5); // Only 5 items left
      expect(result.total).toBe(25);
      expect(result.page).toBe(3);
      expect(result.pages).toBe(3);
    });

    it('should return empty array for page beyond total pages', async () => {
      const result = await getProducts({}, {}, { page: 10, limit: 10 });

      expect(result.products).toHaveLength(0);
      expect(result.total).toBe(25);
      expect(result.page).toBe(10);
      expect(result.pages).toBe(3);
    });

    it('should handle limit of 1', async () => {
      const result = await getProducts({}, {}, { page: 1, limit: 1 });

      expect(result.products).toHaveLength(1);
      expect(result.total).toBe(25);
      expect(result.pages).toBe(25);
    });

    it('should handle limit larger than total items', async () => {
      const result = await getProducts({}, {}, { page: 1, limit: 100 });

      expect(result.products).toHaveLength(25);
      expect(result.total).toBe(25);
      expect(result.pages).toBe(1);
    });

    it('should combine pagination with filters', async () => {
      // Create products with specific category
      await Product.deleteMany({});
      for (let i = 1; i <= 15; i++) {
        await createProduct({
          name: `Filtered Product ${i}`,
          description: `Description ${i}`,
          category: 'FilterTest',
          price: i * 5
        });
      }

      const result = await getProducts(
        { category: 'FilterTest' },
        {},
        { page: 2, limit: 5 }
      );

      expect(result.products).toHaveLength(5);
      expect(result.total).toBe(15);
      expect(result.page).toBe(2);
      expect(result.pages).toBe(3);
    });
  });

  describe('getProducts - Sorting', () => {
    beforeEach(async () => {
      await createProduct({
        name: 'Zebra Product',
        description: 'Last alphabetically',
        category: 'Test',
        price: 50.00
      });

      await createProduct({
        name: 'Alpha Product',
        description: 'First alphabetically',
        category: 'Test',
        price: 100.00
      });

      await createProduct({
        name: 'Middle Product',
        description: 'Middle alphabetically',
        category: 'Test',
        price: 25.00
      });
    });

    it('should sort products by price ascending', async () => {
      const result = await getProducts({}, { price: 1 }, {});

      expect(result.products).toHaveLength(3);
      expect(result.products[0].price).toBe(25.00);
      expect(result.products[1].price).toBe(50.00);
      expect(result.products[2].price).toBe(100.00);
    });

    it('should sort products by price descending', async () => {
      const result = await getProducts({}, { price: -1 }, {});

      expect(result.products).toHaveLength(3);
      expect(result.products[0].price).toBe(100.00);
      expect(result.products[1].price).toBe(50.00);
      expect(result.products[2].price).toBe(25.00);
    });

    it('should sort products by name ascending', async () => {
      const result = await getProducts({}, { name: 1 }, {});

      expect(result.products).toHaveLength(3);
      expect(result.products[0].name).toBe('Alpha Product');
      expect(result.products[1].name).toBe('Middle Product');
      expect(result.products[2].name).toBe('Zebra Product');
    });

    it('should sort products by name descending', async () => {
      const result = await getProducts({}, { name: -1 }, {});

      expect(result.products).toHaveLength(3);
      expect(result.products[0].name).toBe('Zebra Product');
      expect(result.products[1].name).toBe('Middle Product');
      expect(result.products[2].name).toBe('Alpha Product');
    });
  });
});
