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
  process.env.JWT_SECRET = 'multi_user_verification_jwt_secret_2026';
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

describe('Requirement 7: Comprehensive Multi-User Verification Tests', () => {
  let seethaCookie = '';
  let priyaCookie = '';
  let recruiter1Cookie = '';
  let recruiter2Cookie = '';
  let testJobId = '';

  // 1. Register Seetha with a unique email address
  it('1. Register Seetha with a unique email address', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Seetha R',
        email: 'seetha.r@adithyatech.edu',
        password: 'seethaSecurePassword123',
        confirmPassword: 'seethaSecurePassword123',
        role: 'student',
        college: 'Adithya Institute of Technology',
        degree: 'B.Tech Artificial Intelligence and Data Science',
        graduationYear: 2028,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.name).toBe('Seetha R');
    expect(res.body.user.email).toBe('seetha.r@adithyatech.edu');
    expect(res.body.user.studentProfile.college).toBe('Adithya Institute of Technology');
    expect(res.body.user.studentProfile.degree).toBe('B.Tech Artificial Intelligence and Data Science');
    expect(res.body.user.studentProfile.graduationYear).toBe(2028);

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    seethaCookie = cookies[0];
  });

  // 2. Log out Seetha
  it('2. Log out Seetha', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', seethaCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  // 3. Register Priya with another email address
  it('3. Register Priya with another email address', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Priya S',
        email: 'priya.s@engineering.edu',
        password: 'priyaSecurePassword456',
        confirmPassword: 'priyaSecurePassword456',
        role: 'student',
        college: 'Government College of Technology',
        degree: 'B.E. Computer Science and Engineering',
        graduationYear: 2027,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.name).toBe('Priya S');
    expect(res.body.user.email).toBe('priya.s@engineering.edu');
    expect(res.body.user.studentProfile.college).toBe('Government College of Technology');
    expect(res.body.user.studentProfile.degree).toBe('B.E. Computer Science and Engineering');
    expect(res.body.user.studentProfile.graduationYear).toBe(2027);

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    priyaCookie = cookies[0];
  });

  // 4. Log out Priya
  it('4. Log out Priya', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', priyaCookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  // 5. Log in as Seetha and verify that Seetha's profile appears
  it('5. Log in as Seetha and verify that Seetha profile appears', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'seetha.r@adithyatech.edu',
        password: 'seethaSecurePassword123',
      });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.name).toBe('Seetha R');
    expect(loginRes.body.user.email).toBe('seetha.r@adithyatech.edu');
    seethaCookie = loginRes.headers['set-cookie'][0];

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', seethaCookie);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Seetha R');
    expect(meRes.body.user.email).toBe('seetha.r@adithyatech.edu');
    expect(meRes.body.user.studentProfile.college).toBe('Adithya Institute of Technology');
  });

  // 6. Log out and log in as Priya
  it('6. Log out and log in as Priya', async () => {
    await request(app).post('/api/auth/logout').set('Cookie', seethaCookie);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'priya.s@engineering.edu',
        password: 'priyaSecurePassword456',
      });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.name).toBe('Priya S');
    expect(loginRes.body.user.email).toBe('priya.s@engineering.edu');
    priyaCookie = loginRes.headers['set-cookie'][0];
  });

  // 7. Verify that Priya's profile appears instead
  it("7. Verify that Priya's profile appears instead", async () => {
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', priyaCookie);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Priya S');
    expect(meRes.body.user.email).toBe('priya.s@engineering.edu');
    expect(meRes.body.user.studentProfile.college).toBe('Government College of Technology');
    expect(meRes.body.user.name).not.toBe('Seetha R');
    expect(meRes.body.user.name).not.toBe('Alex Johnson');
  });

  // 8. Verify that student application records remain separate
  it('8. Verify that student application records remain separate', async () => {
    // Register a recruiter and post a job first
    const recRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Kavitha M',
        email: 'kavitha@techcorp.com',
        password: 'recruiterPassword123',
        confirmPassword: 'recruiterPassword123',
        role: 'recruiter',
        companyName: 'TechCorp Solutions',
      });
    const recruiterCookie = recRes.headers['set-cookie'][0];

    const jobRes = await request(app)
      .post('/api/jobs')
      .set('Cookie', recruiterCookie)
      .send({
        title: 'Software Developer Intern',
        description: 'Great internship opportunity for students.',
        location: 'Coimbatore, India',
        workMode: 'Hybrid',
        employmentType: 'Internship',
        requiredSkills: ['JavaScript', 'React'],
      });
    testJobId = jobRes.body.job._id;

    // Attach sample resume metadata to Seetha directly in DB to allow applying
    const seethaUser = await User.findOne({ email: 'seetha.r@adithyatech.edu' });
    seethaUser.studentProfile.resume = {
      fileName: 'seetha_resume.pdf',
      originalName: 'Seetha_Resume.pdf',
      mimeType: 'application/pdf',
      size: 10240,
      storageDriver: 'local',
      fileUrl: '/api/resumes/download/seetha_resume.pdf',
      fileKey: 'seetha_resume.pdf',
    };
    await seethaUser.save();

    // Seetha applies for the job
    const applyRes = await request(app)
      .post(`/api/jobs/${testJobId}/applications`)
      .set('Cookie', seethaCookie)
      .send({ coverLetter: 'Interested in AI and software engineering.' });
    expect(applyRes.status).toBe(201);

    // Verify Seetha sees 1 application
    const seethaApps = await request(app)
      .get('/api/students/me/applications')
      .set('Cookie', seethaCookie);
    expect(seethaApps.status).toBe(200);
    expect(seethaApps.body.count).toBe(1);

    // Verify Priya sees 0 applications (application records are completely separate!)
    const priyaApps = await request(app)
      .get('/api/students/me/applications')
      .set('Cookie', priyaCookie);
    expect(priyaApps.status).toBe(200);
    expect(priyaApps.body.count).toBe(0);
  });

  // 9. Verify that duplicate email registration is rejected
  it('9. Verify that duplicate email registration is rejected', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Another Seetha',
        email: 'SEETHA.R@adithyatech.edu', // Case-insensitive duplicate check
        password: 'anotherPassword123',
        confirmPassword: 'anotherPassword123',
        role: 'student',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already exists/i);
  });

  // 10. Verify that incorrect passwords are rejected
  it('10. Verify that incorrect passwords are rejected', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'seetha.r@adithyatech.edu',
        password: 'WRONG_PASSWORD_xyz',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Invalid email or password.');
  });

  // 11. Verify that different recruiters can register and log in independently
  it('11. Verify that different recruiters can register and log in independently', async () => {
    // Recruiter 1: Sundar from Zoho
    const r1 = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sundar Pichai',
        email: 'sundar@zoho.com',
        password: 'recruiterPasswordA1',
        confirmPassword: 'recruiterPasswordA1',
        role: 'recruiter',
        companyName: 'Zoho Corporation',
      });
    expect(r1.status).toBe(201);
    expect(r1.body.user.name).toBe('Sundar Pichai');
    expect(r1.body.user.recruiterProfile.companyName).toBe('Zoho Corporation');
    recruiter1Cookie = r1.headers['set-cookie'][0];

    // Recruiter 2: Ananya from Infosys
    const r2 = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Ananya Sharma',
        email: 'ananya@infosys.com',
        password: 'recruiterPasswordB2',
        confirmPassword: 'recruiterPasswordB2',
        role: 'recruiter',
        companyName: 'Infosys Limited',
      });
    expect(r2.status).toBe(201);
    expect(r2.body.user.name).toBe('Ananya Sharma');
    expect(r2.body.user.recruiterProfile.companyName).toBe('Infosys Limited');
    recruiter2Cookie = r2.headers['set-cookie'][0];

    // Verify Recruiter 1 profile
    const meR1 = await request(app).get('/api/auth/me').set('Cookie', recruiter1Cookie);
    expect(meR1.body.user.recruiterProfile.companyName).toBe('Zoho Corporation');

    // Verify Recruiter 2 profile
    const meR2 = await request(app).get('/api/auth/me').set('Cookie', recruiter2Cookie);
    expect(meR2.body.user.recruiterProfile.companyName).toBe('Infosys Limited');

    // Cross-isolation: Recruiter 1 posts a job
    const jobR1 = await request(app)
      .post('/api/jobs')
      .set('Cookie', recruiter1Cookie)
      .send({
        title: 'Cloud Associate',
        description: 'Exciting role at Zoho.',
        location: 'Chennai, India',
        workMode: 'On-site',
        employmentType: 'Full-time',
        requiredSkills: ['Linux', 'Java'],
      });
    const zohoJobId = jobR1.body.job._id;

    // Recruiter 2 cannot edit or delete Recruiter 1's job
    const unauthorizedEdit = await request(app)
      .patch(`/api/jobs/${zohoJobId}`)
      .set('Cookie', recruiter2Cookie)
      .send({ title: 'Hacked Title' });
    expect(unauthorizedEdit.status).toBe(403);
  });
});
