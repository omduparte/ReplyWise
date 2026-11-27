// // src/pages/Dashboard.jsx - UPDATED
// import React, { useEffect, useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import api from '../services/api';

// const Dashboard = () => {
//   const { user, checkGmailStatus } = useAuth();
//   const navigate = useNavigate();
  
//   const [gmailStatus, setGmailStatus] = useState({ connected: false });
//   const [stats, setStats] = useState({ inbox: 0, drafts: 0, sent: 0 });
//   const [loading, setLoading] = useState(true);
//   const [recentEmails, setRecentEmails] = useState([]);
//   const [recentDrafts, setRecentDrafts] = useState([]);

//   useEffect(() => {
//     fetchDashboardData();
//   }, []);

//   const fetchDashboardData = async () => {
//     setLoading(true);
//     try {
//       // Check Gmail status
//       const status = await checkGmailStatus();
//       setGmailStatus(status);
      
//       // If connected, fetch emails and drafts
//       if (status.connected) {
//         try {
//           // Fetch inbox summary
//           const inboxResponse = await api.get('/email/gmail/inbox/summary?max_results=5');
//           setRecentEmails(inboxResponse.data.emails || []);
          
//           // Fetch drafts
//           const draftsResponse = await api.get('/email/gmail/drafts');
//           setRecentDrafts(draftsResponse.data.drafts || []);
//           setStats(prev => ({ ...prev, drafts: draftsResponse.data.count || 0 }));
//         } catch (apiError) {
//           console.log('API error (continuing without email data):', apiError.message);
//         }
//       }
      
//       // Set some default stats
//       setStats({
//         inbox: recentEmails.length,
//         drafts: recentDrafts.length,
//         sent: 0
//       });
      
//     } catch (error) {
//       console.error('Error fetching dashboard data:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleConnectGmail = () => {
//     navigate('/connect-gmail');
//   };

//   const handleDisconnectGmail = async () => {
//     if (window.confirm('Are you sure you want to disconnect your Gmail account?')) {
//       try {
//         await api.post('/email/gmail/disconnect');
//         setGmailStatus({ connected: false });
//         setRecentEmails([]);
//         setRecentDrafts([]);
//         alert('Gmail disconnected successfully');
//       } catch (error) {
//         console.error('Error disconnecting Gmail:', error);
//         alert('Failed to disconnect Gmail');
//       }
//     }
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return 'Unknown date';
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-GB', {
//       day: 'numeric',
//       month: 'short',
//       year: 'numeric'
//     });
//   };

//   const formatTime = (dateString) => {
//     if (!dateString) return '';
//     const date = new Date(dateString);
//     return date.toLocaleTimeString('en-US', {
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   };

//   const handleSendDraft = async (draftId) => {
//     try {
//       await api.post(`/email/gmail/drafts/${draftId}/send`);
//       alert('Draft sent successfully!');
//       fetchDashboardData(); // Refresh data
//     } catch (error) {
//       console.error('Error sending draft:', error);
//       alert('Failed to send draft');
//     }
//   };

//   const handleEditDraft = (draftId) => {
//     navigate(`/drafts/edit/${draftId}`);
//   };

//   const handleDeleteDraft = async (draftId) => {
//     if (window.confirm('Are you sure you want to delete this draft?')) {
//       try {
//         await api.delete(`/email/gmail/drafts/${draftId}`);
//         alert('Draft deleted successfully!');
//         fetchDashboardData(); // Refresh data
//       } catch (error) {
//         console.error('Error deleting draft:', error);
//         alert('Failed to delete draft');
//       }
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 pt-16">
//         <div className="container mx-auto px-4 py-8">
//           <div className="flex items-center justify-center h-64">
//             <div className="text-center">
//               <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//               <p className="mt-4 text-gray-600">Loading dashboard...</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 pt-16">
//       <div className="container mx-auto px-4 py-8">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
//           <p className="text-gray-600 mt-2">
//             Welcome back, {user?.name || user?.email?.split('@')[0]}!
//           </p>
//         </div>

//         {/* Gmail Status Card */}
//         <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
//           <div className="flex items-center justify-between mb-4">
//             <h2 className="text-xl font-semibold text-gray-900">Gmail Connection</h2>
//             {gmailStatus.connected && (
//               <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm font-medium">
//                 Connected
//               </span>
//             )}
//           </div>
          
