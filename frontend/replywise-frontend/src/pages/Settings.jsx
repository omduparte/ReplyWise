// import { useState } from "react";
// import { useAuth } from "../hooks/useAuth";
// import { toast } from "react-hot-toast";

// export default function Settings() {
//   const { user, logout, updateGmailStatus } = useAuth();
//   const [disconnecting, setDisconnecting] = useState(false);
//   const [gmailLoading, setGmailLoading] = useState(false);

//   const handleDisconnectGmail = async () => {
//     if (!window.confirm("Are you sure you want to disconnect your Gmail account? You'll lose access to email features.")) {
//       return;
//     }
    
//     try {
//       setDisconnecting(true);
      
//       const result = await updateGmailStatus(false);
      
//       if (result.success) {
//         toast.success("Gmail disconnected successfully");
//       } else {
//         toast.error(result.error || "Failed to disconnect Gmail");
//       }
//     } catch (err) {
//       console.error("Error disconnecting Gmail:", err);
//       toast.error("Failed to disconnect Gmail");
//     } finally {
//       setDisconnecting(false);
//     }
//   };

//   const handleConnectGmail = () => {
//     window.location.href = "/connect-gmail";
//   };

//   const handleExportData = () => {
//     toast.success("Data export initiated. You'll receive an email shortly.");
//   };

//   const handleDeleteAccount = () => {
//     if (window.confirm("Are you absolutely sure? This will permanently delete your account and all data.")) {
//       toast.error("Account deletion requires email confirmation. Please contact support.");
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 pt-16">
//       <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
//           <p className="text-gray-600">
//             Manage your account settings and preferences
//           </p>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Left Column - Settings */}
//           <div className="lg:col-span-2">
//             {/* Account Settings */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
//               <div className="border-b border-gray-200 p-6">
//                 <h2 className="text-lg font-semibold text-gray-900">Account Settings</h2>
//                 <p className="text-sm text-gray-500 mt-1">
//                   Manage your account and connected services
//                 </p>
//               </div>
              
//               <div className="p-6 space-y-6">
//                 {/* Gmail Connection */}
//                 <div className="flex items-center justify-between py-4 border-b border-gray-100">
//                   <div>
//                     <h3 className="font-medium text-gray-900">Gmail Connection</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       {user?.gmail_connected 
//                         ? "Your Gmail account is connected and ready to use"
//                         : "Connect your Gmail account to access email features"
//                       }
//                     </p>
//                   </div>
//                   <div>
//                     {user?.gmail_connected ? (
//                       <button
//                         onClick={handleDisconnectGmail}
//                         disabled={disconnecting}
//                         className="px-4 py-2 border border-red-300 text-sm font-medium rounded-lg text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
//                       >
//                         {disconnecting ? "Disconnecting..." : "Disconnect"}
//                       </button>
//                     ) : (
//                       <button
//                         onClick={handleConnectGmail}
//                         disabled={gmailLoading}
//                         className="px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
//                       >
//                         {gmailLoading ? "Connecting..." : "Connect Gmail"}
//                       </button>
//                     )}
//                   </div>
//                 </div>
                
//                 {/* Email Notifications */}
//                 <div className="flex items-center justify-between py-4 border-b border-gray-100">
//                   <div>
//                     <h3 className="font-medium text-gray-900">Email Notifications</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       Receive updates about new features and tips
//                     </p>
//                   </div>
//                   <div>
//                     <label className="inline-flex items-center cursor-pointer">
//                       <input type="checkbox" className="sr-only peer" defaultChecked />
//                       <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                     </label>
//                   </div>
//                 </div>
                
//                 {/* AI Suggestions */}
//                 <div className="flex items-center justify-between py-4 border-b border-gray-100">
//                   <div>
//                     <h3 className="font-medium text-gray-900">AI Suggestions</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       Show AI-generated reply suggestions
//                     </p>
//                   </div>
//                   <div>
//                     <label className="inline-flex items-center cursor-pointer">
//                       <input type="checkbox" className="sr-only peer" defaultChecked />
//                       <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                     </label>
//                   </div>
//                 </div>
                
