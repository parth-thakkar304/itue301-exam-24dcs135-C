import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem('medislot_auth');
    return raw ? JSON.parse(raw) : { user: null, token: null, role: null };
  } catch {
    return { user: null, token: null, role: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(getStoredAuth);

  const login = (user, token) => {
    const nextAuth = {
      user,
      token,
      role: user?.role || null,
    };
    setAuth(nextAuth);
    localStorage.setItem('medislot_auth', JSON.stringify(nextAuth));
  };

  const logout = () => {
    const cleared = { user: null, token: null, role: null };
    setAuth(cleared);
    localStorage.removeItem('medislot_auth');
  };

  return (
    <AuthContext.Provider value={{ user: auth.user, token: auth.token, role: auth.role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
