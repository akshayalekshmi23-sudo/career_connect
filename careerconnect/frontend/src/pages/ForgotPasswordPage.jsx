import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send, CheckCircle2, KeyRound } from 'lucide-react';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [devResetToken, setDevResetToken] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSubmitted(true);
      showSuccess(res.data.message || 'Password reset request submitted.');
      if (res.data.devResetToken) {
        setDevResetToken(res.data.devResetToken);
      }
    } catch (err) {
      showError(err.message || 'Failed to submit password reset request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '520px', padding: '3rem 1.5rem' }}>
      <div className="card" style={{ padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}>
            <KeyRound size={28} />
          </div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Forgot Password</h1>
          <p style={{ fontSize: '0.925rem' }}>
            Enter your account email address and we'll send you instructions to reset your password.
          </p>
        </div>

        {submitted ? (
          <div>
            <div style={{
              padding: '1.25rem',
              backgroundColor: 'var(--success-light)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--success-border)',
              display: 'flex',
              gap: '12px',
              marginBottom: '1.5rem',
            }}>
              <CheckCircle2 color="var(--success)" size={22} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <h4 style={{ color: 'var(--success)', marginBottom: '4px' }}>Request Dispatched</h4>
                <p style={{ fontSize: '0.875rem', color: '#065f46', margin: 0 }}>
                  If an account exists with that email address, password reset instructions have been generated.
                </p>
              </div>
            </div>

            {devResetToken && (
              <div style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-card-subtle)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                border: '1px dashed var(--border-color)',
              }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  DEVELOPMENT MODE DETECTED (No SMTP)
                </div>
                <p style={{ fontSize: '0.85rem', marginBottom: '10px' }}>
                  Use this generated reset link directly:
                </p>
                <Link
                  to={`/reset-password?token=${devResetToken}`}
                  className="btn btn-primary btn-sm"
                  style={{ display: 'inline-flex', width: '100%', justifyContent: 'center' }}
                >
                  Proceed to Reset Password
                </Link>
              </div>
            )}

            <div style={{ textAlign: 'center' }}>
              <Link to="/login" style={{ fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ArrowLeft size={16} /> Return to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={18}
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-subtle)',
                  }}
                />
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  style={{ paddingLeft: '40px' }}
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              <Send size={18} />
              {loading ? 'Submitting...' : 'Send Reset Instructions'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
              <Link to="/login" style={{ fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ArrowLeft size={16} /> Back to Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
