// // // src/components/Navbar.jsx - ENHANCED PROFESSIONAL VERSION
// // import { useState, useEffect, useRef } from 'react';
// // import { Link, useLocation, useNavigate } from 'react-router-dom';
// // import { useAuth } from '../hooks/useAuth';

// // export default function Navbar() {
// //   const { user, logout, gmailStatus } = useAuth();
// //   const location = useLocation();
// //   const navigate = useNavigate();
// //   const [showUserMenu, setShowUserMenu] = useState(false);
// //   const [showMobileMenu, setShowMobileMenu] = useState(false);
// //   const [scrolled, setScrolled] = useState(false);
// //   const userMenuRef = useRef(null);

// //   // Close dropdown when clicking outside
// //   useEffect(() => {
// //     function handleClickOutside(event) {
// //       if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
// //         setShowUserMenu(false);
// //       }
// //     }
// //     document.addEventListener('mousedown', handleClickOutside);
// //     return () => document.removeEventListener('mousedown', handleClickOutside);
// //   }, []);

// //   // Handle scroll effect
// //   useEffect(() => {
// //     const handleScroll = () => {
// //       setScrolled(window.scrollY > 10);
// //     };
// //     window.addEventListener('scroll', handleScroll);
// //     return () => window.removeEventListener('scroll', handleScroll);
// //   }, []);

// //   const handleLogout = () => {
// //     logout();
// //     navigate('/login');
// //   };

// //   const isActive = (path) => {
// //     return location.pathname === path || location.pathname.startsWith(path + '/');
// //   };

// //   const getInitials = (name) => {
// //     if (!name) return 'U';
// //     const names = name.split(' ');
// //     if (names.length >= 2) {
// //       return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
// //     }
// //     return name.charAt(0).toUpperCase();
// //   };

// //   const navLinks = [
// //     {
// //       path: '/dashboard',
// //       label: 'Dashboard',
// //       icon: (
// //         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
// //         </svg>
// //       )
// //     },
// //     {
// //       path: '/inbox',
// //       label: 'Inbox',
// //       icon: (
// //         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
// //         </svg>
// //       ),
// //       badge: () => {
// //         // You can fetch unread count here
// //         return null;
// //       }
// //     },
// //     {
// //       path: '/drafts',
// //       label: 'Drafts',
// //       icon: (
// //         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
// //         </svg>
// //       )
// //     }
// //   ];

// //   const userMenuItems = [
// //     {
// //       label: 'My Profile',
// //       path: '/profile',
// //       icon: (
// //         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
// //         </svg>
// //       )
// //     },
// //     {
// //       label: 'Settings',
// //       path: '/settings',
// //       icon: (
// //         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
// //         </svg>
// //       )
// //     },
// //     {
// //       label: 'Gmail Connection',
// //       path: '/connect-gmail',
// //       icon: (
// //         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
// //         </svg>
// //       ),
// //       badge: gmailStatus?.connected ? (
// //         <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">Connected</span>
// //       ) : (
// //         <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">Disconnected</span>
// //       )
// //     }
// //   ];

// //   return (
// //     <>
// //       <nav className={`sticky top-0 z-50 transition-all duration-300 ${
// //         scrolled 
// //           ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200/50' 
// //           : 'bg-white border-b border-gray-200'
// //       }`}>
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           <div className="flex justify-between items-center h-16">
// //             {/* Left Side - Logo & Navigation */}
// //             <div className="flex items-center space-x-8">
// //               {/* Logo */}
// //               <Link to="/dashboard" className="flex items-center space-x-3 group">
// //                 <div className="bg-gradient-to-br from-blue-500 to-purple-600 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-300">
// //                   <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
// //                   </svg>
// //                 </div>
// //                 <div className="flex flex-col">
// //                   <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
// //                     ReplyWise
// //                   </span>
// //                   <span className="text-xs text-gray-500">AI Email Assistant</span>
// //                 </div>
// //               </Link>

