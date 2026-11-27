import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";

const DEFAULT_REPLY =
  "Thank you for your email. I have received your message and will get back to you shortly.";

const REPLY_MODES = [
  {
    value: "professional",
    label: "Professional",
    description: "Polished, formal, and business-ready.",
  },
  {
    value: "friendly",
    label: "Friendly",
    description: "Warm and approachable while staying clear.",
  },
  {
    value: "casual",
    label: "Casual / Normal",
    description: "Natural, simple, and conversational.",
  },
];

function decodeHtmlEntities(value) {
  if (!value || typeof window === "undefined") return value || "";
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
}

export function cleanEmailMessage(rawMessage) {
  if (!rawMessage) return "";

  let text = String(rawMessage)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, " ");

  text = decodeHtmlEntities(text)
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\bwww\.\S+\b/gi, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  const blockedPatterns = [
    /unsubscribe/i,
    /manage preferences/i,
    /email preferences/i,
    /privacy policy/i,
    /view in browser/i,
    /click here/i,
    /all rights reserved/i,
    /this email was sent to/i,
    /mailing address/i,
    /forward to a friend/i,
    /sent from my iphone/i,
    /sent from my mobile/i,
  ];

  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => {
      if (line.length < 2) return false;
      if (blockedPatterns.some((pattern) => pattern.test(line))) return false;
      if (/^https?:\/\//i.test(line)) return false;
      if (/^[A-Za-z0-9+/_=-]{40,}$/.test(line)) return false;
      return true;
    });

  const deduped = [];
  const seen = new Set();
  for (const line of lines) {
    const normalized = line.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    deduped.push(line);
  }

  const paragraphs = [];
  let currentParagraph = [];

  for (const line of deduped) {
    const isLikelyHeading =
      line.endsWith(":") ||
      /^(from|to|subject|date|dear|hello|hi)\b/i.test(line);

    if (isLikelyHeading && currentParagraph.length) {
      paragraphs.push(currentParagraph.join(" "));
      currentParagraph = [];
    }

    currentParagraph.push(line);

    if (line.length > 180 || /[.!?]$/.test(line)) {
      paragraphs.push(currentParagraph.join(" "));
      currentParagraph = [];
    }
  }

  if (currentParagraph.length) {
    paragraphs.push(currentParagraph.join(" "));
  }

  return paragraphs.join("\n\n").trim();
}

function formatDate(dateString) {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateString;
  }
}

function getSenderName(email) {
  const sender = email?.from || "";
  return sender.split("<")[0].trim() || "Unknown sender";
}

function getSenderInitial(email) {
  return getSenderName(email).charAt(0).toUpperCase() || "?";
}

