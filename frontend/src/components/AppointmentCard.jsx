import React from 'react';

const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1e40af' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

const formatDateDDMMYYYY = (dateValue) => {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  onRemove,
}) => {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <div className="appointment-card">
      <div className="appointment-meta">
        <div className="appointment-header">
          <span className="appointment-no">{appointmentNo}</span>
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>
        <div className="appointment-details">
          <strong>{doctorName}</strong> &middot; {formatDateDDMMYYYY(date)} at {timeSlot} ({visitType})
        </div>
      </div>

      <div className="appointment-actions">
        <span className="fee-text">₹{fee}</span>
        {status === 'booked' && (
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
        {status === 'cancelled' && onRemove && (
          <button
            type="button"
            className="btn-remove-hover"
            onClick={() => onRemove(appointmentNo)}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
};

export default AppointmentCard;
