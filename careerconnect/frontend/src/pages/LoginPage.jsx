import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, Sparkles, UserCheck, Briefcase } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage = () => {
  const { login } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const redirectUrl = searchParams.get('redirect') || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(email, password);
      showSuccess(`Welcome back, ${data.user.name}!`);

      if (redirectUrl) {
        navigate(redirectUrl);
      } else if (data.user.role === 'recruiter') {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } catch (err) {
      showError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoStudent = () => {
    setEmail('student@careerconnect.dev');
    setPassword('password123');
  };

  const fillDemoRecruiter = () => {
    setEmail('recruiter@google.com');
    setPassword('password123');
  };

  return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="container" style={{ maxWidth: '480px' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}>
              <LogIn size={24} />
            </div>
            <h1 style={{ fontSize: '1.75rem', color: 'var(--secondary)' }}>Sign In</h1>
            <p style={{ marginTop: '0.4rem', fontSize: '0.9rem' }}>
              Access your CareerConnect candidate or employer dashboard.
            </p>
          </div>

          <div style={{
            backgroundColor: 'var(--bg-main)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            marginBottom: '1.75rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.5rem' }}>
              <Sparkles size={14} color="var(--primary)" /> Demo Account Shortcuts:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={fillDemoStudent}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.775rem', padding: '0.4rem' }}
              >
                <UserCheck size={14} /> Student Demo
              </button>
              <button
                type="button"
                onClick={fillDemoRecruiter}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.775rem', padding: '0.4rem' }}
              >
                <Briefcase size={14} /> Recruiter Demo
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                required
                className="form-input"
                placeholder="name@company.com or student@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.8rem' }}>
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.75rem' }}
              disabled={submitting}
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Don't have an account yet?{' '}
            <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <Link to="/register/student" style={{ fontWeight: 600 }}>
                Student Sign Up
              </Link>
              <span>&bull;</span>
              <Link to="/register/recruiter" style={{ fontWeight: 600 }}>
                Recruiter Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
