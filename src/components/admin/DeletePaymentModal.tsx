"use client";

import { useState } from "react";
import { AlertTriangle, Lock, Trash2, X } from "lucide-react";
import api from "@/lib/api";
import FormInput from "@/components/ui/FormInput";
import { formatCurrency } from "@/lib/utils";

interface DeletePaymentModalProps {
  paymentId: string;
  receiptNumber: string;
  studentName: string;
  amount: number;
  onClose: () => void;
  onDeleted: (message: string) => void;
}

export default function DeletePaymentModal({
  paymentId,
  receiptNumber,
  studentName,
  amount,
  onClose,
  onDeleted,
}: DeletePaymentModalProps) {
  const [reason, setReason] = useState("");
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
      const res = await api.delete(`/payments/${paymentId}`, { data: { reason: reason.trim() } });
      onDeleted(res.data?.message || "Payment deleted");
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not delete this payment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md p-6 max-h-[90svh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-text-primary flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-destructive" /> Delete Payment {receiptNumber}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-4 flex items-start gap-2 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            {formatCurrency(amount)} from <strong>{studentName}</strong> is removed from their paid
            total and becomes pending again. Any installments this payment settled are reopened. The
            student isn&apos;t notified. A copy of the record and your reason is kept for audit.
          </span>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Reason for deleting</label>
            <textarea
              required
              autoFocus
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Recorded by accident"
              className="w-full px-4 py-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
            />
          </div>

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
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !reason.trim() || !password}
              className="flex-1 py-2.5 rounded-xl bg-destructive text-white text-sm font-bold shadow-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Delete Payment"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