// //               {/* Desktop Navigation */}
// //               <div className="hidden lg:flex items-center space-x-1">
// //                 {navLinks.map((link) => (
// //                   <Link
// //                     key={link.path}
// //                     to={link.path}
// //                     className={`relative flex items-center space-x-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
// //                       isActive(link.path)
// //                         ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm'
// //                         : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
// //                     }`}
// //                   >
// //                     {link.icon}
// //                     <span>{link.label}</span>
// //                     {link.badge && link.badge()}
// //                     {isActive(link.path) && (
// //                       <div className="absolute -bottom-4 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
// //                     )}
// //                   </Link>
// //                 ))}
// //               </div>
// //             </div>

// //             {/* Right Side - User Menu & Actions */}
// //             <div className="flex items-center space-x-4">
// //               {/* Gmail Status Badge */}
// //               <div className="hidden md:block">
// //                 {gmailStatus?.connected ? (
// //                   <div className="flex items-center space-x-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
// //                     <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
// //                     <span>Gmail Connected</span>
// //                   </div>
// //                 ) : (
// //                   <Link
// //                     to="/connect-gmail"
// //                     className="flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-orange-50 to-orange-100 text-orange-700 rounded-lg text-sm font-medium hover:from-orange-100 hover:to-orange-200 transition-all"
// //                   >
// //                     <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
// //                     <span>Connect Gmail</span>
// //                   </Link>
// //                 )}
// //               </div>

// //               {/* User Menu */}
// //               <div className="relative" ref={userMenuRef}>
// //                 <button
// //                   onClick={() => setShowUserMenu(!showUserMenu)}
// //                   className={`flex items-center space-x-3 p-2 rounded-xl transition-all duration-200 ${
// //                     showUserMenu 
// //                       ? 'bg-gray-100 ring-2 ring-blue-100' 
// //                       : 'hover:bg-gray-100'
// //                   }`}
// //                 >
// //                   <div className="hidden md:block text-right">
// //                     <p className="text-sm font-semibold text-gray-900">{user?.name || 'User'}</p>
// //                     <p className="text-xs text-gray-500 truncate max-w-[120px]">{user?.email}</p>
// //                   </div>
// //                   <div className="relative">
// //                     <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-lg">
// //                       {getInitials(user?.name)}
// //                     </div>
// //                     {gmailStatus?.connected && (
// //                       <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
// //                     )}
// //                   </div>
// //                   <svg className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
// //                   </svg>
// //                 </button>

// //                 {/* Dropdown Menu */}
// //                 {showUserMenu && (
// //                   <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-200/50 backdrop-blur-sm z-50 overflow-hidden">
// //                     {/* User Info Header */}
// //                     <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200/50">
// //                       <div className="flex items-center space-x-3">
// //                         <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
// //                           {getInitials(user?.name)}
// //                         </div>
// //                         <div className="flex-1 min-w-0">
// //                           <p className="font-semibold text-gray-900 truncate">{user?.name || 'User'}</p>
// //                           <p className="text-sm text-gray-600 truncate">{user?.email}</p>
// //                         </div>
// //                       </div>
// //                     </div>

// //                     {/* Menu Items */}
// //                     <div className="py-2">
// //                       {userMenuItems.map((item, index) => (
// //                         <Link
// //                           key={index}
// //                           to={item.path}
// //                           onClick={() => setShowUserMenu(false)}
// //                           className="flex items-center justify-between px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors group"
// //                         >
// //                           <div className="flex items-center space-x-3">
// //                             <div className="text-gray-400 group-hover:text-blue-500 transition-colors">
// //                               {item.icon}
// //                             </div>
// //                             <span>{item.label}</span>
// //                           </div>
// //                           {item.badge}
// //                         </Link>
// //                       ))}

// //                       {/* Divider */}
// //                       <div className="my-2 border-t border-gray-200"></div>

