// // Enhanced EmailDetail.jsx with Professional UI
// import { useState, useEffect } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import api from '../services/api';
// import Navbar from '../components/Navbar';
// import { toast } from 'react-toastify';
// import { useAuth } from '../hooks/useAuth';

// // Enhanced EmailCard Component with Distinctive Design - COMPLETELY FIXED
// const EmailCard = ({ email = {}, onClick = () => {} }) => {
//   // CRITICAL: Add null check at the VERY BEGINNING
//   if (!email || typeof email !== 'object' || Object.keys(email).length === 0) {
//     return (
//       <div className="group relative overflow-hidden bg-white rounded-2xl border-2 border-slate-200 p-5 animate-pulse">
//         <div className="flex items-start gap-4">
//           <div className="flex-shrink-0">
//             <div className="w-14 h-14 bg-slate-200 rounded-2xl"></div>
//           </div>
//           <div className="flex-1 space-y-3">
//             <div className="h-4 bg-slate-200 rounded w-1/4"></div>
//             <div className="h-3 bg-slate-200 rounded w-1/2"></div>
//             <div className="h-4 bg-slate-200 rounded w-3/4"></div>
//             <div className="h-3 bg-slate-200 rounded w-full"></div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const formatDate = (timestamp) => {
//     if (!timestamp) return '';
//     try {
//       const date = new Date(parseInt(timestamp));
//       if (isNaN(date.getTime())) return '';
      
//       const now = new Date();
//       const diff = now - date;
      
//       // Less than 1 hour
//       if (diff < 60 * 60 * 1000) {
//         const mins = Math.floor(diff / (60 * 1000));
//         return mins < 1 ? 'Just now' : `${mins}m ago`;
//       }
//       // Less than 24 hours
//       if (diff < 24 * 60 * 60 * 1000) {
//         const hours = Math.floor(diff / (60 * 60 * 1000));
//         return `${hours}h ago`;
//       }
//       // Less than 7 days
//       if (diff < 7 * 24 * 60 * 60 * 1000) {
//         const days = Math.floor(diff / (24 * 60 * 60 * 1000));
//         return `${days}d ago`;
//       }
//       // Older
//       return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
//     } catch (error) {
//       return '';
//     }
//   };

//   const extractEmail = (fromString) => {
//     if (!fromString) return 'unknown@example.com';
//     try {
//       const match = fromString.match(/<([^>]+)>/);
//       return match ? match[1] : fromString;
//     } catch (error) {
//       return fromString || 'unknown@example.com';
//     }
//   };

//   const getName = (fromString) => {
//     if (!fromString) return 'Unknown Sender';
//     try {
//       const match = fromString.match(/([^<]+)</);
//       return match ? match[1].trim() : fromString.split('@')[0];
//     } catch (error) {
//       return 'Unknown Sender';
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return 'U';
//     try {
//       const words = name.split(' ');
//       if (words.length >= 2) {
//         return (words[0][0] + words[1][0]).toUpperCase();
//       }
//       return name.substring(0, 2).toUpperCase();
//     } catch (error) {
//       return 'U';
//     }
//   };

//   const getAvatarColor = (email) => {
//     const colors = [
//       'from-blue-500 to-cyan-500',
//       'from-purple-500 to-pink-500',
//       'from-green-500 to-emerald-500',
//       'from-orange-500 to-yellow-500',
//       'from-red-500 to-rose-500',
//       'from-indigo-500 to-purple-500'
//     ];
//     try {
//       const charCode = email ? email.charCodeAt(0) : 0;
//       return colors[charCode % colors.length];
//     } catch (error) {
//       return colors[0];
//     }
//   };

//   // SAFE ACCESS - with try-catch for maximum safety
//   const fromValue = email?.from || '';
//   const senderName = getName(fromValue);
//   const senderEmail = extractEmail(fromValue);
//   const avatarColor = getAvatarColor(senderEmail);

