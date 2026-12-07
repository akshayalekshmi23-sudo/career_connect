import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, RotateCcw, Briefcase } from 'lucide-react';
import api from '../api/axiosClient';
import JobCard from '../components/JobCard';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export const JobsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const q = searchParams.get('q') || '';
  const employmentType = searchParams.get('employmentType') || 'all';
  const workMode = searchParams.get('workMode') || 'all';
  const location = searchParams.get('location') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page'), 10) || 1;

  const [searchInput, setSearchInput] = useState(q);
  const [locationInput, setLocationInput] = useState(location);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
        status: 'Open',
        sort,
      };
      if (q) params.q = q;
      if (employmentType !== 'all') params.employmentType = employmentType;
      if (workMode !== 'all') params.workMode = workMode;
      if (location) params.location = location;

      const res = await api.get('/jobs', { params });
      if (res.data) {
        setJobs(res.data.jobs || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err.message);
    } finally {
      setLoading(false);
    }
  }, [q, employmentType, workMode, location, sort, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchInput.trim()) next.set('q', searchInput.trim());
    else next.delete('q');

    if (locationInput.trim()) next.set('location', locationInput.trim());
    else next.delete('location');

    next.set('page', '1');
    setSearchParams(next);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setLocationInput('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(q || (employmentType && employmentType !== 'all') || (workMode && workMode !== 'all') || location);

  return (
    <div className="page-container">
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.25rem', color: 'var(--secondary)' }}>Explore Opportunities</h1>
          <p style={{ marginTop: '0.4rem', fontSize: '1.05rem' }}>
            Discover verified jobs and internships from forward-thinking companies.
          </p>
        </div>

        <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
          <form onSubmit={handleSearchSubmit} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr)) auto',
            gap: '12px',
            alignItems: 'center',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.85rem', backgroundColor: '#ffffff' }}>
              <Search size={18} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Job title, skills, or keyword..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.925rem' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.5rem 0.85rem', backgroundColor: '#ffffff' }}>
              <MapPin size={18} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="City or location..."
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.925rem' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>
              Search
            </button>
          </form>

          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-color)',
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              <select
                value={employmentType}
                onChange={(e) => updateParam('employmentType', e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                aria-label="Filter by employment type"
              >
                <option value="all">All Types</option>
                <option value="Internship">Internship</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>

              <select
                value={workMode}
                onChange={(e) => updateParam('workMode', e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                aria-label="Filter by work mode"
              >
                <option value="all">All Work Modes</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="form-select"
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                aria-label="Sort listings"
              >
                <option value="newest">Sort: Newest First</option>
                <option value="deadline">Sort: Deadline Approaching</option>
                <option value="salary">Sort: Highest Salary</option>
                <option value="oldest">Sort: Oldest First</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--danger)' }}
                >
                  <RotateCcw size={14} /> Clear Filters
                </button>
              )}
            </div>

            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Showing <strong>{jobs.length}</strong> of <strong>{total}</strong> opportunities
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner fullPage text="Loading opportunities..." />
        ) : jobs.length > 0 ? (
          <>
            <div className="grid-3">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(newPage) => {
                const next = new URLSearchParams(searchParams);
                next.set('page', String(newPage));
                setSearchParams(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No matching opportunities found"
            description="Try modifying your keyword search, removing active filters, or checking back soon."
            actionLabel="Reset Search"
            onAction={handleClearFilters}
          />
        )}
      </div>
    </div>
  );
};

export default JobsPage;
