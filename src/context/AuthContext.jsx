import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe, login as apiLogin, ownerLogin as apiOwnerLogin, register as apiRegister, logout as apiLogout } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check current session from HTTP-only cookie
  const checkAuthStatus = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getMe();
      if (response && response.data) {
        setCurrentUser(response.data);
      } else {
        setCurrentUser(null);
      }
    } catch (error) {
      // 401 or network error -> unauthenticated
      setCurrentUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  // Customer Log in
  const login = async (credentials) => {
    const response = await apiLogin(credentials);
    if (response && response.data) {
      setCurrentUser(response.data);
      return response.data;
    }
    throw new Error(response?.message || 'Login failed');
  };

  // Dedicated Owner Log in
  const ownerLogin = async (credentials) => {
    const response = await apiOwnerLogin(credentials);
    if (response && response.data) {
      setCurrentUser(response.data);
      return response.data;
    }
    throw new Error(response?.message || 'Owner login failed');
  };

  // Register
  const register = async (userData) => {
    const response = await apiRegister(userData);
    if (response && response.data) {
      setCurrentUser(response.data);
      return response.data;
    }
    throw new Error(response?.message || 'Registration failed');
  };

  // Log out
  const logout = async () => {
    try {
      await apiLogout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setCurrentUser(null);
    }
  };

  const authenticated = !!currentUser;
  const isAdmin = currentUser?.role === 'admin';

  const value = {
    currentUser,
    loading,
    authenticated,
    isAdmin,
    login,
    ownerLogin,
    register,
    logout,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
