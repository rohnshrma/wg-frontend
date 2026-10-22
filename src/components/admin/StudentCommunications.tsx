"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, BellOff, Mail, MessageCircle, MessagesSquare } from "lucide-react";
import api from "@/lib/api";
import { formatDate } from "@/lib/utils";

interface InAppNotification {
  _id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

interface MessageLogEntry {
  _id: string;
  channel: "email" | "whatsapp";
  to: string;
  subject?: string;
  preview: string;
  status: "sent" | "failed" | "suppressed";
  error?: string;
  createdAt: string;
}

interface ReminderEntry {
  _id: string;
  installmentNumber: number;
  amount: number;
  dueDate: string;
  status: string;
  reminderSentAt?: string;
  collectionMethod?: string;
}

type Row = {
  id: string;
  at: string;
  kind: "email" | "whatsapp" | "in_app";
  title: string;
  body: string;
  status?: MessageLogEntry["status"];
  extra?: string;
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const statusChip: Record<MessageLogEntry["status"], string> = {
  sent: "bg-success-light text-success",
  failed: "bg-destructive-light text-destructive",
  suppressed: "bg-gray-100 text-text-secondary",
};

const FILTERS = [
  { value: "all", label: "All" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "in_app", label: "In-app" },
] as const;

export default function StudentCommunications({ studentId }: { studentId: string }) {
  const [data, setData] = useState<{
    notifications: InAppNotification[];
    messages: MessageLogEntry[];
    reminders: ReminderEntry[];
  } | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");

  useEffect(() => {
    api
      .get(`/students/${studentId}/communications`)
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load communications"));
  }, [studentId]);

  const rows = useMemo<Row[]>(() => {
    if (!data) return [];
    const all: Row[] = [
      ...data.messages.map((m) => ({
        id: m._id,
        at: m.createdAt,
        kind: m.channel,
        title: m.subject || (m.channel === "whatsapp" ? "WhatsApp message" : "Email"),
        body: m.preview,
        status: m.status,
        extra: `To ${m.to}${m.error ? ` — ${m.error}` : ""}`,
      })),
      ...data.notifications.map((n) => ({
        id: n._id,
        at: n.createdAt,
        kind: "in_app" as const,
        title: n.title,
        body: n.message,
        extra: n.isRead ? "Read" : "Unread",
      })),
    ];
    return all
      .filter((r) => filter === "all" || r.kind === filter)
      .sort((a, b) => +new Date(b.at) - +new Date(a.at));
  }, [data, filter]);

  return (
    <div className="bg-white rounded-xl border border-border p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-bold text-text-primary flex items-center gap-2">
          <MessagesSquare className="w-5 h-5 text-primary" /> Communications
        </h3>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-1.5 text-xs font-semibold ${
                filter === f.value ? "bg-primary text-white" : "text-text-secondary hover:bg-gray-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-text-muted mb-4">
        Email and WhatsApp messages are recorded from when message logging was switched on; earlier
        ones aren&apos;t listed here.
      </p>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {!data && !error && <p className="text-sm text-text-muted">Loading...</p>}

      {data && data.reminders.length > 0 && (filter === "all" || filter === "email" || filter === "whatsapp") && (
        <div className="mb-4 rounded-lg bg-gray-50 border border-border px-4 py-3 text-xs text-text-secondary space-y-1">
          <p className="font-semibold text-text-primary">Fee reminders (last sent per installment)</p>
          {data.reminders.map((r) => (
            <p key={r._id}>
              Installment #{r.installmentNumber} · ₹{r.amount.toLocaleString("en-IN")} · due{" "}
              {formatDate(r.dueDate)} · {r.status} — last reminder{" "}
              {r.reminderSentAt ? formatDateTime(r.reminderSentAt) : "unknown"}
            </p>
          ))}
        </div>
      )}

      {data && rows.length === 0 && <p className="text-sm text-text-muted">Nothing recorded yet.</p>}

      <ul className="space-y-3">
        {rows.map((r) => {
          const Icon = r.kind === "email" ? Mail : r.kind === "whatsapp" ? MessageCircle : Bell;
          return (
            <li key={`${r.kind}-${r.id}`} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <p className="text-sm font-semibold text-text-primary flex items-center gap-1.5 min-w-0">
                  <Icon className="w-4 h-4 text-text-muted shrink-0" />
                  <span className="truncate">{r.title}</span>
                </p>
                <div className="flex items-center gap-2">
                  {r.status && (
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize flex items-center gap-1 ${statusChip[r.status]}`}>
                      {r.status === "suppressed" && <BellOff className="w-3 h-3" />}
                      {r.status === "suppressed" ? "Blocked (DND)" : r.status}
                    </span>
                  )}
                  <span className="text-xs text-text-muted">{formatDateTime(r.at)}</span>
                </div>
              </div>
              <p className="text-sm text-text-secondary whitespace-pre-wrap break-words line-clamp-4">{r.body}</p>
              {r.extra && <p className="mt-1 text-xs text-text-muted break-all">{r.extra}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
