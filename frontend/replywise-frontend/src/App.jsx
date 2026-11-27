// src/App.jsx - Complete with all imports
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import PublicRoute from './components/PublicRoute';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import EmailDetail from './pages/EmailDetail';
import ReplyInterface from './pages/ReplyInterface';
import Drafts from './pages/Drafts';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import ConnectGmail from './pages/ConnectGmail';
import GmailCallback from './pages/GmailCallback';
import ConnectedGmail from './pages/ConnectedGmail';
import Home from './pages/Home';
import Sent from './pages/Sent';
import ComposeEmail from './pages/ComposeEmail';

// Loading component
const Loader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

// App content with auth integration
function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicRoute><Home /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
          <Route path="/gmail/callback" element={<GmailCallback />} />
          <Route path="/connected-gmail" element={<ConnectedGmail />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <PrivateRoute>
              <Navbar />
              <Dashboard />
            </PrivateRoute>
          } />
          
          <Route path="/inbox" element={
            <PrivateRoute>
              <Navbar />
              <Inbox />
            </PrivateRoute>
          } />
          
          <Route path="/sent" element={  // ADDED SENT ROUTE
            <PrivateRoute>
              <Navbar />
              <Sent />
            </PrivateRoute>
          } />

          <Route path="/compose" element={
            <PrivateRoute>
              <Navbar />
              <ComposeEmail />
            </PrivateRoute>
          } />
          
          <Route path="/email/:emailId" element={
            <PrivateRoute>
              <Navbar />
              <EmailDetail />
            </PrivateRoute>
          } />
          
          <Route path="/reply/:emailId" element={
            <PrivateRoute>
              <Navbar />
              <ReplyInterface />
            </PrivateRoute>
          } />
          
          <Route path="/drafts" element={
            <PrivateRoute>
              <Navbar />
              <Drafts />
            </PrivateRoute>
          } />
          
          <Route path="/settings" element={
            <PrivateRoute>
              <Navbar />
              <Settings />
            </PrivateRoute>
          } />
          
          <Route path="/profile" element={
            <PrivateRoute>
              <Navbar />
              <Profile />
            </PrivateRoute>
          } />
          
          <Route path="/connect-gmail" element={
            <PrivateRoute>
              <Navbar />
              <ConnectGmail />
            </PrivateRoute>
          } />
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;

// //                   <button
// //                     onClick={handleSendEmail}
// //                     disabled={sendingEmail || !editedReply.trim()}
// //                     className="flex-1 flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
// //                   >
// //                     {sendingEmail ? (
// //                       <>
// //                         <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
// //                         Sending...
// //                       </>
// //                     ) : (
// //                       <>
// //                         <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
// //                         </svg>
// //                         Send Email
// //                       </>
// //                     )}
// //                   </button>
// //                 </div>

// //                 {/* Quick Actions */}
// //                 <div className="mt-6 pt-6 border-t border-gray-200">
// //                   <h4 className="text-sm font-semibold text-gray-700 mb-3">Quick Actions</h4>
// //                   <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
// //                     <button
// //                       onClick={() => setEditedReply(generatedReply)}
// //                       className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
// //                     >
// //                       Reset to AI Version
// //                     </button>
// //                     <button
// //                       onClick={() => navigator.clipboard.writeText(editedReply)}
// //                       className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
// //                     >
// //                       Copy to Clipboard
// //                     </button>
// //                     <button
// //                       onClick={() => setEditedReply('')}
// //                       className="px-3 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
// //                     >
// //                       Clear All
// //                     </button>
// //                   </div>
// //                 </div>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }
// // src/App.jsx - CLEAN VERSION
// // src/App.jsx - FIXED IMPORT PATHS
// // src/App.jsx - FIXED IMPORT PATHS
// import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import { AuthProvider } from './hooks/useAuth';
// import { useAuth } from './hooks/useAuth';
// import React, { useState, useEffect } from 'react';
// // In your src/App.jsx or src/index.js
// import './styles/email.css';

// // Pages
// import Login from './pages/Login';
// import Signup from './pages/Signup';
// import Dashboard from './pages/Dashboard';
// import ConnectGmail from './pages/ConnectGmail';
// import Inbox from './pages/Inbox';
// import EmailDetail from './pages/EmailDetail';
// import Drafts from './pages/Drafts';
// import Profile from './pages/Profile';
// import ReplyInterface from './pages/ReplyInterface';
// import Settings from './pages/Settings';
// import GmailCallback from './pages/GmailCallback';

// // Components - FIXED PATH
// import Navbar from './components/Navbar';
// import EmailInterface from './components/EmailInterface';

