const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getMyJobs,
  getJobApplicants,
  getAllRecruiterApplications,
  updateRecruiterProfile,
} = require('../controllers/recruiterController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('recruiter'));

router.get('/dashboard', getDashboardStats);
router.get('/jobs', getMyJobs);
router.get('/jobs/:id/applications', getJobApplicants);
router.get('/applications', getAllRecruiterApplications);
router.patch('/profile', updateRecruiterProfile);

module.exports = router;
