const express = require('express');
const router = express.Router();
const statsController = require('./controllers/stats.controller');
const { protect } = require('../../middlewares/auth');

/**
 * Stats Routes
 * Base path: /api/stats
 */

router.get('/dashboard', protect, statsController.getDashboardStats);
router.get('/employees', protect, statsController.getEmployeeStats);
router.get('/vehicles', protect, statsController.getVehicleStats);

module.exports = router;
