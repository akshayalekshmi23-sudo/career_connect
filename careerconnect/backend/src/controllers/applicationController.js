const Application = require('../models/Application');
const Job = require('../models/Job');

const applyToJob = async (req, res, next) => {
  try {
    const jobId = req.params.id;
    const student = req.user;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    if (job.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'This job opportunity is currently closed and no longer accepting applications.',
      });
    }

    if (job.applicationDeadline && new Date() > new Date(job.applicationDeadline)) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this position has passed.',
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      student: student._id,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted an application for this position.',
      });
    }

    const profileResume = student.studentProfile?.resume;
    if (!profileResume || !profileResume.fileKey) {
      return res.status(400).json({
        success: false,
        message: 'You must upload a resume in your profile before applying for jobs.',
      });
    }

    const resumeSnapshot = {
      fileName: profileResume.fileName,
      originalName: profileResume.originalName,
      mimeType: profileResume.mimeType,
      size: profileResume.size,
      storageDriver: profileResume.storageDriver || 'local',
      fileUrl: profileResume.fileUrl,
      fileKey: profileResume.fileKey,
      uploadedAt: profileResume.uploadedAt || new Date(),
    };

    const { coverLetter } = req.body;

    const application = await Application.create({
      student: student._id,
      job: job._id,
      resumeSnapshot,
      coverLetter: coverLetter ? String(coverLetter).trim() : '',
      status: 'Applied',
      statusHistory: [
        {
          status: 'Applied',
          changedBy: student._id,
          note: 'Application submitted by candidate.',
          timestamp: new Date(),
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: 'Your application has been submitted successfully!',
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already submitted an application for this position.',
      });
    }
    next(error);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('student', 'name email studentProfile')
      .populate('job', 'title companyName location recruiter status employmentType');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const isStudentApplicant = application.student._id.toString() === req.user._id.toString();
    const isJobRecruiter = application.job.recruiter.toString() === req.user._id.toString();

    if (!isStudentApplicant && !isJobRecruiter) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not have permission to view this application.',
      });
    }

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    const allowedStatuses = ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Hired'];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}`,
      });
    }

    const application = await Application.findById(req.params.id).populate('job', 'recruiter title');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own the job listing associated with this application.',
      });
    }

    application.status = status;
    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: note ? String(note).trim() : `Status updated to ${status}`,
      timestamp: new Date(),
    });

    await application.save();

    return res.status(200).json({
      success: true,
      message: `Application status updated to '${status}'.`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyToJob,
  getApplicationById,
  updateApplicationStatus,
};
