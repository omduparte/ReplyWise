import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Navbar from "../components/Navbar";
import axios from "axios";

const Profile = () => {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");

  const [formOptions, setFormOptions] = useState({
    designations: [],
    industries: [],
    communication_styles: [],
    preferred_tones: [],
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
    designation: "",
    company: "",
    industry: "",
    communication_style: "",
    preferred_tone: "",
  });

  useEffect(() => {
    if (!authUser) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await axios.get("http://localhost:8000/api/users/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        setUser(response.data.data);
        setFormData({
          name: response.data.data.name || "",
          email: response.data.data.email || "",
          phone_number: response.data.data.phone_number || "",
          designation: response.data.data.designation || "",
          company: response.data.data.company || "",
          industry: response.data.data.industry || "",
          communication_style: response.data.data.communication_style || "",
          preferred_tone: response.data.data.preferred_tone || "",
        });
      } catch (err) {
        setError(err.message);
      }
    };

    const fetchFormOptions = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await axios.get("http://localhost:8000/api/form-options", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFormOptions(response.data.data);
      } catch (err) {
        console.error("Error fetching form options:", err);
      }
    };

    Promise.all([fetchProfile(), fetchFormOptions()]).then(() => {
      setLoading(false);
    });
  }, [authUser, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const token = localStorage.getItem("access_token");
      await axios.put("http://localhost:8000/api/users/profile", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccess(true);
      setUser({ ...user, ...formData });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
        designation: user.designation || "",
        company: user.company || "",
        industry: user.industry || "",
        communication_style: user.communication_style || "",
        preferred_tone: user.preferred_tone || "",
      });
    }
  };

  const getStyleDescription = (style) => {
    const descriptions = {
      professional: "Formal and business-appropriate tone",
      casual: "Friendly and conversational tone",
      technical: "Detailed and technically precise",
      creative: "Imaginative and expressive",
    };
    return descriptions[style] || style;
  };

  const getToneDescription = (tone) => {
    const descriptions = {
      concise: "Short and to the point",
      detailed: "Comprehensive and thorough",
      warm: "Friendly and welcoming",
      neutral: "Objective and balanced",
      urgent: "Fast-paced and action-oriented",
    };
    return descriptions[tone] || tone;
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-16">
          <div className="text-center">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-blue-200 rounded-full"></div>
              <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
            </div>
            <p className="text-slate-600 mt-4">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="min-h-screen bg-slate-50 pt-16">
        <div className="max-w-screen-2xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-8">
          {/* Header */}
          <div className="mb-8 relative">
            <div className="relative">
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors mb-4"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back
              </button>
            </div>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
              Profile updated successfully!
            </div>
          )}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              {error}
            </div>
          )}

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Emails Analyzed</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">247</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-50 to-green-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Replies Generated</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">156</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover-lift">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Time Saved</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">42h</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Accuracy Rate</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">94%</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Left Column - Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* User Card */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold mb-4">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{user?.name}</h3>
                  <p className="text-sm text-slate-600 mt-1">{user?.email}</p>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
                <nav className="space-y-2">
                  <button
                    onClick={() => setActiveTab("personal")}
                    className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                      activeTab === "personal"
                        ? "bg-blue-600 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Personal
                  </button>
                  
                  <button
                    onClick={() => setActiveTab("professional")}
                    className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                      activeTab === "professional"
                        ? "bg-purple-600 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Professional
                  </button>
                  
                  <button
                    onClick={() => setActiveTab("communication")}
                    className={`w-full flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                      activeTab === "communication"
                        ? "bg-green-600 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    Communication
                  </button>
                </nav>
              </div>
            </div>

            {/* Right Column - Profile Form */}
            <div className="lg:col-span-3 space-y-6">
              {/* Form Header */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900">Edit Your Profile</h2>
                    <p className="text-slate-600 mt-1 text-sm">Update your information and preferences</p>
                  </div>
                  
                  <div className="flex items-center justify-start md:justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors shadow-sm"
                    >
                      Reset
                    </button>
                    
                    <button
                      type="submit"
                      form="profile-form"
                      disabled={saving}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm transition-colors disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Form */}
              <form id="profile-form" onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                  <div className="mb-8 pb-6 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900">Personal Information</h3>
                    <p className="text-sm text-slate-600 mt-0.5">Your basic contact details</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-900 mb-2">Full Name <span className="text-red-500">*</span></label>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          required
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                          placeholder="John Doe"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-900 mb-2">Email Address</label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          disabled
                          className="w-full px-4 py-2.5 bg-slate-50 border border-gray-300 rounded-lg text-slate-500 cursor-not-allowed"
                        />
                        <p className="text-xs text-slate-500 mt-1.5">Email cannot be changed</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-900 mb-2">Phone Number</label>
                      <input
                        id="phone_number"
                        name="phone_number"
                        type="tel"
                        value={formData.phone_number}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Information Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                  <div className="mb-8 pb-6 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900">Professional Information</h3>
                    <p className="text-sm text-slate-600 mt-0.5">Your work and career details</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-900 mb-2">Designation</label>
                        <select
                          id="designation"
                          name="designation"
                          value={formData.designation}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                        >
                          <option key="default">Select your designation</option>
                          {formOptions.designations?.map(designation => (
                            <option key={designation} value={designation}>
                              {designation.charAt(0).toUpperCase() + designation.slice(1)}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-900 mb-2">Company/Organization</label>
                        <input
                          id="company"
                          name="company"
                          type="text"
                          value={formData.company}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                          placeholder="Your company name"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-900 mb-2">Industry</label>
                      <select
                        id="industry"
                        name="industry"
                        value={formData.industry}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                      >
                        <option key="default">Select your industry</option>
                        {formOptions.industries?.map(industry => (
                          <option key={industry} value={industry}>
                            {industry.charAt(0).toUpperCase() + industry.slice(1).replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Communication Preferences Section */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                  <div className="mb-8 pb-6 border-b border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-900">Communication Preferences</h3>
                    <p className="text-sm text-slate-600 mt-0.5">Customize how AI generates your emails</p>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Communication Style */}
                    <div>
                      <h4 className="text-base font-semibold text-slate-900 mb-4">Communication Style</h4>
                      <div className="space-y-3">
                        {formOptions.communication_styles?.map(style => (
                          <label 
                            key={style} 
                            className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              formData.communication_style === style
                                ? "border-indigo-500 bg-indigo-50"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="communication_style"
                              value={style}
                              checked={formData.communication_style === style}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <div className={`flex items-center justify-center w-5 h-5 rounded-full border-2 mr-3 mt-0.5 flex-shrink-0 ${
                              formData.communication_style === style
                                ? "border-indigo-500 bg-indigo-500"
                                : "border-slate-300"
                            }`}>
                              {formData.communication_style === style && (
                                <div className="w-2 h-2 rounded-full bg-white"></div>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-slate-900 capitalize">{style}</p>
                              <p className="text-sm text-slate-600 mt-1">{getStyleDescription(style)}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    {/* Preferred Tone */}
                    <div>
                      <h4 className="text-base font-semibold text-slate-900 mb-4">Preferred Tone</h4>
                      <div className="space-y-3">
                        {formOptions.preferred_tones?.map(tone => (
                          <label 
                            key={tone}
                            className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                              formData.preferred_tone === tone
                                ? "border-indigo-500 bg-indigo-50"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="preferred_tone"
                              value={tone}
                              checked={formData.preferred_tone === tone}
                              onChange={handleChange}
                              className="sr-only"
                            />
                            <div className={`flex items-center justify-center w-5 h-5 rounded-full border-2 mr-3 mt-0.5 flex-shrink-0 ${
                              formData.preferred_tone === tone
                                ? "border-indigo-500 bg-indigo-500"
                                : "border-slate-300"
                            }`}>
                              {formData.preferred_tone === tone && (
                                <div className="w-2 h-2 rounded-full bg-white"></div>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-slate-900 capitalize">{tone}</p>
                              <p className="text-sm text-slate-600 mt-1">{getToneDescription(tone)}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Preview Card */}
                  <div className="mt-8 p-6 bg-gradient-to-r from-slate-50 to-slate-100/50 rounded-2xl border border-slate-200">
                    <h4 className="text-lg font-semibold text-slate-900 mb-4">AI Assistant Preview</h4>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-slate-700">Your AI assistant will generate replies with a <span className="font-semibold text-blue-600">{formData.preferred_tone}</span> tone and <span className="font-semibold text-blue-600">{formData.communication_style}</span> style.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* AI Training Progress */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">AI Training Progress</h3>
                        <p className="text-sm text-slate-600">Your assistant is learning your style</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-slate-900">Style Adaptation</p>
                          <p className="text-xs text-slate-500">Matches your communication style</p>
                        </div>
                        <div className="text-lg font-bold text-green-600">85%</div>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-slate-900">Tone Accuracy</p>
                          <p className="text-xs text-slate-500">Captures your preferred tone</p>
                        </div>
                        <div className="text-lg font-bold text-blue-600">92%</div>
                      </div>
                    </div>
                  </div>

                  {/* Account Information */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">Account Information</h3>
                        <p className="text-sm text-slate-600">Your account details and status</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            user?.gmail_connected ? "bg-green-100" : "bg-red-100"
                          }`}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">Gmail Connection</p>
                            <p className="text-xs text-slate-500">Email integration status</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          user?.gmail_connected ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}>
                          {user?.gmail_connected ? "Connected" : "Not Connected"}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 bg-slate-50 rounded-xl">
                          <p className="text-xs text-slate-500">Member Since</p>
                          <p className="text-lg font-bold text-slate-900 mt-1">
                            {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}
                          </p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-xl">
                          <p className="text-xs text-slate-500">Account Type</p>
                          <p className="text-lg font-bold text-slate-900 mt-1">Professional</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