//           {gmailStatus.connected ? (
//             <div>
//               <div className="flex items-center mb-4">
//                 <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
//                 <div>
//                   <p className="font-medium">Connected to Gmail</p>
//                   <p className="text-gray-600 text-sm">
//                     {gmailStatus.email || user?.email}
//                   </p>
//                   {gmailStatus.token_expiry && (
//                     <p className="text-gray-500 text-xs mt-1">
//                       Token expires: {new Date(gmailStatus.token_expiry).toLocaleDateString()}
//                     </p>
//                   )}
//                 </div>
//               </div>
//               <div className="flex gap-3">
//                 <button
//                   onClick={() => navigate('/inbox')}
//                   className="btn btn-primary"
//                 >
//                   <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                   </svg>
//                   Go to Inbox
//                 </button>
//                 <button
//                   onClick={handleDisconnectGmail}
//                   className="btn btn-outline"
//                 >
//                   <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
//                   </svg>
//                   Disconnect
//                 </button>
//               </div>
//             </div>
//           ) : (
//             <div>
//               <div className="flex items-center mb-4">
//                 <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
//                 <div>
//                   <p className="font-medium">Gmail Not Connected</p>
//                   <p className="text-gray-600 text-sm">
//                     Connect your Gmail to access AI-powered email replies
//                   </p>
//                 </div>
//               </div>
//               <button
//                 onClick={handleConnectGmail}
//                 className="btn btn-primary"
//               >
//                 <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
//                   <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
//                 </svg>
//                 Connect Gmail Now
//               </button>
//             </div>
//           )}
//         </div>

//         {/* Stats Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
//           <div className="bg-white rounded-2xl shadow-lg p-6">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm">Inbox</p>
//                 <p className="text-3xl font-bold text-gray-900 mt-2">{stats.inbox}</p>
//               </div>
//               <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
//                 <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                 </svg>
//               </div>
//             </div>
//             <button
//               onClick={() => navigate('/inbox')}
//               className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-4 flex items-center"
//             >
//               View Inbox
//               <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//               </svg>
//             </button>
//           </div>

//           <div className="bg-white rounded-2xl shadow-lg p-6">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm">Drafts</p>
//                 <p className="text-3xl font-bold text-gray-900 mt-2">{stats.drafts}</p>
//               </div>
//               <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
//                 <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                 </svg>
//               </div>
//             </div>
//             <button
//               onClick={() => navigate('/drafts')}
//               className="text-green-600 hover:text-green-800 text-sm font-medium mt-4 flex items-center"
//             >
//               View Drafts
//               <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//               </svg>
//             </button>
//           </div>

//           <div className="bg-white rounded-2xl shadow-lg p-6">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-gray-500 text-sm">Sent</p>
//                 <p className="text-3xl font-bold text-gray-900 mt-2">{stats.sent}</p>
//               </div>
//               <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
//                 <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//                 </svg>
//               </div>
//             </div>
//             <button
//               onClick={() => navigate('/inbox?filter=sent')}
//               className="text-purple-600 hover:text-purple-800 text-sm font-medium mt-4 flex items-center"
//             >
//               View Sent
//               <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
//               </svg>
//             </button>
//           </div>
//         </div>

//         {/* Recent Emails */}
//         {gmailStatus.connected && (
//           <>
//             <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
//               <div className="flex items-center justify-between mb-6">
//                 <h2 className="text-xl font-semibold text-gray-900">Recent Emails</h2>
//                 <Link to="/inbox" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
//                   View All
//                 </Link>
//               </div>
              
