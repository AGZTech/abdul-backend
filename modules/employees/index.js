const express = require('express');
const router = express.Router();
const employeeController = require('./controllers/employee.controller');
const { protect } = require('../../middlewares/auth');

/**
 * Employee Routes
 * Base path: /api/employees
 */

// Public routes (as implied by "onboarding" which often happens before auth, 
// BUT "assigned for this" implies an internal tool. 
// User said "assigned for this give plus button to add that employee" -> likely authenticated user doing the adding.
// I will protect them by default to be safe, as it modifies data.
// If user wants public, they can ask.

router.post('/', protect, employeeController.createEmployee);
router.get('/', protect, employeeController.getAllEmployees);
router.get('/:id', protect, employeeController.getEmployeeById);
router.put('/:id', protect, employeeController.updateEmployee);
router.delete('/:id', protect, employeeController.deleteEmployee);

module.exports = router;
