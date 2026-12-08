import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

const makeSlotKey = (docId, dateStr, slot) => `${docId}|${dateStr}|${slot}`;

const BookAppointmentPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [takenSlots, setTakenSlots] = useState([]);

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [doctorsRes, myRes] = await Promise.all([
          axios.get(`${API_URL}/doctors`),
          axios.get(`${API_URL}/appointments/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const list = doctorsRes.data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }

        const activeBookings = (myRes.data.appointments || []).filter(
          (a) => a.status !== 'cancelled'
        );
        const keys = activeBookings.map((a) =>
          makeSlotKey(
            a.doctorId?._id || a.doctorId,
            String(a.date).slice(0, 10),
            a.timeSlot
          )
        );
        setTakenSlots(keys);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    loadInitialData();
  }, [token, logout, navigate]);

  const isSlotDisabled = (slot) => {
    if (!doctorId || !date) return false;
    return takenSlots.includes(makeSlotKey(doctorId, date, slot));
  };

  const handleDoctorSelect = (nextDoctorId) => {
    setDoctorId(nextDoctorId);
    if (date) {
      const currentKey = makeSlotKey(nextDoctorId, date, timeSlot);
      if (takenSlots.includes(currentKey)) {
        const nextFree = TIME_SLOTS.find(
          (s) => !takenSlots.includes(makeSlotKey(nextDoctorId, date, s))
        );
        if (nextFree) setTimeSlot(nextFree);
      }
    }
  };

  const handleDateChange = (nextDate) => {
    setDate(nextDate);
    if (doctorId && nextDate) {
      const currentKey = makeSlotKey(doctorId, nextDate, timeSlot);
      if (takenSlots.includes(currentKey)) {
        const nextFree = TIME_SLOTS.find(
          (s) => !takenSlots.includes(makeSlotKey(doctorId, nextDate, s))
        );
        if (nextFree) setTimeSlot(nextFree);
      }
    }
  };

  // Derive payable fee during render instead of storing in state
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const selectedSlotTaken = isSlotDisabled(timeSlot);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await axios.post(
        `${API_URL}/appointments`,
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookedNo(res.data.appointment?.appointmentNo || '');
      const key = makeSlotKey(doctorId, date, timeSlot);
      setTakenSlots((prev) => (prev.includes(key) ? prev : [...prev, key]));
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      if (err.response?.status === 409) {
        const key = makeSlotKey(doctorId, date, timeSlot);
        setTakenSlots((prev) => (prev.includes(key) ? prev : [...prev, key]));
      }
      setError(err.response?.data?.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Select a doctor, preferred morning slot, and consultation mode.
          </p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {bookedNo && (
        <div className="alert-success">
          Appointment confirmed. Reference No: <strong>{bookedNo}</strong>
        </div>
      )}

      {loadingDoctors ? (
        <p className="muted-text">Loading available doctors...</p>
      ) : (
        <div className="split-layout-booking">
          <form onSubmit={handleSubmit} className="form-section">
            <div className="form-group">
              <label>Doctor</label>
              <div className="doctor-grid">
                {doctors.map((doc) => (
                  <button
                    key={doc._id}
                    type="button"
                    disabled={!doc.isAvailable}
                    className={`doctor-option ${doctorId === doc._id ? 'selected' : ''}`}
                    onClick={() => handleDoctorSelect(doc._id)}
                  >
                    <div className="doctor-option-top">
                      <span>{doc.name}</span>
                      <span>₹{doc.consultationFee}</span>
                    </div>
                    <div className="doctor-option-meta">
                      <span>{doc.specialization}</span>
                      {!doc.isAvailable && (
                        <span className="doctor-unavail-badge">Unavailable</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="date">Appointment Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Time Slot</label>
              <div className="slot-grid">
                {TIME_SLOTS.map((slot) => {
                  const taken = isSlotDisabled(slot);
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      title={taken ? 'This slot is already booked' : slot}
                      className={`slot-chip ${timeSlot === slot && !taken ? 'selected' : ''}`}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label>Visit Type</label>
              <div className="segmented-control" style={{ marginBottom: 0 }}>
                <button
                  type="button"
                  className={`segmented-btn ${visitType === 'in-person' ? 'active' : ''}`}
                  onClick={() => setVisitType('in-person')}
                >
                  In-Person Visit
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${visitType === 'video' ? 'active' : ''}`}
                  onClick={() => setVisitType('video')}
                >
                  Video Call (20% off)
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || !selectedDoctor?.isAvailable || selectedSlotTaken}
            >
              {submitting ? 'Confirming Slot...' : 'Confirm Booking'}
            </button>
          </form>

          <aside className="summary-rail">
            <div className="summary-label">Booking Summary</div>
            <div className="info-list">
              <div className="info-list-item">
                <span>Doctor</span>
                <span>{selectedDoctor ? selectedDoctor.name : '—'}</span>
              </div>
              <div className="info-list-item">
                <span>Specialization</span>
                <span>{selectedDoctor ? selectedDoctor.specialization : '—'}</span>
              </div>
              <div className="info-list-item">
                <span>Date &amp; Time</span>
                <span>{date ? `${date} at ${timeSlot}` : `Select date (${timeSlot})`}</span>
              </div>
              <div className="info-list-item">
                <span>Visit Type</span>
                <span>{visitType}</span>
              </div>
              <div className="info-list-item">
                <span>Standard Fee</span>
                <span>₹{selectedDoctor ? selectedDoctor.consultationFee : 0}</span>
              </div>
            </div>

            <div className="fee-highlight">Payable fee: ₹{payableFee}</div>
          </aside>
        </div>
      )}
    </main>
  );
};

export default BookAppointmentPage;
