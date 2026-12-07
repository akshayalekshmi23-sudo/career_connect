import React from 'react';
import { Clock, Eye, Award, CheckCircle2, XCircle } from 'lucide-react';

export const StatusBadge = ({ status }) => {
  switch (status) {
    case 'Applied':
      return (
        <span className="badge badge-primary">
          <Clock size={12} /> Applied
        </span>
      );
    case 'Under Review':
      return (
        <span className="badge badge-warning">
          <Eye size={12} /> Under Review
        </span>
      );
    case 'Shortlisted':
      return (
        <span className="badge badge-primary" style={{ backgroundColor: '#eef2ff', color: '#4338ca', borderColor: '#c7d2fe' }}>
          <Award size={12} /> Shortlisted
        </span>
      );
    case 'Hired':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={12} /> Hired
        </span>
      );
    case 'Rejected':
      return (
        <span className="badge badge-danger">
          <XCircle size={12} /> Rejected
        </span>
      );
    case 'Open':
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={12} /> Open
        </span>
      );
    case 'Closed':
      return (
        <span className="badge badge-neutral">
          <XCircle size={12} /> Closed
        </span>
      );
    default:
      return <span className="badge badge-neutral">{status}</span>;
  }
};

export default StatusBadge;