// //                       {/* Logout Button */}
// //                       <button
// //                         onClick={() => {
// //                           setShowUserMenu(false);
// //                           handleLogout();
// //                         }}
// //                         className="flex items-center space-x-3 w-full px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors group"
// //                       >
// //                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
// //                         </svg>
// //                         <span>Logout</span>
// //                       </button>
// //                     </div>
// //                   </div>
// //                 )}
// //               </div>

// //               {/* Mobile Menu Button */}
// //               <button
// //                 onClick={() => setShowMobileMenu(!showMobileMenu)}
// //                 className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
// //               >
// //                 {showMobileMenu ? (
// //                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
// //                   </svg>
// //                 ) : (
// //                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
// //                   </svg>
// //                 )}
// //               </button>
// //             </div>
// //           </div>
// //         </div>

// //         {/* Mobile Navigation Menu */}
// //         {showMobileMenu && (
// //           <div className="lg:hidden bg-white border-t border-gray-200 shadow-lg">
// //             <div className="px-4 py-3 space-y-1">
// //               {navLinks.map((link) => (
// //                 <Link
// //                   key={link.path}
// //                   to={link.path}
// //                   onClick={() => setShowMobileMenu(false)}
// //                   className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
// //                     isActive(link.path)
// //                       ? 'bg-blue-50 text-blue-700'
// //                       : 'text-gray-700 hover:bg-gray-50'
// //                   }`}
// //                 >
// //                   {link.icon}
// //                   <span>{link.label}</span>
// //                   {link.badge && link.badge()}
// //                 </Link>
// //               ))}
              
// //               {/* Mobile User Actions */}
// //               <div className="pt-4 border-t border-gray-200 space-y-1">
// //                 {userMenuItems.map((item, index) => (
// //                   <Link
// //                     key={index}
// //                     to={item.path}
// //                     onClick={() => setShowMobileMenu(false)}
// //                     className="flex items-center justify-between px-4 py-3 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
// //                   >
// //                     <div className="flex items-center space-x-3">
// //                       {item.icon}
// //                       <span>{item.label}</span>
// //                     </div>
// //                     {item.badge}
// //                   </Link>
// //                 ))}
                
// //                 <button
// //                   onClick={() => {
// //                     setShowMobileMenu(false);
// //                     handleLogout();
// //                   }}
// //                   className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-sm text-red-600 hover:bg-red-50"
// //                 >
// //                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
// //                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
// //                   </svg>
// //                   <span>Logout</span>
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         )}
// //       </nav>

// //       {/* Global Toast Container */}
// //       <div className="fixed bottom-4 right-4 z-50">
// //         {/* This will be used by react-toastify */}
// //       </div>
// //     </>
// //   );
// // }
// // Enhanced Navbar Component with Distinctive Design
// // src/components/Navbar.jsx
// // Enhanced Navbar Component with Distinctive Design
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../hooks/useAuth';
// import { useState } from 'react';

// export default function Navbar() {
//   const { user, logout, isAuthenticated } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
//   const [profileMenuOpen, setProfileMenuOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate('/login');
//   };

//   const isActive = (path) => location.pathname === path;

//   const navLinks = isAuthenticated ? [
//     { to: '/dashboard', label: 'Dashboard', icon: '📊' },
//     { to: '/inbox', label: 'Inbox', icon: '📬' },
//     { to: '/drafts', label: 'Drafts', icon: '✏️' },
//     { to: '/profile', label: 'Profile', icon: '👤' },
//   ] : [
//     { to: '/', label: 'Home', icon: '🏠' },
//   ];

//   return (
//     <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
//       {/* Google Fonts */}
//       <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex items-center justify-between h-16">
//           {/* Logo */}
//           <Link 
//             to={isAuthenticated ? '/dashboard' : '/'}
//             className="flex items-center space-x-3 group"
//           >
//             <div className="relative">
//               <div className="w-10 h-10 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 rounded-xl flex items-center justify-center transform rotate-6 group-hover:rotate-12 transition-transform duration-300 shadow-lg">
//                 <svg className="w-6 h-6 text-white transform -rotate-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
//                 </svg>
//               </div>
//               <div className="absolute -inset-1 bg-gradient-to-br from-purple-600 to-cyan-600 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
//             </div>
//             <span 
//               className="text-2xl font-black bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent"
//               style={{ fontFamily: "'Outfit', sans-serif" }}
//             >
//               ReplyWise
//             </span>
//           </Link>