// // Error Boundary Component
// class ErrorBoundary extends React.Component {
//   constructor(props) {
//     super(props);
//     this.state = { hasError: false, error: null };
//   }

//   static getDerivedStateFromError(error) {
//     return { hasError: true, error };
//   }

//   componentDidCatch(error, errorInfo) {
//     console.error('Error caught by boundary:', error, errorInfo);
//   }

//   render() {
//     if (this.state.hasError) {
//       return (
//         <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
//           <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
//             <div className="text-center">
//               <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.795-.833-2.565 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
//                 </svg>
//               </div>
//               <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
//               <p className="text-gray-600 mb-4">
//                 {this.state.error?.message || 'An unexpected error occurred'}
//               </p>
//               <div className="space-y-3">
//                 <button
//                   onClick={() => window.location.reload()}
//                   className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
//                 >
//                   Reload Page
//                 </button>
//                 <button
//                   onClick={() => window.location.href = '/dashboard'}
//                   className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
//                 >
//                   Go to Dashboard
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       );
//     }

//     return this.props.children;
//   }
// }

// // Protected Route Component
// function ProtectedRoute({ children }) {
//   const { isAuthenticated, loading } = useAuth();

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//           <p className="mt-4 text-gray-600">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   return isAuthenticated ? children : <Navigate to="/login" replace />;
// }

// // Public Route Component (for login/signup when already authenticated)
// function PublicRoute({ children }) {
//   const { isAuthenticated, loading } = useAuth();

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//           <p className="mt-4 text-gray-600">Loading...</p>
//         </div>
//       </div>
//     );
//   }

//   return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
// }

// // EmailDetail with Error Boundary Wrapper
// const EmailDetailWithErrorBoundary = () => (
//   <ErrorBoundary>
//     <EmailDetail />
//   </ErrorBoundary>
// );

// function App() {
//   const [hasError, setHasError] = useState(false);

//   useEffect(() => {
//     // Global error handler
//     const handleError = (event) => {
//       console.error('Global error caught:', event.error);
//       setHasError(true);
//     };

//     window.addEventListener('error', handleError);
//     window.addEventListener('unhandledrejection', handleError);

//     return () => {
//       window.removeEventListener('error', handleError);
//       window.removeEventListener('unhandledrejection', handleError);
//     };
//   }, []);

//   if (hasError) {
//     return (
//       <div className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <div className="text-center">
//           <h1 className="text-2xl font-bold text-gray-900 mb-4">Application Error</h1>
//           <p className="text-gray-600 mb-6">Please refresh the page or contact support.</p>
//           <button
//             onClick={() => window.location.reload()}
//             className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
//           >
//             Refresh Page
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <Routes>
//           {/* Public Routes - Only accessible when NOT logged in */}
//           <Route 
//             path="/login" 
//             element={
//               <PublicRoute>
//                 <Login />
//               </PublicRoute>
//             } 
//           />
//           <Route 
//             path="/signup" 
//             element={
//               <PublicRoute>
//                 <Signup />
//               </PublicRoute>
//             } 
//           />

//           {/* Protected Routes - Only accessible when logged in */}
//           <Route
//             path="/dashboard"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <Dashboard />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/connect-gmail"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <ConnectGmail />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/mail"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <EmailInterface />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/gmail/callback"
//             element={
//               <GmailCallback />
//             }
//           />
//           <Route
//             path="/connected-gmail"
//             element={
//               <GmailCallback />
//             }
//           />
//           <Route
//             path="/inbox"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <Inbox />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/inbox/:category"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <Inbox />
//               </ProtectedRoute>
//             }
//           />
//           {/* WRAP EmailDetail with Error Boundary */}
//           <Route
//             path="/email/:emailId"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <EmailDetailWithErrorBoundary />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/drafts"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <Drafts />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/profile"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <Profile />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/reply/:emailId"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <ReplyInterface />
//               </ProtectedRoute>
//             }
//           />
//           <Route
//             path="/settings"
//             element={
//               <ProtectedRoute>
//                 <Navbar />
//                 <Settings />
//               </ProtectedRoute>
//             }
//           />

//           {/* Default Redirect */}
//           <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
//           {/* 404 Page */}
//           <Route path="*" element={
//             <div className="min-h-screen flex items-center justify-center bg-gray-50">
//               <div className="text-center">
//                 <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
//                 <p className="text-gray-600 mb-6">Page not found</p>
//                 <a href="/dashboard" className="btn btn-primary">
//                   Go to Dashboard
//                 </a>
//               </div>
//             </div>
//           } />
//         </Routes>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }