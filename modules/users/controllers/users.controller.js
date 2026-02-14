const User = require('../../../models/user.model');

/**
 * Users Controller
 * Handles CRUD operations for users
 */

/**
 * Get all users with pagination
 * GET /api/users
 */
const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Build filter
        const filter = {};
        if (req.query.role) {
            filter.role = req.query.role;
        }
        if (req.query.isActive !== undefined) {
            filter.isActive = req.query.isActive === 'true';
        }

        // Get users with pagination
        const users = await User.find(filter)
            .select('-password')
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });

        const total = await User.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: {
                users,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit)
                }
            }
        });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
};

/**
 * Get user by ID
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user'
        });
    }
};

/**
 * Update user
 * PUT /api/users/:id
 */
const updateUser = async (req, res) => {
    try {
        const { name, email, role, isActive } = req.body;

        // Build update object
        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;

        // Only super_admin can update role
        if (role) {
            if (req.user.role !== 'super_admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to update role'
                });
            }
            updateData.role = role;
        }

        // Only admin or super_admin can update isActive
        if (isActive !== undefined) {
            if (!['admin', 'super_admin'].includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to update status'
                });
            }
            updateData.isActive = isActive;
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: user
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update user'
        });
    }
};

/**
 * Delete user
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete user'
        });
    }
};

const authService = require('../../auth/services/auth.service');

/**
 * Create a new admin or super_admin
 * POST /api/users/admin
 */
const createAdmin = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Validate required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, password, and role'
            });
        }

        // Ensure role is admin or super_admin
        if (!['admin', 'super_admin'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Role must be either admin or super_admin'
            });
        }

        const result = await authService.registerUser({ name, email, password, role });

        res.status(201).json({
            success: true,
            message: `${role} created successfully`,
            data: result
        });
    } catch (error) {
        console.error('Create admin error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create admin'
        });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
    // createAdmin
};
