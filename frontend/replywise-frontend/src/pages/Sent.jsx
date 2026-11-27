import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";import Navbar from "../components/Navbar";import api from "../services/api";
import { toast } from "react-toastify";

const Sent = () => {
  const { user, checkGmailStatus } = useAuth();
  const navigate = useNavigate();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gmailStatus, setGmailStatus] = useState({ connected: false });
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchSent();
  }, []);

  const fetchSent = async () => {
    setLoading(true);
    try {
      const status = await checkGmailStatus();
      setGmailStatus(status);

      if (!status.connected) {
        setLoading(false);
        return;
      }

      const response = await api.get("/email/gmail/sent");
      const emailList = response.data.emails || [];
      setEmails(emailList);
    } catch (error) {
      console.error("Error fetching sent emails:", error);
      toast.error("Failed to load sent emails");
      setEmails([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(parseInt(dateString));
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;

      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  if (!gmailStatus.connected) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="container py-12 text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Sent</h1>
          <p className="text-slate-600 mb-6">
            Connect your Gmail account to view your sent emails.
          </p>
          <Link to="/connect-gmail" className="btn btn-primary">
            Connect Gmail
          </Link>
        </div>
      </div>
    );
  }

  const filteredEmails = emails.filter((email) => {
    const query = searchQuery.toLowerCase();
    return (
      !searchQuery ||
      (email.to && email.to.toLowerCase().includes(query)) ||
      (email.subject && email.subject.toLowerCase().includes(query)) ||
      (email.snippet && email.snippet.toLowerCase().includes(query))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-slate-900">Sent</h1>
            <Link to="/compose" className="btn btn-primary">
              ✉️ Compose
            </Link>
          </div>

          {/* Search Bar */}
          <div>
            <input
              type="text"
              placeholder="Search sent emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-8">
        {loading ? (
          <div className="flex-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
              <p className="text-slate-600">Loading sent emails...</p>
            </div>
          </div>
        ) : filteredEmails.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-5xl mb-4">📤</div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              No sent emails
            </h3>
            <p className="text-slate-600 mb-6">
              {searchQuery
                ? "No sent emails match your search"
                : "Your sent emails will appear here"}
            </p>
            <Link to="/compose" className="btn btn-primary inline-block">
              Send Email
            </Link>
          </div>
        ) : (
          <div className="email-list">
            {filteredEmails.map((email) => (
              <div key={email.id} className="email-item">
                <div className="email-avatar bg-gradient-to-br from-success-400 to-success-600">
                  ✓
                </div>
                <div className="email-item-content">
                  <div className="email-sender">
                    To: {email.to || "Unknown"}
                  </div>
                  <div className="email-subject">
                    {email.subject || "No Subject"}
                  </div>
                  <div className="email-preview">
                    {email.snippet || "No preview available"}
                  </div>
                </div>
                <div className="email-date">
                  {formatDate(email.internalDate || email.date)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sent;
