import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const UnauthorizedPage = () => {
  const { user } = useAuth();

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
        width: '72px',
        height: '72px',
        borderRadius: '50%',
        backgroundColor: 'var(--danger-light)',
        color: 'var(--danger)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1.5rem',
      }}>
        <ShieldAlert size={36} />
      </div>

      <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>
        Access Restricted
      </h1>

      <p style={{ maxWidth: '480px', marginBottom: '2rem', fontSize: '1rem', color: 'var(--text-muted)' }}>
        You do not have the required role or permissions to view this protected resource.
        {user ? ` You are signed in as a ${user.role}.` : ' Please sign in with an authorized account.'}
      </p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <Home size={18} /> Return to Home
        </Link>
        <button
          onClick={() => window.history.back()}
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <ArrowLeft size={18} /> Go Back
        </button>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
