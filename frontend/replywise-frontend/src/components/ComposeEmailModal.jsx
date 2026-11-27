import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const MODE_OPTIONS = [
  {
    value: "professional",
    label: "Professional",
    description: "Formal and business-ready.",
  },
  {
    value: "friendly",
    label: "Friendly",
    description: "Warm and polite.",
  },
  {
    value: "casual",
    label: "Casual",
    description: "Simple and relaxed.",
  },
];

export default function ComposeEmailModal({ open, onClose }) {
  const [recipient, setRecipient] = useState("");
  const [subject, setSubject] = useState("");
  const [mode, setMode] = useState("professional");
  const [customInstructions, setCustomInstructions] = useState("");
  const [body, setBody] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const resetForm = () => {
    setRecipient("");
    setSubject("");
    setMode("professional");
    setCustomInstructions("");
    setBody("");
    setGenerating(false);
    setSending(false);
    setSavingDraft(false);
  };

  const closeModal = () => {
    resetForm();
    onClose();
  };

  const validateRecipient = () => {
    if (!recipient.trim()) {
      toast.error("Recipient email is required.");
      return false;
    }
    return true;
  };

  const handleGenerate = async () => {
    if (!validateRecipient()) return;

    try {
      setGenerating(true);
      const response = await api.post("/email/generate", {
        recipient: recipient.trim(),
        subject: subject.trim(),
        mode,
        custom_instructions: customInstructions.trim(),
      });

      const generatedBody =
        response.data.body ||
        response.data.generated_email ||
        "Hello,\n\nI wanted to reach out regarding this topic.\n\nThank you.";

      setBody(generatedBody);
      toast.success("Email generated successfully.");
    } catch (error) {
      console.error("Generate email error:", error);
      toast.error("Failed to generate email.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!validateRecipient()) return;
    if (!body.trim()) {
      toast.error("Email body cannot be empty.");
      return;
    }

    try {
      setSavingDraft(true);
      await api.post("/email/draft/save", {
        recipient: recipient.trim(),
        subject: subject.trim(),
        body: body.trim(),
      });
      toast.success("Draft saved successfully.");
    } catch (error) {
      console.error("Save draft error:", error);
      toast.error("Failed to save draft.");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSend = async () => {
    if (!validateRecipient()) return;
    if (!body.trim()) {
      toast.error("Email body cannot be empty.");
      return;
    }

    try {
      setSending(true);
      await api.post("/email/send", {
        recipient: recipient.trim(),
        subject: subject.trim(),
        body: body.trim(),
      });
      toast.success("Email sent successfully.");
      closeModal();
    } catch (error) {
      console.error("Send email error:", error);
      toast.error("Failed to send email.");
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-6 backdrop-blur-sm">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 font-heading">Compose Email</h2>
            <p className="mt-1 text-sm text-slate-500 font-body">
              Create a new AI-assisted email, edit it, then send or save it as a draft.
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 font-body">
              Recipient Email
            </label>
            <input
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="recipient@example.com"
              className="input bg-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 font-body">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter email subject"
              className="input bg-white"
            />
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-sm font-medium text-slate-700 font-body">Reply Mode</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {MODE_OPTIONS.map((option) => {
                  const selected = mode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setMode(option.value)}
                      className={`p-4 rounded-xl border cursor-pointer transition text-left ${
                        selected
                          ? "border-blue-500 bg-blue-50 shadow-sm"
                          : "border-gray-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <p className="font-semibold text-slate-900 font-body">{option.label}</p>
                      <p className="mt-2 text-sm text-slate-500 font-body">{option.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 font-body">
                Custom Instructions
              </label>
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="Add context or direction for the AI, for example: Keep it short, sound confident, mention next steps"
                className="w-full min-h-[110px] rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                rows={4}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 font-body">Email Body</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Generate an email, then edit it here before sending."
              className="w-full min-h-[220px] rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              rows={10}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || sending || savingDraft}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating ? "Generating email..." : "Generate"}
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating || sending || savingDraft || !recipient.trim()}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Regenerate
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={generating || sending || savingDraft || !body.trim()}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingDraft ? "Saving..." : "Save Draft"}
            </button>

            <button
              type="button"
              onClick={handleSend}
              disabled={generating || sending || savingDraft || !body.trim()}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending ? "Sending..." : "Send Email"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
