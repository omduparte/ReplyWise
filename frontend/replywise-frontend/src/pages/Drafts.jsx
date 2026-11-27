// // src/pages/Drafts.jsx - MODERN UI ENHANCED
// import React, { useEffect, useState } from 'react';
// import { useNavigate, Link } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import api from '../services/api';
// import { toast } from 'react-hot-toast';

// const Drafts = () => {
//   const { user, checkGmailStatus } = useAuth();
//   const navigate = useNavigate();
  
//   const [drafts, setDrafts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [gmailStatus, setGmailStatus] = useState({ connected: false });
//   const [selectedDrafts, setSelectedDrafts] = useState(new Set());
//   const [searchQuery, setSearchQuery] = useState('');
//   const [sortBy, setSortBy] = useState('newest');

//   useEffect(() => {
//     fetchDrafts();
//   }, []);

//   const fetchDrafts = async () => {
//     setLoading(true);
//     try {
//       const status = await checkGmailStatus();
//       setGmailStatus(status);

//       if (!status.connected) {
//         setLoading(false);
//         return;
//       }

//       const response = await api.get('/email/gmail/drafts');
//       const draftsData = response.data.drafts || [];
      
//       // Sort drafts
//       const sortedDrafts = sortDrafts(draftsData, sortBy);
//       setDrafts(sortedDrafts);

//     } catch (error) {
//       console.error('Error fetching drafts:', error);
//       toast.error('Failed to load drafts');
//       setDrafts([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const sortDrafts = (draftsList, sortMethod) => {
//     const sorted = [...draftsList];
//     switch (sortMethod) {
//       case 'newest':
//         return sorted.sort((a, b) => new Date(b.message?.date || b.created_at) - new Date(a.message?.date || a.created_at));
//       case 'oldest':
//         return sorted.sort((a, b) => new Date(a.message?.date || a.created_at) - new Date(b.message?.date || b.created_at));
//       case 'subject':
//         return sorted.sort((a, b) => (a.message?.subject || '').localeCompare(b.message?.subject || ''));
//       default:
//         return sorted;
//     }
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return 'Unknown date';
//     try {
//       const date = new Date(dateString);
//       const now = new Date();
//       const diffMs = now - date;
//       const diffDays = Math.floor(diffMs / 86400000);
      
//       if (diffDays === 0) {
//         return 'Today';
//       } else if (diffDays === 1) {
//         return 'Yesterday';
//       } else if (diffDays < 7) {
//         return `${diffDays} days ago`;
//       } else {
//         return date.toLocaleDateString('en-GB', {
//           day: 'numeric',
//           month: 'short',
//           year: diffDays > 365 ? 'numeric' : undefined
//         });
//       }
//     } catch {
//       return dateString;
//     }
//   };

//   const formatTime = (dateString) => {
//     if (!dateString) return '';
//     try {
//       const date = new Date(dateString);
//       return date.toLocaleTimeString('en-US', {
//         hour: '2-digit',
//         minute: '2-digit'
//       });
//     } catch {
//       return '';
//     }
//   };

//   const handleSendDraft = async (draftId) => {
//     try {
//       await api.post(`/email/gmail/drafts/${draftId}/send`);
//       toast.success('📤 Draft sent successfully!');
//       fetchDrafts(); // Refresh
//     } catch (error) {
//       console.error('Error sending draft:', error);
//       toast.error('Failed to send draft');
//     }
//   };

//   const handleEditDraft = (draftId) => {
//     navigate(`/drafts/edit/${draftId}`);
//   };

//   const handleDeleteDraft = async (draftId) => {
//     if (window.confirm('Are you sure you want to delete this draft?')) {
//       try {
//         await api.delete(`/email/gmail/drafts/${draftId}`);
//         toast.success('🗑️ Draft deleted successfully!');
//         fetchDrafts(); // Refresh
//       } catch (error) {
//         console.error('Error deleting draft:', error);
//         toast.error('Failed to delete draft');
//       }
//     }
//   };

//   const handleSelectDraft = (draftId, event) => {
//     event.stopPropagation();
//     const newSelected = new Set(selectedDrafts);
//     if (newSelected.has(draftId)) {
//       newSelected.delete(draftId);
//     } else {
//       newSelected.add(draftId);
//     }
//     setSelectedDrafts(newSelected);
//   };

