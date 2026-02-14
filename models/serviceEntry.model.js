const mongoose = require('mongoose');

/**
 * Service Item Schema
 * Individual service line item
 */
const serviceItemSchema = new mongoose.Schema({
    serviceName: {
        type: String,
        required: [true, 'Service name is required']
    },
    separateName: {
        type: String,
        description: 'Extra description or part name'
    },
    price: {
        type: Number,
        required: [true, 'Service price is required'],
        min: 0
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        description: 'Optional linked product'
    }
}, { _id: false });

/**
 * Service Entry Schema
 * Main service record
 */
const serviceEntrySchema = new mongoose.Schema(
    {
        vehicleNumber: {
            type: String,
            required: [true, 'Vehicle number is required'],
            trim: true,
            uppercase: true
        },
        date: {
            type: Date,
            required: [true, 'Date is required'],
            default: Date.now
        },
        customerName: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
            description: 'Name and optional number combined'
        },
        currentReading: {
            type: Number,
            required: [true, 'Current reading is required'],
            min: 0
        },
        nextReading: {
            type: Number,
            required: [true, 'Next reading is required']
        },
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Employee',
            required: [true, 'Assigned employee is required']
        },
        discountPrice: {
            type: Number,
            default: 0,
            min: 0
        },
        services: [serviceItemSchema],
        totalAmount: {
            type: Number,
            default: 0
        },
        paymentStatus: {
            type: String,
            enum: ['Paid', 'Unpaid', 'Payed', 'Pending'],
            default: 'Pending'
        }
    },
    {
        timestamps: true
    }
);

// Indexes
serviceEntrySchema.index({ vehicleNumber: 1 });
serviceEntrySchema.index({ date: -1 });
serviceEntrySchema.index({ assignedTo: 1 });

const ServiceEntry = mongoose.model('ServiceEntry', serviceEntrySchema);

module.exports = ServiceEntry;
