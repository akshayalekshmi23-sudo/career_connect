import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Briefcase,
  ArrowLeft,
  Building,
  MapPin,
  Calendar,
  DollarSign,
  Plus,
  X,
  Save,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';

export const EditJobPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    companyName: '',
    employmentType: 'Full-time',
    workMode: 'On-site',
    location: '',
    salaryMin: '',
    salaryMax: '',
    stipend: '',
    experience: '',
    eligibilityCriteria: '',
    applicationDeadline: '',
    description: '',
    responsibilities: '',
    requiredSkills: [],
    status: 'Open',
  });

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (res.data && res.data.job) {
          const j = res.data.job;
          setFormData({
            title: j.title || '',
            companyName: j.companyName || '',
            employmentType: j.employmentType || 'Full-time',
            workMode: j.workMode || 'On-site',
            location: j.location || '',
            salaryMin: j.salaryMin || '',
            salaryMax: j.salaryMax || '',
            stipend: j.stipend || '',
            experience: j.experience || '',
            eligibilityCriteria: j.eligibilityCriteria || '',
            applicationDeadline: j.applicationDeadline ? j.applicationDeadline.split('T')[0] : '',
            description: j.description || '',
            responsibilities: Array.isArray(j.responsibilities) ? j.responsibilities.join('\n') : '',
            requiredSkills: j.requiredSkills || [],
            status: j.status || 'Open',
          });
        }
      } catch (err) {
        showError(err.message || 'Failed to fetch job details for editing.');
        navigate('/recruiter/jobs');
      } finally {
        setInitialLoading(false);
      }
    };
    fetchJob();
  }, [id, navigate, showError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (formData.requiredSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      showError('Skill already added.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      requiredSkills: [...prev.requiredSkills, trimmed],
    }));
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showError('Please provide a job title.');
      return;
    }
    if (!formData.location.trim()) {
      showError('Please specify the location.');
      return;
    }
    if (formData.requiredSkills.length === 0) {
      showError('Please include at least one required skill.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : null,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : null,
        responsibilities: formData.responsibilities
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
      };

      const res = await api.patch(`/jobs/${id}`, payload);
      showSuccess(res.data.message || 'Job listing updated successfully!');
      navigate('/recruiter/jobs');
    } catch (err) {
      showError(err.message || 'Failed to update job listing.');
    } finally {
      setSaving(false);
    }
  };

  if (initialLoading) {
    return <LoadingSpinner fullPage text="Retrieving job information..." />;
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Link to="/recruiter/jobs" className="btn btn-secondary btn-sm">
              <ArrowLeft size={16} /> Back to Listings
            </Link>
            <div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.2rem' }}>
                Edit Job Opportunity
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Update requirements, compensation, deadline, or listing status.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>
                Listing Details
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Status:</label>
                <select
                  name="status"
                  className="form-control"
                  style={{ width: 'auto', padding: '0.35rem 1.5rem 0.35rem 0.75rem' }}
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">Job Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="companyName">Company Name *</label>
                <div style={{ position: 'relative' }}>
                  <Building size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="employmentType">Employment Type *</label>
                <select
                  id="employmentType"
                  name="employmentType"
                  className="form-control"
                  value={formData.employmentType}
                  onChange={handleChange}
                >
                  <option value="Internship">Internship</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="workMode">Work Mode *</label>
                <select
                  id="workMode"
                  name="workMode"
                  className="form-control"
                  value={formData.workMode}
                  onChange={handleChange}
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="location">Location *</label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    id="location"
                    name="location"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="salaryMin">Min Salary ($)</label>
                <input
                  id="salaryMin"
                  name="salaryMin"
                  type="number"
                  className="form-control"
                  value={formData.salaryMin}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="salaryMax">Max Salary ($)</label>
                <input
                  id="salaryMax"
                  name="salaryMax"
                  type="number"
                  className="form-control"
                  value={formData.salaryMax}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="applicationDeadline">Application Deadline *</label>
                <div style={{ position: 'relative' }}>
                  <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    id="applicationDeadline"
                    name="applicationDeadline"
                    type="date"
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    value={formData.applicationDeadline}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="experience">Experience Requirements</label>
                <input
                  id="experience"
                  name="experience"
                  type="text"
                  className="form-control"
                  value={formData.experience}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="eligibilityCriteria">Eligibility Criteria</label>
                <input
                  id="eligibilityCriteria"
                  name="eligibilityCriteria"
                  type="text"
                  className="form-control"
                  value={formData.eligibilityCriteria}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Skills */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Required Skills *</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add skill (e.g. Python, Docker, React)"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(e);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="btn btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  <Plus size={16} /> Add
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {formData.requiredSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      backgroundColor: 'var(--primary-light)',
                      color: 'var(--primary)',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                    }}
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        color: 'var(--primary)',
                      }}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" htmlFor="description">Job Description *</label>
              <textarea
                id="description"
                name="description"
                rows="5"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <label className="form-label" htmlFor="responsibilities">Key Responsibilities (One per line)</label>
              <textarea
                id="responsibilities"
                name="responsibilities"
                rows="4"
                className="form-control"
                value={formData.responsibilities}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <Link to="/recruiter/jobs" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <Save size={18} />
                {saving ? 'Saving Changes...' : 'Save & Update Listing'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default EditJobPage;
