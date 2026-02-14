const express = require('express');
const router = express.Router();
const usersController = require('./controllers/users.controller');
const { protect, authorize } = require('../../middlewares/auth');

/**
 * Users Routes
 * Base path: /api/users
 * All routes require authentication
 */

router.get('/', protect, usersController.getAllUsers);
router.get('/:id', protect, usersController.getUserById);
router.put('/:id', protect, usersController.updateUser);
router.delete('/:id', protect, authorize('admin', 'super_admin'), usersController.deleteUser);
// router.post('/admin', protect, authorize('super_admin'), usersController.createAdmin);

module.exports = router;