//               {recentEmails.length > 0 ? (
//                 <div className="space-y-4">
//                   {recentEmails.slice(0, 5).map((email) => (
//                     <div 
//                       key={email.id} 
//                       className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
//                       onClick={() => navigate(`/email/${email.id}`)}
//                     >
//                       <div className="flex justify-between items-start mb-2">
//                         <div>
//                           <p className="font-medium text-gray-900">{email.subject || 'No Subject'}</p>
//                           <p className="text-gray-600 text-sm mt-1">
//                             From: {email.from || 'Unknown'}
//                           </p>
//                         </div>
//                         <div className="text-right">
//                           <p className="text-gray-500 text-sm">{formatDate(email.date)}</p>
//                           <p className="text-gray-400 text-xs">{formatTime(email.date)}</p>
//                         </div>
//                       </div>
//                       <p className="text-gray-600 text-sm line-clamp-2">
//                         {email.snippet || 'No preview available'}
//                       </p>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-8">
//                   <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                   </svg>
//                   <p className="text-gray-500">No emails found</p>
//                   <button
//                     onClick={fetchDashboardData}
//                     className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-2"
//                   >
//                     Refresh
//                   </button>
//                 </div>
//               )}
//             </div>

//             {/* Recent Drafts */}
//             <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
//               <div className="flex items-center justify-between mb-6">
//                 <h2 className="text-xl font-semibold text-gray-900">Recent Drafts</h2>
//                 <Link to="/drafts" className="text-green-600 hover:text-green-800 text-sm font-medium">
//                   View All
//                 </Link>
//               </div>
              
//               {recentDrafts.length > 0 ? (
//                 <div className="space-y-4">
//                   {recentDrafts.slice(0, 5).map((draft) => (
//                     <div 
//                       key={draft.id} 
//                       className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
//                     >
//                       <div className="flex justify-between items-start mb-3">
//                         <div className="flex-1">
//                           <p className="font-medium text-gray-900">
//                             {draft.message?.subject || 'Untitled Draft'}
//                           </p>
//                           <p className="text-gray-600 text-sm mt-1">
//                             To: {draft.message?.to || 'Recipient'}
//                           </p>
//                         </div>
//                         <div className="text-right">
//                           <p className="text-gray-500 text-sm">
//                             {formatDate(draft.message?.date)}
//                           </p>
//                         </div>
//                       </div>
                      
//                       <div className="flex gap-2">
//                         <button
//                           onClick={() => handleEditDraft(draft.id)}
//                           className="btn btn-sm btn-outline flex-1"
//                         >
//                           <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                           </svg>
//                           Edit
//                         </button>
//                         <button
//                           onClick={() => handleSendDraft(draft.id)}
//                           className="btn btn-sm btn-primary flex-1"
//                         >
//                           <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//                           </svg>
//                           Send
//                         </button>
//                         <button
//                           onClick={() => handleDeleteDraft(draft.id)}
//                           className="btn btn-sm btn-outline btn-error"
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                           </svg>
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <div className="text-center py-8">
//                   <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                   </svg>
//                   <p className="text-gray-500">No drafts saved yet</p>
//                   <button
//                     onClick={() => navigate('/inbox')}
//                     className="text-green-600 hover:text-green-800 text-sm font-medium mt-2"
//                   >
//                     Create a draft
//                   </button>
//                 </div>
//               )}
//             </div>
//           </>
//         )}

//         {/* Quick Actions */}
//         <div className="bg-white rounded-2xl shadow-lg p-6">
//           <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//             <button
//               onClick={() => navigate('/inbox')}
//               className="bg-blue-50 hover:bg-blue-100 rounded-xl p-4 text-center transition-colors"
//             >
//               <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                 <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                 </svg>
//               </div>
//               <p className="font-medium text-gray-900">Check Inbox</p>
//             </button>
            
//             <button
//               onClick={() => navigate('/drafts')}
//               className="bg-green-50 hover:bg-green-100 rounded-xl p-4 text-center transition-colors"
//             >
//               <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                 <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                 </svg>
//               </div>
//               <p className="font-medium text-gray-900">View Drafts</p>
//             </button>
            
//             <button
//               onClick={() => navigate('/profile')}
//               className="bg-purple-50 hover:bg-purple-100 rounded-xl p-4 text-center transition-colors"
//             >
//               <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                 <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                 </svg>
//               </div>
//               <p className="font-medium text-gray-900">Profile</p>
//             </button>
            
//             <button
//               onClick={() => navigate('/settings')}
//               className="bg-yellow-50 hover:bg-yellow-100 rounded-xl p-4 text-center transition-colors"
//             >
//               <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                 <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                 </svg>
//               </div>
//               <p className="font-medium text-gray-900">Settings</p>
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;


// Enhanced Dashboard with Distinctive Design
// Dashboard.jsx - Clean Minimal Version
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';


