import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  CheckCircle2,
  Send,
  AlertCircle,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

export const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStudent, isRecruiter } = useAuth();
  const { showSuccess, showError } = useToast();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (res.data && res.data.job) {
          setJob(res.data.job);
        }
      } catch (err) {
        showError(err.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id, showError]);

  if (loading) {
    return <LoadingSpinner fullPage text="Loading position details..." />;
  }

  if (!job) {
    return (
      <div className="page-container container" style={{ textAlign: 'center', padding: '4rem 0' }}>
        <h2>Opportunity Not Found</h2>
        <p style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>The requested job listing may have been removed or does not exist.</p>
        <Link to="/jobs" className="btn btn-primary">Back to Listings</Link>
      </div>
    );
  }

  const isDeadlinePassed = job.applicationDeadline && new Date(job.applicationDeadline) < new Date();
  const isJobClosed = job.status === 'Closed' || isDeadlinePassed;
  const isOwnerRecruiter = isRecruiter && job.recruiter?._id === user?._id;
  const hasResume = Boolean(user?.studentProfile?.resume?.fileKey);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!hasResume) {
      showError('Please upload your resume in your profile before applying.');
      navigate('/student/profile');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/jobs/${job._id}/applications`, { coverLetter });
      showSuccess('Application submitted successfully!');
      setApplyModalOpen(false);
      setJob((prev) => ({
        ...prev,
        hasApplied: true,
        studentApplication: res.data.application,
        applicationsCount: (prev.applicationsCount || 0) + 1,
      }));
    } catch (err) {
      showError(err.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="container">
        <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to all opportunities
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: '2rem' }} className="job-detail-grid">
          <div>
            <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 600, fontSize: '0.95rem' }}>
                    <Building2 size={18} />
                    {job.companyName}
                  </div>
                  <h1 style={{ fontSize: '1.85rem', color: 'var(--secondary)', marginTop: '6px' }}>
                    {job.title}
                  </h1>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <StatusBadge status={job.status} />
                  <span className="badge badge-primary">{job.employmentType}</span>
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                backgroundColor: 'var(--bg-main)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-md)',
                marginTop: '1.25rem',
              }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase' }}>Location</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <MapPin size={15} color="var(--primary)" /> {job.location} ({job.workMode})
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase' }}>Compensation</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <DollarSign size={15} color="var(--success)" />
                    {job.stipend || (job.salaryMin ? `$${job.salaryMin.toLocaleString()} - $${job.salaryMax?.toLocaleString()}/yr` : 'Competitive')}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase' }}>Application Deadline</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: isDeadlinePassed ? 'var(--danger)' : 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <Calendar size={15} color={isDeadlinePassed ? 'var(--danger)' : 'var(--text-muted)'} />
                    {isDeadlinePassed ? 'Closed' : new Date(job.applicationDeadline).toLocaleDateString()}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600, textTransform: 'uppercase' }}>Experience</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--secondary)', marginTop: '2px' }}>
                    {job.experience || 'Fresher / Any'}
                  </div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>About the Role</h2>
              <p style={{ lineHeight: 1.7, fontSize: '0.95rem', color: '#334155', whiteSpace: 'pre-line', marginBottom: '2rem' }}>
                {job.description}
              </p>

              {job.responsibilities && job.responsibilities.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Key Responsibilities</h3>
                  <ul style={{ paddingLeft: '1.25rem', lineHeight: 1.8, fontSize: '0.95rem', color: '#334155' }}>
                    {job.responsibilities.map((resp, idx) => (
                      <li key={idx} style={{ marginBottom: '0.4rem' }}>{resp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.requiredSkills && job.requiredSkills.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Required Skills &amp; Proficiencies</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {job.requiredSkills.map((skill, idx) => (
                      <span key={idx} className="badge badge-primary" style={{ fontSize: '0.825rem', padding: '0.35rem 0.75rem' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {job.eligibilityCriteria && (
                <div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Eligibility &amp; Candidate Criteria</h3>
                  <p style={{ lineHeight: 1.6, fontSize: '0.925rem', color: '#334155' }}>
                    {job.eligibilityCriteria}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="card" style={{ padding: '1.75rem', position: 'sticky', top: '90px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Apply for Opportunity</h3>

              {job.hasApplied ? (
                <div style={{
                  backgroundColor: 'var(--success-light)',
                  border: '1px solid var(--success-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  marginBottom: '1.25rem',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#065f46', fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
                    <CheckCircle2 size={18} />
                    Application Submitted!
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#047857' }}>
                    Current status: <strong>{job.studentApplication?.status || 'Applied'}</strong>
                  </p>
                  <Link to="/student/applications" className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem', width: '100%' }}>
                    View in Applications
                  </Link>
                </div>
              ) : isJobClosed ? (
                <div style={{
                  backgroundColor: 'var(--bg-main)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  marginBottom: '1.25rem',
                  textAlign: 'center',
                }}>
                  <p style={{ fontWeight: 600, color: 'var(--danger)' }}>Applications Closed</p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {isDeadlinePassed ? 'The application deadline has passed.' : 'This position is currently closed.'}
                  </p>
                </div>
              ) : isOwnerRecruiter ? (
                <div style={{ marginBottom: '1.25rem' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    You created this job listing.
                  </p>
                  <Link to={`/recruiter/jobs/${job._id}/applications`} className="btn btn-primary" style={{ width: '100%', marginBottom: '0.5rem' }}>
                    View Applicants ({job.applicationsCount || 0})
                  </Link>
                  <Link to={`/recruiter/jobs/${job._id}/edit`} className="btn btn-secondary" style={{ width: '100%' }}>
                    Edit Listing
                  </Link>
                </div>
              ) : isStudent ? (
                <div style={{ marginBottom: '1.25rem' }}>
                  {!hasResume && (
                    <div className="alert alert-danger" style={{ padding: '0.75rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
                      <AlertCircle size={16} />
                      <div>
                        Resume missing! <Link to="/student/profile" style={{ textDecoration: 'underline' }}>Upload resume</Link> to apply.
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setApplyModalOpen(true)}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                    disabled={!hasResume}
                  >
                    <Send size={18} /> Apply Now
                  </button>
                </div>
              ) : isRecruiter ? (
                <div className="alert alert-info" style={{ fontSize: '0.85rem' }}>
                  Recruiter accounts cannot apply to jobs. Switch to a student profile to submit applications.
                </div>
              ) : (
                <div style={{ marginBottom: '1.25rem' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Sign in to your student account to apply with your verified profile and resume.
                  </p>
                  <Link to={`/login?redirect=/jobs/${job._id}`} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                    Log In to Apply
                  </Link>
                </div>
              )}

              <div style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '1.25rem',
                marginTop: '1.25rem',
              }}>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem', color: 'var(--secondary)' }}>
                  About {job.companyName}
                </h4>
                {job.recruiter?.recruiterProfile?.companyDescription && (
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                    {job.recruiter.recruiterProfile.companyDescription}
                  </p>
                )}
                {job.recruiter?.recruiterProfile?.companyWebsite && (
                  <a
                    href={job.recruiter.recruiterProfile.companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.825rem', fontWeight: 600, display: 'inline-block' }}
                  >
                    Visit Company Website &rarr;
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {applyModalOpen && (
          <div className="modal-overlay" onClick={() => setApplyModalOpen(false)}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Apply to {job.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                At {job.companyName} &bull; {job.location}
              </p>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)',
                marginBottom: '1.25rem',
              }}>
                <FileText size={20} color="var(--primary)" />
                <div style={{ fontSize: '0.85rem', flex: 1 }}>
                  <div>Attached Resume: <strong>{user?.studentProfile?.resume?.originalName}</strong></div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                    Your current profile resume will be snapshotted and delivered securely.
                  </div>
                </div>
              </div>

              <form onSubmit={handleApply}>
                <div className="form-group">
                  <label className="form-label">Cover Letter or Note to Recruiter (Optional)</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe why you're a great fit for this position and mention any relevant projects..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    rows={4}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setApplyModalOpen(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting Application...' : 'Confirm Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 860px) {
          .job-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default JobDetailPage;
