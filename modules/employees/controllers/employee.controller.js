const Employee = require('../../../models/employee.model');

/**
 * Create a new employee
 * POST /api/employees
 */
const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName } = req.body;

        if (!firstName || !lastName) {
            return res.status(400).json({
                success: false,
                message: 'Please provide both first name and last name'
            });
        }

        const employee = await Employee.create({
            firstName,
            lastName
        });

        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            data: employee
        });
    } catch (error) {
        console.error('Create employee error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to create employee'
        });
    }
};

/**
 * Get all employees
 * GET /api/employees
 */
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: employees.length,
            data: employees
        });
    } catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch employees'
        });
    }
};

/**
 * Get single employee
 * GET /api/employees/:id
 */
const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            success: true,
            data: employee
        });
    } catch (error) {
        console.error('Get employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch employee'
        });
    }
};

/**
 * Update employee
 * PUT /api/employees/:id
 */
const updateEmployee = async (req, res) => {
    try {
        const { firstName, lastName } = req.body;

        let employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Update fields
        if (firstName) employee.firstName = firstName;
        if (lastName) employee.lastName = lastName;

        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Employee updated successfully',
            data: employee
        });
    } catch (error) {
        console.error('Update employee error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update employee'
        });
    }
};

/**
 * Delete employee
 * DELETE /api/employees/:id
 */
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Employee deleted successfully'
        });
    } catch (error) {
        console.error('Delete employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete employee'
        });
    }
};

module.exports = {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
