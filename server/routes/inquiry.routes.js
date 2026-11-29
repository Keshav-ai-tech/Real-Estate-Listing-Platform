const express = require('express');
const {
  createInquiry,
  getInquiries,
  updateInquiry,
  deleteInquiry
} = require('../controllers/inquiry.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router
  .route('/')
  .post(createInquiry)
  .get(protect, authorize('agent', 'admin'), getInquiries);

router
  .route('/:id')
  .put(protect, authorize('agent', 'admin'), updateInquiry)
  .delete(protect, authorize('admin'), deleteInquiry);

module.exports = router;
