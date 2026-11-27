// src/hooks/useAuth.jsx - CORRECTED VERSION
import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [gmailStatus, setGmailStatus] = useState({ connected: false });

  // Set up axios interceptor for token
  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        const currentToken = localStorage.getItem('token');
        if (currentToken) {
          config.headers.Authorization = `Bearer ${currentToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  // Load user on mount or token change
  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        setUser(response.data);
        setToken(storedToken);
        
        // Check Gmail status after user is loaded
        try {
          const status = await api.get('/email/gmail/status/enhanced');
          setGmailStatus(status.data);
        } catch (error) {
          console.log('Gmail not connected');
        }
      } catch (error) {
        console.error('Failed to load user:', error);
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token, user: userData } = response.data;
      
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const loginWithToken = async (token) => {
    localStorage.setItem('token', token);
    setToken(token);
    
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
      
      // Check Gmail status
      try {
        const status = await api.get('/email/gmail/status/enhanced');
        setGmailStatus(status.data);
      } catch (error) {
        console.log('Gmail not connected');
      }
      
      return { success: true };
    } catch (error) {
      console.error('Failed to fetch user with token:', error);
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      return { success: false, error: 'Invalid token' };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await api.post('/auth/signup', userData);
      const { access_token, user } = response.data;
      
      localStorage.setItem('token', access_token);
      setToken(access_token);
      setUser(user);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Signup failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setGmailStatus({ connected: false });
  };

  const checkGmailStatus = async () => {
    try {
      const response = await api.get('/email/gmail/status/enhanced');
      setGmailStatus(response.data);
      return response.data;
    } catch (error) {
      console.error('Error checking Gmail status:', error);
      throw error;
    }
  };

  // ADD THESE MISSING FUNCTIONS:
  
  const getFormOptions = async () => {
    try {
      const response = await api.get("/auth/options");
      return response.data.options || {
        designations: ["Executive", "Manager", "Developer", "Designer", "Student", "Entrepreneur"],
        industries: ["Technology", "Healthcare", "Finance", "Education", "Retail", "Manufacturing"],
        communication_styles: ["formal", "casual", "concise", "detailed"],
        preferred_tones: ["professional", "friendly", "persuasive", "empathetic"]
      };
    } catch (err) {
      console.log("Using default form options");
      return {
        designations: ["Executive", "Manager", "Developer", "Designer", "Student", "Entrepreneur"],
        industries: ["Technology", "Healthcare", "Finance", "Education", "Retail", "Manufacturing"],
        communication_styles: ["formal", "casual", "concise", "detailed"],
        preferred_tones: ["professional", "friendly", "persuasive", "empathetic"]
      };
    }
  };

  const checkEmailAvailability = async (email) => {
    try {
      const response = await api.get(`/auth/check-email/${encodeURIComponent(email)}`);
      return response.data;
    } catch (err) {
      console.log("Email check failed, assuming available");
      return { available: true };
    }
  };

  const updateUser = (newUserData) => {
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put("/auth/profile", profileData);
      const updatedUser = response.data.user || profileData;
      
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      return {
        success: true,
        user: updatedUser
      };
    } catch (err) {
      console.error("Profile update error:", err);
      return {
        success: false,
        error: err.response?.data?.detail || "Failed to update profile"
      };
    }
  };

  const value = {
    user,
    loading,
    token,
    gmailStatus,
    isAuthenticated: !!user,
    login,
    loginWithToken,
    signup,
    logout,
    checkGmailStatus,
    // ADD THESE TO THE VALUE OBJECT:
    getFormOptions,
    checkEmailAvailability,
    updateUser,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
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