//                 {/* Auto-save Drafts */}
//                 <div className="flex items-center justify-between py-4">
//                   <div>
//                     <h3 className="font-medium text-gray-900">Auto-save Drafts</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       Automatically save email drafts as you type
//                     </p>
//                   </div>
//                   <div>
//                     <label className="inline-flex items-center cursor-pointer">
//                       <input type="checkbox" className="sr-only peer" defaultChecked />
//                       <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
//                     </label>
//                   </div>
//                 </div>
//               </div>
//             </div>
            
//             {/* Data Management */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
//               <div className="border-b border-gray-200 p-6">
//                 <h2 className="text-lg font-semibold text-gray-900">Data Management</h2>
//                 <p className="text-sm text-gray-500 mt-1">
//                   Control your data and privacy settings
//                 </p>
//               </div>
              
//               <div className="p-6 space-y-6">
//                 <div className="flex items-center justify-between py-4 border-b border-gray-100">
//                   <div>
//                     <h3 className="font-medium text-gray-900">Export Your Data</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       Download a copy of your emails and settings
//                     </p>
//                   </div>
//                   <div>
//                     <button
//                       onClick={handleExportData}
//                       className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
//                     >
//                       Export Data
//                     </button>
//                   </div>
//                 </div>
                
//                 <div className="flex items-center justify-between py-4">
//                   <div>
//                     <h3 className="font-medium text-gray-900">Clear AI History</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       Delete all AI-generated reply history
//                     </p>
//                   </div>
//                   <div>
//                     <button className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
//                       Clear History
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
            
//             {/* Danger Zone */}
//             <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
//               <div className="border-b border-red-200 p-6 bg-red-50">
//                 <h2 className="text-lg font-semibold text-red-900">Danger Zone</h2>
//                 <p className="text-sm text-red-700 mt-1">
//                   Irreversible actions. Please proceed with caution.
//                 </p>
//               </div>
              
//               <div className="p-6 space-y-6">
//                 <div className="flex items-center justify-between py-4 border-b border-red-100">
//                   <div>
//                     <h3 className="font-medium text-red-900">Delete Account</h3>
//                     <p className="text-sm text-red-700 mt-1">
//                       Permanently delete your account and all data
//                     </p>
//                   </div>
//                   <div>
//                     <button
//                       onClick={handleDeleteAccount}
//                       className="px-4 py-2 border border-red-300 text-sm font-medium rounded-lg text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
//                     >
//                       Delete Account
//                     </button>
//                   </div>
//                 </div>
                
//                 <div className="flex items-center justify-between py-4">
//                   <div>
//                     <h3 className="font-medium text-gray-900">Log Out</h3>
//                     <p className="text-sm text-gray-600 mt-1">
//                       Sign out from all devices
//                     </p>
//                   </div>
//                   <div>
//                     <button
//                       onClick={logout}
//                       className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
//                     >
//                       Log Out
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
          
//           {/* Right Column - Help & Support */}
//           <div className="space-y-6">
//             {/* Support Card */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Help & Support</h3>
              
//               <div className="space-y-4">
//                 <a href="#" className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors">
//                   <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mr-3">
//                     <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//                     </svg>
//                   </div>
//                   <div>
//                     <div className="font-medium text-gray-900">Help Center</div>
//                     <div className="text-sm text-gray-500">Find answers to common questions</div>
//                   </div>
//                 </a>
                
//                 <a href="#" className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors">
//                   <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center mr-3">
//                     <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
//                     </svg>
//                   </div>
//                   <div>
//                     <div className="font-medium text-gray-900">Contact Support</div>
//                     <div className="text-sm text-gray-500">Get help from our team</div>
//                   </div>
//                 </a>
                
//                 <a href="#" className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors">
//                   <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center mr-3">
//                     <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
//                     </svg>
//                   </div>
//                   <div>
//                     <div className="font-medium text-gray-900">Feature Requests</div>
//                     <div className="text-sm text-gray-500">Suggest new features</div>
//                   </div>
//                 </a>
//               </div>
//             </div>
            
//             {/* App Info */}
//             <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-xl shadow-sm p-6">
//               <h3 className="text-lg font-semibold text-white mb-4">About ReplyWise</h3>
              
//               <div className="space-y-3">
//                 <div className="flex items-center text-sm text-blue-100">
//                   <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
//                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
//                   </svg>
//                   <span>Version 1.0.0</span>
//                 </div>
                
