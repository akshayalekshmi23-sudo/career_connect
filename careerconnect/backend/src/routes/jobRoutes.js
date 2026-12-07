const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  toggleJobStatus,
} = require('../controllers/jobController');
const { applyToJob } = require('../controllers/applicationController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

router.get('/', getJobs);
router.get('/:id', optionalAuth, getJobById);
router.post('/', authenticate, authorize('recruiter'), createJob);
router.patch('/:id', authenticate, authorize('recruiter'), updateJob);
router.delete('/:id', authenticate, authorize('recruiter'), deleteJob);
router.patch('/:id/toggle-status', authenticate, authorize('recruiter'), toggleJobStatus);
router.post('/:id/applications', authenticate, authorize('student'), applyToJob);

module.exports = router;
