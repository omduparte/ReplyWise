// // src/pages/Inbox.jsx - Updated with Reply & Delete Buttons
// import React, { useEffect, useState } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import api from '../services/api';

// const Inbox = () => {
//   const { user, checkGmailStatus } = useAuth();
//   const navigate = useNavigate();
//   const { category } = useParams();
  
//   const [emails, setEmails] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [gmailStatus, setGmailStatus] = useState({ connected: false });
//   const [selectedEmails, setSelectedEmails] = useState(new Set());
//   const [filter, setFilter] = useState('all');
//   const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
//   const [searchQuery, setSearchQuery] = useState('');

//   useEffect(() => {
//     fetchInbox();
//   }, [category, filter]);

//   const fetchInbox = async () => {
//     setLoading(true);
//     try {
//       const status = await checkGmailStatus();
//       setGmailStatus(status);

//       if (!status.connected) {
//         setLoading(false);
//         return;
//       }

//       let endpoint = '/email/gmail/inbox';
//       let params = { max_results: 100 };
      
//       if (category === 'starred') params.q = 'is:starred';
//       else if (category === 'important') params.q = 'is:important';
//       else if (filter === 'unread') params.q = 'is:unread';
//       else if (filter === 'read') params.q = 'is:read';

//       const response = await api.get(endpoint, { params });
      
//       let emailList = Array.isArray(response.data) 
//         ? response.data 
//         : (response.data.emails || response.data.messages || []);

//       setEmails(emailList);
      
//       const unreadCount = emailList.filter(email => email.unread).length;
//       setStats({
//         total: emailList.length,
//         unread: unreadCount,
//         read: emailList.length - unreadCount
//       });

//     } catch (error) {
//       console.error('Error fetching inbox:', error);
//       try {
//         const fallbackResponse = await api.get('/email/gmail/inbox/summary');
//         const fallbackEmails = fallbackResponse.data.emails || [];
//         setEmails(fallbackEmails);
        
//         const unreadCount = fallbackEmails.filter(email => email.unread).length;
//         setStats({
//           total: fallbackEmails.length,
//           unread: unreadCount,
//           read: fallbackEmails.length - unreadCount
//         });
//       } catch (fallbackError) {
//         setEmails([]);
//         setStats({ total: 0, unread: 0, read: 0 });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return '';
//     try {
//       const date = new Date(parseInt(dateString));
//       const now = new Date();
//       const diffMs = now - date;
//       const diffMins = Math.floor(diffMs / 60000);
//       const diffHours = Math.floor(diffMs / 3600000);
//       const diffDays = Math.floor(diffMs / 86400000);

//       if (diffMins < 1) return 'Just now';
//       if (diffMins < 60) return `${diffMins}m`;
//       if (diffHours < 24) return `${diffHours}h`;
//       if (diffDays < 7) return `${diffDays}d`;
      
//       return date.toLocaleDateString('en-US', {
//         month: 'short',
//         day: 'numeric'
//       });
//     } catch {
//       return dateString;
//     }
//   };

//   const getInitials = (email) => {
//     const sender = email.from || email.sender || 'Unknown';
//     return sender.charAt(0).toUpperCase();
//   };

//   const getSenderName = (email) => {
//     const from = email.from || email.sender || 'Unknown';
//     const match = from.match(/([^<]+)</);
//     return match ? match[1].trim() : from.split('@')[0];
//   };

//   const handleDeleteEmail = async (emailId, e) => {
//     e.stopPropagation();
//     if (window.confirm('Are you sure you want to delete this email?')) {
//       try {
//         await api.delete(`/email/gmail/emails/${emailId}`);
//         // Remove email from local state
//         setEmails(prev => prev.filter(email => email.id !== emailId));
//         // Update stats
//         const deletedEmail = emails.find(email => email.id === emailId);
//         if (deletedEmail) {
//           setStats(prev => ({
//             total: prev.total - 1,
//             unread: deletedEmail.unread ? prev.unread - 1 : prev.unread,
//             read: deletedEmail.unread ? prev.read : prev.read - 1
//           }));
//         }
//       } catch (error) {
//         console.error('Error deleting email:', error);
//         alert('Failed to delete email');
//       }
//     }
//   };

