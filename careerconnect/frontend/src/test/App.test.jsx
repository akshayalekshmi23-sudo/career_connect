import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import JobCard from '../components/JobCard';
import LoginPage from '../pages/LoginPage';
import StudentRegisterPage from '../pages/StudentRegisterPage';
import RecruiterRegisterPage from '../pages/RecruiterRegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import NotFoundPage from '../pages/NotFoundPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

describe('Frontend Component & Page Tests', () => {
  it('renders StatusBadge correctly for different application states', () => {
    const { rerender } = render(<StatusBadge status="Applied" />);
    expect(screen.getByText(/applied/i)).toBeInTheDocument();

    rerender(<StatusBadge status="Under Review" />);
    expect(screen.getByText(/under review/i)).toBeInTheDocument();

    rerender(<StatusBadge status="Shortlisted" />);
    expect(screen.getByText(/shortlisted/i)).toBeInTheDocument();

    rerender(<StatusBadge status="Hired" />);
    expect(screen.getByText(/hired/i)).toBeInTheDocument();

    rerender(<StatusBadge status="Rejected" />);
    expect(screen.getByText(/rejected/i)).toBeInTheDocument();
  });

  it('renders EmptyState with custom title, description and button', () => {
    render(
      <MemoryRouter>
        <EmptyState
          title="No open positions"
          description="Check back later for new listings."
          actionLabel="Explore"
          actionLink="/jobs"
        />
      </MemoryRouter>
    );

    expect(screen.getByText('No open positions')).toBeInTheDocument();
    expect(screen.getByText('Check back later for new listings.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explore/i })).toBeInTheDocument();
  });

  it('renders JobCard with job title, company, and compensation', () => {
    const mockJob = {
      _id: '123',
      title: 'Senior React Developer',
      companyName: 'Acme Software',
      location: 'Remote',
      employmentType: 'Full-time',
      workMode: 'Remote',
      salaryMin: 90000,
      salaryMax: 120000,
      description: 'Building modern interfaces in React.',
      requiredSkills: ['React', 'TypeScript', 'CSS'],
      status: 'Open',
    };

    render(
      <MemoryRouter>
        <JobCard job={mockJob} />
      </MemoryRouter>
    );

    expect(screen.getByText('Senior React Developer')).toBeInTheDocument();
    expect(screen.getByText('Acme Software')).toBeInTheDocument();
    expect(screen.getByText(/Full-time/i)).toBeInTheDocument();
    expect(screen.getAllByText(/React/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /details/i })).toBeInTheDocument();
  });

  it('renders LoginPage with inputs and demo account shortcuts', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <LoginPage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/name@company.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
    expect(screen.getByText(/student demo/i)).toBeInTheDocument();
    expect(screen.getByText(/recruiter demo/i)).toBeInTheDocument();
  });

  it('renders UnauthorizedPage with restriction message and back link', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <UnauthorizedPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/access restricted/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return to home/i })).toBeInTheDocument();
  });

  it('renders NotFoundPage with 404 code and return to home link', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return to home/i })).toBeInTheDocument();
  });

  it('renders StudentRegisterPage with academic profile inputs', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <StudentRegisterPage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /create student account/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/alex johnson/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /complete registration/i })).toBeInTheDocument();
  });

  it('renders RecruiterRegisterPage with company organization inputs', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <RecruiterRegisterPage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /employer registration/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/sarah mitchell/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/acme technologies/i)).toBeInTheDocument();
  });

  it('renders ForgotPasswordPage with email input', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <ForgotPasswordPage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /forgot password/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send reset instructions/i })).toBeInTheDocument();
  });
});
