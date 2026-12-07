import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  Clock,
  CheckCircle2,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Building,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/recruiter/dashboard');
        if (res.data) {
          setDashboardData(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to retrieve recruiter metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner fullPage text="Loading recruiter dashboard..." />;
  }

  const stats = dashboardData?.stats || {
    totalJobs: 0,
    openJobs: 0,
    closedJobs: 0,
    totalApplications: 0,
    awaitingReview: 0,
    shortlisted: 0,
    hired: 0,
  };

  const recentApps = dashboardData?.recentApplications || [];

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
                Recruiter Portal: {user?.recruiterProfile?.companyName || user?.name}
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Manage hiring pipelines, review verified candidates, and track job listings.
              </p>
            </div>

            <Link to="/recruiter/jobs/create" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <PlusCircle size={18} /> Post New Opportunity
            </Link>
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

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-4" style={{ marginBottom: '2rem' }}>
            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Total Listings</span>
                <div className="stat-card-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                  <Briefcase size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.totalJobs}</div>
              <div className="stat-card-desc">{stats.openJobs} active, {stats.closedJobs} closed</div>
            </div>

            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Applicants</span>
                <div className="stat-card-icon" style={{ backgroundColor: '#f1f5f9', color: 'var(--secondary)' }}>
                  <Users size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.totalApplications}</div>
              <div className="stat-card-desc">Across all your listings</div>
            </div>

            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Pending Screening</span>
                <div className="stat-card-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
                  <Clock size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.awaitingReview}</div>
              <div className="stat-card-desc">Need recruiter action</div>
            </div>

            <div className="card stat-card">
              <div className="stat-card-header">
                <span className="stat-card-title">Shortlisted / Hired</span>
                <div className="stat-card-icon" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
                  <CheckCircle2 size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stats.shortlisted + stats.hired}</div>
              <div className="stat-card-desc">{stats.hired} hired to date</div>
            </div>
          </div>

          {/* Recent Submissions */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>Recent Candidate Submissions</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Candidates who recently submitted applications for your roles
                </p>
              </div>
              <Link to="/recruiter/applicants" style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                All Applicants ({stats.totalApplications}) <ArrowRight size={16} />
              </Link>
            </div>

            {recentApps.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  No applications received yet for your active listings.
                </p>
                <Link to="/recruiter/jobs" className="btn btn-secondary btn-sm">
                  View Your Listings
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Applied Position</th>
                      <th>Institution / College</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentApps.map((app) => (
                      <tr key={app._id}>
                        <td style={{ fontWeight: 600 }}>
                          <div>{app.student?.name || 'Applicant'}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400 }}>
                            {app.student?.email}
                          </div>
                        </td>
                        <td>
                          <Link to={`/jobs/${app.job?._id}`} style={{ color: 'var(--secondary)', fontWeight: 500 }}>
                            {app.job?.title || 'Job Listing'}
                          </Link>
                        </td>
                        <td>{app.student?.studentProfile?.college || '—'}</td>
                        <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                        <td>
                          <StatusBadge status={app.status} />
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link to={`/recruiter/jobs/${app.job?._id}/applicants`} className="btn btn-secondary btn-sm">
                            Review Candidate
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Management Links */}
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
                <Briefcase size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>Manage Job Listings</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Edit descriptions, toggle open/closed status, or delete listings.
                </p>
              </div>
              <Link to="/recruiter/jobs" className="btn btn-secondary btn-sm">
                View Listings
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
                <Users size={22} />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '2px' }}>Applicant Pipeline</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  Screen student resumes, update application stages, and hire.
                </p>
              </div>
              <Link to="/recruiter/applicants" className="btn btn-primary btn-sm">
                View Pipeline
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecruiterDashboard;