export default function ReplyInterface() {
  const { emailId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [email, setEmail] = useState(null);
  const [generatedReply, setGeneratedReply] = useState("");
  const [editedReply, setEditedReply] = useState("");
  const [replyMode, setReplyMode] = useState("professional");
  const [customInstructions, setCustomInstructions] = useState("");
  const [isEditing, setIsEditing] = useState(true);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [uploadingDocuments, setUploadingDocuments] = useState(false);

  useEffect(() => {
    if (!user) return;
    const preferred = (user.preferred_tone || "").toLowerCase();
    if (preferred.includes("friend")) {
      setReplyMode("friendly");
    } else if (preferred.includes("casual") || preferred.includes("normal")) {
      setReplyMode("casual");
    } else {
      setReplyMode("professional");
    }
  }, [user]);

  const cleanedMessage = useMemo(() => {
    return cleanEmailMessage(email?.body || email?.snippet || "");
  }, [email]);

  const wordCount = editedReply.trim() ? editedReply.trim().split(/\s+/).length : 0;

  const panelClass =
    "rounded-[28px] border border-slate-200/80 bg-white/92 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur";
  const subtleButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50";
  const primaryButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

  const generateAIReply = async (emailData) => {
    const currentEmail = emailData || email;
    if (!currentEmail) return;

    const cleaned = cleanEmailMessage(currentEmail.body || currentEmail.snippet || "");

    try {
      setRegenerating(true);

      const payload = {
        email_id: emailId,
        message: cleaned,
        subject: currentEmail.subject || "",
        reply_mode: replyMode,
        custom_instructions: customInstructions.trim() || "",
        email_content: cleaned,
      };

      const replyResponse = await api.post("/gmail/generate-reply", payload);
      const newReply = replyResponse.data.generated_reply || DEFAULT_REPLY;

      setGeneratedReply(newReply);
      setEditedReply(newReply);
      toast.success("AI reply generated successfully.");
    } catch (err) {
      console.error("Error generating AI reply:", err);
      toast.error(err.response?.data?.message || "Failed to generate AI reply.");
      setGeneratedReply(DEFAULT_REPLY);
      setEditedReply(DEFAULT_REPLY);
    } finally {
      setRegenerating(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchEmailDetails = async () => {
      try {
        setLoading(true);
        const emailResponse = await api.get(`/gmail/email/${emailId}`);
        const fetchedEmail = emailResponse.data;
        setEmail(fetchedEmail);

        if (location.state?.generatedReply) {
          setGeneratedReply(location.state.generatedReply);
          setEditedReply(location.state.generatedReply);
          setLoading(false);
          return;
        }

        await generateAIReply(fetchedEmail);
      } catch (err) {
        console.error("Error fetching email:", err);
        toast.error("Failed to load email. Please try again.");
        setGeneratedReply(DEFAULT_REPLY);
        setEditedReply(DEFAULT_REPLY);
        setLoading(false);
      }
    };

    fetchEmailDetails();
  }, [emailId, location.state]);

  const handleSaveDraft = async () => {
    if (!editedReply.trim()) {
      toast.error("Draft cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      await api.post("/gmail/save-draft", {
        email_id: emailId,
        reply_text: editedReply,
      });
      toast.success("Draft saved successfully.");
    } catch (err) {
      console.error("Error saving draft:", err);
      toast.error("Failed to save draft. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSendEmail = async () => {
    if (!editedReply.trim()) {
      toast.error("Reply cannot be empty.");
      return;
    }

    try {
      setSending(true);

      if (uploadedDocuments.length > 0) {
        await api.post("/email/gmail/send-enhanced", {
          email_id: emailId,
          reply_text: editedReply,
          attachments: uploadedDocuments.map((file) => file.id),
        });
      } else {
        await api.post("/gmail/send", {
          email_id: emailId,
          reply_text: editedReply,
        });
      }

      toast.success("Email sent successfully.");
      setTimeout(() => navigate("/dashboard"), 1200);
    } catch (err) {
      console.error("Error sending email:", err);
      toast.error("Failed to send email. Please try again.");
      setSending(false);
    }
  };

  const handleDocumentUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const formData = new FormData();
    formData.append("email_id", emailId);
    files.forEach((file) => formData.append("files", file));

    try {
      setUploadingDocuments(true);
      const response = await api.post("/email/gmail/upload-attachments", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const uploadedFiles = response.data.files || [];
      setUploadedDocuments((prev) => [...prev, ...uploadedFiles]);
      toast.success(
        uploadedFiles.length === 1
          ? "Document uploaded successfully."
          : `${uploadedFiles.length} documents uploaded successfully.`
      );
    } catch (err) {
      console.error("Error uploading documents:", err);
      toast.error("Failed to upload document. Please try again.");
    } finally {
      setUploadingDocuments(false);
      event.target.value = "";
    }
  };

  const handleRemoveDocument = (documentId) => {
    setUploadedDocuments((prev) => prev.filter((file) => file.id !== documentId));
    toast.success("Document removed.");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#dbeafe_0%,#f8fafc_36%,#f8fafc_100%)] pt-16">
        <div className="text-center">
          <div className="spinner animate-spin mx-auto" />
          <p className="mt-6 text-sm font-medium text-slate-700 font-body">
            Loading email and preparing your reply
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dbeafe_0%,#f8fafc_34%,#eef2ff_100%)] pt-20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-[32px] border border-white/70 bg-white/70 p-6 shadow-[0_20px_60px_rgba(148,163,184,0.18)] backdrop-blur">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <button
                onClick={() => navigate(-1)}
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Inbox
              </button>

              <div className="mb-4 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                AI Reply Workspace
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 font-heading">
                Write clearer replies with less effort
              </h1>
              <p className="mt-3 text-base leading-7 text-slate-600 font-body">
                Review the original message, guide the tone, and send a polished reply from one clean workspace.
              </p>
              <p className="mt-3 text-sm text-slate-500 font-body">
                Replying to <span className="font-semibold text-slate-900">{getSenderName(email)}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                AI generated draft
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                Edit before send
              </span>
              <button
                onClick={() => generateAIReply()}
                disabled={regenerating}
                className={primaryButtonClass}
              >
                {regenerating ? (
                  <>
                    <div className="spinner-sm" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Regenerate Reply
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(360px,48%)_minmax(0,52%)] lg:items-start">
          <section className={`${panelClass} md:sticky md:top-24 p-6`}>
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Received Email</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-900 font-heading">Incoming message</h2>
                  <p className="mt-1 text-sm text-slate-500 font-body">{formatDate(email?.date)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200 text-lg font-bold text-slate-700">
                    {getSenderInitial(email)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900 font-body">{getSenderName(email)}</p>
                    <p className="truncate text-sm text-slate-500 font-body">{email?.from}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 font-body">Subject</p>
                  <p className="text-lg font-semibold text-slate-900 font-body">{email?.subject || "No subject"}</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400 font-body">Message</p>
                  <div className="max-h-[28rem] overflow-y-auto pr-1">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700 font-body">
                      {cleanedMessage || "No content available"}
                    </p>
                  </div>
                </div>

                {email?.has_attachments && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 font-body">
                    This email includes attachments.
                  </div>
                )}
              </div>
          </section>

          <section className={`${panelClass} flex min-h-[760px] flex-col overflow-hidden`}>
            <div className="border-b border-slate-200 bg-slate-50/80 p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Preparing to Send</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900 font-heading">Reply draft</h2>
                    <p className="mt-1 text-sm text-slate-600 font-body">
                      {wordCount} words, {editedReply.length} characters
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        isEditing ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {isEditing ? "Editing" : "Preview"}
                    </span>
                    <button
                      onClick={() => generateAIReply()}
                      disabled={regenerating}
                      className={subtleButtonClass}
                    >
                      {regenerating ? "Regenerating..." : "Regenerate"}
                    </button>
                    <button
                      onClick={() => setIsEditing((value) => !value)}
                      className={subtleButtonClass}
                    >
                      {isEditing ? "Preview" : "Edit"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {REPLY_MODES.map((mode) => {
                    const active = replyMode === mode.value;
                    return (
                      <button
                        key={mode.value}
                        type="button"
                        onClick={() => setReplyMode(mode.value)}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col overflow-hidden p-6">
              <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
                <div>
                  <label
                    htmlFor="custom-instructions"
                    className="mb-2 block text-sm font-medium text-slate-700 font-body"
                  >
                    Custom Instructions
                  </label>
                  <textarea
                    id="custom-instructions"
                    value={customInstructions}
                    onChange={(e) => setCustomInstructions(e.target.value)}
                    placeholder='Examples: "Keep it short", "Add apology", "Ask for deadline"'
                    className="min-h-[120px] w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
                    rows={4}
                  />
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4">
                  <div className="flex flex-col gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 font-body">Attachments to send</p>
                      <p className="mt-1 text-sm text-slate-500 font-body">
                        Add files that should go out with this reply.
                      </p>
                    </div>

                    <label className={`${primaryButtonClass} w-full`}>
                      {uploadingDocuments ? "Uploading..." : "Choose Files"}
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleDocumentUpload}
                        disabled={uploadingDocuments}
                      />
                    </label>
                  </div>

                  {uploadedDocuments.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {uploadedDocuments.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900 font-body">{file.name}</p>
                            <p className="text-xs text-slate-500 font-body">
                              {file.type || "Document"} • {Math.max(1, Math.round((file.size || 0) / 1024))} KB
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveDocument(file.id)}
                            className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-slate-200 bg-white">
                <textarea
                  value={editedReply}
                  onChange={(e) => setEditedReply(e.target.value)}
                  disabled={!isEditing}
                  placeholder="Type your reply here..."
                  className={`min-h-[360px] w-full flex-1 resize-none rounded-t-2xl px-5 py-4 text-sm leading-7 outline-none transition ${
                    isEditing
                      ? "bg-white text-slate-800 focus:ring-0"
                      : "bg-slate-50 text-slate-500"
                  }`}
                />

                <div className="border-t border-slate-200 px-5 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Signature</p>
                  <div className="mt-3 text-sm leading-6 text-slate-600 font-body">
                    <p className="font-semibold text-slate-900">{user?.name || getSenderName({ from: user?.email || "" })}</p>
                    <p>{user?.email || ""}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 border-t border-slate-200 bg-white/95 p-5 backdrop-blur">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setEditedReply(generatedReply)}
                    disabled={!isEditing}
                    className={`${subtleButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(editedReply)}
                    className={subtleButtonClass}
                  >
                    Copy
                  </button>
                  <button
                    onClick={handleSaveDraft}
                    disabled={saving || !isEditing || !editedReply.trim()}
                    className={`${subtleButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {saving ? "Saving..." : "Save Draft"}
                  </button>
                </div>

                <button
                  onClick={handleSendEmail}
                  disabled={sending || !editedReply.trim()}
                  className={`${primaryButtonClass} min-w-[170px] bg-emerald-600 hover:bg-emerald-700`}
                >
                  {sending ? (
                    <>
                      <div className="spinner-sm" />
                      Sending...
                    </>
                  ) : uploadedDocuments.length > 0 ? (
                    `Send with ${uploadedDocuments.length} file${uploadedDocuments.length > 1 ? "s" : ""}`
                  ) : (
                    "Send Reply"
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
