"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, CalendarDays, HelpCircle, Plus, Trash2, Power } from "lucide-react";
import api from "@/lib/api";
import { apiErrorMessage } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

interface AiSettings {
  aiEnabled: boolean;
  aiMonthlyCapInr: number;
  spentThisMonthInr: number;
}
interface Faq {
  _id: string;
  topic: string;
  question: string;
  answer: string;
  isActive: boolean;
}
interface Slot {
  _id: string;
  startsAt: string;
  seats: number;
  course?: string;
  isActive: boolean;
  bookings: { enquiryId: { _id: string; name: string; mobile: string } | string }[];
}

const inputClass =
  "w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";
const card = "bg-white rounded-xl border border-border p-4 sm:p-6";
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function AdminAiDeskPage() {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [cap, setCap] = useState("");
  const [faqForm, setFaqForm] = useState({ topic: "", question: "", answer: "" });
  const [slotForm, setSlotForm] = useState({ date: "", time: "11:00", seats: "5", course: "" });

  const load = useCallback(async () => {
    try {
      const [s, f, d] = await Promise.all([api.get("/ai/settings"), api.get("/ai/faq"), api.get("/ai/demo-slots")]);
      setSettings(s.data.data);
      setCap(String(s.data.data.aiMonthlyCapInr));
      setFaqs(f.data.data);
      setSlots(d.data.data);
      setError("");
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load the AI desk."));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn: () => Promise<unknown>, fail: string) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      await load();
    } catch (err) {
      setError(apiErrorMessage(err, fail));
    } finally {
      setBusy(false);
    }
  };

  const toggleAi = () =>
    settings && run(() => api.put("/ai/settings", { aiEnabled: !settings.aiEnabled }), "Could not change the AI switch.");
  const saveCap = () => run(() => api.put("/ai/settings", { aiMonthlyCapInr: Number(cap) }), "Could not save the monthly limit.");
  const addFaq = async () => {
    await run(() => api.post("/ai/faq", faqForm), "Could not add the answer.");
    setFaqForm({ topic: "", question: "", answer: "" });
  };
  const deleteFaq = (id: string) => run(() => api.delete(`/ai/faq/${id}`), "Could not delete the answer.");
  const addSlot = async () => {
    const startsAt = `${slotForm.date}T${slotForm.time}:00+05:30`;
    await run(
      () => api.post("/ai/demo-slots", { startsAt, seats: Number(slotForm.seats), ...(slotForm.course ? { course: slotForm.course } : {}) }),
      "Could not add the demo slot."
    );
  };
  const deleteSlot = (id: string) => run(() => api.delete(`/ai/demo-slots/${id}`), "Could not remove the slot.");

  if (!settings && !error) return <div className="text-center py-16 text-text-muted">Loading AI desk...</div>;

  const spentPct = settings ? Math.min(100, (settings.spentThisMonthInr / Math.max(1, settings.aiMonthlyCapInr)) * 100) : 0;

  return (
    <div className="space-y-4 max-w-3xl">
      {error && (
        <div className="px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm" role="alert">
          {error}
        </div>
      )}

      {settings && (
        <div className={card}>
          <h3 className="font-bold text-text-primary mb-1 flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" /> WhatsApp AI assistant
          </h3>
          <p className="text-xs text-text-muted mb-4">
            Replies to enquirers&apos; typed messages, never mentions fees, and hands the chat to you when unsure.
          </p>
          <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-gray-50">
            <div className="text-sm">
              <p className="font-semibold">{settings.aiEnabled ? "AI is ON" : "AI is OFF"}</p>
              <p className="text-xs text-text-muted">This is the kill switch. Off = the AI sends nothing.</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.aiEnabled}
              aria-label="AI assistant on or off"
              disabled={busy}
              onClick={toggleAi}
              className={cn(
                "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-60",
                settings.aiEnabled ? "bg-destructive hover:opacity-90" : "bg-success hover:opacity-90"
              )}
            >
              <Power className="w-4 h-4" /> {settings.aiEnabled ? "Turn off" : "Turn on"}
            </button>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1">
              <span>Spent this month: {rupees(settings.spentThisMonthInr)}</span>
              <span>Limit: {rupees(settings.aiMonthlyCapInr)}</span>
            </div>
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div className={cn("h-full", spentPct >= 90 ? "bg-destructive" : "bg-primary")} style={{ width: `${spentPct}%` }} />
            </div>
            <p className="text-xs text-text-muted mt-1">When the limit is reached the AI stops by itself until next month.</p>
            <div className="flex gap-2 mt-3">
              <label className="sr-only" htmlFor="ai-cap">Monthly limit in rupees</label>
              <input id="ai-cap" type="number" min={0} value={cap} onChange={(e) => setCap(e.target.value)} className={cn(inputClass, "max-w-[160px]")} />
              <button type="button" disabled={busy} onClick={saveCap} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-60">
                Save limit
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={card}>
        <h3 className="font-bold text-text-primary mb-1 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" /> FAQ answers ({faqs.length})
        </h3>
        <p className="text-xs text-text-muted mb-4">The AI answers general questions only from these. Fees can&apos;t be added here.</p>
        <ul className="space-y-2 mb-4">
          {faqs.map((f) => (
            <li key={f._id} className="flex items-start justify-between gap-3 p-3 rounded-lg border border-border">
              <div className="min-w-0 text-sm">
                <p className="font-semibold">{f.question}</p>
                <p className="text-text-secondary">{f.answer}</p>
                <p className="text-xs text-text-muted mt-0.5">{f.topic}</p>
              </div>
              <button type="button" onClick={() => deleteFaq(f._id)} disabled={busy} aria-label={`Delete answer: ${f.question}`} className="p-2 rounded-lg hover:bg-gray-100 text-destructive shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
          {faqs.length === 0 && <li className="text-sm text-text-muted">No answers yet. Add address, timings, demo days, certificates…</li>}
        </ul>
        <div className="grid gap-2 sm:grid-cols-2">
          <input aria-label="Topic" placeholder="Topic (e.g. timings)" value={faqForm.topic} onChange={(e) => setFaqForm({ ...faqForm, topic: e.target.value })} className={inputClass} />
          <input aria-label="Question" placeholder="Question" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} className={inputClass} />
          <textarea aria-label="Answer" placeholder="Answer" rows={2} value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} className={cn(inputClass, "sm:col-span-2")} />
        </div>
        <button
          type="button"
          onClick={addFaq}
          disabled={busy || !faqForm.topic || !faqForm.question || !faqForm.answer}
          className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Add answer
        </button>
      </div>

      <div className={card}>
        <h3 className="font-bold text-text-primary mb-1 flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-primary" /> Free demo slots
        </h3>
        <p className="text-xs text-text-muted mb-4">The AI offers these and books students into them. Times are India time.</p>
        <ul className="space-y-2 mb-4">
          {slots.map((s) => (
            <li key={s._id} className={cn("flex items-start justify-between gap-3 p-3 rounded-lg border border-border", !s.isActive && "opacity-50")}>
              <div className="min-w-0 text-sm">
                <p className="font-semibold">
                  {when(s.startsAt)} {s.course ? `· ${s.course}` : ""}
                </p>
                <p className="text-text-secondary">
                  {s.bookings.length}/{s.seats} booked{!s.isActive ? " · inactive" : ""}
                </p>
                {s.bookings.map((b, i) =>
                  typeof b.enquiryId === "object" ? (
                    <p key={i} className="text-xs text-text-muted">
                      {b.enquiryId.name} · {b.enquiryId.mobile}
                    </p>
                  ) : null
                )}
              </div>
              <button type="button" onClick={() => deleteSlot(s._id)} disabled={busy} aria-label={`Remove slot ${when(s.startsAt)}`} className="p-2 rounded-lg hover:bg-gray-100 text-destructive shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
          {slots.length === 0 && <li className="text-sm text-text-muted">No upcoming slots. Add Saturday and Sunday times.</li>}
        </ul>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-4">
          <input aria-label="Date" type="date" value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} className={inputClass} />
          <input aria-label="Time" type="time" value={slotForm.time} onChange={(e) => setSlotForm({ ...slotForm, time: e.target.value })} className={inputClass} />
          <input aria-label="Seats" type="number" min={1} value={slotForm.seats} onChange={(e) => setSlotForm({ ...slotForm, seats: e.target.value })} className={inputClass} />
          <input aria-label="Course (optional)" placeholder="Course (optional)" value={slotForm.course} onChange={(e) => setSlotForm({ ...slotForm, course: e.target.value })} className={inputClass} />
        </div>
        <button
          type="button"
          onClick={addSlot}
          disabled={busy || !slotForm.date || !slotForm.time}
          className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-sm font-semibold disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Add slot
        </button>
      </div>
    </div>
  );
}
