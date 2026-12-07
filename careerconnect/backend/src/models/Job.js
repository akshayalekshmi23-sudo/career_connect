const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [150, 'Job title cannot exceed 150 characters'],
    index: true,
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [150, 'Company name cannot exceed 150 characters'],
    index: true,
  },
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recruiter is required'],
    index: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  responsibilities: [{
    type: String,
    trim: true,
  }],
  requiredSkills: [{
    type: String,
    trim: true,
    index: true,
  }],
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    index: true,
  },
  employmentType: {
    type: String,
    enum: {
      values: ['Internship', 'Full-time', 'Part-time', 'Contract'],
      message: 'Invalid employment type',
    },
    required: [true, 'Employment type is required'],
    index: true,
  },
  workMode: {
    type: String,
    enum: {
      values: ['Remote', 'Hybrid', 'On-site'],
      message: 'Invalid work mode',
    },
    required: [true, 'Work mode is required'],
    index: true,
  },
  salaryMin: {
    type: Number,
    min: [0, 'Minimum salary cannot be negative'],
    default: null,
  },
  salaryMax: {
    type: Number,
    min: [0, 'Maximum salary cannot be negative'],
    default: null,
  },
  stipend: {
    type: String,
    default: '',
    trim: true,
  },
  eligibilityCriteria: {
    type: String,
    default: '',
    trim: true,
  },
  experience: {
    type: String,
    default: 'Fresher / Any',
    trim: true,
  },
  applicationDeadline: {
    type: Date,
    required: [true, 'Application deadline is required'],
    index: true,
  },
  status: {
    type: String,
    enum: {
      values: ['Open', 'Closed'],
      message: 'Status must be Open or Closed',
    },
    default: 'Open',
    index: true,
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Text index for server-side full text search
JobSchema.index({
  title: 'text',
  companyName: 'text',
  description: 'text',
  requiredSkills: 'text',
  location: 'text',
}, {
  weights: {
    title: 10,
    companyName: 5,
    requiredSkills: 5,
    location: 3,
    description: 1,
  },
  name: 'JobTextIndex',
});

// Virtual helper for application count
JobSchema.virtual('applicationsCount', {
  ref: 'Application',
  localField: '_id',
  foreignField: 'job',
  count: true,
});

module.exports = mongoose.model('Job', JobSchema);
