const mongoose = require('mongoose');

/**
 * Employee Schema
 * Stores basic employee information
 */
const employeeSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: [true, 'First name is required'],
            trim: true,
            maxlength: [50, 'First name cannot exceed 50 characters']
        },
        lastName: {
            type: String,
            required: [true, 'Last name is required'],
            trim: true,
            maxlength: [50, 'Last name cannot exceed 50 characters']
        }
    },
    {
        timestamps: true
    }
);

// Index for search/sorting if needed later
employeeSchema.index({ firstName: 1, lastName: 1 });

const Employee = mongoose.model('Employee', employeeSchema);

module.exports = Employee;
