const User = require('../models/User');
const Application = require('../models/Application');
const { deleteLocalFile } = require('../services/fileService');

const calculateProfileCompletion = (user) => {
  const profile = user.studentProfile || {};
  let totalPoints = 0;
  let earnedPoints = 0;

  const checks = [
    { field: user.name, weight: 15 },
    { field: profile.college, weight: 15 },
    { field: profile.degree, weight: 15 },
    { field: profile.graduationYear, weight: 10 },
    { field: profile.phone, weight: 10 },
    { field: profile.skills && profile.skills.length > 0, weight: 15 },
    { field: profile.bio, weight: 10 },
    { field: profile.resume && profile.resume.fileKey, weight: 10 },
  ];

  checks.forEach((c) => {
    totalPoints += c.weight;
    if (c.field) earnedPoints += c.weight;
  });

  return Math.round((earnedPoints / totalPoints) * 100);
};

const getProfile = async (req, res, next) => {
  try {
    const completionPercentage = calculateProfileCompletion(req.user);
    return res.status(200).json({
      success: true,
      user: req.user,
      completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      phone,
      college,
      degree,
      department,
      graduationYear,
      skills,
      bio,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name && name.trim()) {
      user.name = name.trim();
    }

    if (!user.studentProfile) {
      user.studentProfile = {};
    }

    if (phone !== undefined) user.studentProfile.phone = String(phone).trim();
    if (college !== undefined) user.studentProfile.college = String(college).trim();
    if (degree !== undefined) user.studentProfile.degree = String(degree).trim();
    if (department !== undefined) user.studentProfile.department = String(department).trim();
    if (graduationYear !== undefined) {
      user.studentProfile.graduationYear = graduationYear ? Number(graduationYear) : null;
    }
    if (bio !== undefined) user.studentProfile.bio = String(bio).trim();

    if (skills !== undefined) {
      if (Array.isArray(skills)) {
        user.studentProfile.skills = skills.map((s) => String(s).trim()).filter(Boolean);
      } else if (typeof skills === 'string') {
        user.studentProfile.skills = skills.split(',').map((s) => s.trim()).filter(Boolean);
      }
    }

    await user.save();

    const completionPercentage = calculateProfileCompletion(user);

    return res.status(200).json({
      success: true,
      message: 'Student profile updated successfully.',
      user,
      completionPercentage,
    });
  } catch (error) {
    next(error);
  }
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please upload a PDF or DOCX file.',
      });
    }

    const user = await User.findById(req.user._id);

    if (user.studentProfile?.resume?.fileKey && user.studentProfile?.resume?.storageDriver === 'local') {
      deleteLocalFile(user.studentProfile.resume.fileKey);
    }

    const resumeMetadata = {
      fileName: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      storageDriver: 'local',
      fileUrl: `/api/resumes/download/${req.file.filename}`,
      fileKey: req.file.filename,
      uploadedAt: new Date(),
    };

    user.studentProfile.resume = resumeMetadata;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully.',
      resume: resumeMetadata,
      completionPercentage: calculateProfileCompletion(user),
    });
  } catch (error) {
    if (req.file && req.file.filename) {
      deleteLocalFile(req.file.filename);
    }
    next(error);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user.studentProfile?.resume?.fileKey && user.studentProfile?.resume?.storageDriver === 'local') {
      deleteLocalFile(user.studentProfile.resume.fileKey);
    }

    user.studentProfile.resume = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume removed successfully.',
      completionPercentage: calculateProfileCompletion(user),
    });
  } catch (error) {
    next(error);
  }
};

const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate({
        path: 'job',
        select: 'title companyName location employmentType workMode applicationDeadline status salaryMin salaryMax stipend',
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

const getStudentDashboard = async (req, res, next) => {
  try {
    const [applications, totalOpportunities] = await Promise.all([
      Application.find({ student: req.user._id })
        .populate({
          path: 'job',
          select: 'title companyName location employmentType workMode applicationDeadline status',
        })
        .sort({ createdAt: -1 }),
      require('../models/Job').countDocuments({ status: 'Open' }),
    ]);

    const stats = {
      totalApplications: applications.length,
      underReview: applications.filter((a) => a.status === 'Under Review').length,
      shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
      rejected: applications.filter((a) => a.status === 'Rejected').length,
      hired: applications.filter((a) => a.status === 'Hired').length,
      totalOpportunities,
      profileCompletion: calculateProfileCompletion(req.user),
    };

    return res.status(200).json({
      success: true,
      stats,
      recentApplications: applications.slice(0, 5),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadResume,
  deleteResume,
  getMyApplications,
  getStudentDashboard,
  calculateProfileCompletion,
};
