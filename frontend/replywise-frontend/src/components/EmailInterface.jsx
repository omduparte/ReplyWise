// // src/components/EmailInterface.jsx
// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import api from '../services/api';

// const EmailInterface = () => {
//   const { user } = useAuth();
//   const navigate = useNavigate();
  
//   const [emails, setEmails] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedEmail, setSelectedEmail] = useState(null);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [activeSection, setActiveSection] = useState('inbox');
//   const [replyText, setReplyText] = useState('');
//   const [generatingReply, setGeneratingReply] = useState(false);
//   const [tone, setTone] = useState('formal');
//   const [length, setLength] = useState('brief');

//   // Mock email data for demonstration
//   const mockEmails = [
//     {
//       id: '1',
//       from: 'Unknown <noreply@security.com>',
//       subject: 'Important Update Regarding Your Account',
//       snippet: 'We need to verify your account information. Please click the link below to update your account.',
//       date: '2026-01-22T14:45:00',
//       unread: true,
//       category: 'unknown'
//     },
//     {
//       id: '2',
//       from: 'Unknown <support@subscription.com>',
//       subject: 'Your subscription is about to expire',
//       snippet: 'Your annual subscription will renew automatically on March 15, 2026. Please update your payment information.',
//       date: '2026-01-22T13:30:00',
//       unread: true,
//       category: 'unknown'
//     },
//     {
//       id: '3',
//       from: 'Swapnil Babhulkar <babhulkarswapnil17@gmail.com>',
//       subject: 'For leave request.',
//       snippet: 'Requesting leave from January 25-29, 2026 for personal reasons.',
//       date: '2026-01-22T12:31:00',
//       unread: false,
//       category: 'personal'
//     }
//   ];

//   useEffect(() => {
//     // Load emails
//     setTimeout(() => {
//       setEmails(mockEmails);
//       setLoading(false);
//     }, 500);
//   }, []);

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', { 
//       weekday: 'short', 
//       day: '2-digit', 
//       month: 'short', 
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit'
//     });
//   };

//   const getSenderInitials = (from) => {
//     const name = from.split('<')[0]?.trim() || 'U';
//     return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
//   };

//   const getSenderName = (from) => {
//     return from.split('<')[0]?.trim() || 'Unknown';
//   };

//   const handleEmailClick = (email) => {
//     setSelectedEmail(email);
//   };

//   const handleGenerateReply = async () => {
//     if (!selectedEmail) return;
    
//     setGeneratingReply(true);
//     try {
//       // Mock AI reply generation
//       const mockReplies = {
//         formal: `Dear ${getSenderName(selectedEmail.from)},\n\nThank you for your email regarding "${selectedEmail.subject}".\n\nI have received your request and will review it shortly. Please let me know if you need any additional information.\n\nBest regards,\n${user?.name || 'User'}`,
//         neutral: `Hello,\n\nThanks for reaching out about "${selectedEmail.subject}".\n\nI've noted your message and will get back to you soon.\n\nRegards,\n${user?.name || 'User'}`,
//         friendly: `Hi ${getSenderName(selectedEmail.from).split(' ')[0] || 'there'},\n\nThanks for your message about "${selectedEmail.subject}"!\n\nI'll look into this and get back to you as soon as possible.\n\nCheers,\n${user?.name || 'User'}`
//       };
      
//       setTimeout(() => {
//         setReplyText(mockReplies[tone] || mockReplies.formal);
//         setGeneratingReply(false);
//       }, 1500);
//     } catch (error) {
//       console.error('Error generating reply:', error);
//       setGeneratingReply(false);
//     }
//   };

//   const handleSendReply = () => {
//     if (!replyText.trim()) return;
    
//     // Send reply logic here
//     alert('Reply sent successfully!');
//     setReplyText('');
//   };

//   const handleSaveDraft = () => {
//     if (!replyText.trim()) return;
    
//     // Save draft logic here
//     alert('Draft saved successfully!');
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-16">
//         <div className="flex items-center justify-center h-64">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
//             <p className="mt-4 text-gray-600 font-medium">Loading emails...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-16">
//       <div className="flex h-[calc(100vh-4rem)]">
//         {/* Left Sidebar */}
//         <div className="w-64 bg-white border-r border-gray-200">
//           <div className="p-6">
//             <div className="flex items-center space-x-3 mb-8">
//               <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
//                 <span className="text-white font-bold text-lg">RW</span>
//               </div>
//               <h1 className="text-2xl font-bold text-gray-900">ReplyWise</h1>
//             </div>

