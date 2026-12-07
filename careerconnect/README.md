# CareerConnect — Job and Internship Portal

A modern, production-oriented Full-Stack Job and Internship Portal engineered for college placement cells, graduating students, and technical recruiters.

---

## 1. Project Overview

**CareerConnect** connects college students and recent graduates directly with hiring companies and technical recruiters. 

- **Students** can discover verified job and internship openings, create academic and proficiency profiles, securely upload and manage resumes (PDF/DOCX), apply for positions with one click, and track application milestones (Applied, Under Review, Shortlisted, Hired, Rejected) with real-time audit history.
- **Recruiters** can post, manage, and edit listings, specify required skills and eligibility criteria, review applicant submissions, securely stream/download candidate resumes with strict access control, and update candidate hiring stages with custom notes.

---

## 2. Technology Stack

### Frontend
- **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Routing**: [React Router v6](https://reactrouter.com/)
- **HTTP Client**: [Axios](https://axios-http.com/) with automatic CSRF token header interception and credentials handling
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: Vanilla responsive CSS design system with custom properties, glassmorphism, fluid cards, and zero horizontal scroll on mobile
- **Testing**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/) + [JSDOM](https://github.com/jsdom/jsdom)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/) (ES6+ / CommonJS)
- **Web Framework**: [Express.js](https://expressjs.com/)
- **Database ODM**: [Mongoose](https://mongoosejs.com/)
- **Security**: [Helmet](https://helmetjs.github.io/), [CORS](https://github.com/expressjs/cors), [bcryptjs](https://github.com/dcodeIO/bcrypt.js), [express-rate-limit](https://github.com/express-rate-limit/express-rate-limit), [express-mongo-sanitize](https://github.com/fiznool/express-mongo-sanitize), Double Submit Cookie CSRF protection
- **Authentication**: JWT stored in secure, HTTP-only cookies (`token`) with Bearer header fallback
- **File Management**: [Multer](https://github.com/expressjs/multer) with 5MB file size limit, extension & MIME type validation, UUID renaming, and private streaming
- **Testing**: [Jest](https://jestjs.io/) + [Supertest](https://github.com/ladjs/supertest) + [mongodb-memory-server](https://github.com/nodkz/mongodb-memory-server) (isolated, real in-memory database test runs)

### Database
- **Primary**: MongoDB (local MongoDB daemon or hosted MongoDB Atlas)
- **Test Engine**: Isolated MongoDB Memory Server

---

## 3. Architecture & Security Highlights

```
┌────────────────────────────────────────────────────────┐
│                   React + Vite SPA                     │
│      (Axios Client, withCredentials, CSRF Token)       │
└───────────────────────────┬────────────────────────────┘
                            │
               HTTP / REST API Requests
                            │
┌───────────────────────────▼────────────────────────────┐
│                    Express.js API                      │
│   ┌────────────────────────────────────────────────┐   │
│   │ Middleware Layer:                              │   │
│   │ • Helmet Security Headers                      │   │
│   │ • CORS with Credentials Verification           │   │
│   │ • Express Mongo Sanitize (NoSQL Injection)     │   │
│   │ • Rate Limiters (Auth & API protection)        │   │
│   │ • CSRF Cookie & Header Verification            │   │
│   │ • JWT Cookie / Bearer Token Authenticator      │   │
│   │ • Role-Based Access Control (Student/Recruiter)│   │
│   └────────────────────────────────────────────────┘   │
└───────────┬────────────────────────────────┬───────────┘
            │                                │
    Mongoose Schemas              Multer / Local & Cloud Storage
            │                                │
┌───────────▼───────────┐        ┌───────────▼───────────┐
│       MongoDB         │        │  backend/uploads/     │
│ (Users, Jobs, Apps)   │        │  resumes/ (Private)   │
└───────────────────────┘        └───────────────────────┘
```

### Security & Privacy Protections
1. **Password Hashing**: Salts and hashes passwords via `bcryptjs` (cost factor 10). Passwords and password reset tokens are stripped in `.toJSON()` serialization and never exposed.
2. **HTTP-only Cookies**: Authentication tokens are stored in secure HTTP-only cookies, preventing XSS-based session hijacking.
3. **Role Authorization**: Role enforcement occurs server-side on every request (`authorize('student')`, `authorize('recruiter')`). Modifying user roles via profile PATCH is strictly forbidden.
4. **Ownership Verification**:
   - Recruiters can only modify, close, or delete jobs they personally created.
   - Recruiters can only view applicants and download resumes for candidates who applied to their specific jobs. An unauthorized recruiter attempting to download candidate resumes receives `403 Forbidden`.
   - Students can only view their own private profile and submitted applications.
5. **Resume Immutability & Snapshots**: When a student applies for a job, their resume snapshot is locked to that application record so future profile resume updates do not alter past submissions.
6. **NoSQL Injection Defense**: Untrusted query operators (`$` and `.`) are sanitized using `express-mongo-sanitize`.
7. **Rate Limiting**: Authentication endpoints are rate-limited to mitigate brute-force password guessing.
8. **Private File Storage**: Resumes are stored in a private directory (`backend/uploads/resumes/`) and are never served through public unauthenticated static directories. They are streamed only through the authenticated `/api/resumes/download/:fileKey` endpoint after verifying candidate application linkages.

---

## 4. Project Structure

```text
careerconnect/
├── package.json                   # Monorepo scripts (dev, test, build, seed)
├── .gitignore                     # Git ignore rules for node_modules, .env, dist
├── README.md                      # Complete system documentation
│
├── backend/
│   ├── package.json               # Backend dependencies & test scripts
│   ├── .env.example               # Backend environment variable template
│   ├── .env                       # Local development environment configuration
│   ├── uploads/
│   │   └── resumes/               # Secure directory for local resume storage
│   ├── tests/
│   │   └── api.test.js            # 18 automated integration tests
│   └── src/
│       ├── config/
│       │   ├── db.js              # MongoDB Mongoose connection
│       │   └── cloudinary.js      # Cloudinary optional cloud storage setup
│       ├── models/
│       │   ├── User.js            # User model (student & recruiter profiles)
│       │   ├── Job.js             # Job model with full-text search indexing
│       │   └── Application.js     # Application model with unique compound index
│       ├── middleware/
│       │   ├── auth.js            # JWT verification & role authorization
│       │   ├── csrf.js            # Double Submit Cookie CSRF protection
│       │   ├── rateLimiter.js     # IP rate limiters for auth & API
│       │   └── errorHandler.js    # Central error & 404 handler
│       ├── services/
│       │   └── fileService.js     # Multer 5MB PDF/DOCX upload service
│       ├── controllers/
│       │   ├── authController.js       # Register, login, logout, me, reset-password
│       │   ├── jobController.js        # Search, filter, CRUD, status toggling
│       │   ├── studentController.js    # Profile, resume upload/removal, applications
│       │   ├── applicationController.js# Apply, view, update candidate status
│       │   ├── recruiterController.js  # Dashboard pipeline metrics, candidates
│       │   └── resumeController.js     # Secure resume streaming
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── jobRoutes.js
│       │   ├── studentRoutes.js
│       │   ├── applicationRoutes.js
│       │   ├── recruiterRoutes.js
│       │   ├── resumeRoutes.js
│       │   ├── healthRoutes.js    # Health check endpoint
│       │   └── csrfRoutes.js      # CSRF token endpoint
│       ├── utils/
│       │   └── seed.js            # Database seeding utility for demo data
│       ├── app.js                 # Express app assembly
│       └── server.js              # Server entry point
│
└── frontend/
    ├── package.json               # Frontend dependencies & scripts
    ├── vite.config.js             # Vite configuration with React & test runner
    ├── index.html                 # HTML template with Google Fonts
    ├── .env.example               # Frontend environment variable template
    ├── .env                       # Frontend local environment configuration
    ├── public/
    │   └── briefcase.svg          # Favicon
    └── src/
        ├── api/
        │   └── axiosClient.js     # Centralized Axios client with CSRF & interceptors
        ├── context/
        │   ├── AuthContext.jsx    # Session state, login, register, logout
        │   └── ToastContext.jsx   # Floating toast notifications
        ├── components/
        │   ├── Navbar.jsx         # Responsive navbar with user profile dropdown
        │   ├── Footer.jsx         # Dark-themed footer
        │   ├── Sidebar.jsx        # Dashboard sidebar for students & recruiters
        │   ├── ProtectedRoute.jsx # Role-based route guard
        │   ├── JobCard.jsx        # Job listing card component
        │   ├── StatusBadge.jsx    # Color-coded badge for status lifecycle
        │   ├── Pagination.jsx     # Numbered pagination component
        │   ├── ConfirmModal.jsx   # Accessible confirmation dialog
        │   ├── LoadingSpinner.jsx # Loading indicator
        │   └── EmptyState.jsx     # Empty state display
        ├── pages/
        │   ├── HomePage.jsx               # Hero, search, featured jobs, pillars
        │   ├── JobsPage.jsx               # Search, multi-filters, pagination
        │   ├── JobDetailPage.jsx          # Full details, apply modal, company info
        │   ├── StudentRegisterPage.jsx    # Student signup
        │   ├── RecruiterRegisterPage.jsx  # Recruiter signup
        │   ├── LoginPage.jsx              # Login with 1-click Demo credentials
        │   ├── ForgotPasswordPage.jsx     # Password reset request
        │   ├── ResetPasswordPage.jsx      # Password reset form
        │   ├── StudentDashboard.jsx       # Student metrics & recent applications
        │   ├── StudentProfilePage.jsx     # Profile & resume upload manager
        │   ├── StudentApplicationsPage.jsx# Applications list & timeline history
        │   ├── RecruiterDashboard.jsx     # Talent pipeline metrics & recent candidates
        │   ├── CreateJobPage.jsx          # Job posting form
        │   ├── EditJobPage.jsx            # Job editing & status toggling
        │   ├── RecruiterJobsPage.jsx      # Job management table
        │   ├── RecruiterApplicantsPage.jsx# Candidate evaluation & status updates
        │   ├── UnauthorizedPage.jsx       # 403 Forbidden page
        │   └── NotFoundPage.jsx           # 404 Not Found page
        ├── styles/
        │   └── index.css          # Design system, CSS variables & typography
        ├── test/
        │   ├── setup.js           # Vitest setup
        │   └── App.test.jsx       # Frontend unit & component tests
        ├── App.jsx                # Route hierarchy
        └── main.jsx               # React entry point
```

---

## 5. Prerequisites

- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **MongoDB**: Local MongoDB instance (default `mongodb://127.0.0.1:27017/careerconnect`) OR free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster.

---

## 6. Installation & Quick Start

### Step 1: Install Dependencies
From the `careerconnect` root folder, run:
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### Step 2: Environment Configuration
Copy the `.env.example` templates to `.env` files:

**Backend (`backend/.env`):**
```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/careerconnect
JWT_SECRET=careerconnect_super_secret_jwt_key_2026_dev_env_change_in_prod
JWT_EXPIRES_IN=7d
```

**Frontend (`frontend/.env`):**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Step 3: Seed Demo Data (Optional but Recommended)
Populate the database with demo students, recruiters, and realistic job listings:
```bash
cd backend
npm run seed
```

### Step 4: Run the Application Locally

In Terminal 1 (Start Backend Server):
```bash
cd backend
npm run dev
# Server starts at http://localhost:5000
# Health check available at http://localhost:5000/api/health
```

In Terminal 2 (Start Frontend Server):
```bash
cd frontend
npm run dev
# Frontend starts at http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 7. Demo Accounts & Testing Credentials

If you ran `npm run seed` in the backend, the following demo accounts are available:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Student** | `student@careerconnect.dev` | `password123` | Alex Johnson (MIT Student with uploaded sample resume) |
| **Recruiter 1** | `recruiter@google.com` | `password123` | Sarah Mitchell (Google Cloud Platform Recruiter) |
| **Recruiter 2** | `recruiter@microsoft.com` | `password123` | David Chen (Microsoft Azure Lead Recruiter) |

> **Pro Tip**: The Sign In page ([http://localhost:5173/login](http://localhost:5173/login)) includes **1-Click Demo Buttons** that automatically populate the form for instant student or recruiter login!

---

## 8. Automated Testing

### Backend API Tests
Backend tests use `supertest` and an isolated `mongodb-memory-server`. No running MongoDB daemon is required to run and pass the tests:
```bash
cd backend
npm test
```
**Test Coverage Includes (18 Integration Tests):**
1. Service Health check (`GET /api/health`)
2. User registration validation and email format checks
3. Duplicate email prevention (case-insensitive)
4. Password hashing verification with bcrypt
5. User login and secure cookie generation
6. Generic error messages on failed login attempts
7. Current user profile retrieval (`GET /api/auth/me`)
8. Protected route blocking for unauthenticated calls (401)
9. Role authorization: student blocked from recruiter endpoints (403)
10. Recruiter job creation and public listing
11. Ownership protection: Recruiter B blocked from editing or deleting Recruiter A's job (403)
12. Server-side job search and combined filters (keywords, work mode, employment type)
13. Student application submission with resume snapshotting
14. Compound unique index: duplicate application prevention (409)
15. Closed job application rejection (400)
16. Recruiter status updates with audit history logging
17. Cross-recruiter applicant privacy enforcement (403)
18. Private resume download restriction (unauthorized recruiters blocked with 403)

### Frontend Tests
Frontend tests use `vitest`, `jsdom`, and `@testing-library/react`:
```bash
cd frontend
npm test
```
**Test Coverage Includes (6 Tests):**
1. StatusBadge rendering across all lifecycle stages
2. EmptyState component with action buttons
3. JobCard rendering with title, company, skills, and compensation
4. LoginPage rendering with demo shortcuts
5. UnauthorizedPage (403) layout and navigation links
6. NotFoundPage (404) layout and home link

---

## 9. Production Build

To build the optimized frontend production bundle:
```bash
cd frontend
npm run build
```
The compiled output is saved to `frontend/dist/`.

---

## 10. REST API Documentation

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/health` | Public | Service health & database connectivity status |
| **GET** | `/api/csrf/token` | Public | Obtain CSRF token & cookie |
| **POST** | `/api/auth/register` | Public | Register Student or Recruiter account |
| **POST** | `/api/auth/login` | Public | Authenticate user & set HTTP-only cookie |
| **POST** | `/api/auth/logout` | Public | Clear session cookie |
| **GET** | `/api/auth/me` | Private | Retrieve authenticated user profile |
| **POST** | `/api/auth/forgot-password` | Public | Generate password reset token |
| **POST** | `/api/auth/reset-password` | Public | Reset password with token |
| **GET** | `/api/jobs` | Public | List jobs with keyword search, multi-filter & pagination |
| **GET** | `/api/jobs/:id` | Public | View job details (shows application status if logged in) |
| **POST** | `/api/jobs` | Recruiter | Post a new job or internship opportunity |
| **PATCH** | `/api/jobs/:id` | Recruiter Owner | Update an existing job listing |
| **DELETE** | `/api/jobs/:id` | Recruiter Owner | Delete a job listing and associated applications |
| **PATCH** | `/api/jobs/:id/toggle-status`| Recruiter Owner | Toggle job status between Open and Closed |
| **POST** | `/api/jobs/:id/applications`| Student | Apply to an open job opportunity |
| **GET** | `/api/applications/:id` | Private (Owner) | Get application details (Student applicant or Job recruiter) |
| **PATCH** | `/api/applications/:id/status`| Recruiter Owner| Update candidate status with audit note |
| **GET** | `/api/students/me` | Student | Get student profile and completion percentage |
| **PATCH** | `/api/students/me` | Student | Update student profile, education, and skills |
| **POST** | `/api/students/me/resume` | Student | Upload / replace PDF or DOCX resume (Max 5MB) |
| **DELETE** | `/api/students/me/resume` | Student | Delete student resume |
| **GET** | `/api/students/me/applications`| Student | List all applications submitted by the student |
| **GET** | `/api/students/me/dashboard` | Student | Student dashboard metrics and recent applications |
| **GET** | `/api/recruiter/dashboard` | Recruiter | Recruiter talent pipeline metrics & recent applicants |
| **GET** | `/api/recruiter/jobs` | Recruiter | Recruiter's jobs with applicant count |
| **GET** | `/api/recruiter/jobs/:id/applications`| Recruiter Owner | List applicants for a specific job |
| **GET** | `/api/recruiter/applications`| Recruiter | List applicants across all jobs posted by this recruiter |
| **PATCH** | `/api/recruiter/profile` | Recruiter | Update recruiter profile and company information |
| **GET** | `/api/resumes/download/:fileKey`| Private (Authorized)| Securely view/stream candidate resume |

---

## 11. Deployment Guide

### Deploying the Backend
1. **Host**: Deploy on services such as Render, Railway, AWS ECS, or DigitalOcean App Platform.
2. **Environment Variables**:
   - `NODE_ENV=production`
   - `PORT=5000` (or host provided port)
   - `MONGODB_URI`: Your MongoDB Atlas connection URI string (`mongodb+srv://...`)
   - `CLIENT_ORIGIN`: Your production frontend URL (e.g., `https://careerconnect.vercel.app`)
   - `JWT_SECRET`: A high-entropy 64+ character random secret string
   - (Optional) `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` for cloud file storage.

### Deploying the Frontend
1. **Host**: Deploy on Vercel, Netlify, or Cloudflare Pages.
2. **Build Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. **Environment Variables**:
   - `VITE_API_BASE_URL`: Your production backend API URL (e.g., `https://api.careerconnect.com/api`)

---

## 12. Troubleshooting & Common Issues

1. **MongoDB Connection Fails on Localhost**:
   - Ensure MongoDB daemon is running locally (`mongod` or MongoDB service).
   - Alternatively, supply a free MongoDB Atlas connection URI in `backend/.env`.
2. **CORS Error During API Calls**:
   - Verify `CLIENT_ORIGIN` in `backend/.env` matches the exact frontend origin (`http://localhost:5173`).
3. **Resume File Upload Fails (413 or 400)**:
   - Ensure the file is a PDF or DOCX file under 5MB in size.
4. **403 Forbidden When Downloading Resume**:
   - Only the student who owns the resume OR a recruiter whose job the student has applied to can access the resume file.

---

## 13. License

This project is licensed under the MIT License.
