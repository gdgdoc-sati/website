import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('gdg_token') || null);
  const [loading, setLoading] = useState(true);
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load current user from token on mount
  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const res = await api.auth.getMe();
        if (res.success && res.user) {
          setUser(res.user);
        } else {
          logout(false);
        }
      } catch (err) {
        console.warn('Session expired or invalid token:', err.message);
        logout(false);
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, [token]);

  const applyAuthSession = (res) => {
    if (res?.success && res?.token) {
      localStorage.setItem('gdg_token', res.token);
      setJustLoggedOut(false);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    return applyAuthSession(res);
  };

  const sendLoginOtp = async (email) => {
    return await api.auth.sendLoginOtp({ email });
  };

  const loginWithOtp = async (email, otp) => {
    const res = await api.auth.verifyLoginOtp({ email, otp });
    return applyAuthSession(res);
  };

  const sendSignupOtp = async (name, email, password) => {
    return await api.auth.sendSignupOtp({ name, email, password });
  };

  const verifySignupOtp = async (email, otp) => {
    const res = await api.auth.verifySignupOtp({ email, otp });
    return applyAuthSession(res);
  };

  const sendForgotPasswordOtp = async (email) => {
    return await api.auth.sendForgotPasswordOtp({ email });
  };

  const resetPasswordWithOtp = async (email, otp, newPassword) => {
    return await api.auth.resetPasswordWithOtp({ email, otp, newPassword });
  };

  const signup = async (name, email, password) => {
    const res = await api.auth.signup({ name, email, password });
    return applyAuthSession(res);
  };

  const googleAuth = async (userData) => {
    const res = await api.auth.googleAuth(userData);
    return applyAuthSession(res);
  };

  const logout = (manual = true) => {
    localStorage.removeItem('gdg_token');
    setToken(null);
    setUser(null);
    if (manual) {
      // Only suppress auto-prompt in current SPA state right after clicking Log Out;
      // refreshing or revisiting the site resets this automatically so auto-login runs again.
      setJustLoggedOut(true);
    }
  };

  const clearJustLoggedOut = () => {
    setJustLoggedOut(false);
  };

  const updateProfile = async (profileData) => {
    const res = await api.auth.updateProfile(profileData);
    if (res.success && res.user) {
      setUser(res.user);
    }
    return res;
  };

  const deleteAccount = async () => {
    try {
      await api.auth.deleteAccount();
    } catch (err) {
      console.warn('API delete account error (proceeding with client cleanup):', err.message);
    }
    if (user) {
      localStorage.removeItem(`gdg_profile_meta_${user.username}`);
      localStorage.removeItem(`gdg_profile_meta_${user._id}`);
      localStorage.removeItem(`gdg_privacy_${user.username}`);
      localStorage.removeItem(`gdg_privacy_${user._id}`);
    }
    logout();
    return { success: true };
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const res = await api.auth.getMe();
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const isAuthenticated = Boolean(user && token);
  const isAdmin = Boolean(user && user.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        sendLoginOtp,
        loginWithOtp,
        signup,
        sendSignupOtp,
        verifySignupOtp,
        sendForgotPasswordOtp,
        resetPasswordWithOtp,
        googleAuth,
        logout,
        justLoggedOut,
        clearJustLoggedOut,
        deleteAccount,
        updateProfile,
        refreshUser,
        isProfileOpen,
        setIsProfileOpen,
        isSettingsOpen,
        setIsSettingsOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
