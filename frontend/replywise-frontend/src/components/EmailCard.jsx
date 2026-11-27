// // Enhanced EmailCard Component with Distinctive Design
// import React from 'react';

// const EmailCard = ({ email, onClick }) => {
//   // LAYER 1: Parameter destructuring with default
//   const safeEmail = email || {};
//   const safeOnClick = onClick || (() => {});
  
//   // LAYER 2: Early return if email is empty/null/undefined
//   if (!safeEmail || typeof safeEmail !== 'object' || Object.keys(safeEmail).length === 0) {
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
//     const date = new Date(parseInt(timestamp));
//     const now = new Date();
//     const diff = now - date;
    
//     // Less than 1 hour
//     if (diff < 60 * 60 * 1000) {
//       const mins = Math.floor(diff / (60 * 1000));
//       return mins < 1 ? 'Just now' : `${mins}m ago`;
//     }
//     // Less than 24 hours
//     if (diff < 24 * 60 * 60 * 1000) {
//       const hours = Math.floor(diff / (60 * 60 * 1000));
//       return `${hours}h ago`;
//     }
//     // Less than 7 days
//     if (diff < 7 * 24 * 60 * 60 * 1000) {
//       const days = Math.floor(diff / (24 * 60 * 60 * 1000));
//       return `${days}d ago`;
//     }
//     // Older
//     return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
//   };

//   const extractEmail = (fromString) => {
//     if (!fromString) return 'unknown@example.com';
//     const match = fromString.match(/<([^>]+)>/);
//     return match ? match[1] : fromString;
//   };

//   const getName = (fromString) => {
//     if (!fromString) return 'Unknown Sender';
//     const match = fromString.match(/([^<]+)</);
//     return match ? match[1].trim() : fromString.split('@')[0];
//   };

//   const getInitials = (name) => {
//     if (!name) return 'U';
//     const words = name.split(' ');
//     if (words.length >= 2) {
//       return (words[0][0] + words[1][0]).toUpperCase();
//     }
//     return name.substring(0, 2).toUpperCase();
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
//     const charCode = email ? email.charCodeAt(0) : 0;
//     return colors[charCode % colors.length];
//   };

//   // LAYER 3: Safe variable assignment with defaults
//   const fromValue = safeEmail.from || '';
//   const senderName = getName(fromValue);
//   const senderEmail = extractEmail(fromValue);
//   const avatarColor = getAvatarColor(senderEmail);

//   return (
//     <div 
//       className={`group relative overflow-hidden bg-white rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
//         safeEmail.read 
//           ? 'border-slate-200 hover:border-slate-300 hover:shadow-lg' 
//           : 'border-blue-300 bg-gradient-to-r from-blue-50/50 to-transparent hover:border-blue-400 hover:shadow-xl shadow-md'
//       }`}
//       onClick={safeOnClick}
//     >
//       {/* Google Fonts */}
//       <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600&display=swap" rel="stylesheet" />
      
//       {/* Hover gradient effect */}
//       <div className="absolute inset-0 bg-gradient-to-r from-blue-50/0 via-purple-50/0 to-pink-50/0 group-hover:from-blue-50/30 group-hover:via-purple-50/30 group-hover:to-pink-50/30 transition-all duration-300"></div>

//       <div className="relative p-5">
//         <div className="flex items-start gap-4">
//           {/* Avatar */}
//           <div className="flex-shrink-0">
//             <div className={`relative w-14 h-14 bg-gradient-to-br ${avatarColor} rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform duration-300 ${
//               !safeEmail.read ? 'animate-pulse' : ''
//             }`}>
//               {getInitials(senderName)}
//               {!safeEmail.read && (
//                 <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-white animate-bounce"></div>
//               )}
//             </div>
//           </div>

