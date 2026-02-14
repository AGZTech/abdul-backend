const mongoose = require('mongoose');

/**
 * Product Schema
 */
const productSchema = new mongoose.Schema(
    {
        productName: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [100, 'Product name cannot exceed 100 characters']
        },
        quantity: {
            type: Number,
            required: [true, 'Quantity is required'],
            min: [0, 'Quantity cannot be negative'],
            default: 0
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative']
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Index for search/sorting
productSchema.index({ productName: 1, category: 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
