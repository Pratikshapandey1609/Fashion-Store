const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  size: {
    type: String,
    required: [true, 'Variant size is required'],
    trim: true
  },
  color: {
    type: String,
    required: [true, 'Variant color is required'],
    trim: true
  },
  stock: {
    type: Number,
    required: [true, 'Variant stock is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  }
}, { _id: true });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  images: {
    type: [String],
    default: []
  },
  variants: {
    type: [variantSchema],
    default: []
  },
  occasions: {
    type: [String],
    default: []
  },
  // Seller information
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional for backward compatibility
  },
  // Product approval status (for seller products)
  isApproved: {
    type: Boolean,
    default: true // Admin products are auto-approved
  },
  approvedAt: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create indexes for efficient querying
productSchema.index({ category: 1 });
productSchema.index({ occasions: 1 });
productSchema.index({ price: 1 });

// Virtual field for rating (computed from reviews)
productSchema.virtual('rating').get(function() {
  // This will be populated by the review service
  // Default to 0 if no reviews exist
  return this._rating || 0;
});

// Virtual field for reviewCount (computed from reviews)
productSchema.virtual('reviewCount').get(function() {
  // This will be populated by the review service
  // Default to 0 if no reviews exist
  return this._reviewCount || 0;
});

// Virtual for reviews relationship
productSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'productId'
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
