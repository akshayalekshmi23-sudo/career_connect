import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle,
  Briefcase,
  Search,
  User,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Award,
  Mail,
  GraduationCap,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/students/me/dashboard');
        if (res.data) {
          setDashboardData(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage text="Loading your dashboard..." />;
  }

  const stats = dashboardData?.stats || {
    totalApplications: 0,
    underReview: 0,
    shortlisted: 0,
    rejected: 0,
    hired: 0,
    totalOpportunities: 0,
    profileCompletion: 0,
  };

  const recent = dashboardData?.recentApplications || [];

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
              Welcome back, {user?.name}! 👋
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Here is an overview of your active applications and recommended opportunities.
            </p>
          </div>

          {/* Student Academic & Account Information Card */}
          <div className="card" style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '1.75rem',
            backgroundColor: '#ffffff',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                }}>
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', margin: 0, color: 'var(--secondary)' }}>{user?.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    <Mail size={14} />
                    <span>{user?.email}</span>
                  </div>
                </div>
              </div>
              <Link to="/student/profile" className="btn btn-secondary btn-sm">
                Edit Profile
              </Link>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.875rem',
            }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                  College / University
                </span>
                <span style={{ fontWeight: 600, color: 'var(--secondary)', display: 'block', marginTop: '2px' }}>
                  {user?.studentProfile?.college || 'Not specified'}
                </span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                  Degree & Major
                </span>
                <span style={{ fontWeight: 600, color: 'var(--secondary)', display: 'block', marginTop: '2px' }}>
                  {user?.studentProfile?.degree || (user?.studentProfile?.department ? `${user?.studentProfile?.department}` : 'Not specified')}
                </span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
                  Graduation Year
                </span>
                <span style={{ fontWeight: 600, color: 'var(--secondary)', display: 'block', marginTop: '2px' }}>
                  {user?.studentProfile?.graduationYear || 'Not specified'}
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div style={{
              padding: '1rem',
              backgroundColor: 'var(--danger-light)',
              color: 'var(--danger)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              display: 'flex',
              gap: '10px',
              alignItems: 'center',
            }}>
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Profile Completion Banner */}
          <div className="card" style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '2rem',
            background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)',
            border: '1px solid var(--primary-border)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.25rem' }}>
                  <Award size={18} color="var(--primary)" />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--secondary)' }}>
                    Profile Strength: {stats.profileCompletion}%
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  {stats.profileCompletion < 80
                    ? 'Complete your profile details, skills, and upload a verified resume to stand out to recruiters.'
                    : 'Your profile looks great! Ready for recruiter review.'}
                </p>
                <div style={{
                  height: '8px',
                  backgroundColor: '#e2e8f0',
                  borderRadius: '999px',
                  marginTop: '0.75rem',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    width: `${stats.profileCompletion}%`,
                    height: '100%',
                    backgroundColor: stats.profileCompletion >= 80 ? 'var(--success)' : 'var(--primary)',
                    borderRadius: '999px',
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>
              <Link to="/student/profile" className="btn btn-secondary btn-sm" style={{ whiteSpace: 'nowrap' }}>
                Update Profile
              </Link>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Available Roles</span>
                <div className="stat-card-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                  <Briefcase size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.totalOpportunities}</div>
              <div className="stat-card-desc">Active listings open today</div>
            </div>

            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Submitted</span>
                <div className="stat-card-icon" style={{ backgroundColor: '#f1f5f9', color: 'var(--secondary)' }}>
                  <FileText size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.totalApplications}</div>
              <div className="stat-card-desc">Total job submissions</div>
            </div>

            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Under Review</span>
                <div className="stat-card-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
                  <Clock size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.underReview}</div>
              <div className="stat-card-desc">Screened by employers</div>
            </div>

            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Shortlisted / Hired</span>
                <div className="stat-card-icon" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
                  <CheckCircle size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.shortlisted + stats.hired}</div>
              <div className="stat-card-desc">{stats.hired} offer(s) received</div>
            </div>
          </div>

          {/* Recent Applications Section */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>Recent Applications</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Track status transitions and employer activity
                </p>
              </div>
              <Link to="/student/applications" style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                View all ({stats.totalApplications}) <ArrowRight size={16} />
              </Link>
            </div>

            {recent.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  You haven't submitted any job or internship applications yet.
                </p>
                <Link to="/jobs" className="btn btn-primary btn-sm">
                  <Search size={16} /> Explore Open Roles
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Job Opportunity</th>
                      <th>Company</th>
                      <th>Work Mode</th>
                      <th>Submitted Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((app) => (
                      <tr key={app._id}>
                        <td style={{ fontWeight: 600 }}>
                          <Link to={`/jobs/${app.job?._id}`} style={{ color: 'var(--secondary)' }}>
                            {app.job?.title || 'Untitled Opportunity'}
                          </Link>
                        </td>
                        <td>{app.job?.companyName || 'Unknown Company'}</td>
                        <td>{app.job?.workMode || '—'}</td>
                        <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link to={`/jobs/${app.job?._id}`} className="btn btn-secondary btn-sm">
                            View Role
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Actions Card */}
          <div className="grid grid-cols-2">
            <div className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Search size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>Find New Opportunities</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Search jobs and internships by keywords, location, or skills.
                </p>
              </div>
              <Link to="/jobs" className="btn btn-primary btn-sm">
                Explore
              </Link>
            </div>

            <div className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#ecfdf5',
                color: 'var(--success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <User size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>Profile & Resume</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Keep your resume and skillset up to date for hiring managers.
                </p>
              </div>
              <Link to="/student/profile" className="btn btn-secondary btn-sm">
                Edit
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
