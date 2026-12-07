const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');

const getDashboardStats = async (req, res, next) => {
  try {
    const recruiterId = req.user._id;

    const recruiterJobs = await Job.find({ recruiter: recruiterId }).select('_id status title createdAt');
    const jobIds = recruiterJobs.map((j) => j._id);

    const openJobsCount = recruiterJobs.filter((j) => j.status === 'Open').length;
    const closedJobsCount = recruiterJobs.filter((j) => j.status === 'Closed').length;

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('student', 'name email studentProfile')
      .populate('job', 'title status')
      .sort({ createdAt: -1 });

    const totalApplications = applications.length;
    const appliedCount = applications.filter((a) => a.status === 'Applied').length;
    const underReviewCount = applications.filter((a) => a.status === 'Under Review').length;
    const shortlistedCount = applications.filter((a) => a.status === 'Shortlisted').length;
    const hiredCount = applications.filter((a) => a.status === 'Hired').length;
    const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;

    const stats = {
      totalJobs: recruiterJobs.length,
      openJobs: openJobsCount,
      closedJobs: closedJobsCount,
      totalApplications,
      awaitingReview: appliedCount + underReviewCount,
      shortlisted: shortlistedCount,
      hired: hiredCount,
      rejected: rejectedCount,
    };

    return res.status(200).json({
      success: true,
      stats,
      recentApplications: applications.slice(0, 6),
      recentJobs: recruiterJobs.slice(0, 5),
    });
  } catch (error) {
    next(error);
  }
};

const getMyJobs = async (req, res, next) => {
  try {
    const { q, status, page = 1, limit = 10 } = req.query;
    const query = { recruiter: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: regex }, { location: regex }, { employmentType: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [total, jobs] = await Promise.all([
      Job.countDocuments(query),
      Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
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

    const enrichedJobs = jobs.map((j) => ({
      ...j,
      applicationsCount: countsMap[j._id.toString()] || 0,
    }));

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      jobs: enrichedJobs,
    });
  } catch (error) {
    next(error);
  }
};

const getJobApplicants = async (req, res, next) => {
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
        message: 'Forbidden: You do not have permission to view applicants for this job.',
      });
    }

    const { status, q } = req.query;
    const query = { job: job._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('student', 'name email studentProfile')
      .populate('job', 'title status')
      .sort({ createdAt: -1 });

    let filtered = applications;
    if (q && q.trim()) {
      const term = q.trim().toLowerCase();
      filtered = applications.filter((app) => {
        const nameMatch = app.student?.name?.toLowerCase().includes(term);
        const emailMatch = app.student?.email?.toLowerCase().includes(term);
        const collegeMatch = app.student?.studentProfile?.college?.toLowerCase().includes(term);
        const skillsMatch = app.student?.studentProfile?.skills?.some((s) => s.toLowerCase().includes(term));
        return nameMatch || emailMatch || collegeMatch || skillsMatch;
      });
    }

    return res.status(200).json({
      success: true,
      job: {
        _id: job._id,
        title: job.title,
        status: job.status,
      },
      count: filtered.length,
      applications: filtered,
    });
  } catch (error) {
    next(error);
  }
};

const getAllRecruiterApplications = async (req, res, next) => {
  try {
    const { status, q, page = 1, limit = 20 } = req.query;

    const recruiterJobs = await Job.find({ recruiter: req.user._id }).select('_id');
    const jobIds = recruiterJobs.map((j) => j._id);

    const query = { job: { $in: jobIds } };
    if (status && status !== 'all') {
      query.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [total, applications] = await Promise.all([
      Application.countDocuments(query),
      Application.find(query)
        .populate('student', 'name email studentProfile')
        .populate('job', 'title status employmentType location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

const updateRecruiterProfile = async (req, res, next) => {
  try {
    const {
      name,
      companyName,
      companyWebsite,
      companyDescription,
      designation,
      location,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (name && name.trim()) user.name = name.trim();
    if (!user.recruiterProfile) user.recruiterProfile = {};

    if (companyName !== undefined) user.recruiterProfile.companyName = companyName.trim();
    if (companyWebsite !== undefined) user.recruiterProfile.companyWebsite = companyWebsite.trim();
    if (companyDescription !== undefined) user.recruiterProfile.companyDescription = companyDescription.trim();
    if (designation !== undefined) user.recruiterProfile.designation = designation.trim();
    if (location !== undefined) user.recruiterProfile.location = location.trim();

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Recruiter profile updated successfully.',
      user,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getMyJobs,
  getJobApplicants,
  getAllRecruiterApplications,
  updateRecruiterProfile,
};
