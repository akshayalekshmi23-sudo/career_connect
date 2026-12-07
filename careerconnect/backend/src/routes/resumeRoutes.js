const express = require('express');
const router = express.Router();
const { downloadResume } = require('../controllers/resumeController');
const { authenticate } = require('../middleware/auth');

// Secure private resume download/streaming endpoint
router.get('/download/:fileKey', authenticate, downloadResume);

module.exports = router;
