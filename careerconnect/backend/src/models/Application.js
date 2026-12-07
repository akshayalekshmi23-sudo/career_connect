const mongoose = require('mongoose');

const StatusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Hired'],
    required: true,
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  note: {
    type: String,
    trim: true,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

const ApplicationResumeSnapshotSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  storageDriver: { type: String, enum: ['local', 'cloudinary'], default: 'local' },
  fileUrl: { type: String, required: true },
  fileKey: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false });

const ApplicationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student reference is required'],
    index: true,
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job reference is required'],
    index: true,
  },
  resumeSnapshot: {
    type: ApplicationResumeSnapshotSchema,
    required: [true, 'Resume snapshot is required'],
  },
  coverLetter: {
    type: String,
    trim: true,
    maxlength: [2000, 'Cover letter cannot exceed 2000 characters'],
    default: '',
  },
  status: {
    type: String,
    enum: {
      values: ['Applied', 'Under Review', 'Shortlisted', 'Rejected', 'Hired'],
      message: 'Invalid application status',
    },
    default: 'Applied',
    index: true,
  },
  statusHistory: [StatusHistorySchema],
}, {
  timestamps: true,
});

// Compound unique index ensuring a student can apply to a specific job only once
ApplicationSchema.index({ student: 1, job: 1 }, { unique: true });
ApplicationSchema.index({ job: 1, status: 1 });
ApplicationSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model('Application', ApplicationSchema);
