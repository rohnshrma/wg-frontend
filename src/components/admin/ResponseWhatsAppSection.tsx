"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { cn } from "@/lib/utils";

interface SourceRow {
  source: string;
  enquiries: number;
  gotReply: number;
  medianFirstReplySeconds: number | null;
  repliedBack: number;
  demosBooked: number;
  demosAttended: number;
  admitted: number;
}
export interface ResponseAnalytics {
  days: number;
  sources: SourceRow[];
  metaMessages: { category: string; count: number }[];
  ai: { spentThisMonthInr: number; capInr: number; enabled: boolean };
}

const SOURCE_LABEL: Record<string, string> = {
  justdial: "Justdial",
  website: "Website",
  whatsapp: "WhatsApp",
  google_maps: "Google Maps",
  offline_marketing: "Offline",
};

export const formatWait = (s: number | null): string => {
  if (s === null) return "—";
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)} min`;
  return `${(s / 3600).toFixed(1)} h`;
};
const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** "Response & WhatsApp": how fast and how well each enquiry source is answered. */
export default function ResponseWhatsAppSection() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<ResponseAnalytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    api
      .get(`/analytics/response?days=${days}`)
      .then((r) => live && (setData(r.data.data), setError("")))
      .catch(() => live && setError("Could not load response analytics."));
    return () => {
      live = false;
    };
  }, [days]);

  const aiPct = data ? Math.min(100, (data.ai.spentThisMonthInr / Math.max(1, data.ai.capInr)) * 100) : 0;

  return (
    <section className="bg-white rounded-xl border border-border p-5" aria-labelledby="response-wa-title">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 id="response-wa-title" className="font-bold text-text-primary">Response &amp; WhatsApp</h3>
          <p className="text-xs text-text-muted mt-0.5">Enquiries created in the last {days} days. Goal: first reply under 1 minute.</p>
        </div>
        <label className="text-xs text-text-muted flex items-center gap-2">
          Period
          <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="px-2 py-1 rounded-lg border border-border text-sm text-text-primary">
            <option value={7}>7 days</option>
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
          </select>
        </label>
      </div>

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      {!data && !error && <p className="text-sm text-text-muted">Loading…</p>}

      {data && (
        <>
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs text-text-muted border-b border-border">
                  <th className="py-2 pr-3 font-medium">Source</th>
                  <th className="py-2 px-3 font-medium text-right">Enquiries</th>
                  <th className="py-2 px-3 font-medium text-right">First reply (median)</th>
                  <th className="py-2 px-3 font-medium text-right">Got a reply</th>
                  <th className="py-2 px-3 font-medium text-right">Replied back</th>
                  <th className="py-2 px-3 font-medium text-right">Demos booked</th>
                  <th className="py-2 px-3 font-medium text-right">Attended</th>
                  <th className="py-2 pl-3 font-medium text-right">Admitted</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {data.sources.map((s) => (
                  <tr key={s.source} className="border-b border-border/60 last:border-0">
                    <td className="py-2 pr-3 font-medium">{SOURCE_LABEL[s.source] || s.source}</td>
                    <td className="py-2 px-3 text-right">{s.enquiries}</td>
                    <td className={cn("py-2 px-3 text-right", s.medianFirstReplySeconds !== null && s.medianFirstReplySeconds > 60 && "text-destructive font-semibold")}>
                      {formatWait(s.medianFirstReplySeconds)}
                    </td>
                    <td className="py-2 px-3 text-right">{pct(s.gotReply, s.enquiries)}</td>
                    <td className="py-2 px-3 text-right">{pct(s.repliedBack, s.enquiries)}</td>
                    <td className="py-2 px-3 text-right">{s.demosBooked}</td>
                    <td className="py-2 px-3 text-right">{s.demosAttended}</td>
                    <td className="py-2 pl-3 text-right">{s.admitted}</td>
                  </tr>
                ))}
                {data.sources.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-4 text-center text-text-muted">No enquiries in this period.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 mt-5">
            <div>
              <p className="text-xs font-semibold text-text-secondary mb-2">AI cost this month</p>
              <div className="flex justify-between text-xs mb-1 tabular-nums">
                <span>{rupees(data.ai.spentThisMonthInr)} spent</span>
                <span>Limit {rupees(data.ai.capInr)}{data.ai.enabled ? "" : " · AI off"}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                <div className={cn("h-full", aiPct >= 90 ? "bg-destructive" : "bg-primary")} style={{ width: `${aiPct}%` }} />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary mb-2">WhatsApp messages sent, by Meta category</p>
              {data.metaMessages.length ? (
                <ul className="text-sm space-y-0.5 tabular-nums">
                  {data.metaMessages.map((m) => (
                    <li key={m.category} className="flex justify-between">
                      <span className="capitalize">{m.category}</span>
                      <span>{m.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-text-muted">None yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
