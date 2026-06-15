import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const tokenFromStorage = localStorage.getItem('token');
  const [token, setToken] = useState(tokenFromStorage);
  const [user, setUser] = useState(() => {
    if (!tokenFromStorage) return null;
    try {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    delete API.defaults.headers.common['Authorization'];
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      const res = await API.get('/auth/me');
      const normalizedUser = { ...res.data, role: res.data.role?.toString().trim().toLowerCase() };
      setUser(normalizedUser);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        logout();
      } else {
        console.error('Auth fetch failed:', err?.response?.data?.message || err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setUser(null);
      localStorage.removeItem('user');
      setLoading(false);
    }
  }, [token, fetchUser]);

  const login = async (email, password, role = 'student') => {
    try {
      const res = await API.post('/auth/login', { email, password, role });
      if (res.data.token) {
        const tokenValue = res.data.token;
        const normalizedUser = { ...res.data.user, role: res.data.user.role?.toString().trim().toLowerCase() };
        localStorage.setItem('token', tokenValue);
        localStorage.setItem('user', JSON.stringify(normalizedUser));
        setToken(tokenValue);
        setUser(normalizedUser);
        API.defaults.headers.common['Authorization'] = `Bearer ${tokenValue}`;
      }
      return res.data;
    } catch (err) {
      throw err;
    }
  };

  const verifyLogin = async (email, otp, role = 'student') => {
    const res = await API.post('/auth/verify-login-otp', { email, otp, role });
    if (res.data.token) {
      const tokenValue = res.data.token;
      const normalizedUser = { ...res.data.user, role: res.data.user.role?.toString().trim().toLowerCase() };
      localStorage.setItem('token', tokenValue);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      setToken(tokenValue);
      setUser(normalizedUser);
      API.defaults.headers.common['Authorization'] = `Bearer ${tokenValue}`;
      return normalizedUser;
    }
    return null;
  };

  const register = async (data) => {
    const res = await API.post('/auth/register', data);
    return res.data;
  };

  const forgotPassword = async (email) => {
    const res = await API.post('/auth/forgot-password', { email });
    return res.data;
  };

  const resetPassword = async (email, otp, password) => {
    const res = await API.post('/auth/reset-password', { email, otp, password });
    return res.data;
  };

  const sendOtp = async (email) => {
    const res = await API.post('/auth/send-otp', { email });
    return res.data;
  };

  const verifyOtp = async (email, otp) => {
    const res = await API.post('/auth/verify-otp', { email, otp });
    const normalizedUser = { ...res.data.user, role: res.data.user.role?.toString().trim().toLowerCase() };
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    setToken(res.data.token);
    setUser(normalizedUser);
    API.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    return normalizedUser;
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!token, login, verifyLogin, register, forgotPassword, resetPassword, sendOtp, verifyOtp, logout, token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