//   const handleSelectAll = () => {
//     if (selectedDrafts.size === drafts.length && drafts.length > 0) {
//       setSelectedDrafts(new Set());
//     } else {
//       setSelectedDrafts(new Set(drafts.map(draft => draft.id)));
//     }
//   };

//   const handleBulkDelete = async () => {
//     if (selectedDrafts.size === 0) return;
//     if (!window.confirm(`Delete ${selectedDrafts.size} draft${selectedDrafts.size > 1 ? 's' : ''}?`)) {
//       return;
//     }
//     try {
//       await Promise.all(
//         Array.from(selectedDrafts).map(id => 
//           api.delete(`/email/gmail/drafts/${id}`)
//         )
//       );
//       toast.success(`🗑️ ${selectedDrafts.size} drafts deleted successfully!`);
//       fetchDrafts();
//       setSelectedDrafts(new Set());
//     } catch (error) {
//       console.error('Error deleting drafts:', error);
//       toast.error('Failed to delete drafts');
//     }
//   };

//   const handleCreateNew = () => {
//     navigate('/drafts/new');
//   };

//   const handleSortChange = (method) => {
//     setSortBy(method);
//     const sorted = sortDrafts(drafts, method);
//     setDrafts(sorted);
//   };

//   const filteredDrafts = drafts.filter(draft => {
//     if (!searchQuery) return true;
//     const searchLower = searchQuery.toLowerCase();
//     const subject = (draft.message?.subject || '').toLowerCase();
//     const to = (draft.message?.to || '').toLowerCase();
//     const snippet = (draft.message?.snippet || '').toLowerCase();
    
//     return subject.includes(searchLower) || 
//            to.includes(searchLower) || 
//            snippet.includes(searchLower);
//   });

//   if (!user) {
//     navigate('/login');
//     return null;
//   }

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-16">
//       <div className="container mx-auto px-4 py-8">
//         {/* Header */}
//         <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
//           <div>
//             <h1 className="text-3xl md:text-4xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
//               Drafts
//               <span className="ml-3 text-sm bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 rounded-full">
//                 {drafts.length} saved
//               </span>
//             </h1>
//             <p className="text-gray-600 mt-2">
//               Your saved AI-generated email replies
//             </p>
//           </div>
          
//           <div className="flex items-center gap-3">
//             <button
//               onClick={handleCreateNew}
//               className="btn btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
//             >
//               <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
//               </svg>
//               New Draft
//             </button>
//             <button
//               onClick={fetchDrafts}
//               disabled={loading}
//               className="flex items-center space-x-2 bg-white hover:bg-gray-50 px-4 py-2 rounded-xl shadow-sm transition-all hover:shadow"
//             >
//               <svg className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
//               </svg>
//               <span className="text-sm font-medium text-gray-700">
//                 {loading ? 'Refreshing...' : 'Refresh'}
//               </span>
//             </button>
//           </div>
//         </div>

//         {!gmailStatus.connected ? (
//           <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-12 text-center border border-gray-200/50">
//             <div className="w-32 h-32 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center mx-auto mb-8">
//               <svg className="w-16 h-16 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//               </svg>
//             </div>
//             <h2 className="text-2xl font-bold text-gray-900 mb-3">Connect Gmail to View Drafts</h2>
//             <p className="text-gray-600 mb-8 max-w-md mx-auto">
//               Connect your Gmail account to view and manage your email drafts.
//             </p>
//             <button
//               onClick={() => navigate('/connect-gmail')}
//               className="btn btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
//             >
//               Connect Gmail Now
//             </button>
//           </div>
//         ) : (
//           <>
//             {/* Search and Filter Bar */}
//             <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl border border-gray-200/50 p-6 mb-8">
//               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//                 <div className="flex-1">
//                   <div className="relative">
//                     <input
//                       type="text"
//                       placeholder="Search drafts by subject, recipient, or content..."
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       className="w-full px-4 py-3 pl-12 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
//                     />
//                     <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
//                       <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                       </svg>
//                     </div>
//                     {searchQuery && (
//                       <button
//                         onClick={() => setSearchQuery('')}
//                         className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                       >
//                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                         </svg>
//                       </button>
//                     )}
//                   </div>
//                 </div>
                
