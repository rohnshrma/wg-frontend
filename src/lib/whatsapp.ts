import api from "@/lib/api";
import { API_BASE_URL } from "@/lib/apiBaseUrl";
import type { HumanTakeover, WhatsAppInbox, WhatsAppThread } from "@/types/whatsapp";

export const fetchWhatsAppInbox = async (opts: { unreadOnly?: boolean; search?: string } = {}): Promise<WhatsAppInbox> => {
  const params = new URLSearchParams();
  if (opts.unreadOnly) params.set("unread", "1");
  if (opts.search) params.set("search", opts.search);
  const res = await api.get(`/enquiries/whatsapp-inbox?${params.toString()}`);
  return res.data.data;
};

export const fetchWhatsAppUnread = async (): Promise<{ total: number; chats: number }> => {
  const res = await api.get("/enquiries/whatsapp-unread");
  return res.data.data;
};

export const fetchWhatsAppThread = async (enquiryId: string, before?: string): Promise<WhatsAppThread> => {
  const params = new URLSearchParams({ limit: "50" });
  if (before) params.set("before", before);
  const res = await api.get(`/enquiries/${enquiryId}/whatsapp?${params.toString()}`);
  return res.data.data;
};

export const markWhatsAppRead = async (enquiryId: string): Promise<void> => {
  await api.post(`/enquiries/${enquiryId}/whatsapp/read`);
};

export const sendWhatsAppReply = async (enquiryId: string, text: string): Promise<void> => {
  await api.post(`/enquiries/${enquiryId}/whatsapp/reply`, { text });
};

export const sendWhatsAppAttachment = async (
  enquiryId: string,
  file: File,
  caption: string,
  onProgress?: (percent: number) => void
): Promise<void> => {
  const form = new FormData();
  if (caption) form.append("caption", caption);
  form.append("file", file);
  await api.post(`/enquiries/${enquiryId}/whatsapp/attachment`, form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 600000, // up to 100 MB, on mobile data
    onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  });
};

export const whatsAppMediaUrl = (enquiryId: string, messageId: string): string =>
  `${API_BASE_URL}/enquiries/${enquiryId}/whatsapp/media/${messageId}`;

export const sendWhatsAppTemplate = async (enquiryId: string, templateName: string, params: string[]): Promise<void> => {
  await api.post(`/enquiries/${enquiryId}/whatsapp/template`, { templateName, params });
};

export const setWhatsAppTakeover = async (enquiryId: string, active: boolean): Promise<HumanTakeover> => {
  const res = await api.patch(`/enquiries/${enquiryId}/whatsapp/takeover`, { active });
  return res.data.data.humanTakeover;
};

/** Lets the AI assistant reply again after it handed a chat to a person. */
export const handBackToAi = async (enquiryId: string): Promise<void> => {
  await api.patch(`/ai/handback/${enquiryId}`);
};

/** The backend's message for a failed request, or a fallback. */

export const apiErrorMessage = (error: unknown, fallback: string): string => {
  const e = error as { response?: { data?: { message?: string; errors?: { message: string }[] } } };
  return e?.response?.data?.errors?.[0]?.message || e?.response?.data?.message || fallback;
};

// ---- chats from numbers with no enquiry (admins only) ----

export interface UnlinkedChat {
  waId: string;
  profileName: string | null;
  count: number;
  lastAt: string;
  lastPreview: string;
  windowOpen: boolean;
  optedOut: boolean;
}

export interface UnlinkedMessage {
  _id: string;
  direction: "inbound" | "outbound";
  preview: string;
  status: string;
  messageType?: string;
  deliveryStatus?: string;
  error?: string;
  createdAt: string;
}

export interface UnlinkedThread {
  waId: string;
  profileName: string | null;
  window: { open: boolean; closesAt: string | null; lastInboundAt: string | null; optedOut: boolean };
  messages: UnlinkedMessage[];
}

export const fetchUnlinkedChats = async (): Promise<UnlinkedChat[]> => {
  const res = await api.get("/enquiries/whatsapp-unlinked");
  return res.data.data.chats;
};

export const fetchUnlinkedThread = async (waId: string): Promise<UnlinkedThread> => {
  const res = await api.get(`/enquiries/whatsapp-unlinked/${encodeURIComponent(waId)}`);
  return res.data.data;
};

export const replyToUnlinked = async (waId: string, text: string): Promise<void> => {
  await api.post(`/enquiries/whatsapp-unlinked/${encodeURIComponent(waId)}/reply`, { text });
};
