const express = require('express');
const { getSiteSettings, updateSiteSettings } = require('../controllers/settings.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

// Public route to view settings (Footer, Contact Us, etc.)
router.get('/', getSiteSettings);

// Protected admin route to update settings
router.put('/', protect, authorize('admin'), updateSiteSettings);

module.exports = router;

