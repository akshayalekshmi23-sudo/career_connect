import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  PlusCircle,
  Search,
  Filter,
  Users,
  Edit,
  Trash2,
  Power,
  ExternalLink,
  Calendar,
  MapPin,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import Sidebar from '../components/Sidebar';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';

export const RecruiterJobsPage = () => {
  const { showSuccess, showError } = useToast();
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [jobToDelete, setJobToDelete] = useState(null);
  const [actionInProgress, setActionInProgress] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      });
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery.trim()) params.append('q', searchQuery.trim());

      const res = await api.get(`/recruiter/jobs?${params.toString()}`);
      if (res.data) {
        setJobs(res.data.jobs || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      showError(err.message || 'Failed to retrieve your job listings.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchQuery, showError]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleToggleStatus = async (job) => {
    setActionInProgress(true);
    try {
      const res = await api.patch(`/jobs/${job._id}/toggle-status`);
      showSuccess(res.data.message || `Listing status updated to ${res.data.status}`);
      setJobs((prev) =>
        prev.map((j) => (j._id === job._id ? { ...j, status: res.data.status } : j))
      );
    } catch (err) {
      showError(err.message || 'Failed to toggle listing status.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!jobToDelete) return;
    setActionInProgress(true);
    try {
      const res = await api.delete(`/jobs/${jobToDelete._id}`);
      showSuccess(res.data.message || 'Job listing deleted successfully.');
      setJobToDelete(null);
      fetchJobs();
    } catch (err) {
      showError(err.message || 'Failed to delete job listing.');
    } finally {
      setActionInProgress(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
                Job Listings Management
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Manage, edit, and monitor candidate inflow for your job and internship posts.
              </p>
            </div>

            <Link to="/recruiter/jobs/create" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <PlusCircle size={18} /> Post New Opportunity
            </Link>
          </div>

          {/* Search & Filter Bar */}
          <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                <input
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  placeholder="Filter by title, location, or type..."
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
                  <option value="all">All Statuses</option>
                  <option value="Open">Open Only</option>
                  <option value="Closed">Closed Only</option>
                </select>
              </div>
            </div>
          </div>

          {/* Listings Table / Empty State */}
          {loading ? (
            <LoadingSpinner text="Loading your listings..." />
          ) : jobs.length === 0 ? (
            <div className="card" style={{ padding: '3rem 1.5rem' }}>
              <EmptyState
                title="No job listings found"
                description={searchQuery || statusFilter !== 'all' ? "No listings matched your search criteria." : "You haven't posted any opportunities yet. Create your first opening to attract talent."}
                actionLabel={searchQuery || statusFilter !== 'all' ? "Reset Filters" : "Post Opportunity"}
                actionLink={searchQuery || statusFilter !== 'all' ? undefined : "/recruiter/jobs/create"}
                onAction={searchQuery || statusFilter !== 'all' ? () => { setSearchQuery(''); setStatusFilter('all'); setPage(1); } : undefined}
              />
            </div>
          ) : (
            <div className="card" style={{ padding: '1rem' }}>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Position Title</th>
                      <th>Type & Mode</th>
                      <th>Location</th>
                      <th>Deadline</th>
                      <th>Applicants</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job._id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>
                            <Link to={`/jobs/${job._id}`} style={{ color: 'var(--secondary)' }}>
                              {job.title}
                            </Link>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                            Posted {new Date(job.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.875rem' }}>{job.employmentType}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{job.workMode}</div>
                        </td>
                        <td>{job.location}</td>
                        <td>{new Date(job.applicationDeadline).toLocaleDateString()}</td>
                        <td>
                          <Link
                            to={`/recruiter/jobs/${job._id}/applicants`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '4px 10px',
                              backgroundColor: 'var(--primary-light)',
                              color: 'var(--primary)',
                              borderRadius: 'var(--radius-full)',
                              fontSize: '0.85rem',
                              fontWeight: 700,
                              textDecoration: 'none',
                            }}
                          >
                            <Users size={14} />
                            {job.applicationsCount || 0}
                          </Link>
                        </td>
                        <td>
                          <span className={`badge ${job.status === 'Open' ? 'badge-success' : 'badge-danger'}`}>
                            {job.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                            <Link
                              to={`/recruiter/jobs/${job._id}/applicants`}
                              className="btn btn-secondary btn-sm"
                              title="View Candidate Applicants"
                            >
                              <Users size={15} />
                            </Link>
                            <Link
                              to={`/recruiter/jobs/${job._id}/edit`}
                              className="btn btn-secondary btn-sm"
                              title="Edit Listing"
                            >
                              <Edit size={15} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(job)}
                              className="btn btn-secondary btn-sm"
                              title={job.status === 'Open' ? 'Close Listing' : 'Re-open Listing'}
                              disabled={actionInProgress}
                            >
                              <Power size={15} color={job.status === 'Open' ? 'var(--warning)' : 'var(--success)'} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setJobToDelete(job)}
                              className="btn btn-danger btn-sm"
                              title="Delete Listing"
                              disabled={actionInProgress}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div style={{ marginTop: '1.25rem' }}>
                  <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <ConfirmModal
        isOpen={Boolean(jobToDelete)}
        onClose={() => setJobToDelete(null)}
        onConfirm={handleDeleteJob}
        title="Delete Job Listing?"
        message={`Are you sure you want to permanently delete the listing "${jobToDelete?.title}"? All applicant submissions for this listing will also be permanently deleted.`}
        confirmText="Yes, Delete Job"
        isDanger={true}
      />
    </div>
  );
};

export default RecruiterJobsPage;