//           {/* Desktop Navigation */}
//           <div className="hidden md:flex items-center space-x-2">
//             {navLinks.map((link) => (
//               <Link
//                 key={link.to}
//                 to={link.to}
//                 className={`relative px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${
//                   isActive(link.to)
//                     ? 'text-white'
//                     : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
//                 }`}
//                 style={{ fontFamily: "'Outfit', sans-serif" }}
//               >
//                 {isActive(link.to) && (
//                   <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg"></div>
//                 )}
//                 <span className="relative flex items-center gap-2">
//                   <span>{link.icon}</span>
//                   {link.label}
//                 </span>
//               </Link>
//             ))}
//           </div>

//           {/* Right side */}
//           <div className="flex items-center space-x-4">
//             {isAuthenticated ? (
//               <>
//                 {/* User Menu */}
//                 <div className="relative">
//                   <button
//                     onClick={() => setProfileMenuOpen(!profileMenuOpen)}
//                     className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 rounded-xl transition-all duration-300 border-2 border-slate-200 hover:border-slate-300 shadow-sm hover:shadow"
//                   >
//                     <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold">
//                       {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
//                     </div>
//                     <span className="hidden sm:block font-semibold text-slate-900" style={{ fontFamily: "'Outfit', sans-serif" }}>
//                       {user?.name || user?.email?.split('@')[0] || 'User'}
//                     </span>
//                     <svg 
//                       className={`w-4 h-4 text-slate-600 transition-transform duration-300 ${profileMenuOpen ? 'rotate-180' : ''}`} 
//                       fill="none" 
//                       stroke="currentColor" 
//                       viewBox="0 0 24 24"
//                     >
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
//                     </svg>
//                   </button>

//                   {/* Dropdown Menu */}
//                   {profileMenuOpen && (
//                     <div 
//                       className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
//                       style={{ animation: 'slideDown 0.2s ease-out' }}
//                     >
//                       <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-slate-200">
//                         <p className="font-bold text-slate-900" style={{ fontFamily: "'Outfit', sans-serif" }}>
//                           {user?.name || 'User'}
//                         </p>
//                         <p className="text-sm text-slate-600 truncate">{user?.email}</p>
//                       </div>
                      
//                       <div className="py-2">
//                         <Link
//                           to="/profile"
//                           onClick={() => setProfileMenuOpen(false)}
//                           className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 transition-colors font-medium"
//                         >
//                           <svg className="w-5 h-5 mr-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                           </svg>
//                           My Profile
//                         </Link>
//                         <Link
//                           to="/settings"
//                           onClick={() => setProfileMenuOpen(false)}
//                           className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 transition-colors font-medium"
//                         >
//                           <svg className="w-5 h-5 mr-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                           </svg>
//                           Settings
//                         </Link>
//                       </div>

//                       <div className="border-t border-slate-200 py-2">
//                         <button
//                           onClick={handleLogout}
//                           className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 transition-colors font-semibold"
//                         >
//                           <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
//                           </svg>
//                           Sign Out
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </>
//             ) : (
//               <div className="flex items-center space-x-3">
//                 <Link
//                   to="/login"
//                   className="px-6 py-2 text-slate-700 font-semibold rounded-xl hover:bg-slate-100 transition-all duration-300"
//                   style={{ fontFamily: "'Outfit', sans-serif" }}
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   to="/signup"
//                   className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
//                   style={{ fontFamily: "'Outfit', sans-serif" }}
//                 >
//                   Sign Up
//                 </Link>
//               </div>
//             )}