//             <nav className="space-y-1">
//               <div className="mb-4">
//                 <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">MAILBOX</h3>
//                 <ul className="space-y-1">
//                   <li>
//                     <button
//                       onClick={() => setActiveSection('inbox')}
//                       className={`w-full flex items-center justify-between px-3 py-2 rounded-lg ${activeSection === 'inbox' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
//                     >
//                       <div className="flex items-center">
//                         <span className="mr-3">📥</span>
//                         <span>Inbox</span>
//                       </div>
//                       <span className="bg-blue-100 text-blue-600 text-xs font-medium px-2 py-1 rounded-full">
//                         50
//                       </span>
//                     </button>
//                   </li>
//                   <li>
//                     <button
//                       onClick={() => setActiveSection('starred')}
//                       className={`w-full flex items-center px-3 py-2 rounded-lg ${activeSection === 'starred' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
//                     >
//                       <span className="mr-3">⭐</span>
//                       <span>Starred</span>
//                     </button>
//                   </li>
//                   <li>
//                     <button
//                       onClick={() => setActiveSection('sent')}
//                       className={`w-full flex items-center px-3 py-2 rounded-lg ${activeSection === 'sent' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
//                     >
//                       <span className="mr-3">📤</span>
//                       <span>Sent</span>
//                     </button>
//                   </li>
//                   <li>
//                     <button
//                       onClick={() => setActiveSection('drafts')}
//                       className={`w-full flex items-center px-3 py-2 rounded-lg ${activeSection === 'drafts' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
//                     >
//                       <span className="mr-3">📝</span>
//                       <span>Drafts</span>
//                     </button>
//                   </li>
//                   <li>
//                     <button
//                       onClick={() => setActiveSection('trash')}
//                       className={`w-full flex items-center px-3 py-2 rounded-lg ${activeSection === 'trash' ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'}`}
//                     >
//                       <span className="mr-3">🗑️</span>
//                       <span>Trash</span>
//                     </button>
//                   </li>
//                 </ul>
//               </div>

//               <div>
//                 <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">SETTINGS</h3>
//                 <ul className="space-y-1">
//                   <li>
//                     <button
//                       onClick={() => navigate('/settings')}
//                       className="w-full flex items-center px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
//                     >
//                       <span className="mr-3">⚙️</span>
//                       <span>Settings</span>
//                     </button>
//                   </li>
//                 </ul>
//               </div>
//             </nav>
//           </div>
//         </div>

//         {/* Main Content - Email List */}
//         <div className="flex-1 border-r border-gray-200 bg-white overflow-y-auto">
//           <div className="p-6">
//             <div className="mb-6">
//               <div className="flex items-center justify-between mb-4">
//                 <h2 className="text-2xl font-bold text-gray-900">
//                   {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
//                   <span className="ml-3 text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
//                     {emails.length} emails
//                   </span>
//                 </h2>
//               </div>

//               <div className="relative">
//                 <input
//                   type="text"
//                   placeholder="Search emails..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="w-full px-4 py-3 pl-10 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
//                 />
//                 <div className="absolute left-3 top-3.5 text-gray-400">
//                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                   </svg>
//                 </div>
//               </div>
//             </div>

//             <div className="space-y-3">
//               {emails.map((email) => (
//                 <div
//                   key={email.id}
//                   onClick={() => handleEmailClick(email)}
//                   className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 ${selectedEmail?.id === email.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
//                 >
//                   <div className="flex items-start">
//                     <div className="mr-4">
//                       <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
//                         <span className="font-bold text-gray-700">
//                           {getSenderInitials(email.from)}
//                         </span>
//                       </div>
//                     </div>
                    
//                     <div className="flex-1 min-w-0">
//                       <div className="flex items-center justify-between mb-2">
//                         <div className="flex items-center space-x-2">
//                           <span className="font-semibold text-gray-900">
//                             {getSenderName(email.from)}
//                           </span>
//                           {email.unread && (
//                             <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
//                           )}
//                         </div>
//                         <span className="text-sm text-gray-500">
//                           {formatDate(email.date)}
//                         </span>
//                       </div>
                      
//                       <h3 className="font-medium text-gray-900 mb-1">
//                         {email.subject}
//                       </h3>
                      
//                       <p className="text-gray-600 text-sm truncate">
//                         {email.snippet}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Right Panel - Email Detail & Reply */}
//         <div className="w-2/5 bg-white overflow-y-auto">
//           {selectedEmail ? (
//             <div className="p-6">
//               <div className="mb-6">
//                 <div className="flex items-center justify-between mb-4">
//                   <h2 className="text-xl font-bold text-gray-900">Email Details</h2>
//                   <button
//                     onClick={() => setSelectedEmail(null)}
//                     className="text-gray-400 hover:text-gray-600"
//                   >
//                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                     </svg>
//                   </button>
//                 </div>

//                 <div className="space-y-4">
//                   <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
//                     <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
//                       <span className="font-bold text-blue-700 text-lg">
//                         {getSenderInitials(selectedEmail.from)}
//                       </span>
//                     </div>
//                     <div>
//                       <p className="font-semibold text-gray-900">{getSenderName(selectedEmail.from)}</p>
//                       <p className="text-sm text-gray-500">{selectedEmail.from}</p>
//                     </div>
//                   </div>

//                   <div className="p-4 bg-gray-50 rounded-lg">
//                     <div className="grid grid-cols-2 gap-4 mb-4">
//                       <div>
//                         <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
//                         <p className="font-medium text-gray-900">{formatDate(selectedEmail.date)}</p>
//                       </div>
//                       <div>
//                         <label className="block text-xs font-medium text-gray-500 mb-1">Subject</label>
//                         <p className="font-medium text-gray-900">{selectedEmail.subject}</p>
//                       </div>
//                     </div>
//                     <div>
//                       <label className="block text-xs font-medium text-gray-500 mb-2">Message</label>
//                       <div className="prose prose-sm max-w-none">
//                         <p className="text-gray-700 whitespace-pre-wrap">
//                           {selectedEmail.snippet}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* AI Reply Assistant */}
//               <div className="border-t border-gray-200 pt-6">
//                 <h3 className="text-lg font-bold text-gray-900 mb-4">Reply with AI Assistance</h3>
                
//                 <div className="mb-6">
//                   <div className="flex items-center justify-between mb-3">
//                     <label className="text-sm font-medium text-gray-700">Tone</label>
//                     <div className="flex space-x-2">
//                       {['Formal', 'Neutral', 'Friendly'].map((toneOption) => (
//                         <button
//                           key={toneOption}
//                           onClick={() => setTone(toneOption.toLowerCase())}
//                           className={`px-3 py-1.5 text-sm rounded-lg ${tone === toneOption.toLowerCase() ? 'bg-blue-100 text-blue-600 border border-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
//                         >
//                           {toneOption}
//                         </button>
//                       ))}
//                     </div>
//                   </div>

//                   <div className="flex items-center justify-between">
//                     <label className="text-sm font-medium text-gray-700">Length</label>
//                     <div className="flex space-x-2">
//                       {['Brief', 'Detailed'].map((lengthOption) => (
//                         <button
//                           key={lengthOption}
//                           onClick={() => setLength(lengthOption.toLowerCase())}
//                           className={`px-3 py-1.5 text-sm rounded-lg ${length === lengthOption.toLowerCase() ? 'bg-blue-100 text-blue-600 border border-blue-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
//                         >
//                           {lengthOption}
//                         </button>
//                       ))}
//                     </div>
//                   </div>
//                 </div>

//                 <div className="mb-4">
//                   <label className="block text-sm font-medium text-gray-700 mb-2">AI-generated reply</label>
//                   <textarea
//                     value={replyText}
//                     onChange={(e) => setReplyText(e.target.value)}
//                     placeholder="AI-generated reply will appear here. You can edit before sending."
//                     className="w-full h-48 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
//                   />
//                 </div>

//                 <div className="flex space-x-3">
//                   <button
//                     onClick={handleGenerateReply}
//                     disabled={generatingReply}
//                     className="flex-1 flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 transition-all"
//                   >
//                     {generatingReply ? (
//                       <>
//                         <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
//                         Generating...
//                       </>
//                     ) : (
//                       'Generate AI Reply'
//                     )}
//                   </button>
                  
//                   <button
//                     onClick={handleSendReply}
//                     disabled={!replyText.trim()}
//                     className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-green-700 disabled:opacity-50 transition-all"
//                   >
//                     Send Reply
//                   </button>
                  
//                   <button
//                     onClick={handleSaveDraft}
//                     disabled={!replyText.trim()}
//                     className="px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-all"
//                   >
//                     Save Draft
//                   </button>
//                 </div>

