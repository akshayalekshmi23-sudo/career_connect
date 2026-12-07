import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Sidebar from '../components/Sidebar';

export const CreateJobPage = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    companyName: user?.recruiterProfile?.companyName || '',
    employmentType: 'Full-time',
    workMode: 'On-site',
    location: '',
    salaryMin: '',
    salaryMax: '',
    stipend: '',
    experience: 'Fresher / Entry Level',
    eligibilityCriteria: '',
    applicationDeadline: '',
    description: '',
    responsibilities: '',
    requiredSkills: [],
  });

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
      showError('Please specify the job location.');
      return;
    }
    if (!formData.applicationDeadline) {
      showError('Please set an application deadline.');
      return;
    }
    if (!formData.description.trim()) {
      showError('Please provide a job description.');
      return;
    }
    if (formData.requiredSkills.length === 0) {
      showError('Please add at least one required skill.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : undefined,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : undefined,
        responsibilities: formData.responsibilities
          .split('\n')
          .map((r) => r.trim())
          .filter(Boolean),
      };

      const res = await api.post('/jobs', payload);
      showSuccess(res.data.message || 'Job opening published successfully!');
      navigate('/recruiter/jobs');
    } catch (err) {
      showError(err.message || 'Failed to create job posting.');
    } finally {
      setLoading(false);
    }
  };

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
                Post New Opportunity
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Publish a job or internship listing to reach qualified candidates.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
              Basic Position Information
            </h3>

            <div className="grid grid-cols-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="title">Job or Internship Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Software Engineer Intern, Frontend Developer"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="companyName">Company / Organization *</label>
                <div style={{ position: 'relative' }}>
                  <Building size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    placeholder="e.g. Acme Tech"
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
                    placeholder="e.g. New York, NY / Remote"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', margin: '2rem 0 1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
              Compensation & Requirements
            </h3>

            <div className="grid grid-cols-3" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="salaryMin">Min Salary / Stipend ($ / yr or / mo)</label>
                <input
                  id="salaryMin"
                  name="salaryMin"
                  type="number"
                  className="form-control"
                  placeholder="e.g. 60000"
                  value={formData.salaryMin}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="salaryMax">Max Salary / Stipend ($)</label>
                <input
                  id="salaryMax"
                  name="salaryMax"
                  type="number"
                  className="form-control"
                  placeholder="e.g. 90000"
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
                <label className="form-label" htmlFor="experience">Experience Level</label>
                <input
                  id="experience"
                  name="experience"
                  type="text"
                  className="form-control"
                  placeholder="e.g. 0-1 years / Final year students"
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
                  placeholder="e.g. B.Tech/B.S. in Computer Science, GPA 3.0+"
                  value={formData.eligibilityCriteria}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Skills tagging */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Required Skills *</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Type a skill and click Add (e.g. React, Node.js, SQL)"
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
                {formData.requiredSkills.length === 0 && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--danger)' }}>
                    At least one skill is required.
                  </span>
                )}
              </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', margin: '2rem 0 1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
              Detailed Description & Responsibilities
            </h3>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" htmlFor="description">Job Description *</label>
              <textarea
                id="description"
                name="description"
                rows="5"
                className="form-control"
                placeholder="Describe the mission of the team, day-to-day focus, and why candidates should apply..."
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
                placeholder="Design and develop responsive UI features&#10;Collaborate with product and backend engineering teams&#10;Write unit and integration tests"
                value={formData.responsibilities}
                onChange={handleChange}
              />
              <span className="form-text">Enter each key responsibility on a new line.</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <Link to="/recruiter/jobs" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <Save size={18} />
                {loading ? 'Publishing Opportunity...' : 'Publish Job Listing'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
};

export default CreateJobPage;