//             {/* Mobile menu button */}
//             <button
//               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
//               className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
//             >
//               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 {mobileMenuOpen ? (
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
//                 ) : (
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
//                 )}
//               </svg>
//             </button>
//           </div>
//         </div>

//         {/* Mobile Menu */}
//         {mobileMenuOpen && (
//           <div 
//             className="md:hidden py-4 border-t border-slate-200"
//             style={{ animation: 'slideDown 0.2s ease-out' }}
//           >
//             <div className="space-y-2">
//               {navLinks.map((link) => (
//                 <Link
//                   key={link.to}
//                   to={link.to}
//                   onClick={() => setMobileMenuOpen(false)}
//                   className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
//                     isActive(link.to)
//                       ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
//                       : 'text-slate-700 hover:bg-slate-100'
//                   }`}
//                   style={{ fontFamily: "'Outfit', sans-serif" }}
//                 >
//                   <span>{link.icon}</span>
//                   {link.label}
//                 </Link>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>

//       <style>{`
//         @keyframes slideDown {
//           from {
//             opacity: 0;
//             transform: translateY(-10px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//       `}</style>
//     </nav>
//   );
// }

// Enhanced Navbar Component with Distinctive Design
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = isAuthenticated ? [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/inbox', label: 'Inbox', icon: '📬' },
    { to: '/drafts', label: 'Drafts', icon: '✏️' },
    { to: '/profile', label: 'Profile', icon: '👤' },
  ] : [
    { to: '/', label: 'Home', icon: '🏠' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to={isAuthenticated ? '/dashboard' : '/'}
            className="flex items-center space-x-3 group"
          >
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 rounded-xl flex items-center justify-center transform rotate-6 group-hover:rotate-12 transition-transform duration-300 shadow-lg">
                <svg className="w-6 h-6 text-white transform -rotate-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="absolute -inset-1 bg-gradient-to-br from-purple-600 to-cyan-600 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
            </div>
            <span 
              className="text-2xl font-black bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent outfit-font"
            >
              ReplyWise
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`relative px-4 py-2 rounded-xl font-semibold transition-all duration-300 nav-link ${isActive(link.to) ? 'active' : ''}`}
              >
                {isActive(link.to) && (
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg"></div>
                )}
                <span className="relative flex items-center gap-2">
                  <span>{link.icon}</span>
                  {link.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                    className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 rounded-xl transition-all duration-300 border-2 border-slate-200 hover:border-slate-300 shadow-sm hover:shadow user-menu-button"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold">
                      {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:block font-semibold text-slate-900 outfit-font">
                      {user?.name || user?.email?.split('@')[0] || 'User'}
                    </span>
                    <svg 
                      className={`w-4 h-4 text-slate-600 transition-transform duration-300 ${profileMenuOpen ? 'rotate-180' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {profileMenuOpen && (
                    <div 
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden profile-dropdown"
                    >
                      <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-b border-slate-200">
                        <p className="font-bold text-slate-900 outfit-font">
                          {user?.name || 'User'}
                        </p>
                        <p className="text-sm text-slate-600 truncate">{user?.email}</p>
                      </div>
                      
                      <div className="py-2">
                        <Link
                          to="/profile"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 transition-colors font-medium dropdown-item"
                        >
                          <svg className="w-5 h-5 mr-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          My Profile
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 transition-colors font-medium dropdown-item"
                        >
                          <svg className="w-5 h-5 mr-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Settings
                        </Link>
                      </div>

                      <div className="border-t border-slate-200 py-2">
                        <button
                          onClick={handleLogout}
                          className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 transition-colors font-semibold dropdown-item logout-button"
                        >
                          <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-6 py-2 text-slate-700 font-semibold rounded-xl hover:bg-slate-100 transition-all duration-300 login-button outfit-font"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 signup-button outfit-font"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors mobile-menu-button"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div 
            className="md:hidden py-4 border-t border-slate-200 mobile-menu"
          >
            <div className="space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-300 mobile-nav-link ${isActive(link.to) ? 'active' : ''}`}
                >
                  <span>{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}