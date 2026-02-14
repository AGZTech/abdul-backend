const ServiceEntry = require('../../../models/serviceEntry.model');
const Product = require('../../../models/product.model');

/**
 * Calculate total amount for a service entry
 * @param {Array} services - Array of service items
 * @param {Number} discountPrice - Discount amount
 * @returns {Promise<Number>} Calculated total
 */
const calculateTotal = async (services, discountPrice) => {
    let total = 0;

    for (const item of services) {
        // Add service price (labor)
        total += (Number(item.price) || 0);

        // Add product price if selected
        if (item.product) {
            const product = await Product.findById(item.product);
            if (product) {
                total += product.price;
            }
        }
    }

    // Subtract discount
    total -= (Number(discountPrice) || 0);

    return Math.max(total, 0); // Ensure non-negative
};

/**
 * Create a new service entry
 * POST /api/service-entries
 */
const createServiceEntry = async (req, res) => {
    try {
        const {
            vehicleNumber,
            date,
            name, // mapped to customerName
            currentReading,
            nextReading,
            assignedTo, // Employee ID
            discountPrice,
            services,
            payed // Flag from frontend
        } = req.body;

        // Basic validation
        if (!vehicleNumber || !name || !currentReading || !assignedTo) {
            return res.status(400).json({
                success: false,
                message: 'Please provide required fields: vehicleNumber, name, currentReading, assignedTo'
            });
        }

        // Calculate total
        const totalAmount = await calculateTotal(services || [], discountPrice);

        // Determine payment status
        const isPayed = payed === true || payed === 'true';
        const paymentStatus = isPayed ? 'Payed' : 'Pending';

        const serviceEntry = await ServiceEntry.create({
            vehicleNumber,
            date: date || new Date(),
            customerName: name,
            currentReading,
            nextReading,
            assignedTo,
            discountPrice: discountPrice || 0,
            services: services || [],
            totalAmount,
            paymentStatus
        });

        res.status(201).json({
            success: true,
            message: 'Service entry created successfully',
            data: serviceEntry
        });

    } catch (error) {
        console.error('Create service entry error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create service entry'
        });
    }
};

/**
 * Get all service entries
 * GET /api/service-entries
 */
const getAllServiceEntries = async (req, res) => {
    try {
        const { vehicleNumber, startDate, endDate, status } = req.query;

        // Build filter object
        const filter = {};

        // Filter by vehicle number (case insensitive partial match)
        if (vehicleNumber) {
            filter.vehicleNumber = { $regex: vehicleNumber, $options: 'i' };
        }

        // Filter by date range
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) {
                filter.date.$gte = new Date(startDate);
            }
            if (endDate) {
                // Set end date to end of day if only date string provided
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.date.$lte = end;
            }
        }

        const allEntries = await ServiceEntry.find(filter)
            .populate('assignedTo', 'firstName lastName')
            .populate('services.product', 'productName price')
            .sort({ date: -1 });

        // Calculate global stats (based on date/vehicle filter only)
        const stats = {
            total: allEntries.length,
            payed: allEntries.filter(e => e.paymentStatus === 'Payed' || e.paymentStatus === 'Paid').length,
            pending: allEntries.filter(e => e.paymentStatus === 'Pending' || e.paymentStatus === 'Unpaid').length
        };

        // Filter data based on status param
        let filteredData = allEntries;
        if (status && status.toLowerCase() !== 'all') {
            if (status.toLowerCase() === 'payed') {
                filteredData = allEntries.filter(e => e.paymentStatus === 'Payed' || e.paymentStatus === 'Paid');
            } else if (status.toLowerCase() === 'pending') {
                filteredData = allEntries.filter(e => e.paymentStatus === 'Pending' || e.paymentStatus === 'Unpaid');
            }
        }

        res.status(200).json({
            success: true,
            count: filteredData.length,
            stats,
            data: filteredData
        });
    } catch (error) {
        console.error('Get service entries error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch service entries'
        });
    }
};

/**
 * Get single service entry
 * GET /api/service-entries/:id
 */
const getServiceEntryById = async (req, res) => {
    try {
        const entry = await ServiceEntry.findById(req.params.id)
            .populate('assignedTo', 'firstName lastName')
            .populate('services.product', 'productName price');

        if (!entry) {
            return res.status(404).json({
                success: false,
                message: 'Service entry not found'
            });
        }

        res.status(200).json({
            success: true,
            data: entry
        });
    } catch (error) {
        console.error('Get service entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch service entry'
        });
    }
};

/**
 * Update service entry
 * PUT /api/service-entries/:id
 */
const updateServiceEntry = async (req, res) => {
    try {
        const {
            vehicleNumber,
            date,
            name,
            currentReading,
            nextReading,
            assignedTo,
            discountPrice,
            services,
            payed
        } = req.body;

        let entry = await ServiceEntry.findById(req.params.id);

        if (!entry) {
            return res.status(404).json({
                success: false,
                message: 'Service entry not found'
            });
        }

        // Prepare update data
        if (vehicleNumber) entry.vehicleNumber = vehicleNumber;
        if (date) entry.date = date;
        if (name) entry.customerName = name;
        if (currentReading !== undefined) entry.currentReading = currentReading;
        if (nextReading !== undefined) entry.nextReading = nextReading;
        if (assignedTo) entry.assignedTo = assignedTo;

        // If services or discount changed, recalculate total
        if (services || discountPrice !== undefined) {
            if (services) entry.services = services;
            if (discountPrice !== undefined) entry.discountPrice = discountPrice;

            // Recalculate
            entry.totalAmount = await calculateTotal(entry.services, entry.discountPrice);
        }

        // Update payment status
        if (payed !== undefined) {
            const isPayed = payed === true || payed === 'true';
            entry.paymentStatus = isPayed ? 'Payed' : 'Pending';
        }

        await entry.save();

        // Re-populate for response
        await entry.populate('assignedTo', 'firstName lastName');
        await entry.populate('services.product', 'productName price');

        res.status(200).json({
            success: true,
            message: 'Service entry updated successfully',
            data: entry
        });
    } catch (error) {
        console.error('Update service entry error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update service entry'
        });
    }
};

/**
 * Delete service entry
 * DELETE /api/service-entries/:id
 */
const deleteServiceEntry = async (req, res) => {
    try {
        const entry = await ServiceEntry.findByIdAndDelete(req.params.id);

        if (!entry) {
            return res.status(404).json({
                success: false,
                message: 'Service entry not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Service entry deleted successfully'
        });
    } catch (error) {
        console.error('Delete service entry error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete service entry'
        });
    }
};

module.exports = {
    createServiceEntry,
    getAllServiceEntries,
    getServiceEntryById,
    updateServiceEntry,
    deleteServiceEntry
};