//   return (
//     <div 
//       className={`group relative overflow-hidden bg-white rounded-2xl border-2 transition-all duration-300 cursor-pointer email-card-container ${
//         email?.read 
//           ? 'border-slate-200 hover:border-slate-300 hover:shadow-lg' 
//           : 'border-blue-300 bg-gradient-to-r from-blue-50/50 to-transparent hover:border-blue-400 hover:shadow-xl shadow-md'
//       }`}
//       onClick={onClick}
//     >
//       <div className="absolute inset-0 email-card-hover-gradient"></div>

//       <div className="relative p-5">
//         <div className="flex items-start gap-4">
//           <div className="flex-shrink-0">
//             <div className={`relative w-14 h-14 bg-gradient-to-br ${avatarColor} rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg email-avatar ${
//               !email?.read ? 'animate-pulse' : ''
//             }`}>
//               {getInitials(senderName)}
//               {!email?.read && (
//                 <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white animate-bounce"></div>
//               )}
//             </div>
//           </div>

//           <div className="flex-1 min-w-0">
//             <div className="flex items-start justify-between mb-2">
//               <div className="flex-1 min-w-0">
//                 <div className="flex items-center gap-2 mb-1">
//                   <h3 
//                     className={`font-bold truncate transition-colors email-sender-name ${
//                       email?.read 
//                         ? 'text-slate-700 group-hover:text-slate-900' 
//                         : 'text-slate-900 group-hover:text-blue-600'
//                     }`}
//                   >
//                     {senderName}
//                   </h3>
//                   {!email?.read && (
//                     <span className="flex-shrink-0 px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full">
//                       NEW
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-sm text-slate-500 truncate email-sender-email">
//                   {senderEmail}
//                 </p>
//               </div>
              
//               <div className="flex flex-col items-end ml-4 gap-2">
//                 <span className="text-sm font-semibold text-slate-500 whitespace-nowrap">
//                   {formatDate(email?.internalDate)}
//                 </span>
//                 {email?.has_attachment && (
//                   <div className="flex items-center gap-1 text-slate-400">
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
//                     </svg>
//                   </div>
//                 )}
//               </div>
//             </div>
            
//             <h4 
//               className={`text-base mb-2 truncate email-subject ${
//                 email?.read ? 'font-medium text-slate-700' : 'font-bold text-slate-900'
//               }`}
//             >
//               {email?.subject || 'No Subject'}
//             </h4>
            
//             <p 
//               className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-3 email-preview"
//             >
//               {email?.snippet || 'No preview available'}
//             </p>
            
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-2 flex-wrap">
//                 {email?.category && email.category !== 'primary' && (
//                   <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
//                     {email.category}
//                   </span>
//                 )}
//                 {email?.labels && email.labels.length > 0 && (
//                   <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
//                     {email.labels[0]}
//                   </span>
//                 )}
//               </div>
              
