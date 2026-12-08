import type { EnquiryStage, EnquirySource, StaffRef } from "@/types/crm";

export interface WhatsAppChatState {
  unread: number;
  lastMessageAt?: string;
  lastMessagePreview?: string;
  lastMessageDirection?: "inbound" | "outbound";
  lastReadAt?: string;
  humanTakeover?: HumanTakeover;
}

export interface HumanTakeover {
  active: boolean;
  by?: StaffRef | string | null;
  at?: string;
}

/** One row of the chat list (an enquiry with WhatsApp activity). */
export interface WhatsAppChatSummary {
  _id: string;
  name: string;
  mobile: string;
  course: string;
  stage: EnquiryStage;
  source: EnquirySource;
  doNotDisturb?: boolean;
  owner: StaffRef | string;
  whatsapp: WhatsAppChatState;
}

export interface WhatsAppInbox {
  chats: WhatsAppChatSummary[];
  unreadTotal: number;
  unreadChats: number;
}

export interface WhatsAppMessage {
  _id: string;
  direction: "inbound" | "outbound";
  preview: string;
  messageType?: string;
  templateName?: string;
  /** Our outcome: sent / failed / suppressed (DND) / received (inbound). */
  status: "sent" | "failed" | "suppressed" | "received";
  /** Meta's receipts for outbound messages. */
  deliveryStatus?: "sent" | "delivered" | "read" | "failed";
  error?: string;
  createdAt: string;
  sentBy?: StaffRef | null;
  /** A photo or file; fetched through the backend (whatsAppMediaUrl). */
  media?: { mimeType: string; filename?: string; caption?: string };
}

export type TemplateParamKey = "name" | "course" | "enquiry_date" | "mobile" | "received";

export interface TemplateChoice {
  name: string;
  body: string;
  params: { key: TemplateParamKey; suggested: string }[];
}

export interface WhatsAppWindow {
  open: boolean;
  closesAt: string | null;
  lastInboundAt: string | null;
  optedOut: boolean;
}

export interface WhatsAppThread {
  enquiry: {
    _id: string;
    name: string;
    mobile: string;
    course: string;
    stage: EnquiryStage;
    source: EnquirySource;
    doNotDisturb?: boolean;
  };
  messages: WhatsAppMessage[];
  hasMore: boolean;
  window: WhatsAppWindow;
  unread: number;
  humanTakeover: HumanTakeover;
  /** Set when the AI handed this chat to a person; it stays quiet until handed back. */
  ai?: { paused: boolean; reason?: string };
  templates: TemplateChoice[];
}

export const TEMPLATE_PARAM_LABELS: Record<TemplateParamKey, string> = {
  name: "Name",
  course: "Course",
  enquiry_date: "Enquiry date",
  mobile: "Mobile",
  received: "Received",
};
