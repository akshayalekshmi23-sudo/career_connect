import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="container" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '65vh',
      textAlign: 'center',
      padding: '3rem 1.5rem',
    }}>
      <div style={{
        fontSize: '6rem',
        fontWeight: 800,
        lineHeight: 1,
        color: 'var(--primary)',
        letterSpacing: '-0.05em',
        marginBottom: '0.5rem',
      }}>
        404
      </div>

      <div style={{
        width: '54px',
        height: '54px',
        borderRadius: '50%',
        backgroundColor: 'var(--primary-light)',
        color: 'var(--primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1.25rem',
      }}>
        <Compass size={28} />
      </div>

      <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>
        Page Not Found
      </h1>

      <p style={{ maxWidth: '480px', marginBottom: '2rem', fontSize: '1rem', color: 'var(--text-muted)' }}>
        The page you are looking for does not exist, has been moved, or is temporarily unavailable.
      </p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Home size={18} /> Return to Home
        </Link>
        <Link to="/jobs" className="btn btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Search size={18} /> Browse Opportunities
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
