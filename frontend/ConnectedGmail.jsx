import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './ConnectedGmail.css';

const ConnectedGmail = () => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [error, setError] = useState(null);
  const [authUrl, setAuthUrl] = useState('');

  // Check connection status on mount
  useEffect(() => {
    checkGmailStatus();
  }, []);

  const checkGmailStatus = async () => {
    try {
      const response = await api.get('/email/gmail/status');
      setConnectionStatus(response.data);
    } catch (err) {
      console.error('Failed to check Gmail status:', err);
    }
  };

  const connectGmail = async () => {
    setIsConnecting(true);
    setError(null);
    
    try {
      // Get the OAuth URL from backend
      const response = await api.get('/email/gmail/connect');
      
      if (response.data.auth_url) {
        // Store the URL for the button
        setAuthUrl(response.data.auth_url);
        
        // 🔥 Open Google OAuth in a new window/popup
        const width = 600;
        const height = 700;
        const left = (window.screen.width - width) / 2;
        const top = (window.screen.height - height) / 2;
        
        const popup = window.open(
          response.data.auth_url,
          'Connect Gmail',
          `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
        );
        
        // Check for popup closure
        const checkPopup = setInterval(() => {
          if (popup.closed) {
            clearInterval(checkPopup);
            setIsConnecting(false);
            // Re-check connection status
            setTimeout(() => checkGmailStatus(), 2000);
          }
        }, 500);
        
      } else {
        throw new Error('No auth URL received');
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to connect Gmail');
      setIsConnecting(false);
    }
  };

  const disconnectGmail = async () => {
    if (window.confirm('Are you sure you want to disconnect Gmail?')) {
      try {
        await api.delete('/email/gmail/disconnect');
        setConnectionStatus({ connected: false });
        alert('Gmail disconnected successfully!');
      } catch (err) {
        setError('Failed to disconnect Gmail');
      }
    }
  };

  return (
    <div className="connected-gmail-container">
      <div className="gmail-card">
        <div className="gmail-header">
          <img 
            src="https://www.gstatic.com/images/branding/product/1x/gmail_2020q4_48dp.png" 
            alt="Gmail Logo" 
            className="gmail-logo"
          />
          <h2>Gmail Integration</h2>
          <p className="subtitle">Connect your Gmail account to use ReplyWise features</p>
        </div>

        <div className="connection-status">
          {connectionStatus?.connected ? (
            <div className="status-connected">
              <div className="status-indicator connected"></div>
              <span>✅ Gmail Connected</span>
              {connectionStatus.expires_at && (
                <p className="expiry-info">
                  Token expires: {new Date(connectionStatus.expires_at).toLocaleDateString()}
                </p>
              )}
              <button 
                onClick={disconnectGmail}
                className="btn btn-disconnect"
              >
                Disconnect Gmail
              </button>
            </div>
          ) : (
            <div className="status-disconnected">
              <div className="status-indicator disconnected"></div>
              <span>❌ Gmail Not Connected</span>
              <button 
                onClick={connectGmail}
                disabled={isConnecting}
                className="btn btn-connect"
              >
                {isConnecting ? 'Connecting...' : 'Connect Gmail'}
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            <p>⚠️ {error}</p>
          </div>
        )}

        {authUrl && !connectionStatus?.connected && (
          <div className="manual-link">
            <p>Or copy and paste this link in your browser:</p>
            <input 
              type="text" 
              value={authUrl} 
              readOnly 
              className="auth-url-input"
              onClick={(e) => e.target.select()}
            />
            <button 
              onClick={() => {
                navigator.clipboard.writeText(authUrl);
                alert('Link copied to clipboard!');
              }}
              className="btn btn-copy"
            >
              Copy Link
            </button>
          </div>
        )}

        <div className="features-list">
          <h3>What you can do with Gmail connected:</h3>
          <ul>
            <li>📧 Read and manage your emails</li>
            <li>🤖 Get AI-powered email replies</li>
            <li>⚡ Send emails directly from ReplyWise</li>
            <li>🔔 Receive real-time email notifications</li>
            <li>📊 Analyze email patterns and statistics</li>
          </ul>
        </div>

        <div className="privacy-note">
          <p>
            <strong>Privacy Note:</strong> We only request access to read, send, and manage your emails.
            We never store email content without your permission. You can disconnect anytime.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConnectedGmail;