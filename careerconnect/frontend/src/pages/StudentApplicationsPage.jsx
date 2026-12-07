import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Search,
  Calendar,
  Building,
  MapPin,
  Clock,
  History,
  ChevronRight,
  ExternalLink,
  Filter,
} from 'lucide-react';
import api from '../api/axiosClient';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export const StudentApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedAppHistory, setSelectedAppHistory] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const res = await api.get('/students/me/applications');
        if (res.data && res.data.applications) {
          setApplications(res.data.applications);
        }
      } catch (err) {
        console.error('Failed to load applications:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const filteredApps = applications.filter((app) => {
    if (filterStatus === 'All') return true;
    return app.status === filterStatus;
  });

  if (loading) {
    return <LoadingSpinner fullPage text="Retrieving your applications..." />;
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
                My Applications ({applications.length})
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Real-time tracking of all your job submissions and recruiter reviews.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Filter size={16} color="var(--text-muted)" />
              <select
                className="form-control"
                style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 1rem' }}
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="All">All Statuses ({applications.length})</option>
                <option value="Applied">Applied</option>
                <option value="Under Review">Under Review</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Hired">Hired</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div className="card" style={{ padding: '3rem 1.5rem' }}>
              <EmptyState
                title={applications.length === 0 ? "You haven't submitted any applications yet" : `No applications found with status "${filterStatus}"`}
                description={applications.length === 0 ? "Browse available job and internship openings and submit your first application." : "Try clearing your status filter to view all your submissions."}
                actionLabel={applications.length === 0 ? "Explore Opportunities" : "Clear Filter"}
                actionLink={applications.length === 0 ? "/jobs" : undefined}
                onAction={applications.length > 0 ? () => setFilterStatus('All') : undefined}
              />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredApps.map((app) => (
                <div
                  key={app._id}
                  className="card"
                  style={{
                    padding: '1.5rem',
                    transition: 'var(--transition)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <h3 style={{ fontSize: '1.2rem', margin: 0 }}>
                          <Link to={`/jobs/${app.job?._id}`} style={{ color: 'var(--secondary)' }}>
                            {app.job?.title || 'Job Listing'}
                          </Link>
                        </h3>
                        <StatusBadge status={app.status} />
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Building size={15} color="var(--primary)" /> {app.job?.companyName || 'Unknown Company'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <MapPin size={15} /> {app.job?.location || 'Location Not Specified'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Calendar size={15} /> Submitted {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => setSelectedAppHistory(selectedAppHistory?._id === app._id ? null : app)}
                        className="btn btn-secondary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        <History size={15} />
                        {selectedAppHistory?._id === app._id ? 'Hide Timeline' : 'View History'}
                      </button>

                      <Link
                        to={`/jobs/${app.job?._id}`}
                        className="btn btn-primary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        Listing <ExternalLink size={14} />
                      </Link>
                    </div>
                  </div>

                  {/* Resume snapshot info */}
                  {app.resumeSnapshot && (
                    <div style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-subtle)',
                      backgroundColor: 'var(--bg-main)',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '0.5rem',
                    }}>
                      <FileText size={14} color="var(--primary)" />
                      <span>Submitted resume: <strong>{app.resumeSnapshot.originalName || 'Resume file'}</strong></span>
                    </div>
                  )}

                  {/* Status History Timeline dropdown */}
                  {selectedAppHistory?._id === app._id && (
                    <div style={{
                      marginTop: '1.25rem',
                      paddingTop: '1.25rem',
                      borderTop: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-main)',
                      padding: '1.25rem',
                      borderRadius: 'var(--radius-md)',
                    }}>
                      <h4 style={{ fontSize: '0.95rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={16} color="var(--primary)" /> Application Status Timeline
                      </h4>

                      {app.statusHistory && app.statusHistory.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {app.statusHistory.map((h, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                              <div style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                backgroundColor: 'var(--primary)',
                                marginTop: '6px',
                                flexShrink: 0,
                              }} />
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <StatusBadge status={h.status} />
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                                    {new Date(h.changedAt).toLocaleString()}
                                  </span>
                                </div>
                                {h.note && (
                                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                                    {h.note}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          Application status logged as <strong>{app.status}</strong> on {new Date(app.createdAt).toLocaleString()}.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default StudentApplicationsPage;
