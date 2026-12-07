import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ text = 'Loading...', size = 32, fullPage = false }) => {
  const content = (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: '2rem',
      color: 'var(--text-muted)',
    }}>
      <Loader2 size={size} className="spinner" color="var(--primary)" />
      {text && <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>{text}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
