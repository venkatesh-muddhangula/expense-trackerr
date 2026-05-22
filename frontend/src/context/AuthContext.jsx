import { createContext, useState, useEffect, useCallback } from 'react';
import api, { setAccessToken } from '../services/api.js';
import toast from 'react-hot-toast';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const { data } = await api.post('/api/auth/refresh');
      if (data.success && data.accessToken) {
        setAccessToken(data.accessToken);
        const profileRes = await api.get('/api/auth/profile');
        if (profileRes.data.success) {
          setUser(profileRes.data.user);
        }
      }
    } catch {
      setUser(null);
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      if (data.success) {
        setAccessToken(data.accessToken);
        setUser(data.user);
        toast.success('Welcome back!');
        return data;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      throw error;
    }
  };

  const register = async (name, email, password) => {
    try {
      const { data } = await api.post('/api/auth/register', { name, email, password });
      if (data.success) {
        setAccessToken(data.accessToken);
        setUser(data.user);
        toast.success('Account created successfully!');
        return data;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Logout even if server call fails
    } finally {
      setUser(null);
      setAccessToken(null);
      toast.success('Logged out successfully');
    }
  };

  const updateProfile = async (formData) => {
    try {
      const { data } = await api.put('/api/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        setUser(data.user);
        toast.success('Profile updated successfully!');
        return data;
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