//   const handleMarkAsRead = async (emailId, e) => {
//     e.stopPropagation();
//     try {
//       await api.post(`/email/gmail/emails/${emailId}/mark-read`);
//       // Update local state
//       setEmails(prev => prev.map(email => 
//         email.id === emailId ? { ...email, unread: false } : email
//       ));
//       // Update stats
//       setStats(prev => ({
//         ...prev,
//         unread: prev.unread - 1,
//         read: prev.read + 1
//       }));
//     } catch (error) {
//       console.error('Error marking as read:', error);
//       alert('Failed to mark as read');
//     }
//   };

//   const handleMarkAsUnread = async (emailId, e) => {
//     e.stopPropagation();
//     try {
//       await api.post(`/email/gmail/emails/${emailId}/mark-unread`);
//       // Update local state
//       setEmails(prev => prev.map(email => 
//         email.id === emailId ? { ...email, unread: true } : email
//       ));
//       // Update stats
//       setStats(prev => ({
//         ...prev,
//         unread: prev.unread + 1,
//         read: prev.read - 1
//       }));
//     } catch (error) {
//       console.error('Error marking as unread:', error);
//       alert('Failed to mark as unread');
//     }
//   };

//   const filteredEmails = emails.filter(email => {
//     if (!searchQuery) return true;
//     const searchLower = searchQuery.toLowerCase();
//     return (
//       (email.subject?.toLowerCase().includes(searchLower)) ||
//       (email.from?.toLowerCase().includes(searchLower)) ||
//       (email.snippet?.toLowerCase().includes(searchLower))
//     );
//   });

//   if (!gmailStatus.connected) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
//         <div className="text-center">
//           <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-3xl shadow-2xl mb-6">
//             <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
//             </svg>
//           </div>
//           <h2 className="text-3xl font-black text-slate-900 mb-4" style={{ fontFamily: "'Outfit', sans-serif" }}>
//             Gmail Not Connected
//           </h2>
//           <p className="text-slate-600 mb-8 max-w-md">
//             Connect your Gmail account to access your inbox and start using AI-powered replies.
//           </p>
//           <button
//             onClick={() => navigate('/connect-gmail')}
//             className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300"
//           >
//             Connect Gmail Now
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
//       {/* Google Fonts */}
//       <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Header */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between flex-wrap gap-4">
//             <div>
//               <h1 className="text-4xl font-black text-slate-900 mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
//                 📬 Inbox
//               </h1>
//               <p className="text-slate-600">
//                 {stats.total} emails • {stats.unread} unread
//               </p>
//             </div>
            
//             <div className="flex items-center gap-3">
//               <button
//                 onClick={fetchInbox}
//                 className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all duration-300 flex items-center gap-2 shadow-sm hover:shadow"
//               >
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
//                 </svg>
//                 Refresh
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Search and Filters */}
//         <div className="mb-6 bg-white rounded-2xl shadow-lg border border-slate-200/50 p-6">
//           <div className="flex flex-col lg:flex-row gap-4">
//             {/* Search */}
//             <div className="flex-1 relative">
//               <input
//                 type="text"
//                 placeholder="Search emails..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full px-5 py-3 pl-12 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/20 transition-all duration-300"
//                 style={{ fontFamily: "'Space Grotesk', sans-serif" }}
//               />
//               <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//               </svg>
//             </div>

//             {/* Filter Buttons */}
//             <div className="flex gap-2 flex-wrap">
//               {['all', 'unread', 'read'].map((filterOption) => (
//                 <button
//                   key={filterOption}
//                   onClick={() => setFilter(filterOption)}
//                   className={`px-5 py-3 font-semibold rounded-xl transition-all duration-300 ${
//                     filter === filterOption
//                       ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
//                       : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border-2 border-slate-200'
//                   }`}
//                   style={{ fontFamily: "'Outfit', sans-serif" }}
//                 >
//                   {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Stats Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
//           {[
//             { label: 'Total', value: stats.total, color: 'from-blue-500 to-cyan-500', icon: '📊' },
//             { label: 'Unread', value: stats.unread, color: 'from-purple-500 to-pink-500', icon: '🔔' },
//             { label: 'Read', value: stats.read, color: 'from-green-500 to-emerald-500', icon: '✅' }
//           ].map((stat, i) => (
//             <div 
//               key={i}
//               className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all duration-300"
//             >
//               <div className="flex items-center justify-between">
//                 <div>
//                   <p className="text-slate-600 font-medium mb-1">{stat.label}</p>
//                   <p className="text-3xl font-black text-slate-900" style={{ fontFamily: "'Outfit', sans-serif" }}>
//                     {stat.value}
//                   </p>
//                 </div>
//                 <div className="text-4xl">{stat.icon}</div>
//               </div>
//               <div className={`mt-4 h-2 bg-gradient-to-r ${stat.color} rounded-full`}></div>
//             </div>
//           ))}
//         </div>

