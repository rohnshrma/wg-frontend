"use client";

import { useState } from "react";
import { AlertTriangle, Ban, Lock, Mail, X } from "lucide-react";
import api from "@/lib/api";
import FormInput from "@/components/ui/FormInput";

interface CancelAdmissionModalProps {
  studentId: string;
  studentName: string;
  studentEmail: string;
  onClose: () => void;
  onSuccess: (warning?: string) => void;
}

const buildDefaultMessage = (studentName: string) => `Hi ${studentName},

This is to inform you that your admission with WebiGeeks has been cancelled and your classes have stopped, with immediate effect.

If you have any questions, please contact our support team.

— Team WebiGeeks`;

export default function CancelAdmissionModal({
  studentId,
  studentName,
  studentEmail,
  onClose,
  onSuccess,
}: CancelAdmissionModalProps) {
  const [reason, setReason] = useState("");
  const [sendEmail, setSendEmail] = useState(false);
  const [emailSubject, setEmailSubject] = useState("Your WebiGeeks admission has been cancelled");
  const [emailMessage, setEmailMessage] = useState(buildDefaultMessage(studentName));
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!reason.trim() || !password) return;

    setIsSubmitting(true);
    setError("");
    try {
      await api.post("/auth/verify-password", { password });
      const res = await api.patch(`/students/${studentId}/cancel-admission`, {
        reason: reason.trim(),
        sendEmail,
        ...(sendEmail ? { emailSubject: emailSubject.trim(), emailMessage: emailMessage.trim() } : {}),
      });
      const warnings = [
        res.data?.warning,
        sendEmail && res.data?.data?.emailSent === false
          ? "The cancellation notice email could not be sent."
          : undefined,
      ].filter(Boolean);
      onSuccess(warnings.length ? warnings.join(" ") : undefined);
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not cancel this admission. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg p-6 max-h-[90svh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-text-primary flex items-center gap-2">
            <Ban className="w-5 h-5 text-destructive" /> Cancel {studentName}&apos;s Admission
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 flex items-start gap-2 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            This stops their classes. <strong>Nothing is deleted</strong> — profile, documents,
            payments, installments and the full message history are all kept. Do Not Disturb is
            switched on, so no emails or WhatsApp messages go out to them. You can reinstate the
            admission later.
          </span>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">
              Reason (internal — not shown to the student)
            </label>
            <textarea
              required
              autoFocus
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Non-payment of fees"
              className="w-full px-4 py-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="w-4 h-4 accent-destructive"
            />
            Send a cancellation notice email before muting
          </label>

          {sendEmail && (
            <div className="rounded-lg border border-border p-4 space-y-3 bg-gray-50/50">
              <p className="text-xs font-semibold text-text-secondary flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Email preview — sent to {studentEmail}
              </p>
              <FormInput
                label="Subject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                required
              />
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1.5">Message</label>
                <textarea
                  required
                  rows={8}
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-border text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
                />
              </div>
            </div>
          )}

          <FormInput
            label="Confirm your admin password to proceed"
            type="password"
            icon={Lock}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border text-text-secondary text-sm font-semibold hover:bg-gray-50"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !reason.trim() || !password}
              className="flex-1 py-2.5 rounded-xl bg-destructive text-white text-sm font-bold shadow-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Cancel Admission"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
