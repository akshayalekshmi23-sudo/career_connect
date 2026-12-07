const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { getLocalFilePath } = require('../services/fileService');

const downloadResume = async (req, res, next) => {
  try {
    const { fileKey } = req.params;
    const user = req.user;

    if (!fileKey || typeof fileKey !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid resume file key.',
      });
    }

    let isAuthorized = false;
    let resumeRecord = null;

    if (user.role === 'student') {
      if (user.studentProfile?.resume?.fileKey === fileKey) {
        isAuthorized = true;
        resumeRecord = user.studentProfile.resume;
      } else {
        const studentApp = await Application.findOne({
          student: user._id,
          'resumeSnapshot.fileKey': fileKey,
        });
        if (studentApp) {
          isAuthorized = true;
          resumeRecord = studentApp.resumeSnapshot;
        }
      }
    }

    if (user.role === 'recruiter') {
      const recruiterJobs = await Job.find({ recruiter: user._id }).select('_id');
      const recruiterJobIds = recruiterJobs.map((j) => j._id);

      const relevantApplication = await Application.findOne({
        job: { $in: recruiterJobIds },
        $or: [
          { 'resumeSnapshot.fileKey': fileKey },
          { student: { $in: await User.find({ 'studentProfile.resume.fileKey': fileKey }).distinct('_id') } },
        ],
      });

      if (relevantApplication) {
        isAuthorized = true;
        resumeRecord = relevantApplication.resumeSnapshot;
      }
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to access or download this resume.',
      });
    }

    const filePath = getLocalFilePath(fileKey);

    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file not found on disk.',
      });
    }

    const originalFilename = resumeRecord?.originalName || path.basename(filePath);
    const mimeType = resumeRecord?.mimeType || 'application/pdf';

    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(originalFilename)}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const fileStream = fs.createReadStream(filePath);
    fileStream.on('error', (err) => {
      console.error('[Resume Stream Error]:', err.message);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: 'Error streaming file.' });
      }
    });

    fileStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

module.exports = { downloadResume };
