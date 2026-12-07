require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

const seedData = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await connectDB();

    console.log('[Seed] Clearing existing demo collections...');
    await Promise.all([
      User.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
    ]);

    console.log('[Seed] Creating demo users...');
    
    const studentUser = await User.create({
      name: 'Alex Johnson',
      email: 'student@careerconnect.dev',
      password: 'password123',
      role: 'student',
      studentProfile: {
        phone: '+1 (555) 234-5678',
        college: 'State Institute of Technology',
        degree: 'Bachelor of Science',
        department: 'Computer Science & Engineering',
        graduationYear: 2026,
        skills: ['React', 'JavaScript', 'Node.js', 'Express', 'MongoDB', 'Git', 'TailwindCSS', 'Python'],
        bio: 'Passionate computer science student specializing in modern web applications, scalable backends, and user-centric frontend experiences.',
        resume: {
          fileName: 'demo_alex_johnson_resume.pdf',
          originalName: 'Alex_Johnson_Resume.pdf',
          mimeType: 'application/pdf',
          size: 145020,
          storageDriver: 'local',
          fileUrl: '/api/resumes/download/demo_alex_johnson_resume.pdf',
          fileKey: 'demo_alex_johnson_resume.pdf',
          uploadedAt: new Date(),
        },
      },
    });

    const recruiterGoogle = await User.create({
      name: 'Sarah Mitchell',
      email: 'recruiter@google.com',
      password: 'password123',
      role: 'recruiter',
      recruiterProfile: {
        companyName: 'Google Cloud Platform',
        companyWebsite: 'https://cloud.google.com',
        companyDescription: 'Pioneering cloud computing solutions and AI technologies powering enterprises worldwide.',
        designation: 'Senior Talent Acquisition Partner',
        location: 'Mountain View, CA & Bengaluru, India',
      },
    });

    const recruiterMicrosoft = await User.create({
      name: 'David Chen',
      email: 'recruiter@microsoft.com',
      password: 'password123',
      role: 'recruiter',
      recruiterProfile: {
        companyName: 'Microsoft Azure',
        companyWebsite: 'https://azure.microsoft.com',
        companyDescription: 'Empowering every person and every organization on the planet to achieve more.',
        designation: 'Lead University Recruiter',
        location: 'Redmond, WA & Hyderabad, India',
      },
    });

    console.log('[Seed] Creating demo job opportunities...');
    const futureDate = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const jobs = await Job.create([
      {
        title: 'Full-Stack Software Engineering Intern',
        companyName: 'Google Cloud Platform',
        recruiter: recruiterGoogle._id,
        description: 'Join Google Cloud Platform as an engineering intern. You will design, build, and deploy mission-critical microservices and responsive web consoles used by millions of developers globally.',
        responsibilities: [
          'Collaborate with senior engineers to implement scalable RESTful APIs',
          'Build clean, accessible UI components in React and TypeScript',
          'Write comprehensive unit and integration tests',
          'Participate in sprint planning, code reviews, and architectural discussions',
        ],
        requiredSkills: ['React', 'Node.js', 'JavaScript', 'MongoDB', 'REST APIs', 'Git'],
        location: 'Bengaluru / Remote',
        employmentType: 'Internship',
        workMode: 'Hybrid',
        salaryMin: 45000,
        salaryMax: 70000,
        stipend: '₹55,000 / month',
        eligibilityCriteria: 'B.Tech / B.E. / M.C.A students graduating in 2025 or 2026. Minimum 7.5 CGPA.',
        experience: 'Fresher / Student',
        applicationDeadline: futureDate(45),
        status: 'Open',
      },
      {
        title: 'Frontend React Developer',
        companyName: 'Google Cloud Platform',
        recruiter: recruiterGoogle._id,
        description: 'We are seeking a talented Frontend Engineer passionate about high-performance web applications, fluid micro-interactions, and pristine design systems.',
        responsibilities: [
          'Develop reusable components using modern React patterns',
          'Optimize web applications for maximum speed and scalability across mobile and desktop',
          'Ensure strict adherence to web accessibility standards (WCAG 2.1 AA)',
          'Integrate client-side applications with secure backend APIs',
        ],
        requiredSkills: ['React', 'JavaScript', 'CSS3', 'Vite', 'HTML5', 'Redux/Context API'],
        location: 'Mountain View, CA / Remote',
        employmentType: 'Full-time',
        workMode: 'Remote',
        salaryMin: 95000,
        salaryMax: 130000,
        stipend: '',
        eligibilityCriteria: 'Degree in Computer Science or demonstrable portfolio of web apps.',
        experience: '0-2 years',
        applicationDeadline: futureDate(30),
        status: 'Open',
      },
      {
        title: 'Cloud Backend Engineer (Node.js & Express)',
        companyName: 'Microsoft Azure',
        recruiter: recruiterMicrosoft._id,
        description: 'Work on Microsoft Azure developer tools. Architect secure, horizontally scalable APIs, database models, and authentication services.',
        responsibilities: [
          'Develop REST and GraphQL endpoints using Node.js and Express',
          'Design MongoDB schemas and implement query optimization',
          'Implement defense-in-depth security: JWT sessions, CSRF protection, and rate limiting',
          'Maintain 90%+ automated test coverage with Jest and Supertest',
        ],
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'Docker', 'Security'],
        location: 'Hyderabad, India',
        employmentType: 'Full-time',
        workMode: 'Hybrid',
        salaryMin: 80000,
        salaryMax: 110000,
        stipend: '',
        eligibilityCriteria: 'Passionate about backend systems, distributed architectures, and API security.',
        experience: '1-3 years',
        applicationDeadline: futureDate(60),
        status: 'Open',
      },
      {
        title: 'Data Science & Machine Learning Intern',
        companyName: 'Microsoft Azure',
        recruiter: recruiterMicrosoft._id,
        description: 'Explore generative AI and machine learning models for intelligent workload automation and predictive telemetry inside Azure.',
        responsibilities: [
          'Preprocess and analyze telemetry datasets using Python and pandas',
          'Train, evaluate, and benchmark deep learning models',
          'Package models into lightweight microservice containers',
        ],
        requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Data Analysis', 'Docker'],
        location: 'Remote',
        employmentType: 'Internship',
        workMode: 'Remote',
        salaryMin: 50000,
        salaryMax: 75000,
        stipend: '₹60,000 / month',
        eligibilityCriteria: 'Knowledge of Python, data structures, and statistical modeling.',
        experience: 'Fresher / Student',
        applicationDeadline: futureDate(25),
        status: 'Open',
      },
      {
        title: 'Junior DevOps & Cloud Platform Specialist',
        companyName: 'Google Cloud Platform',
        recruiter: recruiterGoogle._id,
        description: 'Automate CI/CD pipelines, container orchestration, and server monitoring across multi-region cloud infrastructures.',
        responsibilities: [
          'Manage automated build, test, and release pipelines using GitHub Actions',
          'Monitor application health, logs, and uptime metrics',
          'Enforce infrastructure security and network isolation standards',
        ],
        requiredSkills: ['Linux', 'Docker', 'CI/CD', 'Git', 'Bash', 'Cloud Monitoring'],
        location: 'Bengaluru, India',
        employmentType: 'Full-time',
        workMode: 'On-site',
        salaryMin: 70000,
        salaryMax: 95000,
        stipend: '',
        eligibilityCriteria: 'Strong fundamentals in Linux and containerization.',
        experience: '0-2 years',
        applicationDeadline: futureDate(20),
        status: 'Open',
      },
      {
        title: 'Product Design & UI/UX Intern (Closed Batch)',
        companyName: 'Microsoft Azure',
        recruiter: recruiterMicrosoft._id,
        description: 'Design intuitive, accessible UI layouts, user flows, and wireframes for next-generation developer tooling.',
        responsibilities: [
          'Create high-fidelity wireframes and interactive prototypes in Figma',
          'Conduct user interviews with engineers to identify usability bottlenecks',
        ],
        requiredSkills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'Design Systems'],
        location: 'Hyderabad, India',
        employmentType: 'Internship',
        workMode: 'Hybrid',
        salaryMin: 35000,
        salaryMax: 50000,
        stipend: '₹40,000 / month',
        eligibilityCriteria: 'Portfolio showcasing web or mobile app user experience designs.',
        experience: 'Fresher / Student',
        applicationDeadline: futureDate(-5),
        status: 'Closed',
      },
    ]);

    console.log('[Seed] Creating demo application for Alex Johnson...');
    await Application.create({
      student: studentUser._id,
      job: jobs[0]._id,
      resumeSnapshot: studentUser.studentProfile.resume,
      coverLetter: 'I have hands-on experience building full-stack applications with React, Node.js, and MongoDB. I would love to contribute to Google Cloud Platform.',
      status: 'Under Review',
      statusHistory: [
        {
          status: 'Applied',
          changedBy: studentUser._id,
          note: 'Application submitted by candidate.',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          status: 'Under Review',
          changedBy: recruiterGoogle._id,
          note: 'Profile shortlisted for technical evaluation.',
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ],
    });

    console.log('----------------------------------------------------');
    console.log('  Database successfully seeded with demo accounts!');
    console.log('----------------------------------------------------');

    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    await disconnectDB();
    process.exit(1);
  }
};

if (require.main === module) {
  seedData();
}

module.exports = seedData;
