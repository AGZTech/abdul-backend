const express = require('express');
const router = express.Router();
const serviceEntryController = require('./controllers/serviceEntry.controller');
const { protect } = require('../../middlewares/auth');

/**
 * Service Entry Routes
 * Base path: /api/service-entries
 */

router.post('/', protect, serviceEntryController.createServiceEntry);
router.get('/', protect, serviceEntryController.getAllServiceEntries);
router.get('/:id', protect, serviceEntryController.getServiceEntryById);
router.put('/:id', protect, serviceEntryController.updateServiceEntry);
router.delete('/:id', protect, serviceEntryController.deleteServiceEntry);

module.exports = router;
