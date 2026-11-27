// src/pages/GmailCallback.jsx - CREATE NEW FILE
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const GmailCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setToken, user, checkGmailStatus } = useAuth();
  const [status, setStatus] = useState('Processing Google OAuth callback...');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const processCallback = async () => {
      console.log('🔄 Processing Gmail callback...');
      
      const token = searchParams.get('token');
      const error = searchParams.get('error');
      const reason = searchParams.get('reason');
      const success = searchParams.get('success');

      console.log('URL Parameters:', {
        token: token ? `${token.substring(0, 30)}...` : 'none',
        error,
        reason,
        success
      });

      if (error || reason) {
        const errorMsg = `OAuth Error: ${error || reason}`;
        console.error('❌ OAuth error:', errorMsg);
        setError(errorMsg);
        setStatus('Authentication failed');
        
        setTimeout(() => {
          navigate('/connect-gmail');
        }, 3000);
        return;
      }

      if (success === 'true' && token) {
        try {
          console.log('✅ Gmail connected successfully, saving token...');
          
          // Save the JWT token from backend
          setToken(token);
          setSuccess(true);
          setStatus('Gmail connected successfully!');
          
          // Check Gmail status to confirm
          setTimeout(async () => {
            try {
              const status = await checkGmailStatus();
              console.log('✅ Gmail status after connection:', status);
              
              // Redirect to dashboard
              navigate('/dashboard');
            } catch (statusErr) {
              console.error('Error checking Gmail status:', statusErr);
              navigate('/dashboard'); // Still redirect even if status check fails
            }
          }, 2000);
          
        } catch (err) {
          console.error('❌ Failed to save authentication token:', err);
          setError('Failed to save authentication token');
          setStatus('Error occurred');
          
          setTimeout(() => {
            navigate('/connect-gmail');
          }, 3000);
        }
      } else {
        console.error('❌ No authentication token received or success=false');
        setError('No authentication token received or connection failed');
        setStatus('Authentication incomplete');
        
        setTimeout(() => {
          navigate('/connect-gmail');
        }, 3000);
      }
    };

    processCallback();
  }, [searchParams, navigate, setToken, checkGmailStatus]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-6">
              {success ? (
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              ) : error ? (
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              ) : (
                <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-blue-500 mx-auto"></div>
              )}
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{status}</h2>
            
            {error ? (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600">{error}</p>
                <p className="text-sm text-red-500 mt-2">You will be redirected back to the connection page...</p>
              </div>
            ) : success ? (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700">Your Gmail account has been successfully connected!</p>
                <p className="text-sm text-green-600 mt-2">Redirecting to dashboard...</p>
              </div>
            ) : (
              <p className="text-gray-600">Please wait while we complete the setup...</p>
            )}
          </div>
          
          {user && !error && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Logged in as:</p>
              <p className="font-medium">{user.email}</p>
            </div>
          )}
          
          <div className="mt-8 text-center text-sm text-gray-500">
            <p>This may take a few moments. Do not close this window.</p>
          </div>
          
          {error && (
            <div className="mt-8">
              <button
                onClick={() => navigate('/connect-gmail')}
                className="btn btn-primary w-full"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="btn btn-outline w-full mt-3"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GmailCallback;