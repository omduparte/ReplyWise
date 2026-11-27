// import { useAuth } from "../hooks/useAuth";
// import { Link, useNavigate  } from "react-router-dom";
// import { useEffect } from "react";

// export default function Home() {
//   const { user, loading  } = useAuth();
//   const navigate = useNavigate();

//  useEffect(() => {
//     if (!loading && user) {
//       // If user is logged in, show them the dashboard view
//       // We'll stay on same page but show different content
//     }
//   }, [user, loading, navigate]);

//   if (loading) {
//     // In Home.jsx return statement:
//     return (
//       <div className="page-container">
//         <div className="container">
//           <div className="text-center">
//             <h1 className="mb-2">Welcome to ReplyWise</h1>
//             <p className="mb-4 subtitle">
//               AI-powered email replies. Faster. Smarter.
//             </p>
            
//             {user ? (
//               // LOGGED IN VIEW
//               <div className="card" style={{ maxWidth: "800px", margin: "2rem auto" }}>
//                 <h3 className="mb-3">Welcome back, {user.name || user.email}!</h3>
//                 <p className="mb-4">Manage your emails efficiently</p>
                
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
//                   <Link to="/inbox" className="card hover:shadow-lg transition-shadow">
//                     <h4 className="mb-2">📥 Inbox</h4>
//                     <p>View and manage your emails</p>
//                   </Link>
                  
//                   <Link to="/connect-gmail" className="card hover:shadow-lg transition-shadow">
//                     <h4 className="mb-2">🔗 Gmail Connection</h4>
//                     <p>Connect or manage Gmail account</p>
//                   </Link>
                  
//                   <Link to="/profile" className="card hover:shadow-lg transition-shadow">
//                     <h4 className="mb-2">👤 Profile</h4>
//                     <p>View and edit your profile</p>
//                   </Link>
                  
//                   <div className="card bg-blue-50">
//                     <h4 className="mb-2">🚀 Quick Stats</h4>
//                     <p>Email analytics coming soon</p>
//                   </div>
//                 </div>
                
//                 <div className="text-center">
//                   <p className="text-gray text-sm">
//                     Ready to get started? Connect your Gmail to begin.
//                   </p>
//                   <Link to="/connect-gmail" className="btn btn-primary mt-4">
//                     {user.gmailConnected ? "Manage Connection" : "Connect Gmail"}
//                   </Link>
//                 </div>
//               </div>
//             ) : (
//               // NOT LOGGED IN VIEW (existing code)
//               <div className="card" style={{ maxWidth: "500px", margin: "2rem auto" }}>
//                 <h3 className="mb-3">Get Started</h3>
//                 <p className="mb-4">
//                   Connect your Gmail account and let AI help you write better replies in seconds.
//                 </p>
//                 <div className="flex gap-3 justify-center">
//                   <Link to="/login" className="btn btn-primary">
//                     Login
//                   </Link>
//                   <Link to="/signup" className="btn btn-outline">
//                     Sign Up
//                   </Link>
//                 </div>
//               </div>
//             )}

//             {/* Features grid remains same */}
//             <div className="features-grid">
//               {/* ... existing features ... */}
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }
// }



// Enhanced Home/Landing Page Component with Distinctive Design
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
      
      <div className="absolute inset-0">
        <div className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -top-48 -left-48 animate-blob"></div>
        <div className="absolute w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -bottom-48 -right-48 animate-blob animation-delay-2000"></div>
        <div className="absolute w-96 h-96 bg-pink-500/20 rounded-full blur-3xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-blob animation-delay-4000"></div>
      </div>

      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 home-grid-pattern"></div>
      </div>

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <div className="text-center">
            <div 
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white mb-8 home-badge"
            >
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="font-semibold">Now with AI-Powered Responses</span>
            </div>

            <h1 
              className="text-6xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-tight home-main-title"
            >
              Email Replies,
              <br />
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                Reimagined
              </span>
            </h1>

            <p 
              className="text-xl md:text-2xl text-purple-200 mb-12 max-w-3xl mx-auto leading-relaxed home-subtitle"
            >
              Stop wasting time writing emails. Let AI craft perfect responses in seconds. 
              Professional, personal, and always on-brand.
            </p>

            {user ? (
              <div 
                className="flex flex-col sm:flex-row gap-4 justify-center home-cta-buttons"
              >
                <Link 
                  to="/inbox"
                  className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg font-bold rounded-2xl shadow-2xl hover:shadow-purple-500/50 home-primary-button"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative flex items-center justify-center gap-2">
                    📬 Go to Inbox
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </Link>
                <Link 
                  to="/connect-gmail"
                  className="px-8 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 text-white text-lg font-bold rounded-2xl hover:bg-white/20 transition-all duration-300 home-secondary-button"
                >
                  🔗 Manage Connections
                </Link>
              </div>
            ) : (
              <div 
                className="flex flex-col sm:flex-row gap-4 justify-center home-cta-buttons"
              >
                <Link 
                  to="/signup"
                  className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg font-bold rounded-2xl shadow-2xl hover:shadow-purple-500/50 home-primary-button"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <span className="relative flex items-center justify-center gap-2">
                    Get Started Free
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </Link>
                <Link 
                  to="/login"
                  className="px-8 py-4 bg-white/10 backdrop-blur-md border-2 border-white/20 text-white text-lg font-bold rounded-2xl hover:bg-white/20 transition-all duration-300 home-secondary-button"
                >
                  Sign In
                </Link>
              </div>
            )}

            <div 
              className="mt-16 grid grid-cols-3 gap-8 max-w-3xl mx-auto home-stats"
            >
              {[
                { value: '10K+', label: 'Active Users' },
                { value: '500K+', label: 'Emails Processed' },
                { value: '80%', label: 'Time Saved' }
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-4xl md:text-5xl font-black text-white mb-2 home-stat-value">
                    {stat.value}
                  </div>
                  <div className="text-purple-300 font-medium home-stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-16">
            <h2 
              className="text-4xl md:text-5xl font-black text-white mb-4 home-features-title"
            >
              Why ReplyWise?
            </h2>
            <p className="text-xl text-purple-200 home-features-subtitle">
              Everything you need to master your inbox
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: '🚀',
                title: 'Lightning Fast',
                description: 'Generate AI-powered replies in seconds, not minutes. Save hours every week.',
                color: 'from-blue-500 to-cyan-500'
              },
              {
                icon: '🎯',
                title: 'Context-Aware',
                description: 'AI understands your writing style and adapts to match your tone perfectly.',
                color: 'from-purple-500 to-pink-500'
              },
              {
                icon: '🔒',
                title: 'Secure & Private',
                description: 'Enterprise-grade encryption. Your data is never stored or shared.',
                color: 'from-green-500 to-emerald-500'
              },
              {
                icon: '✨',
                title: 'Smart Suggestions',
                description: 'Get intelligent reply suggestions based on email context and history.',
                color: 'from-orange-500 to-yellow-500'
              },
              {
                icon: '📊',
                title: 'Analytics & Insights',
                description: 'Track your email performance and optimize your communication.',
                color: 'from-red-500 to-pink-500'
              },
              {
                icon: '🎨',
                title: 'Customizable',
                description: 'Tailor responses to your preferences, industry, and communication style.',
                color: 'from-indigo-500 to-purple-500'
              }
            ].map((feature, i) => (
              <div
                key={i}
                className="group p-8 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:-translate-y-2 home-feature-card"
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-xl`}>
                  <span className="text-4xl">{feature.icon}</span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 home-feature-title">
                  {feature.title}
                </h3>
                <p className="text-purple-200 leading-relaxed home-feature-description">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl p-12 md:p-16 text-center shadow-2xl home-cta-section">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-black text-white mb-6 home-cta-title">
                Ready to Transform Your Inbox?
              </h2>
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto home-cta-subtitle">
                Join thousands of professionals who have already supercharged their email workflow.
              </p>
              {!user && (
                <Link 
                  to="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-white text-purple-600 text-lg font-bold rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 home-cta-button"
                >
                  Start Free Today
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}