import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Calendar, Building2, ArrowRight } from 'lucide-react';
import StatusBadge from './StatusBadge';

export const JobCard = ({ job }) => {
  const isDeadlinePassed = job.applicationDeadline && new Date(job.applicationDeadline) < new Date();
  const formattedDeadline = job.applicationDeadline
    ? new Date(job.applicationDeadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Ongoing';

  const getSalaryText = () => {
    if (job.stipend) return job.stipend;
    if (job.salaryMin && job.salaryMax) {
      return `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}/yr`;
    }
    if (job.salaryMin) return `From $${job.salaryMin.toLocaleString()}/yr`;
    return 'Competitive';
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.75rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Building2 size={14} />
            {job.companyName}
          </span>
          <h3 style={{ fontSize: '1.15rem', marginTop: '4px', color: 'var(--secondary)' }}>
            <Link to={`/jobs/${job._id}`} style={{ color: 'inherit' }}>
              {job.title}
            </Link>
          </h3>
        </div>
        <StatusBadge status={job.status} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '0.5rem 0 1rem' }}>
        <span className="badge badge-neutral" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <MapPin size={12} /> {job.location}
        </span>
        <span className="badge badge-primary">
          <Briefcase size={12} /> {job.employmentType}
        </span>
        <span className="badge badge-neutral">
          {job.workMode}
        </span>
      </div>

      <p style={{
        fontSize: '0.875rem',
        color: 'var(--text-muted)',
        marginBottom: '1rem',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        flex: 1,
      }}>
        {job.description}
      </p>

      {job.requiredSkills && job.requiredSkills.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '1.25rem' }}>
          {job.requiredSkills.slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              style={{
                fontSize: '0.75rem',
                backgroundColor: 'var(--bg-main)',
                color: 'var(--text-muted)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
              }}
            >
              {skill}
            </span>
          ))}
          {job.requiredSkills.length > 3 && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', alignSelf: 'center' }}>
              +{job.requiredSkills.length - 3} more
            </span>
          )}
        </div>
      )}

      <div style={{
        paddingTop: '0.85rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 'auto',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <DollarSign size={13} color="var(--success)" />
            {getSalaryText()}
          </span>
          <span style={{ fontSize: '0.725rem', color: isDeadlinePassed ? 'var(--danger)' : 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
            <Calendar size={11} />
            {isDeadlinePassed ? 'Deadline Passed' : `Ends: ${formattedDeadline}`}
          </span>
        </div>

        <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm" style={{ padding: '0.4rem 0.85rem' }}>
          Details <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