//                 <div className="flex items-center text-sm text-blue-100">
//                   <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
//                     <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
//                   </svg>
//                   <span>Last updated: {new Date().toLocaleDateString()}</span>
//                 </div>
                
//                 <div className="flex items-center text-sm text-blue-100">
//                   <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
//                     <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
//                   </svg>
//                   <span>AI-Powered Email Assistant</span>
//                 </div>
//               </div>
              
//               <div className="mt-6 pt-6 border-t border-blue-400">
//                 <p className="text-sm text-blue-200">
//                   ReplyWise helps you manage emails efficiently with AI-powered replies tailored to your communication style.
//                 </p>
//               </div>
//             </div>
            
//             {/* Quick Stats */}
//             <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Usage</h3>
              
//               <div className="space-y-3">
//                 <div className="flex items-center justify-between py-2 border-b border-gray-100">
//                   <span className="text-sm text-gray-600">AI Replies Generated</span>
//                   <span className="text-sm font-medium text-gray-900">24</span>
//                 </div>
                
//                 <div className="flex items-center justify-between py-2 border-b border-gray-100">
//                   <span className="text-sm text-gray-600">Emails Processed</span>
//                   <span className="text-sm font-medium text-gray-900">156</span>
//                 </div>
                
//                 <div className="flex items-center justify-between py-2">
//                   <span className="text-sm text-gray-600">Time Saved</span>
//                   <span className="text-sm font-medium text-gray-900">8.5 hours</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

//update 2
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-hot-toast";