//                 <p className="text-xs text-gray-500 mt-3 flex items-center">
//                   <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                   </svg>
//                   The AI will generate a reply based on your selected tone and length preferences.
//                 </p>
//               </div>
//             </div>
//           ) : (
//             <div className="flex items-center justify-center h-full p-6">
//               <div className="text-center">
//                 <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
//                   <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                   </svg>
//                 </div>
//                 <h3 className="text-lg font-medium text-gray-900 mb-2">Select an email</h3>
//                 <p className="text-gray-500">Choose an email from the list to view details and reply.</p>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EmailInterface;





// src/components/EmailInterface.jsx (Clean Version)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import EmailCard from './EmailCard';
import "../styles/email.css";

const EmailInterface = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('inbox');
  const [replyText, setReplyText] = useState('');
  const [generatingReply, setGeneratingReply] = useState(false);
  const [tone, setTone] = useState('formal');
  const [length, setLength] = useState('brief');

  const mockEmails = [
    {
      id: '1',
      from: 'Unknown <noreply@security.com>',
      subject: 'Important Update Regarding Your Account',
      snippet: 'We need to verify your account information. Please click the link below to update your account.',
      date: '2026-01-22T14:45:00',
      internalDate: '1705934700000',
      unread: true,
      read: false,
      category: 'unknown'
    },
    {
      id: '2',
      from: 'Unknown <support@subscription.com>',
      subject: 'Your subscription is about to expire',
      snippet: 'Your annual subscription will renew automatically on March 15, 2026. Please update your payment information.',
      date: '2026-01-22T13:30:00',
      internalDate: '1705930200000',
      unread: true,
      read: false,
      category: 'unknown'
    },
    {
      id: '3',
      from: 'Swapnil Babhulkar <babhulkarswapnil17@gmail.com>',
      subject: 'For leave request.',
      snippet: 'Requesting leave from January 25-29, 2026 for personal reasons.',
      date: '2026-01-22T12:31:00',
      internalDate: '1705926660000',
      unread: false,
      read: true,
      category: 'personal'
    }
  ];

  useEffect(() => {
    setTimeout(() => {
      setEmails(mockEmails);
      setLoading(false);
    }, 500);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSenderInitials = (from) => {
    const name = from.split('<')[0]?.trim() || 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const getSenderName = (from) => {
    return from.split('<')[0]?.trim() || 'Unknown';
  };

  const handleEmailClick = (email) => {
    setSelectedEmail(email);
  };

  const handleGenerateReply = async () => {
    if (!selectedEmail) return;
    
    setGeneratingReply(true);
    try {
      const mockReplies = {
        formal: `Dear ${getSenderName(selectedEmail.from)},\n\nThank you for your email regarding "${selectedEmail.subject}".\n\nI have received your request and will review it shortly. Please let me know if you need any additional information.\n\nBest regards,\n${user?.name || 'User'}`,
        neutral: `Hello,\n\nThanks for reaching out about "${selectedEmail.subject}".\n\nI've noted your message and will get back to you soon.\n\nRegards,\n${user?.name || 'User'}`,
        friendly: `Hi ${getSenderName(selectedEmail.from).split(' ')[0] || 'there'},\n\nThanks for your message about "${selectedEmail.subject}"!\n\nI'll look into this and get back to you as soon as possible.\n\nCheers,\n${user?.name || 'User'}`
      };
      
      setTimeout(() => {
        setReplyText(mockReplies[tone] || mockReplies.formal);
        setGeneratingReply(false);
      }, 1500);
    } catch (error) {
      console.error('Error generating reply:', error);
      setGeneratingReply(false);
    }
  };

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    alert('Reply sent successfully!');
    setReplyText('');
  };

  const handleSaveDraft = () => {
    if (!replyText.trim()) return;
    alert('Draft saved successfully!');
  };

  if (loading) {
    return (
      <div className="email-interface-container">
        <div className="email-loading">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading emails...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="email-interface-container">
      <div className="email-interface-wrapper">
        {/* Left Sidebar */}
        <div className="email-sidebar">
          <div className="sidebar-content">
            <div className="sidebar-brand">
              <div className="brand-icon">RW</div>
              <div className="brand-name">ReplyWise</div>
            </div>

            <div className="sidebar-section">
              <div className="section-title">MAILBOX</div>
              <ul className="sidebar-nav">
                {['inbox', 'starred', 'sent', 'drafts', 'trash'].map((section) => (
                  <li key={section} className="sidebar-item">
                    <button
                      onClick={() => setActiveSection(section)}
                      className={`sidebar-button ${activeSection === section ? 'active' : ''}`}
                    >
                      <div>
                        <span className="button-icon">
                          {section === 'inbox' && '📥'}
                          {section === 'starred' && '⭐'}
                          {section === 'sent' && '📤'}
                          {section === 'drafts' && '📝'}
                          {section === 'trash' && '🗑️'}
                        </span>
                        <span>{section.charAt(0).toUpperCase() + section.slice(1)}</span>
                      </div>
                      {section === 'inbox' && (
                        <span className="unread-count">50</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sidebar-section">
              <div className="section-title">SETTINGS</div>
              <ul className="sidebar-nav">
                <li className="sidebar-item">
                  <button
                    onClick={() => navigate('/settings')}
                    className="sidebar-button"
                  >
                    <span className="button-icon">⚙️</span>
                    <span>Settings</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Main Content - Email List */}
        <div className="email-list">
          <div className="list-content">
            <div className="list-header">
              <div className="list-title">
                {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
                <span className="email-count">{emails.length} emails</span>
              </div>

              <div className="search-container">
                <input
                  type="text"
                  placeholder="Search emails..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                <div className="search-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="email-cards-container">
              {emails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => handleEmailClick(email)}
                  className={selectedEmail?.id === email.id ? 'selected' : ''}
                >
                  <EmailCard email={email} onClick={() => handleEmailClick(email)} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Email Detail & Reply */}
        <div className="email-detail-panel">
          {selectedEmail ? (
            <div className="detail-content">
              <div className="detail-header">
                <h2 className="detail-title">Email Details</h2>
                <button
                  onClick={() => setSelectedEmail(null)}
                  className="close-button"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="email-info">
                <div className="info-avatar">
                  {getSenderInitials(selectedEmail.from)}
                </div>
                <div className="info-details">
                  <p className="info-name">{getSenderName(selectedEmail.from)}</p>
                  <p className="info-email">{selectedEmail.from}</p>
                </div>
              </div>

              <div className="email-meta">
                <div className="meta-grid">
                  <div className="meta-item">
                    <div className="meta-label">Date</div>
                    <div className="meta-value">{formatDate(selectedEmail.date)}</div>
                  </div>
                  <div className="meta-item">
                    <div className="meta-label">Subject</div>
                    <div className="meta-value">{selectedEmail.subject}</div>
                  </div>
                </div>
                <div className="meta-item">
                  <div className="meta-label">Message</div>
                  <div className="body-text">{selectedEmail.snippet}</div>
                </div>
              </div>

              {/* AI Reply Assistant */}
              <div className="ai-assistant">
                <h3 className="assistant-title">Reply with AI Assistance</h3>
                
                <div className="tone-selector">
                  <div className="tone-label">Tone</div>
                  <div className="tone-buttons">
                    {['Formal', 'Neutral', 'Friendly'].map((toneOption) => (
                      <button
                        key={toneOption}
                        onClick={() => setTone(toneOption.toLowerCase())}
                        className={`tone-button ${tone === toneOption.toLowerCase() ? 'active' : ''}`}
                      >
                        {toneOption}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="length-selector">
                  <div className="length-label">Length</div>
                  <div className="length-buttons">
                    {['Brief', 'Detailed'].map((lengthOption) => (
                      <button
                        key={lengthOption}
                        onClick={() => setLength(lengthOption.toLowerCase())}
                        className={`length-button ${length === lengthOption.toLowerCase() ? 'active' : ''}`}
                      >
                        {lengthOption}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="AI-generated reply will appear here. You can edit before sending."
                  className="reply-editor"
                />

                <div className="action-buttons">
                  <button
                    onClick={handleGenerateReply}
                    disabled={generatingReply}
                    className="action-button generate-button"
                  >
                    {generatingReply ? (
                      <>
                        <div className="spinner"></div>
                        Generating...
                      </>
                    ) : (
                      'Generate AI Reply'
                    )}
                  </button>
                  
                  <button
                    onClick={handleSendReply}
                    disabled={!replyText.trim()}
                    className="action-button send-button"
                  >
                    Send Reply
                  </button>
                  
                  <button
                    onClick={handleSaveDraft}
                    disabled={!replyText.trim()}
                    className="action-button draft-button"
                  >
                    Save Draft
                  </button>
                </div>

                <p className="assistant-info">
                  <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  The AI will generate a reply based on your selected tone and length preferences.
                </p>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="empty-title">Select an email</h3>
              <p className="empty-text">Choose an email from the list to view details and reply.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailInterface;