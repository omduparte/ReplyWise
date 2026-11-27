import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

const toneOptions = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'formal', label: 'Formal' },
  { value: 'casual', label: 'Casual' }
];

export default function ComposeEmail() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [intent, setIntent] = useState('');
  const [tone, setTone] = useState('professional');

  const [generatedBody, setGeneratedBody] = useState('');
  const [editedBody, setEditedBody] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [attachments, setAttachments] = useState([]);

  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);

  const isFormValid = recipient && subject && intent && tone;

  const panelClass =
    'rounded-[28px] border border-slate-200/80 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur';
  const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100';

  const handleGenerateEmail = async () => {
    if (!isFormValid) {
      toast.error('Please fill in all required fields');
      return;
    }

    setGenerating(true);

    try {
      const response = await api.post('/email/compose', {
        recipient,
        subject,
        intent,
        tone
      });

      if (response.data.body) {
        setGeneratedBody(response.data.body);
        setEditedBody(response.data.body);
        setIsEditing(true);
        toast.success('Email generated successfully');
      }
    } catch (error) {
      console.error('Error generating email:', error);
      toast.error('Failed to generate email');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!editedBody.trim()) {
      toast.error('Email body cannot be empty');
      return;
    }

    setSaving(true);

    try {
      const response = await api.post('/email/draft/save', {
        recipient,
        subject,
        body: editedBody,
        intent,
        tone
      });

      if (response.data.status === 'success') {
        toast.success('Draft saved successfully');
      }
    } catch (error) {
      console.error('Error saving draft:', error);
      toast.error('Failed to save draft');
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length + attachments.length > 5) {
      toast.error('Maximum 5 attachments allowed');
      return;
    }

    const newAttachments = files.map((file) => ({
      file,
      name: file.name,
      size: (file.size / 1024).toFixed(2),
      id: Math.random().toString(36).slice(2, 11)
    }));

    setAttachments([...attachments, ...newAttachments]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    toast.success(`${files.length} file(s) added`);
  };

  const handleRemoveAttachment = (id) => {
    setAttachments(attachments.filter((att) => att.id !== id));
  };

  const handleSendEmail = async () => {
    if (!editedBody.trim()) {
      toast.error('Email body cannot be empty');
      return;
    }

    if (!recipient || !subject) {
      toast.error('Recipient and subject are required');
      return;
    }

    setSending(true);

    try {
      const formData = new FormData();
      formData.append('recipient', recipient);
      formData.append('subject', subject);
      formData.append('body', editedBody);

      attachments.forEach((attachment) => {
        formData.append('files', attachment.file);
      });

      const response = await api.post('/email/send-composed', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.status === 'success') {
        toast.success('Email sent successfully');
        setRecipient('');
        setSubject('');
        setIntent('');
        setTone('professional');
        setGeneratedBody('');
        setEditedBody('');
        setIsEditing(false);
        setAttachments([]);

        setTimeout(() => {
          navigate('/sent');
        }, 1500);
      }
    } catch (error) {
      console.error('Error sending email:', error);
      toast.error('Failed to send email');
    } finally {
      setSending(false);
    }
  };

  const handleReset = () => {
    setRecipient('');
    setSubject('');
    setIntent('');
    setTone('professional');
    setGeneratedBody('');
    setEditedBody('');
    setIsEditing(false);
    setAttachments([]);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#dbeafe_0%,#f8fafc_34%,#f8fafc_100%)] pt-24 pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="group mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
          >
            <svg
              className="h-4 w-4 transition-transform group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Dashboard
          </button>

          <div className="flex flex-col gap-6 rounded-[32px] border border-white/60 bg-white/70 p-6 shadow-[0_20px_70px_rgba(148,163,184,0.18)] backdrop-blur lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
                AI Compose Workspace
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
                Create polished emails with a smoother writing flow
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                Build the brief, generate a draft, refine the message, and send it from one focused workspace.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                AI-assisted drafting
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                Up to 5 attachments
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                Draft and send workflow
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[380px_minmax(0,1fr)]">
          <div>
            <div className={`${panelClass} sticky top-24 space-y-6 p-6`}>
              <div className="border-b border-slate-200 pb-5">
                <p className="text-sm font-semibold text-slate-900">Compose Details</p>
                <p className="mt-1 text-sm text-slate-500">
                  Fill in the details below to generate a strong first draft.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  placeholder="recipient@example.com"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Subject *
                </label>
                <input
                  type="text"
                  placeholder="Email subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900">
                  Email Intent / Purpose *
                </label>
                <textarea
                  placeholder="What do you want to communicate? For example: request a meeting, follow up on a proposal, or send feedback."
                  value={intent}
                  onChange={(e) => setIntent(e.target.value)}
                  rows="5"
                  className={`${inputClass} min-h-[132px] resize-none`}
                />
                <p className="mt-2 text-xs text-slate-500">
                  Required to generate your email draft.
                </p>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-900">
                  Tone *
                </label>
                <div className="flex flex-wrap gap-3">
                  {toneOptions.map((option) => {
                    const isSelected = tone === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setTone(option.value)}
                        className={`min-w-[120px] rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label className="block text-sm font-semibold text-slate-900">
                    Attachments
                  </label>
                  <span className="text-xs font-medium text-slate-500">{attachments.length}/5 files</span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Upload files
                </button>
                <p className="mt-2 text-xs text-slate-500">
                  Optional files will be included when you send the email.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateEmail}
                disabled={!isFormValid || generating}
                className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    Generate Email
                  </>
                )}
              </button>

              {generatedBody && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full rounded-2xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Reset and Start Over
                </button>
              )}
            </div>
          </div>

          <div>
            {!isEditing ? (
              <div className="hidden lg:block" />
            ) : (
              <div className="space-y-6">
                <div className={`${panelClass} p-8`}>
                  <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                        Generated Draft
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold text-slate-900">Review and personalize</h2>
                    </div>
                    <div className="space-y-2 text-sm text-slate-600">
                      <p><strong>To:</strong> {recipient}</p>
                      <p><strong>Subject:</strong> {subject}</p>
                    </div>
                  </div>

                  <textarea
                    value={editedBody}
                    onChange={(e) => setEditedBody(e.target.value)}
                    rows="16"
                    className="min-h-[360px] w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 font-mono text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <p className="mt-3 text-xs text-slate-500">
                    Refine the AI draft here before saving it as a draft or sending it.
                  </p>
                </div>

                {attachments.length > 0 && (
                  <div className={`${panelClass} border-2 border-slate-200 p-6`}>
                    <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-900">
                      <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.414a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      Attachments ({attachments.length}/5)
                    </h4>
                    <div className="space-y-2">
                      {attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <svg className="h-5 w-5 flex-shrink-0 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-slate-900">{att.name}</p>
                              <p className="text-xs text-slate-500">{att.size} KB</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveAttachment(att.id)}
                            className="ml-2 flex-shrink-0 rounded-full p-2 text-red-600 transition hover:bg-red-50"
                          >
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={handleGenerateEmail}
                    disabled={!isFormValid || generating}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generating ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                        Regenerating...
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                        Regenerate
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={!editedBody.trim() || saving}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-slate-900"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Save Draft
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleSendEmail}
                    disabled={!editedBody.trim() || sending}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                  >
                    {sending ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                          />
                        </svg>
                        Send Email
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
