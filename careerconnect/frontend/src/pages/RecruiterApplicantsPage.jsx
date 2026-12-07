import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  FileText,
  Download,
  Calendar,
  Building,
  GraduationCap,
  Mail,
  Phone,
  CheckCircle,
  Clock,
  ArrowLeft,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import Sidebar from '../components/Sidebar';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';

export const RecruiterApplicantsPage = () => {
  const { id: jobId } = useParams();
  const { showSuccess, showError } = useToast();

  const [applications, setApplications] = useState([]);
  const [jobInfo, setJobInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingAppId, setUpdatingAppId] = useState(null);
  const [selectedCoverLetter, setSelectedCoverLetter] = useState(null);

  const fetchApplicants = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = jobId
        ? `/recruiter/jobs/${jobId}/applications?status=${statusFilter}&q=${encodeURIComponent(searchQuery)}`
        : `/recruiter/applications?page=${page}&limit=15&status=${statusFilter}&q=${encodeURIComponent(searchQuery)}`;

      const res = await api.get(endpoint);
      if (res.data) {
        setApplications(res.data.applications || []);
        if (res.data.job) {
          setJobInfo(res.data.job);
        }
        if (res.data.totalPages) {
          setTotalPages(res.data.totalPages);
        }
      }
    } catch (err) {
      showError(err.message || 'Failed to retrieve applicants.');
    } finally {
      setLoading(false);
    }
  }, [jobId, page, statusFilter, searchQuery, showError]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdatingAppId(applicationId);
    try {
      const res = await api.patch(`/applications/${applicationId}/status`, {
        status: newStatus,
        note: `Status updated by recruiter to ${newStatus}`,
      });
      showSuccess(res.data.message || `Applicant status updated to ${newStatus}`);
      setApplications((prev) =>
        prev.map((app) =>
          app._id === applicationId
            ? { ...app, status: newStatus, statusHistory: res.data.application?.statusHistory || app.statusHistory }
            : app
        )
      );
    } catch (err) {
      showError(err.message || 'Failed to update application status.');
    } finally {
      setUpdatingAppId(null);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              {jobId && (
                <Link to="/recruiter/jobs" style={{ fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px', marginBottom: '0.5rem' }}>
                  <ArrowLeft size={14} /> Back to All Listings
                </Link>
              )}
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
                {jobInfo ? `Applicants for "${jobInfo.title}"` : 'Candidate Hiring Pipeline'}
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Review candidate credentials, screen resumes, and progress applications.
              </p>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  placeholder="Search by candidate name, email, college, or skills..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Filter size={16} color="var(--text-muted)" />
                <select
                  className="form-control"
                  style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 1rem' }}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All Stages</option>
                  <option value="Applied">Applied</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Hired">Hired</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Candidate Table / Cards */}
          {loading ? (
            <LoadingSpinner text="Retrieving candidates..." />
          ) : applications.length === 0 ? (
            <div className="card" style={{ padding: '3rem 1.5rem' }}>
              <EmptyState
                title="No applicants found"
                description={searchQuery || statusFilter !== 'all' ? "No candidates matched your search or status filter." : "No candidates have applied to this role yet."}
                actionLabel={searchQuery || statusFilter !== 'all' ? "Clear Filters" : "View Open Listings"}
                actionLink={searchQuery || statusFilter !== 'all' ? undefined : "/recruiter/jobs"}
                onAction={searchQuery || statusFilter !== 'all' ? () => { setSearchQuery(''); setStatusFilter('all'); } : undefined}
              />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {applications.map((app) => {
                const student = app.student || {};
                const profile = student.studentProfile || {};
                const resume = app.resumeSnapshot || profile.resume;

                return (
                  <div key={app._id} className="card" style={{ padding: '1.5rem', transition: 'var(--transition)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                          <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--secondary)' }}>
                            {student.name || 'Candidate'}
                          </h3>
                          <StatusBadge status={app.status} />
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Mail size={14} /> {student.email}
                          </span>
                          {profile.phone && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <Phone size={14} /> {profile.phone}
                            </span>
                          )}
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <GraduationCap size={15} color="var(--primary)" />
                            {profile.college || 'College not specified'} {profile.degree ? `(${profile.degree})` : ''}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <Calendar size={14} /> Applied {new Date(app.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {app.job && !jobId && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            Applied for: <strong>{app.job.title}</strong>
                          </div>
                        )}
                      </div>

                      {/* Status Update Dropdown */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                          Stage:
                        </span>
                        <select
                          className="form-control"
                          style={{ width: 'auto', padding: '0.4rem 1.8rem 0.4rem 0.75rem', fontWeight: 600 }}
                          value={app.status}
                          disabled={updatingAppId === app._id}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        >
                          <option value="Applied">Applied</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Hired">Hired</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </div>
                    </div>

                    {/* Candidate Skills */}
                    {profile.skills && profile.skills.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1rem' }}>
                        {profile.skills.map((s, idx) => (
                          <span
                            key={idx}
                            style={{
                              padding: '2px 8px',
                              backgroundColor: 'var(--bg-main)',
                              border: '1px solid var(--border-color)',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.8rem',
                              color: 'var(--text-muted)',
                            }}
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Resume & Actions Bar */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid var(--border-color)',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {resume ? (
                          <a
                            href={resume.fileUrl || `/api/resumes/download/${resume.fileKey}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                          >
                            <FileText size={15} color="var(--primary)" />
                            <span>Download Candidate Resume ({resume.originalName || 'Document'})</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', fontStyle: 'italic' }}>
                            No resume attached
                          </span>
                        )}

                        {app.coverLetter && (
                          <button
                            type="button"
                            onClick={() => setSelectedCoverLetter(selectedCoverLetter === app._id ? null : app._id)}
                            className="btn btn-secondary btn-sm"
                          >
                            {selectedCoverLetter === app._id ? 'Hide Statement' : 'View Candidate Statement'}
                          </button>
                        )}
                      </div>

                      <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                        Status updated: {new Date(app.updatedAt || app.createdAt).toLocaleString()}
                      </div>
                    </div>

                    {/* Cover Letter expandable */}
                    {selectedCoverLetter === app._id && app.coverLetter && (
                      <div style={{
                        marginTop: '1rem',
                        padding: '1rem',
                        backgroundColor: 'var(--bg-main)',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.9rem',
                        lineHeight: 1.6,
                        color: 'var(--text-main)',
                      }}>
                        <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                          CANDIDATE STATEMENT / COVER LETTER:
                        </div>
                        {app.coverLetter}
                      </div>
                    )}
                  </div>
                );
              })}

              {totalPages > 1 && (
                <div style={{ marginTop: '1.25rem' }}>
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default RecruiterApplicantsPage;
