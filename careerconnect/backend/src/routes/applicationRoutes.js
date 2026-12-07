const express = require('express');
const router = express.Router();
const {
  getApplicationById,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/:id', authenticate, getApplicationById);
router.patch('/:id/status', authenticate, authorize('recruiter'), updateApplicationStatus);

module.exports = router;
