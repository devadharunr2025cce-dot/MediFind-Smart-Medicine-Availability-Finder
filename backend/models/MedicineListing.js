const mongoose = require('mongoose');

const medicineListingSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: [true, 'Medicine name is required.'],
      trim: true,
      maxlength: [100, 'Medicine name must be 100 characters or fewer.']
    },
    brand: {
      type: String,
      required: [true, 'Brand is required.'],
      trim: true,
      maxlength: [80, 'Brand must be 80 characters or fewer.']
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      trim: true,
      maxlength: [60, 'Category must be 60 characters or fewer.']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description must be 500 characters or fewer.'],
      default: ''
    },
    price: {
      type: Number,
      required: [true, 'Price is required.'],
      min: [0, 'Price cannot be negative.']
    },
    stockQuantity: {
      type: Number,
      required: [true, 'Stock quantity is required.'],
      min: [0, 'Stock cannot be negative.'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock quantity must be a whole number.'
      }
    },
    pharmacy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    }
  },
  { timestamps: true }
);

medicineListingSchema.index({ medicineName: 1, price: 1 });

module.exports = mongoose.model('MedicineListing', medicineListingSchema);
