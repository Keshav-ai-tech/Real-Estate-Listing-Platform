const express = require('express');
const {
  getAdminStats,
  getAllAgents,
  createAgent,
  updateAgentStatus,
  updateAgentProfile,
  deleteAgent,
  getAllUsers,
  updateUser,
  deleteUser,
  changeAdminPassword,
  updateAdminProfile,
  getAllProperties,
  togglePropertyFeatured,
  deletePropertyAdmin
} = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const { getSiteSettings, updateSiteSettings } = require('../controllers/settings.controller');

const router = express.Router();

// Apply protect & authorize('admin') to all routes in this router
router.use(protect);
router.use(authorize('admin'));

// Stats
router.get('/stats', getAdminStats);

// Site Settings Management
router.get('/settings', getSiteSettings);
router.put('/settings', updateSiteSettings);

// Agent Management
router.get('/agents', getAllAgents);
router.post('/agents', upload.single('photo'), createAgent);
router.put('/agents/:id/status', updateAgentStatus);
router.put('/agents/:id', upload.single('photo'), updateAgentProfile);
router.delete('/agents/:id', deleteAgent);

// Admin Profile & Photo Upload
router.put('/profile', upload.single('photo'), updateAdminProfile);

// User Management
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Password Change
router.put('/password', changeAdminPassword);

// Property Moderation
router.get('/properties', getAllProperties);
router.put('/properties/:id/featured', togglePropertyFeatured);
router.delete('/properties/:id', deletePropertyAdmin);

module.exports = router;

