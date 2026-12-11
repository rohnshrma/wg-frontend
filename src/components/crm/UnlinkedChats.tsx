"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Loader2, Phone, Send, UserX } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  apiErrorMessage,
  fetchUnlinkedChats,
  fetchUnlinkedThread,
  replyToUnlinked,
  type UnlinkedChat,
  type UnlinkedThread,
} from "@/lib/whatsapp";

/**
 * WhatsApp chats from numbers that have no enquiry (e.g. a non-Indian
 * number). Admins only: for anyone else the API answers 403 and this shows
 * nothing.
 */

const POLL_MS = 30000;

export const displayNumber = (waId: string): string =>
  waId.startsWith("91") && waId.length === 12 ? `+91 ${waId.slice(2, 7)} ${waId.slice(7)}` : `+${waId}`;

const when = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export function UnlinkedChatList({ selectedWa, onSelect }: { selectedWa: string | null; onSelect: (waId: string) => void }) {
  const [chats, setChats] = useState<UnlinkedChat[] | null>(null);

  useEffect(() => {
    let stopped = false;
    const load = () =>
      fetchUnlinkedChats()
        .then((c) => !stopped && setChats(c))
        .catch(() => !stopped && setChats([]));
    load();
    const interval = setInterval(() => document.visibilityState === "visible" && load(), POLL_MS);
    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, []);

  if (!chats || chats.length === 0) return null;

  return (
    <section aria-label="Chats not in the CRM" className="border-t-4 border-gray-100">
      <h3 className="px-4 pt-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-text-muted flex items-center gap-1.5">
        <UserX className="w-3.5 h-3.5" /> Not in the CRM ({chats.length})
      </h3>
      <ul>
        {chats.map((chat) => (
          <li key={chat.waId}>
            <button
              type="button"
              onClick={() => onSelect(chat.waId)}
              className={cn(
                "w-full text-left px-4 py-3 border-b border-border flex gap-3 items-start transition-colors",
                selectedWa === chat.waId ? "bg-primary/5" : "hover:bg-gray-50"
              )}
            >
              <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center shrink-0">
                <UserX className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-text-primary">
                    {chat.profileName || displayNumber(chat.waId)}
                  </span>
                  <span className="text-xs text-text-muted shrink-0">{when(chat.lastAt)}</span>
                </div>
                <div className="truncate text-xs text-text-muted mt-0.5">{chat.lastPreview}</div>
                <div className="text-[11px] text-text-muted mt-1">
                  {chat.profileName ? `${displayNumber(chat.waId)} · ` : ""}
                  {chat.count} message{chat.count === 1 ? "" : "s"}
                  {chat.windowOpen && <span className="text-emerald-700 font-semibold"> · can reply now</span>}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function UnlinkedThreadPane({ waId, onBack }: { waId: string; onBack: () => void }) {
  const [thread, setThread] = useState<UnlinkedThread | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setThread(await fetchUnlinkedThread(waId));
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load this chat."));
    }
  }, [waId]);

  useEffect(() => {
    load();
    const interval = setInterval(() => document.visibilityState === "visible" && load(), 10000);
    return () => clearInterval(interval);
  }, [load]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    setSendError(null);
    try {
      await replyToUnlinked(waId, text.trim());
      setText("");
      await load();
    } catch (err) {
      setSendError(apiErrorMessage(err, "Could not send."));
    } finally {
      setSending(false);
    }
  };

  const number = displayNumber(waId);
  const canReply = !!thread?.window.open && !thread.window.optedOut;

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="px-3 py-2.5 border-b border-border flex items-center gap-2 shrink-0">
        <button type="button" onClick={onBack} className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-gray-100" aria-label="Back to chats">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-text-primary truncate">{thread?.profileName || number}</p>
          <p className="text-[11px] text-text-muted truncate">
            {thread?.profileName ? `${number} · ` : ""}Not in the CRM
          </p>
        </div>
        <a href={`tel:+${waId}`} className="p-2 rounded-lg hover:bg-gray-100 text-text-secondary" aria-label={`Call ${number}`}>
          <Phone className="w-4 h-4" />
        </a>
      </div>

      <div className="flex-1 overflow-y-auto bg-[#efeae2] px-3 py-4 space-y-2">
        {!thread && !error && (
          <div className="flex justify-center py-10 text-text-muted">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {thread?.messages.map((m) => (
          <div key={m._id} className={cn("flex", m.direction === "outbound" ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-lg px-3 py-2 text-sm shadow-sm whitespace-pre-wrap break-words",
                m.direction === "outbound" ? "bg-[#d9fdd3]" : "bg-white"
              )}
            >
              {m.preview || `[${m.messageType || "message"}]`}
              {m.direction === "inbound" && m.error && (
                <p className="mt-1 text-[11px] text-amber-700">WhatsApp says: {m.error}</p>
              )}
              {m.direction === "outbound" && m.status === "failed" && m.error && (
                <p className="mt-1 text-[11px] text-destructive">Not sent: {m.error}</p>
              )}
              <p className="mt-1 text-[11px] text-text-muted text-right">{when(m.createdAt)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3 shrink-0 space-y-2">
        {thread && !canReply && (
          <p className="text-xs text-text-muted">
            {thread.window.optedOut
              ? "They asked not to be messaged."
              : `You can reply here within 24 hours of their last message. Until they message again, call them or add them as an enquiry.`}
          </p>
        )}
        {canReply && (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={1}
              placeholder="Type a reply"
              aria-label="Reply"
              className="flex-1 resize-none rounded-lg border border-border px-3 py-2 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="submit"
              disabled={sending || !text.trim()}
              aria-label="Send"
              className="px-3 rounded-lg bg-[#25D366] text-white disabled:opacity-50 flex items-center"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        )}
        {sendError && <p className="text-xs text-destructive">{sendError}</p>}
      </div>
    </div>
  );
}
