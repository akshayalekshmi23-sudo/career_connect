import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#0f172a',
      color: '#94a3b8',
      padding: '4rem 0 2rem',
      borderTop: '1px solid #1e293b',
      marginTop: 'auto',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2.5rem',
          marginBottom: '3rem',
        }}>
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontWeight: 800,
              fontSize: '1.25rem',
              color: '#ffffff',
              marginBottom: '1rem',
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}>
                <Briefcase size={18} />
              </div>
              <span>CareerConnect</span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, color: '#94a3b8', marginBottom: '1.25rem' }}>
              The modern college placement and internship platform bridging motivated students with premier recruiters worldwide.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#10b981' }}>
              <ShieldCheck size={16} /> Verified Placement Ecosystem
            </div>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Discover
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <li><Link to="/jobs" style={{ color: '#94a3b8' }}>Browse All Opportunities</Link></li>
              <li><Link to="/jobs?employmentType=Internship" style={{ color: '#94a3b8' }}>Summer Internships</Link></li>
              <li><Link to="/jobs?workMode=Remote" style={{ color: '#94a3b8' }}>Remote Engineering Jobs</Link></li>
              <li><Link to="/jobs?employmentType=Full-time" style={{ color: '#94a3b8' }}>Graduate Positions</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              For Candidates
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <li><Link to="/register/student" style={{ color: '#94a3b8' }}>Create Student Profile</Link></li>
              <li><Link to="/student/dashboard" style={{ color: '#94a3b8' }}>Student Dashboard</Link></li>
              <li><Link to="/student/profile" style={{ color: '#94a3b8' }}>Upload Resume</Link></li>
              <li><Link to="/student/applications" style={{ color: '#94a3b8' }}>Track Applications</Link></li>
            </ul>
          </div>

          <div>
            <h4 style={{ color: '#ffffff', fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              For Recruiters
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <li><Link to="/register/recruiter" style={{ color: '#94a3b8' }}>Employer Registration</Link></li>
              <li><Link to="/recruiter/jobs/create" style={{ color: '#94a3b8' }}>Post an Opportunity</Link></li>
              <li><Link to="/recruiter/dashboard" style={{ color: '#94a3b8' }}>Candidate Tracking Pipeline</Link></li>
              <li><Link to="/login" style={{ color: '#94a3b8' }}>Recruiter Portal Login</Link></li>
            </ul>
          </div>
        </div>

        <div style={{
          paddingTop: '2rem',
          borderTop: '1px solid #1e293b',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.825rem',
        }}>
          <div>
            &copy; {new Date().getFullYear()} CareerConnect Portal. Production Ready &amp; Open Source.
          </div>
          <div>Built with React, Node.js &amp; MongoDB</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