//                 <div className="flex items-center gap-4">
//                   <div className="relative">
//                     <select
//                       value={sortBy}
//                       onChange={(e) => handleSortChange(e.target.value)}
//                       className="px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none appearance-none bg-white pr-10"
//                     >
//                       <option value="newest">Newest First</option>
//                       <option value="oldest">Oldest First</option>
//                       <option value="subject">A to Z</option>
//                     </select>
//                     <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
//                       <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Toolbar */}
//             {drafts.length > 0 && (
//               <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl border border-gray-200/50 p-6 mb-8">
//                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//                   <div className="flex items-center gap-4">
//                     <div className="flex items-center">
//                       <input
//                         type="checkbox"
//                         checked={selectedDrafts.size === drafts.length}
//                         onChange={handleSelectAll}
//                         className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
//                       />
//                       <span className="ml-3 text-sm font-medium text-gray-700">
//                         {selectedDrafts.size > 0 
//                           ? `${selectedDrafts.size} selected` 
//                           : 'Select all'}
//                       </span>
//                     </div>
                    
//                     {selectedDrafts.size > 0 && (
//                       <button
//                         onClick={handleBulkDelete}
//                         className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
//                       >
//                         <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                         </svg>
//                         Delete Selected
//                       </button>
//                     )}
//                   </div>
                  
