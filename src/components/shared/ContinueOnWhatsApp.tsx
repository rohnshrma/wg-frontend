import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/config/site";

/**
 * Shown on every website form's success screen.
 *
 * Why it exists: WhatsApp only lets us type free messages to someone within
 * 24 hours of THEM messaging us. A website form doesn't count, so after a form
 * we can only send an approved template until they reply. This button opens
 * their WhatsApp on our desk number with a message already typed: one tap on
 * Send opens the chat in the CRM's WhatsApp desk, where the enquiry is matched
 * by mobile number.
 */
export default function ContinueOnWhatsApp({
  name,
  course,
  action = "filled in the enquiry form",
  className = "",
}: {
  name?: string;
  course?: string;
  /** What they just did, e.g. "downloaded the curriculum". */
  action?: string;
  className?: string;
}) {
  const first = (name || "").trim().split(/\s+/)[0];
  const about = course && course !== "Not decided" ? ` for ${course}` : "";
  const text = `Hi WebiGeeks${first ? `, I'm ${first}` : ""}. I just ${action}${about} on your website. Please share the details.`;

  return (
    <div className={`mt-4 ${className}`}>
      <a
        href={whatsappLink(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] transition"
      >
        <MessageCircle className="h-4 w-4" />
        Continue on WhatsApp
      </a>
      <p className="mt-1.5 text-xs text-text-muted">Get batch timings and a free demo slot on WhatsApp in one tap.</p>
    </div>
  );
}
