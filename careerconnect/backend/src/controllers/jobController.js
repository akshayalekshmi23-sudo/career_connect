const Job = require('../models/Job');
const Application = require('../models/Application');

const getJobs = async (req, res, next) => {
  try {
    const {
      q,
      employmentType,
      workMode,
      location,
      skills,
      minSalary,
      maxSalary,
      status = 'Open',
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (q && q.trim()) {
      const searchRegex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { title: searchRegex },
        { companyName: searchRegex },
        { location: searchRegex },
        { description: searchRegex },
        { requiredSkills: { $in: [searchRegex] } },
      ];
    }

    if (employmentType && employmentType !== 'all') {
      query.employmentType = employmentType;
    }

    if (workMode && workMode !== 'all') {
      query.workMode = workMode;
    }

    if (location && location.trim() && !q) {
      query.location = new RegExp(location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }

    if (skills && skills.trim()) {
      const skillsArray = skills.split(',').map((s) => new RegExp(`^${s.trim()}$`, 'i'));
      query.requiredSkills = { $in: skillsArray };
    }

    if (minSalary) {
      query.salaryMin = { $gte: Number(minSalary) };
    }
    if (maxSalary) {
      query.salaryMax = { $lte: Number(maxSalary) };
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'salary') {
      sortOptions = { salaryMin: -1, salaryMax: -1 };
    } else if (sort === 'deadline') {
      sortOptions = { applicationDeadline: 1 };
    } else if (sort === 'oldest') {
      sortOptions = { createdAt: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [total, jobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query)
        .populate('recruiter', 'name email recruiterProfile')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
    ]);

    const jobIds = jobs.map((j) => j._id);
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: '$job', count: { $sum: 1 } } },
    ]);
    const countsMap = {};
    counts.forEach((c) => {
      countsMap[c._id.toString()] = c.count;
    });

    const enrichedJobs = jobs.map((job) => ({
      ...job,
      applicationsCount: countsMap[job._id.toString()] || 0,
    }));

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      limit: limitNum,
      jobs: enrichedJobs,
    });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'recruiter',
      'name email recruiterProfile'
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    const applicationsCount = await Application.countDocuments({ job: job._id });

    let hasApplied = false;
    let studentApplication = null;
    if (req.user && req.user.role === 'student') {
      studentApplication = await Application.findOne({
        job: job._id,
        student: req.user._id,
      }).select('status createdAt');
      hasApplied = Boolean(studentApplication);
    }

    return res.status(200).json({
      success: true,
      job: {
        ...job.toJSON(),
        applicationsCount,
        hasApplied,
        studentApplication,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    const {
      title,
      companyName,
      description,
      responsibilities,
      requiredSkills,
      location,
      employmentType,
      workMode,
      salaryMin,
      salaryMax,
      stipend,
      eligibilityCriteria,
      experience,
      applicationDeadline,
    } = req.body;

    if (!title || !description || !location || !employmentType || !workMode || !applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, location, employment type, work mode, and application deadline are required.',
      });
    }

    const deadline = new Date(applicationDeadline);
    if (isNaN(deadline.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application deadline date format.',
      });
    }

    const effectiveCompanyName = companyName?.trim() || req.user.recruiterProfile?.companyName || 'Confidential';

    let parsedSkills = [];
    if (Array.isArray(requiredSkills)) {
      parsedSkills = requiredSkills.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof requiredSkills === 'string') {
      parsedSkills = requiredSkills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    let parsedResponsibilities = [];
    if (Array.isArray(responsibilities)) {
      parsedResponsibilities = responsibilities.map((r) => String(r).trim()).filter(Boolean);
    } else if (typeof responsibilities === 'string') {
      parsedResponsibilities = responsibilities.split('\n').map((r) => r.trim()).filter(Boolean);
    }

    const job = await Job.create({
      title: title.trim(),
      companyName: effectiveCompanyName,
      recruiter: req.user._id,
      description: description.trim(),
      responsibilities: parsedResponsibilities,
      requiredSkills: parsedSkills,
      location: location.trim(),
      employmentType,
      workMode,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      stipend: stipend ? String(stipend).trim() : '',
      eligibilityCriteria: eligibilityCriteria ? String(eligibilityCriteria).trim() : '',
      experience: experience ? String(experience).trim() : 'Fresher / Any',
      applicationDeadline: deadline,
      status: 'Open',
    });

    return res.status(201).json({
      success: true,
      message: 'Job opportunity created successfully!',
      job,
    });
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this job listing and cannot edit it.',
      });
    }

    const allowedUpdates = [
      'title',
      'companyName',
      'description',
      'responsibilities',
      'requiredSkills',
      'location',
      'employmentType',
      'workMode',
      'salaryMin',
      'salaryMax',
      'stipend',
      'eligibilityCriteria',
      'experience',
      'applicationDeadline',
      'status',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'requiredSkills' && typeof req.body[field] === 'string') {
          job[field] = req.body[field].split(',').map((s) => s.trim()).filter(Boolean);
        } else if (field === 'responsibilities' && typeof req.body[field] === 'string') {
          job[field] = req.body[field].split('\n').map((r) => r.trim()).filter(Boolean);
        } else {
          job[field] = req.body[field];
        }
      }
    });

    await job.save();

    return res.status(200).json({
      success: true,
      message: 'Job listing updated successfully.',
      job,
    });
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this job listing and cannot delete it.',
      });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job listing and related applications have been deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

const toggleJobStatus = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job listing not found.',
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this job listing.',
      });
    }

    job.status = job.status === 'Open' ? 'Closed' : 'Open';
    await job.save();

    return res.status(200).json({
      success: true,
      message: `Job has been marked as ${job.status}.`,
      status: job.status,
      job,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  toggleJobStatus,
};
