"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";

/**
 * WhatsApp icon with the unread count, in the top bar. On a phone the
 * sidebar is hidden behind the menu, so this is where new messages show.
 */
export default function WhatsAppHeaderBadge({ href, count }: { href: string; count: number }) {
  return (
    <Link
      href={href}
      className="relative p-2 rounded-lg hover:bg-gray-100 text-text-secondary shrink-0"
      aria-label={count > 0 ? `WhatsApp: ${count} unread` : "WhatsApp chats"}
    >
      <MessageCircle className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
