import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Users, Building, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../api/axiosClient';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';

export const HomePage = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/jobs?limit=6&status=Open');
        if (res.data && res.data.jobs) {
          setFeaturedJobs(res.data.jobs);
        }
      } catch (err) {
        console.error('Failed to load featured jobs:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  return (
    <div>
      <section style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#ffffff',
        padding: '5rem 0 6rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '780px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'rgba(37, 99, 235, 0.2)',
              border: '1px solid rgba(59, 130, 246, 0.4)',
              color: '#93c5fd',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '1.5rem',
            }}>
              <Sparkles size={16} /> Campus Placement &amp; Internship Network 2026
            </div>

            <h1 style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.5rem)',
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#ffffff',
              marginBottom: '1.25rem',
            }}>
              Launch Your Career with Premier <span style={{ color: '#60a5fa' }}>Jobs &amp; Internships</span>
            </h1>

            <p style={{
              fontSize: 'clamp(1rem, 2vw, 1.2rem)',
              color: '#cbd5e1',
              marginBottom: '2.5rem',
              lineHeight: 1.6,
            }}>
              Connect directly with verified tech leaders and recruiters. Maintain your profile, upload your resume securely, and track application milestones with complete transparency.
            </p>

            <form onSubmit={handleHeroSearch} style={{
              backgroundColor: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
              maxWidth: '620px',
              margin: '0 auto 2.5rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', padding: '0 12px', color: 'var(--text-muted)', flex: 1 }}>
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Search by role, company, skills, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    padding: '10px 12px',
                    width: '100%',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
                Search Jobs
              </button>
            </form>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1.5rem',
              maxWidth: '600px',
              margin: '0 auto',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              paddingTop: '2rem',
            }}>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>500+</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Active Openings</div>
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>120+</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Top Recruiters</div>
              </div>
              <div>
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff' }}>98%</div>
                <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Verified Students</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: '4.5rem 0', backgroundColor: 'var(--bg-main)' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '2.5rem',
            gap: '1rem',
          }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.05em' }}>
                Handpicked Positions
              </span>
              <h2 style={{ fontSize: '2rem', color: 'var(--secondary)', marginTop: '4px' }}>
                Featured Opportunities
              </h2>
            </div>
            <Link to="/jobs" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              View All Openings <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching latest positions..." />
          ) : featuredJobs.length > 0 ? (
            <div className="grid-3">
              {featuredJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p>No featured jobs currently published. Explore the jobs directory or seed demo data.</p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
                Explore All Jobs
              </Link>
            </div>
          )}
        </div>
      </section>

      <section style={{ padding: '4.5rem 0', backgroundColor: '#ffffff', borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3.5rem' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>Engineered for Both Students and Employers</h2>
            <p>Every feature built to streamline placement drives, simplify application screening, and eliminate candidate anxiety.</p>
          </div>

          <div className="grid-2">
            <div className="card" style={{ padding: '2.5rem', backgroundColor: '#f8fafc' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}>
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.75rem' }}>For Students &amp; Graduates</h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Create your verified profile, showcase your skills, upload your resume, and apply to openings with one click.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="var(--success)" /> Instant profile creation &amp; resume snapshots
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="var(--success)" /> Real-time status tracker (Under Review, Shortlisted, Hired)
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="var(--success)" /> Filter by remote work, stipend, or full-time roles
                </li>
              </ul>
              <Link to="/register/student" className="btn btn-primary">
                Register as Student
              </Link>
            </div>

            <div className="card" style={{ padding: '2.5rem', backgroundColor: '#f8fafc' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: 'var(--secondary)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}>
                <Building size={24} />
              </div>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '0.75rem' }}>For Recruiters &amp; Companies</h3>
              <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Post high-impact roles, review candidate resumes securely, and advance candidates through a structured hiring pipeline.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="var(--primary)" /> Full CRUD control over job listings and deadlines
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="var(--primary)" /> Secure candidate resume streaming with zero public exposure
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="var(--primary)" /> Update application status with custom candidate notes
                </li>
              </ul>
              <Link to="/register/recruiter" className="btn btn-dark">
                Register as Recruiter
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
