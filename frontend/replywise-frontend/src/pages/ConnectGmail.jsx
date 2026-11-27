// src/pages/ConnectGmail.jsx - UPDATED
// src/pages/ConnectGmail.jsx - Clean Minimal Version
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

const ConnectGmail = () => {
  const { user, checkGmailStatus } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ connected: false });
  const [error, setError] = useState('');
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    checkConnectionStatus();
  }, []);

  const checkConnectionStatus = async () => {
    try {
      const result = await checkGmailStatus();
      setStatus(result);
      
      if (result.connected) {
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.error('Error checking Gmail status:', err);
    }
  };

  const handleConnectGmail = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await api.get('/email/gmail/connect');
      
      if (response.data.auth_url) {
        window.location.href = response.data.auth_url;
      } else {
        setError('Failed to get OAuth URL from server. Please try again.');
        setLoading(false);
      }
    } catch (err) {
      if (err.response) {
        if (err.response.status === 401) {
          setError('Please log in first to connect Gmail');
          setTimeout(() => navigate('/login'), 2000);
        } else if (err.response.status === 400) {
          setError(err.response.data.detail || 'Invalid request');
        } else {
          setError(err.response.data?.detail || 'Failed to connect Gmail. Please try again.');
        }
      } else if (err.request) {
        setError('No response from server. Please check your connection.');
      } else {
        setError('An unexpected error occurred');
      }
      
      setLoading(false);
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  const handleRetry = () => {
    checkConnectionStatus();
  };

  if (!user) {
    return (
      <div className="connectgmail-auth-required">
        <div className="connectgmail-auth-card">
          <h2 className="connectgmail-auth-title">Authentication Required</h2>
          <p className="connectgmail-auth-text">
            Please log in first to connect your Gmail account.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="connectgmail-auth-button"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="connectgmail-container">
      <div className="connectgmail-content">
        {/* Header */}
        <div className="connectgmail-header">
          <h1 className="connectgmail-title">Connect Your Gmail</h1>
          <p className="connectgmail-subtitle">
            Connect your Gmail account to start using AI-powered email replies
          </p>
        </div>

        {/* Connection Status Card */}
        <div className="connectgmail-card">
          <div className="connectgmail-status-header">
            <div className="connectgmail-status-indicator">
              <div className={`status-dot ${status.connected ? 'online' : 'away'}`}></div>
              <div>
                <h3 className="connectgmail-status-title">
                  {status.connected ? 'Gmail Connected' : 'Gmail Not Connected'}
                </h3>
                <p className="connectgmail-status-text">
                  {status.connected 
                    ? `Connected as ${status.email || user?.email}`
                    : 'Connect to manage emails with AI'}
                </p>
              </div>
            </div>
            {status.connected && (
              <span className="connectgmail-connected-badge">
                Connected
              </span>
            )}
          </div>

          {status.connected ? (
            <div className="connectgmail-success-message">
              <div className="success-icon"></div>
              <p className="success-text">
                Your Gmail account is successfully connected! Redirecting to dashboard...
              </p>
              <div className="success-actions">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="success-button"
                >
                  Go to Dashboard Now
                </button>
              </div>
            </div>
          ) : (
            <div className="connectgmail-setup-content">
              {error && (
                <div className="connectgmail-error-alert">
                  <div className="error-icon"></div>
                  <div>
                    <p className="error-title">Connection Error</p>
                    <p className="error-message">{error}</p>
                  </div>
                </div>
              )}

              {/* User Info */}
              <div className="connectgmail-user-info">
                <h4 className="user-info-title">Account Information</h4>
                <div className="user-info-grid">
                  <div className="user-info-item">
                    <p className="user-info-label">Logged in as:</p>
                    <p className="user-info-value">{user.email}</p>
                  </div>
                  <div className="user-info-item">
                    <p className="user-info-label">User ID:</p>
                    <p className="user-info-id">{user.id?.substring(0, 8)}...</p>
                  </div>
                </div>
              </div>

              {/* Benefits */}
              <div className="connectgmail-benefits">
                <h4 className="benefits-title">Benefits of connecting Gmail:</h4>
                <ul className="benefits-list">
                  <li className="benefits-item">
                    <div className="benefit-icon check"></div>
                    AI-powered email reply suggestions
                  </li>
                  <li className="benefits-item">
                    <div className="benefit-icon check"></div>
                    Smart email categorization
                  </li>
                  <li className="benefits-item">
                    <div className="benefit-icon check"></div>
                    Save drafts and schedule replies
                  </li>
                  <li className="benefits-item">
                    <div className="benefit-icon check"></div>
                    Personalized tone matching your style
                  </li>
                </ul>
              </div>

              {/* Permissions Info */}
              <div className="connectgmail-permissions">
                <h4 className="permissions-title">Permissions we request:</h4>
                <ul className="permissions-list">
                  <li className="permissions-item">
                    <div className="permission-icon"></div>
                    Read your emails (to provide AI suggestions)
                  </li>
                  <li className="permissions-item">
                    <div className="permission-icon"></div>
                    Send emails (to send replies on your behalf)
                  </li>
                  <li className="permissions-item">
                    <div className="permission-icon"></div>
                    Manage drafts and labels
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="connectgmail-actions">
                <button
                  onClick={handleConnectGmail}
                  disabled={loading}
                  className="connectgmail-primary-button"
                >
                  {loading ? (
                    <span className="button-loading">
                      <div className="loading-spinner-sm"></div>
                      Connecting...
                    </span>
                  ) : (
                    <span className="button-content">
                      <div className="google-icon"></div>
                      Connect Gmail
                    </span>
                  )}
                </button>
                
                <div className="connectgmail-secondary-actions">
                  <button
                    onClick={handleSkip}
                    className="connectgmail-skip-button"
                  >
                    Skip for now
                  </button>
                  
                  <button
                    onClick={handleRetry}
                    className="connectgmail-retry-button"
                    disabled={loading}
                  >
                    Check Connection
                  </button>
                </div>
              </div>

              {/* Toggle Instructions */}
              <div className="connectgmail-instructions-toggle">
                <button
                  onClick={() => setShowInstructions(!showInstructions)}
                  className="instructions-toggle-button"
                >
                  {showInstructions ? 'Hide setup instructions' : 'Need help setting up?'}
                </button>
              </div>

              {/* Instructions */}
              {showInstructions && (
                <div className="connectgmail-instructions">
                  <h4 className="instructions-title">Setup Instructions:</h4>
                  <ol className="instructions-list">
                    <li className="instructions-item">
                      <span className="instruction-number">1</span>
                      <span>Click "Connect Gmail" button above</span>
                    </li>
                    <li className="instructions-item">
                      <span className="instruction-number">2</span>
                      <span>Sign in to your Google account when prompted</span>
                    </li>
                    <li className="instructions-item">
                      <span className="instruction-number">3</span>
                      <span>Review and grant the requested permissions</span>
                    </li>
                    <li className="instructions-item">
                      <span className="instruction-number">4</span>
                      <span>You'll be redirected back to ReplyWise</span>
                    </li>
                  </ol>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Security & Privacy Notice */}
        <div className="connectgmail-security-card">
          <h4 className="security-title">Security & Privacy</h4>
          <div className="security-content">
            <div className="security-item">
              <div className="security-icon secure"></div>
              <div>
                <p className="security-item-title">Your data is secure</p>
                <p className="security-item-text">We use industry-standard encryption and never store your Gmail password.</p>
              </div>
            </div>
            <div className="security-item">
              <div className="security-icon oauth"></div>
              <div>
                <p className="security-item-title">OAuth authentication</p>
                <p className="security-item-text">We use Google's secure OAuth 2.0 protocol for authentication.</p>
              </div>
            </div>
            <div className="security-item">
              <div className="security-icon limited"></div>
              <div>
                <p className="security-item-title">Limited access</p>
                <p className="security-item-text">We only access what's needed to provide AI email assistance.</p>
              </div>
            </div>
            <div className="security-item">
              <div className="security-icon revoke"></div>
              <div>
                <p className="security-item-title">Revoke access anytime</p>
                <p className="security-item-text">You can disconnect your Gmail account at any time from Google Account settings.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectGmail;