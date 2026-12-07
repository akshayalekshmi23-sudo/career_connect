const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ResumeSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  storageDriver: { type: String, enum: ['local', 'cloudinary'], default: 'local' },
  fileUrl: { type: String, required: true },
  fileKey: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false });

const StudentProfileSchema = new mongoose.Schema({
  phone: { type: String, default: '' },
  college: { type: String, default: '' },
  degree: { type: String, default: '' },
  department: { type: String, default: '' },
  graduationYear: { type: Number },
  skills: [{ type: String, trim: true }],
  bio: { type: String, default: '' },
  resume: { type: ResumeSchema, default: null },
}, { _id: false });

const RecruiterProfileSchema = new mongoose.Schema({
  companyName: { type: String, default: '' },
  companyWebsite: { type: String, default: '' },
  companyDescription: { type: String, default: '' },
  designation: { type: String, default: '' },
  location: { type: String, default: '' },
}, { _id: false });

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    index: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: true, // We will manually omit via toJSON
  },
  role: {
    type: String,
    enum: {
      values: ['student', 'recruiter'],
      message: 'Role must be either student or recruiter',
    },
    required: [true, 'Role is required'],
    immutable: true, // Prevent role escalation
  },
  studentProfile: {
    type: StudentProfileSchema,
    default: () => ({}),
  },
  recruiterProfile: {
    type: RecruiterProfileSchema,
    default: () => ({}),
  },
  passwordResetToken: { type: String, default: null },
  passwordResetExpires: { type: Date, default: null },
}, {
  timestamps: true,
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password || !candidatePassword) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// Safe JSON serialization (strip password, tokens, internals)
UserSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.passwordResetToken;
  delete user.passwordResetExpires;
  delete user.__v;
  return user;
};

module.exports = mongoose.model('User', UserSchema);
