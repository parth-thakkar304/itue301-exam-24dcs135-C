import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DoctorPanel = () => {
  const { role } = useAuth();

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Consultation Panel</h1>
          <p className="page-subtitle">
            Lazy-loaded workspace reserved for doctor-only consultation updates.
          </p>
        </div>
      </div>

      <p className="muted-text">
        Placeholder for appointment status updates across the forward-only clinic flow:
      </p>

      <div className="workflow-strip">
        <div className="workflow-step">
          <div className="workflow-step-label">Stage 1</div>
          <div className="workflow-step-title">booked</div>
        </div>
        <div className="workflow-step">
          <div className="workflow-step-label">Stage 2</div>
          <div className="workflow-step-title">checked-in</div>
        </div>
        <div className="workflow-step">
          <div className="workflow-step-label">Stage 3</div>
          <div className="workflow-step-title">in-consultation</div>
        </div>
        <div className="workflow-step">
          <div className="workflow-step-label">Stage 4</div>
          <div className="workflow-step-title">completed</div>
        </div>
      </div>
    </main>
  );
};

export default DoctorPanel;
