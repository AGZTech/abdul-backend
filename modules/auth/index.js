const express = require('express');
const router = express.Router();
const authController = require('./controllers/auth.controller');
const { protect } = require('../../middlewares/auth');

/**
 * Auth Routes
 * Base path: /api/auth
 */

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

// Protected routes (require authentication)
router.get('/me', protect, authController.getMe);

module.exports = router;