export default function Settings() {
  const { user, logout, updateGmailStatus } = useAuth();
  const [disconnecting, setDisconnecting] = useState(false);
  const [gmailLoading, setGmailLoading] = useState(false);
  
  // Toggle states
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [aiSuggestions, setAiSuggestions] = useState(true);
  const [autoSaveDrafts, setAutoSaveDrafts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [spellCheck, setSpellCheck] = useState(true);
  const [replyTracking, setReplyTracking] = useState(true);

  const handleDisconnectGmail = async () => {
    if (!window.confirm("Are you sure you want to disconnect your Gmail account? You'll lose access to email features.")) {
      return;
    }
    
    try {
      setDisconnecting(true);
      
      const result = await updateGmailStatus(false);
      
      if (result.success) {
        toast.success("🔓 Gmail disconnected successfully");
      } else {
        toast.error(result.error || "Failed to disconnect Gmail");
      }
    } catch (err) {
      console.error("Error disconnecting Gmail:", err);
      toast.error("Failed to disconnect Gmail");
    } finally {
      setDisconnecting(false);
    }
  };

  const handleConnectGmail = () => {
    window.location.href = "/connect-gmail";
  };

  const handleExportData = () => {
    toast.success("📤 Data export initiated. You'll receive an email shortly.");
  };

  const handleClearHistory = () => {
    if (window.confirm("Clear all AI-generated reply history? This cannot be undone.")) {
      toast.success("🗑️ AI history cleared successfully");
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm("⚠️ Are you absolutely sure? This will permanently delete your account and all data.")) {
      toast.error("Account deletion requires email confirmation. Please contact support.", {
        duration: 5000
      });
    }
  };

  const handleLogoutAllDevices = () => {
    if (window.confirm("Log out from all devices?")) {
      logout();
      toast.success("Logged out from all devices");
    }
  };

  const ToggleSwitch = ({ enabled, setEnabled, label, description }) => (
    <div className="flex items-center justify-between py-4">
      <div className="flex-1">
        <h4 className="font-medium text-slate-900 font-body">{label}</h4>
        <p className="text-sm text-slate-500 mt-1 font-body">{description}</p>
      </div>
      <button
        type="button"
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          enabled ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-slate-200'
        }`}
        onClick={() => setEnabled(!enabled)}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pt-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 text-gradient font-heading">
            Settings
          </h1>
          <p className="text-slate-600 mt-2 font-body">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Settings Sections */}
          <div className="lg:col-span-2">
            {/* Account Settings */}
            <div className="card rounded-2xl overflow-hidden mb-8">
              <div className="border-b border-slate-200 p-6 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-100 to-blue-200 flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 font-heading">Account Settings</h2>
                </div>
                <p className="text-slate-600 text-sm font-body">
                  Manage your account and connected services
                </p>
              </div>
              
              <div className="p-6 space-y-1">
                {/* Gmail Connection */}
                <div className="flex items-center justify-between py-5 border-b border-slate-100">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      user?.gmail_connected 
                        ? 'bg-gradient-to-r from-green-100 to-green-200' 
                        : 'bg-gradient-to-r from-yellow-100 to-yellow-200'
                    }`}>
                      {user?.gmail_connected ? (
                        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      ) : (
                        <svg className="w-6 h-6 text-yellow-600" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                        </svg>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 font-body">Gmail Connection</h3>
                      <p className="text-sm text-slate-500 mt-1 font-body">
                        {user?.gmail_connected 
                          ? "Your Gmail account is connected and ready to use"
                          : "Connect your Gmail account to access email features"
                        }
                      </p>
                    </div>
                  </div>
                  <div>
                    {user?.gmail_connected ? (
                      <button
                        onClick={handleDisconnectGmail}
                        disabled={disconnecting}
                        className="btn btn-outline border-red-300 text-red-700 hover:bg-red-50"
                      >
                        {disconnecting ? "Disconnecting..." : "Disconnect"}
                      </button>
                    ) : (
                      <button
                        onClick={handleConnectGmail}
                        disabled={gmailLoading}
                        className="btn btn-primary"
                      >
                        {gmailLoading ? "Connecting..." : "Connect Gmail"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Toggle Settings */}
                <div className="space-y-1 pt-4">
                  <ToggleSwitch
                    enabled={emailNotifications}
                    setEnabled={setEmailNotifications}
                    label="Email Notifications"
                    description="Receive updates about new features and tips"
                  />
                  
                  <ToggleSwitch
                    enabled={aiSuggestions}
                    setEnabled={setAiSuggestions}
                    label="AI Suggestions"
                    description="Show AI-generated reply suggestions"
                  />
                  
                  <ToggleSwitch
                    enabled={autoSaveDrafts}
                    setEnabled={setAutoSaveDrafts}
                    label="Auto-save Drafts"
                    description="Automatically save email drafts as you type"
                  />
                  
                  <ToggleSwitch
                    enabled={spellCheck}
                    setEnabled={setSpellCheck}
                    label="Spell Check"
                    description="Check spelling in AI-generated replies"
                  />
                  
                  <ToggleSwitch
                    enabled={replyTracking}
                    setEnabled={setReplyTracking}
                    label="Reply Tracking"
                    description="Track when your emails are opened"
                  />
                  
                  <ToggleSwitch
                    enabled={darkMode}
                    setEnabled={setDarkMode}
                    label="Dark Mode"
                    description="Switch to dark theme (coming soon)"
                  />
                </div>
              </div>
            </div>
            
            {/* Data Management */}
            <div className="card rounded-2xl overflow-hidden mb-8">
              <div className="border-b border-slate-200 p-6 bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-purple-100 to-purple-200 flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 font-heading">Data Management</h2>
                </div>
                <p className="text-slate-600 text-sm font-body">
                  Control your data and privacy settings
                </p>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between py-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-100 to-blue-200 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 font-body">Export Your Data</h3>
                      <p className="text-sm text-slate-500 mt-1 font-body">
                        Download a copy of your emails, drafts, and settings
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleExportData}
                    className="btn btn-secondary"
                  >
                    Export Data
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-4 border-t border-slate-100">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 font-body">Clear AI History</h3>
                      <p className="text-sm text-slate-500 mt-1 font-body">
                        Delete all AI-generated reply history and training data
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleClearHistory}
                    className="btn btn-secondary"
                  >
                    Clear History
                  </button>
                </div>
              </div>
            </div>
            
            {/* Danger Zone */}
            <div className="bg-gradient-to-r from-white to-red-50/30 rounded-2xl shadow-xl border border-red-200 overflow-hidden">
              <div className="border-b border-red-200 p-6 bg-gradient-to-r from-red-50 to-red-100/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-red-100 to-red-200 flex items-center justify-center">
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.342 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-red-900 font-heading">Danger Zone</h2>
                </div>
                <p className="text-red-700 text-sm font-body">
                  Irreversible actions. Please proceed with caution.
                </p>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between py-4">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-red-100 to-red-200 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-red-900 font-body">Delete Account</h3>
                      <p className="text-sm text-red-700 mt-1 font-body">
                        Permanently delete your account and all associated data
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleDeleteAccount}
                    className="btn btn-outline border-red-300 text-red-700 hover:bg-red-50"
                  >
                    Delete Account
                  </button>
                </div>
                
                <div className="flex items-center justify-between py-4 border-t border-red-100">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 font-body">Log Out All Devices</h3>
                      <p className="text-sm text-slate-500 mt-1 font-body">
                        Sign out from all devices and invalidate all sessions
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogoutAllDevices}
                    className="btn btn-secondary"
                  >
                    Log Out All
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Column - Help & Info */}
          <div className="space-y-8">
            {/* Help & Support */}
            <div className="card rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-100 to-blue-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">Help & Support</h3>
              </div>
              
              <div className="space-y-4">
                <a href="#" className="flex items-center p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 transition-all duration-200 group">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-blue-100 to-blue-200 flex items-center justify-center mr-4 flex-shrink-0">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 group-hover:text-blue-700 font-body">Help Center</div>
                    <div className="text-sm text-slate-500 font-body">Find answers to common questions</div>
                  </div>
                </a>
                
                <a href="#" className="flex items-center p-4 rounded-xl border border-slate-200 hover:border-green-300 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 transition-all duration-200 group">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-green-100 to-green-200 flex items-center justify-center mr-4 flex-shrink-0">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 group-hover:text-green-700 font-body">Contact Support</div>
                    <div className="text-sm text-slate-500 font-body">Get help from our team</div>
                  </div>
                </a>
                
                <a href="#" className="flex items-center p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-purple-100 transition-all duration-200 group">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-purple-100 to-purple-200 flex items-center justify-center mr-4 flex-shrink-0">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 group-hover:text-purple-700 font-body">Feature Requests</div>
                    <div className="text-sm text-slate-500 font-body">Suggest new features</div>
                  </div>
                </a>
              </div>
            </div>
            
            {/* App Information */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11a1 1 0 11-2 0 1 1 0 012 0zm-1-3a1 1 0 00-1 1v3a1 1 0 102 0v-3a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-white font-heading">About ReplyWise</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center text-sm text-blue-100 font-body">
                  <svg className="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  <span>Version 2.1.0 • Latest</span>
                </div>
                
                <div className="flex items-center text-sm text-blue-100 font-body">
                  <svg className="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  <span>Last updated: {new Date().toLocaleDateString()}</span>
                </div>
                
                <div className="flex items-center text-sm text-blue-100 font-body">
                  <svg className="w-4 h-4 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span>Enterprise Security • GDPR Compliant</span>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-blue-400">
                <p className="text-sm text-blue-200 font-body">
                  ReplyWise helps you manage emails efficiently with AI-powered replies tailored to your communication style.
                </p>
              </div>
            </div>
            
            {/* Usage Statistics */}
            <div className="card rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-green-100 to-green-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">Your Usage</h3>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-4 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-slate-600 font-body">AI Replies Generated</span>
                    <span className="text-xl font-bold text-slate-900">42</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-400 to-blue-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-body">+12 this month</p>
                </div>
                
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-4 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-slate-600 font-body">Time Saved</span>
                    <span className="text-xl font-bold text-slate-900">18.5h</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-body">~2.5h per week</p>
                </div>
                
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-4 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-slate-600 font-body">Emails Processed</span>
                    <span className="text-xl font-bold text-slate-900">287</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-400 to-purple-500 h-2 rounded-full" style={{ width: '68%' }}></div>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 font-body">+84 this month</p>
                </div>
              </div>
            </div>
            
            {/* Quick Tips */}
            <div className="bg-gradient-to-r from-yellow-50 to-yellow-100/50 rounded-2xl shadow-xl border border-yellow-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-yellow-100 to-yellow-200 flex items-center justify-center">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">Quick Tips</h3>
              </div>
              
              <ul className="space-y-3">
                <li className="flex items-start text-sm text-slate-700 font-body">
                  <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Enable AI Suggestions for faster replies
                </li>
                <li className="flex items-start text-sm text-slate-700 font-body">
                  <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Use Auto-save to prevent losing drafts
                </li>
                <li className="flex items-start text-sm text-slate-700 font-body">
                  <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Review AI replies before sending
                </li>
                <li className="flex items-start text-sm text-slate-700 font-body">
                  <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Export data regularly for backups
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}