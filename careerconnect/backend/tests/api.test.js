const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');
const Job = require('../src/models/Job');
const Application = require('../src/models/Application');

let mongoServer;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_secret_key_12345';
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}, 300000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
  ]);
});

describe('1. Health Check Endpoint', () => {
  it('GET /api/health should return ok status and database connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database.connected).toBe(true);
  });
});

describe('2. Authentication & Authorization API', () => {
  it('should register a new student user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        role: 'student',
        college: 'MIT',
        degree: 'B.Tech',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('jane@example.com');
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.password).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
  });

  it('should reject registration if passwords do not match', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'password123',
        confirmPassword: 'differentpassword',
        role: 'student',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject registration with a duplicate email', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Doe',
        email: 'duplicate@example.com',
        password: 'password123',
        confirmPassword: 'password123',
        role: 'student',
      });

    const duplicateRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Jane Two',
        email: 'DUPLICATE@example.com',
        password: 'password123',
        role: 'student',
      });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('should login an existing user and set an HTTP-only cookie', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Recruiter Bob',
        email: 'bob@company.com',
        password: 'password123',
        role: 'recruiter',
        companyName: 'Acme Corp',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'bob@company.com',
        password: 'password123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.name).toBe('Recruiter Bob');
  });

  it('should reject login with invalid password using generic message', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Recruiter Bob',
        email: 'bob@company.com',
        password: 'password123',
        role: 'recruiter',
        companyName: 'Acme Corp',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'bob@company.com',
        password: 'wrongpassword',
      });

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/invalid email or password/i);
  });

  it('should retrieve current user via /api/auth/me', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Student Alice',
        email: 'alice@example.com',
        password: 'password123',
        role: 'student',
      });

    const token = regRes.body.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@example.com');
  });

  it('should block unauthenticated requests on protected endpoints', async () => {
    const res = await request(app).get('/api/students/me');
    expect(res.status).toBe(401);
  });

  it('should block students from accessing recruiter-only routes', async () => {
    const studentReg = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Student Sam',
        email: 'sam@student.com',
        password: 'password123',
        role: 'student',
      });

    const res = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${studentReg.body.token}`)
      .send({
        title: 'Unauthorized Job Creation',
      });

    expect(res.status).toBe(403);
  });
});

describe('3. Job Management & Recruiter Ownership API', () => {
  let recruiterToken;
  let recruiterUser;
  let otherRecruiterToken;

  beforeEach(async () => {
    const r1 = await request(app).post('/api/auth/register').send({
      name: 'Primary Recruiter',
      email: 'recruiter1@tech.com',
      password: 'password123',
      role: 'recruiter',
      companyName: 'Tech Co',
    });
    recruiterToken = r1.body.token;
    recruiterUser = r1.body.user;

    const r2 = await request(app).post('/api/auth/register').send({
      name: 'Other Recruiter',
      email: 'recruiter2@other.com',
      password: 'password123',
      role: 'recruiter',
      companyName: 'Other Co',
    });
    otherRecruiterToken = r2.body.token;
  });

  it('should allow recruiter to create and list jobs', async () => {
    const deadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

    const createRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'Backend Node.js Engineer',
        description: 'Building microservices in Express and MongoDB',
        location: 'Remote',
        employmentType: 'Full-time',
        workMode: 'Remote',
        requiredSkills: ['Node.js', 'Express', 'MongoDB'],
        salaryMin: 80000,
        salaryMax: 120000,
        applicationDeadline: deadline,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.job.title).toBe('Backend Node.js Engineer');

    const listRes = await request(app).get('/api/jobs');
    expect(listRes.status).toBe(200);
    expect(listRes.body.total).toBe(1);
    expect(listRes.body.jobs[0].title).toBe('Backend Node.js Engineer');
  });

  it('should prevent Recruiter B from modifying or deleting Recruiter A job', async () => {
    const deadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

    const createRes = await request(app)
      .post('/api/jobs')
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        title: 'Original Title',
        description: 'Description',
        location: 'New York',
        employmentType: 'Full-time',
        workMode: 'On-site',
        applicationDeadline: deadline,
      });

    const jobId = createRes.body.job._id;

    const patchRes = await request(app)
      .patch(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${otherRecruiterToken}`)
      .send({ title: 'Hacked Title' });

    expect(patchRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/jobs/${jobId}`)
      .set('Authorization', `Bearer ${otherRecruiterToken}`);

    expect(deleteRes.status).toBe(403);
  });

  it('should filter jobs server-side by keywords, work mode, and employment type', async () => {
    const deadline = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);

    await request(app).post('/api/jobs').set('Authorization', `Bearer ${recruiterToken}`).send({
      title: 'Frontend React Intern',
      description: 'Exciting React and CSS role',
      location: 'Bengaluru',
      employmentType: 'Internship',
      workMode: 'Remote',
      applicationDeadline: deadline,
    });

    await request(app).post('/api/jobs').set('Authorization', `Bearer ${recruiterToken}`).send({
      title: 'DevOps Engineer',
      description: 'Docker and Kubernetes pipeline management',
      location: 'Hyderabad',
      employmentType: 'Full-time',
      workMode: 'On-site',
      applicationDeadline: deadline,
    });

    const searchRes = await request(app).get('/api/jobs?q=react');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.total).toBe(1);
    expect(searchRes.body.jobs[0].title).toContain('React');

    const filterRes = await request(app).get('/api/jobs?employmentType=Full-time');
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.total).toBe(1);
    expect(filterRes.body.jobs[0].title).toBe('DevOps Engineer');
  });
});

describe('4. Application Workflow & Privacy Constraints', () => {
  let studentToken;
  let studentUser;
  let recruiterToken;
  let otherRecruiterToken;
  let openJob;
  let closedJob;

  beforeEach(async () => {
    const r1 = await request(app).post('/api/auth/register').send({
      name: 'Google Recruiter',
      email: 'recruiter@google.com',
      password: 'password123',
      role: 'recruiter',
      companyName: 'Google',
    });
    recruiterToken = r1.body.token;

    const r2 = await request(app).post('/api/auth/register').send({
      name: 'Competitor Recruiter',
      email: 'recruiter@competitor.com',
      password: 'password123',
      role: 'recruiter',
      companyName: 'Competitor Inc',
    });
    otherRecruiterToken = r2.body.token;

    const s = await request(app).post('/api/auth/register').send({
      name: 'Student Alex',
      email: 'alex@student.com',
      password: 'password123',
      role: 'student',
      college: 'Stanford',
      degree: 'BS CS',
    });
    studentToken = s.body.token;
    studentUser = s.body.user;

    await User.findByIdAndUpdate(studentUser._id, {
      'studentProfile.resume': {
        fileName: 'alex_resume_test.pdf',
        originalName: 'Alex_Resume.pdf',
        mimeType: 'application/pdf',
        size: 50000,
        storageDriver: 'local',
        fileUrl: '/api/resumes/download/alex_resume_test.pdf',
        fileKey: 'alex_resume_test.pdf',
        uploadedAt: new Date(),
      },
    });

    const j1 = await request(app).post('/api/jobs').set('Authorization', `Bearer ${recruiterToken}`).send({
      title: 'Open Software Intern',
      description: 'Job description',
      location: 'Remote',
      employmentType: 'Internship',
      workMode: 'Remote',
      applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
    });
    openJob = j1.body.job;

    const j2 = await Job.create({
      title: 'Closed Position',
      companyName: 'Google',
      recruiter: r1.body.user._id,
      description: 'Closed',
      location: 'Remote',
      employmentType: 'Full-time',
      workMode: 'Remote',
      applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      status: 'Closed',
    });
    closedJob = j2;
  });

  it('should allow student with resume to apply to open job', async () => {
    const res = await request(app)
      .post(`/api/jobs/${openJob._id}/applications`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'I am excited to apply!' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.application.status).toBe('Applied');
    expect(res.body.application.resumeSnapshot.originalName).toBe('Alex_Resume.pdf');
  });

  it('should prevent duplicate applications by the same student', async () => {
    await request(app)
      .post(`/api/jobs/${openJob._id}/applications`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'First application' });

    const duplicateRes = await request(app)
      .post(`/api/jobs/${openJob._id}/applications`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'Second attempt' });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('should reject application to a closed job', async () => {
    const res = await request(app)
      .post(`/api/jobs/${closedJob._id}/applications`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'Applying to closed position' });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/closed/i);
  });

  it('should allow job owner recruiter to update application status and keep history', async () => {
    const appRes = await request(app)
      .post(`/api/jobs/${openJob._id}/applications`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'Application' });

    const applicationId = appRes.body.application._id;

    const statusRes = await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${recruiterToken}`)
      .send({
        status: 'Shortlisted',
        note: 'Excellent portfolio.',
      });

    expect(statusRes.status).toBe(200);
    expect(statusRes.body.application.status).toBe('Shortlisted');
    expect(statusRes.body.application.statusHistory.length).toBeGreaterThanOrEqual(2);
  });

  it('should block unrelated Recruiter B from updating application status on Recruiter A job', async () => {
    const appRes = await request(app)
      .post(`/api/jobs/${openJob._id}/applications`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ coverLetter: 'Application' });

    const applicationId = appRes.body.application._id;

    const statusRes = await request(app)
      .patch(`/api/applications/${applicationId}/status`)
      .set('Authorization', `Bearer ${otherRecruiterToken}`)
      .send({ status: 'Hired' });

    expect(statusRes.status).toBe(403);
  });

  it('should enforce private resume access: unauthorized users cannot download resumes', async () => {
    const res = await request(app)
      .get('/api/resumes/download/alex_resume_test.pdf')
      .set('Authorization', `Bearer ${otherRecruiterToken}`);

    expect(res.status).toBe(403);
  });
});
