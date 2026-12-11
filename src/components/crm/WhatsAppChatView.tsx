"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Bot,
  Camera,
  Check,
  CheckCheck,
  Clock,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageCircle,
  Paperclip,
  Phone,
  Search,
  Send,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { STAGE_LABELS, type StaffRef } from "@/types/crm";
import {
  TEMPLATE_PARAM_LABELS,
  type TemplateChoice,
  type WhatsAppChatSummary,
  type WhatsAppMessage,
  type WhatsAppThread,
} from "@/types/whatsapp";
import {
  apiErrorMessage,
  fetchWhatsAppInbox,
  fetchWhatsAppThread,
  handBackToAi,
  markWhatsAppRead,
  sendWhatsAppAttachment,
  sendWhatsAppReply,
  sendWhatsAppTemplate,
  setWhatsAppTakeover,
  whatsAppMediaUrl,
} from "@/lib/whatsapp";
import { ATTACHMENT_ACCEPT, type AttachmentKind, formatFileSize, normaliseLink, prepareAttachment } from "@/lib/whatsappAttachment";
import PushNotificationsToggle from "./PushNotificationsToggle";
import { UnlinkedChatList, UnlinkedThreadPane } from "./UnlinkedChats";

const LIST_POLL_MS = 20000;
const THREAD_POLL_MS = 10000;

const staffName = (ref: StaffRef | string | null | undefined): string | null =>
  ref && typeof ref !== "string" ? ref.name || ref.email : null;

const shortTime = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const fullTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

const hoursLeft = (iso: string | null): string => {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "";
  const h = Math.floor(ms / 3_600_000);
  return h >= 1 ? `${h}h left` : `${Math.max(1, Math.round(ms / 60_000))}m left`;
};