//               <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                   }}
//                   className="p-2 text-slate-400 hover:text-yellow-500 hover:bg-yellow-50 rounded-lg transition-colors"
//                   title="Star"
//                 >
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
//                   </svg>
//                 </button>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                   }}
//                   className="p-2 text-slate-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-colors"
//                   title="Archive"
//                 >
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
//                   </svg>
//                 </button>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                   }}
//                   className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
//                   title="Delete"
//                 >
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                   </svg>
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {!email?.read && (
//         <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
//       )}
//     </div>
//   );
// };

// export default function EmailDetail() {
//   const { emailId } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const [email, setEmail] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [activeTab, setActiveTab] = useState('email');

//   const [generatedReply, setGeneratedReply] = useState('');
//   const [generatingReply, setGeneratingReply] = useState(false);
//   const [editedReply, setEditedReply] = useState('');
//   const [sendingEmail, setSendingEmail] = useState(false);
//   const [savingDraft, setSavingDraft] = useState(false);

//   const [toneSettings, setToneSettings] = useState({
//     preferred_tone: 'professional',
//     communication_style: 'formal'
//   });

//   useEffect(() => {
//     if (user) {
//       setToneSettings({
//         preferred_tone: user.preferred_tone || 'professional',
//         communication_style: user.communication_style || 'formal'
//       });
//     }
//   }, [user]);

//   useEffect(() => {
//     if (emailId) {
//       fetchEmailDetail();
//     }
//   }, [emailId]);

//   const fetchEmailDetail = async () => {
//     setLoading(true);
//     setError('');

//     try {
//       const response = await api.get(`/gmail/email/${emailId}`);
//       if (response.data) {
//         setEmail(response.data);
        
//         if (!response.data.read) {
//           await handleGenerateReply();
//         }
//       } else {
//         throw new Error('No email data received');
//       }
//     } catch (err) {
//       console.error('Fetch email error:', err);
//       setError(err.response?.data?.detail || err.message || 'Failed to load email');
//       toast.error('Failed to load email');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleGenerateReply = async () => {
//     if (!email) return;
    
//     setGeneratingReply(true);
//     setError('');

//     try {
//       const response = await api.post('/gmail/generate-reply', {
//         email_id: emailId,
//         email_content: email?.body,
//         tone_settings: toneSettings
//       });

//       if (response.data.generated_reply) {
//         const reply = response.data.generated_reply;
//         setGeneratedReply(reply);
//         setEditedReply(reply);
//         toast.success('AI reply generated successfully!');
//       } else {
//         setError('Failed to generate reply');
//         toast.error('Failed to generate reply');
//       }
//     } catch (err) {
//       console.error('Generate reply error:', err);
//       setError(err.response?.data?.error || 'Failed to generate reply');
//       toast.error('Failed to generate reply');
//     } finally {
//       setGeneratingReply(false);
//     }
//   };

//   const handleSaveDraft = async () => {
//     if (!editedReply.trim()) {
//       toast.error('Reply cannot be empty');
//       return;
//     }

//     setSavingDraft(true);
//     setError('');

//     try {
//       const response = await api.post('/gmail/save-draft', {
//         email_id: emailId,
//         reply_text: editedReply
//       });

//       if (response.data.status === 'success') {
//         toast.success('Draft saved successfully!');
//         navigate('/drafts');
//       }
//     } catch (err) {
//       console.error('Save draft error:', err);
//       setError(err.response?.data?.detail || 'Failed to save draft');
//       toast.error('Failed to save draft');
//     } finally {
//       setSavingDraft(false);
//     }
//   };

//   const handleSendEmail = async () => {
//     if (!editedReply.trim()) {
//       toast.error('Reply cannot be empty');
//       return;
//     }

//     setSendingEmail(true);
//     setError('');

//     try {
//       const response = await api.post('/gmail/send', {
//         email_id: emailId,
//         reply_text: editedReply
//       });

//       if (response.data.status === 'success') {
//         toast.success('Email sent successfully!');
//         navigate('/inbox');
//       }
//     } catch (err) {
//       console.error('Send email error:', err);
//       setError(err.response?.data?.detail || 'Failed to send email');
//       toast.error('Failed to send email');
//     } finally {
//       setSendingEmail(false);
//     }
//   };

//   const handleToneChange = (setting, value) => {
//     setToneSettings(prev => ({
//       ...prev,
//       [setting]: value
//     }));
//     toast.info(`Tone changed to ${value}`);
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return '';
//     try {
//       return new Date(dateString).toLocaleString('en-US', {
//         weekday: 'short',
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//         hour: 'numeric',
//         minute: '2-digit'
//       });
//     } catch (error) {
//       return '';
//     }
//   };

//   const getSenderInitials = (fromString) => {
//     if (!fromString) return '?';
//     try {
//       const match = fromString.match(/([^<]+)</);
//       if (match) {
//         const name = match[1].trim();
//         const names = name.split(' ');
//         if (names.length >= 2) {
//           return (names[0].charAt(0) + names[1].charAt(0)).toUpperCase();
//         }
//         return name.charAt(0).toUpperCase();
//       }
//       return fromString.charAt(0).toUpperCase();
//     } catch (error) {
//       return '?';
//     }
//   };

//   const getSenderName = (fromString) => {
//     if (!fromString) return 'Unknown';
//     try {
//       const match = fromString.match(/([^<]+)</);
//       return match ? match[1].trim() : fromString;
//     } catch (error) {
//       return 'Unknown';
//     }
//   };

//   const getSenderEmail = (fromString) => {
//     if (!fromString) return 'unknown@example.com';
//     try {
//       const match = fromString.match(/<([^>]+)>/);
//       return match ? match[1] : fromString;
//     } catch (error) {
//       return 'unknown@example.com';
//     }
//   };

//   const isKnownSender = () => {
//     const email = getSenderEmail(email?.from || '');
//     return email.includes('@company.com') || email.includes('gmail.com');
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50">
//         <Navbar />
//         <div className="max-w-4xl mx-auto px-4 py-12">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
//             <p className="mt-4 text-gray-600">Loading email...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (error && !email) {
//     return (
//       <div className="min-h-screen bg-gray-50">
//         <Navbar />
//         <div className="max-w-4xl mx-auto px-4 py-12">
//           <div className="text-center">
//             <svg className="h-12 w-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//             </svg>
//             <p className="text-gray-600">{error}</p>
//             <button
//               onClick={() => navigate('/inbox')}
//               className="mt-4 text-blue-600 hover:text-blue-800"
//             >
//               Back to Inbox
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (!email) {
//     return (
//       <div className="min-h-screen bg-gray-50">
//         <Navbar />
//         <div className="max-w-4xl mx-auto px-4 py-12">
//           <div className="text-center">
//             <svg className="h-12 w-12 text-yellow-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.795-.833-2.565 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
//             </svg>
//             <p className="text-gray-600">Email not found or failed to load</p>
//             <button
//               onClick={() => navigate('/inbox')}
//               className="mt-4 text-blue-600 hover:text-blue-800"
//             >
//               Back to Inbox
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <Navbar />

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <button
//           onClick={() => navigate('/inbox')}
//           className="flex items-center text-gray-600 hover:text-gray-900 mb-6 group"
//         >
//           <svg className="w-5 h-5 mr-2 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
//           </svg>
//           Back to Inbox
//         </button>

//         <div className="mb-8">
//           <EmailCard 
//             email={email} 
//             onClick={() => {}} 
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';

// EmailCard Component with CSS classes
const EmailCard = ({ email = {}, onClick = () => {} }) => {
  if (!email || typeof email !== 'object' || Object.keys(email).length === 0) {
    return (
      <div className="email-card-skeleton">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="email-avatar-skeleton"></div>
          </div>
          <div className="flex-1 space-y-3">
            <div className="skeleton-line w-1/4"></div>
            <div className="skeleton-line w-1/2"></div>
            <div className="skeleton-line w-3/4"></div>
            <div className="skeleton-line w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    try {
      const date = new Date(parseInt(timestamp));
      if (isNaN(date.getTime())) return '';
      
      const now = new Date();
      const diff = now - date;
      
      if (diff < 60 * 60 * 1000) {
        const mins = Math.floor(diff / (60 * 1000));
        return mins < 1 ? 'Just now' : `${mins}m ago`;
      }
      if (diff < 24 * 60 * 60 * 1000) {
        const hours = Math.floor(diff / (60 * 60 * 1000));
        return `${hours}h ago`;
      }
      if (diff < 7 * 24 * 60 * 60 * 1000) {
        const days = Math.floor(diff / (24 * 60 * 60 * 1000));
        return `${days}d ago`;
      }
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (error) {
      return '';
    }
  };

  const extractEmail = (fromString) => {
    if (!fromString) return 'unknown@example.com';
    try {
      const match = fromString.match(/<([^>]+)>/);
      return match ? match[1] : fromString;
    } catch (error) {
      return fromString || 'unknown@example.com';
    }
  };

  const getName = (fromString) => {
    if (!fromString) return 'Unknown Sender';
    try {
      const match = fromString.match(/([^<]+)</);
      return match ? match[1].trim() : fromString.split('@')[0];
    } catch (error) {
      return 'Unknown Sender';
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    try {
      const words = name.split(' ');
      if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    } catch (error) {
      return 'U';
    }
  };

  const getAvatarColor = (email) => {
    const colors = [
      'from-blue-500 to-cyan-500',
      'from-purple-500 to-pink-500',
      'from-green-500 to-emerald-500',
      'from-orange-500 to-yellow-500',
      'from-red-500 to-rose-500',
      'from-indigo-500 to-purple-500'
    ];
    try {
      const charCode = email ? email.charCodeAt(0) : 0;
      return colors[charCode % colors.length];
    } catch (error) {
      return colors[0];
    }
  };

  const fromValue = email?.from || '';
  const senderName = getName(fromValue);
  const senderEmail = extractEmail(fromValue);
  const avatarColor = getAvatarColor(senderEmail);

  return (
    <div 
      className={`email-card-container ${email?.read ? 'read' : 'unread'}`}
      onClick={onClick}
    >
      <div className="email-card-hover-gradient"></div>

      <div className="email-card-content">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className={`email-avatar ${avatarColor} ${!email?.read ? 'pulse' : ''}`}>
              {getInitials(senderName)}
              {!email?.read && (
                <div className="email-unread-indicator"></div>
              )}
            </div>
          </div>

          <div className="email-card-details">
            <div className="email-header">
              <div className="email-sender-info">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`email-sender-name ${email?.read ? 'read' : 'unread'}`}>
                    {senderName}
                  </h3>
                  {!email?.read && (
                    <span className="email-new-badge">
                      NEW
                    </span>
                  )}
                </div>
                <p className="email-sender-email">
                  {senderEmail}
                </p>
              </div>
              
              <div className="email-header-meta">
                <span className="email-date">
                  {formatDate(email?.internalDate)}
                </span>
                {email?.has_attachment && (
                  <div className="email-attachment-icon">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
            
            <h4 className={`email-subject ${email?.read ? 'read' : 'unread'}`}>
              {email?.subject || 'No Subject'}
            </h4>
            
            <p className="email-preview">
              {email?.snippet || 'No preview available'}
            </p>
            
            <div className="email-footer">
              <div className="email-tags">
                {email?.category && email.category !== 'primary' && (
                  <span className="email-category-tag">
                    {email.category}
                  </span>
                )}
                {email?.labels && email.labels.length > 0 && (
                  <span className="email-label-tag">
                    {email.labels[0]}
                  </span>
                )}
              </div>
              
              <div className="email-actions">
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="email-action-button star"
                  title="Star"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </button>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="email-action-button archive"
                  title="Archive"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </button>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="email-action-button delete"
                  title="Delete"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!email?.read && (
        <div className="email-unread-indicator-bar"></div>
      )}
    </div>
  );
};

export default function EmailDetail() {
  const { emailId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('email');

  const [generatedReply, setGeneratedReply] = useState('');
  const [generatingReply, setGeneratingReply] = useState(false);
  const [editedReply, setEditedReply] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const [toneSettings, setToneSettings] = useState({
    preferred_tone: 'professional',
    communication_style: 'formal'
  });

  useEffect(() => {
    if (user) {
      setToneSettings({
        preferred_tone: user.preferred_tone || 'professional',
        communication_style: user.communication_style || 'formal'
      });
    }
  }, [user]);

  useEffect(() => {
    if (emailId) {
      fetchEmailDetail();
    }
  }, [emailId]);

  const fetchEmailDetail = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get(`/gmail/email/${emailId}`);
      if (response.data) {
        setEmail(response.data);
        
        if (!response.data.read) {
          await handleGenerateReply();
        }
      } else {
        throw new Error('No email data received');
      }
    } catch (err) {
      console.error('Fetch email error:', err);
      setError(err.response?.data?.detail || err.message || 'Failed to load email');
      toast.error('Failed to load email');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReply = async () => {
    if (!email) return;
    
    setGeneratingReply(true);
    setError('');

    try {
      const response = await api.post('/gmail/generate-reply', {
        email_id: emailId,
        email_content: email?.body,
        tone_settings: toneSettings
      });

      if (response.data.generated_reply) {
        const reply = response.data.generated_reply;
        setGeneratedReply(reply);
        setEditedReply(reply);
        toast.success('AI reply generated successfully!');
      } else {
        setError('Failed to generate reply');
        toast.error('Failed to generate reply');
      }
    } catch (err) {
      console.error('Generate reply error:', err);
      setError(err.response?.data?.error || 'Failed to generate reply');
      toast.error('Failed to generate reply');
    } finally {
      setGeneratingReply(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!editedReply.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    setSavingDraft(true);
    setError('');

    try {
      const response = await api.post('/gmail/save-draft', {
        email_id: emailId,
        reply_text: editedReply
      });

      if (response.data.status === 'success') {
        toast.success('Draft saved successfully!');
        navigate('/drafts');
      }
    } catch (err) {
      console.error('Save draft error:', err);
      setError(err.response?.data?.detail || 'Failed to save draft');
      toast.error('Failed to save draft');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSendEmail = async () => {
    if (!editedReply.trim()) {
      toast.error('Reply cannot be empty');
      return;
    }

    setSendingEmail(true);
    setError('');

    try {
      const response = await api.post('/gmail/send', {
        email_id: emailId,
        reply_text: editedReply
      });

      if (response.data.status === 'success') {
        toast.success('Email sent successfully!');
        navigate('/inbox');
      }
    } catch (err) {
      console.error('Send email error:', err);
      setError(err.response?.data?.detail || 'Failed to send email');
      toast.error('Failed to send email');
    } finally {
      setSendingEmail(false);
    }
  };

  const handleToneChange = (setting, value) => {
    setToneSettings(prev => ({
      ...prev,
      [setting]: value
    }));
    toast.info(`Tone changed to ${value}`);
  };

  const getSenderInitials = (fromString) => {
    if (!fromString) return '?';
    try {
      const match = fromString.match(/([^<]+)</);
      if (match) {
        const name = match[1].trim();
        const names = name.split(' ');
        if (names.length >= 2) {
          return (names[0].charAt(0) + names[1].charAt(0)).toUpperCase();
        }
        return name.charAt(0).toUpperCase();
      }
      return fromString.charAt(0).toUpperCase();
    } catch (error) {
      return '?';
    }
  };

  const getSenderName = (fromString) => {
    if (!fromString) return 'Unknown';
    try {
      const match = fromString.match(/([^<]+)</);
      return match ? match[1].trim() : fromString;
    } catch (error) {
      return 'Unknown';
    }
  };

  const getSenderEmail = (fromString) => {
    if (!fromString) return 'unknown@example.com';
    try {
      const match = fromString.match(/<([^>]+)>/);
      return match ? match[1] : fromString;
    } catch (error) {
      return 'unknown@example.com';
    }
  };

  if (loading) {
    return (
      <div className="email-detail-loading">
        <Navbar />
        <div className="email-loading-container">
          <div className="email-loading-spinner"></div>
          <p className="email-loading-text">Loading email...</p>
        </div>
      </div>
    );
  }

  if (error && !email) {
    return (
      <div className="email-detail-error">
        <Navbar />
        <div className="email-error-container">
          <svg className="email-error-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="email-error-message">{error}</p>
          <button
            onClick={() => navigate('/inbox')}
            className="email-back-button"
          >
            Back to Inbox
          </button>
        </div>
      </div>
    );
  }

  if (!email) {
    return (
      <div className="email-detail-not-found">
        <Navbar />
        <div className="email-not-found-container">
          <svg className="email-not-found-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.795-.833-2.565 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <p className="email-not-found-message">Email not found or failed to load</p>
          <button
            onClick={() => navigate('/inbox')}
            className="email-back-button"
          >
            Back to Inbox
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="email-detail-container">
      <Navbar />

      <div className="email-detail-content">
        <button
          onClick={() => navigate('/inbox')}
          className="email-detail-back-button"
        >
          <svg className="email-back-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Inbox
        </button>

        <div className="email-card-wrapper">
          <EmailCard 
            email={email} 
            onClick={() => {}} 
          />
        </div>
      </div>
    </div>
  );
}