const Dashboard = () => {
  const { user, checkGmailStatus } = useAuth();
  const navigate = useNavigate();
  
  const [gmailStatus, setGmailStatus] = useState({ connected: false });
  const [stats, setStats] = useState({ inbox: 0, drafts: 0, sent: 0, replied: 0 });
  const [loading, setLoading] = useState(true);
  const [recentEmails, setRecentEmails] = useState([]);
  const [recentDrafts, setRecentDrafts] = useState([]);
  const [aiStats, setAiStats] = useState({ repliesGenerated: 0, timeSaved: '0h' });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const status = await checkGmailStatus();
      setGmailStatus(status);
      
      if (status.connected) {
        try {
          const [inboxResponse, draftsResponse, aiStatsResponse] = await Promise.all([
            api.get('/email/gmail/inbox/summary?max_results=5').catch(() => ({ data: { emails: [] } })),
            api.get('/email/gmail/drafts').catch(() => ({ data: { drafts: [] } })),
            api.get('/analytics/ai-stats').catch(() => ({ data: {} }))
          ]);
          
          setRecentEmails(inboxResponse.data.emails || []);
          setRecentDrafts(draftsResponse.data.drafts || []);
          setAiStats({
            repliesGenerated: aiStatsResponse.data.replies_generated || 0,
            timeSaved: aiStatsResponse.data.time_saved || '0h'
          });
          
          setStats({
            inbox: inboxResponse.data.count || (inboxResponse.data.emails?.length || 0),
            drafts: draftsResponse.data.count || (draftsResponse.data.drafts?.length || 0),
            sent: inboxResponse.data.sent_count || 0,
            replied: aiStatsResponse.data?.replies_generated || 0
          });
        } catch (apiError) {
          console.log('Using default stats');
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGmail = () => navigate('/connect-gmail');
  
  const handleDisconnectGmail = async () => {
    if (window.confirm('Disconnect your Gmail account?')) {
      try {
        await api.post('/email/gmail/disconnect');
        setGmailStatus({ connected: false });
        setRecentEmails([]);
        setRecentDrafts([]);
        alert('Gmail disconnected successfully');
      } catch (error) {
        alert('Failed to disconnect Gmail');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleSendDraft = async (draftId) => {
    try {
      await api.post(`/email/gmail/drafts/${draftId}/send`);
      alert('Draft sent!');
      fetchDashboardData();
    } catch (error) {
      alert('Failed to send draft');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading-screen">
        <div className="dashboard-loading-spinner"></div>
        <p className="dashboard-loading-text">Loading your workspace...</p>
      </div>
    );
  }

  if (!gmailStatus.connected) {
    return (
      <div className="dashboard-connect-container">
        <div className="dashboard-connect-card">
          <div className="dashboard-connect-header">
            <div className="dashboard-connect-icon"></div>
            <h1 className="dashboard-connect-title">Welcome to ReplyWise</h1>
            <p className="dashboard-connect-subtitle">
              Connect your Gmail account to unlock AI-powered email management.
              <span className="dashboard-connect-highlight">Write better replies in seconds, not minutes.</span>
            </p>
          </div>

          <button
            onClick={handleConnectGmail}
            className="dashboard-connect-button"
          >
            <div className="google-icon"></div>
            Connect Gmail Account
          </button>

          <div className="dashboard-features-grid">
            <div className="dashboard-feature-card">
              <div className="feature-icon speed"></div>
              <h3 className="feature-title">Lightning Fast</h3>
              <p className="feature-desc">Generate replies in seconds</p>
            </div>
            
            <div className="dashboard-feature-card">
              <div className="feature-icon context"></div>
              <h3 className="feature-title">Context Aware</h3>
              <p className="feature-desc">AI understands your style</p>
            </div>
            
            <div className="dashboard-feature-card">
              <div className="feature-icon secure"></div>
              <h3 className="feature-title">Secure</h3>
              <p className="feature-desc">Your data stays private</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="dashboard-container relative overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at top left, rgba(191,219,254,0.85) 0%, rgba(248,250,252,0.96) 34%, rgba(241,245,249,1) 100%)'
      }}
    >
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-24 left-[-80px] h-72 w-72 rounded-full blur-3xl"
          style={{ background: 'rgba(59, 130, 246, 0.16)' }}
        />
        <div
          className="absolute right-[-60px] top-32 h-80 w-80 rounded-full blur-3xl"
          style={{ background: 'rgba(168, 85, 247, 0.12)' }}
        />
        <div
          className="absolute bottom-[-120px] left-1/3 h-72 w-72 rounded-full blur-3xl"
          style={{ background: 'rgba(45, 212, 191, 0.10)' }}
        />
      </div>

      <div className="dashboard-content relative z-10">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Dashboard</h1>
            <p className="dashboard-welcome">
              Welcome back, <span className="dashboard-username">{user?.name || user?.email}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/compose')}
              className="inline-flex min-w-[150px] items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              Compose Email
            </button>

            <button
              type="button"
              onClick={handleDisconnectGmail}
              className="inline-flex min-w-[150px] items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition focus:outline-none focus:ring-2"
              style={{ backgroundColor: '#dc2626' }}
            >
              Disconnect Gmail
            </button>
          </div>
        </div>

        <div className="content-grid">
            <div className="content-card emails">
              <div className="card-header">
                <div className="header-content">
                  <h2 className="card-title">Recent Emails</h2>
                </div>
                <Link to="/inbox" className="view-all-link">
                View All →
              </Link>
            </div>
            
            <div className="card-body">
              {recentEmails.length > 0 ? (
                <div className="email-list">
                  {recentEmails.slice(0, 5).map((email, i) => (
                    <div 
                      key={email.id || i}
                      onClick={() => navigate(`/email/${email.id}`)}
                      className="email-item"
                    >
                      <div className="email-content">
                        <div className="email-sender">
                          <div className="sender-avatar">
                            {(email.from || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div className="sender-info">
                            <p className="sender-name">{email.from || 'Unknown Sender'}</p>
                            <p className="email-subject">{email.subject || 'No Subject'}</p>
                          </div>
                        </div>
                        <p className="email-preview">
                          {email.snippet || 'No preview'}
                        </p>
                      </div>
                      <div className="email-meta">
                        <span className="email-date">{formatDate(email.internalDate || email.date)}</span>
                        {email.unread && <span className="unread-badge">NEW</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"></div>
                  <p className="empty-text">No recent emails</p>
                  <button
                    onClick={() => navigate('/inbox')}
                    className="empty-button"
                  >
                    Go to Inbox
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="content-card drafts-section">
            <div className="card-header">
              <div className="header-content">
                <h2 className="card-title">Drafts</h2>
              </div>
              <Link to="/drafts" className="view-all-link">
                View All →
              </Link>
            </div>
            
            <div className="card-body">
              {recentDrafts.length > 0 ? (
                <div className="draft-list">
                  {recentDrafts.slice(0, 5).map((draft, i) => (
                    <div 
                      key={draft.id || i}
                      className="draft-item"
                    >
                      <div className="draft-header">
                        <div className="draft-info">
                          <p className="draft-title">{draft.message?.subject || 'Untitled Draft'}</p>
                          <p className="draft-recipient">To: {draft.message?.to || 'Recipient'}</p>
                        </div>
                        <span className="draft-date">{formatDate(draft.message?.date)}</span>
                      </div>
                      
                      <div className="draft-actions">
                        <button
                          onClick={() => navigate(`/drafts/edit/${draft.id}`)}
                          className="edit-button"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleSendDraft(draft.id)}
                          className="send-button"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"></div>
                  <p className="empty-text">No drafts saved</p>
                  <button
                    onClick={() => navigate('/inbox')}
                    className="empty-button"
                  >
                    Create First Draft
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="quick-actions-card">
          <h2 className="quick-actions-title">Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/inbox" className="action-card">
              <div className="action-icon inbox-action"></div>
              <p className="action-label">Inbox</p>
            </Link>
            
            <Link to="/drafts" className="action-card">
              <div className="action-icon drafts-action"></div>
              <p className="action-label">Drafts</p>
            </Link>
            
            <Link to="/profile" className="action-card">
              <div className="action-icon profile-action"></div>
              <p className="action-label">Profile</p>
            </Link>
            
            <Link to="/settings" className="action-card">
              <div className="action-icon settings-action"></div>
              <p className="action-label">Settings</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
