const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadResume,
  deleteResume,
  getMyApplications,
  getStudentDashboard,
} = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadResume: uploadMiddleware } = require('../services/fileService');

router.use(authenticate, authorize('student'));

router.get('/me', getProfile);
router.patch('/me', updateProfile);
router.post('/me/resume', uploadMiddleware.single('resume'), uploadResume);
router.delete('/me/resume', deleteResume);
router.get('/me/applications', getMyApplications);
router.get('/me/dashboard', getStudentDashboard);

module.exports = router;