//                   <div className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
//                     {filteredDrafts.length} of {drafts.length} drafts
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Drafts List */}
//             {loading ? (
//               <div className="flex items-center justify-center h-96">
//                 <div className="text-center">
//                   <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto"></div>
//                   <p className="mt-4 text-gray-600 font-medium">Loading your drafts...</p>
//                   <p className="text-sm text-gray-500 mt-1">Fetching from Gmail</p>
//                 </div>
//               </div>
//             ) : filteredDrafts.length > 0 ? (
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {filteredDrafts.map((draft) => {
//                   const message = draft.message || {};
//                   const subject = message.subject || 'Untitled Draft';
//                   const snippet = message.snippet || 'No preview available';
//                   const to = message.to || 'Recipient not specified';
//                   const date = message.date || draft.created_at;
                  
//                   return (
//                     <div
//                       key={draft.id}
//                       className="group bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
//                     >
//                       <div className="p-6">
//                         {/* Draft Header */}
//                         <div className="flex items-start justify-between mb-4">
//                           <div className="flex items-center">
//                             <input
//                               type="checkbox"
//                               checked={selectedDrafts.has(draft.id)}
//                               onChange={(e) => handleSelectDraft(draft.id, e)}
//                               className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
//                             />
//                           </div>
//                           <div className="text-right">
//                             <div className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
//                               {formatDate(date)}
//                             </div>
//                             <div className="text-xs text-gray-400 mt-1">
//                               {formatTime(date)}
//                             </div>
//                           </div>
//                         </div>
                        
//                         {/* Draft Content */}
//                         <div className="mb-6">
//                           <h3 className="font-bold text-gray-900 text-lg mb-3 line-clamp-2 group-hover:text-blue-700 transition-colors">
//                             {subject}
//                           </h3>
                          
//                           <div className="mb-4">
//                             <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
//                               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
//                               </svg>
//                               To:
//                             </p>
//                             <p className="font-medium text-gray-700 text-sm truncate pl-6">
//                               {to}
//                             </p>
//                           </div>
                          
//                           <div className="mb-6">
//                             <p className="text-sm text-gray-500 mb-1">Preview:</p>
//                             <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
//                               <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
//                                 {snippet}
//                               </p>
//                             </div>
//                           </div>
                          
//                           {/* Word Count */}
//                           <div className="flex items-center justify-between text-xs text-gray-500 mb-6">
//                             <span>{snippet.split(/\s+/).length} words</span>
//                             <span>{snippet.length} characters</span>
//                           </div>
                          
//                           {/* Action Buttons */}
//                           <div className="grid grid-cols-3 gap-2">
//                             <button
//                               onClick={() => handleEditDraft(draft.id)}
//                               className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-blue-700 transition-all duration-200 group/edit"
//                             >
//                               <svg className="w-5 h-5 mb-1 group-hover/edit:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                               </svg>
//                               <span className="text-xs font-medium">Edit</span>
//                             </button>
                            
//                             <button
//                               onClick={() => handleSendDraft(draft.id)}
//                               className="flex flex-col items-center justify-center p-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white transition-all duration-200 group/send"
//                             >
//                               <svg className="w-5 h-5 mb-1 group-hover/send:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
//                               </svg>
//                               <span className="text-xs font-medium">Send</span>
//                             </button>
                            
//                             <button
//                               onClick={() => handleDeleteDraft(draft.id)}
//                               className="flex flex-col items-center justify-center p-3 rounded-xl border border-red-200 hover:border-red-400 hover:bg-red-50 text-red-700 transition-all duration-200 group/delete"
//                             >
//                               <svg className="w-5 h-5 mb-1 group-hover/delete:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
//                               </svg>
//                               <span className="text-xs font-medium">Delete</span>
//                             </button>
//                           </div>
//                         </div>
//                       </div>
                      
//                       {/* Draft Footer */}
//                       <div className="border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-3">
//                         <div className="flex items-center justify-between text-xs text-gray-500">
//                           <span className="flex items-center gap-1">
//                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                             </svg>
//                             Last edited {formatDate(date)}
//                           </span>
//                           <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
//                             Draft
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             ) : (
//               <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-12 text-center border border-gray-200/50">
//                 <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-8">
//                   <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                   </svg>
//                 </div>
//                 {searchQuery ? (
//                   <>
//                     <h3 className="text-2xl font-bold text-gray-900 mb-3">No matching drafts</h3>
//                     <p className="text-gray-600 mb-8 max-w-md mx-auto">
//                       No drafts found matching "<span className="font-semibold">{searchQuery}</span>"
//                     </p>
//                     <button
//                       onClick={() => setSearchQuery('')}
//                       className="px-6 py-3 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-medium rounded-xl transition-all duration-200 border border-blue-200"
//                     >
//                       Clear search
//                     </button>
//                   </>
//                 ) : (
//                   <>
//                     <h3 className="text-2xl font-bold text-gray-900 mb-3">No drafts yet</h3>
//                     <p className="text-gray-600 mb-8 max-w-md mx-auto">
//                       Create your first draft by replying to an email or starting a new one.
//                     </p>
//                     <div className="flex flex-col sm:flex-row justify-center gap-4">
//                       <button
//                         onClick={handleCreateNew}
//                         className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
//                       >
//                         Create New Draft
//                       </button>
//                       <button
//                         onClick={() => navigate('/inbox')}
//                         className="px-6 py-3 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-medium rounded-xl transition-all duration-200 border border-blue-200"
//                       >
//                         Go to Inbox
//                       </button>
//                     </div>
//                   </>
//                 )}
//               </div>
//             )}

//             {/* Quick Stats */}
//             {drafts.length > 0 && (
//               <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50">
//                   <div className="flex items-center justify-between">
//                     <div>
//                       <p className="text-gray-500 text-sm font-medium">Total Drafts</p>
//                       <p className="text-3xl font-bold text-gray-900 mt-2">{drafts.length}</p>
//                     </div>
//                     <div className="w-12 h-12 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl flex items-center justify-center">
//                       <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50">
//                   <div className="flex items-center justify-between">
//                     <div>
//                       <p className="text-gray-500 text-sm font-medium">Recent Drafts</p>
//                       <p className="text-3xl font-bold text-gray-900 mt-2">
//                         {drafts.filter(d => {
//                           const date = new Date(d.message?.date || d.created_at);
//                           const now = new Date();
//                           const diffDays = Math.floor((now - date) / 86400000);
//                           return diffDays <= 7;
//                         }).length}
//                       </p>
//                       <p className="text-gray-400 text-xs mt-1">Last 7 days</p>
//                     </div>
//                     <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center">
//                       <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50">
//                   <div className="flex items-center justify-between">
//                     <div>
//                       <p className="text-gray-500 text-sm font-medium">Avg. Length</p>
//                       <p className="text-3xl font-bold text-gray-900 mt-2">
//                         {drafts.length > 0 
//                           ? Math.round(drafts.reduce((acc, draft) => {
//                               const snippet = draft.message?.snippet || '';
//                               return acc + snippet.split(/\s+/).length;
//                             }, 0) / drafts.length)
//                           : 0
//                         }
//                       </p>
//                       <p className="text-gray-400 text-xs mt-1">words per draft</p>
//                     </div>
//                     <div className="w-12 h-12 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl flex items-center justify-center">
//                       <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
//                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
//                       </svg>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Drafts;

// src/pages/Drafts.jsx - ENHANCED DRAFT SECTION
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const Drafts = () => {
  const { user, checkGmailStatus } = useAuth();
  const navigate = useNavigate();
  
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gmailStatus, setGmailStatus] = useState({ connected: false });
  const [selectedDrafts, setSelectedDrafts] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [isSelecting, setIsSelecting] = useState(false);

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      const status = await checkGmailStatus();
      setGmailStatus(status);

      if (!status.connected) {
        setLoading(false);
        return;
      }

      const response = await api.get('/email/gmail/drafts');
      const draftsData = response.data.drafts || [];
      
      // Sort drafts
      const sortedDrafts = sortDrafts(draftsData, sortBy);
      setDrafts(sortedDrafts);

    } catch (error) {
      console.error('Error fetching drafts:', error);
      toast.error('Failed to load drafts');
      setDrafts([]);
    } finally {
      setLoading(false);
    }
  };

  const sortDrafts = (draftsList, sortMethod) => {
    const sorted = [...draftsList];
    switch (sortMethod) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.message?.date || b.created_at) - new Date(a.message?.date || a.created_at));
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.message?.date || a.created_at) - new Date(b.message?.date || b.created_at));
      case 'subject':
        return sorted.sort((a, b) => (a.message?.subject || '').localeCompare(b.message?.subject || ''));
      case 'length':
        return sorted.sort((a, b) => {
          const aLength = (a.message?.snippet || '').length;
          const bLength = (b.message?.snippet || '').length;
          return bLength - aLength;
        });
      default:
        return sorted;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffDays === 0) {
        return 'Today';
      } else if (diffDays === 1) {
        return 'Yesterday';
      } else if (diffDays < 7) {
        return `${diffDays} days ago`;
      } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
      } else {
        return date.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: diffDays > 365 ? 'numeric' : undefined
        });
      }
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  const handleSendDraft = async (draftId) => {
    try {
      await api.post(`/email/gmail/drafts/${draftId}/send`);
      toast.success('📤 Draft sent successfully!');
      fetchDrafts(); // Refresh
    } catch (error) {
      console.error('Error sending draft:', error);
      toast.error('Failed to send draft');
    }
  };

  const handleEditDraft = (draftId) => {
    navigate(`/drafts/edit/${draftId}`);
  };

  const handleDeleteDraft = async (draftId) => {
    if (window.confirm('Are you sure you want to delete this draft?')) {
      try {
        await api.delete(`/email/gmail/drafts/${draftId}`);
        toast.success('🗑️ Draft deleted successfully!');
        fetchDrafts(); // Refresh
      } catch (error) {
        console.error('Error deleting draft:', error);
        toast.error('Failed to delete draft');
      }
    }
  };

  const handleSelectDraft = (draftId, event) => {
    event.stopPropagation();
    const newSelected = new Set(selectedDrafts);
    if (newSelected.has(draftId)) {
      newSelected.delete(draftId);
    } else {
      newSelected.add(draftId);
    }
    setSelectedDrafts(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedDrafts.size === drafts.length && drafts.length > 0) {
      setSelectedDrafts(new Set());
    } else {
      setSelectedDrafts(new Set(drafts.map(draft => draft.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDrafts.size === 0) return;
    if (!window.confirm(`Delete ${selectedDrafts.size} draft${selectedDrafts.size > 1 ? 's' : ''}?`)) {
      return;
    }
    try {
      await Promise.all(
        Array.from(selectedDrafts).map(id => 
          api.delete(`/email/gmail/drafts/${id}`)
        )
      );
      toast.success(`🗑️ ${selectedDrafts.size} drafts deleted successfully!`);
      fetchDrafts();
      setSelectedDrafts(new Set());
    } catch (error) {
      console.error('Error deleting drafts:', error);
      toast.error('Failed to delete drafts');
    }
  };

  const handleBulkSend = async () => {
    if (selectedDrafts.size === 0) return;
    if (!window.confirm(`Send ${selectedDrafts.size} draft${selectedDrafts.size > 1 ? 's' : ''}?`)) {
      return;
    }
    try {
      await Promise.all(
        Array.from(selectedDrafts).map(id => 
          api.post(`/email/gmail/drafts/${id}/send`)
        )
      );
      toast.success(`📤 ${selectedDrafts.size} drafts sent successfully!`);
      fetchDrafts();
      setSelectedDrafts(new Set());
    } catch (error) {
      console.error('Error sending drafts:', error);
      toast.error('Failed to send drafts');
    }
  };

  const handleCreateNew = () => {
    navigate('/drafts/new');
  };

  const handleSortChange = (method) => {
    setSortBy(method);
    const sorted = sortDrafts(drafts, method);
    setDrafts(sorted);
  };

  const handleClearSelection = () => {
    setSelectedDrafts(new Set());
  };

  const handleDuplicateDraft = async (draftId) => {
    try {
      const response = await api.post(`/email/gmail/drafts/${draftId}/duplicate`);
      toast.success('📝 Draft duplicated!');
      fetchDrafts();
    } catch (error) {
      console.error('Error duplicating draft:', error);
      toast.error('Failed to duplicate draft');
    }
  };

  const filteredDrafts = drafts.filter(draft => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    const subject = (draft.message?.subject || '').toLowerCase();
    const to = (draft.message?.to || '').toLowerCase();
    const snippet = (draft.message?.snippet || '').toLowerCase();
    const from = (draft.message?.from || '').toLowerCase();
    
    return subject.includes(searchLower) || 
           to.includes(searchLower) || 
           from.includes(searchLower) ||
           snippet.includes(searchLower);
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-16">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Email Drafts
              <span className="ml-3 text-sm bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 rounded-full">
                {drafts.length} saved
              </span>
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your AI-generated email drafts
            </p>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleCreateNew}
              className="btn btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Draft
            </button>
            <button
              onClick={fetchDrafts}
              disabled={loading}
              className="flex items-center space-x-2 bg-white hover:bg-gray-50 px-4 py-2 rounded-xl shadow-sm transition-all hover:shadow"
            >
              <svg className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span className="text-sm font-medium text-gray-700">
                {loading ? 'Refreshing...' : 'Refresh'}
              </span>
            </button>
          </div>
        </div>

        {!gmailStatus.connected ? (
          <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-12 text-center border border-gray-200/50">
            <div className="w-32 h-32 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-full flex items-center justify-center mx-auto mb-8">
              <svg className="w-16 h-16 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Connect Gmail to View Drafts</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Connect your Gmail account to view and manage your email drafts.
            </p>
            <button
              onClick={() => navigate('/connect-gmail')}
              className="btn btn-primary shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              Connect Gmail Now
            </button>
          </div>
        ) : (
          <>
            {/* Search and Filter Bar - Enhanced */}
            <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl border border-gray-200/50 p-6 mb-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search drafts by subject, recipient, sender, or content..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-3 pl-12 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
                    />
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-gray-100 p-1 rounded-xl">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                      </svg>
                    </button>
                  </div>
                  
                  {/* Sort Dropdown */}
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none appearance-none bg-white pr-10"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="subject">A to Z</option>
                      <option value="length">Longest First</option>
                    </select>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bulk Action Toolbar */}
            {selectedDrafts.size > 0 && (
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl shadow-lg border border-blue-200 p-4 mb-8 animate-slideDown">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center">
                      <span className="text-blue-700 font-semibold">
                        {selectedDrafts.size} draft{selectedDrafts.size > 1 ? 's' : ''} selected
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleBulkSend}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-green-500 text-white hover:bg-green-600 rounded-lg transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        Send All
                      </button>
                      
                      <button
                        onClick={handleBulkDelete}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete All
                      </button>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleClearSelection}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    Clear selection
                  </button>
                </div>
              </div>
            )}

            {/* Drafts List */}
            {loading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto"></div>
                  <p className="mt-4 text-gray-600 font-medium">Loading your drafts...</p>
                  <p className="text-sm text-gray-500 mt-1">Fetching from Gmail</p>
                </div>
              </div>
            ) : filteredDrafts.length > 0 ? (
              viewMode === 'grid' ? (
                // Grid View
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDrafts.map((draft) => {
                    const message = draft.message || {};
                    const subject = message.subject || 'Untitled Draft';
                    const snippet = message.snippet || 'No preview available';
                    const to = message.to || 'Recipient not specified';
                    const from = message.from || 'Unknown sender';
                    const date = message.date || draft.created_at;
                    const wordCount = snippet.split(/\s+/).length;
                    const charCount = snippet.length;
                    const hasAttachments = message.hasAttachments || false;
                    
                    return (
                      <div
                        key={draft.id}
                        className={`group bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl border transition-all duration-300 hover:-translate-y-1 ${
                          selectedDrafts.has(draft.id) 
                            ? 'border-blue-500 ring-2 ring-blue-500/20' 
                            : 'border-gray-200/50 hover:shadow-2xl'
                        }`}
                      >
                        <div className="p-6">
                          {/* Draft Header */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center">
                              <input
                                type="checkbox"
                                checked={selectedDrafts.has(draft.id)}
                                onChange={(e) => handleSelectDraft(draft.id, e)}
                                className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                              />
                            </div>
                            <div className="text-right">
                              <div className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                {formatDate(date)}
                              </div>
                              <div className="text-xs text-gray-400 mt-1">
                                {formatTime(date)}
                              </div>
                            </div>
                          </div>
                          
                          {/* Draft Content */}
                          <div className="mb-6">
                            <h3 className="font-bold text-gray-900 text-lg mb-3 line-clamp-2 group-hover:text-blue-700 transition-colors">
                              {subject}
                            </h3>
                            
                            {/* Sender and Recipient */}
                            <div className="space-y-3 mb-4">
                              <div>
                                <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                  </svg>
                                  From: <span className="font-medium text-gray-700 truncate">{from}</span>
                                </p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500 mb-1 flex items-center gap-2">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                  </svg>
                                  To: <span className="font-medium text-gray-700 truncate">{to}</span>
                                </p>
                              </div>
                            </div>
                            
                            {/* Content Preview */}
                            <div className="mb-6">
                              <p className="text-sm text-gray-500 mb-1">Preview:</p>
                              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                                <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
                                  {snippet}
                                </p>
                              </div>
                            </div>
                            
                            {/* Draft Stats */}
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-6">
                              <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                  {wordCount} words
                                </span>
                                {hasAttachments && (
                                  <span className="flex items-center gap-1 text-blue-600">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                    </svg>
                                    Has attachments
                                  </span>
                                )}
                              </div>
                              <span>{charCount} chars</span>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="grid grid-cols-4 gap-2">
                              <button
                                onClick={() => handleEditDraft(draft.id)}
                                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-blue-700 transition-all duration-200 group/edit"
                              >
                                <svg className="w-5 h-5 mb-1 group-hover/edit:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <span className="text-xs font-medium">Edit</span>
                              </button>
                              
                              <button
                                onClick={() => handleSendDraft(draft.id)}
                                className="flex flex-col items-center justify-center p-3 rounded-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white transition-all duration-200 group/send"
                              >
                                <svg className="w-5 h-5 mb-1 group-hover/send:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                                <span className="text-xs font-medium">Send</span>
                              </button>
                              
                              <button
                                onClick={() => handleDuplicateDraft(draft.id)}
                                className="flex flex-col items-center justify-center p-3 rounded-xl border border-gray-300 hover:border-purple-400 hover:bg-purple-50 text-purple-700 transition-all duration-200 group/duplicate"
                              >
                                <svg className="w-5 h-5 mb-1 group-hover/duplicate:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <span className="text-xs font-medium">Duplicate</span>
                              </button>
                              
                              <button
                                onClick={() => handleDeleteDraft(draft.id)}
                                className="flex flex-col items-center justify-center p-3 rounded-xl border border-red-200 hover:border-red-400 hover:bg-red-50 text-red-700 transition-all duration-200 group/delete"
                              >
                                <svg className="w-5 h-5 mb-1 group-hover/delete:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                <span className="text-xs font-medium">Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        {/* Draft Footer */}
                        <div className="border-t border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-3">
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Last edited {formatDate(date)}
                            </span>
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                              Draft
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                // List View
                <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <tr>
                          <th className="py-4 px-6 text-left">
                            <input
                              type="checkbox"
                              checked={selectedDrafts.size === drafts.length}
                              onChange={handleSelectAll}
                              className="h-4 w-4 text-blue-600 rounded border-gray-300"
                            />
                          </th>
                          <th className="py-4 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                          <th className="py-4 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">To</th>
                          <th className="py-4 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
                          <th className="py-4 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Length</th>
                          <th className="py-4 px-6 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredDrafts.map((draft) => {
                          const message = draft.message || {};
                          const subject = message.subject || 'Untitled Draft';
                          const snippet = message.snippet || '';
                          const to = message.to || 'Recipient not specified';
                          const date = message.date || draft.created_at;
                          const wordCount = snippet.split(/\s+/).length;
                          
                          return (
                            <tr 
                              key={draft.id} 
                              className={`hover:bg-gray-50 transition-colors ${
                                selectedDrafts.has(draft.id) ? 'bg-blue-50' : ''
                              }`}
                            >
                              <td className="py-4 px-6">
                                <input
                                  type="checkbox"
                                  checked={selectedDrafts.has(draft.id)}
                                  onChange={(e) => handleSelectDraft(draft.id, e)}
                                  className="h-4 w-4 text-blue-600 rounded border-gray-300"
                                />
                              </td>
                              <td className="py-4 px-6">
                                <div>
                                  <div className="font-medium text-gray-900">{subject}</div>
                                  <div className="text-sm text-gray-500 truncate max-w-xs">{snippet}</div>
                                </div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="text-sm text-gray-900">{to}</div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="text-sm text-gray-900">{formatDate(date)}</div>
                                <div className="text-xs text-gray-500">{formatTime(date)}</div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="text-sm text-gray-900">{wordCount} words</div>
                              </td>
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleEditDraft(draft.id)}
                                    className="text-blue-600 hover:text-blue-800 p-1"
                                    title="Edit"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => handleSendDraft(draft.id)}
                                    className="text-green-600 hover:text-green-800 p-1"
                                    title="Send"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => handleDuplicateDraft(draft.id)}
                                    className="text-purple-600 hover:text-purple-800 p-1"
                                    title="Duplicate"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDraft(draft.id)}
                                    className="text-red-600 hover:text-red-800 p-1"
                                    title="Delete"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            ) : (
              <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-12 text-center border border-gray-200/50">
                <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-8">
                  <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                {searchQuery ? (
                  <>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No matching drafts</h3>
                    <p className="text-gray-600 mb-8 max-w-md mx-auto">
                      No drafts found matching "<span className="font-semibold">{searchQuery}</span>"
                    </p>
                    <button
                      onClick={() => setSearchQuery('')}
                      className="px-6 py-3 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-medium rounded-xl transition-all duration-200 border border-blue-200"
                    >
                      Clear search
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No drafts yet</h3>
                    <p className="text-gray-600 mb-8 max-w-md mx-auto">
                      Create your first draft by replying to an email or starting a new one.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                      <button
                        onClick={handleCreateNew}
                        className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                      >
                        Create New Draft
                      </button>
                      <button
                        onClick={() => navigate('/inbox')}
                        className="px-6 py-3 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 text-blue-700 font-medium rounded-xl transition-all duration-200 border border-blue-200"
                      >
                        Go to Inbox
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Statistics Panel - Enhanced */}
            {drafts.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">Draft Statistics</h3>
                  <div className="text-sm text-gray-500">
                    Updated just now
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:border-green-500/50 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Total Drafts</p>
                        <p className="text-3xl font-bold text-gray-900 mt-2">{drafts.length}</p>
                        <p className="text-green-600 text-sm font-medium mt-1 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                          All time
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:border-blue-500/50 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Recent Drafts</p>
                        <p className="text-3xl font-bold text-gray-900 mt-2">
                          {drafts.filter(d => {
                            const date = new Date(d.message?.date || d.created_at);
                            const now = new Date();
                            const diffDays = Math.floor((now - date) / 86400000);
                            return diffDays <= 7;
                          }).length}
                        </p>
                        <p className="text-blue-600 text-sm font-medium mt-1">Last 7 days</p>
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:border-purple-500/50 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Avg. Length</p>
                        <p className="text-3xl font-bold text-gray-900 mt-2">
                          {drafts.length > 0 
                            ? Math.round(drafts.reduce((acc, draft) => {
                                const snippet = draft.message?.snippet || '';
                                return acc + snippet.split(/\s+/).length;
                              }, 0) / drafts.length)
                            : 0
                          }
                        </p>
                        <p className="text-purple-600 text-sm font-medium mt-1">words per draft</p>
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-white to-gray-50 rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:border-yellow-500/50 transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm font-medium">Oldest Draft</p>
                        <p className="text-lg font-bold text-gray-900 mt-2">
                          {drafts.length > 0 ? formatDate(
                            drafts.reduce((oldest, current) => {
                              const oldestDate = new Date(oldest.message?.date || oldest.created_at);
                              const currentDate = new Date(current.message?.date || current.created_at);
                              return currentDate < oldestDate ? current : oldest;
                            }).message?.date
                          ) : 'None'}
                        </p>
                        <p className="text-yellow-600 text-sm font-medium mt-1">Days stored</p>
                      </div>
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0zM12 8v4l3 3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Drafts;