//         {/* Email List */}
//         {loading ? (
//           <div className="bg-white rounded-2xl shadow-xl border border-slate-200/50 p-12 text-center">
//             <div className="relative w-20 h-20 mx-auto mb-6">
//               <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-ping opacity-75"></div>
//               <div className="absolute inset-0 border-4 border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
//             </div>
//             <p className="text-slate-600 font-medium">Loading emails...</p>
//           </div>
//         ) : filteredEmails.length > 0 ? (
//           <div className="bg-white rounded-2xl shadow-xl border border-slate-200/50 overflow-hidden">
//             {filteredEmails.map((email, index) => (
//               <div
//                 key={email.id || index}
//                 onClick={() => navigate(`/email/${email.id}`)}
//                 className={`group border-b border-slate-100 last:border-b-0 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 cursor-pointer transition-all duration-300 ${
//                   email.unread ? 'bg-blue-50/30' : ''
//                 }`}
//               >
//                 <div className="p-6">
//                   <div className="flex items-start gap-4">
//                     {/* Avatar */}
//                     <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg ${
//                       email.unread 
//                         ? 'bg-gradient-to-br from-blue-500 to-purple-500 animate-pulse' 
//                         : 'bg-gradient-to-br from-slate-400 to-slate-500'
//                     }`}>
//                       {getInitials(email)}
//                     </div>

//                     {/* Content */}
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-start justify-between mb-2">
//                         <div className="flex-1 min-w-0">
//                           <div className="flex items-center gap-2 mb-1">
//                             <p className={`font-bold truncate group-hover:text-blue-600 transition-colors ${
//                               email.unread ? 'text-slate-900' : 'text-slate-700'
//                             }`} style={{ fontFamily: "'Outfit', sans-serif" }}>
//                               {getSenderName(email)}
//                             </p>
//                             {email.unread && (
//                               <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
//                             )}
//                             {email.unread && (
//                               <span className="flex-shrink-0 px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full">
//                                 NEW
//                               </span>
//                             )}
//                           </div>
//                           <p className={`text-sm truncate ${email.unread ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>
//                             {email.subject || 'No Subject'}
//                           </p>
//                         </div>
                        
//                         <div className="flex items-center gap-3 ml-4">
//                           <span className="text-sm font-medium text-slate-500 whitespace-nowrap">
//                             {formatDate(email.internalDate || email.date)}
//                           </span>
//                         </div>
//                       </div>
                      
//                       <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4">
//                         {email.snippet || 'No preview available'}
//                       </p>

//                       {/* ACTION BUTTONS - ADDED HERE */}
//                       <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                         {/* Reply Button */}
//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/reply/${email.id}`);
//                           }}
//                           className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
//                           </svg>
//                           Reply
//                         </button>

//                         {/* Mark as Read/Unread Button */}
//                         {email.unread ? (
//                           <button
//                             onClick={(e) => handleMarkAsRead(email.id, e)}
//                             className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
//                           >
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                             </svg>
//                             Mark Read
//                           </button>
//                         ) : (
//                           <button
//                             onClick={(e) => handleMarkAsUnread(email.id, e)}
//                             className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
//                           >
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                               <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
//                             </svg>
//                             Mark Unread
//                           </button>
//                         )}

//                         {/* Delete Button */}
//                         <button
//                           onClick={(e) => handleDeleteEmail(email.id, e)}
//                           className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                           </svg>
//                           Delete
//                         </button>

//                         {/* AI Reply Button (Optional) */}
//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             navigate(`/email/${email.id}?generate=true`);
//                           }}
//                           className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
//                         >
//                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
//                           </svg>
//                           AI Reply
//                         </button>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ))}
//           </div>
//         ) : (
//           <div className="bg-white rounded-2xl shadow-xl border border-slate-200/50 p-12 text-center">
//             <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl mb-6">
//               <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//               </svg>
//             </div>
//             <h3 className="text-2xl font-black text-slate-900 mb-3" style={{ fontFamily: "'Outfit', sans-serif" }}>
//               No Emails Found
//             </h3>
//             <p className="text-slate-600 mb-8">
//               {searchQuery ? 'Try a different search term' : 'Your inbox is empty'}
//             </p>
//             {searchQuery && (
//               <button
//                 onClick={() => setSearchQuery('')}
//                 className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
//               >
//                 Clear Search
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Inbox;



