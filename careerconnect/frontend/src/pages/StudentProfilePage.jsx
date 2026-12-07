import React, { useEffect, useState, useRef } from 'react';
import {
  User,
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  Download,
  Award,
  Phone,
  GraduationCap,
  Building,
  Plus,
  X,
} from 'lucide-react';
import api from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

export const StudentProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const { showSuccess, showError } = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    college: '',
    degree: '',
    department: '',
    graduationYear: '',
    bio: '',
    skills: [],
  });

  const [skillInput, setSkillInput] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/students/me');
        if (res.data) {
          const u = res.data.user;
          const profile = u.studentProfile || {};
          setFormData({
            name: u.name || '',
            phone: profile.phone || '',
            college: profile.college || '',
            degree: profile.degree || '',
            department: profile.department || '',
            graduationYear: profile.graduationYear || '',
            bio: profile.bio || '',
            skills: profile.skills || [],
          });
          setResumeData(profile.resume || null);
          setCompletionPercentage(res.data.completionPercentage || 0);
        }
      } catch (err) {
        showError(err.message || 'Failed to load profile details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [showError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (formData.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      showError('Skill already added.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, trimmed],
    }));
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/students/me', formData);
      showSuccess(res.data.message || 'Profile saved successfully!');
      if (res.data.completionPercentage !== undefined) {
        setCompletionPercentage(res.data.completionPercentage);
      }
      await refreshUser();
    } catch (err) {
      showError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showError('Resume file exceeds the 5MB size limit.');
      return;
    }

    // Validate extension
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      showError('Only PDF and DOCX files are allowed.');
      return;
    }

    const data = new FormData();
    data.append('resume', file);

    setUploadingResume(true);
    try {
      const res = await api.post('/students/me/resume', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showSuccess(res.data.message || 'Resume uploaded successfully!');
      setResumeData(res.data.resume);
      if (res.data.completionPercentage !== undefined) {
        setCompletionPercentage(res.data.completionPercentage);
      }
      await refreshUser();
    } catch (err) {
      showError(err.message || 'Failed to upload resume.');
    } finally {
      setUploadingResume(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteResume = async () => {
    try {
      const res = await api.delete('/students/me/resume');
      showSuccess(res.data.message || 'Resume removed.');
      setResumeData(null);
      if (res.data.completionPercentage !== undefined) {
        setCompletionPercentage(res.data.completionPercentage);
      }
      setDeleteModalOpen(false);
      await refreshUser();
    } catch (err) {
      showError(err.message || 'Failed to delete resume.');
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage text="Loading profile details..." />;
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-content">
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
              Student Profile & Resume
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Manage your academic background, skills, and verified resume document.
            </p>
          </div>

          {/* Profile Strength Progress */}
          <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={18} color="var(--primary)" />
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                  Profile Completion: {completionPercentage}%
                </span>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {completionPercentage === 100 ? 'All fields completed' : 'Complete all fields for 100%'}
              </span>
            </div>
            <div style={{
              height: '8px',
              backgroundColor: '#e2e8f0',
              borderRadius: '999px',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${completionPercentage}%`,
                height: '100%',
                backgroundColor: completionPercentage >= 80 ? 'var(--success)' : 'var(--primary)',
                borderRadius: '999px',
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>

          {/* Resume Management Section */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Resume Document</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Your resume is stored securely and only shared with recruiters when you submit an application.
            </p>

            {resumeData ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.25rem',
                backgroundColor: 'var(--primary-light)',
                border: '1px solid var(--primary-border)',
                borderRadius: 'var(--radius-md)',
                flexWrap: 'wrap',
                gap: '1rem',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    backgroundColor: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)',
                    boxShadow: 'var(--shadow-sm)',
                  }}>
                    <FileText size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--secondary)' }}>
                      {resumeData.originalName || 'Uploaded Resume'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Size: {resumeData.size ? (resumeData.size / (1024 * 1024)).toFixed(2) + ' MB' : 'N/A'} •
                      Uploaded: {resumeData.uploadedAt ? new Date(resumeData.uploadedAt).toLocaleDateString() : 'Recently'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <a
                    href={resumeData.fileUrl || `/api/resumes/download/${resumeData.fileKey}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Download size={15} /> Download
                  </a>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-primary btn-sm"
                    disabled={uploadingResume}
                  >
                    {uploadingResume ? 'Replacing...' : 'Replace'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModalOpen(true)}
                    className="btn btn-danger btn-sm"
                    aria-label="Remove Resume"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-main)',
                  transition: 'var(--transition)',
                }}
              >
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                }}>
                  <UploadCloud size={28} />
                </div>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>
                  {uploadingResume ? 'Uploading resume...' : 'Upload your resume'}
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Supported formats: PDF or DOCX (Maximum file size: 5 MB)
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={uploadingResume}
                >
                  Select Document
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              style={{ display: 'none' }}
              onChange={handleResumeFileSelect}
            />
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSaveProfile} className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem' }}>Personal & Academic Details</h3>

            <div className="grid grid-cols-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="name">Full Name *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address (Account ID)</label>
                <input
                  type="email"
                  className="form-control"
                  value={user?.email || ''}
                  disabled
                  style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
                />
                <span className="form-text">Email address cannot be modified.</span>
              </div>
            </div>

            <div className="grid grid-cols-2" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="phone">Contact Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="college">College / University</label>
                <div style={{ position: 'relative' }}>
                  <Building size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
                  <input
                    id="college"
                    name="college"
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '36px' }}
                    placeholder="e.g. Stanford University"
                    value={formData.college}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3" style={{ marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="degree">Degree</label>
                <input
                  id="degree"
                  name="degree"
                  type="text"
                  className="form-control"
                  placeholder="e.g. B.Tech / B.S."
                  value={formData.degree}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="department">Department / Major</label>
                <input
                  id="department"
                  name="department"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Computer Science"
                  value={formData.department}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="graduationYear">Graduation Year</label>
                <input
                  id="graduationYear"
                  name="graduationYear"
                  type="number"
                  min="2020"
                  max="2035"
                  className="form-control"
                  placeholder="e.g. 2026"
                  value={formData.graduationYear}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Skills Tag Management */}
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Core Technical & Professional Skills</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add a skill (e.g. React, Node.js, Python, AWS)"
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
                {formData.skills.map((skill, idx) => (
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
                {formData.skills.length === 0 && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                    No skills added yet. Add relevant programming languages, tools, or domain knowledge.
                  </span>
                )}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
              <label className="form-label" htmlFor="bio">Professional Bio & Project Highlights</label>
              <textarea
                id="bio"
                name="bio"
                rows="4"
                className="form-control"
                placeholder="Summarize your key strengths, coursework, capstone projects, and career aspirations..."
                value={formData.bio}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
              >
                <Save size={18} />
                {saving ? 'Saving Changes...' : 'Save Profile Details'}
              </button>
            </div>
          </form>
        </main>
      </div>

      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteResume}
        title="Remove Resume Document?"
        message="Are you sure you want to delete your uploaded resume? Any future job applications will require a new resume."
        confirmText="Yes, Remove Resume"
        isDanger={true}
      />
    </div>
  );
};

export default StudentProfilePage;
