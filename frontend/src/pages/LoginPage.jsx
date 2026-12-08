import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) {
    return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await axios.post(`${API_URL}/auth/register`, {
          name,
          email,
          phone,
          password,
        });
        setSuccessMsg('Patient account created. You can sign in now.');
        setIsRegister(false);
        setPassword('');
      } else {
        const res = await axios.post(`${API_URL}/auth/login`, {
          email,
          password,
        });
        const { user, token: jwtToken } = res.data;
        login(user, jwtToken);
        navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="split-layout">
        <section className="editorial-panel">
          <div className="editorial-kicker">MediSlot Clinic Desk</div>
          <h1 className="editorial-heading">
            Structured clinic scheduling without phone-register clashes.
          </h1>
          <p className="editorial-lead">
            Reserve 30-minute morning slots, choose in-person or video consultations, and track
            every booking from confirmation through completion.
          </p>

          <div className="info-list">
            <div className="info-list-item">
              <span>Clinic Hours</span>
              <span>09:00 – 12:30 (30 min slots)</span>
            </div>
            <div className="info-list-item">
              <span>Video Consultation</span>
              <span>20% off standard doctor fee</span>
            </div>
            <div className="info-list-item">
              <span>Visit Tracking</span>
              <span>Booked &rarr; Checked-in &rarr; Completed</span>
            </div>
          </div>
        </section>

        <section className="form-section">
          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${!isRegister ? 'active' : ''}`}
              onClick={() => {
                setIsRegister(false);
                setError('');
                setSuccessMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`segmented-btn ${isRegister ? 'active' : ''}`}
              onClick={() => {
                setIsRegister(true);
                setError('');
                setSuccessMsg('');
              }}
            >
              Register Patient
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}
          {successMsg && <div className="alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Patel"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone (10 digits)</label>
                  <input
                    id="phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    pattern="\d{10}"
                    placeholder="9876543210"
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Continue to MediSlot'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
