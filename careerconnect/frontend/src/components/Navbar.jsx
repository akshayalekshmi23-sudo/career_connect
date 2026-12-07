import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, Menu, X, LogOut, User, LayoutDashboard, PlusCircle, FileText, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Navbar = () => {
  const { user, logout, isStudent, isRecruiter } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showSuccess('You have been logged out.');
    navigate('/login');
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  return (
    <header style={{
      backgroundColor: '#ffffff',
      borderBottom: '1px solid var(--border-color)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '70px',
      }}>
        <Link to="/" onClick={closeMenus} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontWeight: 800,
          fontSize: '1.35rem',
          color: 'var(--secondary)',
          textDecoration: 'none',
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            backgroundColor: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)',
          }}>
            <Briefcase size={20} />
          </div>
          <span>Career<span style={{ color: 'var(--primary)' }}>Connect</span></span>
        </Link>

        <nav style={{
          display: 'none',
          alignItems: 'center',
          gap: '1.75rem',
        }} className="desktop-nav">
          <NavLink
            to="/jobs"
            style={({ isActive }) => ({
              fontWeight: 600,
              fontSize: '0.925rem',
              color: isActive ? 'var(--primary)' : 'var(--text-muted)',
              textDecoration: 'none',
            })}
          >
            Find Opportunities
          </NavLink>

          {isStudent && (
            <>
              <NavLink
                to="/student/dashboard"
                style={({ isActive }) => ({
                  fontWeight: 600,
                  fontSize: '0.925rem',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  textDecoration: 'none',
                })}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/student/applications"
                style={({ isActive }) => ({
                  fontWeight: 600,
                  fontSize: '0.925rem',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  textDecoration: 'none',
                })}
              >
                My Applications
              </NavLink>
            </>
          )}

          {isRecruiter && (
            <>
              <NavLink
                to="/recruiter/dashboard"
                style={({ isActive }) => ({
                  fontWeight: 600,
                  fontSize: '0.925rem',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  textDecoration: 'none',
                })}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/recruiter/jobs"
                style={({ isActive }) => ({
                  fontWeight: 600,
                  fontSize: '0.925rem',
                  color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                  textDecoration: 'none',
                })}
              >
                Manage Jobs
              </NavLink>
              <NavLink
                to="/recruiter/jobs/create"
                className="btn btn-primary btn-sm"
              >
                <PlusCircle size={15} /> Post Job
              </NavLink>
            </>
          )}
        </nav>

        <div style={{ display: 'none', alignItems: 'center', gap: '1rem' }} className="desktop-auth">
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'none',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  padding: '4px 12px 4px 6px',
                  cursor: 'pointer',
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: isStudent ? 'var(--primary-light)' : '#ecfdf5',
                  color: isStudent ? 'var(--primary)' : 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)' }}>
                    {user.name.split(' ')[0]}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', textTransform: 'capitalize' }}>
                    {user.role}
                  </div>
                </div>
                <ChevronDown size={14} color="var(--text-muted)" />
              </button>

              {userDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  marginTop: '8px',
                  width: '210px',
                  backgroundColor: '#ffffff',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border-color)',
                  padding: '6px',
                  zIndex: 200,
                  animation: 'slideUp 0.15s ease-out',
                }}>
                  {isStudent && (
                    <>
                      <Link
                        to="/student/dashboard"
                        onClick={closeMenus}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.875rem', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)' }}
                      >
                        <LayoutDashboard size={16} /> Dashboard
                      </Link>
                      <Link
                        to="/student/profile"
                        onClick={closeMenus}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.875rem', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)' }}
                      >
                        <User size={16} /> Profile & Resume
                      </Link>
                      <Link
                        to="/student/applications"
                        onClick={closeMenus}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.875rem', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)' }}
                      >
                        <FileText size={16} /> My Applications
                      </Link>
                    </>
                  )}

                  {isRecruiter && (
                    <>
                      <Link
                        to="/recruiter/dashboard"
                        onClick={closeMenus}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.875rem', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)' }}
                      >
                        <LayoutDashboard size={16} /> Dashboard
                      </Link>
                      <Link
                        to="/recruiter/jobs"
                        onClick={closeMenus}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', fontSize: '0.875rem', color: 'var(--text-main)', borderRadius: 'var(--radius-sm)' }}
                      >
                        <Briefcase size={16} /> Manage Jobs
                      </Link>
                    </>
                  )}

                  <hr style={{ margin: '6px 0', border: 'none', borderTop: '1px solid var(--border-color)' }} />

                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 12px',
                      fontSize: '0.875rem',
                      color: 'var(--danger)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-sm)',
                      textAlign: 'left',
                    }}
                  >
                    <LogOut size={16} /> Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Log In
              </Link>
              <Link to="/register/student" className="btn btn-primary btn-sm">
                Student Sign Up
              </Link>
              <Link to="/register/recruiter" className="btn btn-dark btn-sm">
                For Employers
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: 'var(--secondary)',
            cursor: 'pointer',
            padding: '6px',
          }}
          className="mobile-toggle"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid var(--border-color)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}>
          <Link to="/jobs" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
            Find Opportunities
          </Link>

          {isStudent && (
            <>
              <Link to="/student/dashboard" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                Student Dashboard
              </Link>
              <Link to="/student/profile" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                Profile & Resume
              </Link>
              <Link to="/student/applications" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                My Applications
              </Link>
            </>
          )}

          {isRecruiter && (
            <>
              <Link to="/recruiter/dashboard" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                Recruiter Dashboard
              </Link>
              <Link to="/recruiter/jobs" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                Manage Jobs
              </Link>
              <Link to="/recruiter/jobs/create" onClick={closeMenus} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                + Post a New Job
              </Link>
            </>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Signed in as: <strong>{user.name}</strong> ({user.role})
              </div>
              <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">
                <LogOut size={16} /> Log Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/login" onClick={closeMenus} className="btn btn-secondary">
                Log In
              </Link>
              <Link to="/register/student" onClick={closeMenus} className="btn btn-primary">
                Student Sign Up
              </Link>
              <Link to="/register/recruiter" onClick={closeMenus} className="btn btn-dark">
                Recruiter Sign Up
              </Link>
            </div>
          )}
        </div>
      )}

      <style>{`
        @media (min-width: 860px) {
          .desktop-nav { display: flex !important; }
          .desktop-auth { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