//           {/* Content */}
//           <div className="flex-1 min-w-0">
//             {/* Header */}
//             <div className="flex items-start justify-between mb-2">
//               <div className="flex-1 min-w-0">
//                 <div className="flex items-center gap-2 mb-1">
//                   <h3 
//                     className={`font-bold truncate transition-colors ${
//                       safeEmail.read 
//                         ? 'text-slate-700 group-hover:text-slate-900' 
//                         : 'text-slate-900 group-hover:text-blue-600'
//                     }`}
//                     style={{ fontFamily: "'Outfit', sans-serif" }}
//                   >
//                     {senderName}
//                   </h3>
//                   {!safeEmail.read && (
//                     <span className="flex-shrink-0 px-2 py-0.5 bg-blue-500 text-white text-xs font-bold rounded-full">
//                       NEW
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-sm text-slate-500 truncate" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
//                   {senderEmail}
//                 </p>
//               </div>
              
//               <div className="flex flex-col items-end ml-4 gap-2">
//                 <span className="text-sm font-semibold text-slate-500 whitespace-nowrap">
//                   {formatDate(safeEmail.internalDate)}
//                 </span>
//                 {safeEmail.has_attachment && (
//                   <div className="flex items-center gap-1 text-slate-400">
//                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
//                     </svg>
//                   </div>
//                 )}
//               </div>
//             </div>
            
//             {/* Subject */}
//             <h4 
//               className={`text-base mb-2 truncate ${
//                 safeEmail.read ? 'font-medium text-slate-700' : 'font-bold text-slate-900'
//               }`}
//               style={{ fontFamily: "'Outfit', sans-serif" }}
//             >
//               {safeEmail.subject || 'No Subject'}
//             </h4>
            
//             {/* Preview */}
//             <p 
//               className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-3"
//               style={{ fontFamily: "'Space Grotesk', sans-serif" }}
//             >
//               {safeEmail.snippet || 'No preview available'}
//             </p>
            
//             {/* Footer with tags and actions */}
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-2 flex-wrap">
//                 {safeEmail.category && safeEmail.category !== 'primary' && (
//                   <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full">
//                     {safeEmail.category}
//                   </span>
//                 )}
//                 {safeEmail.labels && safeEmail.labels.length > 0 && (
//                   <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
//                     {safeEmail.labels[0]}
//                   </span>
//                 )}
//               </div>
              
//               {/* Quick Actions - appear on hover */}
//               <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     // Handle star action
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
//                     // Handle archive action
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
//                     // Handle delete action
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

//       {/* Unread indicator bar */}
//       {!safeEmail.read && (
//         <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
//       )}
//     </div>
//   );
// };

// export default EmailCard;





// src/components/EmailCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const EmailCard = ({ email, onAction }) => {
  const navigate = useNavigate();

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const handleClick = () => navigate(`/email/${email.id}`);

  const handleAction = (e, action) => {
    e.stopPropagation();
    onAction?.(email.id, action);
  };

  return (
    <div 
      onClick={handleClick}
      className="group relative bg-white rounded-xl border-2 border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden"
    >
      {/* Unread Indicator */}
      {email.unread && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-500"></div>
      )}

      <div className="p-5">
        <div className="flex items-start space-x-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className={`
              w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg
              ${email.unread 
                ? 'bg-gradient-to-br from-blue-500 to-purple-500 animate-pulse' 
                : 'bg-gradient-to-br from-gray-400 to-gray-500'
              }
            `}>
              {getInitials(email.from)}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className={`font-semibold truncate ${email.unread ? 'text-gray-900' : 'text-gray-700'}`}>
                {email.from || 'Unknown Sender'}
              </h3>
              <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                {formatDate(email.date)}
              </span>
            </div>

            <h4 className={`text-sm mb-2 truncate ${email.unread ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
              {email.subject || 'No Subject'}
            </h4>

            <p className="text-sm text-gray-500 line-clamp-2">
              {email.snippet || 'No preview available'}
            </p>

            {/* Labels */}
            {email.labels?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {email.labels.slice(0, 3).map((label, i) => (
                  <span 
                    key={i}
                    className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full"
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex-shrink-0 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {onAction && (
              <>
                <button
                  onClick={(e) => handleAction(e, 'reply')}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Reply"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                </button>
                <button
                  onClick={(e) => handleAction(e, 'archive')}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Archive"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>

        {/* AI Badge */}
        {email.aiSuggested && (
          <div className="absolute top-2 right-2">
            <span className="px-2 py-1 bg-purple-100 text-purple-600 text-xs font-semibold rounded-full flex items-center">
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              AI Ready
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailCard;