import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const RecruiterRegisterPage = () => {
  const { register } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    companyWebsite: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.companyName.trim()) {
      showError('Company name is required.');
      return;
    }
    if (formData.password.length < 6) {
      showError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showError('Password confirmation does not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        ...formData,
        role: 'recruiter',
      });
      showSuccess('Recruiter account created successfully! Welcome aboard.');
      navigate('/recruiter/dashboard');
    } catch (err) {
      showError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="container" style={{ maxWidth: '560px' }}>
        <div className="card" style={{ padding: '2.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: 'var(--secondary)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem',
            }}>
              <Building2 size={24} />
            </div>
            <h1 style={{ fontSize: '1.75rem', color: 'var(--secondary)' }}>Employer Registration</h1>
            <p style={{ marginTop: '0.4rem', fontSize: '0.9rem' }}>
              Publish job listings, source vetted college talent, and manage applicants in one place.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Recruiter / Contact Name *</label>
              <input
                type="text"
                name="name"
                required
                className="form-input"
                placeholder="e.g. Sarah Mitchell"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Company Name *</label>
              <input
                type="text"
                name="companyName"
                required
                className="form-input"
                placeholder="e.g. Acme Technologies Inc."
                value={formData.companyName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Work Email Address *</label>
              <input
                type="email"
                name="email"
                required
                className="form-input"
                placeholder="recruiter@company.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Company Website (Optional)</label>
              <input
                type="url"
                name="companyWebsite"
                className="form-input"
                placeholder="https://company.com"
                value={formData.companyWebsite}
                onChange={handleChange}
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  className="form-input"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <input
                  type="password"
                  name="confirmPassword"
                  required
                  className="form-input"
                  placeholder="Repeat password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-dark btn-lg"
              style={{ width: '100%', marginTop: '0.75rem' }}
              disabled={submitting}
            >
              {submitting ? 'Setting Up Employer Account...' : 'Register as Recruiter'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Sign In
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.825rem' }}>
            Are you a student looking for jobs?{' '}
            <Link to="/register/student" style={{ fontWeight: 600, color: 'var(--primary)' }}>
              Create Student Account &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterRegisterPage;