// src/pages/Inbox.jsx - Updated with Reply & Delete Buttons
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

const Inbox = () => {
  const { user, checkGmailStatus } = useAuth();
  const navigate = useNavigate();
  const { category } = useParams();
  
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gmailStatus, setGmailStatus] = useState({ connected: false });
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchInbox();
  }, [category, filter]);

  const fetchInbox = async () => {
    setLoading(true);
    try {
      const status = await checkGmailStatus();
      setGmailStatus(status);

      if (!status.connected) {
        setLoading(false);
        return;
      }

      let endpoint = '/email/gmail/inbox';
      let params = { max_results: 100 };
      
      if (category === 'starred') params.q = 'is:starred';
      else if (category === 'important') params.q = 'is:important';
      else if (filter === 'unread') params.q = 'is:unread';
      else if (filter === 'read') params.q = 'is:read';

      const response = await api.get(endpoint, { params });
      
      let emailList = Array.isArray(response.data) 
        ? response.data 
        : (response.data.emails || response.data.messages || []);

      setEmails(emailList);
      
      const unreadCount = emailList.filter(email => email.unread).length;
      setStats({
        total: emailList.length,
        unread: unreadCount,
        read: emailList.length - unreadCount
      });

    } catch (error) {
      console.error('Error fetching inbox:', error);
      try {
        const fallbackResponse = await api.get('/email/gmail/inbox/summary');
        const fallbackEmails = fallbackResponse.data.emails || [];
        setEmails(fallbackEmails);
        
        const unreadCount = fallbackEmails.filter(email => email.unread).length;
        setStats({
          total: fallbackEmails.length,
          unread: unreadCount,
          read: fallbackEmails.length - unreadCount
        });
      } catch (fallbackError) {
        setEmails([]);
        setStats({ total: 0, unread: 0, read: 0 });
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(parseInt(dateString));
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m`;
      if (diffHours < 24) return `${diffHours}h`;
      if (diffDays < 7) return `${diffDays}d`;
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const getInitials = (email) => {
    const sender = email.from || email.sender || 'Unknown';
    return sender.charAt(0).toUpperCase();
  };

  const getSenderName = (email) => {
    const from = email.from || email.sender || 'Unknown';
    const match = from.match(/([^<]+)</);
    return match ? match[1].trim() : from.split('@')[0];
  };

  const handleDeleteEmail = async (emailId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this email?')) {
      try {
        await api.delete(`/email/gmail/emails/${emailId}`);
        setEmails(prev => prev.filter(email => email.id !== emailId));
        const deletedEmail = emails.find(email => email.id === emailId);
        if (deletedEmail) {
          setStats(prev => ({
            total: prev.total - 1,
            unread: deletedEmail.unread ? prev.unread - 1 : prev.unread,
            read: deletedEmail.unread ? prev.read : prev.read - 1
          }));
        }
      } catch (error) {
        console.error('Error deleting email:', error);
        alert('Failed to delete email');
      }
    }
  };

  const handleMarkAsRead = async (emailId, e) => {
    e.stopPropagation();
    try {
      await api.post(`/email/gmail/emails/${emailId}/mark-read`);
      setEmails(prev => prev.map(email => 
        email.id === emailId ? { ...email, unread: false } : email
      ));
      setStats(prev => ({
        ...prev,
        unread: prev.unread - 1,
        read: prev.read + 1
      }));
    } catch (error) {
      console.error('Error marking as read:', error);
      alert('Failed to mark as read');
    }
  };

  const handleMarkAsUnread = async (emailId, e) => {
    e.stopPropagation();
    try {
      await api.post(`/email/gmail/emails/${emailId}/mark-unread`);
      setEmails(prev => prev.map(email => 
        email.id === emailId ? { ...email, unread: true } : email
      ));
      setStats(prev => ({
        ...prev,
        unread: prev.unread + 1,
        read: prev.read - 1
      }));
    } catch (error) {
      console.error('Error marking as unread:', error);
      alert('Failed to mark as unread');
    }
  };

  const filteredEmails = emails.filter(email => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      (email.subject?.toLowerCase().includes(searchLower)) ||
      (email.from?.toLowerCase().includes(searchLower)) ||
      (email.snippet?.toLowerCase().includes(searchLower))
    );
  });

  if (!gmailStatus.connected) {
    return (
      <div className="inbox-not-connected-container">
        <div className="text-center">
          <div className="inbox-not-connected-icon">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="inbox-not-connected-title">
            Gmail Not Connected
          </h2>
          <p className="inbox-not-connected-description">
            Connect your Gmail account to access your inbox and start using AI-powered replies.
          </p>
          <button
            onClick={() => navigate('/connect-gmail')}
            className="inbox-connect-button"
          >
            Connect Gmail Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="inbox-container">
      <div className="inbox-content">
        <div className="inbox-header">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="inbox-title">
                📬 Inbox
              </h1>
            </div>
            
          </div>
        </div>

        <div className="inbox-search-container">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="inbox-search-input"
              />
              <svg className="inbox-search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="flex gap-2 flex-wrap">
              <button
                onClick={fetchInbox}
                className="inbox-refresh-button"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>

              {['all', 'unread', 'read'].map((filterOption) => (
                <button
                  key={filterOption}
                  onClick={() => setFilter(filterOption)}
                  className={`inbox-filter-button ${filter === filterOption ? 'active' : ''}`}
                >
                  {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="inbox-stats-grid">
          {[
            { label: 'Total', value: stats.total, color: 'from-blue-500 to-cyan-500', icon: '📊' },
            { label: 'Unread', value: stats.unread, color: 'from-purple-500 to-pink-500', icon: '🔔' },
            { label: 'Read', value: stats.read, color: 'from-green-500 to-emerald-500', icon: '✅' }
          ].map((stat, i) => (
            <div 
              key={i}
              className="inbox-stat-card"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="inbox-stat-label">{stat.label}</p>
                  <p className="inbox-stat-value">
                    {stat.value}
                  </p>
                </div>
                <div className="text-4xl">{stat.icon}</div>
              </div>
              <div className={`inbox-stat-bar ${stat.color}`}></div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="inbox-loading-container">
            <div className="inbox-loading-spinner">
              <div className="inbox-loading-ping"></div>
              <div className="inbox-loading-spin"></div>
            </div>
            <p className="inbox-loading-text">Loading emails...</p>
          </div>
        ) : filteredEmails.length > 0 ? (
          <div className="inbox-email-list">
            {filteredEmails.map((email, index) => (
              <div
                key={email.id || index}
                onClick={() => navigate(`/email/${email.id}`)}
                className={`inbox-email-item ${email.unread ? 'unread' : ''}`}
              >
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`inbox-email-avatar ${email.unread ? 'unread' : ''}`}>
                      {getInitials(email)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className={`inbox-email-sender ${email.unread ? 'unread' : ''}`}>
                              {getSenderName(email)}
                            </p>
                            {email.unread && (
                              <span className="inbox-email-unread-indicator"></span>
                            )}
                            {email.unread && (
                              <span className="inbox-email-new-badge">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className={`inbox-email-subject ${email.unread ? 'unread' : ''}`}>
                            {email.subject || 'No Subject'}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-3 ml-4">
                          <span className="inbox-email-date">
                            {formatDate(email.internalDate || email.date)}
                          </span>
                        </div>
                      </div>
                      
                      <p className="inbox-email-snippet">
                        {email.snippet || 'No preview available'}
                      </p>

                      <div className="inbox-email-actions">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/reply/${email.id}`);
                          }}
                          className="inbox-email-action-button reply"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                          </svg>
                          Reply
                        </button>

                        {email.unread ? (
                          <button
                            onClick={(e) => handleMarkAsRead(email.id, e)}
                            className="inbox-email-action-button mark-read"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Mark Read
                          </button>
                        ) : (
                          <button
                            onClick={(e) => handleMarkAsUnread(email.id, e)}
                            className="inbox-email-action-button mark-unread"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                            </svg>
                            Mark Unread
                          </button>
                        )}

                        <button
                          onClick={(e) => handleDeleteEmail(email.id, e)}
                          className="inbox-email-action-button delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Delete
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/email/${email.id}?generate=true`);
                          }}
                          className="inbox-email-action-button ai-reply"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          AI Reply
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="inbox-empty-container">
            <div className="inbox-empty-icon">
              <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="inbox-empty-title">
              No Emails Found
            </h3>
            <p className="inbox-empty-description">
              {searchQuery ? 'Try a different search term' : 'Your inbox is empty'}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="inbox-clear-search-button"
              >
                Clear Search
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Inbox;
