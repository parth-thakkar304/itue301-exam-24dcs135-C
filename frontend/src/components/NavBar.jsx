import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const navLinksRef = useRef(null);
  const [sliderStyle, setSliderStyle] = useState({ width: 0, x: 0, opacity: 0 });

  useLayoutEffect(() => {
    const container = navLinksRef.current;
    if (!container) return;

    const activeLink = container.querySelector('.nav-link.active');
    if (activeLink) {
      setSliderStyle({
        width: activeLink.offsetWidth,
        x: activeLink.offsetLeft,
        opacity: 1,
      });
    } else {
      setSliderStyle((prev) => ({ ...prev, opacity: 0 }));
    }
  }, [location.pathname, token, role]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'}
          className="nav-brand"
        >
          MediSlot
        </Link>

        <div className="nav-right">
          <nav className="nav-links" ref={navLinksRef}>
            {!token ? (
              <Link
                to="/"
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
              >
                Sign In
              </Link>
            ) : role === 'doctor' ? (
              <Link
                to="/doctor"
                className={`nav-link ${location.pathname === '/doctor' ? 'active' : ''}`}
              >
                Doctor Panel
              </Link>
            ) : (
              <>
                <Link
                  to="/book"
                  className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
                >
                  Book Appointment
                </Link>
                <Link
                  to="/my-appointments"
                  className={`nav-link ${location.pathname === '/my-appointments' ? 'active' : ''}`}
                >
                  My Appointments
                </Link>
              </>
            )}

            <span
              className="nav-slider-box"
              style={{
                width: `${sliderStyle.width}px`,
                transform: `translate(${sliderStyle.x}px, -50%)`,
                opacity: sliderStyle.opacity,
              }}
            />
            <span
              className="nav-slider"
              style={{
                width: `${sliderStyle.width}px`,
                transform: `translateX(${sliderStyle.x}px)`,
                opacity: sliderStyle.opacity,
              }}
            />
          </nav>

          {token && (
            <div className="nav-user">
              <span className="nav-user-name">{user?.name}</span>
              <button type="button" className="btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