/** Newest first, no duplicates. */
const mergeMessages = (a: WhatsAppMessage[], b: WhatsAppMessage[]): WhatsAppMessage[] => {
  const byId = new Map<string, WhatsAppMessage>();
  for (const m of [...a, ...b]) byId.set(m._id, m);
  return [...byId.values()].sort((x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime());
};

const fillTemplate = (body: string, values: string[]): string =>
  body.replace(/\{\{(\d+)\}\}/g, (_, n) => values[Number(n) - 1] || `{{${n}}}`);

// ------------------------------------------------------------------ list

function ChatList({
  chats,
  selectedId,
  onSelect,
  search,
  onSearch,
  unreadOnly,
  onUnreadOnly,
  loading,
  error,
  extra,
}: {
  chats: WhatsAppChatSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  search: string;
  onSearch: (v: string) => void;
  unreadOnly: boolean;
  onUnreadOnly: (v: boolean) => void;
  loading: boolean;
  error: string | null;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-0 h-full">
      <div className="p-3 border-b border-border space-y-2 shrink-0">
        <PushNotificationsToggle />
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search name or mobile"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border text-base sm:text-sm text-text-primary bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          {[
            { label: "All", value: false },
            { label: "Unread", value: true },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => onUnreadOnly(tab.value)}
              className={cn(
                "px-3 py-1.5 rounded-full border transition-colors",
                unreadOnly === tab.value
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-text-secondary border-border hover:bg-gray-50"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading && chats.length === 0 && (
          <div className="flex justify-center py-10 text-text-muted">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        )}
        {error && <p className="m-3 text-sm text-destructive">{error}</p>}
        {!loading && !error && chats.length === 0 && (
          <div className="px-6 py-12 text-center text-sm text-text-muted">
            <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
            {unreadOnly ? "No unread chats." : "No WhatsApp chats yet."}
          </div>
        )}
        <ul>
          {chats.map((chat) => {
            const unread = chat.whatsapp?.unread || 0;
            return (
              <li key={chat._id}>
                <button
                  type="button"
                  onClick={() => onSelect(chat._id)}
                  className={cn(
                    "w-full text-left px-4 py-3 border-b border-border flex gap-3 items-start transition-colors",
                    selectedId === chat._id ? "bg-primary/5" : "hover:bg-gray-50"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold shrink-0">
                    {chat.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-sm", unread ? "font-bold text-text-primary" : "font-semibold text-text-primary")}>
                        {chat.name}
                      </span>
                      <span className={cn("text-xs shrink-0", unread ? "text-emerald-600 font-semibold" : "text-text-muted")}>
                        {shortTime(chat.whatsapp?.lastMessageAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className={cn("truncate text-xs", unread ? "text-text-primary" : "text-text-muted")}>
                        {chat.whatsapp?.lastMessageDirection === "outbound" && "You: "}
                        {chat.whatsapp?.lastMessagePreview || ""}
                      </span>
                      {unread > 0 && (
                        <span
                          className="min-w-5 h-5 px-1.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                          aria-label={`${unread} unread`}
                        >
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-text-muted">
                      <span className="truncate">{chat.course}</span>
                      {chat.whatsapp?.humanTakeover?.active && (
                        <span className="inline-flex items-center gap-0.5 text-sky-700">
                          <UserCheck className="w-3 h-3" /> You
                        </span>
                      )}
                      {chat.doNotDisturb && <span className="text-destructive font-semibold">DND</span>}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
        {extra}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- bubble

/** What the enquirer actually saw: the template body with its values filled in. */
const messageText = (message: WhatsAppMessage, templates: TemplateChoice[]): string => {
  if (!message.templateName) return message.preview || `[${message.messageType || "message"}]`;
  const values = message.preview.replace(/^\[template [^\]]+\]\s*/, "");
  const body = templates.find((t) => t.name === message.templateName)?.body;
  return body ? fillTemplate(body, values.split(" | ")) : values;
};

/** Message text with http(s) links made clickable. */
function LinkedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s<>"]+)/i).map((part, i) => {
        if (i % 2 === 0) return part;
        const url = part.replace(/[.,!?;:)]+$/, "");
        return (
          <span key={i}>
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline break-all">
              {url}
            </a>
            {part.slice(url.length)}
          </span>
        );
      })}
    </>
  );
}

function MediaAttachment({ message, enquiryId }: { message: WhatsAppMessage; enquiryId: string }) {
  const [broken, setBroken] = useState(false);
  const media = message.media;
  if (!media) return null;
  const url = whatsAppMediaUrl(enquiryId, message._id);
  if (/^image\/(jpeg|png|webp|gif)$/.test(media.mimeType) && !broken) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="block mb-1">
        {/* Private, logged-in route: next/image's optimizer can't fetch it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={media.caption || "Photo"}
          loading="lazy"
          onError={() => setBroken(true)}
          className="rounded-lg max-h-64 min-h-16 w-auto max-w-full object-contain"
        />
      </a>
    );
  }
  if (media.mimeType.startsWith("audio/")) return <audio controls preload="none" src={url} className="max-w-full mb-1" />;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 mb-1 px-3 py-2 rounded-lg bg-black/5 text-primary font-semibold break-all"
    >
      <FileText className="w-4 h-4 shrink-0" />
      {broken ? "Photo not available" : media.filename || (media.mimeType.startsWith("video/") ? "Video" : "File")}
    </a>
  );
}

function MessageBubble({ message, templates, enquiryId }: { message: WhatsAppMessage; templates: TemplateChoice[]; enquiryId: string }) {
  const outbound = message.direction === "outbound";
  const failed = message.status === "failed" || message.status === "suppressed" || message.deliveryStatus === "failed";
  const by = staffName(message.sentBy);
  return (
    <div className={cn("flex", outbound ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] sm:max-w-[70%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
          outbound ? "bg-emerald-50 border border-emerald-100 rounded-br-sm" : "bg-white border border-border rounded-bl-sm",
          failed && "border-destructive/40 bg-destructive-light"
        )}
      >
        {message.templateName && (
          <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mb-0.5">
            <FileText className="w-3 h-3" /> Template: {message.templateName}
          </p>
        )}
        <MediaAttachment message={message} enquiryId={enquiryId} />
        {(!message.media || message.media.caption) && (
          <p className="whitespace-pre-wrap break-words text-text-primary">
            <LinkedText text={message.media ? message.media.caption || "" : messageText(message, templates)} />
          </p>
        )}
        <div className="flex items-center justify-end gap-1.5 mt-1 text-[11px] text-text-muted">
          {outbound && (by ? <span>{by}</span> : <span className="inline-flex items-center gap-0.5"><Bot className="w-3 h-3" /> Auto</span>)}
          <span>{fullTime(message.createdAt)}</span>
          {outbound && !failed && message.deliveryStatus === "read" && <CheckCheck className="w-3.5 h-3.5 text-sky-500" aria-label="Read" />}
          {outbound && !failed && message.deliveryStatus === "delivered" && <CheckCheck className="w-3.5 h-3.5" aria-label="Delivered" />}
          {outbound && !failed && (!message.deliveryStatus || message.deliveryStatus === "sent") && <Check className="w-3.5 h-3.5" aria-label="Sent" />}
        </div>
        {failed && (
          <p className="mt-1 flex items-start gap-1 text-[11px] text-destructive">
            <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
            <span className="break-words">
              {message.status === "suppressed" ? "Not sent: Do Not Disturb" : `Not delivered${message.error ? `: ${message.error.slice(0, 160)}` : ""}`}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

// -------------------------------------------------------------- composer

const firstName = (name: string) => (name || "").trim().split(/\s+/)[0] || "them";

/**
 * Only offer templates whose wording fits where the enquiry came from: three
 * of the approved templates say "via Justdial", which is wrong for a website
 * lead. Justdial leads don't get the website template. If filtering would
 * leave nothing, show everything rather than an empty form.
 */
export const templatesForSource = (templates: TemplateChoice[], source?: string): TemplateChoice[] => {
  const mentionsJustdial = (t: TemplateChoice) => /via justdial/i.test(t.body);
  const fitting =
    source === "justdial"
      ? templates.filter((t) => !/via our website/i.test(t.body))
      : templates.filter((t) => !mentionsJustdial(t));
  return fitting.length ? fitting : templates;
};

function TemplateForm({
  templates,
  onSend,
  sending,
}: {
  templates: TemplateChoice[];
  onSend: (name: string, params: string[]) => Promise<void>;
  sending: boolean;
}) {
  const [name, setName] = useState(templates[0]?.name || "");
  const template = templates.find((t) => t.name === name) || templates[0];
  const [values, setValues] = useState<string[]>(template ? template.params.map((p) => p.suggested) : []);

  const choose = (next: string) => {
    setName(next);
    const t = templates.find((x) => x.name === next);
    setValues(t ? t.params.map((p) => p.suggested) : []);
  };

  if (!template) {
    return <p className="text-sm text-text-muted">No approved templates yet. Approve them in WhatsApp Manager, then run sync-templates.</p>;
  }
  const complete = values.length === template.params.length && values.every((v) => v.trim());

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (complete) onSend(template.name, values.map((v) => v.trim()));
      }}
    >
      <select
        value={template.name}
        onChange={(e) => choose(e.target.value)}
        className="w-full px-3 py-2.5 rounded-lg border border-border text-base sm:text-sm bg-white text-text-primary"
        aria-label="Template"
      >
        {templates.map((t) => (
          <option key={t.name} value={t.name}>
            {t.name}
          </option>
        ))}
      </select>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {template.params.map((p, i) => (
          <label key={`${template.name}-${p.key}-${i}`} className="block text-xs font-semibold text-text-secondary">
            {`{{${i + 1}}}`} {TEMPLATE_PARAM_LABELS[p.key]}
            <input
              value={values[i] ?? ""}
              onChange={(e) => setValues((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
              maxLength={200}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-border text-base sm:text-sm font-normal text-text-primary"
            />
          </label>
        ))}
      </div>
      <p className="text-xs text-text-muted bg-gray-50 rounded-lg p-2.5 whitespace-pre-wrap">{fillTemplate(template.body, values)}</p>
      <button
        type="submit"
        disabled={!complete || sending}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold disabled:opacity-50"
      >
        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send template
      </button>
    </form>
  );
}

const ATTACH_OPTIONS: { key: AttachmentKind | "link"; label: string; icon: typeof FileText; color: string }[] = [
  { key: "photo", label: "Photo", icon: ImageIcon, color: "bg-violet-500" },
  { key: "camera", label: "Camera", icon: Camera, color: "bg-rose-500" },
  { key: "document", label: "PDF / Document", icon: FileText, color: "bg-sky-600" },
  { key: "video", label: "Video", icon: Video, color: "bg-amber-600" },
  { key: "link", label: "Link", icon: Link2, color: "bg-emerald-600" },
];

function Composer({
  thread,
  onReply,
  onAttachment,
  onTemplate,
}: {
  thread: WhatsAppThread;
  onReply: (text: string) => Promise<boolean>;
  onAttachment: (file: File, caption: string, onProgress: (percent: number) => void) => Promise<boolean>;
  onTemplate: (name: string, params: string[]) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [link, setLink] = useState<string | null>(null); // null = link box closed
  const fileInput = useRef<HTMLInputElement>(null);
  const { window: win } = thread;

  const choose = (key: AttachmentKind | "link") => {
    setMenuOpen(false);
    setFileError(null);
    if (key === "link") {
      setLink("");
      return;
    }
    const input = fileInput.current;
    if (!input) return;
    setLink(null);
    // Set directly: the picker has to open within this same tap.
    input.accept = ATTACHMENT_ACCEPT[key];
    if (key === "camera") input.setAttribute("capture", "environment");
    else input.removeAttribute("capture");
    input.click();
  };

  const addLink = () => {
    const url = normaliseLink(link || "");
    if (!url) {
      setFileError("That doesn't look like a link. Example: https://webigeeks.com");
      return;
    }
    setText((t) => (t.trim() ? `${t.trimEnd()}\n${url}` : url));
    setLink(null);
    setFileError(null);
  };

  const pickFile = useCallback(async (picked: File | undefined) => {
    if (!picked) return;
    setFileError(null);
    setPreparing(true);
    try {
      setFile(await prepareAttachment(picked));
    } catch (err) {
      setFile(null);
      setFileError(err instanceof Error ? err.message : "Could not use this file.");
    } finally {
      setPreparing(false);
    }
  }, []);

  // Drop a file anywhere on the page while a chat is open. Listening on the
  // window also stops the browser from leaving the page to open the file.
  const canDrop = win.open && !win.optedOut && !sending;
  useEffect(() => {
    const hasFiles = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files");
    const over = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (canDrop) setDragging(true);
      else if (e.dataTransfer) e.dataTransfer.dropEffect = "none";
    };
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragging(false); // left the window
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(false);
      if (!canDrop) return;
      setShowTemplates(false);
      setMenuOpen(false);
      const files = e.dataTransfer?.files;
      if (files && files.length > 1) setFileError("One file at a time, please.");
      else pickFile(files?.[0]);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [canDrop, pickFile]);

  if (win.optedOut) {
    return (
      <div className="flex items-center gap-2 text-sm text-destructive bg-destructive-light rounded-lg p-3">
        <Ban className="w-4 h-4 shrink-0" /> This enquirer opted out (Do Not Disturb). Nothing can be sent to them.
      </div>
    );
  }

  const templateMode = !win.open || showTemplates;
  return (
    <div className="space-y-2">
      {dragging && canDrop && (
        <div className="fixed inset-0 z-50 p-6 bg-emerald-900/40 pointer-events-none flex">
          <div className="flex-1 rounded-2xl border-4 border-dashed border-white flex flex-col items-center justify-center gap-2 text-white font-bold text-lg">
            <Paperclip className="w-10 h-10" />
            Drop the file to attach it
          </div>
        </div>
      )}
      {templateMode ? (
        <>
          {!win.open && (
            <p className="flex items-start gap-1.5 text-xs text-amber-700">
              <Clock className="w-3.5 h-3.5 mt-px shrink-0" />
              {win.lastInboundAt ? (
                <span>Their last WhatsApp message was over 24 hours ago, so the window is closed. Send a template; once they reply you can chat freely again.</span>
              ) : (
                <span>
                  Waiting for {firstName(thread.enquiry.name)} to message you on WhatsApp. A form on the website doesn&apos;t count, so
                  until they reply or tap &ldquo;Get details&rdquo; only approved templates can be sent. Then you can chat freely for 24 hours.
                </span>
              )}
            </p>
          )}
          <TemplateForm
            key={thread.enquiry._id}
            templates={templatesForSource(thread.templates, thread.enquiry.source)}
            sending={sending}
            onSend={async (name, params) => {
              setSending(true);
              const ok = await onTemplate(name, params);
              setSending(false);
              if (ok) setShowTemplates(false);
            }}
          />
          {win.open && (
            <button type="button" onClick={() => setShowTemplates(false)} className="text-xs font-semibold text-primary">
              Back to free text
            </button>
          )}
        </>
      ) : (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if ((!text.trim() && !file) || sending || preparing) return;
            setSending(true);
            setProgress(0);
            const ok = file ? await onAttachment(file, text.trim(), setProgress) : await onReply(text.trim());
            setSending(false);
            if (ok) {
              setText("");
              setFile(null);
            }
          }}
        >
          {fileError && (
            <p className="w-full text-sm text-destructive" role="alert">
              {fileError}
            </p>
          )}
          {file && (
            <div className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 text-sm text-text-primary">
              <FileText className="w-4 h-4 shrink-0 text-emerald-700" />
              <span className="flex-1 truncate">{file.name}</span>
              <span className="text-xs text-text-muted shrink-0">
                {sending ? (progress < 100 ? `Uploading ${progress}%` : "Sending to WhatsApp…") : formatFileSize(file.size)}
              </span>
              <button type="button" onClick={() => setFile(null)} disabled={sending} className="p-1 shrink-0" aria-label="Remove file">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {menuOpen && (
            <div id="attach-menu" role="group" aria-label="Attach" className="w-full grid grid-cols-3 sm:grid-cols-5 gap-2 p-3 rounded-xl border border-border bg-white">
              {ATTACH_OPTIONS.map(({ key, label, icon: Icon, color }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => choose(key)}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-lg text-xs font-semibold text-text-primary hover:bg-gray-50"
                >
                  <span className={cn("w-11 h-11 rounded-full text-white flex items-center justify-center", color)}>
                    <Icon className="w-5 h-5" />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          )}
          {link !== null && (
            <div className="w-full flex items-center gap-2">
              <input
                type="url"
                inputMode="url"
                autoFocus
                value={link}
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault(); // add the link, don't send the message
                    addLink();
                  }
                }}
                placeholder="https://"
                aria-label="Link address"
                className="flex-1 min-w-0 px-3 py-2.5 rounded-lg border border-border text-base sm:text-sm text-text-primary"
              />
              <button type="button" onClick={addLink} className="px-3 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold shrink-0">
                Add link
              </button>
              <button type="button" onClick={() => setLink(null)} className="p-2 shrink-0" aria-label="Cancel link">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <input
            ref={fileInput}
            type="file"
            className="hidden"
            aria-label="Attach a file"
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = ""; // so the same file can be picked again
            }}
          />
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="attach-menu"
            disabled={sending || preparing}
            className="w-11 h-11 rounded-full border border-border text-text-secondary flex items-center justify-center shrink-0 disabled:opacity-50"
            aria-label="Attach"
            title="Photo, PDF, video or link"
          >
            {preparing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-5 h-5" />}
          </button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            maxLength={file ? 1024 : 4096}
            placeholder={file ? "Add a caption (optional)" : "Type a reply"}
            aria-label="Reply"
            className="flex-1 min-w-0 resize-none px-3 py-2.5 rounded-xl border border-border text-base sm:text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
          <div className="flex flex-col gap-1.5">
            <button
              type="submit"
              disabled={(!text.trim() && !file) || sending || preparing}
              className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center disabled:opacity-50"
              aria-label="Send"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </form>
      )}
      {win.open && !showTemplates && (
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Window open · {hoursLeft(win.closesAt)}
          </span>
          <button type="button" onClick={() => setShowTemplates(true)} className="font-semibold text-primary">
            Use a template
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- thread

function ThreadPane({ enquiryId, onBack, onChanged }: { enquiryId: string; onBack: () => void; onChanged: () => void }) {
  const [thread, setThread] = useState<WhatsAppThread | null>(null);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [togglingTakeover, setTogglingTakeover] = useState(false);
  const loadedOlder = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchWhatsAppThread(enquiryId);
      setThread(data);
      setMessages((prev) => (loadedOlder.current ? mergeMessages(data.messages, prev) : data.messages));
      if (!loadedOlder.current) setHasMore(data.hasMore);
      setError(null);
      if (data.unread > 0) {
        await markWhatsAppRead(enquiryId);
        window.dispatchEvent(new Event("whatsapp:read"));
        onChanged();
      }
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load this chat."));
    }
  }, [enquiryId, onChanged]);

  useEffect(() => {
    // The pane is keyed by enquiry, so switching chats remounts it with fresh state.
    const first = setTimeout(refresh, 0);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, THREAD_POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [refresh]);

  const loadOlder = async () => {
    const oldest = messages[messages.length - 1];
    if (!oldest) return;
    setLoadingOlder(true);
    try {
      const data = await fetchWhatsAppThread(enquiryId, oldest.createdAt);
      loadedOlder.current = true;
      setMessages((prev) => mergeMessages(prev, data.messages));
      setHasMore(data.hasMore);
    } catch (err) {
      setNotice(apiErrorMessage(err, "Could not load older messages."));
    } finally {
      setLoadingOlder(false);
    }
  };

  const afterSend = async (action: () => Promise<void>, failMsg: string): Promise<boolean> => {
    setNotice(null);
    try {
      await action();
      await refresh();
      onChanged();
      return true;
    } catch (err) {
      setNotice(apiErrorMessage(err, failMsg));
      return false;
    }
  };

  const handBack = async () => {
    if (!thread) return;
    try {
      await handBackToAi(enquiryId);
      setThread({ ...thread, ai: { paused: false } });
      onChanged();
    } catch (err) {
      setNotice(apiErrorMessage(err, "Could not hand the chat back to the AI."));
    }
  };

  const toggleTakeover = async () => {
    if (!thread) return;
    setTogglingTakeover(true);
    try {
      const humanTakeover = await setWhatsAppTakeover(enquiryId, !thread.humanTakeover.active);
      setThread({ ...thread, humanTakeover });
      onChanged();
    } catch (err) {
      setNotice(apiErrorMessage(err, "Could not change takeover."));
    } finally {
      setTogglingTakeover(false);
    }
  };

  if (error && !thread) {
    return (
      <div className="p-4">
        <button type="button" onClick={onBack} className="lg:hidden mb-3 inline-flex items-center gap-1 text-sm text-primary">
          <ArrowLeft className="w-4 h-4" /> Chats
        </button>
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }
  if (!thread) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-muted">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
    );
  }

  const takeover = thread.humanTakeover.active;
  const takeoverBy = staffName(thread.humanTakeover.by);

  return (
    <div className="flex flex-col min-h-0 h-full">
      <div className="px-3 sm:px-4 py-3 border-b border-border flex items-center gap-2 shrink-0">
        <button type="button" onClick={onBack} className="lg:hidden p-2 -ml-1 rounded-lg hover:bg-gray-100" aria-label="Back to chats">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-text-primary truncate">{thread.enquiry.name}</p>
          <p className="text-xs text-text-muted truncate">
            {thread.enquiry.course} · {STAGE_LABELS[thread.enquiry.stage]}
          </p>
        </div>
        <a
          href={`tel:${thread.enquiry.mobile}`}
          className="p-2 rounded-lg hover:bg-gray-100 text-text-secondary"
          aria-label={`Call ${thread.enquiry.mobile}`}
        >
          <Phone className="w-5 h-5" />
        </a>
      </div>

      <div className="px-3 sm:px-4 py-2 border-b border-border bg-gray-50 flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0 text-xs">
          <p className="font-semibold text-text-primary">Take over from AI</p>
          <p className="text-text-muted truncate">
            {takeover
              ? `${takeoverBy ? `${takeoverBy} is` : "A person is"} handling this chat. Automatic replies are paused.`
              : "Automatic replies are on for this chat."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={takeover}
          aria-label="Take over from AI"
          disabled={togglingTakeover}
          onClick={toggleTakeover}
          className={cn(
            "relative w-12 h-7 rounded-full transition-colors shrink-0 disabled:opacity-60",
            takeover ? "bg-sky-600" : "bg-gray-300"
          )}
        >
          <span className={cn("absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white shadow transition-transform", takeover && "translate-x-5")} />
        </button>
      </div>

      {thread.ai?.paused && (
        <div className="px-3 sm:px-4 py-2 border-b border-amber-200 bg-amber-50 flex items-center justify-between gap-3 shrink-0" role="status">
          <p className="min-w-0 text-xs text-amber-900">
            <span className="font-semibold">The AI handed this chat to you.</span>
            {thread.ai.reason ? ` Reason: ${thread.ai.reason}` : ""}
          </p>
          <button type="button" onClick={handBack} className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700">
            Hand back to AI
          </button>
        </div>
      )}

      {/* Composer and messages scroll together, so on a short phone screen the
          template form never squeezes the conversation out of view. */}
      <div className="flex-1 min-h-0 overflow-y-auto bg-[#f6f5f1]">
      <div className="px-3 sm:px-4 py-3 border-b border-border bg-white">
        {notice && (
          <p className="mb-2 flex items-start gap-1.5 text-sm text-destructive" role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {notice}
          </p>
        )}
        <Composer
          thread={thread}
          onReply={(text) => afterSend(() => sendWhatsAppReply(enquiryId, text), "Could not send the message.")}
          onAttachment={(file, caption, onProgress) => afterSend(() => sendWhatsAppAttachment(enquiryId, file, caption, onProgress), "Could not send the file.")}
          onTemplate={(name, params) => afterSend(() => sendWhatsAppTemplate(enquiryId, name, params), "Could not send the template.")}
        />
      </div>

      <div className="px-3 sm:px-4 py-3 space-y-2">
        {messages.length === 0 && <p className="text-center text-sm text-text-muted py-8">No messages yet.</p>}
        {messages.map((m) => (
          <MessageBubble key={m._id} message={m} templates={thread.templates} enquiryId={enquiryId} />
        ))}
        {hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={loadOlder}
              disabled={loadingOlder}
              className="text-xs font-semibold text-primary px-3 py-1.5 rounded-full bg-white border border-border"
            >
              {loadingOlder ? "Loading…" : "Load older messages"}
            </button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ page

/**
 * Staff WhatsApp chats: list of enquiries with WhatsApp activity and one
 * thread at a time. On a phone it shows either the list or the open chat
 * (`?id=` in the URL, so the phone's back button returns to the list).
 * Newest messages first, with the reply box above them.
 */
export default function WhatsAppChatView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("id");
  // ?wa=<number>: a chat from a number that isn't in the CRM.
  const selectedWa = selectedId ? null : searchParams.get("wa");

  const [chats, setChats] = useState<WhatsAppChatSummary[]>([]);
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    try {
      const data = await fetchWhatsAppInbox({ unreadOnly, search: search.trim() || undefined });
      setChats(data.chats);
      setError(null);
    } catch (err) {
      setError(apiErrorMessage(err, "Could not load chats."));
    } finally {
      setLoading(false);
    }
  }, [unreadOnly, search]);

  useEffect(() => {
    const t = setTimeout(loadList, search ? 300 : 0);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") loadList();
    }, LIST_POLL_MS);
    return () => {
      clearTimeout(t);
      clearInterval(interval);
    };
  }, [loadList, search]);

  const select = (id: string) => router.push(`${pathname}?id=${id}`);
  const selectWa = (waId: string) => router.push(`${pathname}?wa=${waId}`);
  const back = () => router.push(pathname);
  const selected = selectedId || selectedWa;

  return (
    <div className="-m-4 lg:m-0 bg-white lg:rounded-2xl lg:border lg:border-border overflow-hidden h-[calc(100svh-4rem)] lg:h-[calc(100svh-7rem)] grid lg:grid-cols-[340px_1fr]">
      <div className={cn("min-h-0 lg:border-r lg:border-border", selected ? "hidden lg:block" : "block")}>
        <ChatList
          chats={chats}
          selectedId={selected}
          onSelect={select}
          search={search}
          onSearch={setSearch}
          unreadOnly={unreadOnly}
          onUnreadOnly={setUnreadOnly}
          loading={loading}
          error={error}
          extra={unreadOnly || search.trim() ? null : <UnlinkedChatList selectedWa={selectedWa} onSelect={selectWa} />}
        />
      </div>
      <div className={cn("min-h-0 flex flex-col", selected ? "flex" : "hidden lg:flex")}>
        {selectedId ? (
          <ThreadPane key={selectedId} enquiryId={selectedId} onBack={back} onChanged={loadList} />
        ) : selectedWa ? (
          <UnlinkedThreadPane key={selectedWa} waId={selectedWa} onBack={back} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-text-muted text-sm gap-2">
            <MessageCircle className="w-10 h-10 opacity-30" />
            Pick a chat to read and reply.
          </div>
        )}
      </div>
    </div>
  );
}
