import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  PlusCircle,
  Users,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = () => {
  const { user, isStudent, isRecruiter } = useAuth();

  const navItemStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '0.75rem 1rem',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.9rem',
    fontWeight: 600,
    textDecoration: 'none',
    transition: 'var(--transition)',
    backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
    color: isActive ? 'var(--primary)' : 'var(--text-muted)',
    borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
  });

  return (
    <aside className="dashboard-sidebar">
      <div className="card" style={{ padding: '1.25rem', position: 'sticky', top: '90px' }}>
        <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-subtle)', fontWeight: 700 }}>
            {isStudent ? 'Student Space' : 'Recruiter Portal'}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--secondary)', marginTop: '4px' }}>
            {user?.name}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            {isStudent ? (user?.studentProfile?.college || 'Student') : (user?.recruiterProfile?.companyName || 'Recruiter')}
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {isStudent && (
            <>
              <NavLink to="/student/dashboard" style={navItemStyle}>
                <LayoutDashboard size={18} /> Dashboard
              </NavLink>
              <NavLink to="/student/profile" style={navItemStyle}>
                <User size={18} /> Profile & Resume
              </NavLink>
              <NavLink to="/student/applications" style={navItemStyle}>
                <FileText size={18} /> My Applications
              </NavLink>
              <NavLink to="/jobs" style={navItemStyle}>
                <Search size={18} /> Explore Jobs
              </NavLink>
            </>
          )}

          {isRecruiter && (
            <>
              <NavLink to="/recruiter/dashboard" style={navItemStyle}>
                <LayoutDashboard size={18} /> Overview
              </NavLink>
              <NavLink to="/recruiter/jobs" style={navItemStyle} end>
                <Briefcase size={18} /> Manage Listings
              </NavLink>
              <NavLink to="/recruiter/jobs/create" style={navItemStyle}>
                <PlusCircle size={18} /> Post New Opportunity
              </NavLink>
              <NavLink to="/recruiter/applicants" style={navItemStyle}>
                <Users size={18} /> Candidate Pipeline
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
